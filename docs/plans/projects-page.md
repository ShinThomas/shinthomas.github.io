# Plan: Projects page

## Context

Static personal site, no build step (plain HTML/CSS/JS), deployed by GitHub Pages from `main`.
Root: `/Users/shinthomas/Projects/website`.

- `index.html`: sidebar `<nav aria-label="Pages">` with links `<a href="#home" data-nav="home">About</a>`,
  `#experience` (Experience), `#courses` (Course Reviews), `#contact` (Contact). `<main>` holds one
  `<section data-page="...">` per page (all but home have `hidden`). Each page section starts with
  `<h2 class="ptitle">Title</h2><p class="pnote">Subtitle</p>`. Experience is
  `<section data-page="experience" hidden> ... <ol class="tl" id="tl"></ol></section>`, followed by the
  `courses` section.
- `js/content.js`: global `const SITE = { ... }` with all content (`experience`, `courses`, `form`, `links`, ...).
  Text in `[brackets]` is rendered through `ph()` (it wraps it in `<span class="ph">`, which is no longer
  styled, so brackets simply disappear on the page).
- `js/main.js`:
  - helpers `esc(s)` (HTML-escape) and `ph(s)` (escape + placeholder span).
  - experience timeline rendering builds `<li class="item">` rows into `#tl`.
  - course cards render into `#courses` as `<article class="course">` with a left `.code` column
    (`<span class="cc">CODE</span><span class="cat">Category</span>`) and right column content.
  - the "Flair" IIFE splits every `.ptitle` into letter spans for the typing animation; it selects with
    `document.querySelectorAll(".lede .line, .ptitle")`, so a new `.ptitle` gets the animation automatically
    as long as it exists in the DOM before that IIFE runs (it is in static HTML, so it does).
  - last line: `initRouter(["home", "experience", "courses", "contact"]);` — hash routing; shows the
    matching `[data-page]` section and sets `aria-current` on the matching `[data-nav]` link.
- `css/style.css` (later rules override earlier ones; final theme accent `--accent: #2561d4`):
  - row layout: `.item,.course{display:grid;grid-template-columns:130px minmax(0,1fr);gap:4px 28px;padding:28px 0;border-top:1px solid var(--rule)}`,
    `.item:last-child,.course:last-child{border-bottom:...}`, `.item h3,.course h3{...}`.
  - mobile (`@media (max-width:780px)`): `.item,.course{grid-template-columns:minmax(0,1fr)} .cbody,.scores,.covered{grid-column:1} .code{grid-row:auto}`.
  - hover accent: `.item,.course{position:relative}`, `.item::before,.course::before{...accent edge...}`,
    `.item:hover::before,.course:hover::before,...{transform:scaleY(1)}`,
    `.item:hover h3,.course:hover h3,...{color:var(--accent)}`.
  - left-column styles: `.dates,.code{margin:0;color:var(--soft);font:var(--labelfont);font-variant-numeric:tabular-nums}`,
    `.code{grid-row:1/span 2;padding-top:3px}`, `.cc{font-weight:600;color:var(--accent)}`,
    `.cat{display:block;margin-top:2px;color:var(--soft)}`.

## Goal

Add a **Projects** page, linked in the nav between Experience and Course Reviews, with heading
"Projects", subtitle "Cool stuff I've worked on.", and 3 obviously generic placeholder projects. Text only,
no images. Rows match the look of the Experience/Course Reviews rows.

## Files to touch

- `index.html` — nav link + page section.
- `js/content.js` — new `projects` list.
- `js/main.js` — render projects; add `"projects"` to the router.
- `css/style.css` — project row styles (reuse existing row rules).

## Steps

1. **Nav** (`index.html`): insert `<a href="#projects" data-nav="projects">Projects</a>` between the
   Experience and Course Reviews links.
2. **Section** (`index.html`): between the experience and courses sections add
   ```html
   <section data-page="projects" hidden>
     <h2 class="ptitle">Projects</h2>
     <p class="pnote">Cool stuff I've worked on.</p>
     <div class="projects" id="projects"></div>
   </section>
   ```
