"""Sign-in on a weak network: an organiser must stay an organiser and lose no change."""
import base64, json, pathlib, sys, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SETUP = json.loads((ROOT / "tests/visual/setup.json").read_text())
H = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"}
failed = []
def check(n, ok, x=""):
    print(("PASS " if ok else "FAIL ") + n + ("" if ok else "  " + str(x)))
    if not ok: failed.append(n)
def jwt(uid, prov):
    b = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
    return b({"alg": "x"}) + "." + b({"user_id": uid, "firebase": {"sign_in_provider": prov}}) + ".s"
REAL, FRESH, GUEST = jwt("ORG", "password"), jwt("ORG", "password") + "2", jwt("GUEST", "anonymous")

def phone(br, st, tok, exp_in):
    pg = br.new_context(viewport={"width": 390, "height": 844}).new_page()
    pg.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s',1);['home','create','match'].forEach(function(k){localStorage.setItem('kl_tour_'+k,'1')});localStorage.setItem('kl_welcome','1');"
        "localStorage.setItem('kl_org','1');localStorage.setItem('kl_acc',JSON.stringify({email:'o@x.com',uid:'ORG',name:'Org'}));"
        "localStorage.setItem('kl_auth',JSON.stringify({id:%s,rt:'RT',exp:Date.now()+%d}))}" % (json.dumps(tok), exp_in))
    def h(r):
        q, u = r.request, r.request.url
        if q.method == "OPTIONS": return r.fulfill(status=204, headers=H)
        if "securetoken" in u:
            if st["refresh"] == "down": return r.abort()
            if st["refresh"] == "revoked": return r.fulfill(status=400, headers=H, body='{"error":{"message":"TOKEN_EXPIRED"}}')
            return r.fulfill(status=200, headers=H, body=json.dumps({"id_token": FRESH, "refresh_token": "RT", "expires_in": "3600"}))
        if "accounts:signUp" in u:
            st["signups"] += 1
            return r.fulfill(status=200, headers=H, body=json.dumps({"idToken": GUEST, "refreshToken": "G", "expiresIn": "3600"}))
        if "workers.dev" in u:
            b = json.loads(q.post_data); st["sent"].append(b)
            ok = b["tok"] in st["good"]
            if ok: st["saved"] += [o["p"] for o in b["ops"]]
            return r.fulfill(status=200 if ok else 401, headers=H, body="{}")
        if "firebaseio" in u and q.method == "GET":
            return r.fulfill(status=200, headers=H, body=json.dumps(SETUP) if "setup.json" in u else "null")
        return r.fulfill(status=200 if "firebaseio" not in u else 401, headers=H, body="null")
    pg.route(lambda u: any(x in u for x in ("firebaseio", "googleapis", "workers.dev", "gstatic")), h)
    pg.goto((ROOT / "index.html").as_uri() + "#m=test"); pg.wait_for_timeout(2500)
    return pg
new = lambda refresh, good: {"refresh": refresh, "good": good, "signups": 0, "sent": [], "saved": []}
AUTH = "JSON.parse(localStorage.getItem('kl_auth')).id"
ADD = "rput('ev/e1',{t:'g',k:'w',p:'x',m:1,ts:1})"

with sync_playwright() as p:
    br = p.chromium.launch()
    st = new("down", [FRESH]); a = phone(br, st, REAL, -1000)
    check("bad network never swaps the account for a guest", st["signups"] == 0 and a.evaluate(AUTH) == REAL and a.evaluate("!!myAcc()"), st)
    a.evaluate(ADD); a.wait_for_timeout(1500)
    check("a change made before sign-in is ready is kept on the phone", a.evaluate("OB.length") >= 1 and not st["saved"], a.evaluate("OB.length"))
    st["refresh"] = "ok"; a.evaluate("obFlush()"); a.wait_for_timeout(2500)
    check("and is sent once sign-in is back", "ev/e1" in st["saved"] and a.evaluate("OB.length") == 0, [st["saved"], a.evaluate("OB")])

    st = new("ok", [FRESH]); a = phone(br, st, REAL, 3000000)
    a.evaluate(ADD); a.wait_for_timeout(1500)
    check("server says sign-in expired: renewed and sent again", "ev/e1" in st["saved"], st)

    st = new("revoked", [GUEST]); a = phone(br, st, REAL, -1000)
    check("sign-in really over: shown as signed out", st["signups"] == 1 and not a.evaluate("myAcc()"), st)
    st = new("ok", [GUEST]); a = phone(br, st, GUEST, 3000000)
    check("phone broken by the old bug is asked to sign in again", not a.evaluate("myAcc()"))
    # a match this phone knows was deleted on the server: back to home, not a ghost match
    st = new("ok", [REAL]); a = phone(br, st, REAL, 3000000)
    a.route(lambda u: "/matches/test/setup.json" in u, lambda r: r.abort())
    a.reload(); a.wait_for_timeout(2500)
    check("no signal: a known match still opens", a.evaluate("MID") == "test")
    a.unroute_all(); a.route(lambda u: any(x in u for x in ("firebaseio", "googleapis", "workers.dev", "gstatic")), lambda r: r.fulfill(status=200, headers=H, body="null"))
    a.reload(); a.wait_for_timeout(4000)
    check("deleted match goes back home", a.evaluate("MID") is None and "m=test" not in a.url and not a.evaluate("Object.keys(localStorage).some(function(k){return /matches.test.setup/.test(k)})"), a.url)
    br.close()
print("\n" + ("ALL OK" if not failed else "FAILED: " + ", ".join(failed)))
sys.exit(1 if failed else 0)
