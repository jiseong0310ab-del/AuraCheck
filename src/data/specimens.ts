import type { Locale } from '../lib/locale';

type FieldNotes = {
  verdict: string;
  observation: string;
  habitat: string;
  reaction: string;
  alias: string;
};

type Specimen = {
  edition: string;
  masthead: string;
  notes: Record<Locale, FieldNotes>;
};

export const specimens: Partial<Record<number, Specimen>> = {
  2: {
    edition: 'verdict',
    masthead: 'REPLY COURT',
    notes: {
      ko: { verdict: '상대는 이미 로그아웃. 승소문만 세 번째 게시.', observation: '마지막 답글을 달고 승소 판결문을 셀프로 발행한다.', habitat: '새 답글이 끊긴 인용 스레드', reaction: '저쪽은 저녁 먹으러 간 거 아님?', alias: '리플 소액재판소장' },
      en: { verdict: 'The other account logged off. The victory thread is on part three.', observation: 'Files a victory thread as soon as the replies stop.', habitat: 'A quote thread everyone else left at lunch', reaction: 'Pretty sure they just went to get fries.', alias: 'Small Replies Court Judge' },
      ja: { verdict: '相手はもう離脱。勝訴報告だけ三本目。', observation: '返信が止まった瞬間、自分で勝訴報告を出す。', habitat: 'とっくに人がはけた引用欄', reaction: '相手、普通にご飯行っただけでは？', alias: 'リプ欄簡裁の裁判長' },
    },
  },
  8: {
    edition: 'quotes',
    masthead: 'QUOTE POST EXTRA',
    notes: {
      ko: { verdict: '떡밥 던짐. 인용 터짐. 이제부터 공론장이라고 함.', observation: '가장 불탈 문장을 올린 뒤 반응을 여론 조사라고 부른다.', habitat: '인용RT 알림 탭', reaction: '너 지금 알림 보면서 웃고 있지.', alias: '인용란 떡밥 낚시꾼' },
      en: { verdict: 'Posts bait. Gets ratioed. Thanks everyone for the discourse.', observation: 'Screenshots the quote tweets as proof the experiment worked.', habitat: 'The notifications tab of a certified bait post', reaction: 'You had that “food for thought” reply in drafts.', alias: 'Discourse Bait Shop' },
      ja: { verdict: '燃料投下。引リツ殺到。「議論のきっかけになれば」。', observation: '荒れた引リツをスクショして「有意義だった」と報告する。', habitat: '燃料を投下した直後の通知欄', reaction: 'その「問題提起です」、下書きに入ってたでしょ。', alias: '引リツ釣り堀の店主' },
    },
  },
  23: {
    edition: 'dispatch',
    masthead: 'REPLY SECTION',
    notes: {
      ko: { verdict: '본진 없음. 전쟁터 무한.', observation: '논쟁이 없는 날에는 검색창에서 직접 전선을 찾는다.', habitat: '남의 리플창과 그 아래 접힌 답글', reaction: '아 또 시작했다.', alias: '남의 리플창 당직자' },
      en: { verdict: 'No home feed. Always on the reply front.', observation: 'When the mutuals are quiet, searches for a fresh argument to clock into.', habitat: 'Someone else’s thread, under Show more replies', reaction: 'Every time I open the replies, there you are.', alias: 'Reply Section Night Shift' },
      ja: { verdict: '自分のTLは留守。リプ欄だけ全戦線に出勤。', observation: '相互が静かな日は検索欄から新しい戦場へ向かう。', habitat: '他人のリプ欄の「返信をさらに表示」', reaction: 'またこの人いる。', alias: 'よそのリプ欄の夜勤担当' },
    },
  },
  36: {
    edition: 'receipts',
    masthead: 'RECEIPTS DEPARTMENT',
    notes: {
      ko: { verdict: '“괜찮아ㅋㅋ”라고 답장하고 증거 폴더를 만들었다.', observation: '상대가 삭제하기 전에 스크린샷을 날짜순으로 저장한다.', habitat: '진작 끝난 인용RT 밑, 새로 달린 캡처', reaction: '그 캡처를 3년 동안 갖고 있었어?', alias: '괜찮아 폴더 관리자' },
      en: { verdict: 'Replied “lol all good.” Filed the receipt under Q3.', observation: 'Keeps a timestamped screenshot for the apology thread of 2029.', habitat: 'The receipts under an ancient quote tweet', reaction: 'Wait, you still had that screenshot?', alias: 'Soft Block Records Clerk' },
      ja: { verdict: '「全然大丈夫w」と返信。スクショは年度別に保存。', observation: 'ツイ消しより先に日付つきで保存する。', habitat: '何年も前の引リツに貼られた魚拓', reaction: 'そのスクショ、まだ持ってたんだ。', alias: '大丈夫フォルダ管理人' },
    },
  },
  42: {
    edition: 'boycott',
    masthead: 'ANTI-TREND TIMES',
    notes: {
      ko: { verdict: '유행은 안 따라간다. 안 따라갈 유행은 매일 확인한다.', observation: '실트에 새 키워드가 뜨면 안 볼 이유부터 인용한다.', habitat: '실시간 트렌드 바로 밑의 불참 선언', reaction: '이제 안 보는 사람이 더 많아.', alias: '유행 불참 총무' },
      en: { verdict: 'Doesn’t do trends. Checks the trends tab to see what to skip.', observation: 'Quote tweets every viral format to announce they’re sitting it out.', habitat: 'A matching crowd of “am I the only one?” posts', reaction: 'Congrats, skipping it is the trend now.', alias: 'Trends Tab Boycott Captain' },
      ja: { verdict: '流行には乗らない。乗らない流行は毎朝チェック。', observation: '話題のネタを引リツして、今回も不参加を表明。', habitat: 'トレンド欄のすぐ下にある逆張り報告', reaction: 'その逆張り、もう流行ってるよ。', alias: '不参加界隈の幹事' },
    },
  },
  47: {
    edition: 'admissions',
    masthead: 'TIMELINE ADMISSIONS',
    notes: {
      ko: { verdict: '“요즘 사람들은 다 똑같아.” 같은 앱, 같은 실트, 같은 시간에 썼다.', observation: '타임라인을 내려다보는 글을 타임라인에 올린다.', habitat: '대중이 모르는 대중문화 명작 스레드', reaction: '우리 같은 계정 팔로우하잖아.', alias: '타임라인 귀빈석 심사위원' },
      en: { verdict: '“The timeline has no taste,” posted to the timeline at peak hours.', observation: 'Turns a shared niche interest into an admissions interview.', habitat: 'An “if you know, you know” post with 40K likes', reaction: 'We have the exact same mutuals.', alias: 'Mutuals Admissions Officer' },
      ja: { verdict: '「最近の人はみんな同じ」と、同じ時間に同じTLで投稿。', observation: '界隈の外にいるつもりで、界隈の定番ネタを引用する。', habitat: '「わかる人だけわかればいい」系のバズ投稿', reaction: '相互、ほぼかぶってるよ。', alias: '界隈の入場審査員' },
    },
  },
  49: {
    edition: 'broadcast',
    masthead: 'ABSOLUTELY CERTAIN NEWS',
    notes: {
      ko: { verdict: '비 맞으면서 맑음 속보. 정정은 조금 더 큰 글씨로 맑음.', observation: '반례가 올라올 때마다 원래 주장을 굵게 다시 쓴다.', habitat: '“이건 무조건임”으로 시작하는 속보 스레드', reaction: '지금 우산 쓰고 있잖아.', alias: '확신예보 캐스터' },
      en: { verdict: 'On air in a downpour, doubling down on clear skies.', observation: 'Pins the original take the minute a correction rolls in.', habitat: 'A breaking news thread sourced to “trust me”', reaction: 'Can we get a camera angle on the umbrella?', alias: 'Chief Certainty Correspondent' },
      ja: { verdict: 'ずぶ濡れで「快晴です」。訂正も太字で「快晴」。', observation: 'リプで訂正されるたびに元の断言を固定し直す。', habitat: '「絶対こうなる」で始まる速報ツリー', reaction: 'その傘、放送に映ってるよ。', alias: '断言気象キャスター' },
    },
  },
  76: {
    edition: 'proof',
    masthead: 'EXHIBIT A / REBUTTAL',
    notes: {
      ko: { verdict: '상대는 취향을 말했고, 이쪽은 반박 슬라이드 48장을 열었다.', observation: '민초 얘기에 전제 세 개와 참고 문헌을 붙인다.', habitat: '“논리적으로 보면”으로 시작하는 장문 답글', reaction: '난 그냥 바닐라 먹는다고 했어.', alias: '취향 반박 발표자' },
      en: { verdict: '“I like vanilla” just got a 48-slide rebuttal.', observation: 'Cites sources in the replies to an ice cream tier list.', habitat: 'A “let’s unpack this” thread with numbered exhibits', reaction: 'I only asked what flavor you wanted.', alias: 'Peer Reviewer of Your Ice Cream Order' },
      ja: { verdict: '「バニラ派です」に反論スライド48枚。', observation: 'チョコミントの好みに前提三つと参考文献を付ける。', habitat: '「論理的に言うと」で始まる長文リプ', reaction: '好きな味を聞いただけなんだけど。', alias: 'アイスの好み査読係' },
    },
  },
  83: {
    edition: 'bluff',
    masthead: 'ASK ME ALMOST ANYTHING',
    notes: {
      ko: { verdict: '모든 분야 문의 환영. 추가 질문부터는 담당자 부재.', observation: '전문 용어 하나를 던지고 출처를 묻는 리플에는 잠수한다.', habitat: '처음 보는 분야의 첫 번째 인용RT', reaction: '그래서 그 논문 제목이 뭔데?', alias: '한 줄짜리 전문가' },
      en: { verdict: 'Ask me anything. One question per topic, please.', observation: 'Knows the headline cold and vanishes at “link the study?”', habitat: 'The first quote tweet under a story they just skimmed', reaction: 'Cool, which paper was that?', alias: 'One-Question Expert' },
      ja: { verdict: '何でも聞いてください。各分野、一問まで。', observation: '専門用語だけ置いて、出典を聞かれたら浮上しない。', habitat: '初見ジャンルのニュースについた一番乗りの引リツ', reaction: 'で、その論文のタイトルは？', alias: '一問限定の専門家' },
    },
  },
};

export const fieldLabels = {
  ko: { title: '감정소 관찰 기록', alias: '별칭', observation: '대표 관찰 행동', habitat: '주요 출몰지', reaction: '팔로워 예상 반응' },
  en: { title: 'Bureau field notes', alias: 'Alias', observation: 'Observed in the wild', habitat: 'Usually found', reaction: 'Mutuals say' },
  ja: { title: '鑑定所の観察記録', alias: '通称', observation: '目撃された行動', habitat: 'よくいる場所', reaction: '相互の反応' },
} as const;
