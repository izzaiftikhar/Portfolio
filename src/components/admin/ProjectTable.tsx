"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  deleteProject,
  setProjectPublished,
} from "@/app/admin/projects/actions";

type Project = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  cover_image: string | null;
  published: boolean;
  featured: boolean;
  sort_order: number;
};

export default function ProjectTable({
  projects,
}: {
  projects: Project[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function handlePublish(project: Project) {
    setBusyId(project.id);
    setError("");

    try {
      const result = await setProjectPublished(
        project.id,
        !project.published
      );

      if (!result.success) {
        setError(result.error);
        return;
      }

      router.refresh();
    } catch {
      setError("Could not update project status.");
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(project: Project) {
    if (
      !window.confirm(
        `Delete "${project.title}"? This removes the project record, not its stored images.`
      )
    ) {
      return;
    }

    setBusyId(project.id);
    setError("");

    try {
      const result = await deleteProject(project.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      router.refresh();
    } catch {
      setError("Could not delete project.");
    } finally {
      setBusyId("");
    }
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#C9D1D3] bg-white p-10 text-center">
        <h2 className="font-semibold text-[#1C2B3C]">
          No projects yet
        </h2>
        <p className="mt-2 text-sm text-[#676A70]">
          Add your first project to start building your portfolio.
        </p>
        <Link
          href="/admin/projects/new"
          className="mt-5 inline-block rounded-lg bg-[#1C2B3C] px-5 py-2.5 text-sm text-white transition hover:bg-[#4B5C6C]"
        >
          Add project
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-[#DADCD5] bg-white">
        {projects.map((project) => (
          <div
            key={project.id}
            className="flex flex-col gap-4 border-b border-[#DADCD5] p-4 last:border-b-0 sm:flex-row sm:items-center"
          >
            {project.cover_image ? (
              <Image
                src={project.cover_image}
                alt=""
                width={256}
                height={160}
                unoptimized
                className="h-20 w-full rounded-lg object-cover sm:w-32"
              />
            ) : (
              <div className="flex h-20 w-full items-center justify-center rounded-lg bg-[#EBEFF0] text-xs text-[#676A70] sm:w-32">
                No cover
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-[#1C2B3C]">
                {project.title}
              </h3>

              <p className="mt-1 text-sm text-[#676A70]">
                {project.category || "Uncategorized"} · /{project.slug}
              </p>

              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span
                  className={`rounded-full px-2.5 py-1 ${
                    project.published
                      ? "bg-green-50 text-green-700"
                      : "bg-[#EBEFF0] text-[#676A70]"
                  }`}
                >
                  {project.published ? "Published" : "Draft"}
                </span>

                {project.featured && (
                  <span className="rounded-full bg-[#EBEFF0] px-2.5 py-1 text-[#4B5C6C]">
                    Featured
                  </span>
                )}

                <span className="rounded-full bg-[#EBEFF0] px-2.5 py-1 text-[#676A70]">
                  Order: {project.sort_order}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Link
                href={`/admin/projects/${project.id}/edit`}
                className="font-medium text-[#1C2B3C] underline underline-offset-4 hover:text-[#4B5C6C]"
              >
                Edit
              </Link>

              <button
                type="button"
                disabled={busyId === project.id}
                onClick={() => void handlePublish(project)}
                className="text-[#4B5C6C] hover:text-[#1C2B3C] disabled:opacity-50"
              >
                {busyId === project.id
                  ? "Please wait..."
                  : project.published
                    ? "Unpublish"
                    : "Publish"}
              </button>

              <button
                type="button"
                disabled={busyId === project.id}
                onClick={() => void handleDelete(project)}
                className="text-red-600 hover:text-red-800 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}