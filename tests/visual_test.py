"""Visual check on an iPhone-sized screen (Chromium with iPhone 14 settings).

Takes screenshots of the main screens and compares them with the approved
ones in tests/visual/base. Any screen that changed by more than 0.5% of its
pixels FAILS and a diff image is written to tests/visual/out.
  python tests/visual_test.py            # compare
  python tests/visual_test.py --approve  # accept the current look as the new baseline
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = ROOT.joinpath("index.html").as_uri()
VIS = ROOT / "tests" / "visual"
BASE, OUT = VIS / "base", VIS / "out"
OUT.mkdir(parents=True, exist_ok=True)
APPROVE = "--approve" in sys.argv
SETUP = json.loads((VIS / "setup.json").read_text())
IPHONE = dict(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
              user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1")
STILL = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}"
INIT = ("['home','create','match'].forEach(function(k){localStorage.setItem('kl_tour_'+k,'1')});localStorage.setItem('kl_welcome','1');"
        "localStorage.setItem('kl_acc',JSON.stringify({email:'mandodoak12@gmail.com',uid:'t',name:'Mando'}));"
        "Date.now=(function(n){return function(){return 1797000000000+(n()-performance.timeOrigin-performance.now())*0+performance.now()}})(Date.now);")
failed, errors = [], []


def shot(page, name, full=False):
    page.add_style_tag(content=STILL)
    page.wait_for_timeout(400)
    cur = OUT / (name + ".png")
    page.screenshot(path=str(cur), full_page=full)
    base = BASE / (name + ".png")
    if APPROVE or not base.exists():
        base.write_bytes(cur.read_bytes())
        print("NEW  " + name)
        return
    a, b = Image.open(base).convert("RGB"), Image.open(cur).convert("RGB")
    if a.size != b.size:
        print("FAIL " + name + f" size {a.size} -> {b.size}"); failed.append(name); return
    d = ImageChops.difference(a, b).convert("L").point(lambda v: 255 if v > 24 else 0)
    ratio = sum(d.histogram()[255:]) / (a.size[0] * a.size[1])
    if ratio > 0.005:
        d.save(OUT / (name + "_diff.png"))
        print(f"FAIL {name} changed {ratio*100:.1f}%"); failed.append(name)
    else:
        print(f"PASS {name}")


def route(pg):
    pg.route(lambda u: "firebaseio" in u or "googleapis" in u or "workers.dev" in u,
             lambda r: r.fulfill(status=200, headers={"access-control-allow-origin": "*"},
                                 body=json.dumps(SETUP) if "setup.json" in r.request.url else "null"))


with sync_playwright() as p:
    br = getattr(p, __import__("os").environ.get("KL_BROWSER", "chromium")).launch()
    def page(**kw):
        o = dict(IPHONE); o.update(kw)
        ctx = br.new_context(**o); pg = ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.add_init_script(INIT); route(pg)
        return pg
    h = page(); h.goto(URL); h.wait_for_timeout(1500); shot(h, "home")
    m = page(); m.goto(URL + "#m=test"); m.wait_for_timeout(2500)
    m.evaluate("document.getElementById('so').style.display='none';run=false;sec=PS*2+30;base=sec*1000;CONF=99;draw();window.scrollTo(0,0)")
    shot(m, "match")
    for v, n in [("pa", "subs"), ("pb", "players"), ("pc", "log")]:
        m.evaluate(f"document.querySelector('.bnav button[data-v={v}]').click();window.scrollTo(0,0)"); m.wait_for_timeout(300)
        shot(m, n)
    m.evaluate("document.querySelector('.bnav button[data-v=m]').click();openXs('inj')"); m.wait_for_timeout(400); shot(m, "injury")
    m.evaluate("closeXs();sec=MT;run=false;draw()"); m.wait_for_timeout(1200)
    m.evaluate("document.querySelectorAll('.pkq').forEach(function(x){x.classList.remove('on')});document.getElementById('pkb').click()"); m.wait_for_timeout(300)
    shot(m, "penalties")
    m.evaluate("document.querySelectorAll('.pkm').forEach(function(x){x.classList.remove('on')});sec=PS+PS-40;draw()")
    m.set_viewport_size({"width": 844, "height": 390}); m.wait_for_timeout(600); shot(m, "landscape")
    m.set_viewport_size({"width": 390, "height": 844})
    data = m.evaluate("(function(){try{var c=lineupCanvas('w');return c&&c.toDataURL?c.toDataURL('image/png'):null}catch(e){return 'ERR '+e.message}})()")
    if data and data.startswith("data:image"):
        import base64
        (OUT / "poster.png").write_bytes(base64.b64decode(data.split(",", 1)[1]))
        pg2 = page(viewport={"width": 540, "height": 960}); pg2.set_content('<body style="margin:0;background:#000"><img src="' + data + '" style="width:540px">'); shot(pg2, "poster")
    else:
        print("FAIL poster " + str(data)[:80]); failed.append("poster")
    br.close()
if errors:
    print("FAIL javascript errors", errors[:3]); failed.append("js")
print("\n" + ("ALL OK" if not failed else "FAILED: " + ", ".join(failed)))
sys.exit(1 if failed else 0)
