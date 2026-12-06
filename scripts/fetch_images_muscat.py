# -*- coding: utf-8 -*-
"""Commons search for the Muscat-only plan's stops."""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

UA = "oman-4d3n-itinerary-map/1.0 (personal travel page)"
API = "https://commons.wikimedia.org/w/api.php"

SUBJECTS = {
    "al_alam":     ["Al Alam Palace", "Qasr al Alam Muscat"],
    "fish_market": ["Muttrah fish market", "Muscat fish market", "Mutrah fish market"],
    "sidab":       ["Sidab Oman", "Sidab Muscat"],
    "khayran":     ["Bandar Khayran", "Bandar Khiran Oman"],
    "qurum":       ["Qurum beach", "Qurum Muscat"],
    "tower":       ["Mutrah fort watchtower", "Riyam Muscat", "Muscat watchtower"],
    "bio":         ["bioluminescence beach", "sea sparkle Noctiluca", "bioluminescent waves"],
}


def fetch(url, tries=6):
    delay = 4.0
    last = None
    for _ in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            last = exc
            if exc.code in (429, 503):
                print(f"      429/503 backoff {delay:.0f}s", flush=True)
                time.sleep(delay)
                delay *= 1.7
                continue
            raise
        except Exception as exc:  # noqa: BLE001
            last = exc
            time.sleep(delay)
            delay *= 1.7
    raise RuntimeError(f"giving up {last}")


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
    params = {"action": "query", "generator": "search",
              "gsrsearch": f"filetype:bitmap {term}", "gsrnamespace": "6", "gsrlimit": "10",
              "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": "1600",
              "format": "json"}
    data = fetch(API + "?" + urllib.parse.urlencode(params))
    pages = (data.get("query") or {}).get("pages") or {}
    items = []
    for _, p in pages.items():
        ii = (p.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata") or {}

        def m(k):
            return strip_tags((meta.get(k) or {}).get("value", ""))

        items.append({"title": p.get("title"),
                      "page": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(p.get("title", "")),
                      "width": ii.get("width"), "height": ii.get("height"),
                      "thumburl": ii.get("thumburl") or ii.get("url"),
                      "license": m("LicenseShortName"), "author": m("Artist")[:180],
                      "desc": m("ImageDescription")[:200]})
    return items


result = {}
for key, terms in SUBJECTS.items():
    print(f"### {key}", flush=True)
    cands, seen = [], set()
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
        time.sleep(4.0)
    good = [c for c in cands if c["width"] >= 1100 and c["width"] >= c["height"] * 0.85
            and any(k in (c["license"] or "") for k in ("CC", "Public domain", "CC0"))]
    good.sort(key=lambda c: -(c["width"] or 0))
    result[key] = {"terms": terms, "candidates": (good or cands)[:8]}
    for c in result[key]["candidates"][:5]:
        print(f"   {c['license']:<13} {c['width']}x{c['height']}  {c['title'][:70]}", flush=True)

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   "qa", "commons_muscat.json")
with open(OUT, "w", encoding="utf-8") as fh:
    json.dump(result, fh, ensure_ascii=False, indent=2)
print("wrote", OUT, flush=True)
