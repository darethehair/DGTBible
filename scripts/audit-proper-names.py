#!/usr/bin/env python3
"""Read-only proper-name inventory and candidate audit; not linguistic certification."""
import argparse
import collections
import json
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAYERS = ("literal", "direct")
def norm(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s.casefold())
                   if unicodedata.category(c).startswith("L")).replace("ς", "σ")
def words(s):
    return re.findall(r"[^\W\d_]+", s.casefold(), re.UNICODE)
def phrase_in(text, phrase):
    a, b = words(text), words(phrase)
    return bool(b) and any(a[i:i+len(b)] == b for i in range(len(a)-len(b)+1))
def name_morph(morph, lang):
    m = morph or ""
    return (m.startswith("Np") or m.startswith(("HNp","ANp"))) if lang in ("hbo","arc") else (
        "PROPER" in m.upper() or (m.startswith("N-") and m.endswith(("-P", "-L"))))
def nt_rows(root):
    for p in sorted((root/"data").glob("*/*.json")):
        if not p.stem.isdigit():
            continue
        data = json.loads(p.read_text(encoding="utf-8"))
        for v in data["verses"]:
            a = v["alignment"]
            for n, t in enumerate(a["greek"], 1):
                ids = set(t.get("ids", []))
                if not ids:
                    continue
                yield dict(ref=f"{data['book']} {data['chapter']}:{v['v']}", source_id=f"{p.relative_to(root)}:{v['v']}:{n}",
                           language="grc", surface=t["text"], lemma=t.get("strongs") or "", morph=t.get("morph") or "",
                           literal=" ".join(x["text"] for x in a["literal"] if ids.intersection(x.get("ids", []))),
                           direct=" ".join(x["text"] for x in a["dgt"] if ids.intersection(x.get("ids", []))))
def ot_rows(path):
    data = json.loads(path.read_text(encoding="utf-8"))
    for v in data["verses"]:
        links = collections.defaultdict(list)
        tokens = {layer: {t["id"]: t["surface"] for t in v["layers"][layer]["tokens"]} for layer in LAYERS}
        for e in v["edges"]:
            layer = e["target_layer"]
            if layer not in LAYERS:
                continue
            text = " ".join(tokens[layer][i] for i in e["target_ids"])
            for i in e["source_ids"]:
                links[i,layer].append(text)
        for w in v["source_tokens"]:
            for c in w["components"]:
                yield dict(ref=v["native_reference"],source_id=c["id"],edition=v["id"].split("/")[1],
                           language=w["language"],surface=c["surface"],lemma=c.get("lemma_id") or "",
                           morph=c.get("morphology") or "",**{l:" ".join(links[c["id"],l]) for l in LAYERS})
def audit(rows, dictionary):
    index = collections.defaultdict(list)
    for e in dictionary["entries"]:
        for lang, field in (("grc","greek"),("hbo","hebrew"),("arc","aramaic")):
            for form in e.get(field, []):
                index[lang,norm(form)].append(e)
    # NT Strong identifiers disambiguate inflected forms; preserve suffixes in inventory.
    strong = {"G1138":"David","G0011":"Abraham","G3475":"Moses","G2384":"Jacob","G4672":"Solomon",
              "G2414":"Jerusalem","G2419":"Jerusalem","G0125":"Egypt","G2424":"Jesus/Joshua",
              "G3972":"Paul","G4074":"Peter","G2491":"John","G4091":"Pilate","G4613":"Simon",
              "G2243":"Elijah","G0921":"Barnabas","G2264":"Herod","G3137":"Mary/Miriam",
              "G5095":"Timothy","G2455":"Judah/Judas/Jude","G2268":"Isaiah","G2385":"James/Jacob",
              "G2464":"Isaac","G5376":"Philip","G4569":"Saul","G2501":"Joseph","G5103":"Titus",
              "G0406":"Andrew","G0076":"Adam","G2197":"Zechariah","G2495":"Jonah"}
    by_name = {e["english"]:e for e in dictionary["entries"]}
    inventory = collections.defaultdict(collections.Counter)
    cases, occurrences = [], []
    counts = collections.Counter()
    for r in rows:
        counts["source_components"] += 1
        lang, lemma = r["language"],r["lemma"]
        candidates = index.get((lang,norm(r["surface"])),[]) or index.get((lang,norm(lemma.removeprefix("pilot-grc:"))),[])
        m = re.match(r"G\d{4}",lemma)
        if m and m[0] in strong:
            name = strong[m[0]]
            resolved = [by_name[n] for n in name.split("/") if n in by_name]
            if resolved:
                candidates = resolved
        if lemma in {"oshb:3068", "oshb:3069"}:
            counts["divine_name_excluded"] += 1
            continue
        # Common-noun homographs are review candidates, not name corrections.
        if not candidates and not name_morph(r["morph"],lang):
            continue
        counts["candidate_occurrences"] += 1
        key = (lang,lemma or norm(r["surface"]))
        forms = (r["literal"],r["direct"])
        inventory[key][forms] += 1
        names = sorted({e["english"] for e in candidates})
        flags = []
        for layer in LAYERS:
            text = r[layer]
            if candidates:
                if any(phrase_in(text,alias) for e in candidates for alias in e.get("english_variants_to_review",[]) if not any(norm(alias)==norm(n) for n in names)):
                    flags.append(layer+":nonstandard-alias")
                elif not any(phrase_in(text,n) for n in names):
                    flags.append(layer+":expected-name-not-found")
            if not text:
                flags.append(layer+":no-aligned-text")
        if len(names)>1 or any(e.get("context") for e in candidates):
            flags.append("context-dependent-identity")
        if not names:
            counts["unmapped_occurrences"] += 1
        else:
            counts["dictionary_matched_occurrences"] += 1
        item = dict(r,expected=names,flags=flags)
        occurrences.append(item)
        if flags:
            cases.append(item)
            counts.update(flags)
    groups = [{"language":lang,"lemma":lemma,"occurrences":sum(c.values()),
               "renderings":[{"literal":l,"direct":d,"count":n} for (l,d),n in c.most_common()]}
              for (lang,lemma),c in sorted(inventory.items())]
    return dict(status="automated review candidates only; no automatic correction",counts=dict(counts),
                groups=groups,occurrences=occurrences,review=cases)
