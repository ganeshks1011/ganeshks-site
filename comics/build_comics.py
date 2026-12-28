#!/usr/bin/env python3
"""Generate the comics pages from comic_data.py.

Run: python3 comics/build_comics.py
Writes comics.html (latest comic + archive), comics/<slug>.html for each
comic, and comics/feed.xml. Static output; no build step at serve time.
"""
import html
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comic_data import COMICS  # noqa: E402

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


def header(prefix, current=True):
    nav = [
        ("Projects", "projects.html"),
        ("Articles", "index.html#writing"),
        ("Games", "games.html"),
        ("Comics", "comics.html"),
        ("Bio", "bio.html"),
    ]
    links = "".join(
        f'<a href="{prefix}{href}"{" aria-current=\"page\"" if name == "Comics" and current else ""}>{name}</a>'
        for name, href in nav
    )
    return f"""<a class="skip" href="#comic">Skip to the comic</a>
<header class="site-head"><div class="site-head-in">
<a class="brand" href="{prefix}index.html">ganeshks<span>.</span></a>
<nav class="site-nav" aria-label="Site">{links}</nav>
</div></header>"""


def footer(prefix):
    return f"""<footer class="site-foot"><div class="site-foot-in">
<span>&copy; 2026 Ganesh</span>
<a href="{prefix}bio.html">Bio</a>
<a href="{prefix}projects.html">Projects</a>
<a href="{prefix}games.html">Games</a>
<a href="{prefix}comics.html">Comics</a>
<a href="{prefix}comics/feed.xml">Comic feed</a>
<a href="https://www.linkedin.com/in/ganeshks1011/" target="_blank" rel="noreferrer">LinkedIn</a>
<a href="https://gnshks.substack.com/" target="_blank" rel="noreferrer">Substack</a>
<a href="https://x.com/codevuhq" target="_blank" rel="noreferrer">X</a>
</div></footer>"""


def nav_row(index, prefix, label):
    total = len(COMICS)
    slugs = [c["slug"] + ".html" for c in COMICS]

    def item(text, target, attrs=""):
        if target is None:
            return f'<span class="off" aria-disabled="true">{text}</span>'
        return f'<a href="{prefix}{target}" {attrs}>{text}</a>'

    first = slugs[0] if index > 0 else None
    prev = slugs[index - 1] if index > 0 else None
    nxt = slugs[index + 1] if index < total - 1 else None
    latest = slugs[-1] if index < total - 1 else None
    import json

    random_attrs = (
        f'data-random=\'{json.dumps(slugs)}\' data-random-prefix="{prefix}" data-random-key'
    )
    archive_href = "../comics.html#archive" if prefix == "" else "comics.html#archive"
    return f"""<nav class="comic-nav" aria-label="{label}">
{item("First", first)}
{item("&larr; Prev", prev, "data-prev" if prev else "")}
<a href="{prefix}{slugs[0]}" {random_attrs}>Random</a>
<a href="{archive_href}" data-archive-key>Archive</a>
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


def extra_html(comic):
    return f"""<div class="extra">
<button type="button" data-extra-button aria-expanded="false">Show the extra line</button>
<p class="extra-line" data-extra-line hidden>{esc(comic["title_text"])}</p>
</div>"""


def transcript_html(comic):
    rows = []
    for i, panel in enumerate(comic["panels"], 1):
        spoken = " ".join(line for line, _ in panel["lines"])
        rows.append(f"<p><strong>Panel {i}.</strong> {esc(panel['alt'])} {esc(spoken)}</p>")
    if comic.get("caption"):
        rows.append(f"<p><strong>Caption.</strong> {esc(comic['caption'])}</p>")
    rows.append(f"<p><strong>Extra line.</strong> {esc(comic['title_text'])}</p>")
    return (
        '<details class="transcript"><summary>Show transcript</summary>'
        + "".join(rows)
        + "</details>"
    )


def comic_block(index, prefix, heading_level="h1"):
    comic = COMICS[index]
    total = len(COMICS)
    url = f"{SITE}/comics/{comic['slug']}.html"
    if index < total - 1:
        nxt = COMICS[index + 1]
        next_html = (
            f'<a class="next-big" href="{prefix}{nxt["slug"]}.html">'
            f'Next comic: {esc(nxt["title"])} &rarr;</a>'
        )
    else:
        next_html = (
            f'<div class="start-link"><a href="{prefix}{COMICS[0]["slug"]}.html">Start from number 1</a></div>'
        )
    return f"""<p class="kicker">#{index + 1} of {total}</p>
