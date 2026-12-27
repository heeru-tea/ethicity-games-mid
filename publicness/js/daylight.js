/*
 * 마을의 하루 빛(2026-12-27) — 시각(시, 소수) → 해의 방향·색·세기, 하늘색, 밤 정도. 순수 함수(화면 js/world.js가 쓴다).
 * 계획 화면은 늘 같은 낮 빛(PLAN) — 노선과 정류장을 고르는 화면은 읽기 쉬움이 먼저다. 운행 화면만 05:00~23:00에 따라 바뀐다.
 */
(function (root) {
  'use strict';
  // h, 햇빛 색·세기, 하늘빛(위·아래)·세기, 하늘 위·아래(동행 화면), 밤 정도
  var KEYS = [
    [5.0, 0x8C9BD0, 0.20, 0x8E9CCB, 0x4E5570, 0.62, 0x27346B, 0xC98F8E, 0.72],
    [6.2, 0xFFB88A, 0.52, 0xC9C6DC, 0x857A78, 0.74, 0x5E7FB8, 0xF6C39A, 0.28],
    [7.6, 0xFFE3BF, 0.60, 0xF2F1EC, 0xA89F92, 0.82, 0x74AEDC, 0xE6EDEA, 0.00],
    [12.0, 0xFFFFFF, 0.58, 0xFFFFFF, 0xB3AA9E, 0.86, 0x5DA6DF, 0xDCEFF6, 0.00],
    [16.0, 0xFFF0D2, 0.60, 0xFFFBF2, 0xB0A492, 0.83, 0x67A6D6, 0xEEEBDD, 0.00],
    [18.2, 0xFFB25E, 0.70, 0xF5D7BE, 0x9A8072, 0.68, 0x5470AE, 0xFFB777, 0.18],
    [19.4, 0xE5785E, 0.40, 0xA98FB4, 0x5F566E, 0.60, 0x343F7C, 0xE7896F, 0.62],
    [20.6, 0x8FA6E8, 0.24, 0x6F7FBE, 0x3A4163, 0.56, 0x141C45, 0x4A4F86, 0.94],
    [23.0, 0x86A0EA, 0.22, 0x5E70B4, 0x2F3658, 0.52, 0x0C1233, 0x2C3566, 1.00]
  ];
  function mixHex(a, b, k) {
    var o = 0; [16, 8, 0].forEach(function (s) { var x = a >> s & 255, y = b >> s & 255; o |= Math.round(x + (y - x) * k) << s; });
    return o;
  }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function at(h) {
    h = Math.max(KEYS[0][0], Math.min(KEYS[KEYS.length - 1][0], h));
    var i = 1; while (i < KEYS.length - 1 && KEYS[i][0] < h) i++;
    var a = KEYS[i - 1], b = KEYS[i], k = (h - a[0]) / (b[0] - a[0]);
    // 해는 동(+x)에서 떠 남쪽(카메라 쪽 +z)을 지나 서(−x)로 진다. 밤에는 달이 왼쪽 위에서
    var s = Math.max(0, Math.min(1, (h - 5) / 14)), ang = Math.PI * s, up = Math.max(0.3, Math.sin(ang));
    var night = lerp(a[8], b[8], k), dir = h > 19.4 ? [-46, 78, 40] : [Math.cos(ang) * 90, 18 + up * 72, 46];
    return { hour: h, sunDir: dir, sun: mixHex(a[1], b[1], k), sunI: lerp(a[2], b[2], k), sky: mixHex(a[3], b[3], k), ground: mixHex(a[4], b[4], k), hemiI: lerp(a[5], b[5], k),
      top: mixHex(a[6], b[6], k), horizon: mixHex(a[7], b[7], k), night: night };
  }
  // 계획 화면·결과 화면: 예전부터 쓰던 낮 빛 그대로
  var PLAN = { hour: null, sunDir: [-40, 80, 50], sun: 0xffffff, sunI: 0.55, sky: 0xffffff, ground: 0xb3aa9e, hemiI: 0.85, top: 0x5DA6DF, horizon: 0xDCEFF6, night: 0 };
  // 엔진 시간 t(0~window) → 시(소수)
  function hour(config, t) { var d = config.day || { start: 300, end: 1380 }; return (d.start + (d.end - d.start) * Math.max(0, Math.min(1, t / config.bus.window))) / 60; }
  var api = { at: at, PLAN: PLAN, hour: hour, mixHex: mixHex };
  root.PB = root.PB || {}; root.PB.Daylight = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
