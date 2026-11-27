import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import MediaLibrary, { type MediaItem } from "@/components/admin/MediaLibrary";

const BUCKET = "project-images";
const FOLDERS = ["projects/cover", "projects/gallery", "library"];

type ProjectUse = {
  title: string;
  cover_image: string | null;
  gallery: string[] | null;
};

async function MediaContent() {
  await connection();
  const supabase = await createClient();

  const [listings, projectsRes] = await Promise.all([
    Promise.all(
      FOLDERS.map(async (folder) => ({
        folder,
        res: await supabase.storage.from(BUCKET).list(folder, {
          limit: 200,
          sortBy: { column: "created_at", order: "desc" },
        }),
      }))
    ),
    supabase.from("projects").select("title,cover_image,gallery"),
  ]);

  const failed = listings.find((l) => l.res.error);
  if (failed?.res.error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Media could not be loaded: {failed.res.error.message}. Did you run the storage SQL?
      </p>
    );
  }

  const projects = (projectsRes.data ?? []) as ProjectUse[];

  const items: (MediaItem & { created: string })[] = [];
  for (const { folder, res } of listings) {
    for (const file of res.data ?? []) {
      if (!file.id) continue; // skip sub-folders
      const path = `${folder}/${file.name}`;
      const url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      const owner = projects.find(
        (p) => p.cover_image === url || (p.gallery ?? []).includes(url)
      );
      items.push({
        path,
        url,
        name: file.name,
        folder,
        size: Number((file.metadata as { size?: number } | null)?.size ?? 0),
        usedBy: owner?.title ?? null,
        created: file.created_at ?? "",
      });
    }
  }

  items.sort((a, b) => b.created.localeCompare(a.created));

  return <MediaLibrary items={items} />;
}

export default function MediaPage() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-8">
        <h1 className="font-serif text-4xl text-[#1C2B3C]">Media Library</h1>
        <p className="mt-2 text-[#676A70]">
          Every uploaded image. Copy a link, add new files, or delete unused ones.
        </p>
      </header>
      <Suspense fallback={<p className="text-sm text-[#676A70]">Loading media...</p>}>
        <MediaContent />
      </Suspense>
    </main>
  );
}