#!/usr/bin/env python3
"""Portfolio auto-sync.

Runs on GitHub every 15 minutes (see .github/workflows/sync.yml).
  * New Letterboxd diary entry          -> added to Movies (with poster + genres)
  * New Letterboxd entry with a review  -> also added to Notes, tagged Films
  * New Substack note or article        -> added to Notes, tagged Philosophy

It only ever ADDS things. Anything already on the site (matched by its link)
is left alone, so edits made by hand are never overwritten.
"""
import html
import json
import os
import re
import subprocess
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LETTERBOXD_USER = "saloniwatch24x7"
SUBSTACK_USER_ID = 336400881
SUBSTACK_HANDLE = "dearsaloni"
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
                    "(KHTML, like Gecko) Chrome/124 Safari/537.36"}
NS = {"letterboxd": "https://letterboxd.com", "content": "http://purl.org/rss/1.0/modules/content/"}

NOTES = os.path.join(ROOT, "data", "notes.js")
MOVIES = os.path.join(ROOT, "data", "movies.js")


def get(url, binary=False):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        data = r.read()
    return data if binary else data.decode("utf-8", "replace")


def save_image(url, rel_path):
    path = os.path.join(ROOT, rel_path)
    if not os.path.exists(path):
        data = get(url, binary=True)
        if len(data) < 500:
            raise ValueError("image too small")
        with open(path, "wb") as f:
            f.write(data)
    return rel_path


def slugify(text):
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:60] or "note"


def clean(text):
    text = html.unescape(re.sub(r"<[^>]+>", "", text))
    return re.sub(r"[ \t ]+", " ", text).strip()


def paragraphs(fragment):
    fragment = re.sub(r"<br\s*/?>", "\n", fragment)
    out = []
    for p in re.findall(r"<p[^>]*>(.*?)</p>", fragment, flags=re.S) or [fragment]:
        if "<img" in p:
            continue
        for line in clean(p).split("\n"):
            line = line.strip()
            if line:
                out.append(line)
    return out


def excerpt_from(lines):
    """A short line for the handwritten card preview."""
    for line in lines:
        if 12 <= len(line) <= 90:
            line = line.rstrip(".")
            return line + ("" if line.endswith(("?", "!", "…")) else ".")
    first = lines[0] if lines else ""
    first = re.split(r"(?<=[.?!])\s", first)[0]
    if len(first) > 90:
        first = first[:87].rsplit(" ", 1)[0] + "…"
    return first


# ---------------------------------------------------------------- notes file
def read_notes_text():
    return open(NOTES, encoding="utf-8").read()


def add_note(entry):
    s = read_notes_text()
    anchor = re.search(r"window\.NOTES\s*=\s*\[\s*\n", s)
    block = json.dumps(entry, ensure_ascii=False, indent=2)
    block = "\n".join("  " + l for l in block.split("\n")) + ",\n"
    s = s[: anchor.end()] + block + s[anchor.end():]
    open(NOTES, "w", encoding="utf-8").write(s)
    print("  + note:", entry["title"])


# ---------------------------------------------------------------- movies file
def read_movies():
    s = open(MOVIES, encoding="utf-8").read()
    i = s.index("window.LOG = ") + len("window.LOG = ")
    return s[:i], json.loads(s[i: s.rindex(";")])


def write_movies(head, rows):
    rows.sort(key=lambda r: r["title"].lower())
    open(MOVIES, "w", encoding="utf-8").write(head + json.dumps(rows, indent=1, ensure_ascii=False) + ";\n")


def film_details(slug):
    """Genres (and a poster fallback) from the film's Letterboxd page."""
    try:
        page = get(f"https://letterboxd.com/film/{slug}/")
        m = re.search(r'<script type="application/ld\+json">\s*(?:/\*.*?\*/)?\s*(\{.*?\})\s*(?:/\*.*?\*/)?\s*</script>', page, flags=re.S)
        d = json.loads(m.group(1)) if m else {}
        return d.get("genre") or [], d.get("image")
    except Exception as e:  # Letterboxd can refuse robots; keep going without genres
        print("  (no genres for", slug, "-", e, ")")
        return [], None


