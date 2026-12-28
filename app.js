/**
 * LifePath Application Bootstrap, Router, i18n, Theme, Modals & Service Worker Registration
 * Zero-Build, Zero-Subfolder Offline Bilingual PWA (v1.0.1) | © 2026 Dr. Yohanis Ewunetu
 */
(function (global) {
  'use strict';

  const NAV_ITEMS = ['home', 'discover', 'goals', 'habits', 'skills', 'journal', 'progress', 'settings'];

  function resolvePath(bundle, path) {
    if (!bundle) return undefined;
    const direct = path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), bundle);
    if (direct !== undefined) return direct;
    return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), bundle.common);
  }

  function showFatalError(err) {
    const root = document.getElementById('app-root');
    if (!root) return;
    const msg = err && (err.message || String(err)) ? String(err.message || err) : 'Unexpected startup error';
    root.innerHTML =
      '<div style="max-width:520px;margin:2rem auto;padding:1.25rem;background:#fff;border:1px solid #dc2626;border-radius:14px;font-family:sans-serif;color:#142228;">' +
      '<h2 style="margin:0 0 0.5rem;color:#dc2626;">LifePath Startup Issue</h2>' +
      '<p style="margin:0 0 0.75rem;color:#485e68;">Please refresh the page (Ctrl+F5 or pull down to refresh). Details:</p>' +
      '<pre style="background:#f5f7f9;padding:0.75rem;border-radius:8px;overflow:auto;font-size:0.82rem;white-space:pre-wrap;">' +
      msg.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') +
      '</pre>' +
      '<button type="button" onclick="location.reload()" style="margin-top:0.75rem;padding:0.6rem 1rem;border:none;border-radius:8px;background:#0d9488;color:#fff;font-weight:600;cursor:pointer;">Reload App</button>' +
      '</div>';
  }

  const app = {
    lang: 'en',
    theme: 'light',
    activeTab: 'home',
    showOnboarding: false,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    toastTimer: null,
    data: {
      settings: {},
      profiles: {},
      lifeWheel: [],
      goals: [],
      habits: [],
      journals: [],
      skillRecords: [],
      reviews: []
    },

    t(key, vars) {
      const locales = global.LIFEPATH_LOCALES || {};
      let val = resolvePath(locales[app.lang], key);
      if (val === undefined) val = resolvePath(locales.en, key);
      if (typeof val !== 'string') return val !== undefined ? val : key;
      if (!vars) return val;
      return val.replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
    },

    async setLanguage(newLang) {
      const safe = newLang === 'am' ? 'am' : 'en';
      app.lang = safe;
      document.documentElement.lang = safe;
      if (global.LifePathWellbeing && global.LifePathWellbeing.progressState) {
        global.LifePathWellbeing.progressState.reportLang = safe;
      }
      try { localStorage.setItem('lifepath_lang', safe); } catch (err) {}
      try { await global.LifePathDB.saveAppSettings({ language: safe }); } catch (err) {}
      app.render();
    },

    async setTheme(nextTheme) {
      const valid = nextTheme === 'dark' ? 'dark' : 'light';
      app.theme = valid;
      document.documentElement.setAttribute('data-theme', valid);
      try { localStorage.setItem('lifepath_theme', valid); } catch (err) {}
      try { await global.LifePathDB.saveAppSettings({ theme: valid }); } catch (err) {}
      app.render();
    },

    navigate(tab, subTab) {
      if (!NAV_ITEMS.includes(tab)) return;
      if (global.LifePathWellbeing) {
        global.LifePathWellbeing.clearSkillTimers();
        if (tab === 'journal' && subTab) {
          global.LifePathWellbeing.journalState.subTab = subTab;
        }
      }
      app.activeTab = tab;
      app.render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    showToast(msg) {
      const root = document.getElementById('toast-root');
      if (!root) return;
      if (app.toastTimer) clearTimeout(app.toastTimer);
      root.innerHTML = `<div class="toast" role="status">${global.LifePathCharts.escapeHtml(msg)}</div>`;
      app.toastTimer = setTimeout(() => { root.innerHTML = ''; }, 3200);
    },

    triggerDownload(content, filename, mimeType) {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    },

    openModal(innerHtml, onBind) {
      const root = document.getElementById('modal-root');
      if (!root) return;
      root.innerHTML = `<div class="modal-backdrop" id="lp-modal-bg" role="dialog" aria-modal="true"><div class="modal-card">${innerHtml}</div></div>`;
      const bg = document.getElementById('lp-modal-bg');
      if (bg) {
        bg.addEventListener('click', (e) => { if (e.target === bg) app.closeModal(); });
        if (typeof onBind === 'function') onBind(bg);
      }
    },

    closeModal() {
      const root = document.getElementById('modal-root');
      if (root) root.innerHTML = '';
    },

    openSafetyModal() {
      const esc = global.LifePathCharts.escapeHtml;
      const ICONS = global.LifePathCharts.ICONS;
      app.openModal(`
        <div class="flex-between" style="margin-bottom:0.75rem;">
          <h2 class="flex-row" style="margin:0;">${ICONS.shield} ${esc(app.t('safety.title'))}</h2>
          <button type="button" class="btn btn-secondary btn-sm" id="saf-close-1">${esc(app.t('actions.close'))}</button>
        </div>
        <div class="banner-info"><p style="margin:0;color:var(--text-primary);">${esc(app.t('safety.educationalNotice'))}</p></div>
        <div class="banner-warn"><p style="margin:0;color:var(--text-primary);">${esc(app.t('safety.offlineNotice'))}</p></div>
        <p>${esc(app.t('safety.whenToSeekHelp'))}</p>
        <div class="banner-safety">
          <h3 style="color:var(--accent-rose);margin-bottom:0.4rem;">${esc(app.t('safety.crisisHeading'))}</h3>
          <p style="color:var(--text-primary);">${esc(app.t('safety.crisisBody'))}</p>
          <ul style="padding-left:1.25rem;margin:0.4rem 0 0;color:var(--text-primary);">
            <li>${esc(app.t('safety.crisisStep1'))}</li>
            <li>${esc(app.t('safety.crisisStep2'))}</li>
            <li>${esc(app.t('safety.crisisStep3'))}</li>
            <li>${esc(app.t('safety.crisisStep4'))}</li>
          </ul>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:1rem;">
          <button type="button" class="btn btn-primary" id="saf-close-2">${esc(app.t('actions.close'))}</button>
        </div>`, (modalEl) => {
        const b1 = modalEl.querySelector('#saf-close-1');
        const b2 = modalEl.querySelector('#saf-close-2');
        if (b1) b1.addEventListener('click', () => app.closeModal());
        if (b2) b2.addEventListener('click', () => app.closeModal());
      });
    },

    async reloadData() {
      const DB = global.LifePathDB;
      const [settings, profileArr, lifeWheel, goals, habits, journals, skillRecords, reviews] = await Promise.all([
        DB.getAppSettings(),
        DB.getAll('profile'),
        DB.getAll('lifeWheel'),
        DB.getAll('goals'),
        DB.getAll('habits'),
        DB.getAll('journal'),
        DB.getAll('skillRecords'),
        DB.getAll('reviews')
      ]);
      const profiles = {};
      (profileArr || []).forEach((p) => { profiles[p.id] = p; });
      app.data = {
        settings: settings || {},
        profiles,
        lifeWheel: (lifeWheel || []).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
        goals: (goals || []).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')),
        habits: (habits || []).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
        journals: (journals || []).sort((a, b) => (b.date || '').localeCompare(a.date || '')),
        skillRecords: (skillRecords || []).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
        reviews: (reviews || []).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      };
    },

    async reloadAndRender() {
      await app.reloadData();
      app.render();
    },

    render() {
      try {
        const root = document.getElementById('app-root');
        if (!root) return;
        const Core = global.LifePathCore;
        const WB = global.LifePathWellbeing;
        const { escapeHtml: esc, ICONS } = global.LifePathCharts;

        if (!Core || !WB || !global.LIFEPATH_LOCALES) {
          throw new Error('One or more LifePath script files failed to load. Confirm all 21 files are uploaded to your repository root.');
        }

        if (app.showOnboarding) {
          root.innerHTML = Core.renderOnboarding(app);
          Core.bindOnboarding(root, app);
          return;
        }

        let contentHtml = '';
        if (app.activeTab === 'home') contentHtml = Core.renderDashboard(app);
        else if (app.activeTab === 'discover') contentHtml = Core.renderDiscover(app);
        else if (app.activeTab === 'goals') contentHtml = Core.renderGoals(app);
        else if (app.activeTab === 'habits') contentHtml = Core.renderHabits(app);
        else if (app.activeTab === 'skills') contentHtml = WB.renderSkills(app);
        else if (app.activeTab === 'journal') contentHtml = WB.renderJournal(app);
        else if (app.activeTab === 'progress') contentHtml = WB.renderProgress(app);
        else if (app.activeTab === 'settings') contentHtml = WB.renderSettings(app);

        const primaryMobile = NAV_ITEMS.slice(0, 4);
        const secondaryMobile = NAV_ITEMS.slice(4);

        root.innerHTML = `
          <div class="app-shell">
            <aside class="sidebar" aria-label="Main Navigation">
              <div class="brand-header">
                <div class="brand-mark">${ICONS.discover}</div>
                <div>
                  <div class="brand-title">${esc(app.t('app.name'))}</div>
                  <div class="brand-sub">${esc(app.t('app.offlineReady'))}</div>
                </div>
              </div>
              <nav class="nav-list">
                ${NAV_ITEMS.map((id) => `
                  <button type="button" class="nav-item ${app.activeTab === id ? 'active' : ''}" data-nav="${id}">
                    ${ICONS[id]}<span>${esc(app.t('nav.' + id))}</span>
                  </button>`).join('')}
              </nav>
              <div style="padding-top:0.85rem;border-top:1px solid var(--border-subtle);font-size:0.76rem;color:var(--text-muted);">
                ${esc(app.t('app.copyright'))}
              </div>
            </aside>

            <div class="main-area">
              <header class="top-bar">
                <div class="top-bar-left">
                  <div class="mobile-brand flex-row">
                    <div class="brand-mark" style="width:32px;height:32px;border-radius:9px;">${ICONS.discover}</div>
                    <strong style="font-size:1rem;">${esc(app.t('app.name'))}</strong>
                  </div>
                  <span class="pill ${app.isOnline ? 'pill-green' : 'pill-amber'}">${esc(app.isOnline ? app.t('app.offlineReady') : app.t('app.offline'))}</span>
                </div>
                <div class="top-bar-actions">
                  <button type="button" class="btn btn-secondary btn-sm" id="top-lang-btn">
                    ${ICONS.globe} <span>${app.lang === 'en' ? 'አማርኛ' : 'English'}</span>
                  </button>
                  <button type="button" class="btn btn-secondary btn-sm" id="top-theme-btn" aria-label="Toggle Theme">
                    ${app.theme === 'light' ? ICONS.moon : ICONS.sun}
                  </button>
                  <button type="button" class="btn btn-secondary btn-sm" id="top-safety-btn">
                    ${ICONS.shield} <span>${esc(app.t('actions.safetySupport'))}</span>
                  </button>
                </div>
              </header>

              <div class="bottom-nav-secondary" role="navigation" aria-label="Secondary Navigation">
                ${secondaryMobile.map((id) => `
                  <button type="button" class="tab-btn ${app.activeTab === id ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:0.35rem;flex-shrink:0;" data-nav="${id}">
                    ${ICONS[id]}<span>${esc(app.t('nav.' + id))}</span>
                  </button>`).join('')}
              </div>

              <main class="content-container" id="main-content">
                ${contentHtml}
              </main>
            </div>

            <nav class="bottom-nav" aria-label="Mobile Navigation">
              ${primaryMobile.map((id) => `
                <button type="button" class="bottom-nav-btn ${app.activeTab === id ? 'active' : ''}" data-nav="${id}">
                  ${ICONS[id]}<span>${esc(app.t('nav.' + id))}</span>
                </button>`).join('')}
            </nav>
          </div>`;

        root.querySelectorAll('[data-nav]').forEach((btn) => {
          btn.addEventListener('click', () => app.navigate(btn.dataset.nav, btn.dataset.sub || null));
        });
        const langBtn = document.getElementById('top-lang-btn');
        if (langBtn) langBtn.addEventListener('click', () => app.setLanguage(app.lang === 'en' ? 'am' : 'en'));
        const themeBtn = document.getElementById('top-theme-btn');
        if (themeBtn) themeBtn.addEventListener('click', () => app.setTheme(app.theme === 'light' ? 'dark' : 'light'));
        const safBtn = document.getElementById('top-safety-btn');
        if (safBtn) safBtn.addEventListener('click', () => app.openSafetyModal());

        const mainEl = document.getElementById('main-content');
        if (mainEl) {
          if (app.activeTab === 'home') Core.bindDashboard(mainEl, app);
          else if (app.activeTab === 'discover') Core.bindDiscover(mainEl, app);
          else if (app.activeTab === 'goals') Core.bindGoals(mainEl, app);
          else if (app.activeTab === 'habits') Core.bindHabits(mainEl, app);
          else if (app.activeTab === 'skills') WB.bindSkills(mainEl, app);
          else if (app.activeTab === 'journal') WB.bindJournal(mainEl, app);
          else if (app.activeTab === 'progress') WB.bindProgress(mainEl, app);
          else if (app.activeTab === 'settings') WB.bindSettings(mainEl, app);
        }
      } catch (err) {
        showFatalError(err);
      }
    },

    async init() {
      try {
        try {
          const savedLang = localStorage.getItem('lifepath_lang');
          if (savedLang === 'am' || savedLang === 'en') app.lang = savedLang;
          const savedTheme = localStorage.getItem('lifepath_theme');
          if (savedTheme === 'dark' || savedTheme === 'light') app.theme = savedTheme;
        } catch (err) {}

        await app.reloadData();
        if (app.data.settings.language === 'am' || app.data.settings.language === 'en') {
          app.lang = app.data.settings.language;
        }
        if (app.data.settings.theme === 'dark' || app.data.settings.theme === 'light') {
          app.theme = app.data.settings.theme;
        }
        document.documentElement.lang = app.lang;
        document.documentElement.setAttribute('data-theme', app.theme);
        if (global.LifePathWellbeing && global.LifePathWellbeing.progressState) {
          global.LifePathWellbeing.progressState.reportLang = app.lang;
        }
        app.showOnboarding = !app.data.settings.onboardingCompleted;

        window.addEventListener('online', () => { app.isOnline = true; app.render(); });
        window.addEventListener('offline', () => { app.isOnline = false; app.render(); });

        app.render();

        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
          navigator.serviceWorker.register('./service-worker.js').catch(() => {});
        }
      } catch (err) {
        showFatalError(err);
      }
    }
  };

  global.LifePathApp = app;

  window.addEventListener('error', (ev) => {
    const root = document.getElementById('app-root');
    if (root && !root.querySelector('.app-shell') && !root.querySelector('.card')) {
      showFatalError(ev.error || ev.message);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
  } else {
    app.init();
  }
})(window);
