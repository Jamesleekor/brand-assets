// 월척의 바다 — 화면과 진행. 규칙은 engine.js(낚시)와 market.js(시세·적재)에 있다.
{
const E = Fish, M = Market, A = Art, V = Scene, $ = (i) => document.getElementById(i), cv = $('cv'), c = cv.getContext('2d');
const show = (i, on) => $(i).classList.toggle('hide', !on), fmt = (n) => n.toLocaleString('ko-KR'), kg = (w) => (w / 10).toFixed(1) + 'kg';
const cm = (n) => (n >= 10000 ? (n / 1000).toFixed(1) + 'm' : (n / 10).toFixed(1) + 'cm'), KS = Object.keys(E.SP), TOTAL = KS.length;
const isBig = (q) => q >= 780, RODC = { oak: '#a8713d', wind: '#3fa7a0', star: '#5b6fe0', moon: '#c9b8ff', king: '#ffcf3f' }, GC = { '일반': '#ffffff', '희귀': '#c79bff', '전설': '#ffd24a' };
const jo = (s, a, b) => s + (((s.charCodeAt(s.length - 1) - 44032) % 28) ? a : b), BAIT = 30, seed = () => (crypto.getRandomValues(new Uint32Array(1))[0] || 1);

// ── 저장 (시제품은 이 기기에만. 본편에서는 서버가 골드·시세·판매를 관리)
const KEY = 'bigcatch-voyage-1';
function fresh() {
  let idx = M.fresh(), hot = {}; const r = E.rng(seed()); let prev = idx; for (let i = 0; i < 6; i++) { prev = idx; const n = M.next(idx, hot, M.crowd(idx, r), r); idx = n.idx; hot = n.hot; } // 며칠 지난 시장에서 시작
  return { day: 1, gold: 500, own: self.BETA_ALL ? Object.keys(E.RODS) : ['oak'], rod: 'oak', boats: self.BETA_ALL ? Object.keys(M.BOATS) : ['row'], boat: 'row', nav: 'crew', frag: self.BETA_ALL ? ['kyle', 'haeroo', 'yustina'] : [], col: {}, log: [], stat: {}, idx, prev, hot, voy: null, done: false, sold: {}, top: null, seen: 0 };
}
let sv = null; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.idx && o.col && Array.isArray(o.own)) sv = Object.assign(fresh(), o); } catch (e) {} if (!sv) sv = fresh();
if (self.BETA_ALL) { sv.own = Object.keys(E.RODS); sv.boats = Object.keys(M.BOATS); sv.frag = ['kyle', 'haeroo', 'yustina']; } // 베타 테스트: 배와 낚싯대 모두 해금
const hasNav = (k) => k === 'crew' || sv.frag.includes(k); if (!hasNav(sv.nav)) sv.nav = 'crew'; // 항해사는 그 편린을 가진 학생만
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) {} };
const rec = (k) => (sv.col[k] && sv.col[k].q !== undefined ? sv.col[k] : null), found = (z) => KS.filter((k) => rec(k) && (!z || E.SP[k].z === z)), cap = () => M.BOATS[sv.boat].cap;
// 출항료: 바다에 새로 들어갈 때마다 낸다. 항구에 들렀다가 같은 바다로 돌아가면 내지 않는다
// 햇살 연안은 골드가 모자라도 있는 만큼만 내고 나갈 수 있다 (0골드인 학생도 언제나 낚시할 수 있게)
const fee = (z) => Math.round(E.SPOTS[z].fee * E.NAV[sv.nav].fee / 100);

// ── 그림 준비
const mk = (w, h) => { const x = document.createElement('canvas'); x.width = Math.max(1, Math.ceil(w)); x.height = Math.max(1, Math.ceil(h)); return x; }, thumb = {}, IMG = {};
const pic = (k, s = 1) => { const x = mk(260 * s, 200 * s), q = x.getContext('2d'); q.scale(s, s); q.translate(128, 100); A.D[k](q, 0); return x.toDataURL(); };
// brand-assets/Arcade/006_Fishing 의 파일 이름. 아직 없는 어종은 코드로 그린 그림을 쓴다
const FILE = {"jeon": "FISH-101-Horse-Mackerel", "jeoneo": "FISH-102-Gizzard-Shad", "jeong": "FISH-103-Sardine", "godeu": "FISH-104-Mackerel", "hak": "FISH-105-Halfbeak", "nol": "FISH-106-Rainbow-Wrasse", "dom": "FISH-107-Red-Seabream", "gam": "FISH-108-Black-Seabream", "dol": "FISH-109-Striped-Beakfish", "clown": "FISH-110-Clownfish", "butter": "FISH-111-Butterflyfish", "gasi": "FISH-112-Porcupinefish", "gold": "FISH-113-Golden-Fish", "king": "FISH-114-Anchovy-King", "carp": "FISH-115-Dragon-Gate-Carp", "munyo": "FISH-116-Munyo-Winged-Fish", "squid": "FISH-201-Squid", "bol": "FISH-202-Rockfish", "jwi": "FISH-203-Filefish", "bang": "FISH-204-Yellowtail", "sam": "FISH-205-Spanish-Mackerel", "nong": "FISH-206-Sea-Bass", "ray": "FISH-207-Stingray", "nub": "FISH-208-Flounder", "gal": "FISH-209-Hairtail", "sun": "FISH-210-Sunfish", "hwang": "FISH-211-Swordfish", "lion": "FISH-212-Lionfish", "yeon": "FISH-213-Salmon-of-Wisdom", "hara": "FISH-214-Hara-Ten-Bodies", "imugi": "FISH-215-Imugi", "isle": "FISH-216-Island-Fish", "angl": "FISH-301-Anglerfish", "sbn": "FISH-302-Lanternfish", "ax": "FISH-303-Hatchetfish", "oar": "FISH-304-Oarfish", "pel": "FISH-305-Gulper-Eel", "jur": "FISH-306-Frilled-Shark", "giant": "FISH-307-Giant-Squid", "magui": "FISH-308-Goblin-Shark", "mega": "FISH-309-Megamouth-Shark", "barrel": "FISH-310-Barreleye", "dumbo": "FISH-311-Dumbo-Octopus", "vamp": "FISH-312-Vampire-Squid", "blob": "FISH-313-Blobfish", "pino": "FISH-314-Terrible-Shark", "kun": "FISH-315-Kun", "kraken": "FISH-316-Kraken"};
for (const k of KS) thumb[k] = (self.FISH_THUMB || {})[k] || pic(k); // 본편에서는 FILE 이름으로 GitHub 주소에서 받는다
const full = (k) => ((self.FISH_FULL || {})[k] || (FILE[k] ? thumb[k] : pic(k, 2))), pre = {};
for (const [n, m] of Object.entries(self.NAV_POSE || {})) { const p = m.src.map((s) => Object.assign(new Image(), { src: s })); Promise.all(p.map((i) => i.decode())).then(() => { IMG[n] = { p, w: m.w, h: m.h, ax: m.ax, grip: m.grip }; }, () => {}); }
const POSE = { charge: 1, bite: 1, fight: 1, land: 2, lost: 3 }; // 나머지는 0 기다리기
const U = (p) => (self.IMGS || {})[p] || p, navPic = (n) => U('img/' + n + '.webp');
let S = 1, W = 1600, bg = [];
function fit() { const b = $('stage').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); if (!b.width || !b.height) return; cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d); S = cv.height / 900; W = cv.width / S; bg = []; }
const ro = new ResizeObserver(fit); ro.observe($('stage')); fit();
const scene = (z) => { if (!bg[z]) { const x = mk(cv.width, cv.height), q = x.getContext('2d'); q.scale(S, S); if (z) V.back(q, W, z); else V.harbor(q, W); bg[z] = x; } return bg[z]; };
const GI = 'img/g/', ic = (n) => `<img class="ic" alt="" src="${U(GI + 'i-' + n + '.webp')}">`, seaPic = (z) => U(GI + 'bg-' + z + '.webp');
// 배경·배·낚싯대 그림은 받는 대로 바꿔 끼운다 (받기 전이나 실패하면 코드로 그린 그림)
const need = (src, f) => { const i = new Image(); i.src = src; return i.decode().then(() => f(i), () => {}); };
for (const z of [0, 1, 2, 3]) need(seaPic(z), (i) => { V.BG[z] = i; bg[z] = null; });
for (const k in M.BOATS) need(U(GI + 'boat-' + k + '.webp'), (i) => { V.BOAT[k] = i; });
for (const k in E.RODS) need(U(GI + 'rod-' + k + '.webp'), (i) => { V.ROD[k] = i; });
const UI = {}; for (const n of ['gauge', 'needle', 'timer', 'bob', 'bang', 'mark', 'rail']) need(U('img/ui/' + n + '.webp'), (i) => { UI[n] = i; }); need(U(GI + 'i-bait.webp'), (i) => { UI.bait = i; });

