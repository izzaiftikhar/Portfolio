"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      onClick={signOut}
      className="rounded-lg border border-[#C6C7BD] px-4 py-2 text-sm text-[#1C2B3C] transition hover:bg-[#C6C7BD]/40"
    >
      Sign out
    </button>
  );
}