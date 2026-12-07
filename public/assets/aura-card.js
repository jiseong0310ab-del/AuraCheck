// A saveable image, generated only on request. It receives public result copy, never analysis input.
const LABELS = {
  'zh-CN': { preview:'观察室公开样本', text:'发帖风格鉴定书 · 纯属娱乐', username:'昵称抽签 · 纯属娱乐', cue:'你的发帖是什么画风？' },
  'zh-TW': { preview:'觀察室公開樣本', text:'發文氣場鑑定書 · 純娛樂', username:'暱稱抽籤 · 純娛樂', cue:'你的版面是什麼氣場？' },
  ko: { preview:'자료실 예시 · 실제 분석 아님', text: '인터넷 자아 감정서 · 풍자용', username: '닉네임 뽑기 · 재미용', cue: '내 글에서는 어떤 아우라가 날까?' },
  en: { preview:'ARCHIVE EXAMPLE · NOT YOUR RESULT', text: 'UNOFFICIAL INTERNET VERDICT', username: 'NICKNAME DRAW · FOR FUN', cue: 'What aura do your posts give off?' },
  ja: { preview:'資料室の例・個人の判定ではありません', text: '非公認ネット人格鑑定書', username: 'ニックネームくじ · お遊び', cue: 'あなたの投稿、どんなオーラ？' },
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

const cardFonts = {
  'zh-CN': '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC"',
  'zh-TW': '"PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC"',
};
function textBlock(ctx, text, { x, y, width, size, min, maxLines, color, weight, locale }) {
  let lines;
  do {
    ctx.font = `${weight} ${size}px ${cardFonts[locale] ?? "system-ui"}, "Hiragino Sans", "Noto Sans CJK JP", "Noto Sans CJK KR", sans-serif`;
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

const PALETTES = {"spotlight":["#ffce35","#201807","#f54d31"],"combat":["#ef5145","#171717","#fff4e5"],"ghost":["#172940","#e1edff","#8cace8"],"archive":["#dce9d4","#172b21","#427758"],"heart":["#f4a8c5","#44132e","#a6285c"],"glitch":["#b8ee40","#192416","#4740f5"],"mirror":["#e9d5ff","#32214b","#8054aa"]};

const EDITIONS = {
  timelinegrade: { paper:'#eadfc7', ink:'#343746', accent:'#a34e42', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  stuckyear: { paper:'#d9e0de', ink:'#2f3b42', accent:'#7b6662', x:30, y:108, w:1020, h:717, composition:[[55,853,970,64,2],[55,1029,970,36,3],[55,44,970],[[25,103,1030,727]]] },
  emotiontrade: { paper:'#ecd9cf', ink:'#352b3b', accent:'#9d524e', x:47, y:430, w:986, h:734, composition:[[54,120,972,61,2],[55,282,970,35,3],[55,40,970],[[42,425,996,744]]] },
  cosmiclikes: { paper:'#242b40', ink:'#f1ead7', accent:'#d2aa68', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  loreatlas: { paper:'#e8dfba', ink:'#334238', accent:'#9b6245', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  highlightedit: { paper:'#e3d6d6', ink:'#322a38', accent:'#a05a47', x:30, y:108, w:1020, h:717, composition:[[55,853,970,64,2],[55,1029,970,36,3],[55,44,970],[[25,103,1030,727]]] },
  futurecity: { paper:'#dce3e7', ink:'#263a4a', accent:'#947146', x:47, y:430, w:986, h:734, composition:[[54,120,972,61,2],[55,282,970,35,3],[55,40,970],[[42,425,996,744]]] },
  erasedmerit: { paper:'#e5ded5', ink:'#38323b', accent:'#94735e', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  sampleone: { paper:'#e9ead6', ink:'#293c35', accent:'#a14a34', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  maybeweather: { paper:'#e0e6ec', ink:'#2c384d', accent:'#526b8e', x:30, y:108, w:1020, h:717, composition:[[55,853,970,64,2],[55,1029,970,36,3],[55,44,970],[[25,103,1030,727]]] },
  unseenaward: { paper:'#f1dfbd', ink:'#382c3b', accent:'#a24b48', x:47, y:430, w:986, h:734, composition:[[54,120,972,61,2],[55,282,970,35,3],[55,40,970],[[42,425,996,744]]] },
  luckmachine: { paper:'#e8e2c9', ink:'#2b3933', accent:'#9a6337', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  excusecourt: { paper:'#efe2d2', ink:'#3a2b32', accent:'#9d493c', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  lecturetrap: { paper:'#f2e6c6', ink:'#25382e', accent:'#a15137', x:30, y:108, w:1020, h:717, composition:[[55,853,970,64,2],[55,1029,970,36,3],[55,44,970],[[25,103,1030,727]]] },
  heavyword: { paper:'#e7dfd4', ink:'#342d35', accent:'#885547', x:47, y:430, w:986, h:734, composition:[[54,120,972,61,2],[55,282,970,35,3],[55,40,970],[[42,425,996,744]]] },
  selflab: { paper:'#dfe7e0', ink:'#27383b', accent:'#9a4743', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  dreaminvoice: { paper:'#f1e8d3', ink:'#263631', accent:'#9b5034', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  drift: { paper:'#e2e8dc', ink:'#233842', accent:'#507f80', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  ownpace: { paper:'#e9eed9', ink:'#233c38', accent:'#a95535', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  fixedprofile: { paper:'#eadcc1', ink:'#3a322d', accent:'#987345', x:30, y:108, w:1020, h:717, composition:[[55,853,970,64,2],[55,1029,970,36,3],[55,44,970],[[25,103,1030,727]]] },
  identitycloset: { paper:'#dcd1ec', ink:'#25263e', accent:'#7455a1', x:47, y:430, w:986, h:734, composition:[[54,120,972,61,2],[55,282,970,35,3],[55,40,970],[[42,425,996,744]]] },
  restartbox: { paper:'#f8dfab', ink:'#303144', accent:'#a83d45', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  comfortcage: { paper:'#ece2c9', ink:'#3a3530', accent:'#8c6045', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  loadinglife: { paper:'#eff1ca', ink:'#253b32', accent:'#a64d2f', x:30, y:108, w:1020, h:717, composition:[[55,853,970,64,2],[55,1029,970,36,3],[55,44,970],[[25,103,1030,727]]] },
  searchplease: { paper:'#e8e4d9', ink:'#2e3142', accent:'#975827', x:47, y:430, w:986, h:734, composition:[[54,120,972,61,2],[55,282,970,35,3],[55,40,970],[[42,425,996,744]]] },
  unknownunknown: { paper:'#d9e7c9', ink:'#1d3731', accent:'#a35b24', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  scripted: { paper:'#efe1d4', ink:'#3a2632', accent:'#94533e', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  borrowedworld: { paper:'#e6e5d0', ink:'#203c36', accent:'#8f6134', x:30, y:108, w:1020, h:717, composition:[[55,853,970,64,2],[55,1029,970,36,3],[55,44,970],[[25,103,1030,727]]] },
  nowclock: { paper:'#f8ddb1', ink:'#392e2c', accent:'#b75627', x:47, y:430, w:986, h:734, composition:[[54,120,972,61,2],[55,282,970,35,3],[55,40,970],[[42,425,996,744]]] },
  voidreview: { paper:'#f1eee3', ink:'#292c32', accent:'#6f7277', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  lasttrain: { paper:'#f8d99f', ink:'#252842', accent:'#ae3f40', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  oneshot: { paper:'#202c38', ink:'#eef1dd', accent:'#8bb3b5', x:30, y:108, w:1020, h:717, composition:[[55,853,970,64,2],[55,1029,970,36,3],[55,44,970],[[25,103,1030,727]]] },
  escapehatch: { paper:'#f8edb9', ink:'#26352a', accent:'#b32d39', x:47, y:430, w:986, h:734, composition:[[54,120,972,61,2],[55,282,970,35,3],[55,40,970],[[42,425,996,744]]] },
  revision: { paper:'#ebe0d2', ink:'#3c2325', accent:'#b03b36', x:48, y:334, w:984, h:676, composition:[[54,150,972,65,2],[55,1050,970,36,3],[55,44,970],[[43,330,994,684]]] },
  reroute: { paper:'#e4e0c9', ink:'#1b332e', accent:'#a43c2e', x:38, y:105, w:1004, h:735, composition:[[52,882,976,65,2],[54,1054,972,37,3],[54,46,972],[[35,101,1010,745]]] },
  crackcast: { paper:'#293748', ink:'#edf6f5', accent:'#afd6e0', x:294,y:114,w:748,h:996, composition: [[44, 390, 253, 60, 5], [48, 804, 245, 32, 7], [42, 142, 250], []] },
  hotmic: { paper:'#d5ecf0', ink:'#18344a', accent:'#ba3633', x:48,y:367,w:984,h:614, composition: [[52, 124, 978, 87, 2], [59, 1051, 961, 36, 2], [52, 54, 963], []] },
  evidenceheat: { paper:'#f2e3d4', ink:'#362029', accent:'#a42b32', x:38,y:210,w:1002,h:831, composition: [[62, 117, 947, 72, 2], [61, 1078, 952, 34, 3], [63, 54, 943], [[41, 1042, 997, 155]]] },
  sunsetstall: { paper:'#f4d6be', ink:'#36263d', accent:'#b44662', x:0,y:115,w:1080,h:789, composition: [[61, 924, 943, 69, 2], [65, 1090, 947, 34, 2], [58, 56, 956], []] },
  reactionmask: { paper:'#fde0d0', ink:'#391f38', accent:'#a74069', x:159,y:165,w:765,h:812, composition: [[58, 1010, 960, 63, 2], [62, 1137, 952, 32, 2], [64, 68, 950], []] },
  rapidreply: { paper:'#edf4db', ink:'#193330', accent:'#498c63', x:0,y:361,w:1080,h:613, composition: [[76, 133, 955, 73, 2], [67, 1041, 961, 37, 2], [67, 51, 950], [[55, 975, 970, 201]]] },
  switchboard: { paper:'#2a1830', ink:'#ffedd6', accent:'#f6a77c', x:300,y:135,w:733,h:927, composition: [[66, 120, 221, 56, 5], [62, 1035, 939, 38, 2], [55, 59, 952], []] },
  threadwall: { paper:'#f2e4cf', ink:'#2f272c', accent:'#b43255', x:40,y:270,w:1000,h:685, composition: [[52, 90, 975, 74, 2], [65, 1040, 952, 36, 2], [54, 39, 968], []] },
  wreckreport: { paper:'#f8dd49', ink:'#271e26', accent:'#a72938', x:93, y:130, w:900, h:797, composition: [[59, 948, 954, 65, 2], [62, 1102, 940, 32, 2], [59, 54, 949], [[50, 120, 980, 818]]] },
  rewind: { paper:'#f0d8bc', ink:'#322132', accent:'#83485c', x:0, y:330, w:1080, h:638, composition: [[63, 139, 944, 73, 2], [67, 1014, 946, 41, 3], [65, 57, 950], []] },
  radar: { paper:'#172431', ink:'#e9efda', accent:'#c6e37a', x:331, y:151, w:705, h:953, composition: [[45, 300, 280, 60, 4], [49, 714, 265, 34, 6], [48, 166, 272], [[37, 141, 292, 992]]] },
  lifeboat: { paper:'#cfebe2', ink:'#123842', accent:'#705c4c', x:0, y:205, w:1080, h:700, composition: [[55, 100, 947, 65, 2], [65, 1010, 945, 41, 3], [64, 42, 938], []] },
  constellation: { paper:'#212339', ink:'#ffedca', accent:'#e6b579', x:47, y:255, w:987, h:754, composition: [[54, 129, 972, 72, 2], [65, 1070, 955, 37, 2], [58, 55, 939], []] },
  profiletriptych: { paper:'#eee4f0', ink:'#2a2035', accent:'#a14b70', x:0, y:334, w:1080, h:695, composition: [[58, 138, 965, 72, 2], [58, 1053, 964, 36, 2], [56, 58, 969], []] },
  waterline: { paper:'#132c35', ink:'#e3f5eb', accent:'#9accb8', x:310, y:165, w:731, h:855, composition: [[43, 290, 255, 51, 5], [65, 1067, 929, 34, 3], [57, 73, 952], []] },
  weathercard: { paper:'#ffe788', ink:'#172e53', accent:'#415eaf', x:0, y:415, w:1080, h:587, composition: [[72, 159, 943, 86, 2], [68, 1030, 947, 35, 2], [69, 61, 927], []] },
  openingnight: { paper:'#351e28', ink:'#f6e5de', accent:'#eaa39b', x:22, y:76, w:713, h:1110, composition: [[745, 310, 290, 61, 5], [745, 819, 288, 31, 6], [737, 135, 304], []] },
  softfocus: { paper:'#daeedc', ink:'#253132', accent:'#926080', x:182, y:279, w:824, h:806, composition: [[52, 110, 905, 73, 2], [80, 1090, 900, 35, 2], [59, 55, 950], [[156, 252, 868, 785]]] },
  blueprint: { paper:'#12417d', ink:'#f1f6f8', accent:'#9ecdeb', x:0, y:314, w:1080, h:645, composition: [[67, 133, 947, 69, 2], [70, 1030, 942, 36, 2], [70, 55, 940], [[34, 41, 1012, 1150]]] },
  graphite: { paper:'#23252c', ink:'#eee6d0', accent:'#b0a6a1', x:120, y:78, w:829, h:947, composition: [[74, 945, 917, 65, 2], [78, 1090, 920, 35, 2], [75, 59, 901], []] },
  uncharted: { paper:'#efe9d7', ink:'#202d50', accent:'#a53337', x:387, y:115, w:660, h:1050, composition: [[54, 260, 305, 60, 5], [56, 700, 301, 33, 6], [55, 150, 300], [[34, 122, 340, 963]]] },
  cutline: { paper:'#f4f1e8', ink:'#252724', accent:'#aa2d24', x:0, y:489, w:1080, h:600, composition: [[54, 155, 972, 86, 2], [57, 376, 970, 38, 2], [55, 64, 970], []] },
  museum: { paper:'#ece7da', ink:'#242e36', accent:'#425b60', x:45, y:135, w:990, h:692, composition: [[85, 913, 440, 54, 3], [580, 937, 414, 34, 5], [54, 59, 971], [[44, 878, 992, 298]]] },
  giftbox: { paper:'#f8d3e4', ink:'#311a3e', accent:'#9b2074', x:176, y:200, w:728, h:705, composition: [[100, 923, 880, 68, 2], [100, 1100, 880, 35, 2], [100, 94, 880], [[42, 48, 996, 1142]]] },
  brunch: { paper:'#fff3e1', ink:'#351f1b', accent:'#a93223', x:45, y:118, w:624, h:1070, composition: [[684, 248, 347, 54, 5], [684, 715, 347, 32, 6], [690, 132, 338], [[674, 105, 385, 1005]]] },
  threadroll: { paper:'#ebe6d3', ink:'#303c34', accent:'#8a6248', x:30, y:128, w:1020, h:757, artFirst:true },
  repostmill: { paper:'#d7e6dc', ink:'#21342f', accent:'#466960', x:10, y:333, w:1060, h:750 },
  ledger: { paper:'#f3e9cf', ink:'#343c32', accent:'#61735b', x:64, y:129, w:952, h:752, artFirst:true },
  catalog: { paper:'#dae9d9', ink:'#223c34', accent:'#497969', x:24, y:130, w:1032, h:755, artFirst:true },
  credit: { paper:'#e7eccf', ink:'#283b36', accent:'#587056', x:60, y:334, w:960, h:740 },
  vault: { paper:'#202b43', ink:'#e7eef6', accent:'#9ab6d9', x:30, y:130, w:1020, h:756, artFirst:true },
  offers: { paper:'#e5e9dd', ink:'#333a30', accent:'#725e40', x:63, y:331, w:954, h:754 },
  disinterest: { paper:'#243039', ink:'#f2eade', accent:'#dab476', x:48, y:333, w:984, h:750 },
  solocam: { paper:'#e4e1ee', ink:'#383044', accent:'#795c8f', x:31, y:138, w:1018, h:751, artFirst:true },
  allclear: { paper:'#edead7', ink:'#2d3832', accent:'#6c7d64', x:58, y:132, w:964, h:753, artFirst:true },
  barometer: { paper:'#203038', ink:'#edf1e6', accent:'#8cbea8', x:47, y:337, w:986, h:735 },
  darkroom: { paper:'#e6dce6', ink:'#362c3c', accent:'#87536a', x:25, y:132, w:1030, h:752, artFirst:true },
  erasure: { paper:'#efdfd0', ink:'#383547', accent:'#825d77', x:72, y:337, w:936, h:752 },
  scorecard: { paper:'#dedfea', ink:'#282841', accent:'#594d83', x:55, y:132, w:970, h:758, artFirst:true },
  boundary: { paper:'#e9eddf', ink:'#26342d', accent:'#556b53', x:62, y:335, w:956, h:736 },
  fossil: { paper:'#eee0c0', ink:'#302a29', accent:'#6f5142', x:68, y:126, w:944, h:760, artFirst:true },
  bunker: { paper:'#24313c', ink:'#f7ebd1', accent:'#d9a45f', x:28, y:125, w:1024, h:757, artFirst:true },
  redaction: { paper:'#ede1d6', ink:'#2e2229', accent:'#952f47', x:72, y:330, w:936, h:754 },
  monitoring: { paper:'#182b31', ink:'#edf3df', accent:'#86cbb5', x:0, y:335, w:1080, h:750 },
  sightings: { paper:'#1c2b3d', ink:'#e5edf0', accent:'#80b8c7', x:32, y:138, w:1016, h:750, artFirst:true },
  windowdisplay: { paper:'#e3eddd', ink:'#17322d', accent:'#376d61', x:58, y:130, w:964, h:752, artFirst:true },
  lanyard: { paper:'#e9e4f8', ink:'#221b41', accent:'#643180', x:78, y:344, w:924, h:740 },
  highlight: { paper:'#152735', ink:'#fff2d3', accent:'#efb64d', x:16, y:131, w:1048, h:752, artFirst:true },
  counter: { paper:'#252045', ink:'#fff1df', accent:'#f79aa7', x:40, y:345, w:1000, h:735 },
  acceptance: { paper:'#f4dfd2', ink:'#3d2237', accent:'#8c3953', x:76, y:113, w:928, h:770, artFirst:true },
  laughtrack: { paper:'#fcefba', ink:'#282047', accent:'#a13273', x:20, y:126, w:1040, h:758, artFirst:true },
  tierlist: { paper:'#f2dfb6', ink:'#311d33', accent:'#774365', x:80, y:340, w:920, h:738 },
  retail: { paper:'#ffe3ce', ink:'#351c24', accent:'#a4293e', x:34, y:146, w:1012, h:725, artFirst:true },
  schedule: { paper:'#dceab4', ink:'#142446', accent:'#385371', x:30, y:334, w:1020, h:750 },
  charger: { paper:'#e4f1eb', ink:'#132c35', accent:'#a94725', x:70, y:340, w:940, h:735 },
  billboard: { paper:'#291634', ink:'#fff2d8', accent:'#f6bb51', x:0, y:130, w:1080, h:755, artFirst:true },
  verdict: { paper:'#f3e5ce', ink:'#241815', accent:'#9d2523', x:86, y:338, w:908, h:744 },
  quotes: { paper:'#eac972', ink:'#231711', accent:'#992a24', x:28, y:147, w:1024, h:690, artFirst:true },
  dispatch: { paper:'#a62321', ink:'#fff0d8', accent:'#211612', x:0, y:333, w:1080, h:759 },
  receipts: { paper:'#e8d4b8', ink:'#281c16', accent:'#842922', x:64, y:120, w:952, h:774, artFirst:true },
  boycott: { paper:'#191715', ink:'#fff2d9', accent:'#db5a4b', x:0, y:314, w:1080, h:770 },
  admissions: { paper:'#e9d8bd', ink:'#301919', accent:'#81262d', x:90, y:315, w:900, h:765 },
  broadcast: { paper:'#f3e8cd', ink:'#25201c', accent:'#a52921', x:36, y:125, w:1008, h:763, artFirst:true },
  bluff: { paper:'#ede0d2', ink:'#282322', accent:'#962c24', x:48, y:305, w:984, h:775 },
  proof: { paper:'#eee9d8', ink:'#231f1d', accent:'#a12d25', x:48, y:278, w:984, h:620, artFirst:true },
};

function drawComposition(ctx, art, edition, { masthead, name, roast, copy, mode, locale, n }) {
  const { paper, ink, accent, x, y, w, h, composition } = edition;
  const [title, verdict, header, frames] = composition;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.textBaseline = 'top';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  for (const frame of frames) ctx.strokeRect(...frame);
  const scale = Math.min(w / art.naturalWidth, h / art.naturalHeight);
  const dw = art.naturalWidth * scale;
  const dh = art.naturalHeight * scale;
  ctx.drawImage(art, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.fillStyle = accent;
  ctx.font = '800 26px monospace';
  ctx.fillText(masthead, ...header);
  for (const [value, [left, top, width, size, maxLines]] of [[name, title], [roast, verdict]]) {
    textBlock(ctx, value, { x:left, y:top, width, size, min:Math.max(24, size - 20), maxLines, color:ink, weight:800, locale });
  }
  ctx.fillStyle = accent;
  ctx.fillRect(48, 1220, 984, 3);
  textBlock(ctx, 'AuraCheck  /  AC-' + n.padStart(3, '0'), { x:48, y:1240, width:984, size:28, min:24, maxLines:1, color:ink, weight:850, locale });
  textBlock(ctx, copy[mode] || copy.text, { x:48, y:1283, width:984, size:25, min:21, maxLines:1, color:ink, weight:700, locale });
}

function drawEdition(ctx, art, { edition, masthead, name, roast, copy, mode, locale, n }) {
  const { paper, ink, accent, x, y, w, h, artFirst } = EDITIONS[edition];
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.textBaseline = 'top';
  ctx.fillStyle = ink;
  ctx.font = '900 43px system-ui, sans-serif';
  ctx.fillText(masthead, 54, 44, 780);
  ctx.textAlign = 'right';
  ctx.font = '800 26px monospace';
  ctx.fillText('AC-' + n.padStart(3, '0'), 1026, 55);
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.fillRect(54, 109, 972, ['dispatch', 'broadcast', 'billboard', 'laughtrack', 'highlight', 'sightings', 'bunker', 'solocam', 'disinterest', 'catalog', 'repostmill'].includes(edition) ? 10 : 4);
  if (edition === 'proof') {
    ctx.font = '800 25px monospace';
    ctx.fillText('01  INPUT', 55, 176);
    ctx.textAlign = 'right';
    ctx.fillText('02  REBUTTAL', 1025, 176);
    ctx.textAlign = 'left';
    ctx.fillRect(220, 192, 560, 3);
  }
  const scale = Math.min(w / art.naturalWidth, h / art.naturalHeight);
  const dw = art.naturalWidth * scale;
  const dh = art.naturalHeight * scale;
  const left = x + (w - dw) / 2;
  const top = y + (h - dh) / 2;
  if (edition === 'quotes') ctx.fillRect(left + 14, top + 14, dw, dh);
  ctx.drawImage(art, left, top, dw, dh);
  if (['verdict', 'admissions', 'charger', 'tierlist', 'acceptance', 'lanyard', 'windowdisplay', 'boundary', 'erasure', 'darkroom', 'offers', 'credit', 'ledger'].includes(edition)) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(left - 12, top - 8, dw + 24, dh + 16);
  }
  if (edition === 'receipts' || edition === 'broadcast') {
    ctx.fillStyle = accent;
    ctx.fillRect(54, 896, 972, edition === 'receipts' ? 3 : 8);
  }
  textBlock(ctx, name, { x:54, y:artFirst ? 914 : 164, width:972, size:artFirst ? 63 : 78, min:44, maxLines:2, color:ink, weight:900, locale });
  textBlock(ctx, roast, { x:54, y:artFirst ? 1080 : 1111, width:972, size:35, min:27, maxLines:2, color:ink, weight:750, locale });
  ctx.fillStyle = ink;
  ctx.fillRect(0, 1215, 1080, 135);
  textBlock(ctx, copy[mode] || copy.text, { x:54, y:1232, width:972, size:27, min:21, maxLines:1, color:paper, weight:800, locale });
  textBlock(ctx, 'AuraCheck · ' + copy.cue, { x:54, y:1274, width:972, size:30, min:23, maxLines:1, color:paper, weight:800, locale });
}

async function loadArt(artUrl, family) {
  const img = new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>{img.onerror=reject;img.src='/assets/zine/'+family+'.svg';};img.src=artUrl;});
  return img;
}
function drawCaseReport(ctx, artworks, names, { title, roast, locale, number }) {
  const paper = '#eee6d1', ink = '#20221e', red = '#862a28';
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(35, 35, 1010, 1280);
  ctx.textBaseline = 'top';
  textBlock(ctx, title, { x:75, y:73, width:930, size:54, min:35, maxLines:2, color:ink, weight:900, locale });
  ctx.fillStyle = red;
  ctx.fillRect(75, 216, 930, 6);
  const width = artworks.length === 2 ? 445 : 930;
  artworks.forEach((art, i) => {
    const x = 75 + i * 485;
    const scale = Math.min(width / art.naturalWidth, 620 / art.naturalHeight);
    const w = art.naturalWidth * scale, h = art.naturalHeight * scale;
    ctx.drawImage(art, x + (width - w) / 2, 245 + (620 - h) / 2, w, h);
    textBlock(ctx, names[i], { x, y:883, width, size:artworks.length === 2 ? 43 : 62, min:32, maxLines:2, color:ink, weight:900, locale });
  });
  ctx.fillStyle = red;
  ctx.fillRect(75, 1035, 930, 4);
  textBlock(ctx, roast, { x:75, y:1063, width:930, size:39, min:28, maxLines:3, color:ink, weight:750, locale });
  textBlock(ctx, number ? 'AuraCheck   /   AC-' + number.padStart(3, '0') : 'AuraCheck', { x:75, y:1254, width:930, size:28, min:24, maxLines:1, color:red, weight:850, locale });
}

export async function makeAuraCard({ name, roast, type, family, mode, locale, artUrl, edition, masthead, secondArtUrl, secondName, format }) {
  const copy = LABELS[locale] || LABELS.en;
  family = Object.hasOwn(PALETTES, family) ? family : 'ghost';
  const [field,ink,accent] = PALETTES[family];
  const canvas = document.createElement('canvas'); canvas.width=1080; canvas.height=1350;
  const ctx=canvas.getContext('2d',{alpha:false}); if(!ctx) throw new Error('Canvas unavailable');
  const n=String(type).padStart(2,'0');
  try {
    const art=await loadArt(artUrl, family);
    if (secondArtUrl || format === 'report') {
      const artworks = secondArtUrl ? [art, await loadArt(secondArtUrl, family)] : [art];
      const title = secondArtUrl ? masthead : ({ ko: '인터넷 인간 감정서', en: 'Internet Persona Case Report', ja: 'インターネット人間鑑定書', 'zh-CN': '互联网人类鉴定书', 'zh-TW': '網路人類鑑定書' }[locale] || 'AuraCheck');
      drawCaseReport(ctx, artworks, [name, secondName], { title, roast, locale, number: secondArtUrl ? undefined : n });
    } else if (Object.hasOwn(EDITIONS, edition)) {
      const content = { edition, masthead, name, roast, copy, mode, locale, n };
      const style = EDITIONS[edition];
      if (style.composition) drawComposition(ctx, art, style, content);
      else drawEdition(ctx, art, content);
    } else {
      ctx.fillStyle=field;ctx.fillRect(0,0,1080,1350);
      ctx.fillStyle=ink;ctx.fillRect(0,0,1080,118);
      ctx.textBaseline='top';ctx.fillStyle=field;ctx.font='900 48px system-ui,sans-serif';ctx.fillText('AuraCheck',48,28);
      ctx.textAlign='right';ctx.font='700 25px monospace';ctx.fillText('CASE FILE / '+n,1032,44);ctx.textAlign='left';
      const titleY=164;
      ctx.fillStyle=ink;ctx.font='700 28px monospace';ctx.fillText('SPECIMEN '+n+' / 100',54,titleY-30);
      textBlock(ctx,name,{x:52,y:titleY+8,width:975,size:76,min:48,maxLines:3,color:ink,weight:900,locale});
      const artWidth=790;
      const scale=Math.min(artWidth/art.naturalWidth,570/art.naturalHeight);
      const dw=art.naturalWidth*scale,dh=art.naturalHeight*scale;
      ctx.drawImage(art,(1080-dw)/2,432+(570-dh)/2,dw,dh);
      ctx.fillStyle=accent;ctx.fillRect(52,1011,976,4);
      ctx.save();ctx.translate(938,956);ctx.rotate(-.11);ctx.fillStyle=field;ctx.fillRect(-86,-23,172,46);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(-86,-23,172,46);ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='900 23px monospace';ctx.fillText('FILED '+n,0,-13);ctx.restore();
      textBlock(ctx,roast,{x:53,y:1030,width:974,size:39,min:27,maxLines:3,color:ink,weight:700,locale});
      ctx.fillStyle=ink;ctx.fillRect(0,1215,1080,135);
      textBlock(ctx,copy[mode]||copy.text,{x:53,y:1233,width:974,size:26,min:22,maxLines:1,color:field,weight:800,locale});
      textBlock(ctx,copy.cue,{x:53,y:1273,width:974,size:31,min:24,maxLines:1,color:field,weight:800,locale});
    }
    return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG creation failed')),'image/png'));
  } finally {canvas.width=canvas.height=1;}
}
