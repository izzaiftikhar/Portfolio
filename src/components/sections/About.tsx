
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Reveal from "./Reveal";
import TextReveal from "./TextReveal";

export default async function About() {
  await connection();

  const supabase = await createClient();

  const { data } = await supabase
    .from("about")
    .select("heading,body")
    .limit(1)
    .maybeSingle();

  if (!data?.body) return null;

  const paragraphs: string[] = String(data.body)
    .split(/\n\s*\n/)
    .filter(Boolean);

  return (
    <section id="about" className="px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]">
        <Reveal y={24}>
          <h2 className="font-serif text-4xl text-[#1C2B3C] sm:text-5xl">
            <TextReveal>{String(data.heading || "About")}</TextReveal>
          </h2>
        </Reveal>

        <div className="space-y-5 text-base leading-8 text-[#676A70]">
          {paragraphs.map((p, i) => (
            <Reveal key={i} delay={i * 0.1} y={20}>
              <p>
                <TextReveal stagger={0.025}>{p}</TextReveal>
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
