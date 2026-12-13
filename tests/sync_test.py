"""Three phones on one match, against a fake Firebase that really stores data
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


def handler(route):
    req = route.request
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


with sync_playwright() as p:
    br = getattr(p, __import__("os").environ.get("KL_BROWSER", "chromium")).launch()
    A, B, C = phone(br, "A"), phone(br, "B"), phone(br, "C", admin=False)
    sync = lambda: [x.evaluate("_lastSync=0;pull()") for x in (A, B, C)] and A.wait_for_timeout(900)

    A.evaluate("document.getElementById('so').style.display='none';CONF=99")
    A.evaluate("document.getElementById('go').click()")
    A.wait_for_timeout(1500)
    sync()
    check("clock started on A reaches B and C", B.evaluate("run") and C.evaluate("run"), [B.evaluate("run"), C.evaluate("run"), get("/m/matches/test/clock")])

    A.evaluate("addEv({t:'g',k:'w',p:teamPlayers('w')[0].n,m:curMin()});upd()")
    A.wait_for_timeout(800)
    sync()
    check("goal from A shows on B and C", B.evaluate("score('w')") == 1 and C.evaluate("score('w')") == 1, [B.evaluate("score('w')"), C.evaluate("score('w')")])

    # A and B both edit the rotation from the same version: only the first one may win
    for x in (A, B):
        x.evaluate("REV=" + str(get("/m/matches/test/rev") or 1))
    A.evaluate("var a=D.w[POS[0]][5],b=D.w[POS[1]][5];D.w[POS[0]][5]=b;D.w[POS[1]][5]=a;savePlan()")
    A.wait_for_timeout(600)
    afterA = json.dumps(get("/m/matches/test/setup/plan"))
    B.evaluate("D.w[POS[2]][6]='ZZZ';savePlan()")
    B.wait_for_timeout(1500)
    check("a second organiser can't overwrite a newer rotation", json.dumps(get("/m/matches/test/setup/plan")) == afterA and "ZZZ" not in afterA)
    sync()
    check("the refused phone gets the newer rotation back", B.evaluate("JSON.stringify(D.w)") == json.dumps(get("/m/matches/test/setup/plan")["w"], separators=(",", ":")), "")
    check("same rotation on all phones", A.evaluate("JSON.stringify(D)") == B.evaluate("JSON.stringify(D)") == C.evaluate("JSON.stringify(D)"))

    # reset on A puts the clock back to zero everywhere
    A.evaluate("document.getElementById('cyes').click()"); A.wait_for_timeout(800)
    sync()
    check("reset reaches the server and the other phones", get("/m/matches/test/clock")["base"] == 0 and not get("/m/matches/test/clock")["run"] and B.evaluate("sec") == 0, get("/m/matches/test/clock"))
    A.evaluate("document.getElementById('go').click()"); A.wait_for_timeout(800)

    # after full time the selected minute must not jump 0 <-> 80 on every sync
    put("/m/matches/test/clock", {"base": (A.evaluate("MT") + 30) * 1000, "t0": 0, "run": False})
    put("/m/matches/test/conf", 0)
    vals = []
    for _ in range(4):
        B.evaluate("_lastSync=0;pull()"); B.wait_for_timeout(700); vals.append(B.evaluate("per"))
    check("selected minute stays put after full time", len(set(vals)) == 1, vals)
    before = json.dumps(get("/m/matches/test"))
    C.evaluate("try{rput('clock',{base:0,t0:0,run:false});addEv({t:'g',k:'b',p:'x',m:1})}catch(e){}")
    C.wait_for_timeout(1500)
    m2 = get("/m/matches/test")
    check("viewer can't change the match", m2["clock"] == json.loads(before)["clock"] and not any((e or {}).get("p") == "x" for e in (m2.get("ev") or {}).values()), m2.get("clock"))
    br.close()

check("no JavaScript errors", not errors, errors[:3])
print("\n" + ("ALL OK" if not failed else "FAILED: " + ", ".join(failed)))
sys.exit(1 if failed else 0)
