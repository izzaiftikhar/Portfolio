
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";

const LINKS = [
  { label: "About", id: "about" },
  { label: "Skills", id: "skills" },
  { label: "Projects", id: "projects" },
  { label: "Experience", id: "experience" },
  { label: "Education", id: "education" },
  { label: "Contact", id: "contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
  });

  const isHome = pathname === "/";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    if (!isHome) return;

    const update = () => {
      const line = window.innerHeight * 0.4;
      let current = "";

      for (const link of LINKS) {
        const element = document.getElementById(link.id);
        if (element && element.getBoundingClientRect().top <= line) {
          current = link.id;
        }
      }

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

      if (atBottom) current = "contact";
      setActive(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b"
      style={{
        borderColor: "var(--t-border, #C6C7BD)",
        background:
          "color-mix(in srgb, var(--t-bg, #F7F9F9) 88%, transparent)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
      }}
    >
      <motion.div
        aria-hidden="true"
        className="absolute left-0 top-0 h-[2px] w-full origin-left"
        style={{
          scaleX: progress,
          background: "var(--t-accent, #1C2B3C)",
        }}
      />

      <nav
        aria-label="Main navigation"
        className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8"
      >
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="font-serif text-lg font-semibold"
          style={{ color: "var(--t-text, #1C2B3C)" }}
        >
          Izza Iftikhar
        </Link>

        <ul className="hidden items-center gap-5 lg:flex xl:gap-7">
          {LINKS.map((link) => (
            <li key={link.id}>
              <Link
                href={`/#${link.id}`}
                aria-current={active === link.id ? "location" : undefined}
                className="border-b pb-1 text-sm transition-colors"
                style={{
                  color:
                    active === link.id
                      ? "var(--t-text)"
                      : "var(--t-muted)",
                  borderColor:
                    active === link.id
                      ? "var(--t-accent)"
                      : "transparent",
                }}
              >
                {link.label}
              </Link>
            </li>
          ))}

          <li>
            <a
              href="/cv"
              target="_blank"
              rel="noopener noreferrer"
              className="border-b border-transparent pb-1 text-sm transition-colors"
              style={{ color: "var(--t-muted)" }}
            >
              Download CV
            </a>
          </li>
        </ul>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors lg:hidden"
          style={{
            color: "var(--t-text)",
            background: open ? "var(--t-card)" : "transparent",
          }}
        >
          {open ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </nav>

      {open && (
        <div
  id="mobile-navigation"
  className="absolute right-4 top-full mt-2 max-h-[calc(100dvh-5.5rem)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border px-4 pb-3 pt-2 shadow-xl lg:hidden sm:right-8"
  style={{
    background: "var(--t-bg)",
    borderColor: "var(--t-border)",
  }}
>
          <ul className="mx-auto max-w-6xl">
            {LINKS.map((link) => (
              <li key={link.id}>
                <Link
                  href={`/#${link.id}`}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center border-b text-sm font-medium transition-colors"
                  style={{
                    color:
                      active === link.id
                        ? "var(--t-accent)"
                        : "var(--t-text)",
                    borderColor: "var(--t-border)",
                  }}
                >
                  {link.label}
                </Link>
              </li>
            ))}

            <li>
              <a
                href="/cv"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center text-sm font-medium"
                style={{ color: "var(--t-text)" }}
              >
                Download CV
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
