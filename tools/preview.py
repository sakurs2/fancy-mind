"""本地预览：python3 tools/preview.py，然后打开 http://127.0.0.1:5388/ （比 http.server 多了不缓存）"""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORT', 5388))), partial(Handler, directory=str(Path(__file__).resolve().parent.parent))).serve_forever()
