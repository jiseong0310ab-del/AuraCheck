import { describe, expect, it } from 'vitest';
import { ZINE_FAMILIES, zineFamily } from '../src/views/zine';
import { existsSync } from 'node:fs';
describe('zine art direction',()=>{
  it('assigns all 100 types exactly once and every family has art',()=>{
    const ids=Object.values(ZINE_FAMILIES).flat().sort((a,b)=>a-b);
    expect(ids).toEqual(Array.from({length:100},(_,i)=>i+1));
    for(const family of Object.keys(ZINE_FAMILIES)) expect(existsSync('public/assets/zine/'+family+'.svg')).toBe(true);
  });
  it('uses semantic rather than modulo families',()=>{
    expect(zineFamily(23)).toBe('combat');expect(zineFamily(21)).toBe('archive');expect(zineFamily(4)).toBe('spotlight');
  });
});
