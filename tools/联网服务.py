# -*- coding: utf-8 -*-
"""沙丘 · 联网服务（可选增强，127.0.0.1:8730）
转发新浪外盘行情（黄金 XAU 历史 K 线 / 实时）+ 新浪财经滚动要闻，
统一加 CORS 头，供 file:// 打开的沙丘.html 拉取真实数据。纯标准库，零依赖。
不启动也不影响沙丘核心功能（K 线降级本地快照、要闻降级内置快照）。
"""
import json
import re
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 8730
SINA_K_URL = ("https://stock2.finance.sina.com.cn/futures/api/jsonp.php/"
              "var%20_=/GlobalFuturesService.getGlobalFuturesDailyKLine?symbol=XAU")
SINA_RT_URL = "https://hq.sinajs.cn/list=hf_XAU"
SINA_NEWS_URL = ("https://feed.mix.sina.com.cn/api/roll/get"
                "?pageid=153&lid=2516&k=&num=20&page=1")   # 新浪财经滚动
HEADERS = {"Referer": "https://finance.sina.com.cn",
           "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
ALLOW_HOSTS = ("stock2.finance.sina.com.cn", "hq.sinajs.cn", "feed.mix.sina.com.cn")
CORS = {"Access-Control-Allow-Origin": "*",
         "Access-Control-Allow-Methods": "GET, OPTIONS",
         "Access-Control-Allow-Headers": "Content-Type"}


def http_get(url, timeout=12):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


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


def _f(x):
    try:
        return float(x)
    except (ValueError, TypeError):
        return None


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

    def do_OPTIONS(self):  # 预检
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
                raw = http_get(SINA_NEWS_URL)
                self._json(json.loads(raw))
            except Exception as e:
                self._json({"err": "upstream", "detail": str(e)}, 502)
            return
        self._json({"err": "not found", "endpoints": ["/ping", "/p/k?days=30", "/p/rt", "/news"]}, 404)

    def log_message(self, fmt, *args):
        pass


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print("[dune-proxy] listening http://127.0.0.1:%d  (K-line + finance-news proxy for sina)" % PORT)
    srv.serve_forever()


if __name__ == "__main__":
    main()
