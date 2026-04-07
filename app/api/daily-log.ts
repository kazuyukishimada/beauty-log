import { createClient } from "@/lib/supabase/server";
import type { DailyLog, DailyLogFormData, SkincareRecord } from "@/lib/types";

export async function getDailyLog(
  date: string
): Promise<(DailyLog & { skincare_records: SkincareRecord[] }) | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("daily_logs")
    .select("*, skincare_records(*)")
    .eq("user_id", user.id)
    .eq("log_date", date)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // Not found
    console.error("Error fetching daily log:", error);
    return null;
  }

  return data as DailyLog & { skincare_records: SkincareRecord[] };
}

export async function getDailyLogs(
  startDate: string,
  endDate: string
): Promise<DailyLog[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("daily_logs")
    .select("*")
    .eq("user_id", user.id)
    .gte("log_date", startDate)
    .lte("log_date", endDate)
    .order("log_date", { ascending: true });

  if (error) {
    console.error("Error fetching daily logs:", error);
    return [];
  }

  return data as DailyLog[];
}

export async function upsertDailyLog(
  formData: DailyLogFormData
): Promise<{ data: DailyLog | null; error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "認証されていません" };

  // Upsert the daily log
  const { data: log, error: logError } = await supabase
    .from("daily_logs")
    .upsert(
      {
        user_id: user.id,
        log_date: formData.log_date,
        overall_score: formData.overall_score,
        skin_conditions: formData.skin_conditions,
        notes: formData.notes || null,
        water_intake_ml: formData.water_intake_ml,
        sleep_hours: formData.sleep_hours,
        sleep_quality: formData.sleep_quality,
        meal_quality: formData.meal_quality,
        meal_notes: formData.meal_notes || null,
      },
      { onConflict: "user_id,log_date" }
    )
    .select()
    .single();

  if (logError) {
    console.error("Error upserting daily log:", logError);
    return { data: null, error: "ログの保存に失敗しました" };
  }

  // Delete existing skincare records and re-insert
  await supabase
    .from("skincare_records")
    .delete()
    .eq("daily_log_id", log.id);

  const skincareRecords = [
    ...formData.skincare_morning.map((r, i) => ({
      daily_log_id: log.id,
      product_id: r.product_id || null,
      product_name: r.product_name,
      routine_time: "morning" as const,
      order_index: i,
    })),
    ...formData.skincare_evening.map((r, i) => ({
      daily_log_id: log.id,
      product_id: r.product_id || null,
      product_name: r.product_name,
      routine_time: "evening" as const,
      order_index: i,
    })),
  ].filter((r) => r.product_name.trim() !== "");

  if (skincareRecords.length > 0) {
    const { error: recordsError } = await supabase
      .from("skincare_records")
      .insert(skincareRecords);

    if (recordsError) {
      console.error("Error inserting skincare records:", recordsError);
      return { data: log as DailyLog, error: "スキンケア記録の保存に失敗しました" };
    }
  }

  return { data: log as DailyLog, error: null };
}

export async function deleteDailyLog(
  date: string
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "認証されていません" };

  const { error } = await supabase
    .from("daily_logs")
    .delete()
    .eq("user_id", user.id)
    .eq("log_date", date);

  if (error) {
    console.error("Error deleting daily log:", error);
    return { error: "ログの削除に失敗しました" };
  }

  return { error: null };
}
