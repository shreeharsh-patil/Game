import {addCampus} from './install-campus.mjs';
import {addProductionRoster} from './production-roster.mjs';
import {createHash} from 'node:crypto';
import {addDhruvSinger} from './dhruv-singer-roster.mjs';
import {addDwayne} from './dwayne-roster.mjs';
import {addTushar} from './tushar-roster.mjs';
import {addAryan} from './aryan-roster.mjs';
import {addAbhishek} from './abhishek-roster.mjs';
import {addKenneth} from './kenneth-roster.mjs';
import {installEclipse} from './install-eclipse.mjs';
import {addShade} from './shade-roster.mjs';
import {addHetav} from './hetav-roster.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const work=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.dirname(work), clean=path.join(root,'_latest');
const fighter='deepam_schoolboy';
const name='Deepam SchoolBoy';
const rev='deepam-1';
const app='assets/main-_enmwo5C.js',types='assets/types-BcWGTVRW.js';
const manifest='index.html';
const oldKennethHash={app3:'4e43e1774b0a5c1f92899ca5d0bd297eac3598210791fc5bf05c9c6e7bb131a1',html3:'4000db9d7b21713111b0010f5dcb0bb6bf939f8f6fdcb5de5837620d8239ec9e',app2:'e94e54ecab2cb44806b80b70ffafa3dff772a0c16861805b962ab7b1ba82b264',html2:'9b9bc14937b7776ac761e008bc3728ca8150e413f09989487fed2e5123f5e7b8',app:'0b937790370dc4647c6536329c11b0dea4a3b95590d1e5817e27bd811f326f03',html:'f4d836e77a590a5689788d844021f34ad069669c8b8994110cfde901f83557f8'};
const shaText=s=>createHash('sha256').update(s).digest('hex');
const read=(d,p)=>fs.readFileSync(path.join(d,p),'utf8');
function one(code,a,b){
 const i=code.indexOf(a);if(i<0||code.indexOf(a,i+a.length)>=0)throw Error('Anchor must occur exactly once: '+a);
 return code.slice(0,i)+b+code.slice(i+a.length);
}
function objectAt(s,key,from){
 const start=s.indexOf(key,from)+key.length-1;
 if(start<0||s[start]!=='{')throw Error('Missing object '+key);
 let level=0,q=null,esc=false;
 for(let i=start;i<s.length;i++){
  const c=s[i];
  if(q){if(esc){esc=false;continue}if(c==='\\'){esc=true;continue}if(c===q)q=null;continue}
  if(c==='`'||c==='"'||c==="'"){q=c;continue}
  if(c==='{')level++;
  if(c==='}'&&--level===0)return s.slice(start,i+1);
  // The preceding decrement applies only when c is a closing brace.
 }
 throw Error('Unclosed object '+key);
}
const original=read(clean,app);
let main=original, roster=read(clean,types);
const moveStart=original.indexOf('Xm={'), hitStart=original.indexOf('},Zm={');
let moves=objectAt(original,'ravi:{',moveStart);

