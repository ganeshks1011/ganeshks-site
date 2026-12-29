#!/usr/bin/env python3
"""Generate the comics pages from comic_data.py.

Run: python3 comics/build_comics.py
Writes comics.html (latest comic + archive), comics/<slug>.html for each
comic, and comics/feed.xml. Published URLs are extensionless (/comics,
/comics/<slug>); GitHub Pages serves the .html files at those paths.
Static output; no build step at serve time.
"""
import html
import json
import os
import re
import sys
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comic_data import COMICS as ALL_COMICS  # noqa: E402

# Removed 2026-12-28 relatability + laugh cull, plus premium-simplicity
# in the COMIC-SPEC application loop (funniness median 6 after 3 rounds; see
# workspace/comics-review/relatability-cull-2026-12-28.md). Data stays in
# comic_data.py; these slugs get a redirect page to /comics instead of a reader.
# probably-dave ("63% sure") and protein ("Protein egg") restored
# 2026-12-28 at Ganesh's request.
# reply-all, four-fifty, worth-it built 2026-12-28; scenes enriched for
# detail/story, blind image review medians 6 / 5.5 / 5.5, shipped at
# Ganesh's request to generate and upload.
REMOVED_SLUGS = [
    "memory", "housework", "final-round",
    "five-stars", "unverified", "until-friday",
    "how-i-build-websites-now", "just-one-more-feature",
    "demo-day", "premium-simplicity",
]
COMICS = [c for c in ALL_COMICS if c["slug"] not in REMOVED_SLUGS]

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://ganeshks.com"
FONT = ""  # Patrick Hand is self-hosted in comics.css
FAVICON = (
    '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 '
    'viewBox=%270 0 64 64%27%3E%3Crect width=%2764%27 height=%2764%27 rx=%2714%27 fill=%27%232e86ab%27/%3E'
    '%3Ctext x=%2732%27 y=%2745%27 font-family=%27sans-serif%27 font-size=%2736%27 font-weight=%27900%27 '
    'text-anchor=%27middle%27 fill=%27white%27%3EG%3C/text%3E%3C/svg%3E">'
)


def esc(s):
    return html.escape(s, quote=True)


def comic_href(slug):
    return f"/comics/{slug}"


def header(current=True):
    nav = [
        ("Projects", "/projects"),
        ("Articles", "/#writing"),
        ("Games", "/games"),
        ("Comics", "/comics"),
        ("Bio", "/bio"),
    ]
    links = "".join(
        f'<a href="{href}"{" aria-current=\"page\"" if name == "Comics" and current else ""}>{name}</a>'
        for name, href in nav
    )
    return f"""<a class="skip" href="#comic">Skip to the comic</a>
<header class="site-head"><div class="site-head-in">
<a class="brand" href="/">ganeshks<span>.</span></a>
<nav class="site-nav" aria-label="Site">{links}</nav>
</div></header>"""


def footer():
    return f"""<footer class="site-foot"><div class="site-foot-in">
<span>&copy; 2026 Ganesh</span>
<a href="/bio">Bio</a>
<a href="/projects">Projects</a>
<a href="/games">Games</a>
<a href="/comics">Comics</a>
<a href="/comics/feed.xml">Comic feed</a>
<a href="https://www.linkedin.com/in/ganeshks1011/" target="_blank" rel="noreferrer">LinkedIn</a>
<a href="https://gnshks.substack.com/" target="_blank" rel="noreferrer">Substack</a>
<a href="https://x.com/codevuhq" target="_blank" rel="noreferrer">X</a>
</div></footer>"""


def nav_row(index, label):
    total = len(COMICS)
    slugs = [c["slug"] for c in COMICS]

    def item(text, target, attrs=""):
        if target is None:
            return f'<span class="off" aria-disabled="true">{text}</span>'
        return f'<a href="{comic_href(target)}" {attrs}>{text}</a>'

    first = slugs[0] if index > 0 else None
    prev = slugs[index - 1] if index > 0 else None
    nxt = slugs[index + 1] if index < total - 1 else None
    latest = slugs[-1] if index < total - 1 else None
    random_attrs = (
        f'data-random=\'{json.dumps(slugs)}\' data-random-prefix="/comics/" data-random-key'
    )
    return f"""<nav class="comic-nav" aria-label="{label}">
{item("First", first)}
{item("&larr; Prev", prev, "data-prev" if prev else "")}
<a href="{comic_href(slugs[0])}" {random_attrs}>Random</a>
<a href="/comics#archive" data-archive-key>Archive</a>
{item("Next &rarr;", nxt, "data-next" if nxt else "")}
{item("Latest", latest)}
</nav>"""


def strip_html(comic):
    panels = []
    for panel in comic["panels"]:
        lines = "".join(
            f'<p class="line {align}">{esc(line)}</p>' for line, align in panel["lines"]
        )
        panels.append(
            f'<section class="panel"><div class="lines">{lines}</div>{panel["svg"]}</section>'
        )
    caption = ""
    if comic.get("caption"):
        caption = f'<figcaption class="caption">{esc(comic["caption"])}</figcaption>'
    return (
        f'<figure class="strip" title="{esc(comic["title_text"])}">'
        f'<div class="panels">{"".join(panels)}</div>{caption}</figure>'
    )


def vote_html(comic):
    version = "r2" if comic["slug"] == "approve" else "r1"
    return f"""<div class="vote" data-vote="{esc(comic['slug'])}" data-vote-version="{version}">
<span class="vote-q">Funny or not?</span>
<button type="button" data-vote-btn="funny" aria-pressed="false">Funny</button>
<button type="button" data-vote-btn="not" aria-pressed="false">Not funny</button>
<span class="vote-result" data-vote-result role="status"></span>
</div>"""


