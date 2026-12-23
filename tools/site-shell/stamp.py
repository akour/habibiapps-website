"""Stamps the shared header and footer (shell.py) into every habibiapps.com and Card Games page.
Run from the repo root after editing shell.py or rebuilding Card Games: python3 tools/site-shell/stamp.py ."""
import re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from shell import header, footer, H
COUNTRIES = [("jordan","Jordan"),("india","India"),("china","China"),("united-states","United States"),("indonesia","Indonesia"),
             ("pakistan","Pakistan"),("nigeria","Nigeria"),("brazil","Brazil"),("bangladesh","Bangladesh"),("russia","Russia")]
GAMEPAGES = {"habibihorde","hexasort","melondrop","mosaicdrop","balanceblast","lattematch","what-came-first"}


def url_of(rel):
    return "/" + (rel[:-len("index.html")] if rel.endswith("index.html") else rel[:-5])


def run(root, ar_paths=None):
  """ar_paths: public paths that have an Arabic copy (default: whatever is under ar/)."""
  root = pathlib.Path(root)
  if ar_paths is None:
    ar_paths = {url_of(p.relative_to(root / "ar").as_posix()) for p in (root / "ar").rglob("*.html")} if (root / "ar").exists() else set()
  n = 0
  for p in sorted(root.rglob('*.html')):
    rel = p.relative_to(root).as_posix()
    if rel.startswith('available-jobs/') or rel.startswith('ar/'): continue
    s = p.read_text()
    if 'class="site-header' not in s and 'class="hb-head"' not in s: continue
    top = rel.split('/')[0]
    section = {"about":"about","services":"services","cardgames":"cards"}.get(top, "")
    current = f"{H}/{top}/" if top in GAMEPAGES else ""
    hd = header(current, section, (H + '/ar/' if rel == '404.html' else H + '/ar' + url_of(rel)) if url_of(rel) in ar_paths else '')
    if top == 'cardgames':
        more = '<nav class="hb-foot-more" aria-label="Card games by country"><a href="https://habibiapps.com/cardgames/">Card games by country:</a>' + ''.join(
            f'<a href="https://habibiapps.com/cardgames/{s_}/">{n_}</a>' for s_, n_ in COUNTRIES) + '</nav>'
        s, k1 = re.subn(r'<div class="wrap">\s*<header class="site-header">.*?</header>', lambda m: hd + '<div class="wrap">', s, count=1, flags=re.S)
        s, k2 = re.subn(r'<footer class="site-footer">.*?</footer>\s*</div>', lambda m: '</div>' + footer(more), s, count=1, flags=re.S)
        if not k1: s, k1 = re.subn(r'<header class="hb-head">.*?</header>', lambda m: hd, s, count=1, flags=re.S)
        if not k2: s, k2 = re.subn(r'<footer class="hb-foot">.*?</footer>', lambda m: footer(more), s, count=1, flags=re.S)
    else:
        s, k1 = re.subn(r'<header class="site-header wrap">.*?</header>', lambda m: hd, s, count=1, flags=re.S)
        s, k2 = re.subn(r'<footer class="site-footer wrap">.*?</footer>', lambda m: footer(), s, count=1, flags=re.S)
        if not k1: s, k1 = re.subn(r'<header class="hb-head">.*?</header>', lambda m: hd, s, count=1, flags=re.S)
        if not k2: s, k2 = re.subn(r'<footer class="hb-foot">.*?</footer>', lambda m: footer(), s, count=1, flags=re.S)
    assert k1 == 1 and k2 == 1, (rel, k1, k2)
    if 'hb-shell.css' not in s:
        s = s.replace('<link rel="stylesheet" href="/assets/hb-site.css">', '<link rel="stylesheet" href="/assets/hb-site.css"><link rel="stylesheet" href="/assets/hb-shell.css">', 1)
        assert 'hb-shell.css' in s, rel
    if '<body id="top">' not in s:
        s = re.sub(r'<body(?![^>]*id=)', '<body id="top"', s, count=1)
    p.write_text(s); n += 1
  print('stamped', n)


if __name__ == '__main__':
    run(sys.argv[1])
