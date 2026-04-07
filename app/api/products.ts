import { createClient } from "@/lib/supabase/server";
import type { Product, ProductFormData } from "@/lib/types";

export async function getProducts(
  activeOnly = false
): Promise<Product[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  let query = supabase
    .from("products")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (activeOnly) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching products:", error);
    return [];
  }

  return data as Product[];
}

export async function getProduct(id: string): Promise<Product | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error) {
    console.error("Error fetching product:", error);
    return null;
  }

  return data as Product;
}

export async function createProduct(
  formData: ProductFormData
): Promise<{ data: Product | null; error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "認証されていません" };

  const { data, error } = await supabase
    .from("products")
    .insert({
      user_id: user.id,
      name: formData.name,
      brand: formData.brand || null,
      category: formData.category,
      rating: formData.rating,
      review: formData.review || null,
      opened_at: formData.opened_at || null,
      expires_at: formData.expires_at || null,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating product:", error);
    return { data: null, error: "製品の登録に失敗しました" };
  }

  return { data: data as Product, error: null };
}

export async function updateProduct(
  id: string,
  formData: ProductFormData
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "認証されていません" };

  const { error } = await supabase
    .from("products")
    .update({
      name: formData.name,
      brand: formData.brand || null,
      category: formData.category,
      rating: formData.rating,
      review: formData.review || null,
      opened_at: formData.opened_at || null,
      expires_at: formData.expires_at || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error updating product:", error);
    return { error: "製品の更新に失敗しました" };
  }

  return { error: null };
}

export async function deleteProduct(
  id: string
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "認証されていません" };

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting product:", error);
    return { error: "製品の削除に失敗しました" };
  }

  return { error: null };
}

export async function toggleProductActive(
  id: string,
  isActive: boolean
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "認証されていません" };

  const { error } = await supabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error toggling product:", error);
    return { error: "製品の更新に失敗しました" };
  }

  return { error: null };
}
