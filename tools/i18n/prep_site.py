#!/usr/bin/env python3
"""Get a built game site (Mini Games, Shard Fall) ready for its Arabic copy, before i18n.py build:
copies the shared header styles and Arabic fonts in, adds the English / العربية switch to every page
header, keeps the logo out of translation, and makes hb-shell.js remember the language.
  python3 prep_site.py SITE_ROOT PAGES.json [OLD_BUNDLE NEW_BUNDLE]"""
import json, re, sys, shutil, pathlib
REPO = pathlib.Path(__file__).resolve().parents[2]
root = pathlib.Path(sys.argv[1]); pages = json.loads(pathlib.Path(sys.argv[2]).read_text())
host = sys.argv[5] if len(sys.argv) > 5 else ""
shutil.copy(REPO / "assets/hb-shell.css", root / "hb-shell.css")
fonts = root / "fonts"; fonts.mkdir(exist_ok=True)
for f in (REPO / "assets/fonts").iterdir():
    shutil.copy(f, fonts / f.name)
(root / "hb-ar.css").write_text((REPO / "assets/hb-ar.css").read_text().replace("/assets/fonts/", "/fonts/"))
js = (root / "hb-shell.js").read_text()
if "hb-lang" not in js:
    js = js.replace("  if (window.matchMedia) {", """  // Language switch (.hb-lang): remembered for every habibiapps.com site, like the look.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a.hb-lang[data-lang]');
    if (!a) return;
    var dom = /(^|\\.)habibiapps\\.com$/.test(location.hostname) ? '; domain=.habibiapps.com' : '';
    document.cookie = 'hb-lang=' + a.getAttribute('data-lang') + '; path=/; max-age=31536000; SameSite=Lax' + dom;
  });
  if (window.matchMedia) {""", 1)
    assert "hb-lang" in js
    (root / "hb-shell.js").write_text(js)
for rel in pages:
    p = root / rel; s = p.read_text()
    if len(sys.argv) > 4:
        s = s.replace(sys.argv[3], sys.argv[4])
    s = s.replace('<a class="hb-brand" href="https://habibiapps.com/" aria-label="Habibi Apps home">',
                  '<a class="hb-brand" href="https://habibiapps.com/" aria-label="Habibi Apps home" translate="no">')
    s = re.sub(r'<a class="hb-lang"[^>]*>[^<]*</a>', '', s)
    url = "/" if rel == "404.html" else "/" + rel[:-len("index.html")]
    link = f'<a class="hb-lang" href="{host}/ar{url}" hreflang="ar" lang="ar" data-lang="ar" translate="no">العربية</a>'
    s, n = re.subn(r'(<div class="hb-switch")', link + r'\1', s, count=1)
    assert n == 1, rel
    s = s.replace('href="/hb-shell.css"', 'href="/hb-shell.css?v=2"').replace('src="/hb-shell.js"', 'src="/hb-shell.js?v=2"')
    p.write_text(s)
print("prepared", len(pages), "pages")
