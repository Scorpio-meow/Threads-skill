import { check, links, textLen } from "./client.js";
import { describe, status, fill } from "./checkmsg.js";

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const calm = () => reduced.matches || document.documentElement.dataset.motion === "still";
const toastEl = document.querySelector("[data-toast]");
const subEl = document.querySelector("[data-sub]");
const THEME_KEY = "tas:theme";
const THREAD_MARK = 0.72;
const scrollJobs = [];
let scrollQueued = false;
let toastTimer = 0;
let lastToast = "";

function runScrollJobs() {
  scrollQueued = false;
  const reads = scrollJobs.map((job) => job.read());
  scrollJobs.forEach((job, i) => job.write(reads[i]));
}

function queueScroll() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(runScrollJobs);
}

function onScroll(read, write) {
  if (!scrollJobs.length) {
    addEventListener("scroll", queueScroll, { passive: true });
    addEventListener("resize", queueScroll);
    document.addEventListener("toggle", queueScroll, true);
  }
  scrollJobs.push({ read, write });
  write(read());
}

function toast(text) {
  clearTimeout(toastTimer);
  const message = text === lastToast ? `${text}\u00A0` : text;
  lastToast = message;
  subEl.classList.remove("is-on");
  toastEl.textContent = "";
  toastEl.classList.add("is-on");
  requestAnimationFrame(() => { toastEl.textContent = message; });
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("is-on");
    toastTimer = setTimeout(() => { toastEl.textContent = ""; }, 300);
  }, 4000);
}

function setupCopy() {
  for (const btn of document.querySelectorAll("[data-copy]")) {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        toast(btn.dataset.copied);
      } catch {
        toast(btn.dataset.failed);
      }
    });
  }
}

function setupTheme() {
  const btn = document.querySelector("[data-theme-toggle]");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const metas = [...document.querySelectorAll('meta[name="theme-color"][data-scheme]')];
  const colors = Object.fromEntries(metas.map((m) => [m.dataset.scheme, m.content]));
  const system = () => (dark.matches ? "dark" : "light");
  function paintMeta() {
    for (const m of metas) m.content = colors[root.dataset.theme || m.dataset.scheme];
    btn.setAttribute("aria-pressed", String((root.dataset.theme || system()) === "dark"));
  }
  function apply(theme) {
    if (theme === "light" || theme === "dark") root.dataset.theme = theme;
    else delete root.dataset.theme;
    paintMeta();
    document.dispatchEvent(new Event("tas:layout"));
  }
  dark.addEventListener("change", paintMeta);
  btn.addEventListener("click", () => {
    const next = (root.dataset.theme || system()) === "dark" ? "light" : "dark";
    const stored = next === system() ? null : next;
    try {
      if (stored) localStorage.setItem(THEME_KEY, stored);
      else localStorage.removeItem(THEME_KEY);
    } catch {}
    apply(stored);
  });
  addEventListener("storage", (e) => { if (e.key === THEME_KEY) apply(e.newValue); });
  paintMeta();
}

