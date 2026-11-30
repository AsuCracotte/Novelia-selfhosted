const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const WA = require("../src/webauthn");
let sqlite = true;
try {
  const from = path.dirname(require.resolve("@prisma/adapter-better-sqlite3"));
  require(require.resolve("better-sqlite3", { paths: [from] }))(":memory:").close();
} catch (e) {
  sqlite = false;
}

const b64 = (b) => Buffer.from(b).toString("base64url");
const sha = (b) => crypto.createHash("sha256").update(b).digest();

function authenticator(rpId, origin) {
  const kp = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const id = crypto.randomBytes(32);
  let counter = 0;
  const cd = (type, challenge, o = origin) =>
    Buffer.from(JSON.stringify({ type, challenge, origin: o }));
  return {
    id: b64(id),
    create(challenge) {
      const len = Buffer.alloc(2);
      len.writeUInt16BE(id.length);
      const ad = Buffer.concat([
        sha(rpId),
        Buffer.from([0x45]),
        Buffer.alloc(4),
        Buffer.alloc(16),
        len,
        id,
        Buffer.from([0xa0]),
      ]);
      return {
        id: b64(id),
        clientDataJSON: b64(cd("webauthn.create", challenge)),
        authenticatorData: b64(ad),
        publicKey: b64(kp.publicKey.export({ type: "spki", format: "der" })),
        alg: -7,
      };
    },
    get(challenge, o) {
      const c = Buffer.alloc(4);
      c.writeUInt32BE(++counter);
      const ad = Buffer.concat([sha(rpId), Buffer.from([0x05]), c]);
      const client = cd("webauthn.get", challenge, o);
      return {
        id: b64(id),
        clientDataJSON: b64(client),
        authenticatorData: b64(ad),
        signature: b64(crypto.sign("sha256", Buffer.concat([ad, sha(client)]), kp.privateKey)),
      };
    },
  };
}

test("webauthn : enregistrement et signature vérifiés, mauvaise origine et rejeu refusés", () => {
  const okOrigin = (o) => o === "https://ex.test";
  const a = authenticator("ex.test", "https://ex.test");
  const reg = WA.verifyRegistration(a.create("c1"), { challenge: "c1", rpId: "ex.test", okOrigin });
  assert.ok(reg);
  assert.equal(
    WA.verifyRegistration(a.create("c1"), { challenge: "c2", rpId: "ex.test", okOrigin }),
    null,
  );
  const cred = { ...reg };
  const ok = WA.verifyAssertion(a.get("c3"), cred, { challenge: "c3", rpId: "ex.test", okOrigin });
  assert.equal(ok.counter, 1);
  assert.equal(
    WA.verifyAssertion(a.get("c4", "https://evil.test"), cred, {
      challenge: "c4",
      rpId: "ex.test",
      okOrigin,
    }),
    null,
  );
  cred.counter = 50;
  assert.equal(
    WA.verifyAssertion(a.get("c5"), cred, { challenge: "c5", rpId: "ex.test", okOrigin }),
    null,
  );
  const other = authenticator("ex.test", "https://ex.test");
  assert.equal(
    WA.verifyAssertion(other.get("c6"), { ...reg }, { challenge: "c6", rpId: "ex.test", okOrigin }),
    null,
  );
});

