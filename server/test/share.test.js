const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
let sqlite = true;
try {
  const from = path.dirname(require.resolve("@prisma/adapter-better-sqlite3"));
  require(require.resolve("better-sqlite3", { paths: [from] }))(":memory:").close();
} catch (e) {
  sqlite = false;
}

test(
  "partage d'un livre : lien, aperçu, ajout chez l'autre avec ou sans notes, lien expiré",
  {
    skip:
      !sqlite && "better-sqlite3 non compilé ici : lancer les tests dans l'image Docker du serveur",
  },
  async () => {
    const data = fs.mkdtempSync(path.join(os.tmpdir(), "share-")),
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
    const { build } = require("../src/app");
    const app = build(db, {
      dataDir: data,
      publicUrl: "https://ex.test",
      mailer: { configured: false, send: async () => {} },
    });
    const n = Date.now() / 1000,
      sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
    const user = async (email, name) => {
      const u = await db.user.create({
        data: { email, salt: "s", hash: "h", name, emailVerified: true },
      });
      const tok = crypto.randomBytes(16).toString("hex");
      await db.session.create({
        data: { tokenHash: sha(tok), userId: u.id, createdAt: n, lastSeen: n, expiresAt: n + 3600 },
      });
      return { u, h: { authorization: `Bearer ${tok}` } };
    };
    const a = await user("a@ex.test", "Alice"),
      b = await user("b@ex.test", ""),
      c = await user("c@ex.test", "");
    const epub = Buffer.concat([Buffer.from("PK\u0003\u0004"), crypto.randomBytes(64)]),
      hash = crypto.createHash("sha1").update(epub).digest("hex");
    const J = (h) => ({ ...h, "content-type": "application/json" });
    assert.equal(
      (
        await app.inject({
          method: "PUT",
          url: `/api/files/${hash}`,
          headers: { ...a.h, "content-type": "application/epub+zip" },
          payload: epub,
        })
      ).statusCode,
      200,
    );
    const hl = {
      cfi: "epubcfi(/6/4!/4/2,/1:0,/1:5)",
      color: "green",
      text: "Bonjour",
      created: 1,
      updated: 2,
    };
    await app.inject({
      method: "PUT",
      url: `/api/books/${hash}`,
      headers: J(a.h),
      payload: {
        title: "Livre",
        author: "Auteur",
        position: { cfi: "epubcfi(/6/8)", progress: 0.5, updated: 3 },
        highlights: [hl, { ...hl, cfi: "epubcfi(/6/2)", deleted: 1 }],
        postits: [{ cfi: "pt:x", at: "epubcfi(/6/4)", text: "note", created: 1, updated: 2 }],
      },
    });
    const rate = async (review) =>
      (
        await app.inject({
          method: "PUT",
          url: `/api/books/${hash}`,
          headers: J(a.h),
          payload: { title: "Livre", author: "Auteur", review },
        })
      ).json().review;
    assert.deepEqual(await rate({ stars: 9, text: "Très bien\nà relire", updated: 4 }), {
      stars: 5,
      text: "Très bien\nà relire",
      updated: 4,
    });
    assert.equal((await rate({ stars: 1, text: "", updated: 3 })).stars, 5);
    assert.equal((await rate({ stars: -2, text: "", updated: 5 })).stars, 0);
    assert.equal((await rate({ stars: 4, text: "x".repeat(3000), updated: 6 })).text.length, 2000);
    const listed = (await app.inject({ method: "GET", url: "/api/books", headers: a.h })).json();
    assert.equal(listed.find((x) => x.hash === hash).review.stars, 4);
    const shelf = (
      await app.inject({
        method: "PUT",
        url: "/api/shelf",
        headers: J(a.h),
        payload: {
          items: [
            {
              id: "paperbook1",
              kind: "paper",
              title: "Papier",
              stars: 7,
              review: "Bien\nlu",
              updated: 1,
            },
            { id: hash, kind: "book", stars: 3, updated: 1 },
          ],
        },
      })
    ).json();
    const pb = shelf.find((x) => x.id === "paperbook1");
    assert.equal(pb.stars, 5);
    assert.equal(pb.review, "Bien\nlu");
    assert.equal(shelf.find((x) => x.id === hash).stars, undefined);

    assert.equal(
      (
        await app.inject({
          method: "POST",
          url: `/api/books/${hash}/share`,
          headers: J(b.h),
          payload: {},
        })
      ).statusCode,
      404,
    );

    const png = Buffer.from(
      "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4f60000000049454e44ae426082",
      "hex",
    );
    assert.equal(
      (
        await app.inject({
          method: "PUT",
          url: `/api/covers/${hash}`,
          headers: { ...a.h, "content-type": "image/png" },
          payload: png,
        })
      ).statusCode,
      200,
    );
    await app.inject({
      method: "PUT",
      url: `/api/books/${hash}`,
      headers: J(a.h),
      payload: { title: "Livre", cover: { updated: 4, custom: true } },
    });
    const withN = (
      await app.inject({
        method: "POST",
        url: `/api/books/${hash}/share`,
        headers: J(a.h),
        payload: { notes: true },
      })
    ).json();
    const bare = (
      await app.inject({
        method: "POST",
        url: `/api/books/${hash}/share`,
        headers: J(a.h),
        payload: {},
      })
    ).json();
    assert.match(withN.url, /^https:\/\/ex\.test\/app\/#share=[\w-]{20,}$/);
    const tok = (x) => x.url.split("#share=")[1];

    await app.inject({
      method: "PUT",
      url: `/api/books/${hash}`,
      headers: J(a.h),
      payload: { removed: n },
    });
    const pv = (await app.inject({ url: `/api/shares/${tok(withN)}`, headers: b.h })).json();
    assert.deepEqual(
      [pv.title, pv.author, pv.from, pv.notes, pv.have, pv.mine],
      ["Livre", "Auteur", "Alice", true, false, false],
    );
    assert.equal(JSON.stringify(pv).includes("a@ex.test"), false);
    assert.equal((await app.inject({ url: `/api/shares/${tok(withN)}` })).statusCode, 401);

    assert.equal(
      (
        await app.inject({
          method: "POST",
          url: `/api/shares/${tok(withN)}/accept`,
          headers: J(b.h),
          payload: {},
        })
      ).json().hash,
      hash,
    );
    assert.equal(
      fs.readFileSync(path.join(data, "files", b.u.id, `${hash}.epub`)).equals(epub),
      true,
    );
    const sb = (await app.inject({ url: "/api/books", headers: b.h })).json()[0];
    assert.deepEqual(
      [
        sb.title,
        sb.highlights.length,
        sb.highlights[0].text,
        sb.postits[0].text,
        sb.position.progress,
      ],
      ["Livre", 1, "Bonjour", "note", 0],
    );
    assert.equal(
      (await app.inject({ url: `/api/shares/${tok(withN)}`, headers: b.h })).json().have,
      true,
    );

    assert.equal(sb.cover.custom, true);
    assert.equal(
      (await app.inject({ url: `/api/covers/${hash}`, headers: b.h })).rawPayload.equals(png),
      true,
    );

    await app.inject({
      method: "POST",
      url: `/api/shares/${tok(bare)}/accept`,
      headers: J(c.h),
      payload: {},
    });
    const sc = (await app.inject({ url: "/api/books", headers: c.h })).json()[0];
    assert.deepEqual([sc.title, sc.highlights.length, sc.postits.length], ["Livre", 0, 0]);

    assert.equal(
      (await app.inject({ url: `/api/shares/${"x".repeat(32)}`, headers: b.h })).statusCode,
      404,
    );
    assert.equal((await app.inject({ url: "/api/shares/..%2F..", headers: b.h })).statusCode, 404);
    await db.share.updateMany({ data: { expiresAt: n - 1 } });
    assert.equal(
      (
        await app.inject({
          method: "POST",
          url: `/api/shares/${tok(bare)}/accept`,
          headers: J(b.h),
          payload: {},
        })
      ).statusCode,
      404,
    );
    await app.close();
    await db.$disconnect();
  },
);
