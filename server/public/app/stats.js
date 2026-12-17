window.NoveliaStats = (() => {
  const L = () => (LANG === "fr" ? "fr" : "en");
  const TX = {
    fr: {
      title: "Statistiques",
      all: "Tout voir",
      today: "Aujourd’hui",
      yday: "Hier",
      week: "7 derniers jours",
      cmp: "Comparer deux jours",
      total: "En tout",
      time: "Temps de lecture",
      pages: "Pages tournées",
      done: "Livres terminés",
      prog: "Progression générale",
      streak: "Jours d’affilée",
      badges: "Badges",
      next: "Prochain objectif",
      vsY: "vs hier",
      vsW: "vs semaine d’avant",
      same: "comme hier",
      none: "Ouvrez un livre : votre temps de lecture et vos pages apparaîtront ici.",
      got: "Badge débloqué : {b}",
      gotN: "{n} badges débloqués",
      b_pages: "{n} pages",
      b_hours: "{n} h de lecture",
      b_done: ["{n} livre terminé", "{n} livres terminés"],
      b_added: ["{n} livre ajouté", "{n} livres ajoutés"],
      b_streak: "{n} jours d’affilée",
      b_days: ["{n} jour de lecture", "{n} jours de lecture"],
      b_dayh: "{n} h en une journée",
      b_dayp: "{n} pages en une journée",
      lvl: "Niveau {n}",
      max: "Niveau max",
      of: "{a} sur {b}",
      pg: "p.",
      dayT: "Détail du jour",
      dayH: "Touchez un jour de la semaine ou de la comparaison pour voir ses heures.",
      noH: "Pas de détail horaire pour ce jour.",
    },
    en: {
      title: "Statistics",
      all: "See all",
      today: "Today",
      yday: "Yesterday",
      week: "Last 7 days",
      cmp: "Compare two days",
      total: "All time",
      time: "Reading time",
      pages: "Pages turned",
      done: "Books finished",
      prog: "Overall progress",
      streak: "Day streak",
      badges: "Badges",
      next: "Next goal",
      vsY: "vs yesterday",
      vsW: "vs previous week",
      same: "same as yesterday",
      none: "Open a book: your reading time and pages will show up here.",
      got: "Badge unlocked: {b}",
      gotN: "{n} badges unlocked",
      b_pages: "{n} pages",
      b_hours: "{n} h of reading",
      b_done: ["{n} book finished", "{n} books finished"],
      b_added: ["{n} book added", "{n} books added"],
      b_streak: "{n}-day streak",
      b_days: ["{n} day of reading", "{n} days of reading"],
      b_dayh: "{n} h in one day",
      b_dayp: "{n} pages in one day",
      lvl: "Level {n}",
      max: "Max level",
      of: "{a} of {b}",
      pg: "p.",
      dayT: "Day detail",
      dayH: "Tap a day in the week or the comparison to see its hours.",
      noH: "No hourly detail for this day.",
    },
  };
  const tx = (k, v = {}) => {
    const s = TX[L()][k];
    return (Array.isArray(s) ? s[v.n == 1 ? 0 : 1] : s).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  };
  const BADGES = [
    ["pages", [10, 100, 200, 500, 1000, 2500, 5000, 10000], "#6d5bd0", 5000],
    ["hours", [1, 5, 10, 25, 50, 100, 250, 500], "#d0743c", 250],
    ["done", [1, 3, 5, 10, 25, 50, 100], "#3c9a6a", 50],
    ["added", [1, 10, 25, 50, 100, 250], "#3c7fd0", 250],
    ["streak", [3, 7, 14, 30, 60, 100, 200, 365], "#c4473a", 365],
    ["days", [3, 7, 15, 30, 60, 100, 200, 365], "#b0489a", 365],
    ["dayh", [1, 2, 4], "#2f9aa8"],
    ["dayp", [50, 100, 250], "#8a6d2f"],
  ];
  const goal = ([, steps, , grow], i) =>
    i < steps.length ? steps[i] : grow ? steps.at(-1) + grow * (i - steps.length + 1) : null;
  const K = "noveliaStats";
  let DEV = localStorage.noveliaDev;
  if (!DEV) localStorage.noveliaDev = DEV = Math.random().toString(36).slice(2, 12);
  const off = () => localStorage.noveliaNoStats === "1";
  let S = {};
  try {
    S = JSON.parse(localStorage[K] || "{}") || {};
  } catch (e) {}
  const day = (d = new Date()) => d.toLocaleDateString("sv");
  const ago = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return day(d);
  };
  const save = () => {
    localStorage[K] = JSON.stringify(S);
  };
  const add = (s, p) => {
    if (off()) return;
    const m = (S[DEV] ||= {}),
      v = (m[day()] ||= [0, 0]);
    v[0] = Math.min(86400, v[0] + s);
    if (s) {
      const h = (v[2] ||= Array(24).fill(0)),
        H = new Date().getHours();
      h[H] = Math.min(3600, h[H] + s);
    }
    v[1] += p;
    save();
  };

  let on = false,
    last = 0,
    prev = null;
  const act = () => (last = Date.now());
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach((e) =>
    addEventListener(e, act, { passive: true, capture: true }),
  );
  setInterval(() => {
    if (on && !document.hidden && Date.now() - last < 300000) add(15, 0);
  }, 15000);

  const merge = (r) => {
    if (off()) return;
    for (const [dv, days] of Object.entries(r || {})) {
      const m = (S[dv] ||= {});
      for (const [d, v] of Object.entries(days || {})) {
        const [s, p, h] = m[d] || [0, 0];
        m[d] = [Math.max(s, v[0] || 0), Math.max(p, v[1] || 0)];
        if (h || Array.isArray(v[2])) m[d][2] = Array.from({ length: 24 }, (_, i) => Math.max(h?.[i] || 0, v[2]?.[i] || 0));
      }
    }
    save();
  };
  const days = () => {
    const r = {};
    for (const m of Object.values(S))
      for (const [d, [s, p, h]] of Object.entries(m)) {
        const x = (r[d] ||= [0, 0]);
        x[0] += s;
        x[1] += p;
        if (h) h.forEach((v, i) => ((x[2] ||= Array(24).fill(0))[i] += v || 0));
      }
    return r;
  };

  let lib = { done: 0, added: 0, prog: 0, n: 0 };
  function summary() {
    const D = days(),
      g = (d) => D[d] || [0, 0];
    let sec = 0,
      pages = 0;
    for (const [s, p] of Object.values(D)) {
      sec += s;
      pages += p;
    }
    let streak = 0;
    for (let i = g(ago(0))[0] >= 60 || g(ago(0))[1] ? 0 : 1; ; i++) {
      const [s, p] = g(ago(i));
      if (s < 60 && !p) break;
      streak++;
    }
    const week = [...Array(7)].map((_, i) => [ago(6 - i), ...g(ago(6 - i))]);
    let pw = 0;
    for (let i = 7; i < 14; i++) pw += g(ago(i))[0];
    const read = Object.keys(D)
      .filter((d) => D[d][0] >= 60 || D[d][1])
      .sort();
    let best = streak,
      run = 0;
    read.forEach((d, i) => {
      run = i && Math.round((new Date(d + "T12:00") - new Date(read[i - 1] + "T12:00")) / 864e5) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
    });
    const val = {
      pages,
      hours: Math.floor(sec / 3600),
      done: lib.done,
      added: lib.added,
      streak: best,
      days: read.length,
      dayh: Math.floor(Math.max(0, ...Object.values(D).map((x) => x[0])) / 3600),
      dayp: Math.max(0, ...Object.values(D).map((x) => x[1])),
    };
    const got = [],
      next = [],
      all = [];
    for (const b of BADGES) {
      const [k, , c] = b,
        v = val[k];
      let i = 0;
      for (; goal(b, i) != null && v >= goal(b, i); i++) got.push({ id: k + goal(b, i), k, n: goal(b, i), c });
      const nx = goal(b, i),
        pv = i ? goal(b, i - 1) : 0,
        r = nx == null ? 1 : (v - pv) / (nx - pv);
      all.push({ k, c, v, lvl: i, n: i ? pv : nx, nx, r });
      if (nx != null) next.push({ k, n: nx, c, v, r });
    }
    next.sort((a, b) => b.r - a.r);
    return {
      today: g(ago(0)),
      yday: g(ago(1)),
      week,
      prevWeek: pw,
      sec,
      pages,
      streak,
      got,
      next,
      all,
      lib,
      g,
    };
  }

  const dur = (s) => {
    const m = Math.round(s / 60);
    return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0");
  };
  const label = (b) => tx("b_" + b.k, { n: b.n.toLocaleString(L()) });
  const wd = (d) =>
    new Date(d + "T12:00").toLocaleDateString(L(), { weekday: "short" }).replace(".", "");
  const delta = (a, b, vs) => {
    const d = Math.round((a - b) / 60);
    if (!d) return `<span class="st-d">${tx("same")}</span>`;
    return `<span class="st-d ${d > 0 ? "up" : "dn"}">${d > 0 ? "+" : "−"}${dur(Math.abs(d) * 60)} ${vs}</span>`;
  };
  const ring = (c, r, op = 1) =>
    `<circle cx="24" cy="24" r="21" fill="none" stroke="${c}" stroke-opacity="${op}" stroke-width="3" stroke-dasharray="${(132 * Math.min(1, r)).toFixed(1)} 132" transform="rotate(-90 24 24)"/>`;
  const medal = (b, lock, r = 0, sub = "") =>
    `<div class="st-b${lock ? " lock" : ""}" title="${label(b)}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="${lock ? "var(--soft)" : b.c}"/>${lock ? ring(b.c, r) : `<circle cx="24" cy="24" r="16" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>${r && r < 1 ? ring("#fff", r, 0.85) : ""}`}<text x="24" y="29" text-anchor="middle" font-size="${b.n >= 1000 ? 11 : 14}" font-weight="700" fill="${lock ? "var(--muted)" : "#fff"}">${b.n >= 1000 ? b.n / 1000 + "k" : b.n}</text></svg><span>${label(b)}</span>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const tier = (b) => {
    const f = (x) => x.toLocaleString(L()),
      p = b.nx == null ? "" : `${f(b.v)} / ${f(b.nx)}`;
    return medal(b, !b.lvl, b.r, b.lvl ? (b.nx == null ? tx("max") : tx("lvl", { n: b.lvl }) + " · " + p) : p);
  };
  const bars = (week, big) => {
    const mx = Math.max(600, ...week.map((w) => w[1]));
    return `<div class="st-bars${big ? " big" : ""}">${week.map(([d, s, p], i) => `<${big ? `button type="button" data-d="${d}"` : "div"} class="st-bar${i === 6 ? " on" : ""}" title="${wd(d)} : ${dur(s)} · ${p} ${tx("pg")}"><i style="height:${Math.max(3, (s / mx) * (big ? 82 : 100))}%"></i>${big ? `<span>${wd(d)}</span>` : ""}</${big ? "button" : "div"}>`).join("")}</div>`;
  };

  function preview(el, open) {
    const s = summary();
    el.innerHTML = `<div class="sect"><h3>${tx("title")}</h3><div class="tools"><button class="btn ghost" id="stAll">${tx("all")}</button></div></div>`;
    const c = document.createElement("div");
    c.className = "st-mini";
    c.innerHTML = `<div><div class="st-k">${tx("today")}</div><div class="st-v">${dur(s.today[0])}</div>${delta(s.today[0], s.yday[0], tx("vsY"))}</div><div><div class="st-k">${tx("streak")}</div><div class="st-v">${s.streak}</div><div class="st-d">${s.today[1]} ${tx("pg")} ${tx("today").toLowerCase()}</div></div>${bars(s.week)}${s.next[0] ? `<div class="st-nx">${medal(s.next[0], true, s.next[0].r)}<div class="st-k">${tx("next")}</div></div>` : ""}`;
    c.onclick = open;
    el.append(c);
    el.querySelector("#stAll").onclick = open;
    return c;
  }

  function page(el) {
    const s = summary(),
      k = (a, b) =>
        `<div class="st-c"><div class="st-k">${a}</div><div class="st-v">${b}</div></div>`;
    const cmp = (a, b) => {
      const A = s.g(a),
        B = s.g(b),
        m = Math.max(60, A[0], B[0]),
        row = (d, v) =>
          `<div class="st-cr" data-d="${d}" role="button" tabindex="0"><span>${new Date(d + "T12:00").toLocaleDateString(L(), { weekday: "short", day: "numeric", month: "short" })}</span><div class="tr"><i style="width:${(v[0] / m) * 100}%"></i></div><b>${dur(v[0])}</b><em>${v[1]} ${tx("pg")}</em></div>`;
      return row(a, A) + row(b, B);
    };
    const wk = s.week.reduce((a, w) => a + w[1], 0),
      wp = s.week.reduce((a, w) => a + w[2], 0);
    const hr = (i) => new Date(2000, 0, 1, i).toLocaleTimeString(L(), { hour: "numeric" });
    const detail = (d) => {
      const [sec, p, h] = s.g(d),
        mx = Math.max(300, ...(h || [])),
        on = (h || []).map((v, i) => [i, v]).filter(([, v]) => v >= 60);
      return `<h4>${tx("dayT")} · ${new Date(d + "T12:00").toLocaleDateString(L(), { weekday: "long", day: "numeric", month: "long" })}</h4><div class="st-big">${dur(sec)}</div><div>${p} ${tx("pg")}</div>${
        h
          ? `<div class="st-bars big st-hours">${h.map((v, i) => `<div class="st-bar${v >= 60 ? " on" : ""}" title="${hr(i)} : ${dur(v)}"><i style="height:${Math.max(3, (v / mx) * 82)}%"></i><span>${i % 6 ? "" : hr(i)}</span></div>`).join("")}</div><div class="st-hl">${on.map(([i, v]) => `<span><b>${hr(i)} – ${hr((i + 1) % 24)}</b> ${dur(v)}</span>`).join("")}</div>`
          : `<p class="mut">${sec ? tx("noH") : tx("none")}</p>`
      }<p class="mut st-tip">${tx("dayH")}</p>`;
    };
    el.innerHTML = `${s.sec ? "" : `<p class="mut">${tx("none")}</p>`}
<section class="st-grid">
  <div class="st-card"><h4>${tx("today")}</h4><div class="st-big">${dur(s.today[0])}</div><div>${s.today[1]} ${tx("pg")}</div>${delta(s.today[0], s.yday[0], tx("vsY"))}</div>
  <div class="st-card"><h4>${tx("week")}</h4><div class="st-big">${dur(wk)}</div><div>${wp} ${tx("pg")}</div>${delta(wk, s.prevWeek, tx("vsW"))}${bars(s.week, true)}</div>
  <div class="st-card"><h4>${tx("cmp")}</h4><div class="st-pick"><input type="date" id="stA" aria-label="${tx("cmp")} 1" value="${ago(0)}" max="${ago(0)}"><input type="date" id="stB" aria-label="${tx("cmp")} 2" value="${ago(1)}" max="${ago(0)}"></div><div id="stCmp">${cmp(ago(0), ago(1))}</div></div>
  <div class="st-card"><h4>${tx("total")}</h4><div class="st-row">${k(tx("time"), dur(s.sec))}${k(tx("pages"), s.pages.toLocaleString(L()))}${k(tx("done"), tx("of", { a: s.lib.done, b: s.lib.n }))}${k(tx("streak"), s.streak)}</div><div class="st-k">${tx("prog")}</div><div class="prog"><div class="tr"><i style="width:${Math.round(s.lib.prog * 100)}%"></i></div><span>${pctS(s.lib.prog)}</span></div></div>
  <div class="st-card st-day" id="stDay">${detail(ago(0))}</div>
</section>
<h3 class="st-h">${tx("badges")}</h3>
<div class="st-badges">${s.all.map(tier).join("")}</div>`;
    const re = () =>
      ($("stCmp").innerHTML = cmp($("stA").value || ago(0), $("stB").value || ago(1)));
    $("stA").onchange = $("stB").onchange = re;
    const pick = (e) => {
      const t = e.target.closest("[data-d]");
      if (!t || (e.type === "keydown" && e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault();
      $("stDay").innerHTML = detail(t.dataset.d);
      $("stDay").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
    };
    el.querySelector(".st-grid").onclick = el.querySelector(".st-grid").onkeydown = pick;
  }

  function fresh(toast) {
    if (off()) return;
    const s = summary();
    let seen = null;
    try {
      seen = JSON.parse(localStorage.noveliaBadgeSeen || "null");
    } catch (e) {}
    const ids = s.got.map((b) => b.id),
      neu = seen ? s.got.filter((b) => !seen.includes(b.id)) : s.got;
    localStorage.noveliaBadgeSeen = JSON.stringify(ids);
    if (neu.length)
      toast(neu.length === 1 ? tx("got", { b: label(neu[0]) }) : tx("gotN", { n: neu.length }));
  }

  function widgets() {
    const s = summary();
    return {
      stats: {
        title: tx("title"),
        today: tx("today"),
        t: dur(s.today[0]),
        p: s.today[1] + " " + tx("pg"),
        d: Math.round((s.today[0] - s.yday[0]) / 60),
        vs: tx("vsY"),
        streak: tx("streak") + (L() === "fr" ? " : " : ": ") + s.streak,
        week: s.week.map(([d, sec]) => [wd(d), sec]),
      },
      badges: {
        title: tx("badges"),
        got: s.got.slice(-4).map((b) => ({ n: b.n, c: b.c, l: label(b) })),
        next: s.next.slice(0, 2).map((b) => ({ n: b.n, c: b.c, l: label(b), r: b.r })),
        nextL: tx("next"),
        count: s.got.length,
      },
    };
  }

  return {
    tx,
    open() {
      on = true;
      prev = null;
      act();
    },
    close() {
      on = false;
    },
    turn(l) {
      const s = l && l.start;
      act();
      if (!s) return;
      const k = [s.index || 0, (s.displayed && s.displayed.page) || 0];
      if (prev && (k[0] > prev[0] || (k[0] === prev[0] && k[1] > prev[1]))) add(0, 1);
      prev = k;
    },
    act,
    data: () => S,
    off,
    refuse(no) {
      if (!no) return localStorage.removeItem("noveliaNoStats");
      localStorage.noveliaNoStats = "1";
      S = {};
      localStorage.removeItem(K);
      localStorage.removeItem("noveliaBadgeSeen");
    },
    merge,
    setLib(v) {
      lib = v;
    },
    summary,
    preview,
    page,
    fresh,
    widgets,
  };
})();
