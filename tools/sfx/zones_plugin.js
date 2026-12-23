// 野外每區一首，用外掛 animation-studio 的樂器和混音（方絢 12/20「其他地區，參考外掛插件」）
// 用法：node tools/sfx/zones_plugin.js（要裝外掛 animation-studio，路徑在 E），每首寫成 /tmp/z0.wav…，再用 ffmpeg -b:a 96k 轉成 sfx/bgm_z0.mp3…；雪山（z5）用 tools/sfx/music.py 做的那首
const E = '/root/.claude/plugins/synced/22e60d01-1e74-4b84-97a7-d4bcf81bcbe3_809c0b0d-0f68-4d2d-b77b-bdde3ebd6242/82436e8d-b5bb-4da5-b372-0309f771299f/skills/animation-studio/engine';
const { SR, Bus, reverb, pingpong } = require(E + '/audio/dsp');
const I = require(E + '/audio/instruments');
const MIX = require(E + '/audio/mix');
const Z = require(__dirname + '/zones.json');
const NM = { C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11 };
const midi = s => 12 * (+s.slice(-1) + 1) + NM[s.slice(0, -1)];
const CH = { D:['D','F#','A'], A:['A','C#','E'], Bm:['B','D','F#'], 'F#m':['F#','A','C#'], C:['C','E','G'], Am:['A','C','E'], F:['F','A','C'], G:['G','B','D'], Em:['E','G','B'], E:['E','G#','B'], Dm:['D','F','A'], 'A#':['A#','D','F'], B:['B','D#','F#'], Gm:['G','A#','D'] };
const tones = c => CH[c].map(x => 60 + NM[x] - (NM[x] > 7 ? 12 : 0));
const root = c => 36 + NM[CH[c][0]] + (NM[CH[c][0]] < 4 ? 12 : 0);
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function render(key, arr) {
  const z = Z[key], bpm = z.bpm, e8 = 60 / bpm / 2, bars = z.ch.length, total = bars * 8 * e8, TAIL = 6, N = Math.ceil((total + TAIL) * SR);
  const B = () => new Bus(N), lead = B(), keys = B(), pad = B(), bass = B(), drums = B(), fx = B(), send = B();
  const notes = []; z.mel.forEach((bar, b) => { let p = 0; bar.split(' ').forEach(tok => { const [n, d] = tok.split(':'); if (n !== '-') notes.push({ t: (b * 8 + p) * e8, dur: +d * e8, m: midi(n) }); p += +d; }); });
  const ctx = { e8, bars, notes, chords: z.ch, lead, keys, pad, bass, drums, fx, send, T: (b, i8 = 0) => (b * 8 + i8) * e8 };
  arr(ctx);
  const hall = reverb(send, { room: ctx.room || .78, damp: .35, predelay: .02 });
  const mix = MIX.mixdown({ lead, keys, pad, bass, drums, fx, hall }, { lead: 1, keys: 1, pad: 1, bass: 1, drums: 1, fx: 1, hall: ctx.wet || .6 });
  MIX.highpass(mix, 35);
  const n0 = Math.round(total * SR); for (let i = 0; i < N - n0; i++) { mix.L[i] += mix.L[n0 + i]; mix.R[i] += mix.R[n0 + i]; }   // 頭尾接起來
  const out = new Bus(n0); out.L.set(mix.L.subarray(0, n0)); out.R.set(mix.R.subarray(0, n0));
  const r = MIX.master(out, .8, undefined, { lufs: -17 });
  MIX.writeWav(`/tmp/${key}.wav`, out); console.log(key, total.toFixed(2), r.lufs.toFixed(1));
}
const each = (c, fn) => c.chords.forEach((ch, b) => fn(ch, b));
const A = {
  // 草原：木吉他（外掛的 Karplus-Strong 撥弦）彈旋律、弦樂墊底、撥弦低音、沙鈴
  z0: c => { c.notes.forEach(n => { const x = I.guitar(n.m, n.dur + .4, { bright: .7, sustain: .997, seed: n.t * 100 | 0 }); c.lead.addMono(x, n.t, 3.2, .15); c.send.addMono(x, n.t, .6); });
    each(c, (ch, b) => { const t = tones(ch); t.forEach((m, i) => { const { L, R } = I.strings(m, 8 * c.e8 + .2, { attack: .5, release: .8, bright: .6 }); c.pad.addStereo(L, R, c.T(b), .05); });
      [0, 4].forEach((q, i) => c.bass.addMono(I.pizz(root(ch) + (i ? 7 : 0)), c.T(b, q), .55));
      for (let i = 0; i < 8; i++) { const m = t[[0, 1, 2, 1][i % 4]] + 12; const x = I.guitar(m, .6, { bright: .45, seed: b * 8 + i }); c.keys.addMono(x, c.T(b, i), 1.2, i % 2 ? -.4 : -.2); }
      for (let i = 0; i < 8; i++) c.drums.addMono(I.shaker(i % 2 ? .6 : 1, b * 8 + i), c.T(b, i), .05, .3); }); c.wet = .45; },
  // 森林：木琴旋律、音樂盒高八度點綴、暗暗的 pad、偶爾一聲木頭
  z1: c => { c.notes.forEach(n => { const x = I.marimba(n.m, { decay: .6, thock: .15 }); c.lead.addMono(x, n.t, .55, -.1); c.send.addMono(x, n.t, .35); if (n.dur > c.e8 * 2.5) { const y = I.musicBox(n.m + 12); c.keys.addMono(y, n.t + c.e8, .1, .4); c.send.addMono(y, n.t + c.e8, .15); } });
    each(c, (ch, b) => { tones(ch).forEach(m => { const { L, R } = I.padNote(m - 12, 8 * c.e8, { cutoff: 900, attack: .8, release: 1.2 }); c.pad.addStereo(L, R, c.T(b), .09); });
      c.bass.addMono(I.bass(root(ch), 4 * c.e8, { bright: .3, sub: .9 }), c.T(b), .45); c.bass.addMono(I.bass(root(ch) + 7, 4 * c.e8, { bright: .3, sub: .9 }), c.T(b, 4), .38);
      [2, 5, 7].forEach(q => c.drums.addMono(I.woodTick(1 + (q % 3) * .1), c.T(b, q), .12, q === 5 ? .4 : -.4)); }); c.wet = .8; c.room = .85; },
  // 荒地：簧風琴（外掛的 harmonium）拉旋律、塔布拉鼓、一直響的低音持續音
  z2: c => { c.notes.forEach(n => { const x = I.harmonium(n.m - 12, n.dur * .95, { bright: 1.1 }); c.lead.addMono(x, n.t, .22); c.send.addMono(x, n.t, .1); const g = I.guitar(n.m, .5, { bright: .8 }); c.keys.addMono(g, n.t, 1.2, .3); });
    const drone = I.harmonium(40, c.bars * 8 * c.e8 + 1, { attack: 1, bright: .6 }); c.pad.addMono(drone, 0, .1);
    each(c, (ch, b) => { c.bass.addMono(I.bass(root(ch), 2 * c.e8, { bright: .5 }), c.T(b), .45); c.bass.addMono(I.bass(root(ch), 2 * c.e8, { bright: .5 }), c.T(b, 3), .3);
      ['dha', 'na', 'tin', 'na', 'dha', 'dha', 'tin', 'na'].forEach((s, i) => c.drums.addMono(I.tabla(s, { midi: 62, seed: b * 8 + i }), c.T(b, i), s === 'dha' ? .35 : .22, .1)); }); c.wet = .4; },
  // 礦坑：音樂盒一顆一顆、很深的 pad、水滴、很大的回音
  z3: c => { c.notes.forEach(n => { const x = I.musicBox(n.m, { decay: 2 }); c.lead.addMono(x, n.t, .32, -.15); c.send.addMono(x, n.t, .45); const y = I.marimba(n.m - 12, { decay: .8, thock: .05 }); c.keys.addMono(y, n.t, .25, .2); });
    each(c, (ch, b) => { tones(ch).forEach(m => { const { L, R } = I.padNote(m - 12, 8 * c.e8, { cutoff: 650, attack: 1.2, release: 1.5 }); c.pad.addStereo(L, R, c.T(b), .11); });
      c.bass.addMono(I.bass(root(ch) - 12 + 12, 8 * c.e8, { bright: .15, sub: 1 }), c.T(b), .4);
      if (b % 2 === 0) { const t = c.T(b, 3 + (b % 3)); const d = I.bell(1800 + (b * 137) % 900, .09, 1.2, 2.1); c.fx.addMono(d, t, .08, (b % 4) / 2 - .75); c.send.addMono(d, t, .2); } }); c.wet = 1.1; c.room = .92; },
  // 海岸：電鋼琴旋律、木吉他分解和弦、沙鈴、輕輕的浪聲
  z4: c => { c.notes.forEach(n => { const x = I.epiano(n.m, n.dur + .3, { index: 1.1 }); c.lead.addMono(x, n.t, .5, .1); c.send.addMono(x, n.t, .25); });
    each(c, (ch, b) => { const t = tones(ch); for (let i = 0; i < 16; i++) { const m = t[[0, 1, 2, 1][i % 4]] + (i % 8 >= 4 ? 12 : 0); c.keys.addMono(I.guitar(m, .5, { bright: .5, seed: b * 16 + i }), c.T(b, i / 2), .9, -.35); }
      c.bass.addMono(I.bass(root(ch), 4 * c.e8, { bright: .4 }), c.T(b), .42); c.bass.addMono(I.bass(root(ch) + 7, 4 * c.e8, { bright: .4 }), c.T(b, 4), .34);
      for (let i = 0; i < 8; i++) c.drums.addMono(I.shaker(i % 2 ? .5 : .9, b * 8 + i), c.T(b, i), .045, .35);
      if (b % 2 === 0) c.fx.addMono(I.noiseSweep(4 * c.e8 * 2, 300, 1400, { q: .6, pink: true, shape: x => Math.sin(Math.PI * x) }), c.T(b), .05, (b % 4) ? .5 : -.5); }); c.wet = .55; },
  // 魔王城：低音弦樂、銅管、定音鼓、暗 pad，慢慢壓過來（不是戰鬥曲）
  z6: c => { c.notes.forEach(n => { const { L, R } = I.brassNote(n.m - 12, n.dur * .95, { bright: .7 }); c.lead.addStereo(L, R, n.t, .22); c.send.addStereo(L, R, n.t, .1); const s = I.strings(n.m, n.dur, { attack: .15, release: .4, bright: .7 }); c.keys.addStereo(s.L, s.R, n.t, .05); });
    each(c, (ch, b) => { tones(ch).forEach(m => { const { L, R } = I.strings(m - 12, 8 * c.e8, { attack: .6, release: 1, bright: .5 }); c.pad.addStereo(L, R, c.T(b), .07); });
      c.bass.addMono(I.bass(root(ch) - 12 + 12, 8 * c.e8, { bright: .3, sub: 1 }), c.T(b), .45);
      c.drums.addMono(I.timpani(root(ch) - 12 + 12, { decay: 1.4 }), c.T(b), .5); if (b % 2) c.drums.addMono(I.timpani(root(ch) + 7 - 12 + 12, { decay: .9 }), c.T(b, 6), .3); }); c.wet = .7; },
  // 王都（方絢 12/23 選「王都另外做一首新的」）：城裡熱鬧又有點隆重。木吉他旋律配弦樂，後半加圓圓的銅管；手鼓輕輕走，每四小節一聲遠遠的鐘樓
  cap: c => { c.notes.forEach(n => { const b = n.t / (8 * c.e8), x = I.guitar(n.m, n.dur + .4, { bright: .8, sustain: .997, seed: n.t * 100 | 0 }); c.lead.addMono(x, n.t, 2.6, .12); c.send.addMono(x, n.t, .5);
      const s = I.strings(n.m, n.dur, { attack: .08, release: .35, bright: .7 }); c.keys.addStereo(s.L, s.R, n.t, .05); c.send.addStereo(s.L, s.R, n.t, .04);
      if (b >= 8) { const h = I.brassNote(n.m - 12, n.dur * .95, { bright: .45 }); c.lead.addStereo(h.L, h.R, n.t, .1); c.send.addStereo(h.L, h.R, n.t, .08); } });
    each(c, (ch, b) => { const t = tones(ch); t.forEach(m => { const { L, R } = I.strings(m, 8 * c.e8 + .2, { attack: .4, release: .7, bright: .55 }); c.pad.addStereo(L, R, c.T(b), .05); });
      [0, 4].forEach((q, i) => c.bass.addMono(I.pizz(root(ch) + (i ? 7 : 0)), c.T(b, q), .6));
      [2, 3, 6, 7].forEach((q, i) => c.keys.addMono(I.guitar(t[i % 3] + 12, .4, { bright: .5, seed: b * 8 + q }), c.T(b, q), .9, -.35));
      [['dha', 0, .26], ['na', 2, .12], ['dha', 4, .2], ['na', 6, .12], ['na', 7, .09]].forEach(([s, q, v]) => c.drums.addMono(I.tabla(s, { midi: 57, seed: b * 8 + q }), c.T(b, q), v, .15));
      for (let i = 0; i < 8; i++) c.drums.addMono(I.shaker(i % 2 ? .5 : .9, b * 8 + i), c.T(b, i), .035, .35);
      if (b % 4 === 0) { const d = I.bell(293.66, 1.6, 1.6, 2.0); c.fx.addMono(d, c.T(b), .07, .5); c.send.addMono(d, c.T(b), .18); } }); c.wet = .6; c.room = .84; },
};
for (const k of (process.argv[2] ? process.argv.slice(2) : Object.keys(A))) render(k, A[k]);
