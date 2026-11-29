import { audiences, categories } from './catalog.js';

function normalize(value) {
  return value.toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const ignored = new Set(['a', 'an', 'and', 'can', 'do', 'for', 'get', 'how', 'i', 'is', 'my', 'the', 'to', 'where', 'with']);

export function filterResources(resources, filters) {
  const phrase = normalize(filters.query ?? '');
  const terms = phrase.split(' ').filter(word => word && !ignored.has(word));
  const matches = [];

  for (const entry of resources) {
    if (filters.saved && !filters.saved.has(entry.id)) continue;
    if (filters.category && entry.category !== filters.category) continue;
    if (filters.audience && !entry.roles.includes(filters.audience)) continue;
    if (filters.type && entry.type !== filters.type) continue;

    const title = normalize(entry.title);
    const metadata = [entry.source, entry.type, categories[entry.category].name, ...entry.roles.map(role => audiences[role])];
    const words = new Set(normalize([entry.title, entry.summary, entry.eligibility, entry.tags, ...metadata].join(' ')).split(' '));
    if (!terms.every(term => words.has(term) || (term.length >= 5 && term.endsWith('s') && words.has(term.slice(0, -1))))) continue;

    let rank = terms.filter(term => title.includes(term)).length;
    if (terms.length && title.includes(terms.join(' '))) rank += terms.length + 1;
    matches.push({ entry, rank });
  }

  return matches.sort((left, right) => right.rank - left.rank).map(match => match.entry);
}
