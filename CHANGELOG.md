# Changelog – LifePath

## [v1.0.1 – Blank Screen Hotfix] – Zero-Subfolder Offline PWA
- **Fixed Blank White Screen Bug:** Fixed strict-mode `this` binding inside `app.t()` (previously throwing `TypeError: Cannot read properties of undefined (reading 'lang')` when destructured as `const { t } = app`). All methods in `app.js` now reference `app` directly.
- **Added Visible Startup Loader & Error Boundary:** Added an immediate loading screen in `index.html` and `try/catch` error boundary in `app.js` so issues never fail silently.
- **Improved Older Android Compatibility:** Replaced optional `catch {}` blocks with `catch (err) {}` and replaced `Object.fromEntries` with a universal `formToObj()` helper.
- **Service Worker Cache Refresh:** Bumped Service Worker cache to `lifepath-flat-v1.0.1` to automatically clear any previously cached `v1.0.0` assets on reload.

## [v1.0.0 – Final Flat GitHub Release] – Integrated Zero-Subfolder Offline PWA
- **Zero-Subfolder Architecture:** Consolidated the complete 6-phase, 10-module application into 21 flat root-level files (`index.html`, `styles.css`, `db.js`, `locales-en.js`, `locales-am.js`, `charts.js`, `modules-core.js`, `modules-wellbeing.js`, `app.js`, `manifest.json`, `service-worker.js`, Ethiopic TTF fonts, PNG/SVG icons, `README.md`, `CHANGELOG.md`, `LICENSE`).
- **Zero Build Required:** Runs directly on GitHub Pages (`Deploy from branch: main / root`) and local `file://` without npm, Vite, or `.github/workflows`.
- **Upgraded Offline Service Worker:** Explicitly pre-caches all 18 application assets (HTML, CSS, JS, Ethiopic fonts, icons, manifest) and serves `index.html` on offline navigation so Android PWA cold-starts work reliably in Airplane Mode.
- **Resilient Local Database:** IndexedDB (`LifePathDB`) with automatic `localStorage` fallback, JSON Backup/Validation/Restore, UTF-8 BOM CSV export, and full data erasure.
- **Native Bilingual Print / Save-PDF & HTML Reports:** Generates crisp A4 English, Amharic (አማርኛ), or Bilingual progress reports with embedded Ethiopic font and Life Wheel SVG radar chart.
- **Full Phases 1–6 Feature Parity:** Preserves 100% of all 10 modules, 5 bilingual locale bundles, interactive timers, SVG charts, role-play scenarios, 15 library topics, 5 Motivational Interviewing coaching pathways, and Clinical Safety & Privacy protections.
