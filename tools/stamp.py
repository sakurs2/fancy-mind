"""提交前跑：python3 tools/stamp.py。给 index.html 引用的 css、js 加上内容指纹，
内容一变网址就变，免得访客拿到新页面却配着缓存里的旧样式（GitHub Pages 缓存 10 分钟）。"""
import hashlib, re
from pathlib import Path

R = Path(__file__).resolve().parent.parent
page = R / 'index.html'
html = re.sub(r'"((?:style\.css|main\.js))(?:\?v=\w+)?"', lambda m: f'"{m[1]}?v={hashlib.sha256((R / m[1]).read_bytes()).hexdigest()[:8]}"', page.read_text())
page.write_text(html)
print(re.findall(r'(?:style\.css|main\.js)\?v=\w+', html))
