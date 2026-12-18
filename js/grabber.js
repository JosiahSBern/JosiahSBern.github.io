/* grabber.js: a small robot arm, mounted just under the header, that reaches up, grabs the
   Tour / Quick view slider, and drags it to the other side.
   Two styles: "industrial" (parallel-jaw gripper) and "prosthetic" (a hand whose fingers curl).
   Pick one with ?arm=industrial or ?arm=prosthetic; the choice is remembered. */
function makeGrabber(switchEl, thumbEl){
  const NS = "http://www.w3.org/2000/svg";
  const params = new URLSearchParams(location.search);
  let style = params.get("arm");
  try {
    if (style === "industrial" || style === "prosthetic") localStorage.setItem("arm", style);
    else style = localStorage.getItem("arm");
  } catch(e){}
  if (style !== "prosthetic") style = "industrial";

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "grabber grabber-" + style);
  svg.setAttribute("aria-hidden", "true");
  const el = (tag, attrs, parent = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };

  // Arm: a base, two links and three joints. Drawn as thick round-capped lines so it scales cleanly.
  const base = el("rect", {class:"g-body", rx:4});
  const link1o = el("line", {class:"g-link"}), link1i = el("line", {class:"g-trim"});
  const link2o = el("line", {class:"g-link"}), link2i = el("line", {class:"g-trim"});
  const jS = el("circle", {class:"g-joint"}), jE = el("circle", {class:"g-joint"}), jW = el("circle", {class:"g-joint"});
  const tool = el("g", {class:"g-tool"});
  let fingers = [], thumbF = null, TIP;

  if (style === "industrial"){
    el("rect", {x:-10, y:-2, width:20, height:9, rx:2, class:"g-body"}, tool);
    el("rect", {x:-10, y:5, width:20, height:2, class:"g-led"}, tool);
    fingers = [-1, 1].map(s => { const f = el("rect", {y:7, width:4, height:13, rx:1, class:"g-finger"}, tool); f.dataset.s = s; return f; });
    TIP = 20;
  } else {
    el("rect", {x:-7, y:-6, width:14, height:7, rx:3, class:"g-body"}, tool);       // socket
    el("rect", {x:-7, y:-1, width:14, height:2, class:"g-led"}, tool);              // LED band
    el("rect", {x:-9, y:1, width:18, height:12, rx:5, class:"g-palm"}, tool);        // palm
    fingers = [-6.6, -2.4, 1.8, 6].map(x => el("rect", {x:x - 1.6, y:11, width:3.2, height:10, rx:1.6, class:"g-finger"}, tool));
    thumbF = el("rect", {x:-11.5, y:4, width:3.4, height:8, rx:1.7, class:"g-finger"}, tool);
    TIP = 21;
  }
  document.body.appendChild(svg);

  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
  const lerp = (a, b, t) => a + (b - a)*t;
  let busy = false, cancel = null;

  function draw(S, W, L1, L2, g, k){
    const dx = W.x - S.x, dy = W.y - S.y, d = Math.min(Math.hypot(dx, dy), L1 + L2 - .01);
    const a = Math.atan2(dy, dx), b = Math.acos(Math.max(-1, Math.min(1, (L1*L1 + d*d - L2*L2)/(2*L1*d))));
    // of the two elbow solutions, keep the one nearer the right edge so the arm stays out of the way
    const e1 = {x:S.x + L1*Math.cos(a + b), y:S.y + L1*Math.sin(a + b)}, e2 = {x:S.x + L1*Math.cos(a - b), y:S.y + L1*Math.sin(a - b)};
    const E = e1.x > e2.x ? e1 : e2;
    const set = (n, p, q) => { n.setAttribute("x1", p.x); n.setAttribute("y1", p.y); n.setAttribute("x2", q.x); n.setAttribute("y2", q.y); };
    set(link1o, S, E); set(link1i, S, E); set(link2o, E, W); set(link2i, E, W);
    link1o.setAttribute("stroke-width", 15*k); link2o.setAttribute("stroke-width", 11*k);
    base.setAttribute("x", S.x - 16*k); base.setAttribute("y", S.y + 4*k); base.setAttribute("width", 32*k); base.setAttribute("height", 12*k);
    [[jS, S, 9], [jE, E, 7.5], [jW, W, 6]].forEach(([n, p, r]) => { n.setAttribute("cx", p.x); n.setAttribute("cy", p.y); n.setAttribute("r", r*k); });
    tool.setAttribute("transform", `translate(${W.x} ${W.y}) scale(${k} ${-k})`);   // gripper points up at the slider
    if (style === "industrial"){
      const half = lerp(7.5, 3.2, g);
      fingers.forEach(f => f.setAttribute("x", f.dataset.s * half - 2));
    } else {
      fingers.forEach((f, i) => { const x = +f.getAttribute("x") + 1.6; f.setAttribute("transform", `rotate(${(i < 2 ? -1 : 1) * 38 * g} ${x} 11)`); });
      thumbF.setAttribute("transform", `rotate(${-70*g} -9.8 5)`);
    }
  }

  /* Drag the thumb from one half of the switch to the other. onArrive runs when it lands. */
  function run(toQuick, onArrive){
    if (busy && cancel) cancel();
    const r = switchEl.getBoundingClientRect();
    const tw = (r.width - 6)/2;                        // thumb width
    const k = Math.max(.9, Math.min(1.5, r.height/26));
    const fromX = r.left + 3 + tw/2 + (toQuick ? 0 : tw), toX = r.left + 3 + tw/2 + (toQuick ? tw : 0);
    const S = {x: Math.min(innerWidth - 24*k, r.right + 34*k), y: r.bottom + 92*k};   // base sits just below the switch
    const grabY = r.bottom - 7 + TIP*k;                 // wrist height that puts the fingertips on the thumb's lower edge
    const far = Math.max(Math.hypot(S.x - fromX, S.y - grabY), Math.hypot(S.x - toX, S.y - grabY));
    const L1 = far*.62, L2 = far*.62;
    const park = {x: S.x - .25*L1, y: S.y - .55*L1};           // folded rest pose next to the base
    const lift = -24*k;                                        // approach from below
    const keys = [   // [ms, wrist target, grip 0..1]
      [0,   park,                          0],
      [190, {x:fromX, y:grabY - lift},     0],
      [270, {x:fromX, y:grabY},            0],
      [340, {x:fromX, y:grabY},            1],
      [610, {x:toX,   y:grabY},            1],
      [670, {x:toX,   y:grabY},            0],
      [760, {x:toX,   y:grabY - lift},     0],
      [960, park,                          0]
    ];
    const startOff = toQuick ? 0 : tw;
    busy = true; svg.classList.add("on");
    thumbEl.style.transition = "none";
    let arrived = false, raf = 0;
    const t0 = performance.now();
    const finish = () => {
      cancelAnimationFrame(raf); busy = false; cancel = null; svg.classList.remove("on");
      if (!arrived){ arrived = true; onArrive(); }
      thumbEl.style.transform = ""; requestAnimationFrame(() => { thumbEl.style.transition = ""; });
    };
    cancel = finish;
    (function frame(now){
      const t = now - t0;
      let i = 0; while (i < keys.length - 2 && t > keys[i+1][0]) i++;
      const [ta, pa, ga] = keys[i], [tb, pb, gb] = keys[i+1];
      const s = ease(Math.max(0, Math.min(1, (t - ta)/(tb - ta))));
      const W = {x: lerp(pa.x, pb.x, s), y: lerp(pa.y, pb.y, s)};
      draw(S, W, L1, L2, lerp(ga, gb, s), k);
      if (t >= 340 && t <= 610) thumbEl.style.transform = `translateX(${startOff + (W.x - fromX)}px)`;
      if (t > 610 && !arrived){ arrived = true; thumbEl.style.transform = `translateX(${toQuick ? tw : 0}px)`; onArrive(); }
      if (t < keys[keys.length - 1][0]) raf = requestAnimationFrame(frame); else finish();
    })(t0);
  }
  return { run, get busy(){ return busy; }, style };
}
