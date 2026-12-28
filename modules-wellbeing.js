/**
 * LifePath Wellbeing & Analytics Modules:
 * Module 4 (Journal), Module 5 (CBT/ACT/DBT/BA/Mindfulness/Self-Compassion/Problem-Solving),
 * Module 6 (Emotional Intelligence), Module 7 (Growth Coach), Module 8 (Progress & Bilingual PDF Report),
 * Module 9 (Weekly & Monthly Reviews), Module 10 (Personal Development Library), Settings & Safety.
 * © 2026 Dr. Yohanis Ewunetu
 */
(function (global) {
  'use strict';

  function formToObj(form) {
    const obj = {};
    new FormData(form).forEach((v, k) => { obj[k] = String(v); });
    return obj;
  }

  const SKILL_TABS = ['cbt', 'act', 'dbt', 'ba', 'mindfulness', 'compassion', 'problemSolving', 'ei', 'library', 'history'];

  /* ======================== MODULES 5, 6, 10: SKILLS ======================== */
  const skillsState = {
    subTab: 'cbt',
    urgeSeconds: 180,
    urgeTimerId: null,
    breathTick: 0,
    breathCycles: 0,
    breathTimerId: null,
    eiEmotions: [],
    roleChoices: {},
    activeTopicId: 'habit_formation',
    baBefore: 4,
    baAfter: 6
  };

  function clearSkillTimers() {
    if (skillsState.urgeTimerId) { clearInterval(skillsState.urgeTimerId); skillsState.urgeTimerId = null; }
    if (skillsState.breathTimerId) { clearInterval(skillsState.breathTimerId); skillsState.breathTimerId = null; }
  }

  function formatMMSS(sec) {
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  function renderSkills(app) {
    const { t, data } = app;
    const { escapeHtml: esc, ICONS } = global.LifePathCharts;
    const st = skillsState;
    const distortions = Array.isArray(t('skills.cbt.distortions')) ? t('skills.cbt.distortions') : [];
    const cbtTopics = Array.isArray(t('skills.cbt.topics')) ? t('skills.cbt.topics') : [];
    const actPillars = Array.isArray(t('skills.act.pillars')) ? t('skills.act.pillars') : [];
    const dbtCards = Array.isArray(t('skills.dbt.cards')) ? t('skills.dbt.cards') : [];
    const mindGuides = Array.isArray(t('skills.mindfulness.guides')) ? t('skills.mindfulness.guides') : [];
    const groundingPrompts = Array.isArray(t('skills.mindfulness.groundingPrompts')) ? t('skills.mindfulness.groundingPrompts') : [];
    const compPillars = Array.isArray(t('skills.compassion.pillars')) ? t('skills.compassion.pillars') : [];
    const eiEmotionsList = Array.isArray(t('skills.ei.emotionsList')) ? t('skills.ei.emotionsList') : [];
    const eiSkillsGrid = Array.isArray(t('skills.ei.skillsGrid')) ? t('skills.ei.skillsGrid') : [];
    const eiScenarios = Array.isArray(t('skills.ei.scenarios')) ? t('skills.ei.scenarios') : [];
    const libraryTopics = Array.isArray(t('skills.library.topics')) ? t('skills.library.topics') : [];
    const curTopic = libraryTopics.find((tp) => tp.id === st.activeTopicId) || libraryTopics[0];

    let body = '';
    if (st.subTab === 'cbt') {
      body = `
        <div class="card">
          <h2>${esc(t('skills.cbt.heading'))}</h2>
          <p>${esc(t('skills.cbt.intro'))}</p>
          <div class="banner-info"><strong>${esc(t('skills.common.whyUseful'))}:</strong> ${esc(t('skills.cbt.whyUseful'))}<br/><span style="font-size:0.88rem;">${esc(t('skills.cbt.cycleNote'))}</span></div>
          <h3>${esc(t('skills.cbt.distortionsHeading'))}</h3>
          <div class="grid-3" style="margin-bottom:1rem;">
            ${distortions.map((d) => `
              <div class="card-soft" style="margin-bottom:0;">
                <strong style="color:var(--accent-teal-dark);">${esc(d.name)}</strong>
                <p style="font-size:0.88rem;margin:0.3rem 0;">${esc(d.desc)}</p>
                <p style="font-size:0.82rem;margin:0;color:var(--text-muted);"><em>${esc(t('skills.common.example'))}:</em> ${esc(d.example)}</p>
              </div>`).join('')}
          </div>
          <h3>${esc(t('skills.cbt.topicsHeading'))}</h3>
          <div class="grid-2">
            ${cbtTopics.map((tp) => `<div class="card-soft" style="margin-bottom:0;"><strong>${esc(tp.title)}</strong><p style="font-size:0.88rem;margin:0.35rem 0 0;">${esc(tp.body)}</p></div>`).join('')}
          </div>
        </div>
        <form class="card" id="form-cbt">
          <h2>${esc(t('skills.cbt.thoughtRecordHeading'))}</h2>
          <div class="form-group"><label class="form-label" for="cbt-sit">${esc(t('skills.cbt.fields.situation'))}</label><textarea id="cbt-sit" name="situation" class="form-textarea"></textarea></div>
          <div class="form-group"><label class="form-label" for="cbt-auto">${esc(t('skills.cbt.fields.automaticThought'))}</label><textarea id="cbt-auto" name="automaticThought" class="form-textarea"></textarea></div>
          <div class="form-group">
            <label class="form-label" for="cbt-dist">${esc(t('skills.cbt.fields.distortion'))}</label>
            <select id="cbt-dist" name="distortion" class="form-select">
              <option value="">—</option>
              ${distortions.map((d) => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('')}
            </select>
          </div>
          ${['emotion', 'evidenceFor', 'evidenceAgainst', 'balancedThought', 'newEmotion'].map((fk) => `
            <div class="form-group"><label class="form-label" for="cbt-${fk}">${esc(t('skills.cbt.fields.' + fk))}</label><textarea id="cbt-${fk}" name="${fk}" class="form-textarea"></textarea></div>`).join('')}
          <div class="form-group"><label class="form-label" for="cbt-ref">${esc(t('skills.cbt.reflectionPrompt'))}</label><input id="cbt-ref" name="reflection" class="form-input" /></div>
          <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
        </form>`;
    } else if (st.subTab === 'act') {
      body = `
        <div class="card">
          <h2>${esc(t('skills.act.heading'))}</h2>
          <p>${esc(t('skills.act.intro'))}</p>
          <div class="banner-info"><strong>${esc(t('skills.common.whyUseful'))}:</strong> ${esc(t('skills.act.whyUseful'))}</div>
          <h3>${esc(t('skills.act.pillarsHeading'))}</h3>
          <div class="grid-3">${actPillars.map((p) => `<div class="card-soft" style="margin-bottom:0;"><strong>${esc(p.title)}</strong><p style="font-size:0.88rem;margin:0.35rem 0 0;">${esc(p.body)}</p></div>`).join('')}</div>
        </div>
        <form class="card" id="form-act">
          <h2>${esc(t('skills.act.exercisesHeading'))}</h2>
          <div class="card-soft">
            <h3>${esc(t('skills.act.exercises.leaves.title'))}</h3>
            <p>${esc(t('skills.act.exercises.leaves.desc'))}</p>
            <label class="form-label" for="act-leaves">${esc(t('skills.act.exercises.leaves.prompt'))}</label>
            <textarea id="act-leaves" name="leaves" class="form-textarea"></textarea>
          </div>
          <div class="card-soft">
            <h3>${esc(t('skills.act.exercises.bus.title'))}</h3>
            <p>${esc(t('skills.act.exercises.bus.desc'))}</p>
            <label class="form-label" for="act-bus">${esc(t('skills.act.exercises.bus.prompt'))}</label>
            <textarea id="act-bus" name="bus" class="form-textarea"></textarea>
          </div>
          <div class="card-soft">
            <h3>${esc(t('skills.act.exercises.choicePoint.title'))}</h3>
            <p>${esc(t('skills.act.exercises.choicePoint.desc'))}</p>
            ${['situation', 'awayMove', 'value', 'towardsMove'].map((fk) => `
              <div class="form-group"><label class="form-label" for="act-${fk}">${esc(t('skills.act.exercises.choicePoint.' + fk))}</label><input id="act-${fk}" name="${fk}" class="form-input" /></div>`).join('')}
          </div>
          <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
        </form>`;
    } else if (st.subTab === 'dbt') {
      body = `
        <div class="card">
          <h2>${esc(t('skills.dbt.heading'))}</h2>
          <p>${esc(t('skills.dbt.intro'))}</p>
          <div class="grid-2">
            ${dbtCards.map((c) => `
              <div class="card-soft" style="margin-bottom:0;">
                <span class="pill pill-teal" style="margin-bottom:0.4rem;">${esc(t('skills.dbt.groups.' + c.group))}</span>
                <h3 style="margin-bottom:0.3rem;">${esc(c.name)}</h3>
                <p style="font-size:0.88rem;">${esc(c.explain)}</p>
                <p style="font-size:0.86rem;"><strong>${esc(t('skills.common.steps'))}:</strong> ${esc(c.steps)}</p>
                <p style="font-size:0.84rem;margin:0;color:var(--text-muted);"><strong>${esc(t('skills.common.example'))}:</strong> ${esc(c.example)}</p>
              </div>`).join('')}
          </div>
        </div>
        <div class="grid-2">
          <div class="card">
            <h3>${esc(t('skills.dbt.urgeTimerHeading'))}</h3>
            <div style="text-align:center;padding:1rem 0;">
              <div class="stat-value" id="urge-clock" style="font-size:2.4rem;">${formatMMSS(st.urgeSeconds)}</div>
              <div class="flex-row" style="justify-content:center;margin-top:0.85rem;">
                <button type="button" class="btn btn-primary" id="btn-urge-toggle">${st.urgeTimerId ? esc(t('skills.common.pauseTimer')) : esc(t('skills.common.startTimer'))}</button>
                <button type="button" class="btn btn-secondary" id="btn-urge-reset">${esc(t('skills.common.resetTimer'))}</button>
              </div>
            </div>
            <button type="button" class="btn btn-outline" style="width:100%;" id="btn-urge-save">${esc(t('skills.common.saveExercise'))}</button>
          </div>
          <form class="card" id="form-dearman">
            <h3>${esc(t('skills.dbt.dearManHeading'))}</h3>
            ${['describe', 'express', 'assert', 'reinforce'].map((fk) => `
              <div class="form-group"><label class="form-label" for="dm-${fk}">${esc(t('skills.dbt.dearFields.' + fk))}</label><input id="dm-${fk}" name="${fk}" class="form-input" /></div>`).join('')}
            <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
          </form>
        </div>`;
    } else if (st.subTab === 'ba') {
      const delta = st.baAfter - st.baBefore;
      body = `
        <form class="card" id="form-ba">
          <h2>${esc(t('skills.ba.heading'))}</h2>
          <p>${esc(t('skills.ba.intro'))}</p>
          <div class="banner-info"><strong>${esc(t('skills.common.whyUseful'))}:</strong> ${esc(t('skills.ba.whyUseful'))}</div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label" for="ba-act">${esc(t('skills.ba.form.activity'))}</label><input id="ba-act" name="activity" class="form-input" placeholder="${esc(t('skills.ba.form.activityPlaceholder'))}" /></div>
            <div class="form-group">
              <label class="form-label" for="ba-cat">${esc(t('skills.ba.form.category'))}</label>
              <select id="ba-cat" name="category" class="form-select">
                ${['pleasurable', 'achievement', 'social', 'avoided'].map((c) => `<option value="${c}">${esc(t('skills.ba.categories.' + c))}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">${esc(t('skills.ba.form.moodBefore'))}: <strong id="ba-b-val">${st.baBefore}/10</strong></label>
              <input id="ba-before" name="moodBefore" type="range" min="1" max="10" value="${st.baBefore}" style="width:100%;accent-color:var(--accent-teal);" />
            </div>
            <div class="form-group">
              <label class="form-label">${esc(t('skills.ba.form.moodAfter'))}: <strong id="ba-a-val">${st.baAfter}/10</strong></label>
              <input id="ba-after" name="moodAfter" type="range" min="1" max="10" value="${st.baAfter}" style="width:100%;accent-color:var(--accent-teal);" />
            </div>
          </div>
          <div class="card-soft">
            <strong>${esc(t('skills.ba.deltaLabel'))}:</strong>
            <span id="ba-delta" class="pill ${delta >= 0 ? 'pill-green' : 'pill-amber'}">${delta >= 0 ? '+' + delta : delta}</span>
          </div>
          <div class="form-group"><label class="form-label" for="ba-notes">${esc(t('skills.ba.form.notes'))}</label><textarea id="ba-notes" name="notes" class="form-textarea"></textarea></div>
          <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
        </form>`;
    } else if (st.subTab === 'mindfulness') {
      body = `
        <div class="grid-2">
          <div class="card">
            <h2>${esc(t('skills.mindfulness.breathingHeading'))}</h2>
            <div style="text-align:center;padding:1rem 0;">
              <div class="breath-circle ${st.breathTimerId && st.breathTick < 8 ? 'expand' : ''}" id="breath-circle">
                ${esc(getBreathLabel(app))}
              </div>
              <p id="breath-cycles">${esc(t('skills.mindfulness.cyclesCompleted', { count: st.breathCycles }))}</p>
              <div class="flex-row" style="justify-content:center;">
                <button type="button" class="btn btn-primary" id="btn-breath-toggle">${st.breathTimerId ? esc(t('skills.common.pauseTimer')) : esc(t('skills.common.startTimer'))}</button>
                <button type="button" class="btn btn-secondary" id="btn-breath-reset">${esc(t('skills.common.resetTimer'))}</button>
                <button type="button" class="btn btn-outline" id="btn-breath-save">${esc(t('skills.common.saveExercise'))}</button>
              </div>
            </div>
          </div>
          <form class="card" id="form-grounding">
            <h2>${esc(t('skills.mindfulness.groundingHeading'))}</h2>
            <p>${esc(t('skills.mindfulness.groundingDesc'))}</p>
            ${groundingPrompts.map((p, idx) => `
              <div class="form-group"><label class="form-label" for="gr-${idx}">${esc(p)}</label><input id="gr-${idx}" name="g${idx}" class="form-input" /></div>`).join('')}
            <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
          </form>
        </div>
        <div class="card">
          <h2>${esc(t('skills.mindfulness.guidesHeading'))}</h2>
          <div class="grid-2">${mindGuides.map((g) => `<div class="card-soft" style="margin-bottom:0;"><strong>${esc(g.title)}</strong><p style="font-size:0.88rem;margin:0.35rem 0 0;">${esc(g.steps)}</p></div>`).join('')}</div>
        </div>`;
    } else if (st.subTab === 'compassion') {
      body = `
        <form class="card" id="form-compassion">
          <h2>${esc(t('skills.compassion.heading'))}</h2>
          <p>${esc(t('skills.compassion.intro'))}</p>
          <div class="grid-3" style="margin-bottom:1rem;">${compPillars.map((p) => `<div class="card-soft" style="margin-bottom:0;"><strong>${esc(p.title)}</strong><p style="font-size:0.88rem;margin:0.35rem 0 0;">${esc(p.body)}</p></div>`).join('')}</div>
          <h3>${esc(t('skills.compassion.reframerHeading'))}</h3>
          <div class="form-group"><label class="form-label" for="cp-c">${esc(t('skills.compassion.criticLabel'))}</label><textarea id="cp-c" name="critic" class="form-textarea"></textarea></div>
          <div class="form-group"><label class="form-label" for="cp-f">${esc(t('skills.compassion.friendLabel'))}</label><textarea id="cp-f" name="friend" class="form-textarea"></textarea></div>
          <div class="form-group"><label class="form-label" for="cp-w">${esc(t('skills.compassion.winLabel'))}</label><input id="cp-w" name="win" class="form-input" /></div>
          <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
        </form>`;
    } else if (st.subTab === 'problemSolving') {
      body = `
        <form class="card" id="form-ps">
          <h2>${esc(t('skills.problemSolving.heading'))}</h2>
          <p>${esc(t('skills.problemSolving.intro'))}</p>
          ${['define', 'causes', 'solutions', 'prosCons', 'selected', 'plan', 'review'].map((fk) => `
            <div class="form-group"><label class="form-label" for="ps-${fk}">${esc(t('skills.problemSolving.fields.' + fk))}</label><textarea id="ps-${fk}" name="${fk}" class="form-textarea"></textarea></div>`).join('')}
          <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
        </form>`;
    } else if (st.subTab === 'ei') {
      body = `
        <form class="card" id="form-ei">
          <h2>${esc(t('skills.ei.heading'))}</h2>
          <p>${esc(t('skills.ei.intro'))}</p>
          <div class="grid-3" style="margin-bottom:1rem;">${eiSkillsGrid.map((s) => `<div class="card-soft" style="margin-bottom:0;"><strong>${esc(s.title)}</strong><p style="font-size:0.88rem;margin:0.3rem 0 0;">${esc(s.body)}</p></div>`).join('')}</div>
          <h3>${esc(t('skills.ei.checkinHeading'))}</h3>
          <label class="form-label">${esc(t('skills.ei.selectEmotion'))}</label>
          <div class="flex-row" style="margin-bottom:0.85rem;">
            ${eiEmotionsList.map((emo) => `<button type="button" class="btn btn-sm ${st.eiEmotions.includes(emo) ? 'btn-primary' : 'btn-secondary'}" data-ei-emo="${esc(emo)}">${esc(emo)}</button>`).join('')}
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label" for="ei-tr">${esc(t('skills.ei.triggerLabel'))}</label><input id="ei-tr" name="trigger" class="form-input" /></div>
            <div class="form-group"><label class="form-label" for="ei-bd">${esc(t('skills.ei.bodyLabel'))}</label><input id="ei-bd" name="body" class="form-input" /></div>
          </div>
          <div class="form-group"><label class="form-label" for="ei-nd">${esc(t('skills.ei.needLabel'))}</label><input id="ei-nd" name="need" class="form-input" /></div>
          <div class="form-group">
            <label class="form-label" for="ei-as">${esc(t('skills.ei.assertiveHeading'))}</label>
            <p style="font-size:0.84rem;margin-bottom:0.35rem;">${esc(t('skills.ei.assertiveHint'))}</p>
            <textarea id="ei-as" name="assertive" class="form-textarea"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
        </form>
        <div class="card">
          <h2>${esc(t('skills.ei.roleplayHeading'))}</h2>
          ${eiScenarios.map((sc) => {
            const pIdx = st.roleChoices[sc.id];
            const picked = pIdx !== undefined ? sc.options[pIdx] : null;
            return `
              <div class="card-soft">
                <h3>${esc(sc.title)}</h3>
                <p style="color:var(--text-primary);">${esc(sc.situation)}</p>
                <p style="font-weight:600;font-size:0.88rem;">${esc(t('skills.ei.chooseResponse'))}</p>
                <div style="display:flex;flex-direction:column;gap:0.45rem;">
                  ${sc.options.map((opt, idx) => `<button type="button" class="btn ${pIdx === idx ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start;text-align:left;font-weight:500;" data-ei-role="${esc(sc.id)}:${idx}">${esc(opt.text)}</button>`).join('')}
                </div>
                ${picked ? `<div class="banner-info" style="margin-top:0.75rem;margin-bottom:0;"><strong>${esc(picked.style)}:</strong> ${esc(picked.feedback)}</div>` : ''}
              </div>`;
          }).join('')}
        </div>`;
    } else if (st.subTab === 'library') {
      body = `
        <div class="card">
          <h2>${esc(t('skills.library.heading'))}</h2>
          <p>${esc(t('skills.library.intro'))}</p>
          <div class="flex-row" style="margin-bottom:1rem;">
            ${libraryTopics.map((tp) => `<button type="button" class="btn btn-sm ${st.activeTopicId === tp.id ? 'btn-primary' : 'btn-secondary'}" data-lib-topic="${esc(tp.id)}">${esc(tp.title)}</button>`).join('')}
          </div>
          ${curTopic ? `
            <form class="card-soft" id="form-library">
              <h3>${esc(curTopic.title)}</h3>
              <p><strong>${esc(t('skills.library.lessonLabel'))}:</strong> ${esc(curTopic.lesson)}</p>
              <p><strong>${esc(t('skills.library.exampleLabel'))}:</strong> ${esc(curTopic.example)}</p>
              <p><strong>${esc(t('skills.library.exerciseLabel'))}:</strong> ${esc(curTopic.exercise)}</p>
              <p><strong>${esc(t('skills.library.reflectionLabel'))}:</strong> ${esc(curTopic.reflection)}</p>
              <div class="form-group"><label class="form-label" for="lib-plan">${esc(t('skills.library.actionPlanLabel'))}</label><textarea id="lib-plan" name="actionPlan" class="form-textarea"></textarea></div>
              <button type="submit" class="btn btn-primary">${esc(t('skills.common.saveExercise'))}</button>
            </form>` : ''}
        </div>`;
    } else {
      body = `
        <div class="card">
          <h2>${esc(t('skills.mainTabs.history'))} (${data.skillRecords.length})</h2>
          ${data.skillRecords.length === 0
            ? `<p style="margin:0;">${esc(t('skills.common.noHistory'))}</p>`
            : data.skillRecords.map((rec) => `
                <div class="card-soft flex-between">
                  <div>
                    <div class="flex-row" style="margin-bottom:0.25rem;">
                      <span class="pill pill-teal">${esc(rec.category)}</span>
                      <span class="pill">${esc(rec.date)}</span>
                    </div>
                    <strong>${esc(rec.title)}</strong>
                    ${rec.summary ? `<p style="margin:0.25rem 0 0;font-size:0.9rem;">${esc(rec.summary)}</p>` : ''}
                  </div>
                  <button type="button" class="btn btn-secondary btn-sm" data-sk-del="${esc(rec.id)}">${ICONS.trash}</button>
                </div>`).join('')}
        </div>`;
    }

    return `
      <h1>${esc(t('skills.title'))}</h1>
      <p>${esc(t('skills.subtitle'))}</p>
      <div class="tabs" role="tablist">
        ${SKILL_TABS.map((tb) => `<button type="button" class="tab-btn ${st.subTab === tb ? 'active' : ''}" data-sk-tab="${tb}">${esc(t('skills.mainTabs.' + tb))}</button>`).join('')}
      </div>
      ${body}`;
  }

  function getBreathLabel(app) {
    const st = skillsState;
    if (!st.breathTimerId) return app.t('skills.mindfulness.phases.ready');
    if (st.breathTick < 4) return `${app.t('skills.mindfulness.phases.inhale')} (${4 - st.breathTick})`;
    if (st.breathTick < 8) return `${app.t('skills.mindfulness.phases.hold')} (${8 - st.breathTick})`;
    return `${app.t('skills.mindfulness.phases.exhale')} (${14 - st.breathTick})`;
  }

  function bindSkills(container, app) {
    const DB = global.LifePathDB;
    const st = skillsState;

    const savePractice = async (category, title, summary, details) => {
      await DB.putRecord('skillRecords', {
        id: DB.generateId('skill'),
        date: DB.getTodayISO(),
        category,
        title,
        summary,
        details,
        createdAt: new Date().toISOString()
      });
      app.showToast(app.t('skills.common.practiceSaved'));
      await app.reloadData();
    };

    container.querySelectorAll('[data-sk-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearSkillTimers();
        st.subTab = btn.dataset.skTab;
        app.render();
      });
    });

    // CBT
    const fCbt = container.querySelector('#form-cbt');
    if (fCbt) fCbt.addEventListener('submit', async (e) => {
      e.preventDefault();
      const obj = formToObj(fCbt);
      await savePractice('CBT', app.t('skills.cbt.thoughtRecordHeading'), obj.balancedThought || obj.situation || 'CBT Thought Record', obj);
      fCbt.reset();
    });

    // ACT
    const fAct = container.querySelector('#form-act');
    if (fAct) fAct.addEventListener('submit', async (e) => {
      e.preventDefault();
      const obj = formToObj(fAct);
      await savePractice('ACT', app.t('skills.act.exercises.choicePoint.title'), obj.towardsMove || obj.leaves || 'ACT Practice', obj);
      fAct.reset();
    });

    // DBT Urge Timer + DEAR MAN
    const uToggle = container.querySelector('#btn-urge-toggle');
    if (uToggle) uToggle.addEventListener('click', () => {
      if (st.urgeTimerId) {
        clearInterval(st.urgeTimerId);
        st.urgeTimerId = null;
        uToggle.textContent = app.t('skills.common.startTimer');
      } else {
        if (st.urgeSeconds <= 0) st.urgeSeconds = 180;
        uToggle.textContent = app.t('skills.common.pauseTimer');
        st.urgeTimerId = setInterval(() => {
          st.urgeSeconds = Math.max(0, st.urgeSeconds - 1);
          const clk = document.querySelector('#urge-clock');
          if (clk) clk.textContent = formatMMSS(st.urgeSeconds);
          if (st.urgeSeconds <= 0) {
            clearInterval(st.urgeTimerId);
            st.urgeTimerId = null;
            const b = document.querySelector('#btn-urge-toggle');
            if (b) b.textContent = app.t('skills.common.startTimer');
          }
        }, 1000);
      }
    });
    const uReset = container.querySelector('#btn-urge-reset');
    if (uReset) uReset.addEventListener('click', () => {
      if (st.urgeTimerId) { clearInterval(st.urgeTimerId); st.urgeTimerId = null; }
      st.urgeSeconds = 180;
      const clk = container.querySelector('#urge-clock');
      if (clk) clk.textContent = formatMMSS(180);
      if (uToggle) uToggle.textContent = app.t('skills.common.startTimer');
    });
    const uSave = container.querySelector('#btn-urge-save');
    if (uSave) uSave.addEventListener('click', () => savePractice('DBT', 'Urge Surfing', `Urge Surfing (${formatMMSS(180 - st.urgeSeconds)})`, { secondsCompleted: 180 - st.urgeSeconds }));

    const fDm = container.querySelector('#form-dearman');
    if (fDm) fDm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const obj = formToObj(fDm);
      await savePractice('DBT', 'DEAR MAN Script', obj.assert || obj.describe || 'DEAR MAN Practice', obj);
      fDm.reset();
    });

    // Behavioural Activation
    const baB = container.querySelector('#ba-before');
    const baA = container.querySelector('#ba-after');
    const syncBaDelta = () => {
      const delta = st.baAfter - st.baBefore;
      const dEl = container.querySelector('#ba-delta');
      if (dEl) {
        dEl.textContent = delta >= 0 ? '+' + delta : String(delta);
        dEl.className = 'pill ' + (delta >= 0 ? 'pill-green' : 'pill-amber');
      }
    };
    if (baB) baB.addEventListener('input', (e) => { st.baBefore = Number(e.target.value); container.querySelector('#ba-b-val').textContent = e.target.value + '/10'; syncBaDelta(); });
    if (baA) baA.addEventListener('input', (e) => { st.baAfter = Number(e.target.value); container.querySelector('#ba-a-val').textContent = e.target.value + '/10'; syncBaDelta(); });
    const fBa = container.querySelector('#form-ba');
    if (fBa) fBa.addEventListener('submit', async (e) => {
      e.preventDefault();
      const obj = formToObj(fBa);
      const d = Number(obj.moodAfter) - Number(obj.moodBefore);
      await savePractice('BA', obj.activity || 'Behavioural Activation', `Mood ${obj.moodBefore} → ${obj.moodAfter} (${d >= 0 ? '+' : ''}${d})`, obj);
      fBa.reset();
    });

    // Mindfulness Breathing + Grounding
    const bToggle = container.querySelector('#btn-breath-toggle');
    if (bToggle) bToggle.addEventListener('click', () => {
      const updateCircle = () => {
        const c = document.querySelector('#breath-circle');
        const cyc = document.querySelector('#breath-cycles');
        if (c) {
          c.textContent = getBreathLabel(app);
          c.classList.toggle('expand', Boolean(st.breathTimerId) && st.breathTick < 8);
        }
        if (cyc) cyc.textContent = app.t('skills.mindfulness.cyclesCompleted', { count: st.breathCycles });
      };
      if (st.breathTimerId) {
        clearInterval(st.breathTimerId);
        st.breathTimerId = null;
        bToggle.textContent = app.t('skills.common.startTimer');
        updateCircle();
      } else {
        bToggle.textContent = app.t('skills.common.pauseTimer');
        st.breathTimerId = setInterval(() => {
          st.breathTick = (st.breathTick + 1) % 14;
          if (st.breathTick === 0) st.breathCycles++;
          updateCircle();
        }, 1000);
        updateCircle();
      }
    });
    const bReset = container.querySelector('#btn-breath-reset');
    if (bReset) bReset.addEventListener('click', () => {
      if (st.breathTimerId) { clearInterval(st.breathTimerId); st.breathTimerId = null; }
      st.breathTick = 0; st.breathCycles = 0;
      app.render();
    });
    const bSave = container.querySelector('#btn-breath-save');
    if (bSave) bSave.addEventListener('click', () => savePractice('Mindfulness', 'Paced Breathing 4-4-6', `Completed ${st.breathCycles} cycles`, { cycles: st.breathCycles }));

    const fGr = container.querySelector('#form-grounding');
    if (fGr) fGr.addEventListener('submit', async (e) => {
      e.preventDefault();
      const vals = Object.values(formToObj(fGr)).filter(Boolean);
      await savePractice('Mindfulness', '5-4-3-2-1 Grounding', vals.join(' | ') || 'Completed Grounding', { grounding: vals });
      fGr.reset();
    });

    // Self-Compassion
    const fComp = container.querySelector('#form-compassion');
    if (fComp) fComp.addEventListener('submit', async (e) => {
      e.preventDefault();
      const obj = formToObj(fComp);
      await savePractice('Self-Compassion', 'Inner-Critic Reframer', obj.friend || obj.win || 'Self-Compassion Practice', obj);
      fComp.reset();
    });

    // Problem-Solving
    const fPs = container.querySelector('#form-ps');
    if (fPs) fPs.addEventListener('submit', async (e) => {
      e.preventDefault();
      const obj = formToObj(fPs);
      await savePractice('Problem-Solving', obj.define || 'Problem-Solving Plan', obj.selected || obj.plan || '7-Step Solution', obj);
      fPs.reset();
    });

    // Emotional Intelligence
    container.querySelectorAll('[data-ei-emo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const emo = btn.dataset.eiEmo;
        st.eiEmotions = st.eiEmotions.includes(emo) ? st.eiEmotions.filter((x) => x !== emo) : [...st.eiEmotions, emo];
        app.render();
      });
    });
    const fEi = container.querySelector('#form-ei');
    if (fEi) fEi.addEventListener('submit', async (e) => {
      e.preventDefault();
      const obj = formToObj(fEi);
      await savePractice('EI', 'Emotion & Boundary Check-In', `${st.eiEmotions.join(', ')} — ${obj.need || obj.assertive || ''}`, { emotions: [...st.eiEmotions], ...obj });
      st.eiEmotions = [];
      fEi.reset();
      app.render();
    });
    container.querySelectorAll('[data-ei-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [scId, idxStr] = btn.dataset.eiRole.split(':');
        st.roleChoices[scId] = Number(idxStr);
        app.render();
      });
    });

    // Library
    container.querySelectorAll('[data-lib-topic]').forEach((btn) => {
      btn.addEventListener('click', () => { st.activeTopicId = btn.dataset.libTopic; app.render(); });
    });
    const fLib = container.querySelector('#form-library');
    if (fLib) fLib.addEventListener('submit', async (e) => {
      e.preventDefault();
      const libraryTopics = Array.isArray(app.t('skills.library.topics')) ? app.t('skills.library.topics') : [];
      const cur = libraryTopics.find((x) => x.id === st.activeTopicId) || libraryTopics[0];
      const plan = new FormData(fLib).get('actionPlan') || '';
      await savePractice('Library', cur ? cur.title : 'Growth Library', String(plan) || (cur && cur.exercise) || '', { topicId: st.activeTopicId, actionPlan: String(plan) });
      fLib.reset();
    });

    // History delete
    container.querySelectorAll('[data-sk-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await DB.deleteRecord('skillRecords', btn.dataset.skDel);
        await app.reloadAndRender();
      });
    });
  }

  /* ======================== MODULES 4, 7, 9: JOURNAL, COACH, REVIEWS ======================== */
  function createEmptyJournal(dateISO) {
    const d = dateISO || global.LifePathDB.getTodayISO();
    return {
      id: 'journal_' + d,
      date: d,
      mood: 6,
      energy: 6,
      stress: 4,
      productivity: 6,
      sleepHours: 7,
      activities: [],
      accomplished: '', notAccomplished: '', productiveFactor: '', distractions: '',
      feelings: '', learned: '', grateful: '', improveTomorrow: '', freeText: ''
    };
  }

  const journalState = {
    subTab: 'daily',
    entry: null,
    trendRange: 7,
    coachTopicId: 'procrastination',
    coachStep: 0,
    coachAnswers: {},
    coachComplete: false,
    reviewType: 'weekly'
  };

  function getJournalDraft(app) {
    if (journalState.entry) return journalState.entry;
    const today = global.LifePathDB.getTodayISO();
    const existing = app.data.journals.find((x) => x.date === today);
    journalState.entry = existing ? { ...createEmptyJournal(today), ...existing, activities: [...(existing.activities || [])] } : createEmptyJournal(today);
    return journalState.entry;
  }

  function renderJournal(app) {
    const { t, data } = app;
    const { escapeHtml: esc, renderLineChart, renderBarChart, ICONS } = global.LifePathCharts;
    const jSt = journalState;
    const activitiesList = Array.isArray(t('journal.daily.activities')) ? t('journal.daily.activities') : [];
    const coachTopics = Array.isArray(t('journal.coach.topics')) ? t('journal.coach.topics') : [];
    const activeCoach = coachTopics.find((c) => c.id === jSt.coachTopicId) || coachTopics[0];

    let body = '';
    if (jSt.subTab === 'daily') {
      const e = getJournalDraft(app);
      body = `
        <form class="card" id="form-journal">
          <div class="flex-between" style="margin-bottom:0.75rem;">
            <h2 style="margin:0;">${esc(t('journal.daily.heading'))}</h2>
            <div class="flex-row">
              <label class="form-label" for="j-date" style="margin:0;">${esc(t('journal.daily.dateLabel'))}:</label>
              <input id="j-date" type="date" class="form-input" style="width:auto;" value="${esc(e.date)}" />
            </div>
          </div>
          <div class="grid-2">
            ${['mood', 'energy', 'stress', 'productivity'].map((m) => `
              <div class="form-group">
                <div class="flex-between">
                  <label class="form-label" for="j-${m}" style="margin:0;">${esc(t('journal.daily.' + m))}</label>
                  <span class="range-value" id="jv-${m}">${e[m]}/10</span>
                </div>
                <div class="range-row"><input id="j-${m}" name="${m}" type="range" min="1" max="10" value="${e[m]}" data-j-range="${m}" /></div>
              </div>`).join('')}
          </div>
          <div class="form-group" style="max-width:250px;">
            <label class="form-label" for="j-sleep">${esc(t('journal.daily.sleepHours'))}</label>
            <input id="j-sleep" name="sleepHours" type="number" min="0" max="24" step="0.5" class="form-input" value="${esc(e.sleepHours)}" />
          </div>
          <div class="form-group">
            <label class="form-label">${esc(t('journal.daily.activitiesLabel'))}</label>
            <div class="flex-row">
              ${activitiesList.map((act) => `<button type="button" class="btn btn-sm ${(e.activities || []).includes(act) ? 'btn-primary' : 'btn-secondary'}" data-j-act="${esc(act)}">${(e.activities || []).includes(act) ? '✓ ' : '+ '}${esc(act)}</button>`).join('')}
            </div>
          </div>
          <h3 style="margin-top:0.9rem;">${esc(t('journal.daily.promptsHeading'))}</h3>
          <div class="grid-2">
            ${['accomplished', 'notAccomplished', 'productiveFactor', 'distractions', 'feelings', 'learned', 'grateful', 'improveTomorrow'].map((fk) => `
              <div class="form-group"><label class="form-label" for="jp-${fk}">${esc(t('journal.daily.' + fk))}</label><textarea id="jp-${fk}" name="${fk}" class="form-textarea">${esc(e[fk] || '')}</textarea></div>`).join('')}
          </div>
          <div class="form-group">
            <label class="form-label" for="jp-free">${esc(t('journal.daily.freeText'))}</label>
            <textarea id="jp-free" name="freeText" class="form-textarea" style="min-height:130px;">${esc(e.freeText || '')}</textarea>
          </div>
          <button type="submit" class="btn btn-primary">${esc(t('journal.daily.saveEntry'))}</button>
        </form>`;
    } else if (jSt.subTab === 'history') {
      const trend = [...data.journals].slice(0, jSt.trendRange).reverse();
      const avg = (k) => (trend.length ? (trend.reduce((s, x) => s + (Number(x[k]) || 0), 0) / trend.length).toFixed(1) : '—');
      body = `
        <div class="grid-4" style="margin-bottom:1rem;">
          <div class="stat-tile"><div class="stat-value">${avg('mood')}</div><div class="stat-label">${esc(t('journal.history.avgMood'))}</div></div>
          <div class="stat-tile"><div class="stat-value">${avg('sleepHours')}h</div><div class="stat-label">${esc(t('journal.history.avgSleep'))}</div></div>
          <div class="stat-tile"><div class="stat-value">${avg('stress')}</div><div class="stat-label">${esc(t('journal.history.avgStress'))}</div></div>
          <div class="stat-tile"><div class="stat-value">${avg('productivity')}</div><div class="stat-label">${esc(t('journal.history.avgProductivity'))}</div></div>
        </div>
        <div class="card">
          <div class="flex-between" style="margin-bottom:0.75rem;">
            <h2 style="margin:0;">${esc(t('journal.history.heading'))}</h2>
            <div class="flex-row">
              <button type="button" class="btn btn-sm ${jSt.trendRange === 7 ? 'btn-primary' : 'btn-secondary'}" data-j-range-btn="7">${esc(t('journal.history.range7'))}</button>
              <button type="button" class="btn btn-sm ${jSt.trendRange === 30 ? 'btn-primary' : 'btn-secondary'}" data-j-range-btn="30">${esc(t('journal.history.range30'))}</button>
            </div>
          </div>
          ${trend.length === 0
            ? `<p style="margin:0;">${esc(t('journal.history.empty'))}</p>`
            : `${renderLineChart([
                { name: t('journal.history.moodSeries'), color: '#0d9488', values: trend.map((x) => x.mood) },
                { name: t('journal.history.energySeries'), color: '#0284c7', values: trend.map((x) => x.energy) },
                { name: t('journal.history.stressSeries'), color: '#d97706', values: trend.map((x) => x.stress) }
              ], trend.map((x) => (x.date || '').slice(5)), 10)}
              <h3 style="margin-top:1.2rem;">${esc(t('journal.history.sleepHeading'))}</h3>
              ${renderBarChart(trend.slice(-10).map((x) => ({ label: (x.date || '').slice(5), value: x.sleepHours || 0 })), { maxVal: 12, suffix: 'h', color: 'var(--accent-blue)' })}`}
        </div>
        <div class="card">
          <h2>${esc(t('journal.history.entriesHeading'))} (${data.journals.length})</h2>
          ${data.journals.length === 0
            ? `<p style="margin:0;">${esc(t('journal.history.empty'))}</p>`
            : data.journals.map((item) => `
                <div class="card-soft">
                  <div class="flex-between" style="margin-bottom:0.4rem;">
                    <div class="flex-row">
                      <strong>${esc(item.date)}</strong>
                      <span class="pill pill-teal">${esc(t('journal.history.moodSeries'))}: ${item.mood}/10</span>
                      <span class="pill pill-blue">${esc(t('journal.daily.sleepHours'))}: ${item.sleepHours}h</span>
                      <span class="pill pill-amber">${esc(t('journal.history.stressSeries'))}: ${item.stress}/10</span>
                    </div>
                    <div class="flex-row">
                      <button type="button" class="btn btn-secondary btn-sm" data-j-edit="${esc(item.id)}">${esc(t('journal.history.loadIntoEditor'))}</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-j-del="${esc(item.id)}">${ICONS.trash}</button>
                    </div>
                  </div>
                  ${item.accomplished ? `<p style="font-size:0.9rem;"><strong>✓</strong> ${esc(item.accomplished)}</p>` : ''}
                  ${item.grateful ? `<p style="font-size:0.9rem;"><strong>♥</strong> ${esc(item.grateful)}</p>` : ''}
                  ${item.freeText ? `<p style="font-size:0.9rem;margin-bottom:0;">${esc(item.freeText)}</p>` : ''}
                </div>`).join('')}
        </div>`;
    } else if (jSt.subTab === 'coach') {
      const curStep = activeCoach && activeCoach.steps ? activeCoach.steps[jSt.coachStep] : null;
      body = `
        <div class="card">
          <h2>${esc(t('journal.coach.heading'))}</h2>
          <div class="banner-info"><p style="margin:0;color:var(--text-primary);font-size:0.9rem;">${esc(t('journal.coach.disclaimer'))}</p></div>
          <div class="form-group">
            <label class="form-label">${esc(t('journal.coach.selectTopic'))}</label>
            <div class="flex-row">
              ${coachTopics.map((tp) => `<button type="button" class="btn btn-sm ${jSt.coachTopicId === tp.id ? 'btn-primary' : 'btn-secondary'}" data-coach-topic="${esc(tp.id)}">${esc(tp.title)}</button>`).join('')}
            </div>
          </div>
          ${activeCoach && !jSt.coachComplete && curStep ? `
            <div class="card-soft">
              <div class="flex-between" style="margin-bottom:0.5rem;">
                <strong>${esc(activeCoach.title)}</strong>
                <span class="pill pill-teal">${esc(t('journal.coach.stepLabel', { step: jSt.coachStep + 1 }))}</span>
              </div>
              ${jSt.coachStep === 0 ? `<p>${esc(activeCoach.intro)}</p>` : ''}
              ${jSt.coachStep > 0 && jSt.coachAnswers[jSt.coachStep - 1] ? `<div class="banner-info" style="margin-bottom:0.75rem;"><strong>${esc(t('journal.coach.affirmationLabel'))}:</strong> ${esc(activeCoach.steps[jSt.coachStep - 1].affirm)}</div>` : ''}
              <div class="form-group">
                <label class="form-label" for="coach-ans" style="font-size:1rem;">${esc(curStep.q)}</label>
                <textarea id="coach-ans" class="form-textarea" placeholder="${esc(t('journal.coach.responsePlaceholder'))}">${esc(jSt.coachAnswers[jSt.coachStep] || '')}</textarea>
              </div>
              <div class="flex-between">
                <button type="button" class="btn btn-secondary" id="coach-back" ${jSt.coachStep === 0 ? 'disabled' : ''}>${esc(t('actions.back'))}</button>
                <button type="button" class="btn btn-primary" id="coach-next">${esc(t('journal.coach.nextStep'))}</button>
              </div>
            </div>` : ''}
          ${activeCoach && jSt.coachComplete ? `
            <div class="card-soft">
              <h3>${esc(t('journal.coach.summaryHeading'))}</h3>
              <div class="banner-info">
                <strong>${esc(t('journal.coach.affirmationLabel'))}:</strong> ${esc(activeCoach.steps[activeCoach.steps.length - 1].affirm)}<br/>
                <strong>${esc(t('journal.coach.suggestedSkillLabel'))}:</strong> ${esc(activeCoach.suggestedSkill)}
              </div>
              ${activeCoach.steps.map((s, idx) => `
                <div style="margin-bottom:0.6rem;">
                  <div style="font-size:0.84rem;font-weight:700;color:var(--text-muted);">${esc(s.q)}</div>
                  <div>${esc(jSt.coachAnswers[idx] || '—')}</div>
                </div>`).join('')}
              <div class="flex-row" style="margin-top:1rem;">
                <button type="button" class="btn btn-primary" id="coach-save">${esc(t('journal.coach.saveSession'))}</button>
                <button type="button" class="btn btn-secondary" id="coach-reset">${esc(t('journal.coach.startOver'))}</button>
              </div>
            </div>` : ''}
        </div>`;
    } else {
      const wkFields = ['wentWell', 'difficult', 'habitsMaintained', 'goalsProgressed', 'emotionalChallenges', 'changeNextWeek'];
      const moFields = ['accomplished', 'learnedAboutSelf', 'patterns', 'importantGoals', 'stopDoing', 'startDoing', 'continueDoing'];
      const fields = jSt.reviewType === 'weekly' ? wkFields : moFields;
      body = `
        <form class="card" id="form-review">
          <h2>${esc(t('journal.reviews.heading'))}</h2>
          <div class="flex-row" style="margin-bottom:1rem;">
            <button type="button" class="btn ${jSt.reviewType === 'weekly' ? 'btn-primary' : 'btn-secondary'}" data-rev-type="weekly">${esc(t('journal.reviews.weeklyTab'))}</button>
            <button type="button" class="btn ${jSt.reviewType === 'monthly' ? 'btn-primary' : 'btn-secondary'}" data-rev-type="monthly">${esc(t('journal.reviews.monthlyTab'))}</button>
          </div>
          <div class="form-group">
            <label class="form-label" for="rev-period">${esc(t('journal.reviews.periodLabel'))}</label>
            <input id="rev-period" name="period" class="form-input" value="${esc(global.LifePathDB.getTodayISO())}" />
          </div>
          ${fields.map((fk) => `
            <div class="form-group"><label class="form-label" for="rv-${fk}">${esc(t('journal.reviews.' + jSt.reviewType + '.' + fk))}</label><textarea id="rv-${fk}" name="${fk}" class="form-textarea"></textarea></div>`).join('')}
          <button type="submit" class="btn btn-primary">${esc(t('journal.reviews.saveReview'))}</button>
        </form>
        <div class="card">
          <h2>${esc(t('journal.reviews.pastReviews'))} (${data.reviews.length})</h2>
          ${data.reviews.length === 0
            ? `<p style="margin:0;">${esc(t('journal.reviews.noReviews'))}</p>`
            : data.reviews.map((rev) => `
                <div class="card-soft">
                  <div class="flex-between" style="margin-bottom:0.4rem;">
                    <div class="flex-row">
                      <span class="pill ${rev.type === 'monthly' ? 'pill-blue' : 'pill-teal'}">${rev.type === 'monthly' ? esc(t('journal.reviews.monthlyTab')) : esc(t('journal.reviews.weeklyTab'))}</span>
                      <strong>${esc(rev.period)}</strong>
                    </div>
                    <button type="button" class="btn btn-secondary btn-sm" data-rev-del="${esc(rev.id)}">${ICONS.trash}</button>
                  </div>
                  ${Object.entries(rev.answers || {}).filter(([, v]) => v).map(([k, v]) => `<p style="font-size:0.88rem;margin-bottom:0.3rem;"><strong>${esc(t('journal.reviews.' + rev.type + '.' + k))}</strong> ${esc(v)}</p>`).join('')}
                </div>`).join('')}
        </div>`;
    }

    return `
      <h1>${esc(t('journal.title'))}</h1>
      <p>${esc(t('journal.subtitle'))}</p>
      <div class="tabs" role="tablist">
        ${['daily', 'history', 'coach', 'reviews'].map((tb) => `<button type="button" class="tab-btn ${jSt.subTab === tb ? 'active' : ''}" data-j-tab="${tb}">${esc(t('journal.tabs.' + tb))}</button>`).join('')}
      </div>
      ${body}`;
  }

  function bindJournal(container, app) {
    const DB = global.LifePathDB;
    const jSt = journalState;

    container.querySelectorAll('[data-j-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { jSt.subTab = btn.dataset.jTab; app.render(); });
    });

    // Daily form
    const fJ = container.querySelector('#form-journal');
    if (fJ) {
      const syncJournal = () => {
        const e = getJournalDraft(app);
        const fd = new FormData(fJ);
        fd.forEach((v, k) => {
          e[k] = ['mood', 'energy', 'stress', 'productivity', 'sleepHours'].includes(k) ? Number(v) : String(v);
        });
      };
      const dateInp = container.querySelector('#j-date');
      if (dateInp) dateInp.addEventListener('change', (ev) => {
        const d = ev.target.value;
        const found = app.data.journals.find((x) => x.date === d);
        jSt.entry = found ? { ...createEmptyJournal(d), ...found, activities: [...(found.activities || [])] } : createEmptyJournal(d);
        app.render();
      });
      container.querySelectorAll('[data-j-range]').forEach((r) => {
        r.addEventListener('input', (ev) => {
          const m = r.dataset.jRange;
          getJournalDraft(app)[m] = Number(ev.target.value);
          const lbl = container.querySelector('#jv-' + m);
          if (lbl) lbl.textContent = ev.target.value + '/10';
        });
      });
      container.querySelectorAll('[data-j-act]').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncJournal();
          const e = getJournalDraft(app);
          const act = btn.dataset.jAct;
          e.activities = e.activities.includes(act) ? e.activities.filter((x) => x !== act) : [...e.activities, act];
          app.render();
        });
      });
      fJ.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        syncJournal();
        const e = getJournalDraft(app);
        await DB.putRecord('journal', { ...e, id: e.id || ('journal_' + e.date), createdAt: e.createdAt || new Date().toISOString() });
        app.showToast(app.t('journal.daily.entrySaved'));
        await app.reloadData();
      });
    }

    // History controls
    container.querySelectorAll('[data-j-range-btn]').forEach((btn) => {
      btn.addEventListener('click', () => { jSt.trendRange = Number(btn.dataset.jRangeBtn); app.render(); });
    });
    container.querySelectorAll('[data-j-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = app.data.journals.find((x) => x.id === btn.dataset.jEdit);
        if (!found) return;
        jSt.entry = { ...createEmptyJournal(found.date), ...found, activities: [...(found.activities || [])] };
        jSt.subTab = 'daily';
        app.render();
      });
    });
    container.querySelectorAll('[data-j-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await DB.deleteRecord('journal', btn.dataset.jDel);
        await app.reloadAndRender();
      });
    });

    // Coach controls
    container.querySelectorAll('[data-coach-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        jSt.coachTopicId = btn.dataset.coachTopic;
        jSt.coachStep = 0;
        jSt.coachAnswers = {};
        jSt.coachComplete = false;
        app.render();
      });
    });
    const cAns = container.querySelector('#coach-ans');
    if (cAns) cAns.addEventListener('input', (e) => { jSt.coachAnswers[jSt.coachStep] = e.target.value; });
    const cBack = container.querySelector('#coach-back');
    if (cBack) cBack.addEventListener('click', () => { jSt.coachStep = Math.max(0, jSt.coachStep - 1); app.render(); });
    const cNext = container.querySelector('#coach-next');
    if (cNext) cNext.addEventListener('click', () => {
      const topics = Array.isArray(app.t('journal.coach.topics')) ? app.t('journal.coach.topics') : [];
      const cur = topics.find((c) => c.id === jSt.coachTopicId) || topics[0];
      if (cur && jSt.coachStep < cur.steps.length - 1) jSt.coachStep++;
      else jSt.coachComplete = true;
      app.render();
    });
    const cReset = container.querySelector('#coach-reset');
    if (cReset) cReset.addEventListener('click', () => { jSt.coachStep = 0; jSt.coachAnswers = {}; jSt.coachComplete = false; app.render(); });
    const cSave = container.querySelector('#coach-save');
    if (cSave) cSave.addEventListener('click', async () => {
      const topics = Array.isArray(app.t('journal.coach.topics')) ? app.t('journal.coach.topics') : [];
      const cur = topics.find((c) => c.id === jSt.coachTopicId) || topics[0];
      if (!cur) return;
      const summary = Object.values(jSt.coachAnswers).filter(Boolean).slice(-2).join(' — ');
      await DB.putRecord('skillRecords', {
        id: DB.generateId('coach'),
        date: DB.getTodayISO(),
        category: 'Coach',
        title: cur.title,
        summary: summary || cur.suggestedSkill,
        details: { topicId: cur.id, answers: { ...jSt.coachAnswers } },
        createdAt: new Date().toISOString()
      });
      app.showToast(app.t('journal.coach.sessionSaved'));
      await app.reloadData();
    });

    // Reviews
    container.querySelectorAll('[data-rev-type]').forEach((btn) => {
      btn.addEventListener('click', () => { jSt.reviewType = btn.dataset.revType; app.render(); });
    });
    const fRev = container.querySelector('#form-review');
    if (fRev) fRev.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(fRev);
      const period = String(fd.get('period') || DB.getTodayISO());
      const answers = {};
      fd.forEach((v, k) => { if (k !== 'period') answers[k] = String(v); });
      await DB.putRecord('reviews', {
        id: DB.generateId('review'),
        type: jSt.reviewType,
        period,
        date: DB.getTodayISO(),
        answers,
        createdAt: new Date().toISOString()
      });
      app.showToast(app.t('journal.reviews.reviewSaved'));
      await app.reloadAndRender();
    });
    container.querySelectorAll('[data-rev-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await DB.deleteRecord('reviews', btn.dataset.revDel);
        await app.reloadAndRender();
      });
    });
  }

  /* ======================== MODULE 8: PROGRESS & OFFLINE BILINGUAL REPORT ======================== */
  const progressState = { reportLang: 'en' };

  function buildPrintableReportHTML(app, format) {
    const { data } = app;
    const { escapeHtml: esc, calculateHabitStats, renderLifeWheelRadar } = global.LifePathCharts;
    const WHEEL_KEYS = global.LifePathCore.WHEEL_KEYS;
    const resEn = global.LIFEPATH_LOCALES.en;
    const resAm = global.LIFEPATH_LOCALES.am;
    const today = global.LifePathDB.getTodayISO();

    const lbl = (en, am) => (format === 'en' ? en : format === 'am' ? am : `${en} / ${am}`);
    const completedGoals = data.goals.filter((g) => g.status === 'completed').length;
    const avgMood = data.journals.length ? (data.journals.reduce((s, x) => s + (Number(x.mood) || 0), 0) / data.journals.length).toFixed(1) : '—';
    const avgSleep = data.journals.length ? (data.journals.reduce((s, x) => s + (Number(x.sleepHours) || 0), 0) / data.journals.length).toFixed(1) : '—';

    const topVals = (data.profiles.values_profile && data.profiles.values_profile.topFive) || [];
    const latestW = data.lifeWheel[0];
    const radarSvg = latestW
      ? renderLifeWheelRadar(WHEEL_KEYS.map((k) => ({
          key: k,
          label: format === 'am' ? resAm.goals.discover.lifeWheel.areas[k] : resEn.goals.discover.lifeWheel.areas[k],
          value: Number(latestW.scores && latestW.scores[k]) || 0
        })), null, 320)
      : '';

    return `
      <div class="report-banner">
        <h1 style="margin:0;color:#fff;font-size:16pt;">${esc(lbl('LifePath – Personal Growth & Wellbeing Report', 'ላይፍፓዝ – የግል ዕድገት እና የስነ-ልቦና ደህንነት ሪፖርት'))}</h1>
        <p style="margin:4px 0 0;color:#e0f2fe;font-size:10pt;">${data.settings.userName ? esc(data.settings.userName) + ' | ' : ''}${today} | © 2026 Dr. Yohanis Ewunetu</p>
      </div>
      <div class="report-section">
        <h2>${esc(lbl('1. Overall Progress Summary', '1. አጠቃላይ የዕድገት ማጠቃለያ'))}</h2>
        <p>${esc(lbl(`Goals: ${data.goals.length} (${completedGoals} completed) | Habits: ${data.habits.length} | Journal Entries: ${data.journals.length}`, `ግቦች፦ ${data.goals.length} (${completedGoals} የተጠናቀቁ) | ልማዶች፦ ${data.habits.length} | ዕለታዊ ማስታወሻዎች፦ ${data.journals.length}`))}</p>
        <p>${esc(lbl(`Average Mood: ${avgMood}/10 | Average Sleep: ${avgSleep}h | Psychological Exercises: ${data.skillRecords.length} | Reviews: ${data.reviews.length}`, `አማካይ ስሜት፦ ${avgMood}/10 | አማካይ እንቅልፍ፦ ${avgSleep} ሰዓት | የተለማመዷቸው ክህሎቶች፦ ${data.skillRecords.length} | ግምገማዎች፦ ${data.reviews.length}`))}</p>
      </div>
      <div class="report-section">
        <h2>${esc(lbl('2. Top Personal Values', '2. ዋና የግል እሴቶች'))}</h2>
        ${topVals.length === 0
          ? `<p>${esc(lbl('No ranked values saved yet.', 'ገና የተመረጡ ዋና እሴቶች የሉም።'))}</p>`
          : `<ol>${topVals.map((vk) => `<li>${esc(lbl(resEn.goals.discover.values.list[vk] || vk, resAm.goals.discover.values.list[vk] || vk))}</li>`).join('')}</ol>`}
      </div>
      <div class="report-section">
        <h2>${esc(lbl('3. Life Wheel Assessment', '3. የሕይወት ጎማ ግምገማ'))}</h2>
        ${latestW
          ? `<p><strong>${esc(latestW.date)}</strong></p>${radarSvg}<ul>${WHEEL_KEYS.map((k) => `<li>${esc(lbl(resEn.goals.discover.lifeWheel.areas[k], resAm.goals.discover.lifeWheel.areas[k]))}: <strong>${latestW.scores && latestW.scores[k] || 0}/10</strong></li>`).join('')}</ul>`
          : `<p>${esc(lbl('No Life Wheel snapshot saved yet.', 'ገና የሕይወት ጎማ ግምገማ አልተመዘገበም።'))}</p>`}
      </div>
      <div class="report-section">
        <h2>${esc(lbl('4. Goals Progress', '4. የግቦች ዕድገት'))}</h2>
        ${data.goals.length === 0
          ? `<p>${esc(lbl('No goals recorded yet.', 'ገና የተመዘገበ ግብ የለም።'))}</p>`
          : `<ul>${data.goals.map((g) => `<li><strong>${esc(g.title)}</strong> — ${Number(g.progress) || 0}% (${esc(g.status)})${g.deadline ? ' | ' + esc(g.deadline) : ''}</li>`).join('')}</ul>`}
      </div>
      <div class="report-section">
        <h2>${esc(lbl('5. Habits & 30-Day Consistency', '5. ልማዶች እና የ30 ቀን ቀጣይነት'))}</h2>
        ${data.habits.length === 0
          ? `<p>${esc(lbl('No habits tracked yet.', 'ገና የተመዘገበ ልማድ የለም።'))}</p>`
          : `<ul>${data.habits.map((h) => { const s = calculateHabitStats(h); return `<li><strong>${esc(h.title)}</strong> — ${s.rate30}% (30d) | Streak: ${s.currentStreak}d | Best: ${s.bestStreak}d</li>`; }).join('')}</ul>`}
      </div>
      <p style="font-size:8.5pt;color:#6c828c;margin-top:18px;border-top:1px solid #dce6e9;padding-top:8px;">
        ${esc(lbl('Educational Self-Help Notice: LifePath does not provide psychiatric diagnosis, medication advice, or emergency monitoring.', 'ማሳሰቢያ፦ ላይፍፓዝ የራስ-አገዝ ትምህርታዊ መሣሪያ እንጂ የባለሙያ የስነ-ልቦና ሕክምና ወይም የድንገተኛ አደጋ ክትትል ምትክ አይደለም።'))}
      </p>`;
  }

  function renderProgress(app) {
    const { t, data } = app;
    const { escapeHtml: esc, calculateHabitStats, getLastNDates, renderLifeWheelRadar, renderBarChart, renderLineChart, ICONS } = global.LifePathCharts;
    const WHEEL_KEYS = global.LifePathCore.WHEEL_KEYS;
    const today = global.LifePathDB.getTodayISO();
    const last7 = getLastNDates(7).map((d) => d.iso);
    const last30 = getLastNDates(30).map((d) => d.iso);

    const hStats = data.habits.map((h) => ({ habit: h, stats: calculateHabitStats(h) }));
    const doneToday = data.habits.filter((h) => h.logs && h.logs[today] === 'done').length;
    const dailyRate = data.habits.length ? Math.round((doneToday / data.habits.length) * 100) : 0;
    const done7 = data.habits.reduce((s, h) => s + last7.filter((d) => h.logs && h.logs[d] === 'done').length, 0);
    const done30 = data.habits.reduce((s, h) => s + last30.filter((d) => h.logs && h.logs[d] === 'done').length, 0);
    const weeklyRate = data.habits.length ? Math.round((done7 / (data.habits.length * 7)) * 100) : 0;
    const monthlyRate = data.habits.length ? Math.round((done30 / (data.habits.length * 30)) * 100) : 0;
    const longestStreak = hStats.reduce((m, x) => Math.max(m, x.stats.bestStreak), 0);
    const completedGoals = data.goals.filter((g) => g.status === 'completed').length;

    const j7 = data.journals.slice(0, 7);
    const j30 = data.journals.slice(0, 30);
    const avgOf = (arr, k) => (arr.length ? (arr.reduce((s, x) => s + (Number(x[k]) || 0), 0) / arr.length).toFixed(1) : '—');
    const trend = [...j30].slice(0, 14).reverse();

    const latestW = data.lifeWheel[0];
    const oldestW = data.lifeWheel.length > 1 ? data.lifeWheel[data.lifeWheel.length - 1] : null;
    const radarItems = latestW ? WHEEL_KEYS.map((k) => ({ key: k, label: t('goals.discover.lifeWheel.areas.' + k), value: Number(latestW.scores && latestW.scores[k]) || 0 })) : [];
    const compItems = oldestW ? WHEEL_KEYS.map((k) => ({ key: k, label: t('goals.discover.lifeWheel.areas.' + k), value: Number(oldestW.scores && oldestW.scores[k]) || 0 })) : null;

    return `
      <h1>${esc(t('progress.title'))}</h1>
      <p>${esc(t('progress.subtitle'))}</p>

      <section class="grid-4" style="margin-bottom:1rem;">
        <div class="stat-tile"><div class="stat-value">${dailyRate}%</div><div class="stat-label">${esc(t('progress.dailyRate'))}</div></div>
        <div class="stat-tile"><div class="stat-value">${weeklyRate}%</div><div class="stat-label">${esc(t('progress.weeklyRate'))}</div></div>
        <div class="stat-tile"><div class="stat-value">${monthlyRate}%</div><div class="stat-label">${esc(t('progress.monthlyRate'))}</div></div>
        <div class="stat-tile"><div class="stat-value">${completedGoals}/${data.goals.length}</div><div class="stat-label">${esc(t('progress.goalsCompleted'))}</div></div>
      </section>

      <section class="grid-4" style="margin-bottom:1rem;">
        <div class="stat-tile"><div class="stat-value">${longestStreak}d</div><div class="stat-label">${esc(t('progress.longestStreak'))}</div></div>
        <div class="stat-tile"><div class="stat-value">${data.journals.length}</div><div class="stat-label">${esc(t('progress.journalCount'))}</div></div>
        <div class="stat-tile"><div class="stat-value">${data.skillRecords.length}</div><div class="stat-label">${esc(t('progress.skillsCount'))}</div></div>
        <div class="stat-tile"><div class="stat-value">${data.reviews.length}</div><div class="stat-label">${esc(t('progress.reviewsCount'))}</div></div>
      </section>

      <section class="card">
        <h2>${esc(t('progress.comparisonHeading'))}</h2>
        <div class="grid-2">
          <div class="card-soft" style="margin-bottom:0;">
            <h3>${esc(t('progress.last7'))}</h3>
            <p style="margin-bottom:0.3rem;">${esc(t('progress.habitCompletions'))}: <strong>${done7} (${weeklyRate}%)</strong></p>
            <p style="margin-bottom:0.3rem;">${esc(t('progress.avgMood'))}: <strong>${avgOf(j7, 'mood')}/10</strong></p>
            <p style="margin-bottom:0.3rem;">${esc(t('progress.avgSleep'))}: <strong>${avgOf(j7, 'sleepHours')}h</strong></p>
            <p style="margin-bottom:0;">${esc(t('progress.avgStress'))}: <strong>${avgOf(j7, 'stress')}/10</strong></p>
          </div>
          <div class="card-soft" style="margin-bottom:0;">
            <h3>${esc(t('progress.last30'))}</h3>
            <p style="margin-bottom:0.3rem;">${esc(t('progress.habitCompletions'))}: <strong>${done30} (${monthlyRate}%)</strong></p>
            <p style="margin-bottom:0.3rem;">${esc(t('progress.avgMood'))}: <strong>${avgOf(j30, 'mood')}/10</strong></p>
            <p style="margin-bottom:0.3rem;">${esc(t('progress.avgSleep'))}: <strong>${avgOf(j30, 'sleepHours')}h</strong></p>
            <p style="margin-bottom:0;">${esc(t('progress.avgStress'))}: <strong>${avgOf(j30, 'stress')}/10</strong></p>
          </div>
        </div>
      </section>

      <div class="grid-2">
        <div class="card">
          <h2>${esc(t('progress.charts.habitCompletion'))}</h2>
          ${hStats.length === 0 ? `<p style="margin:0;">${esc(t('progress.charts.noHabitData'))}</p>` : renderBarChart(hStats.slice(0, 8).map(({ habit, stats }) => ({ label: habit.title, value: stats.rate30 })), { maxVal: 100, suffix: '%' })}
        </div>
        <div class="card">
          <h2>${esc(t('progress.charts.goalProgress'))}</h2>
          ${data.goals.length === 0 ? `<p style="margin:0;">${esc(t('progress.charts.noGoalData'))}</p>` : renderBarChart(data.goals.slice(0, 8).map((g) => ({ label: g.title, value: Number(g.progress) || 0 })), { maxVal: 100, suffix: '%', color: 'var(--accent-green)' })}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>${esc(t('progress.charts.moodTrends'))}</h2>
          ${trend.length === 0 ? `<p style="margin:0;">${esc(t('progress.charts.noJournalData'))}</p>` : renderLineChart([
            { name: t('journal.history.moodSeries'), color: '#0d9488', values: trend.map((x) => x.mood) },
            { name: t('journal.history.energySeries'), color: '#0284c7', values: trend.map((x) => x.energy) },
            { name: t('journal.history.stressSeries'), color: '#d97706', values: trend.map((x) => x.stress) }
          ], trend.map((x) => (x.date || '').slice(5)), 10)}
        </div>
        <div class="card">
          <h2>${esc(t('progress.charts.lifeWheel'))}</h2>
          ${radarItems.length === 0 ? `<p style="margin:0;">${esc(t('progress.charts.noWheelData'))}</p>` : renderLifeWheelRadar(radarItems, compItems, 340)}
        </div>
      </div>

      <section class="card no-print">
        <h2>${esc(t('progress.report.heading'))}</h2>
        <p>${esc(t('progress.report.printTip'))}</p>
        <div class="flex-row">
          <select id="rep-lang" class="form-select" style="max-width:260px;" aria-label="${esc(t('progress.report.formatLabel'))}">
            <option value="en" ${progressState.reportLang === 'en' ? 'selected' : ''}>${esc(t('progress.report.langEn'))}</option>
            <option value="am" ${progressState.reportLang === 'am' ? 'selected' : ''}>${esc(t('progress.report.langAm'))}</option>
            <option value="bilingual" ${progressState.reportLang === 'bilingual' ? 'selected' : ''}>${esc(t('progress.report.langBi'))}</option>
          </select>
          <button type="button" class="btn btn-primary" id="btn-print-pdf">${ICONS.download} ${esc(t('actions.printReport'))}</button>
          <button type="button" class="btn btn-secondary" id="btn-dl-html">${ICONS.download} ${esc(t('actions.downloadHtmlReport'))}</button>
        </div>
      </section>`;
  }

  function bindProgress(container, app) {
    const sel = container.querySelector('#rep-lang');
    if (sel) sel.addEventListener('change', (e) => { progressState.reportLang = e.target.value; });

    const printBtn = container.querySelector('#btn-print-pdf');
    if (printBtn) printBtn.addEventListener('click', () => {
      const printRoot = document.getElementById('print-report-root');
      if (printRoot) printRoot.innerHTML = buildPrintableReportHTML(app, progressState.reportLang);
      window.print();
    });

    const htmlBtn = container.querySelector('#btn-dl-html');
    if (htmlBtn) htmlBtn.addEventListener('click', () => {
      const body = buildPrintableReportHTML(app, progressState.reportLang);
      const docHtml = `<!DOCTYPE html><html lang="${progressState.reportLang === 'am' ? 'am' : 'en'}"><head><meta charset="UTF-8"/><title>LifePath Progress Report</title><style>body{font-family:'Noto Sans Ethiopic',Arial,sans-serif;max-width:820px;margin:24px auto;padding:0 16px;color:#142228;line-height:1.65;}.report-banner{background:#0d9488;color:#fff;padding:18px;border-radius:12px;margin-bottom:18px;}.report-section{margin-bottom:18px;}.report-section h2{color:#0f766e;border-bottom:1.5px solid #0d9488;padding-bottom:4px;}</style></head><body>${body}</body></html>`;
      app.triggerDownload(docHtml, `LifePath-Report-${progressState.reportLang}-${global.LifePathDB.getTodayISO()}.html`, 'text/html;charset=utf-8');
      app.showToast(app.t('progress.report.htmlSuccess'));
    });
  }

  /* ======================== SETTINGS, SAFETY & ABOUT ======================== */
  const settingsState = { csvTarget: 'habits', confirmDelete: false };

  function renderSettings(app) {
    const { t, data } = app;
    const { escapeHtml: esc, ICONS } = global.LifePathCharts;
    return `
      <h1>${esc(t('settings.title'))}</h1>
      <div class="grid-2">
        <div class="card">
          <h2 class="flex-row">${ICONS.globe} ${esc(t('settings.language'))}</h2>
          <p>${esc(t('settings.languageNote'))}</p>
          <div class="flex-row">
            <button type="button" class="btn ${app.lang === 'en' ? 'btn-primary' : 'btn-secondary'}" data-set-lang="en">English</button>
            <button type="button" class="btn ${app.lang === 'am' ? 'btn-primary' : 'btn-secondary'}" data-set-lang="am">አማርኛ (Amharic)</button>
          </div>
        </div>
        <div class="card">
          <h2 class="flex-row">${app.theme === 'light' ? ICONS.sun : ICONS.moon} ${esc(t('settings.appearance'))}</h2>
          <div class="flex-row" style="margin-bottom:1rem;">
            <button type="button" class="btn ${app.theme === 'light' ? 'btn-primary' : 'btn-secondary'}" data-set-theme="light">${ICONS.sun} ${esc(t('settings.lightMode'))}</button>
            <button type="button" class="btn ${app.theme === 'dark' ? 'btn-primary' : 'btn-secondary'}" data-set-theme="dark">${ICONS.moon} ${esc(t('settings.darkMode'))}</button>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="set-uname">${esc(t('settings.profile'))}</label>
            <div class="flex-row">
              <input id="set-uname" class="form-input" style="flex:1;" value="${esc(data.settings.userName || '')}" placeholder="${esc(t('onboarding.namePlaceholder'))}" />
              <button type="button" class="btn btn-primary" id="btn-save-name">${esc(t('actions.save'))}</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <h2>${esc(t('settings.dataManagement'))}</h2>
        <p>${esc(t('settings.dataNote'))}</p>
        <div class="banner-info"><p style="margin:0;color:var(--text-primary);font-size:0.88rem;">${esc(t('settings.installHint'))}</p></div>
        <div class="flex-row" style="margin-bottom:1rem;">
          <button type="button" class="btn btn-primary" id="btn-exp-json">${ICONS.download} ${esc(t('actions.exportJson'))}</button>
          <button type="button" class="btn btn-secondary" id="btn-imp-json">${ICONS.upload} ${esc(t('actions.importJson'))}</button>
          <input type="file" id="inp-imp-json" accept="application/json" style="display:none;" />
          <button type="button" class="btn btn-secondary" id="btn-rerun-onb">${esc(t('actions.rerunOnboarding'))}</button>
        </div>

        <div class="card-soft">
          <label class="form-label" for="sel-csv">${esc(t('settings.csvTarget'))}</label>
          <div class="flex-row">
            <select id="sel-csv" class="form-select" style="max-width:260px;">
              <option value="habits" ${settingsState.csvTarget === 'habits' ? 'selected' : ''}>${esc(t('nav.habits'))}</option>
              <option value="goals" ${settingsState.csvTarget === 'goals' ? 'selected' : ''}>${esc(t('nav.goals'))}</option>
              <option value="journal" ${settingsState.csvTarget === 'journal' ? 'selected' : ''}>${esc(t('nav.journal'))}</option>
              <option value="lifeWheel" ${settingsState.csvTarget === 'lifeWheel' ? 'selected' : ''}>${esc(t('nav.discover'))}</option>
              <option value="skillRecords" ${settingsState.csvTarget === 'skillRecords' ? 'selected' : ''}>${esc(t('nav.skills'))}</option>
              <option value="reviews" ${settingsState.csvTarget === 'reviews' ? 'selected' : ''}>${esc(t('nav.progress'))}</option>
            </select>
            <button type="button" class="btn btn-secondary" id="btn-exp-csv">${ICONS.download} ${esc(t('actions.exportCsv'))}</button>
          </div>
        </div>

        <div style="margin-top:1rem;">
          ${!settingsState.confirmDelete
            ? `<button type="button" class="btn btn-danger" id="btn-ask-del">${ICONS.trash} ${esc(t('actions.deleteAll'))}</button>`
            : `<div class="banner-safety">
                <h3>${esc(t('settings.deleteConfirmTitle'))}</h3>
                <p style="color:var(--text-primary);">${esc(t('settings.deleteConfirmBody'))}</p>
                <div class="flex-row">
                  <button type="button" class="btn btn-danger" id="btn-do-del">${esc(t('settings.deleteConfirmButton'))}</button>
                  <button type="button" class="btn btn-secondary" id="btn-cancel-del">${esc(t('actions.cancel'))}</button>
                </div>
              </div>`}
        </div>
      </div>

      <div class="card">
        <div class="flex-between" style="margin-bottom:0.6rem;">
          <h2 class="flex-row" style="margin:0;">${ICONS.shield} ${esc(t('settings.safetyTitle'))}</h2>
          <button type="button" class="btn btn-outline btn-sm" id="btn-open-safety-2">${esc(t('actions.safetySupport'))}</button>
        </div>
        <p>${esc(t('safety.educationalNotice'))}</p>
        <p style="margin-bottom:0;">${esc(t('settings.privacyGuarantee'))}</p>
      </div>

      <div class="card">
        <h2>${esc(t('settings.aboutTitle'))}</h2>
        <p><strong>${esc(t('app.fullName'))}</strong> — v${esc(t('app.version'))}</p>
        <p>${esc(t('settings.aboutDesc'))}</p>
        <p style="margin-bottom:0.25rem;"><strong>${esc(t('app.developer'))}</strong></p>
        <p style="margin-bottom:0;color:var(--text-muted);">${esc(t('app.copyright'))}</p>
      </div>`;
  }

  function bindSettings(container, app) {
    const DB = global.LifePathDB;
    container.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => app.setLanguage(b.dataset.setLang)));
    container.querySelectorAll('[data-set-theme]').forEach((b) => b.addEventListener('click', () => app.setTheme(b.dataset.setTheme)));

    const saveName = container.querySelector('#btn-save-name');
    if (saveName) saveName.addEventListener('click', async () => {
      const val = container.querySelector('#set-uname').value.trim();
      await DB.saveAppSettings({ userName: val });
      app.showToast(app.t('actions.saved'));
      await app.reloadAndRender();
    });

    const expJson = container.querySelector('#btn-exp-json');
    if (expJson) expJson.addEventListener('click', async () => {
      const payload = await DB.exportAllJSON();
      app.triggerDownload(JSON.stringify(payload, null, 2), `LifePath-Backup-${DB.getTodayISO()}.json`, 'application/json');
      app.showToast(app.t('settings.backupSuccess'));
    });

    const impBtn = container.querySelector('#btn-imp-json');
    const impFile = container.querySelector('#inp-imp-json');
    if (impBtn && impFile) {
      impBtn.addEventListener('click', () => impFile.click());
      impFile.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const parsed = JSON.parse(await file.text());
          await DB.importAllJSON(parsed);
          app.showToast(app.t('settings.restoreSuccess'));
          journalState.entry = null;
          await app.reloadAndRender();
        } catch (err) {
          app.showToast(app.t('settings.restoreError'));
        }
        e.target.value = '';
      });
    }

    const csvSel = container.querySelector('#sel-csv');
    if (csvSel) csvSel.addEventListener('change', (e) => { settingsState.csvTarget = e.target.value; });
    const csvBtn = container.querySelector('#btn-exp-csv');
    if (csvBtn) csvBtn.addEventListener('click', async () => {
      const csv = await DB.exportDatasetCSV(settingsState.csvTarget);
      app.triggerDownload(csv, `LifePath-${settingsState.csvTarget}-${DB.getTodayISO()}.csv`, 'text/csv;charset=utf-8');
      app.showToast(app.t('settings.csvSuccess'));
    });

    const rerunBtn = container.querySelector('#btn-rerun-onb');
    if (rerunBtn) rerunBtn.addEventListener('click', () => { app.showOnboarding = true; app.render(); });

    const askDel = container.querySelector('#btn-ask-del');
    if (askDel) askDel.addEventListener('click', () => { settingsState.confirmDelete = true; app.render(); });
    const cancelDel = container.querySelector('#btn-cancel-del');
    if (cancelDel) cancelDel.addEventListener('click', () => { settingsState.confirmDelete = false; app.render(); });
    const doDel = container.querySelector('#btn-do-del');
    if (doDel) doDel.addEventListener('click', async () => {
      await DB.clearAllData();
      settingsState.confirmDelete = false;
      journalState.entry = null;
      app.showToast(app.t('settings.deleteSuccess'));
      await app.reloadAndRender();
    });

    const openSaf = container.querySelector('#btn-open-safety-2');
    if (openSaf) openSaf.addEventListener('click', () => app.openSafetyModal());
  }

  global.LifePathWellbeing = {
    journalState,
    progressState,
    clearSkillTimers,
    renderSkills,
    bindSkills,
    renderJournal,
    bindJournal,
    renderProgress,
    bindProgress,
    renderSettings,
    bindSettings
  };
})(window);
