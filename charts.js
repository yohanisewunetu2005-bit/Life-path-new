/**
 * LifePath Offline SVG Charts, Icons & Habit Metrics Utilities
 * Zero external runtime dependencies | © 2026 Dr. Yohanis Ewunetu
 */
(function (global) {
  'use strict';

  function escapeHtml(val) {
    return String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getLastNDates(n) {
    const arr = [];
    const now = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      arr.push({ iso: formatDateISO(d), dayOfWeek: d.getDay(), dayNum: d.getDate() });
    }
    return arr;
  }

  function getMonthDates(year, monthIndex) {
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    const days = [];
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dt = new Date(year, monthIndex, d);
      days.push({ iso: formatDateISO(dt), dayNum: d, dayOfWeek: dt.getDay() });
    }
    return { firstWeekday: firstDay.getDay(), days };
  }

  function calculateHabitStats(habit) {
    const logs = (habit && habit.logs) || {};
    const today = new Date();
    let currentStreak = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = formatDateISO(d);
      if (logs[iso] === 'done') {
        currentStreak++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }

    const doneDates = Object.keys(logs).filter((k) => logs[k] === 'done').sort();
    let bestStreak = 0;
    let run = 0;
    let prevTime = null;
    doneDates.forEach((iso) => {
      const t = new Date(iso + 'T00:00:00').getTime();
      if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
        run++;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prevTime = t;
    });

    const last7 = getLastNDates(7);
    const last30 = getLastNDates(30);
    const done7 = last7.filter((d) => logs[d.iso] === 'done').length;
    const done30 = last30.filter((d) => logs[d.iso] === 'done').length;
    const totalDone = doneDates.length;
    const totalMissed = Object.values(logs).filter((v) => v === 'missed').length;

    return {
      currentStreak,
      bestStreak,
      rate7: Math.round((done7 / 7) * 100),
      rate30: Math.round((done30 / 30) * 100),
      totalDone,
      totalMissed
    };
  }

  function renderLifeWheelRadar(items, compareItems, size) {
    const sz = size || 350;
    const cx = sz / 2;
    const cy = sz / 2;
    const radius = sz * 0.33;
    const count = items.length || 10;
    const levels = [2, 4, 6, 8, 10];

    const getPoint = (index, value) => {
      const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
      const r = (Math.max(0, Math.min(10, Number(value) || 0)) / 10) * radius;
      return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
    };

    const getLabelPoint = (index) => {
      const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
      const r = radius + 28;
      return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
    };

    let svg = `<div style="width:100%;max-width:460px;margin:0 auto;">`;
    svg += `<svg viewBox="0 0 ${sz} ${sz}" style="width:100%;height:auto;overflow:visible;display:block;" role="img" aria-label="Life Wheel Radar Chart">`;

    levels.forEach((lvl) => {
      const pts = [];
      for (let i = 0; i < count; i++) {
        const p = getPoint(i, lvl);
        pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      svg += `<polygon points="${pts.join(' ')}" fill="none" stroke="var(--border-subtle)" stroke-width="${lvl === 10 ? 1.4 : 0.9}" ${lvl === 10 ? '' : 'stroke-dasharray="3 3"'} />`;
    });

    items.forEach((item, i) => {
      const o = getPoint(i, 10);
      svg += `<line x1="${cx}" y1="${cy}" x2="${o.x.toFixed(1)}" y2="${o.y.toFixed(1)}" stroke="var(--border-subtle)" stroke-width="0.9" />`;
    });

    if (compareItems && compareItems.length) {
      const cpts = compareItems.map((it, i) => {
        const p = getPoint(i, it.value);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ');
      svg += `<polygon points="${cpts}" fill="rgba(2,132,199,0.14)" stroke="var(--accent-blue)" stroke-width="1.6" stroke-dasharray="4 3" />`;
    }

    const polyPts = items.map((it, i) => {
      const p = getPoint(i, it.value);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');
    svg += `<polygon points="${polyPts}" fill="rgba(13,148,136,0.25)" stroke="var(--accent-teal)" stroke-width="2.4" />`;

    items.forEach((item, i) => {
      const p = getPoint(i, item.value);
      const lp = getLabelPoint(i);
      const anchor = Math.abs(lp.x - cx) < 12 ? 'middle' : lp.x > cx ? 'start' : 'end';
      const shortLbl = item.label.length > 17 ? item.label.slice(0, 16) + '…' : item.label;
      svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2" fill="var(--accent-teal)" stroke="#fff" stroke-width="1.4"><title>${escapeHtml(item.label)}: ${item.value}/10</title></circle>`;
      svg += `<text x="${lp.x.toFixed(1)}" y="${lp.y.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="10" font-weight="600" fill="var(--text-secondary)">${escapeHtml(shortLbl)} (${item.value})</text>`;
    });

    svg += `</svg></div>`;
    return svg;
  }

  function renderBarChart(data, opts) {
    if (!data || !data.length) return '';
    const o = opts || {};
    const height = o.height || 190;
    const color = o.color || 'var(--accent-teal)';
    const suffix = o.suffix !== undefined ? o.suffix : '%';
    const maxVal = Math.max(o.maxVal || 100, ...data.map((d) => Number(d.value) || 0), 1);
    const width = 520;
    const padL = 36, padR = 16, padT = 18, padB = 34;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const barSlot = chartW / data.length;
    const barW = Math.min(34, Math.max(10, barSlot * 0.58));

    let svg = `<svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block;" role="img">`;
    [0, 0.5, 1].forEach((frac) => {
      const y = padT + chartH * (1 - frac);
      svg += `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="var(--border-subtle)" stroke-dasharray="3 3" />`;
      svg += `<text x="${padL - 6}" y="${y + 3}" font-size="10" text-anchor="end" fill="var(--text-muted)">${Math.round(maxVal * frac)}</text>`;
    });

    data.forEach((d, i) => {
      const val = Math.max(0, Number(d.value) || 0);
      const h = (val / maxVal) * chartH;
      const x = padL + i * barSlot + (barSlot - barW) / 2;
      const y = padT + chartH - h;
      svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="5" fill="${d.color || color}"><title>${escapeHtml(d.label)}: ${val}${escapeHtml(suffix)}</title></rect>`;
      svg += `<text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(12, y - 4).toFixed(1)}" font-size="9.5" text-anchor="middle" fill="var(--text-secondary)" font-weight="600">${val}${escapeHtml(suffix)}</text>`;
      svg += `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 12}" font-size="9.5" text-anchor="middle" fill="var(--text-muted)">${escapeHtml(String(d.label).slice(0, 10))}</text>`;
    });
    svg += `</svg>`;
    return svg;
  }

  function renderLineChart(series, labels, maxVal) {
    if (!labels || !labels.length || !series || !series.length) return '';
    const height = 200;
    const width = 540;
    const padL = 34, padR = 18, padT = 18, padB = 34;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const maxV = maxVal || 10;
    const stepX = labels.length > 1 ? chartW / (labels.length - 1) : 0;

    let html = `<div><svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block;" role="img">`;
    [0, 0.5, 1].forEach((frac) => {
      const y = padT + chartH * (1 - frac);
      html += `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="var(--border-subtle)" stroke-dasharray="3 3" />`;
      html += `<text x="${padL - 6}" y="${y + 3}" font-size="10" text-anchor="end" fill="var(--text-muted)">${Math.round(maxV * frac)}</text>`;
    });

    series.forEach((s) => {
      const pts = s.values.map((v, idx) => {
        const x = labels.length > 1 ? padL + idx * stepX : padL + chartW / 2;
        const y = padT + chartH - (Math.max(0, Math.min(maxV, Number(v) || 0)) / maxV) * chartH;
        return { x, y, v };
      });
      if (pts.length > 1) {
        const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        html += `<polyline fill="none" stroke="${s.color}" stroke-width="2.4" points="${poly}" stroke-linecap="round" stroke-linejoin="round" />`;
      }
      pts.forEach((p, idx) => {
        html += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.8" fill="${s.color}" stroke="#fff" stroke-width="1.2"><title>${escapeHtml(s.name)} (${escapeHtml(labels[idx])}): ${p.v}</title></circle>`;
      });
    });

    labels.forEach((lbl, idx) => {
      if (labels.length > 8 && idx % Math.ceil(labels.length / 7) !== 0 && idx !== labels.length - 1) return;
      const x = labels.length > 1 ? padL + idx * stepX : padL + chartW / 2;
      html += `<text x="${x.toFixed(1)}" y="${height - 10}" font-size="9.5" text-anchor="middle" fill="var(--text-muted)">${escapeHtml(lbl)}</text>`;
    });

    html += `</svg><div class="flex-row" style="justify-content:center;margin-top:0.4rem;">`;
    series.forEach((s) => {
      html += `<span class="pill"><span style="width:10px;height:10px;border-radius:50%;background:${s.color};display:inline-block;"></span>${escapeHtml(s.name)}</span>`;
    });
    html += `</div></div>`;
    return html;
  }

  const ICONS = {
    home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
    discover: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    goals: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    habits: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    skills: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2a3.5 3.5 0 0 0-3.2 4.9A3.5 3.5 0 0 0 4 10.2a3.5 3.5 0 0 0 1.4 2.8A3.5 3.5 0 0 0 8 19a3 3 0 0 0 4 0"/><path d="M14.5 2a3.5 3.5 0 0 1 3.2 4.9A3.5 3.5 0 0 1 20 10.2a3.5 3.5 0 0 1-1.4 2.8A3.5 3.5 0 0 1 16 19a3 3 0 0 1-4 0"/><path d="M12 2v19"/></svg>',
    journal: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    progress: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    settings: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    shield: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    download: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'
  };

  global.LifePathCharts = {
    escapeHtml,
    formatDateISO,
    getLastNDates,
    getMonthDates,
    calculateHabitStats,
    renderLifeWheelRadar,
    renderBarChart,
    renderLineChart,
    ICONS
  };
})(window);
