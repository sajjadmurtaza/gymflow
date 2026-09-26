import { EXERCISES } from "@/data/exercises/catalog";
import { dictionaries, type Copy } from "./dictionaries";
import { isLocale, locales, type Locale } from "./locales";

export { locales, isLocale, negotiateLocale } from "./locales";
export { dictionaries } from "./dictionaries";
export type { Locale } from "./locales";

const glossary: Record<Exclude<Locale, "en">, Record<string, string>> = {
  es: {
    Machine: "en máquina",
    Chest: "de pecho",
    Press: "Press",
    Dumbbell: "con mancuernas",
    Bench: "de banca",
    Barbell: "con barra",
    Smith: "Smith",
    Cable: "en polea",
    Fly: "Aperturas",
    Pec: "Pec",
    Deck: "deck",
    "Push-Up": "Flexión",
    Lat: "Jalón",
    Pulldown: "al pecho",
    "Pull-Up": "Dominada",
    Seated: "sentado",
    Row: "Remo",
    Shoulder: "de hombros",
    Overhead: "por encima",
    Lateral: "Lateral",
    Raise: "elevación",
    Leg: "de piernas",
    Hack: "Hack",
    Squat: "sentadilla",
    Goblet: "goblet",
    Extension: "extensión",
    Curl: "curl",
    Romanian: "rumano",
    Deadlift: "peso muerto",
    Preacher: "Scott",
    Tricep: "de tríceps",
    Pushdown: "jalón",
    Dips: "Fondos",
  },
  fr: {
    Machine: "machine",
    Chest: "pectoraux",
    Press: "Développé",
    Dumbbell: "haltères",
    Bench: "couché",
    Barbell: "barre",
    Smith: "Smith",
    Cable: "poulie",
    Fly: "Écarté",
    Pec: "Pec",
    Deck: "deck",
    "Push-Up": "Pompe",
    Lat: "Tirage",
    Pulldown: "vertical",
    "Pull-Up": "Traction",
    Seated: "assis",
    Row: "Rowing",
    Shoulder: "épaules",
    Overhead: "au-dessus",
    Lateral: "Élévation",
    Raise: "latérale",
    Leg: "jambes",
    Hack: "Hack",
    Squat: "squat",
    Goblet: "goblet",
    Extension: "extension",
    Curl: "curl",
    Romanian: "roumain",
    Deadlift: "soulevé de terre",
    Preacher: "pupitre",
    Tricep: "triceps",
    Pushdown: "extension",
    Dips: "Dips",
  },
  de: {
    Machine: "Maschine",
    Chest: "Brust",
    Press: "Drücken",
    Dumbbell: "Kurzhantel",
    Bench: "Bank",
    Barbell: "Langhantel",
    Smith: "Smith",
    Cable: "Kabel",
    Fly: "Fly",
    Pec: "Butterfly",
    Deck: "",
    "Push-Up": "Liegestütz",
    Lat: "Lat",
    Pulldown: "Zug",
    "Pull-Up": "Klimmzug",
    Seated: "sitzend",
    Row: "Rudern",
    Shoulder: "Schulter",
    Overhead: "über Kopf",
    Lateral: "Seitheben",
    Raise: "",
    Leg: "Bein",
    Hack: "Hack",
    Squat: "Kniebeuge",
    Goblet: "Goblet",
    Extension: "Strecken",
    Curl: "Curl",
    Romanian: "rumänisch",
    Deadlift: "Kreuzheben",
    Preacher: "Scott",
    Tricep: "Trizeps",
    Pushdown: "Drücken",
    Dips: "Dips",
  },
  pt: {
    Machine: "máquina",
    Chest: "peito",
    Press: "Supino",
    Dumbbell: "halter",
    Bench: "reto",
    Barbell: "barra",
    Smith: "Smith",
    Cable: "polia",
    Fly: "Crucifixo",
    Pec: "Pec",
    Deck: "deck",
    "Push-Up": "Flexão",
    Lat: "Puxada",
    Pulldown: "alta",
    "Pull-Up": "Barra fixa",
    Seated: "sentado",
    Row: "Remada",
    Shoulder: "ombro",
    Overhead: "acima",
    Lateral: "Elevação",
    Raise: "lateral",
    Leg: "perna",
    Hack: "Hack",
    Squat: "agachamento",
    Goblet: "goblet",
    Extension: "extensão",
    Curl: "rosca",
    Romanian: "romeno",
    Deadlift: "levantamento terra",
    Preacher: "Scott",
    Tricep: "tríceps",
    Pushdown: "pulley",
    Dips: "Paralelas",
  },
  ja: {
    Machine: "マシン",
    Chest: "チェスト",
    Press: "プレス",
    Dumbbell: "ダンベル",
    Bench: "ベンチ",
    Barbell: "バーベル",
    Smith: "スミス",
    Cable: "ケーブル",
    Fly: "フライ",
    Pec: "ペック",
    Deck: "デック",
    "Push-Up": "プッシュアップ",
    Lat: "ラット",
    Pulldown: "プルダウン",
    "Pull-Up": "プルアップ",
    Seated: "シーテッド",
    Row: "ロー",
    Shoulder: "ショルダー",
    Overhead: "オーバーヘッド",
    Lateral: "ラテラル",
    Raise: "レイズ",
    Leg: "レッグ",
    Hack: "ハック",
    Squat: "スクワット",
    Goblet: "ゴブレット",
    Extension: "エクステンション",
    Curl: "カール",
    Romanian: "ルーマニアン",
    Deadlift: "デッドリフト",
    Preacher: "プリーチャー",
    Tricep: "トライセプス",
    Pushdown: "プッシュダウン",
    Dips: "ディップ",
  },
  ko: {
    Machine: "머신",
    Chest: "체스트",
    Press: "프레스",
    Dumbbell: "덤벨",
    Bench: "벤치",
    Barbell: "바벨",
    Smith: "스미스",
    Cable: "케이블",
    Fly: "플라이",
    Pec: "펙",
    Deck: "덱",
    "Push-Up": "푸시업",
    Lat: "랫",
    Pulldown: "풀다운",
    "Pull-Up": "풀업",
    Seated: "시티드",
    Row: "로우",
    Shoulder: "숄더",
    Overhead: "오버헤드",
    Lateral: "래터럴",
    Raise: "레이즈",
    Leg: "레그",
    Hack: "핵",
    Squat: "스쿼트",
    Goblet: "고블릿",
    Extension: "익스텐션",
    Curl: "컬",
    Romanian: "루마니안",
    Deadlift: "데드리프트",
    Preacher: "프리처",
    Tricep: "트라이셉스",
    Pushdown: "푸시다운",
    Dips: "딥",
  },
  zh: {
    Machine: "器械",
    Chest: "胸部",
    Press: "推举",
    Dumbbell: "哑铃",
    Bench: "平凳",
    Barbell: "杠铃",
    Smith: "史密斯",
    Cable: "绳索",
    Fly: "飞鸟",
    Pec: "蝴蝶",
    Deck: "机",
    "Push-Up": "俯卧撑",
    Lat: "高位",
    Pulldown: "下拉",
    "Pull-Up": "引体向上",
    Seated: "坐姿",
    Row: "划船",
    Shoulder: "肩部",
    Overhead: "过头",
    Lateral: "侧平举",
    Raise: "",
    Leg: "腿",
    Hack: "哈克",
    Squat: "深蹲",
    Goblet: "高脚杯",
    Extension: "伸展",
    Curl: "弯举",
    Romanian: "罗马尼亚",
    Deadlift: "硬拉",
    Preacher: "牧师凳",
    Tricep: "肱三头",
    Pushdown: "下压",
    Dips: "双杠",
  },
  ar: {
    Machine: "جهاز",
    Chest: "صدر",
    Press: "ضغط",
    Dumbbell: "دمبل",
    Bench: "مسطح",
    Barbell: "بار",
    Smith: "سميث",
    Cable: "كابل",
    Fly: "فتح",
    Pec: "بِك",
    Deck: "دِك",
    "Push-Up": "تمرين ضغط",
    Lat: "سحب",
    Pulldown: "علوي",
    "Pull-Up": "عقلة",
    Seated: "جالس",
    Row: "تجديف",
    Shoulder: "أكتاف",
    Overhead: "فوق الرأس",
    Lateral: "رفع",
    Raise: "جانبي",
    Leg: "أرجل",
    Hack: "هاك",
    Squat: "سكوات",
    Goblet: "كأس",
    Extension: "مد",
    Curl: "ثني",
    Romanian: "روماني",
    Deadlift: "رفعة",
    Preacher: "بريشر",
    Tricep: "ترايسبس",
    Pushdown: "دفع",
    Dips: "توازي",
  },
  hi: {
    Machine: "मशीन",
    Chest: "चेस्ट",
    Press: "प्रेस",
    Dumbbell: "डम्बल",
    Bench: "बेंच",
    Barbell: "बारबेल",
    Smith: "स्मिथ",
    Cable: "केबल",
    Fly: "फ्लाई",
    Pec: "पेक",
    Deck: "डेक",
    "Push-Up": "पुश-अप",
    Lat: "लैट",
    Pulldown: "पुलडाउन",
    "Pull-Up": "पुल-अप",
    Seated: "बैठकर",
    Row: "रो",
    Shoulder: "शोल्डर",
    Overhead: "ओवरहेड",
    Lateral: "लेटरल",
    Raise: "रेज़",
    Leg: "लेग",
    Hack: "हैक",
    Squat: "स्क्वाट",
    Goblet: "गॉब्लेट",
    Extension: "एक्सटेंशन",
    Curl: "कर्ल",
    Romanian: "रोमानियन",
    Deadlift: "डेडलिफ्ट",
    Preacher: "प्रीचर",
    Tricep: "ट्राइसेप्स",
    Pushdown: "पुशडाउन",
    Dips: "डिप्स",
  },
};

