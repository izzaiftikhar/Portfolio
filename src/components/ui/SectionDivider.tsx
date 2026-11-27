export default function SectionDivider() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8" aria-hidden>
      <div
        className="h-px w-full"
        style={{
          background:
            "color-mix(in srgb, var(--t-accent, #1C2B3C) 35%, transparent)",
        }}
      />
    </div>
  );
}