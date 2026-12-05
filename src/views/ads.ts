/**
 * 광고 영역
 *
 * 지금은 placeholder 박스가 나온다. 실제 광고로 바꾸는 방법:
 *
 *  [방법 A: Google AdSense, 코드 수정 없음]
 *    Cloudflare Pages 환경 변수에 아래 3개를 넣고 재배포하면 끝.
 *      ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
 *      ADSENSE_SLOT_RESULT_MIDDLE=XXXXXXXXXX
 *      ADSENSE_SLOT_RESULT_BOTTOM=XXXXXXXXXX
 *    + public/ads.txt 에 AdSense 가 알려주는 한 줄을 넣는다.
 *
 *  [방법 B: 다른 광고 네트워크]
 *    아래 renderLiveAd() 안의 마크업을 그 네트워크의 코드로 바꾸면 된다.
 *
 * 홈(public/index.html)은 정적 파일이라 광고 코드를 HTML 에 직접 넣어야 한다 (주석 참고).
 */
import { html } from 'hono/html';
import type { Env } from '../env';

/** 결과 페이지의 광고 위치 */
export type AdSlotKey = 'result-middle' | 'result-bottom';

export interface AdsConfig {
  client: string | null;
  slots: Record<AdSlotKey, string | null>;
}

// 환경 변수 오타/주입 방지용 형식 검사
const CLIENT_RE = /^ca-pub-\d{10,20}$/;
const SLOT_RE = /^\d{5,20}$/;

export function getAdsConfig(env: Env | undefined): AdsConfig {
  const client = env?.ADSENSE_CLIENT?.trim() ?? '';
  const slot = (v: string | undefined) => (v && SLOT_RE.test(v.trim()) ? v.trim() : null);
  return {
    client: CLIENT_RE.test(client) ? client : null,
    slots: {
      'result-middle': slot(env?.ADSENSE_SLOT_RESULT_MIDDLE),
      'result-bottom': slot(env?.ADSENSE_SLOT_RESULT_BOTTOM),
    },
  };
}

/** <head> 에 들어갈 AdSense 로더. 광고 설정이 없으면 아무것도 안 넣는다. */
export function adsHeadScript(ads: AdsConfig) {
  if (!ads.client) return '';
  return html`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ads.client}" crossorigin="anonymous"></script>`;
}

function renderLiveAd(client: string, slotId: string, key: AdSlotKey) {
  return html`<aside class="ad ad--live" data-ad-key="${key}" aria-label="광고">
  <span class="ad__tag">AD</span>
  <ins class="adsbygoogle" style="display:block" data-ad-client="${client}" data-ad-slot="${slotId}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(window.adsbygoogle = window.adsbygoogle || []).push({});</script>
</aside>`;
}

/** 광고 placeholder: 실제 광고가 들어갈 자리와 크기를 눈으로 확인할 수 있게. */
function renderPlaceholder(key: AdSlotKey) {
  const size = key === 'result-middle' ? '반응형 · 권장 336×280' : '반응형 · 권장 728×90 / 320×100';
  return html`<aside class="ad ad--placeholder" data-ad-key="${key}" aria-label="광고 영역">
  <span class="ad__tag">AD</span>
  <strong>광고 영역</strong>
  <small>${key} · ${size}</small>
</aside>`;
}

/** 광고 슬롯 하나 렌더링 */
export function adSlot(key: AdSlotKey, ads: AdsConfig) {
  const slotId = ads.slots[key];
  return ads.client && slotId ? renderLiveAd(ads.client, slotId, key) : renderPlaceholder(key);
}
