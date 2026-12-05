# -*- coding: utf-8 -*-
"""Build driving routes for the updated (Route E) itinerary with OSRM.

Output: assets/routes.js  ->  window.__ROUTES__ = {...}
Also prints a validation table (OSRM distance vs. the doc's Google-Maps figures).
"""
import json
import math
import os
import sys
import time
import urllib.parse
import urllib.request

UA = "oman-4d3n-itinerary-map/1.0 (travel plan personal project)"
OSRM = "https://router.project-osrm.org/route/v1/driving/"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "routes.js")
POIS_JSON = os.path.join(ROOT, "data", "pois.json")

# Fallback coordinates (lon, lat); data/pois.json wins when present.
POI = {
    "mct":              (58.27380, 23.59950),  # Muscat International Airport
    "ruwi":             (58.54548, 23.59515),  # Ruwi Bus Station
    "nizwa_hotel":      (57.53000, 22.93400),  # 尼兹瓦老城住宿
    "souq":             (57.53469, 22.93430),  # Nizwa Souq / goat market
    "cheese_prata":     (57.52900, 22.93170),  # Cheese Prata, Al Aqr
    "turath":           (57.53500, 22.93400),  # Turath Al Mandi
    "misfat":           (57.31141, 23.14063),  # Misfat Al Abriyeen
    "bait_al_arab":     (57.61000, 22.87900),  # Bait Al Arab, Firq
    "mih_hotel":        (58.43566, 23.59444),  # Muscat International Hotel
    "muttrah_fort":     (58.56712, 23.62050),  # Muttrah Fort
    "muttrah_corniche": (58.56300, 23.61900),  # Muttrah Corniche
    "fish_house":       (58.54401, 23.60324),  # Fish House Restaurant, Ruwi
    "marina":           (58.60636, 23.58200),  # Marina Bandar Al Rowdha
    "ocean_basket":     (58.60500, 23.58300),  # Ocean Basket (near marina)
    "bandar_jissah":    (58.65164, 23.54992),  # Bandar Jissah viewpoint
    "qantab":           (58.62943, 23.56265),  # Qantab Beach
    "yiti":             (58.65200, 23.51150),  # Yiti viewpoint
    "mehrab":           (58.40200, 23.58200),  # Mehrab Mandi, Al Ghubrah South
    "deira_bus":        (55.34690, 25.27600),  # Al Khanjry pickup, Deira (Dubai)
}

# day -> driving waypoints, in order
DAYS = {
    "d1": ["mct", "nizwa_hotel"],
    "d2": ["nizwa_hotel", "misfat", "bait_al_arab", "mih_hotel", "muttrah_fort",
           "fish_house", "mih_hotel"],
    "d3": ["mih_hotel", "marina", "bandar_jissah", "qantab", "yiti", "mehrab", "mih_hotel"],
    "d4": ["mih_hotel", "mct"],
}

# The intercity bus leg is drawn on its own small map.
EXTRA = {
    "bus": ["deira_bus", "ruwi"],
}

# Plan figures from the doc (km, minutes) per leg, for validation only.
PLAN = {
    ("d1", 0): (150, 105),
    ("d2", 0): (57, 55),
    ("d2", 1): (61, 55),
    ("d2", 2): (161, 94),
    ("d2", 3): (20, 20),    # hotel -> Muttrah Fort
    ("d2", 4): (5, 10),     # Muttrah -> Fish House (Ruwi)
    ("d2", 5): (18, 20),    # Ruwi -> hotel
    ("d3", 0): (26, 25),    # hotel -> marina
    ("d3", 1): (8, 15),     # marina -> Bandar Jissah viewpoint
    ("d3", 2): (5, 10),     # viewpoint -> Qantab
    ("d3", 3): (10, 15),    # Qantab -> Yiti
    ("d3", 4): (45, 45),    # Yiti -> Al Ghubra
    ("d3", 5): (4, 7),      # Al Ghubra -> hotel
    ("d4", 0): (19, 18),
}


def load_pois():
    if not os.path.exists(POIS_JSON):
        return POI
    with open(POIS_JSON, encoding="utf-8") as fh:
        data = json.load(fh)
    coords = dict(POI)
    for p in data.get("pois", []):
        coords[p["id"]] = (p["lon"], p["lat"])
    return coords


