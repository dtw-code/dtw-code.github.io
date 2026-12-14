/* =============================================================
   Inventory hotbar: 9 slots, one per tool in CONFIG.inventory.
   - Click / tap a slot, press 1–9, use ← → or the scroll wheel
     over the bar to move the selection.
   - The selected item's name pops up above the bar, then fades
     (like the game), and a tooltip shows its details.
   Icons are 16×16 pixel art drawn here on canvas.
============================================================= */
(function () {
  "use strict";
  const items = (window.CONFIG && CONFIG.inventory) || [];
  const bar = document.getElementById("hotbar");
  if (!bar || !items.length) return;

  // ---- 16×16 pixel icons ------------------------------------------------
  // Each is a list of rows; letters map to colours in `pal`.
  const ICONS = {
    python: {
      pal: { b: "#3776ab", d: "#265a8a", y: "#ffd43b", o: "#e0b020", w: "#ffffff" },
      rows: [
        "................",
        ".....bbbbbb.....",
        "....bwbbbbbb....",
        "....bbbbbbbb....",
        "........bbbb....",
        "..bbbbbbbbbbyy..",
        ".bbbbbbbbbbbyyy.",
        ".bbbbbbbbbbyyyy.",
        ".bbbbbbyyyyyyyy.",
        ".bbbbyyyyyyyyyy.",
        ".dbbbyyyyyyyyyo.",
        "..dddyyyyyyyyo..",
        "....yyyy........",
        "....yyyyyyyy....",
        "....yyyyyywy....",
        ".....oooooo.....",
      ],
    },
    dart: {
      pal: { t: "#0175c2", l: "#13b9fd", d: "#01579b" },
      rows: [
        "................",
        "......ttt.......",
        ".....ttlll......",
        "....ttlllll.....",
        "...ttllllllt....",
        "..ttllllllltt...",
        ".ttllllllllttt..",
        ".tllllllllltttt.",
        ".ttllllllltttt..",
        "..ttlllllltttd..",
        "...ttlllltttd...",
        "....ttllttdd....",
        ".....ttttdd.....",
        "......tddd......",
        ".......dd.......",
        "................",
      ],
    },
    flutter: {
      pal: { l: "#47c5fb", m: "#29b6f6", d: "#0569a8" },
      rows: [
        "................",
        "..........lll...",
        ".........lll....",
        "........lll.....",
        ".......lll......",
        "......lll.......",
        ".....lll........",
        "....lll...mmm...",
        "...lll...mmm....",
        "....l...mmm.....",
        ".......mmm......",
        "........ddd.....",
        ".........ddd....",
        "..........ddd...",
        "................",
        "................",
      ],
    },
    kotlin: {
      pal: { p: "#7f52ff", m: "#c711e1", o: "#e44857" },
      rows: [
        "................",
        ".pppppppppppppp.",
        ".ppppppppppppp..",
        ".pppppppppppp...",
        ".ppppppppppp....",
        ".pppppppppp.....",
        ".ppppppppp......",
        ".pppppppp.......",
        ".mmmmmmmm.......",
        ".mmmmmmmmm......",
        ".mmmmmmmmmm.....",
        ".ooooooooooo....",
        ".oooooooooooo...",
        ".ooooooooooooo..",
        ".oooooooooooooo.",
        "................",
      ],
    },
    typescript: {
      pal: { b: "#3178c6", w: "#ffffff", d: "#235a97" },
      rows: [
        "................",
        ".bbbbbbbbbbbbbb.",
        ".bbbbbbbbbbbbbb.",
        ".bbbbbbbbbbbbbb.",
        ".bbbbbbbbbbbbbb.",
        ".bbbbbbbbbbbbbb.",
        ".bbbbbbbbbbbbbb.",
        ".bbwwwwwbbwwwwb.",
        ".bbbbwbbbwbbbbb.",
        ".bbbbwbbbwbbbbb.",
        ".bbbbwbbbbwwwbb.",
        ".bbbbwbbbbbbbwb.",
        ".bbbbwbbbbbbbwb.",
        ".bbbbwbbbwwwwbb.",
        ".dddddddddddddd.",
        "................",
      ],
    },
    sqlite: {
      pal: { t: "#a7d8f0", b: "#4aa3d8", d: "#1f6fa3", k: "#0f3d5e" },
      rows: [
        "................",
        "....tttttttt....",
        "..tttttttttttt..",
        "..btttttttttbb..",
        "..bbbttttttbbb..",
        "..dbbbbbbbbbbd..",
        "..ddbbbbbbbbdd..",
        "..bdddddddddbb..",
        "..bbbbbbbbbbbb..",
        "..dbbbbbbbbbbd..",
        "..ddbbbbbbbbdd..",
        "..bdddddddddbb..",
        "..bbbbbbbbbbbb..",
        "..kbbbbbbbbbbk..",
        "....kkkkkkkk....",
        "................",
      ],
    },
    socketio: {
      pal: { k: "#1a1a1a", g: "#3c3c3c", w: "#ffffff" },
      rows: [
        "................",
        ".....gggggg.....",
        "...ggkkkkkkgg...",
        "..gkkkkkkkwwkg..",
        "..gkkkkkkwwkkg..",
        ".gkkkkkkwwkkkkg.",
        ".gkkkkkwwkkkkkg.",
        ".gkkkkwwwwwwkkg.",
        ".gkkwwwwwwkkkkg.",
        ".gkkkkkwwkkkkkg.",
        ".gkkkkwwkkkkkkg.",
        "..gkkwwkkkkkkg..",
        "..gkwwkkkkkkkg..",
        "...ggkkkkkkgg...",
        ".....gggggg.....",
        "................",
      ],
    },
    git: {
      pal: { o: "#f05033", d: "#c23d24", w: "#ffffff" },
      rows: [
        "................",
        ".......oo.......",
        "......oooo......",
        ".....oowooo.....",
        "....oooowooo....",
        "...ooooooowoo...",
        "..oooowoooowoo..",
        ".ooooowwwwwwooo.",
        ".ooooowooooowoo.",
        "..oooowoooowoo..",
        "...oooowooooo...",
        "....oowwwooo....",
        ".....ooooood....",
        "......oood......",
        ".......dd.......",
        "................",
      ],
    },
    java: {
      // steaming coffee cup
      pal: { r: "#e76f00", b: "#5382a1", d: "#3a6585", w: "#eef4f8", s: "#c9d8e3" },
      rows: [
        "................",
        "......r...r.....",
        ".....r...r......",
        "......r...r.....",
        ".....r...r......",
        "......r...r.....",
        "................",
        "..bbbbbbbbbbb...",
        "..bwwwwwwwwwbbb.",
        "..bwwwwwwwwwb.b.",
        "..bwwwwwwwwwb.b.",
        "..bswwwwwwwsbbb.",
        "...bsswwwssb....",
        "....bbbbbbb.....",
        ".ddddddddddddd..",
        "................",
      ],
    },
    c: {
      // hexagon with a C
      pal: { h: "#659ad2", d: "#283593", m: "#3f5fb0", w: "#ffffff" },
      rows: [
        "................",
        ".......hh.......",
        ".....hhhhhh.....",
        "...hhhhhhhhhh...",
        "..hhhhwwwwhhhh..",
        "..hhhwwhhwwhhh..",
        "..hhwwhhhhhhmm..",
        "..hhwwhhhhhmmm..",
        "..hhwwhhhhmmmm..",
        "..hhwwhhhmmmmm..",
        "..mmmwwhhwwmmd..",
        "..mmmmwwwwmmdd..",
        "...mmmmmmmmdd...",
        ".....mmmmdd.....",
        ".......dd.......",
        "................",
      ],
    },
    supabase: {
      // lightning bolt
      pal: { l: "#3ecf8e", d: "#249361", h: "#a6f0cc" },
      rows: [
        "................",
        ".........hl.....",
        "........hll.....",
        ".......hlll.....",
        "......hllll.....",
        ".....hlllll.....",
        "....hllllll.....",
        "...hlllllllllll.",
        "..lllllllllllll.",
        "..llllllllllll..",
        ".....ddddddd....",
        ".....dddddd.....",
        ".....ddddd......",
        ".....dddd.......",
        ".....ddd........",
        "................",
      ],
    },
    agent: {
      // little robot head with an antenna
      pal: { g: "#9aa3ad", d: "#5d6670", k: "#1d2329", e: "#39d353", a: "#ff7bff", w: "#d7dde3" },
      rows: [
        "........a.......",
        ".......aaa......",
        "........d.......",
        "...gggggggggg...",
        "..gwwwwwwwwwwg..",
        "..gwkkkkkkkkwg..",
        ".dgwkeekkeekwgd.",
        ".dgwkeekkeekwgd.",
        "..gwkkkkkkkkwg..",
        "..gwkkeeeekkwg..",
        "..gwwwwwwwwwwg..",
        "...gggggggggg...",
        ".....dddddd.....",
        "....gggggggg....",
        "...gddddddddg...",
        "................",
      ],
    },
    book: {
      // an enchanted book: brown cover, cream pages, purple shimmer added in CSS
      pal: { c: "#7a3b1d", l: "#a35a2c", d: "#4a220f", p: "#efe3c2", s: "#c9b98f", g: "#e4bd66" },
      rows: [
        "................",
        "...ccccccccccd..",
        "..clllllllllcd..",
        "..cllgglllllcd..",
        "..clglgllllcpd..",
        "..cllgglllllcpd.",
        "..clllllllllcpd.",
        "..cllllgglllcpd.",
        "..cllllglgllcpd.",
        "..clllllgglcpsd.",
        "..clllllllllcpd.",
        "..clllllllllcpd.",
        "..cccccccccccpd.",
        "...ppppppppppsd.",
        "...dddddddddddd.",
        "................",
      ],
    },
  };

  function drawIcon(name) {
    const c = document.createElement("canvas");
    c.width = 16; c.height = 16;
    const icon = ICONS[name];
    if (!icon) return c;
    const ctx = c.getContext("2d");
    icon.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const col = icon.pal[ch];
      if (!col) return;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }));
    return c;
  }

  // ---- render -------------------------------------------------------------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slots = bar.querySelector(".hotbar-slots");
  const label = bar.querySelector(".hotbar-label");
  const tip = bar.querySelector(".hotbar-tip");

  items.slice(0, 9).forEach((it, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "hotbar-slot" + (it.icon === "book" ? " is-enchanted" : "");
    b.setAttribute("role", "option");
    b.setAttribute("aria-label", `${it.name}: ${it.lore.join(", ")}`);
    b.dataset.i = i;
    b.appendChild(drawIcon(it.icon));
    if (it.count > 1) {
      const n = document.createElement("span");
      n.className = "hotbar-count";
      n.textContent = it.count;
      b.appendChild(n);
    }
    const k = document.createElement("span");
    k.className = "hotbar-key";
    k.textContent = i + 1;
    b.appendChild(k);
    slots.appendChild(b);
  });
  const buttons = [...slots.children];
  // an empty slot to complete the 5 × 2 grid on phones (hidden on wider screens)
  if (buttons.length % 5) {
    for (let k = buttons.length % 5; k < 5; k++) {
      const e = document.createElement("span");
      e.className = "hotbar-slot is-empty";
      e.setAttribute("aria-hidden", "true");
      slots.appendChild(e);
    }
  }

  // ---- off-hand slot: the résumé as an enchanted book --------------------
  const R = window.CONFIG && CONFIG.resume;
  if (R && R.url) {
    const off = document.createElement("a");
    off.className = "hotbar-slot hotbar-offhand is-enchanted";
    off.href = R.url;
    off.target = "_blank";
    off.rel = "noopener";
    off.setAttribute("aria-label", `${R.name}: open the PDF`);
    off.appendChild(drawIcon("book"));
    const tag = document.createElement("span");
    tag.className = "hotbar-offhand-label";
    tag.textContent = "CV";
    off.appendChild(tag);
    bar.insertBefore(off, slots);
    bar.classList.add("has-offhand");
    const showOff = () => {
      tip.innerHTML = `<b style="color:#ff7bff">${esc(R.name)}</b>${R.lore.map((l) => `<span>${esc(l)}</span>`).join("")}<em>Enchanted</em>`;
      tip.style.left = off.offsetLeft + off.offsetWidth / 2 + "px";
      tip.classList.add("is-shown");
      requestAnimationFrame(() => {
        const w = tip.offsetWidth;
        tip.style.left = Math.max(w / 2, off.offsetLeft + off.offsetWidth / 2) + "px";
      });
    };
    off.addEventListener("pointerover", (e) => e.pointerType === "mouse" && showOff());
    off.addEventListener("pointerleave", () => tip.classList.remove("is-shown"));
    off.addEventListener("focus", showOff);
    off.addEventListener("blur", () => tip.classList.remove("is-shown"));
  }

  let sel = 0, labelT;
  function select(i, { announce = true, focus = false } = {}) {
    sel = (i + buttons.length) % buttons.length;
    buttons.forEach((b, k) => {
      b.classList.toggle("is-selected", k === sel);
      b.setAttribute("aria-selected", k === sel);
      b.tabIndex = k === sel ? 0 : -1;
    });
    if (focus) buttons[sel].focus();
    if (announce) {
      const it = items[sel];
      label.textContent = it.name;
      label.style.color = it.color || "";
      label.classList.remove("is-shown");
      void label.offsetWidth;
      label.classList.add("is-shown");
      clearTimeout(labelT);
      labelT = setTimeout(() => label.classList.remove("is-shown"), 2200);
    }
  }

  function showTip(i) {
    const it = items[i];
    tip.innerHTML = `<b style="color:${esc(it.color || "#fff")}">${esc(it.name)}</b>${it.lore.map((l) => `<span>${esc(l)}</span>`).join("")}${it.rarity ? `<em>${esc(it.rarity)}</em>` : ""}`;
    const b = buttons[i];
    const left = b.offsetLeft + b.offsetWidth / 2;
    tip.style.left = left + "px";
    tip.classList.add("is-shown");
    // keep it inside the bar's width
    requestAnimationFrame(() => {
      const w = tip.offsetWidth, max = bar.clientWidth;
      const l = Math.min(Math.max(left, w / 2), max - w / 2);
      tip.style.left = l + "px";
    });
  }
  const hideTip = () => tip.classList.remove("is-shown");

  let tipT;
  slots.addEventListener("click", (e) => {
    const b = e.target.closest(".hotbar-slot");
    if (!b) return;
    select(+b.dataset.i);
    showTip(+b.dataset.i);
    // Touch screens have no hover-out, so close the tooltip on its own.
    clearTimeout(tipT);
    if (!matchMedia("(hover: hover)").matches) tipT = setTimeout(hideTip, 3000);
  });
  document.addEventListener("pointerdown", (e) => { if (!bar.contains(e.target)) hideTip(); });
  slots.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".hotbar-slot");
    if (b && e.pointerType === "mouse") showTip(+b.dataset.i);
  });
  slots.addEventListener("pointerleave", hideTip);
  slots.addEventListener("focusin", (e) => {
    const b = e.target.closest(".hotbar-slot");
    if (b) showTip(+b.dataset.i);
  });
  slots.addEventListener("focusout", (e) => { if (!slots.contains(e.relatedTarget)) hideTip(); });

  // Scroll wheel over the bar cycles the selection, like in the game.
  let wheelLock = 0;
  bar.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLock < 90) return;
    wheelLock = now;
    select(sel + (e.deltaY > 0 ? 1 : -1));
    if (window.SFX) SFX.play("click");
    showTip(sel);
  }, { passive: false });

  // Keys: 1–9 anywhere while the bar is on screen; arrows when it has focus.
  let onScreen = false;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.6 }).observe(bar);
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.getElementById("game") && !document.getElementById("game").hidden) return;
    const n = parseInt(e.key, 10);
    if (onScreen && n >= 1 && n <= buttons.length) {
      select(n - 1);
      if (window.SFX) SFX.play("click");
      showTip(sel);
      return;
    }
    if (slots.contains(document.activeElement) && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      select(sel + (e.key === "ArrowRight" ? 1 : -1), { focus: true });
      if (window.SFX) SFX.play("click");
    }
  });

  select(0, { announce: false });
})();
