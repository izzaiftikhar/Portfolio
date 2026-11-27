import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { saveAbout } from "./actions";

const input =
  "w-full rounded-lg border border-[#C6C7BD] bg-white px-3 py-2 text-sm text-[#1C2B3C] outline-none focus:border-[#4B5C6C]";

async function AboutForm() {
  await connection();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("about")
    .select("heading,body")
    .limit(1)
    .maybeSingle();

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        About could not be loaded. Did you run the SQL for the about table?
      </p>
    );
  }

  return (
    <form
      action={saveAbout}
      className="max-w-3xl space-y-4 rounded-2xl border border-[#C6C7BD]/60 bg-white p-6 shadow-sm"
    >
      <div>
        <label htmlFor="heading" className="mb-1 block text-sm text-[#4B5C6C]">
          Section heading
        </label>
        <input id="heading" name="heading" defaultValue={data?.heading ?? "About"} className={input} />
      </div>
      <div>
        <label htmlFor="body" className="mb-1 block text-sm text-[#4B5C6C]">
          Text (leave a blank line between paragraphs)
        </label>
        <textarea id="body" name="body" rows={12} defaultValue={data?.body ?? ""} className={input} />
      </div>
      <button type="submit" className="rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]">
        Save About
      </button>
    </form>
  );
}

export default function AboutPage() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-8">
        <h1 className="font-serif text-4xl text-[#1C2B3C]">About</h1>
        <p className="mt-2 text-[#676A70]">Edit your personal introduction.</p>
      </header>
      <Suspense fallback={<p className="text-sm text-[#676A70]">Loading...</p>}>
        <AboutForm />
      </Suspense>
    </main>
  );
}