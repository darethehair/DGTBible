"""Ten-page Sinaiticus geometry benchmark; no production data changes."""
import html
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
    # Six published regression folios from the existing index builder, and
    # the reported John 4 page. Discover other pages from published links.
    chosen = {
      "Q74-1r": "matt-2-Q74_1r_B427.jpg",
      "Q80-1r": "john-1-Q80_1r_B521.jpg",
      "Q80-1v": "john-2-Q80_1v_B522.jpg",
      "Q80-2v": "john-4-Q80_2v_B524.jpg",
      "Q81-3v": "john-17-Q81_3v_B542.jpg",
      "Q81-4r": "john-18-Q81_4r_B543.jpg",
      "Q90-1v": "rev-2-Q90_1v_B678.jpg",
    }
    try:
        catalog = fetch(BASE + "/collections/sinaiticus").decode("utf-8", "replace")
        links = re.findall(r'href=["\x27]([^"\x27]*?/library/verified-sinaiticus-[^"\x27]+)["\x27]', catalog, re.I)
        for book in ("mark", "luke", "romans", "acts", "hebrews", "matthew"):
            match = next((x for x in links if re.search(r"verified-sinaiticus-"+book+r"-\d+", x)), None)
            if not match:
                continue
            url = urljoin(BASE, match)
            if not url.startswith(BASE + "/library/"):
                continue
            try:
                doc = fetch(url).decode("utf-8", "replace")
                for name, quire, folio in PATTERN.findall(doc):
                    pid = f"Q{quire}-{folio}"
                    if pid not in chosen:
                        chosen[pid] = name
                        break
            except Exception as exc:
                print("Discovery skipped", book, str(exc), flush=True)
            if len(chosen) >= 10:
                break
    except Exception as exc:
        print("Discovery unavailable:", str(exc), flush=True)
    return list(chosen.items())[:10]

def run():
    start = time.perf_counter()
    rows = []
    selection = sample()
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
            rows.append(item)
            print(json.dumps({k:v for k,v in item.items() if k!="geometry"}),flush=True)
    summary = {
      "requested":10,"attempted":len(rows),
      "downloaded":sum("image_size" in x for x in rows),
      "column_detection_pass":sum("geometry" in x for x in rows),
      "all_four_row_fits_pass":sum(x.get("full_rows")==4 for x in rows),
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
    for item in rows:
        parts.append('<article><h2>'+html.escape(item["page"])+'</h2><p>'+html.escape(item.get("error",str(item.get("full_rows",0))+" / 4 fitted columns"))+'</p><div class="photo"><img src="'+html.escape(item["url"],quote=True)+'"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none">')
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
    run()
