import type { Locale } from "@/i18n/locales";

export type ProgressCopy = {
  journey: string;
  distribution: string;
  firstLogged: string;
  sessionsAreProgress: string;
  allTime: string;
  checkinShare: string;
  companionTotal: string;
  recentDays: string;
};

const copy = {
  en: { journey: "Your journey", distribution: "Training distribution", firstLogged: "First session logged", sessionsAreProgress: "Finished sessions are the progress.", allTime: "All time", checkinShare: "Habits finished this week", companionTotal: "Since you started", recentDays: "Recent days" },
  es: { journey: "Tu camino", distribution: "Distribución del entrenamiento", firstLogged: "Primera sesión registrada", sessionsAreProgress: "Las sesiones que terminas son el progreso.", allTime: "Todo el tiempo", checkinShare: "Hábitos de esta semana", companionTotal: "Desde que empezaste", recentDays: "Días recientes" },
  fr: { journey: "Votre parcours", distribution: "Répartition de l'entraînement", firstLogged: "Première séance enregistrée", sessionsAreProgress: "Les séances terminées sont le progrès.", allTime: "Depuis le début", checkinShare: "Habitudes de la semaine", companionTotal: "Depuis que vous avez commencé", recentDays: "Jours récents" },
  de: { journey: "Dein Weg", distribution: "Trainingsverteilung", firstLogged: "Erste Einheit gespeichert", sessionsAreProgress: "Beendete Einheiten sind der Fortschritt.", allTime: "Gesamt", checkinShare: "Gewohnheiten dieser Woche", companionTotal: "Seit deinem Start", recentDays: "Letzte Tage" },
  pt: { journey: "Sua jornada", distribution: "Distribuição do treino", firstLogged: "Primeira sessão registrada", sessionsAreProgress: "As sessões concluídas são o progresso.", allTime: "Desde o início", checkinShare: "Hábitos desta semana", companionTotal: "Desde que você começou", recentDays: "Dias recentes" },
  ja: { journey: "あなたの記録", distribution: "トレーニングの配分", firstLogged: "最初の記録", sessionsAreProgress: "終えたセッションが進歩です。", allTime: "これまでの合計", checkinShare: "今週終えた習慣", companionTotal: "始めてから", recentDays: "ここ数日" },
  ko: { journey: "나의 기록", distribution: "운동 분포", firstLogged: "첫 기록", sessionsAreProgress: "끝낸 운동이 기록입니다.", allTime: "전체", checkinShare: "이번 주 끝낸 습관", companionTotal: "시작한 뒤로", recentDays: "최근 기록" },
  zh: { journey: "你的旅程", distribution: "训练分布", firstLogged: "第一次记录", sessionsAreProgress: "完成的训练就是进步。", allTime: "至今", checkinShare: "本周完成的习惯", companionTotal: "从开始到现在", recentDays: "最近几天" },
  ar: { journey: "مسارك", distribution: "توزيع التدريب", firstLogged: "أول حصة مسجّلة", sessionsAreProgress: "الجلسات التي تنهيها هي التقدم.", allTime: "منذ البداية", checkinShare: "عادات هذا الأسبوع", companionTotal: "منذ أن بدأت", recentDays: "الأيام الأخيرة" },
  hi: { journey: "आपकी यात्रा", distribution: "ट्रेनिंग का बंटवारा", firstLogged: "पहला दर्ज सत्र", sessionsAreProgress: "पूरी की गई ट्रेनिंग ही प्रगति है।", allTime: "अब तक", checkinShare: "इस हफ़्ते की आदतें", companionTotal: "शुरुआत से अब तक", recentDays: "हाल के दिन" },
} as const satisfies Record<Locale, ProgressCopy>;

export function progressCopy(locale: Locale): ProgressCopy {
  return copy[locale];
}
