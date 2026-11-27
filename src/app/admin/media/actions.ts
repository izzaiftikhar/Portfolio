"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

const BUCKET = "project-images";

export async function deleteMedia(path: string) {
  const supabase = await requireAdmin();

  if (!path || path.includes("..")) throw new Error("Invalid file path.");

  // Refuse to delete an image that a project still uses.
  const { data } = await supabase
    .from("projects")
    .select("title,cover_image,gallery");

  const rows = (data ?? []) as {
    title: string;
    cover_image: string | null;
    gallery: string[] | null;
  }[];

  const user = rows.find(
    (p) =>
      (p.cover_image ?? "").includes(path) ||
      (p.gallery ?? []).some((g) => g.includes(path))
  );
  if (user) throw new Error(`This image is used by "${user.title}".`);

  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/media");
}