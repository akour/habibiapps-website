#!/usr/bin/env python3
"""Builds the Card Games by Country pages into /cardgames/.

All links inside the section are relative, so the folder can also be served
from its own subdomain. BASE is only used for canonical URLs and structured data.
"""
import html, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from content import COUNTRIES, GAMES, PREVIEW

BASE = os.environ.get("CARDGAMES_BASE", "https://habibiapps.com/cardgames/")
ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "cardgames")
VERSION = "2"
GAME_FILES = {"tarneeb": "tarneeb", "trix": "trix", "mendikot": "mendikot", "dou-dizhu": "doudizhu", "spades": "spades",
              "hearts": "hearts", "cangkulan": "cangkulan", "court-piece": "courtpiece", "whot": "whot", "truco": "truco",
              "call-break": "callbreak", "durak": "durak"}
SYM = {"S": "♠", "H": "♥", "D": "♦", "C": "♣", "ci": "●", "tr": "▲", "cr": "✚", "sq": "■", "st": "★", "W": "✱"}
CBY = {c["slug"]: c for c in COUNTRIES}
e = html.escape


def card(s, r):
    if s == "J":
        col = "red" if r == 17 else "black"
        return f'<div class="cg-card joker {col}"><span class="cg-tl">J<i>★</i></span><span class="cg-pip"><b>JOKER</b>★</span><span class="cg-br">J<i>★</i></span></div>'
    whot = s not in "SHDC"
    rl = str(r) if whot else {11: "J", 12: "Q", 13: "K", 14: "A"}.get(r, str(r))
    face = not whot and 11 <= r <= 13
    col = "whot" if whot else ("red" if s in "HD" else "black")
    centre = "<b>WHOT</b>" if s == "W" else (f"<b>{rl}</b>{SYM[s]}" if face else SYM[s])
    return f'<div class="cg-card {col}{" face" if face else ""}"><span class="cg-tl">{rl}<i>{SYM[s]}</i></span><span class="cg-pip">{centre}</span><span class="cg-br">{rl}<i>{SYM[s]}</i></span></div>'


def page(*, title, desc, path, depth, body, ld, crumbs):
    up = "../" * depth
    canon = BASE + path
    crumb_html = ' <span aria-hidden="true">/</span> '.join(f'<a href="{up}{p}">{e(n)}</a>' if p is not None else f'<span aria-current="page">{e(n)}</span>' for n, p in crumbs)
    crumb_ld = {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, **({"item": BASE + (p or path)} if True else {})} for i, (n, p) in enumerate(crumbs)]}
    graph = {"@context": "https://schema.org", "@graph": ld + [crumb_ld]}
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{canon}">
<meta name="theme-color" content="#1d5c43"><link rel="icon" href="https://habibiapps.com/assets/studio-mark.svg" type="image/svg+xml">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="{canon}"><meta property="og:site_name" content="Habibi Apps"><meta name="twitter:card" content="summary">
<link rel="stylesheet" href="{up}assets/cg.css?v={VERSION}">
<script type="application/ld+json">{json.dumps(graph, ensure_ascii=False)}</script>
<link rel="stylesheet" href="/assets/analytics-consent.css">
<script defer src="/assets/analytics-consent.js"></script>
<script defer src="/assets/signup.js" data-site="habibiapps"></script>
</head><body id="top"><a class="skip" href="#main">Skip to content</a>
<div class="wrap"><header class="site-header"><a class="brand" href="https://habibiapps.com/" aria-label="Habibi Apps home"><span class="brand-symbol" aria-hidden="true">h<span>↗</span></span>habibi<span class="brand-light">apps</span></a>
<nav aria-label="Main navigation"><a href="https://habibiapps.com/#games">Our games</a><a href="https://minigames.habibiapps.com">Mini Games</a><a href="{up}" aria-current="page">Card Games</a><a href="https://habibiapps.com/services/">Growth studio</a><a href="https://habibiapps.com/about/">About</a></nav></header>
<p class="crumbs">{crumb_html}</p>
<main id="main">{body}</main>
<div data-habibi-signup data-topic="games"></div>
<footer class="site-footer"><div><a href="{up}">Card games by country</a>{"".join(f'<a href="{up}{c["slug"]}/">{e(c["name"])}</a>' for c in COUNTRIES)}</div><div>© 2026 Habibi Apps · Made in Jordan, for everywhere · <a href="https://habibiapps.com/privacy/">Privacy</a></div></footer></div>
</body></html>
'''


def game_tile(gid, up):
    g = GAMES[gid]
    c = CBY[g["country"]]
    prev = "".join(card(s, r) for s, r in PREVIEW[gid])
    return f'<a class="tile game-tile" href="{up}{c["slug"]}/{gid}/"><div class="mini-cards">{prev}</div><div><h3>{e(g["title"])}</h3><p>{c["flag"]} {e(c["name"])} · {e(g["kind"])}</p><p class="games">Play free ↗</p></div></a>'


def write(path, text):
    full = os.path.join(ROOT, path, "index.html")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w") as f:
        f.write(text)


def org():
    return {"@type": "Organization", "@id": "https://habibiapps.com/#organization", "name": "Habibi Apps", "url": "https://habibiapps.com/"}


def build_game(gid):
    g = GAMES[gid]
    c = CBY[g["country"]]
    path = f'{c["slug"]}/{gid}/'
    up = "../../"
    native = f' <span lang="{ {"jordan": "ar", "india": "gu", "china": "zh", "pakistan": "ur", "bangladesh": "bn", "russia": "ru", "brazil": "pt", "indonesia": "id", "nigeria": "en"}.get(c["slug"], "en")}">({e(g["native"])})</span>' if g["native"] and g["native"] != g["title"] else ""
    facts = "".join(f"<li><b>{k}:</b> {e(v)}</li>" for k, v in [("Country", f'{c["flag"]} {c["name"]}'), ("Players", g["players"]), ("Deck", g["deck"]), ("Type", g["kind"]), ("Time", g["time"])])
    ol = lambda xs: "<ol>" + "".join(f"<li>{e(x)}</li>" for x in xs) + "</ol>"
    ul = lambda xs: "<ul>" + "".join(f"<li>{e(x)}</li>" for x in xs) + "</ul>"
    faq = "".join(f"<details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in g["faq"])
    same = [x for x in c["games"] if x != gid]
    others = [x for x in GAMES if x not in c["games"]][:6]
    related = ""
    if same:
        related += f'<h2>More card games from {e(c["name"])}</h2><div class="game-grid">{"".join(game_tile(x, up) for x in same)}</div>'
    related += f'<h2>Card games from other countries</h2><div class="game-grid">{"".join(game_tile(x, up) for x in others)}</div><p><a href="{up}">See all card games by country ↗</a></p>'
    body = f'''<section class="game-hero"><p class="eyebrow">{c["flag"]} Card games from {e(c["name"])}</p>
