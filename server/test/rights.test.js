const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { zip } = require("../src/zip");
let sqlite = true;
try {
  const from = path.dirname(require.resolve("@prisma/adapter-better-sqlite3"));
  require(require.resolve("better-sqlite3", { paths: [from] }))(":memory:").close();
} catch (e) {
  sqlite = false;
}

function unzip(b) {
  const out = {},
    end = b.length - 22;
  assert.equal(b.readUInt32LE(end), 0x06054b50);
  let at = b.readUInt32LE(end + 16);
  for (let i = b.readUInt16LE(end + 10); i--; ) {
    assert.equal(b.readUInt32LE(at), 0x02014b50);
    const size = b.readUInt32LE(at + 24),
      nl = b.readUInt16LE(at + 28),
      o = b.readUInt32LE(at + 42);
    assert.equal(b.readUInt32LE(o), 0x04034b50);
    const start = o + 30 + b.readUInt16LE(o + 26);
    const data = b.subarray(start, start + size);
    assert.equal(b.readUInt32LE(at + 16), require("node:zlib").crc32(data));
    out[b.toString("utf8", at + 46, at + 46 + nl)] = data;
    at += 46 + nl;
  }
  return out;
}

test("zip : noms accentués, contenu vide, relecture exacte", async () => {
  const parts = [];
  for await (const p of zip([
    { name: "été/à.txt", data: Buffer.from("salut") },
    { name: "vide", data: Buffer.alloc(0) },
  ]))
    parts.push(p);
  const z = unzip(Buffer.concat(parts));
  assert.equal(z["été/à.txt"].toString(), "salut");
  assert.equal(z.vide.length, 0);
});

