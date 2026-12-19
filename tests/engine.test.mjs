import test from 'node:test';
import assert from 'node:assert/strict';
import {createMatch,advance,drainEvents,MOVES} from '../src/engine.mjs';
import {FIGHTERS} from '../src/roster.mjs';
const empty=()=>({held:new Set(),pressed:new Set()});
function frame(s,t,first=[empty(),empty()]){
 for(let i=0;i<Math.round(t*60);i++)advance(s,1/60,i===0?first:[empty(),empty()]);
}
function ready(opts={}){const s=createMatch({mode:'local',...opts});frame(s,1);return s;}
test('advances the timer and supports local movement',()=>{
 const s=ready(),prev=s.clock;
 for(let i=0;i<30;i++)advance(s,1/60,[{held:new Set(['right']),pressed:new Set()},empty()]);
 assert.equal(s.phase,'fight');assert(s.clock<prev);assert(s.players[0].x>-1.28);
});
test('jab, block and out-of-range resolution',()=>{
 for(const guard of [false,true]){
  const s=ready();s.players[0].x=-.45;s.players[1].x=.45;
  advance(s,1/60,[{held:new Set(),pressed:new Set(['jab'])},empty()]);
  for(let i=0;i<25;i++)advance(s,1/60,[empty(),{held:new Set(guard?['right']:[]),pressed:new Set()}]);
  assert.equal(s.players[1].hp,guard?99:100-MOVES.jab.damage);
 }
 const far=ready();frame(far,.5,[{held:new Set(),pressed:new Set(['jab'])},empty()]);
 assert.equal(far.players[1].hp,100);
});
test('all nine supers land once with the intended five- or six-second duration',()=>{
 for(const f of FIGHTERS){
  const s=ready({p1:f.id});s.players[0].meter=100;
  advance(s,1/60,[{held:new Set(),pressed:new Set(['super'])},empty()]);
  assert.equal(s.super.duration,f.duration??5);assert.equal(s.players[0].meter,0);
  frame(s,s.super.duration-1/60);assert.equal(s.players[1].hp,100);
  frame(s,1/60);assert.equal(s.players[1].hp,70);
  assert.equal(drainEvents(s).filter(e=>e.type==='hit'&&e.kind==='super').length,1);
 }
});
test('second round win completes the match',()=>{
 const s=ready();s.players[1].wins=1;s.players[0].hp=1;
 s.players[0].x=-.4;s.players[1].x=.4;
 frame(s,2.2,[empty(),{held:new Set(),pressed:new Set(['jab'])}]);
 assert.equal(s.phase,'result');assert.equal(s.winner,1);
});
test('CPU closes distance and attacks',()=>{
 const s=createMatch({difficulty:'hard',random:()=>.4});frame(s,6);assert(s.players[0].hp<100);
});

test('well-timed defender punch cancels the final super damage',()=>{
 const s=ready();s.players[0].meter=100;
 advance(s,1/60,[{held:new Set(),pressed:new Set(['super'])},empty()]);
 frame(s,4.60);
 advance(s,1/60,[empty(),{held:new Set(),pressed:new Set(['jab'])}]);
 assert.equal(s.super,null);assert.equal(s.players[1].hp,100);
 assert.equal(drainEvents(s).some(e=>e.type==='parry'),true);
});
