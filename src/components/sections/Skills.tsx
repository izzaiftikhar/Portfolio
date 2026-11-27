
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCategoryMeta } from "@/data/skills";
import Reveal from "./Reveal";
import TextReveal from "./TextReveal";
import SkillIcon from "./SkillIcon";

type SkillRow = {
  id: string;
  name: string;
  category: string | null;
  level: string | null;
  icon: string | null;
  sort_order: number;
};

const ACCENT = "var(--t-accent, #1C2B3C)";

const mix = (pct: number) =>
  `color-mix(in srgb, ${ACCENT} ${pct}%, transparent)`;

export default async function Skills() {
  await connection();

  const supabase = await createClient();

  let rows: SkillRow[] = [];

  const first = await supabase
    .from("skills")
    .select("id,name,category,level,icon,sort_order")
    .eq("visible", true)
    .order("sort_order", { ascending: true });

  if (!first.error) {
    rows = first.data ?? [];
  } else {
    // Fallback if the icon column has not been added.
    const retry = await supabase
      .from("skills")
      .select("id,name,category,level,sort_order")
      .eq("visible", true)
      .order("sort_order", { ascending: true });

    rows = (retry.data ?? []).map((s) => ({
      ...s,
      icon: null,
    }));
  }

  if (!rows.length) return null;

  const settingsRes = await supabase
    .from("settings")
    .select("exploring")
    .eq("id", 1)
    .maybeSingle();

  const exploring: string[] = Array.isArray(
    settingsRes.data?.exploring
  )
    ? settingsRes.data.exploring.map(String).filter(Boolean)
    : [];

  // Group skills by category, preserving their database order.
  const groups = new Map<
    string,
    { name: string; items: SkillRow[] }
  >();

  for (const s of rows) {
    const name = s.category?.trim() || "Other";
    const key = name.toLowerCase();

    const group = groups.get(key) ?? {
      name,
      items: [],
    };

    group.items.push(s);
    groups.set(key, group);
  }

  return (
    <section
      id="skills"
      className="relative overflow-hidden px-5 py-20 sm:px-8 lg:py-28"
      style={{
        background: "var(--t-bg, #F7F9F9)",
      }}
    >
      {/* Theme-colored background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{
          background: `radial-gradient(60% 100% at 50% 0%, ${mix(
            10
          )}, transparent)`,
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        {/* Section heading */}
        <Reveal>
          <h2
            className="font-serif text-4xl sm:text-5xl"
            style={{
              color: "var(--t-text, #1C2B3C)",
            }}
          >
            <TextReveal>Skills</TextReveal>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <p
            className="mt-4 max-w-2xl"
            style={{
              color: "var(--t-muted, #676A70)",
            }}
          >
            The tools I reach for most, and the habits that go with them.
          </p>
        </Reveal>

        {/* Category cards */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...groups.values()].map((group, index) => {
            const meta = getCategoryMeta(group.name);

            return (
              <Reveal
                key={group.name}
                delay={index * 0.07}
                y={22}
                className="h-full"
              >
                <article
                  className="group relative h-full rounded-2xl p-px transition duration-300 hover:-translate-y-1"
                  style={{
                    background: `linear-gradient(145deg, ${mix(
                      42
                    )}, var(--t-border, #C6C7BD) 45%, ${mix(18)})`,
                  }}
                >
                  {/* Hover glow */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -inset-1 rounded-3xl opacity-0 blur-xl transition duration-500 group-hover:opacity-100"
                    style={{
                      background: mix(18),
                    }}
                  />

                  <div
                    className="relative flex h-full flex-col rounded-[15px] p-6 backdrop-blur-xl"
                    style={{
                      background:
                        "color-mix(in srgb, var(--t-card, #EBEFF0) 94%, var(--t-bg, #F7F9F9))",
                      color: "var(--t-text, #1C2B3C)",
                    }}
                  >
                    {/* Category heading */}
                    <div className="flex items-start gap-4">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          background: mix(14),
                          color: ACCENT,
                        }}
                      >
                        <SkillIcon
                          icon={meta.icon}
                          className="h-5 w-5"
                        />
                      </span>

                      <h3
                        className="min-w-0 flex-1 pt-1 font-serif text-xl leading-snug"
                        style={{
                          color: "var(--t-text, #1C2B3C)",
                        }}
                      >
                        {group.name}
                      </h3>

                      <ArrowUpRight
                        aria-hidden
                        className="mt-1.5 h-4 w-4 shrink-0 opacity-60 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                        style={{
                          color: "var(--t-muted, #676A70)",
                        }}
                      />
                    </div>

                    {/* Category description */}
                    {meta.description && (
                      <p
                        className="mt-3 text-sm leading-6"
                        style={{
                          color: "var(--t-muted, #676A70)",
                        }}
                      >
                        {meta.description}
                      </p>
                    )}

                    {/* Individual skill boxes */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {group.items.map((s) => (
                        <div
                          key={s.id}
                          className="inline-flex w-fit max-w-full items-center rounded-lg border px-2.5 py-1.5 transition-all duration-300 hover:-translate-y-0.5"
                          style={{
                            background:
                              "color-mix(in srgb, var(--t-secondary, #FFFFFF) 48%, var(--t-card, #EBEFF0))",
                            borderColor:
                              "var(--t-border, #C6C7BD)",
                            color:
                              "var(--t-text, #1C2B3C)",
                          }}
                        >
                          <span className="text-sm font-medium">
                            {s.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Currently Exploring */}
        {exploring.length > 0 && (
          <Reveal delay={0.1} y={20}>
            <div
              className="mt-8 flex flex-col gap-4 rounded-2xl border px-6 py-5 sm:flex-row sm:items-center sm:gap-8"
              style={{
                background:
                  "color-mix(in srgb, var(--t-card, #EBEFF0) 94%, var(--t-bg, #F7F9F9))",
                borderColor: "var(--t-border, #C6C7BD)",
              }}
            >
              <div className="shrink-0 sm:w-60">
                <h3
                  className="font-serif text-lg"
                  style={{
                    color: "var(--t-text, #1C2B3C)",
                  }}
                >
                  Currently Exploring
                </h3>

                <p
                  className="mt-1 text-xs"
                  style={{
                    color: "var(--t-muted, #676A70)",
                  }}
                >
                  Still learning. Not yet part of my skill set.
                </p>
              </div>

              <ul className="flex min-w-0 flex-wrap gap-2">
                {exploring.map((item) => (
                  <li
                    key={item}
                    className="max-w-full break-words rounded-full border border-dashed px-3 py-1.5 text-[0.8rem]"
                    style={{
                      borderColor: "var(--t-border, #C6C7BD)",
                      color: "var(--t-text, #1C2B3C)",
                      background:
                        "color-mix(in srgb, var(--t-secondary, #FFFFFF) 45%, transparent)",
                    }}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