<{heading_level} class="comic-title" id="comic">{esc(comic["title"])}</{heading_level}>
<p class="meta">{esc(comic["date_label"])}</p>
{nav_row(index, prefix, "Comic navigation, top")}
{strip_html(comic)}
{extra_html(comic)}
<div class="share-row">
<button type="button" data-copy-link="{url}">Copy link</button>
<button type="button" data-share="{url}" data-share-title="{esc(comic["title"])}">Share</button>
</div>
{next_html}
{nav_row(index, prefix, "Comic navigation, bottom")}
{transcript_html(comic)}"""


def archive_html(prefix):
    rows = []
    current_series = None
    for i in range(len(COMICS) - 1, -1, -1):
        comic = COMICS[i]
        if comic.get("series") != current_series:
            current_series = comic.get("series")
            label = current_series + " \u00b7 28 Dec 2026" if current_series == "2026 trends" else current_series
            rows.append(f'<li class="group">{esc(label)}</li>')
        thumb = comic["panels"][0]["svg"].replace('role="img"', 'aria-hidden="true"')
        thumb = re.sub(r'aria-label="[^"]*"', "", thumb)
        latest = '<span class="latest-tag">Latest</span>' if i == len(COMICS) - 1 else ""
        short_date = "" if comic["date_label"] != "2026" else "2026"
        rows.append(
            f'<li><a href="{prefix}{comic["slug"]}.html">'
            f'<span class="num">#{i + 1}</span>'
            f'<span class="thumb">{thumb}</span>'
            f'<span class="t">{esc(comic["title"])}{latest}</span>'
            f'<span class="d">{esc(short_date)}</span></a></li>'
        )
    return f"""<h2 class="section" id="archive">All comics</h2>
<p class="section-note">Newest first. Tap a row to read.</p>
<ol class="archive">{"".join(rows)}</ol>"""


def page(title, description, prefix, body, canonical):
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
{FAVICON}
{FONT}
<link rel="stylesheet" href="{prefix}comics/comics.css">
<link rel="alternate" type="application/rss+xml" title="Comics feed" href="{prefix}comics/feed.xml">
</head>
<body>
{header(prefix)}
<main class="wrap">
{body}
</main>
{footer(prefix)}
<script src="{prefix}comics/comics.js" defer></script>
</body>
</html>
"""


def write(path, content):
    with open(path, "w") as f:
        f.write(content)
    print("wrote", os.path.relpath(path, ROOT), len(content))


def main():
    latest = len(COMICS) - 1
    index_body = f"""<h1 class="comic-title page-title">Comics.</h1>
<p class="lede">One idea per comic. Black ink, one blue shirt.</p>
{comic_block(latest, "comics/", heading_level="h2")}
{archive_html("comics/")}
<p class="section-note" style="margin-top:26px">New comics will appear here.</p>"""
    write(
        os.path.join(ROOT, "comics.html"),
        page(
            "Comics | Ganesh",
            "Short comics about software work and the trends of 2026. One idea per comic.",
            "",
            index_body,
            f"{SITE}/comics.html",
        ),
    )
    for i, comic in enumerate(COMICS):
        body = comic_block(i, "")
        write(
            os.path.join(ROOT, "comics", comic["slug"] + ".html"),
            page(
                f'{comic["title"]} | Comics | Ganesh',
                comic["description"],
                "../",
                body,
                f"{SITE}/comics/{comic['slug']}.html",
            ),
        )
    items = []
    for i in range(len(COMICS) - 1, -1, -1):
        comic = COMICS[i]
        url = f"{SITE}/comics/{comic['slug']}.html"
        items.append(
            f"<item><title>#{i + 1} {esc(comic['title'])}</title><link>{url}</link>"
            f"<guid>{url}</guid><description>{esc(comic['description'])}</description></item>"
        )
    feed = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0"><channel><title>Comics | Ganesh</title>'
        f"<link>{SITE}/comics.html</link>"
        "<description>Short comics about software work and the trends of 2026.</description>"
        + "".join(items)
        + "</channel></rss>\n"
    )
    write(os.path.join(ROOT, "comics", "feed.xml"), feed)


if __name__ == "__main__":
    main()