function setupSound() {
  const wrap = document.querySelector("[data-snd]");
  const btn = wrap.querySelector("[data-snd-btn]");
  const panel = wrap.querySelector(".snd__panel");
  const pendingNote = btn.querySelector("[data-snd-pending]");
  const KEY = "tas:sound:";
  const MUSIC_GAIN = 0.35;
  const MEOW_GAIN = 0.25;
  const MEOW_LATE_MS = 600;
  const MEOW_CUT = 0.03;
  const FADE = 0.4;
  const SUSPEND_MS = 1600;
  const LIMIT = { threshold: -6, knee: 4, ratio: 20, attack: 0.002, release: 0.12 };
  const channels = [...wrap.querySelectorAll("[data-snd-ch]")].map((el) => ({ name: el.dataset.sndCh, btn: el, on: false, armed: false }));
  const music = channels.find((ch) => ch.name === "music");
  const meow = channels.find((ch) => ch.name === "meow");
  const media = new Set();
  let ctx = null, master = null, musicGain = null, musicLoading = null, meowBuffer = null, meowLoading = null, suspendTimer = 0, lastMeow = null;

  for (const ch of channels) {
    try { ch.on = localStorage.getItem(KEY + ch.name) === "on"; } catch {}
  }
  const live = (ch) => ch.on && ch.armed;

  function reflect() {
    const pending = channels.some((ch) => ch.on && !ch.armed);
    for (const ch of channels) ch.btn.setAttribute("aria-pressed", String(ch.on));
    btn.toggleAttribute("data-on", channels.some(live));
    btn.toggleAttribute("data-pending", pending);
    pendingNote.hidden = !pending;
  }
  function persist(ch) {
    try { localStorage.setItem(KEY + ch.name, ch.on ? "on" : "off"); } catch {}
  }
  function context() {
    if (ctx) return;
    ctx = new AudioContext();
    master = ctx.createDynamicsCompressor();
    for (const [k, v] of Object.entries(LIMIT)) master[k].value = v;
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(master);
  }
  function decode(url) {
    return fetch(url)
      .then((r) => {
        if (!r.ok) throw Error(`${r.status}`);
        return r.arrayBuffer();
      })
      .then((b) => ctx.decodeAudioData(b));
  }
  function loadMusic() {
    if (musicLoading) return;
    music.btn.classList.add("is-loading");
    musicLoading = decode(music.btn.dataset.src)
      .then((buffer) => {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(musicGain);
        source.start();
      })
      .catch(() => {
        musicLoading = null;
        music.on = false;
        persist(music);
        sync();
        toast(music.btn.dataset.failed);
      })
      .finally(() => music.btn.classList.remove("is-loading"));
  }
  function loadMeow() {
    meowLoading ??= decode(meow.btn.dataset.src)
      .then((buffer) => { meowBuffer = buffer; })
      .catch(() => { meowLoading = null; });
    return meowLoading;
  }
  function sync() {
    reflect();
    if (!ctx) return;
    clearTimeout(suspendTimer);
    const audible = channels.some(live) && !document.hidden;
    const playMusic = live(music) && !document.hidden && media.size === 0;
    musicGain.gain.setTargetAtTime(playMusic ? MUSIC_GAIN : 0, ctx.currentTime, FADE);
    if (audible) ctx.resume().catch(() => {});
    else suspendTimer = setTimeout(() => ctx.suspend().catch(() => {}), SUSPEND_MS);
  }
  function arm(...list) {
    for (const ch of list) if (ch.on) ch.armed = true;
    if (channels.some(live)) {
      context();
      if (live(music)) loadMusic();
      if (live(meow)) loadMeow();
    }
    sync();
  }
  function toggle(ch) {
    ch.on = !ch.on;
    persist(ch);
    arm(...channels);
  }
  function setOpen(open) {
    btn.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
  }
  function playMeow() {
    if (!live(meow) || document.hidden) return;
    const asked = performance.now();
    loadMeow().then(() => {
      if (!meowBuffer || !live(meow) || performance.now() - asked > MEOW_LATE_MS) return;
      if (lastMeow) {
        lastMeow.gain.gain.setTargetAtTime(0, ctx.currentTime, MEOW_CUT / 3);
        lastMeow.source.stop(ctx.currentTime + MEOW_CUT);
      }
      const gain = ctx.createGain();
      gain.gain.value = MEOW_GAIN;
      gain.connect(master);
      const source = ctx.createBufferSource();
      source.buffer = meowBuffer;
      source.connect(gain);
      const playing = { source, gain };
      source.addEventListener("ended", () => { if (lastMeow === playing) lastMeow = null; });
      lastMeow = playing;
      ctx.resume().catch(() => {});
      source.start();
      btn.classList.remove("is-meow");
      void btn.offsetWidth;
      btn.classList.add("is-meow");
    });
  }

  reflect();
  btn.addEventListener("animationend", () => btn.classList.remove("is-meow"));
  for (const ch of channels) ch.btn.addEventListener("click", () => toggle(ch));
  btn.addEventListener("click", () => {
    arm(...channels);
    setOpen(panel.hidden);
  });
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !wrap.contains(e.target)) setOpen(false);
  });
  wrap.addEventListener("focusout", (e) => {
    if (!panel.hidden && e.relatedTarget && !wrap.contains(e.relatedTarget)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      setOpen(false);
      btn.focus();
    }
  });
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("play", (e) => { media.add(e.target); sync(); }, true);
  for (const type of ["pause", "ended", "emptied"]) {
    document.addEventListener(type, (e) => { media.delete(e.target); sync(); }, true);
  }

  return {
    meow() {
      if (!meow.on) return false;
      if (!meow.armed) arm(meow);
      playMeow();
      return true;
    },
  };
}

function setupLang() {
  const menu = document.querySelector(".lang");
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) menu.open = false; });
  menu.addEventListener("keydown", (e) => { if (e.key === "Escape") { menu.open = false; menu.querySelector("summary").focus(); } });
}

