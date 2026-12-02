(() => {
  const st = new WeakMap(),
    calm = matchMedia("(prefers-reduced-motion: reduce)");
  const scroller = (n) => {
    for (; n && n !== document; n = n.parentNode) {
      if (n === document.body || n === document.documentElement) {
        const r = document.scrollingElement;
        return r.scrollHeight > r.clientHeight && getComputedStyle(document.body).overflowY !== "hidden" ? r : null;
      }
      if (n.nodeType !== 1) continue;
      const o = getComputedStyle(n).overflowY;
      if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight) return n;
    }
    return null;
  };
  function smoothWheel(e, el) {
    if (e.defaultPrevented || e.ctrlKey || calm.matches || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return false;
    if (e.deltaMode === 0 && Math.abs(e.deltaY) < 50) return false;
    el = el || scroller(e.target);
    if (!el) return false;
    const max = el.scrollHeight - el.clientHeight,
      k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? el.clientHeight : 1;
    let s = st.get(el);
    if (!s) st.set(el, (s = { y: 0, c: 0, f: 0 }));
    if (!s.f) s.y = s.c = el.scrollTop;
    const y = Math.max(0, Math.min(max, s.y + e.deltaY * k));
    if (y === s.y && !s.f) return false;
    e.preventDefault();
    s.y = y;
    if (s.f) return true;
    const step = () => {
      const d = s.y - s.c;
      s.c = Math.abs(d) < 0.5 ? s.y : s.c + d * 0.2;
      el.scrollTo({ top: s.c, behavior: "instant" });
      s.f = s.c === s.y ? 0 : requestAnimationFrame(step);
    };
    s.f = requestAnimationFrame(step);
    return true;
  }
  addEventListener("wheel", smoothWheel, { passive: false });
  window.smoothWheel = smoothWheel;
})();
