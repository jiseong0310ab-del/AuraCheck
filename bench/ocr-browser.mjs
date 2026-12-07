import { chromium, webkit } from 'playwright';

// Synthetic, independently labeled X-style screenshots. No real profiles or text.
const english = ['I make small games and post the messy parts.', 'I finally shipped my little puzzle game today.', 'If you try it, tell me which level got you stuck.'];
const korean = ['작은 게임을 만들고 제작기를 올립니다.', '오늘 드디어 퍼즐 게임을 완성했어요.', '어느 부분이 어려웠는지 댓글로 알려 주세요.'];
const japanese = ['小さなゲームを作って制作日記を書きます。', '今日ついにパズルゲームが完成しました。', '難しかったところを返信で教えてください。'];
const cn = ['关注独立游戏和开发日志。', '今天总算把解谜游戏做完了。', '哪一关卡住了？请在评论区告诉我。'];
const tw = ['平常看獨立遊戲跟開發日誌。', '今天終於把解謎遊戲做完了。', '哪一關卡住了？歡迎在下面跟我說。'];
const fixtures = [
  ['en-light', 'en', english], ['ko-light', 'ko', korean], ['ja-light', 'ja', japanese],
  ['ko-en-dark', 'en', [korean[0], korean[1], english[2]]],
  ['ja-en-dark', 'ko', [japanese[0], english[1], japanese[2]]],
  ['ja-on-en', 'en', japanese],
  ['cn-on-en', 'en', cn], ['tw-on-ja', 'ja', tw],
  ['cn-en-dark', 'zh-CN', [cn[0], cn[1], english[2]]],
  ['tw-en-dark', 'zh-TW', [tw[0], english[1], tw[2]]],
  ['ko-ja-dark', 'en', [korean[0], japanese[1], korean[2]]],
  ['ko-ja-en', 'ja', [korean[0], japanese[1], english[2]]],
  ['cn-ja', 'en', [cn[0], japanese[1], cn[2]]],
  ['tw-ja', 'ko', [tw[0], japanese[1], tw[2]]],
  ['multi-files', 'en', [japanese[0], cn[1], korean[2]]],

].flatMap(([name, locale, lines]) => [
  { name, locale, lines }, { name: name + '-dense', locale, lines, dense: true },
]);
const modes = (process.env.AURA_OCR_MODES ?? 'legacy,adaptive,multilingual,script').split(',');
const origin = process.env.AURA_PREVIEW_ORIGIN ?? 'http://127.0.0.1:8788';
const engine = process.env.AURA_BROWSER === 'webkit' ? webkit : chromium;
const browser = await engine.launch({ executablePath: process.env.AURA_BROWSER_EXECUTABLE });
const key = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function accuracy(expected, actual) {
  const a=Array.from(key(expected)), b=Array.from(key(actual));
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for (let i=0;i<a.length;i++) {
    let left=i+1;
    const next=[left];
    for (let j=0;j<b.length;j++) {
      left=Math.min(left+1,row[j+1]+1,row[j]+Number(a[i]!==b[j]));
      next.push(left);
    }
    row=next;
  }
  return Math.max(0,1-row[b.length]/Math.max(1,a.length));
}

