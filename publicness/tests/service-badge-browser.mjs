// 2026-12-09 지도 공공서비스 배지 한 줄(표시만) — 헤드리스 Edge, 2D 지도. 브라우저 검사는 한 번에 하나(D:\Works\.browser-test.lock).
//  A 1069×969 새 게임: 1단계 배지 ‘0/6’ 한 줄(보상 줄 없음) · 첫 노선 안내가 닫힌 뒤 말풍선 ‘하루 6번 서면 +20,000원’ 한 번(seenTips.serviceBadge) · 새로고침 → 이어하기 뒤 안 나옴
//  B 도움말: 규칙 표·‘처음 안내 다시 보기’에 같은 문장
//  C 계획 1~5단계: ‘n/6’ · 달성 예상 ‘6/6 ✓’(연한 초록, 보상 금액 없음) · title·고리 aria-label 예전 그대로 · 재정 상세 문장 그대로 · 이름표 겹침 0
//  D 1단계 운행: 6번째 정차 전 ‘n/6’ → 그 순간 배지 위 ‘+20,000원’(약 1초, 지도 틀 안) → ‘✓ +2만’ 고정 · ‘끝까지’ 건너뛰면 결과 지도도 ‘✓ +2만’ · 종료 정산 문장 그대로
//  E 움직임 줄이기: 떠오르는 효과 없이 바로 ‘✓ +2만’
//  F 5단계 운행·결과·학기 마무리 지도: 달성한 곳 ‘✓ +2만’
//  G 예전 seenTips(serviceBadge 없음): 말풍선이 한 번 뜨고 옛 키는 그대로
//  H 390×844: 한 줄 배지 · 겹침 수치
// 스크린샷: tests/_shot-svc-*.png (gitignore)
import {createRequire} from 'node:module';import assert from 'node:assert/strict';import {startServer} from './serve.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'D:/Works/token_economy/node_modules/playwright'),{PLAN}=require('./playtest-1111-plan.cjs');
const server=await startServer(0),base=`http://127.0.0.1:${server.address().port}/publicness/?no3d=1`,SHOT='publicness/tests/_shot-svc-',KEY='ethicity.publicness.seenTips';
const TIP='하루 6번 서면 +20,000원',ALLSEEN={bus:true,cut:true,service:true,transfer:true,phaseCost:true,subsidy:true,lease:true,finance:true,wait:true,river:true,fix:true,serviceBadge:true};
const report={};let browser;
// 지도 이름표·배지 자리와 겹침(px²)
const measure=()=>{const R=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};},ov=(a,b)=>Math.round(Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)));
 const stage=R(document.querySelector('#stage')),labs=[...document.querySelectorAll('#net-layer .net-label')].filter(e=>e.getBoundingClientRect().width).map(e=>{const b=e.querySelector('.net-service');return{id:e.dataset.node,name:e.firstChild.textContent,r:R(e),svc:b&&{text:b.textContent,cls:b.className,title:b.title,r:R(b),bg:getComputedStyle(b).backgroundColor,lines:Math.round(b.getBoundingClientRect().height/parseFloat(getComputedStyle(b).lineHeight)),reward:b.querySelectorAll('.service-reward').length}};});
 const pairs=[],badgeHits=[];labs.forEach((a,i)=>labs.forEach((b,j)=>{if(j>i&&ov(a.r,b.r)>0)pairs.push(a.name+'×'+b.name+'='+ov(a.r,b.r));if(a!==b&&a.svc&&ov(a.svc.r,b.r)>0)badgeHits.push(a.name+' 배지×'+b.name+'='+ov(a.svc.r,b.r));}));
 const chips=[...document.querySelectorAll('#route-buses .route-bus')].filter(e=>e.getBoundingClientRect().width),chipHits=[];labs.filter(l=>l.svc).forEach(l=>chips.forEach(c=>{if(ov(l.svc.r,R(c))>0)chipHits.push(l.name+' 배지×'+c.id+'='+ov(l.svc.r,R(c)));}));
 const out=labs.filter(l=>l.r.x<stage.x-1||l.r.y<stage.y-1||l.r.x+l.r.w>stage.x+stage.w+1||l.r.y+l.r.h>stage.y+stage.h+1).map(l=>l.name);
 const svc={};labs.filter(l=>l.svc).forEach(l=>{svc[l.id]={name:l.name,text:l.svc.text,cls:l.svc.cls,title:l.svc.title,w:Math.round(l.svc.r.w),h:Math.round(l.svc.r.h),bg:l.svc.bg,lines:l.svc.lines,reward:l.svc.reward};});
 const near=(a,b)=>{const A=labs.find(l=>l.name.indexOf(a)===0),B=labs.find(l=>l.name.indexOf(b)===0);if(!A||!B)return null;const dx=Math.max(A.r.x-(B.r.x+B.r.w),B.r.x-(A.r.x+A.r.w),0),dy=Math.max(A.r.y-(B.r.y+B.r.h),B.r.y-(A.r.y+A.r.h),0);return{overlap:ov(A.r,B.r),gap:Math.round(Math.hypot(dx,dy))};};
 return{svc,pairs,badgeHits,chipHits,out,far:{'외곽 마을↔대학교':near('외곽 마을','대학교'),'병원↔신도시':near('병원','신도시')},rings:[...document.querySelectorAll('.minimal-service')].map(e=>e.getAttribute('aria-label'))};};
