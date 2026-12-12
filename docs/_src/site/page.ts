import { video, flow, checker, jobs, evals, rounds, safety, install, faq, footer, plain, heading } from "./sections.ts";

export type Ctx = {
  t: any;
  vars: Record<string, string | number>;
  fill: (s: string, vars: Record<string, string | number>) => string;
  root: string;
  data: any;
  version: string;
  synced: string;
  install: string;
  spec: any;
  checkOut: string;
  textLength: number;
  alternates: { code: string; lang: string; name: string; dir: string }[];
  preloadFonts: string[];
  video: { seconds: number; width: number; height: number };
  checker: { spec: any; errors: any[]; warnings: any[]; textLength: number; linkCount: number; out: string };
  ghost: { spec: any; checkOut: string; textLength: number };
  tools: { headers: string[]; rows: { name: string; flag: string; user: string; project: string; invoke: string }[] };
  evalReplay: any;
  rounds: any[];
  changelog: { version: string; date: string };
};


const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

const ICON = {
  ears: `<svg class="i-ears" viewBox="0 0 16 16" aria-hidden="true"><path class="ear ear--l" d="M2.4 10.4 3.3 2.7l3.9 5.6z"/><path class="ear ear--r" d="M13.6 10.4 12.7 2.7 8.8 8.3z"/><path d="M1.6 14.6c0-4 2.9-6.5 6.4-6.5s6.4 2.5 6.4 6.5z"/></svg>`,
  theme: `<svg viewBox="0 0 20 20" aria-hidden="true"><path class="i-moon" d="M15.5 12.4A6 6 0 0 1 7.6 4.5a6 6 0 1 0 7.9 7.9z"/><g class="i-sun"><circle cx="10" cy="10" r="3.2"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/></g></svg>`,
  globe: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3c2 2.2 2.8 4.5 2.8 7s-.8 4.8-2.8 7c-2-2.2-2.8-4.5-2.8-7S8 5.2 10 3z"/></svg>`,
  github: `<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" stroke="none" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`,
  copy: `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="7" width="9" height="9" rx="2"/><path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7"/></svg>`,
  menu: `<svg viewBox="0 0 20 20" aria-hidden="true"><path class="i-open" d="M3.5 6h13M3.5 10h13M3.5 14h13"/><path class="i-close" d="M5 5l10 10M15 5L5 15"/></svg>`,
};

function head(c: Ctx) {
  const { t, data, root } = c;
  const url = data.site + t.dir;
  const alt = c.alternates.map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${data.site}${a.dir}">`).join("\n  ");
  if (typeof data.googleSiteVerification !== "string" || !data.googleSiteVerification) throw Error("data.json needs googleSiteVerification.");
  return `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <title>${esc(t.title)}</title>
  <meta name="description" content="${esc(t.description)}">
  <meta name="google-site-verification" content="${esc(data.googleSiteVerification)}">
  <link rel="canonical" href="${url}">
  ${alt}
  <link rel="alternate" hreflang="x-default" href="${data.site}">
  <meta name="theme-color" content="#f5f4f0" media="(prefers-color-scheme: light)" data-scheme="light">
  <meta name="theme-color" content="#0b0a10" media="(prefers-color-scheme: dark)" data-scheme="dark">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Threads API Skill">
  <meta property="og:title" content="${esc(t.title)}">
  <meta property="og:description" content="${esc(t.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:locale" content="${t.ogLocale}">
  <meta property="og:image" content="${data.site}${t.ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(plain(t.h1.join(" ")))}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${root}assets/img/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="icon" href="${root}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}assets/img/apple-touch-icon.png">
  ${c.preloadFonts.map((f) => `<link rel="preload" href="${root}${f}" as="font" type="font/woff2" crossorigin>`).join("\n  ")}
  <link rel="stylesheet" href="${root}assets/css/site.css">
  <script>(()=>{const r=document.documentElement;r.classList.replace("no-js","js");try{const s=localStorage.getItem("tas:theme");if(s==="light"||s==="dark")r.dataset.theme=s;if(localStorage.getItem("tas:motion")==="still")r.dataset.motion="still"}catch{}})()</script>
  <script type="module" src="${root}assets/js/site.js"></script>
  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "SoftwareSourceCode", name: "Threads API Skill", description: t.description, url, codeRepository: data.repo, license: `${data.repo}/blob/main/LICENSE`, programmingLanguage: data.programmingLanguage, version: c.version, inLanguage: t.lang }).replace(/</g, "\\u003c")}</script>
</head>`;
}

