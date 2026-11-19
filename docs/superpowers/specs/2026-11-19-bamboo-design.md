# Bamboo — design note (draft, pending owner approval)

Date: 2026-11-19

## Intent

A focus tool built on one constraint: **N tabs allowed** (default N = 5, configurable).

The owner's words: they could always just have 5 tabs open, or use more windows,
instead of micro-managing and delegating tasks inline. The constraint is the
whole product. Do not build a task manager.

## Goals

- Enforce a hard cap on open tabs in the browser
- Bamboo / "plant a tree focus" aesthetic as the visual reward for holding the cap
- Prototype first; browser shell before iOS shell

## Anti-goals

- No task management, no inline delegation, no todo system
- No micro-management of what each tab is for
- No elaborate gamification that competes with the single constraint

## Constraints

- Greenfield: workspace was empty on 2026-11-19
- Browser first (Chrome extension), iOS shells later
- **One-click magic** (owner instruction 2026-11-19): everything built around it —
  no onboarding wizard, no signup, no settings screen, no configuration decision
  required before the cap is live. Default N = 5 works on install.

## Approaches — picked 2026-11-20

1. **Hard block** — picked. N+1th tab is redirected to a bamboo hold page; stalks grow while the cap is held. Matches "N tabs allowed" literally, smallest state machine
2. **Focus lock** — rejected for v1. Needs session state and a timer; competes with the single constraint
3. **Background suppression** — rejected for v1. Cap is fuzzy to the user, undermines the rule

## What's decided

- N tabs allowed, default 5, configurable 3–7 by clicking the popup counter (owner instruction 2026-11-19)
- Constraint over task management (owner instruction 2026-11-19)
- Platform order: browser, then iOS (owner statement 2026-11-19)
- One-click magic: install, grant permission, done — no setup screen (owner instruction 2026-11-19)
- Cap is global across all windows — extra windows do not dodge it
- Hold page auto-surfaces the cap; Chrome cannot open the popup from a service worker without a user gesture, so the redirected tab is the visible surface
- Prototype is a throwaway spike: vanilla JS, no build step, no dependencies, load unpacked
