const fs = require("node:fs");
const path = require("node:path");

const README = `Novelia : copie de vos données / copy of your data

donnees.json   compte, sessions, réglages, livres, notes, collections, étagère, statistiques, partages
               account, sessions, settings, books, notes, collections, shelf, statistics, shares
livres/        vos fichiers EPUB / your EPUB files
couvertures/   couvertures choisies / covers you chose
etagere/       photos et modèles 3D de l'étagère / shelf photos and 3D models
manuscrits/    vos textes / your writing

Les empreintes de mots de passe et les secrets de connexion ne sont pas inclus, par sécurité.
Password hashes and login secrets are left out for security.
`;

const ext = (b) =>
  b[0] === 0x89
    ? "png"
    : b[0] === 0xff
      ? "jpg"
      : b.subarray(0, 4).toString("latin1") === "glTF"
        ? "glb"
        : "webp";
const date = (s) => (s ? new Date(s * 1000).toISOString() : null);
const live = (j) => JSON.parse(j || "[]").filter((x) => !x.deleted);
const safe = (s) =>
  s
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80)
    .replace(/^\.+|[. ]+$/g, "");

async function* exportFiles(db, dataDir, id) {
  const read = (...p) => fs.promises.readFile(path.join(dataDir, ...p)).catch(() => null);
  const list = (...p) => fs.promises.readdir(path.join(dataDir, ...p)).catch(() => []);
  const u = await db.user.findUnique({
    where: { id },
    include: {
      books: true,
      sessions: true,
      shares: true,
      passkeys: true,
      totpApps: true,
      recovery: true,
    },
  });
  if (!u) return;
  const books = u.books.filter((b) => !b.removed);
  const label = new Map(
    books.map((b) => [
      b.hash,
      `${safe(b.nameTitle || b.title) || "livre"} (${b.hash.slice(0, 8)})`,
    ]),
  );
  yield { name: "LISEZMOI.txt", data: Buffer.from(README) };
  yield {
    name: "donnees.json",
    data: Buffer.from(
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          account: {
            email: u.email,
            name: u.name,
            language: u.lang,
            createdAt: u.createdAt,
            emailVerified: u.emailVerified,
            passwordChangedAt: date(u.pwChanged),
            twoFactor: u.mfaEnabled,
            recoveryCodesLeft: u.recovery.filter((r) => !r.usedAt).length,
            statisticsRefused: u.noStats,
          },
          authenticatorApps: u.totpApps.map((a) => ({
            name: a.name,
            createdAt: date(a.createdAt),
            lastUsed: date(a.lastUsed),
          })),
          passkeys: u.passkeys.map((k) => ({
            name: k.name,
            createdAt: date(k.createdAt),
            lastUsed: date(k.lastUsed),
            publicKey: Buffer.from(k.publicKey).toString("base64"),
          })),
          sessions: u.sessions.map((s) => ({
            device: s.device,
            ip: s.ip,
            createdAt: date(s.createdAt),
            lastSeen: date(s.lastSeen),
            expiresAt: date(s.expiresAt),
          })),
          settings: JSON.parse(u.settings || "{}"),
          books: books.map((b) => ({
            id: b.hash,
            title: b.nameTitle || b.title,
            originalTitle: b.title,
            author: b.author,
            position: b.cfi,
            progress: b.progress,
            readAt: date(b.posUpdated),
            favourite: b.fav,
            review: { stars: b.reviewStars, text: b.reviewText },
            bookmarks: live(b.bookmarks),
            highlights: live(b.highlights),
            postits: live(b.postits),
          })),
          collections: live(u.collections),
          shelf: live(u.shelf),
          statistics: JSON.parse(u.stats || "{}"),
          shares: u.shares.map((s) => ({
            title: s.title,
            author: s.author,
            notes: s.notes ? JSON.parse(s.notes) : null,
            createdAt: date(s.createdAt),
            expiresAt: date(s.expiresAt),
          })),
        },
        null,
        2,
      ),
    ),
  };
  const photo = await read("avatars", id);
  if (photo) yield { name: `photo.${ext(photo)}`, data: photo };
  for (const b of books) {
    const epub = await read("files", id, `${b.hash}.epub`);
    if (epub) yield { name: `livres/${label.get(b.hash)}.epub`, data: epub };
    const cover = await read("covers", id, b.hash);
    if (cover) yield { name: `couvertures/${label.get(b.hash)}.${ext(cover)}`, data: cover };
  }
  for (const f of await list("spines", id)) {
    const b = await read("spines", id, f);
    if (b) yield { name: `etagere/${f.replace(/\.glb$/, "")}.${ext(b)}`, data: b };
  }
  for (const { id: d } of await db.draft.findMany({ where: { userId: id }, select: { id: true } })) {
    const r = await db.draft.findUnique({ where: { userId_id: { userId: id, id: d } } });
    const m = r && JSON.parse(r.data);
    if (m && !m.deleted)
      yield {
        name: `manuscrits/${safe(m.title) || "manuscrit"} (${d}).json`,
        data: Buffer.from(
          JSON.stringify({ ...m, chapters: m.chapters.filter((c) => !c.deleted) }, null, 2),
        ),
      };
  }
}
module.exports = { exportFiles };
