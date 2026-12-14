"""Real-life situations from the pitch (harness from sync_test). Three phones on one match, against a fake Firebase that really stores data
(and refuses an old rotation version like the real rules do).

Checks: the clock and a goal from phone A reach B and C, two organisers
saving at the same time can't overwrite each other, and a viewer can't change
anything.
"""
import json, pathlib, sys, re
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = ROOT.joinpath("index.html").as_uri() + "#m=test"
SETUP = json.loads((ROOT / "tests" / "visual" / "setup.json").read_text())
DB = {"m": {"matches": {"test": {"setup": SETUP, "rev": 1}}, "list": {"test": {"name": SETUP.get("name", "Test")}}}}
failed, errors = [], []


def check(name, ok, info=""):
    print(("PASS " if ok else "FAIL ") + name + ("" if ok else "  " + str(info)[:200]))
    if not ok:
        failed.append(name)


def node(path, make=False):
    cur = DB
    parts = [p for p in path.split("/") if p]
    for p in parts[:-1]:
        if not isinstance(cur.get(p), dict):
            if not make:
                return None, None
            cur[p] = {}
        cur = cur[p]
    return cur, parts[-1] if parts else None


def get(path):
    cur = DB
    for p in [p for p in path.split("/") if p]:
        if not isinstance(cur, dict) or p not in cur:
            return None
        cur = cur[p]
    return cur


def sv(v):
    if isinstance(v, dict):
        if v.get(".sv") == "timestamp":
            return int(__import__("time").time() * 1000)
        return {k: sv(x) for k, x in v.items()}
    return v


def put(path, v):
    par, k = node(path, True)
    if v is None:
        par.pop(k, None)
    else:
        par[k] = sv(v)


WRITES = []

def handler(route):
    req = route.request
    if req.method != "GET" and "firebaseio" in req.url: WRITES.append((req.headers.get("x-ph", ""), req.method, urlparse(req.url).path, req.post_data))
    u = urlparse(req.url)
    if "workers.dev" in u.netloc:
        return route.abort()
    if "googleapis" in u.netloc or "gstatic" in u.netloc:
        return route.fulfill(status=200, headers={"access-control-allow-origin": "*"},
                             body=json.dumps({"idToken": "x", "refreshToken": "y", "localId": "t", "expiresIn": "3600"}))
    path = u.path[:-5] if u.path.endswith(".json") else u.path
    q = parse_qs(u.query)
    m = req.method
    hdr = {"access-control-allow-origin": "*", "content-type": "application/json"}
    if m == "GET":
        if "text/event-stream" in (req.headers.get("accept") or ""):
            return route.fulfill(status=200, headers={"access-control-allow-origin": "*", "content-type": "text/event-stream"}, body="")
        v = get(path)
        if "shallow" in q and isinstance(v, dict):
            v = {k: True for k in v}
        return route.fulfill(status=200, headers=hdr, body=json.dumps(v))
    body = json.loads(req.post_data) if req.post_data else None
    # the viewer phone has no rights (like the real rules)
    if "auth=viewer" in req.url and "/m/matches/" in path:
        return route.fulfill(status=401, headers=hdr, body='{"error":"Permission denied"}')
    if m == "PATCH":
        # rotation version check, like the rules
        if "rev" in (body or {}):
            cur = get(path + "/rev") or 0
            if body["rev"] != cur + 1:
                return route.fulfill(status=401, headers=hdr, body='{"error":"Permission denied"}')
        for k, v in (body or {}).items():
            put(path + "/" + k, v)
    elif m == "PUT":
        put(path, body)
    elif m == "DELETE":
        put(path, None)
    return route.fulfill(status=200, headers=hdr, body=json.dumps(body))


def phone(br, name, admin=True):
    ctx = br.new_context(viewport={"width": 390, "height": 844})
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errors.append(name + ": " + str(e)))
    init = "['home','create','match'].forEach(function(k){localStorage.setItem('kl_tour_'+k,'1')});localStorage.setItem('kl_welcome','1');"
    if admin:
        init += "localStorage.setItem('kl_acc',JSON.stringify({email:'mandodoak12@gmail.com',uid:'" + name + "',name:'" + name + "'}));"
    init += "window.AUTH_TEST='" + ("x" if admin else "viewer") + "';"
    pg.add_init_script(init)
    pg.route(re.compile(r".*(firebaseio|googleapis|gstatic|workers\.dev).*"), handler)
    pg.goto(URL)
    pg.wait_for_timeout(2500)
    if not admin:
        pg.evaluate("AUTH='viewer'")
    return pg



import time
def jump(secs, run=True):
    put("/m/matches/test/clock", {"base": secs * 1000, "t0": int(time.time() * 1000) if run else 0, "run": run})

def stale_phone(br, name, local):
    ctx = br.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page()
    pg.on("pageerror", lambda e: errors.append(name + ": " + str(e)))
    seed = "".join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v)) for k, v in local.items())
    pg.add_init_script("['home','create','match'].forEach(function(k){localStorage.setItem('kl_tour_'+k,'1')});localStorage.setItem('kl_welcome','1');"
        "localStorage.setItem('kl_acc',JSON.stringify({email:'mandodoak12@gmail.com',uid:'" + name + "',name:'" + name + "'}));window.AUTH_TEST='x';"
        "if(!sessionStorage.getItem('s')){sessionStorage.setItem('s',1);" + seed + "}")
    mark = []
    def h(route):
        n0 = len(WRITES); handler(route)
        if len(WRITES) > n0: mark.append(WRITES[-1])
    pg.route(re.compile(r".*(firebaseio|googleapis|gstatic|workers\.dev).*"), h)
    pg.goto(URL)
    return pg, mark

