const crypto = require("node:crypto");

const ALGS = [-7, -257, -8];
const unb64 = (s) => Buffer.from(typeof s === "string" ? s : "", "base64url");
const sha = (b) => crypto.createHash("sha256").update(b).digest();

function clientData(b64) {
  try {
    const c = JSON.parse(unb64(b64).toString("utf8"));
    return c && typeof c.challenge === "string" ? c : null;
  } catch {
    return null;
  }
}

function authData(b, rpId) {
  if (b.length < 37 || !b.subarray(0, 32).equals(sha(rpId))) return null;
  const flags = b[32];
  if (!(flags & 0x01) || !(flags & 0x04)) return null;
  return { flags, counter: b.readUInt32BE(33) };
}

function checkClient(c, type, challenge, okOrigin) {
  return !!c && c.type === type && c.challenge === challenge && okOrigin(c.origin);
}

function verifyRegistration(r, { challenge, rpId, okOrigin }) {
  if (!r || typeof r.id !== "string" || r.id.length < 16 || r.id.length > 1400) return null;
  if (!checkClient(clientData(r.clientDataJSON), "webauthn.create", challenge, okOrigin))
    return null;
  const b = unb64(r.authenticatorData);
  const ad = authData(b, rpId);
  if (!ad || !(ad.flags & 0x40) || b.length < 55) return null;
  const idLen = b.readUInt16BE(53);
  if (!b.subarray(55, 55 + idLen).equals(unb64(r.id))) return null;
  if (!ALGS.includes(r.alg)) return null;
  let key;
  try {
    key = crypto.createPublicKey({ key: unb64(r.publicKey), format: "der", type: "spki" });
  } catch {
    return null;
  }
  return {
    credId: r.id,
    publicKey: key.export({ format: "der", type: "spki" }),
    alg: r.alg,
    counter: ad.counter,
  };
}

function verifyAssertion(r, cred, { challenge, rpId, okOrigin }) {
  if (!r || !checkClient(clientData(r.clientDataJSON), "webauthn.get", challenge, okOrigin))
    return null;
  const b = unb64(r.authenticatorData);
  const ad = authData(b, rpId);
  if (!ad) return null;
  const signed = Buffer.concat([b, sha(unb64(r.clientDataJSON))]);
  let ok = false;
  try {
    const key = crypto.createPublicKey({
      key: Buffer.from(cred.publicKey),
      format: "der",
      type: "spki",
    });
    ok = crypto.verify(cred.alg === -8 ? null : "sha256", signed, key, unb64(r.signature));
  } catch {
    ok = false;
  }
  if (!ok) return null;
  if (ad.counter && ad.counter <= cred.counter) return null;
  return { counter: ad.counter };
}

module.exports = { clientData, verifyRegistration, verifyAssertion };
