import css from '../public/assets/aura.css?raw';
import js from '../public/assets/aura.js?raw';
import { appStyleUrl, appScriptUrl } from '../src/ui-assets';
import koHome from '../public/index.html?raw';
import enHome from '../public/en/index.html?raw';
import jaHome from '../public/ja/index.html?raw';
import { describe, it, expect } from 'vitest';
import { AURA_TYPES } from '../src/data/types';
import { localizeType } from '../src/data/type-locales';
import { KEYWORD_FEATURES, FEATURE_LABELS, type FeatureKey, type KeywordFeatureKey } from '../src/data/keywords';
import { localeSignalPatterns, localizedSignalLabel } from '../src/data/global-signals';
import { extractFeatures } from '../src/lib/features';

describe('global versions', () => {
  it.each(['en','ja'] as const)('all 100 %s result cards are fully localized', locale => {
    const items = AURA_TYPES.map(item => localizeType(item, locale));
    expect(new Set(items.map(item => item.name)).size).toBe(100);
    for (const item of AURA_TYPES) {
      expect(localizeType(item,'ko')).toBe(item);
      const t = localizeType(item,locale);
      expect(t).toMatchObject({id:item.id});
      Object.values({name:t.name,roast:t.roast,strength:t.strength,weakness:t.weakness}).forEach(value => expect(value.trim()).not.toBe(''));
      expect(t.name).not.toBe(item.name);
    }
  });
  it('has signal coverage and labels for both global versions', () => {
    for (const k of Object.keys(KEYWORD_FEATURES) as KeywordFeatureKey[]) expect(localeSignalPatterns[k].length).toBeGreaterThanOrEqual(2);
    for (const k of Object.keys(FEATURE_LABELS) as FeatureKey[]) for (const locale of ['en','ja'] as const) expect(localizedSignalLabel(k,locale).length).toBeGreaterThan(1);
    expect(extractFeatures({bio:'just a person writing in English',tweets:''}).english).toBe(0);
  });
  it.each([['ko',koHome],['en',enHome],['ja',jaHome]])('publishes the %s static form without wrong-origin metadata', async (locale,html)=>{
    expect(html).toContain('<html lang="'+locale+'">');
    expect(html).toContain('name="lang" value="'+locale+'"');
    expect(html).toContain('name="mode" value="text"');
    expect(html).toContain('name="mode" value="draw"');
    expect(html).toContain('data-fill-sample hidden');
    expect(html).toContain('data-cancel-scan hidden');
    const ui = JSON.parse(html.match(/<script type="application\/json" id="aura-ui">(.*?)<\/script>/s)![1]!);
    expect(ui.samplePosts.split('\n\n')).toHaveLength(3);
    expect(ui.samplePosts).toContain('RT @example_');
    expect(ui.discard).not.toBe('');
    expect(ui.uploadCanceled).not.toBe('');
    expect(html).toContain('href="' + appStyleUrl + '"');
    expect(html).toContain('src="' + appScriptUrl + '"');
    for (const [url, content] of [[appStyleUrl, css], [appScriptUrl, js]] as const) {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content));
      const version = Array.from(new Uint8Array(digest).slice(0,8), b => b.toString(16).padStart(2,'0')).join('');
      expect(url.split('?v=')[1]).toBe(version);
    }
    expect(html).not.toContain('auracheck.pages.dev');
  });
});