function setupReplay(fig) {
  const stage = fig.querySelector(".replay__stage");
  const win = fig.querySelector(".win");
  const all = [...fig.querySelectorAll(".msg")];
  const path = fig.querySelector(".yarn__line path");
  const svg = fig.querySelector(".yarn__line");
  const ball = fig.querySelector(".yarn__ball");
  const pickMsg = fig.querySelector("[data-pick-msg]");
  const pickText = pickMsg.querySelector("[data-pick-text]");
  const pick = pickMsg.querySelector("[data-pick]");
  const change = pickMsg.querySelector("[data-pick-change]");
  const STAGGER = 140;
  const SAMPLE = 6;
  let msgs = [];
  let knotted = [];
  let end = 0;
  let knotY = [];
  let chosen = "";
  let io = null;

  function visible() {
    msgs = all.filter((m) => !m.hidden);
    knotted = msgs.filter((m) => m.querySelector(".knot"));
  }

  function draw() {
    const box = stage.getBoundingClientRect();
    const b = ball.getBoundingClientRect();
    const x0 = b.left + b.width / 2 - box.left;
    const y0 = b.top + b.height / 2 - box.top;
    const pts = [[x0, y0]];
    for (const m of knotted) {
      const r = m.querySelector(".knot").getBoundingClientRect();
      pts.push([r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]);
    }
    knotY = pts.slice(1).map((pt) => pt[1]);
    const heroEnd = fig.closest(".hero").getBoundingClientRect().bottom - box.top;
    pts.push([pts[pts.length - 1][0], heroEnd]);
    end = heroEnd;
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const sway = (i % 2 ? 1 : -1) * Math.min(14, (by - ay) * 0.08);
      d += ` C${ax + sway} ${ay + (by - ay) * 0.35} ${bx - sway} ${ay + (by - ay) * 0.65} ${bx} ${by}`;
    }
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.style.width = `${box.width}px`;
    path.setAttribute("d", d);
    const len = path.getTotalLength();
    const samples = [];
    for (let l = 0; l <= len; l += SAMPLE) {
      const p = path.getPointAtLength(l);
      samples.push([p.y, p.x]);
    }
    yarn.samples = samples;
    follow(box.top);
  }

  function follow(top) {
    const y = calm() ? end : Math.min(end, Math.max(0, innerHeight * THREAD_MARK - top));
    const v = `${Math.round(y)}px`;
    if (fig.style.getPropertyValue("--reveal") !== v) fig.style.setProperty("--reveal", v);
    knotted.forEach((m, i) => m.classList.toggle("is-on", knotY[i] <= y));
  }

  function show(m) {
    m.classList.add("is-shown");
  }

  function showUpTo(i) {
    let k = 0;
    for (const m of msgs.slice(0, i + 1)) {
      if (m.classList.contains("is-shown")) continue;
      m.style.transitionDelay = `${k * STAGGER}ms`;
      k += 1;
      show(m);
    }
  }

  function watch() {
    if (calm()) {
      msgs.forEach(show);
      return;
    }
    msgs.forEach((m) => { if (!m.classList.contains("is-shown")) io.observe(m); });
  }

  function choose(key) {
    chosen = key;
    for (const m of all) {
      if (!m.dataset.branch) continue;
      m.hidden = m.dataset.branch !== key;
      if (m.hidden) {
        m.classList.remove("is-shown", "is-on");
        io?.unobserve(m);
      }
    }
    pickText.textContent = pickText.dataset[key];
    pickText.hidden = false;
    pick.hidden = true;
    change.hidden = false;
    visible();
    watch();
    relayout();
  }

  const relayout = () => requestAnimationFrame(draw);
  new ResizeObserver(relayout).observe(win);
  document.addEventListener("tas:layout", relayout);
  document.fonts.ready.then(relayout);

  function reset() {
    chosen = "";
    for (const m of all) {
      if (!m.dataset.branch) continue;
      m.hidden = true;
      m.classList.remove("is-shown", "is-on");
      io?.unobserve(m);
    }
    pickText.hidden = true;
    pick.hidden = false;
    change.hidden = true;
    visible();
  }

  reset();
  for (const btn of pick.querySelectorAll("[data-choose]")) {
    btn.addEventListener("click", () => {
      choose(btn.dataset.choose);
      change.focus();
    });
  }
  change.addEventListener("click", () => choose(chosen === "a" ? "b" : "a"));
  let printed = false;
  addEventListener("beforeprint", () => {
    if (chosen) return;
    printed = true;
    choose("b");
  });
  addEventListener("afterprint", () => {
    if (!printed) return;
    printed = false;
    reset();
    relayout();
  });

  if (reduced.matches) {
    watch();
    relayout();
    return;
  }
  fig.classList.add("is-armed");
  relayout();
  onScroll(() => stage.getBoundingClientRect().top, follow);
  io = new IntersectionObserver((entries) => {
    const seen = entries.filter((e) => e.isIntersecting).map((e) => msgs.indexOf(e.target)).filter((i) => i >= 0);
    if (!seen.length) return;
    const last = Math.max(...seen);
    showUpTo(last);
    msgs.slice(0, last + 1).forEach((m) => io.unobserve(m));
  }, { rootMargin: "0px 0px -12% 0px" });
  watch();
  const bar = fig.querySelector(".win__bar").getBoundingClientRect();
  if (bar.top >= 0 && bar.bottom <= innerHeight) showUpTo(0);
  fig.addEventListener("focusin", (e) => {
    const m = e.target.closest(".msg");
    if (m && msgs.includes(m)) showUpTo(msgs.indexOf(m));
  });
  document.addEventListener("tas:motion", () => {
    watch();
    queueScroll();
  });
}