try {
  for (const mode of modes) for (const fixture of fixtures) {
    if (process.env.AURA_OCR_FILTER && !new RegExp(process.env.AURA_OCR_FILTER).test(fixture.name)) continue;
    if (process.env.AURA_OCR_DENSITY === 'base' && fixture.dense) continue;
    const context = await browser.newContext();
    // This runs on the static 404 design fixture, which makes no ad requests.
    if (mode === 'fast') {
      await context.route('**/lang/*.traineddata.gz', route =>
        route.continue({ url: route.request().url().replace('/lang/', '/fast/') }));
    }
    try {
      const page=await context.newPage();
      let bytes=0; let responses=[];
      page.on('response',res=>{
        if (!res.url().includes('/vendor/tesseract/')) return;
        responses.push(res.request().sizes().then(s=>{bytes += Math.max(0, s.responseBodySize);}).catch(()=>{}));
      });
      await page.goto(origin+'/404.html');
      for (const run of ['cold','warm']) {
        bytes=0; responses=[];
        const result=await page.evaluate(async ({fixture,mode})=>{
          const canvas=document.createElement('canvas');
          const ratio = fixture.dense ? 1.15 : 1;
          const width = 1024;
          canvas.width=width*ratio;canvas.height=660*ratio;
          const ctx=canvas.getContext('2d');
          ctx.scale(ratio,ratio);
          const dark=fixture.name.includes('dark');
          ctx.fillStyle=dark?'#111':'#fff';ctx.fillRect(0,0,width,660);
          ctx.fillStyle=dark?'#eee':'#222';
          const font = /^(?:cn|tw|multi)/.test(fixture.name) ? '"Noto Sans CJK SC", "Noto Sans CJK TC"' : '"Noto Sans CJK JP", "Noto Sans CJK KR"';
          ctx.font = '32px ' + font + ', sans-serif';
          const [bio,one,two]=fixture.lines;
          const forms=['9:41  5G  100%','Profile','@aurasample',bio,'302 Following  371 Followers','Posts  Replies  Media','Profile @aurasample · 2h',one,'24 Likes  9 Reposts','Profile @aurasample · 1d',two,'Profile @other · 3h','Someone else wrote this unrelated reply.'];
          forms.forEach((line,index)=>ctx.fillText(line,42,48+index*47));
          const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
          const file=new File([blob],'synthetic.png',{type:'image/png'});
          const files = [file];
          const canvases = [canvas];
          if (fixture.name.startsWith('multi-files')) {
            files.length = 0;
            canvases.length = 0;
            for (const line of fixture.lines) {
              const copy = document.createElement('canvas');
              copy.width = canvas.width;
              copy.height = canvas.height;
              const partial = copy.getContext('2d');
              partial.scale(ratio, ratio);
              partial.font = ctx.font;
              partial.fillStyle = '#fff';
              partial.fillRect(0, 0, width, 660);
              partial.fillStyle = '#222';
              ['Profile', '@aurasample', '302 Following 371 Followers', 'Posts Replies Media',
                'Profile @aurasample · 2h', line, 'Profile @other · 3h', 'Someone else wrote this unrelated reply.']
                .forEach((row, index) => partial.fillText(row, 42, 48 + index * 47));
              canvases.push(copy);
              files.push(new File([await new Promise(resolve => copy.toBlob(resolve, 'image/png'))], 'multilingual.png', { type:'image/png' }));
            }
          }
          const begin=performance.now();
          if (['multilingual','osd'].includes(mode)) {
            const root = '/vendor/tesseract';
            const manifest = await fetch(root+'/version.json');
            const version = manifest.ok && manifest.headers.get('content-type')?.includes('json') ? (await manifest.json()).version : null;
            const base = version ? root + '/' + version : root;
            const {default: t}=await import(base+'/tesseract.esm.min.js');
            const {parseOcrPages}=await import('/assets/ocr-text.js');
            const options = { workerPath:base+'/worker.min.js', corePath:base+'/core', langPath:base+'/lang', workerBlobURL:false };
            let language = fixture.locale;
            if (mode === 'osd') {
              window.osdWorker ??= await t.createWorker('osd',0,{...options, legacyCore:true, legacyLang:true});
              const {data}=await window.osdWorker.detect(canvas);
              language = {Hangul:'ko',Japanese:'ja',Han:'ja',Latin:'en'}[data.script] ?? language;
            }
            const languages = { en:['eng'], ko:['kor','eng'], ja:['jpn','eng'] };
            window.reader ??= await t.createWorker(mode === 'multilingual' ? ['eng','kor','jpn', 'chi_sim', 'chi_tra'] : languages[language],1,options);
            const outputs = [];
            for (const image of canvases) outputs.push((await window.reader.recognize(image)).data);
            const parsed = parseOcrPages(outputs.map(data => data.text));
            const letters = (parsed.bio + parsed.tweets).match(/\p{L}/gu)?.length ?? 0;
            return {...parsed,review:parsed.review || letters < 28 || outputs.some(data => data.confidence < 76),
              ms:performance.now()-begin,models:[language],peakTilePixels:canvas.width*canvas.height};
          }
          const ocr=await import('/assets/ocr.js');
          const output=await ocr.readScreenshots(files,()=>{},fixture.locale,undefined,{strategy:mode === 'fast' ? 'adaptive' : mode});
          return {...output,ms:performance.now()-begin};
        },{fixture,mode});
        await Promise.allSettled(responses);
        console.log(JSON.stringify({mode,fixture:fixture.name,run,ms:Math.round(result.ms),bytes,
          accuracy:Number(accuracy(fixture.lines.join(''),result.bio+result.tweets).toFixed(3)),
          foreign:result.tweets.includes('unrelated reply'), handle:result.handle, models:result.models, review:result.review, rgbaCanvasBytes:result.peakTilePixels * 4}));
      }
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
