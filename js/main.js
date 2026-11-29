/* ===== Helpers shared by every design ===== */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmtDate(d) {
  if (d === "present") return "Present";
  const [y, m] = d.split("-");
  return m ? MONTHS[+m - 1] + " " + y : y;
}
function toNum(d) { // fractional year, for scales
  if (d === "present") { const n = new Date(); return n.getFullYear() + n.getMonth() / 12; }
  const [y, m = "12"] = d.split("-"); return +y + (+m - 1) / 12;
}
// Logo slot: an image when a path is set, otherwise a neutral placeholder tile.
function logo(src, name, fallback) {
  if (src) return `<img class="logo" src="${esc(src)}" alt="${esc(name)} logo">`;
  return `<span class="logo logo-ph" aria-hidden="true">${esc(fallback)}</span>`;
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
// Wrap [placeholder] text so it can be styled.
function ph(s) { return esc(s).replace(/\[([^\]]+)\]/g, '<span class="ph">$1</span>'); }

// Hash routing between the four pages.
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
    if (json.success) { setStatus("ok", "Sent. Thanks, I'll reply by email."); form.reset(); return true; }
    setStatus("error", json.message || "The message didn't go through. Try again in a minute.");
  } catch (e) { setStatus("error", "Couldn't reach the mail service. Check your connection and try again."); }
  return false;
}


document.getElementById("name").innerHTML = ph(SITE.name);
document.getElementById("role").innerHTML = [SITE.role, SITE.location].filter(Boolean).map(ph).join(", ");
document.getElementById("lede").innerHTML = [].concat(SITE.headline).map(l => `<span class="line">${ph(l)}</span>`).join("");
document.getElementById("summary").innerHTML = SITE.summary.map(p => `<p>${ph(p)}</p>`).join("");
document.getElementById("links").innerHTML = SITE.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("");

if (SITE.education) { const ed = SITE.education;
  const rows = [["Major", ed.major], ["Minor", ed.minor], ["Year", ed.years]].filter(r => r[1]).map(([k, v]) => [k, ph(v)]);
  if (ed.activities && ed.activities.length) rows.push(["Activity", `<ul class="edu-acts">${ed.activities.map(a => `<li>${ph(a)}</li>`).join("")}</ul>`]);
  document.getElementById("edu").innerHTML = `
  <h2 class="edu-h">Education</h2>
  <div class="edu-head">${logo(ed.logo, ed.school, ed.school.split(/\s+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join("").slice(0, 3))}<p class="edu-school">${ph(ed.school)}</p></div>
  <dl class="edu-facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`; }
// Newest first: ongoing roles on top, then by end date, ties broken by start date.
const endKey = e => e.end === "present" ? Infinity : toNum(e.end);
const xs = [...SITE.experience].sort((a, b) => (endKey(b) - endKey(a)) || (toNum(b.start) - toNum(a.start)));
// A note is either a plain string or a client block: { client, start, end, items: [...] }.
const note = n => typeof n === "string" ? `<li>${ph(n)}</li>` : `
        <li class="client"><p class="client-h"><span class="client-name">${ph(n.client)}</span><span class="client-dates">${fmtDate(n.start)} – ${fmtDate(n.end)}</span></p>
          <ul>${n.items.map(i => `<li>${ph(i)}</li>`).join("")}</ul></li>`;
document.getElementById("tl").innerHTML = xs.map(e => `
  <li class="item${e.end === "present" ? " current" : ""}">
    ${logo(e.logo, e.org, "logo")}
    <p class="dates"><span class="from">${fmtDate(e.start)}</span><span class="dash"> – </span><span class="to">${fmtDate(e.end)}</span></p>
    <div class="body">
      <p class="kind">${esc(e.kind)}</p>
      <h3>${ph(e.title)}</h3>
      <p class="org">${ph(e.org)}</p>
      <ul class="notes">${e.notes.map(note).join("")}</ul>
    </div>
  </li>`).join("");

