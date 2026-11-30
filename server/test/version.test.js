const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"),
  path = require("node:path");

test("web app version is the same everywhere", () => {
  const dir = path.join(__dirname, "../public/app");
  const v = JSON.parse(fs.readFileSync(path.join(dir, "version.json"), "utf8")).version;
  const app = fs.readFileSync(path.join(dir, "app.js"), "utf8");
  assert.strictEqual(app.match(/const APPV = "([^"]+)"/)[1], v);
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  for (const m of html.matchAll(/src="\w+\.js\?v=([\d.]+)"/g)) assert.strictEqual(m[1], v);
});
