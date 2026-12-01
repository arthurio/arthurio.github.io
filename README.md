# arthurio.github.io

Personal site of Arthur Rio: a matrix digital-rain background with an interactive hacker terminal. Built with Vite 7 + TypeScript 5 and deployed to GitHub Pages (user site, served at the domain root) via GitHub Actions.

Profile content (name, email, links, current projects such as [fastapi-filter](https://github.com/arthurio/fastapi-filter) and Notivize, learning topics) lives in `src/data/profile.ts`. Note: this repo previously held the GitHub profile README; that profile README no longer exists.

## Requirements

Node >= 22 (see `.nvmrc`).

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Dev server | `npm run dev` |
| Build (typecheck + bundle) | `npm run build` |
| Preview build (port 4173) | `npm run preview` |
| Unit tests (Vitest, jsdom) | `npm test` |
| E2E tests (Playwright) | `npm run test:e2e` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Format | `npm run format` |

Lighthouse CI: `npm run build && npx @lhci/cli@0.14.x autorun --config=lighthouserc.json`.

## Deployment

`.github/workflows/pages.yml` lints, typechecks, tests, builds, runs e2e and Lighthouse, then deploys `dist` on pushes to `main`. The default `base: './'` in `vite.config.ts` works at the domain root; do not set `VITE_BASE`.

**Manual step:** in the repository settings, go to Settings -> Pages and set Source to "GitHub Actions".

## Fonts

Self-hosted JetBrains Mono (SIL OFL 1.1); the license is kept at `public/fonts/JETBRAINS-MONO-LICENSE.md`.
