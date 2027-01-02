import { convertLexicalToHTML } from "@payloadcms/richtext-lexical/html";
import { convertLexicalToPlaintext } from "@payloadcms/richtext-lexical/plaintext";
import type { FixedPage } from "@poetry/types";

export type RichText = FixedPage["content"];

const escapeHTML = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ]!,
  );

export function richTextHTML(
  content: RichText | undefined,
  cmsUrl: string,
): string {
  if (!content) return "";
  return convertLexicalToHTML({
    data: content,
    disableContainer: true,
    converters: ({ defaultConverters }) => ({
      ...defaultConverters,
      upload: ({ node }) => {
        const media = node.value;
        if (
          node.relationTo !== "media" ||
          !media ||
          typeof media !== "object" ||
          typeof media.url !== "string" ||
          typeof media.alt !== "string"
        )
          return "";
        let url: URL;
        try {
          url = new URL(media.url, cmsUrl);
        } catch {
          return "";
        }
        if (!["http:", "https:"].includes(url.protocol)) return "";
        const dimensions = ["width", "height"]
          .map((key) =>
            typeof media[key] === "number" &&
            Number.isFinite(media[key]) &&
            media[key] > 0
              ? ` ${key}="${media[key]}"`
              : "",
          )
          .join("");
        return `<figure class="rich-text-image"><img src="${escapeHTML(url.href)}" alt="${escapeHTML(media.alt)}"${dimensions} loading="lazy" />${typeof media.credit === "string" && media.credit ? `<figcaption>${escapeHTML(media.credit)}</figcaption>` : ""}</figure>`;
      },
    }),
  });
}

/** Whether a text shows anything: words, a featured list or a highlight. */
export const hasContent = (content?: RichText | null) =>
  Boolean(
    content &&
      (content.root.children.some(({ type }) => type === "block") ||
        convertLexicalToPlaintext({ data: content }).trim()),
  );

/** Plain text of the first paragraph that has any, for teasers and metadata. */
export function firstParagraph(content?: RichText): string {
  for (const node of content?.root.children ?? []) {
    if (node.type !== "paragraph") continue;
    const text = convertLexicalToPlaintext({
      data: { root: { ...content!.root, children: [node] } },
    }).trim();
    if (text) return text;
  }
  return "";
}
