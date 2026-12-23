#!/usr/bin/env python3
"""Arabic version of habibiapps.com.

The English pages stay the source. Each English page listed in PAGES gets an Arabic copy
under /ar/ with the same path. Text is translated through one dictionary, ar.json, that
maps an English segment to its Arabic. A segment is the text of one block (a heading, a
paragraph, a link, a list item...) with its inline tags written as numbered markers:
<t1>...</t1> for a tag with content, <t2/> for an empty one (br, img, svg). The Arabic
must keep every marker, in any order that reads right.

  python3 tools/i18n/i18n.py extract   # list segments still missing from ar.json (todo.json)
  python3 tools/i18n/i18n.py build     # stamp English pages, write /ar/ pages, sitemap

build fails if any segment of a listed page has no Arabic, so English never leaks into
an Arabic page. After editing an English page, run extract, translate todo.json into
ar.json, then build.
"""
import json, re, sys, copy, pathlib, html as htmlmod
from bs4 import BeautifulSoup, NavigableString, Tag, Comment

import os
HERE = pathlib.Path(__file__).resolve().parent
# Default: habibiapps.com (this repo). Mini Games and Shard Fall are built sites: point I18N_ROOT at the
# unpacked site, I18N_HOST at its address and I18N_PAGES at a JSON list of its pages (see README).
ROOT = pathlib.Path(os.environ.get("I18N_ROOT") or pathlib.Path(__file__).resolve().parents[2])
H = os.environ.get("I18N_HOST", "https://habibiapps.com")
OTHER_SITE = "I18N_ROOT" in os.environ
DICT = HERE / "ar.json"
TODO = HERE / "todo.json"

# English pages (repo paths) that have an Arabic copy at ar/<path>.
PAGES = json.loads(pathlib.Path(os.environ["I18N_PAGES"]).read_text()) if os.environ.get("I18N_PAGES") else [
    "index.html", "about/index.html", "services/index.html", "case-studies/index.html",
    "testimonials/index.html", "ahmed-akour/index.html", "privacy/index.html", "404.html",
    "habibihorde/index.html", "hexasort/index.html", "melondrop/index.html", "mosaicdrop/index.html", "balanceblast/index.html",
    "lattematch/index.html", "what-came-first/index.html", "comment-draft/index.html", "vstream/index.html",
    "humstudio/index.html",
]
EXTRA = HERE / "pages-extra.json"  # more pages (Card Games) added by later batches
if EXTRA.exists() and not os.environ.get("I18N_PAGES"):
    PAGES += json.loads(EXTRA.read_text())

# Pages with an Arabic copy on each Habibi Apps site, so links between sites go to Arabic pages too.
SITES_FILE = HERE / "sites.json"
SITES = json.loads(SITES_FILE.read_text()) if SITES_FILE.exists() else {}

