// 2026-12-27 「살아 있는 마을」 — 화면 검사(규칙·수치 쪽은 tests/crowd.test.mjs). 브라우저는 한 번에 하나(D:\Works\.browser-test.lock)
//  plan  계획: 사람 카드 숫자 = 엔진(노선 없음 판정) · 노선을 이으면 늘어남 · 희망선 · AI의 눈 · 한꺼번에 생긴 새 건물이 모두 제 높이
//  ride  운행: 동행 화면(크게·지도로·Esc·접기 기억) · 크게 보는 동안 지도 표시 숨김·재생 느리게 · 그려진 사람 수 = 지금 밖에 있는 사람 수 · 여섯 자리 수지에서 시계 글자 안 겹침
//  night 23:00 밤의 마을 → 누르면 결과 · 켜진 창 = 도착 · 엔딩 모음 5장 · 그림 저장 이름 · 결과 계산은 그대로
//  phone 390×844·844×390: ‘함께 타기’ 버튼·가로 넘침 0·얼굴 한 줄 / flat ?no3d=1·?fx=low·움직임 줄이기: 동행 화면 없이 끝까지, 밤 지도는 있음 / rand 랜덤 8단계·새로고침 이어하기
// 실행: PLAYWRIGHT_MODULE=… node publicness/tests/living-1227-browser.mjs [plan,ride,…]
import { createRequire } from 'node:module'; import { startServer } from './serve.mjs';
const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), { PLAN } = require('./playtest-1111-plan.cjs');
const server = await startServer(0), browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const base = `http://127.0.0.1:${server.address().port}/publicness/`, only = (process.argv[2] || 'plan,ride,night,phone,flat,rand').split(','), fails = [];
const check = (c, m) => { console.log((c ? '  ok ' : '  FAIL ') + m); if (!c) fails.push(m); };
async function open(q, w = 1366, h = 768, o = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, ...o }), errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.setDefaultTimeout(30000);
  await page.goto(base + q, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.PB && PB.App && PB.Session); return { page, errors };
}
/* 무난한 계획으로 phase단계 계획 화면까지. empty면 마지막 단계는 빈 지도 */
const go = (page, phase, empty) => page.evaluate(([PLAN, phase, empty]) => {
  const A = PB.App, S = PB.Session; A.startGame(); const s = A.s; s.tutorialSeen = true;
  const put = (pl) => { S.beginPlan(s); s.draft.routes = []; s.draft.buses.forEach((b) => { b.routeNum = null; }); pl.forEach(([nodes, n], i) => { s.draft.routes.push({ num: i + 1, nodes: nodes.slice(), stops: nodes.map(() => true), autoPlaced: true }); for (let k = 0; k < n; k++) { const b = s.draft.buses.find((x) => x.routeNum == null && !x.leased); if (b) b.routeNum = i + 1; } });
    if (s.phase === 3) PB.Choices.set(s, 'petition', 'choice', 'reflect'); if (s.phase === 4) PB.Choices.set(s, 'elder', 'choice', 'keep'); };
  while (s.phase < phase) { put(PLAN[s.phase - 1]); S.startRun(s); S.finishRun(s); S.nextPhase(s); }
  put(empty ? [] : PLAN[phase - 1]); A.enterPlan(); document.querySelectorAll('dialog[open]').forEach((d) => d.close());
}, [PLAN, phase, !!empty]);
const depart = async (page) => { await page.locator('#btn-depart').click(); await page.waitForTimeout(300); if (await page.locator('#confirm-depart').evaluate((d) => d.open)) await page.locator('#confirm-yes').click(); await page.waitForFunction(() => document.body.dataset.screen === 'run'); };
const until = (page, t) => page.waitForFunction((t) => { const b = document.querySelector('#run-pause'), r = PB.UI.runState(); if (b && b.getAttribute('aria-pressed') === 'true') b.click(); if (!r) return true; window.__pbFast = r.tf < t - 55; /* 빠른 재생은 한 번에 50분까지 건너뛸 수 있다 */ if (!window.__pbFast && r.speed !== 2) document.querySelector('#speed-2').click(); return r.tf >= t; }, t, { polling: 'raf' });
const over = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const run = async (name, f) => { if (only.includes(name)) { console.log(name); try { await f(); } catch (e) { check(false, name + ' ' + e.message.split('\n')[0]); } } };

