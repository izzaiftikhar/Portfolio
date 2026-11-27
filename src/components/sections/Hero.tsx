import Link from "next/link";
import { getSettings } from "@/lib/settings";
import TypingHeadline from "./TypingHeadline";
import Reveal from "./Reveal";
import TextReveal from "./TextReveal";
import StatsCounter from "./StatsCounter";
import HeroCard from "./HeroCard";

function renderStatValue(value: string) {
  const match = value.match(/^([^0-9-]*)(-?\d+(?:\.\d+)?)(.*)$/);

  if (!match) return value;

  const [, prefix, number, suffix] = match;
  const numericValue = Number(number);

  if (!Number.isFinite(numericValue)) return value;

  const decimals = number.includes(".")
    ? number.split(".")[1].length
    : 0;

  return (
    <StatsCounter
      value={numericValue}
      prefix={prefix}
      suffix={suffix}
      decimals={decimals}
      duration={1.6}
      className="font-serif text-3xl text-[#1C2B3C]"
    />
  );
}

export default async function Hero() {
  const s = await getSettings();
  const stats = s.hero_stats.filter((x) => x.value);

  return (
    <section
      id="home"
      className="flex min-h-[88svh] items-center bg-[#F7F9F9] px-4 pb-14 pt-24 sm:px-8 sm:pb-20 sm:pt-28"
    >
      <div
        className={`mx-auto grid w-full max-w-6xl items-center gap-10 sm:gap-14 ${
          s.hero_card.enabled
            ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]"
            : ""
        }`}
      >
        <div className="min-w-0">
          <Reveal delay={0.1} y={18}>
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-[#4B5C6C]">
              <TextReveal>{s.hero_eyebrow}</TextReveal>
            </p>
          </Reveal>

          <TypingHeadline phrases={s.hero_phrases} />

          <Reveal delay={0.15} y={22}>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#676A70] sm:mt-6 sm:text-lg sm:leading-8">
              <TextReveal stagger={0.025}>{s.hero_paragraph}</TextReveal>
            </p>
          </Reveal>

          <Reveal delay={0.2} y={20}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                href="/projects"
                className="inline-flex items-center rounded-full bg-[#1C2B3C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#4B5C6C]"
              >
                {s.hero_primary_label}
              </Link>

              <a
                href="#contact"
                className="inline-flex items-center rounded-full border border-[#C6C7BD] px-6 py-3 text-sm font-medium text-[#1C2B3C] transition hover:bg-[#EBEFF0]"
              >
                {s.hero_secondary_label}
              </a>
            </div>
          </Reveal>

          {stats.length > 0 && (
            <div className="mt-14 flex flex-wrap gap-x-12 gap-y-6 border-t border-[#C6C7BD] pt-8">
              {stats.map((st, i) => (
                <Reveal key={i} delay={0.1 + i * 0.12} y={18}>
                  <div>
                    <p>{renderStatValue(st.value)}</p>

                    {st.label && (
                      <p className="mt-1 font-mono text-xs uppercase tracking-[0.14em] text-[#4B5C6C]">
                        {st.label}
                      </p>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        {s.hero_card.enabled && (
          <Reveal delay={0.25} y={30}>
            <HeroCard
              tab={s.hero_card.tab}
              tabDot={s.hero_card.tab_dot}
              initials={s.hero_card.initials}
              avatarMode={s.hero_card.avatar_mode}
              avatarUrl={s.hero_card.avatar_url}
              showVerified={s.hero_card.show_verified}
              name={s.hero_card.name}
              title={s.hero_card.title}
              meta={s.hero_card.meta}
              description={s.hero_card.description}
              footerValue={s.hero_card.footer_value}
              footerLabel={s.hero_card.footer_label}
              ctaLabel={s.hero_card.cta_label}
              ctaHref={s.hero_card.cta_href}
            />
          </Reveal>
        )}
      </div>
    </section>
  );
}