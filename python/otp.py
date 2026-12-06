"""Wait for a verification email and print the one-time code (OTP) and links inside it.

Python 3.8+, standard library only.

    python otp.py           -> creates a new inbox, prints the address, waits for an email
    python otp.py <local>   -> waits on an existing inbox (the part before @)
"""
import html
import json
import re
import sys
import time
import urllib.request

BASE = "https://quickinbox.net"


def _request(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method,
                                 headers={"content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=20) as res:
        return json.load(res)


def create_inbox(minutes=10):
    address = _request("POST", "/api/generate", {"minutes": minutes})["address"]
    return address, address.split("@")[0]


def wait_for_email(local, subject="", timeout=120):
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            for message in _request("GET", f"/api/inbox/{local}")["messages"]:
                if subject in message["subject"]:
                    return message
        except OSError:
            pass  # network blip: try again
        time.sleep(2)
    raise TimeoutError("No email arrived in time")


def extract_code(email):
    match = re.search(r"\b(\d{4,8})\b", email.get("text") or "")
    return match.group(1) if match else None


def extract_links(email):
    return [html.unescape(u) for u in re.findall(r'href="([^"]+)"', email.get("html") or "")]


if __name__ == "__main__":
    if len(sys.argv) > 1:
        local = sys.argv[1]
    else:
        address, local = create_inbox()
        print(f"Send your verification email to: {address}")
    print("Waiting for an email...")
    email = wait_for_email(local)
    print("Subject:", email["subject"])
    print("Code:   ", extract_code(email) or "(none found)")
    print("Links:  ", "\n         ".join(extract_links(email)) or "(none found)")
