import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../app.js', import.meta.url), 'utf8');
test('MVP contains the ten-question assessment and exactly-two focus contract', () => {
  const questionBlock = source.match(/const questions = \[(.*?)\];/s)?.[1] || '';
  assert.equal((questionBlock.match(/\['(workload|recovery|relationships|clarity|joy)'/g)||[]).length, 10);
  assert.match(source, /state\.focus\.length<2/);
  assert.match(source, /state\.focus\.length!==2/);
});
test('MVP contains pilot safety boundaries and admin basics', () => {
  assert.match(source, /Managers never see individual answers/);
  assert.match(source, /Password resets are handled by Supabase Auth/);
  assert.match(source, /admin-stats/);
});

