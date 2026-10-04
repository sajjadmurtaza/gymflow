/**
 * Unique azkar / dua catalog.
 * Deduped across the uploaded images + PDF. Same Arabic text appears once.
 * Ayat al-Kursi is a Qur’an reference only (full ayah is not stored here).
 * Popular wazifa with weak/unclear chains (e.g. “bihaqqi ḍuḥā’ika”, “Yā Musabbib… 21 days”) are omitted.
 */

export { wordsFor, type AzkarWordCell } from "@/data/azkar-words";
import { wordsFor } from "@/data/azkar-words";

export const AZKAR_CATEGORIES = [
  "all",
  "morning",
  "evening",
  "namaz",
  "tahajjud",
  "sleep",
  "daily",
  "quran",
  "forgiveness",
  "protection",
  "rizq",
  "parents",
  "janazah",
] as const;

export type AzkarCategory = (typeof AZKAR_CATEGORIES)[number];

/** @deprecated use AzkarCategory — kept for older morning/evening check-ins */
export type AzkarSet = "morning" | "evening";

export type AzkarAuthenticity = "quran" | "sahih" | "hasan" | "athar" | "general";

export type AzkarItem = {
  id: string;
  categories: AzkarCategory[];
  title?: string;
  titleUr?: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  meaningUr: string;
  authenticity: AzkarAuthenticity;
  whenEn: string;
  whenUr: string;
  times?: number;
  countNoteUr?: string;
  note?: string;
  noteUr?: string;
  source?: string;
  aliases?: string[];
};

/** Display order inside each tab (shared items listed where they belong in that flow). */
const CATEGORY_ORDER: Record<Exclude<AzkarCategory, "all">, readonly string[]> = {
  morning: ["morning-open", "morning-bika", "juwairiyah-tasbih", "sayyid-istighfar", "ayat-kursi-ref"],
  evening: ["evening-open", "evening-bika", "juwairiyah-tasbih", "sayyid-istighfar", "ayat-kursi-ref", "daily-istighfar"],
  namaz: [
    "namaz-istighfar-three",
    "namaz-antas-salam",
    "namaz-tasbih-33-33-33",
    "tahlil-wahdahu",
    "namaz-tasbih-33-33-34",
    "namaz-refuge-trials",
    "namaz-qunoot",
  ],
  tahajjud: ["tahajjud-muqallib", "tahajjud-a-inni", "namaz-qunoot"],
  sleep: ["sleep-tasbih-fatima", "sleep-subhan-bihamd"],
  daily: [
    "daily-istighfar",
    "daily-istighfar-hayy",
    "daily-hawqalah",
    "daily-subhan-azeem",
    "sleep-subhan-bihamd",
    "tahlil-wahdahu",
    "daily-four-words",
    "daily-durood-ibrahim",
    "daily-durood-short",
    "daily-ayat-karima",
    "daily-kaffarat-majlis",
    "tahajjud-a-inni",
  ],
  quran: ["ayat-kursi-ref", "dua-rabbana-hasanah", "dua-rabbana-la-tuzigh", "daily-ayat-karima", "dua-parents"],
  forgiveness: [
    "sayyid-istighfar",
    "daily-istighfar",
    "daily-istighfar-hayy",
    "dua-ghfir-warham-five",
    "dua-all-sins",
    "dua-afuww",
    "dua-tawbah-nasuh",
    "dua-rabbighfir-warham",
    "namaz-istighfar-three",
  ],
  protection: [
    "ayat-kursi-ref",
    "namaz-refuge-trials",
    "tahajjud-muqallib",
    "daily-hawqalah",
    "dua-rabbana-la-tuzigh",
    "dua-rabbana-hasanah",
  ],
  rizq: ["dua-ilman-nafi-an", "dua-ghfir-warham-five", "dua-rabbana-hasanah"],
  parents: ["dua-parents"],
  janazah: ["janazah-adult"],
};

