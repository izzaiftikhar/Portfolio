"use client";

import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-auto border-t border-[#C6C7BD] bg-[#F7F9F9] px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-sm text-[#676A70]">
        <p>© Izza Iftikhar. All rights reserved.</p>
        <a href="#home" className="transition hover:text-[#1C2B3C]">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}