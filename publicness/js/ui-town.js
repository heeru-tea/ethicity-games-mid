/*
 * 계획 화면의 마을 사람들(2026-12-27) — 노선을 그리는 동안 ‘누가 갈 수 있게 됐는지’를 바로 보여 준다. 보여 주기만(계산은 엔진의 예상 운행을 읽음).
 *  · 3D 지도: 오늘 길을 나설 사람들이 동네 건물 앞에 모여 있다. 노선이 이어지면 제 옷 색으로 폴짝, 안 이어지면 회색.
 *  · 오른쪽 칸 카드(#town-card, 넓은 화면): 노선이 이어진 사람 n/m + 못 가는 사람이 많은 동네(누르면 희망선)
 *  · 희망선(#desire-lines): 정류장에 마우스를 올리면 그 동네 사람들이 가고 싶은 곳. 이어진 곳 = 실선, 아직 = 빨강 점선
 *  · AI의 눈: AI 제안을 열면 탑승 기록이 있는 사람만 보이는 마을로 바꿔 볼 수 있다(기록 기준은 js/ride-log.js, AI 제안과 같은 자료)
 * 기준: ‘이어짐’ = 버스가 다니는 노선으로 환승 한 번까지(Sim의 노선 없음·환승 두 번 판정). 시간 안에 도착하는지는 출발해 봐야 안다.
 */
