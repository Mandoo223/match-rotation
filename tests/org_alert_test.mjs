// Owner alerts (push/worker.js orgAlerts): a test access request must reach the
// owner's phone once, as a real encrypted web push, with nothing sent anywhere.
// Firebase and the push service are faked in memory; the test plays the phone
// and decrypts what the worker sends.
// Run: node tests/org_alert_test.mjs
import { orgAlerts, pickNew, alertMsg } from "../push/worker.js";

let failed = 0;
const check = (name, ok, info = "") => {
  console.log((ok ? "PASS " : "FAIL ") + name + (ok ? "" : " " + info));
  if (!ok) failed++;
};
const b64u = (b) => Buffer.from(b).toString("base64url");

// ---- a fake phone: its own push keys, so the test can read the alert
const phone = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
const phonePub = new Uint8Array(await crypto.subtle.exportKey("raw", phone.publicKey));
const auth = crypto.getRandomValues(new Uint8Array(16));
const SUB = { endpoint: "https://push.test/owner-phone", keys: { p256dh: b64u(phonePub), auth: b64u(auth) } };

async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}
async function decrypt(body) {
  const b = new Uint8Array(body), salt = b.slice(0, 16), kl = b[20], asPub = b.slice(21, 21 + kl), ct = b.slice(21 + kl);
  const asKey = await crypto.subtle.importKey("raw", asPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: asKey }, phone.privateKey, 256));
  const enc = new TextEncoder();
  const ikm = await hkdf(auth, shared, new Uint8Array([...enc.encode("WebPush: info\0"), ...phonePub, ...asPub]), 32);
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["decrypt"]);
  const pt = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, key, ct));
  return JSON.parse(new TextDecoder().decode(pt.slice(0, pt.lastIndexOf(2))));
}

// ---- fake Firebase (secret access) + fake push service
const DB = { orgreq: {}, orgs: {}, orgnote: null, asubs: { s1: SUB } };
const pushes = [], outside = [];
let pushStatus = 201;
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url), m = o.method || "GET";
  if (u.host === "match-rotation-default-rtdb.firebaseio.com") {
    if (u.searchParams.get("auth") !== "test-secret") return new Response("null", { status: 401 });
    const parts = u.pathname.replace(/^\/m\//, "").replace(/\.json$/, "").split("/");
    let node = DB;
    for (let i = 0; i < parts.length - 1; i++) node = node[parts[i]] = node[parts[i]] || {};
    const last = parts[parts.length - 1];
    if (m === "GET") return Response.json(node[last] ?? null);
    if (m === "DELETE") { delete node[last]; return Response.json(null); }
    if (m === "PATCH") {
      node[last] = node[last] || {};
      for (const [k, v] of Object.entries(JSON.parse(o.body))) v === null ? delete node[last][k] : (node[last][k] = v);
      return Response.json(null);
    }
    node[last] = JSON.parse(o.body);
    return Response.json(null);
  }
  if (u.host === "push.test") {
    pushes.push({ headers: o.headers, body: o.body });
    return new Response("", { status: pushStatus });
  }
  outside.push(url);
  return new Response("blocked", { status: 599 });
};

// a throwaway VAPID key, only for this test
const vk = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
const vj = await crypto.subtle.exportKey("jwk", vk.privateKey);
const vpub = new Uint8Array(await crypto.subtle.exportKey("raw", vk.publicKey));
const env = { FB_SECRET: "test-secret", VAPID_PRIVATE_D: vj.d, VAPID_PUBLIC: b64u(vpub), VAPID_SUBJECT: "mailto:test@example.invalid" };

let t = Date.UTC(2026, 11, 18, 14, 0);
const MIN = 60000;

// 1. nothing waiting: nothing sent
await orgAlerts(env, t);
check("no requests, no alert", pushes.length === 0);

