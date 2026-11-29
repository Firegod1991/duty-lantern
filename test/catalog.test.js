import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { audiences, categories, claimPaths, featured, resources, reviewed } from '../docs/catalog.js';
import { filterResources } from '../docs/search.js';
import { states } from '../docs/states.js';

const ids = new Set(resources.map(entry => entry.id));

test('directory resources have stable IDs, source links, and eligibility', () => {
  assert.equal(ids.size, resources.length);
  assert.deepEqual(resources.slice(0, featured.length).map(entry => entry.id), featured);
  for (const entry of resources) {
    assert.match(entry.id, /^[a-z0-9-]+$/);
    assert.ok(categories[entry.category], entry.id);
    assert.equal(new URL(entry.url).protocol, 'https:', entry.id);
    assert.ok(entry.roles.length && entry.roles.every(role => audiences[role]), entry.id);
    for (const field of ['title', 'type', 'source', 'summary', 'eligibility']) assert.ok(entry[field].trim(), `${entry.id}: ${field}`);
  }
  assert.match(reviewed, /^\d{4}-\d{2}-\d{2}$/);
});

test('claim guide steps point to known VA resources', () => {
  for (const path of Object.values(claimPaths)) {
    const labels = new Set();
    for (const [label, id] of path.steps) {
      assert.ok(ids.has(id) && resources.find(entry => entry.id === id).source === 'VA.gov', id);
      assert.ok(!labels.has(label), label);
      labels.add(label);
    }
  }
});

test('location index contains distinct routes for states, DC, and five territories', () => {
  assert.equal(states.length, 56);
  assert.equal(new Set(states.map(state => state.path)).size, 56);
  assert.equal(new Set(states.map(state => state.code)).size, 56);
  for (const code of ['DC', 'AS', 'GU', 'MP', 'PR', 'VI']) assert.ok(states.some(state => state.code === code), code);
});

test('search handles punctuation, ranks titles, and combines constraints', () => {
  assert.equal(filterResources(resources, { query: 'Do I get the GI Bill?' })[0].id, 'post911');
  assert.ok(filterResources(resources, { query: 'free tickets' }).some(entry => entry.id === 'vet-tix'));
  assert.ok(filterResources(resources, { query: 'C&P exam' }).some(entry => entry.id === 'claim-exam'));
  assert.equal(filterResources(resources, { query: 'PTSD claim' })[0].id, 'ptsd-claim');
  assert.equal(filterResources(resources, { query: 'help with appeal' })[0].id, 'accredited-help');
  assert.equal(filterResources(resources, { query: 'state benefits' })[0].id, 'state-index');
  assert.ok(!filterResources(resources, { query: 'state benefits' }).some(entry => entry.id === 'foreign-care' || entry.id === 'evidence'));
  assert.deepEqual(filterResources(resources, { query: 'DISABILITY', audience: 'veteran', saved: new Set(['file-claim', 'lowes']) }).map(entry => entry.id), ['file-claim']);
  assert.ok(filterResources(resources, { category: 'savings', type: 'Free perk' }).every(entry => entry.type === 'Free perk'));
  assert.equal(filterResources(resources, { query: 'no-such-resource-here' }).length, 0);
});

test('offline shell files are present', async () => {
  const directory = new URL('../docs/', import.meta.url);
  const code = await readFile(new URL('sw.js', directory), 'utf8');
  const cacheFiles = [...code.matchAll(/'\.\/([^']+)'/g)].map(match => match[1]);
  assert.ok(cacheFiles.includes('catalog.js') && cacheFiles.includes('index.html'));
  await Promise.all(cacheFiles.map(file => readFile(new URL(file, directory))));
});
