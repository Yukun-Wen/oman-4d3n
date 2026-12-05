# -*- coding: utf-8 -*-
"""Focused lookups for the Route E stops that the first pass did not resolve."""
import json
import sys
import time
import urllib.parse
import urllib.request

UA = "oman-4d3n-itinerary-map/1.0 (travel plan personal project)"

NOMI = [
    "Muttrah Fort, Oman",
    "قلعة مطرح",
    "Fort de Muttrah",
    "Muttrah Fort viewpoint",
    "Yiti Beach, Oman",
    "Yiti Viewpoint Oman",
    "Ocean Basket Restaurant, Muscat, Oman",
    "Mehrab Mandi Restaurant, Muscat",
    "Al Ghubrah South, Muscat",
    "Sidab, Muscat",
]

PHOTON = [
    "Muttrah Fort",
    "Muttrah castle",
    "Yiti beach",
    "Yiti viewpoint",
    "Ocean Basket",
    "Bandar Jissah viewpoint",
    "Sidab Sea Tours",
    "Qantab",
]


def nominatim(q, limit=5):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q, "format": "jsonv2", "limit": str(limit), "addressdetails": "0"})
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode("utf-8"))


def photon(q, limit=8):
    url = "https://photon.komoot.io/api/?" + urllib.parse.urlencode(
        {"q": q, "limit": str(limit), "lang": "en"})
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode("utf-8")).get("features", [])


print("=== NOMINATIM ===", flush=True)
for q in NOMI:
    print(f"\n### {q}", flush=True)
    try:
        for c in nominatim(q):
            print(f"   {float(c['lat']):.5f},{float(c['lon']):.5f} [{c.get('type','')}/{c.get('category','')}] "
                  f"{c.get('display_name','')[:105]}", flush=True)
        else:
            pass
    except Exception as exc:  # noqa: BLE001
        print(f"   FAIL {exc}", flush=True)
    time.sleep(1.1)

print("\n=== PHOTON ===", flush=True)
for q in PHOTON:
    print(f"\n### {q}", flush=True)
    try:
        for f in photon(q):
            p = f.get("properties", {})
            lon, lat = f.get("geometry", {}).get("coordinates", [None, None])
            bits = [p.get(k) for k in ("name", "street", "city", "district", "state", "country") if p.get(k)]
            print(f"   P {lat:.5f},{lon:.5f} [{p.get('osm_key','')}/{p.get('osm_value','')}] "
                  f"{' | '.join(bits)[:100]}", flush=True)
    except Exception as exc:  # noqa: BLE001
        print(f"   FAIL {exc}", flush=True)
    time.sleep(0.6)