// 2. a test request arrives -> exactly one alert to the owner
DB.orgreq.testUid1 = { email: "test.organiser@example.invalid", name: "Test Organiser", device: "Test phone", at: t - 5000 };
let r = await orgAlerts(env, t);
check("new request sends one alert", pushes.length === 1 && r.sent === 1, JSON.stringify(r));
const h = pushes[0].headers;
check("push is VAPID-signed and encrypted", /^vapid t=.+, k=/.test(h.Authorization) && h["Content-Encoding"] === "aes128gcm");
const msg = await decrypt(pushes[0].body);
check("phone can read it: title", msg.title === "🛡 New organiser request", msg.title);
check("phone can read it: who asked", msg.body.includes("Test Organiser asked to create matches") && msg.body.includes("test.organiser@example.invalid"), msg.body);
check("tap opens the Organisers screen", msg.url === "./?org=1");
check("request remembered as announced", DB.orgnote && DB.orgnote.testUid1 && DB.orgnote.testUid1.t === t);

// 3. next minutes: not announced again
await orgAlerts(env, (t += MIN));
await orgAlerts(env, (t += MIN));
check("same request is not announced twice", pushes.length === 1);

// 4. "Ask again" soon after: no new alert (no spamming the owner)
DB.orgreq.testUid1.at = t;
await orgAlerts(env, (t += MIN));
check("asking again within 6 h: no new alert", pushes.length === 1);

// 5. two more people within the 5-minute gap -> one combined alert after the gap
t += 10 * MIN;
DB.orgreq.testUid2 = { email: "b@example.invalid", at: t };
await orgAlerts(env, t);
check("second request alerted", pushes.length === 2);
DB.orgreq.testUid3 = { email: "c@example.invalid", at: t + 1000 };
DB.orgreq.testUid4 = { email: "d@example.invalid", name: "Dee", at: t + 2000 };
await orgAlerts(env, (t += MIN));
check("at most one alert per 5 minutes", pushes.length === 2);
await orgAlerts(env, (t += 5 * MIN));
const m3 = await decrypt(pushes[2].body);
check("waiting requests come in one alert", pushes.length === 3 && m3.title === "🛡 2 new organiser requests" && m3.body.includes("Dee"), m3.title + " | " + m3.body);

// 6. owner approves or refuses -> forgotten; already-approved people never alert
DB.orgs.testUid2 = { email: "b@example.invalid" };
delete DB.orgreq.testUid3;
await orgAlerts(env, (t += MIN));
check("handled requests are forgotten", !DB.orgnote.testUid2 && !DB.orgnote.testUid3 && !!DB.orgnote.testUid1);
DB.orgreq.testUid2.at = t; // approved organiser saving their name PATCHes orgreq
await orgAlerts(env, (t += 10 * MIN));
check("approved organiser editing their name: no alert", pushes.length === 3);

// 7. no phone turned on yet -> nothing marked, so it alerts once the owner turns it on
DB.orgreq = { testUid5: { email: "e@example.invalid", at: t } };
DB.asubs = {};
await orgAlerts(env, (t += MIN));
check("no owner phone: request kept for later", !DB.orgnote.testUid5);
DB.asubs = { s1: SUB };
await orgAlerts(env, (t += MIN));
check("owner turns alerts on: request announced", pushes.length === 4 && !!DB.orgnote.testUid5);

// 8. phone gone (410) -> its subscription is removed
DB.orgreq.testUid6 = { email: "f@example.invalid", at: t };
pushStatus = 410;
await orgAlerts(env, (t += 10 * MIN));
check("expired phone subscription removed", !DB.asubs.s1);
pushStatus = 201;

// 9. not set up (no secret): does nothing at all
const before = pushes.length;
check("no FB_SECRET: off", (await orgAlerts({}, t)) === null && pushes.length === before);

// pure parts
check("pickNew ignores junk entries", pickNew({ a: "x", b: null }, {}, {}, t).fresh.length === 0);
const long = alertMsg({ u: { name: "x".repeat(200) } }, ["u"], t);
check("long names are cut", long.body.length < 120);

check("nothing sent outside the fakes", outside.length === 0, outside.join(" "));
console.log(failed ? failed + " FAILED" : "all passed");
process.exit(failed ? 1 : 0);
