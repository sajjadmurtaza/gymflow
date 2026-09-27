import type { Locale } from "@/i18n/locales";

export type ProgressCopy = {
  journey: string;
  distribution: string;
  firstLogged: string;
  sessionsAreProgress: string;
  allTime: string;
  checkinShare: string;
  companionTotal: string;
};

const copy = {
  en: { journey: "Your journey", distribution: "Training distribution", firstLogged: "First session logged", sessionsAreProgress: "Finished sessions are the progress.", allTime: "All time", checkinShare: "Enabled check-ins", companionTotal: "Daily companion completion" },
  es: { journey: "Tu camino", distribution: "Distribución del entrenamiento", firstLogged: "Primera sesión registrada", sessionsAreProgress: "Las sesiones que terminas son el progreso.", allTime: "Todo el tiempo", checkinShare: "Registros activos", companionTotal: "Avance diario del día" },
  fr: { journey: "Votre parcours", distribution: "Répartition de l'entraînement", firstLogged: "Première séance enregistrée", sessionsAreProgress: "Les séances terminées sont le progrès.", allTime: "Depuis le début", checkinShare: "Points activés", companionTotal: "Suivi quotidien" },
  de: { journey: "Dein Weg", distribution: "Trainingsverteilung", firstLogged: "Erste Einheit gespeichert", sessionsAreProgress: "Beendete Einheiten sind der Fortschritt.", allTime: "Gesamt", checkinShare: "Aktive Einträge", companionTotal: "Täglicher Abschluss" },
  pt: { journey: "Sua jornada", distribution: "Distribuição do treino", firstLogged: "Primeira sessão registrada", sessionsAreProgress: "As sessões concluídas são o progresso.", allTime: "Desde o início", checkinShare: "Registros ativos", companionTotal: "Conclusão diária" },
  ja: { journey: "あなたの記録", distribution: "トレーニングの配分", firstLogged: "最初の記録", sessionsAreProgress: "終えたセッションが進歩です。", allTime: "これまでの合計", checkinShare: "有効な記録", companionTotal: "日々の完了" },
  ko: { journey: "나의 기록", distribution: "운동 분포", firstLogged: "첫 기록", sessionsAreProgress: "끝낸 운동이 기록입니다.", allTime: "전체", checkinShare: "켠 기록", companionTotal: "하루 완료" },
  zh: { journey: "你的旅程", distribution: "训练分布", firstLogged: "第一次记录", sessionsAreProgress: "完成的训练就是进步。", allTime: "至今", checkinShare: "已开启的记录", companionTotal: "每日完成" },
  ar: { journey: "مسارك", distribution: "توزيع التدريب", firstLogged: "أول حصة مسجّلة", sessionsAreProgress: "الجلسات التي تنهيها هي التقدم.", allTime: "منذ البداية", checkinShare: "العناصر المفعّلة", companionTotal: "إكمال اليوم" },
  hi: { journey: "आपकी यात्रा", distribution: "ट्रेनिंग का बंटवारा", firstLogged: "पहला दर्ज सत्र", sessionsAreProgress: "पूरी की गई ट्रेनिंग ही प्रगति है।", allTime: "अब तक", checkinShare: "जो चालू हैं", companionTotal: "रोज़ की पूर्ति" },
} as const satisfies Record<Locale, ProgressCopy>;

export function progressCopy(locale: Locale): ProgressCopy {
  return copy[locale];
}
