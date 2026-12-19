import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FIGHTERS} from '../src/roster.mjs';
test('each custom GLB has a mesh and rig, without imported animations',()=>{
 for(const f of FIGHTERS){
  const b=readFileSync(new URL('../public/models/'+f.id+'.glb',import.meta.url));
  assert.equal(b.toString('ascii',0,4),'glTF');
  assert.equal(b.length,b.readUInt32LE(8));
  const size=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+size));
  assert(doc.meshes?.length>0&&doc.skins?.[0]?.joints?.length>0,f.id);
  assert(!doc.animations?.length,f.id);
  assert(doc.bufferViews.every(v=>(v.byteOffset||0)+v.byteLength<=doc.buffers[0].byteLength),f.id);
  assert(readFileSync(new URL('../public/faces/'+f.id+'.webp',import.meta.url)).length>500,f.id);
 }
});
