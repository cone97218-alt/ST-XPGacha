import json
import sys

d = json.load(open(r"D:\自制酒馆助手脚本\ST-XPGacha\src\data\builtin-tags.json", encoding="utf-8"))
tags = d["tags"]
start = int(sys.argv[1])
end = min(int(sys.argv[2]), len(tags))

for b in range(start, end, 100):
    chunk = tags[b : min(b + 100, end)]
    print(f"=== BATCH {b//100 + 1} ({b}-{b+len(chunk)-1}) ===")
    line = " | ".join(
        f"{i+b}:{t['c']}:{t['z']}" + (f"({t['j']})" if t.get("j") else "")
        for i, t in enumerate(chunk)
    )
    print(line)