function setupFlow(box) {
  const list = box.querySelector(".flow__tabs");
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  box.classList.add("is-tabs");
  list.hidden = false;
  box.querySelector(".steps").setAttribute("role", "presentation");
  const findable = "onbeforematch" in document.body;
  panels.forEach((p, i) => {
    p.setAttribute("role", "tabpanel");
    p.setAttribute("aria-labelledby", tabs[i].id);
    p.addEventListener("beforematch", () => select(i, false));
  });
  function select(i, focus) {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) {
        panels[k].removeAttribute("hidden");
        panels[k].tabIndex = 0;
      } else {
        panels[k].setAttribute("hidden", findable ? "until-found" : "");
        panels[k].removeAttribute("tabindex");
      }
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach((t, i) => t.addEventListener("click", () => select(i, false)));
  list.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    select((keys[e.key] + tabs.length) % tabs.length, true);
  });
  select(0, false);
  addEventListener("beforeprint", () => panels.forEach((p) => { p.hidden = false; }));
  addEventListener("afterprint", () => select(tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"), false));
}

function setupTools(box) {
  const group = box.querySelector("[data-tools]");
  const buttons = [...group.querySelectorAll("[data-tool]")];
  const cmd = box.querySelector("[data-tool-cmd]");
  const copy = box.querySelector("[data-tool-copy]");
  const infos = [...box.querySelectorAll("[data-tool-info]")];
  group.hidden = false;
  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      for (const b of buttons) b.setAttribute("aria-pressed", String(b === btn));
      cmd.replaceChildren(...btn.dataset.cmd.split(" ").flatMap((w, i) => {
        const span = document.createElement("span");
        span.textContent = w;
        return i ? [" ", span] : [span];
      }));
      copy.dataset.copy = btn.dataset.cmd;
      for (const info of infos) info.hidden = info.dataset.toolInfo !== btn.dataset.tool;
    });
  }
}

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function setupChecker(box) {
  const S = JSON.parse(box.querySelector("[data-ck-strings]").textContent);
  const form = box.querySelector("[data-ck-form]");
  const out = box.querySelector("[data-ck-out]");
  const live = box.querySelector("[data-ck-live]");
  let liveTimer = 0;
  let lastLive = out.querySelector("[data-ck-status]").textContent;
  form.querySelector("[data-ck-set]").disabled = false;

  function announce(text) {
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => {
      if (text === lastLive) return;
      lastLive = text;
      live.textContent = text;
    }, 700);
  }
  const val = (k) => form.querySelector(`[data-ck-val="${k}"]`);
  const on = (k) => form.querySelector(`[data-ck="${k}"]`).checked;
  const sub = (k) => form.querySelector(`[data-ck-sub="${k}"]`);

  function spec() {
    const mt = val("media_type").value;
    const s = { media_type: mt };
    const text = val("text").value;
    if (text) s.text = text;
    const media = val("media_url").value.trim();
    if (mt === "IMAGE" && media) s.image_url = media;
    if (mt === "VIDEO" && media) s.video_url = media;
    if (mt === "CAROUSEL") {
      const n = Math.max(0, Math.min(25, Number(val("children").value) || 0));
      s.children = Array.from({ length: n }, () => ({ media_type: "IMAGE", image_url: S.samples.mediaUrl }));
    }
    if (on("poll_attachment")) s.poll_attachment = { option_a: val("option_a").value, option_b: val("option_b").value };
    if (on("is_ghost_post")) s.is_ghost_post = true;
    if (on("link_attachment")) s.link_attachment = val("link_url").value.trim();
    if (on("text_attachment")) s.text_attachment = { plaintext: S.samples.attachment };
    if (on("reply_to_id")) s.reply_to_id = S.samples.replyTo;
    if (on("is_spoiler_media")) s.is_spoiler_media = true;
    if (on("topic_tag")) s.topic_tag = val("topic_tag").value;
    if (on("crossreshare_to_ig")) s.crossreshare_to_ig = true;
    if (on("crossreshare_to_ig_dark_mode")) s.crossreshare_to_ig_dark_mode = true;
    return s;
  }

  function sent(s) {
    const lines = [];
    if (s.media_type === "CAROUSEL") lines.push(`<span class="term__dim">${esc(fill(S.carouselNote, { n: s.children.length }))}</span>`);
    lines.push(`<span class="term__cmd">POST /me/threads</span>`);
    for (const [k, v] of Object.entries(s)) {
      if (k === "children") { lines.push(`children=${esc(v.map((_, i) => `<item-${i + 1}>`).join(","))}`); continue; }
      lines.push(`${esc(k)}=${esc(typeof v === "object" ? JSON.stringify(v) : String(v))}`);
    }
    return lines.join("\n");
  }

  function item(e, kind) {
    const text = describe(e, S.msg);
    return `<li class="issue issue--${kind}">${kind === "err" ? S.icons.fail : S.icons.warn}<div><p><span class="issue__kind">${esc(kind === "err" ? S.errLabel : S.warnLabel)}</span>${esc(text)}</p>${text === e.msg ? "" : `<p class="issue__raw"><code>${esc(e.msg)}</code></p>`}</div></li>`;
  }

  function render() {
    const mt = val("media_type").value;
    sub("media_url").hidden = !["IMAGE", "VIDEO"].includes(mt);
    sub("children").hidden = mt !== "CAROUSEL";
    const s = spec();
    const [errors, warnings] = check(s);
    const len = textLen(s.text || ""), n = links(s).size;
    const lenEl = out.querySelector("[data-ck-len]"), linkEl = out.querySelector("[data-ck-links]");
    lenEl.textContent = len;
    lenEl.classList.toggle("is-over", len > 500);
    linkEl.textContent = n;
    linkEl.classList.toggle("is-over", n > 5);
    const state = errors.length ? "bad" : warnings.length ? "warn" : "ok";
    const st = out.querySelector("[data-ck-status]");
    const summary = status(errors, warnings, S.status);
    st.className = `ck__status ck__status--${state}`;
    st.innerHTML = `${state === "ok" ? S.icons.pass : state === "bad" ? S.icons.fail : S.icons.warn}<span>${esc(summary)}</span>`;
    announce(summary);
    out.querySelector("[data-ck-issues]").innerHTML = errors.map((e) => item(e, "err")).join("") + warnings.map((e) => item(e, "warn")).join("");
    out.querySelector("[data-ck-sent]").innerHTML = sent(s);
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", render);
  form.addEventListener("change", render);
  render();
}

function setupThread() {
  const lines = [...document.querySelectorAll(".sec__in, .foot__in")];
  const heads = [...document.querySelectorAll(".sec__head")];
  const knots = heads.map((h) => h.querySelector(".knot"));
  if (reduced.matches) {
    lines.forEach((l) => l.style.setProperty("--p", "1"));
    heads.forEach((h) => h.classList.add("is-on"));
    return;
  }
  const native = CSS.supports("animation-timeline", "view()");
  onScroll(
    () => ({
      mark: innerHeight * THREAD_MARK,
      boxes: native ? [] : lines.map((l) => l.getBoundingClientRect()),
      dots: knots.map((k) => k.getBoundingClientRect()),
    }),
    ({ mark, boxes, dots }) => {
      if (calm()) {
        lines.forEach((l) => l.style.setProperty("--p", "1"));
        heads.forEach((h) => h.classList.add("is-on"));
        return;
      }
      if (native) lines.forEach((l) => l.style.removeProperty("--p"));
      boxes.forEach((r, i) => {
        const p = String(Math.min(1, Math.max(0, (mark - r.top) / r.height)));
        if (lines[i].style.getPropertyValue("--p") !== p) lines[i].style.setProperty("--p", p);
      });
      dots.forEach((k, i) => heads[i].classList.toggle("is-on", k.top + k.height / 2 < mark));
    },
  );
}

function setupEval(ev) {
  const view = ev.querySelector("[data-ev-view]");
  const buttons = [...view.querySelectorAll("[data-view]")];
  const rows = [...ev.querySelectorAll("[data-row]")];
  view.hidden = false;
  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      for (const b of buttons) b.setAttribute("aria-pressed", String(b === btn));
      ev.dataset.view = btn.dataset.view;
      rows.forEach((r) => r.classList.add("is-in"));
    });
  }
  if (calm()) return;
  ev.classList.add("is-armed");
  document.addEventListener("tas:motion", () => { if (calm()) rows.forEach((r) => r.classList.add("is-in")); });
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    rows.forEach((r, i) => setTimeout(() => r.classList.add("is-in"), 250 + i * 220));
  }, { rootMargin: "0px 0px -15% 0px" });
  io.observe(ev.querySelector("table"));
}

