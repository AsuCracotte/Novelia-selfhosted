(() => {
  const st = new WeakMap(),
    calm = matchMedia("(prefers-reduced-motion: reduce)"),
    W = 20;
  const canScroll = (el, dy) => {
    const max = el.scrollHeight - el.clientHeight;
    return max > 1 && (dy > 0 ? el.scrollTop < max - 1 : el.scrollTop > 1);
  };
  const scroller = (n, dy) => {
    for (; n && n !== document; n = n.parentNode) {
      if (n === document.body || n === document.documentElement) {
        const r = document.scrollingElement;
        return getComputedStyle(document.body).overflowY !== "hidden" && canScroll(r, dy) ? r : null;
      }
      if (n.nodeType !== 1) continue;
      const o = getComputedStyle(n).overflowY;
      if ((o === "auto" || o === "scroll") && canScroll(n, dy)) return n;
    }
    return null;
  };
  const isMouse = (e) =>
    e.deltaMode === 1 || (e.wheelDeltaY ? e.wheelDeltaY % 120 === 0 && Math.abs(e.deltaY) >= 40 : false);
  function smoothWheel(e, el) {
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey || calm.matches) return false;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || !isMouse(e)) return false;
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    el = el && canScroll(el, dy) ? el : el ? null : scroller(e.target, dy);
    if (!el) return false;
    e.preventDefault();
    let s = st.get(el);
    if (!s) st.set(el, (s = { x: 0, v: 0, y: 0, f: 0, t: 0, set: 0 }));
    if (!s.f || Math.abs(el.scrollTop - s.set) > 2) {
      cancelAnimationFrame(s.f);
      s.x = s.y = s.set = el.scrollTop;
      s.v = 0;
      s.f = 0;
    }
    s.y = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, s.y + dy));
    if (s.f) return true;
    s.t = performance.now();
    const step = (now) => {
      if (Math.abs(el.scrollTop - s.set) > 2) return (s.f = 0);
      let dt = Math.min(0.05, (now - s.t) / 1000);
      s.t = now;
      for (; dt > 0; dt -= 0.004) {
        const h = Math.min(0.004, dt);
        s.v += (W * W * (s.y - s.x) - 2 * W * s.v) * h;
        s.x += s.v * h;
      }
      if (Math.abs(s.y - s.x) < 0.5 && Math.abs(s.v) < 20) s.x = s.y;
      el.scrollTo({ top: s.x, behavior: "instant" });
      s.set = el.scrollTop;
      s.f = s.x === s.y ? 0 : requestAnimationFrame(step);
    };
    s.f = requestAnimationFrame(step);
    return true;
  }

  const ease = "cubic-bezier(.2,.8,.2,1)";
  function resize(el, from, to, done) {
    el._fold?.cancel();
    if (calm.matches || from === to) return done?.();
    const a = (el._fold = el.animate(
      [
        { height: from + "px", overflow: "clip" },
        { height: to + "px", overflow: "clip" },
      ],
      { duration: Math.min(420, 180 + Math.abs(to - from) * 0.4), easing: ease },
    ));
    a.onfinish = () => {
      el._fold = null;
      done?.();
    };
  }
  function slide(el, show) {
    if (!el || (show ? !el.hidden && !el._fold : el.hidden)) return;
    const from = el._fold ? el.getBoundingClientRect().height : show ? 0 : el.offsetHeight;
    el._fold?.cancel();
    el.hidden = false;
    const to = show ? el.offsetHeight : 0;
    el.animate([{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }], { duration: 220, easing: "ease" });
    resize(el, from, to, () => (el.hidden = !show));
  }
  addEventListener("click", (e) => {
    const sm = e.target.closest?.("summary"),
      d = sm?.parentElement;
    if (!d || d.tagName !== "DETAILS" || sm !== d.querySelector(":scope > summary") || calm.matches) return;
    e.preventDefault();
    const from = d.getBoundingClientRect().height,
      open = d._fold ? !d.classList.contains("opening") : !d.open;
    d._fold?.cancel();
    d.open = false;
    const shut = d.offsetHeight;
    d.open = true;
    const full = d.offsetHeight;
    d.classList.toggle("opening", open);
    resize(d, from, open ? full : shut, () => {
      d.open = open;
      d.classList.remove("opening");
    });
  });
  addEventListener("wheel", smoothWheel, { passive: false });
  window.smoothWheel = smoothWheel;
  window.slide = slide;
})();
