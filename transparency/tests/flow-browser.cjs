// 흐름(궁금한 것 → 직접 확인·판단 셋 → 선택 → 결과 → 후속 조사 → 미리 알리기 → 생각 정리, 마지막 → 보고서) 브라우저 검사. 실제 학생 실험이 아니라 헤드리스 Edge 클릭 프로브다.
// 실행: node tests/flow-browser.cjs   (브라우저는 한 번에 하나만 띄운다)
const PW=process.env.PLAYWRIGHT_PATH||'D:/Works/token_economy/node_modules/playwright';
const {chromium}=require(PW);
const throughTitle=require('./through-title.cjs'); // 시작 화면에서 시작 버튼을 누른 뒤부터 본다
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),http=require('node:http'),E=require('../engine.js');
const root=path.resolve(__dirname,'..'),KEY='ethicity.transparency.progress.v1',shotDir=path.join(__dirname,'screens');
fs.mkdirSync(shotDir,{recursive:true});
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://x').pathname));if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(file===root?path.join(root,'index.html'):file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'text/html; charset=utf-8'});res.end(err?'missing':data);});});
const D=(()=>{global.window={};require('../story.js');return global.window.TransparencyStory;})(),cardText=(k,id)=>D.cases[k].notice.cards.find(c=>c.id===id)?.text||D.cases[k].notice.fix?.texts[id];
// 보고서·수첩의 '미리 알리기' 묶음: 붙인 카드 문장, 빠진 꼭 필요 카드, 판정 글자
function noticeShown(text,k,s,where){const n=s.notices[k],posted=n.posted;assert.match(text,/미리 알리기/,where+' '+k);
 const part=text.split('미리 알리기')[1].split('내 서술')[0];
 if(posted==='legacy'){assert.match(part,/이전 저장에서 넘어와 아직 안 함/,where+' legacy '+k);return;}
 // 사건 4·5 고치기(2026-11-12 요청 10·후속 6): ‘고친 안내문’ + 최종 문장 + 다시 볼 칸 + 판정
 if(n.mode==='fix'){const X=D.cases[k].notice.fix,r=E.noticeFixCheck(k,posted);assert.ok(part.includes(D.notice.fix.made),where+' made '+k);
  for(const id of E.noticeFixLines(k,posted))assert.ok(part.includes(cardText(k,id)||X.texts[id]),where+' line '+id);
  assert.match(part,r.ok?/판정: 다 맞음/:/판정: 고칠 점 있음/,where+' verdict '+k);if(!r.ok)assert.ok(part.includes('다시 볼 칸: '+r.again.map(id=>X.slots[id].label).join(', ')),where+' again '+k);return;}
 for(const id of posted)assert.ok(part.includes(cardText(k,id)),where+' posted card '+id);
 const r=E.noticeCheck(k,posted);assert.match(part,r.ok?/판정: 다 맞음/:/판정: 고칠 점 있음/,where+' verdict '+k);
 for(const id of r.missing)assert.ok(part.includes('빠짐: '+cardText(k,id)),where+' missing '+id);
 // 사건 4·5를 이 기능 전에 카드로 붙인 저장은 ‘이전 방식으로 작성한 안내문’, 사건 1~3에는 없다
 assert.equal(part.includes(D.notice.fix.old),!!E.noticeSlots[k],where+' old label '+k);}
const DESKTOP={width:1366,height:768},WIDE={width:1280,height:800},PHONE={width:390,height:844};
// Pretendard를 뺀 글꼴(style.css :root 글꼴 목록에서 Pretendard만 뺀 것 = 맑은 고딕). 2026-11-14 웹 글꼴을 싣기 전엔 Pretendard가 깔리지 않은 PC의 글꼴이었고,
// 웹 글꼴을 실은 뒤로는(pretendard.css) 웹 글꼴을 못 읽었을 때를 흉내 낸다
const NOPRET_FONT=":root{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Malgun Gothic',sans-serif !important}";
// 2026-11-14: 화면 글자가 게임이 실은 웹 글꼴 Pretendard로 그려졌나(PC에 깔린 Pretendard·맑은 고딕이 아니라) — 그려진 글자의 실제 글꼴을 브라우저(CDP getPlatformFontsForNode)에 묻는다.
// document.fonts.check('16px Pretendard')는 쓰지 않는다 — 웹 글꼴이 없어도 true(정의된 face가 없으면 '쓸 수 있음'으로 셈)
async function webFont(p,sels){await p.evaluate(()=>document.fonts.ready);const cdp=await p.context().newCDPSession(p);
 try{await cdp.send('DOM.enable');await cdp.send('CSS.enable');const {root}=await cdp.send('DOM.getDocument',{depth:0}),out=[];
  for(const sel of sels){const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:sel});const {fonts}=nodeId?await cdp.send('CSS.getPlatformFontsForNode',{nodeId}):{fonts:[]};
   const main=fonts.slice().sort((a,b)=>b.glyphCount-a.glyphCount)[0],weight=await p.evaluate(s=>{const e=document.querySelector(s);return e?getComputedStyle(e).fontWeight:null;},sel);
   out.push({sel,weight,font:main?(main.postScriptName||main.familyName)+(main.isCustomFont?' (웹 글꼴)':' (PC 글꼴)'):null,web:!!main&&/^Pretendard( |$)/.test(main.familyName)&&main.isCustomFont});}
  const faces=await p.evaluate(()=>[...document.fonts].filter(f=>f.family.replace(/["']/g,'')==='Pretendard'&&f.status==='loaded').map(f=>f.weight));
  return {ok:out.every(x=>x.web)&&faces.includes('400'),faces,out};}finally{await cdp.detach();}}
// 모든 사건을 정답으로 마치고 보고서까지 간 저장(서술은 비어 있음)
function finishedState(){let s=E.initial();
 for(let n=0;n<E.REPORT;n++){const k=E.caseKey(n),st=E.stepOf(n);
  if(st==='hook'&&k==='camp')s=E.reduce(s,{type:'ask',id:'who'});
  if(st==='check'){for(const id of E.checks[k])s=E.reduce(s,{type:'check',id});for(const a of E.answers[k])s=E.reduce(s,{type:'judge',stamp:a});}
  if(st==='choose'){s=E.reduce(s,{type:'choose',id:E.choices[k][0]});continue;}
  if(st==='follow'){const m=E.followMarks[k];m.ids.forEach((id,i)=>{s=E.reduce(s,{type:'mark',id,value:k==='photo'?E.truth[i]:m.values[0]});});s=E.reduce(s,{type:'follow-judge',stamp:E.followAnswers[k]});}
  if(st==='notice'){if(E.noticeFix(s,k))for(const x of E.noticeSlots[k])s=E.reduce(s,{type:'notice-slot',slot:x.id,opt:x.ok[0]});else for(const id of E.noticeIds(k))if(E.noticeCards[k].must.includes(id)!==s.notices[k].picked.includes(id))s=E.reduce(s,{type:'notice-pick',id});s=E.reduce(s,{type:'notice-post'});}
  s=E.reduce(s,{type:'next'});}
 assert.equal(s.scene,E.REPORT);return s;}
// 옛 저장(version 3·4): 사건 1~3을 다 마친 상태에서 사건 4·5 칸과 asked를 뺀다. version 3은 안내문도 없다.
const OLD3=['photo','writing','face'];
function oldSave(version){const s=JSON.parse(JSON.stringify(finishedState()));for(const f of ['judgments','cases','follows','reflections','notices'])for(const k of ['camp','share'])delete s[f][k];
 s.evidence=s.evidence.filter(id=>OLD3.some(k=>E.checks[k].includes(id)));delete s.asked;s.question='input';s.completed=true;s.version=version;if(version===3)delete s.notices;return s;}
const results={paths:[],checks:[],readability:[]};
let browser,url,clicks=0;
const state=p=>p.evaluate(()=>TransparencyGame.getState());
const click=(p,sel)=>{clicks++;return p.locator(sel).first().click();};
async function assets(p){await p.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:60000});}
async function measure(p,label,viewport){
 await p.evaluate(()=>window.scrollTo(0,0));
 const m=await p.evaluate(()=>{const app=document.querySelector('#app'),h1=document.querySelector('h1').getBoundingClientRect(),act=document.querySelector('.body button:not(:disabled)');
  return {chars:app.innerText.replace(/\s+/g,'').length,buttons:[...app.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled).length,
   overflow:document.documentElement.scrollWidth>innerWidth,pageHeight:Math.round(document.documentElement.scrollHeight),
   questionInView:h1.top>=0&&h1.bottom<=innerHeight,firstActionInView:!!act&&act.getBoundingClientRect().bottom<=innerHeight,
   codes:(app.innerText.match(/\b[PWF][1-3]\b|S\d\d/g)||[])};});
 assert.equal(m.overflow,false,'horizontal overflow at '+label);assert.deepEqual(m.codes,[],'internal codes shown at '+label);
 results.readability.push({viewport:viewport.width+'x'+viewport.height,screen:label,...m});return m;}
