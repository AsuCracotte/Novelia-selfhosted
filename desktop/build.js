// Builds the Windows, macOS and Linux apps, from Linux.
//   npm ci
//   NOVELIA_URL=https://novelia.example.org node build.js all     (or: win | mac | linux)
// The installers land in dist/. Copy them to server/downloads/ to offer them on /download.
// The apps open the reader of the server given in NOVELIA_URL.
// Windows: the NSIS uninstaller is extracted from the installer, so no 32-bit Wine is needed.
// macOS: the app is signed ad hoc by sign-mac.js (needs rcodesign, see that file).
const path = require("node:path");
const fs = require("node:fs");

process.env.TMPDIR = process.env.TMPDIR || path.join(__dirname, ".tmp"); // /tmp is often too small
fs.mkdirSync(process.env.TMPDIR, { recursive: true });

const which = process.argv[2] || "all";
const url = process.env.NOVELIA_URL;
if (!url || !/^https?:\/\//.test(url)) {
  console.error(
    "Set NOVELIA_URL to your server, e.g. NOVELIA_URL=https://novelia.example.org node build.js all",
  );
  process.exit(1);
}
fs.writeFileSync(path.join(__dirname, "config.json"), JSON.stringify({ url }) + "\n");
const { build, Platform } = require("electron-builder");

async function main() {
  if (which === "win" || which === "all") {
    const mv = require("app-builder-lib/out/util/macosVersion");
    const orig = mv.isMacOsCatalina;
    mv.isMacOsCatalina = () => true;
    try {
      await build({ targets: Platform.WINDOWS.createTarget() });
    } finally {
      mv.isMacOsCatalina = orig;
    }
  }
  if (which === "mac" || which === "all") {
    await build({ targets: Platform.MAC.createTarget() });
  }
  if (which === "linux" || which === "all") {
    await build({ targets: Platform.LINUX.createTarget() });
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
