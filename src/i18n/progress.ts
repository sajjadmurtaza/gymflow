import type { Locale } from "@/i18n/locales";

export type ProgressCopy = {
  journey: string;
  distribution: string;
  firstLogged: string;
  sessionsAreProgress: string;
};

const copy = {
  en: { journey: "Your journey", distribution: "Training distribution", firstLogged: "First session logged", sessionsAreProgress: "Finished sessions are the progress." },
  es: { journey: "Tu camino", distribution: "Distribución del entrenamiento", firstLogged: "Primera sesión registrada", sessionsAreProgress: "Las sesiones que terminas son el progreso." },
  fr: { journey: "Votre parcours", distribution: "Répartition de l'entraînement", firstLogged: "Première séance enregistrée", sessionsAreProgress: "Les séances terminées sont le progrès." },
  de: { journey: "Dein Weg", distribution: "Trainingsverteilung", firstLogged: "Erste Einheit gespeichert", sessionsAreProgress: "Beendete Einheiten sind der Fortschritt." },
  pt: { journey: "Sua jornada", distribution: "Distribuição do treino", firstLogged: "Primeira sessão registrada", sessionsAreProgress: "As sessões concluídas são o progresso." },
  ja: { journey: "あなたの記録", distribution: "トレーニングの配分", firstLogged: "最初の記録", sessionsAreProgress: "終えたセッションが進歩です。" },
  ko: { journey: "나의 기록", distribution: "운동 분포", firstLogged: "첫 기록", sessionsAreProgress: "끝낸 운동이 기록입니다." },
  zh: { journey: "你的旅程", distribution: "训练分布", firstLogged: "第一次记录", sessionsAreProgress: "完成的训练就是进步。" },
  ar: { journey: "مسارك", distribution: "توزيع التدريب", firstLogged: "أول حصة مسجّلة", sessionsAreProgress: "الجلسات التي تنهيها هي التقدم." },
  hi: { journey: "आपकी यात्रा", distribution: "ट्रेनिंग का बंटवारा", firstLogged: "पहला दर्ज सत्र", sessionsAreProgress: "पूरी की गई ट्रेनिंग ही प्रगति है।" },
} as const satisfies Record<Locale, ProgressCopy>;

export function progressCopy(locale: Locale): ProgressCopy {
  return copy[locale];
}
