import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRecord } from '../src/schema.js';
const valid = {platform:'Bluesky',post_id:'demo-1',published_at:'2026-01-01T00:00:00Z',content:'Demo only',source_url:'https://example.org/demo'};
test('normalizes a valid record',()=>{const r=validateRecord(valid);assert.equal(r.platform,'bluesky');assert.equal(r.confidence,null);});
test('rejects invalid source URL',()=>assert.throws(()=>validateRecord({...valid,source_url:'file:///etc/passwd'})));
test('rejects invalid confidence',()=>assert.throws(()=>validateRecord({...valid,confidence:3})));
test('rejects missing content',()=>assert.throws(()=>validateRecord({...valid,content:''})));
