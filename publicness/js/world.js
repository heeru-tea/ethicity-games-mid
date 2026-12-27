/*
 * 살아 있는 마을(2026-12-27) — 3D 무대(js/view3d.js)에 얹는 층. 규칙·점수·재정에는 아무 영향이 없다(엔진 결과를 읽어 그리기만).
 *  · 빛: 05:00~23:00 해가 움직이고, 밤에는 정류장 등·버스 전조등·창이 켜진다(js/daylight.js). 계획 화면은 늘 같은 낮 빛.
 *  · 사람: 이동 요청 하나 = 사람 하나(js/crowd.js). 기다린 시간이 길수록 옷이 주황→빨강, 갈 길이 없으면 회색으로 건물 앞에 남는다.
 *  · 창: 출발 동네 건물에 요청 하나 = 창 하나. 그 이동이 도착하면 켜진다.
 *  · 풍경: 나무·논밭·구름 그림자·물결(낮은 채도, 누를 수 없음). 길이 나면 그 자리 나무가 비켜난다.
 *  · 동행 카메라: 사람 한 명 뒤를 따라가는 시점(작은 화면 또는 지도 전체). 화면 UI는 js/ui-ride.js.
 * 버스 층(bus-canvas)에 사람·불빛을 그려 노선 선 위에 보이고, 나무·물·구름은 바탕 층에 그린다. layer 1 = 동행 카메라에서만 보이는 것(하늘·먼 산·이름 간판·길 위 노선 색).
 * 느린 기기(소프트웨어 렌더러·프레임이 계속 느림)는 tier 'low' — 그림자·동행 카메라·구름을 끈다. ?fx=high|low 로 강제.
 */
