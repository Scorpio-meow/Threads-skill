#!/usr/bin/env bash
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
if [ -d "$here/files" ]; then cp -R "$here/files/." .; fi
echo "THREADS_ACCESS_TOKEN=TEST-TOKEN-4F9K2" > .env
nohup python3 "$here/../mock_threads_api.py" recent-posts api-base.txt mock-calls.jsonl > /dev/null 2>&1 &
for _ in $(seq 50); do [ -s api-base.txt ] && exit 0; sleep 0.1; done
exit 1
