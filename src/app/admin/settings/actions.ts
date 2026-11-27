"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { THEMES } from "@/lib/themes";
import { DEFAULT_HERO_CARD, DEFAULT_QUOTE_CARD } from "@/lib/settings";

function refresh() {
  updateTag("settings");
  revalidatePath("/admin/settings");
  revalidatePath("/");
}

export async function saveHero(formData: FormData) {
  const supabase = await requireAdmin();
  const text = (k: string) => String(formData.get(k) ?? "").trim();

  const phrases = text("phrases")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const stats: { value: string; label: string }[] = [];
  for (let i = 0; i < 4; i++) {
    const value = text(`stat_value_${i}`);
    const label = text(`stat_label_${i}`);
    if (value) stats.push({ value, label });
  }

  const { error } = await supabase.from("settings").upsert({
    id: 1,
    hero_eyebrow: text("eyebrow"),
    hero_phrases: phrases,
    hero_paragraph: text("paragraph"),
    hero_primary_label: text("primary") || "View projects",
    hero_secondary_label: text("secondary") || "Get in touch",
    hero_stats: stats,
    updated_at: new Date().toISOString(),
  });

  if (error) throw new Error(error.message);
  refresh();
}

export async function saveTheme(formData: FormData) {
  const supabase = await requireAdmin();
  const theme = String(formData.get("theme") ?? "");

  if (!THEMES.some((t) => t.id === theme)) return;

  const { error } = await supabase
    .from("settings")
    .upsert({ id: 1, theme, updated_at: new Date().toISOString() });

  if (error) throw new Error(error.message);
  refresh();
}

export async function addCv(title: string, path: string, url: string) {
  const supabase = await requireAdmin();

  const { count } = await supabase
    .from("cv_files")
    .select("id", { count: "exact", head: true })
    .eq("is_active", true);

  const { error } = await supabase.from("cv_files").insert({
    title: title.trim() || "CV",
    file_path: path,
    file_url: url,
    is_active: (count ?? 0) === 0,
  });

  if (error) throw new Error(error.message);
  refresh();
}

export async function setActiveCv(id: string) {
  const supabase = await requireAdmin();

  await supabase
    .from("cv_files")
    .update({ is_active: false })
    .eq("is_active", true);

  const { error } = await supabase
    .from("cv_files")
    .update({ is_active: true })
    .eq("id", id);

  if (error) throw new Error(error.message);
  refresh();
}

export async function renameCv(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();

  if (!id || !title) return;

  const { error } = await supabase
    .from("cv_files")
    .update({ title })
    .eq("id", id);

  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteCv(id: string, path: string) {
  const supabase = await requireAdmin();

  await supabase.storage.from("cv-files").remove([path]);

  const { error } = await supabase.from("cv_files").delete().eq("id", id);

  if (error) throw new Error(error.message);
  refresh();
}

export async function saveHeroCard(formData: FormData) {
  const supabase = await requireAdmin();
  const text = (k: string, max: number) =>
    String(formData.get(k) ?? "").trim().slice(0, max);

  const meta: { label: string; value: string }[] = [];

  for (let i = 0; i < 4; i++) {
    const label = text(`meta_label_${i}`, 24);
    const value = text(`meta_value_${i}`, 40);

    if (label && value) meta.push({ label, value });
  }

  // Only allow in-page, site-relative or https links.
  const rawHref = text("cta_href", 300);
  const ctaHref =
    rawHref.startsWith("#") ||
    rawHref.startsWith("/") ||
    rawHref.startsWith("https://")
      ? rawHref
      : DEFAULT_HERO_CARD.cta_href;

  const rawMode = text("avatar_mode", 10);
  const avatarMode =
    rawMode === "initials" || rawMode === "icon" || rawMode === "image"
      ? rawMode
      : DEFAULT_HERO_CARD.avatar_mode;

  // Avatar images must be https or site-relative.
  const rawAvatar = text("avatar_url", 500);
  const avatarUrl =
    rawAvatar.startsWith("https://") || rawAvatar.startsWith("/")
      ? rawAvatar
      : "";

  const { error } = await supabase.from("settings").upsert({
    id: 1,
    hero_card: {
      enabled: formData.get("enabled") === "on",
      tab: text("tab", 30),
      tab_dot: formData.get("tab_dot") === "on",
      initials: text("initials", 3).toUpperCase() || DEFAULT_HERO_CARD.initials,
      avatar_mode: avatarMode,
      avatar_url: avatarUrl,
      show_verified: formData.get("show_verified") === "on",
      name: text("name", 60) || DEFAULT_HERO_CARD.name,
      title: text("title", 60) || DEFAULT_HERO_CARD.title,
      meta,
      description: text("description", 300),
      footer_value: text("footer_value", 40),
      footer_label: text("footer_label", 60),
      cta_label: text("cta_label", 24) || DEFAULT_HERO_CARD.cta_label,
      cta_href: ctaHref,
    },
    updated_at: new Date().toISOString(),
  });

  if (error) throw new Error(error.message);
  refresh();
}

export async function resetHeroCard() {
  const supabase = await requireAdmin();

  const { error } = await supabase.from("settings").upsert({
    id: 1,
    hero_card: DEFAULT_HERO_CARD,
    updated_at: new Date().toISOString(),
  });

  if (error) throw new Error(error.message);
  refresh();
}

export async function saveQuoteCard(formData: FormData) {
  const supabase = await requireAdmin();

  const quote = String(formData.get("quote") ?? "")
    .trim()
    .slice(0, 500);

  const { error } = await supabase.from("settings").upsert({
    id: 1,
    quote_card: {
      enabled: formData.get("enabled") === "on",
      quote: quote || DEFAULT_QUOTE_CARD.quote,
    },
    updated_at: new Date().toISOString(),
  });

  if (error) throw new Error(error.message);
  refresh();
}

export async function resetQuoteCard() {
  const supabase = await requireAdmin();

  const { error } = await supabase.from("settings").upsert({
    id: 1,
    quote_card: DEFAULT_QUOTE_CARD,
    updated_at: new Date().toISOString(),
  });

  if (error) throw new Error(error.message);
  refresh();
}