const brief=m=>({배지:Object.values(m.svc).map(v=>`${v.name} “${v.text}” ${v.w}×${v.h}`),이름표겹침:m.pairs,배지가덮은이름표:m.badgeHits,배지가덮은노선칩:m.chipHits,틀밖:m.out,거리:m.far});
// 무난한 노선(tests/playtest-1111-plan.cjs)으로 ph단계 계획 화면까지
const toPlan=(page,ph)=>page.evaluate(({PLAN,ph})=>{const S=PB.Session,s=PB.App.s;const choose=()=>{if(s.phase===3)PB.Choices.set(s,'petition','choice','reflect');if(s.phase===4)PB.Choices.set(s,'elder','choice','keep');};
  const lay=()=>{S.beginPlan(s);s.draft.routes=[];s.draft.buses.forEach(b=>b.routeNum=null);PLAN[s.phase-1].forEach(([nodes,n],i)=>{s.draft.routes.push({num:i+1,nodes:nodes.slice(),stops:nodes.map(()=>true),autoPlaced:true});for(let k=0;k<n;k++){const b=s.draft.buses.filter(x=>x.routeNum==null)[0];if(b)b.routeNum=i+1;}});choose();};
  if(s.stage==='run'){S.finishRun(s);}if(s.stage==='result')S.nextPhase(s);
  while(s.phase<ph){lay();S.startRun(s);S.finishRun(s);S.nextPhase(s);}
  lay();s.tutorialSeen=true;PB.App.go('plan');document.querySelectorAll('dialog[open]').forEach(d=>d.close());window.dispatchEvent(new Event('resize'));},{PLAN,ph});
const expectPlan=(page)=>page.evaluate(()=>PB.UI.Econ.plan(PB.App.s).k.service.map(c=>({id:c.id,label:c.label,stops:c.stops,need:c.need})));
const closeStory=async page=>{for(let i=0;i<30&&await page.locator('#goal-intro').evaluate(d=>d.open);i++){await page.keyboard.press('Escape');await page.waitForTimeout(60);}};
// 운행을 병원 6번째 정차 직전에서 시작하고, 배지·떠오르는 금액을 50ms마다 적는다
// (하루 중간에 6번째 정차가 오게 버스 두 대를 병원 노선 하나에 — 무난한 노선은 병원 6번째 정차가 하루 끝이라 ‘그 뒤’를 볼 틈이 없다)
const armRun=(page,node)=>page.evaluate((node)=>{const s=PB.App.s;s.draft.routes=[{num:1,nodes:['D','A','G'],stops:[true,true,true],autoPlaced:true}];s.draft.buses.forEach(b=>b.routeNum=1);PB.Session.startRun(s);const res=s.current.result,ts=[];res.timelines.forEach(tl=>tl.visits.forEach(v=>{if(v.kind==='stop'&&v.node===node)ts.push(v.t);}));ts.sort((a,b)=>a-b);
  const need=s.config.finance.service.minStops,t6=ts[need-1];s.runCursor=Math.max(0,Math.floor(t6)-2);window.__svc={t6,total:ts.length,log:[]};
  window.__svcTimer=setInterval(()=>{const rs=PB.UI.runState&&PB.UI.runState();if(!rs||document.body.dataset.screen!=='run')return;const b=document.querySelector('#net-layer .net-label[data-node="'+node+'"] .net-service'),p=document.querySelector('.service-pop[data-node="'+node+'"]'),st=document.querySelector('#stage').getBoundingClientRect(),pr=p&&p.getBoundingClientRect();
   const count=ts.filter(t=>t<=rs.tf).length;window.__svc.log.push({at:Math.round(performance.now()),tf:Math.round(rs.tf*100)/100,count,text:b?b.textContent:null,cls:b?b.className:'',pop:p?p.textContent:null,inside:pr?pr.left>=st.left&&pr.right<=st.right&&pr.top>=st.top&&pr.bottom<=st.bottom:null,popTop:pr&&b?Math.round(b.getBoundingClientRect().top-pr.bottom):null});},50);
  PB.App.go('run');return window.__svc.t6;},node);
