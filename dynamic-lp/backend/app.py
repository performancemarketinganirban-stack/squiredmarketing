"""Squired dynamic landing page — Flask server + NumPy tab ranking.

Run:  pip install -r requirements.txt && python app.py   → http://localhost:5000
"""
from __future__ import annotations

import csv
import re
import threading
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from flask import Flask, abort, jsonify, request, send_from_directory

ROOT = Path(__file__).resolve().parent
FRONTEND = ROOT.parent / "frontend"
LEADS_CSV = ROOT / "leads.csv"

TABS = ["sm", "ecom", "brand", "cases"]  # Home and Contact are fixed, not ranked

# Keywords per signal → which tab they point at. Rows = signals, cols = TABS.
SIGNALS = {
    "social":      [1.0, 0.0, 0.4, 0.0],
    "instagram":   [1.0, 0.0, 0.3, 0.0],
    "meta":        [0.9, 0.1, 0.3, 0.0],
    "reel":        [0.9, 0.0, 0.3, 0.0],
    "amazon":      [0.0, 1.0, 0.0, 0.2],
    "flipkart":    [0.0, 1.0, 0.0, 0.2],
    "ecom":        [0.0, 1.0, 0.0, 0.1],
    "marketplace": [0.0, 1.0, 0.0, 0.2],
    "roas":        [0.0, 0.9, 0.0, 0.3],
    "brand":       [0.3, 0.0, 1.0, 0.0],
    "affiliate":   [0.0, 0.1, 1.0, 0.0],
    "orm":         [0.1, 0.0, 1.0, 0.0],
    "review":      [0.1, 0.2, 0.8, 0.1],
    "case":        [0.0, 0.0, 0.0, 1.0],
    "result":      [0.0, 0.1, 0.0, 0.9],
    "proof":       [0.0, 0.1, 0.0, 0.9],
}
VOCAB = list(SIGNALS)
W = np.array([SIGNALS[k] for k in VOCAB], dtype=np.float64)  # (n_signals, n_tabs)

PRIOR = np.array([0.20, 0.45, 0.15, 0.20])  # agency default: Ecom leads
_clicks = np.ones(len(TABS))                # Laplace-smoothed sitewide clicks
_lock = threading.Lock()

app = Flask(__name__, static_folder=None)


def signal_vector(text: str) -> np.ndarray:
    tokens = re.findall(r"[a-z]+", text.lower())
    return np.array([any(t.startswith(k) for t in tokens) for k in VOCAB], dtype=np.float64)


def rank_tabs(text: str, local_clicks: np.ndarray) -> np.ndarray:
    """Softmax over: intent (UTM/referrer) + visitor history + sitewide popularity + prior."""
    intent = signal_vector(text) @ W                       # (n_tabs,)
    visitor = np.log1p(local_clicks)                       # this visitor's own clicks
    with _lock:
        popularity = np.log(_clicks / _clicks.sum())      # everyone's clicks
    logits = 2.5 * intent + 0.8 * visitor + 0.3 * popularity + np.log(PRIOR)
    exp = np.exp(logits - logits.max())
    return exp / exp.sum()


@app.get("/api/rank")
def api_rank():
    text = " ".join(request.args.get(k, "") for k in
                    ("utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref", "q"))
    raw = request.args.get("clicks", "")
    try:
        local = np.array([float(x) for x in raw.split(",")]) if raw else np.zeros(len(TABS))
        if local.shape != (len(TABS),):
            raise ValueError
    except ValueError:
        local = np.zeros(len(TABS))
    local = np.clip(local, 0, 50)
    probs = rank_tabs(text, local)
    order = [TABS[i] for i in np.argsort(-probs)]
    return jsonify(lead=order[0], order=order,
                   scores={t: round(float(p), 4) for t, p in zip(TABS, probs)})


@app.post("/api/track")
def api_track():
    tab = (request.get_json(silent=True) or {}).get("tab")
    if tab in TABS:
        with _lock:
            _clicks[TABS.index(tab)] += 1
    return ("", 204)


@app.post("/api/lead")
def api_lead():
    d = request.get_json(silent=True) or {}
    row = {k: str(d.get(k, ""))[:300].replace("\n", " ") for k in ("name", "brand", "phone", "gmv", "message")}
    if not row["name"] or not row["phone"]:
        return jsonify(ok=False, error="Name and phone are required"), 400
    new = not LEADS_CSV.exists()
    with _lock, LEADS_CSV.open("a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["ts", *row])
        if new:
            w.writeheader()
        w.writerow({"ts": datetime.now(timezone.utc).isoformat(timespec="seconds"), **row})
    return jsonify(ok=True)


@app.get("/")
def index():
    return send_from_directory(FRONTEND, "index.html")


@app.get("/<path:path>")
def static_files(path: str):
    target = (FRONTEND / path).resolve()
    if not target.is_file() or FRONTEND.resolve() not in target.parents:
        abort(404)
    return send_from_directory(FRONTEND, path)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
