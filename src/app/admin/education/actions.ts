"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

function parse(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  return {
    institution: text("institution"),
    degree: text("degree") || null,
    period: text("period") || null,
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
    published: formData.get("published") === "on",
  };
}

function refresh() {
  revalidatePath("/admin/education");
  revalidatePath("/");
}

export async function createEducation(formData: FormData) {
  const supabase = await requireAdmin();
  const values = parse(formData);
  if (!values.institution) return;
  const { error } = await supabase.from("education").insert(values);
  if (error) throw new Error(error.message);
  refresh();
}

export async function updateEducation(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const values = parse(formData);
  if (!id || !values.institution) return;
  const { error } = await supabase
    .from("education")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteEducation(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const { error } = await supabase.from("education").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}