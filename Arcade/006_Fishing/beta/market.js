// 월척의 바다 — 어시장. 무게, 값, 시세, 적재. 정수 계산만 사용.
(function (root) {
  'use strict';
  const E = typeof module !== 'undefined' ? require('./engine.js') : root.Fish, idiv = E.idiv;
  // 적재 무게(0.1kg)와 보통 크기 한 마리의 기준값(골드). 1kg당 값이 어종마다 달라서 '무엇을 실을까'가 고민이 된다
  // 마법 어창이 큰 물고기를 줄여 싣기 때문에, 실제 몸무게가 아니라 '적재 무게'다
  const T = {
    jeon: [5, 5], jeoneo: [4, 6], jeong: [3, 3], godeu: [12, 11], hak: [8, 10], nol: [10, 8], dom: [30, 36], gam: [26, 27], dol: [28, 38],
    clown: [6, 16], butter: [8, 18], gasi: [20, 30], gold: [15, 40], king: [5, 22],
    squid: [8, 8], bol: [9, 12], jwi: [10, 9], bang: [38, 38], sam: [26, 30], nong: [30, 28], ray: [52, 48], nub: [40, 52], gal: [34, 44],
    sun: [90, 95], hwang: [80, 110], lion: [20, 40], yeon: [40, 72], hara: [35, 66],
    angl: [22, 24], sbn: [8, 11], ax: [7, 8], oar: [60, 72], pel: [30, 38], jur: [50, 50], giant: [110, 125], magui: [85, 98], mega: [100, 98],
    barrel: [12, 36], dumbo: [14, 40], vamp: [18, 44], blob: [22, 44], pino: [95, 145],
  };
  const KEYS = Object.keys(T), LO = 60, HI = 160;
  const RATE = 76; // 전체 조절 값(%). 골드가 너무 풀리면 이 숫자 하나만 낮추면 된다
  const BOATS = {
    row:  { n: '조각배',      cap: 150, price: 0,    d: '작지만 정든 첫 배예요.' },
    sail: { n: '돛단배',      cap: 170, price: 1200, d: '바람을 타고 조금 더 실어요.' },
    work: { n: '고기잡이배',  cap: 195, price: 3000, d: '튼튼한 어창으로 넉넉히 실어요.' },
    star: { n: '별바다 범선', cap: 220, price: 6500, d: '선장이라면 누구나 꿈꾸는 배예요.' },
  };
  const mult = (q) => 650 + idiv(q * 7, 10);                               // 크기 배율 0.65~1.35 (천분율)
  const weight = (k, q) => Math.max(1, idiv(T[k][0] * mult(q) + 500, 1000));
  const ZV = [0, 92, 132, 178]; // 바다별 값(%). 어려운 바다일수록 비싸다
  const value = (k, q, idx) => Math.max(1, idiv(T[k][1] * mult(q) * idx[k] * idiv(RATE * ZV[E.SP[k].z], 10) + 50000000, 100000000)); // 기준값 × 크기 × 시세(%) × 전체 조절 값(%)
  const fresh = () => { const o = {}; for (const k of KEYS) o[k] = 100; return o; };

  // 가장 비싸게 싣는 조합 (배낭 문제). fish: [{w, v}]
  function best(fish, cap) {
    const n = fish.length, d = Array.from({ length: n + 1 }, () => new Array(cap + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let c = 0; c <= cap; c++) { const f = fish[i - 1]; d[i][c] = d[i - 1][c]; if (f.w <= c && d[i - 1][c - f.w] + f.v > d[i][c]) d[i][c] = d[i - 1][c - f.w] + f.v; }
    const pick = []; for (let i = n, c = cap; i > 0; i--) if (d[i][c] !== d[i - 1][c]) { pick.push(i - 1); c -= fish[i - 1].w; }
    return { v: d[n][cap], pick };
  }

  // 다음 날 시세: 어제 우리 반이 많이 판 어종은 내리고, 적게 판 어종은 오른다. 전체 평균은 늘 100%로 맞춘다
  function next(idx, hot, sold, r) {
    const tw = KEYS.reduce((a, k) => a + (sold[k] || 0), 0) || 1, o = {}, h = {}, avg = 1000 / KEYS.length;
    for (const k of KEYS) {
      const share = (sold[k] || 0) * 1000 / tw, push = Math.max(-3, Math.min(1, (avg - share) / avg));
      let v = idx[k] + (100 - idx[k]) * .3 + push * 9 + (r(9) - 4);
      if (hot[k] > 1) { h[k] = hot[k] - 1; v += 12; } else if (!hot[k] && r(100) < 3) { h[k] = 3; v += 16; } // 유행은 3일 간다
      o[k] = v;
    }
    const m = KEYS.reduce((a, k) => a + o[k], 0) / KEYS.length; for (const k of KEYS) o[k] = Math.max(LO, Math.min(HI, Math.round(o[k] * 100 / m)));
    return { idx: o, hot: h };
  }

  // 시제품용 가상 급우 22명의 하루 (본편에서는 실제 우리 반의 판매가 들어간다)
  const CATCH = [null, { a: .97, b: .9, c: .75, r: .4 }, { a: .75, b: .6, c: .42, r: .13 }, { a: .45, b: .25, c: .14, r: .03 }]; // 바다별 낚는 비율
  function crowd(idx, r, n = 22) {
    const sold = {}, avgOf = (z) => { const ks = KEYS.filter((k) => E.SP[k].z === z); return ks.reduce((a, k) => a + T[k][1] * idx[k] / T[k][0], 0) / ks.length; };
    const ev = [0, avgOf(1), avgOf(2) * 1.08, avgOf(3) * .8]; // 어려운 바다는 실력에 자신 있는 사람만 간다
    for (let i = 0; i < n; i++) {
      let z = 1; for (let j = 2; j <= 3; j++) if (ev[j] * (90 + r(21)) > ev[z] * (90 + r(21))) z = j; if (r(100) < 25) z = 1 + r(3);
      const c = []; for (let j = 0; j < 30; j++) { const u = r(1000), v = r(100), g = u < 190 ? 'r' : v < 42 ? 'a' : v < 75 ? 'b' : 'c'; if (r(100) >= CATCH[z][g] * 100) continue; const p = E.POOL[z + g], k = p[r(p.length)], q = idiv(r(1001) + r(1001), 2); c.push({ k, w: weight(k, q), v: value(k, q, idx) }); }
      c.sort((a, b) => b.v / b.w - a.v / a.w); let w = 0; for (const f of c) if (w + f.w <= 150) { w += f.w; sold[f.k] = (sold[f.k] || 0) + f.w; }
    }
    return sold;
  }
  const api = { T, KEYS, BOATS, weight, value, fresh, best, next, crowd, mult, RATE, ZV };
  if (typeof module !== 'undefined') module.exports = api; else root.Market = api;
})(typeof self !== 'undefined' ? self : this);
