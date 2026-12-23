import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { audiences, categories, claimPaths, featured, resources, reviewed } from '../docs/catalog.js';
import { evidenceTopics } from '../docs/evidence.js';
import { locators, locatorUrl } from '../docs/nearby.js';
import { filterResources, noCostFilter } from '../docs/search.js';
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
  assert.ok(cacheFiles.includes('catalog.js') && cacheFiles.includes('index.html') && cacheFiles.includes('evidence.js'));
  await Promise.all(cacheFiles.map(file => readFile(new URL(file, directory))));
});

test('evidence guide uses primary VA and federal regulation links', () => {
  assert.equal(new Set(evidenceTopics.map(topic => topic.id)).size, evidenceTopics.length);
  for (const topic of evidenceTopics) {
    assert.ok(topic.takeaway && topic.details.length && topic.links.length, topic.id);
    for (const [label, href] of topic.links) {
      assert.ok(label.trim(), topic.id);
      const source = new URL(href);
      assert.equal(source.protocol, 'https:', topic.id);
      assert.ok(['www.va.gov', 'www.ecfr.gov'].includes(source.hostname), label);
    }
  }
});

test('free, ticket, and disability searches reach the right offers', () => {
  const free = filterResources(resources, { type: noCostFilter });
  assert.ok(free.some(entry => entry.id === 'linkedin-premium'));
  assert.ok(!free.some(entry => ['vet-tix', 'sanctuary'].includes(entry.id)));
  assert.equal(filterResources(resources, { query: 'free LinkedIn Plus' })[0].id, 'linkedin-premium');
  assert.ok(filterResources(resources, { query: 'free stuff for disabled vets', audience: 'disabled', type: noCostFilter }).some(entry => entry.id === 'access-pass'));
  assert.ok(filterResources(resources, { type: 'Ticket program', audience: 'disabled' }).some(entry => entry.id === 'vet-tix'));
  assert.equal(filterResources(resources, { query: 'missing records' })[0].id, 'standard-claim');
});

test('local VA finders carry the ZIP and the right facility type to VA.gov', () => {
  for (const locator of locators) {
    const link = new URL(locatorUrl(locator, '92101'));
    if (locator.facilityType) {
      assert.equal(link.hostname, 'www.va.gov');
      assert.equal(link.searchParams.get('address'), '92101');
      assert.equal(link.searchParams.get('facilityType'), locator.facilityType);
    } else {
      assert.equal(link.href, locator.href);
    }
    assert.equal(locatorUrl(locator, 'bad!'), locator.href);
  }
});

test('military pay and local lodging are searchable by program', () => {
  assert.equal(filterResources(resources, { query: 'BAH rate lookup', type: 'Calculator' })[0].id, 'bah-lookup');
  assert.equal(filterResources(resources, { query: 'Fisher House', type: noCostFilter })[0].id, 'fisher-house');
});

test('gaming and gym searches distinguish free listings from programs with limited access', () => {
  const games = { query: 'free video games', category: 'recreation', audience: 'veteran' };
  assert.ok(filterResources(resources, games).some(entry => entry.id === 'stack-up-crates'));
  assert.deepEqual(new Set(filterResources(resources, { ...games, type: noCostFilter }).map(entry => entry.id)), new Set([
    'epic-weekly-games', 'steam-free-games', 'xbox-free-games', 'gog-free-games',
  ]));

  const gym = { query: 'gym membership', category: 'recreation' };
  assert.ok(filterResources(resources, { ...gym, audience: 'veteran' }).some(entry => entry.id === 'va-whole-health-fitness'));
  assert.ok(filterResources(resources, { ...gym, audience: 'guard', type: noCostFilter }).some(entry => entry.id === 'asymca-fitness-membership'));
  assert.ok(!filterResources(resources, { ...gym, audience: 'veteran', type: noCostFilter }).some(entry => entry.id === 'asymca-fitness-membership'));
});

test('veterans can find crisis, education, community care, and cemetery benefits', () => {
  assert.equal(filterResources(resources, { query: 'Veterans Crisis Line' })[0].id, 'veterans-crisis-line');
  assert.equal(filterResources(resources, { query: 'Yellow Ribbon' })[0].id, 'yellow-ribbon');
  assert.equal(filterResources(resources, { query: 'Montgomery GI Bill' })[0].id, 'montgomery-gi-bill');
  assert.equal(filterResources(resources, { query: 'community care outside VA' })[0].id, 'va-community-care');
  assert.equal(filterResources(resources, { query: 'national cemetery burial' })[0].id, 'national-cemetery');
  assert.ok(filterResources(resources, { query: 'USERRA job', audience: 'veteran' }).some(entry => entry.id === 'userra'));
});

test('veterans can find meals, SNAP, and financial advisors', () => {
  assert.equal(filterResources(resources, { query: 'SNAP food stamps' })[0].id, 'snap-food-stamps');
  assert.equal(filterResources(resources, { query: 'free meals' })[0].id, 'feeding-america-food');
  assert.ok(filterResources(resources, { query: 'meals', audience: 'veteran' }).some(entry => entry.id === 'meals-on-wheels'));
  assert.equal(filterResources(resources, { query: 'financial advisor' })[0].id, 'mqfp-planners');
  assert.ok(filterResources(resources, { query: 'financial advisor', type: noCostFilter }).some(entry => entry.id === 'vbbp-counseling'));
});

test('veterans can find gym and wedding offers with the right cost filters', () => {
  const gyms = { query: 'free gym membership', category: 'recreation', audience: 'veteran', type: noCostFilter };
  const gymIds = filterResources(resources, gyms).map(entry => entry.id);
  assert.ok(gymIds.includes('catch-a-lift-gym') && gymIds.includes('pikes-peak-ymca-wellness'));

  const rings = { query: 'free diamond ring', audience: 'veteran' };
  assert.equal(filterResources(resources, rings)[0].id, 'vow-vine-diamond');
  assert.ok(!filterResources(resources, { ...rings, type: noCostFilter }).some(entry => entry.id === 'vow-vine-diamond'));
});
