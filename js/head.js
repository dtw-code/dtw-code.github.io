/* =============================================================
   Avatar: a 3D skeleton-style block head (pixel-art fan
   art, drawn here in code). It idles with a slow sway and turns
   a little to look toward the cursor.
============================================================= */
(function () {
  "use strict";
  const host = document.getElementById("avatarHead");
  if (!host) return;

  // classic skeleton skull: bone greys, dark eye sockets, nose and teeth
  const PAL = {
    a: "#c6c6c6", // bone
    b: "#dcdcdc", // highlight
    c: "#a9a9a9", // shade
    d: "#8c8c8c", // deep shade
    k: "#2e2e2e", // holes
    t: "#f1f1f1", // teeth
  };
  const FACE = [
    "bbabbaab",
    "abaaabba",
    "akkaakka",
    "akkaakka",
    "aaakkaaa",
    "ckkkkkkc",
    "ctktktkc",
    "ccdccdcc",
  ];
  function noise(seed, dark) {
    let s = seed;
    const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    return Array.from({ length: 8 }, () =>
      Array.from({ length: 8 }, () => {
        const v = r();
        if (dark) return v < 0.5 ? "c" : "d";
        return v < 0.5 ? "a" : v < 0.78 ? "c" : "b";
      }).join("")
    );
  }
  function tex(rows) {
    const c = document.createElement("canvas");
    c.width = 8; c.height = 8;
    const ctx = c.getContext("2d");
    rows.forEach((row, y) => [...row].forEach((ch, x) => { ctx.fillStyle = PAL[ch]; ctx.fillRect(x, y, 1, 1); }));
    return c.toDataURL();
  }

  const faces = {
    front: tex(FACE), back: tex(noise(7)), left: tex(noise(11)), right: tex(noise(13)),
    top: tex(noise(17)), bottom: tex(noise(19, true)),
  };
  host.innerHTML = `<div class="head-scene"><div class="head-cube">
    ${Object.entries(faces).map(([k, url]) => `<span class="head-face hf-${k}" style="background-image:url(${url})"></span>`).join("")}
  </div></div>`;
  const cube = host.querySelector(".head-cube");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let tx = -18, ty = 0, rx = -10, ry = -18; // target + current (degrees)
  const set = () => { cube.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`; };
  set();
  if (reduced) return;

  let lastMove = 0;
  window.addEventListener("pointermove", (e) => {
    const r = host.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
    const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
    tx = Math.max(-38, Math.min(38, dx * 90));
    ty = Math.max(-22, Math.min(22, -dy * 60));
    lastMove = performance.now();
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    // idle sway when the cursor hasn't moved for a while (and on touch screens)
    if (now - lastMove > 2500) { tx = -18 + Math.sin(now / 2200) * 14; ty = 4 + Math.sin(now / 1700) * 5; }
    ry += (tx - ry) * 0.08;
    rx += (ty - 10 - rx) * 0.08;
    set();
  }
  requestAnimationFrame(frame);
})();