async function shot(p,name,full=false){await assets(p);await p.screenshot({path:path.join(shotDir,name+'.png'),fullPage:full});}
async function discover(p,k,id,wrongFirst){
 await click(p,`[data-act="item"][data-id="${id}"]`);
 if(id==='photo-original'){
  {const names=await p.locator('.face-spot').evaluateAll(a=>a.map(b=>b.getAttribute('aria-label')));assert.deepEqual(names.map(n=>n.split(':')[0]),['얼굴 1','얼굴 2','얼굴 3','얼굴 4','얼굴 5']);
   for(const n of names){assert.match(n,/^얼굴 \d: 왼쪽에서 (첫째|둘째|셋째|넷째|다섯째), 사진의 /,'face names say where, '+n);assert.doesNotMatch(n.replace(/ \(찾았어: [^)]*\)$/,''),/토리|루루|담이|모아|몽이/,'face names do not reveal the answer');}
   assert.equal(await p.locator('details.photo-text summary').innerText(),'사진을 글로 살펴보기');}
  if(wrongFirst){await click(p,'[data-act="spot"][data-id="1"]');assert.match(await p.locator('.tap-hint').innerText(),/담이가 아니야/);}
  assert.equal(await p.locator('.body .task').count(),1);await click(p,'[data-act="spot"][data-id="2"]');assert.equal(await p.locator('.face-spot.found').count(),1);
  assert.equal(await p.locator('.body .task').count(),0,'find instruction hidden after 담이 is found');}
 if(id==='photo-rule'){for(const i of [0,1]){await click(p,`[data-act="region"][data-id="${i}"]`);}assert.equal(await p.locator('.center-dot').count(),0,'centre hidden until all regions opened');await click(p,'[data-act="region"][data-id="2"]');assert.match(await p.locator('.regions').innerText(),/오른쪽 8/);assert.equal(await p.locator('.center-dot').count(),1);}
 if(id==='writing-history'){assert.equal(await p.locator('[data-act="record"]').count(),5,'five timed versions');
  if(wrongFirst){await click(p,'[data-act="record"][data-id="h3"]');assert.match(await p.locator('.tap-hint').innerText(),/비슷하지만/);}
  await click(p,'[data-act="record"][data-id="h4"]');}
 // 사건 3 점원의 말(2026-11-12): 문장마다 다른 안내. ‘바로 막으라고’는 가게 규칙 이야기(아직 확인 아님), ‘그 손님이래요’를 눌러야 확인.
 if(id==='face-clerk'){if(wrongFirst){await click(p,'[data-act="segment"][data-id="system"]');assert.match(await p.locator('.tap-hint').innerText(),/알림/);}
  await click(p,'[data-act="segment"][data-id="rule"]');assert.match(await p.locator('.tap-hint').innerText(),/가게 규칙이야. 알림의 말을 바꿔 말한 문장은 따로 있어/);assert.ok(!(await state(p)).evidence.includes('face-clerk'),'shop-rule sentence does not confirm');
  await click(p,'[data-act="segment"][data-id="person"]');assert.match(await p.locator('.tap-hint').innerText(),/‘그 손님’이라고 정한 건 점원이야/);assert.equal(await p.locator('.visual .segments mark').count(),1);}
 // 사건 4: 공개 페이지 빈 칸, 마을별 결과(솔숲마을), 기준표 네 줄을 모두 열면 마무리 줄
 if(id==='camp-page'){assert.equal(await p.locator('[data-act="cell"]').count(),6,'다섯 줄 + 선발 기준(2026-12-02)');
  if(wrongFirst){await click(p,'[data-act="cell"][data-id="use"]');assert.match(await p.locator('.tap-hint').innerText(),/적혀 있어/);}
  // 빈 칸은 누른 칸만 표시, 둘 다 눌러야 확인(2026-11-12). 칸 버튼은 한 줄(높이 60px 아래)이고 .blank class가 없다.
  await click(p,'[data-act="cell"][data-id="office"]');assert.equal(await p.locator('.visual mark').count(),1,'only the pressed cell is marked');assert.ok(!(await state(p)).evidence.includes('camp-page'),'one cell is not enough');
  assert.match(await p.locator('.tap-hint').innerText(),/하나 더 있어/);
  await click(p,'[data-act="cell"][data-id="appeal"]');assert.equal(await p.locator('.visual mark').count(),2,'both blank cells marked');
  // 2026-11-14: 글꼴만 Pretendard가 없는 PC(학교 Windows = 맑은 고딕)로 바꿔 한 번 더 — 그때 390px에서 ‘확인함’이 둘째 줄로 떨어졌다(값 칸 184px < 글 190px). 칸 이름 한 줄·글이 버튼 안(넘침 없음, 표시 글자 온전)도 본다
  for(const font of ['page','nopret']){
   if(font==='nopret')await p.evaluate(css=>{const st=document.createElement('style');st.id='flow-nopret';st.textContent=css;document.head.appendChild(st);},NOPRET_FONT);
   const cells=await p.locator('[data-act="cell"]').evaluateAll(a=>a.map(b=>{const r=b.getBoundingClientRect(),t=b.querySelector('.cell-tag'),tr=t&&t.getBoundingClientRect();
    return {id:b.dataset.id,h:r.height,w:r.width,pw:b.parentElement.getBoundingClientRect().width,blank:b.classList.contains('blank'),vh:b.querySelector('.kv-v').getBoundingClientRect().height,kh:b.querySelector('.kv-k').getBoundingClientRect().height,over:b.scrollWidth>b.clientWidth+1,tagIn:!tr||(tr.left>=r.left&&tr.right<=r.right&&tr.top>=r.top&&tr.bottom<=r.bottom)};}));
   for(const c of cells){const tag=font+' '+JSON.stringify(c);assert.equal(c.blank,false);assert.ok(Math.abs(c.w-c.pw)<2,'cell is full width '+tag);assert.ok(c.h<60&&c.vh<40,'cell value on one line '+tag);assert.ok(c.kh<40,'cell name on one line '+tag);assert.ok(!c.over&&c.tagIn,'cell text inside the button '+tag);}
   if(font==='nopret')await p.evaluate(()=>document.getElementById('flow-nopret').remove());}}
 if(id==='camp-results'){assert.equal(await p.locator('[data-act="village"]').count(),4);
  if(wrongFirst){await click(p,'[data-act="village"][data-id="city"]');assert.match(await p.locator('.tap-hint').innerText(),/절반 넘게/);}
  await click(p,'[data-act="village"][data-id="pine"]');assert.equal(await p.locator('.visual mark').innerText(),'솔숲마을');}
 if(id==='camp-criteria'){assert.equal(await p.locator('[data-act="crit"]').count(),4);for(const r of ['join','essay','order'])await click(p,`[data-act="crit"][data-id="${r}"]`);
  assert.equal(await p.locator('.score-formula').count(),0,'closing line only after all four rows');await click(p,'[data-act="crit"][data-id="secret"]');
  assert.match(await p.locator('.score-formula').innerText(),/참여 횟수/);assert.match(await p.locator('.hidden-row').innerText(),/영업비밀/);}
 // 사건 5(혼자): 잘못 누르면 '아님' 표시와 짧은 중립 안내 한 줄(2026-11-12 — 모아 해설은 여전히 없음)
 if(id==='share-log'){if(wrongFirst){await click(p,'[data-act="part"][data-id="text"]');assert.match(await p.locator('.tap-hint').innerText(),/루루가 직접 쓴 부분이야/,'solo: short neutral line');assert.equal(await p.locator('[data-act="part"][data-id="text"] .tried-tag').count(),1);}
  await click(p,'[data-act="part"][data-id="pic"]');assert.equal(await p.locator('.visual mark').innerText(),'은하수 그림');}
 if(id==='share-photo'){assert.equal(await p.locator('.visual .sky-art').count(),2,'AI picture and real photo side by side');if(wrongFirst){await click(p,'[data-act="skyline"][data-id="date"]');assert.equal(await p.locator('.tried-tag').count(),1);assert.match(await p.locator('.tap-hint').innerText(),/날짜와 시간/);}
  await click(p,'[data-act="skyline"][data-id="sky"]');assert.match(await p.locator('.visual mark').innerText(),/은하수는 거의 안 보임/);}
 if(id==='share-compare'){if(wrongFirst){await click(p,'[data-act="said"][data-id="post"]');assert.match(await p.locator('.tap-hint').innerText(),/AI라는 말이 없어/);assert.equal(await p.locator('.tried-tag').count(),1);}
  await click(p,'[data-act="said"][data-id="dm"]');}
 if(D.cases[k].solo)assert.equal(await p.locator('.tap-hint').count(),0,'the right tap clears the line');
 assert.ok((await state(p)).evidence.includes(id),'checked '+id);
 if(D.cases[k].solo){assert.equal(await p.locator('.body .finding').count(),0,'solo: no 모아 finding for '+id);assert.doesNotMatch(await p.locator('.body').innerText(),/남은 자료/,'solo: no remaining-records hint');}
 // 사건 3부터는 한마디(모아)가 없는 자료가 있다: 한마디나 자세히 보기가 있는 자료만 상자가 나온다
 // 2026-11-12 후속 요청 2: 말 상자는 대사가 있을 때만, 보충 설명만 있으면 화자 없는 ‘자료 설명’
 else{const x=D.cases[k].checks.find(c=>c.id===id),said=!!(x.finding&&x.finding.length);
  assert.equal((await p.locator('.finding').count())>0,said,'speech box for '+id);
  if(said)assert.ok((await p.locator('.finding .line').count())>0,'a speech box has a line: '+id);
  assert.equal(await p.locator('details.record-note').count(),!said&&x.more?1:0,'neutral note for '+id);}
}
async function judgeThree(p,k,judge){let n=0;
 for(let i=0;i<3;i++){
  assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),true,'choice locked before judgment '+(i+1));
  assert.match(await p.locator('.judge .question-label').innerText(),new RegExp(`${i+1}/3`));
  const pick=judge(k,i);await click(p,`[data-act="judge"][data-id="${pick}"]`);n++;
  const fb=await p.locator('.judge .finding').innerText();if(pick!==E.answers[k][i])assert.match(fb,/정답: 자료/,'wrong pick names the right category');
  if(D.cases[k].solo){assert.match(fb,/^기록과 맞춰 보면: /,'solo: one summary line');assert.equal(await p.locator('.judge .again-head').count(),0);assert.equal(fb.split('\n').filter(Boolean).length,1);}
  if(i<2)await click(p,'[data-act="judge-next"]');
 }
 return n;}
async function follow(p,k,judge,wrongFirst){
 assert.equal(E.stepOf((await state(p)).scene),'follow');
 assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),true,'follow-up must be done');
 if(k==='photo'){assert.equal(await p.locator('.follow-photo canvas').count(),6);for(let i=0;i<6;i++){const v=wrongFirst?'cut':E.truth[i];await click(p,`[data-act="mark"][data-id="p${i+1}"][data-value="${v}"]`);}
  const t=await p.locator('.body .finding').first().innerText();assert.match(t,/잘린 사진은 3장/);assert.match(t,wrongFirst?/다른 사진: 2, 4, 6번/:/기록과 같아/);}
 if(k==='writing'){await click(p,'[data-act="run"]');assert.equal(await p.locator('.visual mark').count(),2);}
 if(k==='face'){for(const r of ['r1','r2','r3','r4'])await click(p,`[data-act="row"][data-id="${r}"]`);assert.equal(await p.locator('.proof').count(),4);}
 if(k==='camp'){if(wrongFirst){await click(p,'[data-act="change"][data-id="use"]');assert.match(await p.locator('.tap-hint').innerText(),/예전과 같아/);}
  // 2026-11-12 후속 요청 4: 달라진 두 줄을 모두 눌러야 판단이 나온다
  await click(p,'[data-act="change"][data-id="office"]');assert.equal(await p.locator('.tap-hint').innerText(),'하나를 찾았어. 달라진 줄이 하나 더 있어.');assert.equal(await p.locator('[data-act="follow-judge"]').count(),0,'one line: no judgment yet');
  await click(p,'[data-act="change"][data-id="appeal"]');assert.equal(await p.locator('.visual .segments mark').count(),2,'both changed phrases marked');assert.match(await p.locator('.body .finding').first().innerText(),/비공개다/);}
 if(k==='share'){for(const id of ['dm','post']){await click(p,`[data-act="list"][data-id="${id}"]`);}assert.equal(await p.locator('.visual .score-formula').count(),0,'closing line only after all three places');
  await click(p,'[data-act="list"][data-id="board"]');assert.equal(await p.locator('.visual .place').count(),3);assert.match(await p.locator('.visual .score-formula').innerText(),/사정을 모를수록/);}
 const pick=judge(k,'follow');await click(p,`[data-act="follow-judge"][data-id="${pick}"]`);
 assert.match(await p.locator('.judge .unknown').innerText(),/아직 모르는 점/);
 if(D.cases[k].solo)assert.match(await p.locator('.judge .finding').innerText(),/^기록과 맞춰 보면: /);
 return 1;}
