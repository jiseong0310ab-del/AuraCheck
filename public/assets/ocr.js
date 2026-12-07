import { classifyLine, parseOcrPages, tweetKey } from '/assets/ocr-text.js';

const LANGUAGES = { ko: 'kor', en: 'eng', ja: 'jpn', 'zh-CN': 'chi_sim', 'zh-TW': 'chi_tra' };
const HAN = /\p{Script=Han}/gu;
const CHINESE_CUES = {
  'zh-CN': /[这说发请见过对书让后边还动给们么进从没图关读难觉时点长赞楼转简实网戏欢终谜体难评开区页语历览独]/g,
  'zh-TW': /[這說發請見過對書讓邊還動給們麼進從沒圖關讀難覺點讚樓轉簡實網戲歡終謎體評開區頁語歷覽獨]/g,
};
const modelIds = name => [...new Set([...name.split('+').map(locale => LANGUAGES[locale] ?? 'eng'), 'eng'])];
const SCRIPT = { ko: /[가-힣]/g, ja: /[\p{Script=Hiragana}\p{Script=Katakana}]/gu };
const TILE_HEIGHT = 2200;
const OVERLAP = 150;
const LOST_HANDLE = /[(][A-Za-z0-9_]{3,15}\s*[·ㆍ・•-]\s*\d/u;
const MAX_TILES = 12;
let runtime;
let active;
let idleTimer;
let lastReadableLanguage;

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
  const lines = data.blocks?.flatMap(block => block.paragraphs.flatMap(paragraph => paragraph.lines)) ?? [];
  return { text: data.text ?? '', confidence, length, score, review: parsed.review,
    weakText: hasWeakWriting(lines, parsed), lines };
}

function hasWeakWriting(lines, parsed) {
  const body = tweetKey(parsed.bio + parsed.tweets);
  return lines.some(line => {
    if (line.confidence >= 79) return false;
    const entry = classifyLine(line.text);
    if (entry.kind !== 'text') return false;
    const key = tweetKey(entry.value);
    return key.length >= 7 && body.includes(key);
  });
}

function recoverHeaders(primary, reference) {
  const primaryHandle = parseOcrPages([primary.text]).handle;
  const referenceHandle = parseOcrPages([reference.text]).handle;
  if (primaryHandle && referenceHandle && primaryHandle !== referenceHandle) return primary.text;
  const anchors = reference.lines.flatMap(line => {
    const entry = classifyLine(line.text);
    if (entry.kind !== 'header' && entry.kind !== 'handle') return [];
    const known = entry.value.toLowerCase() === primaryHandle && primaryHandle === referenceHandle;
    return line.confidence >= 65 || (known && line.confidence >= 50) ? [{ line, known }] : [];
  });
  const replacements = new Map();
  for (const line of primary.lines) {
    const current = classifyLine(line.text);
    if (current.kind === 'handle') continue;
    const match = anchors.find(({ line: anchor }) => Math.abs(anchor.bbox.y0 - line.bbox.y0) <= 14 &&
      Math.abs(anchor.bbox.x0 - line.bbox.x0) <= 24);
    if (!match) continue;
    // Only correct an otherwise valid but different handle when one stray
    // glyph was placed before the confirmed profile name and both reads agree.
    if (current.kind === 'header' && !(match.known && current.value.toLowerCase().slice(1) === primaryHandle &&
        match.line.confidence > line.confidence + 8)) continue;
    replacements.set(line.text.trim(), match.line.text.trim());
  }
  const text = primary.text.split(/\r?\n/u).map(line => replacements.get(line.trim()) ?? line).join('\n');
  return text;
}

function improveAnchors(reading, reference) {
  if (!reading.review) return reading;
  const text = recoverHeaders(reading, reference);
  if (text === reading.text) return reading;
  const parsed = parseOcrPages([text]);
  const length = (parsed.bio + parsed.tweets).match(/\p{L}/gu)?.length ?? 0;
  if (length < reading.length && parsed.review) return reading;
  return { ...reading, text, length, review: parsed.review, weakText: hasWeakWriting(reading.lines, parsed),
    score: reading.confidence + Math.min(length, 100) * 0.18 + (parsed.review ? 0 : 12) };
}

