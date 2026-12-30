# fancy-mind

AI 作品合集站，纯静态。要同时能放在 GitHub Pages 的 `/fancy-mind/` 子路径和国内服务器的根目录，所以**所有路径都写相对路径**。

- 本地预览：`python3 tools/preview.py`，打开 http://127.0.0.1:5388/ 。作品改完：在 `../gothic-library/web` 里打包，回来跑 `tools/sync.sh`，再提交推送，GitHub Pages 自动更新。
- 两处线上：GitHub Pages 靠推送自动更新；自己的服务器 https://sakurs2.com/ 推送后再跑一次 `tools/deploy.sh`。服务器根目录里还有博客 `blogs/` 和旧文章跳转页，脚本只增改、不删除。
- 加作品：成品放进新文件夹 → 宣传图放 `art/<id>/<名>-wide.png`（16:9）和 `<名>-card.png`（2:3）→ 在 `works.json` 加一条 → 跑 `python tools/build.py`（出 webp 和字体子集；改了任何文字也要跑，否则新字会掉回系统字体）。
- 仓库首页 `README.md` 全用英文，不放 star 数徽章；每个作品一条分割线，下面是居中的标题、一句话介绍、四合一宣传图。选四张最有标志性的画面放 `art/<id>/readme-1..4.png`，跑 `python tools/readme.py` 拼图。首页的程序文件说明写在本文件，不放 README。
- 一个作品时，一块玻璃片原地翻转，轮换它自己的几张图；三个及以上自动排成转盘，每个作品用第一张图。
- 改了 `style.css` 或 `main.js`，提交前跑 `python3 tools/stamp.py` 更新指纹，否则访客会拿新页面配旧样式（出过一次：GitHub 图标没尺寸，撑满全屏）。内联 SVG 都要写 width、height。
- 中英文：`works.json` 里带 `En` 后缀的是英文，`main.js` 的 `WORDS` 是界面用语；选择存 `localStorage` 的 `fm-lang`，作品页共用。加作品时两种语言都要写。
- 性能约束：静止时不跑逐帧脚本；动效只用 transform 和 opacity；背景的虚焦图是预先模糊好的小图，不要用 CSS blur；大图等翻转结束再叠。
- `art/` 是原图，不进仓库。只放作品成品，不放制作源文件；单文件不能超过 100 MB。
- 提交用 GitHub 的 noreply 邮箱（已写在本仓库的 git 配置里）。推送和公开前要用户同意。
