// 第五批新動畫的聲音（§I4-10）：生日、心願、煙火、踩水、掃地、雪球、狗叫。用外掛 animation-studio 的樂器和混音
// 用法：node tools/sfx/feel9_plugin.js，寫到 /tmp/*.wav，再用 ffmpeg -b:a 96k 轉成 sfx/*.mp3
const fs = require('fs'), base = '/root/.claude/plugins/synced';
const E = process.env.ENGINE || fs.readdirSync(base).filter(a => fs.statSync(`${base}/${a}`).isDirectory()).flatMap(a => fs.readdirSync(`${base}/${a}`).map(b => `${base}/${a}/${b}/skills/animation-studio/engine`)).find(p => fs.existsSync(p));
const { SR, Bus, reverb } = require(E + '/audio/dsp');
const I = require(E + '/audio/instruments');
const MIX = require(E + '/audio/mix');
const out = (name, len, fn, { lufs = -16, wet = .5, room = .8 } = {}) => { const N = Math.ceil(len * SR), b = new Bus(N), v = new Bus(N); fn(b, v, len);
  const h = reverb(v, { room, damp: .35 }), m = MIX.mixdown({ b, h }, { b: 1, h: wet }); MIX.highpass(m, 30); MIX.fadeOut(m, len - Math.min(.25, len * .3), len); MIX.master(m, .8, undefined, { lufs }); MIX.writeWav(`/tmp/${name}.wav`, m); console.log(name); };
const R = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(11);
const mono = (len, f) => { const a = new Float32Array(Math.ceil(len * SR)); for (let i = 0; i < a.length; i++) a[i] = f(i / SR); return a; };
// 生日：端蛋糕進來的小曲子（自己寫的，音樂盒配木吉他）
out('bday', 3.8, (b, v) => { [[72, 0], [76, .22], [79, .44], [77, .66], [76, .88], [74, 1.1], [79, 1.54], [84, 1.98], [83, 2.2], [84, 2.42]].forEach(([m, t], i) => { const x = I.musicBox(m); b.addMono(x, t, .38, i % 2 ? .2 : -.2); v.addMono(x, t, .25); });
  [[48, 0], [53, .88], [55, 1.54], [48, 2.42]].forEach(([m, t]) => [0, 4, 7].forEach((k, j) => b.addMono(I.guitar(m + k + 12, .9, { bright: .4 }), t + j * .03, .9, .1))); }, { wet: .4, lufs: -18 });
// 吹蠟燭：呼一口氣
out('blow', .8, b => b.addMono(I.noiseSweep(.6, 1500, 600, { q: .6, pink: true, shape: x => Math.min(1, x * 7) * (1 - x) }), 0, 1), { wet: .1, lufs: -20 });
// 心願達成：一串往上的亮音
out('wish', 1.8, (b, v) => [76, 79, 83, 88, 91].forEach((m, i) => { const x = I.musicBox(m); b.addMono(x, i * .075, .35, (i - 2) * .15); v.addMono(x, i * .075, .4); }), { wet: .6, lufs: -17 });
// 煙火：咻——往上
out('fw_up', .75, (b, v) => { let ph = 0; const x = mono(.66, t => { ph += (620 + 1500 * (t / .66) ** .7) / SR; return Math.sin(6.283 * ph) * Math.min(1, t / .05) * (1 - t / .66) * .5; }); b.addMono(x, 0, .5); v.addMono(x, 0, .2); b.addMono(I.noiseSweep(.66, 900, 3200, { q: 1.4, shape: k => Math.min(1, k * 6) * (1 - k) }), 0, .4); }, { wet: .4, lufs: -21 });
// 煙火：砰，後面劈哩啪啦
out('fw_pop', 1.9, (b, v) => { b.addMono(I.thud(70, .2), 0, 1); b.addMono(I.subBoom(.7, 75, 38), 0, .5); b.addMono(I.noiseSweep(.5, 1800, 350, { q: .6, pink: true, shape: k => (1 - k) ** 3 }), 0, .8); v.addMono(I.thud(80, .18), 0, .5);
  for (let i = 0; i < 46; i++) { const t = .28 + R() * 1.1; b.addMono(I.pop(2400 + R() * 3200, i + 1), t, (.32 * (1.5 - t)) * (.4 + R() * .6), R() - .5); } }, { wet: .55, room: .9 });
// 小孩踩水窪：啪嚓
out('splash', .7, (b, v) => { b.addMono(I.noiseSweep(.22, 900, 2600, { q: .7, shape: k => (1 - k) ** 2 }), 0, .9); b.addMono(I.thud(170, .04), 0, .4); for (let i = 0; i < 9; i++) { const t = .07 + R() * .34, f = 700 + R() * 1200; let ph = 0; b.addMono(mono(.06, u => { ph += f * (1 + u * 9) / SR; return Math.sin(6.283 * ph) * Math.exp(-u / .016); }), t, .2, R() - .5); } }, { wet: .15, lufs: -20 });
// 掃地：唰
out('sweep', .5, b => b.addMono(I.noiseSweep(.36, 2200, 3600, { q: .6, shape: k => Math.sin(Math.PI * k) ** 1.4 }), 0, .8), { wet: .1, lufs: -23 });
// 雪球、雪人落地：悶悶的「噗」帶一點沙沙
out('snow_hit', .45, b => { b.addMono(I.thud(125, .05), 0, .7); b.addMono(I.noiseSweep(.2, 1700, 700, { q: .5, pink: true, shape: k => (1 - k) ** 2 }), 0, .9); for (let i = 0; i < 6; i++) b.addMono(I.pop(3000 + R() * 1500, i + 60), .03 + R() * .12, .12); }, { wet: .1, lufs: -19 });
// 狗：汪、汪（小狗，不兇）
out('bark', .75, (b, v) => [0, .27].forEach((t0, j) => { let ph = 0; const D = .13, x = mono(D, t => { const k = t / D, f = (430 + 330 * Math.sin(Math.PI * Math.min(1, k * 1.25)) ** .8) * (j ? 1.06 : 1); ph += f / SR; let s = 0; for (let n = 1; n < 12; n++) { const F = f * n; s += Math.sin(6.283 * ph * n) / n * (.25 + Math.exp(-(((F - 1150) / 420) ** 2)) * 1.6 + Math.exp(-(((F - 2500) / 600) ** 2)) * .9); } return s * Math.min(1, t / .008) * (1 - k) ** .7; });
  b.addMono(x, t0, .45); v.addMono(x, t0, .15); b.addMono(I.noiseSweep(.1, 1500, 900, { q: .7, shape: k => (1 - k) ** 2 }), t0, .3); }), { wet: .25, lufs: -19 });
