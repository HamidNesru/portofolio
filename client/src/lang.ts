import { useSyncExternalStore } from "react";

// Website languages: English, Amharic (አማርኛ), Afaan Oromoo.
// The choice is remembered in the visitor's browser. Translations live in this one file.
export type Lang = "en" | "am" | "om";
export const LANGS: { code: Lang; label: string; note: string }[] = [
  { code: "en", label: "English", note: "EN" },
  { code: "am", label: "አማርኛ", note: "አማ" },
  { code: "om", label: "Afaan Oromoo", note: "OR" },
];

const en = {
  school: "PRESTIGIOUS YOUTH ACADEMY",
  staffSignIn: "STAFF SIGN IN", selectLanguage: "Select language",
  kicker: "A LEGACY OF LEARNING AND LEADERSHIP", h1a: "Inspiring Minds.", h1b: "Building Futures.",
  heroDesc: "Welcome to Prestigious Youth Academy — a community committed to academic excellence, creativity, character and the limitless potential of every learner.",
  enterPortal: "ENTER SCHOOL PORTAL", visitLibrary: "VISIT DIGITAL LIBRARY", explore: "EXPLORE OUR ACADEMY",
  // sign-in panels
  teacherEyebrow: "TEACHER ACCESS", teacherWord: "Teacher", signInWord: "Sign In",
  teacherCopy: "Sign in with the email and password given to you by the school administrator to enter your subject portal.",
  teacherEmail: "TEACHER EMAIL", teacherPh: "teacher@example.com", teacherBtn: "SIGN IN AS TEACHER",
  parentEyebrow: "PARENT ACCESS", parentWord: "Parent",
  parentCopy: "Sign in with the account created by the school to see your child’s results and progress.",
  parentEmail: "PARENT EMAIL", parentPh: "parent@example.com", parentBtn: "SIGN IN AS PARENT",
  password: "PASSWORD", yourPassword: "Your password", signingIn: "SIGNING IN…",
  // excellence book
  recognizedAs: "Recognized as a", centerTitle: "Center of Educational Excellence",
  campuses6: "6 CAMPUSES", bole: "BOLE", boleMichael: "BOLE MICHAEL", boleRwanda: "BOLE RWANDA",
  journeyH: "A Journey of Success",
  journey1: "Prestigious Youth Academy has grown into a family of six campuses across Bole, Bole Michael and Bole Rwanda, bringing the same standard of learning, discipline and care to every child.",
  journey2: "Year after year, families have placed their trust in us. That trust has been earned through steady, result‑oriented teaching, where every learner is guided, measured and supported to achieve real academic success.",
  journey3: "Trusted by the community, recognized for results — this is the story we continue to write with every student who walks through our doors.",
  oneSchool: "ONE SCHOOL • ONE STANDARD", sixCampuses: "Six Campuses,\nOne Standard",
  quote: "“Trusted by the community,\nproven by results.”",
  reputation: "Our reputation is built on results. Careful teaching, regular assessment and close attention to every learner help our students succeed today and prepare for tomorrow.",
  turnHint: "CLICK TO TURN THE PAGE", turnLabel: "Turn the page",
  // library
  libEyebrow: "A WORLD OF KNOWLEDGE • PRESTIGIOUS YOUTH ACADEMY", libPre: "Welcome to the", libGold: "Digital Library", libPost: "",
  libCopy: "Explore books, reference materials, lesson notes, sample questions and past examination papers selected to support every learner’s academic journey.",
  libCta: "CLICK ME",
  // gallery
  galEyebrow: "LIFE AT OUR ACADEMY", galPre: "Learning in", galGold: "Action.", galPost: "",
  // experience
  expEyebrow: "THE PRESTIGIOUS EXPERIENCE", exp1: "More Than a School.", exp2: "A Place to Become.",
  expCopy: "We nurture curiosity, strengthen academic foundations and create opportunities for students to discover their talents, develop confidence and prepare for tomorrow.",
  volume: "VOLUME",
  b1t: "Academic Excellence", b1p: "Meaningful learning, strong foundations and a culture of achievement.",
  b2t: "Discovery & Innovation", b2p: "Science, technology and practical learning that bring ideas to life.",
  b3t: "Character & Leadership", b3p: "Respect, responsibility, teamwork and the confidence to lead.",
  // footer + staff overlay
  footerMotto: "Excellence • Discipline • Leadership", footerYear: "Academic Year 2026/2027",
  secure: "SECURE STAFF ACCESS", portal: "School Portal", portalSub: "Sign in with your registered administrator or teacher account.",
  staffEmail: "STAFF EMAIL", signSecurely: "SIGN IN SECURELY", portalNote: "Access is controlled by your active school staff role and assigned permissions.",
};
type Dict = typeof en;

