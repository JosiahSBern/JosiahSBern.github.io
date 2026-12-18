/* scrollbot.js: a custom scrollbar held by a small robot arm.
   The arm rides a vertical rail beside the scrollbar and keeps hold of the handle's tab:
   scroll, and the hand moves the handle while the base slides along the rail to keep up.
   Two hands: ?arm=industrial (parallel jaws) or ?arm=prosthetic (curling fingers); the choice is remembered.
   makeScrollbot(scroller) — scroller is a scrolling element, or null for the page itself. */
function makeScrollbot(scroller){
  const NS = "http://www.w3.org/2000/svg";
  const doc = document.documentElement;
  const win = !scroller;
  const box = () => win ? document.scrollingElement : scroller;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  let style = new URLSearchParams(location.search).get("arm");
  try {
    if (style === "industrial" || style === "prosthetic") localStorage.setItem("arm", style);
    else style = localStorage.getItem("arm");
  } catch(e){}
  if (style !== "prosthetic") style = "industrial";

  /* Scrollbar: track, handle, and the tab the robot holds */
  const track = document.createElement("div");
  track.className = "sb-track"; track.setAttribute("aria-hidden", "true");
  track.innerHTML = `<div class="sb-thumb"><span class="sb-tab"></span></div>`;
  const thumb = track.firstChild;
  document.body.appendChild(track);

  /* Robot */
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "scrollbot scrollbot-" + style);
  svg.setAttribute("aria-hidden", "true");
  const el = (tag, attrs, parent = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };
  const rail = el("line", {class:"sb-rail"});
  const carriage = el("rect", {class:"g-body", rx:3});
  const link1o = el("line", {class:"g-link"}), link1i = el("line", {class:"g-trim"});
  const link2o = el("line", {class:"g-link"}), link2i = el("line", {class:"g-trim"});
  const jS = el("circle", {class:"g-joint"}), jE = el("circle", {class:"g-joint"}), jW = el("circle", {class:"g-joint"});
  const tool = el("g", {});
  let fingers = [], thumbF = null, TIP;
  if (style === "industrial"){
    el("rect", {x:-10, y:-2, width:20, height:9, rx:2, class:"g-body"}, tool);
    el("rect", {x:-10, y:5, width:20, height:2, class:"g-led"}, tool);
    fingers = [-1, 1].map(s => { const f = el("rect", {y:7, width:4, height:13, rx:1, class:"g-finger"}, tool); f.dataset.s = s; return f; });
    TIP = 17;
  } else {
    el("rect", {x:-7, y:-6, width:14, height:7, rx:3, class:"g-body"}, tool);
    el("rect", {x:-7, y:-1, width:14, height:2, class:"g-led"}, tool);
    el("rect", {x:-9, y:1, width:18, height:12, rx:5, class:"g-palm"}, tool);
    fingers = [-6.6, -2.4, 1.8, 6].map(x => el("rect", {x:x - 1.6, y:11, width:3.2, height:10, rx:1.6, class:"g-finger"}, tool));
    thumbF = el("rect", {x:-11.5, y:4, width:3.4, height:8, rx:1.7, class:"g-finger"}, tool);
    TIP = 17;
  }
  document.body.appendChild(svg);

  const K = 1.2, L1 = 62, L2 = 56;
  let active = false, raf = 0, last = 0;
  let hand = null, handV = 0, base = null, baseV = 0, grip = 1, gripT = 1;
  let geo = null;   // cached sizes, refreshed on resize/scroll-height changes

  function measure(){
    const b = box(), tr = track.getBoundingClientRect();
    const view = win ? innerHeight : b.clientHeight, total = b.scrollHeight;
    const th = Math.max(44, tr.height * view / total);
    geo = { tr, view, total, th, max: Math.max(1, total - view), railX: tr.left - 92 };
    thumb.style.height = th + "px";
    const scrollable = total > view + 2;
    track.classList.toggle("off", !scrollable); svg.classList.toggle("off", !scrollable);
  }
  const thumbTop = () => (geo.tr.height - geo.th) * (box().scrollTop / geo.max);

  function draw(){
    const g = geo, tabY = g.tr.top + hand + g.th/2;
    const W = {x: g.tr.left - 9 - TIP*K, y: tabY};               // fingertips on the tab
    const S = {x: g.railX, y: g.tr.top + base + g.th/2};         // shoulder on the carriage
    const dx = W.x - S.x, dy = W.y - S.y, d = Math.min(Math.hypot(dx, dy), L1 + L2 - .5);
    const a = Math.atan2(dy, dx), cb = Math.acos(Math.max(-1, Math.min(1, (L1*L1 + d*d - L2*L2)/(2*L1*d))));
    const e1 = {x:S.x + L1*Math.cos(a + cb), y:S.y + L1*Math.sin(a + cb)}, e2 = {x:S.x + L1*Math.cos(a - cb), y:S.y + L1*Math.sin(a - cb)};
    const E = e1.x < e2.x ? e1 : e2;                             // elbow bulges away from the edge
    // if the tab is briefly out of reach, the wrist stops at full reach while the carriage catches up
    const Wd = d < Math.hypot(dx, dy) ? {x:S.x + d*Math.cos(a), y:S.y + d*Math.sin(a)} : W;
    const set = (n, p, q) => { n.setAttribute("x1", p.x); n.setAttribute("y1", p.y); n.setAttribute("x2", q.x); n.setAttribute("y2", q.y); };
    set(rail, {x:g.railX, y:g.tr.top}, {x:g.railX, y:g.tr.bottom});
    carriage.setAttribute("x", S.x - 11); carriage.setAttribute("y", S.y - 17); carriage.setAttribute("width", 22); carriage.setAttribute("height", 34);
    set(link1o, S, E); set(link1i, S, E); set(link2o, E, Wd); set(link2i, E, Wd);
    link1o.setAttribute("stroke-width", 14); link2o.setAttribute("stroke-width", 11);
    [[jS, S, 9], [jE, E, 7], [jW, Wd, 6]].forEach(([n, p, r]) => { n.setAttribute("cx", p.x); n.setAttribute("cy", p.y); n.setAttribute("r", r); });
    tool.setAttribute("transform", `translate(${Wd.x} ${Wd.y}) rotate(-90) scale(${K})`);   // hand points right, at the tab
    if (style === "industrial"){
      const half = 7.5 - 4.6*grip;
      fingers.forEach(f => f.setAttribute("x", f.dataset.s * half - 2));
    } else {
      fingers.forEach((f, i) => { const x = +f.getAttribute("x") + 1.6; f.setAttribute("transform", `rotate(${(i < 2 ? -1 : 1) * 38 * grip} ${x} 11)`); });
      thumbF.setAttribute("transform", `rotate(${-70*grip} -9.8 5)`);
    }
    thumb.style.transform = `translateY(${hand}px)`;
  }

  function tick(now){
    raf = 0;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const target = thumbTop();
    if (hand === null || reduce.matches){ hand = target; base = target; handV = baseV = 0; }
    else {
      // the hand follows the scroll quickly; the carriage trails behind on its rail
      const spring = (x, v, k) => { const a = k*(target - x) - 2*Math.sqrt(k)*v; v += a*dt; return [x + v*dt, v]; };
      [hand, handV] = spring(hand, handV, 900);
      [base, baseV] = spring(base, baseV, 90);
      // keep the hand within the arm's reach of the carriage
      const reach = 86;
      if (hand - base > reach) base = hand - reach; if (base - hand > reach) base = hand + reach;
    }
    grip += (gripT - grip) * Math.min(1, dt*12);
    draw();
    const moving = Math.abs(target - hand) > .3 || Math.abs(target - base) > .3 || Math.abs(handV) > .3 || Math.abs(baseV) > .3 || Math.abs(gripT - grip) > .01;
    if (moving && active) raf = requestAnimationFrame(tick); else last = 0;
  }
  const kick = () => { if (active && !raf) raf = requestAnimationFrame(tick); };

  /* Dragging the handle with the mouse */
  let drag = null;
  thumb.addEventListener("pointerdown", e => {
    drag = {y: e.clientY, top: box().scrollTop}; thumb.setPointerCapture(e.pointerId); doc.classList.add("sb-dragging"); e.preventDefault();
  });
  thumb.addEventListener("pointermove", e => {
    if (!drag) return;
    box().scrollTop = drag.top + (e.clientY - drag.y) * geo.max / (geo.tr.height - geo.th);
  });
  const endDrag = () => { drag = null; doc.classList.remove("sb-dragging"); };
  thumb.addEventListener("pointerup", endDrag); thumb.addEventListener("pointercancel", endDrag);
  track.addEventListener("pointerdown", e => {
    if (e.target !== track) return;
    const y = e.clientY - geo.tr.top - geo.th/2;
    box().scrollTo({top: y / (geo.tr.height - geo.th) * geo.max, behavior: reduce.matches ? "auto" : "smooth"});
  });

  (win ? window : scroller).addEventListener("scroll", kick, {passive:true});
  window.addEventListener("resize", () => { if (active){ measure(); kick(); } });
  if ("ResizeObserver" in window) new ResizeObserver(() => { if (active){ measure(); kick(); } }).observe(win ? document.body : scroller.firstElementChild || scroller);

  function setActive(on){
    active = on;
    doc.classList.toggle("has-scrollbot", on);
    track.hidden = !on; svg.style.display = on ? "" : "none";
    if (on){ measure(); hand = null; kick(); }
  }
  return { setActive, style };
}

/* Turn the robot scrollbar on only where there's room beside the content and a mouse to scroll with. */
function attachScrollbot(scroller){
  const mq = matchMedia("(min-width:1280px) and (pointer:fine)");
  let bot = null;
  const update = () => {
    if (mq.matches && !bot) bot = makeScrollbot(scroller);
    if (bot) bot.setActive(mq.matches);
  };
  update();
  mq.addEventListener ? mq.addEventListener("change", update) : mq.addListener(update);
}
