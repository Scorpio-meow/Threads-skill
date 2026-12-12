import importlib.util
import json
import sys

spec = importlib.util.spec_from_file_location("threads_client", sys.argv[1])
client = importlib.util.module_from_spec(spec)
spec.loader.exec_module(client)

cases = json.loads(sys.stdin.buffer.read().decode("utf-8"))
out = []
for case in cases:
    errors, warnings = client.check(case)
    out.append({"errors": errors, "warnings": warnings,
                "text_length": client.text_len(case.get("text") or ""),
                "links": sorted(client.links(case))})
sys.stdout.buffer.write(json.dumps(out, ensure_ascii=False).encode("utf-8"))
