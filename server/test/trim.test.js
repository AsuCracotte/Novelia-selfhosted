const test = require("node:test");
const assert = require("node:assert");
const { trimWav } = require("../src/trim");

function wav(samples, rate = 1000) {
  const h = Buffer.alloc(44),
    d = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => d.writeInt16LE(s, i * 2));
  h.write("RIFF", 0, "ascii");
  h.writeUInt32LE(36 + d.length, 4);
  h.write("WAVEfmt ", 8, "ascii");
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36, "ascii");
  h.writeUInt32LE(d.length, 40);
  return Buffer.concat([h, d]);
}

test("les silences de tête et de queue sont retirés, le son est intact", () => {
  const src = [...Array(300).fill(0), ...Array(100).fill(8000), ...Array(500).fill(3)];
  const out = trimWav(wav(src));
  const n = out.readUInt32LE(40) / 2;
  assert.equal(n, 20 + 100 + 150);
  assert.equal(out.readUInt32LE(4), 36 + n * 2);
  assert.equal(out.readInt16LE(44 + 20 * 2), 8000);
});

test("formats inconnus et silence complet : rendus tels quels", () => {
  const mp3 = Buffer.from("ID3\u0003 not a wav at all, padding padding padding padding");
  assert.equal(trimWav(mp3), mp3);
  const quiet = wav(Array(100).fill(0));
  assert.equal(trimWav(quiet), quiet);
});
