import { tick } from "svelte";
import { SvelteMap, SvelteSet } from "svelte/reactivity";
import type { Locale } from "@poetry/i18n";
import type { CartEntry, CartHandlers } from "../components/CartLines.svelte";
import { notify } from "./notifications";
import {
  formatNumber,
  formatPrice,
  isolate,
  type CartView,
  type CartViewLine,
} from "./shop";
import * as m from "../paraglide/messages.js";

type Undo = Extract<CartEntry, { kind: "undo" }>;
interface Reply {
  status: string;
  message?: string;
  view: CartView;
  removed?: { product: string; quantity: number };
}

const keyOf = (line: CartViewLine) => line.product ?? `line:${line.id}`;

/** The cart in the browser: the drawer and the checkout change it through `/api/cart`. */
export class CartStore {
  view = $state<CartView | null>(null);
  /** Text for the owner's live region. */
  status = $state("");
  // The line just added, tinted briefly.
  fresh = $state<string | null>(null);
  // Products in the order they were first shown, so an undone line returns to its place.
  #order = $state<string[]>([]);
  #requests = $state(0);
  #undo = new SvelteMap<string, Undo>();
  #pending = new SvelteMap<string, number>();
  #busy = new SvelteSet<string>();
  #removing = new Set<string>();
  #restoring = new Set<string>();
  #timers = new Map<string, ReturnType<typeof setTimeout>>();
  #queue: Promise<unknown> = Promise.resolve();
  #adding = false;
  #locale: Locale;
  #onapply?: (view: CartView) => void;
  #focusFallback: () => void;

  constructor(options: {
    locale: Locale;
    view?: CartView;
    onapply?: (view: CartView) => void;
    /** Where focus goes when the control that had it is gone. */
    focusFallback: () => void;
  }) {
    this.#locale = options.locale;
    this.#onapply = options.onapply;
    this.#focusFallback = options.focusFallback;
    if (options.view) {
      this.view = options.view;
      this.#order = options.view.lines.map(keyOf);
    }
  }

