// 날아오는 불꽃 그림(2026-11-26, fal.ai nano-banana 시안 B '데이터 글리치 불') → 게임용 data 파일.
// data 폴더에서: node tools/fire-art.mjs [원본.png]   (기본 art-source/fire-glitch.png — 검정 배경 정사각형)
// 검정 배경을 밝기로 지우고(색은 알파로 나눠 되살림) 불꽃만 잘라 256×384(스프라이트 1.8×2.7m와 같은 2:3)에 아래 가운데로 맞춘 뒤
// webp(알파) → assets/fx/fire-glitch.js 의 DR.fireArt.src(data URL). data URL이라 더블클릭(file://)에서도 3D 텍스처로 쓸 수 있다(선례: assets/models/hero-*.js).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || 'D:/Works/sih26/node_modules/sharp');

const src = process.argv[2] || 'art-source/fire-glitch.png', W = 256, H = 384, PAD = 6;
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(info.width * info.height * 4);
let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
for (let i = 0, p = 0; i < data.length; i += 3, p += 4) {
  const m = Math.max(data[i], data[i + 1], data[i + 2]);
  const a = Math.max(0, Math.min(1, (m - 14) / 50));            // 밝기 14 아래 = 배경, 64 위 = 불투명
  const k = a > 0 ? Math.min(255 / Math.max(m, 1), 1 / a) : 0;  // 검정이 섞여 어두워진 가장자리 색을 되살린다
  out[p] = Math.min(255, data[i] * k); out[p + 1] = Math.min(255, data[i + 1] * k); out[p + 2] = Math.min(255, data[i + 2] * k); out[p + 3] = Math.round(a * 255);
  if (a > 0.25) { const x = (i / 3) % info.width, y = Math.floor(i / 3 / info.width); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
}
if (x1 < 0) throw new Error('불꽃을 찾지 못했다(배경이 검정이 아닌가?)');
const cut = await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
  .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
  .resize(W - PAD * 2, H - PAD * 2, { fit: 'inside', kernel: 'nearest' }).png().toBuffer();
const webp = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: cut, gravity: 'south' }]).extend({ top: 0, bottom: 0 }).webp({ quality: 92, alphaQuality: 100 }).toBuffer();
fs.mkdirSync('assets/fx', { recursive: true });
fs.writeFileSync('assets/fx/fire-glitch.webp', webp);
fs.writeFileSync('assets/fx/fire-glitch.js',
  '/* 자동 생성 — data/tools/fire-art.mjs (fal.ai nano-banana 시안 B 데이터 글리치 불 → 검정 배경 지움 → 256×384 webp). 직접 고치지 말 것 */\n' +
  'window.DR = window.DR || {}; DR.fireArt = { w: ' + W + ', h: ' + H + ', src: "data:image/webp;base64,' + webp.toString('base64') + '" };\n');
console.log('ok', path.resolve('assets/fx/fire-glitch.js'), webp.length, 'bytes, 원본 불꽃 영역', x1 - x0 + 1, '×', y1 - y0 + 1);
