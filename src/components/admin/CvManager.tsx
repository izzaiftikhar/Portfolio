"use client";

import { useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { addCv, setActiveCv, renameCv, deleteCv } from "@/app/admin/settings/actions";

export type CvItem = {
  id: string;
  title: string;
  file_url: string;
  file_path: string;
  is_active: boolean;
  created_at: string;
};

const input =
  "w-full rounded-lg border border-[#C6C7BD] bg-white px-3 py-2 text-sm text-[#1C2B3C] outline-none focus:border-[#4B5C6C]";

export default function CvManager({ items }: { items: CvItem[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  async function upload() {
    const file = fileRef.current?.files?.[0];
    setMessage("");
    if (!file) return setMessage("Choose a PDF first.");
    if (file.type !== "application/pdf") return setMessage("Only PDF files are allowed.");
    if (file.size > 10 * 1024 * 1024) return setMessage("The PDF is larger than 10 MB.");

    setBusy(true);
    try {
      const supabase = createClient();
      const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const path = `cv/${crypto.randomUUID()}-${safe}`;

      const { error } = await supabase.storage
        .from("cv-files")
        .upload(path, file, { contentType: "application/pdf", upsert: false });
      if (error) throw new Error(error.message);

      const url = supabase.storage.from("cv-files").getPublicUrl(path).data.publicUrl;
      await addCv(title || file.name.replace(/\.pdf$/i, ""), path, url);

      setTitle("");
      if (fileRef.current) fileRef.current.value = "";
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  function run(fn: () => Promise<void>) {
    setMessage("");
    startTransition(async () => {
      try {
        await fn();
      } catch (e) {
        setMessage(e instanceof Error ? e.message : "Something went wrong.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid items-center gap-3 rounded-xl bg-[#EBEFF0] p-4 md:grid-cols-[1fr_1.2fr_auto]">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name (e.g. CV November 2026)" className={input} />
        <input ref={fileRef} type="file" accept="application/pdf" className="text-sm text-[#4B5C6C] file:mr-3 file:rounded-lg file:border-0 file:bg-[#1C2B3C] file:px-4 file:py-2 file:text-sm file:text-white" />
        <button type="button" onClick={upload} disabled={busy} className="rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C] disabled:opacity-50">
          {busy ? "Uploading..." : "Upload CV"}
        </button>
      </div>

      {message && <p role="alert" className="text-sm text-red-700">{message}</p>}

      {items.length === 0 ? (
        <p className="text-sm text-[#676A70]">
          No CV uploaded yet. The Download CV link uses the PDF in your project until you upload one.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((cv) => (
            <div key={cv.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-[#C6C7BD]/60 bg-white p-4">
              <form action={renameCv} className="flex min-w-[220px] flex-1 items-center gap-2">
                <input type="hidden" name="id" value={cv.id} />
                <input name="title" defaultValue={cv.title} className={input} aria-label="CV name" />
                <button type="submit" className="rounded-lg border border-[#C6C7BD] px-3 py-2 text-xs text-[#1C2B3C] hover:bg-[#EBEFF0]">
                  Rename
                </button>
              </form>

              {cv.is_active ? (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">Active</span>
              ) : (
                <button type="button" disabled={pending} onClick={() => run(() => setActiveCv(cv.id))} className="rounded-full border border-[#C6C7BD] px-3 py-1 text-xs text-[#1C2B3C] hover:bg-[#EBEFF0]">
                  Make active
                </button>
              )}

              <a href={cv.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-[#4B5C6C] underline underline-offset-4">
                View
              </a>

              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  if (window.confirm(`Delete "${cv.title}"? This cannot be undone.`)) {
                    run(() => deleteCv(cv.id, cv.file_path));
                  }
                }}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}