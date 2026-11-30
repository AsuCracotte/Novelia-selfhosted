const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { build } = require("../src/app");

test("installeurs : liste immédiate sans empreinte (?lite=1) ; empreinte gardée sur disque d'un démarrage à l'autre", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rel-")),
    dl = path.join(dir, "dl"),
    data = path.join(dir, "data");
  fs.mkdirSync(dl);
  fs.mkdirSync(data);
  const body = Buffer.from("installeur de test");
  fs.writeFileSync(path.join(dl, "Novelia-9.9.9-linux.deb"), body);
  const want = crypto.createHash("sha256").update(body).digest("hex");
  const app1 = build({}, { dataDir: data, downloadsDir: dl, publicDir: "" });
  const lite = (await app1.inject("/api/releases?lite=1")).json();
  assert.equal(lite[0].name, "Novelia-9.9.9-linux.deb");
  assert.equal(lite[0].sha256, undefined);
  assert.deepEqual(
    lite.map((r) => [r.name, !!r.legacy]),
    [
      ["Novelia-9.9.9-linux.deb", false],
      ["Folio-9.9.9-linux.deb", true],
    ],
  );
  const legacy = await app1.inject("/dl/Folio-9.9.9-linux.deb");
  assert.equal(legacy.statusCode, 200);
  assert.equal(legacy.body, body.toString());
  assert.equal((await app1.inject("/api/releases")).json()[0].sha256, want);
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(
    JSON.parse(fs.readFileSync(path.join(data, "sha256.json"), "utf8"))[
      Object.keys(JSON.parse(fs.readFileSync(path.join(data, "sha256.json"), "utf8")))[0]
    ],
    want,
  );
  await app1.close();

  const app2 = build({}, { dataDir: data, downloadsDir: dl, publicDir: "" });
  const real = fs.createReadStream;
  fs.createReadStream = () => {
    throw new Error("relu");
  };
  try {
    assert.equal((await app2.inject("/api/releases")).json()[0].sha256, want);
  } finally {
    fs.createReadStream = real;
  }
  await app2.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test("APK Android : servi avec le type Android pour que le téléphone propose de l'installer", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "apk-"));
  fs.writeFileSync(path.join(dir, "Novelia-1.0.0-android.apk"), "apk");
  const app = build({}, { dataDir: dir, downloadsDir: dir, publicDir: "" });
  const r = await app.inject("/dl/Novelia-1.0.0-android.apk");
  assert.equal(r.statusCode, 200);
  assert.equal(r.headers["content-type"], "application/vnd.android.package-archive");
  await app.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
