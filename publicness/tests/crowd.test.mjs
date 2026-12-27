// 마을 사람들·불빛(2026-12-27) — 화면에 보이는 사람이 엔진 기록·대기 숫자·지역별 도착률과 어긋나지 않는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const cfg = require('../js/config.js'), S = require('../js/session.js'), C = require('../js/crowd.js'), L = require('../js/daylight.js'), P = require('../js/run-pace.js'), Sim = require('../js/sim.js'), D = require('../js/demand.js');
const { PLAN } = require('./playtest-1111-plan.cjs');

function put(s, pl) {
  S.beginPlan(s); s.draft.routes = []; s.draft.buses.forEach((b) => { b.routeNum = null; });
  pl.forEach(([nodes, n], i) => { s.draft.routes.push({ num: i + 1, nodes: nodes.slice(), stops: nodes.map(() => true), autoPlaced: true }); for (let k = 0; k < n; k++) { const b = s.draft.buses.find((x) => x.routeNum == null && !x.leased); if (b) b.routeNum = i + 1; } });
}
function day(phase, plan) {
  const s = S.create(cfg); // 기본 세팅
  for (;;) { put(s, s.phase === phase && plan ? plan : PLAN[s.phase - 1]); const r = S.startRun(s); assert.ok(r, s.phase + '단계 출발'); if (s.phase === phase) return { s, res: r }; S.finishRun(s); S.nextPhase(s); }
}
const W = cfg.bus.window;

for (const phase of [1, 2]) test(phase + '단계: 정류장에 서 있는 사람 수 = 지도 대기 숫자(매 분)', () => {
  const { s, res } = day(phase), crowd = C.build(res, W), table = P.waitingTable(res, s.config);
  assert.equal(crowd.actors.length, res.passengers.length);
  for (let t = 0; t <= W; t++) {
    const seen = {};
    crowd.actors.forEach((a) => { const g = C.at(a, t); if (g && g.kind === 'wait') seen[g.node] = (seen[g.node] || 0) + 1; });
    // 환승하는 사람은 내린 순간부터 서 있다(숫자는 갈아탈 준비 1분 뒤부터) — 그 1분만큼만 많을 수 있다
    Object.keys(table).forEach((n) => { const extra = (seen[n] || 0) - table[n][t], moving = res.log.filter((e) => e.type === 'alight' && e.node === n && t >= e.t && t < e.t + s.config.bus.transferMin).length; assert.equal(extra, moving, `${n} t${t}`); });
  }
});

test('버스 안 사람 수 = 엔진 탑승 인원, 자리는 겹치지 않는다', () => {
  const { res } = day(2), crowd = C.build(res, W);
  for (let t = 1; t < W; t += 3) {
    const occ = Sim.occupancyAt(res, t), seen = {}, slots = new Set();
    crowd.actors.forEach((a) => { const g = C.at(a, t); if (!g) return; if (g.kind === 'ride') seen[g.bus] = (seen[g.bus] || 0) + 1; if (g.slot != null) { const k = g.kind + g.node + g.slot; assert.ok(!slots.has(k), '겹친 자리 ' + k + ' t' + t); slots.add(k); } });
    Object.keys(occ).forEach((b) => assert.equal(seen[b] || 0, occ[b], `버스 ${b} t${t}`));
  }
});

test('잇는 노선이 없는 사람은 정류장 줄이 아니라 건물 앞에 하루 끝까지', () => {
  const { res } = day(1, [[['A', 'B'], 2]]), crowd = C.build(res, W);
  const none = res.passengers.filter((p) => p.fail === 'NO_LINK'); assert.ok(none.length > 0);
  none.forEach((p) => { const a = crowd.actors.find((x) => x.id === p.id); assert.equal(C.at(a, p.t).kind, 'stuck'); assert.equal(C.at(a, W).kind, 'stuck'); });
});

test('하루 끝 불빛 = 지역별 도착 기록, 가장 어두운 동네', () => {
  const { s, res } = day(2), l = C.lights(res, W), h = S.finishRun(s);
  assert.deepEqual(l, C.lightsOf(h));
  const sum = C.lightSum(l); assert.equal(sum.total, h.metrics.N); assert.equal(sum.lit, h.metrics.arrived); assert.equal(sum.off, h.metrics.N - h.metrics.arrived);
  assert.equal(C.lightSum({ A: { total: 2, lit: 2 } }).dark, null);
  assert.deepEqual(C.lightSum({ B: { total: 3, lit: 1 }, A: { total: 4, lit: 2 } }).dark, { node: 'A', n: 2 });
});

test('계획 화면 ‘갈 수 있는 사람’ = 엔진의 노선 없음·환승 두 번 판정과 같은 기준', () => {
  const s = S.create(cfg); put(s, PLAN[0]);
  const g = S.graph(s), plan = S.toPlan(s), req = D.base(s.config, 1, s.seed), linked = (o, d) => Sim.structural(g, plan, o, d), r = C.reach(req, linked);
  const res = S.expectedRun(s).result, no = new Set(res.passengers.filter((p) => Sim.noRoute(p) && !p.leg?.startsWith('ret')).map((p) => p.id));
  assert.equal(r.total, req.length); r.list.forEach((x) => assert.equal(!x.ok, no.has(x.id), x.o + x.d));
  const ds = C.desire(req, 'F', linked); assert.equal(ds.reduce((a, x) => a + x.n, 0), req.filter((q) => q.o === 'F').length);
  assert.equal(C.reach(req, () => false).ok, 0);
});

test('동행 카메라가 고르는 사람은 지금 움직이거나 기다리는 주요 인물', () => {
  const { res } = day(2), crowd = C.build(res, W); let cur = null, changes = 0;
  for (let t = 0; t <= W; t += 0.5) { const id = C.pick(crowd, t, cur); if (id) assert.ok(C.resident(crowd, id, t).seg, id + ' t' + t); if (id && id !== cur) changes++; cur = id || cur; }
  assert.ok(changes < 14, '화면이 너무 자주 바뀌지 않는다: ' + changes);
});

test('빛: 계획 화면은 예전 낮 빛, 밤은 어둡고 해는 동쪽에서 뜬다', () => {
  assert.equal(L.PLAN.sunI, 0.55); assert.equal(L.PLAN.hemiI, 0.85);
  assert.equal(L.hour(cfg, 0), 5); assert.equal(L.hour(cfg, W), 23);
  assert.ok(L.at(8).sunDir[0] > 0 && L.at(17).sunDir[0] < 0); assert.equal(L.at(12).night, 0); assert.equal(L.at(23).night, 1);
  for (let h = 5; h < 23; h += 0.1) { const a = L.at(h), b = L.at(h + 0.1); assert.ok(Math.abs(a.hemiI - b.hemiI) < 0.05 && Math.abs(a.sunI - b.sunI) < 0.09, '빛이 튀지 않음 ' + h); assert.ok(a.sun <= 0xffffff && a.sun >= 0); }
});
