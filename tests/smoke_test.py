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
    page.click("#cgen")
    page.wait_for_timeout(8000)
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
