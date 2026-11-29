import { resources } from '../docs/catalog.js';
import { evidenceTopics } from '../docs/evidence.js';
import { locators } from '../docs/nearby.js';
import { states } from '../docs/states.js';

const stateIndex = 'https://myarmybenefits.us.army.mil/Benefit-Library/State/Territory-Benefits';
const urls = [...new Set([
  ...resources.map(entry => entry.url),
  ...evidenceTopics.flatMap(topic => topic.links.map(([, url]) => url.split('#')[0])),
  ...locators.map(locator => locator.href),
  stateIndex,
  ...states.map(state => `${stateIndex}/${state.path}`),
])];
let cursor = 0;
const findings = [];

async function checkNext() {
  while (cursor < urls.length) {
    const url = urls[cursor++];
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 DutyLanternLinkCheck/1.0' } });
      await response.body?.cancel();
      if (!response.ok) findings.push({ status: response.status, url });
      else if (response.redirected) findings.push({ status: 'redirect', url, final: response.url });
    } catch (error) {
      findings.push({ status: error.cause?.code ?? error.name, url });
    }
  }
}

await Promise.all(Array.from({ length: 6 }, checkNext));
for (const finding of findings) console.log(finding.status, finding.url, finding.final ? `→ ${finding.final}` : '');
const failed = findings.filter(finding => finding.status !== 'redirect').length;
console.log(`${urls.length} links requested. ${failed} require manual review, including possible automated-request blocks.`);
if (failed) process.exitCode = 1;
