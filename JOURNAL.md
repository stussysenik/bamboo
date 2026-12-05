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
- End-to-end failure traced to harness, not extension — Chrome 137+ removed `--load-extension` from branded builds, so Chrome 157 here ignored the flag and never loaded the extension
- Earlier stale-hash theory superseded — fresh copy cleared the content-verify error but the extensions list stayed empty, proving the flag was the cause
- One-flag fix `--enable-unsafe-extension-debugging` with `--load-extension` also failed — official Chrome ignores both for unpacked loading
- Working harness: `--remote-debugging-pipe` + CDP `Extensions.loadUnpacked` with `--enable-unsafe-extension-debugging`, installed into a throwaway profile in one session; script at `/private/var/folders/7c/76yhd2613nn5c9y_h7ksv5vm0000gn/T/opencode/e2e-cap.mjs`
- Unpacked install does not survive relaunch in this harness — the extension entry vanished from Secure Preferences, so install and test must share one session
- First test showed 2 hold tabs — Chrome's launch tab counts toward the cap, so 6 created tabs made cap+2; test expectation was wrong, not `background.js`
- End-to-end verdict 1 PASS — extension installed, Bamboo service worker live, default cap 5 in storage, 1 of 6 tabs redirected to `hold.html`, 5 left open
- Hold page capture from the running extension at `/tmp/bamboo-e2e-hold.png` — grove, `5 / 5`, `CAP REACHED`, close button all render
- Owner reported real tab loss on install — root cause is `tabs.update(url)` on pre-existing tabs, fired by install and tab events
- Non-destructive design drafted at `docs/superpowers/specs/2026-11-20-bamboo-nondestructive-design.md` — enforcement only on tab creation, intended URL saved before hold, hold page offers `Open anyway` and `Close tab`
- Export/import added to the design: session JSON owned by the user, auto-snapshot before a hold, no new manifest permission
- Chrome docs checked: `chrome.windows` needs no extra permission, `tabs` already covers URL and title
- Access path closed: popup toolbar icon is the single entry point; footer holds `Export`, `Import`, `Restore last snapshot`, and a status line — the auto-snapshot had no user-facing restore until now

## 2026-12-06

- Owner picked Segmented from the four-style study and authorized commit + push this turn
- `hold.js` ported the mock geometry: 8-stalk `SPEC`, static spine arch, tapered culm bands, node rings every 5 of 26 segments, seeded leaves with midribs
- Production SVG structure and the `#stem` gradient kept; `hold.html` and `hold.css` untouched
- Popup grove left as-is this pass — its CSS stalks already carry node rings; matching the mock there is a later fork
- Before/after captures at `/private/var/folders/3k/srd3hkwx14v758g291s_7_n40000gn/T/opencode/hold-before.png` and `hold-after.png`
- Style study committed under `docs/mocks/2026-12-05-bamboo-physics/` as the record of the port source
