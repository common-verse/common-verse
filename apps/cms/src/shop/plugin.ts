import { ecommercePlugin } from "@payloadcms/plugin-ecommerce";
import { stripeAdapter } from "@payloadcms/plugin-ecommerce/payments/stripe";
import { label } from "@poetry/cms-ui";
import type { Access, CollectionConfig, FieldHook, Plugin } from "payload";
import { Stripe } from "stripe";
import {
  administrator,
  authenticated,
  isAdministrator,
} from "../collections/access";
import { currencies, products } from "../collections/Products";
import { withOrderConfirmation } from "./confirmation";
import { orderLookup } from "./lookup";
import { codeField } from "./orderCode";
import {
  answerRefusedStart,
  confirmPaidOrder,
  keepWhilePaying,
  syncPaymentStatus,
  withFlatShipping,
  withOnePaymentPerCart,
  withOrderCode,
} from "./payments";
import { stripeSecretKey } from "./stripeKey";

const nobody: Access = () => false;

const inShop = (
  collection: CollectionConfig,
  admin: CollectionConfig["admin"] = {},
): CollectionConfig => ({
  ...collection,
  admin: { ...collection.admin, group: label("shop"), ...admin },
});

const orderStatuses: Record<
  string,
  { label: Record<string, string>; value: string }
> = {
  processing: { label: label("paid"), value: "processing" },
  completed: { label: label("shipped"), value: "shipped" },
};

/** Buyers see the day on the order status page; it stays when the order is saved again. */
export const stampShipped: FieldHook = ({ siblingData, originalDoc }) => {
  if (siblingData.status !== "shipped") return null;
  return originalDoc?.status === "shipped"
    ? originalDoc.shippedAt
    : new Date().toISOString();
};

const administratorsOnly: CollectionConfig["admin"] = {
  hidden: ({ user }) => user?.role !== "admin",
};

const secretKey = stripeSecretKey();
// The adapter's defaults differ between initiate and confirm; pin the installed SDK's version.
const apiVersion = "2025-08-27.basil";

// Created per use: the SDK refuses an empty key at construction.
const stripe = () => new Stripe(secretKey, { apiVersion });
const keepProductWhilePaying = keepWhilePaying("items.product", stripe);

const ecommerce = ecommercePlugin({
  // Guest checkout only: users are a relationship target, never customers.
  customers: { slug: "users" },
  access: {
    isAdmin: administrator,
    isAuthenticated: administrator,
    isDocumentOwner: nobody,
    isCustomer: () => false,
    adminOnlyFieldAccess: ({ req }) => isAdministrator(req),
    // Only products use this, and they have no drafts.
    adminOrPublishedStatus: () => true,
  },
  currencies,
  products: {
    variants: false,
    productsCollectionOverride: async (args) => {
      const collection = await products(args);
      return {
        ...collection,
        hooks: { ...collection.hooks, beforeDelete: [keepProductWhilePaying] },
      };
    },
  },
  carts: {
    allowGuestCarts: true,
    cartsCollectionOverride: ({ defaultCollection }) => ({
      ...inShop(defaultCollection, administratorsOnly),
      hooks: {
        ...defaultCollection.hooks,
        beforeDelete: [
          ...(defaultCollection.hooks?.beforeDelete ?? []),
          keepWhilePaying("cart", stripe),
        ],
      },
      // shortcut: Stripe metadata values hold about 7 cart lines (GH #19017); lift when the plugin stores snapshots elsewhere.
      fields: [
        ...defaultCollection.fields.map((field) =>
          "name" in field && field.name === "items" && field.type === "array"
            ? { ...field, maxRows: 7 }
            : field,
        ),
        {
          name: "paymentStartedAt",
          type: "date",
          // Only the payment start sets it, through the database adapter.
          access: { create: () => false, update: () => false },
          admin: { hidden: true },
        },
      ],
    }),
  },
  orders: {
    ordersCollectionOverride: ({ defaultCollection }) => ({
      ...inShop(defaultCollection, {
        useAsTitle: "code",
        defaultColumns: [
          "code",
          "createdAt",
          "customerEmail",
          "amount",
          "status",
        ],
      }),
      access: {
        ...defaultCollection.access,
        read: authenticated,
        update: authenticated,
      },
      // Orders exist only once paid, so the plugin's processing means paid; editors move them to shipped.
      fields: [
        ...defaultCollection.fields.map((field) =>
          "name" in field && field.name === "status" && field.type === "select"
            ? {
                ...field,
                options: field.options.map(
                  (option) =>
                    (typeof option === "object" &&
                      orderStatuses[option.value]) ||
                    option,
                ),
              }
            : field,
        ),
        codeField("orders"),
        {
          name: "shippedAt",
          type: "date",
          label: label("shipped_at"),
          access: { create: () => false, update: () => false },
          hooks: { beforeChange: [stampShipped] },
          admin: { position: "sidebar", readOnly: true },
        },
        {
          name: "confirmationSentAt",
          type: "date",
          label: label("confirmation_sent_at"),
          // Only the confirmation email sets it, through the database adapter.
          access: { create: () => false, update: () => false },
          admin: {
            position: "sidebar",
            readOnly: true,
            date: { pickerAppearance: "dayAndTime" },
          },
        },
        {
          name: "confirmationClaimedAt",
          type: "date",
          access: {
            create: () => false,
            read: () => false,
            update: () => false,
          },
          admin: { hidden: true },
        },
      ],
      endpoints: [...(defaultCollection.endpoints || []), orderLookup],
    }),
  },
  transactions: {
    transactionsCollectionOverride: ({ defaultCollection }) => ({
      ...inShop(defaultCollection, administratorsOnly),
      hooks: {
        ...defaultCollection.hooks,
        beforeDelete: [
          ...(defaultCollection.hooks?.beforeDelete ?? []),
          keepWhilePaying("id", stripe),
        ],
      },
      fields: [
        ...defaultCollection.fields,
        codeField("transactions"),
        {
          name: "receipt",
          type: "json",
          // Only the payment start sets it, through the database adapter.
          access: { create: () => false, update: () => false },
          admin: { hidden: true },
        },
      ],
    }),
  },
  payments: {
    paymentMethods: [
      withOrderCode(
        withFlatShipping(
          withOnePaymentPerCart(
            stripeAdapter({
              // Without a key the CMS still boots; initiating a payment fails.
              secretKey,
              // Required by the adapter's type but only used by browser clients.
              publishableKey: "",
              webhookSecret: process.env.STRIPE_WEBHOOKS_SIGNING_SECRET,
              apiVersion,
              webhooks: {
                "payment_intent.processing": syncPaymentStatus,
                "payment_intent.payment_failed": syncPaymentStatus,
                "payment_intent.succeeded": confirmPaidOrder,
              },
            }),
            stripe,
          ),
        ),
      ),
    ],
  },
});

export const shop: Plugin = async (config) => {
  const result = await ecommerce(config);
  return {
    ...result,
    endpoints: (result.endpoints || []).map((endpoint) =>
      endpoint.path === "/payments/stripe/initiate"
        ? { ...endpoint, handler: answerRefusedStart(endpoint.handler) }
        : endpoint.path === "/payments/stripe/confirm-order"
          ? { ...endpoint, handler: withOrderConfirmation(endpoint.handler) }
          : endpoint,
    ),
  };
};
