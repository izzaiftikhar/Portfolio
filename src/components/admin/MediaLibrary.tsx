"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { deleteMedia } from "@/app/admin/media/actions";

export type MediaItem = {
  path: string;
  url: string;
  name: string;
  folder: string;
  size: number;
  usedBy: string | null;
};

const BUCKET = "project-images";
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

function formatSize(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState("");
  const [pending, startTransition] = useTransition();

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setMessage("");
    setUploading(true);

    const supabase = createClient();
    const errors: string[] = [];

    for (const file of Array.from(files)) {
      if (!ALLOWED.includes(file.type)) {
        errors.push(`${file.name}: only JPEG, PNG and WebP are allowed.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        errors.push(`${file.name}: larger than 5 MB.`);
        continue;
      }

      const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const path = `library/${crypto.randomUUID()}-${safe}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (error) errors.push(`${file.name}: ${error.message}`);
    }

    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
    if (errors.length) setMessage(errors.join(" "));
    router.refresh();
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setMessage("Could not copy. Select the link and copy it manually.");
    }
  }

  function remove(item: MediaItem) {
    if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) return;
    setMessage("");
    startTransition(async () => {
      try {
        await deleteMedia(item.path);
      } catch (e) {
        setMessage(e instanceof Error ? e.message : "Delete failed.");
      }
    });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-[#C6C7BD]/60 bg-[#EBEFF0] p-5">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          disabled={uploading}
          className="text-sm text-[#4B5C6C] file:mr-4 file:rounded-lg file:border-0 file:bg-[#1C2B3C] file:px-4 file:py-2 file:text-sm file:text-white hover:file:bg-[#4B5C6C]"
        />
        <p className="text-xs text-[#676A70]">
          {uploading ? "Uploading..." : "JPEG, PNG or WebP, up to 5 MB each."}
        </p>
      </div>

      {message && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {message}
        </p>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-[#676A70]">No images yet. Upload your first one above.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.path}
              className="overflow-hidden rounded-xl border border-[#C6C7BD]/60 bg-white"
            >
              <div className="relative aspect-[4/3] bg-[#EBEFF0]">
                <Image
                  src={item.url}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="300px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-2 p-3">
                <p className="truncate text-sm font-medium text-[#1C2B3C]" title={item.name}>
                  {item.name}
                </p>
                <p className="text-xs text-[#676A70]">
                  {item.folder} {item.size ? `· ${formatSize(item.size)}` : ""}
                </p>
                {item.usedBy && (
                  <p className="truncate text-xs text-emerald-700">In use: {item.usedBy}</p>
                )}
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => copyUrl(item.url)}
                    className="flex-1 rounded-lg border border-[#C6C7BD] px-3 py-1.5 text-xs text-[#1C2B3C] hover:bg-[#EBEFF0]"
                  >
                    {copied === item.url ? "Copied" : "Copy URL"}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    disabled={!!item.usedBy || pending}
                    title={item.usedBy ? "Remove it from the project first" : "Delete"}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}