"""生成首页用的图片和字体子集。改了 works.json、index.html 的文字，或换了宣传图之后跑一次。

    python tools/build.py        需要 pillow、fonttools、brotli

原图放 art/<作品 id>/<img>-wide.png（16:9）和 <img>-card.png（2:3），art/ 不进仓库。
"""
import json, re
from pathlib import Path
from PIL import Image, ImageFilter
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

R = Path(__file__).resolve().parent.parent
works = json.loads((R / 'works.json').read_text())

for w in works:
    out = R / 'covers' / w['id']; out.mkdir(parents=True, exist_ok=True)
    for s in w['slides']:
        src = R / 'art' / w['id'] / f"{s['img']}-wide.png"
        if not src.exists(): print('没有原图，跳过', src); continue
        wide = Image.open(src).convert('RGB'); card = Image.open(src.with_name(f"{s['img']}-card.png")).convert('RGB')
        for px, q in ((2560, 74), (1600, 74)):
            wide.resize((px, px * 9 // 16), Image.LANCZOS).save(out / f"{s['img']}-{px}.webp", quality=q, method=6)
        # 失焦版：小图先模糊好，浏览器只管放大，不用实时算模糊
        wide.resize((192, 108), Image.LANCZOS).filter(ImageFilter.GaussianBlur(4)).save(out / f"{s['img']}-soft.webp", quality=70, method=6)
        card.resize((800, 1200), Image.LANCZOS).save(out / f"{s['img']}-card.webp", quality=80, method=6)

text = ''.join((R / f).read_text() for f in ('works.json', 'index.html', 'gothic-library/index.html') if (R / f).exists()) + ''.join(re.findall(r"'([^'\n]*[\u4e00-\u9fff][^'\n]*)'", (R / 'main.js').read_text()))
text = ''.join(sorted(set(re.sub(r'\s', '', text)))) + ' ，。、；：？！“”‘’（）《》…—'

def cut(font, chars, name):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']
    s = subset.Subsetter(o); s.populate(text=chars); s.subset(font)
    subset.save_font(font, R / 'fonts' / name, o)

cut(TTFont(R / 'art/ZhuqueFangsong-Regular.ttf'), text, 'text.woff2')
cut(instancer.instantiateVariableFont(TTFont(R / 'art/Kalnia.ttf'), {'wdth': 100, 'wght': 400}), 'fancy-mind', 'mark.woff2')

for f in sorted([*R.glob('covers/*/*'), *R.glob('fonts/*.woff2')]): print(f"{f.stat().st_size / 1e3:7.1f} KB  {f.relative_to(R)}")
