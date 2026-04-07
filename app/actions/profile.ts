"use server";

import { revalidatePath } from "next/cache";
import * as profileApi from "@/app/api/profile";
import type { ProfileFormData } from "@/lib/types";

export async function saveProfile(formData: ProfileFormData) {
  const result = await profileApi.updateProfile(formData);

  if (!result.error) {
    revalidatePath("/profile");
    revalidatePath("/home");
  }

  return result;
}
