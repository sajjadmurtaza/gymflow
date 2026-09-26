import type { Locale } from "@/i18n/locales";

export type ProgressCopy = {
  journey: string;
  distribution: string;
  firstLogged: string;
};

const copy = {
  en: { journey: "Your journey", distribution: "Training distribution", firstLogged: "First session logged" },
  es: { journey: "Tu camino", distribution: "Distribución del entrenamiento", firstLogged: "Primera sesión registrada" },
  fr: { journey: "Votre parcours", distribution: "Répartition de l'entraînement", firstLogged: "Première séance enregistrée" },
  de: { journey: "Dein Weg", distribution: "Trainingsverteilung", firstLogged: "Erste Einheit gespeichert" },
  pt: { journey: "Sua jornada", distribution: "Distribuição do treino", firstLogged: "Primeira sessão registrada" },
  ja: { journey: "あなたの記録", distribution: "トレーニングの配分", firstLogged: "最初の記録" },
  ko: { journey: "나의 기록", distribution: "운동 분포", firstLogged: "첫 기록" },
  zh: { journey: "你的旅程", distribution: "训练分布", firstLogged: "第一次记录" },
  ar: { journey: "مسارك", distribution: "توزيع التدريب", firstLogged: "أول حصة مسجّلة" },
  hi: { journey: "आपकी यात्रा", distribution: "ट्रेनिंग का बंटवारा", firstLogged: "पहला दर्ज सत्र" },
} as const satisfies Record<Locale, ProgressCopy>;

export function progressCopy(locale: Locale): ProgressCopy {
  return copy[locale];
}
