"""生成 README 用的图：python tools/readme.py（需要 pillow、fonttools、uharfbuzz）
标题：Fleur De Leah 的字形转成 SVG 路径，浅色、深色页面各一张。宣传图：art/<作品 id>/readme-1..4.png 拼成四合一，间隙透明。"""
import json
from pathlib import Path
import uharfbuzz as hb
from PIL import Image, ImageDraw

R = Path(__file__).resolve().parent.parent; OUT = R / 'readme'; OUT.mkdir(exist_ok=True)

font = hb.Font(hb.Face(hb.Blob.from_file_path(str(R / 'art/FleurDeLeah-Regular.ttf')))); buf = hb.Buffer(); buf.add_str('Fancy Mind'); buf.guess_segment_properties(); hb.shape(font, buf)
x, d, box = 0, [], [1e9, 1e9, -1e9, -1e9]
for g, p in zip(buf.glyph_infos, buf.glyph_positions):
    seg = []; f = hb.DrawFuncs(); pt = lambda a, b: f'{x + p.x_offset + a:.0f} {-(p.y_offset + b):.0f}'
    f.set_move_to_func(lambda a, b, c, u=None: seg.append('M' + pt(a, b))); f.set_line_to_func(lambda a, b, c, u=None: seg.append('L' + pt(a, b)))
    f.set_quadratic_to_func(lambda a, b, m, n, c, u=None: seg.append(f'Q{pt(a, b)} {pt(m, n)}')); f.set_cubic_to_func(lambda a, b, m, n, k, l, c, u=None: seg.append(f'C{pt(a, b)} {pt(m, n)} {pt(k, l)}')); f.set_close_path_func(lambda c, u=None: seg.append('Z'))
    font.draw_glyph(g.codepoint, f, None); d.append(''.join(seg)); e = font.get_glyph_extents(g.codepoint)
    if e and e.width: box = [min(box[0], x + e.x_bearing), min(box[1], -e.y_bearing), max(box[2], x + e.x_bearing + e.width), max(box[3], -e.y_bearing - e.height)]
    x += p.x_advance
m = 20; vb = [box[0] - m, box[1] - m, box[2] - box[0] + 2 * m, box[3] - box[1] + 2 * m]
for name, ink in (('light', '#2b2f55'), ('dark', '#f1ead9')):
    (OUT / f'title-{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(f"{v:.0f}" for v in vb)}" width="{460}" height="{460 * vb[3] / vb[2]:.0f}" role="img" aria-label="Fancy Mind"><path fill="{ink}" d="{"".join(d)}"/></svg>\n')

W, H, GAP, RAD = 1200, 675, 16, 14
for w in json.loads((R / 'works.json').read_text()):
    src = [R / 'art' / w['id'] / f'readme-{i}.png' for i in range(1, 5)]
    if not all(s.exists() for s in src): print('缺 readme-1..4.png，跳过', w['id']); continue
    sheet = Image.new('RGBA', (W * 2 + GAP, H * 2 + GAP), (0, 0, 0, 0)); mask = Image.new('L', (W * 2, H * 2), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, W * 2 - 1, H * 2 - 1), RAD * 2, 255); mask = mask.resize((W, H), Image.LANCZOS)
    for i, s in enumerate(src): sheet.paste(Image.open(s).convert('RGB').resize((W, H), Image.LANCZOS), (i % 2 * (W + GAP), i // 2 * (H + GAP)), mask)
    sheet.save(OUT / f"{w['id']}.webp", quality=88, method=6)
for f in sorted(OUT.iterdir()): print(f.name, f.stat().st_size // 1024, 'KB')
