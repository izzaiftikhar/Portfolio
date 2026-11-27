import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_CATEGORIES, ICON_SUGGESTIONS } from "@/data/skills";
import {
  createSkill,
  updateSkill,
  deleteSkill,
  saveExploring,
} from "./actions";

const LEVELS = ["Basic", "Intermediate", "Advanced"];

const input =
  "w-full rounded-lg border border-[#C6C7BD] bg-white px-3 py-2 text-sm text-[#1C2B3C] outline-none focus:border-[#4B5C6C]";

const rowGrid =
  "grid items-center gap-3 sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr_80px_auto_auto]";

async function ExploringCard() {
  await connection();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("settings")
    .select("exploring")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return (
      <p role="alert" className="mb-8 text-sm text-red-700">
        Currently Exploring could not be loaded. Did you run the SQL that adds the exploring column?
      </p>
    );
  }

  const items: string[] = Array.isArray(data?.exploring)
    ? data.exploring.map(String)
    : [];

  return (
    <form
      action={saveExploring}
      className="mb-8 rounded-2xl border border-[#C6C7BD]/60 bg-white p-5"
    >
      <h2 className="font-serif text-2xl text-[#1C2B3C]">Currently Exploring</h2>
      <p className="mt-1 text-sm text-[#676A70]">
        Things you are still learning. Shown separately from your skills. One per line, up to 12. Leave it empty to hide the section.
      </p>
      <textarea
        name="exploring"
        rows={4}
        defaultValue={items.join("\n")}
        className={`${input} mt-4`}
        aria-label="Currently exploring"
      />
      <button
        type="submit"
        className="mt-3 rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]"
      >
        Save exploring list
      </button>
    </form>
  );
}

async function SkillsList() {
  await connection();
  const supabase = await createClient();

  const { data: skills, error } = await supabase
    .from("skills")
    .select("id,name,category,level,icon,sort_order,visible")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Skills could not be loaded. Did you run the SQL that adds the icon column?
      </p>
    );
  }

  if (!skills?.length) {
    return (
      <p className="text-sm text-[#676A70]">
        No skills yet. Add your first one above.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {skills.map((s) => (
        <form
          key={s.id}
          action={updateSkill}
          className={`${rowGrid} rounded-xl border border-[#C6C7BD]/60 bg-white p-4`}
        >
          <input type="hidden" name="id" value={s.id} />
          <input
            name="name"
            defaultValue={s.name}
            required
            className={input}
            aria-label="Skill name"
          />
          <input
            name="category"
            list="skill-categories"
            defaultValue={s.category ?? ""}
            placeholder="Category"
            className={input}
            aria-label="Category"
          />
          <select
            name="level"
            defaultValue={s.level ?? ""}
            className={input}
            aria-label="Level"
          >
            <option value="">No level</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <input
            name="icon"
            list="skill-icons"
            defaultValue={s.icon ?? ""}
            placeholder="Icon (e.g. SiPython)"
            className={input}
            aria-label="Icon"
          />
          <input
            name="sort_order"
            type="number"
            defaultValue={s.sort_order}
            className={input}
            aria-label="Order"
          />
          <label className="flex items-center gap-2 text-sm text-[#4B5C6C]">
            <input type="checkbox" name="visible" defaultChecked={s.visible} />
            Visible
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-[#1C2B3C] px-4 py-2 text-sm text-white hover:bg-[#4B5C6C]"
            >
              Save
            </button>
            <button
              type="submit"
              formAction={deleteSkill}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        </form>
      ))}
    </div>
  );
}

export default function SkillsPage() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-8">
        <h1 className="font-serif text-4xl text-[#1C2B3C]">Skills</h1>
        <p className="mt-2 text-[#676A70]">
          Add, edit, reorder and hide your skills. Skills appear on your homepage grouped by category, in order.
        </p>
      </header>

      <datalist id="skill-categories">
        {DEFAULT_CATEGORIES.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <datalist id="skill-icons">
        {ICON_SUGGESTIONS.map((i) => (
          <option key={i} value={i} />
        ))}
      </datalist>

      <form
        action={createSkill}
        className={`${rowGrid} mb-3 rounded-2xl border border-[#C6C7BD]/60 bg-[#EBEFF0] p-5`}
      >
        <input
          name="name"
          required
          placeholder="Skill name"
          className={input}
          aria-label="Skill name"
        />
        <input
          name="category"
          list="skill-categories"
          placeholder="Category (pick or type)"
          className={input}
          aria-label="Category"
        />
        <select
          name="level"
          defaultValue=""
          className={input}
          aria-label="Level"
        >
          <option value="">No level</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <input
          name="icon"
          list="skill-icons"
          placeholder="Icon (optional)"
          className={input}
          aria-label="Icon"
        />
        <input
          name="sort_order"
          type="number"
          defaultValue={0}
          className={input}
          aria-label="Order"
        />
        <label className="flex items-center gap-2 text-sm text-[#4B5C6C]">
          <input type="checkbox" name="visible" defaultChecked />
          Visible
        </label>
        <button
          type="submit"
          className="rounded-lg bg-[#1C2B3C] px-5 py-2 text-sm font-medium text-white hover:bg-[#4B5C6C]"
        >
          + Add skill
        </button>
      </form>

      <p className="mb-8 text-xs leading-5 text-[#676A70]">
        Icon: a Simple Icons name like <code>SiPython</code>, a generic icon like <code>generic:bug</code>, or an <code>https://</code> image link (for example one from your Media Library). Leave it empty and the skill uses its category icon.
      </p>

      <Suspense fallback={null}>
        <ExploringCard />
      </Suspense>

      <Suspense fallback={<p className="text-sm text-[#676A70]">Loading skills...</p>}>
        <SkillsList />
      </Suspense>
    </main>
  );
}