import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProjectForm from "@/components/admin/ProjectForm";

async function EditProjectContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Could not load project: {error.message}
      </p>
    );
  }

  if (!project) notFound();

  return <ProjectForm initialProject={project} />;
}

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#EBEFF0] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/projects"
          className="text-sm text-[#676A70] hover:text-[#1C2B3C] hover:underline"
        >
          ← Back to projects
        </Link>

        <div className="mb-8 mt-6">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-[#4B5C6C]">
            Portfolio administration
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#1C2B3C] sm:text-4xl">
            Edit project
          </h1>
          <p className="mt-2 text-sm text-[#676A70]">
            Update the project information, images, and links.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="rounded-xl bg-white p-6 text-sm text-[#676A70]">
              Loading project...
            </p>
          }
        >
          <EditProjectContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}