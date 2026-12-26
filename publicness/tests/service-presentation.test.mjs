import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const PB={Session:{},Metrics:{},UI:{},App:{won:n=>n+'원'}},context={window:{PB}};
vm.runInNewContext(fs.readFileSync(new URL('../js/ui-economy.js',import.meta.url),'utf8'),context);
const progress=PB.UI.Econ.serviceProgress;
test('service presentation uses supplied target/reward and distinguishes achievement from settlement',()=>{
 const c={label:'외곽',need:9,stops:12,amount:17000,met:true};
 assert.equal(progress(c,3,'pending').text,'외곽 · 3/9회 · 보상 17000원');
 assert.equal(progress(c,9,'pending').text,'외곽 · 9/9회 · 달성');
 assert.equal(progress(c,12,'paid').text,'외곽 · 9/9회 · +17000원 지급');
 assert.match(progress(c,12,'paid').title,/정차 12회/);
 assert.match(progress(c,12,'expected').text,/예상 9\/9회 · 보상 17000원 · 달성 예상/);
 assert.doesNotMatch(progress({...c,met:false},8,'paid').text,/지급/);
 assert.equal(c.stops,12);assert.equal(c.amount,17000);
});
// 2026-12-09 지도 배지 한 줄: 숫자만 → 계획 중 달성 예상 ‘N/N ✓’(금액 없음) → 실제로 채우면 ‘✓ +금액’. 금액은 c.amount에서
test('map badge: one short line, reward amount only after the real Nth stop',()=>{
 const c={label:'외곽',need:6,stops:10,amount:20000,met:true},short=PB.UI.Econ.shortWon;
 assert.equal(short(20000),'2만');assert.equal(short(15000),'1.5만');assert.equal(short(100000),'10만');assert.equal(short(8000),'8000원');assert.equal(short(12345),'12345원');
 assert.equal(progress(c,0,'expected').badge,'0/6');assert.equal(progress(c,4,'expected').badge,'4/6');
 const exp=progress(c,10,'expected');assert.equal(exp.badge,'6/6 ✓');assert.equal(exp.paid,false);assert.equal(exp.done,true);assert.equal(exp.reserve,'6/6 ✓');assert.doesNotMatch(exp.badge,/원|만/);
 assert.equal(progress(c,5,'pending').badge,'5/6');assert.equal(progress(c,5,'pending').paid,false);assert.equal(progress(c,5,'pending').reserve,'✓ +2만');
 const run=progress(c,6,'pending');assert.equal(run.badge,'✓ +2만');assert.equal(run.paid,true);assert.equal(run.goal,'6/6 ✓');
 assert.equal(progress(c,10,'paid').badge,'✓ +2만');assert.equal(progress({...c,stops:4,met:false},4,'paid').badge,'4/6');assert.equal(progress({...c,stops:4,met:false},4,'paid').paid,false);
 assert.equal(progress({...c,amount:17000},9,'paid').badge,'✓ +1.7만');
 // 자세한 글(title·재정 상세 목록)은 예전 그대로
 assert.equal(progress(c,4,'expected').text,'외곽 · 예상 4/6회 · 보상 20000원');assert.equal(progress(c,10,'expected').title,'외곽 · 예상 정차 10회 / 목표 6회 · 보상 20000원 · 달성 예상');
});