// ── 진행
let mode = 'port', t0 = 0, T = 0, power = 0, cur = null, fight = null, ch = null, fx = [], drops = [], bob = { x: 0, y: 0 }, tug = 0, flash = 0, shake = 0, bitAt = 0, joy = 0, lastSay = '';
const say = (s) => { if (s === lastSay) return; lastSay = s; $('say').textContent = s; show('say', !!s); };
const spot = () => (ch ? ch.z : sv.voy ? sv.voy.sea : 0), rod = () => (ch ? E.CH.rod : sv.rod), nav = () => (ch ? 'crew' : sv.nav);
const set = (m) => { mode = m; t0 = performance.now(); if (m === 'idle') { cur = fight = null; idleSay(); } ui(); };
let landed = false; // 바다에 막 도착했는가
const idleSay = () => say(ch ? `떡밥 ${E.CH.n - ch.i}개 남음, 지금 ${fmt(ch.total)}점. 길게 눌러 던지세요` : landed && sv.voy.bait && sv.voy.sea > 1 ? ['', '', '하드 모드! 바늘이 빠르고 노란 칸이 움직여요', '익스트림 모드! 두 칸이 모두 움직이고 방해가 쏟아져요'][sv.voy.sea] : sv.voy.bait ? '화면을 길게 눌러 떡밥을 던지세요' : (sv.voy.fish.length ? '떡밥을 다 썼어요. 화면을 누르면 짐을 실으러 가요!' : '떡밥을 다 썼어요. 화면을 누르면 항구로 가요'));
const paused = () => ['help', 'shop', 'col', 'rank', 'rEnd', 'reveal', 'pack', 'sold'].some((i) => !$(i).classList.contains('hide'));
const tot = () => sv.voy.fish.reduce((a, f) => a + M.weight(f.k, f.q), 0);
function ui() {
  const port = mode === 'port'; show('port', port); if (port) { say(''); show('mini', 0); }
  $('pWhere').textContent = ch ? `공인 도전 · ${E.SPOTS[spot()].n}` : port ? `${sv.day}일째 아침` : E.SPOTS[spot()].n;
  $('p1').innerHTML = ch ? `${ic('bait')}떡밥 <b>${E.CH.n - ch.i}</b>` : port ? `${ic('book')}어종 <b>${found().length}/${TOTAL}</b>` : `${ic('bait')}떡밥 <b>${sv.voy.bait}</b>`;
  $('p2').innerHTML = ch ? `${ic('trophy')}점수 <b>${fmt(ch.total)}</b>` : port ? `골드 <b>${fmt(sv.gold)}</b>` : `${ic('cargo')}어창 <b>${sv.voy.fish.length}마리</b> ${kg(tot())}`;
  show('bHome', mode === 'idle' && !ch);
}
function press() {
  if (paused() || mode === 'port') return; const n = performance.now() - t0;
  if (mode === 'idle') { if (!ch && !sv.voy.bait) { if (sv.voy.fish.length) openPack(); else port(); return; } set('charge'); say('힘이 가득 찼을 때 떼세요!'); }
  else if (mode === 'wait') { if (n > 250) { bitAt += 600; float('아직이에요!', bob.x, bob.y - 60, '#fff'); } }
  else if (mode === 'bite') { fight = E.start(cur.fight); fight.t0 = performance.now(); burst(bob.x, bob.y, 26); set('fight'); say(''); }
  else if (mode === 'fight') strike();
}
function release() {
  if (mode !== 'charge') return; power = pw(performance.now() - t0); if (performance.now() - t0 < 160) { set('idle'); say('길게 눌러 힘을 모으세요'); return; }
  const slot = ch && ch.list[ch.i]; cur = E.cast(slot ? slot.seed : seed(), { spot: spot(), rod: rod(), nav: nav(), power, grade: null });
  pre[cur.secret.k] = pre[cur.secret.k] || Object.assign(new Image(), { src: full(cur.secret.k) }); // 공개 순간 바로 보이도록 미리 받기
  if (!ch) { sv.voy.bait--; landed = false; save(); } set('fly'); say(power >= 90 ? '완벽한 던지기!' : '');
}
const pw = (ms) => { const u = (ms / 700) % 2; return Math.round((u < 1 ? u : 2 - u) * 100); };
// 누름은 마지막으로 그린 화면(fight.tick)을 기준으로 판정한다. 느린 컴퓨터에서도 보이는 대로 맞는다
const now10 = () => Math.floor((performance.now() - fight.t0) / 10);
function strike() {
  const r = E.tap(fight, fight.tick), G = gauge(), nx = G.x + E.pos(fight) / E.G * G.w; if (r === 'cool') return;
  if (r === 'yellow' || r === 'blue') { tug = r === 'yellow' ? 1 : .6; flash = r === 'yellow' ? 1 : .5; float((r === 'yellow' ? '강하게! ' : '') + '-' + Math.round(fight.amt / 10) + 'cm', nx, G.y - 150, r === 'yellow' ? '#ffd23f' : '#d8f3ff', r === 'yellow'); burst(bob.x, bob.y, r === 'yellow' ? 18 : 8); if (fight.combo >= 3) fx = fx.filter((p) => !p.s.endsWith('연속!')), float(fight.combo + '연속!', G.x + G.w / 2, G.y - 200, '#fff'); }
  else if (r === 'miss') { shake = 8; float('빗나감! 시간 감소', nx, G.y - 150, '#ffb3a3'); } else if (r === 'block') { shake = 6; float('조개에 막혔어요', nx, G.y - 150, '#fff'); } else if (r === 'ice') { shake = 4; const k = E.active(fight, 'ice'); float(k ? '얼음을 깨요!' : '깨졌어요!', nx, G.y - 150, '#c9f2ff'); }
}
const float = (s, x, y, col, big) => { const n = performance.now(); while (fx.some((p) => n - p.t < 500 && Math.abs(p.x - x) < 190 && Math.abs(p.y - y) < 34)) y -= 38; fx.push({ s, x, y, col, big, t: n }); }; // 겹치면 위로
function burst(x, y, n) { for (let i = 0; i < n; i++) { const a = -Math.PI * (.15 + Math.random() * .7), v = 4 + Math.random() * 9; drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.3, r: 2 + Math.random() * 5 }); } }

function endFight() {
  const ok = fight.over === 'CATCH', s = cur.secret, sp = E.SP[s.k], g = E.GRADE[s.g], q = E.finalQ(s.q, fight, !!ch);
  if (ch) { const pt = ok ? E.score(s.k) : 0; ch.total += pt; ch.log.push({ k: s.k, ok, pt, q }); ch.i++; }
  if (!ok) { lost(g === '전설' ? '줄이 끊어졌어요… 전설이었을지도 몰라요!' : g === '희귀' ? '놓쳤어요… 예사롭지 않은 녀석이었어요!' : s.g === 'c' ? '놓쳤어요… 꽤 묵직한 녀석이었는데!' : '놓쳤어요. 물고기가 달아났어요'); return; }
  const o = rec(s.k), first = !o, top = !!o && q > o.q; joy = 1; burst(bob.x, bob.y, 60); set('land');
  if (!ch) { sv.col[s.k] = { q: Math.max(o ? o.q : 0, q), n: (o ? +o.n || 0 : 0) + 1 }; if (s.g !== 'L') sv.voy.fish.push({ k: s.k, q }); save(); ui(); }
  if (g === '일반' && (ch || !first) && !isBig(q)) { // 이미 아는 일반 물고기는 짧게
    setTimeout(() => { $('mI').src = thumb[s.k]; $('mN').textContent = sp.n; $('mS').textContent = cm(E.sizeOf(s.k, q)) + (ch ? '' : ' · ' + kg(M.weight(s.k, q))); show('mini', 0); void $('mini').offsetWidth; show('mini', 1); say(''); setTimeout(() => { show('mini', 0); next(); }, 1150); }, 300);
  } else setTimeout(() => reveal(s, sp, g, q, first, top), 420);
}
function lost(m) { if (!ch) { sv.voy.lost = (sv.voy.lost || 0) + 1; save(); } say(m); set('lost'); setTimeout(next, 1700); }
function next() { joy = 0; if (ch && ch.i >= E.CH.n) { rankEnd(); return; } if (mode !== 'port') set('idle'); }