test(
  "connexion : code par mail, validation par un autre appareil, clé d'accès",
  {
    skip:
      !sqlite && "better-sqlite3 non compilé ici : lancer les tests dans l'image Docker du serveur",
  },
  async () => {
    const data = fs.mkdtempSync(path.join(os.tmpdir(), "auth-")),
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
    const { build } = require("../src/app");
    const sent = [];
    const app = build(db, {
      dataDir: data,
      publicUrl: "https://ex.test",
      mailer: { configured: true, send: async (...a) => sent.push(a) },
    });
    const pw = "correct horse battery staple 42";
    const secret = S.newTotpSecret();
    await db.user.create({
      data: {
        email: "a@ex.test",
        emailKey: "a@ex.test",
        ...(await S.hashPassword(pw)),
        emailVerified: true,
        mfaEnabled: true,
        totpApps: { create: { secret: S.encrypt(S.loadKey(data), secret), createdAt: 1 } },
      },
    });
    const post = async (url, payload, headers = {}) => {
      const r = await app.inject({ method: "POST", url, payload, headers });
      return { s: r.statusCode, j: r.json() };
    };
    const login = async () =>
      (await post("/api/login", { email: "a@ex.test", password: pw })).j.ticket;

    let ticket = await login();
    assert.ok(ticket);
    assert.equal((await post("/api/login/mfa/mail", { ticket })).s, 200);
    const code = sent.at(-1)[3].match(/>(\d{6})</)[1];
    const r1 = await post("/api/login/mfa", { ticket, code });
    assert.equal(r1.s, 200);
    const H = { authorization: `Bearer ${r1.j.token}` };
    const ttl = async (token) => {
      const s = await db.session.findUnique({ where: { tokenHash: S.sha256(token) } });
      return s.expiresAt - s.createdAt;
    };
    assert.equal(await ttl(r1.j.token), 30 * 86400);
    ticket = (await post("/api/login", { email: "a@ex.test", password: pw, remember: false })).j
      .ticket;
    await post("/api/login/mfa/mail", { ticket });
    const short = await post("/api/login/mfa", {
      ticket,
      code: sent.at(-1)[3].match(/>(\d{6})</)[1],
    });
    assert.equal(await ttl(short.j.token), 12 * 3600);

    const qr = await post("/api/me/qr", {}, H);
    assert.match(qr.j.qr, /^data:image\/png;base64,/);
    const qrow = await db.emailToken.findFirst({ where: { kind: "qr", usedAt: null } });
    assert.ok(qrow.expiresAt - S.now() <= 120);
    const raw = S.randomToken(32);
    await db.emailToken.update({ where: { id: qrow.id }, data: { hash: S.sha256(raw) } });
    const q1 = await post("/api/login/qr", { token: raw });
    assert.equal(q1.s, 200);
    assert.ok(q1.j.token);
    assert.equal((await post("/api/login/qr", { token: raw })).s, 400);
    assert.equal((await post("/api/login/qr", { token: "x".repeat(43) })).s, 400);

    ticket = await login();
    const { n } = (await post("/api/login/device", { ticket })).j;
    assert.deepEqual((await post("/api/login/device/poll", { ticket })).j, { wait: true });
    const reqs = (await app.inject({ url: "/api/me/login-requests", headers: H })).json();
    assert.equal(reqs.length, 1);
    assert.ok(reqs[0].choices.includes(n));
    const wrong = reqs[0].choices.find((x) => x !== n);
    assert.equal((await post(`/api/me/login-requests/${reqs[0].id}`, { n: wrong }, H)).j.ok, false);
    assert.equal((await post("/api/login/device/poll", { ticket })).s, 403);

    ticket = await login();
    await post("/api/login/device", { ticket });
    const [r] = (await app.inject({ url: "/api/me/login-requests", headers: H })).json();
    const other = await post("/api/login/device", { ticket });
    assert.equal((await post(`/api/me/login-requests/${r.id}`, { n: other.j.n }, H)).s, 404);
    const [r2] = (await app.inject({ url: "/api/me/login-requests", headers: H })).json();
    assert.equal((await post(`/api/me/login-requests/${r2.id}`, { n: other.j.n }, H)).j.ok, true);
    const done = await post("/api/login/device/poll", { ticket });
    assert.ok(done.j.token);

    const totp = sent.length;
    const st = await post("/api/me/passkeys/start", { code: "000000" }, H);
    assert.equal(st.s, 403);
    assert.equal(sent.length, totp);
    const step = Math.floor(Date.now() / 30000);
    const hotp = (k, c) => {
      const b = Buffer.alloc(8);
      b.writeBigUInt64BE(BigInt(c));
      const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
      let bits = "";
      for (const ch of k.replace(/=+$/, "")) bits += alpha.indexOf(ch).toString(2).padStart(5, "0");
      const key = Buffer.from(bits.match(/.{8}/g).map((x) => parseInt(x, 2)));
      const h = crypto.createHmac("sha1", key).update(b).digest();
      const o = h[19] & 15;
      return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0");
    };
    assert.equal((await post("/api/me/passkeys/start", { password: "wrong pw" }, H)).s, 403);
    assert.equal((await post("/api/me/passkeys/start", { password: pw }, H)).s, 200);
    const start = await post("/api/me/passkeys/start", { code: hotp(secret, step) }, H);
    assert.equal(start.s, 200);
    assert.equal(start.j.rpId, "ex.test");
    const dev = authenticator("ex.test", "https://ex.test");
    const add = await post(
      "/api/me/passkeys",
      { ...dev.create(start.j.challenge), name: "Mac" },
      H,
    );
    assert.equal(add.s, 200);
    assert.equal((await post("/api/me/passkeys", dev.create(start.j.challenge), H)).s, 400);

    const ch = (await post("/api/passkey/start", {})).j.challenge;
    const pl = await post("/api/passkey/login", dev.get(ch));
    assert.ok(pl.j.token);
    assert.equal((await post("/api/passkey/login", dev.get(ch))).s, 401);
    const list = (await app.inject({ url: "/api/me/passkeys", headers: H })).json();
    assert.equal(list[0].name, "Mac");
    assert.ok(list[0].lastUsed > 0);

    const setup = await post("/api/me/mfa/setup", { password: pw }, H);
    assert.equal(setup.s, 403);
    const backup = await post(
      "/api/me/mfa/setup",
      { password: pw, code: hotp(secret, step + 1) },
      H,
    );
    assert.equal(backup.s, 200);
    const addApp = await post(
      "/api/me/mfa/enable",
      { code: hotp(backup.j.secret, step - 1), name: "Secours" },
      H,
    );
    assert.deepEqual(addApp.j, { ok: true });
    const apps = (await app.inject({ url: "/api/me/mfa/apps", headers: H })).json();
    assert.deepEqual(
      apps.map((a) => a.name),
      ["", "Secours"],
    );
    ticket = await login();
    assert.equal(
      (await post("/api/login/mfa", { ticket, code: hotp(backup.j.secret, step) })).s,
      200,
    );
    const rm = (id, code) => post(`/api/me/mfa/apps/${id}/remove`, { password: pw, code }, H);
    assert.equal((await rm(apps[0].id, hotp(backup.j.secret, step + 1))).s, 200);
    const u = await db.user.findFirst();
    await db.recoveryCode.create({ data: { userId: u.id, hash: S.sha256("abcdefghij") } });
    assert.equal((await rm(apps[1].id, "abcde-fghij")).s, 400);
    await app.close();
  },
);
