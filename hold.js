const NS = 'http://www.w3.org/2000/svg';
const IS_DEV = typeof chrome === 'undefined' || !chrome.tabs;
const GROUND = 170;
const SPAN = 140;

// Segmented style from docs/mocks/2026-12-05-bamboo-physics/mock.html:
// fixed x/height fractions, culm width, static lean in radians, back = depth layer
const SPEC = [
  { x: 0.1, h: 0.6, w: 7, lean: -0.05, back: true },
  { x: 0.2, h: 0.86, w: 10, lean: 0.06, back: false },
  { x: 0.32, h: 0.7, w: 8, lean: -0.03, back: true },
  { x: 0.42, h: 0.95, w: 11, lean: 0.02, back: false },
  { x: 0.55, h: 0.78, w: 9, lean: -0.07, back: false },
  { x: 0.66, h: 0.9, w: 10, lean: 0.05, back: false },
  { x: 0.78, h: 0.64, w: 7, lean: -0.04, back: true },
  { x: 0.88, h: 0.82, w: 9, lean: 0.08, back: false },
];

function rnd(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function svg(name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

const n1 = (v) => v.toFixed(1);

// Gentle static arch: lean grows toward the tip, 26 fixed segments like the mock
function spine(stalk) {
  const pts = [];
  const segs = 26;
  const segLen = stalk.height / segs;
  let x = stalk.x;
  let y = GROUND;
  for (let i = 0; i <= segs; i++) {
    pts.push({ x, y, t: i / segs });
    if (i < segs) {
      const bend = stalk.lean * Math.pow((i + 0.5) / segs, 1.45) * 3;
      const dir = -Math.PI / 2 + bend;
      x += Math.cos(dir) * segLen;
      y += Math.sin(dir) * segLen;
    }
  }
  return pts;
}

function normalAt(pts, i) {
  const q = pts[Math.min(i + 1, pts.length - 1)];
  const o = pts[Math.max(i - 1, 0)];
  const dx = q.x - o.x;
  const dy = q.y - o.y;
  const l = Math.hypot(dx, dy) || 1;
  return { nx: -dy / l, ny: dx / l };
}

function leavesFor(index, height) {
  const r = rnd(1000 + index * 77);
  const count = 3 + Math.floor(r() * 4);
  const leaves = [];
  for (let k = 0; k < count; k++) {
    leaves.push({
      t: 0.42 + r() * 0.56,
      side: r() > 0.5 ? 1 : -1,
      len: (16 + r() * 22) * (height / 200),
      wid: 4 + r() * 3,
      base: r() * 0.5 - 0.25,
    });
  }
  return leaves;
}

// Tapered culm band: left edge up the spine, right edge back down
function stemPath(pts, widthAt) {
  const left = [];
  const right = [];
  pts.forEach((p, i) => {
    const { nx, ny } = normalAt(pts, i);
    const w = widthAt(p.t) / 2;
    left.push(`${n1(p.x + nx * w)} ${n1(p.y + ny * w)}`);
    right.push(`${n1(p.x - nx * w)} ${n1(p.y - ny * w)}`);
  });
  return `M ${left.join(' L ')} L ${right.reverse().join(' L ')} Z`;
}

function leafShapes(p, leaf, lean) {
  const bend = lean * Math.pow(leaf.t, 1.45) * 3;
  const ang = -Math.PI / 2 + bend + leaf.side * (0.9 + leaf.base);
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  const pt = (x, y) => `${n1(p.x + x * cos - y * sin)} ${n1(p.y + x * sin + y * cos)}`;
  const { len, wid } = leaf;
  return {
    fill: `M ${pt(0, 0)} Q ${pt(len * 0.35, -wid)} ${pt(len, -wid * 0.15)} Q ${pt(len * 0.4, wid * 0.9)} ${pt(0, 0)} Z`,
    midrib: `M ${pt(0, 0)} Q ${pt(len * 0.5, wid * 0.1)} ${pt(len, -wid * 0.15)}`,
  };
}

function buildGrove() {
  const grove = document.getElementById('grove');

  grove.appendChild(
    svg('line', {
      x1: 8,
      y1: GROUND,
      x2: 232,
      y2: GROUND,
      stroke: '#c9d0bd',
      'stroke-width': 1,
    })
  );

  const stalks = SPEC.map((s, i) => ({
    x: s.x * 240,
    height: s.h * SPAN,
    w: s.w,
    lean: s.lean,
    back: s.back,
    leaves: leavesFor(i, s.h * SPAN),
  })).sort((a, b) => (a.back === b.back ? 0 : a.back ? -1 : 1));

  for (const stalk of stalks) {
    const pts = spine(stalk);
    const widthAt = (t) => stalk.w * (stalk.back ? 0.8 : 1) * (1 - t * 0.45) + 1.5;
    const group = svg('g', { opacity: stalk.back ? 0.45 : 1 });

    group.appendChild(svg('path', { d: stemPath(pts, widthAt), fill: 'url(#stem)' }));

    // Node rings every 5 of 26 segments, like the mock's drawNodes
    for (let i = 5; i < pts.length - 1; i += 5) {
      const p = pts[i];
      const { nx, ny } = normalAt(pts, i);
      const w = widthAt(p.t) / 2 + 1;
      group.appendChild(
        svg('line', {
          x1: n1(p.x + nx * w),
          y1: n1(p.y + ny * w),
          x2: n1(p.x - nx * w),
          y2: n1(p.y - ny * w),
          stroke: '#2f4a2d',
          'stroke-width': 1.4,
          'stroke-linecap': 'round',
        })
      );
    }

    for (const leaf of stalk.leaves) {
      const p = pts[Math.round(leaf.t * (pts.length - 1))];
      const { fill, midrib } = leafShapes(p, leaf, stalk.lean);
      group.appendChild(
        svg('path', { d: fill, fill: leaf.side > 0 ? '#8aa862' : '#92b56a' })
      );
      group.appendChild(
        svg('path', {
          d: midrib,
          fill: 'none',
          stroke: 'rgba(29, 42, 32, 0.35)',
          'stroke-width': 0.7,
        })
      );
    }

    grove.appendChild(group);
  }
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