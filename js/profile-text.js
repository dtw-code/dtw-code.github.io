/* =============================================================
   Plain-text profile (Markdown) built from CONFIG.
   Used by the Agent view on the page and by scripts/build-llms.js,
   so llms.txt and the page always say the same thing.
============================================================= */
(function (root) {
  "use strict";
  function profileText(C, base) {
    const abs = (u) => { try { return new URL(u, base || C.siteUrl).href; } catch (e) { return u; } };
    const L = [];
    L.push(`# ${C.name}`, "", `> ${C.intro} Based in ${C.location}.`, "");
    if (C.summary) L.push(C.summary, "");

    if (C.experience && C.experience.length) {
      L.push("## Experience");
      C.experience.forEach((x) => {
        L.push(`- ${x.role}, ${x.org} (${x.dates})`);
        (x.notes || []).forEach((n) => L.push(`  - ${n}`));
      });
      L.push("");
    }
    if (C.education && C.education.length) {
      L.push("## Education");
      C.education.forEach((e) => {
        L.push(`- ${e.degree}, ${e.school} (${e.year})`);
        (e.notes || []).forEach((n) => L.push(`  - ${n}`));
      });
      L.push("");
    }

    L.push("## Projects");
    C.projects.forEach((p) => {
      L.push(`- ${p.name}: ${p.tagline || p.lines.join(" ")} ${p.repo}`);
      if (p.about) L.push(`  - ${p.about}`);
      (p.highlights || []).forEach((h) => L.push(`  - ${h}`));
      if (p.stack) L.push(`  - Built with: ${p.stack.join(", ")}`);
    });
    L.push(`- All projects: ${abs(C.allProjectsUrl)} (more on GitHub: ${C.githubReposUrl || C.socials.github})`, "");

    if (C.skills) {
      L.push("## Skills");
      Object.entries(C.skills).forEach(([k, v]) => L.push(`- ${k}: ${v.join(", ")}`));
      L.push("");
    }
    if (C.inventory && C.inventory.length) {
      L.push("## Tools in use");
      C.inventory.forEach((t) => L.push(`- ${t.name}: ${t.lore.join(". ")}.`));
      L.push("");
    }
    if (C.achievements && C.achievements.length) {
      L.push("## Achievements");
      C.achievements.forEach((a) => L.push(`- ${a}`));
      L.push("");
    }

    const LABELS = { github: "GitHub", linkedin: "LinkedIn", x: "X", instagram: "Instagram" };
    L.push("## Links");
    if (C.siteUrl) L.push(`- Website: ${C.siteUrl}`);
    Object.entries(C.socials).forEach(([k, v]) => v && L.push(`- ${LABELS[k] || k}: ${v}`));
    if (C.email) L.push(`- Email: ${C.email}`);
    if (C.resume) L.push(`- Résumé (PDF): ${abs(C.resume.url)}`);
    return L.join("\n") + "\n";
  }
  root.profileText = profileText;
  if (typeof module !== "undefined") module.exports = profileText;
})(typeof window !== "undefined" ? window : globalThis);
