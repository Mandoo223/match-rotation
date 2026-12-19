// KoraLog push sender — Cloudflare Worker with a cron trigger (every minute).
// For every running match it works out when the next substitution is and,
// about one minute before it, sends a web push to every phone that turned
// notifications on for that match. Works with the app closed (and on Apple Watch).
//
// Secrets (wrangler secret put …):
//   VAPID_PRIVATE_D  – private key "d" (base64url)
//   VAPID_PUBLIC     – public key (base64url, same as VPUB in js/app.js)
//   VAPID_SUBJECT    – "mailto:you@example.com"
//   FB_SECRET        – Firebase Realtime Database secret: lets this worker write
//                      matches for the app after checking who is asking (see /api/write)

const FB = "https://match-rotation-default-rtdb.firebaseio.com/m";
const PUB = "BGstPtaJRKihdbFVJMY-3E9CixSXsnhu3CmdwtCy3UETW8lfOhOxQCe8tKEmgCT4cgdZ0C4TpiaZNGutkZuKW6g"; // public key, same as VPUB in the app


export default {
  async scheduled(_ev, env, ctx) {
    ctx.waitUntil(Promise.all([run(env), health(env).catch(() => {}), orgAlerts(env).catch(() => {})]));
  },
  // notifications only come from the schedule; the only public endpoint is the checked write API
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/api/write") return writeApi(req, env);
    return new Response("KoraLog push worker\n");
  },
};

async function getJ(path) {
  const r = await fetch(FB + path, { cf: { cacheTtl: 0 } });
  return r.ok ? r.json() : null;
}

// the list is only a summary and can be left behind; the match's own clock is the truth
async function realClock(id, L) {
  if (!L || L.arch || !(L.run || L.pt)) return L;
  const c = await getJ("/matches/" + id + "/clock.json");
  return c ? Object.assign({}, L, { run: !!c.run, base: c.base || 0, t0: c.t0 || 0 }) : L;
}

