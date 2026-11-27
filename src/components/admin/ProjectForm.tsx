
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "@/components/admin/ImageUploader";
import {
  createProject,
  updateProject,
} from "@/app/admin/projects/actions";
import type { ProjectInput } from "@/app/admin/projects/actions";

type ExistingProject = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  category: string | null;
  technologies: string[] | null;
  cover_image: string | null;
  gallery: string[] | null;
  github_url: string | null;
  live_url: string | null;
  featured: boolean | null;
  published: boolean | null;
  sort_order: number | null;
};

type ProjectFormProps = {
  initialProject?: ExistingProject | null;
};

const inputClass =
  "w-full rounded-lg border border-[#C9D1D3] bg-white px-3 py-2.5 text-sm text-[#1C2B3C] outline-none transition placeholder:text-[#9AA1A5] focus:border-[#1C2B3C] focus:ring-2 focus:ring-[#1C2B3C]/10";

const labelClass = "mb-1.5 block text-sm font-medium text-[#1C2B3C]";

function createInitialValues(
  project?: ExistingProject | null
): ProjectInput {
  return {
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    summary: project?.summary ?? "",
    description: project?.description ?? "",
    category: project?.category ?? "",
    technologies: project?.technologies ?? [],
    cover_image: project?.cover_image ?? "",
    gallery: project?.gallery ?? [],
    github_url: project?.github_url ?? "",
    live_url: project?.live_url ?? "",
    featured: project?.featured ?? false,
    published: project?.published ?? false,
    sort_order: project?.sort_order ?? 0,
  };
}

function generateSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function ProjectForm({
  initialProject = null,
}: ProjectFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProject?.id);

  const [formData, setFormData] = useState<ProjectInput>(() =>
    createInitialValues(initialProject)
  );
  const [technologiesInput, setTechnologiesInput] = useState(() =>
    (initialProject?.technologies ?? []).join(", ")
  );
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function updateField<K extends keyof ProjectInput>(
    field: K,
    value: ProjectInput[K]
  ) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleTitleChange(value: string) {
    setFormData((current) => ({
      ...current,
      title: value,
      slug: slugManuallyEdited ? current.slug : generateSlug(value),
    }));
  }

  function handleSlugChange(value: string) {
    setSlugManuallyEdited(true);

    updateField(
      "slug",
      generateSlug(value)
    );
  }

  function handleTechnologiesChange(value: string) {
    setTechnologiesInput(value);

    updateField(
      "technologies",
      value
        .split(",")
        .map((technology) => technology.trim())
        .filter(Boolean)
    );
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!formData.title.trim()) {
      setError("Project title is required.");
      return;
    }

    if (!formData.slug.trim()) {
      setError("Project slug is required.");
      return;
    }

    if (formData.technologies.length > 30) {
      setError("You can add up to 30 technologies.");
      return;
    }

    setSaving(true);

    try {
      const result = isEditing && initialProject
        ? await updateProject(initialProject.id, formData)
        : await createProject(formData);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setSuccessMessage(
        isEditing
          ? "Project updated successfully."
          : "Project created successfully."
      );

      router.refresh();

      if (!isEditing) {
        router.push("/admin/projects");
      }
    } catch {
      setError("Something went wrong while saving the project.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {successMessage}
        </div>
      )}

      {/* Basic information */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1C2B3C]">
            Basic Information
          </h2>
          <p className="mt-1 text-sm text-[#676A70]">
            Add the main details visitors will see about this project.
          </p>
        </div>

        <div>
          <label htmlFor="title" className={labelClass}>
            Project title *
          </label>
          <input
            id="title"
            type="text"
            required
            maxLength={150}
            value={formData.title}
            onChange={(event) => handleTitleChange(event.target.value)}
            placeholder="e.g. BioCode Innovators"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="slug" className={labelClass}>
            URL slug *
          </label>
          <input
            id="slug"
            type="text"
            required
            maxLength={160}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            value={formData.slug}
            onChange={(event) => handleSlugChange(event.target.value)}
            placeholder="biocode-innovators"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-[#676A70]">
            Project page: /projects/{formData.slug || "your-project"}
          </p>
        </div>

        <div>
          <label htmlFor="summary" className={labelClass}>
            Short summary
          </label>
          <textarea
            id="summary"
            rows={3}
            maxLength={500}
            value={formData.summary}
            onChange={(event) =>
              updateField("summary", event.target.value)
            }
            placeholder="A short introduction to this project..."
            className={inputClass}
          />
          <p className="mt-1 text-xs text-[#676A70]">
            Maximum 500 characters.
          </p>
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Full description
          </label>
          <textarea
            id="description"
            rows={8}
            maxLength={20000}
            value={formData.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            placeholder="Explain the project, its purpose, features and implementation..."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="category" className={labelClass}>
            Category
          </label>
          <input
            id="category"
            type="text"
            value={formData.category}
            onChange={(event) =>
              updateField("category", event.target.value)
            }
            placeholder="e.g. Full-Stack Development"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="technologies" className={labelClass}>
            Technologies
          </label>
          <input
            id="technologies"
            type="text"
            value={technologiesInput}
            onChange={(event) =>
              handleTechnologiesChange(event.target.value)
            }
            placeholder="Next.js, TypeScript, Supabase, Tailwind CSS"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-[#676A70]">
            Separate technologies with commas. Maximum 30.
          </p>
        </div>
      </section>

      <div className="border-t border-[#D8DEDF]" />

      {/* Project images */}
      <ImageUploader
        coverImage={formData.cover_image}
        gallery={formData.gallery}
        onCoverChange={(url) => updateField("cover_image", url)}
        onGalleryChange={(urls) => updateField("gallery", urls)}
      />

      <div className="border-t border-[#D8DEDF]" />

      {/* Project links */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1C2B3C]">
            Project Links
          </h2>
          <p className="mt-1 text-sm text-[#676A70]">
            Add links visitors can use to explore your work.
          </p>
        </div>

        <div>
          <label htmlFor="github_url" className={labelClass}>
            GitHub repository URL
          </label>
          <input
            id="github_url"
            type="url"
            value={formData.github_url}
            onChange={(event) =>
              updateField("github_url", event.target.value)
            }
            placeholder="https://github.com/username/project"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="live_url" className={labelClass}>
            Live project URL
          </label>
          <input
            id="live_url"
            type="url"
            value={formData.live_url}
            onChange={(event) =>
              updateField("live_url", event.target.value)
            }
            placeholder="https://example.com"
            className={inputClass}
          />
        </div>
      </section>

      <div className="border-t border-[#D8DEDF]" />

      {/* Publishing settings */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1C2B3C]">
            Publishing Settings
          </h2>
          <p className="mt-1 text-sm text-[#676A70]">
            Control how and where this project appears.
          </p>
        </div>

        <div>
          <label htmlFor="sort_order" className={labelClass}>
            Display order
          </label>
          <input
            id="sort_order"
            type="number"
            min={0}
            max={100000}
            value={formData.sort_order}
            onChange={(event) =>
              updateField(
                "sort_order",
                Number(event.target.value)
              )
            }
            className={inputClass}
          />
          <p className="mt-1 text-xs text-[#676A70]">
            Lower numbers appear first.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={formData.featured}
            onChange={(event) =>
              updateField("featured", event.target.checked)
            }
            className="mt-1 h-4 w-4 accent-[#1C2B3C]"
          />
          <span>
            <span className="block text-sm font-medium text-[#1C2B3C]">
              Featured project
            </span>
            <span className="text-xs text-[#676A70]">
              Mark this project for featured-project sections.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={formData.published}
            onChange={(event) =>
              updateField("published", event.target.checked)
            }
            className="mt-1 h-4 w-4 accent-[#1C2B3C]"
          />
          <span>
            <span className="block text-sm font-medium text-[#1C2B3C]">
              Publish project
            </span>
            <span className="text-xs text-[#676A70]">
              Published projects can be displayed publicly.
            </span>
          </span>
        </label>
      </section>

      {/* Submit */}
      <div className="flex flex-wrap items-center gap-3 border-t border-[#D8DEDF] pt-6">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#1C2B3C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#30465D] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving
            ? "Saving..."
            : isEditing
              ? "Save changes"
              : "Create project"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => router.push("/admin/projects")}
          className="rounded-lg border border-[#C9D1D3] px-6 py-3 text-sm font-medium text-[#1C2B3C] transition hover:bg-[#E2E8E9] disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
