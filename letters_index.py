"""Build the homepage letter grid and the letters search index from letters/*.html."""
import datetime
import html
import json
import pathlib
import re

DATE_RE = re.compile(r'<header class="letterhead">.*?<p>([A-Z][a-z]+ \d{1,2}, \d{4})</p>\s*</header>', re.S)
PARA_RE = re.compile(r"<p>(.*?)</p>", re.S)
EXCERPT_CHARS = 150


def plain(fragment):
    text = re.sub(r"<br\s*/?>", " ", fragment)
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def excerpt(body):
    for raw in PARA_RE.findall(body):
        text = plain(raw)
        if len(text) > 40 and not text.startswith("Dear "):
            if len(text) <= EXCERPT_CHARS:
                return text
            return text[:EXCERPT_CHARS].rsplit(" ", 1)[0].rstrip(",.;:") + "…"
    return ""


def read_letter(path):
    source = path.read_text()
    match = DATE_RE.search(source)
    if not match:
        raise SystemExit(f"No letterhead date in {path.name}")
    date = datetime.datetime.strptime(match.group(1), "%B %d, %Y").date()
    body = source[match.end():source.find("</article>")]
    return {
        "file": f"letters/{path.name}",
        "date": date,
        "label": f"{date:%B} {date.day}, {date.year}",
        "excerpt": excerpt(body),
        "text": plain(body),
    }


def load(root):
    letters = [read_letter(p) for p in (root / "letters").glob("*.html")]
    return sorted(letters, key=lambda letter: letter["date"])


def card(letter):
    return (
        f'<li class="letter-card" data-file="{letter["file"]}">'
        f'<a href="{letter["file"]}">'
        f'<span class="letter-card-date">{html.escape(letter["label"])}</span>'
        f'<span class="letter-card-text">{html.escape(letter["excerpt"])}</span>'
        f"</a></li>"
    )


def build(root):
    """Write letters/search.json and return (count, first year, last year, list items HTML)."""
    letters = load(root)
    index = [{"f": l["file"], "d": l["label"], "t": l["text"]} for l in letters]
    (root / "letters" / "search.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")))
    items = "\n".join(f"          {card(l)}" for l in letters)
    return len(letters), letters[0]["date"].year, letters[-1]["date"].year, items
