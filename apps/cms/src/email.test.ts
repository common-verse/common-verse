import { expect, it } from "vitest";
import { smtpAdapter } from "./email";

const configured = {
  SMTP_HOST: "smtp.example",
  EMAIL_FROM: "shop@example.org",
};

it("sends nothing until a mail server and a sender are set", () => {
  expect(smtpAdapter({})).toBeUndefined();
  expect(smtpAdapter({ ...configured, EMAIL_FROM: "" })).toBeUndefined();
  expect(smtpAdapter({ ...configured, SMTP_HOST: "" })).toBeUndefined();
});

it("sends from the shop's address", async () => {
  const adapter = (await smtpAdapter(configured)!)({ payload: {} as never });
  expect(adapter.defaultFromAddress).toBe("shop@example.org");
  expect(adapter.defaultFromName).toBe("The Poetry Project");
});
