import type { Locale } from "@/i18n/locales";
import { urStates } from "./ur";

export type StateCopy = {
  progressEmptyTitle: string;
  progressEmptyBody: string;
  visualUnavailable: string;
};

const copy = {
  en: {
    progressEmptyTitle: "Your progress starts here",
    progressEmptyBody: "Complete your first workout to unlock strength trends.",
    visualUnavailable: "Exercise visual unavailable",
  },
  es: {
    progressEmptyTitle: "Tu progreso empieza aquí",
    progressEmptyBody: "Termina tu primer entreno para ver cómo sube la carga.",
    visualUnavailable: "La imagen del ejercicio no está disponible",
  },
  fr: {
    progressEmptyTitle: "Votre progression commence ici",
    progressEmptyBody: "Terminez votre première séance pour voir la charge évoluer.",
    visualUnavailable: "Visuel de l'exercice indisponible",
  },
  de: {
    progressEmptyTitle: "Dein Fortschritt beginnt hier",
    progressEmptyBody: "Schließe das erste Training ab, um die Belastung zu sehen.",
    visualUnavailable: "Übungsbild nicht verfügbar",
  },
  pt: {
    progressEmptyTitle: "Seu progresso começa aqui",
    progressEmptyBody: "Conclua o primeiro treino para ver a carga subir.",
    visualUnavailable: "Imagem do exercício indisponível",
  },
  ja: {
    progressEmptyTitle: "記録はここから",
    progressEmptyBody: "最初のワークアウトを終えると、重量の変化が見えます。",
    visualUnavailable: "種目の画像を表示できません",
  },
  ko: {
    progressEmptyTitle: "기록은 여기서 시작됩니다",
    progressEmptyBody: "첫 운동을 마치면 중량 변화를 볼 수 있습니다.",
    visualUnavailable: "운동 이미지를 불러올 수 없습니다",
  },
  zh: {
    progressEmptyTitle: "进步从这里开始",
    progressEmptyBody: "完成第一次训练后，才能看到重量变化。",
    visualUnavailable: "动作图片暂时无法显示",
  },
  ar: {
    progressEmptyTitle: "تقدّمك يبدأ هنا",
    progressEmptyBody: "أنهِ أول تمرين لترى كيف يتغيّر الوزن.",
    visualUnavailable: "صورة التمرين غير متاحة",
  },
  hi: {
    progressEmptyTitle: "तरक्की यहीं से शुरू होती है",
    progressEmptyBody: "पहला वर्कआउट पूरा करें, तब वज़न का बदलाव दिखेगा.",
    visualUnavailable: "व्यायाम की तस्वीर उपलब्ध नहीं",
  },
  ur: urStates,
} as const satisfies Record<Locale, StateCopy>;

export function stateCopy(locale: Locale): StateCopy {
  return copy[locale];
}
