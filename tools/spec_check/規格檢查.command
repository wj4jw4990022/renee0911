#!/bin/bash
# 勇者經紀人：規格檢查。在 Finder 裡點兩下這個檔就會開始。
cd "$(dirname "$0")"
echo "＝＝ 勇者經紀人：規格檢查（對照規格樹和程式）＝＝"
if ! command -v node >/dev/null 2>&1; then
  echo "這台電腦還沒有 Node.js：到 https://nodejs.org 下載 LTS 版裝好，再點一次這個檔。"; read -n1; exit 1
fi
if [ ! -d node_modules/@anthropic-ai/sdk ]; then
  echo "第一次用，先裝工具（大約 1 分鐘）……"
  npm install --no-fund --no-audit || { echo "裝失敗了，按任意鍵關掉"; read -n1; exit 1; }
fi
cd ../..
echo ""; node tools/spec_check/check.js --dry; echo ""
# 金鑰：已經用 ant auth login 登入，或終端機已經設定 ANTHROPIC_API_KEY，就直接用
if [ -z "$ANTHROPIC_API_KEY" ] && ! (command -v ant >/dev/null 2>&1 && ant auth status 2>/dev/null | grep -q "(active)"); then
  echo "貼上你的 Claude API 金鑰，按 Enter。"
  echo "（貼的時候畫面不會顯示任何字，這是正常的；金鑰不會存進任何檔案，關掉視窗就忘了）"
  read -rs ANTHROPIC_API_KEY; export ANTHROPIC_API_KEY; echo
fi
echo "用哪個 AI？  1) opus：比較準（上面有估價）  2) sonnet：便宜一半"
read -r m; case "$m" in 2) M=sonnet;; *) M=opus;; esac
echo "最多花幾美元？（直接按 Enter＝6，快到了會自己停）"
read -r b; b=${b:-6}
node tools/spec_check/check.js --model "$M" --budget "$b"
echo ""; echo "結果在 repo 的「檢查紀錄」資料夾。按任意鍵關掉。"; read -n1
