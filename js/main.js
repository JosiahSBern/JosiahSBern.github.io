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
      : `<img src="${esc(p.media.src)}" alt="${esc(p.media.alt||"")}" loading="lazy">`}</figure>` : ""}
    <dl class="spec">
      ${[["About",p.about],["My role",p.role],["Highlight",p.highlight]].filter(([,v])=>v)
        .map(([k,v])=>`<div${k==="Highlight"?' class="hl"':""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}
      <div><dt>Built with</dt><dd><ul class="tags">${p.tech.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></dd></div>
    </dl>
    ${p.links && p.links.length ? `<p class="links">${p.links.map(l=>`<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</p>` : ""}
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
  const g = e.target.closest("[data-goto]");
  if (!g) return;
  e.preventDefault();
  goTo(+g.dataset.goto);
});
window.addEventListener("popstate", () => goTo(indexFromHash(), {push:false}));
document.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest("input,textarea,select,[contenteditable]")) return;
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

/* ============ Initial state ============ */
setNav(current);
showPanel(current, false);
setStatus("Now at " + STATIONS[current].label);
requestAnimationFrame(() => { measureRail(); placeCarriage(current); });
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

if (!hasWebGL()) { fallback(); return; }
const sc = document.createElement("script");
sc.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
sc.async = true;
sc.onload = () => {
  const ready = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r=>setTimeout(r,1500))]) : Promise.resolve();
  ready.then(() => {
    try { robot = buildRobot(window.THREE, App); document.documentElement.classList.add("robot-on"); }
    catch(err){ console.error(err); fallback(); }
  });
};
sc.onerror = fallback;
document.head.appendChild(sc);
})();
