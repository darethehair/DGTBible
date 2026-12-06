"""Fixed regression or independent 50-folio benchmark; no production data changes."""
import html
import argparse
import hashlib
from concurrent.futures import ThreadPoolExecutor
import io
import json
import re
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urljoin
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://theosislibrary.com"
IMAGE_ROOT = BASE + "/assets/scans/sinaiticus-folios/"
OUT = ROOT / "geometry-pilot"
OUT.mkdir(exist_ok=True)
PATTERN = re.compile(r'/assets/scans/sinaiticus-folios/([A-Za-z0-9_-]+-Q(\d+)_(\d+[rv])_B\d+\.(?:jpg|jpeg|png))', re.I)

def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": "DGTBible noncommercial manuscript geometry pilot"}), timeout=20) as response:
        return response.read(30_000_001)

def sample():
    # Fixed original ten photographs, preserving the baseline exactly.
    return list({
      "Q74-1r": "matt-2-Q74_1r_B427.jpg",
      "Q80-1r": "john-1-Q80_1r_B521.jpg",
      "Q80-1v": "john-2-Q80_1v_B522.jpg",
      "Q80-2v": "john-4-Q80_2v_B524.jpg",
      "Q81-3v": "john-17-Q81_3v_B542.jpg",
      "Q81-4r": "john-18-Q81_4r_B543.jpg",
      "Q90-1v": "rev-2-Q90_1v_B678.jpg",
      "Q76-2v": "mark-1-Q76_2v_B462.jpg",
      "Q77-5r": "luke-1-Q77_5r_B483.jpg",
      "Q82-1r": "romans-1-Q82_1r_B549.jpg",
    }.items())