function header(c: Ctx) {
  const { t, root, data } = c;
  const current = c.alternates.find((a) => a.dir === t.dir)!;
  const langs = c.alternates.map((a) => `<li><a href="${root}${a.dir}" hreflang="${a.lang}" lang="${a.lang}"${a.dir === t.dir ? ' aria-current="page"' : ""}>${esc(a.name)}</a></li>`).join("");
  return `<header class="nav">
    <div class="wrap nav__in">
      <a class="brand" href="#top" aria-label="${esc(t.homeLabel)}">
        <img class="on-light" src="${root}assets/img/logo.svg" alt="" width="180" height="48" loading="lazy">
        <img class="on-dark" src="${root}assets/img/logo-dark.svg" alt="" width="180" height="48" loading="lazy">
      </a>
      <nav class="nav__menu" aria-label="${esc(t.navLabel)}">
        <ul>${t.nav.map(([href, label]: string[]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("")}</ul>
      </nav>
      <div class="nav__end">
        <div class="snd" data-snd>
          <button class="icon-btn" type="button" aria-expanded="false" aria-controls="snd-panel" data-snd-btn>${ICON.ears}<span class="sr">${esc(t.sound.label)}</span><span class="sr" data-snd-pending hidden>${esc(t.sound.pending)}</span></button>
          <div class="snd__panel" id="snd-panel" hidden>
            <div class="snd__group" role="group" aria-labelledby="snd-title">
            <p class="snd__title" id="snd-title">${esc(t.sound.title)}</p>
            <button class="snd__opt" type="button" aria-pressed="false" aria-labelledby="snd-music" data-snd-ch="music" data-src="${root}${data.audio.bgm}" data-failed="${esc(t.sound.failed)}"><span class="snd__text"><b id="snd-music">${esc(t.sound.music)}</b></span><span class="snd__switch" aria-hidden="true"></span></button>
            <button class="snd__opt" type="button" aria-pressed="false" aria-labelledby="snd-meow" aria-describedby="snd-meow-note" data-snd-ch="meow" data-src="${root}${data.audio.meow}"><span class="snd__text"><b id="snd-meow">${esc(t.sound.meow)}</b><span id="snd-meow-note">${esc(t.sound.meowNote)}</span></span><span class="snd__switch" aria-hidden="true"></span></button>
            </div>
            <div class="snd__group" role="group" aria-labelledby="motion-title">
            <p class="snd__title" id="motion-title">${esc(t.motion.title)}</p>
            <button class="snd__opt" type="button" aria-pressed="true" aria-labelledby="motion-name" aria-describedby="motion-note" data-motion-toggle data-reduced="${esc(t.motion.reduced)}"><span class="snd__text"><b id="motion-name">${esc(t.motion.name)}</b><span id="motion-note">${esc(t.motion.note)}</span></span><span class="snd__switch" aria-hidden="true"></span></button>
            </div>
          </div>
        </div>
        <button class="icon-btn" type="button" aria-pressed="false" data-theme-toggle>${ICON.theme}<span class="sr">${esc(t.themeLabel)}</span></button>
        <details class="lang">
          <summary class="icon-btn" aria-label="${esc(c.fill(t.langCurrent, { name: current.name }))}">${ICON.globe}</summary>
          <ul>${langs}</ul>
        </details>
        <a class="btn btn--ghost btn--sm" href="${data.repo}" aria-label="GitHub">${ICON.github}<span>GitHub</span></a>
        <details class="menu">
          <summary class="icon-btn" aria-label="${esc(t.menu)}">${ICON.menu}</summary>
          <nav aria-label="${esc(t.navLabel)}"><ul>${t.nav.map(([href, label]: string[]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("")}</ul></nav>
        </details>
      </div>
    </div>
  </header>`;
}

function hero(c: Ctx) {
  const { t, vars, fill } = c;
  return `<section class="hero wrap" id="top">
      <div class="hero__text">
        <p class="hero__notice"><span class="tag">v${esc(c.version)}</span><span>${esc(fill(t.notice[0], vars))}</span><span class="sep">${esc(t.notice[1])}</span></p>
        <h1 class="hero__title"><span>${heading(t.h1[0])}</span> <span class="accent">${heading(t.h1[1])}</span></h1>
        <p class="hero__lead">${esc(t.lead)}</p>
        <div class="hero__actions">
          <button class="btn btn--primary" type="button" data-magnetic data-copy="${esc(c.install)}" data-copied="${esc(t.copied)}" data-failed="${esc(t.copyFailed)}" aria-describedby="install-cmd">${ICON.copy}<span>${esc(t.install)}</span></button>
          <a class="btn btn--ghost" href="${c.data.repo}" data-magnetic>${ICON.github}<span>${esc(t.source)}</span></a>
        </div>
        <p class="hero__cmd"><code id="install-cmd">${c.install.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ")}</code></p>
        <dl class="hero__facts">${t.facts.map(([k, v]: string[]) => `<div><dt>${esc(k)}</dt><dd>${esc(fill(v, vars))}</dd></div>`).join("")}</dl>
      </div>
      ${replay(c)}
    </section>`;
}

