"""本地一起预览首页和作品：python3 tools/preview.py，然后打开 http://127.0.0.1:5388/

作品的成品在各自项目里，还没拷进本仓库时，按下面的表把子路径指过去；表里的目录不存在就用本仓库里的占位页。
"""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKS = {'gothic-library': ROOT.parent / 'gothic-library/web/dist'}


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        full = Path(super().translate_path(path))
        rel = full.relative_to(ROOT) if full.is_relative_to(ROOT) else Path()
        if rel.parts and (out := WORKS.get(rel.parts[0])) and out.is_dir():
            full = out.joinpath(*rel.parts[1:])
        return str(full) + ('/' if path.split('?')[0].endswith('/') else '')

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORT', 5388))), partial(Handler, directory=str(ROOT))).serve_forever()
