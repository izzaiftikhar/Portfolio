
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Reveal from "./Reveal";
import TextReveal from "./TextReveal";

export default async function Experience() {
  await connection();

  const supabase = await createClient();

  const { data: items } = await supabase
    .from("experience")
    .select("id,role,company,location,period,description,technologies")
    .eq("published", true)
    .order("sort_order", { ascending: true });

  if (!items?.length) return null;

  return (
    <section id="experience" className="px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 className="font-serif text-4xl text-[#1C2B3C] sm:text-5xl">
            <TextReveal>Experience</TextReveal>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-4 max-w-2xl text-[#676A70]">
            Where I&rsquo;m putting my skills to work right now.
          </p>
        </Reveal>

        <div className="mt-12 space-y-10 border-l border-[#C6C7BD] pl-6 sm:pl-10">
          {items.map((e, index) => {
            const bullets = (e.description ?? "")
              .split("\n")
              .map((l: string) => l.trim())
              .filter(Boolean);

            return (
              <Reveal key={e.id} delay={index * 0.12} y={24}>
                <article className="relative">
                  <span className="absolute -left-[1.95rem] top-2 h-3 w-3 rounded-full bg-[#1C2B3C] sm:-left-[2.95rem]" />

                  {e.period && (
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#4B5C6C]">
                      <TextReveal>{e.period}</TextReveal>
                    </p>
                  )}

                  <h3 className="mt-2 font-serif text-2xl text-[#1C2B3C]">
                    <TextReveal>{e.role}</TextReveal>
                  </h3>

                  <p className="mt-1 text-sm text-[#676A70]">
                    {e.company}
                    {e.location ? ` · ${e.location}` : ""}
                  </p>

                  {bullets.length > 0 && (
                    <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-[0.98rem] leading-7 text-[#676A70]">
                      {bullets.map((b: string, i: number) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