  readonly entries = $derived<CartEntry[]>(
    this.#order.flatMap((key): CartEntry[] => {
      const line = this.view?.lines.find((entry) => keyOf(entry) === key);
      if (line) {
        const quantity = this.#pending.get(line.id);
        return [
          {
            kind: "line",
            line: quantity ? { ...line, quantity } : line,
            fresh: line.id === this.fresh,
            busy: this.#busy.has(line.id),
          },
        ];
      }
      const removed = this.#undo.get(key);
      return removed ? [removed] : [];
    }),
  );

  /** A change is waiting or on its way, so the shown amounts may be old. */
  readonly saving = $derived(this.#pending.size > 0 || this.#requests > 0);

  // One request at a time, so replies apply in the order the changes were made.
  #request(body?: object): Promise<Reply> {
    this.#requests++;
    const run = this.#queue.then(async () => {
      const response = await fetch(
        `/api/cart?locale=${this.#locale}`,
        body
          ? {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(body),
            }
          : { cache: "no-store" },
      );
      if (!response.ok)
        throw new Error(`Cart request failed with ${response.status}`);
      return response.json() as Promise<Reply>;
    });
    this.#queue = run.catch(() => {});
    // After the callers applied the reply, so `saving` never ends before the new amounts show.
    const done = () => setTimeout(() => this.#requests--);
    run.then(done, done);
    return run;
  }

  #apply(next: CartView) {
    this.view = next;
    this.#order = [
      ...this.#order,
      ...next.lines.map(keyOf).filter((key) => !this.#order.includes(key)),
    ];
    this.#onapply?.(next);
  }

  #failure(reply?: Reply) {
    notify({
      tone: "error",
      text:
        reply?.message ?? m.shop_status_failed({}, { locale: this.#locale }),
    });
  }

  async load() {
    this.#apply((await this.#request()).view);
  }

  // A live region repeats an identical message only if it changes in between.
  async announce(text: string) {
    this.status = "";
    await tick();
    this.status = text;
  }

  /** Waiting stepper changes or a running line change. */
  get unsettled() {
    return this.#timers.size > 0 || this.#busy.size > 0;
  }

  /** Sends waiting stepper changes now, e.g. before checkout or when the drawer closes. */
  flush() {
    for (const [id, timer] of this.#timers) {
      clearTimeout(timer);
      this.#timers.delete(id);
      const quantity = this.#pending.get(id);
      if (quantity) this.#commit(id, quantity);
    }
    return this.#queue;
  }

  /** Forgets undo rows and the tint, as when the drawer closes. */
  settle() {
    this.#undo.clear();
    this.fresh = null;
    this.status = "";
    this.#order = this.view?.lines.map(keyOf) ?? [];
  }

  /** Resolves to the added line's ID, or null when it was refused or another add is running. */
  async add(product: string, quantity = 1): Promise<string | null> {
    if (this.#adding) return null;
    this.#adding = true;
    try {
      const reply = await this.#request({ action: "add", product, quantity });
      if (reply.status !== "added") {
        this.#failure(reply);
        return null;
      }
      this.#undo.delete(product);
      this.#apply(reply.view);
      this.fresh =
        reply.view.lines.find((line) => line.product === product)?.id ?? null;
      return this.fresh;
    } catch {
      this.#failure();
      return null;
    } finally {
      this.#adding = false;
    }
  }

  async #commit(id: string, quantity: number) {
    this.#busy.add(id);
    try {
      const reply = await this.#request({
        action: "update",
        item: id,
        quantity,
      });
      if (reply.status !== "updated") return this.#failure(reply);
      this.#apply(reply.view);
      this.announce(
        m.shop_quantity_changed(
          {
            quantity: formatNumber(quantity, this.#locale),
            subtotal: formatPrice(reply.view.subtotal, this.#locale),
          },
          { locale: this.#locale },
        ),
      );
    } catch {
      this.#failure();
    } finally {
      if (this.#pending.get(id) === quantity && !this.#timers.has(id))
        this.#pending.delete(id);
      // A removal waiting behind this change keeps the line busy.
      if (!this.#removing.has(id)) this.#busy.delete(id);
    }
  }

  readonly handlers: CartHandlers = {
    quantity: (line, quantity) => {
      this.#pending.set(line.id, quantity);
      clearTimeout(this.#timers.get(line.id));
      // One request for several quick presses.
      this.#timers.set(
        line.id,
        setTimeout(() => {
          this.#timers.delete(line.id);
          this.#commit(line.id, quantity);
        }, 400),
      );
    },
    remove: async (line) => {
      // A running quantity change does not block it: requests run one after the other.
      if (this.#removing.has(line.id)) return;
      this.#removing.add(line.id);
      this.#busy.add(line.id);
      // A waiting stepper change would update a line that is gone.
      clearTimeout(this.#timers.get(line.id));
      this.#timers.delete(line.id);
      this.#pending.delete(line.id);
      try {
        const reply = await this.#request({ action: "remove", item: line.id });
        if (reply.status !== "removed") return this.#failure(reply);
        if (reply.removed)
          this.#undo.set(keyOf(line), {
            kind: "undo",
            ...reply.removed,
            title: line.title ?? "",
            titleLanguage: line.titleLanguage,
          });
        this.#apply(reply.view);
        await tick();
        // "Rückgängig" is described by the row text, so focus alone announces the removal.
        const undo = document.getElementById(`undo-${line.product}`);
        if (undo) undo.focus();
        else this.#focusFallback();
      } catch {
        this.#failure();
      } finally {
        this.#removing.delete(line.id);
        this.#busy.delete(line.id);
      }
    },
    undo: async (entry) => {
      if (this.#restoring.has(entry.product)) return;
      this.#restoring.add(entry.product);
      try {
        const reply = await this.#request({
          action: "add",
          product: entry.product,
          quantity: entry.quantity,
        });
        if (reply.status !== "added") return this.#failure(reply);
        this.#undo.delete(entry.product);
        this.#apply(reply.view);
        this.announce(
          m.shop_restored(
            { title: isolate(entry.title) },
            { locale: this.#locale },
          ),
        );
        await tick();
        const line = reply.view.lines.find(
          (candidate) => candidate.product === entry.product,
        );
        document.getElementById(`title-${line?.id}`)?.focus();
      } catch {
        this.#failure();
      } finally {
        this.#restoring.delete(entry.product);
      }
    },
    announce: (text) => this.announce(text),
  };
}

/**
 * Shared by the checkout's islands (summary, folded total, form). Written only in the browser,
 * after hydration: on the server this module serves every visitor.
 */
export const checkout = $state<{ cart: CartStore | null; paying: boolean }>({
  cart: null,
  paying: false,
});
