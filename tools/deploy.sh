#!/bin/zsh
# 发布到自己的服务器 https://sakurs2.com/（GitHub Pages 靠 git push 自动更新，这个要手动跑）
# 根目录里还有博客 blogs/ 和旧文章的跳转页，所以只增改、从不删除，千万别加 --delete
# 按内容比较，没变的文件不动，访客的缓存就还有效；首页最后传，免得新页面引用到还没到的文件
set -e; cd "$(dirname "$0")/.."; D=rainyun:/opt/1panel/www/sites/sakurs2.com/index/
put() { for i in {1..6}; do rsync -rc -e 'ssh -o ConnectTimeout=8 -o ServerAliveInterval=10' "$@" $D && return; echo "第 $i 次没传成，重试"; sleep 2; done; return 1; }   # 这台服务器偶尔连不上
works=($(python3 -c "import json;print(*[w['href'].strip('/') for w in json.load(open('works.json'))])"))
chmod -R u=rwX,go=rX covers fonts $works icon.svg main.js style.css works.json index.html
put --exclude .DS_Store covers fonts $works icon.svg main.js style.css works.json; put index.html; echo 已发布
