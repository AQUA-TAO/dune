# -*- coding: utf-8 -*-
"""沙丘 merge.py - 跨平台分片合并（Windows 本地 & GitHub Actions 共用）
用法: python merge.py [输出路径]  （默认 E:\沙丘\沙丘.html 或 ./dist/沙丘.html）
"""
import sys, io, os

PARTS = ["p1_head.html", "p2_data.js", "p3_core.js", "p4a_ui.js",
         "p4b_ui.js", "p4c_ui.js", "p5_extra.js", "p6_smart.js"]
TAIL = "</script>\n</body>\n</html>\n"

def main():
    base = os.path.dirname(os.path.abspath(__file__))
    src = os.path.join(base, "dune")
    out = sys.argv[1] if len(sys.argv) > 1 else None
    if not out:
        out = r"E:\沙丘\沙丘.html" if os.name == "nt" else os.path.join(base, "dist", "沙丘.html")
    outdir = os.path.dirname(os.path.abspath(out))
    os.makedirs(outdir, exist_ok=True)
    buf = io.StringIO()
    for p in PARTS:
        with io.open(os.path.join(src, p), "r", encoding="utf-8") as f:
            buf.write(f.read())
        buf.write("\n")
    buf.write(TAIL)
    with io.open(out, "w", encoding="utf-8", newline="") as f:
        f.write(buf.getvalue())
    size = os.path.getsize(out)
    print("merged: %d bytes -> %s" % (size, out))

if __name__ == "__main__":
    main()
