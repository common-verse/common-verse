import type { Locale } from "@poetry/i18n";
import type { AuthorKey } from "./authors";

interface Version {
  title: string;
  content: string;
  /** One sentence for the info card, search engines and shared links. */
  description?: string;
  translators?: AuthorKey[];
}

interface ShowcasePoem {
  slugDe: string;
  slugEn: string;
  author: AuthorKey;
  original: Locale;
  year?: number;
  versions: Partial<Record<Locale, Version>>;
}

/**
 * Written for this seed. Some exist in all six languages, some in a few, and some only
 * in the original, so that every state of the website has a natural example.
 */
export const poems: ShowcasePoem[] = [
  {
    slugDe: "kuechentisch",
    slugEn: "kitchen-table",
    author: "olena-marchenko",
    original: "uk",
    year: 2023,
    versions: {
      uk: {
        title: "Кухонний стіл",
        content: `На цьому столі
лежали хліб, рахунки,
мої зошити з математики.

Тепер на ньому лежить карта.
Мама водить пальцем
туди, де закінчується папір.

Я кладу поруч ложку,
щоб місце пам’ятало,
що ми повернемося їсти.`,
        description: "Вірш про стіл, на якому вміщається ціла родина.",
      },
      de: {
        title: "Küchentisch",
        content: `Auf diesem Tisch
lagen Brot, Rechnungen,
meine Hefte aus Mathe.

Jetzt liegt eine Karte darauf.
Mama fährt mit dem Finger
bis dorthin, wo das Papier aufhört.

Ich lege einen Löffel daneben,
damit der Platz sich merkt,
dass wir zum Essen zurückkommen.`,
        description:
          "Ein Gedicht über einen Tisch, an dem eine ganze Familie Platz hat.",
        translators: ["jonas-lindner"],
      },
      en: {
        title: "Kitchen Table",
        content: `On this table
there was bread, there were bills,
my maths notebooks.

Now there is a map on it.
Mum moves her finger
to where the paper ends.

I put a spoon beside it
so the place remembers
that we are coming back to eat.`,
        description: "A poem about a table with room for a whole family.",
        translators: ["taras-hnatiuk"],
      },
      ar: {
        title: "طاولة المطبخ",
        content: `على هذه الطاولة
كان الخبز والفواتير
ودفاتر الرياضيات.

الآن عليها خريطة.
تمرّر أمي إصبعها
إلى حيث ينتهي الورق.

أضع ملعقة إلى جانبها
كي يتذكر المكان
أننا سنعود لنأكل.`,
        description: "قصيدة عن طاولة تتسع لعائلة كاملة.",
        translators: ["karim-nassar"],
      },
      fa: {
        title: "میز آشپزخانه",
        content: `روی این میز
نان بود و قبض‌ها
و دفترهای ریاضی من.

حالا نقشه‌ای روی آن است.
مادر انگشتش را می‌برد
تا جایی که کاغذ تمام می‌شود.

قاشقی کنارش می‌گذارم
تا این‌جا یادش بماند
که برای غذا برمی‌گردیم.`,
        description: "شعری دربارهٔ میزی که یک خانواده دورش جا می‌شود.",
        translators: ["shirin-rahmani"],
      },
      ku: {
        title: "Maseya metbexê",
        content: `Li ser vê maseyê
nan hebû, fatûre hebûn,
defterên min ên matematîkê.

Niha nexşeyek li ser e.
Dayê tiliya xwe dibe
heta cihê ku kaxez diqede.

Ez kevçiyekî datînim kêlekê
da ku cih ji bîr neke
ku em ê ji bo xwarinê vegerin.`,
        description: "Helbestek li ser maseyeke ku malbatek li dorê rûdine.",
        translators: ["berivan-aydar"],
      },
    },
  },
  {
    slugDe: "liste-der-dinge",
    slugEn: "list-of-things",
    author: "olena-marchenko",
    original: "uk",
    year: 2024,
    versions: {
      uk: {
        title: "Список речей",
        content: `Паспорт. Зарядка. Вода.
Светр, який ще пахне шафою.
Кіт, який не хоче в сумку.

Не взяла: балкон,
голос сусіда за стіною,
відповідь на його «добраніч».`,
      },
      de: {
        title: "Liste der Dinge",
        content: `Pass. Ladekabel. Wasser.
Der Pullover, der noch nach Schrank riecht.
Die Katze, die nicht in die Tasche will.

Nicht mitgenommen: den Balkon,
die Stimme des Nachbarn hinter der Wand,
die Antwort auf sein „Gute Nacht“.`,
        translators: ["jonas-lindner"],
      },
      en: {
        title: "List of Things",
        content: `Passport. Charger. Water.
The jumper that still smells of the wardrobe.
The cat that refuses the bag.

Not taken: the balcony,
the neighbour's voice behind the wall,
the answer to his “good night”.`,
        translators: ["taras-hnatiuk"],
      },
    },
  },
  {
    slugDe: "schluessel-im-blumentopf",
    slugEn: "key-in-the-flowerpot",
    author: "olena-marchenko",
    original: "uk",
    year: 2025,
    versions: {
      uk: {
        title: "Ключ у вазоні",
        content: `Ми сказали сусідці: ключ у вазоні,
під геранню, як завжди.
Поливай по середах.

Уже третя весна.
Вона надсилає світлини:
герань на балконі, герань на сходах,
герань у стаканчику від йогурту.

Ключа, пише вона, я не чіпала.
Він пустив коріння.`,
        description:
          "Вірш про сусідку, яка доглядає чужі квіти й чуже повернення.",
      },
      de: {
        title: "Schlüssel im Blumentopf",
        content: `Wir sagten der Nachbarin: Der Schlüssel liegt im Topf,
unter der Geranie, wie immer.
Gieß bitte mittwochs.

Es ist schon der dritte Frühling.
Sie schickt uns Fotos:
Geranien auf dem Balkon, Geranien auf der Treppe,
eine Geranie im Joghurtbecher.

Den Schlüssel, schreibt sie, habe ich nicht angerührt.
Er hat Wurzeln geschlagen.`,
        description:
          "Ein Gedicht über eine Nachbarin, die fremde Blumen und eine fremde Rückkehr hütet.",
        translators: ["jonas-lindner"],
      },
      en: {
        title: "Key in the Flowerpot",
        content: `We told the neighbour: the key is in the pot,
under the geranium, as always.
Water it on Wednesdays.

This is the third spring.
She sends us photographs:
geraniums on the balcony, geraniums on the stairs,
a geranium in a yoghurt pot.

The key, she writes, I have not touched.
It has taken root.`,
        description:
          "A poem about a neighbour who looks after other people's flowers and their return.",
        translators: ["taras-hnatiuk"],
      },
    },
  },
  {
    slugDe: "wartenummer",
    slugEn: "waiting-number",
    author: "olena-marchenko",
    original: "uk",
    year: 2023,
    versions: {
      uk: {
        title: "Номер у черзі",
        content: `На табло — сто сорок два.
У мене — двісті дев’ять.

Хлопчик поруч малює на талоні кита.
Жінка в червоному вчить слово
«Aufenthaltserlaubnis»,
ділить його навпіл, як батон,
і половину дає мені.

Коли нарешті світиться мій номер,
усі троє встаємо.`,
      },
      de: {
        title: "Wartenummer",
        content: `Auf der Anzeige: hundertzweiundvierzig.
In meiner Hand: zweihundertneun.

Der Junge neben mir malt einen Wal auf seinen Zettel.
Die Frau in Rot übt das Wort
Aufenthaltserlaubnis,
sie bricht es durch wie ein Brot
und gibt mir die Hälfte.

Als endlich meine Nummer leuchtet,
stehen wir alle drei auf.`,
        translators: ["jonas-lindner", "shirin-rahmani"],
      },
      en: {
        title: "Waiting Number",
        content: `On the display: one hundred and forty-two.
In my hand: two hundred and nine.

The boy beside me draws a whale on his ticket.
The woman in red is practising the word
Aufenthaltserlaubnis,
she breaks it in two like a loaf
and gives me half.

When my number finally lights up,
all three of us stand.`,
        translators: ["taras-hnatiuk"],
      },
    },
  },
  {
    slugDe: "strassenbahn-nummer-sechs",
    slugEn: "tram-number-six",
    author: "taras-hnatiuk",
    original: "uk",
    year: 2019,
    versions: {
      uk: {
        title: "Трамвай номер шість",
        content: `Двері відчиняються, входить осінь
без квитка.
Контролер робить вигляд, що не бачить.

На кінцевій усі виходять,
лише одна парасолька
їде ще коло.`,
        description: "Спостереження з кабіни водія.",
      },
      de: {
        title: "Straßenbahn Nummer sechs",
        content: `Die Tür geht auf, der Herbst steigt ein
ohne Fahrschein.
Der Kontrolleur tut, als sähe er nichts.

An der Endstation steigen alle aus,
nur ein Regenschirm
fährt noch eine Runde.`,
        description: "Eine Beobachtung aus der Fahrerkabine.",
        translators: ["jonas-lindner", "olena-marchenko"],
      },
      en: {
        title: "Tram Number Six",
        content: `The doors open and autumn gets on
without a ticket.
The inspector pretends not to see.

At the terminus everyone gets off,
only one umbrella
goes round again.`,
        description: "Something seen from the driver's cab.",
        translators: ["tasnim-osman"],
      },
    },
  },
  {
    slugDe: "regen-ueber-dem-marktplatz",
    slugEn: "rain-over-the-market-square",
    author: "taras-hnatiuk",
    original: "uk",
    versions: {
      uk: {
        title: "Дощ над площею Ринок",
        content: `Леви біля ратуші мокнуть мовчки.
Хтось продає каву з багажника.
Хтось купує дві
і довго стоїть сам.`,
      },
      en: {
        title: "Rain over the Market Square",
        content: `The lions by the town hall get wet in silence.
Someone sells coffee from a car boot.
Someone buys two
and stands there alone for a long time.`,
        translators: ["tasnim-osman"],
      },
    },
  },
  {
    slugDe: "endstation",
    slugEn: "terminus",
    author: "taras-hnatiuk",
    original: "uk",
    year: 2021,
    versions: {
      uk: {
        title: "Кінцева",
        content: `На кінцевій я маю сім хвилин.
Термос, зошит, вологі рукавиці.

Записую, що чув:
«Скажи їй, що я вже їду».
«Він завжди так каже».
«А море там є?»

Потім вмикаю світло в порожньому вагоні
й везу ці речення назад у місто,
може, хтось їх упізнає.`,
        description: "Сім хвилин перерви й три чужі речення.",
      },
      de: {
        title: "Endstation",
        content: `An der Endstation habe ich sieben Minuten.
Thermoskanne, Heft, feuchte Handschuhe.

Ich schreibe auf, was ich gehört habe:
„Sag ihr, ich bin schon unterwegs.“
„Das sagt er immer.“
„Gibt es dort ein Meer?“

Dann mache ich Licht im leeren Wagen
und fahre die Sätze zurück in die Stadt,
vielleicht erkennt sie jemand wieder.`,
        description:
          "Sieben Minuten Pause und drei Sätze, die jemand anderem gehören.",
        translators: ["jonas-lindner"],
      },
      en: {
        title: "Terminus",
        content: `At the terminus I have seven minutes.
Flask, notebook, damp gloves.

I write down what I heard:
“Tell her I'm on my way.”
“He always says that.”
“Is there a sea there?”

Then I switch on the lights in the empty carriage
and drive the sentences back into town,
in case somebody recognises them.`,
        description:
          "Seven minutes' break and three sentences that belong to somebody else.",
        translators: ["tasnim-osman"],
      },
    },
  },
  {
    slugDe: "unregelmaessige-verben",
    slugEn: "irregular-verbs",
    author: "taras-hnatiuk",
    original: "en",
    year: 2025,
    versions: {
      en: {
        title: "Irregular Verbs",
        content: `Go, went, gone, says the class.
Outside it is snowing on the bicycles.

Leave, left, left.
Lose, lost, lost.
Somebody laughs: why do they stop so early?

Because, I say, nothing more happened to them.
Then Oksana raises her hand
and asks for the past tense of home.`,
        description: "An English lesson in which one word has no past tense.",
      },
      uk: {
        title: "Неправильні дієслова",
        content: `Go, went, gone, — повторює клас.
Надворі сніг падає на велосипеди.

Leave, left, left.
Lose, lost, lost.
Хтось сміється: чому вони так рано спиняються?

Бо далі, кажу, з ними нічого не сталося.
Тоді Оксана піднімає руку
й питає, як буде «дім» у минулому часі.`,
        description:
          "Урок англійської, на якому одне слово не має минулого часу.",
        translators: ["olena-marchenko"],
      },
      de: {
        title: "Unregelmäßige Verben",
        content: `Go, went, gone, sagt die Klasse.
Draußen schneit es auf die Fahrräder.

Leave, left, left.
Lose, lost, lost.
Jemand lacht: Warum hören die so früh auf?

Weil ihnen, sage ich, danach nichts mehr passiert ist.
Da meldet sich Oksana
und fragt nach der Vergangenheit von Zuhause.`,
        description:
          "Eine Englischstunde, in der ein Wort keine Vergangenheit hat.",
        translators: ["jule-petersen"],
      },
    },
  },
  {
    slugDe: "granatapfel",
    slugEn: "pomegranate",
    author: "shirin-rahmani",
    original: "fa",
    year: 2025,
    versions: {
      fa: {
        title: "انار",
        content: `مادرم انار را می‌شکند
و چیزی نمی‌گوید.

دانه‌ها در کاسه می‌ریزند،
هر کدام یک خانه
با چراغی روشن.

می‌پرسم کدام خانهٔ ماست؟
می‌گوید: بخور،
راهش را پیدا می‌کنی.`,
        description: "شعری دربارهٔ خانه، میوه و سکوت یک مادر.",
      },
      de: {
        title: "Granatapfel",
        content: `Meine Mutter bricht den Granatapfel auf
und sagt nichts.

Die Kerne fallen in die Schale,
jeder ein Haus,
in dem Licht brennt.

Welches ist unseres?, frage ich.
Iss, sagt sie,
du wirst den Weg schon finden.`,
        description:
          "Ein Gedicht über Zuhause, eine Frucht und das Schweigen einer Mutter.",
        translators: ["parwana-yusufi"],
      },
      en: {
        title: "Pomegranate",
        content: `My mother breaks the pomegranate open
and says nothing.

The seeds fall into the bowl,
each of them a house
with a light on.

Which one is ours, I ask.
Eat, she says,
you will find the way.`,
        description: "A poem about home, a fruit and a mother's silence.",
        translators: ["parwana-yusufi", "jonas-lindner"],
      },
      ar: {
        title: "رمّانة",
        content: `تكسر أمي الرمانة
ولا تقول شيئًا.

تسقط الحبات في الوعاء،
كل حبة بيت
فيه ضوء.

أسألها: أيها بيتنا؟
تقول: كُلي،
ستجدين الطريق.`,
        description: "قصيدة عن البيت وثمرة وصمت أم.",
        translators: ["karim-nassar"],
      },
      uk: {
        title: "Гранат",
        content: `Мама розламує гранат
і мовчить.

Зернята падають у миску,
кожне — дім,
де горить світло.

Котрий із них наш? — питаю.
Їж, — каже вона, —
дорогу знайдеш.`,
        description: "Вірш про дім, плід і мамине мовчання.",
        translators: ["olena-marchenko"],
      },
      ku: {
        title: "Hinar",
        content: `Diya min hinarê dişikîne
û tiştekî nabêje.

Lib dikevin tasê,
her yek malek e
ku ronahî tê de ye.

Ez dipirsim: kîjan a me ye?
Ew dibêje: bixwe,
tu yê rê bibînî.`,
        description: "Helbestek li ser mal, fêkiyek û bêdengiya dayikekê.",
        translators: ["berivan-aydar"],
      },
    },
  },
  {
    slugDe: "zugfenster",
    slugEn: "train-window",
    author: "shirin-rahmani",
    original: "fa",
    year: 2022,
    versions: {
      fa: {
        title: "پنجرهٔ قطار",
        content: `در شیشه دو نفر نشسته‌اند:
من، و کسی شبیه من
که به آن‌طرف می‌رود.

در ایستگاه بعد
برایش دست تکان می‌دهم.`,
      },
      de: {
        title: "Zugfenster",
        content: `In der Scheibe sitzen zwei:
ich, und jemand wie ich,
die in die andere Richtung fährt.

An der nächsten Station
winke ich ihr zu.`,
        translators: ["parwana-yusufi"],
      },
      en: {
        title: "Train Window",
        content: `Two people sit in the glass:
me, and someone like me
who is going the other way.

At the next station
I wave to her.`,
        translators: ["jonas-lindner"],
      },
    },
  },
  {
    slugDe: "meine-schwester-ruft-an",
    slugEn: "my-sister-calls",
    author: "shirin-rahmani",
    original: "fa",
    year: 2023,
    versions: {
      fa: {
        title: "خواهرم زنگ می‌زند",
        content: `تصویرش می‌ایستد،
دهانش باز است
وسط یک خنده.

سه ثانیه
از همهٔ عکس‌های خانه
زنده‌تر است.`,
      },
      de: {
        title: "Meine Schwester ruft an",
        content: `Ihr Bild bleibt stehen,
der Mund offen
mitten in einem Lachen.

Drei Sekunden lang
ist sie lebendiger
als alle Fotos in der Wohnung.`,
        translators: ["parwana-yusufi"],
      },
      en: {
        title: "My Sister Calls",
        content: `Her picture freezes,
mouth open
in the middle of a laugh.

For three seconds
she is more alive
than all the photos in the flat.`,
        translators: ["tasnim-osman"],
      },
    },
  },
  {
    slugDe: "haft-sin-in-neukoelln",
    slugEn: "haft-sin-in-neukoelln",
    author: "shirin-rahmani",
    original: "fa",
    year: 2024,
    versions: {
      fa: {
        title: "هفت‌سین در نویکلن",
        content: `سیب از بازار ترک‌ها،
سیر از همسایه،
سکه‌ها یورو هستند.

ماهی نخریدیم.
پسر همسایه یکی کشید
و گفت: این یکی نمی‌میرد.`,
        description: "نوروز در طبقهٔ چهارم.",
      },
      de: {
        title: "Haft-Sin in Neukölln",
        content: `Der Apfel vom Markt am Ufer,
der Knoblauch von der Nachbarin,
die Münzen sind Euro.

Einen Fisch haben wir nicht gekauft.
Der Nachbarsjunge malt einen
und sagt: Der hier stirbt nicht.`,
        description: "Das persische Neujahr im vierten Stock.",
        translators: ["parwana-yusufi", "miriam-falk"],
      },
      en: {
        title: "Haft-Sin in Neukölln",
        content: `The apple is from the market by the canal,
the garlic from the neighbour,
the coins are euros.

We did not buy a fish.
The boy next door draws one
and says: this one will not die.`,
        description: "Persian New Year on the fourth floor.",
        translators: ["jonas-lindner"],
      },
      ku: {
        title: "Heft-Sîn li Neuköllnê",
        content: `Sêv ji bazara ber avê,
sîr ji cîranê,
pere euro ne.

Me masî nekirî.
Kurê cîranê yekî xêz dike
û dibêje: ev namire.`,
        description: "Newroza farisî li qatê çaran.",
        translators: ["azad-demir"],
      },
    },
  },
  {
    slugDe: "die-dritte-sprache",
    slugEn: "the-third-language",
    author: "shirin-rahmani",
    original: "fa",
    year: 2026,
    versions: {
      fa: {
        title: "زبان سوم",
        content: `به فارسی خواب می‌بینم،
به آلمانی بیدار می‌شوم.

میان این دو
زبانی هست
که فقط یک کلمه دارد:
هنوز.`,
      },
      de: {
        title: "Die dritte Sprache",
        content: `Ich träume auf Persisch,
ich wache auf Deutsch auf.

Dazwischen
gibt es eine Sprache
mit nur einem Wort:
noch.`,
        translators: ["parwana-yusufi"],
      },
      en: {
        title: "The Third Language",
        content: `I dream in Persian,
I wake up in German.

In between
there is a language
with only one word:
still.`,
        translators: ["tasnim-osman"],
      },
      uk: {
        title: "Третя мова",
        content: `Мені сниться перською,
прокидаюся німецькою.

Поміж ними
є мова,
де лише одне слово:
ще.`,
        translators: ["olena-marchenko"],
      },
    },
  },
  {
    slugDe: "maulbeeren",
    slugEn: "mulberries",
    author: "parwana-yusufi",
    original: "fa",
    year: 2024,
    versions: {
      fa: {
        title: "شاه‌توت",
        content: `پیراهن مکتبم لکهٔ توت داشت،
مادر گفت: پاک نمی‌شود.

حالا پیراهن نیست،
مکتب نیست،
لکه هنوز روی انگشتم است
وقتی می‌نویسم.`,
        description: "شعری دربارهٔ آنچه می‌ماند.",
      },
      de: {
        title: "Maulbeeren",
        content: `Mein Schulkleid hatte einen Maulbeerfleck,
Mutter sagte: Der geht nicht raus.

Jetzt gibt es das Kleid nicht mehr,
die Schule nicht mehr,
nur der Fleck ist noch an meinem Finger,
wenn ich schreibe.`,
        description: "Ein Gedicht über das, was bleibt.",
        translators: ["shirin-rahmani"],
      },
      en: {
        title: "Mulberries",
        content: `My school dress had a mulberry stain,
Mother said: that will not wash out.

Now the dress is gone,
the school is gone,
only the stain is still on my finger
when I write.`,
        description: "A poem about what remains.",
        translators: ["jonas-lindner"],
      },
    },
  },
  {
    slugDe: "hausaufgabe",
    slugEn: "homework",
    author: "parwana-yusufi",
    original: "fa",
    versions: {
      fa: {
        title: "مشق شب",
        content: `ده بار بنویس: من این‌جا هستم.

یک بار با مداد،
یک بار با صدای بلند،
هشت بار در راه خانه.`,
      },
    },
  },
  {
    slugDe: "kassenbon",
    slugEn: "till-receipt",
    author: "parwana-yusufi",
    original: "fa",
    year: 2026,
    versions: {
      fa: {
        title: "رسید خرید",
        content: `در کتاب‌فروشی پشت رسیدها می‌نویسم،
چون کاغذ دیگری نزدیکم نیست.

مردی کتاب آشپزی می‌خرد
و می‌گوید تنهاست.
دختری فرهنگ لغت می‌خرد
و می‌پرسد: واژهٔ دلتنگی کدام صفحه است؟

شب جیب‌هایم را خالی می‌کنم:
یازده یورو و نود سنت،
سه بیت،
و یک شمارهٔ صفحه.`,
        description: "شعری که پشت رسیدهای یک کتاب‌فروشی نوشته شد.",
      },
      de: {
        title: "Kassenbon",
        content: `In der Buchhandlung schreibe ich auf Kassenbons,
weil gerade kein anderes Papier da ist.

Ein Mann kauft ein Kochbuch
und sagt, dass er allein lebt.
Ein Mädchen kauft ein Wörterbuch
und fragt, auf welcher Seite Heimweh steht.

Abends leere ich meine Taschen:
elf Euro neunzig,
drei Verse
und eine Seitenzahl.`,
        description:
          "Ein Gedicht, das auf den Kassenbons einer Buchhandlung entstanden ist.",
        translators: ["shirin-rahmani"],
      },
      en: {
        title: "Till Receipt",
        content: `In the bookshop I write on the backs of receipts
because there is no other paper near me.

A man buys a cookery book
and says he lives alone.
A girl buys a dictionary
and asks which page homesickness is on.

In the evening I empty my pockets:
eleven euros ninety,
three lines of verse
and a page number.`,
        description: "A poem written on the receipts of a bookshop.",
        translators: ["jonas-lindner", "shirin-rahmani"],
      },
    },
  },
  {
    slugDe: "mein-bruder-lernt-schwimmen",
    slugEn: "my-brother-learns-to-swim",
    author: "parwana-yusufi",
    original: "fa",
    year: 2023,
    versions: {
      fa: {
        title: "برادرم شنا یاد می‌گیرد",
        content: `برادرم در هرات فقط جوی آب را می‌شناخت.
حالا کنار استخر ایستاده
با عینکی که برایش بزرگ است.

مربی می‌گوید: آب تو را نگه می‌دارد.
برادرم به من نگاه می‌کند.
به فارسی می‌پرسد: راست می‌گوید؟

من شنا بلد نیستم.
می‌گویم: بله.
و او می‌پرد.`,
      },
      de: {
        title: "Mein Bruder lernt schwimmen",
        content: `In Herat kannte mein Bruder nur den Wassergraben.
Jetzt steht er am Beckenrand
mit einer Brille, die ihm zu groß ist.

Die Trainerin sagt: Das Wasser trägt dich.
Mein Bruder schaut mich an.
Auf Persisch fragt er: Stimmt das?

Ich kann nicht schwimmen.
Ich sage: Ja.
Und er springt.`,
        translators: ["shirin-rahmani"],
      },
      en: {
        title: "My Brother Learns to Swim",
        content: `In Herat my brother only knew the water channel.
Now he is standing at the edge of the pool
in goggles that are too big for him.

The instructor says: the water will hold you.
My brother looks at me.
In Persian he asks: is that true?

I cannot swim.
I say: yes.
And he jumps.`,
        translators: ["jonas-lindner", "shirin-rahmani"],
      },
    },
  },
  {
    slugDe: "schluessel",
    slugEn: "keys",
    author: "karim-nassar",
    original: "ar",
    year: 2018,
    versions: {
      ar: {
        title: "مفاتيح",
        content: `في جيبي أربعة مفاتيح:
للبيت، للمحل،
لدراجة أخي،
وواحد لا أعرف بابه.

الأبواب الثلاثة لم تعد هناك.
أحمل الرابع بحذر،
فهو الوحيد
الذي قد يفتح شيئًا.`,
        description: "قصيدة صانع أقفال عن الأبواب التي لم تعد موجودة.",
      },
      de: {
        title: "Schlüssel",
        content: `In meiner Tasche sind vier Schlüssel:
für das Haus, für den Laden,
für das Fahrrad meines Bruders
und einer, dessen Tür ich nicht kenne.

Die drei Türen gibt es nicht mehr.
Den vierten trage ich vorsichtig,
er ist der einzige,
der noch etwas öffnen könnte.`,
        description:
          "Das Gedicht eines Schlossers über Türen, die es nicht mehr gibt.",
        translators: ["miriam-falk"],
      },
      en: {
        title: "Keys",
        content: `There are four keys in my pocket:
for the house, for the shop,
for my brother's bicycle,
and one whose door I do not know.

The three doors are gone.
I carry the fourth with care,
it is the only one
that might still open something.`,
        description: "A locksmith's poem about doors that no longer exist.",
        translators: ["tasnim-osman"],
      },
      fa: {
        title: "کلیدها",
        content: `در جیبم چهار کلید است:
کلید خانه، کلید مغازه،
کلید دوچرخهٔ برادرم،
و یکی که درش را نمی‌شناسم.

آن سه در دیگر نیستند.
چهارمی را با احتیاط با خود می‌برم،
تنها کلیدی است
که شاید هنوز چیزی را باز کند.`,
        description: "شعر یک قفل‌ساز دربارهٔ درهایی که دیگر نیستند.",
        translators: ["shirin-rahmani"],
      },
      uk: {
        title: "Ключі",
        content: `У моїй кишені чотири ключі:
від дому, від крамниці,
від братового велосипеда
і один — не знаю від яких дверей.

Тих трьох дверей уже немає.
Четвертий ношу обережно,
він єдиний,
що може ще щось відчинити.`,
        description: "Вірш слюсаря про двері, яких уже немає.",
        translators: ["olena-marchenko"],
      },
      ku: {
        title: "Kilît",
        content: `Di berîka min de çar kilît hene:
ya malê, ya dikanê,
ya bisiklêta birayê min
û yek ku ez deriyê wê nas nakim.

Ew her sê derî êdî tune ne.
Ez ya çaremîn bi baldarî hildigirim,
tenê ew e
ku dibe hê tiştekî veke.`,
        description: "Helbesta kilîtçêkerekî li ser deriyên ku êdî tune ne.",
        translators: ["berivan-aydar"],
      },
    },
  },
  {
    slugDe: "kaffee",
    slugEn: "coffee",
    author: "karim-nassar",
    original: "ar",
    year: 2021,
    versions: {
      ar: {
        title: "قهوة",
        content: `أغليها ثلاث مرات
كما كان أبي يفعل.

في المرة الأولى أقول اسمه،
في الثانية أصمت،
في الثالثة
يدق الجيران الباب
ويسألون عن الرائحة.`,
      },
      de: {
        title: "Kaffee",
        content: `Ich lasse ihn dreimal aufkochen,
wie mein Vater es tat.

Beim ersten Mal sage ich seinen Namen,
beim zweiten schweige ich,
beim dritten
klopfen die Nachbarn an
und fragen nach dem Duft.`,
        translators: ["miriam-falk"],
      },
      en: {
        title: "Coffee",
        content: `I let it boil three times,
the way my father did.

The first time I say his name,
the second I am silent,
the third
the neighbours knock
and ask about the smell.`,
        translators: ["tasnim-osman"],
      },
    },
  },
  {
    slugDe: "werkstatt",
    slugEn: "workshop",
    author: "karim-nassar",
    original: "ar",
    year: 2019,
    versions: {
      ar: {
        title: "ورشة",
        content: `علّمني معلّمي أن أصغي إلى القفل
قبل أن ألمسه.

قال: كل باب يتذكر
آخر يد أغلقته.
لا تكسره. اسأله.

اليوم في برلين
نسيت جارتي مفتاحها.
وضعت أذني على الخشب،
فسمعت، بعيدًا جدًا،
شارعنا.`,
        description: "قصيدة عن مهنة تبدأ بالإصغاء.",
      },
      de: {
        title: "Werkstatt",
        content: `Mein Meister hat mir beigebracht,
dem Schloss erst zuzuhören und es dann zu berühren.

Jede Tür, sagte er, erinnert sich
an die letzte Hand, die sie geschlossen hat.
Brich sie nicht auf. Frag sie.

Heute, in Berlin,
hat meine Nachbarin ihren Schlüssel vergessen.
Ich legte das Ohr ans Holz
und hörte, sehr weit weg,
unsere Straße.`,
        description: "Ein Gedicht über ein Handwerk, das mit Zuhören beginnt.",
        translators: ["miriam-falk"],
      },
      en: {
        title: "Workshop",
        content: `My master taught me to listen to the lock
before I touch it.

Every door, he said, remembers
the last hand that closed it.
Do not break it. Ask it.

Today, in Berlin,
my neighbour forgot her key.
I put my ear to the wood
and heard, very far away,
our street.`,
        description: "A poem about a craft that begins with listening.",
        translators: ["miriam-falk"],
      },
    },
  },
  {
    slugDe: "jasmin-am-kanal",
    slugEn: "jasmine-by-the-canal",
    author: "karim-nassar",
    original: "ar",
    year: 2024,
    versions: {
      ar: {
        title: "ياسمين عند القناة",
        content: `امرأة تمرّ على دراجة
وعطرها ياسمين.

لثلاث ثوانٍ
يصير للقناة سور من حجر أسود،
وللبط لهجة أبي،
ويناديني أحدهم إلى الغداء.

ثم تتبدل الإشارة إلى الأخضر.
أقول للبط: مرحبًا،
بالألمانية، كي لا يخاف.`,
      },
      de: {
        title: "Jasmin am Kanal",
        content: `Eine Frau fährt auf dem Rad vorbei,
ihr Parfum ist Jasmin.

Drei Sekunden lang
hat der Kanal eine Mauer aus schwarzem Stein,
die Enten sprechen wie mein Vater,
und jemand ruft mich zum Mittagessen.

Dann wird die Ampel grün.
Ich sage den Enten Guten Tag,
auf Deutsch, damit sie nicht erschrecken.`,
        translators: ["miriam-falk", "berivan-aydar"],
      },
      en: {
        title: "Jasmine by the Canal",
        content: `A woman rides past on a bicycle,
her perfume is jasmine.

For three seconds
the canal has a wall of black stone,
the ducks speak like my father
and somebody calls me in to lunch.

Then the light turns green.
I say good afternoon to the ducks,
in German, so as not to frighten them.`,
        translators: ["tasnim-osman"],
      },
    },
  },
  {
    slugDe: "zwei-nile",
    slugEn: "two-niles",
    author: "tasnim-osman",
    original: "ar",
    year: 2020,
    versions: {
      ar: {
        title: "نيلان",
        content: `في مدينتي يلتقي نهران
ولا يختلطان فورًا.

يمشيان جنبًا إلى جنب،
الأزرق والأبيض،
مثل لغتين
في فم واحد.`,
        description: "قصيدة عن ملتقى النيلين وعن لغتين.",
      },
      de: {
        title: "Zwei Nile",
        content: `In meiner Stadt treffen sich zwei Flüsse
und mischen sich nicht sofort.

Sie gehen nebeneinander her,
der blaue und der weiße,
wie zwei Sprachen
in einem Mund.`,
        description:
          "Ein Gedicht über den Zusammenfluss der Nile und über zwei Sprachen.",
        translators: ["miriam-falk"],
      },
      en: {
        title: "Two Niles",
        content: `In my city two rivers meet
and do not mix at once.

They walk side by side,
the blue one and the white,
like two languages
in one mouth.`,
        description:
          "A poem about the meeting of the Niles and about two languages.",
        translators: ["miriam-falk"],
      },
    },
  },
  {
    slugDe: "autokorrektur",
    slugEn: "autocorrect",
    author: "tasnim-osman",
    original: "en",
    year: 2025,
    versions: {
      en: {
        title: "Autocorrect",
        content: `My phone does not believe in my name.
It offers me Transit,
it offers me Tasks,
once, late at night, Jasmine.

I add myself to the dictionary.
Are you sure? it asks.

It is the first time today
that anyone has checked.`,
        description:
          "What happens when a phone thinks a name is a spelling mistake.",
      },
      de: {
        title: "Autokorrektur",
        content: `Mein Handy glaubt nicht an meinen Namen.
Es bietet mir Transit an,
es bietet mir Tasche an,
einmal, spät nachts, Jasmin.

Ich füge mich dem Wörterbuch hinzu.
Bist du sicher?, fragt es.

Es ist das erste Mal heute,
dass jemand nachfragt.`,
        description:
          "Was passiert, wenn ein Handy einen Namen für einen Tippfehler hält.",
        translators: ["jonas-lindner"],
      },
      ar: {
        title: "تصحيح تلقائي",
        content: `هاتفي لا يصدّق اسمي.
يقترح عليّ: تسليم،
يقترح عليّ: تصميم،
ومرة، في آخر الليل: ياسمين.

أضيف نفسي إلى القاموس.
يسألني: هل أنتِ متأكدة؟

إنها المرة الأولى اليوم
التي يسألني فيها أحد.`,
        description: "ماذا يحدث حين يظن الهاتف أن الاسم خطأ إملائي؟",
        translators: ["karim-nassar"],
      },
      fa: {
        title: "تصحیح خودکار",
        content: `گوشی‌ام نامم را باور نمی‌کند.
پیشنهاد می‌دهد: تصمیم،
پیشنهاد می‌دهد: تسلیم،
یک بار، دیروقت شب: یاسمین.

خودم را به واژه‌نامه اضافه می‌کنم.
می‌پرسد: مطمئنی؟

امروز اولین بار است
که کسی از من می‌پرسد.`,
        description: "وقتی گوشی یک نام را غلط املایی می‌داند.",
        translators: ["parwana-yusufi"],
      },
      uk: {
        title: "Автовиправлення",
        content: `Мій телефон не вірить у моє ім’я.
Пропонує мені «таксі»,
пропонує «таємницю»,
а якось пізно вночі — «жасмин».

Я додаю себе до словника.
Ви впевнені? — питає він.

Сьогодні це вперше,
коли хтось перепитав.`,
        description: "Що буває, коли телефон вважає ім’я помилкою.",
        translators: ["taras-hnatiuk"],
      },
      ku: {
        title: "Rastkirina bixweber",
        content: `Telefona min bi navê min bawer nake.
Ew ji min re dibêje: tesmîm,
dibêje: teslîm,
carekê, dereng bi şev: yasemîn.

Ez xwe li ferhengê zêde dikim.
Ew dipirse: tu piştrast î?

Îro cara yekem e
ku kesek dipirse.`,
        description: "Dema ku telefon navekî wek şaşiyekê dibîne.",
        translators: ["azad-demir"],
      },
    },
  },
  {
    slugDe: "fehlermeldung",
    slugEn: "error-message",
    author: "tasnim-osman",
    original: "en",
    year: 2024,
    versions: {
      en: {
        title: "Error Message",
        content: `Your address could not be found.
Please check the spelling.

I check the spelling:
the house with the blue door,
after the bakery, ask for Hajja Amna,
everybody knows her.

This field is too short, says the form.
I agree with the form.
I press send
and somewhere the bakery opens.`,
        description:
          "A form asks for an address that does not fit into the field.",
      },
      ar: {
        title: "رسالة خطأ",
        content: `تعذّر العثور على عنوانك.
يرجى التحقق من الإملاء.

أتحقق من الإملاء:
البيت ذو الباب الأزرق،
بعد المخبز، اسألوا عن الحاجّة آمنة،
الكل يعرفها.

يقول النموذج: هذا الحقل قصير جدًا.
أوافقه الرأي.
أضغط على إرسال،
وفي مكان ما يفتح المخبز.`,
        description: "استمارة تطلب عنوانًا لا يتسع له الحقل.",
        translators: ["miriam-falk"],
      },
      de: {
        title: "Fehlermeldung",
        content: `Ihre Adresse konnte nicht gefunden werden.
Bitte prüfen Sie die Schreibweise.

Ich prüfe die Schreibweise:
das Haus mit der blauen Tür,
nach der Bäckerei, fragen Sie nach Hadscha Amna,
alle kennen sie.

Dieses Feld ist zu kurz, sagt das Formular.
Ich gebe dem Formular recht.
Ich drücke auf Senden,
und irgendwo öffnet die Bäckerei.`,
        description:
          "Ein Formular fragt nach einer Adresse, die nicht ins Feld passt.",
        translators: ["miriam-falk"],
      },
    },
  },
  {
    slugDe: "tee-um-fuenf",
    slugEn: "tea-at-five",
    author: "tasnim-osman",
    original: "ar",
    year: 2022,
    versions: {
      ar: {
        title: "شاي الخامسة",
        content: `في الخرطوم كانت الساعة الخامسة
تعني النعناع والهيل
وكرسيًا إضافيًا لمن قد يأتي.

في المكتب تعني الخامسة
أن الشاشات تنطفئ واحدة بعد أخرى.

اليوم وضعتُ كرسيًا قرب آلة القهوة.
جلست عليه ليزا من المحاسبة،
ثم الحارس،
ثم سألنا أحدهم: ماذا نحتفل؟`,
      },
      en: {
        title: "Tea at Five",
        content: `In Khartoum five o'clock
meant mint and cardamom
and an extra chair for whoever might come.

In the office five o'clock means
the screens go dark one after another.

Today I put a chair beside the coffee machine.
Lisa from accounts sat down on it,
then the security guard,
then somebody asked us: what are we celebrating?`,
        translators: ["miriam-falk"],
      },
      de: {
        title: "Tee um fünf",
        content: `In Khartum bedeutete fünf Uhr
Minze und Kardamom
und einen Stuhl mehr, falls jemand kommt.

Im Büro bedeutet fünf Uhr,
dass ein Bildschirm nach dem anderen dunkel wird.

Heute habe ich einen Stuhl neben die Kaffeemaschine gestellt.
Lisa aus der Buchhaltung setzte sich darauf,
dann der Wachmann,
dann fragte jemand: Was feiern wir?`,
        translators: ["karim-nassar"],
      },
    },
  },
  {
    slugDe: "meer-von-hinten",
    slugEn: "the-sea-from-behind",
    author: "nachtzug",
    original: "ar",
    year: 2022,
    versions: {
      ar: {
        title: "البحر من الخلف",
        content: `الجميع يصوّر البحر من الأمام.
أنا جلست في آخر المقهى
ورأيته من الخلف:

كان يجرّ كرسيًا،
وكان متعبًا مثلنا.`,
      },
      de: {
        title: "Das Meer von hinten",
        content: `Alle fotografieren das Meer von vorn.
Ich saß ganz hinten im Café
und sah es von hinten:

Es zog einen Stuhl hinter sich her
und war so müde wie wir.`,
        translators: ["miriam-falk", "karim-nassar"],
      },
      en: {
        title: "The Sea from Behind",
        content: `Everyone photographs the sea from the front.
I sat at the back of the café
and saw it from behind:

it was dragging a chair
and was as tired as we were.`,
        translators: ["tasnim-osman"],
      },
    },
  },
  {
    slugDe: "sprachnachricht",
    slugEn: "voice-message",
    author: "nachtzug",
    original: "ar",
    year: 2024,
    versions: {
      ar: {
        title: "رسالة صوتية",
        content: `أربع دقائق واثنتا عشرة ثانية.
في الدقيقة الأولى الريح،
في الثانية بائع خضار،
في الثالثة لا أحد.

ثم صوتك يقول:
حسنًا، لا شيء مهم،
أردت فقط أن أُسمعك الشارع.`,
      },
    },
  },
  {
    slugDe: "gleis-neun",
    slugEn: "platform-nine",
    author: "nachtzug",
    original: "ar",
    year: 2023,
    versions: {
      ar: {
        title: "الرصيف التاسع",
        content: `القطار متأخر خمسين دقيقة.
الجميع ينظر إلى اللوحة
كأنها ستعتذر.

رجل يقشّر برتقالة
ويوزّعها على الغرباء.
للبرتقالة عشرة فصوص
ونحن أحد عشر.

الأخير يأخذ الرائحة.
كنتُ الأخير.
وصلتُ بها حتى فيينا.`,
        description: "برتقالة واحدة وأحد عشر مسافرًا ينتظرون.",
      },
      de: {
        title: "Gleis neun",
        content: `Der Zug hat fünfzig Minuten Verspätung.
Alle schauen auf die Tafel,
als würde sie sich gleich entschuldigen.

Ein Mann schält eine Orange
und verteilt sie an Fremde.
Die Orange hat zehn Stücke,
wir sind elf.

Wer zuletzt kommt, bekommt den Duft.
Ich kam zuletzt.
Er reichte bis Wien.`,
        description: "Eine Orange und elf Menschen, die warten.",
        translators: ["karim-nassar"],
      },
      en: {
        title: "Platform Nine",
        content: `The train is fifty minutes late.
Everyone looks at the board
as if it were about to apologise.

A man peels an orange
and hands it round to strangers.
The orange has ten segments,
there are eleven of us.

Whoever comes last gets the scent.
I came last.
It lasted as far as Vienna.`,
        description: "One orange and eleven people waiting.",
        translators: ["tasnim-osman"],
      },
    },
  },
  {
    slugDe: "leuchtturm",
    slugEn: "lighthouse",
    author: "nachtzug",
    original: "de",
    year: 2025,
    versions: {
      de: {
        title: "Leuchtturm",
        content: `Mein Großvater war kein Seemann.
Er hatte einen Kiosk am Hafen
und ließ nachts das Licht an.

Falls jemand Zigaretten braucht, sagte er.
Oder eine Richtung.

In meiner Küche in Berlin
brennt über dem Herd eine kleine Lampe.
Der Strom ist teuer.
Ich brauche keine Zigaretten.
Ich lasse sie an.`,
        description:
          "Ein Gedicht über ein Licht, das jemand für andere brennen lässt.",
      },
      ar: {
        title: "منارة",
        content: `لم يكن جدي بحّارًا.
كان له كشك عند الميناء
وكان يترك الضوء مشتعلًا في الليل.

كان يقول: ربما احتاج أحدهم إلى سجائر،
أو إلى اتجاه.

في مطبخي في برلين
مصباح صغير فوق الموقد.
الكهرباء غالية.
لا أحتاج إلى سجائر.
أتركه مشتعلًا.`,
        description: "قصيدة عن ضوء يتركه أحدهم مشتعلًا للآخرين.",
        translators: ["karim-nassar"],
      },
      en: {
        title: "Lighthouse",
        content: `My grandfather was no sailor.
He had a kiosk by the harbour
and left the light on at night.

In case someone needs cigarettes, he said.
Or a direction.

In my kitchen in Berlin
a small lamp burns above the cooker.
Electricity is expensive.
I do not need cigarettes.
I leave it on.`,
        description: "A poem about a light that somebody leaves on for others.",
        translators: ["jule-petersen"],
      },
    },
  },
  {
    slugDe: "weizen",
    slugEn: "wheat",
    author: "berivan-aydar",
    original: "ku",
    year: 2025,
    versions: {
      ku: {
        title: "Genim",
        content: `Dapîra min bi destê xwe
genim dipîva.

Lepek ji bo nan,
lepek ji bo çûkan,
lepek ji bo kesê
ku hê nehatiye.

Ez îro birinc dipîvim
û lepeke zêde
her tim dimîne.`,
        description: "Helbestek li ser pîvandin û mêvandariyê.",
      },
      de: {
        title: "Weizen",
        content: `Meine Großmutter maß den Weizen
mit der Hand.

Eine Handvoll für das Brot,
eine Handvoll für die Vögel,
eine Handvoll für den Menschen,
der noch nicht da ist.

Heute messe ich Reis,
und immer
bleibt eine Handvoll übrig.`,
        description: "Ein Gedicht über das Messen und die Gastfreundschaft.",
        translators: ["azad-demir"],
      },
      en: {
        title: "Wheat",
        content: `My grandmother measured the wheat
by hand.

One handful for the bread,
one handful for the birds,
one handful for the person
who has not arrived yet.

Today I measure rice,
and there is always
one handful left over.`,
        description: "A poem about measuring and hospitality.",
        translators: ["azad-demir", "jonas-lindner"],
      },
      ar: {
        title: "قمح",
        content: `كانت جدتي تكيل القمح
بيدها.

حفنة للخبز،
حفنة للطيور،
حفنة لمن
لم يصل بعد.

اليوم أكيل الأرز،
وتبقى دائمًا
حفنة زائدة.`,
        description: "قصيدة عن الكيل وكرم الضيافة.",
        translators: ["karim-nassar"],
      },
      fa: {
        title: "گندم",
        content: `مادربزرگم گندم را
با دست اندازه می‌گرفت.

یک مشت برای نان،
یک مشت برای پرنده‌ها،
یک مشت برای کسی
که هنوز نرسیده.

امروز برنج اندازه می‌گیرم
و همیشه
یک مشت زیاد می‌آید.`,
        description: "شعری دربارهٔ اندازه گرفتن و مهمان‌نوازی.",
        translators: ["shirin-rahmani"],
      },
      uk: {
        title: "Пшениця",
        content: `Моя бабуся міряла пшеницю
рукою.

Жменя на хліб,
жменя птахам,
жменя тому,
хто ще не прийшов.

Сьогодні я міряю рис,
і щоразу
лишається зайва жменя.`,
        description: "Вірш про міру та гостинність.",
        translators: ["olena-marchenko"],
      },
    },
  },
  {
    slugDe: "mein-name",
    slugEn: "my-name",
    author: "berivan-aydar",
    original: "ku",
    year: 2023,
    versions: {
      ku: {
        title: "Navê min",
        content: `Li dibistanê navê min
bê şapik hat nivîsandin.

Sî sal şûnda
ez wê şapikê datînim ser î
û derdikevim derve.`,
      },
      de: {
        title: "Mein Name",
        content: `In der Schule schrieb man meinen Namen
ohne das Dach auf dem i.

Dreißig Jahre später
setze ich das Dach wieder auf
und gehe hinaus.`,
        translators: ["azad-demir"],
      },
      en: {
        title: "My Name",
        content: `At school they wrote my name
without the roof on the i.

Thirty years later
I put the roof back on
and go outside.`,
        translators: ["azad-demir", "tasnim-osman"],
      },
    },
  },
  {
    slugDe: "grossmutters-faden",
    slugEn: "grandmothers-thread",
    author: "berivan-aydar",
    original: "ku",
    year: 2024,
    versions: {
      ku: {
        title: "Tayê dapîrê",
        content: `Dapîra min nikaribû bixwîne.
Lê wê navên me hemûyan
li ser balîfan neqişandin.

Sor ji bo yên çûyî,
kesk ji bo yên mayî,
zer ji bo yên ku hîn nehatine.

Îro li ser balîfa xwe
min tayek zer dît.
Min derzî anî
û min dest pê kir.`,
        description: "Helbestek li ser jinekê ku bi tayan dinivîsand.",
      },
      de: {
        title: "Großmutters Faden",
        content: `Meine Großmutter konnte nicht lesen.
Aber sie hat unser aller Namen
auf Kissen gestickt.

Rot für die, die gegangen sind,
grün für die, die geblieben sind,
gelb für die, die noch kommen.

Heute fand ich auf meinem Kissen
einen gelben Faden.
Ich holte eine Nadel
und fing an.`,
        description:
          "Ein Gedicht über eine Frau, die mit Fäden geschrieben hat.",
        translators: ["azad-demir"],
      },
      en: {
        title: "Grandmother's Thread",
        content: `My grandmother could not read.
But she embroidered all our names
on pillows.

Red for those who had left,
green for those who had stayed,
yellow for those still to come.

Today I found on my pillow
a yellow thread.
I fetched a needle
and began.`,
        description: "A poem about a woman who wrote with thread.",
        translators: ["azad-demir", "tasnim-osman"],
      },
    },
  },
  {
    slugDe: "elternabend",
    slugEn: "parents-evening",
    author: "berivan-aydar",
    original: "de",
    year: 2026,
    versions: {
      de: {
        title: "Elternabend",
        content: `Der Stuhl ist für ein Kind gemacht.
Meine Knie sind höher als der Tisch.

Die Lehrerin sagt: Ihre Tochter redet viel.
Ich frage: In welcher Sprache?
Sie blättert in ihren Notizen.
In der Pause, sagt sie, in allen.

Auf dem Heimweg übe ich den Satz,
bis er auf Kurdisch passt.
Dann rufe ich meine Mutter an
und gebe ihr das Zeugnis durch.`,
        description: "Ein Zeugnis, das nur aus einem Satz besteht.",
      },
      ku: {
        title: "Êvara dêûbavan",
        content: `Kursî ji bo zarokan hatiye çêkirin.
Çokên min ji maseyê bilindtir in.

Mamoste dibêje: Keça we pir diaxive.
Ez dipirsim: Bi kîjan zimanî?
Ew li nivîsên xwe dinêre.
Di navberê de, dibêje, bi hemûyan.

Di rêya malê de ez hevokê dubare dikim
heta ku bi kurdî li hev tê.
Paşê ez telefonî diya xwe dikim
û karneyê jê re dixwînim.`,
        description: "Karneyek ku tenê ji hevokekê pêk tê.",
        translators: ["azad-demir"],
      },
      en: {
        title: "Parents' Evening",
        content: `The chair was made for a child.
My knees are higher than the table.

The teacher says: your daughter talks a lot.
I ask: in which language?
She leafs through her notes.
At break, she says, in all of them.

On the way home I practise the sentence
until it fits in Kurdish.
Then I call my mother
and read her the school report.`,
        description: "A school report that is only one sentence long.",
        translators: ["jonas-lindner"],
      },
    },
  },
  {
    slugDe: "saite",
    slugEn: "string",
    author: "azad-demir",
    original: "ku",
    year: 2017,
    versions: {
      ku: {
        title: "Têl",
        content: `Têla sêyemîn qut bû
di nîvê stranê de.

Min got: bibore.
Bavê min got:
na, bilîze,
bêdengî jî notayek e.`,
      },
      de: {
        title: "Saite",
        content: `Die dritte Saite riss
mitten im Lied.

Ich sagte: Entschuldigung.
Mein Vater sagte:
Nein, spiel weiter,
auch die Stille ist ein Ton.`,
        translators: ["berivan-aydar"],
      },
      en: {
        title: "String",
        content: `The third string broke
in the middle of the song.

I said: sorry.
My father said:
no, keep playing,
silence is a note as well.`,
        translators: ["berivan-aydar", "tasnim-osman"],
      },
    },
  },
  {
    slugDe: "nacht-in-amed",
    slugEn: "night-in-amed",
    author: "azad-demir",
    original: "ku",
    versions: {
      ku: {
        title: "Şev li Amedê",
        content: `Kevirên reş germahiya rojê
heta nîvê şevê digirin.

Em piştên xwe didin dîwêr
û dibin kevir:
germ, reş, bi stran.`,
      },
      de: {
        title: "Nacht in Amed",
        content: `Die schwarzen Steine halten die Wärme des Tages
bis Mitternacht fest.

Wir lehnen uns an die Mauer
und werden selbst zu Stein:
warm, schwarz, voller Lieder.`,
        translators: ["berivan-aydar"],
      },
    },
  },
  {
    slugDe: "stimmen",
    slugEn: "tuning",
    author: "azad-demir",
    original: "ku",
    year: 2021,
    versions: {
      ku: {
        title: "Akordkirin",
        content: `Berî her konserê
ez sazê akord dikim
û salon bêdeng dibe.

Kesek dikuxe.
Kesek telefona xwe vedişêre.
Zarokek dipirse: Dest pê kir?

Ez dixwazim bibêjim: Erê.
Ev e stran.
Yê mayî tenê deng in.`,
      },
      de: {
        title: "Stimmen",
        content: `Vor jedem Konzert
stimme ich die Saz,
und der Saal wird still.

Jemand hustet.
Jemand versteckt sein Telefon.
Ein Kind fragt: Hat es angefangen?

Ich möchte sagen: Ja.
Das ist das Lied.
Der Rest sind nur Töne.`,
        translators: ["berivan-aydar"],
      },
      en: {
        title: "Tuning",
        content: `Before every concert
I tune the saz
and the hall goes quiet.

Somebody coughs.
Somebody hides their phone.
A child asks: has it started?

I would like to say: yes.
This is the song.
The rest is only notes.`,
        translators: ["berivan-aydar", "miriam-falk"],
      },
    },
  },
  {
    slugDe: "hochzeit-im-hinterhof",
    slugEn: "wedding-in-the-courtyard",
    author: "azad-demir",
    original: "ku",
    year: 2025,
    versions: {
      ku: {
        title: "Dawet li hewşê",
        content: `Li hewşa paşîn dawet heye.
Sê kursî kêm in,
cîran ji pencereyan kursiyan dadixin xwarê.

Frau Schulze ji qata çaran
nizane ka destê kê digire,
lê ew di govendê de ye.

Sê gav pêş, gavek paş.
Dibêje: Mîna sala min a borî.
Û em hemû dikenin
û careke din dest pê dikin.`,
        description: "Govendek ku tê de cihê her cîranî heye.",
      },
      de: {
        title: "Hochzeit im Hinterhof",
        content: `Im Hinterhof ist Hochzeit.
Drei Stühle fehlen,
die Nachbarn lassen welche aus den Fenstern herunter.

Frau Schulze aus dem vierten Stock
weiß nicht, wessen Hand sie hält,
aber sie tanzt in der Reihe mit.

Drei Schritte vor, einer zurück.
Wie mein letztes Jahr, sagt sie.
Und wir lachen alle
und fangen noch einmal von vorne an.`,
        description: "Ein Reihentanz, in dem alle aus dem Haus Platz haben.",
        translators: ["berivan-aydar"],
      },
      en: {
        title: "Wedding in the Courtyard",
        content: `There is a wedding in the courtyard.
Three chairs are missing,
the neighbours lower some from their windows.

Frau Schulze from the fourth floor
does not know whose hand she is holding,
but she is dancing in the line.

Three steps forward, one step back.
Like my last year, she says.
And all of us laugh
and start again from the beginning.`,
        description: "A line dance with room for the whole house.",
        translators: ["berivan-aydar", "jonas-lindner"],
      },
    },
  },
  {
    slugDe: "nebel-landungsbruecken",
    slugEn: "fog-landungsbruecken",
    author: "jule-petersen",
    original: "de",
    year: 2026,
    versions: {
      de: {
        title: "Nebel, Landungsbrücken",
        content: `Heute hat der Hafen frei.
Kein Kran, kein Kai,
nur ein Horn, das fragt,
ob noch jemand da ist.

Ich sage ja,
viel zu leise,
und der Nebel
gibt es weiter.`,
        description: "Ein Gedicht über einen Morgen, an dem man nichts sieht.",
      },
      en: {
        title: "Fog, Landungsbrücken",
        content: `The harbour has the day off.
No crane, no quay,
just a horn that asks
if anyone is still there.

I say yes,
far too quietly,
and the fog
passes it on.`,
        description: "A poem about a morning when you cannot see a thing.",
        translators: ["jonas-lindner"],
      },
      ar: {
        title: "ضباب على الأرصفة",
        content: `الميناء في إجازة اليوم.
لا رافعة ولا رصيف،
بوق واحد يسأل
إن كان هنا أحد.

أقول نعم،
بصوت خافت جدًا،
فيحملها الضباب
إلى غيري.`,
        description: "قصيدة عن صباح لا يُرى فيه شيء.",
        translators: ["karim-nassar"],
      },
      fa: {
        title: "مه روی اسکله",
        content: `امروز بندر تعطیل است.
نه جرثقیلی، نه اسکله‌ای،
فقط بوقی که می‌پرسد
کسی هنوز این‌جاست؟

می‌گویم آری،
خیلی آهسته،
و مه
آن را به دیگری می‌رساند.`,
        description: "شعری دربارهٔ صبحی که هیچ چیز دیده نمی‌شود.",
        translators: ["shirin-rahmani"],
      },
      uk: {
        title: "Туман над причалами",
        content: `Сьогодні в порту вихідний.
Ні крана, ні причалу,
лише гудок питає,
чи є ще хтось.

Я кажу «так»,
надто тихо,
і туман
передає це далі.`,
        description: "Вірш про ранок, коли нічого не видно.",
        translators: ["olena-marchenko"],
      },
      ku: {
        title: "Mij li ser benderê",
        content: `Îro bender betal e.
Ne vînç, ne qerax,
tenê qornek dipirse
gelo kesek hê li vir e.

Ez dibêjim erê,
pir bi dengekî nizm,
û mij
wê digihîne yên din.`,
        description: "Helbestek li ser sibeheke ku tişt nayê dîtin.",
        translators: ["azad-demir"],
      },
    },
  },
  {
    slugDe: "gelbe-jacke",
    slugEn: "yellow-jacket",
    author: "jule-petersen",
    original: "de",
    year: 2022,
    versions: {
      de: {
        title: "Gelbe Jacke",
        content: `Du hast sie bei mir vergessen
im April.

Seitdem regnet es
jedes Mal, wenn ich sie anziehe,
nur außen.`,
      },
      en: {
        title: "Yellow Jacket",
        content: `You left it at my place
in April.

Ever since, it has rained
each time I put it on,
but only on the outside.`,
        translators: ["jonas-lindner"],
      },
    },
  },
  {
    slugDe: "druckfehler",
    slugEn: "misprint",
    author: "jule-petersen",
    original: "de",
    year: 2024,
    versions: {
      de: {
        title: "Druckfehler",
        content: `In der ersten Auflage steht Meer
statt mehr.
Ich wollte mehr Zeit.

Achtzig Hefte sind schon gefaltet.
Ich lege das Messer weg,
wische mir die Farbe von den Händen
und lese den Satz noch einmal:

Ich wollte Meer.

Seitdem setze ich langsamer
und hoffe auf Fehler.`,
        description: "Ein Buchstabe zu viel und ein Satz, der dadurch stimmt.",
      },
      en: {
        title: "Misprint",
        content: `In German, more is mehr
and the sea is Meer.
The first edition says I wanted sea.

Eighty booklets are already folded.
I put down the knife,
wipe the ink from my hands
and read the sentence again:

I wanted sea.

Since then I have been setting type more slowly
and hoping for mistakes.`,
        description:
          "One wrong letter and a sentence that is right because of it.",
        translators: ["jonas-lindner"],
      },
    },
  },
  {
    slugDe: "moewe-auf-dem-kopierer",
    slugEn: "gull-on-the-photocopier",
    author: "jule-petersen",
    original: "de",
    year: 2020,
    versions: {
      de: {
        title: "Möwe auf dem Kopierer",
        content: `Das Fenster stand offen, es roch nach Tang.
Dann saß sie da,
ganz selbstverständlich,
und trat auf die grüne Taste.

Vierzehn Blätter Möwenfuß,
gestochen scharf.

Ich habe sie im Hafen aufgehängt,
mit Telefonnummer.
Bisher hat sich niemand gemeldet,
aber eins fehlt schon.`,
      },
      en: {
        title: "Gull on the Photocopier",
        content: `The window was open, it smelled of seaweed.
Then there it sat,
as if it worked here,
and stepped on the green button.

Fourteen sheets of gull's foot,
pin-sharp.

I put them up around the harbour
with a phone number.
Nobody has called so far,
but one is already missing.`,
        translators: ["miriam-falk"],
      },
    },
  },
  {
    slugDe: "woerterbuch",
    slugEn: "dictionary",
    author: "miriam-falk",
    original: "de",
    year: 2016,
    versions: {
      de: {
        title: "Wörterbuch",
        content: `Zwischen „fremd“ und „Freund“
liegt eine Seite,
dünn wie Zwiebelhaut.

Ich blättere um
und höre es reißen.`,
        description: "Eine Nacht mit dem Wörterbuch.",
      },
      en: {
        title: "Dictionary",
        content: `Between “fremd” and “Freund”,
stranger and friend,
there is one page, thin as onion skin.

I turn it
and hear it tear.`,
        description: "One night with a dictionary.",
        translators: ["jonas-lindner"],
      },
      ar: {
        title: "قاموس",
        content: `بين «غريب» و«قريب»
حرف واحد،
رقيق كقشرة بصلة.

أقلب الصفحة
فأسمعها تتمزق.`,
        description: "ليلة مع القاموس.",
        translators: ["karim-nassar"],
      },
    },
  },
  {
    slugDe: "zwischen-zwei-zeilen",
    slugEn: "between-two-lines",
    author: "miriam-falk",
    original: "de",
    versions: {
      de: {
        title: "Zwischen zwei Zeilen",
        content: `Hier stand ein Wort,
das ich nicht übersetzen konnte.

Ich habe den Platz frei gelassen.
Wer möchte, setzt sich.`,
      },
    },
  },
  {
    slugDe: "komma",
    slugEn: "comma",
    author: "miriam-falk",
    original: "de",
    year: 2019,
    versions: {
      de: {
        title: "Komma",
        content: `Um zwei Uhr nachts ruft Karim an.
Da fehlt ein Atemzug, sagt er,
in der dritten Zeile.

Im Arabischen, sage ich, steht dort nichts.
Eben, sagt er.

Wir schweigen eine Weile
von Wedding nach Neukölln.
Dann setze ich ein Komma,
und auf beiden Seiten der Stadt
geht das Licht aus.`,
        description: "Zwei Menschen übersetzen am Telefon eine Pause.",
      },
      ar: {
        title: "فاصلة",
        content: `في الثانية ليلًا يتصل كريم.
يقول: ينقص نَفَس
في السطر الثالث.

أقول: لا شيء هناك في العربية.
يقول: بالضبط.

نصمت قليلًا
من فيدينغ إلى نويكولن.
ثم أضع فاصلة،
فينطفئ الضوء
في طرفي المدينة.`,
        description: "شخصان يترجمان صمتًا عبر الهاتف.",
        translators: ["karim-nassar"],
      },
      en: {
        title: "Comma",
        content: `At two in the morning Karim calls.
There is a breath missing, he says,
in the third line.

In the Arabic, I say, there is nothing there.
Exactly, he says.

We are silent for a while
from Wedding to Neukölln.
Then I put in a comma,
and on both sides of the city
the lights go out.`,
        description: "Two people translate a pause over the telephone.",
        translators: ["jule-petersen"],
      },
    },
  },
  {
    slugDe: "randnotiz",
    slugEn: "note-in-the-margin",
    author: "miriam-falk",
    original: "de",
    year: 2023,
    versions: {
      de: {
        title: "Randnotiz",
        content: `In einem Buch aus dem Antiquariat
hat jemand mit Bleistift an den Rand geschrieben:
nein.

Vierzig Seiten später: doch.

Dazwischen liegt ein Kassenzettel,
Milch, Birnen, zwei Kerzen,
und ein Sommer,
von dem ich nichts weiß.

Ich habe das Buch zurückgebracht.
Auf Seite neunzig steht jetzt: ja.`,
        description:
          "Ein Streitgespräch zwischen zwei Menschen, die sich nie begegnen.",
      },
      en: {
        title: "Note in the Margin",
        content: `In a book from the second-hand shop
someone has written in pencil in the margin:
no.

Forty pages later: well, yes.

Between them lies a receipt,
milk, pears, two candles,
and a summer
I know nothing about.

I took the book back.
On page ninety it now says: yes.`,
        description: "An argument between two people who never meet.",
        translators: ["jonas-lindner"],
      },
    },
  },
  {
    slugDe: "fahrrad-ohne-licht",
    slugEn: "bicycle-without-a-light",
    author: "jonas-lindner",
    original: "de",
    year: 2020,
    versions: {
      de: {
        title: "Fahrrad ohne Licht",
        content: `Ich fahre die Bücher aus
wie andere Leute Brot.

Frau K. im dritten Stock
nimmt nur dicke.
Dünne, sagt sie,
sind zu Ende, bevor du klingelst.`,
        description: "Unterwegs mit Büchern und einer strengen Leserin.",
      },
      en: {
        title: "Bicycle without a Light",
        content: `I deliver books
the way others deliver bread.

Mrs K. on the third floor
only takes thick ones.
Thin ones, she says,
are over before you ring the bell.`,
        description: "On the road with books and a strict reader.",
        translators: ["jule-petersen"],
      },
      uk: {
        title: "Велосипед без світла",
        content: `Я розвожу книжки,
як інші розвозять хліб.

Пані К. на третьому поверсі
бере лише товсті.
Тонкі, каже вона,
закінчуються, перш ніж ти подзвониш.`,
        description: "У дорозі з книжками та суворою читачкою.",
        translators: ["taras-hnatiuk"],
      },
    },
  },
  {
    slugDe: "geliehenes-buch",
    slugEn: "borrowed-book",
    author: "jonas-lindner",
    original: "en",
    year: 2024,
    versions: {
      en: {
        title: "Borrowed Book",
        content: `Someone before me
underlined the word “maybe”
eleven times.

I bring the book back late
and pay for both of us.`,
      },
      de: {
        title: "Geliehenes Buch",
        content: `Jemand vor mir
hat das Wort „vielleicht“
elfmal unterstrichen.

Ich bringe das Buch zu spät zurück
und zahle für uns beide.`,
        translators: ["jule-petersen"],
      },
    },
  },
  {
    slugDe: "klingelschild",
    slugEn: "name-on-the-doorbell",
    author: "jonas-lindner",
    original: "de",
    year: 2023,
    versions: {
      de: {
        title: "Klingelschild",
        content: `Frau Aksoy, dritter Stock, liest Krimis,
aber nur, wenn der Hund überlebt.

Herr Wendt bekommt jeden Monat denselben Atlas.
Er schlägt ihn bei Polen auf
und klappt ihn wieder zu.

Unten klingelt ein Junge, der nichts bestellt hat.
Haben Sie was mit Drachen?
Ich habe etwas mit Drachen.

Dienstags kenne ich die ganze Straße
beim Buchtitel.`,
        description:
          "Eine Straße, erzählt von dem, der dort die Bücher bringt.",
      },
      en: {
        title: "Name on the Doorbell",
        content: `Frau Aksoy, third floor, reads crime novels,
but only if the dog survives.

Herr Wendt gets the same atlas every month.
He opens it at Poland
and closes it again.

Downstairs a boy rings who has ordered nothing.
Have you got anything with dragons?
I have got something with dragons.

On Tuesdays I know the whole street
by title.`,
        description: "A street, told by the person who brings its books.",
        translators: ["jule-petersen"],
      },
      uk: {
        title: "Табличка біля дзвінка",
        content: `Пані Аксой, третій поверх, читає детективи,
але тільки ті, де собака виживає.

Пан Вендт щомісяця бере той самий атлас.
Розгортає його на Польщі
й знову згортає.

Унизу дзвонить хлопчик, який нічого не замовляв.
А є щось про драконів?
Про драконів — є.

По вівторках я знаю всю вулицю
за назвами книжок.`,
        description: "Вулиця, яку розповідає той, хто привозить туди книжки.",
        translators: ["olena-marchenko"],
      },
    },
  },
  {
    slugDe: "vokabelheft-lwiw",
    slugEn: "vocabulary-book-lviv",
    author: "jonas-lindner",
    original: "de",
    year: 2022,
    versions: {
      de: {
        title: "Vokabelheft, Lwiw",
        content: `Seite eins: Brot, Brücke, bitte.
Seite zwei: die Wörter, die Frau Halyna
beim Kochen verwendet hat
und die in keinem Lehrbuch stehen.

Seite neun ist voller Fettflecken.
Da habe ich gelernt,
dass man auch mit vollem Mund
konjugieren kann.

Die letzte Seite ist leer.
Halyna schreibt: Lass sie so.
Du musst noch einmal kommen.`,
        description: "Ein Sprachkurs, der in einer Küche stattfand.",
      },
      uk: {
        title: "Зошит для слів, Львів",
        content: `Сторінка перша: хліб, міст, прошу.
Сторінка друга: слова, які пані Галина
казала біля плити
і яких немає в жодному підручнику.

Сторінка дев’ята вся в жирних плямах.
Там я навчився,
що дієвідмінювати можна
і з повним ротом.

Остання сторінка порожня.
Галина пише: Хай так і буде.
Мусиш приїхати ще раз.`,
        description: "Мовний курс, що відбувався на кухні.",
        translators: ["taras-hnatiuk", "olena-marchenko"],
      },
      en: {
        title: "Vocabulary Book, Lviv",
        content: `Page one: bread, bridge, please.
Page two: the words Pani Halyna
used while cooking
that are in no textbook.

Page nine is covered in grease stains.
That is where I learned
that you can conjugate
with your mouth full.

The last page is empty.
Halyna writes: leave it like that.
You have to come once more.`,
        description: "A language course that took place in a kitchen.",
        translators: ["taras-hnatiuk"],
      },
    },
  },
];
