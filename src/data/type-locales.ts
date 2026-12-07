/** Hand-localized AuraCheck display copy, indexed by stable result IDs. */
import type { Locale } from '../lib/locale';
import { chineseCase } from './chinese-cases';
export type AuraLocale = Locale;
import { specimens } from './specimens';

type AuraCopy = { id: number; name: string; roast: string; strength: string; weakness: string };
type Fields = readonly [name: string, roast: string, strength: string, weakness: string];
type Translation = readonly [en: Fields, ja: Fields];
const translations: Readonly<Partial<Record<number, Translation>>> = {
  1: [["Low-Key Ace","You pretend not to care who notices you carried the team.","You let results speak.","Silence still stings."],["隠れ実力者","実力を隠すふりで、誰かが気づくのを一番待ってる。","結果で語れる。","気づかれないとひっそりすねる。"]],
  2: [["Argument Final Boss","People know better than to fight you in the replies. So do you.","Your words land.","You win arguments and lose allies."],["リプ欄のラスボス","あなたに勝てる人は少ない。本人が一番わかってる。","言葉に重みがある。","勝つたびに味方が減る。"]],
  3: [["Unidentified Account","I read everything and still have no idea who you are. A genuine feat.","Nobody can box you in.","Nobody can remember you either."],["正体不明アカウント","全部読んでも何者かさっぱり。もはや才能。","決めつけられない。","覚えてももらえない。"]],
  4: [["Walking Press Release","Your bio is a résumé and your feed is its press kit.","You attract opportunities.","Everyone knows your work but not you."],["歩くプレスリリース","自己紹介は履歴書、投稿はプレスリリース。","チャンスを呼び込める。","実績は見えるけど本人が見えない。"]],
  5: [["Friendly Surveillance","The words are warm. The eyes are recording everything.","You read people quickly.","The warmth can feel rehearsed."],["愛想のいい監視カメラ","言葉はやさしい。目は全部録画中。","人を見る目がある。","作り笑顔だとたまにバレる。"]],
  6: [["Human RSS Feed","You curate everyone's thoughts beautifully. Where are yours?","You find and organize the good stuff.","The links are memorable. You aren't."],["人間RSSフィード","他人の情報はきれいに並ぶ。あなたの考えはどこ？","役立つ情報を拾うのが速い。","リンクだけが印象に残る。"]],
  7: [["The Open Diary","Your diary accidentally hit Publish three posts ago.","Honesty makes people feel less alone.","Too much venting sends people to Mute."],["公開日記アカウント","三投稿前から、日記の公開ボタンが入りっぱなし。","素直さが共感を呼ぶ。","吐き出し続けるとミュートされる。"]],
  8: [["Professional Button-Pusher","You poke the timeline, then call the backlash a thought experiment.","You ask what others won't.","Provoking people can become the point."],["火種をまく思索家","刺さることを言って、荒れたら「考えるきっかけです」。","人が避ける問いを出せる。","考えるより荒らすのが目的になりがち。"]],
  9: [["Daily Archivist","You never skip a day. Your only reader might still be you.","Consistency is a real asset.","Logging life can crowd out living it."],["皆勤賞の記録係","一日も欠かさず記録。読者は自分を入れて一人かも。","続けられるのは武器。","記録するために生き始める。"]],
  10: [["Permanently Recalculating","Your bio changes every quarter. The GPS is still recalculating.","You can try different paths.","Keeping every option open keeps you in place."],["ずっとルート再検索中","季節が変わるたびに自己紹介も変わる。まだ再検索中。","方向を柔軟に変えられる。","選択肢を残しすぎて進まない。"]],
  11: [["Subtle Snob","Every sentence ends with an invisible “I'm not like the rest of you.”","You have high standards.","Your subtlety isn't subtle."],["上から目線の隠し味","文末に毎回、見えない「自分は違う」が入ってる。","自分なりの厳しい基準がある。","隠し味のわりに味が濃い。"]],
  12: [["Likes-Powered","Three likes can save your whole afternoon. Notifications know this.","You know what lands.","A quiet timeline gets to decide your mood."],["いいね充電式","いいね三つで午後の元気が戻る。電源は通知。","何が刺さるか感覚でわかる。","通知が静かなだけで気分まで沈む。"]],
  13: [["Friendly With Fences","You're kind right up to the line. Beyond that: concrete.","You protect your energy.","There may be more walls than doors."],["境界線の番人","親切なのは線の手前まで。一歩越えると壁。","気力を守れる。","壁だらけで入口が見つからない。"]],
  14: [["Mandatory Sunshine","“Everything will be fine!” sounds less like comfort and more like a rule.","You lift the mood.","Optimism won't fix what you won't face."],["強制ポジティブ担当","「全部うまくいく！」が励ましより規則になってる。","場を明るくできる。","前向きな言葉だけでは問題は直らない。"]],
  15: [["Reality Check","Everyone else is dreaming. You already opened a spreadsheet.","You're useful in a crisis.","You cut potential along with fantasy."],["現実チェック係","みんなが夢を語る横で、もう表計算を開いてる。","いざという時に頼れる。","夢を削るついでに可能性も切る。"]],
  16: [["Moving Goalpost","Yesterday's post disagrees with today's. Funny how you've forgotten both.","You adapt fast.","People screenshot instead of trusting you."],["意見は毎日アップデート","昨日と言ってることが違う。聞いたら昨日の記憶もない。","切り替えが速い。","信用より先にスクショが残る。"]],
  17: [["Silent Judge","You haven't said a word. The room has already been graded.","You observe before speaking.","Nobody knows what you think."],["無言の採点係","口は開かないのに、頭の中では全員採点済み。","話す前によく観察する。","黙りすぎて本音が伝わらない。"]],
  18: [["Your Own Research Project","You know every flaw in exquisite detail. Fixing one is still on the agenda.","You can name your blind spots.","Analysis substitutes for action."],["自分研究の博士","弱点の分析は博士級。対策はまだ計画書の中。","自分の盲点に気づける。","分析して満足し、行動は後回し。"]],
  19: [["Assigned Entertainer","You keep the chat laughing, then go home and switch to silent mode.","You break the tension.","Jokes crowd out serious conversations."],["盛り上げ役、営業終了","場を笑わせて、帰宅すると一番静か。","気まずい空気をほぐせる。","笑いが役割になって本音を話せない。"]],
  20: [["Expert Topic Dodger","A hard question appeared. How are we talking about memes already?","You defuse tense moments.","Avoided problems come back."],["話題そらしの達人","大事な質問が来たのに、気づけばミームの話。","険悪な空気をやわらげる。","避けた問題はしれっと戻ってくる。"]],
  21: [["Repost Main","Other people wrote most of your timeline. Do they pay rent?","You spot a good post.","Your own voice stays behind Repost."],["リポスト専","タイムラインの大半が他人の投稿。家賃もらってる？","いい投稿を見つける目がある。","自分の意見はリポストの裏。"]],
  22: [["Post and Ghost","One post, then you're gone. Your account is mostly a footprint.","Social media doesn't own your time.","Nobody gets a second chance to remember you."],["投稿して即ログアウト","一件投げてすぐ消える。アカウントというより足跡。","SNSに振り回されない。","覚えてもらう暇がない。"]],
  23: [["Reply Guy on Duty","Your own feed is quiet. Somebody posts a take and suddenly you're on shift.","You think fast on your feet.","You neglect your own turf."],["リプ欄の常駐勢","自分のTLは静かなのに、他人のリプ欄には毎回いる。","反応が速く、議論の体力もある。","他人の場所ばかりで自分の場所が空っぽ。"]],
  24: [["Twelve-Part Threadsmith","A one-post story somehow became Part 1 of 12.","You make long ideas readable.","Most people liked Part 1 and left."],["全12回のスレ職人","一投稿で済む話が、気づけば全12回。","長い話を読みやすく組める。","一投目だけいいねして帰られる。"]],
  25: [["Algorithm's Favorite","You optimize the hour, hook and hashtag. Where's the human in that spreadsheet?","You understand reach.","Reach doesn't make you memorable."],["アルゴリズムの優等生","時間も書き出しもタグも最適化。人間味だけ未実装。","投稿が広がる仕組みを知っている。","届くことと記憶に残ることは別。"]],
  26: [["Serious Face On","Every sentence wears a suit. Even the one with nothing to say.","You choose words carefully.","Nobody gets to see you laugh."],["真面目顔モード","中身のない一文までスーツで出てくる。","言葉を慎重に選べる。","素で笑うところを誰も知らない。"]],
  27: [["Depth in Disguise","You hide behind “lol,” then drop one devastating line at 2 a.m.","You have humor and depth.","Feelings get lost inside your jokes."],["冗談に深みを隠す人","笑でごまかして、深夜二時の一文だけ妙に重い。","ユーモアと深さがある。","冗談の中の本音は伝わらない。"]],
  28: [["Forever in Drafts","You have plenty to say. The Delete key hears most of it.","There's substance waiting to get out.","The draft folder is your comfort zone."],["下書きから出られない人","言いたいことは山ほどある。聞いてるのは削除キーだけ。","出せば光るものがある。","下書きの居心地がよすぎる。"]],
  29: [["Heavily Curated Human","Your feed looks immaculate. Is there an unedited edition?","You present yourself deliberately.","Too much polish makes you hard to relate to."],["加工しすぎた自分","投稿は完璧。無加工版はどこで見られる？","見せたい印象を作れる。","磨きすぎて生身の感じが消える。"]],
  30: [["Just Existing","Nothing weird. Nothing dramatic. The analyzer ran out of material.","You stay out of needless drama.","You're easy to forget in a crowded feed."],["ただ普通に生きてる人","変なところもドラマもない。分析機が黙った。","無駄な騒ぎに巻き込まれない。","人の多い場所では印象に残らない。"]],
  31: [["Unsolicited Lecturer","Nobody asked, but class is already in session.","You make dense information clear.","People feel corrected instead of helped."],["頼まれてない講師","誰も聞いてないのに、もう授業が始まってる。","難しいことを説明できる。","助言より説教っぽく聞こえる。"]],
  32: [["Excuse Architect","Every bad decision comes with a defense good enough to publish.","You recover without beating yourself up.","Explaining mistakes keeps you from fixing them."],["言い訳の設計士","失敗のたびに論文にできそうな弁明がつく。","必要以上に自分を責めない。","説明だけうまくなって同じ失敗をする。"]],
  33: [["Late Congratulations","“They got lucky” comes out faster than “good for them.”","Competition can motivate you.","Their wins take up your energy."],["祝福が一拍遅い人","「おめでとう」より「運がよかったね」が先に出る。","競争心を力にできる。","他人の成功に自分の気力を使いすぎる。"]],
  34: [["Competitive Humility","“I just got lucky” is a tiny ribbon around a huge trophy.","You come across as approachable.","Everyone can see the brag through the wrapper."],["謙遜パフォーマー","「たまたまです」で巨大なトロフィーを包んでる。","人が近づきやすい。","包装してあっても自慢が透ける。"]],
  35: [["Undiscovered Genius, Allegedly","The world hasn't noticed you. It's busy not noticing everyone.","You believe in your value.","Blaming the audience won't grow it."],["世間がまだ追いついてない人","世間が気づいてくれない？　世間は基本、他人に興味がない。","自分の価値を信じられる。","世間のせいにするほど届かない。"]],
  36: [["Grudge Archivist","You smiled and let it go. Into a carefully indexed folder.","You have serious follow-through.","Grudges don't make winning feel good."],["根に持つアーカイブ係","笑って流したよ。索引をつけたフォルダにね。","決めたことは最後までやる。","恨みが燃料だと勝ってもすっきりしない。"]],
  37: [["Secretly Checking Views","“Nobody will see this.” Refresh. Refresh. Refresh.","You can get noticed without taking over.","Nobody knows you wanted them to notice."],["こっそり閲覧チェック勢","「誰も見ないだろうけど」投稿。更新、更新、更新。","出しゃばらず存在感を出せる。","見てほしかったことが伝わらない。"]],
  38: [["Reads the Room, Loses the Plot","You read the room so fast your own opinion never catches up.","You fit almost anywhere.","You forget what you wanted."],["空気は読める、自分は後回し","場の空気を読むのが速すぎて、自分の意見が追いつかない。","どんな場でもなじめる。","周りを優先して自分の希望を忘れる。"]],
  39: [["Timeline Roller Coaster","On top of the world at breakfast. End of the world by midnight.","You express feelings vividly.","Nobody knows what mood they're opening."],["タイムライン急降下コース","朝は天下、深夜は世界の終わり。見てる側が酔う。","感情が生き生きと伝わる。","次の投稿のテンションが読めない。"]],
  40: [["Off the Clock, Allegedly","Even brunch has a takeaway. Rest somehow became a KPI.","Your professional focus is real.","It's hard to find you under the job title."],["休日も業務時間","ブランチにまで学びがある。休息すらKPI。","仕事への集中力が高い。","肩書きの下にいる本人が見えない。"]],
  41: [["One-Day-Late Trend Surfer","You catch every meme one day after it peaked.","You rarely miss the conversation.","When the trend ends, so does your material."],["一日遅れの流行サーファー","流行りのネタには必ず乗る。一日遅れで。","会話についていける。","流行が終わるとネタも尽きる。"]],
  42: [["Professional Contrarian","You follow every trend to know what not to like.","Your taste doesn't need permission.","Saying no to everything isn't a taste."],["逆張りのプロ","何を嫌うか決めるために流行はしっかり見てる。","周りに合わせず好みを持てる。","何でも拒んで、いいものまで逃す。"]],
  43: [["Everything Is a Sign","A coffee isn't enough. It has to be a metaphor for your life.","You see poetry in ordinary moments.","If everything's special, nothing stands out."],["全部に意味がある人","コーヒー一杯で終われない。人生の話までセット。","日常の小さな特別を見つける。","全部が特別だと、何も特別じゃない。"]],
  44: [["The So-What Account","The timeline is crying and you're asking what the point was.","You stay steady under pressure.","People stop sharing their excitement with you."],["「で？」担当","タイムラインが泣いてる横で「で、何が言いたいの？」。","感情に流されにくい。","ワクワクする話を持ち込まれなくなる。"]],
  45: [["Secondhand Feelings","You've cried for three strangers today. Checked in on yourself yet?","People feel safe opening up.","You take on more feelings than you can hold."],["もらい泣きの常連","今日も知らない人の話で三回泣いた。自分の気持ちは見た？","人が本音を話しやすい。","他人の気持ちを抱えて自分が先に疲れる。"]],
  46: [["Read-Only Lurker","You know every player in the drama but never set foot on the field.","You stay out of pointless fights.","Staying out of everything looks like not caring."],["引リツまで追うROM専","登場人物は全員把握。でもフィールドには一歩も出ない。","ネットの争いに流されない。","関わらなさすぎて無関心に見える。"]],
  47: [["Quietly Above It All","When you say “people these days,” you somehow don't count as people.","Your standards are clear.","Everyone sees your ranking system."],["さりげない選民意識","「最近の人は」で始まる話に自分だけ含まれてない。","好みと基準がはっきりしている。","頭の中のランク分けが見える。"]],
  48: [["Radar Set Too High","A neutral sentence went by and your radar found a personal attack.","You spot unfairness fast.","False alarms bury real ones."],["空リプ検知班","何気ない一言からも、自分への攻撃を拾ってくる。","不公平に気づくのが速い。","誤報が本当の問題を埋めてしまう。"]],
  49: [["Wrong With Confidence","You didn't consider being wrong. That's not the same as being right.","You act decisively.","Certainty makes mistakes harder to fix."],["自信は満点、根拠は別","間違う想定をしてないだけ。正しいって意味じゃない。","迷わず決断できる。","間違ったときも自信満々で修正が遅い。"]],
  50: [["Just My Opinion, Maybe","You end every sentence with “I guess.” It's your opinion. Who are you asking?","You listen and reconsider.","Other people end up deciding for you."],["たぶんそう思います係","文末が全部「かも」。あなたの意見なのに誰の許可待ち？","相手の話を聞いて考え直せる。","自分で決める番を他人に渡しがち。"]],
  51: [["Advice-Wrapped Flex","“Hope this helps” starts your three-part success story.","You've got useful experience.","The advice gets buried under the victory lap."],["助言の包装紙で自慢","「参考までに」で成功談が三部作になる。","役立つ経験がある。","助言が自慢に埋もれる。"]],
  52: [["Bookmark Museum","You save every great tip. The action exhibit is still closed.","You're open to learning.","Tomorrow never arrives."],["ブックマーク博物館","助言は全部保存。実行編は準備中のまま。","学ぶ気はある。","明日が来ない。"]],
  53: [["Sample Size: One","It happened to you once, so that's how the world works.","Experience teaches you fast.","Your experience isn't everyone's."],["サンプル数、1","自分に一度起きたことが「世の中そういうもん」になる。","経験から学ぶのが早い。","自分の経験を全員に当てはめる。"]],
  54: [["Self-Erasing Expert","You've done a lot. “It was nothing” deletes all of it.","You have skill without swagger.","People take your low estimate at face value."],["自分の実績を消す人","いろいろできるのに「大したことない」で全部消す。","実力があっても偉ぶらない。","自分を安く見積もると、そのまま扱われる。"]],
  55: [["Back in My Day","Every story starts with “back then.” How's today going?","You have plenty of stories.","People know the old you better than the current one."],["昔話の定番ゲスト","「昔の自分は」が毎回の書き出し。今日の話は？","話の引き出しが多い。","今より昔の自分が知られてる。"]],
  56: [["Coming Soon Forever","You post roadmaps. The release date remains a mystery.","You see the big picture.","The future keeps arriving as an announcement."],["ずっと近日公開","計画も夢もロードマップも出てる。発売日だけ謎。","大きな構想を描ける。","未来が告知で終わる。"]],
  57: [["The Permanent Now","Today. Now. Immediately. Is ignoring tomorrow a philosophy or an escape?","You're quick to act.","The next step never gets planned."],["今しか見ない派","今日、今、すぐ。明日を見ないのは哲学？　それとも逃げ？","今を楽しんですぐ動ける。","次の一手が決まらない。"]],
  58: [["Delete the Mess","Wins stay up. Disasters quietly vanish. Nice editing.","You manage your image well.","Nobody sees what it took to get there."],["失敗だけ非公開","成功は残して、事故は静かに削除。編集がうまい。","見せ方を管理できる。","苦労は誰にも伝わらない。"]],
  59: [["Flop Story Regular","You tell failure stories in so much detail nobody gasps anymore.","You make mistakes relatable.","People always expect the crash."],["失敗談のレギュラー","失敗を細かく語りすぎて、もう誰も驚かない。","失敗すら話にできる。","次も失敗する役だと思われる。"]],
  60: [["Highlights Only","Your timeline is an awards ceremony with the human moments cut.","You have real results.","Admiration doesn't always become affection."],["成功だけダイジェスト","タイムラインは表彰式。素の場面は全カット。","見せられる成果がある。","すごいとは思われても親しみは湧かない。"]],
  61: [["Public Relationship Diary","One scroll shows who you're close to and who fell out with you.","You take relationships seriously.","Your private life became spectator content."],["人間関係が公開日記","誰と仲がよくて誰と揉めたか、一スクロールでわかる。","人付き合いに真剣。","私生活が観戦コンテンツになる。"]],
  62: [["Locked-Account Energy","It's impossible to tell whether you have friends. Security is tight.","You keep private things private.","Nobody knows how to get closer."],["交友関係は厳重ロック","友達がいるかすらわからない。機密レベルが高い。","私生活を守れる。","近づくきっかけを渡さない。"]],
  63: [["Solo, With an Audience","Solo dinner, movie, drink. Sure the audience isn't part of the plan?","You can have fun alone.","Announcing independence undercuts it."],["観客つきソロ活","ひとり飯、ひとり映画、ひとり飲み。観客も計画のうち？","一人でも楽しめる。","一人で平気と連呼すると逆効果。"]],
  64: [["Strategic Name-Dropper","That name did not fall into your sentence by accident.","You connect people well.","Contacts don't prove competence."],["さりげない人脈アピール","今の名前、偶然その会話に落ちてきたわけじゃないよね。","人をつなぐのがうまい。","人脈は実力の証明にならない。"]],
  65: [["Please Interact","“Let's connect” is on every surface. The pixels look desperate.","You're welcoming and proactive.","Pushing for replies can push people away."],["相互募集中の常連","「絡んでください」が画面中にある。画素から必死さが出てる。","自分から近づける。","押しすぎて相手が引く。"]],
  66: [["Interaction Avoidance Expert","Mentions? Didn't see them. DMs? Definitely didn't see them.","You protect your pace.","Good people bounce off the wall too."],["交流回避の達人","メンション？見てない。DM？もちろん見てない。","自分のペースを守る。","いい人まで壁にはじかれる。"]],
  67: [["No Reply Is a Brand","You're not slow. You've made not responding a personality.","You protect your time.","People eventually stop trying."],["返信しないのが持ち味","遅いんじゃない。返さないことを個性にしてる。","通知に時間を奪われない。","相手が連絡を諦める。"]],
  68: [["Human Help Desk","Every reply in sixty seconds. Does X pay you for support?","Your energy makes chats lively.","Others can feel pressured to reply as fast."],["人間サポート窓口","全部に一分以内で返事。Xから時給出てる？","反応がよく話が弾む。","即レスすぎて相手にも圧をかける。"]],
  69: [["Performative Interest","The “Wait, seriously?!” was flawless. What were they talking about again?","You make conversations easy.","People eventually hear the canned reaction."],["興味あるふりが上手","「えっ、マジ？」の演技は完璧。で、何の話だった？","相手を気分よく話させる。","自動返信っぽさはいつかバレる。"]],
  70: [["The Unbothered Announcement","You wrote a whole post about how little you care.","You keep your cool.","People are starting to return the favor."],["興味ありません宣言","興味ないことを伝えるために一投稿使ってる。","冷静な印象を作れる。","みんなもあなたに興味をなくす。"]],
  71: [["World Builder","Your inside jokes need a glossary and a visitor's map.","You have an original voice.","Your huge world has one resident."],["自分の世界を建築中","身内ネタに用語集と観光マップが要る。","独自の色を出せる。","世界は広いのに住人は自分だけ。"]],
  72: [["Fandom Full-Timer","Someone else's memes, stage and universe. Where's yours?","You absorb what works around you.","Without their setup, your voice disappears."],["推しの界隈に常駐","ネタも舞台も世界観も借りもの。自前はどこ？","周りのいいところを吸収する。","舞台がなくなると自分の声も消える。"]],
  73: [["Philosophy, With Likes","You asked what existence means, then checked the likes.","You ask big questions.","Big words hide thin thoughts."],["哲学、いいね待ち","存在の意味を問うた直後に、いいね数を見てる。","大きな問いを立てる。","難しい言葉で浅い考えを隠す。"]],
  74: [["Utility First, Always","A moving post goes by and you ask for action items.","You get straight to what works.","You miss fun that has no practical use."],["実用性しか勝たん","感動する話が流れてきても、まず「で、結論は？」。","役立つところへすぐ行ける。","何にも役立たない楽しさを逃す。"]],
  75: [["Mood for Sale","Midnight caption, sunset photo, perfect melancholy. The mood has a price tag.","You know how to set a scene.","People doubt a feeling that looks packaged."],["エモさを店頭販売","深夜、夕焼け、意味深な一行。エモさに値札がついてる。","雰囲気を作るのがうまい。","商品っぽいと本気か疑われる。"]],
  76: [["Weaponized Logic","You brought airtight logic to a chat that needed a little kindness.","You support what you say.","Nobody wants to debate every passing thought."],["理性を武器にする人","共感がほしい場に、完璧な論破を持ち込む。","言葉に根拠を添えられる。","雑談まで討論になる。"]],
  77: [["Anger in a Lab Coat","Nice numbered list. It's still a list of reasons you're mad.","You stand up for your beliefs.","Anger shows through the formatting."],["白衣を着た怒り","箇条書きは論理的。でも並んでるのは怒ってる理由。","信念を守れる。","体裁を整えても怒りが透ける。"]],
  78: [["Feelings on Schedule","You get emotional at exactly the most effective moment. Neat timing.","You know what moves people.","Even honesty starts to look staged."],["感情の出番は計算済み","一番効く瞬間に感極まる。タイミングがきれいすぎる。","人の心を動かせる。","作戦が見えたら本音まで疑われる。"]],
  79: [["Scheduled Candor","“Honestly” wasn't improvised. It was in the brief.","You know how to earn trust.","Planned candor can undermine it."],["予約投稿の本音","「正直に言うと」はアドリブじゃない。企画書にある。","信頼される話し方を知ってる。","本音が作戦に見えると信用を削る。"]],
  80: [["Unfiltered Honesty","You said exactly what came to mind. Everybody else is doing cleanup.","You don't put on a front.","Bluntness can land as cruelty."],["フィルターなしの本音","思ったことを全部言った。片付けるのは周り。","裏表がない。","まっすぐなつもりでも刺さりすぎる。"]],
  81: [["Blissfully Unaware Beginner","Confidence got there early. The knowledge is still on its way.","You're not afraid to start.","You find the pitfalls the hard way."],["知らないことを知らない新人","自信は先に到着。知識はまだ移動中。","怖がらず始められる。","知らなかった落とし穴に自分で落ちる。"]],
  82: [["Aware of the Gap","You know what you don't know. Is the learning part coming soon?","You're honest about your limits.","Naming the gap isn't closing it."],["わからないことはわかる人","何がわからないかはわかってる。学ぶのはいつ？","限界を認められる。","穴を見つけても埋めない。"]],
  83: [["Expert Until Follow-Up","You weigh in on every topic. One follow-up usually exposes the bluff.","You're curious about lots of things.","Depth doesn't keep up with coverage."],["一問先でバレる専門家","どんな話題にも一言。追加質問一つでだいたいバレる。","興味の幅が広い。","深掘りされると知ったかぶりが見える。"]],
  84: [["Search Bar's Worst Enemy","“What is this?” Five times today. The search box misses you.","You're not afraid to ask questions.","You spend other people's time first."],["検索窓を使わない人","今日だけで「これ何？」が五回。検索窓が泣いてる。","質問を恥ずかしがらない。","調べれば済むことに他人の時間を使う。"]],
  85: [["Learning Trophy Cabinet","Your feed has every book, course and certificate. Seen them in action?","You keep learning.","Collecting skills isn't using them."],["学びのトロフィー棚","本、講座、資格は全部展示。使ったところはまだ見てない。","学び続ける意欲がある。","集めることが目的になる。"]],
  86: [["Quietly Studying","You study like you have a big reveal planned. You haven't picked the date.","You build substance before showing off.","Nobody can recommend skills they don't know you have."],["勉強は黙って壁打ち","一大発表のつもりで勉強してる。発表日は未定。","アピールより中身を積み上げる。","知られてない実力では推薦されない。"]],
  87: [["One Percent Louder","“One percent better today.” The update has grown faster than the output.","You bring motivating energy.","Counting progress can replace doing the work."],["今日も1%成長アピール","「今日も1%成長」。成果より報告のほうが伸びてる。","やる気を生む力がある。","成長するより成長を投稿しがち。"]],
  88: [["Paused in Place","The feed looks exactly like it did three years ago. Did time forget you?","You stay consistent.","Consistency is starting to look like stagnation."],["一時停止が長い人","三年前と投稿が同じ。時間に置いていかれた？","一貫している。","ブレないことが停滞に見える。"]],
  89: [["Comfort-Zone Resident","“It's comfortable this way” is starting to sound like a locked door.","You handle risk carefully.","Standing still has risks too."],["いつメン圏の住人","「いつも通りでいい」が口癖。界隈が変わっても自分だけ同じ席。","リスクを慎重に扱える。","動かないことにもリスクがある。"]],
  90: [["Serial Fresh Starter","New challenge, new era, new account. Any old project ever get a finale?","You adapt without fear.","The start gets all the energy."],["新しいスタートの常連","新挑戦、新章、新アカウント。最終回まで行ったのは？","新しい環境にも飛び込める。","始めることに気力を使い切る。"]],
  91: [["Identity in Beta","Your bio has five slashes. Which job is the main character?","You're versatile and willing to try.","Doing everything can blur your best skill."],["肩書きベータ版","自己紹介にスラッシュ五つ。どれが本職？","好奇心があり多才。","全部やって一番の得意がぼやける。"]],
  92: [["One-Title Identity","Same bio for ten years. Good branding, scary backup plan.","People know what you stand for.","That one label has to carry your whole identity."],["肩書き一択の人","十年同じ自己紹介。ブランドは強い、予備プランは不安。","印象がはっきりしている。","肩書きを一つ失うと自分まで揺らぐ。"]],
  93: [["Comparison Scorekeeper","You scroll other people's highlights and grade your whole life on them.","A rival can motivate you.","There's always another scoreboard."],["人生比較の採点係","他人のハイライトで自分の人生を採点中。","刺激をやる気に変えられる。","勝っても別の順位表を探す。"]],
  94: [["Definitely Not Comparing","You mention taking your own pace a lot for someone who never compares.","You try to live by your own standards.","Ignoring comparisons can become avoiding feedback."],["比較しない宣言","比較してない割に「自分のペースで」を何度も言う。","自分の基準を持とうとする。","比べないことが意見を避ける口実になる。"]],
  95: [["Human Product Catalog","Your bio has prices, collabs and a contact link. Is there a person behind checkout?","You know how to sell your work.","Even a sincere post can sound like an ad."],["人間商品カタログ","案件、コラボ、問い合わせ。レジの向こうに本人はいる？","自分の価値を売るのがうまい。","本音まで広告に見える。"]],
  96: [["Proudly Not for Sale","“No sponsorships” sits in your bio like a trophy. The offers weren't exactly piling up.","You value authenticity.","Conviction and fear can wear the same outfit."],["案件お断りが自慢","「案件お断り」を誇ってる。そんなに依頼、来てたっけ？","自分らしさを大事にする。","信念で断ってるのか、怖くて断ってるのか曖昧。"]],
  97: [["Heavy Shell","Your profile has fewer openings than a bank vault.","You don't get hurt easily.","Nobody gets far enough in to know you."],["殻が厚すぎる人","プロフィールの入口が金庫より少ない。","簡単には傷つかない。","誰も中までたどり着けない。"]],
  98: [["Thin Shell","One careless comment cracks the surface. The whole timeline gets a report.","You're sensitive and transparent.","People worry a casual word will hurt you."],["殻が薄すぎる人","小さな一言でヒビ。タイムラインに経過報告が流れる。","感受性があって隠しごとが少ない。","相手がひと言にも気を使う。"]],
  99: [["Here for the Scroll","No plan, no goal, somehow fine. You must be on great terms with luck.","You adapt without panicking.","The current can take you somewhere you didn't choose."],["TL流され勢","行き先も目的もないけど、気づけば今日もTLにいる。","焦らずその場になじめる。","選んでいない場所に流れ着く。"]],
  100: [["Master Plan for Everything","Even your throwaway post has a strategy deck.","You turn plans into results.","Life doesn't always follow the slides."],["全部に企画書がある人","何気ない投稿にも企画書がついてる。","計画を成果につなげられる。","人生はスライドどおりに進まない。"]],
};

// Public names can evolve independently of the stable catalog IDs and legacy API labels.
const koreaNames: Partial<Record<number, string>> = {
  12: '좋아요 충전식 계정', 16: '입장문 업데이트 중', 23: '리플창 상주 계정',
  35: '알고리즘에 묻힌 천재', 42: '실트 불참 선언러', 48: '나 얘기인가 레이더',
  65: '트친 모집 상시 접수', 70: '관심 없다고 공지함', 72: '최애 세계관 거주자',
  79: '기획서에 적힌 솔직함', 86: '비공개 스터디 계정',
};

/** Preserve the original ID and additional properties such as emoji. */
export function localizeType<T extends AuraCopy>(type: T, locale: AuraLocale): T {
  if (locale === 'zh-CN' || locale === 'zh-TW') return { ...type, ...chineseCase(type.id, locale) };
  const verdict = specimens[type.id]?.notes[locale].verdict;
  if (locale === 'ko') return { ...type, name: koreaNames[type.id] ?? type.name, roast: verdict ?? type.roast };
  const fields = translations[type.id]?.[locale === 'en' ? 0 : 1];
  if (!fields) return type;
  const [name, roast, strength, weakness] = fields;
  return { ...type, name, roast: verdict ?? roast, strength, weakness };
}
