# -*- coding: utf-8 -*-
"""Build driving routes with OSRM and validate coordinates against the plan's distances.

Output: site/assets/routes.js  ->  window.__ROUTES__ = {...}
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

# Coordinates come from data/pois.json (extracted from assets/data.js, which is
# the single source of truth for the itinerary points). Fallback copy below is
# only used if that file is missing.
POI = {
    "mct":          (58.27380, 23.59950),  # Muscat International Airport
    "nizwa_hotel":  (57.53000, 22.93400),  # 尼兹瓦老城住宿（步行到山羊市场）
    "souq":         (57.53469, 22.93430),  # Nizwa Souq
    "misfat":       (57.31141, 23.14063),  # Misfat Al Abriyeen
    "bait_al_arab": (57.61000, 22.87900),  # Bait Al Arab, Firq（高速旁）
    "mih_hotel":    (58.43566, 23.59444),  # Muscat International Hotel, Al Khuwair
    "mandis":       (58.42629, 23.58434),  # Bait Al Mandi (Mandi's), Al Maha St
    "karak_tea":    (58.57046, 23.57156),  # Karak Tea, Wadi Kabir
    "marina":       (58.60636, 23.58200),  # Marina Bandar Al Rowdha
    "bimmah":       (59.07193, 23.03584),  # Bimmah Sinkhole
    "wadi_shab":    (59.24675, 22.83971),  # Wadi Shab boat crossing
    "tiwi":         (59.25674, 22.82782),  # Anwar Tiwi Restaurant
    "al_isra":      (58.92100, 23.26400),  # Al Isra Restaurant, Quriyat
    "quriyat":      (58.91970, 23.26330),  # Quriyat town
    "al_sumood":    (58.96000, 23.24000),  # Al Sumood, Quriyat industrial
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

# day -> list of waypoint ids, in order
DAYS = {
    "d1": ["mct", "nizwa_hotel"],
    "d2": ["nizwa_hotel", "misfat", "bait_al_arab", "mih_hotel"],
    "d3": ["mih_hotel", "karak_tea", "marina", "bimmah", "wadi_shab", "quriyat", "mih_hotel"],
    "d4": ["mih_hotel", "mct"],
}

# Plan figures from the doc (km, minutes) per leg, for validation only.
PLAN = {
    ("d1", 0): (148, 88),
    ("d2", 0): (57, 55),
    ("d2", 1): (61, 55),
    ("d2", 2): (161, 94),
    ("d3", 2): (134, 88),   # marina -> Bimmah
    ("d3", 3): (31.5, 20),  # Bimmah -> Wadi Shab
    ("d3", 4): (70, 50),    # Wadi Shab -> Quriyat
    ("d3", 5): (97, 65),    # Quriyat -> hotel
    ("d4", 0): (19, 18),
}

# The doc gives hotel -> marina as one 26 km / 25 min movement, with the Karak Tea
# stop on the way; the route therefore runs through it as two legs.
PLAN_COMBINED = {("d3", 0, 1): (26, 25)}


def haversine(a, b):
    lon1, lat1 = a
    lon2, lat2 = b
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def dp_simplify(points, tol_m):
    """Douglas-Peucker on [lon,lat]; keep the shape, drop noise."""
    if len(points) < 3:
        return points

    def seg_dist(p, a, b):
        # metric approximation in degrees scaled to metres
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
        left = rec(pts[:idx + 1])
        right = rec(pts[idx:])
        return left[:-1] + right

    sys.setrecursionlimit(10000)
    return rec(points)


def request(day_id, ids):
    coords = ";".join(f"{POI[i][0]},{POI[i][1]}" for i in ids)
    params = {"overview": "full", "geometries": "geojson", "steps": "false",
              "annotations": "false"}
    url = OSRM + coords + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    if payload.get("code") != "Ok":
        raise RuntimeError(f"OSRM {day_id}: {payload.get('code')} {payload.get('message')}")
    route = payload["routes"][0]
    legs = []
    for i, leg in enumerate(route["legs"]):
        legs.append({"from": ids[i], "to": ids[i + 1],
                     "km": round(leg["distance"] / 1000.0, 1),
                     "min": round(leg["duration"] / 60.0)})
    pts = [[round(c[0], 5), round(c[1], 5)] for c in route["geometry"]["coordinates"]]
    simp = dp_simplify(pts, 40.0)
    return {
        "id": day_id,
        "waypoints": ids,
        "km": round(route["distance"] / 1000.0, 1),
        "min": round(route["duration"] / 60.0),
        "legs": legs,
        "line": [[p[1], p[0]] for p in simp],  # [lat, lon] for Leaflet
    }


def main():
    global POI
    POI = load_pois()
    missing = [i for ids in DAYS.values() for i in ids if i not in POI]
    if missing:
        print("missing coordinates for:", sorted(set(missing)))
        return 1
    out = {}
    total_km = 0.0
    total_min = 0
    print(f"{'day':4s} {'from':>13s} -> {'to':<13s} {'OSRM km':>8s} {'plan km':>8s} "
          f"{'OSRM min':>9s} {'plan min':>9s}")
    print("-" * 76)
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
            if pk is None:
                for (d, a, b), (ck, cm) in PLAN_COMBINED.items():
                    if d == day_id and a <= i <= b:
                        if i < b:
                            break
                        lo = r["legs"][a:i + 1]
                        ckm = sum(x["km"] for x in lo)
                        print(f"{day_id:4s} {r['legs'][a]['from']:>13s} ==cum=> "
                              f"{leg['to']:<13s} {ckm:8.1f} {str(ck):>8s} "
                              f"{'':>9s} {str(cm):>9s}   (combined {a}-{b})")
                        break
                else:
                    print(f"{day_id:4s} {leg['from']:>13s} -> {leg['to']:<13s} "
                          f"{leg['km']:8.1f} {'-':>8s} {leg['min']:9d} {'-':>9s}   (not itemised)")
                continue
            flag = ""
            if pk and leg["km"] > 0:
                ratio = leg["km"] / pk
                if ratio > 1.45 or ratio < 0.75:
                    flag = "  <-- check"
            print(f"{day_id:4s} {leg['from']:>13s} -> {leg['to']:<13s} "
                  f"{leg['km']:8.1f} {str(pk or '-'):>8s} {leg['min']:9d} {str(pm or '-'):>9s}{flag}")
        print(f"{day_id:4s} {'':>13s}    {'TOTAL':<13s} {r['km']:8.1f} {'':>8s} {r['min']:9d}"
              f"   ({len(r['line'])} pts)")
        time.sleep(1.6)

    print("-" * 76)
    print(f"grand total: {total_km:.1f} km / {total_min} min ({total_min/60:.1f} h)"
          f"   plan says ~820 km / 9h20")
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
