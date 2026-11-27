
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/* eslint-disable @next/next/no-img-element */

type ImageUploaderProps = {
  coverImage: string;
  gallery: string[];
  onCoverChange: (url: string) => void;
  onGalleryChange: (urls: string[]) => void;
};

const BUCKET = "project-images";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_GALLERY_IMAGES = 20;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function validateFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return `${file.name}: Only JPEG, PNG and WebP images are allowed.`;
  }

  if (file.size > MAX_FILE_SIZE) {
    return `${file.name}: Image must be 5 MB or smaller.`;
  }

  return null;
}

function createSafeFileName(fileName: string): string {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, "-")
    .replace(/-+/g, "-");
}

async function uploadImage(
  file: File,
  folder: "cover" | "gallery"
): Promise<string> {
  const supabase = createClient();

  const filePath = `projects/${folder}/${crypto.randomUUID()}-${createSafeFileName(
    file.name
  )}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export default function ImageUploader({
  coverImage,
  gallery,
  onCoverChange,
  onGalleryChange,
}: ImageUploaderProps) {
  const [coverUploading, setCoverUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleCoverUpload(file?: File) {
    if (!file) return;

    setError("");

    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setCoverUploading(true);

    try {
      const url = await uploadImage(file, "cover");
      onCoverChange(url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload cover image."
      );
    } finally {
      setCoverUploading(false);
    }
  }

  async function handleGalleryUpload(files: FileList | null) {
    if (!files || files.length === 0) return;

    setError("");

    const selectedFiles = Array.from(files);

    if (gallery.length + selectedFiles.length > MAX_GALLERY_IMAGES) {
      setError(`You can add up to ${MAX_GALLERY_IMAGES} gallery images.`);
      return;
    }

    const invalidFile = selectedFiles
      .map(validateFile)
      .find((message) => message !== null);

    if (invalidFile) {
      setError(invalidFile);
      return;
    }

    setGalleryUploading(true);

    const uploadedUrls: string[] = [];
    const failedFiles: string[] = [];

    try {
      for (const file of selectedFiles) {
        try {
          const url = await uploadImage(file, "gallery");
          uploadedUrls.push(url);
        } catch {
          failedFiles.push(file.name);
        }
      }

      if (uploadedUrls.length > 0) {
        onGalleryChange([...gallery, ...uploadedUrls]);
      }

      if (failedFiles.length > 0) {
        setError(
          `Could not upload: ${failedFiles.join(", ")}. Successfully uploaded images have been retained.`
        );
      }
    } finally {
      setGalleryUploading(false);
    }
  }

  function removeGalleryImage(index: number) {
    onGalleryChange(gallery.filter((_, imageIndex) => imageIndex !== index));
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#1C2B3C]">
          Project Images
        </h2>
        <p className="mt-1 text-sm text-[#676A70]">
          Upload a cover image and additional project screenshots.
          JPEG, PNG and WebP are supported. Maximum 5 MB per image.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Cover image */}
      <div className="space-y-3">
        <div>
          <h3 className="font-medium text-[#1C2B3C]">Cover Image</h3>
          <p className="text-sm text-[#676A70]">
            The main image displayed on your project card.
          </p>
        </div>

        {coverImage ? (
          <div className="relative max-w-xl overflow-hidden rounded-xl border border-[#D8DEDF]">
            <img
              src={coverImage}
              alt="Project cover preview"
              className="aspect-video w-full object-cover"
            />

            <div className="flex items-center justify-between gap-3 p-3">
              <span className="truncate text-sm text-[#676A70]">
                Cover image uploaded
              </span>

              <button
                type="button"
                onClick={() => onCoverChange("")}
                className="shrink-0 text-sm font-medium text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <div className="flex aspect-video max-w-xl items-center justify-center rounded-xl border-2 border-dashed border-[#C9D1D3] bg-white">
            <p className="text-sm text-[#676A70]">
              No cover image selected
            </p>
          </div>
        )}

        <label className="inline-flex cursor-pointer items-center rounded-lg bg-[#1C2B3C] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#30465D]">
          {coverUploading
            ? "Uploading cover..."
            : coverImage
              ? "Replace cover image"
              : "Upload cover image"}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={coverUploading || galleryUploading}
            onChange={(event) => {
              void handleCoverUpload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
      </div>

      <div className="border-t border-[#D8DEDF]" />

      {/* Gallery images */}
      <div className="space-y-3">
        <div>
          <h3 className="font-medium text-[#1C2B3C]">Gallery Images</h3>
          <p className="text-sm text-[#676A70]">
            Add up to {MAX_GALLERY_IMAGES} additional project images.
            {` ${gallery.length}/${MAX_GALLERY_IMAGES} uploaded.`}
          </p>
        </div>

        {gallery.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {gallery.map((url, index) => (
              <div
                key={`${url}-${index}`}
                className="overflow-hidden rounded-xl border border-[#D8DEDF] bg-white"
              >
                <img
                  src={url}
                  alt={`Project gallery image ${index + 1}`}
                  className="aspect-video w-full object-cover"
                />

                <div className="flex items-center justify-between gap-2 p-2">
                  <span className="text-xs text-[#676A70]">
                    Image {index + 1}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeGalleryImage(index)}
                    className="text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {gallery.length < MAX_GALLERY_IMAGES && (
          <label className="inline-flex cursor-pointer items-center rounded-lg border border-[#1C2B3C] px-4 py-2.5 text-sm font-medium text-[#1C2B3C] transition hover:bg-[#E2E8E9]">
            {galleryUploading ? "Uploading images..." : "Add gallery images"}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              disabled={coverUploading || galleryUploading}
              onChange={(event) => {
                void handleGalleryUpload(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
        )}
      </div>
    </section>
  );
}
