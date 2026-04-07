"use server";

import { revalidatePath } from "next/cache";
import * as dailyLogApi from "@/app/api/daily-log";
import type { DailyLogFormData } from "@/lib/types";

export async function saveDailyLog(formData: DailyLogFormData) {
  const result = await dailyLogApi.upsertDailyLog(formData);

  if (!result.error) {
    revalidatePath("/home");
    revalidatePath("/calendar");
    revalidatePath("/daily-log");
  }

  return result;
}

export async function removeDailyLog(date: string) {
  const result = await dailyLogApi.deleteDailyLog(date);

  if (!result.error) {
    revalidatePath("/home");
    revalidatePath("/calendar");
    revalidatePath("/daily-log");
  }

  return result;
}
