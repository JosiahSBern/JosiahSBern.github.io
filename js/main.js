/* main.js: renders the content from content.js and switches between section tabs.
   Each tab has its own link (#about, #projects, ...), so the back button and old links work. */
(() => {
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* ============ Rendering ============ */
const SHOWN = PROJECTS.filter(p => !p.hide);
const isExternal = h => /^https?:/.test(h) || h.endsWith(".pdf");
const linkAttrs = h => isExternal(h) ? ' target="_blank" rel="noopener"' : "";

/* A project's picture: its video or photo, or else a drawn illustration (js/art.js). */
const visualFor = (p, {crop = true} = {}) => {
  if (p.cover) return `<img src="${esc(p.cover.src)}" alt="${esc(p.cover.alt || p.name)}" loading="lazy">`;
  const m = p.media, t = m && m.thumb;
  const cropAttr = crop && t ? ` class="cropped" style="width:${(t.srcW/t.w*100).toFixed(2)}%;left:${(-t.x/t.w*100).toFixed(2)}%;top:${(-t.y/(t.w*10/16)*100).toFixed(2)}%"` : "";
  if (m && m.type === "video") return m.loop
    ? `<video${cropAttr} src="${esc(m.src)}" poster="${esc(m.poster||"")}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(m.caption||p.name)}"></video>`
    : `<video src="${esc(m.src)}" poster="${esc(m.poster||"")}" controls playsinline preload="none" aria-label="${esc(m.caption||p.name)}"></video>`;
  if (m) return `<img src="${esc(m.src)}" alt="${esc(m.alt||"")}" loading="lazy">`;
  return window.projectArt ? projectArt(p) : "";
};
const bullets = (p, n = 4) => `<ul class="bul">${(p.bullets || []).slice(0, n).map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
const tags = (p, n = 99) => `<ul class="tags">${p.tech.slice(0, n).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
const buttons = p => `<p class="btns">${p.slug ? `<a class="btn-solid" href="project.html?p=${esc(p.slug)}">View project →</a>` : ""}${(p.links||[]).map(l => `<a class="btn-line" href="${esc(l.href)}"${linkAttrs(l.href)}>${esc(l.label)}</a>`).join("")}</p>`;
const title = p => p.slug ? `<a href="project.html?p=${esc(p.slug)}">${esc(p.name)}</a>` : esc(p.name);

/* Home: one big featured card (media beside the text), then two cards side by side */
const featured = SHOWN.filter(p => p.featured);
const [lead, ...rest] = featured;
$("#featured").innerHTML = `
  <article class="feat-main card reveal">
    <div class="feat-media">${visualFor(lead)}</div>
    <div class="feat-body">
      <span class="badge">Featured &middot; ${esc(CATS[lead.cat])}</span>
      <h3>${title(lead)}</h3>
      <p class="feat-sum">${esc(lead.about)}</p>
      ${bullets(lead)}${tags(lead, 6)}${buttons(lead)}
    </div>
  </article>
  <div class="feat-pair">${rest.map(p => `
    <article class="feat-card card reveal">
      <div class="feat-media"><span class="badge on-media">${esc(CATS[p.cat])}</span>${visualFor(p)}</div>
      <div class="feat-body">
        <h3>${title(p)}</h3>
        <p class="feat-result">${esc(p.result || p.summary)}</p>
        ${p.status ? `<p class="feat-status">${esc(p.status)}</p>` : ""}
        ${bullets(p, 3)}${tags(p, 5)}${buttons(p)}
      </div>
    </article>`).join("")}
  </div>`;

/* Projects tab: a two-column grid, each with a big visual, bullets, and code-style tags */
$("#projectGrid").innerHTML = SHOWN.map((p, i) => `
  <article class="pcard reveal" data-cat="${p.cat}">
    <div class="pcard-media">${p.featured ? '<span class="badge on-media">Featured</span>' : ""}${visualFor(p)}</div>
    <h3 class="pcard-title">${title(p)}</h3>
    <p class="pcard-sum">${esc(p.summary)}</p>
    ${p.status ? `<p class="feat-status">${esc(p.status)}</p>` : ""}
    ${bullets(p, 3)}${tags(p, 5)}
    ${p.slug || (p.links||[]).length ? buttons(p) : ""}
  </article>`).join("");

$("#filters").innerHTML = [["all","All"], ...Object.entries(CATS).filter(([k]) => SHOWN.some(p => p.cat === k))]
  .map(([k,v], i) => `<button class="filter" type="button" data-filter="${k}" aria-pressed="${i===0}">${v} <span>${k==="all" ? SHOWN.length : SHOWN.filter(p=>p.cat===k).length}</span></button>`).join("");
$("#filters").addEventListener("click", e => {
  const b = e.target.closest(".filter"); if (!b) return;
  $$(".filter").forEach(f => f.setAttribute("aria-pressed", String(f === b)));
  $$("#projectGrid .pcard").forEach(it => { it.hidden = b.dataset.filter !== "all" && it.dataset.cat !== b.dataset.filter; });
});

$("#timeline").innerHTML = EXPERIENCE.map((e, i) => `
  <li class="xp-item${e.now ? " now" : ""}" style="--i:${i}">
    <div class="xp-head"><h3>${esc(e.org)}${e.now ? ' <span class="now-badge">Now</span>' : ""}</h3><span class="xp-when">${esc(e.when)}</span></div>
    <p class="xp-role">${esc(e.role)}</p>
    <p class="xp-body">${esc(e.body)}</p>
  </li>`).join("");

/* Skills: icon cards */
const ICON = {
  "Languages": '<path d="M8 8 3 12l5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  "Robotics & simulation": '<path d="M4 20h10"/><rect x="6" y="16" width="6" height="4" rx="1"/><path d="M9 16 7 10l8-4"/><circle cx="7" cy="10" r="1.6"/><path d="M15 6l4-1M15 6l3 3"/>',
  "Embedded & hardware": '<rect x="7" y="7" width="10" height="10" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  "ML & GPU": '<circle cx="5" cy="7" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="19" cy="17" r="2"/><path d="M7 7.6 10 11M7 16.4l3-3.4M14 11l3-3.4M14 13l3 3.4"/>',
  "AI & backend": '<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/><path d="M8 7h.01M8 17h.01M12 10v4"/>',
  "Tools": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>'
};
$("#bins").innerHTML = SKILLS.map((b, i) => `<div class="skill card reveal" style="--i:${i}">
    <span class="skill-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[b.name] || ICON.Tools}</svg></span>
    <h3 class="bin-name">${esc(b.name)}</h3>
    <ul class="ics">${b.items.map(s=>`<li class="ic">${esc(s)}</li>`).join("")}</ul>
  </div>`).join("");

/* Contact block (bottom of Home and in the Contact tab): email, a row of logos, "Made by", and a (c) line */
const LOGOS = [
  ["GitHub", PROFILE.github, '<svg class="logo-gh" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>'],
  ["LinkedIn", PROFILE.linkedin, '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="4" fill="#0A66C2"/><path fill="#fff" d="M7.1 9.6v8.2H4.4V9.6zm.2-2.5c0 .8-.6 1.4-1.6 1.4S4.2 7.9 4.2 7.1s.6-1.4 1.5-1.4 1.6.6 1.6 1.4M19.8 13v4.8h-2.7v-4.5c0-1.1-.4-1.9-1.4-1.9-.8 0-1.2.5-1.4 1-.1.2-.1.4-.1.7v4.7H11.5V9.6h2.7v1.2c.4-.6 1-1.4 2.4-1.4 1.8 0 3.2 1.2 3.2 3.6"/></svg>'],
  ["Email", "mailto:" + PROFILE.email, '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="3" fill="#7c3aed"/><path d="m3.5 7 8.5 6 8.5-6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'],
  ["Resume (PDF)", PROFILE.resume, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 1H6a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" fill="#e9ddff"/><path d="M14 1v6h6" fill="#b49af2"/><path d="M8 12h8M8 15.5h8M8 19h5" stroke="#6d28d9" stroke-width="1.6" stroke-linecap="round"/></svg>']
];
const contactHTML = `
  <p><a class="contact-email" href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a></p>
  <div class="logos">${LOGOS.map(([label, href, icon]) => `<a href="${esc(href)}"${linkAttrs(href)} aria-label="${label}" title="${label}">${icon}</a>`).join("")}</div>
  <p class="made">Made by <span aria-hidden="true">🤖</span> <a href="${esc(PROFILE.linkedin)}" target="_blank" rel="noopener">${esc(PROFILE.name)}</a></p>
  <p class="rights">&copy; 2026 ${esc(PROFILE.name)}. Photos, videos, and written content: all rights reserved.</p>`;
$$("[data-contact]").forEach(el => { el.innerHTML = contactHTML; });

/* Hero: "I am a ___" types out each role in turn */
(() => {
  const el = $("#typed"), roles = PROFILE.roles || [];
  if (!el || !roles.length) return;
  el.textContent = roles[0];
  if (reduce.matches) return;
  let r = 0, i = roles[0].length, deleting = true;
  const step = () => {
    const word = roles[r];
    if (deleting){ i--; if (i <= 0){ deleting = false; r = (r + 1) % roles.length; } }
    else { i++; if (i >= roles[r].length){ deleting = true; el.textContent = roles[r]; return setTimeout(step, 1900); } }
    el.textContent = roles[deleting ? r : r].slice(0, Math.max(0, i));
    setTimeout(step, deleting ? 38 : 70);
  };
  setTimeout(step, 2200);
})();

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

function placeTabs(id){
  tabLinks.forEach(l => { if (l.getAttribute("href") === "#" + id) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current"); });
  placeIndicator();
}
function show(id, {focus = true} = {}){
  if (id === "contact"){                     // Contact is the bottom of Home: open Home, then glide down to it
    if (current !== "home") show("home", {focus: false});
    tabLinks.forEach(l => { if (l.getAttribute("href") === "#contact") l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current"); });
    placeIndicator();
    requestAnimationFrame(() => { const c = $("#contact-section"); c.scrollIntoView({behavior: reduce.matches ? "auto" : "smooth", block: "start"}); if (focus) c.querySelector("h2").focus({preventScroll: true}); });
    document.title = "Contact | " + BASE_TITLE;
    return;
  }
  if (!ids.includes(id)) id = "home";       // "", "#quick", or anything unknown opens Home
  if (id === current){ window.scrollTo({top: 0, behavior: reduce.matches ? "auto" : "smooth"}); placeTabs(id); return; }
  current = id;
  const panel = panels.find(p => p.dataset.tab === id);
  panels.forEach(p => {
    const on = p === panel;
    p.hidden = !on;
    if (on){ p.classList.remove("enter"); void p.offsetWidth; p.classList.add("enter"); }
    else $$("video", p).forEach(v => v.pause());
  });
  placeTabs(id);
  window.scrollTo(0, 0);
  const label = id === "home" ? "Home" : $(".sec-id", panel).textContent;
  document.title = id === "home" ? BASE_TITLE : `${label} | ${BASE_TITLE}`;
  if (focus){ const h = $("h1, h2", panel); if (h) h.focus({preventScroll: true}); announce.textContent = label; }
}

window.addEventListener("hashchange", () => show(location.hash.slice(1)));
document.addEventListener("click", e => {
  const a = e.target.closest('a[href="#contact"]');
  if (a && location.hash === "#contact"){ e.preventDefault(); show("contact"); }
});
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
