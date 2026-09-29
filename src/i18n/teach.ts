import { WORKOUT_LIMITS, type SetIssue } from "@/engines/load-rules";
import type { Locale } from "@/i18n/locales";
import { urTeach } from "./ur";

type Teach = {
  primary: string;
  accessory: string;
  backAccessory: string;
  armAccessory: string;
  coreAccessory: string;
  newLifter: string;
  someExperience: string;
  experienced: string;
  experience: string;
  myGym: string;
  homeGym: string;
  addHome: string;
  customName: string;
  allowInPlans: string;
  addCustom: string;
  needCustom: string;
  movement: string;
  muscle: string;
  equipment: string;
  detailedGuide: string;
  basicGuide: string;
  whyAccessory: string;
  whyHere: string;
  armChip: string;
  coreChip: string;
  backChip: string;
  search: string;
  previous: string;
  today: string;
  set: string;
  useThis: string;
  mistakes: string;
  cancelFast: string;
  perSide: string;
  perSideMark: string;
  switchAsk: string;
  switchAfter: string;
  switchCancel: string;
  lastUpTo: string;
  addressAsk: string;
  preferNot: string;
  workoutList: string;
  weightNegative: string;
  weightBounds: string;
  weightMaxDumbbell: string;
  weightMaxSupported: string;
  repsAtLeast: string;
  repsMax: string;
  weightStep: string;
  noExternalWeight: string;
  durationRange: string;
  howTo: string;
  findMachine: string;
  keyCues: string;
  moreDetails: string;
  enlarge: string;
  close: string;
  next: string;
};

const EN: Teach = {
  primary: "Main",
  accessory: "Accessory",
  backAccessory: "Upper-back accessory",
  armAccessory: "Arm accessory",
  coreAccessory: "Core accessory",
  newLifter: "New to lifting",
  someExperience: "Some experience",
  experienced: "Experienced",
  experience: "Training experience",
  myGym: "My Gym",
  homeGym: "Home",
  addHome: "Add home",
  customName: "My gym's machine",
  allowInPlans: "Allow in generated workouts",
  addCustom: "Add my exercise",
  needCustom: "To use it in a plan, choose a movement, a muscle, and equipment.",
  movement: "Movement",
  muscle: "Muscle",
  equipment: "Equipment",
  detailedGuide: "Detailed form guide",
  basicGuide: "Basic movement guidance",
  whyAccessory: "Added after the main lifts.",
  whyHere: "Why it's here",
  armChip: "Arm",
  coreChip: "Core",
  backChip: "Back",
  search: "Search exercises",
  previous: "Previous",
  today: "Today",
  set: "Set",
  useThis: "Use this weight",
  mistakes: "Avoid",
  cancelFast: "Cancel this fast",
  perSide: "Weight is for one side. Repeat the set on the other side.",
  perSideMark: "/ side",
  switchAsk: "You are training now. Switch gyms for the next workout?",
  switchAfter: "Switch after this workout",
  switchCancel: "Cancel",
  lastUpTo: "Last workout: up to",
  addressAsk: "How should GymFlow address you?",
  preferNot: "Prefer not to say",
  workoutList: "This workout",
  weightNegative: "Weight cannot be negative.",
  weightBounds: "Use {min}–{max} kg.",
  weightMaxDumbbell: "Maximum allowed for dumbbell exercises is {max} kg.",
  weightMaxSupported: "Maximum weight currently supported is {max} kg.",
  repsAtLeast: "Enter at least 1 rep.",
  repsMax: "Maximum is {max} reps per set.",
  weightStep: "Use steps of {step} kg.",
  noExternalWeight: "This exercise does not use an external weight.",
  durationRange: "Duration must be between {min} and {max} minutes.",
  howTo: "How to do it",
  findMachine: "Find this machine",
  keyCues: "Key cues",
  moreDetails: "Show detailed instructions",
  enlarge: "Tap to view steps",
  close: "Close",
  next: "Next",
};

