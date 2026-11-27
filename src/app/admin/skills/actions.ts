"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

// A Simple Icons name (SiPython), a generic icon (generic:bug) or an https image.
const ICON_PATTERN = /^(Si[A-Za-z0-9]+|generic:[a-z]+|https:\/\/\S+)$/;

function parseIcon(raw: FormDataEntryValue | null) {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  if (value.length > 400 || !ICON_PATTERN.test(value)) {
    throw new Error(
      "Icon must be a Simple Icons name (e.g. SiPython), generic:name, or an https:// image link."
    );
  }
  return value;
}

function parse(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    category: String(formData.get("category") ?? "").trim() || null,
    level: String(formData.get("level") ?? "").trim() || null,
    icon: parseIcon(formData.get("icon")),
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
    visible: formData.get("visible") === "on",
  };
}

function refresh() {
  revalidatePath("/admin/skills");
  revalidatePath("/");
}

export async function createSkill(formData: FormData) {
  const supabase = await requireAdmin();
  const values = parse(formData);
  if (!values.name) return;

  const { error } = await supabase.from("skills").insert(values);
  if (error) throw new Error(error.message);
  refresh();
}

export async function updateSkill(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const values = parse(formData);
  if (!id || !values.name) return;

  const { error } = await supabase
    .from("skills")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteSkill(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const { error } = await supabase.from("skills").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function saveExploring(formData: FormData) {
  const supabase = await requireAdmin();

  const items = [
    ...new Set(
      String(formData.get("exploring") ?? "")
        .split("\n")
        .map((line) => line.trim().slice(0, 60))
        .filter(Boolean)
    ),
  ].slice(0, 12);

  const { error } = await supabase.from("settings").upsert({
    id: 1,
    exploring: items,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  refresh();
}