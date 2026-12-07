import { chineseObservation } from './chinese-cases';
import { specimens } from './specimens';
import { AURA_TYPES } from './types';
import { localizeType } from './type-locales';
import { ZINE_FAMILIES, zineFamily } from '../views/zine';
import type { Locale } from '../lib/locale';

export const archiveFamilies = {
  'zh-CN': { spotlight:'刷存在感', combat:'评论区对线', ghost:'潜水围观', archive:'资料收集', heart:'情绪外放', glitch:'人设跑偏', mirror:'自我拆解' },
  'zh-TW': { spotlight:'版面放送', combat:'留言開戰', ghost:'潛水看戲', archive:'資料囤積', heart:'情緒滿版', glitch:'人設走鐘', mirror:'自我剖析' },
  ko: { spotlight:'관심·자기홍보', combat:'리플 전투', ghost:'잠수·관찰', archive:'기록·수집', heart:'감정 과다', glitch:'정체성 오류', mirror:'자기분석' },
  en: { spotlight:'Attention & PR', combat:'Reply warfare', ghost:'Lurkers', archive:'Archivists', heart:'Feelings overflow', glitch:'Identity glitches', mirror:'Self-analysis' },
  ja: { spotlight:'注目・自己PR', combat:'リプ欄戦闘', ghost:'潜伏・観察', archive:'記録・収集', heart:'感情過多', glitch:'自我バグ', mirror:'自己分析' },
} as const;

export const archiveNotes: Record<Locale, Partial<Record<number, string>>> = {
  'zh-CN': {},
  'zh-TW': {},
  ko:{7:'오늘도 일기장이 공공재가 됨.'},
  en:{7:'Diary accidentally set to public.'},
  ja:{7:'日記帳、本日も全世界公開。'},
};
export function archiveRows(locale: Locale) {
  return AURA_TYPES.map(original => {
    const type = localizeType(original, locale);
    const family = zineFamily(type.id);
    const note = locale === 'zh-CN' || locale === 'zh-TW' ? chineseObservation(type.id, locale) : specimens[type.id]?.notes[locale].observation;
    return { id:type.id, name:type.name, roast:type.roast, family, label:archiveFamilies[locale][family], note:note ?? archiveNotes[locale][type.id] ?? '' };
  });
}
export { specimens } from './specimens';
export const archiveFamilyKeys = Object.keys(ZINE_FAMILIES);
