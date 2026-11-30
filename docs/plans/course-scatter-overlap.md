# Plan: Course Reviews scatter — spread out overlapping courses, blue course codes

## Context

Static personal site, no build step (plain HTML/CSS/JS, served by GitHub Pages from `main`).

- `js/content.js` holds all content in a global `SITE` object. `SITE.courses` is a list of
  `{ code, category, name, prof, term, covered: [...], enjoyment, difficulty, learning }`,
  with ratings as **integers 1 to 5**.
- `js/main.js` renders everything. Relevant parts:
  - `const MAX = 5;` (ratings run 1 to MAX) is declared just above the course card rendering.
  - `SITE.courses` is sorted **in place** (newest term first) before the cards are rendered, so the
    card at index `i` in `#courses` and the chart point with `data-i="i"` are the same course. Keep that
    invariant.
  - The scatter is an IIFE starting at the comment `// Scatter of courses: Difficulty (x) vs Enjoyment (y), circle area ~ Learning.`
    It draws into `<svg id="scatter" viewBox="0 0 440 320">` with scale functions `x(v)` / `y(v)`
    (margins `m = { l: 40, r: 12, t: 22, b: 40 }`, axis range 0.5 to `MAX + 0.5`), gridlines, axis
    labels, then one `<g class="pt" data-i tabindex="0" role="link" aria-label=...>` per course
    containing a `<circle>` (radius `r = 4 + Math.sqrt(c.learning) * 4.2`) and a `<text>` label with the
    course code placed above the circle.
  - Interaction already wired: hovering/focusing a point adds `.hl` to its card; click/Enter scrolls to
    the card; hovering a card adds `.hl` to its point.
  - The "Flair" IIFE later sets `--p` (stagger index) on every `.pt` for the pop-in animation.
- `css/style.css` chart rules: `.pt`, `.pt circle`, `.pt text`, `.pt.hl ...` (around lines 89–98 and
  178–180, plus a drop-shadow rule near line 225). Later rules override earlier ones (the file layers a
  base theme, then a final blue theme where `--accent: #2561d4`). A global
  `@media (prefers-reduced-motion: reduce)` block disables all animations/transitions.

## Problem

Difficulty × enjoyment on a 1–5 grid has only 25 possible positions, and the site will hold 30+ courses,
so many courses share the exact same spot. Today they draw on top of each other and their labels collide
(e.g. DS 110 and BI 105 are both at difficulty 2, enjoyment 3).

## Goal

1. Courses that share a (difficulty, enjoyment) spot are fanned out in a small cluster centred on that
   spot, so every course has its own visible, hoverable dot, still sized by learning. No random jitter:
   the layout is deterministic and the cluster stays centred on the true integer rating.
2. Course codes on the course cards (`.cc`, e.g. "DS 110") are always shown in the accent blue, bold.

## Files to touch

- `js/main.js` — scatter IIFE only (plus nothing else unless strictly needed).
- `css/style.css` — chart label rules and the `.cc` rule.
- Do **not** change `js/content.js` data, card markup, or other pages.

## Steps

### 1. Cluster layout (js/main.js)

Inside the scatter IIFE, before building the point markup:

1. Group course indexes by `difficulty + "," + enjoyment`, keeping the current order of `SITE.courses`
   within each group.
