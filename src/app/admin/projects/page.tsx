import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { togglePublished, toggleFeatured, deleteProject } from "./list-actions";

async function ProjectsTable() {
  await connection();
  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("projects")
    .select("id,title,category,cover_image,published,featured,sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Projects could not be loaded: {error.message}
      </p>
    );
  }

  if (!projects?.length) {
    return <p className="text-sm text-[#676A70]">No projects yet. Add your first one.</p>;
  }

  return (
    <div className="space-y-3">
      {projects.map((p) => (
        <div
          key={p.id}
          className="flex flex-wrap items-center gap-4 rounded-xl border border-[#C6C7BD]/60 bg-white p-4"
        >
          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EBEFF0]">
            {p.cover_image ? (
              <Image src={p.cover_image} alt="" width={160} height={112} unoptimized className="h-full w-full object-cover" />
            ) : null}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-[#1C2B3C]">{p.title}</p>
            <p className="text-xs text-[#676A70]">
              {p.category || "Uncategorised"} · Order {p.sort_order ?? 0}
            </p>
          </div>

          <form action={togglePublished}>
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="current" value={String(!!p.published)} />
            <button
              type="submit"
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                p.published ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              }`}
            >
              {p.published ? "Published" : "Draft"}
            </button>
          </form>

          <form action={toggleFeatured}>
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="current" value={String(!!p.featured)} />
            <button
              type="submit"
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                p.featured ? "bg-[#1C2B3C] text-white" : "border border-[#C6C7BD] text-[#676A70]"
              }`}
            >
              {p.featured ? "Featured" : "Not featured"}
            </button>
          </form>

          <Link
            href={`/admin/projects/${p.id}/edit`}
            className="rounded-lg border border-[#C6C7BD] px-3 py-1.5 text-sm text-[#1C2B3C] hover:bg-[#EBEFF0]"
          >
            Edit
          </Link>

          <form action={deleteProject}>
            <input type="hidden" name="id" value={p.id} />
            <button
              type="submit"
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          </form>
        </div>
      ))}
    </div>
  );
}

export default function AdminProjectsPage() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-[#1C2B3C]">Projects</h1>
          <p className="mt-2 text-[#676A70]">Publish, feature, edit or delete your projects.</p>
        </div>
        <Link
          href="/admin/projects/new"
          className="rounded-lg bg-[#1C2B3C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#4B5C6C]"
        >
          + Add project
        </Link>
      </header>

      <Suspense fallback={<p className="text-sm text-[#676A70]">Loading projects...</p>}>
        <ProjectsTable />
      </Suspense>
    </main>
  );
}