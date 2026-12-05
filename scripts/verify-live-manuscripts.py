#!/usr/bin/env python3
"""Verification only: never deploy or mutate the live site."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
from urllib.request import Request, urlopen

BASE = "https://darethehair.github.io/DGTBible/"
EXPECTED = "e74cb69e61df4b093cb49c46b9e1af2c24687662"
ROOT = Path(__file__).resolve().parents[1]

def get(path):
    request = Request(BASE + path, headers={"Cache-Control":"no-cache","User-Agent":"DGTBible-live-verification"})
    with urlopen(request,timeout=30) as r:
        return r.read()

def until(test, seconds=45):
    end = time.monotonic()+seconds
    while time.monotonic()<end:
        value = test()
        if value:
            return value
        time.sleep(.5)
    raise AssertionError("Timed out: "+str(test))

def version_ready():
    v=json.loads(get("version.json?verify="+str(time.time_ns())))
    print("Live version metadata:",v,flush=True)
    return v if v.get("commit")==EXPECTED and v.get("version")=="v0.125" else None

until(version_ready,90)
catalog=json.loads(get("data/books.json"))["books"]
assert len(catalog)==27
total=0; folios=set(); covered=set()
for b in catalog:
    slug=b["slug"]
    d=json.loads(get("manuscript-engine/data/"+slug+".json"))
    assert d["book"]==slug and d["schema"]==1
    assert any(v["groups"] for v in d["verses"].values()),slug
    total+=len(d["verses"])
    folios.update(d["pages"])
    covered.update(p for p,a in d["pages"].items() if a["urls"])
    print(slug,len(d["verses"]),"verse IDs",len(d["pages"]),"folios",flush=True)
print("LIVE INDEX:",len(catalog),"books,",total,"verse identifiers,",len(folios),"physical folios,",len(covered),"folios with published URL",flush=True)
for slug,ch in [("john",17),("matthew",1),("romans",8),("revelation",1)]:
    p="data/"+slug+"/"+str(ch).zfill(2)+".json"
    assert hashlib.sha256(get(p)).digest()==hashlib.sha256((ROOT/p).read_bytes()).digest(),p
print("PASS: live translation chapter samples match repository bytes",flush=True)

def browser_test(browser,port):
    exe=shutil.which("geckodriver" if browser=="firefox" else "chromedriver")
    if not exe:
        raise RuntimeError("WebDriver not available: "+browser)
    proc=subprocess.Popen([exe,"--port",str(port)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    endpoint="http://127.0.0.1:"+str(port)
    sid=None
    def call(method,path,body=None):
        data=None if body is None else json.dumps(body).encode()
        req=Request(endpoint+path,data=data,method=method,headers={"Content-Type":"application/json"})
        with urlopen(req,timeout=90) as r:
            return json.loads(r.read())["value"]
    try:
        def ready():
            try:return call("GET","/status").get("ready")
            except Exception:return False
        until(ready,20)
        options={"browserName":browser}
        if browser=="firefox":
            options["moz:firefoxOptions"]={"args":["-headless"]}
        else:
            options["goog:chromeOptions"]={"args":["--headless=new","--no-sandbox","--disable-dev-shm-usage","--window-size=1200,900"]}
        session=call("POST","/session",{"capabilities":{"alwaysMatch":options}})
        sid=session["sessionId"]
        root="/session/"+sid
        def js(script):
            return call("POST",root+"/execute/sync",{"script":script,"args":[]})
        call("POST",root+"/url",{"url":BASE+"?browser-check="+str(time.time_ns())+"#john.17.3"})
        until(lambda:js("return document.getElementById('studyPosition')?.textContent === 'John 17:3' && !document.getElementById('verseCard').hidden"))
        assert js("return !document.getElementById('showManuscript').checked && document.getElementById('manuscriptPanel').hidden")
        assert js("return !performance.getEntriesByType('resource').some(e=>e.name.includes('/manuscript-engine/')||e.name.includes('sinaiticus-folios'))")
        print(browser,"PASS: disabled by default, no manuscript resource requests",flush=True)
        js("document.getElementById('showManuscript').click()")
        def crop_ready():
            return js("return Array.from(document.querySelectorAll('.ms-crop img')).some(i=>i.complete && i.naturalWidth>100)")
        try:
            until(crop_ready,65)
        except Exception:
            print("Manuscript panel:",js("return document.getElementById('manuscriptContent').innerText"),flush=True)
            raise
        assert js("return document.getElementById('manuscriptContent').innerText.includes('Q81-3v')")
        js("document.querySelector('.ms-crop').click()")
        until(lambda:js("return !!document.querySelector('.ms-dialog[open] .ms-overlay') && document.querySelector('.ms-dialog img').complete && document.querySelector('.ms-dialog img').naturalWidth>100"))
        js("Array.from(document.querySelectorAll('.ms-toolbar button')).find(b=>b.textContent==='Focus verse').click()")
        assert js("return document.querySelector('.ms-stage').style.width==='250%'")
        js("Array.from(document.querySelectorAll('.ms-toolbar button')).find(b=>b.textContent==='Close').click()")
        assert js("return !document.querySelector('.ms-dialog[open]')")
        print(browser,"PASS: John 17:3 photograph, crop, expanded highlight and zoom",flush=True)
        js("location.hash='#matthew.1.1'")
        until(lambda:js("return document.getElementById('studyPosition')?.textContent==='Matthew 1:1'"))
        until(lambda:crop_ready() and js("return document.getElementById('manuscriptContent').innerText.includes('Q74-1r')"),65)
        print(browser,"PASS: existing navigation updates manuscript outside John",flush=True)
        call("POST",root+"/window/rect",{"width":390,"height":844,"x":0,"y":0})
        assert js("return document.querySelector('.ms-crop').getBoundingClientRect().width<=document.getElementById('manuscriptContent').getBoundingClientRect().width+2")
        js("document.querySelector('.ms-crop').click()")
        until(lambda:js("return !!document.querySelector('.ms-dialog[open]')"))
        assert js("return document.querySelector('.ms-dialog').getBoundingClientRect().width<=innerWidth+1")
        js("Array.from(document.querySelectorAll('.ms-toolbar button')).find(b=>b.textContent==='Close').click()")
        js("document.getElementById('showManuscript').click()")
        assert js("return document.getElementById('manuscriptPanel').hidden && !document.querySelector('.ms-crop')")
        print(browser,"PASS: narrow viewport, close, disable and clean up",flush=True)
    finally:
        if sid:
            try:call("DELETE","/session/"+sid)
            except Exception:pass
        proc.terminate()
        proc.wait(timeout=15)

browser_test("firefox",4445)
if shutil.which("chromedriver"):
    browser_test("chrome",4446)
print("ALL LIVE MANUSCRIPT VERIFICATIONS PASSED",flush=True)
