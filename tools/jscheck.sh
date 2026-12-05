#!/bin/sh
# 照 index.html 的載入順序把全部 js 接成一個檔，node --check
cd "$(dirname "$0")/.." || exit 1
out=/tmp/all.js; : > $out
for f in $(grep -o 'src="js/[^"?]*' index.html | sed 's/src="//'); do cat "$f" >> $out; printf '\n;\n' >> $out; done
node --check $out && echo "全部程式接起來檢查：沒問題"
