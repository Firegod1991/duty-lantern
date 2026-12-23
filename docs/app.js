import { audiences, categories, claimPaths, resources, reviewed } from './catalog.js';
import { evidenceTopics } from './evidence.js';
import { locators, locatorUrl } from './nearby.js';
import { filterResources, noCostFilter } from './search.js';
import { states } from './states.js';
import { icon, paintTerrain } from './visuals.js';

const byId = id => document.getElementById(id);
const entriesById = new Map(resources.map(entry => [entry.id, entry]));
const pageSize = 8;
const stateIndex = 'https://myarmybenefits.us.army.mil/Benefit-Library/State/Territory-Benefits';
const storage = {
  read(key) {
    try {
      const value = JSON.parse(localStorage.getItem(`duty-lantern-v1:${key}`));
      return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
    } catch {
      return [];
    }
  },
  write(key, values) {
    try {
      localStorage.setItem(`duty-lantern-v1:${key}`, JSON.stringify([...values]));
      return true;
    } catch {
      return false;
    }
  },
};

const bookmarks = new Set(storage.read('saved').filter(id => entriesById.has(id)));
const checkedSteps = new Set(storage.read('steps'));
const controls = { query: byId('query'), category: byId('category'), audience: byId('audience'), type: byId('kind') };
const results = byId('results');
const savedButton = document.querySelector('[data-saved]');
let onlySaved = false;
let visibleCount = pageSize;
let installOffer;

