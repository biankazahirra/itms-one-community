import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleRecords, saveRecord, filterRecords, summarize, validateRecord, loadRecords, STORAGE_KEY } from '../src/records.js';

const valid = { title: ' New sample ', type: 'Request', owner: 'Demo Team', date: '2026-03-15', status: 'Draft', notes: 'Sample notes' };

test('creates a unique reference without mutating the existing records', () => {
  const records = sampleRecords();
  const next = saveRecord(records, valid);
  assert.equal(records.length, 4);
  assert.equal(next.length, 5);
  assert.equal(next[4].id, 'REC-0005');
  assert.equal(next[4].title, 'New sample');
});

test('edits a record without changing its reference', () => {
  const result = saveRecord(sampleRecords(), { ...valid, status: 'Completed' }, 'REC-0001');
  assert.equal(result[0].id, 'REC-0001');
  assert.equal(result[0].status, 'Completed');
  assert.equal(result.length, 4);
});

test('rejects invalid inputs and impossible calendar dates', () => {
  for (const change of [{title:'  '}, {owner:''}, {date:'2026-02-30'}, {type:'Unknown'}, {status:'Unknown'}, {notes:'a'.repeat(1501)}]) {
    assert.throws(() => validateRecord({...valid, ...change}));
  }
  assert.throws(() => saveRecord(sampleRecords(), valid, 'REC-9999'));
});

test('filters by query, type, status and returns newest first', () => {
  assert.equal(filterRecords(sampleRecords(), { query: 'DEMO TEAM A' }).length, 2);
  assert.equal(filterRecords(sampleRecords(), { type: 'Document record', status: 'Completed' })[0].id, 'REC-0004');
  assert.equal(filterRecords(sampleRecords(), { query: 'rec-0002' })[0].id, 'REC-0002');
  assert.equal(filterRecords(sampleRecords())[0].id, 'REC-0001');
});

test('calculates overview counts', () => {
  assert.deepEqual(summarize(sampleRecords()), { total: 4, open: 1, completed: 2 });
});

test('loads validated browser storage and detects corrupt data', () => {
  assert.deepEqual(loadRecords({ getItem: key => { assert.equal(key, STORAGE_KEY); return null; } }), sampleRecords());
  assert.deepEqual(loadRecords({ getItem: () => JSON.stringify(sampleRecords()) }), sampleRecords());
  assert.throws(() => loadRecords({ getItem: () => 'broken' }));
  assert.throws(() => loadRecords({ getItem: () => JSON.stringify([sampleRecords()[0],sampleRecords()[0]]) }));
});