const JA: Teach = {
  primary: "メイン",
  accessory: "追加",
  backAccessory: "上背の追加",
  armAccessory: "腕の追加",
  coreAccessory: "体幹の追加",
  newLifter: "はじめて",
  someExperience: "少し経験あり",
  experienced: "経験あり",
  experience: "経験",
  myGym: "ジム",
  homeGym: "家",
  addHome: "家を追加",
  customName: "このジムのマシン",
  allowInPlans: "自動プランに入れる",
  addCustom: "自分の種目を追加",
  needCustom: "プランに入れるには、動作・筋肉・器具を選んでください。",
  movement: "動作",
  muscle: "筋肉",
  equipment: "器具",
  detailedGuide: "確認済みのフォーム",
  basicGuide: "基本の動き",
  whyAccessory: "メインの種目のあとに足しています。",
  whyHere: "入っている理由",
  armChip: "腕",
  coreChip: "体幹",
  backChip: "背中",
  search: "種目を検索",
  previous: "前回",
  today: "今日",
  set: "セット",
  useThis: "この重量を使う",
  mistakes: "避けること",
  cancelFast: "この断食を取り消す",
  perSide: "片側の重量です。反対側も同じセットをします。",
  perSideMark: "/ 片側",
  switchAsk: "今トレーニング中です。次のワークアウトからジムを切り替えますか？",
  switchAfter: "このワークアウトのあと切り替える",
  switchCancel: "キャンセル",
  lastUpTo: "前回の最大",
  addressAsk: "どの呼び方がよいですか？",
  preferNot: "答えない",
  workoutList: "今日の種目",
  weightNegative: "重量は0未満にできません。",
  weightBounds: "{min}〜{max} kg の範囲で入れてください。",
  weightMaxDumbbell: "ダンベルは {max} kg までです。",
  weightMaxSupported: "いま設定できる最大重量は {max} kg です。",
  repsAtLeast: "1回以上入れてください。",
  repsMax: "1セットの最大は {max} 回です。",
  weightStep: "{step} kg ずつ入れてください。",
  noExternalWeight: "この種目に外部の重量はありません。",
  durationRange: "時間は {min}〜{max} 分です。",
  howTo: "やり方",
  findMachine: "この器具を探す",
  keyCues: "要点",
  moreDetails: "詳しい説明",
  enlarge: "タップして手順を見る",
  close: "閉じる",
  next: "次へ",
};

export function describeSetError(locale: Locale, issue: SetIssue, equipmentType?: string): string {
  const copy = teachCopy(locale);
  const limit = String(issue.limit ?? "");
  if (issue.field === "duration") {
    return copy.durationRange.replace("{min}", String(WORKOUT_LIMITS.durationMinutes.min)).replace("{max}", String(WORKOUT_LIMITS.durationMinutes.max));
  }
  if (issue.code === "negative") return copy.weightNegative;
  if ((issue.field === "weight" || issue.field === "assistance") && (issue.code === "above_max" || issue.code === "below_min")) {
    const min = issue.code === "below_min" ? limit : "1";
    const max = issue.code === "above_max" ? limit : "200";
    return copy.weightBounds.replace("{min}", min).replace("{max}", max);
  }
  if (issue.code === "external") return copy.noExternalWeight;
  if (issue.code === "increment") return copy.weightStep.replace("{step}", limit);
  if (issue.field === "reps" && issue.code === "below_min") return copy.repsAtLeast;
  if (issue.field === "reps" && issue.code === "above_max") return copy.repsMax.replace("{max}", limit);
  if (issue.code === "above_max" && equipmentType === "dumbbell") return copy.weightMaxDumbbell.replace("{max}", limit);
  if (issue.code === "above_max") return copy.weightMaxSupported.replace("{max}", limit);
  if (issue.code === "below_min") return copy.repsAtLeast;
  return copy.weightMaxSupported.replace("{max}", limit);
}

const UR: Teach = urTeach;

export function teachCopy(locale: Locale): Teach {
  if (locale === "ja") return JA;
  if (locale === "ur") return UR;
  return EN;
}
