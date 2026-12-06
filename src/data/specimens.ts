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
  format?: 'svg';
  composed?: true;
  masthead: string;
  notes: Record<Locale, FieldNotes>;
};

export const specimens: Partial<Record<number, Specimen>> = {
  15: {"edition":"dreaminvoice","format":"svg","composed":true,"masthead":"REALITY INVOICE","notes":{"ko":{"verdict":"꿈 이야기에 계산서부터 발행함.","observation":"친구의 이상적인 계획에 곧바로 비용과 확률을 계산한다.","habitat":"꿈과 목표를 이야기하는 스레드","reaction":"그냥 응원해주면 안 돼?","alias":"현실 청구서 발행인"},"en":{"verdict":"Invoices the dream before it even starts.","observation":"Responds to a friend's grand plan with costs and odds.","habitat":"Threads about dreams and ambitions","reaction":"Could you just hype me up for once?","alias":"Reality Invoice Clerk"},"ja":{"verdict":"夢の話にまず請求書を発行。","observation":"相互の理想を聞くと費用と確率を計算する。","habitat":"夢や目標を語るツリー","reaction":"普通に応援してくれない？","alias":"現実請求書の発行係"}}},
  18: {"edition":"selflab","format":"svg","composed":true,"masthead":"SUBJECT: SELF","notes":{"ko":{"verdict":"자기 분석 논문만 4편. 수정 사항 적용은 0건.","observation":"자신의 단점을 정확하게 설명하지만 행동은 그대로 둔다.","habitat":"새벽의 자기객관화 스레드","reaction":"그래서 이제 뭘 바꿀 거야?","alias":"자기 연구소 영구 피실험자"},"en":{"verdict":"Four papers on the self. Zero fixes applied.","observation":"Describes every personal flaw perfectly, then does nothing different.","habitat":"The 2 a.m. self-awareness thread","reaction":"So what are you changing?","alias":"Permanent Subject of the Self Lab"},"ja":{"verdict":"自己分析論文四本。修正適用ゼロ件。","observation":"欠点を正確に説明するが行動は変えない。","habitat":"深夜の自己客観視ツリー","reaction":"で、何を変えるの？","alias":"自己研究所の永久被験者"}}},
  26: {"edition":"heavyword","format":"svg","composed":true,"masthead":"SERIOUS WORDS","notes":{"ko":{"verdict":"문장 무게는 12kg. 내용은 아직 계량 중.","observation":"평범한 일상도 의미심장한 문장과 말줄임표로 포장한다.","habitat":"검은 배경의 짧은 문장 트윗","reaction":"무슨 말인지 한 줄로 부탁.","alias":"진중함 중량 측정 대상"},"en":{"verdict":"Sentence weight: 12 kg. Contents yet to be weighed.","observation":"Wraps ordinary events in solemn wording and dramatic ellipses.","habitat":"A short quote post on a black background","reaction":"Could you say it in one line?","alias":"Heavy Words Weigh-In Subject"},"ja":{"verdict":"文章の重さ12kg。内容は計量中。","observation":"普通の出来事も意味深な言葉と三点リーダで包む。","habitat":"黒背景の短文ポスト","reaction":"一行で何が言いたいか教えて。","alias":"重厚さ計量の対象"}}},
  31: {"edition":"lecturetrap","format":"svg","composed":true,"masthead":"UNREQUESTED LECTURE","notes":{"ko":{"verdict":"질문은 없었으나 강의는 이미 시작함.","observation":"누군가 일상을 올리면 참고로라는 말로 수업을 연다.","habitat":"소소한 트윗에 달린 장문의 설명","reaction":"나 그냥 저녁 먹었다고 했는데?","alias":"참고로대학교 외래교수"},"en":{"verdict":"No question was asked. Class is already in session.","observation":"Turns a casual post into a lecture starting with 'for context'.","habitat":"A long explanatory reply to a mundane post","reaction":"I literally just said I ate dinner.","alias":"Adjunct Professor of For Context"},"ja":{"verdict":"質問なし。講義は既に始まっています。","observation":"相互の日常ポストに「ちなみに」で授業を開講。","habitat":"何気ないポストの長文解説リプ","reaction":"ご飯食べたって言っただけだよ？","alias":"ちなみに大学の非常勤講師"}}},
  32: {"edition":"excusecourt","format":"svg","composed":true,"masthead":"REASONS & ALIBIS","notes":{"ko":{"verdict":"행동은 즉흥. 이유는 사후 논문.","observation":"실수 후에는 모든 선택에 합리적 이유가 있었다고 설명한다.","habitat":"정정 대신 올라오는 해명 스레드","reaction":"그냥 실수했다고 하면 되잖아.","alias":"사후 논리 감정사"},"en":{"verdict":"Action was improvised. The justification has footnotes.","observation":"Explains every mistake as a rational choice after the fact.","habitat":"An explanation thread instead of a correction","reaction":"You can just say you messed up.","alias":"Retrospective Logic Appraiser"},"ja":{"verdict":"行動は即興。理由は事後論文。","observation":"失敗の後にすべて合理的だったと説明する。","habitat":"訂正の代わりに出る釈明ツリー","reaction":"普通にミスって言えばいいじゃん。","alias":"事後論理の鑑定士"}}},
  33: {"edition":"luckmachine","format":"svg","composed":true,"masthead":"LUCK CREDIT OFFICE","notes":{"ko":{"verdict":"남의 성과에서 노력 항목만 삭제됨.","observation":"성공 소식을 보면 축하하기 전에 운이 좋았다고 말한다.","habitat":"합격·취업·성과 인증 밑의 리플","reaction":"축하부터 해줄 수는 없어?","alias":"행운 공제 담당관"},"en":{"verdict":"Deletes the effort line from other people's wins.","observation":"Credits luck before congratulating a mutual.","habitat":"Replies under an acceptance or career announcement","reaction":"Can you say congrats first?","alias":"Luck Deduction Officer"},"ja":{"verdict":"他人の成果から努力欄だけ削除。","observation":"成功報告におめでとうより先に「運がいいね」。","habitat":"合格・就職・達成報告のリプ","reaction":"まずおめでとうでよくない？","alias":"幸運控除の担当官"}}},
  35: {"edition":"unseenaward","format":"svg","composed":true,"masthead":"UNRECOGNIZED GENIUS","notes":{"ko":{"verdict":"관객 없음. 시상식은 예정대로 진행.","observation":"세상이 자신의 가치를 몰라준다는 게시물을 반복한다.","habitat":"팔로워가 조용한 밤의 재능 선언","reaction":"일단 결과물 하나 보여줘.","alias":"셀프 미발견 천재상 수상자"},"en":{"verdict":"No audience. The awards ceremony proceeds.","observation":"Keeps posting that the world hasn't recognized their talent.","habitat":"A late-night declaration of undiscovered genius","reaction":"Show us something you made first.","alias":"Self-Awarded Undiscovered Genius"},"ja":{"verdict":"観客ゼロ。授賞式は予定通り開催。","observation":"世間が自分の価値を知らないと何度も投稿。","habitat":"相互が静かな夜の才能宣言","reaction":"まず何か作ったもの見せて。","alias":"未発見天才賞のセルフ受賞者"}}},
  50: {"edition":"maybeweather","format":"svg","composed":true,"masthead":"MAYBE FORECAST","notes":{"ko":{"verdict":"본인 의견의 신뢰구간은 항상 미정.","observation":"문장 끝마다 것 같아요를 붙여 자기 생각도 유보한다.","habitat":"조심스럽게 시작하는 모든 리플","reaction":"그냥 네 의견이라고 해도 돼.","alias":"의견 예보 불확실성 담당"},"en":{"verdict":"Confidence interval: permanently undetermined.","observation":"Adds 'I think, maybe' to every opinion until none remains.","habitat":"Every cautiously worded reply","reaction":"You're allowed to have an opinion.","alias":"Opinion Uncertainty Forecaster"},"ja":{"verdict":"自分の意見の信頼区間は常に未確定。","observation":"「かも」「気がする」を付けて意見を保留する。","habitat":"慎重に始まるあらゆるリプ","reaction":"君の意見として言っていいよ。","alias":"意見不確実性予報係"}}},
  53: {"edition":"sampleone","format":"svg","composed":true,"masthead":"SAMPLE SIZE: ONE","notes":{"ko":{"verdict":"표본 1개. 결론은 인류 전체.","observation":"자신의 단일 경험을 모든 사람에게 적용하는 법칙으로 발표한다.","habitat":"원래 다 그래로 시작하는 스레드","reaction":"그건 네 경험이잖아.","alias":"단일 표본 학회장"},"en":{"verdict":"Sample size one. Conclusion: everyone.","observation":"Turns one personal anecdote into a universal law.","habitat":"Threads beginning 'people always do this'","reaction":"That's your experience, though.","alias":"Chair of the Single-Sample Society"},"ja":{"verdict":"標本一件。結論は全人類。","observation":"一度の経験を全員に当てはまる法則として発表。","habitat":"「みんなそう」で始まるツリー","reaction":"それ君の経験だよね。","alias":"標本一件学会の会長"}}},
  54: {"edition":"erasedmerit","format":"svg","composed":true,"masthead":"NOTHING SPECIAL","notes":{"ko":{"verdict":"성과 항목은 풍부. 본인이 전부 지워버림.","observation":"경험을 이야기할 때마다 별거 아니라고 축소한다.","habitat":"칭찬을 받은 직후의 답글","reaction":"그건 별거 맞는데.","alias":"자기 이력 삭제 담당"},"en":{"verdict":"Plenty of achievements. Self-redacted every one.","observation":"Downplays real experience whenever someone praises it.","habitat":"Replies immediately after a compliment","reaction":"That's actually a big deal.","alias":"Self-Redaction Officer"},"ja":{"verdict":"実績は十分。本人が全部黒塗りにする。","observation":"経験を褒められるたび「大したことない」と縮める。","habitat":"褒められた直後のリプ","reaction":"いや、それ普通にすごいよ。","alias":"自己経歴の黒塗り係"}}},
  56: {"edition":"futurecity","format":"svg","composed":true,"masthead":"TOMORROW MODEL","notes":{"ko":{"verdict":"미래 도시 모형은 완성. 현재 부지는 공터.","observation":"새로운 목표와 장기 계획을 발표하지만 오늘의 행동은 비어 있다.","habitat":"내년 목표 스레드와 고정글","reaction":"오늘은 뭐 했어?","alias":"미래 도시 모형 건축가"},"en":{"verdict":"The future city model is complete. The site is empty.","observation":"Announces ambitious plans while leaving today's work blank.","habitat":"Next-year goal threads and pinned posts","reaction":"What did you do today?","alias":"Architect of Tomorrow's Model"},"ja":{"verdict":"未来都市の模型は完成。現場は空き地。","observation":"目標と長期計画を発表するが今日の行動は空欄。","habitat":"来年の目標ツリーと固定ポスト","reaction":"今日は何したの？","alias":"未来都市模型の建築家"}}},
  58: {"edition":"highlightedit","format":"svg","composed":true,"masthead":"DELETED SCENES","notes":{"ko":{"verdict":"성공만 상영. 실패 장면은 전부 편집실에.","observation":"실패한 프로젝트는 삭제하고 잘된 순간만 게시한다.","habitat":"성과 하이라이트 모음의 빈 날짜","reaction":"그 사이에 뭘 했는지는?","alias":"인생 하이라이트 편집기사"},"en":{"verdict":"Only the wins made the final cut.","observation":"Deletes failed projects and posts only the successful takes.","habitat":"The missing dates in a highlight reel","reaction":"What happened in between?","alias":"Life Highlight Reel Editor"},"ja":{"verdict":"成功だけ上映。失敗はすべて編集室へ。","observation":"失敗した企画を消して成功シーンだけ投稿する。","habitat":"成果ハイライトの空白期間","reaction":"その間は何してたの？","alias":"人生ハイライト編集技師"}}},
  71: {"edition":"loreatlas","format":"svg","composed":true,"masthead":"PERSONAL LORE ATLAS","notes":{"ko":{"verdict":"입장 전 세계관 설정집 200쪽 필독.","observation":"자신만의 설정과 용어를 늘려 이해하려면 설명서가 필요해진다.","habitat":"개인 세계관 설명 스레드와 고정글","reaction":"일단 뭐부터 읽으면 돼?","alias":"자체 세계관 입국 심사관"},"en":{"verdict":"Read 200 pages of lore before entering.","observation":"Builds a personal canon so elaborate that newcomers need a manual.","habitat":"Pinned lore threads and private terminology","reaction":"Where do I even start?","alias":"Personal Canon Immigration Officer"},"ja":{"verdict":"入場前に設定資料200ページ必読。","observation":"独自用語と設定が増え、新規には説明書が必要。","habitat":"個人世界観の固定ポストと解説ツリー","reaction":"まず何を読めばいい？","alias":"自作世界観の入国審査官"}}},
  73: {"edition":"cosmiclikes","format":"svg","composed":true,"masthead":"EXISTENCE & LIKES","notes":{"ko":{"verdict":"존재의 의미 탐구 중. 좋아요 숫자도 확인 중.","observation":"철학적인 문장을 올린 직후 반응 수치를 새로고침한다.","habitat":"새벽의 존재론 트윗과 알림창","reaction":"일단 알림 끄고 생각해봐.","alias":"존재론 알림 연구자"},"en":{"verdict":"Contemplating existence. Also refreshing likes.","observation":"Posts an existential question and immediately checks the metrics.","habitat":"Midnight ontology posts and the notifications tab","reaction":"Try turning off notifications first.","alias":"Ontology Notifications Researcher"},"ja":{"verdict":"存在の意味を考察中。いいね数も確認中。","observation":"哲学的な一文を投稿してすぐ反応を更新する。","habitat":"深夜の存在論ポストと通知欄","reaction":"まず通知切って考えてみたら？","alias":"存在論通知の研究者"}}},
  78: {"edition":"emotiontrade","format":"svg","composed":true,"masthead":"FEELING TIMING","notes":{"ko":{"verdict":"울컥한 타이밍이 예약표와 일치함.","observation":"공감할 만한 순간에 정확히 감정 표현을 배치한다.","habitat":"분위기가 무르익은 스레드의 인용","reaction":"왜 타이밍이 너무 정확하지?","alias":"감정 타이밍 편성 담당"},"en":{"verdict":"The emotional moment matches the schedule.","observation":"Places the heartfelt reaction precisely where it will land best.","habitat":"A quote post when the mood is at its peak","reaction":"Why was that timing so perfect?","alias":"Emotion Timing Scheduler"},"ja":{"verdict":"感極まる時刻が予約表と一致。","observation":"共感されやすい瞬間にぴったり感情表現を置く。","habitat":"空気が最高潮のツリーの引リツ","reaction":"タイミング正確すぎない？","alias":"感情タイミング編成係"}}},
  88: {"edition":"stuckyear","format":"svg","composed":true,"masthead":"REPLAY 2023","notes":{"ko":{"verdict":"3년 전 타임라인과 오늘의 차이: 날짜.","observation":"예전과 같은 주제와 문장을 반복하면서 변한 것은 없다고 느껴진다.","habitat":"오래된 트윗이 다시 인용된 자리","reaction":"이거 전에 본 거 같은데.","alias":"연도만 바뀌는 재방송"},"en":{"verdict":"The only difference from three years ago: the date.","observation":"Repeats the same themes until the timeline feels stuck in a loop.","habitat":"A quote of an old post that sounds brand new","reaction":"Haven't I seen this before?","alias":"Annual Rerun Channel"},"ja":{"verdict":"三年前のTLとの違い、日付だけ。","observation":"同じテーマと文を繰り返し、TLがループして見える。","habitat":"昔のポストがまた引用された場所","reaction":"これ前にも見た気がする。","alias":"年だけ変わる再放送"}}},
  93: {"edition":"timelinegrade","format":"svg","composed":true,"masthead":"MUTUALS REPORT CARD","notes":{"ko":{"verdict":"남의 성과로 본인 성적표를 채점함.","observation":"팔로워들의 성취를 볼 때마다 자신의 인생 점수를 낮춘다.","habitat":"성과 인증으로 가득한 타임라인","reaction":"그 사람의 하이라이트랑 비교 중이야.","alias":"타임라인 상대평가 수험생"},"en":{"verdict":"Grades their own life using everyone else's wins.","observation":"Lowers their self-score every time a mutual posts a milestone.","habitat":"A timeline packed with achievement posts","reaction":"That's their highlight reel, not your exam.","alias":"Timeline Curve-Graded Student"},"ja":{"verdict":"他人の成果で自分の成績表を採点。","observation":"相互の達成報告を見るたび自分の点数を下げる。","habitat":"成果報告で埋まったTL","reaction":"それ相手のハイライトだよ。","alias":"TL相対評価の受験生"}}},
  10: {"edition":"reroute","format":"svg","composed":true,"masthead":"RECALCULATING...","notes":{"ko":{"verdict":"바이오만 다섯 번째 경로 재탐색 중.","observation":"프로필을 수정하고 새로운 방향을 찾았다고 공지한다.","habitat":"새로운 소개문 아래의 고정글","reaction":"이번엔 무슨 노선이야?","alias":"인터넷 환승 안내원"},"en":{"verdict":"Bio rerouting for the fifth time.","observation":"Changes the bio and announces a new direction.","habitat":"Pinned posts beneath the latest bio","reaction":"Which line are we on now?","alias":"Timeline Transit Clerk"},"ja":{"verdict":"自己紹介、五度目のルート再検索。","observation":"プロフを書き換えて新しい方向性を報告する。","habitat":"新しい自己紹介の下の固定ポスト","reaction":"今度は何線？","alias":"TL乗換案内係"}}},
  16: {"edition":"revision","format":"svg","composed":true,"masthead":"REVISION DENIED","notes":{"ko":{"verdict":"어제의 발언을 오늘의 기억에서 제거함.","observation":"예전 트윗을 보여주면 당시 맥락이 달랐다고 한다.","habitat":"삭제된 글의 캡처 아래","reaction":"그거 네 계정 맞는데?","alias":"기억 수정본 발행인"},"en":{"verdict":"Yesterday's take was removed from today's memory.","observation":"Calls the screenshot a completely different context.","habitat":"Under a screenshot of a deleted post","reaction":"That's literally your account.","alias":"Revision History Editor"},"ja":{"verdict":"昨日の発言、今日の記憶から削除。","observation":"魚拓を見せられると文脈が違うと主張する。","habitat":"ツイ消しのスクショの下","reaction":"それ君の垢だよね？","alias":"記憶改訂版の発行人"}}},
  20: {"edition":"escapehatch","format":"svg","composed":true,"masthead":"TOPIC ESCAPE","notes":{"ko":{"verdict":"본론 진입 직전 드립으로 비상 탈출.","observation":"대답하기 곤란한 질문에 밈을 던지고 화제를 바꾼다.","habitat":"진지한 스레드의 갑작스러운 짤","reaction":"아니 그래서 답은?","alias":"본론 비상구 관리자"},"en":{"verdict":"Emergency meme exit just before the point.","observation":"Drops a reaction image whenever the question gets real.","habitat":"A serious thread suddenly full of memes","reaction":"Okay, but what's your answer?","alias":"Topic Fire Exit Attendant"},"ja":{"verdict":"本題の直前、ネタで非常脱出。","observation":"答えにくい質問には画像を投げて話をそらす。","habitat":"真面目なツリーに突然現れるネタ画像","reaction":"で、答えは？","alias":"本題非常口の係員"}}},
  22: {"edition":"oneshot","format":"svg","composed":true,"masthead":"ONE POST / NO REPLY","notes":{"ko":{"verdict":"게시물 하나 던지고 접속 흔적 소실.","observation":"한 줄 올린 후 멘션도 인용도 확인하지 않는다.","habitat":"몇 년째 마지막 게시물인 타임라인","reaction":"생존 신고 한번만요.","alias":"단발 송신 유령"},"en":{"verdict":"One transmission. Then no sign of life.","observation":"Posts once and disappears before any reply arrives.","habitat":"A timeline whose last post is ancient","reaction":"Can we get a pulse check?","alias":"One-Shot Signal Ghost"},"ja":{"verdict":"一回送信。その後、接続痕跡消失。","observation":"一文だけ投げてリプも引リツも見ない。","habitat":"何年も最後の投稿が同じTL","reaction":"生存報告だけください。","alias":"一発送信の幽霊"}}},
  41: {"edition":"lasttrain","format":"svg","composed":true,"masthead":"MEME EXPRESS","notes":{"ko":{"verdict":"밈 막차는 놓치지 않음. 단, 내일 도착.","observation":"어제 유행한 포맷을 오늘 처음 본 것처럼 올린다.","habitat":"실트가 이미 바뀐 타임라인","reaction":"그거 어제 끝났어.","alias":"밈 막차 정기권 보유자"},"en":{"verdict":"Never misses the meme train. Arrives tomorrow.","observation":"Posts yesterday's format like it's breaking news.","habitat":"A timeline whose trends already changed","reaction":"That was yesterday.","alias":"Meme Express Season Ticket Holder"},"ja":{"verdict":"ネタの終電には乗る。到着は明日。","observation":"昨日流行った構文を今日の新ネタとして投稿。","habitat":"もうトレンドが変わったTL","reaction":"それ昨日終わったよ。","alias":"ネタ終電の定期券持ち"}}},
  44: {"edition":"voidreview","format":"svg","composed":true,"masthead":"SO WHAT / REVIEW","notes":{"ko":{"verdict":"감동 포인트 발견 실패. 평점은 그냥 그럼.","observation":"무슨 화제든 그래서? 한마디로 끝낸다.","habitat":"감동 실화 스레드의 마지막 리플","reaction":"너 지금 감상 중이긴 해?","alias":"의미 검수 반려 담당"},"en":{"verdict":"Meaning not detected. Rating: whatever.","observation":"Ends every moving thread with a flat 'so what?'","habitat":"The last reply beneath a heartfelt story","reaction":"Are you even watching?","alias":"Meaning Review Rejector"},"ja":{"verdict":"感動ポイント検出失敗。評価は「別に」。","observation":"感動ツリーも「で？」の一言で終わらせる。","habitat":"感動実話の最後のリプ","reaction":"一応見てるんだよね？","alias":"意味審査の却下担当"}}},
  57: {"edition":"nowclock","format":"svg","composed":true,"masthead":"NOW ONLY","notes":{"ko":{"verdict":"오늘만 유효한 인생 이용권.","observation":"내일 얘기가 나오면 오늘을 즐기자는 말을 꺼낸다.","habitat":"지금 당장이라는 단어가 붙은 게시물","reaction":"근데 내일 마감은?","alias":"당일권 인생 여행자"},"en":{"verdict":"Life pass valid today only.","observation":"Deflects tomorrow's problems with 'live in the moment'.","habitat":"Posts tagged 'right now'","reaction":"What about tomorrow's deadline?","alias":"Same-Day Life Pass Holder"},"ja":{"verdict":"人生の当日券。本日限り有効。","observation":"明日の話が出ると「今を楽しもう」。","habitat":"「今すぐ」が付いたポスト","reaction":"でも明日の締切は？","alias":"人生当日券の利用客"}}},
  72: {"edition":"borrowedworld","format":"svg","composed":true,"masthead":"WORLD SHARE HOUSE","notes":{"ko":{"verdict":"남의 세계관에 무단 입주. 월세는 리트윗.","observation":"남이 만든 밈과 취향을 자신의 설정처럼 사용한다.","habitat":"친구가 만든 세계관의 태그 아래","reaction":"너만의 설정은 어디 있어?","alias":"세계관 무단 입주자"},"en":{"verdict":"Lives in someone else's lore. Rent paid in retweets.","observation":"Adopts another person's running jokes as personal canon.","habitat":"A friend's original lore tag","reaction":"Where's your own character sheet?","alias":"Lore Squatter"},"ja":{"verdict":"他人の世界観に無断入居。家賃はRT。","observation":"人のネタや趣味を自分の設定のように使う。","habitat":"相互が作った世界観タグの下","reaction":"君のオリジナル設定は？","alias":"世界観の無断入居者"}}},
  79: {"edition":"scripted","format":"svg","composed":true,"masthead":"HONESTY SCRIPT","notes":{"ko":{"verdict":"솔직히라는 말까지 대본에 포함됨.","observation":"타이밍과 표현을 미리 정하고 진솔한 고백을 올린다.","habitat":"갑자기 솔직해지는 장문 트윗","reaction":"그거 초안 몇 번째야?","alias":"진심 연출 감독"},"en":{"verdict":"Even the word 'honestly' was in the script.","observation":"Rehearses the timing of an allegedly spontaneous confession.","habitat":"An unexpectedly heartfelt long post","reaction":"Which draft is this?","alias":"Director of Authenticity"},"ja":{"verdict":"「正直に言うと」まで台本どおり。","observation":"タイミングも言葉も決めて本音の告白を投稿。","habitat":"突然真剣になる長文ポスト","reaction":"下書き何稿目？","alias":"本音演出監督"}}},
  81: {"edition":"unknownunknown","format":"svg","composed":true,"masthead":"CONFIDENCE RADAR","notes":{"ko":{"verdict":"지식 범위보다 자신감 레이더가 더 넓음.","observation":"처음 본 분야에서 망설임 없이 단정부터 한다.","habitat":"입문 튜토리얼 첫 페이지의 댓글","reaction":"일단 2장까지만 읽어봐.","alias":"미지 영역 무허가 탐사대"},"en":{"verdict":"Confidence covers more territory than knowledge.","observation":"Makes sweeping claims before finishing the beginner guide.","habitat":"Replies under page one of the tutorial","reaction":"Please read chapter two.","alias":"Unlicensed Unknowns Explorer"},"ja":{"verdict":"知識の範囲より自信のレーダーが広い。","observation":"初見の分野でも迷わず断言から入る。","habitat":"入門記事の一ページ目のリプ","reaction":"二章まで読んでみて。","alias":"未知領域の無許可探検隊"}}},
  84: {"edition":"searchplease","format":"svg","composed":true,"masthead":"PLEASE GOOGLE","notes":{"ko":{"verdict":"검색창 바로 옆에서 검색을 부탁함.","observation":"찾아보면 나오는 질문을 멘션으로 다섯 번 던진다.","habitat":"도움말 링크가 달린 공지 리플","reaction":"그 단어 그대로 검색해봐.","alias":"인간 검색엔진 호출자"},"en":{"verdict":"Requests a search while sitting beside a search bar.","observation":"Turns a basic lookup into five separate mentions.","habitat":"Replies under the help link","reaction":"Search those exact words.","alias":"Human Search Engine Operator"},"ja":{"verdict":"検索欄の隣で検索をお願いする。","observation":"調べれば出る質問をリプで五回投げる。","habitat":"ヘルプリンク付き告知のリプ欄","reaction":"そのまま検索してみて。","alias":"人力検索エンジン呼出係"}}},
  87: {"edition":"loadinglife","format":"svg","composed":true,"masthead":"GROWTH UPDATE","notes":{"ko":{"verdict":"성장 인증 365일째. 진행률은 아직 99%.","observation":"오늘의 1%를 매일 게시하지만 결과는 다음 업데이트에 미룬다.","habitat":"새벽 자기계발 인증 스레드","reaction":"그래서 뭘 완성했는데?","alias":"성장 패치노트 연재자"},"en":{"verdict":"Day 365 of growing. Progress still 99%.","observation":"Posts a daily one-percent gain, ships results in the next update.","habitat":"The 5 a.m. self-improvement thread","reaction":"What did you actually finish?","alias":"Growth Patch Notes Publisher"},"ja":{"verdict":"成長報告365日目。進捗はまだ99%。","observation":"毎日の1%を投稿し、成果は次回更新へ。","habitat":"早朝の自己啓発報告ツリー","reaction":"で、何が完成したの？","alias":"成長パッチノート連載係"}}},
  89: {"edition":"comfortcage","format":"svg","composed":true,"masthead":"SAFE AREA","notes":{"ko":{"verdict":"안전지대 확장 공사 끝. 출구는 폐쇄.","observation":"새로운 시도를 권하면 지금이 편하다고 답한다.","habitat":"늘 같은 프로필과 고정글","reaction":"문 잠긴 거 아니고 네가 잡고 있는 거야.","alias":"안전지대 관리소장"},"en":{"verdict":"Comfort zone expansion complete. Exit sealed.","observation":"Declines every new idea because the current setup is fine.","habitat":"An unchanged bio and pinned post","reaction":"You're the one holding the door shut.","alias":"Comfort Zone Superintendent"},"ja":{"verdict":"安全地帯の増築完了。出口は封鎖。","observation":"新しい提案には「今が楽だから」と返す。","habitat":"ずっと同じプロフと固定ポスト","reaction":"鍵かかってないよ、自分で押さえてる。","alias":"安全地帯の管理人"}}},
  90: {"edition":"restartbox","format":"svg","composed":true,"masthead":"NEW START FACTORY","notes":{"ko":{"verdict":"새 시작 17개. 완성품은 배송 준비 중.","observation":"계정과 목표를 새로 만들고 전 프로젝트를 방치한다.","habitat":"새 출발 선언 직후의 바이오","reaction":"지난번 프로젝트는요?","alias":"새 시작 언박싱 전문"},"en":{"verdict":"Seventeen fresh starts. Finished items still pending.","observation":"Opens a new account and abandons the last project.","habitat":"A bio immediately after the fresh-start post","reaction":"And the last project?","alias":"Fresh Start Unboxing Specialist"},"ja":{"verdict":"新しいスタート17個。完成品は発送準備中。","observation":"新しい垢と目標を作って前の企画を放置。","habitat":"再出発宣言直後のプロフ","reaction":"前の企画は？","alias":"新生活開封専門家"}}},
  91: {"edition":"identitycloset","format":"svg","composed":true,"masthead":"AVATAR SELECT","notes":{"ko":{"verdict":"바이오의 슬래시가 직업보다 많음.","observation":"매주 다른 정체성을 프로필에 추가한다.","habitat":"직업/취미/투자/창작이 늘어나는 바이오","reaction":"오늘은 무슨 캐릭터야?","alias":"자아 캐릭터 슬롯 관리자"},"en":{"verdict":"More slashes in the bio than actual jobs.","observation":"Adds another identity to the profile every week.","habitat":"A bio with five slash-separated careers","reaction":"Which character are you today?","alias":"Identity Character Slot Manager"},"ja":{"verdict":"自己紹介のスラッシュが職業より多い。","observation":"毎週プロフに別の肩書きを追加する。","habitat":"肩書きが増え続けるバイオ","reaction":"今日はどのキャラ？","alias":"自我キャラスロ管理者"}}},
  92: {"edition":"fixedprofile","format":"svg","composed":true,"masthead":"PROFILE FOSSIL","notes":{"ko":{"verdict":"프로필은 10년 전 상태로 완벽 보존됨.","observation":"같은 한 단어로 모든 자기소개를 끝낸다.","habitat":"오래된 헤더와 최초의 바이오","reaction":"이 계정 아직 운영 중이죠?","alias":"자아 화석 보존 담당"},"en":{"verdict":"Profile perfectly preserved from ten years ago.","observation":"Uses the same word to describe every version of themselves.","habitat":"An ancient header and original bio","reaction":"This account is still active, right?","alias":"Identity Fossil Curator"},"ja":{"verdict":"プロフは十年前の状態で完全保存。","observation":"どんな時も同じ一言で自己紹介を終える。","habitat":"昔のヘッダーと初期のバイオ","reaction":"この垢まだ動いてますよね？","alias":"自我化石の保存係"}}},
  94: {"edition":"ownpace","format":"svg","composed":true,"masthead":"OWN PACE RACE","notes":{"ko":{"verdict":"비교 안 한다는 공지로 매일 순위 확인.","observation":"남의 성과가 뜰 때마다 나만의 속도를 선언한다.","habitat":"타임라인의 성과 인증 바로 아래","reaction":"그것도 비교해서 쓴 거잖아.","alias":"비경쟁 부문 순위권"},"en":{"verdict":"Refuses comparison. Checks the leaderboard daily.","observation":"Posts 'my own pace' directly after somebody else's milestone.","habitat":"Under a mutual's achievement post","reaction":"You posted this because you compared.","alias":"Non-Competitive Division Finalist"},"ja":{"verdict":"比較しない宣言。順位表は毎日確認。","observation":"相互の成果報告の直後に「自分のペース」。","habitat":"達成報告のすぐ下のTL","reaction":"それも比較して書いたよね。","alias":"非競争部門の上位入賞者"}}},
  99: {"edition":"drift","format":"svg","composed":true,"masthead":"NO ROUTE REQUIRED","notes":{"ko":{"verdict":"경로 없음. 목적지 없음. 이상하게 도착함.","observation":"일이 흘러가는 대로 두고 나중에 운이 좋았다고 말한다.","habitat":"일정표 없는 일상 트윗","reaction":"넌 대체 어떻게 잘 풀리는 거야?","alias":"무계획 수상 여행자"},"en":{"verdict":"No route. No destination. Somehow arrives.","observation":"Lets things happen, then credits good luck.","habitat":"A daily post with zero itinerary","reaction":"How does this keep working out?","alias":"Unscheduled River Tourist"},"ja":{"verdict":"経路なし。目的地なし。なぜか到着。","observation":"流れに任せて、後から運がよかったと言う。","habitat":"予定表のない日常ポスト","reaction":"なんで毎回なんとかなってるの？","alias":"無計画の川下り客"}}},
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
  4: {
    edition: 'billboard',
    masthead: 'ME, PRESENTED BY ME',
    notes: {
      ko: { verdict: "광고주도 나. 모델도 나. 첫 인용도 나.", observation: "새 바이오를 올리고 부계정으로 먼저 인용한다.", habitat: "프로필 상단 고정 트윗과 그 아래 셀프 후기", reaction: "이 광고비는 본인한테 지급되나요?", alias: "나 주식회사 홍보실장" },
      en: { verdict: "Sponsored by me. Starring me. First quote tweet by me.", observation: "Gives each new bio a launch post and a quote from the alt.", habitat: "A pinned post with its own press cycle", reaction: "Is this a campaign or your Tuesday?", alias: "Head of Me Relations" },
      ja: { verdict: "提供：本人。出演：本人。最初の引リツ：本人。", observation: "プロフ更新を告知して、サブ垢で初引用を取る。", habitat: "固定ポストの下にあるセルフ感想欄", reaction: "これ、広告費は自分に入るの？", alias: "自分株式会社の広報部長" },
    },
  },
  12: {
    edition: 'charger',
    masthead: 'LIKE CHARGER',
    notes: {
      ko: { verdict: "알림 0건. 새로고침으로 수동 충전 중.", observation: "스스로 누른 마음을 빼고 몇 개인지 다시 센다.", habitat: "올린 지 30초 된 글의 알림 탭", reaction: "방금 올렸잖아. 그만 새로고침해.", alias: "알림 수동 충전 담당" },
      en: { verdict: "Zero notifications. Switching to manual refresh.", observation: "Refreshes before the post has even made it to the mutuals.", habitat: "The notifications tab, thirty seconds after posting", reaction: "Let the mutuals get out of bed first.", alias: "Department of Low Battery" },
      ja: { verdict: "通知ゼロ。手動更新で充電中。", observation: "投稿して30秒で、もういいね欄を更新する。", habitat: "投稿直後の通知タブ", reaction: "相互、まだ起きてないよ。", alias: "いいね手動充電係" },
    },
  },
  25: {
    edition: 'schedule',
    masthead: 'FEED CONTROL',
    notes: {
      ko: { verdict: "고양이 사진 한 장 올리려고 편성회의 세 번.", observation: "첫 문장을 다시 고치다 고양이가 두 번 잠들었다.", habitat: "실트 옆, 업로드 예약 화면", reaction: "고양이는 그냥 지금 올려도 귀엽거든.", alias: "고양이 사진 편성국장" },
      en: { verdict: "Three scheduling meetings for one cat pic.", observation: "A/B tests the caption while the cat takes another nap.", habitat: "The drafts folder at precisely 6:43 p.m.", reaction: "The cat already tested well with me.", alias: "Director of Cat Reach" },
      ja: { verdict: "猫写真一枚に編成会議が三回。", observation: "冒頭を直している間に猫が二度寝した。", habitat: "予約投稿画面とトレンド欄の往復", reaction: "猫は今載せてもかわいいよ。", alias: "猫写真編成局長" },
    },
  },
  95: {
    edition: 'retail',
    masthead: 'PERSONAL BRAND AISLE',
    notes: {
      ko: { verdict: "협업용 자아 재입고. 그냥 나로 있는 옵션은 품절.", observation: "사적인 얘기 하나를 꺼내고 마지막 줄에 문의 링크를 붙인다.", habitat: "프로필 링크 모음의 장바구니 앞", reaction: "그냥 친구로 추가하는 버튼은 어디 있어?", alias: "협업용 자아 재고 관리자" },
      en: { verdict: "Collab self back in stock. Regular person sold out.", observation: "Adds a booking link to the end of a post about their lunch.", habitat: "The link-in-bio checkout aisle", reaction: "Do you have a mutuals-only plan?", alias: "Personal Brand Shelf Stocker" },
      ja: { verdict: "案件用の自分、再入荷。素の自分は品切れ。", observation: "昼ごはんの話の末尾にもお問い合わせリンクを足す。", habitat: "プロフのリンク集、その先の購入画面", reaction: "普通に相互になるボタンはどこ？", alias: "案件用自分の在庫係" },
    },
  },
  11: {
    edition: 'tierlist',
    masthead: 'MEMBERSHIP DESK',
    notes: {
      ko: { verdict: "“다 좋죠.” 하고 자기 취향에만 골드 등급을 붙였다.", observation: "칭찬 댓글 끝에 자기만 아는 버전을 살짝 첨부한다.", habitat: "“다 취향이지만”으로 시작하는 추천글", reaction: "나 방금 칭찬받은 거야, 등급 매겨진 거야?", alias: "칭찬 데스크 등급 심사원" },
      en: { verdict: "“All valid tastes,” says the only person with a gold membership.", observation: "Compliments your playlist and slips in the edition you should have heard.", habitat: "The replies under a perfectly normal recommendation", reaction: "Thanks? I think I just got put in economy.", alias: "Compliments Desk Tier Reviewer" },
      ja: { verdict: "「好みは人それぞれ」と言いながら、自分の趣味だけゴールド会員。", observation: "ほめリプの最後に「本家を知ってるとね」を忍ばせる。", habitat: "「好みは自由だけど」で始まるおすすめ欄", reaction: "今ほめられた？　それともランク付けされた？", alias: "ほめ言葉の会員ランク係" },
    },
  },
  19: {
    edition: 'laughtrack',
    masthead: 'APPLAUSE ON REQUEST',
    notes: {
      ko: { verdict: "단톡이 조용해지자 혼자 웃음 효과를 깔았다.", observation: "아무도 답을 안 하면 자기 농담에 ㅋㅋㅋ를 한 번 더 얹는다.", habitat: "리플이 잠깐 끊긴 단체 대화방", reaction: "그건 네가 방금 친 드립이잖아.", alias: "단톡 웃음 효과 담당" },
      en: { verdict: "The group chat went quiet. They cued their own laugh track.", observation: "Replies to their own bit with a second, louder “lmao.”", habitat: "The group chat during a perfectly harmless pause", reaction: "You wrote the joke and the audience reaction.", alias: "Group Chat Warm-Up Act" },
      ja: { verdict: "グルチャが静かになったので、自分で笑い声を足した。", observation: "返事がないと自分のネタに追い草を生やす。", habitat: "たまたま会話が途切れただけのグルチャ", reaction: "それ、今あなたが言ったネタでしょ。", alias: "グルチャ笑い声担当" },
    },
  },
  34: {
    edition: 'acceptance',
    masthead: 'VERY HUMBLE AWARDS',
    notes: {
      ko: { verdict: "별거 아니라면서 상패 각도가 반사광까지 딱 맞는다.", observation: "“운이 좋았어요”를 올리기 전에 상패가 가장 크게 나오는 사진을 고른다.", habitat: "“쑥스럽지만 공유해요” 아래의 사진 네 장", reaction: "상패 사진 네 장 중 겸손이 제일 작게 나왔어.", alias: "겸손 시상식 연출 감독" },
      en: { verdict: "“Nothing major.” The trophy has its own lighting setup.", observation: "Picks the best trophy close-up before typing “just got lucky.”", habitat: "A “tiny personal update” with a four-photo carousel", reaction: "Lucky you found that perfect trophy angle too.", alias: "Best Supporting Humility Award" },
      ja: { verdict: "「大したことじゃないです」。トロフィーには専用照明。", observation: "「運がよかっただけ」と打つ前に賞状の写りを選ぶ。", habitat: "「恐縮ですが」の下に写真が四枚ある投稿", reaction: "謙遜よりトロフィーのほうが大きく写ってるよ。", alias: "謙遜アワード演出係" },
    },
  },
  37: {
    edition: 'counter',
    masthead: 'NOBODY IS WATCHING',
    notes: {
      ko: { verdict: "아무도 안 보겠지만, 그 아무도 지금 19명.", observation: "“그냥 혼잣말” 올리고 조회수의 일의 자리까지 외운다.", habitat: "조회수 19에서 20으로 넘어가는 게시물", reaction: "나 봤는데 안 본 척해줘야 돼?", alias: "혼잣말 관객 집계원" },
      en: { verdict: "Nobody will see this. Currently monitoring all 19 nobodies.", observation: "Calls it a void post and refreshes the views like election night.", habitat: "A post with 19 views and one extremely alert author", reaction: "Do you want me to like it or pretend I missed it?", alias: "Void Post Audience Counter" },
      ja: { verdict: "「誰も見ないと思うけど」。その誰も、ただいま19人。", observation: "独り言のつもりで投稿して、閲覧数の下一桁まで覚える。", habitat: "表示19から20になる瞬間の自ポスト", reaction: "見たけど、見なかったことにしたほうがいい？", alias: "独り言の観客集計係" },
    },
  },
  60: {
    edition: 'highlight',
    masthead: 'THE WINNING CUT',
    notes: {
      ko: { verdict: "타임라인은 전승. 바닥에 떨어진 탈락 컷은 편집자만 봤다.", observation: "프로젝트가 끝나면 결과표에서 우승한 칸만 크롭한다.", habitat: "수상 사진 다음에 또 수상 사진이 오는 피드", reaction: "너도 탈락한 적 있다는 거 나랑 편집자만 알지.", alias: "전승 하이라이트 편집자" },
      en: { verdict: "Undefeated on the timeline. The losses are on the cutting-room floor.", observation: "Crops the results sheet around the one winning row.", habitat: "An awards post introducing the next awards post", reaction: "I know how many takes that acceptance speech took.", alias: "Highlight Reel Continuity Editor" },
      ja: { verdict: "タイムラインでは全勝。落選シーンは編集室の床に。", observation: "結果一覧から受賞した行だけ切り抜く。", habitat: "受賞報告の次も受賞報告のタイムライン", reaction: "その受賞スピーチ、何テイク目か知ってるよ。", alias: "全勝ハイライト編集係" },
    },
  },
  64: {
    edition: 'lanyard',
    masthead: 'GUEST OF A GUEST',
    notes: {
      ko: { verdict: "잠깐 마주쳤다. 태그까지 넣으니 정기 미팅이 됐다.", observation: "행사 사진을 올리기 전에 제일 유명한 계정부터 태그한다.", habitat: "명찰이 잘 보이는 행사 사진의 첫 댓글", reaction: "그분도 네가 미팅했다고 알고 있을까?", alias: "태그 기반 출입증 발급처" },
      en: { verdict: "Said hi in the lobby. The tagged post called it a recurring meeting.", observation: "Tags the biggest account in the room before picking a photo.", habitat: "The first reply under a conspicuously readable name badge", reaction: "Does the other person know it was a meeting?", alias: "Guest-of-a-Guest Badge Office" },
      ja: { verdict: "ロビーで挨拶した。タグを付けたら定例ミーティングになった。", observation: "写真を選ぶ前に会場で一番有名なアカウントをタグ付け。", habitat: "名札がしっかり写ったイベント写真の一番上のリプ", reaction: "相手もミーティングだったと思ってるのかな。", alias: "タグ付き入館証の発行係" },
    },
  },
  85: {
    edition: 'windowdisplay',
    masthead: 'APPLIED LEARNING DISPLAY',
    notes: {
      ko: { verdict: "완강 인증은 전시 중. 노트는 아직 첫 페이지에서 개봉 대기.", observation: "책을 펴기 전에 책등 사진과 이번 달 배움 목록을 올린다.", habitat: "완독 인증과 수료증이 교대로 올라오는 피드", reaction: "그래서 그 강의에서 뭐가 제일 기억나?", alias: "수료증 쇼윈도 담당" },
      en: { verdict: "The certificates are on display. The notebook is still shrink-wrapped.", observation: "Posts the reading stack before cracking the first spine.", habitat: "A timeline alternating book hauls and completion badges", reaction: "What was your favorite part of the course?", alias: "Certificate Window Dresser" },
      ja: { verdict: "修了証は展示中。ノートはまだフィルム付き。", observation: "本を開く前に積んだ背表紙と今月の学びリストを投稿。", habitat: "読了報告と修了証が交互に並ぶタイムライン", reaction: "その講座、何が一番印象に残った？", alias: "修了証ショーウィンドウ係" },
    },
  },
  3: {
    edition: 'sightings',
    masthead: 'UNIDENTIFIED ACCOUNT',
    notes: {
      ko: { verdict: "접속 기록은 매일. 본인 확인은 0회.", observation: "모든 떡밥을 알고 있지만 프로필은 기본 이미지 그대로다.", habitat: "조회수에만 남는 계정", reaction: "이 계정이랑 언제부터 맞팔이었지?", alias: "미확인 상호" },
      en: { verdict: "Daily sightings. Zero positive IDs.", observation: "Knows every feud and still has the default avatar.", habitat: "In the view count, never in the replies", reaction: "When did we become mutuals?", alias: "Unidentified Mutual" },
      ja: { verdict: "毎日目撃。本人確認はゼロ件。", observation: "界隈の揉め事は全部知っている。アイコンは初期設定。", habitat: "表示回数の中、リプ欄の外", reaction: "いつから相互だったっけ？", alias: "未確認の相互" },
    },
  },
  46: {
    edition: 'monitoring',
    masthead: 'NIGHT SHIFT LOG',
    notes: {
      ko: { verdict: "첫 인용부터 마지막 사과문까지 시청. 좋아요도 안 눌렀다.", observation: "리플 전체를 다 읽고 원글에 발자국 하나 안 남긴다.", habitat: "인용RT 새로고침 바로 앞", reaction: "너 본 거 다 알아. 팝콘 떨어졌잖아.", alias: "타임라인 야간 관제원" },
      en: { verdict: "Watched the quote tweets through the apology. Left zero likes.", observation: "Reads the whole thread without leaving a footprint on the original post.", habitat: "One refresh away from the quote tweets", reaction: "You saw it all. You’re out of popcorn.", alias: "Night Shift Feed Operator" },
      ja: { verdict: "引リツ一発目から謝罪文まで視聴。いいねはゼロ。", observation: "リプ欄を完読して、元ポストには足跡を残さない。", habitat: "引用欄の更新ボタンの前", reaction: "全部見てたでしょ。ポップコーン空じゃん。", alias: "TL夜間監視員" },
    },
  },
  62: {
    edition: 'redaction',
    masthead: 'PUBLIC RELEASE COPY',
    notes: {
      ko: { verdict: "생일 사진 공개. 참석자는 전원 붉은 가림띠로 참석했다.", observation: "케이크는 보이는데 태그와 손목시계까지 가려져 있다.", habitat: "얼굴 대신 붉은 가림띠가 가득한 사진첩", reaction: "팔꿈치도 모자이크한 거야?", alias: "단체사진 공개 심사관" },
      en: { verdict: "Birthday photos are up. Every guest attended as a red rectangle.", observation: "Crops the tags, the faces, and the reflection in the cake knife.", habitat: "The heavily edited group photo", reaction: "Did you redact my elbow too?", alias: "Group Photo Disclosure Officer" },
      ja: { verdict: "誕生日会の写真を公開。出席者は全員、赤い目隠し帯で参加。", observation: "タグも顔も、ケーキナイフの映り込みまで消す。", habitat: "顔の代わりに赤い帯が並ぶアルバム", reaction: "ひじまで隠したの？", alias: "集合写真の開示審査係" },
    },
  },
  66: {
    edition: 'bunker',
    masthead: 'INBOUND DISCONNECTED',
    notes: {
      ko: { verdict: "DM선 뽑음. 멘션선 뽑음. 타임라인은 정상 수신.", observation: "알림을 다 꺼놓고 인용 구경은 제일 먼저 온다.", habitat: "답장 없는 DM과 제일 먼저 본 게시물 사이", reaction: "내 DM은 못 봤는데 그 인용은 봤네.", alias: "수신 전용 벙커 관리자" },
      en: { verdict: "DMs down. Mentions down. Timeline coming in loud and clear.", observation: "Mutes the inbox and still catches every quote post live.", habitat: "Between an unopened DM and a fresh quote post", reaction: "Missed my DM but caught that quote in real time, huh?", alias: "Receive-Only Bunker Operator" },
      ja: { verdict: "DM回線切断。メンション回線切断。TLだけ受信良好。", observation: "通知を全部切って、引リツだけ誰より早く見る。", habitat: "未読DMと投稿直後の引用欄の間", reaction: "DMは見てないのに、その引リツはもう見たんだ。", alias: "受信専用バンカー係" },
    },
  },
  67: {
    edition: 'fossil',
    masthead: 'MESSAGE EXCAVATION',
    notes: {
      ko: { verdict: "답장은 발굴되지 않았다. 읽음 표시는 보존 상태가 좋다.", observation: "상대를 만나면 반갑게 인사하고 그날도 답장은 안 한다.", habitat: "몇 번의 업데이트를 견딘 메시지창", reaction: "나한테 답장 오면 박물관에 기증할게.", alias: "읽음 화석 표본" },
      en: { verdict: "No reply recovered. The read receipt is remarkably well preserved.", observation: "Says hi in person with a perfectly intact read receipt behind them.", habitat: "A message thread older than the current app icon", reaction: "If they reply, I’m donating it to a museum.", alias: "Fossilized Read Receipt" },
      ja: { verdict: "返信は出土せず。既読マークは保存状態良好。", observation: "会えば普通に挨拶する。その日も返信は来ない。", habitat: "アプリのアイコンが何度も変わったDM欄", reaction: "返事が来たら博物館に寄贈する。", alias: "既読化石標本" },
    },
  },
  13: {
    edition: 'boundary',
    masthead: 'ACCESS STOPS HERE',
    notes: {
      ko: { verdict: "멘션은 자유 출입. DM은 여기까지가 로비입니다.", observation: "타임라인에선 웃으며 받아주고 DM으로 옮기자는 순간 대화를 닫는다.", habitat: "친절하게 닫히는 DM 입구", reaction: "정중해서 벽인 줄도 늦게 알았어.", alias: "리플 로비 출입 담당" },
      en: { verdict: "Replies are open. The DMs end at reception.", observation: "Answers warmly in public and goes quiet when the thread moves to DMs.", habitat: "The politely closed inbox entrance", reaction: "That was the nicest door I’ve ever walked into.", alias: "Replies Lobby Attendant" },
      ja: { verdict: "リプは自由にどうぞ。DMは受付までです。", observation: "リプでは気さくに返す。DMへ移る話になると会話を閉じる。", habitat: "丁寧に閉まるDMの入口", reaction: "感じがよすぎて、壁だと気づくのに時間かかった。", alias: "リプ欄ロビー受付" },
    },
  },
  17: {
    edition: 'scorecard',
    masthead: 'SILENT JUDGING PANEL',
    notes: {
      ko: { verdict: "한마디도 안 했다. 전원 채점은 끝났다.", observation: "인용은 한 번도 안 했지만 누가 언제 말을 바꿨는지 안다.", habitat: "빈 리플창 뒤편 가상의 채점석", reaction: "방금 그 침묵, 감점이었지?", alias: "무음 채점위원" },
      en: { verdict: "Said nothing. Finished grading everyone.", observation: "Never quotes anyone but knows exactly who changed their story and when.", habitat: "The imaginary judging table behind an empty reply box", reaction: "That pause cost me a point, didn’t it?", alias: "Silent Panel Judge" },
      ja: { verdict: "ひと言も言わず、全員の採点終了。", observation: "引リツはしないが、誰がいつ話を変えたか覚えている。", habitat: "空のリプ欄の奥にある審査席", reaction: "今の沈黙、減点だったでしょ。", alias: "無言の審査員" },
    },
  },
  28: {
    edition: 'erasure',
    masthead: 'UNSENT DRAFT',
    notes: {
      ko: { verdict: "문장은 열두 번 태어났고 게시 버튼은 한 번도 못 봤다.", observation: "늘 마지막에 지우는 문장이 제일 본인답다.", habitat: "커서만 살아 있는 작성창", reaction: "작성 중 표시만 세 계절 봤어.", alias: "전송 직전의 초안" },
      en: { verdict: "Twelve drafts. The Post button never met any of them.", observation: "Deletes the most honest sentence right before posting.", habitat: "A compose box inhabited by a blinking cursor", reaction: "I’ve seen the typing dots through three seasons.", alias: "Permanent Draft Resident" },
      ja: { verdict: "下書き十二稿。投稿ボタンには一度も会えず。", observation: "いちばん本人らしい一文を、投稿の直前に消す。", habitat: "カーソルだけが生きている投稿欄", reaction: "入力中の点だけ三季節見てる。", alias: "送信直前の下書き" },
    },
  },
  29: {
    edition: 'darkroom',
    masthead: 'APPROVED PUBLIC PRINT',
    notes: {
      ko: { verdict: "보정 열한 번. 본인과 닮은 부분만 마지막에 지웠다.", observation: "사진 한 장과 문장 하나를 여러 차례 수정해 흔적을 없앤다.", habitat: "원본 파일이 빠진 업로드 폴더", reaction: "너 맞아? 조명은 네 집 같긴 해.", alias: "공개본 최종 승인자" },
      en: { verdict: "Eleven edits. The last one removed the resemblance.", observation: "Retouches the photo and copy until the accident of being there disappears.", habitat: "An upload folder missing the original", reaction: "Is that you? I recognize the lamp.", alias: "Final Print Approval Desk" },
      ja: { verdict: "補正十一回。最後に本人っぽさを消した。", observation: "写真も一文も、偶然写ったものがなくなるまで直す。", habitat: "原本だけ入っていない投稿フォルダ", reaction: "本人？　ランプは見覚えあるけど。", alias: "公開版の最終承認係" },
    },
  },
  38: {
    edition: 'barometer',
    masthead: 'ROOM TONE REPORT',
    notes: {
      ko: { verdict: "스레드의 기압은 읽었다. 자기 의견은 예보에 없다.", observation: "리플이 어느 쪽으로 기우는지 보고 쓰던 답글을 바꾼다.", habitat: "단톡에 첫 답장이 올라오기 직전", reaction: "너 그 말 처음엔 반대로 쓰고 있었지?", alias: "타임라인 기압 관측원" },
      en: { verdict: "Read the room pressure. Personal opinion remains off the forecast.", observation: "Changes a reply once the thread shows which way the wind is blowing.", habitat: "The moment before the group chat gets its first reply", reaction: "You were typing the opposite ten seconds ago.", alias: "Timeline Pressure Observer" },
      ja: { verdict: "空気圧は測定済み。自分の意見は予報外。", observation: "リプ欄の風向きが決まってから書きかけの返事を直す。", habitat: "グルチャに最初の返信が来る直前", reaction: "十秒前まで逆のこと書いてなかった？", alias: "TL気圧観測係" },
    },
  },
  30: {
    edition: 'allclear',
    masthead: 'NO INCIDENT RECORDED',
    notes: {
      ko: { verdict: "오늘도 무사고. 감정소 장비만 괜히 켰다.", observation: "날씨 얘기하고 밥 먹고 로그아웃한다.", habitat: "아무 일 없는 동네 타임라인", reaction: "이 계정 보고 나도 일찍 잤어.", alias: "무사고 로그 보관원" },
      en: { verdict: "No incident. We powered up the equipment for nothing.", observation: "Posts the weather, eats dinner, and logs off.", habitat: "An uneventful corner of the timeline", reaction: "This account made me go to bed early.", alias: "Quiet Shift Log Keeper" },
      ja: { verdict: "本日異常なし。鑑定機器だけ無駄に起動。", observation: "天気の話をして、ご飯を食べて、ログアウト。", habitat: "何事も起こらない近所のTL", reaction: "この垢を見て自分も早く寝た。", alias: "異常なしの記録係" },
    },
  },
  63: {
    edition: 'solocam',
    masthead: 'TABLE FOR ONE / LIVE',
    notes: {
      ko: { verdict: "혼밥 테이블 1석. 인증용 객석은 타임라인 전 열.", observation: "혼자 먹기 전에 혼자 먹는 사진부터 열 장 남긴다.", habitat: "1인석 조명이 제일 좋은 자리", reaction: "혼자 갔는데 조명팀은 몇 명이야?", alias: "혼밥 중계 감독" },
      en: { verdict: "Table for one. Broadcast to the entire timeline.", observation: "Takes ten photos of dinner alone before taking the first bite.", habitat: "The best-lit single seat in the restaurant", reaction: "How many people were on the lighting crew?", alias: "Solo Dining Broadcast Director" },
      ja: { verdict: "おひとり席は一席。配信先はTL全席。", observation: "一口目の前に、ひとり飯の証拠写真を十枚撮る。", habitat: "店内でいちばん照明のいい一人席", reaction: "ひとりで行ったのに照明班は何人？", alias: "ひとり飯中継ディレクター" },
    },
  },
  70: {
    edition: 'disinterest',
    masthead: 'OFFICIAL NO COMMENT',
    notes: {
      ko: { verdict: "관심 없다는 공지. 오늘 자로 세 번째 개정판.", observation: "관련 글을 인용하며 본인이 왜 관심 없는지 한 문단 더 붙인다.", habitat: "안 본다면서 전부 챙겨 본 인용란", reaction: "관심 없는 분야치고 업데이트가 빠르네.", alias: "무관심 공지 담당" },
      en: { verdict: "Not interested. Third revised statement today.", observation: "Quote posts the topic with another paragraph about not following it.", habitat: "The entire quote tab they supposedly skipped", reaction: "Fast updates for somebody who doesn’t follow this.", alias: "Secretary for Official Disinterest" },
      ja: { verdict: "興味ありません。本日三回目の改訂版。", observation: "話題のポストを引用し、興味のなさを一段落追加する。", habitat: "見ないと言いつつ全部見た引用欄", reaction: "興味ない割に情報が早いね。", alias: "無関心のお知らせ係" },
    },
  },
  96: {
    edition: 'offers',
    masthead: 'OFFERS DECLINED',
    notes: {
      ko: { verdict: "광고 제안 정중히 거절합니다. 받은 제안 0건.", observation: "받은 편지함이 비었는데 프로필에는 협찬 거절 문구를 단다.", habitat: "첫 메일보다 먼저 달린 광고 사절 공지", reaction: "그 공지에 답장할 광고주가 있어야 할 텐데.", alias: "선제 협찬 거절 부서" },
      en: { verdict: "No sponsorships, please. Offers received: zero.", observation: "Adds a firm sponsorship policy to a completely empty inbox.", habitat: "The sponsorship refusal posted before the first offer", reaction: "Who’s supposed to respect the embargo?", alias: "Preemptive Sponsorship Refusal Desk" },
      ja: { verdict: "案件はお断りします。受信した依頼はゼロ件。", observation: "受信箱は空っぽ。プロフには案件お断りを掲げる。", habitat: "最初の依頼より先に出たお断り文", reaction: "その告知、読む企業がいるといいね。", alias: "先回り案件お断り係" },
    },
  },
  97: {
    edition: 'vault',
    masthead: 'RESTRICTED PROFILE VAULT',
    notes: {
      ko: { verdict: "잠금 일곱 개를 열었다. 안에는 기본 프로필 사진 한 장.", observation: "바이오를 보러 갔다가 링크도 사진도 없는 첫 화면으로 돌아온다.", habitat: "열람 권한만 계속 요구하는 프로필", reaction: "내가 문을 연 거 맞아? 처음으로 돌아왔는데.", alias: "기본 이미지 금고지기" },
      en: { verdict: "Seven locks later: a single default avatar.", observation: "A visit to the bio leads right back to a profile with no posts or links.", habitat: "A profile that keeps asking for clearance", reaction: "Did I open a door or go back to the lobby?", alias: "Default Avatar Vault Keeper" },
      ja: { verdict: "鍵を七つ開けた。中には初期アイコン一枚。", observation: "プロフをのぞいて、投稿もリンクもない最初の画面に戻る。", habitat: "閲覧権限だけ延々と求めてくるアカウント", reaction: "今ドア開けたよね？　ロビーに戻ってるけど。", alias: "初期アイコンの金庫番" },
    },
  },
  1: {
    edition: 'credit',
    masthead: 'UNCLAIMED CREDIT DESK',
    notes: {
      ko: { verdict: "실적은 무기명으로 제출. 칭찬은 도착할 때까지 창구 앞 대기.", observation: "결과물 올리고 알림을 꺼둔 척하며 계속 확인한다.", habitat: "누가 했냐고 묻는 답글 근처", reaction: "파일 속성에 네 닉네임 다 남아 있어.", alias: "무기명 공로 접수자" },
      en: { verdict: "Submitted anonymously. Waited in person for the credit.", observation: "Posts the work and pretends not to refresh for recognition.", habitat: "One reply below “who made this?”", reaction: "Your handle is in the file properties.", alias: "Unclaimed Credit Desk Regular" },
      ja: { verdict: "成果は匿名で提出。褒められるまで窓口で待機。", observation: "作品を上げ、通知を切ったふりで反応を確認する。", habitat: "「これ誰が作った？」のすぐ下", reaction: "ファイル情報に名前残ってるよ。", alias: "匿名功績の受付常連" },
    },
  },
  6: {
    edition: 'catalog',
    masthead: 'CATALOGUED INTERNET',
    notes: {
      ko: { verdict: "인터넷 전체 분류 완료. 내 생각 서랍만 공란.", observation: "남의 자료는 출처와 태그까지 갖추고 본인 의견 칸은 비워둔다.", habitat: "북마크만으로 완성된 작은 도서관", reaction: "정리는 좋고, 너는 어떻게 생각해?", alias: "빈 의견 서랍 사서" },
      en: { verdict: "The whole internet is catalogued. Their opinion drawer is empty.", observation: "Files everyone else’s work with tags and sources, then leaves the opinion field blank.", habitat: "A small library built out of bookmarks", reaction: "Love the filing system. What do you think?", alias: "Librarian of the Empty Opinion Drawer" },
      ja: { verdict: "ネット全体を分類済み。自分の意見の引き出しだけ空。", observation: "人の資料には出典もタグも付ける。自分の意見欄は空けておく。", habitat: "ブクマだけでできた小さな図書館", reaction: "整理は助かるけど、あなたはどう思う？", alias: "意見欄が空の司書" },
    },
  },
  9: {
    edition: 'ledger',
    masthead: 'DAILY RECORD / ONE COPY',
    notes: {
      ko: { verdict: "오늘도 기록 완료. 독자는 어제와 동일하게 본인 한 명.", observation: "밥이 식을 때까지 날짜와 상황 설명을 적는다.", habitat: "조회수 1이 매일 찍히는 기록장", reaction: "오늘 일기 내용은 일기 썼다는 얘기야?", alias: "발행부수 1부 편집자" },
      en: { verdict: "Another daily issue printed. Circulation remains one.", observation: "Logs the date and context while dinner gets cold.", habitat: "The daily archive with exactly one view", reaction: "Is today’s entry about writing the entry?", alias: "Editor of the Single-Copy Daily" },
      ja: { verdict: "本日も記録完了。読者は昨日と同じく本人一名。", observation: "日付と状況を書いているうちに晩ご飯が冷める。", habitat: "毎日表示数1の記録帳", reaction: "今日の日記、日記を書いた話なの？", alias: "発行部数一部の編集者" },
    },
  },
  21: {
    edition: 'repostmill',
    masthead: 'REPOST MACHINE',
    notes: {
      ko: { verdict: "복제는 24시간 가동 중. 원본 계정은 아직 찾는 중.", observation: "좋은 글을 퍼 나르던 계정에서 본인 글을 찾기가 가장 어렵다.", habitat: "원글보다 오래 남은 재게시 목록", reaction: "이 계정 말투가 뭐였지? 다 다른 사람 말투야.", alias: "원본 없는 인쇄공" },
      en: { verdict: "Reprints run around the clock. Still looking for the original account.", observation: "Reposts wonderful things. Their own voice is the hardest thing to find.", habitat: "A repost queue that outlived the original post", reaction: "What do you sound like? I’ve only heard everybody else.", alias: "Night-Shift Repost Printer" },
      ja: { verdict: "複製は24時間稼働。原本のアカウントは捜索中。", observation: "いい投稿を運び続けて、本人の投稿がいちばん探しにくい。", habitat: "元ポストより長生きしたリポスト欄", reaction: "この垢の文体ってどんなだっけ。全部別の人の文章だ。", alias: "原本不明の印刷工" },
    },
  },
  24: {
    edition: 'threadroll',
    masthead: 'THREAD CONTINUES BELOW',
    notes: {
      ko: { verdict: "한 줄 요약은 12번 글에 있습니다. 먼저 1번부터 읽어주세요.", observation: "답에 도착하기 전에 스레드에 목차부터 붙인다.", habitat: "1/12에서 시작해 끝에서 다시 링크되는 글", reaction: "나 방금 결론 보려고 엘리베이터 탔어.", alias: "스레드 연장 인쇄 담당" },
      en: { verdict: "The one-line answer is in post twelve. Please begin at one.", observation: "Adds a table of contents before getting to the answer.", habitat: "A 1/12 thread that links back to part one", reaction: "I took an elevator to get to the point.", alias: "Thread Extension Press Operator" },
      ja: { verdict: "一行の結論は12ポスト目です。まず1からお読みください。", observation: "答えにたどり着く前にスレに目次を付ける。", habitat: "1/12で始まり、最後で1に戻される投稿", reaction: "結論までエレベーターで行ったよ。", alias: "スレ延長印刷係" },
    },
  },
  40: {
    edition: 'brunch',
    composed: true,
    masthead: 'WEEKEND EXPENSE REPORT',
    notes: {
      ko: { verdict: "브런치에서 건진 인사이트 3개. 브런치는 식었다.", observation: "주말 메뉴판도 다음 주 업무 글의 자료로 저장한다.", habitat: "쉬는 날 올린 회고 스레드", reaction: "휴식에 성과 지표 달면 그게 휴식이야?", alias: "주말 KPI 영수증" },
      en: { verdict: "Three insights from brunch. Brunch went cold.", observation: "Saves the weekend menu as material for Monday’s work thread.", habitat: "The retrospective posted on a day off", reaction: "Did the nap hit its targets?", alias: "Weekend KPI Receipt" },
      ja: { verdict: "ブランチから学びを三つ。料理は冷めた。", observation: "週末のメニュー表まで月曜の仕事ポスト用に保存する。", habitat: "休日に投稿された業務振り返り", reaction: "昼寝の目標は達成した？", alias: "休日KPIのレシート" },
    },
  },
  51: {
    edition: 'giftbox',
    composed: true,
    masthead: 'A LITTLE FRIENDLY ADVICE',
    notes: {
      ko: { verdict: "조언인 줄 알고 풀었더니 안에서 본인 성공담이 나왔다.", observation: "팁을 하나 준다고 시작해 자기 얘기로 스레드를 채운다.", habitat: "“도움 될까 봐”로 시작하는 인용RT", reaction: "리본만 빼면 네 자서전인데.", alias: "조언 포장 서비스" },
      en: { verdict: "Unwrapped the advice. It was their origin story.", observation: "Offers one quick tip and fills the thread with their own milestones.", habitat: "The quote tweet that starts “in case this helps”", reaction: "Without the ribbon, that’s your memoir.", alias: "Advice Gift-Wrapping Desk" },
      ja: { verdict: "助言を開封。中身は本人の成功談。", observation: "ちょっとしたコツから始めて、自分の武勇伝でスレを埋める。", habitat: "「参考になれば」で始まる引リツ", reaction: "リボン外したら自伝じゃん。", alias: "アドバイス包装係" },
    },
  },
  52: {
    edition: 'museum',
    composed: true,
    masthead: 'PERMANENT BOOKMARK COLLECTION',
    notes: {
      ko: { verdict: "북마크는 상설 전시. 실행은 아직 대여 중.", observation: "“나중에 해볼 것”을 폴더별로 저장하고 폴더만 다시 정리한다.", habitat: "북마크 탭의 가장 오래된 저장 폴더", reaction: "그 팁부터 써보고 후기 좀 줘.", alias: "실행 미소장 박물관" },
      en: { verdict: "Bookmarks on permanent display. Action still out on loan.", observation: "Organizes tips by what to do later, then reorganizes the folders.", habitat: "The oldest collection in the bookmarks tab", reaction: "Try the first tip and report back.", alias: "Museum of Untried Advice" },
      ja: { verdict: "ブクマは常設展示。実行は貸出中。", observation: "あとでやるコツを分類して、またフォルダだけ整理する。", habitat: "ブックマーク欄のいちばん古いフォルダ", reaction: "まず一個やって感想聞かせて。", alias: "未実行アドバイス博物館" },
    },
  },
  74: {
    edition: 'cutline',
    composed: true,
    masthead: 'EXECUTIVE SUMMARY',
    notes: {
      ko: { verdict: "달이 아름답다. 그래서 액션 아이템은요?", observation: "감성 트윗을 읽고 결론만 한 줄로 다시 정리한다.", habitat: "장문의 고백 아래 요약 요청", reaction: "달 보고 아무것도 안 해도 돼.", alias: "낭만 요약 담당" },
      en: { verdict: "Beautiful moon. What’s the action item?", observation: "Reads the sentimental post and reduces it to one next step.", habitat: "Under a long confession asking for a TL;DR", reaction: "You can just look at the moon.", alias: "Romance Summary Desk" },
      ja: { verdict: "月がきれいですね。で、次のアクションは？", observation: "感傷的なポストを読んで、結論だけ一行にする。", habitat: "長文の打ち明け話の下にある要約依頼", reaction: "月はただ眺めてていいんだよ。", alias: "ロマン要約係" },
    },
  },
  82: {
    edition: 'uncharted',
    composed: true,
    masthead: 'KNOWN UNKNOWNS',
    notes: {
      ko: { verdict: "모르는 곳은 지도에 정확히 표시했다. 출발은 아직이다.", observation: "“여긴 공부가 필요함”이라는 목록을 매주 정확하게 갱신한다.", habitat: "미지의 주제 목록과 출발 버튼 사이", reaction: "지도 되게 좋아. 우리 이제 가는 거야?", alias: "출발 전 탐험대" },
      en: { verdict: "Mapped the unknowns in detail. Departure still pending.", observation: "Updates the list of things to study with impressive accuracy.", habitat: "Between the reading list and the Start button", reaction: "Great map. Are we actually going?", alias: "Expedition Still at Base Camp" },
      ja: { verdict: "未知の場所は地図に正確に記載。出発はまだ。", observation: "「要勉強」の一覧は毎週きちんと更新する。", habitat: "学習リストと開始ボタンの間", reaction: "いい地図だね。で、いつ出るの？", alias: "出発前の探検隊" },
    },
  },
  86: {
    edition: 'graphite',
    composed: true,
    masthead: 'UNLISTED READING ROOM',
    notes: {
      ko: { verdict: "공부한 티는 안 냈는데 책갈피가 가방 밖으로 튀어나왔다.", observation: "기초 질문에는 모르는 척하고 혼자 원서까지 읽는다.", habitat: "조용한 새벽 열람 기록", reaction: "그거 처음 본다며. 왜 뒷장까지 외웠어?", alias: "비공개 열람실 단골" },
      en: { verdict: "Studied in secret. The bookmarks gave it away.", observation: "Plays dumb in the thread and quietly reads the original source.", habitat: "The late-night reading history", reaction: "You said it was new to you. Why do you know page forty?", alias: "Unlisted Reading Room Regular" },
      ja: { verdict: "勉強は内緒。かばんから栞がはみ出した。", observation: "リプでは知らないふり、裏で原典まで読む。", habitat: "深夜の閲覧履歴", reaction: "初見って言ったよね。なぜ40ページを暗唱できるの？", alias: "非公開閲覧室の常連" },
    },
  },
  100: {
    edition: 'blueprint',
    composed: true,
    masthead: 'PLANNED CASUAL POST',
    notes: {
      ko: { verdict: "“그냥 생각난 건데”를 올리기 위한 설계도 열두 장.", observation: "즉흥처럼 보이는 시간과 이모지까지 미리 결정한다.", habitat: "예약 게시물의 기획 폴더", reaction: "이 드립에도 회의록이 있어?", alias: "즉흥 게시물 설계 책임자" },
      en: { verdict: "Twelve blueprints for “random thought.”", observation: "Schedules the punctuation and emoji of a supposedly spontaneous post.", habitat: "The project folder behind the scheduled draft", reaction: "Were there minutes for this shitpost?", alias: "Chief Architect of the Offhand Post" },
      ja: { verdict: "「ふと思ったんだけど」のための設計図十二枚。", observation: "思いつきに見える投稿時刻も絵文字も先に決める。", habitat: "予約投稿の企画フォルダ", reaction: "このネタにも議事録あるの？", alias: "思いつき投稿の設計責任者" },
    },
  },
  5: {
    edition: 'softfocus',
    composed: true,
    masthead: 'SOFT FOCUS / LIVE',
    notes: {
      ko: { verdict: "다정한 답장 도착. 관찰 기록은 이미 작성 완료.", observation: "위로 멘션을 남기고 그 사람이 어제 한 말도 같이 기억한다.", habitat: "따뜻한 리플 아래 비공개 관찰 노트", reaction: "차 마시다 언제 CCTV 달았어?", alias: "다정 관찰 카메라" },
      en: { verdict: "A warm reply. The observation log is already complete.", observation: "Leaves a kind reply and remembers exactly what the person said yesterday.", habitat: "Private notes behind a warm reply", reaction: "When did you put up the camera?", alias: "Soft-Focus Observer" },
      ja: { verdict: "優しい返信が到着。観察記録は作成済み。", observation: "慰めのリプを送り、昨日の発言まで覚えている。", habitat: "優しいリプの裏の観察ノート", reaction: "お茶の間にいつ監視カメラ付けたの？", alias: "見守りカメラ係" },
    },
  },
  7: {
    edition: 'openingnight',
    composed: true,
    masthead: 'TONIGHT: MY DIARY',
    notes: {
      ko: { verdict: "오늘 일기 공개 낭독. 관객은 팔로워 전원.", observation: "비공개 메모에 썼던 얘기를 새벽 타임라인에 이어 쓴다.", habitat: "막 내릴 시간이 없는 공개 일기장", reaction: "오늘 공연도 보고 있다는 티 내면 안 되지?", alias: "공개 일기장 장기공연" },
      en: { verdict: "Tonight’s reading: the diary. All followers are seated.", observation: "Continues the private note on the timeline at two in the morning.", habitat: "A public diary without a curtain call", reaction: "Are we supposed to clap or pretend we didn’t see?", alias: "The Open Diary Residency" },
      ja: { verdict: "今夜の日記を朗読。客席にはフォロワー全員。", observation: "非公開メモの続きを深夜のTLに書く。", habitat: "終演時刻のない公開日記帳", reaction: "拍手するの？ 見なかったふり？", alias: "公開日記のロングラン公演" },
    },
  },
  14: {
    edition: 'weathercard',
    composed: true,
    masthead: 'ALL-CLEAR INSTRUCTIONS',
    notes: {
      ko: { verdict: "장대비가 내려도 안내 방송은 “다 잘될 거야.”", observation: "상황 설명이 끝나기 전에 긍정 답글을 먼저 올린다.", habitat: "우산 뒤집힌 사진의 첫 위로 멘션", reaction: "일단 우산부터 다시 펴볼까?", alias: "우중 낙관 안내원" },
      en: { verdict: "Torrential rain. Announcement: it’ll all work out.", observation: "Posts reassurance before anyone finishes explaining the problem.", habitat: "The first reply under a photo of an inside-out umbrella", reaction: "Could we start by fixing the umbrella?", alias: "All-Clear Weather Attendant" },
      ja: { verdict: "土砂降り。館内放送は「全部うまくいきます」。", observation: "事情を聞き終える前に前向きな返信を送る。", habitat: "傘が裏返った写真についた最初の励まし", reaction: "まず傘を戻してみない？", alias: "豪雨時ポジティブ案内係" },
    },
  },
  27: {
    edition: 'waterline',
    composed: true,
    masthead: 'VISIBLE ABOVE THE WATER',
    notes: {
      ko: { verdict: "수면 위엔 ㅋㅋ. 그 밑에 오늘치 전부가 매달려 있다.", observation: "낮엔 농담으로 답하고 새벽에 한 줄만 남긴다.", habitat: "새벽 한 줄을 올리고 지운 자리", reaction: "그 ㅋㅋ 붙이고 한참 쓰다 지웠지.", alias: "웃음 아래 침강물" },
      en: { verdict: "A little “lol” on the surface. The whole day hangs from it.", observation: "Replies with jokes in daylight and shows up at midnight with one heavy line.", habitat: "Where the late-night one-liner was deleted", reaction: "You typed a whole paragraph after that “lol,” didn’t you?", alias: "Weight Below the Waterline" },
      ja: { verdict: "水面には「笑」。その下に今日一日分が沈んでいる。", observation: "昼は冗談で返し、深夜に一文だけ残す。", habitat: "深夜の一文を消した跡", reaction: "その「笑」のあと、だいぶ書いて消したよね。", alias: "笑いの下の沈下物" },
    },
  },
  39: {
    edition: 'profiletriptych',
    composed: true,
    masthead: 'THREE BIOS, ONE DAY',
    notes: {
      ko: { verdict: "아침 바이오: 다 된다. 밤 바이오: 다 끝났다.", observation: "기분이 바뀔 때마다 계정 소개도 현행화한다.", habitat: "같은 날 만든 프로필 캡처 세 장", reaction: "점심 버전은 무슨 일이 있었던 거야?", alias: "프로필 일중 변동 기록" },
      en: { verdict: "Morning bio: anything is possible. Midnight bio: it’s over.", observation: "Updates the profile every time the mood changes.", habitat: "Three profile screenshots from the same day", reaction: "What happened in the lunchtime version?", alias: "Intraday Bio Bulletin" },
      ja: { verdict: "朝のプロフ「なんでもできる」。夜のプロフ「全部終わった」。", observation: "気分が変わるたびプロフィールも更新する。", habitat: "同じ日のプロフを撮った三枚のスクショ", reaction: "昼版には何があったの？", alias: "プロフ日中変動記録" },
    },
  },
  43: {
    edition: 'constellation',
    composed: true,
    masthead: 'THE COFFEE OMEN',
    notes: {
      ko: { verdict: "컵 자국 하나 관측. 운명과의 연결은 본인이 그렸다.", observation: "우연히 반복된 사소한 일을 묶어 인생 결론을 올린다.", habitat: "커피 사진 아래 한 문단짜리 신탁", reaction: "그건 컵 받침이 없어서 그래.", alias: "컵 자국 점성술사" },
      en: { verdict: "One coffee ring observed. The line to destiny was added later.", observation: "Threads together small coincidences and posts a life lesson.", habitat: "An oracle under a photo of a coffee cup", reaction: "That just means you need a coaster.", alias: "Coffee Ring Astrologer" },
      ja: { verdict: "コーヒーの輪染みを一つ観測。運命への線は本人が追記。", observation: "小さな偶然をつなげて人生訓を投稿する。", habitat: "コーヒー写真の下の御告げ", reaction: "コースターがなかっただけだよ。", alias: "輪染み占星術師" },
    },
  },
  45: {
    edition: 'lifeboat',
    composed: true,
    masthead: 'EVERYONE ABOARD',
    notes: {
      ko: { verdict: "남의 슬픔은 전부 구조 완료. 본인 자리는 남겨두지 않았다.", observation: "사연마다 달려가 위로 리플을 달고 자기 일은 뒤로 미룬다.", habitat: "서로 울어주는 인용에서 가장 바쁜 계정", reaction: "너도 보트에 타야 돼.", alias: "남의 눈물 구조대" },
      en: { verdict: "Rescued everybody’s feelings. Forgot to leave a seat for themself.", observation: "Rushes to the replies to comfort everyone and postpones their own stuff.", habitat: "Busiest mutual in an emotional quote chain", reaction: "You’re allowed to get in the boat too.", alias: "Other People’s Feelings Lifeguard" },
      ja: { verdict: "みんなの気持ちを救助完了。自分の席は確保し忘れた。", observation: "慰めのリプに駆けつけ、自分の用事はあと回し。", habitat: "一緒に泣く相互の中でいちばん忙しい人", reaction: "あなたもボートに乗っていいんだよ。", alias: "他人の涙の救助隊" },
    },
  },
  48: {
    edition: 'radar',
    composed: true,
    masthead: 'UNCONFIRMED INCOMING',
    notes: {
      ko: { verdict: "“ㅇㅋ” 한 건 포착. 위협 수위는 확대 해석 중.", observation: "마침표 하나를 팀 전체의 기류처럼 읽는다.", habitat: "짧은 답장 뒤 의미 분석 회의", reaction: "내가 그때 그냥 한 손으로 쳤어.", alias: "답장 감도 최대 레이더" },
      en: { verdict: "One “ok” detected. Alarm at max.", observation: "Reads a full stop as a group decision about them.", habitat: "The debrief immediately after a short reply", reaction: "I was typing with one hand.", alias: "Reply Radar at Maximum Sensitivity" },
      ja: { verdict: "「了解」を一件捕捉。脅威レベルは拡大解釈中。", observation: "句点ひとつからグループ全体の空気を読む。", habitat: "短い返信の直後に始まる意味分析会議", reaction: "あのとき片手で打ってただけ。", alias: "感度最大の返信レーダー" },
    },
  },
  55: {
    edition: 'rewind',
    composed: true,
    masthead: 'ALWAYS IN REWIND',
    notes: {
      ko: { verdict: "타임라인 최신 글도 시작은 “그때 우리 때는.”", observation: "지금 유행을 이야기하다 옛날 타임라인으로 되감는다.", habitat: "옛 계정 캡처를 또 올리는 기념일", reaction: "그 시절 얘기 지난주에도 재방송했어.", alias: "전성기 재방 편성자" },
      en: { verdict: "The newest post still opens with “back in my day.”", observation: "Starts on a current meme and rewinds to an older timeline.", habitat: "An anniversary post with the same ancient screenshot", reaction: "That episode already reran last week.", alias: "Glory Days Rerun Scheduler" },
      ja: { verdict: "最新ポストも出だしは「昔はね」。", observation: "今のネタから昔のTLへ巻き戻す。", habitat: "古い垢のスクショをまた載せる記念日", reaction: "その時代の話、先週も再放送してた。", alias: "全盛期再放送担当" },
    },
  },
  59: {
    edition: 'wreckreport',
    composed: true,
    masthead: 'THE INCIDENT MINUTE BY MINUTE',
    notes: {
      ko: { verdict: "넘어진 건 3초. 경위 설명은 17트윗.", observation: "실패 과정을 시간대별로 다시 올려 원본보다 길게 남긴다.", habitat: "“망했다” 다음 날 올라오는 추가 경위", reaction: "나 이제 사고 시각까지 외웠어.", alias: "실패 속보 연속 보도팀" },
      en: { verdict: "The fall took three seconds. The incident thread took seventeen posts.", observation: "Reconstructs every minute of a small failure in more detail than the event itself.", habitat: "The follow-up investigation one day after “I blew it”", reaction: "I know the exact time of impact now.", alias: "Failure Rolling News Desk" },
      ja: { verdict: "転んだのは三秒。経緯説明は十七ポスト。", observation: "失敗を時系列で再構成して、実際より長く公開する。", habitat: "「終わった」の翌日に上がる追加報告", reaction: "もう事故発生時刻まで覚えたよ。", alias: "失敗速報の続報班" },
    },
  },
  61: {
    edition: 'threadwall',
    composed: true,
    masthead: 'RELATIONSHIP MAP / PUBLIC',
    notes: {
      ko: { verdict: "맞팔과 손절이 전부 공개 지도에 업데이트됐다.", observation: "프로필과 고정글만 읽어도 이번 주 관계도가 보인다.", habitat: "이름 없이도 누군지 다 아는 인용", reaction: "우리 얘기 거기 다 나와 있던데.", alias: "공개 관계도 갱신 담당" },
      en: { verdict: "New mutuals and unfollows are already on the public map.", observation: "The bio and pinned post reveal exactly who is close this week.", habitat: "The unnamed quote everybody recognizes", reaction: "Our whole situation was on there.", alias: "Public Relationship Map Editor" },
      ja: { verdict: "相互も縁切りも公開地図に更新済み。", observation: "自己紹介と固定ポストだけで今週の相関図が読める。", habitat: "名前なしでも誰の話かわかる引用", reaction: "うちの件、そこに全部載ってたよ。", alias: "公開相関図の更新係" },
    },
  },
  65: {
    edition: 'switchboard',
    composed: true,
    masthead: 'ANYONE ON THE LINE?',
    notes: {
      ko: { verdict: "열어둔 연락선은 열두 개. 기다리는 건 답장 하나.", observation: "바이오와 고정글에 멘션 환영을 써두고 계속 알림을 본다.", habitat: "“아무나 말 걸어줘” 다음 새로고침", reaction: "나한테 먼저 걸어도 돼.", alias: "맡겨둔 전화 없는 교환원" },
      en: { verdict: "Twelve lines open. Waiting for one reply.", observation: "Pins “DMs open” and keeps refreshing notifications.", habitat: "One refresh after “someone please talk to me”", reaction: "You can call me first, you know.", alias: "Switchboard with No Incoming Calls" },
      ja: { verdict: "回線は十二本。待っているのは返信ひとつ。", observation: "プロフと固定に「リプ歓迎」。通知欄を何度も見る。", habitat: "「誰か話しかけて」の次の更新", reaction: "こっちに先に話しかけてもいいよ。", alias: "着信待ちの交換手" },
    },
  },
  68: {
    edition: 'rapidreply',
    composed: true,
    masthead: 'REPLY SERVICE / OPEN 24H',
    notes: {
      ko: { verdict: "멘션 올린 지 8초. 이미 상담이 종료됐다.", observation: "짧은 인사에도 감사 인사와 후속 안내를 붙여 답한다.", habitat: "답글 속도가 원글보다 빠른 계정", reaction: "인사한 거였지 문의 접수한 게 아닌데.", alias: "리플 즉시 상담 창구" },
      en: { verdict: "Eight seconds since the mention. Ticket already resolved.", observation: "Answers a greeting with a thank-you and next steps.", habitat: "The account whose reply is faster than the post", reaction: "That was a hello, not a support ticket.", alias: "Instant Reply Help Desk" },
      ja: { verdict: "メンションから八秒。もう対応完了。", observation: "挨拶にお礼と次の手順まで添えて返信する。", habitat: "元ポストよりリプが速いアカウント", reaction: "挨拶しただけで問い合わせじゃないよ。", alias: "リプ即応窓口" },
    },
  },
  69: {
    edition: 'reactionmask',
    composed: true,
    masthead: 'REACTION PLAYBACK',
    notes: {
      ko: { verdict: "리액션은 저장됐다. 대화 내용은 저장되지 않았다.", observation: "완벽한 놀람과 공감을 보인 뒤 다음 날 같은 질문을 한다.", habitat: "“헐 진짜요?”가 연속 재생되는 대화", reaction: "어제 설명한 게 지금 이 얘기야.", alias: "공감 표정 재생기" },
      en: { verdict: "Reaction saved. Conversation discarded.", observation: "Delivers perfect surprise, then asks the same question tomorrow.", habitat: "The chat with “omg really?” on loop", reaction: "This is what I explained yesterday.", alias: "Reaction Playback Machine" },
      ja: { verdict: "リアクションを保存。会話の内容は未保存。", observation: "驚きも共感も完璧。翌日また同じことを聞く。", habitat: "「え、ほんと？」が連続再生される会話", reaction: "昨日説明したのがこの話だよ。", alias: "共感リアクション再生機" },
    },
  },
  75: {
    edition: 'sunsetstall',
    composed: true,
    masthead: 'MIDNIGHT FEELINGS FOR SALE',
    notes: {
      ko: { verdict: "노을은 방금 졌고, 감성은 진열대에 방금 들어왔다.", observation: "진짜로 감동하고 그 순간을 포장해서 타임라인에 진열한다.", habitat: "새벽 한 줄 옆 노을 사진 매대", reaction: "그 감성, 오늘만 파나요?", alias: "노을 소매점" },
      en: { verdict: "The sun just set. The feelings are now on the shelf.", observation: "Genuinely feels it and then packages it for the timeline.", habitat: "The sunset photo display beside a midnight one-liner", reaction: "Is that feeling a limited release?", alias: "Retailer of Sunsets" },
      ja: { verdict: "夕日が沈んだ。その感情はただいま入荷。", observation: "本気で感動して、その瞬間を包装してTLに並べる。", habitat: "深夜の一文の隣にある夕焼け売り場", reaction: "そのエモさは今日限定ですか？", alias: "夕焼け小売店" },
    },
  },
  77: {
    edition: 'evidenceheat',
    composed: true,
    masthead: 'ARGUMENT AT BOILING POINT',
    notes: {
      ko: { verdict: "전제 하나: 화가 났다. 근거는 이 전제에서 모두 파생됐다.", observation: "감정적으로 답하기 싫다고 말한 뒤 반박을 다섯 개 올린다.", habitat: "번호 매겨진 인용 속 마지막 문단", reaction: "요점은 화났다는 거 맞지?", alias: "감정 근거 제출인" },
      en: { verdict: "Premise one: I’m mad. All evidence follows from premise one.", observation: "Says they won’t answer emotionally, then posts five rebuttals.", habitat: "The last numbered paragraph of the quote post", reaction: "So the main point is that you’re mad, right?", alias: "Submitter of Emotional Evidence" },
      ja: { verdict: "前提一：腹が立った。根拠はすべてこの前提から派生。", observation: "感情的には返さないと言って反論を五つ並べる。", habitat: "番号付き引リツの最後の段落", reaction: "要するに怒ってるんだよね？", alias: "感情の根拠提出人" },
    },
  },
  80: {
    edition: 'hotmic',
    composed: true,
    masthead: 'THE MIC WAS LIVE',
    notes: {
      ko: { verdict: "전송 확인창이 뜨기도 전에 이미 솔직했다.", observation: "생각과 게시 사이 거리가 짧아서 친구들이 후속 공지를 써준다.", habitat: "“이거 지워야 하나” 직전의 게시물", reaction: "정정문은 이번에도 우리가 쓰면 돼?", alias: "전송 전 검토 생략 생방송" },
      en: { verdict: "The confirmation dialog hadn’t loaded. They’d already been honest.", observation: "Posts straight from the thought and leaves the follow-up to friends.", habitat: "The moment before “should I delete this?”", reaction: "Are we writing the correction again?", alias: "Live Without a Review Button" },
      ja: { verdict: "確認画面より先に本音が出た。", observation: "思いつきから投稿までが短く、後始末は友だちが担当。", habitat: "「これ消したほうがいいかな」の直前", reaction: "今回も訂正文は私たちが書くの？", alias: "送信前チェックなしの生配信" },
    },
  },
  98: {
    edition: 'crackcast',
    composed: true,
    masthead: 'LIVE CRACK REPORT',
    notes: {
      ko: { verdict: "댓글 하나로 금이 갔다. 균열 경과는 실시간 공개 중.", observation: "한 줄에 마음이 상하면 그 상태를 다시 여러 줄로 올린다.", habitat: "타임라인에 계속 올라오는 마음 상태 속보", reaction: "읽었어. 이제 잠깐 화면 내려놓자.", alias: "실시간 균열 중계자" },
      en: { verdict: "One reply left a crack. Updates are live.", observation: "A one-line reply hurts, and the recovery gets multiple posts.", habitat: "The timeline’s ongoing condition updates", reaction: "I saw it. Can we put down the phone for a second?", alias: "Live Crack Broadcaster" },
      ja: { verdict: "リプ一件でひび。経過はリアルタイム公開中。", observation: "一行で傷ついて、その状態をまた何行も投稿する。", habitat: "TLに続く気持ちの速報欄", reaction: "読んだよ。ちょっと画面置こう。", alias: "ひび割れ実況係" },
    },
  },
};

export const fieldLabels = {
  ko: { title: '감정소 관찰 기록', alias: '별칭', observation: '대표 관찰 행동', habitat: '주요 출몰지', reaction: '팔로워 예상 반응' },
  en: { title: 'Bureau field notes', alias: 'Alias', observation: 'Observed in the wild', habitat: 'Usually found', reaction: 'Mutuals say' },
  ja: { title: '鑑定所の観察記録', alias: '通称', observation: '目撃された行動', habitat: 'よくいる場所', reaction: '相互の反応' },
} as const;
