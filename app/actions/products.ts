"use server";

import { revalidatePath } from "next/cache";
import * as productsApi from "@/app/api/products";
import type { ProductFormData } from "@/lib/types";

export async function addProduct(formData: ProductFormData) {
  const result = await productsApi.createProduct(formData);

  if (!result.error) {
    revalidatePath("/products");
  }

  return result;
}

export async function editProduct(id: string, formData: ProductFormData) {
  const result = await productsApi.updateProduct(id, formData);

  if (!result.error) {
    revalidatePath("/products");
  }

  return result;
}

export async function removeProduct(id: string) {
  const result = await productsApi.deleteProduct(id);

  if (!result.error) {
    revalidatePath("/products");
  }

  return result;
}

export async function toggleProduct(id: string, isActive: boolean) {
  const result = await productsApi.toggleProductActive(id, isActive);

  if (!result.error) {
    revalidatePath("/products");
  }

  return result;
}
