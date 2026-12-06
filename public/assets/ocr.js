/**
 * 스크린샷 → 글자 (브라우저 안에서만 실행)
 *
 * - 사진은 서버로 보내지 않는다. 사용자의 폰/PC 안에서 Tesseract.js(WebAssembly)가 글자를 읽는다.
 * - 엔진/언어 데이터는 우리 사이트(/vendor/tesseract)에서 받는다. 선택한 언어만 내려받고, 이후에는 캐시를 사용한다.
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

const LANGUAGES = {ko: ['kor', 'eng'], en: ['eng'], ja: ['jpn', 'eng']};
let active = null;

function stopWorker(entry) {
  if (active === entry) active = null;
  return entry.promise.then(worker => worker.terminate()).catch(() => {});
}

function getWorker(locale, logger) {
  const language = Object.hasOwn(LANGUAGES, locale) ? locale : 'en';
  if (active?.language === language) {
    active.logger = logger;
    return active;
  }
  if (active) void stopWorker(active);
  const entry = { language, logger };
  active = entry;
  entry.promise = Tesseract.createWorker(LANGUAGES[language], 1, {
    workerPath: `${VENDOR}/worker.min.js`,
    corePath: `${VENDOR}/core`,
    langPath: `${VENDOR}/lang`,
    workerBlobURL: false,
    logger: message => entry.logger(message),
  }).catch(error => {
    if (active === entry) active = null;
    throw error;
  });
  return entry;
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
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  try {
    if (!ctx) throw new Error('Could not create image canvas');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }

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
 * Keep successful pages even when one selected image is unreadable.
 * Progress only reflects recognized pages, not model-download percentages.
 */
export async function readScreenshots(files, onProgress, locale, signal) {
  if (signal?.aborted) throw signal.reason;
  const total = files.length;
  let completed = 0;
  const report = (progress = 0) => {
    if (!signal?.aborted) onProgress({progress: total ? (completed + progress) / total : 0});
  };
  const entry = getWorker(locale, msg => {
    if (msg.status === 'recognizing text') report(Math.min(1, Math.max(0, msg.progress || 0)));
  });
  let abort;
  const canceled = new Promise((_, reject) => {
    abort = () => {
      void stopWorker(entry);
      reject(signal.reason);
    };
    signal?.addEventListener('abort', abort, {once:true});
  });
  const raced = promise => Promise.race([promise, canceled]);
  const pages = [];
  let failed = 0;
  try {
    const worker = await raced(entry.promise);
    for (const file of files) {
      if (signal?.aborted) throw signal.reason;
      let canvas;
      try {
        // Release a decoded canvas even when decoding finishes after Cancel won the race.
        canvas = await raced(prepareImage(file).then(image => {
          if (signal?.aborted) {
            image.width = image.height = 1;
            throw signal.reason;
          }
          return image;
        }));
        const { data } = await raced(worker.recognize(canvas));
        if (data.text?.trim()) pages.push(data.text);
        else failed++;
      } catch (error) {
        if (signal?.aborted) throw error;
        failed++;
      } finally {
        if (canvas) canvas.width = canvas.height = 1;
        completed++;
        report();
      }
    }
    return { ...parseOcrPages(pages), failed };
  } finally {
    signal?.removeEventListener('abort', abort);
    entry.logger = () => {};
  }
}