async function run(env) {
  const list = (await getJ("/list.json")) || {};
  const now = Date.now(), out = [];
  for (const [id, L0] of Object.entries(list)) {
    const L = await realClock(id, L0);
    if (!L || L.arch) continue;
    const mt = (L.mt || 5400), half = mt / 2;
    // ---- half time: whistle at 45', then "start the 2nd half" 10 min later
    {
      let H = null; // moment the first half ended (ms)
      if (L.run && (L.base || 0) / 1000 < half) H = (L.t0 || now) + (half * 1000 - (L.base || 0));
      else if (!L.run && L.pt && Math.abs((L.base || 0) / 1000 - half) < 90) H = L.pt;
      if (H) {
        const a = (now - H) / 1000;
        if (a >= 0 && a < 60 && L.run)
          out.push({ id, ht: await notifyMatch(env, id, { title: "🟨 Half time · 45'", body: "Break: 10 minutes. We'll remind you to start the 2nd half.", id: id + "-ht" }) });
        else if (a >= 600 && a < 660 && !L.run)
          out.push({ id, ht2: await notifyMatch(env, id, { title: "📣 Start the 2nd half!", body: "10 minutes of break are over. Open KoraLog and press Start.", id: id + "-ht2" }) });
      }
    }
    if (!L.run) continue;
    const el = ((L.base || 0) + now - (L.t0 || now)) / 1000;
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


/* ======================================================================
   Write API: every change to a match goes through here.
   The phone sends its sign-in token + the changes; the worker checks who it
   is and whether they may control that match, refuses old versions of the
   rotation, keeps the full history of every rotation version, then writes.
   ====================================================================== */
const ORIGINS = ["https://mandoo223.github.io"];
const API_KEY = "AIzaSyCMIxGN-hUd3CpuM-uv9ZJyjRMD8uYculA";
const ADMIN = "mandodoak12@gmail.com";
function cors(req) {
  const o = req.headers.get("origin") || "";
  return {
    "access-control-allow-origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    vary: "origin",
  };
}
function jres(req, code, obj) {
  return new Response(JSON.stringify(obj), { status: code, headers: { "content-type": "application/json", ...cors(req) } });
}
async function sget(env, path) {
  const r = await fetch(FB + path + ".json?auth=" + encodeURIComponent(env.FB_SECRET), { cf: { cacheTtl: 0 } });
  return r.ok ? r.json() : null;
}
async function sput(env, path, method, v) {
  const r = await fetch(FB + path + ".json?auth=" + encodeURIComponent(env.FB_SECRET), {
    method, body: method === "DELETE" ? undefined : JSON.stringify(v),
  });
  return r.ok;
}
async function whoIs(tok) {
  if (!tok) return null;
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ idToken: tok }),
  });
  if (!r.ok) return null;
  const j = await r.json(), x = j.users && j.users[0];
  return x ? { uid: x.localId, email: (x.email || "").toLowerCase(), ver: !!x.emailVerified } : null;
}
// at most 40 changes per 10 seconds from one account (a real organiser never gets near it)
const HITS = new Map();
function tooMany(uid) {
  const now = Date.now(), a = (HITS.get(uid) || []).filter((t) => now - t < 10000);
  a.push(now);
  HITS.set(uid, a);
  if (HITS.size > 5000) HITS.clear();
  return a.length > 40;
}
// paths a phone may change inside a match
// paths a phone may change inside a match: any normal key path (who may change
// the match at all is checked above; owner/open have their own extra checks)
const OKP = /^[\w-]+(\/[\w-]+)*$|^$/;
async function writeApi(req, env) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return jres(req, 405, { err: "POST only" });
  if (!env.FB_SECRET) return jres(req, 503, { err: "not set up" });
  let b;
  try { b = await req.json(); } catch (e) { return jres(req, 400, { err: "bad json" }); }
  const mid = String(b.mid || ""), ops = Array.isArray(b.ops) ? b.ops.slice(0, 20) : [];
  if (!/^[\w-]{3,40}$/.test(mid) || !ops.length) return jres(req, 400, { err: "bad request" });
  const me = await whoIs(b.tok);
  if (!me) return jres(req, 401, { err: "sign-in expired" });
  if (tooMany(me.uid)) return jres(req, 429, { err: "too many changes, wait a few seconds" });
  const admin = me.email === ADMIN && me.ver;
  const [owner, open, name, rev, pin, ed, org] = await Promise.all([
    sget(env, "/matches/" + mid + "/setup/owner"), sget(env, "/matches/" + mid + "/setup/open"),
    sget(env, "/matches/" + mid + "/setup/name"), sget(env, "/matches/" + mid + "/rev"),
    sget(env, "/pins/" + mid), sget(env, "/eds/" + mid + "/" + me.uid), sget(env, "/orgs/" + me.uid),
  ]);
  const exists = name != null, isOrg = !!org;
  const creating = !exists && ops.length === 1 && ops[0].p === "" && ops[0].m === "PUT";
  const may = admin || isOrg || (owner && owner === me.uid) || open === true ||
    (pin && ed === pin) || (exists && !owner && !pin && isOrg);
  if (!may) return jres(req, 403, { err: "no control" });
  for (const o of ops) {
    const p = String(o.p == null ? "" : o.p), m = o.m || "PUT";
    if (p === "@list" || p.indexOf("@list/") === 0) { if (!/^@list(\/[\w-]+)?$/.test(p)) return jres(req, 400, { err: "path " + p }); continue; }
    if (!["PUT", "PATCH", "DELETE"].includes(m) || !OKP.test(p)) return jres(req, 400, { err: "path " + p });
    if (p === "" && m !== "PATCH" && !creating && !admin) return jres(req, 403, { err: "whole match" });
    if (m === "DELETE" && p === "") return jres(req, 403, { err: "delete match" });
    if (m === "PATCH" && o.v && typeof o.v === "object") {
      for (const k of Object.keys(o.v)) if (!OKP.test(k)) return jres(req, 400, { err: "path " + k });
    }
    if ((p === "setup/open" || p === "setup/owner") && !(admin || (owner && owner === me.uid) || (p === "setup/owner" && !owner))) return jres(req, 403, { err: "owner only" });
    if (m === "PATCH" && o.v && typeof o.v === "object" && ("setup/open" in o.v || "setup/owner" in o.v) && !(admin || (owner && owner === me.uid))) return jres(req, 403, { err: "owner only" });
    if (creating) o.v = Object.assign({}, o.v, { setup: Object.assign({}, o.v && o.v.setup, { owner: me.uid }) });
  }
  // the rotation is versioned: a save must carry exactly the next number
  for (const o of ops) {
    const v = o.v || {};
    const nr = o.p === "rev" ? v : o.p === "" && o.m === "PATCH" ? v.rev : null;
    if (nr != null && !creating && +nr !== (+rev || 0) + 1) return jres(req, 409, { err: "newer version on the server", rev: +rev || 0 });
  }
  for (const o of ops) {
    const p = String(o.p == null ? "" : o.p);
    const path = p.indexOf("@list") === 0 ? "/list/" + mid + p.slice(5) : "/matches/" + mid + (p ? "/" + p : "");
    const ok = await sput(env, path, o.m || "PUT", o.v);
    if (!ok) return jres(req, 502, { err: "write failed" });
    // full history: every rotation version is kept
    const v = o.v || {};
    const plan = p === "setup/plan" ? v : p === "" ? (o.m === "PATCH" ? v["setup/plan"] : v.setup && v.setup.plan) : null;
    if (plan && p.indexOf("@list") !== 0) {
      const nr = p === "" && o.m === "PATCH" ? v.rev : p === "" ? 1 : (+rev || 0);
      await sput(env, "/hx/" + mid + "/" + String(nr || Date.now()).padStart(6, "0"), "PUT", {
        at: { ".sv": "timestamp" }, by: me.email ? me.email.split("@")[0] : "guest", plan,
        players: p === "" ? (o.m === "PATCH" ? v["setup/players"] || null : (v.setup && v.setup.players) || null) : null,
      });
    }
  }
  return jres(req, 200, { ok: true });
}


