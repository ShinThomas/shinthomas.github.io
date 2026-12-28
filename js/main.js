/* ===== Helpers shared by every design ===== */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmtDate(d) {
  if (d === "present") return "Present";
  if (d === "incoming") return "Incoming";
  const [y, m] = d.split("-");
  return m ? MONTHS[+m - 1] + " " + y : y;
}
function toNum(d) { // fractional year, for scales
  if (d === "present") { const n = new Date(); return n.getFullYear() + n.getMonth() / 12; }
  if (d === "incoming") return Infinity;
  const [y, m = "12"] = d.split("-"); return +y + (+m - 1) / 12;
}
// Logo slot: an image when a path is set, otherwise a neutral placeholder tile.
function logo(src, name, fallback) {
  if (src) return `<img class="logo" src="${esc(src)}" alt="${esc(name)} logo">`;
  return `<span class="logo logo-ph" aria-hidden="true">${esc(fallback)}</span>`;
}
// External link that opens in a new tab. Screen readers hear "(opens in new tab)"; the arrow is visual only.
function extLink(href, label, arrow) {
  return `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${arrow ? '<span aria-hidden="true"> ↗</span>' : ""}<span class="sr"> (opens in new tab)</span></a>`;
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
// Wrap [placeholder] text so it can be styled.
function ph(s) { return esc(s).replace(/\[([^\]]+)\]/g, '<span class="ph">$1</span>'); }

// Hash routing between the pages.
function initRouter(pages, onChange) {
  function show() {
    const id = location.hash.slice(1);
    const cur = pages.includes(id) ? id : pages[0];
    document.querySelectorAll("[data-page]").forEach(el => { el.hidden = el.dataset.page !== cur; });
    document.querySelectorAll("[data-nav]").forEach(el => el.setAttribute("aria-current", el.dataset.nav === cur ? "page" : "false"));
    if (onChange) onChange(cur);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", show);
  show();
}

// Contact form: sends through Web3Forms once an access key is set.
async function sendMessage(form, setStatus) {
  const data = new FormData(form);
  const required = ["name", "email", "message"];
  for (const k of required) if (!String(data.get(k) || "").trim()) { setStatus("error", "Fill in your " + (k === "name" ? "full name" : k) + " before sending."); return false; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.get("email"))) { setStatus("error", "That email address looks incomplete. Check it and try again."); return false; }
  if (SITE.form.accessKey.startsWith("YOUR_")) {
    setStatus("preview", "Preview only. Nothing was sent. Add a Web3Forms access key to deliver messages to your inbox.");
    return false;
  }
  data.append("access_key", SITE.form.accessKey);
  data.append("subject", "New message from your website");
  setStatus("pending", "Sending…");
  try {
    const res = await fetch(SITE.form.endpoint, { method: "POST", body: data });
    const json = await res.json();
    if (json.success) { setStatus("ok", "Thanks! I'll do my best to respond soon :)"); form.reset(); return true; }
    setStatus("error", json.message || "The message didn't go through. Try again in a minute.");
  } catch (e) { setStatus("error", "Couldn't reach the mail service. Check your connection and try again."); }
  return false;
}


document.getElementById("name").innerHTML = ph(SITE.name);
document.getElementById("role").innerHTML = [SITE.role, SITE.location].filter(Boolean).map(ph).join(", ");
document.getElementById("lede").innerHTML = [].concat(SITE.headline).map(l => `<span class="line">${ph(l)}</span>`).join("");
document.getElementById("summary").innerHTML = SITE.summary.map(p => `<p>${ph(p)}</p>`).join("");
document.getElementById("links").innerHTML = SITE.links.map(l => extLink(l.href, l.label)).join("");
document.getElementById("copy").textContent = `© ${SITE.name}`;