function setupChart(fig) {
  const tip = fig.querySelector("[data-tip-box]");
  if (!calm()) {
    fig.classList.add("is-armed");
    document.addEventListener("tas:motion", () => { if (calm()) fig.classList.add("is-in"); });
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fig.classList.add("is-in");
    }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(fig.querySelector("table"));
  }
  const rows = [...fig.querySelectorAll("[data-tip]")];
  const wrap = fig.querySelector(".chart__wrap");
  let active = -1;
  function show(row, x, y) {
    const box = fig.getBoundingClientRect();
    tip.textContent = row.dataset.tip;
    tip.style.left = `${Math.max(8, Math.min(x - box.left + 14, box.width - tip.offsetWidth - 8))}px`;
    tip.style.top = `${y - box.top + 16}px`;
    tip.classList.add("is-on");
    rows.forEach((r) => r.classList.toggle("is-active", r === row));
  }
  function hide() {
    tip.classList.remove("is-on");
    rows.forEach((r) => r.classList.remove("is-active"));
    active = -1;
  }
  const anchor = (row) => {
    const r = row.querySelector("th").getBoundingClientRect();
    return [r.left, r.bottom - 8];
  };
  fig.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const row = e.target.closest("[data-tip]");
    if (row) show(row, e.clientX, e.clientY);
    else hide();
  });
  fig.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hide(); });
  let pointer = "mouse";
  fig.addEventListener("pointerdown", (e) => { pointer = e.pointerType; });
  fig.addEventListener("click", (e) => {
    if (pointer === "mouse") return;
    const row = e.target.closest("[data-tip]");
    if (!row || row.classList.contains("is-active")) return hide();
    active = rows.indexOf(row);
    show(row, ...anchor(row));
  });
  wrap.addEventListener("keydown", (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === "Escape" && active >= 0) { e.preventDefault(); hide(); return; }
    if (!step) return;
    const next = Math.max(0, Math.min(rows.length - 1, active + step));
    if (next === active) return;
    e.preventDefault();
    active = next;
    rows[active].scrollIntoView({ block: "nearest" });
    show(rows[active], ...anchor(rows[active]));
  });
  wrap.addEventListener("blur", hide);
  document.addEventListener("click", (e) => { if (!fig.contains(e.target)) hide(); });
}

const yarn = { samples: [] };
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const COUNT_MS = 1400;

function yarnX(y) {
  const s = yarn.samples;
  if (!s.length) return null;
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (s[mid][0] < y) lo = mid + 1;
    else hi = mid;
  }
  return s[lo][1];
}

function setupCount() {
  const nodes = [...document.querySelectorAll("[data-count-to]")];
  if (reduced.matches) return;
  function run(el) {
    const to = Number(el.dataset.countTo);
    const suffix = el.dataset.suffix;
    const final = el.textContent;
    if (calm()) return;
    const sr = document.createElement("span");
    sr.className = "sr";
    sr.textContent = final;
    el.after(sr);
    el.setAttribute("aria-hidden", "true");
    const start = performance.now();
    const tick = (now) => {
      const t = calm() ? 1 : Math.min(1, (now - start) / COUNT_MS);
      const eased = t >= 1 ? 1 : 1 - 2 ** (-10 * t);
      el.textContent = `${Math.round(to * eased)}${suffix}`;
      if (t < 1) return requestAnimationFrame(tick);
      el.textContent = final;
      el.removeAttribute("aria-hidden");
      sr.remove();
    };
    el.textContent = `0${suffix}`;
    requestAnimationFrame(tick);
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      run(e.target);
    }
  }, { threshold: 0.6 });
  nodes.forEach((el) => io.observe(el));
}

function setupMagnetic() {
  for (const el of document.querySelectorAll("[data-magnetic]")) {
    el.addEventListener("pointermove", (e) => {
      if (!fine.matches || calm()) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.style.setProperty("--mx", `${(dx * 6).toFixed(2)}px`);
      el.style.setProperty("--my", `${(dy * 4).toFixed(2)}px`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    });
  }
}

function setupSpotlight() {
  for (const group of document.querySelectorAll("[data-spotlight]")) {
    const cards = [...group.children];
    let point = null;
    let queued = false;
    group.addEventListener("pointermove", (e) => {
      if (!fine.matches) return;
      point = e;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        for (const card of cards) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--sx", `${point.clientX - r.left}px`);
          card.style.setProperty("--sy", `${point.clientY - r.top}px`);
        }
      });
    });
  }
}