export const AZKAR: AzkarItem[] = [
  // ── Morning ──────────────────────────────────────────────────────────────
  {
    id: "morning-open",
    categories: ["morning"],
    title: "Morning opening",
    titleUr: "صبح کا آغاز",
    arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ",
    transliteration: "Asbahna wa asbahal-mulku lillah, walhamdulillah",
    meaning: "We have entered the morning and the dominion belongs to Allah, and all praise is for Allah.",
    meaningUr: "ہم نے صبح کی اور بادشاہی اللہ ہی کی ہے، اور تمام تعریفیں اللہ ہی کے لیے ہیں۔",
    authenticity: "sahih",
    whenEn: "Morning",
    whenUr: "صبح کے وقت",
    aliases: ["subah", "صبح"],
  },
  {
    id: "morning-bika",
    categories: ["morning"],
    title: "By You we wake",
    titleUr: "تیرے ہی ساتھ صبح",
    arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
    transliteration: "Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu, wa ilaykan-nushur",
    meaning: "O Allah, by You we enter the morning, by You we enter the evening, by You we live, by You we die, and to You is the resurrection.",
    meaningUr: "اے اللہ! تیرے ہی ساتھ ہم نے صبح کی، تیرے ہی ساتھ شام کی، تیرے ہی ساتھ جیتے ہیں، تیرے ہی ساتھ مرتے ہیں، اور تیری ہی طرف اٹھنا ہے۔",
    authenticity: "sahih",
    whenEn: "Morning",
    whenUr: "صبح کے وقت",
    aliases: ["subah"],
  },
  {
    id: "juwairiyah-tasbih",
    categories: ["morning", "evening"],
    title: "Tasbih of Juwayriyah",
    titleUr: "تسبیح جویریہ",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ",
    transliteration: "SubhanAllahi wa bihamdihi ‘adada khalqihi wa rida nafsihi wa zinata ‘arshihi wa midada kalimatihi",
    meaning: "Glory and praise be to Allah, as many times as the number of His creation, according to His pleasure, equal to the weight of His Throne, and as much as the ink of His words.",
    meaningUr: "اللہ پاک ہے اور اسی کی تعریف ہے — اتنی بار جتنی اس کی مخلوق ہے، جتنی اس کی رضا ہے، جتنا اس کے عرش کا وزن ہے، اور جتنی اس کے کلمات کی سیاہی ہے۔",
    authenticity: "sahih",
    whenEn: "Morning or evening",
    whenUr: "صبح یا شام",
    aliases: ["juwayriyah", "تسبیح"],
    times: 3,
    source: "Muslim",
  },
  {
    id: "sayyid-istighfar",
    categories: ["morning", "evening", "forgiveness", "daily"],
    title: "Sayyid al-Istighfar",
    titleUr: "سید الاستغفار",
    arabic:
      "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    transliteration:
      "Allahumma anta Rabbi la ilaha illa Anta, khalaqtani wa ana ‘abduka, wa ana ‘ala ‘ahdika wa wa‘dika mastata‘tu, a‘udhu bika min sharri ma sana‘tu, abu’u laka bi ni‘matika ‘alayya, wa abu’u bi dhanbi faghfir li, fa innahu la yaghfirudh-dhunuba illa Anta",
    meaning:
      "O Allah, You are my Lord. There is no god but You. You created me and I am Your servant. I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.",
    meaningUr:
      "اے اللہ! تو میرا رب ہے، تیرے سوا کوئی معبود نہیں۔ تو نے مجھے پیدا کیا اور میں تیرا بندہ ہوں۔ میں اپنی طاقت کے مطابق تیرے عہد اور وعدے پر قائم ہوں۔ میں اپنی بدکاریوں سے تیری پناہ مانگتا ہوں، تیری نعمتوں کا اقرار کرتا ہوں اور اپنے گناہوں کا اقرار کرتا ہوں — پس مجھے بخش دے، کیونکہ تیرے سوا کوئی گناہوں کو بخشنے والا نہیں۔",
    authenticity: "sahih",
    whenEn: "Morning, evening, or anytime",
    whenUr: "صبح، شام یا کسی بھی وقت",
    aliases: ["istighfar", "استغفار", "gunah", "مغفرت"],
    source: "Bukhari 6306",
  },
  {
    id: "ayat-kursi-ref",
    categories: ["morning", "evening", "quran", "protection"],
    title: "Ayat al-Kursi",
    titleUr: "آیت الکرسی",
    arabic: "آيَةُ الْكُرْسِيِّ",
    transliteration: "Ayat al-Kursi (Al-Baqarah 2:255)",
    meaning: "Recite Ayat al-Kursi from the Qur’an.",
    meaningUr: "قرآن مجید سے آیت الکرسی پڑھیں۔",
    authenticity: "quran",
    whenEn: "Morning, evening, or for protection",
    whenUr: "صبح، شام یا حفاظت کے لیے",
    aliases: ["kursi", "آیت الکرسی", "protection", "حفاظت"],
    note: "Full ayah is read from a mushaf; it is not stored in the app.",
    noteUr: "مکمل آیت مصحف سے پڑھیں؛ ایپ میں محفوظ نہیں۔",
  },

  // ── Evening ──────────────────────────────────────────────────────────────
  {
    id: "evening-open",
    categories: ["evening"],
    title: "Evening opening",
    titleUr: "شام کا آغاز",
    arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ",
    transliteration: "Amsayna wa amsal-mulku lillah, walhamdulillah",
    meaning: "We have entered the evening and the dominion belongs to Allah, and all praise is for Allah.",
    meaningUr: "ہم نے شام کی اور بادشاہی اللہ ہی کی ہے، اور تمام تعریفیں اللہ ہی کے لیے ہیں۔",
    authenticity: "sahih",
    whenEn: "Evening",
    whenUr: "شام کے وقت",
    aliases: ["sham", "شام"],
  },
  {
    id: "evening-bika",
    categories: ["evening"],
    title: "By You we rest",
    titleUr: "تیرے ہی ساتھ شام",
    arabic: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
    transliteration: "Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykal-masir",
    meaning: "O Allah, by You we enter the evening, by You we enter the morning, by You we live, by You we die, and to You is the return.",
    meaningUr: "اے اللہ! تیرے ہی ساتھ ہم نے شام کی، تیرے ہی ساتھ صبح کی، تیرے ہی ساتھ جیتے ہیں، تیرے ہی ساتھ مرتے ہیں، اور تیری ہی طرف لوٹنا ہے۔",
    authenticity: "sahih",
    whenEn: "Evening",
    whenUr: "شام کے وقت",
    aliases: ["sham"],
  },

  // ── After namaz ──────────────────────────────────────────────────────────
  {
    id: "namaz-istighfar-three",
    categories: ["namaz", "forgiveness"],
    title: "After salam",
    titleUr: "سلام کے بعد",
    arabic: "أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ",
    transliteration: "Astaghfirullah, Astaghfirullah, Astaghfirullah",
    meaning: "I seek Allah’s forgiveness (three times).",
    meaningUr: "میں اللہ سے بخشش مانگتا ہوں (تین بار)۔",
    authenticity: "sahih",
    whenEn: "After finishing salah",
    whenUr: "نماز کے سلام کے بعد",
    aliases: ["astaghfirullah"],
    times: 3,
    source: "Muslim",
    note: "Then recite the next du‘a.",
    noteUr: "پھر اگلی دعا پڑھیں۔",
  },
  {
    id: "namaz-antas-salam",
    categories: ["namaz"],
    title: "You are Peace",
    titleUr: "تو ہی سلامتی ہے",
    arabic: "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    transliteration: "Allahumma antas-salamu wa minkas-salam, tabarakta ya dhal-jalali wal-ikram",
    meaning: "O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honour.",
    meaningUr: "اے اللہ! تو ہی سلامتی ہے اور سلامتی تیری ہی طرف سے ہے، اے جلال اور عزت والے! تو بہت بابرکت ہے۔",
    authenticity: "sahih",
    whenEn: "After finishing salah",
    whenUr: "نماز کے سلام کے بعد",
    aliases: ["salam"],
    source: "Muslim 1334",
  },
  {
    id: "namaz-tasbih-33-33-33",
    categories: ["namaz"],
    title: "Tasbih after fard",
    titleUr: "فرض کے بعد تسبیح",
    arabic: "سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ",
    transliteration: "SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (33)",
    meaning: "Glory be to Allah, praise be to Allah, Allah is the Greatest — then complete 100 with the tahlil below.",
    meaningUr: "سبحان اللہ (۳۳)، الحمد للہ (۳۳)، اللہ اکبر (۳۳) — پھر نیچے والی تہلیل سے سو مکمل کریں۔",
    authenticity: "sahih",
    whenEn: "After fard salah",
    whenUr: "فرض نماز کے بعد",
    aliases: ["tasbih", "تسبیح"],
    note: "33 + 33 + 33, then the next item once.",
    noteUr: "۳۳ + ۳۳ + ۳۳، پھر اگلا ذکر ایک بار۔",
    source: "Muslim 1352",
  },
  {
    id: "tahlil-wahdahu",
    categories: ["namaz", "daily"],
    title: "Tahlil",
    titleUr: "تہلیل",
    arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration: "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ‘ala kulli shay’in qadir",
    meaning: "There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is over all things capable.",
    meaningUr: "اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں۔ بادشاہی اسی کی ہے اور تعریف بھی اسی کی ہے، اور وہ ہر چیز پر قادر ہے۔",
    authenticity: "sahih",
    whenEn: "After fard salah, or daily",
    whenUr: "فرض نماز کے بعد یا روزانہ",
    aliases: ["tahlil", "تہلیل"],
    times: 100,
    source: "Bukhari 3293, Muslim 2691",
    note: "After prayer: once to complete 100. Daily: often 100 times.",
    noteUr: "نماز کے بعد: سو مکمل کرنے کے لیے ایک بار۔ روزانہ: اکثر سو بار۔",
  },
  {
    id: "namaz-tasbih-33-33-34",
    categories: ["namaz"],
    title: "Alternative tasbih",
    titleUr: "دوسری تسبیح",
    arabic: "سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ",
    transliteration: "SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (34)",
    meaning: "Another authentic count after the obligatory prayer.",
    meaningUr: "فرض نماز کے بعد ایک اور صحیح تعداد: سبحان اللہ ۳۳، الحمد للہ ۳۳، اللہ اکبر ۳۴۔",
    authenticity: "sahih",
    whenEn: "After fard salah (variant)",
    whenUr: "فرض نماز کے بعد (دوسری روایت)",
    aliases: ["tasbih"],
    source: "Muslim 1349",
  },
  {
    id: "namaz-refuge-trials",
    categories: ["namaz", "protection"],
    title: "Before taslim",
    titleUr: "سلام سے پہلے",
    arabic:
      "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
    transliteration:
      "Allahumma inni a‘udhu bika min ‘adhabi jahannam, wa min ‘adhabil-qabr, wa min fitnatil-mahya wal-mamat, wa min sharri fitnatil-masihid-dajjal",
    meaning: "O Allah, I seek refuge in You from the punishment of Hell, the punishment of the grave, the trials of life and death, and the evil trial of the False Messiah.",
    meaningUr: "اے اللہ! میں جہنم کے عذاب، قبر کے عذاب، زندگی اور موت کے فتنوں، اور مسیح دجال کے فتنے کی برائی سے تیری پناہ مانگتا ہوں۔",
    authenticity: "sahih",
    whenEn: "Before taslim in salah",
    whenUr: "نماز میں سلام سے پہلے",
    aliases: ["qabr", "قبر", "dajjal", "دجال", "jahannam", "جہنم"],
    source: "Muslim",
  },
  {
    id: "namaz-qunoot",
    categories: ["namaz", "tahajjud"],
    title: "Du‘a al-Qunut (Witr)",
    titleUr: "دعائے قنوت (وتر)",
    arabic:
      "اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ وَنَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ. اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعَى وَنَحْفِدُ وَنَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ",
    transliteration:
      "Allahumma inna nasta‘inuka wa nastaghfiruka wa nu’minu bika wa natawakkalu ‘alayka wa nuthni ‘alaykal-khayr wa nashkuruka wa la nakfuruk, wa nakhla‘u wa natruku man yafjuruk. Allahumma iyyaka na‘budu wa laka nusalli wa nasjudu wa ilayka nas‘a wa nahfidu, wa narju rahmataka wa nakhsha ‘adhabak, inna ‘adhabaka bil-kuffari mulhaq",
    meaning:
      "O Allah, we seek Your help and Your forgiveness; we believe in You and rely on You; we praise You with the best praise; we thank You and do not deny You; we leave whoever disobeys You. You alone we worship; to You we pray and prostrate; toward You we strive; we hope for Your mercy and fear Your punishment — indeed Your punishment overtakes the disbelievers.",
    meaningUr:
      "اے اللہ! ہم تجھ سے مدد چاہتے ہیں اور تجھ سے بخشش مانگتے ہیں، تجھ پر ایمان لاتے اور بھروسہ رکھتے ہیں، تیری بہت اچھی تعریف کرتے ہیں، تیرا شکر کرتے ہیں اور تیری ناشکری نہیں کرتے۔ ہم اس سے الگ ہوتے ہیں جو تیری نافرمانی کرے۔ اے اللہ! ہم تیری ہی عبادت کرتے ہیں، تیرے ہی لیے نماز پڑھتے اور سجدہ کرتے ہیں، تیری ہی طرف دوڑتے اور خدمت کے لیے حاضر ہوتے ہیں۔ ہم تیری رحمت کے امیدوار ہیں اور تیرے عذاب سے ڈرتے ہیں — بیشک تیرا عذاب کافروں کو پہنچنے والا ہے۔",
    authenticity: "athar",
    whenEn: "In Witr",
    whenUr: "وتر میں",
    aliases: ["qunoot", "قنوت", "witr", "وتر"],
    note: "Common Hanafi wording for Qunut in Witr.",
    noteUr: "حنفی مسلک میں وتر کی قنوت کا معروف الفاظ۔",
  },

  // ── Tahajjud ─────────────────────────────────────────────────────────────
  {
    id: "tahajjud-muqallib",
    categories: ["tahajjud", "protection"],
    title: "Firmness of the heart",
    titleUr: "دل کی ثابت قدمی",
    arabic: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ",
    transliteration: "Ya Muqallibal-qulub, thabbit qalbi ‘ala dinik",
    meaning: "O Turner of hearts, make my heart firm upon Your religion.",
    meaningUr: "اے دلوں کو پھیرنے والے! میرے دل کو اپنے دین پر ثابت قدم رکھ۔",
    authenticity: "sahih",
    whenEn: "Tahajjud, or anytime",
    whenUr: "تہجد میں یا کسی بھی وقت",
    aliases: ["qalb", "دل", "heart"],
    source: "Tirmidhi 2140",
  },
  {
    id: "tahajjud-a-inni",
    categories: ["tahajjud", "daily"],
    title: "Help in worship",
    titleUr: "عبادت میں مدد",
    arabic: "اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    transliteration: "Allahumma a‘inni ‘ala dhikrika wa shukrika wa husni ‘ibadatik",
    meaning: "O Allah, help me to remember You, thank You, and worship You well.",
    meaningUr: "اے اللہ! اپنی یاد، اپنا شکر ادا کرنے اور بہترین طریقے سے اپنی عبادت کرنے میں میری مدد فرما۔",
    authenticity: "sahih",
    whenEn: "Tahajjud, or anytime",
    whenUr: "تہجد میں یا کسی بھی وقت",
    aliases: ["dhikr", "ذکر", "ibadah", "عبادت"],
    source: "Abu Dawud 1522",
  },

  // ── Sleep ────────────────────────────────────────────────────────────────
  {
    id: "sleep-tasbih-fatima",
    categories: ["sleep"],
    title: "Tasbih Fatima",
    titleUr: "تسبیح فاطمہ",
    arabic: "سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ",
    transliteration: "SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (34)",
    meaning: "Glory be to Allah, praise be to Allah, Allah is the Greatest — before sleep.",
    meaningUr: "سونے سے پہلے: سبحان اللہ ۳۳، الحمد للہ ۳۳، اللہ اکبر ۳۴۔",
    authenticity: "sahih",
    whenEn: "Before sleep",
    whenUr: "سونے سے پہلے",
    aliases: ["sona", "نیند", "fatima"],
    times: 100,
    source: "Bukhari 3705, Muslim 2727",
  },
  {
    id: "sleep-subhan-bihamd",
    categories: ["sleep", "daily"],
    title: "Glory and praise",
    titleUr: "پاکی اور حمد",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdihi",
    meaning: "Glory be to Allah, and praise be to Him.",
    meaningUr: "اللہ پاک ہے، اور اسی کی تعریف ہے۔",
    authenticity: "sahih",
    whenEn: "Before sleep, or daily",
    whenUr: "سونے سے پہلے یا روزانہ",
    aliases: ["subhan"],
    times: 100,
    source: "Bukhari 6405, Muslim 2691",
  },

  // ── Daily / anytime ──────────────────────────────────────────────────────
  {
    id: "daily-istighfar",
    categories: ["daily", "evening", "forgiveness"],
    title: "Short istighfar",
    titleUr: "مختصر استغفار",
    arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullaha wa atubu ilayh",
    meaning: "I seek Allah’s forgiveness and I turn to Him in repentance.",
    meaningUr: "میں اللہ سے بخشش مانگتا ہوں اور اسی کی طرف رجوع کرتا ہوں۔",
    authenticity: "sahih",
    whenEn: "Daily, often evening",
    whenUr: "روزانہ، اکثر شام",
    aliases: ["astaghfirullah", "توبہ"],
    times: 100,
    source: "Muslim 2702",
  },
  {
    id: "daily-istighfar-hayy",
    categories: ["daily", "forgiveness"],
    title: "Istighfar",
    titleUr: "استغفار",
    arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullahal-‘azeem alladhi la ilaha illa huwal-hayyul-qayyumu wa atubu ilayh",
    meaning: "I seek forgiveness from Allah the Magnificent, besides whom there is no god, the Ever-Living, the Sustainer, and I turn to Him.",
    meaningUr: "میں اللہ عظیم سے بخشش مانگتا ہوں، جس کے سوا کوئی معبود نہیں، وہ زندہ اور قائم رکھنے والا ہے، اور میں اسی سے توبہ کرتا ہوں۔",
    authenticity: "hasan",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["istighfar"],
    source: "Abu Dawud, Tirmidhi",
  },
  {
    id: "daily-hawqalah",
    categories: ["daily", "protection"],
    title: "Hawqalah",
    titleUr: "حول و قوت",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    transliteration: "La hawla wa la quwwata illa billah",
    meaning: "There is no might nor power except with Allah.",
    meaningUr: "اللہ کے سوا نہ کوئی طاقت ہے نہ کوئی قوت۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["hawqalah", "حول"],
    source: "Bukhari, Muslim",
  },
  {
    id: "daily-subhan-azeem",
    categories: ["daily"],
    title: "Glory to the Magnificent",
    titleUr: "سبحان العظیم",
    arabic: "سُبْحَانَ اللَّهِ الْعَظِيمِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahil-‘azeemi wa bihamdihi",
    meaning: "Glory be to Allah the Magnificent, and praise be to Him.",
    meaningUr: "اللہ عظیم پاک ہے، اور اسی کی تعریف ہے۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["azeem", "عظیم"],
    source: "Bukhari 6406",
  },
  {
    id: "daily-durood-ibrahim",
    categories: ["daily"],
    title: "Durood Ibrahim",
    titleUr: "درود ابراہیمی",
    arabic:
      "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ",
    transliteration:
      "Allahumma salli ‘ala Muhammadin wa ‘ala ali Muhammad, kama sallayta ‘ala Ibrahima wa ‘ala ali Ibrahim, innaka Hamidum Majid. Allahumma barik ‘ala Muhammadin wa ‘ala ali Muhammad, kama barakta ‘ala Ibrahima wa ‘ala ali Ibrahim, innaka Hamidum Majid",
    meaning: "O Allah, send prayers and blessings upon Muhammad and the family of Muhammad, as You sent prayers and blessings upon Ibrahim and his family. Indeed You are Praiseworthy, Glorious.",
    meaningUr: "اے اللہ! محمد ﷺ اور آلِ محمد پر درود بھیج، جیسے تو نے ابراہیم اور آلِ ابراہیم پر بھیجا۔ بے شک تو تعریف کے لائق اور بزرگی والا ہے۔ اے اللہ! محمد ﷺ اور آلِ محمد پر برکت نازل فرما، جیسے تو نے ابراہیم اور آلِ ابراہیم پر نازل فرمائی۔ بے شک تو تعریف کے لائق اور بزرگی والا ہے۔",
    authenticity: "sahih",
    whenEn: "Anytime; often after tashahhud",
    whenUr: "کسی بھی وقت؛ اکثر تشہد کے بعد",
    aliases: ["durood", "درود", "ibrahim"],
    source: "Bukhari 6357, Muslim 406",
  },
  {
    id: "daily-durood-short",
    categories: ["daily"],
    title: "Short durood",
    titleUr: "مختصر درود",
    arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ",
    transliteration: "Allahumma salli wa sallim wa barik ‘ala nabiyyina Muhammad",
    meaning: "O Allah, send prayers, peace, and blessings upon our Prophet Muhammad.",
    meaningUr: "اے اللہ! ہمارے نبی محمد ﷺ پر درود، سلام اور برکت بھیج۔",
    authenticity: "general",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    countNoteUr: "کوئی مخصوص تعداد ثابت نہیں",
    aliases: ["durood", "درود"],
  },
  {
    id: "daily-ayat-karima",
    categories: ["daily", "quran", "forgiveness"],
    title: "Ayat Karima",
    titleUr: "آیت کریمہ",
    arabic: "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
    transliteration: "La ilaha illa anta subhanaka inni kuntu minaz-zalimin",
    meaning: "There is no god but You; glory be to You. Indeed, I was among the wrongdoers.",
    meaningUr: "تیرے سوا کوئی معبود نہیں، تو پاک ہے — بے شک میں ظالموں میں سے تھا۔",
    authenticity: "quran",
    whenEn: "Anytime, especially in distress",
    whenUr: "کسی بھی وقت، خاص طور پر مشکل میں",
    aliases: ["yunus", "یونس", "ayat karima"],
    source: "Al-Anbiya 21:87; Tirmidhi 3505",
  },
  {
    id: "daily-four-words",
    categories: ["daily"],
    title: "Four tremendous words",
    titleUr: "چار عظیم کلمات",
    arabic: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",
    transliteration: "SubhanAllah, walhamdulillah, wa la ilaha illallah, wallahu akbar",
    meaning: "Glory be to Allah, praise be to Allah, there is no god but Allah, and Allah is the Greatest.",
    meaningUr: "اللہ پاک ہے، تمام تعریفیں اللہ کے لیے ہیں، اللہ کے سوا کوئی معبود نہیں، اور اللہ سب سے بڑا ہے۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["kalimat"],
    source: "Muslim 2695",
  },
  {
    id: "daily-kaffarat-majlis",
    categories: ["daily"],
    title: "End of a gathering",
    titleUr: "مجلس کے آخر میں",
    arabic: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
    transliteration: "Subhanakallahumma wa bihamdika, ashhadu an la ilaha illa anta, astaghfiruka wa atubu ilayk",
    meaning: "Glory and praise be to You, O Allah. I bear witness that there is no god but You. I seek Your forgiveness and turn to You.",
    meaningUr: "اے اللہ! تو پاک ہے اور تیری ہی تعریف ہے۔ میں گواہی دیتا ہوں کہ تیرے سوا کوئی معبود نہیں۔ میں تجھ سے بخشش مانگتا ہوں اور تیری طرف رجوع کرتا ہوں۔",
    authenticity: "hasan",
    whenEn: "At the end of a gathering",
    whenUr: "مجلس کے آخر میں",
    aliases: ["majlis", "مجلس"],
    source: "Abu Dawud, Tirmidhi",
  },

  // ── Duas ─────────────────────────────────────────────────────────────────
  {
    id: "dua-rabbana-hasanah",
    categories: ["quran", "rizq", "protection"],
    title: "Good in both worlds",
    titleUr: "دنیا و آخرت کی بھلائی",
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    transliteration: "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar",
    meaning: "Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.",
    meaningUr: "اے ہمارے رب! ہمیں دنیا میں بھلائی عطا فرما اور آخرت میں بھی بھلائی عطا فرما، اور ہمیں آگ کے عذاب سے بچا۔",
    authenticity: "quran",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["hasanah", "بھلائی", "nar", "آگ"],
    source: "Al-Baqarah 2:201",
  },
  {
    id: "dua-rabbana-la-tuzigh",
    categories: ["quran", "protection"],
    title: "Do not let hearts swerve",
    titleUr: "دلوں کو نہ پھیر",
    arabic: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ",
    transliteration: "Rabbana la tuzigh qulubana ba‘da idh hadaytana wa hab lana mil-ladunka rahmah, innaka antal-Wahhab",
    meaning: "Our Lord, do not let our hearts swerve after You have guided us, and grant us mercy from Yourself. Indeed, You are the Bestower.",
    meaningUr: "اے ہمارے رب! ہدایت دینے کے بعد ہمارے دلوں کو ٹیڑھا نہ کرنا، اور ہمیں اپنی طرف سے رحمت عطا فرما۔ بے شک تو بہت عطا فرمانے والا ہے۔",
    authenticity: "quran",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["qalb", "دل"],
    source: "Al ‘Imran 3:8",
  },
  {
    id: "dua-ghfir-warham-five",
    categories: ["forgiveness", "rizq"],
    title: "Five asks",
    titleUr: "پانچ مانگیں",
    arabic: "اللَّهُمَّ اغْفِرْ لِي، وَارْحَمْنِي، وَاهْدِنِي، وَعَافِنِي، وَارْزُقْنِي",
    transliteration: "Allahummaghfir li, warhamni, wahdini, wa ‘afini, warzuqni",
    meaning: "O Allah, forgive me, have mercy on me, guide me, grant me wellness, and provide for me.",
    meaningUr: "اے اللہ! مجھے بخش دے، مجھ پر رحم فرما، مجھے ہدایت دے، مجھے عافیت عطا فرما اور مجھے رزق عطا فرما۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["rizq", "رزق", "afiyah", "عافیت"],
  },
  {
    id: "dua-all-sins",
    categories: ["forgiveness"],
    title: "Forgive every sin",
    titleUr: "ہر گناہ کی مغفرت",
    arabic: "اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ",
    transliteration: "Allahummaghfir li dhanbi kullahu, diqqahu wa jillahu, wa awwalahu wa akhirahu, wa ‘alaniyatahu wa sirrahu",
    meaning: "O Allah, forgive me all my sin — the small and the great, the first and the last, the open and the secret.",
    meaningUr: "اے اللہ! میرے تمام گناہ معاف فرما — چھوٹے اور بڑے، پہلے اور بعد والے، ظاہر اور پوشیدہ۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["gunah", "گناہ"],
  },
  {
    id: "dua-aslih",
    categories: ["daily"],
    title: "Set my affairs right",
    titleUr: "میرے امور کی اصلاح",
    arabic:
      "اللَّهُمَّ أَصْلِحْ لِي دِينِيَ الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِيَ الَّتِي فِيهَا مَعَادِي",
    transliteration: "Allahumma aslih li dini alladhi huwa ‘ismatu amri, wa aslih li dunyaya allati fiha ma‘ashi, wa aslih li akhirati allati fiha ma‘adi",
    meaning: "O Allah, set right my religion (the safeguard of my affair), my worldly life in which is my livelihood, and my Hereafter to which is my return.",
    meaningUr: "اے اللہ! میرے دین کو ٹھیک رکھ جو میرے معاملے کی حفاظت ہے، میری دنیا کو ٹھیک رکھ جس میں میری گزر بسر ہے، اور میری آخرت کو ٹھیک رکھ جہاں مجھے لوٹنا ہے۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["aslih", "اصلاح"],
  },
  {
    id: "dua-afuww",
    categories: ["forgiveness"],
    title: "Pardon me",
    titleUr: "معاف فرما",
    arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
    transliteration: "Allahumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘anni",
    meaning: "O Allah, You are Pardoning and love to pardon, so pardon me.",
    meaningUr: "اے اللہ! بے شک تو بہت معاف کرنے والا ہے، معاف کرنا پسند کرتا ہے — پس مجھے معاف فرما۔",
    authenticity: "sahih",
    whenEn: "Anytime; often in odd nights of Ramadan",
    whenUr: "کسی بھی وقت؛ اکثر رمضان کی طاق راتوں میں",
    aliases: ["afuww", "معافی"],
  },
  {
    id: "dua-husnal-khatimah",
    categories: ["daily"],
    title: "A good ending",
    titleUr: "حسنِ خاتمہ",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ حُسْنَ الْخَاتِمَةِ",
    transliteration: "Allahumma inni as’aluka husnal-khatimah",
    meaning: "O Allah, I ask You for a good end to my life.",
    meaningUr: "اے اللہ! میں تجھ سے اچھا انجام مانگتا ہوں۔",
    authenticity: "general",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    countNoteUr: "کوئی مخصوص تعداد ثابت نہیں",
    aliases: ["khatimah", "خاتمہ", "anjam"],
  },
  {
    id: "dua-tawbah-nasuh",
    categories: ["forgiveness"],
    title: "Sincere repentance",
    titleUr: "توبۂ نصوح",
    arabic: "اللَّهُمَّ ارْزُقْنِي تَوْبَةً نَصُوحًا قَبْلَ الْمَوْتِ",
    transliteration: "Allahummarzuqni tawbatan nasuhan qablal-mawt",
    meaning: "O Allah, grant me sincere repentance before death.",
    meaningUr: "اے اللہ! مجھے موت سے پہلے سچی توبہ نصیب فرما۔",
    authenticity: "general",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    countNoteUr: "کوئی مخصوص تعداد ثابت نہیں",
    aliases: ["tawbah", "توبہ"],
  },
  {
    id: "dua-rabbighfir-warham",
    categories: ["forgiveness", "quran"],
    title: "Forgive and have mercy",
    titleUr: "بخش اور رحم فرما",
    arabic: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنْتَ خَيْرُ الرَّاحِمِينَ",
    transliteration: "Rabbighfir warham wa anta khayrur-rahimin",
    meaning: "My Lord, forgive and have mercy, and You are the best of those who show mercy.",
    meaningUr: "اے میرے رب! بخش دے اور رحم فرما، اور تو سب رحم کرنے والوں سے بہتر ہے۔",
    authenticity: "quran",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["rahmah", "رحم"],
  },
  {
    id: "dua-ilman-nafi-an",
    categories: ["rizq", "daily"],
    title: "Beneficial knowledge",
    titleUr: "نفع بخش علم",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    transliteration: "Allahumma inni as’aluka ‘ilman nafi‘an, wa rizqan tayyiban, wa ‘amalan mutaqabbalan",
    meaning: "O Allah, I ask You for beneficial knowledge, good provision, and accepted deeds.",
    meaningUr: "اے اللہ! میں تجھ سے فائدہ مند علم، حلال روزی اور قبول ہونے والا عمل مانگتا ہوں۔",
    authenticity: "hasan",
    whenEn: "Often after Fajr",
    whenUr: "اکثر فجر کے بعد",
    aliases: ["ilm", "علم", "rizq", "روزی", "رزق"],
  },
  {
    id: "dua-parents",
    categories: ["parents", "quran"],
    title: "Mercy for parents",
    titleUr: "والدین پر رحم",
    arabic: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    transliteration: "Rabbir-hamhuma kama rabbayani saghira",
    meaning: "My Lord, have mercy upon them as they raised me when I was small.",
    meaningUr: "اے میرے رب! ان دونوں پر رحم فرما جیسے انہوں نے مجھے بچپن میں پالا۔",
    authenticity: "quran",
    whenEn: "Anytime, for parents",
    whenUr: "والدین کے لیے کسی بھی وقت",
    aliases: ["parents", "والدین", "maa", "باپ"],
    source: "Al-Isra 17:24",
  },

  // ── Janazah ──────────────────────────────────────────────────────────────
  {
    id: "janazah-adult",
    categories: ["janazah"],
    title: "Janazah du‘a (adult)",
    titleUr: "بالغ مرد و عورت کے لیے دعائے جنازہ",
    arabic:
      "اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا، وَشَاهِدِنَا وَغَائِبِنَا، وَصَغِيرِنَا وَكَبِيرِنَا، وَذَكَرِنَا وَأُنْثَانَا، اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِسْلَامِ، وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِيمَانِ",
    transliteration:
      "Allahummaghfir lihayyina wa mayyitina, wa shahidina wa gha’ibina, wa saghirina wa kabirina, wa dhakarina wa unthana. Allahumma man ahyaytahu minna fa ahyihi ‘alal-islam, wa man tawaffaytahu minna fa tawaffahu ‘alal-iman",
    meaning:
      "O Allah, forgive our living and our dead, those present and those absent, our young and our old, our males and our females. O Allah, whoever among us You keep alive, keep them alive upon Islam, and whoever You take, take them upon faith.",
    meaningUr:
      "اے اللہ! ہمارے زندہ اور مردہ، حاضر اور غائب، چھوٹے اور بڑے، مرد اور عورت سب کو بخش دے۔ اے اللہ! ہم میں سے جسے تو زندہ رکھے اسے اسلام پر زندہ رکھ، اور جسے تو فوت کرے اسے ایمان پر فوت کر۔",
    authenticity: "sahih",
    whenEn: "In janazah prayer for an adult",
    whenUr: "بالغ کے جنازے میں",
    aliases: ["janazah", "جنازہ", "funeral"],
  },
];

