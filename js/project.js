/* project.js: one page per featured project (project.html?p=<slug>), in a research-page layout.
   Content comes from PROJECTS in content.js. */
(() => {
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const root = document.getElementById("pp");
const pages = PROJECTS.filter(p => p.slug);
const slug = new URLSearchParams(location.search).get("p");
const i = pages.findIndex(p => p.slug === slug);

if (i < 0){
  document.title = "Project not found | " + PROFILE.name;
  root.innerHTML = `<div class="pp-wrap"><h1 class="pp-title">Project not found</h1>
    <p class="pp-sub">That link doesn't match a project page. Every project is listed in Quick view.</p>
    <p class="q-actions"><a class="q-page" href="index.html#projects">See all projects →</a></p></div>`;
  return;
}

const p = pages[i], m = p.media || (p.cover ? {type: "img", src: p.cover.src, alt: p.cover.alt} : null);
const prev = pages[(i - 1 + pages.length) % pages.length], next = pages[(i + 1) % pages.length];
document.title = `${p.name} | ${PROFILE.name}`;
const desc = document.querySelector('meta[name="description"]');
if (desc) desc.setAttribute("content", `${p.summary}. ${p.result || ""}`.trim());

const media = m && m.type === "video"
  ? `<video src="${esc(m.src)}"${m.poster ? ` poster="${esc(m.poster)}"` : ""} controls muted playsinline preload="${m.loop ? "metadata" : "none"}"${m.loop ? " loop" : ""}></video>`
  : m ? `<img src="${esc(m.src)}" alt="${esc(m.alt||"")}">`
  : `<div class="pp-art">${window.projectArt ? projectArt(p) : ""}</div>`;

root.innerHTML = `<article class="pp-wrap">
  <p class="sec-id">Project ${String(i+1).padStart(2,"0")} / ${String(pages.length).padStart(2,"0")} · ${esc(CATS[p.cat])}</p>
  <h1 class="pp-title" tabindex="-1">${esc(p.name)}</h1>
  <p class="pp-sub">${esc(p.summary)}</p>
  ${(p.links||[]).length ? `<p class="q-actions pp-links">${p.links.map(l=>`<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</p>` : ""}
  <figure class="pp-media">${media}${m && m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ""}</figure>
  ${(p.gallery||[]).length ? `<div class="pp-gallery">${p.gallery.filter(g => g.src !== (m && m.src)).map(g => `<figure><img src="${esc(g.src)}" alt="${esc(g.caption)}" loading="lazy"><figcaption>${esc(g.caption)}</figcaption></figure>`).join("")}</div>` : ""}
  <div class="pp-tldr"><span>Result</span><p>${esc(p.result || p.highlight || p.summary)}</p></div>
  ${p.status ? `<p class="pp-status"><b>Status.</b> ${esc(p.status)}</p>` : ""}
  <section class="pp-sec"><h2>What it is</h2><p>${esc(p.about)}</p></section>
  ${(p.bullets||[]).length ? `<section class="pp-sec"><h2>Highlights</h2><ul class="bul">${p.bullets.map(b=>`<li>${esc(b)}</li>`).join("")}</ul></section>` : ""}
  ${p.role ? `<section class="pp-sec"><h2>What I built</h2><p>${esc(p.role)}</p></section>` : ""}
  ${p.highlight ? `<section class="pp-sec"><h2>Outcome</h2><p>${esc(p.highlight)}</p></section>` : ""}
  <section class="pp-sec"><h2>Built with</h2><ul class="tags">${p.tech.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></section>
  <nav class="pp-nav" aria-label="More projects">
    <a href="project.html?p=${esc(prev.slug)}"><small>← Previous</small>${esc(prev.name)}</a>
    <a href="project.html?p=${esc(next.slug)}"><small>Next →</small>${esc(next.name)}</a>
  </nav>
  <p class="pp-back"><a href="index.html#projects">All projects</a> · <a href="index.html#contact">Contact</a> · <a href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a></p>
</article>`;
root.querySelectorAll(".pp-wrap > *").forEach((el, k) => el.style.setProperty("--i", Math.min(k, 8)));
if (window.attachScrollbot) attachScrollbot(null);
})();