<h1>{e(g["title"])}{native} <em>{e(g["tagline"])}</em></h1></section>
<section class="play-wrap" aria-label="Play {e(g["title"])}"><div data-cardgame="{gid}"><noscript>Turn on JavaScript to play {e(g["title"])} in your browser.</noscript></div></section>
<ul class="facts">{facts}</ul>
<article class="article">
{"".join(f"<p>{e(p)}</p>" for p in g["intro"])}
<h2>How to play {e(g["title"])}</h2>{ol(g["howto"])}
<h2>Scoring</h2>{ul(g["scoring"])}
<h2>Where {e(g["title"])} is played</h2><p>{e(g["history"])}</p>
<h2>Tips</h2>{ul(g["tips"])}
<section class="faq"><h2>{e(g["title"])} FAQ</h2>{faq}</section>
</article>
<section class="related">{related}</section>
<script defer src="{up}assets/core.js?v={VERSION}"></script><script defer src="{up}assets/games/{GAME_FILES[gid]}.js?v={VERSION}"></script>'''
    ld = [
        {"@type": "VideoGame", "@id": BASE + path + "#game", "name": g["title"], "alternateName": g["native"] or None, "url": BASE + path,
         "description": g["meta"], "genre": ["Card game", g["kind"]], "gamePlatform": "Web browser", "applicationCategory": "Game",
         "numberOfPlayers": g["players"], "inLanguage": "en", "isAccessibleForFree": True,
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "publisher": org(),
         "countryOfOrigin": {"@type": "Country", "name": c["name"]}},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in g["faq"]]},
    ]
    ld[0] = {k: v for k, v in ld[0].items() if v is not None}
    write(path, page(title=f'{g["title"]}: Play Free Online, Rules & History | {c["name"]} Card Games', desc=g["meta"], path=path, depth=2, body=body, ld=ld,
                     crumbs=[("Card games by country", ""), (c["name"], c["slug"] + "/"), (g["title"], None)]))


def build_country(c):
    path = c["slug"] + "/"
    up = "../"
    names = [GAMES[x]["title"] for x in c["games"]]
    joined = " and ".join(names)
    body = f'''<section class="hero"><p class="eyebrow">{c["flag"]} Card games by country</p><h1>Card games from {e(c["name"])}<br><em>{e(joined)}</em></h1>
