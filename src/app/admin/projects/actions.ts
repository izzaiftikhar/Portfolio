"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ProjectInput = {
  title: string;
  slug: string;
  summary: string;
  description: string;
  category: string;
  technologies: string[];
  cover_image: string;
  gallery: string[];
  github_url: string;
  live_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

type ActionResult =
  | { success: true; id?: string }
  | { success: false; error: string };

async function getAdminClient() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase: null, error: "You must sign in first." };
  }

  if (user.app_metadata?.portfolio_admin !== true) {
    return { supabase: null, error: "Administrator access required." };
  }

  return { supabase, error: null };
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function validateProject(input: ProjectInput): string | null {
  if (!input || typeof input !== "object") {
    return "Invalid project data.";
  }

  const stringFields = [
    input.title,
    input.slug,
    input.summary,
    input.description,
    input.category,
    input.cover_image,
    input.github_url,
    input.live_url,
  ];

  if (!stringFields.every((value) => typeof value === "string")) {
    return "Invalid project field values.";
  }

  if (
    !Array.isArray(input.technologies) ||
    !input.technologies.every(
      (value) => typeof value === "string" && value.length <= 80
    )
  ) {
    return "Invalid technologies list.";
  }

  if (
    !Array.isArray(input.gallery) ||
    !input.gallery.every((value) => typeof value === "string")
  ) {
    return "Invalid gallery images.";
  }

  if (
    typeof input.featured !== "boolean" ||
    typeof input.published !== "boolean" ||
    !Number.isInteger(input.sort_order)
  ) {
    return "Invalid project settings.";
  }

  if (!input.title.trim()) {
    return "Project title is required.";
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) {
    return "Use a valid lowercase slug with hyphens only.";
  }

  if (!isValidHttpUrl(input.cover_image)) {
    return "The cover image URL is invalid.";
  }

  if (!input.gallery.every(isValidHttpUrl)) {
    return "One or more gallery image URLs are invalid.";
  }

  if (!isValidHttpUrl(input.github_url)) {
    return "The GitHub URL is invalid.";
  }

  if (!isValidHttpUrl(input.live_url)) {
    return "The live project URL is invalid.";
  }

  if (input.title.length > 150 || input.slug.length > 160) {
    return "The title or slug is too long.";
  }

  if (input.summary.length > 500 || input.description.length > 20000) {
    return "The project text exceeds the allowed length.";
  }

  if (input.technologies.length > 30) {
    return "A project can have at most 30 technologies.";
  }

  if (input.gallery.length > 20) {
    return "A project can have at most 20 gallery images.";
  }

  if (input.gallery.some((url) => !isValidHttpUrl(url))) {
    return "One or more gallery image URLs are invalid.";
  }

  if (input.sort_order < 0 || input.sort_order > 100000) {
    return "Invalid project ordering value.";
  }

  return null;
}
function revalidateProjectPages() {
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/projects/[slug]", "page");
}

export async function createProject(
  input: ProjectInput
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, error: error ?? "Unauthorized." };
  }

  const validationError = validateProject(input);

  if (validationError) {
    return { success: false, error: validationError };
  }

  const { data, error: insertError } = await supabase
    .from("projects")
    .insert({
      title: input.title.trim(),
      slug: input.slug.trim(),
      summary: input.summary.trim() || null,
      description: input.description.trim() || null,
      category: input.category.trim() || null,
      technologies: input.technologies,
      cover_image: input.cover_image || null,
      gallery: input.gallery,
      github_url: input.github_url || null,
      live_url: input.live_url || null,
      featured: input.featured,
      published: input.published,
      sort_order: input.sort_order,
    })
    .select("id")
    .single();

  if (insertError) {
    return { success: false, error: insertError.message };
  }

  revalidateProjectPages();

  return { success: true, id: data.id };
}

export async function updateProject(
  id: string,
  input: ProjectInput
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, error: error ?? "Unauthorized." };
  }

  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return { success: false, error: "Invalid project ID." };
  }

  const validationError = validateProject(input);

  if (validationError) {
    return { success: false, error: validationError };
  }

  const { error: updateError } = await supabase
    .from("projects")
    .update({
      title: input.title.trim(),
      slug: input.slug.trim(),
      summary: input.summary.trim() || null,
      description: input.description.trim() || null,
      category: input.category.trim() || null,
      technologies: input.technologies,
      cover_image: input.cover_image || null,
      gallery: input.gallery,
      github_url: input.github_url || null,
      live_url: input.live_url || null,
      featured: input.featured,
      published: input.published,
      sort_order: input.sort_order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  revalidateProjectPages();

  return { success: true, id };
}

export async function deleteProject(
  id: string
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, error: error ?? "Unauthorized." };
  }

  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return { success: false, error: "Invalid project ID." };
  }

  const { error: deleteError } = await supabase
    .from("projects")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return { success: false, error: deleteError.message };
  }

  revalidateProjectPages();

  return { success: true };
}

export async function setProjectPublished(
  id: string,
  published: boolean
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, error: error ?? "Unauthorized." };
  }

  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return { success: false, error: "Invalid project ID." };
  }

  const { error: updateError } = await supabase
    .from("projects")
    .update({
      published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  revalidateProjectPages();

  return { success: true, id };
}