// 미리 알리기: 고정 한 줄(모두에게), 빵집 도입 대사, 카드 = 토글 버튼(aria-pressed), 한 번 붙여야 다음, 카드별 상태 글자 + 전체 판정(status), 다시 고르기.
// plan: 'ok' 바로 맞게 / 'fix' 틀리게 붙인 뒤 고쳐 다시 붙임 / 'wrong' 틀린 채로 넘어감
const tagOf=async(p,id)=>(await p.locator('#fb-'+id+' .fb-tag').innerText()).replace(/\s+/g,' ');
async function notice(p,k,plan){
 if(E.noticeSlots[k])return noticeFix(p,k,plan);
 assert.equal(E.stepOf((await state(p)).scene),'notice');assert.match(await p.locator('.meta').innerText(),/만든 사람이라면: 미리 알리기/);
 const lines=await p.locator('.body .line').allInnerTexts(),solo=!!D.cases[k].solo;assert.ok(lines[0].includes(D.cases[k].notice.principle||D.notice.principle),'fixed line');
 if(k==='face')assert.match(lines[1],/가게 입구에는 얼굴 인식을 쓴다는 안내가 없었어\./);else assert.equal(lines.length,1);
 assert.equal(await p.locator('.notice-intro .who').count(),solo?0:1,'solo: the fixed line has no speaker');
 const fbLine=async id=>(await p.locator('#fb-'+id).innerText()).replace(/\s+/g,' ').trim();
 const n=E.noticeCards[k],cards=p.locator('[data-act="notice-pick"]');assert.equal(await cards.count(),E.noticeIds(k).length);
 assert.ok((await cards.evaluateAll(a=>a.map(b=>b.getAttribute('aria-pressed')))).every(x=>x==='false'));
 assert.equal(await p.locator('[data-act="notice-post"]').isDisabled(),true,'nothing to post yet');assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),true,'post once before moving on');
 const pick=id=>click(p,`[data-act="notice-pick"][data-id="${id}"]`),pressed=async id=>(await p.locator(`[data-act="notice-pick"][data-id="${id}"]`).getAttribute('aria-pressed'))==='true';
 const post=async()=>{await click(p,'[data-act="notice-post"]');assert.equal(await p.locator('.notice-verdict[role="status"]').count(),1);assert.equal(await p.locator('.card-fb').count(),E.noticeIds(k).length,'feedback for every card');};
 if(plan!=='ok'){await pick(n.must[0]);await pick(n.conflict[0]);await pick(n.promise[0]);assert.equal(await pressed(n.conflict[0]),true);
  await post();assert.match(await p.locator('.notice-verdict').innerText(),/고칠 점이 있어/);
  assert.equal(await tagOf(p,n.must[1]),'! 꼭 필요 · 빠짐');assert.equal(await tagOf(p,n.conflict[0]),'! 부딪침 · 넣음');assert.equal(await tagOf(p,n.promise[0]),'! 지킬 수 없는 약속 · 넣음');assert.equal(await tagOf(p,n.must[0]),'✓ 꼭 필요 · 넣음');
  if(solo){const clash=D.cases[k].notice.cards.find(c=>c.id===n.conflict[0]).clash;assert.ok((await p.locator('#fb-'+n.conflict[0]).innerText()).includes(clash),'solo: clash reason stays (2026-11-09 user)');assert.equal(await fbLine(n.promise[0]),'! 지킬 수 없는 약속 · 넣음','solo: tag only');assert.equal((await p.locator('.notice-verdict').innerText()).split('\n').filter(Boolean).length,1,'solo: one verdict line');}
  else assert.match(await p.locator('#fb-'+n.promise[0]).innerText(),/지킬 수 없는 약속은 오히려 믿음을 깨/);
  assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),false,'posted once: can move on even if not all right');
  assert.equal(await p.locator('.notice-paper li').count(),3,'posted notice on the paper');
  if(plan==='fix'){await pick(n.conflict[0]);assert.equal(await p.locator('.card-fb').count(),0,'old feedback hidden after a change');assert.match(await p.locator('.body .repost').innerText(),/다시 붙이/);
   assert.match(await p.locator('[data-act="notice-post"]').innerText(),/다시 붙이기/);await pick(n.promise[0]);}}
 if(plan!=='wrong'){for(const id of n.must)if(!await pressed(id))await pick(id);if(k!=='writing')await pick(n.nice[0]);
  await post();const v=await p.locator('.notice-verdict').innerText();assert.match(v,/다 맞았어/);
  if(solo)assert.doesNotMatch(v,/이제 쓰는 사람이/,'solo: verdict line only');else assert.match(v,/이제 쓰는 사람이 미리 알고 고를 수 있어/);
  if(k!=='writing'){assert.equal(await tagOf(p,n.nice[0]),'✓ 있으면 좋음 · 넣음');if(!solo)assert.match(await p.locator('#fb-'+n.nice[0]).innerText(),/이것도 도움이 돼/);}
  assert.equal(await tagOf(p,n.conflict[0]),'✓ 부딪침 · 뺐음');assert.match(await p.locator('#fb-'+n.conflict[0]).innerText(),/부딪/);}
 const s=await state(p);assert.ok(Array.isArray(s.notices[k].posted));assert.equal(E.noticeCheck(k,s.notices[k].posted).ok,plan!=='wrong');
 assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),false);}
// 사건 4·5 미리 알리기 ‘고치기’(2026-11-12 요청 10·후속 6): 짧은 틀린 안내문을 칸마다 고른 문장으로 고친다. 모든 칸을 골라야 붙인다.
// plan: 'ok' 바로 다 맞게 / 'fix' 칸마다 틀린 것을 골라 붙인 뒤(다시 볼 칸) 한 칸 바꿔 다시 붙이기 안내를 보고 다 고침 / 'wrong' 틀린 채 넘어감
async function noticeFix(p,k,plan){
 const NF=D.notice.fix,nt=D.cases[k].notice,X=nt.fix,slots=E.noticeSlots[k],solo=!!D.cases[k].solo;
 assert.equal(E.stepOf((await state(p)).scene),'notice');assert.equal(await p.locator('h1').innerText(),X.title);
 const lines=await p.locator('.body .line').allInnerTexts();assert.ok(lines[0].includes(nt.principle||D.notice.principle),'fixed line');assert.equal(await p.locator('.notice-intro .who').count(),solo?0:1);
 assert.equal(await p.locator('.body .task').innerText(),X.task||NF.task,'task (사건 5 = 홍보문, 2026-12-02)');assert.equal(await p.locator('.fix-slot').count(),slots.length);assert.equal(await p.locator('[data-act="notice-pick"]').count(),0);
 assert.equal(await p.locator('[data-act="notice-slot"][aria-checked="true"]').count(),0,'nothing chosen yet');
 assert.equal(await p.locator('[data-act="notice-post"]').isDisabled(),true,'every slot first');assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),true,'post once before moving on');
 const choose=(x,o)=>click(p,`[data-act="notice-slot"][data-id="${x.id}"][data-value="${o}"]`),wrong=x=>x.options.find(o=>!x.ok.includes(o));
 const slotTag=async x=>(await p.locator('#fb-slot-'+x.id+' .fb-tag').innerText()).replace(/\s+/g,' ');
 const post=async()=>{await click(p,'[data-act="notice-post"]');assert.equal(await p.locator('.notice-verdict[role="status"]').count(),1);assert.equal(await p.locator('.card-fb').count(),slots.length,'feedback for every slot');};
 if(plan!=='ok'){for(const x of slots.slice(0,-1))await choose(x,wrong(x));assert.equal(await p.locator('[data-act="notice-post"]').isDisabled(),true,'one slot left');
  await choose(slots[slots.length-1],wrong(slots[slots.length-1]));await post();
  const v=await p.locator('.notice-verdict').innerText();assert.match(v,/고칠 점이 있어/);assert.ok(v.includes('다시 볼 칸: '+slots.map(x=>X.slots[x.id].label).join(', ')),v);
  assert.equal(await slotTag(slots[0]),'! '+X.slots[slots[0].id].label+' · '+NF.slotAgain);
  assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),false,'posted once: can move on even if not all right');
  if(plan==='fix'){await choose(slots[0],slots[0].ok[0]);assert.equal(await p.locator('.card-fb').count(),0,'old feedback hidden after a change');assert.match(await p.locator('.body .repost').innerText(),/다시 붙이/);
   assert.equal(await p.locator('[data-act="notice-post"]').innerText(),X.repostLabel||NF.repostLabel);}}
 if(plan!=='wrong'){for(const x of slots)await choose(x,x.ok[x.ok.length-1]);await post();const v=await p.locator('.notice-verdict').innerText();assert.match(v,/다 맞았어/);
  if(solo)assert.doesNotMatch(v,/이제 쓰는 사람이/,'solo: verdict line only');else assert.match(v,/이제 쓰는 사람이 미리 알고 고를 수 있어/);
  for(const x of slots)assert.equal(await slotTag(x),'✓ '+X.slots[x.id].label);
  assert.equal(await p.locator('.notice-paper li').count(),(X.head?1:0)+E.noticeFixLines(k,(await state(p)).notices[k].posted).length,'posted notice on the paper');}
 const s=await state(p);assert.equal(s.notices[k].mode,'fix');assert.ok(s.notices[k].posted);assert.equal(E.noticeFixCheck(k,s.notices[k].posted).ok,plan!=='wrong');
 assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),false);}