<p class="lead">{e(c["intro"])}</p></section>
<h2>Play {e(c["adj"])} card games free</h2><div class="game-grid">{"".join(game_tile(x, up) for x in c["games"])}</div>
<article class="article">{"".join(f'<h3>{e(GAMES[x]["title"])}</h3><p>{e(GAMES[x]["intro"][0])}</p><p><a href="{x}/">Rules, history and play {e(GAMES[x]["title"])} ↗</a></p>' for x in c["games"])}</article>
<h2>More countries</h2><div class="country-grid">{"".join(country_tile(o, up) for o in COUNTRIES if o is not c)}</div>'''
    ld = [{"@type": "CollectionPage", "name": f'Card games from {c["name"]}', "url": BASE + path, "description": c["intro"],
           "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": BASE + f'{c["slug"]}/{x}/', "name": GAMES[x]["title"]} for i, x in enumerate(c["games"])]}}]
    write(path, page(title=f'{c["adj"]} Card Games: Play {joined} Online Free | Card Games by Country', desc=f'The most popular card games in {("the " if c["name"] == "United States" else "") + c["name"]}: {joined}. Learn the rules and history, then play free in your browser.',
                     path=path, depth=1, body=body, ld=ld, crumbs=[("Card games by country", ""), (c["name"], None)]))


def country_tile(c, up):
    return f'<a class="tile" href="{up}{c["slug"]}/"><span class="flag" aria-hidden="true">{c["flag"]}</span><h3>{e(c["name"])}</h3><p class="games">{e(", ".join(GAMES[x]["title"] for x in c["games"]))}</p></a>'


def build_hub():
    faq = [(f'What is the most popular card game in {("the " if c["name"] == "United States" else "") + c["name"]}?', f'{GAMES[c["games"][0]]["title"]} is one of the most popular card games in {("the " if c["name"] == "United States" else "") + c["name"]}' + (f', alongside {GAMES[c["games"][1]]["title"]}.' if len(c["games"]) > 1 else '.')) for c in COUNTRIES]
    body = f'''<section class="hero"><p class="eyebrow">Free · No sign-up · Play in your browser</p><h1>Card games by country<br><em>Play the world's favourite card games.</em></h1>
<p class="lead">Every country has the card game it grew up with. Pick a country, learn how its favourite game is played, and play it right here against friendly bots. We are starting with Jordan and the nine most populous countries in the world.</p></section>
<h2>Choose a country</h2><div class="country-grid">{"".join(country_tile(c, "") for c in COUNTRIES)}</div>
<h2>All {len(GAMES)} card games</h2><div class="game-grid">{"".join(game_tile(x, "") for c in COUNTRIES for x in c["games"])}</div>
<section class="faq article"><h2>Questions</h2>{"".join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in faq)}
<details><summary>Do I need to download anything?</summary><p>No. Every game runs in your browser on phone or computer, with no sign-up and no ads.</p></details>
<details><summary>Who are the other players?</summary><p>Friendly computer players. They follow the same rules you do and play at a relaxed pace, with a Fast option if you want to speed them up.</p></details></section>'''
    ld = [{"@type": "CollectionPage", "@id": BASE + "#page", "name": "Card games by country", "url": BASE, "publisher": org(),
           "description": "Play traditional card games from around the world, country by country, free in your browser.",
           "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": BASE + f'{CBY[GAMES[x]["country"]]["slug"]}/{x}/', "name": f'{GAMES[x]["title"]} ({CBY[GAMES[x]["country"]]["name"]})'} for i, x in enumerate(x for c in COUNTRIES for x in c["games"])]}},
          {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]
    write("", page(title="Card Games by Country: Play Traditional Card Games Free Online | Habibi Apps", desc="Play the most popular card game of each country free in your browser: Tarneeb, Trix, Dou Dizhu, Spades, Whot, Truco, Durak and more, with rules and history.",
                   path="", depth=0, body=body, ld=ld, crumbs=[("Card games by country", None)]))


def build_extras():
    urls = [BASE] + [BASE + c["slug"] + "/" for c in COUNTRIES] + [BASE + f'{c["slug"]}/{g}/' for c in COUNTRIES for g in c["games"]]
    lines = ["# Card Games by Country, by Habibi Apps", "", "> Free browser versions of the most popular traditional card game in each country, with rules, scoring, history and FAQ. No ads, no sign-up. Built by Habibi Apps, an independent studio in Jordan.", ""]
    for c in COUNTRIES:
        lines.append(f'## {c["name"]}')
        for g in c["games"]:
            G = GAMES[g]
            lines.append(f'- [{G["title"]}]({BASE}{c["slug"]}/{g}/): {G["meta"]}')
        lines.append("")
    with open(os.path.join(ROOT, "llms.txt"), "w") as f:
        f.write("\n".join(lines))
    return urls


if __name__ == "__main__":
    build_hub()
    for c in COUNTRIES:
        build_country(c)
        for g in c["games"]:
            build_game(g)
    urls = build_extras()
    print("\n".join(urls))
