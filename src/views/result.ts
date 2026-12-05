/**
 * 결과 페이지
 *
 * 배치 순서
 *   ① "@아이디 님의 프로필 분석 결과"
 *   ② 캐릭터 → 유형 번호 → 유형 이름(크게) → 한 줄 평가 → 감지된 신호
 *   ③ [광고: result-middle]
 *   ④ 강점 / 약점
 *   ⑤ 공유 버튼 (X 공유 / 링크 복사 / 기기 공유 / 다시 하기)
 *   ⑥ [광고: result-bottom]
 */
import { html } from 'hono/html';
import { SITE } from '../config';
import type { AuraType } from '../data/types';
import { ANONYMOUS_HANDLE } from '../lib/username';
import { adSlot, adsHeadScript, type AdsConfig } from './ads';
import { characterArt } from './character';
import { layout } from './layout';

export interface ResultPageProps {
  type: AuraType;
  username: string;
  mode: 'text' | 'username';
  evidenceLabels: string[];
  /** 이 결과 페이지의 절대 URL */
  canonicalUrl: string;
  /** OG 이미지 절대 URL */
  ogImage: string;
  /** X(트위터) 글쓰기 intent URL */
  tweetIntentUrl: string;
  ads: AdsConfig;
}

/** 화면에 보여줄 이름. 아이디 없이 분석했으면 '익명의 트친'. */
export function displayHandle(username: string): string {
  return username === ANONYMOUS_HANDLE ? '익명의 트친' : `@${username}`;
}

/** og:title — 기획서 요구 형식 그대로 */
export function resultTitle(username: string): string {
  return `${displayHandle(username)} 님의 프로필 분석 결과`;
}

/** og:description — 유형 이름 + 한 줄 평가 */
export function resultDescription(type: AuraType): string {
  return `[${type.name}] ${type.roast}`;
}

/** 결과 페이지 → 홈 스크린샷 영역으로 돌아가는 링크 (아이디는 미리 채워 둔다) */
export function retryHref(username: string): string {
  return username === ANONYMOUS_HANDLE ? '/#shot' : `/?u=${encodeURIComponent(username)}#shot`;
}

export function resultPage(p: ResultPageProps) {
  const { type, username } = p;
  const title = resultTitle(username);
  const typeNo = String(type.id).padStart(2, '0');

  const signals =
    p.mode === 'text'
      ? p.evidenceLabels.length > 0
        ? html`<div class="signals" aria-label="감지된 신호">
        <span class="signals__label">감지된 신호</span>
        ${p.evidenceLabels.map((label) => html`<span class="chip">${label}</span>`)}
      </div>`
        : ''
      : // 아이디만으로 낸 결과 → 스크린샷으로 '재심' 받게 유도 (홈의 #shot 영역으로 바로 이동)
        html`<p class="mode-note">
        아이디만 보고 낸 결과다. 억울하면 프로필 스샷 들고 와라. 제대로 다시 팬다.
        <a href="${retryHref(username)}">📸 스샷으로 재심 청구 →</a>
      </p>`;

  const body = html`
    <section class="result card" aria-labelledby="type-name">
      <p class="result__handle"><strong>${displayHandle(username)}</strong> 님의 프로필 분석 결과</p>
      <div class="character">${characterArt(type)}</div>
      <p class="result__no">TYPE ${typeNo} <span>/ 100</span></p>
      <h1 id="type-name" class="result__type">${type.name}</h1>
      <blockquote class="roast">${type.roast}</blockquote>
      ${signals}
    </section>

    ${adSlot('result-middle', p.ads)}

    <section class="sw" aria-label="강점과 약점">
      <article class="sw__card sw__card--strength">
        <h2>강점</h2>
        <p>${type.strength}</p>
      </article>
      <article class="sw__card sw__card--weakness">
        <h2>약점</h2>
        <p>${type.weakness}</p>
      </article>
    </section>

    <section class="share" aria-label="공유하기">
      <a class="btn btn--x" href="${p.tweetIntentUrl}" target="_blank" rel="noopener noreferrer">𝕏 에 공유하기</a>
      <div class="share__row">
        <button type="button" class="btn btn--ghost" data-copy-url="${p.canonicalUrl}">링크 복사</button>
        <button type="button" class="btn btn--ghost" data-native-share data-share-title="${title}" data-share-text="${resultDescription(type)}" data-share-url="${p.canonicalUrl}" hidden>공유하기</button>
      </div>
      <a class="btn btn--primary" href="/">나도 분석하기</a>
    </section>

    ${adSlot('result-bottom', p.ads)}
  `;

  return layout(
    {
      title: `${title} · ${SITE.name}`,
      ogTitle: title,
      description: resultDescription(type),
      canonicalUrl: p.canonicalUrl,
      ogImage: p.ogImage,
      noindex: true,
      headExtra: adsHeadScript(p.ads),
    },
    body,
  );
}
