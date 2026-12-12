// KoraLog push sender — Cloudflare Worker with a cron trigger (every minute).
// For every running match it works out when the next substitution is and,
// about one minute before it, sends a web push to every phone that turned
// notifications on for that match. Works with the app closed (and on Apple Watch).
//
// Secrets (wrangler secret put …):
//   VAPID_PRIVATE_D  – private key "d" (base64url)
//   VAPID_PUBLIC     – public key (base64url, same as VPUB in js/app.js)
//   VAPID_SUBJECT    – "mailto:you@example.com"

const FB = "https://match-rotation-default-rtdb.firebaseio.com/m";
const PUB = "BPsjJo702JkWwnwVyl34NMKEHdouhP7TFXR0UsEQWY11z4943rSnNJ2EwRippeVw-47pjKJWKDGZfrho0e-b6lc"; // public key, same as VPUB in the app


export default {
  async scheduled(_ev, env, ctx) {
    ctx.waitUntil(run(env));
  },
  // GET /test?m=<matchId> sends a test push to that match's phones
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/test" && u.searchParams.get("m")) {
      const n = await notifyMatch(env, u.searchParams.get("m"), {
        title: "KoraLog test ✓",
        body: "Notifications work, even with the app closed.",
      });
      return new Response("sent to " + n + " phone(s)\n");
    }
    if (u.pathname === "/run") return new Response(JSON.stringify(await run(env)) + "\n");
    return new Response("KoraLog push worker\n");
  },
};

async function getJ(path) {
  const r = await fetch(FB + path, { cf: { cacheTtl: 0 } });
  return r.ok ? r.json() : null;
}

async function run(env) {
  const list = (await getJ("/list.json")) || {};
  const now = Date.now(), out = [];
  for (const [id, L] of Object.entries(list)) {
    if (!L || !L.run || L.arch) continue;
    const el = ((L.base || 0) + now - (L.t0 || now)) / 1000, mt = (L.mt || 5400);
    if (el < 0 || el > mt + 120) continue;
    const setup = await getJ("/matches/" + id + "/setup.json");
    if (!setup) continue;
    const PS = (+setup.iv || 10) * 60;
    const k = Math.floor(el / PS) + 1, left = k * PS - el;
    // cron runs once a minute: fire when 60–120 s are left, so each sub is announced once
    if (k * PS >= mt || left < 60 || left >= 120) continue;
    const plan = (await getJ("/matches/" + id + "/plan.json")) || setup.plan || {};
    const lines = [];
    for (const t of ["w", "b"]) {
      const s = subs(plan[t], k);
      if (s.length) lines.push((t === "w" ? "⚪ " : "⚫ ") + s.join(" · "));
    }
    if (!lines.length) continue;
    const n = await notifyMatch(env, id, {
      title: "⏱ Sub in 1 min · " + (k * PS) / 60 + "'",
      body: lines.join("\n"),
      id: id + "-" + k,
    });
    out.push({ id, k, n });
  }
  return out;
}

// who goes off and on between period k-1 and k for one team
function subs(d, k) {
  if (!d) return [];
  const pos = Object.keys(d).filter((p) => Array.isArray(d[p]));
  const was = {}, now = {};
  pos.forEach((p) => { if (d[p][k - 1]) was[d[p][k - 1]] = p; if (d[p][k]) now[d[p][k]] = p; });
  const outs = Object.keys(was).filter((n) => !(n in now));
  const r = [];
  Object.keys(now).filter((n) => !(n in was)).forEach((n) => {
    let j = outs.findIndex((o) => was[o] === now[n]);
    if (j < 0) j = 0;
    const o = outs.splice(j, 1)[0];
    r.push((o || "?") + " → " + n + (/^\d|^On$/.test(now[n]) ? "" : " (" + now[n] + ")"));
  });
  return r;
}

async function notifyMatch(env, id, msg) {
  const subsObj = (await getJ("/matches/" + id + "/subs.json")) || {};
  let n = 0;
  await Promise.all(
    Object.values(subsObj).map(async (s) => {
      if (!s || !s.endpoint || !s.keys) return;
      try {
        const r = await sendPush(env, s, JSON.stringify(msg));
        if (r.ok) n++;
      } catch (e) {}
    }),
  );
  return n;
}

/* ---------------- Web Push: VAPID (RFC 8292) + aes128gcm (RFC 8291) ---------------- */
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(s + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const cat = (...a) => {
  const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of a) { o.set(x, i); i += x.length; }
  return o;
};

async function vapidAuth(env, endpoint) {
  const pub = unb64u(env.VAPID_PUBLIC || PUB);
  const key = await crypto.subtle.importKey(
    "jwk",
    { kty: "EC", crv: "P-256", d: env.VAPID_PRIVATE_D, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const aud = new URL(endpoint).origin;
  const h = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const p = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUBJECT || "mailto:koralog@example.com" })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(h + "." + p));
  return "vapid t=" + h + "." + p + "." + b64u(sig) + ", k=" + (env.VAPID_PUBLIC || PUB);
}

async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}

export async function encryptPayload(sub, text) {
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(enc.encode(text), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // record size 4096
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

async function sendPush(env, sub, text) {
  const body = await encryptPayload(sub, text);
  return fetch(sub.endpoint, {
    method: "POST",
    headers: {
      Authorization: await vapidAuth(env, sub.endpoint),
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: "120",
      Urgency: "high",
    },
    body,
  });
}
