#!/usr/bin/env python3
"""Make a built JS bundle show Arabic on Arabic pages without rebuilding it.
  python3 patch_js.py IN.js OUT.js map.json
map.json: {"`English`": "`العربية`", ...}: exact JavaScript string literals, as they appear in IN.js
(template literals may contain ${...}, which the Arabic must keep). Each one becomes
(document.documentElement.lang==="ar"?ARABIC:ENGLISH), so English pages are unchanged.
Longest keys are replaced first. Fails if a key is not found."""
import json, sys
src, out, mp = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
s = open(src).read()
orig = s
COND = 'document.documentElement.lang==="ar"'
marks = {}
for i, en in enumerate(sorted(mp, key=len, reverse=True)):
    if en not in orig:
        sys.exit(f"not found: {en}")
    if en not in s:  # only inside a longer string that is already done
        continue
    tok = f"\x00{i}\x00"
    marks[tok] = f"({COND}?{mp[en]}:{en})"
    s = s.replace(en, tok)
for tok, rep in marks.items():
    s = s.replace(tok, rep)
open(out, "w").write(s)
print(f"patched {len(mp)} strings -> {out}")
