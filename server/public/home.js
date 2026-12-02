"use strict";

(() => {
  const site = window.NoveliaSite || { t: (k) => k, LANG: "fr" };
  const { t, LANG } = site;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  let queued = false;
  const tasks = new Set();
  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(frame);
    }
  };

  const visible = new Set();
  const vis = new IntersectionObserver(
    (es) => {
      es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      tasks.add(scrollTask);
      request();
    },
    { rootMargin: "100px 0px" },
  );

  let idx = 0;
  function splitLetters(el) {
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    const walk = (node) => {
      for (const c of [...node.childNodes]) {
        if (c.nodeType === 3) {
          if (!c.textContent.trim()) {
            c.remove();
            continue;
          }
          const frag = document.createDocumentFragment();
          for (const ch of c.textContent) {
            const s = document.createElement("span");
            s.className = "ch";
            s.textContent = ch;
            s.setAttribute("aria-hidden", "true");
            s.style.setProperty("--i", idx++);
            frag.append(s);
          }
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      }
    };
    walk(el);
    return $$(".ch", el);
  }
  const title = $("#inkTitle"),
    fin = $("#finWord");
  idx = 0;
  const letters = splitLetters(title);
  idx = 0;
  splitLetters(fin);

  const live = letters.map((el) => ({
    el,
    base: el.closest("em") ? 360 : 420,
    w: 0,
    s: 0,
    x: 0,
    y: 0,
  }));
  live.forEach((L) => (L.w = L.base));
  let mouse = null,
    inkReady = false;
  const measureInk = () =>
    live.forEach((L) => {
      const r = L.el.getBoundingClientRect();
      L.x = r.left + r.width / 2;
      L.y = r.top + r.height / 2 + scrollY;
    });
  if (reduce) title.classList.add("live");
  else {
    requestAnimationFrame(() => title.classList.add("go"));
    setTimeout(
      () => {
        title.classList.remove("go");
        title.classList.add("live");
        if (finePointer) {
          measureInk();
          inkReady = true;
        }
      },
      100 + letters.length * 30 + 1300,
    );
  }
  function inkTask() {
    if (!inkReady || !visible.has(title)) return false;
    let moving = false;
    for (const L of live) {
      let k = 0;
      if (mouse) {
        const dx = mouse.x - L.x,
          dy = (mouse.y - L.y) * 1.3;
        k = Math.exp(-(dx * dx + dy * dy) / 45000);
      }
      const tw = L.base + k * 300,
        ts = k * 100;
      const nw = L.w + (tw - L.w) * 0.14,
        ns = L.s + (ts - L.s) * 0.14;
      if (Math.abs(nw - L.w) > 0.4 || Math.abs(ns - L.s) > 0.2) {
        moving = true;
        L.w = nw;
        L.s = ns;
        L.el.style.setProperty("--w", nw.toFixed(0));
        L.el.style.setProperty("--s", ns.toFixed(0));
      }
    }
    return moving;
  }
  if (finePointer && !reduce) {
    addEventListener(
      "pointermove",
      (e) => {
        if (!inkReady || !visible.has(title)) return;
        mouse = { x: e.clientX, y: e.clientY + scrollY };
        tasks.add(inkTask);
        request();
      },
      { passive: true },
    );
    document.documentElement.addEventListener("pointerleave", () => {
      mouse = null;
      tasks.add(inkTask);
      request();
    });
    addEventListener("resize", () => inkReady && measureInk());
  }

  if (reduce) fin.classList.add("live");
  else
    new IntersectionObserver(
      (es, o) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            fin.classList.add("go");
            o.disconnect();
          }
        }),
      { threshold: 0.6 },
    ).observe(fin);

  const rv = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          rv.unobserve(e.target);
        }
      }),
    { threshold: 0.25 },
  );
  $$("[data-rv]").forEach((e) => rv.observe(e));

  const book = $("#book"),
    cover = $(".cover", book);
  const sync = $("#sync"),
    read = $("#readText"),
    trackEl = $("#track"),
    pctEl = $("#pct"),
    devNames = $$("#track span");
  const tilts = $$(".frame.tilt"),
    tiltCache = tilts.map(() => ({}));

  const words = (() => {
    const txt = read.textContent.trim();
    read.setAttribute("aria-label", txt);
    read.textContent = "";
    return txt.split(/\s+/).map((w, i, a) => {
      const s = document.createElement("span");
      s.className = "w";
      s.setAttribute("aria-hidden", "true");
      s.textContent = w;
      read.append(s, i < a.length - 1 ? " " : "");
      return s;
    });
  })();

  const setVar = (el, cache, k, v) => {
    if (cache[k] !== v) {
      cache[k] = v;
      el.style.setProperty(k, v);
    }
  };
  const setText = (el, v) => {
    if (el.textContent !== v) el.textContent = v;
  };

  const ribbon = $(".ribbon"),
    pageNo = $("#pageNo");
  const bookCache = {},
    misc = {};
  let lastWord = -1,
    lastDev = -1,
    lastPage = 0;

  function scrollTask() {
    const vh = innerHeight,
      sy = scrollY,
      max = document.documentElement.scrollHeight - vh;
    const rBook = visible.has(book) ? book.getBoundingClientRect() : null;
    const rSync = visible.has(sync) ? sync.getBoundingClientRect() : null;
    const rTilts = tilts.map((e) => (visible.has(e) ? e.getBoundingClientRect() : null));

    setVar(ribbon, misc, "--p", clamp(sy / Math.max(1, max)).toFixed(3));
    const page = Math.floor(sy / (vh * 0.9)) + 1;
    if (page !== lastPage) {
      lastPage = page;
      pageNo.textContent = page;
    }

    if (rBook || reduce) {
      const p = reduce ? 1 : clamp((vh * 0.62 - rBook.top) / (vh * 0.5));
      const o = ease(p) * 165;
      setVar(book, bookCache, "--p", p.toFixed(3));
      setVar(book, bookCache, "--o", o.toFixed(1));
      setVar(book, bookCache, "--co", clamp((150 - o) / 30).toFixed(2));
      cover.classList.toggle("moving", p > 0 && p < 1);
      cover.classList.toggle("gone", o >= 150);
    }

    if (rSync || reduce) {
      const p = reduce ? 1 : clamp(-rSync.top / Math.max(1, rSync.height - vh));
      const pr = clamp(p * 1.08);
      const n = Math.round(pr * words.length);
      if (n !== lastWord) {
        const [a, b] =
          lastWord < 0 ? [0, words.length] : [Math.min(n, lastWord), Math.max(n, lastWord)];
        for (let i = a; i < b; i++) words[i].classList.toggle("on", i < n);
        lastWord = n;
      }
      setVar(trackEl, misc, "--p", pr.toFixed(3));
      setText(pctEl, Math.round(pr * 100) + " %");
      const dev = Math.min(2, Math.floor(p * 3));
      if (dev !== lastDev) {
        lastDev = dev;
        devNames.forEach((d, i) => d.classList.toggle("on", i === dev));
      }
    }

    rTilts.forEach((r, i) => {
      if (r)
        setVar(
          tilts[i],
          tiltCache[i],
          "--t",
          reduce ? "0" : clamp((r.top - vh * 0.25) / (vh * 0.6)).toFixed(3),
        );
    });
    return false;
  }

  function frame() {
    queued = false;
    for (const f of [...tasks]) if (!f()) tasks.delete(f);
    if (tasks.size) request();
  }
  const onScroll = () => {
    tasks.add(scrollTask);
    request();
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  [title, book, sync, ...tilts].forEach((e) => vis.observe(e));
  onScroll();

  (() => {
    const en = document.documentElement.lang === "en";
    const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
    const wTxt = $("#wcTxt"),
      wSt = $("#wcSt"),
      wN = $("#wcWords"),
      wSrc = $("#wcSrc").textContent.replace(/\s+/g, " ").trim();
    const count = (s) => {
      const n = 152 + words(s);
      wN.textContent = en ? n + " words" : n + " mots";
    };
    const saved = () => {
      wSt.parentNode.classList.remove("busy");
      wSt.textContent = en ? "Saved and synced" : "Enregistré et synchronisé";
    };
    let typed = false;
    function type() {
      if (typed) return;
      typed = true;
      if (reduce) {
        wTxt.textContent = wSrc;
        count(wSrc);
        saved();
        return;
      }
      let i = 0;
      wSt.parentNode.classList.add("busy");
      wSt.textContent = en ? "Saving…" : "Enregistrement…";
      const step = () => {
        i = Math.min(wSrc.length, i + 1 + (Math.random() < 0.3));
        wTxt.textContent = wSrc.slice(0, i);
        count(wTxt.textContent);
        if (i < wSrc.length)
          setTimeout(step, /[,.;:]/.test(wSrc[i - 1]) ? 260 : 32 + Math.random() * 40);
        else setTimeout(saved, 700);
      };
      step();
    }
    count("");
    saved();

    const card = $("#lcard"),
      box = $("#lcTxt"),
      pp = $("#lcPP");
    const sents =
      $("#lcSrc")
        .textContent.replace(/\s+/g, " ")
        .trim()
        .match(/[^.!?…]+[.!?…]+[»”"]?\s*/g) || [];
    box.textContent = "";
    const spans = sents.map((s) => {
      const e = document.createElement("span");
      e.textContent = s;
      box.append(e);
      return e;
    });
    let at = 0,
      timer = 0,
      playing = !reduce,
      seen = false;
    const paint = () =>
      spans.forEach((e, i) => {
        e.classList.toggle("on", i === at);
        e.classList.toggle("done", i < at);
      });
    const tick = () => {
      clearTimeout(timer);
      if (!playing || !seen) return;
      timer = setTimeout(
        () => {
          at = (at + 1) % spans.length;
          paint();
          tick();
        },
        900 + sents[at].length * 55,
      );
    };
    const play = (on) => {
      playing = on;
      card.classList.toggle("paused", !on);
      tick();
    };
    pp.onclick = () => play(!playing);
    $$(".lc-voices button").forEach(
      (b) =>
        (b.onclick = () => {
          $$(".lc-voices button").forEach((x) => x.classList.toggle("on", x === b));
          at = 0;
          paint();
          play(true);
        }),
    );
    paint();
    card.classList.toggle("paused", !playing);

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.target.id === "wcard" && e.isIntersecting) type();
          if (e.target === card) {
            seen = e.isIntersecting;
            tick();
          }
        }),
      { threshold: 0.4 },
    );
    io.observe($("#wcard"));
    io.observe(card);
  })();

  (() => {
    const page = $("#pcPage"),
      note = $("#pcNote");
    if (!page || !note) return;
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    note.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      note.setPointerCapture(e.pointerId);
      note.classList.add("drag");
      const rz = e.target.id === "pcRz",
        P = page.getBoundingClientRect(),
        r0 = note.getBoundingClientRect(),
        x0 = e.clientX,
        y0 = e.clientY;
      const move = (ev) => {
        const dx = ev.clientX - x0,
          dy = ev.clientY - y0;
        if (rz) {
          note.style.setProperty("--w", cl(r0.width + dx, 130, P.right - r0.left) + "px");
          note.style.setProperty(
            "--h",
            cl(r0.height + dy, 100, Math.max(100, P.bottom - r0.top + 6)) + "px",
          );
        } else {
          note.style.setProperty(
            "--x",
            cl(r0.left - P.left + dx, -6, P.width - r0.width + 6) + "px",
          );
          note.style.setProperty("--y", cl(r0.top - P.top + dy, -6, P.height - 40) + "px");
        }
      };
      const up = () => {
        note.classList.remove("drag");
        note.removeEventListener("pointermove", move);
        note.removeEventListener("pointerup", up);
        note.removeEventListener("pointercancel", up);
      };
      note.addEventListener("pointermove", move);
      note.addEventListener("pointerup", up);
      note.addEventListener("pointercancel", up);
    });
  })();

  const spin = (zone, el, rx, ry, xr, yl) => {
    const set = () => {
      el.style.setProperty("--rx", rx);
      el.style.setProperty("--ry", ry);
    };
    zone.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      const x0 = e.clientX,
        y0 = e.clientY,
        a = rx,
        b = ry;
      let on = false;
      const move = (ev) => {
        const dx = ev.clientX - x0,
          dy = ev.clientY - y0;
        if (!on) {
          if (Math.hypot(dx, dy) < 5) return;
          on = true;
          zone.setPointerCapture(ev.pointerId);
          zone.classList.add("drag");
        }
        ry = yl ? clamp(b + dx * 0.4, -yl, yl) : b + dx * 0.5;
        rx = clamp(a - dy * 0.25, xr[0], xr[1]);
        set();
      };
      const up = () => {
        zone.classList.remove("drag");
        zone.removeEventListener("pointermove", move);
        zone.removeEventListener("pointerup", up);
        zone.removeEventListener("pointercancel", up);
      };
      zone.addEventListener("pointermove", move);
      zone.addEventListener("pointerup", up);
      zone.addEventListener("pointercancel", up);
    });
  };

  const sw = (btn, fn) =>
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", on);
      btn.querySelector(".mini").classList.toggle("on", on);
      fn(on);
    });

  const bump = (el, c = "pop") => {
    el.classList.remove(c);
    void el.offsetWidth;
    el.classList.add(c);
  };

  (() => {
    const box = $("#sc3d");
    if (!box) return;
    const mins = [28, 46, 12, 55, 38, 49, 24];
    const shape = [
      0, 0, 0, 0, 0, 0, 0.1, 0.5, 0.35, 0.05, 0, 0, 0.15, 0.2, 0, 0, 0, 0.1, 0.2, 0.3, 0.55, 0.9, 0.7,
      0.15,
    ];
    const day = (i, o) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      return d.toLocaleDateString(LANG, o);
    };
    const hours = $("#scHours"),
      label = $("#scDay");
    hours.innerHTML = "<i></i>".repeat(24);
    const cells = [...hours.children];
    const bars = mins.map((m, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sc-bar";
      b.innerHTML = '<i class="sd"></i><i class="tp"></i><i class="fr"></i><em></em>';
      b.lastChild.textContent = day(i, { weekday: "narrow" });
      b.setAttribute("aria-label", `${day(i, { weekday: "long" })} : ${m} min`);
      b.addEventListener("click", () => pick(i));
      box.append(b);
      return b;
    });
    const pick = (i) => {
      bars.forEach((b, k) => b.classList.toggle("on", k === i));
      const d = day(i, { weekday: "long" });
      label.textContent = `${d[0].toUpperCase() + d.slice(1)} · ${mins[i]} min · ${Math.round(mins[i] * 0.9)} pages`;
      cells.forEach((c, h) =>
        c.style.setProperty(
          "--v",
          clamp(shape[(h + 24 - (i % 3)) % 24] * (0.45 + mins[i] / 70)).toFixed(2),
        ),
      );
    };
    pick(6);
    const grow = () => bars.forEach((b, i) => (b.style.height = mins[i] * 2.4 + "px"));
    spin($("#scStage"), box, -16, -24, [-40, -4], 55);
    $("#scCoin").addEventListener("click", (e) => e.currentTarget.classList.toggle("flip"));
    if (reduce) return grow();
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        grow();
      },
      { threshold: 0.4 },
    );
    io.observe($("#scard"));
  })();

  (() => {
    const shelf = $("#fcShelf");
    if (!shelf) return;
    const books = $$(".fc-b", shelf),
      title = $("#fcTitle"),
      fav = $("#fcFav"),
      stars = $$("#fcStars button"),
      n = $("#fcN");
    const rate = [5, 4, 0, 3, 0];
    let cur = books[0];
    const paint = (r = rate[cur.dataset.i]) => {
      const on = cur.classList.contains("fav");
      title.textContent = cur.textContent.trim();
      fav.classList.toggle("on", on);
      fav.setAttribute("aria-pressed", on);
      fav.setAttribute("aria-label", t(on ? "fcUnstar" : "fcStar"));
      stars.forEach((s, k) => {
        s.classList.toggle("on", k < r);
        s.setAttribute("aria-checked", k + 1 === rate[cur.dataset.i]);
      });
      n.textContent = $$(".fc-b.fav", shelf).length;
    };
    const pick = (b) => {
      cur.classList.remove("sel");
      cur = b;
      b.classList.add("sel");
      paint();
    };
    books.forEach((b, i) => {
      b.dataset.i = i;
      b.tabIndex = 0;
      b.setAttribute("role", "button");
      b.addEventListener("click", () => pick(b));
      b.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        pick(b);
      });
    });
    $("#fcStars").setAttribute("aria-label", t("fcRate"));
    stars.forEach((s, k) => {
      s.addEventListener("pointerenter", () => paint(k + 1));
      s.addEventListener("pointerleave", () => paint());
      s.addEventListener("click", () => {
        rate[cur.dataset.i] = k + 1;
        paint();
      });
    });
    fav.addEventListener("click", () => {
      const x0 = new Map(books.map((b) => [b, b.getBoundingClientRect().left]));
      cur.classList.toggle("fav");
      shelf.append(
        ...[...books].sort(
          (a, b) =>
            b.classList.contains("fav") - a.classList.contains("fav") || a.dataset.i - b.dataset.i,
        ),
      );
      if (!reduce)
        books.forEach((b) => {
          const dx = (x0.get(b) - b.getBoundingClientRect().left) / 0.9;
          if (Math.abs(dx) > 1)
            b.animate([{ translate: `${dx}px 0` }, { translate: "0 0" }], {
              duration: 650,
              easing: "cubic-bezier(.2,.8,.2,1)",
            });
        });
      bump(fav);
      paint();
    });
    pick(books[0]);
  })();

  (() => {
    const card = $("#ocard");
    if (!card) return;
    const ps = $$("#ocTxt p"),
      txt = $("#ocTxt"),
      foot = $("#ocFoot"),
      page = $("#ocPage");
    let cur = 0,
      timer = 0;
    const go = (i) => {
      cur = (i + ps.length) % ps.length;
      ps.forEach((p, k) => p.classList.toggle("cur", k === cur));
      const p = ps[cur];
      txt.style.setProperty(
        "--sy",
        90 - (p.offsetTop - ps[0].offsetTop + p.offsetHeight / 2) + "px",
      );
      foot.textContent = t("ocPage", { p: 42 + cur, pc: Math.round(((42 + cur) / 318) * 100) });
    };
    ps.forEach((p, k) =>
      p.addEventListener("click", (e) => {
        e.stopPropagation();
        go(k === cur ? k + 1 : k);
      }),
    );
    page.tabIndex = 0;
    page.setAttribute("aria-label", t("ocFocus"));
    page.addEventListener("click", () => go(cur + 1));
    page.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, " ": 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      go(cur + d);
    });
    card.classList.add("focus");
    sw($("#ocFocus"), (on) => card.classList.toggle("focus", on));
    sw($("#ocAuto"), (on) => {
      clearInterval(timer);
      if (on) timer = setInterval(() => go(cur + 1), 2600);
    });
    $("#ocLum").addEventListener("input", (e) =>
      page.style.setProperty("--lum", e.target.value / 100),
    );
    $("#ocBl").addEventListener("input", (e) => page.style.setProperty("--bl", e.target.value / 220));
    go(0);
    addEventListener("resize", () => go(cur));
  })();

  (() => {
    const card = $("#hcard");
    if (!card) return;
    const url = $("#hcUrl"),
      what = $("#hcWhat"),
      book = $("#hcBook");
    const ABC = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const tok = () =>
      [...crypto.getRandomValues(new Uint8Array(10))].map((b) => ABC[b % ABC.length]).join("");
    const desc = () => {
      card.classList.remove("made");
      url.textContent = `${location.host}/app/#share=…`;
      what.textContent = [t("wcBook"), !card.classList.contains("nonotes") && t("shN")]
        .filter(Boolean)
        .join(" · ");
    };
    sw($("#hcNotes"), (on) => {
      card.classList.toggle("nonotes", !on);
      desc();
    });
    sw($("#hcCover"), (on) => {
      card.classList.toggle("plain", !on);
      desc();
    });
    $("#hcGo").addEventListener("click", () => {
      url.textContent = `${location.host}/app/#share=${tok()}`;
      bump(card, "made");
    });
    desc();
    if (!finePointer || reduce) return;
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      book.style.setProperty("--ty", -24 + ((e.clientX - r.left) / r.width - 0.5) * 36);
      book.style.setProperty("--tx", 4 - ((e.clientY - r.top) / r.height - 0.5) * 16);
    });
    card.addEventListener("pointerleave", () => {
      book.style.removeProperty("--ty");
      book.style.removeProperty("--tx");
    });
  })();

  (() => {
    const ph = $("#apPh");
    if (!ph) return;
    spin(ph, ph, 6, -18, [-25, 25], 0);
    $$(".ap-w", ph).forEach((w) => w.addEventListener("click", () => bump(w)));
  })();

  const roll = $("#roll"),
    track = roll.firstElementChild;
  const items = [...track.children];
  track.append(items[0].cloneNode(true));
  let ri = 0,
    rollOn = false;
  const fit = () =>
    (roll.style.width = items[ri % items.length].getBoundingClientRect().width + "px");
  fit();
  addEventListener("resize", fit);
  new IntersectionObserver((es) => (rollOn = es[0].isIntersecting)).observe(roll);
  if (!reduce)
    setInterval(() => {
      if (document.hidden || !rollOn) return;
      ri++;
      track.style.transition = "";
      track.style.transform = `translateY(${-ri * 1.15}em)`;
      roll.style.width = items[ri % items.length].getBoundingClientRect().width + "px";
      if (ri === items.length)
        setTimeout(() => {
          track.style.transition = "none";
          ri = 0;
          track.style.transform = "none";
        }, 750);
    }, 2200);

  const pre = $("#shCmd");
  const lines = pre.textContent.split("\n").map((l) => l.replace(/^\$ /, ""));
  pre.dataset.full = lines.join("\n");
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  if (!reduce) {
    pre.innerHTML = '<b>$</b> <span class="caret"></span>';
    new IntersectionObserver(
      (es, o) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          o.disconnect();
          let li = 0,
            ci = 0;
          const step = () => {
            const done = lines.slice(0, li).map((l) => "<b>$</b> " + esc(l));
            const curr =
              li < lines.length ? "<b>$</b> " + esc(lines[li].slice(0, ci)) : "<b>$</b> ";
            pre.innerHTML = [...done, curr].join("\n") + '<span class="caret"></span>';
            if (li >= lines.length) return;
            if (ci < lines[li].length) {
              ci++;
              setTimeout(step, 18 + Math.random() * 40);
            } else {
              li++;
              ci = 0;
              setTimeout(step, 380);
            }
          };
          setTimeout(step, 300);
        }),
      { threshold: 0.5 },
    ).observe(pre);
  }

  const store = {
    get: (k, d) => {
      if (!window.noveliaPrefsOk?.()) return d;
      try {
        const v = JSON.parse(localStorage[k] || "null");
        return v ?? d;
      } catch (e) {
        return d;
      }
    },
    set: (k, v) => {
      if (!window.noveliaPrefsOk?.()) return;
      try {
        localStorage[k] = JSON.stringify(v);
      } catch (e) {}
    },
  };
  const root = document.documentElement;
  const mk = (html) => {
    const d = document.createElement("div");
    d.innerHTML = html.trim();
    return d.firstElementChild;
  };
  const SVG = (p) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = {
    aa: '<path d="m3 18 5-12 5 12M4.8 14h6.4M15 18v-5.5a3 3 0 0 1 6 0V18M15 15h6"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    bm: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  };

  const LOOK = {
    theme: ["", "clair", "sepia", "nuit"],
    font: ["", "literata", "atkinson"],
    size: ["0.9", "", "1.15"],
  };
  const FONTS = { "": "Fraunces", literata: "Literata", atkinson: "Atkinson" };
  let look = Object.assign({ theme: "", font: "", size: "" }, store.get("noveliaSiteLook", {}));
  const panels = [];
  function applyLook() {
    for (const k of ["theme", "font"])
      look[k] ? (root.dataset[k] = look[k]) : delete root.dataset[k];
    look.size ? root.style.setProperty("--ts", look.size) : root.style.removeProperty("--ts");
    store.set("noveliaSiteLook", look);
    panels.forEach((f) => f());
    requestAnimationFrame(() => {
      const m = $("meta[name=theme-color]");
      if (m) m.content = getComputedStyle(document.body).backgroundColor;
      if (inkReady) measureInk();
      fit();
      onScroll();
      placeAll();
    });
  }
  function buildPanel(el) {
    const groups = [
      ["theme", t("tsTheme"), LOOK.theme.map((v) => [v, v ? t("th_" + v) : t("tsAuto")])],
      ["font", t("tsFont"), LOOK.font.map((v) => [v, FONTS[v]])],
      ["size", t("tsSize"), LOOK.size.map((v, i) => [v, "A", [t("tsS"), t("tsM"), t("tsL")][i]])],
    ];
    el.innerHTML =
      groups
        .map(
          ([k, lbl, opts]) =>
            `<div class="tg"><span class="tl">${lbl}</span><div class="chips" role="radiogroup" aria-label="${lbl}">` +
            opts
              .map(
                ([v, txt, aria], i) =>
                  `<button type="button" role="radio" data-k="${k}" data-v="${v}"${aria ? ` aria-label="${aria}"` : ""} class="c-${k}-${v || "def"} s${i}">${txt}</button>`,
              )
              .join("") +
            `</div></div>`,
        )
        .join("") + `<button type="button" class="tset-reset">${t("tsReset")}</button>`;
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("tset-reset")) look = { theme: "", font: "", size: "" };
      else look[b.dataset.k] = b.dataset.v;
      applyLook();
    });
    const sync = () =>
      el.querySelectorAll("[data-k]").forEach((b) => {
        const on = look[b.dataset.k] === b.dataset.v;
        b.classList.toggle("on", on);
        b.setAttribute("aria-checked", on);
      });
    panels.push(sync);
    sync();
  }
  buildPanel($("#tset"));

  const dock = mk(
    `<div class="dock" id="dock"><button type="button" class="dk" id="dAa" aria-expanded="false" aria-controls="aaPop">${SVG(IC.aa)}<span>${t("dockAa")}</span></button>` +
      `<button type="button" class="dk" id="dNotes" aria-controls="nd">${SVG(IC.pen)}<span>${t("dockNotes")}</span><b id="dCount">0</b></button></div>`,
  );
  const aaPop = mk(
    `<div class="aapop tset" id="aaPop" role="dialog" aria-label="${t("dockAa")}" hidden></div>`,
  );
  const nd = mk(
    `<aside class="nd" id="nd" aria-label="${t("notesT")}" hidden><header><h3>${t("notesT")}</h3><button type="button" class="ndx" aria-label="${t("close")}">${SVG(IC.x)}</button></header>` +
      `<div class="nd-list"></div><footer><button type="button" class="btn pri sm" id="ndMd">${t("notesMd")}</button><p>${t("notesLocal")}</p></footer></aside>`,
  );
  const resume = mk(
    `<button type="button" class="resume" hidden>${SVG(IC.bm)}<span></span></button>`,
  );
  document.body.append(dock, aaPop, nd, resume);
  buildPanel(aaPop);
  const setAa = (open) => {
    aaPop.hidden = !open;
    $("#dAa").setAttribute("aria-expanded", open);
  };
  const setNd = (open) => {
    nd.hidden = !open;
    if (open) {
      renderNotes();
      setAa(false);
      requestAnimationFrame(() => nd.classList.add("on"));
    } else nd.classList.remove("on");
  };
  $("#dAa").onclick = () => setAa(aaPop.hidden);
  $("#dNotes").onclick = () => setNd(nd.hidden);
  $(".ndx", nd).onclick = () => setNd(false);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setAa(false);
      setNd(false);
      hidePop();
    }
  });
  addEventListener("pointerdown", (e) => {
    if (!aaPop.hidden && !e.target.closest("#aaPop,#dAa")) setAa(false);
  });

  let dockOn = null;
  const dockCheck = () => {
    const on = scrollY > innerHeight * 0.55;
    if (on !== dockOn) {
      dockOn = on;
      dock.classList.toggle("on", on);
      if (!on) setAa(false);
    }
  };
  addEventListener("scroll", dockCheck, { passive: true });
  dockCheck();

  const COLORS = ["y", "g", "b", "p"];
  let notes = store.get("noveliaSiteNotes", []).filter((n) => n && n.text && n.id);
  const saveNotes = () => {
    store.set("noveliaSiteNotes", notes);
    updateCount();
    if (!nd.hidden) renderNotes();
  };
  const sections = () => $$("main > section[id]");
  const NO =
    "h1.ink,.fin-w,button,a,pre,.tset,.shbox,.track,.roll,.book,.frame,nav,.dock,.aapop,.nd,.hlpop";
  const usable = (n) => {
    const el = n.nodeType === 1 ? n : n.parentElement;
    return !!el && !el.closest(NO);
  };
  const textNodes = (sec) => {
    const w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (usable(n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const out = [];
    let n;
    while ((n = w.nextNode())) out.push(n);
    return out;
  };
  const secLabel = (sec) =>
    sec.id === "top"
      ? t("secTop")
      : sec.id === "fin"
        ? t("secFin")
        : ($(".label", sec) || {}).textContent || sec.id;

  function boundary(nodes, container, offset, isEnd) {
    if (container.nodeType === 3) {
      const i = nodes.indexOf(container);
      return i < 0 ? null : [i, offset];
    }
    const r = document.createRange();
    r.setStart(container, offset);
    if (!isEnd) {
      for (let i = 0; i < nodes.length; i++) if (r.comparePoint(nodes[i], 0) >= 0) return [i, 0];
      return null;
    }
    for (let i = nodes.length - 1; i >= 0; i--)
      if (r.comparePoint(nodes[i], nodes[i].length) <= 0) return [i, nodes[i].length];
    return null;
  }
  function wrap(nodes, si, so, ei, eo, n) {
    for (let i = si; i <= ei; i++) {
      let node = nodes[i];
      const a = i === si ? so : 0,
        b = i === ei ? eo : node.data.length;
      if (b <= a || (!node.data.slice(a, b).trim() && !(i > si && i < ei))) continue;
      if (b < node.data.length) node.splitText(b);
      if (a > 0) node = node.splitText(a);
      const m = document.createElement("mark");
      m.className = "hl u " + n.c;
      m.dataset.n = n.id;
      node.replaceWith(m);
      m.append(node);
    }
  }

  function place(n) {
    const sec = document.getElementById(n.sec);
    if (!sec || $(`mark[data-n="${n.id}"]`)) return true;
    const nodes = textNodes(sec),
      text = nodes.map((x) => x.data).join("");
    let at = -1;
    for (let k = 0; k <= (n.k || 0); k++) {
      at = text.indexOf(n.text, at + 1);
      if (at < 0) return false;
    }
    const end = at + n.text.length;
    let acc = 0,
      si,
      so,
      ei,
      eo;
    nodes.forEach((x, i) => {
      const L = x.data.length;
      if (si == null && at < acc + L) {
        si = i;
        so = at - acc;
      }
      if (ei == null && end <= acc + L) {
        ei = i;
        eo = end - acc;
      }
      acc += L;
    });
    if (si == null || ei == null) return false;
    wrap(nodes, si, so, ei, eo, n);
    return true;
  }
  const mine = () => notes.filter((n) => n.lang === LANG);
  function placeAll() {
    mine().forEach(place);
  }
  function unwrap(id) {
    $$(`mark[data-n="${id}"]`).forEach((m) => {
      const p = m.parentNode;
      m.replaceWith(...m.childNodes);
      p.normalize();
    });
  }

  const pop = mk(
    `<div class="hlpop" role="toolbar" hidden>` +
      COLORS.map(
        (c) =>
          `<button type="button" class="sw ${c}" data-c="${c}" aria-label="${t("hlColor", { c: t("c_" + c) })}"></button>`,
      ).join("") +
      `<button type="button" class="del" aria-label="${t("hlDel")}">${SVG(IC.trash)}</button></div>`,
  );
  document.body.append(pop);
  let popFor = null;
  function showPop(rect, target) {
    popFor = target;
    pop.hidden = false;
    pop.classList.toggle("edit", !!target.id);
    const touch = matchMedia("(pointer: coarse)").matches,
      w = pop.offsetWidth,
      h = pop.offsetHeight;
    const x = Math.max(8, Math.min(innerWidth - w - 8, rect.left + rect.width / 2 - w / 2));
    let y = touch ? rect.bottom + 14 : rect.top - h - 10;
    if (y < 70) y = rect.bottom + 12;
    if (y + h > innerHeight - 8) y = rect.top - h - 10;
    pop.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }
  function hidePop() {
    pop.hidden = true;
    popFor = null;
  }
  pop.addEventListener("pointerdown", (e) => e.preventDefault());
  pop.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !popFor) return;
    if (popFor.id) {
      const n = notes.find((x) => x.id === popFor.id);
      if (b.classList.contains("del")) {
        unwrap(popFor.id);
        notes = notes.filter((x) => x !== n);
      } else if (n) {
        n.c = b.dataset.c;
        $$(`mark[data-n="${n.id}"]`).forEach((m) => (m.className = "hl u " + n.c));
      }
      saveNotes();
      hidePop();
      return;
    }
    if (!b.dataset.c) return;
    const r = popFor.range,
      sec = (
        r.commonAncestorContainer.nodeType === 1
          ? r.commonAncestorContainer
          : r.commonAncestorContainer.parentElement
      ).closest("main > section[id]");
    if (!sec) return hidePop();
    const nodes = textNodes(sec),
      s0 = boundary(nodes, r.startContainer, r.startOffset, false),
      e0 = boundary(nodes, r.endContainer, r.endOffset, true);
    if (!s0 || !e0) return hidePop();
    const before = nodes.slice(0, s0[0]).reduce((a, x) => a + x.data.length, 0) + s0[1];
    const text = nodes
      .map((x) => x.data)
      .join("")
      .slice(before, nodes.slice(0, e0[0]).reduce((a, x) => a + x.data.length, 0) + e0[1]);
    if (!text.trim()) return hidePop();
    const all = nodes.map((x) => x.data).join("");
    let k = 0,
      i = -1;
    while ((i = all.indexOf(text, i + 1)) >= 0 && i < before) k++;
    const n = {
      id: Math.random().toString(36).slice(2, 10),
      lang: LANG,
      sec: sec.id,
      text,
      k,
      o: before,
      c: b.dataset.c,
      at: Date.now(),
    };
    wrap(nodes, s0[0], s0[1], e0[0], e0[1], n);
    notes.push(n);
    getSelection().removeAllRanges();
    saveNotes();
    hidePop();
    $("#dNotes").classList.remove("pulse");
    void $("#dNotes").offsetWidth;
    $("#dNotes").classList.add("pulse");
  });
  let selT;
  const onSel = () => {
    clearTimeout(selT);
    selT = setTimeout(() => {
      const sel = getSelection();
      if (!sel.rangeCount || sel.isCollapsed) {
        if (popFor && popFor.range) hidePop();
        return;
      }
      const r = sel.getRangeAt(0),
        a = r.startContainer,
        b = r.endContainer;
      const sa = (a.nodeType === 1 ? a : a.parentElement).closest("main > section[id]"),
        sb = (b.nodeType === 1 ? b : b.parentElement).closest("main > section[id]");
      if (!sa || sa !== sb || !String(sel).trim() || !usable(a) || !usable(b)) return hidePop();
      const rect = r.getBoundingClientRect();
      if (!rect.width && !rect.height) return hidePop();
      showPop(rect, { range: r.cloneRange() });
    }, 180);
  };
  document.addEventListener("selectionchange", onSel);
  document.addEventListener("click", (e) => {
    const m = e.target.closest("mark.u");
    if (m && getSelection().isCollapsed) {
      showPop(m.getBoundingClientRect(), { id: m.dataset.n });
      return;
    }
    if (!e.target.closest(".hlpop") && getSelection().isCollapsed) hidePop();
  });
  addEventListener(
    "scroll",
    () => {
      if (popFor && popFor.id) hidePop();
    },
    { passive: true },
  );

  function updateCount() {
    const n = mine().length;
    $("#dCount").textContent = n;
    dock.classList.toggle("has", n > 0);
  }
  function renderNotes() {
    const list = $(".nd-list", nd),
      order = sections().map((s) => s.id),
      ns = mine().sort((a, b) => order.indexOf(a.sec) - order.indexOf(b.sec) || a.o - b.o);
    $("#ndMd").disabled = !ns.length;
    if (!ns.length) {
      list.innerHTML = `<p class="nd-empty">${t("notesEmpty")}</p>`;
      return;
    }
    let html = "",
      last = "";
    for (const n of ns) {
      if (n.sec !== last) {
        last = n.sec;
        const s = document.getElementById(n.sec);
        html += `<h4>${esc(s ? secLabel(s) : n.sec)}</h4>`;
      }
      html += `<div class="nq ${n.c}" data-n="${n.id}" tabindex="0"><p>${esc(n.text.trim())}</p><button type="button" class="nqx" aria-label="${t("hlDel")}">${SVG(IC.x)}</button></div>`;
    }
    list.innerHTML = html;
  }
  $(".nd-list", nd).addEventListener("click", (e) => {
    const q = e.target.closest(".nq");
    if (!q) return;
    const id = q.dataset.n;
    if (e.target.closest(".nqx")) {
      unwrap(id);
      notes = notes.filter((x) => x.id !== id);
      saveNotes();
      return;
    }
    const m = $(`mark[data-n="${id}"]`);
    if (!m) return;
    if (innerWidth < 760) setNd(false);
    m.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    $$(`mark[data-n="${id}"]`).forEach((x) => {
      x.classList.remove("flash");
      void x.offsetWidth;
      x.classList.add("flash");
    });
  });
  $("#ndMd").onclick = () => {
    const order = sections().map((s) => s.id),
      ns = mine().sort((a, b) => order.indexOf(a.sec) - order.indexOf(b.sec) || a.o - b.o);
    let md = "# Novelia\n",
      last = "";
    for (const n of ns) {
      if (n.sec !== last) {
        last = n.sec;
        const s = document.getElementById(n.sec);
        md += `\n## ${s ? secLabel(s) : n.sec}\n`;
      }
      md += `\n> ${n.text.trim().replace(/\s+/g, " ")}\n`;
    }
    navigator.clipboard.writeText(md).then(
      () => {
        const b = $("#ndMd"),
          o = b.textContent;
        b.textContent = t("notesCopied");
        setTimeout(() => (b.textContent = o), 1500);
      },
      () => {},
    );
  };
  placeAll();
  updateCount();

  const was = store.get("noveliaSitePos", null);
  if (
    was &&
    !location.hash &&
    was.y > innerHeight &&
    Date.now() - was.at < 30 * 864e5 &&
    scrollY < 40
  ) {
    $("span", resume).textContent = t("resumeAt", { n: was.page || 2 });
    resume.hidden = false;
    requestAnimationFrame(() => resume.classList.add("on"));
    const bye = () => {
      resume.classList.remove("on");
      setTimeout(() => (resume.hidden = true), 400);
      removeEventListener("scroll", far);
    };
    const far = () => {
      if (scrollY > innerHeight * 0.5) bye();
    };
    resume.onclick = () => {
      scrollTo({ top: was.y, behavior: reduce ? "auto" : "smooth" });
      bye();
    };
    addEventListener("scroll", far, { passive: true });
    setTimeout(bye, 12000);
  }
  let posT;
  addEventListener(
    "scroll",
    () => {
      clearTimeout(posT);
      posT = setTimeout(
        () =>
          store.set("noveliaSitePos", { y: Math.round(scrollY), page: lastPage, at: Date.now() }),
        500,
      );
    },
    { passive: true },
  );
  if (Object.values(look).some(Boolean)) applyLook();
})();
