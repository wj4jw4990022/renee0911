#!/bin/sh
# 用規格樹代號一次查全部：sh tools/find.sh E3-1
# 列出規格樹、玩法樹索引、程式地圖、程式裡寫到這個代號的行（只找這個代號本身：查 E3 不會連 E3-1 一起出來）。
c="$1"; [ -z "$c" ] && { echo "用法：sh tools/find.sh 代號（例：E3-1、F3-序、業-2）"; exit 1; }
cd "$(dirname "$0")/.." || exit 1
pat="(^|[^0-9A-Za-z-])(§)?${c}([^0-9A-Za-z-]|$)"
echo "== 規格樹"; grep -nE "$pat" docs/勇者經紀人_遊戲規格樹狀分支表.md | cut -c1-160
echo "== 玩法樹索引"; grep -nE "$pat" docs/勇者經紀人_玩法樹_索引.md | cut -c1-160
echo "== 程式地圖"; grep -nE "$pat" docs/勇者經紀人_程式地圖.md | cut -c1-160
echo "== 程式（§${c}）"; grep -nE "§${c}([^0-9A-Za-z-]|$)" js/*.js | cut -c1-160
