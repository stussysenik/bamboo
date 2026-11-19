const NS = 'http://www.w3.org/2000/svg';
const IS_DEV = typeof chrome === 'undefined' || !chrome.tabs;
const HEIGHTS = [92, 128, 108, 142, 80];
const X_POSITIONS = [28, 70, 112, 154, 196];

function svg(name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function buildGrove() {
  const grove = document.getElementById('grove');
  const ground = 170;

  grove.appendChild(
    svg('line', {
      x1: 8,
      y1: ground,
      x2: 232,
      y2: ground,
      stroke: '#c9d0bd',
      'stroke-width': 1,
    })
  );

  X_POSITIONS.forEach((x, i) => {
    const height = HEIGHTS[i];
    const top = ground - height;
    const stalk = svg('g', {});

    stalk.appendChild(
      svg('rect', { x, y: top, width: 10, height, rx: 2, fill: 'url(#stem)' })
    );

    [0.27, 0.54, 0.81].forEach((fraction) => {
      const y = top + height * fraction;
      stalk.appendChild(
        svg('line', {
          x1: x - 1,
          y1: y,
          x2: x + 11,
          y2: y,
          stroke: '#3f5f3c',
          'stroke-width': 2,
          'stroke-linecap': 'round',
          opacity: 0.8,
        })
      );
    });

    stalk.appendChild(
      svg('path', {
        d: `M ${x + 5} ${top + 6} Q ${x - 12} ${top - 2} ${x - 16} ${top - 14} Q ${x - 2} ${top - 10} ${x + 5} ${top + 6} Z`,
        fill: '#92b56a',
      })
    );
    stalk.appendChild(
      svg('path', {
        d: `M ${x + 5} ${top + 10} Q ${x + 22} ${top + 2} ${x + 26} ${top - 10} Q ${x + 12} ${top - 6} ${x + 5} ${top + 10} Z`,
        fill: '#8aa862',
      })
    );

    grove.appendChild(stalk);
  });
}

async function showCap() {
  let cap = 5;
  if (!IS_DEV) {
    const bag = await chrome.storage.local.get('cap');
    cap = bag.cap ?? 5;
  }
  document.getElementById('count').textContent = `${cap} / ${cap}`;
}

document.getElementById('close').addEventListener('click', async () => {
  if (IS_DEV) {
    window.close();
    return;
  }
  const tab = await chrome.tabs.getCurrent();
  if (tab?.id != null) await chrome.tabs.remove(tab.id);
});

buildGrove();
showCap();
