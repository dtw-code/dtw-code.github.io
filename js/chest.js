/* =============================================================
   Loot chests: a 3D box of CSS faces with pixel textures painted
   on canvas (iron-banded oak with an emerald lock). The lid is
   hinged at the back and swings open on click.
============================================================= */
(function () {
  "use strict";

  // Texel grid (classic block-chest proportions): 14 wide, base 10 tall, lid 5 tall.
  const T = { w: 14, base: 10, lid: 5 };

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  const OAK = ["#a8763a", "#9a6b31", "#b3823f", "#8d6029"];
  const GRAIN = "#7b5224";
  const SEAM = "#5b3b18";
  const EDGE = "#2f1f0c";
  const EDGE_HI = "#c4904b";

  // Oak planks with a dark outline. `rows` = planks run left→right (else top→bottom).
  function face(w, h, opts) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    const r = rng(opts.seed || 1);
    const set = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };
    const band = 4;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const along = opts.vertical ? x : y;
        const pos = (along + (opts.offset || 0)) % band;
        let col = pos === band - 1 ? SEAM : OAK[(Math.floor((along + (opts.offset || 0)) / band) + (r() < 0.25 ? 1 : 0)) % 3];
        if (pos !== band - 1 && r() < 0.1) col = GRAIN;
        if (pos === 0 && r() < 0.5) col = OAK[2];
        set(x, y, col);
      }
    }
    // short grain streaks
    for (let i = 0; i < Math.floor((w * h) / 18); i++) {
      const x = Math.floor(r() * (w - 3)) + 1, y = Math.floor(r() * (h - 2)) + 1;
      const len = 2 + Math.floor(r() * 3);
      for (let k = 0; k < len; k++) {
        if (opts.vertical) { if (y + k < h - 1) set(x, y + k, GRAIN); }
        else if (x + k < w - 1) set(x + k, y, GRAIN);
      }
    }
    // outline + a soft highlight just inside the top-left
    for (let x = 0; x < w; x++) { set(x, 0, EDGE); set(x, h - 1, EDGE); }
    for (let y = 0; y < h; y++) { set(0, y, EDGE); set(w - 1, y, EDGE); }
    for (let x = 1; x < w - 1; x++) if (r() < 0.6) set(x, 1, EDGE_HI);
    // lid underside edge reads as the dark seam between lid and base
    if (opts.seamBottom) for (let x = 0; x < w; x++) set(x, h - 1, "#1c1207");
    return c.toDataURL();
  }

  let cache;
  function textures() {
    if (cache) return cache;
    cache = {
      baseFront: face(T.w, T.base, { seed: 3, offset: 1 }),
      baseSide: face(T.w, T.base, { seed: 7, offset: 1 }),
      baseBack: face(T.w, T.base, { seed: 11, offset: 1 }),
      lidFront: face(T.w, T.lid, { seed: 13, offset: 0, seamBottom: true }),
      lidSide: face(T.w, T.lid, { seed: 17, offset: 0, seamBottom: true }),
      lidBack: face(T.w, T.lid, { seed: 19, offset: 0, seamBottom: true }),
      top: face(T.w, T.w, { seed: 23, vertical: true }),
      under: face(T.w, T.w, { seed: 29 }),
    };
    return cache;
  }

  // ---- Optional: the game's own chest texture -----------------------------
  // Put the Java Edition entity texture (64×64 "normal.png") at
  // assets/textures/chest.png and the chests use it instead of the drawn one.
  // Each entry is [x, y, width, height, flipX, flipY] on that sheet. The
  // in-game model is drawn upside down, so the side faces are flipped.
  // Embedded copy of assets/textures/chest.png: a data URL never taints the
  // canvas, so the real texture also works when the page is opened from disk.
  const ATLAS_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAAAt1BMVEUAAADNzc3CwsKlpaWRkZGGhoareS2kcienbh92dnaiayOVbC6QZiqPaR2SYyOOYSaLYiSEYi9/XyKFXB+CWyaIWRl3WjB5WCVzVi51VCl3UBxpUilzTx5hSSdhQRZUPhZGPjJFPTFFPC9EPDBBOy9FNRo3MSc2MCY4LyU2LyU1LyZILAAzLiUyLSZEKQBDJwBDJgAsJx8sJx45JgArJh8sJR0qJR4qJR0oJB0nIx4hHRcfHBcAAACxS+QpAAAAAXRSTlMAQObYZgAAAj9JREFUeNrtlV2T0yAYhVPrvmQDCRbd+lFt49qyS8CkNm6zfvz/3yXQiYSZdvtavfAiZyid5+bAHOAkSSbTyTTp1an7qrqvlFLV58rElBzX9fVzO3qSMyEodYPRmYzppMHUjp4k1brVrVNNpaQAOeROhJ4yuLp6ZkdPijfb7bZx2nKleJplWeqUcXXCYDqd2NGTZLXWfv26ZkYyAuDXJ4SZBCMj2lbXtXVotDBG5DkQYh1SECgDn0HTautRa2pcBmkO1oMAxRmoYnvIwM6FUkV2yMDOhULuoNY+hEZrdwoEfAgpAJXIDNzm29qqdRm4zefEKsdm4EL0N6GpmZQuRH8TUsJwO6h4Y9VnUPHU6s8ymBWMCScmZiYmlMFXY4yUd0Y6PcaUHNcPY+6sjLSTWg/JHKPdbvfFU1iTsUII/+SEKM/Sarl67Sk0gEuoz+rTWbpZrW48Jb0eISUA7sZblUOCo/Ti5YHC1Smd1h/tb70u8ZREurTSglCVhlFcYpL+/C2KM4hLTPFgwBXKIC4xyYIBstLiEjMiGAicQVxiUQY4g7jEVBEM0JUWSuyiU4hK7JIM4hKTAwNkpcUlVvFg8B9X2vf9t33XdfuH/f6h6/AU1pxRJmhfW0OiT1IwoCR3ghwASjyFCuFZH3ua3g4pe5JCJzJCnLN/ACWegoGA1D9fsPMaT8GA+qcH7vZDiaeQwSvOeVEU3Ol2SMUxerdcvvcUTmE+n79dLBb27828PEubzeaDp7//No4aNWrUqH+vXxZiq7hcMskHAAAAAElFTkSuQmCC";
  const ATLAS = {
    // lid: 14×5×14 box at (0,0)
    lidTop:   [28, 0, 14, 14, false, true],
    lidUnder: [14, 0, 14, 14, false, true],
    lidRight: [0, 14, 14, 5, false, true],
    lidBack:  [14, 14, 14, 5, false, true],
    lidLeft:  [28, 14, 14, 5, false, true],
    lidFront: [42, 14, 14, 5, false, true],
    // base: 14×10×14 box at (0,19)
    baseInside: [28, 19, 14, 14, false, true],
    baseRight: [0, 33, 14, 10, false, true],
    baseBack:  [14, 33, 14, 10, false, true],
    baseLeft:  [28, 33, 14, 10, false, true],
    baseFront: [42, 33, 14, 10, false, true],
    // latch: 2×4×1 box at (0,0); its front face
    latch: [1, 1, 2, 4, false, true],
  };

  function crop(img, [x, y, w, h, fx, fy]) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.translate(fx ? w : 0, fy ? h : 0);
    ctx.scale(fx ? -1 : 1, fy ? -1 : 1);
    ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
    return c.toDataURL();
  }

  let usingAtlas = false;
  // Resolves once the textures are known (game sheet if present, else drawn).
  const ready = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const k = img.naturalWidth / 64; // allow 128/256 resource packs
        const g = (e) => crop(img, e.map((v, i) => (i < 4 ? v * k : v)));
        cache = {
          baseFront: g(ATLAS.baseFront), baseSide: g(ATLAS.baseRight), baseSideL: g(ATLAS.baseLeft), baseBack: g(ATLAS.baseBack),
          lidFront: g(ATLAS.lidFront), lidSide: g(ATLAS.lidRight), lidSideL: g(ATLAS.lidLeft), lidBack: g(ATLAS.lidBack),
          top: g(ATLAS.lidTop), under: g(ATLAS.lidUnder), latch: g(ATLAS.latch), inside: g(ATLAS.baseInside),
        };
        usingAtlas = true;
      } catch (e) { /* e.g. opened from file:// — keep the drawn texture */ }
      resolve();
    };
    img.onerror = () => resolve();
    img.src = ATLAS_URL;
  });

  function markup() {
    const t = textures();
    const f = (cls, url, extra = "") => `<div class="chest-face ${cls}"${url ? ` style="background-image:url(${url})"` : ""}>${extra}</div>`;
    return `<span class="chest" aria-hidden="true">
      <span class="chest-shadow"></span>
      <span class="chest-scene">
        <div class="chest-box chest-base">
          ${f("cf-front", t.baseFront)}${f("cf-right", t.baseSide)}${f("cf-left", t.baseSideL || t.baseSide)}${f("cf-back", t.baseBack)}
          ${f("cf-top chest-inside" + (t.inside ? " is-textured" : ""), t.inside || "")}
        </div>
        <div class="chest-box chest-lid">
          ${f("cf-front", t.lidFront, `<span class="chest-latch${t.latch ? " is-textured" : ""}"${t.latch ? ` style="background-image:url(${t.latch})"` : ""}></span>`)}${f("cf-right", t.lidSide)}${f("cf-left", t.lidSideL || t.lidSide)}${f("cf-back", t.lidBack)}
          ${f("cf-top", t.top)}${f("cf-bottom", t.under)}
        </div>
      </span>
      <span class="chest-sparks"></span>
    </span>`;
  }

  // Pixel sparks that pop out of the chest when it opens.
  function burst(chestEl) {
    const host = chestEl.querySelector(".chest-sparks");
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#e4bd66", "#fff3b0", "#c4904b", "#ffffff"];
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("i");
      const size = 4 + Math.floor(Math.random() * 3) * 2;
      s.style.cssText = `width:${size}px;height:${size}px;background:${cols[i % cols.length]}`;
      host.appendChild(s);
      const dx = (Math.random() - 0.5) * 150;
      const dy = -60 - Math.random() * 90;
      s.animate(
        [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 180}deg)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${dx * 1.2}px, ${dy + 30}px) rotate(200deg)`, opacity: 0 },
        ],
        { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.2,.8,.3,1)" }
      ).onfinish = () => s.remove();
    }
  }

  const sfx = {
    open: () => window.SFX && SFX.play("open"),
    close: () => window.SFX && SFX.play("close"),
  };

  window.Chest = { markup, burst, sfx, ready, get textured() { return usingAtlas; } };
})();