// ── 정체 공개: 그림자 → 등급 → 이름 → 크기
let rv = 0, rvDone = null;
function reveal(s, sp, g, q, first, top) {
  const el = $('reveal'), id = ++rv, at = (f, ms) => setTimeout(() => { if (id === rv) f(); }, ms), slow = g === '전설' ? 1.7 : g === '희귀' ? 1.2 : .85, size = E.sizeOf(s.k, q);
  el.className = 's1'; el.style.setProperty('--c', GC[g]); $('picI').src = full(s.k); $('picI').alt = ''; $('gradeT').textContent = '무엇일까요?'; $('nameT').textContent = sp.n; $('stamps').innerHTML = ''; $('sizeT').textContent = ' '; say('');
  $('factT').innerHTML = sp.d + (sp.from ? `<small>${sp.from}</small>` : '') + (s.g === 'L' && !ch ? '<small>전설은 팔 수 없어요. 도감에 이름을 새기고 바다로 돌려보냈어요.</small>' : '');
  const stamps = () => { const a = []; if (isBig(q)) a.push('<span>월척!</span>'); if (!ch && first) a.push('<span class="n">새로운 어종!</span>'); else if (!ch && top) a.push('<span class="n">최대 크기 갱신!</span>'); $('stamps').innerHTML = a.join(''); };
  const end = () => { el.classList.add('s2', 's3', 's4'); $('gradeT').textContent = g; $('picI').alt = sp.n; $('sizeT').textContent = cm(size) + (s.g === 'L' || ch ? '' : ' · ' + kg(M.weight(s.k, q))); stamps(); rvDone = () => { rvDone = null; show('reveal', 0); next(); }; };
  rvDone = null; at(() => { el.classList.add('s2'); $('gradeT').textContent = g + (g === '전설' ? '의 물고기!' : g === '희귀' ? ' 물고기!' : ''); }, 1000 * slow);
  at(() => { el.classList.add('s3'); const t = performance.now(), d = 1000 * slow; (function up() { if (id !== rv || el.classList.contains('s4')) return; const u = Math.min(1, (performance.now() - t) / d), v = 1 - (1 - u) ** 3; $('sizeT').textContent = cm(Math.round(size * v)); if (u < 1) requestAnimationFrame(up); else end(); })(); }, 1900 * slow);
  el.onclick = () => { if (rvDone) rvDone(); else if (el.classList.contains('s2')) { rv++; end(); } };
}