# ---------------------------------------------------------------- Letterboxd
def sync_letterboxd():
    print("Letterboxd…")
    root = ET.fromstring(get(f"https://letterboxd.com/{LETTERBOXD_USER}/rss/"))
    notes_text = read_notes_text()
    head, movies = read_movies()
    known_movies = {r["url"].rstrip("/") for r in movies}
    changed_movies = False

    for item in reversed(root.findall("./channel/item")):  # oldest first, so newest ends on top
        title = item.findtext("letterboxd:filmTitle", namespaces=NS)
        if not title:
            continue  # lists etc.
        year = item.findtext("letterboxd:filmYear", namespaces=NS) or ""
        link = item.findtext("link") or ""
        m = re.search(r"/film/([^/]+)/", link)
        if not m:
            continue
        slug = m.group(1)
        review_url = f"https://letterboxd.com/{LETTERBOXD_USER}/film/{slug}/"
        film_url = f"https://letterboxd.com/film/{slug}/"
        desc = item.findtext("description") or ""
        img = re.search(r'<img src="([^"]+)"', desc)
        poster_src = img.group(1) if img else None
        watched = item.findtext("letterboxd:watchedDate", namespaces=NS) or datetime.utcnow().strftime("%Y-%m-%d")

        # 1) Movies list
        if film_url.rstrip("/") not in known_movies:
            genres, page_poster = film_details(slug)
            poster = ""
            src = poster_src or page_poster
            if src:
                try:
                    poster = save_image(src.replace("-0-600-0-900-crop", "-0-300-0-450-crop"),
                                        f"assets/posters/{slug}.jpg")
                except Exception as e:
                    print("  (poster failed", slug, e, ")")
            row = {"title": title, "year": int(year) if year.isdigit() else year,
                   "genres": genres, "url": film_url}
            if poster:
                row["poster"] = poster
            movies.append(row)
            known_movies.add(film_url.rstrip("/"))
            changed_movies = True
            print("  + movie:", title)

        # 2) Notes (only when there is written review text)
        lines = [l for l in paragraphs(desc)
                 if not l.lower().startswith("this review may contain spoilers")
                 and not l.lower().startswith("watched on ")]
        if lines and lines[0].strip().lower() == title.lower():
            lines = lines[1:]
        if not lines or review_url in notes_text:
            continue
        image = ""
        if poster_src:
            try:
                image = save_image(poster_src, f"assets/notes/{slug}.jpg")
            except Exception as e:
                print("  (note image failed", e, ")")
        rating = item.findtext("letterboxd:memberRating", namespaces=NS)
        entry = {"title": f"{title} ({year})" if year else title}
        if image:
            entry.update({"image": image, "poster": True})
        entry.update({"tag": "Films", "created": watched})
        if rating:
            try:
                entry["rating"] = float(rating)
            except ValueError:
                pass
        entry.update({"excerpt": excerpt_from(lines), "body": lines, "url": review_url})
        add_note(entry)
        notes_text = read_notes_text()

    if changed_movies:
        write_movies(head, movies)


# ---------------------------------------------------------------- Substack
def substack_image(url, name):
    try:
        src = "https://substackcdn.com/image/fetch/w_848,c_limit,f_jpg,q_80/" + urllib.request.quote(url, safe="")
        return save_image(src, f"assets/notes/{name}.jpg")
    except Exception as e:
        print("  (substack resized image failed", e, "- trying the original)")
    try:  # fall back to the original upload, shrunk to a jpg with macOS sips
        rel = f"assets/notes/{name}.jpg"
        path = os.path.join(ROOT, rel)
        tmp = path + ".orig"
        with open(tmp, "wb") as f:
            f.write(get(url, binary=True))
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "80",
                        "--resampleWidth", "848", tmp, "--out", path], check=True, capture_output=True)
        os.remove(tmp)
        return rel
    except Exception as e:
        print("  (substack image failed", e, ")")
        return ""


