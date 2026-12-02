#!/usr/bin/env python3
"""Snapshot upcoming Iowa schedules from the official hawkeyesports.com API into site/data/schedule.json (fallback for the live widget)."""
import json, urllib.request, datetime, sys, os
API = "https://hawkeyesports.com/website-api/schedule-events"
SPORTS = {"football": 6, "mbball": 8, "wbball": 21, "wrestling": 30}
out = {"asOf": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "source": "https://hawkeyesports.com/", "sports": {}}
for slug, sid in SPORTS.items():
    url = f"{API}?filter%5Bschedule.sport_id%5D={sid}&filter%5Bupcoming%5D=true&filter%5Bnot_cancelled%5D=true&sort=datetime&per_page=10&include=opponent,secondOpponent,schedule.sport,tournament"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (waveandwhiskey schedule snapshot)"})
    d = json.load(urllib.request.urlopen(req, timeout=30))
    out["sports"][slug] = [{"dt": e["datetime"], "tba": bool(e["tba"]), "venue": e["venue_type"], "opp": e.get("opponent_name") or "",
        "loc": e.get("location") or "", "promo": e.get("promo_title") or "", "tourney": (e.get("tournament") or {}).get("name", ""),
        "neutralPrep": e.get("neutral_event_preposition") or "vs"} for e in d["data"]]
    if not out["sports"][slug]:
        print("warning: no events for", slug, file=sys.stderr)
dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "schedule.json")
os.makedirs(os.path.dirname(dest), exist_ok=True)
json.dump(out, open(dest, "w"), indent=1)
print("wrote", dest, {k: len(v) for k, v in out["sports"].items()})
