import type {
  SkinCondition,
  ProductCategory,
  SkinType,
  Gender,
  MealQuality,
  SleepQuality,
} from "./types";

export const SKIN_CONDITIONS: { value: SkinCondition; label: string }[] = [
  { value: "dryness", label: "乾燥" },
  { value: "oiliness", label: "テカリ" },
  { value: "acne", label: "ニキビ" },
  { value: "redness", label: "赤み" },
  { value: "itchiness", label: "かゆみ" },
  { value: "dullness", label: "くすみ" },
  { value: "fine_lines", label: "小じわ" },
  { value: "pores", label: "毛穴" },
];

export const PRODUCT_CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: "cleanser", label: "クレンジング・洗顔" },
  { value: "toner", label: "化粧水" },
  { value: "serum", label: "美容液" },
  { value: "emulsion", label: "乳液" },
  { value: "cream", label: "クリーム" },
  { value: "sunscreen", label: "日焼け止め" },
  { value: "mask", label: "パック・マスク" },
  { value: "eye_cream", label: "アイクリーム" },
  { value: "oil", label: "オイル" },
  { value: "other", label: "その他" },
];

export const SKIN_TYPES: { value: SkinType; label: string }[] = [
  { value: "dry", label: "乾燥肌" },
  { value: "oily", label: "脂性肌" },
  { value: "combination", label: "混合肌" },
  { value: "sensitive", label: "敏感肌" },
  { value: "normal", label: "普通肌" },
];

export const GENDERS: { value: Gender; label: string }[] = [
  { value: "female", label: "女性" },
  { value: "male", label: "男性" },
  { value: "other", label: "その他" },
  { value: "prefer_not_to_say", label: "回答しない" },
];

export const MEAL_QUALITIES: { value: MealQuality; label: string }[] = [
  { value: "good", label: "良い" },
  { value: "average", label: "普通" },
  { value: "poor", label: "悪い" },
];

export const SLEEP_QUALITIES: { value: SleepQuality; label: string }[] = [
  { value: "good", label: "良い" },
  { value: "average", label: "普通" },
  { value: "poor", label: "悪い" },
];

export const OVERALL_SCORE_LABELS: Record<number, string> = {
  1: "とても悪い",
  2: "悪い",
  3: "普通",
  4: "良い",
  5: "とても良い",
};

export const SCORE_COLORS: Record<number, string> = {
  1: "bg-red-400",
  2: "bg-orange-400",
  3: "bg-yellow-400",
  4: "bg-green-400",
  5: "bg-emerald-500",
};
