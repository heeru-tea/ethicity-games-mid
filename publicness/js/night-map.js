/*
 * 밤 지도(2026-12-27) — 한 단계의 결과를 그림 한 장으로. 동네마다 이동 요청 하나 = 창 하나, 목적지에 도착한 이동만 불이 켜진다.
 * 저장된 기록(history entry: plan·metrics.zones)만 읽어 2D 캔버스에 그리므로 3D가 안 되는 기기·이어하기·예전 저장본에서도 같은 그림이 나온다.
 *  · 결과 화면: figure(App, s, h) — 큰 숫자 옆
 *  · 학기 마무리: gallery(App, s) — 단계별 밤 모음 + 「그림으로 저장」(PNG, 이 기기에만 저장)
 */
(function (root) {
  'use strict';
  var PB = root.PB, C = PB.Crowd;
  function hash(n) { var x = Math.sin(n * 127.1 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(c, a) { var n = parseInt(c.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

  // 그 단계의 노선(색은 지금 노선 이름과 맞춘다: 같은 노선 → 정류장이 가장 많이 겹치는 노선 → 순서)
  function routesOf(App, s, h) {
    var seen = {}, out = [], used = {};
    h.plan.buses.forEach(function (b) { if (!b.route) return; var k = b.route.nodes.join('|'); if (seen[k]) { seen[k].buses++; return; } out.push(seen[k] = { nodes: b.route.nodes, buses: 1, num: null }); });
    out.forEach(function (r) { var hit = s.draft.routes.filter(function (d) { return d.nodes.join('|') === r.nodes.join('|') && !used[d.num]; })[0]; if (hit) { r.num = hit.num; used[hit.num] = 1; } });
    out.forEach(function (r) {
      if (r.num != null) return; var best = null, n = 1;
      s.draft.routes.forEach(function (d) { if (used[d.num]) return; var k = d.nodes.filter(function (x) { return r.nodes.indexOf(x) >= 0; }).length; if (k > n) { n = k; best = d.num; } });
      if (best == null) { best = 1; while (used[best]) best++; } r.num = best; used[best] = 1;
    });
    out.forEach(function (r) { r.color = App.routeStyle(r.num).color; }); return out;
  }

  // 창 total개를 건물 몇 채로 나눈다: [{cols, rows, n}]
  function towers(total, seed) {
    var out = [], left = total, i = 0, big = total > 36 ? 4 : total > 16 ? 3 : total > 6 ? 2 : 1;
    while (left > 0) { var want = Math.max(2, Math.round(left / Math.max(1, big - i) * (0.75 + hash(seed + i * 3.1) * 0.5))); if (i >= big - 1) want = left; want = Math.min(left, want); var cols = want > 14 ? 4 : want > 5 ? 3 : 2; out.push({ cols: Math.min(cols, want), rows: Math.ceil(want / cols), n: want }); left -= want; i++; }
    return out.sort(function (a, b) { return hash(seed + a.n) - hash(seed + b.n); });
  }

  /* 그리기. o = {config, entry, routes, phase, names, title(단계 이름 줄), caption} */
  function draw(cv, o) {
    var x = cv.getContext('2d'), W = cv.width, H = cv.height, u = Math.min(W / 1000, H / 620), z0 = o.zoom || 1, zt = o.text || z0, lights = C.lightsOf(o.entry), sum = C.lightSum(lights), cfg = o.config;
    var ids = cfg.nodes.filter(function (n) { return lights[n.id] || o.routes.some(function (r) { return r.nodes.indexOf(n.id) >= 0; }); }), F = 'Pretendard, "Malgun Gothic", sans-serif';
    var all = cfg.nodes.filter(function (n) { return n.id !== 'N' || ids.indexOf(n) >= 0; }), xs = all.map(function (n) { return n.x; }), ys = all.map(function (n) { return n.y; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var L = 92 * u, Rr = 92 * u, top = (o.title ? 168 : 118) * u, bottom = (38 + 26 * (o.text || o.zoom || 1)) * u, k = Math.min((W - L - Rr) / (x1 - x0), (H - top - bottom) / (y1 - y0) * 1.25), ky = Math.min(k * (H > W ? 1.15 : 0.86), (H - top - bottom) / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2 - x0 * k, oy = top + (H - top - bottom - (y1 - y0) * ky) / 2 - y0 * ky;
    function P(n) { return { x: ox + n.x * k, y: oy + n.y * ky }; }
    var at = {}; cfg.nodes.forEach(function (n) { at[n.id] = P(n); });
    // 밤하늘빛 땅
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B1032'); g.addColorStop(0.55, '#141B47'); g.addColorStop(1, '#1D2350'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (var i = 0; i < 260; i++) { x.fillStyle = 'rgba(170,185,255,' + (0.03 + hash(i) * 0.07) + ')'; var q = 1 + hash(i + 9) * 2.4 * u; x.beginPath(); x.arc(hash(i * 1.7) * W, hash(i * 2.9) * H, q, 0, 7); x.fill(); }
    if (cfg.river) { var R = cfg.river; x.lineCap = 'round'; [[34, 'rgba(86,118,206,.20)'], [22, 'rgba(96,136,226,.30)'], [2, 'rgba(190,212,255,.30)']].forEach(function (st) { x.beginPath(); for (var y = -30; y <= 30; y += 0.2) { var p = P({ x: R.x + R.amp * Math.sin(y * R.freq), y: y }); x[y === -30 ? 'moveTo' : 'lineTo'](p.x, p.y); } x.lineWidth = st[0] * u; x.strokeStyle = st[1]; x.stroke(); }); }
    // 노선: 넓은 번짐 + 밝은 심. 같은 길은 나란히
    var share = {}; o.routes.forEach(function (r) { for (var i = 1; i < r.nodes.length; i++) { var a = r.nodes[i - 1], b = r.nodes[i], key = a < b ? a + b : b + a; (share[key] = share[key] || []); if (share[key].indexOf(r) < 0) share[key].push(r); } });
    x.lineCap = 'round'; x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
    [[16, 0.10], [9, 0.18], [0, 0.95]].forEach(function (st) {
      Object.keys(share).forEach(function (key) { share[key].forEach(function (r, i) { var a = at[key[0]], b = at[key[1]], len = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = (2.2 + r.buses * 1.1) * u, off = (i - (share[key].length - 1) / 2) * 6.5 * u, nx = -(b.y - a.y) / len * off, ny = (b.x - a.x) / len * off; x.beginPath(); x.moveTo(a.x + nx, a.y + ny); x.lineTo(b.x + nx, b.y + ny); x.lineWidth = w + st[0] * u; x.strokeStyle = hex(r.color, st[1]); x.stroke(); }); });
    });
    // 동네 불빛 번짐
    ids.forEach(function (n) { var z = lights[n.id]; if (!z || !z.lit) return; var p = at[n.id], r = (46 + Math.sqrt(z.total) * 11) * u, gg = x.createRadialGradient(p.x, p.y - 18 * u, 0, p.x, p.y - 18 * u, r); gg.addColorStop(0, 'rgba(255,170,70,' + 0.34 * z.lit / z.total + ')'); gg.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = gg; x.beginPath(); x.arc(p.x, p.y - 18 * u, r, 0, 7); x.fill(); });
    x.globalCompositeOperation = 'source-over';
    // 건물과 창
    ids.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (n) {
      var z = lights[n.id], p = at[n.id]; if (!z) { x.fillStyle = '#8FA0DA'; x.beginPath(); x.arc(p.x, p.y, 4 * u, 0, 7); x.fill(); return; }
      var cw = 7.4 * u * z0, chh = 9.4 * u * z0, pad = 4 * u * z0, list = towers(z.total, n.id.charCodeAt(0)), width = list.reduce(function (a, t) { return a + t.cols * cw + pad * 2; }, 0) + (list.length - 1) * 3 * u, bx = Math.max(6 * u, Math.min(W - width - 6 * u, p.x - width / 2)), base = p.y - 5 * u, order = [], c = 0;
      for (var i = 0; i < z.total; i++) order.push(i); order.sort(function (a, b) { return hash(a * 3.3 + n.id.charCodeAt(0)) - hash(b * 3.3 + n.id.charCodeAt(0)); }); var lit = {}; order.slice(0, z.lit).forEach(function (i) { lit[i] = 1; });
      list.forEach(function (t) {
        var tw = t.cols * cw + pad * 2, th = t.rows * chh + pad * 2; x.fillStyle = '#0A0E2A'; x.fillRect(bx, base - th, tw, th); x.fillStyle = 'rgba(150,168,240,.28)'; x.fillRect(bx, base - th, tw, Math.max(1, 1.4 * u));
        for (var j = 0; j < t.n; j++, c++) { var wx = bx + pad + (j % t.cols) * cw + 1.2 * u * z0, wy = base - th + pad + Math.floor(j / t.cols) * chh + 1.4 * u * z0, ww = cw - 2.6 * u * z0, wh = chh - 3 * u * z0;
          if (lit[c]) { x.shadowColor = 'rgba(255,176,72,.95)'; x.shadowBlur = 7 * u; x.fillStyle = hash(c * 7.1) > 0.82 ? '#FFF1C9' : '#FFD071'; x.fillRect(wx, wy, ww, wh); x.shadowBlur = 0; } else { x.fillStyle = '#39436F'; x.fillRect(wx, wy, ww, wh); } }
        bx += tw + 3 * u;
      });
      if (o.names !== false) { x.textAlign = 'center'; x.textBaseline = 'top'; x.font = '700 ' + 15.5 * u + 'px ' + F; x.lineWidth = 4 * u; x.strokeStyle = 'rgba(11,16,50,.85)'; var nm = n.short || n.name, t2 = z.lit + '/' + z.total; x.font = '700 ' + 15.5 * u * zt + 'px ' + F; x.strokeText(nm, p.x, p.y + 5 * u); x.fillStyle = '#EEF1FF'; x.fillText(nm, p.x, p.y + 5 * u); if (o.names === 'only') return; x.font = '600 ' + 14 * u * zt + 'px ' + F; x.strokeText(t2, p.x, p.y + 5 * u + 19 * u * zt); x.fillStyle = z.lit / z.total < 0.5 ? '#FFA48F' : '#BAC6F3'; x.fillText(t2, p.x, p.y + 5 * u + 19 * u * zt); }
    });
    if (o.title) {
      x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = '#EEF1FF'; x.font = '800 ' + 34 * u + 'px ' + F; x.fillText(o.title, 34 * u, 54 * u);
      x.font = '700 ' + 21 * u + 'px ' + F; x.fillStyle = '#FFD27A'; var a = '켜진 창 ' + sum.lit; x.fillText(a, 34 * u, 86 * u); var wa = x.measureText(a).width; x.fillStyle = '#A9B6DE'; x.fillText('꺼진 창 ' + sum.off, 34 * u + wa + 16 * u, 86 * u);
      if (o.caption) { x.textAlign = 'right'; x.font = '600 ' + 16 * u + 'px ' + F; x.fillStyle = '#A9B6DE'; x.fillText(o.caption, W - 34 * u, 54 * u); }
    }
    return sum;
  }

  function alt(App, h, sum) { return h.phase + '단계의 밤 지도. 이동 ' + sum.total + '건 가운데 도착한 ' + sum.lit + '건만큼 창이 켜져 있어요.' + (sum.dark ? ' 꺼진 창이 가장 많은 곳은 ' + App.nodeName(sum.dark.node) + '(' + sum.dark.n + '개)이에요.' : ''); }
  // 글꼴이 늦게 풀려도 이름이 제 글꼴로: 풀리면 한 번 더 그린다
  function paint(cv, o) { var sum = draw(cv, o); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (cv.isConnected) draw(cv, o); }); return sum; }

  function figure(App, s, h) {
    if (!h || !h.plan || !h.metrics || !h.metrics.zones) return null;
    var f = App.el('figure', { id: 'night-map', 'class': 'night-map' }), small = root.innerWidth < 700, cv = App.el('canvas', { width: small ? 900 : 1240, height: small ? 1000 : 800, role: 'img' }); f.appendChild(cv);
    var sum = paint(cv, { config: s.config, entry: h, routes: routesOf(App, s, h), zoom: small ? 1.6 : 1.5, text: small ? 2.05 : 1.5 }); cv.setAttribute('aria-label', alt(App, h, sum));
    var cap = App.el('figcaption'); cap.appendChild(App.el('b', { 'class': 'lit' }, '켜진 창 ' + sum.lit)); cap.appendChild(App.el('b', { 'class': 'off' }, '꺼진 창 ' + sum.off));
    cap.appendChild(App.el('span', null, '창 하나가 이동 하나예요. 도착한 이동만 불이 켜져요.')); f.appendChild(cap); return f;
  }

  // 단계별 밤을 한 장에(포스터). 저장은 이 기기에만 — 어디에도 보내지 않는다. 칸이 하나 남으면 제목이 첫 칸을 쓴다
  function poster(App, s) {
    var hs = s.history, cols = hs.length > 5 ? 3 : 2, w = 900, hh = 600, gap = 24, inCell = (hs.length + 1) % cols === 0, top = inCell ? gap : 300, rows = Math.ceil((hs.length + (inCell ? 1 : 0)) / cols), cv = document.createElement('canvas'), x, F = 'px Pretendard, "Malgun Gothic", sans-serif';
    cv.width = cols * w + (cols + 1) * gap; cv.height = top + rows * (hh + gap); x = cv.getContext('2d'); x.fillStyle = '#080B24'; x.fillRect(0, 0, cv.width, cv.height);
    var sums = hs.map(function (h) { return C.lightSum(C.lightsOf(h)); }), lit = sums.reduce(function (a, q) { return a + q.lit; }, 0), off = sums.reduce(function (a, q) { return a + q.off; }, 0), ty = inCell ? 190 : 96, tx = 70;
    x.fillStyle = '#A9B6DE'; x.font = '700 32' + F; x.fillText('이번 정류장은…', tx, ty); x.fillStyle = '#EEF1FF'; x.font = '800 84' + F; x.fillText('우리 마을의 밤', tx - 3, ty + 96);
    if (inCell) { x.fillStyle = '#A9B6DE'; x.font = '600 32' + F; x.fillText('창 하나가 이동 하나예요.', tx, ty + 170); x.fillText('목적지에 도착한 이동만 불이 켜졌어요.', tx, ty + 216); }
    x.font = '800 44' + F; x.fillStyle = '#FFD27A'; var t = '켜진 창 ' + lit, y2 = inCell ? ty + 310 : ty + 166; x.fillText(t, tx, y2); var lw = x.measureText(t).width; x.fillStyle = '#8FA0D8'; x.fillText('꺼진 창 ' + off, tx + lw + 34, y2);
    hs.forEach(function (h, i) {
      var k = i + (inCell ? 1 : 0), c = document.createElement('canvas'); c.width = w; c.height = hh;
      draw(c, { config: s.config, entry: h, routes: routesOf(App, s, h), title: h.phase + '단계 · ' + s.config.phases[h.phase - 1], zoom: 1.2 }); x.drawImage(c, gap + (k % cols) * (w + gap), top + Math.floor(k / cols) * (hh + gap));
    });
    return cv;
  }
  function gallery(App, s) {
    var hs = s.history.filter(function (h) { return h.plan && h.metrics && h.metrics.zones; }); if (!hs.length) return null;
    var sec = App.el('section', { id: 'night-gallery', 'class': 'night-gallery', 'aria-labelledby': 'night-gallery-h' }); sec.appendChild(App.el('h3', { id: 'night-gallery-h' }, '우리 마을의 밤'));
    var sums = hs.map(function (h) { return C.lightSum(C.lightsOf(h)); }), dark = {}; hs.forEach(function (h) { var z = C.lightsOf(h); Object.keys(z).forEach(function (id) { dark[id] = (dark[id] || 0) + z[id].total - z[id].lit; }); });
    var most = Object.keys(dark).sort().reduce(function (a, id) { return dark[id] > (a ? dark[a] : 0) ? id : a; }, null), off = sums.reduce(function (a, x) { return a + x.off; }, 0);
    sec.appendChild(App.el('p', { 'class': 'note' }, '창 하나가 이동 하나예요. 목적지에 도착한 이동만 불이 켜졌어요.' + (most ? ' 한 학기 동안 꺼진 창 ' + off + '개 가운데 ' + dark[most] + '개가 ' + App.nodeName(most) + '에 있었어요.' : '')));
    var ul = App.el('ul', { 'class': 'night-list' });
    hs.forEach(function (h, i) { var li = App.el('li'), cv = App.el('canvas', { width: 1000, height: 620, role: 'img' }), cap = App.el('p'); li.appendChild(cv); cap.appendChild(App.el('strong', null, h.phase + '단계')); cap.appendChild(App.el('b', { 'class': 'lit' }, '켜진 창 ' + sums[i].lit)); cap.appendChild(App.el('b', { 'class': 'off' }, '꺼진 창 ' + sums[i].off)); li.appendChild(cap); var o = { config: s.config, entry: h, routes: routesOf(App, s, h), zoom: 1.75, names: false }; cv.setAttribute('aria-label', alt(App, h, sums[i])); ul.appendChild(li); paint(cv, o); });
    sec.appendChild(ul);
    var b = App.el('button', { type: 'button', 'class': 'btn', id: 'btn-night-save', onclick: function () { poster(App, s).toBlob(function (blob) { if (!blob) return; var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '우리마을의밤.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); App.toast('그림을 이 기기에 저장했어요.'); }, 'image/png'); } }, '그림으로 저장'); sec.appendChild(b);
    return sec;
  }
  PB.NightMap = { draw: draw, figure: figure, gallery: gallery, poster: poster, routesOf: routesOf, towers: towers };
})(window);