moves=one(moves,'kick:U(`highkick`)','kick:U(`pushkick`)');
moves=one(moves,'uppercut:U(`uppercut`)','uppercut:U(`g_bigupper`)');
for(const [a,b] of [['Aath Mukke Dhishoom','Rapid Roll Call'],['Hero Twirl','Hallway Spin'],['Climax Flip Kick','Final Bell Flip'],['Hurricane Entry','Recess Rush']]) moves=one(moves,a,b);
let hits=objectAt(original,'ravi:{',hitStart);
const extra=objectAt(original,'amitabh:{',hitStart);
for(const k of ['kick','uppercut']){
 const rx=new RegExp('\\b'+k+':\\[[^\\]]+\\]');
 const before=hits.match(rx)?.[0], after=extra.match(rx)?.[0];
 if(!before||!after)throw Error('Missing timed hit zones: '+k);
 hits=one(hits,before,after);
}
const q=x=>'`'+x+'`';
const char='{id:'+q(fighter)+',name:'+q(name)+',fullName:'+q(name)+',party:'+q('Team Recess')+',accent:'+q('#23bfa4')+
 ',look:{...io,scale:1,glasses:!1,beardStyle:'+q('none')+'},modelHeight:.94,walkFwd:2.25,walkBack:1.75,jumpV:7.6,jumpVx:2.5,damageMul:1,fightClips:!0,'+
 'moveNames:{jab:'+q('QUICK JAB!')+',special1:'+q('RAPID ROLL CALL!')+',special2:'+q('RECESS RUSH!')+',finisher:'+q('FINAL BELL FLIP!')+
 ',sweep:'+q('LOW SWEEP!')+',uppercut:'+q('RISING STRIKE!')+',grab:'+q('CLUTCH GRAB!')+',roundhouse:'+q('HALLWAY SPIN!')+'},'+
 'superName:'+q('FINAL BELL')+',superDesc:'+q('Launches a cinematic flurry to close out the round.')+',introLine:'+q('Class is in session!')+
 ',winLine:'+q('That was the final bell.')+',facePhoto:'+q('faces/'+fighter+'.webp?v='+rev)+',dance:{label:'+q('SCHOOL IS OUT!')+',colors:[2342820,16777215,16766031]}}';
main=one(main,',...oo()};function oo()',','+fighter+':'+char+',...oo()};function oo()');
main=one(main,'ravi:xp(`ravi.glb`),','ravi:xp(`ravi.glb`),'+fighter+':xp('+q(fighter+'.glb')+'),');
main=one(main,'ravi:up(bp,`ravi.glb`),','ravi:up(bp,`ravi.glb`),'+fighter+':up(bp,'+q(fighter+'.glb')+'),');
main=one(main,'},Zm={',','+fighter+':'+moves+'},Zm={');
main=one(main,'},Qm={',','+fighter+':'+hits+'},Qm={');
main=one(main,'ravi:mv,lalu:Ov','ravi:mv,'+fighter+':mv,lalu:Ov');
main=one(main,'Qk={modi:','Qk={'+fighter+':'+q('/faces/'+fighter+'.webp?v='+rev)+',modi:');
const priorPatch=main;
main=one(main,'sw.js?b=20261217a','sw.js?b=20261217a-'+rev);
const beforeLocalRoster=main;
main=one(main,'l as r,o as i','l as deepamBaseRoster,o as i');
main=one(main,'from"./rooms-gTsKdpkn.js";','from"./rooms-gTsKdpkn.js";const r=[...deepamBaseRoster];r.splice(2,0,'+q(fighter)+');');
const beforeBookSkill=main;
const bookSkill=fs.readFileSync(path.join(work,'tools','deepam-book-barrage.js'),'utf8');
main=one(main,'var EC={',bookSkill+'\nvar EC={');
main=one(main,fighter+':mv,lalu:Ov',fighter+':DeepamBookStorm,lalu:Ov');
main=one(main,'superName:'+q('FINAL BELL')+',superDesc:'+q('Launches a cinematic flurry to close out the round.'),'superName:'+q('BOOK BARRAGE')+',superDesc:'+q('Winds up and throws three spinning schoolbooks in quick succession.'));

