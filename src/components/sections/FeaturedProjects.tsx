import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProjectCarousel from "@/components/projects/ProjectCarousel";
import Reveal from "./Reveal";
import TextReveal from "./TextReveal";

export default async function FeaturedProjects() {
  await connection();

  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("projects")
    .select(
      "id,title,slug,summary,description,category,cover_image,github_url,live_url"
    )
    .eq("published", true)
    .eq("featured", true)
    .order("sort_order", { ascending: true })
    .limit(8);

  if (error || !projects?.length) return null;

  return (
    <section id="projects" className="bg-[#F7F9F9] px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal y={24}>
          <div className="text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#4B5C6C]">
              <TextReveal>Featured projects</TextReveal>
            </p>
            <h2 className="mt-4 font-serif text-4xl text-[#1C2B3C] sm:text-5xl">
              <TextReveal>Some of my recent work</TextReveal>
            </h2>
            <div className="mx-auto mt-5 h-px w-16 bg-[#4B5C6C]" />
          </div>
        </Reveal>

        <Reveal delay={0.1} y={28}>
          <div className="mt-12">
            <ProjectCarousel projects={projects} />
          </div>
        </Reveal>

        <div className="mt-10 text-center">
          <Link
            href="/projects"
            className="text-sm font-medium text-[#4B5C6C] underline underline-offset-4 hover:text-[#1C2B3C]"
          >
            Explore all projects →
          </Link>
        </div>
      </div>
    </section>
  );
}