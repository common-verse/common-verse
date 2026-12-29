import type { AuthorKey } from "./authors";
import type { PictureName } from "./pictures";
import { text, type Texts } from "./text";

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

/** Heading, introduction and picture of the overviews other than the events page. */
export const overviewPages = {
  poems: {
    heading: text("Gedichte", "Poems", "القصائد", "شعرها", "Вірші", "Helbest"),
    introduction: text(
      "Junge Menschen schreiben über Ankunft, Erinnerung und Alltag – im Original und in Übersetzung.",
      "Young people write about arrival, memory and everyday life – in the original and in translation.",
      "شباب يكتبون عن الوصول والذاكرة والحياة اليومية، بلغتهم الأصلية وفي الترجمة.",
      "جوانان دربارهٔ رسیدن، خاطره و زندگی روزمره می‌نویسند؛ به زبان اصلی و در ترجمه.",
      "Молоді люди пишуть про прибуття, пам’ять і повсякдення – в оригіналі та в перекладі.",
      "Ciwan li ser gihîştin, bîranîn û jiyana rojane dinivîsin – bi zimanê orîjînal û bi wergerê.",
    ),
    picture: "open-book",
  },
  authors: {
    heading: text(
      "Autor:innen",
      "Authors",
      "الكتّاب",
      "نویسندگان",
      "Автори",
      "Nivîskar",
    ),
    introduction: text(
      "Die jungen Menschen hinter den Gedichten – manche mit Namen, manche mit Pseudonym.",
      "The young people behind the poems – some with their names, some with a pseudonym.",
      "الشابات والشبان وراء القصائد، بعضهم بأسمائهم وبعضهم بأسماء مستعارة.",
      "جوانانی که پشت این شعرها هستند؛ برخی با نام خود و برخی با نام مستعار.",
      "Молоді люди, що стоять за віршами, – дехто під власним ім’ям, дехто під псевдонімом.",
      "Ciwanên li pişt helbestan – hin bi navê xwe, hin bi navekî xwestî.",
    ),
    picture: "coat-rack",
  },
  articles: {
    heading: text(
      "Artikel",
      "Articles",
      "المقالات",
      "مقالات",
      "Статті",
      "Gotar",
    ),
    introduction: text(
      "Geschichten aus den Workshops, Gespräche und Einblicke in unsere Arbeit.",
      "Stories from the workshops, conversations and glimpses of our work.",
      "قصص من ورش الكتابة وحوارات ولمحات من عملنا.",
      "داستان‌هایی از کارگاه‌ها، گفت‌وگوها و نگاهی به کار ما.",
      "Історії з майстерень, розмови та погляд на нашу роботу.",
      "Çîrokên ji atolyeyan, hevpeyvîn û nêrînek li xebata me.",
    ),
    picture: null,
  },
  shop: {
    heading: text("Shop", "Shop", "المتجر", "فروشگاه", "Крамниця", "Firoşgeh"),
    introduction: text(
      "Bücher von The Poetry Project, versandt innerhalb Deutschlands.",
      "Books from The Poetry Project, shipped within Germany.",
      "كتب من The Poetry Project، مع الشحن داخل ألمانيا.",
      "کتاب‌هایی از The Poetry Project، با ارسال در داخل آلمان.",
      "Книжки від The Poetry Project з доставкою по Німеччині.",
      "Pirtûkên The Poetry Project, bi şandinê li hundirê Almanyayê.",
    ),
    picture: null,
  },
} satisfies Record<
  string,
  { heading: Texts; introduction: Texts; picture: PictureName | null }
>;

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