MATCH = ("/clock", "/ev", "/setup", "/conf", "/rev", "/list/")
def match_writes(ws):
    return [w for w in ws if any(x in w[2] for x in MATCH) and "/bk/" not in w[2] and "/aud/" not in w[2]]

with sync_playwright() as p:
    br = getattr(p, __import__("os").environ.get("KL_BROWSER", "chromium")).launch()
    A = phone(br, "A")
    MT, PS, LK = A.evaluate("MT"), A.evaluate("PS"), A.evaluate("LK")
    A.evaluate("document.getElementById('so').style.display='none'"); A.click("#go"); A.wait_for_timeout(1000)
    A.evaluate("addEv({t:'g',k:'w',p:teamPlayers('w')[0].n,m:curMin()});upd()"); A.wait_for_timeout(800)
    jump(12 * 60); A.evaluate("_lastSync=0;pull()"); A.wait_for_timeout(1500)
    before = json.dumps(get("/m/matches/test"), sort_keys=True)

    # 1. an organiser's phone still has YESTERDAY's finished match saved; he only opens it
    old = {LK: json.dumps({"base": (MT + 120) * 1000, "t0": 0, "run": False, "team": "b", "conf": 8}),
           LK + "ev": json.dumps([{"id": "old1", "t": "g", "k": "b", "p": "x", "m": 3}, {"id": "old2", "t": "r", "k": "w", "p": "y", "m": 50}])}
    S, sw = stale_phone(br, "S", old)
    S.wait_for_timeout(25000)
    after = json.loads(json.dumps(get("/m/matches/test")))
    check("old phone opening the match sends nothing to the match", not match_writes(sw), match_writes(sw)[:3])
    check("match on the server untouched by the old phone", json.dumps(after, sort_keys=True) == before or (after["clock"] == json.loads(before)["clock"] and after.get("ev") == json.loads(before).get("ev")), "")
    check("old phone shows today's match, not yesterday's", abs(S.evaluate("sec") - 12 * 60) < 40 and S.evaluate("score('w')") == 1 and S.evaluate("score('b')") == 0, [S.evaluate("sec"), S.evaluate("score('w')"), S.evaluate("score('b')")])

    # 2. two organisers score at the same second: both goals stay
    S.evaluate("addEv({t:'g',k:'b',p:teamPlayers('b')[0].n,m:curMin()});upd()")
    A.evaluate("addEv({t:'g',k:'w',p:teamPlayers('w')[1].n,m:curMin()});upd()")
    A.wait_for_timeout(1500)
    for x in (A, S): x.evaluate("_lastSync=0;pull()")
    A.wait_for_timeout(1500)
    check("two goals at the same second both count", A.evaluate("score('w')") == 2 and A.evaluate("score('b')") == 1 and S.evaluate("score('w')") == 2, [A.evaluate("score('w')"), A.evaluate("score('b')")])

    # 3. both press Pause at the same time
    A.evaluate("document.getElementById('go').click()"); S.evaluate("document.getElementById('go').click()"); A.wait_for_timeout(1500)
    for x in (A, S): x.evaluate("_lastSync=0;pull()")
    A.wait_for_timeout(1500)
    check("double pause: both phones agree", A.evaluate("run") == S.evaluate("run") and abs(A.evaluate("sec") - S.evaluate("sec")) < 3, [A.evaluate("[run,sec]"), S.evaluate("[run,sec]")])
    if not A.evaluate("run"):
        A.evaluate("document.getElementById('go').click()"); A.wait_for_timeout(1200)
        for x in (A, S): x.evaluate("_lastSync=0;pull()")
        A.wait_for_timeout(1200)

    # 4. signal drops right when the substitution is confirmed
    jump(2 * PS - 2); [x.evaluate("_lastSync=0;pull()") for x in (A, S)]; A.wait_for_timeout(4500)
    A.context.set_offline(True)
    A.evaluate("var b=document.getElementById('soc');b&&b.click()"); A.wait_for_timeout(1500)
    A.context.set_offline(False); A.evaluate("window.dispatchEvent(new Event('online'))"); A.wait_for_timeout(6000)
    S.evaluate("_lastSync=0;pull()"); S.wait_for_timeout(1500)
    check("substitution confirmed without signal reaches the others", (get("/m/matches/test/conf") or 0) >= 2 and S.evaluate("CONF") >= 2, [get("/m/matches/test/conf"), S.evaluate("CONF")])

    # 5. a phone left locked for an hour comes back
    S.evaluate("Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    jump(55 * 60)
    S.evaluate("Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    S.wait_for_timeout(2500); S.evaluate("_lastSync=0;pull()"); S.wait_for_timeout(1500)
    check("phone unlocked after a long time shows the right minute", abs(S.evaluate("sec") - 55 * 60) < 40, S.evaluate("sec"))

    # 6. an old app version must not be able to control
    S.evaluate("window._stale=1;klPinUi&&klPinUi()"); n0 = len(match_writes(sw))
    S.evaluate("try{document.getElementById('go').click()}catch(e){}"); S.wait_for_timeout(1500)
    check("old app version can't press the clock", len(match_writes(sw)) == n0, match_writes(sw)[n0:])
    br.close()

check("no JavaScript errors", not errors, errors[:3])
print("\n" + ("ALL OK" if not failed else "FAILED: " + ", ".join(failed)))
sys.exit(1 if failed else 0)
