/* =============================================================
   Pixel art, drawn in code (no image files).
   Every scene is painted on a tiny canvas and scaled up with
   image-rendering: pixelated.
============================================================= */
(function () {
  "use strict";

  // ---- helpers ---------------------------------------------------------
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s += 0x6d2b79f5;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;

  function px(ctx, x, y, c, w = 1, h = 1) {
    ctx.fillStyle = c;
    ctx.fillRect(x | 0, y | 0, w, h);
  }

  // Banded, ordered-dithered vertical gradient through `stops`.
  function sky(ctx, W, H, stops, until = H) {
    const n = stops.length - 1;
    for (let y = 0; y < until; y++) {
      const t = (y / until) * n;
      const i = Math.min(n - 1, Math.floor(t));
      const f = t - i;
      for (let x = 0; x < W; x++) {
        px(ctx, x, y, f > dither(x, y) ? stops[i + 1] : stops[i]);
      }
    }
  }

  // A ridge line: smooth sum of sines plus a little noise.
  function ridge(r, W, base, amp, freq) {
    const p1 = r() * 10, p2 = r() * 10, p3 = r() * 10;
    const out = [];
    for (let x = 0; x < W; x++) {
      const v =
        Math.sin(x * freq + p1) * 0.55 +
        Math.sin(x * freq * 2.3 + p2) * 0.3 +
        Math.sin(x * freq * 5.1 + p3) * 0.15;
      out.push(Math.round(base - v * amp));
    }
    return out;
  }

  function fillRidge(ctx, H, line, color, edge) {
    for (let x = 0; x < line.length; x++) {
      px(ctx, x, line[x], color, 1, H - line[x]);
      if (edge) px(ctx, x, line[x], edge);
    }
  }

  function blossomTree(ctx, r, x, y, s, pal) {
    // trunk
    for (let i = 0; i < s * 3; i++) px(ctx, x + (i > s * 2 ? 1 : 0), y - i, pal.trunk, 2, 1);
    // canopy: a few overlapping blobs
    const cy = y - s * 3;
    const blobs = 4 + Math.floor(r() * 3);
    for (let b = 0; b < blobs; b++) {
      const bx = x + Math.round((r() - 0.5) * s * 3.2);
      const by = cy + Math.round((r() - 0.6) * s * 1.6);
      const rad = s * (0.9 + r() * 0.7);
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad * 1.3; dx <= rad * 1.3; dx++) {
          if ((dx * dx) / 1.69 + dy * dy > rad * rad) continue;
          const shade = dy > rad * 0.35 ? pal.leafDark : dy < -rad * 0.4 ? pal.leafLight : pal.leaf;
          const speck = r() < 0.06 ? pal.leafLight : shade;
          px(ctx, bx + dx, by + dy, speck);
        }
      }
    }
  }

  function pine(ctx, x, y, h, c1, c2) {
    px(ctx, x, y - 2, "#2a1a10", 1, 3);
    for (let i = 0; i < h; i++) {
      const w = Math.floor((i / h) * (h * 0.42)) + 1;
      const yy = y - 2 - h + i;
      px(ctx, x - w, yy, c1, w * 2 + 1, 1);
      if (i % 3 === 2) px(ctx, x - w, yy, c2, w + 1, 1);
    }
  }

  function grassTufts(ctx, r, W, line, colors, density) {
    for (let x = 0; x < W; x++) {
      if (r() < density) {
        const h = 1 + Math.floor(r() * 3);
        px(ctx, x, line[x] - h, colors[Math.floor(r() * colors.length)], 1, h);
      }
    }
  }

  function flowers(ctx, r, W, line, cols, density, depth) {
    for (let x = 0; x < W; x++) {
      if (r() < density) {
        const yy = line[x] + Math.floor(r() * depth);
        px(ctx, x, yy, cols[Math.floor(r() * cols.length)]);
      }
    }
  }

  function clouds(ctx, r, W, y0, y1, n, c1, c2) {
    for (let i = 0; i < n; i++) {
      const cx = Math.floor(r() * W), cy = y0 + Math.floor(r() * (y1 - y0));
      const len = 10 + Math.floor(r() * 22);
      px(ctx, cx, cy, c1, len, 2);
      px(ctx, cx + 3, cy - 1, c1, Math.floor(len * 0.6), 1);
      px(ctx, cx + 6, cy - 2, c1, Math.floor(len * 0.3), 1);
      px(ctx, cx + 1, cy + 2, c2, len - 2, 1);
    }
  }

  // ---- Cover scenes (256 x 64) ----------------------------------------
  const COVER_W = 256, COVER_H = 64;

  function sceneDusk(ctx) {
    const r = rng(11);
    const W = COVER_W, H = COVER_H;
    sky(ctx, W, H, ["#2b1d48", "#5a2e63", "#a2466b", "#e57a5f", "#f7b267"], 44);
    px(ctx, 0, 44, "#f7b267", W, H - 44);
    // sun
    const sx = 168, sy = 34;
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
      const d = dx * dx + dy * dy;
      if (d <= 81) px(ctx, sx + dx, sy + dy, d < 50 ? "#fff1c1" : "#ffd98a");
    }
    clouds(ctx, r, W, 8, 26, 7, "#c76b7c", "#8a3f68");
    const far = ridge(r, W, 38, 5, 0.035);
    fillRidge(ctx, H, far, "#6b3a6e", "#7e4a7b");
    const mid = ridge(r, W, 46, 4, 0.05);
    fillRidge(ctx, H, mid, "#3f5a3a", "#5d7c45");
    const near = ridge(r, W, 55, 3, 0.07);
    fillRidge(ctx, H, near, "#4f7a33", "#8fbf4a");
    // dithered grass texture
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (y > near[x] + 1 && dither(x, y) > 0.82) px(ctx, x, y, "#5f8d3a");
    }
    const pal = { trunk: "#3a2418", leaf: "#e58fb8", leafLight: "#ffc1dc", leafDark: "#b45a8f" };
    [[22, 4], [58, 3], [96, 5], [132, 3], [205, 4], [238, 3]].forEach(([x, s]) =>
      blossomTree(ctx, r, x, mid[x] + 1, s, pal)
    );
    grassTufts(ctx, r, W, near, ["#a8d65a", "#78a83e"], 0.5);
    flowers(ctx, r, W, near, ["#ffd1e6", "#ffffff", "#ff8fb8", "#f7d64a"], 0.12, 9);
    // falling petals
    for (let i = 0; i < 40; i++) px(ctx, r() * W, r() * 50, r() < 0.5 ? "#ffc1dc" : "#f59ac3");
  }

  function sceneNight(ctx) {
    const r = rng(29);
    const W = COVER_W, H = COVER_H;
    sky(ctx, W, H, ["#05070f", "#0b1330", "#16234d", "#24356a"], 40);
    for (let i = 0; i < 90; i++) px(ctx, r() * W, r() * 34, r() < 0.15 ? "#ffffff" : "#8fa3d9");
    // moon
    const mx = 52, my = 14;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      if (dx * dx + dy * dy <= 36) px(ctx, mx + dx, my + dy, "#f3efd8");
      if ((dx - 3) * (dx - 3) + (dy + 1) * (dy + 1) <= 22 && dx * dx + dy * dy <= 36) px(ctx, mx + dx, my + dy, "#d9d3b4");
    }
    const far = ridge(r, W, 31, 9, 0.028);
    fillRidge(ctx, H, far, "#1a2448", "#2a3768");
    // lake
    px(ctx, 0, 41, "#0d1735", W, 10);
    for (let y = 41; y < 51; y++) for (let x = 0; x < W; x++) {
      if (dither(x * 3, y) > 0.9) px(ctx, x, y, "#1d2b5a");
    }
    // moon reflection
    for (let y = 42; y < 51; y += 2) px(ctx, mx - 3 + ((y * 7) % 3), y, "#c9c4a8", 6 - ((y - 42) >> 1), 1);
    const shore = ridge(r, W, 54, 2, 0.06);
    fillRidge(ctx, H, shore, "#0c1a14", "#1b3326");
    for (let x = 6; x < W; x += 9 + Math.floor(r() * 10)) pine(ctx, x, shore[x] + 1, 10 + Math.floor(r() * 9), "#0f2a20", "#16392b");
    // fireflies + cabin light
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = 36 + r() * 24;
      px(ctx, x, y, "#e8ff8a");
    }
    // tiny cabin with a warm window
    const cx = 196, cy = shore[196];
    px(ctx, cx, cy - 6, "#2a1a12", 10, 6);
    for (let i = 0; i < 4; i++) px(ctx, cx - 1 + i, cy - 7 - i, "#3a2418", 12 - i * 2, 1);
    px(ctx, cx + 3, cy - 4, "#ffc35a", 2, 2);
    px(ctx, cx + 3, cy + 1, "#5a4520", 2, 3);
  }

  function sceneSunrise(ctx) {
    const r = rng(47);
    const W = COVER_W, H = COVER_H;
    sky(ctx, W, H, ["#7fb5e6", "#a9cfee", "#f2d7c0", "#f7c59f"], 40);
    clouds(ctx, r, W, 6, 22, 8, "#ffffff", "#d6e6f5");
    // peaks with snow
    const peaks = [];
    for (let x = 0; x < W; x++) {
      const p = 18 + Math.abs(((x + 30) % 70) - 35) * 0.6 + Math.sin(x * 0.11) * 2;
      peaks.push(Math.round(p));
    }
    for (let x = 0; x < W; x++) {
      for (let y = peaks[x]; y < H; y++) {
        const snow = y < peaks[x] + 4 + ((x * 7) % 3);
        const shade = ((x + 30) % 70) > 35;
        px(ctx, x, y, snow ? (shade ? "#dfe8f2" : "#ffffff") : shade ? "#5b6f8f" : "#7189ab");
      }
    }
    const mid = ridge(r, W, 42, 4, 0.04);
    fillRidge(ctx, H, mid, "#2f6b5a", "#3f8a6e");
    for (let x = 4; x < W; x += 6 + Math.floor(r() * 8)) pine(ctx, x, mid[x] + 2, 7 + Math.floor(r() * 7), "#1f4d3f", "#2a6150");
    const near = ridge(r, W, 54, 3, 0.06);
    fillRidge(ctx, H, near, "#6aa84f", "#a6d86a");
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (y > near[x] + 1 && dither(x, y) > 0.85) px(ctx, x, y, "#5a9443");
    }
    grassTufts(ctx, r, W, near, ["#b9e27a", "#86c05a"], 0.45);
    flowers(ctx, r, W, near, ["#ffffff", "#f7d64a", "#7fb5ff", "#ff9ab3"], 0.1, 9);
  }

  const SCENES = [
    { name: "Dusk over blossom hills", draw: sceneDusk },
    { name: "Night lake with fireflies", draw: sceneNight },
    { name: "Sunrise peaks", draw: sceneSunrise },
  ];

  function makeCover(i) {
    const c = document.createElement("canvas");
    c.width = COVER_W;
    c.height = COVER_H;
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", SCENES[i].name);
    SCENES[i].draw(c.getContext("2d"));
    return c;
  }

  // ---- Quote banner (256 x 74) -----------------------------------------
  // Evening campsite. The top ~60% is a calm, dark indigo sky with only a few
  // tiny stars, so the white quote on top of it stays easy to read. All the
  // detail (hills, pines, tent, campfire) sits in the bottom third.
  function drawQuote(canvas) {
    const ctx = canvas.getContext("2d");
    const r = rng(83);
    const W = canvas.width, H = canvas.height;
    const HORIZON = 52;

    // sky: deep navy → indigo; warm only right at the horizon, below the text
    sky(ctx, W, H, ["#121633", "#1a1f45", "#232a58", "#2e3466", "#4a3f73", "#8a5a7a", "#d98a6a"], HORIZON);
    // a few small stars, kept away from the centre where the text sits
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(r() * W), y = Math.floor(r() * 30);
      const inText = x > 30 && x < 226 && y > 12 && y < 40;
      if (!inText) px(ctx, x, y, r() < 0.25 ? "#ffffff" : "#8e98c9");
    }
    // thin crescent moon, top right
    const mx = 228, my = 9;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const inMoon = dx * dx + dy * dy <= 16;
      const cut = (dx + 2) * (dx + 2) + (dy - 1) * (dy - 1) <= 12;
      if (inMoon && !cut) px(ctx, mx + dx, my + dy, "#f3ecd2");
    }

    // far hills (cool, low contrast)
    const far = ridge(r, W, 50, 3, 0.03);
    fillRidge(ctx, H, far, "#2b2550", "#3a3265");
    // pine silhouettes on the far ridge
    for (let x = 2; x < W; x += 5 + Math.floor(r() * 7)) {
      pine(ctx, x, far[x] + 2, 6 + Math.floor(r() * 7), "#1e1a3a", "#241f45");
    }
    // near meadow, dusk-lit
    const near = ridge(r, W, 60, 2, 0.05);
    fillRidge(ctx, H, near, "#24402f", "#3a6a45");
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (y > near[x] + 1 && dither(x, y) > 0.82) px(ctx, x, y, "#1e3628");
    }
    grassTufts(ctx, r, W, near, ["#4f8a55", "#3a6a45"], 0.35);

    // tent (left of centre)
    const tx = 92, ty = near[92] + 1;
    for (let i = 0; i < 9; i++) px(ctx, tx - i, ty - 9 + i, i % 2 ? "#c45a3c" : "#d96b45", i * 2 + 1, 1);
    px(ctx, tx - 1, ty - 4, "#2a1410", 3, 4);
    px(ctx, tx, ty - 10, "#5a3a20", 1, 2);

    // campfire
    const fx = 118, fy = near[118] + 1;
    px(ctx, fx - 3, fy, "#5a3a20", 7, 1);
    px(ctx, fx - 2, fy - 1, "#ff8a3d", 5, 1);
    px(ctx, fx - 1, fy - 2, "#ffb347", 3, 1);
    px(ctx, fx, fy - 3, "#ffe08a", 1, 1);
    px(ctx, fx - 1, fy - 3, "#ff8a3d", 1, 1);

    // fireflies low over the meadow
    for (let i = 0; i < 14; i++) px(ctx, Math.floor(r() * W), 54 + Math.floor(r() * 14), "#e8ff8a");

    // framing pines, dark and close, at both edges
    [5, 14, 238, 249].forEach((x) => pine(ctx, x, near[x] + 6, 26 + Math.floor(r() * 8), "#14261c", "#1a3024"));
  }

  // ---- Lantern sprite (14 x 18) ----------------------------------------
  const LANTERN = [
    "....######....",
    "...#ffffff#...",
    "..##########..",
    "..#llllllll#..",
    ".##########.#.",
    ".#ooyyyyyyoo#.",
    ".#oyyhhhhyyo#.",
    ".#oyhhwwhhyo#.",
    ".#oyhwwwwhyo#.",
    ".#oyhwwwwhyo#.",
    ".#oyhhwwhhyo#.",
    ".#oyyhhhhyyo#.",
    ".#ooyyyyyyoo#.",
    ".############.",
    "..#llllllll#..",
    "..##########..",
    "....######....",
    ".....####.....",
  ];
  const LANTERN_PAL = { "#": "#2b2b30", f: "#4a4a52", l: "#5c5c66", o: "#d9822b", y: "#f6b443", h: "#ffd76a", w: "#fff6c9" };

  function drawSprite(canvas, rows, pal) {
    const ctx = canvas.getContext("2d");
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) px(ctx, x, y, pal[ch]); }));
  }

  // ---- Coin sprite (12 x 12) -------------------------------------------
  const COIN = [
    "....####....",
    "..##yyyy##..",
    ".#yyhhhhyy#.",
    ".#yhhyyhhy#.",
    "#yhhy##yhhy#",
    "#yhy#yy#yhy#",
    "#yhy#yy#yhy#",
    "#yhhy##yhhy#",
    ".#yhhyyhhyo#",
    ".#oyhhhhyoo#",
    "..##oooo##..",
    "....####....",
  ];
  const COIN_PAL = { "#": "#5a3a10", y: "#f6c453", h: "#ffe9a3", o: "#c98a2b" };

  // ---- Garden strip ----------------------------------------------------
  const PETALS = [
    ["#ff9ab3", "#ffd1e0"], // pink
    ["#6f8fff", "#b8c8ff"], // blue
    ["#f7d64a", "#fff3a6"], // yellow
    ["#ffffff", "#e6e6e6"], // white
    ["#ff7a59", "#ffc2ae"], // orange
  ];

  // Flowers grow slowly the longer the visitor stays (time is kept for the
  // visit, across pages), new ones sprout now and then, the bee can pollinate
  // them (window.GardenAPI), and snow from weather.js settles on the ground.
  function Garden(canvas) {
    const ctx = canvas.getContext("2d");
    let blades = [], blooms = [], pollen = [], W = 0, H = 44, t = 0, unit = 4;
    let stay = 0; // seconds on the site this visit
    try { stay = +sessionStorage.getItem("gardenStay") || 0; } catch (e) {}
    const startedAt = performance.now() - stay * 1000;
    const staySecs = () => (performance.now() - startedAt) / 1000;

    function bloom(x, h0, hMax, pal, born) {
      return { x, h0, hMax, pal: pal || PETALS[Math.floor(Math.random() * PETALS.length)], p: Math.random() * 6.28, born: born ?? 0 };
    }
    // height now: starts short, grows ~1 texel every 18s up to its max
    const heightOf = (f) => Math.min(f.hMax, f.h0 + Math.floor((staySecs() - f.born) / 18));

    function build() {
      unit = window.innerWidth < 520 ? 3 : 4;
      W = Math.ceil(canvas.clientWidth / unit);
      H = Math.ceil(canvas.clientHeight / unit);
      canvas.width = W;
      canvas.height = H;
      const r = rng(5 + W);
      blades = [];
      blooms = [];
      for (let x = 0; x < W; x++) {
        const n = 1 + Math.floor(r() * 2);
        for (let k = 0; k < n; k++) {
          blades.push({
            x,
            h: 3 + Math.floor(Math.pow(r(), 1.6) * (H * 0.42)),
            c: ["#3f8f2f", "#4fae38", "#62c444", "#2f7426", "#7ad35a"][Math.floor(r() * 5)],
            p: r() * 6.28,
          });
        }
      }
      for (let x = 6; x < W - 6; x += 12 + Math.floor(r() * 26)) {
        const full = Math.floor(H * (0.32 + r() * 0.3));
        blooms.push(bloom(x, Math.max(5, Math.floor(full * 0.6)), Math.min(H - 8, Math.floor(full * 1.3)), PETALS[Math.floor(r() * PETALS.length)], 0));
      }
      draw();
    }

    // a new flower every ~45s on screen, up to a limit
    let nextSprout = 45;
    function maybeSprout() {
      if (staySecs() < nextSprout) return;
      nextSprout = staySecs() + 45;
      if (blooms.length > W / 7) return;
      sprout(4 + Math.floor(Math.random() * (W - 8)));
    }
    function sprout(x) {
      x = Math.max(3, Math.min(W - 4, x));
      if (blooms.some((f) => Math.abs(f.x - x) < 3)) return null;
      const f = bloom(x, 3, Math.floor(H * (0.3 + Math.random() * 0.35)), null, staySecs());
      blooms.push(f);
      return f;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // soil
      const soil = Math.max(4, Math.round(H * 0.12));
      const base = H - soil;
      for (let y = base; y < H; y++) for (let x = 0; x < W; x++) {
        px(ctx, x, y, dither(x, y) > 0.6 ? "#4a2f1c" : "#5e3d24");
      }
      px(ctx, 0, base, "#3c8f2c", W, 1);
      for (const b of blades) {
        const sway = Math.round(Math.sin(t * 0.9 + b.p + b.x * 0.05) * (b.h > 10 ? 1 : 0));
        const half = Math.floor(b.h / 2);
        px(ctx, b.x, base - half, b.c, 1, half);
        px(ctx, b.x + sway, base - b.h, b.c, 1, b.h - half);
      }
      // settled snow: a bumpy white layer that buries the short grass
      const snow = window.WEATHER_SNOW || 0;
      if (snow > 0.02) {
        const depth = snow * 5;
        for (let x = 0; x < W; x++) {
          const bump = ((x * 7) % 5 === 0 ? 1 : 0) + ((x * 13) % 9 === 0 ? 1 : 0);
          const d = Math.round(depth + (depth > 1 ? bump : 0));
          if (d <= 0) continue;
          px(ctx, x, base - d + 1, "#f6fafd", 1, d);
          px(ctx, x, base - d + 1, "#ffffff", 1, 1);
          px(ctx, x, base, "#d7e5f1", 1, 1);
        }
      }
      for (const f of blooms) {
        const h = heightOf(f);
        const sway = Math.round(Math.sin(t * 0.8 + f.p) * 1);
        const top = base - h;
        f._cx = f.x + sway; f._cy = top + 1; // for the bee
        if (h <= 3) { px(ctx, f.x, base - h, "#5fbf45", 1, h); continue; } // a sprout
        px(ctx, f.x, top + 3, "#2f7a26", 1, h - 3);
        px(ctx, f.x + 1, top + Math.floor(h * 0.6), "#3f9a30", 2, 1);
        const cx = f._cx, cy = f._cy;
        px(ctx, cx - 1, cy, f.pal[0], 3, 1);
        px(ctx, cx, cy - 1, f.pal[0], 1, 3);
        px(ctx, cx - 1, cy - 1, f.pal[1]);
        px(ctx, cx, cy, "#f7c948");
        if (snow > 0.5) px(ctx, cx - 1, cy - 2, "#ffffff", 2, 1); // a little snow on top
      }
      // pollen sparkles after the bee visits
      pollen = pollen.filter((p) => p.life > 0);
      for (const p of pollen) {
        px(ctx, p.x, p.y, p.life % 2 ? "#fff3a6" : "#f7c948");
        p.y -= 0.5; p.x += p.dx; p.life--;
      }
    }

    let raf = 0, last = 0, visible = false;
    function loop(ts) {
      raf = requestAnimationFrame(loop);
      if (ts - last < 220) return;
      last = ts;
      t += 0.35;
      maybeSprout();
      draw();
    }

    build();
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 120); });
    const keepStay = () => { try { sessionStorage.setItem("gardenStay", Math.round(staySecs())); } catch (e) {} };
    setInterval(keepStay, 5000);
    window.addEventListener("pagehide", keepStay);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) {
      // Only animate while the garden is on screen.
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (e.isIntersecting && !raf) raf = requestAnimationFrame(loop);
        else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
      }).observe(canvas);
    }

    // For the bee: flower heads in viewport coordinates, and pollination.
    window.GardenAPI = {
      flowers() {
        if (!visible) return [];
        const rc = canvas.getBoundingClientRect();
        const sx = rc.width / W, sy = rc.height / H;
        return blooms
          .map((f, i) => ({ i, x: rc.left + (f._cx + 0.5) * sx, y: rc.top + f._cy * sy, h: heightOf(f) }))
          .filter((f) => f.h > 3 && f.y > 40 && f.y < window.innerHeight - 4);
      },
      flower(i) {
        const f = blooms[i];
        if (!f || !visible || f._cx == null) return null;
        const rc = canvas.getBoundingClientRect();
        return { x: rc.left + (f._cx + 0.5) * (rc.width / W), y: rc.top + f._cy * (rc.height / H) };
      },
      pollinate(i) {
        const f = blooms[i];
        if (!f) return;
        for (let k = 0; k < 6; k++) pollen.push({ x: f._cx, y: f._cy - 1, dx: (Math.random() - 0.5) * 0.8, life: 6 + Math.floor(Math.random() * 5) });
        f.hMax = Math.min(H - 6, f.hMax + 2); // a visited flower grows a little taller
        const side = Math.random() < 0.5 ? -1 : 1;
        sprout(f.x + side * (4 + Math.floor(Math.random() * 6))); // and seeds a neighbour
      },
    };
  }


  // ---- Daytime sky (light mode) ------------------------------------------
  // A fixed layer behind the page: pale blue gradient + big pixel clouds that
  // drift slowly across. Hidden (opacity 0) in dark mode via CSS.
  function cloudSprite(seed) {
    const r = rng(seed);
    const W = 34 + Math.floor(r() * 16), H = 12;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    // build the outline from a few overlapping puffs on a flat base
    const top = new Array(W).fill(H);
    const puffs = 3 + Math.floor(r() * 2);
    for (let p = 0; p < puffs; p++) {
      const cx = Math.floor(((p + 0.5) / puffs) * W + (r() - 0.5) * 4);
      const rad = 3 + Math.floor(r() * 4);
      for (let x = cx - rad * 2; x <= cx + rad * 2; x++) {
        if (x < 1 || x >= W - 1) continue;
        const h = Math.round(Math.sqrt(Math.max(0, rad * rad - ((x - cx) / 2) ** 2)));
        top[x] = Math.min(top[x], H - 3 - h);
      }
    }
    for (let x = 1; x < W - 1; x++) top[x] = Math.min(top[x], H - 3);
    for (let x = 0; x < W; x++) {
      if (top[x] >= H) continue;
      for (let y = top[x]; y < H; y++) {
        const shade = y >= H - 2 ? "#dbe8f3" : y === top[x] ? "#ffffff" : "#f6fafd";
        px(ctx, x, y, shade);
      }
    }
    return c;
  }

  function Sky() {
    if (document.querySelector(".sky")) return;
    const sky = document.createElement("div");
    sky.className = "sky";
    sky.setAttribute("aria-hidden", "true");
    const layout = [
      { top: 6, scale: 7, dur: 210, delay: -40, seed: 3 },
      { top: 22, scale: 5, dur: 260, delay: -170, seed: 9 },
      { top: 41, scale: 8, dur: 190, delay: -110, seed: 17 },
      { top: 63, scale: 5, dur: 300, delay: -240, seed: 26 },
      { top: 14, scale: 4, dur: 320, delay: -280, seed: 31 },
    ];
    layout.forEach((l, i) => {
      const c = cloudSprite(l.seed);
      c.className = "sky-cloud";
      c.style.cssText = `--x:${[8, 62, 30, 78, 45][i]}vw;top:${l.top}vh;width:${c.width * l.scale}px;height:${c.height * l.scale}px;animation-duration:${l.dur}s;animation-delay:${l.delay}s`;
      sky.appendChild(c);
    });
    document.body.prepend(sky);
  }

  window.Pixel = {
    coverCount: SCENES.length,
    makeCover,
    drawQuote,
    drawLantern: (c) => drawSprite(c, LANTERN, LANTERN_PAL),
    drawCoin: (c) => drawSprite(c, COIN, COIN_PAL),
    Garden,
    Sky,
  };
})();
