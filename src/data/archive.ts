import { specimens } from './specimens';
import { AURA_TYPES } from './types';
import { localizeType } from './type-locales';
import { ZINE_FAMILIES, zineFamily } from '../views/zine';
import type { Locale } from '../lib/locale';

export const archiveFamilies = {
  ko: { spotlight:'관심·자기홍보', combat:'리플 전투', ghost:'잠수·관찰', archive:'기록·수집', heart:'감정 과다', glitch:'정체성 오류', mirror:'자기분석' },
  en: { spotlight:'Attention & PR', combat:'Reply warfare', ghost:'Lurkers', archive:'Archivists', heart:'Feelings overflow', glitch:'Identity glitches', mirror:'Self-analysis' },
  ja: { spotlight:'注目・自己PR', combat:'リプ欄戦闘', ghost:'潜伏・観察', archive:'記録・収集', heart:'感情過多', glitch:'自我バグ', mirror:'自己分析' },
} as const;

export const archiveNotes: Record<Locale, Partial<Record<number, string>>> = {
  ko:{3:'팔로우한 이유를 아무도 기억 못함.',4:'본인 인생의 홍보팀장.',7:'오늘도 일기장이 공공재가 됨.',12:'알림이 끊기면 생체 신호도 약해짐.',21:'원본 작성자 실종 신고 접수.'},
  en:{3:'Nobody remembers why they followed.',4:'Head of PR for their own existence.',7:'Diary accidentally set to public.',12:'Vital signs depend on notifications.',21:'Original author reported missing.'},
  ja:{3:'フォローした理由、誰も覚えていない。',4:'自分株式会社の広報部長。',7:'日記帳、本日も全世界公開。',12:'通知が途切れると生命反応も低下。',21:'原作者の捜索願を受理。'},
};
export function archiveRows(locale: Locale) {
  return AURA_TYPES.map(original => {
    const type = localizeType(original, locale);
    const family = zineFamily(type.id);
    return { id:type.id, name:type.name, roast:type.roast, family, label:archiveFamilies[locale][family], note:specimens[type.id]?.notes[locale].observation ?? archiveNotes[locale][type.id] ?? '' };
  });
}
export { specimens } from './specimens';
export const archiveFamilyKeys = Object.keys(ZINE_FAMILIES);