if (SITE.education) { const ed = SITE.education;
  const rows = [["Major", ed.major], ["Minor", ed.minor], ["Year", ed.years]].filter(r => r[1]).map(([k, v]) => [k, ph(v)]);
  if (ed.activities && ed.activities.length) rows.push(["Activity", `<ul class="edu-acts">${ed.activities.map(a => `<li>${ph(a)}</li>`).join("")}</ul>`]);
  document.getElementById("edu").innerHTML = `
  <h2 class="edu-h">Education</h2>
  <div class="edu-head">${logo(ed.logo, ed.school, ed.school.split(/\s+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join("").slice(0, 3))}<p class="edu-school">${ph(ed.school)}</p></div>
  <dl class="edu-facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`; }
// Newest first: incoming roles on top, then ongoing roles, then by end date, ties broken by start date.
const endKey = e => e.end === "present" || e.start === "incoming" ? Infinity : toNum(e.end);
const xs = [...SITE.experience].sort((a, b) => (endKey(b) - endKey(a)) || (toNum(b.start) - toNum(a.start)));
// A note is either a plain string or a client block: { client, start, end, items: [...] }.
const note = n => typeof n === "string" ? `<li>${ph(n)}</li>` : `
        <li class="client"><p class="client-h"><span class="client-name">${ph(n.client)}</span>${n.start ? `<span class="client-dates">${fmtDate(n.start)} – ${fmtDate(n.end)}</span>` : ""}</p>
          <ul>${n.items.map(i => `<li>${ph(i)}</li>`).join("")}</ul></li>`;
document.getElementById("tl").innerHTML = xs.map(e => `
  <li class="item${e.end === "present" || e.start === "incoming" ? " current" : ""}">
    ${logo(e.logo, e.org, "logo")}
    <p class="dates"><span class="from">${fmtDate(e.start)}</span><span class="dash"> – </span><span class="to">${fmtDate(e.end)}</span></p>
    <div class="body">
      <p class="kind">${esc(e.kind)}</p>
      <h3>${ph(e.title)}</h3>
      <p class="org">${ph(e.org)}</p>
      <ul class="notes">${e.notes.map(note).join("")}</ul>
    </div>
  </li>`).join("");

// Projects: newest year first; a non-numeric year (e.g. "Ongoing") sorts to the top. Tolerates sloppy data
// (tech/links not arrays, missing fields) so one bad entry can't stop the rest of the site from rendering.
if (document.getElementById("projects") && Array.isArray(SITE.projects)) {
  const yk = p => { const n = parseInt(p.year, 10); return Number.isFinite(n) ? n : Infinity; };
  const txt = v => v == null ? "" : ph(v);
  document.getElementById("projects").innerHTML = SITE.projects.filter(Boolean).slice().sort((a, b) => (yk(b) - yk(a)) || 0).map(p => {
    const tech = Array.isArray(p.tech) ? p.tech.filter(t => t != null) : [];
    // Links whose href is missing or just "#" (placeholders) are not shown.
    const links = (Array.isArray(p.links) ? p.links : []).filter(l => l && l.href && l.href !== "#").map(l => extLink(l.href, l.label || l.href, true)).join("");
    return `
  <article class="proj">
    <p class="code"><span class="cc">${txt(p.year)}</span></p>
    <div class="cbody">
      <h3>${txt(p.title)}</h3>
      ${p.description ? `<p class="pdesc">${ph(p.description)}</p>` : ""}
      ${tech.length ? `<p class="ptech">${tech.map(ph).join(" · ")}</p>` : ""}
      ${links ? `<p class="plinks">${links}</p>` : ""}
    </div>
  </article>`;
  }).join("");
}

