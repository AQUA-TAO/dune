# -*- coding: utf-8 -*-
"""沙丘 · 联网服务（可选增强，127.0.0.1:8730）
转发新浪外盘行情 + 新浪财经滚动要闻 + GitHub 版本检查/自动更新。
纯标准库 + subprocess(git)，零 pip 依赖。
不启动也不影响沙丘核心功能。
"""
import json
import os
import re
import subprocess
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from news_source import read_news

PORT = 8730
REPO_DIR = r"E:\dune"          # 本地 git 仓库（用于版本检查）
SINA_K_URL = ("https://stock2.finance.sina.com.cn/futures/api/jsonp.php/"
              "var%20_=/GlobalFuturesService.getGlobalFuturesDailyKLine?symbol=XAU")
SINA_RT_URL = "https://hq.sinajs.cn/list=hf_XAU"
SINA_NEWS_URL = ("https://feed.mix.sina.com.cn/api/roll/get"
                "?pageid=153&lid=2516&k=&num=80&page=1")
HEADERS = {"Referer": "https://finance.sina.com.cn",
           "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
CORS = {"Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"}


def http_get(url, timeout=12):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


def git(*args):
    """运行 git 命令并返回 stdout"""
    r = subprocess.run(["git"] + list(args), capture_output=True,
                       text=True, cwd=REPO_DIR, timeout=15)
    return r.stdout.strip() if r.returncode == 0 else ""


def _f(x):
    try:
        return float(x)
    except (ValueError, TypeError):
        return None


def check_version():
    """从本地仓库获取最新版本号"""
    try:
        # 直接读本地源文件（git pull 后即为最新）
        p2 = os.path.join(REPO_DIR, "src", "dune", "p2_data.js")
        with open(p2, "r", encoding="utf-8") as f:
            raw = f.read()
        m = re.search(r"DUNE_VERSION\s*=\s*'([^']+)'", raw)
        if m:
            return m.group(1)
    except Exception:
        pass
    return None


def build_latest_html():
    """用远程最新分片合并出最新 HTML"""
    try:
        # 拉取远程最新到本地
        git("pull", "origin", "main", "--ff-only")
        # 运行 merge.py
        merge = os.path.join(REPO_DIR, "merge.py")
        r = subprocess.run(["python", merge], capture_output=True,
                           text=True, timeout=30, cwd=REPO_DIR)
        if r.returncode == 0:
            html_path = r"E:\沙丘\沙丘.html"
            if os.path.isfile(html_path):
                with open(html_path, "r", encoding="utf-8") as f:
                    return f.read()
    except Exception:
        pass
    return None


def sina_kline(days):
    raw = http_get(SINA_K_URL)
    m = re.search(r"\[.*\]", raw, re.S)
    if not m:
        return None
    arr = json.loads(m.group(0))
    rows = []
    for it in arr[-days:]:
        try:
            rows.append({"date": it.get("date", ""),
                         "o": float(it["open"]), "h": float(it["high"]),
                         "l": float(it["low"]), "c": float(it["close"])})
        except (KeyError, ValueError, TypeError):
            continue
    return {"src": "新浪外盘(美元/盎司)", "usd": True, "k": rows}


def sina_rt():
    raw = http_get(SINA_RT_URL)
    m = re.search(r'hf_XAU="([^"]*)"', raw)
    if not m:
        return None
    f = m.group(1).split(",")
    if len(f) < 9:
        return {"err": "bad payload"}
    return {"src": "新浪实时", "symbol": "hf_XAU", "date": f[12] if len(f) > 12 else "",
            "price": _f(f[0]), "open": _f(f[8]), "high": _f(f[4]),
            "low": _f(f[5]), "prev": _f(f[7])}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def _json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        for k, v in CORS.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _html(self, html):
        body = html.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        for k, v in CORS.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        for k, v in CORS.items():
            self.send_header(k, v)
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        qs = {}
        if "?" in self.path:
            for kv in self.path.split("?", 1)[1].split("&"):
                if "=" in kv:
                    k, v = kv.split("=", 1)
                    qs[k] = v
        if path == "/ping":
            self._json({"ok": True, "service": "dune-proxy"})
            return
        if path == "/version":
            try:
                ver = check_version()
                self._json({"version": ver} if ver else {"err": "unknown"})
            except Exception as e:
                self._json({"err": str(e)}, 502)
            return
        if path == "/update":
            try:
                html = build_latest_html()
                if html:
                    self._html(html)
                else:
                    self._json({"err": "build failed"}, 502)
            except Exception as e:
                self._json({"err": str(e)}, 502)
            return
        if path == "/p/k":
            try:
                days = max(10, min(400, int(qs.get("days", "30"))))
            except ValueError:
                days = 30
            try:
                data = sina_kline(days)
                if data:
                    self._json(data)
                else:
                    self._json({"err": "parse"}, 502)
            except Exception as e:
                self._json({"err": "upstream", "detail": str(e)}, 502)
            return
        if path == "/p/rt":
            try:
                data = sina_rt()
                if data:
                    self._json(data)
                else:
                    self._json({"err": "parse"}, 502)
            except Exception as e:
                self._json({"err": "upstream", "detail": str(e)}, 502)
            return
        if path == "/news":
            try:
                self._json(read_news())
            except Exception as e:
                self._json({"err": "upstream", "detail": str(e)}, 502)
            return
        self._json({"err": "not found",
                    "endpoints": ["/ping", "/version", "/update", "/p/k?days=30", "/p/rt", "/news"]}, 404)

    def log_message(self, fmt, *args):
        pass


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print("[dune-proxy] listening http://127.0.0.1:%d  (K-line + news + version/update)" % PORT)
    srv.serve_forever()


if __name__ == "__main__":
    main()