INLINE = {"a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "data", "dfn", "em", "i", "img", "kbd", "mark",
          "q", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var", "wbr", "svg", "picture", "source"}
VOID = {"br", "img", "wbr", "svg", "picture", "source"}
OPAQUE = {"svg", "code", "picture"}  # kept whole, never translated inside
SKIP = {"script", "style", "noscript", "template", "pre", "svg", "textarea", "head"}
ATTRS = ["alt", "title", "aria-label", "placeholder", "aria-description", "data-title", "data-text",
         "data-intro", "data-label", "data-heading", "data-button", "data-eyebrow", "data-body"]
META = {"description", "twitter:title", "twitter:description", "og:title", "og:description", "og:image:alt"}
LD_KEYS = {"description", "headline", "text", "name", "caption", "alternativeHeadline", "abstract"}
LD_KEEP_TYPES = {"Organization", "Person", "Country", "PostalAddress", "ContactPoint", "Occupation"}
LATIN = re.compile(r"[A-Za-z]")


def path_url(rel):
    """repo path -> public URL path ('about/index.html' -> '/about/')."""
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[:-len("index.html")]
    return "/" + rel[:-5] if rel.endswith(".html") else "/" + rel


def ar_rel(rel):
    return "ar/" + rel


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


def is_inline(node):
    if isinstance(node, NavigableString):
        return not isinstance(node, Comment)
    if not isinstance(node, Tag) or node.name not in INLINE:
        return False
    if node.get("translate") == "no":
        return True
    if node.name in OPAQUE:
        return True
    return all(is_inline(c) or isinstance(c, Comment) for c in node.children)


def open_tag(t):
    attrs = "".join(f' {k}="{htmlmod.escape(" ".join(v) if isinstance(v, list) else str(v), quote=True)}"' for k, v in t.attrs.items())
    return f"<{t.name}{attrs}>"


class Run:
    """A run of inline nodes inside one block, turned into a marker template."""

    def __init__(self, nodes):
        self.nodes = nodes
        self.tags = {}
        self.n = 0
        self.key = norm(self._tpl(nodes))

    def _tpl(self, nodes):
        out = ""
        for nd in nodes:
            if isinstance(nd, Comment):
                continue
            if isinstance(nd, NavigableString):
                out += htmlmod.escape(str(nd), quote=False)
                continue
            self.n += 1
            i = self.n
            self.tags[i] = nd
            if nd.name in VOID or nd.name in OPAQUE or nd.get("translate") == "no" or not list(nd.children):
                out += f"<t{i}/>"
            else:
                out += f"<t{i}>" + self._tpl(list(nd.children)) + f"</t{i}>"
        return out

    def render(self, ar):
        def rep(m):
            close, i, selfc = m.group(1), int(m.group(2)), m.group(3)
            t = self.tags.get(i)
            if t is None:
                raise ValueError(f"marker t{i} not in English: {self.key!r}")
            if selfc:
                return str(t)
            return f"</{t.name}>" if close else open_tag(t)
        return re.sub(r"<(/?)t(\d+)(/?)>", rep, ar)


def runs(el, acc):
    """Collect translatable inline runs under element el."""
    if not isinstance(el, Tag) or el.name in SKIP or el.get("translate") == "no":
        return
    cur = []
    for c in list(el.children):
        if is_inline(c):
            cur.append(c)
        else:
            flush(cur, acc)
            cur = []
            if isinstance(c, Tag):
                runs(c, acc)
    flush(cur, acc)


def flush(cur, acc):
    if not cur:
        return
    text = "".join(str(n) if isinstance(n, NavigableString) else n.get_text() for n in cur)
    if not LATIN.search(text):
        return
    # an inline wrapper whose only job is a link/emphasis still counts: one segment
    r = Run(cur)
    if LATIN.search(re.sub(r"</?t\d+/?>", "", r.key)):
        acc.append(r)


def ld_walk(obj, fn, keep=False):
    if isinstance(obj, list):
        return [ld_walk(x, fn, keep) for x in obj]
    if isinstance(obj, dict):
        t = obj.get("@type")
        types = set(t if isinstance(t, list) else [t]) if t else set()
        k2 = keep or bool(types & LD_KEEP_TYPES)
        out = {}
        for k, v in obj.items():
            if isinstance(v, str) and k in LD_KEYS and not k2 and LATIN.search(v):
                out[k] = fn(v)
            elif isinstance(v, (dict, list)):
                out[k] = ld_walk(v, fn, k2)
            else:
                out[k] = v
        return out
    return obj


LD_AR_PATHS = set()


def ld_urls(obj, en_url, ar_url, keep=False):
    """Point the page's own nodes (WebPage, breadcrumbs...) at the Arabic URL; Organization/Person stay."""
    if isinstance(obj, list):
        return [ld_urls(x, en_url, ar_url, keep) for x in obj]
    if isinstance(obj, dict):
        t = obj.get("@type")
        types = set(t if isinstance(t, list) else [t]) if t else set()
        k2 = keep or bool(types & LD_KEEP_TYPES)
        out = {}
        for k, v in obj.items():
            if not k2 and k in ("url", "@id", "item", "mainEntityOfPage") and isinstance(v, str) and (v == en_url or v.startswith(en_url + "#")):
                out[k] = ar_url + v[len(en_url):]
            elif not k2 and k in ("url", "item") and isinstance(v, str) and v.startswith(H + "/") and LD_AR_PATHS:
                out[k] = ar_url_for(v, LD_AR_PATHS)
            else:
                out[k] = ld_urls(v, en_url, ar_url, k2)
        if not k2 and types & {"WebPage", "AboutPage", "ProfilePage", "CollectionPage", "FAQPage", "ContactPage", "WebSite"}:
            out["inLanguage"] = "ar"
        return out
    return obj


def segments(soup):
    """Yield (key, setter) for every translatable string in the page."""
    out = []
    if soup.title and soup.title.string and LATIN.search(soup.title.string):
        t = soup.title
        out.append((norm(t.string), lambda v, t=t: t.string.replace_with(v)))
    for m in soup.find_all("meta"):
        nm = m.get("name") or m.get("property")
        if nm in META and m.get("content") and LATIN.search(m["content"]):
            out.append((norm(m["content"]), lambda v, m=m: m.__setitem__("content", v)))
    for s in soup.find_all("script", type="application/ld+json"):
        try:
            data = json.loads(s.string)
        except Exception:
            continue
        keys = []
        ld_walk(data, lambda v: keys.append(norm(v)) or v)
        for k in keys:
            out.append((k, None))

        def setld(d, s=s, data=data):
            s.string.replace_with(json.dumps(ld_walk(data, lambda v: d[norm(v)]), ensure_ascii=False, separators=(",", ":")))
        out.append(("\0ld", setld))
    body = soup.body or soup
    for el in body.find_all(True):
        if el.find_parent(lambda p: p.name in SKIP or p.get("translate") == "no"):
            continue
        for a in ATTRS:
            v = el.get(a)
            if isinstance(v, str) and LATIN.search(v) and el.name not in ("script", "style", "svg"):
                out.append((norm(v), lambda val, el=el, a=a: el.__setitem__(a, val)))
        if el.name == "input" and el.get("type") in ("submit", "button") and el.get("value"):
            out.append((norm(el["value"]), lambda val, el=el: el.__setitem__("value", val)))
    acc = []
    runs(body, acc)
    for r in acc:
        out.append((r.key, ("run", r)))
    return out


def load(rel):
    return BeautifulSoup((ROOT / rel).read_text(), "html.parser")


def extract():
    d = json.loads(DICT.read_text()) if DICT.exists() else {}
    todo, seen = {}, set()
    for rel in PAGES:
        soup = load(rel)
        for k, setter in segments(soup):
            if k == "\0ld" or k in d or k in seen:
                continue
            seen.add(k)
            todo.setdefault(rel, []).append(k)
    TODO.write_text(json.dumps(todo, ensure_ascii=False, indent=1))
    n = sum(len(v) for v in todo.values())
    print(f"{n} segments to translate in {len(todo)} pages -> {TODO}")
    return n


# ---------- links ----------

def ar_url_for(href, ar_paths):
    """English link -> Arabic link when that page has an Arabic copy (on this site or another), else unchanged."""
    m = re.match(r"^(https://[a-z0-9.-]+)?(/[^#?]*)?([?#].*)?$", href or "")
    if not m or not (m.group(1) or (href or "").startswith("/")):
        return href
    host = m.group(1) or H
    p = m.group(2) or "/"
    if p.startswith("/ar/") or p == "/ar" or p.startswith("/assets/") or "." in p.rsplit("/", 1)[-1]:
        return href
    paths = ar_paths if host == H else set(SITES.get(host, []))
    if p in paths and p != "/404":
        return f"{host}/ar{p}{m.group(3) or ''}"
    return href


def absolute(u, base):
    """A relative link on the English page, made absolute so it still works one folder deeper under /ar/."""
    if not u or re.match(r"^([a-z][a-z0-9+.-]*:|//|/|#)", u, re.I):
        return u
    from urllib.parse import urljoin
    full = urljoin(base, u)
    return full[len(H):] if full.startswith(H + "/") else full


LANG_BOOT = ("<script>(function(){try{var m=document.cookie.match(/(?:^|;\\s*)hb-lang=(ar|en)/);"
             "if(!m||m[1]===document.documentElement.lang)return;"
             "var l=document.querySelector('link[rel=alternate][hreflang='+m[1]+']');"
             "if(l&&!/[?&]app=1/.test(location.search))location.replace(l.href+location.hash)}catch(e){}})()</script>")


def head_links(soup, en_url, ar_url):
    head = soup.head
    for l in head.find_all("link", rel="alternate"):
        if l.get("hreflang"):
            l.decompose()
    for s in head.find_all("script"):
        if s.string and "hb-lang=" in s.string:
            s.decompose()
    for hl, u in (("en", en_url), ("ar", ar_url), ("x-default", en_url)):
        t = soup.new_tag("link", rel="alternate", hreflang=hl, href=u)
        head.append(t)
    head.append(BeautifulSoup(LANG_BOOT, "html.parser"))


def lang_switch(soup, to, href):
    a = soup.find("a", class_="hb-lang")
    if not a:
        return
    a["href"] = href
    a["hreflang"] = to
    a["lang"] = to
    a["data-lang"] = to
    a["translate"] = "no"
    a.string = "العربية" if to == "ar" else "English"


def build():
    d = json.loads(DICT.read_text())
    ar_paths = {path_url(r) for r in PAGES}
    LD_AR_PATHS.update(ar_paths)
    # 1. stamp English pages (shared header with the language switch)
    if not OTHER_SITE:
        sys.path.insert(0, str(ROOT / "tools" / "site-shell"))
        import stamp  # noqa: stamps header/footer, switch only where an Arabic copy exists
        stamp.run(ROOT, ar_paths)
    missing = {}
    for rel in PAGES:
        en_url = H + path_url(rel)
        ar_url = H + "/ar" + path_url(rel)
        if rel == "404.html":  # served at any missing address: switch goes home, no hreflang
            en_url, ar_url = H + "/", H + "/ar/"
        # English page: hreflang + language cookie boot
        src = (ROOT / rel).read_text()
        if rel == "404.html":
            src = re.sub(r'<link rel="alternate" hreflang="[^"]+" href="[^"]*"/?>', "", src)
        else:
          src = re.sub(r'<link rel="alternate" hreflang="[^"]+" href="[^"]*"/?>', "", src)
          src = re.sub(r"<script>\(function\(\)\{try\{var m=document\.cookie\.match\(/\(\?:\^\|;\\s\*\)hb-lang=.*?</script>", "", src)
          tags = "".join(f'<link rel="alternate" hreflang="{hl}" href="{u}">' for hl, u in (("en", en_url), ("ar", ar_url), ("x-default", en_url)))
          src = src.replace("</head>", tags + LANG_BOOT + "</head>", 1)
        (ROOT / rel).write_text(src)
        # Arabic page
        soup = load(rel)
        segs = segments(soup)
        miss = [k for k, s in segs if k != "\0ld" and k not in d]
        if miss:
            missing[rel] = miss
            continue
        for k, s in segs:
            if s is None:
                continue
            if k == "\0ld":
                s(d)
            elif isinstance(s, tuple):
                r = s[1]
                frag = BeautifulSoup(r.render(d[k]), "html.parser")
                first = r.nodes[0]
                lead = " " if isinstance(first, NavigableString) and str(first)[:1].isspace() else ""
                if lead:
                    first.insert_before(lead)
                for c in list(frag.contents):
                    first.insert_before(c)
                for nd in r.nodes:
                    nd.extract()
            else:
                s(d[k])
        h = soup.find("html")
        h["lang"] = "ar"
        h["dir"] = "rtl"
        for l in soup.find_all("link", rel="canonical"):
            l["href"] = ar_url
        for m in soup.find_all("meta", property="og:url"):
            m["content"] = ar_url
        if not soup.find("meta", property="og:locale"):
            soup.head.append(soup.new_tag("meta", property="og:locale", content="ar_AR"))
        for s in soup.find_all("script", type="application/ld+json"):
            s.string.replace_with(json.dumps(ld_urls(json.loads(s.string), en_url, ar_url), ensure_ascii=False, separators=(",", ":")))
        for a in soup.find_all(["a", "link"], href=True):
            if a.name == "link" and a.get("rel") and ("canonical" in a["rel"] or "alternate" in a["rel"]):
                continue
            a["href"] = ar_url_for(absolute(a["href"], en_url), ar_paths)
        for el in soup.find_all(["script", "img", "source", "iframe", "audio", "video"], src=True):
            el["src"] = absolute(el["src"], en_url)
        for el in soup.find_all(["img", "source"], srcset=True):
            el["srcset"] = ", ".join(" ".join([absolute(x.split()[0], en_url)] + x.split()[1:]) for x in el["srcset"].split(","))
        for f in soup.find_all("form", action=True):
            f["action"] = ar_url_for(f["action"], ar_paths)
        core = soup.find("script", src=re.compile(r"/cardgames/assets/core\.js"))
        if core:  # card games: Arabic game text (cardgames/assets/ar.js) loads before the engine
            core["src"] = re.sub(r"\?v=\d+", "", core["src"]) + "?v=5"
            core.insert_before(soup.new_tag("script", src="/cardgames/assets/ar.js?v=1", defer=""))
        soup.head.append(soup.new_tag("link", rel="stylesheet", href=os.environ.get("I18N_AR_CSS", "/assets/hb-ar.css?v=3")))
        lang_switch(soup, "en", en_url)
        out = ROOT / ar_rel(rel)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(str(soup))
    if missing:
        TODO.write_text(json.dumps(missing, ensure_ascii=False, indent=1))
        n = sum(len(v) for v in missing.values())
        sys.exit(f"build stopped: {n} segments without Arabic in {list(missing)} (see todo.json)")
    SITES[H] = sorted(p for p in ar_paths if p != "/404")
    SITES_FILE.write_text(json.dumps(SITES, indent=0))
    if (ROOT / "sitemap.xml").exists():
        sitemap(ar_paths)
    print(f"built {len(PAGES)} Arabic pages")


def sitemap(ar_paths):
    sm = ROOT / "sitemap.xml"
    s = sm.read_text()
    if "xmlns:xhtml" not in s:
        s = s.replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
                      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"', 1)
    s = re.sub(r"\s*<url>\s*<loc>" + re.escape(H) + r"/ar/.*?</url>", "", s, flags=re.S)
    s = re.sub(r"\s*<xhtml:link [^>]*/>", "", s)

    def alts(p):
        return (f'<xhtml:link rel="alternate" hreflang="en" href="{H}{p}"/>'
                f'<xhtml:link rel="alternate" hreflang="ar" href="{H}/ar{p}"/>'
                f'<xhtml:link rel="alternate" hreflang="x-default" href="{H}{p}"/>')

    def add(m):
        loc = m.group(1)
        p = loc[len(H):] or "/"
        if p in ar_paths and p != "/404":
            return m.group(0).replace("</url>", alts(p) + "</url>", 1)
        return m.group(0)
    s = re.sub(r"<url>\s*<loc>(" + re.escape(H) + r"[^<]*)</loc>.*?</url>", add, s, flags=re.S)
    extra = "".join(f"\n  <url><loc>{H}/ar{p}</loc>{alts(p)}</url>" for p in sorted(ar_paths) if p != "/404")
    s = s.replace("</urlset>", extra + "\n</urlset>")
    sm.write_text(s)


if __name__ == "__main__":
    {"extract": extract, "build": build}[sys.argv[1]]()
