// 把「docs/草圖/AI模式房屋」裡的房屋圖換進 js/front.js（v21.89）。用法：node tools/swap_front.js
// 檔名＝房屋代號.png；「暫用_代號.png」是 AI 還沒畫、先縮窄的，同代號有正式的就用正式的
const fs = require('fs'), path = require('path'), root = path.dirname(__dirname), dir = path.join(root, 'docs/草圖/AI模式房屋'), f = path.join(root, 'js/front.js');
let s = fs.readFileSync(f, 'utf8'); const a = s.indexOf('const BFRONT = ') + 15, b = s.indexOf('};', a) + 1, o = JSON.parse(s.slice(a, b)), fl = fs.readdirSync(dir).map(x => x.normalize('NFC')).filter(x => x.endsWith('.png'));
fl.sort((x, y) => y.startsWith('暫用_') - x.startsWith('暫用_')).forEach(x => { const k = x.replace('暫用_', '').slice(0, -4); if (!o[k]) throw new Error('沒有這棟：' + k); const p = fs.readFileSync(path.join(dir, x)); o[k] = [p.readUInt32BE(16), p.readUInt32BE(20), 'data:image/png;base64,' + p.toString('base64')]; console.log(k, o[k][0], o[k][1]); });
const head = '// 自動產生，不要手改。先 tools/build_front.py（原本的外部 AI 正面建築），再 node tools/swap_front.js（v21.89：換上 Google AI 模式畫的窄版房屋）\n';
fs.writeFileSync(f, head + 'const BFRONT = ' + JSON.stringify(o) + s.slice(b));