// 생각 정리: 문장 틀이 입력칸 위 실제 글, 글자 수, 비우면 '작성 안 함' 안내, 입력할 때마다 저장
async function reflect(p,k,write){
 assert.equal(E.stepOf((await state(p)).scene),'reflect');
 const labels=(await p.locator('.write-q label').allInnerTexts()).map(t=>t.replace(/\s+/g,' '));const F=D.cases[k].reflect||D.reflect,q=D.reflect.keep[k],framed=(label,t)=>t.split('___').map(x=>x.trim()).filter(Boolean).every(x=>label.includes(x));assert.ok(framed(labels[0],F[q]),'frame '+q+' '+k+': '+labels[0]);assert.equal(labels.length,1,'one frame per case');assert.doesNotMatch(labels[0],/빈칸 ?(라고|가 필요)/,'josa fits either ending');
 assert.equal(await p.locator('.write-q textarea').count(),1,'one write box per case (2026-12-02)');assert.equal(await p.locator('.reflect-sum .verdict').count(),3,'summary of the three judgments');assert.match(await p.locator('.reflect-sum').innerText(),/최종 조치/);
 assert.equal(await p.locator('.empty-note:visible').count(),1);assert.match(await p.locator('.empty-note').first().innerText(),/작성 안 함/);
 for(const [q,t] of Object.entries(write||{})){await p.locator(`textarea[data-reflect="${q}"]`).fill(t);assert.equal((await state(p)).reflections[k][q],t,'autosaved '+q);}
 assert.equal(await p.locator('.empty-note:visible').count(),1-Object.keys(write||{}).length);
 if(write&&write[q])assert.match(await p.locator('.count-n').first().innerText(),new RegExp('^'+write[q].length+'자'));}
async function play(p,{tag,viewport,pick,judge,wrongFirst,shots,write={},note:finalNote='',notices={}}){
 const errors=[],external=[];p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url());});
 clicks=0;let judgments=0;
 await p.goto(url,{waitUntil:'domcontentloaded'});await assets(p);
 await measure(p,'intro',viewport);if(shots.includes('intro'))await shot(p,`${tag}-intro`,viewport===PHONE);
 assert.match(await p.locator('.body').innerText(),/사건은 다섯 개야\./);
 await click(p,'[data-act="next"]');
 for(const k of E.CASES)judgments+=await playCase(p,k,{tag,viewport,pick,judge,wrongFirst,shots,write,notices});
 assert.equal((await state(p)).scene,E.END);await measure(p,'end',viewport);
 await ending(p,finalNote);
 await measure(p,'end-done',viewport);if(shots.includes('end'))await shot(p,`${tag}-end`,viewport===PHONE);
 await click(p,'.menu [data-act="notebook"]');const note=await p.locator('#modal-body').innerText();
 assert.match(note,/원본 사진에는 다섯 친구가 모두 있고/);assert.match(note,/3\. “/);assert.match(note,/후속 조사/);assert.match(note,/점검표 4개 가운데/);
 assert.match(note,/솔숲마을은 12명이 신청해 1명이 붙어/);assert.match(note,/DM에서는 AI로 만들었다고 밝혔지만/);assert.match(note,/물어본 질문[\s\S]*결과가 이상하면 어떻게 다시 확인받아요\?[\s\S]*누가 책임지는 부서예요\?/);
 assert.doesNotMatch(note.split('확인한 자료')[1].split('이 말은 맞을까?')[0],/^(모아|담이|루루)/m,'facts are third-person, not character lines');
 assert.equal(await p.locator('#modal-body .case-card').count(),5,'notebook uses the grouped case cards');assert.match(note,/내 서술/);
 {const s=await state(p);for(const [i,k] of E.CASES.entries())noticeShown(await p.locator('#modal-body .case-card').nth(i).innerText(),k,s,'notebook');}
 if(shots.includes('notebook'))await shot(p,`${tag}-notebook`);
 await p.keyboard.press('Escape');
 // 나의 조사 보고서
 await click(p,'.step-nav [data-act="next"]');assert.equal((await state(p)).scene,E.REPORT);await measure(p,'report',viewport);
 const rep=await reportCheck(p,write,finalNote);
 await p.locator('[data-reporter="name"]').fill('하늘');
 const s=await state(p);assert.equal(s.completed,true);assert.equal(s.reporter.name,'하늘');
 await p.reload({waitUntil:'domcontentloaded'});assert.deepEqual(await state(p),s,'completed play survives reload');for(const [i,k] of E.CASES.entries())noticeShown(await p.locator('.report .case-card').nth(i).innerText(),k,s,'report after reload');assert.equal(await p.locator('[data-reporter="name"]').inputValue(),'하늘');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 results.paths.push({tag,viewport:viewport.width+'x'+viewport.height,judgments,clicks,reportRight:rep.right,reportAgain:rep.again,reportNotWritten:rep.empties,choices:s.cases,judgmentsPicked:s.judgments,asked:s.asked,completed:s.completed,errors:errors.length,externalRequests:external.length});
}
// 마지막 장면(2026-11-10): 질문은 사건 4(구청에 묻기)에 있다. 대사 2줄 + 마무리 + 마지막 문장 + 마지막 서술 + 메뉴.
async function ending(p,finalNote){
 assert.equal(await p.locator('[data-act="ask"]').count(),0,'no questions on the ending');assert.equal((await state(p)).completed,true,'entering the ending completes the game');
 const b=await p.locator('.body').innerText();assert.match(b,/이제 상자 속을 다 알게 된 거야\?/);assert.match(b,/AI를 만드는 쪽, 쓰는 쪽, 지켜보는 쪽이 각자 물어야 할 게 있어\./);
 assert.match(await p.locator('.ending-quote').innerText(),/질문이었다/);
 assert.match(await p.locator('label[for="final-note"]').innerText(),/앞으로 AI 서비스를 쓸 때 나는 무엇을 먼저 물어볼까\?/);if(finalNote){await p.locator('#final-note').fill(finalNote);assert.equal((await state(p)).finalNote,finalNote);}
 await click(p,'.menu [data-act="discussion"]');assert.equal(await p.locator('#modal-body li').count(),4);assert.match(await p.locator('#modal-body').innerText(),/AI로 만든 것을 나눌 때, 어디에 얼마나 알려야 할까\?[\s\S]*공공기관이 AI로 우리 일을 정할 때/);await p.keyboard.press('Escape');}
// 보고서: 사건 카드 다섯 + 마지막. 판단은 모두 글자로 정답/다시 볼 것, 빈 서술은 '작성 안 함', 사건 5 카드에 물어본 질문.
async function reportCheck(p,write={},finalNote=''){
 const rep=await p.locator('.report').innerText(),cards=p.locator('.report .case-card'),s=await state(p);assert.equal(await cards.count(),6);
 for(const [i,k] of E.CASES.entries()){const t=await cards.nth(i).innerText();assert.match(t,new RegExp('사건 '+(i+1)));assert.match(t,/확인한 자료/);assert.match(t,/처음 조치[\s\S]*최종 조치/);assert.match(t,/후속 조사/);assert.match(t,/내 서술/);assert.equal((t.match(/내 판단:/g)||[]).length,[...s.judgments[k],s.follows[k].judgment].filter(x=>x&&x!=='legacy').length,'3 judgments + follow-up in case '+k+' (legacy ones show as not done — version 9)');noticeShown(t,k,s,'report');}
 {const t=await cards.nth(3).innerText();assert.match(t,/물어본 질문/);for(const q of s.asked)assert.ok(t.includes(D.cases.camp.asks.find(a=>a[0]===q)[1]),'asked '+q);}
 assert.doesNotMatch(await cards.nth(5).innerText(),/고른 질문/,'questions are in case 4');
 const right=(rep.match(/· 정답/g)||[]).length,again=(rep.match(/다시 볼 것/g)||[]).length;const judgedN=E.CASES.reduce((a,k)=>a+[...s.judgments[k],s.follows[k].judgment].filter(x=>x&&x!=='legacy').length,0);assert.equal(right+again,judgedN,'every judgment marked in words');
 const empties=E.CASES.reduce((a,k)=>a+['q1','q2'].filter(q=>q===D.reflect.keep[k]||s.reflections[k][q]).filter(q=>!(write[k]||{})[q]&&!s.reflections[k][q]).length,0)+(finalNote||s.finalNote?0:1);assert.equal((rep.match(/작성 안 함/g)||[]).length,empties,"empty answers show '작성 안 함'");
 for(const k of E.CASES)for(const t of Object.values(write[k]||{}))assert.ok(rep.includes(t),'written reflection in report');if(finalNote)assert.ok(rep.includes(finalNote));
 assert.match(rep,/서버로 보내지 않아요/);assert.match(rep,/인쇄 창에서 대상을 ‘PDF로 저장’으로 고르세요/);
 return {right,again,empties};}
