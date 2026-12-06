/** Result-page slots for AdSense and the isolated Adsterra display banner. */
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

/** The ad unit is loaded only when the slot approaches the viewport. */
export function adsterraBanner(label: string, frameOrigin: string) {
  const sandbox = frameOrigin ? 'allow-scripts allow-popups allow-same-origin' : 'allow-scripts allow-popups';
  return html`<aside class="ad ad--banner" aria-label="${label}">
    <span class="ad__tag">${label}</span>
    <iframe title="${label}" width="300" height="250" loading="lazy" sandbox="${sandbox}"
      referrerpolicy="no-referrer" src="${frameOrigin}/api/ad-banner"></iframe>
  </aside>`;
}
