const zlib = require("node:zlib");

async function* zip(entries) {
  const d = new Date(),
    time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    dir = [];
  let at = 0;
  for await (const { name, data } of entries) {
    const n = Buffer.from(name),
      h = Buffer.alloc(26);
    h.writeUInt16LE(20, 0);
    h.writeUInt16LE(0x800, 2);
    h.writeUInt16LE(time, 6);
    h.writeUInt16LE(date, 8);
    h.writeUInt32LE(zlib.crc32(data), 10);
    h.writeUInt32LE(data.length, 14);
    h.writeUInt32LE(data.length, 18);
    h.writeUInt16LE(n.length, 22);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0);
    c.writeUInt16LE(20, 4);
    h.copy(c, 6);
    c.writeUInt32LE(at, 42);
    dir.push(c, n);
    yield Buffer.concat([Buffer.from("PK\u0003\u0004"), h, n]);
    yield data;
    at += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(dir),
    end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(dir.length / 2, 8);
  end.writeUInt16LE(dir.length / 2, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(at, 16);
  yield cd;
  yield end;
}
module.exports = { zip };
