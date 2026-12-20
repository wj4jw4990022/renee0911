// 打倒守門的勝利（音效清單 戰鬥-13、14；方絢 12/20「檢查每一個音效是否都做進遊戲」）：用外掛 animation-studio 的樂器
// gate_hit：最後一下重擊；gate_win：白閃安靜半拍後的小號角；gate_open：出口柵門拉開「開門了」。用法：node tools/sfx/fanfare_plugin.js，寫到 /tmp/*.wav 再轉 mp3
const E = '/root/.claude/plugins/synced/22e60d01-1e74-4b84-97a7-d4bcf81bcbe3_809c0b0d-0f68-4d2d-b77b-bdde3ebd6242/82436e8d-b5bb-4da5-b372-0309f771299f/skills/animation-studio/engine';
const { SR, Bus, reverb } = require(E + '/audio/dsp');
const I = require(E + '/audio/instruments');
const MIX = require(E + '/audio/mix');
const out = (name, len, fn, lufs = -14) => { const N = Math.ceil(len * SR), b = new Bus(N), v = new Bus(N); fn(b, v); const h = reverb(v, { room: .82, damp: .3 }); const m = MIX.mixdown({ b, h }, { b: 1, h: .6 }); MIX.highpass(m, 30); MIX.fadeOut(m, len - .3, len); MIX.master(m, .8, undefined, { lufs }); MIX.writeWav(`/tmp/${name}.wav`, m); console.log(name); };
out('gate_hit', 1.6, (b, v) => { b.addMono(I.kick({ punch: 1.4, tail: .5 }), 0, 1); b.addMono(I.subBoom(), 0, .8); const c = I.crash(); b.addMono(c, 0, .35); v.addMono(c, 0, .3); b.addMono(I.thwack(), 0, .5); });
out('gate_win', 3.2, (b, v) => {
  const n = [[60, 0, .12], [64, .13, .12], [67, .26, .12], [72, .39, 1.6]];
  n.forEach(([m, t, d]) => { const x = I.brassNote(m, d, { bright: 1.1 }); b.addStereo(x.L, x.R, t, .5); v.addStereo(x.L, x.R, t, .25); const y = I.brassNote(m - 12, d, { bright: .8 }); b.addStereo(y.L, y.R, t, .25); });
  [48, 55, 64, 67].forEach(m => { const s = I.strings(m, 1.8, { attack: .05, release: .8 }); b.addStereo(s.L, s.R, .39, .08); v.addStereo(s.L, s.R, .39, .05); });
  b.addMono(I.timpani(36, { decay: 1.4 }), .39, .7); b.addMono(I.crash(), .39, .25); v.addMono(I.crash(), .39, .2);
});
out('gate_open', 2.2, (b, v) => { b.addMono(I.thud(80, .12), 0, .5); for (let i = 0; i < 5; i++) { const t = .1 + i * .11; b.addMono(I.woodTick(.7 + i * .06), t, .25, i % 2 ? .3 : -.3); }
  [72, 76, 79, 84].forEach((m, i) => { const x = I.musicBox(m); b.addMono(x, .6 + i * .12, .3); v.addMono(x, .6 + i * .12, .35); }); }, -17);
