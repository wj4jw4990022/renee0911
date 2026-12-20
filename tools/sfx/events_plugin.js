// 人生大事、年度活動、村子、環境聲（方絢 12/20「檢查每一個音效是否都做進遊戲」→ 補齊）：用外掛 animation-studio 的樂器和混音
// 用法：node tools/sfx/events_plugin.js，寫到 /tmp/*.wav，再用 ffmpeg -b:a 96k 轉成 sfx/*.mp3
const E = '/root/.claude/plugins/synced/22e60d01-1e74-4b84-97a7-d4bcf81bcbe3_809c0b0d-0f68-4d2d-b77b-bdde3ebd6242/82436e8d-b5bb-4da5-b372-0309f771299f/skills/animation-studio/engine';
const { SR, Bus, reverb, rng, SVF } = require(E + '/audio/dsp');
const I = require(E + '/audio/instruments');
const MIX = require(E + '/audio/mix');
const out = (name, len, fn, { lufs = -16, wet = .5, room = .8, loop = false } = {}) => { const N = Math.ceil(len * SR), b = new Bus(N), v = new Bus(N); fn(b, v, len);
  const h = reverb(v, { room, damp: .35 }); const m = MIX.mixdown({ b, h }, { b: 1, h: wet }); MIX.highpass(m, 30); if (!loop) MIX.fadeOut(m, len - .25, len); MIX.master(m, .8, undefined, { lufs }); MIX.writeWav(`/tmp/${name}.wav`, m); console.log(name); };
const R = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(7);
// 魔王戰開始：低沉大鼓連打
out('boss_start', 3, (b, v) => { for (let i = 0; i < 10; i++) { const t = i * .13 * (1 - i * .03); const x = I.tom(70 + i * 3, .4, i); b.addMono(x, t, .5 + i * .04, (i % 2 ? .2 : -.2)); v.addMono(x, t, .2); } b.addMono(I.timpani(31, { decay: 1.8 }), 1.25, 1); b.addMono(I.subBoom(1.6, 55, 28), 1.25, .7); v.addMono(I.crash(), 1.25, .25); });
// 告白、求婚：心跳兩下，再一聲亮亮的
out('confess', 2.6, (b, v) => { const hb = I.heartbeat(); b.addMono(hb, 0, .9); b.addMono(hb, .75, .9); [76, 79, 84, 88].forEach((m, i) => { const x = I.musicBox(m); b.addMono(x, 1.55 + i * .09, .3, i % 2 ? .3 : -.3); v.addMono(x, 1.55 + i * .09, .35); }); });
// 婚禮：教堂鐘連響
out('wedding', 4, (b, v) => { [[67, 0], [64, .45], [60, .9], [67, 1.35], [72, 1.8], [67, 2.25]].forEach(([m, t], i) => { const f = 440 * 2 ** ((m - 69) / 12); const x = I.bell(f, 1.6, 2.8, 1.4); b.addMono(x, t, .35, i % 2 ? .35 : -.35); v.addMono(x, t, .4); const y = I.bell(f / 2, 2.2, 1.2, 2); b.addMono(y, t, .2); }); }, { wet: .8, room: .9 });
// 醜聞報導：報紙「啪」甩開
out('scandal', 1, (b, v) => { b.addMono(I.paperFwip(.8, 3), 0, .8); b.addMono(I.thwack(), .12, .5); b.addMono(I.paperFwip(1.2, 5), .2, .4); v.addMono(I.thwack(), .12, .2); }, { wet: .25 });
// 罷工、出走：關門重重一聲
out('door_slam', 1.4, (b, v) => { b.addMono(I.thud(70, .22), 0, 1); b.addMono(I.thwack(), 0, .6); b.addMono(I.woodTick(.55), .02, .5); v.addMono(I.thud(90, .2), 0, .4); for (let i = 0; i < 3; i++) b.addMono(I.woodTick(.9 + i * .05), .15 + i * .07, .12 - i * .03); }, { wet: .45 });
// 入獄：鐵門「哐」
out('jail', 2.2, (b, v) => { const x = I.bell(180, 1.4, 4.5, 2.76), y = I.bell(260, 1, 3.5, 1.83); b.addMono(x, 0, .6); b.addMono(y, 0, .4); b.addMono(I.thud(60, .25), 0, .8); v.addMono(x, 0, .4); b.addMono(I.bell(320, .3, 3, 2.1), .5, .15); }, { wet: .6 });
// 道別、過世：很輕的單音鋼琴
out('farewell', 3.6, (b, v) => { [[64, 0], [60, .7], [57, 1.4]].forEach(([m, t]) => { const x = I.epiano(m, 1.6, { index: .6, decay: 1.6 }); b.addMono(x, t, .45); v.addMono(x, t, .4); }); }, { wet: .7, room: .9, lufs: -19 });
// 退休、生涯總結：短短的感傷小曲（木吉他）
out('retire', 6, (b, v) => { const mel = [[64, 0, .5], [67, .5, .5], [69, 1, 1], [67, 2, .5], [64, 2.5, .5], [62, 3, 1], [60, 4, 1.6]]; const sec = .42;
  mel.forEach(([m, t, d]) => { const x = I.guitar(m + 12, d * sec + .6, { bright: .5, sustain: .997 }); b.addMono(x, t * sec * 2, 2.6, .1); v.addMono(x, t * sec * 2, .7); });
  [[48, 0], [53, 1], [55, 2], [48, 3.2]].forEach(([m, t]) => [0, 4, 7].forEach((k, j) => { const x = I.guitar(m + k + 12, 1.4, { bright: .35 }); b.addMono(x, t * sec * 2 + j * .06, 1.2, -.3); })); }, { wet: .6, lufs: -18 });