def sync_substack_notes():
    print("Substack notes…")
    feed = json.loads(get(f"https://substack.com/api/v1/reader/feed/profile/{SUBSTACK_USER_ID}"))
    notes_text = read_notes_text()
    for it in reversed(feed.get("items", [])):
        c = it.get("comment") or {}
        if it.get("type") != "comment" or c.get("user_id") != SUBSTACK_USER_ID:
            continue  # restacks, likes, other people
        if c.get("ancestor_path") or c.get("parent_id"):
            continue  # replies to someone else
        url = f"https://substack.com/@{SUBSTACK_HANDLE}/note/{it['entity_key']}"
        if it["entity_key"] in notes_text:
            continue
        lines = [l.strip() for l in (c.get("body") or "").split("\n") if l.strip()]
        if not lines:
            continue
        title = lines[0] if len(lines) > 1 and len(lines[0]) <= 60 else ""
        body = lines[1:] if title else lines
        if not title:
            title = (body[0][:50].rsplit(" ", 1)[0] + "…") if len(body[0]) > 50 else body[0]
        created = (it.get("context", {}).get("timestamp") or c.get("date") or "")[:10]
        entry = {"title": title, "tag": "Philosophy", "created": created}
        pics = [a for a in c.get("attachments", []) if a.get("type") == "image" and a.get("imageUrl")]
        if pics:
            img = substack_image(pics[0]["imageUrl"], slugify(title))
            if img:
                entry["image"] = img
                if (pics[0].get("imageHeight") or 0) > 1.2 * (pics[0].get("imageWidth") or 1):
                    entry["poster"] = True  # tall screenshots show as a portrait card
        entry.update({"excerpt": excerpt_from(list(reversed(body))), "body": body, "url": url})
        add_note(entry)
        notes_text = read_notes_text()


_NOTE_LINES = None
def is_copy_of_note(body):
    """True when a post repeats a Substack note (she turns notes into posts too)."""
    global _NOTE_LINES
    if _NOTE_LINES is None:
        _NOTE_LINES = set()
        try:
            feed = json.loads(get(f"https://substack.com/api/v1/reader/feed/profile/{SUBSTACK_USER_ID}"))
            for it in feed.get("items", []):
                c = it.get("comment") or {}
                if c.get("user_id") == SUBSTACK_USER_ID:
                    _NOTE_LINES.update(norm(l) for l in (c.get("body") or "").split("\n") if len(l.strip()) > 15)
        except Exception as e:
            print("  (could not read notes to compare", e, ")")
    hits = [l for l in body[:4] if norm(l) in _NOTE_LINES]
    return len(hits) >= 1 and len(hits) >= min(2, len(body))


def norm(text):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html.unescape(text))).strip().lower()


def sync_substack_posts():
    print("Substack articles…")
    root = ET.fromstring(get(f"https://{SUBSTACK_HANDLE}.substack.com/feed"))
    notes_text = read_notes_text()
    for item in reversed(root.findall("./channel/item")):
        url = (item.findtext("link") or "").split("?")[0]
        if not url or url in notes_text:
            continue
        title = clean(item.findtext("title") or "Untitled")
        body = paragraphs(item.findtext("content:encoded", namespaces=NS) or item.findtext("description") or "")
        if not body:
            continue
        if is_copy_of_note(body):
            continue  # this post is a copy of one of her notes; the note is already handled
        created = datetime.strptime(item.findtext("pubDate")[:16], "%a, %d %b %Y").strftime("%Y-%m-%d")
        entry = {"title": title, "tag": "Philosophy", "created": created}
        enc = item.find("enclosure")
        if enc is not None and enc.get("url"):
            img = substack_image(enc.get("url"), slugify(title))
            if img:
                entry["image"] = img
        sub = clean(item.findtext("description") or "")
        entry.update({"excerpt": sub if 12 <= len(sub) <= 90 else excerpt_from(body), "body": body, "url": url})
        add_note(entry)
        notes_text = read_notes_text()


if __name__ == "__main__":
    failed = 0
    for job in (sync_letterboxd, sync_substack_notes, sync_substack_posts):
        try:
            job()
        except Exception as e:
            failed += 1
            print("!!", job.__name__, "failed:", e)
    sys.exit(1 if failed == 3 else 0)
