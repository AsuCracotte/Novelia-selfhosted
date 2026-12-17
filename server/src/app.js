const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { Readable } = require("node:stream");
const Fastify = require("fastify");
const QRCode = require("qrcode");
const { mergeState, mergeDraft, mergeStats } = require("./merge");
const { zip } = require("./zip");
const { exportFiles } = require("./export");
const { trimWav } = require("./trim");
const { Tts } = require("./tts");
const { GoogleTts } = require("./gtts");
const { lookup } = require("./lookup");
const { AzureTts } = require("./azuretts");
const S = require("./security");
const WA = require("./webauthn");
const { esc } = require("./mailer");
const { langOf, t, pick, langHeader } = require("./i18n");

const HASH = /^[0-9a-f]{40}$/;
const EMAIL = /^[^@\s"<>]{1,64}@[^@\s"<>]+\.[^@\s"<>]{2,}$/;
const SESSION_TTL = 30 * 86400;
const SESSION_MAX = 365 * 86400;
const SESSION_SHORT = 12 * 3600;
const ttlOf = (remember) => (remember ? SESSION_TTL : SESSION_SHORT);
const CID = /^[a-z0-9]{6,32}$/;
const CTRL = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e]/g;

function toState(r) {
  if (r.removed) return { hash: r.hash, removed: r.removed };
  return {
    hash: r.hash,
    title: r.title,
    author: r.author,
    position: { cfi: r.cfi, progress: r.progress, updated: r.posUpdated },
    cover: { updated: r.coverUpdated || 0, custom: !!r.coverCustom },
    name: { title: r.nameTitle || "", updated: r.nameUpdated || 0 },
    review: { stars: r.reviewStars || 0, text: r.reviewText || "", updated: r.reviewUpdated || 0 },
    fav: { on: !!r.fav, updated: r.favUpdated || 0 },
    bookmarks: JSON.parse(r.bookmarks),
    highlights: JSON.parse(r.highlights),
    postits: JSON.parse(r.postits || "[]"),
  };
}
const normEmail = (e) =>
  String(e || "")
    .normalize("NFKC")
    .trim()
    .toLowerCase();

function emailKey(mail) {
  const at = mail.lastIndexOf("@");
  let local = mail.slice(0, at).split("+")[0],
    domain = mail.slice(at + 1);
  if (domain === "googlemail.com") domain = "gmail.com";
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}
function uaName(ua = "", lang = "fr") {
  const b = /Edg\//.test(ua)
    ? "Edge"
    : /Firefox\//.test(ua)
      ? "Firefox"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Safari\//.test(ua)
          ? "Safari"
          : t(lang, "browser");
  const o = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad/.test(ua)
      ? "iOS"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  return o ? `${b} ${t(lang, "on")} ${o}` : b;
}

const COLORS = new Set(["yellow", "green", "blue", "pink", "orange", "red", "purple", "teal"]);
const num = (x) => (Number.isFinite(+x) ? +x : 0);
const cleanItems = (a) =>
  (Array.isArray(a) ? a : [])
    .filter((x) => x && typeof x.cfi === "string" && x.cfi.length <= 2000)
    .map((x) => ({
      cfi: x.cfi,
      label: String(x.label ?? "").slice(0, 300),
      color: COLORS.has(x.color) ? x.color : "yellow",
      text: String(x.text ?? "").slice(0, 5000),
      created: num(x.created),
      updated: num(x.updated),
      deleted: x.deleted ? 1 : 0,
    }));

const scrub = (a) => a.map((x) => (x.deleted ? { ...x, text: "", label: undefined } : x));

const cleanPostits = (a) =>
  (Array.isArray(a) ? a : [])
    .filter((x) => x && typeof x.cfi === "string" && x.cfi.length <= 2000)
    .map((x) => ({
      cfi: x.cfi,
      color: COLORS.has(x.color) ? x.color : "yellow",
      text: String(x.text ?? "").slice(0, 5000),

      at: typeof x.at === "string" ? x.at.slice(0, 2000) : "",
      fx: x.fx >= -0.5 && x.fx <= 1.5 ? num(x.fx) : -1,
      dy: Math.max(-3000, Math.min(3000, num(x.dy))),
      w: Math.max(0, Math.min(800, num(x.w))),
      h: Math.max(0, Math.min(800, num(x.h))),
      refs: (Array.isArray(x.refs) ? x.refs : [])
        .filter((r) => typeof r === "string" && r.length <= 2000)
        .slice(0, 20),
      created: num(x.created),
      updated: num(x.updated),
      deleted: x.deleted ? 1 : 0,
    }));

const cleanCollections = (a) =>
  (Array.isArray(a) ? a : [])
    .filter((c) => c && CID.test(String(c.id)))
    .slice(0, 500)
    .map((c) => ({
      id: c.id,
      name: String(c.name ?? "")
        .normalize("NFKC")
        .replace(CTRL, "")
        .trim()
        .slice(0, 80),
      books: [
        ...new Set((Array.isArray(c.books) ? c.books : []).filter((h) => HASH.test(h))),
      ].slice(0, 5000),
      created: num(c.created),
      updated: num(c.updated),
      deleted: c.deleted ? 1 : 0,
    }));
function mergeCollections(cur, inc) {
  const m = new Map(cur.map((c) => [c.id, c]));
  for (const c of inc) {
    const l = m.get(c.id);
    if (!l || (l.updated || 0) < (c.updated || 0)) m.set(c.id, c);
  }
  return [...m.values()];
}

const SID = /^(?:[0-9a-f]{40}|[a-z0-9]{6,32})$/;
const txt = (s, n) =>
  String(s ?? "")
    .normalize("NFKC")
    .replace(CTRL, "")
    .trim()
    .slice(0, n);

const DECO_KEY = /^[a-z]{2,16}$/;
const cleanShelf = (a) =>
  (Array.isArray(a) ? a : [])
    .filter((x) => x && SID.test(String(x.id)))
    .slice(0, 10000)
    .map((x) => {
      const kind = x.kind === "paper" || x.kind === "deco" ? x.kind : "book";
      const o = {
        id: x.id,
        kind,
        title: x.deleted ? "" : txt(x.title, 300),
        author: x.deleted ? "" : txt(x.author, 200),
        spine: num(x.spine),
        front: num(x.front),
        back: num(x.back),
        created: num(x.created),
        updated: num(x.updated),
        deleted: x.deleted ? 1 : 0,
        pos: Math.max(0, Math.min(1e9, num(x.pos))),
      };
      if (kind === "paper")
        Object.assign(o, {
          stars: Math.min(5, Math.max(0, Math.round(num(x.stars)))),
          review: x.deleted ? "" : String(x.review ?? "").slice(0, 2000),
        });
      if (kind === "deco")
        Object.assign(o, {
          deco: DECO_KEY.test(x.deco) ? x.deco : "",
          pos: Math.max(-1e5, Math.min(1e5, num(x.pos))),
          size: Math.max(0.5, Math.min(2, num(x.size) || 1)),
          model: num(x.model),
          front: 0,
          back: 0,
        });
      return o;
    })
    .filter((x) => x.kind !== "book" || HASH.test(x.id));

const COVER = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const cleanDraft = (id, d) => ({
  id,
  title: d.deleted ? "" : txt(d.title, 300),
  author: d.deleted ? "" : txt(d.author, 200),
  lang: /^[a-z]{2,3}(?:-[A-Za-z]{2})?$/.test(d.lang) ? d.lang : "fr",
  desc: d.deleted ? "" : String(d.desc ?? "").slice(0, 4000),
  cover: d.deleted
    ? ""
    : d.cover === undefined
      ? undefined
      : typeof d.cover === "string" && d.cover.length < 3e6 && COVER.test(d.cover)
        ? d.cover
        : "",
  order: (Array.isArray(d.order) ? d.order : []).filter((x) => CID.test(String(x))).slice(0, 2000),
  created: num(d.created),
  updated: num(d.updated),
  deleted: d.deleted ? 1 : 0,
  chapters: d.deleted
    ? []
    : (Array.isArray(d.chapters) ? d.chapters : [])
        .filter((c) => c && CID.test(String(c.id)))
        .slice(0, 2000)
        .map((c) => ({
          id: c.id,
          title: c.deleted ? "" : txt(c.title, 300),
          html: c.deleted ? "" : String(c.html ?? "").slice(0, 4e6),
          created: num(c.created),
          updated: num(c.updated),
          deleted: c.deleted ? 1 : 0,
        })),
});
function dirSize(d) {
  try {
    return fs.readdirSync(d).reduce((n, f) => n + fs.statSync(path.join(d, f)).size, 0);
  } catch {
    return 0;
  }
}

