import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { sendOrderConfirmation, withOrderConfirmation } from "./confirmation";

beforeEach(() => {
  vi.stubEnv("PUBLIC_SITE_URL", "https://poetry.example");
  vi.stubEnv("STRIPE_WEBHOOKS_SIGNING_SECRET", "");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const receipt = {
  locale: "de",
  lines: [{ title: "Flucht", titleLanguage: "de", quantity: 1, price: 1250 }],
  shipping: 450,
  priceNote: null,
};

function shop({
  order = {},
  transaction = { receipt } as unknown,
  email = {} as unknown,
  claimed = { id: 9 } as unknown,
} = {}) {
  const documents: Record<string, unknown> = {
    orders: {
      id: 9,
      code: "K7QD93FA",
      createdAt: "2026-12-27T10:00:00.000Z",
      amount: 1700,
      customerEmail: "reader@example.invalid",
      transactions: [4],
      items: [{ product: { image: { url: "/api/media/file/a.jpg" } } }],
      ...order,
    },
    transactions: transaction,
  };
  const updateOne = vi.fn().mockResolvedValue(claimed);
  const sendEmail = vi.fn();
  const logger = { error: vi.fn() };
  const payload = {
    config: { email, serverURL: "https://cms.example" },
    db: { updateOne },
    findByID: vi.fn(async ({ collection }) => documents[collection]),
    logger,
    sendEmail,
  };
  return { logger, payload: payload as never, sendEmail, updateOne };
}

it("claims the order, then emails the buyer", async () => {
  vi.useFakeTimers({ now: new Date("2026-12-27T10:15:00.000Z") });
  const { payload, sendEmail, updateOne } = shop();
  await sendOrderConfirmation(payload, 9);
  expect(updateOne).toHaveBeenCalledTimes(2);
  expect(updateOne).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({
      where: {
        and: [
          { id: { equals: 9 } },
          { confirmationSentAt: { exists: false } },
          {
            or: [
              { confirmationClaimedAt: { exists: false } },
              // Left by a stopped CMS 15 minutes ago.
              {
                confirmationClaimedAt: {
                  less_than: "2026-12-27T10:00:00.000Z",
                },
              },
            ],
          },
        ],
      },
      data: { confirmationClaimedAt: "2026-12-27T10:15:00.000Z" },
      options: { atomic: true },
    }),
  );
  expect(updateOne).toHaveBeenLastCalledWith({
    collection: "orders",
    id: 9,
    data: { confirmationSentAt: expect.any(String) },
  });
  expect(sendEmail).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      to: "reader@example.invalid",
      subject: "[Test] Deine Bestellung K7QD-93FA",
      html: expect.stringContaining("https://cms.example/api/media/file/a.jpg"),
    }),
  );
});

it("drops the test mark only in production", async () => {
  vi.stubEnv("APP_ENV", "prod");
  const { payload, sendEmail } = shop();
  await sendOrderConfirmation(payload, 9);
  expect(sendEmail.mock.calls[0][0].subject).toBe("Deine Bestellung K7QD-93FA");
});

it.each([
  ["without a mail server", { email: undefined }],
  ["twice", { order: { confirmationSentAt: "2026-12-27T10:00:01.000Z" } }],
  ["for orders older than the email", { transaction: { receipt: null } }],
  ["without an address", { order: { customerEmail: null } }],
])("sends nothing %s", async (name, options) => {
  // An explicit undefined would fall back to the default.
  const { payload, sendEmail } = shop(options);
  if (name === "without a mail server")
    (payload as { config: { email?: unknown } }).config.email = undefined;
  await sendOrderConfirmation(payload, 9);
  expect(sendEmail).not.toHaveBeenCalled();
});

it("fails while another request is sending, so Stripe repeats the webhook", async () => {
  const { payload, sendEmail } = shop({ claimed: null });
  await expect(sendOrderConfirmation(payload, 9)).rejects.toThrow(
    "another request",
  );
  expect(sendEmail).not.toHaveBeenCalled();
});

it("gives only its own claim back when sending fails", async () => {
  const { payload, sendEmail, updateOne } = shop();
  sendEmail.mockRejectedValue(new Error("SMTP"));
  await expect(sendOrderConfirmation(payload, 9)).rejects.toThrow("SMTP");
  const { confirmationClaimedAt } = updateOne.mock.calls[0][0].data;
  expect(updateOne).toHaveBeenLastCalledWith({
    collection: "orders",
    where: {
      and: [
        { id: { equals: 9 } },
        { confirmationClaimedAt: { equals: confirmationClaimedAt } },
      ],
    },
    data: { confirmationClaimedAt: null },
    options: { atomic: true },
  });
});

it("answers the buyer without waiting for the mail server", async () => {
  const { logger, payload, sendEmail } = shop();
  let fail = (_: Error) => {};
  sendEmail.mockReturnValue(
    new Promise((_, reject) => {
      fail = reject;
    }),
  );
  const handler = withOrderConfirmation(async () =>
    Response.json({ orderID: 9 }),
  );
  const response = await handler({ payload } as never);
  await expect(response.json()).resolves.toEqual({ orderID: 9 });
  await vi.waitFor(() => expect(sendEmail).toHaveBeenCalled());
  fail(new Error("SMTP"));
  await vi.waitFor(() => expect(logger.error).toHaveBeenCalled());
});

it("sends nothing for a refused confirmation", async () => {
  const { payload, updateOne } = shop();
  const handler = withOrderConfirmation(async () =>
    Response.json({ message: "no" }, { status: 400 }),
  );
  expect((await handler({ payload } as never)).status).toBe(400);
  expect(updateOne).not.toHaveBeenCalled();
});

it("leaves the email to Stripe's webhook where one is set up", async () => {
  vi.stubEnv("STRIPE_WEBHOOKS_SIGNING_SECRET", "whsec_test");
  const { payload } = shop();
  const handler = withOrderConfirmation(async () =>
    Response.json({ orderID: 9 }),
  );
  expect((await handler({ payload } as never)).status).toBe(200);
  expect(
    (payload as { findByID: ReturnType<typeof vi.fn> }).findByID,
  ).not.toHaveBeenCalled();
});