function setupMascot(sound) {
  const M = JSON.parse(document.querySelector("[data-mascot]").textContent);
  const pet = document.querySelector("[data-pet]");
  const heroSay = document.querySelector(".yarn__say");
  const walker = document.querySelector("[data-walker]");
  const walkerCat = walker.querySelector("[data-walker-cat]");
  const subText = subEl.querySelector("[data-sub-text]");
  const win = document.querySelector(".replay .win");
  const lane = document.querySelector(".lane");
  const brand = document.querySelector(".brand");
  const stage = document.querySelector(".replay__stage");
  const sections = [...document.querySelectorAll("main > section[id]")].filter((s) => s.id in M.lines);
  const lineHost = document.querySelector(".sec__in");
  const footBall = document.querySelector(".foot__ball");
  const foot = document.querySelector("[data-foot-cat]");
  const footImgs = [...foot.querySelectorAll("img")];
  const bars = [...foot.closest(".markbar").querySelectorAll(":scope > span")];
  const LAST = bars.length - 1;
  const HOP_MS = 160;
  const GAP_HOP_MS = 240;
  const LAND_MS = 40;
  const CROUCH_MS = 220;
  const LEAP_MS = 600;
  const LEAP_RISE = 1;
  const LEAP_STEPS = 24;
  const HOP_LIFT = 0.35;
  const LEAP_SPLIT = 0.7;
  const HOP_STEPS = 10;
  const EGG = "meow";
  const SAY_MS = 3200;
  const IDLE_MS = 650;
  const HANDOFF_CAT_HEIGHTS = 2;
  const EDGE = 2;
  const GAP = 4;
  let petLine = 0;
  let hinted = false;
  let typed = "";
  let sayTimer = 0;
  let idleTimer = 0;
  let walking = false;
  let current = "";
  let footState = "wait";
  let fromBar = 0;
  let hopAnim = null;
  const said = new Set();

  function footUp() {
    const r = foot.getBoundingClientRect();
    return !foot.classList.contains("is-waiting") && r.bottom > 0 && r.top < innerHeight;
  }
  function hop(el) {
    el.classList.remove("is-hop");
    void el.offsetWidth;
    el.classList.add("is-hop");
  }
  function say(text) {
    const low = walking || footUp();
    if (low && toastEl.classList.contains("is-on")) return false;
    const el = low ? subEl : heroSay;
    for (const b of [heroSay, subEl]) b.classList.remove("is-on");
    clearTimeout(sayTimer);
    (low ? subText : heroSay).textContent = text;
    void el.offsetWidth;
    el.classList.add("is-on");
    sayTimer = setTimeout(() => el.classList.remove("is-on"), SAY_MS);
    return true;
  }
  for (const el of [pet, walkerCat, brand, ...footImgs]) el.addEventListener("animationend", (e) => { if (e.target === el) el.classList.remove("is-hop"); });

  pet.disabled = false;
  pet.addEventListener("click", () => {
    hop(pet);
    if (!sound.meow() && !hinted) {
      hinted = true;
      toast(pet.dataset.off);
    }
    say(M.pet[petLine % M.pet.length]);
    petLine += 1;
  });
  brand.addEventListener("click", () => {
    if (scrollY > 2) return;
    hop(brand);
    sound.meow();
    say(M.top);
  });
  addEventListener("keydown", (e) => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    typed = (typed + e.key.toLowerCase()).slice(-EGG.length);
    if (typed !== EGG) return;
    typed = "";
    if (footUp()) footImgs.forEach(hop);
    else hop(walking ? walkerCat : pet);
    sound.meow();
    say(M.egg);
  });
  console.info(`%c /\\_/\\\n( o.o )  Threads API Skill\n > ^ <%c\n\n${M.console}\n${M.contributing}`, "font: 700 13px/1.35 ui-monospace, monospace", "font: 12px/1.7 system-ui, sans-serif");

  if (reduced.matches) return;

  function stopHop() {
    if (hopAnim) hopAnim.cancel();
    hopAnim = null;
  }
  function startHop(start, box) {
    if (start === LAST) {
      footState = "rest";
      return;
    }
    const origin = box[LAST];
    const dx = (b) => b.left + b.width / 2 - (origin.left + origin.width / 2);
    const dy = (b) => b.top - origin.top;
    const sameRow = (a, b) => Math.abs(a.bottom - b.bottom) < 1;
    const lift = foot.offsetHeight * HOP_LIFT;
    const frames = [{ at: 0, x: dx(box[start]), y: dy(box[start]), sx: 1, sy: 1 }];
    let t = 0;
    const path = (ms, steps, f) => {
      for (let k = 1; k <= steps; k++) {
        const p = k / steps;
        frames.push({ at: t + p * ms, sx: 1, sy: 1, ...f(p) });
      }
      t += ms;
    };
    const hop = (xa, ya, xb, yb, ms) => {
      const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
      const top = Math.min(ya, yb, ...box.filter((r) => dx(r) + r.width / 2 > lo && dx(r) - r.width / 2 < hi && dy(r) + r.height > Math.min(ya, yb)).map(dy));
      const arc = (ya + yb) / 2 - (top - lift);
      const ease = yb > ya ? (p) => 1 - (1 - p) * (1 - p) : yb < ya ? (p) => p * p : (p) => p;
      path(ms, HOP_STEPS, (p) => ({ x: xa + (xb - xa) * ease(p), y: ya + (yb - ya) * p - arc * 4 * p * (1 - p) }));
    };
    for (let i = start; i < LAST; i++) {
      const a = box[i], b = box[i + 1];
      const xa = dx(a), ya = dy(a), xb = dx(b), yb = dy(b);
      if (sameRow(a, b)) hop(xa, ya, xb, yb, bars[i].nextElementSibling === bars[i + 1] ? HOP_MS : GAP_HOP_MS);
      else {
        frames.push({ at: t + CROUCH_MS * 0.6, x: xa, y: ya, sx: 1.12, sy: 0.82 });
        t += CROUCH_MS;
        frames.push({ at: t, x: xa, y: ya, sx: 1.12, sy: 0.82 });
        const ceiling = foot.closest("footer").getBoundingClientRect().top - origin.top + foot.offsetHeight + GAP;
        const apex = Math.max(Math.min(ya, ...box.filter((r) => sameRow(r, a)).map(dy)) - foot.offsetHeight * LEAP_RISE, ceiling);
        const pull = (Math.sqrt(ya - apex) + Math.sqrt(yb - apex)) ** 2 / 4;
        path(LEAP_MS, LEAP_STEPS, (p) => {
          const kick = Math.max(0, 1 - p / 0.25);
          return { x: xa + (xb - xa) * p, y: ya + (yb - ya) * p - pull * 4 * p * (1 - p), sx: 1 - 0.06 * kick, sy: 1 + 0.08 * kick };
        });
      }
      frames.push({ at: t + LAND_MS / 2, x: xb, y: yb, sx: 1.08, sy: 0.9 });
      t += LAND_MS;
      frames.push({ at: t, x: xb, y: yb, sx: 1, sy: 1 });
    }
    hopAnim = foot.animate(frames.map((f) => ({ offset: f.at / t, translate: `${f.x.toFixed(1)}px ${f.y.toFixed(1)}px`, scale: `${f.sx} ${f.sy}` })), { duration: t, easing: "linear" });
    footState = "hop";
    const anim = hopAnim;
    anim.onfinish = () => {
      if (hopAnim !== anim) return;
      hopAnim = null;
      fromBar = LAST;
      if (footState === "hop") footState = "rest";
    };
  }
  function footer(active, h, box) {
    if (!active) {
      stopHop();
      fromBar = 0;
      footState = calm() ? "rest" : "wait";
      foot.classList.toggle("is-waiting", footState === "wait");
      return;
    }
    if (h >= 1) {
      if (footState === "wait") {
        if (hopAnim) {
          hopAnim.play();
          footState = "hop";
        } else startHop(fromBar, box);
      }
      foot.classList.remove("is-waiting");
      return;
    }
    if (footState !== "wait") {
      if (hopAnim) hopAnim.pause();
      footState = "wait";
      foot.classList.add("is-waiting");
    }
    if (h <= 0) {
      stopHop();
      fromBar = 0;
    }
  }

  const lineOffset = () => {
    const before = getComputedStyle(lineHost, "::before");
    return parseFloat(before.left) + parseFloat(before.width) / 2;
  };
  const walkerWidth = () => parseFloat(getComputedStyle(walker).width);
  let offset = lineOffset();
  let walkerW = walkerWidth();
  addEventListener("resize", () => { offset = lineOffset(); walkerW = walkerWidth(); if (hopAnim) hopAnim.finish(); });
  for (const type of ["focus", "blur"]) pet.addEventListener(type, queueScroll);
  document.addEventListener("tas:motion", queueScroll);

  onScroll(
    () => {
      const mark = innerHeight * THREAD_MARK;
      const st = stage.getBoundingClientRect();
      const host = lineHost.getBoundingClientRect();
      const ballBox = footBall.getBoundingClientRect();
      const holder = pet.offsetParent;
      const base = holder.getBoundingClientRect();
      const from = {
        x: base.left + holder.clientLeft + pet.offsetLeft + pet.offsetWidth / 2,
        y: base.top + holder.clientTop + pet.offsetTop + pet.offsetHeight,
        k: pet.offsetWidth / walkerW,
        span: pet.offsetHeight * HANDOFF_CAT_HEIGHTS,
      };
      const inSection = sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mark && r.bottom > mark; });
      const contentLeft = { hero: win.getBoundingClientRect().left, page: lane.getBoundingClientRect().left };
      const box = bars.map((b) => b.getBoundingClientRect());
      const pausedAt = hopAnim ? getComputedStyle(foot).translate.split(" ").map(parseFloat) : null;
      const feet = { box, at: pausedAt, w: foot.offsetWidth, lift: foot.offsetHeight, span: box[0].height / 2, rise: foot.offsetTop + foot.offsetHeight, end: scrollY >= root.scrollHeight - innerHeight - 1 };
      return { mark, st, hostLeft: host.left, contentLeft, ballY: ballBox.top + ballBox.height / 2, from, scrolled: scrollY, section: inSection?.id ?? "", held: pet.matches(":focus-visible"), feet };
    },
    ({ mark, st, hostLeft, contentLeft, ballY, from, scrolled, section, held, feet }) => {
      const past = Math.min(mark - from.y, scrolled);
      const active = past > 0 && !held && !calm();
      const h = !active ? 0 : feet.end ? 1 : Math.min(Math.max((mark - ballY) / feet.span, 0), 1);
      footer(active, h, feet.box);
      const shown = active && h < 1;
      walking = shown;
      if (walker.hidden === shown) walker.hidden = !shown;
      pet.classList.toggle("is-away", active);
      if (!shown) return;
      heroSay.classList.remove("is-on");
      const t = Math.min(past / from.span, 1);
      const e = t * t * (3 - 2 * t);
      const y0 = from.y + past;
      const y = Math.min(y0 + (mark - y0) * e, ballY);
      const yx = y < st.bottom ? yarnX(y - st.top) : null;
      const lineX = yx === null ? hostLeft + offset : st.left + yx;
      const right = (yx === null ? contentLeft.page : contentLeft.hero) - GAP - walkerW / 2;
      const target = Math.max(Math.min(lineX, right), walkerW / 2 + EDGE);
      const x0 = Math.max(from.x + (target - from.x) * e, walkerW / 2);
      const bar = feet.at ? feet.box[LAST] : feet.box[fromBar];
      const j = h * h * (3 - 2 * h);
      const fx = bar.left + bar.width / 2 + (feet.at ? feet.at[0] : 0);
      const fy = bar.top + feet.rise + (feet.at ? feet.at[1] || 0 : 0);
      let x, yj;
      if (fy <= feet.box[0].bottom) {
        const lo = Math.min(x0, fx) - feet.w / 2, hi = Math.max(x0, fx) + feet.w / 2;
        const peak = Math.min(y, fy, ...feet.box.filter((b) => b.right > lo && b.left < hi && b.bottom > Math.min(y, fy)).map((b) => b.top + feet.rise)) - feet.lift * HOP_LIFT;
        const u = Math.min(j / LEAP_SPLIT, 1), v = Math.max((j - LEAP_SPLIT) / (1 - LEAP_SPLIT), 0);
        x = x0 + (fx - x0) * u;
        yj = j < LEAP_SPLIT ? y + (peak - y) * u * (2 - u) : peak + (fy - peak) * v * v;
      } else {
        const floor = Math.min(...feet.box.filter((b) => Math.abs(b.bottom - feet.box[0].bottom) >= 1).map((b) => b.top)) + feet.rise;
        const side = Math.min(x0, feet.box[0].left - feet.w / 2);
        const legs = [[x0, y], [side, floor], [fx, floor], [fx, fy]];
        const lens = legs.slice(1).map((q, i) => Math.hypot(q[0] - legs[i][0], q[1] - legs[i][1]));
        let d = j * lens.reduce((a, b) => a + b, 0), k = 0;
        while (k < lens.length - 1 && d > lens[k]) d -= lens[k++];
        const q = lens[k] ? d / lens[k] : 1;
        x = legs[k][0] + (legs[k + 1][0] - legs[k][0]) * q;
        yj = legs[k][1] + (legs[k + 1][1] - legs[k][1]) * q;
      }
      const at = `${Math.round(x)}px ${Math.round(yj)}px`;
      if (walker.style.translate !== at) walker.style.translate = at;
      const k = ((from.k + (1 - from.k) * e) * (1 - j) + (feet.w / walkerW) * j).toFixed(3);
      if (walker.style.getPropertyValue("--k") !== k) walker.style.setProperty("--k", k);
      walker.classList.add("is-walking");
      clearTimeout(idleTimer);
      if (section !== current) current = section;
      idleTimer = setTimeout(() => {
        walker.classList.remove("is-walking");
        if (current && !said.has(current) && !walker.hidden && say(M.lines[current])) said.add(current);
      }, IDLE_MS);
    },
  );
}

