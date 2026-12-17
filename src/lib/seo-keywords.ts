import { isLocale, locales, type Locale } from "@/i18n/locales";

/**
 * Master keyword pairs — every intent has native copy for all UI locales.
 * Coverage is enforced by `npm run test:seo`.
 */
export type KeywordPair = {
  id: string;
  en: string;
  es: string;
  fr: string;
  de: string;
  pt: string;
  ja: string;
  ko: string;
  zh: string;
  ar: string;
  hi: string;
  ur: string;
};

export const KEYWORD_LANGS = locales;

export type KeywordLang = Locale;

/** Brand + commercial intents for equipment-aware training. */
export const KEYWORD_PAIRS: KeywordPair[] = [
  {
    id: "brand",
    en: "GymFlow",
    es: "GymFlow",
    fr: "GymFlow",
    de: "GymFlow",
    pt: "GymFlow",
    ja: "GymFlow",
    ko: "GymFlow",
    zh: "GymFlow",
    ar: "GymFlow",
    hi: "GymFlow",
    ur: "GymFlow",
  },
  {
    id: "equipment-aware",
    en: "equipment-aware training",
    es: "entrenamiento según el equipo",
    fr: "entraînement adapté à l’équipement",
    de: "gerätebewusstes Training",
    pt: "treino consciente do equipamento",
    ja: "器具に合わせたトレーニング",
    ko: "장비 맞춤 트레이닝",
    zh: "按器械适配的训练",
    ar: "تدريب يراعي المعدات",
    hi: "उपकरण-अनुकूल प्रशिक्षण",
    ur: "آلات کے مطابق تربیت",
  },
  {
    id: "machines-you-have",
    en: "gym machines you have",
    es: "máquinas de gimnasio que tienes",
    fr: "machines de salle que vous avez",
    de: "Geräte, die du hast",
    pt: "aparelhos de academia que você tem",
    ja: "あるマシンで鍛える",
    ko: "가진 헬스 기구로",
    zh: "用你现有的器械",
    ar: "أجهزة النادي المتوفرة لديك",
    hi: "जो जिम मशीनें आपके पास हैं",
    ur: "جو جم مشینیں آپ کے پاس ہیں",
  },
  {
    id: "workout-planner",
    en: "workout planner",
    es: "planificador de entrenamientos",
    fr: "planificateur d’entraînements",
    de: "Trainingsplaner",
    pt: "planejador de treinos",
    ja: "ワークアウトプランナー",
    ko: "운동 플래너",
    zh: "训练计划工具",
    ar: "مخطط التمارين",
    hi: "वर्कआउट प्लानर",
    ur: "ورک آؤٹ پلانر",
  },
  {
    id: "home-gym-plan",
    en: "home gym workout plan",
    es: "plan de entrenamiento de gimnasio en casa",
    fr: "programme d’entraînement home gym",
    de: "Heimstudio-Trainingsplan",
    pt: "plano de treino para academia em casa",
    ja: "ホームジムのワークアウト計画",
    ko: "홈짐 운동 계획",
    zh: "家庭健身房训练计划",
    ar: "خطة تمارين لصالة منزلية",
    hi: "होम जिम वर्कआउट प्लान",
    ur: "گھر کے جم کا ورک آؤٹ پلان",
  },
  {
    id: "equipment-based",
    en: "equipment-based workout",
    es: "entrenamiento basado en el equipo",
    fr: "séance basée sur l’équipement",
    de: "gerätebasiertes Workout",
    pt: "treino baseado no equipamento",
    ja: "器具ベースのワークアウト",
    ko: "장비 기반 운동",
    zh: "基于器械的训练",
    ar: "تمرين مبني على المعدات",
    hi: "उपकरण-आधारित वर्कआउट",
    ur: "آلات پر مبنی ورک آؤٹ",
  },
  {
    id: "browser-gym-coach",
    en: "browser gym coach",
    es: "entrenador de gimnasio en el navegador",
    fr: "coach de salle dans le navigateur",
    de: "Gym-Coach im Browser",
    pt: "coach de academia no navegador",
    ja: "ブラウザのジムコーチ",
    ko: "브라우저 짐 코치",
    zh: "浏览器里的健身教练",
    ar: "مدرب نادي في المتصفح",
    hi: "ब्राउज़र जिम कोच",
    ur: "براؤزر جم کوچ",
  },
  {
    id: "train-with-machines",
    en: "train with the machines you have",
    es: "entrena con las máquinas que tienes",
    fr: "entraînez-vous avec les machines que vous avez",
    de: "trainiere mit den Geräten, die du hast",
    pt: "treine com os aparelhos que você tem",
    ja: "あるマシンでトレーニング",
    ko: "가진 기구로 운동하기",
    zh: "用现有器械训练",
    ar: "تدرب بالأجهزة المتوفرة لديك",
    hi: "अपनी मशीनों से ट्रेन करें",
    ur: "اپنی مشینوں سے تربیت کریں",
  },
];

export function keywordFor(locale: string, pair: KeywordPair): string {
  const lang: Locale = isLocale(locale) ? locale : "en";
  return pair[lang];
}

export function keywordsFor(locale: string): string[] {
  return KEYWORD_PAIRS.map((pair) => keywordFor(locale, pair));
}
