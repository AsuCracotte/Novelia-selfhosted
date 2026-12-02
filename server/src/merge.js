const items = (a = [], b = []) => {
  const m = new Map(a.map((x) => [x.cfi, x]));
  for (const r of b) {
    const l = m.get(r.cfi);
    if (!l || (l.updated || 0) < (r.updated || 0))
      m.set(r.cfi, { ...r, deleted: r.deleted ? 1 : 0 });
  }
  return [...m.values()];
};

function mergeState(cur, inc) {
  if (inc.removed) return { hash: inc.hash, removed: inc.removed };
  const c =
    cur && !cur.removed ? cur : { position: {}, bookmarks: [], highlights: [], postits: [] };
  const newer = (inc.position?.updated || 0) > (c.position?.updated || 0);

  const name =
    (inc.name?.updated || 0) > (c.name?.updated || 0)
      ? inc.name
      : c.name || { title: "", updated: 0 };
  return {
    hash: inc.hash,
    title: name.title || inc.title || c.title || "",
    name,
    author: inc.author || c.author || "",
    position: newer ? inc.position : c.position || { cfi: "", progress: 0, updated: 0 },
    bookmarks: items(c.bookmarks, inc.bookmarks),
    highlights: items(c.highlights, inc.highlights),
    postits: items(c.postits, inc.postits),

    cover:
      (inc.cover?.updated || 0) > (c.cover?.updated || 0)
        ? inc.cover
        : c.cover || { updated: 0, custom: false },
    review:
      (inc.review?.updated || 0) > (c.review?.updated || 0)
        ? inc.review
        : c.review || { stars: 0, text: "", updated: 0 },
    fav: (inc.fav?.updated || 0) > (c.fav?.updated || 0) ? inc.fav : c.fav || { on: false, updated: 0 },
  };
}

function mergeDraft(cur, inc) {
  if (!cur) return inc;
  const meta =
    (inc.updated || 0) > (cur.updated || 0) ? { ...inc, cover: inc.cover ?? cur.cover } : cur;
  const m = new Map(cur.chapters.map((c) => [c.id, c]));
  for (const c of inc.chapters) {
    const l = m.get(c.id);
    if (!l || (l.updated || 0) < (c.updated || 0)) m.set(c.id, c);
  }
  return { ...meta, chapters: meta.deleted ? [] : [...m.values()] };
}
const DEV = /^[A-Za-z0-9_-]{1,40}$/,
  DAY = /^\d{4}-\d{2}-\d{2}$/;
const num = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
function mergeStats(cur, inc) {
  const out = { ...cur };
  for (const [dev, days] of Object.entries(inc || {})) {
    if (!DEV.test(dev) || !days || typeof days !== "object") continue;
    const d = { ...out[dev] };
    for (const [day, v] of Object.entries(days)) {
      if (!DAY.test(day) || !Array.isArray(v)) continue;
      const [s, p, h] = d[day] || [0, 0];
      d[day] = [Math.max(s, num(v[0], 86400)), Math.max(p, num(v[1], 100000))];
      if (Array.isArray(h) || (Array.isArray(v[2]) && v[2].length === 24))
        d[day][2] = Array.from({ length: 24 }, (_, i) =>
          Math.max(num(h?.[i], 3600), Array.isArray(v[2]) && v[2].length === 24 ? num(v[2][i], 3600) : 0),
        );
    }
    out[dev] = d;
  }
  return out;
}
module.exports = { mergeState, mergeDraft, mergeStats };
