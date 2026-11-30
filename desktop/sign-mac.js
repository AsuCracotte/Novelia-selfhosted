const { execFileSync } = require("node:child_process");
const path = require("node:path");
const os = require("node:os");

exports.default = async function (ctx) {
  if (ctx.electronPlatformName !== "darwin") return;
  const app = path.join(ctx.appOutDir, `${ctx.packager.appInfo.productFilename}.app`);
  const bin = process.env.RCODESIGN || path.join(os.homedir(), ".local/bin/rcodesign");
  execFileSync(bin, ["sign", app], { stdio: "inherit" });
};
