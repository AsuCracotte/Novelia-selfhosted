(() => {
  const K = "noveliaConsent",
    MAX = 182 * 864e5,
    OPT = ["noveliaSiteLook", "noveliaSiteNotes", "noveliaSitePos"];
  const T = {
    fr: {
      title: "Cookies et stockage sur votre appareil",
      need: "Novelia n’utilise ni publicité ni mesure d’audience. Ces éléments restent toujours actifs, car le service en a besoin :",
      items: [
        "garder votre session ouverte quand vous vous connectez ;",
        "garder vos livres, vos notes et vos réglages dans l’appli, même hors ligne ;",
        "retenir la langue que vous choisissez et votre réponse à ce message ;",
        "protéger le site contre les robots (cookie technique de Cloudflare).",
      ],
      opt: "Avec votre accord, la page d’accueil retient aussi l’apparence, les notes et la position de lecture que vous essayez dans la démo. Si vous refusez, tout reste accessible : ces essais sont oubliés quand vous quittez la page. Vous pouvez changer d’avis avec « Gérer les cookies », en bas de page.",
      no: "Refuser",
      yes: "Accepter",
      more: "En savoir plus",
    },
    en: {
      title: "Cookies and storage on your device",
      need: "Novelia uses no advertising and no analytics. These stay on at all times, because the service needs them:",
      items: [
        "keep your session open when you sign in;",
        "keep your books, notes and settings in the app, even offline;",
        "remember the language you choose and your answer to this message;",
        "protect the site against bots (Cloudflare technical cookie).",
      ],
      opt: "With your consent, the home page also remembers the look, notes and reading position you try in the demo. If you refuse, everything stays available: those tries are forgotten when you leave the page. You can change your mind with “Manage cookies” at the bottom of the page.",
      no: "Refuse",
      yes: "Accept",
      more: "Learn more",
    },
  };
  const read = () => {
    try {
      const c = JSON.parse(localStorage[K] || "null");
      return c && Date.now() - c.at < MAX ? c.v : "";
    } catch (e) {
      return "";
    }
  };
  window.noveliaPrefsOk = () => read() === "yes";
  let box, back;
  const close = () => {
    box?.remove();
    box = null;
    back?.focus?.();
    back = null;
  };
  const save = (v) => {
    try {
      localStorage[K] = JSON.stringify({ v, at: Date.now() });
      if (v === "no") OPT.forEach((k) => localStorage.removeItem(k));
    } catch (e) {}
    close();
  };
  const open = (focus) => {
    box?.remove();
    const t = T[document.documentElement.lang === "en" ? "en" : "fr"];
    box = document.createElement("div");
    box.setAttribute("role", "region");
    box.className = "nv-consent";
    box.setAttribute("aria-labelledby", "nvcT");
    box.innerHTML = `<h2 id="nvcT">${t.title}</h2><p>${t.need}</p><ul>${t.items
      .map((i) => `<li>${i}</li>`)
      .join("")}</ul><p>${t.opt}</p><div class="nv-acts"><button type="button" data-v="no">${
      t.no
    }</button><button type="button" data-v="yes">${t.yes}</button><a href="/cookies">${t.more}</a></div>`;
    box.addEventListener("click", (e) => {
      const v = e.target.dataset?.v;
      if (v) save(v);
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && read()) close();
    });
    document.body.prepend(box);
    if (focus) box.querySelector("button").focus();
  };
  const css = document.createElement("style");
  css.textContent = `.nv-consent{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:560px;margin:0 auto;max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:18px 20px;border-radius:14px;background:var(--bg,#fff);color:var(--fg,#1d1b19);border:1px solid color-mix(in srgb,var(--fg,#1d1b19) 25%,transparent);box-shadow:0 10px 40px rgba(0,0,0,.25);font:15px/1.5 system-ui,sans-serif;text-align:left}
.nv-consent h2{font-size:17px;margin:0 0 8px;line-height:1.3}
.nv-consent p,.nv-consent ul{margin:0 0 8px}
.nv-consent ul{padding-left:20px}
.nv-acts{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}
.nv-acts button{font:inherit;font-weight:600;min-width:120px;min-height:44px;padding:8px 18px;border-radius:10px;border:2px solid var(--fg,#1d1b19);background:var(--fg,#1d1b19);color:var(--bg,#fff);cursor:pointer}
.nv-acts button:focus-visible,.nv-acts a:focus-visible{outline:3px solid var(--ac,#6652cc);outline-offset:2px}
.nv-acts a{color:inherit;text-decoration:underline;margin-left:auto}`;
  document.head.append(css);
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("[data-consent]");
    if (!a) return;
    e.preventDefault();
    back = a;
    open(true);
  });
  new MutationObserver(() => box && open(box.contains(document.activeElement))).observe(
    document.documentElement,
    { attributes: true, attributeFilter: ["lang"] },
  );
  if (!read()) open(false);
})();
