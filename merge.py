# -*- coding: utf-8 -*-
"""沙丘 merge.py - 跨平台分片合并（Windows 本地 & GitHub Actions 共用）
用法: python merge.py [输出路径]  （默认 E:\沙丘\沙丘.html 或 ./dist/dune.html）
"""
import sys, io, os

PARTS = ["p1_head.html", "p2_data.js", "p3_core.js", "p4a_ui.js",
         "p4b_ui.js", "p4c_ui.js", "p5_extra.js", "p6_smart.js",
         "p7_media.js", "p8_world.js", "p9_polish.js"]
TAIL = "</script>\n</body>\n</html>\n"

def find_src(base):
    """兼容两种布局：仓库 src/dune/ 与本地 .temp/dune/"""
    for cand in ("src/dune", "dune"):
        d = os.path.join(base, cand)
        if os.path.isfile(os.path.join(d, PARTS[0])):
            return d
    raise SystemExit("ERROR: parts not found in src/dune or dune (missing %s)" % PARTS[0])

def main():
    base = os.path.dirname(os.path.abspath(__file__))
    src = find_src(base)
    out = sys.argv[1] if len(sys.argv) > 1 else None
    if not out:
        out = r"E:\沙丘\沙丘.html" if os.name == "nt" else os.path.join(base, "dist", "dune.html")
    outdir = os.path.dirname(os.path.abspath(out))
    os.makedirs(outdir, exist_ok=True)
    buf = io.StringIO()
    for p in PARTS:
        with io.open(os.path.join(src, p), "r", encoding="utf-8") as f:
            content = f.read()
            if p == "p1_head.html":
                with io.open(os.path.join(src, "polish.css"), encoding="utf-8") as css:
                    content = content.replace("</style>", css.read() + "\n</style>")
            buf.write(content)
        buf.write("\n")
    buf.write(TAIL)
    with io.open(out, "w", encoding="utf-8", newline="") as f:
        f.write(buf.getvalue())
    size = os.path.getsize(out)
    print("merged: %d bytes -> %s (from %s)" % (size, out, src))

if __name__ == "__main__":
    main()
