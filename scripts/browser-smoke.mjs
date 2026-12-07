import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright';

const origin = process.env.AURA_PREVIEW_ORIGIN ?? 'http://localhost:8788';
const engineName = process.env.AURA_BROWSER ?? 'chromium';
const engine = { chromium, webkit }[engineName];
if (!engine) throw new Error('Set AURA_BROWSER to chromium or webkit.');
const executablePath = process.env.AURA_BROWSER_EXECUTABLE;
const browser = await engine.launch({ executablePath });

const routes = [['ko', '/'], ['en', '/en/'], ['ja', '/ja/'], ['zh-CN', '/zh-CN/'], ['zh-TW', '/zh-TW/']];
const changedArt = new Set([31, 32, 35, 41, 44, 72, 73, 78, 79, 81, 90, 92]);
const draft = 'Synthetic text kept on this device until explicitly submitted.';
const syntheticScreenshotText = 'I built a small game in 3 days.';

function url(path) { return new URL(path, origin).href; }
function artPath(imageUrl) {
  return new URL(imageUrl, origin).pathname
    .replace(/\/thumbs\/(\d+)-(?:240|480)\.webp$/, '/types/$1.webp');
}

try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true,
  });
  await page.route(url('/api/ad-*'), route => route.fulfill({ status: 204 }));
  await page.route('https://afders.org/**', route => route.abort());
  const form = page.locator('[data-form=text]');
  const posts = form.locator('[name=tweets]');
  const sample = form.locator('[data-fill-sample]');
  const submit = form.locator('[type=submit]');
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));

  for (const [locale, path] of routes) {
    await page.goto(url(path));
    assert.equal(await page.locator('html').getAttribute('lang'), locale);
    for (const width of [320, 390, 430, 768]) {
      await page.setViewportSize({ width, height: 844 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + ': overflow at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const archive = page.locator('[data-archive]');
    const count = archive.locator('[data-archive-count]');
    assert.equal(await archive.locator('[data-archive-item]').count(), 100);
    await archive.locator('summary').click();
    await archive.locator('[data-archive-filter]').selectOption('combat');
    assert.equal(await count.textContent(), '9');
    await archive.locator('[data-archive-search]').fill('AC-023');
    assert.equal(await count.textContent(), '1');
    assert.equal(await archive.locator('[data-archive-item]:visible').count(), 1);
    for (const width of [320,390,430,768]) {
      await page.setViewportSize({width,height:844});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + ': archive overflow at ' + width);
    }
    await page.setViewportSize({width:390,height:844});
    await archive.locator('[data-archive-random]').click();
    await page.waitForURL('**/result/card?*');
    assert.equal(new URL(page.url()).searchParams.get('t'),'23');
    assert.equal(new URL(page.url()).searchParams.get('sample'),'1');
    assert.equal(await page.locator('[data-share-card]').getAttribute('data-card-mode'),'preview');
    await page.locator('.archive-back').click();
    await page.waitForURL('**/#archive');
    await page.waitForFunction(() => document.querySelector('[data-archive]').open);
    await archive.locator('[data-archive-reset]').click();
    assert.equal(await count.textContent(), '100');
    await archive.locator('[data-archive-filter]').selectOption('spotlight');
    assert.equal(await count.textContent(), '11');
    await archive.locator('[data-archive-filter]').selectOption('ghost');
    assert.equal(await count.textContent(), '15');
    await archive.locator('[data-archive-filter]').selectOption('archive');
    assert.equal(await count.textContent(), '12');
    await archive.locator('[data-archive-filter]').selectOption('heart');
    assert.equal(await count.textContent(), '18');
    const remade = await archive.locator('[data-archive-item]').evaluateAll(entries =>
      entries.map(entry => ({ family: entry.dataset.family, href: entry.querySelector('a').href, art: entry.querySelector('img').src }))
        .filter(entry => new URL(entry.art).pathname.endsWith('.webp') || entry.family === 'glitch' || entry.family === 'mirror')
    );
    assert.equal(remade.filter(entry => entry.family === 'combat').length, 9);
    assert.equal(remade.filter(entry => entry.family === 'spotlight').length, 11);
    assert.equal(remade.filter(entry => entry.family === 'ghost').length, 15);
    assert.equal(remade.filter(entry => entry.family === 'archive').length, 12);
    assert.equal(remade.filter(entry => entry.family === 'heart').length, 18);
    assert.equal(remade.filter(entry => entry.family === 'glitch').length, 18);
    assert.equal(remade.filter(entry => entry.family === 'mirror').length, 17);
    assert.equal(remade.length, 100);
    for (const id of [3, 4, 7, 12, 21, 23]) {
      const homeArt = await page.locator('.sample-list a[href*="t=' + id + '&"] img').getAttribute('src');
      const archivedArt = remade.find(entry => new URL(entry.href).searchParams.get('t') === String(id)).art;
      assert.equal(artPath(homeArt), artPath(archivedArt));
      if (artPath(homeArt).endsWith('.webp')) {
        assert.match(new URL(homeArt, origin).pathname, new RegExp('/thumbs/' + id + '-480\\.webp$'));
        assert.match(new URL(archivedArt).pathname, new RegExp('/thumbs/' + id + '-240\\.webp$'));
      }
    }
    // Asset routing is identical between locales. Exercise each case in the
    // default locale, and every changed composition on all other locales.
    for (const { href, art } of remade) {
      const id = Number(new URL(href).searchParams.get('t'));
      if (locale !== 'ko' && !changedArt.has(id)) continue;
      await page.goto(href);
      const image = page.locator('.result__art');
      await page.waitForFunction(() => document.querySelector('.result__art').naturalWidth > 0);
      const resultArt = new URL(await image.getAttribute('src'), origin).href;
      assert.equal(new URL(resultArt).pathname, artPath(art));
      const composition = page.locator('.result--composed');
      if (await composition.count()) {
        const typography = await composition.evaluate(card => ({
          cardColor: getComputedStyle(card).color,
          titleColor: getComputedStyle(card.querySelector('h1')).color,
          artworkFit: getComputedStyle(card.querySelector('.result__art')).objectFit,
        }));
        assert.equal(typography.titleColor, typography.cardColor, href + ': inherited headline color');
        assert.equal(typography.artworkFit, 'contain', href + ': cropped illustration');
      }
      assert.equal(new URL(await page.locator('[data-share-card]').getAttribute('data-card-art'), origin).href, resultArt);
      for (const width of [320, 390, 430, 1024]) {
        await page.setViewportSize({ width, height: 844 });
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), href + ': overflow at ' + width);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (!changedArt.has(id)) continue;
      await page.locator('[data-make-card]').click();
      await page.waitForFunction(() => document.querySelector('[data-card-preview]').naturalWidth === 1080);
      const download = page.waitForEvent('download');
      await page.locator('[data-card-download]').click();
      const png = await readFile(await (await download).path());
      assert.equal(png.readUInt32BE(16), 1080);
      assert.equal(png.readUInt32BE(20), 1350);
    }
    await page.goto(url(path));
    await sample.click();
    assert((await posts.inputValue()).length > 20, 'sample writing should be populated');
    await sample.click();
    assert.equal(await posts.inputValue(), '');
    await posts.fill(draft);
    assert(await sample.isHidden());
    const other = locale === 'ja' ? 'en' : 'ja';
    let warned = false;
    page.once('dialog', dialog => { warned = true; return dialog.dismiss(); });
    await page.locator('nav a[lang=' + other + ']').click();
    assert(warned, 'did not warn before discarding text');
    assert.equal(await posts.inputValue(), draft);

    await submit.click();
    await page.waitForURL('**/analyze');
    assert.equal(await page.locator('html').getAttribute('lang'), locale);
    const link = await page.locator('[data-copy-url]').getAttribute('data-copy-url');
    assert(!new URL(link).searchParams.has('e'), 'shared evidence should be removed');
    assert(!link.includes('Synthetic'));
    await page.locator('[data-make-card]').click();
    await page.waitForFunction(() => document.querySelector('[data-card-preview]').naturalWidth === 1080);
    const saved = page.waitForEvent('download');
    await page.locator('[data-card-download]').click();
    const bytes = await readFile(await (await saved).path());
    assert.equal(bytes.readUInt32BE(16), 1080);
    assert.equal(bytes.readUInt32BE(20), 1350);
    await page.goBack();
    assert.equal(await posts.inputValue(), draft);
    assert(await posts.isVisible());
    assert(await submit.isEnabled());

    await page.goto(url(path));
    await page.locator('.draw-card summary').click();
    const nickname = 'PrivateSmokeTestNickname';
    await page.locator('#nickname').fill(nickname);
    await page.locator('[data-form="draw"] [type=submit]').click();
    await page.waitForURL('**/result/card?*');
    const drawCard = page.locator('[data-share-card]');
    assert.equal(await drawCard.getAttribute('data-card-mode'), 'username');
    const intent = new URL(await drawCard.locator('a[href*="/intent/tweet"]').getAttribute('href'));
    assert.equal(intent.hostname, 'twitter.com');
    assert.equal(new URL(intent.searchParams.get('url')).pathname, '/result/card');
    assert(!intent.href.includes(nickname));
    assert(!(await drawCard.getAttribute('data-card-roast')).includes(nickname));
    console.log(locale + ': mobile layout, sample isolation, navigation, result, public link and PNG passed.');
  }

  for (const [locale] of routes) {
    const query = new URLSearchParams({ t: '31', sample: '1', ...(locale !== 'ko' && { lang: locale }) });
    await page.goto(url('/result/card?' + query));
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    assert.equal(new URL(og).pathname, '/og/types/31.jpg');
    assert((await page.request.get(og)).ok());
    assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute('content'), og);
    const hreflangs = await page.locator('link[rel="alternate"]').evaluateAll(links => links.map(link => link.hreflang));
    assert.deepEqual(hreflangs.sort(), [...routes.map(([language]) => language), 'x-default'].sort());
    await page.locator('[data-card-format]').selectOption('report');
    await page.locator('[data-make-card]').click();
    await page.waitForFunction(() => document.querySelector('[data-card-preview]').naturalWidth === 1080);
    await page.locator('.contact-entry').click();
    await page.locator('[data-contact-link]').fill(url('/result/card?t=23&e=attention'));
    const contact = new URLSearchParams({ a:'23', b:'31', ...(locale !== 'ko' && { lang: locale }) });
    await page.locator('[data-contact-form] button').click();
    await page.waitForURL('**/contact?' + contact);
    assert.equal(await page.locator('.contact-pair img').count(), 2);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('[data-make-card]').click();
    await page.waitForFunction(() => document.querySelector('[data-card-preview]').naturalWidth === 1080);
    assert.equal(await page.locator('[data-card-download]').getAttribute('download'), 'auracheck-contact-23-31.png');
  }
  console.log('Type-specific OG, case report and the contact card passed.');

  const trained = [];
  page.on('request', req => {
    const asset = new URL(req.url()).pathname;
    if (asset.endsWith('.traineddata.gz')) trained.push(asset);
  });
  await page.goto(url('/en/'));
  await sample.click();
  const b64 = await page.evaluate(text => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 320;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white'; ctx.fillRect(0, 0, 1080, 320);
    ctx.fillStyle = 'black'; ctx.font = '37px sans-serif';
    ['Writer @example · 2h', text, 'I finally posted the full devlog today.'].forEach((line, index) => ctx.fillText(line, 24, 72 + 70 * index));
    return canvas.toDataURL().split(',')[1];
  }, syntheticScreenshotText);
  assert.deepEqual(trained, []);
  await form.locator('[data-file]').setInputFiles([
    { name: 'valid.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') },
    { name: 'invalid.png', mimeType: 'image/png', buffer: Buffer.from('not an image') },
  ]);
  await page.waitForFunction(() => document.querySelector('[data-status]').textContent.startsWith('Some images'), null, { timeout: 90000 });
  assert.match(await posts.inputValue(), /game in 3 days/);
  assert(!(await posts.inputValue()).includes('RT @example_'));
  assert(trained.some(asset => asset.endsWith('/eng.traineddata.gz')));
  assert(!trained.some(asset => /\/(kor|jpn)\.traineddata\.gz$/.test(asset)));
  // A clean screenshot should submit on its own. Intercept analysis to assert that only text is sent.
  await page.goto(url('/en/'));
  assert(await page.locator('[data-ocr-retry]').isHidden());
  const firstPaint = await page.locator('[data-pick]').boundingBox();
  assert(firstPaint && firstPaint.y + firstPaint.height < 650);
  const submitted = page.waitForRequest(request => request.method() === 'POST' && request.url().endsWith('/analyze'));
  await form.locator('[data-file]').setInputFiles({ name: 'valid.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  const data = new URLSearchParams((await submitted).postData());
  assert(data.get('tweets').includes('game in 3 days'));
  assert(!data.has('file'));
  await page.waitForURL('**/analyze');
  const slowPage = await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true });
  await slowPage.route(url('/api/ad-*'), route => route.fulfill({ status: 204 }));
  await slowPage.route('**/tesseract.esm.min.js', route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      let attempt = 0;
      export default { createWorker: async () => {
        const current = ++attempt;
        return {
          terminate: async () => {},
          recognize: async () => {
            window.testWorkerWasCalled = true;
            if (current === 1) await new Promise(resolve => setTimeout(resolve, 800));
            return { data:{text:current === 1 ? 'Discard this late result.' : 'Retry result worked.'} };
          },
        };
      }};
    `,
  }));
  await slowPage.goto(url('/en/'));
  await slowPage.locator('[data-fill-sample]').click();
  const prior = await slowPage.locator('[name=tweets]').inputValue();
  const image = { name:'test.png', mimeType:'image/png', buffer:Buffer.from(b64,'base64') };
  await slowPage.locator('[data-file]').setInputFiles(image);
  await slowPage.waitForFunction(() => window.testWorkerWasCalled);
  await slowPage.locator('[data-cancel-scan]').click();
  await slowPage.waitForFunction(() => document.querySelector('[data-status]').textContent.startsWith('Scan canceled'));
  assert.equal(await slowPage.locator('[name=tweets]').inputValue(), prior);
  await slowPage.locator('[data-file]').setInputFiles(image);
  await slowPage.waitForFunction(() => document.querySelector('[name=tweets]').value.includes('Retry result worked.'));
  await slowPage.waitForFunction(() => document.querySelector('[data-cancel-scan]').hidden);
  assert(!((await slowPage.locator('[name=tweets]').inputValue()).includes('Discard this')));
  assert(!(await slowPage.locator('[name=tweets]').inputValue()).includes('RT @example_'));
  await slowPage.goto(url('/en/'));
  await slowPage.locator('[data-manual] summary').click();
  const drafts = slowPage.locator('[name=tweets]');
  await drafts.fill('My own draft must stay unchanged.');
  await slowPage.locator('[data-file]').setInputFiles(image);
  await slowPage.locator('[data-ocr-conflict]').waitFor();
  assert.equal(await drafts.inputValue(), 'My own draft must stay unchanged.');
  assert.equal(new URL(slowPage.url()).pathname, '/en/');
  console.log('OCR cancel: delayed result was discarded and a new scan could run immediately.');
  assert.deepEqual(errors, []);
  console.log('OCR: English model loads on demand, partial batch works, example was replaced, no script errors.');
} finally {
  await browser.close();
}
