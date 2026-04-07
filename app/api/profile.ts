import { createClient } from "@/lib/supabase/server";
import type { Profile, ProfileFormData } from "@/lib/types";

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("Error fetching profile:", error);
    return null;
  }

  return data as Profile;
}

export async function updateProfile(
  formData: ProfileFormData
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "認証されていません" };

  const { error } = await supabase
    .from("profiles")
    .update({
      nickname: formData.nickname || null,
      skin_type: formData.skin_type,
      birth_year: formData.birth_year,
      gender: formData.gender,
    })
    .eq("id", user.id);

  if (error) {
    console.error("Error updating profile:", error);
    return { error: "プロフィールの更新に失敗しました" };
  }

  return { error: null };
}