def dp_simplify(points, tol_m):
    if len(points) < 3:
        return points

    def seg_dist(p, a, b):
        kx = 111320.0 * math.cos(math.radians((a[1] + b[1]) / 2))
        ky = 110540.0
        ax, ay = a[0] * kx, a[1] * ky
        bx, by = b[0] * kx, b[1] * ky
        px, py = p[0] * kx, p[1] * ky
        dx, dy = bx - ax, by - ay
        if dx == 0 and dy == 0:
            return math.hypot(px - ax, py - ay)
        t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
        return math.hypot(px - (ax + t * dx), py - (ay + t * dy))

    def rec(pts):
        if len(pts) < 3:
            return pts
        a, b = pts[0], pts[-1]
        idx, best = -1, -1.0
        for i in range(1, len(pts) - 1):
            d = seg_dist(pts[i], a, b)
            if d > best:
                best, idx = d, i
        if best <= tol_m:
            return [a, b]
        return rec(pts[:idx + 1])[:-1] + rec(pts[idx:])

    sys.setrecursionlimit(10000)
    return rec(points)


def request(day_id, ids, tol=40.0):
    coords = ";".join(f"{POI[i][0]},{POI[i][1]}" for i in ids)
    url = OSRM + coords + "?" + urllib.parse.urlencode(
        {"overview": "full", "geometries": "geojson", "steps": "false"})
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    if payload.get("code") != "Ok":
        raise RuntimeError(f"OSRM {day_id}: {payload.get('code')} {payload.get('message')}")
    route = payload["routes"][0]
    legs = [{"from": ids[i], "to": ids[i + 1],
             "km": round(l["distance"] / 1000.0, 1),
             "min": round(l["duration"] / 60.0)} for i, l in enumerate(route["legs"])]
    pts = [[round(c[0], 5), round(c[1], 5)] for c in route["geometry"]["coordinates"]]
    simp = dp_simplify(pts, tol)
    return {"id": day_id, "waypoints": ids,
            "km": round(route["distance"] / 1000.0, 1),
            "min": round(route["duration"] / 60.0),
            "legs": legs,
            "line": [[p[1], p[0]] for p in simp]}


def main():
    global POI
    POI = load_pois()
    missing = [i for ids in list(DAYS.values()) + list(EXTRA.values())
               for i in ids if i not in POI]
    if missing:
        print("missing coordinates for:", sorted(set(missing)))
        return 1

    out = {}
    total_km = total_min = 0
    print(f"{'day':4s} {'from':>15s} -> {'to':<15s} {'OSRM km':>8s} {'plan km':>8s} "
          f"{'OSRM min':>9s} {'plan min':>9s}")
    print("-" * 80)
    for day_id, ids in DAYS.items():
        try:
            r = request(day_id, ids)
        except Exception as exc:  # noqa: BLE001
            print(f"{day_id}: FAILED {exc}")
            continue
        out[day_id] = r
        total_km += r["km"]
        total_min += r["min"]
        for i, leg in enumerate(r["legs"]):
            pk, pm = PLAN.get((day_id, i), (None, None))
            flag = ""
            if pk and leg["km"] > 0:
                ratio = leg["km"] / pk
                if ratio > 1.5 or ratio < 0.7:
                    flag = "  <-- check"
            print(f"{day_id:4s} {leg['from']:>15s} -> {leg['to']:<15s} "
                  f"{leg['km']:8.1f} {str(pk or '-'):>8s} {leg['min']:9d} {str(pm or '-'):>9s}{flag}")
        print(f"{day_id:4s} {'':>15s}    {'TOTAL':<15s} {r['km']:8.1f} {'':>8s} {r['min']:9d}"
              f"   ({len(r['line'])} pts)")
        time.sleep(1.6)

    print("-" * 80)
    print(f"self-drive total: {total_km:.1f} km / {total_min} min ({total_min/60:.1f} h)"
          f"   doc says ~600 km (fuel section: ~630 km)")

    for key, ids in EXTRA.items():
        try:
            r = request(key, ids, tol=120.0)
            out[key] = r
            print(f"{key}: {r['km']:.1f} km / {r['min']} min ({len(r['line'])} pts)")
        except Exception as exc:  # noqa: BLE001
            print(f"{key}: FAILED {exc}")
        time.sleep(1.6)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write("// Driving geometry generated from OSRM (OpenStreetMap) - "
                 "coordinates are [lat, lon] for Leaflet.\n")
        fh.write("window.__ROUTES__ = ")
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")
    print(f"wrote {OUT}  ({os.path.getsize(OUT)/1024:.1f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