// 사건 하나: 궁금한 것 → 직접 확인·판단 셋 → 선택 → 결과 → 후속 조사 → 미리 알리기 → 생각 정리
async function playCase(p,k,{tag,viewport,pick,judge,wrongFirst,shots,write={},notices={}}){let judgments=0;const c=D.cases[k];
  assert.equal(E.stepOf((await state(p)).scene),'hook');assert.equal(E.caseKey((await state(p)).scene),k);assert.match(await p.locator('.meta').innerText(),new RegExp(`${E.CASES.indexOf(k)+1}/${E.CASES.length}`));
  if(c.solo){assert.equal(await p.locator('.solo-note').count(),1);assert.equal(await p.locator('.solo-note').innerText(),c.soloNote);}// 사건 5: 혼자 안내 한 번
  else assert.equal(await p.locator('.solo-note').count(),0);
  if(c.asks){// 사건 4: 구청에 묻기. 하나 이상 물어야 직접 확인
   assert.equal(await p.locator('[data-act="ask"]').count(),4);if(!(await state(p)).asked.length)assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),true,'ask first');
   await click(p,'[data-act="ask"][data-id="appeal"]');let f=await p.locator('.body .finding').innerText();assert.match(f,/구청 청소년과/);assert.match(f,/아직 따로 정한 방법이 없어요\./);assert.match(f,/상자가 조금 열려/);
   // 받은 답은 모두 쌓인다(2026-11-12). 담당 부서 답은 빈 칸을 미리 알려 주지 않는다.
   await click(p,'[data-act="ask"][data-id="who"]');f=await p.locator('.body .finding').innerText();assert.match(f,/구청 청소년과예요/);assert.doesNotMatch(f,/안 적혀/);assert.match(f,/아직 따로 정한 방법이 없어요/,'earlier answer still shown');
   assert.equal(await p.locator('.answer-item').count(),2);assert.equal(await p.locator('.answer-item[role="status"]').count(),1);
   assert.deepEqual((await state(p)).asked,['appeal','who']);assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),false);}
  else assert.equal(await p.locator('[data-act="ask"]').count(),0);
  if(k==='camp')assert.match(await p.locator('.stage-screen').innerText(),/마을 신문[\s\S]*AI가 솔숲마을 차별/);
  if(k==='share')assert.match(await p.locator('.stage-screen').innerText(),/냥스타[\s\S]*공유 37/);
  await measure(p,k+'-hook',viewport);if(shots.includes(k+'-hook'))await shot(p,`${tag}-${k}-hook`,viewport===PHONE);
  await click(p,'.step-nav [data-act="next"]');
  await measure(p,k+'-check-start',viewport);
  for(const id of E.checks[k])await discover(p,k,id,wrongFirst);
  await measure(p,k+'-check-records',viewport);if(shots.includes(k+'-check-records'))await shot(p,`${tag}-${k}-check-records`,viewport===PHONE);
  judgments+=await judgeThree(p,k,judge);
  await measure(p,k+'-check-done',viewport);if(shots.includes(k+'-check'))await shot(p,`${tag}-${k}-check`,viewport===PHONE);
  await click(p,'.step-nav [data-act="next"]');
  await measure(p,k+'-choose',viewport);
  await click(p,`[data-act="choose"][data-id="${pick[k]}"]`);
  const s=await state(p);assert.equal(E.stepOf(s.scene),'result');assert.equal(s.cases[k].final,pick[k]);
  await measure(p,k+'-result',viewport);assert.equal(await p.locator('.body .unknown').count(),0,'result no longer ends with the unknown line');
  if(k==='photo'){const crop=await p.locator('.stage-photo canvas').getAttribute('data-crop');assert.equal(crop,(pick.photo==='all'?E.ALL:E.AUTO).join(','));}
  if(k==='face'){assert.equal(await p.locator('.stage-status').innerText(),pick.face==='release'?'입장 제한 해제':'입장 제한 중');assert.equal(await p.locator('img.actor.clerkOpen').count(),pick.face==='release'?1:0);}
  if(k==='writing')assert.equal(await p.locator('.stage-status').innerText(),pick.writing==='detector'?'발표: 빠짐':'발표: 그대로 진행');
  if(k==='camp'){const o=c.choose.options.find(x=>x.id===pick.camp);assert.equal(await p.locator('.body .status').innerText(),o.status);assert.ok((await p.locator('.stage-screen').innerText()).includes(o.screen[o.screen.length-1]),'screen card shows the result');assert.equal(await p.locator('.body .line.moa').count(),1);}
  if(c.solo){const o=c.choose.options.find(x=>x.id===pick[k]);assert.equal(await p.locator('.stage-status').count(),0,'solo: no status on the picture');assert.equal(await p.locator('.body .line.moa').count(),0,'solo: no 모아 feedback');
   assert.ok((await p.locator('.body').innerText()).includes(o.summary));assert.equal(await p.locator('.body .status').count(),0);assert.ok((await p.locator('.stage-screen').innerText()).includes(o.screen[o.screen.length-1]),'post card shows the result');}
  if(shots.includes(k+'-result'))await shot(p,`${tag}-${k}-result`,viewport===PHONE);
  await click(p,'.step-nav [data-act="next"]');
  await measure(p,k+'-follow-start',viewport);
  judgments+=await follow(p,k,judge,wrongFirst);
  await measure(p,k+'-follow-done',viewport);if(shots.includes(k+'-follow'))await shot(p,`${tag}-${k}-follow`,viewport===PHONE);
  await click(p,'.step-nav [data-act="next"]');
  await measure(p,k+'-notice-start',viewport);if(viewport===PHONE)await noticeReadable(p,k);await notice(p,k,notices[k]||'ok');await measure(p,k+'-notice-done',viewport);if(shots.includes(k+'-notice'))await shot(p,`${tag}-${k}-notice`,viewport===PHONE);
  await click(p,'.step-nav [data-act="next"]');
  await reflect(p,k,write[k]);await measure(p,k+'-reflect',viewport);
  if(k===E.CASES[E.CASES.length-1])assert.match(await p.locator('.step-nav [data-act="next"]').innerText(),/마지막 장면으로/);
  await click(p,'.step-nav [data-act="next"]');
  return judgments;}
// 휴대폰 미리 알리기: 글자 16px 이상, 누르는 곳 44px 이상(붙이기 전)
// 휴대폰 미리 알리기 붙이기 전 첫 화면(measure가 맨 위로 올린 뒤): 질문 제목·카드 전부·‘안내문 붙이기’ 버튼의 자리(아래 한 화면 검사가 쓴다)
const noticeScreen={};
async function noticeReadable(p,k){const r=await p.evaluate(()=>{const vis=e=>e.offsetParent&&e.textContent.trim(),R=s=>{const e=document.querySelector(s);return e?e.getBoundingClientRect():null;},cards=[...document.querySelectorAll('[data-act="notice-pick"]')].map(e=>e.getBoundingClientRect()),h1=R('h1'),post=R('[data-act="notice-post"]');
  return {font:Math.min(...[...document.querySelectorAll('.body p,.body button,.body button span')].filter(vis).map(e=>parseFloat(getComputedStyle(e).fontSize))),tap:Math.min(...[...document.querySelectorAll('.body button')].filter(vis).map(b=>b.getBoundingClientRect().height)),
   vh:innerHeight,h1:h1&&[Math.round(h1.top),Math.round(h1.bottom)],cards:cards.length,cardsBottom:cards.length?Math.round(Math.max(...cards.map(c=>c.bottom))):null,post:post&&Math.round(post.bottom),over:document.documentElement.scrollWidth>innerWidth};});
 assert.ok(r.font>=16,'notice text 16px+ '+k+' '+r.font);assert.ok(r.tap>=44,'notice tap 44px+ '+k+' '+r.tap);noticeScreen[k]=r;}