function create(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function applyExternalLink(link, href) {
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}

function addOptions(select, options) {
  for (const [value, label] of options) select.add(new Option(label, value));
}

function applyBookmarkState(button, entry) {
  button.setAttribute('aria-pressed', bookmarks.has(entry.id));
  button.setAttribute('aria-label', `Save ${entry.title}`);
  button.title = bookmarks.has(entry.id) ? 'Remove from saved' : 'Save resource';
}

function renderEntry(entry) {
  const article = create('article', 'resource');
  const description = create('div');
  const meta = create('div', 'resource-meta');
  meta.append(create('span', 'resource-type', entry.type), create('span', '', entry.source));
  description.append(meta, create('h3', '', entry.title), create('p', '', entry.summary), create('p', 'eligibility', entry.eligibility));

  const actions = create('div', 'resource-actions');
  const link = create('a', 'source-link', 'View details');
  link.insertAdjacentHTML('beforeend', icon('external'));
  link.setAttribute('aria-label', `View details for ${entry.title} (new tab)`);
  applyExternalLink(link, entry.url);

  const button = create('button', 'bookmark-button');
  button.type = 'button';
  button.dataset.bookmark = entry.id;
  button.innerHTML = icon('bookmark');
  applyBookmarkState(button, entry);
  actions.append(link, button);
  article.append(description, actions);
  return article;
}

function updateSavedControl() {
  savedButton.setAttribute('aria-pressed', onlySaved);
  byId('saved-count').textContent = bookmarks.size;
}

function render({ append = false } = {}) {
  const filters = Object.fromEntries(Object.entries(controls).map(([key, control]) => [key, control.value]));
  const filtered = filterResources(resources, { ...filters, saved: onlySaved ? bookmarks : null });
  const hasFilter = Object.values(filters).some(value => value.trim());
  byId('clear-filters').hidden = !hasFilter;
  byId('directory-heading').textContent = onlySaved ? 'Saved resources' : 'Explore resources';
  for (const topic of document.querySelectorAll('.category-link')) {
    if (!onlySaved && topic.dataset.category === filters.category) topic.setAttribute('aria-current', 'true');
    else topic.removeAttribute('aria-current');
  }
  for (const shortcut of document.querySelectorAll('.directory-shortcuts a')) {
    const selected = (shortcut.dataset.resourceType && shortcut.dataset.resourceType === filters.type)
      || (shortcut.dataset.audience && shortcut.dataset.audience === filters.audience)
      || (shortcut.dataset.category && shortcut.dataset.category === filters.category)
      || (shortcut.dataset.query && shortcut.dataset.query === filters.query);
    if (selected) shortcut.setAttribute('aria-current', 'true');
    else shortcut.removeAttribute('aria-current');
  }
  updateSavedControl();

  const visible = Math.min(visibleCount, filtered.length);
  const noun = filtered.length === 1 ? 'resource' : 'resources';
  byId('result-count').textContent = visible < filtered.length ? `${visible} of ${filtered.length} resources` : `${filtered.length} ${noun}`;
  byId('show-more').hidden = visible === filtered.length;

  if (!append) results.replaceChildren();
  if (filtered.length === 0) {
    const empty = create('div', 'result-empty');
    const noBookmarks = onlySaved && bookmarks.size === 0;
    empty.append(
      create('h3', '', noBookmarks ? 'Save a resource to find it here' : 'No matching resources'),
      create('p', '', noBookmarks ? 'Use the bookmark beside any resource to save it in this browser.' : 'Try another keyword or clear your filters.'),
    );
    if (noBookmarks) {
      const browse = create('a', 'source-link', 'Browse resources');
      browse.href = '#directory';
      browse.dataset.explore = '';
      empty.append(browse);
    }
    results.append(empty);
    return;
  }

  const start = append ? results.childElementCount : 0;
  results.append(...filtered.slice(start, visible).map(renderEntry));
  if (append && results.children[start]) results.children[start].querySelector('a').focus();
}

function resetFilters() {
  for (const control of Object.values(controls)) control.value = '';
  visibleCount = pageSize;
}

function openDirectory() {
  render();
  if (location.hash !== '#directory') history.pushState(null, '', '#directory');
  byId('directory-heading').focus({ preventScroll: true });
  byId('directory').scrollIntoView({ block: 'start' });
}

function setupDirectory() {
  addOptions(controls.category, Object.entries(categories).map(([key, value]) => [key, value.name]));
  addOptions(controls.audience, Object.entries(audiences));
  const types = [...new Set(resources.map(entry => entry.type))].sort();
  addOptions(controls.type, [[noCostFilter, 'Free services & perks'], ...types.map(type => [type, type])]);

  for (const [key, category] of Object.entries(categories)) {
    const link = create('a', 'category-link');
    link.href = '#directory';
    link.dataset.category = key;
    link.innerHTML = icon(category.icon);
    const copy = create('span');
    copy.append(create('strong', '', category.name), create('small', '', category.summary));
    link.append(copy);
    byId('topics').append(link);
  }

  for (const [key, control] of Object.entries(controls)) {
    control.addEventListener(key === 'query' ? 'input' : 'change', () => {
      visibleCount = pageSize;
      render();
    });
  }

  byId('hero-search').addEventListener('submit', event => {
    event.preventDefault();
    onlySaved = false;
    resetFilters();
    controls.query.value = byId('hero-query').value.trim();
    openDirectory();
  });

  byId('clear-filters').addEventListener('click', () => {
    resetFilters();
    render();
    controls.query.focus();
  });

  byId('show-more').addEventListener('click', () => {
    visibleCount += pageSize;
    render({ append: true });
  });

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-category], a[data-explore], a[data-resource-type], a[data-audience], a[data-query]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onlySaved = false;
    resetFilters();
    controls.category.value = link.dataset.category ?? '';
    controls.type.value = link.dataset.resourceType ?? '';
    controls.audience.value = link.dataset.audience ?? '';
    controls.query.value = link.dataset.query ?? '';
    openDirectory();
  });

  savedButton.addEventListener('click', () => {
    onlySaved = !onlySaved;
    resetFilters();
    openDirectory();
  });

  results.addEventListener('click', event => {
    const button = event.target.closest('[data-bookmark]');
    if (!button) return;
    const entry = entriesById.get(button.dataset.bookmark);
    const adding = !bookmarks.has(entry.id);
    if (adding) bookmarks.add(entry.id);
    else bookmarks.delete(entry.id);
    const persisted = storage.write('saved', bookmarks);
    byId('action-status').textContent = `${adding ? 'Saved' : 'Removed'} ${entry.title}.${persisted ? '' : ' Browser storage is unavailable. This change lasts for this visit.'}`;

    if (onlySaved) {
      const previousButtons = [...results.querySelectorAll('[data-bookmark]')];
      const index = previousButtons.indexOf(button);
      render();
      const nextButtons = results.querySelectorAll('[data-bookmark]');
      (nextButtons[Math.min(index, nextButtons.length - 1)] ?? byId('directory-heading')).focus();
    } else {
      applyBookmarkState(button, entry);
      updateSavedControl();
    }
  });

  render();
}

function setupClaims() {
  const select = byId('claim-path');
  const steps = byId('claim-steps');
  const progress = byId('claim-progress');
  const progressLabel = byId('progress-label');
  const saveNote = document.querySelector('.claim-panel .local-note');
  addOptions(select, Object.entries(claimPaths).map(([key, path]) => [key, path.title]));

  function updateProgress() {
    progress.value = steps.querySelectorAll(':checked').length;
    progressLabel.textContent = `${progress.value} of ${progress.max} checked`;
  }

  function renderPath() {
    const path = claimPaths[select.value];
    byId('claim-intro').textContent = path.intro;
    progress.max = path.steps.length;
    steps.replaceChildren();
    for (const [label, resourceId] of path.steps) {
      const item = create('li');
      const stepKey = `${select.value}:${label}`;
      const text = create('label', '');
      const checkbox = create('input');
      checkbox.type = 'checkbox';
      checkbox.value = stepKey;
      checkbox.checked = checkedSteps.has(stepKey);
      text.append(checkbox, document.createTextNode(label));
      const link = create('a');
      link.innerHTML = icon('external');
      link.setAttribute('aria-label', `Open VA source for ${label} (new tab)`);
      applyExternalLink(link, entriesById.get(resourceId).url);
      item.append(text, link);
      steps.append(item);
    }
    updateProgress();
  }

  steps.addEventListener('change', event => {
    const checkbox = event.target;
    if (checkbox.checked) checkedSteps.add(checkbox.value);
    else checkedSteps.delete(checkbox.value);
    if (!storage.write('steps', checkedSteps)) saveNote.textContent = 'Browser storage is unavailable. Checkmarks last for this visit.';
    updateProgress();
  });
  select.addEventListener('change', renderPath);
  renderPath();
}

