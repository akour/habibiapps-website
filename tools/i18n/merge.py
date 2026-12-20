#!/usr/bin/env python3
"""Merge translations into ar.json.
  python3 tools/i18n/merge.py PAGE chunk.json
chunk.json is a JSON list of Arabic strings, one per segment of todo.json[PAGE], same order.
Or a JSON object {english: arabic}. Checks that every marker is kept."""
import json, re, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
d = json.loads((HERE / "ar.json").read_text()) if (HERE / "ar.json").exists() else {}
todo = json.loads((HERE / "todo.json").read_text())
page, chunk = sys.argv[1], json.loads(pathlib.Path(sys.argv[2]).read_text())
if isinstance(chunk, list):
    keys = todo[page]
    assert len(keys) == len(chunk), f"{page}: {len(keys)} segments, {len(chunk)} translations"
    pairs = zip(keys, chunk)
else:
    pairs = chunk.items()
mk = lambda s: sorted(re.findall(r"</?t\d+/?>", s))
bad = 0
for en, ar in pairs:
    if mk(en) != mk(ar):
        print("MARKERS DIFFER:", en, "=>", ar); bad += 1; continue
    d[en] = ar
(HERE / "ar.json").write_text(json.dumps(d, ensure_ascii=False, indent=0, sort_keys=True))
print(f"merged, {bad} bad, dict size {len(d)}")
