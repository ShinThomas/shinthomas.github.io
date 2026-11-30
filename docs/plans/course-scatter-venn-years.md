# Plan: Course Reviews scatter — Venn-style overlap, school-year colours, integer-only grid

## Context

Static personal site, no build step (plain HTML/CSS/JS, GitHub Pages from `main`). Follows on from
`docs/plans/course-scatter-overlap.md`, which is already implemented (uncommitted) in the working tree.

- `js/content.js`: global `SITE`. `SITE.courses` entries are
  `{ code, category, name, prof, term, covered: [...], enjoyment, difficulty, learning }`, ratings are
  integers 1–5, `term` is `"Fall YYYY"`, `"Spring YYYY"` or `"Summer YYYY"`.
  `SITE.education.years` is `"2023 – 2027"` (first year = the year the user started college).
- `js/main.js`:
  - `const MAX = 5;` and a `SEASONS` / `termKey` helper are defined above the course-card rendering;
    `SITE.courses` is sorted in place (newest first) so card index `i` == chart point `data-i="i"`. Keep this.
  - The scatter IIFE (comment `// Scatter of courses: ...`) builds an SVG string into
    `<svg id="scatter" viewBox="0 0 440 320">`: gridlines (currently a loop every 0.25 with
    `class="g-minor"` and reduced opacity on non-integers), axis tick labels, axes, axis titles, then
    points from `layoutClusters(courses, x, y)` which returns `{ cx, cy, r, n }` per course index.
    Each point is `<g class="pt[ pt-cluster]" data-i tabindex="0" role="link" aria-label>` with a
    `<circle>` and a `<text>` code label. Radius is `4 + Math.sqrt(learning) * 4.2`.
    `raise(g)` moves a point's `<g>` to the end of the SVG on hover/focus/card-hover.
  - Today `layoutClusters` places a cluster on a ring with **non-overlapping** circles (scaled down to fit
    within `limit = min(cellW, cellH)/2 - 3`), with a special case for n >= 8.
- `css/style.css` chart rules (later rules override earlier ones; final theme accent is blue `#2561d4`):
  `.pt circle{fill:var(--ink);fill-opacity:.06;stroke:var(--ink);stroke-width:1}` (~line 95),
  `.pt-cluster text{display:none}` + shown on `:hover/:focus/.hl`, hover/hl rules that turn the circle
  and label accent blue (~lines 99, 180–182, and a drop-shadow ~line 227), `.fig`, `.fig svg`, `.fig text`.
- `index.html` line ~41: `<figure class="fig"><svg id="scatter" ...></svg></figure>`.

## Goals

1. **Venn-style clusters.** Courses sharing a (difficulty, enjoyment) spot overlap like a Venn diagram:
   each circle is offset a short distance from the spot in its own direction, and the offset is smaller
   than every circle's radius, so **every circle covers the exact rating point**. Translucent fills make
   overlaps read darker. Circle size still reflects learning.
2. **Fill colour by academic year** (very light fills):
   Freshman = red, Sophomore = orange, Junior = purple, Senior = green. Blue stays reserved for hover.
3. **Integer-only grid.** Gridlines only at 1–5 on each axis; remove the 0.25-step minor lines.
4. A small **legend** under the chart naming the year colours.

## Files to touch

- `js/main.js` — scatter IIFE only.
- `css/style.css` — chart rules, new year-colour and legend rules.
- `index.html` — add a legend container inside the `.fig` figure.
- Do not change `js/content.js`, the course cards, or other pages.

## Steps

### 1. Venn layout (replace the ring logic inside `layoutClusters`)

For each group of `n` courses at spot `(X, Y)` with natural radii `r_k`, `rMin`, `rMax`:

- `n === 1`: at `(X, Y)`, radius `r_k` (unchanged).
- `n >= 2` (one rule for all sizes; remove the n >= 8 special case):
  - offset distance `d = 0.5 * rMin`;
  - fit scale `sc = Math.min(1, limit / (d + rMax))`; use `d' = sc * d` and radii `sc * r_k`;
  - angles `a_k = start + 2πk/n`, `start = π` for `n === 2` (left, then right), else `-π/2` (first at top);
  - centre `(X + d' cos a_k, Y + d' sin a_k)`.
  - Because `d' < sc * rMin <= every scaled radius`, each circle contains `(X, Y)`; because
    `d' + sc*rMax <= limit`, the cluster stays inside its rating cell.
- Keep the helper pure and returning `{ cx, cy, r, n }`.

### 2. Year colours

