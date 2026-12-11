const net = require("node:net");
const path = require("node:path");
const crypto = require("node:crypto");

const frame = (op, data) => {
  const b = Buffer.from(JSON.stringify(data)),
    h = Buffer.alloc(8);
  h.writeInt32LE(op, 0);
  h.writeInt32LE(b.length, 4);
  return Buffer.concat([h, b]);
};

function sockets() {
  if (process.platform === "win32")
    return [...Array(10).keys()].map((i) => `\\\\?\\pipe\\discord-ipc-${i}`);
  const dir = process.env.XDG_RUNTIME_DIR || process.env.TMPDIR || "/tmp";
  return ["", "app/com.discordapp.Discord", "snap.discord"].flatMap((d) =>
    [...Array(10).keys()].map((i) => path.join(dir, d, `discord-ipc-${i}`)),
  );
}

function activity(p) {
  const s = (v) => (typeof v === "string" ? v.trim().slice(0, 128) : ""),
    two = (v) => (v.length > 1 ? v : v + "\u2800"),
    title = two(s(p.title) || "Novelia"),
    state = [s(p.author), s(p.page)].filter(Boolean).join(" · ").slice(0, 128),
    cover = typeof p.cover === "string" && /^https:\/\/\S{1,240}$/.test(p.cover) ? p.cover : "";
  return {
    type: 0,
    details: title,
    ...(state && { state: two(state) }),
    ...(Number.isFinite(p.start) && { timestamps: { start: Math.round(p.start) } }),
    ...(cover && { assets: { large_image: cover, large_text: title } }),
  };
}

function Discord(id, paths = sockets) {
  let sock = null,
    ready = false,
    busy = false,
    retryAt = 0,
    want = null,
    timer = null;
  const flush = () => {
    timer = null;
    if (ready)
      sock.write(
        frame(1, {
          cmd: "SET_ACTIVITY",
          args: { pid: process.pid, activity: want },
          nonce: crypto.randomUUID(),
        }),
      );
    else if (want) connect();
  };
  const later = (ms) => (timer ||= setTimeout(flush, ms));
  const open = (file) =>
    new Promise((ok) => {
      const s = net.connect(file);
      s.once("connect", () => ok(s));
      s.once("error", () => ok(null));
    });
  async function connect() {
    if (busy || sock || Date.now() < retryAt) return;
    busy = true;
    let s = null;
    for (const f of paths()) if ((s = await open(f))) break;
    busy = false;
    if (!s) return void (retryAt = Date.now() + 30e3);
    sock = s;
    let buf = Buffer.alloc(0);
    s.on("error", () => {});
    s.on("close", () => {
      sock = null;
      ready = false;
      retryAt = Date.now() + 30e3;
    });
    s.on("data", (d) => {
      buf = Buffer.concat([buf, d]);
      while (buf.length >= 8 && buf.length >= 8 + buf.readInt32LE(4)) {
        const op = buf.readInt32LE(0),
          end = 8 + buf.readInt32LE(4),
          body = buf.subarray(8, end);
        buf = buf.subarray(end);
        if (op === 3) s.write(frame(4, JSON.parse(body)));
        else if (op === 2) s.destroy();
        else if (op === 1 && !ready && JSON.parse(body).evt === "READY") {
          ready = true;
          later(0);
        }
      }
    });
    s.write(frame(0, { v: 1, client_id: id }));
  }
  return {
    on: !!id,
    set(p) {
      if (!id) return;
      want = p ? activity(p) : null;
      later(ready ? 4000 : 0);
    },
  };
}
module.exports = { Discord };
