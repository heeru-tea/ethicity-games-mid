/*
 * 마을 사람들(2026-12-27) — 엔진 결과(승객 기록·로그)를 ‘지금 이 사람이 어디서 무엇을 하고 있나’로 바꾸는 순수 함수.
 * 화면(js/world.js·js/ui-ride.js·js/night-map.js)만 쓰고, 엔진·점수·재정에는 아무 영향이 없다. 새로 지어낸 사람은 없다: 사람 하나 = 이동 요청 하나.
 *
 * 한 사람의 하루 = 이어지는 구간(segs, t0 ≤ t < t1)
 *   out   집·건물에서 정류장으로 걸어감(요청 직전, 보여 주기만)
 *   wait  정류장에서 기다림(slot = 줄 자리 번호)
 *   ride  버스 안(bus)
 *   in    목적지 건물로 걸어 들어감(도착 직후, 보여 주기만)
 *   stuck 잇는 노선이 없거나 두 번 갈아타야 해서 떠나지 못함 — 정류장 대기 숫자에 세지 않으므로 정류장이 아니라 건물 앞에 서 있음
 */
(function (root) {
  'use strict';
  var WALK = 2.4; // 걸어 나오고 들어가는 시간(엔진 분) — 화면 표시용

  function noRoute(p) { return p.fail === 'NO_LINK' || p.fail === 'TOO_MANY_TRANSFERS'; }

  // 같은 정류장에 겹치지 않게: 먼저 온 사람부터 빈 자리 중 가장 앞자리
  function giveSlots(list) {
    var byNode = {};
    list.forEach(function (s) { (byNode[s.node] = byNode[s.node] || []).push(s); });
    Object.keys(byNode).forEach(function (n) {
      var used = [];
      byNode[n].sort(function (a, b) { return a.t0 - b.t0 || a.pid - b.pid; }).forEach(function (s) {
        var k = 0; while (used[k] != null && used[k] > s.t0) k++;
        used[k] = s.t1; s.slot = k;
      });
    });
  }

  function build(result, W) {
    var logs = {}, waits = [], stucks = [];
    result.log.forEach(function (e) { if (e.pid == null) return; if (e.type === 'board' || e.type === 'alight' || e.type === 'arrive') (logs[e.pid] = logs[e.pid] || []).push(e); });
    var actors = result.passengers.map(function (p) {
      var a = { id: p.id, o: p.o, d: p.d, t: p.t, resident: p.residentId || null, leg: p.leg || null, elder: !!p.elder, arriveT: p.arriveT == null ? null : p.arriveT, fail: p.fail || null, segs: [] };
      var evs = logs[p.id] || [], at = p.o, from = p.t, end = W + 1e-6;
      function seg(kind, t0, t1, extra) { var s = { kind: kind, t0: t0, t1: t1, pid: p.id }; for (var k in extra) s[k] = extra[k]; a.segs.push(s); return s; }
      seg('out', p.t - WALK, p.t, { node: p.o });
      var riding = false;
      evs.forEach(function (e) {
        if (e.type === 'board') { waits.push(seg('wait', from, e.t, { node: at, bus: e.bus })); from = e.t; riding = true; a.lastBus = e.bus; }
        else { seg('ride', from, e.t, { bus: e.bus, node: at, to: e.node }); from = e.t; at = e.node; riding = false; if (e.type === 'arrive') { seg('in', e.t, e.t + WALK, { node: at }); from = null; } }
      });
      if (from != null) {
        if (riding) seg('ride', from, end, { bus: a.lastBus, node: at, to: null });
        // 운행 중 노선이 바뀌어 잇는 길이 없어진 사람은 그 자리에 남는다(정류장 대기 줄이 아니라 건물 앞)
        else if (noRoute(p)) { var ns = p.noRouteT != null && p.noRouteT > from ? p.noRouteT : from; if (ns > from) waits.push(seg('wait', from, ns, { node: at })); stucks.push(seg('stuck', ns, end, { node: at })); }
        else waits.push(seg('wait', from, end, { node: at }));
      }
      a.end = a.segs[a.segs.length - 1].t1;
      return a;
    });
    giveSlots(waits); giveSlots(stucks);
    return { actors: actors, W: W };
  }

  // t에 이 사람이 있는 구간(없으면 null = 아직 안 나왔거나 이미 들어감)
  function at(actor, t) {
    if (t < actor.segs[0].t0 || t >= actor.end) return null;
    for (var i = actor.segs.length - 1; i >= 0; i--) if (t >= actor.segs[i].t0) return t < actor.segs[i].t1 ? actor.segs[i] : null;
    return null;
  }

  // 기다림이 기준(주요 인물 대기 기준, 4시간 3분)의 몇 할인가 0~1. 버스 안·걷는 중은 0
  function mood(seg, t, maxWait) { return seg && seg.kind === 'wait' && maxWait ? Math.max(0, Math.min(1, (t - seg.t0) / maxWait)) : 0; }

  /* 불빛: 출발한 동네마다 이동 요청 하나 = 창 하나. t까지 도착했으면 켜진 창, 아니면 꺼진 창.
   * 지역별 도착률(Metrics zones[z] = N·arrived, 출발지 기준)과 하루 끝(t = W)에서 같은 수 */
  function lights(result, t) {
    var out = {};
    result.passengers.forEach(function (p) { var z = out[p.o] = out[p.o] || { total: 0, lit: 0 }; z.total++; if (p.arriveT != null && p.arriveT <= t) z.lit++; });
    return out;
  }
  // 저장된 기록(history entry)의 지역 표에서 같은 불빛
  function lightsOf(entry) { var out = {}, Z = entry.metrics.zones; Object.keys(Z).forEach(function (z) { if (Z[z].N) out[z] = { total: Z[z].N, lit: Z[z].arrived }; }); return out; }
  // 켜진 창·꺼진 창 합과 꺼진 창이 가장 많은 동네(없으면 null, 같으면 정류장 순)
  function lightSum(map) {
    var total = 0, lit = 0, dark = null;
    Object.keys(map).sort().forEach(function (z) { var d = map[z].total - map[z].lit; total += map[z].total; lit += map[z].lit; if (d > 0 && (!dark || d > dark.n)) dark = { node: z, n: d }; });
    return { total: total, lit: lit, off: total - lit, dark: dark };
  }

  /* 계획 화면: 이번 단계 이동 요청 하나하나가 지금 계획으로 갈 수 있나 — 엔진과 같은 판정(Sim.structural: 버스가 있는 노선, 환승 한 번까지).
   * 시간 안에 도착하는지는 보지 않는다(그건 출발해 봐야 안다) */
  function reach(requests, linked) {
    var memo = {}, n = 0, byNode = {};
    var list = requests.map(function (q) {
      var k = q.o + '>' + q.d; if (!(k in memo)) memo[k] = !!linked(q.o, q.d);
      var z = byNode[q.o] = byNode[q.o] || { total: 0, ok: 0 }; z.total++; if (memo[k]) { n++; z.ok++; }
      return { id: q.id, o: q.o, d: q.d, resident: q.residentId || null, ok: memo[k] };
    });
    return { list: list, ok: n, total: requests.length, byNode: byNode };
  }
  // 한 정류장에서 나가는 이동(희망선): 목적지별 건수(많은 순)와 지금 이어지는지
  function desire(requests, node, linked) {
    var n = {}; requests.forEach(function (q) { if (q.o === node) n[q.d] = (n[q.d] || 0) + 1; });
    return Object.keys(n).map(function (d) { return { to: d, n: n[d], ok: !!linked(node, d) }; }).sort(function (a, b) { return b.n - a.n || (a.to < b.to ? -1 : 1); });
  }

  /* 동행 카메라가 혼자 고를 때: 지금 이야기가 있는 주요 인물. 버스 안 > 오래 기다리는 중 > 걷는 중 > 떠나지 못함. 지금 보던 사람은 조금 우대해 화면이 자주 바뀌지 않게 */
  function pick(crowd, t, current) {
    var best = null;
    crowd.actors.forEach(function (a) {
      if (!a.resident) return; var s = at(a, t); if (!s) return;
      var v = s.kind === 'ride' ? 5 : s.kind === 'wait' ? 3 + Math.min(1.5, (t - s.t0) / 12) : s.kind === 'stuck' ? 1 + Math.min(1, (t - s.t0) / 40) : 2;
      if (a.resident === current) v += 2.2;
      if (!best || v > best.v) best = { v: v, id: a.resident };
    });
    return best ? best.id : null;
  }
  // 한 주요 인물의 지금 구간(왕복 두 건 중). 없으면 다음에 나올 이동 또는 마지막으로 끝난 이동
  function resident(crowd, id, t) {
    var mine = crowd.actors.filter(function (a) { return a.resident === id; }).sort(function (a, b) { return a.t - b.t; }), next = null, last = null;
    for (var i = 0; i < mine.length; i++) { var s = at(mine[i], t); if (s) return { actor: mine[i], seg: s }; if (mine[i].segs[0].t0 > t) next = next || mine[i]; else last = mine[i]; }
    return { actor: next || last, seg: null, next: !!next };
  }

  var api = { WALK: WALK, build: build, at: at, mood: mood, lights: lights, lightsOf: lightsOf, lightSum: lightSum, reach: reach, desire: desire, pick: pick, resident: resident };
  root.PB = root.PB || {}; root.PB.Crowd = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