(function (root) {
  'use strict';
  var PB = root.PB, SVG = 'http://www.w3.org/2000/svg', data = null, eye = false, hover = null, pinned = null, hoverT = null, dataKey = '';
  var $ = function (s) { return document.querySelector(s); };
  function app() { return PB.App; }
  function el(t, a, x) { return app().el(t, a, x); }
  function world() { var A = app(), v = A && A.view; return v && v.kind === '3d' && v.world ? v.world : null; }

  // App.syncStage 끝에서 부른다
  function sync(App, opts) {
    var s = App.s, w = world(), on = s && s.stage === 'plan' && document.body.dataset.screen === 'plan';
    if (!on) { data = null; dataKey = ''; eye = false; pinned = hover = null; lines(null); eyes(false); var c = $('#town-card'); if (c) c.remove(); if (w && !(s && s.stage === 'run' && document.body.dataset.screen === 'run')) w.setPlan(null); return; }
    var key = s.phase + '|' + s.seed + '|' + JSON.stringify(s.draft) + '|' + (s.elderPolicy && s.elderPolicy.choice || '') + '|' + (opts && opts.preview ? JSON.stringify(opts.preview) : '');
    if (key !== dataKey) {
      dataKey = key; var run;
      try { run = opts && opts.preview ? PB.Session.expectedRun(PB.Session.previewRec(s, { plan: opts.preview })) : PB.UI.Econ.plan(s).run; } catch (e) { run = null; }
      if (!run) return;
      var ps = run.result.passengers.filter(function (p) { return p.leg !== 'return' && !p.returnOf; }), byNode = {}, ok = 0;
      var had = data && data.key === s.phase + ':' + s.seed ? data.ok : null;
      data = { key: s.phase + ':' + s.seed, list: ps.map(function (p) { var good = !PB.Sim.noRoute(p), z = byNode[p.o] = byNode[p.o] || { total: 0, ok: 0 }; z.total++; if (good) { z.ok++; ok++; } return { id: p.id, o: p.o, d: p.d, resident: p.residentId || null, elder: !!p.elder, ok: good }; }), ok: ok, total: ps.length, byNode: byNode };
      if (had != null && ok > had && !(opts && opts.preview)) App.sfx('link'); // 새로 이어진 사람이 생김
    }
    if (w && data) w.setPlan(data.list);
    if (!document.body.classList.contains('ai-open')) eye = false;
    card(App); eyes(eye); lines(pinned || hover);
  }

  /* ── 카드 ── */
  function card(App) {
    var c = $('#town-card'), game = $('#screen-game');
    if (!data || !game) return;
    if (!c) { c = el('section', { id: 'town-card', 'class': 'town-card', 'aria-labelledby': 'town-h' }); game.appendChild(c); }
    var bad = Object.keys(data.byNode).map(function (z) { return { id: z, n: data.byNode[z].total - data.byNode[z].ok, total: data.byNode[z].total }; }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n || (a.id < b.id ? -1 : 1); }).slice(0, 3);
    var sig = data.ok + '/' + data.total + JSON.stringify(bad) + pinned; if (c.dataset.sig === sig) return; var before = Number(c.dataset.ok || 0); c.dataset.sig = sig; c.dataset.ok = data.ok; c.textContent = '';
    c.appendChild(el('h2', { id: 'town-h' }, '노선이 이어진 사람')); var n = el('p', { 'class': 'town-count', role: 'status' }); n.appendChild(el('b', null, String(data.ok))); n.appendChild(document.createTextNode(' / ' + data.total + '명')); c.appendChild(n);
    var bar = el('div', { 'class': 'town-bar', 'aria-hidden': 'true' }), fill = el('i'); fill.style.width = (before / data.total * 100) + '%'; bar.appendChild(fill); c.appendChild(bar); var share = data.ok / data.total * 100; root.requestAnimationFrame(function () { fill.style.width = share + '%'; });
    if (!bad.length) { c.appendChild(el('p', { 'class': 'note' }, '오늘 나설 사람이 모두 이어졌어요. 버스가 제때 오는지는 출발해 봐야 알아요.')); return; }
    c.appendChild(el('p', { 'class': 'town-sub' }, '아직 못 가는 사람이 많은 곳')); var row = el('div', { 'class': 'town-rows' });
    bad.forEach(function (x) { var b = el('button', { type: 'button', 'class': 'town-row', 'data-node': x.id, 'aria-pressed': String(pinned === x.id), title: '눌러서 가고 싶은 곳 보기', onclick: function () { pinned = pinned === x.id ? null : x.id; c.dataset.sig = ''; card(App); lines(pinned); var again = $('.town-row[data-node="' + x.id + '"]'); if (again) again.focus({ preventScroll: true }); } }); b.appendChild(el('span', null, App.nodeName(x.id))); b.appendChild(el('b', null, x.n + '명')); row.appendChild(b); });
    c.appendChild(row);
    while (row.children.length > 1 && c.scrollHeight > c.clientHeight + 1) row.lastChild.remove(); // 자리가 모자라면 많이 못 가는 곳부터 보이는 만큼만
  }

  /* ── 희망선 ── */
  function wants(node) { var n = {}, ok = {}; data.list.forEach(function (q) { if (q.o !== node) return; n[q.d] = (n[q.d] || 0) + 1; ok[q.d] = q.ok; }); return Object.keys(n).map(function (d) { return { to: d, n: n[d], ok: ok[d] }; }).sort(function (a, b) { return b.n - a.n; }); }
  function svg(t, a, p) { var e = document.createElementNS(SVG, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function lines(node) {
    var o = $('#desire-lines'), App = app(), stage = $('#stage'); if (!node || !data || !App.view || !App.view.project) { if (o) o.remove(); return; }
    if (!o) { o = svg('svg', { id: 'desire-lines', 'aria-hidden': 'true' }); stage.appendChild(o); } o.textContent = ''; o.dataset.node = node;
    var a = App.nodeXY(node), A = App.view.project(a.x, a.y), list = wants(node), max = list.length ? list[0].n : 1, r = stage.getBoundingClientRect();
    list.forEach(function (w) {
      var b = App.nodeXY(w.to), B = App.view.project(b.x, b.y), dx = B.left - A.left, dy = B.top - A.top, len = Math.hypot(dx, dy) || 1, lift = Math.min(70, len * 0.2), mx = (A.left + B.left) / 2 - dy / len * lift * (dx >= 0 ? -1 : 1), my = (A.top + B.top) / 2 - Math.abs(dx) / len * lift - 6;
      var d = 'M' + A.left + ' ' + A.top + 'Q' + mx + ' ' + my + ' ' + B.left + ' ' + B.top, wd = 2.5 + w.n / max * 6; svg('path', { d: d, 'class': 'desire-halo', 'stroke-width': wd + 4 }, o); svg('path', { d: d, 'class': 'desire ' + (w.ok ? 'is-ok' : 'is-cut'), 'stroke-width': wd }, o);
      var tx = A.left * 0.16 + mx * 0.48 + B.left * 0.36, ty = A.top * 0.16 + my * 0.48 + B.top * 0.36, t = w.n + '명', g = svg('g', { 'class': 'desire-tag ' + (w.ok ? 'is-ok' : 'is-cut'), transform: 'translate(' + Math.max(24, Math.min(r.width - 24, tx)) + ' ' + Math.max(16, Math.min(r.height - 16, ty)) + ')' }, o); svg('rect', { x: -21, y: -13, width: 42, height: 26, rx: 13 }, g); svg('text', { y: 5, 'text-anchor': 'middle' }, g).textContent = t;
    });
  }
  function near(e) {
    var App = app(), st = $('#stage'); if (!App.s || !App.view || !App.view.project) return null; var r = st.getBoundingClientRect(), best = null, bd = 24;
    PB.Session.graph(App.s).nodes.forEach(function (id) { var n = App.nodeXY(id), p = App.view.project(n.x, n.y), d = Math.hypot(e.clientX - r.left - p.left, e.clientY - r.top - p.top); if (d < bd) { bd = d; best = id; } }); return best;
  }
  document.addEventListener('pointermove', function (e) {
    if (!data || e.pointerType !== 'mouse') return; var busy = e.buttons || document.body.classList.contains('bus-dragging'), id = !busy && e.target.closest && e.target.closest('#stage') && !document.querySelector('dialog[open]') ? near(e) : null;
    if (id === hover) return; hover = id; root.clearTimeout(hoverT); if (!id) { lines(pinned); return; } hoverT = root.setTimeout(function () { if (hover === id) lines(id); }, 260);
  });
  document.addEventListener('pointerdown', function (e) { hover = null; root.clearTimeout(hoverT); if (e.target.closest && e.target.closest('#stage')) { if (pinned) { pinned = null; var c = $('#town-card'); if (c && data) { c.dataset.sig = ''; card(app()); } } lines(null); } }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pinned) { pinned = null; lines(null); var c = $('#town-card'); if (c && data) { c.dataset.sig = ''; card(app()); } } });

  /* ── AI의 눈 ── */
  function seen(App) {
    var s = App.s, v = PB.Session.aiView(s), base = PB.Session.rideRequests(s, s.phase, null).ride.filter(function (q) { return q.kind === 'base'; }), ids = {}, vis = PB.RideLog.visible(base, v.ratios); vis.forEach(function (q) { ids[q.id] = true; });
    var gone = {}; base.forEach(function (q) { if (q.leg !== 'return' && !ids[q.id]) gone[q.o] = (gone[q.o] || 0) + 1; }); var most = Object.keys(gone).sort(function (a, b) { return gone[b] - gone[a] || (a < b ? -1 : 1); })[0];
    return { ids: ids, seen: vis.length, hidden: Object.keys(gone).reduce(function (a, k) { return a + gone[k]; }, 0), most: most || null, mostN: most ? gone[most] : 0 };
  }
  function eyes(on) {
    var App = app(), w = world(), stage = $('#stage'), tag = $('#ai-eyes'), b = $('#btn-ai-eyes'); on = !!(on && w && data); stage.classList.toggle('ai-eyes-on', on); if (w) w.setAi(on ? seen(App).ids : null);
    if (b) { b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '실제 마을 보기' : 'AI의 눈으로 보기'; }
    if (!on) { if (tag) tag.remove(); return; }
    var v = seen(App); if (!b) return; if (!tag) { tag = el('p', { id: 'ai-eyes', 'class': 'ai-eyes', role: 'status' }); b.insertAdjacentElement('afterend', tag); }
    tag.textContent = ''; tag.appendChild(document.createTextNode(v.hidden ? '탑승 기록이 있는 ' + v.seen + '명만 보여요. 기록이 없는 ' + v.hidden + '명은 AI에게 보이지 않아요(가장 많은 곳 ' + App.nodeName(v.most) + ' ' + v.mostN + '명).' : '이번에는 ' + v.seen + '명 모두 탑승 기록에 있어요.'));
  }
  // AI 제안 창에 ‘AI의 눈으로 보기’ 단추(3D일 때만). ui-map-plan이 창을 다시 만들 때마다 붙인다
  function aiButton() {
    var body = $('#plan-ai-popover .ai-pop-body'); if (!body || !world() || $('#btn-ai-eyes') || !data) return;
    var b = el('button', { type: 'button', id: 'btn-ai-eyes', 'class': 'btn ai-eyes-btn', 'aria-pressed': 'false', onclick: function () { eye = !eye; eyes(eye); } }, 'AI의 눈으로 보기'); body.insertBefore(b, body.firstChild); eyes(eye);
  }
  PB.Town = { sync: sync, aiButton: aiButton, lines: lines, redraw: function () { var o = $('#desire-lines'); if (o) lines(o.dataset.node); }, seen: seen, state: function () { return { data: data && { ok: data.ok, total: data.total, byNode: data.byNode }, eye: eye, pinned: pinned, hover: hover }; } };
})(window);
