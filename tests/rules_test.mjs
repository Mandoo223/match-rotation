// Database rules test: who may turn on notifications and send crash reports.
// Runs against the Firebase emulator (needs Java), not the live database:
//   mkdir /tmp/fb && cd /tmp/fb && npm i firebase-tools @firebase/rules-unit-testing firebase
//   cp <repo>/tests/rules_test.mjs . && echo '{"database":{"rules":"<repo>/database.rules.json"}}' > firebase.json
//   npx firebase emulators:exec --only database --project demo-koralog "node rules_test.mjs <repo>/database.rules.json"
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { ref, set, get, update, remove } from "firebase/database";
import fs from "fs";
const env = await initializeTestEnvironment({
  projectId: "demo-koralog",
  database: { host: "127.0.0.1", port: 9000, rules: fs.readFileSync(process.argv[2], "utf8") },
});
const anon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: "anonymous" } }).database();
const v1 = anon("viewer1"), v2 = anon("viewer2");
const owner = env.authenticatedContext("owner1", { email: "someone@x.com", email_verified: true }).database();
const org = env.authenticatedContext("org1", { email: "org@x.com", email_verified: true }).database();
const admin = env.authenticatedContext("adm", { email: "mandodoak12@gmail.com", email_verified: true }).database();
const fakeAdmin = env.authenticatedContext("fadm", { email: "mandodoak12@gmail.com", email_verified: false }).database();
const noauth = env.unauthenticatedContext().database();
const sub = (u, e = "https://fcm.googleapis.com/fcm/send/abc") => Object.assign({ endpoint: e, keys: { p256dh: "x", auth: "y" }, t: 1 }, u ? { u } : {});
async function seed() {
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.database();
    await set(ref(db), null);
    await set(ref(db, "m/matches/M1"), { setup: { name: "Match", owner: "owner1" }, subs: { s1: sub("viewer1"), old: sub(null, "https://old") } });
    await set(ref(db, "m/matches/OPEN"), { setup: { name: "Open", owner: "owner1", open: true }, subs: { s1: sub("viewer1") } });
    await set(ref(db, "m/orgs/org1"), { name: "Org" });
    await set(ref(db, "m/subs"), { L1: sub("viewer1"), L0: sub(null, "https://legacy") });
    await set(ref(db, "m/errc/100/viewer1"), "a");
  });
}
let fail = 0;
async function t(name, expect, fn) {
  await seed();
  try { await (expect ? assertSucceeds(fn()) : assertFails(fn())); console.log("PASS", name); }
  catch (e) { fail++; console.log("FAIL", name, e.message.split("\n")[0]); }
}
const S = (db, p) => ref(db, "m/matches/M1/subs" + (p ? "/" + p : ""));
// --- notifications: visitors
await t("visitor can turn on notifications for their own phone", true, () => set(S(v2, "s2"), sub("viewer2")));
await t("visitor can't sign up a sub in someone else's name", false, () => set(S(v2, "s2"), sub("viewer1")));
await t("visitor can't add a sub with no owner tag", false, () => set(S(v2, "s2"), sub(null)));
await t("visitor can't delete another phone's sub", false, () => remove(S(v2, "s1")));
await t("visitor can't overwrite another phone's sub", false, () => set(S(v2, "s1"), sub("viewer2", "https://evil")));
await t("visitor can't delete an older untagged sub", false, () => remove(S(v2, "old")));
await t("visitor can't take over an older untagged sub", false, () => set(S(v2, "old"), sub("viewer2", "https://old")));
await t("visitor can't wipe all subs of a match", false, () => remove(S(v2)));
await t("phone can refresh its own sub", true, () => set(S(v1, "s1"), Object.assign(sub("viewer1"), { t: 2 })));
await t("phone can remove its own sub", true, () => remove(S(v1, "s1")));
await t("phone can't hand its sub to another tag", false, () => set(S(v1, "s1"), sub("viewer2")));
await t("signed-out can't add a sub", false, () => set(S(noauth, "s9"), sub("x")));
// --- notifications: organisers still manage them
await t("match owner can delete a sub", true, () => remove(S(owner, "s1")));
await t("match owner can clear all subs", true, () => remove(S(owner)));
await t("organiser can clear all subs", true, () => remove(S(org)));
await t("admin can clear all subs (90-day cleanup)", true, () => remove(S(admin)));
await t("organiser can turn on notifications", true, () => set(S(org, "s5"), sub("org1")));
await t("worker/anyone can still read subs to send pushes", true, () => get(S(noauth)));
// --- old single-match subs (m/subs)
await t("visitor can't wipe all old-match subs", false, () => remove(ref(v2, "m/subs")));
await t("visitor can't delete another phone's old-match sub", false, () => remove(ref(v2, "m/subs/L1")));
await t("visitor can add their own old-match sub", true, () => set(ref(v2, "m/subs/L2"), sub("viewer2")));
await t("phone can remove its own old-match sub", true, () => remove(ref(v1, "m/subs/L1")));
// --- crash counter
const C = (db, k) => ref(db, "m/errc/101/" + k);
await t("visitor's phone can report a crash once", true, () => set(C(v2, "viewer2"), "a"));
await t("visitor can't report under another phone's sign-in", false, () => set(C(v2, "viewer9"), "a"));
await t("visitor can't pretend to be an organiser", false, () => set(C(v2, "viewer2"), "o"));
await t("same phone can't report twice for one version", false, () => set(ref(v1, "m/errc/100/viewer1"), "a"));
await t("visitor can't delete crash reports", false, () => remove(ref(v2, "m/errc/100/viewer1")));
await t("old app format (random key, true) is refused", false, () => set(C(v2, "1734567890123456"), true));
await t("organiser's phone reports as organiser", true, () => set(C(org, "org1"), "o"));
await t("admin's phone reports as organiser", true, () => set(C(admin, "adm"), "o"));
await t("unverified admin email can't report as organiser", false, () => set(C(fakeAdmin, "fadm"), "o"));
await t("anyone can read the counter (auto-rollback)", true, () => get(ref(noauth, "m/errc/100")));
await t("detailed error reports still work for visitors", true, () => set(ref(v2, "m/errs/123"), { msg: "x is undefined", where: "app.js:1" }));
// --- nothing else changed
await t("owner can still run the match clock", true, () => set(ref(owner, "m/matches/M1/clock"), { base: 0, t0: 1, run: true }));
await t("visitor still can't run the clock", false, () => set(ref(v2, "m/matches/M1/clock"), { base: 0 }));
await t("open match: visitors may still change it (by design)", true, () => remove(ref(v2, "m/matches/OPEN/subs/s1")));
// --- change log and match alarms can't be faked from outside
const A = (db, m = "M1") => ref(db, "m/aud/" + m + "/a1"), entry = { w: "Clock paused", by: "X" };
await t("visitor can't add a fake change-log entry", false, () => set(A(v2), entry));
await t("organiser's change is logged", true, () => set(A(org), entry));
await t("match owner's change is logged", true, () => set(A(owner), entry));
await t("open match: visitor's change is logged", true, () => set(A(v2, "OPEN"), entry));
await t("visitor can't show a fake match alarm", false, () => set(ref(v2, "m/health/M1"), { at: 1, issues: ["x"] }));
await t("everyone can still read match alarms", true, () => get(ref(noauth, "m/health/M1")));
await env.cleanup();
console.log(fail ? fail + " FAILED" : "ALL PASSED");
process.exit(fail ? 1 : 0);