/* ======================================================================
   Health check (every minute): for each running match make sure nobody is
   in two places at once, the clock makes sense and every on-time player
   still gets his 70 minutes. Problems are written to /m/health/<id>; the
   organiser's phone shows them in a red bar.
   ====================================================================== */
let ANON = null;
async function anonTok() {
  if (ANON && ANON.exp > Date.now()) return ANON.t;
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API_KEY, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ returnSecureToken: true }),
  });
  const j = await r.json();
  ANON = { t: j.idToken, exp: Date.now() + 50 * 60 * 1000 };
  return ANON.t;
}
function checkMatch(setup, L, now) {
  const out = [];
  const PS = (+setup.iv || 10) * 60, mt = L.mt || 5400, np = Math.round(mt / PS);
  const el = ((L.base || 0) + now - (L.t0 || now)) / 1000;
  if (el > mt + 1800) out.push("Clock still running " + Math.round((el - mt) / 60) + " min after full time");
  for (const t of ["w", "b"]) {
    const d = setup.plan && setup.plan[t], pl = (setup.players && setup.players[t]) || [];
    if (!d) continue;
    const pos = Object.keys(d).filter((q) => Array.isArray(d[q]) && q !== "all");
    const mins = {};
    for (let k = 0; k < np; k++) {
      const seen = {};
      for (const q of pos) {
        const n = d[q][k];
        if (!n) continue;
        if (seen[n]) out.push((t === "w" ? "White" : "Black") + ": " + n + " in two places at " + k * PS / 60 + "'");
        seen[n] = 1;
        mins[n] = (mins[n] || 0) + PS / 60;
      }
    }
    for (const p of pl) {
      if (p.from != null || p.ret != null || p.off != null || p.sb || p.mp) continue;
      if ((mins[p.n] || 0) < 70 && np * PS / 60 >= 80) out.push((t === "w" ? "White" : "Black") + ": " + p.n + " only plays " + (mins[p.n] || 0) + " min");
    }
  }
  return out.slice(0, 10);
}
async function health(env) {
  const list = (await getJ("/list.json")) || {};
  const now = Date.now();
  for (const [id, L0] of Object.entries(list)) {
    const L = await realClock(id, L0);
    if (!L || !L.run || L.arch) {
      if (L0 && L0.run && !(L && L.run) && (await getJ("/health/" + id + ".json"))) {
        const tok = await anonTok();
        await fetch(FB + "/health/" + id + ".json?auth=" + tok, { method: "DELETE" });
      }
      continue;
    }
    const setup = await getJ("/matches/" + id + "/setup.json");
    if (!setup) continue;
    const issues = checkMatch(setup, L, now);
    const prev = await getJ("/health/" + id + ".json");
    if (!issues.length && !prev) continue;
    const tok = await anonTok();
    await fetch(FB + "/health/" + id + ".json?auth=" + tok, {
      method: issues.length ? "PUT" : "DELETE",
      body: issues.length ? JSON.stringify({ at: now, issues }) : undefined,
    });
  }
}


