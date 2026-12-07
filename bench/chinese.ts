import { resolve } from 'node:path';

// Small, authored comparison set for regional copy and code-switching. The
// expanded classifier was designed alongside these examples, so they are not a holdout.
const cases = {
  'zh-CN': [
    [6, '上周有人问论文在哪里，我把原始出处和资料汇总放评论区了。'],
    [9, '打卡第十九天。今天的记录是超市换了入口，回家走了远路。'],
    [21, '转发 @friend: 今晚八点开直播。\n\n转发 @someone: 合集在这里。'],
    [30, '窗户开着，坐了一会儿才去买菜。家里还有两个苹果。'],
    [42, '越火越不想看，这个月那个同款挑战我不跟风。'],
    [46, '全程潜水，翻到了第三版道歉，我就只围观不发言。'],
    [52, '这套先收藏以后再做。早起的计划明天再开始。'],
    [66, '主页随便看，别私信我。不扩列也不互关。'],
    [70, '首页又在聊那场晚会。跟我没关系，我一点都不在意。'],
    [72, '我推出新舞台了！给本命产粮，今晚顺便安利一下我推。'],
    [74, '直接上步骤，先把电源关掉。实测有效，不用重装。'],
    [79, '说句实话，这份失败记录是定时发布的，下单链接就在置顶。'],
    [84, '这是什么梗？真心求问有人能科普吗？'],
    [86, '我偷偷读完了两份教材，补基础的事没晒笔记。'],
    [95, '合作请私信，下单链接在置顶，周末接单排期更新。'],
    [99, '反正走哪算哪。随缘更新，下周想起来再开个坑。'],
  ],
  'zh-TW': [
    [6, '有人敲碗做懶人包，我整理給大家，原始出處放文末。'],
    [9, '打卡第二十天。今天的紀錄是樓下早餐店加了新菜。'],
    [21, '轉貼 @example: 明晚書店有市集。\n\n轉推 @other: 補一下活動流程。'],
    [30, '雨停了就去巷口買晚餐。回來把幾件衣服收一收。'],
    [42, '越紅越不想看。別揪我拍同一支短片，我不跟風啦。'],
    [46, '我就全程潛水，潛水看戲看到最後一份道歉文。'],
    [52, '先收藏以後再看，運動的事明天再開始。'],
    [66, '私訊勿擾。別私訊我，不互追也不交流。'],
    [70, '那個抽票風波跟我沒關係。反正我沒差，真的。'],
    [72, '同擔歡迎！今天給本命產糧，順手推坑我推的新作。'],
    [74, '步驟整理好了，實測有用。先備份，再照這個流程跑。'],
    [79, '老實講，這篇是排程發文的。想試的話下單連結在首頁。'],
    [84, '這是什麼梗？有沒有人能解釋一下？我錯過哪一集了。'],
    [86, '我私下練了半年，最近讀完兩份教學。平常沒發過過程。'],
    [95, '這週接案時程更新。業配合作請私訊，預約諮詢可看自介。'],
    [99, '我還是順其自然。看心情發，月底想到什麼就做什麼。'],
  ],
} as const;
const root = resolve(process.argv[2] ?? new URL('..', import.meta.url).pathname);
const { analyze }: typeof import('../src/lib/analyzer') = await import(resolve(root, 'src/lib/analyzer.ts'));
for (const [locale, suite] of Object.entries(cases)) {
  let top1 = 0, top3 = 0;
  const counts = new Map<number, number>();
  const misses: string[] = [];
  for (const [expected, tweets] of suite) {
    const result = analyze({ username: 'synthetic-case', tweets });
    top1 += Number(result.typeId === expected);
    top3 += Number(result.ranking.slice(0, 3).some(entry => entry.typeId === expected));
    counts.set(result.typeId, (counts.get(result.typeId) ?? 0) + 1);
    if (result.typeId !== expected) misses.push(expected + '→' + result.typeId);
  }
  console.log(JSON.stringify({ locale, cases: suite.length, top1, top3,
    largestShare: Math.max(...counts.values()) / suite.length, misses }));
}
