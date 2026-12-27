import { isLocale } from "@poetry/i18n";
import type { Payload, PayloadHandler } from "payload";
import { orderEmail, type Receipt } from "./orderEmail";

const isReceipt = (value: unknown): value is Receipt =>
  typeof value === "object" &&
  value !== null &&
  isLocale((value as Receipt).locale) &&
  Array.isArray((value as Receipt).lines);

/**
 * Emails the buyer their order once. The return page and Stripe's webhook may both ask, so
 * the first one claims the order; a failed send gives the claim back for the next attempt.
 */
export async function sendOrderConfirmation(
  payload: Payload,
  orderID: number | string,
): Promise<void> {
  if (!payload.config.email) return;
  const order = await payload.findByID({
    collection: "orders",
    id: orderID,
    depth: 2,
  });
  const [transaction] = order.transactions ?? [];
  if (order.confirmationSentAt || !order.customerEmail || transaction == null)
    return;
  const { receipt } = await payload.findByID({
    collection: "transactions",
    id: typeof transaction === "object" ? transaction.id : transaction,
    depth: 0,
    select: { receipt: true },
  });
  // Orders from before this email existed have no receipt and get none.
  if (!isReceipt(receipt) || !order.code) return;

  // The order's items and the receipt's lines both come from the cart, in the same order.
  const covers = (order.items ?? []).map(({ product }) => {
    const image = typeof product === "object" && product?.image;
    return image && typeof image === "object" && image.url
      ? new URL(image.url, payload.config.serverURL).href
      : null;
  });
  const confirmationSentAt = new Date().toISOString();
  const claimed = await payload.db.updateOne({
    collection: "orders",
    where: {
      and: [
        { id: { equals: orderID } },
        { confirmationSentAt: { exists: false } },
      ],
    },
    data: { confirmationSentAt },
    options: { atomic: true },
  });
  if (!claimed) return;
  try {
    await payload.sendEmail({
      to: order.customerEmail,
      ...orderEmail({
        code: order.code,
        createdAt: order.createdAt,
        amount: order.amount ?? 0,
        receipt,
        address: order.shippingAddress ?? {},
        covers,
        siteURL: process.env.PUBLIC_SITE_URL ?? "http://localhost:4321",
        test: process.env.APP_ENV !== "prod",
      }),
    });
  } catch (error) {
    await payload.db.updateOne({
      collection: "orders",
      id: orderID,
      data: { confirmationSentAt: null },
    });
    throw error;
  }
}

/** Sends the confirmation after the order is committed; the buyer's page does not wait for the mail server. */
export const withOrderConfirmation =
  (handler: PayloadHandler): PayloadHandler =>
  async (req) => {
    const response = await handler(req);
    if (response.ok) {
      const { orderID } = await response.clone().json();
      sendOrderConfirmation(req.payload, orderID).catch((err) =>
        req.payload.logger.error({
          err,
          msg: `Order confirmation email for order ${orderID} failed.`,
        }),
      );
    }
    return response;
  };
