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
  76: {
    edition: 'proof',
    masthead: 'EXHIBIT A / REBUTTAL',
    notes: {
      ko: { verdict: '상대는 취향을 말했고, 이쪽은 반박 슬라이드 48장을 열었다.', observation: '민초 얘기에 전제 세 개와 참고 문헌을 붙인다.', habitat: '“논리적으로 보면”으로 시작하는 장문 답글', reaction: '난 그냥 바닐라 먹는다고 했어.', alias: '취향 반박 발표자' },
      en: { verdict: '“I like vanilla” just got a 48-slide rebuttal.', observation: 'Cites sources in the replies to an ice cream tier list.', habitat: 'A “let’s unpack this” thread with numbered exhibits', reaction: 'I only asked what flavor you wanted.', alias: 'Peer Reviewer of Your Ice Cream Order' },
      ja: { verdict: '「バニラ派です」に反論スライド48枚。', observation: 'チョコミントの好みに前提三つと参考文献を付ける。', habitat: '「論理的に言うと」で始まる長文リプ', reaction: '好きな味を聞いただけなんだけど。', alias: 'アイスの好み査読係' },
    },
  },
};

export const fieldLabels = {
  ko: { title: '감정소 관찰 기록', alias: '별칭', observation: '대표 관찰 행동', habitat: '주요 출몰지', reaction: '팔로워 예상 반응' },
  en: { title: 'Bureau field notes', alias: 'Alias', observation: 'Observed in the wild', habitat: 'Usually found', reaction: 'Mutuals say' },
  ja: { title: '鑑定所の観察記録', alias: '通称', observation: '目撃された行動', habitat: 'よくいる場所', reaction: '相互の反応' },
} as const;
