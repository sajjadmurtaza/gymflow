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
    ["أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ", "Asbahna wa asbahal-mulku lillah", "ہم نے صبح کی اور بادشاہی اللہ کی ہے"],
    ["وَالْحَمْدُ لِلَّهِ", "walhamdulillah", "اور تمام تعریفیں اللہ کے لیے ہیں"],
  ]),

  "morning-bika": sheet([
    ["اللَّهُمَّ بِكَ أَصْبَحْنَا", "Allahumma bika asbahna", "اے اللہ! تیرے ہی ساتھ ہم نے صبح کی"],
    ["وَبِكَ أَمْسَيْنَا", "wa bika amsayna", "اور تیرے ہی ساتھ شام کی"],
    ["وَبِكَ نَحْيَا وَبِكَ نَمُوتُ", "wa bika nahya wa bika namutu", "تیرے ہی ساتھ جیتے اور مرتے ہیں"],
    ["وَإِلَيْكَ النُّشُورُ", "wa ilaykan-nushur", "اور تیری ہی طرف اٹھنا ہے"],
  ]),

  "juwairiyah-tasbih": sheet([
    ["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", "SubhanAllahi wa bihamdihi", "اللہ پاک ہے اور اسی کی تعریف ہے"],
    ["عَدَدَ خَلْقِهِ", "adada khalqihi", "جتنی اس کی مخلوق"],
    ["وَرِضَا نَفْسِهِ", "wa rida nafsihi", "جتنی اس کی رضا"],
    ["وَزِنَةَ عَرْشِهِ", "wa zinata arshihi", "جتنا اس کے عرش کا وزن"],
    ["وَمِدَادَ كَلِمَاتِهِ", "wa midada kalimatihi", "جتنی اس کے کلمات کی سیاہی"],
  ]),

  "sayyid-istighfar": sheet([
    ["اللَّهُمَّ أَنْتَ رَبِّي", "Allahumma anta Rabbi", "اے اللہ! تو میرا رب ہے"],
    ["لَا إِلَٰهَ إِلَّا أَنْتَ", "la ilaha illa Anta", "تیرے سوا کوئی معبود نہیں"],
    ["خَلَقْتَنِي وَأَنَا عَبْدُكَ", "khalaqtani wa ana abduka", "تو نے مجھے پیدا کیا اور میں تیرا بندہ ہوں"],
    ["وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ", "wa ana ala ahdika wa wadika mastata’tu", "میں اپنی طاقت کے مطابق تیرے عہد اور وعدے پر ہوں"],
    ["أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ", "a‘udhu bika min sharri ma sana‘tu", "اپنی برائی سے تیری پناہ مانگتا ہوں"],
    ["أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ", "abu’u laka bi ni‘matika alayya", "تیری نعمت کا اقرار کرتا ہوں"],
    ["وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي", "wa abu’u bi dhanbi faghfir li", "اور اپنے گناہ کا اقرار کرتا ہوں، پس مجھے بخش دے"],
    ["فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ", "fa innahu la yaghfirudh-dhunuba illa Anta", "کیونکہ تیرے سوا گناہ کوئی نہیں بخشتا"],
  ]),

  "ayat-kursi-ref": sheet([["آيَةُ الْكُرْسِيِّ", "Ayat al-Kursi", "آیت الکرسی"]]),

  "evening-open": sheet([
    ["أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ", "Amsayna wa amsal-mulku lillah", "ہم نے شام کی اور بادشاہی اللہ کی ہے"],
    ["وَالْحَمْدُ لِلَّهِ", "walhamdulillah", "اور تمام تعریفیں اللہ کے لیے ہیں"],
  ]),

  "evening-bika": sheet([
    ["اللَّهُمَّ بِكَ أَمْسَيْنَا", "Allahumma bika amsayna", "اے اللہ! تیرے ہی ساتھ ہم نے شام کی"],
    ["وَبِكَ أَصْبَحْنَا", "wa bika asbahna", "اور تیرے ہی ساتھ صبح کی"],
    ["وَبِكَ نَحْيَا وَبِكَ نَمُوتُ", "wa bika nahya wa bika namutu", "تیرے ہی ساتھ جیتے اور مرتے ہیں"],
    ["وَإِلَيْكَ الْمَصِيرُ", "wa ilaykal-masir", "اور تیری ہی طرف لوٹنا ہے"],
  ]),

  "namaz-istighfar-three": sheet([
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اللہ سے بخشش مانگتا ہوں"],
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اللہ سے بخشش مانگتا ہوں"],
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اللہ سے بخشش مانگتا ہوں"],
  ]),

  "namaz-antas-salam": sheet([
    ["اللَّهُمَّ أَنْتَ السَّلَامُ", "Allahumma antas-salam", "اے اللہ! تو ہی سلامتی ہے"],
    ["وَمِنْكَ السَّلَامُ", "wa minkas-salam", "اور سلامتی تیری ہی طرف سے ہے"],
    ["تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ", "tabarakta ya dhal-jalali wal-ikram", "تو بہت بابرکت ہے، اے جلال اور عزت والے"],
  ]),

  "namaz-tasbih-33-33-33": sheet([
    ["سُبْحَانَ اللَّهِ", "SubhanAllah", "اللہ پاک ہے (۳۳)"],
    ["الْحَمْدُ لِلَّهِ", "Alhamdulillah", "تمام تعریفیں اللہ کے لیے (۳۳)"],
    ["اللَّهُ أَكْبَرُ", "Allahu Akbar", "اللہ سب سے بڑا ہے (۳۳)"],
  ]),

  "tahlil-wahdahu": sheet([
    ["لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ", "La ilaha illallahu wahdahu", "اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے"],
    ["لَا شَرِيكَ لَهُ", "la sharika lah", "اس کا کوئی شریک نہیں"],
    ["لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ", "lahul-mulku wa lahul-hamd", "بادشاہی اور تعریف اسی کی ہے"],
    ["وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ", "wa huwa ala kulli shay’in qadir", "اور وہ ہر چیز پر قادر ہے"],
  ]),

  "namaz-tasbih-33-33-34": sheet([
    ["سُبْحَانَ اللَّهِ", "SubhanAllah", "اللہ پاک ہے (۳۳)"],
    ["الْحَمْدُ لِلَّهِ", "Alhamdulillah", "تمام تعریفیں اللہ کے لیے (۳۳)"],
    ["اللَّهُ أَكْبَرُ", "Allahu Akbar", "اللہ سب سے بڑا ہے (۳۴)"],
  ]),

  "namaz-refuge-trials": sheet([
    ["اللَّهُمَّ إِنِّي أَعُوذُ بِكَ", "Allahumma inni a‘udhu bika", "اے اللہ! میں تیری پناہ مانگتا ہوں"],
    ["مِنْ عَذَابِ جَهَنَّمَ", "min adhabi jahannam", "جہنم کے عذاب سے"],
    ["وَمِنْ عَذَابِ الْقَبْرِ", "wa min adhabil-qabr", "اور قبر کے عذاب سے"],
    ["وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ", "wa min fitnatil-mahya wal-mamat", "اور زندگی و موت کے فتنے سے"],
    ["وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ", "wa min sharri fitnatil-masihid-dajjal", "اور دجال کے فتنے سے"],
  ]),

  "namaz-qunoot": sheet([
    ["اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ", "Allahumma inna nasta‘inuka wa nastaghfiruka", "اے اللہ! ہم تجھ سے مدد اور بخشش مانگتے ہیں"],
    ["وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ", "wa nu’minu bika wa natawakkalu alayka", "تجھ پر ایمان لاتے اور بھروسہ کرتے ہیں"],
    ["وَنُثْنِي عَلَيْكَ الْخَيْرَ وَنَشْكُرُكَ وَلَا نَكْفُرُكَ", "wa nuthni alaykal-khayr wa nashkuruka wa la nakfuruk", "تیری اچھی تعریف اور شکر کرتے ہیں، ناشکری نہیں کرتے"],
    ["وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ", "wa nakhla‘u wa natruku man yafjuruk", "اور جو تیری نافرمانی کرے اسے چھوڑ دیتے ہیں"],
    ["اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ", "Allahumma iyyaka na‘budu wa laka nusalli wa nasjud", "ہم تیری ہی عبادت کرتے، تیرے لیے نماز اور سجدہ کرتے ہیں"],
    ["وَإِلَيْكَ نَسْعَى وَنَحْفِدُ", "wa ilayka nas‘a wa nahfid", "تیری ہی طرف دوڑتے اور حاضر ہوتے ہیں"],
    ["وَنَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ", "wa narju rahmataka wa nakhsha adhabak", "تیری رحمت کی امید اور تیرے عذاب کا خوف رکھتے ہیں"],
    ["إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ", "inna adhabaka bil-kuffari mulhaq", "بے شک تیرا عذاب کافروں کو پہنچنے والا ہے"],
  ]),

  "tahajjud-muqallib": sheet([
    ["يَا مُقَلِّبَ الْقُلُوبِ", "Ya Muqallibal-qulub", "اے دلوں کو پھیرنے والے!"],
    ["ثَبِّتْ قَلْبِي", "thabbit qalbi", "میرے دل کو ثابت قدم رکھ"],
    ["عَلَىٰ دِينِكَ", "ala dinik", "اپنے دین پر"],
  ]),

  "tahajjud-a-inni": sheet([
    ["اللَّهُمَّ", "Allahumma", "اے اللہ!"],
    ["أَعِنِّي", "a‘inni", "میری مدد فرما"],
    ["عَلَىٰ ذِكْرِكَ", "ala dhikrika", "اپنی یاد کرنے میں"],
    ["وَشُكْرِكَ", "wa shukrika", "اور اپنا شکر ادا کرنے میں"],
    ["وَحُسْنِ عِبَادَتِكَ", "wa husni ibadatik", "اور بہترین طریقے سے اپنی عبادت کرنے میں"],
  ]),

  "sleep-tasbih-fatima": sheet([
    ["سُبْحَانَ اللَّهِ", "SubhanAllah", "اللہ پاک ہے (۳۳)"],
    ["الْحَمْدُ لِلَّهِ", "Alhamdulillah", "تمام تعریفیں اللہ کے لیے (۳۳)"],
    ["اللَّهُ أَكْبَرُ", "Allahu Akbar", "اللہ سب سے بڑا ہے (۳۴)"],
  ]),

  "sleep-subhan-bihamd": sheet([
    ["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", "SubhanAllahi wa bihamdihi", "اللہ پاک ہے اور اسی کی تعریف ہے"],
  ]),

  "daily-istighfar": sheet([
    ["أَسْتَغْفِرُ اللَّهَ", "Astaghfirullah", "میں اللہ سے بخشش مانگتا ہوں"],
    ["وَأَتُوبُ إِلَيْهِ", "wa atubu ilayh", "اور اسی کی طرف رجوع کرتا ہوں"],
  ]),

  "daily-istighfar-hayy": sheet([
    ["أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ", "Astaghfirullahal-‘Azeem", "میں اللہ عظیم سے بخشش مانگتا ہوں"],
    ["الَّذِي لَا إِلَٰهَ إِلَّا هُوَ", "alladhi la ilaha illa huwa", "جس کے سوا کوئی معبود نہیں"],
    ["الْحَيُّ الْقَيُّومُ", "al-Hayyul-Qayyum", "وہ زندہ اور قائم رکھنے والا ہے"],
    ["وَأَتُوبُ إِلَيْهِ", "wa atubu ilayh", "اور میں اسی سے توبہ کرتا ہوں"],
  ]),

  "daily-hawqalah": sheet([
    ["لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", "La hawla wa la quwwata illa billah", "اللہ کے سوا نہ طاقت ہے نہ قوت"],
  ]),

  "daily-subhan-azeem": sheet([
    ["سُبْحَانَ اللَّهِ الْعَظِيمِ وَبِحَمْدِهِ", "SubhanAllahil-‘Azeemi wa bihamdihi", "اللہ عظیم پاک ہے اور اسی کی تعریف ہے"],
  ]),

  "daily-durood-ibrahim": sheet([
    ["اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ", "Allahumma salli ala Muhammadin wa ala ali Muhammad", "اے اللہ! محمد ﷺ اور آلِ محمد پر درود بھیج"],
    ["كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ", "kama sallayta ala Ibrahima wa ala ali Ibrahim", "جیسے تو نے ابراہیم اور آلِ ابراہیم پر بھیجا"],
    ["إِنَّكَ حَمِيدٌ مَجِيدٌ", "innaka Hamidum Majid", "بے شک تو تعریف کے لائق اور بزرگی والا ہے"],
    ["اللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ", "Allahumma barik ala Muhammadin wa ala ali Muhammad", "اے اللہ! محمد ﷺ اور آلِ محمد پر برکت نازل فرما"],
    ["كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ", "kama barakta ala Ibrahima wa ala ali Ibrahim", "جیسے تو نے ابراہیم اور آلِ ابراہیم پر نازل فرمائی"],
    ["إِنَّكَ حَمِيدٌ مَجِيدٌ", "innaka Hamidum Majid", "بے شک تو تعریف کے لائق اور بزرگی والا ہے"],
  ]),

  "daily-durood-short": sheet([
    ["اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ", "Allahumma salli wa sallim wa barik", "اے اللہ! درود، سلام اور برکت بھیج"],
    ["عَلَىٰ نَبِيِّنَا مُحَمَّدٍ", "ala nabiyyina Muhammad", "ہمارے نبی محمد ﷺ پر"],
  ]),

  "daily-ayat-karima": sheet([
    ["لَا إِلَٰهَ إِلَّا أَنْتَ", "La ilaha illa anta", "تیرے سوا کوئی معبود نہیں"],
    ["سُبْحَانَكَ", "subhanaka", "تو پاک ہے"],
    ["إِنِّي كُنْتُ مِنَ الظَّالِمِينَ", "inni kuntu minaz-zalimin", "بے شک میں ظالموں میں سے تھا"],
  ]),

  "daily-four-words": sheet([
    ["سُبْحَانَ اللَّهِ", "SubhanAllah", "اللہ پاک ہے"],
    ["وَالْحَمْدُ لِلَّهِ", "walhamdulillah", "اور تمام تعریفیں اللہ کے لیے"],
    ["وَلَا إِلَٰهَ إِلَّا اللَّهُ", "wa la ilaha illallah", "اور اللہ کے سوا کوئی معبود نہیں"],
    ["وَاللَّهُ أَكْبَرُ", "wallahu Akbar", "اور اللہ سب سے بڑا ہے"],
  ]),

  "daily-kaffarat-majlis": sheet([
    ["سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ", "Subhanakallahumma wa bihamdika", "اے اللہ! تو پاک ہے اور تیری ہی تعریف ہے"],
    ["أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ", "ashhadu an la ilaha illa anta", "میں گواہی دیتا ہوں تیرے سوا کوئی معبود نہیں"],
    ["أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ", "astaghfiruka wa atubu ilayk", "تجھ سے بخشش مانگتا ہوں اور تیری طرف رجوع کرتا ہوں"],
  ]),

  "dua-rabbana-hasanah": sheet([
    ["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً", "Rabbana atina fid-dunya hasanah", "اے ہمارے رب! ہمیں دنیا میں بھلائی عطا فرما"],
    ["وَفِي الْآخِرَةِ حَسَنَةً", "wa fil-akhirati hasanah", "اور آخرت میں بھی بھلائی عطا فرما"],
    ["وَقِنَا عَذَابَ النَّارِ", "wa qina adhaban-nar", "اور ہمیں آگ کے عذاب سے بچا"],
  ]),

  "dua-rabbana-la-tuzigh": sheet([
    ["رَبَّنَا لَا تُزِغْ قُلُوبَنَا", "Rabbana la tuzigh qulubana", "اے ہمارے رب! ہمارے دلوں کو ٹیڑھا نہ کرنا"],
    ["بَعْدَ إِذْ هَدَيْتَنَا", "ba‘da idh hadaytana", "ہدایت دینے کے بعد"],
    ["وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً", "wa hab lana mil-ladunka rahmah", "اور ہمیں اپنی طرف سے رحمت عطا فرما"],
    ["إِنَّكَ أَنْتَ الْوَهَّابُ", "innaka antal-Wahhab", "بے شک تو بہت عطا فرمانے والا ہے"],
  ]),

  "dua-ghfir-warham-five": sheet([
    ["اللَّهُمَّ اغْفِرْ لِي", "Allahummaghfir li", "اے اللہ! مجھے بخش دے"],
    ["وَارْحَمْنِي", "warhamni", "مجھ پر رحم فرما"],
    ["وَاهْدِنِي", "wahdini", "مجھے ہدایت دے"],
    ["وَعَافِنِي", "wa ‘afini", "مجھے عافیت عطا فرما"],
    ["وَارْزُقْنِي", "warzuqni", "مجھے رزق عطا فرما"],
  ]),

  "dua-all-sins": sheet([
    ["اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ", "Allahummaghfir li dhanbi kullahu", "اے اللہ! میرے تمام گناہ معاف فرما"],
    ["دِقَّهُ وَجِلَّهُ", "diqqahu wa jillahu", "چھوٹے اور بڑے"],
    ["وَأَوَّلَهُ وَآخِرَهُ", "wa awwalahu wa akhirahu", "پہلے اور بعد والے"],
    ["وَعَلَانِيَتَهُ وَسِرَّهُ", "wa ‘alaniyatahu wa sirrahu", "ظاہر اور پوشیدہ"],
  ]),

  "dua-aslih": sheet([
    ["اللَّهُمَّ أَصْلِحْ لِي دِينِي", "Allahumma aslih li dini", "اے اللہ! میرے دین کو ٹھیک رکھ"],
    ["الَّذِي هُوَ عِصْمَةُ أَمْرِي", "alladhi huwa ‘ismatu amri", "جو میرے معاملے کی حفاظت ہے"],
    ["وَأَصْلِحْ لِي دُنْيَايَ", "wa aslih li dunyaya", "میری دنیا کو ٹھیک رکھ"],
    ["الَّتِي فِيهَا مَعَاشِي", "allati fiha ma‘ashi", "جس میں میری گزر بسر ہے"],
    ["وَأَصْلِحْ لِي آخِرَتِي", "wa aslih li akhirati", "اور میری آخرت کو ٹھیک رکھ"],
    ["الَّتِي فِيهَا مَعَادِي", "allati fiha ma‘adi", "جہاں مجھے لوٹنا ہے"],
  ]),

  "dua-afuww": sheet([
    ["اللَّهُمَّ إِنَّكَ عَفُوٌّ", "Allahumma innaka ‘afuww", "اے اللہ! بے شک تو معاف کرنے والا ہے"],
    ["تُحِبُّ الْعَفْوَ", "tuhibbul-‘afw", "معافی پسند کرتا ہے"],
    ["فَاعْفُ عَنِّي", "fa‘fu ‘anni", "پس مجھے معاف فرما"],
  ]),

  "dua-husnal-khatimah": sheet([
    ["اللَّهُمَّ إِنِّي أَسْأَلُكَ حُسْنَ الْخَاتِمَةِ", "Allahumma inni as’aluka husnal-khatimah", "اے اللہ! میں تجھ سے اچھا انجام مانگتا ہوں"],
  ]),

  "dua-tawbah-nasuh": sheet([
    ["اللَّهُمَّ ارْزُقْنِي تَوْبَةً نَصُوحًا", "Allahummarzuqni tawbatan nasuhan", "اے اللہ! مجھے سچی توبہ نصیب فرما"],
    ["قَبْلَ الْمَوْتِ", "qablal-mawt", "موت سے پہلے"],
  ]),

  "dua-rabbighfir-warham": sheet([
    ["رَبِّ اغْفِرْ وَارْحَمْ", "Rabbighfir warham", "اے میرے رب! بخش دے اور رحم فرما"],
    ["وَأَنْتَ خَيْرُ الرَّاحِمِينَ", "wa anta khayrur-rahimin", "اور تو سب رحم کرنے والوں سے بہتر ہے"],
  ]),

  "dua-ilman-nafi-an": sheet([
    ["اللَّهُمَّ إِنِّي أَسْأَلُكَ", "Allahumma inni as’aluka", "اے اللہ! میں تجھ سے مانگتا ہوں"],
    ["عِلْمًا نَافِعًا", "ilman nafi‘an", "فائدہ مند علم"],
    ["وَرِزْقًا طَيِّبًا", "wa rizqan tayyiban", "اور حلال روزی"],
    ["وَعَمَلًا مُتَقَبَّلًا", "wa ‘amalan mutaqabbalan", "اور قبول ہونے والا عمل"],
  ]),

  "dua-parents": sheet([
    ["رَبِّ ارْحَمْهُمَا", "Rabbir-hamhuma", "اے میرے رب! ان دونوں پر رحم فرما"],
    ["كَمَا رَبَّيَانِي صَغِيرًا", "kama rabbayani saghira", "جیسے انہوں نے مجھے بچپن میں پالا"],
  ]),

  "janazah-adult": sheet([
    ["اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا", "Allahummaghfir lihayyina wa mayyitina", "اے اللہ! ہمارے زندہ اور مردہ کو بخش دے"],
    ["وَشَاهِدِنَا وَغَائِبِنَا", "wa shahidina wa gha’ibina", "حاضر اور غائب کو"],
    ["وَصَغِيرِنَا وَكَبِيرِنَا", "wa saghirina wa kabirina", "چھوٹے اور بڑے کو"],
    ["وَذَكَرِنَا وَأُنْثَانَا", "wa dhakarina wa unthana", "مرد اور عورت کو"],
    ["اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِسْلَامِ", "Allahumma man ahyaytahu minna fa ahyihi alal-islam", "جسے تو زندہ رکھے اسے اسلام پر زندہ رکھ"],
    ["وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِيمَانِ", "wa man tawaffaytahu minna fa tawaffahu alal-iman", "اور جسے تو فوت کرے اسے ایمان پر فوت کر"],
  ]),
};

export function wordsFor(id: string): AzkarWordCell[] | undefined {
  return AZKAR_WORDS[id];
}