function setupFilm(film) {
  const video = film.querySelector("video");
  const list = film.querySelector(".film__chapters");
  const buttons = [...list.querySelectorAll("[data-at]")];
  const starts = buttons.map((b) => Number(b.dataset.at));
  let current = -1;
  function mark(i) {
    if (i === current) return;
    current = i;
    buttons.forEach((b, j) => {
      if (j === i) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    if (i < 0 || list.scrollWidth <= list.clientWidth) return;
    const b = buttons[i];
    list.scrollTo({ left: b.offsetLeft - (list.clientWidth - b.offsetWidth) / 2, behavior: calm() ? "instant" : "smooth" });
  }
  function follow() {
    if (video.seeking) return;
    mark(starts.findLastIndex((t) => t <= video.currentTime));
  }
  for (const type of ["timeupdate", "seeked"]) video.addEventListener(type, follow);
  buttons.forEach((b, i) => b.addEventListener("click", () => {
    mark(i);
    if (video.readyState) video.currentTime = starts[i];
    else video.addEventListener("loadedmetadata", () => { video.currentTime = starts[i]; }, { once: true });
    video.play().catch(() => {});
  }));
  list.hidden = false;
}

function setupPrint() {
  if (CSS.supports("selector(::details-content)")) return;
  const items = [...document.querySelectorAll(".faq details, .film__text")];
  let opened = [];
  addEventListener("beforeprint", () => {
    opened = items.filter((d) => !d.open);
    opened.forEach((d) => { d.open = true; });
  });
  addEventListener("afterprint", () => {
    opened.forEach((d) => { d.open = false; });
    opened = [];
  });
}

function setupGlide() {
  const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!target) return;
    if (!target.matches(FOCUSABLE)) {
      target.tabIndex = -1;
      target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
    }
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop);
    if (Math.abs(target.getBoundingClientRect().top - pad) < 1) return;
    const y0 = scrollY;
    root.dataset.glide = "";
    addEventListener("scrollend", () => delete root.dataset.glide, { once: true });
    requestAnimationFrame(() => requestAnimationFrame(() => { if (scrollY === y0) delete root.dataset.glide; }));
  });
}

