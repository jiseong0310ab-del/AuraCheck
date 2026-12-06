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
  const hue = Math.round(type * 137.508) % 360;
  const aura = `hsl(${hue} 90% 72%)`;
  const glow = ctx.createRadialGradient(820, 215, 10, 820, 215, 980);
  glow.addColorStop(0, `hsl(${hue} 35% 25%)`);
  glow.addColorStop(1, '#151013');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = '#fff3ed50';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 984, 1254);

  ctx.textBaseline = 'top';
  ctx.fillStyle = '#ff936e';
  ctx.font = '800 46px system-ui, sans-serif';
  ctx.fillText('AuraCheck', 88, 89);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff3ed';
  ctx.font = '700 26px monospace';
  ctx.fillText(`TYPE ${String(type).padStart(2, '0')} / 100`, 992, 104);
  ctx.textAlign = 'left';

  // A geometric emblem drawn in place; unlike a copied page screenshot it cannot show private evidence.
  ctx.save();
  ctx.translate(540, 359);
  ctx.rotate(type * Math.PI / 180);
  ctx.strokeStyle = aura;
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 199, 108, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = aura;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    const r = i % 2 ? 58 : 142;
    ctx.lineTo(r * Math.cos(angle), r * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  textBlock(ctx, copy[mode] || copy.text, {x:88,y:574,width:904,size:30,min:30,maxLines:1,color:aura,weight:750,locale});
  textBlock(ctx, name, {x:88,y:638,width:904,size:100,min:67,maxLines:2,color:'#fff3ed',weight:850,locale});
  textBlock(ctx, roast, {x:88,y:911,width:904,size:43,min:34,maxLines:4,color:'#f1dbe4',weight:500,locale});
  ctx.strokeStyle = '#fff3ed50';
  ctx.beginPath(); ctx.moveTo(88, 1174); ctx.lineTo(992, 1174); ctx.stroke();
  textBlock(ctx, copy.cue, {x:88,y:1212,width:904,size:32,min:32,maxLines:1,color:'#ff936e',weight:730,locale});

  try {
    return await new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG creation failed')), 'image/png');
    });
  } finally {
    canvas.width = canvas.height = 1;
  }
}
