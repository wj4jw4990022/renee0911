#!/bin/bash
# 勇者經紀人：AI 扮新手自動試跑。在 Finder 裡點兩下這個檔就會開始。
cd "$(dirname "$0")"
echo "＝＝ 勇者經紀人：AI 扮新手自動試跑 ＝＝"
if ! command -v node >/dev/null 2>&1; then
  echo "這台電腦還沒有 Node.js：到 https://nodejs.org 下載 LTS 版裝好，再點一次這個檔。"; read -n1; exit 1
fi
if [ ! -d node_modules/playwright ] || [ ! -d node_modules/@anthropic-ai/sdk ]; then
  echo "第一次用，先裝工具（大約 1～3 分鐘）……"
  npm install --no-fund --no-audit || { echo "裝失敗了，按任意鍵關掉"; read -n1; exit 1; }
  npx playwright install chromium || { echo "瀏覽器裝失敗了，按任意鍵關掉"; read -n1; exit 1; }
fi
# 金鑰：已經用 ant auth login 登入，或終端機已經設定 ANTHROPIC_API_KEY，就直接用
if [ -z "$ANTHROPIC_API_KEY" ] && ! (command -v ant >/dev/null 2>&1 && ant auth status 2>/dev/null | grep -q "(active)"); then
  echo "貼上你的 Claude API 金鑰，按 Enter。"
  echo "（貼的時候畫面不會顯示任何字，這是正常的；金鑰不會存進任何檔案，關掉視窗就忘了）"
  read -rs ANTHROPIC_API_KEY; export ANTHROPIC_API_KEY; echo
fi
echo ""
echo "用哪個 AI？"
echo "  1) opus：最聰明，一步大約 3 美分（第一個月大約 5～7 美元）"
echo "  2) sonnet：一步大約 1.5 美分（第一個月大約 3 美元）"
echo "  3) haiku：最便宜，一步不到 0.1 美分，但比較笨、常常會亂按"
read -r m; case "$m" in 2) M=sonnet;; 3) M=haiku;; *) M=opus;; esac
echo "這一局最多花幾美元？（直接按 Enter＝8，快到了會自己停）"
read -r b; b=${b:-8}
node run.js --model "$M" --budget "$b"
echo ""; echo "結果在 repo 的「試跑紀錄」資料夾。按任意鍵關掉。"; read -n1