function block(lines: { text: string; dim?: boolean; cmd?: boolean }[]) {
  return `<pre class="term" tabindex="0"><code>${lines.map((l) => l.cmd ? `<span class="term__cmd">${esc(l.text)}</span>` : l.dim ? `<span class="term__dim">${esc(l.text)}</span>` : esc(l.text)).join("\n")}</code></pre>`;
}

function replay(c: Ctx) {
  const r = c.t.replay, ex = c.data.example, v = { ...c.vars };
  const json = (o: any) => JSON.stringify(o, null, 2);
  const msg = (who: "you" | "ai", knot: number | null, body: string, attrs = "") =>
    `<li class="msg msg--${who}"${knot === null ? "" : ` data-knot="${knot}"`}${attrs}><div class="msg__rail" aria-hidden="true">${knot === null ? "" : `<span class="knot"></span><span class="knot__label">${esc(r.knots[knot])}</span>`}</div><div class="msg__body"><p class="msg__who">${esc(who === "you" ? r.you : r.ai)}${knot === null ? "" : `<span class="msg__step">${esc(r.knots[knot])}</span>`}</p>${body}</div></li>`;
  const permalink = `https://www.threads.com/@${ex.account}/post/${ex.shortcode}`;
  const sheet = (rows: [string, string][]) => `<dl class="sheet">${rows.map(([k, val]) => `<div><dt>${esc(k)}</dt><dd>${esc(val)}</dd></div>`).join("")}</dl>`;
  const branch = (key: "a" | "b", feature: [string, string], textLength: number, checkOut: string, done: string) => {
    const attrs = ` data-branch="${key}"${key === "a" ? " hidden" : ""}`;
    return [
      msg("ai", null, `<p>${inline(r.confirmIntro)}</p>${sheet([[r.rows[0], `@${ex.account}`], [r.rows[1], r.postText], [r.rows[2], "media_type = TEXT"], feature, [r.rows[4], `${textLength} / 500`]])}<p>${inline(r.confirmAsk)}</p>`, attrs),
      msg("you", 2, `<p>${inline(r.yes)}</p>`, attrs),
      msg("ai", 3, `<p>${inline(r.checkIntro)}</p>` + block([{ text: "$ python3 scripts/threads_client.py check spec.json", cmd: true }, { text: checkOut }]), attrs),
      msg("ai", 4, `<p>${inline(r.publishIntro)}</p>` + block([{ text: "$ python3 scripts/threads_client.py publish spec.json", cmd: true }, { text: `created container ${ex.containerId}`, dim: true }, { text: `published media ${ex.mediaId}`, dim: true }, { text: json({ id: ex.mediaId, permalink }) }]), attrs),
      msg("ai", 5, done, attrs),
    ];
  };
  const pick = `<p data-pick-text data-a="${esc(r.pickA)}" data-b="${esc(r.pick)}">${esc(r.pick)}</p>
              <div class="pick" role="group" aria-label="${esc(r.choose)}" data-pick hidden>
                <button class="pick__btn" type="button" data-choose="a">${inline(r.choiceA)}</button>
                <button class="pick__btn" type="button" data-choose="b">${inline(r.choiceB)}</button>
              </div>
              <button class="pick__change" type="button" data-pick-change hidden>${esc(r.change)}</button>`;
  const items = [
    msg("you", 0, `<p>${inline(c.fill(r.ask, v))}</p>`),
    msg("ai", 1, block([{ text: "$ python3 scripts/threads_client.py get me fields=id,username", cmd: true }, { text: json({ id: ex.userId, username: ex.account }) }]) + `<p>${inline(c.fill(r.account, v))}</p>`),
    msg("ai", null, `<p>${inline(r.conflict)}</p><ol class="opts"><li>${inline(r.optionA)}</li><li>${inline(r.optionB)}</li></ol><p>${inline(r.which)}</p>`),
    msg("you", null, pick, " data-pick-msg"),
    ...branch("a", [r.ghostRow, "is_ghost_post = true"], c.ghost.textLength, c.ghost.checkOut, `<p>${inline(r.doneGhost)} <code class="link">${esc(permalink)}</code></p><p>${inline(r.ghostHint)}</p>`),
    ...branch("b", [r.rows[3], `poll_attachment = ${JSON.stringify(c.spec.poll_attachment)}`], c.textLength, c.checkOut, `<p>${inline(r.done)} <code class="link">${esc(permalink)}</code></p>`),
  ];
  return `<figure class="replay" data-replay aria-labelledby="replay-cap">
        <figcaption class="replay__bar">
          <p id="replay-cap"><strong>${esc(r.label)}</strong><span>${esc(r.caption)}</span></p>
        </figcaption>
        <div class="replay__stage">
          <div class="yarn">
            <button class="yarn__pet" type="button" aria-label="${esc(c.t.sound.pet)}" data-pet data-off="${esc(c.t.sound.meowOff)}" disabled>
              <img class="on-light" src="${c.root}assets/img/mascot.svg" alt="" width="132" height="133" loading="lazy">
              <img class="on-dark" src="${c.root}assets/img/mascot-dark.svg" alt="" width="132" height="133" loading="lazy">
            </button>
            <p class="say yarn__say" role="status" data-say></p>
            <span class="yarn__ball" aria-hidden="true"></span>
            <svg class="yarn__line" preserveAspectRatio="none" aria-hidden="true"><path/></svg>
          </div>
          <div class="win">
            <div class="win__bar"><span class="win__dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(r.windowTitle)}</span></div>
            <ol class="chat">${items.join("")}</ol>
          </div>
        </div>
        <p class="replay__note">${esc(r.note)}</p>
      </figure>`;
}

