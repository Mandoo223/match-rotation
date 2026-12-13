"""Clicks every visible button on every screen (home, create, the match and its
tabs, the + menu) and reports JavaScript errors, freezes over 200 ms, and
buttons that do nothing visible."""
import json, pathlib, sys, os
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = ROOT.joinpath("index.html").as_uri()
SETUP = json.loads((ROOT / "tests" / "visual" / "setup.json").read_text())
INIT = ("['home','create','match'].forEach(function(k){localStorage.setItem('kl_tour_'+k,'1')});localStorage.setItem('kl_welcome','1');"
        "localStorage.setItem('kl_acc',JSON.stringify({email:'mandodoak12@gmail.com',uid:'t',name:'Mando'}));"
        "window._lt=[];try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){_lt.push(Math.round(e.duration))})}).observe({entryTypes:['longtask']})}catch(e){}")
SKIP = {"cyes", "toHome", "cnew", "hprac"}  # leave the page / tested elsewhere
errors, slow, dead, clicked = [], [], [], 0
CLOSE = ("document.querySelectorAll('.pinm.on,.ksheet.on,.sh.on,.tr-ov.on').forEach(function(x){x.classList.remove('on')});"
         "try{closeSh()}catch(e){};try{closeXs()}catch(e){};document.querySelectorAll('.kcm').forEach(function(x){x.remove()});"
         "['so','ho','eo','cf'].forEach(function(i){var e=document.getElementById(i);e&&(e.style.display='none')});"
         "document.body.classList.remove('editing','board')")
SNAP = "[...document.querySelectorAll('*')].filter(function(e){return e.offsetParent!==null}).length+'|'+document.body.innerHTML.length+'|'+document.querySelectorAll('.on').length+'|'+location.hash+'|'+window.scrollY"


def visible_buttons(pg):
    return pg.evaluate("""[...document.querySelectorAll('button,[role=button],a[href="#"]')].filter(b=>{var r=b.getBoundingClientRect();
      if(!r.width||!r.height||b.disabled)return false;var s=getComputedStyle(b);if(s.visibility==='hidden'||s.pointerEvents==='none')return false;
      var e=document.elementFromPoint(r.x+r.width/2,r.y+Math.min(r.height/2,10));return e&&(e===b||b.contains(e));})
      .map((b,i)=>{b.dataset.kcr=i;return {i:i,id:b.id,t:(b.textContent||b.getAttribute('aria-label')||'').trim().slice(0,28)}})""")


def crawl(br, url, label, prep=None):
    global clicked
    pg = br.new_page(viewport={"width": 390, "height": 844})
    pg.on("pageerror", lambda e: errors.append(label + ": " + str(e)[:160]))
    pg.add_init_script(INIT)
    pg.route(lambda u: "firebaseio" in u or "googleapis" in u or "workers.dev" in u,
             lambda r: r.fulfill(status=200, headers={"access-control-allow-origin": "*"},
                                 body=json.dumps(SETUP) if "setup.json" in r.request.url else "null"))
    pg.goto(url); pg.wait_for_timeout(2500)
    if prep: pg.evaluate(prep); pg.wait_for_timeout(600)
    seen = set()
    for _ in range(3):  # scroll the page in thirds so every button gets a turn
        for b in visible_buttons(pg):
            key = b["id"] or b["t"]
            if key in seen or b["id"] in SKIP or not key:
                continue
            seen.add(key)
            before = pg.evaluate(SNAP); pg.evaluate("_lt.length=0")
            try:
                pg.click(f"[data-kcr='{b['i']}']", timeout=2500)
            except Exception:
                continue
            clicked += 1
            pg.wait_for_timeout(350)
            after = pg.evaluate(SNAP)
            lt = [x for x in pg.evaluate("_lt") if x > 200]
            if lt: slow.append(f"{label}: '{key}' froze {max(lt)} ms")
            if after == before: dead.append(f"{label}: '{key}'")
            pg.evaluate(CLOSE)
            if prep: pg.evaluate(prep)
            pg.wait_for_timeout(150)
        pg.mouse.wheel(0, 700); pg.wait_for_timeout(300)
    pg.close()


with sync_playwright() as p:
    br = getattr(p, os.environ.get("KL_BROWSER", "chromium")).launch()
    crawl(br, BASE, "home")
    crawl(br, BASE, "create", "document.getElementById('hnew').click()")
    m = BASE + "#m=test"
    crawl(br, m, "match")
    for v, n in [("pa", "subs"), ("pb", "players"), ("pc", "log")]:
        crawl(br, m, n, f"document.querySelector('.bnav button[data-v={v}]').click()")
    crawl(br, m, "plus menu", "document.querySelector('.bnav .fab').click()")
    br.close()

print(f"clicked {clicked} buttons")
for x in dead: print("NO VISIBLE CHANGE", x)
for x in slow: print("SLOW", x)
for x in errors: print("ERROR", x)
print("ALL OK" if not errors and not slow else "FAILED")
sys.exit(1 if errors or slow else 0)
