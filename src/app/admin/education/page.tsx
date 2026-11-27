import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createEducation, updateEducation, deleteEducation } from "./actions";

const input =
  "w-full rounded-lg border border-[#C6C7BD] bg-white px-3 py-2 text-sm text-[#1C2B3C] outline-none focus:border-[#4B5C6C]";

async function EducationList() {
  await connection();
  const supabase = await createClient();

  const { data: items, error } = await supabase
    .from("education")
    .select("id,institution,degree,period,sort_order,published")
    .order("sort_order", { ascending: true });

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Education could not be loaded. Did you run the SQL for the education table?
      </p>
    );
  }

  if (!items?.length) {
    return <p className="text-sm text-[#676A70]">No education yet. Add an entry above.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((e) => (
        <form
          key={e.id}
          action={updateEducation}
          className="grid items-center gap-3 rounded-xl border border-[#C6C7BD]/60 bg-white p-4 md:grid-cols-[1.3fr_1.3fr_1fr_80px_auto_auto]"
        >
          <input type="hidden" name="id" value={e.id} />
          <input name="institution" defaultValue={e.institution} required className={input} aria-label="Institution" />
          <input name="degree" defaultValue={e.degree ?? ""} placeholder="Degree" className={input} aria-label="Degree" />
          <input name="period" defaultValue={e.period ?? ""} placeholder="2025 – Present" className={input} aria-label="Period" />
          <input name="sort_order" type="number" defaultValue={e.sort_order} className={input} aria-label="Order" />
          <label className="flex items-center gap-2 text-sm text-[#4B5C6C]">
            <input type="checkbox" name="published" defaultChecked={e.published} />
            Published
          </label>
          <div className="flex gap-2">
            <button type="submit" className="rounded-lg bg-[#1C2B3C] px-4 py-2 text-sm text-white hover:bg-[#4B5C6C]">
              Save
            </button>
            <button
              type="submit"
              formAction={deleteEducation}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        </form>
      ))}
    </div>
  );
}

export default function EducationPage() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-8">
        <h1 className="font-serif text-4xl text-[#1C2B3C]">Education</h1>
        <p className="mt-2 text-[#676A70]">Manage your education history.</p>
      </header>

      <form
        action={createEducation}
        className="mb-8 grid items-center gap-3 rounded-2xl border border-[#C6C7BD]/60 bg-[#EBEFF0] p-5 md:grid-cols-[1.3fr_1.3fr_1fr_80px_auto_auto]"
      >
        <input name="institution" required placeholder="Institution" className={input} aria-label="Institution" />
        <input name="degree" placeholder="Degree" className={input} aria-label="Degree" />
        <input name="period" placeholder="Period" className={input} aria-label="Period" />
        <input name="sort_order" type="number" defaultValue={0} className={input} aria-label="Order" />
        <label className="flex items-center gap-2 text-sm text-[#4B5C6C]">
          <input type="checkbox" name="published" defaultChecked />
          Published
        </label>
        <button type="submit" className="rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]">
          + Add
        </button>
      </form>

      <Suspense fallback={<p className="text-sm text-[#676A70]">Loading...</p>}>
        <EducationList />
      </Suspense>
    </main>
  );
}