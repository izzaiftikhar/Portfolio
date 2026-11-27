import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "@/components/admin/AdminSidebar";
import SignOutButton from "@/components/admin/SignOutButton";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

async function AdminShell({ children }: { children: ReactNode }) {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAdmin = user?.app_metadata?.portfolio_admin === true;

  if (!isAdmin || !user) {
    return <div className="admin-shell">{children}</div>;
  }

  return (
    <div className="admin-shell min-h-screen bg-[#EBEFF0] lg:flex">
      <AdminSidebar email={user.email ?? ""} signOut={<SignOutButton />} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="admin-shell min-h-screen bg-[#EBEFF0]" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}