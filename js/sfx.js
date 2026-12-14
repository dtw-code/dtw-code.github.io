/* =============================================================
   Sound effects from assets/sounds (click, chest open/close).
   - Every button, link and tab plays the click sound.
   - Same-tab links wait ~150ms so the click is heard before the
     page changes.
   - One site-wide on/off switch, saved in localStorage ("sound").
     Sound is on unless the visitor turned it off.
   Add data-sfx="none" to an element to keep it silent, or
   data-sfx="<name>" to play a different sound.
============================================================= */
(function () {
  "use strict";
  const DIR = "assets/sounds/";
  const ext = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "mp3";
  const FILES = { click: "click", open: "chest-open", close: "chest-close", lantern: "lantern" };
  const VOLUME = { click: 0.5, open: 0.7, close: 0.7, lantern: 0.8 };

  const pool = {};
  for (const [k, f] of Object.entries(FILES)) {
    const a = new Audio(`${DIR}${f}.${ext}`);
    a.preload = "auto";
    pool[k] = a;
  }

  let on = true;
  try { on = localStorage.getItem("sound") !== "off"; } catch (e) {}
  const listeners = [];

  function play(name) {
    if (!on || !pool[name]) return;
    const a = pool[name].cloneNode();
    a.volume = VOLUME[name] ?? 0.6;
    a.play().catch(() => {});
  }
  function set(v) {
    on = !!v;
    try { localStorage.setItem("sound", on ? "on" : "off"); } catch (e) {}
    listeners.forEach((fn) => fn(on));
  }

  // Click sound for every interactive element.
  document.addEventListener(
    "click",
    (e) => {
      const el = e.target.closest("button, a[href], [role='tab'], summary");
      if (!el || el.disabled) return;
      const kind = el.dataset.sfx;
      if (kind === "none") return;
      play(kind && pool[kind] ? kind : "click");

      // Let the click be heard before a same-tab navigation.
      if (
        on && el.tagName === "A" && !e.defaultPrevented && e.button === 0 &&
        !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey &&
        (!el.target || el.target === "_self") && !el.hasAttribute("download")
      ) {
        const url = new URL(el.href, location.href);
        const samePageHash = url.pathname === location.pathname && url.hash;
        if (url.origin === location.origin && !samePageHash) {
          e.preventDefault();
          setTimeout(() => { location.href = url.href; }, 150);
        }
      }
    },
    true
  );

  // Focus rings only for keyboard users: mark the page while a mouse or
  // finger is in use, and clear it as soon as Tab / arrow keys are used.
  const rootEl = document.documentElement;
  rootEl.classList.add("using-pointer");
  window.addEventListener("pointerdown", () => rootEl.classList.add("using-pointer"), true);
  window.addEventListener("keydown", (e) => {
    if (["Tab", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) rootEl.classList.remove("using-pointer");
  }, true);

  window.SFX = {
    play,
    set,
    get on() { return on; },
    onChange: (fn) => listeners.push(fn),
  };
})();
