// ===== User Profile =====
export type SkinType = "dry" | "oily" | "combination" | "sensitive" | "normal";
export type Gender = "male" | "female" | "other" | "prefer_not_to_say";

export interface Profile {
  id: string;
  nickname: string | null;
  avatar_url: string | null;
  skin_type: SkinType | null;
  birth_year: number | null;
  gender: Gender | null;
  created_at: string;
  updated_at: string;
}

// ===== Daily Log =====
export type SkinCondition =
  | "dryness"
  | "oiliness"
  | "acne"
  | "redness"
  | "itchiness"
  | "dullness"
  | "fine_lines"
  | "pores";

export type MealQuality = "good" | "average" | "poor";
export type SleepQuality = "good" | "average" | "poor";
export type OverallSkinScore = 1 | 2 | 3 | 4 | 5;

export interface DailyLog {
  id: string;
  user_id: string;
  log_date: string;
  overall_score: OverallSkinScore | null;
  skin_conditions: SkinCondition[];
  notes: string | null;
  water_intake_ml: number | null;
  sleep_hours: number | null;
  sleep_quality: SleepQuality | null;
  meal_quality: MealQuality | null;
  meal_notes: string | null;
  weather: string | null;
  temperature: number | null;
  humidity: number | null;
  created_at: string;
  updated_at: string;
}

// ===== Skincare Record (part of daily log) =====
export type RoutineTime = "morning" | "evening";

export interface SkincareRecord {
  id: string;
  daily_log_id: string;
  product_id: string | null;
  product_name: string;
  routine_time: RoutineTime;
  order_index: number;
  created_at: string;
}

// ===== Product =====
export type ProductCategory =
  | "cleanser"
  | "toner"
  | "serum"
  | "emulsion"
  | "cream"
  | "sunscreen"
  | "mask"
  | "eye_cream"
  | "oil"
  | "other";

export interface Product {
  id: string;
  user_id: string;
  name: string;
  brand: string | null;
  category: ProductCategory;
  rating: number | null;
  review: string | null;
  opened_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

// ===== Form types =====
export interface DailyLogFormData {
  log_date: string;
  overall_score: OverallSkinScore | null;
  skin_conditions: SkinCondition[];
  notes: string;
  water_intake_ml: number | null;
  sleep_hours: number | null;
  sleep_quality: SleepQuality | null;
  meal_quality: MealQuality | null;
  meal_notes: string;
  skincare_morning: SkincareRecordInput[];
  skincare_evening: SkincareRecordInput[];
}

export interface SkincareRecordInput {
  product_id: string | null;
  product_name: string;
}

export interface ProductFormData {
  name: string;
  brand: string;
  category: ProductCategory;
  rating: number | null;
  review: string;
  opened_at: string;
  expires_at: string;
}

export interface ProfileFormData {
  nickname: string;
  skin_type: SkinType | null;
  birth_year: number | null;
  gender: Gender | null;
}
