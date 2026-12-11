const test = require("node:test");
const assert = require("node:assert");
const { lookup } = require("../src/lookup");

test("mot cherché : élision retirée, pluriel ramené au singulier, traduction vers l'autre langue, panne isolée", async () => {
  const urls = [];
  global.fetch = async (url) => {
    urls.push(url);
    if (url.includes("mymemory"))
      return {
        ok: true,
        json: async () => ({ responseStatus: 200, responseData: { translatedText: "tree" } }),
      };
    const word = decodeURIComponent(url.split("/").pop());
    const html = {
      arbres: '<ol><li><i>Pluriel de</i> <a rel="mw:WikiLink" href="./arbre">arbre</a>.</li></ol>',
      arbre: "<ol><li>Plante.</li></ol>",
    }[word];
    return { ok: !!html, status: html ? 200 : 404, text: async () => html };
  };
  const r = await lookup("L’Arbres,", "fr", "fr");
  assert.equal(r.def.word, "arbre");
  assert.deepEqual(r.tr, { to: "en", text: "tree" });
  assert.ok(urls.some((u) => u.includes("langpair=fr%7Cen")));

  urls.length = 0;
  const long = await lookup("a much longer sentence here", "fr", "en");
  assert.equal(long.def, null);
  assert.equal(long.tr.to, "fr");
  assert.ok(!urls.some((u) => u.includes("wiktionary")));

  global.fetch = async () => {
    throw new Error("hors ligne");
  };
  assert.deepEqual(await lookup("mot", "fr", "fr"), { def: null, tr: null });
});
