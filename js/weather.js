/* =============================================================
   Weather: light snow by day (light theme), rain at night (dark).
   - Snow builds up slowly: caps on the cards and a layer over the
     garden grow for ~4 minutes, then stay. Rain melts it in ~1 min.
   - Accumulation is kept for the visit (sessionStorage), so it
     carries across pages.
   Publishes:  --snow (px) on <html>  and  window.WEATHER_SNOW (0..1)
============================================================= */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const root = document.documentElement;
  const BUILD_SECONDS = 240; // time to reach full snow
  const MELT_SECONDS = 60;
  const CAP_PX = 7; // tallest snow cap on cards

  let snow = 0;
  try { snow = Math.min(1, Math.max(0, +sessionStorage.getItem("snow") || 0)); } catch (e) {}

  const canvas = document.createElement("canvas");
  canvas.className = "weather";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let W = 0, H = 0, dpr = 1, flakes = [], drops = [];
  const rand = (a, b) => a + Math.random() * (b - a);

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const nSnow = Math.round((W * H) / 26000);
    const nRain = Math.round((W * H) / 16000);
    flakes = Array.from({ length: nSnow }, () => newFlake(true));
    drops = Array.from({ length: nRain }, () => newDrop(true));
  }
  function newFlake(anywhere) {
    return {
      x: rand(0, W), y: anywhere ? rand(0, H) : rand(-40, -4),
      s: Math.random() < 0.7 ? 2 : 3,
      v: rand(0.35, 0.9), p: rand(0, 6.28), a: rand(0.55, 0.95),
    };
  }
  function newDrop(anywhere) {
    return { x: rand(-50, W), y: anywhere ? rand(0, H) : rand(-60, -10), l: rand(9, 16), v: rand(7, 10.5), a: rand(0.12, 0.3) };
  }

  const mode = () => (root.dataset.theme === "light" ? "snow" : "rain");

  let last = performance.now(), saveT = 0, cssT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(3, (now - last) / 16.67);
    const secs = (now - last) / 1000;
    last = now;
    if (document.hidden) return;

    const m = mode();
    // accumulate / melt
    if (m === "snow") snow = Math.min(1, snow + secs / BUILD_SECONDS);
    else snow = Math.max(0, snow - secs / MELT_SECONDS);

    ctx.clearRect(0, 0, W, H);
    if (m === "snow") {
      for (const f of flakes) {
        f.y += f.v * dt;
        f.x += Math.sin(f.p + f.y * 0.012) * 0.35 * dt;
        if (f.y > H + 4) Object.assign(f, newFlake(false));
        ctx.globalAlpha = f.a;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
        ctx.globalAlpha = f.a * 0.5;
        ctx.fillStyle = "#9fbad3";
        ctx.fillRect(Math.round(f.x) + 1, Math.round(f.y) + f.s, f.s - 1, 1);
      }
    } else {
      ctx.strokeStyle = "#a9bde0";
      ctx.lineWidth = 1;
      for (const d of drops) {
        d.y += d.v * dt;
        d.x += d.v * 0.18 * dt;
        if (d.y > H + 20) Object.assign(d, newDrop(false));
        ctx.globalAlpha = d.a;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.l * 0.18, d.y - d.l);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // publish the snow depth (cheaply, a few times a second)
    if (now - cssT > 400) {
      cssT = now;
      window.WEATHER_SNOW = snow;
      root.style.setProperty("--snow", (snow * CAP_PX).toFixed(2) + "px");
    }
    if (now - saveT > 3000) {
      saveT = now;
      try { sessionStorage.setItem("snow", snow.toFixed(3)); } catch (e) {}
    }
  }

  window.WEATHER_SNOW = snow;
  root.style.setProperty("--snow", (snow * CAP_PX).toFixed(2) + "px");
  resize();
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  window.addEventListener("pagehide", () => { try { sessionStorage.setItem("snow", snow.toFixed(3)); } catch (e) {} });
  requestAnimationFrame(frame);
})();
