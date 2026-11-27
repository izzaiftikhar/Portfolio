"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

function parse(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  return {
    role: text("role"),
    company: text("company"),
    location: text("location") || null,
    period: text("period") || null,
    description: text("description") || null,
    technologies: text("technologies")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
    published: formData.get("published") === "on",
  };
}

function refresh() {
  revalidatePath("/admin/experience");
  revalidatePath("/");
}

export async function createExperience(formData: FormData) {
  const supabase = await requireAdmin();
  const values = parse(formData);
  if (!values.role || !values.company) return;

  const { error } = await supabase.from("experience").insert(values);
  if (error) throw new Error(error.message);
  refresh();
}

export async function updateExperience(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const values = parse(formData);
  if (!id || !values.role || !values.company) return;

  const { error } = await supabase
    .from("experience")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteExperience(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const { error } = await supabase.from("experience").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}