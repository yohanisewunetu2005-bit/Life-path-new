/**
 * LifePath Core Modules: Onboarding, Dashboard, Module 1 (Discover), Module 2 (Goals), Module 3 (Habits)
 * © 2026 Dr. Yohanis Ewunetu
 */
(function (global) {
  'use strict';

  const VALUE_KEYS = [
    'family', 'achievement', 'learning', 'independence', 'compassion', 'honesty',
    'spirituality', 'security', 'freedom', 'contribution', 'relationships', 'creativity'
  ];

  const WHEEL_KEYS = [
    'physicalHealth', 'mentalWellbeing', 'family', 'relationships', 'careerEducation',
    'financialWellbeing', 'spiritualityMeaning', 'recreation', 'personalDevelopment', 'socialContribution'
  ];

  const GOAL_CATEGORIES = [
    'personal_development', 'education', 'career', 'physical_health',
    'mental_wellbeing', 'financial', 'relationships', 'spiritual', 'community'
  ];

  const HABIT_CATEGORIES = [
    'exercise', 'reading', 'study', 'sleep', 'nutrition', 'meditation', 'prayer',
    'work', 'social_connection', 'financial_discipline', 'reducing_social_media',
    'personal_hygiene', 'healthy_routines'
  ];

  const PRIORITY_KEYS = ['clarity', 'habits', 'emotions', 'goals', 'relationships', 'mindfulness'];

  function createEmptyGoal() {
    return {
      id: null,
      title: '',
      description: '',
      category: 'personal_development',
      priority: 'medium',
      startDate: global.LifePathDB.getTodayISO(),
      deadline: '',
      progress: 0,
      status: 'active',
      smart: { specific: '', measurable: '', achievable: '', relevant: '', timeBound: '' },
      cascade: { annual: '', quarterly: '', monthly: '', weekly: '', daily: '' },
      milestones: [],
      reflection: ''
    };
  }

  function createEmptyHabit() {
    return {
      id: null,
      title: '',
      type: 'build',
      category: 'healthy_routines',
      frequency: 'daily',
      customDays: [0, 1, 2, 3, 4, 5, 6],
      startDate: global.LifePathDB.getTodayISO(),
      endDate: '',
      reminderTime: '',
      cue: '',
      craving: '',
      response: '',
      reward: '',
      stackAfter: '',
      implementationIntention: '',
      environmentTip: '',
      smallStep: '',
      logs: {},
      missedNotes: {}
    };
  }

  /* ======================== ONBOARDING ======================== */
  const onboardingState = {
    step: 1,
    userName: '',
    priorities: [],
    quickReflection: '',
    starterGoal: '',
    selectedHabits: []
  };

  function renderOnboarding(app) {
    const { t } = app;
    const { escapeHtml: esc, ICONS } = global.LifePathCharts;
    const total = 5;
    const s = onboardingState;
    const starterList = Array.isArray(t('onboarding.starterHabits')) ? t('onboarding.starterHabits') : [];

    let body = '';
    if (s.step === 1) {
      body = `
        <h1>${esc(t('onboarding.langTitle'))}</h1>
        <p>${esc(t('onboarding.langSubtitle'))}</p>
        <div class="grid-2" style="margin:1rem 0;">
          <button type="button" class="btn ${app.lang === 'en' ? 'btn-primary' : 'btn-secondary'}" style="padding:1.1rem;flex-direction:column;" data-onb-lang="en">
            <span style="font-size:1.1rem;">English</span>
            <span style="font-size:0.8rem;opacity:0.85;">Full English interface &amp; guides</span>
          </button>
          <button type="button" class="btn ${app.lang === 'am' ? 'btn-primary' : 'btn-secondary'}" style="padding:1.1rem;flex-direction:column;" data-onb-lang="am">
            <span style="font-size:1.1rem;">አማርኛ</span>
            <span style="font-size:0.8rem;opacity:0.85;">ሙሉ የአማርኛ መተግበሪያ እና ትምህርቶች</span>
          </button>
        </div>
        <div class="card-soft">
          <p style="margin:0;font-weight:600;color:var(--text-primary);">${esc(t('app.tagline'))}</p>
        </div>`;
    } else if (s.step === 2) {
      body = `
        <h2>${esc(t('onboarding.introTitle'))}</h2>
        <p>${esc(t('onboarding.introBody'))}</p>
        <ul style="padding-left:1.25rem;color:var(--text-secondary);margin-bottom:1rem;">
          <li>${esc(t('onboarding.introPoint1'))}</li>
          <li>${esc(t('onboarding.introPoint2'))}</li>
          <li>${esc(t('onboarding.introPoint3'))}</li>
        </ul>
        <div class="form-group">
          <label class="form-label" for="onb-name">${esc(t('onboarding.nameLabel'))}</label>
          <input id="onb-name" class="form-input" value="${esc(s.userName)}" placeholder="${esc(t('onboarding.namePlaceholder'))}" />
        </div>`;
    } else if (s.step === 3) {
      body = `
        <h2>${esc(t('onboarding.prioritiesTitle'))}</h2>
        <p>${esc(t('onboarding.prioritiesHint'))}</p>
        <div class="grid-2" style="margin-bottom:1rem;">
          ${PRIORITY_KEYS.map((k) => {
            const active = s.priorities.includes(k);
            return `<button type="button" class="btn ${active ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start;text-align:left;" data-onb-prio="${k}">${active ? '✓ ' : '+ '}${esc(t('onboarding.prioritiesList.' + k))}</button>`;
          }).join('')}
        </div>
        <div class="form-group">
          <label class="form-label" for="onb-reflect">${esc(t('onboarding.quickPrompt'))}</label>
          <textarea id="onb-reflect" class="form-textarea" placeholder="${esc(t('onboarding.quickPromptPlaceholder'))}">${esc(s.quickReflection)}</textarea>
        </div>`;
    } else if (s.step === 4) {
      body = `
        <h2>${esc(t('onboarding.starterTitle'))}</h2>
        <p>${esc(t('onboarding.starterHint'))}</p>
        <div class="form-group">
          <label class="form-label" for="onb-goal">${esc(t('onboarding.starterGoalLabel'))}</label>
          <input id="onb-goal" class="form-input" value="${esc(s.starterGoal)}" placeholder="${esc(t('onboarding.starterGoalPlaceholder'))}" />
        </div>
        <div class="form-group">
          <label class="form-label">${esc(t('onboarding.starterHabitsLabel'))}</label>
          <div class="grid-2">
            ${starterList.map((h, idx) => {
              const active = s.selectedHabits.includes(h);
              return `<button type="button" class="btn ${active ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start;text-align:left;font-size:0.88rem;" data-onb-hab="${idx}">${active ? '✓ ' : '+ '}${esc(h)}</button>`;
            }).join('')}
          </div>
        </div>`;
    } else {
      body = `
        <h2 class="flex-row">${ICONS.shield} ${esc(t('onboarding.skillsIntroTitle'))}</h2>
        <p>${esc(t('onboarding.skillsIntroBody'))}</p>
        <div class="banner-info"><p style="margin:0;color:var(--text-primary);">${esc(t('safety.educationalNotice'))}</p></div>
        <div class="banner-warn"><p style="margin:0;color:var(--text-primary);">${esc(t('safety.offlineNotice'))}</p></div>`;
    }

    return `
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1rem;">
        <div class="card" style="max-width:640px;width:100%;padding:1.45rem;">
          <div class="flex-between" style="margin-bottom:1rem;">
            <div class="flex-row"><div class="brand-mark">${ICONS.discover}</div><strong>${esc(t('app.fullName'))}</strong></div>
            <span class="pill pill-teal">${esc(t('onboarding.stepOf', { current: s.step, total }))}</span>
          </div>
          <div class="progress-track" style="margin-bottom:1.25rem;">
            <div class="progress-fill" style="width:${(s.step / total) * 100}%"></div>
          </div>
          ${body}
          <div class="flex-between" style="margin-top:1.2rem;padding-top:1rem;border-top:1px solid var(--border-subtle);">
            <div class="flex-row">
              ${s.step > 1 ? `<button type="button" class="btn btn-secondary" id="onb-back">${esc(t('actions.back'))}</button>` : ''}
              <button type="button" class="btn btn-secondary" id="onb-skip">${esc(t('actions.skip'))}</button>
            </div>
            ${s.step < total
              ? `<button type="button" class="btn btn-primary" id="onb-next">${esc(t('actions.next'))}</button>`
              : `<button type="button" class="btn btn-primary" id="onb-finish">${esc(t('actions.finish'))}</button>`}
          </div>
        </div>
      </div>`;
  }

  function bindOnboarding(container, app) {
    const DB = global.LifePathDB;
    const s = onboardingState;
    const starterList = Array.isArray(app.t('onboarding.starterHabits')) ? app.t('onboarding.starterHabits') : [];

    container.querySelectorAll('[data-onb-lang]').forEach((btn) => {
      btn.addEventListener('click', () => app.setLanguage(btn.dataset.onbLang));
    });
    const nameEl = container.querySelector('#onb-name');
    if (nameEl) nameEl.addEventListener('input', (e) => { s.userName = e.target.value; });
    const refEl = container.querySelector('#onb-reflect');
    if (refEl) refEl.addEventListener('input', (e) => { s.quickReflection = e.target.value; });
    const goalEl = container.querySelector('#onb-goal');
    if (goalEl) goalEl.addEventListener('input', (e) => { s.starterGoal = e.target.value; });

    container.querySelectorAll('[data-onb-prio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.onbPrio;
        s.priorities = s.priorities.includes(k) ? s.priorities.filter((x) => x !== k) : [...s.priorities, k];
        app.render();
      });
    });

    container.querySelectorAll('[data-onb-hab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const title = starterList[Number(btn.dataset.onbHab)];
        if (!title) return;
        if (s.selectedHabits.includes(title)) {
          s.selectedHabits = s.selectedHabits.filter((x) => x !== title);
        } else if (s.selectedHabits.length < 3) {
          s.selectedHabits = [...s.selectedHabits, title];
        }
        app.render();
      });
    });

    const backBtn = container.querySelector('#onb-back');
    if (backBtn) backBtn.addEventListener('click', () => { s.step = Math.max(1, s.step - 1); app.render(); });
    const nextBtn = container.querySelector('#onb-next');
    if (nextBtn) nextBtn.addEventListener('click', () => { s.step = Math.min(5, s.step + 1); app.render(); });

    const complete = async (skipped) => {
      await DB.saveAppSettings({
        language: app.lang,
        onboardingCompleted: true,
        userName: s.userName.trim(),
        priorities: s.priorities
      });
      if (!skipped && s.quickReflection.trim()) {
        const prev = (await DB.getById('profile', 'identity_profile')) || { id: 'identity_profile' };
        await DB.putRecord('profile', { ...prev, id: 'identity_profile', meaning: s.quickReflection.trim() });
      }
      if (!skipped && s.starterGoal.trim()) {
        await DB.putRecord('goals', {
          ...createEmptyGoal(),
          id: DB.generateId('goal'),
          title: s.starterGoal.trim(),
          smart: { specific: s.starterGoal.trim(), measurable: '', achievable: '', relevant: '', timeBound: '' },
          createdAt: new Date().toISOString()
        });
      }
      if (!skipped && s.selectedHabits.length) {
        for (const hTitle of s.selectedHabits) {
          await DB.putRecord('habits', {
            ...createEmptyHabit(),
            id: DB.generateId('habit'),
            title: hTitle,
            response: hTitle,
            smallStep: hTitle,
            createdAt: new Date().toISOString()
          });
        }
      }
      s.step = 1;
      app.showOnboarding = false;
      await app.reloadAndRender();
    };

    const skipBtn = container.querySelector('#onb-skip');
    if (skipBtn) skipBtn.addEventListener('click', () => complete(true));
    const finBtn = container.querySelector('#onb-finish');
    if (finBtn) finBtn.addEventListener('click', () => complete(false));
  }

  /* ======================== HOME DASHBOARD ======================== */
  function renderDashboard(app) {
    const { t, data } = app;
    const { escapeHtml: esc, getLastNDates, ICONS } = global.LifePathCharts;
    const today = global.LifePathDB.getTodayISO();
    const last7 = getLastNDates(7).map((d) => d.iso);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? t('dashboard.greetingMorning') : hour < 18 ? t('dashboard.greetingAfternoon') : t('dashboard.greetingEvening');
    const nameStr = data.settings.userName ? ', ' + data.settings.userName : '';

    const activeGoals = data.goals.filter((g) => g.status !== 'completed');
    const doneToday = data.habits.filter((h) => h.logs && h.logs[today] === 'done').length;
    const done7 = data.habits.reduce((sum, h) => sum + last7.filter((iso) => h.logs && h.logs[iso] === 'done').length, 0);
    const weeklyRate = data.habits.length ? Math.round((done7 / (data.habits.length * 7)) * 100) : 0;
    const latestJournal = data.journals[0];

    return `
      <section class="hero-card">
        <h1>${esc(greeting + nameStr)}</h1>
        <p style="opacity:0.95;margin-bottom:0.45rem;">${esc(t('app.tagline'))}</p>
        <p style="opacity:0.88;margin:0;font-size:0.9rem;">${esc(t('dashboard.subtitle'))}</p>
      </section>

      <section class="grid-4" style="margin-bottom:1rem;">
        <div class="stat-tile">
          <div class="stat-value">${doneToday}/${data.habits.length}</div>
          <div class="stat-label">${esc(t('dashboard.todayHabits'))} (${weeklyRate}% / 7d)</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value">${activeGoals.length}</div>
          <div class="stat-label">${esc(t('dashboard.activeGoals'))}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value">${latestJournal && latestJournal.mood ? latestJournal.mood + '/10' : '—'}</div>
          <div class="stat-label">${esc(t('dashboard.latestMood'))}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value">${data.skillRecords.length}</div>
          <div class="stat-label">${esc(t('dashboard.skillsPracticed'))}</div>
        </div>
      </section>

      <div class="grid-2">
        <div class="card">
          <div class="flex-between" style="margin-bottom:0.75rem;">
            <h2 class="flex-row" style="margin:0;">${ICONS.habits} ${esc(t('dashboard.todayHabits'))}</h2>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="habits">${esc(t('nav.habits'))}</button>
          </div>
          ${data.habits.length === 0
            ? `<p>${esc(t('dashboard.todayHabitsEmpty'))}</p>`
            : `<div style="display:flex;flex-direction:column;gap:0.5rem;">
                ${data.habits.slice(0, 6).map((h) => {
                  const done = h.logs && h.logs[today] === 'done';
                  return `<button type="button" class="btn ${done ? 'btn-primary' : 'btn-secondary'}" style="justify-content:space-between;width:100%;" data-dash-habit="${esc(h.id)}">
                    <span>${done ? '✓ ' : '○ '}${esc(h.title)}</span>
                    <span class="pill" style="background:rgba(255,255,255,0.2);color:inherit;">${today}</span>
                  </button>`;
                }).join('')}
              </div>`}
        </div>

        <div class="card">
          <div class="flex-between" style="margin-bottom:0.75rem;">
            <h2 class="flex-row" style="margin:0;">${ICONS.goals} ${esc(t('dashboard.activeGoals'))}</h2>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="goals">${esc(t('nav.goals'))}</button>
          </div>
          ${activeGoals.length === 0
            ? `<p>${esc(t('dashboard.activeGoalsEmpty'))}</p>`
            : `<div style="display:flex;flex-direction:column;gap:0.65rem;">
                ${activeGoals.slice(0, 5).map((g) => `
                  <div class="card-soft" style="margin-bottom:0;">
                    <div class="flex-between" style="margin-bottom:0.3rem;">
                      <strong>${esc(g.title)}</strong>
                      <span class="pill pill-teal">${Number(g.progress) || 0}%</span>
                    </div>
                    <div class="progress-track"><div class="progress-fill" style="width:${Number(g.progress) || 0}%"></div></div>
                  </div>`).join('')}
              </div>`}
        </div>
      </div>

      <section class="card">
        <h2 style="margin-bottom:0.8rem;">${esc(t('dashboard.quickActions'))}</h2>
        <div class="grid-3">
          <button type="button" class="btn btn-secondary" data-nav="discover">${ICONS.discover} ${esc(t('dashboard.goDiscover'))}</button>
          <button type="button" class="btn btn-secondary" data-nav="goals">${ICONS.goals} ${esc(t('dashboard.goGoals'))}</button>
          <button type="button" class="btn btn-secondary" data-nav="habits">${ICONS.habits} ${esc(t('dashboard.goHabits'))}</button>
          <button type="button" class="btn btn-secondary" data-nav="skills">${ICONS.skills} ${esc(t('dashboard.goSkills'))}</button>
          <button type="button" class="btn btn-secondary" data-nav="journal" data-sub="daily">${ICONS.journal} ${esc(t('dashboard.goJournal'))}</button>
          <button type="button" class="btn btn-secondary" data-nav="journal" data-sub="coach">${ICONS.heart} ${esc(t('dashboard.goCoach'))}</button>
          <button type="button" class="btn btn-secondary" data-nav="progress">${ICONS.progress} ${esc(t('dashboard.goProgress'))}</button>
        </div>
      </section>`;
  }

  function bindDashboard(container, app) {
    const today = global.LifePathDB.getTodayISO();
    container.querySelectorAll('[data-dash-habit]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const habit = app.data.habits.find((h) => h.id === btn.dataset.dashHabit);
        if (!habit) return;
        const logs = { ...(habit.logs || {}) };
        if (logs[today] === 'done') delete logs[today];
        else logs[today] = 'done';
        await global.LifePathDB.putRecord('habits', { ...habit, logs });
        await app.reloadAndRender();
      });
    });
  }

  /* ======================== MODULE 1: DISCOVER ======================== */
  const discoverState = {
    subTab: 'identity',
    wheelScores: null,
    wheelNotes: '',
    compareId: '',
    valuesDraft: null
  };

  function getWheelScores(app) {
    if (discoverState.wheelScores) return discoverState.wheelScores;
    const latest = app.data.lifeWheel[0];
    const base = {};
    WHEEL_KEYS.forEach((k) => { base[k] = latest && latest.scores && latest.scores[k] ? Number(latest.scores[k]) : 5; });
    discoverState.wheelScores = base;
    discoverState.wheelNotes = (latest && latest.notes) || '';
    return discoverState.wheelScores;
  }

  function getValuesDraft(app) {
    if (discoverState.valuesDraft) return discoverState.valuesDraft;
    const saved = app.data.profiles.values_profile || { selected: [], topFive: [], reflection: '' };
    discoverState.valuesDraft = {
      selected: [...(saved.selected || [])],
      topFive: [...(saved.topFive || [])],
      reflection: saved.reflection || ''
    };
    return discoverState.valuesDraft;
  }

  function renderDiscover(app) {
    const { t, data } = app;
    const { escapeHtml: esc, renderLifeWheelRadar } = global.LifePathCharts;
    const tabs = ['identity', 'values', 'motivation', 'lifeWheel', 'futureSelf'];

    let panel = '';
    if (discoverState.subTab === 'identity') {
      const idData = data.profiles.identity_profile || {};
      const fields = ['whoAmI', 'unique', 'strengths', 'weaknesses', 'enjoy', 'meaning'];
      panel = `
        <form class="card" id="form-identity">
          <h2>${esc(t('goals.discover.identity.heading'))}</h2>
          <p>${esc(t('goals.discover.identity.intro'))}</p>
          ${fields.map((f) => `
            <div class="form-group">
              <label class="form-label" for="id-${f}">${esc(t('goals.discover.identity.' + f))}</label>
              <textarea id="id-${f}" name="${f}" class="form-textarea">${esc(idData[f] || '')}</textarea>
            </div>`).join('')}
          <button type="submit" class="btn btn-primary">${esc(t('actions.save'))}</button>
        </form>`;
    } else if (discoverState.subTab === 'values') {
      const vd = getValuesDraft(app);
      panel = `
        <div class="card">
          <h2>${esc(t('goals.discover.values.heading'))}</h2>
          <p>${esc(t('goals.discover.values.intro'))}</p>
          <h3>${esc(t('goals.discover.values.available'))}</h3>
          <div class="flex-row" style="margin-bottom:1.1rem;">
            ${VALUE_KEYS.map((k) => {
              const sel = vd.selected.includes(k);
              const rIdx = vd.topFive.indexOf(k);
              return `<button type="button" class="btn btn-sm ${sel ? 'btn-primary' : 'btn-secondary'}" data-val-toggle="${k}">${rIdx >= 0 ? '#' + (rIdx + 1) + ' ' : sel ? '✓ ' : '+ '}${esc(t('goals.discover.values.list.' + k))}</button>`;
            }).join('')}
          </div>
          <h3>${esc(t('goals.discover.values.topFive'))}</h3>
          ${vd.topFive.length === 0
            ? `<p>${esc(t('goals.discover.values.topFiveEmpty'))}</p>`
            : `<div style="display:flex;flex-direction:column;gap:0.45rem;margin-bottom:1rem;">
                ${vd.topFive.map((k, idx) => `
                  <div class="card-soft flex-between" style="margin-bottom:0;">
                    <strong>#${idx + 1} — ${esc(t('goals.discover.values.list.' + k))}</strong>
                    <div class="flex-row">
                      <button type="button" class="btn btn-secondary btn-sm" ${idx === 0 ? 'disabled' : ''} data-val-move="${idx}:-1">↑ ${esc(t('goals.discover.values.moveUp'))}</button>
                      <button type="button" class="btn btn-secondary btn-sm" ${idx === vd.topFive.length - 1 ? 'disabled' : ''} data-val-move="${idx}:1">↓ ${esc(t('goals.discover.values.moveDown'))}</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-val-remove="${k}">× ${esc(t('goals.discover.values.remove'))}</button>
                    </div>
                  </div>`).join('')}
              </div>`}
          <div class="form-group">
            <label class="form-label" for="val-reflect">${esc(t('goals.discover.values.reflectionLabel'))}</label>
            <textarea id="val-reflect" class="form-textarea">${esc(vd.reflection || '')}</textarea>
          </div>
          <button type="button" class="btn btn-primary" id="btn-save-values">${esc(t('actions.save'))}</button>
        </div>`;
    } else if (discoverState.subTab === 'motivation') {
      const mot = data.profiles.motivation_profile || {};
      const fields = ['motivates', 'fears', 'procrastinate', 'avoid', 'confidence', 'expectations'];
      panel = `
        <form class="card" id="form-motivation">
          <h2>${esc(t('goals.discover.motivation.heading'))}</h2>
          <p>${esc(t('goals.discover.motivation.intro'))}</p>
          ${fields.map((f) => `
            <div class="form-group">
              <label class="form-label" for="mot-${f}">${esc(t('goals.discover.motivation.' + f))}</label>
              <textarea id="mot-${f}" name="${f}" class="form-textarea">${esc(mot[f] || '')}</textarea>
            </div>`).join('')}
          <button type="submit" class="btn btn-primary">${esc(t('actions.save'))}</button>
        </form>`;
    } else if (discoverState.subTab === 'lifeWheel') {
      const scores = getWheelScores(app);
      const items = WHEEL_KEYS.map((k) => ({ key: k, label: t('goals.discover.lifeWheel.areas.' + k), value: Number(scores[k]) || 5 }));
      const compSnap = data.lifeWheel.find((w) => w.id === discoverState.compareId);
      const compItems = compSnap
        ? WHEEL_KEYS.map((k) => ({ key: k, label: t('goals.discover.lifeWheel.areas.' + k), value: Number(compSnap.scores && compSnap.scores[k]) || 5 }))
        : null;
      const avg = (items.reduce((s, x) => s + x.value, 0) / items.length).toFixed(1);
      const strongest = [...items].sort((a, b) => b.value - a.value).slice(0, 3);
      const attention = [...items].sort((a, b) => a.value - b.value).slice(0, 3);

      panel = `
        <div class="card">
          <h2>${esc(t('goals.discover.lifeWheel.heading'))}</h2>
          <p>${esc(t('goals.discover.lifeWheel.intro'))}</p>
          <div class="grid-2" style="align-items:center;">
            <div>
              <div id="lw-radar-slot">${renderLifeWheelRadar(items, compItems, 350)}</div>
              ${data.lifeWheel.length > 0 ? `
                <div class="form-group" style="margin-top:0.75rem;">
                  <label class="form-label" for="lw-compare">${esc(t('goals.discover.lifeWheel.compareWith'))}</label>
                  <select id="lw-compare" class="form-select">
                    <option value="">${esc(t('goals.discover.lifeWheel.noneCompare'))}</option>
                    ${data.lifeWheel.map((w) => `<option value="${esc(w.id)}" ${discoverState.compareId === w.id ? 'selected' : ''}>${esc(w.date)}</option>`).join('')}
                  </select>
                </div>` : ''}
            </div>
            <div>
              ${WHEEL_KEYS.map((k) => `
                <div class="form-group" style="margin-bottom:0.5rem;">
                  <div class="flex-between">
                    <label class="form-label" for="lw-in-${k}" style="margin:0;">${esc(t('goals.discover.lifeWheel.areas.' + k))}</label>
                    <span class="range-value" id="lw-val-${k}">${scores[k]}/10</span>
                  </div>
                  <div class="range-row">
                    <input id="lw-in-${k}" type="range" min="1" max="10" value="${scores[k]}" data-lw-key="${k}" />
                  </div>
                </div>`).join('')}
            </div>
          </div>

          <div class="grid-3" style="margin-top:1rem;">
            <div class="card-soft">
              <div class="stat-label">${esc(t('goals.discover.lifeWheel.averageScore'))}</div>
              <div class="stat-value" id="lw-avg">${avg}/10</div>
            </div>
            <div class="card-soft">
              <strong style="color:var(--accent-green);">${esc(t('goals.discover.lifeWheel.strongest'))}</strong>
              <ul style="padding-left:1.1rem;margin:0.35rem 0 0;">
                ${strongest.map((a) => `<li>${esc(a.label)}: <strong>${a.value}/10</strong></li>`).join('')}
              </ul>
            </div>
            <div class="card-soft">
              <strong style="color:var(--accent-amber);">${esc(t('goals.discover.lifeWheel.needsAttention'))}</strong>
              <ul style="padding-left:1.1rem;margin:0.35rem 0 0;">
                ${attention.map((a) => `<li>${esc(a.label)}: <strong>${a.value}/10</strong></li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="form-group" style="margin-top:0.75rem;">
            <label class="form-label" for="lw-notes">${esc(t('goals.discover.lifeWheel.notesLabel'))}</label>
            <textarea id="lw-notes" class="form-textarea">${esc(discoverState.wheelNotes)}</textarea>
          </div>
          <button type="button" class="btn btn-primary" id="btn-save-wheel">${esc(t('goals.discover.lifeWheel.saveSnapshot'))}</button>
        </div>`;
    } else {
      const fut = data.profiles.future_self_profile || {};
      const fields = ['oneYear', 'fiveYears', 'desiredIdentity', 'lifestyle', 'contribution', 'firstSmallStep'];
      panel = `
        <form class="card" id="form-future">
          <h2>${esc(t('goals.discover.futureSelf.heading'))}</h2>
          <p>${esc(t('goals.discover.futureSelf.intro'))}</p>
          ${fields.map((f) => `
            <div class="form-group">
              <label class="form-label" for="fs-${f}">${esc(t('goals.discover.futureSelf.' + f))}</label>
              <textarea id="fs-${f}" name="${f}" class="form-textarea">${esc(fut[f] || '')}</textarea>
            </div>`).join('')}
          <button type="submit" class="btn btn-primary">${esc(t('actions.save'))}</button>
        </form>`;
    }

    return `
      <h1>${esc(t('goals.discover.title'))}</h1>
      <p>${esc(t('goals.discover.subtitle'))}</p>
      <div class="tabs" role="tablist">
        ${tabs.map((tb) => `<button type="button" class="tab-btn ${discoverState.subTab === tb ? 'active' : ''}" data-disc-tab="${tb}">${esc(t('goals.discover.tabs.' + tb))}</button>`).join('')}
      </div>
      ${panel}`;
  }

  function bindDiscover(container, app) {
    const DB = global.LifePathDB;
    container.querySelectorAll('[data-disc-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { discoverState.subTab = btn.dataset.discTab; app.render(); });
    });

    const bindProfileForm = (formId, recId) => {
      const form = container.querySelector(formId);
      if (!form) return;
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const obj = { id: recId };
        fd.forEach((v, k) => { obj[k] = String(v); });
        await DB.putRecord('profile', obj);
        app.showToast(app.t('actions.saved'));
        await app.reloadData();
      });
    };
    bindProfileForm('#form-identity', 'identity_profile');
    bindProfileForm('#form-motivation', 'motivation_profile');
    bindProfileForm('#form-future', 'future_self_profile');

    // Values handlers
    const vd = getValuesDraft(app);
    container.querySelectorAll('[data-val-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.valToggle;
        if (vd.selected.includes(k)) {
          vd.selected = vd.selected.filter((x) => x !== k);
          vd.topFive = vd.topFive.filter((x) => x !== k);
        } else {
          vd.selected.push(k);
          if (vd.topFive.length < 5 && !vd.topFive.includes(k)) vd.topFive.push(k);
        }
        app.render();
      });
    });
    container.querySelectorAll('[data-val-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [iStr, dStr] = btn.dataset.valMove.split(':');
        const idx = Number(iStr), dir = Number(dStr), next = idx + dir;
        if (next >= 0 && next < vd.topFive.length) {
          const tmp = vd.topFive[idx];
          vd.topFive[idx] = vd.topFive[next];
          vd.topFive[next] = tmp;
          app.render();
        }
      });
    });
    container.querySelectorAll('[data-val-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        vd.topFive = vd.topFive.filter((x) => x !== btn.dataset.valRemove);
        app.render();
      });
    });
    const valRef = container.querySelector('#val-reflect');
    if (valRef) valRef.addEventListener('input', (e) => { vd.reflection = e.target.value; });
    const saveValBtn = container.querySelector('#btn-save-values');
    if (saveValBtn) {
      saveValBtn.addEventListener('click', async () => {
        await DB.putRecord('profile', { ...vd, id: 'values_profile' });
        app.showToast(app.t('actions.saved'));
        await app.reloadData();
      });
    }

    // Life Wheel handlers
    container.querySelectorAll('[data-lw-key]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const scores = getWheelScores(app);
        scores[inp.dataset.lwKey] = Number(e.target.value);
        const valEl = container.querySelector('#lw-val-' + inp.dataset.lwKey);
        if (valEl) valEl.textContent = e.target.value + '/10';
        // Live update radar chart & average smoothly
        const items = WHEEL_KEYS.map((k) => ({ key: k, label: app.t('goals.discover.lifeWheel.areas.' + k), value: Number(scores[k]) || 5 }));
        const compSnap = app.data.lifeWheel.find((w) => w.id === discoverState.compareId);
        const compItems = compSnap
          ? WHEEL_KEYS.map((k) => ({ key: k, label: app.t('goals.discover.lifeWheel.areas.' + k), value: Number(compSnap.scores && compSnap.scores[k]) || 5 }))
          : null;
        const slot = container.querySelector('#lw-radar-slot');
        if (slot) slot.innerHTML = global.LifePathCharts.renderLifeWheelRadar(items, compItems, 350);
        const avgEl = container.querySelector('#lw-avg');
        if (avgEl) avgEl.textContent = (items.reduce((s, x) => s + x.value, 0) / items.length).toFixed(1) + '/10';
      });
    });
    const lwComp = container.querySelector('#lw-compare');
    if (lwComp) lwComp.addEventListener('change', (e) => { discoverState.compareId = e.target.value; app.render(); });
    const lwNotes = container.querySelector('#lw-notes');
    if (lwNotes) lwNotes.addEventListener('input', (e) => { discoverState.wheelNotes = e.target.value; });
    const saveWheelBtn = container.querySelector('#btn-save-wheel');
    if (saveWheelBtn) {
      saveWheelBtn.addEventListener('click', async () => {
        await DB.putRecord('lifeWheel', {
          id: DB.generateId('wheel'),
          date: DB.getTodayISO(),
          scores: { ...getWheelScores(app) },
          notes: discoverState.wheelNotes,
          createdAt: new Date().toISOString()
        });
        app.showToast(app.t('goals.discover.lifeWheel.snapshotSaved'));
        await app.reloadAndRender();
      });
    }
  }

  /* ======================== MODULE 2: GOALS ======================== */
  const goalsState = {
    subTab: 'myGoals',
    filterStatus: 'all',
    form: createEmptyGoal()
  };

  function renderGoals(app) {
    const { t, data } = app;
    const { escapeHtml: esc, ICONS } = global.LifePathCharts;
    const gState = goalsState;

    let body = '';
    if (gState.subTab === 'myGoals') {
      const filtered = data.goals.filter((g) => (gState.filterStatus === 'all' ? true : g.status === gState.filterStatus));
      body = `
        <div class="flex-row" style="margin-bottom:1rem;">
          ${['all', 'active', 'paused', 'completed'].map((st) => `
            <button type="button" class="btn btn-sm ${gState.filterStatus === st ? 'btn-primary' : 'btn-secondary'}" data-g-filter="${st}">
              ${st === 'all' ? esc(t('goals.goals.list.filterAll')) : esc(t('goals.goals.statuses.' + st))}
            </button>`).join('')}
        </div>
        ${filtered.length === 0
          ? `<div class="card"><p style="margin:0;">${esc(t('goals.goals.list.empty'))}</p></div>`
          : filtered.map((g) => {
              const ms = g.milestones || [];
              const doneMs = ms.filter((m) => m.done).length;
              return `
                <div class="card">
                  <div class="flex-between" style="margin-bottom:0.5rem;">
                    <div>
                      <h3 style="margin-bottom:0.25rem;">${esc(g.title)}</h3>
                      <div class="flex-row">
                        <span class="pill pill-teal">${esc(t('goals.goals.categories.' + (g.category || 'personal_development')))}</span>
                        <span class="pill ${g.priority === 'high' ? 'pill-rose' : g.priority === 'medium' ? 'pill-amber' : 'pill-blue'}">${esc(t('goals.goals.priorities.' + (g.priority || 'medium')))}</span>
                        <span class="pill ${g.status === 'completed' ? 'pill-green' : 'pill-blue'}">${esc(t('goals.goals.statuses.' + (g.status || 'active')))}</span>
                        ${g.deadline ? `<span class="pill">${esc(t('goals.goals.list.deadlineLabel'))}: ${esc(g.deadline)}</span>` : ''}
                      </div>
                    </div>
                    <div class="stat-value" style="font-size:1.3rem;">${Number(g.progress) || 0}%</div>
                  </div>
                  <div class="progress-track" style="margin-bottom:0.7rem;"><div class="progress-fill" style="width:${Number(g.progress) || 0}%"></div></div>
                  ${g.description ? `<p>${esc(g.description)}</p>` : ''}
                  ${g.cascade && g.cascade.daily ? `<div class="card-soft"><strong>${esc(t('goals.goals.form.daily'))}:</strong> ${esc(g.cascade.daily)}</div>` : ''}
                  ${ms.length > 0 ? `
                    <div style="margin-bottom:0.7rem;">
                      <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:0.35rem;">${esc(t('goals.goals.list.milestonesDone', { done: doneMs, total: ms.length }))}</div>
                      ${ms.map((m) => `
                        <label class="flex-row" style="cursor:pointer;margin-bottom:0.28rem;">
                          <input type="checkbox" ${m.done ? 'checked' : ''} data-g-ms="${esc(g.id)}:${esc(m.id)}" style="width:18px;height:18px;accent-color:var(--accent-teal);" />
                          <span style="${m.done ? 'text-decoration:line-through;opacity:0.7;' : ''}">${esc(m.text)}</span>
                        </label>`).join('')}
                    </div>` : ''}
                  <div class="flex-row" style="margin-top:0.7rem;">
                    <button type="button" class="btn btn-secondary btn-sm" data-g-edit="${esc(g.id)}">${esc(t('goals.goals.list.reviewEdit'))}</button>
                    <button type="button" class="btn btn-primary btn-sm" data-g-toggle="${esc(g.id)}">${g.status === 'completed' ? esc(t('goals.goals.list.reopen')) : esc(t('goals.goals.list.markComplete'))}</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-g-del="${esc(g.id)}">${ICONS.trash} ${esc(t('actions.delete'))}</button>
                  </div>
                </div>`;
            }).join('')}`;
    } else if (gState.subTab === 'discovery') {
      const disc = data.profiles.goal_discovery_worksheet || {};
      body = `
        <form class="card" id="form-goal-disc">
          <h2>${esc(t('goals.goals.discovery.heading'))}</h2>
          <p>${esc(t('goals.goals.discovery.intro'))}</p>
          ${['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].map((q) => `
            <div class="form-group">
              <label class="form-label" for="gd-${q}">${esc(t('goals.goals.discovery.' + q))}</label>
              <textarea id="gd-${q}" name="${q}" class="form-textarea">${esc(disc[q] || '')}</textarea>
            </div>`).join('')}
          <div class="flex-row">
            <button type="submit" class="btn btn-secondary">${esc(t('actions.save'))}</button>
            <button type="button" class="btn btn-primary" id="btn-convert-goal">${esc(t('goals.goals.discovery.convertBtn'))}</button>
          </div>
        </form>`;
    } else {
      const f = gState.form;
      body = `
        <form class="card" id="form-smart-goal">
          <h2>${esc(f.id ? t('goals.goals.form.editHeading') : t('goals.goals.form.createHeading'))}</h2>
          <div class="form-group">
            <label class="form-label" for="gf-title">${esc(t('goals.goals.form.title'))}</label>
            <input id="gf-title" class="form-input" value="${esc(f.title)}" placeholder="${esc(t('goals.goals.form.titlePlaceholder'))}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="gf-desc">${esc(t('goals.goals.form.description'))}</label>
            <textarea id="gf-desc" class="form-textarea">${esc(f.description)}</textarea>
          </div>
          <div class="grid-3">
            <div class="form-group">
              <label class="form-label" for="gf-cat">${esc(t('goals.goals.form.category'))}</label>
              <select id="gf-cat" class="form-select">
                ${GOAL_CATEGORIES.map((c) => `<option value="${c}" ${f.category === c ? 'selected' : ''}>${esc(t('goals.goals.categories.' + c))}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="gf-prio">${esc(t('goals.goals.form.priority'))}</label>
              <select id="gf-prio" class="form-select">
                ${['high', 'medium', 'low'].map((p) => `<option value="${p}" ${f.priority === p ? 'selected' : ''}>${esc(t('goals.goals.priorities.' + p))}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="gf-status">${esc(t('goals.goals.form.status'))}</label>
              <select id="gf-status" class="form-select">
                ${['active', 'paused', 'completed'].map((st) => `<option value="${st}" ${f.status === st ? 'selected' : ''}>${esc(t('goals.goals.statuses.' + st))}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="grid-3">
            <div class="form-group">
              <label class="form-label" for="gf-start">${esc(t('goals.goals.form.startDate'))}</label>
              <input id="gf-start" type="date" class="form-input" value="${esc(f.startDate)}" />
            </div>
            <div class="form-group">
              <label class="form-label" for="gf-end">${esc(t('goals.goals.form.deadline'))}</label>
              <input id="gf-end" type="date" class="form-input" value="${esc(f.deadline)}" />
            </div>
            <div class="form-group">
              <label class="form-label" for="gf-prog">${esc(t('goals.goals.form.progress'))}: <span id="gf-prog-val">${Number(f.progress) || 0}%</span></label>
              <input id="gf-prog" type="range" min="0" max="100" value="${Number(f.progress) || 0}" style="width:100%;accent-color:var(--accent-teal);" />
            </div>
          </div>

          <div class="card-soft">
            <h3>${esc(t('goals.goals.form.smartHeading'))}</h3>
            ${['specific', 'measurable', 'achievable', 'relevant', 'timeBound'].map((sk) => `
              <div class="form-group">
                <label class="form-label" for="gf-sm-${sk}">${esc(t('goals.goals.form.' + sk))}</label>
                <input id="gf-sm-${sk}" class="form-input" value="${esc((f.smart && f.smart[sk]) || '')}" />
              </div>`).join('')}
          </div>

          <div class="card-soft">
            <h3>${esc(t('goals.goals.form.cascadeHeading'))}</h3>
            <div class="grid-2">
              ${['annual', 'quarterly', 'monthly', 'weekly', 'daily'].map((ck) => `
                <div class="form-group">
                  <label class="form-label" for="gf-cas-${ck}">${esc(t('goals.goals.form.' + ck))}</label>
                  <input id="gf-cas-${ck}" class="form-input" value="${esc((f.cascade && f.cascade[ck]) || '')}" />
                </div>`).join('')}
            </div>
          </div>

          <div class="card-soft">
            <h3>${esc(t('goals.goals.form.milestonesHeading'))}</h3>
            <div class="flex-row" style="margin-bottom:0.65rem;">
              <input id="gf-ms-new" class="form-input" style="flex:1;" placeholder="${esc(t('goals.goals.form.milestonePlaceholder'))}" />
              <button type="button" class="btn btn-secondary" id="btn-add-ms">${esc(t('goals.goals.form.addMilestone'))}</button>
            </div>
            <div id="gf-ms-list">
              ${(f.milestones || []).map((m, idx) => `
                <div class="flex-between" style="padding:0.3rem 0;">
                  <label class="flex-row"><input type="checkbox" ${m.done ? 'checked' : ''} data-fms-toggle="${idx}" /><span>${esc(m.text)}</span></label>
                  <button type="button" class="btn btn-secondary btn-sm" data-fms-del="${idx}">×</button>
                </div>`).join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="gf-ref">${esc(t('goals.goals.form.reflection'))}</label>
            <textarea id="gf-ref" class="form-textarea">${esc(f.reflection || '')}</textarea>
          </div>
          <div class="flex-row">
            <button type="submit" class="btn btn-primary">${esc(t('goals.goals.form.saveGoal'))}</button>
            <button type="button" class="btn btn-secondary" id="btn-cancel-goal">${esc(t('actions.cancel'))}</button>
          </div>
        </form>`;
    }

    return `
      <div class="flex-between" style="margin-bottom:0.5rem;">
        <div><h1>${esc(t('goals.goals.title'))}</h1><p>${esc(t('goals.goals.subtitle'))}</p></div>
        <button type="button" class="btn btn-primary" id="btn-new-goal">+ ${esc(t('goals.goals.tabs.newGoal'))}</button>
      </div>
      <div class="tabs">
        ${['myGoals', 'discovery', 'newGoal'].map((tb) => `<button type="button" class="tab-btn ${gState.subTab === tb ? 'active' : ''}" data-g-tab="${tb}">${esc(t('goals.goals.tabs.' + tb))}</button>`).join('')}
      </div>
      ${body}`;
  }

  function bindGoals(container, app) {
    const DB = global.LifePathDB;
    const gState = goalsState;

    const newBtn = container.querySelector('#btn-new-goal');
    if (newBtn) newBtn.addEventListener('click', () => { gState.form = createEmptyGoal(); gState.subTab = 'newGoal'; app.render(); });

    container.querySelectorAll('[data-g-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { gState.subTab = btn.dataset.gTab; app.render(); });
    });
    container.querySelectorAll('[data-g-filter]').forEach((btn) => {
      btn.addEventListener('click', () => { gState.filterStatus = btn.dataset.gFilter; app.render(); });
    });

    container.querySelectorAll('[data-g-ms]').forEach((cb) => {
      cb.addEventListener('change', async () => {
        const [gId, mId] = cb.dataset.gMs.split(':');
        const g = app.data.goals.find((x) => x.id === gId);
        if (!g) return;
        const nextMs = (g.milestones || []).map((m) => (m.id === mId ? { ...m, done: !m.done } : m));
        const doneC = nextMs.filter((m) => m.done).length;
        const progress = nextMs.length ? Math.round((doneC / nextMs.length) * 100) : g.progress;
        await DB.putRecord('goals', { ...g, milestones: nextMs, progress });
        await app.reloadAndRender();
      });
    });

    container.querySelectorAll('[data-g-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = app.data.goals.find((x) => x.id === btn.dataset.gEdit);
        if (!g) return;
        gState.form = {
          ...createEmptyGoal(),
          ...g,
          smart: { ...createEmptyGoal().smart, ...(g.smart || {}) },
          cascade: { ...createEmptyGoal().cascade, ...(g.cascade || {}) },
          milestones: (g.milestones || []).map((m) => ({ ...m }))
        };
        gState.subTab = 'newGoal';
        app.render();
      });
    });

    container.querySelectorAll('[data-g-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const g = app.data.goals.find((x) => x.id === btn.dataset.gToggle);
        if (!g) return;
        const nextStatus = g.status === 'completed' ? 'active' : 'completed';
        await DB.putRecord('goals', { ...g, status: nextStatus, progress: nextStatus === 'completed' ? 100 : g.progress });
        await app.reloadAndRender();
      });
    });

    container.querySelectorAll('[data-g-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await DB.deleteRecord('goals', btn.dataset.gDel);
        app.showToast(app.t('actions.delete'));
        await app.reloadAndRender();
      });
    });

    // Discovery worksheet
    const discForm = container.querySelector('#form-goal-disc');
    if (discForm) {
      const readDisc = () => {
        const fd = new FormData(discForm);
        const obj = { id: 'goal_discovery_worksheet' };
        fd.forEach((v, k) => { obj[k] = String(v); });
        return obj;
      };
      discForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await DB.putRecord('profile', readDisc());
        app.showToast(app.t('actions.saved'));
        await app.reloadData();
      });
      const convBtn = container.querySelector('#btn-convert-goal');
      if (convBtn) {
        convBtn.addEventListener('click', async () => {
          const obj = readDisc();
          await DB.putRecord('profile', obj);
          gState.form = {
            ...createEmptyGoal(),
            title: (obj.q1 || '').slice(0, 90),
            description: obj.q2 || '',
            smart: { specific: obj.q1 || '', measurable: '', achievable: obj.q6 || '', relevant: obj.q2 || '', timeBound: '' }
          };
          gState.subTab = 'newGoal';
          await app.reloadAndRender();
        });
      }
    }

    // SMART Goal form
    const smartForm = container.querySelector('#form-smart-goal');
    if (smartForm) {
      const syncFormInputs = () => {
        const f = gState.form;
        f.title = container.querySelector('#gf-title').value;
        f.description = container.querySelector('#gf-desc').value;
        f.category = container.querySelector('#gf-cat').value;
        f.priority = container.querySelector('#gf-prio').value;
        f.status = container.querySelector('#gf-status').value;
        f.startDate = container.querySelector('#gf-start').value;
        f.deadline = container.querySelector('#gf-end').value;
        f.progress = Number(container.querySelector('#gf-prog').value);
        f.reflection = container.querySelector('#gf-ref').value;
        ['specific', 'measurable', 'achievable', 'relevant', 'timeBound'].forEach((sk) => {
          f.smart[sk] = container.querySelector('#gf-sm-' + sk).value;
        });
        ['annual', 'quarterly', 'monthly', 'weekly', 'daily'].forEach((ck) => {
          f.cascade[ck] = container.querySelector('#gf-cas-' + ck).value;
        });
      };

      const progInp = container.querySelector('#gf-prog');
      if (progInp) {
        progInp.addEventListener('input', (e) => {
          gState.form.progress = Number(e.target.value);
          const lbl = container.querySelector('#gf-prog-val');
          if (lbl) lbl.textContent = e.target.value + '%';
        });
      }

      const addMsBtn = container.querySelector('#btn-add-ms');
      if (addMsBtn) {
        addMsBtn.addEventListener('click', () => {
          syncFormInputs();
          const inp = container.querySelector('#gf-ms-new');
          if (!inp || !inp.value.trim()) return;
          gState.form.milestones.push({ id: DB.generateId('ms'), text: inp.value.trim(), done: false });
          const doneC = gState.form.milestones.filter((m) => m.done).length;
          gState.form.progress = Math.round((doneC / gState.form.milestones.length) * 100);
          app.render();
        });
      }

      container.querySelectorAll('[data-fms-toggle]').forEach((cb) => {
        cb.addEventListener('change', () => {
          syncFormInputs();
          const idx = Number(cb.dataset.fmsToggle);
          gState.form.milestones[idx].done = !gState.form.milestones[idx].done;
          const doneC = gState.form.milestones.filter((m) => m.done).length;
          gState.form.progress = Math.round((doneC / gState.form.milestones.length) * 100);
          app.render();
        });
      });

      container.querySelectorAll('[data-fms-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncFormInputs();
          const idx = Number(btn.dataset.fmsDel);
          gState.form.milestones.splice(idx, 1);
          app.render();
        });
      });

      const cancelBtn = container.querySelector('#btn-cancel-goal');
      if (cancelBtn) cancelBtn.addEventListener('click', () => { gState.form = createEmptyGoal(); gState.subTab = 'myGoals'; app.render(); });

      smartForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        syncFormInputs();
        if (!gState.form.title.trim()) {
          app.showToast(app.t('goals.goals.form.validationTitle'));
          return;
        }
        await DB.putRecord('goals', {
          ...gState.form,
          id: gState.form.id || DB.generateId('goal'),
          title: gState.form.title.trim(),
          createdAt: gState.form.createdAt || new Date().toISOString()
        });
        app.showToast(app.t('actions.saved'));
        gState.form = createEmptyGoal();
        gState.subTab = 'myGoals';
        await app.reloadAndRender();
      });
    }
  }

  /* ======================== MODULE 3: HABITS ======================== */
  const nowDate = new Date();
  const habitsState = {
    subTab: 'today',
    form: createEmptyHabit(),
    selectedHabitId: '',
    calYear: nowDate.getFullYear(),
    calMonth: nowDate.getMonth()
  };

  function renderHabits(app) {
    const { t, data } = app;
    const { escapeHtml: esc, getLastNDates, getMonthDates, calculateHabitStats, renderBarChart, ICONS } = global.LifePathCharts;
    const hState = habitsState;
    const today = global.LifePathDB.getTodayISO();
    const last7 = getLastNDates(7);
    const weekdays = Array.isArray(t('habits.weekdaysShort')) ? t('habits.weekdaysShort') : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const allStats = data.habits.map((h) => ({ habit: h, stats: calculateHabitStats(h) }));

    let body = '';
    if (hState.subTab === 'today') {
      body = data.habits.length === 0
        ? `<div class="card"><p style="margin:0;">${esc(t('habits.tracker.empty'))}</p></div>`
        : allStats.map(({ habit, stats }) => {
            const stToday = habit.logs && habit.logs[today];
            return `
              <div class="card">
                <div class="flex-between" style="margin-bottom:0.6rem;">
                  <div>
                    <h3 style="margin-bottom:0.25rem;">${esc(habit.title)}</h3>
                    <div class="flex-row">
                      <span class="pill ${habit.type === 'reduce' ? 'pill-amber' : 'pill-teal'}">${esc(t('habits.types.' + (habit.type || 'build')))}</span>
                      <span class="pill pill-blue">${esc(t('habits.categories.' + (habit.category || 'healthy_routines')))}</span>
                      <span class="pill pill-green">${esc(t('habits.tracker.streak', { count: stats.currentStreak }))}</span>
                      <span class="pill">${esc(t('habits.tracker.rate30', { rate: stats.rate30 }))}</span>
                      ${habit.reminderTime ? `<span class="pill">⏰ ${esc(habit.reminderTime)}</span>` : ''}
                    </div>
                  </div>
                  <div class="flex-row">
                    <button type="button" class="btn btn-sm ${stToday === 'done' ? 'btn-primary' : 'btn-secondary'}" data-h-day="${esc(habit.id)}:${today}">
                      ${stToday === 'done' ? '✓ ' + esc(t('habits.tracker.doneLabel')) : esc(t('habits.tracker.markDone'))}
                    </button>
                    <button type="button" class="btn btn-sm ${stToday === 'missed' ? 'btn-outline' : 'btn-secondary'}" data-h-missed="${esc(habit.id)}:${today}">
                      ${esc(t('habits.tracker.markMissed'))}
                    </button>
                  </div>
                </div>
                ${(habit.smallStep || habit.stackAfter || habit.cue) ? `
                  <div class="card-soft" style="font-size:0.88rem;">
                    ${habit.smallStep ? `<div><strong>${esc(t('habits.form.smallStep'))}:</strong> ${esc(habit.smallStep)}</div>` : ''}
                    ${habit.stackAfter ? `<div><strong>${esc(t('habits.form.stackAfter'))}:</strong> ${esc(habit.stackAfter)}</div>` : ''}
                    ${habit.cue ? `<div><strong>${esc(t('habits.form.cue'))}:</strong> ${esc(habit.cue)}</div>` : ''}
                  </div>` : ''}
                <div class="day-grid-7" style="margin:0.7rem 0;">
                  ${last7.map((d) => {
                    const st = habit.logs && habit.logs[d.iso];
                    const cls = 'day-cell ' + (st === 'done' ? 'done ' : st === 'missed' ? 'missed ' : '') + (d.iso === today ? 'today' : '');
                    return `<button type="button" class="${cls}" data-h-day="${esc(habit.id)}:${d.iso}" title="${d.iso}">
                      <span style="font-size:0.7rem;">${esc(weekdays[d.dayOfWeek])}</span>
                      <strong>${st === 'done' ? '✓' : st === 'missed' ? '•' : d.dayNum}</strong>
                    </button>`;
                  }).join('')}
                </div>
                <div class="flex-row">
                  <button type="button" class="btn btn-secondary btn-sm" data-h-edit="${esc(habit.id)}">${esc(t('actions.edit'))}</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-h-del="${esc(habit.id)}">${ICONS.trash} ${esc(t('actions.delete'))}</button>
                </div>
              </div>`;
          }).join('');
    } else if (hState.subTab === 'calendar') {
      const activeH = data.habits.find((h) => h.id === hState.selectedHabitId) || data.habits[0];
      if (!activeH) {
        body = `<div class="card"><p style="margin:0;">${esc(t('habits.tracker.empty'))}</p></div>`;
      } else {
        hState.selectedHabitId = activeH.id;
        const grid = getMonthDates(hState.calYear, hState.calMonth);
        const notesArr = Object.entries(activeH.missedNotes || {}).sort((a, b) => b[0].localeCompare(a[0]));
        body = `
          <div class="card">
            <div class="form-group">
              <label class="form-label" for="h-cal-sel">${esc(t('habits.tracker.calendarSelect'))}</label>
              <select id="h-cal-sel" class="form-select">
                ${data.habits.map((h) => `<option value="${esc(h.id)}" ${h.id === activeH.id ? 'selected' : ''}>${esc(h.title)}</option>`).join('')}
              </select>
            </div>
            <div class="flex-between" style="margin-bottom:0.7rem;">
              <button type="button" class="btn btn-secondary btn-sm" id="h-cal-prev">←</button>
              <strong>${hState.calYear}-${String(hState.calMonth + 1).padStart(2, '0')}</strong>
              <button type="button" class="btn btn-secondary btn-sm" id="h-cal-next">→</button>
            </div>
            <div class="day-grid-7" style="text-align:center;font-size:0.8rem;font-weight:700;color:var(--text-muted);margin-bottom:0.4rem;">
              ${weekdays.map((w) => `<div>${esc(w)}</div>`).join('')}
            </div>
            <div class="day-grid-7">
              ${Array.from({ length: grid.firstWeekday }).map(() => '<div></div>').join('')}
              ${grid.days.map((d) => {
                const st = activeH.logs && activeH.logs[d.iso];
                const cls = 'day-cell ' + (st === 'done' ? 'done ' : st === 'missed' ? 'missed ' : '') + (d.iso === today ? 'today' : '');
                return `<button type="button" class="${cls}" data-h-day="${esc(activeH.id)}:${d.iso}">${d.dayNum}</button>`;
              }).join('')}
            </div>
            <div class="flex-row" style="margin-top:0.85rem;">
              <span class="pill pill-teal">■ ${esc(t('habits.tracker.legendDone'))}</span>
              <span class="pill pill-amber">■ ${esc(t('habits.tracker.legendMissed'))}</span>
              <span class="pill">□ ${esc(t('habits.tracker.legendOpen'))}</span>
            </div>
            <div style="margin-top:1.1rem;">
              <h3>${esc(t('habits.tracker.missedHistory'))}</h3>
              ${notesArr.length === 0
                ? `<p>${esc(t('habits.tracker.noMissedNotes'))}</p>`
                : notesArr.map(([dk, nt]) => `<div class="card-soft"><strong>${esc(dk)}</strong>: ${esc(nt)}</div>`).join('')}
            </div>
          </div>`;
      }
    } else if (hState.subTab === 'analytics') {
      const totalDone = allStats.reduce((s, x) => s + x.stats.totalDone, 0);
      const totalMissed = allStats.reduce((s, x) => s + x.stats.totalMissed, 0);
      const bestAll = allStats.reduce((m, x) => Math.max(m, x.stats.bestStreak), 0);
      body = `
        <div class="grid-3" style="margin-bottom:1rem;">
          <div class="stat-tile"><div class="stat-value">${totalDone}</div><div class="stat-label">${esc(t('habits.tracker.overallDone'))}</div></div>
          <div class="stat-tile"><div class="stat-value">${bestAll}</div><div class="stat-label">${esc(t('habits.tracker.bestOverallStreak'))}</div></div>
          <div class="stat-tile"><div class="stat-value">${totalMissed}</div><div class="stat-label">${esc(t('habits.tracker.overallMissed'))}</div></div>
        </div>
        <div class="card">
          <h2>${esc(t('habits.tracker.analyticsTitle'))}</h2>
          ${allStats.length === 0
            ? `<p style="margin:0;">${esc(t('habits.tracker.empty'))}</p>`
            : renderBarChart(allStats.slice(0, 8).map(({ habit, stats }) => ({ label: habit.title, value: stats.rate30 })), { maxVal: 100, suffix: '%' })}
        </div>`;
    } else {
      const f = hState.form;
      body = `
        <form class="card" id="form-habit">
          <h2>${esc(f.id ? t('habits.form.editHeading') : t('habits.form.createHeading'))}</h2>
          <div class="form-group">
            <label class="form-label" for="hf-title">${esc(t('habits.form.title'))}</label>
            <input id="hf-title" class="form-input" value="${esc(f.title)}" placeholder="${esc(t('habits.form.titlePlaceholder'))}" required />
          </div>
          <div class="grid-3">
            <div class="form-group">
              <label class="form-label" for="hf-type">${esc(t('habits.form.type'))}</label>
              <select id="hf-type" class="form-select">
                <option value="build" ${f.type === 'build' ? 'selected' : ''}>${esc(t('habits.types.build'))}</option>
                <option value="reduce" ${f.type === 'reduce' ? 'selected' : ''}>${esc(t('habits.types.reduce'))}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="hf-cat">${esc(t('habits.form.category'))}</label>
              <select id="hf-cat" class="form-select">
                ${HABIT_CATEGORIES.map((c) => `<option value="${c}" ${f.category === c ? 'selected' : ''}>${esc(t('habits.categories.' + c))}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="hf-freq">${esc(t('habits.form.frequency'))}</label>
              <select id="hf-freq" class="form-select">
                ${['daily', 'weekly', 'custom'].map((fr) => `<option value="${fr}" ${f.frequency === fr ? 'selected' : ''}>${esc(t('habits.frequencies.' + fr))}</option>`).join('')}
              </select>
            </div>
          </div>
          ${f.frequency === 'custom' ? `
            <div class="form-group">
              <label class="form-label">${esc(t('habits.form.selectDays'))}</label>
              <div class="flex-row">
                ${weekdays.map((w, idx) => `<button type="button" class="btn btn-sm ${(f.customDays || []).includes(idx) ? 'btn-primary' : 'btn-secondary'}" data-hf-day="${idx}">${esc(w)}</button>`).join('')}
              </div>
            </div>` : ''}
          <div class="grid-3">
            <div class="form-group"><label class="form-label" for="hf-start">${esc(t('habits.form.startDate'))}</label><input id="hf-start" type="date" class="form-input" value="${esc(f.startDate)}" /></div>
            <div class="form-group"><label class="form-label" for="hf-end">${esc(t('habits.form.endDate'))}</label><input id="hf-end" type="date" class="form-input" value="${esc(f.endDate || '')}" /></div>
            <div class="form-group"><label class="form-label" for="hf-rem">${esc(t('habits.form.reminderTime'))}</label><input id="hf-rem" type="time" class="form-input" value="${esc(f.reminderTime || '')}" /></div>
          </div>
          <div class="card-soft">
            <h3>${esc(t('habits.form.scienceHeading'))}</h3>
            <p style="font-size:0.88rem;">${esc(t('habits.form.scienceHint'))}</p>
            <div class="grid-2">
              ${['cue', 'craving', 'response', 'reward', 'stackAfter', 'implementationIntention', 'environmentTip', 'smallStep'].map((fk) => `
                <div class="form-group">
                  <label class="form-label" for="hf-${fk}">${esc(t('habits.form.' + fk))}</label>
                  <input id="hf-${fk}" class="form-input" value="${esc(f[fk] || '')}" />
                </div>`).join('')}
            </div>
          </div>
          <div class="flex-row">
            <button type="submit" class="btn btn-primary">${esc(t('habits.form.saveHabit'))}</button>
            <button type="button" class="btn btn-secondary" id="btn-cancel-habit">${esc(t('actions.cancel'))}</button>
          </div>
        </form>`;
    }

    return `
      <div class="flex-between" style="margin-bottom:0.5rem;">
        <div><h1>${esc(t('habits.title'))}</h1><p>${esc(t('habits.subtitle'))}</p></div>
        <button type="button" class="btn btn-primary" id="btn-new-habit">+ ${esc(t('habits.tabs.create'))}</button>
      </div>
      <div class="tabs">
        ${['today', 'calendar', 'analytics', 'create'].map((tb) => `<button type="button" class="tab-btn ${hState.subTab === tb ? 'active' : ''}" data-h-tab="${tb}">${esc(t('habits.tabs.' + tb))}</button>`).join('')}
      </div>
      ${body}`;
  }

  function bindHabits(container, app) {
    const DB = global.LifePathDB;
    const { escapeHtml: esc } = global.LifePathCharts;
    const hState = habitsState;

    const newBtn = container.querySelector('#btn-new-habit');
    if (newBtn) newBtn.addEventListener('click', () => { hState.form = createEmptyHabit(); hState.subTab = 'create'; app.render(); });
    container.querySelectorAll('[data-h-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { hState.subTab = btn.dataset.hTab; app.render(); });
    });

    container.querySelectorAll('[data-h-day]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [hId, dateISO] = btn.dataset.hDay.split(':');
        const h = app.data.habits.find((x) => x.id === hId);
        if (!h) return;
        const logs = { ...(h.logs || {}) };
        const missedNotes = { ...(h.missedNotes || {}) };
        if (logs[dateISO] === 'done') delete logs[dateISO];
        else { logs[dateISO] = 'done'; delete missedNotes[dateISO]; }
        await DB.putRecord('habits', { ...h, logs, missedNotes });
        await app.reloadAndRender();
      });
    });

    container.querySelectorAll('[data-h-missed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [hId, dateISO] = btn.dataset.hMissed.split(':');
        const h = app.data.habits.find((x) => x.id === hId);
        if (!h) return;
        const prevNote = (h.missedNotes && h.missedNotes[dateISO]) || '';
        app.openModal(`
          <h2>${esc(app.t('habits.tracker.missedModalTitle'))}</h2>
          <div class="banner-info"><p style="margin:0;color:var(--text-primary);">${esc(app.t('habits.tracker.missedModalBody'))}</p></div>
          <div class="form-group">
            <label class="form-label" for="m-missed-txt">${esc(app.t('habits.tracker.missedNoteLabel'))}</label>
            <textarea id="m-missed-txt" class="form-textarea" placeholder="${esc(app.t('habits.tracker.missedNotePlaceholder'))}">${esc(prevNote)}</textarea>
          </div>
          <div class="flex-row">
            <button type="button" class="btn btn-primary" id="m-save-missed">${esc(app.t('habits.tracker.saveMissed'))}</button>
            <button type="button" class="btn btn-secondary" id="m-close-missed">${esc(app.t('actions.cancel'))}</button>
          </div>`, (modalEl) => {
          modalEl.querySelector('#m-close-missed').addEventListener('click', () => app.closeModal());
          modalEl.querySelector('#m-save-missed').addEventListener('click', async () => {
            const note = modalEl.querySelector('#m-missed-txt').value.trim();
            const logs = { ...(h.logs || {}), [dateISO]: 'missed' };
            const missedNotes = { ...(h.missedNotes || {}), [dateISO]: note };
            await DB.putRecord('habits', { ...h, logs, missedNotes });
            app.closeModal();
            app.showToast(app.t('actions.saved'));
            await app.reloadAndRender();
          });
        });
      });
    });

    container.querySelectorAll('[data-h-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const h = app.data.habits.find((x) => x.id === btn.dataset.hEdit);
        if (!h) return;
        hState.form = { ...createEmptyHabit(), ...h, customDays: [...(h.customDays || [0, 1, 2, 3, 4, 5, 6])] };
        hState.subTab = 'create';
        app.render();
      });
    });

    container.querySelectorAll('[data-h-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await DB.deleteRecord('habits', btn.dataset.hDel);
        app.showToast(app.t('actions.delete'));
        await app.reloadAndRender();
      });
    });

    // Calendar controls
    const calSel = container.querySelector('#h-cal-sel');
    if (calSel) calSel.addEventListener('change', (e) => { hState.selectedHabitId = e.target.value; app.render(); });
    const prevM = container.querySelector('#h-cal-prev');
    if (prevM) prevM.addEventListener('click', () => {
      if (hState.calMonth === 0) { hState.calYear--; hState.calMonth = 11; } else hState.calMonth--;
      app.render();
    });
    const nextM = container.querySelector('#h-cal-next');
    if (nextM) nextM.addEventListener('click', () => {
      if (hState.calMonth === 11) { hState.calYear++; hState.calMonth = 0; } else hState.calMonth++;
      app.render();
    });

    // Habit Form
    const hForm = container.querySelector('#form-habit');
    if (hForm) {
      const syncH = () => {
        const f = hState.form;
        f.title = container.querySelector('#hf-title').value;
        f.type = container.querySelector('#hf-type').value;
        f.category = container.querySelector('#hf-cat').value;
        f.frequency = container.querySelector('#hf-freq').value;
        f.startDate = container.querySelector('#hf-start').value;
        f.endDate = container.querySelector('#hf-end').value;
        f.reminderTime = container.querySelector('#hf-rem').value;
        ['cue', 'craving', 'response', 'reward', 'stackAfter', 'implementationIntention', 'environmentTip', 'smallStep'].forEach((fk) => {
          f[fk] = container.querySelector('#hf-' + fk).value;
        });
      };
      const freqSel = container.querySelector('#hf-freq');
      if (freqSel) freqSel.addEventListener('change', () => { syncH(); app.render(); });
      container.querySelectorAll('[data-hf-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncH();
          const idx = Number(btn.dataset.hfDay);
          const has = hState.form.customDays.includes(idx);
          hState.form.customDays = has ? hState.form.customDays.filter((x) => x !== idx) : [...hState.form.customDays, idx].sort();
          app.render();
        });
      });
      const cancelH = container.querySelector('#btn-cancel-habit');
      if (cancelH) cancelH.addEventListener('click', () => { hState.form = createEmptyHabit(); hState.subTab = 'today'; app.render(); });

      hForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        syncH();
        if (!hState.form.title.trim()) {
          app.showToast(app.t('habits.form.validationTitle'));
          return;
        }
        await DB.putRecord('habits', {
          ...hState.form,
          id: hState.form.id || DB.generateId('habit'),
          title: hState.form.title.trim(),
          createdAt: hState.form.createdAt || new Date().toISOString()
        });
        if (hState.form.reminderTime && typeof Notification !== 'undefined' && Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {});
        }
        app.showToast(app.t('actions.saved'));
        hState.form = createEmptyHabit();
        hState.subTab = 'today';
        await app.reloadAndRender();
      });
    }
  }

  global.LifePathCore = {
    WHEEL_KEYS,
    renderOnboarding,
    bindOnboarding,
    renderDashboard,
    bindDashboard,
    renderDiscover,
    bindDiscover,
    renderGoals,
    bindGoals,
    renderHabits,
    bindHabits
  };
})(window);