function build(
  db,
  {
    dataDir,
    publicDir,
    downloadsDir = "",
    allowSignup = true,
    publicUrl = "",
    mailer,
    quotaMB = 2048,
    ttsDir = "",
    googleKey = "",
    azureKey = "",
    azureRegion = "",
    ttsDailyChars = 200000,
    rpId = "",
  },
) {
  const app = Fastify({ bodyLimit: 2 * 1024 * 1024 });
  const key = S.loadKey(dataDir);
  const RL = new S.Limiter();
  const tickets = new Map();
  const base = (publicUrl || "").replace(/\/$/, "");
  const challenges = new Map();
  const RP = rpId || (base ? new URL(base).hostname : "localhost");
  const okOrigin = (o) => {
    try {
      const u = new URL(o);
      return (
        (u.protocol === "https:" || u.hostname === "localhost") &&
        (u.hostname === RP || u.hostname.endsWith("." + RP))
      );
    } catch {
      return false;
    }
  };
  const newChallenge = (data) => {
    const c = S.randomToken(32);
    challenges.set(c, { ...data, exp: S.now() + 300 });
    return c;
  };
  const takeChallenge = (cd, kind) => {
    const c = cd && challenges.get(cd.challenge);
    if (!c) return null;
    challenges.delete(cd.challenge);
    return c.kind === kind && c.exp > S.now() ? c : null;
  };

  const appUrl = (req) =>
    `${base || `${String(req.headers["x-forwarded-proto"] || req.protocol).split(",")[0]}://${req.headers.host}`}/app/`;
  const tts = Tts(ttsDir),
    gtts = GoogleTts(googleKey, path.join(dataDir, "tts-cache"));
  const atts = AzureTts(azureKey, azureRegion, path.join(dataDir, "tts-cache"));
  const cloud = [gtts, atts];
  const ttsUse = new Map();
  const presence = new Map();

  app.addContentTypeParser(
    "application/epub+zip",
    { parseAs: "buffer", bodyLimit: 300 * 1024 * 1024 },
    (_r, b, done) => done(null, b),
  );
  app.addContentTypeParser(
    ["image/png", "image/jpeg", "image/webp"],
    { parseAs: "buffer", bodyLimit: 3 * 1024 * 1024 },
    (_r, b, done) => done(null, b),
  );
  app.addContentTypeParser(
    "model/gltf-binary",
    { parseAs: "buffer", bodyLimit: 20 * 1024 * 1024 },
    (_r, b, done) => done(null, b),
  );

  const ipOf = (req) => String(req.headers["cf-connecting-ip"] || req.ip || "").slice(0, 64);
  const L = (req) => langOf(req);
  const deviceOf = (req) =>
    String(
      req.headers["x-novelia-device"] ||
        req.headers["x-folio-device"] ||
        uaName(req.headers["user-agent"], L(req)),
    )
      .replace(/[^\p{L}\p{N} ._()\-·–]/gu, "")
      .slice(0, 80) || t(L(req), "unknown_device");

  const fail = (reply, code, key, extra = {}, vars) =>
    reply.code(code).send({ error: t(L(reply.request), key, vars), ...extra });
  const tooMany = (reply, key = "too_many") => fail(reply, 429, key);

  let csp = "";
  if (publicDir && fs.existsSync(publicDir)) {
    const html = fs
      .readdirSync(publicDir, { recursive: true })
      .filter((f) => /\.html$/.test(f))
      .map((f) => fs.readFileSync(path.join(publicDir, f), "utf8"))
      .join("\n");
    const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
      .map((m) => `'sha256-${crypto.createHash("sha256").update(m[1]).digest("base64")}'`)
      .join(" ");
    csp = [
      "default-src 'self'",
      `script-src 'self' ${hashes}`,
      "style-src 'self' 'unsafe-inline' blob:",
      "font-src 'self' data: blob:",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
      "frame-src 'self' blob: about:",
      "worker-src 'self'",
      "manifest-src 'self'",
      "media-src 'self' blob: data:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ].join("; ");
  }
  app.addHook("onSend", async (req, reply, payload) => {
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("X-Frame-Options", "DENY");
    reply.header("Referrer-Policy", "no-referrer");
    reply.header(
      "Permissions-Policy",
      "camera=(self), microphone=(), geolocation=(), payment=(), usb=()",
    );
    reply.header("Cross-Origin-Opener-Policy", "same-origin");
    reply.header("Cross-Origin-Resource-Policy", "same-origin");
    reply.header("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
    if (req.url.startsWith("/api/")) reply.header("Cache-Control", "no-store");
    if (csp && String(reply.getHeader("content-type") || "").startsWith("text/html"))
      reply.header("Content-Security-Policy", csp);
    return payload;
  });
  app.setErrorHandler((err, _req, reply) => {
    const code = err.statusCode && err.statusCode < 500 ? err.statusCode : 500;
    if (code === 500) console.error(err);
    fail(reply, code, code === 413 ? "too_big" : code === 500 ? "internal" : "bad_request");
  });

  async function createSession(req, userId, remember = true) {
    const token = S.randomToken(32),
      t = S.now();
    await db.session.create({
      data: {
        tokenHash: S.sha256(token),
        userId,
        createdAt: t,
        lastSeen: t,
        expiresAt: t + ttlOf(remember),
        ip: ipOf(req),
        device: deviceOf(req),
        remember,
      },
    });
    return token;
  }

  const mlang = (req, u) => pick(langHeader(req)) || (u && pick(u.lang)) || L(req);
  const fmtDate = (s, lang) =>
    new Date(s * 1000).toLocaleString(lang === "en" ? "en-GB" : "fr-FR", {
      timeZone: "Europe/Paris",
      dateStyle: "long",
      timeStyle: "short",
    });

  function mail(req, u, m, vars = {}, button) {
    const lg = mlang(req, u);
    return mailer.send(
      u.email,
      t(lg, `m_${m}_s`),
      t(lg, `m_${m}_t`),
      t(lg, `m_${m}_b`, vars),
      button && { label: t(lg, button.label), url: button.url },
      lg,
    );
  }
  async function alert(req, u, m, vars = {}) {
    const lg = mlang(req, u);
    await mailer.send(
      u.email,
      t(lg, `m_${m}_s`),
      t(lg, `m_${m}_t`),
      `${t(lg, `m_${m}_b`, vars)}<p style="color:#666;font-size:13px">${t(lg, "m_not_you")}</p>`,
      null,
      lg,
    );
  }
  const rememberOf = (req) => (req.body || {}).remember !== false;
  async function finishLogin(req, u, how = "", remember = rememberOf(req)) {
    const token = await createSession(req, u.id, remember);
    const lg = mlang(req, u);
    if (pick(langHeader(req)) && u.lang !== lg)
      db.user.update({ where: { id: u.id }, data: { lang: lg } }).catch(() => {});
    alert(req, u, "login", {
      via: how ? t(lg, "m_via", { x: t(lg, `m_via_${how}`) }) : "",
      device: esc(deviceOf(req)),
      ip: esc(ipOf(req)),
      date: fmtDate(S.now(), lg),
    });
    return { token, email: u.email };
  }

  const findByMail = async (mail) =>
    (await db.user.findUnique({ where: { emailKey: emailKey(mail) } })) ||
    db.user.findUnique({ where: { email: mail } });
  async function emailToken(userId, kind, ttl, data = "") {
    const t = S.randomToken(32);
    await db.emailToken.deleteMany({ where: { userId, kind, usedAt: null } });
    await db.emailToken.create({
      data: { userId, kind, data, hash: S.sha256(t), expiresAt: S.now() + ttl },
    });
    return t;
  }
  async function findToken(t, kind) {
    if (typeof t !== "string" || t.length < 20 || t.length > 100) return null;
    const r = await db.emailToken.findUnique({ where: { hash: S.sha256(t) } });
    return r && r.kind === kind && !r.usedAt && r.expiresAt > S.now() ? r : null;
  }
  const consume = (r) => db.emailToken.update({ where: { id: r.id }, data: { usedAt: S.now() } });
  async function sendVerify(req, u) {
    const tok = await emailToken(u.id, "verify", 24 * 3600);
    await mail(req, u, "verify", {}, { label: "m_verify_btn", url: `${base}/app/#verify=${tok}` });
  }

  async function checkSecondFactor(req, u, code) {
    for (const a of await db.totpApp.findMany({ where: { userId: u.id } })) {
      const step = S.checkTotp(S.decrypt(key, a.secret), code, a.lastStep);
      if (step) {
        await db.totpApp.update({
          where: { id: a.id },
          data: { lastStep: step, lastUsed: S.now() },
        });
        return "totp";
      }
    }
    const c = S.normRecovery(code);
    if (c.length !== 10) return null;
    const codes = await db.recoveryCode.findMany({ where: { userId: u.id, usedAt: null } });
    const hit = codes.find((r) => S.safeEq(r.hash, S.sha256(c)));
    if (!hit) return null;
    await db.recoveryCode.update({ where: { id: hit.id }, data: { usedAt: S.now() } });
    alert(req, u, "rec", { n: codes.length - 1 });
    return "recovery";
  }

  async function reauth(req, reply, { needPassword = true, either = false } = {}) {
    if (RL.hit(`sens:${req.userId}`, 10, 900)) {
      tooMany(reply);
      return null;
    }
    const u = await db.user.findUnique({ where: { id: req.userId } });
    const { password, code } = req.body || {};
    const useCode = u.mfaEnabled && !(either && password);
    if (
      needPassword &&
      !(either && useCode) &&
      !(await S.verifyPassword(password, u.salt, u.hash)).ok
    ) {
      fail(reply, 403, "bad_password");
      return null;
    }
    if (useCode) {
      if (!code) {
        fail(reply, 403, "mfa_required", { code: "mfa_required" });
        return null;
      }
      if (!(await checkSecondFactor(req, u, code))) {
        fail(reply, 403, "mfa_invalid", { code: "mfa_invalid" });
        return null;
      }
    }
    return u;
  }

  app.get("/api/config", async () => ({ signup: allowSignup, mail: mailer.configured }));

  app.post("/api/register", async (req, reply) => {
    if (!allowSignup) return fail(reply, 403, "signup_closed");
    if (RL.hit(`reg:${ipOf(req)}`, 5, 3600)) return tooMany(reply);
    const { email, password } = req.body || {};
    const mail = normEmail(email);
    if (!EMAIL.test(mail) || mail.length > 254) return fail(reply, 400, "bad_email");
    const prob = await S.passwordProblem(password, mail);
    if (prob) return fail(reply, 400, prob);
    const ex = await findByMail(mail);
    if (ex && ex.emailVerified) return fail(reply, 409, "taken");
    const { salt, hash } = await S.hashPassword(password);

    const data = {
      email: mail,
      emailKey: emailKey(mail),
      salt,
      hash,
      pwChanged: S.now(),
      lang: mlang(req),
    };
    let u;
    try {
      u = ex
        ? await db.user.update({ where: { id: ex.id }, data })
        : await db.user.create({ data });
    } catch (e) {
      if (e.code === "P2002") return fail(reply, 409, "taken");
      throw e;
    }
    if (!RL.hit(`verifymail:${mail}`, 3, 3600)) sendVerify(req, u);
    return { ok: true, message: t(L(req), "signup_sent") };
  });

  app.post("/api/verify", async (req, reply) => {
    if (RL.hit(`verify:${ipOf(req)}`, 20, 3600)) return tooMany(reply);
    const token = (req.body || {}).token;
    const ch = await findToken(token, "email");
    if (ch) {
      const old = await db.user.findUnique({ where: { id: ch.userId } });
      try {
        await db.user.update({
          where: { id: old.id },
          data: { email: ch.data, emailKey: emailKey(ch.data) },
        });
      } catch (e) {
        if (e.code === "P2002") return fail(reply, 409, "taken");
        throw e;
      }
      await db.emailToken.deleteMany({ where: { userId: old.id } });
      alert(req, old, "email", { email: esc(ch.data) });
      return { ok: true, email: ch.data, changed: true };
    }
    const r = await findToken(token, "verify");
    if (!r) return fail(reply, 400, "bad_verify");
    await consume(r);
    const u = await db.user.update({ where: { id: r.userId }, data: { emailVerified: true } });
    return { ok: true, email: u.email };
  });
  app.post("/api/verify/resend", async (req, reply) => {
    if (RL.hit(`resend:${ipOf(req)}`, 5, 3600)) return tooMany(reply);
    const mail = normEmail((req.body || {}).email);
    const u = EMAIL.test(mail) && (await findByMail(mail));
    if (u && !u.emailVerified && !RL.hit(`verifymail:${mail}`, 3, 3600)) await sendVerify(req, u);
    return { ok: true, message: t(L(req), "mail_sent") };
  });

  app.post("/api/password/forgot", async (req, reply) => {
    if (RL.hit(`forgot:${ipOf(req)}`, 5, 3600)) return tooMany(reply);
    const mail = normEmail((req.body || {}).email);
    const u = EMAIL.test(mail) && (await findByMail(mail));
    if (u && !RL.hit(`forgotmail:${mail}`, 3, 3600)) {
      const tok = await emailToken(u.id, "reset", 3600);
      await mail(
        req,
        u,
        "forgot",
        { device: esc(deviceOf(req)), ip: esc(ipOf(req)) },
        { label: "m_forgot_btn", url: `${base}/app/#reset=${tok}` },
      );
    }
    return { ok: true, message: t(L(req), "mail_sent") };
  });
  app.post("/api/password/reset", async (req, reply) => {
    if (RL.hit(`reset:${ipOf(req)}`, 10, 3600)) return tooMany(reply);
    const { token, password, code } = req.body || {};
    const r = await findToken(token, "reset");
    if (!r) return fail(reply, 400, "bad_reset");
    const u = await db.user.findUnique({ where: { id: r.userId } });
    const prob = await S.passwordProblem(password, u.email);
    if (prob) return fail(reply, 400, prob);
    if (u.mfaEnabled) {
      if (!code) return fail(reply, 403, "mfa_required", { code: "mfa_required" });
      if (RL.hit(`resetmfa:${u.id}`, 5, 900)) return tooMany(reply);
      if (!(await checkSecondFactor(req, u, code)))
        return fail(reply, 403, "bad_code", { code: "mfa_invalid" });
    }
    await consume(r);
    const { salt, hash } = await S.hashPassword(password);
    await db.user.update({
      where: { id: u.id },
      data: { salt, hash, pwChanged: S.now(), emailVerified: true },
    });
    await db.session.deleteMany({ where: { userId: u.id } });
    alert(req, u, "pwreset");
    return { ok: true };
  });

  app.post("/api/login", async (req, reply) => {
    const { email, password } = req.body || {};
    const mail = normEmail(email);
    if (RL.hit(`login:${ipOf(req)}`, 30, 900)) return tooMany(reply);
    if (RL.peek(`loginfail:${mail}`, 8)) return tooMany(reply, "too_many_account");
    const u = mail && (await findByMail(mail));
    if (!u) {
      await S.dummyVerify(password || "");
      RL.hit(`loginfail:${mail}`, 8, 900);
      return fail(reply, 401, "bad_login");
    }
    const v = await S.verifyPassword(password || "", u.salt, u.hash);
    if (!v.ok) {
      RL.hit(`loginfail:${mail}`, 8, 900);
      return fail(reply, 401, "bad_login");
    }
    if (v.rehash) {
      const h = await S.hashPassword(password);
      await db.user.update({ where: { id: u.id }, data: h });
    }
    if (!u.emailVerified) return fail(reply, 403, "unverified", { code: "unverified" });
    RL.clear(`loginfail:${mail}`);
    if (u.mfaEnabled) {
      const ticket = S.randomToken(24);
      tickets.set(S.sha256(ticket), {
        userId: u.id,
        exp: S.now() + 300,
        tries: 0,
        remember: rememberOf(req),
      });
      return { mfa: true, ticket };
    }
    return finishLogin(req, u);
  });
  app.post("/api/login/mfa", async (req, reply) => {
    if (RL.hit(`mfa:${ipOf(req)}`, 30, 900)) return tooMany(reply);
    const { ticket, code } = req.body || {};
    const k = S.sha256(String(ticket || "")),
      tk = tickets.get(k);
    if (!tk || tk.exp < S.now()) {
      tickets.delete(k);
      return fail(reply, 401, "ticket_expired", { code: "ticket" });
    }
    if (++tk.tries > 5) {
      tickets.delete(k);
      return fail(reply, 429, "ticket_tries", { code: "ticket" });
    }
    const u = await db.user.findUnique({ where: { id: tk.userId } });
    const typed = String(code || "").replace(/\s/g, "");
    const how =
      u &&
      u.mfaEnabled &&
      (tk.mail && tk.mailExp > S.now() && S.safeEq(tk.mail, S.sha256(typed))
        ? "mail"
        : await checkSecondFactor(req, u, code));
    if (!how) return fail(reply, 401, "bad_code");
    tickets.delete(k);
    return finishLogin(req, u, how === "totp" ? "" : how, tk.remember);
  });
  const liveTicket = (ticket) => {
    const tk = tickets.get(S.sha256(String(ticket || "")));
    return tk && tk.exp >= S.now() ? tk : null;
  };
  app.post("/api/login/mfa/mail", async (req, reply) => {
    const tk = liveTicket((req.body || {}).ticket);
    if (!tk) return fail(reply, 401, "ticket_expired", { code: "ticket" });
    if (RL.hit(`mfamail:${tk.userId}`, 3, 900)) return tooMany(reply);
    const u = await db.user.findUnique({ where: { id: tk.userId } });
    const code = String(crypto.randomInt(0, 1e6)).padStart(6, "0");
    tk.mail = S.sha256(code);
    tk.mailExp = tk.exp = S.now() + 600;
    await mail(req, u, "code", { code, device: esc(deviceOf(req)), ip: esc(ipOf(req)) });
    return { ok: true };
  });
  app.post("/api/login/device", async (req, reply) => {
    const tk = liveTicket((req.body || {}).ticket);
    if (!tk) return fail(reply, 401, "ticket_expired", { code: "ticket" });
    if (RL.hit(`devask:${tk.userId}`, 5, 900)) return tooMany(reply);
    const n = crypto.randomInt(10, 100);
    const others = new Set([n]);
    while (others.size < 3) others.add(crypto.randomInt(10, 100));
    tk.exp = S.now() + 300;
    tk.ask = {
      id: S.randomToken(12),
      n,
      choices: [...others].sort(() => crypto.randomInt(3) - 1),
      device: deviceOf(req),
      ip: ipOf(req),
      at: S.now(),
      state: "wait",
    };
    return { n };
  });
  app.post("/api/login/device/poll", async (req, reply) => {
    if (RL.hit(`devpoll:${ipOf(req)}`, 600, 900)) return tooMany(reply);
    const k = S.sha256(String((req.body || {}).ticket || ""));
    const tk = liveTicket((req.body || {}).ticket);
    if (!tk || !tk.ask) return fail(reply, 401, "ticket_expired", { code: "ticket" });
    if (tk.ask.state === "no") {
      tickets.delete(k);
      return fail(reply, 403, "device_denied", { code: "ticket" });
    }
    if (tk.ask.state !== "ok") return { wait: true };
    tickets.delete(k);
    const u = await db.user.findUnique({ where: { id: tk.userId } });
    return finishLogin(req, u, "device", tk.remember);
  });
  app.post("/api/login/qr", async (req, reply) => {
    if (RL.hit(`qrlogin:${ipOf(req)}`, 20, 900)) return tooMany(reply);
    const r = await findToken((req.body || {}).token, "qr");
    const won =
      r &&
      (await db.emailToken.updateMany({ where: { id: r.id, usedAt: null }, data: { usedAt: S.now() } }))
        .count === 1;
    if (!won) return fail(reply, 400, "bad_qr");
    const u = await db.user.findUnique({ where: { id: r.userId } });
    return finishLogin(req, u, "qr", true);
  });

  app.post("/api/passkey/start", async (req, reply) => {
    if (RL.hit(`pkstart:${ipOf(req)}`, 30, 900)) return tooMany(reply);
    return { challenge: newChallenge({ kind: "get" }), rpId: RP };
  });
  app.post("/api/passkey/login", async (req, reply) => {
    if (RL.hit(`pklogin:${ipOf(req)}`, 30, 900)) return tooMany(reply);
    const b = req.body || {};
    const cd = WA.clientData(b.clientDataJSON);
    if (!takeChallenge(cd, "get")) return fail(reply, 401, "ticket_expired");
    const pk =
      typeof b.id === "string" && (await db.passkey.findUnique({ where: { credId: b.id } }));
    const ok = pk && WA.verifyAssertion(b, pk, { challenge: cd.challenge, rpId: RP, okOrigin });
    if (!ok) return fail(reply, 401, "pk_bad");
    await db.passkey.update({
      where: { id: pk.id },
      data: { counter: ok.counter, lastUsed: S.now() },
    });
    const u = await db.user.findUnique({ where: { id: pk.userId } });
    return finishLogin(req, u, "passkey");
  });

  setInterval(() => {
    const t = S.now();
    for (const [k, v] of tickets) if (v.exp < t) tickets.delete(k);
    for (const [k, v] of challenges) if (v.exp < t) challenges.delete(k);
  }, 60_000).unref();

  async function wipeUser(id) {
    const shares = await db.share.findMany({ where: { userId: id }, select: { id: true } });
    await db.user.delete({ where: { id } });
    for (const d of ["files", "avatars", "covers", "spines"])
      fs.rmSync(path.join(dataDir, d, id), { recursive: true, force: true });
    for (const s of shares) dropShare(s.id);
    for (const [k, v] of presence) if (v.user === id) presence.delete(k);
  }
  const dropShare = (id) => {
    for (const x of ["epub", "cover"])
      fs.rmSync(path.join(dataDir, "shares", `${id}.${x}`), { force: true });
  };

  app.get("/api/export/:token", async (req, reply) => {
    if (RL.hit(`export:${ipOf(req)}`, 30, 3600)) return tooMany(reply);
    const r = await findToken(req.params.token, "export");
    if (!r) return fail(reply, 404, "bad_export");
    return reply
      .type("application/zip")
      .header(
        "Content-Disposition",
        `attachment; filename="novelia-${new Date().toISOString().slice(0, 10)}.zip"`,
      )
      .send(Readable.from(zip(exportFiles(db, dataDir, r.userId)), { objectMode: false }));
  });

  app.register(async (api) => {
    api.addHook("preHandler", async (req, reply) => {
      const tok = (req.headers.authorization || "").replace(/^Bearer /, "");
      if (!tok || tok.length > 128) return fail(reply, 401, "not_logged", { code: "session" });
      const s = await db.session.findUnique({ where: { tokenHash: S.sha256(tok) } });
      const n = S.now();
      if (!s || s.expiresAt < n) {
        if (s) await db.session.delete({ where: { id: s.id } }).catch(() => {});
        return fail(reply, 401, "session_expired", { code: "session" });
      }
      if (n - s.lastSeen > (s.remember ? 3600 : 300))
        await db.session.update({
          where: { id: s.id },
          data: {
            lastSeen: n,
            ip: ipOf(req),
            expiresAt: Math.min(n + ttlOf(s.remember), s.createdAt + SESSION_MAX),
          },
        });
      req.userId = s.userId;
      req.sessionId = s.id;
    });

    const avatarFile = (id) => path.join(dataDir, "avatars", id);
    const coverFile = (id, hash) => path.join(dataDir, "covers", id, hash);
    const imgType = (b) =>
      b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47
        ? "image/png"
        : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff
          ? "image/jpeg"
          : b.slice(0, 4).toString() === "RIFF" && b.slice(8, 12).toString() === "WEBP"
            ? "image/webp"
            : null;
    const me = async (id) => {
      const u = await db.user.findUnique({ where: { id } });
      const [books, sessions, recoveryLeft] = await Promise.all([
        db.bookState.count({ where: { userId: id, removed: null } }),
        db.session.count({ where: { userId: id } }),
        db.recoveryCode.count({ where: { userId: id, usedAt: null } }),
      ]);
      return {
        email: u.email,
        name: u.name || "",
        avatar: u.avatarUpdated || 0,
        createdAt: u.createdAt,
        books,
        sessions,
        emailVerified: u.emailVerified,
        mfaEnabled: u.mfaEnabled,
        noStats: u.noStats,
        recoveryLeft,
        storageMB: Math.round(dirSize(path.join(dataDir, "files", id)) / 1048576),
        quotaMB,
      };
    };
    api.get("/api/me", async (req) => me(req.userId));
    api.patch("/api/me", async (req, reply) => {
      const b = req.body || {},
        data = {};
      if ("name" in b) {
        data.name = String(b.name ?? "")
          .normalize("NFKC")
          .replace(CTRL, "")
          .trim()
          .replace(/\s+/g, " ");
        if (data.name.length > 40) return fail(reply, 400, "name_long");
      }
      if ("lang" in b) data.lang = pick(b.lang) || "";
      if (typeof b.noStats === "boolean") {
        data.noStats = b.noStats;
        if (b.noStats) data.stats = "{}";
      }
      await db.user.update({ where: { id: req.userId }, data });
      return me(req.userId);
    });
    api.get("/api/me/avatar", async (req, reply) => {
      const f = avatarFile(req.userId);
      if (!fs.existsSync(f)) return fail(reply, 404, "no_photo");
      const b = fs.readFileSync(f);
      return reply
        .type(imgType(b) || "application/octet-stream")
        .header("Content-Disposition", "inline; filename=avatar")
        .send(b);
    });
    api.put("/api/me/avatar", async (req, reply) => {
      if (RL.hit(`avatar:${req.userId}`, 20, 3600)) return tooMany(reply);
      if (!Buffer.isBuffer(req.body) || !imgType(req.body))
        return fail(reply, 400, "image_expected");
      fs.mkdirSync(path.dirname(avatarFile(req.userId)), { recursive: true });
      fs.writeFileSync(avatarFile(req.userId), req.body);
      await db.user.update({ where: { id: req.userId }, data: { avatarUpdated: S.now() } });
      return me(req.userId);
    });
    api.delete("/api/me/avatar", async (req) => {
      fs.rmSync(avatarFile(req.userId), { force: true });
      await db.user.update({ where: { id: req.userId }, data: { avatarUpdated: 0 } });
      return me(req.userId);
    });

    api.post("/api/me/password", async (req, reply) => {
      const { current, next } = req.body || {};
      req.body = { ...(req.body || {}), password: current };
      const u = await reauth(req, reply);
      if (!u) return;
      const prob = await S.passwordProblem(next, u.email);
      if (prob) return fail(reply, 400, prob);
      const h = await S.hashPassword(next);
      await db.user.update({ where: { id: u.id }, data: { ...h, pwChanged: S.now() } });
      await db.session.deleteMany({ where: { userId: u.id, NOT: { id: req.sessionId } } });
      alert(req, u, "pw", { device: esc(deviceOf(req)) });
      return { ok: true };
    });
    api.post("/api/me/email", async (req, reply) => {
      const u = await reauth(req, reply);
      if (!u) return;
      const next = normEmail((req.body || {}).email);
      if (!EMAIL.test(next) || next.length > 254) return fail(reply, 400, "bad_email");
      const ex = await findByMail(next);
      if (next === u.email || (ex && ex.id !== u.id)) return fail(reply, 409, "taken");
      const tok = await emailToken(u.id, "email", 24 * 3600, next);
      await mail(
        req,
        { ...u, email: next },
        "newmail",
        {},
        { label: "m_verify_btn", url: `${base}/app/#verify=${tok}` },
      );
      return { ok: true };
    });
    api.post("/api/me/export", async (req, reply) => {
      if (RL.hit(`exportnew:${req.userId}`, 10, 3600)) return tooMany(reply);
      return { url: `/api/export/${await emailToken(req.userId, "export", 600)}` };
    });
    api.get("/api/me/shares", async (req) =>
      db.share.findMany({
        where: { userId: req.userId, expiresAt: { gt: S.now() } },
        select: { id: true, title: true, author: true, createdAt: true, expiresAt: true },
        orderBy: { createdAt: "desc" },
      }),
    );
    api.delete("/api/me/shares/:id", async (req) => {
      const id = String(req.params.id);
      const r = await db.share.deleteMany({ where: { id, userId: req.userId } });
      if (r.count) dropShare(id);
      return { ok: true, closed: r.count };
    });
    api.post("/api/me/qr", async (req, reply) => {
      if (RL.hit(`qr:${req.userId}`, 30, 900)) return tooMany(reply);
      const url = `${appUrl(req)}#qr=${await emailToken(req.userId, "qr", 120)}`;
      return { qr: await QRCode.toDataURL(url, { margin: 1, width: 260, errorCorrectionLevel: "M" }) };
    });
    api.get("/api/me/sessions", async (req) =>
      (
        await db.session.findMany({ where: { userId: req.userId }, orderBy: { lastSeen: "desc" } })
      ).map((s) => ({
        id: s.id,
        device: s.device,
        ip: s.ip,
        createdAt: s.createdAt,
        lastSeen: s.lastSeen,
        current: s.id === req.sessionId,
      })),
    );
    api.delete("/api/me/sessions/:id", async (req) => {
      const r = await db.session.deleteMany({
        where: { id: String(req.params.id), userId: req.userId },
      });
      return { ok: true, closed: r.count };
    });
    api.post("/api/logout", async (req) => {
      await db.session.deleteMany({ where: { id: req.sessionId } });
      return { ok: true };
    });
    api.post("/api/logout-others", async (req) => {
      const r = await db.session.deleteMany({
        where: { userId: req.userId, NOT: { id: req.sessionId } },
      });
      return { ok: true, closed: r.count };
    });

    api.post("/api/me/mfa/setup", async (req, reply) => {
      const u = await reauth(req, reply);
      if (!u) return;
      if ((await db.totpApp.count({ where: { userId: u.id } })) >= 10)
        return fail(reply, 400, "mfa_many");
      const secret = S.newTotpSecret();
      await db.user.update({
        where: { id: u.id },
        data: { mfaSecret: S.encrypt(key, secret), mfaLastStep: 0 },
      });
      const uri = `otpauth://totp/${encodeURIComponent("Novelia:" + u.email)}?secret=${secret}&issuer=Novelia&algorithm=SHA1&digits=6&period=30`;
      return {
        secret,
        uri,
        qr: await QRCode.toDataURL(uri, { margin: 1, width: 260, errorCorrectionLevel: "M" }),
      };
    });
    api.post("/api/me/mfa/enable", async (req, reply) => {
      if (RL.hit(`mfaenable:${req.userId}`, 10, 900)) return tooMany(reply);
      const u = await db.user.findUnique({ where: { id: req.userId } });
      if (!u.mfaSecret) return fail(reply, 400, "mfa_start");
      const step = S.checkTotp(S.decrypt(key, u.mfaSecret), (req.body || {}).code, 0);
      if (!step) return fail(reply, 400, "mfa_bad_setup");
      const name = String((req.body || {}).name || "")
        .replace(CTRL, "")
        .trim()
        .slice(0, 60);
      await db.totpApp.create({
        data: { userId: u.id, secret: u.mfaSecret, lastStep: step, name, createdAt: S.now() },
      });
      await db.user.update({ where: { id: u.id }, data: { mfaSecret: "", mfaLastStep: 0 } });
      if (u.mfaEnabled) {
        alert(req, u, "mfaadd", { device: esc(deviceOf(req)) });
        return { ok: true };
      }
      const codes = S.newRecoveryCodes();
      await db.recoveryCode.deleteMany({ where: { userId: u.id } });
      await db.recoveryCode.createMany({
        data: codes.map((c) => ({ userId: u.id, hash: S.sha256(S.normRecovery(c)) })),
      });
      await db.user.update({ where: { id: u.id }, data: { mfaEnabled: true } });
      alert(req, u, "mfaon");
      return { ok: true, recovery: codes };
    });
    api.post("/api/me/mfa/disable", async (req, reply) => {
      const u = await reauth(req, reply);
      if (!u) return;
      await db.user.update({
        where: { id: u.id },
        data: { mfaEnabled: false, mfaSecret: "", mfaLastStep: 0 },
      });
      await db.totpApp.deleteMany({ where: { userId: u.id } });
      await db.recoveryCode.deleteMany({ where: { userId: u.id } });
      alert(req, u, "mfaoff", { device: esc(deviceOf(req)) });
      return { ok: true };
    });
    api.post("/api/me/mfa/recovery", async (req, reply) => {
      const u = await reauth(req, reply);
      if (!u) return;
      if (!u.mfaEnabled) return fail(reply, 400, "mfa_off");
      const codes = S.newRecoveryCodes();
      await db.recoveryCode.deleteMany({ where: { userId: u.id } });
      await db.recoveryCode.createMany({
        data: codes.map((c) => ({ userId: u.id, hash: S.sha256(S.normRecovery(c)) })),
      });
      return { ok: true, recovery: codes };
    });

    api.get("/api/me/mfa/apps", async (req) =>
      (
        await db.totpApp.findMany({ where: { userId: req.userId }, orderBy: { createdAt: "asc" } })
      ).map((a) => ({ id: a.id, name: a.name, createdAt: a.createdAt, lastUsed: a.lastUsed })),
    );
    api.post("/api/me/mfa/apps/:id/remove", async (req, reply) => {
      const u = await reauth(req, reply);
      if (!u) return;
      const apps = await db.totpApp.findMany({ where: { userId: u.id } });
      const a = apps.find((x) => x.id === req.params.id);
      if (!a) return fail(reply, 404, "bad_request");
      if (apps.length === 1) return fail(reply, 400, "mfa_last");
      await db.totpApp.delete({ where: { id: a.id } });
      alert(req, u, "mfadel", { device: esc(deviceOf(req)) });
      return { ok: true };
    });

    api.post("/api/me/passkeys/start", async (req, reply) => {
      const u = await reauth(req, reply, { either: true });
      if (!u) return;
      const have = await db.passkey.findMany({ where: { userId: u.id } });
      if (have.length >= 20) return fail(reply, 400, "pk_many");
      return {
        challenge: newChallenge({ kind: "create", userId: u.id }),
        rpId: RP,
        user: { id: Buffer.from(u.id).toString("base64url"), name: u.email },
        exclude: have.map((p) => p.credId),
      };
    });
    api.post("/api/me/passkeys", async (req, reply) => {
      const b = req.body || {};
      const cd = WA.clientData(b.clientDataJSON);
      const ch = takeChallenge(cd, "create");
      if (!ch || ch.userId !== req.userId) return fail(reply, 400, "ticket_expired");
      const r = WA.verifyRegistration(b, { challenge: cd.challenge, rpId: RP, okOrigin });
      if (!r) return fail(reply, 400, "pk_bad");
      const name =
        String(b.name || "")
          .replace(CTRL, "")
          .trim()
          .slice(0, 60) || deviceOf(req);
      try {
        await db.passkey.create({
          data: { ...r, userId: req.userId, name, createdAt: S.now() },
        });
      } catch (e) {
        if (e.code === "P2002") return fail(reply, 409, "pk_dup");
        throw e;
      }
      const u = await db.user.findUnique({ where: { id: req.userId } });
      alert(req, u, "pkadd", { device: esc(deviceOf(req)) });
      return { ok: true };
    });
    api.get("/api/me/passkeys", async (req) =>
      (
        await db.passkey.findMany({ where: { userId: req.userId }, orderBy: { createdAt: "asc" } })
      ).map((p) => ({ id: p.id, name: p.name, createdAt: p.createdAt, lastUsed: p.lastUsed })),
    );
    api.delete("/api/me/passkeys/:id", async (req) => {
      const r = await db.passkey.deleteMany({
        where: { id: String(req.params.id), userId: req.userId },
      });
      return { ok: true, removed: r.count };
    });

    api.get("/api/me/login-requests", async (req) => {
      const out = [];
      for (const tk of tickets.values())
        if (tk.userId === req.userId && tk.ask?.state === "wait" && tk.exp >= S.now())
          out.push({
            id: tk.ask.id,
            device: tk.ask.device,
            ip: tk.ask.ip,
            at: tk.ask.at,
            choices: tk.ask.choices,
          });
      return out;
    });
    api.post("/api/me/login-requests/:id", async (req, reply) => {
      if (RL.hit(`devok:${req.userId}`, 20, 900)) return tooMany(reply);
      const { n, deny } = req.body || {};
      for (const tk of tickets.values())
        if (tk.userId === req.userId && tk.ask?.id === req.params.id && tk.ask.state === "wait") {
          tk.ask.state = !deny && n === tk.ask.n ? "ok" : "no";
          return { ok: tk.ask.state === "ok" };
        }
      return fail(reply, 404, "ticket_expired");
    });

    api.delete("/api/me", async (req, reply) => {
      const u = await reauth(req, reply);
      if (!u) return;
      await wipeUser(u.id);
      mail(req, u, "del");
      return { ok: true };
    });

    const settingsOf = (u) => ({
      settings: JSON.parse(u.settings || "{}"),
      updated: u.settingsUpdated || 0,
    });
    api.get("/api/settings", async (req) =>
      settingsOf(await db.user.findUnique({ where: { id: req.userId } })),
    );
    api.put("/api/settings", async (req, reply) => {
      const { settings, updated } = req.body || {};
      if (
        !settings ||
        typeof settings !== "object" ||
        Array.isArray(settings) ||
        typeof updated !== "number" ||
        !isFinite(updated)
      )
        return fail(reply, 400, "bad_settings");
      const u = await db.user.findUnique({ where: { id: req.userId } });

      const json = JSON.stringify({ ...JSON.parse(u.settings || "{}"), ...settings });
      if (json.length > 8192) return fail(reply, 413, "settings_big");
      if (updated > (u.settingsUpdated || 0) || u.settings === "{}")
        return settingsOf(
          await db.user.update({
            where: { id: req.userId },
            data: { settings: json, settingsUpdated: updated },
          }),
        );
      return settingsOf(u);
    });

    const stateData = (m) =>
      m.removed
        ? {
            removed: m.removed,
            title: "",
            author: "",
            cfi: "",
            progress: 0,
            posUpdated: 0,
            nameTitle: "",
            nameUpdated: 0,
            bookmarks: "[]",
            highlights: "[]",
            postits: "[]",
            coverUpdated: 0,
            coverCustom: false,
            reviewStars: 0,
            reviewText: "",
            reviewUpdated: 0,
            fav: false,
            favUpdated: 0,
          }
        : {
            title: m.title,
            author: m.author,
            cfi: String(m.position.cfi || "").slice(0, 2000),
            progress: Number(m.position.progress) || 0,
            posUpdated: Number(m.position.updated) || 0,
            removed: null,
            bookmarks: JSON.stringify(scrub(m.bookmarks)),
            highlights: JSON.stringify(scrub(m.highlights)),
            postits: JSON.stringify(scrub(m.postits)),
            coverUpdated: m.cover.updated,
            coverCustom: m.cover.custom,
            nameTitle: m.name.title,
            nameUpdated: m.name.updated,
            reviewStars: m.review.stars,
            reviewText: m.review.text,
            reviewUpdated: m.review.updated,
            fav: m.fav.on,
            favUpdated: m.fav.updated,
          };
    api.get("/api/books", async (req) =>
      (await db.bookState.findMany({ where: { userId: req.userId } })).map(toState),
    );
    api.put("/api/books/:hash", async (req, reply) => {
      const { hash } = req.params;
      if (!HASH.test(hash)) return fail(reply, 400, "bad_hash");
      const b = req.body || {};
      if (
        (b.bookmarks && (!Array.isArray(b.bookmarks) || b.bookmarks.length > 5000)) ||
        (b.highlights && (!Array.isArray(b.highlights) || b.highlights.length > 5000)) ||
        (b.postits && (!Array.isArray(b.postits) || b.postits.length > 5000))
      )
        return fail(reply, 400, "bad_data");
      if (
        !(await db.bookState.findUnique({
          where: { userId_hash: { userId: req.userId, hash } },
        })) &&
        (await db.bookState.count({ where: { userId: req.userId } })) >= 5000
      )
        return fail(reply, 403, "max_books");
      const where = { userId_hash: { userId: req.userId, hash } };
      const old = await db.bookState.findUnique({ where });
      const cover =
        b.cover && typeof b.cover === "object"
          ? { updated: num(b.cover.updated), custom: !!b.cover.custom }
          : undefined;
      const name =
        b.name && typeof b.name === "object"
          ? { title: txt(b.name.title, 500), updated: num(b.name.updated) }
          : undefined;
      const review =
        b.review && typeof b.review === "object"
          ? {
              stars: Math.min(5, Math.max(0, Math.round(num(b.review.stars)))),
              text: String(b.review.text ?? "").slice(0, 2000),
              updated: num(b.review.updated),
            }
          : undefined;
      const fav =
        b.fav && typeof b.fav === "object" ? { on: !!b.fav.on, updated: num(b.fav.updated) } : undefined;
      const m = mergeState(old ? toState(old) : null, {
        ...b,
        hash,
        bookmarks: cleanItems(b.bookmarks),
        highlights: cleanItems(b.highlights),
        postits: cleanPostits(b.postits),
        title: String(b.title || "").slice(0, 500),
        author: String(b.author || "").slice(0, 300),
        cover,
        name,
        review,
        fav,
      });
      const data = stateData(m);
      await db.bookState.upsert({
        where,
        create: { userId: req.userId, hash, ...data },
        update: data,
      });
      if (m.removed)
        fs.rmSync(path.join(dataDir, "files", req.userId, `${hash}.epub`), { force: true });
      if (m.removed || !m.cover.custom) fs.rmSync(coverFile(req.userId, hash), { force: true });
      return m;
    });

    const file = (req) => path.join(dataDir, "files", req.userId, `${req.params.hash}.epub`);
    const P = {
      schema: {
        params: {
          type: "object",
          properties: { hash: { type: "string", pattern: "^[0-9a-f]{40}$" } },
        },
      },
    };

    api.get("/api/covers/:hash", P, async (req, reply) => {
      const f = coverFile(req.userId, req.params.hash);
      if (!fs.existsSync(f)) return fail(reply, 404, "no_cover");
      const b = fs.readFileSync(f);
      return reply
        .type(imgType(b) || "application/octet-stream")
        .header("Content-Disposition", "inline; filename=cover")
        .send(b);
    });
    api.put("/api/covers/:hash", P, async (req, reply) => {
      if (RL.hit(`cover:${req.userId}`, 120, 3600)) return tooMany(reply);
      if (!Buffer.isBuffer(req.body) || !imgType(req.body))
        return fail(reply, 400, "image_expected");
      if (
        !(await db.bookState.findUnique({
          where: { userId_hash: { userId: req.userId, hash: req.params.hash } },
        }))
      )
        return fail(reply, 404, "bad_hash");
      fs.mkdirSync(path.dirname(coverFile(req.userId, req.params.hash)), { recursive: true });
      fs.writeFileSync(coverFile(req.userId, req.params.hash), req.body);
      return { ok: true };
    });

    api.get("/api/lookup", async (req, reply) => {
      const { q, ui, from } = req.query;
      const text = typeof q === "string" ? q.trim().replace(/\s+/g, " ") : "";
      if (!text || text.length > 500) return fail(reply, 400, "bad_request");
      if (RL.hit(`lookup:${req.userId}`, 200, 3600)) return tooMany(reply);
      return lookup(text, ui === "fr" ? "fr" : "en", /^[a-z]{2}$/.test(from) ? from : "");
    });

    api.put("/api/presence/cover", async (req, reply) => {
      if (RL.hit(`presence:${req.userId}`, 120, 3600)) return tooMany(reply);
      if (!Buffer.isBuffer(req.body) || req.body.length > 200 * 1024 || !imgType(req.body))
        return fail(reply, 400, "image_expected");
      for (const [k, v] of presence) if (v.user === req.userId) presence.delete(k);
      const tok = S.randomToken(16);
      presence.set(tok, { user: req.userId, img: req.body, type: imgType(req.body) });
      if (presence.size > 200) presence.delete(presence.keys().next().value);
      return { url: `${appUrl(req).replace(/app\/$/, "")}presence/${tok}` };
    });
    api.delete("/api/presence/cover", async (req) => {
      for (const [k, v] of presence) if (v.user === req.userId) presence.delete(k);
      return { ok: true };
    });

    const collOf = async (id) =>
      JSON.parse((await db.user.findUnique({ where: { id } })).collections || "[]");
    api.get("/api/collections", async (req) => collOf(req.userId));
    api.put("/api/collections", async (req, reply) => {
      const inc = (req.body || {}).collections;
      if (!Array.isArray(inc)) return fail(reply, 400, "bad_collections");
      const merged = mergeCollections(await collOf(req.userId), cleanCollections(inc));
      const json = JSON.stringify(merged);
      if (json.length > 1.5 * 1048576) return fail(reply, 413, "too_big");
      await db.user.update({ where: { id: req.userId }, data: { collections: json } });
      return merged;
    });

    const FACES = ["spine", "front", "back"];
    const faceOf = (req) => (FACES.includes((req.query || {}).face) ? req.query.face : "spine");
    const spineFile = (uid, id, face = "spine") =>
      path.join(dataDir, "spines", uid, face === "spine" ? id : `${id}.${face}`);
    const modelFile = (uid, id) => path.join(dataDir, "spines", uid, `${id}.glb`);
    const SP = {
      schema: {
        params: { type: "object", properties: { id: { type: "string", pattern: SID.source } } },
      },
    };
    const shelfOf = async (id) =>
      JSON.parse((await db.user.findUnique({ where: { id } })).shelf || "[]");
    api.get("/api/shelf", async (req) => shelfOf(req.userId));
    api.put("/api/shelf", async (req, reply) => {
      const inc = (req.body || {}).items;
      if (!Array.isArray(inc)) return fail(reply, 400, "bad_shelf");
      const merged = mergeCollections(cleanShelf(await shelfOf(req.userId)), cleanShelf(inc));
      const json = JSON.stringify(merged);
      if (json.length > 3 * 1048576) return fail(reply, 413, "too_big");
      await db.user.update({ where: { id: req.userId }, data: { shelf: json } });
      for (const x of merged) {
        for (const f of FACES)
          if (x.deleted || !x[f]) fs.rmSync(spineFile(req.userId, x.id, f), { force: true });
        if (x.deleted || !x.model) fs.rmSync(modelFile(req.userId, x.id), { force: true });
      }
      return merged;
    });
    const statsOf = async (id) =>
      JSON.parse((await db.user.findUnique({ where: { id } })).stats || "{}");
    api.get("/api/stats", async (req) => statsOf(req.userId));
    api.put("/api/stats", async (req, reply) => {
      const inc = req.body;
      if (!inc || typeof inc !== "object" || Array.isArray(inc))
        return fail(reply, 400, "bad_stats");
      const json = JSON.stringify(mergeStats(await statsOf(req.userId), inc));
      if (json.length > 2 * 1048576) return fail(reply, 413, "too_big");
      const kept = await db.user.updateMany({
        where: { id: req.userId, noStats: false },
        data: { stats: json },
      });
      if (!kept.count) return {};
      return JSON.parse(json);
    });
    api.get("/api/spines/:id", SP, async (req, reply) => {
      const f = spineFile(req.userId, req.params.id, faceOf(req));
      if (!fs.existsSync(f)) return fail(reply, 404, "no_spine");
      const b = fs.readFileSync(f);
      return reply
        .type(imgType(b) || "application/octet-stream")
        .header("Content-Disposition", "inline; filename=spine")
        .send(b);
    });
    api.put("/api/spines/:id", SP, async (req, reply) => {
      if (RL.hit(`spine:${req.userId}`, 300, 3600)) return tooMany(reply);
      if (!Buffer.isBuffer(req.body) || !imgType(req.body))
        return fail(reply, 400, "image_expected");
      const it = (await shelfOf(req.userId)).find((x) => x.id === req.params.id),
        face = faceOf(req);
      if (!it || it.deleted || !it[face]) return fail(reply, 404, "no_spine");
      const dir = path.dirname(spineFile(req.userId, req.params.id));
      if (dirSize(dir) + req.body.length > 200 * 1048576)
        return fail(reply, 413, "quota", {}, { n: 200 });
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(spineFile(req.userId, req.params.id, face), req.body);
      return { ok: true };
    });

    api.get("/api/models/:id", SP, async (req, reply) => {
      const f = modelFile(req.userId, req.params.id);
      if (!fs.existsSync(f)) return fail(reply, 404, "no_model");
      return reply
        .type("model/gltf-binary")
        .header("Content-Disposition", "attachment; filename=model.glb")
        .send(fs.readFileSync(f));
    });
    api.put("/api/models/:id", { ...SP, bodyLimit: 20 * 1048576 }, async (req, reply) => {
      if (RL.hit(`spine:${req.userId}`, 300, 3600)) return tooMany(reply);
      const b = req.body;
      if (
        !Buffer.isBuffer(b) ||
        b.length < 20 ||
        b.toString("ascii", 0, 4) !== "glTF" ||
        b.readUInt32LE(4) !== 2
      )
        return fail(reply, 400, "bad_model");
      const it = (await shelfOf(req.userId)).find((x) => x.id === req.params.id);
      if (!it || it.deleted || it.kind !== "deco" || !it.model) return fail(reply, 404, "no_model");
      const dir = path.dirname(modelFile(req.userId, req.params.id));
      if (dirSize(dir) + b.length > 200 * 1048576) return fail(reply, 413, "quota", {}, { n: 200 });
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(modelFile(req.userId, req.params.id), b);
      return { ok: true };
    });

    const DP = {
      schema: {
        params: { type: "object", properties: { id: { type: "string", pattern: CID.source } } },
      },
    };
    api.get("/api/drafts", async (req) =>
      db.draft.findMany({ where: { userId: req.userId }, select: { id: true, rev: true } }),
    );
    api.get("/api/drafts/:id", DP, async (req, reply) => {
      const r = await db.draft.findUnique({
        where: { userId_id: { userId: req.userId, id: req.params.id } },
      });
      return r ? reply.type("application/json").send(r.data) : fail(reply, 404, "bad_request");
    });
    api.put("/api/drafts/:id", { ...DP, bodyLimit: 12 * 1048576 }, async (req, reply) => {
      if (RL.hit(`draft:${req.userId}`, 2400, 3600)) return tooMany(reply);
      const b = req.body;
      if (!b || typeof b !== "object" || Array.isArray(b)) return fail(reply, 400, "bad_data");
      const where = { userId_id: { userId: req.userId, id: req.params.id } };
      const old = await db.draft.findUnique({ where });
      if (!old && (await db.draft.count({ where: { userId: req.userId } })) >= 200)
        return fail(reply, 403, "bad_data");
      const cur = old ? JSON.parse(old.data) : null,
        inc = cleanDraft(req.params.id, b),
        rev = (cur?.rev || 0) + 1;
      const m = mergeDraft(cur, inc),
        fresh = new Set(inc.chapters),
        metaIn = !cur || (inc.updated || 0) > (cur.updated || 0);
      m.chapters.forEach((c) => {
        if (fresh.has(c)) c.r = rev;
      });
      m.rev = rev;
      m.mr = metaIn ? rev : cur.mr || 0;
      const data = JSON.stringify(m);
      if (data.length > 12 * 1048576) return fail(reply, 413, "too_big");
      await db.draft.upsert({
        where,
        create: { userId: req.userId, id: req.params.id, data, rev },
        update: { data, rev },
      });
      const since = Math.max(0, Math.floor(+(req.query || {}).since || 0));
      return {
        ...m,
        cover: m.mr > since && !metaIn ? m.cover : undefined,
        chapters: m.chapters.filter((c) => c.r > since && !fresh.has(c)),
      };
    });

    api.get("/api/tts/voices", async () => [
      ...(
        await Promise.all(
          cloud.map((c) =>
            c.voices().catch((e) => {
              console.error("[tts]", e.message);
              return [];
            }),
          ),
        )
      ).flat(),
      ...tts.voices(),
    ]);
    api.post("/api/tts/warm", async (req) => ({
      ok: tts.warm(String((req.body || {}).voice || "")),
    }));
    api.post("/api/tts", async (req, reply) => {
      const { voice, text } = req.body || {};
      const s = String(text ?? "")
        .replace(CTRL, " ")
        .trim();
      if (!s || s.length > 1000 || !/\p{L}|\p{N}/u.test(s)) return fail(reply, 400, "bad_request");
      if (RL.hit(`tts:${req.userId}`, 3000, 3600)) return tooMany(reply);
      for (const c of cloud) {
        if (!(await c.has(voice))) continue;
        const day = new Date().toISOString().slice(0, 10),
          u = ttsUse.get(req.userId);
        const used = u && u.day === day ? u.n : 0;
        if (used + s.length > ttsDailyChars) return tooMany(reply);
        try {
          const r = await c.say(voice, s);
          if (!r.cached) ttsUse.set(req.userId, { day, n: used + s.length });
          return reply.type("audio/wav").send(r.data);
        } catch (e) {
          console.error("[tts]", e.message);
          return fail(reply, 502, "internal");
        }
      }
      if (!tts.has(voice)) return fail(reply, 400, "bad_request");
      try {
        return reply.type("audio/wav").send(trimWav(await tts.say(voice, s)));
      } catch (e) {
        return fail(reply, e.busy ? 503 : 500, e.busy ? "too_many" : "internal");
      }
    });

    const SHARE_TTL = 30 * 86400;
    const shareFile = (id) => path.join(dataDir, "shares", `${id}.epub`);
    const shareCover = (id) => path.join(dataDir, "shares", `${id}.cover`);
    const shareOf = async (tok) => {
      if (typeof tok !== "string" || !/^[\w-]{20,64}$/.test(tok)) return null;
      const s = await db.share.findUnique({
        where: { tokenHash: S.sha256(tok) },
        include: { user: true },
      });
      return s && s.expiresAt > S.now() && fs.existsSync(shareFile(s.id)) ? s : null;
    };
    api.post("/api/books/:hash/share", P, async (req, reply) => {
      if (RL.hit(`share:${req.userId}`, 30, 3600)) return tooMany(reply);
      const st = await db.bookState.findUnique({
        where: { userId_hash: { userId: req.userId, hash: req.params.hash } },
      });
      if (!st || st.removed || !fs.existsSync(file(req))) return fail(reply, 404, "no_book");
      const live = (j) => JSON.parse(j || "[]").filter((x) => !x.deleted);
      const notes = (req.body || {}).notes
        ? JSON.stringify({
            bookmarks: live(st.bookmarks),
            highlights: live(st.highlights),
            postits: live(st.postits),
          })
        : "";
      const tok = crypto.randomBytes(24).toString("base64url"),
        n = S.now();
      const s = await db.share.create({
        data: {
          tokenHash: S.sha256(tok),
          userId: req.userId,
          hash: st.hash,
          title: st.nameTitle || st.title,
          author: st.author,
          notes,
          createdAt: n,
          expiresAt: n + SHARE_TTL,
        },
      });
      fs.mkdirSync(path.join(dataDir, "shares"), { recursive: true });
      try {
        fs.linkSync(file(req), shareFile(s.id));
      } catch (e) {
        fs.copyFileSync(file(req), shareFile(s.id));
      }
      if (st.coverCustom && fs.existsSync(coverFile(req.userId, st.hash)))
        fs.copyFileSync(coverFile(req.userId, st.hash), shareCover(s.id));
      return { url: `${appUrl(req)}#share=${tok}`, expiresAt: s.expiresAt, notes: !!notes };
    });
    api.get("/api/shares/:token", async (req, reply) => {
      const s = await shareOf(req.params.token);
      if (!s) return fail(reply, 404, "share_gone");
      const have = await db.bookState.findUnique({
        where: { userId_hash: { userId: req.userId, hash: s.hash } },
      });

      return {
        hash: s.hash,
        title: s.title,
        author: s.author,
        from: s.user.name || "",
        notes: !!s.notes,
        mine: s.userId === req.userId,
        have: !!(have && !have.removed),
        expiresAt: s.expiresAt,
      };
    });
    api.post("/api/shares/:token/accept", async (req, reply) => {
      if (RL.hit(`shareacc:${req.userId}`, 60, 3600)) return tooMany(reply);
      const s = await shareOf(req.params.token);
      if (!s) return fail(reply, 404, "share_gone");
      const where = { userId_hash: { userId: req.userId, hash: s.hash } };
      const old = await db.bookState.findUnique({ where });
      if (!old && (await db.bookState.count({ where: { userId: req.userId } })) >= 5000)
        return fail(reply, 403, "max_books");
      const dest = path.join(dataDir, "files", req.userId, `${s.hash}.epub`);
      if (!fs.existsSync(dest)) {
        if (dirSize(path.dirname(dest)) + fs.statSync(shareFile(s.id)).size > quotaMB * 1048576)
          return fail(reply, 413, "quota", {}, { n: quotaMB });
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(shareFile(s.id), dest);
      }

      const notes = s.notes ? JSON.parse(s.notes) : {};

      const cover = fs.existsSync(shareCover(s.id)) && !(old && !old.removed && old.coverCustom);
      if (cover) {
        fs.mkdirSync(path.dirname(coverFile(req.userId, s.hash)), { recursive: true });
        fs.copyFileSync(shareCover(s.id), coverFile(req.userId, s.hash));
      }
      const m = mergeState(old ? toState(old) : null, {
        hash: s.hash,
        title: s.title,
        author: s.author,
        cover: cover ? { updated: S.now(), custom: true } : undefined,
        bookmarks: notes.bookmarks || [],
        highlights: notes.highlights || [],
        postits: notes.postits || [],
      });
      const data = stateData(m);
      await db.bookState.upsert({
        where,
        create: { userId: req.userId, hash: s.hash, ...data },
        update: data,
      });
      return { hash: s.hash };
    });

    api.head("/api/files/:hash", P, async (req, reply) =>
      reply.code(fs.existsSync(file(req)) ? 200 : 404).send(),
    );
    api.get("/api/files/:hash", P, async (req, reply) =>
      fs.existsSync(file(req))
        ? reply
            .type("application/epub+zip")
            .header("Content-Disposition", "attachment")
            .send(fs.createReadStream(file(req)))
        : reply.code(404).send(),
    );
    api.put("/api/files/:hash", P, async (req, reply) => {
      if (
        !Buffer.isBuffer(req.body) ||
        req.body.slice(0, 4).toString("latin1") !== "PK\u0003\u0004"
      )
        return fail(reply, 400, "epub_expected");

      if (crypto.createHash("sha1").update(req.body).digest("hex") !== req.params.hash)
        return fail(reply, 400, "corrupt");
      const dir = path.dirname(file(req));
      if (dirSize(dir) + req.body.length > quotaMB * 1048576)
        return fail(reply, 413, "quota", {}, { n: quotaMB });
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(file(req), req.body);
      return { ok: true };
    });
  });

  const purge = async () => {
    try {
      const n = S.now();
      const stale = await db.user.findMany({
        where: { emailVerified: false, createdAt: { lt: new Date(Date.now() - 48 * 3600e3) } },
      });
      for (const u of stale) await wipeUser(u.id);
      await db.session.deleteMany({ where: { expiresAt: { lt: n } } });

      await db.share.deleteMany({ where: { expiresAt: { lt: n } } });
      const keep = new Set(
        (await db.share.findMany({ select: { id: true } })).flatMap((x) => [
          `${x.id}.epub`,
          `${x.id}.cover`,
        ]),
      );
      for (const f of fs.existsSync(path.join(dataDir, "shares"))
        ? fs.readdirSync(path.join(dataDir, "shares"))
        : [])
        if (!keep.has(f)) fs.rmSync(path.join(dataDir, "shares", f), { force: true });
      await db.emailToken.deleteMany({
        where: { OR: [{ expiresAt: { lt: n } }, { usedAt: { not: null } }] },
      });
    } catch (e) {
      console.error("[purge]", e.message);
    }
  };
  setTimeout(purge, 5000).unref();
  setInterval(purge, 3600e3).unref();

  const DL = /^Novelia[\w.-]*\.(exe|zip|deb|dmg|AppImage|apk)$/;
  const legacyName = (f) => f.replace(/^Novelia/, "Folio");

  const sumFile = path.join(dataDir, "sha256.json"),
    sums = new Map();
  try {
    for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(sumFile, "utf8"))))
      sums.set(k, Promise.resolve(v));
  } catch (e) {}
  const keepSums = async () => {
    const o = {};
    for (const [k, p] of sums) {
      const v = await p;
      if (v) o[k] = v;
    }
    try {
      fs.writeFileSync(sumFile + ".tmp", JSON.stringify(o));
      fs.renameSync(sumFile + ".tmp", sumFile);
    } catch (e) {}
  };
  const sha = (f, st) => {
    const k = `${f}:${st.mtimeMs}:${st.size}`;
    if (!sums.has(k))
      sums.set(
        k,
        new Promise((ok, ko) => {
          const h = crypto.createHash("sha256");
          fs.createReadStream(path.join(downloadsDir, f))
            .on("data", (d) => h.update(d))
            .on("end", () => ok(h.digest("hex")))
            .on("error", ko);
        })
          .then((v) => {
            keepSums();
            return v;
          })
          .catch(() => {
            sums.delete(k);
            return "";
          }),
      );
    return sums.get(k);
  };
  const releases = () => {
    if (!downloadsDir || !fs.existsSync(downloadsDir)) return [];
    const list = fs
      .readdirSync(downloadsDir)
      .filter((f) => DL.test(f))
      .map((f) => {
        const st = fs.statSync(path.join(downloadsDir, f));
        return {
          name: f,
          file: f,
          size: st.size,
          date: st.mtimeMs / 1000,
          sha256: () => sha(f, st),
        };
      })
      .sort((a, b) => b.date - a.date);
    return [...list, ...list.map((r) => ({ ...r, name: legacyName(r.name), legacy: true }))];
  };

  const publicRelease = ({ sha256: _, file: __, ...r }) => r;
  app.get("/presence/:tok", async (req, reply) => {
    const p = presence.get(req.params.tok);
    if (!p) return fail(reply, 404, "no_cover");
    return reply.type(p.type).header("Cache-Control", "public, max-age=3600").send(p.img);
  });
  app.get("/api/releases", async (req) =>
    req.query.lite
      ? releases().map(publicRelease)
      : Promise.all(
          releases().map(async (r) => ({ ...publicRelease(r), sha256: await r.sha256() })),
        ),
  );

  setTimeout(async () => {
    for (const r of releases()) if (!r.legacy) await r.sha256();
  }, 2000).unref?.();
  app.get("/dl/:file", async (req, reply) => {
    const r = releases().find((x) => x.name === String(req.params.file));
    if (!r) return reply.code(404).send({ error: t(L(req), "bad_request") });
    const f = r.file;
    const st = fs.statSync(path.join(downloadsDir, f));
    return reply
      .type(
        f.endsWith(".deb")
          ? "application/vnd.debian.binary-package"
          : f.endsWith(".apk")
            ? "application/vnd.android.package-archive"
            : "application/octet-stream",
      )
      .header("Content-Disposition", `attachment; filename="${f}"`)
      .header("Content-Length", st.size)
      .header("Cache-Control", "public, max-age=3600")
      .send(fs.createReadStream(path.join(downloadsDir, f)));
  });

  if (publicDir && fs.existsSync(publicDir)) {
    app.register(require("@fastify/static"), {
      root: publicDir,
      redirect: true,
      setHeaders: (res, p) => {
        if (/\.(js|html|json|css)$/.test(p)) res.setHeader("Cache-Control", "no-cache");
        if (/[\\/]app[\\/].*\.html$/.test(p)) res.setHeader("X-Robots-Tag", "noindex");
      },
    });

    const site = (publicUrl || "").replace(/\/$/, "");
    const SEO = {
      "/": {
        file: "index.html",
        fr: [
          "Novelia — liseuse EPUB gratuite, synchronisée sur tous vos appareils",
          "Novelia, la liseuse EPUB gratuite et sans publicité : lisez vos livres sur Windows, macOS, Linux, Android et iPhone, avec progression, surlignages, post-it et lecture à voix haute synchronisés. Libre et auto-hébergeable.",
        ],
        en: [
          "Novelia — free EPUB reader that syncs across all your devices",
          "Novelia is a free, ad-free EPUB reader: read your books on Windows, macOS, Linux, Android and iPhone, with progress, highlights, sticky notes and read-aloud kept in sync. Open source and self-hostable.",
        ],
      },
      "/download": {
        file: "download.html",
        fr: [
          "Télécharger Novelia — liseuse EPUB pour Windows, macOS, Linux et téléphone",
          "Téléchargez Novelia, la liseuse EPUB gratuite : installeur Windows, macOS (Apple Silicon et Intel), paquet .deb pour Linux, APK Android avec widget étagère, ou appli web sur Android et iPhone.",
        ],
        en: [
          "Download Novelia — EPUB reader for Windows, macOS, Linux and phones",
          "Download Novelia, the free EPUB reader: Windows installer, macOS (Apple Silicon and Intel), .deb package for Linux, Android APK with a shelf widget, or web app on Android and iPhone.",
        ],
      },
      "/conditions": {
        file: "legal.html",
        doc: "Terms",
        fr: [
          "Conditions d’utilisation — Novelia",
          "Conditions d’utilisation de Novelia, la liseuse EPUB gratuite : compte, livres, partage, disponibilité.",
        ],
        en: [
          "Terms of use — Novelia",
          "Terms of use of Novelia, the free EPUB reader: account, books, sharing, availability.",
        ],
      },
      "/confidentialite": {
        file: "legal.html",
        doc: "Priv",
        fr: [
          "Charte de confidentialité — Novelia",
          "Quelles données Novelia garde, pourquoi, combien de temps, et comment exercer vos droits (RGPD).",
        ],
        en: [
          "Privacy policy — Novelia",
          "What data Novelia keeps, why, for how long, and how to exercise your rights (GDPR).",
        ],
      },
      "/cookies": {
        file: "legal.html",
        doc: "Cookies",
        fr: [
          "Cookies et stockage local — Novelia",
          "Novelia ne dépose aucun cookie publicitaire ni de mesure d’audience : ce qui est enregistré sur votre appareil, ce qui est nécessaire et ce qui demande votre accord.",
        ],
        en: [
          "Cookies and local storage — Novelia",
          "Novelia sets no advertising or analytics cookies: what is stored on your device, what is needed and what asks for your consent.",
        ],
      },
      "/accessibilite": {
        file: "legal.html",
        doc: "A11y",
        fr: [
          "Accessibilité — Novelia",
          "Déclaration d’accessibilité de Novelia : ce qui est en place, ce qui manque, et comment signaler un problème.",
        ],
        en: [
          "Accessibility — Novelia",
          "Novelia accessibility statement: what is in place, what is missing, and how to report a problem.",
        ],
      },
      "/mentions-legales": {
        file: "legal.html",
        doc: "Notice",
        fr: ["Mentions légales — Novelia", "Éditrice, hébergement et contact du service Novelia."],
        en: [
          "Legal notice — Novelia",
          "Publisher, hosting and contact details of the Novelia service.",
        ],
      },
    };
    const esc = (x) =>
      String(x).replace(
        /[&<>"]/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
      );
    const html = {};
    const read = (f) => {
      const st = fs.statSync(path.join(publicDir, f));
      if (html[f]?.t !== st.mtimeMs)
        html[f] = { t: st.mtimeMs, s: fs.readFileSync(path.join(publicDir, f), "utf8") };
      return html[f].s;
    };

    const siteHost = (() => {
      try {
        return new URL(site).hostname;
      } catch (e) {
        return "";
      }
    })();
    const otherPublicHost = (h) =>
      !!siteHost &&
      /[a-z]/i.test(h) &&
      h.includes(".") &&
      h !== siteHost &&
      !/^(localhost|[\d.]+|\[.*\])$/.test(h);

    let txAt = 0,
      TX = null;
    const texts = () => {
      const f = path.join(publicDir, "site-i18n.js"),
        t = fs.statSync(f).mtimeMs;
      if (t !== txAt) {
        const w = {};
        require("node:vm").runInNewContext(fs.readFileSync(f, "utf8"), { window: w });
        TX = w.SITE_TX;
        txAt = t;
      }
      return TX;
    };
    function translate(page, lang) {
      const tx = texts(),
        tr = (k) => tx[lang]?.[k] ?? tx.fr?.[k];
      return page
        .replace(
          /<(\w+)(\s(?:[^>]*?\s)?data-(t|th)="(\w+)"[^>]*)>([\s\S]*?)<\/\1\s*>/g,
          (m, tag, attrs, kind, k, inner) =>
            tr(k) == null ? m : `<${tag}${attrs}>${kind === "th" ? tr(k) : esc(tr(k))}</${tag}>`,
        )
        .replace(
          /(<img\s[^>]*?data-shot="([\w-]+)"[^>]*?)src="[^"]*"/g,
          (_, a, shot) => `${a}src="img/${lang}-${shot}.webp"`,
        )
        .replace(/(<img\s[^>]*?data-alt="(\w+)"[^>]*?)alt="[^"]*"/g, (m, a, k) =>
          tr(k) == null ? m : `${a}alt="${esc(tr(k))}"`,
        );
    }
    function seoPage(route) {
      return (req, reply) => {
        if (otherPublicHost(req.hostname))
          return reply.redirect(site + req.url.replace(/^\/index\.html/, "/"), 301);
        const q = (req.query || {}).lang,
          lang = q === "en" ? "en" : "fr",
          [title, desc] = SEO[route][lang];
        const url = (l) => site + route + (l ? "?lang=" + l : "");
        const shot = site + "/img/" + (lang === "en" ? "en" : "fr") + "-library.webp";
        const ld =
          route === "/"
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "WebSite",
                  name: "Novelia",
                  alternateName: ["Novelia liseuse EPUB", "Novelia EPUB reader"],
                  url: site + "/",
                },
                {
                  "@context": "https://schema.org",
                  "@type": "SoftwareApplication",
                  name: "Novelia",
                  alternateName: lang === "en" ? "Novelia EPUB reader" : "Novelia liseuse EPUB",
                  description: desc,
                  applicationCategory: "ReferenceApplication",
                  operatingSystem: "Windows, macOS, Linux, Android, iOS",
                  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
                  url: url(q && lang),
                  downloadUrl: site + "/download",
                  screenshot: shot,
                  inLanguage: ["fr", "en"],
                },

                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: Object.keys(texts()[lang])
                    .filter((k) => /^faqQ\d+$/.test(k))
                    .map((k) => ({
                      "@type": "Question",
                      name: texts()[lang][k],
                      acceptedAnswer: {
                        "@type": "Answer",
                        text: texts()[lang][k.replace("Q", "A")],
                      },
                    })),
                },
              ]
            : [];
        const head = [
          `<link rel="canonical" href="${esc(q ? url(lang) : url(""))}">`,
          `<link rel="alternate" hreflang="fr" href="${esc(url("fr"))}">`,
          `<link rel="alternate" hreflang="en" href="${esc(url("en"))}">`,
          `<link rel="alternate" hreflang="x-default" href="${esc(url(""))}">`,
          `<meta property="og:type" content="website"><meta property="og:site_name" content="Novelia"><meta property="og:url" content="${esc(q ? url(lang) : url(""))}">`,
          `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${esc(shot)}">`,
          `<meta property="og:locale" content="${lang === "en" ? "en_GB" : "fr_FR"}"><meta name="twitter:card" content="summary_large_image">`,
          ...ld.map(
            (o) =>
              `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`,
          ),
        ].join("\n");
        let page = read(SEO[route].file)
          .replace(/<html lang="[a-z]+"/, `<html lang="${lang}"`)
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
            `<meta name="description" content="${esc(desc)}">`,
          )
          .replace(/<meta\s+property="og:[^>]*>/g, "")
          .replace("</head>", head + "\n</head>");
        if (SEO[route].doc) page = page.replace(/lgDoc/g, "lg" + SEO[route].doc);
        page = translate(page, lang);
        return reply
          .type("text/html; charset=utf-8")
          .header("Cache-Control", "no-cache")
          .send(page);
      };
    }
    app.get("/", seoPage("/"));
    app.get("/index.html", (req, reply) =>
      reply.redirect(
        "/" + (req.query?.lang ? "?lang=" + encodeURIComponent(req.query.lang) : ""),
        301,
      ),
    );
    app.get("/download", seoPage("/download"));
    app.get("/conditions", seoPage("/conditions"));
    app.get("/confidentialite", seoPage("/confidentialite"));
    app.get("/cookies", seoPage("/cookies"));
    app.get("/accessibilite", seoPage("/accessibilite"));
    app.get("/mentions-legales", seoPage("/mentions-legales"));
    app.get("/sitemap.xml", (_req, reply) => {
      const mod = (f) =>
        new Date(fs.statSync(path.join(publicDir, f)).mtimeMs).toISOString().slice(0, 10);
      const urls = Object.entries(SEO).flatMap(([r, o]) =>
        ["fr", "en"].map(
          (l) =>
            `<url><loc>${esc(site + r + "?lang=" + l)}</loc><lastmod>${mod(o.file)}</lastmod>` +
            ["fr", "en"]
              .map(
                (x) =>
                  `<xhtml:link rel="alternate" hreflang="${x}" href="${esc(site + r + "?lang=" + x)}"/>`,
              )
              .join("") +
            `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(site + r)}"/></url>`,
        ),
      );
      return reply
        .type("application/xml")
        .send(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join("")}</urlset>`,
        );
    });
    app.get("/robots.txt", (_req, reply) =>
      reply
        .type("text/plain")
        .send(
          `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /dl/\n\nSitemap: ${site}/sitemap.xml\n`,
        ),
    );

    const mobileUrl = appUrl;
    app.get("/app/qr.svg", async (req, reply) => {
      const svg = await QRCode.toString(mobileUrl(req), {
        type: "svg",
        margin: 1,
        errorCorrectionLevel: "M",
        color: { dark: "#1d1d22", light: "#ffffff" },
      });
      return reply.type("image/svg+xml").header("Cache-Control", "public, max-age=3600").send(svg);
    });
    app.get("/app/mobile.json", async (req) => ({ url: mobileUrl(req) }));

    const mfPath = path.join(publicDir, "app", "manifest.json");
    app.get("/app/manifest.json", async (req, reply) => {
      const m = JSON.parse(fs.readFileSync(mfPath, "utf8"));
      const c = String((req.query || {}).c || "");
      if (/^[0-9a-f]{6}$/i.test(c)) m.theme_color = m.background_color = "#" + c.toLowerCase();
      return reply
        .type("application/manifest+json")
        .header("Cache-Control", "no-cache")
        .send(JSON.stringify(m));
    });
  }
  return app;
}
module.exports = { emailKey, build, cleanPostits };