test(
  "droits : copie des données, adresse modifiable, partage annulable, statistiques refusées, effacement",
  {
    skip:
      !sqlite && "better-sqlite3 non compilé ici : lancer les tests dans l'image Docker du serveur",
  },
  async () => {
    const data = fs.mkdtempSync(path.join(os.tmpdir(), "rights-")),
      url = `file:${path.join(data, "t.db")}`;
    execFileSync(
      path.join(__dirname, "..", "node_modules", ".bin", "prisma"),
      ["migrate", "deploy"],
      {
        cwd: path.join(__dirname, ".."),
        env: { ...process.env, DATABASE_URL: url },
        stdio: "ignore",
      },
    );
    const { PrismaClient } = require("@prisma/client");
    const { PrismaBetterSQLite3 } = require("@prisma/adapter-better-sqlite3");
    const db = new PrismaClient({ adapter: new PrismaBetterSQLite3({ url }) });
    const S = require("../src/security");
    const { build, emailKey } = require("../src/app");
    const mails = [];
    const app = build(db, {
      dataDir: data,
      publicUrl: "https://ex.test",
      mailer: { configured: true, send: async (...a) => void mails.push(a) },
    });
    const n = Date.now() / 1000,
      password = crypto.randomBytes(12).toString("hex");
    const user = async (email) => {
      const u = await db.user.create({
        data: {
          email,
          emailKey: emailKey(email),
          ...(await S.hashPassword(password)),
          emailVerified: true,
        },
      });
      const tok = crypto.randomBytes(16).toString("hex");
      await db.session.create({
        data: { tokenHash: S.sha256(tok), userId: u.id, createdAt: n, lastSeen: n, expiresAt: n + 3600 },
      });
      return { u, h: { authorization: `Bearer ${tok}` } };
    };
    const a = await user("a@ex.test"),
      b = await user("b@ex.test");
    const call = (who, method, url, payload) =>
      app.inject({ method, url, headers: who ? who.h : {}, ...(payload ? { payload } : {}) });
    const epub = Buffer.concat([Buffer.from("PK\u0003\u0004"), crypto.randomBytes(64)]),
      hash = crypto.createHash("sha1").update(epub).digest("hex");
    await app.inject({
      method: "PUT",
      url: `/api/files/${hash}`,
      headers: { ...a.h, "content-type": "application/epub+zip" },
      payload: epub,
    });
    const cfi = "epubcfi(/6/2!/4/2)";
    await call(a, "PUT", `/api/books/${hash}`, {
      title: "L'Été / un",
      author: "Autrice",
      position: { cfi, progress: 0.5, updated: 5 },
      highlights: [
        { cfi, text: "gardé", updated: 1 },
        { cfi: cfi + "x", text: "secret effacé", updated: 1, deleted: 1 },
      ],
    });
    assert.doesNotMatch((await db.bookState.findFirst()).highlights, /secret effacé/);
    await call(a, "PUT", "/api/drafts/abcdef", {
      title: "Roman",
      updated: 1,
      chapters: [{ id: "chap01", title: "Un", html: "<p>Bonjour</p>", updated: 1 }],
    });

    assert.equal((await call(null, "POST", "/api/me/export")).statusCode, 401);
    const link = (await call(a, "POST", "/api/me/export")).json().url;
    const z = await app.inject(link);
    assert.equal(z.statusCode, 200);
    assert.match(z.headers["content-disposition"], /attachment; filename="novelia-.*\.zip"/);
    const files = unzip(z.rawPayload),
      json = JSON.parse(files["donnees.json"]);
    assert.equal(json.account.email, "a@ex.test");
    assert.deepEqual(json.books[0].highlights.map((x) => x.text), ["gardé"]);
    assert.ok(files[`livres/L'Été un (${hash.slice(0, 8)}).epub`].equals(epub));
    assert.match(files["manuscrits/Roman (abcdef).json"].toString(), /Bonjour/);
    assert.ok(!z.rawPayload.includes(a.u.hash) && !z.rawPayload.includes(a.u.salt));
    assert.ok(!z.rawPayload.includes("b@ex.test"));
    assert.equal((await app.inject("/api/export/" + "x".repeat(43))).statusCode, 404);

    const ask = (email, pw = password) => call(a, "POST", "/api/me/email", { email, password: pw });
    assert.equal((await ask("new@ex.test", "faux")).statusCode, 403);
    assert.equal((await ask("b@ex.test")).statusCode, 409);
    assert.equal((await ask("pas une adresse")).statusCode, 400);
    mails.length = 0;
    assert.equal((await ask("new@ex.test")).statusCode, 200);
    assert.equal(mails[0][0], "new@ex.test");
    assert.equal((await call(a, "GET", "/api/me")).json().email, "a@ex.test");
    const token = mails[0][4].url.split("#verify=")[1];
    assert.equal((await call(null, "POST", "/api/verify", { token })).json().email, "new@ex.test");
    assert.equal((await call(a, "GET", "/api/me")).json().email, "new@ex.test");
    assert.equal(mails[1][0], "a@ex.test");
    assert.equal((await call(null, "POST", "/api/verify", { token })).statusCode, 400);

    const share = async () =>
      (await call(a, "POST", `/api/books/${hash}/share`, {})).json().url.split("#share=")[1];
    const tok = await share();
    const [s] = (await call(a, "GET", "/api/me/shares")).json();
    assert.equal((await call(b, "GET", "/api/me/shares")).json().length, 0);
    assert.equal((await call(b, "DELETE", `/api/me/shares/${s.id}`)).json().closed, 0);
    assert.equal((await call(b, "GET", `/api/shares/${tok}`)).statusCode, 200);
    assert.equal((await call(a, "DELETE", `/api/me/shares/${s.id}`)).json().closed, 1);
    assert.equal((await call(b, "GET", `/api/shares/${tok}`)).statusCode, 404);
    assert.equal(fs.readdirSync(path.join(data, "shares")).length, 0);

    const day = { dev1: { "2026-01-01": [60, 2] } };
    assert.deepEqual((await call(a, "PUT", "/api/stats", day)).json(), day);
    assert.equal((await call(a, "PATCH", "/api/me", { noStats: true })).json().noStats, true);
    assert.deepEqual((await call(a, "PUT", "/api/stats", day)).json(), {});
    assert.deepEqual((await call(a, "GET", "/api/stats")).json(), {});

    await call(a, "PUT", `/api/books/${hash}`, { removed: n + 10 });
    const gone = await db.bookState.findFirst();
    assert.ok(gone.removed);
    assert.equal(gone.title + gone.author + gone.cfi, "");
    await call(a, "PUT", "/api/drafts/abcdef", { title: "Roman", updated: 9, deleted: 1 });
    assert.doesNotMatch((await db.draft.findFirst()).data, /Roman|Bonjour/);

    assert.equal((await call(a, "DELETE", "/api/me", { password })).statusCode, 200);
    assert.equal(await db.user.count(), 1);
    assert.equal(await db.draft.count(), 0);
    for (const d of ["files", "covers", "spines", "avatars"])
      assert.ok(!fs.existsSync(path.join(data, d, a.u.id)));
    await app.close();
    await db.$disconnect();
  },
);
