/**
 * 유형별 "시그니처" = 어떤 특징이 높을 때 이 유형이 뽑히는가.
 *
 *   유형 점수 = Σ (특징 점수 0~1 × 가중치)
 *
 * - 가중치 합(양수)은 대략 1.0~1.3 으로 맞춘다. 너무 크면 그 유형만 계속 나온다.
 * - 음수 가중치 = "이 특징이 있으면 오히려 아니다" (예: 실패를 숨기는 타입은 실패담이 있으면 감점).
 * - 특징 키 목록/라벨은 src/data/keywords.ts 참고.
 *
 * 튜닝 방법: 특정 유형이 너무 안 나오면 대표 특징 가중치를 0.1씩 올리고 `npm test`.
 */
import type { FeatureKey } from '../data/keywords';
import { TYPE_COUNT } from '../data/types';

export type Signature = Partial<Record<FeatureKey, number>>;

export const TYPE_SIGNATURES: Record<number, Signature> = {
  1: { lowkey: 0.85, success: 0.25, practical: 0.1, brag: -0.3, learn: -0.2 }, // 은근슬쩍 실력자
  2: { combat: 1.0, assertive: 0.3, sarcasm: 0.15, exclaim: 0.1 }, // 싸우면 이길 것 같은 사람
  3: { lowSignal: 0.45, bioEmpty: 0.5, short: 0.05 }, // 정체불명
  4: { brag: 1.0, success: 0.2, bioLong: 0.1, humble: -0.3 }, // 자기어필 장인
  5: { judge: 0.6, empathy: 0.45, watcher: 0.15, sarcasm: 0.15, question: 0.1 }, // 따뜻한 척하는 관찰자
  6: { info: 0.8, link: 0.4 }, // 정보 큐레이터
  7: { negEmo: 0.9, ellipsis: 0.15, empathy: -0.2, selfMock: -0.3 }, // 감정 호소형
  8: { provoke: 1.0, assertive: 0.2, question: 0.1, antiTrend: 0.1 }, // 도발적인 생각자
  9: { record: 1.0 }, // 성실한 기록자
  10: { lost: 0.9, hedge: 0.2, future: 0.1, identity: 0.15 }, // 아직 방향을 찾는 중
  11: { taste: 0.85, elite: 0.25, knowitall: 0.15 }, // 은근한 우월감 타입
  12: { attention: 1.0, exclaim: 0.1, emoji: 0.1, covert: -0.3 }, // 관심병 초기 증상
  13: { privacy: 0.8, logic: 0.1, short: 0.05 }, // 선을 잘 긋는 사람
  14: { posEmo: 0.9, exclaim: 0.25 }, // 과도한 긍정주의자
  15: { realism: 1.0, logic: 0.15 }, // 현실 직시형
  16: { backtrack: 1.1, contradiction: 0.3 }, // 말 바꾸고  Mor 타입
  17: { judge: 0.9, sarcasm: 0.2, short: 0.1, logic: 0.1 }, // 조용한 판단자
  18: { selfObj: 1.0, hedge: 0.1 }, // 과도한 자기객관화
  19: { laugh: 0.5, meme: 0.5, social: 0.15, emoji: 0.1 }, // 분위기 메이커인 척
  20: { deflect: 0.9, laugh: 0.25, meme: 0.2, flow: 0.1 }, // 본질 회피형
  21: { rt: 1.1 }, // 리트윗 전문
  22: { debut: 0.6, lowSignal: 0.4, singlePost: 0.1, short: 0.05 }, // 한 번 올리면 끝
  23: { reply: 0.85, combat: 0.3, question: 0.15, logic: 0.1, posEmo: -0.3 }, // 댓글 전사
  24: { thread: 1.1, long: 0.2 }, // 스레드 장인
  25: { algo: 0.9, hashtag: 0.35, trend: 0.1 }, // 알고리즘 의식형
  26: { solemn: 0.8, serious: 0.4, philo: 0.15 }, // 진중하게 보이려는 사람
  27: { laugh: 0.45, philo: 0.6, aesthetic: 0.1, selfMock: 0.1 }, // 가벼운 척하는 깊은 사람
  28: { drafts: 1.0, hedge: 0.2, ellipsis: 0.15 }, // 아직 껍질을 깨지 못한 타입
  29: { curate: 0.7, aesthetic: 0.35, posEmo: 0.3, negEmo: -0.3 }, // 과도한 필터링형
  30: { lowSignal: 0.75, bioEmpty: -0.2 }, // 그냥 사는 사람
  31: { lecture: 1.0, advice: 0.3, knowitall: 0.15 }, // 은근한 가르침 모드
  32: { excuse: 1.0, backtrack: 0.15 }, // 자기 합리화 전문가
  33: { envy: 1.0, sarcasm: 0.15, compare: 0.1 }, // 남의 성공을 불편해하는 타입
  34: { humble: 0.85, success: 0.3 }, // 과도한 겸손 연출
  35: { unrecognized: 0.9, victim: 0.3, brag: 0.1 }, // 나를 몰라주는 세상 탓 타입
  36: { revenge: 1.1 }, // 조용한 복수심
  37: { covert: 0.9, attention: 0.25, ellipsis: 0.1 }, // 관심은 받고 싶지만 티는 안 내는 타입
  38: { tact: 0.95, empathy: 0.1 }, // 말보다 눈치가 빠른 사람
  39: { emoSwing: 1.0, exclaim: 0.1, ellipsis: 0.1 }, // 감정 기복이 프로필에 드러나는 타입
  40: { work: 1.0 }, // 모든 걸 일의 연장선으로 보는 사람
  41: { trend: 0.9, hashtag: 0.15, meme: 0.15 }, // 트렌드 편승형
  42: { antiTrend: 1.0 }, // 트렌드 거부형
  43: { meaning: 1.0, aesthetic: 0.1 }, // 의미 부여 과다형
  44: { meaningless: 1.0, indifferent: 0.15, lowSignal: 0.1 }, // 의미 부여 제로형
  45: { empathy: 0.9, negEmo: 0.15 }, // 남의 이야기에 감정 이입 잘하는 타입
  46: { watcher: 1.05, rt: 0.15, lowSignal: 0.1 }, // 철저한 방관자
  47: { elite: 0.9, generalize: 0.25 }, // 은근한 선민의식
  48: { targeted: 0.85, victim: 0.3, negEmo: 0.2, fragile: 0.1 }, // 피해의식 살짝 있는 타입
  49: { assertive: 0.85, brag: 0.15, naive: 0.1, hedge: -0.3 }, // 자기 확신이 과도한 사람
  50: { hedge: 0.95 }, // 자기 확신이 부족한 사람
  51: { advice: 0.6, brag: 0.45 }, // 조언을 가장하는 타입
  52: { procrastinate: 1.0 }, // 조언을 듣기만 하고 안 하는 타입
  53: { generalize: 0.9, assertive: 0.2 }, // 경험을 과도하게 일반화하는 사람
  54: { downplay: 0.9, humble: 0.1, brag: -0.2 }, // 경험을 과소평가하는 사람
  55: { past: 1.0 }, // 과거 얘기가 많은 타입
  56: { future: 1.0 }, // 미래만 말하는 타입
  57: { present: 0.95, flow: 0.1 }, // 현재에만 집착하는 사람
  58: { mask: 0.85, success: 0.2, failure: -0.4 }, // 실패를 숨기는 타입
  59: { failure: 1.0, selfMock: 0.2, honesty: 0.1 }, // 실패를 과도하게 공유하는 타입
  60: { success: 0.9, brag: 0.2, failure: -0.4, humble: -0.2 }, // 성공만 보여주는 사람
  61: { relDrama: 0.8, social: 0.4, mention: 0.1 }, // 인간관계가 프로필에 다 드러나는 타입
  62: { secretive: 0.95, privacy: 0.2, social: -0.3 }, // 인간관계를 철저히 숨기는 타입
  63: { alone: 1.0 }, // 혼자 있는 걸 티내는 사람
  64: { network: 1.0, mention: 0.15 }, // 인맥을 은근히 과시하는 타입
  65: { comm: 1.0 }, // 소통하고 싶어 안달인 사람
  66: { antiComm: 0.95, privacy: 0.1, noReply: 0.1 }, // 소통을 극도로 피하는 사람
  67: { noReply: 1.1 }, // 답장을 안 하는 게 캐릭터인 타입
  68: { reply: 0.7, comm: 0.3, posEmo: 0.3, exclaim: 0.2, reaction: 0.1, combat: -0.3 }, // 답장을 너무 열심히 하는 타입
  69: { reaction: 0.9, question: 0.15, exclaim: 0.15 }, // 관심 있는 척 잘하는 사람
  70: { indifferent: 1.0 }, // 관심 없는 티를 너무 내는 사람
  71: { world: 1.0 }, // 자기 세계를 구축 중인 타입
  72: { fan: 1.0, rt: 0.25 }, // 남의 세계에 기생하는 타입
  73: { philo: 0.8, attention: 0.3, ellipsis: 0.1 }, // 철학적인 척하는 사람
  74: { practical: 1.0 }, // 실용만 추구하는 사람
  75: { moodSell: 0.6, aesthetic: 0.45, commerce: 0.2 }, // 감성을 팔고 있는 타입
  76: { logic: 0.95, negEmo: -0.3 }, // 이성을 무기로 쓰는 사람
  77: { logic: 0.55, negEmo: 0.55, exclaim: 0.1 }, // 논리를 가장한 감정형
  78: { emoSell: 0.7, empathy: 0.25, commerce: 0.2 }, // 감정을 가장한 계산형
  79: { honesty: 0.6, intentional: 0.4, commerce: 0.3 }, // 솔직한 척하는 전략가
  80: { honesty: 0.8, exclaim: 0.15, commerce: -0.3 }, // 전략 없는 솔직함
  81: { naive: 0.9, assertive: 0.3, trend: 0.1, learn: -0.3 }, // 아직 뭘 모르는지 모르는 타입
  82: { aware: 0.8, ignorance: 0.3, learn: 0.25 }, // 뭘 모르는지는 아는 사람
  83: { knowitall: 1.0, lecture: -0.2 }, // 아는 척이 심한 타입
  84: { ignorance: 0.9, question: 0.3, aware: -0.3 }, // 모르는 걸 너무 드러내는 타입
  85: { learn: 0.7, brag: 0.35, record: 0.1, lowkey: -0.3 }, // 배움을 과시하는 사람
  86: { learn: 0.55, lowkey: 0.55, brag: -0.3 }, // 배움을 숨기는 사람
  87: { growth: 1.0 }, // 성장 중인 티를 내는 타입
  88: { stagnant: 0.85, past: 0.3, stable: 0.1 }, // 성장이 멈춘 것처럼 보이는 타입
  89: { stable: 1.0 }, // 변화를 두려워하는 사람
  90: { change: 1.0 }, // 변화를 너무 좋아하는 사람
  91: { identity: 1.0, change: 0.1 }, // 정체성을 계속 실험 중인 타입
  92: { fixedId: 1.0 }, // 정체성이 너무 고정된 사람
  93: { compare: 1.0 }, // 남과 비교를 많이 하는 타입
  94: { antiCompare: 1.1 }, // 남과 비교를 거부하는 타입
  95: { commerce: 1.0, link: 0.2, emoSell: -0.25, moodSell: -0.25 }, // 자신을 상품화하는 사람
  96: { antiCommerce: 1.1 }, // 자신을 상품화하기 싫어하는 사람 ('광고 사절'의 '광고'가 95에도 걸려서 조금 높게)
  97: { reticent: 0.6, privacy: 0.3, bioEmpty: 0.25, short: 0.05, lowSignal: 0.15 }, // 아직 껍질이 두꺼운 타입
  98: { fragile: 0.85, negEmo: 0.2 }, // 껍질이 너무 얇은 타입
  99: { flow: 1.1 }, // 그냥 흘러가는 대로 사는 사람
  100: { intentional: 1.0 }, // 모든 걸 의도적으로 설계하는 사람
};

// 개발 중 실수 방지: 100개 유형 전부 시그니처가 있어야 한다.
if (Object.keys(TYPE_SIGNATURES).length !== TYPE_COUNT) {
  throw new Error(
    `TYPE_SIGNATURES 개수(${Object.keys(TYPE_SIGNATURES).length})가 유형 수(${TYPE_COUNT})와 다릅니다.`,
  );
}
