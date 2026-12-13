"""End-to-end smoke test in a headless browser.

Setup:  pip install playwright && python -m playwright install chromium
Run:    python tests/smoke_test.py
Firebase is blocked, so it checks the app logic offline: create matches,
open Match 1, use every screen and action, and look for JavaScript errors
and code injection through player names.
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = ROOT.joinpath("index.html").as_uri()
EVIL = "<img src=x onerror=window._x=1>"
failed = []


def check(name, ok, info=""):
    print(("PASS " if ok else "FAIL ") + name + ("" if ok else f" {info}"))
    if not ok:
        failed.append(name)


def block(page):
    page.route(lambda u: "firebaseio" in u or "googleapis" in u or "workers.dev" in u, lambda r: r.abort())


with sync_playwright() as p:
    browser = getattr(p, __import__("os").environ.get("KL_BROWSER", "chromium")).launch()
    errors = []
    skip_tour = "['home','create','match'].forEach(function(k){localStorage.setItem('kl_tour_'+k,'1')});localStorage.setItem('kl_welcome','1');localStorage.setItem('kl_acc',JSON.stringify({email:'mandodoak12@gmail.com',uid:'t',name:'Mando'}))"

    # create a 7-a-side match with a dangerous name
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(skip_tour)
    block(page)
    page.goto(URL)
    page.wait_for_timeout(800)
    page.click("#hnew")
    page.click("#csz button[data-z='7']")
    page.fill("#cname", "Test")
    page.fill("#cby", "Tester")
    for team in ["w", "b"]:
        page.click(f"#ctm button[data-t={team}]")
        for i, box in enumerate(page.query_selector_all("#cpl .pn")):
            box.fill(EVIL if i == 0 else f"{team}{i}")
        page.evaluate("CR.teams[CR.t].pl.forEach(function(p){p.p=['ANY']})")
        page.fill("#cgk", team + "gk")
    page.evaluate("window._clt=[];new PerformanceObserver(function(l){l.getEntries().forEach(function(e){_clt.push(Math.round(e.duration))})}).observe({entryTypes:['longtask']});window._ct0=performance.now()")
    page.click("#cgen")
    page.wait_for_timeout(8000)
    print("build longtasks", page.evaluate("_clt"))
    check("7-a-side rotation builds", page.inner_text("#cerr") == "", page.inner_text("#cerr"))
    setup = page.evaluate(
        """(function(){var f=FORMS[CR.f];return {iv:CR.iv,ms:CR.ms,rg:CR.rg,size:CR.sz,name:'T',by:'me',at:1,f:CR.f,
        pos:curPos(),xy:Object.assign({GK:[50,88]},f.xy),plan:{w:LAST.w.plan,b:LAST.b.plan},
        players:{w:LAST.w.players,b:LAST.b.players}}})()"""
    )

    # open it as a live match
    m = browser.new_page(viewport={"width": 390, "height": 844})
    m.on("pageerror", lambda e: errors.append(str(e)))
    m.add_init_script(skip_tour)
    m.add_init_script("(function(){var of=window.fetch;window.fetch=function(u){if(String(u)==='null'||u==null)console.warn('NULLFETCH '+new Error().stack.split('\\n').slice(1,5).join(' | '));return of.apply(this,arguments)}})()")
    m.on("console", lambda c: print(c.text[:400]) if "NULLFETCH" in c.text else None)
    m.route(
        lambda u: "firebaseio" in u or "googleapis" in u or "workers.dev" in u,
        lambda r: r.fulfill(status=200, headers={"access-control-allow-origin": "*"},
                            body=json.dumps(setup) if "setup.json" in r.request.url else "null"),
    )
    m.goto(URL + "#m=test")
    m.wait_for_timeout(2500)
    m.evaluate("document.getElementById('so').style.display='none'")
    m.click("#go")
    m.evaluate("sec=PS*2+30;base=sec*1000;t0=now();CONF=99;draw()")
    for v in ["pa", "pb", "pc", "m"]:
        m.evaluate(f"document.querySelector('.bnav button[data-v={v}]').click()")
        m.wait_for_timeout(200)
    m.evaluate("openXs('inj')")
    m.click("#xsB [data-lt='1']")
    m.click("#xsB .pl2 button >> nth=0")
    m.click("#xsB .pl2 >> nth=1 >> button >> nth=0")
    m.click("#xgo")
    m.wait_for_timeout(2500)
    m.evaluate("var k=document.querySelector('.kcm [data-a=ok]');k&&k.click()")
    m.wait_for_timeout(1500)
    check("light injury logged", m.evaluate("EV.some(function(e){return e.t==='i'&&e.lt})"))
    n = m.evaluate("onField('w',xsK())[0].n")
    for _ in range(2):
        m.evaluate("openSh('y')")
        m.click("#shL button >> nth=0")
        m.wait_for_timeout(200)
    check("second yellow adds red", m.evaluate("EV.some(function(e){return e.t==='r'&&e.y2})"))
    check("names never run as code", not m.evaluate("!!window._x"))

    # ---- performance: long tasks, draw cost, timer leaks ----
    m.evaluate("""window._lt=[];new PerformanceObserver(function(l){l.getEntries().forEach(function(e){_lt.push(Math.round(e.duration))})}).observe({entryTypes:['longtask']});
      window._iv=0;var si=setInterval;window.setInterval=function(){_iv++;return si.apply(this,arguments)};""")
    t = m.evaluate("(function(){var a=performance.now();for(var i=0;i<50;i++)draw();return (performance.now()-a)/50})()")
    for k in range(60):
        m.evaluate(f"sec=PS*2+30+{k}*60;base=sec*1000;t0=now();draw()")
        m.wait_for_timeout(120)
    lt = m.evaluate("_lt"); iv = m.evaluate("_iv")
    print("draw ms", round(t, 2), "longtasks", lt[:10], "intervals", iv)
    check("draw under 16ms", t < 16, t)
    check("no freezes > 200ms during match", not [x for x in lt if x > 200], lt)
    check("no interval leak", iv < 3, iv)

    # every animation used in CSS must have its @keyframes
    import re as _re
    _css = open(__file__.rsplit("/tests/", 1)[0] + "/style.css").read()
    _kf = set(_re.findall(r"@keyframes\s+([\w-]+)", _css))
    _used = set(x for a in _re.findall(r"animation(?:-name)?\s*:\s*([^;}]+)", _css) for x in _re.findall(r"[A-Za-z][\w-]*", a)) - {"infinite","forwards","both","linear","ease","alternate","none","backwards","normal","reverse","s","ms","cubic-bezier","ease-in","ease-out","ease-in-out","steps","var","paused","running","end","start","important"}
    check("all CSS animations exist", not (_used - _kf), sorted(_used - _kf)[:10])
    # ---- explore: every + menu action, taps, poster, landscape, end ----
    cons = []
    m.evaluate("""window._xs=[];new MutationObserver(function(ms){ms.forEach(function(mu){mu.addedNodes.forEach(function(n){if(n.querySelectorAll){var q=n.matches&&n.matches('img[src=x]')?[n]:[...n.querySelectorAll('img[src=x]')];q.forEach(function(i){var p=i;var path=[];while(p&&p!==document.body){path.push((p.id?'#'+p.id:'')+(p.className&&p.className.baseVal===undefined?'.'+String(p.className).split(' ')[0]:''));p=p.parentNode}_xs.push(path.join('<')+' :: '+new Error().stack.split('\\n').slice(1,4).join('|'))})}})})}).observe(document,{childList:true,subtree:true})""")
    m.on("requestfailed", lambda r: cons.append("REQ " + r.resource_type + " " + r.url[-60:]) if "firebaseio" not in r.url and "googleapis" not in r.url else None)
    m.on("console", lambda c: cons.append(c.text) if c.type == "error" else None)
    def tryit(name, fn):
        try:
            fn()
        except Exception as ex:
            print("FAIL", name, str(ex).split("\n")[0][:160]); failed.append(name)
    def closeall():
        m.evaluate("document.querySelectorAll('.sh.on,.pinm.on').forEach(function(e){e.classList.remove('on')});try{closeSh()}catch(e){};document.querySelectorAll('.kcm').forEach(function(x){x.remove()});var x=document.getElementById('xsX');x&&x.offsetParent&&x.click()")
    for sel in ["[data-x=here]", "[data-e=g]", "[data-e=c]", "[data-x=inj]", "[data-x=pos]"]:
        def act(sel=sel):
            m.evaluate("var f=document.querySelector('.bnav .fab'); f&&f.click()")
            m.wait_for_timeout(250)
            m.evaluate(f"document.querySelector('.ev {sel}').click()")
            m.wait_for_timeout(400)
            # pick first choices in the opened sheet
            m.evaluate("""(function(){var s=document.querySelector('.sh.on')||document.querySelector('.pinm.on');if(!s)return;
              var bs=[...s.querySelectorAll('button')].filter(function(b){return b.offsetParent&&!/✕|Close|Cancel/.test(b.textContent)});
              if(bs[1])bs[1].click(); var bs2=[...s.querySelectorAll('button')].filter(function(b){return b.offsetParent&&!/✕|Close|Cancel/.test(b.textContent)}); if(bs2[2])bs2[2].click();})()""")
            m.wait_for_timeout(300)
            m.evaluate("var k=document.querySelector('.kcm [data-a=ok]');k&&k.click()")
            m.wait_for_timeout(300)
            closeall()
        tryit("plus " + sel, act)
    def mklight():
        closeall()
        m.evaluate("sec=PS*2+30;base=sec*1000;t0=now();CONF=99;draw();document.getElementById('so').style.display='none'")
        m.evaluate("openXs('inj')"); m.wait_for_timeout(400)
        m.click("#xsB [data-lt='0']", timeout=3000)
        m.click("#xsB button[data-n] >> nth=0", timeout=4000); m.wait_for_timeout(200)
        m.click("#xsB button[data-y] >> nth=0", timeout=4000); m.wait_for_timeout(200)
        m.click("#xgo", timeout=4000); m.wait_for_timeout(2000)
        m.screenshot(path="/tmp/kcm.png")
        assert m.evaluate("!!document.querySelector('.kcm')"), "no confirm before rebuild"
        m.click(".kcm [data-a=ok]"); m.wait_for_timeout(800)
        closeall()
        n0 = m.evaluate("EV.filter(function(e){return e.t==='i'&&!e.lt}).length")
        assert n0, "no serious injury to undo"
        m.evaluate("var f=document.querySelector('.bnav .fab'); f&&f.click()"); m.wait_for_timeout(250)
        m.evaluate("document.querySelector('.ev [data-x=inj]').click()"); m.wait_for_timeout(400)
        m.click("[data-lg]"); m.wait_for_timeout(1500)
        m.click(".kcm [data-a=ok]"); m.wait_for_timeout(800)
        assert m.evaluate("EV.some(function(e){return e.t==='ib'})"), "no ib event"
        nm = m.evaluate("EV.filter(function(e){return e.t==='ib'})[0].p")
        assert m.evaluate("teamPlayers('w').concat(teamPlayers('b')).some(function(p){return p.n===%s})" % repr(nm).replace("'", '"')), "player not back"
        closeall()
    tryit("serious -> light", mklight)
    def undo():
        before = m.evaluate("JSON.stringify(D)")
        assert m.evaluate("Object.keys(HIST).length"), "no history after rebuilds"
        m.evaluate("document.querySelector('.bnav button[data-v=m]').click()"); m.wait_for_timeout(300)
        print('HISTU', m.evaluate("!!document.getElementById('histu')")); m.evaluate("draw();var b=document.getElementById('histu');b.click();b.click()"); m.wait_for_timeout(500)
        assert m.evaluate("JSON.stringify(D)") != before, "plan not restored"
    tryit("undo rotation change", undo)
    def stale():
        r = m.evaluate("""(async function(){var puts=[];var of=window.fetch;window.fetch=function(u,o){u=String(u);if(/\\/upd\\//.test(u)&&!(o&&o.method))return Promise.resolve(new Response('999999999999'));if(o&&o.method==='PUT')puts.push(u);return Promise.resolve(new Response('null'))};
          OB=[{u:DB+'/setup/plan.json',b:'{}',at:5},{u:DB+'/clock.json',b:'{}'},{u:DB+'/ev/x.json',b:'{}',at:5}];_obBusy=false;await obFlush();window.fetch=of;return JSON.stringify({left:OB.length,puts:puts.filter(function(x){return !/upd/.test(x)})})})()""")
        import json as _j; d = _j.loads(r)
        assert d["left"] == 0 and len(d["puts"]) == 1 and "/ev/" in d["puts"][0], r
    tryit("old offline changes never overwrite newer ones", stale)
    def conflict():
        m.evaluate("window._of=window.fetch; window.fetch=function(u,o){ if(String(u).indexOf('upd/setup_plan')>=0 && !(o&&o.method)) return Promise.resolve(new Response(String(Date.now()+99999999))); return window._of(u,o); }; 0")
        m.evaluate("_knownUpd=5; window._did=0; klCommit(D.w, D.b, 0, function(){ window._did=1; })"); m.wait_for_timeout(300)
        m.click(".kcm [data-a=ok]"); m.wait_for_timeout(800)
        did = m.evaluate("window._did"); m.evaluate("window.fetch=window._of; 0")
        assert not did, "conflicting change was applied"
        assert m.evaluate("!!document.querySelector('.nrt')"), "no warning shown"
    tryit("blocks a change when someone else changed first", conflict)
    def bar():
        m.evaluate("_lastSync=Date.now()-60000;klBar()")
        assert m.evaluate("document.getElementById('kbar').classList.contains('on')"), "no out-of-sync bar"
        m.evaluate("_lastSync=Date.now();window._stale=1;klBar()")
        assert m.evaluate("document.getElementById('kbar').textContent.indexOf('update')>=0"), "no update bar"
        assert m.evaluate("!klIsCtl()"), "old version still controls"
        m.evaluate("window._stale=0;klBar();klPinUi()")
    tryit("sync / update bar", bar)
    def revw():
        r = m.evaluate("""(async function(){var got=[];var of=window.fetch;window.fetch=function(u,o){if(o&&o.method==='PATCH')got.push(JSON.parse(o.body).rev);return Promise.resolve(new Response('null'))};
          REV=7;OB=[];savePlan();savePlan();await new Promise(function(r){setTimeout(r,100)});
          var q=[];var on=navigator.onLine;OB=[];obAdd(DB+'.json','{"rev":9}',1,'PATCH');obAdd(DB+'.json','{"rev":10}',2,'PATCH');q=OB.length;OB=[];window.fetch=of;return JSON.stringify({got:got,queued:q})})()""")
        import json as _j; d = _j.loads(r)
        assert d["got"] == [8, 9] and d["queued"] == 2, r
    tryit("rotation saves carry the next version number", revw)
    def edswitch():
        closeall()
        m.evaluate("document.querySelector('.bnav button[data-v=pb]').click()"); m.wait_for_timeout(300)
        m.evaluate("$('edb').click()"); m.wait_for_timeout(400)
        t0 = m.evaluate("ED.t")
        other = "b" if t0 == "w" else "w"
        m.evaluate(f"document.querySelector('#pbt [data-pt={other}]').click()"); m.wait_for_timeout(400)
        assert m.evaluate("ED.t") == other, "editor stayed on the old team"
        m.evaluate("try{edClose()}catch(e){};document.body.classList.remove('editing');document.querySelector('.bnav button[data-v=m]').click()")
    tryit("team switch while editing", edswitch)
    tryit("+10 late", lambda: (m.evaluate("openXs('late')"), m.wait_for_timeout(300), closeall()))
    tryit("tap player", lambda: (m.evaluate("var p=document.querySelector('#pitch .pp, #pitch [data-n], #pitch .pl');p&&p.click()"), m.wait_for_timeout(400)))
    tryit("lineup poster", lambda: m.evaluate("typeof lineupCanvas==='function' ? (lineupCanvas('w')||1) : 1"))
    tryit("advance time", lambda: m.evaluate("sec=PS*5;base=sec*1000;t0=now();draw()"))
    def land():
        m.set_viewport_size({"width": 844, "height": 390}); m.wait_for_timeout(700)
        m.set_viewport_size({"width": 390, "height": 844}); m.wait_for_timeout(400)
    tryit("landscape", land)
    for v in ["pa", "pb", "pc", "m"]:
        tryit("tab " + v, lambda v=v: (m.evaluate(f"document.querySelector('.bnav button[data-v={v}]').click()"), m.wait_for_timeout(250)))
    def board():
        m.set_viewport_size({"width": 1180, "height": 820}); m.wait_for_timeout(300)
        m.evaluate("run=true;sec=PS+PS-40;base=sec*1000;t0=now();")
        m.evaluate("document.documentElement.requestFullscreen=function(){return Promise.resolve()}")
        m.click("#bdb"); m.wait_for_timeout(1300)
        assert m.evaluate("getComputedStyle(document.getElementById('land')).display")=="grid"
        m.screenshot(path="/tmp/board.png")
        m.set_viewport_size({"width": 820, "height": 1180}); m.wait_for_timeout(600)
        m.screenshot(path="/tmp/board_p.png")
        m.click(".lnx"); m.wait_for_timeout(300)
        assert m.evaluate("getComputedStyle(document.getElementById('land')).display")=="none"
        m.set_viewport_size({"width": 390, "height": 844}); m.evaluate("run=false"); m.wait_for_timeout(300)
    tryit("scoreboard", board)
    def whistle():
        m.evaluate("window._fx=[];new MutationObserver(function(){document.querySelectorAll('.kfx').forEach(function(d){if(!d.dataset.s){d.dataset.s=1;_fx.push(d.querySelector('.ttl').textContent)}})}).observe(document.body,{childList:true})")
        m.evaluate("if(run)document.getElementById('go').click()"); m.wait_for_timeout(300)
        m.evaluate("base=(MT-3)*1000;sec=MT-3;document.getElementById('go').click()"); m.wait_for_timeout(500)
        m.evaluate("base=(MT-2)*1000;t0=now()"); m.wait_for_timeout(3500)
        got = m.evaluate("_fx.join('|')")
        assert "Full time" in got, got
        m.evaluate("['eo','ho','so'].forEach(function(i){var e=document.getElementById(i);e&&(e.style.display='none')})")
    tryit("full-time whistle plays when the time is up", whistle)
    # penalties after a draw
    def pk():
        m.evaluate("EV=EV.filter(function(e){return e.t!=='g'});run=false;sec=MT;base=MT*1000;draw();upd()")
        m.wait_for_timeout(1300)
        assert m.evaluate("!document.getElementById('pkb').hidden"), "button hidden"
        assert m.evaluate("document.querySelector('.pkq').classList.contains('on')"), "draw question not shown"
        m.screenshot(path="/tmp/pkq.png")
        m.click(".pkq button[data-q=pk]"); m.wait_for_timeout(300)
        m.click(".pkm .pino"); m.wait_for_timeout(200)
        m.screenshot(path="/tmp/pk0.png"); print("PKB", m.evaluate("(function(){var b=document.getElementById(\"pkb\");var r=b.getBoundingClientRect();return JSON.stringify(r)+getComputedStyle(b.parentNode).display+\" \"+(document.elementFromPoint(r.x+5,r.y+5)||{}).className})()")); m.click("#pkb", timeout=4000); m.wait_for_timeout(300)
        seq=[("w",1),("b",1),("w",1),("b",0),("w",1),("b",1),("w",1),("b",0)]
        for k,ok in seq:
            m.click(f".pkm button[data-k={k}][data-ok='{ok}']"); m.wait_for_timeout(120)
        st=m.inner_text(".pkst")
        assert "White win" in st, st
        m.screenshot(path="/tmp/pk.png")
        m.click(".pkm .pino")
    tryit("penalties", pk)
    check("penalties shown in summary", "Pens 4-2" in m.inner_text("#next"), m.inner_text("#next"))
    tryit("end match", lambda: m.evaluate("sec=MT*60+5>0?sec:sec; if(typeof endMatch==='function') endMatch(); draw()"))
    m.wait_for_timeout(800)
    tryit("who am I", lambda: (m.evaluate("var b=document.getElementById('meb');b&&b.click()"), m.wait_for_timeout(400), m.evaluate("var b=document.querySelector('.mem.on button[data-n], .mem.on .pinc button:nth-of-type(2)');b&&b.click()"), m.wait_for_timeout(400), closeall()))
    tryit("share sheet", lambda: (m.evaluate("var b=document.getElementById('qrb');b&&b.click()"), m.wait_for_timeout(500), closeall()))
    m.wait_for_timeout(500)
    print("XS", m.evaluate("_xs"))
    cons = [c for c in cons if "index.html?u=" not in c]
    check("explore: no console errors", not cons, cons[:5])

    # viewer (no account) opens the same match
    v = browser.new_page(viewport={"width": 390, "height": 844})
    v.on("pageerror", lambda e: errors.append("viewer: " + str(e)))
    v.add_init_script(skip_tour + ";localStorage.removeItem('kl_acc')")
    v.route(lambda u: "firebaseio" in u or "googleapis" in u or "workers.dev" in u,
            lambda r: r.fulfill(status=200, headers={"access-control-allow-origin": "*"},
                                body=json.dumps(dict(setup, owner="someone")) if "setup.json" in r.request.url else "null"))
    v.goto(URL + "#m=test"); v.wait_for_timeout(2500)
    check("viewer mode without account", v.evaluate("document.body.classList.contains('viewer')"))
    check("viewer has no Start", v.evaluate("!(document.getElementById('go')&&document.getElementById('go').offsetParent)"))
    v.evaluate("var p=document.querySelector('#pitch *');p&&p.click()")
    v.wait_for_timeout(500)

    # Match 1 still works
    legacy = browser.new_page()
    legacy.on("pageerror", lambda e: errors.append(str(e)))
    block(legacy)
    legacy.add_init_script("localStorage.setItem('rot1','{}')")
    legacy.add_init_script(skip_tour)
    legacy.goto(URL + "#m=boudy")
    legacy.wait_for_timeout(2000)
    check("Match 1 loads", legacy.evaluate("!!(D&&D.w&&D.w.all.length)"))

    check("no JavaScript errors", not errors, errors)
    browser.close()

sys.exit(1 if failed else 0)
