import type { Author } from "../../../src/payload-types";
import { text, type Texts } from "./text";

/** Invented places are never used: these cities are real, the people in them are not. */
export const cities = {
  kyiv: {
    country: "UA",
    names: text("Kyjiw", "Kyiv", "كييف", "کی‌یف", "Київ", "Kîev"),
  },
  lviv: {
    country: "UA",
    names: text("Lwiw", "Lviv", "لفيف", "لویو", "Львів", "Lvîv"),
  },
  tehran: {
    country: "IR",
    names: text("Teheran", "Tehran", "طهران", "تهران", "Тегеран", "Tehran"),
  },
  herat: {
    country: "AF",
    names: text("Herat", "Herat", "هرات", "هرات", "Герат", "Herat"),
  },
  damascus: {
    country: "SY",
    names: text("Damaskus", "Damascus", "دمشق", "دمشق", "Дамаск", "Şam"),
  },
  qamishli: {
    country: "SY",
    names: text(
      "Qamischli",
      "Qamishli",
      "القامشلي",
      "قامشلی",
      "Камишли",
      "Qamişlo",
    ),
  },
  diyarbakir: {
    country: "TR",
    names: text(
      "Diyarbakır",
      "Diyarbakır",
      "ديار بكر",
      "دیاربکر",
      "Діярбакир",
      "Amed",
    ),
  },
  khartoum: {
    country: "SD",
    names: text("Khartum", "Khartoum", "الخرطوم", "خارطوم", "Хартум", "Xartûm"),
  },
  beirut: {
    country: "LB",
    names: text("Beirut", "Beirut", "بيروت", "بیروت", "Бейрут", "Beyrût"),
  },
  hamburg: {
    country: "DE",
    names: text(
      "Hamburg",
      "Hamburg",
      "هامبورغ",
      "هامبورگ",
      "Гамбург",
      "Hamburg",
    ),
  },
  berlin: {
    country: "DE",
    names: text("Berlin", "Berlin", "برلين", "برلین", "Берлін", "Berlîn"),
  },
  leipzig: {
    country: "DE",
    names: text(
      "Leipzig",
      "Leipzig",
      "لايبزيغ",
      "لایپزیگ",
      "Лейпциг",
      "Leipzig",
    ),
  },
} satisfies Record<string, { country: Author["country"]; names: Texts }>;

interface ShowcaseAuthor {
  name: Texts;
  pseudonym?: string;
  city: keyof typeof cities;
  /** The drawn figure on the cards. Nobody gets a photo, because nobody here exists. */
  avatar?: Author["avatar"];
  birthYear?: number;
  languages: NonNullable<Author["languages"]>;
  awards?: { name: string; year: number }[];
  biography: Texts;
}