def independent_sample():
    # Use published chapter links, not guessed photograph filenames. Select
    # by physical page position BEFORE running any detector. Exclude both
    # sides of original training leaves, and the earlier calibrated leaves.
    excluded = {pid[:-1] for pid, _ in sample()}
    catalog = fetch(BASE + "/collections/sinaiticus").decode("utf-8", "replace")
    links = sorted({urljoin(BASE, x) for x in re.findall(
        r'href=["\x27]([^"\x27]*?/library/verified-sinaiticus-[^"\x27]+)["\x27]', catalog, re.I
    ) if urljoin(BASE,x).startswith(BASE+"/library/")})
    if not links:
        raise RuntimeError("No published chapter inventory")
    # Bounded requests to published chapter pages. Select evenly across the
    # physical manuscript, including both recto and verso, independently
    # of pixel quality and the detector's outcome.
    def scan(url):
        try:
            doc = fetch(url).decode("utf-8", "replace")
            return PATTERN.findall(doc), None
        except Exception as e:
            return [], (url,str(e))
    pages = {}
    errors = []
    with ThreadPoolExecutor(max_workers=4) as pool:
        for matches,error in pool.map(scan,links):
            if error:
                errors.append(error)
            for name,quire,folio in matches:
                pid = f"Q{quire}-{folio.lower()}"
                if pid[:-1] not in excluded:
                    pages.setdefault(pid,name)
    def physical(pid):
        m = re.fullmatch(r'Q(\d+)-(\d+)([rv])',pid)
        return int(m[1]),int(m[2]),m[3]
    ordered = sorted(pages,key=physical)
    if len(ordered)<50:
        raise RuntimeError(f"Only {len(ordered)} eligible folios; cannot test 50")
    chosen = [ordered[(i*len(ordered)+len(ordered)//2)//50] for i in range(50)]
    assert len(set(chosen))==50 and not any(p[:-1] in excluded for p in chosen)
    inventory = {"chapter_links":len(links),"chapter_errors":errors,
                 "eligible_folios":len(ordered),"excluded_leaves":sorted(excluded),
                 "selection_rule":"midpoint of 50 equal physical-order strata",
                 "selected":[{"page":p,"name":pages[p]} for p in chosen]}
    (OUT/"sample.json").write_text(json.dumps(inventory,indent=2))
    print("INDEPENDENT SAMPLE",json.dumps({k:v for k,v in inventory.items() if k!="chapter_errors"}),flush=True)
    return [(p,pages[p]) for p in chosen]

def run(independent=False):
    start = time.perf_counter()
    rows = []
    selection = independent_sample() if independent else sample()
    discovery = time.perf_counter() - start
    with tempfile.TemporaryDirectory() as temp:
        pixel_file = Path(temp) / "pixels.rgba"
        for pid, name in selection:
            url = IMAGE_ROOT + name
            item = {"page": pid, "url": url}
            t = time.perf_counter()
            try:
                data = fetch(url)
                item.update(download_s=round(time.perf_counter()-t, 3), bytes=len(data))
                if len(data)>30_000_000:
                    raise ValueError("Photo exceeds pilot size limit")
                t = time.perf_counter()
                with Image.open(io.BytesIO(data)) as im:
                    item["image_size"] = list(im.size)
                    h = round(im.height * 800 / im.width)
                    pixel_file.write_bytes(im.convert("RGBA").resize((800,h), Image.Resampling.BILINEAR).tobytes())
                p = subprocess.run(["node", str(ROOT/"scripts/sinaiticus-geometry-pilot.mjs"), pid, "800", str(h), str(pixel_file)], capture_output=True, text=True, check=True, timeout=30)
                item.update(json.loads(p.stdout))
                item["processing_s"] = round(time.perf_counter()-t,3)
            except Exception as exc:
                item["error"] = str(exc)
                item.setdefault("download_s",round(time.perf_counter()-t,3))
            # Independent reporting gate: don't equate 49 generated edges
            # with evidence of 48 actual ink lines. Flag weak row support,
            # uncertain gutters, or a very wide crop for visual review.
            support = item.get("row_support",[])
            gutters = item.get("gutter_ratios",[])
            bounds = item.get("column_bounds",[])
            flags = []
            if item.get("full_rows")!=4: flags.append("incomplete fit")
            if len(support)!=4 or min(support,default=0)<42: flags.append("weak row support")
            if gutters and max(gutters)>.2: flags.append("weak gutter")
            if any(b-a>180 for a,b in bounds): flags.append("wide column")
            if item.get("geometry",{}).get("profile") not in (None,"standard"): flags.append("adaptive contrast")
            item["review_flags"]=flags
            rows.append(item)
            print(json.dumps({k:v for k,v in item.items() if k!="geometry"}),flush=True)
    summary = {
      "algorithm":"joint-gutters-adaptive-v2","sample":"independent" if independent else "regression","requested":50 if independent else 10,"attempted":len(rows),
      "downloaded":sum("image_size" in x for x in rows),
      "column_detection_pass":sum("geometry" in x for x in rows),
      "all_four_row_fits_pass":sum(x.get("full_rows")==4 for x in rows),
      "unflagged_full_fits":sum(x.get("full_rows")==4 and not x["review_flags"] for x in rows),
      "flagged_pages":sum(bool(x["review_flags"]) for x in rows),
      "discovery_s":round(discovery,3),
      "download_s":round(sum(x.get("download_s",0) for x in rows),3),
      "processing_s":round(sum(x.get("processing_s",0) for x in rows),3),
      "elapsed_s":round(time.perf_counter()-start,3),
      "warning":"Algorithm confidence is not independent visual verification."
    }
    (OUT/"report.json").write_text(json.dumps({"summary":summary,"pages":rows},indent=2))
    # Review the actual remote photographs with SVG overlays. No photos
    # are uploaded or redistributed in this artifact.
    parts = ['<!doctype html><meta charset="utf-8"><title>Sinaiticus geometry pilot</title><style>body{font:16px system-ui;background:#eee;color:#222}article{display:inline-block;vertical-align:top;width:min(45vw,650px);margin:1em}.photo{position:relative}.photo img{width:100%;display:block}.photo svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}</style><h1>Sinaiticus geometry pilot</h1><p>Codex Sinaiticus Project / Theosis Library · CC BY-NC-SA 3.0. Remote originals, approximate detected column and line edges. Green = fitted rows; orange = estimated rows.</p><pre>'+html.escape(json.dumps(summary,indent=2))+'</pre>']
    for item in sorted(rows,key=lambda x:(not bool(x["review_flags"]),x["page"])):
        parts.append('<article><h2>'+html.escape(item["page"])+'</h2><p>'+html.escape(item.get("error",str(item.get("full_rows",0))+" / 4 fitted columns")+" | "+(", ".join(item["review_flags"]) or "no automated review flags"))+'</p><div class="photo"><img src="'+html.escape(item["url"],quote=True)+'"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none">')
        for c in item.get("geometry",{}).get("columns",[]):
            color = "#13a03b" if c.get("rows") else "#f18d00"
            parts.append(f'<rect x="{c["x"]}" y="{c["top"]}" width="{c["width"]}" height="{c["bottom"]-c["top"]}" fill="none" stroke="{color}" stroke-width="2"/>')
            for y in c.get("rows",[]):
                parts.append(f'<line x1="{c["x"]}" x2="{c["x"]+c["width"]}" y1="{y}" y2="{y}" stroke="{color}" stroke-opacity=".75" stroke-width=".9"/>')
        parts.append('</svg></div></article>')
    (OUT/"review.html").write_text("\n".join(parts))
    print("PILOT SUMMARY",json.dumps(summary),flush=True)
    import os
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as dest:
            dest.write("## Sinaiticus geometry pilot\n\n"+ "\n".join(f"- **{k}:** {v}" for k,v in summary.items())+"\n")

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--independent",action="store_true")
    run(parser.parse_args().independent)
