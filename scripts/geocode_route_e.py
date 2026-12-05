# -*- coding: utf-8 -*-
"""Geocode the POIs of the updated (Route E) itinerary.

Tries Photon first (better for small POIs), then Nominatim.
Prints ranked candidates so the right object can be picked by eye.
"""
import json
import sys
import time
import urllib.parse
import urllib.request

UA = "oman-4d3n-itinerary-map/1.0 (travel plan personal project)"

QUERIES = [
    ("deira_bus",     "Al Khanjry Transport Dubai Deira"),
    ("abu_hail",      "Abu Hail Metro Station Dubai"),
    ("dnata_deira",   "DNATA Deira Dubai"),
    ("ruwi",          "Ruwi Bus Station Muscat"),
    ("muttrah_fort",  "Muttrah Fort Muscat"),
    ("muttrah_souq",  "Muttrah Souq Muscat"),
    ("muttrah_corn",  "Muttrah Corniche Muscat"),
    ("fish_house",    "Fish House Restaurant Ruwi Muscat"),
    ("ocean_basket",  "Ocean Basket Muscat"),
    ("bandar_jissah", "Bandar Jissah Oman"),
    ("qantab",        "Qantab Beach Oman"),
    ("yiti",          "Yiti Oman"),
    ("mehrab",        "Mehrab Mandi Al Ghubra Muscat"),
    ("al_ghubra",     "Al Ghubra Muscat"),
    ("al_bustan",     "Al Bustan Palace Muscat"),
    ("marina",        "Marina Bandar Al Rowdha"),
    ("nizwa_cit",     "Nizwa CIT hotel Oman"),
    ("cheese_prata",  "Al Aqr Nizwa"),
]


def photon(q, limit=6):
    url = "https://photon.komoot.io/api/?" + urllib.parse.urlencode(
        {"q": q, "limit": str(limit), "lang": "en"})
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode("utf-8")).get("features", [])


def nominatim(q, limit=4):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q, "format": "jsonv2", "limit": str(limit), "addressdetails": "0"})
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode("utf-8"))


for pid, q in QUERIES:
    print(f"\n### {pid}  <-  {q}", flush=True)
    try:
        for f in photon(q):
            p = f.get("properties", {})
            lon, lat = f.get("geometry", {}).get("coordinates", [None, None])
            bits = [p.get(k) for k in ("name", "street", "city", "district", "state", "country") if p.get(k)]
            print(f"   P {lat:.5f},{lon:.5f} [{p.get('osm_key','')}/{p.get('osm_value','')}] "
                  f"{' | '.join(bits)[:100]}", flush=True)
    except Exception as exc:  # noqa: BLE001
        print(f"   photon FAIL {exc}", flush=True)
    time.sleep(0.6)
    try:
        for c in nominatim(q):
            print(f"   N {float(c['lat']):.5f},{float(c['lon']):.5f} "
                  f"[{c.get('type','')}/{c.get('category','')}] {c.get('display_name','')[:100]}", flush=True)
    except Exception as exc:  # noqa: BLE001
        print(f"   nominatim FAIL {exc}", flush=True)
    time.sleep(1.1)
