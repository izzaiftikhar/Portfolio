
import Link from "next/link";
import ProjectForm from "@/components/admin/ProjectForm";

export default function Page() {
  return (
    <main className="min-h-screen bg-[#EBEFF0] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/admin/projects" className="text-sm text-[#676A70] hover:underline">
          ← Back to projects
        </Link>
        <h1 className="mt-4 text-3xl font-semibold text-[#1C2B3C]">
          Add Project
        </h1>
        <p className="mb-8 mt-2 text-sm text-[#676A70]">
          Add project information, upload images and configure publishing.
        </p>

        <div className="rounded-xl border border-[#DADCD5] bg-[#F7F9F9] p-5 sm:p-8">
          <ProjectForm />
        </div>
      </div>
    </main>
  );
}
