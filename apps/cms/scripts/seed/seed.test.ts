import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Payload } from "payload";
import { seed } from "./seed";

const directories: string[] = [];
afterEach(async () => {
  await Promise.all(
    directories
      .splice(0)
      .map((dir) => rm(dir, { recursive: true, force: true })),
  );
});

async function fixture() {
  const directory = await mkdtemp(path.join(tmpdir(), "poetry-seed-"));
  directories.push(directory);
  let id = 100;
  const payload = {
    collections: { media: { config: { upload: { staticDir: directory } } } },
    db: {
      beginTransaction: vi.fn().mockResolvedValue("transaction-1"),
      commitTransaction: vi.fn(),
      rollbackTransaction: vi.fn(),
    },
    logger: { info: vi.fn() },
    count: vi.fn().mockResolvedValue({ totalDocs: 0 }),
    find: vi.fn().mockResolvedValue({ docs: [] }),
    findGlobal: vi.fn().mockResolvedValue({}),
    create: vi.fn(async (_: any) => ({ id: ++id })),
    update: vi.fn(),
    updateGlobal: vi.fn(),
    delete: vi.fn().mockResolvedValue({ errors: [] }),
  };
  return {
    directory,
    payload,
    run: (replace = false) => seed(payload as unknown as Payload, { replace }),
  };
}

describe("showcase seed", () => {
  it("leaves a CMS with any content alone", async () => {
    for (const collection of ["authors", "media", "poems", "events"]) {
      const f = await fixture();
      f.payload.count.mockImplementation(async (args) => ({
        totalDocs: args.collection === collection ? 1 : 0,
      }));
      expect(await f.run()).toBe(false);
      expect(f.payload.create).not.toHaveBeenCalled();
      expect(f.payload.delete).not.toHaveBeenCalled();
      expect(f.payload.updateGlobal).not.toHaveBeenCalled();
    }
    for (const page of ["homepage", "poems-page", "shop-page"]) {
      const f = await fixture();
      f.payload.findGlobal.mockImplementation(async ({ slug }) =>
        slug === page ? { createdAt: "2026-12-01" } : {},
      );
      expect(await f.run()).toBe(false);
    }
  });

  it("writes everything in one transaction, without users, products or fixed pages", async () => {
    const f = await fixture();
    expect(await f.run()).toBe(true);
    for (const operation of ["create", "update", "updateGlobal"] as const)
      for (const [args] of f.payload[operation].mock.calls)
        expect(args.req.transactionID).toBe("transaction-1");
    expect(
      new Set(f.payload.create.mock.calls.map(([args]) => args.collection)),
    ).toEqual(
      new Set(["cities", "media", "authors", "poems", "events", "articles"]),
    );
    expect(
      new Set(f.payload.updateGlobal.mock.calls.map(([args]) => args.slug)),
    ).toEqual(
      new Set([
        "homepage",
        "poems-page",
        "authors-page",
        "events-page",
        "articles-page",
        "shop-page",
      ]),
    );
    expect(f.payload.delete).not.toHaveBeenCalled();
    expect(f.payload.db.commitTransaction).toHaveBeenCalledOnce();
  });

  it("replaces old content and keeps the covers of products", async () => {
    const f = await fixture();
    f.payload.count.mockResolvedValue({ totalDocs: 9 });
    f.payload.find.mockImplementation(async ({ collection }) => ({
      docs: collection === "products" ? [{ image: 2 }] : [{ id: 1 }, { id: 2 }],
    }));
    expect(await f.run(true)).toBe(true);
    const deleted = f.payload.delete.mock.calls.map(([args]) => args);
    expect(deleted.map((args) => args.collection)).toEqual([
      "poems",
      "authors",
      "events",
      "articles",
      "cities",
      "media",
    ]);
    expect(deleted.at(-1).where).toEqual({ id: { in: [1] } });
    // Files are gone for good, so only after everything else is saved.
    expect(
      f.payload.db.commitTransaction.mock.invocationCallOrder[0],
    ).toBeLessThan(f.payload.delete.mock.invocationCallOrder.at(-1)!);
  });

  it("rolls back on failure, removes only its own uploads and keeps old pictures", async () => {
    const f = await fixture();
    await writeFile(path.join(f.directory, "editor-upload.svg"), "preserve me");
    f.payload.find.mockResolvedValue({ docs: [{ id: 1 }] });
    f.payload.create.mockImplementation(async (args) => {
      if (args.collection === "authors") throw new Error("Failed write");
      if (args.collection === "media")
        await writeFile(path.join(f.directory, args.file.name), "new");
      return { id: 1 };
    });
    await expect(f.run(true)).rejects.toThrow("Failed write");
    expect(f.payload.db.rollbackTransaction).toHaveBeenCalledWith(
      "transaction-1",
    );
    expect(f.payload.db.commitTransaction).not.toHaveBeenCalled();
    expect(
      f.payload.delete.mock.calls.some(([args]) => args.collection === "media"),
    ).toBe(false);
    expect(await readdir(f.directory)).toEqual(["editor-upload.svg"]);
    expect(
      await readFile(path.join(f.directory, "editor-upload.svg"), "utf8"),
    ).toBe("preserve me");
  });
});
