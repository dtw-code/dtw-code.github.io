(function () {
  "use strict";
  const C = window.CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const GH = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.6 3.9.3.3.5.8.5 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 0z"/></svg>';

  // ---- chests ------------------------------------------------------------
  const grid = $("#chestGrid");
  const renderChests = () => (grid.innerHTML = C.projects
    .map((p, i) => `<button class="chest-slot" type="button" data-sfx="none" data-i="${i}" aria-haspopup="dialog" aria-label="Open the ${esc(p.name)} chest">
        ${Chest.markup()}
        <span class="chest-name">${esc(p.name)}</span>
      </button>`)
    .join(""));
  renderChests();
  Chest.ready.then(() => Chest.textured && renderChests());

  // ---- dialog -------------------------------------------------------------
  const loot = $("#loot");
  let openSlot = null, timer;

  function fill(p) {
    $("#lootTitle").textContent = p.name;
    $("#lootLang").textContent = p.lang || "";
    $("#lootLang").hidden = !p.lang;
    $("#lootBody").innerHTML = `
      <a class="loot-shot" href="${esc(p.repo)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} on GitHub">${(window.MOCKS && MOCKS[p.id]) || ""}</a>
      <p class="loot-tagline">${esc(p.tagline || p.lines.join(" "))}</p>
      ${p.about ? `<p class="loot-about">${esc(p.about)}</p>` : ""}
      ${p.highlights ? `<h3 class="loot-sub">Highlights</h3><ul class="loot-highlights">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
      ${p.stack ? `<h3 class="loot-sub">Built with</h3><ul class="loot-stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}`;
    $("#lootActions").innerHTML = `
      <a class="loot-primary" href="${esc(p.repo)}" target="_blank" rel="noopener">${GH}View on GitHub</a>
      <a class="loot-secondary" href="${esc(p.repo)}#readme" target="_blank" rel="noopener">Read the README <span aria-hidden="true">↗</span></a>`;
    $("#lootBody").scrollTop = 0;
  }

  function open(slot) {
    if (openSlot) return;
    openSlot = slot;
    const chest = slot.querySelector(".chest");
    slot.classList.add("is-active");
    chest.classList.add("is-open");
    Chest.burst(chest);
    Chest.sfx.open();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer = setTimeout(() => {
      fill(C.projects[+slot.dataset.i]);
      loot.hidden = false;
      document.body.style.overflow = "hidden";
      $(".loot-close").focus();
    }, reduced ? 0 : 520);
  }

  function close() {
    if (!openSlot) return;
    clearTimeout(timer);
    loot.hidden = true;
    document.body.style.overflow = "";
    const slot = openSlot;
    openSlot = null;
    if (!document.documentElement.classList.contains("using-pointer")) slot.focus();
    else document.activeElement && document.activeElement.blur();
    setTimeout(() => {
      Chest.sfx.close();
      slot.querySelector(".chest").classList.remove("is-open");
      slot.classList.remove("is-active");
    }, 160);
  }

  grid.addEventListener("click", (e) => {
    const slot = e.target.closest(".chest-slot");
    if (slot) open(slot);
  });
  loot.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    // Keep keyboard focus inside the dialog while it is open.
    if (e.key === "Tab" && !loot.hidden) {
      const f = [...loot.querySelectorAll("a[href], button")];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ---- footer -------------------------------------------------------------
  $("#githubAll").href = C.githubReposUrl || C.socials.github;
  $("#emailText").textContent = C.email;
  $("#copyright").textContent = `© ${C.year} ${C.name}`;
  $("#emailBtn").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(C.email); } catch (e) { return; }
    const t = $("#toast");
    t.textContent = "Email copied";
    t.classList.add("is-shown");
    setTimeout(() => t.classList.remove("is-shown"), 1600);
  });
  document.title = `Projects · ${C.name}`;

  // Sound switch (shared with the homepage via localStorage).
  const sb = $("#soundBtn");
  const paint = (on) => {
    sb.setAttribute("aria-pressed", on);
    sb.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
  };
  paint(SFX.on);
  SFX.onChange(paint);
  sb.addEventListener("click", () => SFX.set(!SFX.on));
  Pixel.Sky();
  Pixel.Garden($("#garden"));
})();
