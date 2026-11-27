"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export type CarouselProject = {
  id: string | number;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  category: string | null;
  cover_image: string | null;
  github_url: string | null;
  live_url: string | null;
};

const GAP = 24;

export default function ProjectCarousel({
  projects,
}: {
  projects: CarouselProject[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [active, setActive] = useState(0);

  const getStep = () => {
    const el = trackRef.current;
    const first = el?.children[0] as HTMLElement | undefined;
    return first ? first.offsetWidth + GAP : 0;
  };

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const step = getStep();
    if (!step) return;

    const perView = Math.max(1, Math.round((el.clientWidth + GAP) / step));
    const total = Math.max(1, projects.length - perView + 1);

    setPages(total);
    setActive(
      Math.min(total - 1, Math.max(0, Math.round(el.scrollLeft / step)))
    );
  }, [projects.length]);

  useEffect(() => {
    measure();
    const el = trackRef.current;
    el?.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const goTo = (page: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: page * getStep(), behavior: "smooth" });
  };

  return (
    <div>
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((project, index) => (
          <article
            key={project.id}
            className="flex shrink-0 basis-full snap-start flex-col overflow-hidden rounded-xl border border-[#C6C7BD] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg md:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]"
          >
            <Link
              href={`/projects/${project.slug}`}
              className="group relative block overflow-hidden bg-[#EBEFF0]"
              aria-label={`View ${project.title} project details`}
            >
              {project.cover_image ? (
                <Image
                  src={project.cover_image}
                  alt={`${project.title} project preview`}
                  width={1200}
                  height={750}
                  unoptimized
                  className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center text-sm text-[#676A70]">
                  Project preview
                </div>
              )}
              <span className="absolute left-4 top-4 rounded-full bg-[#1C2B3C] px-3 py-1 font-mono text-xs text-white">
                {String(index + 1).padStart(2, "0")}
              </span>
            </Link>

            <div className="flex flex-1 flex-col p-6">
              {project.category && (
                <p className="mb-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#4B5C6C]">
                  {project.category}
                </p>
              )}

              <h3 className="font-serif text-xl text-[#1C2B3C]">
                <Link
                  href={`/projects/${project.slug}`}
                  className="hover:text-[#4B5C6C]"
                >
                  {project.title}
                </Link>
              </h3>

              <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#676A70]">
                {project.summary ||
                  project.description ||
                  "Explore this project and its implementation."}
              </p>

              <div className="mt-auto flex items-center justify-between pt-6">
                {project.github_url ? (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#676A70] underline underline-offset-4 hover:text-[#1C2B3C]"
                  >
                    Source code
                  </a>
                ) : (
                  <span />
                )}

                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5C6C] hover:text-[#1C2B3C]"
                >
                  View Project
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => goTo(Math.max(0, active - 1))}
            disabled={active === 0}
            aria-label="Previous projects"
            className="rounded-full border border-[#C6C7BD] p-2 text-[#1C2B3C] transition hover:bg-[#EBEFF0] disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === active
                    ? "w-6 bg-[#1C2B3C]"
                    : "w-2 bg-[#C6C7BD] hover:bg-[#676A70]"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => goTo(Math.min(pages - 1, active + 1))}
            disabled={active === pages - 1}
            aria-label="Next projects"
            className="rounded-full border border-[#C6C7BD] p-2 text-[#1C2B3C] transition hover:bg-[#EBEFF0] disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}