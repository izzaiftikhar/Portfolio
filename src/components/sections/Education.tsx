
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import { THEMES } from "@/lib/themes";
import Reveal from "./Reveal";
import TextReveal from "./TextReveal";

export default async function Education() {
  await connection();

  const supabase = await createClient();

  const [{ data: items }, settings] = await Promise.all([
    supabase
      .from("education")
      .select("id,institution,degree,period")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
    getSettings(),
  ]);

  const educationItems = items ?? [];
  const quoteCard = settings.quote_card;

  const activeTheme =
    THEMES.find((theme) => theme.id === settings.theme) ?? THEMES[0];

  const isDark = activeTheme.id !== "classic";

  if (!educationItems.length && !quoteCard.enabled) return null;

  const cardStyle = {
    background: `
      radial-gradient(circle at 90% 5%, ${activeTheme.accent}30, transparent 38%),
      radial-gradient(circle at 5% 95%, ${activeTheme.accent}20, transparent 42%),
      linear-gradient(145deg, ${activeTheme.card}, ${activeTheme.bg})
    `,
    borderColor: `${activeTheme.accent}45`,
    color: activeTheme.text,
    boxShadow: `0 24px 65px -35px ${activeTheme.accent}55`,
  };

  return (
    <section
      id="education"
      className="bg-[#EBEFF0] px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <div>
            <Reveal>
              <h2 className="font-serif text-4xl text-[#1C2B3C] sm:text-5xl">
                <TextReveal>Education</TextReveal>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-4 max-w-2xl text-[#676A70]">
                Computer science, from matric to university.
              </p>
            </Reveal>

            {educationItems.length > 0 && (
              <div className="mt-12 space-y-10 border-l border-[#C6C7BD] pl-6 sm:pl-10">
                {educationItems.map((e, index) => (
                  <Reveal key={e.id} delay={index * 0.12} y={24}>
                    <article className="relative">
                      <span className="absolute -left-[1.95rem] top-2 h-3 w-3 rounded-full bg-[#1C2B3C] sm:-left-[2.95rem]" />

                      {e.period && (
                        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#4B5C6C]">
                          <TextReveal>{e.period}</TextReveal>
                        </p>
                      )}

                      <h3 className="mt-2 font-serif text-2xl text-[#1C2B3C]">
                        <TextReveal>{e.institution}</TextReveal>
                      </h3>

                      {e.degree && (
                        <p className="mt-1 text-sm text-[#676A70]">
                          {e.degree}
                        </p>
                      )}
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>

          {quoteCard.enabled && (
            <Reveal delay={0.2} y={24}>
              <aside
                style={cardStyle}
                className="relative isolate mx-auto mt-4 flex min-h-[380px] w-full max-w-[360px] min-w-0 flex-col justify-between overflow-hidden rounded-[1.75rem] border p-7 shadow-2xl backdrop-blur-2xl transition-colors duration-700 sm:min-h-[410px] sm:p-8 lg:mt-6"
              >
                {/* Theme-aware ambient lighting */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full blur-[80px]"
                  style={{
                    backgroundColor: `${activeTheme.accent}35`,
                  }}
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-64 w-64 rounded-full blur-[80px]"
                  style={{
                    backgroundColor: `${activeTheme.accent}25`,
                  }}
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-8 top-1/2 -z-10 h-32 w-32 -translate-y-1/2 rounded-full blur-[60px]"
                  style={{
                    backgroundColor: `${activeTheme.accent}20`,
                  }}
                />

                {/* Glass reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10"
                  style={{
                    background: isDark
                      ? "linear-gradient(135deg, rgba(255,255,255,0.10), transparent 45%, rgba(255,255,255,0.025))"
                      : "linear-gradient(135deg, rgba(255,255,255,0.75), transparent 48%, rgba(255,255,255,0.18))",
                  }}
                />

                {/* Top label */}
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-[9px] uppercase tracking-[0.25em]"
                    style={{ color: activeTheme.muted }}
                  >
                    A thought to keep
                  </span>

                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full shadow-lg"
                    style={{
                      backgroundColor: activeTheme.accent,
                      boxShadow: `0 0 14px ${activeTheme.accent}AA`,
                    }}
                  />
                </div>

                {/* Main quote */}
                <div className="my-auto py-10">
                  <span
                    aria-hidden="true"
                    className="mb-4 block font-serif text-6xl leading-none"
                    style={{ color: `${activeTheme.accent}99` }}
                  >
                    “
                  </span>

                  <blockquote
                    className="break-words font-serif text-[1.8rem] leading-[1.25] tracking-[-0.035em] sm:text-[2rem]"
                    style={{ color: activeTheme.text }}
                  >
                    {quoteCard.quote}
                  </blockquote>

                  <span
                    aria-hidden="true"
                    className="mt-4 block text-right font-serif text-5xl leading-none"
                    style={{ color: `${activeTheme.accent}70` }}
                  >
                    ”
                  </span>
                </div>

                {/* Signature */}
                <div
                  className="flex items-center justify-between gap-4 border-t pt-5"
                  style={{ borderColor: `${activeTheme.accent}35` }}
                >
                  <p
                    className="text-sm font-medium tracking-wide"
                    style={{ color: activeTheme.text }}
                  >
                    Izza Iftikhar
                  </p>

                  <div
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full border font-serif text-sm backdrop-blur-xl"
                    style={{
                      borderColor: `${activeTheme.accent}55`,
                      backgroundColor: `${activeTheme.accent}15`,
                      color: activeTheme.accent,
                    }}
                  >
                    I.
                  </div>
                </div>

                {/* Inner glass border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 rounded-[1.75rem] border"
                  style={{ borderColor: `${activeTheme.accent}20` }}
                />
              </aside>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