export function format(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

export function t(locale: Locale, key: keyof Copy): string {
  const value = dictionaries[locale][key];
  return typeof value === "string" ? value : dictionaries.en[key] as string;
}

export function exerciseName(locale: Locale, id: string): string {
  const exercise = EXERCISES.find((item) => item.id === id);
  if (!exercise) return id;
  if (locale === "en") return exercise.name;
  const words = glossary[locale];
  return exercise.name
    .split(" ")
    .map((word) => words[word] ?? word)
    .filter(Boolean)
    .join(" ");
}

export function muscleName(locale: Locale, id: string): string {
  const muscles = dictionaries[locale].muscles;
  if (id in muscles) return muscles[id as keyof typeof muscles];
  return id;
}

export function equipmentName(locale: Locale, id: string): string {
  const equipment = dictionaries[locale].equipment;
  if (id in equipment) return equipment[id as keyof typeof equipment];
  return id;
}

export function progressionText(locale: Locale, code: string): string {
  if (code === "progression.decrease") return t(locale, "progressionDecrease");
  if (code === "progression.hold") return t(locale, "progressionHold");
  if (code === "progression.increase") return t(locale, "progressionIncrease");
  if (code === "progression.build") return t(locale, "progressionBuild");
  return code;
}

export function matchLabel(locale: Locale, score: number): string {
  if (score >= 88) return t(locale, "swapExcellent");
  if (score >= 70) return t(locale, "swapClose");
  if (score >= 50) return t(locale, "swapAlternative");
  return t(locale, "swapPartial");
}

export function allExerciseIds(): string[] {
  return EXERCISES.map((exercise) => exercise.id);
}

export function localesCovered(): readonly Locale[] {
  return locales;
}