2. Compute the cell size from the scales: `cellW = x(2) - x(1)`, `cellH = y(1) - y(2)`, and a
   cluster limit `limit = Math.min(cellW, cellH) / 2 - 3` (the max distance from the spot centre to any
   circle edge, so a cluster never spills into a neighbouring rating's cell).
3. For each group of size `n` with natural radii `r_k = 4 + Math.sqrt(learning) * 4.2` and
   `rMax = max r_k`:
   - `n === 1`: centre on the spot, radius unchanged.
   - `2 <= n <= 7`: place on a single ring. Angles `a_k = start + 2πk/n`, with `start = π` for
     `n === 2` (side by side, left then right) and `start = -π/2` otherwise (first course at the top).
     Choose a scale factor `s = Math.min(1, limit / (rMax * (1 / Math.sin(Math.PI / n) + 1)))`, ring
     radius `R = s * rMax / Math.sin(Math.PI / n)`, and draw each circle with radius `s * r_k`
     (`n === 2`: `Math.sin(π/2) = 1`, so `R = s * rMax`). Adjacent circles then just touch at worst
     and the whole cluster fits within `limit`.
   - `n >= 8`: one course at the centre and the remaining `n - 1` on a ring around it, with `s` chosen
     the same way so the ring clears the centre circle and stays within `limit`. (Any deterministic,
     non-overlapping, within-`limit` arrangement is acceptable here; keep it simple.)
4. Put the layout in a small pure helper inside the IIFE (e.g. `layoutClusters(courses, x, y)` returning
   `[{ cx, cy, r }]` by course index) so it can be checked in isolation.

### 2. Labels

- A course that is **alone** on its spot keeps its permanent code label above the circle, as now.
- Courses in a **cluster** get no permanent label. Their code label is hidden by default and shown when
  the dot is hovered or focused, or when its card is hovered (i.e. whenever the `.pt` has `.hl`, `:hover`
  or `:focus`). Mark clustered points with a class such as `pt-cluster` and hide/show the `<text>` with CSS.
- The shown label sits above the hovered dot and must not be covered by neighbouring dots: on
  `mouseenter`/`focus` of a point (and when a card hover highlights it), move that `<g>` to the end of the
  SVG (`svg.appendChild(g)`) so it paints on top. This does not break `data-i` lookups, and the
  `--p` stagger var set in the Flair IIFE stays on the element.
- Give the hover label a background so it stays legible over gridlines/dots (e.g. SVG `paint-order: stroke`
  with a stroke in `var(--bg)`, `stroke-width` ~3px, on `.pt text`).
- Keep each point's existing `aria-label`, `tabindex`, `role="link"`, click and Enter behaviour.

### 3. Blue course codes on cards (css/style.css)

Change `.cc{font-weight:600;color:var(--ink)}` to use `color:var(--accent)` (stays bold). The final theme's
accent is the site blue `#2561d4`. Category text (`.cat`) stays grey.

## Tests / verification

There is no test framework; verify like this:

1. `node --check js/main.js`.
2. Layout check with a throwaway script in the session scratchpad (not committed): copy the layout helper,
   run it on synthetic groups of sizes 1–10 with learning values 1–5, and assert (a) no two circles in a
   group overlap (centre distance ≥ sum of radii − 0.5px), (b) every circle edge is within `limit` of the
   spot centre, (c) a size-1 group is exactly at the spot centre.
3. Temporarily add test courses locally (do not leave them in `content.js`) so one spot has 2, one has 3,
   and one has 6 courses; screenshot with headless Chrome:
   `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --force-prefers-reduced-motion --window-size=1280,1700 --virtual-time-budget=5000 --screenshot=<scratchpad>/courses.png "file://$PWD/index.html#courses"`
   and inspect the image. (Known quirk: the big page heading sometimes fails to render in headless
   screenshots; ignore it.) Remove the test courses afterwards and confirm `git diff js/content.js` is empty.
4. With the real data (DS 110 and BI 105 share difficulty 2 / enjoyment 3), confirm those two sit side by
   side, unlabeled until hovered, and the other courses keep permanent labels.

## Acceptance criteria

- No two course dots overlap on the chart, for any number of courses sharing a spot.
- Every cluster is centred on its true (difficulty, enjoyment) grid point and stays inside that rating's cell.
- Dot size still reflects learning (relative sizes preserved within a cluster).
- Solo courses show a permanent code label; clustered courses show their code on hover/focus/card-hover,
  drawn on top and legible.
- Point ↔ card highlighting, click/Enter-to-scroll, keyboard focus and the pop-in animation all still work;
  reduced-motion users see no animation.
- Course codes on cards render bold in the accent blue without hovering.
- No changes to course data, other pages, or new dependencies. Nothing is committed (the user commits).
