"""Read-only MorphGNT evidence for unresolved NT lexical occurrences.
MorphGNT SBLGNT v6.12, James Tauber et al., CC BY-SA 3.0 morphology.
No Strong IDs are inferred; no protected files are written.
"""
import json
import importlib.util
from collections import defaultdict, Counter
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("concordance", ROOT/"scripts/build-concordance.py")
c = importlib.util.module_from_spec(spec)
spec.loader.exec_module(c)
source = Path(sys.argv[1])
revision = subprocess.check_output(["git","-C",str(source),"rev-parse","HEAD"],text=True).strip()
books = c.read(ROOT/"data/books.json")["books"]
files = sorted(source.glob("*-morphgnt.txt"))
assert len(files) == len(books) == 27
verses = defaultdict(list)
for book, path in zip(books,files):
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        ref,pos,parse,text,word,norm,lemma = line.split()
        assert int(ref[:2]) == int(path.name[:2])-60
        verses[(book["slug"],int(ref[2:4]),int(ref[4:6]))].append((word,pos,parse,lemma))
audit = c.read(ROOT/"lexical-coverage-audit.json")
rows = []
counts = Counter()
for gap in audit["gaps"]:
    slug, ref = gap["ref"].split()
    ch,v = map(int,ref.split(":"))
    src = verses.get((slug,ch,v),[])
    a = [c.form(x) for x in gap["greek"]]
    b = [c.form(x[0]) for x in src]
    pairs = dict(c.forced_matches(a,b))
    for i,word,*_ in gap["missing"]:
        j = pairs.get(i)
        evidence = src[j] if j is not None else None
        status = "exact-verse" if evidence and a == b else "partial-candidate" if evidence else "unresolved"
        counts[status] += 1
        rows.append({"ref":gap["ref"],"position":i,"word":word,"status":status,"evidence":evidence,"sourcePosition":j})
print("INDEPENDENT EVIDENCE",dict(counts))
(ROOT/"lexical-independent-evidence.json").write_text(json.dumps({"source":"MorphGNT SBLGNT v6.12","revision":revision,"license":"CC BY-SA 3.0 (morphology)","counts":dict(counts),"rows":rows},ensure_ascii=False,indent=2),encoding="utf-8")