function setupStates() {
  const select = byId('state');
  addOptions(select, states.map(state => [state.code, state.name]));
  select.addEventListener('change', () => {
    const state = states.find(location => location.code === select.value);
    byId('state-link').href = state ? `${stateIndex}/${state.path}` : stateIndex;
    byId('state-label').textContent = state ? `Open benefits for ${state.name}` : 'Open the full state & territory index';
  });
}

function setupNearby() {
  const zip = byId('nearby-zip');
  const status = byId('nearby-status');
  const list = byId('locator-list');
  const links = new Map();
  for (const locator of locators) {
    const row = create('li');
    const text = create('div');
    text.append(create('h3', '', locator.name), create('p', '', locator.summary));
    const link = create('a', 'source-link', locator.source);
    link.setAttribute('aria-label', `${locator.source} finder for ${locator.name} (new tab)`);
    link.insertAdjacentHTML('beforeend', icon('external'));
    applyExternalLink(link, locator.href);
    links.set(locator, link);
    row.append(text, link);
    list.append(row);
  }

  byId('nearby-form').addEventListener('submit', event => {
    event.preventDefault();
    const value = zip.value.trim();
    for (const [locator, link] of links) link.href = locatorUrl(locator, value);
    status.textContent = value ? `VA search links are set to ZIP ${value}.` : 'VA search links open without a ZIP code.';
  });
}

function setupEvidence() {
  const target = byId('evidence-topics');
  for (const topic of evidenceTopics) {
    const item = create('details', 'evidence-topic');
    const summary = create('summary');
    const preview = create('span');
    preview.append(create('strong', '', topic.title), create('span', 'evidence-takeaway', topic.takeaway));
    summary.append(preview);
    summary.insertAdjacentHTML('beforeend', icon('down'));
    const body = create('div', 'evidence-body');
    body.append(...topic.details.map(detail => create('p', '', detail)));
    const sources = create('ul', 'evidence-sources');
    for (const [label, href] of topic.links) {
      const link = create('a', 'source-link', label);
      applyExternalLink(link, href);
      link.insertAdjacentHTML('beforeend', icon('external'));
      const row = create('li');
      row.append(link);
      sources.append(row);
    }
    body.append(sources);
    item.append(summary, body);
    target.append(item);
  }
}

function setupOffline() {
  if (!('serviceWorker' in navigator)) return;
  const banner = byId('app-update');
  const reload = byId('reload-update');
  const later = byId('dismiss-update');
  let pending;
  let activating = false;

  function showUpdate(worker) {
    if (!worker || !navigator.serviceWorker.controller) return;
    pending = worker;
    banner.hidden = false;
    byId('action-status').textContent = 'A Duty Lantern update is ready.';
  }

  reload.addEventListener('click', () => {
    if (!pending || pending.state !== 'installed') return;
    activating = true;
    reload.disabled = true;
    pending.postMessage('activate-update');
  });
  later.addEventListener('click', () => {
    banner.hidden = true;
    byId('main').focus({ preventScroll: true });
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (activating) location.reload();
    else if (pending) banner.hidden = true;
  });

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(registration => {
    showUpdate(registration.waiting);
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed') showUpdate(worker);
      });
    });

    let lastCheck = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || Date.now() - lastCheck < 15 * 60_000) return;
      lastCheck = Date.now();
      registration.update().catch(() => {});
    });
  }).catch(error => console.warn('Duty Lantern offline setup failed.', error));
}

function setupInstall() {
  const button = byId('install');
  const dialog = byId('install-dialog');
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) button.hidden = true;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installOffer = event;
  });
  window.addEventListener('appinstalled', () => { button.hidden = true; });
  button.addEventListener('click', async () => {
    if (!installOffer) {
      dialog.showModal();
      return;
    }
    const offer = installOffer;
    installOffer = undefined;
    try {
      await offer.prompt();
    } catch {
      dialog.showModal();
    }
  });
}

for (const target of document.querySelectorAll('[data-icon]')) target.innerHTML = icon(target.dataset.icon);
const dateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
for (const date of document.querySelectorAll('[data-reviewed]')) {
  date.dateTime = reviewed;
  date.textContent = dateFormat.format(new Date(reviewed));
}
paintTerrain(byId('terrain'));
setupDirectory();
setupClaims();
setupEvidence();
setupStates();
setupNearby();
setupInstall();
setupOffline();
