import type { Payload, PayloadHandler } from "payload";
import { isReceipt, orderEmail } from "./orderEmail";

// Far longer than a send can take with the timeouts in `email.ts`, which restart with every
// answer of the mail server. A claim older than this was left by a stopped CMS.
const claimMilliseconds = 15 * 60_000;

/**
 * Emails the buyer their order once. Requests may overlap, so the first one claims the order;
 * a failed send gives the claim back. While another request is still sending, this one fails:
 * success would tell Stripe to stop repeating a webhook whose email may yet fail.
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
  const confirmationClaimedAt = new Date().toISOString();
  const claimed = await payload.db.updateOne({
    collection: "orders",
    where: {
      and: [
        { id: { equals: orderID } },
        { confirmationSentAt: { exists: false } },
        {
          or: [
            { confirmationClaimedAt: { exists: false } },
            {
              confirmationClaimedAt: {
                less_than: new Date(
                  Date.now() - claimMilliseconds,
                ).toISOString(),
              },
            },
          ],
        },
      ],
    },
    data: { confirmationClaimedAt },
    options: { atomic: true },
  });
  if (!claimed)
    throw new Error(`Order ${orderID} is being confirmed by another request.`);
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
    // Only its own claim: a late cleanup must not free the order while another request sends.
    await payload.db.updateOne({
      collection: "orders",
      where: {
        and: [
          { id: { equals: orderID } },
          { confirmationClaimedAt: { equals: confirmationClaimedAt } },
        ],
      },
      data: { confirmationClaimedAt: null },
      options: { atomic: true },
    });
    throw error;
  }
  await payload.db.updateOne({
    collection: "orders",
    id: orderID,
    data: { confirmationSentAt: new Date().toISOString() },
  });
}

/**
 * Without webhooks, the return page's confirmation sends the email, once and without making the
 * buyer wait for the mail server. With webhooks only `confirmPaidOrder` sends it, because Stripe
 * repeats a webhook that failed.
 */
export const withOrderConfirmation =
  (handler: PayloadHandler): PayloadHandler =>
  async (req) => {
    const response = await handler(req);
    if (response.ok && !process.env.STRIPE_WEBHOOKS_SIGNING_SECRET) {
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