const MAX = 5; // ratings run 1 to MAX
// A course without all three ratings (e.g. next semester's) gets a card but no chart point.
const rated = c => [c.enjoyment, c.difficulty, c.learning].every(Number.isFinite);
const dots = v => Array.from({ length: MAX }, (_, k) => k + 1).map(i => `<i class="${i <= v ? "on" : ""}"></i>`).join("");
// Newest term first; courses from the same term keep their order in content.js.
// Sorted in place so the cards and the scatter plot share the same indexes.
const SEASONS = ["winter", "spring", "summer", "fall"];
const termKey = t => { const [s, y] = String(t).toLowerCase().split(/\s+/); return +y * 10 + SEASONS.indexOf(s) || 0; };
SITE.courses.sort((a, b) => termKey(b.term) - termKey(a.term));
document.getElementById("courses").innerHTML = SITE.courses.map(c => `
  <article class="course">
    <p class="code"><span class="cc">${esc(c.code)}</span>${c.category ? `<span class="cat">${ph(c.category)}</span>` : ""}</p>
    <div class="cbody">
      <h3>${ph(c.name)}</h3>
      <p class="prof">${ph(c.prof)}<span class="term">${ph(c.term)}</span></p>
    </div>
    <dl class="scores">${["Enjoyment", "Difficulty", "Learning"].map(k => { const v = Number.isFinite(c[k.toLowerCase()]) ? c[k.toLowerCase()] : 0; return `
      <div class="score"><dt>${k}</dt><dd aria-label="${v ? v + " out of " + MAX : "Not rated yet"}"><span class="num">${v || ""}</span><span class="of">/${MAX}</span><span class="dots" aria-hidden="true">${dots(v)}</span><span class="track" aria-hidden="true"><span style="width:${v / MAX * 100}%"></span></span></dd></div>`; }).join("")}</dl>
    ${c.covered && c.covered.length ? `<p class="covered"><span class="covered-k">Covered material:</span> ${c.covered.map(ph).join(", ")}</p>` : ""}
  </article>`).join("");