const beforeBookNews=main;
main=one(main,'var Eh={modi:', 'var Eh={'+fighter+':'+q(name)+',modi:');
main=one(main,'},Dh={modi:', '},Dh={'+fighter+':'+q('Deepam')+',modi:');
main=one(main,'var Bh={modi:', 'var Bh={'+fighter+':{hype:'+q('BOOK BARRAGE! Class is in session!')+',spin:'+q('That is one way to hit the books.')+',ticker:'+q('Three books fly across the arena.')+'},modi:');
main=one(main,'},Vh={modi:', '},Vh={'+fighter+':['+q('Time to hit the books again.')+','+q('I left that chapter at home.')+'],modi:');
main=one(main,'var Uh={modi:', 'var Uh={'+fighter+':['+q('Ready for a pop quiz?')+','+q('Class is in session!')+'],modi:');
main=one(main,'ravi:`SUTTI BABU STEALS THE SHOW!`,',fighter+':'+q('DEEPAM EARNS TOP MARKS!')+',ravi:`SUTTI BABU STEALS THE SHOW!`,');
main=one(main,'ravi:`SUTTI BABU WINS IN THE LAST REEL!`,',fighter+':'+q('DEEPAM WINS AT THE FINAL BELL!')+',ravi:`SUTTI BABU WINS IN THE LAST REEL!`,');
main=one(main,'sw.js?b=20261217a-'+rev,'sw.js?b=20261217a-'+rev+'-books');

roster=one(roster,'`amitabh`,`samay`]','`amitabh`,`samay`,'+q(fighter)+']');
const previous={main,roster,html:read(clean,manifest)};
let html;
({main,roster,html}=addShade(main,roster,previous.html,one,objectAt));
const beforeHetav={main,roster,html};
({main,roster,html}=addHetav(main,roster,html,one,objectAt));

const beforeHetav1408={main,roster,html};
main=main.split('hetav-1').join('hetav-v1408');
const mainPhoneModel='hetav:xp(`hetav.glb`)';
const desktopPhoneModel='hetav:up(bp,`hetav.glb`)';
main=one(main,mainPhoneModel,mainPhoneModel+'.split(`?`)[0]+`?v=hetav-v1408`');
main=one(main,desktopPhoneModel,desktopPhoneModel+'.split(`?`)[0]+`?v=hetav-v1408`');
html=html.split('hetav-1').join('hetav-v1408');
const hetavDir=path.join(work,'characters','hetav');
const oldHetavAsset=fs.readFileSync(path.join(hetavDir,'hetav.glb'));
const oldHetavFace=fs.readFileSync(path.join(hetavDir,'portrait-1351.webp'));
const installed1408={main,html};
main=main.replaceAll('hetav-v1408','hetav-v1413');
html=html.replaceAll('hetav-v1408','hetav-v1413');
const priorHetavAsset=fs.readFileSync(path.join(hetavDir,'hetav-1408.glb'));
const priorHetavFace=fs.readFileSync(path.join(hetavDir,'portrait-1408.webp'));
const hetavAsset=fs.readFileSync(path.join(hetavDir,'hetav-1413.glb'));
const hetavFace=fs.readFileSync(path.join(hetavDir,'portrait-1413.webp'));
const assetGltf=JSON.parse(hetavAsset.subarray(20,20+hetavAsset.readUInt32LE(12)));
if(assetGltf.skins?.[0]?.joints?.length!==22||assetGltf.animations?.length!==26||!assetGltf.images?.length||!assetGltf.materials?.some(m=>m.pbrMetallicRoughness?.baseColorTexture)) throw Error('Expected textured Hetav with full rig and clips');
function updateManaged(pathname,next,prior){
 if(fs.existsSync(pathname)){
   const old=fs.readFileSync(pathname);
   if(old.equals(next))return;
   if(!prior.some(bytes=>old.equals(bytes)))throw Error('Refusing to overwrite unrelated asset: '+pathname);
 }
 fs.writeFileSync(pathname,next);
}