const am: Dict = {
  school: "ፕሬስቲጂየስ ወጣቶች አካዳሚ",
  staffSignIn: "ሰራተኞች ይግቡ", selectLanguage: "ቋንቋ ይምረጡ",
  kicker: "የትምህርትና የአመራር ቅርስ", h1a: "አእምሮን ማነሳሳት።", h1b: "መጪውን መገንባት።",
  heroDesc: "ወደ ፕሬስቲጂየስ ወጣቶች አካዳሚ እንኳን በደህና መጡ — ለትምህርት ብቃት፣ ለፈጠራ፣ ለባህሪና ለእያንዳንዱ ተማሪ ወሰን የለሽ አቅም የተሰጠ ማህበረሰብ።",
  enterPortal: "ወደ ትምህርት ቤት ፖርታል ይግቡ", visitLibrary: "ዲጂታል ቤተ መጻሕፍትን ይጎብኙ", explore: "አካዳሚያችንን ይመልከቱ",
  teacherEyebrow: "የመምህራን መግቢያ", teacherWord: "መምህር", signInWord: "ይግቡ",
  teacherCopy: "በትምህርት ቤቱ አስተዳዳሪ የተሰጠዎትን ኢሜይልና የይለፍ ቃል በመጠቀም ወደ የትምህርት ዘርፍዎ ፖርታል ይግቡ።",
  teacherEmail: "የመምህር ኢሜይል", teacherPh: "teacher@example.com", teacherBtn: "እንደ መምህር ይግቡ",
  parentEyebrow: "የወላጆች መግቢያ", parentWord: "ወላጅ",
  parentCopy: "በትምህርት ቤቱ የተፈጠረልዎትን መለያ በመጠቀም የልጅዎን ውጤትና እድገት ይመልከቱ።",
  parentEmail: "የወላጅ ኢሜይል", parentPh: "parent@example.com", parentBtn: "እንደ ወላጅ ይግቡ",
  password: "የይለፍ ቃል", yourPassword: "የይለፍ ቃልዎ", signingIn: "በመግባት ላይ…",
  recognizedAs: "የታወቀ", centerTitle: "የትምህርት ብቃት ማዕከል",
  campuses6: "6 ቅርንጫፎች", bole: "ቦሌ", boleMichael: "ቦሌ ሚካኤል", boleRwanda: "ቦሌ ሩዋንዳ",
  journeyH: "የስኬት ጉዞ",
  journey1: "ፕሬስቲጂየስ ወጣቶች አካዳሚ በቦሌ፣ በቦሌ ሚካኤልና በቦሌ ሩዋንዳ ዙሪያ ወደ ስድስት ቅርንጫፎች አድጓል፤ ለእያንዳንዱ ልጅ ተመሳሳይ የትምህርት፣ የዲሲፕሊንና የእንክብካቤ ደረጃ ያቀርባል።",
  journey2: "ከዓመት ዓመት ቤተሰቦች እምነታቸውን በእኛ ላይ ጥለዋል። ይህ እምነት የተገኘው እያንዳንዱ ተማሪ እየተመራ፣ እየተለካና እየተደገፈ እውነተኛ የትምህርት ስኬት እንዲያገኝ በሚያደርግ ውጤት-ተኮር ትምህርት ነው።",
  journey3: "በማህበረሰቡ የታመንን፣ በውጤት የታወቅን — በበራችን ከሚገባ ከእያንዳንዱ ተማሪ ጋር መጻፋችንን የምንቀጥለው ታሪክ ይህ ነው።",
  oneSchool: "አንድ ትምህርት ቤት • አንድ ደረጃ", sixCampuses: "ስድስት ቅርንጫፎች፣\nአንድ ደረጃ",
  quote: "“በማህበረሰቡ የታመነ፣\nበውጤት የተረጋገጠ።”",
  reputation: "ዝናችን በውጤት ላይ የተመሠረተ ነው። ጥንቃቄ የተሞላበት ትምህርት፣ መደበኛ ግምገማና ለእያንዳንዱ ተማሪ የቀረበ ክትትል ተማሪዎቻችን ዛሬ እንዲሳካላቸውና ለነገ እንዲዘጋጁ ይረዳሉ።",
  turnHint: "ገጹን ለመገልበጥ ይጫኑ", turnLabel: "ገጹን ገልብጥ",
  libEyebrow: "የእውቀት ዓለም • ፕሬስቲጂየስ ወጣቶች አካዳሚ", libPre: "እንኳን ወደ", libGold: "ዲጂታል ቤተ መጻሕፍት", libPost: "በደህና መጡ",
  libCopy: "የእያንዳንዱን ተማሪ የትምህርት ጉዞ ለመደገፍ የተመረጡ መጻሕፍትን፣ የማጣቀሻ ቁሳቁሶችን፣ የትምህርት ማስታወሻዎችን፣ ናሙና ጥያቄዎችንና ያለፉ ፈተናዎችን ይመልከቱ።",
  libCta: "እዚህ ይጫኑ",
  galEyebrow: "ሕይወት በአካዳሚያችን", galPre: "መማር", galGold: "በተግባር።", galPost: "",
  expEyebrow: "የፕሬስቲጂየስ ተሞክሮ", exp1: "ከትምህርት ቤት በላይ።", exp2: "ለመሆን የሚሆን ቦታ።",
  expCopy: "ጉጉትን እናሳድጋለን፣ የትምህርት መሠረትን እናጠናክራለን፣ ተማሪዎች ተሰጥዖዋቸውን እንዲያገኙ፣ በራስ መተማመን እንዲያዳብሩና ለነገ እንዲዘጋጁ እድል እንፈጥራለን።",
  volume: "መጽሐፍ",
  b1t: "የትምህርት ብቃት", b1p: "ትርጉም ያለው ትምህርት፣ ጠንካራ መሠረትና የስኬት ባህል።",
  b2t: "ግኝትና ፈጠራ", b2p: "ሃሳቦችን ወደ ሕይወት የሚያመጡ ሳይንስ፣ ቴክኖሎጂና ተግባራዊ ትምህርት።",
  b3t: "ባህሪና አመራር", b3p: "ክብር፣ ኃላፊነት፣ የቡድን ሥራና የመምራት በራስ መተማመን።",
  footerMotto: "ብቃት • ሥነ ሥርዓት • አመራር", footerYear: "የትምህርት ዘመን 2026/2027",
  secure: "ደህንነቱ የተጠበቀ የሰራተኞች መግቢያ", portal: "የትምህርት ቤት ፖርታል", portalSub: "በተመዘገበው የአስተዳዳሪ ወይም የመምህር መለያዎ ይግቡ።",
  staffEmail: "የሰራተኛ ኢሜይል", signSecurely: "በደህንነት ይግቡ", portalNote: "መዳረሻ የሚወሰነው በንቁ የትምህርት ቤት ሚናዎና በተሰጠዎት ፈቃድ ነው።",
};

