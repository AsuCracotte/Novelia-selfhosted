const test = require("node:test");
const assert = require("node:assert");
const { mergeDraft, mergeState } = require("../src/merge");

const ch = (id, html, updated, deleted = 0) => ({
  id,
  title: id,
  html,
  created: 1,
  updated,
  deleted,
});
test("deux appareils écrivent deux chapitres différents : rien n'est perdu", () => {
  const server = {
    id: "d",
    title: "A",
    updated: 10,
    chapters: [ch("c1", "un", 10), ch("c2", "deux", 10)],
  };
  const phone = {
    id: "d",
    title: "A",
    updated: 10,
    chapters: [ch("c1", "un modifié", 20), ch("c2", "deux", 10)],
  };
  const laptop = {
    id: "d",
    title: "B",
    updated: 30,
    chapters: [ch("c1", "un", 10), ch("c2", "deux modifié", 25)],
  };
  const m = mergeDraft(mergeDraft(server, phone), laptop);
  assert.equal(m.title, "B");
  assert.deepEqual(
    m.chapters.map((c) => c.html),
    ["un modifié", "deux modifié"],
  );
});
test("chapitre supprimé : la pierre tombale plus récente gagne ; livre supprimé : chapitres vidés", () => {
  const a = { id: "d", updated: 1, chapters: [ch("c1", "x", 5)] };
  assert.equal(
    mergeDraft(a, { id: "d", updated: 1, chapters: [ch("c1", "", 6, 1)] }).chapters[0].deleted,
    1,
  );
  assert.equal(
    mergeDraft(a, { id: "d", updated: 1, chapters: [ch("c1", "", 4, 1)] }).chapters[0].deleted,
    0,
  );
  assert.deepEqual(mergeDraft(a, { id: "d", updated: 9, deleted: 1, chapters: [] }).chapters, []);
});
test("envoi partiel : chapitres absents et couverture absente restent tels quels", () => {
  const cur = {
    id: "d",
    updated: 1,
    cover: "data:x",
    chapters: [ch("c1", "un", 1), ch("c2", "deux", 1)],
  };
  const m = mergeDraft(cur, { id: "d", updated: 2, title: "T", chapters: [ch("c2", "DEUX", 2)] });
  assert.equal(m.cover, "data:x");
  assert.deepEqual(
    m.chapters.map((c) => c.html),
    ["un", "DEUX"],
  );
  assert.equal(mergeDraft(cur, { id: "d", updated: 3, cover: "", chapters: [] }).cover, "");
});

test("titre renommé : le plus récent gagne, les anciens clients ne l'écrasent pas", () => {
  const a = mergeState(null, {
    hash: "h",
    title: "Fichier",
    name: { title: "Mon titre", updated: 5 },
  });
  assert.equal(a.title, "Mon titre");
  const old = mergeState(a, { hash: "h", title: "Fichier" });
  assert.equal(old.title, "Mon titre");
  assert.equal(
    mergeState(old, { hash: "h", title: "Fichier", name: { title: "Autre", updated: 3 } }).title,
    "Mon titre",
  );
  assert.equal(
    mergeState(old, { hash: "h", title: "Fichier", name: { title: "Neuf", updated: 9 } }).title,
    "Neuf",
  );
});

test("post-it : le plus récent gagne, suppression conservée, client d'avant (sans post-it) n'efface rien", () => {
  const p = (text, updated, deleted = 0) => ({
    cfi: "epubcfi(/6/4!/4/2/1:0)",
    color: "yellow",
    text,
    created: 1,
    updated,
    deleted,
  });
  let m = mergeState(null, { hash: "h", postits: [p("idée", 5)] });
  m = mergeState(m, { hash: "h", postits: [p("idée modifiée", 9)] });
  assert.equal(m.postits[0].text, "idée modifiée");
  m = mergeState(m, { hash: "h", bookmarks: [], highlights: [] });
  assert.equal(m.postits.length, 1);
  m = mergeState(m, { hash: "h", postits: [p("", 12, 1)] });
  assert.equal(m.postits[0].deleted, 1);
});

