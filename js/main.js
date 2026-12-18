/* main.js: page rendering, navigation, and loading the 3D robot.
   Content lives in content.js; the arm lives in robot.js. */
(() => {
const STATIONS = [
  {id:"home",label:"Home"},{id:"about",label:"About"},{id:"projects",label:"Projects"},
  {id:"experience",label:"Experience"},{id:"skills",label:"Skills"},{id:"contact",label:"Contact"}
];

/* ============ Rendering ============ */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

$("#rail").innerHTML = STATIONS.map((s,i)=>`<li><button class="stop" type="button" data-goto="${i}"><i></i>${s.label}</button></li>`).join("") + `<span class="carriage" id="carriage"></span>`;

$("#filters").innerHTML = [["all","All"],...Object.entries(CATS).filter(([k])=>PROJECTS.some(p=>p.cat===k))]
  .map(([k,v],i)=>`<button class="filter" type="button" data-filter="${k}" aria-pressed="${i===0}">${v}</button>`).join("");

$("#projectList").innerHTML = PROJECTS.map((p,i)=>`
<article class="fixture${p.featured ? " featured" : ""}" data-cat="${p.cat}">
  <h3 class="fixture-title"><button type="button" class="fixture-btn" aria-expanded="false" aria-controls="pb-${i}">
    <span class="fx-name">${esc(p.name)}</span><span class="fx-cat">${esc(CATS[p.cat])}<i class="chev" aria-hidden="true"></i></span><span class="fx-sum">${esc(p.summary)}</span>
  </button></h3>
  <div class="fixture-body" id="pb-${i}" hidden>
    ${p.media ? `<figure class="media">${p.media.type==="video"
      ? `<video src="${esc(p.media.src)}"${p.media.poster ? ` poster="${esc(p.media.poster)}"` : ""} controls preload="${p.media.poster ? "none" : "metadata"}" playsinline></video>`
      : `<img src="${esc(p.media.src)}" alt="${esc(p.media.alt||"")}" loading="lazy">`}${p.media.caption ? `<figcaption>${esc(p.media.caption)}</figcaption>` : ""}</figure>` : ""}
    <dl class="spec">
      ${[["About",p.about],["My role",p.role],["Highlight",p.highlight],["Status",p.status]].filter(([,v])=>v)
        .map(([k,v])=>`<div${k==="Highlight"?' class="hl"':k==="Status"?' class="st"':""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}
      <div><dt>Built with</dt><dd><ul class="tags">${p.tech.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></dd></div>
    </dl>
    ${p.slug || (p.links && p.links.length) ? `<p class="links">${p.slug ? `<a class="pagelink" href="project.html?p=${esc(p.slug)}">Full project page →</a>` : ""}${(p.links||[]).map(l=>`<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</p>` : ""}
  </div>
</article>`).join("") + (PROJECTS.some(p=>!p.featured) ? `<button type="button" class="more" id="moreProjects" aria-expanded="false">More projects (${PROJECTS.filter(p=>!p.featured).length})</button>` : "");

$("#timeline").innerHTML = EXPERIENCE.map(e=>`
<li class="tl${e.now?" now":""}">
  <div class="tl-head">
    <h3 class="tl-org">${esc(e.org)}${e.now ? ' <span class="now-badge">Now</span>' : ""}</h3><span class="tl-when">${esc(e.when)}</span><span class="tl-role">${esc(e.role)}</span>
  </div>
  <p class="tl-body">${esc(e.body)}</p>
</li>`).join("");

/* HUD label on each panel: "Station 02 / 06" */
STATIONS.forEach((s,i) => {
  const h = document.querySelector(`#${s.id} .scroll > h1, #${s.id} .scroll > h2`);
  if (h && i > 0) h.insertAdjacentHTML("beforebegin", `<p class="station-id" aria-hidden="true">Station ${String(i+1).padStart(2,"0")} / ${String(STATIONS.length).padStart(2,"0")}</p>`);
});

$("#bins").innerHTML = SKILLS.map(b=>`<button type="button" class="bin" aria-pressed="false"><span class="bin-name">${esc(b.name)}</span><span class="ics">${b.items.map(s=>`<span class="ic">${esc(s)}</span>`).join("")}</span></button>`).join("");

const contactItems = [
  ["Email", PROFILE.email, "mailto:"+PROFILE.email],
  ["GitHub", PROFILE.github.replace(/^https?:\/\//,""), PROFILE.github],
  ["LinkedIn", PROFILE.linkedin.replace(/^https?:\/\/(www\.)?/,""), PROFILE.linkedin],
  PROFILE.resume ? ["Resume", "PDF", PROFILE.resume] : ["Resume", "Request a copy by email", "mailto:"+PROFILE.email+"?subject=Resume%20request"]
];
$("#controls").innerHTML = contactItems.map(([k,v,h])=>`<a class="ctl" href="${esc(h)}"${h.startsWith("http")?' target="_blank" rel="noopener"':""}><span class="btn" aria-hidden="true"></span><span><b>${k}</b><small>${esc(v)}</small></span></a>`).join("");

/* ============ Quick view: everything on one page ============ */
const clipFor = p => {
  const m = p.media;
  const t = m && m.thumb, crop = t ? ` class="cropped" style="width:${(t.srcW/t.w*100).toFixed(2)}%;left:${(-t.x/t.w*100).toFixed(2)}%;top:${(-t.y/(t.w*10/16)*100).toFixed(2)}%"` : "";
  if (m && m.type === "video") return m.loop
    ? `<video${crop} src="${esc(m.src)}" poster="${esc(m.poster||"")}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(m.caption||p.name)}"></video>`
    : `<video src="${esc(m.src)}" poster="${esc(m.poster||"")}" controls playsinline preload="none" aria-label="${esc(m.caption||p.name)}"></video>`;
  if (m) return `<img src="${esc(m.src)}" alt="${esc(m.alt||"")}" loading="lazy">`;
  return `<div class="q-ph" aria-hidden="true"><span>${esc(CATS[p.cat])}</span><b>${esc(p.tech[0])}</b></div>`;
};
$("#quick").innerHTML = `<div class="q-wrap">
  <header class="q-intro">
    <p class="eyebrow"><span class="live" aria-hidden="true"></span>ECE @ NYU Tandon &middot; Brooklyn, NY</p>
    <h1 class="q-name" id="q-name" tabindex="-1">${esc(PROFILE.name)}</h1>
    ${$(".station-home .hero-role").outerHTML}
    ${$(".station-home .stats").outerHTML}
    ${$(".station-home .quicklinks").outerHTML.replace('class="quicklinks"','class="quicklinks q-links-top"').replace("<a ", `<a href="${esc(PROFILE.resume)}" target="_blank" rel="noopener">Resume (PDF)</a><a `)}
    <p class="q-tourhint"><button type="button" class="textbtn" data-view="tour">Take the robot tour instead</button></p>
  </header>
  <section class="q-sec" aria-labelledby="q-projects">
    <h2 id="q-projects">Projects</h2>
    <ol class="q-list">${PROJECTS.map((p,i)=>`
      <li class="q-item" style="--i:${Math.min(i,8)}">
        <div class="q-clip">${clipFor(p)}</div>
        <div class="q-text">
          <h3>${p.slug ? `<a class="q-title" href="project.html?p=${esc(p.slug)}" style="view-transition-name:pp-${esc(p.slug)}">${esc(p.name)}</a>` : esc(p.name)}</h3>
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
      </li>`).join("")}
    </ol>
  </section>
  <section class="q-sec" aria-labelledby="q-exp">
    <h2 id="q-exp">Experience</h2>
    <ol class="q-exp">${EXPERIENCE.map(e=>`<li><div class="q-exp-head"><h3>${esc(e.org)}${e.now ? ' <span class="now-badge">Now</span>' : ""}</h3><span>${esc(e.when)}</span></div><p class="q-role">${esc(e.role)}</p><p>${esc(e.body)}</p></li>`).join("")}</ol>
  </section>
  <section class="q-sec" aria-labelledby="q-skills">
    <h2 id="q-skills">Skills</h2>
    <dl class="q-skills">${SKILLS.map(b=>`<div><dt>${esc(b.name)}</dt><dd>${b.items.map(esc).join(" &middot; ")}</dd></div>`).join("")}</dl>
  </section>
  <section class="q-sec" aria-labelledby="q-contact">
    <h2 id="q-contact">Contact</h2>
    <div class="controls">${$("#controls").innerHTML}</div>
  </section>
</div>`;

/* ============ Navigation state ============ */
const sections = STATIONS.map(s => document.getElementById(s.id));
const stops = $$(".stop");
const statusEl = $("#status"), announceEl = $("#announce");
const rm = matchMedia("(prefers-reduced-motion: reduce)");
let travelOn = !rm.matches;
let robot = null;
let current = indexFromHash();
let busy = false, queued = null;
const TRAVEL_SPEED = 2.4; // how much faster than real time the arm moves between stops
window.__timeScale = 1;

let view = "tour";
function indexFromHash(){ const i = STATIONS.findIndex(s => "#"+s.id === location.hash); return i < 0 ? 0 : i; }
function setStatus(t){ statusEl.textContent = t; }

function setTravel(on){
  travelOn = on;
  $("#travelToggle").setAttribute("aria-pressed", String(on));
  document.documentElement.classList.toggle("motion-off", !on);
  if (robot) robot.setMotion(on);
}
setTravel(travelOn);
$("#travelToggle").addEventListener("click", () => setTravel(!travelOn));

function setNav(i){ stops.forEach((b,k)=>b.setAttribute("aria-current", String(k===i))); }

function resetPlate(s){
  s.classList.remove("is-active","in-transit","held","settling","dropping");
  s.style.transform = "";
}
function hidePanel(i){
  const s = sections[i];
  resetPlate(s);
  s.setAttribute("aria-hidden","true"); s.inert = true;
}
function showPanel(i, focus){
  sections.forEach((s,k)=>{ if (k !== i){ resetPlate(s); s.setAttribute("aria-hidden","true"); s.inert = true; } });
  const s = sections[i];
  s.removeAttribute("aria-hidden"); s.inert = false;
  if (!s.classList.contains("is-active")){
    s.querySelector(".scroll").scrollTop = 0;
    s.classList.add("is-active");
  }
  if (focus) { const h = s.querySelector("h1,h2"); h && h.focus({preventScroll:true}); }
}

let markerX = [];
function measureRail(){
  const railBox = $("#rail").getBoundingClientRect();
  markerX = stops.map(b => { const r = b.querySelector("i").getBoundingClientRect(); return r.left + r.width/2 - railBox.left; });
}
function placeCarriage(p){
  if (!markerX.length) return;
  const a = Math.max(0, Math.min(markerX.length-1, Math.floor(p))), b = Math.min(markerX.length-1, a+1), f = Math.max(0, Math.min(1, p-a));
  $("#carriage").style.transform = `translateX(${markerX[a] + (markerX[b]-markerX[a])*f}px)`;
}

async function goTo(i, {push=true} = {}){
  if (i < 0 || i >= STATIONS.length) return;
  if (busy){ queued = i; window.__timeScale = TRAVEL_SPEED * 1.6; return; }
  if (i === current){ showPanel(i, true); return; }
  if (push) history.pushState(null, "", "#"+STATIONS[i].id);
  busy = true; setNav(i); collapseAll();
  const from = current;
  if (robot && travelOn){
    window.__timeScale = TRAVEL_SPEED;
    await robot.transport(from, i, STATIONS[i].label);
  } else {
    if (robot) robot.snapTo(i);
    placeCarriage(i);
    setStatus("Now at " + STATIONS[i].label);
  }
  current = i;
  showPanel(i, true);
  announceEl.textContent = "Now at " + STATIONS[i].label;
  busy = false; window.__timeScale = 1;
  if (queued !== null){ const q = queued; queued = null; if (q !== current) goTo(q); }
}

document.addEventListener("click", e => {
  const vb = e.target.closest("[data-view]");
  if (vb){ setView(vb.dataset.view, {animate:true}); return; }
  const g = e.target.closest("[data-goto]");
  if (!g) return;
  e.preventDefault();
  goTo(+g.dataset.goto);
});
window.addEventListener("popstate", () => {
  if (location.hash === "#quick"){ setView("quick", {push:false}); return; }
  if (view === "quick") setView("tour", {push:false});
  goTo(indexFromHash(), {push:false});
});
document.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (view === "quick" || e.target.closest("input,textarea,select,[contenteditable]")) return;
  const base = busy && queued !== null ? queued : current;
  if (e.key === "ArrowRight") { e.preventDefault(); goTo(Math.min(STATIONS.length-1, base + 1)); }
  if (e.key === "ArrowLeft")  { e.preventDefault(); goTo(Math.max(0, base - 1)); }
});

$("#filters").addEventListener("click", e => {
  const b = e.target.closest(".filter"); if (!b) return;
  $$(".filter").forEach(f => f.setAttribute("aria-pressed", String(f===b)));
  applyFilter(b.dataset.filter);
});
/* "All" shows the featured projects first; the rest sit behind "More projects".
   Picking a category shows everything in it. */
let showMore = false;
function applyFilter(k){
  const more = $("#moreProjects");
  $$(".fixture").forEach(a => {
    const inCat = k==="all" || a.dataset.cat===k;
    a.hidden = !inCat || (k==="all" && !showMore && !a.classList.contains("featured"));
  });
  if (more){ more.hidden = k!=="all" || showMore; more.setAttribute("aria-expanded", String(showMore)); }
}
$("#projectList").addEventListener("click", e => {
  if (!e.target.closest("#moreProjects")) return;
  showMore = true; applyFilter("all");
});
applyFilter("all");
function toggleItem(btn, itemSel){
  const item = btn.closest(itemSel);
  const open = btn.getAttribute("aria-expanded") !== "true";
  $$(itemSel, item.parentElement).forEach(o => {
    const ob = o.querySelector("[aria-expanded]");
    ob.setAttribute("aria-expanded","false"); o.classList.remove("open");
    document.getElementById(ob.getAttribute("aria-controls")).hidden = true;
  });
  if (open){
    btn.setAttribute("aria-expanded","true"); item.classList.add("open");
    document.getElementById(btn.getAttribute("aria-controls")).hidden = false;
    if (robot) robot.pointAt(item);
  } else if (robot) robot.clearPoint();
}
$("#projectList").addEventListener("click", e => { const b = e.target.closest(".fixture-btn"); if (b) toggleItem(b, ".fixture"); });
function pointHover(listSel, itemSel){
  let last = null;
  $(listSel).addEventListener("pointerover", e => { const c = e.target.closest(itemSel); if (c && c !== last && robot && e.pointerType === "mouse"){ last = c; robot.pointAt(c); } });
  $(listSel).addEventListener("pointerleave", () => { last = null; });
}
pointHover("#timeline", ".tl");
$("#bins").addEventListener("click", e => {
  const b = e.target.closest(".bin"); if (!b) return;
  const on = b.getAttribute("aria-pressed") !== "true";
  $$(".bin").forEach(x => x.setAttribute("aria-pressed","false"));
  b.setAttribute("aria-pressed", String(on));
  if (robot) on ? robot.pointAt(b) : robot.clearPoint();
});
pointHover("#controls", ".ctl");
$("#controls").addEventListener("focusin", e => { const c = e.target.closest(".ctl"); if (c && robot) robot.pointAt(c); });
function collapseAll(){
  $$("[aria-expanded='true']").forEach(b => { b.setAttribute("aria-expanded","false"); const p = document.getElementById(b.getAttribute("aria-controls")); if (p) p.hidden = true; });
  $$(".fixture.open").forEach(x => x.classList.remove("open"));
  $$(".bin").forEach(x => x.setAttribute("aria-pressed","false"));
  if (robot) robot.clearPoint();
}

/* Tour <-> Quick view */
const quickEl = $("#quick");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const clipObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => entries.forEach(en => {
  const v = en.target;
  if (en.isIntersecting && view === "quick" && !reduceMotion.matches) v.play().catch(() => { v.controls = true; });
  else v.pause();
}), {root: quickEl, threshold: .4}) : null;
$$("video[data-autoplay]", quickEl).forEach(v => { if (clipObserver && !reduceMotion.matches) clipObserver.observe(v); else v.controls = true; });

let grabber = null;
function setView(v, opts = {}){
  if (v === view) return;
  // A click: the robot reaches in and drags the slider, then the view changes.
  if (opts.animate && grabber && !reduceMotion.matches && !document.documentElement.classList.contains("motion-off")){
    grabber.run(v === "quick", () => applyView(v, opts));
    return;
  }
  applyView(v, opts);
}
function applyView(v, {push=true} = {}){
  if (v === view) return;
  if (busy && v === "quick") { queued = null; }
  view = v;
  const quick = v === "quick";
  document.documentElement.classList.toggle("quick-on", quick);
  quickEl.hidden = !quick;
  $("#panels").inert = quick; $(".railnav").inert = quick;
  $$(".viewswitch [data-view]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
  if (robot) robot.setPaused(quick);
  if (!quick) loadRobot();
  try { localStorage.setItem("view", v); } catch(e){}
  if (quick){
    collapseAll();
    $$("video", $("#panels")).forEach(x => x.pause());
    if (push) history.pushState(null, "", "#quick");
    quickEl.scrollTop = 0;
    $("#q-name").focus({preventScroll:true});
    announceEl.textContent = "Quick view";
  } else {
    $$("video", quickEl).forEach(x => x.pause());
    if (push) history.pushState(null, "", "#"+STATIONS[current].id);
    showPanel(current, true);
    ["#stage","#panels",".railnav"].forEach(sel => { const el = $(sel); el.classList.remove("view-in"); void el.offsetWidth; el.classList.add("view-in"); });
    requestAnimationFrame(() => { measureRail(); placeCarriage(current); });
    announceEl.textContent = "Robot tour, now at " + STATIONS[current].label;
  }
}

/* ============ Initial state ============ */
setNav(current);
showPanel(current, false);
setStatus("Now at " + STATIONS[current].label);
requestAnimationFrame(() => { measureRail(); placeCarriage(current); });
{
  let saved = null; try { saved = localStorage.getItem("view"); } catch(e){}
  // Quick view is the default; a saved "tour" choice or a link to a section opens the robot tour.
  if (location.hash === "#quick" || (!location.hash && saved !== "tour")) applyView("quick", {push:false});
  else loadRobot();
  if (window.makeGrabber) grabber = makeGrabber($(".viewswitch"), $(".vs-thumb"));
}
window.addEventListener("resize", () => { measureRail(); placeCarriage(robot ? robot.railPos() : current); });


/* Interface the robot module uses to read and drive the page */
const App = {
  get current(){ return current; }, get busy(){ return busy; }, get travelOn(){ return travelOn; },
  sections, STATIONS, $, setStatus, showPanel, hidePanel, resetPlate, placeCarriage
};

/* ============ 3D robot (lazy loaded, optional) ============ */
function hasWebGL(){
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); }
  catch(e){ return false; }
}
function fallback(){ document.documentElement.classList.add("no-3d"); }

/* Three.js (~600 KB) loads only once someone opens the tour, so Quick view stays light. */
function loadRobot(){
  if (loadRobot.started) return;
  loadRobot.started = true;
  if (!hasWebGL()) { fallback(); return; }
  const sc = document.createElement("script");
  sc.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  sc.async = true;
  sc.onload = () => {
    const ready = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r=>setTimeout(r,1500))]) : Promise.resolve();
    ready.then(() => {
      try { robot = buildRobot(window.THREE, App); document.documentElement.classList.add("robot-on"); robot.setPaused(view === "quick"); }
      catch(err){ console.error(err); fallback(); }
    });
  };
  sc.onerror = fallback;
  document.head.appendChild(sc);
}
})();
