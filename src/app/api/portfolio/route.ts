
import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    console.error("Portfolio API: Supabase public environment variables are missing.");

    return NextResponse.json(
      { error: "Portfolio data is temporarily unavailable." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  // Use anonymous access so public RLS policies remain in control.
  const supabase = createSupabaseClient(supabaseUrl, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  try {
    const [
      aboutResult,
      skillsResult,
      experienceResult,
      educationResult,
      projectsResult,
      settingsResult,
    ] = await Promise.all([
      supabase
        .from("about")
        .select("heading, body")
        .limit(1)
        .maybeSingle(),

      supabase
        .from("skills")
        .select("id, name, category, level, sort_order")
        .eq("visible", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),

      supabase
        .from("experience")
        .select(
          "id, role, company, location, period, description, technologies, sort_order"
        )
        .eq("published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),

      supabase
        .from("education")
        .select("id, institution, degree, period, sort_order")
        .eq("published", true)
        .order("sort_order", { ascending: true }),

      supabase
        .from("projects")
        .select(
          "id, title, slug, summary, description, category, technologies, cover_image, github_url, live_url"
        )
        .eq("published", true)
        .eq("featured", true)
        .order("sort_order", { ascending: true })
        .limit(3),

      supabase
        .from("settings")
        .select(
          "hero_eyebrow, hero_phrases, hero_paragraph, hero_primary_label, hero_secondary_label, hero_stats, theme"
        )
        .eq("id", 1)
        .maybeSingle(),
    ]);

    const results = [
      aboutResult,
      skillsResult,
      experienceResult,
      educationResult,
      projectsResult,
      settingsResult,
    ];

    const failedQuery = results.find((result) => result.error);

    if (failedQuery?.error) {
      console.error("Portfolio API: Supabase query failed.", failedQuery.error);

      return NextResponse.json(
        { error: "Portfolio data is temporarily unavailable." },
        {
          status: 500,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    return NextResponse.json(
      {
        about: aboutResult.data,
        skills: skillsResult.data ?? [],
        experience: experienceResult.data ?? [],
        education: educationResult.data ?? [],
        projects: projectsResult.data ?? [],
        settings: settingsResult.data,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Portfolio API: Unexpected error.", error);

    return NextResponse.json(
      { error: "Portfolio data is temporarily unavailable." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
