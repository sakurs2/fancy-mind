"""提交前跑：python3 tools/stamp.py。给页面引用的样式、脚本、字体、作品清单加上内容指纹，
内容一变网址就变，免得访客拿到新页面却配着缓存里的旧文件（GitHub Pages 缓存 10 分钟）。"""
import hashlib, re
from pathlib import Path

R = Path(__file__).resolve().parent.parent


def stamp(name, pattern):
    """把文件 name 里引用的、匹配 pattern 的文件名后面换上新指纹"""
    f = R / name
    f.write_text(re.sub(rf'({pattern})(?:\?v=\w+)?(?=["\')])', lambda m: f'{m[1]}?v={hashlib.sha256((R / m[1]).read_bytes()).hexdigest()[:8]}', f.read_text()))


stamp('style.css', r'fonts/\w+\.woff2')      # 先样式里的字体，再页面，次序不能反
stamp('index.html', r'fonts/\w+\.woff2|style\.css|main\.js|works\.json')
print(re.findall(r'[\w/]+\.\w+\?v=\w+', (R / 'style.css').read_text() + (R / 'index.html').read_text()))
