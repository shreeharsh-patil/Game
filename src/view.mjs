import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FIGHTER_BY_ID, STAGES } from './roster.mjs';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const rad=Math.PI/180, lerp=T.MathUtils.lerp;
const material=(c,extras={})=>new T.MeshStandardMaterial({color:c,roughness:.76,...extras});
function box(x,y,z,c){return new T.Mesh(new T.BoxGeometry(x,y,z),material(c));}
function cylinder(r0,r1,h,c,n=36){return new T.Mesh(new T.CylinderGeometry(r0,r1,h,n),material(c));}
function put(group,mesh,x,y,z){mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);return mesh;}
function canvasTexture(draw,w=256,h=98){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');draw(ctx,w,h);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;
}
function floorMark(text,color){
 const t=canvasTexture((c,w,h)=>{
  c.translate(w/2,h/2);c.fillStyle='#173748';c.beginPath();c.arc(0,0,104,0,2*Math.PI);c.fill();
  for(const [radius,width,stroke] of [[99,4,'#e6bd71'],[87,2,'#dfdfc3'],[59,1,'#527482']]){
   c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.stroke();
  }
  c.fillStyle=color;c.font='800 26px sans-serif';c.textAlign='center';c.fillText(text,0,9);
  c.font='bold 11px sans-serif';c.fillStyle='#f1d79f';c.fillText('ARENA SHOWDOWN',0,37);
 },256,256);
 const mesh=new T.Mesh(new T.PlaneGeometry(5.0,5.0),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));
 mesh.rotation.x=-Math.PI/2;mesh.position.y=.013;return mesh;
}
function arena(stage){
 const g=new T.Group(),theme=STAGES.find(s=>s.id===stage)??STAGES[0];
 const pcce=stage==='pcce', indoor=stage==='sansad';
 put(g,box(34,.25,18,pcce?'#bbb8ae':indoor?'#b67a57':'#a18b69'),0,-.125,-2);
 if(pcce||indoor)g.add(floorMark(pcce?'PCCE GOA':'SANSAD',pcce?'#e9e6c2':'#ffd195'));
 for(let x=-15;x<=15;x+=1.05)put(g,box(.022,.006,15,pcce?'#888479':'#9b7663'),x,.004,-3);
 for(let j=-9;j<=3;j+=.9)put(g,box(34,.006,.018,pcce?'#939084':'#ad826b'),0,.005,j);
 for(const [z,h,w,col] of [[-4.6,.20,28,pcce?'#4e90ad':'#815849'],[-4.76,.11,28,'#c99d5f'],[-6.5,3.7,30,pcce?'#dbd4bb':indoor?'#a96030':'#b29470']]){
  put(g,box(w,h,.22,col),0,h/2,z);
 }
 if(pcce||indoor){
  put(g,box(29,.32,.55,pcce?'#23627e':'#b66c2f'),0,3.25,-6.34);
  for(let i=-9;i<=9;i++){
   if(pcce){put(g,box(.91,1.38,.15,'#324b55'),i*1.55,1.98,-6.32);put(g,box(1.07,.10,.21,'#f1e6c9'),i*1.55,1.22,-6.25);}
   else put(g,box(.33,3.4,.43,i%2?'#ce944c':'#9d602e'),i*.8,1.72,-6.25);
  }
 } else {
  for(let i=-5;i<=5;i++){
   const h=1.4+((i+12)%4)*.38;
   put(g,box(1.25,h,.9,i%2?'#cc905d':'#9c5d47'),i*2.15,h/2,-5.72);
   put(g,box(1.32,.17,.99,'#d3b08a'),i*2.15,h,-5.72);
  }
 }
 for(const x of [-7.8,-5.7,5.7,7.8]){
  put(g,cylinder(.47,.31,.58,pcce?'#954e31':'#623c31'),x,.29,-3.75);
  for(let k=0;k<5;k++){
   const plant=put(g,new T.Mesh(new T.IcosahedronGeometry(.48,0),material(k%2?'#627e45':'#40643d')),x+Math.sin(k*1.4)*.29,.75+k*.06,-3.75+Math.cos(k*1.4)*.23);
   plant.scale.set(.58,.82,.45);plant.rotation.z=k*.47;
  }
 }
 return g;
}
function disposeTree(group){
 group.traverse(o=>{o.geometry?.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){m?.map?.dispose();m?.dispose();}});
 group.removeFromParent();
}
function mannequin(color){
 const g=new T.Group();
 const skin='#bd8768';
 const body=put(g,box(.61,.67,.34,color),0,1.26,0);
 const head=put(g,new T.Mesh(new T.SphereGeometry(.21,16,10),material(skin)),0,1.83,0);head.scale.set(.91,1.06,.89);
 put(g,new T.Mesh(new T.SphereGeometry(.218,16,10,0,Math.PI*2,0,Math.PI*.49),material('#2f2527')),0,1.88,-.02);
 const limbs={};
 for(const side of [-1,1]){
  limbs[side]=put(g,new T.Group(),side*.375,1.56,0);
  put(limbs[side],box(.18,.48,.19,color),0,-.18,0);
  put(limbs[side],box(.17,.19,.19,skin),0,-.47,.035);
  put(g,box(.23,.73,.25,'#242935'),side*.16,.47,0);
  put(g,box(.25,.13,.40,'#e3dcc9'),side*.16,.07,.07);
 }
 return {node:g,pose:(p,t)=>{body.rotation.z=Math.sin(t*4)*.025;for(const k of [-1,1])limbs[k].rotation.x=-.58+Math.sin(t*4+k)*.10-(p.move?.kind==='jab'&&k===1?.68:0);}};
}
function adaptRig(scene){
 scene.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(scene);
 const center=bounds.getCenter(V(0,0,0)),height=bounds.max.y-bounds.min.y;
 if(!Number.isFinite(height)||height<.01)throw Error('Fighter geometry is empty');
 const fit=new T.Group();fit.scale.setScalar(2.03/height);
 scene.position.x-=center.x;scene.position.y-=bounds.min.y;scene.position.z-=center.z;fit.add(scene);
 const bones=new Map();
 scene.traverse(o=>{
  if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}
  if(!o.isBone)return;
  const key=o.name.replace(/^.*:/,'').replace(/^mixamorig/,'');
  const parent=o.parent.getWorldQuaternion(new T.Quaternion()).invert();
  const node=o.getWorldPosition(V(0,0,0));
  bones.set(key,{o,parent,node,rest:o.quaternion.clone()});
 });
 const foot=bones.get('LeftFoot'),toe=bones.get('LeftToeBase');
 const front=foot&&toe&&toe.node.z<foot.node.z?-1:1;
 if(front<0) fit.rotation.y=Math.PI;
 const q=new T.Quaternion(),axis=V(0,0,0);
 function rotate(k,a,r){
  const b=bones.get(k); if(!b||Math.abs(r)<.0001)return;
  axis.copy(a).applyQuaternion(b.parent).normalize();
  q.setFromAxisAngle(axis,r);
  b.o.quaternion.premultiply(q);
 }
 const pose=(p,t)=>{
  for(const {o,rest} of bones.values())o.quaternion.copy(rest);
  const moves=p.move;
  const cycle=Math.sin(t*10);
  const walk=p.state==='walk'||p.state==='guard';
  const punch=moves&&(moves.kind==='jab'||moves.kind==='upper'||moves.kind==='grab')?Math.sin(Math.min(1,moves.time/(moves.kind==='jab'?.32:.55))*Math.PI):0;
  const kick=moves&&(moves.kind==='kick'||moves.kind==='sweep')?Math.sin(Math.min(1,moves.time/.56)*Math.PI):0;
  const boost=p.state==='super'?.34:0;
  rotate('Spine',X,front*(p.state==='hurt'?-.19:p.state==='crouch'?.18:.045));
  rotate('Spine1',Y,front*(punch*.27+kick*.30));
  rotate('Head',Y,Math.sin(t*2)*.06);
  for(const side of ['Left','Right']){
   const shoulder=bones.get(side+'Arm'), hip=bones.get('Hips');
   const sideSign=shoulder&&hip&&shoulder.node.x<hip.node.x?-1:1;
   const active=side==='Right';
   rotate(side+'ForeArm',Y,-sideSign*front*(.62+(active?-.44*punch:0)+boost));
   rotate(side+'Arm',Y,-sideSign*front*(.27+(active?punch*.85:0)));
   rotate(side+'Arm',Z,-sideSign*(.99+(p.state==='guard'?-0.17:0)-(active?punch*.52:0)-boost));
   rotate(side+'UpLeg',X,front*((walk?cycle*(active?-.29:.29):.04)+(active?-kick*1.28:0)+(p.state==='crouch'?-.35:0)));
   rotate(side+'Leg',X,front*((walk?Math.max(0,cycle*(active?1:-1))*.31:.12)+(active?kick*.22:0)+(p.state==='crouch'?.64:0)));
  }
 };
 return {node:fit,pose,anchor:(key,target)=>bones.get(key)?.o.getWorldPosition(target)};
}
function propMesh(id,tint){
 const c=new T.Color(tint), g=new T.Group();
 if(id==='kenneth'){
  put(g,box(.38,.09,.24,'#1b2431'),0,0,0);
  for(const x of [-.27,.27])for(const z of [-.17,.17]){
   const ring=new T.Mesh(new T.TorusGeometry(.117,.012,6,14),material(c));
   ring.rotation.x=-Math.PI/2;put(g,ring,x,.02,z);
   put(g,box(.17,.012,.024,'#cdeff0'),x,.03,z);
  }
  return g;
 }
 if(id==='abhishek'){
  put(g,box(.29,.25,.29,c),0,0,0);
  put(g,box(.065,.257,.301,'#ffdd77'),0,.002,0);
  put(g,box(.301,.258,.062,'#ffdd77'),0,.002,0);
  return g;
 }
 if(id==='deepam'){
  put(g,box(.31,.36,.085,c),0,0,0);put(g,box(.28,.33,.071,'#fff4d7'),.016,0,.012);
  put(g,box(.312,.36,.015,'#295a64'),0,0,.052);
  return g;
 }
 const f=FIGHTER_BY_ID[id];
 const map=canvasTexture((ctx,w,h)=>{
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#222339';ctx.fillRect(8,17,w-16,h-34);
  ctx.strokeStyle=tint;ctx.lineWidth=4;ctx.strokeRect(8,17,w-16,h-34);
  ctx.fillStyle=tint;ctx.font='900 32px sans-serif';ctx.textAlign='center';ctx.fillText(f.prop,w/2,h/2+11);
 });
 return new T.Mesh(new T.PlaneGeometry(.98,.38),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false}));
}


