"""(harness copied from sync_test) Three phones on one match, against a fake Firebase that really stores data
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



import time
def jump(secs, run=True):
    # move the match clock on the server to `secs` and let every phone pick it up
    now = int(time.time() * 1000)
    put("/m/matches/test/clock", {"base": secs * 1000, "t0": now if run else 0, "run": run})

with sync_playwright() as p:
    br = getattr(p, __import__("os").environ.get("KL_BROWSER", "chromium")).launch()
    A, C = phone(br, "A"), phone(br, "C", admin=False)
    cons = []
    for nm, pg in (("A", A), ("C", C)):
        pg.on("console", lambda m, nm=nm: cons.append(nm + ": " + m.text) if m.type == "error" and not any(x in m.text for x in ("Failed to load resource", "fonts.googleapis", "Access-Control-Allow-Origin", "stylesheet")) else None)
    sync = lambda: [x.evaluate("_lastSync=0;pull()") for x in (A, C)] and A.wait_for_timeout(900)
    MT = A.evaluate("MT"); PS = A.evaluate("PS")

    # ---- kick-off
    A.evaluate("document.getElementById('so').style.display='none'")
    A.click("#go"); A.wait_for_timeout(1200); sync()
    check("kick-off reaches the viewer", C.evaluate("run") and A.evaluate("run"))

    # ---- first substitution window: cross the 1st period boundary
    jump(PS - 3); sync(); A.wait_for_timeout(4500)
    so = A.evaluate("getComputedStyle(document.getElementById('so')).display!=='none'")
    check("substitution screen shows at the period change", so)
    if so:
        A.evaluate("var b=document.querySelector('#so button.hb,#so #sok,#so button');b&&b.click()")
        A.wait_for_timeout(600)
    sync()
    check("confirmed period reaches the viewer", C.evaluate("CONF") >= 1, [A.evaluate("CONF"), C.evaluate("CONF")])

    # ---- events while running
    A.evaluate("addEv({t:'g',k:'w',p:teamPlayers('w')[0].n,m:curMin()});addEv({t:'y',k:'b',p:teamPlayers('b')[1].n,m:curMin()});upd()")
    A.wait_for_timeout(800); sync()
    check("goal + card reach the viewer", C.evaluate("score('w')") == 1 and C.evaluate("EV.filter(function(e){return e.t==='y'}).length") == 1)

    # ---- light injury through the real screens
    try:
        A.evaluate("document.querySelectorAll('.sov,#so').forEach(function(x){x.style.display='none'})")
        A.evaluate("openXs('inj')")
        A.click("#xsB [data-lt='1']", timeout=3000)
        A.click("#xsB .pl2 button >> nth=0", timeout=3000)
        A.click("#xsB .pl2 >> nth=1 >> button >> nth=0", timeout=3000)
        A.click("#xgo", timeout=4000); A.wait_for_timeout(2500)
        A.evaluate("var k=document.querySelector('.kcm [data-a=ok]');k&&k.click()"); A.wait_for_timeout(1500)
        sync()
        check("light injury saved and on the viewer", C.evaluate("EV.some(function(e){return e.t==='i'})"), C.evaluate("EV.map(function(e){return e.t})"))
        check("rotation still the same on both phones", A.evaluate("JSON.stringify(D)") == C.evaluate("JSON.stringify(D)"))
    except Exception as e:
        check("light injury flow", False, e)

    # ---- no signal for a while, then back
    A.context.set_offline(True)
    A.evaluate("addEv({t:'g',k:'b',p:teamPlayers('b')[0].n,m:curMin()});upd()")
    A.wait_for_timeout(3000)
    A.context.set_offline(False)
    A.evaluate("window.dispatchEvent(new Event('online'))"); A.wait_for_timeout(6000); sync()
    check("goal scored offline arrives after signal is back", C.evaluate("score('b')") == 1, [C.evaluate("score('b')"), A.evaluate("JSON.stringify(window.OB||[]).slice(0,200)")])

    # ---- reload the organiser's phone mid-match
    before = A.evaluate("sec")
    A.reload(); A.wait_for_function("typeof EV!=='undefined' && EV.length>0 && sec>0", timeout=15000); A.wait_for_timeout(800)
    after = A.evaluate("sec")
    check("clock keeps going after reloading the phone", after >= before and after - before < 30, [before, after])
    check("score kept after reload", A.evaluate("score('w')") == 1 and A.evaluate("score('b')") == 1)

    # ---- pause / resume
    A.evaluate("document.querySelectorAll('.sov,#so').forEach(function(x){x.style.display='none'})")
    A.click("#go"); A.wait_for_timeout(1200); sync()
    check("pause reaches the viewer", not C.evaluate("run"))
    s1 = C.evaluate("sec"); C.wait_for_timeout(2500)
    check("paused clock stands still on the viewer", C.evaluate("sec") == s1)
    A.click("#go"); A.wait_for_timeout(1200); sync()
    check("resume reaches the viewer", C.evaluate("run"))

    # ---- half time and full time
    jump(MT // 2 - 2); sync(); A.wait_for_timeout(3500)
    jump(MT - 3); sync(); A.wait_for_timeout(5000); sync()
    check("full time reached on both", A.evaluate("sec") >= MT and C.evaluate("sec") >= MT, [A.evaluate("sec"), C.evaluate("sec")])

    # ---- after full time: leave both phones open, nothing may jump around
    pers, secsA = [], []
    for _ in range(6):
        sync(); pers.append((A.evaluate("per"), C.evaluate("per"))); A.wait_for_timeout(700)
    check("nothing jumps after full time", len(set(pers)) == 1, pers)

    # ---- heavy use: does the app get slower / leak?
    if hasattr(A.context, "new_cdp_session") and br.browser_type.name == "chromium":
        cdp = A.context.new_cdp_session(A)
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        n0 = A.evaluate("document.getElementsByTagName('*').length")
        A.evaluate("window._lt=0;new PerformanceObserver(function(l){l.getEntries().forEach(function(e){if(e.duration>window._lt)window._lt=e.duration})}).observe({entryTypes:['longtask']})")
        for i in range(25):
            A.evaluate("upd&&upd();analysis&&analysis()")
            A.evaluate("document.querySelectorAll('.bnav button')[%d].click()" % (i % 4)); A.wait_for_timeout(150)
        A.wait_for_timeout(1500)
        n1 = A.evaluate("document.getElementsByTagName('*').length")
        lt = A.evaluate("window._lt")
        check("page doesn't keep growing with use", n1 < n0 * 1.5 + 200, [n0, n1])
        check("no freeze over 400ms on a slow phone", lt < 400, lt)
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})

    # ---- end the match: viewer sees it, stays calm
    sync()
    check("same rotation everywhere at the end", A.evaluate("JSON.stringify(D)") == C.evaluate("JSON.stringify(D)"))
    # ---- a second organiser opens the app with an OLD finished clock saved on his phone
    # (Abdullah, 14 Dec): opening the app must not send that old clock to everyone
    jump(600); A.wait_for_timeout(300)
    srv = json.dumps(get("/m/matches/test/clock"))
    ctx2 = br.new_context(viewport={"width": 390, "height": 844}); D2 = ctx2.new_page()
    D2.on("pageerror", lambda e: errors.append("D: " + str(e)))
    lk = A.evaluate("LK")
    D2.add_init_script("['home','create','match'].forEach(function(k){localStorage.setItem('kl_tour_'+k,'1')});localStorage.setItem('kl_welcome','1');"
        "localStorage.setItem('kl_acc',JSON.stringify({email:'mandodoak12@gmail.com',uid:'D',name:'D'}));window.AUTH_TEST='x';"
        "if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem(%s,JSON.stringify({base:%d,t0:0,run:false,team:'b',conf:0}))}" % (json.dumps(lk), (MT + 60) * 1000))
    D2.route(re.compile(r".*(firebaseio|googleapis|gstatic|workers\.dev).*"), handler)
    D2.goto(URL); D2.wait_for_timeout(4000)
    D2.evaluate("document.getElementById('tw').click();document.getElementById('tb').click()"); D2.wait_for_timeout(1500)
    check("opening the app with an old clock doesn't change the match clock", json.dumps(get("/m/matches/test/clock")) == srv, [srv, get("/m/matches/test/clock")])
    D2.evaluate("_lastSync=0;pull()"); D2.wait_for_timeout(1200)
    check("the old phone shows the real time", abs(D2.evaluate("sec") - 600) < 30, D2.evaluate("sec"))
    br.close()

check("no JavaScript errors", not errors, errors[:3])
check("no console errors", not cons, cons[:4])
print("\n" + ("ALL OK" if not failed else "FAILED: " + ", ".join(failed)))
sys.exit(1 if failed else 0)
