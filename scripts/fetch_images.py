# -*- coding: utf-8 -*-
"""Search Wikimedia Commons for freely licensed photos of each itinerary stop.

Writes qa/commons_candidates.json with URLs + license metadata for review.
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request

UA = "oman-4d3n-itinerary-map/1.0 (travel plan personal project)"
API = "https://commons.wikimedia.org/w/api.php"

SUBJECTS = {
    "goat_market": ["Nizwa goat market", "Nizwa livestock market", "Nizwa cattle market"],
    "nizwa_fort": ["Nizwa Fort"],
    "misfat": ["Misfat Al Abriyeen", "Misfah Oman"],
    "muttrah_fort": ["Muttrah Fort"],
    "muttrah_corniche": ["Muttrah corniche", "Muttrah harbour", "Muttrah Souq"],
    "dolphin": ["spinner dolphin Oman", "dolphins Muscat", "Stenella longirostris"],
    "bandar_jissah": ["Bandar Jissah", "Bandar Khayran"],
    "qantab": ["Qantab", "Qantab beach Oman"],
    "yiti": ["Yiti Oman", "Yiti beach"],
    "bustan": ["Al Bustan Palace", "Al Bustan Muscat"],
    "oman_road": ["Muscat coastal road", "Oman mountains coastal highway"],
    "mandi_food": ["Omani mandi rice", "shuwa Oman food", "Omani food"],
    "nizwa_souq": ["Nizwa souq", "Nizwa market"],
}

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   "qa", "commons_candidates.json")


def api(params):
    params = dict(params)
    params["format"] = "json"
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def strip_tags(s):
    out, depth = [], 0
    for ch in s or "":
        if ch == "<":
            depth += 1
        elif ch == ">":
            depth = max(0, depth - 1)
        elif depth == 0:
            out.append(ch)
    return "".join(out).strip()


def search(term):
    data = api({
        "action": "query", "generator": "search",
        "gsrsearch": f"filetype:bitmap {term}", "gsrnamespace": "6", "gsrlimit": "10",
        "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": "1600",
    })
    pages = (data.get("query") or {}).get("pages") or {}
    items = []
    for _, p in pages.items():
        ii = (p.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata") or {}
        def m(k):
            return strip_tags((meta.get(k) or {}).get("value", ""))
        items.append({
            "title": p.get("title"),
            "page": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(p.get("title", "")),
            "width": ii.get("width"), "height": ii.get("height"),
            "thumburl": ii.get("thumburl") or ii.get("url"),
            "license": m("LicenseShortName"),
            "author": m("Artist")[:120],
            "credit": m("Credit")[:120],
            "desc": m("ImageDescription")[:200],
        })
    return items


result = {}
for key, terms in SUBJECTS.items():
    print(f"### {key}", flush=True)
    cands = []
    seen = set()
    for t in terms:
        try:
            for it in search(t):
                if it["title"] in seen:
                    continue
                seen.add(it["title"])
                if not it["thumburl"] or not it["width"]:
                    continue
                cands.append(it)
        except Exception as exc:  # noqa: BLE001
            print(f"   FAIL {t}: {exc}", flush=True)
        time.sleep(0.5)
    # prefer landscape, big enough, permissively licensed
    good = [c for c in cands if c["width"] >= 1000 and c["width"] >= c["height"] * 0.9
            and any(k in (c["license"] or "") for k in ("CC", "Public domain", "CC0", "GFDL"))]
    good.sort(key=lambda c: (-(c["width"] or 0)))
    result[key] = {"terms": terms, "candidates": (good or cands)[:6]}
    for c in result[key]["candidates"][:4]:
        print(f"   {c['license']:<14} {c['width']}x{c['height']}  {c['title'][:70]}", flush=True)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as fh:
    json.dump(result, fh, ensure_ascii=False, indent=2)
print(f"\nwrote {OUT}")
