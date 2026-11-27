"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

export async function saveAbout(formData: FormData) {
  const supabase = await requireAdmin();
  const heading = String(formData.get("heading") ?? "").trim() || "About";
  const body = String(formData.get("body") ?? "").trim();

  const { data: existing } = await supabase
    .from("about")
    .select("id")
    .limit(1)
    .maybeSingle();

  const { error } = existing
    ? await supabase
        .from("about")
        .update({ heading, body, updated_at: new Date().toISOString() })
        .eq("id", existing.id)
    : await supabase.from("about").insert({ heading, body });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/about");
  revalidatePath("/");
}