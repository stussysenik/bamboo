# Journal

## 2026-11-19

- Bamboo prototype opened — greenfield, empty workspace
- Core rule captured: N tabs allowed, default 5, configurable
- Anti-goal set: no task management or inline delegation; the constraint is the product
- Draft design note written at `docs/superpowers/specs/2026-11-19-bamboo-design.md`
- Platform order chosen: browser first, iOS shells later
- Open: exact behavior at the tab cap, pending owner pick

## 2026-11-20

- Owner said build the first prototype, use git often — gate passed, prototype is a spike
- Hard block picked over focus lock and background suppression (smallest state machine)
- Scaffold committed: MV3 manifest, icons, README, design doc finalized
- Owner's `IDEA.md` read and left untouched — manual file, hands-off
- Cap enforcement added: global across windows, hold-page redirect, serialized burst handling
- Hold tabs excluded from the count so blocking cannot feed itself
- Grove popup built: one stalk per tab, height from tab age, ghost slots for spare capacity
- Cap counter click cycles 3–7; dev fixture renders popup outside extension context
- Popup visually verified in headless Chrome at `/tmp/bamboo-popup-settled.png`
- Hold page built: five-stalk SVG grove, `cap / cap`, single close button
- Hold page visually verified in headless Chrome at `/tmp/bamboo-hold.png`