const dots = v => [1,2,3,4,5].map(i => `<i class="${i <= v ? "on" : ""}"></i>`).join("");
document.getElementById("courses").innerHTML = SITE.courses.map(c => `
  <article class="course">
    <p class="code">${esc(c.code)}</p>
    <div class="cbody">
      <h3>${ph(c.name)}</h3>
      <p class="prof">${ph(c.prof)}<span class="term">${ph(c.term)}</span></p>
      <ul class="about">${c.content.map(x => `<li>${ph(x)}</li>`).join("")}</ul>
    </div>
    <dl class="scores">${["Enjoyment", "Difficulty", "Learning"].map(k => { const v = c[k.toLowerCase()]; return `
      <div class="score"><dt>${k}</dt><dd aria-label="${v} out of 5"><span class="num">${v}</span><span class="of">/5</span><span class="dots" aria-hidden="true">${dots(v)}</span><span class="track" aria-hidden="true"><span style="width:${v * 20}%"></span></span></dd></div>`; }).join("")}</dl>
  </article>`).join("");

const st = document.getElementById("status");
document.getElementById("form").addEventListener("submit", e => { e.preventDefault(); sendMessage(e.target, (s, m) => { st.dataset.s = s; st.textContent = m; }); });
// Scatter of courses: Difficulty (x) vs Enjoyment (y), circle area ~ Learning.
(function () {
  const list = document.getElementById("courses");
  [...list.children].forEach((el, i) => el.dataset.i = i);
  const W = 440, H = 320, m = { l: 40, r: 12, t: 22, b: 40 };
  const x = v => m.l + (v - 0.5) / 5 * (W - m.l - m.r), y = v => H - m.b - (v - 0.5) / 5 * (H - m.t - m.b);
  let s = "";
  for (let v = 0.5; v <= 5.5; v += 0.25) { s += `<line class="g-minor" x1="${x(v)}" x2="${x(v)}" y1="${y(5.5)}" y2="${y(0.5)}" stroke-opacity="${(v % 1 === 0) ? 1 : .45}"/><line class="g-minor" y1="${y(v)}" y2="${y(v)}" x1="${x(0.5)}" x2="${x(5.5)}" stroke-opacity="${(v % 1 === 0) ? 1 : .45}"/>`; }
  for (let i = 1; i <= 5; i++) s += `<text x="${x(i)}" y="${H - m.b + 16}" text-anchor="middle">${i}</text><text x="${m.l - 12}" y="${y(i) + 4}" text-anchor="end">${i}</text>`;
  s += `<line class="g-axis" x1="${x(0.5)}" x2="${x(5.5)}" y1="${y(0.5)}" y2="${y(0.5)}"/><line class="g-axis" x1="${x(0.5)}" x2="${x(0.5)}" y1="${y(0.5)}" y2="${y(5.5)}"/>`;
  s += `<text x="${x(5.5)}" y="${H - 6}" text-anchor="end">Difficulty →</text><text transform="translate(10 ${y(5.5)}) rotate(-90)" text-anchor="end">Enjoyment →</text>`;
  SITE.courses.forEach((c, i) => {
    const r = 4 + Math.sqrt(c.learning) * 4.2;
    s += `<g class="pt" data-i="${i}" tabindex="0" role="link" aria-label="${esc(c.code)}: Difficulty ${c.difficulty}, Enjoyment ${c.enjoyment}, Learning ${c.learning}"><circle cx="${x(c.difficulty)}" cy="${y(c.enjoyment)}" r="${r}"/><text x="${x(c.difficulty)}" y="${y(c.enjoyment) - r - 5}" text-anchor="middle">${esc(c.code)}</text></g>`;
  });
  const svg = document.getElementById("scatter");
  svg.innerHTML = s;
  const card = i => list.querySelector(`[data-i="${i}"]`);
  svg.querySelectorAll(".pt").forEach(g => {
    const i = g.dataset.i, on = () => card(i).classList.add("hl"), off = () => card(i).classList.remove("hl");
    const go = () => card(i).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    g.addEventListener("mouseenter", on); g.addEventListener("mouseleave", off);
    g.addEventListener("focus", on); g.addEventListener("blur", off);
    g.addEventListener("click", go); g.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  });
  list.querySelectorAll(".course").forEach(el => {
    const g = svg.querySelector(`.pt[data-i="${el.dataset.i}"]`);
    el.addEventListener("mouseenter", () => g.classList.add("hl")); el.addEventListener("mouseleave", () => g.classList.remove("hl"));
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

initRouter(["home", "experience", "courses", "contact"]);
