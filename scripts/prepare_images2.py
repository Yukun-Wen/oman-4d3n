# -*- coding: utf-8 -*-
"""Download the Muscat-only plan's photos, resize, and append to credits.json."""
import io
import json
import os
import re
import time
import urllib.parse
import urllib.request

from PIL import Image

UA = "oman-4d3n-itinerary-map/1.0 (personal travel page)"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "assets", "img")

PICKS = {
    "al_alam":    "File:Palacio de Al Alam, Mascate, Omán, 2024-08-14, DD 30.jpg",
    "fish_market": "File:Muttrah fish market (5326377617).jpg",
    "sidab":      "File:Marina Bandar al Rowdha, Sidab.jpg",
    "khayran":    "File:Bandar Khayran, Muscat, Sultanate of Oman.jpg",
    "qurum":      "File:Qurum Beach in Muscat 2019-11-30.jpg",
    "tower":      "File:Torre de vigilancia de Riyam, Mascate, Omán, 2024-08-14, DD 58.jpg",
    "bio":        "File:Sea sparkle at Kamakura Yuigahama Beach, Japan on March 2017.jpg",
}
# fish-market candidates: downloaded to qa/ for visual review first
FISH_CANDIDATES = []

CROPS = {"al_alam": 4 / 3, "sidab": 4 / 3, "khayran": 16 / 9, "qurum": 16 / 9,
         "tower": 4 / 3, "bio": 16 / 9, "fish_market": 4 / 3}
# portrait originals need to keep the content band, not the sky
TOP_BIAS = {"sidab": 0.78}


def strip_tags(s):
    return re.sub(r"<[^>]+>", "", s or "").strip()


def info(title):
    p = {"action": "query", "titles": title, "prop": "imageinfo",
         "iiprop": "url|size|extmetadata", "iiurlwidth": "1600", "format": "json"}
    req = urllib.request.Request("https://commons.wikimedia.org/w/api.php?"
                                 + urllib.parse.urlencode(p),
                                 headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as f:
        d = json.loads(f.read().decode())
    pg = list(d["query"]["pages"].values())[0]
    ii = (pg.get("imageinfo") or [{}])[0]
    meta = ii.get("extmetadata") or {}

    def m(k):
        return strip_tags((meta.get(k) or {}).get("value", ""))
    return {
        "title": title,
        "page": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(title),
        "thumburl": ii.get("thumburl") or ii.get("url"),
        "license": m("LicenseShortName"),
        "author": m("Artist")[:160],
        "desc": m("ImageDescription")[:200],
    }


def download(url, tries=4):
    delay = 3.0
    for _ in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as exc:  # noqa: BLE001
            print("    retry:", exc, flush=True)
            time.sleep(delay)
            delay *= 2
    raise RuntimeError("download failed")


def crop(im, target, bias=0.35):
    w, h = im.size
    if not target:
        return im
    cur = w / h
    if cur > target:
        nw = int(h * target)
        left = (w - nw) // 2
        return im.crop((left, 0, left + nw, h))
    nh = int(w / target)
    top = int((h - nh) * bias)
    return im.crop((0, top, w, top + nh))


def save(im, key):
    im = crop(im, CROPS.get(key), TOP_BIAS.get(key, 0.35))
    w, h = im.size
    big = im.resize((1280, max(1, round(1280 * h / w))), Image.LANCZOS)
    small = im.resize((640, max(1, round(640 * h / w))), Image.LANCZOS)
    big.save(os.path.join(IMG, key + ".jpg"), "JPEG", quality=82, optimize=True, progressive=True)
    small.save(os.path.join(IMG, key + "-sm.jpg"), "JPEG", quality=78, optimize=True, progressive=True)


def main():
    os.makedirs(IMG, exist_ok=True)

    # 1) fish market candidates -> qa/ for review
    qa = os.path.join(ROOT, "qa")
    print("== fish market candidates ==", flush=True)
    for i, title in enumerate(FISH_CANDIDATES, 1):
        info_ = info(title)
        raw = download(info_["thumburl"])
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        im.thumbnail((760, 760))
        im.save(os.path.join(qa, f"fish{i}.jpg"), "JPEG", quality=85)
        print(f"  fish{i}: {info_['license']} | {info_['author'][:50]} | {title}", flush=True)
        time.sleep(1.5)

    # 2) the confirmed picks
    path = os.path.join(IMG, "credits.json")
    manifest = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
    for key, title in PICKS.items():
        print(f"== {key} <- {title}", flush=True)
        info_ = info(title)
        raw = download(info_["thumburl"])
        save(Image.open(io.BytesIO(raw)).convert("RGB"), key)
        manifest[key] = {
            "file": f"assets/img/{key}.jpg", "file_sm": f"assets/img/{key}-sm.jpg",
            "title": title.replace("File:", ""), "author": info_["author"],
            "license": info_["license"], "page": info_["page"], "desc": info_["desc"],
        }
        print(f"   {info_['license']} | {info_['author'][:60]}", flush=True)
        time.sleep(1.5)

    json.dump(manifest, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("\ncredits now has", len(manifest), "entries")


if __name__ == "__main__":
    main()