/* ======================================================================
   Owner alerts (every minute): when someone asks to become an organiser,
   send a push to the owner's phones (the ones the owner turned on in the
   Organisers screen, saved under /m/asubs). /m/orgnote remembers who was
   already announced so each request is announced once. Someone who asks
   again is announced again only after 6 hours, and the owner gets at most
   one alert every 5 minutes (several new requests go into one alert).
   ====================================================================== */
const ALERT_GAP = 5 * 60 * 1000, ASK_AGAIN = 6 * 3600 * 1000;
// pure: which requests to announce now, and which remembered ones are handled
export function pickNew(R, O, N, now) {
  R = R || {}; O = O || {}; N = N || {};
  const pend = Object.keys(R).filter((u) => R[u] && typeof R[u] === "object" && !O[u]);
  const fresh = pend.filter((u) => {
    const s = N[u];
    if (!s || typeof s !== "object") return true;
    return s.at !== R[u].at && now - (+s.t || 0) >= ASK_AGAIN;
  });
  const drop = Object.keys(N).filter((u) => u !== "_last" && !pend.includes(u));
  const wait = !!fresh.length && now - (+N._last || 0) < ALERT_GAP;
  return { fresh: wait ? [] : fresh, drop };
}
const cut = (s, n) => { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
export function alertMsg(R, fresh, now) {
  const who = (u) => cut(R[u].name || R[u].email || "Someone", 40);
  if (fresh.length === 1) {
    const x = R[fresh[0]];
    return {
      title: "🛡 New organiser request",
      body: who(fresh[0]) + " asked to create matches" + (x.name && x.email ? "\n" + cut(x.email, 80) : "") + "\nOpen KoraLog to approve or refuse.",
      id: "orgreq-" + now, url: "./?org=1",
    };
  }
  const names = fresh.slice(0, 3).map(who).join(", ") + (fresh.length > 3 ? " and " + (fresh.length - 3) + " more" : "");
  return { title: "🛡 " + fresh.length + " new organiser requests", body: names + "\nOpen KoraLog to approve or refuse.", id: "orgreq-" + now, url: "./?org=1" };
}
export async function orgAlerts(env, now = Date.now()) {
  if (!env.FB_SECRET || !env.VAPID_PRIVATE_D) return null;
  const [R, N] = await Promise.all([sget(env, "/orgreq"), sget(env, "/orgnote")]);
  if (!R && !N) return null;
  const O = R ? await sget(env, "/orgs") : null;
  const { fresh, drop } = pickNew(R, O, N, now);
  const patch = {};
  for (const u of drop) patch[u] = null;
  let sent = 0;
  if (fresh.length) {
    const S = (await sget(env, "/asubs")) || {};
    const text = JSON.stringify(alertMsg(R, fresh, now));
    await Promise.all(Object.entries(S).map(async ([k, s]) => {
      if (!s || !s.endpoint || !s.keys) return;
      try {
        const r = await sendPush(env, s, text);
        if (r.ok) sent++;
        else if (r.status === 404 || r.status === 410) await sput(env, "/asubs/" + k, "DELETE"); // phone unsubscribed
      } catch (e) {}
    }));
    // only remember what actually reached a phone, so nothing is lost while alerts are off
    if (sent) {
      for (const u of fresh) patch[u] = { at: R[u].at == null ? null : R[u].at, t: now };
      patch._last = now;
    }
  }
  if (Object.keys(patch).length) await sput(env, "/orgnote", "PATCH", patch);
  return { fresh, drop, sent };
}