const st = document.getElementById("status");
document.getElementById("form").addEventListener("submit", e => { e.preventDefault(); sendMessage(e.target, (s, m) => { st.dataset.s = s; st.textContent = m; }); });
// Scatter of courses: Difficulty (x) vs Enjoyment (y). Every circle is the same size.
(function () {
  const list = document.getElementById("courses");
  [...list.children].forEach((el, i) => el.dataset.i = i);
  const W = 440, H = 320, m = { l: 40, r: 12, t: 22, b: 40 };
  const x = v => m.l + (v - 0.5) / MAX * (W - m.l - m.r), y = v => H - m.b - (v - 0.5) / MAX * (H - m.t - m.b), top = MAX + 0.5;
  let s = "";
  for (let v = 1; v <= MAX; v++) s += `<line class="g-grid" x1="${x(v)}" x2="${x(v)}" y1="${y(top)}" y2="${y(0.5)}"/><line class="g-grid" y1="${y(v)}" y2="${y(v)}" x1="${x(0.5)}" x2="${x(top)}"/>`;
  for (let i = 1; i <= MAX; i++) s += `<text x="${x(i)}" y="${H - m.b + 16}" text-anchor="middle">${i}</text><text x="${m.l - 12}" y="${y(i) + 4}" text-anchor="end">${i}</text>`;
  s += `<line class="g-axis" x1="${x(0.5)}" x2="${x(top)}" y1="${y(0.5)}" y2="${y(0.5)}"/><line class="g-axis" x1="${x(0.5)}" x2="${x(0.5)}" y1="${y(0.5)}" y2="${y(top)}"/>`;
  s += `<text x="${x(top)}" y="${H - 6}" text-anchor="end">Difficulty →</text><text transform="translate(10 ${y(top)}) rotate(-90)" text-anchor="end">Enjoyment →</text>`;
  // Fan out courses sharing a (difficulty, enjoyment) spot into a deterministic cluster centred on the spot.
  const LABEL_FS = 8, labelOf = c => String(c.code).replace(/\s+/g, ""); // chart labels: "DS110"; LABEL_FS must match the .pt text font-size in style.css
  const layoutClusters = (courses, x, y) => {
    const groups = {}, out = [];
    courses.forEach((c, i) => rated(c) && (groups[c.difficulty + "," + c.enjoyment] = groups[c.difficulty + "," + c.enjoyment] || []).push(i));
    const limit = Math.min(x(2) - x(1), y(1) - y(2)) / 2 - 3, R0 = 9.5; // one radius for every circle
    Object.values(groups).forEach(idx => {
      const n = idx.length, c0 = courses[idx[0]], X = x(c0.difficulty), Y = y(c0.enjoyment);
      if (n === 1) { out[idx[0]] = { cx: X, cy: Y, r: R0, n, lx: X, ly: Y - R0 - 4, anchor: "middle" }; return; }
      // Venn-style: same-size circles, each nudged from the spot in its own direction by 85% of the radius,
      // so every circle still covers the spot. Four circles sit in the corners (top-left, top-right, ...).
      const sc = Math.min(1, limit / (1.85 * R0)), r = sc * R0, d = 0.85 * r;
      const a0 = n === 2 ? Math.PI : n === 4 ? -3 * Math.PI / 4 : -Math.PI / 2;
      const pts = idx.map((i, k) => { const a = a0 + 2 * Math.PI * k / n; return { cx: X + d * Math.cos(a), cy: Y + d * Math.sin(a), a }; });
      // Labels: above each circle when none of them collide with each other or with the cluster's circles;
      // otherwise each label goes in the corner/direction its circle sits in, just outside the circle.
      const w = i => labelOf(courses[i]).length * LABEL_FS * 0.6;
      const above = idx.map((i, k) => ({ x0: pts[k].cx - w(i) / 2, x1: pts[k].cx + w(i) / 2, y0: pts[k].cy - r - 4 - LABEL_FS, y1: pts[k].cy - r - 4 }));
      const hitsBox = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
      const hitsCircle = (b, p) => Math.hypot(p.cx - Math.max(b.x0, Math.min(p.cx, b.x1)), p.cy - Math.max(b.y0, Math.min(p.cy, b.y1))) < r;
      const clash = above.some((b, k) => above.some((o, j) => j !== k && hitsBox(b, o)) || pts.some((p, j) => j !== k && hitsCircle(b, p)));
      idx.forEach((i, k) => {
        const p = pts[k];
        if (!clash) { out[i] = { cx: p.cx, cy: p.cy, r, n, lx: p.cx, ly: above[k].y1, anchor: "middle" }; return; }
        const la = n === 2 ? (Math.cos(p.a) < 0 ? -3 * Math.PI / 4 : -Math.PI / 4) : p.a; // pairs: upper-left / upper-right
        const cs = Math.cos(la), sn = Math.sin(la), ex = p.cx + (r + 3) * cs, ey = p.cy + (r + 3) * sn;
        let anchor = cs > 0.3 ? "start" : cs < -0.3 ? "end" : "middle", lx = ex;
        // Keep the label inside the plot: slide it inward rather than letting it run past the edge.
        if (anchor === "start") lx = Math.min(ex, W - m.r - w(i));
        else if (anchor === "end") lx = Math.max(ex, m.l + w(i));
        const ly = sn < -0.3 ? ey : sn > 0.3 ? ey + LABEL_FS : ey + LABEL_FS / 3;
        out[i] = { cx: p.cx, cy: p.cy, r, n, lx, ly, anchor };
      });
    });
    return out;
  };
  const pos = layoutClusters(SITE.courses, x, y);
  // Whole-chart pass: keep every label inside the plot and off every other label and circle. Each label
  // keeps its preferred spot when that is free, otherwise takes the first free spot around its circle.
  (function placeLabels() {
    const FS = LABEL_FS, q = Math.SQRT1_2, placed = [];
    const box = (lx, ly, an, w) => { const x0 = an === "start" ? lx : an === "end" ? lx - w : lx - w / 2; return { x0, x1: x0 + w, y0: ly - FS, y1: ly }; };
    const inPlot = b => b.x0 >= m.l && b.x1 <= W - m.r && b.y0 >= 0;
    const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
    const hitsCircle = (b, c) => Math.hypot(c.cx - Math.max(b.x0, Math.min(c.cx, b.x1)), c.cy - Math.max(b.y0, Math.min(c.cy, b.y1))) < c.r;
    SITE.courses.forEach((c, i) => {
      if (!pos[i]) return;
      const p = pos[i], w = labelOf(c).length * FS * 0.6, o = p.r + 3;
      const spots = [[p.lx, p.ly, p.anchor], [p.cx, p.cy - p.r - 4, "middle"],
        [p.cx - o * q, p.cy - o * q, "end"], [p.cx + o * q, p.cy - o * q, "start"],
        [p.cx + o, p.cy + FS / 3, "start"], [p.cx - o, p.cy + FS / 3, "end"],
        [p.cx - o * q, p.cy + o * q + FS, "end"], [p.cx + o * q, p.cy + o * q + FS, "start"],
        [p.cx, p.cy + p.r + 4 + FS, "middle"]];
      const free = ([lx, ly, an]) => { const b = box(lx, ly, an, w); return inPlot(b) && !placed.some(pb => overlaps(b, pb)) && !pos.some((oc, j) => j !== i && hitsCircle(b, oc)); };
      const pick = spots.find(free) || spots[0];
      [p.lx, p.ly, p.anchor] = pick;
      placed.push(box(pick[0], pick[1], pick[2], w));
    });
  })();
  const YEARS = ["Freshman", "Sophomore", "Junior", "Senior"];
  const acStart = c => { const [se, yr] = String(c.term).toLowerCase().split(/\s+/), n = +yr; return n ? (se === "fall" ? n : n - 1) : NaN; };
  const starts = SITE.courses.map(acStart).filter(Number.isFinite);
  const startYear = +((String(SITE.education && SITE.education.years).match(/\d{4}/) || [])[0]) || Math.min(...starts);
  const yearOf = c => { const k = acStart(c) - startYear; return k >= 0 && k < YEARS.length ? k : -1; };
  SITE.courses.forEach((c, i) => {
    if (!pos[i]) return;
    const { cx, cy, r, n, lx, ly, anchor } = pos[i], yi = yearOf(c);
    s += `<g class="pt${yi >= 0 ? " yr-" + yi : ""}" data-i="${i}" tabindex="0" role="link" aria-label="${esc(c.code)}: ${yi >= 0 ? YEARS[yi] + ", " : ""}Difficulty ${c.difficulty}, Enjoyment ${c.enjoyment}, Learning ${c.learning}"><circle cx="${cx}" cy="${cy}" r="${r}"/><text x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(labelOf(c))}</text></g>`;
  });
  const svg = document.getElementById("scatter");
  svg.innerHTML = s;
  // Once a circle's pop-in finishes, drop the animation so raise() (which re-inserts the node) can't replay it.
  // Clear it again on page switches so the pop-in replays when the Course Reviews page is shown.
  svg.addEventListener("animationend", e => { if (e.target.tagName === "circle") e.target.classList.add("popped"); });
  addEventListener("hashchange", () => svg.querySelectorAll("circle.popped").forEach(c => c.classList.remove("popped")));
  const legend = document.getElementById("legend");
  if (legend) legend.innerHTML = YEARS.map((nm, k) => SITE.courses.some(c => rated(c) && yearOf(c) === k) ? `<span class="lg yr-${k}"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5"/></svg>${nm}</span>` : "").join("");
  const card = i => list.querySelector(`[data-i="${i}"]`);
  // Mouse hover paints a point on top by moving it to the end of the SVG, then puts it back in data-i order
  // on leave so Tab order stays stable. A focused point is never moved (moving it would drop focus).
  const movable = g => document.activeElement !== g;
  const raise = g => { if (!movable(g) || g === svg.lastElementChild) return; g.querySelector("circle").classList.add("popped"); svg.appendChild(g); };
  const restore = g => { if (!movable(g)) return; const next = [...svg.querySelectorAll(".pt")].find(o => o !== g && +o.dataset.i > +g.dataset.i) || null; if (next !== g.nextElementSibling) svg.insertBefore(g, next); };
  svg.querySelectorAll(".pt").forEach(g => {
    const i = g.dataset.i, on = () => card(i).classList.add("hl"), off = () => card(i).classList.remove("hl");
    const go = () => card(i).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    g.addEventListener("mouseenter", () => { raise(g); on(); }); g.addEventListener("mouseleave", () => { off(); restore(g); });
    g.addEventListener("focus", on); g.addEventListener("blur", off);
    g.addEventListener("click", go); g.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  });
  list.querySelectorAll(".course").forEach(el => {
    const g = svg.querySelector(`.pt[data-i="${el.dataset.i}"]`);
    if (!g) return; // unrated course: no point on the chart
    el.addEventListener("mouseenter", () => { raise(g); g.classList.add("hl"); }); el.addEventListener("mouseleave", () => { g.classList.remove("hl"); restore(g); });
  });
})();

