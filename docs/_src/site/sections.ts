import type { Ctx } from "./page.ts";
import { describe, status } from "../../assets/js/checkmsg.js";

export const esc = (s: string) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const inline = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
export const plain = (s: string) => s.replace(/\|/g, "");
export const heading = (s: string) => inline(s).replace(/\|/g, "<wbr>");
const words = (s: string, lang: string) => lang.startsWith("zh") ? s.split(/(`[^`]+`)/).map((part) => part.startsWith("`") ? inline(part) : [...new Intl.Segmenter(lang, { granularity: "word" }).segment(part)].map((w, i, all) => (i && w.isWordLike && all[i - 1].isWordLike ? "<wbr>" : "") + esc(w.segment)).join("")).join("") : inline(s);

const ICON = {
  key: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/></svg>`,
  mask: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><path d="M4 20L20 4"/></svg>`,
  hand: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/><rect x="2.5" y="2.5" width="19" height="19" rx="5"/></svg>`,
  code: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/></svg>`,
  user: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.2-3.8 4.3-5.5 8-5.5s6.8 1.7 8 5.5"/></svg>`,
  embed: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M2.5 8.5h19M7 13h6M7 16h10"/></svg>`,
  copy: `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="7" width="9" height="9" rx="2"/><path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7"/></svg>`,
  pass: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>`,
  fail: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>`,
  warn: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5l6 11H2z"/><path d="M8 7v3M8 12h.01"/></svg>`,
  arrow: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`,
};

const blob = (c: Ctx, file: string) => `${c.data.repo}/blob/main/${file}`;
const term = (lines: { text: string; dim?: boolean; cmd?: boolean }[]) => `<pre class="term" tabindex="0"><code>${lines.map((l) => l.cmd ? `<span class="term__cmd">${esc(l.text)}</span>` : l.dim ? `<span class="term__dim">${esc(l.text)}</span>` : esc(l.text)).join("\n")}</code></pre>`;
const count = (n: number, suffix = "") => `<span data-count-to="${n}" data-suffix="${suffix}">${n}${suffix}</span>`;

function secHead(c: Ctx, s: any, id: string, vars: Record<string, string | number> = c.vars) {
  const knot = c.fill(s.knot, vars);
  return `<header class="sec__head">
          <div class="sec__rail" aria-hidden="true"><span class="knot"></span><span class="knot__label">${esc(knot)}</span></div>
          <p class="sec__kicker">${esc(knot)}</p>
          <h2 id="${id}-title">${heading(c.fill(s.title, vars))}</h2>
          ${s.lead ? `<p class="sec__lead">${inline(c.fill(s.lead, vars))}</p>` : ""}
        </header>`;
}

function section(c: Ctx, id: string, s: any, body: string, extra = "", vars: Record<string, string | number> = c.vars) {
  const aliases = Object.entries(c.data.anchors as Record<string, string>).filter(([, to]) => to === id).map(([from]) => `<span class="anchor" id="${from}"></span>`).join("");
  return `<section class="sec sec--${id}" id="${id}" aria-labelledby="${id}-title">${aliases}
      <div class="wrap sec__in">
        ${secHead(c, s, id, vars)}
        <div class="lane">${body}</div>${extra}
      </div>
    </section>`;
}

export function video(c: Ctx) {
  const s = c.t.video, v = c.data.video;
  const vars = { ...c.vars, videoSeconds: c.video.seconds };
  const at: number[] = v.chapters;
  if (at.length !== s.scenes.length) throw Error(`data.video.chapters has ${at.length} start times for ${s.scenes.length} scenes in video.scenes (${c.t.lang})`);
  if (at[0] !== 0 || at.some((t, i) => i > 0 && t <= at[i - 1]) || at[at.length - 1] >= c.video.seconds) throw Error(`data.video.chapters must start at 0, keep rising and stay under the video's ${c.video.seconds} s`);
  const bare = (url: string) => url.replace(/^https:\/\//, "").replace(/\/$/, "");
  const film = { ...vars, filmCmd: c.install, filmSite: bare(c.data.site), filmRepo: bare(c.data.repo) };
  const n = (i: number) => String(i + 1).padStart(2, "0");
  return section(c, "video", s, `<figure class="film" data-film>
          <video controls preload="none" loading="lazy" playsinline poster="${c.root}${v.poster}" aria-label="${esc(s.label)}" width="${c.video.width}" height="${c.video.height}">
            <source src="${c.root}${v.src}" type="video/mp4">
          </video>
          <ol class="film__chapters" aria-label="${esc(s.chaptersLabel)}" hidden>${s.scenes.map((sc: any, i: number) => `<li><button class="film__ch" type="button" data-at="${at[i]}"><span class="film__n" aria-hidden="true">${n(i)}</span><span>${esc(sc.title)}</span></button></li>`).join("")}</ol>
        </figure>
        <details class="film__text">
          <summary><span>${esc(s.textLabel)}</span><span class="faq__sign" aria-hidden="true"></span></summary>
          <ol class="script">${s.scenes.map((sc: any, i: number) => `<li class="script__scene">
            <h3><span class="script__n" aria-hidden="true">${n(i)}</span>${esc(sc.title)}</h3>
            <p>${inline(c.fill(sc.screen, film))}</p>${sc.lines.length ? `
            <dl class="script__lines">${sc.lines.map(([who, line]: string[]) => `<div><dt>${esc(who)}</dt><dd>${esc(line)}</dd></div>`).join("")}</dl>` : ""}${sc.rule ? `
            <p class="script__rule"><span class="script__tag">${esc(s.ruleLabel)}</span><span>${esc(sc.rule[0])}</span><cite>SKILL.md ${esc(sc.rule[1])}</cite></p>` : ""}
          </li>`).join("")}</ol>
        </details>`, "", vars);
}

export function flow(c: Ctx) {
  const s = c.t.flow, r = c.t.replay, ex = c.data.example;
  if (s.demo.length !== s.steps.length) throw Error(`flow.demo has ${s.demo.length} captions for ${s.steps.length} steps`);
  const json = (o: any) => JSON.stringify(o, null, 2);
  const permalink = `https://www.threads.com/@${ex.account}/post/${ex.shortcode}`;
  const rows: [string, string][] = [[r.rows[0], `@${ex.account}`], [r.rows[1], r.postText], [r.rows[2], `media_type = ${c.spec.media_type}`], [r.rows[3], `poll_attachment = ${JSON.stringify(c.spec.poll_attachment)}`], [r.rows[4], `${c.textLength} / 500`]];
  const demos = [
    term([{ text: "$ python3 scripts/threads_client.py get me fields=id,username", cmd: true }, { text: json({ id: ex.userId, username: ex.account }) }]),
    `<dl class="sheet">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`,
    term([{ text: "$ python3 scripts/threads_client.py check spec.json", cmd: true }, { text: c.checker.out }]),
    term([{ text: "$ python3 scripts/threads_client.py publish spec.json", cmd: true }, { text: `created container ${ex.containerId}`, dim: true }, { text: `published media ${ex.mediaId}`, dim: true }, { text: json({ id: ex.mediaId, permalink }) }]),
  ];
  return section(c, "flow", s, `<div class="flow" data-flow>
          <div class="flow__tabs" role="tablist" aria-label="${esc(s.tabsLabel)}" hidden>${s.steps.map(([title]: string[], i: number) => `<button class="flow__tab" type="button" role="tab" id="flow-tab-${i}" aria-controls="flow-step-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="step__n" aria-hidden="true">${i + 1}</span><span>${words(title, c.t.lang)}</span></button>`).join("")}</div>
          <div class="steps">${s.steps.map(([title, body]: string[], i: number) => `<div class="step" id="flow-step-${i}">
            <span class="step__n" aria-hidden="true">${i + 1}</span>
            <h3>${inline(title)}</h3>
            <p>${inline(body)}</p>
            <div class="step__demo"><p class="step__cap">${inline(s.demo[i])}</p>${demos[i]}</div>
          </div>`).join("")}</div>
        </div>`);
}

const FIELDS = {
  toggles: [
    ["poll", "poll_attachment"],
    ["ghost", "is_ghost_post"],
    ["link", "link_attachment"],
  ],
  more: [
    ["textAttachment", "text_attachment"],
    ["reply", "reply_to_id"],
    ["spoilerMedia", "is_spoiler_media"],
    ["topicTag", "topic_tag"],
    ["igStory", "crossreshare_to_ig"],
    ["igDark", "crossreshare_to_ig_dark_mode"],
  ],
};

export function checkerResult(c: Ctx, spec: any, errors: any[], warnings: any[], textLength: number, linkCount: number) {
  const s = c.t.checker, m = s.msg;
  const item = (e: any, kind: "err" | "warn") => `<li class="issue issue--${kind}">${kind === "err" ? ICON.fail : ICON.warn}<div><p><span class="issue__kind">${esc(kind === "err" ? s.errLabel : s.warnLabel)}</span>${esc(describe(e, m))}</p>${describe(e, m) === e.msg ? "" : `<p class="issue__raw"><code>${esc(e.msg)}</code></p>`}</div></li>`;
  const state = errors.length ? "bad" : warnings.length ? "warn" : "ok";
  const sent = paramLines(c, spec);
  return `<div class="ck__stats">
              <p><span>${esc(s.stats.length)}</span><strong class="${textLength > 500 ? "is-over" : ""}" data-ck-len>${textLength}</strong><span>/ 500</span></p>
              <p><span>${esc(s.stats.links)}</span><strong class="${linkCount > 5 ? "is-over" : ""}" data-ck-links>${linkCount}</strong><span>/ 5</span></p>
            </div>
            <p class="ck__status ck__status--${state}" data-ck-status>${state === "ok" ? ICON.pass : state === "bad" ? ICON.fail : ICON.warn}<span>${esc(status(errors, warnings, s.status))}</span></p>
            <ul class="ck__issues" data-ck-issues>${errors.map((e) => item(e, "err")).join("")}${warnings.map((e) => item(e, "warn")).join("")}</ul>
            <div class="ck__sent">
              <p class="ck__sent-title">${esc(s.sent)}</p>
              <pre class="term" tabindex="0"><code data-ck-sent>${sent}</code></pre>
              <p class="ck__token">${esc(s.tokenNote)}</p>
            </div>`;
}

export function paramLines(c: Ctx, spec: any) {
  const lines: string[] = [];
  if (spec.media_type === "CAROUSEL") lines.push(`<span class="term__dim">${esc(c.fill(c.t.checker.carouselNote, { n: (spec.children || []).length }))}</span>`);
  lines.push(`<span class="term__cmd">POST /me/threads</span>`);
  for (const [k, v] of Object.entries(spec)) {
    if (k === "children") { lines.push(`children=${esc((v as any[]).map((_, i) => `<item-${i + 1}>`).join(","))}`); continue; }
    lines.push(`${esc(k)}=${esc(typeof v === "object" ? JSON.stringify(v) : String(v))}`);
  }
  return lines.join("\n");
}

export function checker(c: Ctx) {
  const s = c.t.checker, f = s.f, ex = s.samples, spec = c.checker.spec;
  const box = (key: string, param: string, checked: boolean, sub = "") => `<div class="ck__opt">
                <label class="ck__toggle"><input type="checkbox" data-ck="${param}"${checked ? " checked" : ""}><span>${esc(f[key])}</span><code>${param}</code></label>${sub}
              </div>`;
  const pollSub = `<div class="ck__sub" data-ck-sub="poll_attachment">
                  <label><span>${esc(f.optionA)}</span><input type="text" data-ck-val="option_a" value="${esc(spec.poll_attachment.option_a)}" maxlength="40"></label>
                  <label><span>${esc(f.optionB)}</span><input type="text" data-ck-val="option_b" value="${esc(spec.poll_attachment.option_b)}" maxlength="40"></label>
                </div>`;
  const linkSub = `<div class="ck__sub" data-ck-sub="link_attachment"><label><span>${esc(f.linkUrl)}</span><input type="url" data-ck-val="link_url" value="${esc(ex.linkUrl)}"></label></div>`;
  const tagSub = `<div class="ck__sub" data-ck-sub="topic_tag"><label><span>${esc(f.topicTag)}</span><input type="text" data-ck-val="topic_tag" value="${esc(ex.topicTag)}"></label></div>`;
  const toggles = FIELDS.toggles.map(([key, param]) => box(key, param, param in spec, param === "poll_attachment" ? pollSub : param === "link_attachment" ? linkSub : "")).join("");
  const more = FIELDS.more.map(([key, param]) => box(key, param, param in spec, param === "topic_tag" ? tagSub : "")).join("");
  return section(c, "check", s, `<div class="ck" data-checker>
          <form class="ck__form" data-ck-form>
            <fieldset class="ck__set" disabled data-ck-set>
            <div class="ck__row">
              <label class="ck__field ck__field--type"><span>${esc(f.mediaType)}</span>
                <select data-ck-val="media_type">${["TEXT", "IMAGE", "VIDEO", "CAROUSEL"].map((t) => `<option${t === spec.media_type ? " selected" : ""}>${t}</option>`).join("")}</select>
              </label>
              <label class="ck__field ck__field--media" data-ck-sub="media_url"${["IMAGE", "VIDEO"].includes(spec.media_type) ? "" : " hidden"}><span>${esc(f.mediaUrl)}</span><input type="url" data-ck-val="media_url" value="${esc(ex.mediaUrl)}"></label>
              <label class="ck__field ck__field--kids" data-ck-sub="children"${spec.media_type === "CAROUSEL" ? "" : " hidden"}><span>${esc(f.children)}</span><input type="number" data-ck-val="children" value="${ex.children}" min="0" max="25"></label>
            </div>
            <label class="ck__field"><span>${esc(f.text)}</span><textarea data-ck-val="text" rows="4">${esc(spec.text)}</textarea></label>
            <div class="ck__opts">${toggles}</div>
            <details class="ck__more"><summary>${esc(f.more)}</summary><div class="ck__opts">${more}</div></details>
            <p class="ck__hint">${inline(s.hint)}</p>
            </fieldset>
          </form>
          <div class="ck__out" data-ck-out>
            ${checkerResult(c, spec, c.checker.errors, c.checker.warnings, c.checker.textLength, c.checker.linkCount)}
          </div>
          <p class="sr" role="status" data-ck-live></p>
          <p class="ck__nojs">${inline(s.noJs)}</p>
          <script type="application/json" data-ck-strings>${JSON.stringify({ msg: s.msg, status: s.status, errLabel: s.errLabel, warnLabel: s.warnLabel, carouselNote: s.carouselNote, samples: ex, icons: { pass: ICON.pass, fail: ICON.fail, warn: ICON.warn } }).replace(/</g, "\\u003c")}</script>
        </div>`);
}

export function jobs(c: Ctx) {
  const s = c.t.jobs, icons = [ICON.code, ICON.user, ICON.embed];
  return section(c, "jobs", s, `<ul class="jobs" data-spotlight>${s.items.map(([title, body, ask]: string[], i: number) => `<li class="job">
            <span class="job__icon">${icons[i]}</span>
            <h3>${inline(title)}</h3>
            <p>${inline(body)}</p>
            <p class="job__ask"><span>${esc(s.askLabel)}</span>${inline(ask)}</p>
          </li>`).join("")}</ul>`);
}

export function evals(c: Ctx) {
  const s = c.t.evals, e = c.evalReplay;
  const vars = { ...c.vars, evalRound: e.round, evalId: e.id, evalTotal: e.total, model: e.model, grader: e.grader };
  if (s.items.length !== e.total) throw Error(`evals.items has ${s.items.length} labels, the eval has ${e.total} expectations`);
  const verdict = (ok: boolean) => `<span class="vd vd--${ok ? "pass" : "fail"}">${ok ? ICON.pass : ICON.fail}<span>${esc(ok ? s.pass : s.fail)}</span></span>`;
  const rows = s.items.map((label: string, i: number) => `<tr data-row${e.withoutSkill[i] ? "" : " data-miss"}${e.withSkill[i] ? "" : " data-miss-with"} style="--i:${i}">
              <th scope="row"><span class="ev__item"><span class="ev__n">${i + 1}</span><span>${inline(label)}</span></span></th>
              <td>${verdict(e.withSkill[i])}</td>
              <td>${verdict(e.withoutSkill[i])}</td>
            </tr>`).join("");
  return section(c, "evals", s, `<div class="ev" data-eval>
          <div class="ev__task">
            <p class="ev__label">${esc(s.task)}</p>
            <p class="ev__title">${words(e.title, c.t.lang)}</p>
            <p class="ev__req">${inline(s.request)}</p>
            <p><a href="${blob(c, `evals/${e.folder}/prompt.md`)}">${esc(s.prompt)}</a></p>
          </div>
          <div class="ev__scores">
            <p class="score score--with"><span>${esc(s.with)}</span><strong>${count(e.withPassed)}<small>/${e.total}</small></strong></p>
            <p class="score score--without"><span>${esc(s.without)}</span><strong>${count(e.withoutPassed)}<small>/${e.total}</small></strong></p>
          </div>
          <div class="ev__cmp">
          <div class="seg ev__view" role="group" aria-label="${esc(s.viewLabel)}" data-ev-view hidden>
            <button type="button" aria-pressed="true" data-view="both">${esc(s.viewBoth)}</button>
            <button type="button" aria-pressed="false" data-view="with">${esc(s.with)}</button>
            <button type="button" aria-pressed="false" data-view="without">${esc(s.without)}</button>
          </div>
          <div class="ev__tablewrap" tabindex="0" role="region" aria-labelledby="evals-caption">
          <table class="ev__table">
            <caption class="sr" id="evals-caption">${inline(plain(c.fill(s.title, vars)))}</caption>
            <thead><tr><th scope="col">${esc(s.colItem)}</th><th scope="col">${esc(s.with)}</th><th scope="col">${esc(s.without)}</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          </div>
          </div>
          <div class="ev__why">
            <h3>${esc(s.reasonsTitle)}</h3>
            <ul>${e.reasons.map((r: string) => `<li>${inline(r)}</li>`).join("")}</ul>
            <p class="ev__note">${inline(s.note)}</p>
          </div>
        </div>
        <p class="sec__more"><a href="${blob(c, c.t.benchmark)}">${esc(s.source)}</a></p>`, "", vars);
}

export function rounds(c: Ctx) {
  const s = c.t.rounds, R = c.rounds;
  const counts = R.map((r: any) => r.tasks.length);
  const vars = { ...c.vars, minTasks: Math.min(...counts), maxTasks: Math.max(...counts), grader: c.evalReplay.grader };
  const ticks = [0, 25, 50, 75, 100];
  const rows = R.map((r: any, i: number) => `<tr class="rd" style="--i:${i}" data-tip="${esc(c.fill(s.tip, { n: r.n, date: r.date, tasks: r.tasks.join(s.sep), with: r.with, without: r.without }))}">
              <th scope="row">${esc(c.fill(s.round, { n: r.n }))}<span class="rd__tasks">${esc(c.fill(s.tasks, { n: r.tasks.length }))}</span><span class="sr">${esc(c.fill(s.detail, { date: r.date, tasks: r.tasks.join(s.sep) }))}</span></th>
              <td class="rd__plot" aria-hidden="true"><span class="rd__track"><span class="rd__bar" style="--a:${r.without}%;--b:${r.with}%"></span><span class="rd__dot rd__dot--without" style="--x:${r.without}%"></span><span class="rd__dot rd__dot--with" style="--x:${r.with}%"></span></span></td>
              <td class="rd__v rd__v--with">${count(r.with, "%")}</td>
              <td class="rd__v rd__v--without">${count(r.without, "%")}</td>
            </tr>`).join("");
  return section(c, "rounds", s, `<figure class="chart" data-chart>
          <figcaption class="chart__cap">
            <span class="chart__title">${esc(c.fill(s.chartTitle, vars))}</span>
            <span class="legend"><span class="legend__i legend__i--with">${esc(s.with)}</span><span class="legend__i legend__i--without">${esc(s.without)}</span></span>
          </figcaption>
          <div class="chart__wrap" tabindex="0" role="region" aria-labelledby="rounds-caption">
          <table class="rounds">
            <caption class="sr" id="rounds-caption">${esc(c.fill(s.chartTitle, vars))}</caption>
            <thead><tr><th scope="col">${esc(s.colRound)}</th><th scope="col" class="rd__axis"><span class="sr">${esc(s.colPlot)}</span><span class="rd__ticks" aria-hidden="true">${ticks.map((t) => `<span style="--x:${t}%">${t}%</span>`).join("")}</span></th><th scope="col" class="rd__v">${esc(s.with)}</th><th scope="col" class="rd__v">${esc(s.without)}</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          </div>
          <p class="chart__note">${inline(c.fill(s.caveat, vars))}</p>
          <div class="tip" aria-hidden="true" data-tip-box></div>
        </figure>
        <p class="sec__more"><a href="${blob(c, c.t.benchmark)}">${esc(s.source)}</a></p>`, "", vars);
}

export function safety(c: Ctx) {
  const s = c.t.safety, icons = [ICON.key, ICON.mask, ICON.hand];
  return section(c, "safety", s, `<ul class="safe">${s.items.map(([title, body]: string[], i: number) => `<li>
            <span class="safe__icon">${icons[i]}</span>
            <h3>${inline(title)}</h3>
            <p>${inline(body)}</p>
          </li>`).join("")}</ul>
        <p class="sec__more"><a href="${blob(c, c.t.securityDoc)}">${esc(s.policy)}</a></p>`);
}

export function install(c: Ctx) {
  const s = c.t.installSec;
  if (s.updateVersion !== c.changelog.version) throw Error(`installSec.updateVersion is ${s.updateVersion}, CHANGELOG's latest is ${c.changelog.version}: update the highlights`);
  const [hName, , hUser, , hInvoke] = c.tools.headers;
  const short = (name: string) => name.split(/\s*[（(]/)[0];
  const info = (t: any) => `<dl class="tool__info" data-tool-info="${esc(t.flag)}" hidden>
                <div><dt>${inline(hName)}</dt><dd>${inline(t.name)}</dd></div>
                <div><dt>${inline(hUser)}</dt><dd>${inline(t.user)}</dd></div>
                ${/^[—-]$/.test(t.invoke) ? "" : `<div><dt>${inline(hInvoke)}</dt><dd>${inline(t.invoke)}</dd></div>`}
              </dl>`;
  return section(c, "install", s, `<div class="inst">
          <div class="inst__main">
            <div class="cmd">
              <pre class="term"><code><span class="term__cmd">$ </span><span data-tool-cmd>${c.install.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ")}</span></code></pre>
              <button class="btn btn--primary btn--sm" type="button" data-magnetic data-tool-copy data-copy="${esc(c.install)}" data-copied="${esc(c.t.copied)}" data-failed="${esc(c.t.copyFailed)}">${ICON.copy}<span>${esc(s.copy)}</span></button>
            </div>
            <div class="tools" role="group" aria-label="${esc(s.toolsLabel)}" data-tools hidden>
              <button type="button" aria-pressed="true" data-tool="" data-cmd="${esc(c.install)}">${esc(s.allTools)}</button>${c.tools.rows.map((t) => `<button type="button" aria-pressed="false" data-tool="${esc(t.flag)}" data-cmd="${esc(`${c.install} -a ${t.flag}`)}">${esc(short(t.name))}</button>`).join("")}
            </div>
            ${c.tools.rows.map(info).join("")}
            <ul class="inst__notes">${s.notes.map((n: string) => `<li>${inline(n)}</li>`).join("")}</ul>
            <p class="sec__more"><a href="${blob(c, c.t.installDoc)}">${esc(s.guide)}</a></p>
          </div>
          <aside class="upd" aria-labelledby="upd-title">
            <p class="upd__meta"><span class="tag">v${esc(c.changelog.version)}</span><time datetime="${c.changelog.date}">${esc(c.changelog.date)}</time></p>
            <h3 id="upd-title">${esc(s.updateTitle)}</h3>
            <ul>${s.updateItems.map((n: string) => `<li>${inline(n)}</li>`).join("")}</ul>
            <p class="sec__more"><a href="${blob(c, "CHANGELOG.md")}">${esc(s.changelog)}</a></p>
          </aside>
        </div>`);
}

export function faq(c: Ctx) {
  const s = c.t.faq;
  return section(c, "faq", s, `<div class="faq">${s.items.map(([q, a]: [string, string[]]) => `<details>
            <summary><span>${inline(q)}</span><span class="faq__sign" aria-hidden="true"></span></summary>
            <div class="faq__a">${a.map((p) => `<p>${inline(c.fill(p, c.vars))}</p>`).join("")}</div>
          </details>`).join("")}</div>`);
}

export function credits(c: Ctx, base = c.root) {
  return esc(c.t.footer.credits).replace(/\{(\w+)\}/g, (_: string, k: string) => {
    const link = c.data.credits[k];
    if (!link) throw Error(`footer.credits has {${k}} but data.json has no credits.${k}`);
    return `<a href="${link[1].startsWith("http") ? link[1] : base + link[1]}">${esc(link[0])}</a>`;
  });
}

function markBars(c: Ctx) {
  const bars = c.data.wordmark as [string, number][][];
  if (!Array.isArray(bars) || !bars.length || bars.some((word) => !Array.isArray(word) || !word.length || word.some(([l, h]) => typeof l !== "string" || [...l].length !== 1 || typeof h !== "number" || h <= 0 || h > 1))) throw Error("data.json needs wordmark: words of [letter, height] with heights in (0, 1].");
  const cat = `<b class="markbar__cat" data-foot-cat><img class="on-light" src="${c.root}assets/img/mascot.svg" alt="" width="132" height="133" loading="lazy"><img class="on-dark" src="${c.root}assets/img/mascot-dark.svg" alt="" width="132" height="133" loading="lazy"></b>`;
  return `<p class="markbar" aria-hidden="true">${bars.map((word, w) => word.map(([l, h], i) => `<span style="--h:${h}" data-l="${l}">${w === bars.length - 1 && i === word.length - 1 ? cat : ""}</span>`).join("")).join("<i></i>")}</p>`;
}

export function footer(c: Ctx) {
  const f = c.t.footer;
  return `<footer class="foot">
    <div class="wrap foot__in">
      <div class="foot__end" aria-hidden="true"><span class="yarn__ball foot__ball"></span></div>
      ${markBars(c)}
      <div class="foot__brand">
        <img class="on-light" src="${c.root}assets/img/logo.svg" alt="Threads API Skill" width="180" height="48" loading="lazy">
        <img class="on-dark" src="${c.root}assets/img/logo-dark.svg" alt="Threads API Skill" width="180" height="48" loading="lazy">
        <p>${esc(f.disclaimer)}</p>
        <p>${esc(f.license)}</p>
        <p class="foot__credits">${credits(c)}</p>
      </div>
      <nav class="foot__links" aria-label="${esc(f.label)}">
        <ul>${f.links.map(([label, file]: string[]) => `<li><a href="${file.startsWith("http") ? file : file === "" ? c.data.repo : blob(c, file)}">${esc(label)}</a></li>`).join("")}</ul>
      </nav>
      <p class="foot__top"><a href="#top">${esc(f.top)}</a></p>
    </div>
  </footer>`;
}
