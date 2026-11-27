import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  createExperience,
  updateExperience,
  deleteExperience,
} from "./actions";

const input =
  "w-full rounded-lg border border-[#C6C7BD] bg-white px-3 py-2 text-sm text-[#1C2B3C] outline-none focus:border-[#4B5C6C]";

async function ExperienceList() {
  await connection();
  const supabase = await createClient();

  const { data: items, error } = await supabase
    .from("experience")
    .select("id,role,company,location,period,description,technologies,sort_order,published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Experience could not be loaded. Did you run the SQL for the experience table?
      </p>
    );
  }

  if (!items?.length) {
    return <p className="text-sm text-[#676A70]">No experience yet. Add your first entry above.</p>;
  }

  return (
    <div className="space-y-4">
      {items.map((e) => (
        <form
          key={e.id}
          action={updateExperience}
          className="space-y-3 rounded-xl border border-[#C6C7BD]/60 bg-white p-5"
        >
          <input type="hidden" name="id" value={e.id} />
          <div className="grid gap-3 md:grid-cols-2">
            <input name="role" defaultValue={e.role} required className={input} aria-label="Role" />
            <input name="company" defaultValue={e.company} required className={input} aria-label="Company" />
            <input name="location" defaultValue={e.location ?? ""} placeholder="Location" className={input} aria-label="Location" />
            <input name="period" defaultValue={e.period ?? ""} placeholder="Jul 2026 – Present" className={input} aria-label="Period" />
          </div>
          <textarea name="description" defaultValue={e.description ?? ""} rows={3} placeholder="Description" className={input} aria-label="Description" />
          <input name="technologies" defaultValue={(e.technologies ?? []).join(", ")} placeholder="Technologies, comma separated" className={input} aria-label="Technologies" />
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-[#4B5C6C]">
              Order
              <input name="sort_order" type="number" defaultValue={e.sort_order} className={`${input} w-20`} />
            </label>
            <label className="flex items-center gap-2 text-sm text-[#4B5C6C]">
              <input type="checkbox" name="published" defaultChecked={e.published} />
              Published
            </label>
            <div className="ml-auto flex gap-2">
              <button type="submit" className="rounded-lg bg-[#1C2B3C] px-4 py-2 text-sm text-white hover:bg-[#4B5C6C]">
                Save
              </button>
              <button
                type="submit"
                formAction={deleteExperience}
                className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </div>
        </form>
      ))}
    </div>
  );
}

export default function ExperiencePage() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-8">
        <h1 className="font-serif text-4xl text-[#1C2B3C]">Experience</h1>
        <p className="mt-2 text-[#676A70]">Manage your work experience and internships.</p>
      </header>

      <form
        action={createExperience}
        className="mb-8 space-y-3 rounded-2xl border border-[#C6C7BD]/60 bg-[#EBEFF0] p-5"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <input name="role" required placeholder="Role" className={input} aria-label="Role" />
          <input name="company" required placeholder="Company" className={input} aria-label="Company" />
          <input name="location" placeholder="Location (Remote / On-site)" className={input} aria-label="Location" />
          <input name="period" placeholder="Period (e.g. Jul 2026 – Present)" className={input} aria-label="Period" />
        </div>
        <textarea name="description" rows={3} placeholder="Description" className={input} aria-label="Description" />
        <input name="technologies" placeholder="Technologies, comma separated" className={input} aria-label="Technologies" />
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-[#4B5C6C]">
            Order
            <input name="sort_order" type="number" defaultValue={0} className={`${input} w-20`} />
          </label>
          <label className="flex items-center gap-2 text-sm text-[#4B5C6C]">
            <input type="checkbox" name="published" defaultChecked />
            Published
          </label>
          <button type="submit" className="ml-auto rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]">
            + Add experience
          </button>
        </div>
      </form>

      <Suspense fallback={<p className="text-sm text-[#676A70]">Loading experience...</p>}>
        <ExperienceList />
      </Suspense>
    </main>
  );
}