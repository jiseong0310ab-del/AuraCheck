/**
 * 스크린샷 글자 인식(OCR)에 필요한 Tesseract.js 파일을 public/vendor/tesseract 로 복사한다.
 *
 * - CDN 대신 우리 사이트에서 직접 서빙 → 외부 서비스가 죽어도 동작, 추가 비용 0 (Pages 정적 파일)
 * - 용량이 커서(브라우저는 엔진 1종과 선택한 언어 데이터만 받음) git 에는 올리지 않고,
 *   dev/build/deploy 직전에 자동으로 복사된다.
 *   (package.json 의 predev / build / predeploy 스크립트 참고)
 *
 * 복사되는 것
 *   tesseract.esm.min.js, worker.min.js        엔진 로더 / 웹워커
 *   core/tesseract-core-*-lstm.wasm.js         엔진 본체 (브라우저 성능에 맞는 1개만 내려받아짐)
 *   lang/{kor,eng,jpn}.traineddata.gz          한국어·영어·일본어 인식 데이터 (경량 best_int 버전)
 */
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const OUT = 'public/vendor/tesseract';

const pkgDir = (name) => dirname(require.resolve(`${name}/package.json`));

const files = [
  [join(pkgDir('tesseract.js'), 'dist/tesseract.esm.min.js'), 'tesseract.esm.min.js'],
  [join(pkgDir('tesseract.js'), 'dist/worker.min.js'), 'worker.min.js'],
  // LSTM 전용 엔진 3종: 브라우저가 지원하는 SIMD 수준에 따라 하나만 골라 받는다.
  [join(pkgDir('tesseract.js-core'), 'tesseract-core-lstm.wasm.js'), 'core/tesseract-core-lstm.wasm.js'],
  [join(pkgDir('tesseract.js-core'), 'tesseract-core-simd-lstm.wasm.js'), 'core/tesseract-core-simd-lstm.wasm.js'],
  [join(pkgDir('tesseract.js-core'), 'tesseract-core-relaxedsimd-lstm.wasm.js'), 'core/tesseract-core-relaxedsimd-lstm.wasm.js'],
  [join(pkgDir('@tesseract.js-data/kor'), '4.0.0_best_int/kor.traineddata.gz'), 'lang/kor.traineddata.gz'],
  [join(pkgDir('@tesseract.js-data/eng'), '4.0.0_best_int/eng.traineddata.gz'), 'lang/eng.traineddata.gz'],
  [join(pkgDir('@tesseract.js-data/jpn'), '4.0.0_best_int/jpn.traineddata.gz'), 'lang/jpn.traineddata.gz'],
];

const packageNames = ['tesseract.js', 'tesseract.js-core', '@tesseract.js-data/kor', '@tesseract.js-data/eng', '@tesseract.js-data/jpn'];
const fingerprint = createHash('sha256').update(packageNames.map(name => require(name + '/package.json').version).join('|')).digest('hex').slice(0, 12);
await rm(OUT, { recursive: true, force: true });
for (const [from, to] of files) {
  const dest = join(OUT, fingerprint, to);
  await mkdir(dirname(dest), { recursive: true });
  await copyFile(from, dest);
}
await writeFile(join(OUT, 'version.json'), JSON.stringify({ version: fingerprint }));
console.log(`✔ Tesseract.js 파일 ${files.length}개 → ${OUT}`);
