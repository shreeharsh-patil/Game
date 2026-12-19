import assert from 'node:assert/strict';
import fs from 'node:fs';
import {N as Group,W as Mesh,m as Box,q as Material,xt as Vec} from '../public/assets/three-JO4bes34.js';

class Fixture {
 constructor(d){Object.assign(this,{d,t:0,done:false,parried:false,hits:0,v3:new Vec()})}
 settleTarget(){}
 landSuperHit(hp){this.d.target.hp=hp-30;this.hits++}
 parryBurst(){this.parryCount=(this.parryCount??0)+1}
}
const noop=()=>{};
const source=fs.readFileSync(new URL('./kenneth-drone-swarm.js',import.meta.url),'utf8');
const kit=fs.readFileSync(new URL('./hetav-tech-news.js',import.meta.url),'utf8').split('function HetavPhone')[0];
const {KennethHold,KennethDroneSwarm}=new Function('ou','x','C','T','E','O','V','F','I','Kl','et',
 kit+source+'\nreturn {KennethHold,KennethDroneSwarm}')(Fixture,Group,Mesh,Box,Material,Vec,()=>({}),(a,b)=>({...a,...b}),(a,b,t)=>t<.5?a:b,()=>({}),()=>({}));
const rig={root:new Group(),hands:{r:{},l:{}},r:new Vec(.13,1.2,.24),l:new Vec(-.13,1.2,.24),handWorld(side,v){return v.copy(this[side])}};
KennethHold(rig);
const prop=rig.root.getObjectByName('kenneth-transmitter');
assert(prop&&prop.visible);
const {glass,bars}=prop.userData.kennethRadio;
assert(bars.emissiveIntensity<1);
KennethHold(rig,true);
assert(bars.emissiveIntensity>1&&glass.emissiveIntensity>.7);
rig.l.set(-.80,1.3,.28);
rig.r.set(.24,1.03,.31);
KennethHold(rig);
assert.equal(rig.root.children.length,1);
assert.equal(rig.root.children[0],prop);
assert(prop.position.distanceTo(rig.r)<.15);
assert(bars.emissiveIntensity<1);

function match(dir){
 return {scene:new Group(),cam:{set:noop,shake:noop},audio:{whoosh:noop,thud:noop},fx:{particles:{emit:noop},shockwave:noop},popup:noop,
 caster:{x:-dir*1.3,facing:dir,char:{id:'kenneth'}},target:{x:dir*1.3,hp:100,char:{id:'ravi'},state:'frozen',update:noop},
 targetRig:{chestWorld:v=>v.set(dir*1.3,1.3,0)}};
}
for(const dir of [-1,1])for(const mode of ['normal','parry']){
 const d=match(dir),m=new KennethDroneSwarm(d);
 let frames=0, visible=0;
 for(;!m.done&&frames<310;frames++){
   if(mode==='parry'&&m.parryOpen())m.parried=true;
   m.step(1/60);
   visible=Math.max(visible,m.drones.filter(b=>b.g.visible).length);
 }
 assert(m.done);
 assert.equal(visible,5);
 if(mode==='normal'){assert.equal(frames,300);assert.equal(m.hits,1);assert.equal(d.target.hp,70)}
 else {assert.equal(m.parryCount,1);assert.equal(m.hits,0);assert.equal(d.target.hp,100)}
 m.dispose();
 assert.equal(d.scene.children.length,0);
}
console.log('PASS: transmitter remains attached and returns to standby; five drones, five seconds, both sides, parry and cleanup.');
