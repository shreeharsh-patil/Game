import React,{useEffect,useRef,useState} from 'react';
import {createMatch,advance,drainEvents,snapshot} from './engine.mjs';
import {FIGHTERS,FIGHTER_BY_ID as fighters,STAGES} from './roster.mjs';

const controls=[{KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'jump',KeyS:'down',ArrowDown:'down',KeyJ:'jab',KeyK:'kick',KeyI:'grab',KeyL:'super',Space:'super'},
 {Numpad4:'left',Numpad6:'right',Numpad8:'jump',Numpad5:'down',Numpad1:'jab',Numpad2:'kick',Numpad3:'grab',Numpad0:'super'}];
const makeControl=()=>({held:new Set(),pressed:new Set()});
const face=id=>'/faces/'+id+'.webp';
const noop=()=>{};
const ART={deepam:'📚',shade:'◉',hetav:'▤',kenneth:'✣',abhishek:'✦',aryan:'✹',tushar:'☎',dwayne:'⌁',dhruv:'♫'};
function createSound(){
 let ctx,enabled=true;
 function tone(freq=.0,dur=.12,kind='sine',volume=.05,delay=0){
  if(!enabled||!freq)return;
  try{
   ctx??=new AudioContext();if(ctx.state!=='running')ctx.resume().catch(noop);
   const osc=ctx.createOscillator(), gain=ctx.createGain(), at=ctx.currentTime+delay;
   osc.type=kind;osc.frequency.setValueAtTime(freq,at);gain.gain.setValueAtTime(.0001,at);
   gain.gain.exponentialRampToValueAtTime(volume,at+.025);
   gain.gain.exponentialRampToValueAtTime(.0001,at+dur);
   osc.connect(gain).connect(ctx.destination);osc.start(at);osc.stop(at+dur+.03);
  }catch{}
 }
 return {enabled:v=>{enabled=v;},cue(e){
  if(e.type==='hit')tone(83,.16,'triangle',.13);
  if(e.type==='block')tone(270,.11,'triangle',.09);
  if(e.type==='parry')tone(530,.19,'triangle',.10);
  if(e.type==='swing')tone(140,.07,'sine',.04);
  if(e.type==='fight')[165,247,330].forEach((f,i)=>tone(f,.20,'triangle',.065,i*.055));
  if(e.type==='round')[220,165,110].forEach((f,i)=>tone(f,.26,'triangle',.06,i*.075));
  if(e.type==='super'&&e.id==='dhruv'){
   [196,220,247,262,294,330,392,523].forEach((f,i)=>{
    tone(f,.68,'sine',.11,i*.52);tone(f*2,.48,'triangle',.024,i*.52);tone(f*3,.37,'sine',.012,i*.52);
   });
  }
  if(e.type==='pulse'&&e.id!=='dhruv')tone(220+e.n*82,.20,e.id==='dwayne'?'square':'triangle',.045);
 }};
}
function Logo(){return <div className="logo"><b>ARENA</b><strong>SHOWDOWN</strong><span>THE GREAT KURSI FIGHT</span></div>;}
function Button({children,primary=false,...props}){return <button className={'button'+(primary?' primary':'')} {...props}>{children}</button>;}
function Stat({data,side}){
 const f=fighters[data.id];
 return <div className={'stat '+side} data-motion={data.state}>
  <img src={face(data.id)} alt="" />
  <div className="stat-body">
   <div className="stat-name">{f.name} <span>{Array.from({length:2},(_,i)=><b key={i} className={i<data.wins?'won':''}>◆</b>)}</span></div>
   <div className="health"><i style={{width:data.hp+'%'}}/></div>
   <div className={'meter '+(data.meter===100?'ready':'')}><i style={{width:data.meter+'%'}}/><small>SHAKTI{data.meter===100?' • READY':''}</small></div>
  </div>
 </div>;
}
function Roster({selected,setSelected,side,setSide,stage,setStage,difficulty,setDifficulty,mode,setMode,onFight,onBack,onHelp}){
 const select=id=>setSelected(prev=>side===0?[id,prev[1]]:[prev[0],id]);
 function random(){const choices=FIGHTERS.filter(f=>f.id!==selected[1-side]);select(choices[Math.floor(Math.random()*choices.length)].id);}
 return <section className="select-panel panel" aria-label="Character select">
  <header className="select-top"><button className="text-btn" onClick={onBack}>‹ TITLE</button><span>SELECT YOUR NETA</span><button className="text-btn" onClick={onHelp}>CONTROLS</button></header>
  <div className="tabs" role="tablist" aria-label="Choose a fighter slot">
   {[0,1].map(i=><button type="button" key={i} role="tab" aria-selected={side===i} onClick={()=>setSide(i)}><b>{i===0?'1P':mode==='cpu'?'CPU':'2P'}</b> {i===0?'PLAY AS':'FIGHT AGAINST'}</button>)}
  </div>
  <div className="roster-label">CHAPTER 1 · THE ARENA</div>
  <div className="tiles">
   {FIGHTERS.map(f=><button type="button" key={f.id} className={'tile '+(selected[0]===f.id?'p1 ':'')+(selected[1]===f.id?'p2':'')} data-fighter={f.id} onClick={()=>select(f.id)} title={f.name} aria-label={f.name}>
    <img src={face(f.id)} alt="" /><span>{f.short}</span>
   </button>)}
   <button type="button" className="tile random" onClick={random} aria-label="Random fighter"><strong>?</strong><span>RANDOM</span></button>
  </div>
  <div className="fighter-info" aria-live="polite">
   {selected.map((id,i)=><div key={i} className={i?'rival':''}><strong>{fighters[id].name}</strong><span>{fighters[id].move}</span></div>)}
   <b>VS</b>
  </div>
  <div className="choices"><label>STAGE</label>{STAGES.map(s=><button type="button" data-stage={s.id} aria-pressed={stage===s.id} key={s.id} onClick={()=>setStage(s.id)}>{s.name}</button>)}</div>
  <div className="choices"><label>CPU</label>{['easy','normal','hard'].map(d=><button type="button" key={d} aria-pressed={difficulty===d} onClick={()=>setDifficulty(d)}>{d.toUpperCase()}</button>)}</div>
  <div className="menu-actions"><Button aria-pressed={mode==='cpu'} onClick={()=>setMode('cpu')}>VS CPU</Button><Button aria-pressed={mode==='local'} onClick={()=>setMode('local')}>LOCAL 2P</Button><Button primary onClick={onFight}>FIGHT!</Button></div>
 </section>;
}
function TouchControls({change}){
 const hold=(key,button)=>({
  onPointerDown:e=>{e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);change(0,key,true);},
  onPointerUp:()=>change(0,key,false),onPointerCancel:()=>change(0,key,false),onLostPointerCapture:()=>change(0,key,false),'aria-label':button
 });
 return <div className="touch-controls">
  <div className="dpad">
    <button {...hold('jump','Jump')}>↑</button><button {...hold('left','Left')}>←</button><button {...hold('down','Crouch')}>↓</button><button {...hold('right','Right')}>→</button>
  </div>
  <div className="touch-actions">
    <button {...hold('grab','Grab')}>GRAB</button><button {...hold('super','Super')}>SUPER</button><button {...hold('jab','Punch')}>PUNCH</button><button {...hold('kick','Kick')}>KICK</button>
  </div>
 </div>;
}
export function App(){
 const [screen,setScreen]=useState('title'),[selected,setSelected]=useState(['deepam','shade']),[side,setSide]=useState(0);
 const [stage,setStage]=useState('pcce'),[difficulty,setDifficulty]=useState('normal'),[mode,setMode]=useState('cpu');
 const [paused,setPaused]=useState(false),[help,setHelp]=useState(false),[sound,setSound]=useState(true),[hud,setHud]=useState(null),[event,setEvent]=useState(null),[loaded,setLoaded]=useState([]),[noWebgl,setNoWebgl]=useState(false);
 const [announcement,setAnnouncement]=useState(''),viewport=useRef(null), game=useRef(null),view=useRef(null),input=useRef([makeControl(),makeControl()]),live=useRef({screen,paused}),soundEngine=useRef(null);
 soundEngine.current??=createSound();
 live.current={screen,paused};
 const change=(n,action,down)=>{
  const i=input.current[n];
  if(down){if(!i.held.has(action))i.pressed.add(action);i.held.add(action);}else i.held.delete(action);
 };
 const start=()=>{
  input.current=[makeControl(),makeControl()];setPaused(false);setEvent(null);setAnnouncement('');
  game.current=createMatch({p1:selected[0],p2:selected[1],difficulty,mode,stage});setHud(snapshot(game.current));setScreen('fight');
 };
 const leave=()=>{game.current=null;setPaused(false);setAnnouncement('');setScreen('select');};
 useEffect(()=>{soundEngine.current.enabled(sound);},[sound]);
 useEffect(()=>{
  let disposed=false;
  setLoaded([]);
  import('./view.mjs').then(({createView})=>{
   if(disposed||!viewport.current)return;
   view.current=createView(viewport.current,stage,selected,setLoaded);
   setNoWebgl(false);
  }).catch(()=>{if(!disposed){view.current=null;setNoWebgl(true);}});
  return ()=>{disposed=true;view.current?.dispose();view.current=null;};
 },[stage,selected[0],selected[1]]);
 useEffect(()=>{
  let last=performance.now(),acc=0,update=0,key,noticeTimer;
  const loop=now=>{
   const dt=Math.min(.05,(now-last)/1000);last=now;
   const s=game.current, {screen:active,paused:isPaused}=live.current;
   if(s&&active==='fight'&&!isPaused){
    acc+=dt;update+=dt;
    while(acc>=1/60){advance(s,1/60,input.current);acc-=1/60;for(const i of input.current)i.pressed.clear();}
    const events=drainEvents(s);
    for(const e of events){
     view.current?.event(e);soundEngine.current.cue(e);
     if(e.type==='hit'||e.type==='block'||e.type==='parry')setEvent(e);
     if(e.type==='fight'||e.type==='round'||e.type==='parry'){
      setAnnouncement(e.type==='fight'?'FIGHT!':e.type==='parry'?'PARRY!':e.reason);
      clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>setAnnouncement(''),e.type==='fight'?650:1400);
     }
    }
    if(events.length||update>.06){setHud(snapshot(s));update=0;}
    if(s.phase==='result'){setHud(snapshot(s));setScreen('result');}
   }else acc=0;
   view.current?.draw(active==='title'||active==='select'?null:s,isPaused?0:dt);
   key=requestAnimationFrame(loop);
  };
  key=requestAnimationFrame(loop);
  return ()=>{cancelAnimationFrame(key);clearTimeout(noticeTimer);};
 },[]);
 useEffect(()=>{
  function keydown(e){
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.code==='KeyN'){if(!e.repeat)setSound(v=>!v);return;}
   if(e.code==='Escape'){
    if(help){setHelp(false);return;}
    if(screen==='fight'&&!e.repeat){setPaused(p=>!p);input.current=[makeControl(),makeControl()];}
    else if(screen==='select')setScreen('title');
    return;
   }
   if(screen==='title'&&e.code==='Enter'){setScreen('select');return;}
   if(screen==='select'&&e.code==='Enter'&&!help){start();return;}
   if(screen==='select'&&e.code==='KeyT'){setStage(s=>STAGES[(STAGES.findIndex(t=>t.id===s)+1)%STAGES.length].id);return;}
   if(screen==='select'&&/^Digit[123]$/.test(e.code)){setDifficulty(['easy','normal','hard'][+e.code.slice(-1)-1]);return;}
   if(screen==='fight'&&!paused){
    for(let n=0;n<controls.length;n++)if(controls[n][e.code]){e.preventDefault();change(n,controls[n][e.code],true);}
   }
  }
  function keyup(e){for(let n=0;n<controls.length;n++)if(controls[n][e.code])change(n,controls[n][e.code],false);}
  function blur(){input.current=[makeControl(),makeControl()];}
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);
  return ()=>{window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);};
 },[screen,paused,help,selected,difficulty,mode,stage]);
 return <main className={'game '+screen} data-screen={screen} data-models={loaded.join(',')}>
  <div ref={viewport} className="viewport" aria-hidden="true"/>
  {noWebgl&&<div className="fallback">{selected.map((id,i)=><img key={i} src={face(id)} alt="" />)}</div>}
  <div className="vignette"/>
  <div className="game-tag">ARENA SHOWDOWN <span>• LOCAL EDITION</span></div>
  {screen==='title'&&<section className="title-card">
   <Logo/><Button primary onClick={()=>setScreen('select')}>PRESS ENTER / CLICK TO START</Button>
   <p>Play solo or challenge a friend on the same keyboard.</p>
  </section>}
  {screen==='select'&&<Roster selected={selected} setSelected={setSelected} side={side} setSide={setSide} stage={stage} setStage={setStage} difficulty={difficulty} setDifficulty={setDifficulty} mode={mode} setMode={setMode} onFight={start} onBack={()=>setScreen('title')} onHelp={()=>setHelp(true)}/>}
  {screen==='fight'&&hud&&<>
   <header className="fight-hud" data-phase={hud.phase}>
    <Stat data={hud.players[0]} side="left"/>
    <div className="timer"><small>ROUND {hud.round}</small><b>{hud.clock}</b></div>
    <Stat data={hud.players[1]} side="right"/>
   </header>
   <button type="button" className="pause-button" aria-label="Pause" onClick={()=>setPaused(p=>!p)}>Ⅱ</button>
   <div className="arena-news"><span>● LIVE</span><b>{event?(event.type==='parry'?'SUPER PARRIED':event.type==='block'?'BLOCKED':fighters[hud.players[event.source].id].short+' CONNECTS'):'BREAKING ARENA'}</b>{Number.isFinite(event?.damage)&&<span>{event.damage} DMG</span>}</div>
   {hud.phase==='intro'&&<div className="announce">ROUND {hud.round}</div>}
   {announcement&&<div role="status" className="announce">{announcement}</div>}
   {hud.super&&<div className="super-banner" role="status" style={{'--skill':fighters[hud.players[hud.super.owner].id].color}}>
    <span>{ART[hud.players[hud.super.owner].id]} SUPER MOVE</span>
    <b>{fighters[hud.players[hud.super.owner].id].move}</b><p>{fighters[hud.players[hud.super.owner].id].line}</p>
    <i style={{width:(100*(1-hud.super.time/hud.super.duration))+'%'}}/>
   </div>}
   {!paused&&<TouchControls change={change}/>}
  </>}
  {screen==='result'&&hud&&<section className="panel win-panel">
    <p>THE DAILY ARENA</p><h1>{fighters[hud.players[hud.winner].id].name} wins!</h1><p>{hud.reason} · {hud.players[0].wins}–{hud.players[1].wins}</p>
    <div className="menu-actions"><Button onClick={leave}>CHARACTER SELECT</Button><Button primary onClick={start}>REMATCH</Button></div>
  </section>}
  {(paused||help)&&<div className="dialog-layer"><section className="panel dialog" role="dialog" aria-modal="true" aria-label={help?'Controls':'Pause'}>
   <h2>{help?'HOW TO PLAY':'CHAI BREAK'}</h2>
   {help?<><p>Move <kbd>A</kbd>/<kbd>D</kbd> or arrows · Jump <kbd>W</kbd> · Crouch <kbd>S</kbd> · Hold back to block.</p><p><kbd>J</kbd> punch · <kbd>K</kbd> kick · <kbd>I</kbd> grab · <kbd>L</kbd> or <kbd>Space</kbd> super with full Shakti. Tap punch just before the final strike to parry.</p><p>Local 2P: numpad 4/6 move, 8 jump, 5 crouch, 1/2/3 attack, 0 super.</p><Button primary onClick={()=>setHelp(false)}>GOT IT</Button></>:<><Button primary onClick={()=>setPaused(false)}>RESUME</Button><Button onClick={()=>setSound(v=>!v)}>SOUND: {sound?'ON':'OFF'}</Button><Button onClick={leave}>QUIT TO SELECT</Button></>}
  </section></div>}
  <small className="credit">Independent fan fighting game · Fictional moves</small>
 </main>;
}
