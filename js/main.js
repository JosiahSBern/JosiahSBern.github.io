/* main.js: renders the content from content.js and switches between section tabs.
   Each tab has its own link (#about, #projects, ...), so the back button and old links work. */
(() => {
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* ============ Rendering ============ */
const clipFor = p => {
  const m = p.media, t = m && m.thumb;
  const crop = t ? ` class="cropped" style="width:${(t.srcW/t.w*100).toFixed(2)}%;left:${(-t.x/t.w*100).toFixed(2)}%;top:${(-t.y/(t.w*10/16)*100).toFixed(2)}%"` : "";
  if (m && m.type === "video") return m.loop
    ? `<video${crop} src="${esc(m.src)}" poster="${esc(m.poster||"")}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(m.caption||p.name)}"></video>`
    : `<video src="${esc(m.src)}" poster="${esc(m.poster||"")}" controls playsinline preload="none" aria-label="${esc(m.caption||p.name)}"></video>`;
  if (m) return `<img src="${esc(m.src)}" alt="${esc(m.alt||"")}" loading="lazy">`;
  return `<div class="q-ph" aria-hidden="true"><span>${esc(CATS[p.cat])}</span><b>${esc(p.tech[0])}</b></div>`;
};
const projectCard = (p, i) => `
  <li class="q-item" data-cat="${p.cat}" style="--i:${Math.min(i, 8)}">
    <div class="q-clip">${clipFor(p)}</div>
    <div class="q-text">
      <h3>${p.slug ? `<a class="q-title" href="project.html?p=${esc(p.slug)}">${esc(p.name)}</a>` : esc(p.name)}</h3>
      <p class="q-meta">${esc(CATS[p.cat])}${p.featured ? ' &middot; <span class="q-feat">Featured</span>' : ""}</p>
      <p class="q-result">${esc(p.result || p.summary)}</p>
      ${p.status ? `<p class="q-status">${esc(p.status)}</p>` : ""}
      <p class="q-actions">${p.slug ? `<a class="q-page" href="project.html?p=${esc(p.slug)}">Project page →</a>` : ""}${(p.links||[]).map(l=>`<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</p>
      <details class="q-more"><summary>Details</summary>
        ${[["About",p.about],["My role",p.role],["Highlight",p.highlight]].filter(([,v])=>v).map(([k,v])=>`<p><b>${k}.</b> ${esc(v)}</p>`).join("")}
        ${p.media && p.media.caption ? `<p><b>Clip.</b> ${esc(p.media.caption)}</p>` : ""}
        <ul class="tags">${p.tech.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
      </details>
    </div>
  </li>`;

$("#featuredList").innerHTML = PROJECTS.filter(p => p.featured).map(projectCard).join("");
$("#projectList").innerHTML = PROJECTS.map(projectCard).join("");

$("#filters").innerHTML = [["all","All"], ...Object.entries(CATS).filter(([k]) => PROJECTS.some(p => p.cat === k))]
  .map(([k,v], i) => `<button class="filter" type="button" data-filter="${k}" aria-pressed="${i===0}">${v} <span>${k==="all" ? PROJECTS.length : PROJECTS.filter(p=>p.cat===k).length}</span></button>`).join("");
$("#filters").addEventListener("click", e => {
  const b = e.target.closest(".filter"); if (!b) return;
  $$(".filter").forEach(f => f.setAttribute("aria-pressed", String(f === b)));
  $$("#projectList .q-item").forEach(it => { it.hidden = b.dataset.filter !== "all" && it.dataset.cat !== b.dataset.filter; });
});

$("#timeline").innerHTML = EXPERIENCE.map((e, i) => `
  <li class="xp-item${e.now ? " now" : ""}" style="--i:${i}">
    <div class="xp-head"><h3>${esc(e.org)}${e.now ? ' <span class="now-badge">Now</span>' : ""}</h3><span class="xp-when">${esc(e.when)}</span></div>
    <p class="xp-role">${esc(e.role)}</p>
    <p class="xp-body">${esc(e.body)}</p>
  </li>`).join("");

$("#bins").innerHTML = SKILLS.map((b, i) => `<div class="bin" style="--i:${i}"><h3 class="bin-name">${esc(b.name)}</h3><ul class="ics">${b.items.map(s=>`<li class="ic">${esc(s)}</li>`).join("")}</ul></div>`).join("");

const contactItems = [
  ["Email", PROFILE.email, "mailto:" + PROFILE.email],
  ["GitHub", PROFILE.github.replace(/^https?:\/\//, ""), PROFILE.github],
  ["LinkedIn", PROFILE.linkedin.replace(/^https?:\/\/(www\.)?/, ""), PROFILE.linkedin],
  ["Resume", "PDF", PROFILE.resume]
];
$("#controls").innerHTML = contactItems.map(([k,v,h], i) => `<a class="ctl" style="--i:${i}" href="${esc(h)}"${h.startsWith("http") || h.endsWith(".pdf") ? ' target="_blank" rel="noopener"' : ""}><span class="btn" aria-hidden="true"></span><span><b>${k}</b><small>${esc(v)}</small></span></a>`).join("");

/* ============ Tabs ============ */
const panels = $$(".tab-panel");
const ids = panels.map(p => p.dataset.tab);   // panel ids differ from the hash so the browser never jumps
const tabLinks = $$(".tabs a");
const ind = $(".tab-ind");
const announce = $("#announce");
const BASE_TITLE = "Josiah Bernard | Robotics, Embedded Systems & Software Developer";
let current = null;

function placeIndicator(){
  const a = tabLinks.find(l => l.getAttribute("aria-current") === "page");
  $(".tabs").classList.toggle("has-active", !!a);
  if (!a) return;
  ind.style.width = a.offsetWidth + "px";
  ind.style.transform = `translateX(${a.offsetLeft}px)`;
}

function show(id, {focus = true} = {}){
  if (!ids.includes(id)) id = "home";       // "", "#quick", or anything unknown opens Home
  if (id === current) return;
  current = id;
  const panel = panels.find(p => p.dataset.tab === id);
  panels.forEach(p => {
    const on = p === panel;
    p.hidden = !on;
    if (on){ p.classList.remove("enter"); void p.offsetWidth; p.classList.add("enter"); }
    else $$("video", p).forEach(v => v.pause());
  });
  tabLinks.forEach(l => { if (l.getAttribute("href") === "#" + id) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current"); });
  placeIndicator();
  window.scrollTo(0, 0);
  const label = id === "home" ? "Home" : $(".sec-id", panel).textContent;
  document.title = id === "home" ? BASE_TITLE : `${label} | ${BASE_TITLE}`;
  if (focus){ const h = $("h1, h2", panel); if (h) h.focus({preventScroll: true}); announce.textContent = label; }
}

window.addEventListener("hashchange", () => show(location.hash.slice(1)));
window.addEventListener("resize", placeIndicator);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeIndicator);
if (location.hash === "#quick") history.replaceState(null, "", location.pathname);
show(location.hash.slice(1), {focus: false});

/* ============ Looping clips play while on screen ============ */
const clipObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => entries.forEach(en => {
  const v = en.target;
  if (en.isIntersecting && !reduce.matches) v.play().catch(() => { v.controls = true; });
  else v.pause();
}), {threshold: .4}) : null;
$$("video[data-autoplay]").forEach(v => { if (clipObserver && !reduce.matches) clipObserver.observe(v); else v.controls = true; });

/* ============ The robot that holds the scrollbar ============ */
if (window.attachScrollbot) attachScrollbot(null);
})();
