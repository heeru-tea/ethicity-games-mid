/*
 * 운행 화면의 살아 있는 마을(2026-12-27) — 재생 위치(ui-run)를 받아 사람·빛·창을 움직이고, ‘동행 카메라’와 ‘밤의 마을’을 보여 준다.
 *  · 동행 카메라(#ride-view): 넓은 화면은 오른쪽 빈 칸에 작은 화면, ‘크게 보기’는 지도 전체. 좁은 화면은 지도 위 단추로 바로 크게.
 *    사람은 ‘자동’(지금 이야기가 있는 주요 인물) 또는 얼굴·위쪽 인물 칩으로 고른다. 크게 보는 동안 버스를 타고 있으면 재생만 천천히(결과는 같다).
 *  · 지도 얼굴: 3D에서는 그 사람이 실제로 있는 곳(정류장·버스·목적지)을 따라다닌다.
 *  · 밤의 마을: 23:00에 켜진 창(도착한 이동)과 꺼진 창(못 간 이동)을 4초쯤 보여 주고 결과로. 누르면 바로 넘어간다.
 * 계산은 js/crowd.js(엔진 기록 읽기)뿐이고 점수·재정·결과를 바꾸지 않는다.
 */
(function (root) {
  'use strict';
  var PB = root.PB, C = PB.Crowd, st = null, want = 'auto', full = false, hudPick = null, KEY = 'ethicity.publicness.ride';
  var $ = function (s) { return document.querySelector(s); };
  function app() { return PB.App; }
  function el(t, a, x) { return app().el(t, a, x); }
  function world() { var A = app(), v = A && A.view; return v && v.kind === '3d' && v.world ? v.world : null; }
  function canRide() { var w = world(); return !!w && w.tier() !== 'low'; }
  function hidden() { try { return root.localStorage.getItem(KEY) === '0'; } catch (e) { return false; } }
  function remember(v) { try { root.localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* 이번 창에서만 */ } }
  function icon(path) { var b = document.createElement('span'); b.className = 'ride-ico'; b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>'; return b; }
  var ICO = { big: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>', small: '<path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>' };

  // ui-run drawBuses가 매 틱 부른다. t = 재생 위치(엔진 분)
  function tick(App, R, t) {
    var w = world(); if (!w) { if (st) stop(); return; }
    var s = App.s, cfg = s.config;
    if (!st || st.R !== R) { st = { R: R, res: null, minute: -1, pick: null, pickAt: 0 }; hudPick = PB.Hud ? PB.Hud.selected() : null; want = hudPick || 'auto'; }
    if (st.res !== R.res) { st.res = R.res; st.crowd = C.build(R.res, cfg.bus.window); st.minute = -1; }
    st.t = t; w.setHour(PB.Daylight.hour(cfg, t)); w.setCrowd(st.crowd, t, cfg.service ? cfg.service.maxWait : 27);
    var m = Math.floor(t); if (m !== st.minute) { st.minute = m; w.setWindows(C.lights(R.res, m)); }
    moveFaces(App, w, t);
    var now = root.performance.now(), sel = PB.Hud ? PB.Hud.selected() : null; if (sel !== hudPick) { hudPick = sel; choose(sel || 'auto'); }
    if (want !== 'auto') st.pick = want; else if (now - st.pickAt > 600 || !st.pick) { st.pickAt = now; st.pick = C.pick(st.crowd, t, st.pick) || st.pick || firstOne(s); }
    // 마을 소리: 아침 새·밤 풀벌레를 드문드문(효과음 스위치를 따름)
    if (!root.__pbFast && now > (st.soundAt || 0) && !R.paused) { var hr = PB.Daylight.hour(cfg, t), k = hr < 9.5 ? 'bird' : hr > 19.6 ? 'cricket' : null; st.soundAt = now + 1800 + Math.random() * 2600; if (k) App.sfx(k); }
    show(App, w, t);
  }
  function firstOne(s) { var r = PB.Demand.residents(s.config, s.phase)[0]; return r ? r.id : null; }

  /* 지도 얼굴: 지금 있는 곳 위로. 밖에 없으면 있는 건물 옆(나서기 전 = 출발 동네, 마친 뒤 = 마지막 목적지) */
  function moveFaces(App, w, t) {
    if (!movesFaces()) return; var homes = {};
    PB.Demand.residents(App.s.config, App.s.phase).forEach(function (rd) {
      var f = document.getElementById('resident-map-' + rd.id); if (!f) return; var p = w.at(rd.id), W = f.offsetWidth || 40, x, y, inside = !p;
      if (p) { x = p.left - W / 2; y = p.top - W; }
      else { var r = C.resident(st.crowd, rd.id, t), id = r.actor ? (r.next ? r.actor.o : r.actor.d) : rd.o, k = homes[id] = (homes[id] || 0) + 1, q = w.door(id); x = q.left - W / 2 + (k - 1) * W * 0.62; y = q.top - W * 0.9; }
      f.classList.toggle('is-inside', inside); f.style.left = Math.round(x) + 'px'; f.style.top = Math.round(y) + 'px';
    });
  }
  function movesFaces() { return !!st && !!world() && document.body.dataset.screen === 'run' && canRide(); }

  /* ── 동행 화면 ── */
  function where(App) { return App.layoutKind() === 'rail' && !document.body.classList.contains('minimal-text') ? 'side' : 'map'; }
  function box(App) {
    var b = $('#ride-view'); if (b) return b;
    b = el('section', { id: 'ride-view', 'class': 'ride-view', 'aria-label': '동행 카메라' });
    var frame = el('div', { 'class': 'ride-frame' }), cv = el('canvas', { id: 'ride-canvas', 'class': 'ride-canvas', role: 'img', 'aria-label': '주요 인물을 따라가는 마을 화면' }); frame.appendChild(cv);
    frame.addEventListener('click', function (e) { if (!e.target.closest('button')) setFull(!full); });
    var bar = el('div', { 'class': 'ride-tools' }), big = el('button', { type: 'button', id: 'ride-full', 'class': 'ride-btn', onclick: function () { setFull(!full); } }), off = el('button', { type: 'button', id: 'ride-hide', 'class': 'ride-btn', 'aria-label': '동행 화면 접기', title: '동행 화면 접기', onclick: function () { remember(false); setFull(false); layout(App); } }); off.appendChild(icon(ICO.x));
    bar.appendChild(big); bar.appendChild(off); frame.appendChild(bar);
    var cap = el('p', { id: 'ride-caption', 'class': 'ride-caption' }); cap.appendChild(el('b')); cap.appendChild(el('span')); frame.appendChild(cap); b.appendChild(frame);
    b.appendChild(el('div', { id: 'ride-people', 'class': 'ride-people', role: 'group', 'aria-label': '누구와 함께 갈까요?' }));
    return b;
  }
  function openButton(App) {
    var o = $('#ride-open'); if (o) return o; o = el('button', { type: 'button', id: 'ride-open', 'class': 'ride-open', onclick: function () { remember(true); if (where(App) === 'map') setFull(true); layout(App); again(); } }); o.appendChild(icon(ICO.eye)); o.appendChild(el('span', null, '함께 타기')); return o;
  }
  // 자리 잡기: 넓은 화면 = 오른쪽 칸(#screen-game 격자), 크게 = 지도 안(#stage)
  function layout(App) {
    var stage = $('#stage'), side = where(App) === 'side', b = box(App), o = openButton(App), on = canRide(), shut = hidden() || (!side && !full);
    if (full) { if (b.parentNode !== stage) stage.appendChild(b); } else if (side) { var game = $('#screen-game'); if (b.parentNode !== game) game.appendChild(b); } else if (b.parentNode) b.remove();
    b.hidden = !on || (shut && !full); if (o.parentNode !== stage) stage.appendChild(o); o.hidden = !on || (!shut || full);
    b.classList.toggle('is-full', full); stage.classList.toggle('ride-on', full && on); document.body.classList.toggle('ride-full', full && on);
    var big = $('#ride-full'); if (big && big.dataset.full !== String(full)) { big.dataset.full = String(full); big.textContent = ''; big.appendChild(icon(full ? ICO.small : ICO.big)); big.setAttribute('aria-label', full ? '지도로 돌아가기' : '크게 보기'); big.title = full ? '지도로 돌아가기(Esc)' : '크게 보기'; big.appendChild(el('span', null, full ? '지도로' : '크게')); }
    var key = App.s.phase + ':' + App.s.seed, row = $('#ride-people') || b.querySelector('#ride-people');
    if (row.dataset.key !== key) { row.dataset.key = key; row.textContent = ''; row.appendChild(chip('auto', '자동')); PB.Demand.residents(App.s.config, App.s.phase).forEach(function (rd) { row.appendChild(chip(rd.id, rd.name)); }); }
    st.layoutKey = side + '|' + full + '|' + on + '|' + hidden();
  }
  function chip(id, name) {
    var b = el('button', { type: 'button', 'class': 'ride-chip' + (id === 'auto' ? ' is-auto' : ''), 'data-id': id, 'aria-label': id === 'auto' ? '자동으로 고르기' : name + '와 함께 가기', title: name, onclick: function () { choose(id); again(); } });
    if (id === 'auto') b.textContent = name; else b.appendChild(el('img', { src: 'assets/art/portrait-' + id + '-calm.webp', alt: '' })); return b;
  }
  function choose(id) { want = id; if (st) { st.pick = id === 'auto' ? null : id; st.pickAt = 0; } }
  /* 멈춰 있는 동안(일시정지·11:00 멈춤)은 재생 틱이 없다 → 사람을 바꾸거나 크게·작게 하면 그 자리에서 한 번 다시 그린다 */
  function again() { if (st && st.t != null && st.res && document.body.dataset.screen === 'run' && !$('#night-finale')) tick(app(), st.R, st.t); }
  root.setInterval(function () { if (st && PB.Hud && PB.Hud.selected() !== hudPick) again(); }, 250);
  function setFull(v) { v = !!v && canRide(); if (full === v) return; full = v; if (st) { layout(app()); if (app().net) app().net.redraw(); again(); } var f = $('#ride-full'); if (f && f.offsetParent) f.focus({ preventScroll: true }); }

  // 지금 이 사람의 한 줄
  function line(App, id, t) {
    var N = PB.Narrative, r = C.resident(st.crowd, id, t), a = r.actor, g = r.seg, rd = App.s.config.residents.filter(function (x) { return x.id === id; })[0], name = App.nodeName;
    if (!a) return { name: rd.name, text: '오늘은 나서지 않아요' };
    var text;
    if (g && g.kind === 'ride') text = N.josa(name(a.d), '으로') + ' 가는 버스 안';
    else if (g && g.kind === 'wait') text = name(g.node) + '에서 기다린 지 ' + App.duration(Math.max(1, Math.floor(t - g.t0)));
    else if (g && g.kind === 'stuck') text = N.josa(name(a.d), '으로') + ' 가는 버스가 없어 떠나지 못해요';
    else if (g && g.kind === 'out') text = '정류장으로 걸어가요';
    else if (g && g.kind === 'in') text = name(a.d) + '에 도착했어요';
    else if (r.next) text = App.clock(a.t) + '에 ' + N.josa(name(a.d), '으로') + ' 나설 예정';
    else text = a.leg === 'return' ? '오늘 이동을 마쳤어요' : name(a.d) + '에서 볼일을 보고 있어요';
    return { name: rd.name, text: text, seg: g && g.kind, long: !!(g && (g.kind === 'stuck' || (g.kind === 'wait' && C.mood(g, t, App.s.config.service.maxWait) >= 0.7))) };
  }
  function show(App, w, t) {
    var key = (where(App) === 'side') + '|' + full + '|' + canRide() + '|' + hidden(); if (st.layoutKey !== key || !$('#ride-open')) layout(App);
    var b = $('#ride-view') || box(App); if (!canRide() || b.hidden || !st.pick || !b.isConnected) { w.setRide(null); return; }
    var cv = $('#ride-canvas'); cv.hidden = full;
    if (!full) { var r = cv.getBoundingClientRect(), pr = Math.min(root.devicePixelRatio || 1, 2), cw = Math.round(r.width * pr), ch = Math.round(r.height * pr); if (cw && (cv.width !== cw || cv.height !== ch)) { cv.width = cw; cv.height = ch; } }
    w.setRide({ id: st.pick, canvas: full ? null : cv });
    var l = line(App, st.pick, t), cap = $('#ride-caption'), B = cap.firstChild, S = cap.lastChild; if (B.textContent !== l.name) B.textContent = l.name; if (S.textContent !== l.text) S.textContent = l.text; cap.classList.toggle('is-long', !!l.long); st.line = l;
    document.querySelectorAll('.ride-chip').forEach(function (c) { var id = c.dataset.id; c.setAttribute('aria-pressed', String(id === want)); c.classList.toggle('is-now', id === st.pick); });
  }
  // 크게 보는 동안: 버스를 타거나 걷는 순간은 천천히, 기다리는 시간은 원래 빠르기(재생 속도만)
  function pace() { if (!full || !st || !st.line || !canRide()) return 1; return st.line.seg === 'ride' ? 0.42 : st.line.seg === 'out' || st.line.seg === 'in' ? 0.5 : 1; }

  /* ── 밤의 마을 ── 하루가 끝난 순간. 돌려주는 값 = 결과로 넘어가기 전 머무는 시간(ms) */
  function finale(App, R, go) {
    var w = world(), stage = $('#stage'); if (!w || root.__pbFast || w.tier() === 'low') return false;
    setFull(false); w.setHour(23); w.setWindows(C.lights(R.res, App.s.config.bus.window));
    var sum = C.lightSum(C.lights(R.res, App.s.config.bus.window)), done = false, d = el('div', { id: 'night-finale', 'class': 'night-finale', role: 'status' });
    d.appendChild(el('p', { 'class': 'night-clock' }, App.clock(App.s.config.bus.window)));
    var big = el('p', { 'class': 'night-count' }); big.appendChild(el('b', null, '켜진 창 ' + sum.lit)); big.appendChild(el('span', null, '꺼진 창 ' + sum.off)); d.appendChild(big);
    d.appendChild(el('p', { 'class': 'night-note' }, sum.off ? '창 하나가 이동 하나예요. 꺼진 창이 가장 많은 곳은 ' + App.nodeName(sum.dark.node) + ', ' + sum.dark.n + '개예요.' : '창 하나가 이동 하나예요. 오늘은 모든 창에 불이 켜졌어요.'));
    d.appendChild(el('p', { 'class': 'night-skip' }, '누르면 결과로 가요'));
    stage.appendChild(d); stage.classList.add('is-night'); if (App.sfx) try { App.sfx('night'); } catch (e) { /* 소리 없음 */ }
    function end() { if (done) return; done = true; root.clearTimeout(timer); document.removeEventListener('keydown', key, true); d.remove(); stage.classList.remove('is-night'); go(); }
    function key(e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); end(); } }
    var timer = root.setTimeout(end, App.reducedMotion() ? 3000 : 5200); d.addEventListener('click', end); document.addEventListener('keydown', key, true); return true;
  }

  // 운행이 끝났거나 화면이 바뀜: 낮 빛으로 되돌리고 사람을 치운다
  function stop() {
    full = false; var w = world(); st = null; ['#ride-view', '#ride-open', '#night-finale'].forEach(function (q) { var n = $(q); if (n) n.remove(); });
    var stage = $('#stage'); if (stage) stage.classList.remove('ride-on', 'is-night'); document.body.classList.remove('ride-full');
    if (w) { w.setRide(null); w.setCrowd(null, 0); w.setWindows(null); w.setHour(null); }
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && full && !document.querySelector('dialog[open]')) { e.stopPropagation(); setFull(false); } }, true);

  PB.Ride = { tick: tick, stop: stop, pace: pace, finale: finale, setFull: setFull, choose: function (id) { choose(id); again(); }, movesFaces: movesFaces, state: function () { return { full: full, want: want, pick: st && st.pick, line: st && st.line, t: st && st.t }; } };
})(window);
