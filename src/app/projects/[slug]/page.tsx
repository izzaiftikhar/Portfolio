import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

async function ProjectContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error || !project) notFound();

  return (
    <article>
      <div className="mb-10">
        {project.category && (
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-[#4B5C6C]">
            {project.category}
          </p>
        )}

        <h1 className="mt-4 font-serif text-4xl leading-tight text-[#1C2B3C] sm:text-6xl">
          {project.title}
        </h1>

        {project.summary && (
          <p className="mt-5 max-w-3xl text-lg leading-8 text-[#676A70]">
            {project.summary}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#1C2B3C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#4B5C6C]"
            >
              Source Code ↗
            </a>
          )}

          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#C6C7BD] px-5 py-3 text-sm font-medium text-[#1C2B3C] transition hover:bg-[#EBEFF0]"
            >
              Live Demo ↗
            </a>
          )}
        </div>
      </div>

      {project.cover_image && (
        <Image
          src={project.cover_image}
          alt={`${project.title} cover`}
          width={1600}
          height={1000}
          unoptimized
          priority
          className="max-h-[620px] w-full rounded-2xl bg-[#EBEFF0] object-cover"
        />
      )}

      {!!project.technologies?.length && (
        <section className="mt-12 border-b border-[#C6C7BD] pb-10">
          <h2 className="font-serif text-2xl text-[#1C2B3C]">
            Technologies
          </h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {project.technologies.map((technology: string) => (
              <span
                key={technology}
                className="rounded-full border border-[#C6C7BD] bg-white px-4 py-2 text-sm text-[#4B5C6C]"
              >
                {technology}
              </span>
            ))}
          </div>
        </section>
      )}

      {project.description && (
        <section className="mt-12 max-w-3xl">
          <h2 className="font-serif text-2xl text-[#1C2B3C]">
            About the project
          </h2>
          <p className="mt-5 whitespace-pre-wrap text-base leading-8 text-[#676A70]">
            {project.description}
          </p>
        </section>
      )}

      {!!project.gallery?.length && (
        <section className="mt-14">
          <h2 className="font-serif text-2xl text-[#1C2B3C]">
            Project gallery
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {project.gallery.map((url: string, index: number) => (
              <Image
                key={`${url}-${index}`}
                src={url}
                alt={`${project.title} screenshot ${index + 1}`}
                width={1200}
                height={800}
                unoptimized
                className="w-full rounded-xl bg-[#EBEFF0] object-cover"
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#F7F9F9] px-5 py-16 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/projects"
          className="mb-10 inline-block text-sm text-[#676A70] hover:text-[#1C2B3C]"
        >
          ← All projects
        </Link>

        <Suspense
          fallback={
            <p className="py-12 text-sm text-[#676A70]">
              Loading project...
            </p>
          }
        >
          <ProjectContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}