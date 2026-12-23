"""Shared Habibi Apps header and footer HTML. Used to stamp every page of habibiapps.com
and Card Games, and copied for Mini Games and Shard Fall."""
H = "https://habibiapps.com"
MARK = ('<span class="hb-mark" aria-hidden="true"><svg viewBox="0 0 64 64" focusable="false">'
        '<rect width="64" height="64" rx="17" fill="#c44c34"/>'
        '<path d="M19 13h9v19c3-4 6-6 11-6 8 0 12 5 12 13v13h-9V40c0-5-2-7-6-7-5 0-8 4-8 10v9h-9z" fill="#f5f3ec"/>'
        '<path d="M41 9h13v13M54 9 42 21" stroke="#f5f3ec" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        '</svg></span>')
BRAND = f'<a class="hb-brand" href="{H}/" aria-label="Habibi Apps home" translate="no">{MARK}habibi<span class="hb-light">apps</span></a>'
PLAY_NOW = [
    ("Shard Fall", "https://shardfall.habibiapps.com/", "Browser"),
    ("Habibi Horde", f"{H}/habibihorde/", "Browser"),
    ("Melon Drop", f"{H}/melondrop/", "Browser"),
    ("Hexa Sort", f"{H}/hexasort/", "Browser"),
    ("Void Stack", "https://play.google.com/store/apps/details?id=com.oneapps.voidstack", "Android"),
    ("Habibi, Run!", "https://play.google.com/store/apps/details?id=com.oneapps.habibirun", "Android"),
]
SOON = [
    ("Mosaic Drop", f"{H}/mosaicdrop/"),
    ("Balance Blast", f"{H}/balanceblast/"),
    ("3 Match Latte", f"{H}/lattematch/"),
    ("What Came First?", f"{H}/what-came-first/"),
]
TOP = [
    ("mini", "Mini Games", "https://minigames.habibiapps.com/"),
    ("cards", "Card Games", f"{H}/cardgames/"),
    ("services", "Growth studio", f"{H}/services/"),
    ("about", "About", f"{H}/about/"),
]
SWITCH = ('<div class="hb-switch" role="group" aria-label="Look"><button type="button" data-look="calm" aria-pressed="true">Calm</button>'
          '<button type="button" data-look="neon" aria-pressed="false">Neon Night</button></div>')


def cur(url, current):
    return ' aria-current="page"' if current and url == current else ''


def games_menu(current=""):
    out = f'<details class="nav-games"><summary>Our games</summary><div class="nav-menu"><a class="nav-all" href="{H}/#games">All our games</a>'
    out += '<span class="nav-group">Play now</span>'
    for name, url, tag in PLAY_NOW:
        ext = ' target="_blank" rel="noopener"' if "play.google" in url else ''
        out += f'<a href="{url}"{ext}{cur(url, current)}>{name}<span class="nav-tag">{tag}</span></a>'
    out += '<span class="nav-group">Coming soon</span>'
    for name, url in SOON:
        out += f'<a href="{url}"{cur(url, current)}>{name}<span class="nav-soon">Soon</span></a>'
    return out + '</div></details>'


def lang_link(href):
    """Language switch to the Arabic copy of this page (English pages only; the Arabic build swaps it)."""
    if not href:
        return ''
    return f'<a class="hb-lang" href="{href}" hreflang="ar" lang="ar" data-lang="ar" translate="no">العربية</a>'


def header(current="", section="", ar_href=""):
    nav = games_menu(current)
    for key, name, url in TOP:
        nav += f'<a href="{url}"{" aria-current=\"page\"" if key == section else ""}>{name}</a>'
    nav += f'<a class="nav-contact" href="{H}/#contact">Let’s talk <span aria-hidden="true">↗</span></a>'
    return ('<header class="hb-head"><div class="hb-wrap hb-head-in">' + BRAND +
            f'<nav class="hb-nav" id="hb-nav" aria-label="Main navigation">{nav}</nav>' + lang_link(ar_href) + SWITCH +
            '<button type="button" class="hb-menu-btn" aria-expanded="false" aria-controls="hb-nav"><span class="hb-bars" aria-hidden="true"><i></i></span>Menu</button>'
            '</div></header>')


def footer(more=""):
    cols = [
        ("Play", [("Shard Fall", "https://shardfall.habibiapps.com/"), ("Mini Games", "https://minigames.habibiapps.com/"),
                  ("Card Games", f"{H}/cardgames/"), ("Habibi Horde", f"{H}/habibihorde/"),
                  ("Melon Drop", f"{H}/melondrop/"), ("Hexa Sort", f"{H}/hexasort/"), ("All our games", f"{H}/#games")]),
        ("Habibi Apps", [("About the studio", f"{H}/about/"), ("Growth studio", f"{H}/services/"), ("Selected work", f"{H}/case-studies/"),
                         ("Client feedback", f"{H}/testimonials/"), ("Ahmed Akour", f"{H}/ahmed-akour/")]),
        ("Get in touch", [("akour@habibiapps.com", "mailto:akour@habibiapps.com"), ("Let’s talk", f"{H}/#contact"),
                          ("LinkedIn ↗", "https://www.linkedin.com/in/akour/")]),
        ("Privacy", [("Privacy notice", f"{H}/privacy/"), ("Privacy choices", f"{H}/privacy/#privacy-settings"), ("Company details", f"{H}/about/#company")]),
    ]
    html = '<footer class="hb-foot"><div class="hb-wrap">' + more
    html += f'<div class="hb-foot-top">{BRAND}<p>Small studio. A world of possibilities.</p></div><div class="hb-foot-cols">'
    for title, links in cols:
        lis = ''
        for name, url in links:
            extra = ' target="_blank" rel="noopener"' if url.startswith("https://www.linkedin") else ''
            extra += ' data-privacy-settings' if url.endswith("#privacy-settings") else ''
            lis += f'<li><a href="{url}"{extra}>{name}</a></li>'
        html += f'<div><p class="hb-foot-h">{title}</p><ul>{lis}</ul></div>'
    html += '</div><div class="hb-foot-bottom"><span>© 2026 Habibi Apps · Made in Jordan, for everywhere.</span><a href="#top">Back to top ↑</a></div></div></footer>'
    return html
