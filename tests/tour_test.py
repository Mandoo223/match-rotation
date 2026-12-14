"""Walks the whole connected tutorial in a phone-sized browser and checks every step.

Run: python tests/tour_test.py
For each step it checks: the highlight is on screen, the highlighted thing is really
what's visible at that spot (not hidden behind a sticky bar), and the explanation card
does not cover the highlight.
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

URL = pathlib.Path(__file__).resolve().parent.parent.joinpath("index.html").as_uri()
LIST = {"boudy": {"name": "Match 1", "by": "Boudy", "size": "11", "f": "4-3-3", "at": 1}}
CHECK = """(function(){
  var ov=document.querySelector('.tr-ov.on'); if(!ov) return null;
  var s=document.querySelector('.tr-spot').getBoundingClientRect(), c=document.querySelector('.tr-card').getBoundingClientRect();
  var title=document.querySelector('.tr-card b').textContent, H=innerHeight, W=innerWidth, out=[];
  if (getComputedStyle(document.querySelector('.tr-spot')).opacity < 0.9) out.push('highlight not visible');
  if (s.height>0){
    if (s.top < -2 || s.bottom > H+2) out.push('highlight off screen');
    var over = !(c.bottom <= s.top+4 || c.top >= s.bottom-4);
    if (over) out.push('card covers highlight');
    ov.style.pointerEvents='none'; document.querySelector('.tr-spot').style.display='none'; document.querySelector('.tr-card').style.display='none';
    var x=Math.min(W-2,Math.max(2,s.left+s.width/2)), y=Math.min(H-2,Math.max(2,s.top+Math.min(s.height/2,40)));
    var hit=document.elementFromPoint(x,y);
    document.querySelector('.tr-spot').style.display=''; document.querySelector('.tr-card').style.display=''; ov.style.pointerEvents='';
    var bar=hit&&hit.closest&&hit.closest('.bnav,.cdock,.mhd');
    var sel=window.__tourSel&&window.__tourSel();
    var tgt=sel&&document.querySelector(sel);
    if (tgt && hit && !tgt.contains(hit) && !(hit.contains&&hit.contains(tgt))) out.push('something else is on top: '+(hit.className||hit.tagName));
  }
  return [title,out];
})()"""

fails = []
with sync_playwright() as p:
    b = getattr(p, __import__("os").environ.get("KL_BROWSER", "chromium")).launch()
    page = b.new_page(viewport={"width": 390, "height": 844})
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.add_init_script("localStorage.setItem('rot1','{}');localStorage.setItem('kl_welcome','1');localStorage.setItem('kl_acc',JSON.stringify({email:'mandodoak12@gmail.com',uid:'t',name:'Mando'}))")
    page.route(
        lambda u: "firebaseio" in u or "googleapis" in u or "workers.dev" in u,
        lambda r: r.fulfill(status=200, headers={"access-control-allow-origin": "*"},
                            body=json.dumps(LIST) if "list.json" in r.request.url else "null"),
    )
    page.goto(URL)
    page.wait_for_timeout(2500)
    seen = []
    for _ in range(25):
        if not page.evaluate("!!document.querySelector('.tr-ov.on')"):
            page.wait_for_timeout(2500)
            if not page.evaluate("!!document.querySelector('.tr-ov.on')"):
                if "#m=" in page.url:
                    break
                page.evaluate("location.hash='#m=boudy'")
                page.wait_for_timeout(2500)
        page.evaluate("var so=document.getElementById('so'); if(so) so.style.display='none'")
        page.wait_for_timeout(900)
        page.wait_for_function("(function(){var s=document.querySelector('.tr-spot');return !s||getComputedStyle(s).opacity>=0.9})()", timeout=3000) if True else None
        r = page.evaluate(CHECK)
        if r:
            title, problems = r
            seen.append(title)
            print(("PASS " if not problems else "FAIL ") + title + ("" if not problems else " -> " + "; ".join(problems)))
            if problems:
                fails.append(title)
        page.click(".tr-n")
        page.wait_for_timeout(300)
    if len(seen) < 12:
        print(f"FAIL only {len(seen)} steps shown")
        fails.append("steps")
    if errs:
        print("FAIL errors", errs)
        fails.append("errors")
    b.close()
sys.exit(1 if fails else 0)
