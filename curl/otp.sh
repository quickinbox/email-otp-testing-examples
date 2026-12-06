#!/usr/bin/env bash
# Create a disposable inbox, wait for an email, print the first 4-8 digit code.
# Needs: curl, jq.
set -euo pipefail
BASE=https://quickinbox.net

ADDRESS=$(curl -s -X POST "$BASE/api/generate" \
  -H 'content-type: application/json' -d '{"minutes":10}' | jq -r .address)
LOCAL=${ADDRESS%@*}
echo "Send your verification email to: $ADDRESS"

for _ in $(seq 1 60); do
  BODY=$(curl -s "$BASE/api/inbox/$LOCAL")
  if [ "$(echo "$BODY" | jq '.messages | length')" -gt 0 ]; then
    echo "Subject: $(echo "$BODY" | jq -r '.messages[0].subject')"
    echo "Code:    $(echo "$BODY" | jq -r '.messages[0].text' | grep -oE '\b[0-9]{4,8}\b' | head -1)"
    exit 0
  fi
  sleep 2
done
echo "No email arrived in time" >&2
exit 1
