(function () {
  "use strict";
  const C = window.CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ------------------------------------------------------------------
  // Toast
  // ------------------------------------------------------------------
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-shown");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("is-shown"), 1600);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove(); return ok;
    }
  }

  // ------------------------------------------------------------------
  // Profile
  // ------------------------------------------------------------------
  $("#name").textContent = C.name;
  $("#location").textContent = C.location;
  $("#intro").textContent = C.intro;
  document.title = C.name;

  const ICONS = {
    github: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.6 3.9.3.3.5.8.5 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 0z"/></svg>',
    linkedin: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M1 2.3C1 1.6 1.6 1 2.3 1h11.4c.7 0 1.3.6 1.3 1.3v11.4c0 .7-.6 1.3-1.3 1.3H2.3C1.6 15 1 14.4 1 13.7zM5.2 12.6V6.5H3.2v6.1zm-1-7a1.1 1.1 0 1 0 0-2.3 1.1 1.1 0 0 0 0 2.3zm8.5 7V9.2c0-1.8-1-2.7-2.3-2.7-1 0-1.5.6-1.8 1V6.5H6.6v6.1h2V9.6c0-.8.2-1.6 1.2-1.6s1 .9 1 1.6v3z"/></svg>',
    x: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M12.2 1h2.3L9.5 6.8 15.4 15h-4.6L7.2 10.2 3 15H.7l5.4-6.2L.4 1h4.7l3.3 4.4zm-.8 12.6h1.3L4.4 2.3H3z"/></svg>',
    instagram: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M4.5 1h7A3.5 3.5 0 0 1 15 4.5v7a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 1 11.5v-7A3.5 3.5 0 0 1 4.5 1zm0 1.5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM8 4.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4zm0 1.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zm3.4-2.6a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z"/></svg>',
    email: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M1 3.5C1 2.7 1.7 2 2.5 2h11c.8 0 1.5.7 1.5 1.5v9c0 .8-.7 1.5-1.5 1.5h-11C1.7 14 1 13.3 1 12.5zm1.7.1L8 8l5.3-4.4zM13.5 5 8 9.6 2.5 5v7.5h11z"/></svg>',
  };
  const LABELS = { github: "GitHub", linkedin: "LinkedIn", x: "X", instagram: "Instagram", email: "Email" };
  const socials = Object.entries(C.socials).filter(([, v]) => v);
  if (C.email) socials.push(["email", "mailto:" + C.email]);
  $("#socials").innerHTML = socials
    .map(([k, v]) => `<li><a href="${esc(v)}" ${k === "email" ? "" : 'target="_blank" rel="noopener"'} aria-label="${LABELS[k]}" title="${LABELS[k]}">${ICONS[k]}</a></li>`)
    .join("");

  // ------------------------------------------------------------------
  // Contributions heatmap
  // ------------------------------------------------------------------
  (function contributions() {
    const data = window.CONTRIBUTIONS;
    $("#contribLink").href = C.socials.github || "#";
    if (!data) { $(".contributions").remove(); return; }
    $("#contribTotal").textContent = `${data.total.toLocaleString()} contributions`;
    const grid = $("#contribGrid");
    grid.style.setProperty("--weeks", data.weeks.length);
    const fmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });
    const today = new Date().toISOString().slice(0, 10);
    let html = "";
    data.weeks.forEach((week, wi) => {
      // First column may be partial: pad so weekdays line up.
      if (wi === 0) {
        const dow = new Date(week[0][0] + "T00:00:00").getDay();
        for (let i = 0; i < dow; i++) html += '<i style="visibility:hidden"></i>';
      }
      week.forEach(([date, count, level]) => {
        html += `<i class="l${level}${date === today ? " is-today" : ""}" data-d="${date}" data-c="${count}"></i>`;
      });
    });
    grid.innerHTML = html;

    // Month labels at the first week that starts in a new month.
    const months = $("#contribMonths");
    let lastMonth = -1, out = "";
    data.weeks.forEach((week, wi) => {
      const m = new Date(week[0][0] + "T00:00:00").getMonth();
      if (m !== lastMonth) {
        if (lastMonth !== -1 || new Date(week[0][0] + "T00:00:00").getDate() <= 7) {
          if (wi < data.weeks.length - 2) {
            out += `<span style="left:${((wi / data.weeks.length) * 100).toFixed(2)}%">${new Intl.DateTimeFormat("en", { month: "short" }).format(new Date(week[0][0] + "T00:00:00"))}</span>`;
          }
        }
        lastMonth = m;
      }
    });
    months.innerHTML = out;

    const tip = $("#tooltip");
    grid.addEventListener("mouseover", (e) => {
      const c = e.target.closest("i[data-d]");
      if (!c) return;
      const n = +c.dataset.c;
      tip.textContent = `${n === 0 ? "No" : n} contribution${n === 1 ? "" : "s"} on ${fmt.format(new Date(c.dataset.d + "T00:00:00"))}`;
      const r = c.getBoundingClientRect();
      tip.style.left = r.left + r.width / 2 + "px";
      tip.style.top = r.top + "px";
      tip.classList.add("is-shown");
    });
    grid.addEventListener("mouseleave", () => tip.classList.remove("is-shown"));
    window.addEventListener("scroll", () => tip.classList.remove("is-shown"), { passive: true });

    // On narrow screens start scrolled to the most recent weeks.
    const sc = $("#contribScroll");
    requestAnimationFrame(() => { sc.scrollLeft = sc.scrollWidth; });
  })();

  // ------------------------------------------------------------------
  // Projects
  // ------------------------------------------------------------------
  const GH_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.6 3.9.3.3.5.8.5 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 0z"/></svg>';
  const PLAY_ICON = '<svg viewBox="0 0 11 11" aria-hidden="true" style="width:12px;height:12px"><path fill="currentColor" d="M1 0l10 5.5L1 11z"/></svg>';

  const MOCKS = window.MOCKS;

  function actions(p) {
    const prim = p.primary.action === "game"
      ? `<button class="cta" type="button" data-action="game">${PLAY_ICON}${esc(p.primary.label)}</button>`
      : `<a class="cta" href="${esc(p.primary.url)}" target="_blank" rel="noopener">${GH_ICON}${esc(p.primary.label)}</a>`;
    const sec = p.secondary
      ? `<a class="text-link" href="${esc(p.secondary.url)}" target="_blank" rel="noopener">${esc(p.secondary.label)}<span class="arrow" aria-hidden="true">↗</span></a>`
      : "";
    return `<div class="project-actions">${prim}${sec}</div>`;
  }
  const desc = (p) => `<p class="project-desc">${p.lines.map((l) => `<span>${esc(l)}</span>`).join("")}</p>`;
  const stack = (p) => (p.stack ? `<ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : "");

  function featured(p) {
    return `<article class="card featured ${p.layout.includes("reverse") ? "reverse" : ""}">
      <div class="featured-body">
        <h3 class="project-name">${esc(p.name)}</h3>
        ${desc(p)}${stack(p)}${actions(p)}
      </div>
      <a class="launch" href="${esc(p.repo)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} on GitHub">
        ${MOCKS[p.id] || ""}
        ${p.caption ? `<span class="launch-caption">${esc(p.caption)} ↗</span>` : ""}
      </a>
    </article>`;
  }
  function pairCard(p) {
    return `<article class="card project">
      <a class="shot" href="${esc(p.repo)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} on GitHub">${MOCKS[p.id] || ""}</a>
      <h3 class="project-name">${esc(p.name)}</h3>
      ${desc(p)}${actions(p)}
    </article>`;
  }

  (function renderProjects() {
    let html = "", pair = [];
    const flush = () => { if (pair.length) { html += `<div class="pair">${pair.join("")}</div>`; pair = []; } };
    C.projects.filter((p) => p.home !== false).forEach((p) => {
      if (p.layout === "pair") pair.push(pairCard(p));
      else { flush(); html += featured(p); }
    });
    flush();
    $("#projects").innerHTML = html;
    $("#allProjects").href = C.allProjectsUrl;
  })();

  // ------------------------------------------------------------------
  // Cover carousel
  // ------------------------------------------------------------------
  (function cover() {
    const wrap = $("#coverImages"), dots = $("#coverDots");
    const canvases = [];
    for (let i = 0; i < Pixel.coverCount; i++) {
      const c = Pixel.makeCover(i);
      wrap.appendChild(c);
      canvases.push(c);
      const d = document.createElement("button");
      d.type = "button";
      d.setAttribute("role", "tab");
      d.setAttribute("aria-label", `Cover ${i + 1}`);
      d.addEventListener("click", () => go(i, true));
      dots.appendChild(d);
    }
    let cur = -1, timer;
    function go(i, user) {
      cur = (i + canvases.length) % canvases.length;
      canvases.forEach((c, k) => c.classList.toggle("is-active", k === cur));
      [...dots.children].forEach((d, k) => { d.classList.toggle("is-active", k === cur); d.setAttribute("aria-selected", k === cur); });
      if (user) restart();
    }
    function restart() {
      clearInterval(timer);
      if (!reduced) timer = setInterval(() => !document.hidden && go(cur + 1), 6500);
    }
    wrap.addEventListener("click", () => go(cur + 1, true));
    go(0);
    restart();
  })();

  // ------------------------------------------------------------------
  // Theme (theme button + lantern)
  // ------------------------------------------------------------------
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch (e) {}
    $("#themeBtn").setAttribute("aria-label", t === "dark" ? "Turn the lights on" : "Turn the lights off");
    $('meta[name="theme-color"]').content = t === "dark" ? "#0a0a0a" : "#cfe6f7";
  }
  const toggleTheme = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  $("#themeBtn").addEventListener("click", toggleTheme);
  const lantern = $("#lantern");
  lantern.addEventListener("click", () => {
    lantern.classList.add("is-pulled");
    setTimeout(() => lantern.classList.remove("is-pulled"), 260);
    toggleTheme();
  });
  Pixel.drawLantern($("#lanternCanvas"));

  // ------------------------------------------------------------------
  // Human / Agent
  // ------------------------------------------------------------------
  // Same text as llms.txt (js/profile-text.js); links resolve against this page.
  const agentText = () => window.profileText(C, location.href);
  $("#agentText").textContent = agentText();
  $("#agentCopy").addEventListener("click", async (e) => {
    if (await copy(agentText())) {
      e.currentTarget.textContent = "Copied";
      setTimeout(() => ($("#agentCopy").textContent = "Copy"), 1400);
    }
  });
  document.querySelectorAll(".switch-option").forEach((b) =>
    b.addEventListener("click", () => {
      const mode = b.dataset.mode;
      root.dataset.mode = mode;
      document.querySelectorAll(".switch-option").forEach((o) => {
        const on = o === b;
        o.classList.toggle("is-active", on);
        o.setAttribute("aria-selected", on);
      });
      })
  );

  // ------------------------------------------------------------------
  // Footer email copy
  // ------------------------------------------------------------------
  $("#emailText").textContent = C.email;
  $("#copyright").textContent = `© ${C.year} ${C.name}`;
  $("#emailBtn").addEventListener("click", async () => {
    if (await copy(C.email)) {
      $("#emailBtn").classList.add("is-copied");
      toast("Email copied");
      setTimeout(() => $("#emailBtn").classList.remove("is-copied"), 1600);
    }
  });

  // ------------------------------------------------------------------
  // Coin: flips and switches the background music (3 tracks)
  // ------------------------------------------------------------------
  (function coin() {
    Pixel.drawCoin($("#coinCanvas"));
    const btn = $("#coin"), label = $("#coinCount");
    btn.addEventListener("click", () => {
      btn.classList.remove("is-flipping");
      void btn.offsetWidth;
      btn.classList.add("is-flipping");
      const t = Sound.nextTrack();
      label.textContent = `♪ ${t.index + 1}/${t.total} ${t.name}${SFX.on ? "" : " · sound off"}`;
      label.classList.add("is-shown");
      clearTimeout(btn._t);
      btn._t = setTimeout(() => label.classList.remove("is-shown"), 2000);
    });
  })();

  // ------------------------------------------------------------------
  // Sound: generated ambience (soft wind + sparse pentatonic notes)
  // ------------------------------------------------------------------
  const Sound = (function () {
    let ctx, master, on = false, noteT;
    // Three generated tracks. Each sets the wind, the echo and how notes are played.
    const TRACKS = [
      { name: "Meadow", wind: 420, windVol: 0.22, echo: 0.22, type: "sine", vol: 0.05, dur: 2.4, gap: [1800, 5000], arp: 1,
        scale: [392, 440, 523.25, 587.33, 659.25, 783.99] },
      { name: "Dusk", wind: 300, windVol: 0.15, echo: 0.38, type: "triangle", vol: 0.045, dur: 3.6, gap: [2600, 6000], arp: 2,
        scale: [220, 261.63, 293.66, 329.63, 392, 440] },
      { name: "Lantern Cave", wind: 190, windVol: 0.1, echo: 0.5, type: "sine", vol: 0.038, dur: 1.6, gap: [1400, 3400], arp: 3,
        scale: [293.66, 329.63, 369.99, 440, 493.88, 554.37, 587.33] },
    ];
    let track = 0;
    try { track = Math.min(TRACKS.length - 1, +localStorage.getItem("track") || 0); } catch (e) {}
    let windFilter, windGain, echoIn, echoFb;

    function init() {
      if (ctx) return;
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      // brown-noise wind
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      windFilter = ctx.createBiquadFilter();
      windFilter.type = "lowpass";
      windGain = ctx.createGain();
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
      const lfoG = ctx.createGain(); lfoG.gain.value = 0.08;
      lfo.connect(lfoG).connect(windGain.gain);
      src.connect(windFilter).connect(windGain).connect(master);
      src.start(); lfo.start();
      // soft echo for the notes
      echoIn = ctx.createGain();
      const delay = ctx.createDelay(1); delay.delayTime.value = 0.38;
      echoFb = ctx.createGain();
      const tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 1800;
      echoIn.connect(delay).connect(tone).connect(echoFb).connect(delay);
      tone.connect(master);
      setTrack(track, true);
    }
    // Move the wind and echo to the track's settings (gently).
    function setTrack(i, instant) {
      const T = TRACKS[i], t = ctx.currentTime, k = instant ? 0.01 : 2.5;
      windFilter.frequency.setTargetAtTime(T.wind, t, k / 3);
      windGain.gain.setTargetAtTime(T.windVol, t, k / 3);
      echoIn.gain.setTargetAtTime(0.6, t, k / 3);
      echoFb.gain.setTargetAtTime(T.echo, t, k / 3);
    }
    function tone(freq, dur, vol, type = "sine", dest, delay = 0) {
      if (!ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      const t = ctx.currentTime + delay;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(dest || ctx.destination);
      if (dest === master && echoIn) g.connect(echoIn);
      o.start(t); o.stop(t + dur + 0.05);
    }
    function notes() {
      if (!on) return;
      const T = TRACKS[track];
      const start = Math.floor(Math.random() * (T.scale.length - (T.arp - 1)));
      // 1 note (Meadow), sometimes a pair (Dusk), short rising runs (Lantern Cave)
      const n = T.arp === 2 ? (Math.random() < 0.4 ? 2 : 1) : T.arp;
      for (let k = 0; k < n; k++) {
        const f = T.scale[Math.min(T.scale.length - 1, start + k * (T.arp === 2 ? 2 : 1))];
        tone(f, T.dur, T.vol, T.type, master, k * (T.arp === 3 ? 0.18 : 0.5));
      }
      noteT = setTimeout(notes, T.gap[0] + Math.random() * (T.gap[1] - T.gap[0]));
    }
    function nextTrack() {
      track = (track + 1) % TRACKS.length;
      try { localStorage.setItem("track", track); } catch (e) {}
      if (ctx) {
        setTrack(track);
        if (on) { clearTimeout(noteT); noteT = setTimeout(notes, 900); }
      }
      return { index: track, total: TRACKS.length, name: TRACKS[track].name };
    }
    // The speaker button is the site-wide sound switch (SFX in sfx.js).
    // Ambience can only start after a user gesture, so it waits for the first click.
    function apply(v) {
      on = v;
      const b = $("#soundBtn");
      b.setAttribute("aria-pressed", v);
      b.setAttribute("aria-label", v ? "Turn sound off" : "Turn sound on");
      if (!ctx && !v) return;
      init();
      ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(v ? 0.45 : 0, ctx.currentTime + 0.6);
      clearTimeout(noteT);
      if (v) notes();
    }
    SFX.onChange(apply);
    const b = $("#soundBtn");
    b.setAttribute("aria-pressed", SFX.on);
    b.setAttribute("aria-label", SFX.on ? "Turn sound off" : "Turn sound on");
    window.addEventListener("pointerdown", function first(e) {
      window.removeEventListener("pointerdown", first, true);
      if (SFX.on && !e.target.closest("#soundBtn")) apply(true);
    }, true);
    return {
      toggle: () => SFX.set(!SFX.on),
      nextTrack,
      ok: () => on && [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.2, 0.05, "triangle"), i * 90)),
      bad: () => on && tone(196, 0.3, 0.06, "sawtooth"),
      blip: () => on && tone(660, 0.06, 0.03, "square"),
    };
  })();
  $("#soundBtn").addEventListener("click", Sound.toggle);

  // ------------------------------------------------------------------
  // Flash Sum mini-game (Flash Anzan, like Bundled IQ's Flicker Fomo)
  // ------------------------------------------------------------------
  (function game() {
    const modal = $("#game"), stage = $("#gameStage");
    const ROUNDS = 3, COUNT = 6, FLASH = reduced ? 1100 : 750;
    let score = 0, round = 0, timers = [], lastFocus;
    const best = () => { try { return +localStorage.getItem("flashBest") || 0; } catch (e) { return 0; } };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clear = () => { timers.forEach(clearTimeout); timers = []; };

    function intro() {
      stage.innerHTML = `
        <p>${COUNT} numbers flash one at a time. Add them up in your head, then type the sum. ${ROUNDS} rounds, each a little faster.</p>
        <p style="margin-top:10px">Best: <b style="color:var(--text)">${best()} / ${ROUNDS}</b></p>
        <button class="cta" type="button" id="gameStart" style="margin-top:28px">${PLAY_ICON}Start</button>`;
      $("#gameStart").addEventListener("click", () => { score = 0; round = 0; next(); });
      $("#gameStart").focus();
    }
    function next() {
      round++;
      const nums = Array.from({ length: COUNT }, () => 1 + Math.floor(Math.random() * 9));
      const speed = FLASH - (round - 1) * 120;
      stage.innerHTML = `<div class="game-meta"><span>Round ${round}/${ROUNDS}</span><span>Score ${score}</span></div><div class="game-big" id="gameBig">3</div>`;
      const big = $("#gameBig");
      [2, 1].forEach((n, i) => later(() => (big.textContent = n), (i + 1) * 500));
      nums.forEach((n, i) => {
        later(() => { big.textContent = n; Sound.blip(); }, 1500 + i * speed);
        later(() => (big.textContent = ""), 1500 + i * speed + speed * 0.78);
      });
      later(() => ask(nums), 1500 + COUNT * speed);
    }
    function ask(nums) {
      const sum = nums.reduce((a, b) => a + b, 0);
      stage.innerHTML = `<div class="game-meta"><span>Round ${round}/${ROUNDS}</span><span>Score ${score}</span></div>
        <div class="game-big small">What's the sum?</div>
        <form id="gameForm"><input class="game-input" id="gameInput" inputmode="numeric" autocomplete="off" aria-label="Your answer" /></form>
        <p class="game-result" id="gameResult"></p>`;
      const input = $("#gameInput");
      input.focus();
      $("#gameForm").addEventListener("submit", (e) => {
        e.preventDefault();
        if (input.disabled) return;
        input.disabled = true;
        const ok = +input.value === sum;
        if (ok) score++;
        const res = $("#gameResult");
        res.className = "game-result " + (ok ? "ok" : "bad");
        res.textContent = ok ? "Correct!" : `It was ${sum} (${nums.join(" + ")})`;
        ok ? Sound.ok() : Sound.bad();
        later(round < ROUNDS ? next : end, ok ? 900 : 1900);
      });
    }
    function end() {
      const b = best();
      if (score > b) try { localStorage.setItem("flashBest", score); } catch (e) {}
      stage.innerHTML = `<div class="game-big small">${score} / ${ROUNDS}</div>
        <p style="text-align:center">${score === ROUNDS ? "Perfect. Want a real opponent?" : score > b ? "New best!" : "Your brain will be faster next time."}</p>
        <div style="display:flex;gap:20px;align-items:center;margin-top:28px">
          <button class="cta" type="button" id="gameAgain">Play again</button>
          <a class="text-link" href="https://github.com/dtw-code/math_multiplayer_frontend" target="_blank" rel="noopener">The 1v1 version<span class="arrow">↗</span></a>
        </div>`;
      $("#gameAgain").addEventListener("click", () => { score = 0; round = 0; next(); });
      $("#gameAgain").focus();
    }
    function open() {
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      intro();
    }
    function close() {
      clear();
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus && !document.documentElement.classList.contains("using-pointer")) lastFocus.focus();
      else document.activeElement && document.activeElement.blur();
    }
    $("#playBtn").addEventListener("click", open);
    document.addEventListener("click", (e) => { if (e.target.closest('[data-action="game"]')) open(); });
    modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
  })();

  // ------------------------------------------------------------------
  // Pixel scenes
  // ------------------------------------------------------------------
  Pixel.drawQuote($("#quoteCanvas"));
  Pixel.Sky();
  Pixel.Garden($("#garden"));
})();
