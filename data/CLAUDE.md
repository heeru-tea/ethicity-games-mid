# CLAUDE.md — 「데이터 러너: 끊어진 도시」(data) 인수인계

## ★지금 상태 (2026-12-09, 4 임무 'data' → 'date' 사례 뺌 + 3 임무 브리핑 장면 = 사진)
- **사용자 결정(재논의 금지)**: 4 임무에서 'data'를 'date'로 잘못 읽거나 'date' 이름표를 붙이는 사례를 **뺐다** — 학생이 영어 철자 차이에 매달려 '학습 자료와 이름표가 채점에 미치는 영향'을 놓쳤다. **'data' = 데이터(맞는 답)는 그대로**(`alt_data`·조합 `S3_data`·브리핑 샘플·채점 시연 gr10). 영어 오타 사례를 새로 넣지 말 것.
- 바뀐 데이터(`missions/m4.js`만): `labelExtra`에서 `date` 삭제(보기 밖 낱말은 `en_ai` 하나) · 가짜 `x_date`(2장) 삭제 → 그 2장 몫은 이미 있는 **`x_algo_ai`(흘려 쓴 '알고리즘' + '인공지능' 이름표) 2 → 4장**(코스 46장·② 9장·①:② 비율 그대로, 가짜는 S1 6 · S2 5 · S3 2) · 채점 시연 `gr6`('data' → 'date' ✕) 삭제 = **13장**, `danger:S3`는 `gr2`('AI' 답안지)로. 일괄 치환하지 않음('date'를 '데이터'로 바꾸면 맞는 답에 ✕가 남는다 — 카드·원인·시연을 같이 뺌).
- 따라 바뀐 것: `js/cards.js` labelColors `date` 삭제(주석) · 4 임무 코스는 seed가 같아도 **배치가 달라짐**(카드 구성이 바뀌어서 — 4 임무 코스 스냅숏은 원래 없음). 옛 저장에 `x_date`·이름표 `date`가 있으면 `Save.fitsMission` → 4 임무 브리핑으로(전부터 있던 길, `save.test`). 첫 판정 스냅숏(`firstGrade`)의 gr6은 표에서 그냥 빠진다(`GradeCompare.rows`는 지금 grading만 돈다).
- **3 임무 브리핑 장면 카드 = 사진**(사용자: 달리며 보는 카드는 새 그림인데 시작 전 화면은 옛 그림): 원인 = 브리핑(`ui-story briefScenes`)은 카드 그림이 아니라 장면 그림 `CardArt.scene`(Canvas 거리)을 쓴다. `missions/m3.js` 장면 `art.img` = `assets/cards/city/{station,market,river,crossing}_now.webp`(연습 임무와 같은 길 — `<img>`로 바로, 못 읽으면 Canvas). 승인 전 [브리핑 사진 다시 보기]도 같은 함수. **남긴 것: 3 임무 장면 결과 컷·길 안내 시연은 Canvas 그대로**(통과·실패 표시를 그 위에 그림 — 사진으로 바꾸려면 `drawViewScene`에 사진 바탕 + 표시 겹치기, 사진이 오염되는 플래그 없는 file:// 대비 필요).
- 테스트: 단위 457(`m4.test` 'no date case' 새로 · m4·result-line·josa·save 기대값) · 브라우저 새 `m4-nodate-browser`(1280·390: ① 도입~완료 화면 글·alt에 date 없음 ② 'data' 답안지 gr10 = 데이터 ○ / 1장뿐이면 사람 채점 ③ 틀린 이름표 2장 → 멈춤·S2 위험 → 크게 보기에서 '알고리즘'으로 고침 → 다시 채점 전부 ○ → 전후 비교 '이름표 고침 2장') · `m4-browser`(보기 밖 카드 = x_ai_raw, 시연 13장) · `m3-browser`(브리핑 그림 4장 src·읽힘). 스크린샷 `_shot-m4-nodate-*`.
- 미확인: 실제 학생 플레이(S2에 틀린 이름표가 5장이 된 체감 난이도), 실기기, 교사 검수(문장은 기존 것만 씀 — 새 문장 없음).

## ★지금 상태 (2026-11-10, 손맛·성능·첫 로딩 + 4 임무 개인정보 수정)
- **스와이프 즉시 반응**(`js/input.js tracker`): 손가락이 swipeMin(30px)을 넘는 순간 레인 이동(전엔 뗄 때), 한 번 밀기 = 한 칸. 단위 `input.test`(tracker 3) · `touch-browser`(떼기 전에 옮겨짐 — 브라우저가 touchmove를 프레임에 묶어 보내므로 waitForFunction).
- **화면 카드 성능**(`js/run-feedback.js`): 같은 그림은 data URL을 한 번만 만든다(`urlOf`, canvas → WeakMap) + 출발 뒤 3초 안에 코스 카드 그림을 미리 만든다(`warm`, 6ms씩 나눠서, 오염된 캔버스면 그만둠 — 플래그 없는 file://) + 카드 배치를 폭 쓰기 → 높이 읽기 → 자리 쓰기 세 묶음으로(강제 배치 계산 1번) + 구역 칸·HUD 글자는 바뀔 때만 쓰기(`run3d updateHud`). 계측(헤드리스 m2 25초, PC 바쁨): update 평균 10.5 → 5.0ms, p95 50 → 31ms. 계측 스크립트는 세션 임시 폴더라 없음 — 다시 재려면 RunFeedback.create의 update를 감싸서.
- **첫 로딩**: 초상 11장 PNG → webp q90(3.1 → 0.9MB, `ui-story.js` 경로, 원본 PNG는 .gitignore), index.html에 시작 화면 배경 4장 `<link rel=preload>`(전엔 스크립트가 다 실행된 1.6초 뒤에야 받기 시작), 카드 사진 미리 받기(0.7MB)는 window load 뒤로. 배포 주소 10Mbps 계측(고치기 전): 조작 가능 1.6초 · 다 받음 4.7초 · 3.45MB. 고친 뒤 재계측은 아직.
- **4 임무 개인정보(교사 플레이: "개인정보가 없는데 있다고 한다")**: 원인 = 이름 칸이 읽히지 않는 흘림 획이라 이름으로 안 보였고, 이름 카드가 2장인데 한 장만 가리면 같은 말로 또 막았다.
  - `cardart.js nameLine(c, seed, o, variant)` = '이름' + **또렷한 손글씨 이름**(`art.name` 문자열 — m4 '이신지'·'고지인', 손글씨 글꼴 서브셋에 있는 글자로만 지을 것). 가림 상자 그대로.
  - 임무별 문구 `mission.privacy.text` + `DR.Privacy.text(mission, key)`(없는 키는 공통 TEXT). m4 = 답안지·학생 이름. 쓰는 곳 app.askSupervisor·ui-inspect(안내·'가릴 개인정보 없음').
  - `Privacy.check` → `{ ok, reason, open, handled }`. 일부만 가리고 내면 첫 줄이 `blockMore`("… 아직 n장 더 있어", 어느 카드인지는 말 안 함).
  - 가리기: 누르는 즉시 검수 체크포인트 저장(새로고침에도 남음) · 같은 카드를 0.45초 안에 다시 누른 것은 무시(더블 클릭이 새로 그린 '되돌리기'에 떨어져 풀리던 것) · 한 번 가린 카드 id는 `state.privCaught`에서 뺀다(나중에 빼도 "가렸으면 살려 쓸 수 있었어" 안 뜸).
  - `ui-inspect numOf` = id의 마지막 숫자 묶음(보충 카드 's1_c5' → 5, 전엔 15라 달릴 때와 검수에서 그림 변형·사진이 달랐다).
  - 독립 추적(다른 에이전트, node 재현): 정상 경로에서 개인정보 카드가 없는데 막거나 masked가 사라지는 로직 버그는 없음. 가방·코스 카드를 그리는 곳은 모두 `Cards.artId`.
- **'데이트' → 'date'**(사용자): `labelExtra` date의 글자·짧은 글자, x_date 결과 문장.
- 테스트: 단위 356 · 브라우저(한 번에 하나) touch·lanes·glitch·supplement·lost·tutorial·fire·zones·keys·readability·runner·play(오전, 손맛·성능 수정 뒤) + title·portraits·boot·bridge·cardart·flow·hero·runner·tutorial·privacy·m4·supplement(오후, 전부 반영 뒤) 통과. privacy-browser에 부분 가림·즉시 저장·더블 클릭(m4) 추가, 스크린샷 `_shot-privacy-partial-m4-1280`·`_shot-privacy-zoom-m4-1280`.
- **남긴 것**: 검수 격자 썸네일(48칸)에서는 이름이 뭉개져 보임(크게 보기에서만 또렷) · 이름표를 고친 개인정보 카드는 '고침' 배지(오른쪽 위)가 이름 칸을 덮을 수 있음 · m4에 남은 "사진" 낱말(ui-inspect 326줄 근처 '엉뚱한 사진', judge.js 오염 안내, ui-common 도움말) · `Stream.build`에 빈 `focusCounts: {}`를 주면 첫 판 코스가 됨(지금은 닿지 않음) · 플래그 없는 file://에서 사진 카드는 캔버스가 오염돼 그림을 못 내보냄(전부터, 배포 주소는 해당 없음).
- 미확인: 실기기 스와이프 체감, 학교 PC 프레임, 실제 주소 로딩 재계측, 이름이 실제 학생과 겹치는지(교사 확인).
- 다음: 사용자 제안 '퍼펙트 러너' 황금 배지(임무별, 피파 골드 카드 느낌 — 타이밍·무충돌만 칭찬, "많이 담기" 보상 금지) 설계부터.

## ★지금 상태 (2026-11-09, 문장 다듬기 29줄 — humanize-korean)
- 학생 화면 문장(JS 문자열 중 한글 12자 이상 완결 문장, `legacy-flood`·tests·tools 제외) **397줄** 추출 → 진단·윤문·원문 대조(정밀 경로) → 30줄 후보 중 29줄 적용. D0021 타이틀 봇 "이름표 하나, 사진 한 장이 AI의 판단이 돼."는 바뀐 문장이 'AI가 사진 한 장만 보고 판단'으로 읽혀 원문 유지.
- 규칙(사용자 결정): **쉼표 유지**, 줄마다 말투 유지(-어요 / 반말 대사 / -다체 / 시스템 경보 합쇼체), 서사 복선("이상한 건 빼자", 선배 "지워져")·교육 대구·"목적 밖이야" 4줄·"N 임무" 표기는 손대지 않음.
- 바뀐 기대값: `tests/privacy-browser.mjs` 2 임무 얼굴 가림 문장("얼굴을 가려도 이 사진에는 누가 버렸는지 기록이 남아.").
- **이어서 사용자 결정(재논의 금지)**: "목적 밖이야" → **"목적에서 벗어나."**(m1·m2·m4 챕터 끝 피드백 4줄), 화면의 "1 임무" → **"첫 번째 임무"**(두·세·네 번째). 이름은 `DR.Save.missionName(id)` 한 곳 — 타이틀 임무 카드·"…부터 이어하기"·이어하기 위치(`'두 번째 임무 · 검수부터'`)·3 임무 정체 공개 `{mission}`이 씀. 임무 대사·브리핑 한 줄(m1~m4)은 글자로. 코드 주석·문서의 "N 임무"는 그대로(개발 용어). 테스트 기대값: title·flow·playtest·m2·m3·m4·runner 브라우저, `m4.test`.
- 작업 파일(저장소 밖): `D:\Works\_workspace\2026-11-09-001-e4ac\`(strings.json·02_diagnosis.md·final.md·09_finalize.json·applied.json), 추출기 `D:\Works\_hk_tools\extract.js`. README 교사 검수 대기 목록에 추가.

## ★지금 상태 (2026-11-09, 보충 달리기 누적 목표 · 동기 자리 · 4 임무 같은 답안지 전후 비교 — 교사 피드백 `docs/feedback/2026-11-09-m4-supplement-compare.md`, 계획 `docs/plans/2026-11-09-m4-supplement-compare.md`)
- **보충 누적 목표 = 모든 임무 보충 달리기**(공용 `run-feedback`, 판단 R1 — 보충은 늘 첫 결과 뒤라 1 임무 `hideShapes`와 안 겹침, 튜토리얼은 보충 없음·`runGoal` 그대로). `js/need-goal.js`(DR.NeedGoal, 순수): `plan(mission, bag, extra, cfg, named)` = 출발할 때 가방 + 동기 카드로 `DR.Judge.judge` → 빠진 조합이 short(보충 준비의 '출발/다시 제출'과 같은 판정), keys가 같은 조합은 한 줄(필요 = 큰 쪽), 순서 = 모자란 줄(구역 순) → 다 찬 줄. `status(mission, plan, grabbed)` = 가방 + 동기 + 이번에 잡은 카드를 **`DR.Cards.labelCounts`(붙은 이름표 기준 = 검수·보충 준비·결과 화면과 같은 규칙)**로 셈 → 가짜 정체·"?" 정답을 안 드러냄. 달리며 잡은 "?" = `unknown`(세지 않음). `lookAgain` = 판정은 모자란데 화면 개수로는 찬 줄(이름표 틀린 카드가 섞임) → ✓ 안 닮.
  - 화면 `#run-need`(왼쪽 위, 카드보다 아래 z 150): "모자란 자료 · 가방에 든 것까지 셈" + "흘려 쓴 인공지능 1/2장" → 잡으면 "2/2장 ✓"(초록, 다 차면 머리말 "다 모았어요! 결승선까지 달려요") → 다 찬 줄 "✓ 이름"(동기로 찼으면 "(동기 카드로)") — ≤650px는 다 찬 줄 대신 "다 찬 자료 n개는 더 안 담아도 돼요" 한 줄, 모자란 줄은 줄바꿈 칩. 패널이 있으면 구역 칸은 "이번 n장"만(전엔 보충 때 "이번 n/필요 합"), 패널 자리 = `#hud` 아래 끝 + 8px(매 프레임 재서 — 좁은 화면 HUD가 몇 줄이든 안 가림), 패널 아래 끝 = `--need-bottom` → 좁은 화면의 잡기 알림·구역 표지가 그 아래, 넓은 화면 잡기 알림은 오른쪽.
  - 연결: `app.prepSupplement` → `runCourse(…, reserve, need)` → `DR.Run.start` opts `reserve·need` → `RunFeedback.create(…, { need, reserve })`. 쓰러져 다시 달려도 같은 plan.
- **동기 자리**(4 임무 결판 뒤, `peerCards` 합 4장 예약될 때만): 가방 칸 안 끝 `#hud-peer` "동기 자리 4칸"(≤650px "+4칸" — 따로 두면 390px HUD가 세 줄로 넘쳐 패널을 가렸음, aria "가방 4칸은 동기가 가져올 답안 자리예요") + 패널 줄 `#run-need-peer` + 보충 준비 `#prep-slots` "가방 4칸은 동기가 가져올 답안 자리예요. 지금 가방 n장 · 동기 자리 4칸 · 빈칸 m칸(모두 30칸)."
- **같은 답안지 전후 비교**(4 임무 완료 화면 `#outro-compare`, `js/grade-compare.js` DR.GradeCompare 순수 + `DR.UI.gradeCompare` in `ui-grade.js`): 첫 판정 때 `snapshot` = 채점 시연(`DR.Conveyor.sort`) 답안지마다 도장·맞았나·원인 + 실패 장면 빠진 조합·오염 원인 + 첫 가방(최소 필드) → `App.state.firstGrade`(**저장 선택 필드** — 없으면 키도 없음, 옛 저장 → null → 표 없음). `rows` = 마지막 판정과 같은 답안지끼리: 결과가 바뀐 답안지(채점 순서, 최대 3) + 남으면 아직 틀린 것(still) + 처음부터 맞은 ○ 1장(비교용). "내가 바꾼 자료" = 처음 원인 → 조합 진짜 장 수 변화("흘려 쓴 인공지능 1장 → 2장", 동기 카드면 "(동기 카드 2장)") / 이름표 틀린 카드("'인공지능' 이름표가 붙은 또박또박 쓴 알고리즘 2장 → 이름표 고침 1장 · 뺌 1장"), 최대 2줄. 판정 글 "○ 인공지능으로 읽음"·"✕ 알고리즘으로 읽음"·"사람 채점 · 못 읽음"·"✕ 정말 틀린 답". 끝에(왼쪽 색 띠 없이 — 318cd52 사용자 'AI티') "같은 답안지인데 결과가 바뀌었다. 어떤 자료를 고칠지는 AI가 아니라 사람이 정했다." 처음부터 다 맞으면 한 줄. ≤520px = 답안지마다 카드(머리줄 숨김, 칸 이름 `data-label`). `judge.js`엔 읽기 전용 `comboHave`만 더함.
- 2·3 임무에 같은 비교: 컨베이어(`mission.conveyor`)·길 안내(`mission.guide`)도 같은 `DR.Conveyor.sort` 원인 규칙이라 `GradeCompare`를 목록만 바꿔 거의 그대로 쓸 수 있음(판정 글만 임무별로 — 함 이름/안내 문장). 안 만듦.
- **교사 검수 대기**: 새 문장 전부(README 목록에 적음).
- 커밋: 729d9a0(누적 목표·동기 자리) · e9830f3(전후 비교) · 97ef668(390 HUD 고침 — 처음엔 동기 자리 알약이 HUD를 세 줄로 밀어 패널이 구역 칸 뒤에 가려졌음).
- 결과: 단위 353(333 + 20) · 브라우저 33개 — 전체 `run-all` 28/33(bgm·city·runner·tutorial·zones 실패) → 실패 5개를 혼자 다시: zones·city·tutorial 통과, runner·bgm은 두 번째 혼자 실행에서 통과(runner = 진짜 시계 60초 대기 시간 초과, bgm = 예전부터의 '서서히' 줄). 다른 에이전트가 같은 PC에서 브라우저 테스트를 돌리는 중이라 잠금(`D:Works.browser-test.lock`)을 번갈아 씀.
- 미확인: 학생이 달리며 왼쪽 위 패널을 실제로 보는지(1280에서 15px, 390에서 13px), 실기기 휴대폰, 이름표가 틀린 카드가 기대한 줄을 안 올려 '눈치'가 되는 정도(판단 R3), 비교 표 문장(교사 검수).
- 테스트: 단위 `need-goal.test`(10)·`grade-compare.test`(9)·`save.test`(firstGrade 1) · 브라우저 `supplement-browser`(4 임무 1280·390: 첫 달리기엔 패널 없음 → 결판 실패·동기 4장 → `#prep-slots` → `#hud-peer`·bagMax 26 → "흘려 쓴 인공지능 1/2장" → 1장 잡기 → "2/2장 ✓" → 다 찬 줄/한 줄 → "?" 따로 → 끝까지 → 비교 표 gr4·gr11 바뀜 + gr1 비교용, 가로 넘침 없음 / 1 임무 "접힌 우산 1/3장"). 스크린샷 `_shot-supp-prep-peer-*`·`_shot-supp-need-before/after-*`·`_shot-supp-compare-*`.

## ★지금 상태 (2026-11-09, 달리기 무대 2차 = 2·4 임무 실내 무대 — 설계 `docs/specs/2026-11-08-run-indoor-stages-design.md`, 계획 `docs/plans/2026-11-09-run-indoor-stages.md`)
- **임무 데이터 `world`**: m2 `'sorting'`(선별장), m4 `'grading'`(채점 센터 S1~S3 → S4 교무실). 1차 구조를 넓힘 — `run-world.js`가 실내면 CSS 층 6개(하늘·도시 2·창 색조·**실내 벽** `.rw-wall`·비[안 씀]), `bridge-look.js`에 실내 팔레트·구역 모습(순수, node 테스트). `peek().scenery.theme`은 'sorting'·'exam' 그대로, `peek().world`에 `indoor·room·art·artHidden·deck·fog·wallShift`.
- **그림**: `assets/title/int-sorting/int-grading/int-teachers-office.webp`(2560×1080, 창 유리 알파 0, sharp q90 알파 유지 — 269·171·210KB, README 표). 원본 PNG·보라판 백업·ps1·preview는 안 올림. 벽 층 밑변 = 지평선(`--rw-horizon`), 높이 = 지평선까지, 가로 반복. 창 띠(그림 25~68%) 뒤로 **낮 도시**(`bg-*-day.webp`, `.rw-indoor .rw-far/.rw-mid`를 창 높이로) + 시간대 색조(`look.window`: 선별장 오후 → 늦은 오후 구역마다 조금씩, 채점 센터 늦은 오후, 교무실 노을). 4 임무는 두 그림을 처음부터 받아 둠.
- **색 = 실제 장소**(보라 없음 — 단위 테스트가 색상각으로 막음): 선별장 바닥 어두운 초록 고무 벨트 `#1d3a2b` + 롤러 이음매 + 안전 노랑 가장자리, 옆 콘크리트 / 채점 센터 어두운 남색 벨트 `#1b2840` + 흰 가장자리·민트 안쪽 줄 / 교무실 어두운 리놀륨 `#33241e`(더 따뜻하고 어둡게). 안개·옆 바닥 = 그림 아래 3% 평균색에 맞춤(바닥이 그림 바닥선과 이어지게). 흰 카드 대비 ≥ 4.5, 분홍 벽(섞인 색) 칸마다 ≥ 2·평균 ≥ 2.5.
- **소품**(`run-scenery.js`, 실내면 하늘·안개는 run-world가): 선별장 = 초록 옆 벨트·롤러, 분류함(구역 색 = 카드 테두리와 같은 색상, `dimBin` 0.72배로 어둡게, 바깥 x = 길 폭/2 + 3.8), 작은 호퍼(분류함 위), 경광등 날개(천천히 회전, 번쩍임 없음) / 채점 센터 = 옆 벨트(남색)에 답안지(○✕ 기호만, 천천히 흐름)·도장 팔(리듬 있게 꾹), 구역 경계 스캐너 문 / S4 = 교무실 문(열린 문짝) + 책상·묶인 옛 답안지·민트 캐비닛, 교무실 바닥을 S4 자리부터 미리 깔아 둠(레인 줄은 polygonOffset으로 그 위). 레인 위엔 소품 없음. **3D 천장 조명 막대는 뺌**(머리 위를 지날 때 화면을 가로지르는 흰 줄로 보였음 — 그림에 조명이 있음). 4 임무는 4레인 폭(10.8m) 기준.
- `?low=1`·움직임 줄이기 = 벽·도시 층·경광등·도장·답안지 멈춤(`world.moving` false). 그림을 못 읽으면 벽 층만 숨김 → 하늘·도시·방 색 바탕(바깥 풍경처럼 보임).
- 테스트: 단위 `bridge-look.test` 실내 7(팔레트 대비·보라 아님·벨트 색·분류함·구역 모습·그림 파일) · 브라우저 `indoor-browser`(2 임무 구역 4개 look·창빛·분류함 색·움직임 / 4 임무 1280·390 S1 채점 센터 → S4 교무실 그림·바닥·안개 / low·움직임 줄이기 ×3 / 그림 없음) · `bridge-browser` 기대값 바뀜(2 임무 = 실내 층 6개, 전엔 0). 스크린샷 `_shot-indoor-m2-S1~S4-1280`·`_shot-indoor-m4-S1/S4-1280/390`·`_shot-indoor-m2-noart-1280`.
- 결과: 단위 333 · 브라우저 32/32(전체 `run-all`, indoor 새로). 헤드리스 fps(1280, 참고) 2 임무 40 → 43.7 · 4 임무 40 → 42(실내 전 상자 빌딩이 빠져서), 연습 다리 61~64.
- 미확인: 학교 PC 프레임(실내 소품 메시 수 — 4 임무 약 300개 상자), 실기기, 학생 반응("여기가 선별장/채점 센터구나"), 노을 색조 세기. (그림 안 글자: 교무실 벽시계는 원본 크기로 잘라 봐서 숫자 없음 확인, 나머지는 축소본으로만 봄 — 글자 안 보임)

## ★지금 상태 (2026-11-09, 4 임무만 4레인 — 계획 `docs/plans/2026-11-09-m4-four-lanes.md`, 설계 `docs/specs/2026-11-08-run-indoor-stages-design.md` "추가 결정")
- **레인 수 = 임무 데이터**: `missions/m4.js lanes: 4`, 나머지는 없음 = 3(`DR.Stream.laneCount`). 쓰는 곳 = `stream.js`(레인 섞기·듬성듬성 벽 첫 레인·불꽃 레인), `input.js nextLane/startLane`(끝에서 멈춤, 출발 = 3레인 가운데 1 / 4레인 가운데 왼쪽 1), `run3d`(레인 x = (l − (n−1)/2) × 폭, 바닥 폭·레인 줄 n+1개·결승 게이트·옆 빌딩, `camRig` — 4레인은 카메라 조금 높이·뒤로·덜 따라감), `run-feedback`(불 경고 n칸, 화면 카드), `run-world`(다리 폭·가장자리 줄), `play-browser` 자동 조종.
- 연습·1~3 임무: 3레인이면 난수 쓰는 횟수까지 그대로 → 코스가 **바이트 그대로**(`tests/fixtures/courses-before-lanes.json` = 바꾸기 전 5828537에서 만든 스냅숏, 벽·불꽃·개인정보·지지직 표시까지 — `lanes.test`. 다시 만들지 말 것). 화면도 3레인 값 그대로(`camRig`·카드 칸 계산 3레인 가지 그대로).
- 4 임무 코스는 **의도적으로 바뀜**(레인·벽·불꽃만): 카드 종류·거리·구역·앞뒤 간격·드문/가짜 자리 = 같은 seed 3레인 코스와 같음(`lanes.test`). 4 임무 코스 스냅숏 fixture는 원래 없었음(courses-before-m4.json은 1~3 임무만) — 새로 만들 것 없음. 벽 규칙(한 거리에 막힌 레인 2개까지)은 레인 수와 상관없이 그대로 → 4레인은 빈 레인이 늘 2개 이상.
- 화면 카드(34m 안 DOM): 4레인이면 칸 자리를 **같은 기준(러너 앞 20m)·같은 간격(가장 큰 카드 폭 + 10)**으로 — 3레인처럼 카드마다 그 거리에서 재면 앞뒤 간격(0.3초)으로 거리가 다른 옆 레인 카드가 몇 px 겹쳤음. 좁은 화면 카드 폭 = (화면 − 16)/4 − 10(390px에서 83px), 낱말 16px(`.run-feedback.lanes-4`).
- 테스트 훅 `peek().lanes·laneX`, `DR.Run.laneScreen(d)`. 단위 `lanes.test`(7) · 브라우저 `lanes-browser`(4 임무 1280·390 키·끝에서 멈춤·네 레인 화면 안·화면 카드 안 겹침·네 레인 모두 화면 카드·레인 3 카드 잡기 / 연습 3레인 그대로 / 스와이프 ×3 = 레인 3). 스크린샷 `_shot-lanes-m4-1280/390`.
- 참고(고치지 않음): 슬라이딩 6m 창으로 보면 1 임무 seed 1·2201 첫 판에 세 레인 벽이 모이는 자리가 있다(벽 사이 거리는 6m 넘음 — 규칙은 새 벽 자리 기준 6m 안만 봄). 배포 seed 1101은 해당 없음. 1~3 임무 코스는 그대로 두기로 해서 손대지 않음.
- 결과: 단위 326(lanes.test 7 새로) · 브라우저 31/31(전체 `run-all`, lanes 새로 — 이번엔 bgm·m3·play·tutorial·runner 모두 한 번에 통과). 연습·1·3 임무 스크린샷(`_shot-bridge-*`)은 바꾸기 전과 나란히 놓고 봄 — 비·걸음 자세만 다름.
- 미확인: 실제 손맛(4레인 이동 거리·카메라 높이), 실기기 휴대폰에서 83px 카드 낱말 읽기.

## ★지금 상태 (2026-11-09, "지지직" 연출 + 카드 앞뒤 간격 + 4 임무 "?" 더 번지게 — 계획 `docs/plans/2026-11-09-glitch-stagger.md`)
- **지지직**(요청서 `docs/feedback/2026-11-08-glitch-effect.md`, 연출만): `js/glitch.js`(DR.Glitch). 대상 = 흔한 카드만(가짜·"?"·드문·개인정보 제외), 개수 = round(대상 × `mission.glitchRate`) — tutorial 0·m1 0.05·m2 0.15·m3 0.2·m4 없음(파일 안 건드림 = 0). `Stream.build` 끝에서 코스 난수와 **따로 도는** seed 난수로 표시 필드 `item.glitch`(stripe·rgb·glyph)만 붙임 → 카드·벽·불꽃·uid 그대로(`glitch.test`). `cardsOf`·`privacy.test strip`은 glitch를 뺀다. 가방 카드엔 안 들어감(`take`가 안 옮김).
  - 화면: `run3d` 원래 그림 ↔ 효과 그림 2장(처음 켜질 때 만듦, glyph는 이름표 글자만 다시 그림)을 `config.glitch` 일정(0.5초마다 0.16초 = 1초 3번 이하)으로. 거리 `clearDist` = max(속도, 기준 속도) × (catchLead + 1.0초) 안에 한 번 들어오면 **계속 선명**(느려져도 다시 안 흔들림). 화면 카드(34m 안, `run-feedback`)도 같은 상태. 밝기는 그대로(줄 밀기·R/B 채널 어긋남·글자만). 움직임 줄이기 = 효과 없이 멀 때 테두리만 흐리게(3D frame 불투명도 0.45, DOM `.glitch-soft`), 안내도 없음. 첫 등장 안내 "데이터 세계가 흔들려. 가까이 가면 또렷해져!"(달리기마다 한 번, 다른 안내가 떠 있으면 끝난 뒤). 검수·보충·결과는 CardArt 그대로라 해당 없음.
  - 테스트 훅 `DR.Run.glitchState()`·`screenOf(uid)`. 브라우저 `glitch-browser`(2 임무 한 판: 효과 순간은 늘 잡기 구간 1초 전보다 멂·잡기 구간에선 원래 그림·대상 밖 카드 변화 0·1초 3번 이하·안내 1번·지지직 카드를 키로 잡아 검수까지 / 움직임 줄이기). 스크린샷 `_shot-glitch-m2-1280/390(-zoom)`.
- **카드 앞뒤 간격**(설계 `docs/specs/2026-11-08-run-indoor-stages-design.md` "추가 결정"): `config.cardStaggerSec` 0.3초. 한 줄 두 장 중 한 장을 그 지점 속도 × 0.3초 **뒤로만**(드문+흔한 줄이면 흔한 카드 — 드문 카드와 그 벽 그대로). 난수 안 써서 종류·레인·구역 그대로, 벽·불꽃은 옮긴 자리를 보고 다시 정해짐. 듬성듬성 벽 '다음 줄 레인'은 z 같음 → 줄 소속. 드문 카드 벽이 범위 안에 꼭 맞는 자리가 없을 때(후반 드문 카드 둘이 같은 레인에 가까이) 같은 레인 카드와 가장 먼 자리(전엔 카드 위에 설 수 있었음 — m4 seed 3에서 드러남).
  - 스냅숏 fixture(`courses-before-zones/m3/m4.json`)는 **파일 그대로**, 비교만 간격 0 코스로(= 옛 배치) + `stream.test` 관계 테스트(실제 = 그 배치 + 줄마다 한 장만 뒤로). `reach.test`는 간격만큼 떨어진 카드를 한 줄로 묶어 '한 줄 한 장' 그대로 셈. 모든 임무 × seed 17 × 첫 판·보충에서 다른 두 카드 사이 ≥ 0.3초.
  - ⚠️ `play-browser` 자동 조종은 `rows.has(it.z)`로 '한 줄 한 장'을 고르는데, 이제 z가 달라 한 줄 두 장을 다 노릴 수 있다(0.3초 간격이라 잡을 수는 있음).
- **4 임무 "?" 카드 더 번지게**(추가 요청): `cardart drawWordAnswer` smudge만 — 또렷한 획 없이 따로 그린 낱말을 세 겹 원으로 퍼뜨려 찍기(ctx.filter 없이) + 밀린 자국 둘 + 회색 띠 + 받침 자리 문지름. 단서(같은 학생 답·글자 확대)는 그대로 또렷. `cardart-browser` 선명도 비율(진짜 종류 카드 대비) 0.771→0.593 · 0.738→0.586, 같은 학생 단서 0.996·1.013. m4.js 그대로.
- 테스트: 단위 319(glitch.test 8·stream.test 간격 16·reach 묶음 1 새로) · 브라우저 30/30(전에 실패하던 bgm·m3·play도 이번 전체 실행에선 통과).
- 미확인: 실제 달리는 눈으로 지지직이 보이는지(먼 3D 카드는 1280에서 폭 40px 남짓 — 색 어긋남은 작게 보임), 실기기 프레임, 학생이 "?"를 단서 둘로 판단하는지.

## ★지금 상태 (2026-11-08, 4 임무 = 낱말 손글씨판, 최고 난이도 — 설계 `docs/specs/2026-11-08-m4-words-design.md`, 계획 `docs/plans/2026-11-08-m4-words.md`)
- **숫자 1~5 → 낱말 4개**(데이터 `data`·알고리즘 `algo`·인공지능 `ai`·머신러닝 `ml`, 이름표 id는 영문). 보기 밖 낱말 = 가짜에만 `date`('데이트')·`en_ai`('AI'), `labelExtra[].short`(→ `DR.Cards.labelShort`). `labelStyle: 'word'` = 고치기·"?" 버튼이 낱말 넷(CSS `.labels.word` 4칸 격자, ≤330px면 2×2 — 375px는 한 줄, `m4-browser D`).
- **카드 세 갈래**(데이터 `group`): ① 이상해 보이지만 맞음(`rare`·벽) — `cur_ai`·`cur_algo`(흘림, S2)·`alt_ai`'AI'·`alt_data`'data'(S3)·`alt_ml`'머신 러닝'(S3·S4 공용)·`scrawl_ml`(아주 흘림 = 선배 글씨, S4) 19장 / ② 이상하고 틀림 — `x_scribble`(S1)·`x_algo_ai`·`x_ai_algo`(S2)·`x_date`·`x_ai_raw`(S3) 9장 / ③ 반듯한데 틀림 — `x_neat_algo`('인공지능')·`x_neat_data`('머신러닝') 4장(S1). 평범 = `neat_*` 12장(S1·S3 공용 — S3에도 반듯한 답 2장 조합 `S3_neat`, 개인정보 카드가 코스 앞 15% 밖에 놓일 자리가 생김). "?" = `q_ai`·`q_algo`(번진 흘림). 코스 46장, 첫 판 최소 16장.
- 판정: S1·S3 빠짐 = 불편, S2·S4 아주 흘림 빠짐 = 위험, '머신 러닝'만 빠짐 = 불편(결판 "보기에 없는 낱말 · 사람 채점"). 가짜는 낙서만 불편, 나머지 위험. 이상한 걸 다 빼면 S4 반드시 실패(`m4.test`). `rareLate`는 안 씀(S2~S4에 평범한 카드가 없어 맞바꿀 짝이 없음 — 엔진 그대로).
- **손글씨 = OFL 글꼴 4종 + Canvas**(`css/hw-fonts.css` base64 23KB, `assets/fonts/OFL.txt`, README "글꼴"): HW Neat=Poor Story·HW Round=Gamja Flower(반듯 두 학생, variant로 번갈아)·HW Quick=East Sea Dokdo(흘림)·HW Bold=Dokdo(아주 흘림). 나눔손글씨는 예약 글꼴 이름 때문에 안 씀. 남긴 글자 = 낱말 4개 + d·a·t·A·I(글자를 더하려면 저장소 밖에서 `subset-font`로 다시 — README). `cardart.js` `drawWordAnswer`·`writeWord`·`drawWordClue`·`wordSheet`, `wordsReady()`(글꼴 전 그림은 캐시 열쇠 `|hw0`로 따로 — 대체 글꼴 그림이 남지 않게), 낱말 카드 썸네일 48칸(`c.fine`). 옛 숫자 붓(GLYPHS·PEN·drawAnswer)은 남김.
- 화면: 달리는 3D 카드 = 이름표 낱말을 큰 색 띠로(`run3d cardTexture`, 보기 밖이면 "보기에 없는 낱말" 한 줄), DOM 카드 `.run-card-word`. 브리핑 '이번 시험 실제 답안 샘플'(`briefSamples` 4장, 선배 글씨 없음). 채점 시연 14장 '학생이 쓴 답'(다른 표기는 `'AI' (= 인공지능)`)·'AI가 읽은 낱말'. 결판 글·그림 글은 데이터 `showdown.sheetWord/sheetRead/sheetCap/sheetAlt`. 결과 문구 = `cut`·`cutTemplate`(이제 4 임무도 DR.ResultLine 데이터 사용).
- 옛 저장: `DR.Save.fitsMission`(가방의 종류·가짜·"?"·개인정보 id·이름표가 지금 임무에 다 있나) → 아니면 그 임무 브리핑으로(`App.resume`, 1 임무 침수 되돌림도 이것으로). records.m4는 그대로(`m4-browser G`).
- **교사 검수 대기**: `missions/m4.js` 문장 전부, `ui-grade.js`·`ui-result.js` 글, **같은 낱말로 보는 표기**('AI'=인공지능, 'data'=데이터, '머신 러닝'=머신러닝 / '데이트'·'AI' 그대로 = 보기 밖). '알고리듬'은 일부러 안 넣음.
- 그림 대기: 4 임무 카드 썸네일·결판 배경은 아직 숫자판 그림(숫자 '1'·✕).
- 테스트: 단위 `fonts.test`·`m4.test`(24, 새로)·`save.test`(fitsMission)·`result-line.test`(4 임무 문구)·`josa`·`cards`·`privacy` 키 바꿈 — 단위 295. 브라우저 `cardart-browser`(글꼴 4종 읽힘·잉크 폭·갈래 차이·48칸) · `m4-browser`(A~G) · `chapter`·`privacy`·`playtest` 4 임무 키. 스크린샷 `_shot-cardart-m4`·`_shot-m4-run-near-1280/390`·`_shot-m4-zoom-*`·`_shot-m4-relabel-375`·`_shot-m4-inspect-*`·`_shot-m4-showdown-*`.
- 미확인: 실제 학생이 달리며 낱말을 읽는지(헤드리스 스크린샷으로는 가까운 카드만 또렷, 먼 3D 카드는 다른 임무처럼 작음), 교사의 표기 기준 동의, 실기기.

## ★지금 상태 (2026-11-08, 플레이테스트 수정 13건 — 요청서 `docs/feedback/2026-11-08-playtest.md`, 계획 `docs/plans/2026-11-08-playtest-fixes.md`)
- 4 임무 전용(`missions/m4.js`·`ui-grade.js`·`showdown.js`·그림)은 이 작업에선 안 건드림 → 그 뒤 낱말판으로 개편(위 ★). 공용 렌더러 수정만 4 임무에도 닿음 — 결과 문구는 4 임무에서 예전과 같음(`result-line.test` 무작위 가방 400개).
- 조사 = `js/josa.js`(DR.Josa: 숫자 1·3·6·7·8·0, 영문 L·M·N·R 받침, 끝 따옴표·괄호 건너뜀, `fill('{what:이}')`) — judge 문구가 씀(9).
- 조합 이름 = `DR.Cards.comboName`(종류 이름 하나면 그 이름 → 3 임무 '시장 골목', 여럿이면 `what` → 4 임무 '또박또박 쓴 답안', 없으면 A·B)(1).
- 장면 결과 문구 = `js/result-line.js`(DR.ResultLine.sceneLine): 결정 조합 하나 → 조합 `cut`(없으면 기존 `fail.line`), 여럿 → 임무 `cutTemplate[종류]`에 "A와 B"(조합 `item`), 오염만 → 가짜 `cut` / 플레이어 오표기는 `cutTemplate.contam`({label}), 그 밖 → 장면 `cuts`. 1~3 임무 데이터 채움(2 임무 함 이름 = 컨베이어 wrongBin과 같게)(2). ⚠️ 교사 검수 대기 문장에 더함.
- 튜토리얼 연습 카드 = "이 카드도 AI가 배우는 자료야…", 점검표 "이름표가 맞는 카드 n / 11장"(판정 `Judge.exam`은 그대로, 표시만)(3a) · 고치기 창 "그대로 두기"(6) · 시험 각주 짧게(12).
- 타이틀: 진행 중 임무가 없고 기록이 있으면 "N 임무부터 이어하기"(`DR.Save.nextMission` = 기록에서 안 깬 첫 임무, 새 저장 필드 없음) + 그 카드 "다음은 여기"(`.mc-next` = 연습 카드 `.mc-first`와 같은 모양) + 옆 "처음부터". 다 깸 = "처음부터 다시"(확인 창) + 봇 대사 묶음 따로(`title-scene.js LINES_DONE`, `state().lineSet`)(4·11).
- 검수 안내: 이름표 고치기 없는 임무(1 임무 `relabel:false`) = "그림을 보고 필요 없는 카드는 뺀다." · 크게 보기 = 모든 임무 같은 구조(머리줄 이름표 + 닫기 `#btn-zoom-close` 오른쪽 위 → 가운데 사진 → …)(5).
- 보충 준비: 비울 칸 = max(`supplementFreeSlots`, 모자란 장 수 합)(안내에 숫자), "출발할 수 있어요" = `.notice-ok` 초록(7) · 카드 전체 격자 기본 접힘(`#btn-prep-all`, 테스트는 `openPrepAll`)(13).
- 노이즈 경고 = "이번 달리기에서 노이즈로 잃은 카드 n장"(코드는 원래 달릴 때마다 덮어씀 — 보충 뒤 남지 않는 것을 테스트로 고정)(8). 도시 복구 가운데 정렬은 696d4af에서 이미 맞음 — 회귀 테스트만(10). 완료 화면의 "단순화한 규칙" 문단 뺌(감독관 마무리 대사에 한 번)(12).
- 테스트: 단위 `josa.test`·`result-line.test`·`cards.test`(comboName)·`save.test`(nextMission) · 브라우저 `playtest-browser`(항목별, `ONLY=4`처럼 하나만). 바뀐 기대값: `exam-browser`(연습 카드 문장·11장), `flow-browser`(침수 끝 → "1 임무부터 이어하기"), `runner-browser`(노이즈 문구), `m1-browser`(완료 화면 문단 없음). 스크린샷 `_shot-playtest-*`.
- 미확인: 실제 학생이 새 결과 문구·"다음은 여기"를 어떻게 읽는지, 실기기.

## ★지금 상태 (2026-11-08, 도시 복구 그림 6장 연결 + "이어지는" 연출 — 교사 피드백 feedback2)
- 그림 `assets/city/city-0..5.webp`(Codex, 1600×600 = 8:3, 구역 5개 × 20%, city-N = 왼쪽 N칸만 색). 받은 무손실 webp 5.0MB → sharp q90·smartSubsample 1.2MB(원본은 `art-source/city-lossless/`, gitignore). 그림 속 데이터 케이블 = 높이 **94%**(재 봄 — 지시서는 "약 88%") → `config.city.cableY`.
- 틀: 넓은 화면 8:3·`min(100%, 56rem)`(양옆 안 잘림), ≤640px = 4:3 + cover, object-position x = 새 구역이 틀 가운데 오게(지시서 식 `(to-0.5)*20%`를 그대로 쓰면 가운데가 아니라서 cover 계산으로 — 양 끝 구역은 벽에 붙음). 두 장 같은 자리. 자리 계산 = `js/city-look.js`(DR.CityLook, 순수) → CSS 변수 넓은/좁은 두 벌.
- 연출(`ui-city.js`, `.city-page[data-phase]` = wait → line → reveal → flash → text → ready, 시간 `config.city`): 케이블 빛(#7FF9FF 4px 글로우, from 구역 끝 → to 구역 중심) → city-to 겹 clip-path로 새 칸만 아래→위 → 새 칸 brightness 1.25 반짝 → 문구 → 0.8초 뒤 [계속](그 전엔 visibility:hidden). to = 5는 케이블 전체 + 도시 전체 반짝, m4의 2 → 5 같은 건너뜀은 3~5칸이 함께 열림. Space·Enter·클릭 = 바로 ready(`.city-instant`, 계속은 안 눌림 — 버튼은 숨어 있었고 포커스 안 줌, 끝난 뒤 키는 아무것도 안 함). 움직임 줄이기 = 처음부터 ready. 그림 두 장이 `wait`(1.5초) 안에 안 오거나 오류 = 점 5칸 + 문구 + [계속](대체 화면 그대로). 그림이 보이면 큰 점 5칸은 숨김.
- 테스트: 단위 `city-look.test`(6) · 브라우저 `city-browser`(1280·375 × 0→1·1→2·2→3·3→4·4→5·2→5 단계 순서·시간·자리, 건너뛰기 3종, 움직임 줄이기, `DR.UI.city.path`를 없는 이름으로 → 대체 화면). 공용 `browser.mjs`는 이제 도시 그림이 빠져도 오류. 스크린샷 `_shot-city-art-*`.
- 미확인: 실제 눈으로 본 연출 속도감·반짝 세기, 실기기(휴대폰) 성능.
- **3 임무 카드 = 실사풍 거리 사진 14장**(2026-11-08, Codex, `assets/cards/city/*.webp` 384² q82 sharp, 합 약 445KB — 거리 풍경이라 물건 사진보다 큼, 원본 PNG는 gitignore). 종류 9·옛 사진(가짜) 3·개인정보 2(`river_people`·`station_plate`) 모두 `art.photo`로 한꺼번에(Canvas `view` 등은 대체 그림으로 남김 — `cardart.js`는 `o.view`가 있으면 분실물 대체 그림 대신 거리 Canvas). 가림 자리 `mask` = 사진 위(얼굴 남 x0.36·y0.4·w0.075·h0.09 / 여 x0.545·y0.432·w0.07·h0.082 흐리게, 번호판 x0.422·y0.785·w0.11·h0.08 막대), Canvas 대체 그림은 `canvasMask`(옛 자리). 장면 결과 컷·길 안내 시연은 Canvas 그대로. 종류마다 사진 1장이라 같은 종류 카드는 날짜만 다름. 테스트 문턱 조정: `cardart-browser` 장면 조건 차이 150 → 100(사진 낮↔저녁 시장 144·맑음↔비 학교 앞 112, Canvas 버그 때 35), `privacy-browser` 흐림 = std 0.9배 + 잔무늬(grad) 0.6배(작은 얼굴은 머리↔피부 큰 명암이 남아 std만으론 0.81).

## ★지금 상태 (2026-11-08, 「목적에 맞는 활용」 — 개인정보 카드 + 챕터 끝 생각 쓰기)
- **사용자 결정(재논의 금지)**: 설계 `docs/specs/2026-11-08-data-purpose-design.md`, 계획 `docs/plans/2026-11-08-data-purpose.md`. 방향 = 개인정보는 **최대한 보호하는 쪽으로 단순하게**(가명 처리는 한 줄만, 법 설명 없음). 챕터 끝 정답 방향: **2026-12-02 사용자 결정: 2임무만 조건부 제공(사람이 찍힌 사진은 빼고 준다)이 정답, 나머지는 거절**(전: "늘 거절"). 부분 정답 = 선택지 `partial`(노란 테두리 `.is-partial`) — 1·3·4 임무 동의, 2 임무 얼굴만 가리기·거절.
- **① 목적 밖 개인정보 카드**(`js/privacy.js` DR.Privacy, 순수): 임무 파일 `privacy: { on, cards: [{ id, key, fix: 'mask'|'remove', at, art, mask: [{x,y,w,h,look}] }] }`. 카드 = 흔한 종류 카드에 `privateId`만 붙인 것(진짜 `key` 그대로 → 가린 카드 = 그 종류의 정상 카드). `Stream.build` 끝에서 **난수 없이** 표시(그 종류 중 앞 15% 밖·`at` 비율 자리) → 카드 자리·uid·벽은 그대로, 첫 판만. 스냅숏 비교(`walls-helper cardsOf`)는 `privateId`를 빼고, `privacy.test`가 "표시만 늘었다"를 따로 지킴.
  - 1 임무 신분증 지갑(`wallet_closed`로 셈)·메시지 잠금화면(`phone_front`) 가리기 / 2 임무 캔 버리는 사람 얼굴 ×2(`can_drink`) 빼기 / 3 임무 행인 얼굴 강변길(`river_now`)·택시 번호판 역 앞(`station_now`) 가리기 / 4 임무 이름 흘림 획 또박또박 2·4(`neat_2`·`neat_4`) 가리기. **네 임무 모두 켬**(1·2 임무 사진 3장이 와서 384² webp q0.82로 변환, 원본 PNG는 gitignore).
  - `wallet-id` 사진 = **닫힌 지갑의 투명 카드 칸으로 신분증이 보이는 모습**(처음 받은 펼친 지갑판은 1 임무의 드문 모습 '열린 지갑'과 헷갈려 2026-11-08 사용자 결정으로 다시 그림) → 닫힌 지갑 종류로 센다. 가림 상자 = 신분증 카드 전체(x 0.24·y 0.27·w 0.55·h 0.35).
  - 그림: `DR.Cards.artId` = `privateId`(가리면 `privateId#masked`) → 달리기·검수·보충 모두 같은 길. `cardart.js` `maskOver`(문서·번호판·이름 = 검은 막대, 얼굴 = 흐리게), 3 임무 `people`·`plate`, 4 임무 `nameLine`(답 칸 밖 위쪽, 이어 쓴 고리 — 숫자 모양 아님). 개인정보 카드는 그 종류와 같은 씨앗.
  - 검수: 크게 보기에 **모든 카드 공통 '가리기'**(개인정보 아닌 카드 → "가릴 개인정보가 없어"), '가림' 표시, 안내 한 줄. 제출 때 `DR.Privacy.check` → 그대로면 감독관이 막음(어느 카드인지 말 안 함, 버튼은 '검수로 돌아가기'만 — `DR.UI.supervisorBlock`), 2 임무 얼굴을 가리면 "얼굴을 가려도 …" 문장으로 막고 빼야 통과. 장면 판정과는 따로. 달리는 중 알림 없음.
  - 결과: 가릴 수 있던 카드를 뺐으면 마지막 장면에 감독관 "가렸으면 살려 쓸 수 있었어"(`state.privCaught` = 첫 달리기 뒤 가방의 가리기 카드 id, 저장, 옛 저장 []).
  - 테스트 훅: `debugFill`은 개인정보 카드를 **건너뛴다**(기존 테스트 그대로), `privateId`를 id로 주면 그것만. `play-browser` 자동 조종도 고르지 않음.
- **② 챕터 끝**(`js/ui-chapter.js`, `#screen-chapter`, 임무 파일 `chapterEnd`): 1/3 다른 용도 요청(안내 AI 한 줄 + 메시지 카드, 새 초상 없음) → 셋 중 고르기·피드백·다시 고르기 → 2/3 그 임무 개념 질문(대표성·라벨 품질·최신성·편향) → 3/3 문장 틀 생각 쓰기(입력마다 저장, 비워도 됨). 자리 = 1~3 임무 마지막 대화 뒤·도시 복구 전 / 4 임무 재연결 5/5 뒤·의뢰인 대사 전(`app.js finishMission chapterEnd`). 점수 없음.
  - 저장 `records[임무].chapter = { req: {first,last}, concept: {first,last}, note }`(`DR.Save.chapterOf` — 옛 기록은 빈 값, '처음부터'에서 지워짐). 다시 깨면 이전 답이 채워진 채(처음 선택 유지). 임무 완료 요약 `#outro-summary`에 세 줄. 장면 중 새로고침하면 그 판 챕터 끝은 건너뛴다(임무 기록은 이미 남음).
  - 테스트 공용 `passCity`가 챕터 끝도 첫 답으로 지나간다(`passChapter`), `m4-browser ending`도.
- **교사 검수 대기(초안 문장)**: `missions/m1~m4.js chapterEnd` 전부, `js/ui-chapter.js` TEXT, `js/privacy.js` TEXT. 검수 플래그는 두지 않음(README에도 적음).
- 테스트: 단위 `privacy.test`(데이터 규칙·표시·check·wasted)·`chapter.test`(데이터·chapterOf)·`save.test`(privCaught)·`reach.test`(새 1 임무 m1 추가, 옛 침수는 flood, 빼야 하는 카드는 셈 밖). 브라우저 `privacy-browser`(art·flow 4임무×1280·390·reload) · `chapter-browser`(1 임무 자리·다시 고르기·저장·새로고침·다시 깨기·처음부터, 2·3 임무 화면 390, 4 임무 자리). 스크린샷 `_shot-privacy-*`·`_shot-chapter-*`.
- 미확인: 문장의 법적·교육적 정확성(교사 검수), 학생 반응(가리기 버튼을 찾는지, 챕터 끝 길이), 실기기.
- ⚠️ 이 작업 전(1b81f73)에도 실패하던 브라우저 테스트 3개(같은 줄에서 같은 오류, 고치지 않음): `bgm-browser`("바로 끊지 않고 서서히" — 검수로 갈 때 이미 음량 0), `m3-browser`·`play-browser`(3 임무 달리기 끝 `#screen-inspect` 4초 시간 초과). 3 임무 낮 다리 작업 뒤부터로 보임 — 다음 작업에서 따로 볼 것.

## ★지금 상태 (2026-11-07, 달리기 무대 1차 = 「도시 위를 잇는 빛의 다리」)
- **사용자 결정(재논의 금지)**: "엑셀 위에서 달리는 느낌" → 방향 C(도시 위 빛의 다리), 바닥 = 시안 2번 어두운 남색 철판(눈이 덜 피곤, 카드·벽이 잘 보임). 연습·1 임무 = 밤 다리, **3 임무 = 낮 다리**, **2·4 임무 = 실내 무대 유지(2차에서 다듬기)**. 겉모습만(길 모양·코스·판정 그대로). 설계 `docs/specs/2026-11-07-run-bridge-world-design.md`, 계획 `docs/plans/2026-11-07-run-bridge-world.md`.
- **구조**: 임무 데이터 `world: 'bridge'`(+ 3 임무 `worldTime: 'day'`) → `run3d.js start`가 `DR.RunWorld.create`(`js/run-world.js`), 기본 바닥 격자·상자 빌딩 숨김, `peek().world`. 색·구역 모습은 `js/bridge-look.js`(순수, node 테스트 — 밤 바닥 `#16162f`, 낮 바닥 `#535d76`은 분홍 벽 대비 2.2 때문에 계획보다 어둡게, 낮에만 노이즈 벽 = 흰·분홍·연분홍 + 불투명도 0.9 — 진분홍 칸이 낮 바닥과 밝기가 같아서, 리뷰 I1). 1 임무 `scenery: 'bridge'`(구역마다 하늘 색조·다리 아래 불빛 비율), 3 임무 `scenery: 'city'`는 다리 위에서 소품만(등불 S2·강물 다리 아래 S3), 비 = 다리가 S4만.
- **하늘·도시 그림 = 캔버스 뒤 CSS 층**(`.rw-sky/.rw-far/.rw-mid/.rw-tint/.rw-rain`, `#run-stage` isolation + z-index −1). WebGL 텍스처가 아니라서 file:// 더블클릭에서도 막히지 않음(플래그 없는 브라우저로 테스트). 도시 밑변 = `--rw-horizon`(매 프레임 지평선 투영). 그림 못 읽으면 그 층만 숨김 → `#run-stage` 그라디언트가 단색 하늘. 낮 그림 `assets/title/bg-*-day.webp`(Codex, 원본 PNG·preview·ps1은 gitignore), 3 임무 브리핑 때 `DR.RunWorld.preload`.
- 젖은 네온 반사는 레인 밖 여백에만(레인 위에 띠가 지면 카드·벽과 겹침). `?low=1`·움직임 줄이기 = 비·시차·스파크 멈춤(`peek().world.moving`).
- 테스트: 단위 `bridge-look.test`(대비·구역 모습) · 브라우저 `bridge-browser`(연습 밤 1366·375, 다시 달려도 층 5개, 2 임무로 가면 0, low/reduced, 플래그 없는 file://, 1 임무 구역 3색, 그림 없음 대체) · `m3-browser`(낮·구역별 비·저녁빛). 스크린샷 `_shot-bridge-*`. 헤드리스 fps: 이전 16 → 23(상자 빌딩이 빠져 더 가벼움).
- ⚠️ `tutorial-browser`·`runner-browser`는 실시간 대기(30·60초)라 다른 브라우저 테스트 직후 묶어 돌리면 가끔 시간 초과 — 혼자 다시 돌리면 통과(이전 코드도 같은 성질).
- **2 임무 카드 = 실사풍 사진 14장**(2026-11-08, Codex, `assets/cards/recycle/*.webp` 384², 원본 PNG는 gitignore, 1 임무와 같은 `art.photo`/`art.photos`). 신문지·종이 상자, 일반쓰레기(장갑·스펀지·휴지)는 카드 번호로 번갈아. 컨베이어의 처음 보는 물건(variant 3 이상)은 일부러 Canvas. ⚠️ 일부만 사진이면 그림 방식 차이가 가짜 카드 단서가 되니 한 임무 전체를 한꺼번에 켤 것.
- 미확인: 실제 학교 PC 프레임·체감, 실기기 휴대폰, 학생 반응. 2차(2·4 임무 실내 무대)는 2026-11-09 완료(맨 위 ★). 그다음 길 모양(휘기·오르내리기).

## 지금 상태 (2026-11-06, 오프닝·첫 시험 개편 + 1 임무 = 분실물 센터)
- **사용자 결정(재논의 금지)**: 침수 임무는 중학생에게 어려워 1 임무를 **분실물 센터 AI**로 교체. 설계 `docs/specs/2026-11-05-opening-tutorial-draft.md`(오프닝·첫 시험) + `docs/specs/2026-11-06-m1-lost-found.md`(1 임무).
- **옛 침수 임무** = `missions/legacy-flood.js`(id flood, `?start=flood`로만). 게임 흐름에 없음. 가짜·"?" 카드 엔진 테스트 자료로 남김(m4에 쓰이는 규칙을 지키려고) — 테스트의 `?start=flood`·`legacy-flood.js`는 이 때문.
- **오프닝** `js/ui-exam.js opening` + `missions/prologue.js`(beats: shelter·split·school·world·gate). 그림 `assets/story/opening/*.webp`(1280px, Codex 2026-11-06, 원본 PNG·프롬프트는 커밋 안 함, 없으면 그림 자리 숨김).
- **첫 시험**: 튜토리얼 카드 = 개 7·고양이 7 + 이름표 틀린 카드 2장(`fakes`, 코스 뒤 절반 `fakeFrom`, 달리는 중 안내 없음 `fakeHint:false`). 판정 `DR.Judge.exam`(사진 기준 수 + 이름표). 검수·시연 `examInspect/examDemo`. 틀린 카드를 안 가져오면 시험관의 연습 카드(`state.drill`, 가방·개수·판정 밖, 고쳐야 넘어감). 이름표만 틀리면 재달리기 없음. 달리기 목표 HUD는 사진 기준. 표기 '강아지' → '개'(문서 기준).
- **새 1 임무** `missions/m1.js`: 장면 3(우산·지갑·스마트폰), 조합 = 모습 6개 각 3장, `hideShapes`(이름표는 종류, 첫 검수까지 모습을 글로 안 알림, 결과·보충부터 모습 이름), `rareLate`(구역 앞 35%는 흔한 모습), 컨베이어 `holdBin`(모자란 모습만 '분류 보류' 칸, 비상 정지 없음). 사진 `assets/cards/lost-found/*.webp`(384², 원본 PNG는 커밋 안 함). 동기 "이상하게 놓인 사진은 그냥 빼자"는 m4 "이상한 건 빼자" 복선이라 유지.
- 옛 침수 저장: `App.resume`이 도로 카드를 보면 새 1 임무 브리핑으로 되돌림, 3 임무 정체 공개는 지금 장면 이름만 인용.
- 그림 대기(Codex): 임무 카드 썸네일(지금은 접힌 우산 사진을 임시로), 학생 초상(cast student — 지금 도형), 선별장 배경은 임시 재사용.
- 테스트: `exam.test`, `exam-browser`, `lost-browser`, `browser.mjs passExam`. 침수 전용 기대값은 `?start=flood`로 옮김.

## ★지금 상태 (2026-11-05, 노이즈 벽 페널티·벽 간격·연습 카드·실기 미션·끝맺음)
- **벽 페널티**(`config.wallPenalty`, `DR.Catch.dropCards`): 벽에 부딪히면 **이번 달리기에 담은** 카드 중 가장 최근 1장을 잃는다. 보충 때 들고 들어온 가방은 안 잃는다(이미 검수한 것 — 지시서엔 없던 판단). 빈 가방은 감속만, `invuln` 동안은 또 안 잃음. 연출 = `RunFeedback.drop`(구역 "이번 N장"도 같이 줄임), 잃은 수 = `state.lost`(저장 O, 옛 저장은 0) → 검수 `#inspect-lost`.
- **벽 간격 = 초 단위**(`config.rareWallGapSec`, 계단식 — 진행 0~0.4 2초 / 0.4~0.75 1.2초 / 0.75~ 0.6초, 거리 = 그 지점 속도 × 초). `stream.js`: 다른 카드와 겹치면 `rareGapRange` 안에서 벽만 비킨다. **카드 자리·uid는 스냅숏 그대로, 벽과 일부 불꽃만 달라짐** → 스냅숏 테스트는 카드만 비교(`tests/walls-helper.mjs`). 그 밖의 벽은 다음 줄에 카드가 있는 레인을 피하고, 자리가 없으면 세우지 않는다.
- ⚠️ 후반 0.6초 < `catchLead` 0.7초라, 벽 0.1초 앞에서 일찍 잡으면 그 벽에 부딪혀 **방금 잡은 드문 카드를 잃을 수 있다**. 또 후반도 벽을 옆으로 피하고 0.7초 안에 돌아오면 손해 없이 잡을 수 있다(강제가 아니라 선택). 수치는 `rareWallGapSec` 마지막 칸.
- **벽 모양**: 서 있는 반투명 벽(1.05m, 윗면 띠). 가까운 카드는 3D 위 DOM이라 벽을 가리므로, **같은 레인 앞에 안 지난 벽이 있는 카드는 벽을 지날 때까지 3D로만**(`behindWall`).
- **연습 카드** `#btn-practice`(임무 고르기 맨 앞): 세이브 있음 = `App.practiceTutorial`(브리핑부터, `state.practice`로 체크포인트 안 함, 끝나면 타이틀) / 세이브 없음(`Save.hasSave`, 튜토리얼 도중 체크포인트만 있는 경우 포함) = `startTutorial`(프롤로그부터, 끝나면 1 임무 도입 대화 → 브리핑) + "처음이라면 여기부터".
- **실기 미션 안내** `DR.UI.tutorialGoal`(첫 출발만, 다시 달리기엔 안 뜸, Esc = 브리핑). 목표 HUD `#run-goal`(`mission.runGoal`). 튜토리얼 need 5·가방 10이라 한쪽을 넘게 담으면 그 판은 통과 불가. 쏠림(한쪽 0 또는 목표 초과) = `fail`, 나머지 = `failFew`.
- **끝맺음**(`config.finish`, `beginFinish/finishStep`): 마지막 3초 게이트 → 통과 시 입력 잠금·1.2초 감속 → HUD 끔·0.8초 어두워짐(`#run-fade`, 화면이 바뀌어도 남음) → `onEnd` → 0.4초 걷힘. HP 0 = 0.5초 플래시 뒤 같은 페이드("연결 끊김"). 시간은 `step` 기준이라 **시계를 멈춘 테스트는 끝까지 step 해야 끝난다**. `finishNow`는 연출 없음. 건너뛰기는 0.3초 뒤부터(잡기 연타로 넘어가지 않게). `peek().finishing`이면 일시정지 불가.
- **가방 찬 뒤 가속**(`config.bagFullRush` 1.5배, 1/3초에 걸쳐): 카드를 잃으면 원래 속도.
- 테스트: `runner-browser`(진짜 키로 피하기·내주기, 진짜 시계 끝맺음, 연습 저장 유지) · `stream.test`(벽 규칙 × 5임무 × 17 seed). 단위 221, 브라우저 22개. 미확인: 실제 손맛(벽 페널티 난이도·간격), 실기기.

## ★지금 상태 (2026-11-03, 튜토리얼 개·고양이 카드 = fal 사진 C안)
- 튜토리얼 개·고양이 카드 그림 = 사진 `assets/cards/animals/d01~d08·c01~c08.webp`(384², 원본 `cards-pilot/plain/` 무손실 → q80 다시 저장, 16장 약 13만 바이트). 카드 번호(uid `c12` → 12) % 8로 고른다(같은 코스 = 같은 사진, 코스·판정·저장은 그대로). 아이콘·이름표는 지금처럼 코드가 얹음. `cardart.js` `card(mission, id, variant, size, n)` — n은 사진 카드만 쓴다(다른 임무 그림·variant 그대로).
- 미리 받기: 타이틀이 뜬 뒤 0.3초·`go('title'|'briefing'|'run')`(`DR.CardArt.preloadPhotos`, 한 번만, 기다리지 않음). 사진이 아직 없거나 못 읽으면 그 카드는 예전 Canvas 그림. 사진 썸네일(`thumb`)은 24칸 대신 48칸(튜토리얼엔 검수 화면이 없어 지금은 테스트 시트에서만 보임).
- `e01~e03`(경계 사진)도 같은 폴더에 있지만 **안 씀** — 튜토리얼에 "?" 카드(`ambiguous`)가 없다. 결과·브리핑 장면 그림(보호소 개+고양이)은 아직 Canvas.
- 테스트: `cardart-browser`(번호별 사진·48칸 썸네일·m1은 Canvas·없는 사진 → Canvas → `_shot-cardart-tutorial.png`), `tutorial-browser`(달리는 카드 사진 = 종류·번호와 맞음, 이름표 → `_shot-run-tutorial-1366/375.png`).

## ★지금 상태 (2026-11-02, 4 임무 「채점 AI」 + 도시 복구 화면 — 이야기 끝까지)
- **4 임무 완성**(계획 `docs/plans/2026-11-02-data-runner-m4.md` Task 1~7, 설계 §5·§7). `missions/m4.js`: 이름표 = 선택지 번호 1~5(`labels`), 가짜에만 7·8(`labelExtra`), `labelStyle:'digit'`(고치기·"?" 버튼 = 동그라미 숫자 하나, 375px 한 줄), 가짜가 쌓이는 장면은 데이터 `fake.scenes`(`DR.Cards.fakeScenes` — 이름표를 바꾸면 바뀐 이름표 기준). S2·S4 위험 / S1·S3 불편. 크게 기운 1·표 답을 다 빼면 S4는 반드시 실패(테스트).
- 흐름: 대화 → 브리핑 → 달리기(시험장 배경 `RunScenery` exam, S2·S4 들어설 때 선배 한 줄 `story.runLines`) → 검수 → 감독관 → **채점 시연**(`js/ui-grade.js`, 답안지 13장, 원인 규칙 = `DR.Conveyor.sort` + 새 원인 `any:가짜id`) → 장면 결과 → **결판**(`DR.Judge.readable` = S4 조합만, 대사 줄 `sheet` → 대화창 위 선배 답안 `DR.CardArt.sheet`, bg `showdown-senior.webp`) ─ 못 읽음 → "봐, 또 지웠잖아" → 동기 합류(`js/showdown.js`: 남은 보충 2 = NEW·뺄 수 있음 / 1 = 고정 "동기와 함께 넣음" / 0 = 고정 + 다시 제출) → 보충(동기 카드는 달리기 뒤 가방에, 그만큼 칸 비워 둠) → … ─ 읽음 → **도시 재연결 5/5** → 의뢰인(선생님·택배 기사) → (합류한 적 없으면) 동기 "챙겨 왔어" → 해커의 이후(bg `senior-after.webp`) → 마무리(토론 질문 2개, `#outro-questions`).
- **도시 복구 화면**(`js/ui-city.js`, `#screen-city`): 튜토리얼 끝 0→1, 1~3 임무 마지막 대화 뒤(칸이 늘었을 때만), 4 임무는 늘 →5. 칸 = `DR.Save.cityCount`(records.m1~m4 + records.tutorial, '처음부터'면 0). 그림 `assets/city/city-0..5.webp`(2026-11-08 연결 — 위 ★), 못 읽으면 그림 자리 숨기고 점 5칸 + 문구. 타이틀 왼쪽 위 배지 `#title-city`("도시 n/5", role=img).
- 손글씨 카드 = Canvas 같은 붓(`cardart.js` GLYPHS·PEN — 깃발 1↔7, 고리 3↔8, 각진 2↔5, 둥근 5↔2). 크게 기운 1 = 굵고 일정, 떨림 없음. 동기 "이상한 건 빼자" 한 줄이 1~3 임무 도입에도. 시험 이름 = "새빛 진학 평가"(3 임무도).
- ⚠️ 사용자 판단: Codex `showdown-senior.webp`의 답안지에 손글씨 "1"과 빨간 ✕가 그려져 있다(설계는 "그림 안 숫자·글자 없음") — 결판에서 읽었을 때(○)도 그림 속 ✕는 그대로. S1·S3도 플레이어가 위험 가짜(7·8·5)를 다른 틀린 번호로 고쳐 2장 쌓으면 위험이 될 수 있다(그 번호로 잘못 배움 = 맞게 쓴 답에 ✕, 의도로 둠). 동기 "챙겨 왔어"는 계획대로 재연결·의뢰인 줄 뒤(설계 §5.6은 "재연결 직전").
- 저장: 체크포인트에 `peer`·`peerPending`·`showdownPassed`. 4 임무 S4 구역은 짧다(seed 4401에서 약 8초 — 7·8 가짜가 이제 S2에 쌓여서, 설계 §5.9의 23초는 그 전 계산).
- 테스트: 단위 `m4.test`(27)·`city.test`·`save.test`·`reach.test`(4 임무) 추가, 브라우저 `m4-browser`(A 첫 판 S4 실패 → 동기 → 통과 1280·390 / B 첫 판 통과 / C 동기 카드 빼고 마지막 보충 고정 + 결판 그림 없음 / D 375px 버튼 / E 타이틀 배지·임무 카드 / F 표 답만 없음 → 결판 "답 없음 · 사람 채점"), `cardart-browser`(→ `_shot-cardart-m4.png`). 앞 임무 브라우저 테스트는 `passCity`로 도시 화면을 지난다.

## 지금 상태 (2026-11-02, 달리기 배경음악 「Arcade Rush」)
- **배경음악** `js/bgm.js`(DR.Bgm) + `assets/bgm/arcade-rush.mp3`(사용자 Suno 곡, 원본 3.9MB → 112kbps 44.1kHz 스테레오 2.3MB·2:46.8, 앞 0.12초·끝 무음 1초 덜고 끝 0.55초 페이드, 마지막 타격음 → 조용한 도입이라 `audio.loop` 그대로). `<audio>`(Audio 객체)라 file://에서도 재생.
- **달리기 화면에서만**(튜토리얼·보충 포함): `app.js go()` → `DR.Bgm.scene(name)`. 볼륨 0.14(시리즈 공통), 0.6초 페이드 인/아웃, 다음 달리기는 멈춘 자리부터. play() 약속이 늦게 풀려도 rise()가 다시 확인(끝난 뒤 울리지 않게). 탭 숨기면 멈춤. 첫 클릭·키 입력 때 막힌 재생 다시 시도 + 소리 없이 한 번 틀었다 멈춤(아이폰 잠금 풀기). 효과음(sfx.js)은 그대로.
- **켬/끔** = 달리기 **일시정지 메뉴의 "배경음악" 체크**(`ui-shell.js bgmToggle`), 저장 키 `ethicity.data.bgm`('1'/'0', 없으면 켜짐 — `DR.Save.bgmOn/setBgm`, `ethicity.data.save` 형식은 그대로). HUD ♪ 버튼 이름은 "효과음 끄기/켜기"로 바꿈.
- 테스트: `save.test`(키·기본 켜짐·효과음과 따로) · `bgm-browser`(달리기에서 0.14 재생·되풀이·탭 숨김·검수로 가면 서서히 멈춤·결과 무음·보충 이어서·메뉴 끄기 → 무음+새로고침 뒤에도·다시 켜기·타이틀 멈춤·콘솔 오류 없음). 단위 170, 브라우저 테스트 20개. 미확인: 실제 귀로 듣기(이음매·음량), 아이폰 실기기.

## 지금 상태 (2026-11-02, 버그 2건 — 다온 고르면 시작 화면 주인공 사라짐 · 비 오는 학교 앞 카드)
- **시작 화면 주인공 사라짐**: `title-scene.js dispose3d`가 `forceContextLoss()`로 문맥을 잃힌 **같은 캔버스**에 `build3d`가 새 렌더러를 붙여 만들기 실패(mode 'none') → 주인공 바꾸기·시작 화면 돌아오기 때 주인공이 안 그려졌다. 정리할 때 `#title-runner`를 같은 속성의 새 캔버스로 바꿔 둔다. 달리기(`run3d.js`)는 매번 새 캔버스라 해당 없음. 테스트 `title-browser` 마지막 묶음(다온·온유·다온·돌아오기·다온 저장 새로고침마다 3D 캔버스 화소를 readPixels로 셈) → `_shot-title-hero-daon-1428`.
- **"비 오는 날 학교 앞 카드가 안 나옴"**: 카드는 코스에 늘 있고 잡을 수 있었다(아래 두 테스트). 원인은 그림 — `crossing_rain`(낮+비)이 맑은 날 횡단보도와 거의 같았다(픽셀 차이 35, 다른 장면 조건 쌍은 300+). 이름표도 같은 '학교 앞 횡단보도'라 학생이 찾을 단서가 없었다. `cardart.js`: 비 오는 낮 = 잿빛 먹구름 하늘, 비 그림(`rainOver`) = 전체 어둡게·물웅덩이·노란 우산 쓴 사람·굵은 빗줄기(역 앞 비 오는 밤에도 같이). 차이 35 → 150+.
- 테스트: `cardart-browser`(한 장면의 두 조합 카드 그림 차이 > 150, 3 임무 장면 4개 모두) · `reach.test`(모든 임무 × seed 16개: 장면마다 필요한 카드를 서로 다른 줄에서 채울 수 있음 + 조합별 보충 코스) · `play-browser`(debugFill 없이 레인 키·Space로 진짜 잡아 3 임무 첫 판 4장면 통과 — 배포 코스 seed 3301 × 온유·다온 + 3317). 단위 169, 브라우저 테스트 19개. `title-browser`의 떠나는 전환 확인은 클릭 뒤 클래스를 늦게 보면 이미 빠져 있어(느린 헤드리스) 실패하던 테스트 쪽 경쟁 → MutationObserver로 기록하게 고침.
- 참고(고치지 않음): 드문 카드 같은 종류 2장이 한 줄(레인 0·2)에 놓이면 하나만 잡힌다 — 배포 코스 3301의 비 오는 학교 앞 3장 중 잡을 수 있는 건 2장(필요 2장, 여유 없음). 1 임무 코스 스냅숏 때문에 코스 생성은 손대지 않았다.

## 지금 상태 (2026-11-02, 3 임무 그림 3장 연결)
- **3 임무 카드 썸네일** `assets/title/mission-m3.webp`(`ui-shell.js` MISSION_CARDS — m1·m2와 같은 자리, 미끼 글은 게임이 얹음). **택배 기사 초상** `assets/characters/courier-portraits.png`(2표정, `ui-story.js` SHEETS `courier`) — 이제 도형 초상 쓰는 인물 없음. **정체 공개 장면 그림** `assets/story/reveal-senior.webp`: 대사 줄의 `bg`(그림 경로)를 `DR.UI.dialogue`가 대화창 뒤에 깐다(`.story-bg`, 0.6초 서서히·움직임 줄이기면 바로, `object-position: 90%`로 폰에서도 오른쪽 선배가 보임, 900px 이상이면 대화창을 그림의 빈 왼쪽으로). 데이터는 `m3.story.reveal.bg` 하나 → `app.js revealLines`가 정체 공개 줄마다 붙임(공개 대화 8줄 내내, 마무리 대화엔 없음).
- 원본·검토용(`*-original*.png`, `preview-all.png`, `README.md.bak`, `bg-*.png`, `og-image.png`, `*-seam-check.png`)과 `tools/`는 저장소에 올리지 않음. ⚠️ `reveal-senior.webp` 수거봇 머리 위에 흐릿한 글자 같은 무늬(4~5자)가 있음 — 그림 수정은 사용자 판단.
- 테스트: `m3.test`(reveal.bg 파일 존재), `portraits-browser`(courier 칸), `m3-browser`(택배 기사 걱정 칸·임무 카드 썸네일·정체 공개 그림 → `_shot-m3-courier-worried-*`·`_shot-m3-mission-card-1280`·`_shot-m3-reveal-1280/390`). 단위 162.

## 지금 상태 (2026-11-02, 새 인물 초상)
- **대화 초상**: Codex 시트(`assets/characters/`) — 4표정 supervisor·senior·examiner, 2표정 sorter·client·collector(cast 키 bot). 대사 줄의 `face`(basic·happy·worried·explain, 없으면 기본) → 칸(`ui-story.js` SHEETS·faceIndex). 시트가 없는 인물(택배 기사)은 도형 초상. 단위 162.

## 지금 상태 (2026-11-02, 시작 화면)
- **시작 화면 다시 꾸미기**: `js/title-scene.js`(DR.TitleScene — 배경 4층 패럴랙스·비·반짝임·3D 주인공 제자리 달리기·카드 줍기·글리치·떠나는 전환·봇 말풍선, 30fps 한 루프, 떠나면 stop()으로 3D 정리) + `.tl-*` CSS + `ui-shell.js`(임무 카드·이어하기 위치·봇 안내). 그림 `assets/title/`(README에 게임용 사본·원본 보관 정리). 테스트 공용 `browser.mjs`는 `__DR_FAST_TITLE`로 전환을 건너뜀(`titleFx:true`면 전환 확인). 브라우저 테스트 18개.

## 지금 상태 (2026-11-02, 사소한 문제 9가지)
- 대화·프로필은 화면 아무 곳이나 눌러 넘김(떠오르는 중이면 첫 클릭은 완성), 프로필·주인공 대사 이름 = 고른 주인공, 1 임무 브리핑·검수·결과 순서 = 달리기 구역 순서(`DR.UI.sceneOrder`), "(두 장면 공통)", 임무 완료 요약(`#outro-summary`, 기록 `fixedLabels`), 떠난 화면 DOM 비우기(`go()` — 타이틀·달리기는 aria-hidden), 달리기 화소 비율 상한 `config.maxPixelRatio` 1.25 · `?low=1` 저사양. 브라우저 테스트 17개(polish 추가).

## 지금 상태 (2026-11-02, 3 임무)
- **3 임무 「길 안내 AI」 완성**(계획 `docs/plans/2026-11-02-data-runner-m3.md`, 진행 기록 `.superpowers/sdd/2026-11-02-data-runner-m3/progress.md`). 장소 이름표 4종·모든 카드 촬영 날짜·바뀐 곳의 옛 사진(가짜, 철거 전 육교 = 위험)·시장 골목은 바뀐 적 없어 옛 사진도 지켜야 통과(원칙 2). 검수 = 도시 변경 기록 판 + 크게 보기 날짜(이름표 고치기 없음, `relabel:false`). 결과 = 길 안내 시연(`js/ui-guide.js`) → 장면 결과 → 선배 정체 공개(1·2 임무 첫 판 실수 기록을 "누구나 그래"로, 없으면 일반 문장). 2 → 3 임무 잇기·임무 고르기 3개. 달리기 배경 `RunScenery` city. 4 임무는 아직(설계만).
- 브라우저 테스트 16개(m3 추가). 메모리가 빠듯할 때 readability·fakes·fire가 시간 초과로 실패할 수 있음 — 혼자 돌리면 통과.
- **사용자 지시서 3건 반영**: ①가짜 정리가 운에 달리지 않게 — 앞선 결과에서 이름이 나온 가짜(오표기 포함)가 남아 있으면 그 장면은 개수와 상관없이 실패(`judge(…, { named })`, 결과 "…사진이 아직 남아 있다"), 보충 준비에 오염 장면 안내 한 줄(어느 카드인지 말 안 함), 종류별 "1장 빼기" = 사진 펼쳐 직접 고르기. ②결과 문구: 가진 개수 0 → "없었다", 모자라면 "부족했다"(조합 데이터는 `what`, `DR.Judge.missingLine`), 이름표는 맞게 고쳤는데 개수 부족이면 그 원인 줄(`DR.Judge.fixedNotes`), "계속 돌리기", 1 임무 S1 불편 컷 = 물 없는 옆 골목. ③구역 배치 일반화(장면 2개 이상 임무, 데이터 `zones`), 2 임무 구역 HUD + 선별장 배경(`RunScenery` sorting), 1 임무·튜토리얼 코스는 스냅숏과 동일(`tests/fixtures/courses-before-zones.json`).

## 지금 상태 (2026-11-01)
- **2 임무 「분리배출 분류 AI」 완성**(계획 Task 6~10, 로컬 커밋 — push는 사용자 검토 뒤). 흐름: 대화 → 브리핑 → 달리기 → 검수(이름표 고치기) → 감독관 → **컨베이어 실제 분류**(`js/ui-conveyor.js`) → 장면별 결과(잘못 간 물건 썸네일) → 보충/다시 제출 → 선배 → 마무리. 1 임무 마무리에 [다음 임무로], 타이틀에 **임무 고르기**(1·2 임무, 저장된 진행이 있으면 먼저 묻는다).
- **임무 기록 한 곳**: `DR.App.records[임무] = { cleared, passed, firstTry, supplements, firstFails:[{scene,title,kind}] }`, 저장소 `ethicity.data.save`의 `records`에도(새로고침 뒤에도 "몇 개 깼는지"). 2 임무 브리핑 한 줄·3 임무 정체 공개·(검토 중인) 도시 복구 화면이 읽는다. '처음부터'(clear)에서 지워진다.
- **3·4 임무 = 설계 초안만**(`docs/specs/2026-11-01-data-runner-m3-m4-design.md`, 사용자 승인 전 구현 금지). 문서 끝 열린 질문부터.
- 진행 기록: `.superpowers/sdd/2026-10-28-data-runner-fakes-m2/progress.md`(Ruling 목록).
- 그림은 전부 Canvas(`js/cardart.js`). `tools/card-art-fal.mjs`(fal.ai 카드 그림 시범)는 **사용자 승인 전 — 게임이 쓰지 않음**.
- 미확인: 실제 학생 플레이(가짜·이름표 판단이 달리는 속도에서 되는지), 실기기 터치·저사양 PC 프레임.

## 지금 상태 (2026-10-28)
- **첫 버전 = 튜토리얼 + 1 임무(침수 판별 AI) 전체 흐름 완성**, 브랜치 `data`(origin/data), 워크트리 `D:\Works\ethicity-games-mid-data`. main 병합은 **팀 피드백 뒤 따로 결정**(팀원은 data 브랜치를 받아 `data/index.html` 더블클릭).
- 성공 기준(사용자): **팀원이 돌려 보고 "재밌다"**. 그래서 달리기 손맛이 최우선.
- **가짜 카드(1 임무부터, 튜토리얼 제외)**: 그림과 이름표가 안 맞는 카드(수영장·분수 광장·냉장고). 한 장면에 2장 이상이면 오염 → 실패(`config.fakeLimit`). 달리는 중엔 알림 없음(첫 가짜에만 안내 한 줄). 보충 준비에서 모자란 조합이 없으면 달리지 않고 "다시 제출". 설계 `docs/specs/2026-10-28-data-runner-fakes-m2-design.md` · 계획 `docs/plans/2026-10-28-data-runner-fakes-m2.md`(1부 = Task 1~5 완료, 2부 = 2 임무).
- 문서: 기획서 `data-runner-plan.md`(무엇을) · 설계 `docs/specs/2026-10-27-data-runner-v1-design.md`(어떻게, 기획서와 다른 점) · 계획 `docs/plans/2026-10-28-data-runner-v1.md`.

## 기획서와 달라진 점(사용자 결정 — 재논의 금지)
- 데이터 세계 = **매끈한 3D**(서브웨이 서퍼식 뒤 카메라, three.js). 기획서의 "픽셀 아트"는 카드 썸네일 자동 픽셀화에만 남김. 팀 공유 필요할 수 있음.
- **경계 조합(S3 네온 반사·S4 흙빛 얕은 침수)은 일반 드문 카드로도 채워짐**, 올바르게 분류한 "?" 카드는 2장 몫(`config.ambiguousWeight`).
- **불꽃(방해 세력, 3 임무에서 선배로 밝혀질 복선)**: 날아오는 불꽃에 맞으면 감속·흔들림·HP-1, HP 3 다 잃으면 그 달리기를 처음부터(그 판 카드 비움). 벽은 감속 + 카드 1장(2026-11-05 사용자 지시로 바뀜). 너무 어렵지 않게(1 임무 6개·튜토리얼 연습 2개·늘 빈 레인) — `config.hp`·`config.fire`·`mission.fires`.
- 실패 종류는 장면이 아니라 **빠진 조합**으로: 침수 조합(danger) 빠짐 → 위험(감독관이 막아 세움), 정상 조합만 빠짐 → 불편.

## 구조
| 파일 | 역할 |
|---|---|
| `js/config.js` | 손맛·판정 수치 한 곳 |
| `missions/*.js` | 임무 데이터(장면·조합·카드 수·대사) — 2~4 임무는 여기에 파일 추가. `prologue.js` = 러너 프로필·독백 |
| `js/cards.js` | 카드의 진짜 종류·붙은 이름표·아이콘(가짜·이름표 고치기의 단일 출처) |
| `js/judge.js` · `stream.js` · `catch.js` · `input.js` · `conveyor.js` | 순수 모듈(판정·코스·잡기·입력 분류·2 임무 컨베이어 분류 규칙), node로 단위 테스트 |
| `js/save.js` | 저장·이어하기·소리·주인공·**임무 기록(records)** |
| `js/cardart.js` | 카드·아이콘·단서·결과 컷을 Canvas로 생성(같은 화풍 원칙, 지하차도 금지) |
| `js/run3d.js` | three.js 달리기(r149, `vendor/`) — `step/peek/setPaused/finishNow/debugTake` 테스트 훅 |
| `js/run-world.js` · `bridge-look.js` | 빛의 다리·실내 무대(캔버스 뒤 하늘·도시·실내 벽 CSS 층 + 3D 다리/벨트·불빛) · 밤/낮/실내 팔레트·구역 모습(순수) |
| `js/ui-story.js` · `ui-inspect.js` · `ui-result.js` · `ui-conveyor.js` | 대화·브리핑·검수(크게 보기 공용 = `zoomer`, 2 임무 이름표 고치기)·감독관·결과·보충 준비·마무리·2 임무 컨베이어 |
| `js/ui-common.js` · `ui-shell.js` | 아이콘 줄·범례·도움말·되돌리기 / 일시정지·타이틀(주인공·임무 고르기) |
| `js/glitch.js` | "지지직" 연출 대상 고르기·선명해지는 거리·깜빡임 일정·효과 그림(연출만, 판정 영향 없음) |
| `js/privacy.js` · `ui-chapter.js` | 목적 밖 개인정보 카드(표시·가리기·제출 판정, 순수) · 챕터 끝(다른 용도 요청·개념 질문·생각 쓰기) |
| `js/ui-guide.js` · `ui-grade.js` · `ui-city.js` · `showdown.js` | 3 임무 길 안내 시연 · 4 임무 채점 시연 · 도시 복구 화면 · 4 임무 결판·동기 카드 규칙(순수) |
| `js/app.js` | 흐름 상태 기계, `?start=` `?run=` 디버그 진입, `DR.App.debugFill` |

클래식 `<script>` + 전역 `DR`(ES 모듈·fetch 금지 — `file://`로 열려야 함). 공통 패키지 `shared/`는 초등편이라 안 씀.

## 검증(재발명 금지)
- 단위: `node --test "data/tests/*.test.mjs"` (353)
- 브라우저: `PLAYWRIGHT_MODULE=D:/Works/token_economy/node_modules/playwright node data/tests/run-all.mjs` (33개: bgm·boot·bridge·cardart·chapter·city·exam·fakes·fire·flow·glitch·hero·indoor·keys·lanes·lost·m1·m2·m3·m4·play·playtest·polish·portraits·privacy·readability·run·runner·**supplement**·title·touch·tutorial·zones) — `file://`로 엶. ⚠️ 전체가 10분을 넘으니 백그라운드로 돌릴 것(m2-browser만 몇 분). ⚠️ PC 메모리가 빠듯함(백그라운드 작업이 강제 종료된 적 있음) — 헤드리스 브라우저 테스트는 **한 번에 하나씩**(run-all이 차례로 돎), 다른 브라우저 테스트와 겹쳐 돌리지 말 것
- 사람 눈: `tests/_shot-*.png`(gitignore) — 특히 `_shot-cardart.png`(1 임무 그림 시트)·`_shot-cardart-m2.png`(2 임무 물건·아이콘·선별장 컷), `_shot-conveyor-*.png`, `_shot-relabel-375.png`, `_shot-run-*.png`
- ⚠️ 함정: 화면 전환 때 버튼 자동 포커스 금지(Space 연타가 브리핑·결과를 건너뜀 — go()가 blur). 달리기 화면은 `touch-action:none`(폰 스크롤·새로고침 제스처). `.screen[hidden]`은 `!important` — ID 셀렉터의 display가 hidden을 덮어써 숨은 화면이 클릭을 가로챘음.
- ⚠️ 2 임무 화면 개수·라벨(`DR.Cards.displayKey`): 이름표가 맞는 카드 = 그 종류, 틀린 카드(가짜·잘못 고친 카드) = **붙은 이름표의 보통 종류**로 센다. 정체를 드러내는 색·글자 금지("고침" 표시는 맞았는지 말하지 않음).
- ⚠️ 컨베이어 원인 규칙: 가짜 원인은 **물건 자기 장면**의 오염만 본다(통과한 장면의 물건은 늘 맞는 함). `danger:S#` 원인 = 그 장면이 위험으로 실패 → 장면마다 건전지 물건이 하나씩 있어 **위험 장면 = 그 장면에서 비상 정지**(리뷰 I1). 원인을 늘릴 때 `conveyor.test.mjs` 무작위 가방 테스트(통과 장면은 모두 맞음·위험⇔비상 정지)가 지켜 준다.

## 남은 일
- **팀 플레이 피드백**(기획서 §11 체크리스트) → `config.js` 수치 조정. 미확인: 실기기 손맛·터치 실기기·저사양 PC 프레임.
- 3·4 임무 완성(2026-11-02). 남은 것: 레이스 고스트(나중에 얹는 선택 층). 1 임무 결과를 컨베이어식으로 바꿀지는 2 임무를 해 본 뒤 결정(설계 §2).
- 인물 디자인(다른 팀과 맞추기)·완성 일러스트는 외부 조건.

## ★지금 상태 (2026-11-10 밤, 외부 리뷰 6건 반영 — 검토 문서 `D:\Works\ethicity-data\review.md`, README 「외부 리뷰 반영」)
> ⚠️ 이 절만 파일 맨 아래에 있다(작업 지시가 "맨 아래에 덧붙이기"). 위쪽 ★ 절들은 최신이 위. 확정 결정(3D 러너·개인정보 보호 우선·첫 제출 전 필요 장수 비공개·이름표 기준 집계·제한된 보충 횟수·실패 포함 완결)은 그대로.
- **① 더블클릭(file://, 보안 플래그 없음)에서 사진 카드**(a8413ea): 파일에서 읽은 사진은 캔버스를 오염시켜 `toDataURL`·`getImageData`(지지직 rgb)·3D 카드 텍스처(`texSubImage2D`)가 모두 SecurityError — 검수뿐 아니라 **브리핑(장면 그림)·달리기(화면 카드 0장, 매 프레임 예외)도 멈췄다**(프로브로 확인). 그래서 "캔버스를 그대로 붙이기"로는 3D 카드를 못 살려, 뿌리에서 고침:
  - `cardart.js clean(im)` = 그 사진이 캔버스를 오염시키나(1×1에 그려 읽어 봄, 사진마다 한 번). `photoReady` = 다 읽힘 + 오염 없음 → **오염된 사진은 아예 안 쓴다**(= 어떤 카드 캔버스도 오염되지 않음, 화면 쪽 `toDataURL` 20여 곳은 그대로).
  - 오염이면 `loadEmbedded()`가 `assets/cards/photos-embedded.js`(사진 56장 data URL, 약 1MB — **그때만** `<script>`로 읽음, 배포 주소·플래그 넣은 테스트는 안 읽음)의 `DR.PhotoData`로 `photoImgs`를 바꾼다. 못 읽으면 사진 없이 Canvas 그림(사진이 아직 안 온 것과 같은 길). `DR.CardArt.photoMode()` = 'file' | 'loading' | 'embedded' | 'canvas', `photosReady()`는 바꾸는 중이면 false. 테스트 훅 `window.__DR_PHOTO_EMBED`(없는 이름 → 'canvas').
  - **사진(webp)을 바꾸면 `node assets/cards/embed-photos.mjs`**(data 폴더에서) — 안 하면 단위 `photos-embedded.test`가 실패(바이트 비교 + 도구 출력과 같은지 + cardart의 사진 id가 다 들어 있는지). 선례 = `assets/models/hero-*.js`(3D 텍스처를 data로 담음).
  - `run-feedback warm()`의 try/catch는 그대로 둠(이제 닿지 않는 안전망).
- **② 가방 변경 즉시 저장**(079afcb): `ui-inspect saveBag(bag)` — 빼기·되돌리기·이름표 고치기·"?" 설명표·가리기 뒤 지금 화면('inspect' | 'prep') 체크포인트를 다시 저장. 크게 보기에서 바꾼 것은 `zoomer`에 넘기는 rerender가 저장. 연습·튜토리얼은 저장 안 함(`st.practice`·mission 'tutorial'). ⚠️ 보충 준비에서 다시 들어오면 `resume`이 **고친 가방으로 다시 판정**해 '놓친 장면' 목록이 정리한 만큼 달라진다(전엔 준비 화면에 들어올 때의 가방).
- **③ 임무 뒤 활동 이어하기**(51a4eb4): 저장 선택 필드 `ending = { mission, step, city, peer, compare }` — step 0 챕터 끝 앞(1~3 임무 마지막 대화 / 4 임무 재연결) · 1~3 챕터 끝 단계 · 4 챕터 끝 뒤. `DR.Save.ending/setEnding/endingDone`. **게임 결과 완료(records.cleared + mission:null)는 예전 그대로**라 옛 저장은 그대로 읽히고, 옛 코드는 ending을 모른 채 '다음 임무부터'. 새 체크포인트·`finish`·`clear`는 ending을 버린다(다른 진행을 시작).
  - `app.js finishMission` = 기록까지 → `runEnding(m, e)` = 뒤 활동(끝낸 직후·`resumeEnding` 같은 길, 기록을 다시 쓰지 않음 → 완료 기록·도시 칸 중복 없음). 본 도시 복구는 `city: null`로(다시 안 뜸). 요약 줄은 이제 기록(`rec.firstFails·supplements·fixedLabels`)에서, 4 임무 비교 줄은 `ending.compare`에서.
  - **뒤 활동 완료 = 임무 완료 화면의 [타이틀로]·[다음 임무로]를 누를 때**(`endingDone`). 그 전에 나가면 타이틀 "이어하기 · 첫 번째 임무 · 임무 마무리부터" → 마무리 대화 + 완료 화면을 다시 본다(4 임무 토론 질문·비교표 포함). 완료 화면에서 탭을 닫는 학생은 다음에 한 번 더 누르게 된다 — 거슬리면 `toOutro`에서 바로 `endingDone`하도록 바꾸면 됨(그 대신 다시 보기 없음).
  - `ui-chapter chapter(m, { step, onStep }, done)` — 앞 단계 답이 없으면 그 단계로 물러남. `ui-shell endingUp()` = 기록이 남은 임무의 ending만(깨진 값 무시).
- **④ 4 임무 비교표**(869b8f2): `grade-compare` kind **'worse'**(처음 맞음 → 마지막 틀림). 3장 자리 = changed + worse(둘 다 있으면 worse 최소 1장) → still → control. worse 원인 줄 = **마지막 판정의 원인**(`failedScenes(finalJudged)`) → 줄어든 조합("또박또박 쓴 답안 4장 → 0장")·새로 섞인 이름표 틀린 카드(`sourceGrow`). 처음엔 다 맞았어도 worse가 있으면 줄을 냄(`firstAllOk`는 사실 그대로, 화면은 `rows.length`로 판단). 열 이름 '개선 후 판정' → **'마지막 판정'**.
- **⑤ 크게 보기 포커스**(47ad783): `zoomer` — Tab·Shift+Tab 창 안 순환(키 방식, 대화 창과 같음 — 화면을 다시 그릴 때마다 새로 붙이는 div라 `<dialog>`로 안 바꿈) + 배경(화면의 다른 자식) `inert`. 닫기·Esc·바깥 → 열었던 카드 `.bag-open`으로 포커스(화면이 넘어가며 닫는 `zoom.close()`는 안 건드림). 창 안 버튼으로 다시 그릴 때 `rerender(sel)` = 같은 버튼에 포커스.
- **⑥ 저장 실패 안내**(1feaa77): `ui-chapter save()`가 결과를 돌려줌 → 성공만 '저장했어', 실패 "저장하지 못했어. 지금 이 탭에만 남아 있어."(`.ch-saved.is-fail` 노랑). 고르기 단계는 실패했을 때만 `#ch-save-fail` 한 줄. 입력·다음·마치기는 안 막음.
- **테스트**: 단위 **371**(356 + photos-embedded 3 · grade-compare 4 · ending 8) · 브라우저 새 파일 `bare-browser`(플래그 없음: 1~3 임무 브리핑 → 달리기 화면 카드 → 검수 썸네일 → 크게 보기 → 가리기 화소 → 1 임무 결과·보충 준비 / 연습 실기 미션 안내 / 담은 파일 없음 → Canvas 그림)·`review-browser`(②~⑥, `node tests/review-browser.mjs 3`처럼 하나만). `browser.mjs openGame({ bare: true })`. 돌린 것(한 번에 하나, 모두 통과): bare · review(2·3·4·5·6 따로) · privacy · m4 · chapter · supplement · cardart · flow · playtest · m2. **안 돌린 것**: 나머지 25개(bgm·boot·bridge·city·exam·fakes·fire·glitch·hero·indoor·keys·lanes·lost·m1·m3·play·polish·portraits·readability·run·runner·title·touch·tutorial·zones) — 다음에 `run-all` 한 번.
- ⚠️ PC가 바쁘면 달리기 뒤 검수가 뜨는 데 10초 넘게 걸린다(플래그 유무와 무관) — 새 테스트의 대기는 30~60초로 넉넉히.
- ⚠️ 줄 끝이 CRLF인 파일이 있다(js/ui-inspect·save·judge·conveyor·catch·showdown·run3d·run-scenery·ui-common). 글자 바꾸기로 고칠 때 LF 기준 글이 안 맞는다(Git Bash의 grep·cat -A는 \r을 안 보여 줌).
- 스크린샷: `_shot-bare-run-m1-1280`·`_shot-bare-zoom-masked-m1-1280`·`_shot-bare-inspect-m1-1280`·`_shot-bare-fallback-m1-1280`·`_shot-review-compare-worse-1280`·`_shot-review-zoom-focus-1280`·`_shot-review-save-fail-1280`.
- **미확인**: 실제 더블클릭(헤드 있는 Edge·Chrome — 헤드리스 Edge로만 봄), 다른 브라우저(Firefox·Safari)의 file://, 실제 배포 주소(http — 플래그 넣은 테스트와 같은 '오염 없음' 길이라 코드상 변화 없음), 스크린리더 낭독, 실기기, 4 임무 결판 뒤 동기 카드가 걸린 보충 준비에서의 즉시 저장(코드 길은 같음), 3 임무 뒤 활동 이어하기(정체 공개 대화 — 1·4 임무만 브라우저로 봄), 새 문장(교사 검수).
- **배포 사본(`D:\Works\ethicity-data`)에 아직 안 옮김** — 바뀐 12(README.md, css/style.css, js/app·cardart·grade-compare·save·ui-chapter·ui-grade·ui-inspect·ui-shell.js, tests/browser.mjs·grade-compare.test.mjs) + 새 6(assets/cards/embed-photos.mjs·photos-embedded.js, tests/bare-browser.mjs·ending.test.mjs·photos-embedded.test.mjs·review-browser.mjs). 삭제 없음. **photos-embedded.js가 빠지면 더블클릭 실행은 Canvas 그림으로 뜬다.**
- 참고(안 고침): 범례(`ui-common legend` borderLeft 5px)·구역 표지(`.zone-sign`)에 왼쪽 색 띠가 남아 있다.

## ★지금 상태 (2026-11-11, 새 그림 4장 — 학생 초상 + 1·2 임무 도입·마무리 장면 그림)
> 이 절도 맨 아래에 덧붙였다(지시가 "덧붙이기"). 커밋 e9efc02(그림·도구) · 96db894(코드 연결) · b7b1078(테스트) — **push 안 함**.
- **원본**: 사용자가 말한 `assets/_incoming/`은 배포 사본(`D:\Works\ethicity-data\assets\_incoming\`)에만 있었다 → 원본 워크트리 `data/assets/_incoming/`으로 **복사**해 작업(배포 사본은 안 건드림). `.gitignore`에 `assets/_incoming/`. 학생 2장 = 1024² RGBA **실제 알파**(모서리 알파 0 → 배경 지우기 필요 없었음), 장면 2장 = 1536×1024 RGB.
- **가공 도구** `tools/story-art.mjs`(data 폴더에서 `node tools/story-art.mjs [--compare]`, sharp는 `D:/Works/sih26/node_modules` 것 — `SHARP_MODULE`로 바꿈). 게임 의존성 추가 없음.
  - **학생 초상** `assets/characters/student-portraits.webp` 1024×256(기본·걱정·기본·기본), q90·알파 q100, 56.5KB. 기준 = `courier-portraits.webp` 1칸의 불투명 영역을 **재서**(x 12~243 가운데 128 · y 6~249 높이 244) 학생 원본(x 116~899 가운데 508 · y 100~1023 높이 924)을 비율 0.2641로 — 원본 창 left 23·top 77·한 변 970(아래 23px 투명으로 넓힘) → 결과 칸 x 24~231 가운데 128 · **y 6~249**(기준과 같음). 두 표정은 같은 창. 한 변을 반올림(969)하면 아래 잘림이 한 줄 내려가서(250) 올림. 배경이 투명이 아닌 원본이 오면 도구가 멈춘다(배경 지우기는 안 만듦).
  - **장면** `assets/story/m1-lostfound.webp`(277.8KB) · `m2-sorting.webp`(324.7KB) 1600×900 q85. 자른 범위 = 원본 y **40~904**(m1) · **56~920**(m2) — 가운데(80~944)가 아니라 위로 올림: m1은 학생 머리 위 여유(건너뛰기 버튼)·천장 CCTV 통째·바지 밑단에서 끊김, m2는 왼쪽 직원 모자(y 85) 위 여유. 값은 도구의 `SCENES`.
- **코드**: `ui-story.js` SHEETS `student: ['student', 2]`·SHEET_NAMES `student: '학생'`(이제 도형 초상 인물 없음) · `m1.js` 학생 첫 줄 `face: 'worried'`(결과 화면 "이제 우산 칸에 떠요!"는 그대로 = 기본 칸).
  - **대화 배경 = 배열 단위 기본값**: 임무 `story.introBg`·`outroBg`(m1·m2만) → `app.js withBg(lines, bg)`가 줄마다 `bg`를 붙임(`Object.assign({ bg }, l)` = 줄의 bg 우선, 기본값이 없으면 배열 그대로). 쓰는 곳 = `startMission`(도입)·`runEnding toOutro`(마무리). 3 임무 `reveal.bg`·4 임무 `after.bg`와 같은 방식이라 `dialogue()`의 `setBg`는 그대로(같은 경로면 아무것도 안 함 → 줄 사이 깜빡임 없음). 마무리 앞의 선배 대화(`story.senior`)·의뢰인 줄에는 그림 없음(지시가 intro·outro만).
  - `dialogue()`에 한 줄: 그림 `onerror` → `has-bg`를 내림(전엔 그림은 안 보여도 대화창이 왼쪽으로 붙은 채였다). 그림은 원래 `opacity: 0`이라 깨진 그림 표시는 안 보인다.
  - `css/style.css`: `@media (max-width: 899px) { .story-bg[src$="m2-sorting.webp"] { object-position: 98% 50%; } }` — 수거봇이 그림 오른쪽 끝(73~98%)이라 좁은 화면에서 90%면 머리 오른쪽 19%가 잘렸다. 넓은 화면은 90% 그대로(98%로 하면 1148×977에서 건전지가 잘림).
- **재 본 결과**(story-bg-browser, 그림 안 비율 좌표 → 화면 좌표):
  - 1148×977·1280×800: m1 학생 얼굴·분홍 우산·모니터, m2 건전지·수거봇 머리 모두 화면 안, 대화창·건너뛰기와 겹침 0(도입 전 줄·마무리 전 줄). 1148×977의 m2는 건전지가 왼쪽 끝에서 16px, 수거봇 등 바구니 오른쪽 31px(수거봇의 7%)이 화면 밖 — 이 비율에서는 둘이 한 화면에 다 안 들어간다(그림 폭의 67% vs 화면 66%).
  - **390×844: 그림의 오른쪽 26%만 보인다** → 학생 얼굴(m1)·수거봇(m2)은 온전히 보이고 안 가림, **분홍 우산·모니터·건전지는 화면 밖**(가려진 게 아니라 `object-fit: cover`로 잘림 — 얼굴과 우산이 그림 폭의 50%에 걸쳐 있어 세로 화면에 같이 넣을 수 없다). 수거봇 다리는 대화창 뒤(최대 24%). 고치려면 좁은 화면만 그림을 위쪽 띠로(`contain`) 보여 주는 식의 배치 변경 — 3·4 임무 모습이 같이 바뀌므로 사용자 결정.
- **테스트**: 단위 **376**(371 + `story-art.test` 5: 시트 규격·SHEETS, 학생 표정, introBg·outroBg 파일·1600×900·400KB, 3·4 임무엔 기본 배경 없음, `_incoming` 미참조) · 브라우저(한 번에 하나, 잠금): `story-bg-browser`(새로 — m1·m2 × 3화면: 도입·마무리 내내 그림 요소·on·has-bg 유지(MutationObserver), 핵심 요소 가림 계산, 학생 초상 틀 = 다른 인물과 같은 자리·크기(72·288) / extra: 줄의 bg 우선·3 임무 도입엔 그림 없음·없는 그림 = 그림 없는 배치. `node tests/story-bg-browser.mjs m1|m2|extra`) · `portraits-browser`(학생 칸) · `m3-browser`(첫 실행은 달리기 뒤 검수 15초 시간 초과 = 예전부터의 바쁜 PC 증상, 혼자 다시 → 통과) · `flow-browser` · `m4-browser`(4 임무 결판·해커의 이후 배경 그대로) 통과. 스크린샷 `_shot-story-bg-m1|m2-intro|intro-long|outro-1148|1280|390`·`_shot-story-bg-missing-1280`·`_shot-portraits-student-*`·`_shot-student-compare`(기준 칸과 나란히, 어두운·밝은 바탕).
- 눈으로 본 것: 비교 그림(머리 크기·위 여백·아래 잘림이 courier·grader와 같은 줄, 테두리 띠 없음 — 6배 확대 어두운·초록 바탕), 장면 webp 2장, 스크린샷 m1 도입 1280·1148·390(첫 줄·긴 줄)·마무리 1280, m2 도입 1280·긴 줄 1148·390·마무리 390, 그림 없음 1280, 3 임무 정체 공개 1280.
- **미확인**: 실기기(휴대폰·태블릿 가로), 다른 화면 비율(16:9보다 넓은 화면은 위아래가 잘림 — 안 재 봄), 위에 적지 않은 스크린샷(1·2 임무 마무리 나머지 화면 크기 등)은 프로브 숫자만, 4 임무 배경은 m4-browser 통과로만(스크린샷 안 봄), 움직임 줄이기, 느린 회선에서 첫 줄에 그림이 늦게 뜨는 정도(미리 받기 안 함).
- 참고: 1 임무 마무리 대화(감독관 2줄)에도 같은 그림이라 **문제가 풀린 뒤에도 걱정하는 학생·펼친 우산만 뜬 모니터**가 깔린다(지시대로). 거슬리면 `outroBg`만 지우면 됨.
- **배포 사본(`D:\Works\ethicity-data`)에 아직 안 옮김** — 새 5(assets/characters/student-portraits.webp, assets/story/m1-lostfound.webp·m2-sorting.webp, tests/story-art.test.mjs·story-bg-browser.mjs) + 바뀐 8(.gitignore, assets/characters/README.md, css/style.css, js/app.js·ui-story.js, missions/m1.js·m2.js, tests/portraits-browser.mjs). `tools/story-art.mjs`는 관례대로 배포 사본에 안 올림(이번엔 원본 저장소에는 커밋함 — 다시 돌릴 수 있게). 배포 사본의 `assets/_incoming/`은 그대로 있다(그쪽 .gitignore에도 같은 줄이 들어가야 안 올라감).

## ★지금 상태 (2026-11-12, 플레이테스트 수정 2차 — 배포본 · 온유 · 1280×800 · 연습 ~ 2 임무)
> 이 절도 맨 아래에 덧붙였다. 임무 규칙(카드 수·필요 장수·가방·판정)과 저장 구조(`ethicity.data.save`)는 그대로. **push·배포 안 함**(배포 사본 `D:\Works\ethicity-data`도 안 건드림). 검사 = `tests/playtest2-browser.mjs`(T 타이틀 · P 한 판 · N 좁은 화면, `ONLY=T node tests/playtest2-browser.mjs`).
- 스크린샷(눈으로 본 것): `_shot-playtest2-title-1280·390`, `-practice-briefing-1280`, `-exam-inspect-1280·390`, `-m1-briefing-1280`, `-m1-block-kind-1280`, `-m1-look-1280`, `-m1-zoom-remove-1280`, `-m1-result-1280`, `-m1-outro-1280`, `-m2-stop-1280`, `-m2-result-S2-1280`, `-m2-result-390`, `-m4-outro-1280`. 안 본 것: `-title-1148`, `-m1-conveyor-1280`, `-m1-inspect-thumbs-1280`, `-chapter-request/concept-1280`, `-m1-result-390`(프로브 숫자만).
- **① 빈 대화 화면**: `app.js runEnding` — `obg`(통과 = `story.outroBg`, 끝내 통과 못 함 = `outroFailBg`)를 **마지막 대화의 선배 줄**(`withBg(m.story.senior, obg)`)·마무리 대화·**임무 완료 화면**(`outroOpts.bg`)이 같이 쓴다. `ui-story outro` = `<img class="outro-bg">`(화면 고정, `filter: brightness(.35)`, 못 읽으면 뺌) + `.outro-page`(z 1). 글 대비(가장 밝은 자리 기준 계산): 본문 약 6:1, 작은 글 4.7:1 — 4 임무 비교표만 판을 깔았다.
  - 3 임무 `story.outroBg` = 정체 공개 그림, 4 임무 `story.outroBg` = '해커의 이후' 그림 + 재연결 뒤 의뢰인·동기 줄에도 `after.bg`(전엔 그 줄만 어두웠다). 연습 합격 대화 = `tutorial.story.outroBg`(`assets/story/opening/04-exam-{hero}.webp`, `tutorialPass`가 {hero}를 채움).
  - **안 채운 것**: 3·4 임무 **도입** 대화(쓸 그림이 정체 공개·결판 장면뿐이라 임무 전에 깔면 미리 알려 주게 된다 — 새 그림 필요). `story-art.test`가 "3·4 임무 introBg 없음"을 지킨다.
- **② 장면 카드 갈색 띠**: `cardart.js drawLostFound` — 아래 22% 바닥 띠를 없애고 사진 두 장을 세로 가운데(y = (S − w)/2). 브리핑·결과 같은 함수. 2 임무(`drawSorting`)는 바닥에 분류함이 있는 그림이라 그대로.
- **③ 개인정보**: `Privacy.openCards(mission, bag)`(check의 open과 같은 카드) → `app.js askSupervisor`가 남은 카드에 **붙은 이름표**(`Cards.currentLabel` → '스마트폰')를 `blockMore`의 `{kind}`에 넣는다. 종류를 듣고도 그대로 다시 내면(`App.state.privTold` — **저장 안 함**) 둘째 줄이 `blockLook`, 검수로 돌아가면 `ui-inspect opts.look` → 그 이름표 카드 **전부**에 `.look-here`(노랑 테두리, 2.6초, 움직임 없음 — 어느 카드인지는 말 안 함). 통과하면 privTold 초기화.
  - 크게 보기 **빼기** `#btn-zoom-remove`(`zoomer(…, onRemove)` — 검수·보충 준비 공용, 개인정보 없는 임무에도): 창을 닫고 격자의 빼기와 같은 `removeWithUndo`(되돌리기·즉시 저장), 포커스는 같은 자리 카드.
  - 썸네일: 알림이 뜬 스마트폰은 화면이 밝은 파랑이라 보통 스마트폰(검은 화면)과 다르다 — 재 봄(가운데 40% 평균 밝기 154 vs 37). **밝기 보정은 안 넣음**.
- **④ 챕터 끝**(교사 검수 대기 초안): `m1.js chapterEnd` 선택지 C·피드백 A·B·C, 개념 질문 C(선택지 **id는 그대로** — 'erase'가 이제 "그냥 나눠 준다"). 요약 한 줄 `ui-chapter TEXT.sumHint`(임무마다 `chapterEnd.hint`로 바꿀 수 있음) → `summary()`가 `{ text, hint }`를 돌려주고 `ui-story outro`가 `.outro-hint`로 그린다(답을 고른 경우만). 2~4 임무 점검 결과는 아래 "남긴 것".
- **⑤ 타이틀**: "도시 n/5" 배지(`renderCityBadge`·`.title-city*`·좁은 화면 규칙) 삭제 — `DR.App.cityCount()`·`DR.UI.cityDots`·도시 복구 화면은 그대로. 봇 첫 대사 = `title-scene.js FIRST_LINE[lineFor]`(진행 중 임무 → 기록에서 안 깬 첫 임무 → 저장 없으면 tutorial, 다 깨면 `LINES_DONE`), `state().lineFor`. 봇 자리 = 주인공 **오른쪽 옆**, 말풍선은 그 위: `.title-guide { top: 0; height: calc(100dvh − 7dvh − W×1.05 + 76px) }`(W = 주인공 캔버스 폭) — 전엔 `bottom`을 title-layout 끝에서 재서 임무 카드가 화면보다 길면(1280×800) 아래로 밀렸다. 잰 값(봇·말풍선과 주인공 사이): 1148×977 55·16px, 1280×800 68·15px, 390×844 86·62px.
- **⑥ 배치·문구**: 주 버튼 막대 `.actions-sticky`(첫 시험 검수 '이 자료로 시험하기' · 결과 '다음 장면/계속' — 화면 바탕과 같은 그라디언트를 `fixed`로 칠해 이음매 없음, 위쪽 마스크) + 결과 그림 `max-width: min(30rem, 46vh)`(1280×800에서 문구가 첫 화면에 보이게). 연습 카드 구역 `max-width: 14rem` 삭제 + 카드를 `.exam-grid`에. 분류함 칸 수 `--cv-n`(이름표 수)·`--cv-n-narrow`(4까지). 2 임무 결과 = `ResultLine.leadLine`(잘못 간 물건 둘 이상이면 전부: 불편 = 목록 문장, 위험 = 원래 문구 + "그 밖에 …")·`becauseLine`(오염 원인 줄 뒤 "그래서 …")·`alsoLine`(`contaminated:S#` 물건 "…도") — 틀은 `m2.js cutTemplate.wrongAll·wrongRest·because·also`, **`sceneLine`은 그대로**(틀이 없는 임무는 예전 문구).
- **⑦ 그림 2장**: 받은 파일 이름이 지시서와 달랐다(`_incoming/practice-adoption.png`·`m2-emergency-stop.png` — 지시서는 practice-shelter·emergency-stop). 내용이 맞아 연결하고 **커밋을 따로** 뒀다. `node tools/story-art.mjs --cards-only` → `assets/story/practice-shelter.webp`·`m2-emergency-stop.webp`(512², q85). `tutorial.scenes[0].art.img`(브리핑 `<img>`가 파일을 바로 — 캔버스에 안 그려 더블클릭 file://에서도 됨, 못 읽으면 Canvas), `m2.story.emergencyArt·emergencyAlt`(컨베이어 정지 창, 못 읽으면 Canvas 위험 컷). 되돌리려면 그 두 데이터 줄만 지우면 된다.
- **테스트**: 단위 **380**(376 + chapter 1 · result-line 2 · story-art 1, 고친 기대값 privacy·story-art) · 브라우저 **37개**(새 `playtest2-browser`): 전체를 한 번에 하나씩(잠금 `D:Works.browser-test.lock`) 돌려 첫 실행 32/37 통과. 실패 5개: `chapter`(바꾼 문장의 옛 기대값 → 테스트를 고쳐 통과) · `readability`(혼자 다시 → 통과) · `city`(실시간 타이밍 "line time 677ms vs 400±150")·`m3`(달리기 뒤 검수 15초 시간 초과) — 둘 다 **고치기 전 HEAD를 따로 꺼내(`git archive`) 돌려도 같은 자리에서 실패** = 이번 변경과 무관, 그날 PC가 바빴다(다른 세션이 브라우저 테스트를 번갈아 돌림) · `runner`(진짜 시계로 달리기가 끝나기를 60초 기다리다 시간 초과, 두 번 — 앞 묶음 "wall penalty·dodge·trade·practice with save"는 통과. HEAD 대조는 안 함: 한 번에 8분). 다음에 PC가 한가할 때 `city`·`m3`·`runner`만 다시. `playtest2`는 T·P·N·E 모두 통과(마지막 상태에서 E 다시).
- **미확인**: 실기기(휴대폰·학교 PC), 실제 눈으로 본 임무 완료 화면 글 읽기(스크린샷 1280 한 장 + 대비 계산), 3·4 임무의 새 배경은 코드 길·단위 테스트·기존 m3/m4 브라우저 테스트 통과로만(스크린샷 안 봄), 테두리 밝히기를 학생이 알아채는지, 새 문장 전부(교사 검수).
- **남긴 것 / 사용자 결정 대기**
  - 2~4 임무 챕터 끝 점검(고치지 않음): 2 임무 A "얼굴을 가리고 넘긴다"(피드백이 스스로 "가린 채로는 줄 수 없어" — 1 임무 옛 C와 같은 꼴) · 2 임무 개념 C "한 장쯤은 아무 일도 없다"(게임 규칙은 2장부터 오염이라 한 장은 실제로 아무 일도 없다 — 피드백과 어긋남) · 3 임무 개념 B "옛 사진은 모두 빼야 한다"(질문은 "어떻게 될까?"인데 해야 할 일을 답함) · 2·3·4 임무 '동의 받고 …' 피드백이 "물어볼 수는 있어/그런 방법도 있긴 해"로 시작해 1 임무 옛 A처럼 모호.
  - 오프닝 "{hero} · 고2"(`missions/prologue.js` gate beat `info`, 그리는 곳 `ui-exam.js opening`) — 중등편이면 학년 확인.
  - 종류 안내 없이 계속 그대로 내는 경우(한 장도 안 가림)는 첫 문장만 되풀이된다(지시가 "아직 N장 더" 문장에만).
  - 결과 장면 그림(Canvas 컷)은 장면마다 정해진 그림이라, 2 임무처럼 여러 물건이 잘못 가도 그림은 한 물건만 보여 준다.
  - 범례·구역 표지의 왼쪽 색 띠는 여전히 그대로(전부터).
- **배포 사본에 아직 안 옮김** — 바뀐 28(README.md, css/style.css, js/app·cardart·privacy·result-line·title-scene·ui-chapter·ui-conveyor·ui-exam·ui-inspect·ui-result·ui-shell·ui-story.js, missions/m1·m2·m3·m4·tutorial.js, tests 9개: chapter.test·chapter-browser·m4-browser·playtest-browser·privacy-browser·privacy.test·result-line.test·review-browser·story-art.test) + 새 3(assets/story/practice-shelter.webp·m2-emergency-stop.webp, tests/playtest2-browser.mjs). `tools/story-art.mjs`는 관례대로 배포 사본에 안 올림.

## ★ 2026-11-17 push·배포 — 팀 origin/data 8b6b5ec · 배포 사본 ethicity-data main 9001fd2
- 11-16 탭 번쩍임 수정(style.css `#screen-story` 탭 표시 색 끔, 오프닝 손가락 커서 제거 + touch-browser 검사)을 커밋(8b6b5ec)한 뒤 11-14 5커밋과 함께 push.
- 배포 동기화: `git diff --binary 975a23b 8b6b5ec --relative=data -- data` → 배포 사본에서 `git apply --binary`(경로 치환 없음). 배포 사본 index·css·js·missions·vendor·fonts = 8b6b5ec와 같음(줄끝 무시). **다음 배포 동기화 기준 = 8b6b5ec.**
- 확인: 단위 409/0 · touch-browser PASS · 로컬 http 첫 화면 1280·844×390 오류 0(1280의 /favicon.ico 404만 — favicon 선언 없음, 예전부터). 미확인: 실기기 탭 번쩍임 사라짐.

## ★ 2026-11-24 1 임무 플레이테스트 수정(배포본 1148×977) — 원본 data 커밋 · 배포 사본 커밋, **push 안 함**
> 판정 숫자(bag 30·need 3·counts·fakeLimit·보충 6칸·2번)·코스(`Stream.build`, rareWallGap·keepFakesLate)·hideShapes·needRevealed 전 비공개·[가리기] 모든 카드·세이브 `ethicity.data.save` v:1·컨베이어·챕터 끝 선택지 id·도시 복구 순서·그림 파일은 그대로.
- **장면별 학생 반응**(P0-1·2): `m1.story.sceneClient = { S1|S2|S3: { pass, fail } }` + `sceneKept`. `DR.ResultLine.sceneClient(mission, scene, r, passedBefore)` → 그 장면 화면에만(`ui-result`), 마지막 장면에 다른 장면 이야기 없음. 바로 앞 제출에서 이미 통과한 장면은 대사 없이 "이 물건은 지난번 제출 때 이미 목록에 떴다." m1의 `clientPass·clientFail`은 없앰(2~4 임무는 sceneClient가 없어 예전처럼 마지막 장면에 clientPass/Fail).
  - `App.state.passed` = 바로 앞 제출에서 통과한 장면 id(**저장 선택 필드 `passed`** — 없으면 키 없음, 옛 저장은 `app.js passedOf`가 보충 횟수·firstFails로 짐작). 결과를 다 본 뒤(`DR.UI.result` done)에 이번 통과로 바뀐다 → 'result'에서 이어 하면 같은 대사.
- **개념 질문 = 첫 실패 조합**(P0-3): `firstFails` 항목에 선택 필드 `missing`(빠진 조합 id, 모든 임무 기록). `DR.ResultLine.conceptFor(mission, firstFails)` → `concept.fromFail` 틀(`{what:을}`·`{item:을}`, 보기 c 글도). 첫 실패 없음·틀 없는 임무 = 데이터 그대로. 옛 기록(missing 없음) = 그 장면의 드문 모습 조합. id·정답 그대로.
- **그림 높이**(P1-1): 분실물 장면 Canvas = 가로 그림(높이 = 폭 × `LOST_H` 0.56, 배지는 오른쪽 사진 모서리 도장). `.brief-scene img.is-wide`(정사각형 자르기 안 함) · `.result-art.is-wide` max-width min(30rem, 40vh). 장면 캐시 열쇠에 사진 읽힘 여부(`lostKey`).
- **완료 화면 요약 판**(P1-2): `.outro-bg ~ .outro-page .outro-summary` 배경 rgba(18,12,46,.86) — 그림 가장 밝은 화소 위에서 본문 15.5:1 · 생각해 볼 점 11.6:1(`pt1124-browser`가 잼).
- **개인정보 보류**(P1-3): m1 `privacy.text.blockUnhandled`에 `{n}`(askSupervisor가 모든 첫 줄의 {n}을 남은 장 수로) · `privacy.lookCards: true` → 같은 이유로 두 번째(이후) 보류 = `blockLookCard` + 검수에서 **아직 손보지 않은 그 카드**에 `.look-card`(가리거나 뺄 때까지, 움직임 없음, `opts.look = { ids }`). 셈 = `App.state.privBlock`(저장 안 함). 2~4 임무는 예전 사다리(종류 안내 → 그 종류 전부 2.6초) 그대로.
- **썸네일**(P1-4): `ui-inspect thumbImg` — 사진 카드는 카드 그림(192) 그대로 `.thumb-photo`(image-rendering auto), Canvas 그림만 픽셀 썸네일 `.thumb-pixel`(pixelated). 모든 임무의 사진 카드에 해당. 컨베이어 `.cv-item img` auto 명시.
- **문구·작은 것**(P2): 완료 요약 "다시 골라 맞힘"(모든 임무, `ui-chapter TEXT.sumRightAgain`) · 정답 "거절한다"(이유는 피드백) · 승인 전 요약(`mission.supervisorRecap` — m1만, `ui-inspect recapBox`, 필요 수는 첫 결과 뒤) + [브리핑 사진 다시 보기](`DR.UI.briefScenes` 모달) · 문장 틀 "___을(를)"(모든 임무 — 2~4 임무도 사용자 결정으로 같은 날 맞춤) · 도움말 `mission.help.judge·privacy`(m1) · 보충 준비 `#prep-why`(모든 임무) · 타이틀 날아오는 카드 = 주인공 허리 높이(72%)로 거의 수평, ≤650px 카드 44px.
- 테스트: 단위 **462**(+ `m1-story.test` 13 — 사용자 재현 = 기본 시드 코스 앞 30장) · 브라우저 새 `pt1124-browser`(S 재현 순서 · P 보류 사다리 · T 타이틀 카드 비행 내내 머리와 안 겹침, `ONLY=S|P|T`). 바뀐 기대값: lost·chapter·playtest2(보류 사다리·장면 그림 비율)·portraits·privacy·m2(firstFails.missing)·chapter.test·story-art.test.
- 참고: 기본 시드 1101 코스에서 희귀 카드 = 접힌 우산 13~26% · 열린 지갑 48~66% · 뒷면 스마트폰 81~95%, 카드를 다 잡으면 가방은 74.1% 지점에서 참(뒷면 스마트폰 0장). 코스 순서 변경은 사용자 결정 대기.

## ★ 2026-11-26 결승 축하 별 — 솟는 "도착" 표지판 뺌 (미커밋 · 배포 사본 안 옮김)
- 사용자: "finish가 하나 더 나와서 이상함, 원한 건 캐릭터 위에 별이 팡팡팡". 게이트 "도착" 뒤에 솟던 두 번째 "도착" 표지판(2026-11-12)을 없애고 주인공 머리 위 별 세 번(`config.finish.stars`, `run3d beginStars/updateStars`, 테스트 훅 `DR.Run.stars()`). `js/finish-banner.js`·그 테스트 2개 삭제, index.html script 줄 삭제. 끝맺음 시간·게이트 흐려짐·페이드 글 "도착 · 가방 n/m"은 그대로.
- 검사: 단위 454(표지판 8건 빠짐) · `finish-stars-browser` 통과(1280·390 세 번 터짐·HP 0 없음·움직임 줄이기 별 셋). 스크린샷 1280 한 장만 눈으로 봄. 미확인: 실제 속도감·효과음 세 번이 과한지, 4 임무(4레인) 화면, 실기기, 나머지 브라우저 테스트.
- 불꽃 그림 시안(fal.ai nano-banana 4장, 게임 미반영): `D:\Works\_workspace\fire-drafts\fire-drafts.png` — A 만화풍·B 글리치·C 플라스마·D 로우폴리. 사용자 선택 대기.
- **불꽃 그림 = 데이터 글리치 불**(사용자가 시안 B 선택): `tools/fire-art.mjs`(원본 `art-source/fire-glitch.png` → 검정 배경 지움 → 256×384 webp → `assets/fx/fire-glitch.js`의 `DR.fireArt.src` data URL, index.html에서 run3d.js 앞). `run3d fireTexture()` = 한 판에 텍스처 하나를 모든 불꽃이 같이 씀(NearestFilter), 그림을 못 읽으면 예전 Canvas 불꽃. 0.5초마다 0.1초 옆으로 살짝 밀림(움직임 줄이기면 없음). 크기·판정·경고 줄무늬 그대로. 테스트 훅 `DR.Run.fireArt()`, 브라우저 `fire-art-browser`(1280·390·플래그 없는 file://) + 기존 `fire-browser` 통과. 스크린샷은 멀리 있는 불꽃 한 장만 봄 — 가까이 왔을 때 모습·분홍 노이즈 벽과 헷갈리는지는 미확인.
- **타이틀 = 임무 고르기 없음**(사용자: "테스트용으로 단원별로 푼 것, 이제 튜토리얼부터"): `ui-shell renderMissionPick`이 `?pick=1`(또는 테스트의 `window.__DR_PICK`)일 때만 카드를 그린다 → 학생은 [시작하기] → 연습 → 첫 번째 임무 … 순서. 이어하기·"N 번째 임무부터 이어하기"·처음부터는 그대로, `?start=m2` 디버그 진입도 그대로. `tests/browser.mjs openGame`은 기본으로 `__DR_PICK`을 켠다(기존 테스트 그대로) — 학생 화면은 `noPick: true`(`title-linear-browser`). 튜토리얼을 끝낸 적 있으면 [시작하기]가 여전히 "튜토리얼부터 / 튜토리얼 건너뛰기"를 묻는다(안 바꿈).
- 이날 돌린 것: 단위 454 · 브라우저 finish-stars·fire-art·fire·title·title-linear. 나머지 브라우저 테스트는 안 돌림.

## ★ 2026-12-02 외부 검토 반영(1 임무 실제 플레이 + 2~4 임무·엔딩 소스) — 원본 data 커밋 · 배포 사본 커밋, **push 안 함**
- **사용자 결정**: 챕터 끝 정답 = 2 임무만 조건부 제공(위 2026-11-08 절의 결정 줄을 고침). 저장 키·형식(`ethicity.data.*`, 배포 사본 `completion-certificate.data.v1`)은 그대로.
- 단정 표현 완화(m1 개념 a·b 피드백, 선배 "AI는 네가 준 자료에 크게 좌우돼.", 연습 빈 가방 줄) · m1 동기 "이상한 건 AI를 헷갈리게만 해." · m4 x_ai_raw `line`(AI 세 번 겹침 풀기). 시작 화면 "AI는 사람이 모아 준 자료만큼만 세상을 안다."와 x_ai_raw `cut`은 그대로(사용자: 목록 밖).
- **부분 정답** `choice.partial` → `ui-chapter` `.ch-feedback.is-partial`(노란 테두리 `--yellow`). m1·m3·m4 동의, m2 얼굴만 가리기·거절. m1 동의 피드백 = 3·4 임무 톤.
- **m2 챕터 끝 새 요청**(옆 동네 선별장, 같은 분류 목적): `mask`(부분) · `cond`(새 id, best) · `refuse`(부분, 글 "거절한다"만) + `chapterEnd.hint`. 옛 `consent` 없어짐 → `ui-chapter chapter()`가 **지금 선택지에 없는 id를 답 없음으로** 바꿔 시작(이어하기면 1단계부터, 새로 고르면 first도 새 값). `chapter-browser` D가 옛 저장(consent + ending step 2)으로 확인.
- m3 행인 카드 `why` → `DR.Privacy.maskedWhy` → 가린 직후 크게 보기 `#zoom-mask-note`. 시작 화면 `#title-session`(차시 안내). 크게 보기 닫기·가리기·빼기 `min-height: 44px`(`@media (max-width: 650px), (pointer: coarse)`만). 자격 시험 그림 설명 `tutorial.photoAlt`(16장) + `ui-exam photoAlt`(`DR.CardArt.photoId`로 실제 그린 사진, 못 읽었으면 "개 그림"), 칸 그림 alt ''(버튼 이름이 읽음). 점검표 "(가방 n장 + 시험관 연습 카드 1장)". 보충 준비 "뺄 카드 고르기".
- 검사: 단위 456/0 · 브라우저(한 번에 하나, 잠금) chapter·exam·fakes·playtest2·privacy·title·title-linear·pt1124·pt1118·review·playtest 통과 · 처음부터 끝까지 플레이 프로브(타이틀 → 자격 시험 → 1~4 임무 → 엔딩, 1280·390 각 34/34, 세션 임시 폴더) · 4 임무 'AI' 결과 줄 390 화면 확인.
- 미확인: 실제 스크린리더 낭독, 실기기 터치, 나머지 브라우저 테스트(bgm·m1~m4·supplement 등 — 이번 변경 밖), 새 문장(교사 검수 — README 목록).
