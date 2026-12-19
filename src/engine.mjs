import { FIGHTER_BY_ID } from './roster.mjs';

export const MOVES = {
  jab:{duration:.32, hit:.125, damage:6, reach:1.34, stun:.17, push:.08},
  kick:{duration:.56, hit:.26, damage:11, reach:1.79, stun:.27, push:.18},
  sweep:{duration:.62, hit:.32, damage:10, reach:1.70, stun:.36, push:.18},
  upper:{duration:.55, hit:.22, damage:12, reach:1.43, stun:.35, push:.12},
  grab:{duration:.65, hit:.24, damage:13, reach:1.02, stun:.40, push:.32},
};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const actor=(id,x,facing,wins=0)=>({id,x,y:0,vy:0,dir:facing,hp:100,meter:30,wins,stun:0,move:null,state:'idle',combo:0,lastHit:-2});
export function createMatch({p1='deepam',p2='shade',difficulty='normal',mode='cpu',stage='pcce',random=Math.random}={}){
  return {p1,p2,difficulty,mode,stage,random,phase:'intro',phaseTime:.72,round:1,clock:60,time:0,players:[actor(p1,-1.28,1),actor(p2,1.28,-1)],winner:null,
    events:[],bot:{wait:.4,back:0},super:null,lastReason:''};
}
function emit(s,type,info={}){s.events.push({type,t:s.time,...info});}
export function drainEvents(s){return s.events.splice(0,s.events.length);}
function endRound(s,winner,reason){
  s.players[winner].wins++;
  s.winner=winner;s.lastReason=reason;s.phase='roundOver';s.phaseTime=1.65;
  for(const [i,p] of s.players.entries()){p.state=i===winner?'win':'ko';p.move=null;}
  emit(s,'round',{winner,reason});
}
function roundWinner(s){return s.players[0].hp>=s.players[1].hp?0:1;}
function strike(s,source,victim,kind,damage,push,stun,block=false){
  const a=s.players[source],b=s.players[victim];
  const isGuard=block&&kind!=='grab';
  const hit=isGuard?Math.max(1,Math.floor(damage*.21)):damage;
  b.hp=clamp(b.hp-hit,0,100);
  b.stun=isGuard?.10:stun;
  if(!isGuard)b.move=null;
  b.x=clamp(b.x+a.dir*(isGuard?push*.45:push),-5.25,5.25);
  a.combo=s.time-a.lastHit<.80?a.combo+1:1;a.lastHit=s.time;
  a.meter=Math.min(100,a.meter+(kind==='super'?0:isGuard?6:13));
  b.meter=Math.min(100,b.meter+(isGuard?6:8));
  emit(s,isGuard?'block':'hit',{source,victim,kind,damage:hit,x:b.x,y:b.y,combo:a.combo});
  if(!b.hp)endRound(s,source,'K.O.');
}
function botInput(s,dt){
  const b=s.players[1],a=s.players[0],gap=Math.abs(a.x-b.x);
  const harder=s.difficulty==='hard',easy=s.difficulty==='easy';
  const input={held:new Set(),pressed:new Set()};
  s.bot.wait-=dt;s.bot.back-=dt;
  if(s.bot.back>0||(!easy&&a.move&&gap<1.5&&s.random()<dt*2.4)){
    if(s.bot.back<=0)s.bot.back=.20;
    input.held.add(b.dir>0?'left':'right');
  }else if(gap>(easy?1.44:1.31)){
    input.held.add(b.dir>0?'right':'left');
  }
  if(s.bot.wait<=0&&gap<1.79&&!b.move&&!b.stun){
    s.bot.wait=(harder?.34:easy?.90:.57)+s.random()*.40;
    const dice=s.random();
    input.pressed.add(b.meter>=100&&!easy&&dice>.65?'super':gap<1.0&&dice<.13?'grab':gap<1.35&&dice<.7?'jab':'kick');
  }
  return input;
}
const EMPTY={held:new Set(),pressed:new Set()};
export function advance(s,dt,inputs=[EMPTY,EMPTY]){
  if(!(dt>0&&dt<=.05)||s.phase==='result')return;
  s.time+=dt;
  if(s.phase==='intro'||s.phase==='roundOver'){
    s.phaseTime-=dt;
    if(s.phaseTime>0)return;
    if(s.phase==='intro'){s.phase='fight';emit(s,'fight');return;}
    if(s.players.some(p=>p.wins>=2)){s.phase='result';emit(s,'result',{winner:s.winner});return;}
    s.round++;s.clock=60;s.phase='intro';s.phaseTime=.72;
    s.players=[actor(s.p1,-1.28,1,s.players[0].wins),actor(s.p2,1.28,-1,s.players[1].wins)];return;
  }
  if(s.super){
    const fx=s.super, owner=s.players[fx.owner], other=s.players[1-fx.owner], old=fx.time;
    fx.time=Math.min(fx.duration,fx.time+dt);
    const defend=inputs[1-fx.owner]?.pressed;
    if(fx.time>=fx.duration-.50 && fx.time<fx.duration-.08 && defend?.has('jab')){
      s.super=null; owner.stun=.52; owner.state='hurt'; other.state='idle'; other.meter=Math.min(100,other.meter+14);
      emit(s,'parry',{source:1-fx.owner,victim:fx.owner,x:owner.x,y:owner.y});return;
    }
    const steps={deepam:3,shade:3,hetav:3,kenneth:5,abhishek:4,aryan:3,tushar:2,dwayne:3,dhruv:3}[owner.id]||3;
    for(let n=0;n<steps;n++){
      const at=fx.duration*(.25+(.69*n/(steps-1)));
      if(old<at&&fx.time>=at)emit(s,'pulse',{owner:fx.owner,n,steps,id:owner.id,from:owner.x,to:other.x});
    }
    if(fx.time>=fx.duration-.000001){
      s.super=null;owner.state='idle';other.state='idle';
      strike(s,fx.owner,1-fx.owner,'super',30,.50,.50,fx.guarded);
    }
    return;
  }
  s.clock=Math.max(0,s.clock-dt);
  if(s.clock===0){endRound(s,roundWinner(s),'TIME UP');return;}
  const control=[inputs[0]??EMPTY,s.mode==='cpu'?botInput(s,dt):inputs[1]??EMPTY];
  const [a,b]=s.players;
  if(Math.abs(a.x-b.x)>.02){a.dir=a.x<b.x?1:-1;b.dir=-a.dir;}
  for(let i=0;i<2;i++){
    const p=s.players[i], other=s.players[1-i], {pressed,held}=control[i];
    const ground=p.y<=0, forward=p.dir>0?'right':'left', back=p.dir>0?'left':'right';
    p.stun=Math.max(0,p.stun-dt);
    if(!ground||p.vy){p.y+=p.vy*dt;p.vy-=15*dt;if(p.y<=0){p.y=0;p.vy=0;}}
    if(p.stun){p.state='hurt';continue;}
    if(p.move){p.move.time+=dt;p.state=p.move.kind;continue;}
    if(pressed.has('super')&&p.meter>=100){
      p.meter=0;p.state='super';other.state='frozen';other.move=null;
      s.super={owner:i,time:0,duration:FIGHTER_BY_ID[p.id]?.duration??5,guarded:control[1-i].held.has(other.dir>0?'left':'right')};emit(s,'super',{owner:i,id:p.id});return;
    }
    let kind=pressed.has('grab')||(pressed.has('jab')&&pressed.has('kick'))?'grab':pressed.has('kick')?(held.has('down')?'sweep':'kick'):pressed.has('jab')?(held.has('down')?'upper':'jab'):null;
    if(kind){p.move={kind,time:0,landed:false};p.state=kind;emit(s,'swing',{source:i,kind});continue;}
    if(ground&&pressed.has('jump')){p.vy=5.6;p.y=.002;emit(s,'jump',{source:i});}
    const moving=Number(held.has(forward))-Number(held.has(back));
    if(moving&&!held.has('down'))p.x=clamp(p.x+p.dir*moving*(moving>0?2.55:1.83)*dt,-5.25,5.25);
    p.state=p.y>0?'jump':held.has('down')?'crouch':moving>0?'walk':moving<0?'guard':'idle';
  }
  if(Math.abs(a.x-b.x)<.65&&Math.abs(a.y-b.y)<.55){
    const m=(a.x+b.x)/2, dir=a.dir;
    a.x=clamp(m-dir*.325,-5.25,5.25);b.x=clamp(m+dir*.325,-5.25,5.25);
  }
  for(let i=0;i<2&&s.phase==='fight';i++){
    const p=s.players[i], target=s.players[1-i], hit=p.move;
    if(!hit)continue;
    const def=MOVES[hit.kind];
    if(!hit.landed&&hit.time>=def.hit){
      hit.landed=true;
      if(Math.abs(p.x-target.x)<=def.reach&&Math.abs(p.y-target.y)<.88){
        const guard=target.state==='guard'||(target.state==='crouch'&&hit.kind!=='upper');
        strike(s,i,1-i,hit.kind,def.damage,def.push,def.stun,guard);
      }
    }
    if(hit.time>=def.duration)p.move=null;
  }
}
export function snapshot(s){
  return {stage:s.stage,round:s.round,clock:Math.ceil(s.clock),phase:s.phase,winner:s.winner,reason:s.lastReason,super:s.super&&{...s.super},players:s.players.map(({id,hp,meter,wins,state,combo})=>({id,hp,meter,wins,state,combo}))};
}
