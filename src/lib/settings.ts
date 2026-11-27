import { cacheLife, cacheTag } from "next/cache";
import { createServerClient } from "@supabase/ssr";

export type HeroStat = { value: string; label: string };
export type HeroCardMeta = { label: string; value: string };
export type AvatarMode = "initials" | "icon" | "image";

export type HeroCardData = {
  enabled: boolean;
  tab: string;
  tab_dot: boolean;
  initials: string;
  avatar_mode: AvatarMode;
  avatar_url: string;
  show_verified: boolean;
  name: string;
  title: string;
  meta: HeroCardMeta[];
  description: string;
  footer_value: string;
  footer_label: string;
  cta_label: string;
  cta_href: string;
};

export type QuoteCardData = {
  enabled: boolean;
  quote: string;
};

export type SiteSettings = {
  hero_eyebrow: string;
  hero_phrases: string[];
  hero_paragraph: string;
  hero_primary_label: string;
  hero_secondary_label: string;
  hero_stats: HeroStat[];
  hero_card: HeroCardData;
  quote_card: QuoteCardData;
  theme: string;
};

export const DEFAULT_HERO_CARD: HeroCardData = {
  enabled: true,
  tab: "FULL-STACK DEVELOPER",
  tab_dot: false,
  initials: "IZ",
  avatar_mode: "icon",
  avatar_url: "",
  show_verified: false,
  name: "Izza Iftikhar",
  title: "Web Developer",
  meta: [
    { label: "Focus", value: "Full-Stack" },
    { label: "Stack", value: "Next.js . Flask" },
    { label: "Backend", value: "Python . APIs" },
  ],
  description:
    "CS student & Web Developer building full-stack applications, REST APIs, database-driven platforms & digital experiences.",
  footer_value: "Open To Work",
  footer_label: "",
  cta_label: "Let's talk",
  cta_href: "#contact",
};

export const DEFAULT_QUOTE_CARD: QuoteCardData = {
  enabled: true,
  quote: "Build quietly. Let the work be loud.",
};

export const DEFAULT_SETTINGS: SiteSettings = {
  hero_eyebrow: "Izza Iftikhar · Python & web developer",
  hero_phrases: ["Building things with purpose."],
  hero_paragraph:
    "Computer science student working with Flask, REST APIs, JWT authentication, databases and role-based access.",
  hero_primary_label: "View projects",
  hero_secondary_label: "Get in touch",
  hero_stats: [],
  hero_card: DEFAULT_HERO_CARD,
  quote_card: DEFAULT_QUOTE_CARD,
  theme: "classic",
};

// Public, cookie-free client so these reads can be cached.
function publicClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
}

function parseHeroCard(raw: unknown): HeroCardData {
  if (!raw || typeof raw !== "object") return DEFAULT_HERO_CARD;

  const c = raw as Record<string, unknown>;
  const str = (v: unknown, fallback: string) =>
    typeof v === "string" && v.trim() ? v : fallback;
  const strAllowEmpty = (v: unknown, fallback: string) =>
    typeof v === "string" ? v : fallback;
  const bool = (v: unknown, fallback: boolean) =>
    typeof v === "boolean" ? v : fallback;

  const meta = Array.isArray(c.meta)
    ? c.meta
        .map((m) => {
          const row = (m ?? {}) as Record<string, unknown>;
          return {
            label: String(row.label ?? "").trim(),
            value: String(row.value ?? "").trim(),
          };
        })
        .filter((m) => m.label && m.value)
        .slice(0, 4)
    : DEFAULT_HERO_CARD.meta;

  const mode: AvatarMode =
    c.avatar_mode === "initials" ||
    c.avatar_mode === "icon" ||
    c.avatar_mode === "image"
      ? c.avatar_mode
      : DEFAULT_HERO_CARD.avatar_mode;

  return {
    enabled: c.enabled !== false,
    tab: strAllowEmpty(c.tab, DEFAULT_HERO_CARD.tab),
    tab_dot: bool(c.tab_dot, DEFAULT_HERO_CARD.tab_dot),
    initials: str(c.initials, DEFAULT_HERO_CARD.initials),
    avatar_mode: mode,
    avatar_url: strAllowEmpty(c.avatar_url, ""),
    show_verified: bool(c.show_verified, DEFAULT_HERO_CARD.show_verified),
    name: str(c.name, DEFAULT_HERO_CARD.name),
    title: str(c.title, DEFAULT_HERO_CARD.title),
    meta,
    description: strAllowEmpty(c.description, DEFAULT_HERO_CARD.description),
    footer_value: strAllowEmpty(c.footer_value, DEFAULT_HERO_CARD.footer_value),
    footer_label: strAllowEmpty(c.footer_label, ""),
    cta_label: str(c.cta_label, DEFAULT_HERO_CARD.cta_label),
    cta_href: str(c.cta_href, DEFAULT_HERO_CARD.cta_href),
  };
}

function parseQuoteCard(raw: unknown): QuoteCardData {
  if (!raw || typeof raw !== "object") return DEFAULT_QUOTE_CARD;

  const card = raw as Record<string, unknown>;

  return {
    enabled: card.enabled !== false,
    quote:
      typeof card.quote === "string" && card.quote.trim()
        ? card.quote.trim()
        : DEFAULT_QUOTE_CARD.quote,
  };
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");

  try {
    const { data } = await publicClient()
      .from("settings")
      .select(
        "hero_eyebrow,hero_phrases,hero_paragraph,hero_primary_label,hero_secondary_label,hero_stats,hero_card,quote_card,theme"
      )
      .eq("id", 1)
      .maybeSingle();

    if (!data) return DEFAULT_SETTINGS;

    const phrases = Array.isArray(data.hero_phrases)
      ? data.hero_phrases.map(String).filter(Boolean)
      : [];

    const stats = Array.isArray(data.hero_stats)
      ? data.hero_stats.map((s: { value?: unknown; label?: unknown }) => ({
          value: String(s?.value ?? ""),
          label: String(s?.label ?? ""),
        }))
      : [];

    return {
      hero_eyebrow: data.hero_eyebrow || DEFAULT_SETTINGS.hero_eyebrow,
      hero_phrases: phrases.length ? phrases : DEFAULT_SETTINGS.hero_phrases,
      hero_paragraph: data.hero_paragraph || DEFAULT_SETTINGS.hero_paragraph,
      hero_primary_label:
        data.hero_primary_label || DEFAULT_SETTINGS.hero_primary_label,
      hero_secondary_label:
        data.hero_secondary_label || DEFAULT_SETTINGS.hero_secondary_label,
      hero_stats: stats,
      hero_card: parseHeroCard(data.hero_card),
      quote_card: parseQuoteCard(data.quote_card),
      theme: data.theme || DEFAULT_SETTINGS.theme,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getActiveCvUrl(): Promise<string | null> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");

  try {
    const { data } = await publicClient()
      .from("cv_files")
      .select("file_url")
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();

    return data?.file_url ?? null;
  } catch {
    return null;
  }
}