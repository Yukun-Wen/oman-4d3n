# -*- coding: utf-8 -*-
"""Geocode the POIs of the Muscat-only (no-Nizwa) plan."""
import json
import sys
import time
import urllib.parse
import urllib.request

UA = "oman-4d3n-itinerary-map/1.0 (travel plan personal project)"

QUERIES = [
    ("old_muscat",   "Old Muscat Oman"),
    ("gisa",         "Al Mawaleh North Muscat"),
    ("al_alam",      "Al Alam Palace Muscat"),
    ("fish_market",  "Muttrah Fish Market Muscat"),
    ("sidab",        "Sidab Oman"),
    ("bandar_khayran", "Bandar Khayran Oman"),
    ("al_bustan_beach", "Al Bustan Beach Muscat"),
    ("qurum_beach",  "Qurum Beach Muscat"),
    ("riyam",        "Riyam Park Muscat"),
    ("muttrah_tower", "Muttrah watchtower Muscat"),
    ("khaleefa",     "Khaleefa Mandi Ruwi Muscat"),
    ("bait_al_luban", "Bait Al Luban Muttrah"),
    ("ghamdan",      "Ghamdan Palace Muttrah"),
    ("muttrah_souq", "Mutrah Souq Muscat"),
]


def photon(q, limit=6):
    url = "https://photon.komoot.io/api/?" + urllib.parse.urlencode(
        {"q": q, "limit": str(limit), "lang": "en"})
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode("utf-8")).get("features", [])


for pid, q in QUERIES:
    print(f"\n### {pid}  <-  {q}", flush=True)
    try:
        for f in photon(q):
            p = f.get("properties", {})
            lon, lat = f.get("geometry", {}).get("coordinates", [None, None])
            bits = [p.get(k) for k in ("name", "street", "city", "district", "state", "country") if p.get(k)]
            print(f"   {lat:.5f},{lon:.5f} [{p.get('osm_key','')}/{p.get('osm_value','')}] "
                  f"{' | '.join(bits)[:105]}", flush=True)
    except Exception as exc:  # noqa: BLE001
        print(f"   FAIL {exc}", flush=True)
    time.sleep(0.8)