const om: Dict = {
  school: "AKAADAAMII DARGAGGOOTAA PRESTIGIOUS",
  staffSignIn: "SEENSA HOJJETTOOTAA", selectLanguage: "Afaan filadhu",
  kicker: "DARBEE BARNOOTAA FI GEGGEESSUMMAA", h1a: "Sammuu Kakaasuu.", h1b: "Egeree Ijaaruu.",
  heroDesc: "Baga nagaan gara Prestigious Youth Academy dhuftan — hawaasa ciccimoo barnootaa, kalaqaa, amala fi dandeettii daangaa hin qabne barataa hundaaf of kenne.",
  enterPortal: "POORTAALA MANA BARUMSAA GALI", visitLibrary: "MANA KITAABAA DIJIITAALAA ILAALI", explore: "AKAADAAMII KEENYA ILAALI",
  teacherEyebrow: "SEENSA BARSIISOOTAA", teacherWord: "Barsiisaa", signInWord: "Seeni",
  teacherCopy: "Imeelii fi jecha icciitii bulchaan mana barumsaa isiniif kenne fayyadamuun poortaala gosa barnootaa keessanitti seenaa.",
  teacherEmail: "IMEELII BARSIISAA", teacherPh: "teacher@example.com", teacherBtn: "BARSIISAADHAAN SEENI",
  parentEyebrow: "SEENSA OBBOLEEYYAN", parentWord: "Maatii",
  parentCopy: "Herrega mana barumsaan isiniif banameen bu'aa fi guddina ijoollee keessanii ilaalaa.",
  parentEmail: "IMEELII MAATII", parentPh: "parent@example.com", parentBtn: "MAATIIDHAAN SEENI",
  password: "JECHA ICCIITII", yourPassword: "Jecha icciitii keessan", signingIn: "GALA JIRA…",
  recognizedAs: "Beekamaa taʼe", centerTitle: "Wiirtuu Ciccimoo Barnootaa",
  campuses6: "KAAMPASII 6", bole: "BOLE", boleMichael: "BOLE MIKAA'EL", boleRwanda: "BOLE RUWAANDAA",
  journeyH: "Imala Milkaa'inaa",
  journey1: "Prestigious Youth Academy kaampasii jaha Bole, Bole Mikaa'el fi Bole Ruwaandaa naannoo jiranitti guddateera; ijoollee hundaaf sadarkaa barnootaa, amala fi kunuunsa tokko dhiyeessa.",
  journey2: "Waggaa waggaadhaan maatiin amantaa isaanii nuuf kennaniiru. Amantaan kun barsiisuu bu'aa-irratti xiyyeeffateen argameera; barataan hundi qajeelfamee, safaramee fi deeggaramee milkaa'ina barnootaa dhugaa akka argatu taasisa.",
  journey3: "Hawaasaan amanamnee, bu'aadhaan beekamne — seenaa barataa balbala keenya seenu hundaa wajjin barreessuu itti fufnu kana.",
  oneSchool: "MANA BARUMSAA TOKKO • SADARKAA TOKKO", sixCampuses: "Kaampasii Jaha,\nSadarkaa Tokko",
  quote: "“Hawaasaan kan amanamu,\nbu'aadhaan kan mirkanaa'e.”",
  reputation: "Maqaan keenya bu'aa irratti ijaarame. Barsiisuun of eeggannoodhaan, madaallii yeroo yeroo fi hordoffiin barataa hundaa barattoonni har'a milkaa'anii boriif akka of qopheessan isaan gargaara.",
  turnHint: "FOOLII JALQABUUF CUFI", turnLabel: "Fooliiwwan jalqabi",
  libEyebrow: "ALAABA HAMMAA • AKAADAAMII DARGAGGOOTAA PRESTIGIOUS", libPre: "Baga nagaan gara", libGold: "Mana Kitaabaa Dijiitaalaa", libPost: "dhuftan",
  libCopy: "Kitaabota, meeshaalee wabii, yaadannoo barnootaa, gaaffilee fakkeenyaa fi qormaata darban imala barnootaa barataa hundaa deeggaruuf filataman ilaalaa.",
  libCta: "NA CUFI",
  galEyebrow: "JIREENYA AKAADAAMII KEENYAA", galPre: "Barachuu", galGold: "Hojii irratti.", galPost: "",
  expEyebrow: "MUUXANNOO PRESTIGIOUS", exp1: "Mana Barumsaa Caalaa.", exp2: "Iddoo Ta'uuf.",
  expCopy: "Hawwii barachuu guddifna, bu'uura barnootaa jabeessina, barattoonni dandeettii isaanii akka argatan, of amantaa horatan fi boriif of qopheessan carraa uumna.",
  volume: "KITAABA",
  b1t: "Ciccimoo Barnootaa", b1p: "Barnoota hiika qabu, bu'uura jabaa fi aadaa milkaa'inaa.",
  b2t: "Argannoo fi Kalaqa", b2p: "Saayinsii, teekinooloojii fi barnoota hojmaataa yaadota jireenyatti jijjiiru.",
  b3t: "Amala fi Geggeessummaa", b3p: "Ulfina, itti gaafatamummaa, hojii garee fi of amantaa geggeessuu.",
  footerMotto: "Ciccimoo • Sirna • Geggeessummaa", footerYear: "Bara Barnootaa 2026/2027",
  secure: "SEENSA HOJJETTOOTAA EEGAMAA", portal: "Poortaala Mana Barumsaa", portalSub: "Herrega galmeeffame bulchaa ykn barsiisaa keessaniin seenaa.",
  staffEmail: "IMEELII HOJJETAA", signSecurely: "EEGUMSAAN SEENI", portalNote: "Seensi gahee hojjetaa mana barumsaa fi eeyyama kennameen to'atama.",
};

const DICT: Record<Lang, Dict> = { en, am, om };

// ---- tiny store, no provider needed ----
const KEY = "pya-lang";
const subs = new Set<() => void>();
function read(): Lang {
  try { const v = localStorage.getItem(KEY); if (v === "en" || v === "am" || v === "om") return v; } catch { /* private mode */ }
  return "en";
}
let current: Lang = read();
if (typeof document !== "undefined") document.documentElement.lang = current === "om" ? "om" : current;

export function setLang(l: Lang) {
  current = l;
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  if (typeof document !== "undefined") document.documentElement.lang = l;
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export function useLang() {
  const lang = useSyncExternalStore(subscribe, () => current, () => "en" as Lang);
  return { lang, t: DICT[lang], setLang };
}
