/**
 * Unique azkar / dua catalog (canonical manifest).
 * One Arabic text = one record, with multiple category tags where needed.
 * Weak / unverified wazifas (Duha “bihaqqi…”, Musabbib 21 days) are omitted.
 */

export { wordsFor, type AzkarWordCell } from "@/data/azkar-words";
import { wordsFor } from "@/data/azkar-words";
import type { DayPart } from "@/services/day";

export const AZKAR_CATEGORIES = [
  "all",
  "morning",
  "evening",
  "namaz",
  "fajr",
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

export type AzkarAuthenticity =
  "quran" | "sahih" | "hasan" | "athar" | "general";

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
const CATEGORY_ORDER: Record<
  Exclude<AzkarCategory, "all">,
  readonly string[]
> = {
  morning: [
    "morning-open",
    "morning-bika",
    "juwairiyah-tasbih",
    "sayyid-istighfar",
    "ayat-kursi-ref",
  ],
  evening: [
    "evening-open",
    "evening-bika",
    "juwairiyah-tasbih",
    "sayyid-istighfar",
    "ayat-kursi-ref",
    "daily-istighfar",
  ],
  namaz: [
    "namaz-istighfar-three",
    "namaz-antas-salam",
    "namaz-tasbih-33-33-33",
    "tahlil-wahdahu",
    "tasbih-fatima",
    "tahajjud-a-inni",
    "dua-ilman-nafi-an",
    "namaz-refuge-trials",
    "dua-ghfir-warham-five",
    "dua-all-sins",
    "daily-durood-ibrahim",
    "ayat-kursi-ref",
    "daily-four-words",
    "daily-subhan-azeem",
    "daily-hawqalah",
    "daily-istighfar",
    "daily-durood-short",
    "daily-ayat-karima",
    "daily-musarrif-qulub",
    "tahajjud-muqallib",
    "dua-rabbana-hasanah",
    "dua-rabbana-la-tuzigh",
    "dua-aslih",
    "dua-rabbighfir-warham",
    "dua-parents",
    "sayyid-istighfar",
    "daily-istighfar-hayy",
    "juwairiyah-tasbih",
    "dua-afuww",
    "dua-husnal-khatimah",
    "dua-tawbah-nasuh",
    "daily-subhan-bihamd",
  ],
  fajr: [
    "namaz-istighfar-three",
    "namaz-antas-salam",
    "namaz-tasbih-33-33-33",
    "tahlil-wahdahu",
    "tasbih-fatima",
    "tahajjud-a-inni",
    "dua-ilman-nafi-an",
    "morning-open",
    "morning-bika",
    "juwairiyah-tasbih",
    "sayyid-istighfar",
    "ayat-kursi-ref",
    "daily-four-words",
    "daily-subhan-azeem",
    "daily-hawqalah",
    "daily-istighfar",
    "daily-durood-short",
    "daily-ayat-karima",
    "daily-musarrif-qulub",
    "tahajjud-muqallib",
    "dua-rabbana-hasanah",
    "dua-rabbana-la-tuzigh",
    "dua-aslih",
    "dua-rabbighfir-warham",
    "dua-parents",
    "daily-istighfar-hayy",
    "dua-afuww",
    "dua-husnal-khatimah",
    "dua-tawbah-nasuh",
    "daily-subhan-bihamd",
  ],
  tahajjud: [
    "tahajjud-open",
    "tahajjud-muqallib",
    "daily-musarrif-qulub",
    "namaz-qunoot",
    "tahajjud-a-inni",
    "dua-all-sins",
    "dua-ghfir-warham-five",
    "namaz-refuge-trials",
    "daily-istighfar",
    "daily-ayat-karima",
    "dua-aslih",
    "dua-rabbana-la-tuzigh",
    "daily-four-words",
    "daily-subhan-azeem",
    "daily-hawqalah",
    "daily-durood-short",
    "tahlil-wahdahu",
  ],
  sleep: ["tasbih-fatima", "ayat-kursi-ref", "sleep-bismika"],
  daily: [
    "daily-istighfar",
    "daily-istighfar-hayy",
    "daily-hawqalah",
    "daily-subhan-azeem",
    "daily-subhan-bihamd",
    "tahlil-wahdahu",
    "daily-four-words",
    "daily-durood-ibrahim",
    "daily-durood-short",
    "daily-ayat-karima",
    "daily-kaffarat-majlis",
    "dua-aslih",
    "tahajjud-a-inni",
    "sayyid-istighfar",
    "ayat-kursi-ref",
    "daily-musarrif-qulub",
  ],
  quran: [
    "ayat-kursi-ref",
    "dua-rabbana-hasanah",
    "dua-rabbana-la-tuzigh",
    "daily-ayat-karima",
    "dua-rabbighfir-warham",
    "dua-parents",
  ],
  forgiveness: [
    "sayyid-istighfar",
    "daily-istighfar",
    "daily-istighfar-hayy",
    "namaz-istighfar-three",
    "dua-ghfir-warham-five",
    "dua-all-sins",
    "dua-rabbighfir-warham",
    "daily-ayat-karima",
    "dua-afuww",
    "dua-tawbah-nasuh",
    "daily-kaffarat-majlis",
  ],
  protection: [
    "ayat-kursi-ref",
    "namaz-refuge-trials",
    "tahajjud-muqallib",
    "daily-musarrif-qulub",
    "daily-hawqalah",
    "dua-rabbana-la-tuzigh",
    "dua-rabbana-hasanah",
    "sleep-bismika",
    "morning-open",
    "evening-open",
  ],
  rizq: [
    "dua-ilman-nafi-an",
    "dua-ghfir-warham-five",
    "dua-rabbana-hasanah",
    "dua-aslih",
  ],
  parents: ["dua-parents"],
  janazah: ["janazah-adult"],
};

export const AZKAR: AzkarItem[] = [
  // ── Morning ──────────────────────────────────────────────────────────────
  {
    id: "morning-open",
    categories: ["morning", "fajr", "protection"],
    title: "Morning remembrance",
    titleUr: "صبح کا جامع ذکر",
    arabic:
      "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
    transliteration:
      "Asbahna wa asbahal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu, wa Huwa ‘ala kulli shay’in Qadir. Rabbi as’aluka khayra ma fi hadhal-yawm wa khayra ma ba’dah, wa a‘udhu bika min sharri ma fi hadhal-yawm wa sharri ma ba’dah. Rabbi a‘udhu bika minal-kasali wa su’il-kibar, Rabbi a‘udhu bika min ‘adhabin fin-nar wa ‘adhabin fil-qabr",
    meaning:
      "We have entered the morning and the dominion belongs to Allah, and all praise is for Allah. There is no god but Allah alone, with no partner; His is the dominion and His is the praise, and He is over all things capable. My Lord, I ask You for the good of this day and what comes after it, and I seek refuge in You from the evil of this day and what comes after it. My Lord, I seek refuge in You from laziness and the evil of old age, and from punishment in the Fire and punishment in the grave.",
    meaningUr:
      "ہم نے صبح کی اور ساری بادشاہی اللہ ہی کی ہے، اور تمام تعریف اللہ کے لیے ہے۔ اللہ کے سوا کوئی معبودِ برحق نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں۔ اسی کی بادشاہی ہے اور اسی کے لیے تمام تعریف ہے، اور وہ ہر چیز پر قادر ہے۔ اے میرے رب! میں تجھ سے آج کے دن کی بھلائی اور اس کے بعد کی بھلائی مانگتا ہوں، اور آج کے دن کے شر اور اس کے بعد کے شر سے تیری پناہ مانگتا ہوں۔ اے میرے رب! میں سستی اور بری بڑھاپے سے تیری پناہ مانگتا ہوں، اور آگ کے عذاب اور قبر کے عذاب سے تیری پناہ مانگتا ہوں۔",
    authenticity: "sahih",
    whenEn: "Morning",
    whenUr: "صبح کے وقت",
    aliases: ["subah", "صبح", "asbahna"],
    source: "Tirmidhi 3390",
  },
  {
    id: "morning-bika",
    categories: ["morning", "fajr"],
    title: "By You we enter the morning",
    titleUr: "تیری ہی مدد سے صبح ہوئی",
    arabic:
      "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
    transliteration:
      "Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu, wa ilaykan-nushur",
    meaning:
      "O Allah, by You we enter the morning, by You we enter the evening, by You we live, by You we die, and to You is the resurrection.",
    meaningUr:
      "اے اللہ! تیری ہی مدد سے ہم نے صبح کی، تیری ہی مدد سے شام کرتے ہیں، تیرے ہی حکم سے ہم زندہ رہتے ہیں اور مرتے ہیں، اور تیری ہی طرف دوبارہ اٹھ کر جانا ہے۔",
    authenticity: "sahih",
    whenEn: "Morning",
    whenUr: "صبح کے وقت",
    aliases: ["subah"],
    source: "Abu Dawud 5068",
  },
  {
    id: "juwairiyah-tasbih",
    categories: ["morning", "evening", "fajr", "namaz"],
    title: "Tasbih of Juwayriyah",
    titleUr: "تسبیحِ جویریہ رضی اللہ عنہا",
    arabic:
      "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
    transliteration:
      "SubhanAllahi wa bihamdihi, ‘adada khalqihi, wa rida nafsihi, wa zinata ‘arshihi, wa midada kalimatihi",
    meaning:
      "Glory and praise be to Allah — equal to the number of His creation, as much as pleases Him, equal to the weight of His Throne, and as much as the ink of His words.",
    meaningUr:
      "اللہ پاک ہے اور اسی کی حمد ہے، اس کی مخلوق کی تعداد کے برابر، اس کی رضا کے مطابق، اس کے عرش کے وزن کے برابر، اور اس کے کلمات کی سیاہی کے برابر۔",
    authenticity: "sahih",
    whenEn: "Morning or evening",
    whenUr: "صبح یا شام",
    aliases: ["juwayriyah", "تسبیح"],
    times: 3,
    source: "Muslim 2726a",
  },
  {
    id: "sayyid-istighfar",
    categories: ["morning", "evening", "forgiveness", "fajr", "daily", "namaz"],
    title: "Sayyid al-Istighfar",
    titleUr: "سید الاستغفار",
    arabic:
      "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    transliteration:
      "Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana ‘abduka, wa ana ‘ala ‘ahdika wa wa‘dika mastata‘tu, a‘udhu bika min sharri ma sana‘tu, abu’u laka bini‘matika ‘alayya, wa abu’u laka bidhanbi, faghfir li, fa innahu la yaghfirudh-dhunuba illa Anta",
    meaning:
      "O Allah, You are my Lord. There is no god but You. You created me and I am Your servant. I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.",
    meaningUr:
      "اے اللہ! تو ہی میرا رب ہے، تیرے سوا کوئی معبودِ برحق نہیں۔ تو نے مجھے پیدا کیا اور میں تیرا بندہ ہوں۔ میں اپنی استطاعت کے مطابق تیرے عہد اور وعدے پر قائم ہوں۔ میں اپنے کیے کے شر سے تیری پناہ مانگتا ہوں۔ میں اپنے اوپر تیری نعمتوں کا اقرار کرتا ہوں اور اپنے گناہ کا بھی اعتراف کرتا ہوں۔ پس مجھے بخش دے، کیونکہ تیرے سوا کوئی گناہوں کو نہیں بخشتا۔",
    authenticity: "sahih",
    whenEn: "Morning or evening",
    whenUr: "صبح یا شام",
    aliases: ["istighfar", "استغفار", "gunah", "مغفرت"],
    source: "Sahih al-Bukhari 6306",
  },
  {
    id: "ayat-kursi-ref",
    categories: [
      "morning",
      "evening",
      "quran",
      "protection",
      "sleep",
      "namaz",
      "fajr",
      "daily",
    ],
    title: "Ayat al-Kursi",
    titleUr: "آیت الکرسی",
    arabic:
      "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ، لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ، لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ، مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ، يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ، وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ، وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ، وَلَا يَئُودُهُ حِفْظُهُمَا، وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    transliteration:
      "Allahu la ilaha illa Huwa, Al-Hayyul-Qayyum. La ta’khudhuhu sinatun wa la nawm. Lahu ma fis-samawati wa ma fil-ard. Man dhalladhi yashfa‘u ‘indahu illa bi-idhnih. Ya‘lamu ma bayna aydihim wa ma khalfahum, wa la yuhituna bi-shay’in min ‘ilmihi illa bima sha’. Wasi‘a kursiyyuhus-samawati wal-ard, wa la ya’uduhu hifzuhuma, wa Huwal-‘Aliyyul-‘Azim",
    meaning:
      "Allah — there is no god but He, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what is behind them, and they encompass nothing of His knowledge except what He wills. His Kursi extends over the heavens and the earth, and their preservation does not tire Him. And He is the Most High, the Magnificent.",
    meaningUr:
      "اللہ، اس کے سوا کوئی معبودِ برحق نہیں۔ وہ ہمیشہ زندہ ہے، سب کو قائم رکھنے والا ہے۔ اسے نہ اونگھ آتی ہے نہ نیند۔ آسمانوں اور زمین میں جو کچھ ہے سب اسی کا ہے۔ کون ہے جو اس کی اجازت کے بغیر اس کے ہاں سفارش کر سکے؟ وہ جانتا ہے جو ان کے سامنے ہے اور جو ان کے پیچھے ہے۔ اور لوگ اس کے علم میں سے کسی چیز کا احاطہ نہیں کر سکتے، سوائے اس کے جو وہ چاہے۔ اس کی کرسی آسمانوں اور زمین کو گھیرے ہوئے ہے، اور ان دونوں کی حفاظت اسے تھکاتی نہیں۔ اور وہ سب سے بلند، عظمت والا ہے۔",
    authenticity: "quran",
    whenEn: "Morning, evening, or for protection",
    whenUr: "صبح، شام یا حفاظت کے لیے",
    aliases: ["kursi", "آیت الکرسی", "protection", "حفاظت"],
    source: "Al-Baqarah 2:255",
  },

  // ── Evening ──────────────────────────────────────────────────────────────
  {
    id: "evening-open",
    categories: ["evening", "protection"],
    title: "Evening remembrance",
    titleUr: "شام کا جامع ذکر",
    arabic:
      "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
    transliteration:
      "Amsayna wa amsal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu, wa Huwa ‘ala kulli shay’in Qadir. Rabbi as’aluka khayra ma fi hadhihil-laylah wa khayra ma ba’daha, wa a‘udhu bika min sharri ma fi hadhihil-laylah wa sharri ma ba’daha. Rabbi a‘udhu bika minal-kasali wa su’il-kibar, Rabbi a‘udhu bika min ‘adhabin fin-nar wa ‘adhabin fil-qabr",
    meaning:
      "We have entered the evening and the dominion belongs to Allah, and all praise is for Allah. There is no god but Allah alone, with no partner; His is the dominion and His is the praise, and He is over all things capable. My Lord, I ask You for the good of this night and what comes after it, and I seek refuge in You from the evil of this night and what comes after it. My Lord, I seek refuge in You from laziness and the evil of old age, and from punishment in the Fire and punishment in the grave.",
    meaningUr:
      "ہم نے شام کی اور ساری بادشاہی اللہ ہی کی ہے، اور تمام تعریف اللہ کے لیے ہے۔ اللہ کے سوا کوئی معبودِ برحق نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں۔ اسی کی بادشاہی ہے اور اسی کے لیے تمام تعریف ہے، اور وہ ہر چیز پر قادر ہے۔ اے میرے رب! میں تجھ سے اس رات کی بھلائی اور اس کے بعد کی بھلائی مانگتا ہوں، اور اس رات کے شر اور اس کے بعد کے شر سے تیری پناہ مانگتا ہوں۔ اے میرے رب! میں سستی اور بری بڑھاپے سے تیری پناہ مانگتا ہوں، اور آگ کے عذاب اور قبر کے عذاب سے تیری پناہ مانگتا ہوں۔",
    authenticity: "sahih",
    whenEn: "Evening",
    whenUr: "شام کے وقت",
    aliases: ["sham", "شام", "amsayna"],
    source: "Tirmidhi 3390 (evening wording)",
  },
  {
    id: "evening-bika",
    categories: ["evening"],
    title: "By You we enter the evening",
    titleUr: "تیری ہی مدد سے شام ہوئی",
    arabic:
      "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
    transliteration:
      "Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykal-masir",
    meaning:
      "O Allah, by You we enter the evening, by You we enter the morning, by You we live, by You we die, and to You is the return.",
    meaningUr:
      "اے اللہ! تیری ہی مدد سے ہم نے شام کی، تیری ہی مدد سے صبح کرتے ہیں، تیرے ہی حکم سے ہم زندہ رہتے اور مرتے ہیں، اور تیری ہی طرف لوٹنا ہے۔",
    authenticity: "sahih",
    whenEn: "Evening",
    whenUr: "شام کے وقت",
    aliases: ["sham"],
    source: "Abu Dawud 5068 (evening wording)",
  },

  // ── After namaz ──────────────────────────────────────────────────────────
  {
    id: "namaz-istighfar-three",
    categories: ["namaz", "forgiveness", "fajr"],
    title: "Istighfar after salah",
    titleUr: "نماز کے بعد استغفار",
    arabic: "أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ",
    transliteration: "Astaghfirullah, Astaghfirullah, Astaghfirullah",
    meaning: "I seek Allah’s forgiveness (three times).",
    meaningUr: "میں اللہ سے بخشش مانگتا ہوں۔ ×۳",
    authenticity: "sahih",
    whenEn: "After finishing the prescribed salah",
    whenUr: "فرض نماز کے سلام کے بعد",
    aliases: ["astaghfirullah"],
    times: 3,
    source: "Sahih Muslim 591",
    note: "Then recite the next du‘a (Antas-Salam).",
    noteUr: "پھر اگلی دعا (أنت السلام) پڑھیں۔",
  },
  {
    id: "namaz-antas-salam",
    categories: ["namaz", "fajr"],
    title: "You are Peace",
    titleUr: "سلامتی کی دعا",
    arabic:
      "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    transliteration:
      "Allahumma Antas-Salamu wa minkas-salam, tabarakta ya Dhal-Jalali wal-Ikram",
    meaning:
      "O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honour.",
    meaningUr:
      "اے اللہ! تو ہی سلامتی والا ہے اور سلامتی تیری ہی طرف سے ہے۔ تو بڑی برکت والا ہے، اے جلال اور عزت والے!",
    authenticity: "sahih",
    whenEn: "After finishing the prescribed salah",
    whenUr: "فرض نماز کے سلام کے بعد",
    aliases: ["salam"],
    source: "Sahih Muslim 591",
  },
  {
    id: "namaz-tasbih-33-33-33",
    categories: ["namaz", "fajr"],
    title: "Post-salah 33 / 33 / 33",
    titleUr: "نماز کے بعد سو اذکار",
    arabic: "سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ",
    transliteration: "SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (33)",
    meaning:
      "Glory be to Allah, praise be to Allah, Allah is the Greatest — then complete one hundred with the tahlil below, once.",
    meaningUr:
      "سبحان اللہ ۳۳، الحمد للہ ۳۳، اللہ اکبر ۳۳ — پھر نیچے والی تہلیل ایک بار پڑھ کر سو مکمل کریں۔",
    authenticity: "sahih",
    whenEn: "After the prescribed salah",
    whenUr: "فرض نماز کے بعد",
    aliases: ["tasbih", "تسبیح"],
    note: "Authentic variant: 33 + 33 + 33, then tahlil once. The 33/33/34 form is also authentic (see next).",
    noteUr:
      "صحیح روایت: ۳۳ + ۳۳ + ۳۳، پھر تہلیل ایک بار۔ ۳۳/۳۳/۳۴ والی روایت بھی صحیح ہے (اگلا کارڈ)۔",
    source: "Sahih Muslim 597a",
  },
  {
    id: "tahlil-wahdahu",
    categories: ["namaz", "daily", "fajr", "tahajjud"],
    title: "Tahlil",
    titleUr: "کلمۂ توحید کا ذکر",
    arabic:
      "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration:
      "La ilaha illallahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu, wa Huwa ‘ala kulli shay’in Qadir",
    meaning:
      "There is no true god but Allah alone, with no partner. His is the dominion and His is all praise, and He has full power over everything.",
    meaningUr:
      "اللہ کے سوا کوئی معبودِ برحق نہیں۔ وہ اکیلا ہے، اس کا کوئی شریک نہیں۔ اسی کی بادشاہی ہے اور اسی کے لیے تمام تعریف ہے، اور وہ ہر چیز پر پوری قدرت رکھتا ہے۔",
    authenticity: "sahih",
    whenEn: "After salah (once to complete 100), or 100 times daily",
    whenUr: "فرض نماز کے بعد (ایک بار سو مکمل کرنے کے لیے)، یا روزانہ سو بار",
    aliases: ["tahlil", "تہلیل"],
    times: 100,
    source: "Sahih al-Bukhari 6403; Sahih Muslim 597a",
    note: "After prayer with 33/33/33: recite once. Daily Bukhari narration: often 100 times. The full form must include wa Huwa ‘ala kulli shay’in Qadir.",
    noteUr:
      "نماز کے بعد ۳۳/۳۳/۳۳ کے ساتھ: ایک بار۔ روزانہ بخاری کی روایت: اکثر سو بار۔ مکمل شکل میں «وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ» ضرور شامل ہو۔",
  },
  {
    id: "tasbih-fatima",
    categories: ["sleep", "namaz", "fajr"],
    title: "Tasbih Fatima",
    titleUr: "تسبیح فاطمہ / نماز کے بعد کی تسبیح",
    arabic: "سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ",
    transliteration: "SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (34)",
    meaning:
      "Glory be to Allah 33 times, praise be to Allah 33 times, Allah is the Greatest 34 times.",
    meaningUr: "سبحان اللہ ۳۳، الحمد للہ ۳۳، اللہ اکبر ۳۴۔",
    authenticity: "sahih",
    whenEn: "Before sleep, or after the prescribed salah",
    whenUr: "سونے سے پہلے، یا فرض نماز کے بعد",
    aliases: ["sona", "نیند", "fatima", "tasbih", "تسبیح"],
    times: 100,
    source: "Sahih al-Bukhari 5362 (sleep); Sahih Muslim 596a (after salah)",
    note: "One canonical dhikr; both contexts are authentic. The 33/33/33 + tahlil form is a separate authentic variant.",
    noteUr:
      "ایک ہی ذکر؛ دونوں مواقع ثابت ہیں۔ ۳۳/۳۳/۳۳ + تہلیل الگ صحیح روایت ہے۔",
  },
  {
    id: "sleep-bismika",
    categories: ["sleep", "protection"],
    title: "In Your name I die and live",
    titleUr: "سونے کی دعا",
    arabic: "اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا",
    transliteration: "Allahumma bismika amutu wa ahya",
    meaning: "O Allah, in Your name I die and I live.",
    meaningUr: "اے اللہ! تیرے ہی نام سے میں مرتا ہوں اور جیتا ہوں۔",
    authenticity: "sahih",
    whenEn: "When lying down to sleep",
    whenUr: "سونے کے لیے لیٹتے وقت",
    aliases: ["sona", "نیند", "sleep"],
    source: "Sahih al-Bukhari 6314",
  },
  {
    id: "tahajjud-a-inni",
    categories: ["namaz", "tahajjud", "daily", "fajr"],
    title: "Help in dhikr, thanks, and worship",
    titleUr: "ذکر، شکر اور اچھی عبادت کی دعا",
    arabic:
      "اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    transliteration:
      "Allahumma a‘inni ‘ala dhikrika, wa shukrika, wa husni ‘ibadatik",
    meaning:
      "O Allah, help me to remember You, thank You, and worship You well.",
    meaningUr:
      "اے اللہ! اپنی یاد، اپنا شکر ادا کرنے اور بہترین طریقے سے اپنی عبادت کرنے میں میری مدد فرما۔",
    authenticity: "sahih",
    whenEn: "After the prescribed salah, or anytime",
    whenUr: "فرض نماز کے بعد، یا کسی بھی وقت",
    aliases: ["dhikr", "ذکر", "ibadah", "عبادت"],
    source: "Sunan Abi Dawud 1522",
  },
  {
    id: "namaz-refuge-trials",
    categories: ["namaz", "protection", "tahajjud"],
    title: "Refuge from four trials",
    titleUr: "جہنم، قبر، زندگی و موت اور دجال کے فتنے سے پناہ",
    arabic:
      "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
    transliteration:
      "Allahumma inni a‘udhu bika min ‘adhabi Jahannam, wa min ‘adhabil-qabr, wa min fitnatil-mahya wal-mamat, wa min sharri fitnatil-Masihid-Dajjal",
    meaning:
      "O Allah, I seek refuge in You from the punishment of Hell, the punishment of the grave, the trials of life and death, and the evil trial of the False Messiah.",
    meaningUr:
      "اے اللہ! میں جہنم کے عذاب، قبر کے عذاب، زندگی اور موت کے فتنے، اور مسیح دجال کے فتنے کے شر سے تیری پناہ مانگتا ہوں۔",
    authenticity: "sahih",
    whenEn: "After the final tashahhud, before salam",
    whenUr: "آخری تشہد کے بعد، سلام سے پہلے",
    aliases: ["qabr", "قبر", "dajjal", "دجال", "jahannam", "جہنم"],
    source: "Sahih Muslim 588b",
  },
  {
    id: "dua-ghfir-warham-five",
    categories: ["namaz", "forgiveness", "rizq", "tahajjud"],
    title: "Between the two prostrations",
    titleUr: "دو سجدوں کے درمیان دعا",
    arabic:
      "اللَّهُمَّ اغْفِرْ لِي، وَارْحَمْنِي، وَاهْدِنِي، وَعَافِنِي، وَارْزُقْنِي",
    transliteration:
      "Allahummaghfir li, warhamni, wahdini, wa ‘afini, warzuqni",
    meaning:
      "O Allah, forgive me, have mercy on me, guide me, grant me wellness, and provide for me.",
    meaningUr:
      "اے اللہ! مجھے بخش دے، مجھ پر رحم فرما، مجھے ہدایت دے، مجھے عافیت عطا فرما، اور مجھے رزق عطا فرما۔",
    authenticity: "sahih",
    whenEn: "Between the two prostrations",
    whenUr: "دو سجدوں کے درمیان",
    aliases: ["rizq", "رزق", "afiyah", "عافیت", "sujood", "سجدہ"],
    source: "Sunan Abi Dawud 850",
  },
  {
    id: "namaz-qunoot",
    categories: ["tahajjud"],
    title: "Du‘a al-Qunut (Witr)",
    titleUr: "دعائے قنوت",
    arabic:
      "اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ، وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ، وَنُثْنِي عَلَيْكَ الْخَيْرَ، وَنَشْكُرُكَ وَلَا نَكْفُرُكَ، وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ. اللَّهُمَّ إِيَّاكَ نَعْبُدُ، وَلَكَ نُصَلِّي وَنَسْجُدُ، وَإِلَيْكَ نَسْعَى وَنَحْفِدُ، وَنَرْجُو رَحْمَتَكَ، وَنَخْشَى عَذَابَكَ، إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ",
    transliteration:
      "Allahumma inna nasta‘inuka wa nastaghfiruka, wa nu’minu bika wa natawakkalu ‘alayka, wa nuthni ‘alaykal-khayr, wa nashkuruka wa la nakfuruka, wa nakhla‘u wa natruku man yafjuruk. Allahumma iyyaka na‘budu, wa laka nusalli wa nasjudu, wa ilayka nas‘a wa nahfidu, wa narju rahmataka, wa nakhsha ‘adhabaka, inna ‘adhabaka bil-kuffari mulhiq",
    meaning:
      "O Allah, we seek Your help and Your forgiveness; we believe in You and rely on You; we praise You with the best praise; we thank You and do not deny You; we leave whoever disobeys You. You alone we worship; to You we pray and prostrate; toward You we strive; we hope for Your mercy and fear Your punishment — indeed Your punishment overtakes the disbelievers.",
    meaningUr:
      "اے اللہ! ہم تجھ ہی سے مدد مانگتے ہیں، تجھ سے بخشش چاہتے ہیں، تجھ پر ایمان رکھتے اور تجھ ہی پر بھروسا کرتے ہیں۔ ہم تیری بہترین تعریف کرتے ہیں، تیرا شکر کرتے ہیں اور ناشکری نہیں کرتے، اور جو تیری نافرمانی کرے اس سے الگ ہوتے ہیں۔ اے اللہ! ہم تیری ہی عبادت کرتے ہیں، تیرے ہی لیے نماز پڑھتے اور سجدہ کرتے ہیں، تیری طرف دوڑتے اور حاضری دیتے ہیں، تیری رحمت کے امیدوار ہیں اور تیرے عذاب سے ڈرتے ہیں۔ بے شک تیرا عذاب کافروں کو پہنچنے والا ہے۔",
    authenticity: "athar",
    whenEn: "In Witr",
    whenUr: "وتر میں",
    aliases: ["qunoot", "قنوت", "witr", "وتر"],
    note: "Companion-era / Hanafi Qunut wording; transmitted with variants. Not labelled as Bukhari or Muslim.",
    noteUr:
      "صحابہ کے دور / حنفی قنوت کا معروف الفاظ؛ الفاظ میں روایت فرق ہو سکتا ہے۔ بخاری یا مسلم نہیں۔",
  },

  // ── Tahajjud ─────────────────────────────────────────────────────────────
  {
    id: "tahajjud-open",
    categories: ["tahajjud"],
    title: "Opening of tahajjud",
    titleUr: "تہجد کی ابتدائی دعا",
    arabic:
      "اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ لَكَ مُلْكُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ، وَلَكَ الْحَمْدُ أَنْتَ الْحَقُّ وَوَعْدُكَ الْحَقُّ، وَلِقَاؤُكَ حَقٌّ وَقَوْلُكَ حَقٌّ، وَالْجَنَّةُ حَقٌّ وَالنَّارُ حَقٌّ، وَالنَّبِيُّونَ حَقٌّ وَمُحَمَّدٌ حَقٌّ وَالسَّاعَةُ حَقٌّ، اللَّهُمَّ لَكَ أَسْلَمْتُ وَبِكَ آمَنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَإِلَيْكَ أَنَبْتُ وَبِكَ خَاصَمْتُ وَإِلَيْكَ حَاكَمْتُ، فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ، أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ، لَا إِلَٰهَ إِلَّا أَنْتَ",
    transliteration:
      "Allahumma lakal-hamd, Anta qayyimus-samawati wal-ardi wa man fihinna. Wa lakal-hamd, laka mulkus-samawati wal-ardi wa man fihinna. Wa lakal-hamd, Anta nurus-samawati wal-ard. Wa lakal-hamd, Antal-Haqq, wa wa‘dukal-haqq, wa liqa’uka haqq, wa qawluka haqq, wal-jannatu haqq, wan-naru haqq, wan-nabiyyuna haqq, wa Muhammadun haqq, was-sa‘atu haqq. Allahumma laka aslamtu, wa bika amantu, wa ‘alayka tawakkaltu, wa ilayka anabtu, wa bika khasamtu, wa ilayka hakamtu, faghfir li ma qaddamtu wa ma akhkhartu, wa ma asrartu wa ma a‘lantu. Antal-Muqaddimu wa Antal-Mu’akhkhir, la ilaha illa Anta",
    meaning:
      "O Allah, praise is Yours. You are the Sustainer of the heavens and the earth and whoever is in them. Praise is Yours; Yours is the dominion of the heavens and the earth and whoever is in them. Praise is Yours; You are the Light of the heavens and the earth. Praise is Yours; You are the Truth, Your promise is true, meeting You is true, Your word is true, Paradise is true, the Fire is true, the prophets are true, Muhammad is true, and the Hour is true. O Allah, I submit to You, I believe in You, I rely on You, I turn to You, I contend by You, and I refer judgment to You, so forgive me what I have sent ahead and what I have delayed, what I have concealed and what I have made known. You are the One who brings forward and the One who delays. There is no god but You.",
    meaningUr:
      "اے اللہ! تمام تعریف تیرے لیے ہے۔ تو آسمانوں، زمین اور جو کچھ ان میں ہے سب کا قائم رکھنے والا ہے۔ تعریف تیرے لیے ہے؛ آسمانوں، زمین اور جو کچھ ان میں ہے سب کی بادشاہی تیری ہے۔ تعریف تیرے لیے ہے؛ تو آسمانوں اور زمین کا نور ہے۔ تعریف تیرے لیے ہے؛ تو حق ہے، تیرا وعدہ حق ہے، تجھ سے ملنا حق ہے، تیرا فرمان حق ہے، جنت حق ہے، آگ حق ہے، انبیاء حق ہیں، محمد ﷺ حق ہیں، اور قیامت حق ہے۔ اے اللہ! میں نے تیرے آگے سر جھکا دیا، تجھ پر ایمان لایا، تجھ ہی پر بھروسا کیا، تیری طرف رجوع کیا، تیری مدد سے جھگڑا کیا اور فیصلہ تیری طرف پھیر دیا۔ پس جو میں نے پہلے کیا اور جو پیچھے چھوڑا، جو چھپایا اور جو ظاہر کیا، سب بخش دے۔ تو ہی آگے کرنے والا ہے اور تو ہی پیچھے کرنے والا ہے۔ تیرے سوا کوئی معبودِ برحق نہیں۔",
    authenticity: "sahih",
    whenEn: "When starting tahajjud",
    whenUr: "تہجد شروع کرتے وقت",
    aliases: ["tahajjud", "تہجد", "night"],
    source: "Sahih al-Bukhari 1120",
  },
  {
    id: "tahajjud-muqallib",
    categories: ["tahajjud", "protection", "namaz", "fajr"],
    title: "Firmness upon the religion",
    titleUr: "دین پر ثابت قدمی کی دعا",
    arabic: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ",
    transliteration: "Ya Muqallibal-qulub, thabbit qalbi ‘ala dinik",
    meaning: "O Turner of hearts, make my heart firm upon Your religion.",
    meaningUr: "اے دلوں کو پھیرنے والے! میرے دل کو اپنے دین پر ثابت قدم رکھ۔",
    authenticity: "sahih",
    whenEn: "Tahajjud, or anytime",
    whenUr: "تہجد میں یا کسی بھی وقت",
    aliases: ["qalb", "دل", "heart"],
    source: "Jami‘ at-Tirmidhi 2140",
  },
  {
    id: "daily-musarrif-qulub",
    categories: ["daily", "tahajjud", "namaz", "fajr", "protection"],
    title: "Turn our hearts to Your obedience",
    titleUr: "دلوں کو اطاعت کی طرف پھیرنے کی دعا",
    arabic:
      "اللَّهُمَّ مُصَرِّفَ الْقُلُوبِ صَرِّفْ قُلُوبَنَا عَلَىٰ طَاعَتِكَ",
    transliteration: "Allahumma musarrifal-qulub, sarrif qulubana ‘ala ta‘atik",
    meaning: "O Allah, Turner of hearts, turn our hearts to Your obedience.",
    meaningUr:
      "اے اللہ! دلوں کو پھیرنے والے! ہمارے دلوں کو اپنی اطاعت کی طرف پھیر دے۔",
    authenticity: "sahih",
    whenEn: "Anytime; after salah or in tahajjud",
    whenUr: "کسی بھی وقت؛ نماز کے بعد یا تہجد میں",
    aliases: ["qalb", "دل", "heart", "taah"],
    source: "Sahih Muslim 2654",
  },

  // ── Daily / anytime ──────────────────────────────────────────────────────
  {
    id: "daily-subhan-bihamd",
    categories: ["daily", "namaz", "fajr"],
    title: "Glory and praise",
    titleUr: "سبحان اللہ وبحمدہ",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdihi",
    meaning: "Glory be to Allah, and praise be to Him.",
    meaningUr: "اللہ پاک ہے اور اسی کی حمد ہے۔",
    authenticity: "sahih",
    whenEn: "Daily",
    whenUr: "روزانہ",
    aliases: ["subhan", "bihamdihi"],
    times: 100,
    source: "Sahih al-Bukhari 6405",
  },
  {
    id: "daily-istighfar",
    categories: [
      "daily",
      "evening",
      "forgiveness",
      "tahajjud",
      "namaz",
      "fajr",
    ],
    title: "Istighfar and tawbah",
    titleUr: "استغفار اور توبہ",
    arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullaha wa atubu ilayh",
    meaning: "I seek Allah’s forgiveness and I turn to Him in repentance.",
    meaningUr: "میں اللہ سے بخشش مانگتا ہوں اور اسی کی طرف توبہ کرتا ہوں۔",
    authenticity: "sahih",
    whenEn: "Daily; often in the evening",
    whenUr: "روزانہ؛ اکثر شام",
    aliases: ["astaghfirullah", "توبہ"],
    times: 100,
    source: "Sahih Muslim 2702",
  },
  {
    id: "daily-istighfar-hayy",
    categories: ["daily", "forgiveness", "namaz", "fajr"],
    title: "Great istighfar",
    titleUr: "عظیم استغفار",
    arabic:
      "أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ",
    transliteration:
      "Astaghfirullahalladhi la ilaha illa Huwa, Al-Hayyul-Qayyum, wa atubu ilayh",
    meaning:
      "I seek forgiveness from Allah — besides whom there is no god — the Ever-Living, the Sustainer, and I turn to Him.",
    meaningUr:
      "میں اس اللہ سے بخشش مانگتا ہوں جس کے سوا کوئی معبودِ برحق نہیں، جو ہمیشہ زندہ اور سب کو قائم رکھنے والا ہے، اور میں اسی کی طرف توبہ کرتا ہوں۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["istighfar", "hayy", "qayyum"],
    source: "Sunan Abi Dawud 1517",
  },
  {
    id: "daily-hawqalah",
    categories: ["daily", "protection", "namaz", "fajr", "tahajjud"],
    title: "Hawqalah",
    titleUr: "حوقلہ",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    transliteration: "La hawla wa la quwwata illa billah",
    meaning: "There is no might nor power except with Allah.",
    meaningUr:
      "اللہ کی مدد کے بغیر نہ برائی سے بچنے کی طاقت ہے اور نہ نیکی کرنے کی قوت۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["hawqalah", "حول"],
    source: "Sahih al-Bukhari; Sahih Muslim",
    note: "Short sense: no strength and no power except with Allah’s help.",
    noteUr: "مختصر مطلب: کوئی طاقت اور قوت نہیں مگر اللہ کی مدد سے۔",
  },
  {
    id: "daily-subhan-azeem",
    categories: ["daily", "namaz", "fajr", "tahajjud"],
    title: "Two beloved phrases",
    titleUr: "دو محبوب کلمات",
    arabic: "سُبْحَانَ اللَّهِ الْعَظِيمِ، سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahil-‘Azim, SubhanAllahi wa bihamdihi",
    meaning:
      "Glory be to Allah the Magnificent. Glory be to Allah, and praise be to Him.",
    meaningUr: "عظمت والے اللہ کی پاکی ہے۔ اللہ پاک ہے اور اسی کی حمد ہے۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["azeem", "عظیم", "bihamdihi"],
    source: "Sahih al-Bukhari 6406",
    note: "Hadith order: al-‘Azim first, then wa bihamdihi.",
    noteUr: "حدیث کا ترتیب: پہلے العظیم، پھر وبحمدہ۔",
  },
  {
    id: "daily-durood-ibrahim",
    categories: ["daily", "namaz"],
    title: "Durood Ibrahim",
    titleUr: "درودِ ابراہیمی",
    arabic:
      "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    transliteration:
      "Allahumma salli ‘ala Muhammadin wa ‘ala ali Muhammadin kama sallayta ‘ala Ibrahima wa ‘ala ali Ibrahima innaka Hamidun Majid. Allahumma barik ‘ala Muhammadin wa ‘ala ali Muhammadin kama barakta ‘ala Ibrahima wa ‘ala ali Ibrahima innaka Hamidun Majid",
    meaning:
      "O Allah, send prayers upon Muhammad and the family of Muhammad, as You sent prayers upon Ibrahim and the family of Ibrahim. Indeed You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim. Indeed You are Praiseworthy, Glorious.",
    meaningUr:
      "اے اللہ! محمد ﷺ اور آلِ محمد پر رحمت نازل فرما، جیسے تو نے ابراہیم علیہ السلام اور آلِ ابراہیم پر رحمت نازل فرمائی۔ بے شک تو تعریف کے لائق، بزرگی والا ہے۔ اے اللہ! محمد ﷺ اور آلِ محمد پر برکت نازل فرما، جیسے تو نے ابراہیم علیہ السلام اور آلِ ابراہیم پر برکت نازل فرمائی۔ بے شک تو تعریف کے لائق، بزرگی والا ہے۔",
    authenticity: "sahih",
    whenEn: "Anytime; often after tashahhud",
    whenUr: "کسی بھی وقت؛ اکثر تشہد کے بعد",
    aliases: ["durood", "درود", "ibrahim"],
    source: "Sahih al-Bukhari 6357",
  },
  {
    id: "daily-durood-short",
    categories: ["daily", "namaz", "fajr", "tahajjud"],
    title: "Short salawat",
    titleUr: "مختصر درود",
    arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ",
    transliteration:
      "Allahumma salli wa sallim wa barik ‘ala Nabiyyina Muhammad",
    meaning:
      "O Allah, send prayers, peace, and blessings upon our Prophet Muhammad.",
    meaningUr: "اے اللہ! ہمارے نبی محمد ﷺ پر رحمت، سلامتی اور برکت نازل فرما۔",
    authenticity: "general",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    countNoteUr: "کوئی مخصوص تعداد ثابت نہیں",
    aliases: ["durood", "درود"],
    note: "Permissible general wording — not the specific Bukhari Durood Ibrahim formula.",
    noteUr: "عام جائز الفاظ — بخاری کا درودِ ابراہیمی نہیں۔",
  },
  {
    id: "daily-ayat-karima",
    categories: ["daily", "quran", "forgiveness", "tahajjud", "namaz", "fajr"],
    title: "Du‘a of Yunus",
    titleUr: "دعائے یونس علیہ السلام / آیتِ کریمہ",
    arabic:
      "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
    transliteration: "La ilaha illa Anta, Subhanaka, inni kuntu minaz-zalimin",
    meaning:
      "There is no god but You; glory be to You. Indeed, I was among the wrongdoers.",
    meaningUr:
      "تیرے سوا کوئی معبودِ برحق نہیں۔ تو پاک ہے۔ بے شک میں ظالموں میں سے تھا۔",
    authenticity: "quran",
    whenEn: "Anytime, especially in distress",
    whenUr: "کسی بھی وقت، خاص طور پر مشکل میں",
    aliases: ["yunus", "یونس", "ayat karima"],
    source: "Al-Anbiya 21:87",
  },
  {
    id: "daily-four-words",
    categories: ["daily", "namaz", "fajr", "tahajjud"],
    title: "Four tremendous words",
    titleUr: "چار عظیم اذکار",
    arabic:
      "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",
    transliteration:
      "SubhanAllah, wal-hamdulillah, wa la ilaha illallah, wallahu Akbar",
    meaning:
      "Glory be to Allah, praise be to Allah, there is no god but Allah, and Allah is the Greatest.",
    meaningUr:
      "اللہ پاک ہے، تمام تعریف اللہ کے لیے ہے، اللہ کے سوا کوئی معبودِ برحق نہیں، اور اللہ سب سے بڑا ہے۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["kalimat"],
    source: "Sahih Muslim 2695",
  },
  {
    id: "daily-kaffarat-majlis",
    categories: ["daily", "forgiveness"],
    title: "End of a gathering",
    titleUr: "مجلس کے اختتام کی دعا",
    arabic:
      "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
    transliteration:
      "SubhanakAllahumma wa bihamdika, ashhadu an la ilaha illa Anta, astaghfiruka wa atubu ilayk",
    meaning:
      "Glory and praise be to You, O Allah. I bear witness that there is no god but You. I seek Your forgiveness and turn to You.",
    meaningUr:
      "اے اللہ! تو پاک ہے اور تیری ہی حمد ہے۔ میں گواہی دیتا ہوں کہ تیرے سوا کوئی معبودِ برحق نہیں۔ میں تجھ سے بخشش مانگتا ہوں اور تیری طرف توبہ کرتا ہوں۔",
    authenticity: "sahih",
    whenEn: "At the end of a gathering",
    whenUr: "مجلس کے آخر میں",
    aliases: ["majlis", "مجلس"],
    source: "Jami‘ at-Tirmidhi 3433",
  },

  // ── Duas ─────────────────────────────────────────────────────────────────
  {
    id: "dua-rabbana-hasanah",
    categories: ["quran", "rizq", "protection", "namaz", "fajr"],
    title: "Good in both worlds",
    titleUr: "دنیا و آخرت کی بھلائی کی دعا",
    arabic:
      "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    transliteration:
      "Rabbana atina fid-dunya hasanatan, wa fil-akhirati hasanatan, wa qina ‘adhaban-nar",
    meaning:
      "Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.",
    meaningUr:
      "اے ہمارے رب! ہمیں دنیا میں بھلائی عطا فرما، آخرت میں بھی بھلائی عطا فرما، اور ہمیں آگ کے عذاب سے بچا۔",
    authenticity: "quran",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["hasanah", "بھلائی", "nar", "آگ"],
    source: "Al-Baqarah 2:201",
  },
  {
    id: "dua-rabbana-la-tuzigh",
    categories: ["quran", "protection", "tahajjud", "namaz", "fajr"],
    title: "Do not let hearts swerve",
    titleUr: "دلوں کی ثابت قدمی اور رحمت کی دعا",
    arabic:
      "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ",
    transliteration:
      "Rabbana la tuzigh qulubana ba‘da idh hadaytana, wa hab lana min ladunka rahmatan, innaka Antal-Wahhab",
    meaning:
      "Our Lord, do not let our hearts swerve after You have guided us, and grant us mercy from Yourself. Indeed, You are the Bestower.",
    meaningUr:
      "اے ہمارے رب! ہدایت دینے کے بعد ہمارے دلوں کو ٹیڑھا نہ ہونے دے، اور ہمیں اپنے پاس سے رحمت عطا فرما۔ بے شک تو ہی بہت عطا کرنے والا ہے۔",
    authenticity: "quran",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["qalb", "دل"],
    source: "Aal ‘Imran 3:8",
  },
  {
    id: "dua-all-sins",
    categories: ["forgiveness", "namaz", "tahajjud"],
    title: "Forgiveness of all sins",
    titleUr: "تمام گناہوں کی بخشش کی دعا",
    arabic:
      "اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ",
    transliteration:
      "Allahummaghfir li dhanbi kullahu, diqqahu wa jillahu, wa awwalahu wa akhirahu, wa ‘alaniyatahu wa sirrahu",
    meaning:
      "O Allah, forgive me all my sin — the small and the great, the first and the last, the open and the secret.",
    meaningUr:
      "اے اللہ! میرے تمام گناہ بخش دے: چھوٹے اور بڑے، پہلے اور بعد والے، ظاہر اور چھپے ہوئے۔",
    authenticity: "sahih",
    whenEn: "In sujood",
    whenUr: "سجدے میں",
    aliases: ["gunah", "گناہ", "sujood"],
    source: "Sahih Muslim 483",
  },
  {
    id: "dua-aslih",
    categories: ["daily", "tahajjud", "rizq", "namaz", "fajr"],
    title: "Set right my religion, world, and Hereafter",
    titleUr: "دین، دنیا اور آخرت کی اصلاح کی دعا",
    arabic:
      "اللَّهُمَّ أَصْلِحْ لِي دِينِيَ الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِيَ الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ، وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ",
    transliteration:
      "Allahumma aslih li dini alladhi huwa ‘ismatu amri, wa aslih li dunyaya allati fiha ma‘ashi, wa aslih li akhirati allati fiha ma‘adi, waj‘alil-hayata ziyadatan li fi kulli khayr, waj‘alil-mawta rahatan li min kulli sharr",
    meaning:
      "O Allah, set right my religion (the safeguard of my affair), my worldly life in which is my livelihood, and my Hereafter to which is my return; make life an increase for me in every good, and make death a relief for me from every evil.",
    meaningUr:
      "اے اللہ! میرے دین کو درست فرما جو میرے معاملے کی حفاظت ہے، میری دنیا کو درست فرما جس میں میری زندگی اور روزی ہے، میری آخرت کو درست فرما جہاں مجھے لوٹنا ہے، میری زندگی کو ہر بھلائی میں اضافے کا ذریعہ بنا، اور موت کو میرے لیے ہر برائی سے راحت کا ذریعہ بنا۔",
    authenticity: "sahih",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["aslih", "اصلاح"],
    source: "Sahih Muslim 2720",
  },
  {
    id: "dua-afuww",
    categories: ["forgiveness", "namaz", "fajr"],
    title: "Laylat al-Qadr du‘a",
    titleUr: "شبِ قدر کی دعا",
    arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
    transliteration: "Allahumma innaka ‘Afuwwun, tuhibbul-‘afwa, fa‘fu ‘anni",
    meaning: "O Allah, You are Pardoning and love to pardon, so pardon me.",
    meaningUr:
      "اے اللہ! بے شک تو بہت معاف کرنے والا ہے، معافی کو پسند کرتا ہے، پس مجھے معاف فرما۔",
    authenticity: "sahih",
    whenEn: "Especially on Laylat al-Qadr; also anytime",
    whenUr: "خاص طور پر شبِ قدر؛ نیز کسی بھی وقت",
    aliases: ["afuww", "معافی", "qadr", "قدر"],
    source: "Jami‘ at-Tirmidhi 3513",
    note: "Some editions add “Karimun”; this card keeps the shorter transmitted wording.",
    noteUr:
      "کچھ روایتوں میں «کریم» بھی ہے؛ یہاں مختصر ثابت الفاظ رکھے گئے ہیں۔",
  },
  {
    id: "dua-husnal-khatimah",
    categories: ["daily", "namaz", "fajr"],
    title: "A good ending",
    titleUr: "اچھے خاتمے کی دعا",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ حُسْنَ الْخَاتِمَةِ",
    transliteration: "Allahumma inni as’aluka husnal-khatimah",
    meaning: "O Allah, I ask You for a good ending.",
    meaningUr: "اے اللہ! میں تجھ سے اچھا خاتمہ مانگتا ہوں۔",
    authenticity: "general",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    countNoteUr: "کوئی مخصوص تعداد ثابت نہیں",
    aliases: ["khatimah", "خاتمہ", "anjam"],
    note: "Good meaning; not attributed to the Prophet ﷺ without a verified source.",
    noteUr: "معنی اچھا ہے؛ بغیر ثابت حوالہ کے نبی ﷺ کی طرف منسوب نہیں۔",
  },
  {
    id: "dua-tawbah-nasuh",
    categories: ["forgiveness", "namaz", "fajr"],
    title: "Sincere repentance before death",
    titleUr: "موت سے پہلے سچی توبہ کی دعا",
    arabic: "اللَّهُمَّ ارْزُقْنِي تَوْبَةً نَصُوحًا قَبْلَ الْمَوْتِ",
    transliteration: "Allahummarzuqni tawbatan nasuhan qablal-mawt",
    meaning: "O Allah, grant me sincere repentance before death.",
    meaningUr: "اے اللہ! مجھے موت سے پہلے سچی توبہ نصیب فرما۔",
    authenticity: "general",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    countNoteUr: "کوئی مخصوص تعداد ثابت نہیں",
    aliases: ["tawbah", "توبہ"],
    note: "General du‘a — not attributed to the Prophet ﷺ without a verified source.",
    noteUr: "عام دعا — بغیر ثابت حوالہ کے نبی ﷺ کی طرف منسوب نہیں۔",
  },
  {
    id: "dua-rabbighfir-warham",
    categories: ["forgiveness", "quran", "namaz", "fajr"],
    title: "Forgive and have mercy",
    titleUr: "بخشش اور رحمت کی قرآنی دعا",
    arabic: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنْتَ خَيْرُ الرَّاحِمِينَ",
    transliteration: "Rabbighfir warham, wa Anta khayrur-rahimin",
    meaning:
      "My Lord, forgive and have mercy, and You are the best of those who show mercy.",
    meaningUr:
      "میرے رب! مجھے بخش دے اور مجھ پر رحم فرما، اور تو سب رحم کرنے والوں سے بہتر ہے۔",
    authenticity: "quran",
    whenEn: "Anytime",
    whenUr: "کسی بھی وقت",
    aliases: ["rahmah", "رحم"],
    source: "Al-Mu’minun 23:118",
  },
  {
    id: "dua-ilman-nafi-an",
    categories: ["rizq", "daily", "namaz", "fajr"],
    title: "Beneficial knowledge and provision",
    titleUr: "نفع بخش علم، پاکیزہ رزق اور قبول عمل کی دعا",
    arabic:
      "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    transliteration:
      "Allahumma inni as’aluka ‘ilman nafi‘an, wa rizqan tayyiban, wa ‘amalan mutaqabbalan",
    meaning:
      "O Allah, I ask You for beneficial knowledge, good provision, and accepted deeds.",
    meaningUr:
      "اے اللہ! میں تجھ سے نفع دینے والا علم، پاکیزہ رزق، اور قبول ہونے والا عمل مانگتا ہوں۔",
    authenticity: "sahih",
    whenEn: "After Fajr prayer",
    whenUr: "فجر کی نماز کے بعد",
    aliases: ["ilm", "علم", "rizq", "روزی", "رزق"],
    source: "Sunan Ibn Majah 925",
  },
  {
    id: "dua-parents",
    categories: ["parents", "quran", "namaz", "fajr"],
    title: "Du‘a for parents",
    titleUr: "والدین کے لیے دعا",
    arabic: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    transliteration: "Rabbir-hamhuma kama rabbayani saghira",
    meaning:
      "My Lord, have mercy upon them as they raised me when I was small.",
    meaningUr:
      "میرے رب! میرے والدین پر رحم فرما، جیسے انہوں نے بچپن میں مجھے پالا۔",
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
    titleUr: "نمازِ جنازہ کی دعا",
    arabic:
      "اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا، وَصَغِيرِنَا وَكَبِيرِنَا، وَذَكَرِنَا وَأُنْثَانَا، وَشَاهِدِنَا وَغَائِبِنَا، اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِيمَانِ، وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِسْلَامِ، اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تُضِلَّنَا بَعْدَهُ",
    transliteration:
      "Allahummaghfir lihayyina wa mayyitina, wa saghirina wa kabirina, wa dhakarina wa unthana, wa shahidina wa gha’ibina. Allahumma man ahyaytahu minna fa-ahyihi ‘alal-iman, wa man tawaffaytahu minna fa-tawaffahu ‘alal-Islam. Allahumma la tahrimna ajrahu, wa la tudillana ba’dahu",
    meaning:
      "O Allah, forgive our living and our dead, our young and our old, our males and our females, those present and those absent. O Allah, whoever among us You keep alive, keep them alive upon faith, and whoever You take, take them upon Islam. O Allah, do not deprive us of his reward, and do not lead us astray after him.",
    meaningUr:
      "اے اللہ! ہمارے زندہ اور فوت شدہ لوگوں کو بخش دے، ہمارے چھوٹوں اور بڑوں کو، ہمارے مردوں اور عورتوں کو، ہمارے حاضر اور غائب لوگوں کو۔ اے اللہ! ہم میں سے جسے تو زندہ رکھے اسے ایمان پر زندہ رکھ، اور جسے وفات دے اسے اسلام پر وفات دے۔ اے اللہ! ہمیں اس کے اجر سے محروم نہ فرما اور اس کے بعد ہمیں گمراہ نہ کرنا۔",
    authenticity: "sahih",
    whenEn: "In janazah prayer for an adult",
    whenUr: "بالغ کے جنازے میں",
    aliases: ["janazah", "جنازہ", "funeral"],
    source: "Sunan Abi Dawud 3201",
  },
];

export function azkarTitle(
  item: AzkarItem,
  locale: string,
): string | undefined {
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
  const scored = AZKAR.flatMap((item, index) =>
    item.categories.includes(category) ? [{ item, index }] : [],
  );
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

const HOME_BY_PART: Record<DayPart, AzkarCategory> = {
  morning: "morning",
  afternoon: "namaz",
  evening: "evening",
  night: "sleep",
};

/** Late night before Fajr uses tahajjud; janazah stays off the home card. */
export function azkarHomeCategory(part: DayPart, hour: number): AzkarCategory {
  if (part === "night" && hour < 5) return "tahajjud";
  return HOME_BY_PART[part];
}

function dayOfYear(now: Date): number {
  const start = Date.UTC(now.getFullYear(), 0, 0);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor((today - start) / 86_400_000);
}

/** One catalog line for the home header: follows the greeting's day-part, then rotates by hour and calendar day. */
export function azkarHomeQueue(
  now: Date,
  part: DayPart,
  count = 3,
): AzkarItem[] {
  const hour = now.getHours();
  const pool = azkarFor(azkarHomeCategory(part, hour)).filter(
    (item) => !item.categories.includes("janazah") && item.id !== "ayat-kursi-ref",
  );
  if (pool.length === 0) return [AZKAR[0]!];
  const slot = Math.floor((hour * 60 + now.getMinutes()) / 20);
  const start = Math.abs(dayOfYear(now) + slot) % pool.length;
  const take = Math.min(Math.max(1, count), pool.length);
  return Array.from(
    { length: take },
    (_, index) => pool[(start + index) % pool.length]!,
  );
}

export function azkarForHome(now: Date, part: DayPart): AzkarItem {
  return azkarHomeQueue(now, part, 1)[0] ?? AZKAR[0]!;
}

export type AzkarHomeKind = "azkar" | "dua" | "quran";

export function azkarHomeKind(item: AzkarItem): AzkarHomeKind {
  if (item.authenticity === "quran" || item.categories.includes("quran"))
    return "quran";
  if (/اللَّهُمَّ|رَبَّنَا|رَبِّ /.test(item.arabic)) return "dua";
  return "azkar";
}

/** Short, sourced lines for the Today header. Do not invent Jannah claims beyond this report. */
export const HOME_SALAH = {
  ayatAr: "وَأَقِيمُوا الصَّلَاةَ",
  hadithAr: "مَنْ صَلَّى الْبَرْدَيْنِ دَخَلَ الْجَنَّةَ",
} as const;

export function azkarHomeSnippet(item: AzkarItem): {
  arabic: string;
  urdu: string;
} {
  const cells = wordsFor(item.id);
  if (cells && cells.length > 1 && cells.length <= 4) {
    return {
      arabic: cells
        .map((cell) => cell.parts.map((part) => part.ar).join(""))
        .join("\n"),
      urdu: item.meaningUr.replace(/[۔.]\s*$/, ""),
    };
  }
  if (cells?.[0]) {
    return {
      arabic: cells[0].parts.map((part) => part.ar).join(""),
      urdu: item.meaningUr.split(/[۔.]/)[0]?.trim() || item.meaningUr,
    };
  }
  return {
    arabic: item.arabic.split(/[،,]/)[0]?.trim() || item.arabic,
    urdu: item.meaningUr.split(/[۔.]/)[0]?.trim() || item.meaningUr,
  };
}

export function searchAzkar(query: string): AzkarItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return AZKAR;
  return AZKAR.filter((item) => {
    const wordBits =
      wordsFor(item.id)?.flatMap((word) =>
        word.parts.flatMap((part) => [part.ar, part.rom, part.ur]),
      ) ?? [];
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
    return (
      hay.includes(q) ||
      normalizeArabic(item.arabic).includes(normalizeArabic(query))
    );
  });
}

export function duplicateArabicIds(items: AzkarItem[] = AZKAR): string[] {
  const seen = new Map<string, string>();
  const dupes: string[] = [];
  for (const item of items) {
    // Count + title distinguish authentic tasbih variants that share the same Arabic shells.
    const key = `${normalizeArabic(item.arabic)}|${item.times ?? ""}|${item.title ?? ""}|${item.transliteration}`;
    const prior = seen.get(key);
    if (prior) dupes.push(`${prior} == ${item.id}`);
    else seen.set(key, item.id);
  }
  return dupes;
}
