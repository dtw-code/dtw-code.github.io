/* =============================================================
   A small 3D block bee that wanders around the viewport.
   Built from six CSS-transformed faces with pixel textures
   painted on canvas. It drifts between random points, hovers,
   turns to face where it is going, and dodges the cursor.
============================================================= */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const PAL = {
    y: "#f5c542", // yellow
    o: "#d89a26", // yellow shade
    k: "#2b2118", // dark stripe
    d: "#1a130d", // darker
    w: "#ffffff", // eye glint
    e: "#1f2b3a", // eye
    p: "#ff9db5", // cheek
    s: "#c9c3b5", // stinger
    a: "#3a2c1e", // antenna
  };
  // Pixel maps (rows top → bottom). '.' = transparent.
  const FACES = {
    front: ["yyyyyyy", "yyyyyyy", "ewyyyew", "eeyyyee", "pyyyyyp", "yyyyyyy", "ooooooo"],
    back: ["kkkkkkk", "yyyyyyy", "yyyyyyy", "kkkkkkk", "yyysyyy", "yyyyyyy", "ooooooo"],
    // sides run front → back (10 wide)
    side: ["yyykkyykky", "yyykkyykky", "yyykkyykky", "yyykkyykky", "yyykkyykky", "yyykkyykky", "oookkookko"],
    top: ["yyyyyyy", "yyyyyyy", "yyyyyyy", "kkkkkkk", "kkkkkkk", "yyyyyyy", "yyyyyyy", "kkkkkkk", "kkkkkkk", "yyyyyyy"].reverse(),
    bottom: ["ooooooo", "ooooooo", "ooooooo", "ddddddd", "ddddddd", "ooooooo", "ooooooo", "ddddddd", "ddddddd", "ooooooo"],
    antennae: [".a...a.", "..a.a..", "......."],
  };

  function tex(rows, flip) {
    const h = rows.length, w = rows[0].length;
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (!PAL[ch]) return;
      ctx.fillStyle = PAL[ch];
      ctx.fillRect(flip ? w - 1 - x : x, y, 1, 1);
    }));
    return c.toDataURL();
  }
  function wingTex() {
    const c = document.createElement("canvas");
    c.width = 7; c.height = 8;
    const ctx = c.getContext("2d");
    const rows = ["..www..", ".wbbbw.", "wbbbbbw", "wbbbbbw", "wbbbbbw", ".wbbbw.", ".wbbw..", "..ww..."];
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      ctx.fillStyle = ch === "w" ? "rgba(255,255,255,0.95)" : "rgba(214,236,255,0.7)";
      ctx.fillRect(x, y, 1, 1);
    }));
    return c.toDataURL();
  }

  const css = `
  .bee{--u:3px;--w:calc(var(--u)*7);--h:calc(var(--u)*7);--d:calc(var(--u)*10);position:fixed;left:0;top:0;z-index:40;width:0;height:0;pointer-events:none;will-change:transform}
  .bee-persp{position:absolute;perspective:600px;filter:drop-shadow(0 6px 4px rgba(0,0,0,.25))}
  .bee-model{position:absolute;transform-style:preserve-3d}
  .bee-face{position:absolute;left:0;top:0;background-size:100% 100%;image-rendering:pixelated}
  .bee-front,.bee-back{width:var(--w);height:var(--h);margin:calc(var(--h)/-2) 0 0 calc(var(--w)/-2);backface-visibility:hidden}
  .bee-front{transform:translateZ(calc(var(--d)/2))}
  .bee-back{transform:rotateY(180deg) translateZ(calc(var(--d)/2))}
  .bee-left,.bee-right{width:var(--d);height:var(--h);margin:calc(var(--h)/-2) 0 0 calc(var(--d)/-2);backface-visibility:hidden}
  .bee-right{transform:rotateY(90deg) translateZ(calc(var(--w)/2))}
  .bee-left{transform:rotateY(-90deg) translateZ(calc(var(--w)/2))}
  .bee-top,.bee-bottom{width:var(--w);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--w)/-2);backface-visibility:hidden}
  .bee-top{transform:rotateX(90deg) translateZ(calc(var(--h)/2))}
  .bee-bottom{transform:rotateX(-90deg) translateZ(calc(var(--h)/2))}
  .bee-ant{width:var(--w);height:calc(var(--u)*3);margin:calc(var(--h)/-2 - var(--u)*3) 0 0 calc(var(--w)/-2);transform:translateZ(calc(var(--d)/2 - var(--u)))}
  .bee-wing{width:calc(var(--u)*7);height:calc(var(--u)*8);margin-top:calc(var(--u)*-4)}
  .bee-wingR{transform-origin:0 50%;animation:beeFlapR .14s ease-in-out infinite alternate}
  .bee-wingL{margin-left:calc(var(--u)*-7);transform-origin:100% 50%;animation:beeFlapL .14s ease-in-out infinite alternate}
  @keyframes beeFlapR{from{transform:translate3d(0,calc(var(--h)/-2),calc(var(--u)*-1)) rotate(-8deg) rotateX(90deg)}to{transform:translate3d(0,calc(var(--h)/-2),calc(var(--u)*-1)) rotate(-40deg) rotateX(90deg)}}
  @keyframes beeFlapL{from{transform:translate3d(0,calc(var(--h)/-2),calc(var(--u)*-1)) rotate(8deg) rotateX(90deg)}to{transform:translate3d(0,calc(var(--h)/-2),calc(var(--u)*-1)) rotate(40deg) rotateX(90deg)}}
  @media (max-width:600px){.bee{--u:2.4px}}
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const el = document.createElement("div");
  el.className = "bee";
  el.setAttribute("aria-hidden", "true");
  const wing = wingTex();
  el.innerHTML = `<div class="bee-persp"><div class="bee-model">
    <span class="bee-face bee-front" style="background-image:url(${tex(FACES.front)})"></span>
    <span class="bee-face bee-back" style="background-image:url(${tex(FACES.back)})"></span>
    <span class="bee-face bee-right" style="background-image:url(${tex(FACES.side)})"></span>
    <span class="bee-face bee-left" style="background-image:url(${tex(FACES.side, true)})"></span>
    <span class="bee-face bee-top" style="background-image:url(${tex(FACES.top)})"></span>
    <span class="bee-face bee-bottom" style="background-image:url(${tex(FACES.bottom)})"></span>
    <span class="bee-face bee-ant" style="background-image:url(${tex(FACES.antennae)})"></span>
    <span class="bee-face bee-wing bee-wingR" style="background-image:url(${wing})"></span>
    <span class="bee-face bee-wing bee-wingL" style="background-image:url(${wing})"></span>
  </div></div>`;
  document.body.appendChild(el);
  const model = el.querySelector(".bee-model");

  // ---- movement --------------------------------------------------------
  const M = 40; // keep this far from the viewport edges
  const W = () => document.documentElement.clientWidth;
  const H = () => window.innerHeight;
  const rand = (a, b) => a + Math.random() * (b - a);

  const s = {
    x: rand(M, W() - M), y: H() - rand(120, 220),
    vx: 0, vy: 0, tx: 0, ty: 0,
    yaw: 0, pitch: 0, hoverUntil: 0, retargetAt: 0,
    flower: null, landed: null,
  };
  function pick(now) {
    s.flower = null;
    // When the garden is on screen, often go and visit a flower.
    const fl = window.GardenAPI ? GardenAPI.flowers() : [];
    if (fl.length && Math.random() < 0.55) {
      const f = fl[Math.floor(Math.random() * fl.length)];
      s.flower = f.i;
      s.tx = f.x; s.ty = f.y - 12;
      s.retargetAt = now + 9000;
      return;
    }
    // Otherwise favour the lower half, but roam everywhere.
    s.tx = rand(M, W() - M);
    s.ty = Math.random() < 0.55 ? rand(H() * 0.5, H() - 70) : rand(M + 40, H() - 70);
    s.retargetAt = now + rand(3500, 7000);
  }
  pick(performance.now());

  let mx = -999, my = -999;
  window.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  window.addEventListener("pointerleave", () => { mx = my = -999; });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(3, (now - last) / 16.67);
    last = now;

    // Heading to a flower: follow it (it sways, and the page may scroll).
    if (s.flower != null) {
      const f = window.GardenAPI && GardenAPI.flower(s.flower);
      if (f) { s.tx = f.x; s.ty = f.y - 12; } else s.flower = null;
    }
    // Sitting on a flower: stay on it until the visit is over.
    if (s.landed != null) {
      const f = window.GardenAPI && GardenAPI.flower(s.landed);
      if (f && now < s.hoverUntil) { s.x += (f.x - s.x) * 0.2; s.y += (f.y - 12 - s.y) * 0.2; s.vx = s.vy = 0; }
      else { s.landed = null; s.hoverUntil = 0; pick(now); }
    }

    // Dodge the cursor.
    const dxm = s.x - mx, dym = s.y - my, dm = Math.hypot(dxm, dym);
    if (dm < 90) {
      s.flower = null; s.landed = null;
      s.tx = Math.max(M, Math.min(W() - M, s.x + (dxm / (dm || 1)) * 220));
      s.ty = Math.max(M, Math.min(H() - 60, s.y + (dym / (dm || 1)) * 160));
      s.hoverUntil = 0;
      s.retargetAt = now + 2500;
    }

    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
    if (now < s.hoverUntil) {
      s.vx *= 0.9; s.vy *= 0.9;
    } else if (s.flower != null && d < 10) {
      // Land, pollinate, and rest a moment.
      s.landed = s.flower; s.flower = null;
      s.hoverUntil = now + rand(2200, 3800);
      if (window.GardenAPI) GardenAPI.pollinate(s.landed);
    } else if ((s.flower == null && d < 14) || now > s.retargetAt) {
      if (Math.random() < 0.6) s.hoverUntil = now + rand(700, 2200);
      pick(now);
    } else {
      const fast = dm < 90 ? 0.26 : 0.07;
      s.vx += (dx / d) * fast * dt;
      s.vy += (dy / d) * fast * dt;
    }
    const max = dm < 90 ? 6 : 2.1;
    const sp = Math.hypot(s.vx, s.vy);
    if (sp > max) { s.vx *= max / sp; s.vy *= max / sp; }
    s.vx *= 0.985; s.vy *= 0.985;
    s.x += s.vx * dt; s.y += s.vy * dt;

    // Face the direction of travel; look at the viewer while hovering.
    const moving = s.landed == null && Math.abs(s.vx) > 0.25;
    const targetYaw = moving ? (s.vx > 0 ? 70 : -70) : 20 * Math.sin(now / 900);
    s.yaw += (targetYaw - s.yaw) * 0.06 * dt;
    s.pitch += (-12 + s.vy * 4 - s.pitch) * 0.08 * dt;

    const bob = s.landed != null ? Math.sin(now / 500) * 0.8 : Math.sin(now / 260) * 3;
    el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${(s.y + bob).toFixed(1)}px, 0)`;
    model.style.transform = `rotateX(${s.pitch.toFixed(1)}deg) rotateY(${s.yaw.toFixed(1)}deg)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener("resize", () => pick(performance.now()));
})();
