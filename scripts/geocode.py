# -*- coding: utf-8 -*-
"""Geocode the Oman itinerary POIs against Nominatim (OpenStreetMap).

Polite use: 1 request/second, identifying User-Agent.
Writes site/geocoded.json with {id: {name, q, lat, lon, display_name, ok}}.
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request

UA = "oman-4d3n-itinerary-map/1.0 (travel plan personal project)"
ENDPOINT = "https://nominatim.openstreetmap.org/search"

# id -> (label, nominatim query, fallback [lat, lon] or None)
PLACES = [
    ("mct", "马斯喀特国际机场 MCT", "Muscat International Airport, Oman", None),
    ("nizwa", "尼兹瓦（城区）", "Nizwa, Oman", None),
    ("nizwa_souq", "尼兹瓦集市 / 山羊市场", "Nizwa Souq, Nizwa, Oman", [22.9333, 57.5300]),
    ("nizwa_fort", "尼兹瓦堡", "Nizwa Fort, Oman", None),
    ("misfat", "Misfat Al Abriyeen 山村", "Misfat Al Abriyeen, Oman", None),
    ("firq", "Firq（Bait Al Arab 午餐）", "Firq, Oman", None),
    ("alkhuwair", "马斯喀特 Al Khuwair", "Al Khuwair, Muscat, Oman", None),
    ("azaiba", "Al Azaiba（Elizabeth 海边）", "Al Azaiba, Muscat, Oman", None),
    ("qurum", "Qurum 海边", "Qurum, Muscat, Oman", None),
    ("marina", "Marina Bandar Al Rowdha 码头", "Bandar Al Rowdha, Muscat, Oman", [23.5853, 58.6167]),
    ("bimmah", "Bimmah Sinkhole 天坑", "Bimmah Sinkhole, Oman", None),
    ("wadi_shab", "Wadi Shab 停车场", "Wadi Shab, Oman", None),
    ("tiwi", "Tiwi 村", "Tiwi, Oman", None),
    ("quriyat", "Quriyat 库赖亚特", "Quriyat, Oman", None),
    ("wadi_kabir", "Wadi Kabir（Karak Tea 早餐）", "Wadi Kabir, Muscat, Oman", None),
    ("al_bustan", "Al Bustan 一带海岸", "Al Bustan Palace, Muscat, Oman", None),
    ("sur", "Sur（参考）", "Sur, Oman", None),
]


def query(q):
    params = {"q": q, "format": "jsonv2", "limit": "1", "addressdetails": "0"}
    url = ENDPOINT + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main():
    out_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                            "site", "geocoded.json")
    data = {}
    for pid, label, q, fallback in PLACES:
        entry = {"id": pid, "name": label, "q": q, "lat": None, "lon": None,
                 "display_name": "", "ok": False, "source": ""}
        try:
            res = query(q)
            if res:
                good = None
                for cand in res:
                    cls = cand.get("category") or cand.get("class") or ""
                    if cls in ("boundary", "place"):
                        good = cand
                        break
                    good = good or cand
                entry["lat"] = float(good["lat"])
                entry["lon"] = float(good["lon"])
                entry["display_name"] = good.get("display_name", "")
                entry["source"] = "nominatim"
                entry["ok"] = True
                print(f"[ok]   {pid:12s} {entry['lat']:.5f},{entry['lon']:.5f}  {entry['display_name'][:70]}")
            else:
                print(f"[none] {pid:12s} no result for {q!r}")
        except Exception as exc:  # noqa: BLE001
            print(f"[fail] {pid:12s} {exc}")
        if not entry["ok"] and fallback:
            entry["lat"], entry["lon"] = fallback[0], fallback[1]
            entry["source"] = "fallback"
            entry["ok"] = True
            print(f"       {pid:12s} -> fallback {fallback}")
        data[pid] = entry
        time.sleep(1.1)  # Nominatim policy: max 1 req/s

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2)
    ok = sum(1 for v in data.values() if v["ok"])
    print(f"\nwrote {out_path}  ({ok}/{len(data)} resolved)")
    return 0 if ok == len(data) else 0


if __name__ == "__main__":
    sys.exit(main())
