import { parseOcrPages } from '/assets/ocr-text.js';

const LANGUAGES = { ko: ['kor', 'eng'], en: ['eng'], ja: ['jpn', 'eng'] };
const SCRIPT = { ko: /[가-힣]/g, ja: /[\p{Script=Hiragana}\p{Script=Katakana}]/gu };
const TILE_HEIGHT = 2200;
const OVERLAP = 150;
const MAX_TILES = 12;
let runtime;
let active;
let idleTimer;

function getRuntime() {
  runtime ??= fetch('/vendor/tesseract/version.json', { cache: 'no-cache' }).then(async response => {
    if (!response.ok) throw new Error('OCR assets unavailable');
    const { version } = await response.json();
    if (!/^[a-f0-9]{12}$/.test(version)) throw new Error('Invalid OCR asset version');
    const path = new URL('/vendor/tesseract/' + version, location.origin).href;
    return { path, engine: (await import(path + '/tesseract.esm.min.js')).default };
  }).catch(error => { runtime = undefined; throw error; });
  return runtime;
}

function stopWorker(entry) {
  if (!entry) return;
  if (active === entry) {
    active = undefined;
    clearTimeout(idleTimer);
  }
  void entry.promise.then(worker => worker.terminate()).catch(() => {});
}

async function decode(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return { image: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
    } catch { /* Safari can decode some formats only as HTML images. */ }
  }
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
    return { image, width: image.naturalWidth, height: image.naturalHeight, release: () => URL.revokeObjectURL(url) };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function tileCanvas(decoded, width, from, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas unavailable');
  const ratio = decoded.width / width;
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(decoded.image, 0, from * ratio, decoded.width, height * ratio, 0, 0, width, height);
  const image = ctx.getImageData(0, 0, width, height);
  const pixels = image.data;
  let dark = 0, light = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const gray = (pixels[i] * 77 + pixels[i+1] * 150 + pixels[i+2] * 29) >> 8;
    pixels[i] = pixels[i+1] = pixels[i+2] = gray;
    if (gray < 105) dark++;
    else if (gray > 150) light++;
  }
  if (dark > light) {
    for (let i = 0; i < pixels.length; i += 4) pixels[i] = pixels[i+1] = pixels[i+2] = 255 - pixels[i];
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function resultQuality(data) {
  const parsed = parseOcrPages([data.text ?? '']);
  const length = (parsed.bio + parsed.tweets).match(/\p{L}/gu)?.length ?? 0;
  const confidence = Number(data.confidence) || 0;
  const score = confidence + Math.min(length, 100) * 0.18 + (parsed.review ? 0 : 12);
  return { text: data.text ?? '', confidence, length, score };
}

function scriptHint(text) {
  const korean = (text.match(SCRIPT.ko) ?? []).length;
  const japanese = (text.match(SCRIPT.ja) ?? []).length;
  if (korean >= 3 && korean >= japanese) return 'ko';
  if (japanese >= 3) return 'ja';
  return '';
}

function clearlyReadable(result, language) {
  if (result.confidence < 84 || result.length < 28) return false;
  const detected = scriptHint(result.text);
  if (detected) return detected === language;
  const oddLatin = result.text.match(/(?:^|\s)[A-Za-z](?=\s|$)/g)?.length ?? 0;
  return oddLatin <= Math.max(4, result.length / 12);
}

export async function readScreenshots(files, onProgress, locale, signal, { strategy = 'adaptive', language } = {}) {
  signal?.throwIfAborted();
  clearTimeout(idleTimer);
  const used = new Set();
  const pages = [];
  let failed = 0;
  let lowQuality = false;
  let entry;
  let rejectCanceled;
  const canceled = new Promise((_, reject) => { rejectCanceled = reject; });
  const abort = () => {
    stopWorker(entry);
    rejectCanceled(signal.reason);
  };
  signal?.addEventListener('abort', abort, { once: true });
  const raced = promise => Promise.race([promise, canceled]);
  const report = (stage, position, progress) => {
    if (!signal?.aborted) onProgress({ stage, current: position + 1, total: files.length, progress });
  };

  async function recognize(canvas, name, position) {
    signal?.throwIfAborted();
    const langs = LANGUAGES[name];
    used.add(name);
    const { path, engine } = await raced(getRuntime());
    signal?.throwIfAborted();
    if (!active) {
      const workerEntry = { name, logger: () => {} };
      workerEntry.promise = engine.createWorker(langs, 1, {
        workerPath: path + '/worker.min.js', corePath: path + '/core',
        langPath: path + '/lang', cachePath: path, workerBlobURL: false,
        logger: msg => workerEntry.logger(msg),
      }).catch(error => {
        if (active === workerEntry) active = undefined;
        throw error;
      });
      active = workerEntry;
    }
    entry = active;
    entry.logger = msg => {
      if (msg.status === 'recognizing text') report('reading', position, msg.progress);
      else if (msg.status?.startsWith('loading')) report('loading', position);
    };
    const worker = await raced(entry.promise);
    if (entry.name !== name) {
      if (typeof worker.reinitialize === 'function') await raced(worker.reinitialize(langs, 1));
      else {
        stopWorker(entry);
        return recognize(canvas, name, position);
      }
      entry.name = name;
    }
    const { data } = await raced(worker.recognize(canvas));
    return resultQuality(data);
  }

  try {
    for (let i = 0; i < files.length; i++) {
      signal?.throwIfAborted();
      report('preparing', i);
      let decoded;
      try {
        decoded = await raced(decode(files[i]).then(image => {
          if (signal?.aborted) { image.release(); throw signal.reason; }
          return image;
        }));
        if (!decoded.width || !decoded.height) throw new Error('Empty image');
        const width = Math.min(1440, Math.max(950, decoded.width));
        const height = Math.round(decoded.height * width / decoded.width);
        const primary = language || (strategy === 'script' ? 'en' : Object.hasOwn(LANGUAGES, locale) ? locale : 'en');
        let preferred = primary;
        let collected = false;
        for (let top = 0, tile = 0; top < height; top += TILE_HEIGHT - OVERLAP, tile++) {
          if (tile === MAX_TILES) { lowQuality = true; break; }
          const size = Math.min(TILE_HEIGHT, height - top);
          const canvas = tileCanvas(decoded, width, top, size);
          try {
            report('language', i);
            let best = await recognize(canvas, preferred, i);
            if (!language && strategy !== 'legacy' && !clearlyReadable(best, preferred)) {
              const detected = scriptHint(best.text);
              const order = [...new Set([detected, locale, 'ko', 'ja', 'en'])].filter(name => name && name !== preferred && LANGUAGES[name]);
              for (const alternative of order) {
                report('language', i);
                const candidate = await recognize(canvas, alternative, i);
                if (candidate.score > best.score) best = candidate;
                if (candidate === best && clearlyReadable(candidate, alternative)) { preferred = alternative; break; }
              }
            }
            if (best.text.trim()) { pages.push(best.text); collected = true; }
            if (best.confidence < 76 || best.length < 16) lowQuality = true;
          } finally {
            canvas.width = canvas.height = 1;
          }
          if (top + size >= height) break;
        }
        if (!collected) failed++;
      } catch (error) {
        if (signal?.aborted) throw error;
        failed++;
        stopWorker(entry);
      } finally {
        decoded?.release();
      }
    }
    const parsed = parseOcrPages(pages);
    const letters = (parsed.bio + parsed.tweets).match(/\p{L}/gu)?.length ?? 0;
    return { ...parsed, failed, lowQuality, review: parsed.review || lowQuality || failed > 0 || letters < 28, models: [...used] };
  } finally {
    signal?.removeEventListener('abort', abort);
    if (entry && entry === active) {
      entry.logger = () => {};
      idleTimer = setTimeout(() => stopWorker(entry), 90_000);
    }
  }
}
