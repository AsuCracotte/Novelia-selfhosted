const get = (url) =>
  fetch(url, {
    headers: { "User-Agent": "Novelia" },
    signal: AbortSignal.timeout(8e3),
  });

function lemma(html) {
  const li = html.match(/<ol[^>]*>\s*<li[^>]*>([\s\S]*?)<\/li>/)?.[1] || "",
    m =
      li.match(/^\s*<i[^>]*>[^<]*\bd(?:e|u verbe|’)\s*<\/i>\s*<a [^>]*href="\.\/([^"#?:]+)/) ||
      li.match(/form-of-definition-link[\s\S]*?href="\.\/([^"#?:]+)/);
  return m && decodeURIComponent(m[1]);
}

async function page(word, ui) {
  const url = `https://${ui}.wiktionary.org/api/rest_v1/page/html/${encodeURIComponent(word)}`;
  let r = await get(url);
  if (r.status === 429) {
    await new Promise((ok) => setTimeout(ok, 1500));
    r = await get(url);
  }
  if (r.ok) return r.text();
  if (r.status !== 404) throw new Error("wiktionary " + r.status);
  return null;
}

async function define(q, ui) {
  const bare = q.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  if (!bare || bare.split(" ").length > 3) return null;
  const low = bare.toLowerCase();
  for (const word of new Set([bare, low, low.replace(/^\p{L}{1,2}[’']/u, "")])) {
    const html = await page(word, ui);
    if (!html) continue;
    const base = lemma(html),
      full = base && (await page(base, ui).catch(() => null));
    return full ? { word: base, html: full } : { word, html };
  }
  return null;
}

async function translate(q, ui, from) {
  if (Buffer.byteLength(q) > 500) return null;
  const to = from !== ui ? ui : ui === "fr" ? "en" : "fr";
  const r = await get(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${from || "Autodetect"}%7C${to}`,
  );
  const j = r.ok && (await r.json());
  if (!j || j.quotaFinished || +j.responseStatus !== 200) return null;
  return { to, text: String(j.responseData?.translatedText || "") };
}

async function lookup(q, ui, from) {
  const [def, tr] = await Promise.allSettled([define(q, ui), translate(q, ui, from)]);
  return { def: def.value || null, tr: tr.value || null };
}
module.exports = { lookup };
