# Bamboo — non-destructive cap design (draft, pending owner approval)

Date: 2026-11-20

Supersedes the hard-block behavior in `2026-11-19-bamboo-design.md` §Approaches.
The cap stays; the overwrite goes.

## Context

Installing Bamboo with more than 5 tabs open walked those tabs down to 5.
Root cause: `background.js:71-77` calls `chrome.tabs.update(target.id, { url: HOLD_PAGE })`
on a tab that already existed, and `background.js:11-29` triggers it on install and on
every tab create, update, and remove. The hold page (`hold.js:78-85`) offers only
`Close tab`, so the original URL was discarded.

Owner's ask: tabs must not be overwritten, and the user must be able to export
session state or data.

## Flow

```mermaid
flowchart TD
    A[Tab created] --> B[Capture pendingUrl or url]
    B --> C{Non-hold tab count above cap?}
    C -->|No| D[Leave tab untouched]
    C -->|Yes| E[Save URL to storage.session]
    E --> F[Navigate new tab to hold.html]
    F --> G{Hold page choice}
    G -->|Open anyway| H[Restore saved URL]
    G -->|Close tab| I[Remove tab]
    D --> J[Popup shows real count]
    H --> J
    I --> J
```

## Invariants

- **I1** — No tab that existed before a cap event is navigated or closed by Bamboo
- **I2** — A blocked tab's intended URL is captured before redirect and stays recoverable for the session
- **I3** — Enforcement runs only in `tabs.onCreated`; cap changes, tab removal, and tab updates never enforce
- **I4** — The user owns their tabs: one-click export to JSON, one-click import back
- **I5** — Hold pages are excluded from the count, so blocking cannot feed itself

## Enforcement

On `chrome.tabs.onCreated`, synchronously capture `tab.pendingUrl || tab.url` before any
`await`. Skip extension pages. Query tabs, count non-hold tabs, and add one if the new
tab is not yet in the query result. If that total is `<= cap`, return. Otherwise store
the intended URL under `storage.session["held:" + tab.id]` and call
`tabs.update(tab.id, { url: HOLD_PAGE })`.

The redirect now acts on a brand-new tab whose URL was saved first. That makes it a
pause with a way back, not an overwrite.

Bookkeeping that is not enforcement — `opened` timestamps for stalk growth and pruning
of dead tab ids — moves to `onCreated` and `onRemoved`.

## State

- `storage.local.cap` — `3..7`, unchanged, set by the popup counter
- `storage.local.snapshot` — last auto-snapshot, written before a hold redirect
- `storage.session.opened` — tab id to timestamp, for stalk growth
- `storage.session["held:" + tabId]` — intended URL of a held tab, deleted on either hold-page choice

## Hold page

Shows the saved hostname as a noun/value line, `cap / cap`, the grove, and two commands:
`Open anyway` navigates back to the saved URL then clears the held key;
`Close tab` removes the tab then clears the held key. Both are reversible at the user's
discretion.

## Export and import

The popup is the single entry point: click the Bamboo toolbar icon, then a footer command. No menu, settings screen, or keyboard shortcut.

- `Export` — downloads the session JSON to the Downloads folder
- `Import` — opens a file picker, then rebuilds windows from the chosen JSON
- `Restore last snapshot` — reopens `storage.local.snapshot` with the same importer, no file picker; this is the access path for the automatic safety net written before a hold redirect
- A one-line status under the grove reports the result of the last command

Export shape:

```json
{
  "format": "bamboo-session",
  "version": 1,
  "exportedAt": "2026-11-20T00:00:00Z",
  "cap": 5,
  "windows": [
    {
      "focused": true,
      "tabs": [
        { "url": "https://example.com", "title": "Example", "pinned": false, "active": true }
      ]
    }
  ]
}
```

- Export: `tabs.query({})`, group by `windowId`, keep http/https/file URLs, drop hold pages, download `bamboo-session-<timestamp>.json` through a Blob URL — no `downloads` permission
- Import: file input, validate `format` and `version` and every URL scheme, then `windows.create({ url: urls, focused })` per saved window — no new manifest permission; Chrome docs confirm `chrome.windows` needs no extra permission and `tabs` already covers URL and title
- Import adds windows; it never closes or navigates current tabs
- Internal `chrome://` pages are not exportable by an extension and are skipped

## File changes

- `background.js` — replace the enforcement web with `onCreated`-only capture and hold; keep cap default and stalk bookkeeping
- `hold.html` / `hold.js` — saved-hostname line, `Open anyway` and `Close tab`
- `popup.html` / `popup.js` — over-cap rendering (`6 / 5` with six stalks), export/import/restore commands, status line
- `manifest.json` — no new permissions
- `README.md` — document non-destructive behavior and export/import
- `2026-11-19-bamboo-design.md` — mark the hard-block choice superseded
- `JOURNAL.md` — dated entry

## Verification

- Failing repro first: Chrome with 8 tabs, load extension, assert all 8 URLs unchanged and zero hold pages
- Cap repro: 5 tabs, open a 6th, assert hold page shows the saved host; click `Open anyway`, assert the original URL is back
- Export repro: export, parse the JSON, assert every open http/https tab is present; import into a clean profile, assert the same URLs
- Popup repro: 6 tabs renders `6 / 5` with six stalks
- Re-run the CDP pipe harness with these assertions, then rebuild `~/Downloads/bamboo-extension/` and the ZIP

## Out of scope

- No session cloud sync, no account, no automatic restore on browser restart
- No change to the cap range, default, or cross-window scope
- No iOS work
