const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { GoogleTts } = require("../src/gtts");

test("voix Chirp 3 HD listées, phrase dite puis servie depuis le cache", async () => {
  const calls = [];
  global.fetch = async (url, o = {}) => {
    calls.push(url);
    if (url.includes("/voices")) {
      const lc = new URL(url).searchParams.get("languageCode");
      return {
        ok: true,
        json: async () => ({
          voices: [
            { name: `${lc}-Chirp3-HD-Aoede`, languageCodes: [lc], ssmlGender: "FEMALE" },
            { name: `${lc}-Neural2-A`, languageCodes: [lc], ssmlGender: "FEMALE" },
            { name: `${lc}-Chirp3-HD-Charon`, languageCodes: [lc], ssmlGender: "MALE" },
          ],
        }),
      };
    }
    const b = JSON.parse(o.body);
    assert.equal(b.voice.languageCode, "fr-FR");
    return {
      ok: true,
      json: async () => ({ audioContent: Buffer.from("ID3audio").toString("base64") }),
    };
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gtts-"));
  const g = GoogleTts("clé", dir);
  const v = await g.voices();
  assert.deepEqual(
    v.filter((x) => x.lang === "fr").map((x) => [x.name, x.g]),
    [
      ["Aoede", "f"],
      ["Charon", "m"],
    ],
  );
  assert.ok(await g.has("g:fr-FR-Chirp3-HD-Aoede"));
  assert.ok(!(await g.has("g:fr-FR-Neural2-A")) && !(await g.has("siwis")));
  const a = await g.say("g:fr-FR-Chirp3-HD-Aoede", "Bonjour.");
  const b = await g.say("g:fr-FR-Chirp3-HD-Aoede", "Bonjour.");
  assert.equal(a.data.toString(), "ID3audio");
  assert.ok(!a.cached && b.cached);
  assert.equal(calls.filter((u) => u.includes("synthesize")).length, 1);
  assert.deepEqual(await GoogleTts("", dir).voices(), []);
  fs.rmSync(dir, { recursive: true, force: true });
});

const { AzureTts } = require("../src/azuretts");
test("voix Azure : liste filtrée, SSML échappé, cache ; sans clé ou région valide : rien", async () => {
  const calls = [];
  global.fetch = async (url, o = {}) => {
    calls.push([url, o]);
    if (url.endsWith("/voices/list"))
      return {
        ok: true,
        json: async () => [
          {
            ShortName: "fr-FR-DeniseNeural",
            DisplayName: "Denise",
            Gender: "Female",
            Locale: "fr-FR",
            VoiceType: "Neural",
          },
          {
            ShortName: "fr-FR-RemyMultilingualNeural",
            DisplayName: "Remy Multilingual",
            Gender: "Male",
            Locale: "fr-FR",
            VoiceType: "Neural",
          },
          {
            ShortName: "de-DE-KatjaNeural",
            DisplayName: "Katja",
            Gender: "Female",
            Locale: "de-DE",
            VoiceType: "Neural",
          },
          {
            ShortName: "fr-FR-Vivienne:DragonHDLatestNeural",
            DisplayName: "Vivienne",
            Gender: "Female",
            Locale: "fr-FR",
            VoiceType: "Neural",
          },
        ],
      };
    assert.equal(o.headers["X-Microsoft-OutputFormat"], "riff-24khz-16bit-mono-pcm");
    assert.match(
      o.body,
      /<voice name="fr-FR-DeniseNeural">(<mstts:silence [^>]+\/>)+Tom &amp; Jerry &lt;3<\/voice>/,
    );
    assert.match(o.body, /Sentenceboundary-exact/);
    return {
      ok: true,
      arrayBuffer: async () =>
        new Uint8Array(
          Buffer.from("RIFF-not-a-real-wav, but long enough to be audio data ".repeat(3)),
        ).buffer,
    };
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atts-"));
  const a = AzureTts("clé", "westeurope", dir);
  assert.deepEqual(
    (await a.voices()).map((v) => [v.id, v.name, v.g]),
    [
      ["a:fr-FR-DeniseNeural", "Denise", "f"],
      ["a:fr-FR-RemyMultilingualNeural", "Remy Multilingual", "m"],
    ],
  );
  assert.ok(calls[0][0].startsWith("https://westeurope.tts.speech.microsoft.com/"));
  assert.ok((await a.has("a:fr-FR-DeniseNeural")) && !(await a.has("g:fr-FR-DeniseNeural")));
  const x = await a.say("a:fr-FR-DeniseNeural", "Tom & Jerry <3"),
    y = await a.say("a:fr-FR-DeniseNeural", "Tom & Jerry <3");
  assert.ok(!x.cached && y.cached);
  assert.equal(calls.filter(([u]) => u.endsWith("/v1")).length, 1);
  assert.deepEqual(await AzureTts("clé", "evil.example/", dir).voices(), []);
  assert.deepEqual(await AzureTts("", "westeurope", dir).voices(), []);
  fs.rmSync(dir, { recursive: true, force: true });
});
