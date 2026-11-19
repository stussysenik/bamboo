const IS_DEV = typeof chrome === 'undefined' || !chrome.tabs;
let devCap = 5;

async function getState() {
  if (IS_DEV) {
    const now = Date.now();
    return {
      cap: devCap,
      tabs: [
        { opened: now - 42000 },
        { opened: now - 180000 },
        { opened: now - 9000 },
      ],
    };
  }

  const [{ cap }, tabs, bag] = await Promise.all([
    chrome.storage.local.get('cap'),
    chrome.tabs.query({}),
    chrome.storage.session.get('opened'),
  ]);

  const origin = chrome.runtime.getURL('');
  const opened = bag.opened || {};
  const counted = tabs
    .filter((tab) => !tab.url?.startsWith(origin))
    .map((tab) => ({ opened: opened[tab.id] || Date.now() }));

  return { cap: cap ?? 5, tabs: counted };
}

async function setCap(cap) {
  if (IS_DEV) {
    devCap = cap;
    return;
  }
  await chrome.storage.local.set({ cap });
}

function growth(opened) {
  const age = Math.max(0, Date.now() - opened);
  return 0.45 + Math.min(age / 60000, 1) * 0.55;
}

function stalk(tab, index) {
  const el = document.createElement('div');
  el.className = 'stalk';
  el.style.height = `${Math.round(growth(tab.opened) * 100)}%`;
  el.style.setProperty('--delay', `${index * 90}ms`);
  el.innerHTML =
    '<span class="node"></span><span class="node"></span><span class="node"></span>' +
    '<span class="leaf leaf--l"></span><span class="leaf leaf--r"></span>';
  return el;
}

async function render() {
  const { cap, tabs } = await getState();
  const counter = document.getElementById('counter');
  const grove = document.getElementById('grove');

  counter.textContent = `${tabs.length} / ${cap}`;
  grove.replaceChildren();

  for (let i = 0; i < cap; i += 1) {
    const slot = document.createElement('div');
    slot.className = `slot ${tabs[i] ? 'slot--filled' : 'slot--empty'}`;
    if (tabs[i]) {
      slot.appendChild(stalk(tabs[i], i));
    } else {
      const ghost = document.createElement('span');
      ghost.className = 'ghost';
      slot.appendChild(ghost);
    }
    grove.appendChild(slot);
  }
}

document.getElementById('counter').addEventListener('click', async () => {
  const { cap } = await getState();
  await setCap(cap >= 7 ? 3 : cap + 1);
  await render();
});

render();
