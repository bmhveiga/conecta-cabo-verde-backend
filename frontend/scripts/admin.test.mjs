import test from 'node:test';
import assert from 'node:assert/strict';
import {allowedSection,adminGroups} from '../lib/admin.ts';
test('administrative permissions are deliberately separated',()=>{
 for(const g of adminGroups)for(const [id] of g.items){
  assert.equal(allowedSection('SUPER_ADMIN',id),true);
  assert.equal(allowedSection('USER',id),false);
 }
 assert.equal(allowedSection('ADMIN','financas'),false);
 assert.equal(allowedSection('MODERATOR','users'),false);
 assert.equal(allowedSection('MODERATOR','mercado'),true);
 assert.equal(allowedSection('ADMIN','users'),true);
 assert.equal(allowedSection('SUPER_ADMIN','unknown'),false);
});