/** All of them invented. Everyone writes, and most also translate for the others. */
export const authors = {
  "olena-marchenko": {
    name: text(
      "Olena Marchenko",
      "Olena Marchenko",
      "أولينا مارتشينكو",
      "اولنا مارچنکو",
      "Олена Марченко",
      "Olena Marçenko",
    ),
    city: "kyiv",
    avatar: "feminine",
    birthYear: 1996,
    languages: ["uk", "de"],
    awards: [{ name: "Stipendium Offene Seiten", year: 2025 }],
    biography: text(
      "Olena Marchenko schreibt am liebsten morgens, bevor jemand anderes wach ist. Ihre Gedichte handeln von Küchen, Listen und davon, was man einpackt, wenn man wenig Zeit hat.\n\nSie lebt seit 2022 in Berlin und übersetzt für die anderen ins Ukrainische.",
      "Olena Marchenko likes to write in the morning, before anyone else is awake. Her poems are about kitchens, lists and what you pack when there is little time.\n\nShe has lived in Berlin since 2022 and translates the others into Ukrainian.",
      "تحب أولينا مارتشينكو أن تكتب صباحًا قبل أن يستيقظ أحد. تدور قصائدها حول المطابخ والقوائم وما نحزمه حين يضيق الوقت.\n\nتعيش في برلين منذ عام 2022 وتترجم نصوص الآخرين إلى الأوكرانية.",
      "اولنا مارچنکو صبح‌ها می‌نویسد، پیش از آنکه کسی بیدار شود. شعرهایش دربارهٔ آشپزخانه‌ها، فهرست‌ها و چیزهایی است که آدم وقتی فرصت کم است در چمدان می‌گذارد.\n\nاز سال ۲۰۲۲ در برلین زندگی می‌کند و نوشته‌های دیگران را به اوکراینی ترجمه می‌کند.",
      "Олена Марченко найбільше любить писати зранку, поки всі ще сплять. Її вірші — про кухні, списки й те, що беруть із собою, коли обмаль часу.\n\nВід 2022 року живе в Берліні та перекладає тексти інших українською.",
      "Olena Marçenko herî zêde sibehê dinivîse, berî ku kesek din şiyar bibe. Helbestên wê li ser metbex, lîste û tiştên ku mirov di demeke kin de dixe çenteyê xwe ne.\n\nEw ji sala 2022an ve li Berlînê dijî û nivîsên yên din werdigerîne ukraynî.",
    ),
  },
  "taras-hnatiuk": {
    name: text(
      "Taras Hnatiuk",
      "Taras Hnatiuk",
      "تاراس هناتيوك",
      "تاراس هناتیوک",
      "Тарас Гнатюк",
      "Taras Hnatyuk",
    ),
    city: "lviv",
    avatar: "masculine",
    birthYear: 1989,
    languages: ["uk", "en"],
    biography: text(
      "Taras Hnatiuk fuhr früher Straßenbahn und notierte an den Endhaltestellen, was er unterwegs gehört hatte. Daraus wurden Gedichte.\n\nHeute unterrichtet er Englisch und übersetzt zwischen Ukrainisch und Englisch.",
      "Taras Hnatiuk used to drive a tram and wrote down at the terminus what he had overheard along the way. That became poems.\n\nToday he teaches English and translates between Ukrainian and English.",
      "كان تاراس هناتيوك سائق ترام، وكان يدوّن في المحطة الأخيرة ما سمعه في الطريق. هكذا بدأت قصائده.\n\nيدرّس اليوم الإنجليزية ويترجم بينها وبين الأوكرانية.",
      "تاراس هناتیوک پیش‌تر رانندهٔ تراموا بود و در ایستگاه آخر آنچه را در راه شنیده بود یادداشت می‌کرد. شعرهایش از همان‌جا آمدند.\n\nامروز انگلیسی درس می‌دهد و میان اوکراینی و انگلیسی ترجمه می‌کند.",
      "Тарас Гнатюк колись водив трамвай і на кінцевих записував почуте дорогою. Так з’явилися вірші.\n\nТепер він викладає англійську та перекладає з української й на українську.",
      "Taras Hnatyuk berê ajokarê tramwayê bû û li rawestgeha dawî tiştên ku di rê de bihîstibû dinivîsand. Helbestên wî ji wir hatin.\n\nÎro ew dersa îngilîzî dide û di navbera ukraynî û îngilîzî de werdigerîne.",
    ),
  },
  "shirin-rahmani": {
    name: text(
      "Shirin Rahmani",
      "Shirin Rahmani",
      "شيرين رحماني",
      "شیرین رحمانی",
      "Шірін Рахмані",
      "Şîrîn Rehmanî",
    ),
    city: "tehran",
    avatar: "feminine",
    birthYear: 1992,
    languages: ["fa", "de"],
    awards: [
      { name: "Preis der Kleinen Bühne", year: 2024 },
      { name: "Stipendium Offene Seiten", year: 2026 },
    ],
    biography: text(
      "Shirin Rahmani schreibt auf Persisch und denkt inzwischen oft auf Deutsch. Dieser Umweg ist ihr Thema: Züge, Telefonate, Feste, die an einem neuen Ort anders riechen.\n\nSie leitet Schreibgruppen und übersetzt Gedichte aus dem Dari und Persischen ins Deutsche.",
      "Shirin Rahmani writes in Persian and by now often thinks in German. That detour is her subject: trains, phone calls, holidays that smell different in a new place.\n\nShe leads writing groups and translates poems from Dari and Persian into German.",
      "تكتب شيرين رحماني بالفارسية وصارت تفكر كثيرًا بالألمانية. هذا الطريق الملتوي هو موضوعها: القطارات والمكالمات والأعياد التي تتغير رائحتها في مكان جديد.\n\nتقود مجموعات كتابة وتترجم الشعر من الدرية والفارسية إلى الألمانية.",
      "شیرین رحمانی به فارسی می‌نویسد و این روزها اغلب به آلمانی فکر می‌کند. موضوع او همین راهِ دور است: قطارها، تلفن‌ها و جشن‌هایی که در جای تازه بوی دیگری دارند.\n\nاو گروه‌های نوشتن را همراهی می‌کند و شعر را از دری و فارسی به آلمانی برمی‌گرداند.",
      "Шірін Рахмані пише перською, а думає вже часто німецькою. Цей обхідний шлях і є її темою: потяги, телефонні розмови, свята, що на новому місці пахнуть інакше.\n\nВона веде письменницькі групи та перекладає вірші з дарі й перської німецькою.",
      "Şîrîn Rehmanî bi farisî dinivîse û êdî gelek caran bi almanî difikire. Ev rêya dirêj mijara wê ye: trên, telefon û cejnên ku li cihekî nû bi awayekî din bîhn didin.\n\nEw komên nivîsandinê bi rê ve dibe û helbestan ji darî û farisî werdigerîne almanî.",
    ),
  },
  "parwana-yusufi": {
    name: text(
      "Parwana Yusufi",
      "Parwana Yusufi",
      "بروانة يوسفي",
      "پروانه یوسفی",
      "Парвана Юсуфі",
      "Perwana Yûsifî",
    ),
    city: "herat",
    avatar: "feminine",
    birthYear: 2004,
    languages: ["fa", "de"],
    awards: [{ name: "Junge Stimmen", year: 2025 }],
    biography: text(
      "Parwana Yusufi hat ihr erstes Gedicht auf die Rückseite einer Matheaufgabe geschrieben. Sie schreibt über Schule, Geschwister und Maulbeerbäume.\n\nIn Berlin macht sie eine Ausbildung zur Buchhändlerin.",
      "Parwana Yusufi wrote her first poem on the back of a maths exercise. She writes about school, siblings and mulberry trees.\n\nIn Berlin she is training as a bookseller.",
      "كتبت بروانة يوسفي قصيدتها الأولى على ظهر تمرين رياضيات. تكتب عن المدرسة والإخوة وأشجار التوت.\n\nتتدرب في برلين على مهنة بيع الكتب.",
      "پروانه یوسفی نخستین شعرش را پشت یک تمرین ریاضی نوشت. از مکتب، خواهرها و برادرها و درخت‌های توت می‌نویسد.\n\nدر برلین دورهٔ کتاب‌فروشی می‌گذراند.",
      "Свій перший вірш Парвана Юсуфі написала на звороті завдання з математики. Вона пише про школу, братів і сестер та шовковиці.\n\nУ Берліні навчається на книгарку.",
      "Perwana Yûsifî helbesta xwe ya yekem li pişta karekî matematîkê nivîsand. Ew li ser dibistan, xwişk û bira û darên tûyê dinivîse.\n\nLi Berlînê ew perwerdehiya pirtûkfiroşiyê dibîne.",
    ),
  },
  "karim-nassar": {
    name: text(
      "Karim Nassar",
      "Karim Nassar",
      "كريم نصّار",
      "کریم نصار",
      "Карім Нассар",
      "Kerîm Nesar",
    ),
    city: "damascus",
    avatar: "masculine",
    birthYear: 1985,
    languages: ["ar", "de"],
    awards: [{ name: "Übersetzungspreis Brückenwort", year: 2023 }],
    biography: text(
      "Karim Nassar war Schlosser, bevor er Gedichte veröffentlichte. In seinen Texten gehen Türen auf, die es nicht mehr gibt.\n\nEr übersetzt deutschsprachige Lyrik ins Arabische und kocht bei jeder Lesung den Kaffee.",
      "Karim Nassar was a locksmith before he published poems. In his writing, doors open that no longer exist.\n\nHe translates German poetry into Arabic and makes the coffee at every reading.",
      "كان كريم نصّار صانع أقفال قبل أن ينشر الشعر. في نصوصه تُفتح أبواب لم تعد موجودة.\n\nيترجم الشعر الألماني إلى العربية ويُعدّ القهوة في كل أمسية.",
      "کریم نصار پیش از انتشار شعرهایش قفل‌ساز بود. در نوشته‌های او درهایی باز می‌شوند که دیگر وجود ندارند.\n\nشعر آلمانی را به عربی ترجمه می‌کند و در هر شعرخوانی قهوه را او دم می‌کند.",
      "Карім Нассар був слюсарем, перш ніж почав публікувати вірші. У його текстах відчиняються двері, яких уже немає.\n\nВін перекладає німецькомовну поезію арабською й варить каву на кожних читаннях.",
      "Kerîm Nesar berî ku helbestan biweşîne çêkerê kilîtan bû. Di nivîsên wî de deriyên ku êdî tune ne vedibin.\n\nEw helbestên almanî werdigerîne erebî û di her xwendinê de qehweyê çêdike.",
    ),
  },
  "tasnim-osman": {
    name: text(
      "Tasnim Osman",
      "Tasnim Osman",
      "تسنيم عثمان",
      "تسنیم عثمان",
      "Таснім Осман",
      "Tesnîm Osman",
    ),
    city: "khartoum",
    avatar: "feminine",
    birthYear: 1998,
    languages: ["ar", "en"],
    biography: text(
      "Tasnim Osman schreibt auf Arabisch und Englisch, manchmal in derselben Zeile. Sie interessiert sich für das, was Maschinen an unseren Namen falsch finden.\n\nTagsüber arbeitet sie als Softwareentwicklerin.",
      "Tasnim Osman writes in Arabic and English, sometimes in the same line. She is interested in what machines think is wrong with our names.\n\nBy day she works as a software developer.",
      "تكتب تسنيم عثمان بالعربية والإنجليزية، وأحيانًا في السطر نفسه. يشغلها ما تظنه الآلات خطأً في أسمائنا.\n\nتعمل نهارًا مطوّرة برمجيات.",
      "تسنیم عثمان به عربی و انگلیسی می‌نویسد، گاهی در یک سطر. برایش جالب است که ماشین‌ها چه چیزی را در نام‌های ما غلط می‌دانند.\n\nروزها برنامه‌نویس است.",
      "Таснім Осман пише арабською та англійською, часом в одному рядку. Її цікавить, що машини вважають помилкою в наших іменах.\n\nУдень працює розробницею програм.",
      "Tesnîm Osman bi erebî û îngilîzî dinivîse, carinan di heman rêzê de. Ew bala xwe dide wê yekê ku makîne di navên me de çi şaş dibînin.\n\nBi roj ew wek pêşdebira nermalavê dixebite.",
    ),
  },
  nachtzug: {
    // Behind the pseudonym on purpose: the website must never show this name.
    name: text(
      "Rana Khoury",
      "Rana Khoury",
      "رنا خوري",
      "رنا خوری",
      "Рана Хурі",
      "Rana Xûrî",
    ),
    pseudonym: "Nachtzug",
    city: "beirut",
    languages: ["ar", "de"],
    biography: text(
      "Nachtzug veröffentlicht unter einem anderen Namen, weil die Gedichte zuerst gelesen werden sollen. Meer, Sprachnachrichten und lange Fahrten kommen fast immer vor.\n\nBei Lesungen liest jemand aus der Gruppe die Texte vor.",
      "Nachtzug publishes under another name, so that the poems are read first. The sea, voice messages and long journeys appear in almost all of them.\n\nAt readings, someone from the group reads the texts aloud.",
      "ينشر هذا الصوت باسم مستعار كي تُقرأ القصائد أولًا. البحر والرسائل الصوتية والرحلات الطويلة حاضرة في معظمها.\n\nفي الأمسيات يقرأ النصوص شخص آخر من المجموعة.",
      "این شعرها با نام دیگری منتشر می‌شوند تا اول خود شعر خوانده شود. دریا، پیام‌های صوتی و سفرهای طولانی در بیشترشان هست.\n\nدر شعرخوانی‌ها یکی از اعضای گروه آن‌ها را می‌خواند.",
      "Ці вірші виходять під іншим ім’ям, щоб спершу читали їх, а не біографію. Море, голосові повідомлення й довгі дороги є майже в кожному.\n\nНа читаннях тексти озвучує хтось із групи.",
      "Ev helbest bi navekî din têne weşandin, da ku pêşî helbest bê xwendin. Behr, peyamên dengî û rêwîtiyên dirêj hema hema di hemûyan de hene.\n\nDi xwendinan de kesek ji komê wan dixwîne.",
    ),
  },
  "berivan-aydar": {
    name: text(
      "Berîvan Aydar",
      "Berîvan Aydar",
      "بيريفان أيدار",
      "بریوان آیدار",
      "Беріван Айдар",
      "Berîvan Aydar",
    ),
    city: "qamishli",
    avatar: "feminine",
    birthYear: 1990,
    languages: ["ku", "ar", "de"],
    awards: [{ name: "Preis der Kleinen Bühne", year: 2026 }],
    biography: text(
      "Berîvan Aydar hat Kurdisch zuerst nur gesprochen und erst in Berlin schreiben gelernt. Seitdem hört sie nicht mehr damit auf.\n\nSie leitet Workshops für Menschen, die zum ersten Mal in ihrer Familiensprache schreiben.",
      "Berîvan Aydar first only spoke Kurdish and learned to write it in Berlin. She has not stopped since.\n\nShe runs workshops for people who are writing in their family language for the first time.",
      "كانت بيريفان أيدار تتكلم الكردية فقط، ولم تتعلم كتابتها إلا في برلين. ومنذ ذلك الحين لم تتوقف.\n\nتقود ورشًا لمن يكتبون بلغة عائلتهم للمرة الأولى.",
      "بریوان آیدار اول فقط به کردی حرف می‌زد و نوشتنش را در برلین آموخت. از آن روز دست از نوشتن نکشیده است.\n\nبرای کسانی که نخستین بار به زبان خانواده‌شان می‌نویسند کارگاه برگزار می‌کند.",
      "Спершу Беріван Айдар лише розмовляла курдською, а писати навчилася в Берліні. Відтоді не спиняється.\n\nВона веде майстерні для тих, хто вперше пише мовою своєї родини.",
      "Berîvan Aydar pêşî tenê bi kurdî diaxivî û li Berlînê fêrî nivîsandina wê bû. Ji wê rojê ve ew ranaweste.\n\nEw atolyeyan ji bo kesên ku cara yekem bi zimanê malbata xwe dinivîsin çêdike.",
    ),
  },
  "azad-demir": {
    name: text(
      "Azad Demir",
      "Azad Demir",
      "آزاد دمير",
      "آزاد دمیر",
      "Азад Демір",
      "Azad Demir",
    ),
    city: "diyarbakir",
    avatar: "masculine",
    birthYear: 1983,
    languages: ["ku", "de"],
    biography: text(
      "Azad Demir spielt Saz und schreibt seine Gedichte zuerst als Melodie. Die Wörter kommen später dazu.\n\nEr tritt oft mit anderen Musiker*innen auf und übersetzt zwischen Kurdisch und Deutsch.",
      "Azad Demir plays the saz and writes his poems as a melody first. The words arrive later.\n\nHe often performs with other musicians and translates between Kurdish and German.",
      "يعزف آزاد دمير على الساز ويكتب قصائده لحنًا أولًا، ثم تأتي الكلمات.\n\nيشارك كثيرًا موسيقيين آخرين المسرح ويترجم بين الكردية والألمانية.",
      "آزاد دمیر ساز می‌نوازد و شعرهایش را نخست به شکل ملودی می‌نویسد. واژه‌ها بعد می‌آیند.\n\nاغلب با نوازندگان دیگر روی صحنه می‌رود و میان کردی و آلمانی ترجمه می‌کند.",
      "Азад Демір грає на сазі й спершу пише вірші як мелодію. Слова приходять згодом.\n\nВін часто виступає з іншими музикантами та перекладає між курдською і німецькою.",
      "Azad Demir sazê lê dide û helbestên xwe pêşî wek awaz dinivîse. Peyv paşê tên.\n\nEw gelek caran bi muzîkjenên din re derdikeve ser dikê û di navbera kurdî û almanî de werdigerîne.",
    ),
  },
  "jule-petersen": {
    name: text(
      "Jule Petersen",
      "Jule Petersen",
      "يوله بيترسن",
      "یوله پترسن",
      "Юле Петерсен",
      "Jule Petersen",
    ),
    city: "hamburg",
    avatar: "feminine",
    birthYear: 1994,
    languages: ["de", "en"],
    biography: text(
      "Jule Petersen ist Druckerin und macht aus Gedichten kleine Hefte. Sie schreibt kurze Texte über Wetter, Häfen und Jacken.\n\nIn ihren Workshops geht niemand ohne ein selbst gebundenes Heft nach Hause.",
      "Jule Petersen is a printer and turns poems into small booklets. She writes short pieces about weather, harbours and jackets.\n\nNobody leaves her workshops without a booklet they have bound themselves.",
      "يوله بيترسن طبّاعة تصنع من القصائد كتيبات صغيرة. تكتب نصوصًا قصيرة عن الطقس والموانئ والمعاطف.\n\nلا يغادر أحد ورشها دون كتيب جلّده بيده.",
      "یوله پترسن چاپگر است و از شعرها دفترچه‌های کوچک می‌سازد. متن‌های کوتاهی دربارهٔ هوا، بندرها و بارانی‌ها می‌نویسد.\n\nهیچ‌کس از کارگاه‌هایش بدون دفترچه‌ای که خودش صحافی کرده بیرون نمی‌رود.",
      "Юле Петерсен — друкарка, що робить із віршів маленькі зошити. Вона пише короткі тексти про погоду, порти й куртки.\n\nЗ її майстерень ніхто не йде без власноруч зшитого зошита.",
      "Jule Petersen çapger e û ji helbestan pirtûkokên biçûk çêdike. Ew nivîsên kurt li ser hewa, bender û çakêtan dinivîse.\n\nKes ji atolyeyên wê bê pirtûkokeke ku bi destê xwe dirûtiye naçe malê.",
    ),
  },
  "miriam-falk": {
    name: text(
      "Miriam Falk",
      "Miriam Falk",
      "ميريام فالك",
      "میریام فالک",
      "Міріам Фальк",
      "Miriam Falk",
    ),
    city: "berlin",
    avatar: "feminine",
    birthYear: 1979,
    languages: ["de", "en", "ar"],
    awards: [{ name: "Übersetzungspreis Brückenwort", year: 2021 }],
    biography: text(
      "Miriam Falk übersetzt seit zwanzig Jahren aus dem Arabischen und streitet gern über einzelne Kommas. Eigene Gedichte schreibt sie selten, dann aber in einer Nacht.\n\nSie begleitet die Übersetzungswerkstatt.",
      "Miriam Falk has been translating from Arabic for twenty years and enjoys arguing about single commas. She rarely writes poems of her own, but when she does, it takes one night.\n\nShe looks after the translation workshop.",
      "تترجم ميريام فالك عن العربية منذ عشرين عامًا وتحب الجدال حول فاصلة واحدة. نادرًا ما تكتب قصائدها، لكنها حين تكتب تنهيها في ليلة.\n\nترافق ورشة الترجمة.",
      "میریام فالک بیست سال است از عربی ترجمه می‌کند و با لذت بر سر یک ویرگول بحث می‌کند. خودش کم شعر می‌نویسد، اما وقتی بنویسد یک‌شبه تمام می‌شود.\n\nاو همراه کارگاه ترجمه است.",
      "Міріам Фальк уже двадцять років перекладає з арабської та любить сперечатися через одну кому. Власні вірші пише рідко, зате за одну ніч.\n\nВона супроводжує перекладацьку майстерню.",
      "Miriam Falk bîst sal in ji erebî werdigerîne û hez dike li ser bêhnokekê nîqaş bike. Ew kêm caran helbestên xwe dinivîse, lê wê demê di şevekê de diqedîne.\n\nEw bi atolyeya wergerê re dimeşe.",
    ),
  },
  "jonas-lindner": {
    name: text(
      "Jonas Lindner",
      "Jonas Lindner",
      "يوناس ليندنر",
      "یوناس لیندنر",
      "Йонас Лінднер",
      "Jonas Lindner",
    ),
    city: "leipzig",
    avatar: "masculine",
    birthYear: 1987,
    languages: ["de", "en", "uk"],
    biography: text(
      "Jonas Lindner bringt mit dem Fahrrad Bücher zu Menschen, die nicht in die Bibliothek kommen können. Unterwegs sammelt er Sätze.\n\nUkrainisch hat er in Lwiw gelernt, seitdem übersetzt er von dort ins Deutsche.",
      "Jonas Lindner delivers books by bicycle to people who cannot get to the library. He collects sentences on the way.\n\nHe learned Ukrainian in Lviv and has translated from it into German ever since.",
      "يوصل يوناس ليندنر الكتب بدراجته إلى من لا يستطيعون بلوغ المكتبة، ويجمع الجمل في الطريق.\n\nتعلّم الأوكرانية في لفيف ويترجم عنها إلى الألمانية منذ ذلك الحين.",
      "یوناس لیندنر با دوچرخه برای کسانی که نمی‌توانند به کتابخانه بیایند کتاب می‌برد و در راه جمله جمع می‌کند.\n\nاوکراینی را در لویو آموخت و از آن پس از آن زبان به آلمانی ترجمه می‌کند.",
      "Йонас Лінднер возить велосипедом книжки тим, хто не може дістатися бібліотеки. Дорогою збирає речення.\n\nУкраїнської навчився у Львові й відтоді перекладає з неї німецькою.",
      "Jonas Lindner bi bisiklêtê pirtûkan dibe ba kesên ku nikarin werin pirtûkxaneyê. Di rê de ew hevokan kom dike.\n\nEw li Lvîvê fêrî ukraynî bû û ji hingê ve ji wê werdigerîne almanî.",
    ),
  },
} satisfies Record<string, ShowcaseAuthor>;

export type AuthorKey = keyof typeof authors;
export const authorEntries = Object.entries(authors) as [
  AuthorKey,
  ShowcaseAuthor,
][];
