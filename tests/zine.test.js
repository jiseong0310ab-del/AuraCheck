// Node-only asset checks run in Vitest, outside the Worker TypeScript type environment.
import { describe, expect, it } from 'vitest';
import { ZINE_FAMILIES, zineFamily } from '../src/views/zine';
import { existsSync, readFileSync } from 'node:fs';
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
  it('has the five full-scene illustrations in the editorial pilot',()=>{
    for(const id of [3,4,7,21,23]) expect(readFileSync('public/assets/zine/types/'+id+'.svg','utf8')).toContain('viewBox="0 0 600 480"');
  });
  it('uses semantic rather than modulo families',()=>{
    expect(zineFamily(23)).toBe('combat');expect(zineFamily(21)).toBe('archive');expect(zineFamily(4)).toBe('spotlight');
  });
});