export function azkarTitle(item: AzkarItem, locale: string): string | undefined {
  if (locale === "ur" && item.titleUr) return item.titleUr;
  return item.title;
}

export function azkarMeaning(item: AzkarItem, locale: string): string {
  if (locale === "ur") return item.meaningUr;
  return item.meaning;
}

export function azkarNote(item: AzkarItem, locale: string): string | undefined {
  if (locale === "ur" && item.noteUr) return item.noteUr;
  return item.note;
}

/** Strip harakat and tatweel so the same dhikr from two images matches. */
export function normalizeArabic(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function azkarFor(category: AzkarCategory): AzkarItem[] {
  if (category === "all") return [...AZKAR];
  const lead = CATEGORY_ORDER[category];
  const scored = AZKAR.flatMap((item, index) => (item.categories.includes(category) ? [{ item, index }] : []));
  scored.sort((a, b) => {
    const ai = lead.indexOf(a.item.id);
    const bi = lead.indexOf(b.item.id);
    if (ai !== -1 || bi !== -1) {
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    }
    return a.index - b.index;
  });
  return scored.map((row) => row.item);
}

export function searchAzkar(query: string): AzkarItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return AZKAR;
  return AZKAR.filter((item) => {
    const wordBits =
      wordsFor(item.id)?.flatMap((word) => word.parts.flatMap((part) => [part.ar, part.rom, part.ur])) ?? [];
    const hay = [
      item.id,
      item.title,
      item.titleUr,
      item.arabic,
      item.transliteration,
      item.meaning,
      item.meaningUr,
      item.source,
      item.note,
      item.noteUr,
      item.whenEn,
      item.whenUr,
      item.authenticity,
      ...(item.aliases ?? []),
      ...item.categories,
      ...wordBits,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(q) || normalizeArabic(item.arabic).includes(normalizeArabic(query));
  });
}

export function duplicateArabicIds(items: AzkarItem[] = AZKAR): string[] {
  const seen = new Map<string, string>();
  const dupes: string[] = [];
  for (const item of items) {
    // Same short formula can appear with different counts (e.g. 33/33/33 vs 33/33/34).
    const key = `${normalizeArabic(item.arabic)}|${item.times ?? ""}|${item.title ?? ""}`;
    const prior = seen.get(key);
    if (prior) dupes.push(`${prior} == ${item.id}`);
    else seen.set(key, item.id);
  }
  return dupes;
}
