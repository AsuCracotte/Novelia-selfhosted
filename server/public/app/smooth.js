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
  function smoothWheel(e, el) {
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey || calm.matches) return false;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return false;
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

  const ease = "cubic-bezier(.42,0,.58,1)",
    DUR = 420,
    BOX = ["height", "marginTop", "marginBottom", "paddingTop", "paddingBottom", "opacity"],
    zero = { height: "0px", marginTop: "0px", marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: "0" };
  const snap = (el) => {
    const c = getComputedStyle(el),
      o = {};
    for (const k of BOX) o[k] = c[k];
    o.height = el.getBoundingClientRect().height + "px";
    return o;
  };
  const run = (el, from, to, done) => {
    const a = (el._fold = el.animate(
      [
        { ...from, boxSizing: "border-box", overflow: "clip" },
        { ...to, boxSizing: "border-box", overflow: "clip" },
      ],
      { duration: DUR, easing: ease },
    ));
    a.onfinish = () => {
      el._fold = null;
      done();
    };
  };
  function slide(el, show) {
    if (!el || (el._fold ? el._show === show : el.hidden === !show)) return;
    if (calm.matches) return (el.hidden = !show);
    const from = el.hidden ? zero : snap(el);
    el._fold?.cancel();
    el.hidden = false;
    el._show = show;
    run(el, from, show ? snap(el) : zero, () => (el.hidden = !show));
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
    run(d, { height: from + "px" }, { height: (open ? full : shut) + "px" }, () => {
      d.open = open;
      d.classList.remove("opening");
    });
  });
  addEventListener("wheel", smoothWheel, { passive: false });
  window.smoothWheel = smoothWheel;
  window.slide = slide;
})();