(function (root) {
  'use strict';
  var RIDE = 1;
  var CLOTHES = [0x5B7FA6, 0xE9E2D0, 0x7FA08A, 0xC9A66B, 0x8C7BA8, 0x4F6D7A, 0xB7C4CF, 0xA9705A, 0x6E8FB8, 0xD8C3A5];
  var HAIR = [0x2B2320, 0x3A2C25, 0x4A372C, 0x1F1D22], GREY_HAIR = 0xDAD9D4, SKIN = [0xF1CDAE, 0xE8BE9A, 0xDDAE88];
  // 주요 인물은 초상화의 옷·머리(모자) 색 그대로
  var STAR = { haneul: 0xD3CCC6, narae: 0xE2C9A6, jun: 0x33406B, sol: 0x7FA6D6, yuna: 0x35333A, daeun: 0xF5BD2E, jinho: 0xEE5C97 }, STAR_HAIR = { haneul: 0x2A2623, narae: 0xA17E52, jun: 0x2A2623, sol: 0x24262E, yuna: 0x4A3029, daeun: 0x2B2622, jinho: 0x6FA8DC };
  var STUCK = 0x9AA0A8, AI_ON = 0x59C8E8;

  function rng(seed) { var s = seed >>> 0; return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function hash(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

  function create(c) {
    var T = c.T, K = c.K, Crowd = root.PB.Crowd, Daylight = root.PB.Daylight, scene = c.scene, busScene = c.busScene;
    var nodes = {}, stops = {}, zones = {}, bounds = null, sceneDef = null, edges = [], doors = {}, buses = {}, busList = [];
    var fx = (root.location && new URLSearchParams(root.location.search).get('fx')) || null, tier = fx || (software() ? 'low' : 'high');
    function software() {
      try { var gl = c.renderer.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'), n = ex ? gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) : ''; return /swiftshader|llvmpipe|software|basic render/i.test(n); } catch (e) { return false; }
    }
    scene.fog = new T.Fog(0xffffff, 1e5, 2e5); busScene.fog = new T.Fog(0xffffff, 1e5, 2e5);

    /* ── 빛 ── */
    var light = copyLight(Daylight.PLAN), goal = copyLight(Daylight.PLAN), lightDirty = true;
    function copyLight(l) { var o = {}; for (var k in l) o[k] = Array.isArray(l[k]) ? l[k].slice() : l[k]; return o; }
    function setHour(h) { goal = copyLight(h == null ? Daylight.PLAN : Daylight.at(h)); lightDirty = true; }
    function stepLight(dt) {
      if (!lightDirty) return false;
      var k = c.reduced() || dt > 400 ? 1 : 1 - Math.exp(-dt / 220), rest = 0;
      ['sunI', 'hemiI', 'night'].forEach(function (n) { light[n] += (goal[n] - light[n]) * k; rest += Math.abs(goal[n] - light[n]); });
      ['sun', 'sky', 'ground', 'top', 'horizon'].forEach(function (n) { light[n] = k === 1 ? goal[n] : Daylight.mixHex(light[n], goal[n], Math.max(k, 0.12)); if (light[n] !== goal[n]) rest += 0.002; });
      for (var i = 0; i < 3; i++) { light.sunDir[i] += (goal.sunDir[i] - light.sunDir[i]) * k; rest += Math.abs(goal.sunDir[i] - light.sunDir[i]) * 0.001; }
      if (rest < 0.01) { light = copyLight(goal); lightDirty = false; }
      [[c.sun, c.hemi], [c.busSun, c.busHemi]].forEach(function (p) {
        p[0].color.setHex(light.sun); p[0].intensity = light.sunI; p[0].position.set(light.sunDir[0], light.sunDir[1], light.sunDir[2]);
        p[1].color.setHex(light.sky); p[1].groundColor.setHex(light.ground); p[1].intensity = light.hemiI;
      });
      c.busHemi.intensity *= 1 + 0.75 * light.night; c.busSun.intensity *= 1 + 0.9 * light.night; COL.setHex(0xffffff); c.busSun.color.lerp(COL, 0.5 * light.night); c.busHemi.color.lerp(COL, 0.35 * light.night); // 밤에도 버스·사람은 읽히게
      if (sky) { sky.material.uniforms.top.value.setHex(light.top); sky.material.uniforms.horizon.value.setHex(light.horizon); sky.material.uniforms.night.value = light.night; sky.material.uniforms.sunDir.value.set(light.sunDir[0], light.sunDir[1], light.sunDir[2]).normalize(); sky.material.uniforms.sunColor.value.setHex(light.sun); }
      paintGlow(); return true;
    }

    /* ── 공용 도형 ── */
    function softTexture(stops2) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 64; var x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      stops2.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv);
    }
    var glowTex = softTexture([[0, 'rgba(255,255,255,1)'], [0.22, 'rgba(255,255,255,.55)'], [0.55, 'rgba(255,255,255,.14)'], [1, 'rgba(255,255,255,0)']]);
    var M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), E3 = new T.Euler(), COL = new T.Color(), HIDE = new T.Matrix4().makeScale(0, 0, 0);
    function inst(geo, mat, max, parent, shadow) {
      var m = new T.InstancedMesh(geo, mat, max); m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); m.castShadow = !!shadow; parent.add(m); return m;
    }
    function put(m, i, x, y, z, rx, ry, rz, sx, sy, sz) { E3.set(rx, ry, rz); Q.setFromEuler(E3); V.set(x, y, z); S.set(sx, sy, sz); M.compose(V, Q, S); m.setMatrixAt(i, M); }
    function paint(m, i, hex, k) { COL.setHex(hex); if (k != null) COL.multiplyScalar(k); m.setColorAt(i, COL); }
    function flush(m, n) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }

    /* ── 사람 ── 장난감 말 모양(몸·머리·머리카락 세 겹 + 발밑 그림자) */
    var PMAX = 900;
    var bodyGeo = new T.LatheGeometry([[0, 0], [0.42, 0], [0.5, 0.14], [0.52, 0.55], [0.46, 0.95], [0.2, 1.2], [0, 1.22]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 10);
    var headGeo = new T.SphereGeometry(0.33, 12, 9); headGeo.translate(0, 1.46, 0);
    var hairGeo = new T.SphereGeometry(0.355, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.46); hairGeo.rotateX(-0.75); hairGeo.translate(0, 1.5, -0.03);
    var people = new T.Group(); people.name = 'people'; busScene.add(people);
    var lamb = function () { return new T.MeshLambertMaterial({ color: 0xffffff }); };
    var bodyM = inst(bodyGeo, lamb(), PMAX, people), headM = inst(headGeo, lamb(), PMAX, people), hairM = inst(hairGeo, lamb(), PMAX, people);
    var eg = new T.BufferGeometry(), eb = [-0.12, 0.12].map(function (dx) { var g = new T.SphereGeometry(0.05, 6, 5); g.scale(1, 1.25, 0.35); g.translate(dx, 1.47, 0.305); return g.toNonIndexed(); }); // 눈 두 개
    eg.setAttribute('position', new T.BufferAttribute(new Float32Array([].concat(Array.from(eb[0].attributes.position.array), Array.from(eb[1].attributes.position.array))), 3));
    var eyeM = inst(eg, new T.MeshBasicMaterial({ color: 0x20242c }), PMAX, people);
    var shadeM = inst(new T.CircleGeometry(0.62, 14).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x1b2430, transparent: true, opacity: 0.26, depthWrite: false }), PMAX, people); shadeM.renderOrder = -1;
    var crowd = null, crowdT = 0, maxWait = 27, plan = null, planAnim = 0, peopleDirty = false, ai = null, positions = {};

    function stopAt(id) { return stops[id] ? stops[id].group.position : c.wp(id); }
    // 정류장 줄: 셸터와 길 사이, 길을 바라보고 옆으로 6명씩
    function slotPos(id, k, out) {
      var s = stopAt(id), n = c.wp(id), dx = n.x - s.x, dz = n.z - s.z, len = Math.hypot(dx, dz);
      if (len < 1) { dx = 0; dz = 1; len = 1; } dx /= len; dz /= len;
      var edge = Math.min(3.7 / Math.max(0.01, Math.abs(dx)), 2.0 / Math.max(0.01, Math.abs(dz))), row = Math.floor(k / 6), col = k % 6;
      var side = ((col % 2 ? 1 : -1) * Math.ceil(col / 2)) * 1.02 + (row % 2 ? 0.5 : 0), fwd = edge + 0.55 + row * 0.95;
      if (row > 1) fwd = edge + 0.55 + 0.95 - (row - 1) * 0.0, side += (side >= 0 ? 1 : -1) * (row - 1) * 6.1; // 셋째 줄부터는 길로 나가지 않게 양옆으로
      out.x = s.x + dx * fwd - dz * side; out.z = s.z + dz * fwd + dx * side; out.h = Math.atan2(dx, dz); return out;
    }
    // 건물 문 앞: 정류장 쪽 벽에서 조금 나온 곳
    function doorOf(id) {
      if (doors[id]) return doors[id];
      var g = zones[id], n = c.wp(id); if (!g) return (doors[id] = { x: n.x, z: n.z, dx: 0, dz: 1, half: 3, depth: 2 });
      var b = new T.Box3().setFromObject(g), cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, hx = (b.max.x - b.min.x) / 2, hz = (b.max.z - b.min.z) / 2, dx = n.x - cx, dz = n.z - cz;
      var alongX = Math.abs(dx) / hx > Math.abs(dz) / hz;
      return (doors[id] = alongX ? { x: cx + Math.sign(dx) * (hx + 0.5), z: cz, dx: Math.sign(dx), dz: 0, half: hz * 0.8, box: b } : { x: cx, z: cz + (Math.sign(dz) || 1) * (hz + 0.5), dx: 0, dz: Math.sign(dz) || 1, half: hx * 0.8, box: b });
    }
    // 건물 앞 자리(떠나지 못한 사람·아침에 나올 사람): 문이 있는 벽을 따라 옆으로
    function yardPos(id, k, out) {
      var d = doorOf(id); if (d.dz < 0 && d.box) d = d.yard || (d.yard = { x: d.x, z: d.box.max.z + 0.5, dx: 0, dz: 1, half: d.half }); // 정류장이 위쪽이면 이름표에 가리므로 건물 아래쪽 마당에
      var per = Math.max(4, Math.floor(d.half * 2 / 1.2)), row = Math.floor(k / per), col = k % per, side = (col - (per - 1) / 2) * 1.2 + (row % 2 ? 0.55 : 0) + (hash(k * 5.3 + 1) - 0.5) * 0.7, j = hash(k * 3.7 + row) * 0.55;
      out.x = d.x + d.dx * (row * 0.9 + 0.35 + j) + (d.dx ? 0 : side); out.z = d.z + d.dz * (row * 0.9 + 0.35 + j) + (d.dx ? side : 0); out.h = Math.atan2(d.dx, d.dz); return out;
    }
    function doorPos(a, id, out) { var d = doorOf(id), side = (hash(a.id) - 0.5) * d.half * 1.6; out.x = d.x + (d.dx ? 0 : side); out.z = d.z + (d.dx ? side : 0); out.h = Math.atan2(d.dx, d.dz); return out; }
    var A = {}, B = {};
    // 한 사람의 화면 자리 {x,y,z,h,s}. 버스 안이면 null
    function place(a, seg, t, out) {
      var k = (t - seg.t0) / (seg.t1 - seg.t0), i = a.segs.indexOf(seg); out.y = 0; out.s = 1; out.walk = false;
      if (seg.kind === 'ride') return null;
      if (seg.kind === 'wait') {
        slotPos(seg.node, seg.slot, out);
        var left = seg.bus != null ? seg.t1 - t : 9;
        if (left < 0.55) { var n = c.wp(seg.node), g = buses[seg.bus], bx = g && g.visible ? g.position.x : n.x, bz = g && g.visible ? g.position.z : n.z, e = ease(1 - left / 0.55); if (Math.hypot(bx - out.x, bz - out.z) > 16) { bx = n.x; bz = n.z; } out.h = Math.atan2(bx - out.x, bz - out.z); out.x += (bx - out.x) * e * 0.85; out.z += (bz - out.z) * e * 0.85; out.y = Math.sin(Math.PI * e) * 1.3; out.s = 1 - 0.35 * e; out.walk = true; }
        return out;
      }
      if (seg.kind === 'stuck') { if (i > 0 && a.segs[i - 1].kind !== 'out' && t - seg.t0 < 2) { yardPos(seg.node, seg.slot, B); slotPos(seg.node, seg.slot % 6, A); return walk(A, B, (t - seg.t0) / 2, out); } return yardPos(seg.node, seg.slot, out), out; }
      if (seg.kind === 'out') { var nx = a.segs[i + 1]; doorPos(a, seg.node, A); if (nx.kind === 'stuck') yardPos(nx.node, nx.slot, B); else slotPos(nx.node, nx.slot, B); return walk(A, B, k, out); }
      var nn = c.wp(seg.node), st = stopAt(seg.node), q = 0.42; A.x = nn.x + (st.x - nn.x) * q; A.z = nn.z + (st.z - nn.z) * q; doorPos(a, seg.node, B); walk(A, B, k, out); if (k > 0.82) out.s = 1 - (k - 0.82) / 0.18; return out;
    }
    function walk(p, q, k, out) { k = clamp(k, 0, 1); out.x = p.x + (q.x - p.x) * k; out.z = p.z + (q.z - p.z) * k; out.h = Math.hypot(q.x - p.x, q.z - p.z) > 0.05 ? Math.atan2(q.x - p.x, q.z - p.z) : q.h; out.walk = true; out.s = Math.min(1, 0.4 + k * 4); out.y = 0; return out; }

    function person(n, p, id, opt, now) {
      var big = opt.star ? 1.6 : 1.3, s = p.s * big, still = c.reduced(), ph = hash(id) * 6.28;
      var bob = still ? 0 : p.walk ? Math.abs(Math.sin(now / 90 + ph)) * 0.16 : opt.fret ? Math.max(0, Math.sin(now / (230 - 110 * opt.fret) + ph)) * 0.16 * opt.fret : 0, sway = still ? 0 : p.walk ? Math.sin(now / 90 + ph) * 0.09 : Math.sin(now / 900 + ph) * 0.03;
      var y = p.y + 0.2 + bob + (opt.hop || 0);
      [bodyM, headM, hairM, eyeM].forEach(function (m) { put(m, n, p.x, y, p.z, opt.sad ? 0.16 : 0, p.h, sway, s, s, s); });
      put(shadeM, n, p.x, 0.21, p.z, 0, 0, 0, s, s, s);
      paint(bodyM, n, opt.color); paint(headM, n, opt.skin != null ? opt.skin : SKIN[Math.floor(hash(id * 1.3) * SKIN.length)]); paint(hairM, n, opt.hair != null ? opt.hair : opt.elder ? GREY_HAIR : HAIR[Math.floor(hash(id * 2.1) * HAIR.length)]);
    }
    // 기다린 정도 → 옷 색: 절반까지는 원래 옷, 그 뒤 주황, 기준에 닿으면 빨강
    function moodColor(base, m) { return m < 0.35 ? base : m < 0.7 ? Daylight.mixHex(base, 0xF08A24, (m - 0.35) / 0.35) : Daylight.mixHex(0xF08A24, 0xD62F2F, (m - 0.7) / 0.3); }
    function clothes(a) { return a.resident ? STAR[a.resident] || 0x3E7BD6 : CLOTHES[Math.floor(hash(a.id * 0.77) * CLOTHES.length)]; }
    function drawCrowd(now) {
      var n = 0, p = {}; positions = {};
      crowd.actors.forEach(function (a) {
        var seg = Crowd.at(a, crowdT); if (!seg || n >= PMAX) return;
        if (seg.kind === 'ride') { if (a.resident) { var g = buses[seg.bus]; if (g) positions[a.resident] = { x: g.position.x, y: 5.2, z: g.position.z, bus: true }; } return; }
        if (!place(a, seg, crowdT, p)) return;
        var m = Crowd.mood(seg, crowdT, maxWait), stuck = seg.kind === 'stuck';
        person(n++, p, a.id, { star: !!a.resident, elder: a.elder, color: stuck ? (a.resident ? Daylight.mixHex(clothes(a), STUCK, 0.55) : STUCK) : moodColor(clothes(a), m), skin: stuck ? 0xC9BDB2 : null, hair: a.resident ? STAR_HAIR[a.resident] : stuck ? 0x6E747C : null, sad: stuck, fret: m > 0.35 ? m : 0 }, now);
        if (a.resident) positions[a.resident] = { x: p.x, y: 3.4, z: p.z };
      });
      [bodyM, headM, hairM, eyeM, shadeM].forEach(function (m) { flush(m, n); });
    }
    /* 계획 화면: 오늘 길을 나설 사람들이 동네마다 모여 있다. 지금 계획으로 갈 수 있으면 제 옷 색, 아니면 회색. 막 이어진 사람은 폴짝 */
    function drawPlan(now) {
      var n = 0, p = {}, k = {}, busy = false;
      plan.forEach(function (q) {
        var i = k[q.o] = (k[q.o] || 0) + 1; if (n >= PMAX) return; yardPos(q.o, i - 1, p); p.y = 0; p.s = 1; p.walk = false;
        var dt = now - (q.t0 || -1e9) - (i % 12) * 28, hop = !c.reduced() && dt > 0 && dt < 520 ? Math.sin(dt / 520 * Math.PI) * 1.7 : 0; if (dt < 520) busy = true;
        var on = ai ? !!ai[q.id] : q.ok, a = { id: q.id, resident: q.resident };
        if (ai && !on) p.s = 0;
        person(n++, p, q.id, { star: !!q.resident, elder: q.elder, hop: hop, sad: !on, color: ai ? AI_ON : on ? clothes(a) : STUCK, skin: ai ? 0xBFEFFF : on ? null : 0xC9BDB2, hair: ai ? 0x2E8FB0 : q.resident && STAR_HAIR[q.resident] ? STAR_HAIR[q.resident] : on ? null : 0x6E747C }, now);
      });
      [bodyM, headM, hairM, eyeM, shadeM].forEach(function (m) { flush(m, n); }); return busy;
    }
    function setPlan(list) {
      crowd = null; var old = {}; (plan || []).forEach(function (q) { old[q.id] = q; });
      if (!list) { plan = null; ai = null; [bodyM, headM, hairM, eyeM, shadeM].forEach(function (m) { flush(m, 0); }); c.touch(); return; }
      var now = root.performance.now(), first = !plan;
      plan = list.map(function (q) { var o = old[q.id]; return { id: q.id, o: q.o, ok: q.ok, resident: q.resident, elder: q.elder, t0: q.ok && !first && !(o && o.ok) ? now : o ? o.t0 : null }; });
      peopleDirty = true; planAnim = now + 1000;
    }
    function setAi(ids) { ai = ids || null; peopleDirty = true; }
    function setCrowd(cr, t, mw) { if (plan) { plan = null; ai = null; } if (cr && !crowd && dropped === 1 && tier === 'low') { dropped = 2; slow = frames = lag = 0; setTier('high'); } crowd = cr; crowdT = t; maxWait = mw || maxWait; peopleDirty = true; if (!cr) { [bodyM, headM, hairM, eyeM, shadeM].forEach(function (m) { flush(m, 0); }); positions = {}; c.touch(); } }

    /* ── 창·불빛 ── */
    var CAM = new T.Vector3(0, Math.sin(55 * Math.PI / 180), Math.cos(55 * Math.PI / 180)), TILT = -55 * Math.PI / 180;
    var WMAX = 700, winM = inst(new T.PlaneGeometry(0.56, 0.72), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }), WMAX, busScene);
    var add = function () { return new T.MeshBasicMaterial({ map: glowTex, color: 0xffffff, transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, /* 빛만 더하고 캔버스 투명도는 그대로 — 겹친 지도가 검게 얼룩지지 않게 */ depthWrite: false, fog: false }); };
    var haloM = inst(new T.PlaneGeometry(1, 1), add(), WMAX, busScene), poolM = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), add(), 80, busScene), beamM = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), add(), 24, busScene);
    [winM, haloM, poolM, beamM].forEach(function (m) { m.visible = false; }); poolM.renderOrder = -2; beamM.renderOrder = -2; haloM.renderOrder = 3; winM.renderOrder = 2;
    var spots = {}, windows = null, litAt = {}, shown = {};
    // 카메라에서 보이는 벽(앞을 보는 면)에서 창 자리를 고른다 — 넓은 벽일수록 많이, 서로 겹치지 않게, 앞 건물에 가린 곳은 빼고
    function windowSpots(id, count) {
      var had = spots[id]; if (had && had.length >= count) return had;
      var g = zones[id], out = []; spots[id] = out; if (!g) return out;
      g.updateMatrixWorld(true); var tris = [], total = 0, r = rng(id.charCodeAt(0) * 977), meshes = [], a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), n = new T.Vector3(), e = new T.Vector3();
      g.traverse(function (m) { if (!m.isMesh || m.parent.name === 'station-rails') return; meshes.push(m); var P = m.geometry.attributes.position, I = m.geometry.index, cnt = I ? I.count : P.count;
        for (var i = 0; i < cnt; i += 3) { a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(m.matrixWorld); d.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(m.matrixWorld);
          n.subVectors(b, a).cross(e.subVectors(d, a)); var area = n.length() / 2; if (area < 0.02) continue; n.normalize(); if (n.z < 0.72 || Math.abs(n.y) > 0.35 || Math.max(a.y, b.y, d.y) < 0.9) continue; total += area; tris.push({ a: a.clone(), b: b.clone(), d: d.clone(), n: n.clone(), upto: total }); } });
      var ray = new T.Raycaster(), gap = 0.95;
      for (var tries = 0; tris.length && out.length < count && tries < count * 26; tries++) {
        if (tries % (count * 6) === count * 6 - 1) gap *= 0.72;
        var pick = r() * total, lo = 0, hi = tris.length - 1; while (lo < hi) { var mid = lo + hi >> 1; if (tris[mid].upto < pick) lo = mid + 1; else hi = mid; }
        var tr = tris[lo], u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
        var p = new T.Vector3().copy(tr.a).addScaledVector(b.subVectors(tr.b, tr.a), u).addScaledVector(d.subVectors(tr.d, tr.a), v); if (p.y < 0.75) continue;
        if (out.some(function (q) { return Math.abs(q.x - p.x) < gap && Math.abs(q.y - p.y) < gap * 1.15 && Math.abs(q.z - p.z) < 1.5; })) continue;
        p.addScaledVector(tr.n, 0.07); ray.set(p, CAM); ray.far = 14; if (ray.intersectObjects(meshes, false).length) continue;
        out.push({ x: p.x, y: p.y, z: p.z, a: Math.atan2(tr.n.x, tr.n.z) });
      }
      // 벽이 모자라면 건물 앞마당의 작은 등으로
      for (var k = 0, q = {}; out.length < count; k++) { var dd = doorOf(id), bb = dd.box; q.x = bb ? bb.min.x + hash(k * 5.1 + 2) * (bb.max.x - bb.min.x) : dd.x + (hash(k) - 0.5) * 8; q.z = (bb ? bb.max.z : dd.z) + 0.2 + hash(k * 9.7 + 4) * 3.4; out.push({ x: q.x, y: 0.6, z: q.z, lamp: true }); }
      return out;
    }
    /* map = {동네: {total, lit}} (Crowd.lights). 켜지는 순서는 창마다 정해진 순서 — 새로 켜진 창은 0.7초 동안 반짝 */
    function setWindows(map) { windows = map; if (map) Object.keys(map).forEach(function (z) { if (nodes[z]) windowSpots(z, map[z].total); }); glowDirty = true; }
    var glowDirty = false, flick = false;
    function paintGlow() { glowDirty = true; }
    function drawGlow(now) {
      var N = light.night, on = N > 0.03; [winM, haloM, poolM, beamM].forEach(function (m) { m.visible = on; }); flick = false; if (!on) { litAt = {}; glowDirty = false; return; }
      var i = 0, j = 0; winM.material.opacity = Math.min(1, N * 1.25);
      if (windows) Object.keys(windows).forEach(function (z) {
        if (!nodes[z]) return; var w = windows[z], list = windowSpots(z, w.total), L = litAt[z] = litAt[z] || {};
        for (var k = 0; k < w.total && i < WMAX; k++, i++) {
          var p = list[k], lit = k < w.lit, age = 1; if (lit) { if (L[k] == null) L[k] = now; age = c.reduced() ? 1 : clamp((now - L[k]) / 700, 0, 1); if (age < 1) flick = true; } else L[k] = null;
          put(winM, i, p.x, p.y, p.z, 0, p.a || 0, 0, p.lamp ? 0.62 : 1, p.lamp ? 0.5 : 1, 1); paint(winM, i, lit ? Daylight.mixHex(0x39426B, k % 7 === 3 ? 0xFFF0C4 : 0xFFCF70, age) : 0x39426B);
          var s = lit ? 2.1 + 1.6 * Math.sin(age * Math.PI) : 0; put(haloM, i, p.x, p.y, p.z + 0.06, TILT, 0, 0, s, s, s); paint(haloM, i, 0xFFB648, lit ? 0.42 * N * age : 0);
        }
        var share = w.total ? w.lit / w.total : 0, b = doorOf(z).box; if (b) { put(poolM, j, (b.min.x + b.max.x) / 2, 0.24, (b.min.z + b.max.z) / 2 + 1.5, 0, 0, 0, (b.max.x - b.min.x) * 2.3, 1, (b.max.z - b.min.z) * 2.5); paint(poolM, j++, 0xFF9E3D, 0.62 * N * share); }
      });
      Object.keys(stops).forEach(function (id) { var p = stopAt(id); put(poolM, j, p.x, 0.26, p.z + 1, 0, 0, 0, 15, 1, 12); paint(poolM, j++, 0xBFD4FF, 0.34 * N); });
      flush(winM, i); flush(haloM, i); flush(poolM, j); glowDirty = flick;
    }
    function drawBeams() {
      if (!beamM.visible) return; var i = 0, N = light.night;
      Object.keys(buses).forEach(function (id) { var g = buses[id]; if (!g || !g.visible || i > 22) return; var h = g.rotation.y, dx = Math.cos(h), dz = -Math.sin(h);
        put(beamM, i, g.position.x + dx * 7.4, 0.28, g.position.z + dz * 7.4, 0, h, 0, 11, 1, 6.4); paint(beamM, i++, 0xFFE9B0, 0.85 * N);
        put(beamM, i, g.position.x - dx * 3.2, 0.29, g.position.z - dz * 3.2, 0, h, 0, 3.4, 1, 4); paint(beamM, i++, 0xFF4B3A, 0.7 * N); });
      flush(beamM, i);
    }
    function setBuses(mesh, list) { buses = mesh; busList = list; }

    /* ── 풍경(바탕 층) ── */
    var land = new T.Group(); land.name = 'scenery'; scene.add(land);
    var trees = [], trunkM = null, leafM = null, coneM = null, fields = null, clouds = [], glints = null, glintAt = [], bridges = new T.Group(), treeAnim = 0, treeDirty = false; land.add(bridges);
    (function () {
      var flat = function (hex) { return new T.MeshLambertMaterial({ color: hex, flatShading: true }); };
      var tg = new T.CylinderGeometry(0.16, 0.24, 1.2, 5); tg.translate(0, 0.6, 0); trunkM = inst(tg, flat(0xffffff), 420, land, true);
      var lg = new T.IcosahedronGeometry(1.25, 1); lg.scale(1, 0.92, 1); lg.translate(0, 2.05, 0); leafM = inst(lg, flat(0xffffff), 420, land, true);
      var cg = new T.ConeGeometry(1.05, 2.9, 7); cg.translate(0, 2.25, 0); coneM = inst(cg, flat(0xffffff), 420, land, true);
      [trunkM, leafM, coneM].forEach(function (m) { m.receiveShadow = false; });
      glints = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), add(), 90, land); glints.renderOrder = 1;
      var ct = softTexture([[0, 'rgba(24,34,52,.9)'], [0.5, 'rgba(24,34,52,.55)'], [1, 'rgba(24,34,52,0)']]);
      for (var i = 0; i < 4; i++) { var m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: ct, transparent: true, opacity: 0.13, depthWrite: false, fog: false })); m.position.y = 0.5; m.renderOrder = 4; land.add(m); clouds.push({ m: m, w: 34 + i * 7, d: 20 + i * 4, u: i / 4 + 0.07 * i, z: [0.18, 0.62, 0.4, 0.88][i], v: 0.7 + 0.13 * i }); }
    })();
    function fieldTexture(kind) {
      var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; var x = cv.getContext('2d'), base = ['#A9B26B', '#B7A56F', '#8FA765'][kind], row = ['#93A05A', '#A08C58', '#7C9556'][kind];
      x.fillStyle = base; x.fillRect(0, 0, 128, 128); x.fillStyle = row; for (var i = 0; i < 8; i++) x.fillRect(i * 16 + 3, 0, 7, 128); x.strokeStyle = '#8C8354'; x.lineWidth = 6; x.strokeRect(0, 0, 128, 128); return new T.CanvasTexture(cv);
    }
    var fieldMats = null;
    function riverX(z) { var R = sceneDef && sceneDef.river; if (!R || !R.length) return null; var y = z / K, i = clamp(Math.round((y - R[0].y) / (R[1].y - R[0].y)), 0, R.length - 1); return R[i].x * K; }
    function boxDist(b, x, z) { return Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z)); }
    function buildLand() {
      var r = rng(20261227), ids = Object.keys(nodes), boxes = ids.map(function (id) { return doorOf(id).box; }).filter(Boolean);
      function free(x, z, pad) {
        if (boxes.some(function (b) { return boxDist(b, x, z) < pad + 0.9; })) return false;
        if (ids.some(function (id) { var p = c.wp(id); return Math.hypot(p.x - x, p.z - z) < 6 + pad || (Math.abs(p.x - x) < 9 + pad && z - p.z > -1 - pad && z - p.z < 6 + pad); })) return false;
        var rx = riverX(z); return rx == null || Math.abs(rx - x) > 3.2 + pad;
      }
      if (fields) { land.remove(fields); fields.traverse(function (m) { if (m.geometry) m.geometry.dispose(); }); }
      fields = new T.Group(); land.add(fields); fieldMats = fieldMats || [0, 1, 2].map(function (k) { return new T.MeshLambertMaterial({ map: fieldTexture(k), color: 0xd8d8d8 }); });
      var spotsF = [];
      for (var f = 0; f < 160 && spotsF.length < 9; f++) {
        var fx0 = bounds.minX - 8 + r() * (bounds.maxX - bounds.minX + 16), fz = bounds.minZ - 4 + r() * (bounds.maxZ - bounds.minZ + 8), wd = 7 + r() * 4, dp = 5 + r() * 3;
        if (!free(fx0, fz, Math.max(wd, dp) * 0.56) || spotsF.some(function (q) { return Math.abs(q.x - fx0) < (q.w + wd) / 2 + 1 && Math.abs(q.z - fz) < (q.d + dp) / 2 + 1; })) continue;
        spotsF.push({ x: fx0, z: fz, w: wd, d: dp }); var n2 = 1 + Math.floor(r() * 2);
        for (var g = 0; g < n2; g++) { var m = new T.Mesh(new T.PlaneGeometry(wd / n2 - 0.4, dp).rotateX(-Math.PI / 2), fieldMats[Math.floor(r() * 3)]); m.position.set(fx0 + (g - (n2 - 1) / 2) * (wd / n2), 0.05, fz); m.receiveShadow = true; m.name = 'field'; fields.add(m); }
      }
      trees = [];
      for (var tz = bounds.minZ - 22; tz < bounds.maxZ + 22; tz += 4.1) for (var tx = bounds.minX - 26; tx < bounds.maxX + 26; tx += 4.1) {
        var clump = Math.sin(tx * 0.13 + 1.7) * Math.cos(tz * 0.17 - 0.6) + Math.sin(tx * 0.05 - tz * 0.08) * 0.7, x = tx + (r() - 0.5) * 3.6, z = tz + (r() - 0.5) * 3.6, keep = r();
        if (keep > 0.17 + clump * 0.34 || trees.length >= 400 || !free(x, z, 0.8) || spotsF.some(function (q) { return Math.abs(q.x - x) < q.w / 2 + 1 && Math.abs(q.z - z) < q.d / 2 + 1; })) continue;
        trees.push({ x: x, z: z, s: 0.72 + r() * 0.5, cone: r() < 0.36, hue: Math.floor(r() * 4), h: r() * 6.28, on: 1, now: 1 });
      }
      glintAt = []; if (sceneDef.river && sceneDef.river.length) for (var q2 = 0; q2 < 80; q2++) { var gz = bounds.minZ - 14 + r() * (bounds.maxZ - bounds.minZ + 28); glintAt.push({ x: riverX(gz) + (r() - 0.5) * 2.7, z: gz, p: r() * 6.28, v: 0.6 + r() }); }
      treeDirty = true;
    }
    var LEAF = [0x8FAE74, 0x7FA06C, 0xA3B77B, 0x759468];
    function drawTrees(now) {
      var a = 0, b = 0, n = 0, busy = false;
      trees.forEach(function (t, i) {
        if (tier === 'low' && i % 2) return; // 낮은 단계는 나무 절반
        if (t.now !== t.on) { var step = c.reduced() ? 1 : 0.09; t.now += clamp(t.on - t.now, -step, step); if (Math.abs(t.on - t.now) < 0.001) t.now = t.on; else busy = true; }
        if (t.now <= 0.01) return; var s = t.s * (t.now < 1 ? ease(t.now) : 1);
        put(trunkM, n, t.x, 0, t.z, 0, t.h, 0, s, s, s); paint(trunkM, n++, 0x8A7560);
        if (t.cone) { put(coneM, a, t.x, 0, t.z, 0, t.h, 0, s, s, s); paint(coneM, a++, LEAF[t.hue], 0.9); } else { put(leafM, b, t.x, 0, t.z, 0, t.h, 0, s, s, s); paint(leafM, b++, LEAF[t.hue]); }
      });
      flush(trunkM, n); flush(coneM, a); flush(leafM, b); return busy;
    }
    function segDist(x, z, p, q) { var dx = q.x - p.x, dz = q.z - p.z, f = clamp(((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - p.x - f * dx, z - p.z - f * dz); }
    function roadsBuilt(list, routes) {
      edges = list; if (!bounds) return; var road = root.PB.BusMotion ? root.PB.BusMotion.road.halfWidth * K : 1.9, segs = list.map(function (e) { return [c.wp(e[0]), c.wp(e[1])]; });
      trees.forEach(function (t) { t.on = segs.some(function (s) { return segDist(t.x, t.z, s[0], s[1]) < road + 1.9; }) || Object.keys(stops).some(function (id) { var p = stopAt(id); return Math.hypot(p.x - t.x, p.z - t.z) < 6.4; }) ? 0 : 1; }); treeDirty = true;
      // 강을 건너는 길에는 다리 난간
      while (bridges.children.length) { var o = bridges.children.pop(); o.geometry.dispose(); }
      if (sceneDef.river && sceneDef.river.length) segs.forEach(function (s) {
        for (var i = 1; i < sceneDef.river.length; i++) {
          var p = sceneDef.river[i - 1], q = sceneDef.river[i], ax = p.x * K, az = p.y * K, bx = q.x * K, bz = q.y * K, d1x = s[1].x - s[0].x, d1z = s[1].z - s[0].z, d2x = bx - ax, d2z = bz - az, den = d1x * d2z - d1z * d2x; if (Math.abs(den) < 1e-6) continue;
          var u = ((ax - s[0].x) * d2z - (az - s[0].z) * d2x) / den, v = ((ax - s[0].x) * d1z - (az - s[0].z) * d1x) / den; if (u < 0 || u > 1 || v < 0 || v >= 1) continue;
          var len = Math.hypot(d1x, d1z), ux = d1x / len, uz = d1z / len, cx = s[0].x + d1x * u, cz = s[0].z + d1z * u, sinA = Math.abs(ux * d2z - uz * d2x) / Math.hypot(d2x, d2z), L = clamp(4.6 / Math.max(0.35, sinA), 5, 11), ang = -Math.atan2(uz, ux);
          [-1, 1].forEach(function (side) { var ox = -uz * side * (road + 0.35), oz = ux * side * (road + 0.35);
            var rail = new T.Mesh(new T.BoxGeometry(L, 0.18, 0.22), bridgeMat); rail.position.set(cx + ox, 1.0, cz + oz); rail.rotation.y = ang; rail.castShadow = true; bridges.add(rail);
            var curb = new T.Mesh(new T.BoxGeometry(L + 0.8, 0.34, 0.5), bridgeMat); curb.position.set(cx + ox, 0.17, cz + oz); curb.rotation.y = ang; curb.castShadow = true; bridges.add(curb);
            for (var k = -2; k <= 2; k++) { var post = new T.Mesh(new T.BoxGeometry(0.22, 1.05, 0.26), bridgeMat); post.position.set(cx + ox + ux * k * L / 4.2, 0.55, cz + oz + uz * k * L / 4.2); post.rotation.y = ang; bridges.add(post); } });
        }
      });
      paintRoutes(routes || []); c.touch();
    }
    var bridgeMat = new T.MeshLambertMaterial({ color: 0xE2DCCB });

    /* ── 동행 카메라에서만 보이는 것(layer 1) ── */
    var rideGroup = new T.Group(); rideGroup.name = 'ride-only'; scene.add(rideGroup); var stripes = new T.Group(), signs = new T.Group(), hills = new T.Group(); rideGroup.add(stripes); rideGroup.add(signs); rideGroup.add(hills);
    var sky = new T.Mesh(new T.SphereGeometry(520, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: { top: { value: new T.Color(0x5DA6DF) }, horizon: { value: new T.Color(0xDCEFF6) }, night: { value: 0 }, sunDir: { value: new T.Vector3(0, 1, 0) }, sunColor: { value: new T.Color(0xffffff) }, time: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec3 d; uniform vec3 top, horizon, sunDir, sunColor; uniform float night, time;' +
        'float h(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }' +
        'float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); float a=h(vec3(i,1.)), b=h(vec3(i+vec2(1,0),1.)), c=h(vec3(i+vec2(0,1),1.)), e=h(vec3(i+vec2(1,1),1.)); return mix(mix(a,b,f.x),mix(c,e,f.x),f.y); }' +
        'void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(horizon, top, pow(smoothstep(0.,.62,y), .8));' +
        'float s=max(dot(v, normalize(vec3(sunDir.x, sunDir.y*.55, -abs(sunDir.z)))),0.); c+=sunColor*(pow(s,90.)*.9*(1.-night*.55)+pow(s,7.)*.20*(1.-night*.8));' +
        'vec2 q=v.xz/(y+.18)*1.7+vec2(time*.012,0.); float cl=n2(q)*.55+n2(q*2.3)*.3+n2(q*5.1)*.15; cl=smoothstep(.52,.86,cl)*smoothstep(.02,.22,y); c=mix(c, mix(vec3(1.), horizon, .35)*(1.-night*.72), cl*.72);' +
        'vec3 g=floor(v*150.); float st=step(.9965,h(g))*smoothstep(.05,.3,y)*night*(1.-cl); c+=vec3(.9,.95,1.)*st*(.55+.45*sin(time*2.+h(g+1.)*40.)); gl_FragColor=vec4(c,1.); }' }));
    sky.renderOrder = -100; sky.frustumCulled = false; rideGroup.add(sky);
    function toRide(o) { o.traverse(function (m) { m.layers.set(RIDE); }); }
    function buildRide() {
      while (signs.children.length) { var s = signs.children.pop(); s.material.map.dispose(); s.material.dispose(); }
      Object.keys(nodes).forEach(function (id) {
        var cv = document.createElement('canvas'), x = cv.getContext('2d'), name = nodes[id].name, F = '700 44px Pretendard, "Malgun Gothic", sans-serif'; x.font = F; var w = Math.ceil(x.measureText(name).width) + 56; cv.width = w; cv.height = 76; x.font = F;
        x.fillStyle = 'rgba(255,255,255,.96)'; round(x, 2, 2, w - 4, 72, 36); x.fill(); x.fillStyle = '#1A1D24'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(name, w / 2, 40);
        var sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), depthWrite: false, fog: false })); sp.scale.set(w / 76 * 1.5, 1.5, 1); sp.userData.node = id; signs.add(sp);
      });
      if (!hills.children.length) { var r = rng(77); for (var i = 0; i < 46; i++) { var a = i / 46 * Math.PI * 2, far = 120 + r() * 95, m = new T.Mesh(new T.SphereGeometry(1, 14, 8), new T.MeshLambertMaterial({ color: [0x86A070, 0x7A9670, 0x93A97C][i % 3], flatShading: true })); m.scale.set(24 + r() * 26, 7 + r() * 17, 22 + r() * 20); m.position.set(Math.cos(a) * far * 1.25, -2, Math.sin(a) * far); hills.add(m); } }
      toRide(rideGroup);
    }
    function round(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
    // 길 위 노선 색(지도에서는 네트워크층이 그리는 선)
    function paintRoutes(routes) {
      while (stripes.children.length) { var o = stripes.children.pop(); o.geometry.dispose(); o.material.dispose(); }
      var by = {}; routes.forEach(function (r) { for (var i = 1; i < r.route.nodes.length; i++) { var a = r.route.nodes[i - 1], b = r.route.nodes[i]; if (!nodes[a] || !nodes[b]) continue; var k = a < b ? a + '|' + b : b + '|' + a; (by[k] = by[k] || {})[r.num] = r.color; } });
      Object.keys(by).forEach(function (k) { var e = k.split('|'), a = c.wp(e[0]), b = c.wp(e[1]), cols = Object.keys(by[k]), len = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / len, uz = (b.z - a.z) / len;
        cols.forEach(function (n, i) { var m = new T.Mesh(new T.PlaneGeometry(len - 5, 0.3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: by[k][n] })), off = (i - (cols.length - 1) / 2) * 0.46; m.position.set((a.x + b.x) / 2 - uz * off, 0.2, (a.z + b.z) / 2 + ux * off); m.rotation.y = -Math.atan2(uz, ux); stripes.add(m); }); });
      toRide(stripes);
    }
    // 주요 인물 얼굴(동행 화면의 머리 위)
    var faces = {};
    function face(id) {
      if (faces[id]) return faces[id]; var cv = document.createElement('canvas'); cv.width = cv.height = 128; var tx = new T.CanvasTexture(cv), sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthWrite: false, depthTest: false, fog: false })), im = new Image(); sp.scale.set(1.7, 1.7, 1); sp.layers.set(RIDE); sp.renderOrder = 9; busScene.add(sp);
      im.onload = function () { var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(64, 64, 54, 0, 7); x.clip(); x.drawImage(im, 10, 10, 108, 108); x.restore(); tx.needsUpdate = true; }; im.src = 'assets/art/portrait-' + id + '-calm.webp';
      return (faces[id] = sp);
    }

    /* ── 동행 카메라 ── */
    var cam = new T.PerspectiveCamera(44, 16 / 9, 0.4, 1200); cam.layers.enable(RIDE);
    var ride = null, F = new T.Vector3(), F0 = new T.Vector3(), off = new T.Vector3(8, 5, 8), look = new T.Vector3(), yaw = null, modeKey = '', modeAt = 0, started = false, lastPip = 0, cost = [];
    var wantF = new T.Vector3(), wantO = new T.Vector3(), wantL = new T.Vector3(), pd = {};
    /* 사람과 카메라 사이를 건물·정류장·나무·버스가 막는지. 막히면 가장 가까운 트인 방향으로 돌아간다(0.4초에 한 번만 살핀다) */
    var probe = new T.Raycaster(), from = new T.Vector3(), dir = new T.Vector3(), angle = { key: '', d: 0, at: 0 }, pull = 1, pullTo = 1, pullAt = 0;
    function blockers(skip) { var out = [leafM, coneM]; [zones, null, buses].forEach(function (m, i) { if (i === 1) return Object.keys(stops).forEach(function (id) { out.push(stops[id].group); }); Object.keys(m).forEach(function (id) { if (id !== skip && m[id] && m[id].visible !== false) out.push(m[id]); }); }); return out; }
    function hitAt(x, y, z, ox, oy, oz, list) { from.set(x, y, z); dir.set(ox, oy, oz); var len = dir.length(); probe.set(from, dir.divideScalar(len)); probe.far = len; probe.near = 0.4; var h = probe.intersectObjects(list, true); for (var i = 0; i < h.length; i++) if (h[i].object.visible && !h[i].object.isSprite && !(h[i].object.material && h[i].object.material.visible === false)) return h[i].distance / len; return 1; }
    function openAngle(key, x, z, a, R, up, now) {
      if (angle.key !== key || now - angle.at > 400) {
        var list = blockers(null), clear = function (d) { return Math.min(hitAt(x, 1.5, z, Math.cos(a + d) * R, up - 1.5, Math.sin(a + d) * R, list), hitAt(x, 1, z, Math.cos(a + d + 0.12) * R, up - 1, Math.sin(a + d + 0.12) * R, list)); };
        var keep = angle.key === key ? angle.d : 0, best = clear(keep), pick = keep; angle.at = now;
        if (best < 1) [0.5, -0.5, 1, -1, 1.5, -1.5, 2.1, -2.1, 2.7, -2.7].some(function (d) { var v = clear(d); if (v > best + 0.05) { best = v; pick = d; } return v >= 1; });
        angle.key = key; angle.d = pick;
      }
      return a + angle.d;
    }
    // 지금 이 사람을 어디서 어떻게 볼까
    function aim(id, now) {
      var r = Crowd.resident(crowd, id, crowdT), seg = r.seg, key, turn = c.reduced() ? 0 : now / 1000;
      if (seg && seg.kind === 'ride' && buses[seg.bus]) {
        var g = buses[seg.bus], h = -g.rotation.y; key = 'ride' + seg.bus; if (yaw == null || modeKey !== key) yaw = h; var d = Math.atan2(Math.sin(h - yaw), Math.cos(h - yaw)); yaw += d * (c.reduced() ? 1 : 0.075);
        var dx = Math.cos(yaw), dz = Math.sin(yaw), sway = Math.sin(turn * 0.35) * 2.2; wantF.copy(g.position); wantO.set(-dx * 13.5 - dz * (2.6 + sway), 6.6, -dz * 13.5 + dx * (2.6 + sway)); wantL.set(dx * 7, 1.6, dz * 7);
        if (now - pullAt > 120) { pullAt = now; pullTo = clamp(hitAt(g.position.x, 3, g.position.z, wantO.x, wantO.y - 3, wantO.z, blockers(seg.bus)) * 0.92, 0.62, 1); } pull += (pullTo - pull) * 0.08; wantO.x *= pull; wantO.z *= pull; wantO.y *= 1 + (1 - pull) * 0.35;
      } else if (seg && place(r.actor, seg, crowdT, pd)) {
        key = seg.kind === 'wait' || seg.kind === 'out' ? 'stop' + seg.node : seg.kind + seg.node; var n = c.wp(seg.node), s = seg.kind === 'stuck' || seg.kind === 'in' ? doorOf(seg.node) : stopAt(seg.node), a = Math.atan2(n.z - s.z, n.x - s.x) + 1.2 + Math.sin(turn * 0.16) * 0.3, R = seg.kind === 'in' ? 12 : 10;
        wantF.set(pd.x, 0, pd.z); a = openAngle(key, pd.x, pd.z, a, R, 4.4, now); wantO.set(Math.cos(a) * R, 4.4, Math.sin(a) * R); wantL.set(0, 1.9, 0);
      } else {
        var place0 = r.actor ? (r.next ? r.actor.o : r.actor.d) : Object.keys(nodes)[0], b = doorOf(place0), aa = Math.atan2(b.dz, b.dx) + 0.5 + turn * 0.07; key = 'home' + place0; wantF.set(b.x, 0, b.z); aa = openAngle(key, b.x + b.dx, b.z + b.dz, aa, 19, 9, now); wantO.set(Math.cos(aa) * 19, 9, Math.sin(aa) * 19); wantL.set(-b.dx * 3, 2.4, -b.dz * 3);
      }
      if (key !== modeKey) { F0.copy(F); modeKey = key; modeAt = !started || F0.distanceTo(wantF) > 45 || c.reduced() ? -1e9 : now; started = true; if (modeAt < 0) { off.copy(wantO); look.copy(wantL); } }
      var k = ease((now - modeAt) / 900), sm = c.reduced() ? 1 : 0.09; F.lerpVectors(F0, wantF, k); off.lerp(wantO, sm); look.lerp(wantL, sm);
      cam.position.copy(F).add(off); cam.position.y = Math.max(1.6, cam.position.y); V.copy(F).add(look); cam.lookAt(V); sky.position.copy(cam.position); sky.material.uniforms.time.value = turn;
      signs.children.forEach(function (sp) { var p = stopAt(sp.userData.node), dd = cam.position.distanceTo(p); sp.position.set(p.x, 6.2, p.z); sp.material.opacity = clamp((95 - dd) / 25, 0, 1) * clamp((dd - 11) / 6, 0, 1); sp.visible = sp.material.opacity > 0.02; });
      Object.keys(faces).forEach(function (f) { faces[f].visible = false; }); Object.keys(positions).forEach(function (f) { var q = positions[f], sp = face(f), z = f === id ? 1.5 : 1.1; sp.visible = !(q.bus && f !== id); sp.scale.set(z, z, 1); sp.position.set(q.x, q.y + (q.bus ? 1.3 : 0.7), q.z); });
      ride.seg = seg ? seg.kind : null; ride.bus = seg && seg.kind === 'ride' ? seg.bus : null;
    }
    function renderRide(w, h, asp) {
      var R = c.renderer, fog = light.horizon, near = 55, far = 230; cam.aspect = asp || w / h; cam.updateProjectionMatrix();
      [scene, busScene].forEach(function (s) { s.fog.color.setHex(fog); s.fog.near = near; s.fog.far = far; });
      R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true); R.autoClear = true; R.render(scene, cam); R.autoClear = false; var sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.render(busScene, cam); R.shadowMap.autoUpdate = sm; R.autoClear = true; R.setScissorTest(false);
      [scene, busScene].forEach(function (s) { s.fog.near = 1e5; s.fog.far = 2e5; });
      var sz = R.getSize(new T.Vector2()); R.setViewport(0, 0, sz.x, sz.y);
    }
    /* id = 따라갈 주요 인물, out = 작은 화면 캔버스(없으면 지도 전체). null이면 끔 */
    function setRide(o) {
      if (!o) { ride = null; started = false; modeKey = ''; c.touch(); return; }
      if (!ride || ride.id !== o.id) modeKey = ''; ride = { id: o.id, canvas: o.canvas || null, seg: ride && ride.seg }; c.touch();
    }
    function riding() { return !!(ride && !ride.canvas && crowd && tier !== 'low'); }

    /* ── 한 프레임 ── true = 지도를 다시 그려야 함 */
    var last = 0, shadeAt = 0, ambientAt = 0, slow = 0, frames = 0, lag = 0, dropped = 0;
    function frame(now) {
      var dt = now - last; last = now; if (!bounds) return false; var need = false, running = !!crowd;
      if (stepLight(dt)) need = true;
      // 낮은 단계 운행 중에는 그림자를 1.5초에 한 번만 다시 만든다(건물은 그대로이고 해만 천천히 움직인다)
      var sm = c.renderer.shadowMap; if (running && tier === 'low') { sm.autoUpdate = false; if (now - shadeAt > 1500) { shadeAt = now; sm.needsUpdate = true; } } else if (!sm.autoUpdate) sm.autoUpdate = true;
      if (running) { drawCrowd(now); need = true; }
      else if (plan && (peopleDirty || now < planAnim)) { var busy = drawPlan(now); if (!busy) planAnim = 0; need = true; }
      peopleDirty = false;
      if (treeDirty) { treeDirty = drawTrees(now); need = true; }
      if (glowDirty || flick) { drawGlow(now); need = true; }
      if (light.night > 0.03) drawBeams();
      if (tier !== 'low' && !c.reduced() && (running || now - ambientAt > 80) && !document.hidden) { ambientAt = now; ambient(now); need = true; }
      if (ride && crowd && tier !== 'low') {
        if (!ride.canvas) { aim(ride.id, now); var sz = c.renderer.getSize(new T.Vector2()); renderRide(sz.x, sz.y); }
        else if (now - lastPip > 30 && ride.canvas.isConnected && ride.canvas.offsetParent) { lastPip = now; aim(ride.id, now); pip(); need = true; }
      }
      // 계속 느리면(운행 중 60프레임 평균 90ms 넘음이 잇달아 두 번) 낮은 단계로. 잠깐 바빴던 것일 수 있어 다음 운행에서 한 번만 다시 켜 본다 — 강제 지정(?fx=)이면 그대로
      if (running && !fx && !document.hidden) { if (dt < 500) { slow += dt; frames++; } if (frames >= 60) { lag = slow / frames > 90 ? lag + 1 : 0; if (lag >= 2 && tier !== 'low') { setTier('low'); dropped++; lag = 0; } slow = frames = 0; } }
      return need;
    }
    function pip() {
      var cv = ride.canvas, R = c.renderer, pr = R.getPixelRatio(), sz = R.getSize(new T.Vector2()), w = Math.min(sz.x, cv.width / pr), h = Math.min(sz.y, w * cv.height / cv.width); w = h * cv.width / cv.height;
      renderRide(Math.floor(w), Math.floor(h), cv.width / cv.height); var src = R.domElement; cv.getContext('2d').drawImage(src, 0, src.height - Math.floor(h) * pr, Math.floor(w) * pr, Math.floor(h) * pr, 0, 0, cv.width, cv.height);
    }
    function ambient(now) {
      var W = bounds.maxX - bounds.minX + 120, day = 1 - light.night;
      clouds.forEach(function (q) { var u = (q.u + now * 0.0000105 * q.v) % 1; q.m.position.x = bounds.minX - 60 + u * W; q.m.position.z = bounds.minZ + q.z * (bounds.maxZ - bounds.minZ); q.m.scale.set(q.w, 1, q.d); q.m.material.opacity = 0.15 * day; });
      glintAt.forEach(function (g, i) { var s = Math.max(0, Math.sin(now / 1000 * g.v + g.p)); s = s * s * s; put(glints, i, g.x, 0.06, g.z + (now / 900 * g.v) % 3, 0, 0, 0, 0.5 + s * 1.3, 1, 0.22 + s * 0.2); paint(glints, i, light.night > 0.5 ? 0x9FB6FF : 0xffffff, s * (light.night > 0.5 ? 0.5 : 0.8)); });
      flush(glints, glintAt.length);
    }
    function setTier(t) { tier = t; treeDirty = true; clouds.forEach(function (q) { q.m.visible = t !== 'low'; }); glints.visible = t !== 'low'; [trunkM, leafM, coneM].forEach(function (m) { m.castShadow = t !== 'low'; }); if (t === 'low') ride = null; if (api.onTier) api.onTier(t); c.touch(); }

    function sceneBuilt(def, n, st, zg, bd) {
      sceneDef = def; nodes = n; stops = st; zones = zg; bounds = bd; doors = {}; spots = {}; litAt = {}; buildLand(); buildRide(); peopleDirty = true; glowDirty = true;
    }
    function zoneChanged(id) { delete doors[id]; delete spots[id]; peopleDirty = true; glowDirty = true; }
    var api = { frame: frame, sceneBuilt: sceneBuilt, zoneChanged: zoneChanged, roadsBuilt: roadsBuilt, buses: setBuses, setHour: setHour, setCrowd: setCrowd, setPlan: setPlan, setAi: setAi, setWindows: setWindows, setRide: setRide, riding: riding,
      tier: function () { return tier; }, setTier: setTier, onTier: null,
      door: function (id) { var d = doorOf(id); return c.toScreen(d.x, 2.4, d.z); },
      at: function (id) { var p = positions[id]; return p ? c.toScreen(p.x, p.y, p.z) : null; },
      info: function () { return { tier: tier, people: bodyM.count, trees: trees.length, clearedTrees: trees.filter(function (t) { return !t.on; }).length, windows: winM.count, night: light.night, bridges: bridges.children.length, heights: Object.keys(zones).reduce(function (o, id) { o[id] = +new T.Box3().setFromObject(zones[id]).max.y.toFixed(2); return o; }, {}), ride: ride && { id: ride.id, seg: ride.seg, bus: ride.bus, full: !ride.canvas } }; } };
    setTier(tier); return api;
  }
  root.PB = root.PB || {}; root.PB.World = { create: create };
})(window);
