/**
 * 스크린샷 → 글자 (브라우저 안에서만 실행)
 *
 * - 사진은 서버로 보내지 않는다. 사용자의 폰/PC 안에서 Tesseract.js(WebAssembly)가 글자를 읽는다.
 * - 엔진/언어 데이터는 우리 사이트(/vendor/tesseract)에서 받는다. 처음 한 번 약 8MB, 이후 브라우저 캐시.
 * - 이 파일은 사용자가 "스크린샷 올리기"를 눌렀을 때만 불러온다 (첫 화면 로딩에 영향 없음).
 */
import Tesseract from '/vendor/tesseract/tesseract.esm.min.js';
import { parseOcrPages } from '/assets/ocr-text.js';

const VENDOR = new URL('/vendor/tesseract', location.origin).href;

/** 인식 속도와 정확도의 균형점. 이보다 크면 줄이고, 작으면 키운다. */
const MAX_WIDTH = 1600;
const MIN_WIDTH = 1000;
/** 스크롤 캡처처럼 아주 긴 이미지는 픽셀 수 상한으로 줄인다 (폰 메모리 보호) */
const MAX_PIXELS = 12_000_000;

let workerPromise = null;
/** Tesseract 진행 상황을 지금 화면 콜백으로 넘기기 위한 변수 */
let reportProgress = () => {};

const STATUS_LABELS = {
  'loading tesseract core': '글자 인식 엔진 불러오는 중 (처음 한 번만)',
  'initializing tesseract': '엔진 준비 중',
  'loading language traineddata': '한국어 데이터 불러오는 중 (처음 한 번만)',
  'initializing api': '엔진 준비 중',
  'recognizing text': '글자 읽는 중',
};

function getWorker() {
  if (!workerPromise) {
    workerPromise = Tesseract.createWorker(['kor', 'eng'], 1 /* LSTM 엔진 */, {
      workerPath: `${VENDOR}/worker.min.js`,
      corePath: `${VENDOR}/core`,
      langPath: `${VENDOR}/lang`,
      workerBlobURL: false,
      logger: (m) => reportProgress(m),
    }).catch((err) => {
      workerPromise = null; // 다음 시도 때 다시 만들 수 있게
      throw err;
    });
  }
  return workerPromise;
}

/**
 * 인식이 잘 되게 이미지를 다듬는다.
 *  - 너무 크면 줄이고(속도), 너무 작으면 키운다(정확도)
 *  - 흑백으로 바꾸고, 다크 모드(어두운 배경)면 색을 반전해 '흰 바탕 검은 글씨'로 만든다
 * 실험 결과(라이트/다크 캡처): 이 처리만으로 핵심 단어 인식률이 18~20/22 → 19~21/22.
 */
async function prepareImage(file) {
  const bitmap = await createImageBitmap(file);
  let scale = 1;
  if (bitmap.width > MAX_WIDTH) scale = MAX_WIDTH / bitmap.width;
  else if (bitmap.width < MIN_WIDTH) scale = MIN_WIDTH / bitmap.width;
  const pixels = bitmap.width * bitmap.height * scale * scale;
  if (pixels > MAX_PIXELS) scale *= Math.sqrt(MAX_PIXELS / pixels);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = image.data;
  let sum = 0;
  for (let i = 0; i < px.length; i += 4) {
    const gray = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    px[i] = px[i + 1] = px[i + 2] = gray;
    sum += gray;
  }
  if (sum / (px.length / 4) < 128) {
    for (let i = 0; i < px.length; i += 4) px[i] = px[i + 1] = px[i + 2] = 255 - px[i];
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/**
 * 스크린샷 여러 장 → { handle, bio, tweets, rawLength }
 * @param {File[]} files
 * @param {(p: {label: string, progress: number}) => void} onProgress  progress: 0~1 (전체 기준)
 */
export async function readScreenshots(files, onProgress) {
  const total = files.length;
  let index = 0;

  reportProgress = (m) => {
    const label = STATUS_LABELS[m.status] || '준비 중';
    if (m.status === 'recognizing text') {
      onProgress({ label: `${label} (${index + 1}/${total}장)`, progress: (index + (m.progress || 0)) / total });
    } else {
      onProgress({ label, progress: 0 });
    }
  };

  onProgress({ label: '준비 중', progress: 0 });
  const worker = await getWorker();

  const pages = [];
  for (index = 0; index < total; index++) {
    const canvas = await prepareImage(files[index]);
    const { data } = await worker.recognize(canvas);
    pages.push(data.text || '');
  }
  onProgress({ label: '정리 중', progress: 1 });

  const parsed = parseOcrPages(pages);
  return { ...parsed, rawLength: pages.join('').length };
}
