# -*- coding: utf-8 -*-
"""Build driving routes for both plans with OSRM.

Output: assets/routes.js -> window.__ROUTES__ = { nizwa: {d1..d4}, muscat: {d1..d4}, bus: {...} }
Also prints a validation table (OSRM distance vs. each doc's Google-Maps figures).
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

PLANS = {
    # 去尼兹瓦（路线 E）
    "nizwa": {
        "d1": ["mct", "nizwa_hotel"],
        "d2": ["nizwa_hotel", "misfat", "bait_al_arab", "mih_hotel", "muttrah_fort",
               "fish_house", "mih_hotel"],
        "d3": ["mih_hotel", "marina", "bandar_jissah", "qantab", "yiti", "mehrab", "mih_hotel"],
        "d4": ["mih_hotel", "mct"],
    },
    # 不去尼兹瓦（只玩马斯喀特一带）
    "muscat": {
        "d1": ["mct", "old_muscat", "sidab", "al_alam", "old_muscat"],
        "d2": ["old_muscat", "fish_market", "old_muscat", "sidab", "marina", "ocean_basket",
               "bandar_jissah", "qantab", "bandar_khayran", "yiti", "qantab",
               "al_bustan_beach", "khaleefa", "old_muscat"],
        "d3": ["old_muscat", "muttrah_souq", "qurum_beach", "muttrah_tower", "gisa"],
        "d4": ["gisa", "mct"],
    },
}

# The intercity bus leg is drawn on its own small map, shared by both plans.
EXTRA = {"bus": ["deira_bus", "ruwi"]}

# Plan figures from each doc (km, minutes) per leg, for validation only.
PLAN = {
    "nizwa": {
        ("d1", 0): (150, 105),
        ("d2", 0): (57, 55), ("d2", 1): (61, 55), ("d2", 2): (161, 94),
        ("d2", 3): (20, 20), ("d2", 4): (5, 10), ("d2", 5): (18, 20),
        ("d3", 0): (26, 25), ("d3", 1): (8, 15), ("d3", 2): (5, 10),
        ("d3", 3): (10, 15), ("d3", 4): (45, 45), ("d3", 5): (4, 7),
        ("d4", 0): (19, 18),
    },
    "muscat": {
        ("d1", 0): (45, 40), ("d1", 1): (1, 5), ("d1", 2): (2, 10), ("d1", 3): (2, 10),
        ("d2", 0): (4, 10), ("d2", 1): (4, 10), ("d2", 2): (1, 5), ("d2", 3): (4, 10),
        ("d2", 4): (3, 5), ("d2", 5): (10, 15), ("d2", 6): (5, 10), ("d2", 7): (15, 20),
        ("d2", 8): (10, 15), ("d2", 9): (10, 15), ("d2", 10): (5, 10), ("d2", 11): (10, 15),
        ("d2", 12): (8, 15),
        ("d3", 0): (5, 10), ("d3", 1): (12, 20), ("d3", 2): (12, 20), ("d3", 3): (40, 35),
        ("d4", 0): (4, 10),
    },
}

PLAN_TOTALS = {"nizwa": (600, "约 600 km（燃油段按 630 km）"), "muscat": (210, "约 210 km")}


def load_pois():
    with open(POIS_JSON, encoding="utf-8") as fh:
        data = json.load(fh)
    return {p["id"]: (p["lon"], p["lat"]) for p in data["pois"]}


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


def request(poi, key, ids, tol=40.0):
    coords = ";".join(f"{poi[i][0]},{poi[i][1]}" for i in ids)
    url = OSRM + coords + "?" + urllib.parse.urlencode(
        {"overview": "full", "geometries": "geojson", "steps": "false"})
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    if payload.get("code") != "Ok":
        raise RuntimeError(f"OSRM {key}: {payload.get('code')} {payload.get('message')}")
    route = payload["routes"][0]
    legs = [{"from": ids[i], "to": ids[i + 1],
             "km": round(l["distance"] / 1000.0, 1),
             "min": round(l["duration"] / 60.0)} for i, l in enumerate(route["legs"])]
    pts = [[round(c[0], 5), round(c[1], 5)] for c in route["geometry"]["coordinates"]]
    simp = dp_simplify(pts, tol)
    return {"id": key, "waypoints": ids,
            "km": round(route["distance"] / 1000.0, 1),
            "min": round(route["duration"] / 60.0),
            "legs": legs,
            "line": [[p[1], p[0]] for p in simp]}


def main():
    poi = load_pois()
    missing = [i for days in PLANS.values() for ids in days.values() for i in ids if i not in poi]
    missing += [i for ids in EXTRA.values() for i in ids if i not in poi]
    if missing:
        print("missing coordinates for:", sorted(set(missing)))
        return 1

    out = {}
    for plan_name, days in PLANS.items():
        print(f"\n===== {plan_name} =====")
        print(f"{'day':4s} {'from':>16s} -> {'to':<16s} {'OSRM km':>8s} {'plan km':>8s} "
              f"{'OSRM min':>9s} {'plan min':>9s}")
        print("-" * 82)
        out[plan_name] = {}
        total_km = total_min = 0
        for day_id, ids in days.items():
            try:
                r = request(poi, day_id, ids)
            except Exception as exc:  # noqa: BLE001
                print(f"{day_id}: FAILED {exc}")
                continue
            out[plan_name][day_id] = r
            total_km += r["km"]
            total_min += r["min"]
            for i, leg in enumerate(r["legs"]):
                pk, pm = PLAN[plan_name].get((day_id, i), (None, None))
                flag = ""
                if pk and leg["km"] > 0:
                    ratio = leg["km"] / pk
                    if ratio > 2.2 or ratio < 0.45:
                        flag = "  <-- check"
                print(f"{day_id:4s} {leg['from']:>16s} -> {leg['to']:<16s} "
                      f"{leg['km']:8.1f} {str(pk or '-'):>8s} {leg['min']:9d} "
                      f"{str(pm or '-'):>9s}{flag}")
            print(f"{day_id:4s} {'':>16s}    {'TOTAL':<16s} {r['km']:8.1f} {'':>8s} "
                  f"{r['min']:9d}   ({len(r['line'])} pts)")
            time.sleep(1.5)
        doc_km, doc_note = PLAN_TOTALS[plan_name]
        print("-" * 82)
        print(f"{plan_name} self-drive total: {total_km:.1f} km / {total_min} min "
              f"({total_min/60:.1f} h)   doc says {doc_note}  -> "
              f"{(total_km-doc_km)/doc_km*100:+.0f}%")

    for key, ids in EXTRA.items():
        try:
            r = request(poi, key, ids, tol=120.0)
            out[key] = r
            print(f"\nbus: {r['km']:.1f} km / {r['min']} min ({len(r['line'])} pts)")
        except Exception as exc:  # noqa: BLE001
            print(f"bus: FAILED {exc}")
        time.sleep(1.5)

    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write("// Driving geometry generated from OSRM (OpenStreetMap) - "
                 "coordinates are [lat, lon] for Leaflet.\n")
        fh.write("window.__ROUTES__ = ")
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")
    print(f"\nwrote {OUT}  ({os.path.getsize(OUT)/1024:.1f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
