"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavItem = { href: string; label: string; soon?: boolean };

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/projects/new", label: "Add Project" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/experience", label: "Experience" },
  { href: "/admin/education", label: "Education" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/media", label: "Media Library" },
  { href: "/admin/settings", label: "Settings" },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/projects") {
    return (
      pathname.startsWith("/admin/projects") &&
      pathname !== "/admin/projects/new"
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminSidebar({
  email,
  signOut,
}: {
  email: string;
  signOut: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#1C2B3C] text-white lg:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <p className="font-serif text-lg tracking-wide">Portfolio Admin</p>
        </div>

        <div className="border-b border-white/10 px-6 py-5">
          <p className="truncate text-xs text-[#C6C7BD]" title={email}>
            {email}
          </p>
          <p className="mt-1 flex items-center gap-2 text-xs text-[#C6C7BD]">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Online
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);

            if (item.soon) {
              return (
                <span
                  key={item.href}
                  className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2.5 text-sm text-white/35"
                >
                  {item.label}
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider">
                    Soon
                  </span>
                </span>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center rounded-lg px-3 py-2.5 text-sm transition ${
                  active
                    ? "bg-white/10 font-medium text-white"
                    : "text-[#C6C7BD] hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">{signOut}</div>
      </aside>

      {/* Mobile top bar */}
      <header className="bg-[#1C2B3C] text-white lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="font-serif text-base">Portfolio Admin</p>
          {signOut}
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
          {NAV.filter((i) => !i.soon).map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm ${
                  active
                    ? "bg-white text-[#1C2B3C]"
                    : "bg-white/10 text-[#C6C7BD]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}