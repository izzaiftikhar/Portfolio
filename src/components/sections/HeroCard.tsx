"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BadgeCheck, Terminal } from "lucide-react";

type Meta = { label: string; value: string };

type HeroCardProps = {
  tab?: string;
  tabDot?: boolean;
  initials?: string;
  avatarMode?: "initials" | "icon" | "image";
  avatarUrl?: string;
  showVerified?: boolean;
  name?: string;
  title?: string;
  meta?: Meta[];
  description?: string;
  footerValue?: string;
  footerLabel?: string;
  ctaLabel?: string;
  ctaHref?: string;
};

// Every color comes from the active site theme (set in Admin → Settings).
const T = {
  card: "var(--t-card, #101A2A)",
  accent: "var(--t-accent, #D8B879)",
  onAccent: "var(--t-on-accent, #1A1405)",
  text: "var(--t-text, #F3EFE6)",
  muted: "var(--t-muted, #9AA3B2)",
  border: "var(--t-border, rgba(255,255,255,0.14))",
  glow: "var(--t-glow, rgba(216,184,121,0.35))",
};

const bodyFrom = `color-mix(in srgb, ${T.accent} 16%, ${T.card})`;
const bodyMid = T.card;
const bodyTo = `color-mix(in srgb, ${T.card} 80%, black)`;
const footerBg = `color-mix(in srgb, ${T.text} 6%, transparent)`;
const pillBg = `color-mix(in srgb, ${T.card} 88%, ${T.text})`;

const R = 24; // card corner radius
const CR = 16; // notch corner radius
const PILL_H = 44;
const GAP_X = 26; // space between notch wall and pill
const GAP_Y = 15; // space below the pill

function cardPath(w: number, h: number, nw: number, nh: number) {
  if (nw <= 0) {
    return [
      `M${R} 0`,
      `H${w - R}`,
      `A${R} ${R} 0 0 1 ${w} ${R}`,
      `V${h - R}`,
      `A${R} ${R} 0 0 1 ${w - R} ${h}`,
      `H${R}`,
      `A${R} ${R} 0 0 1 0 ${h - R}`,
      `V${R}`,
      `A${R} ${R} 0 0 1 ${R} 0Z`,
    ].join(" ");
  }
  const x = w - nw;
  return [
    `M${R} 0`,
    `H${x - CR}`,
    `A${CR} ${CR} 0 0 1 ${x} ${CR}`,
    `V${nh - CR}`,
    `A${CR} ${CR} 0 0 0 ${x + CR} ${nh}`,
    `H${w - R}`,
    `A${R} ${R} 0 0 1 ${w} ${nh + R}`,
    `V${h - R}`,
    `A${R} ${R} 0 0 1 ${w - R} ${h}`,
    `H${R}`,
    `A${R} ${R} 0 0 1 0 ${h - R}`,
    `V${R}`,
    `A${R} ${R} 0 0 1 ${R} 0Z`,
  ].join(" ");
}