function setupMenu() {
  const menu = document.querySelector(".menu");
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) menu.open = false; });
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });
  menu.addEventListener("keydown", (e) => { if (e.key === "Escape") { menu.open = false; menu.querySelector("summary").focus(); } });
}

function setupMotion() {
  const btn = document.querySelector("[data-motion-toggle]");
  const note = document.getElementById(btn.getAttribute("aria-describedby"));
  const base = note.textContent;
  function reflect() {
    btn.setAttribute("aria-pressed", String(!calm()));
    btn.setAttribute("aria-disabled", String(reduced.matches));
    note.textContent = reduced.matches ? btn.dataset.reduced : base;
  }
  function changed() {
    reflect();
    document.dispatchEvent(new Event("tas:motion"));
  }
  btn.addEventListener("click", () => {
    if (reduced.matches) return;
    const still = root.dataset.motion !== "still";
    if (still) root.dataset.motion = "still";
    else delete root.dataset.motion;
    try { localStorage.setItem("tas:motion", still ? "still" : "on"); } catch {}
    changed();
  });
  reduced.addEventListener("change", changed);
  reflect();
}

setupGlide();
setupCopy();
setupTheme();
setupMotion();
const sound = setupSound();
setupLang();
setupMenu();
document.querySelectorAll("[data-replay]").forEach(setupReplay);
document.querySelectorAll("[data-flow]").forEach(setupFlow);
document.querySelectorAll(".inst").forEach(setupTools);
document.querySelectorAll("[data-checker]").forEach(setupChecker);
document.querySelectorAll("[data-eval]").forEach(setupEval);
document.querySelectorAll("[data-chart]").forEach(setupChart);
document.querySelectorAll("[data-film]").forEach(setupFilm);
setupThread();
setupCount();
setupMagnetic();
setupSpotlight();
setupMascot(sound);
setupPrint();
