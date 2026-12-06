# -*- coding: utf-8 -*-
"""Extra photos for plan A after Misfat is dropped: Nizwa fort / souq crafts / night / Muttrah port."""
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
QA = os.path.join(ROOT, "qa")

PICKS = {
    "nizwa_pottery": "File:Earthenware of Nizwa Souq I.jpg",
    "nizwa_night":   "File:Nizwa by night 01.jpg",
    "muttrah_port":  "File:Puerto de Mutrah, Omán, 2024-08-14, DD 04.jpg",
}
REVIEW = {
    "fortA": "File:Nizwa Fort, Oman 2024 13.jpg",
    "fortB": "File:Nizwa Fort, Oman 2024 3.jpg",
    "fortC": "File:Nizwa Fort Oman.jpg",
    "fortD": "File:Nizwa Fort, Oman 2024 15.jpg",
}
CROPS = {"nizwa_pottery": 4 / 3, "nizwa_night": 16 / 9, "muttrah_port": 16 / 9,
         "nizwa_fort": 4 / 3}
TOP_BIAS = {}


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
    return {"title": title,
            "page": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(title),
            "thumburl": ii.get("thumburl") or ii.get("url"),
            "license": m("LicenseShortName"), "author": m("Artist")[:160],
            "desc": m("ImageDescription")[:200]}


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
    im.resize((1280, max(1, round(1280 * h / w))), Image.LANCZOS).save(
        os.path.join(IMG, key + ".jpg"), "JPEG", quality=82, optimize=True, progressive=True)
    im.resize((640, max(1, round(640 * h / w))), Image.LANCZOS).save(
        os.path.join(IMG, key + "-sm.jpg"), "JPEG", quality=78, optimize=True, progressive=True)


def main():
    print("== review candidates ==", flush=True)
    for k, t in REVIEW.items():
        i = info(t)
        raw = download(i["thumburl"])
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        im.thumbnail((700, 700))
        im.save(os.path.join(QA, k + ".jpg"), "JPEG", quality=86)
        print(f"  {k}: {i['license']} | {i['author'][:50]}")
        time.sleep(1.5)

    path = os.path.join(IMG, "credits.json")
    manifest = json.load(open(path, encoding="utf-8"))
    for key, title in PICKS.items():
        print(f"== {key} <- {title}", flush=True)
        i = info(title)
        save(Image.open(io.BytesIO(download(i["thumburl"]))).convert("RGB"), key)
        manifest[key] = {"file": f"assets/img/{key}.jpg", "file_sm": f"assets/img/{key}-sm.jpg",
                         "title": title.replace("File:", ""), "author": i["author"],
                         "license": i["license"], "page": i["page"], "desc": i["desc"]}
        print(f"   {i['license']} | {i['author'][:60]}")
        time.sleep(1.5)
    json.dump(manifest, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("credits:", len(manifest))


if __name__ == "__main__":
    main()
