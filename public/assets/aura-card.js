// A saveable image, generated only on request. It receives public result copy, never analysis input.
const LABELS = {
  ko: { text: '게시물 말투 카드', username: '닉네임 뽑기 · 재미용', cue: '내 글에서는 어떤 아우라가 날까?' },
  en: { text: 'POSTING STYLE CARD', username: 'NICKNAME DRAW · FOR FUN', cue: 'What aura do your posts give off?' },
  ja: { text: '投稿オーラカード', username: 'ニックネームくじ · お遊び', cue: 'あなたの投稿、どんなオーラ？' },
};

function textSegments(text, locale) {
  if (Intl.Segmenter) return Array.from(new Intl.Segmenter(locale, { granularity: 'word' }).segment(text), part => part.segment);
  return locale === 'en' ? text.split(/(\s+)/) : Array.from(text);
}

function wrap(ctx, text, locale, width) {
  const lines = [];
  let line = '';
  for (const segment of textSegments(text, locale)) {
    if (ctx.measureText(line + segment).width <= width) {
      line += segment;
      continue;
    }
    if (line.trim()) lines.push(line.trimEnd());
    line = '';
    for (const point of Array.from(segment.trimStart())) {
      if (line && ctx.measureText(line + point).width > width) {
        lines.push(line);
        line = '';
      }
      line += point;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

function textBlock(ctx, text, { x, y, width, size, min, maxLines, color, weight, locale }) {
  let lines;
  do {
    ctx.font = `${weight} ${size}px system-ui, "Hiragino Sans", "Noto Sans CJK JP", "Noto Sans CJK KR", sans-serif`;
    lines = wrap(ctx, text, locale, width);
    if (lines.length <= maxLines || size <= min) break;
    size -= 3;
  } while (true);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last && ctx.measureText(last + '…').width > width) last = Array.from(last).slice(0, -1).join('');
    lines[maxLines - 1] = last + '…';
  }
  ctx.fillStyle = color;
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * size * 1.22, width));
}

const PALETTES = {"spotlight":["#ffce35","#201807","#f54d31"],"combat":["#e63d32","#fff4e5","#191919"],"ghost":["#172940","#e1edff","#8cace8"],"archive":["#dce9d4","#172b21","#427758"],"heart":["#f4a8c5","#44132e","#a6285c"],"glitch":["#b8ee40","#192416","#4740f5"],"mirror":["#e9d5ff","#32214b","#8054aa"]};

async function loadArt(type, family) {
  const img = new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>{img.onerror=reject;img.src='/assets/zine/'+family+'.svg';};img.src='/assets/zine/types/'+type+'.svg';});
  return img;
}
export async function makeAuraCard({ name, roast, type, family, mode, locale }) {
  const copy = LABELS[locale] || LABELS.en;
  family = Object.hasOwn(PALETTES, family) ? family : 'ghost';
  const [field,ink,accent] = PALETTES[family];
  const canvas = document.createElement('canvas'); canvas.width=1080; canvas.height=1350;
  const ctx=canvas.getContext('2d',{alpha:false}); if(!ctx) throw new Error('Canvas unavailable');
  const n=String(type).padStart(2,'0');
  try {
    const art=await loadArt(type, family);
    ctx.fillStyle=field;ctx.fillRect(0,0,1080,1350);
    ctx.fillStyle=ink;ctx.fillRect(0,0,1080,118);
    ctx.textBaseline='top';ctx.fillStyle=field;ctx.font='900 48px system-ui,sans-serif';ctx.fillText('AuraCheck',48,28);
    ctx.textAlign='right';ctx.font='700 25px monospace';ctx.fillText('TIMELINE FILE / '+n,1032,44);ctx.textAlign='left';
    const artFirst=['combat','mirror','ghost'].includes(family);
    const titleY=artFirst?710:174;const artY=artFirst?153:510;
    ctx.fillStyle=ink;ctx.font='800 28px monospace';ctx.fillText('TYPE '+n+' / 100',54,titleY-35);
    textBlock(ctx,name,{x:52,y:titleY+14,width:975,size:80,min:48,maxLines:3,color:ink,weight:900,locale});
    ctx.save();ctx.translate(540,artY+230);ctx.rotate(family==='combat'?-.04:family==='heart' ? .035 : 0);ctx.drawImage(art,-290,-230,580,467);ctx.restore();
    ctx.fillStyle=accent;ctx.fillRect(51,artY+466,978,8);
    const roastY=artFirst?1040:1012;
    textBlock(ctx,roast,{x:53,y:roastY,width:974,size:40,min:28,maxLines:3,color:ink,weight:700,locale});
    ctx.fillStyle=ink;ctx.fillRect(0,1215,1080,135);
    textBlock(ctx,copy[mode]||copy.text,{x:53,y:1233,width:974,size:26,min:22,maxLines:1,color:field,weight:800,locale});
    textBlock(ctx,copy.cue,{x:53,y:1273,width:974,size:31,min:24,maxLines:1,color:field,weight:800,locale});
    return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG creation failed')),'image/png'));
  } finally {canvas.width=canvas.height=1;}
}
