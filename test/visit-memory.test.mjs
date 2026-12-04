import test from 'node:test';
import assert from 'node:assert/strict';
import {saveMode,restoreMode,deleteMode,purgeExpired} from '../public/visit-memory.js';
test('each key unlocks one explicit style until expiry or deletion',async () => {
  const map = new Map();
  const storage = {get length(){return map.size},key:i=>[...map.keys()][i],setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)??null,removeItem:k=>map.delete(k)};
  const a = await saveMode(storage,'steps',0);
  const b = await saveMode(storage,'listen',1);
  assert.equal(await restoreMode(storage,a,1),'steps');
  assert.doesNotMatch([...map.values()].join(''),/steps|listen/);
  await assert.rejects(restoreMode(storage,'0'.repeat(64),1));
  await deleteMode(storage,a);
  await assert.rejects(restoreMode(storage,a,1));
  assert.equal(await restoreMode(storage,b,2),'listen');
  purgeExpired(storage,8*86400000);
  assert.equal(map.size,0);
});
