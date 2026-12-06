import { appStyleUrl, appScriptUrl } from '../src/ui-assets';
import koHome from '../public/index.html?raw';
import enHome from '../public/en/index.html?raw';
import jaHome from '../public/ja/index.html?raw';
import cnHome from '../public/zh-CN/index.html?raw';
import twHome from '../public/zh-TW/index.html?raw';
import { describe, it, expect } from 'vitest';
import { chineseObservation } from '../src/data/chinese-cases';
import { AURA_TYPES } from '../src/data/types';
import { specimens } from '../src/data/specimens';
import { localizeType } from '../src/data/type-locales';
import { KEYWORD_FEATURES, FEATURE_LABELS, type FeatureKey, type KeywordFeatureKey } from '../src/data/keywords';
import { localeSignalPatterns, localizedSignalLabel } from '../src/data/global-signals';
import { extractFeatures } from '../src/lib/features';

describe('global versions', () => {
  it.each(['ko','en','ja','zh-CN','zh-TW'] as const)('all 100 %s cards have distinct names and stable IDs', locale => {
    const items = AURA_TYPES.map(item => localizeType(item, locale));
    expect(new Set(items.map(item => item.name)).size).toBe(100);
    for (const item of AURA_TYPES) {
      if (locale === 'ko') expect(localizeType(item, 'ko').roast).toBe(specimens[item.id]?.notes.ko.verdict ?? item.roast);
      const t = localizeType(item,locale);
      expect(t).toMatchObject({id:item.id});
      Object.values({name:t.name,roast:t.roast,strength:t.strength,weakness:t.weakness}).forEach(value => expect(value.trim()).not.toBe(''));
      if (locale === 'zh-CN' || locale === 'zh-TW') expect(chineseObservation(item.id, locale).length).toBeGreaterThan(8);
      if (locale !== 'ko') expect(t.name).not.toBe(item.name);
    }
  });
  it('has signal coverage and labels for both global versions', () => {
    for (const k of Object.keys(KEYWORD_FEATURES) as KeywordFeatureKey[]) expect(localeSignalPatterns[k].length).toBeGreaterThanOrEqual(2);
    for (const k of Object.keys(FEATURE_LABELS) as FeatureKey[]) for (const locale of ['en','ja','zh-CN','zh-TW'] as const) expect(localizedSignalLabel(k,locale).length).toBeGreaterThan(1);
    expect(extractFeatures({bio:'just a person writing in English',tweets:''}).english).toBe(0);
  });
  it.each([['ko',koHome],['en',enHome],['ja',jaHome],['zh-CN',cnHome],['zh-TW',twHome]])('publishes the %s static form without wrong-origin metadata', (locale,html)=>{
    expect(html).toContain('<html lang="'+locale+'">');
    expect(html).toContain('name="lang" value="'+locale+'"');
    expect(html).toContain('name="mode" value="text"');
    expect(html).toContain('name="mode" value="draw"');
    expect(html).toContain('data-fill-sample hidden');
    expect(html).toContain('data-cancel-scan hidden');
    const ui = JSON.parse(html.match(/<script type="application\/json" id="aura-ui">(.*?)<\/script>/s)![1]!);
    expect(ui.samplePosts.split('\n\n').length).toBeGreaterThanOrEqual(2);
    expect(ui.discard).not.toBe('');
    expect(ui.uploadCanceled).not.toBe('');
    expect(html).toContain('href="' + appStyleUrl + '"');
    expect(html).toContain('src="' + appScriptUrl + '"');
    expect(appStyleUrl).toMatch(/^\/assets\/aura\.css\?v=[a-f0-9]{16}$/);
    expect(appScriptUrl).toMatch(/^\/assets\/aura\.js\?v=[a-f0-9]{16}$/);
    expect(html).not.toContain('auracheck.pages.dev');
  });
});
