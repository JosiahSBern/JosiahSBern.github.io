/* scrollbot.js: a custom scrollbar held by a small industrial robot arm.
   The arm rides a vertical rail beside the scrollbar and keeps hold of the handle's tab:
   scroll, and the hand moves the handle while the base slides along the rail to keep up.
   makeScrollbot(scroller) — scroller is a scrolling element, or null for the page itself. */
function makeScrollbot(scroller){
  const NS = "http://www.w3.org/2000/svg";
  const doc = document.documentElement;
  const win = !scroller;
  const box = () => win ? document.scrollingElement : scroller;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* Scrollbar: track, handle, and the tab the robot holds */
  const track = document.createElement("div");
  track.className = "sb-track"; track.setAttribute("aria-hidden", "true");
  track.innerHTML = `<div class="sb-thumb"><span class="sb-tab"></span></div>`;
  const thumb = track.firstChild;
  document.body.appendChild(track);

  /* Robot: rail, carriage, two links, three joints, and a parallel-jaw gripper */
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "scrollbot");
  svg.setAttribute("aria-hidden", "true");
  const el = (tag, attrs, parent = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };
  const rail = el("line", {class:"sb-rail"});
  const carriage = el("rect", {class:"g-body", rx:3, width:22, height:34});
  const link1o = el("line", {class:"g-link", "stroke-width":14}), link1i = el("line", {class:"g-trim"});
  const link2o = el("line", {class:"g-link", "stroke-width":11}), link2i = el("line", {class:"g-trim"});
  const jS = el("circle", {class:"g-joint", r:9}), jE = el("circle", {class:"g-joint", r:7}), jW = el("circle", {class:"g-joint", r:6});
  const tool = el("g", {});
  el("rect", {x:-10, y:-2, width:20, height:9, rx:2, class:"g-body"}, tool);
  el("rect", {x:-10, y:5, width:20, height:2, class:"g-led"}, tool);
  const fingers = [-1, 1].map(s => { const f = el("rect", {y:7, width:4, height:13, rx:1, class:"g-finger"}, tool); f.dataset.s = s; return f; });
  document.body.appendChild(svg);

  const K = 1.2, TIP = 17, L1 = 62, L2 = 56, REACH = 86;
  let active = false, raf = 0, last = 0;
  let hand = null, handV = 0, base = null, baseV = 0;
  let geo = null;   // cached sizes, refreshed on resize and when the page height changes
  let drag = null;

  function measure(){
    const b = box(), tr = track.getBoundingClientRect();
    const view = win ? innerHeight : b.clientHeight, total = b.scrollHeight;
    const th = Math.max(44, tr.height * view / total);
    geo = { tr, view, total, th, travel: Math.max(1, tr.height - th), max: Math.max(1, total - view), railX: tr.left - 92 };
    thumb.style.height = th + "px";
    const scrollable = total > view + 2;
    track.classList.toggle("off", !scrollable); svg.classList.toggle("off", !scrollable);
  }
  const clampTop = y => Math.max(0, Math.min(geo.travel, y));
  const thumbTop = () => clampTop(geo.travel * (box().scrollTop / geo.max));

  /* Critically damped smoothing that stays stable at any frame rate (a slow frame can't make it overshoot). */
  function smooth(cur, vel, target, time, dt){
    const w = 2 / time, x = w * dt, e = 1 / (1 + x + .48*x*x + .235*x*x*x);
    const change = cur - target, temp = (vel + w*change) * dt;
    return [target + (change + temp) * e, (vel - w*temp) * e];
  }

  function draw(){
    const g = geo;
    const W = {x: g.tr.left - 9 - TIP*K, y: g.tr.top + hand + g.th/2};   // fingertips on the tab
    const S = {x: g.railX, y: g.tr.top + base + g.th/2};                 // shoulder on the carriage
    const dx = W.x - S.x, dy = W.y - S.y, full = Math.hypot(dx, dy), d = Math.max(Math.abs(L1 - L2) + 1, Math.min(full, L1 + L2 - .5));
    const a = Math.atan2(dy, dx), cb = Math.acos(Math.max(-1, Math.min(1, (L1*L1 + d*d - L2*L2)/(2*L1*d))));
    const e1 = {x:S.x + L1*Math.cos(a + cb), y:S.y + L1*Math.sin(a + cb)}, e2 = {x:S.x + L1*Math.cos(a - cb), y:S.y + L1*Math.sin(a - cb)};
    const E = e1.x < e2.x ? e1 : e2;                                     // elbow bulges away from the edge
    const Wd = d < full ? {x:S.x + d*Math.cos(a), y:S.y + d*Math.sin(a)} : W;
    const set = (n, p, q) => { n.setAttribute("x1", p.x); n.setAttribute("y1", p.y); n.setAttribute("x2", q.x); n.setAttribute("y2", q.y); };
    set(rail, {x:g.railX, y:g.tr.top}, {x:g.railX, y:g.tr.bottom});
    carriage.setAttribute("x", S.x - 11); carriage.setAttribute("y", S.y - 17);
    set(link1o, S, E); set(link1i, S, E); set(link2o, E, Wd); set(link2i, E, Wd);
    [[jS, S], [jE, E], [jW, Wd]].forEach(([n, p]) => { n.setAttribute("cx", p.x); n.setAttribute("cy", p.y); });
    tool.setAttribute("transform", `translate(${Wd.x} ${Wd.y}) rotate(-90) scale(${K})`);   // gripper points right, at the tab
    const half = drag ? 2.6 : 3.2;                                       // squeezes a little harder while you drag
    fingers.forEach(f => f.setAttribute("x", f.dataset.s * half - 2));
    thumb.style.transform = `translateY(${hand}px)`;
  }

  function tick(now){
    raf = 0;
    const dt = Math.min(.1, Math.max(0, (now - (last || now)) / 1000)); last = now;
    const target = thumbTop();
    const broken = ![hand, base, handV, baseV].every(Number.isFinite);
    if (hand === null || broken || reduce.matches){ hand = base = target; handV = baseV = 0; }
    else {
      // while dragging, the hand stays exactly on the handle; otherwise it eases to it
      if (drag){ hand = target; handV = 0; } else [hand, handV] = smooth(hand, handV, target, .07, dt);
      [base, baseV] = smooth(base, baseV, target, .28, dt);              // the carriage trails behind on its rail
      if (hand - base > REACH) base = hand - REACH; if (base - hand > REACH) base = hand + REACH;
    }
    draw();
    const moving = Math.abs(target - hand) > .3 || Math.abs(target - base) > .3 || Math.abs(handV) > .5 || Math.abs(baseV) > .5;
    if (moving && active) raf = requestAnimationFrame(tick); else last = 0;
  }
  const kick = () => { if (active && !raf) raf = requestAnimationFrame(tick); };

  /* Dragging the handle with the mouse */
  thumb.addEventListener("pointerdown", e => {
    measure();
    drag = {y: e.clientY, top: box().scrollTop};
    thumb.setPointerCapture(e.pointerId); doc.classList.add("sb-dragging"); e.preventDefault(); kick();
  });
  thumb.addEventListener("pointermove", e => {
    if (!drag) return;
    const top = drag.top + (e.clientY - drag.y) * geo.max / geo.travel;
    box().scrollTop = Math.max(0, Math.min(geo.max, top));
  });
  const endDrag = () => { if (!drag) return; drag = null; doc.classList.remove("sb-dragging"); kick(); };
  thumb.addEventListener("pointerup", endDrag); thumb.addEventListener("pointercancel", endDrag); thumb.addEventListener("lostpointercapture", endDrag);
  track.addEventListener("pointerdown", e => {
    if (e.target !== track) return;
    const y = e.clientY - geo.tr.top - geo.th/2;
    box().scrollTo({top: Math.max(0, Math.min(geo.max, y / geo.travel * geo.max)), behavior: reduce.matches ? "auto" : "smooth"});
  });

  (win ? window : scroller).addEventListener("scroll", kick, {passive:true});
  window.addEventListener("resize", () => { if (active){ measure(); kick(); } });
  if ("ResizeObserver" in window) new ResizeObserver(() => { if (active){ measure(); kick(); } }).observe(win ? document.body : scroller.firstElementChild || scroller);
  document.addEventListener("visibilitychange", () => { last = 0; });

  function setActive(on){
    active = on;
    doc.classList.toggle("has-scrollbot", on);
    track.hidden = !on; svg.style.display = on ? "" : "none";
    if (on){ measure(); hand = null; kick(); }
  }
  return { setActive };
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