await run('plan', async () => {
  const { page, errors } = await open('?fx=high'); await go(page, 1, true); await page.waitForSelector('#town-card', { state: 'visible' });
  const card = () => page.evaluate(() => ({ ok: +document.querySelector('.town-count b').textContent, text: document.querySelector('.town-count').textContent, rows: document.querySelectorAll('.town-row').length }));
  const a = await card(); check(a.ok === 0 && / \/ 139명/.test(a.text), '빈 지도: 이어진 사람 ' + a.text);
  await page.evaluate((r) => { const s = PB.App.s; s.draft.routes = [{ num: 1, nodes: r[0].slice(), stops: r[0].map(() => true), autoPlaced: true }]; s.draft.buses[0].routeNum = 1; PB.App.syncStage(); }, PLAN[0][0]);
  await page.waitForFunction(() => +document.querySelector('.town-count b').textContent > 0); const b = await card(); check(b.ok > 0 && b.ok < 139, '노선 하나: ' + b.text);
  await page.locator('.town-row').first().click(); const n = await page.locator('#desire-lines path.desire').count(); check(n > 0, '희망선 ' + n + '줄'); await page.locator('.town-row').first().click();
  await page.mouse.move(500, 760); await page.waitForTimeout(200); check(await page.locator('#desire-lines path').count() === 0, '다시 누르면 사라짐');
  await page.locator('#btn-ai').click().catch(() => page.getByRole('button', { name: 'AI 제안' }).first().click()); await page.locator('#btn-ai-eyes').click(); const t = await page.locator('#ai-eyes').innerText(), m = t.match(/(\d+)명만[\s\S]*?(\d+)명은/);
  check(m && +m[1] + +m[2] === 139, 'AI의 눈: ' + t); await page.locator('#btn-ai-eyes').click(); check(await page.locator('#stage.ai-eyes-on').count() === 0, '실제 마을로 돌아옴');
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close())); await go(page, 5); await page.waitForTimeout(2500);
  const h = await page.evaluate(() => PB.App.view.world.info().heights); check(Object.keys(h).length === 11 && Object.values(h).every((v) => v > 2), '한꺼번에 생긴 건물 높이 ' + JSON.stringify(h));
  check(!errors.length, '오류 0 ' + errors.join(' | ')); await page.close();
});
await run('ride', async () => {
  const { page, errors } = await open('?fx=high'); await go(page, 5); await page.waitForTimeout(600); await depart(page); await until(page, 14); await page.evaluate(() => { window.__pbFast = false; });
  check(await page.locator('#ride-view').isVisible(), '작은 동행 화면이 오른쪽 칸에'); await page.waitForTimeout(400);
  const c = await page.evaluate(() => { const c = document.querySelector('.ride-canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4000) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size; }); check(c > 20, '동행 화면에 그림이 있음(색 ' + c + '가지)');
  await page.waitForFunction(() => { const r = PB.UI.runState(); if (r.paused) return true; document.querySelector('#run-pause').click(); return false; }); await page.waitForTimeout(400); /* 11:00에 저절로 멈춘 때도 있다 */
  const p = await page.evaluate(() => { const s = PB.App.s, W = s.config.bus.window, cr = PB.Crowd.build(s.current.result, W), t = PB.UI.runState().tf; return { drawn: PB.App.view.world.info().people, want: cr.actors.filter((a) => { const g = PB.Crowd.at(a, t); return g && g.kind !== 'ride'; }).length }; }); check(Math.abs(p.drawn - p.want) <= 2 && p.drawn > 0, '밖에 있는 사람 ' + p.drawn + ' = 기록 ' + p.want);
  await page.evaluate(() => { PB.Ride.choose('jun'); PB.Ride.setFull(true); }); await page.waitForTimeout(500);
  const f = await page.evaluate(() => ({ on: document.querySelector('#stage').classList.contains('ride-on'), net: getComputedStyle(document.querySelector('#net-layer')).visibility, pace: PB.Ride.pace(), cap: document.querySelector('.ride-caption').textContent })); check(f.on && f.net === 'hidden' && /^준/.test(f.cap), '크게: 지도 표시 숨김 · ' + f.cap); check(f.pace <= 1, '재생 비율 ' + f.pace); check(await page.evaluate(() => PB.UI.runState().paused && PB.App.view.world.info().ride.id === 'jun'), '멈춘 채로 사람을 바꿔도 화면이 따라감');
  await page.keyboard.press('Escape'); await page.waitForTimeout(200); check(!(await page.evaluate(() => PB.Ride.state().full)) && await page.evaluate(() => getComputedStyle(document.querySelector('#net-layer')).visibility) === 'visible', 'Esc로 지도 복귀');
  await until(page, 103); await page.evaluate(() => { window.__pbFast = false; }); const g = await page.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return { gap: r('#minimal-profit small').left - r('#clock-period').right, text: document.querySelector('#minimal-profit strong').textContent }; }); check(g.gap >= 6, '시계와 ‘지금까지’ 사이 ' + g.gap.toFixed(0) + 'px (' + g.text + ')');
  await page.locator('#ride-view button[aria-label*="접기"]').click(); check(await page.evaluate(() => localStorage.getItem('ethicity.publicness.ride')) === '0' && await page.locator('#ride-open').isVisible(), '접으면 기억하고 ‘함께 타기’ 버튼이 남음');
  check(!errors.length, '오류 0 ' + errors.join(' | ')); await page.close();
});
await run('night', async () => {
  const { page, errors } = await open('?fx=high'); await go(page, 5); await page.waitForTimeout(600); await depart(page); await until(page, 116); await page.evaluate(() => { window.__pbFast = false; });
  await page.waitForSelector('#night-finale'); const t = await page.locator('#night-finale').innerText(); await page.waitForTimeout(400); await page.locator('#night-finale').click(); await page.waitForFunction(() => document.body.dataset.screen !== 'run');
  const r = await page.evaluate(() => { const h = PB.App.s.history.slice(-1)[0], z = PB.Crowd.lightSum(PB.Crowd.lightsOf(h)); return { z, cap: document.querySelector('#night-map figcaption').textContent, head: document.body.innerText.match(/중 (\d+)건이 도착/)[1], label: document.querySelector('#night-map canvas').getAttribute('aria-label') }; });
  check(t.includes(String(r.z.lit)) && r.cap.includes('켜진 창 ' + r.z.lit) && +r.head === r.z.lit, '밤의 마을·결과 그림·문장의 도착 수가 같음 ' + r.z.lit); check(/밤 지도/.test(r.label), '읽어 주는 설명 ' + r.label);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && /학기 마무리 보기/.test(x.textContent)); b.click(); }); await page.waitForSelector('#night-gallery', { timeout: 20000, state: 'attached' });
  check(await page.locator('#night-gallery li').count() === 5, '단계별 밤 5장'); const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => document.querySelector('#btn-night-save').click())]); check(d.suggestedFilename() === '우리마을의밤.png', '그림 저장 ' + d.suggestedFilename());
  check(!errors.length, '오류 0 ' + errors.join(' | ')); await page.close();
});
await run('phone', async () => {
  for (const [w, h] of [[390, 844], [844, 390]]) { const { page, errors } = await open('?fx=high', w, h, { hasTouch: true, isMobile: true }); await go(page, 5); await page.waitForTimeout(600); await depart(page); await until(page, 12); await page.evaluate(() => { window.__pbFast = false; });
    const T = `${w}×${h} `; await page.locator('#ride-open').click(); await page.waitForTimeout(500); const q = await page.evaluate(() => { const y = [...document.querySelectorAll('.ride-chip')].map((e) => e.getBoundingClientRect()), s = document.querySelector('#stage').getBoundingClientRect(); return { rows: new Set(y.map((r) => Math.round(r.top + r.height / 2))).size, inside: y.every((r) => r.left >= s.left - 1 && r.right <= s.right + 1), n: y.length, min: Math.min(...y.map((r) => r.height)) }; });
    check(q.rows === 1 && q.inside && q.n === 7 && q.min >= 40, T + '얼굴 버튼 한 줄 ' + JSON.stringify(q)); check(await over(page) <= 0, T + '가로 넘침 0'); await page.getByRole('button', { name: /지도로/ }).first().click(); check(!(await page.evaluate(() => PB.Ride.state().full)), T + '지도로'); check(!errors.length, T + '오류 0 ' + errors.join(' | ')); await page.close(); }
});
await run('flat', async () => {
  for (const [q, o, n] of [['?no3d=1', {}, '2D'], ['?fx=low', {}, '저사양'], ['?fx=high', { reducedMotion: 'reduce' }, '움직임 줄이기']]) { const { page, errors } = await open(q, 1366, 768, o); await go(page, 2); await page.waitForTimeout(500); await depart(page); await until(page, 30); await page.evaluate(() => { window.__pbFast = false; }); await page.waitForTimeout(200);
    if (n !== '움직임 줄이기') check(await page.locator('#ride-view:visible, #ride-open:visible').count() === 0, n + ': 동행 화면 없음'); await page.evaluate(() => { window.__pbFast = true; }); await page.waitForFunction(() => { const b = document.querySelector('#run-pause'); if (b && b.getAttribute('aria-pressed') === 'true') b.click(); return document.body.dataset.screen !== 'run'; });
    check(await page.locator('#night-map canvas').isVisible(), n + ': 결과 밤 지도'); check(!errors.length, n + ': 오류 0 ' + errors.join(' | ')); await page.close(); }
});
await run('rand', async () => {
  const R = require('../tools/random-finance-1112.cjs'), S = require('../js/session.js'), cfg = require('../js/config.js'), SEED = 245525538, PL = {}, s0 = S.create(cfg, { mode: 'random', seed: SEED });
  for (;;) { R.lay(s0, R.moderate(s0), 0); R.answer(s0); PL[s0.phase] = { routes: JSON.parse(JSON.stringify(s0.draft.routes)), buses: Object.fromEntries(s0.draft.buses.map((b) => [b.id, b.routeNum])) }; if (s0.phase >= 8) break; S.startRun(s0); S.finishRun(s0); if (S.nextPhase(s0) === false) break; }
  const last = Math.max(...Object.keys(PL).map(Number)), { page, errors } = await open('?fx=high&seed=' + SEED);
  await page.evaluate(([PL, last]) => { const A = PB.App, S = PB.Session; A.startGame(); const s = A.s; s.tutorialSeen = true; for (;;) { S.beginPlan(s); const p = PL[s.phase]; s.draft.routes = p.routes; s.draft.buses.forEach((b) => { b.routeNum = p.buses[b.id] == null ? null : p.buses[b.id]; }); if (s.phase === 3) PB.Choices.set(s, 'petition', 'choice', 'reflect'); if (s.phase === 4) PB.Choices.set(s, 'elder', 'choice', 'keep'); if (s.phase >= last) break; S.startRun(s); S.finishRun(s); S.nextPhase(s); } A.enterPlan(); document.querySelectorAll('dialog[open]').forEach((d) => d.close()); }, [PL, last]);
  await page.waitForTimeout(1500); const i = await page.evaluate(() => ({ phase: PB.App.s.phase, mode: PB.App.s.config.mode || PB.App.s.mode, h: PB.App.view.world.info().heights })); check(i.phase === last && Object.values(i.h).every((v) => v > 1), '랜덤 ' + i.phase + '단계 건물 ' + Object.keys(i.h).length + '곳'); await page.screenshot({ path: (process.env.SHOT_DIR || 'publicness/tests') + '/_shot-living-rand.png' }).catch(() => {});
  await depart(page); await until(page, 30); await page.evaluate(() => { window.__pbFast = false; }); check((await page.evaluate(() => PB.App.view.world.info().people)) > 0, '랜덤 운행: 사람이 보임');
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.PB && PB.App); const cont = page.locator('#btn-continue'); check(await cont.isVisible(), '새로고침 뒤 이어하기'); await cont.click(); await page.waitForTimeout(1200); check(['plan', 'run'].includes(await page.evaluate(() => document.body.dataset.screen)), '이어서 진행'); check(!errors.length, '오류 0 ' + errors.join(' | ')); await page.close();
});
await browser.close(); server.close(); console.log(fails.length ? 'FAIL living-1227 ' + fails.length : 'PASS living-1227'); process.exit(fails.length ? 1 : 0);
