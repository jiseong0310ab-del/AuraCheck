// Node-only asset checks run in Vitest, outside the Worker TypeScript type environment.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { ZINE_FAMILIES, zineFamily } from '../src/views/zine';
import { existsSync, readFileSync } from 'node:fs';
import { specimens } from '../src/data/specimens';
import { cardScriptUrl, typeArtSizes, typeArtUrls, typeThumbUrls } from '../src/ui-assets';
describe('zine art direction',()=>{
  it('assigns all 100 types exactly once and every family has art',()=>{
    const ids=Object.values(ZINE_FAMILIES).flat().sort((a,b)=>a-b);
    expect(ids).toEqual(Array.from({length:100},(_,i)=>i+1));
    for(const family of Object.keys(ZINE_FAMILIES)) expect(existsSync('public/assets/zine/'+family+'.svg')).toBe(true);
  });
  it('ships a distinct named editorial illustration for every result',()=>{
    const art=Array.from({length:100},(_,i)=>readFileSync('public/assets/zine/types/'+(i+1)+'.svg','utf8'));
    expect(new Set(art).size).toBe(100);
    expect(art[20]).toContain('REPOST MACHINE');expect(art[22]).toContain('REPLY SECTION');expect(art[3]).toContain('WALKING AD');
  });
  it('has the six full-scene illustrations in the editorial pilot',()=>{
    for(const id of [3,4,7,12,21,23]) expect(readFileSync('public/assets/zine/types/'+id+'.svg','utf8')).toContain('viewBox="0 0 600 480"');
  });
  it('uses semantic rather than modulo families',()=>{
    expect(zineFamily(23)).toBe('combat');expect(zineFamily(21)).toBe('archive');expect(zineFamily(4)).toBe('spotlight');
  });
});