function equipment(kind,tint,id){
 const g=new T.Group(),dark='#252c37';
 if(kind==='phone'){
  put(g,box(.14,.235,.028,dark),0,0,0);
  put(g,box(.116,.198,.010,tint),0,-.004,.018);
 }else if(kind==='laptop'){
  put(g,box(.43,.031,.30,dark),0,0,0);
  const lid=put(g,new T.Group(),0,.014,-.13);lid.rotation.x=-.24;g.userData.lid=lid;
  put(lid,box(.43,.25,.026,dark),0,.116,0);
  put(lid,box(.374,.193,.012,tint),0,.117,.017);
  for(let j=0;j<3;j++)for(let k=0;k<7;k++)put(g,box(.041,.008,.025,'#8e9b9f'),-.146+k*.048,.018,-.061+j*.041);
 }else if(kind==='transmitter'){
  put(g,box(.36,.18,.10,dark),0,0,0);
  put(g,box(.17,.069,.010,'#405054'),0,.026,.055);
  for(const x of [-.11,.11]){
   put(g,cylinder(.035,.043,.018,'#a0b5bb',12),x,-.035,.059).rotation.x=Math.PI/2;
   put(g,box(.009,.12,.013,'#9aa3a1'),x,.112,-.018);
  }
  const led=put(g,box(.145,.022,.012,tint),0,.037,.062);
  led.material.emissive.set(tint);g.userData.led=led;
 }else if(kind==='mic'){
  put(g,cylinder(.035,.031,.23,dark,14),0,-.055,0);
  put(g,new T.Mesh(new T.SphereGeometry(.060,16,10),material('#bac4bd',{metalness:.6})),0,.074,0);
 }else if(kind==='gift'||kind==='books'){
  const stack=kind==='gift'?['abhishek']:['deepam','deepam','deepam'];
  stack.forEach((key,i)=>{
   const thing=propMesh(key,tint);thing.scale.setScalar(.70);
   if(kind==='books'){thing.rotation.x=Math.PI*.48;thing.rotation.z=i*.17;}
   put(g,thing,0,i*.047,0);
  });
 }else if(id==='shade'){
  const ring=new T.Mesh(new T.TorusGeometry(.21,.021,8,29),material(tint,{emissive:tint,emissiveIntensity:.35}));
  put(g,ring,0,0,0);
 }
 g.visible=false;return g;
}
function equipmentKind(id){
 return {deepam:'books',shade:'eclipse',hetav:'phone',kenneth:'transmitter',abhishek:'gift',aryan:'laptop',tushar:'phone',dwayne:'laptop',dhruv:'mic'}[id];
}

