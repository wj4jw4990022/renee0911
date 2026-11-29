(() => {
  const out = {};
  out.cls = Object.entries(CLS).map(([k, c]) => ({ k, n:c.n, pw:c.pw, hp:c.hp, gold:c.gold || 1, A:c.A, B:c.B }));
  out.wpn = WPN; out.arm = ARM; out.zones = ZONES.map((z, i) => ({ n:z.n, D:z.D, exp:z.exp, gold:z.gold, mon:(typeof MON_NAMES !== 'undefined' ? MON_NAMES[i] : []) }));
  out.traits = Object.entries(TRAITS).map(([k, t]) => ({ n:t.n, retreat:t.retreat }));
  out.treasures = Object.values(TREASURES).map(t => ({ n:t.n, d:t.d, z:t.z }));
  out.boss = [BOSS, BOSS2];
  out.step_h = STEP / (DAY_SEC / 24);
  out.forge = typeof FORGE_P !== 'undefined' ? FORGE_P : null;
  const stages = [
    ['Lv1 木製', 1, 0, 0, 0], ['Lv5 鐵製', 5, 1, 0, 0], ['Lv10 鋼製', 10, 2, 0, 0], ['Lv15 鋼製＋一轉', 15, 2, 1, 0],
    ['Lv20 秘銀＋一轉', 20, 3, 1, 0], ['Lv25 秘銀＋一轉＋鍛3', 25, 3, 1, 3], ['Lv30 秘銀＋二轉＋鍛5', 30, 3, 2, 5], ['Lv40 秘銀＋二轉＋鍛10', 40, 3, 2, 10]];
  const mk = (cls, st) => { const h = newHero({ cls, trait:'greedy', trait2:'curious', perks:[] }); h.lv = st[1]; h.wpn = st[2]; h.arm = st[2]; h.job = st[3]; h.branch = 'A'; h.wf = st[4]; h.af = st[4]; h.charms = []; h.sta = 80; h.health = 100; h.age = 22; h.boost = 0; return h; };
  out.stages = stages.map(st => { const r = { name:st[0], lv:st[1], expNeed:expNeed(st[1]) }; for (const c of Object.keys(CLS)) r[c] = Math.round(power(mk(c, st))); r.avg = Math.round(Object.keys(CLS).reduce((a, c) => a + r[c], 0) / 4); r.maxHp = Math.round(maxHp(mk('archer', st))); return r; });
  const kp = r => clamp(.3 + .4 * r, .1, .95), hp = r => clamp(.65 - r * .2, .15, .8), dm = r => .05 * 1.05 / Math.pow(Math.max(r, .25), 1.2);
  out.perRound = [.3, .5, .7, .85, 1, 1.3, 1.6, 2, 3, 5].map(r => ({ r, kill:kp(r), hit:hp(r), dmg:dm(r), danger:danger(r).n, win:winP(r), elite:clamp(.2 + .5 * (r / 2.5), .05, .95) }));
  // 一個月模擬（照 step() 的打、被打、藥水、重擊受傷、路上意外、撤退）
  const rounds = Math.round(11.5 / out.step_h);
  const sim = (P, z, N) => { const Z = ZONES[z], r = P / Z.D, di = danger(r).i, rm = RISK_MUL[di]; let K = 0, G = 0, E = 0, L = 0, Hv = 0, ND = 0, RT = 0, PU = 0, Dmg = 0;
    for (let n = 0; n < N; n++) { let h = 1, pots = 2;
      for (let i = 0; i < rounds; i++) {
        if (Math.random() < clamp(.3 + .4 * r, .1, .95)) { K++; G += Z.gold * rand(.7, 1.3) * rm; E += Z.exp * (r > 2 ? .5 : 1) * rm; }
        if (Math.random() < clamp(.65 - r * .2, .15, .8)) { const d = .05 * rand(.5, 1.6) / Math.pow(Math.max(r, .25), 1.2); h -= d; Dmg += d;
          if (h < .35 && pots > 0) { pots--; PU++; h = Math.min(1, h + .4); }
          if (d > .12 && Math.random() < .25) { if (d > .2) Hv++; else L++; break; } }
        if (h <= 0) { ND++; break; }
        if (Math.random() < .002 + Math.max(0, 1.25 - r) * .018) { if (r < .9 && Math.random() < .35) Hv++; else L++; break; }
        if (h < .3) { RT++; break; } } }
    const f = x => x / N; return { r:+r.toFixed(2), danger:danger(r).n, kills:f(K), gold:f(G), exp:f(E), light:f(L), heavy:f(Hv), nd:f(ND), retreat:f(RT), pots:f(PU), dmg:f(Dmg) }; };
  out.rounds = rounds;
  out.month = out.stages.map(s => ({ name:s.name, P:s.avg, expNeed:s.expNeed, zones:ZONES.map((Z, z) => sim(s.avg, z, 4000)) }));
  return JSON.stringify(out);
})()