// 換下一代：鑿石頭兩下，再一聲新開始的亮音
out('newgen', 2.6, (b, v) => { [0, .45].forEach(t => { b.addMono(I.thwack(), t, .7); b.addMono(I.bell(2400, .05, 1, 3.1), t, .3); v.addMono(I.thwack(), t, .2); }); [72, 76, 79, 84].forEach((m, i) => { const x = I.musicBox(m); b.addMono(x, 1.05 + i * .1, .35); v.addMono(x, 1.05 + i * .1, .35); }); });
// 賽馬：起跑槍、馬蹄、觀眾歡呼
const crowd = (b, t0, len, n, seed) => { for (let i = 0; i < n; i++) { const t = t0 + R() * len; const x = I.voice(57 + Math.floor(R() * 10) + (R() < .4 ? 12 : 0), .4 + R() * .6, { syl: ['a', 'e', 'o'][i % 3], type: R() < .4 ? 'alto' : 'tenor', seed: seed + i, glide: 3, breath: .2, shout: 1.3 }); b.addMono(x, t, .05, R() - .5); } };
out('race', 4.2, (b, v) => { b.addMono(I.pop(900), 0, .9); v.addMono(I.pop(900), 0, .4); for (let i = 0; i < 24; i++) { const t = .35 + i * .14; b.addMono(I.woodTick(.45 + (i % 2) * .08), t, .35, Math.sin(i) * .3); b.addMono(I.thud(110, .05), t + .03, .3); } crowd(b, .4, 3.4, 38, 100); }, { wet: .35 });
// 武鬥大會：開場鑼、觀眾
out('tourney', 4.2, (b, v) => { const g = I.bell(110, 3, 5.5, 1.48), g2 = I.bell(165, 2.4, 3.5, 2.1); b.addMono(g, 0, .55); b.addMono(g2, 0, .3); v.addMono(g, 0, .3); b.addMono(I.subBoom(1.2, 60, 35), 0, .4); crowd(b, .6, 3.2, 44, 200); }, { wet: .5 });
// 拍賣會：落槌「咚」
out('auction', 1.4, (b, v) => { [0, .3, .6].forEach((t, i) => { b.addMono(I.woodTick(.6), t, i === 2 ? .9 : .45); b.addMono(I.thud(120, .08), t, i === 2 ? .8 : .3); v.addMono(I.woodTick(.6), t, .2); }); }, { wet: .35 });
// 年度大賞：掌聲＋小號
out('award', 4, (b, v) => { for (let i = 0; i < 160; i++) { const t = .3 + R() * 3.2 * Math.sqrt(R()); b.addMono(I.clap({ seed: i, decay: .08 }), t, .05, R() - .5); }
  [[67, 0, .14], [72, .16, .14], [76, .32, .14], [79, .48, 1.2]].forEach(([m, t, d]) => { const x = I.brassNote(m, d, { bright: 1.1 }); b.addStereo(x.L, x.R, t, .45); v.addStereo(x.L, x.R, t, .25); }); });
// 驛馬車：馬蹄＋車輪轆轆
out('coach', 3.2, (b, v) => { for (let i = 0; i < 20; i++) { const t = i * .15; b.addMono(I.woodTick(.5 + (i % 2) * .07), t, .3, -.2 + i * .02); } const w = I.noiseSweep(3.1, 120, 260, { q: .8, pink: true, shape: x => Math.min(1, x * 4) * Math.min(1, (1 - x) * 3) }); b.addMono(w, 0, .5); for (let i = 0; i < 12; i++) b.addMono(I.thud(140, .05), .1 + i * .25, .15); }, { wet: .25, lufs: -18 });
// 馬：一聲噴氣
out('horse', 1.4, (b, v) => { b.addMono(I.noiseSweep(.55, 1200, 500, { q: .7, pink: true, shape: x => Math.sin(Math.PI * Math.min(1, x * 1.4)) }), 0, .9); b.addMono(I.noiseSweep(.3, 900, 400, { q: .9, pink: true }), .55, .5); b.addMono(I.thud(90, .06), .9, .3); b.addMono(I.woodTick(.5), .95, .25); }, { wet: .2, lufs: -18 });
// 環境聲（循環）：鐵匠鋪爐火、野外的風
out('amb_fire', 10, (b, v, len) => { b.addMono(I.noiseSweep(len, 180, 220, { q: .5, pink: true, shape: () => 1 }), 0, .35); for (let i = 0; i < 70; i++) { const t = R() * (len - .1); b.addMono(I.pop(1500 + R() * 2500, i), t, .04 + R() * .08, R() - .5); } }, { wet: .1, loop: true, lufs: -24 });
out('amb_wind', 16, (b, v, len) => { const n = Math.ceil(len * SR); const x = I.noiseSweep(len, 300, 300, { q: .6, pink: true, shape: () => 1 }); const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const t = i / SR; y[i] = x[i] * (.35 + .65 * Math.max(0, Math.sin(2 * Math.PI * t / len) * .6 + Math.sin(2 * Math.PI * t * 3 / len + 1) * .4)); } b.addMono(y, 0, .6); }, { wet: .2, loop: true, lufs: -24 });