export default function HeroCard({
  tab = "FULL-STACK DEVELOPER",
  tabDot = true,
  initials = "IZ",
  avatarMode = "initials",
  avatarUrl = "",
  showVerified = true,
  name = "Izza Iftikhar",
  title = "Web Developer",
  meta = [
    { label: "Focus", value: "Full-Stack" },
    { label: "Stack", value: "Next.js . Flask" },
    { label: "Backend", value: "Python . APIs" },
  ],
  description = "CS student & Web Developer building full-stack applications, REST APIs, database-driven platforms & digital experiences.",
  footerValue = "Open To Work",
  footerLabel,
  ctaLabel = "Let's talk",
  ctaHref = "#contact",
}: HeroCardProps) {
  const reduce = useReducedMotion();
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const mode = avatarMode === "image" && !avatarUrl ? "initials" : avatarMode;
  const hasTab = tab.trim().length > 0;

  const boxRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 440, h: 480 });
  const [pillW, setPillW] = useState(() => Math.round(tab.length * 7.6 + 36));

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => setSize({ w: box.offsetWidth, h: box.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;
    const measure = () => setPillW(pill.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pill);
    return () => ro.disconnect();
  }, [tab, tabDot, hasTab]);

  const { w, h } = size;
  const maxNotch = w - (R + CR) - 40;
  const nw = hasTab ? Math.min(pillW + GAP_X, maxNotch) : 0;
  const nh = hasTab ? PILL_H + GAP_Y : 0;
  const d = cardPath(w, h, nw, nh);

  return (
    <motion.div
      className="relative mx-auto w-full max-w-[440px]"
      style={{ filter: "drop-shadow(0 28px 40px rgba(0,0,0,0.45))" }}
      animate={reduce ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Pill in the notch */}
      {hasTab && (
        <div
          ref={pillRef}
          className="absolute right-0 top-0 z-10 flex items-center gap-2 whitespace-nowrap rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.06em]"
          style={{
            height: PILL_H,
            maxWidth: "75%",
            background: pillBg,
            boxShadow: `inset 0 0 0 1px ${T.border}`,
            color: T.text,
          }}
        >
          {tabDot && (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: T.accent, boxShadow: `0 0 10px ${T.glow}` }}
            />
          )}
          {tab}
        </div>
      )}

      <div ref={boxRef} className="relative">
        {/* Card fill */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
        >
          <defs>
            <linearGradient id={`g${gid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" style={{ stopColor: bodyFrom }} />
              <stop offset="45%" style={{ stopColor: bodyMid }} />
              <stop offset="100%" style={{ stopColor: bodyTo }} />
            </linearGradient>
          </defs>
          <path d={d} fill={`url(#g${gid})`} />
        </svg>

        {/* Content */}
        <div className="relative" style={{ color: T.text }}>
          <div className="px-8 pb-8 pt-9">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl font-serif text-lg font-semibold"
                style={{
                  background: `linear-gradient(135deg, ${T.accent}, color-mix(in srgb, ${T.accent} 60%, black))`,
                  color: T.onAccent,
                }}
              >
                {mode === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={name}
                    className="h-full w-full object-cover"
                  />
                ) : mode === "icon" ? (
  <Terminal className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                ) : (
                  initials
                )}
              </div>
              <div className="flex items-center gap-1.5 text-[17px] font-bold">
                {name}
                {showVerified && (
                  <BadgeCheck className="h-4 w-4" style={{ color: T.accent }} />
                )}
              </div>
            </div>

            <h3 className="mt-10 text-[34px] font-bold leading-[1.1] tracking-[-0.02em]">
              {title}
            </h3>

            {meta.length > 0 && (
              <dl className="mt-7 flex">
                {meta.map((m, i) => (
                  <div
                    key={`${m.label}-${i}`}
                    className="min-w-0 flex-1 px-2 py-2 text-center"
                    style={
                      i > 0 ? { borderLeft: `1px solid ${T.border}` } : undefined
                    }
                  >
                    <dt className="text-[11px]" style={{ color: T.muted }}>
                      {m.label}
                    </dt>
                    <dd className="mt-2 break-words text-[13px] font-bold leading-5">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {description && (
              <p
                className="mt-8 text-[12.5px] leading-[1.6]"
                style={{ color: T.muted }}
              >
                {description}
              </p>
            )}
          </div>

          {/* Footer strip */}
          <div
            className="flex items-center justify-between gap-4 px-8 py-5"
            style={{
              background: footerBg,
              borderRadius: `0 0 ${R}px ${R}px`,
            }}
          >
            <div>
              <p className="text-[19px] font-bold tracking-[-0.01em]">
                {footerValue}
              </p>
              {footerLabel && (
                <p className="text-xs" style={{ color: T.muted }}>
                  {footerLabel}
                </p>
              )}
            </div>

            <Link
              href={ctaHref}
              className="group inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-6 text-[13px] font-semibold transition-transform duration-300 hover:scale-[1.04]"
              style={{
                background: `linear-gradient(180deg, color-mix(in srgb, ${T.accent} 70%, white), ${T.accent})`,
                color: T.onAccent,
                boxShadow: `0 0 28px ${T.glow}`,
              }}
            >
              {ctaLabel}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Card outline */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
        >
          <path
            d={d}
            fill="none"
            strokeWidth={1.5}
            style={{ stroke: T.border }}
          />
        </svg>
      </div>
    </motion.div>
  );
}