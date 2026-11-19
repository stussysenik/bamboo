# Bamboo

N tabs allowed. Hold the cap, grow the grove.

Prototype v0.1 — a Chrome extension, browser shell first. iOS shells come later.

## Install — one click

1. `chrome://extensions` → enable Developer mode
2. `Load unpacked` → select this folder

No signup, no onboarding, no settings. The cap is live at 5 on install.

## Use

- Click the bamboo icon: one stalk per open tab, `3 / 5` at the top
- Click `3 / 5` to cycle the cap between 3 and 7
- Open one tab too many: it lands on the bamboo hold page with `5 / 5` and one button
- Close a tab: a new stalk appears, the grove refills
- Keep the cap: stalks grow taller the longer their tabs stay open

The cap counts tabs across every window. More windows do not dodge it.

## Layout

- `manifest.json` — MV3 shell
- `background.js` — tab cap enforcement
- `popup.html` / `popup.css` / `popup.js` — the grove
- `hold.html` / `hold.css` / `hold.js` — the cap surface
- `docs/superpowers/specs/` — design record
- `JOURNAL.md` — decisions
- `IDEA.md` — owner notes, hands-off