test("post-it reçu d'un client : place et taille bornées, citations vérifiées, champs inconnus écartés", () => {
  const { cleanPostits } = require("../src/app");
  const [p] = cleanPostits([
    {
      cfi: "pt:abc",
      at: "epubcfi(/6/4!/4/2/1:3)",
      fx: 0.4,
      dy: -99999,
      w: 5000,
      h: 120,
      color: "evil",
      refs: ["epubcfi(/6/4!/4/2,/1:0,/1:9)", 42, "x".repeat(3000)],
      text: "ok",
      hack: 1,
      created: 1,
      updated: 2,
    },
  ]);
  assert.deepEqual(p, {
    cfi: "pt:abc",
    color: "yellow",
    text: "ok",
    at: "epubcfi(/6/4!/4/2/1:3)",
    fx: 0.4,
    dy: -3000,
    w: 800,
    h: 120,
    refs: ["epubcfi(/6/4!/4/2,/1:0,/1:9)"],
    created: 1,
    updated: 2,
    deleted: 0,
  });
  assert.equal(cleanPostits([{ cfi: "pt:x", fx: 7 }])[0].fx, -1);
  assert.equal(cleanPostits([{ cfi: "pt:x", fx: 1.3 }])[0].fx, 1.3);
});

test("note du livre : la plus récente gagne, un client sans note ne l'efface pas", () => {
  const a = mergeState(null, { hash: "h", review: { stars: 4, text: "Bien", updated: 5 } });
  assert.equal(mergeState(a, { hash: "h" }).review.stars, 4);
  assert.equal(
    mergeState(a, { hash: "h", review: { stars: 1, text: "", updated: 2 } }).review.stars,
    4,
  );
  assert.equal(
    mergeState(a, { hash: "h", review: { stars: 0, text: "", updated: 9 } }).review.stars,
    0,
  );
  assert.deepEqual(mergeState(null, { hash: "h" }).review, { stars: 0, text: "", updated: 0 });
});

test("favori : le plus récent gagne, un client sans favori ne l'efface pas", () => {
  const a = mergeState(null, { hash: "h", fav: { on: true, updated: 5 } });
  assert.equal(mergeState(a, { hash: "h" }).fav.on, true);
  assert.equal(mergeState(a, { hash: "h", fav: { on: false, updated: 2 } }).fav.on, true);
  assert.equal(mergeState(a, { hash: "h", fav: { on: false, updated: 9 } }).fav.on, false);
  assert.deepEqual(mergeState(null, { hash: "h" }).fav, { on: false, updated: 0 });
});

test("stats : deux appareils et un renvoi plus ancien ne font rien perdre", () => {
  const { mergeStats } = require("../src/merge");
  let s = mergeStats({}, { phone: { "2026-11-24": [600, 12] } });
  s = mergeStats(s, { pc: { "2026-11-24": [300, 5] }, phone: { "2026-11-24": [120, 2] } });
  s = mergeStats(s, {
    "bad dev": { "2026-11-24": [1, 1] },
    pc: { nope: [1, 1], "2026-11-25": [1e9, -4] },
  });
  assert.deepStrictEqual(s, {
    phone: { "2026-11-24": [600, 12] },
    pc: { "2026-11-24": [300, 5], "2026-11-25": [86400, 0] },
  });
});

test("stats : les heures par jour fusionnent case par case", () => {
  const { mergeStats } = require("../src/merge");
  const h = (i, v) => Object.assign(Array(24).fill(0), { [i]: v });
  let s = mergeStats({}, { pc: { "2026-12-01": [600, 3, h(9, 600)] } });
  s = mergeStats(s, { pc: { "2026-12-01": [900, 4, h(21, 9999)] } });
  s = mergeStats(s, { pc: { "2026-12-01": [1, 1, [1, 2]] }, tel: { "2026-12-01": [60, 0] } });
  const want = h(9, 600);
  want[21] = 3600;
  assert.deepStrictEqual(s, { pc: { "2026-12-01": [900, 4, want] }, tel: { "2026-12-01": [60, 0] } });
});
