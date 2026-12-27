# Scar Monitor: working rules for Claude Code

## Project
React 19 + Vite 7 PWA, HashRouter, base path `/Licenta2027/`, local-first (IndexedDB), no server. Bachelor's thesis project: the supervisor reads every line, so keep the code simple and well commented.

## Git: do not touch it
- Do NOT run `git add`, `git commit`, `git push`, `git checkout -b`, `git merge` or open pull requests. I do all of that myself.
- You may run read-only commands: `git status`, `git diff`, `git log`, `git branch`.
- When you finish a task, tell me which files you changed and suggest a short English commit message, a PR title and a PR description. I will run the commands.

## Stack and limits
- JavaScript only (no TypeScript, no C#). React + Vite stays a web app.
- No new frontend dependencies: no Tailwind, no component libraries, no i18n or chart libraries.
- Tests use the built-in `node:test` runner (`npm test`). No Jest or Vitest.
- Backend, if it comes later: Node.js + Express + SQLite (`better-sqlite3`), Knex migrations, JWT, `node --test` + supertest. Do not start it unless I ask.

## Language
- UI texts are Romanian (default) and English. Put every user-facing text in `src/i18n/ro.js` and `src/i18n/en.js` with the same keys in both, and use `t('key')`. Correct Romanian with diacritics. Say "Iritație", never "Mâncărime".
- Code comments are in Romanian, short and clear (the existing code follows this). Commit messages, PR texts and this file are in English.

## Design
- Pink palette, fonts Fraunces (headings) and Nunito (text), colors only through CSS variables in `src/styles.css`. Light and dark themes both must work.
- The welcome page (`WelcomePage`) must stay visually identical to the original and always light.
- Do not move or remove existing UI elements unless I ask for it.

## Measurements and science
- Measurements are relative, in pixels; on photos calibrated with a reference coin they are also shown in millimetres (`src/services/calibration.js`).
- Thresholds in `src/services/thresholds.js` are provisional until the real repeatability experiment is done. Never present them as validated.
- Do not state unverified facts in code, comments or texts (coin diameters, thresholds, literature). Cite the source or mark the value as provisional.
- No medical diagnosis claims. The app does not replace medical follow-up.

## Before saying a task is done
1. `npm test` passes.
2. `npm run build` passes.
3. Every new calculation has unit tests next to it (`*.test.js`).
4. New texts exist in both `ro.js` and `en.js` (a test checks this).
5. Check the screens you touched in light and dark theme, narrow (360 px) and wide.

## Privacy
Photos and health data never go in the repository, in test fixtures or in logs. Use generated images or numbers only.