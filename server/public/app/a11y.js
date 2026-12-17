(() => {
  const $ = (id) => document.getElementById(id);
  const NATIVE = "button,a[href],input,select,textarea,label,summary";
  const CLICK = ".card,.col,.citem,.st-mini,#hero>*,#rackWrap .plank>*,#list *,#themes>*";
  const isOn = (e) => e.classList.contains("on");

  function upgrade(e) {
    if (e.dataset.ax || !e.onclick || e.matches(NATIVE) || e.matches(".fn-map")) return;
    const inner = e.querySelector("button,a[href],input"),
      b = inner ? [...e.children].find((c) => !c.matches("button,input,svg")) : e;
    if (!b) return;
    e.dataset.ax = 1;
    b.tabIndex = 0;
    b.setAttribute("role", "button");
    const name = inner && e.querySelector(".t,h2,h4")?.textContent;
    if (name) b.setAttribute("aria-label", name);
    b.addEventListener("keydown", (k) => {
      if (k.target !== b || (k.key !== "Enter" && k.key !== " ")) return;
      k.preventDefault();
      e.click();
    });
  }
  const state = (e) => {
    if (e.matches(".citem") && e.querySelector(".ck") && !e.querySelector(".ck[style]"))
      e.setAttribute("aria-pressed", isOn(e));
    else if (e.matches(".seg button"))
      e.setAttribute(e.getAttribute("role") === "tab" ? "aria-selected" : "aria-pressed", isOn(e));
    else if (e.matches(".theme,#bVoice,#bPostit,#bBm")) e.setAttribute("aria-pressed", isOn(e));
  };
  const STATE = ".citem,.seg button,.theme,#bVoice,#bPostit,#bBm";
  function scan(root) {
    if (root.nodeType !== 1) return;
    const all = (s) => [...(root.matches(s) ? [root] : []), ...root.querySelectorAll(s)];
    all(CLICK).forEach(upgrade);
    all(STATE).forEach(state);
    all(".sheet>h3,.sect h3,#stBody h4").forEach((h) => h.setAttribute("aria-level", 2));
    all(".sheet .lbl,.sheet .sub").forEach((h) => {
      h.setAttribute("role", "heading");
      h.setAttribute("aria-level", 3);
    });
    all("iframe").forEach((f) => (f.title ||= $("ttl").textContent || "Novelia"));
    all("svg.i").forEach((s) => s.setAttribute("aria-hidden", "true"));
  }

  document.querySelectorAll(".sheet").forEach((s) => {
    const h = s.querySelector("h3,h4");
    s.setAttribute("role", "dialog");
    s.setAttribute("aria-modal", "true");
    s.tabIndex = -1;
    if (h) {
      h.id ||= s.id + "T";
      s.setAttribute("aria-labelledby", h.id);
    }
  });
  document.querySelectorAll("label.btn>input[type=file]").forEach((i) => {
    i.hidden = false;
    i.classList.add("vh");
  });
  for (const id of ["msg", "updT"]) $(id).setAttribute("role", "status");

  const shown = {
    crop: (e) => !e.hidden,
    cam: (e) => !e.hidden,
    m3: (e) => !e.hidden,
    bk3: (e) => !e.hidden,
    rd: isOn,
    wr: (e) => !!e.querySelector(".fw:not([hidden])"),
    stats: (e) => !e.hidden,
    rack: (e) => !e.hidden,
    lib: () => true,
  };
  const layers = Object.keys(shown).map($);
  let top = null,
    back = null;
  function layer() {
    const sheet = document.querySelector(".sheet.on"),
      now = sheet || layers.find((e) => shown[e.id](e));
    if (now === top) return;
    if (sheet && !top?.classList.contains("sheet")) back = document.activeElement;
    const full = layers.find((e) => shown[e.id](e));
    const over = sheet && !["crop", "cam"].includes(full?.id);
    layers.forEach((e) => (e.inert = over || e !== full));
    document.querySelectorAll(".sheet").forEach((e) => (e.inert = !over || e !== sheet));
    if (over) {
      if (!sheet.contains(document.activeElement)) sheet.focus({ preventScroll: true });
    } else if (back && top?.classList.contains("sheet")) {
      if (back.isConnected) back.focus({ preventScroll: true });
      back = null;
    }
    top = now;
  }
  const opts = { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"] };
  new MutationObserver((l) => {
    for (const m of l)
      if (m.type === "childList") m.addedNodes.forEach(scan);
      else if (m.attributeName === "class" && m.target.matches(STATE)) state(m.target);
    layer();
  }).observe(document.body, opts);
  scan(document.body);
  layer();

  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || !document.querySelector(".sheet.on")) return;
    e.stopImmediatePropagation();
    $("scrim").click();
  });
})();
