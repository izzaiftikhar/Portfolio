import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { THEMES } from "@/lib/themes";
import CvManager, { type CvItem } from "@/components/admin/CvManager";
import {
  saveHero,
  saveTheme,
  saveHeroCard,
  resetHeroCard,
  saveQuoteCard,
  resetQuoteCard,
} from "./actions";
import {
  DEFAULT_SETTINGS,
  DEFAULT_HERO_CARD,
  DEFAULT_QUOTE_CARD,
  type HeroStat,
  type HeroCardData,
  type QuoteCardData,
} from "@/lib/settings";

const input =
  "w-full rounded-lg border border-[#C6C7BD] bg-white px-3 py-2 text-sm text-[#1C2B3C] outline-none focus:border-[#4B5C6C]";
const label = "mb-1 block text-sm text-[#4B5C6C]";
const check = "flex items-center gap-3 text-sm text-[#1C2B3C]";

function Card({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#C6C7BD]/60 bg-white p-6 shadow-sm">
      <h2 className="font-serif text-2xl text-[#1C2B3C]">{title}</h2>
      {note && <p className="mt-1 text-sm text-[#676A70]">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

async function SettingsContent() {
  await connection();
  const supabase = await createClient();

  const [settingsRes, cvRes] = await Promise.all([
    supabase.from("settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("cv_files")
      .select("id,title,file_url,file_path,is_active,created_at")
      .order("created_at", { ascending: false }),
  ]);

  if (settingsRes.error || cvRes.error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Settings could not be loaded:{" "}
        {(settingsRes.error ?? cvRes.error)?.message}. Did you run the settings
        SQL?
      </p>
    );
  }

  const s = settingsRes.data;

  const phrases: string[] =
    Array.isArray(s?.hero_phrases) && s.hero_phrases.length
      ? s.hero_phrases
      : DEFAULT_SETTINGS.hero_phrases;

  const stats: HeroStat[] = Array.isArray(s?.hero_stats)
    ? s.hero_stats
    : [];

  const currentTheme: string = s?.theme ?? "classic";

  const card = {
    ...DEFAULT_HERO_CARD,
    ...(s?.hero_card ?? {}),
  } as HeroCardData;

  const cardMeta = Array.isArray(card.meta) ? card.meta : [];

  const quoteCard: QuoteCardData = {
    ...DEFAULT_QUOTE_CARD,
    ...(s?.quote_card ?? {}),
  };

  return (
    <div className="max-w-5xl space-y-6">
      <Card
        title="Hero"
        note="The top of your homepage. Put each typing headline on its own line, in the order you want."
      >
        <form action={saveHero} className="space-y-4">
          <div>
            <label className={label} htmlFor="eyebrow">
              Small line above the headline
            </label>
            <input
              id="eyebrow"
              name="eyebrow"
              defaultValue={
                s?.hero_eyebrow ?? DEFAULT_SETTINGS.hero_eyebrow
              }
              className={input}
            />
          </div>

          <div>
            <label className={label} htmlFor="phrases">
              Typing headlines (one per line)
            </label>
            <textarea
              id="phrases"
              name="phrases"
              rows={4}
              defaultValue={phrases.join("\n")}
              className={input}
            />
          </div>

          <div>
            <label className={label} htmlFor="paragraph">
              Paragraph under the headline
            </label>
            <textarea
              id="paragraph"
              name="paragraph"
              rows={3}
              defaultValue={
                s?.hero_paragraph ?? DEFAULT_SETTINGS.hero_paragraph
              }
              className={input}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="primary">
                First button label
              </label>
              <input
                id="primary"
                name="primary"
                defaultValue={s?.hero_primary_label ?? "View projects"}
                className={input}
              />
            </div>

            <div>
              <label className={label} htmlFor="secondary">
                Second button label
              </label>
              <input
                id="secondary"
                name="secondary"
                defaultValue={s?.hero_secondary_label ?? "Get in touch"}
                className={input}
              />
            </div>
          </div>

          <div>
            <p className={label}>
              Stats under the buttons (up to 4, leave the value empty to hide
              one)
            </p>

            <div className="space-y-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr]">
                  <input
                    name={`stat_value_${i}`}
                    defaultValue={stats[i]?.value ?? ""}
                    placeholder="Value (e.g. 12)"
                    className={input}
                    aria-label={`Stat ${i + 1} value`}
                  />
                  <input
                    name={`stat_label_${i}`}
                    defaultValue={stats[i]?.label ?? ""}
                    placeholder="Label (e.g. projects built)"
                    className={input}
                    aria-label={`Stat ${i + 1} label`}
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]"
          >
            Save hero
          </button>
        </form>
      </Card>

      <Card
        title="Hero card"
        note="The card beside your headline. Edit its text, or hide it and the hero goes full width."
      >
        <form action={saveHeroCard} className="space-y-4">
          <label className={check}>
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={card.enabled}
              className="h-4 w-4"
            />
            Show the hero card
          </label>

          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <div>
              <label className={label} htmlFor="hc_tab">
                Corner pill text (leave empty to hide the pill)
              </label>
              <input
                id="hc_tab"
                name="tab"
                defaultValue={card.tab}
                className={input}
              />
            </div>

            <label className={`${check} sm:pt-6`}>
              <input
                type="checkbox"
                name="tab_dot"
                defaultChecked={card.tab_dot}
                className="h-4 w-4"
              />
              Show dot in pill
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_0.5fr]">
            <div>
              <label className={label} htmlFor="hc_name">
                Name
              </label>
              <input
                id="hc_name"
                name="name"
                defaultValue={card.name}
                className={input}
              />
            </div>

            <div>
              <label className={label} htmlFor="hc_title">
                Title
              </label>
              <input
                id="hc_title"
                name="title"
                defaultValue={card.title}
                className={input}
              />
            </div>

            <div>
              <label className={label} htmlFor="hc_initials">
                Initials
              </label>
              <input
                id="hc_initials"
                name="initials"
                maxLength={3}
                defaultValue={card.initials}
                className={input}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[0.6fr_1fr_auto]">
            <div>
              <label className={label} htmlFor="hc_avatar_mode">
                Avatar
              </label>
              <select
                id="hc_avatar_mode"
                name="avatar_mode"
                defaultValue={card.avatar_mode}
                className={input}
              >
                <option value="icon">Icon</option>
                <option value="initials">Initials</option>
                <option value="image">Image</option>
              </select>
            </div>

            <div>
              <label className={label} htmlFor="hc_avatar_url">
                Avatar image URL (only used for Image)
              </label>
              <input
                id="hc_avatar_url"
                name="avatar_url"
                defaultValue={card.avatar_url}
                placeholder="https://..."
                className={input}
              />
            </div>

            <label className={`${check} sm:pt-6`}>
              <input
                type="checkbox"
                name="show_verified"
                defaultChecked={card.show_verified}
                className="h-4 w-4"
              />
              Verified tick
            </label>
          </div>

          <div>
            <p className={label}>
              Details row (up to 4, leave a pair empty to hide it)
            </p>

            <div className="space-y-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-2">
                  <input
                    name={`meta_label_${i}`}
                    defaultValue={cardMeta[i]?.label ?? ""}
                    placeholder="Label (e.g. Focus)"
                    className={input}
                    aria-label={`Detail ${i + 1} label`}
                  />
                  <input
                    name={`meta_value_${i}`}
                    defaultValue={cardMeta[i]?.value ?? ""}
                    placeholder="Value (e.g. Full-Stack)"
                    className={input}
                    aria-label={`Detail ${i + 1} value`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className={label} htmlFor="hc_description">
              Description
            </label>
            <textarea
              id="hc_description"
              name="description"
              rows={3}
              defaultValue={card.description}
              className={input}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="hc_footer">
                Bottom text
              </label>
              <input
                id="hc_footer"
                name="footer_value"
                defaultValue={card.footer_value}
                className={input}
              />
            </div>

            <div>
              <label className={label} htmlFor="hc_footer_label">
                Small line under bottom text (optional)
              </label>
              <input
                id="hc_footer_label"
                name="footer_label"
                defaultValue={card.footer_label}
                className={input}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="hc_cta">
                Button label
              </label>
              <input
                id="hc_cta"
                name="cta_label"
                defaultValue={card.cta_label}
                className={input}
              />
            </div>

            <div>
              <label className={label} htmlFor="hc_href">
                Button link
              </label>
              <input
                id="hc_href"
                name="cta_href"
                defaultValue={card.cta_href}
                placeholder="#contact"
                className={input}
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]"
          >
            Save hero card
          </button>
        </form>

        <form action={resetHeroCard} className="mt-3">
          <button
            type="submit"
            className="rounded-lg border border-[#C6C7BD] px-5 py-2 text-sm font-medium text-[#1C2B3C] hover:bg-[#EBEFF0]"
          >
            Reset to defaults
          </button>
        </form>
      </Card>

      <Card
        title="Quote card"
        note="Your glass-style quote card appears beside the Education section on your public homepage."
      >
        <form action={saveQuoteCard} className="space-y-5">
          <label className={check}>
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={quoteCard.enabled}
              className="h-4 w-4"
            />
            Show the quote card on my website
          </label>

          <div>
            <label className={label} htmlFor="quote">
              Your quote
            </label>
            <textarea
              id="quote"
              name="quote"
              rows={4}
              maxLength={500}
              required
              defaultValue={quoteCard.quote}
              placeholder="Write something worth remembering..."
              className={input}
            />
            <p className="mt-2 text-xs text-[#85878B]">
              Maximum 500 characters. Keep it concise for the best visual
              result.
            </p>
          </div>

          <div className="rounded-2xl border border-white/70 bg-gradient-to-br from-[#142333] via-[#20394A] to-[#344B60] p-5 text-white shadow-lg">
            <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/50">
              Live style preview
            </p>
            <p className="mt-5 font-serif text-2xl leading-snug tracking-tight">
              “{quoteCard.quote}”
            </p>
            <div className="mt-6 border-t border-white/15 pt-4">
              <p className="text-sm font-medium">Izza Iftikhar</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
                Personal notes
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]"
          >
            Save quote card
          </button>
        </form>

        <form action={resetQuoteCard} className="mt-3">
          <button
            type="submit"
            className="rounded-lg border border-[#C6C7BD] px-5 py-2 text-sm font-medium text-[#1C2B3C] hover:bg-[#EBEFF0]"
          >
            Reset quote to default
          </button>
        </form>
      </Card>

      <Card
        title="CV"
        note="Upload a new PDF whenever your CV changes. The Download CV link always opens the active one."
      >
        <CvManager items={(cvRes.data ?? []) as CvItem[]} />
      </Card>

      <Card
        title="Theme"
        note="Choose the colours for your public website. The admin keeps its own look."
      >
        <form action={saveTheme} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {THEMES.map((t) => (
              <label
                key={t.id}
                className="cursor-pointer rounded-xl border border-[#C6C7BD] p-4 transition has-[:checked]:border-[#1C2B3C] has-[:checked]:ring-2 has-[:checked]:ring-[#1C2B3C]"
              >
                <input
                  type="radio"
                  name="theme"
                  value={t.id}
                  defaultChecked={t.id === currentTheme}
                  className="sr-only"
                />

                <div className="flex overflow-hidden rounded-lg border border-black/10">
                  {[t.bg, t.card, t.secondary, t.accent, t.text].map((c) => (
                    <span
                      key={c}
                      style={{ background: c }}
                      className="h-10 flex-1"
                    />
                  ))}
                </div>

                <p className="mt-3 font-medium text-[#1C2B3C]">{t.name}</p>
                <p className="text-xs text-[#676A70]">{t.tagline}</p>
              </label>
            ))}
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]"
          >
            Save theme
          </button>
        </form>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-8">
        <h1 className="font-serif text-4xl text-[#1C2B3C]">Settings</h1>
        <p className="mt-2 text-[#676A70]">
          Hero, quote card, CV and theme for your public website.
        </p>
      </header>

      <Suspense
        fallback={
          <p className="text-sm text-[#676A70]">Loading settings...</p>
        }
      >
        <SettingsContent />
      </Suspense>
    </main>
  );
}