function mascot(c: Ctx) {
  const m = c.t.mascot, e = c.evalReplay;
  const vars = { ...c.vars, videoSeconds: c.video.seconds, evalWith: e.withPassed, evalWithout: e.withoutPassed, evalTotal: e.total, withoutLabel: c.t.evals.without };
  return {
    lines: Object.fromEntries(Object.entries(m.lines).map(([id, line]) => [id, c.fill(line as string, vars)])),
    pet: m.pet, egg: m.egg, top: m.top, console: m.console,
    contributing: `${c.data.repo}/blob/main/.github/CONTRIBUTING.md`,
  };
}

export function notFound(data: any, pages: { t: any }[]) {
  const site = data.site;
  const first = pages[0].t;
  return `<!doctype html>
<html lang="${first.lang}" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <meta name="robots" content="noindex">
  <title>${esc(first.notFound.title)} | Threads API Skill</title>
  <link rel="icon" href="${site}assets/img/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="icon" href="${site}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${site}assets/css/site.css">
  <script>(()=>{const r=document.documentElement;r.classList.replace("no-js","js");try{const s=localStorage.getItem("tas:theme");if(s==="light"||s==="dark")r.dataset.theme=s}catch{}})()</script>
</head>
<body>
  <main class="nf wrap">
    <a class="brand" href="${site}"><img class="on-light" src="${site}assets/img/logo.svg" alt="Threads API Skill" width="180" height="48"><img class="on-dark" src="${site}assets/img/logo-dark.svg" alt="Threads API Skill" width="180" height="48" loading="lazy"></a>
    ${pages.map(({ t }) => `<section class="nf__lang" lang="${t.lang}">
      <h${t === first ? 1 : 2}>${esc(t.notFound.title)}</h${t === first ? 1 : 2}>
      <p>${esc(t.notFound.body)}</p>
      <p><a href="${site}${t.dir}" hreflang="${t.lang}">${esc(t.notFound.home)}</a></p>
    </section>`).join("\n    ")}
  </main>
</body>
</html>
`;
}

export function page(c: Ctx) {
  return `<!doctype html>
<html lang="${c.t.lang}" class="no-js">
${head(c)}
<body>
  <a class="skip" href="#main">${esc(c.t.skip)}</a>
  ${header(c)}
  <main id="main">
    ${hero(c)}
    ${video(c)}
    ${flow(c)}
    ${checker(c)}
    ${jobs(c)}
    ${evals(c)}
    ${rounds(c)}
    ${safety(c)}
    ${install(c)}
    ${faq(c)}
  </main>
  ${footer(c)}
  <div class="walker" aria-hidden="true" data-walker hidden>
    <span class="walker__cat" data-walker-cat><img class="on-light" src="${c.root}assets/img/mascot.svg" alt="" width="132" height="133" loading="lazy"><img class="on-dark" src="${c.root}assets/img/mascot-dark.svg" alt="" width="132" height="133" loading="lazy"></span>
  </div>
  <p class="sub" aria-hidden="true" data-sub><b>${esc(c.t.mascot.name)}</b><span data-sub-text></span></p>
  <script type="application/json" data-mascot>${JSON.stringify(mascot(c)).replace(/</g, "\\u003c")}</script>
  <div class="toast" role="status" aria-live="polite" data-toast></div>
</body>
</html>
`;
}