it('keeps result-card specimen text readable on web and in saved PNGs', () => {
  const luminance = (hex) => {
    const rgb = hex.slice(1).match(/../g).map(value => {
      const s = parseInt(value, 16) / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const css = readFileSync('public/assets/aura.css', 'utf8');
  const png = readFileSync('public/assets/aura-card.js', 'utf8');
  const hex = '(#[0-9a-f]{6})';
  const colors = (source, pattern) => source.match(new RegExp(pattern.replaceAll('HEX', hex)))?.slice(1, 3);
  const palette = colors(css, '\\[data-family=combat\\]\\{--family-bg:HEX;--family-ink:HEX');
  expect(palette).toHaveLength(2);
  expect(colors(png, '"combat":\\["HEX","HEX"')).toEqual(palette);
  for (const { edition, composed } of Object.values(specimens)) {
    const canvas = colors(png, edition + ": \\{ paper:'HEX', ink:'HEX'");
    expect(canvas).toHaveLength(2);
    const selector = '\\[data-edition="' + edition + '"\\]';
    const rule = composed ? '\\.result--composed \\{[^}]*?' : ' \\.result__copy \\{\\s*';
    const web = colors(css, selector + rule + 'background: HEX;\\s*color: HEX;');
    expect(web).toEqual(canvas);
    const [a, b] = canvas.map(luminance);
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
});

it('ships the bureau cover and uses the new artwork in featured specimens', () => {
  expect(readFileSync('public/assets/zine/internet-subject.svg', 'utf8')).toContain('STILL ONLINE');
  for (const path of ['public/index.html', 'public/en/index.html', 'public/ja/index.html']) {
    const html = readFileSync(path, 'utf8');
    expect(html.indexOf('data-pick')).toBeLessThan(html.indexOf('class="hero-art"'));
    expect(html).toContain('internet-subject.svg');
    // Lists use small content-hashed thumbnails of the same artwork (originals stay for result pages and PNG cards).
    for (const id of [3, 4, 7, 12, 21]) {
      expect(html.split(typeThumbUrls[id].medium)).toHaveLength(2);
      expect(html.split(typeThumbUrls[id].small)).toHaveLength(2);
      expect(html).not.toContain(typeArtUrls[id]);
    }
  }
});

import { archiveRows, archiveFamilyKeys } from '../src/data/archive';
it('generates 100 unique localized archive records and searchable real category keys',()=>{
 for(const locale of ['ko','en','ja']){
  const rows=archiveRows(locale);
  expect(rows.map(x=>x.id)).toEqual(Array.from({length:100},(_,i)=>i+1));
  expect(new Set(rows.map(x=>x.name)).size).toBe(100);
  expect(rows.every(x=>archiveFamilyKeys.includes(x.family)&&x.roast&&x.label)).toBe(true);
  const markup=readFileSync(locale==='ko'?'public/index.html':'public/'+locale+'/index.html','utf8');
  expect((markup.match(/data-archive-item /g)||[]).length).toBe(100);
  expect(markup).toContain('data-archive-random');expect(markup).toContain('data-archive-search');
  expect(markup).toContain('sample=1');
 }
});

it('includes an absolute bureau share image on all generated home pages', () => {
  for (const path of ['public/index.html', 'public/en/index.html', 'public/ja/index.html']) {
    const home = readFileSync(path, 'utf8');
    expect(home).toMatch(/<meta property="og:image" content="https:\/\/[^"/]+\/og\/bureau\.png">/);
  }
  const card = readFileSync('public/og/bureau.png');
  expect(card.subarray(1, 4).toString()).toBe('PNG');
  expect([card.readUInt32BE(16), card.readUInt32BE(20)]).toEqual([1200, 630]);
});

it('publishes independent, content-versioned specimen art and the versioned PNG renderer', () => {
  const assetHash = path => createHash('sha256').update(readFileSync('public' + path)).digest('hex').slice(0, 16);
  const hashes = new Set();
  for (const [id, specimen] of Object.entries(specimens)) {
    const [path, version] = typeArtUrls[id].split('?v=');
    expect(path).toBe('/assets/zine/types/' + id + (specimen.format === 'svg' ? '.svg' : '.webp'));
    expect(version).toBe(assetHash(path));
    if (specimen.format === 'svg') {
      const svg = readFileSync('public' + path, 'utf8');
      expect(svg).toMatch(/^<svg[^>]+viewBox=/);
      expect(svg).toContain('original editorial scene');
      expect(svg).not.toMatch(/<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/i);
    } else expect(readFileSync('public' + path).subarray(8, 12).toString()).toBe('WEBP');
    expect(hashes.has(version)).toBe(false);
    hashes.add(version);
    for (const locale of ['ko', 'en', 'ja']) {
      expect(archiveRows(locale).find(row => row.id === Number(id))).toMatchObject({
        roast: specimen.notes[locale].verdict,
        note: specimen.notes[locale].observation,
      });
    }
  }
  expect(cardScriptUrl).toBe('/assets/aura-card.js?v=' + assetHash('/assets/aura-card.js'));
});

it('covers every identity-glitch specimen with individual art and field notes',()=>{for(const id of ZINE_FAMILIES.glitch){expect(existsSync('public' + typeArtUrls[id].split('?')[0])).toBe(true);expect(specimens[id]?.composed).toBe(true);}});

it('publishes all 100 independently composed specimens, including the seventeen self-analysis records',()=>{expect(Object.keys(specimens).map(Number).sort((a,b)=>a-b)).toEqual(Array.from({length:100},(_,i)=>i+1));for(const id of ZINE_FAMILIES.mirror){expect(existsSync('public' + typeArtUrls[id].split('?')[0])).toBe(true);expect(specimens[id]?.composed).toBe(true);}});

it('ships small, content-hashed thumbnails for every raster specimen and records real art sizes', () => {
  const assetHash = path => createHash('sha256').update(readFileSync('public' + path)).digest('hex').slice(0, 16);
  for (let id = 1; id <= 100; id++) {
    const original = typeArtUrls[id].split('?v=')[0];
    const [w, h] = typeArtSizes[id];
    expect(w).toBeGreaterThan(100);
    expect(h).toBeGreaterThan(100);
    for (const url of [typeThumbUrls[id].small, typeThumbUrls[id].medium]) {
      const [path, version] = url.split('?v=');
      expect(version).toBe(assetHash(path));
      if (original.endsWith('.webp')) {
        expect(path).toMatch(new RegExp('^/assets/zine/thumbs/' + id + '-(240|480)\\.webp$'));
        expect(readFileSync('public' + path).length).toBeLessThan(readFileSync('public' + original).length / 3);
      } else expect(path).toBe(original);
    }
  }
});
