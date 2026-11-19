const DEFAULT_CAP = 5;
const MIN_CAP = 3;
const MAX_CAP = 7;
const HOLD_PAGE = chrome.runtime.getURL('hold.html');
const EXT_ORIGIN = chrome.runtime.getURL('');

let lastCreatedId = null;
let busy = false;
let pending = false;

chrome.runtime.onInstalled.addListener(async () => {
  const { cap } = await chrome.storage.local.get('cap');
  if (typeof cap !== 'number') await chrome.storage.local.set({ cap: DEFAULT_CAP });
});

// Session writes are ours; only a cap change needs a fresh enforcement pass
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.cap) enforceCap();
});

chrome.tabs.onCreated.addListener((tab) => {
  lastCreatedId = tab.id;
  enforceCap();
});

chrome.tabs.onRemoved.addListener(() => enforceCap());
chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (change.url) enforceCap();
});

async function enforceCap() {
  if (busy) {
    pending = true;
    return;
  }
  busy = true;
  try {
    do {
      pending = false;
      await enforceOnce();
    } while (pending);
  } catch (err) {
    console.error('Bamboo cap enforcement failed', err);
  } finally {
    busy = false;
  }
}

async function enforceOnce() {
  const [{ cap: rawCap }, tabs, bag] = await Promise.all([
    chrome.storage.local.get('cap'),
    chrome.tabs.query({}),
    chrome.storage.session.get('opened'),
  ]);

  const cap = clamp(rawCap);
  const opened = bag.opened || {};
  const ids = new Set(tabs.map((tab) => tab.id));

  for (const id of Object.keys(opened)) {
    if (!ids.has(Number(id))) delete opened[id];
  }
  for (const tab of tabs) {
    if (opened[tab.id] == null) opened[tab.id] = Date.now();
  }
  await chrome.storage.session.set({ opened });

  const counted = tabs.filter((tab) => !tab.url?.startsWith(EXT_ORIGIN));
  if (counted.length <= cap) return;

  const target =
    counted.find((tab) => tab.id === lastCreatedId) ||
    counted.slice().sort((a, b) => (opened[b.id] || 0) - (opened[a.id] || 0))[0];

  if (target) {
    lastCreatedId = null;
    await chrome.tabs.update(target.id, { url: HOLD_PAGE });
  }
}

function clamp(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_CAP;
  return Math.min(MAX_CAP, Math.max(MIN_CAP, Math.round(n)));
}
