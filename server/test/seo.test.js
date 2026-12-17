const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { build } = require("../src/app");

test("référencement : en-tête par langue, liens entre langues, fiche schema.org, plan du site, robots ; lecteur non indexé", async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), "seo-"));
  const app = build(
    {},
    {
      dataDir: data,
      publicDir: path.join(__dirname, "..", "public"),
      publicUrl: "https://ex.test",
    },
  );
  const en = await app.inject("/?lang=en"),
    h = en.body;
  assert.equal(en.statusCode, 200);
  assert.match(h, /<html lang="en"/);
  assert.match(h, /<title>Novelia — free EPUB reader/);
  assert.match(h, /<link rel="canonical" href="https:\/\/ex.test\/\?lang=en">/);
  assert.match(h, /hreflang="fr" href="https:\/\/ex.test\/\?lang=fr"/);
  assert.match(h, /hreflang="x-default" href="https:\/\/ex.test\/"/);
  assert.equal((h.match(/property="og:title"/g) || []).length, 1);
  const ld = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1]),
  );
  assert.equal(ld.find((o) => o["@type"] === "SoftwareApplication").offers.price, "0");
  const faq = ld.find((o) => o["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, 8);
  assert.equal(faq.mainEntity[0].name, "Is Novelia free?");
  assert.match(h, /<summary data-t="faqQ2">How do I read EPUB books on Linux\?<\/summary>/);

  assert.match(h, /<dt data-t="f12t">Sticky notes in your books<\/dt>/);
  assert.doesNotMatch(h, /Des post-it dans vos livres/);
  assert.match(
    h,
    /src="img\/en-library\.webp"[^>]*alt="Novelia library|alt="Novelia library[^"]*"[^>]*src="img\/en-library/,
  );
  assert.match(h, /<p class="marks"[^>]*>A good book is read <mark class="hl y">twice<\/mark>/);
  const fr = (await app.inject("/")).body;
  assert.match(fr, /<html lang="fr"/);
  assert.match(fr, /<link rel="canonical" href="https:\/\/ex.test\/">/);
  assert.match((await app.inject("/download?lang=en")).body, /<title>Download Novelia/);
  assert.equal((await app.inject("/index.html?lang=en")).headers.location, "/?lang=en");
  const sm = (await app.inject("/sitemap.xml")).body;
  assert.equal((sm.match(/<url>/g) || []).length, 14);
  assert.match(sm, /<loc>https:\/\/ex.test\/download\?lang=fr<\/loc>/);

  const priv = (await app.inject("/confidentialite?lang=en")).body;
  assert.match(priv, /<title>Privacy policy — Novelia<\/title>/);
  assert.match(priv, /<h2 id="droits">Your rights<\/h2>/);
  assert.match((await app.inject("/conditions")).body, /<h2>5\. Partager un livre<\/h2>/);
  const ck = (await app.inject("/cookies?lang=en")).body;
  assert.match(ck, /<title>Cookies and local storage — Novelia<\/title>/);
  assert.match(ck, /<h2>Always on, because it is needed<\/h2>/);
  const ax = (await app.inject("/accessibilite")).body;
  assert.match(ax, /<title>Accessibilité — Novelia<\/title>/);
  assert.match(ax, /<h2>État de conformité<\/h2>/);
  const mn = (await app.inject("/mentions-legales")).body;
  assert.match(mn, /<title>Mentions légales — Novelia<\/title>/);
  assert.match(mn, /<h2>Directrice de la publication<\/h2>/);
  assert.match(
    (await app.inject("/robots.txt")).body,
    /Disallow: \/api\/[\s\S]*Sitemap: https:\/\/ex.test\/sitemap.xml/,
  );
  const rd = await app.inject("/app/");
  assert.equal(rd.statusCode, 200);
  assert.equal(rd.headers["x-robots-tag"], "noindex");
  await app.close();
  fs.rmSync(data, { recursive: true, force: true });
});

test("ancienne adresse publique : pages du site redirigées vers PUBLIC_URL ; lecteur, API et adresses locales servis tels quels", async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), "seo2-"));
  const app = build(
    {},
    {
      dataDir: data,
      publicDir: path.join(__dirname, "..", "public"),
      publicUrl: "https://novelia.example",
    },
  );
  const old = (url) => app.inject({ url, headers: { host: "ancien.example" } });
  let r = await old("/?lang=en");
  assert.equal(r.statusCode, 301);
  assert.equal(r.headers.location, "https://novelia.example/?lang=en");
  r = await old("/download");
  assert.equal(r.headers.location, "https://novelia.example/download");
  assert.equal((await old("/app/")).statusCode, 200);
  assert.equal((await old("/api/releases?lite=1")).statusCode, 200);
  assert.equal(
    (await app.inject({ url: "/", headers: { host: "novelia.example" } })).statusCode,
    200,
  );
  assert.equal(
    (await app.inject({ url: "/", headers: { host: "192.168.1.134:8787" } })).statusCode,
    200,
  );
  const qr = await old("/app/qr.svg");
  assert.match(qr.body, /^<svg/);
  assert.equal(qr.headers["content-type"], "image/svg+xml");

  assert.equal((await old("/app/mobile.json")).json().url, "https://novelia.example/app/");
  await app.close();
  fs.rmSync(data, { recursive: true, force: true });
});