3. **Content** (`js/content.js`): after `experience`, add a commented `projects` list. Each entry:
   `{ year: "2026", category: "DS", title: "...", description: "...", tech: ["..."], links: [{ label: "Code", href: "..." }] }`
   (`links` optional; any link without an `href` is not rendered). Comment: any order, shown newest year
   first; `description` is one sentence; `tech` shows on one dot-separated line.
   Add exactly 3 placeholders, clearly generic so they cannot be mistaken for real work, e.g.:
   - `2026`, `DS`, "Project One", "[One-sentence description of what the project does and why it matters.]",
     tech `["Python", "Pandas", "scikit-learn"]`, links Code + Demo with `href: "#"`.
   - `2025`, `Web`, "Project Two", similar bracketed description, tech `["JavaScript", "D3"]`, link Code `#`.
   - `2024`, `Research`, "Project Three", similar bracketed description, tech `["R", "ggplot2"]`, no links.
4. **Render** (`js/main.js`), next to the experience/course rendering: if `#projects` exists and
   `SITE.projects` is an array, sort a copy by `year` descending (numeric; stable for ties), and render each as
   ```html
   <article class="proj">
     <p class="code"><span class="cc">YEAR</span><span class="cat">CATEGORY</span></p>
     <div class="cbody">
       <h3>TITLE</h3>
       <p class="pdesc">DESCRIPTION</p>
       <p class="ptech">Tech · Tech · Tech</p>          (omit if tech empty)
       <p class="plinks"><a href=".." target="_blank" rel="noopener">Code ↗</a> ...</p>  (omit if no links)
     </div>
   </article>
   ```
   Use `ph()` for title/description/category/tech text, `esc()` for hrefs and labels. Reuse the existing
   `.code`/`.cc`/`.cat`/`.cbody` classes so the left column looks like the course cards (year bold blue,
   category grey). Skip links whose `href` is falsy. A placeholder `href: "#"` is fine (it would just jump to
   the top; acceptable for placeholders) — but open real links in a new tab via `target="_blank" rel="noopener"`.
5. **Router**: change the last line to `initRouter(["home", "experience", "projects", "courses", "contact"]);`.
6. **CSS** (`css/style.css`): add `.proj` to the existing row selectors so it inherits the grid, borders,
   `h3` style, mobile single-column rule and the hover accent edge + blue title:
   `.item,.course` → `.item,.course,.proj` in each of those rules (base grid, `:last-child`, `h3`, mobile
   grid, `position:relative`, `::before`, `:hover::before`, `:hover h3`). Do not add `.proj` to the
   course-only `.hl` selectors. Add small new rules:
   `.pdesc{margin:6px 0 0}`, `.ptech{margin:8px 0 0;color:var(--soft);font:var(--labelfont)}`,
   `.plinks{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:6px 18px;font:var(--labelfont)}`.
   Links inherit the site's existing link style.

## Tests / verification

1. `node --check js/main.js && node --check js/content.js`.
2. Headless Chrome DOM check (whole-page screenshots render the top of the page blank in this environment,
   a known quirk, so verify via DOM): copy the site to the session scratchpad, add a small probe script that
   writes results to a `data-probe` attribute, and run
   `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=5000 --dump-dom "file://<copy>/index.html#projects"`.
   Confirm: the projects section is visible (not `hidden`) and the others hidden; nav order is
   About, Experience, Projects, Course Reviews, Contact; the Projects link has `aria-current="page"`;
   3 `.proj` rows in order Project One, Two, Three; the `.ptitle` text was split into letter spans (typing
   animation applied); Project Three has no `.plinks`; no JS errors (add a `window.onerror` hook in the copy).
3. Visual check: extract the rendered `<section data-page="projects">` from the DOM dump into a standalone
   page that links the site CSS with `*{animation:none!important}` and screenshot it; confirm rows match the
   Experience/Course Reviews style (year bold blue, category grey, tech line, links).
4. Confirm `#experience`, `#courses`, `#contact` still route and render (3 more DOM dumps or one probe that
   switches `location.hash`).

## Acceptance criteria

- "Projects" appears in the nav between Experience and Course Reviews and routes to `#projects`.
- Page shows heading "Projects" (with the same typing animation as other headings) and "Cool stuff I've worked on."
- Three generic placeholder projects render newest first, styled consistently with the other rows,
  including hover accent; Project Three shows no link row.
- Other pages unchanged; no new dependencies; nothing committed or pushed (the user decides).
