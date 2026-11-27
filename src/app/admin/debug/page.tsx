import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function Debug() {
  await connection();
  const supabase = await createClient();
  const out: Record<string, unknown> = {};

  out.supabase_host = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host
    : "MISSING NEXT_PUBLIC_SUPABASE_URL";
  out.has_key = Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  for (const table of ["projects", "skills", "experience", "about", "education"]) {
    try {
      const { count, error } = await supabase
        .from(table)
        .select("*", { count: "exact", head: true });
      out[table] = error
        ? `ERROR ${error.code ?? ""}: ${error.message}`
        : `OK, ${count} rows`;
    } catch (e) {
      out[table] = `THROWN: ${e instanceof Error ? e.message : String(e)}`;
    }
  }

  return (
    <pre className="overflow-auto rounded-xl bg-white p-6 text-sm text-[#1C2B3C]">
      {JSON.stringify(out, null, 2)}
    </pre>
  );
}

export default function DebugPage() {
  return (
    <main className="p-8">
      <h1 className="mb-4 font-serif text-3xl text-[#1C2B3C]">Debug</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Debug />
      </Suspense>
    </main>
  );
}