try{
 browser=await chromium.launch({channel:'msedge',headless:true});
 // ── A·B·C·D·F: 1069×969, 보통 움직임 ──
 const ctx=await browser.newContext({viewport:{width:1069,height:969}}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);await page.evaluate(()=>localStorage.clear());await page.reload();
 await page.locator('#btn-start').click();await page.locator('#btn-goal-start').click();await page.waitForFunction(()=>document.body.dataset.screen==='plan');
 await page.locator('#first-coach').waitFor();await page.waitForTimeout(1500);
 assert.equal(await page.locator('#service-coach').count(),0,'첫 노선 안내가 떠 있는 동안은 배지 안내를 미룸');
 let m=await page.evaluate(measure);report['1069 1단계 계획(빈 지도)']=brief(m);
 assert.deepEqual(Object.keys(m.svc).sort(),['D','F'],'1단계 배지 = 병원·외곽 마을');
 for(const v of Object.values(m.svc)){assert.equal(v.text,'0/6');assert.equal(v.reward,0,'보상 줄 없음');assert.equal(v.lines,1,'한 줄');assert.ok(v.h<=20&&v.w<=50,'작은 배지 '+v.w+'×'+v.h);assert.match(v.title,/예상 정차 0회 \/ 목표 6회 · 보상 20,000원/,'title은 예전 그대로');assert.doesNotMatch(v.cls,/done|paid/);}
 assert.deepEqual(m.rings.sort(),['병원 공공서비스 0/6회 정차','외곽 마을 공공서비스 0/6회 정차'],'고리 aria-label 그대로');
 await page.screenshot({path:SHOT+'1069-plan1-empty.png'});
 await page.locator('#first-coach-close').click();await page.locator('#service-coach').waitFor({timeout:3000});
 assert.equal(await page.locator('#service-coach-text').innerText(),TIP);
 assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).serviceBadge,KEY),true,'seenTips에 저장');
 const bub=await page.evaluate(()=>{const R=e=>e.getBoundingClientRect(),b=R(document.querySelector('#service-coach')),st=R(document.querySelector('#stage')),hit=r=>Math.max(0,Math.min(b.right,r.right)-Math.max(b.left,r.left))*Math.max(0,Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top));
  return{w:Math.round(b.width),h:Math.round(b.height),inside:b.left>=st.left&&b.right<=st.right&&b.top>=st.top&&b.bottom<=st.bottom,labels:[...document.querySelectorAll('#net-layer .net-label')].filter(e=>hit(R(e))>0).map(e=>e.textContent),faces:[...document.querySelectorAll('#map-people .map-person')].filter(e=>hit(R(e))>0).length,ring:getComputedStyle(document.querySelector('.net-service')).boxShadow};});
 report['말풍선']=bub;assert.ok(bub.inside,'말풍선이 지도 틀 안');assert.deepEqual(bub.labels,[],'말풍선이 이름표를 안 가림');assert.equal(bub.faces,0,'말풍선이 얼굴을 안 가림');
 await page.screenshot({path:SHOT+'1069-plan1-bubble.png'});
 await page.locator('#service-coach-close').click();assert.equal(await page.locator('#service-coach').count(),0);
 await page.evaluate(()=>PB.App.render());await page.waitForTimeout(600);assert.equal(await page.locator('#service-coach').count(),0,'한 번만');
 await page.reload();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.body.dataset.screen==='plan');await page.waitForTimeout(1800);
 assert.equal(await page.locator('#service-coach').count(),0,'새로고침 뒤 안 나옴');assert.equal(await page.locator('.net-service').count(),2,'이어하기 뒤 배지 그대로');
 // B 도움말
 await page.locator('#btn-help').click();assert.equal(await page.locator('#help-service-text').innerText(),TIP,'도움말 첫 화면 아이콘 칸에 같은 문장');assert.ok(await page.locator('#help-service').isVisible());assert.ok((await page.locator('#help-rules').textContent()).includes(TIP+'. 외곽 마을·병원 — 실제로 달리는 버스가 운행 시간 안에 6회 이상 정차하면 곳마다 20,000원'),'규칙 표(자세히 보기)에도 같은 문장 + 예전 설명 그대로');
 await page.evaluate(()=>{document.querySelector('#minimal-tip-help').open=true;});await page.waitForTimeout(150);
 assert.ok((await page.locator('#minimal-tip-help p.tip-line').allInnerTexts()).includes(TIP),'처음 안내 다시 보기에 같은 문장');
 await page.screenshot({path:SHOT+'1069-help.png'});await page.evaluate(()=>document.querySelector('#help').close());
 // 다른 첫 안내 알림이 화면 검사에 끼지 않게 모두 본 것으로
 await page.evaluate(({k,v})=>localStorage.setItem(k,JSON.stringify(v)),{k:KEY,v:ALLSEEN});await page.reload();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.body.dataset.screen==='plan');
 // C 계획 1단계(노선 있음) — D 운행
 await toPlan(page,1);await page.waitForTimeout(1500);
 const checkPlan=async(tag)=>{const exp=await expectPlan(page),mm=await page.evaluate(measure);report[tag]=brief(mm);
  for(const c of exp){const v=mm.svc[c.id];assert.ok(v,c.label+' 배지');assert.equal(v.reward,0);assert.equal(v.lines,1);assert.ok(v.h<=20&&v.w<=50,tag+' 배지 크기 '+v.w+'×'+v.h);
   if(c.stops>=c.need){assert.equal(v.text,'6/6 ✓',tag+' '+c.label);assert.match(v.cls,/\bdone\b/);assert.doesNotMatch(v.cls,/\bpaid\b/);assert.equal(v.bg,'rgb(220, 239, 227)','연한 초록');assert.match(v.title,/예상 정차 \d+회 \/ 목표 6회 · 보상 20,000원 · 달성 예상/);}
   else{assert.equal(v.text,c.stops+'/6',tag+' '+c.label);assert.doesNotMatch(v.cls,/done|paid/);}
   assert.doesNotMatch(v.text,/원|만|예상|회/,'계획 중에는 보상 금액·‘예상’·‘회’ 없음');}
  assert.deepEqual(mm.badgeHits,[],tag+' 배지가 다른 이름표를 안 덮음');assert.deepEqual(mm.pairs,[],tag+' 이름표끼리 안 겹침');assert.deepEqual(mm.out,[],tag+' 이름표가 지도 틀 안');
  const met=exp.filter(c=>c.stops>=c.need).length;assert.ok((await page.locator('#plan-econ-h').textContent()).includes('공공서비스 정류장 하루 6번 정차: '+met+'/'+exp.length+'곳'),'재정 줄 그대로');
  return{exp,mm};};
 const p1=await checkPlan('1069 1단계 계획');await page.screenshot({path:SHOT+'1069-plan1.png'});
 assert.ok(p1.exp.some(c=>c.stops>0&&c.stops<c.need)&&p1.exp.some(c=>c.stops>=c.need),'1단계 계획에 ‘n/6’과 ‘6/6 ✓’이 함께 '+JSON.stringify(p1.exp));
 assert.match(await page.locator('.service-checks').textContent(),/외곽 마을 · 예상 \d\/6회 · 보상 20,000원/,'재정 상세 목록 그대로');
 const node='D',other={id:'F'};
 await armRun(page,node);
 await page.locator('.service-pop').waitFor({timeout:60000});await page.screenshot({path:SHOT+'1069-run1-pop.png'});
 await page.waitForFunction(n=>{const b=document.querySelector('#net-layer .net-label[data-node="'+n+'"] .net-service');return b&&b.textContent==='✓ +2만'&&!document.querySelector('.service-pop');},node,{timeout:20000});
 await page.evaluate(()=>document.querySelector('#run-pause').click());await page.waitForTimeout(700);
 const log=await page.evaluate(()=>{clearInterval(window.__svcTimer);return window.__svc;});
 const pre=log.log.filter(x=>x.count<6&&x.text),hit=log.log.find(x=>x.count>=6),pops=log.log.filter(x=>x.pop),post=log.log.filter(x=>x.count>=6&&!x.pop&&x.at>pops[pops.length-1].at);
 assert.ok(pre.length&&pre.every(x=>x.text===x.count+'/6'&&!/done|paid/.test(x.cls)),'6번째 정차 전 = n/6 '+JSON.stringify(pre.slice(-2)));
 assert.ok(pops.length&&pops.every(x=>x.pop==='+20,000원'&&x.count>=6&&x.inside),'6번째 정차 뒤에만, 지도 틀 안에 +20,000원 '+JSON.stringify(pops.slice(0,2)));
 assert.ok(!log.log.some(x=>x.pop&&x.count<6),'6번째 정차 전에는 금액이 안 뜸');
 const lag=pops[0].at-hit.at,life=pops[pops.length-1].at-pops[0].at;assert.ok(lag<=700,'정차와 효과 사이 '+lag+'ms');assert.ok(life>=500&&life<=1700,'떠 있는 시간 약 1초: '+life+'ms');
 assert.ok(pops.every(x=>x.popTop>=0),'금액이 배지 위쪽 '+JSON.stringify(pops.map(x=>x.popTop)));
 assert.ok(post.length&&post.every(x=>x.text==='✓ +2만'&&/\bpaid\b/.test(x.cls)),'그 뒤 ✓ +2만 고정');
 report['1069 1단계 운행(6번째 정차)']={정류장:node,'6번째 정차 시각(엔진 분)':log.t6,전:pre[pre.length-1].text,순간:pops[0].pop+' (배지 '+pops[0].text+', 정차 뒤 '+lag+'ms, '+life+'ms 동안, 배지 위 '+pops[0].popTop+'px)',후:post[post.length-1].text};
 m=await page.evaluate(measure);report['1069 1단계 운행(멈춤)']=brief(m);assert.equal(m.svc[node].text,'✓ +2만');assert.equal(m.svc[node].bg,'rgb(59, 130, 103)');assert.match(m.svc[other.id].text,/^\d\/6$/);assert.deepEqual(m.badgeHits,[]);assert.deepEqual(m.pairs,[]);
 assert.ok(m.rings.some(a=>/^병원 공공서비스 6\/6회 달성\(\d+회 정차\)$/.test(a)),'고리 aria-label 그대로 '+m.rings.join(' | '));
 await page.screenshot({path:SHOT+'1069-run1-after.png'});
 // 끝까지 건너뛰기 → 결과
 for(let i=0;i<40&&!(await page.locator('#btn-next-phase').count());i++){await page.evaluate(()=>{const b=document.querySelector('#skip-yes')||document.querySelector('#run-skip');if(b)b.click();});await page.waitForTimeout(250);}await page.locator('#btn-next-phase').waitFor({timeout:60000});
 const actual=await page.evaluate(()=>PB.App.s.history[PB.App.s.history.length-1].metrics.costs.service.map(c=>({id:c.id,stops:c.stops,met:c.met})));
 const paidSum=actual.filter(c=>c.met).length*20000;
 assert.ok((await page.locator('#panel').textContent()).includes('공공서비스 수행분 +'+paidSum.toLocaleString('ko-KR')+'원'),'종료 정산 문장 그대로');
 await page.evaluate(()=>{document.querySelector('#result-details').open=true;document.querySelector('#result-map-toggle').click();});await page.waitForTimeout(1800);
 m=await page.evaluate(measure);report['1069 1단계 결과 지도']=brief(m);
 for(const c of actual){assert.equal(m.svc[c.id].text,c.met?'✓ +2만':Math.min(c.stops,6)+'/6','결과 지도 '+c.id);assert.equal(/\bpaid\b/.test(m.svc[c.id].cls),c.met);}
 await page.evaluate(()=>document.querySelector('#stage').scrollIntoView({block:'center'}));await page.screenshot({path:SHOT+'1069-result1-map.png'});
 // C 2~5단계 계획
 for(const ph of [2,3,4,5]){await toPlan(page,ph);await page.waitForTimeout(2400);const r=await checkPlan('1069 '+ph+'단계 계획');if(ph===5)assert.ok(r.mm.svc.K,'5단계 복지관 배지');await page.screenshot({path:SHOT+'1069-plan'+ph+'.png'});}
 // F 5단계 운행 중(멈춤) → 결과 → 학기 마무리
 await page.evaluate(()=>{const s=PB.App.s;PB.Session.startRun(s);s.runCursor=100;PB.App.go('run');document.querySelector('#run-pause').click();});await page.waitForTimeout(2200);
 m=await page.evaluate(measure);report['1069 5단계 운행(20:00 무렵 멈춤)']=brief(m);assert.deepEqual(m.badgeHits,[]);assert.deepEqual(m.pairs,[]);
 assert.ok(Object.values(m.svc).every(v=>v.lines===1&&v.h<=20&&v.w<=50&&/^(✓ \+2만|\d\/6)$/.test(v.text)),'운행 중 배지 '+JSON.stringify(m.svc));
 await page.screenshot({path:SHOT+'1069-run5.png'});
 await page.evaluate(()=>{const s=PB.App.s;PB.Session.finishRun(s);PB.App.go('result');});await page.waitForTimeout(600);
 await page.evaluate(()=>{document.querySelector('#result-details').open=true;document.querySelector('#result-map-toggle').click();});await page.waitForTimeout(1800);
 const act5=await page.evaluate(()=>PB.App.s.history[PB.App.s.history.length-1].metrics.costs.service.map(c=>({id:c.id,stops:c.stops,met:c.met})));
 m=await page.evaluate(measure);report['1069 5단계 결과 지도']=brief(m);for(const c of act5)assert.equal(m.svc[c.id].text,c.met?'✓ +2만':Math.min(c.stops,6)+'/6');assert.deepEqual(m.badgeHits,[]);
 await page.evaluate(()=>document.querySelector('#stage').scrollIntoView({block:'center'}));await page.screenshot({path:SHOT+'1069-result5-map.png'});
 await page.evaluate(()=>{const s=PB.App.s;PB.Session.nextPhase(s);PB.App.go('ending');});await closeStory(page);await page.waitForTimeout(2200);
 assert.equal(await page.evaluate(()=>PB.App.s.stage),'ending');
 m=await page.evaluate(measure);report['1069 학기 마무리 지도']=brief(m);
 assert.ok(Object.keys(m.svc).length>=1,'학기 마무리 지도에 배지');for(const c of act5)assert.equal(m.svc[c.id].text,c.met?'✓ +2만':Math.min(c.stops,6)+'/6','학기 마무리 '+c.id);assert.deepEqual(m.badgeHits,[]);
 await page.screenshot({path:SHOT+'1069-ending.png'});
 assert.deepEqual(errors,[],'오류 없음');await ctx.close();

 // ── E: 움직임 줄이기 ──
 const c2=await browser.newContext({viewport:{width:1069,height:969},reducedMotion:'reduce'}),p2=await c2.newPage(),e2=[];p2.on('pageerror',e=>e2.push(e.message));
 await p2.goto(base);await p2.evaluate(({k,v})=>{localStorage.clear();localStorage.setItem(k,JSON.stringify(v));},{k:KEY,v:ALLSEEN});await p2.reload();
 await p2.evaluate(()=>{PB.App.startGame();document.querySelectorAll('dialog[open]').forEach(d=>d.close());});await toPlan(p2,1);await p2.waitForTimeout(1200);
 const n2='D';await armRun(p2,n2);
 await p2.waitForFunction(n=>{const b=document.querySelector('#net-layer .net-label[data-node="'+n+'"] .net-service');return b&&b.textContent==='✓ +2만';},n2,{timeout:60000});await p2.waitForTimeout(1300);
 const log2=await p2.evaluate(()=>{clearInterval(window.__svcTimer);return window.__svc.log;});
 assert.equal(log2.filter(x=>x.pop).length,0,'움직임 줄이기: 떠오르는 효과 없음');assert.equal(await p2.locator('.service-pop').count(),0);
 assert.ok(log2.some(x=>x.count<6&&x.text===x.count+'/6'),'전 = n/6');assert.ok(!log2.some(x=>x.text==='6/6 ✓'),'중간 표시 없이 바로');
 const first2=log2.find(x=>x.count>=6),done2=log2.find(x=>x.text==='✓ +2만');assert.ok(done2.at-first2.at<=700,'바로 표시 '+(done2.at-first2.at)+'ms');
 report['움직임 줄이기 운행']={전:log2.filter(x=>x.count<6).pop().text,후:done2.text,'정차 뒤(ms)':done2.at-first2.at,효과:'없음'};
 await p2.screenshot({path:SHOT+'1069-run1-reduced.png'});assert.deepEqual(e2,[]);await c2.close();

 // ── G: 예전 seenTips(serviceBadge 없음) ──
 const c3=await browser.newContext({viewport:{width:1069,height:969}}),p3=await c3.newPage(),e3=[];p3.on('pageerror',e=>e3.push(e.message));
 await p3.goto(base);await p3.evaluate(k=>{localStorage.clear();localStorage.setItem(k,JSON.stringify({bus:true,cut:true,service:true}));},KEY);await p3.reload();
 await p3.evaluate(()=>{PB.App.startGame();document.querySelectorAll('dialog[open]').forEach(d=>d.close());const s=PB.App.s;PB.Session.beginPlan(s);s.tutorialSeen=true;PB.App.go('plan');});
 await p3.locator('#service-coach').waitFor({timeout:5000});
 assert.deepEqual(await p3.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),{bus:true,cut:true,service:true,serviceBadge:true},'옛 키 그대로 + 새 키');
 // 출발하면 사라지고, 2단계에서는 다시 안 뜸
 await p3.evaluate(()=>{const s=PB.App.s;s.draft.routes=[{num:1,nodes:['F','A','D'],stops:[true,true,true],autoPlaced:true}];s.draft.buses.forEach(b=>b.routeNum=1);PB.Session.startRun(s);PB.App.go('run');document.querySelector('#run-pause').click();});await p3.waitForTimeout(500);
 assert.equal(await p3.locator('#service-coach').count(),0,'운행 화면에서는 사라짐');assert.deepEqual(e3,[]);await c3.close();

 // ── H: 390×844 ──
 const c4=await browser.newContext({viewport:{width:390,height:844}}),p4=await c4.newPage(),e4=[];p4.on('pageerror',e=>e4.push(e.message));
 await p4.goto(base);await p4.evaluate(({k,v})=>{localStorage.clear();localStorage.setItem(k,JSON.stringify(v));},{k:KEY,v:ALLSEEN});await p4.reload();
 await p4.evaluate(()=>{PB.App.startGame();document.querySelectorAll('dialog[open]').forEach(d=>d.close());});
 for(const ph of [1,2,3,4,5]){await toPlan(p4,ph);await p4.waitForTimeout(3200);m=await p4.evaluate(measure);report['390 '+ph+'단계 계획']=brief(m);
  assert.ok(Object.values(m.svc).length>=2&&Object.values(m.svc).every(v=>v.lines===1&&v.h<=20&&v.w<=50&&v.reward===0&&/^(6\/6 ✓|\d\/6)$/.test(v.text)),'390 '+ph+'단계 배지 '+JSON.stringify(m.svc));
  await p4.screenshot({path:SHOT+'390-plan'+ph+'.png'});
  if(ph===1||ph===5){await p4.evaluate(()=>{const s=PB.App.s;PB.Session.startRun(s);s.runCursor=100;PB.App.go('run');document.querySelector('#run-pause').click();});await p4.waitForTimeout(3000);
   m=await p4.evaluate(measure);report['390 '+ph+'단계 운행(멈춤)']=brief(m);assert.ok(Object.values(m.svc).every(v=>v.lines===1&&v.h<=20&&v.w<=50&&/^(✓ \+2만|\d\/6)$/.test(v.text)),'390 운행 배지 '+JSON.stringify(m.svc));
   await p4.screenshot({path:SHOT+'390-run'+ph+'.png'});}}
 assert.deepEqual(e4,[]);await c4.close();
 console.log(JSON.stringify(report,null,1));
 console.log('PASS service badge: one-line n/6 · 6/6 ✓ (plan) · +20,000원 pop at the real 6th stop → ✓ +2만 · reduced motion · result/ending maps · first bubble once · help · old seenTips · 1069/390 overlaps');
}catch(e){console.log(JSON.stringify(report,null,1));throw e;}finally{if(browser)await browser.close();server.close();}