function cjkHint(text) {
  let korean = 0, japanese = 0, simplified = 0, traditional = 0, han = 0;
  for (const line of text.split(/\r?\n/u)) {
    // Strip spaces inserted between CJK glyphs and count Han only on lines without kana.
    const ko = (line.match(SCRIPT.ko) ?? []).length;
    const ja = (line.match(SCRIPT.ja) ?? []).length;
    korean += ko;
    japanese += ja;
    if (ja < 2 && ko < 2) {
      han += (line.match(HAN) ?? []).length;
      simplified += (line.match(CHINESE_CUES['zh-CN']) ?? []).length;
      traditional += (line.match(CHINESE_CUES['zh-TW']) ?? []).length;
    }
  }
  const detected = [];
  if (korean >= 4) detected.push('ko');
  if (japanese >= 4) detected.push('ja');
  if (han >= 8 && (Math.max(simplified, traditional) >= 3 || !detected.length)) {
    detected.push(traditional > simplified ? 'zh-TW' : 'zh-CN');
  }
  return detected;
}

function clearlyReadable(result, language, strict = true) {
  const hints = cjkHint(result.text);
  // Short but readable tiles can contribute to a multi-image result. The
  // combined input is checked independently before it can be auto-submitted.
  const minimum = hints.length ? 14 : 22;
  if (result.confidence < 84 || result.length < minimum || (strict && result.weakText)) return false;
  const active = language.split('+');
  if (hints.length && !hints.every(hint => active.includes(hint))) {
    // Han without distinctive glyphs alone is ambiguous across Chinese and Japanese.
    const onlyHan = hints.length === 1 && hints[0] === 'zh-CN' && !(result.text.match(CHINESE_CUES['zh-CN']) ?? []).length;
    if (!onlyHan || !active.some(model => model === 'ja' || model === 'zh-TW')) return false;
  }
  const oddLatin = result.text.match(/(?:^|\s)[A-Za-z](?=\s|$)/g)?.length ?? 0;
  return oddLatin <= Math.max(4, result.length / 12);
}

