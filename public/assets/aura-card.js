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

export async function makeAuraCard({ name, roast, type, mode, locale }) {
  const copy = LABELS[locale] || LABELS.en;
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas unavailable');
  const ink = '#19172b', paper = '#fffcf5';
  const [field, spark] = [
    ['#e9ff65','#ffb4de'], ['#dedcff','#e9ff65'], ['#ffb4de','#fff3a9'], ['#bdeef2','#dedcff'],
  ][type % 4] || ['#dedcff','#e9ff65'];
  const n = String(type).padStart(2, '0');
  const panel = (x, y, w, h, r) => {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  };
  ctx.fillStyle = '#f6f4ed';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.lineWidth = 4;
  ctx.fillStyle = ink;
  panel(71, 78, 940, 1192, 42); ctx.fill();
  ctx.fillStyle = field;
  ctx.strokeStyle = ink;
  panel(57, 62, 940, 1192, 42); ctx.fill(); ctx.stroke();

  ctx.textBaseline = 'top';
  ctx.fillStyle = ink;
  ctx.font = '900 63px system-ui, sans-serif';
  ctx.fillText('AuraCheck', 105, 106);
  ctx.textAlign = 'right';
  ctx.font = '800 25px monospace';
  ctx.fillText('POSTING STYLE LAB', 949, 119);
  ctx.textAlign = 'left';

  ctx.save();
  ctx.translate(528, 386);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 154, 0, Math.PI*2);
  ctx.stroke();
  for (const angle of [-.47,.47]) {
    ctx.beginPath(); ctx.ellipse(0, 0, 208, 78, angle, 0, Math.PI*2); ctx.stroke();
  }
  ctx.fillStyle = spark;
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const angle = i * Math.PI / 10 - Math.PI / 2;
    const r = i % 2 ? 77 : 143;
    ctx.lineTo(r * Math.cos(angle), r * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI*2); ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = paper;
  ctx.font = '900 52px monospace';
  ctx.fillText(n, 0, 3);
  ctx.restore();

  ctx.fillStyle = paper;
  panel(105, 565, 348, 53, 25); ctx.fill(); ctx.stroke();
  textBlock(ctx, copy[mode] || copy.text, {x:130,y:575,width:300,size:28,min:22,maxLines:1,color:ink,weight:830,locale});
  textBlock(ctx, name, {x:104,y:655,width:840,size:100,min:65,maxLines:2,color:ink,weight:890,locale});
  textBlock(ctx, roast, {x:107,y:927,width:838,size:42,min:32,maxLines:3,color:ink,weight:550,locale});
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(107, 1135); ctx.lineTo(946, 1135); ctx.stroke();
  textBlock(ctx, copy.cue, {x:107,y:1168,width:840,size:32,min:28,maxLines:1,color:ink,weight:780,locale});

  try {
    return await new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG creation failed')), 'image/png');
    });
  } finally {
    canvas.width = canvas.height = 1;
  }
}
