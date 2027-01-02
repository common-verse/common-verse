import type { PictureName } from "./pictures";
import { text, type Texts } from "./text";

interface ShowcaseArticle {
  slug: string;
  publishedAt: string;
  picture: PictureName;
  title: Texts;
  description: Texts;
  /**
   * Paragraphs, separated by empty lines. `## ` opens a heading, and `{poems/<slugEn>}`,
   * `{authors/<slugEn>}` and `{events/<slugEn>}` become links to that record.
   */
  content: Texts;
}

export const articles: ShowcaseArticle[] = [
  {
    slug: "wie-ein-gedicht-die-sprache-wechselt",
    publishedAt: "2026-12-18T09:00:00.000Z",
    picture: "translation-cafe",
    title: text(
      "Wie ein Gedicht die Sprache wechselt",
      "How a Poem Changes Its Language",
      "كيف تبدّل القصيدة لغتها",
      "شعر چگونه زبانش را عوض می‌کند",
      "Як вірш змінює мову",
      "Helbest çawa zimanê xwe diguherîne",
    ),
    description: text(
      "Vier Schlüssel, ein Wort und eine Stunde Streit: ein Besuch in der Übersetzungswerkstatt.",
      "Four keys, one word and an hour of arguing: a visit to the translation workshop.",
      "أربعة مفاتيح وكلمة وساعة من الجدال: زيارة إلى ورشة الترجمة.",
      "چهار کلید، یک واژه و یک ساعت بحث: دیداری از کارگاه ترجمه.",
      "Чотири ключі, одне слово й година суперечок: у перекладацькій майстерні.",
      "Çar kilît, peyvek û saeteke nîqaşê: serdana atolyeya wergerê.",
    ),
    content: text(
      `Auf dem Tisch liegt {poems/keys}, ein kurzes Gedicht von {authors/karim-nassar}. Es hat acht Zeilen, und {authors/miriam-falk} übersetzt es heute zum dritten Mal ins Deutsche.

## Ein Wort zu viel

Im Arabischen trägt jemand den vierten Schlüssel „mit Vorsicht“. Oder ist es „mit Sorge“? Karim lacht. „Beides“, sagt er, „aber du musst dich entscheiden, ich musste es nicht.“

Am Ende steht dort „vorsichtig“. Die Sorge ist nicht verloren gegangen, sie steckt jetzt in der letzten Zeile.

## Selbst ausprobieren

Wer so arbeiten möchte, kommt zu {events/translating-in-pairs}. Man braucht keine zwei Sprachen dafür, nur Geduld und jemanden gegenüber.`,
      `On the table lies {poems/keys}, a short poem by {authors/karim-nassar}. It has eight lines, and today {authors/miriam-falk} is translating it into German for the third time.

## One word too many

In Arabic, somebody carries the fourth key “with care”. Or is it “with worry”? Karim laughs. “Both,” he says, “but you have to decide. I did not.”

In the end it says “with care”. The worry has not been lost, it now sits in the last line.

## Try it yourself

If you want to work like this, come to {events/translating-in-pairs}. You do not need two languages, just patience and somebody across the table.`,
      `على الطاولة قصيدة {poems/keys} لـ {authors/karim-nassar}. سطورها قليلة، واليوم تترجمها {authors/miriam-falk} إلى الألمانية للمرة الثالثة.

## كلمة زائدة

في الأصل يحمل المتكلم المفتاح الرابع بحذر. أم بقلق؟ يضحك كريم ويقول: «كلاهما، لكن عليكِ أن تختاري، أما أنا فلم أُضطر إلى ذلك».

في النهاية بقي «الحذر». لم يضع القلق، بل انتقل إلى السطر الأخير.

## جرّبوا بأنفسكم

من يحب أن يعمل هكذا يمكنه المشاركة في {events/translating-in-pairs}. لا حاجة إلى لغتين، يكفي الصبر وشخص يجلس قبالتكم.`,
      `روی میز شعر {poems/keys} از {authors/karim-nassar} است. چند سطر بیشتر نیست و امروز {authors/miriam-falk} برای سومین بار آن را به آلمانی ترجمه می‌کند.

## یک واژهٔ اضافه

در متن عربی کسی کلید چهارم را «با احتیاط» با خود می‌برد. یا «با نگرانی»؟ کریم می‌خندد: «هر دو. ولی تو باید انتخاب کنی، من مجبور نبودم.»

در پایان «احتیاط» ماند. نگرانی گم نشد، حالا در سطر آخر پنهان است.

## خودتان امتحان کنید

اگر دوست دارید این‌طور کار کنید به {events/translating-in-pairs} بیایید. دو زبان لازم نیست، فقط صبر و کسی روبه‌رویتان.`,
      `На столі лежить вірш {poems/keys}, його автор — {authors/karim-nassar}. Рядків небагато, і {authors/miriam-falk} сьогодні втретє перекладає його німецькою.

## Одне слово зайве

В арабському тексті четвертий ключ носять «обережно». Чи «з тривогою»? Карім сміється: «І те, і те. Але тобі треба вибрати, а мені не довелося».

Зрештою лишилося «обережно». Тривога не зникла, вона тепер у останньому рядку.

## Спробуйте самі

Хто хоче так працювати, хай приходить на зустріч {events/translating-in-pairs}. Дві мови не потрібні — лише терпіння та хтось навпроти.`,
      `Li ser maseyê {poems/keys} heye, helbesteke kurt a {authors/karim-nassar}. Îro {authors/miriam-falk} cara sêyem wê werdigerîne almanî.

## Peyvek zêde

Di erebî de kesek kilîta çaremîn «bi baldarî» hildigire. An «bi xem»? Kerîm dikene: «Her du jî. Lê divê tu hilbijêrî, ez ne mecbûr bûm.»

Di dawiyê de «bi baldarî» ma. Xem winda nebû, niha di rêza dawî de ye.

## Bi xwe biceribînin

Kî bixwaze wisa bixebite, bila were {events/translating-in-pairs}. Du ziman ne hewce ne, tenê sebir û kesek li hember.`,
    ),
  },
  {
    slug: "fuenf-fragen-an-olena-marchenko",
    publishedAt: "2026-12-10T09:00:00.000Z",
    picture: "desk-kyiv",
    title: text(
      "Fünf Fragen an Olena Marchenko",
      "Five Questions for Olena Marchenko",
      "خمسة أسئلة لأولينا مارتشينكو",
      "پنج پرسش از اولنا مارچنکو",
      "П’ять запитань до Олени Марченко",
      "Pênc pirs ji Olena Marçenko re",
    ),
    description: text(
      "Über frühe Morgen, Listen und den Löffel, der auf dem Tisch liegen bleibt.",
      "About early mornings, lists and the spoon that stays on the table.",
      "عن الصباح الباكر والقوائم والملعقة التي تبقى على الطاولة.",
      "دربارهٔ صبح‌های زود، فهرست‌ها و قاشقی که روی میز می‌ماند.",
      "Про ранні ранки, списки та ложку, що лишається на столі.",
      "Li ser sibehên zû, lîste û kevçiyê ku li ser maseyê dimîne.",
    ),
    content: text(
      `Am 14. Januar liest {authors/olena-marchenko} bei der {events/winter-reading-at-the-kitchen-table}. Wir haben sie vorher gefragt.

## Wann schreibst du?

Um halb sechs. Um diese Zeit hat noch niemand eine Meinung.

## Woher kommt der Löffel in {poems/kitchen-table}?

Meine Großmutter ließ immer einen liegen. Sie sagte, ein leerer Tisch wird traurig.

## Warum schreibst du Listen?

Eine Liste tut so, als wäre alles in Ordnung. Darum glaubt man ihr, und dann kommt die letzte Zeile.

## Was ist beim Übersetzen am schwersten?

Der Humor. Traurig sein kann man in jeder Sprache schnell.

## Was liest du gerade?

Die Gedichte von {authors/shirin-rahmani}. Wir teilen uns im Januar einen Tisch, da will ich vorbereitet sein.`,
      `On 14 January {authors/olena-marchenko} reads at the {events/winter-reading-at-the-kitchen-table}. We asked her a few things beforehand.

## When do you write?

At half past five. At that hour nobody has an opinion yet.

## Where does the spoon in {poems/kitchen-table} come from?

My grandmother always left one out. She said an empty table gets sad.

## Why do you write lists?

A list pretends that everything is fine. That is why you believe it, and then comes the last line.

## What is hardest about translating?

Humour. Being sad is quick in any language.

## What are you reading at the moment?

The poems of {authors/shirin-rahmani}. We share a table in January, so I want to be prepared.`,
      `في 14 يناير تقرأ {authors/olena-marchenko} في {events/winter-reading-at-the-kitchen-table}. سألناها قبل ذلك.

## متى تكتبين؟

في الخامسة والنصف صباحًا. في هذا الوقت لا رأي لأحد بعد.

## من أين جاءت الملعقة في {poems/kitchen-table}؟

كانت جدتي تترك ملعقة دائمًا، وتقول إن الطاولة الفارغة تحزن.

## لماذا تكتبين القوائم؟

القائمة تتظاهر بأن كل شيء على ما يرام. لذلك نصدقها، ثم يأتي السطر الأخير.

## ما أصعب ما في الترجمة؟

الفكاهة. أما الحزن فسريع في كل لغة.

## ماذا تقرئين الآن؟

قصائد {authors/shirin-rahmani}. سنتشارك طاولة في يناير وأريد أن أكون مستعدة.`,
      `{authors/olena-marchenko} روز ۱۴ ژانویه در {events/winter-reading-at-the-kitchen-table} شعر می‌خواند. پیش از آن چند پرسش از او کردیم.

## کی می‌نویسی؟

ساعت پنج‌ونیم صبح. آن وقت هنوز کسی نظری ندارد.

## قاشق شعر {poems/kitchen-table} از کجا آمد؟

مادربزرگم همیشه یکی روی میز می‌گذاشت. می‌گفت میز خالی غمگین می‌شود.

## چرا فهرست می‌نویسی؟

فهرست وانمود می‌کند همه چیز روبه‌راه است. برای همین باورش می‌کنیم، و بعد سطر آخر می‌آید.

## سخت‌ترین چیز در ترجمه چیست؟

طنز. غمگین بودن در هر زبانی زود به دست می‌آید.

## این روزها چه می‌خوانی؟

شعرهای {authors/shirin-rahmani}. در ژانویه دور یک میز می‌نشینیم و می‌خواهم آماده باشم.`,
      `14 січня {authors/olena-marchenko} читає на вечорі {events/winter-reading-at-the-kitchen-table}. Перед тим ми поставили їй кілька запитань.

## Коли ти пишеш?

О пів на шосту. О цій порі ще ні в кого немає думки.

## Звідки ложка у вірші {poems/kitchen-table}?

Бабуся завжди лишала одну. Казала, що порожній стіл сумує.

## Чому ти пишеш списки?

Список удає, ніби все гаразд. Тому йому віриш, а тоді приходить останній рядок.

## Що найважче в перекладі?

Гумор. Сумувати швидко виходить будь-якою мовою.

## Що ти зараз читаєш?

Вірші, які пише {authors/shirin-rahmani}. У січні ми ділимо один стіл, тож хочу бути готовою.`,
      `Di 14ê çileyê de {authors/olena-marchenko} di {events/winter-reading-at-the-kitchen-table} de dixwîne. Berî wê me çend pirs jê kirin.

## Tu kengî dinivîsî?

Saet di pênc û nîvan de. Wê demê hê ramana kesî tune ye.

## Kevçiyê di {poems/kitchen-table} de ji ku hat?

Dapîra min her tim yek dihişt. Digot maseya vala xemgîn dibe.

## Tu çima lîsteyan dinivîsî?

Lîste xwe wisa nîşan dide ku her tişt baş e. Ji ber vê mirov jê bawer dike, paşê rêza dawî tê.

## Di wergerê de ya herî dijwar çi ye?

Henek. Xemgînî di her zimanî de zû tê.

## Tu niha çi dixwînî?

Helbestên {authors/shirin-rahmani}. Em ê di çileyê de li ser maseyekê rûnin, ez dixwazim amade bim.`,
    ),
  },
  {
    slug: "was-nach-einer-lesung-bleibt",
    publishedAt: "2026-11-24T09:00:00.000Z",
    picture: "after-reading",
    title: text(
      "Was nach einer Lesung bleibt",
      "What Remains after a Reading",
      "ما يبقى بعد القراءة",
      "آنچه پس از شعرخوانی می‌ماند",
      "Що лишається після читань",
      "Piştî xwendinê çi dimîne",
    ),
    description: text(
      "Ein Schal, elf leere Gläser und ein Satz auf Kurdisch: Rückblick auf die Nacht der vielen Sprachen.",
      "A scarf, eleven empty glasses and a sentence in Kurdish: looking back at the Night of Many Languages.",
      "وشاح وأحد عشر كأسًا فارغًا وجملة بالكردية: نظرة إلى ليلة اللغات الكثيرة.",
      "یک شال، یازده لیوان خالی و جمله‌ای به کردی: نگاهی به شب زبان‌های بسیار.",
      "Шарф, одинадцять порожніх склянок і речення курдською: згадуємо Ніч багатьох мов.",
      "Şalek, yanzdeh qedehên vala û hevokek bi kurdî: li ser Şeva gelek zimanan.",
    ),
    content: text(
      `Um halb elf brennt noch eine Lampe. Die Stühle sind halb gestapelt, jemand hat einen Schal vergessen. So sah es aus, als die {events/night-of-many-languages} vorbei war.

## Drei Gedichte, eine Stille

{authors/berivan-aydar} las {poems/wheat} auf Kurdisch. Die wenigsten im Raum verstanden die Wörter. Trotzdem war nach der letzten Zeile niemand schnell mit dem Klatschen.

Eine Besucherin sagte später: „Ich weiß nicht, worum es ging. Aber ich habe an meine Oma gedacht.“ Es ging um eine Oma.

{highlight poems/wheat}

## Wie es weitergeht

Der Schal liegt noch bei uns. Wer ihn vermisst, holt ihn am besten bei der {events/winter-reading-at-the-kitchen-table} ab.

{featured events}`,
      `At half past ten one lamp is still on. The chairs are half stacked, someone has forgotten a scarf. That is what it looked like when the {events/night-of-many-languages} was over.

## Three poems, one silence

{authors/berivan-aydar} read {poems/wheat} in Kurdish. Very few people in the room understood the words. Even so, nobody was quick to clap after the last line.

Later a visitor said: “I do not know what it was about. But I thought of my gran.” It was about a gran.

{highlight poems/wheat}

## What comes next

We still have the scarf. If it is yours, pick it up at the {events/winter-reading-at-the-kitchen-table}.

{featured events}`,
      `في العاشرة والنصف ما زال مصباح واحد مضاءً. الكراسي نصف مكدسة، وأحدهم نسي وشاحًا. هكذا بدا المكان حين انتهت {events/night-of-many-languages}.

## ثلاث قصائد وصمت واحد

قرأت {authors/berivan-aydar} قصيدة {poems/wheat} بالكردية. قلة في القاعة فهمت الكلمات، ومع ذلك لم يتعجل أحد التصفيق بعد السطر الأخير.

قالت زائرة لاحقًا: «لا أعرف عمّ كانت، لكنني فكرت في جدتي». كانت عن جدة.

{highlight poems/wheat}

## ماذا بعد؟

الوشاح ما زال عندنا. من يفتقده يمكنه أخذه في {events/winter-reading-at-the-kitchen-table}.

{featured events}`,
      `ساعت ده‌ونیم هنوز یک چراغ روشن است. صندلی‌ها نیمه‌چیده‌اند و کسی شالش را جا گذاشته. وقتی {events/night-of-many-languages} تمام شد این‌طور بود.

## سه شعر، یک سکوت

{authors/berivan-aydar} شعر {poems/wheat} را به کردی خواند. کمتر کسی در سالن واژه‌ها را فهمید. با این همه پس از سطر آخر هیچ‌کس برای دست زدن عجله نکرد.

بعدتر یکی از مهمان‌ها گفت: «نمی‌دانم دربارهٔ چه بود، ولی یاد مادربزرگم افتادم.» شعر دربارهٔ یک مادربزرگ بود.

{highlight poems/wheat}

## بعد چه؟

شال هنوز پیش ماست. اگر مال شماست در {events/winter-reading-at-the-kitchen-table} تحویلش بگیرید.

{featured events}`,
      `О пів на одинадцяту ще горить одна лампа. Стільці наполовину складені, хтось забув шарф. Такою була зала, коли скінчилася {events/night-of-many-languages}.

## Три вірші, одна тиша

{authors/berivan-aydar} читала вірш {poems/wheat} курдською. Мало хто в залі розумів слова. Та після останнього рядка ніхто не поспішав плескати.

Згодом одна гостя сказала: «Не знаю, про що це було. Але я подумала про бабусю». Це було про бабусю.

{highlight poems/wheat}

## Що далі

Шарф досі в нас. Якщо він ваш, заберіть його на зустрічі {events/winter-reading-at-the-kitchen-table}.

{featured events}`,
      `Saet di deh û nîvan de çirayek hê vêketî ye. Kursî nîvî li ser hev in, kesekî şalek ji bîr kiriye. Dema {events/night-of-many-languages} qediya, wisa bû.

## Sê helbest, bêdengiyek

{authors/berivan-aydar} {poems/wheat} bi kurdî xwend. Li eywanê kêm kesan peyv fêm kirin. Dîsa jî piştî rêza dawî kes bi lez li çepikan nexist.

Paşê mêvanekê got: «Ez nizanim li ser çi bû. Lê dapîra min hat bîra min.» Helbest li ser dapîrekê bû.

{highlight poems/wheat}

## Paşê çi dibe

Şal hê li ba me ye. Heke ya we be, di {events/winter-reading-at-the-kitchen-table} de bistînin.

{featured events}`,
    ),
  },
  {
    slug: "vom-blatt-zum-heft",
    publishedAt: "2026-11-05T09:00:00.000Z",
    picture: "print-workshop",
    title: text(
      "Vom Blatt zum Heft",
      "From Sheet to Booklet",
      "من ورقة إلى كتيب",
      "از برگه تا دفترچه",
      "Від аркуша до зошита",
      "Ji kaxezê ber bi pirtûkokê ve",
    ),
    description: text(
      "Jule Petersen erklärt in vier Schritten, wie aus einem Gedicht ein Heft wird.",
      "Jule Petersen explains in four steps how a poem becomes a booklet.",
      "تشرح يوله بيترسن في أربع خطوات كيف تصبح القصيدة كتيبًا.",
      "یوله پترسن در چهار گام توضیح می‌دهد شعر چگونه دفترچه می‌شود.",
      "Юле Петерсен у чотирьох кроках пояснює, як вірш стає зошитом.",
      "Jule Petersen di çar gavan de vedibêje ku helbest çawa dibe pirtûkok.",
    ),
    content: text(
      `{authors/jule-petersen} braucht für ein Heft zwanzig Minuten. „Beim ersten Mal sind es zwei Stunden“, sagt sie, „und das ist auch richtig so.“

## So geht es

- Ein kurzes Gedicht aussuchen, zum Beispiel {poems/fog-landungsbruecken}
- Ein Blatt zweimal falten und die Seiten nummerieren
- Den Text verteilen, mit viel Weiß dazwischen
- In der Mitte dreimal stechen und mit Faden heften

## Der wichtigste Tipp

Eine Seite leer lassen. Dort schreibt später die Person hinein, der du das Heft schenkst.

Am 6. März zeigt Jule das alles in {events/your-first-booklet}. {authors/parwana-yusufi} hilft mit und bringt Maulbeeren mit.`,
      `{authors/jule-petersen} needs twenty minutes for a booklet. “The first time takes two hours,” she says, “and that is as it should be.”

## How to do it

- Choose a short poem, for example {poems/fog-landungsbruecken}
- Fold a sheet twice and number the pages
- Spread out the text, with plenty of white in between
- Pierce the middle three times and stitch it with thread

## The most important tip

Leave one page empty. The person you give the booklet to will write on it later.

On 6 March Jule shows all of this in {events/your-first-booklet}. {authors/parwana-yusufi} is helping and will bring mulberries.`,
      `تحتاج {authors/jule-petersen} إلى عشرين دقيقة لصنع كتيب. تقول: «في المرة الأولى يستغرق الأمر ساعتين، وهذا طبيعي تمامًا».

## الخطوات

- اختيار قصيدة قصيرة، مثل {poems/fog-landungsbruecken}
- طي ورقة مرتين وترقيم الصفحات
- توزيع النص مع ترك بياض كثير
- ثقب الوسط ثلاث مرات والخياطة بخيط

## أهم نصيحة

اتركوا صفحة فارغة. سيكتب فيها لاحقًا من تهدونه الكتيب.

في 6 مارس تعرض يوله كل ذلك في {events/your-first-booklet}، وتساعدها {authors/parwana-yusufi} وتحضر معها التوت.`,
      `{authors/jule-petersen} برای یک دفترچه بیست دقیقه وقت لازم دارد. می‌گوید: «بار اول دو ساعت طول می‌کشد و درستش هم همین است.»

## چطور درست می‌شود

- شعری کوتاه انتخاب کنید، مثلاً {poems/fog-landungsbruecken}
- یک برگه را دو بار تا کنید و صفحه‌ها را شماره بزنید
- متن را پخش کنید و فضای سفید زیادی بگذارید
- وسط را سه بار سوراخ کنید و با نخ بدوزید

## مهم‌ترین نکته

یک صفحه را خالی بگذارید. کسی که دفترچه را هدیه می‌گیرد بعدها در آن می‌نویسد.

یوله روز ۶ مارس همهٔ این‌ها را در {events/your-first-booklet} نشان می‌دهد. {authors/parwana-yusufi} هم کمک می‌کند و توت می‌آورد.`,
      `На один зошит {authors/jule-petersen} витрачає двадцять хвилин. «Уперше виходить дві години, — каже вона, — і так має бути».

## Як це зробити

- Виберіть короткий вірш, наприклад {poems/fog-landungsbruecken}
- Двічі зігніть аркуш і пронумеруйте сторінки
- Розподіліть текст, залишивши багато білого
- Тричі проколіть середину та прошийте ниткою

## Найважливіша порада

Залиште одну сторінку порожньою. Згодом на ній напише той, кому ви подаруєте зошит.

6 березня Юле покаже все це на майстерні {events/your-first-booklet}. Допомагатиме {authors/parwana-yusufi}, вона принесе шовковицю.`,
      `{authors/jule-petersen} pirtûkokekê di bîst deqeyan de çêdike. «Cara yekem du saet digire,» ew dibêje, «û divê wisa be.»

## Çawa tê çêkirin

- Helbesteke kurt hilbijêrin, wek mînak {poems/fog-landungsbruecken}
- Kaxezekê du caran bipêçin û rûpelan hejmar bikin
- Nivîsê belav bikin û gelek cihê spî bihêlin
- Navendê sê caran qul bikin û bi ta bidirûn

## Şîreta herî girîng

Rûpelekê vala bihêlin. Kesê ku hûn pirtûkokê didinê, paşê tê de dinivîse.

Di 6ê adarê de Jule van hemûyan di {events/your-first-booklet} de nîşan dide. {authors/parwana-yusufi} alîkariyê dike û tûyan tîne.`,
    ),
  },
];
