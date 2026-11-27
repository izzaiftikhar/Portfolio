
import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

async function ProjectsContent() {
  await connection();

  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("projects")
    .select(
      "id,title,slug,summary,description,category,technologies,cover_image,github_url,live_url"
    )
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p className="text-sm text-red-700">
        Projects could not be loaded.
      </p>
    );
  }

  if (!projects?.length) {
    return (
      <div className="border-y border-[#C6C7BD] py-16 text-center">
        <h2 className="font-serif text-2xl text-[#1C2B3C]">
          Projects are on their way
        </h2>
        <p className="mt-3 text-[#676A70]">
          Published projects will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#C6C7BD] border-y border-[#C6C7BD]">
      {projects.map((project) => (
        <article
          key={project.id}
          className="grid items-center gap-6 py-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10 lg:gap-14"
        >
          <Link
            href={`/projects/${project.slug}`}
            className="group block overflow-hidden rounded-xl bg-[#EBEFF0]"
            aria-label={`View ${project.title} project details`}
          >
            {project.cover_image ? (
              <Image
                src={project.cover_image}
                alt={`${project.title} project preview`}
                width={1200}
                height={750}
                unoptimized
                className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center text-sm text-[#676A70]">
                Project preview
              </div>
            )}
          </Link>

          <div className="min-w-0">
            {project.category && (
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-[#4B5C6C]">
                {project.category}
              </p>
            )}

            <h2 className="font-serif text-2xl leading-tight text-[#1C2B3C] sm:text-3xl">
              <Link
                href={`/projects/${project.slug}`}
                className="hover:text-[#4B5C6C]"
              >
                {project.title}
              </Link>
            </h2>

            <p className="mt-4 max-w-2xl whitespace-pre-line text-[0.98rem] leading-7 text-[#676A70]">
              {project.summary ||
                project.description ||
                "Explore this project and its implementation."}
            </p>

            {!!project.technologies?.length && (
              <p className="mt-4 font-mono text-xs leading-6 text-[#4B5C6C]">
                {project.technologies.join(" / ")}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full bg-[#1C2B3C] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#4B5C6C]"
                >
                  Source Code
                </a>
              )}

              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full border border-[#C6C7BD] px-5 py-2.5 text-sm font-medium text-[#1C2B3C] transition hover:bg-[#EBEFF0]"
                >
                  Live Demo
                </a>
              )}

              <Link
                href={`/projects/${project.slug}`}
                className="text-sm font-medium text-[#4B5C6C] underline underline-offset-4 hover:text-[#1C2B3C]"
              >
                Project details
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <main className="min-h-screen bg-[#F7F9F9] px-5 py-16 text-[#1C2B3C] sm:px-8 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm text-[#676A70] transition hover:text-[#1C2B3C]"
        >
          Back to home
        </Link>

        <header className="mb-12 mt-12 max-w-3xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-[#4B5C6C]">
            Portfolio / Selected work
          </p>

          <h1 className="font-serif text-4xl leading-tight text-[#1C2B3C] sm:text-5xl lg:text-6xl">
            Projects &amp; experiments
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-[#676A70]">
            A collection of projects, technical explorations, and solutions
            built through learning and hands-on development.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="border-y border-[#C6C7BD] py-16 text-center text-sm text-[#676A70]">
              Loading projects...
            </div>
          }
        >
          <ProjectsContent />
        </Suspense>
      </div>
    </main>
  );
}
