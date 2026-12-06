import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';

const base = process.env.AURA_PREVIEW_ORIGIN ?? 'http://localhost:8788';
const engine = process.env.AURA_BROWSER === 'webkit' ? webkit : chromium;
const browser = await engine.launch({ executablePath: process.env.AURA_BROWSER_EXECUTABLE });
const originals = {
  en: ['I make small games and post the messy parts.', 'I finally shipped my little puzzle game today.', 'If you try it, tell me which level got you stuck.'],
  ko: ['작은 게임을 만들고 제작기를 올립니다.', '오늘 드디어 퍼즐 게임을 완성했어요.', '어느 부분이 어려웠는지 댓글로 알려 주세요.'],
  ja: ['小さなゲームを作って制作日記を書きます。', '今日ついにパズルゲームが完成しました。', '難しかったところを返信で教えてください。'],
  'zh-CN': ['我会做一些小型游戏，平常分享开发日志。', '今天终于把新写的解谜游戏做完了。', '哪一关最难？请在评论区给我留言。'],
  'zh-TW': ['我在做獨立遊戲，沒事會發開發日誌。', '今天終於把新的解謎遊戲做完了。', '哪一關最難過？歡迎在下面留言。'],
};
const chrome = {
  en: ['302 Following 371 Followers','Posts Replies Media','24 Likes 9 Reposts','2h'],
  ko: ['302 팔로잉 371 팔로워','게시물 답글 미디어','24 조회수','2시간'],
  ja: ['302 フォロー中 371 フォロワー','ポスト 返信 メディア','24件の表示','2時間'],
  'zh-CN': ['302 正在关注 371 粉丝','帖子 回复 媒体','24 次查看','2小时'],
  'zh-TW': ['302 追蹤中 371 跟隨者','貼文 回覆 媒體','24 次瀏覽','2小時'],
};
const scenarios = [
  ['English', 'en', 'en'], ['Korean', 'ko', 'ko'], ['Japanese','ja','ja'],
  ['Simplified on English', 'zh-CN', 'en'], ['Traditional on Japanese', 'zh-TW', 'ja'],
  ['Simplified + English dark', 'zh-CN', 'zh-CN', true], ['Traditional + English dark', 'zh-TW', 'zh-TW', true],
  ['Korean on English', 'ko','en'],
  ['Japanese on English', 'ja','en'],
  ['Korean + English dark', 'ko','en',true], ['Japanese + English dark','ja','ko',true],
];

async function screenshot(page, { language, mixed = false, tall = false }) {
  const lines = originals[language].slice();
  if (mixed) lines[2] = originals.en[2];
  const b64 = await page.evaluate(({ lines, labels, dark, tall, language }) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = tall ? 6100 : 665;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = dark ? '#111' : '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = dark ? '#eee' : '#222';
    ctx.font = `33px "Noto Sans CJK ${({ko:'KR',ja:'JP','zh-CN':'SC','zh-TW':'TC'})[language] ?? 'JP'}", sans-serif`;
    const [count,tabs,likes,time] = labels;
    const rows = ['9:41 5G 100%', 'Profile', '@aura_sample', lines[0], count, tabs,
      'Profile @aura_sample · ' + time, lines[1], likes, 'Profile @aura_sample · ' + time, lines[2],
      'Profile @another · ' + time, 'This sentence belongs to another author.'];
    rows.forEach((row, index) => ctx.fillText(row, 42, 46+index*46));
    if (tall) for (let offset=700; offset+130<canvas.height; offset+=243) {
      ctx.fillText('Profile @aura_sample · ' + time, 42, offset);
      ctx.fillText(lines[1], 42, offset+48);
      ctx.fillText(likes, 42, offset+96);
    }
    return canvas.toDataURL('image/png').split(',')[1];
  }, { lines, labels: chrome[language], dark:mixed, tall, language });
  return { name:'timeline.png', mimeType:'image/png', buffer:Buffer.from(b64,'base64') };
}

async function newPage(locale) {
  const page=await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true });
  await page.route('**/api/ad-*',route=>route.fulfill({status:204}));
  await page.route('https://afders.org/**',route=>route.abort());
  await page.goto(new URL(locale==='ko'?'/':'/'+locale+'/',base).href);
  return page;
}

