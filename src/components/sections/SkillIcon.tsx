import type { IconType } from "react-icons";
import * as Si from "react-icons/si";
import {
  Braces,
  Bug,
  Code,
  Database,
  Globe,
  Lightbulb,
  Lock,
  Megaphone,
  MessageSquare,
  PenTool,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const GENERIC: Record<string, LucideIcon> = {
  code: Code,
  globe: Globe,
  server: Server,
  database: Database,
  shield: ShieldCheck,
  lock: Lock,
  terminal: Terminal,
  braces: Braces,
  wrench: Wrench,
  bug: Bug,
  lightbulb: Lightbulb,
  megaphone: Megaphone,
  pen: PenTool,
  message: MessageSquare,
  sparkles: Sparkles,
};

const SI = Si as unknown as Record<string, IconType | undefined>;

// Simple Icons has renamed a few logos over time.
const ALIASES: Record<string, string[]> = {
  SiCss3: ["SiCss"],
  SiHtml5: ["SiHtml"],
};

function resolveBrand(key: string): IconType | undefined {
  for (const k of [key, ...(ALIASES[key] ?? [])]) {
    const found = SI[k];
    if (found) return found;
  }
  return undefined;
}

type Props = {
  icon?: string | null;
  fallback?: string;
  className?: string;
};

export default function SkillIcon({
  icon,
  fallback,
  className = "h-4 w-4",
}: Props) {
  const key = (icon ?? "").trim();

  if (/^https:\/\//i.test(key)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={key}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className={`${className} shrink-0 object-contain`}
      />
    );
  }

  if (key.startsWith("generic:")) {
    const Generic = GENERIC[key.slice("generic:".length)];
    if (Generic) {
      return <Generic className={`${className} shrink-0`} aria-hidden="true" />;
    }
  }

  const Brand = key ? resolveBrand(key) : undefined;
  if (Brand) {
    return <Brand className={`${className} shrink-0`} aria-hidden="true" />;
  }

  if (fallback && fallback !== key) {
    return <SkillIcon icon={fallback} className={className} />;
  }

  return (
    <span
      aria-hidden="true"
      className="h-1.5 w-1.5 shrink-0 rounded-full"
      style={{ background: "currentColor" }}
    />
  );
}