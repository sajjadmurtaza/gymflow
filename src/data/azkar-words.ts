/**
 * Semantic phrase sheets (Arabic · roman · Urdu).
 * Group phrases for natural Pakistani Urdu — not forced one-word cells.
 */

export type AzkarTone = 0 | 1 | 2 | 3 | 4 | 5;

export type AzkarPart = {
  ar: string;
  rom: string;
  ur: string;
  tone: AzkarTone;
};

/** One cream-grid cell = one meaningful phrase. */
export type AzkarWordCell = {
  parts: AzkarPart[];
};

type Phrase = [ar: string, rom: string, ur: string];

function part(ar: string, rom: string, ur: string, tone: AzkarTone): AzkarPart {
  return { ar, rom, ur, tone };
}

/** Build RTL phrase row; tones cycle a restrained palette. */
export function sheet(phrases: Phrase[]): AzkarWordCell[] {
  return phrases.map(([ar, rom, ur], index) => ({
    parts: [part(ar, rom, ur, (index % 6) as AzkarTone)],
  }));
}

export const AZKAR_WORDS: Record<string, AzkarWordCell[]> = {
  "morning-open": sheet([
    ["أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ", "Asbahna wa asbahal-mulku lillah", "ہم نے صبح کی اور بادشاہی اللہ ہی کی ہے"],
    ["وَالْحَمْدُ لِلَّهِ", "wal-hamdu lillah", "اور تمام تعریف اللہ کے لیے ہے"],
    ["لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", "la ilaha illallahu wahdahu la sharika lah", "اللہ کے سوا کوئی معبودِ برحق نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں"],
    ["لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ", "lahul-mulku wa lahul-hamdu", "اسی کی بادشاہی ہے اور اسی کے لیے تمام تعریف ہے"],
    ["وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ", "wa Huwa ala kulli shay’in Qadir", "اور وہ ہر چیز پر قادر ہے"],
    ["رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ", "Rabbi as’aluka khayra ma fi hadhal-yawm wa khayra ma ba’dah", "اے میرے رب! آج کی بھلائی اور اس کے بعد کی بھلائی مانگتا ہوں"],
    ["وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ", "wa a‘udhu bika min sharri ma fi hadhal-yawm wa sharri ma ba’dah", "اور آج کے شر اور اس کے بعد کے شر سے تیری پناہ مانگتا ہوں"],
    ["رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ", "Rabbi a‘udhu bika minal-kasali wa su’il-kibar", "سستی اور بری بڑھاپے سے تیری پناہ مانگتا ہوں"],
    ["رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ", "Rabbi a‘udhu bika min ‘adhabin fin-nar wa ‘adhabin fil-qabr", "آگ اور قبر کے عذاب سے تیری پناہ مانگتا ہوں"],
  ]),

  "morning-bika": sheet([
    ["اللَّهُمَّ بِكَ أَصْبَحْنَا", "Allahumma bika asbahna", "اے اللہ! تیری ہی مدد سے ہم نے صبح کی"],
    ["وَبِكَ أَمْسَيْنَا", "wa bika amsayna", "اور تیری ہی مدد سے شام کرتے ہیں"],
    ["وَبِكَ نَحْيَا وَبِكَ نَمُوتُ", "wa bika nahya wa bika namutu", "تیرے ہی حکم سے زندہ رہتے اور مرتے ہیں"],
    ["وَإِلَيْكَ النُّشُورُ", "wa ilaykan-nushur", "اور تیری ہی طرف دوبارہ اٹھ کر جانا ہے"],
  ]),

  "juwairiyah-tasbih": sheet([
    ["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", "SubhanAllahi wa bihamdihi", "اللہ پاک ہے اور اسی کی حمد ہے"],
    ["عَدَدَ خَلْقِهِ", "adada khalqihi", "اس کی مخلوق کی تعداد کے برابر"],
    ["وَرِضَا نَفْسِهِ", "wa rida nafsihi", "اس کی رضا کے مطابق"],
    ["وَزِنَةَ عَرْشِهِ", "wa zinata arshihi", "اس کے عرش کے وزن کے برابر"],
    ["وَمِدَادَ كَلِمَاتِهِ", "wa midada kalimatihi", "اس کے کلمات کی سیاہی کے برابر"],
  ]),

  "sayyid-istighfar": sheet([
    ["اللَّهُمَّ أَنْتَ رَبِّي", "Allahumma Anta Rabbi", "اے اللہ! تو ہی میرا رب ہے"],
    ["لَا إِلَٰهَ إِلَّا أَنْتَ", "la ilaha illa Anta", "تیرے سوا کوئی معبودِ برحق نہیں"],
    ["خَلَقْتَنِي وَأَنَا عَبْدُكَ", "khalaqtani wa ana abduka", "تو نے مجھے پیدا کیا اور میں تیرا بندہ ہوں"],
    ["وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ", "wa ana ala ahdika wa wadika mastata’tu", "میں اپنی استطاعت کے مطابق تیرے عہد اور وعدے پر قائم ہوں"],
    ["أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ", "a‘udhu bika min sharri ma sana‘tu", "اپنے کیے کے شر سے تیری پناہ مانگتا ہوں"],
    ["أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ", "abu’u laka bini‘matika alayya", "تیری نعمتوں کا اقرار کرتا ہوں"],
    ["وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي", "wa abu’u laka bidhanbi faghfir li", "اور اپنے گناہ کا اعتراف کرتا ہوں، پس مجھے بخش دے"],
    ["فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ", "fa innahu la yaghfirudh-dhunuba illa Anta", "کیونکہ تیرے سوا کوئی گناہوں کو نہیں بخشتا"],
  ]),

  "ayat-kursi-ref": sheet([
    ["اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ", "Allahu la ilaha illa Huwa", "اللہ، اس کے سوا کوئی معبودِ برحق نہیں"],
    ["الْحَيُّ الْقَيُّومُ", "Al-Hayyul-Qayyum", "وہ ہمیشہ زندہ اور قائم رکھنے والا ہے"],
    ["لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ", "la ta’khudhuhu sinatun wa la nawm", "اسے نہ اونگھ آتی ہے نہ نیند"],
    ["لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ", "lahu ma fis-samawati wa ma fil-ard", "آسمانوں اور زمین میں جو کچھ ہے اسی کا ہے"],
    ["مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ", "man dhalladhi yashfa‘u ‘indahu illa bi-idhnih", "کون ہے جو اس کی اجازت کے بغیر اس کے ہاں سفارش کر سکے"],
    ["يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ", "ya‘lamu ma bayna aydihim wa ma khalfahum", "وہ جانتا ہے جو ان کے سامنے ہے اور جو ان کے پیچھے ہے"],
    ["وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ", "wa la yuhituna bi-shay’in min ‘ilmihi illa bima sha’", "اس کے علم میں سے کوئی احاطہ نہیں کر سکتا مگر جتنا وہ چاہے"],
    ["وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ", "wasi‘a kursiyyuhus-samawati wal-ard", "اس کی کرسی آسمانوں اور زمین کو گھیرے ہوئے ہے"],
    ["وَلَا يَئُودُهُ حِفْظُهُمَا", "wa la ya’uduhu hifzuhuma", "اور ان دونوں کی حفاظت اسے تھکاتی نہیں"],
    ["وَهُوَ الْعَلِيُّ الْعَظِيمُ", "wa Huwal-‘Aliyyul-‘Azim", "اور وہ سب سے بلند، عظمت والا ہے"],
  ]),

  "evening-open": sheet([
    ["أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ", "Amsayna wa amsal-mulku lillah", "ہم نے شام کی اور بادشاہی اللہ ہی کی ہے"],
    ["وَالْحَمْدُ لِلَّهِ", "wal-hamdu lillah", "اور تمام تعریف اللہ کے لیے ہے"],
    ["لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", "la ilaha illallahu wahdahu la sharika lah", "اللہ کے سوا کوئی معبودِ برحق نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں"],
    ["لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ", "lahul-mulku wa lahul-hamdu", "اسی کی بادشاہی ہے اور اسی کے لیے تمام تعریف ہے"],
    ["وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ", "wa Huwa ala kulli shay’in Qadir", "اور وہ ہر چیز پر قادر ہے"],
    ["رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا", "Rabbi as’aluka khayra ma fi hadhihil-laylah wa khayra ma ba’daha", "اے میرے رب! اس رات کی بھلائی اور اس کے بعد کی بھلائی مانگتا ہوں"],
    ["وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا", "wa a‘udhu bika min sharri ma fi hadhihil-laylah wa sharri ma ba’daha", "اور اس رات کے شر اور اس کے بعد کے شر سے تیری پناہ مانگتا ہوں"],
    ["رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ", "Rabbi a‘udhu bika minal-kasali wa su’il-kibar", "سستی اور بری بڑھاپے سے تیری پناہ مانگتا ہوں"],
    ["رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ", "Rabbi a‘udhu bika min ‘adhabin fin-nar wa ‘adhabin fil-qabr", "آگ اور قبر کے عذاب سے تیری پناہ مانگتا ہوں"],
  ]),

  "evening-bika": sheet([
    ["اللَّهُمَّ بِكَ أَمْسَيْنَا", "Allahumma bika amsayna", "اے اللہ! تیری ہی مدد سے ہم نے شام کی"],
    ["وَبِكَ أَصْبَحْنَا", "wa bika asbahna", "اور تیری ہی مدد سے صبح کرتے ہیں"],
    ["وَبِكَ نَحْيَا وَبِكَ نَمُوتُ", "wa bika nahya wa bika namutu", "تیرے ہی حکم سے زندہ رہتے اور مرتے ہیں"],
    ["وَإِلَيْكَ الْمَصِيرُ", "wa ilaykal-masir", "اور تیری ہی طرف لوٹنا ہے"],
  ]),

  "namaz-istighfar-three": sheet([
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اللہ سے بخشش مانگتا ہوں"],
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اللہ سے بخشش مانگتا ہوں"],
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اللہ سے بخشش مانگتا ہوں"],
  ]),

  "namaz-antas-salam": sheet([
    ["اللَّهُمَّ أَنْتَ السَّلَامُ", "Allahumma Antas-Salam", "اے اللہ! تو ہی سلامتی والا ہے"],
    ["وَمِنْكَ السَّلَامُ", "wa minkas-salam", "اور سلامتی تیری ہی طرف سے ہے"],
    ["تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ", "tabarakta ya Dhal-Jalali wal-Ikram", "تو بڑی برکت والا ہے، اے جلال اور عزت والے"],
  ]),

  "namaz-tasbih-33-33-33": sheet([
    ["سُبْحَانَ اللَّهِ", "SubhanAllah", "اللہ ہر نقص سے پاک ہے (۳۳)"],
    ["الْحَمْدُ لِلَّهِ", "Alhamdulillah", "تمام تعریف اللہ ہی کے لیے ہے (۳۳)"],
    ["اللَّهُ أَكْبَرُ", "Allahu Akbar", "اللہ سب سے بڑا ہے (۳۳)"],
  ]),

  "tahlil-wahdahu": sheet([
    ["لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ", "La ilaha illallahu wahdahu", "اللہ کے سوا کوئی معبودِ برحق نہیں، وہ اکیلا ہے"],
    ["لَا شَرِيكَ لَهُ", "la sharika lah", "اس کا کوئی شریک نہیں"],
    ["لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ", "lahul-mulku wa lahul-hamd", "اسی کی بادشاہی ہے اور اسی کے لیے تمام تعریف ہے"],
    ["وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ", "wa Huwa ala kulli shay’in Qadir", "اور وہ ہر چیز پر پوری قدرت رکھتا ہے"],
  ]),

  "tasbih-fatima": sheet([
    ["سُبْحَانَ اللَّهِ", "SubhanAllah", "اللہ ہر نقص سے پاک ہے (۳۳)"],
    ["الْحَمْدُ لِلَّهِ", "Alhamdulillah", "تمام تعریف اللہ ہی کے لیے ہے (۳۳)"],
    ["اللَّهُ أَكْبَرُ", "Allahu Akbar", "اللہ سب سے بڑا ہے (۳۴)"],
  ]),

  "sleep-bismika": sheet([
    ["اللَّهُمَّ بِاسْمِكَ", "Allahumma bismika", "اے اللہ! تیرے ہی نام سے"],
    ["أَمُوتُ وَأَحْيَا", "amutu wa ahya", "میں مرتا ہوں اور جیتا ہوں"],
  ]),

  "namaz-refuge-trials": sheet([
    ["اللَّهُمَّ إِنِّي أَعُوذُ بِكَ", "Allahumma inni a‘udhu bika", "اے اللہ! میں تیری پناہ مانگتا ہوں"],
    ["مِنْ عَذَابِ جَهَنَّمَ", "min adhabi Jahannam", "جہنم کے عذاب سے"],
    ["وَمِنْ عَذَابِ الْقَبْرِ", "wa min adhabil-qabr", "اور قبر کے عذاب سے"],
    ["وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ", "wa min fitnatil-mahya wal-mamat", "اور زندگی و موت کے فتنے سے"],
    ["وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ", "wa min sharri fitnatil-Masihid-Dajjal", "اور دجال کے فتنے کے شر سے"],
  ]),

  "namaz-qunoot": sheet([
    ["اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ", "Allahumma inna nasta‘inuka wa nastaghfiruka", "اے اللہ! ہم تجھ ہی سے مدد اور بخشش مانگتے ہیں"],
    ["وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ", "wa nu’minu bika wa natawakkalu alayka", "تجھ پر ایمان رکھتے اور تجھ ہی پر بھروسا کرتے ہیں"],
    ["وَنُثْنِي عَلَيْكَ الْخَيْرَ وَنَشْكُرُكَ وَلَا نَكْفُرُكَ", "wa nuthni alaykal-khayr wa nashkuruka wa la nakfuruk", "تیری بہترین تعریف اور شکر کرتے ہیں، ناشکری نہیں کرتے"],
    ["وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ", "wa nakhla‘u wa natruku man yafjuruk", "اور جو تیری نافرمانی کرے اس سے الگ ہوتے ہیں"],
    ["اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ", "Allahumma iyyaka na‘budu wa laka nusalli wa nasjud", "ہم تیری ہی عبادت کرتے، تیرے لیے نماز اور سجدہ کرتے ہیں"],
    ["وَإِلَيْكَ نَسْعَى وَنَحْفِدُ", "wa ilayka nas‘a wa nahfid", "تیری طرف دوڑتے اور حاضری دیتے ہیں"],
    ["وَنَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ", "wa narju rahmataka wa nakhsha adhabak", "تیری رحمت کے امیدوار ہیں اور تیرے عذاب سے ڈرتے ہیں"],
    ["إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ", "inna adhabaka bil-kuffari mulhiq", "بے شک تیرا عذاب کافروں کو پہنچنے والا ہے"],
  ]),

  "tahajjud-open": sheet([
    ["اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ", "Allahumma lakal-hamd Anta qayyimus-samawati wal-ardi wa man fihinna", "اے اللہ! تعریف تیرے لیے ہے، تو آسمانوں زمین اور جو ان میں ہے سب کا قائم رکھنے والا ہے"],
    ["وَلَكَ الْحَمْدُ لَكَ مُلْكُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ", "wa lakal-hamd laka mulkus-samawati wal-ardi wa man fihinna", "اور تعریف تیرے لیے ہے، آسمانوں زمین اور جو ان میں ہے سب کی بادشاہی تیری ہے"],
    ["وَلَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ", "wa lakal-hamd Anta nurus-samawati wal-ard", "اور تعریف تیرے لیے ہے، تو آسمانوں اور زمین کا نور ہے"],
    ["وَلَكَ الْحَمْدُ أَنْتَ الْحَقُّ وَوَعْدُكَ الْحَقُّ", "wa lakal-hamd Antal-Haqq wa wa‘dukal-haqq", "اور تعریف تیرے لیے ہے، تو حق ہے اور تیرا وعدہ حق ہے"],
    ["وَلِقَاؤُكَ حَقٌّ وَقَوْلُكَ حَقٌّ", "wa liqa’uka haqq wa qawluka haqq", "تجھ سے ملنا حق ہے اور تیرا فرمان حق ہے"],
    ["وَالْجَنَّةُ حَقٌّ وَالنَّارُ حَقٌّ", "wal-jannatu haqq wan-naru haqq", "جنت حق ہے اور آگ حق ہے"],
    ["وَالنَّبِيُّونَ حَقٌّ وَمُحَمَّدٌ حَقٌّ وَالسَّاعَةُ حَقٌّ", "wan-nabiyyuna haqq wa Muhammadun haqq was-sa‘atu haqq", "انبیاء حق ہیں، محمد ﷺ حق ہیں، قیامت حق ہے"],
    ["اللَّهُمَّ لَكَ أَسْلَمْتُ وَبِكَ آمَنْتُ", "Allahumma laka aslamtu wa bika amantu", "اے اللہ! میں نے تیرے آگے سر جھکا دیا اور تجھ پر ایمان لایا"],
    ["وَعَلَيْكَ تَوَكَّلْتُ وَإِلَيْكَ أَنَبْتُ", "wa ‘alayka tawakkaltu wa ilayka anabtu", "تجھ ہی پر بھروسا کیا اور تیری طرف رجوع کیا"],
    ["وَبِكَ خَاصَمْتُ وَإِلَيْكَ حَاكَمْتُ", "wa bika khasamtu wa ilayka hakamtu", "تیری مدد سے جھگڑا کیا اور فیصلہ تیری طرف پھیرا"],
    ["فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ", "faghfir li ma qaddamtu wa ma akhkhartu", "پس جو میں نے پہلے کیا اور جو پیچھے چھوڑا بخش دے"],
    ["وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ", "wa ma asrartu wa ma a‘lantu", "جو چھپایا اور جو ظاہر کیا"],
    ["أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ", "Antal-Muqaddimu wa Antal-Mu’akhkhir", "تو ہی آگے کرنے والا ہے اور تو ہی پیچھے کرنے والا ہے"],
    ["لَا إِلَٰهَ إِلَّا أَنْتَ", "la ilaha illa Anta", "تیرے سوا کوئی معبودِ برحق نہیں"],
  ]),

  "tahajjud-muqallib": sheet([
    ["يَا مُقَلِّبَ الْقُلُوبِ", "Ya Muqallibal-qulub", "اے دلوں کو پھیرنے والے!"],
    ["ثَبِّتْ قَلْبِي", "thabbit qalbi", "میرے دل کو ثابت قدم رکھ"],
    ["عَلَىٰ دِينِكَ", "ala dinik", "اپنے دین پر"],
  ]),

  "daily-musarrif-qulub": sheet([
    ["اللَّهُمَّ مُصَرِّفَ الْقُلُوبِ", "Allahumma musarrifal-qulub", "اے اللہ! دلوں کو پھیرنے والے"],
    ["صَرِّفْ قُلُوبَنَا عَلَىٰ طَاعَتِكَ", "sarrif qulubana ala ta‘atik", "ہمارے دلوں کو اپنی اطاعت کی طرف پھیر دے"],
  ]),

  "tahajjud-a-inni": sheet([
    ["اللَّهُمَّ", "Allahumma", "اے اللہ!"],
    ["أَعِنِّي", "a‘inni", "میری مدد فرما"],
    ["عَلَىٰ ذِكْرِكَ", "ala dhikrika", "اپنی یاد کرنے میں"],
    ["وَشُكْرِكَ", "wa shukrika", "اور اپنا شکر ادا کرنے میں"],
    ["وَحُسْنِ عِبَادَتِكَ", "wa husni ibadatik", "اور بہترین طریقے سے اپنی عبادت کرنے میں"],
  ]),

  "daily-subhan-bihamd": sheet([
    ["سُبْحَانَ اللَّهِ", "SubhanAllah", "اللہ پاک ہے"],
    ["وَبِحَمْدِهِ", "wa bihamdihi", "اور اسی کی حمد ہے"],
  ]),

  "daily-istighfar": sheet([
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اللہ سے بخشش مانگتا ہوں"],
    ["وَأَتُوبُ إِلَيْهِ", "wa atubu ilayh", "اور اسی کی طرف توبہ کرتا ہوں"],
  ]),

  "daily-istighfar-hayy": sheet([
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اس اللہ سے بخشش مانگتا ہوں"],
    ["الَّذِي لَا إِلَٰهَ إِلَّا هُوَ", "alladhi la ilaha illa Huwa", "جس کے سوا کوئی معبودِ برحق نہیں"],
    ["الْحَيَّ الْقَيُّومَ", "Al-Hayyul-Qayyum", "جو ہمیشہ زندہ اور قائم رکھنے والا ہے"],
    ["وَأَتُوبُ إِلَيْهِ", "wa atubu ilayh", "اور میں اسی کی طرف توبہ کرتا ہوں"],
  ]),

  "daily-hawqalah": sheet([
    ["لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", "La hawla wa la quwwata illa billah", "اللہ کی مدد کے بغیر نہ برائی سے بچنے کی طاقت ہے نہ نیکی کرنے کی قوت"],
  ]),

  "daily-subhan-azeem": sheet([
    ["سُبْحَانَ اللَّهِ الْعَظِيمِ", "SubhanAllahil-‘Azim", "عظمت والے اللہ کی پاکی ہے"],
    ["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", "SubhanAllahi wa bihamdihi", "اللہ پاک ہے اور اسی کی حمد ہے"],
  ]),

  "daily-durood-ibrahim": sheet([
    ["اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ", "Allahumma salli ala Muhammadin wa ala ali Muhammad", "اے اللہ! محمد ﷺ اور آلِ محمد پر رحمت نازل فرما"],
    ["كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ", "kama sallayta ala Ibrahima wa ala ali Ibrahim", "جیسے تو نے ابراہیم علیہ السلام اور آلِ ابراہیم پر رحمت نازل فرمائی"],
    ["إِنَّكَ حَمِيدٌ مَجِيدٌ", "innaka Hamidum Majid", "بے شک تو تعریف کے لائق، بزرگی والا ہے"],
    ["اللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ", "Allahumma barik ala Muhammadin wa ala ali Muhammad", "اے اللہ! محمد ﷺ اور آلِ محمد پر برکت نازل فرما"],
    ["كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ", "kama barakta ala Ibrahima wa ala ali Ibrahim", "جیسے تو نے ابراہیم علیہ السلام اور آلِ ابراہیم پر برکت نازل فرمائی"],
    ["إِنَّكَ حَمِيدٌ مَجِيدٌ", "innaka Hamidum Majid", "بے شک تو تعریف کے لائق، بزرگی والا ہے"],
  ]),

  "daily-durood-short": sheet([
    ["اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ", "Allahumma salli wa sallim wa barik", "اے اللہ! رحمت، سلامتی اور برکت نازل فرما"],
    ["عَلَىٰ نَبِيِّنَا مُحَمَّدٍ", "ala Nabiyyina Muhammad", "ہمارے نبی محمد ﷺ پر"],
  ]),

  "daily-ayat-karima": sheet([
    ["لَا إِلَٰهَ إِلَّا أَنْتَ", "La ilaha illa Anta", "تیرے سوا کوئی معبودِ برحق نہیں"],
    ["سُبْحَانَكَ", "Subhanaka", "تو پاک ہے"],
    ["إِنِّي كُنْتُ مِنَ الظَّالِمِينَ", "inni kuntu minaz-zalimin", "بے شک میں ظالموں میں سے تھا"],
  ]),

  "daily-four-words": sheet([
    ["سُبْحَانَ اللَّهِ", "SubhanAllah", "اللہ پاک ہے"],
    ["وَالْحَمْدُ لِلَّهِ", "wal-hamdulillah", "تمام تعریف اللہ کے لیے ہے"],
    ["وَلَا إِلَٰهَ إِلَّا اللَّهُ", "wa la ilaha illallah", "اللہ کے سوا کوئی معبودِ برحق نہیں"],
    ["وَاللَّهُ أَكْبَرُ", "wallahu Akbar", "اور اللہ سب سے بڑا ہے"],
  ]),

  "daily-kaffarat-majlis": sheet([
    ["سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ", "SubhanakAllahumma wa bihamdika", "اے اللہ! تو پاک ہے اور تیری ہی حمد ہے"],
    ["أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ", "ashhadu an la ilaha illa Anta", "میں گواہی دیتا ہوں تیرے سوا کوئی معبودِ برحق نہیں"],
    ["أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ", "astaghfiruka wa atubu ilayk", "تجھ سے بخشش مانگتا ہوں اور تیری طرف توبہ کرتا ہوں"],
  ]),

  "dua-rabbana-hasanah": sheet([
    ["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً", "Rabbana atina fid-dunya hasanah", "اے ہمارے رب! ہمیں دنیا میں بھلائی عطا فرما"],
    ["وَفِي الْآخِرَةِ حَسَنَةً", "wa fil-akhirati hasanah", "اور آخرت میں بھی بھلائی عطا فرما"],
    ["وَقِنَا عَذَابَ النَّارِ", "wa qina adhaban-nar", "اور ہمیں آگ کے عذاب سے بچا"],
  ]),

  "dua-rabbana-la-tuzigh": sheet([
    ["رَبَّنَا لَا تُزِغْ قُلُوبَنَا", "Rabbana la tuzigh qulubana", "اے ہمارے رب! ہمارے دلوں کو ٹیڑھا نہ ہونے دے"],
    ["بَعْدَ إِذْ هَدَيْتَنَا", "ba‘da idh hadaytana", "ہدایت دینے کے بعد"],
    ["وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً", "wa hab lana min ladunka rahmah", "اور ہمیں اپنے پاس سے رحمت عطا فرما"],
    ["إِنَّكَ أَنْتَ الْوَهَّابُ", "innaka Antal-Wahhab", "بے شک تو ہی بہت عطا کرنے والا ہے"],
  ]),

  "dua-ghfir-warham-five": sheet([
    ["اللَّهُمَّ اغْفِرْ لِي", "Allahummaghfir li", "اے اللہ! مجھے بخش دے"],
    ["وَارْحَمْنِي", "warhamni", "مجھ پر رحم فرما"],
    ["وَاهْدِنِي", "wahdini", "مجھے ہدایت دے"],
    ["وَعَافِنِي", "wa ‘afini", "مجھے عافیت عطا فرما"],
    ["وَارْزُقْنِي", "warzuqni", "اور مجھے رزق عطا فرما"],
  ]),

  "dua-all-sins": sheet([
    ["اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ", "Allahummaghfir li dhanbi kullahu", "اے اللہ! میرے تمام گناہ بخش دے"],
    ["دِقَّهُ وَجِلَّهُ", "diqqahu wa jillahu", "چھوٹے اور بڑے"],
    ["وَأَوَّلَهُ وَآخِرَهُ", "wa awwalahu wa akhirahu", "پہلے اور بعد والے"],
    ["وَعَلَانِيَتَهُ وَسِرَّهُ", "wa ‘alaniyatahu wa sirrahu", "ظاہر اور چھپے ہوئے"],
  ]),

  "dua-aslih": sheet([
    ["اللَّهُمَّ أَصْلِحْ لِي دِينِي", "Allahumma aslih li dini", "اے اللہ! میرے دین کو درست فرما"],
    ["الَّذِي هُوَ عِصْمَةُ أَمْرِي", "alladhi huwa ‘ismatu amri", "جو میرے معاملے کی حفاظت ہے"],
    ["وَأَصْلِحْ لِي دُنْيَايَ", "wa aslih li dunyaya", "میری دنیا کو درست فرما"],
    ["الَّتِي فِيهَا مَعَاشِي", "allati fiha ma‘ashi", "جس میں میری زندگی اور روزی ہے"],
    ["وَأَصْلِحْ لِي آخِرَتِي", "wa aslih li akhirati", "میری آخرت کو درست فرما"],
    ["الَّتِي فِيهَا مَعَادِي", "allati fiha ma‘adi", "جہاں مجھے لوٹنا ہے"],
    ["وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ", "waj‘alil-hayata ziyadatan li fi kulli khayr", "زندگی کو ہر بھلائی میں اضافے کا ذریعہ بنا"],
    ["وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ", "waj‘alil-mawta rahatan li min kulli sharr", "اور موت کو ہر برائی سے راحت کا ذریعہ بنا"],
  ]),

  "dua-afuww": sheet([
    ["اللَّهُمَّ إِنَّكَ عَفُوٌّ", "Allahumma innaka ‘Afuww", "اے اللہ! بے شک تو بہت معاف کرنے والا ہے"],
    ["تُحِبُّ الْعَفْوَ", "tuhibbul-‘afw", "معافی کو پسند کرتا ہے"],
    ["فَاعْفُ عَنِّي", "fa‘fu ‘anni", "پس مجھے معاف فرما"],
  ]),

  "dua-husnal-khatimah": sheet([
    ["اللَّهُمَّ إِنِّي أَسْأَلُكَ حُسْنَ الْخَاتِمَةِ", "Allahumma inni as’aluka husnal-khatimah", "اے اللہ! میں تجھ سے اچھا خاتمہ مانگتا ہوں"],
  ]),

  "dua-tawbah-nasuh": sheet([
    ["اللَّهُمَّ ارْزُقْنِي تَوْبَةً نَصُوحًا", "Allahummarzuqni tawbatan nasuhan", "اے اللہ! مجھے سچی توبہ نصیب فرما"],
    ["قَبْلَ الْمَوْتِ", "qablal-mawt", "موت سے پہلے"],
  ]),

  "dua-rabbighfir-warham": sheet([
    ["رَبِّ اغْفِرْ وَارْحَمْ", "Rabbighfir warham", "میرے رب! مجھے بخش دے اور مجھ پر رحم فرما"],
    ["وَأَنْتَ خَيْرُ الرَّاحِمِينَ", "wa Anta khayrur-rahimin", "اور تو سب رحم کرنے والوں سے بہتر ہے"],
  ]),

  "dua-ilman-nafi-an": sheet([
    ["اللَّهُمَّ إِنِّي أَسْأَلُكَ", "Allahumma inni as’aluka", "اے اللہ! میں تجھ سے مانگتا ہوں"],
    ["عِلْمًا نَافِعًا", "ilman nafi‘an", "نفع دینے والا علم"],
    ["وَرِزْقًا طَيِّبًا", "wa rizqan tayyiban", "اور پاکیزہ رزق"],
    ["وَعَمَلًا مُتَقَبَّلًا", "wa ‘amalan mutaqabbalan", "اور قبول ہونے والا عمل"],
  ]),

  "dua-parents": sheet([
    ["رَبِّ ارْحَمْهُمَا", "Rabbir-hamhuma", "میرے رب! میرے والدین پر رحم فرما"],
    ["كَمَا رَبَّيَانِي صَغِيرًا", "kama rabbayani saghira", "جیسے انہوں نے بچپن میں مجھے پالا"],
  ]),

  "janazah-adult": sheet([
    ["اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا", "Allahummaghfir lihayyina wa mayyitina", "اے اللہ! ہمارے زندہ اور فوت شدہ کو بخش دے"],
    ["وَصَغِيرِنَا وَكَبِيرِنَا", "wa saghirina wa kabirina", "چھوٹوں اور بڑوں کو"],
    ["وَذَكَرِنَا وَأُنْثَانَا", "wa dhakarina wa unthana", "مردوں اور عورتوں کو"],
    ["وَشَاهِدِنَا وَغَائِبِنَا", "wa shahidina wa gha’ibina", "حاضر اور غائب کو"],
    ["اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِيمَانِ", "Allahumma man ahyaytahu minna fa-ahyihi alal-iman", "جسے تو زندہ رکھے اسے ایمان پر زندہ رکھ"],
    ["وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِسْلَامِ", "wa man tawaffaytahu minna fa-tawaffahu alal-Islam", "اور جسے وفات دے اسے اسلام پر وفات دے"],
    ["اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تُضِلَّنَا بَعْدَهُ", "Allahumma la tahrimna ajrahu wa la tudillana ba’dahu", "ہمیں اس کے اجر سے محروم نہ فرما اور اس کے بعد گمراہ نہ کرنا"],
  ]),
};

export function wordsFor(id: string): AzkarWordCell[] | undefined {
  return AZKAR_WORDS[id];
}