// ── 항구: 해역 고르기와 시세
let tabZ = 0;
const pct = (k) => { const v = sv.idx[k]; return `<b class="${v > 104 ? 'up' : v < 96 ? 'dn' : ''}">${v > 104 ? '▲' : v < 96 ? '▼' : ''} ${v}%</b>`; };
const seaAvg = (z) => { const a = M.KEYS.filter((k) => E.SP[k].z === z); return Math.round(a.reduce((n, k) => n + sv.idx[k], 0) / a.length); };
function news() {
  const out = [], nm = (k) => (rec(k) ? E.SP[k].n : `${E.SPOTS[E.SP[k].z].n}의 이름 모를 물고기`);
  const h = M.KEYS.filter((k) => sv.hot[k]).sort((a, b) => sv.idx[b] - sv.idx[a])[0]; if (h) out.push(`요즘 ${jo(nm(h), '이', '가')} 유행이래요. 시세 ${sv.idx[h]}%${sv.idx[h] < 100 ? '에서 오르는 중!' : ''}`);
  const d = M.KEYS.slice().sort((a, b) => (sv.idx[a] - sv.prev[a]) - (sv.idx[b] - sv.prev[b]))[0]; if (sv.idx[d] < sv.prev[d]) out.push(`어제 많이 팔린 ${nm(d)} 값이 ${sv.prev[d] - sv.idx[d]}%p 내렸어요.`);
  const z = [1, 2, 3].sort((a, b) => seaAvg(b) - seaAvg(a)); out.push(`${E.SPOTS[z[0]].n} 물고기가 평균 ${seaAvg(z[0])}%로 가장 비싸요.`); return out;
}
// 시세판: 바다별로 나누어 본다
function board() {
  $('tabs').innerHTML = [1, 2, 3].map((z) => `<button role="tab" aria-selected="${z === tabZ}" data-t="${z}">${E.SPOTS[z].n}<small>평균 ${seaAvg(z)}%</small></button>`).join('');
  const all = M.KEYS.filter((k) => E.SP[k].z === tabZ), ks = all.filter(rec).sort((a, b) => sv.idx[b] - sv.idx[a]), rest = all.length - ks.length;
  $('prs').innerHTML = ks.map((k) => `<div class="pr"><img alt="" src="${thumb[k]}"><span>${E.SP[k].n}</span>${pct(k)}<small>${M.value(k, 500, { [k]: 100 })}골드</small></div>`).join('') + (ks.length ? `<p>골드는 보통 크기 한 마리의 기본값${rest ? `. 모르는 어종 ${rest}종` : ''}</p>` : '') + (ks.length ? '' : '<p>이 바다에서 낚은 어종이 없어요. 낚아서 도감에 적으면 시세가 보여요.</p>');
}
$('tabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; tabZ = +b.dataset.t; board(); $('bd').scrollTop = 0; };
function port() {
  mode = 'port'; ch = null; cur = fight = null; ui(); const N = E.NAV[sv.nav]; $('mateI').src = navPic(sv.nav); $('mateI').alt = N.n;
  $('talk').textContent = sv.done ? '오늘 항해는 여기까지예요. 내일 시세가 어떻게 바뀔까요?' : sv.voy ? (sv.voy.bait ? `떡밥 ${sv.voy.bait}개, 물고기 ${sv.voy.fish.length}마리! 다른 바다로 옮겨도 돼요.` : '떡밥을 다 썼어요. 이제 무엇을 팔지 골라요!') : found().length < 4 ? '어떤 물고기가 사는지는 직접 낚아 봐야 알아요!' : '시세를 살펴보고 바다를 골라 주세요, 선장님!';
  $('seas').innerHTML = `<h2>${ic('flag')}${sv.done ? '오늘 항해를 마쳤어요' : sv.voy ? '항해하는 중이에요' : '어디로 나갈까요?'}</h2><div id="map">` + [1, 2, 3].map((z) => { const s = sv.stat[z], f = found(z).filter((k) => E.SP[k].g !== 'L').sort((a, b) => sv.idx[b] - sv.idx[a]), n = KS.filter((k) => E.SP[k].z === z).length, here = sv.voy && sv.voy.sea === z, no = sv.done || (sv.voy && !sv.voy.bait) || (!here && z > 1 && sv.gold < fee(z));
    return `<div class="sea z${z} ${here ? 'here' : ''}"><img alt="" src="${seaPic(z)}"><div class="inf"><h3>${E.SPOTS[z].n} <em class="md m${z}">${E.MODE[z].n}</em></h3><p>출항료 <b>${fee(z) || '없음'}</b> · 어종 <b>${found(z).length}/${n}</b></p><p>${s ? `지난 항해 평균 <b>${Math.round(s.sum / s.n)}골드</b>` : '아직 나가 보지 않았어요'}</p><div class="chips">${f.slice(0, 3).map((k) => `<span>${E.SP[k].n} <i class="${sv.idx[k] > 104 ? 'up' : sv.idx[k] < 96 ? 'dn' : ''}">${sv.idx[k]}%</i></span>`).join('')}</div></div><button class="go" data-z="${z}" ${no ? 'disabled' : ''}>${sv.voy && !sv.voy.bait ? '떡밥 없음' : here ? '이어서 낚시' : sv.voy ? '옮겨 가기' : '출항'}</button></div>`; }).join('') + (sv.done ? '<button class="go cta" id="bNext">다음 날 아침</button>' : !sv.voy ? '' : sv.voy.fish.length ? '<button class="go cta" id="bLoad">짐 싣고 판매하기</button>' : !sv.voy.bait ? '<button class="go cta" id="bEnd">오늘 항해 마치기</button>' : '') + '</div>';
  if (!tabZ) tabZ = sv.voy ? sv.voy.sea : 1; $('news').innerHTML = news().slice(0, 2).map((n) => `<li>${n}</li>`).join(''); board();
  $('gN').textContent = N.n; $('gB').textContent = `${M.BOATS[sv.boat].n} ${cap() / 10}kg`; $('gR').textContent = E.RODS[sv.rod].n; $('gC').textContent = `${found().length}/${TOTAL}종`;
}
$('seas').onclick = (e) => {
  if (e.target.id === 'bNext') { nextDay(); return; } if (e.target.id === 'bLoad') { openPack(); return; } if (e.target.id === 'bEnd') { settle([]); return; } const b = e.target.closest('[data-z]'); if (!b || b.disabled) return; const z = +b.dataset.z;
  enter(z); set('idle');
};
function enter(z) {
  if (!sv.voy) sv.voy = { sea: 0, bait: BAIT, fish: [], fee: 0, fees: {}, at: Date.now() }; const v = sv.voy; if (!v.fees) v.fees = { [v.sea]: v.fee };
  if (v.sea !== z) { const p = Math.min(sv.gold, fee(z)); sv.gold -= p; v.fee += p; v.fees[z] = (v.fees[z] || 0) + p; v.sea = z; landed = true; } tabZ = z; save();
}
function nextDay() { // 본편에서는 매일 아침 한 번, 실제 우리 반의 판매 기록으로 계산한다
  const r = E.rng(seed()), sold = M.crowd(sv.idx, r); for (const k in sv.sold) sold[k] = (sold[k] || 0) + sv.sold[k];
  const n = M.next(sv.idx, sv.hot, sold, r); sv.prev = sv.idx; sv.idx = n.idx; sv.hot = n.hot; sv.day++; sv.done = false; sv.sold = {}; save(); port();
}

// ── 짐 싣기와 판매
let sel = new Set(), sort = 'k'; const cargo = () => sv.voy.fish.map((f, i) => ({ i, k: f.k, q: f.q, w: M.weight(f.k, f.q), v: M.value(f.k, f.q, sv.idx) }));
// 항구에 들러도 항해는 이어진다. 떡밥과 어창은 그대로 두고, 판매를 마쳤을 때만 그날 항해가 끝난다
function goHome() { if (!sv.voy || ch) return; tabZ = sv.voy.sea; port(); }
let armed = false;
function openPack() { if (!sv.voy || !sv.voy.fish.length) return; if (mode !== 'port') port(); sel = new Set((sv.voy.sel || []).filter((i) => i < sv.voy.fish.length)); armed = false; packUI(); show('pack', 1); $('pack').scrollTop = 0; }
$('bBack').onclick = () => { show('pack', 0); port(); }; $('bMore').onclick = () => { show('pack', 0); set('idle'); };
function packUI() {
  const f = cargo(), by = { v: (a, b) => b.v - a.v, w: (a, b) => a.w - b.w, k: (a, b) => M.KEYS.indexOf(a.k) - M.KEYS.indexOf(b.k) || b.q - a.q }, w = f.filter((x) => sel.has(x.i)).reduce((a, x) => a + x.w, 0), v = f.filter((x) => sel.has(x.i)).reduce((a, x) => a + x.v, 0), all = f.reduce((a, x) => a + x.w, 0);
  $('pkP').textContent = `${f.length}마리, 모두 ${kg(all)}를 낚았어요. ${M.BOATS[sv.boat].n}에는 ${cap() / 10}kg까지 실을 수 있어요. 남은 물고기는 바다로 돌려보내요.`;
  $('sorts').innerHTML = [['k', '어종별'], ['w', '가벼운 순'], ['v', '비싼 순']].map(([k, n]) => `<button class="sub" data-s="${k}" aria-pressed="${sort === k}">${n}</button>`).join('') + '<button class="sub" data-s="0">모두 내리기</button>';
  $('pGrid').innerHTML = f.sort(by[sort]).map((x) => `<button class="pf ${E.SP[x.k].g}" data-i="${x.i}" aria-pressed="${sel.has(x.i)}"><img alt="" src="${thumb[x.k]}"><b>${E.SP[x.k].n}</b><span>${kg(x.w)}<i>${x.v}골드</i></span></button>`).join('');
  $('hold').firstChild.style.transform = `scaleX(${Math.min(1, w / cap())})`; $('hold').lastChild.textContent = `${kg(w)} / ${cap() / 10}kg`; $('pSum').textContent = fmt(v) + '골드'; $('bSell').disabled = !sel.size; sv.voy.sel = [...sel]; save(); show('bMore', sv.voy.bait > 0); show('pkW', sv.voy.bait > 0); $('pkW').textContent = `떡밥이 아직 ${sv.voy.bait}개 남았어요. 더 낚고 와도 되고, 지금 팔면 오늘 항해가 끝나요.`; $('bSell').textContent = armed ? '정말 팔고 마치기' : '어시장에 팔기';
}
$('sorts').onclick = (e) => { const s = e.target.dataset.s; if (!s) return; if (s === '0') sel.clear(); else sort = s; packUI(); };
$('pGrid').onclick = (e) => { armed = false; const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i, f = cargo(), w = f.filter((x) => sel.has(x.i)).reduce((a, x) => a + x.w, 0); if (sel.has(i)) sel.delete(i); else if (w + f[i].w > cap()) { $('pSum').textContent = '너무 무거워요!'; $('hold').firstChild.style.background = 'var(--coral)'; setTimeout(() => { $('hold').firstChild.style.background = ''; packUI(); }, 800); return; } else sel.add(i); const y = $('pack').scrollTop; packUI(); $('pack').scrollTop = y; };
$('bSell').onclick = () => { if (sv.voy.bait > 0 && !armed) { armed = true; packUI(); return; } armed = false; const f = cargo().filter((x) => sel.has(x.i)); show('pack', 0); settle(f); };
function settle(f) {
  const all = cargo(), v = f.reduce((a, x) => a + x.v, 0), b = M.best(all, cap()), net = v - sv.voy.fee, fees = sv.voy.fees || { [sv.voy.sea]: sv.voy.fee }, zs = Object.keys(fees).map(Number), rate = b.v ? Math.round(v / b.v * 100) : 100;
  sv.gold += v; for (const z of zs) { const st = sv.stat[z] || { n: 0, sum: 0 }; sv.stat[z] = { n: st.n + 1, sum: st.sum + f.reduce((a, x) => a + (E.SP[x.k].z === z ? x.v : 0), 0) - fees[z] }; } // 바다별 성적은 그 바다에서 낚아 판 값으로 for (const x of f) sv.sold[x.k] = (sv.sold[x.k] || 0) + x.w;
  const by = {}; for (const x of f) { const o = by[x.k] = by[x.k] || { n: 0, v: 0, w: 0 }; o.n++; o.v += x.v; o.w += x.w; }
  $('sBig').textContent = (net >= 0 ? '+' : '') + fmt(net) + '골드'; $('sList').innerHTML = Object.entries(by).sort((a, b) => b[1].v - a[1].v).map(([k, o]) => `<div><span>${o.n}</span><span>${E.SP[k].n} ${kg(o.w)} · 시세 ${sv.idx[k]}%</span><b>${fmt(o.v)}</b></div>`).join('') + zs.filter((z) => fees[z]).map((z) => `<div><span></span><span>${E.SPOTS[z].n} 출항료</span><b>-${fees[z]}</b></div>`).join('');
  let why = '낚은 물고기가 없어 빈 배로 돌아왔어요.'; if (all.length) {
    const inn = new Set(f.map((x) => x.i)), per = (x) => x.v / (x.w / 10), out = all.filter((x) => !inn.has(x.i)).sort((a, b) => per(b) - per(a))[0], low = f.slice().sort((a, b) => per(a) - per(b))[0];
    why = `<b>짐 싣기 솜씨 ${rate}점.</b> ` + (rate >= 98 ? '더 비싸게 실을 방법이 거의 없는 완벽한 선택이에요!' : `가장 잘 실었다면 ${fmt(b.v)}골드를 벌 수 있었어요.` + (out && low && per(out) > per(low) * 1.05 ? ` 두고 온 ${jo(E.SP[out.k].n, '은', '는')} 1kg에 ${per(out).toFixed(1)}골드인데, 실은 ${jo(E.SP[low.k].n, '은', '는')} 1kg에 ${per(low).toFixed(1)}골드였어요.` : ' 남은 무게를 끝까지 채우는 조합을 찾아보세요.')); }
  sv.log.push({ d: sv.day, z: zs[0], zs, rod: sv.rod, boat: sv.boat, n: all.length, lost: sv.voy.lost || 0, left: sv.voy.bait, w: f.reduce((a, x) => a + x.w, 0), net, rate, min: Math.round((Date.now() - (sv.voy.at || Date.now())) / 60000) }); $('sWhy').innerHTML = why; sv.voy = null; sv.done = true; save(); port(); show('sold', 1);
}

// ── 공인 도전
let rz = 0; // 고른 바다
function rankOpen() { rz = 0; $('rBest').textContent = sv.top ? `내 최고 기록: ${E.SPOTS[sv.top.z].n}에서 ${fmt(sv.top.pt)}점` : ''; rankSea(); show('rank', 1); }
function rankSea() {
  $('rSea').innerHTML = [1, 2, 3].map((z) => { const p = E.LIST && Object.keys(E.SP).filter((k) => E.SP[k].z === z).map(E.score); return `<button data-rz="${z}" aria-pressed="${z === rz}"><img alt="" src="${seaPic(z)}"><b>${E.SPOTS[z].n} <em class="md m${z}">${E.MODE[z].n}</em></b><span>한 마리 ${Math.min(...p)}~${Math.max(...p)}점</span></button>`; }).join('');
  $('rGo').disabled = !rz; $('rGo').textContent = rz ? `${E.SPOTS[rz].n}에서 도전` : '바다를 고르세요';
}
$('rSea').onclick = (e) => { const b = e.target.closest('[data-rz]'); if (b) { rz = +b.dataset.rz; rankSea(); } };
function rankStart() { if (!rz) return; show('rank', 0); show('rEnd', 0); ch = { z: rz, list: E.challenge(seed(), rz), i: 0, total: 0, log: [] }; set('idle'); }
function rankEnd() {
  const got = ch.log.filter((l) => l.ok), size = got.reduce((a, l) => a + l.q, 0), t = sv.top, best = !t || ch.total > t.pt || (ch.total === t.pt && size > t.size); if (best) sv.top = { pt: ch.total, size, z: ch.z }; save(); $('rH').textContent = best ? '새 최고 기록!' : '도전을 마쳤어요'; $('rBig').textContent = fmt(ch.total) + '점'; $('rSub').textContent = `${E.SPOTS[ch.z].n}에서 15번 가운데 ${got.length}마리를 낚았어요.`;
  $('rList').innerHTML = ch.log.map((l, i) => `<div><span>${i + 1}</span><span>${l.ok ? `${E.SP[l.k].n} ${cm(E.sizeOf(l.k, l.q))}` : '놓쳤어요'}</span><b>${l.ok ? fmt(l.pt) + '점' : '0점'}</b></div>`).join(''); port(); show('rEnd', 1);
}

// ── 그리기
const gauge = () => { const w = Math.min(760, W - 100); return { w, x: (W - w) / 2, y: 752 }; };
// 그림 부품. 원본은 2배 크기. bar3는 양 끝을 그대로 두고 가운데만 늘인다
const spr = (n, x, y, w, h) => { if (UI[n]) c.drawImage(UI[n], x, y, w, h); };
function bar3(n, sw, sh, cap, x, y, w) { const i = UI[n]; if (!i) return; c.drawImage(i, 0, 0, cap * 2, sh * 2, x, y, cap, sh); c.drawImage(i, cap * 2, 0, (sw - cap * 2) * 2, sh * 2, x + cap - .5, y, w - cap * 2 + 1, sh); c.drawImage(i, (sw - cap) * 2, 0, cap * 2, sh * 2, x + w - cap, y, cap, sh); }
const grad = (y, h, ...a) => { const g = c.createLinearGradient(0, y, 0, y + h); a.forEach((x, i) => g.addColorStop(i / (a.length - 1), x)); return g; };
const starAt = (x, y, R, col, line) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? R * .46 : R, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = R * .4; c.strokeStyle = line; c.stroke(); c.fillStyle = col; c.fill(); };
function track(x, y, w, h) { rr(x - 20, y, w + 40, h, h / 2, grad(y, h, '#071425', '#1b3a5e', '#10253f')); c.fillStyle = 'rgba(150,205,255,.2)'; for (let i = 1; i < 20; i++) c.fillRect(x + w * i / 20 - 1, y + (i % 5 ? h * .68 : h * .5), 2, h * (i % 5 ? .32 : .5)); } // 눈금
// 파란 칸(물결)과 노란 칸(별)
function zone(x, y, w, h, gold) {
  if (w < 1) return; c.save(); rr(x, y + 1, w, h - 2, Math.min(9, w / 2)); c.clip(); c.fillStyle = gold ? grad(y, h, '#fff6b0', '#ffcf3a', '#f08a12') : grad(y, h, '#a9ecff', '#36a7ee', '#1259ac'); c.fillRect(x, y, w, h);
  if (!gold) for (const [o, a] of [[0, .3], [17, .2]]) { c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i <= w + 8; i += 8) c.lineTo(x + i, y + h * .6 + o * .5 + Math.sin((x + i) / 15 + T / 260 + o) * 4); c.lineTo(x + w + 8, y + h); c.fillStyle = `rgba(190,240,255,${a})`; c.fill(); }
  else { const u = (T / 9) % (w + 160) - 60; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x + u, y); c.lineTo(x + u + 14, y); c.lineTo(x + u - 8, y + h); c.lineTo(x + u - 22, y + h); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.38)'; c.fillRect(x, y + 3, w, h * .2); c.restore();
  c.beginPath(); c.roundRect(x + 1, y + 2, Math.max(1, w - 2), h - 4, Math.min(8, w / 2)); c.lineWidth = 5; c.strokeStyle = gold ? '#7a3a06' : '#0a2c5c'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = gold ? '#fffbd0' : '#d8f6ff'; c.stroke(); if (gold && w > 26) starAt(x + w / 2, y + h / 2 + 1, Math.min(13, w * .32), '#fff', '#b35a08');
}
const rr = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } };
function text(s, x, y, size, col, line) { c.font = `${size}px Jua,"Noto Sans KR",sans-serif`; c.textAlign = 'center'; if (line) { c.lineJoin = 'round'; c.lineWidth = size * .2; c.strokeStyle = line; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function drawGauge() {
  const G = gauge(), s = fight, h = 50, k = G.w / E.G, sk = (t) => E.active(s, t), lf = E.left(s), full = s.end, ratio = lf / full, warn = lf < 500;
  // 거리: 물음표 물고기가 배 쪽으로 끌려온다
  const dy = G.y - 80, d = s.left10 / 10, dx = G.x + 8, dw = G.w - 16, gone = Math.max(0, Math.min(1, 1 - d / s.f.dist)); rr(dx, dy, dw, 22, 11, grad(dy, 22, '#071425', '#17365a')); c.save(); rr(dx, dy, dw, 22, 11); c.clip(); c.fillStyle = grad(dy, 22, '#b6f2ff', '#3fb5ea', '#1767ad'); c.fillRect(dx, dy, dw * gone, 22); c.restore(); bar3('rail', 200, 40, 40, dx - 16, dy - 9, dw + 32);
  spr('mark', Math.max(dx - 20, Math.min(dx + dw - 58, dx + dw * gone - 42)), dy - 17 + Math.sin(T / 120) * 2, 78, 52); text(Math.ceil(d) + 'cm 남음', W / 2, dy - 20, 27, '#fff', '#0c324d');
  // 게이지
  track(G.x, G.y, G.w, h); c.save(); rr(G.x - 20, G.y, G.w + 40, h, 25); c.clip();
  const b = E.blueNow(s), y = s.yel; if (b.w > 0) zone(G.x + b.x * k, G.y, b.w * k, h, false); zone(G.x + y.x * k, G.y, y.w0 * k, h, true);
  if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash * .5})`; c.fillRect(G.x - 20, G.y, G.w + 40, h); } const cl = sk('clam'); if (cl) for (const x of cl.x) { c.save(); c.translate(G.x + (x + 425) * k, G.y + h / 2); const q = 850 * k / 64; c.scale(q, Math.min(q, .84)); A.pa(c, 'M0,28 C-34,26 -36,-10 -22,-22 C-10,-32 10,-32 22,-22 C36,-10 34,26 0,28Z', '#f4b8a8', 3, '#a8574a'); A.pa(c, 'M0,26 V-28 M-4,26 L-20,-20 M4,26 L20,-20', null, 3, '#c9786a'); c.restore(); } c.restore();
  bar3('gauge', 400, 116, 120, G.x - 78, G.y - 33, G.w + 156);
  // 바늘
  const ph = s.ph, sp = sk('ice') ? 0 : s.f.sp * (sk('swirl') ? 1.8 : 1), fr = (performance.now() - s.t0) / 10 - s.tick, q = (ph + sp * Math.max(0, Math.min(1, fr))) % (2 * E.G), np = q <= E.G ? q : 2 * E.G - q, nx = G.x + np * k;
  c.globalAlpha = sk('ghost') ? .1 + .1 * Math.sin(T / 90) : 1; if (UI.needle) { c.save(); if (sk('swirl')) { c.translate(nx, G.y + h / 2); c.rotate(Math.sin(T / 60) * .1); c.translate(-nx, -G.y - h / 2); } spr('needle', nx - 25, G.y + h / 2 - 63, 50, 126); c.restore(); } else rr(nx - 4, G.y - 15, 8, h + 30, 4, '#fff'); c.globalAlpha = 1;
  const ic = sk('ice'); if (ic) { c.save(); c.translate(nx, G.y + h / 2); A.pa(c, 'M-34,-46 L20,-52 L42,-12 L34,42 L-22,50 L-42,8Z', 'rgba(170,232,255,.78)', 4, '#fff'); for (let i = 0; i < ic.tap; i++) A.pa(c, ['M-20,-40 L0,-6 L-14,20', 'M30,-20 L4,2 L16,36'][i] || '', null, 4, '#fff'); c.restore(); text(`${3 - ic.tap}번 더 눌러 깨요`, nx < G.x + 120 ? G.x + 120 : Math.min(nx, G.x + G.w - 120), G.y + h + 52, 25, '#fff', '#0c324d'); }
  const ink = sk('ink'); if (ink) { const e = Math.min(1, (s.tick - ink.at) / 25, (ink.end - s.tick) / 25); c.globalAlpha = .96 * Math.max(0, e); for (let i = 0; i < 3; i++) { const x = G.x + (ink.x[i] + 300) * k; A.el(c, x, G.y + h / 2, 78, 48, '#141126'); A.el(c, x - 58, G.y + 6, 24, 22, '#141126'); A.el(c, x + 62, G.y + h - 4, 28, 22, '#141126'); A.el(c, x + 20, G.y + h + 30, 9, 14, '#141126'); } c.globalAlpha = 1; }
  const nxs = s.sk.find((x) => (s.tick >= x.at - 60 && s.tick < x.at + 70)); if (nxs) { const p = s.tick < nxs.at ? 1 : 1.08; text(E.SKN[nxs.t] + '!', W / 2, 330 + Math.sin(T / 60) * 3, 48 * p, '#ffe27a', '#5b1f3c'); }
  // 남은 시간
  const small = W < 1200, cx = small ? W / 2 : G.x - 146, cy = small ? 236 : G.y - 4, R = small ? 50 : 60, q9 = R / 71; spr('timer', cx - 74 * q9, cy - 74 * q9, 148 * q9, 156 * q9);
  c.beginPath(); c.arc(cx, cy, 43.5 * q9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio); c.lineWidth = 11 * q9; c.lineCap = 'round'; c.strokeStyle = warn ? '#ff5a45' : ratio < .5 ? '#ffc93c' : '#4fe0c4'; c.stroke(); c.lineCap = 'butt'; const wb = (warn ? 1 + .1 * Math.sin(T / 70) : 1) * (small ? .9 : 1); text(String(Math.ceil(lf / 100)), cx, cy + 14 * wb, 38 * wb, warn ? '#ffb3a3' : '#fff', '#0a1a30');
}

function frame() {
  T = performance.now(); requestAnimationFrame(frame); c.setTransform(S, 0, 0, S, 0, 0);
  if (mode === 'port') { c.drawImage(scene(0), 0, 0, W, 900); return; }
  const n = T - t0, z = spot(), k = Math.min(1.12, Math.max(.62, W / 1150)), cx = W * .5 + (W > 900 ? 120 : 60) * k, sway = Math.sin(T / 900) * 5, cy = 610 - (W < 700 ? 30 : 0);
  c.drawImage(scene(z), 0, 0, W, 900); V.waves(c, W, z, T); if (shake > 0) { shake--; c.translate(Math.sin(T) * 5, 0); }
  tug *= .9; flash *= .86;
  if (mode === 'fight') { E.advance(fight, now10()); for (const e of fight.ev.splice(0)) if (e === 'vanish') float('파란 칸이 사라졌어요', W / 2, 610, '#ffb3a3'); }
  let ang = -2.35, bend = .06, lean = 0; if (mode === 'charge') { ang = -2.35 + pw(n) / 100 * 1.25; lean = -.5 * pw(n) / 100; } if (mode === 'fly') { const u = Math.min(1, n / 260); ang = -1.1 - 1.75 * u; lean = .5 * u; } if (mode === 'wait' || mode === 'bite') { ang = -2.62; bend = mode === 'bite' ? .42 : .07; } if (mode === 'fight') { bend = .5 + tug * .5 + Math.sin(T / 70) * .04; ang = -2.2 + tug * .35; lean = -.7 - tug * .7; } if (mode === 'land') ang = -1.7;
  const tx = Math.max(56, cx - 420 * k), ty = cy + 26, pr = fight ? 1 - fight.left10 / 10 / fight.f.dist : 0;
  bob.x = tx + pr * 150 * k; bob.y = ty; if (mode === 'wait') { const dip = [.4, .68, .2].slice(0, cur.fakes).some((f) => Math.abs(n - cur.wait * f) < 150); bob.y += dip ? 7 : Math.sin(T / 420) * 3; } if (mode === 'bite') bob.y += 15 + Math.sin(T / 40) * 6;
  if (mode === 'fight') { bob.x += Math.sin(T / 330) * 46 * (1 - pr * .5) + Math.sin(T / 97) * 5; bob.y += Math.sin(T / 260) * 9; const d = Math.cos(T / 330) > 0 ? 1 : -1; c.save(); c.translate(bob.x, bob.y + 34); c.scale(d * 1.15, .62); c.globalAlpha = .42; A.pa(c, `M86,0 C56,-40 -24,-38 -54,0 C-24,38 56,40 86,0Z M-46,0 L-94,${-28 + Math.sin(T / 70) * 9} Q-78,0 -94,${28 + Math.sin(T / 70) * 9}Z`, '#06203a'); c.restore(); c.globalAlpha = 1; if (Math.random() < .3) burst(bob.x, bob.y, 1); }
  c.save(); c.globalAlpha = .28; A.el(c, cx, cy + 26 * k, 235 * k, 26 * k, '#06203a'); c.globalAlpha = 1; c.translate(cx, cy + sway); c.rotate(Math.sin(T / 1100) * .012); c.scale(k, k); const tip = V.angler(c, z, { ang, bend, lean, rod: RODC[rod()], rk: rod(), joy, img: IMG[sv.nav], pose: POSE[mode] || 0, boat: sv.boat }); c.restore(); const rx = cx + tip.x * k, ry = cy + sway + tip.y * k;
  c.globalAlpha = .5; for (let i = -2; i <= 2; i++) A.el(c, cx + i * 92 * k + Math.sin(T / 600 + i) * 8, cy + 27 * k + Math.sin(T / 500 + i * 2) * 2, 52 * k, 5 * k, V.PAL[z].glint); c.globalAlpha = 1;
  if (['fly', 'wait', 'bite', 'fight'].includes(mode)) {
    let bx = bob.x, by = bob.y; if (mode === 'fly') { const u = Math.min(1, n / 650); bx = rx + (tx - rx) * u; by = ry + (ty - ry) * u - Math.sin(u * Math.PI) * 190; }
    const sag = mode === 'fight' ? 0 : mode === 'bite' ? 12 : 60; A.pa(c, `M${rx},${ry} Q${(rx + bx) / 2},${(ry + by) / 2 + sag} ${bx},${by - (mode === 'fight' ? 12 : mode === 'fly' ? 0 : 42)}`, null, 2.2, 'rgba(255,255,255,.85)');
    if (mode !== 'fly') { const u = (T / 1400) % 1; for (const a of [u, (u + .5) % 1]) { c.globalAlpha = (1 - a) * .6; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(bx, ty + 8, 14 + a * 46, 4 + a * 13, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; }
    if (mode !== 'fight') { // 찌: 물 위는 또렷하게, 물속은 흐리게
      const q = .64, wl = ty + 4; if (mode === 'fly') { c.save(); c.translate(bx, by); c.rotate(n / 180); spr('bob', -32 * q, -78 * q, 64 * q, 140 * q); c.restore(); }
      else { for (const under of [1, 0]) { c.save(); c.beginPath(); c.rect(bx - 60, under ? wl : wl - 200, 120, 200); c.clip(); c.globalAlpha = under ? .3 : 1; c.translate(bx, wl); c.rotate(Math.sin(T / 520) * .07); spr('bob', -32 * q, by - ty - 78 * q, 64 * q, 140 * q); c.restore(); } c.beginPath(); c.ellipse(bx, wl, 15, 4, 0, 0, 7); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); }
    }
  } else A.pa(c, `M${rx},${ry} q-6,40 -2,${80 * k}`, null, 2, 'rgba(255,255,255,.7)');
  if (mode === 'bite') { const s = Math.min(1, n / 90) * (1 + .1 * Math.sin(T / 45)); for (const [x, y, z2] of [[bob.x, ty - 128, 150], [cx + V.seat(sv.boat) * k, cy - 338 * k, 104 * k]]) { c.save(); c.translate(x, y); c.rotate(Math.sin(T / 60) * .08); spr('bang', -z2 * s / 2, -z2 * s / 2, z2 * s, z2 * s); c.restore(); } }
  drops = drops.filter((d) => d.y < 910 && d.r > .4); for (const d of drops) { d.x += d.vx; d.y += d.vy; d.vy += .55; d.r *= .972; A.el(c, d.x, d.y, d.r, d.r, 'rgba(235,250,255,.9)'); }
  if (mode === 'charge') {
    const p = pw(n), g = gauge(), w = Math.min(440, g.w), x = (W - w) / 2, y = g.y - 66, h = 50, full = p >= 90; track(x, y, w, h); c.save(); rr(x - 20, y, w + 40, h, 25); c.clip();
    const q = c.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#2fb7c9'); q.addColorStop(.55, '#6fe08a'); q.addColorStop(.88, '#ffd23a'); q.addColorStop(1, '#ff7a2e'); c.fillStyle = q; c.fillRect(x - 20, y, 20 + w * p / 100, h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 20, y + 4, 20 + w * p / 100, h * .22);
    c.fillStyle = full ? 'rgba(255,240,150,.75)' : 'rgba(255,210,70,.3)'; c.fillRect(x + w * .9, y, w * .1 + 20, h); c.fillStyle = '#fff2b0'; c.fillRect(x + w * .9 - 2, y, 4, h); c.restore(); bar3('gauge', 400, 116, 120, x - 78, y - 33, w + 156); starAt(x + w * .95, y - 28, full ? 20 : 14, '#ffd84a', '#5b2a08');
    const m = x + w * p / 100, z2 = full ? 74 : 62; spr('bait', m - z2 / 2, y + h / 2 - z2 / 2, z2, z2);
  }
  if (mode === 'fight') { drawGauge(); if (fight.over) endFight(); }
  fx = fx.filter((p) => T - p.t < 950); for (const p of fx) { const a = (T - p.t) / 950; c.globalAlpha = Math.min(1, 2.2 - a * 2.2); text(p.s, Math.min(W - 150, Math.max(150, p.x)), p.y - a * 46, p.big ? 42 : 31, p.col, '#0c324d'); c.globalAlpha = 1; }
  if (mode === 'fly' && n > 650) { burst(tx, ty, 14); bitAt = cur.wait; set('wait'); say('입질을 기다려요…'); }
  else if (mode === 'wait' && n > bitAt) { set('bite'); burst(bob.x, bob.y, 12); say('지금 눌러요!'); }
  else if (mode === 'bite' && n > E.MODE[z].react) { if (ch) { ch.log.push({ k: cur.secret.k, ok: false, pt: 0, q: 0 }); ch.i++; } lost('늦었어요. 떡밥만 먹고 달아났어요'); }
}

// ── 상점, 항해사, 도감
let tab = 'rod';
function shopUI() {
  const p = (n) => `+${n - 100}%`, G = `가진 골드 ${fmt(sv.gold)}.`;
  if (tab === 'rod') { $('shH').textContent = '낚싯대 상점'; $('shP').textContent = `${G} 평소 항해에서만 쓰고, 공인 도전에서는 모두 샛별 낚싯대를 써요.`; }
  if (tab === 'boat') { $('shH').textContent = '조선소'; $('shP').textContent = `${G} 배가 클수록 물고기를 많이 실어요.`; }
  if (tab === 'nav') { $('shH').textContent = '항해사 고르기'; $('shP').textContent = sv.voy ? '지금은 항해하는 중이라 바꿀 수 없어요. 판매를 마친 뒤에 골라 주세요.' : '내가 가진 편린만 항해사로 태울 수 있어요. 공인 도전에는 능력이 적용되지 않아요.'; }
  const btn = (k, own, on, price) => `<button class="${own ? 'sub' : 'go'}" data-r="${k}" ${on || (!own && sv.gold < price) || (tab === 'nav' && sv.voy) ? 'disabled' : ''}>${on ? '사용 중' : own ? '고르기' : fmt(price) + ' 골드'}</button>`;
  if (tab === 'rod') $('rods').innerHTML = Object.entries(E.RODS).map(([k, r]) => { const t = []; if (r.ms) t.push(`버티는 시간 +${r.ms / 1000}초`); if (r.pull > 100) t.push(`당기는 힘 ${p(r.pull)}`); if (r.blue > 100) t.push(`파란 칸 ${p(r.blue)}`); if (r.yel > 100) t.push(`노란 칸 ${p(r.yel)}`); if (r.luck) t.push(`희귀 확률 +${r.luck / 10}%p`); if (r.leg) t.push(`전설 확률 +${r.leg / 10}%p`); if (r.big) t.push('큰 물고기'); return `<div class="rod gp ${sv.rod === k ? 'on' : ''}"><img alt="" src="${U(GI + 'rod-' + k + '.webp')}"><div><h3>${r.n}</h3><p>${k === 'oak' ? '모두가 처음부터 가진 낚싯대예요.' : r.d}</p><div class="tags">${t.map((x) => `<span>${x}</span>`).join('') || '<span>기본 능력</span>'}</div></div>${btn(k, sv.own.includes(k), sv.rod === k, r.price)}</div>`; }).join('');
  if (tab === 'boat') $('rods').innerHTML = Object.entries(M.BOATS).map(([k, r]) => `<div class="rod gp bt ${sv.boat === k ? 'on' : ''}"><img alt="" src="${U(GI + 'boat-' + k + '.webp')}"><div><h3>${r.n}</h3><p>${r.d}</p><div class="tags"><span>적재 ${r.cap / 10}kg</span></div></div>${btn(k, sv.boats.includes(k), sv.boat === k, r.price)}</div>`).join('');
  if (tab === 'nav') $('rods').innerHTML = Object.entries(E.NAV).map(([k, r]) => `<div class="rod ${sv.nav === k ? 'on' : ''} ${hasNav(k) ? '' : 'lock'}"><img alt="" src="${navPic(k)}"><div><h3>${r.n}</h3><p>${r.d}</p></div>${hasNav(k) ? btn(k, true, sv.nav === k, 0) : '<span class="need">편린이 필요해요</span>'}</div>`).join('');
}
$('rods').onclick = (e) => { const k = e.target.dataset && e.target.dataset.r; if (!k) return;
  if (tab === 'nav') { if (hasNav(k) && !sv.voy) sv.nav = k; } else { const L = tab === 'rod' ? sv.own : sv.boats, D = tab === 'rod' ? E.RODS : M.BOATS; if (!L.includes(k)) { if (sv.gold < D[k].price) return; sv.gold -= D[k].price; L.push(k); } sv[tab] = k; } save(); shopUI(); port(); };
function colUI() {
  $('colT').textContent = `${TOTAL}종 가운데 ${found().length}종을 알아냈어요. 낚은 어종은 시세판에도 나타나요.`; $('one').textContent = '카드를 누르면 설명과 공인 도전 점수가 나와요.';
  $('cards').innerHTML = [1, 2, 3].map((z) => `<h3 class="zone">${E.SPOTS[z].n}</h3><div class="grid">` + KS.filter((k) => E.SP[k].z === z).map((k) => { const o = rec(k), s = E.SP[k]; return `<button class="fc ${o ? '' : 'no'} ${s.g}" data-k="${k}">${o && isBig(o.q) ? '<em>월척</em>' : ''}<img alt="" src="${thumb[k]}"><b>${o ? s.n : '???'}</b>${o ? `<strong>${cm(E.sizeOf(k, o.q))}</strong>${+o.n || 1}마리` : E.GRADE[s.g]}</button>`; }).join('') + '</div>').join('');
}
$('cards').onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, s = E.SP[k]; $('one').textContent = rec(k) ? `${s.n}: ${s.d}${s.from ? ` (${s.from})` : ''} 난이도 ${E.hard(k)}, 공인 도전 ${E.score(k)}점.` : `${E.GRADE[s.g]} 등급이에요. ${E.SPOTS[s.z].n} 어딘가에 살아요.`; };

// ── 입력
cv.addEventListener('pointerdown', (e) => { if (e.button) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} press(); });
cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', () => { if (mode === 'charge') set('idle'); }); cv.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('blur', () => { if (mode === 'charge') set('idle'); });
addEventListener('keydown', (e) => { if (e.code !== 'Space' || paused() || mode === 'port' || e.target.closest('button,summary')) return; e.preventDefault(); if (!e.repeat) press(); });
addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });
const free = (f) => (e) => { e.currentTarget.blur(); f(); };
$('bHome').onclick = free(goHome); $('bCol').onclick = free(() => { colUI(); show('col', 1); }); $('bHelp').onclick = free(() => show('help', 1));
for (const [b, t] of [['bNav', 'nav'], ['bBoat', 'boat'], ['bRod', 'rod']]) $(b).onclick = free(() => { tab = t; shopUI(); show('shop', 1); });
$('bRank').onclick = free(() => { rankOpen(); }); $('rGo').onclick = free(rankStart); $('rAgain').onclick = free(() => { show('rEnd', 0); rankOpen(); });
for (const b of document.querySelectorAll('[data-x]')) b.onclick = free(() => { show(b.dataset.x, 0); sv.seen = 1; save(); });
const tool = (i, f, m) => { $(i).onclick = () => { const r = f(); save(); $('tMsg').textContent = r || m; if (mode === 'port') port(); }; };
tool('tGold', () => { sv.gold += 5000; }, '골드 5,000을 받았어요.'); tool('tReset', () => { sv = fresh(); tabZ = 0; fragUI(); logUI(); }, '처음 상태로 되돌렸어요.');
for (const b of document.querySelectorAll('[data-frag]')) b.onclick = () => { const k = b.dataset.frag, on = sv.frag.includes(k); sv.frag = on ? sv.frag.filter((x) => x !== k) : sv.frag.concat(k); if (!hasNav(sv.nav)) sv.nav = 'crew'; save(); fragUI(); $('tMsg').textContent = `${E.NAV[k].n} 편린을 ${on ? '뺐어요' : '가졌어요'}.`; if (mode === 'port') port(); };
function fragUI() { for (const b of document.querySelectorAll('[data-frag]')) { const on = sv.frag.includes(b.dataset.frag); b.setAttribute('aria-pressed', on); b.textContent = `${E.NAV[b.dataset.frag].n} 편린 ${on ? '있음' : '없음'}`; } } fragUI();
// 도움말 제목을 다섯 번 누르면 선생님용 도구가 열린다 (학생에게는 보이지 않는다)
let taps = 0; $('hT').onclick = () => { if (++taps >= 5) { show('tools', 1); $('tools').open = true; logUI(); } };
function logUI() { const L = sv.log; $('tLog').innerHTML = L.length ? '<tr><th>날</th><th>바다</th><th>장비</th><th>낚음/놓침</th><th>남긴 떡밥</th><th>적재</th><th>번 골드</th><th>싣기 솜씨</th><th>걸린 시간</th></tr>' + L.slice(-12).map((o) => `<tr><td>${o.d}</td><td>${(o.zs || [o.z]).map((z) => E.SPOTS[z].n.slice(0, 2)).join(', ')}</td><td>${o.rod ? E.RODS[o.rod].n.split(' ')[0] + ', ' + M.BOATS[o.boat].n : ''}</td><td>${o.n}/${o.lost}</td><td>${o.left}</td><td>${kg(o.w)}</td><td>${fmt(o.net)}</td><td>${o.rate}점</td><td>${o.min}분</td></tr>`).join('') : '<tr><td>아직 마친 항해가 없어요.</td></tr>'; $('tSum').textContent = L.length ? `평균 ${Math.round(L.reduce((a, o) => a + o.net, 0) / L.length)}골드, 어종 ${found().length}종, 공인 도전 최고 ${fmt(sv.top ? sv.top.pt : 0)}점` : ''; }
tool('tBook', () => { M.KEYS.forEach((k, i) => { if (i % 2 && !rec(k)) sv.col[k] = { q: 400, n: 1 }; }); }, '도감을 절반 채웠어요.');
tool('tFill', () => { if (sv.done) return '오늘 항해를 이미 마쳤어요. 다음 날 아침을 누른 뒤 다시 해 주세요.'; if (!sv.voy) enter(2); while (sv.voy.bait > 0) { sv.voy.bait--; const x = E.cast(seed(), { spot: sv.voy.sea, rod: sv.rod, nav: sv.nav, power: 80 }).secret; if (x.g === 'L' || Math.random() > { a: .97, b: .88, c: .75, r: .45 }[x.g]) continue; sv.voy.fish.push({ k: x.k, q: x.q }); const o = rec(x.k); sv.col[x.k] = { q: Math.max(o ? o.q : 0, x.q), n: (o ? o.n : 0) + 1 }; } return '어창을 채웠어요. 항구에서 짐 싣고 판매하기를 눌러 보세요.'; });
self.__f = { reveal, get mode() { return mode; }, get fight() { return fight; }, get ch() { return ch; }, get sv() { return sv; }, cargo, best: M.best, cap };
port(); show('help', !sv.seen); frame();
}
