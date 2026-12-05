/**
 * 유형별 캐릭터 이미지 (placeholder)
 *
 * 진짜 일러스트가 나오기 전까지, 유형 번호만으로 색/눈/입/눈썹이 다른 캐릭터를 SVG 로 그린다.
 *  - 별도 이미지 요청이 없도록 결과 페이지에 인라인으로 박는다 (Functions 호출 수 절약).
 *  - 실제 이미지로 교체: public/images/types/{id}.png 100장 넣고 src/config.ts 의 USE_TYPE_IMAGE_FILES = true.
 */
import { html, raw } from 'hono/html';
import { USE_TYPE_IMAGE_FILES } from '../config';
import type { AuraType } from '../data/types';

/** 눈 모양 4종 */
function eyes(variant: number, lid: string): string {
  const L = 92;
  const R = 148;
  const Y = 122;
  switch (variant) {
    case 0: // 동그란 눈
      return `<circle cx="${L}" cy="${Y}" r="14" fill="#fff"/><circle cx="${R}" cy="${Y}" r="14" fill="#fff"/>
        <circle cx="${L + 2}" cy="${Y + 2}" r="6.5" fill="#1b1013"/><circle cx="${R + 2}" cy="${Y + 2}" r="6.5" fill="#1b1013"/>`;
    case 1: // 반쯤 감은 눈 (판단 중)
      return `<circle cx="${L}" cy="${Y}" r="14" fill="#fff"/><circle cx="${R}" cy="${Y}" r="14" fill="#fff"/>
        <circle cx="${L}" cy="${Y + 4}" r="6.5" fill="#1b1013"/><circle cx="${R}" cy="${Y + 4}" r="6.5" fill="#1b1013"/>
        <path d="M${L - 16} ${Y - 1} h32 v-16 h-32z" fill="${lid}"/><path d="M${R - 16} ${Y - 1} h32 v-16 h-32z" fill="${lid}"/>`;
    case 2: // 점 눈
      return `<circle cx="${L}" cy="${Y}" r="6" fill="#1b1013"/><circle cx="${R}" cy="${Y}" r="6" fill="#1b1013"/>`;
    default: // 옆으로 흘겨보는 눈
      return `<ellipse cx="${L}" cy="${Y}" rx="15" ry="11" fill="#fff"/><ellipse cx="${R}" cy="${Y}" rx="15" ry="11" fill="#fff"/>
        <circle cx="${L + 8}" cy="${Y}" r="6" fill="#1b1013"/><circle cx="${R + 8}" cy="${Y}" r="6" fill="#1b1013"/>`;
  }
}

/** 눈썹: 기울기로 '태도'를 표현 */
function brows(tilt: number): string {
  const y = 98;
  return `<path d="M78 ${y + tilt} L106 ${y - tilt}" stroke="#1b1013" stroke-width="5" stroke-linecap="round"/>
    <path d="M134 ${y - tilt} L162 ${y + tilt}" stroke="#1b1013" stroke-width="5" stroke-linecap="round"/>`;
}

/** 입 모양 5종 */
function mouth(variant: number): string {
  switch (variant) {
    case 0: // 비웃음
      return `<path d="M100 162 Q124 174 144 154" stroke="#1b1013" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 1: // 일자
      return `<path d="M104 162 H136" stroke="#1b1013" stroke-width="5" stroke-linecap="round"/>`;
    case 2: // 놀람
      return `<ellipse cx="120" cy="163" rx="9" ry="11" fill="#1b1013"/>`;
    case 3: // 활짝
      return `<path d="M98 154 Q120 186 142 154 Z" fill="#1b1013"/><path d="M106 157 Q120 166 134 157" fill="#ff8a80"/>`;
    default: // 물결 (어색)
      return `<path d="M100 162 q5 -6 10 0 t10 0 t10 0 t10 0" stroke="#1b1013" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  }
}

/** 유형 번호 → 캐릭터 SVG 문자열 (숫자/고정 문자열만 들어가므로 XSS 위험 없음) */
export function characterSvg(type: AuraType): string {
  const id = type.id;
  const hue = Math.round((id * 137.508) % 360); // 황금각으로 색을 고르게 분산
  const top = `hsl(${hue} 92% 66%)`;
  const bottom = `hsl(${(hue + 25) % 360} 85% 46%)`;
  const lid = `hsl(${hue} 80% 58%)`;
  const tilt = [-9, -4, 6, 11][id % 4]!;

  return `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${id}번 유형 캐릭터 (임시 이미지)">
  <defs>
    <radialGradient id="body-${id}" cx="38%" cy="30%" r="80%">
      <stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>
    </radialGradient>
  </defs>
  <circle cx="120" cy="120" r="116" fill="hsl(${hue} 45% 14%)"/>
  <path d="M120 22 C134 42 150 40 146 64 C162 54 160 38 158 30 C182 52 178 80 168 92 L72 92 C60 74 70 52 84 44 C84 58 92 64 98 62 C92 42 106 32 120 22 Z" fill="#ff5a1f"/>
  <path d="M120 44 C128 56 136 58 134 72 L106 72 C104 60 112 54 120 44 Z" fill="#ffc23d"/>
  <ellipse cx="120" cy="138" rx="80" ry="78" fill="url(#body-${id})"/>
  <ellipse cx="74" cy="150" rx="12" ry="7" fill="#ff4f6d" opacity=".35"/>
  <ellipse cx="166" cy="150" rx="12" ry="7" fill="#ff4f6d" opacity=".35"/>
  ${eyes(id % 4, lid)}
  ${brows(tilt)}
  ${mouth(Math.floor(id / 4) % 5)}
  <circle cx="192" cy="196" r="30" fill="#1b1013" stroke="#ffffff" stroke-opacity=".2" stroke-width="2"/>
  <text x="192" y="207" font-size="30" text-anchor="middle">${type.emoji}</text>
</svg>`;
}

/** 결과 페이지에 넣을 캐릭터 영역 */
export function characterArt(type: AuraType) {
  if (USE_TYPE_IMAGE_FILES) {
    return html`<img src="/images/types/${type.id}.png" width="240" height="240" alt="${type.name} 캐릭터" loading="eager">`;
  }
  return raw(characterSvg(type));
}