export function createView(mount,stage,ids,onReady=()=>{}){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.55));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 mount.appendChild(renderer.domElement);
 const scene=new T.Scene();
 scene.background=new T.Color(stage==='pcce'?'#a8c9d0':'#dca16f');
 scene.fog=new T.Fog(scene.background,15,34);
 const camera=new T.PerspectiveCamera(35,1,.1,55);
 const fill=new T.HemisphereLight('#fff1d3','#6d7381',2.02);scene.add(fill);
 const sun=new T.DirectionalLight('#fff1d8',2.6);sun.position.set(-5,9,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,far:25});sun.shadow.normalBias=.025;scene.add(sun);
 const rim=new T.DirectionalLight('#c2e4f3',1);rim.position.set(3,6,-6);scene.add(rim);
 const ground=arena(stage);scene.add(ground);
 const loader=new GLTFLoader(), actors=ids.map((id,i)=>{
  const root=new T.Group();scene.add(root);root.position.x=i===0?-1.26:1.26;
  const fallback=mannequin(FIGHTER_BY_ID[id].color);root.add(fallback.node);
  const kind=equipmentKind(id), held=equipment(kind,FIGHTER_BY_ID[id].color,id);
  const alternate=id==='hetav'?equipment('laptop',FIGHTER_BY_ID[id].color,id):null;
  root.add(held);if(alternate)root.add(alternate);
  return {id,root,result:fallback,held,alternate,kind,tilt:0,yaw:0};
 });
 let closed=false;
 const loaded=actors.map(a=>loader.loadAsync('/models/'+a.id+'.glb').then(gltf=>{
  if(closed){disposeTree(gltf.scene);return;}
  const rig=adaptRig(gltf.scene);
  disposeTree(a.result.node);a.result=rig;a.root.add(rig.node);a.root.userData.model=a.id;
 }).catch(()=>{}));
 Promise.allSettled(loaded).then(()=>{if(!closed)onReady(actors.filter(a=>a.root.userData.model).map(a=>a.id));});
 const effects=[];
 function event(e){
  if(e.type==='pulse'){
   const f=FIGHTER_BY_ID[e.id],node=propMesh(e.id,f.color);
   scene.add(node);effects.push({node,kind:'prop',t:0,life:.64,from:e.from,to:e.to,n:e.n});
  }
  if(e.type==='hit'||e.type==='block'||e.type==='parry'){
   const node=new T.Mesh(new T.RingGeometry(.10,.22,24),new T.MeshBasicMaterial({color:e.type==='parry'?'#c8fcf7':e.type==='block'?'#73cdff':'#f8ba62',transparent:true,side:T.DoubleSide,depthWrite:false}));
   node.position.set(e.x,1.00+e.y,.31);scene.add(node);effects.push({node,t:0,life:.28,kind:'hit'});
  }
 }
 function resize(){
  const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 const ro=new ResizeObserver(resize);ro.observe(mount);resize();
 function draw(state,dt){
  const players=state?.players??[{x:-1.8,y:0,dir:1,state:'idle'},{x:1.8,y:0,dir:-1,state:'idle'}],t=state?.time??performance.now()/1000;
  const mid=(players[0].x+players[1].x)/2,dist=Math.abs(players[0].x-players[1].x),portrait=camera.aspect<1.25;
  camera.position.set(mid*.75,2.8,Math.max(portrait?9.4:6.6,dist*1.15+4.3));
  camera.lookAt(mid*.72,portrait?1.15:1.05,0);
  actors.forEach((a,i)=>{
   const p=players[i], groundY=p.state==='crouch'?-.23:0;
   a.root.position.set(p.x,p.y+groundY+(p.state==='idle'?Math.sin(t*4+i)*.018:0),0);
   a.yaw=lerp(a.yaw,p.dir*1.13,Math.min(1,dt*12));a.root.rotation.y=a.yaw;
   a.tilt=lerp(a.tilt,p.state==='ko'?p.dir*1.47:p.state==='hurt'?p.dir*.15:0,Math.min(1,dt*8));
   a.root.rotation.z=a.tilt;if(p.state==='ko')a.root.position.y+=Math.abs(a.tilt)*.45;
   a.result.pose(p,t);
   const active=state?.super?.owner===i;
   a.held.visible=active||a.id==='kenneth'||(a.id==='hetav'&&p.move?.kind==='jab');
   if(a.alternate)a.alternate.visible=a.id==='hetav'&&p.move?.kind==='kick';
   if(a.held.userData.led)a.held.userData.led.material.emissiveIntensity=active?.80+.35*Math.sin(t*18):.10;
   if(a.held.visible||a.alternate?.visible){
    const useAlternate=a.alternate?.visible, item=useAlternate?a.alternate:a.held, kind=useAlternate?'laptop':a.kind;
    a.root.updateMatrixWorld(true);
    const at=(kind==='phone'&&a.id==='tushar')?'Head':'RightHand';
    const spot=a.result.anchor?.(at,V(0,0,0));
    if(spot)a.root.worldToLocal(spot);
    else item.position.set(.28,kind==='phone'&&a.id==='tushar'?1.76:1.23,.30);
    if(spot)item.position.copy(spot);
    item.position.y+=kind==='mic'?.09:.015;
    item.position.z+=kind==='laptop'?.20:.115;
    if(at==='Head')item.position.x+=.18;
    item.rotation.set(active?-.12:0,0,kind==='transmitter'?.13:kind==='mic'?-.25:0);
    if(item.userData.lid)item.userData.lid.rotation.x=-.27+Math.sin(t*5)*.025;
   }
  });
  for(let i=effects.length-1;i>=0;i--){
   const e=effects[i];e.t+=dt;const x=e.t/e.life;
   if(x>=1){disposeTree(e.node);effects.splice(i,1);continue;}
   if(e.kind==='prop'){
    e.node.position.set(lerp(e.from,e.to,x*x),1.36+Math.sin(x*Math.PI)*(.38+e.n*.06),.25+Math.sin(e.n*1.4+x)*.31);
    e.node.rotation.z=.26*Math.sin(x*7+e.n);e.node.rotation.y=.5*Math.sin(x*7);
   }else{e.node.scale.setScalar(1+x*3.6);e.node.material.opacity=(1-x)*.72;}
  }
  renderer.render(scene,camera);
 }
 return {draw,event,dispose(){closed=true;ro.disconnect();disposeTree(scene);renderer.dispose();renderer.domElement.remove();}};
}
