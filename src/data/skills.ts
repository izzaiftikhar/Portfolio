export type CategoryMeta = { icon: string; description: string };

const META: Record<string, CategoryMeta> = {
  "frontend fundamentals": {
    icon: "generic:globe",
    description: "The core building blocks of the web.",
  },
  "python & backend": {
    icon: "generic:server",
    description: "Server-side logic, data models and templating.",
  },
  databases: {
    icon: "generic:database",
    description: "Designing, querying and storing relational data.",
  },
  "apis & security": {
    icon: "generic:shield",
    description: "Authenticated, role-aware services built on REST.",
  },
  "tools & deployment": {
    icon: "generic:wrench",
    description: "The tooling I use to test, inspect and ship projects.",
  },
  "professional & creative skills": {
    icon: "generic:sparkles",
    description: "The habits and skills that go beyond the code.",
  },
};

// Any category you create in the admin that isn't listed above still shows
// up, with a generic icon and no description.
export function getCategoryMeta(name: string): CategoryMeta {
  return (
    META[name.trim().toLowerCase()] ?? {
      icon: "generic:sparkles",
      description: "",
    }
  );
}

export const DEFAULT_CATEGORIES = [
  "Frontend Fundamentals",
  "Python & Backend",
  "Databases",
  "APIs & Security",
  "Tools & Deployment",
  "Professional & Creative Skills",
];

// Suggestions for the admin Icon field. Any Simple Icons name that starts
// with "Si" also works (see react-icons, Simple Icons set).
export const ICON_SUGGESTIONS = [
  "SiPython",
  "SiFlask",
  "SiSqlalchemy",
  "SiJinja",
  "SiPostgresql",
  "SiSqlite",
  "SiHtml5",
  "SiCss3",
  "SiJavascript",
  "SiTypescript",
  "SiReact",
  "SiNextdotjs",
  "SiTailwindcss",
  "SiSupabase",
  "SiGit",
  "SiGithub",
  "SiDocker",
  "SiPostman",
  "SiVercel",
  "SiJsonwebtokens",
  "SiJson",
  "generic:code",
  "generic:globe",
  "generic:server",
  "generic:database",
  "generic:shield",
  "generic:lock",
  "generic:terminal",
  "generic:braces",
  "generic:wrench",
  "generic:bug",
  "generic:lightbulb",
  "generic:megaphone",
  "generic:pen",
  "generic:message",
  "generic:sparkles",
];