- Academic year index from `term`: parse season and year; `academicStart = season === "fall" ? year : year - 1`
  (spring/summer belong to the academic year that began the previous fall).
  `startYear` = first 4-digit number in `SITE.education.years` (fallback: smallest `academicStart` across
  courses). `yearIdx = academicStart - startYear`; valid values 0–3. Outside that range or unparsable → no
  year class (neutral styling as a fallback).
- Add class `yr-0` … `yr-3` to each point's `<g>`.
- CSS: define a colour per year as a custom property on the `<g>`, e.g.
  `.yr-0{--yc:#d64545}` (red), `.yr-1{--yc:#e8833a}` (orange), `.yr-2{--yc:#8b5cf6}` (purple),
  `.yr-3{--yc:#2f9e5b}` (green). Base circle: `fill:var(--yc, var(--ink)); fill-opacity:.2;
  stroke:var(--yc, var(--ink)); stroke-opacity:.8`. Make sure this rule wins over the existing base
  `.pt circle` fill rules but **loses** to the existing hover/focus/`.hl` rules (which turn the circle
  accent blue with higher opacity). The translucent fill is what makes Venn overlaps visible: overlapping
  areas must read darker.
- Tune opacities if needed so the fills read as "very light" on the page background `#e9eef3` while the
  outlines stay distinguishable. No blue among year colours.

### 3. Integer-only grid

Replace the 0.25-step gridline loop with lines at integers `1..MAX` only (both axes), full `.g-minor`
opacity. Keep axes, tick labels and axis titles as they are.

### 4. Legend

- In `index.html`, inside `<figure class="fig">` after the SVG, add `<div class="legend" id="legend"></div>`.
- In the scatter IIFE, render one item per year index **that has at least one course**, in order
  Freshman, Sophomore, Junior, Senior: a small swatch (circle styled like a point: same translucent fill
  and outline via the same `yr-N` class) plus the label.
- CSS: a single row (wrapping on narrow screens), small gap, label in `var(--labelfont)` and `var(--soft)`,
  top margin ~10px. Purely decorative for screen readers is fine if each point's `aria-label` gains the
  year, e.g. `"DS 110: Freshman, Difficulty 2, Enjoyment 3, Learning 3"`.

### 5. Keep existing behaviour

Labels: solo points keep their permanent label; clustered points show their label only on
hover/focus/`.hl` (already in CSS). `raise()` on hover/focus/card-hover so the hovered circle and its label
paint on top. Click/Enter scroll-to-card, `data-i` order, `--p` pop-in stagger, reduced-motion behaviour:
unchanged.

## Tests / verification

1. `node --check js/main.js`.
2. Throwaway layout script in the session scratchpad (not committed), using the real helper extracted from
   `main.js`: for group sizes 1–12 and learning patterns (all 1, all 5, ascending, descending) assert
   (a) every circle contains the spot centre (distance from centre to spot < radius),
   (b) every circle edge is within `limit` of the spot,
   (c) size-1 groups sit exactly on the spot.
3. Year-index check in the same script: Fall 2023 → 0, Spring 2024 → 0, Summer 2024 → 0, Fall 2024 → 1,
   Spring 2027 → 3, with `startYear` 2023.
4. Visual check. Whole-page headless screenshots render the top of the page blank (known quirk), so use the
   approach that worked before: dump the DOM with headless Chrome
   (`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=4000 --dump-dom "file://<site>/index.html#courses"`),
   put the rendered `<figure class="fig">` in a standalone page that links the site CSS with animations off,
   and screenshot that. Use a **copy of the site in the scratchpad** with temporary test courses (a spot
   with 2, one with 4 across different years, one with 6) — do **not** edit the real `js/content.js`.
   Confirm Venn overlap, year colours, darker overlaps, integer-only grid and the legend. Also screenshot
   once with the real data (DS 110 and BI 105 share difficulty 2 / enjoyment 3; all four current courses are
   Fall 2023, i.e. Freshman/red) and once with `.hl` forced on one clustered point.

## Acceptance criteria

- Courses on the same spot overlap Venn-style; every circle covers the exact rating point; clusters stay
  inside their cell; relative sizes still reflect learning.
- Fills are very light red / orange / purple / green for Freshman / Sophomore / Junior / Senior, with
  overlaps visibly darker; hover/focus/card-hover still turns the circle blue and shows its label on top.
- Gridlines only at integers.
- Legend under the chart lists the years present with matching swatches.
- No changes to `js/content.js`, cards or other pages; no new dependencies; nothing committed.