async function withPage(viewport,fn,init){const ctx=await browser.newContext({viewport,reducedMotion:'reduce'});if(init)await ctx.addInitScript(init);const p=throughTitle(await ctx.newPage());p.setDefaultTimeout(30000);try{return await fn(p);}finally{await ctx.close();}}
async function seedPage(p,obj){await p.goto(url);await p.evaluate(({KEY,obj})=>localStorage.setItem(KEY,JSON.stringify(obj)),{KEY,obj});await p.reload();}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));url=`http://127.0.0.1:${server.address().port}/`;
 browser=await chromium.launch({channel:'msedge',headless:true});
 const right=(k,i)=>i==='follow'?E.followAnswers[k]:E.answers[k][i];
 try{
  // 2026-11-14: 첫 화면 글자 = 게임이 실은 웹 글꼴 Pretendard(PC에 Pretendard가 없어도 — 'Pretendard 없음' 래퍼로 한 번 더 돌림)
  await withPage(DESKTOP,async p=>{await p.goto(url,{waitUntil:'domcontentloaded'});await assets(p);const f=await webFont(p,['.body','header .brand']);
   assert.ok(f.ok,'text drawn with the bundled Pretendard web font '+JSON.stringify(f));results.checks.push({webFont:f.out.map(x=>`${x.sel} ${x.weight} ${x.font}`).join(' · ')+' · loaded '+f.faces.join(',')});console.log('ok web font',JSON.stringify(f.out));});
  await withPage(DESKTOP,p=>play(p,{tag:'desktop',viewport:DESKTOP,pick:{photo:'all',writing:'review',face:'release',camp:'accurate',share:'explain'},judge:right,wrongFirst:false,
   shots:['photo-check','photo-follow','writing-check-records','writing-follow','face-follow','camp-hook','camp-check-records','camp-check','camp-result','camp-follow','camp-notice','share-hook','share-check-records','share-check','share-result','share-follow','share-notice','end','notebook'],
   write:{photo:{q2:'아직 확인하지 못한 것은 왜 오른쪽이 8점인지이고, 그것을 알려면 점수를 매긴 이유를 적은 기록이 필요하다.'},face:{q2:'아직 확인하지 못한 것은 점검이 끝났는지이고, 그것을 알려면 점검 기록이 필요하다.'},camp:{q1:'나는 선발 기준표를 보고, 구청이 가려진 항목의 영향을 더 설명해야 한다고 판단했다.'},share:{q2:'내가 AI로 만든 것을 나눈다면, 공개 게시물에는 AI로 만들었고 실제와 다르다고 알리겠다.'}},note:'어떤 정보를 썼는지 먼저 물어볼래.'}));
  await withPage(PHONE,p=>play(p,{tag:'phone',viewport:PHONE,pick:{photo:'auto',writing:'detector',face:'maintain',camp:'loud',share:'keep'},judge:()=>'confirmed',wrongFirst:true,
   shots:['photo-check','photo-follow','writing-check-records','face-follow','camp-hook','camp-check-records','camp-check','camp-result','camp-follow','share-hook','share-check-records','share-check','share-result','share-follow','end'],notices:{photo:'fix',writing:'wrong',face:'fix',camp:'fix',share:'fix'}}));
  // 휴대폰 390: 미리 알리기 화면(카드가 가장 많은 빵집, 이어하기 안내 없음)이 붙이기 전 한 화면 안팎
  {const hs=E.CASES.map(k=>[k,results.readability.find(x=>x.viewport==='390x844'&&x.screen===k+'-notice-start').pageHeight,results.readability.find(x=>x.viewport==='390x844'&&x.screen===k+'-notice-done').pageHeight]);
   // 카드 고르기(사건 1~3)는 한 화면 안팎. 사건 4·5 고치기(2026-11-12)는 칸 넷·셋이라 더 길다 — 잰 값만 남긴다(README).
   // 2026-11-14: ‘한 화면 안팎’을 페이지 전체 높이(≤ 844×1.05, 맨 아래 꼬리말·아직 꺼진 이전/다음 줄까지 셈)로 재던 것을, 붙이기 전 첫 화면(스크롤 없이)에
   // 질문 제목·카드 전부·‘안내문 붙이기’ 버튼이 다 보이는지로 바꿨다. Pretendard가 없는 PC(학교 Windows = 맑은 고딕)에서는 같은 화면이 도입 글 줄바꿈만으로
   // 55px 길어져(빵집 875 → 930px) 1.05배를 넘었지만, 학생이 할 일(카드 고르기·붙이기)은 그대로 첫 화면 안이었다. 글자 16px·누르는 곳 44px 검사는 그대로(noticeReadable)
   for(const [k] of hs)if(!E.noticeSlots[k]){const v=noticeScreen[k];assert.ok(v&&v.cards>0&&v.h1&&v.h1[0]>=0&&v.cardsBottom<=v.vh&&v.post!=null&&v.post<=v.vh&&!v.over,'phone '+k+' notice before posting: question, all cards and the post button on the first screen '+JSON.stringify(v));}
   results.checks.push({phoneNotice:'before posting / after: '+hs.map(([k,h,d])=>k+' '+h+'/'+d+'px').join(', ')+' (viewport 844) · first screen (cards bottom / post button bottom): '+hs.filter(([k])=>!E.noticeSlots[k]).map(([k])=>k+' '+noticeScreen[k].cardsBottom+'/'+noticeScreen[k].post+'px').join(', ')});}
  // 저장·이어하기·다시 선택·처음부터
  await withPage(PHONE,async p=>{
   await p.goto(url,{waitUntil:'domcontentloaded'});await p.evaluate(()=>localStorage.setItem('ethicity.player',JSON.stringify({nickname:'테스트<b>'})));
   await click(p,'[data-act="next"]');await click(p,'.step-nav [data-act="next"]');await discover(p,'photo','photo-original',false);
   await p.reload({waitUntil:'domcontentloaded'});let s=await state(p);assert.equal(s.scene,2);assert.deepEqual(s.evidence,['photo-original']);
   assert.match(await p.locator('.resume').innerText(),/이어서/);assert.match(await p.locator('#save-status').innerText(),/테스트<b>/);
   await discover(p,'photo','photo-rule',false);await click(p,'[data-act="judge"][data-id="unknown"]');
   await p.reload({waitUntil:'domcontentloaded'});assert.match(await p.locator('.judge .question-label').innerText(),/2\/3/,'resumes at the next judgment');
   await click(p,'[data-act="judge"][data-id="different"]');await click(p,'[data-act="judge-next"]');await click(p,'[data-act="judge"][data-id="unknown"]');
   await click(p,'.step-nav [data-act="next"]');assert.equal(await p.locator('.resume').count(),0,'resume notice disappears after moving on');
   await click(p,'[data-act="choose"][data-id="auto"]');await click(p,'[data-act="rechoose"]');await click(p,'[data-act="choose"][data-id="all"]');
   s=await state(p);assert.deepEqual(s.cases.photo,{first:'auto',final:'all'});
   await click(p,'.step-nav [data-act="next"]');await click(p,'[data-act="mark"][data-id="p1"][data-value="cut"]');
   await p.reload({waitUntil:'domcontentloaded'});s=await state(p);assert.equal(E.stepOf(s.scene),'follow');assert.equal(s.follows.photo.marks.p1,'cut');
   await click(p,'header [data-act="notebook"]');const note=await p.locator('#modal-body').innerText();
   assert.match(note,/1\. “이번 사진은[^”]*”\s*내 판단: 자료로는 알 수 없어 · 다시 볼 것 \(정리: 자료로 확인돼\)/);assert.match(note,/처음 조치\s*자동으로 자른 사진/);assert.match(note,/최종 조치\s*모두 나오는 사진/);
   await p.keyboard.press('Escape');assert.equal(await p.locator('dialog').isVisible(),false);
   await click(p,'header [data-act="settings"]');await click(p,'#modal-body [data-act="reset-ask"]');await click(p,'[data-act="reset"]');
   const saved=JSON.parse(await p.evaluate(k=>localStorage.getItem(k),KEY));assert.equal((await state(p)).scene,0);assert.equal(saved.scene,0);assert.equal(saved.version,9);
   assert.equal(await p.evaluate(()=>localStorage.getItem('ethicity.player')),JSON.stringify({nickname:'테스트<b>'}),'shared player data untouched');
   results.checks.push({saveResume:'mid-check and mid-judgment and mid-follow reload keep progress; rechoose keeps first; notebook lists judgments; reset clears only this game (version 9)'});
  });
  // 처음부터 다시 하기: '이름과 학번도 지우기'(기본 체크) — 체크면 함께 지우고, 풀면 이름·학번만 남긴다
  await withPage(PHONE,async p=>{const done=finishedState();done.reporter={name:'하늘',number:'10203'};
   for(const erase of [true,false]){await seedPage(p,done);assert.equal(await p.locator('[data-reporter="name"]').inputValue(),'하늘');
    await click(p,'header [data-act="settings"]');await click(p,'#modal-body [data-act="reset-ask"]');
    const box=p.locator('#modal-body input[type="checkbox"]#reset-reporter');assert.equal(await box.count(),1);assert.equal(await box.isChecked(),true,'checked by default');
    assert.match(await p.locator('#modal-body label[for="reset-reporter"], #modal-body label:has(#reset-reporter)').first().innerText(),/이름과 학번도 지우기/);
    const lb=await p.locator('#modal-body label:has(#reset-reporter)').boundingBox();assert.ok(lb.height>=44,'checkbox row tap target '+lb.height);
    if(!erase){await box.click();assert.equal(await box.isChecked(),false);}
    await click(p,'[data-act="reset"]');const saved=JSON.parse(await p.evaluate(k=>localStorage.getItem(k),KEY)),s=await state(p);
    assert.equal(s.scene,0);assert.equal(saved.scene,0);assert.equal(s.completed,false);assert.equal(s.notices.face.posted,null,'progress cleared');
    assert.deepEqual(saved.reporter,erase?{name:'',number:''}:{name:'하늘',number:'10203'},erase?'name/number erased':'name/number kept');
    await p.reload({waitUntil:'domcontentloaded'});assert.deepEqual((await state(p)).reporter,saved.reporter,'after reload');}
   results.checks.push({resetReporter:'reset dialog checkbox 이름과 학번도 지우기 checked by default → erased; unchecked → name/number kept, progress cleared, survives reload'});});
  // 키보드만으로 확인 조작
  await withPage(DESKTOP,async p=>{let s=E.initial();s.scene=2;s.furthest=2;await seedPage(p,s);
   await p.locator('[data-act="item"][data-id="photo-rule"]').focus();await p.keyboard.press('Enter');
   for(const i of [0,1,2]){await p.locator(`[data-act="region"][data-id="${i}"]`).focus();await p.keyboard.press('Enter');}
   assert.ok((await state(p)).evidence.includes('photo-rule'));results.checks.push({keyboard:'item and region buttons operable with Enter'});});
  // 이전 저장: version 1 revision 4 (scene 5 = 글 사건 시작), revision 3, 손상 저장
  await withPage(DESKTOP,async p=>{
   const r4={version:1,revision:4,scene:5,furthest:5,evidence:['photo-original','photo-rule'],judgments:{photo:'unknown',writing:null,face:null},cases:{photo:{first:'auto',final:'auto'},writing:{first:null,final:null},face:{first:null,final:null}},question:null,completed:false};
   await seedPage(p,r4);let s=await state(p);assert.equal(s.version,9);assert.equal(E.caseKey(s.scene),'writing');assert.equal(E.stepOf(s.scene),'hook');
   assert.match(await p.locator('h1').innerText(),/의심 표시가 붙은 원고/);await click(p,'.step-nav [data-act="next"]');assert.equal(E.stepOf((await state(p)).scene),'check');
   await click(p,'header [data-act="notebook"]');assert.match(await p.locator('#modal-body').innerText(),/이전 저장에서 넘어와 아직 안 함/);
   await click(p,'#modal-body [data-act="revisit"][data-scene="2"]');assert.match(await p.locator('.judge .question-label').innerText(),/2\/3/);
   const r3={version:1,revision:3,scene:7,furthest:7,evidence:['P1','P2','P3','W1','W2'],tasks:{},claims:{},attempts:{},assistedScenes:[],cases:{photo:{first:'auto',final:'manual',pending:null,help:false},writing:{first:null,final:null,pending:null,help:false},face:{first:null,final:null,pending:null,help:false}},crop:[0,0,1536,1024],completed:false};
   await seedPage(p,r3);s=await state(p);assert.equal(s.scene,E.sceneOf('writing','hook'));assert.equal(s.cases.photo.final,'all');
   await p.evaluate(k=>localStorage.setItem(k,'{broken'),KEY);await p.reload();assert.equal((await state(p)).scene,0);
   results.checks.push({legacySave:'v1 rev4 scene 5 resumes at writing case start, old judgment kept, new ones can be done from notebook; rev3 S07 resumes at writing case start; corrupt save starts at prologue'});});
  // version 2 저장(옛 장면 7 = 글 사건 직접 확인)이 version 4로 옮겨지고, 서술 칸은 빈 값
  await withPage(DESKTOP,async p=>{
   const v2={version:2,scene:7,furthest:7,evidence:[...E.checks.photo],judgments:{photo:E.answers.photo.slice(),writing:[null,null,null],face:[null,null,null]},cases:{photo:{first:'auto',final:'all'},writing:{first:null,final:null},face:{first:null,final:null}},
    follows:{photo:{marks:Object.fromEntries(E.followMarks.photo.ids.map((id,i)=>[id,E.truth[i]])),judgment:'different'},writing:{marks:{},judgment:null},face:{marks:{},judgment:null}},question:null,completed:false};
   await seedPage(p,v2);const s=await state(p);assert.equal(s.version,9);assert.equal(E.caseKey(s.scene),'writing');assert.equal(E.stepOf(s.scene),'check');
   assert.deepEqual(s.reflections.photo,{q1:'',q2:''});assert.deepEqual(s.cases.photo,{first:'auto',final:'all'});
   assert.equal(JSON.parse(await p.evaluate(k=>localStorage.getItem(k),KEY)).version,9,'same key, rewritten as version 9');
   await click(p,'.step-nav [data-act="back"]');await click(p,'.step-nav [data-act="back"]');assert.equal(E.stepOf((await state(p)).scene),'reflect','new reflection screen of the photo case can be opened');
   assert.equal(await p.locator('.empty-note:visible').count(),1);
   results.checks.push({v2Migration:'version 2 save at old scene 7 resumes at writing check as version 5 with empty reflections; photo reflection reachable'});});
  // version 3 저장(옛 장면 18 = 빵집 생각 정리, 서술 있음) → version 4: 세 사건 미리 알리기는 '아직 안 함', 이어하기는 그대로
  await withPage(DESKTOP,async p=>{const errors=[];p.on('pageerror',e=>errors.push(String(e)));
   const v3=oldSave(3);v3.scene=v3.furthest=18;v3.question=null;v3.completed=false;v3.reflections.face.q1='점검 기록';
   await seedPage(p,v3);let s=await state(p);assert.equal(s.version,9);assert.equal(s.scene,E.sceneOf('face','reflect'));assert.equal(s.reflections.face.q1,'점검 기록');
   assert.ok(OLD3.every(k=>s.notices[k].posted==='legacy'));assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),false,'not blocked');
   await click(p,'header [data-act="notebook"]');assert.equal(await p.locator('#modal-body [data-act="revisit"]').filter({hasText:'미리 알리기 해 보기'}).count(),3);
   for(const [i,k] of OLD3.entries())noticeShown(await p.locator('#modal-body .case-card').nth(i).innerText(),k,s,'legacy notebook');
   await click(p,`#modal-body [data-act="revisit"][data-scene="${E.sceneOf('writing','notice')}"]`);s=await state(p);assert.equal(s.scene,E.sceneOf('writing','notice'));
   assert.match(await p.locator('.body').innerText(),/이전 저장에서 넘어왔어. 이 단계는 아직 하지 않았어/);assert.equal(await p.locator('.step-nav [data-act="next"]').isDisabled(),false);
   for(const id of E.noticeCards.writing.must)await click(p,`[data-act="notice-pick"][data-id="${id}"]`);await click(p,'[data-act="notice-post"]');assert.match(await p.locator('.notice-verdict').innerText(),/다 맞았어/);
   await p.reload({waitUntil:'domcontentloaded'});s=await state(p);assert.deepEqual(s.notices.writing.posted,E.noticeCards.writing.must,'notice survives reload');assert.equal(await p.locator('.card-fb').count(),5,'feedback back after reload');
   await click(p,'header [data-act="notebook"]');const note=await p.locator('#modal-body').innerText();
   noticeShown(await p.locator('#modal-body .case-card').nth(1).innerText(),'writing',s,'notebook after legacy notice');assert.equal(await p.locator('#modal-body [data-act="revisit"]').filter({hasText:'미리 알리기 해 보기'}).count(),2);
   await p.keyboard.press('Escape');
   // 보고서까지 간 version 3 저장: 새 사건 4 첫 화면부터, 수첩 카드에 '이전 저장에서 넘어와 아직 안 함'
   const v3r=oldSave(3);v3r.scene=v3r.furthest=20;await seedPage(p,v3r);s=await state(p);assert.equal(s.scene,E.sceneOf('camp','hook'));assert.equal(s.completed,false);assert.deepEqual(s.asked,[]);
   await click(p,'header [data-act="notebook"]');for(const [i,k] of OLD3.entries())noticeShown(await p.locator('#modal-body .case-card').nth(i).innerText(),k,s,'legacy notebook (report save)');await p.keyboard.press('Escape');
   assert.deepEqual(errors,[]);results.checks.push({v3Migration:'version 3 save at face reflect: notices legacy, not blocked, notebook 미리 알리기 해 보기 ×3 → writing notice → post → reload keeps → notebook updated; v3 report save resumes at case 4 hook with legacy notices'});});
  // version 4·5 저장에서 다 마친 저장: 새 사건 4 첫 화면부터 이어 해 사건 4·5를 마치고 보고서까지. 사건 1~3 기록·서술 그대로, 옛 질문은 버림
  for(const ver of [4,5])await withPage(WIDE,async p=>{const errors=[];p.on('pageerror',e=>errors.push(String(e)));
   const old=oldSave(4);old.scene=old.furthest=ver===4?23:37;old.question='unknown';old.completed=true;old.reflections.writing={q1:'작성 기록',q2:'검사 이유'};old.finalNote='먼저 물어볼래';old.reporter={name:'하늘',number:'10203'};
   if(ver===5){old.version=5;delete old.question;old.asked=['unknown','input'];for(const k of ['library','recommend']){old.judgments[k]=[null,null,null];old.cases[k]={first:null,final:null};old.follows[k]={marks:{},judgment:null};old.reflections[k]={q1:'옛 사건',q2:''};old.notices[k]={picked:[],posted:null};}old.evidence.push('library-guide','recommend-reason');}
   await seedPage(p,old);await assets(p);let s=await state(p);assert.equal(s.version,9);assert.equal(s.scene,E.sceneOf('camp','hook'));assert.equal(s.completed,false);assert.deepEqual(s.asked,[]);
   assert.match(await p.locator('h1').innerText(),/겨울 캠프 명단/);assert.match(await p.locator('.resume').innerText(),/이어서/);
   for(const k of OLD3)assert.deepEqual(s.notices[k],old.notices[k],'posted notices kept '+k);
   const opts={tag:'v'+ver,viewport:WIDE,pick:{camp:'quiet',share:'tag'},judge:right,wrongFirst:false,shots:[]};
   await playCase(p,'camp',opts);await playCase(p,'share',opts);
   s=await state(p);assert.equal(s.scene,E.END);assert.equal(s.completed,true);assert.deepEqual(s.asked,['appeal','who']);
   await click(p,'.step-nav [data-act="next"]');assert.equal((await state(p)).scene,E.REPORT);
   await reportCheck(p,{writing:{q1:'작성 기록',q2:'검사 이유'}},'먼저 물어볼래');
   assert.match(await p.locator('#report-camp').innerText(),/구청 발표를 그대로 받아/);assert.match(await p.locator('#report-camp').innerText(),/3. “솔숲마을 신청자들은 지난 프로그램 참여 횟수가 적어, 이 항목에서 받은 점수도 낮았어.”/);assert.match(await p.locator('#report-share').innerText(),/“세 곳 가운데, 보는 사람이 AI로 만든 걸 안다고 적힌 곳은 DM뿐이야.”/);assert.match(await p.locator('#report-writing').innerText(),/검사 이유/);assert.equal(await p.locator('[data-reporter="name"]').inputValue(),'하늘');
   assert.deepEqual(errors,[]);results.checks.push({['v'+ver+'Migration']:'version '+ver+' completed save → new case 4 hook (resume notice, old question dropped), cases 1~3 kept; play case 4 (quiet) and case 5 (tag) → ending → report with 5 cases'});});
  // 서술 자동 저장·이어하기, 보고서 → 서술 고치기 → 보고서, 인쇄 제목, PDF 쪽수, 캡처(1280×800·390×844)
  const done=finishedState();
  for(const [tag,vp] of [['desktop1280',WIDE],['phone',PHONE]])await withPage(vp,async p=>{const errors=[];p.on('pageerror',e=>errors.push(String(e)));
   {const nt=JSON.parse(JSON.stringify(done)),fc=E.noticeCards.face,ids=[fc.must[0],fc.must[1],fc.conflict[0]];nt.scene=E.sceneOf('face','notice');nt.notices.face={picked:ids.slice(),posted:ids.slice()};await seedPage(p,nt);await assets(p);
    assert.equal(await p.locator('.card-fb').count(),6);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'no horizontal overflow on notice');
    const m=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return {page:document.documentElement.scrollHeight,vh:innerHeight,firstCard:Math.round(r('[data-act="notice-pick"]').top),post:Math.round(r('[data-act="notice-post"]').bottom),next:Math.round(r('.step-nav [data-act="next"]').bottom)};});
    results.checks.push({noticeLayout:`${tag}: page ${m.page}px / viewport ${m.vh}px, first card top ${m.firstCard}, post button bottom ${m.post}, next bottom ${m.next} (feedback shown)`});
    await shot(p,`${tag}-notice`,vp===PHONE);
    const fresh=JSON.parse(JSON.stringify(nt));fresh.notices.face={picked:[],posted:null};for(const k of ["camp","share"])fresh.notices[k]={picked:[],posted:null};fresh.furthest=fresh.scene;fresh.completed=false;fresh.question=null;fresh.finalNote='';await seedPage(p,fresh);await assets(p);
    const m2=await p.evaluate(()=>({page:document.documentElement.scrollHeight,vh:innerHeight,post:Math.round(document.querySelector('[data-act="notice-post"]').getBoundingClientRect().bottom)}));
    results.checks.push({noticeLayoutStart:`${tag}: before posting page ${m2.page}px / viewport ${m2.vh}px, post button bottom ${m2.post}`});
}
   const at=JSON.parse(JSON.stringify(done));at.scene=E.sceneOf('photo','reflect');await seedPage(p,at);
   const t1='아직 확인하지 못한 것은 왜 오른쪽이 8점인지이고, 그것을 알려면 점수 이유 기록이 필요하다.';
   await p.locator('textarea[data-reflect="q2"]').fill(t1);await p.reload({waitUntil:'domcontentloaded'});
   assert.equal(await p.locator('textarea[data-reflect="q2"]').inputValue(),t1,'reflection survives reload');assert.equal((await state(p)).reflections.photo.q2,t1);
   assert.equal(await p.locator('.write-q textarea').count(),1,'one box per case');assert.equal(await p.locator('.empty-note:visible').count(),0,'the filled box hides the note');
   await shot(p,`${tag}-reflect`,vp===PHONE);
   await click(p,'[data-act="to-report"]');assert.equal((await state(p)).scene,E.REPORT);assert.ok((await p.locator('#report-photo').innerText()).includes(t1));
   await click(p,`#report-writing [data-act="revisit"]`);assert.equal((await state(p)).scene,E.sceneOf('writing','reflect'),'edit jumps to that case');
   await p.locator('textarea[data-reflect="q2"]').fill('검사 이유');await click(p,'[data-act="to-report"]');assert.match(await p.locator('#report-writing').innerText(),/검사 이유/);
   await p.locator('[data-reporter="name"]').fill('하늘');await p.locator('[data-reporter="number"]').fill('10203');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'no horizontal overflow on report');
   await shot(p,`${tag}-report`,true);
   const title=await p.evaluate(()=>{window.print=()=>{window.__printed=document.title;};return document.title;});
   await click(p,'[data-act="print"]');const printed=await p.evaluate(()=>window.__printed);assert.match(printed,/^투명성_보고서_하늘_\d{4}-\d{2}-\d{2}$/);
   await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));assert.equal(await p.evaluate(()=>document.title),title,'title restored after print');
   if(vp===WIDE){// 가장 긴 경우: 서술 여섯 칸과 마지막 서술을 모두 200자 넘게 채운다
    const long='나는 자료를 보고 판단했다. '.repeat(15),full=JSON.parse(JSON.stringify(done));for(const k of E.CASES)full.reflections[k]={q1:long,q2:long};full.finalNote=long;full.reporter={name:'하늘',number:'10203'};
    for(const k of E.CASES){const n=E.noticeCards[k],ids=[...n.must.slice(1),...n.nice,...n.conflict,...n.promise];full.notices[k]={picked:ids.slice(),posted:ids.slice()};
     if(E.noticeSlots[k]){const c=Object.fromEntries(E.noticeSlots[k].map(x=>[x.id,x.options.filter(o=>!['keep','drop','blank'].includes(o)).sort((a,b)=>(cardText(k,b)||'').length-(cardText(k,a)||'').length)[0]]));full.notices[k]={mode:'fix',choice:c,posted:{...c}};}} // 가장 긴 안내문: 빠진 카드 + 붙인 카드 모두
    for(const [label,st] of [['some empty',await state(p)],['all 200+ chars, longest notices',full]]){await seedPage(p,st);await p.emulateMedia({media:'print'});
     const hidden=await p.evaluate(()=>['header','footer','.report-actions','[data-act="print"]','#report-photo [data-act="revisit"]'].map(q=>getComputedStyle(document.querySelector(q)).display));assert.ok(hidden.every(d=>d==='none'),'print hides menu and buttons '+hidden);
     const tags=await p.locator('.verdict .v-tag').allInnerTexts();assert.ok(tags.length===20&&tags.every(t=>t==='정답'||t==='다시 볼 것'),'right/wrong written in words');
     const ntags=await p.locator('.notice-sum .v-tag').allInnerTexts();assert.ok(ntags.length===5&&ntags.every(t=>t==='다 맞음'||t==='고칠 점 있음'),'notice verdict in words '+ntags);
     if(label==='some empty')await p.screenshot({path:path.join(shotDir,'print-preview.png'),fullPage:true});
     const pdf=await p.pdf({preferCSSPageSize:true});const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;
     assert.ok(pages>=1&&pages<=4,`PDF ${label}: ${pages} pages`);
     // 사건 카드가 페이지 사이에서 끊기지 않는다(카드마다 break-inside: avoid)
     assert.ok((await p.locator('.case-card').evaluateAll(a=>a.map(c=>getComputedStyle(c).breakInside))).every(v=>v==='avoid'),'cards not split');results.checks.push({printPdf:`${label}: ${pages} pages (A4, 15mm)`});await p.emulateMedia({media:'screen'});}
   }
   assert.deepEqual(errors,[]);results.checks.push({reportEdit:`${tag}: reflection autosave+reload, report → 서술 고치기 → 보고서, print title ${printed} restored on afterprint`});});
  // 피드백 2: 이름표·작은 얼굴, '자료 ·' 머리말, 세 구역을 다 눌러도 화면이 움직이지 않음
  for(const vp of [DESKTOP,PHONE])await withPage(vp,async p=>{await p.goto(url,{waitUntil:'domcontentloaded'});await assets(p);
   assert.equal(await p.locator('.line').first().locator('.portrait').count(),0,'마을 사람들 has no portrait');
   await click(p,'[data-act="next"]');assert.deepEqual(await p.locator('.stage .name-tag').allInnerTexts(),['모아','루루','담이']);
   assert.deepEqual(await p.locator('.stage img.actor').evaluateAll(a=>a.map(i=>i.alt)),['모아','루루','담이'],'actor alt text kept');
   assert.equal(await p.locator('.line .portrait img').count(),2,'portraits next to 루루 and 담이');
   await click(p,'.step-nav [data-act="next"]');await click(p,'[data-act="item"][data-id="photo-original"]');await click(p,'[data-act="spot"][data-id="2"]');
   await click(p,'[data-act="item"][data-id="photo-rule"]');assert.equal((await p.locator('.visual .evidence-head').innerText()).replace(/\s+/g,' '),'자료 · AI의 자르기 기준');
   await click(p,'[data-act="region"][data-id="0"]');await click(p,'[data-act="region"][data-id="1"]');
   // 사진이 화면 맨 위에 오도록 내려 둔 상태에서 마지막 구역을 누른다
   await p.evaluate(()=>window.scrollTo(0,document.querySelector('.visual').getBoundingClientRect().top+scrollY-8));const y0=await p.evaluate(()=>scrollY);
   await p.locator('[data-act="region"][data-id="2"]').click();await p.waitForTimeout(400);const y1=await p.evaluate(()=>scrollY);
   assert.equal(y1,y0,`no auto-scroll after the third region (${vp.width}px)`);assert.equal(await p.locator('.cue').count(),1);assert.equal(await p.locator('.judge-card').count(),1);
   assert.equal(await p.locator('.judge-say cite .portrait').count(),1);
   results.checks.push({feedback2:`${vp.width}px: name tags + alt, portraits, 자료 header, scrollY ${y0}→${y1} after third region`});});
  // 사건 4·5 새 그림: 없으면 대신 그림, 그 경로에 .webp(게임용 사본)나 .png(원본)가 있으면 저절로 그것을 쓴다
  {const at=JSON.parse(JSON.stringify(finishedState()));at.scene=E.sceneOf('camp','hook');
   const NEW=D.art.newArt,srcs=async p=>p.evaluate(()=>({bg:document.querySelector('.backdrop').getAttribute('src'),actors:[...document.querySelectorAll('.stage img.actor')].map(i=>i.getAttribute('src'))}));
   const settle=async p=>{await p.waitForTimeout(600);await assets(p);};
   // ① 파일이 하나도 없을 때(경로를 404로 막음): 지시서의 대신 그림
   await withPage(WIDE,async p=>{const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.route(/assets\/s0[45]\//,r=>r.fulfill({status:404,body:''}));
    await seedPage(p,at);await settle(p);let s=await srcs(p);assert.equal(s.bg,'assets/remaining/bg-school-corridor.webp');assert.ok(s.actors.includes('assets/s01/dami-hurt.webp'));
    assert.deepEqual(await p.evaluate(()=>TransparencyGame.art()),{});
    assert.equal(await p.locator('.stage .sky-art').count(),0);at.scene=E.sceneOf('share','hook');await seedPage(p,at);await settle(p);s=await srcs(p);assert.equal(s.bg,'assets/remaining/bg-repair-shop.webp');
    assert.deepEqual(s.actors,['assets/s01/lulu-concerned.webp','assets/s01/moa-attentive.webp','assets/remaining/bami-concerned.webp']);assert.deepEqual(errors,[]);});
   // ② .webp가 응답하면 .png보다 먼저 쓴다(기존 그림 바이트로 흉내)
   at.scene=E.sceneOf('camp','hook');const fake=fs.readFileSync(path.join(root,'assets/remaining/bg-school-corridor.webp'));
   await withPage(WIDE,async p=>{await p.route(/assets\/s0[45]\//,r=>r.fulfill({status:404,body:''}));await p.route(/assets\/s04\/bg-newsroom\.webp$/,r=>r.fulfill({status:200,contentType:'image/webp',body:fake}));
    await seedPage(p,at);await settle(p);assert.equal((await srcs(p)).bg,'assets/s04/bg-newsroom.webp');assert.deepEqual(await p.evaluate(()=>TransparencyGame.art()),{newsroom:'assets/s04/bg-newsroom.webp'});});
   // ③ 지금 디스크에 있는 파일: 있는 것은 모두 쓰인다(.webp가 있으면 .webp)
   const onDisk=Object.fromEntries(Object.entries(NEW).map(([k,{base,alt}])=>[k,[base,alt].filter(Boolean).flatMap(b=>['webp','png'].map(x=>b+'.'+x)).find(f=>fs.existsSync(path.join(root,f)))]).filter(([,f])=>f));
   await withPage(WIDE,async p=>{await seedPage(p,at);await settle(p);assert.deepEqual(await p.evaluate(()=>TransparencyGame.art()),onDisk);
    if(onDisk.newsroom)assert.equal((await srcs(p)).bg,onDisk.newsroom);if(onDisk.damiLetter)assert.ok((await srcs(p)).actors.includes(onDisk.damiLetter));});
   // 아트 보관함: 배경 6, 새 그림 5가 모두 열린다
   await withPage(WIDE,async p=>{const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(url+'art.html');await p.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:60000});
    assert.equal(await p.locator('#backgrounds img').count(),6);const srcs2=await p.locator('img').evaluateAll(a=>a.map(i=>i.getAttribute('src')));
    for(const [k,f] of Object.entries(onDisk))if(!NEW[k].code)assert.ok(srcs2.includes(f.replace(/\.png$/,'.webp'))||srcs2.includes(f),'gallery shows '+k);assert.deepEqual(errors,[]);});
   results.checks.push({newArt:'missing → fallback pictures (corridor, repair shop, old poses); .webp preferred over .png; on disk now: '+(Object.values(onDisk).join(', ')||'none')});}
  await withPage(PHONE,async p=>{const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);await click(p,'[data-act="next"]');await click(p,'.step-nav [data-act="next"]');
   assert.equal((await state(p)).scene,2);assert.match(await p.locator('#save-status').innerText(),/저장할 수 없어/);assert.deepEqual(errors,[]);results.checks.push({storageBlocked:'playable in current window with notice'});},
   ()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});});
 }finally{await browser.close();server.close();}
 const before=fs.existsSync(path.join(__dirname,'readability-before.json'))?JSON.parse(fs.readFileSync(path.join(__dirname,'readability-before.json'),'utf8')):null;
 const sum=list=>({screens:list.length,avgChars:Math.round(list.reduce((a,x)=>a+x.chars,0)/list.length),maxChars:Math.max(...list.map(x=>x.chars)),maxButtons:Math.max(...list.map(x=>x.buttons))});
 const desk=results.readability.filter(x=>x.viewport==='1366x768');
 // 읽는 양: 화면마다 가장 많이 펼친 상태(…-done, -records, result 등)를 더한다. 같은 화면의 시작 상태는 겹치므로 뺀다.
 const readTotal=desk.filter(x=>!/check-start|follow-start|^end$/.test(x.screen)).reduce((a,x)=>a+x.chars,0);
 results.summary={after1366:sum(desk),originalBefore1366:before?sum(before.filter(x=>x.state==='done')):null,
  desktopQuestionAndFirstActionInView:desk.filter(x=>x.questionInView&&x.firstActionInView).length+'/'+desk.length,
  phoneMaxPageHeight:Math.max(...results.readability.filter(x=>x.viewport==='390x844').map(x=>x.pageHeight)),
  desktopPath:{judgments:results.paths[0].judgments,clicks:results.paths[0].clicks,readChars:readTotal}};
 fs.writeFileSync(path.join(__dirname,'flow-results.json'),JSON.stringify(results,null,1));
 console.log(JSON.stringify(results.summary,null,1));console.log('PASS paths',results.paths.length,'checks',results.checks.length);
})().catch(e=>{console.error(e);try{browser?.close();}catch{}server.close();process.exit(1);});
