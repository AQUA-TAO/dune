"""Serve the latest local build and a fixed-source public news proxy on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import urllib.request
import json
import subprocess
from tools.news_source import read_news
ROOT=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):super().__init__(*args,directory=str(ROOT/'dist'),**kw)
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
    def do_GET(self):
        if self.path.split('?')[0]=='/news':
            try:
                body=json.dumps(read_news(),ensure_ascii=False).encode('utf-8')
                self.send_response(200);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
            except Exception:
                self.send_error(502,'News source unavailable')
            return
        super().do_GET()
if __name__=='__main__':
    subprocess.run(['python3','tools/build_showcase.py'],cwd=ROOT,check=True)
    print('Dune latest: http://127.0.0.1:8878/dune.html',flush=True)
    print('Design preview: http://127.0.0.1:8878/design-preview.html',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8878),Handler).serve_forever()