const failures = [];
try {
  for (const [label, language, locale, mixed=false] of scenarios) {
    if (process.env.AURA_OCR_FILTER && !label.includes(process.env.AURA_OCR_FILTER)) continue;
    const page=await newPage(locale);
    try {
      const input=await screenshot(page,{language,mixed});
      const submitted=page.waitForRequest(req => req.method()==='POST' && new URL(req.url()).pathname==='/analyze',{timeout:35000});
      await page.locator('[data-file]').setInputFiles(input);
      const request = await submitted.catch(async error => {
        const status = await page.locator('[data-status]').textContent().catch(() => '');
        const posts = await page.locator('[name=tweets]').inputValue().catch(() => '');
        throw new Error(label + ': ' + status + ' / ' + posts, { cause: error });
      });
      const payload=new URLSearchParams(request.postData());
      assert.equal(payload.get('lang'),locale,label);
      assert(!payload.get('tweets').includes('another author'),label + ': ' + payload.get('tweets'));
      assert.match(payload.get('tweets'), language==='ko'?/[가-힣]{2}/u:language==='ja'?/[ぁ-んァ-ン]{2}/u:language.startsWith('zh')?/\p{Script=Han}{4}/u:/puzzle game/i,label);
      if (mixed) assert.match(payload.get('tweets'), /try it|level/i, label + ': ' + payload.get('tweets'));
      await page.waitForURL('**/analyze');
      assert(await page.locator('meta[name=robots]').getAttribute('content').then(value=>value.startsWith('noindex')));
      console.log(label, 'auto analysis');
    } catch (error) {
      console.error(error.message);
      failures.push(error);
    } finally { await page.close(); }
  }
  if (!process.env.AURA_OCR_FILTER || 'long'.includes(process.env.AURA_OCR_FILTER)) {
    const page = await newPage('en');
    try {
      const image = await screenshot(page, { language: 'en', tall: true });
      let payload;
      page.on('request', request => {
        if (request.method() === 'POST' && new URL(request.url()).pathname === '/analyze') {
          payload = new URLSearchParams(request.postData());
        }
      });
      await page.locator('[data-file]').setInputFiles([image, image]);
      await page.waitForFunction(() => location.pathname === '/analyze' ||
        (document.querySelector('[data-manual]')?.open && !document.querySelector('[data-form="text"]').dataset.busy),
      null, { timeout: 55000 });
      const tweets = payload?.get('tweets') ?? await page.locator('[name=tweets]').inputValue();
      assert.equal(tweets.match(/I finally shipped my little puzzle game today/g)?.length, 1, tweets);
      assert(!tweets.includes('another author'), tweets);
      console.log('Long, repeated multi-image capture and deduplication:', payload ? 'auto analysis' : 'review');
    } catch (error) {
      console.error(error.message);
      failures.push(error);
    } finally { await page.close(); }
  }

  if (!process.env.AURA_OCR_FILTER) {
    const page = await newPage('en');
    try {
      await page.locator('[data-file]').setInputFiles({
        name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not a PNG'),
      });
      await page.waitForFunction(() => document.querySelector('[data-status]').textContent.startsWith('Couldn’t read the images'));
      assert(await page.locator('[data-ocr-retry]').isVisible());
      assert.equal(new URL(page.url()).pathname, '/en/');
      await page.route('**/tesseract.esm.min.js', route => route.fulfill({
        contentType: 'application/javascript',
        body: `export default {createWorker: async () => ({
          terminate: async () => {},
          recognize: async () => {
            window.scanStarted = true;
            await new Promise(resolve => setTimeout(resolve, 1200));
            return {data:{confidence: 99, text:'Writer @example · 2h\\nThis result must never submit after navigation.'}};
          }
        })};`,
      }));
      await page.reload();
      const image = await screenshot(page, { language: 'en' });
      let submits = 0;
      page.on('request', request => { if (request.method() === 'POST') submits++; });
      await page.locator('[data-file]').setInputFiles(image);
      await page.waitForFunction(() => window.scanStarted === true);
      page.once('dialog', dialog => dialog.accept());
      await page.locator('nav a[lang=ja]').click();
      await page.waitForURL('**/ja/');
      await page.waitForTimeout(1400);
      assert.equal(submits, 0);
      console.log('Unreadable input recovery and navigation during OCR');
    } catch (error) {
      console.error(error.message);
      failures.push(error);
    } finally { await page.close(); }
  }
  if (failures.length) throw new AggregateError(failures, 'OCR flow failures');
} finally { await browser.close(); }
