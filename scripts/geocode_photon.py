# -*- coding: utf-8 -*-
"""Fourth pass via Photon (Komoot OSM geocoder) for the anchors Overpass/Nominatim missed."""
import json
import sys
import time
import urllib.parse
import urllib.request

UA = "oman-4d3n-itinerary-map/1.0 (travel plan personal project)"
ENDPOINT = "https://photon.komoot.io/api/"

QUERIES = [
    "Marina Bandar Al Rowdha",
    "Bandar Rowdha Muscat",
    "Bandar Al Rowdha",
    "Firq Nizwa Oman",
    "Al Firq Oman",
    "Quriyat Oman",
    "Bait Al Arab Firq",
    "Turath Al Mandi Nizwa",
    "Cheese Prata Nizwa Oman",
    "Al Isra Restaurant Quriyat Oman",
    "Mandi Bait Al Mandi Al Khuwair",
    "Elizabeth Hotel Azaiba Muscat",
    "Nizwa CIT Oman",
    "House 76 Nizwa",
    "Al Sumood Restaurant Quriyat",
    "Al Yahar Restaurant Nizwa",
    "Tiwi Restaurant Oman",
    "Misfat al Abriyeen",
    "Wadi Shab",
    "Bimmah sinkhole",
]


def search(q, limit=6):
    params = {"q": q, "limit": str(limit), "lang": "en"}
    url = ENDPOINT + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return json.loads(resp.read().decode("utf-8"))


for q in QUERIES:
    print(f"\n### {q}", flush=True)
    try:
        feats = search(q).get("features", [])
        if not feats:
            print("   (none)", flush=True)
        for f in feats:
            p = f.get("properties", {})
            lon, lat = f.get("geometry", {}).get("coordinates", [None, None])
            bits = [p.get(k) for k in ("name", "street", "city", "district", "state", "country") if p.get(k)]
            osm = f"{p.get('osm_type','')}/{p.get('osm_id','')}"
            print(f"   {lat},{lon} [{p.get('osm_key','')}/{p.get('osm_value','')}] "
                  f"{' | '.join(bits)[:110]}  ({osm})", flush=True)
    except Exception as exc:  # noqa: BLE001
        print(f"   FAIL {exc}", flush=True)
    time.sleep(0.7)