const beforeEclipse={main,html};
({main,html}=installEclipse(main,html,one,objectAt));
const beforeKenneth={main,roster,html};
({main,roster,html}=addKenneth(main,roster,html,one,objectAt));
const kennethDir=path.join(work,'characters','kenneth');
const priorKennethAsset=fs.readFileSync(path.join(kennethDir,'kenneth.glb'));
const kennethAsset=fs.readFileSync(path.join(kennethDir,'kenneth-fit2.glb'));
const kennethFace=fs.readFileSync(path.join(kennethDir,'portrait.webp'));
const kennethGltf=JSON.parse(kennethAsset.subarray(20,20+kennethAsset.readUInt32LE(12)));
if(kennethGltf.skins?.[0]?.joints?.length!==22||kennethGltf.animations?.length!==26||!kennethGltf.materials?.some(m=>m.pbrMetallicRoughness?.baseColorTexture))throw Error('Invalid Kenneth mesh, skin, clips or original textures');
const beforeAbhishek={main,roster,html};
({main,roster,html}=addAbhishek(main,roster,html,one,objectAt));
// Keep the KO cue warm and translucent so the fighters remain visible.
const beforeWarmKo={main,html};
main=one(main,'this.timeUp||this.ctx.arena.paparazzi(14)}),this.cue(`call`','this.timeUp||this.ctx.arena.paparazzi(6)}),this.cue(`call`');
main=one(main,'t.announce(`ko`),e.flash(`rgba(255,255,255,0.8)`,300)','t.announce(`ko`),e.flash(`rgba(245,238,223,0.24)`,190)');
main=one(main,'abhishek-v1435`).catch','abhishek-v1435-creamko-fit2`).catch');
const localEntry=html.match(/src="(\/assets\/main-[^"]+\.js\?v=[^"]+)"/)?.[1];
if(!localEntry||html.split(localEntry).length!==3)throw Error('Missing local entry aliases for visual revision');
html=html.replaceAll(localEntry,localEntry+'-creamko-fit2');
const abhishekDir=path.join(work,'characters','abhishek');
const previousAbhishekAsset=fs.readFileSync(path.join(abhishekDir,'abhishek.glb'));
const abhishekAsset=fs.readFileSync(path.join(abhishekDir,'abhishek-fit2.glb'));
const abhishekFace=fs.readFileSync(path.join(abhishekDir,'portrait.webp'));
const abhishekGltf=JSON.parse(abhishekAsset.subarray(20,20+abhishekAsset.readUInt32LE(12)));
if(abhishekGltf.skins?.[0]?.joints?.length!==22||abhishekGltf.animations?.length!==26||!abhishekGltf.materials?.some(m=>m.pbrMetallicRoughness?.baseColorTexture))throw Error('Invalid Abhishek mesh, skin, clips or original textures');
const beforeAryan={main,roster,html};
({main,roster,html}=addAryan(main,roster,html,one,objectAt));
const aryanDir=path.join(work,'characters','aryan');
const aryanAsset=fs.readFileSync(path.join(aryanDir,'aryan.glb'));
const aryanFace=fs.readFileSync(path.join(aryanDir,'portrait.webp'));
const aryanGltf=JSON.parse(aryanAsset.subarray(20,20+aryanAsset.readUInt32LE(12)));
if(aryanGltf.skins?.[0]?.joints?.length!==22||aryanGltf.animations?.length!==26||!aryanGltf.materials?.some(m=>m.pbrMetallicRoughness?.baseColorTexture))throw Error('Invalid Aryan mesh, skin, clips or original textures');
const beforeTushar={main,roster,html};
({main,roster,html}=addTushar(main,roster,html,one,objectAt));
const tusharDir=path.join(work,'characters','tushar');
const tusharAsset=fs.readFileSync(path.join(tusharDir,'tushar.glb'));
const tusharFace=fs.readFileSync(path.join(tusharDir,'portrait.webp'));
const tusharGltf=JSON.parse(tusharAsset.subarray(20,20+tusharAsset.readUInt32LE(12)));
if(tusharGltf.skins?.[0]?.joints?.length!==22||tusharGltf.animations?.length!==26||!tusharGltf.materials?.some(m=>m.pbrMetallicRoughness?.baseColorTexture))throw Error('Invalid Tushar mesh, skin, clips or original textures');
const beforeCampus={main,html};
({main,html}=addCampus(main,html,one));
// Tone down the additive white halos, not the stage lights or textures.
const beforeSoftGlow={main,html};
for(const [from,to] of [
 ['let e=M(16777215,.9,0);e.visible=!1,this.group.add(e),this.flashes.push({s:e,life:0})',
  'let e=M(0xede3d5,.64,0);e.visible=!1,this.group.add(e),this.flashes.push({s:e,life:0})'],
 ['e.life=.08+Math.random()*.25+t*.03','e.life=.055+Math.random()*.10+t*.006'],
 ['t.s.material.opacity=n,t.s.scale.setScalar(.5+n*.6)','t.s.material.opacity=n*.28,t.s.scale.setScalar(.34+n*.30)'],
 ['this.particles.emit(e,{count:4,speed:.3,color:16777215,life:.12,size:.6+t*.4,drag:6})',
  'this.particles.emit(e,{count:2,speed:.3,color:0xe9dfcf,life:.09,size:.29+t*.22,drag:6})'],
 ['new He(new _e(window.innerWidth,window.innerHeight),.45,.4,1.2)',
  'new He(new _e(window.innerWidth,window.innerHeight),.23,.26,1.4)'],
 ['glowGain:vk?.4:1','glowGain:vk?.20:.45']
])main=one(main,from,to);
const softEntry=html.match(/src="(\/assets\/main-[^"]+\.js\?v=[^"]+)"/)?.[1];
if(!softEntry||html.split(softEntry).length!==3)throw Error('Missing shared entry URL for soft glow');
html=html.replaceAll(softEntry,softEntry+'-softglow1');
const softSW=main.match(/sw\.js\?b=[\w-]+/)[0];
main=one(main,softSW,softSW+'-softglow1');
const beforeDwayne={main,roster,html};
({main,roster,html}=addDwayne(main,roster,html,one,objectAt));
const dwayneDir=path.join(work,'characters','dwayne');
const dwaynePrior=fs.readFileSync(path.join(dwayneDir,'dwayne.glb'));
const dwayneAsset=fs.readFileSync(path.join(dwayneDir,'dwayne-fit2.glb'));
const dwayneFace=fs.readFileSync(path.join(dwayneDir,'portrait.webp'));
const dwayneVoice=fs.readFileSync(path.join(dwayneDir,'dwayne-hack-line.mp3'));
const dwayneGltf=JSON.parse(dwayneAsset.subarray(20,20+dwayneAsset.readUInt32LE(12)));
if(dwayneGltf.skins?.[0]?.joints?.length!==22||dwayneGltf.animations?.length!==26||!dwayneGltf.materials?.some(m=>m.pbrMetallicRoughness?.baseColorTexture))throw Error('Invalid Dwayne mesh, skin, clips or original textures');
const beforeDhruv={main,roster,html};
({main,roster,html}=addDhruvSinger(main,roster,html,one,objectAt));
const beforeProductionRoster={main,html};
({main,html}=addProductionRoster(main,html,one));
const dhruvDir=path.join(work,'characters','dhruv_singer');
const dhruvAsset=fs.readFileSync(path.join(dhruvDir,'dhruv_singer.glb'));
const dhruvFace=fs.readFileSync(path.join(dhruvDir,'portrait.webp'));
const dhruvAudio=fs.readFileSync(path.join(dhruvDir,'dhruv-finale.mp3'));
const dhruvGltf=JSON.parse(dhruvAsset.subarray(20,20+dhruvAsset.readUInt32LE(12)));
if(dhruvGltf.skins?.[0]?.joints?.length!==22||dhruvGltf.animations?.length!==26||!dhruvGltf.materials?.some(m=>m.pbrMetallicRoughness?.baseColorTexture))throw Error('Invalid Dhruv mesh, skin, clips or original textures');
const shadeAssets=[
 ['models/shade.glb','shade.glb'],['models/mobile/shade.glb','shade-mobile.glb'],['faces/shade.webp','portrait.webp']
].map(([dest,file])=>{
 const dir=path.join(work,'characters','shade');
 const heritage=fs.readFileSync(path.join(dir,file));
 const eclipse=fs.readFileSync(path.join(dir,file.replace('shade','shade-eclipse')));
 const current=fs.readFileSync(path.join(dir,file.replace('shade','shade-eclipse-hair')));
 return [dest,current,[heritage,eclipse]];
});
const source=path.join(work,'characters',fighter,fighter+'.glb');
if(!fs.statSync(source).isFile())throw Error('Build the retargeted GLB first.');
const variants=[path.join(work,'public'),root];
const autoFace=path.join(work,'public','faces',fighter+'.webp');
const copyIfAbsent=(file, bytes)=>{
 if(fs.existsSync(file)){if(!fs.readFileSync(file).equals(bytes)) throw Error('Different file already exists: '+file);return}
 fs.writeFileSync(file,bytes,{flag:'wx'});
};
for(const dir of variants)for(const [rel,bytes] of [[app,main],[types,roster]]){
 const current=read(dir,rel);
 if(current!==read(clean,rel)&&current!==bytes&&!(rel===app&&shaText(current)==='513c89009850dea10257d13a5d9bd4c99536de8fc6d56781868e2176bd6d5a20')&&!(rel===app&&shaText(current)==='4494a6aad11f8e5b3aea1c18b983884dd71eb4bdde557c81b7aa1654a75c9d04')&&current!==(rel===app?beforeDhruv.main:beforeDhruv.roster)&&current!==(rel===app?beforeDwayne.main:beforeDwayne.roster)&&!(rel===app&&current===beforeSoftGlow.main)&&!(rel===app&&current===beforeCampus.main)&&current!==(rel===app?beforeTushar.main:beforeTushar.roster)&&current!==(rel===app?beforeAryan.main:beforeAryan.roster)&&!(rel===app&&shaText(current)==='b1cf5f4f09867c874510ddda1586d6d2c25a0bb0595ae180db352df3bf795e24')&&!(rel===app&&shaText(current)==='1327c7b50cebdde55efb143e95b8ffa3653dcfd3d44a8172246f4b9797812cdc')&&!(rel===app&&current===beforeWarmKo.main)&&!(rel===app&&shaText(current)==='54dac36d3c9b4731899e9fd8ed118d76f780cd4c804703611712d15748cfd727')&&current!==(rel===app?beforeAbhishek.main:beforeAbhishek.roster)&&!(rel===app&&[oldKennethHash.app,oldKennethHash.app2,oldKennethHash.app3].includes(shaText(current)))&&current!==(rel===app?beforeKenneth.main:beforeKenneth.roster)&&!(rel===app&&current===beforeEclipse.main)&&!(rel===app&&current===installed1408.main)&&current!==(rel===app?beforeHetav1408.main:beforeHetav1408.roster)&&current!==(rel===app?beforeHetav.main:beforeHetav.roster)&&current!==(rel===app?previous.main:previous.roster)&&!(rel===app&&(current===priorPatch||current===beforeLocalRoster||current===beforeBookSkill||current===beforeBookNews))&&!(rel===app&&current===beforeProductionRoster.main)) throw Error('Preserving unexpected existing edit: '+path.join(dir,rel));
}
for(const dir of [work,root]){
 const current=read(dir,manifest);
 if(current!==html&&shaText(current)!=='ee631dbeef18e7e60417bdbc8e778ab378a60c88fff16738b7862fbb3a216a15'&&shaText(current)!=='26467951ef37ea0b5a99b84e38779e0e633f2d64e8e62a5bf45ee09b7825a609'&&current!==beforeDhruv.html&&current!==beforeDwayne.html&&current!==beforeSoftGlow.html&&current!==beforeCampus.html&&current!==beforeTushar.html&&current!==beforeAryan.html&&shaText(current)!=='a7b450a5604b4f962bdcbdbA2894973b649d9f158ea72e51bbb7fdf2e5f76dd1'.toLowerCase()&&shaText(current)!=='a3399d7fbd6173c288305f257ad6b7dec656bbb6c45dfb70ec026062f069a882'&&current!==beforeWarmKo.html&&current!==beforeAbhishek.html&&![oldKennethHash.html,oldKennethHash.html2,oldKennethHash.html3].includes(shaText(current))&&current!==beforeKenneth.html&&current!==beforeEclipse.html&&current!==installed1408.html&&current!==beforeHetav1408.html&&current!==beforeHetav.html&&current!==previous.html&&current!==previous.html.replace('/assets/main-_enmwo5C.js?v=2','/assets/main-_enmwo5C.js?v='+rev)&&current!==previous.html.replace('/assets/main-_enmwo5C.js?v=2','/assets/main-_enmwo5C.js')&&current!==beforeProductionRoster.html) throw Error('Preserving unexpected existing index edit: '+dir);
}
const asset=fs.readFileSync(source);
for(const dir of variants){
 for(const folder of ['models','models/mobile'])copyIfAbsent(path.join(dir,folder,'dhruv_singer.glb'),dhruvAsset);
 copyIfAbsent(path.join(dir,'faces','dhruv_singer.webp'),dhruvFace);
 copyIfAbsent(path.join(dir,'assets','dhruv-finale.mp3'),dhruvAudio);
 for(const folder of ['models','models/mobile'])updateManaged(path.join(dir,folder,'dwayne.glb'),dwayneAsset,[dwaynePrior]);
 copyIfAbsent(path.join(dir,'faces','dwayne.webp'),dwayneFace);
 copyIfAbsent(path.join(dir,'assets','dwayne-hack-line.mp3'),dwayneVoice);
 for(const folder of ['models','models/mobile'])copyIfAbsent(path.join(dir,folder,'tushar.glb'),tusharAsset);
 copyIfAbsent(path.join(dir,'faces','tushar.webp'),tusharFace);
 for(const folder of ['models','models/mobile'])copyIfAbsent(path.join(dir,folder,'aryan.glb'),aryanAsset);
 copyIfAbsent(path.join(dir,'faces','aryan.webp'),aryanFace);
 for(const folder of ['models','models/mobile'])updateManaged(path.join(dir,folder,'abhishek.glb'),abhishekAsset,[previousAbhishekAsset]);
 copyIfAbsent(path.join(dir,'faces','abhishek.webp'),abhishekFace);
 for(const folder of ['models','models/mobile'])updateManaged(path.join(dir,folder,'kenneth.glb'),kennethAsset,[priorKennethAsset]);
 copyIfAbsent(path.join(dir,'faces','kenneth.webp'),kennethFace);
 for(const [dest,bytes,prior] of shadeAssets)updateManaged(path.join(dir,dest),bytes,prior);
 for(const folder of ['models','models/mobile']) updateManaged(path.join(dir,folder,'hetav.glb'),hetavAsset,[oldHetavAsset,priorHetavAsset]);
 updateManaged(path.join(dir,'faces','hetav.webp'),hetavFace,[oldHetavFace,priorHetavFace]);
 for(const folder of ['models','models/mobile']) copyIfAbsent(path.join(dir,folder,fighter+'.glb'),asset);
 if(fs.existsSync(autoFace)&&dir!==path.join(work,'public'))copyIfAbsent(path.join(dir,'faces',fighter+'.webp'),fs.readFileSync(autoFace));
 fs.writeFileSync(path.join(dir,app),main);fs.writeFileSync(path.join(dir,types),roster);
}
for(const dir of [work,root])fs.writeFileSync(path.join(dir,manifest),html);
console.log(JSON.stringify({fighter,name,alsoInstalled:"Shade, Hetav, Kenneth, Abhishek, Aryan, Tushar, Dwayne, Dhruv",modified:['local root','Vite source'],modelBytes:asset.length,portraitPresent:fs.existsSync(autoFace)}));