def extra_html(comic):
    return f"""<div class="extra">
<button type="button" data-extra-button aria-expanded="false">Show the extra line</button>
<p class="extra-line" data-extra-line hidden>{esc(comic["title_text"])}</p>
</div>"""


def comic_block(index, heading_level="h1"):
    comic = COMICS[index]
    total = len(COMICS)
    url = f"{SITE}{comic_href(comic['slug'])}"
    if index < total - 1:
        nxt = COMICS[index + 1]
        next_html = (
            f'<a class="next-big" href="{comic_href(nxt["slug"])}">'
            f'Next comic: {esc(nxt["title"])} &rarr;</a>'
        )
    else:
        next_html = (
            f'<div class="start-link"><a href="{comic_href(COMICS[0]["slug"])}">'
            "Start from number 1</a></div>"
        )
    return f"""<div class="comic-head">
<{heading_level} class="comic-title" id="comic">{esc(comic["title"])}</{heading_level}>
<span class="meta">#{index + 1} of {total} &middot; {esc(comic["date_label"])}</span>
</div>
{nav_row(index, "Comic navigation, top")}
{strip_html(comic)}
{vote_html(comic)}
<div class="actions">
{extra_html(comic)}
<div class="share-row">
<button type="button" data-copy-link="{url}">Copy link</button>
<button type="button" data-share="{url}" data-share-title="{esc(comic["title"])}">Share</button>
</div>
</div>
{next_html}
{nav_row(index, "Comic navigation, bottom")}"""


def archive_html():
    rows = []
    current_series = None
    for i in range(len(COMICS) - 1, -1, -1):
        comic = COMICS[i]
        if comic.get("series") != current_series:
            current_series = comic.get("series")
            rows.append(f'<li class="group">{esc(current_series)}</li>')
        thumb = comic["panels"][0]["svg"].replace('role="img"', 'aria-hidden="true"')
        thumb = re.sub(r'aria-label="[^"]*"', "", thumb)
        latest = '<span class="latest-tag">Latest</span>' if i == len(COMICS) - 1 else ""
        short_date = " ".join(comic["date_label"].split()[1:])
        rows.append(
            f'<li><a href="{comic_href(comic["slug"])}">'
            f'<span class="num">#{i + 1}</span>'
            f'<span class="thumb">{thumb}</span>'
            f'<span class="t">{esc(comic["title"])}{latest}'
            f'<span class="votes" data-vote-count="{esc(comic["slug"])}">no votes yet</span></span>'
            f'<span class="d">{esc(short_date)}</span></a></li>'
        )
    return f"""<h2 class="section" id="archive">All comics</h2>
<p class="section-note">Newest first. New comics will appear here.</p>
<ol class="archive">{"".join(rows)}</ol>"""


def page(title, description, body, canonical, published_iso=None):
    published_meta = (
        f'<meta property="article:published_time" content="{published_iso}">'
        if published_iso else ""
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="{canonical}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:type" content="article">
<meta property="og:url" content="{canonical}">
{published_meta}
{FAVICON}
{FONT}
<link rel="stylesheet" href="/comics/comics.css">
<link rel="alternate" type="application/rss+xml" title="Comics feed" href="/comics/feed.xml">
</head>
<body>
{header()}
<main class="wrap">
{body}
</main>
{footer()}
<script src="/comics/comics.js" defer></script>
</body>
</html>
"""


def write(path, content):
    with open(path, "w") as f:
        f.write(content)
    print("wrote", os.path.relpath(path, ROOT), len(content))


def main():
    latest = len(COMICS) - 1
    index_body = f"""{comic_block(latest, heading_level="h1")}
{archive_html()}"""
    write(
        os.path.join(ROOT, "comics.html"),
        page(
            "Comics | Ganesh",
            "Short comics about software work and the trends of 2026. One idea per comic.",
            index_body,
            f"{SITE}/comics",
        ),
    )
    for i, comic in enumerate(COMICS):
        body = comic_block(i)
        write(
            os.path.join(ROOT, "comics", comic["slug"] + ".html"),
            page(
                f'{comic["title"]} | Comics | Ganesh',
                comic["description"],
                body,
                f"{SITE}{comic_href(comic['slug'])}",
                comic["date_iso"],
            ),
        )
    items = []
    for i in range(len(COMICS) - 1, -1, -1):
        comic = COMICS[i]
        url = f"{SITE}{comic_href(comic['slug'])}"
        pub = date.fromisoformat(comic["date_iso"]).strftime(
            "%a, %d %b %Y 09:00:00 +0000")
        items.append(
            f"<item><title>#{i + 1} {esc(comic['title'])}</title><link>{url}</link>"
            f"<guid>{url}</guid><pubDate>{pub}</pubDate>"
            f"<description>{esc(comic['description'])}</description></item>"
        )
    feed = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0"><channel><title>Comics | Ganesh</title>'
        f"<link>{SITE}/comics</link>"
        "<description>Short comics about software work and the trends of 2026.</description>"
        + "".join(items)
        + "</channel></rss>\n"
    )
    write(os.path.join(ROOT, "comics", "feed.xml"), feed)
    for slug in REMOVED_SLUGS:
        redirect = (
            '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
            "<title>Comics | Ganesh</title>"
            '<link rel="canonical" href="https://ganeshks.com/comics">'
            '<meta http-equiv="refresh" content="0; url=/comics">'
            "</head><body>"
            '<p>This comic was removed. <a href="/comics">See all comics</a>.</p>'
            "<script>location.replace('/comics')</script>"
            "</body></html>\n"
        )
        write(os.path.join(ROOT, "comics", slug + ".html"), redirect)


if __name__ == "__main__":
    main()
