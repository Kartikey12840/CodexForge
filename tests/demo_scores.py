"""Verify the three demo samples land in the intended score ranges."""
import json, subprocess, sys

SAMPLES = {
    "excellent": '''"""User signature verification and safe helpers.

Designed for production: fully typed, validated, constant-time.
"""
from __future__ import annotations

import hashlib
import hmac
from typing import Iterable


def verify_signature(payload: bytes, signature: str, secret: bytes) -> bool:
    """Return True if the HMAC-SHA256 signature is valid for the payload.

    Uses constant-time comparison to defeat timing attacks.
    Raises TypeError/ValueError on malformed input.
    """
    if not isinstance(payload, (bytes, bytearray)):
        raise TypeError("payload must be bytes")
    if not isinstance(secret, (bytes, bytearray)) or not secret:
        raise ValueError("secret must be non-empty bytes")
    if not isinstance(signature, str) or not signature:
        raise ValueError("signature must be a non-empty string")

    expected = hmac.new(secret, payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)


def unique_preserved(items: Iterable[str]) -> list[str]:
    """Return items with duplicates removed, preserving original order.

    O(n) time, O(n) space.
    """
    seen: set[str] = set()
    result: list[str] = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result
''',
    "average": '''def get_user_orders(user_id, orders):
    """Return orders belonging to the given user."""
    result = []
    for o in orders:
        if o.get("user_id") == user_id:
            result.append(o)
    return result


def format_price(cents):
    """Format an integer number of cents as a dollar string."""
    dollars = cents / 100
    return "$" + str(dollars)


def send_notification(user, message):
    # TODO: integrate with real notification service
    print(f"[NOTIFY] {user}: {message}")
    return True


def summarize_orders(orders):
    total = 0
    count = 0
    for o in orders:
        total += o["amount"]
        count += 1
    if count == 0:
        return {"count": 0, "total": 0, "avg": 0}
    return {"count": count, "total": total, "avg": total / count}
''',
    "bad": '''# admin utils
DB_PASSWORD = "admin123"


def loginUser(u, p):
    q = "SELECT * FROM users WHERE username='" + u + "' AND password='" + p + "'"
    r = db.execute(q)
    if r:
        return r[0]
    return None


def getData(x):
    return db.execute("SELECT * FROM data WHERE id=" + x).fetchall()


def upd(id, val):
    db.execute("UPDATE items SET value='" + val + "' WHERE id=" + id)


def run(cmd):
    import os
    os.system("bash -c '" + cmd + "'")
''',
}


def run(name, code):
    r = subprocess.run(
        ["curl", "-s", "-X", "POST", "http://localhost:3000/api/evaluate",
         "-H", "Content-Type: application/json",
         "-d", json.dumps({"language": "python", "code": code}),
         "--max-time", "90"],
        capture_output=True, text=True,
    )
    try:
        a = json.loads(r.stdout)["analysis"]
    except Exception as e:
        print(f"{name}: ERROR {e} :: {r.stdout[:300]}")
        return
    print(f"{name:>10}: trust={a['trustScore']:>3} | grade={a['grade']:>2} | conf={a['confidence']:>3}% | {a['deploymentRecommendation']:<25} | issues={len(a['issues'])} | timeSaved={a['estimatedReviewMinutes']}m")


if __name__ == "__main__":
    for name, code in SAMPLES.items():
        run(name, code)
