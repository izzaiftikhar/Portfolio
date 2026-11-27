import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-[#C6C7BD]/60 bg-white p-5 shadow-sm">
      <p className="text-sm text-[#676A70]">{label}</p>
      <p className="mt-2 font-serif text-4xl text-[#1C2B3C]">{value}</p>
      <p className="mt-2 text-xs text-[#4B5C6C]">{hint}</p>
    </div>
  );
}

async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const [totalRes, publishedRes, featuredRes, recentRes] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("published", true),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("featured", true),
    supabase
      .from("projects")
      .select("id,title,category,cover_image,published,featured,updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);

  const failed =
    totalRes.error || publishedRes.error || featuredRes.error || recentRes.error;

  if (failed) {
    console.error("Dashboard query errors:", {
      total: totalRes.error,
      published: publishedRes.error,
      featured: featuredRes.error,
      recent: recentRes.error,
    });
  }
  if (failed) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Dashboard data could not be loaded. Check your Supabase connection.
      </p>
    );
  }

  const total = totalRes.count ?? 0;
  const published = publishedRes.count ?? 0;
  const featured = featuredRes.count ?? 0;
  const drafts = Math.max(total - published, 0);
  const recent = recentRes.data ?? [];
  const lastUpdated = recent[0]?.updated_at ?? null;

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Projects" value={total} hint="All projects" />
        <StatCard
          label="Published"
          value={published}
          hint="Visible on your site"
        />
        <StatCard label="Drafts" value={drafts} hint="Hidden from visitors" />
        <StatCard
          label="Featured"
          value={featured}
          hint="Highlighted projects"
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Recent projects */}
        <div className="rounded-2xl border border-[#C6C7BD]/60 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-[#1C2B3C]">
              Recent Projects
            </h2>
            <Link
              href="/admin/projects"
              className="text-sm text-[#4B5C6C] hover:text-[#1C2B3C]"
            >
              View all →
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="mt-6 text-sm text-[#676A70]">
              No projects yet. Add your first one.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#EBEFF0]">
              {recent.map((p) => (
                <li key={p.id} className="flex items-center gap-4 py-3">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EBEFF0]">
                    {p.cover_image ? (
                      <Image
                        src={p.cover_image}
                        alt=""
                        width={160}
                        height={112}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[#1C2B3C]">
                      {p.title}
                    </p>
                    <p className="truncate text-xs text-[#676A70]">
                      {p.category || "Uncategorised"} · Updated{" "}
                      {formatDate(p.updated_at)}
                    </p>
                  </div>

                  <span
                    className={`hidden rounded-full px-3 py-1 text-xs font-medium sm:inline-block ${
                      p.published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {p.published ? "Published" : "Draft"}
                  </span>

                  <Link
                    href={`/admin/projects/${p.id}/edit`}
                    className="rounded-lg border border-[#C6C7BD] px-3 py-1.5 text-sm text-[#1C2B3C] transition hover:bg-[#EBEFF0]"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#C6C7BD]/60 bg-white p-6 shadow-sm">
            <h2 className="font-serif text-xl text-[#1C2B3C]">Quick Actions</h2>
            <div className="mt-4 space-y-3">
              <Link
                href="/admin/projects/new"
                className="block rounded-xl bg-[#1C2B3C] px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-[#4B5C6C]"
              >
                + Add New Project
              </Link>
              <Link
                href="/admin/projects"
                className="block rounded-xl border border-[#C6C7BD] px-4 py-3 text-center text-sm font-medium text-[#1C2B3C] transition hover:bg-[#EBEFF0]"
              >
                Manage Projects
              </Link>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-[#C6C7BD] px-4 py-3 text-center text-sm font-medium text-[#1C2B3C] transition hover:bg-[#EBEFF0]"
              >
                View Live Website ↗
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[#C6C7BD]/60 bg-[#EBEFF0] p-6">
            <h2 className="font-serif text-xl text-[#1C2B3C]">Website Status</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#676A70]">Database</dt>
                <dd className="flex items-center gap-2 font-medium text-[#1C2B3C]">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Connected
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#676A70]">Live projects</dt>
                <dd className="font-medium text-[#1C2B3C]">{published}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#676A70]">Last content update</dt>
                <dd className="font-medium text-[#1C2B3C]">
                  {formatDate(lastUpdated)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}

export default function AdminDashboard() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-8">
        <h1 className="font-serif text-4xl text-[#1C2B3C]">Dashboard</h1>
        <p className="mt-2 text-[#676A70]">Manage your portfolio content</p>
      </header>

      <Suspense
        fallback={<p className="text-sm text-[#676A70]">Loading dashboard...</p>}
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}