/* site.js: shared by every page. Robot doodles in the margins, and cards that fade in as they scroll into view. */
(() => {
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Robot doodles (original line art) ---------- */
const DOODLES = {
  dog:     '<rect x="10" y="20" width="36" height="12" rx="5"/><rect x="45" y="11" width="14" height="10" rx="3"/><path d="M45 20l-3 3"/><circle cx="55" cy="16" r="1.6"/><path d="M10 24 5 19"/><path d="M15 32l-5 10 4 10M22 32l4 10-4 10M36 32l-4 10 4 10M43 32l4 10-4 10"/><circle cx="10" cy="42" r="1.8"/><circle cx="26" cy="42" r="1.8"/><circle cx="32" cy="42" r="1.8"/><circle cx="47" cy="42" r="1.8"/><path d="M11 52h5M19 52h5M33 52h5M40 52h5"/>',
  boxer:   '<rect x="25" y="5" width="14" height="11" rx="3"/><path d="M28 10h2M34 10h2"/><rect x="23" y="18" width="18" height="17" rx="3"/><path d="M23 22 15 17M41 22h9"/><circle cx="12" cy="14" r="5.5"/><circle cx="55" cy="22" r="5.5"/><path d="M28 35l-4 15M36 35l4 15M21 50h7M37 50h7"/><path d="M59 14l3-3M60 22h3M59 30l3 3"/>',
  humanoid:'<circle cx="32" cy="10" r="6"/><path d="M27 10h10"/><rect x="24" y="18" width="16" height="18" rx="4"/><circle cx="32" cy="26" r="2.5"/><path d="M24 21l-7 12M40 21l7 12M28 36l-3 18M36 36l3 18M22 54h7M35 54h7"/>',
  hexapod: '<ellipse cx="32" cy="32" rx="12" ry="8"/><circle cx="32" cy="22" r="4"/><path d="M22 28 12 20 8 30M21 33 10 33 7 42M23 38l-8 8 2 9M42 28l10-8 4 10M43 33h11l3 9M41 38l8 8-2 9"/>',
  hand:    '<path d="M20 58V34l-6-8M20 34h24v24"/><rect x="20" y="40" width="24" height="18" rx="3"/><path d="M24 34V14M31 34V10M38 34V12M44 34V18"/><path d="M24 22h0M31 20h0M38 21h0M44 25h0"/><circle cx="24" cy="23" r="1.6"/><circle cx="31" cy="21" r="1.6"/><circle cx="38" cy="22" r="1.6"/><circle cx="44" cy="26" r="1.6"/>',
  mars:    '<rect x="16" y="26" width="30" height="10" rx="2"/><rect x="10" y="17" width="34" height="6" rx="1"/><path d="M19 17v6M27 17v6M35 17v6M44 26V8"/><rect x="40" y="4" width="10" height="6" rx="2"/><path d="M18 36l-6 8M30 36v8M44 36l6 8M12 44h38"/><circle cx="12" cy="48" r="4"/><circle cx="31" cy="48" r="4"/><circle cx="50" cy="48" r="4"/>',
  sentry:  '<rect x="12" y="32" width="40" height="12" rx="3"/><rect x="8" y="42" width="12" height="10" rx="2"/><rect x="44" y="42" width="12" height="10" rx="2"/><path d="M10 50l8-6M46 50l8-6"/><rect x="24" y="22" width="16" height="10" rx="3"/><path d="M40 26h16"/><rect x="28" y="14" width="8" height="8" rx="4"/><path d="M26 18a8 8 0 0 1 12 0"/>',
  lidar:   '<rect x="24" y="36" width="16" height="14" rx="3"/><ellipse cx="32" cy="36" rx="8" ry="3"/><path d="M14 30a20 20 0 0 1 36 0M8 24a28 28 0 0 1 48 0"/><circle cx="12" cy="16" r="1.6"/><circle cx="22" cy="10" r="1.6"/><circle cx="44" cy="11" r="1.6"/><circle cx="54" cy="17" r="1.6"/>',
  sprout:  '<path d="M32 54V30M32 38c-10 0-14-6-14-14 9 0 14 5 14 14M32 32c0-9 5-15 15-15 0 9-6 15-15 15"/><path d="M14 54h36"/><path d="M50 6c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12"/>',
  gpu:     '<rect x="6" y="18" width="52" height="26" rx="3"/><circle cx="22" cy="31" r="8"/><circle cx="42" cy="31" r="8"/><path d="M22 23v16M14 31h16M42 23v16M34 31h16"/><path d="M12 44v6M18 44v6M24 44v6M30 44v6M36 44v6"/>',
  bot:     '<rect x="14" y="20" width="36" height="30" rx="8"/><circle cx="26" cy="34" r="4"/><circle cx="38" cy="34" r="4"/><path d="M26 44h12M32 20v-8"/><circle cx="32" cy="9" r="3"/><path d="M14 32H9M50 32h5"/>',
  arm:     '<path d="M10 54h30"/><rect x="17" y="46" width="16" height="8" rx="2"/><path d="M25 46 21 29l20-11"/><circle cx="21" cy="29" r="3.5"/><circle cx="41" cy="18" r="3"/><path d="M43 15l8-3M44 21l8 2"/>',
  chip:    '<rect x="18" y="18" width="28" height="28" rx="4"/><rect x="26" y="26" width="12" height="12" rx="2"/><path d="M24 12v6M32 12v6M40 12v6M24 46v6M32 46v6M40 46v6M12 24h6M12 32h6M12 40h6M46 24h6M46 32h6M46 40h6"/>',
  drone:   '<rect x="24" y="28" width="16" height="10" rx="3"/><path d="M24 30 14 22M40 30l10-8M24 36l-10 8M40 36l10 8"/><ellipse cx="12" cy="20" rx="8" ry="2.5"/><ellipse cx="52" cy="20" rx="8" ry="2.5"/><ellipse cx="12" cy="46" rx="8" ry="2.5"/><ellipse cx="52" cy="46" rx="8" ry="2.5"/>',
  gear:    '<circle cx="32" cy="32" r="19" stroke-width="6" stroke-dasharray="5 5"/><circle cx="32" cy="32" r="14"/><circle cx="32" cy="32" r="5"/>'
};
// order: Home gets the robot dog, the boxer, and a Ramon-style competition robot first
const ORDER = ["dog", "boxer", "sentry", "humanoid", "sprout", "lidar", "mars", "arm", "hexapod", "drone", "hand", "gpu", "chip", "bot", "gear"];
const TINTS = ["violet", "sky", "mint", "amber", "pink"];
const svg = (name, tint, style) => `<svg class="doodle d-${tint}" style="${style}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${DOODLES[name]}</svg>`;
let n = 0;
$$("[data-doodles]").forEach(box => {
  // left gutter only: the right gutter belongs to the robot holding the scrollbar
  const spots = [[-610, 5, 64, -8], [-575, 38, 58, 7], [-615, 70, 60, -5]];
  box.innerHTML = spots.map(([dx, top, size, r], k) => {
    const i = n * 3 + k;
    return svg(ORDER[i % ORDER.length], TINTS[i % TINTS.length], `left:calc(50% + ${dx}px);top:${top}%;width:${size}px;--r:${r}deg;--d:${(i * .45).toFixed(2)}s`);
  }).join("");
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
