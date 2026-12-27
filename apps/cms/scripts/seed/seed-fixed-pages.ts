import { fixedPageKeys } from "@poetry/i18n";
import type { Payload } from "payload";
import { fixedPagesContent } from "./fixed-pages-content";
import { plainTextToRichText } from "../../src/utilities/plainTextToRichText";
import { linkNode, textNodes } from "./showcase/rich-text";

const withEmailLinks = (text: string) =>
  text
    .split(/([\w.-]+@[\w-]+\.\w+)/)
    .flatMap<
      ReturnType<typeof linkNode> | ReturnType<typeof textNodes>[number]
    >((part, index) => (index % 2 ? [linkNode(part, `mailto:${part}`)] : textNodes(part)));

/** Plain text as rich text, with every email address as a link. */
export function pageContent(text: string) {
  const { root } = plainTextToRichText(text);
  return {
    root: {
      ...root,
      children: root.children.map((paragraph) => ({
        ...paragraph,
        children: paragraph.children.flatMap((node) =>
          node.text === undefined ? [node] : withEmailLinks(node.text),
        ),
      })),
    },
  };
}

export async function seedFixedPages(payload: Payload) {
  const transactionID = await payload.db.beginTransaction();
  if (transactionID === null)
    throw new Error("Page import requires a transaction.");
  const req = { transactionID };
  try {
    for (const slug of fixedPageKeys) {
      for (const locale of ["de", "en"] as const) {
        await payload.updateGlobal({
          slug,
          locale,
          req,
          overrideAccess: true,
          draft: false,
          data: {
            ...fixedPagesContent[slug][locale],
            content: pageContent(fixedPagesContent[slug][locale].content),
            _status: "published",
          },
        });
      }
    }
    await payload.db.commitTransaction(transactionID);
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID);
    throw error;
  }
}
