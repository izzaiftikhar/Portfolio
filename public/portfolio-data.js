
(function () {
  "use strict";

  const API_URL = "/api/portfolio";

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function listFrom(value) {
    if (Array.isArray(value)) {
      return value.map(String).map(s => s.trim()).filter(Boolean);
    }
    if (typeof value === "string") {
      return value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    }
    return [];
  }

  function setText(selector, value) {
    const node = document.querySelector(selector);
    if (node && value !== undefined && value !== null) {
      node.textContent = String(value);
    }
  }

  function reveal(node) {
    node.classList.add("reveal", "in");
    return node;
  }

  // Maps the admin theme to the variables used by portfolio.html.

  function updateTheme(settings) {
    const themeId = settings && settings.theme;
    if (!themeId) return;

    // Exact palette values from src/lib/themes.ts
    const palettes = {
      "classic": {
        bg: "#F7F9F9",
        card: "#EBEFF0",
        secondary: "#FFFFFF",
        accent: "#1C2B3C",
        accentHover: "#4B5C6C",
        onAccent: "#FFFFFF",
        text: "#1C2B3C",
        muted: "#676A70"
      },
      "midnight-luxury": {
        bg: "#0B1120",
        card: "#151F32",
        secondary: "#263750",
        accent: "#D6B978",
        accentHover: "#E3CB93",
        onAccent: "#0B1120",
        text: "#F3F0E8",
        muted: "#A8ADB9"
      },
      "obsidian-emerald": {
        bg: "#0A100F",
        card: "#14211D",
        secondary: "#20382F",
        accent: "#72B49A",
        accentHover: "#8CC6AF",
        onAccent: "#0A100F",
        text: "#E7EEE9",
        muted: "#9DAEA6"
      },
      "graphite-silver": {
        bg: "#101114",
        card: "#1B1D22",
        secondary: "#30343B",
        accent: "#A6B0BE",
        accentHover: "#BCC5D1",
        onAccent: "#101114",
        text: "#F0F1F3",
        muted: "#9AA0AA"
      },
      "midnight-electric": {
        bg: "#080D1C",
        card: "#111A30",
        secondary: "#202D4A",
        accent: "#8B9EFF",
        accentHover: "#A6B5FF",
        onAccent: "#080D1C",
        text: "#F1F3FF",
        muted: "#A0A8C2"
      }
    };

    const t = palettes[themeId];

    if (!t) {
      console.warn("Unknown portfolio theme:", themeId);
      return;
    }

    const dark = themeId !== "classic";
    const border = dark ? t.secondary : "#C6C7BD";

    const root = document.documentElement;

    const variables = {
      "--t-bg": t.bg,
      "--t-card": t.card,
      "--t-secondary": t.secondary,
      "--t-accent": t.accent,
      "--t-accent-hover": t.accentHover,
      "--t-on-accent": t.onAccent,
      "--t-text": t.text,
      "--t-muted": t.muted,
      "--t-subtle": dark ? t.accent : "#4B5C6C",
      "--t-border": border,
      "--t-stone": dark ? t.muted : "#C6C7BD",
      "--t-white": dark ? t.text : "#FFFFFF",
      "--t-glow": dark ? t.accent + "59" : "transparent",

      // Existing portfolio CSS compatibility
      "--paper": t.bg,
      "--ink": t.text,
      "--midnight": t.bg,
      "--slate": t.accent,
      "--graphite": t.muted,
      "--stone": dark ? t.muted : "#C6C7BD",
      "--pale": t.card,
      "--muted": t.muted,
      "--line": border,
      "--rule": border,
      "--accent": t.accent
    };

    Object.entries(variables).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });

    root.dataset.portfolioTheme = themeId;
    root.style.colorScheme = dark ? "dark" : "light";

    // Add theme-aware styles after the original portfolio styles.
    let themeStyle = document.getElementById("portfolio-theme-overrides");

    if (!themeStyle) {
      themeStyle = document.createElement("style");
      themeStyle.id = "portfolio-theme-overrides";
      document.head.appendChild(themeStyle);
    }

    themeStyle.textContent = `
      body {
        background: var(--t-bg) !important;
        color: var(--t-text) !important;
      }

      header.nav {
        background: color-mix(in srgb, var(--t-bg) 88%, transparent) !important;
        border-color: var(--t-border) !important;
      }

      .brand,
      h2,
      .about p,
      .skill-row h3,
      .prow h3,
      .pgo,
      .tl h3,
      .btn.outline {
        color: var(--t-text) !important;
      }

      .nav ul a,
      .sec-head p,
      .about p + p,
      .pdesc p,
      .tl .where,
      .bul li {
        color: var(--t-muted) !important;
      }

      .nav ul a:hover,
      .nav ul a.active,
      a.prow:hover h3 {
        color: var(--t-accent) !important;
      }

      .nav ul a::after {
        background: var(--t-accent) !important;
      }

      .hero,
      .contact {
        background: var(--t-bg) !important;
        color: var(--t-text) !important;
      }

      .hero h1,
      .stats b {
        color: var(--t-text) !important;
      }

      .hero p.lead,
      .stats span,
      .contact .sub {
        color: var(--t-muted) !important;
      }

      .hero::after {
        background: radial-gradient(
          560px circle at var(--mx, 68%) var(--my, 32%),
          var(--t-glow),
          transparent 62%
        ) !important;
      }

      .hero h1 .cursor,
      .caret {
        background: var(--t-accent) !important;
      }

      .btn.primary,
      .act.main {
        background: var(--t-accent) !important;
        border-color: var(--t-accent) !important;
        color: var(--t-on-accent) !important;
      }

      .btn.primary:hover,
      .act.main:hover {
        background: var(--t-accent-hover) !important;
        border-color: var(--t-accent-hover) !important;
      }

      .btn.ghost,
      .act {
        color: var(--t-text) !important;
        border-color: var(--t-border) !important;
      }

      .btn.ghost:hover,
      .act:hover {
        border-color: var(--t-accent) !important;
        background: var(--t-secondary) !important;
      }

      .marquee,
      section.tint {
        background: var(--t-card) !important;
        border-color: var(--t-border) !important;
      }

      .marquee span,
      .stack,
      .tl time,
      .act.main small {
        color: var(--t-accent) !important;
      }

      .skills,
      .skill-row,
      .plist,
      .prow {
        border-color: var(--t-border) !important;
      }

      .prow::before {
        background: var(--t-card) !important;
      }

      .chips li {
        background: var(--t-secondary) !important;
        color: var(--t-text) !important;
        border-color: var(--t-border) !important;
      }

      .chips li:hover {
        background: var(--t-accent) !important;
        color: var(--t-on-accent) !important;
        border-color: var(--t-accent) !important;
      }

      .pgo .circle {
        border-color: var(--t-border) !important;
      }

      a.prow:hover .circle {
        background: var(--t-accent) !important;
        border-color: var(--t-accent) !important;
        color: var(--t-on-accent) !important;
      }

      .timeline::before,
      .bul li::before {
        background: var(--t-accent) !important;
      }

      .tl .dot {
        background: var(--t-card) !important;
        border-color: var(--t-accent) !important;
      }

      .tl.on .dot {
        background: var(--t-accent) !important;
        border-color: var(--t-accent) !important;
      }

      .status,
      .topics span,
      .field {
        border-color: var(--t-border) !important;
        color: var(--t-text) !important;
      }

      .topics input:checked + span {
        background: var(--t-accent) !important;
        border-color: var(--t-accent) !important;
        color: var(--t-on-accent) !important;
      }

      .field {
        background: var(--t-card) !important;
      }

      .field:focus {
        border-color: var(--t-accent) !important;
      }

      .linklike,
      footer a {
        color: var(--t-accent) !important;
      }

      footer {
        background: var(--t-bg) !important;
        color: var(--t-muted) !important;
        border-color: var(--t-border) !important;
      }

      .code {
        background: var(--t-card) !important;
        border-color: var(--t-border) !important;
      }

      .code pre {
        color: var(--t-text) !important;
      }

      .code-bar {
        border-color: var(--t-border) !important;
      }

      .code-bar i {
        background: var(--t-accent) !important;
      }

      .code-bar span,
      .c {
        color: var(--t-muted) !important;
      }

      .k,
      .s {
        color: var(--t-accent) !important;
      }

      .f {
        color: var(--t-text) !important;
      }

      .progress {
        background: linear-gradient(
          90deg,
          var(--t-accent),
          var(--t-accent-hover)
        ) !important;
      }

      .project-cover {
        border: 1px solid var(--t-border);
      }

      ::selection {
        background: var(--t-accent);
        color: var(--t-on-accent);
      }
    `;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = t.bg;
  }

  function updateAbout(about) {
    if (!about) return;

    const section = document.getElementById("about");
    if (!section) return;

    const heading = section.querySelector(".about h2");
    const content = section.querySelector(".about > div.reveal");
    if (!heading || !content) return;

    heading.textContent = about.heading || "About";

    const fragment = document.createDocumentFragment();

    String(about.body || "")
      .split(/\r?\n\s*\r?\n/)
      .map(text => text.trim())
      .filter(Boolean)
      .forEach(text => fragment.appendChild(make("p", "", text)));

    content.replaceChildren(fragment);
  }

  function updateSkills(skills) {
    const container = document.querySelector("#skills .skills");
    if (!container || !Array.isArray(skills)) return;

    const groups = new Map();

    skills.forEach(skill => {
      const category = String(skill.category || "Other").trim() || "Other";
      if (!groups.has(category)) groups.set(category, []);
      groups.get(category).push(skill);
    });

    const fragment = document.createDocumentFragment();
    let groupIndex = 0;

    groups.forEach((items, category) => {
      const index = groupIndex++;
      const row = make(
        "div",
        "skill-row reveal in" + (index % 2 ? " from-right" : "")
      );

      row.appendChild(make("h3", "", category));

      const chips = make("ul", "chips");

      items.forEach((skill, i) => {
        const chip = make("li", "", skill.name || "");
        chip.style.setProperty("--i", i);
        chips.appendChild(chip);
      });

      row.appendChild(chips);
      fragment.appendChild(row);
    });

    container.replaceChildren(fragment);
  }

  function safeUrl(value) {
    if (!value) return "";

    try {
      const url = new URL(String(value), window.location.href);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) {
      return "";
    }
  }

  function makeProjectArrow(label) {
    const wrapper = make("span", "pgo");
    wrapper.appendChild(make("span", "lbl", label));

    const circle = make("span", "circle");

    circle.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<line x1="7" y1="17" x2="17" y2="7"></line>' +
      '<polyline points="7 7 17 7 17 17"></polyline>' +
      "</svg>";

    wrapper.appendChild(circle);
    return wrapper;
  }

  function updateProjects(projects) {
    const container = document.querySelector("#projects .plist");
    if (!container || !Array.isArray(projects)) return;

    const fragment = document.createDocumentFragment();

    projects.forEach(project => {
      const liveUrl = safeUrl(project.live_url);
      const githubUrl = safeUrl(project.github_url);
      const url = liveUrl || githubUrl;

      const card = make(url ? "a" : "div", "prow reveal in");

      if (url) {
        card.href = url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
      } else {
        card.classList.add("private");
      }

      card.appendChild(make("h3", "", project.title || "Untitled project"));

      const description = make("div", "pdesc");

      // Display the saved Supabase project cover image.
      const imageUrl = safeUrl(project.cover_image);

      if (imageUrl) {
        const image = make("img", "project-cover");
        image.src = imageUrl;
        image.alt = (project.title || "Project") + " preview";
        image.loading = "lazy";
        image.decoding = "async";

        image.style.width = "100%";
        image.style.aspectRatio = "16 / 9";
        image.style.objectFit = "cover";
        image.style.display = "block";
        image.style.borderRadius = "14px";
        image.style.marginBottom = "16px";

        description.appendChild(image);
      }

      description.appendChild(
        make("p", "", project.summary || project.description || "")
      );

      const technologies = listFrom(project.technologies);

      if (technologies.length) {
        description.appendChild(
          make("span", "stack", technologies.join(" Â· "))
        );
      }

      card.appendChild(description);

      card.appendChild(
        makeProjectArrow(
          liveUrl ? "View project" :
          githubUrl ? "View code" : "No public link"
        )
      );

      fragment.appendChild(card);
    });

    container.replaceChildren(fragment);
  }

  function updateExperience(experience) {
    const container = document.querySelector("#experience .timeline");
    if (!container || !Array.isArray(experience)) return;

    const fragment = document.createDocumentFragment();

    experience.forEach((item, index) => {
      const timelineItem = make("div", "tl on");
      timelineItem.appendChild(make("span", "dot"));

      const content = make(
        "div",
        "reveal in" + (index % 2 === 0 ? " from-right" : "")
      );

      content.appendChild(make("time", "", item.period || ""));
      content.appendChild(make("h3", "", item.role || ""));

      const company = [item.company, item.location]
        .filter(Boolean)
        .join(" Â· ");

      content.appendChild(make("div", "where", company));

      const descriptions = listFrom(item.description);

      if (descriptions.length) {
        const bullets = make("ul", "bul");

        descriptions.forEach(text => {
          bullets.appendChild(make("li", "", text));
        });

        content.appendChild(bullets);
      }

      const technologies = listFrom(item.technologies);

      if (technologies.length) {
        content.appendChild(
          make("div", "where", "Technologies: " + technologies.join(" Â· "))
        );
      }

      timelineItem.appendChild(content);
      fragment.appendChild(timelineItem);
    });

    container.replaceChildren(fragment);
  }

  function updateEducation(education) {
    const container = document.querySelector("#education .timeline");
    if (!container || !Array.isArray(education)) return;

    const fragment = document.createDocumentFragment();

    education.forEach((item, index) => {
      const timelineItem = make("div", "tl on");
      timelineItem.appendChild(make("span", "dot"));

      const content = make(
        "div",
        "reveal in" + (index % 2 === 0 ? " from-right" : "")
      );

      content.appendChild(make("time", "", item.period || ""));
      content.appendChild(make("h3", "", item.institution || ""));
      content.appendChild(make("div", "where", item.degree || ""));

      timelineItem.appendChild(content);
      fragment.appendChild(timelineItem);
    });

    container.replaceChildren(fragment);
  }

  function updateHero(settings) {
    if (!settings) return;

    setText("#hero .lead", settings.hero_paragraph);
    setText("#hero .actions .btn.primary", settings.hero_primary_label);
    setText("#hero .actions .btn.ghost", settings.hero_secondary_label);

    const phrases = listFrom(settings.hero_phrases);

    if (phrases.length) {
      window.dispatchEvent(
        new CustomEvent("portfolio:settings", {
          detail: { phrases }
        })
      );
    }

    const stats = Array.isArray(settings.hero_stats)
      ? settings.hero_stats
      : [];

    const list = document.querySelector("#hero .stats");

    if (list && stats.length) {
      const fragment = document.createDocumentFragment();

      stats.slice(0, 4).forEach(stat => {
        const item = make("li");
        item.appendChild(make("b", "count", stat.value ?? ""));
        item.appendChild(make("span", "", stat.label || ""));
        fragment.appendChild(item);
      });

      list.replaceChildren(fragment);
    }
  }

  async function loadPortfolio() {
    try {
      const response = await fetch(API_URL, {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" }
      });

      if (!response.ok) {
        throw new Error("Portfolio API returned status " + response.status);
      }

      const data = await response.json();

      updateTheme(data.settings);
      updateHero(data.settings);
      updateAbout(data.about);
      updateSkills(data.skills);
      updateProjects(data.projects);
      updateExperience(data.experience);
      updateEducation(data.education);

      console.info("Portfolio data loaded successfully.");
    } catch (error) {
      console.warn(
        "Could not load portfolio data from Supabase:",
        error
      );
    }
  }

  loadPortfolio();
})();