export async function readScreenshots(files, onProgress, locale, signal, { strategy = 'adaptive', language } = {}) {
  if (signal?.aborted) throw signal.reason;
  clearTimeout(idleTimer);
  // A mixed batch should not start with language state carried over from
  // the last tile of an earlier scan. The downloaded models remain cached.
  if (files.length > 1) stopWorker(active);
  const useRecentLanguage = strategy === 'adaptive' && !language && files.length === 1;
  const used = new Set();
  const filesBySize = new Map();
  const pages = [];
  let failed = 0;
  let lowQuality = false;
  let peakTilePixels = 0;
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
    if (signal?.aborted) throw signal.reason;
    const langs = modelIds(name);
    used.add(name);
    const { path, engine } = await raced(getRuntime());
    if (signal?.aborted) throw signal.reason;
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
    const { data } = await raced(worker.recognize(canvas, {}, { text: true, blocks: true }));
    return { ...resultQuality(data), language: name };
  }

  try {
    for (let i = 0; i < files.length; i++) {
      if (signal?.aborted) throw signal.reason;
      report('preparing', i);
      let decoded;
      try {
        const file = files[i];
        const sameSize = filesBySize.get(file.size) ?? [];
        if (sameSize.length && globalThis.crypto?.subtle) {
          const digest = async entry => {
            entry.hash ??= new Uint8Array(await crypto.subtle.digest('SHA-256', await entry.file.arrayBuffer())).join(',');
            return entry.hash;
          };
          const entry = { file };
          const hash = await raced(digest(entry));
          const existing = await raced(Promise.all(sameSize.map(digest)));
          if (existing.includes(hash)) continue;
          sameSize.push(entry);
        } else sameSize.push({ file });
        filesBySize.set(file.size, sameSize);
        decoded = await raced(decode(file).then(image => {
          if (signal?.aborted) { image.release(); throw signal.reason; }
          return image;
        }));
        if (!decoded.width || !decoded.height) throw new Error('Empty image');
        const width = Math.min(1440, Math.max(950, decoded.width));
        const height = Math.round(decoded.height * width / decoded.width);
        const siteLanguage = Object.hasOwn(LANGUAGES, locale) ? locale : 'en';
        const primary = language || (strategy === 'script' ? 'en' :
          useRecentLanguage && lastReadableLanguage?.locale === locale ? lastReadableLanguage.name : siteLanguage);
        let preferred = primary;
        let collected = false;
        for (let top = 0, tile = 0; top < height; top += TILE_HEIGHT - OVERLAP, tile++) {
          if (tile === MAX_TILES) { lowQuality = true; break; }
          const size = Math.min(TILE_HEIGHT, height - top);
          peakTilePixels = Math.max(peakTilePixels, width * size);
          const canvas = tileCanvas(decoded, width, top, size);
          try {
            report('language', i);
            let best = await recognize(canvas, preferred, i);
            let latin = preferred === 'en' ? best : null;
            if (!language && strategy !== 'legacy' && (tile === 0 || best.confidence < 76 && best.length >= 28)) {
              const hints = cjkHint(best.text);
              const candidates = [...new Set([...hints, ...(hints.length ? [] : [locale]),
                'ko', 'ja', 'en', 'zh-CN', 'zh-TW'])].filter(name => name !== preferred && LANGUAGES[name]);
              const recognized = new Set(hints.filter(hint => preferred.split('+').includes(hint)));
              const observations = new Map([[preferred, best]]);
              for (const alternative of candidates) {
                if (clearlyReadable(best, best.language) && !best.review) break;
                const isNewHan = alternative.startsWith('zh') && !hints.some(hint => hint.startsWith('zh'));
                const bestHasHan = cjkHint(best.text).some(hint => hint.startsWith('zh'));
                if (isNewHan && recognized.size && clearlyReadable(best, best.language, false) && !best.review && !bestHasHan) continue;
                report('language', i);
                let candidate = await recognize(canvas, alternative, i);
                if (alternative === 'en') {
                  latin = candidate;
                  for (const [model, previous] of observations) {
                    if (!model.split('+').some(name => name.startsWith('zh'))) continue;
                    const recovered = improveAnchors(previous, latin);
                    observations.set(model, recovered);
                    if (previous === best || recovered.score > best.score) best = recovered;
                  }
                } else if (alternative.startsWith('zh')) {
                  for (const previous of observations.values()) candidate = improveAnchors(candidate, previous);
                }
                observations.set(alternative, candidate);
                if (candidate.score > best.score) best = candidate;
                if (candidate.confidence >= 58 && cjkHint(candidate.text).includes(alternative)) recognized.add(alternative);
                // A combination is evaluated only when distinct script evidence was seen on this tile.
                // Opposite Chinese orthographies are alternatives, so choose the one with the better read.
                const orthographies = ['zh-CN', 'zh-TW'].filter(name => recognized.has(name));
                const zh = orthographies.includes(alternative) ? alternative : orthographies.sort((a, b) =>
                  (observations.get(b)?.score ?? 0) - (observations.get(a)?.score ?? 0))[0];
                const models = ['ko', 'ja', zh].filter(name => name && recognized.has(name));
                if (models.length > 1) {
                  const name = models.join('+');
                  if (!observations.has(name)) {
                    let combined = await recognize(canvas, name, i);
                    if (zh) for (const previous of observations.values()) combined = improveAnchors(combined, previous);
                    observations.set(name, combined);
                    if (combined.score > best.score - 3 && models.every(model => cjkHint(combined.text).includes(model))) {
                      best = combined;
                      if (clearlyReadable(best, name) && !best.review) break;
                    }
                  }
                }
              }
            }
            const hasHanModel = best.language.split('+').some(name => name.startsWith('zh'));
            if (best.language !== 'en' && best.review && (hasHanModel ||
                LOST_HANDLE.test(best.text) || best.lines.some(line => classifyLine(line.text).kind === 'uncertainHeader'))) {
              latin ??= await recognize(canvas, 'en', i);
              best = improveAnchors(best, latin);
            }
            if (strategy === 'adaptive' && !language && clearlyReadable(best, best.language)) {
              if (useRecentLanguage) lastReadableLanguage = { locale, name: best.language };
              preferred = best.language;
            }
            if (best.text.trim()) { pages.push(best.text); collected = true; }
            if (best.confidence < 76 || (tile === 0 && best.weakText)) lowQuality = true;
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
    return { ...parsed, failed, lowQuality, review: parsed.review || lowQuality || failed > 0 || letters < 28, models: [...used], peakTilePixels };
  } finally {
    signal?.removeEventListener('abort', abort);
    if (entry && entry === active) {
      entry.logger = () => {};
      idleTimer = setTimeout(() => stopWorker(entry), 90_000);
    }
  }
}
