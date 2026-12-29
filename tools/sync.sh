#!/bin/zsh
# 把作品的成品搬进本仓库：先在 ../gothic-library/web 里跑 npx vite build，再跑这个
set -e; cd "$(dirname "$0")/.."; G=../gothic-library
rsync -a --delete $G/web/dist/ gothic-library/; cp $G/docs/credits.md gothic-library/CREDITS.md
find . -path ./.git -prune -o -path ./art -prune -o -type f -size +95M -print; du -sh gothic-library
