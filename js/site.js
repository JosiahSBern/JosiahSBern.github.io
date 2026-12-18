/* site.js: shared by every page. Robot doodles in the margins, and cards that fade in as they scroll into view. */
(() => {
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Robot doodles (original line art) ---------- */
const DOODLES = {
  bot:   '<rect x="14" y="20" width="36" height="30" rx="8"/><circle cx="26" cy="34" r="4"/><circle cx="38" cy="34" r="4"/><path d="M26 44h12M32 20v-8"/><circle cx="32" cy="9" r="3"/><path d="M14 32H9M50 32h5"/>',
  arm:   '<path d="M10 54h30"/><rect x="17" y="46" width="16" height="8" rx="2"/><path d="M25 46 21 29l20-11"/><circle cx="21" cy="29" r="3.5"/><circle cx="41" cy="18" r="3"/><path d="M43 15l8-3M44 21l8 2"/>',
  chip:  '<rect x="18" y="18" width="28" height="28" rx="4"/><rect x="26" y="26" width="12" height="12" rx="2"/><path d="M24 12v6M32 12v6M40 12v6M24 46v6M32 46v6M40 46v6M12 24h6M12 32h6M12 40h6M46 24h6M46 32h6M46 40h6"/>',
  drone: '<rect x="24" y="28" width="16" height="10" rx="3"/><path d="M24 30 14 22M40 30l10-8M24 36l-10 8M40 36l10 8"/><ellipse cx="12" cy="20" rx="8" ry="2.5"/><ellipse cx="52" cy="20" rx="8" ry="2.5"/><ellipse cx="12" cy="46" rx="8" ry="2.5"/><ellipse cx="52" cy="46" rx="8" ry="2.5"/>',
  gear:  '<circle cx="32" cy="32" r="19" stroke-width="6" stroke-dasharray="5 5"/><circle cx="32" cy="32" r="14"/><circle cx="32" cy="32" r="5"/>',
  rover: '<rect x="12" y="28" width="40" height="13" rx="3"/><circle cx="20" cy="47" r="5"/><circle cx="32" cy="47" r="5"/><circle cx="44" cy="47" r="5"/><path d="M40 28V17h8"/><circle cx="50" cy="17" r="3"/>'
};
const NAMES = Object.keys(DOODLES), TINTS = ["violet", "sky", "mint", "amber", "pink"];
const svg = (name, tint, style) => `<svg class="doodle d-${tint}" style="${style}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${DOODLES[name]}</svg>`;
let n = 0;
$$("[data-doodles]").forEach(box => {
  // left gutter only: the right gutter belongs to the robot holding the scrollbar
  const a = NAMES[n % NAMES.length], b = NAMES[(n + 3) % NAMES.length];
  box.innerHTML = svg(a, TINTS[n % TINTS.length], `left:calc(50% - 610px);top:${box.dataset.doodles === "hero" ? 8 : 6}%;width:62px;--r:-8deg;--d:${n * .5}s`) +
                  svg(b, TINTS[(n + 2) % TINTS.length], `left:calc(50% - 570px);top:${box.dataset.doodles === "hero" ? 52 : 46}%;width:54px;--r:8deg;--d:${n * .5 + 1.2}s`);
  n++;
});

/* ---------- Fade-in on scroll ---------- */
function watch(){
  const els = $$(".reveal:not(.in)");
  if (!("IntersectionObserver" in window) || reduce.matches){ els.forEach(el => el.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -6% 0px"});
  els.forEach(el => io.observe(el));
}
window.watchReveals = watch;
document.addEventListener("DOMContentLoaded", watch);
})();
