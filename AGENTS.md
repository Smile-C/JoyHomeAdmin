# AGENTS.md

## What this is

Vue 3 admin frontend ("JoyHomeAdminSystem"): **JavaScript, not TypeScript**;
Vite 8 + Vue 3.5 + Pinia 4 + Vue Router 5 + Element Plus 2.14.
Backend is JoyHomeServer (Spring Boot) at `http://127.0.0.1:8080`; its API contract is
`/Users/smile_c/Change/Joyhome/JoyhomeServer/JoyHomeServer/api.md` (read it before touching `src/api/`).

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
- `src/App.vue` — app shell: `ElConfigProvider` with zh-CN locale wrapping `<RouterView>`.
- `src/router/index.js` — `createWebHistory(import.meta.env.BASE_URL)`; home is statically
  imported, all other routes are lazy (`() => import(...)`) — keep that pattern for new routes.
- `src/stores/` — Pinia setup-style stores (`defineStore('name', () => { ... })`).
- `src/views/` — route components (e.g. `views/auth/RegisterView.vue`); `src/components/` — shared components.
- `src/api/` — API modules (`auth.js`) calling the real backend through `src/utils/request.js`.
- `src/utils/request.js` — fetch wrapper; base `/api`, unwraps the `{code,message,data}` envelope.
- `src/assets/base.css` — design tokens; `main.css` imports it and holds global rules.

## Backend integration

- The backend has **no CORS config**, so the browser cannot call `:8080` directly from the Vite origin.
  `vite.config.js` proxies `/api` → `http://127.0.0.1:8080` (dev only); production needs the same
  `/api` forwarding at the deployment layer (Nginx etc.). Frontend code must use relative `/api/...`
  URLs, not absolute `http://127.0.0.1:8080`.
- Backend returns **HTTP 200 even for business errors**; success is `code === 200` in the body.
  `request()` throws an `Error(message)` for any other code, so callers just `catch` and show
  `error.message` (e.g. `手机号已注册`). Never branch on HTTP status alone.
- Register contract (`POST /api/auth/register`): `name`(1–50), `gender`(**1=男, 2=女**), `phone`,
  `password`(6–32), optional `birthTime`(`yyyy-MM-ddTHH:mm:ss`), `relation`(≤20), `remark`(≤255).
  There is **no username and no SMS code** — login identity is the phone number. Success returns `data: null`.
- `POST /api/auth/login`, JWT, profile edit are **not implemented** by the backend yet; don't build
  flows that depend on them without checking `api.md`.

## Element Plus

- Installed via on-demand auto-import: `unplugin-auto-import` + `unplugin-vue-components` with
  `ElementPlusResolver` in `vite.config.js` (`dts: false`, JS project). Components are used in
  templates without imports; `ElMessage`/`ElMessageBox` etc. are auto-imported in `<script setup>` —
  don't add manual `import { ElMessage } from 'element-plus'` lines.
- To add an EP-style API (e.g. a new resolver or global config), edit the plugins block in `vite.config.js`.
- Dark mode: auth pages hardcode light card colors; global dark tokens live in `base.css`.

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

- `index.html` `lang="zh-CN"` / title are set; update `<title>` if branding changes.
- No `.env` files exist; `import.meta.env.BASE_URL` drives the router base, so deploying under a
  sub-path requires Vite `base` config, not router changes. API base is hardcoded to `/api` in
  `src/utils/request.js` — make it env-driven if the backend moves.
- VS Code + Vue (Official) extension is the recommended editor setup (`.vscode/extensions.json`).
