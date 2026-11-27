import type { CSSProperties } from "react";

export type Theme = {
  id: string;
  name: string;
  tagline: string;
  bg: string;
  card: string;
  secondary: string;
  accent: string;
  accentHover: string;
  onAccent: string;
  text: string;
  muted: string;
};

export const THEMES: Theme[] = [
  {
    id: "classic",
    name: "Classic Light",
    tagline: "Your current navy and stone look",
    bg: "#F7F9F9",
    card: "#EBEFF0",
    secondary: "#FFFFFF",
    accent: "#1C2B3C",
    accentHover: "#4B5C6C",
    onAccent: "#FFFFFF",
    text: "#1C2B3C",
    muted: "#676A70",
  },
  {
    id: "midnight-luxury",
    name: "Midnight Luxury",
    tagline: "Deep midnight, navy cards, champagne gold, warm ivory",
    bg: "#0B1120",
    card: "#151F32",
    secondary: "#263750",
    accent: "#D6B978",
    accentHover: "#E3CB93",
    onAccent: "#0B1120",
    text: "#F3F0E8",
    muted: "#A8ADB9",
  },
  {
    id: "obsidian-emerald",
    name: "Obsidian Emerald",
    tagline: "Near-black green, deep emerald, sage, soft white",
    bg: "#0A100F",
    card: "#14211D",
    secondary: "#20382F",
    accent: "#72B49A",
    accentHover: "#8CC6AF",
    onAccent: "#0A100F",
    text: "#E7EEE9",
    muted: "#9DAEA6",
  },
  {
    id: "graphite-silver",
    name: "Graphite Silver",
    tagline: "Carbon black, graphite, slate, silver, cool white",
    bg: "#101114",
    card: "#1B1D22",
    secondary: "#30343B",
    accent: "#A6B0BE",
    accentHover: "#BCC5D1",
    onAccent: "#101114",
    text: "#F0F1F3",
    muted: "#9AA0AA",
  },
  {
    id: "midnight-electric",
    name: "Midnight Electric",
    tagline: "Deep blue-black, indigo slate, electric periwinkle",
    bg: "#080D1C",
    card: "#111A30",
    secondary: "#202D4A",
    accent: "#8B9EFF",
    accentHover: "#A6B5FF",
    onAccent: "#080D1C",
    text: "#F1F3FF",
    muted: "#A0A8C2",
  },
];

export function themeVars(id: string): CSSProperties {
  const t = THEMES.find((x) => x.id === id) ?? THEMES[0];
  const dark = t.id !== "classic";

  return {
    "--t-bg": t.bg,
    "--t-card": t.card,
    "--t-secondary": t.secondary,
    "--t-accent": t.accent,
    "--t-accent-hover": t.accentHover,
    "--t-on-accent": t.onAccent,
    "--t-text": t.text,
    "--t-muted": t.muted,
    "--t-subtle": dark ? t.accent : "#4B5C6C",
    "--t-border": dark ? t.secondary : "#C6C7BD",
    "--t-stone": dark ? t.muted : "#C6C7BD",
    "--t-white": dark ? t.text : "#FFFFFF",
    "--t-glow": dark ? `${t.accent}59` : "transparent",
  } as CSSProperties;
}