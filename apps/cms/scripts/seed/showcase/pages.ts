import type { AuthorKey } from "./authors";
import type { PictureName } from "./pictures";
import { text } from "./text";

/** What the overview pages and the homepage show first; poems and events by English slug. */
export const homepage = {
  poem: "kitchen-table",
  introduction: "table-after" satisfies PictureName as PictureName,
  authors: [
    "berivan-aydar",
    "karim-nassar",
    "shirin-rahmani",
    "olena-marchenko",
  ] satisfies AuthorKey[] as AuthorKey[],
  // In all six languages.
  poems: ["pomegranate", "autocorrect", "wheat", "fog-landungsbruecken"],
};

export const overviewPictures = {
  poems: "open-book",
  authors: "coat-rack",
} satisfies Record<string, PictureName>;

export const eventsPage = {
  heading: text(
    "Bühnen für unsere Stimmen",
    "Where words bring us together",
    "كلمات تجمعنا",
    "واژه‌هایی که ما را به هم می‌رسانند",
    "Слова, що єднають",
    "Peyv me digihînin hev",
  ),
  introduction: text(
    "Lesungen, Schreibwerkstätten und offene Bühnen. Entdecke neue Stimmen und Geschichten in vielen Sprachen.",
    "Readings, writing workshops, and open stages. Discover new voices and stories in many languages.",
    "قراءات وورش كتابة ومنصات مفتوحة. اكتشفوا أصواتًا جديدة وحكايات بلغات متعددة.",
    "شعرخوانی، کارگاه نوشتن و صحنهٔ آزاد. صداها و داستان‌های تازه را به زبان‌های گوناگون کشف کنید.",
    "Читання, письменницькі майстерні та відкриті сцени. Відкрийте нові голоси й історії різними мовами.",
    "Xwendin, atolyeyên nivîsînê û sekeyên vekirî. Deng û çîrokên nû bi gelek zimanan nas bikin.",
  ),
  featured: "winter-reading-at-the-kitchen-table",
  additional: [
    "writing-at-the-long-table",
    "saz-cello-and-poems",
    "newroz-walk",
    "open-stage-in-the-courtyard",
  ],
};