document.documentElement.dataset.anim = "type";
// ===== Flair =====
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Split headlines into words for the staggered rise.
  const mode = document.documentElement.dataset.anim || "words";
  document.querySelectorAll(".lede .line, .ptitle").forEach(el => {
    if (el.children.length) return;
    if (mode === "scramble") { el.dataset.text = el.textContent.trim(); return; }
    if (mode === "type") { let n = el.classList.contains("line") ? el.parentElement.querySelectorAll(".c").length : 0; el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="wd">${[...w].map(ch => `<span class="c" style="--i:${n++}">${esc(ch)}</span>`).join("")}</span>`).join(" "); return; }
    const w0 = el.classList.contains("line") ? el.parentElement.querySelectorAll(".w").length : 0;
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--i:${w0 + i}">${esc(w)}</span>`).join(" ");
  });
  if (mode === "scramble" && !reduce) {
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const scramble = (el, dur) => { const t = el.dataset.text || el.textContent; el.dataset.text = t; const t0 = performance.now();
      (function f(now) { const k = Math.min(1, (now - t0) / dur), reveal = Math.floor(k * t.length);
        el.textContent = [...t].map((ch, i) => i < reveal || ch === " " ? ch : glyphs[Math.random() * glyphs.length | 0]).join("");
        if (k < 1) requestAnimationFrame(f); })(t0); };
    const run = () => document.querySelectorAll("section:not([hidden]) .lede .line, section:not([hidden]) .ptitle").forEach(el => scramble(el, 700));
    addEventListener("hashchange", () => setTimeout(run, 0)); run();
    document.querySelectorAll("nav a").forEach(a => a.addEventListener("mouseenter", () => scramble(a, 350)));
  }
  // Stagger delays for bars and points.
  document.querySelectorAll(".course").forEach((c, ci) => c.querySelectorAll(".track span").forEach((s, si) => s.style.setProperty("--b", ci * 1.5 + si)));
  document.querySelectorAll(".pt").forEach((p, i) => p.style.setProperty("--p", i));
  // Ripple on buttons.
  document.querySelectorAll(".actions button").forEach(b => b.addEventListener("pointerdown", e => {
    if (reduce) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement("span");
    s.className = "ripple"; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); s.addEventListener("animationend", () => s.remove());
  }));
  // Cursor ring that eases after the pointer, grows over things you can click.
  if (reduce || !matchMedia("(pointer: fine)").matches) return;
  const c = document.createElement("div"); c.id = "cursor"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c);
  let tx = 0, ty = 0, x = 0, y = 0;
  addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; c.classList.add("on");
    c.classList.toggle("big", !!e.target.closest("a, button, .pt, input, textarea, .course")); });
  document.addEventListener("pointerleave", () => c.classList.remove("on"));
  addEventListener("pointerdown", e => { c.classList.add("down");
    const b = document.createElement("div"); b.className = "clickburst"; b.style.left = e.clientX + "px"; b.style.top = e.clientY + "px";
    document.body.appendChild(b); b.addEventListener("animationend", () => b.remove()); });
  addEventListener("pointerup", () => c.classList.remove("down"));
  (function loop() { x += (tx - x) * .22; y += (ty - y) * .22; c.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop); })();
})();

initRouter(["home", "experience", "projects", "courses", "contact"]);
