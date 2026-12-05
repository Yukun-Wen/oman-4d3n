# -*- coding: utf-8 -*-
"""Download the chosen Commons photos, resize them for the web, record attribution."""
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image

UA = "oman-4d3n-itinerary-map/1.0 (personal travel page)"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "assets", "img")

# key -> exact Commons file title
PICKS = {
    "goat":        "File:Nizwa goat market (12).jpg",
    "souq_nizwa":  "File:Oman, Nizwa, Souq (Basar).jpg",
    "fort_nizwa":  "File:Oman, Nizwa, Fort Nizwa.jpg",
    "misfat":      "File:Misfah, Oman.jpg",
    "muttrah_fort": "File:Muttrah Fort, Muscat, Oman (4324651138).jpg",
    "corniche":    "File:Muttrah corniche (3).jpg",
    "souq_muttrah": "File:Muttrah Souq.jpg",
    "dolphin":     "File:Dolphins Oman-2.jpg",
    "bustan":      "File:Coast near Muscat with Al Bustan Palace Hotel.jpg",
    "jissah":      "File:Aerial view of Turtle Beach in Bandar Jissah, Oman (53696857787).jpg",
    "qantab":      "File:Qantab and Qantab Beach (31144173757).jpg",
    "yiti":        "File:Beach-oman-2.jpg",
}

CROPS = {  # key -> (aspect w/h) optional crop to a consistent gallery shape
    "goat": 4 / 3, "souq_nizwa": 4 / 3, "fort_nizwa": 4 / 3, "misfat": 16 / 9,
    "muttrah_fort": 4 / 3, "corniche": 16 / 9, "souq_muttrah": 4 / 3,
    "dolphin": 4 / 3, "bustan": 4 / 3, "jissah": 4 / 3, "qantab": 4 / 3, "yiti": 16 / 9,
}


def load_candidates():
    found = {}
    for fn in ("commons_candidates.json", "commons_candidates2.json"):
        p = os.path.join(ROOT, "qa", fn)
        if not os.path.exists(p):
            continue
        with open(p, encoding="utf-8") as fh:
            data = json.load(fh)
        for subj, blob in data.items():
            for c in blob.get("candidates", []):
                found.setdefault(c["title"], c)
    return found


def strip_tags(s):
    return re.sub(r"<[^>]+>", "", s or "").strip()


def download(url, tries=4):
    delay = 3.0
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as exc:  # noqa: BLE001
            print(f"    retry {i+1}: {exc}", flush=True)
            time.sleep(delay)
            delay *= 2
    raise RuntimeError("download failed " + url)


def process(raw, key):
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    w, h = im.size
    target = CROPS.get(key)
    if target:
        cur = w / h
        if cur > target:  # too wide -> crop sides
            nw = int(h * target)
            left = (w - nw) // 2
            im = im.crop((left, 0, left + nw, h))
        else:             # too tall -> crop top/bottom (bias upward for skylines)
            nh = int(w / target)
            top = int((h - nh) * 0.35)
            im = im.crop((0, top, w, top + nh))
    w, h = im.size
    big = im.resize((1280, max(1, round(1280 * h / w))), Image.LANCZOS)
    small = im.resize((640, max(1, round(640 * h / w))), Image.LANCZOS)
    big_path = os.path.join(IMG, key + ".jpg")
    small_path = os.path.join(IMG, key + "-sm.jpg")
    big.save(big_path, "JPEG", quality=82, optimize=True, progressive=True)
    small.save(small_path, "JPEG", quality=78, optimize=True, progressive=True)
    return big_path, small_path


def main():
    os.makedirs(IMG, exist_ok=True)
    cands = load_candidates()
    manifest = {}
    missing = []
    for key, title in PICKS.items():
        c = cands.get(title)
        if not c:
            print(f"!! not in candidates: {title}", flush=True)
            missing.append(key)
            continue
        print(f"\n### {key}  <- {title}", flush=True)
        raw = download(c["thumburl"])
        big, small = process(raw, key)
        manifest[key] = {
            "file": "assets/img/" + key + ".jpg",
            "file_sm": "assets/img/" + key + "-sm.jpg",
            "title": title.replace("File:", ""),
            "author": strip_tags(c.get("author"))[:150],
            "license": c.get("license"),
            "page": c.get("page"),
            "desc": strip_tags(c.get("desc"))[:200],
        }
        print(f"    {c.get('license')} | {strip_tags(c.get('author'))[:70]}"
              f" | {os.path.getsize(big)//1024} KB + {os.path.getsize(small)//1024} KB", flush=True)
        time.sleep(1.2)

    with open(os.path.join(IMG, "credits.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=2)
    total = sum(os.path.getsize(os.path.join(IMG, f)) for f in os.listdir(IMG) if f.endswith(".jpg"))
    print(f"\n{len(manifest)} images, {total/1024:.0f} KB total; missing: {missing}")
    print("\n--- JS credits block ---")
    print("  imgCredits: {")
    for k, v in manifest.items():
        print(f'    {k}: {{ file: "{v["file"]}", sm: "{v["file_sm"]}", '
              f'author: {json.dumps(v["author"], ensure_ascii=False)}, '
              f'license: "{v["license"]}", page: "{v["page"]}" }},')
    print("  },")


if __name__ == "__main__":
    main()