def self_test():
    dictionary={"entries":[{"english":"David","greek":["Δαυείδ"],"english_variants_to_review":["Dauid"]},
                           {"english":"Jesus","greek":["Ἰησοῦς"],"context":"identity"},
                           {"english":"Joshua","greek":["Ἰησοῦς"],"context":"identity"}]}
    rows=[dict(ref="Ps 8:1",source_id="a",language="grc",surface="Δαυείδ",lemma="pilot-grc:Δαυείδ",
               morph="N.PROPER.INDECL",literal="Dauid",direct="for David"),
          dict(ref="Matt 1:1",source_id="b",language="grc",surface="Δαυὶδ",lemma="G1138",morph="N-GSM-P",literal="David",direct="David"),
          dict(ref="Heb 4:8",source_id="c",language="grc",surface="Ἰησοῦς",lemma="G2424",morph="N-NSM-P",literal="Joshua",direct="Joshua")]
    r=audit(rows,dictionary)
    assert r["counts"]["candidate_occurrences"]==3
    assert r["counts"]["literal:nonstandard-alias"]==1
    assert r["counts"]["context-dependent-identity"]==1
    assert len(r["review"])==2
    assert name_morph("Np","hbo") and not name_morph("Nc","hbo")
    assert name_morph("N-ASF-L","grc") and not name_morph("N-NSM","grc")
    assert not phrase_in("Davidson","David") and phrase_in("David's","David")
    print("Proper-name audit fixtures passed")
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--ot-build",type=Path)
    p.add_argument("--root",type=Path,default=ROOT)
    p.add_argument("--output",type=Path,default=Path("proper-name-audit.json"))
    p.add_argument("--self-test",action="store_true")
    a=p.parse_args()
    self_test()
    if a.self_test: return
    result=audit(ot_rows(a.ot_build) if a.ot_build else nt_rows(a.root),
                 json.loads((a.root/"proper-names.json").read_text(encoding="utf-8")))
    result["revision"]=subprocess.check_output(["git","-C",str(a.root),"rev-parse","HEAD"],text=True).strip()
    a.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(result["counts"],indent=2))
    print("Distinct lemma groups:",len(result["groups"]))
    print("Distinct alias-flagged source occurrences:",sum(any("nonstandard-alias" in f for f in x["flags"]) for x in result["review"]))
    for item in [x for x in result["review"] if any("expected-name-not-found" in f for f in x["flags"])][:15]:
        print("Mismatch candidate:", item["ref"], item["surface"], item["literal"], item["direct"], item["expected"])
    for item in [x for x in result["review"] if any("nonstandard-alias" in f for f in x["flags"])][:25]:
        print(item["ref"],item["surface"],item["literal"],item["direct"],item["expected"])
if __name__=="__main__":
    main()
