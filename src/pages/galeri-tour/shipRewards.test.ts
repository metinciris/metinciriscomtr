import { describe,expect,it } from 'vitest';
import {SHIP_REWARDS,earnedShipRewards} from './shipRewards.js';
describe('Gemi donanımı',()=>{
  it('derives cumulative rewards from existing case and port checkpoints',()=>{
    expect(SHIP_REWARDS).toHaveLength(5);
    expect(earnedShipRewards({i:-1,mode:'intro'})).toBe(0);
    for(let i=0;i<25;i++)expect(earnedShipRewards({i,mode:'case'})).toBe(Math.floor(i/5));
    for(const i of [4,9,14,19,24])expect(earnedShipRewards({i,mode:'port'})).toBe(Math.min(4,(i+1)/5));
    expect(earnedShipRewards({i:24,mode:'treasure'})).toBe(5);
  });
});
