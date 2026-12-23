# AGENTS.md

## What this is

Vue 3 admin frontend (intended "JoyHomeAdminSystem"), currently an unmodified `create-vue`
scaffold: **JavaScript, not TypeScript**; Vite 8 + Vue 3.5 + Pinia 4 + Vue Router 5.
Not a git repository.

## Commands

```sh
npm install
npm run dev       # Vite dev server with HMR
npm run build     # production build to dist/
npm run preview   # serve the production build
```

There is **no** lint, typecheck, test, or format script configured (no ESLint/Prettier/Vitest/Cypress
configs exist). Do not claim or invoke them; if you add tooling, add the npm script too.
Requires Node `^22.18.0 || >=24.12.0` (see `package.json` engines).

## Layout

- `src/main.js` — entry: imports `assets/main.css`, installs Pinia, then Router, mounts `#app`.
- `src/App.vue` — app shell (header/nav demo) + `<RouterView>`.
- `src/router/index.js` — `createWebHistory(import.meta.env.BASE_URL)`; home is statically
  imported, all other routes are lazy (`() => import(...)`) — keep that pattern for new routes.
- `src/stores/` — Pinia setup-style stores (`defineStore('name', () => { ... })`).
- `src/views/` — route components; `src/components/` — shared components.
- `src/assets/base.css` — design tokens; `main.css` imports it and holds global rules.

`HelloWorld.vue`, `TheWelcome.vue`, `WelcomeItem.vue`, `components/icons/*`, and the `/about`
route are scaffold demo artifacts — safe to remove/replace when building real features.

## Conventions

- Single-file components use `<script setup>` + `<style scoped>`; props via `defineProps` object syntax.
- `@` alias → `src/` is defined in **two** places: `vite.config.js` (`resolve.alias`) and
  `jsconfig.json` (`compilerOptions.paths`). Update both if it changes.
- Code style (match existing files): no semicolons, single quotes, 2-space indent, no trailing commas
  in short literals.
- Styling: use the semantic CSS variables (`--color-background`, `--color-text`, `--color-border`,
  `--section-gap`) from `base.css` rather than hardcoded colors; dark mode is handled by
  `@media (prefers-color-scheme: dark)`.
- State belongs in Pinia stores under `src/stores/`, not in route components.

## Gotchas

- `index.html` `<title>` is still the placeholder `Vite App`, and `lang=""` on `<html>` — set these
  when giving the app real branding.
- No `.env` files exist yet; `import.meta.env.BASE_URL` drives the router base, so deploying under a
  sub-path requires Vite `base` config, not router changes.
- VS Code + Vue (Official) extension is the recommended editor setup (`.vscode/extensions.json`).
