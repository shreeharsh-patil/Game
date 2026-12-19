import assert from 'node:assert/strict';
import {test} from 'node:test';
import {LOCAL_FIGHTERS,LOCAL_STAGE,isLocalFighter,nextLocalFighter} from '../src/engine/rules/local-lineup.js';
test('local picker contains only the intended nine fighters in order',()=>{
 assert.deepEqual(LOCAL_FIGHTERS,['deepam_schoolboy','shade','hetav','kenneth','abhishek','aryan','tushar','dwayne','dhruv_singer']);
 assert.equal(nextLocalFighter('deepam_schoolboy'),'shade');
 assert.equal(nextLocalFighter('dhruv_singer'),'deepam_schoolboy');
 assert.equal(isLocalFighter('modi'),false);
 assert.equal(isLocalFighter('mbapu'),false);
 assert.equal(LOCAL_STAGE,'pcce');
});
