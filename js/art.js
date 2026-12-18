/* art.js: drawn technical illustrations for projects that don't have a photo or video yet.
   projectArt(p) returns a 16:9 SVG string (drawing area 320x200, padded at the sides) for p.art, in the site's colors.
   They illustrate what each project does; none of them plot real results. */
function projectArt(p){
  let seed = [...(p.art || p.name)].reduce((a, c) => a + c.charCodeAt(0), 7);
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const uid = "a" + Math.floor(rnd() * 1e9).toString(36);
  const wrap = (inner, label) => `<svg class="art" viewBox="-18 0 356 200" role="img" aria-label="${label}"><defs>
      <radialGradient id="${uid}g" cx=".85" cy=".1" r=".9"><stop offset="0" stop-color="#7c3aed" stop-opacity=".32"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient>
    </defs><rect x="-18" width="356" height="200" class="art-bg"/><rect x="-18" width="356" height="200" fill="url(#${uid}g)"/>${inner}</svg>`;
  const txt = (x, y, s, cls = "a-txt", anchor = "start") => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${s}</text>`;

  const ART = {
    pickplace(){
      return `<rect x="16" y="16" width="288" height="168" rx="8" class="a-soft"/>
        ${txt(28, 36, '"put the cube on the ring"', "a-txt a-hi")}
        <polygon points="196,86 152,176 244,176" class="a-cone"/>
        <path d="M196 86 152 176M196 86l48 90" class="a-dash"/>
        <circle cx="70" cy="152" r="15" class="a-fill"/><path d="M70 152 122 98 192 82" class="a-arm"/>
        <circle cx="122" cy="98" r="6" class="a-joint"/><circle cx="70" cy="152" r="6" class="a-joint"/>
        <rect x="190" y="76" width="12" height="14" rx="2" class="a-joint"/>
        <rect x="188" y="134" width="18" height="18" rx="2" class="a-solid"/>
        <rect x="182" y="128" width="30" height="30" rx="3" class="a-box"/>${txt(214, 126, "cube", "a-tag")}
        <circle cx="262" cy="62" r="13" class="a-ring"/><circle cx="262" cy="62" r="5" class="a-ring"/>
        <rect x="244" y="138" width="44" height="30" rx="3" class="a-soft"/>${txt(266, 158, "box", "a-tag", "middle")}
        <rect x="282" y="90" width="18" height="34" class="a-soft"/>${txt(276, 112, "shelf", "a-tag", "end")}
        <path d="M197 131C214 96 236 74 256 66" class="a-path"/><circle cx="256" cy="66" r="3" class="a-dot"/>`;
    },
    tutor(){
      const wave = Array.from({length: 46}, (_, i) => `${150 + i*3.4},${156 + Math.sin(i*.7) * (6 + rnd()*10)}`).join(" ");
      return `<path d="M80 42V26" class="a-line"/><circle cx="80" cy="22" r="5" class="a-dot"/>
        <rect x="36" y="42" width="88" height="74" rx="18" class="a-fill"/>
        <circle cx="62" cy="76" r="9" class="a-joint"/><circle cx="98" cy="76" r="9" class="a-joint"/>
        <path d="M64 98q16 12 32 0" class="a-line"/>
        <rect x="46" y="124" width="68" height="44" rx="10" class="a-soft"/><circle cx="80" cy="146" r="6" class="a-dot"/>
        ${[["M-7 4q7 7 14 0", 186], ["M-7 5h14", 236], ["M-7 8q7-7 14 0", 286]].map(([d, x], i) =>
          `<g transform="translate(${x} 70)"><circle r="18" class="${i === 0 ? "a-ring" : "a-soft"}"/><circle cx="-6" cy="-5" r="2" class="a-dot"/><circle cx="6" cy="-5" r="2" class="a-dot"/><path d="${d}" class="a-line"/></g>`).join("")}
        ${txt(186, 112, "emotion", "a-tag", "middle")}${txt(236, 112, "speech", "a-tag", "middle")}${txt(286, 112, "gesture", "a-tag", "middle")}
        <polyline points="${wave}" class="a-line"/>${txt(150, 186, "adapts how it teaches", "a-txt")}`;
    },
    catch(){
      const y = x => .00764 * (x - 150) ** 2 + 40;
      const seen = Array.from({length: 8}, (_, i) => { const x = 30 + i*15; return `<circle cx="${x}" cy="${(y(x) + (rnd() - .5) * 7).toFixed(1)}" r="3.2" class="a-dot"/>`; }).join("");
      const pred = Array.from({length: 24}, (_, i) => { const x = 135 + i*5; return `${x},${y(x).toFixed(1)}`; }).join(" ");
      return `<path d="M20 176H300" class="a-soft"/>${seen}
        <polyline points="${pred}" class="a-path"/>
        <circle cx="252" cy="${y(252).toFixed(1)}" r="12" class="a-ring"/><path d="M252 ${y(252) - 20}v40M232 ${y(252)}h40" class="a-dash"/>
        <g transform="translate(262 ${y(252) + 6}) rotate(-20)"><rect x="0" y="0" width="22" height="26" rx="6" class="a-fill"/>${[0,1,2,3].map(k => `<rect x="${1 + k*5.4}" y="-14" width="4" height="15" rx="2" class="a-fill"/>`).join("")}</g>
        ${txt(30, 30, "measured", "a-tag")}${txt(160, 30, "Kalman prediction", "a-tag a-hi")}${txt(252, 194, "intercept", "a-tag", "middle")}`;
    },
    lego(){
      const brick = (x, y, w, cls) => `<rect x="${x}" y="${y}" width="${w}" height="20" rx="2" class="${cls}"/>` +
        Array.from({length: Math.round(w / 20)}, (_, k) => `<rect x="${x + 5 + k*20}" y="${y - 5}" width="10" height="5" rx="1" class="${cls}"/>`).join("");
      return `<path d="M30 178H290" class="a-soft"/>
        ${brick(90, 158, 80, "a-fill")}${brick(170, 158, 60, "a-soft")}${brick(110, 133, 80, "a-soft")}${brick(130, 108, 40, "a-fill")}
        <path d="M232 20v52" class="a-arm"/><rect x="214" y="70" width="36" height="10" rx="2" class="a-joint"/>
        <path d="M218 80v18M246 80v18" class="a-line"/>${brick(220, 100, 20, "a-solid")}
        <path d="M230 124C222 132 196 128 186 112" class="a-path"/><circle cx="186" cy="112" r="3" class="a-dot"/>
        ${txt(28, 36, "UR5 · Isaac Lab", "a-tag a-hi")}`;
    },
    warehouse(){
      let shelves = "";
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) shelves += `<rect x="${34 + c*54}" y="${36 + r*52}" width="34" height="20" rx="2" class="a-soft"/>`;
      const routes = [["M24 70H120V130H230", "a-path"], ["M296 120H180V66H130", "a-path2"], ["M60 176V122H250V70", "a-path3"]];
      return `${shelves}${routes.map(([d, c]) => `<path d="${d}" class="${c}"/>`).join("")}
        <circle cx="24" cy="70" r="6" class="a-dot"/><circle cx="296" cy="120" r="6" class="a-dot2"/><circle cx="60" cy="176" r="6" class="a-dot3"/>
        <rect x="270" y="160" width="36" height="24" rx="4" class="a-fill"/>${txt(288, 176, "dock", "a-tag", "middle")}
        ${txt(20, 22, "dispatcher: 3 robots · no collisions", "a-tag a-hi")}`;
    },
    pbr(){
      const sphere = (cx, a, b, label) => `<defs><radialGradient id="${uid}${label}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>
        <circle cx="${cx}" cy="88" r="34" fill="url(#${uid}${label})"/>${txt(cx, 146, label, "a-tag", "middle")}`;
      return `${sphere(66, "#c4b5fd", "#2a2140", "rough")}${sphere(150, "#ffffff", "#3b2a6b", "glossy")}${sphere(234, "#f5d0fe", "#4c1d95", "metal")}
        ${["albedo", "normal", "roughness", "metallic"].map((l, i) => `<rect x="${44 + i*62}" y="162" width="22" height="22" rx="3" class="${i % 2 ? "a-soft" : "a-fill"}"/>${txt(70 + i*62, 178, l, "a-tag")}`).join("")}`;
    },
    cuda(){
      let cells = "";
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++){
        const hot = r >= 2 && r < 4 && c >= 4 && c < 6;
        cells += `<rect x="${118 + c*16}" y="${44 + r*16}" width="14" height="14" rx="2" class="${hot ? "a-solid" : "a-soft"}"/>`;
      }
      const bars = Array.from({length: 7}, () => .15 + rnd()).map((v, i, arr) => { const h = 70 * Math.exp(v*2) / arr.reduce((s, u) => s + Math.exp(u*2), 0) * 3.2; return `<rect x="${262 + i*6}" y="${172 - h}" width="4" height="${h}" class="a-fill"/>`; }).join("");
      return `<rect x="34" y="76" width="64" height="32" rx="3" class="a-soft"/>${txt(66, 96, "A rows", "a-tag", "middle")}
        <rect x="150" y="12" width="32" height="26" rx="3" class="a-soft"/>${txt(166, 29, "B", "a-tag", "middle")}
        ${cells}<path d="M98 92h16M166 38v4" class="a-dash"/>
        ${txt(182, 190, "shared-memory tile", "a-tag a-hi", "middle")}${bars}<path d="M258 172h50" class="a-soft"/>${txt(283, 190, "softmax", "a-tag", "middle")}`;
    },
    cartpole(){
      return `<path d="M30 150H290" class="a-soft"/><path d="M30 156h260" class="a-dash"/>
        <rect x="124" y="126" width="72" height="24" rx="4" class="a-fill"/><circle cx="138" cy="152" r="6" class="a-joint"/><circle cx="182" cy="152" r="6" class="a-joint"/>
        <path d="M160 126 196 44" class="a-arm"/><circle cx="196" cy="44" r="5" class="a-dot"/>
        <path d="M160 92a34 34 0 0 1 14 3" class="a-line"/>${txt(180, 90, "θ", "a-txt a-hi")}
        <path d="M84 138h34" class="a-line"/><path d="M112 133l7 5-7 5" class="a-line"/>${txt(84, 128, "force", "a-tag")}
        ${["REINFORCE", "PPO", "DQN"].map((l, i) => `<rect x="${32 + i*92}" y="172" width="84" height="20" rx="10" class="a-soft"/>${txt(74 + i*92, 186, l, "a-tag", "middle")}`).join("")}`;
    },
    rag(){
      const pts = Array.from({length: 26}, () => [124 + rnd()*62, 60 + rnd()*80]);
      return `${[0, 1, 2].map(k => `<rect x="${24 + k*6}" y="${60 + k*8}" width="56" height="70" rx="4" class="${k === 2 ? "a-fill" : "a-soft"}"/>`).join("")}
        <path d="M44 100h28M44 110h22M44 120h28" class="a-line"/>${txt(52, 160, "course notes", "a-tag", "middle")}
        <path d="M96 100h20" class="a-dash"/>
        ${pts.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i < 4 ? 4 : 2.4}" class="${i < 4 ? "a-dot" : "a-dim"}"/>`).join("")}
        ${txt(155, 160, "retrieve", "a-tag", "middle")}<path d="M192 100h18" class="a-dash"/>
        <rect x="214" y="78" width="40" height="44" rx="8" class="a-fill"/>${txt(234, 105, "LLM", "a-tag", "middle")}
        <path d="M258 100h12" class="a-dash"/><rect x="272" y="70" width="36" height="60" rx="8" class="a-soft"/>
        <path d="M280 86h20M280 96h14M280 106h20M280 116h10" class="a-line"/>${txt(290, 146, "answer", "a-tag", "middle")}`;
    },
    transit(){
      const heat = [[92, 70], [206, 120], [250, 58]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${22 - i*3}" class="a-heat"/>`).join("");
      return `${heat}<path d="M20 160C70 150 80 80 140 74S230 120 300 100" class="a-path"/>
        <path d="M30 40C90 60 150 130 210 140S280 60 300 40" class="a-path2"/><path d="M60 186C100 140 220 160 250 58" class="a-path3"/>
        ${[[50, 152], [92, 96], [140, 74], [206, 120], [260, 106], [250, 58], [176, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" class="a-joint"/>`).join("")}
        ${txt(20, 26, "route risk by neighborhood", "a-tag a-hi")}`;
    },
    ocr(){
      return `<rect x="58" y="24" width="64" height="20" rx="4" class="a-fill"/><rect x="50" y="44" width="80" height="136" rx="10" class="a-soft"/>
        <rect x="58" y="74" width="64" height="70" rx="4" class="a-fill"/>
        ${[86, 100, 114, 128].map((y, i) => `<rect x="64" y="${y}" width="${[48, 40, 52, 30][i]}" height="6" rx="2" class="a-solid"/><rect x="61" y="${y - 3}" width="${[54, 46, 58, 36][i]}" height="12" rx="2" class="a-box"/>`).join("")}
        ${txt(90, 196, "OCR", "a-tag", "middle")}<path d="M140 108h40" class="a-dash"/><path d="M174 103l7 5-7 5" class="a-line"/>
        <rect x="190" y="52" width="112" height="112" rx="14" class="a-fill"/>
        ${["uses", "side effects", "warnings"].map((l, i) => `<circle cx="206" cy="${84 + i*28}" r="3.5" class="a-dot"/>${txt(216, 88 + i*28, l, "a-txt")}`).join("")}
        ${txt(246, 186, "plain-English answer", "a-tag", "middle")}`;
    }
  };
  const draw = ART[p.art];
  return wrap(draw ? draw() : `${txt(24, 180, (p.tech || [""])[0], "a-big")}`, p.name);
}
