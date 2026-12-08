/* ==========================================================================
   GRAPHICA LAB — REDESIGNED TEACHER PORTAL (js/teacher.js)
   Exactly 2 Primary Navigation Sections:
   1. Главная (home) — Unified Teacher Command Center containing:
      - Group Switcher & Live KPI Summary
      - Мои студенты (list, search, sort, performance analysis, individual profile)
      - Проверка работ (filters, viewer + image zoom, manual grading & audit history)
      - Электронный журнал (Sep 1 – Jun 30 calendar table, sticky FIO, cell editor)
      - Аналитика группы (5 real-data SVG charts)
      - Мои группы (group creation & unique invite code management)
   2. Аккаунт (account) — Teacher Personal Profile, Groups Overview & Edit Form
   ========================================================================== */

window.GrafikaTeacherPortal = (function () {
  'use strict';

  const ACADEMIC_MONTHS = [
    { key: '09', monthIndex: 8, label: 'Сентябрь', yearOffset: 0 },
    { key: '10', monthIndex: 9, label: 'Октябрь', yearOffset: 0 },
    { key: '11', monthIndex: 10, label: 'Ноябрь', yearOffset: 0 },
    { key: '12', monthIndex: 11, label: 'Декабрь', yearOffset: 0 },
    { key: '01', monthIndex: 0, label: 'Январь', yearOffset: 1 },
    { key: '02', monthIndex: 1, label: 'Февраль', yearOffset: 1 },
    { key: '03', monthIndex: 2, label: 'Март', yearOffset: 1 },
    { key: '04', monthIndex: 3, label: 'Апрель', yearOffset: 1 },
    { key: '05', monthIndex: 4, label: 'Май', yearOffset: 1 },
    { key: '06', monthIndex: 5, label: 'Июнь', yearOffset: 1 }
  ];

  function getDefaultAcademicYearStart() {
    const now = new Date();
    return now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  }

  function getDefaultAcademicMonthKey() {
    const m = new Date().getMonth() + 1;
    if (m >= 9 || m <= 6) return String(m).padStart(2, '0');
    return '09';
  }

  let state = {
    tab: 'account', // ONLY 2 top-level nav tabs: 'account' (default landing) | 'home'
    section: 'students', // Inside 'home': 'students' | 'reviews' | 'journal' | 'analytics' | 'groups'
    activeGroupId: 'all', // Global group switcher on 'account' and 'home'
    accEditOpen: false, // Collapsible profile editor inside 'account'
    // Students list
    searchQuery: '',
    sortBy: 'lname_asc',
    selectedStudentId: null,
    // Reviews
    revStudent: 'all',
    revStatus: 'all',
    revDate: '',
    openReviewSubId: null,
    lightboxImageUrl: null,
    // Electronic Journal (Sep 1 – Jun 30)
    journalYearStart: getDefaultAcademicYearStart(),
    journalMonthKey: getDefaultAcademicMonthKey(),
    editingCell: null, // { studentId, groupId, date, studentName }
    // Groups drawer & modals
    expandedGroupId: null,
    createGroupModalOpen: false,
    createdGroupInfo: null
  };

  let serverCache = {
    teacherId: null,
    groups: [],
    students: [],
    submissions: [],
    assignments: [],
    journalEntries: [],
    loaded: false,
    loading: false,
    loadError: null,
    accessDeniedMsg: null
  };

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function asArr(v) {
    if (Array.isArray(v)) return v;
    return (v !== null && v !== undefined && v !== '') ? [v] : [];
  }

  function getFullName(u) {
    if (!u) return '';
    if (u.fullName && String(u.fullName).trim()) return String(u.fullName).trim();
    return `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email || 'Пользователь';
  }

  function statusLabel(st) {
    const map = {
      pending_review: 'Ожидает проверки',
      sent: 'Ожидает проверки',
      reviewing: 'Проверяется',
      auto_graded: 'Проверено автоматически',
      teacher_graded: 'Проверено преподавателем',
      graded: 'Проверено преподавателем',
      needs_revision: 'Требуется доработка'
    };
    return map[st] || st || 'Ожидает проверки';
  }

  function statusClass(st) {
    if (st === 'teacher_graded' || st === 'graded' || st === 'auto_graded') return 'done';
    if (st === 'needs_revision') return 'warn';
    return 'pending';
  }

  function getMonthDates(yearStart, monthKey) {
    const meta = ACADEMIC_MONTHS.find(m => m.key === monthKey) || ACADEMIC_MONTHS[0];
    const year = yearStart + meta.yearOffset;
    // Exact calendar days in month (June has 30 days — NEVER June 31!)
    const daysCount = new Date(year, meta.monthIndex + 1, 0).getDate();
    const dates = [];
    for (let d = 1; d <= daysCount; d++) {
      const dt = new Date(year, meta.monthIndex, d);
      const dow = dt.getDay(); // 0=Sun, 6=Sat
      const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
      dates.push({
        day: d,
        dow: dayNames[dow],
        isWeekend: dow === 0 || dow === 6,
        iso: `${year}-${meta.key}-${String(d).padStart(2, '0')}`
      });
    }
    return { year, meta, dates };
  }

  // Real performance analysis (uses multiple grades, progress, and inactivity — never 1 single grade!)
  function analyzeStudent(st, subs, journalEntries, totalExpectedTasks) {
    const mySubs = subs.filter(s => s.student_id === st.id || s.studentId === st.id);
    const myJrn = journalEntries.filter(j => j.student_id === st.id && typeof j.grade === 'number');
    const gh = Array.isArray(st.gradesHistory) ? st.gradesHistory : [];

    // Combine real numeric grades chronologically
    const gradePoints = [];
    gh.forEach(g => {
      const val = Number(g.resultPct);
      if (!isNaN(val)) gradePoints.push({ date: g.date || '', val, topic: g.lessonTitle || g.taskTitle || 'Общая тема' });
    });
    if (gradePoints.length === 0) {
      myJrn.forEach(j => gradePoints.push({ date: j.date || '', val: Number(j.grade), topic: j.topic || 'Занятие' }));
    }
    gradePoints.sort((a, b) => String(a.date).localeCompare(String(b.date)));

    const avg = gradePoints.length
      ? Math.round(gradePoints.reduce((s, x) => s + x.val, 0) / gradePoints.length)
      : 0;

    const doneCount = Math.max(gh.length, mySubs.filter(s => s.status !== 'needs_revision').length, (st.completedLessons || []).length);
    const expected = Math.max(totalExpectedTasks || 6, doneCount);
    const undoneCount = Math.max(0, expected - doneCount);
    const progress = Math.min(100, Math.round((doneCount / expected) * 100));

    // Trend dynamics across multiple grades (>= 2 scores)
    let trend = 'stable'; // 'up' | 'down' | 'stable'
    let trendDelta = 0;
    if (gradePoints.length >= 2) {
      const mid = Math.floor(gradePoints.length / 2);
      const firstAvg = gradePoints.slice(0, mid).reduce((s, x) => s + x.val, 0) / mid;
      const lastAvg = gradePoints.slice(mid).reduce((s, x) => s + x.val, 0) / (gradePoints.length - mid);
      trendDelta = Math.round(lastAvg - firstAvg);
      if (trendDelta >= 6) trend = 'up';
      else if (trendDelta <= -8) trend = 'down';
    }

    // Inactivity days
    let daysInactive = 0;
    if (st.lastActivity) {
      const parsed = Date.parse(String(st.lastActivity).replace(' ', 'T'));
      if (!isNaN(parsed)) {
        daysInactive = Math.max(0, Math.floor((Date.now() - parsed) / 86400000));
      }
    }

    // Multi-signal status classification (never marks lagging on 1 isolated grade!)
    const badges = [];
    let attentionScore = 0;
    if (gradePoints.length >= 2 && avg >= 85 && progress >= 50) {
      badges.push({ text: 'Стабильно хорошо', cls: 'good' });
    }
    if (progress >= 75 && doneCount >= 4) {
      badges.push({ text: 'Высокий темп', cls: 'fast' });
    }
    if (trend === 'down' && gradePoints.length >= 3) {
      badges.push({ text: 'Снижение динамики', cls: 'warn' });
      attentionScore += 2;
    }
    if (daysInactive >= 7) {
      badges.push({ text: `Нет активности ${daysInactive} дн.`, cls: 'muted' });
      attentionScore += 2;
    }
    if ((gradePoints.length >= 2 && avg < 65 && progress < 50) || (undoneCount >= 4 && progress < 35)) {
      badges.push({ text: 'Требует внимания', cls: 'alert' });
      attentionScore += 3;
    }
    if (badges.length === 0) {
      badges.push({ text: doneCount > 0 ? 'В ритме программы' : 'Начинает обучение', cls: 'neutral' });
    }

    // Mastered vs difficult topics
    const topicMap = {};
    gradePoints.forEach(p => {
      if (!topicMap[p.topic]) topicMap[p.topic] = [];
      topicMap[p.topic].push(p.val);
    });
    if (st.topicStats && typeof st.topicStats === 'object') {
      Object.keys(st.topicStats).forEach(k => {
        if (!topicMap[k]) topicMap[k] = [Number(st.topicStats[k])];
      });
    }
    const masteredTopics = [];
    const difficultTopics = [];
    Object.entries(topicMap).forEach(([t, vals]) => {
      const tAvg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      if (tAvg >= 75) masteredTopics.push({ topic: t, avg: tAvg });
      else difficultTopics.push({ topic: t, avg: tAvg });
    });

    return {
      mySubs,
      gradePoints,
      avg,
      doneCount,
      undoneCount,
      progress,
      trend,
      trendDelta,
      daysInactive,
      badges,
      attentionScore,
      needsHelp: attentionScore >= 2,
      highProgress: progress >= 65 && avg >= 80,
      masteredTopics,
      difficultTopics
    };
  }

  function setTab(tabName) {
    // Only 2 top-level tabs exist: 'home' and 'account'
    if (tabName === 'account') {
      state.tab = 'account';
    } else {
      state.tab = 'home';
      if (['students', 'reviews', 'journal', 'analytics', 'groups'].includes(tabName)) {
        state.section = tabName;
      }
    }
    state.selectedStudentId = null;
    state.openReviewSubId = null;
    state.editingCell = null;
    renderTeacherPortal();
    document.querySelectorAll('[data-teacher-tab]').forEach(b => {
      b.classList.toggle('active', b.dataset.teacherTab === state.tab);
    });
  }

  async function refreshServerTeacherData(teacher) {
    if (!teacher || teacher.role !== 'teacher' || !window.GrafikaApi || !(window.GrafikaAuth && window.GrafikaAuth.isServerVerified())) return;
    if (serverCache.loading && serverCache.teacherId === teacher.id) return;
    serverCache.loading = true;
    serverCache.loadError = null;
    serverCache.teacherId = teacher.id;
    try {
      const [gRes, sRes, subRes, asgRes, jRes] = await Promise.all([
        window.GrafikaApi.getTeacherGroups(),
        window.GrafikaApi.getTeacherStudents(),
        window.GrafikaApi.getTeacherSubmissions(),
        window.GrafikaApi.getTeacherAssignments(),
        window.GrafikaApi.getTeacherJournal('all')
      ]);
      if (gRes.ok && sRes.ok) {
        serverCache.groups = (gRes.data && gRes.data.groups) || [];
        serverCache.students = (sRes.data && sRes.data.students) || [];
        serverCache.submissions = (subRes.ok && subRes.data && subRes.data.submissions) || [];
        serverCache.assignments = (asgRes.ok && asgRes.data && asgRes.data.assignments) || [];
        serverCache.journalEntries = (jRes.ok && jRes.data && jRes.data.entries) || [];
        serverCache.loaded = true;
      } else {
        serverCache.loadError = (gRes.data && gRes.data.error) || 'Не удалось загрузить данные преподавателя.';
      }
    } catch (e) {
      serverCache.loadError = 'Ошибка соединения с сервером.';
    }
    serverCache.loading = false;
    renderTeacherPortal(true);
  }

  async function openStudentByDirectUrl(studentId) {
    const teacher = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (!teacher || teacher.role !== 'teacher') return;
    state.tab = 'home';
    state.section = 'students';
    serverCache.accessDeniedMsg = null;

    if (window.GrafikaApi && window.GrafikaApi.getToken()) {
      const res = await window.GrafikaApi.getTeacherStudentById(studentId);
      if (!res.ok) {
        state.selectedStudentId = null;
        serverCache.accessDeniedMsg = (res.data && res.data.error) || 'У вас нет доступа к этому студенту';
        if (window.GrafikaShowToast) window.GrafikaShowToast(serverCache.accessDeniedMsg);
        renderTeacherPortal(true);
        return;
      }
      if (res.data && res.data.student) {
        if (!serverCache.students.some(s => s.id === res.data.student.id)) {
          serverCache.students.push(res.data.student);
        }
        state.selectedStudentId = res.data.student.id;
        renderTeacherPortal(true);
        return;
      }
    }
  }

  // ---- SVG CHART BUILDERS (100% REAL DATA, THEME VARIABLES ONLY) ----
  function renderLineChartSVG(points, emptyText) {
    if (!points || points.length === 0) {
      return `<div class="tch-chart-empty">${esc(emptyText || 'Недостаточно данных для графика')}</div>`;
    }
    const w = 420, h = 160, padL = 34, padR = 14, padT = 16, padB = 28;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const coords = points.map((p, i) => {
      const x = points.length === 1 ? padL + innerW / 2 : padL + (i / (points.length - 1)) * innerW;
      const y = padT + innerH - (Math.max(0, Math.min(100, p.val)) / 100) * innerH;
      return { x, y, label: p.label, val: p.val };
    });
    const poly = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const area = `${coords[0].x.toFixed(1)},${(padT + innerH).toFixed(1)} ${poly} ${coords[coords.length - 1].x.toFixed(1)},${(padT + innerH).toFixed(1)}`;

    return `
      <svg class="tch-svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="График успеваемости">
        <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" class="chart-grid-line"/>
        <line x1="${padL}" y1="${padT + innerH / 2}" x2="${w - padR}" y2="${padT + innerH / 2}" class="chart-grid-line"/>
        <line x1="${padL}" y1="${padT + innerH}" x2="${w - padR}" y2="${padT + innerH}" class="chart-grid-line"/>
        <text x="4" y="${padT + 4}" class="chart-axis-lbl">100</text>
        <text x="10" y="${padT + innerH / 2 + 4}" class="chart-axis-lbl">50</text>
        <text x="16" y="${padT + innerH + 4}" class="chart-axis-lbl">0</text>
        <polygon points="${area}" class="chart-area-fill"/>
        <polyline points="${poly}" class="chart-line-stroke"/>
        ${coords.map(c => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" class="chart-dot"/>
          <text x="${c.x.toFixed(1)}" y="${(c.y - 8).toFixed(1)}" text-anchor="middle" class="chart-val-lbl">${c.val}%</text>
          <text x="${c.x.toFixed(1)}" y="${h - 6}" text-anchor="middle" class="chart-axis-lbl">${esc(String(c.label).slice(5, 10) || c.label)}</text>
        `).join('')}
      </svg>
    `;
  }

  function renderBarChartSVG(items, emptyText, unit) {
    if (!items || items.length === 0) {
      return `<div class="tch-chart-empty">${esc(emptyText || 'Нет данных')}</div>`;
    }
    const maxVal = Math.max(1, ...items.map(i => i.val));
    return `
      <div class="tch-bar-chart">
        ${items.map(it => {
          const pct = Math.round((it.val / maxVal) * 100);
          return `
            <div class="tch-bar-row">
              <span class="tch-bar-lbl" title="${esc(it.label)}">${esc(it.label)}</span>
              <div class="tch-bar-track">
                <div class="tch-bar-fill" style="width:${pct}%"></div>
              </div>
              <strong class="tch-bar-val">${it.val}${unit || ''}</strong>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ---- SECTION 2.1: MY STUDENTS + INDIVIDUAL STUDENT CARD ----
  function renderStudentsSection(groups, students, subs, journalEntries, expectedTasks) {
    if (state.selectedStudentId) {
      const st = students.find(s => s.id === state.selectedStudentId);
      if (st) return renderStudentDetail(st, subs, journalEntries, expectedTasks);
    }

    let enriched = students.map(st => ({
      st,
      fullName: getFullName(st),
      stats: analyzeStudent(st, subs, journalEntries, expectedTasks)
    }));

    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      enriched = enriched.filter(x =>
        x.fullName.toLowerCase().includes(q) || (x.st.group || '').toLowerCase().includes(q)
      );
    }

    enriched.sort((a, b) => {
      switch (state.sortBy) {
        case 'lname_desc': return b.fullName.localeCompare(a.fullName, 'ru');
        case 'progress_desc': return b.stats.progress - a.stats.progress;
        case 'progress_asc': return a.stats.progress - b.stats.progress;
        case 'grade_desc': return b.stats.avg - a.stats.avg;
        case 'attention_desc': return b.stats.attentionScore - a.stats.attentionScore;
        default: return a.fullName.localeCompare(b.fullName, 'ru');
      }
    });

    return `
      <div class="dash-card tch-section-card">
        <div class="tch-section-head">
          <div>
            <h3 class="tch-section-title">Мои студенты (${enriched.length})</h3>
            <p class="mono-muted">Анализ успеваемости, динамики и прогресса на основе реальных работ студентов.</p>
          </div>
          <div class="tch-filters-row">
            <input type="text" id="tch-st-search" class="tch-filter-input" placeholder="Поиск по ФИО..." value="${esc(state.searchQuery)}" />
            <select id="tch-st-sort" class="tch-filter-select">
              <option value="lname_asc" ${state.sortBy === 'lname_asc' ? 'selected' : ''}>ФИО (А → Я)</option>
              <option value="lname_desc" ${state.sortBy === 'lname_desc' ? 'selected' : ''}>ФИО (Я → А)</option>
              <option value="progress_desc" ${state.sortBy === 'progress_desc' ? 'selected' : ''}>Прогресс (высокий → низкий)</option>
              <option value="progress_asc" ${state.sortBy === 'progress_asc' ? 'selected' : ''}>Прогресс (низкий → высокий)</option>
              <option value="grade_desc" ${state.sortBy === 'grade_desc' ? 'selected' : ''}>Средняя оценка (↓)</option>
              <option value="attention_desc" ${state.sortBy === 'attention_desc' ? 'selected' : ''}>Требуют внимания (сначала)</option>
            </select>
          </div>
        </div>

        ${enriched.length === 0 ? `
          <div class="tch-empty-state">
            <p>В выбранной группе пока нет студентов. Перейдите в блок <strong>«Мои группы»</strong>, чтобы скопировать код приглашения для студентов.</p>
          </div>
        ` : `
          <div class="tch-students-table-wrap">
            <table class="tch-data-table">
              <thead>
                <tr>
                  <th>ФИО студента</th>
                  <th>Группа</th>
                  <th>Выполнено / Не вып.</th>
                  <th>Ср. оценка</th>
                  <th>Прогресс</th>
                  <th>Динамика и статус</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${enriched.map(({ st, fullName, stats }) => {
                  const trendIcon = stats.trend === 'up' ? `↑ +${stats.trendDelta}%` : (stats.trend === 'down' ? `↓ ${stats.trendDelta}%` : '→ Стабильно');
                  return `
                    <tr class="tch-st-table-row" data-open-student="${esc(st.id)}">
                      <td>
                        <strong>${esc(fullName)}</strong>
                        ${st.lastActivity ? `<div class="mono-muted" style="font-size:11.5px;">Активность: ${esc(st.lastActivity)}</div>` : ''}
                      </td>
                      <td><span class="tch-pill-tag">${esc(st.group || 'Без группы')}</span></td>
                      <td><strong>${stats.doneCount}</strong> / <span class="mono-muted">${stats.undoneCount}</span></td>
                      <td><strong class="accent-cyan">${stats.avg ? stats.avg + '%' : '—'}</strong></td>
                      <td>
                        <div class="tch-mini-progress">
                          <div class="tch-mini-progress-bar"><div style="width:${stats.progress}%"></div></div>
                          <span>${stats.progress}%</span>
                        </div>
                      </td>
                      <td>
                        <div class="tch-badges-wrap">
                          <span class="tch-trend-chip ${stats.trend}">${trendIcon}</span>
                          ${stats.badges.map(b => `<span class="tch-status-pill ${b.cls}">${esc(b.text)}</span>`).join('')}
                        </div>
                      </td>
                      <td><button type="button" class="btn-secondary small" data-open-student="${esc(st.id)}">Открыть →</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  function renderStudentDetail(st, subs, journalEntries, expectedTasks) {
    const fullName = getFullName(st);
    const stats = analyzeStudent(st, subs, journalEntries, expectedTasks);
    const linePoints = stats.gradePoints.map(p => ({ label: p.date || 'Оценка', val: p.val }));

    return `
      <div class="dash-card tch-section-card">
        <div class="tch-section-head">
          <div>
            <button type="button" class="auth-back-btn" id="tch-back-to-students" style="margin-bottom:10px;">← Назад к списку студентов</button>
            <h3 class="tch-section-title">${esc(fullName)}</h3>
            <p class="mono-muted">Группа: <strong>${esc(st.group || '—')}</strong> • Последняя активность: <strong>${esc(st.lastActivity || '—')}</strong>${st.phone ? ` • Тел: ${esc(st.phone)}` : ''}</p>
          </div>
          <div class="tch-badges-wrap">
            ${stats.badges.map(b => `<span class="tch-status-pill ${b.cls}">${esc(b.text)}</span>`).join('')}
          </div>
        </div>

        <div class="tch-kpi-grid" style="margin-bottom:18px;">
          <div class="tch-kpi-box"><span class="tch-kpi-val accent-cyan">${stats.progress}%</span><span class="tch-kpi-lbl">Общий прогресс</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${stats.avg ? stats.avg + '%' : '—'}</span><span class="tch-kpi-lbl">Средняя оценка</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${stats.doneCount}</span><span class="tch-kpi-lbl">Выполнено работ</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${stats.undoneCount}</span><span class="tch-kpi-lbl">Не выполнено</span></div>
        </div>

        <div class="tch-two-col-grid">
          <div class="edu-box">
            <h4>Динамика оценок по времени</h4>
            ${renderLineChartSVG(linePoints, 'У студента пока нет оценок для графика динамики')}
          </div>
          <div class="edu-box">
            <h4>Освоенные темы и темы с трудностями</h4>
            <div style="margin-bottom:12px;">
              <strong style="font-size:12.5px;">Освоено (≥ 75%):</strong>
              <div class="tch-badges-wrap" style="margin-top:6px;">
                ${stats.masteredTopics.length ? stats.masteredTopics.map(t => `<span class="tch-status-pill good">${esc(t.topic)} (${t.avg}%)</span>`).join('') : '<span class="mono-muted">Пока нет</span>'}
              </div>
            </div>
            <div>
              <strong style="font-size:12.5px;">Требуют проработки (&lt; 75%):</strong>
              <div class="tch-badges-wrap" style="margin-top:6px;">
                ${stats.difficultTopics.length ? stats.difficultTopics.map(t => `<span class="tch-status-pill alert">${esc(t.topic)} (${t.avg}%)</span>`).join('') : '<span class="mono-muted">Трудных тем не выявлено</span>'}
              </div>
            </div>
          </div>
        </div>

        <div class="tch-two-col-grid" style="margin-top:16px;">
          <div class="edu-box">
            <h4>История выполненных работ и оценок (${stats.mySubs.length + (st.gradesHistory || []).length})</h4>
            ${(st.gradesHistory || []).length === 0 ? '<p class="mono-muted">Оценённых работ пока нет.</p>' : (st.gradesHistory || []).map(g => `
              <div class="tch-list-item-compact">
                <div>
                  <strong>${esc(g.taskTitle || g.lessonTitle)}</strong>
                  <div class="mono-muted">${esc(g.date || '')}${g.gradedBy ? ` • Проверил: ${esc(g.gradedBy)}` : ''}</div>
                  ${g.recommendation ? `<div style="font-size:12.5px;margin-top:3px;">Комментарий: ${esc(g.recommendation)}</div>` : ''}
                </div>
                <span class="status-chip done">${g.resultPct}%</span>
              </div>
            `).join('')}
          </div>

          <div class="edu-box">
            <h4>Комментарии преподавателя</h4>
            <form id="tch-student-comment-form" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
              <textarea id="tch-student-comment-input" rows="2" class="tch-textarea" placeholder="Напишите рекомендацию студенту..." required></textarea>
              <button type="submit" class="btn-primary small" style="align-self:flex-start;">Сохранить комментарий</button>
            </form>
            ${(st.teacherComments || []).length ? (st.teacherComments || []).map(c => `
              <div class="tch-list-item-compact">
                <div>
                  <span class="mono-muted">${esc(c.date)} • ${esc(c.author)}</span>
                  <div>${esc(c.text)}</div>
                </div>
              </div>
            `).join('') : '<p class="mono-muted">Комментариев пока нет.</p>'}
          </div>
        </div>
      </div>
    `;
  }

  // ---- SECTION 3: WORK REVIEWS (WITH FULL VIEWER, IMAGE LIGHTBOX, MANUAL OVERRIDE & AUDIT HISTORY) ----
  function renderReviewsSection(students, subs) {
    let list = subs.slice();
    if (state.revStudent !== 'all') list = list.filter(s => (s.student_id === state.revStudent || s.studentId === state.revStudent));
    if (state.revStatus !== 'all') list = list.filter(s => s.status === state.revStatus);
    if (state.revDate) list = list.filter(s => s.submittedAt === state.revDate);

    return `
      <div class="dash-card tch-section-card">
        <div class="tch-section-head">
          <div>
            <h3 class="tch-section-title">Проверка работ (${list.length})</h3>
            <p class="mono-muted">Просматривайте работы студентов, проверяйте и корректируйте автоматические оценки с сохранением истории изменений.</p>
          </div>
          <div class="tch-filters-row">
            <select id="rev-f-student" class="tch-filter-select">
              <option value="all">Все студенты</option>
              ${students.map(st => `<option value="${esc(st.id)}" ${state.revStudent === st.id ? 'selected' : ''}>${esc(getFullName(st))}</option>`).join('')}
            </select>
            <select id="rev-f-status" class="tch-filter-select">
              <option value="all" ${state.revStatus === 'all' ? 'selected' : ''}>Все статусы</option>
              <option value="pending_review" ${state.revStatus === 'pending_review' ? 'selected' : ''}>Ожидает проверки</option>
              <option value="reviewing" ${state.revStatus === 'reviewing' ? 'selected' : ''}>Проверяется</option>
              <option value="auto_graded" ${state.revStatus === 'auto_graded' ? 'selected' : ''}>Проверено автоматически</option>
              <option value="teacher_graded" ${state.revStatus === 'teacher_graded' ? 'selected' : ''}>Проверено преподавателем</option>
              <option value="needs_revision" ${state.revStatus === 'needs_revision' ? 'selected' : ''}>Требуется доработка</option>
            </select>
            <input type="date" id="rev-f-date" class="tch-filter-input" value="${esc(state.revDate)}" />
          </div>
        </div>

        ${list.length === 0 ? `
          <div class="tch-empty-state"><p>По выбранным фильтрам работ на проверку не найдено.</p></div>
        ` : list.map(sub => {
          const isOpen = state.openReviewSubId === sub.id;
          const initScore = sub.grade !== null && sub.grade !== undefined ? sub.grade : (sub.autoScore !== null && sub.autoScore !== undefined ? sub.autoScore : 80);
          return `
            <div class="tch-review-card ${isOpen ? 'is-open' : ''}">
              <div class="tch-review-top">
                <div>
                  <div class="tch-grp-title-row">
                    <strong>${esc(sub.studentName)}</strong>
                    <span class="tch-pill-tag">${esc(sub.groupName)}</span>
                    <span class="status-chip ${statusClass(sub.status)}">${statusLabel(sub.status)}</span>
                  </div>
                  <div style="font-weight:600;margin-top:4px;">${esc(sub.taskTitle)}</div>
                  <div class="mono-muted" style="font-size:12px;">
                    Тема: ${esc(sub.topic)} • Отправлено: ${esc(sub.submittedAt)}${sub.submittedTime ? ` в ${esc(sub.submittedTime)}` : ''}
                    ${sub.autoScore !== null && sub.autoScore !== undefined ? ` • Автооценка: <strong>${sub.autoScore}%</strong>` : ''}
                    ${sub.grade !== null && sub.grade !== undefined ? ` • Итоговая: <strong class="accent-cyan">${sub.grade}%</strong>` : ''}
                  </div>
                </div>
                <button type="button" class="btn-secondary small" data-toggle-review="${esc(sub.id)}">${isOpen ? 'Свернуть' : 'Открыть работу'}</button>
              </div>

              ${isOpen ? `
                <div class="tch-review-drawer">
                  <div class="tch-two-col-grid">
                    <div class="edu-box">
                      <h4>Работа студента (оригинал сохраняется)</h4>
                      <p style="font-size:13.5px;margin-bottom:8px;">${esc(sub.workSummary)}</p>
                      ${sub.imageUrl ? `
                        <div class="tch-work-img-wrap">
                          <img src="${esc(sub.imageUrl)}" alt="Чертёж студента" class="tch-work-thumb" data-zoom-work-img="${esc(sub.imageUrl)}" />
                          <button type="button" class="mini-btn" data-zoom-work-img="${esc(sub.imageUrl)}">Увеличить изображение</button>
                        </div>
                      ` : ''}
                      <div class="mono-muted" style="font-size:12px;margin-top:8px;">
                        Условие: ${esc(sub.taskCondition || 'Практическое задание по теме урока')}<br>
                        Критерии: ${esc(sub.expectedAnswer || 'Соответствие ГОСТ 2.305-2008')}<br>
                        Время выполнения: ${sub.durationMinutes || 12} мин.
                      </div>
                    </div>

                    <div class="edu-box">
                      <h4>Автоматическая проверка и ошибки</h4>
                      <p style="font-size:13px;">Автооценка: <strong>${sub.autoScore !== null && sub.autoScore !== undefined ? sub.autoScore + '%' : 'Не рассчитывалась'}</strong></p>
                      <p class="mono-muted" style="font-size:12.5px;margin:4px 0 8px;">${esc(sub.autoComment || '')}</p>
                      ${asArr(sub.errors).length ? asArr(sub.errors).map(e => `<div class="tch-err-line">• ${esc(e)}</div>`).join('') : '<p class="mono-muted">Система не зафиксировала автоматических ошибок.</p>'}
                    </div>
                  </div>

                  <div class="tch-manual-grade-box">
                    <h4>Ручная проверка и итоговая оценка преподавателя</h4>
                    <div class="tch-grade-controls">
                      <label><strong>Оценка (0–100):</strong></label>
                      <input type="range" min="0" max="100" value="${initScore}" id="rev-slider-${esc(sub.id)}" class="tch-grade-slider" />
                      <input type="number" min="0" max="100" value="${initScore}" id="rev-num-${esc(sub.id)}" class="tch-score-num" />
                      <select id="rev-status-${esc(sub.id)}" class="tch-filter-select">
                        <option value="teacher_graded" ${sub.status === 'teacher_graded' || sub.status === 'graded' ? 'selected' : ''}>Проверено преподавателем</option>
                        <option value="needs_revision" ${sub.status === 'needs_revision' ? 'selected' : ''}>Требуется доработка</option>
                        <option value="reviewing" ${sub.status === 'reviewing' ? 'selected' : ''}>Проверяется</option>
                      </select>
                    </div>
                    <textarea id="rev-cmt-${esc(sub.id)}" rows="2" class="tch-textarea" placeholder="Комментарий преподавателя, замечания и рекомендации...">${esc(sub.comment || '')}</textarea>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
                      <button type="button" class="btn-primary small" data-submit-grade="${esc(sub.id)}">Подтвердить оценку</button>
                      <button type="button" class="btn-secondary small" data-return-revision="${esc(sub.id)}">Вернуть на доработку</button>
                    </div>

                    ${asArr(sub.gradeHistory).length ? `
                      <div class="tch-audit-box">
                        <strong>История изменений оценки (${asArr(sub.gradeHistory).length})</strong>
                        ${asArr(sub.gradeHistory).map(h => `
                          <div class="tch-audit-row">
                            <span>${esc(h.date)} • <strong>${esc(h.changedBy)}</strong></span>
                            <span>${h.prevGrade !== null && h.prevGrade !== undefined ? `${h.prevGrade}% → ` : ''}<strong class="accent-cyan">${h.newGrade !== null && h.newGrade !== undefined ? h.newGrade + '%' : '—'}</strong>${h.autoScore !== null && h.autoScore !== undefined ? ` (авто: ${h.autoScore}%)` : ''}</span>
                            <span class="mono-muted">${esc(h.comment || '')}</span>
                          </div>
                        `).join('')}
                      </div>
                    ` : ''}
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ---- SECTION 4: ELECTRONIC JOURNAL (SEP 1 – JUN 30 REAL CALENDAR TABLE) ----
  function renderJournalSection(groups, students, journalEntries) {
    const activeGroups = groups.filter(g => !g.archived);
    const { year, meta, dates } = getMonthDates(state.journalYearStart, state.journalMonthKey);
    const yearOptions = [state.journalYearStart - 1, state.journalYearStart, state.journalYearStart + 1];

    // Map entries by studentId + isoDate
    const entryMap = {};
    journalEntries.forEach(e => {
      entryMap[`${e.student_id}::${e.date}`] = e;
    });

    // Calculate group average across visible journal entries
    const numericGrades = journalEntries.filter(e => typeof e.grade === 'number').map(e => e.grade);
    const grpAvg = numericGrades.length ? Math.round(numericGrades.reduce((a, b) => a + b, 0) / numericGrades.length) : 0;

    return `
      <div class="dash-card tch-section-card">
        <div class="tch-section-head">
          <div>
            <h3 class="tch-section-title">Электронный журнал — ${esc(meta.label)} ${year}</h3>
            <p class="mono-muted">Учебный год ${state.journalYearStart}/${state.journalYearStart + 1} (1 сентября — 30 июня) • Средний балл: <strong>${grpAvg ? grpAvg + '%' : '—'}</strong> • Нажмите на ячейку для выставления или исправления оценки.</p>
          </div>
          <div class="tch-filters-row">
            <select id="jrn-year-select" class="tch-filter-select" aria-label="Учебный год">
              ${yearOptions.map(y => `<option value="${y}" ${y === state.journalYearStart ? 'selected' : ''}>${y}/${y + 1} уч. год</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="tch-month-tabs" role="tablist" aria-label="Месяцы учебного года">
          ${ACADEMIC_MONTHS.map(m => `
            <button type="button" class="tch-month-pill ${m.key === state.journalMonthKey ? 'active' : ''}" data-jrn-month="${m.key}">${m.label}</button>
          `).join('')}
        </div>

        ${students.length === 0 ? `
          <div class="tch-empty-state"><p>В выбранной группе нет студентов для отображения в журнале.</p></div>
        ` : `
          <div class="tch-journal-scroll">
            <table class="tch-journal-table">
              <thead>
                <tr>
                  <th class="jrn-sticky-col">ФИО студента</th>
                  ${dates.map(d => `
                    <th class="jrn-date-col ${d.isWeekend ? 'is-weekend' : ''}" title="${d.iso} (${d.dow})">
                      <span class="jrn-day-num">${String(d.day).padStart(2, '0')}</span>
                      <span class="jrn-day-dow">${d.dow}</span>
                    </th>
                  `).join('')}
                  <th class="jrn-summary-col">Средняя</th>
                  <th class="jrn-summary-col">Успев.</th>
                </tr>
              </thead>
              <tbody>
                ${students.map(st => {
                  const fullName = getFullName(st);
                  const stGrades = journalEntries.filter(e => e.student_id === st.id && typeof e.grade === 'number').map(e => e.grade);
                  const stAvg = stGrades.length ? Math.round(stGrades.reduce((a, b) => a + b, 0) / stGrades.length) : null;
                  const stPassRate = stGrades.length ? Math.round((stGrades.filter(v => v >= 60).length / stGrades.length) * 100) : null;
                  const stGroupId = st.group_id || st.groupId || (activeGroups[0] ? activeGroups[0].group_id : '');
                  return `
                    <tr>
                      <td class="jrn-sticky-col">
                        <strong>${esc(fullName)}</strong>
                        <div class="mono-muted" style="font-size:11px;">${esc(st.group || '')}</div>
                      </td>
                      ${dates.map(d => {
                        const cell = entryMap[`${st.id}::${d.iso}`];
                        const hasVal = cell && cell.grade !== null && cell.grade !== undefined;
                        const cellCls = hasVal ? (cell.grade >= 85 ? 'val-high' : (cell.grade >= 60 ? 'val-mid' : 'val-low')) : 'val-empty';
                        return `
                          <td class="jrn-cell ${d.isWeekend ? 'is-weekend' : ''} ${cellCls}"
                              data-jrn-cell="1"
                              data-st-id="${esc(st.id)}"
                              data-grp-id="${esc(stGroupId)}"
                              data-date="${d.iso}"
                              data-st-name="${esc(fullName)}"
                              title="${hasVal ? `${cell.grade}% (${cell.source === 'auto' ? 'Авто' : 'Преподаватель'})${cell.comment ? ' — ' + cell.comment : ''}` : `Выставить оценку за ${d.iso}`}">
                            ${hasVal ? `<span class="jrn-grade-badge">${cell.grade}</span>${cell.source === 'auto' ? '<i class="jrn-auto-dot" title="Автооценка"></i>' : ''}` : '<span class="jrn-empty-dot">·</span>'}
                          </td>
                        `;
                      }).join('')}
                      <td class="jrn-summary-col"><strong>${stAvg !== null ? stAvg + '%' : '—'}</strong></td>
                      <td class="jrn-summary-col">${stPassRate !== null ? stPassRate + '%' : '—'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (parts[0] ? parts[0].slice(0, 2) : 'ПР').toUpperCase();
  }

  function getWeekBucketLabel(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return null;
    const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (isNaN(dt.getTime())) return null;
    const day = dt.getDay();
    const diff = day === 0 ? -6 : 1 - day; // Monday of that week
    dt.setDate(dt.getDate() + diff);
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    return { sortKey: dt.toISOString().slice(0, 10), label: `Нед. ${dd}.${mm}` };
  }

  function buildGroupAnalyticsData(students, subs, journalEntries, expectedTasks) {
    const analyzed = students.map(st => ({ st, name: getFullName(st), stats: analyzeStudent(st, subs, journalEntries, expectedTasks) }));
    const allAvgs = analyzed.map(a => a.stats.avg).filter(v => v > 0);
    const grpAvg = allAvgs.length ? Math.round(allAvgs.reduce((a, b) => a + b, 0) / allAvgs.length) : 0;
    const avgCompletion = analyzed.length ? Math.round(analyzed.reduce((a, b) => a + b.stats.progress, 0) / analyzed.length) : 0;
    const completedTasksTotal = analyzed.reduce((a, b) => a + b.stats.doneCount, 0);
    const pendingCount = subs.filter(s => s.status === 'pending_review' || s.status === 'sent' || s.status === 'reviewing').length;
    const totalUndone = analyzed.reduce((a, b) => a + b.stats.undoneCount, 0);
    const highProgCount = analyzed.filter(a => a.stats.highProgress).length;
    const needHelpCount = analyzed.filter(a => a.stats.needsHelp).length;

    // 1. Average performance over time (grouped by date)
    const byDate = {};
    journalEntries.forEach(e => {
      if (typeof e.grade === 'number' && e.date) {
        if (!byDate[e.date]) byDate[e.date] = [];
        byDate[e.date].push(e.grade);
      }
    });
    subs.forEach(s => {
      const sc = s.grade !== null && s.grade !== undefined ? s.grade : s.autoScore;
      if (typeof sc === 'number' && s.submittedAt) {
        if (!byDate[s.submittedAt]) byDate[s.submittedAt] = [];
        byDate[s.submittedAt].push(sc);
      }
    });
    const perfLinePoints = Object.keys(byDate).sort().slice(-8).map(d => ({
      label: d,
      val: Math.round(byDate[d].reduce((a, b) => a + b, 0) / byDate[d].length)
    }));

    // 2. Task completion progress by topic
    const topicCounts = {};
    subs.forEach(s => {
      const t = s.topic || 'Общая тема';
      topicCounts[t] = (topicCounts[t] || 0) + 1;
    });
    const completionItems = Object.entries(topicCounts).map(([label, val]) => ({ label, val })).slice(0, 6);

    // 3. Grade distribution
    const allGrades = [];
    analyzed.forEach(a => a.stats.gradePoints.forEach(p => allGrades.push(p.val)));
    const distItems = [
      { label: 'Отлично (90–100)', val: allGrades.filter(v => v >= 90).length },
      { label: 'Хорошо (75–89)', val: allGrades.filter(v => v >= 75 && v < 90).length },
      { label: 'Удовл. (60–74)', val: allGrades.filter(v => v >= 60 && v < 75).length },
      { label: 'Доработка (<60)', val: allGrades.filter(v => v < 60).length }
    ];

    // 4. Student results comparison (by avg grade or progress)
    const studentCompareItems = analyzed
      .slice()
      .sort((a, b) => (b.stats.avg || b.stats.progress) - (a.stats.avg || a.stats.progress))
      .slice(0, 8)
      .map(a => ({ label: a.name, val: a.stats.avg || a.stats.progress }));

    // 5. Activity by dates & by weeks
    const actByDate = {};
    const actByWeek = {};
    subs.forEach(s => {
      if (s.submittedAt) {
        actByDate[s.submittedAt] = (actByDate[s.submittedAt] || 0) + 1;
        const wk = getWeekBucketLabel(s.submittedAt);
        if (wk) {
          if (!actByWeek[wk.sortKey]) actByWeek[wk.sortKey] = { label: wk.label, val: 0 };
          actByWeek[wk.sortKey].val += 1;
        }
      }
    });
    journalEntries.forEach(e => {
      if (e.date) {
        actByDate[e.date] = (actByDate[e.date] || 0) + 1;
        const wk = getWeekBucketLabel(e.date);
        if (wk) {
          if (!actByWeek[wk.sortKey]) actByWeek[wk.sortKey] = { label: wk.label, val: 0 };
          actByWeek[wk.sortKey].val += 1;
        }
      }
    });
    const activityItems = Object.keys(actByDate).sort().slice(-7).map(d => ({ label: d, val: actByDate[d] }));
    const weeklyActivityItems = Object.keys(actByWeek).sort().slice(-6).map(k => actByWeek[k]);

    return {
      analyzed, grpAvg, avgCompletion, completedTasksTotal, pendingCount,
      totalUndone, highProgCount, needHelpCount, perfLinePoints,
      completionItems, distItems, studentCompareItems, activityItems, weeklyActivityItems
    };
  }

  // ---- SECTION 5: GROUP ANALYTICS (5 REAL-DATA CHARTS) ----
  function renderAnalyticsSection(students, subs, journalEntries, expectedTasks) {
    const a = buildGroupAnalyticsData(students, subs, journalEntries, expectedTasks);
    const {
      grpAvg, avgCompletion, pendingCount, totalUndone, highProgCount, needHelpCount,
      perfLinePoints, completionItems, distItems, studentCompareItems, activityItems
    } = a;

    return `
      <div class="dash-card tch-section-card">
        <div class="tch-section-head">
          <div>
            <h3 class="tch-section-title">Аналитика успеваемости группы</h3>
            <p class="mono-muted">Все показатели и 5 графиков рассчитываются автоматически на основе реальных данных базы.</p>
          </div>
        </div>

        <div class="tch-kpi-grid" style="margin-bottom:20px;">
          <div class="tch-kpi-box"><span class="tch-kpi-val accent-cyan">${grpAvg ? grpAvg + '%' : '—'}</span><span class="tch-kpi-lbl">Средняя оценка</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${avgCompletion}%</span><span class="tch-kpi-lbl">Выполнение заданий</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${subs.length}</span><span class="tch-kpi-lbl">Сдано работ</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${pendingCount}</span><span class="tch-kpi-lbl">На проверке</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${totalUndone}</span><span class="tch-kpi-lbl">Не выполнено</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val accent-cyan">${highProgCount}</span><span class="tch-kpi-lbl">Высокий прогресс</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${needHelpCount}</span><span class="tch-kpi-lbl">Нужна помощь</span></div>
        </div>

        <div class="tch-analytics-grid">
          <div class="edu-box">
            <h4>1. Изменение средней успеваемости</h4>
            ${renderLineChartSVG(perfLinePoints, 'Появится после первых оценок в журнале или проверке работ')}
          </div>
          <div class="edu-box">
            <h4>2. Прогресс выполнения заданий по темам</h4>
            ${renderBarChartSVG(completionItems, 'Сданных заданий по темам пока нет', ' раб.')}
          </div>
          <div class="edu-box">
            <h4>3. Распределение оценок</h4>
            ${renderBarChartSVG(distItems, 'Оценок пока нет', '')}
          </div>
          <div class="edu-box">
            <h4>4. Сравнение прогресса студентов</h4>
            ${renderBarChartSVG(studentCompareItems, 'В группе пока нет студентов', '%')}
          </div>
          <div class="edu-box tch-analytics-wide">
            <h4>5. Активность студентов по датам</h4>
            ${renderBarChartSVG(activityItems, 'Активность по датам появится после первых сдач работ', ' соб.')}
          </div>
        </div>
      </div>
    `;
  }

  // ---- SECTION: MY GROUPS (INSIDE HOME SO INVITE CODES ARE ALWAYS 1 CLICK AWAY) ----
  function renderGroupsSection(groups, students, teacher) {
    const activeGroups = groups.filter(g => !g.archived);
    const archivedGroups = groups.filter(g => g.archived);
    const fallbackTeacherName = getFullName(teacher);
    return `
      <div class="dash-card tch-section-card">
        <div class="tch-section-head">
          <div>
            <h3 class="tch-section-title">Мои группы (${activeGroups.length}${archivedGroups.length ? ` • В архиве: ${archivedGroups.length}` : ''})</h3>
            <p class="mono-muted">Управляйте учебными группами, лимитом участников, кодами приглашения и списком студентов.</p>
          </div>
          <button type="button" class="btn-primary small" data-open-create-group="1">+ Создать группу</button>
        </div>

        <div class="tch-groups-grid">
          ${groups.length === 0 ? '<div class="tch-empty-state"><p>У вас пока нет созданных групп. Нажмите <strong>«+ Создать группу»</strong>, чтобы создать первую учебную группу и получить код приглашения.</p></div>' : groups.map(g => {
            const grpStudents = students.filter(s => (s.groupId === g.id || s.group_id === g.group_id));
            const maxMembers = Number(g.maxMembers) > 0 ? Number(g.maxMembers) : 30;
            const fillPct = Math.min(100, Math.round((grpStudents.length / maxMembers) * 100));
            const isFull = grpStudents.length >= maxMembers;
            const tName = g.teacherName || fallbackTeacherName;
            const isExpanded = state.expandedGroupId === g.id;
            const isArchived = Boolean(g.archived);
            return `
              <div class="tch-group-card-pro ${isArchived ? 'is-archived' : ''}" data-group-card="${esc(g.id)}">
                <div class="tch-grp-card-top">
                  <div>
                    <div class="tch-grp-title-row">
                      <h4 class="tch-grp-name">${esc(g.name)}</h4>
                      <span class="status-chip ${isArchived ? 'pending' : (isFull ? 'warn' : (g.codeActive ? 'done' : 'pending'))}">
                        ${isArchived ? 'В архиве' : (isFull ? 'Мест нет' : (g.codeActive ? 'Код активен' : 'Код отключён'))}
                      </span>
                    </div>
                    <div class="mono-muted" style="margin-top:4px;">Преподаватель: <strong>${esc(tName)}</strong></div>
                    <div class="tch-grp-capacity-row">
                      <span>Участников: <strong>${grpStudents.length} из ${maxMembers}</strong></span>
                      <div class="tch-mini-progress-bar" style="width:110px;"><div style="width:${fillPct}%"></div></div>
                    </div>
                  </div>
                  <div class="tch-invite-pill-box">
                    <span class="tch-invite-label">Код приглашения</span>
                    <code class="tch-invite-code">${esc(g.code)}</code>
                  </div>
                </div>

                <div class="tch-grp-actions-bar">
                  <button type="button" class="btn-primary small" data-copy-code="${esc(g.code)}" data-grp-name="${esc(g.name)}" ${isArchived ? 'disabled' : ''}>Скопировать код</button>
                  <button type="button" class="btn-secondary small" data-toggle-members="${esc(g.id)}">${isExpanded ? 'Скрыть участников' : `Участники (${grpStudents.length} из ${maxMembers})`}</button>
                  <button type="button" class="btn-secondary small" data-share-code="${esc(g.code)}" data-grp-name="${esc(g.name)}" ${isArchived ? 'disabled' : ''}>Отправить студентам</button>
                  <button type="button" class="btn-secondary small" data-rotate-code="${esc(g.id)}" ${isArchived ? 'disabled' : ''}>Обновить код</button>
                  <button type="button" class="mini-btn" data-toggle-code="${esc(g.id)}" ${isArchived ? 'disabled' : ''}>${g.codeActive ? 'Отключить код' : 'Включить код'}</button>
                  ${!isArchived ? `<button type="button" class="mini-btn" data-archive-grp="${esc(g.id)}">В архив</button>` : ''}
                  <button type="button" class="mini-btn tch-danger-btn" data-delete-grp="${esc(g.id)}">Удалить</button>
                </div>

                ${isExpanded ? `
                  <div class="tch-grp-members-drawer">
                    <div class="tch-grp-members-head">
                      <strong>Участники группы «${esc(g.name)}» (${grpStudents.length} из ${maxMembers})</strong>
                    </div>
                    ${grpStudents.length === 0 ? `<p class="mono-muted" style="margin:6px 0 0;">В этой группе пока нет студентов. Передайте им код <strong>${esc(g.code)}</strong>.</p>` : grpStudents.map(st => `
                      <div class="tch-grp-member-row">
                        <div>
                          <strong>${esc(getFullName(st))}</strong>
                          ${st.phone ? `<span class="mono-muted" style="margin-left:8px;">${esc(st.phone)}</span>` : ''}
                        </div>
                        <div style="display:flex;gap:8px;align-items:center;">
                          <button type="button" class="mini-btn" data-open-student="${esc(st.id)}">Карточка</button>
                          <button type="button" class="mini-btn tch-danger-btn" data-remove-member="${esc(st.id)}" data-remove-grp="${esc(g.id)}">Убрать</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ---- SECTION 6: ACCOUNT TAB (FULL TEACHER CONTROL CENTER: PROFILE + 7 KPIs + 4 CHARTS + MY STUDENTS) ----
  function renderAccountTab(teacher, allGroups, fStudents, fSubs, fJournal, expectedTasks) {
    if (state.selectedStudentId) {
      const st = fStudents.find(s => s.id === state.selectedStudentId) || serverCache.students.find(s => s.id === state.selectedStudentId);
      if (st) return renderStudentDetail(st, fSubs, fJournal, expectedTasks);
    }

    const fullName = getFullName(teacher);
    const initials = getInitials(fullName);
    const activeGroups = allGroups.filter(g => !g.archived);
    const gid = state.activeGroupId;
    const activeGroupObj = gid === 'all' ? null : allGroups.find(g => g.group_id === gid || g.id === gid);
    const groupDisplay = activeGroupObj
      ? activeGroupObj.name
      : (activeGroups.length ? activeGroups.map(g => g.name).join(', ') : 'Группы не созданы');

    const analytics = buildGroupAnalyticsData(fStudents, fSubs, fJournal, expectedTasks);
    const {
      analyzed, grpAvg, avgCompletion, completedTasksTotal, pendingCount,
      highProgCount, needHelpCount, perfLinePoints, completionItems,
      studentCompareItems, weeklyActivityItems
    } = analytics;

    // Filter & sort "Мои студенты" inside Account
    let list = analyzed.slice();
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      list = list.filter(x =>
        x.name.toLowerCase().includes(q) ||
        (x.st.group || '').toLowerCase().includes(q) ||
        (x.st.phone || '').toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      switch (state.sortBy) {
        case 'lname_desc': return b.name.localeCompare(a.name, 'ru');
        case 'progress_desc': return b.stats.progress - a.stats.progress;
        case 'progress_asc': return a.stats.progress - b.stats.progress;
        case 'grade_desc': return b.stats.avg - a.stats.avg;
        case 'activity_desc': return String(b.st.lastActivity || '').localeCompare(String(a.st.lastActivity || ''));
        case 'attention_desc': return b.stats.attentionScore - a.stats.attentionScore;
        default: return a.name.localeCompare(b.name, 'ru');
      }
    });

    if (serverCache.loading && !serverCache.loaded) {
      return `<div class="dash-card"><p class="mono-muted">Загрузка панели управления преподавателя...</p></div>`;
    }

    return `
      <div class="tch-account-hub">
        <!-- 1. TOP PROFILE HERO CARD -->
        <div class="dash-card tch-profile-hero-card">
          <div class="tch-profile-hero-top">
            <div class="tch-profile-identity">
              <div class="tch-avatar-badge" aria-hidden="true">${esc(initials)}</div>
              <div>
                <span class="tech-badge auth-theme-badge">АККАУНТ ПРЕПОДАВАТЕЛЯ // GRAFIX LAB</span>
                <h2 class="tch-hero-greeting" style="margin-top:8px;">${esc(fullName)}</h2>
                <p class="mono-muted" style="margin:4px 0 0;">
                  ${esc(teacher.position || 'Преподаватель')} • ${esc(teacher.subject || 'Инженерная графика')} • ${esc(teacher.institution || 'Учебное заведение не указано')}
                </p>
              </div>
            </div>
            <div class="tch-profile-actions">
              <button type="button" class="btn-secondary small" id="tch-acc-edit-toggle">${state.accEditOpen ? 'Скрыть редактирование' : 'Редактировать профиль'}</button>
              <button type="button" class="btn-primary small" id="tch-acc-goto-home">Перейти в «Главная» →</button>
            </div>
          </div>

          <div class="tch-profile-meta-grid">
            <div class="tch-meta-pill">
              <span class="tch-meta-lbl">Название группы</span>
              <strong>${esc(groupDisplay)}</strong>
            </div>
            <div class="tch-meta-pill">
              <span class="tch-meta-lbl">Количество студентов</span>
              <strong class="accent-cyan">${fStudents.length}</strong>
            </div>
            <div class="tch-meta-pill">
              <span class="tch-meta-lbl">Дата регистрации</span>
              <strong>${esc(teacher.createdAt || '—')}</strong>
            </div>
            <div class="tch-meta-pill">
              <span class="tch-meta-lbl">Телефон</span>
              <strong>${esc(teacher.phone || 'Не указан')}</strong>
            </div>
          </div>

          ${allGroups.length > 0 ? `
            <div class="tch-group-switcher" role="group" aria-label="Фильтр по группе в аккаунте">
              <button type="button" class="tch-grp-pill ${gid === 'all' ? 'active' : ''}" data-switch-grp="all">Все группы (${allGroups.length})</button>
              ${activeGroups.map(g => `
                <button type="button" class="tch-grp-pill ${gid === (g.group_id || g.id) ? 'active' : ''}" data-switch-grp="${esc(g.group_id || g.id)}">${esc(g.name)}</button>
              `).join('')}
            </div>
          ` : ''}

          ${state.accEditOpen ? `
            <div class="tch-acc-edit-drawer">
              <div class="panel-title">РЕДАКТИРОВАНИЕ ЛИЧНЫХ ДАННЫХ</div>
              <form id="tch-profile-edit-form" class="tch-edit-grid-form">
                <div class="form-field">
                  <label for="tch-edit-fullname">ФИО *</label>
                  <input type="text" id="tch-edit-fullname" value="${esc(fullName)}" required />
                </div>
                <div class="form-field">
                  <label for="tch-edit-inst">Учебное заведение</label>
                  <input type="text" id="tch-edit-inst" value="${esc(teacher.institution || '')}" />
                </div>
                <div class="form-field">
                  <label for="tch-edit-pos">Должность</label>
                  <input type="text" id="tch-edit-pos" value="${esc(teacher.position || '')}" placeholder="Старший преподаватель" />
                </div>
                <div class="form-field">
                  <label for="tch-edit-subj">Дисциплина</label>
                  <input type="text" id="tch-edit-subj" value="${esc(teacher.subject || '')}" placeholder="Инженерная графика" />
                </div>
                <div class="tch-edit-actions">
                  <button type="submit" class="btn-primary small" id="tch-save-profile-btn">Сохранить изменения</button>
                </div>
              </form>
            </div>
          ` : ''}
        </div>

        <!-- 2. LARGE GROUP STATISTICS BLOCK (7 KPIs + 4 VISUAL CHARTS) -->
        <div class="dash-card tch-section-card">
          <div class="tch-section-head">
            <div>
              <span class="tech-kicker">АНАЛИТИКА И ПОКАЗАТЕЛИ</span>
              <h3 class="tch-section-title">Статистика группы: ${esc(groupDisplay)}</h3>
              <p class="mono-muted">Сводные метрики и графики рассчитываются автоматически по реальным оценкам и работам студентов.</p>
            </div>
          </div>

          <div class="tch-kpi-grid tch-kpi-grid-7">
            <div class="tch-kpi-box">
              <span class="tch-kpi-val">${fStudents.length}</span>
              <span class="tch-kpi-lbl">Общее количество студентов</span>
            </div>
            <div class="tch-kpi-box">
              <span class="tch-kpi-val accent-cyan">${grpAvg ? grpAvg + '%' : '—'}</span>
              <span class="tch-kpi-lbl">Средний балл группы</span>
            </div>
            <div class="tch-kpi-box">
              <span class="tch-kpi-val">${completedTasksTotal}</span>
              <span class="tch-kpi-lbl">Выполненных заданий</span>
            </div>
            <div class="tch-kpi-box ${pendingCount > 0 ? 'is-warn' : ''}">
              <span class="tch-kpi-val">${pendingCount}</span>
              <span class="tch-kpi-lbl">Непроверенных работ</span>
            </div>
            <div class="tch-kpi-box">
              <span class="tch-kpi-val accent-cyan">${avgCompletion}%</span>
              <span class="tch-kpi-lbl">Общий процент успеваемости</span>
            </div>
            <div class="tch-kpi-box is-good">
              <span class="tch-kpi-val">${highProgCount}</span>
              <span class="tch-kpi-lbl">С высоким прогрессом</span>
            </div>
            <div class="tch-kpi-box ${needHelpCount > 0 ? 'is-alert' : ''}">
              <span class="tch-kpi-val">${needHelpCount}</span>
              <span class="tch-kpi-lbl">Требуется доп. помощь</span>
            </div>
          </div>

          <div class="tch-analytics-grid" style="margin-top:20px;">
            <div class="edu-box tch-chart-card">
              <h4>1. Динамика успеваемости группы</h4>
              ${renderLineChartSVG(perfLinePoints, 'Появится после первых оценок в журнале или проверке работ')}
            </div>
            <div class="edu-box tch-chart-card">
              <h4>2. Прогресс выполнения заданий</h4>
              ${renderBarChartSVG(completionItems, 'Сданных заданий по темам пока нет', ' раб.')}
            </div>
            <div class="edu-box tch-chart-card">
              <h4>3. Сравнение результатов студентов</h4>
              ${renderBarChartSVG(studentCompareItems, 'В выбранной группе пока нет студентов', '%')}
            </div>
            <div class="edu-box tch-chart-card">
              <h4>4. Активность группы по неделям</h4>
              ${renderBarChartSVG(weeklyActivityItems, 'Активность по неделям появится после первых сдач работ', ' соб.')}
            </div>
          </div>
        </div>

        <!-- 3. MY STUDENTS BLOCK INSIDE ACCOUNT (SEARCH + SORT + FULL METRICS) -->
        <div class="dash-card tch-section-card">
          <div class="tch-section-head">
            <div>
              <span class="tech-kicker">СОСТАВ И ПРОГРЕСС</span>
              <h3 class="tch-section-title">Мои студенты (${list.length})</h3>
              <p class="mono-muted">Список всех студентов с успеваемостью, выполненными уроками, прохождением курса и последней активностью.</p>
            </div>
            <div class="tch-filters-row">
              <input type="text" id="tch-st-search" class="tch-filter-input" placeholder="Поиск по ФИО, группе или тел..." value="${esc(state.searchQuery)}" />
              <select id="tch-st-sort" class="tch-filter-select">
                <option value="lname_asc" ${state.sortBy === 'lname_asc' ? 'selected' : ''}>ФИО (А → Я)</option>
                <option value="lname_desc" ${state.sortBy === 'lname_desc' ? 'selected' : ''}>ФИО (Я → А)</option>
                <option value="grade_desc" ${state.sortBy === 'grade_desc' ? 'selected' : ''}>Средний балл (↓)</option>
                <option value="progress_desc" ${state.sortBy === 'progress_desc' ? 'selected' : ''}>Прохождение курса (↓)</option>
                <option value="progress_asc" ${state.sortBy === 'progress_asc' ? 'selected' : ''}>Прохождение курса (↑)</option>
                <option value="activity_desc" ${state.sortBy === 'activity_desc' ? 'selected' : ''}>Последняя активность (↓)</option>
                <option value="attention_desc" ${state.sortBy === 'attention_desc' ? 'selected' : ''}>Требуют внимания (сначала)</option>
              </select>
            </div>
          </div>

          ${list.length === 0 ? `
            <div class="tch-empty-state">
              <p>Студенты не найдены. Создайте группу на вкладке <strong>«Главная → Мои группы»</strong> и передайте код приглашения студентам.</p>
            </div>
          ` : `
            <div class="tch-students-table-wrap">
              <table class="tch-data-table">
                <thead>
                  <tr>
                    <th>ФИО студента</th>
                    <th>Средний балл</th>
                    <th>Выполнено уроков</th>
                    <th>Прохождение курса</th>
                    <th>Последняя активность</th>
                    <th>Индивидуальный прогресс</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  ${list.map(({ st, name, stats }) => {
                    const trendIcon = stats.trend === 'up' ? `↑ +${stats.trendDelta}%` : (stats.trend === 'down' ? `↓ ${stats.trendDelta}%` : '→ Стабильно');
                    return `
                      <tr class="tch-st-table-row" data-open-student="${esc(st.id)}">
                        <td>
                          <strong>${esc(name)}</strong>
                          <div class="mono-muted" style="font-size:11.5px;">${esc(st.group || 'Без группы')}</div>
                        </td>
                        <td><strong class="accent-cyan">${stats.avg ? stats.avg + '%' : '—'}</strong></td>
                        <td><strong>${stats.doneCount}</strong> <span class="mono-muted">/ ${expectedTasks}</span></td>
                        <td><strong>${stats.progress}%</strong></td>
                        <td><span class="mono-muted">${esc(st.lastActivity || '—')}</span></td>
                        <td>
                          <div class="tch-mini-progress" style="margin-bottom:4px;">
                            <div class="tch-mini-progress-bar"><div style="width:${stats.progress}%"></div></div>
                            <span>${stats.progress}%</span>
                          </div>
                          <div class="tch-badges-wrap">
                            <span class="tch-trend-chip ${stats.trend}">${trendIcon}</span>
                            ${stats.badges.slice(0, 2).map(b => `<span class="tch-status-pill ${b.cls}">${esc(b.text)}</span>`).join('')}
                          </div>
                        </td>
                        <td><button type="button" class="btn-secondary small" data-open-student="${esc(st.id)}">Карточка →</button></td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // ---- MODALS: CREATE GROUP, GROUP CREATED SUCCESS, JOURNAL CELL EDIT & IMAGE LIGHTBOX ----
  function renderModals(journalEntries, teacher) {
    let html = '';

    if (state.createGroupModalOpen && teacher) {
      const tName = getFullName(teacher);
      html += `
        <div class="modal-backdrop" id="tch-create-group-modal" style="display:flex;" role="dialog" aria-modal="true" aria-labelledby="tch-cg-title">
          <div class="modal-card" style="max-width:480px;">
            <div class="modal-header">
              <div>
                <span class="tech-kicker">GRAFIX LAB // НОВАЯ ГРУППА</span>
                <h3 id="tch-cg-title">Создание учебной группы</h3>
              </div>
              <button type="button" class="modal-close" id="tch-cg-close" aria-label="Закрыть">✕</button>
            </div>
            <div class="modal-body">
              <div class="auth-error-box" id="tch-cg-err" role="alert" style="display:none;margin-bottom:12px;"></div>
              <form id="tch-create-group-modal-form" class="auth-clean-form" novalidate>
                <div class="form-field">
                  <label for="tch-modal-grp-name">Название группы *</label>
                  <input type="text" id="tch-modal-grp-name" required placeholder="Введите название группы" autocomplete="off" />
                </div>
                <div class="form-field">
                  <label for="tch-modal-grp-teacher">ФИО преподавателя (автоматически)</label>
                  <input type="text" id="tch-modal-grp-teacher" value="${esc(tName)}" readonly disabled class="tch-readonly-input" />
                </div>
                <div class="form-field">
                  <label for="tch-modal-grp-max">Количество участников (макс.) *</label>
                  <input type="number" id="tch-modal-grp-max" min="1" max="500" required placeholder="Введите количество участников" autocomplete="off" />
                </div>
                <div class="modal-actions-row">
                  <button type="button" class="btn-secondary small" id="tch-cg-cancel">Отмена</button>
                  <button type="submit" class="btn-primary small" id="tch-cg-submit">Создать группу</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      `;
    }

    if (state.createdGroupInfo) {
      const g = state.createdGroupInfo;
      html += `
        <div class="modal-backdrop" id="tch-group-created-modal" style="display:flex;" role="dialog" aria-modal="true" aria-labelledby="tch-gc-title">
          <div class="modal-card" style="max-width:480px;">
            <div class="modal-header">
              <div>
                <span class="tech-kicker">ГРУППА СОЗДАНА</span>
                <h3 id="tch-gc-title">Группа «${esc(g.name)}» готова!</h3>
              </div>
              <button type="button" class="modal-close" id="tch-gc-close" aria-label="Закрыть">✕</button>
            </div>
            <div class="modal-body">
              <p class="mono-muted" style="margin-top:0;">Передайте этот уникальный код приглашения вашим студентам для регистрации в группе.</p>
              <div class="tch-created-code-card">
                <span class="tch-invite-label">Уникальный код приглашения</span>
                <code class="tch-created-code-val">${esc(g.code)}</code>
                <div class="mono-muted" style="margin-top:6px;">
                  Преподаватель: <strong>${esc(g.teacherName)}</strong> • Лимит: <strong>0 из ${esc(g.maxMembers)}</strong>
                </div>
              </div>
              <div class="modal-actions-row" style="margin-top:16px;">
                <button type="button" class="btn-primary small" id="tch-gc-copy-btn" data-copy-code="${esc(g.code)}">Скопировать код</button>
                <button type="button" class="btn-secondary small" id="tch-gc-open-groups">Открыть «Мои группы»</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }
    if (state.editingCell) {
      const c = state.editingCell;
      const existing = journalEntries.find(e => e.student_id === c.studentId && e.date === c.date);
      const val = existing && existing.grade !== null && existing.grade !== undefined ? existing.grade : '';
      const cmt = existing ? (existing.comment || '') : '';
      const topic = existing ? (existing.topic || '') : '';
      const hist = existing && Array.isArray(existing.history) ? existing.history : [];

      html += `
        <div class="modal-backdrop" id="tch-journal-modal" style="display:flex;" role="dialog" aria-modal="true">
          <div class="modal-card" style="max-width:480px;">
            <div class="modal-header">
              <div>
                <span class="tech-kicker">ЭЛЕКТРОННЫЙ ЖУРНАЛ // ${esc(c.date)}</span>
                <h3>${esc(c.studentName)}</h3>
              </div>
              <button type="button" class="modal-close" id="jrn-modal-close">✕</button>
            </div>
            <div class="modal-body">
              <form id="jrn-cell-form" class="auth-clean-form">
                <div class="form-field">
                  <label for="jrn-edit-grade">Оценка (0–100)</label>
                  <input type="number" id="jrn-edit-grade" min="0" max="100" value="${esc(val)}" placeholder="Например: 88" required />
                </div>
                <div class="form-field">
                  <label for="jrn-edit-topic">Тема занятия</label>
                  <input type="text" id="jrn-edit-topic" value="${esc(topic)}" placeholder="Например: Ортогональные проекции" />
                </div>
                <div class="form-field">
                  <label for="jrn-edit-comment">Комментарий преподавателя</label>
                  <textarea id="jrn-edit-comment" rows="2" class="tch-textarea" placeholder="Комментарий к оценке...">${esc(cmt)}</textarea>
                </div>
                <div class="modal-actions-row">
                  <button type="button" class="btn-secondary small" id="jrn-modal-cancel">Отмена</button>
                  <button type="submit" class="btn-primary small" id="jrn-modal-save">Подтвердить и сохранить</button>
                </div>
              </form>
              ${hist.length ? `
                <div class="tch-audit-box" style="margin-top:14px;">
                  <strong>История изменений ячейки (${hist.length})</strong>
                  ${hist.map(h => `
                    <div class="tch-audit-row">
                      <span>${esc(h.date)} • <strong>${esc(h.changedBy)}</strong></span>
                      <span>${h.prevGrade !== null && h.prevGrade !== undefined ? `${h.prevGrade}% → ` : ''}<strong class="accent-cyan">${h.newGrade !== null && h.newGrade !== undefined ? h.newGrade + '%' : '—'}</strong></span>
                      <span class="mono-muted">${esc(h.comment || '')}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }

    if (state.lightboxImageUrl) {
      html += `
        <div class="modal-backdrop" id="tch-img-lightbox" style="display:flex;" role="dialog" aria-modal="true">
          <div class="modal-card" style="max-width:90vw;width:auto;padding:18px;">
            <div class="modal-header">
              <h3>Просмотр работы студента</h3>
              <button type="button" class="modal-close" id="tch-img-close">✕</button>
            </div>
            <img src="${esc(state.lightboxImageUrl)}" alt="Полный размер работы" style="max-width:82vw;max-height:74vh;border-radius:12px;display:block;" />
          </div>
        </div>
      `;
    }
    return html;
  }

  // ---- MAIN RENDERER ----
  function renderTeacherPortal(skipServerFetch) {
    const root = document.getElementById('teacher-dashboard-root');
    if (!root || !window.GrafikaAuth) return;

    const teacher = window.GrafikaAuth.getCurrentUser();
    if (!teacher || teacher.role !== 'teacher') {
      root.innerHTML = `<div class="dash-card"><p>Доступ к кабинету преподавателя открыт только для аккаунтов преподавателей.</p></div>`;
      return;
    }

    if (!skipServerFetch && window.GrafikaApi && window.GrafikaAuth && window.GrafikaAuth.isServerVerified()) {
      if (serverCache.teacherId !== teacher.id) {
        serverCache = { teacherId: teacher.id, groups: [], students: [], submissions: [], assignments: [], journalEntries: [], loaded: false, loading: false, loadError: null, accessDeniedMsg: null };
      }
      if (!serverCache.loaded && !serverCache.loading) {
        refreshServerTeacherData(teacher);
      }
    }

    const allGroups = serverCache.groups;
    const allStudents = serverCache.students;
    const allSubs = serverCache.submissions;
    const allJournal = serverCache.journalEntries;

    // Filter by active group switcher on Главная
    const gid = state.activeGroupId;
    const fStudents = gid === 'all' ? allStudents : allStudents.filter(s => s.group_id === gid || s.groupId === gid);
    const fSubs = gid === 'all' ? allSubs : allSubs.filter(s => s.group_id === gid || s.groupId === gid);
    const fJournal = gid === 'all' ? allJournal : allJournal.filter(j => j.group_id === gid);

    const pendingCount = fSubs.filter(s => s.status === 'pending_review' || s.status === 'sent' || s.status === 'reviewing').length;
    const expectedTasks = Math.max(6, serverCache.assignments.length);
    const allAvgs = fStudents.map(st => analyzeStudent(st, fSubs, fJournal, expectedTasks).avg).filter(v => v > 0);
    const overallAvg = allAvgs.length ? Math.round(allAvgs.reduce((a, b) => a + b, 0) / allAvgs.length) : 0;

    const fullName = getFullName(teacher);
    const activeGroupObj = gid === 'all' ? null : allGroups.find(g => g.group_id === gid || g.id === gid);
    const groupTitleSummary = activeGroupObj
      ? activeGroupObj.name
      : (allGroups.length ? allGroups.filter(g => !g.archived).map(g => g.name).join(', ') : 'Группы не созданы');

    document.querySelectorAll('[data-teacher-tab]').forEach(b => {
      b.classList.toggle('active', b.dataset.teacherTab === state.tab);
    });

    if (state.tab === 'account') {
      root.innerHTML = renderAccountTab(teacher, allGroups, fStudents, fSubs, fJournal, expectedTasks);
      bindPortalEvents(root, teacher, allGroups, allStudents, allSubs, allJournal);
      return;
    }

    let sectionHtml = '';
    if (serverCache.loading && !serverCache.loaded) {
      sectionHtml = `<div class="dash-card"><p class="mono-muted">Загрузка данных кабинета преподавателя...</p></div>`;
    } else if (serverCache.loadError) {
      sectionHtml = `<div class="dash-card"><p style="color:var(--accent-red);">${esc(serverCache.loadError)}</p><button type="button" class="btn-secondary small" id="tch-retry-load">Повторить загрузку</button></div>`;
    } else {
      if (state.section === 'students') sectionHtml = renderStudentsSection(allGroups, fStudents, fSubs, fJournal, expectedTasks);
      else if (state.section === 'reviews') sectionHtml = renderReviewsSection(fStudents, fSubs);
      else if (state.section === 'journal') sectionHtml = renderJournalSection(allGroups, fStudents, fJournal);
      else if (state.section === 'analytics') sectionHtml = renderAnalyticsSection(fStudents, fSubs, fJournal, expectedTasks);
      else if (state.section === 'groups') sectionHtml = renderGroupsSection(allGroups, allStudents, teacher);
    }

    root.innerHTML = `
      <div class="tch-home-wrap">
        ${serverCache.accessDeniedMsg ? `<div class="auth-error-box" style="display:block;margin-bottom:14px;">${esc(serverCache.accessDeniedMsg)}</div>` : ''}

        <!-- TOP SUMMARY BANNER -->
        <div class="dash-card tch-hero-banner">
          <div class="tch-hero-top">
            <div>
              <span class="tech-badge auth-theme-badge">КАБИНЕТ ПРЕПОДАВАТЕЛЯ</span>
              <h2 class="tch-hero-greeting">Здравствуйте, ${esc(fullName)}!</h2>
              <p class="mono-muted">Группы: <strong>${esc(groupTitleSummary)}</strong></p>
            </div>
            <div class="tch-hero-right-col">
              <button type="button" class="btn-primary small tch-create-group-cta" id="tch-open-create-group-btn" data-open-create-group="1">+ Создать группу</button>
              <div class="tch-hero-kpis">
                <div class="tch-mini-kpi"><strong>${fStudents.length}</strong><span>Студентов</span></div>
                <div class="tch-mini-kpi"><strong>${pendingCount}</strong><span>На проверке</span></div>
                <div class="tch-mini-kpi"><strong class="accent-cyan">${overallAvg ? overallAvg + '%' : '—'}</strong><span>Успеваемость</span></div>
              </div>
            </div>
          </div>

          ${allGroups.length > 0 ? `
            <div class="tch-group-switcher" role="group" aria-label="Переключатель групп">
              <button type="button" class="tch-grp-pill ${gid === 'all' ? 'active' : ''}" data-switch-grp="all">Все группы (${allGroups.length})</button>
              ${allGroups.filter(g => !g.archived).map(g => `
                <button type="button" class="tch-grp-pill ${gid === (g.group_id || g.id) ? 'active' : ''}" data-switch-grp="${esc(g.group_id || g.id)}">${esc(g.name)}</button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <!-- 5 FUNCTIONAL WORKSPACE BLOCKS INSIDE "ГЛАВНАЯ" -->
        <div class="tch-hub-cards" role="tablist" aria-label="Инструменты преподавателя">
          <button type="button" class="tch-hub-card ${state.section === 'students' ? 'active' : ''}" data-home-sec="students">
            <span class="tch-hub-title">Мои студенты</span>
            <span class="tch-hub-meta">${fStudents.length} участн.</span>
          </button>
          <button type="button" class="tch-hub-card ${state.section === 'reviews' ? 'active' : ''}" data-home-sec="reviews">
            <span class="tch-hub-title">Проверка работ</span>
            <span class="tch-hub-meta">${pendingCount} ожидают</span>
          </button>
          <button type="button" class="tch-hub-card ${state.section === 'journal' ? 'active' : ''}" data-home-sec="journal">
            <span class="tch-hub-title">Журнал</span>
            <span class="tch-hub-meta">1 сен — 30 июн</span>
          </button>
          <button type="button" class="tch-hub-card ${state.section === 'analytics' ? 'active' : ''}" data-home-sec="analytics">
            <span class="tch-hub-title">Аналитика</span>
            <span class="tch-hub-meta">5 графиков</span>
          </button>
          <button type="button" class="tch-hub-card ${state.section === 'groups' ? 'active' : ''}" data-home-sec="groups">
            <span class="tch-hub-title">Мои группы</span>
            <span class="tch-hub-meta">${allGroups.length} гр. и коды</span>
          </button>
        </div>

        ${sectionHtml}
        ${renderModals(allJournal, teacher)}
      </div>
    `;

    bindPortalEvents(root, teacher, allGroups, allStudents, allSubs, allJournal);
  }

  function bindPortalEvents(root, teacher, groups, students, subs, journalEntries) {
    // Retry load
    const retryBtn = document.getElementById('tch-retry-load');
    if (retryBtn) retryBtn.addEventListener('click', () => { serverCache.loaded = false; refreshServerTeacherData(teacher); });

    // Account tab profile editor toggle & quick jump to Главная
    const accEditToggle = document.getElementById('tch-acc-edit-toggle');
    if (accEditToggle) {
      accEditToggle.addEventListener('click', () => {
        state.accEditOpen = !state.accEditOpen;
        renderTeacherPortal(true);
      });
    }
    const accGotoHome = document.getElementById('tch-acc-goto-home');
    if (accGotoHome) {
      accGotoHome.addEventListener('click', () => setTab('home'));
    }

    // Group switcher on Аккаунт & Главная
    root.querySelectorAll('[data-switch-grp]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeGroupId = btn.dataset.switchGrp;
        state.selectedStudentId = null;
        renderTeacherPortal(true);
      });
    });

    // Home section switcher (Students / Reviews / Journal / Analytics / Groups)
    root.querySelectorAll('[data-home-sec]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.section = btn.dataset.homeSec;
        state.selectedStudentId = null;
        state.openReviewSubId = null;
        renderTeacherPortal(true);
      });
    });

    // Students search & sort
    const searchEl = document.getElementById('tch-st-search');
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        state.searchQuery = searchEl.value;
        renderTeacherPortal(true);
        const fresh = document.getElementById('tch-st-search');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(fresh.value.length, fresh.value.length); }
      });
    }
    const sortEl = document.getElementById('tch-st-sort');
    if (sortEl) sortEl.addEventListener('change', () => { state.sortBy = sortEl.value; renderTeacherPortal(true); });

    root.querySelectorAll('[data-open-student]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.tab !== 'account') state.section = 'students';
        state.selectedStudentId = el.dataset.openStudent;
        renderTeacherPortal(true);
      });
    });

    const backSt = document.getElementById('tch-back-to-students');
    if (backSt) backSt.addEventListener('click', () => { state.selectedStudentId = null; renderTeacherPortal(true); });

    const stCmtForm = document.getElementById('tch-student-comment-form');
    if (stCmtForm) {
      stCmtForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('tch-student-comment-input');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        const res = await window.GrafikaApi.addTeacherComment(state.selectedStudentId, txt);
        if (window.GrafikaShowToast) window.GrafikaShowToast(res.ok ? 'Комментарий сохранён!' : ((res.data && res.data.error) || 'Ошибка'));
        if (res.ok) { serverCache.loaded = false; await refreshServerTeacherData(teacher); }
      });
    }

    // Reviews filters & grading
    const revSt = document.getElementById('rev-f-student');
    if (revSt) revSt.addEventListener('change', () => { state.revStudent = revSt.value; renderTeacherPortal(true); });
    const revStatus = document.getElementById('rev-f-status');
    if (revStatus) revStatus.addEventListener('change', () => { state.revStatus = revStatus.value; renderTeacherPortal(true); });
    const revDate = document.getElementById('rev-f-date');
    if (revDate) revDate.addEventListener('change', () => { state.revDate = revDate.value; renderTeacherPortal(true); });

    root.querySelectorAll('[data-toggle-review]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleReview;
        state.openReviewSubId = state.openReviewSubId === id ? null : id;
        renderTeacherPortal(true);
      });
    });

    root.querySelectorAll('[data-zoom-work-img]').forEach(el => {
      el.addEventListener('click', () => {
        state.lightboxImageUrl = el.dataset.zoomWorkImg;
        renderTeacherPortal(true);
      });
    });
    const imgClose = document.getElementById('tch-img-close');
    if (imgClose) imgClose.addEventListener('click', () => { state.lightboxImageUrl = null; renderTeacherPortal(true); });

    subs.forEach(sub => {
      const sl = document.getElementById(`rev-slider-${sub.id}`);
      const nm = document.getElementById(`rev-num-${sub.id}`);
      if (sl && nm) {
        sl.addEventListener('input', () => { nm.value = sl.value; });
        nm.addEventListener('input', () => { sl.value = nm.value; });
      }
    });

    async function submitGrade(subId, overrideStatus) {
      const nm = document.getElementById(`rev-num-${subId}`);
      const stSel = document.getElementById(`rev-status-${subId}`);
      const cmt = document.getElementById(`rev-cmt-${subId}`);
      const payload = {
        grade: nm ? Number(nm.value) : null,
        status: overrideStatus || (stSel ? stSel.value : 'teacher_graded'),
        comment: cmt ? cmt.value.trim() : ''
      };
      const res = await window.GrafikaApi.gradeTeacherSubmission(subId, payload);
      if (!res.ok) {
        if (window.GrafikaShowToast) window.GrafikaShowToast((res.data && res.data.error) || 'Ошибка сохранения оценки.');
        return;
      }
      if (window.GrafikaShowToast) window.GrafikaShowToast('Оценка сохранена и синхронизирована с журналом и профилем студента!');
      serverCache.loaded = false;
      await refreshServerTeacherData(teacher);
    }

    root.querySelectorAll('[data-submit-grade]').forEach(btn => {
      btn.addEventListener('click', () => submitGrade(btn.dataset.submitGrade, null));
    });
    root.querySelectorAll('[data-return-revision]').forEach(btn => {
      btn.addEventListener('click', () => submitGrade(btn.dataset.returnRevision, 'needs_revision'));
    });

    // Electronic Journal controls & cell modal
    const jrnYear = document.getElementById('jrn-year-select');
    if (jrnYear) jrnYear.addEventListener('change', () => { state.journalYearStart = Number(jrnYear.value); renderTeacherPortal(true); });
    root.querySelectorAll('[data-jrn-month]').forEach(btn => {
      btn.addEventListener('click', () => { state.journalMonthKey = btn.dataset.jrnMonth; renderTeacherPortal(true); });
    });
    root.querySelectorAll('[data-jrn-cell]').forEach(td => {
      td.addEventListener('click', () => {
        state.editingCell = {
          studentId: td.dataset.stId,
          groupId: td.dataset.grpId,
          date: td.dataset.date,
          studentName: td.dataset.stName
        };
        renderTeacherPortal(true);
      });
    });

    const closeJrnModal = () => { state.editingCell = null; renderTeacherPortal(true); };
    const jrnClose = document.getElementById('jrn-modal-close');
    const jrnCancel = document.getElementById('jrn-modal-cancel');
    if (jrnClose) jrnClose.addEventListener('click', closeJrnModal);
    if (jrnCancel) jrnCancel.addEventListener('click', closeJrnModal);

    const jrnForm = document.getElementById('jrn-cell-form');
    if (jrnForm && state.editingCell) {
      jrnForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const gradeVal = document.getElementById('jrn-edit-grade').value;
        const topicVal = document.getElementById('jrn-edit-topic').value;
        const cmtVal = document.getElementById('jrn-edit-comment').value;
        const res = await window.GrafikaApi.saveTeacherJournalCell({
          student_id: state.editingCell.studentId,
          group_id: state.editingCell.groupId,
          date: state.editingCell.date,
          grade: Number(gradeVal),
          topic: topicVal,
          comment: cmtVal
        });
        if (!res.ok) {
          if (window.GrafikaShowToast) window.GrafikaShowToast((res.data && res.data.error) || 'Не удалось сохранить оценку.');
          return;
        }
        state.editingCell = null;
        if (window.GrafikaShowToast) window.GrafikaShowToast('Оценка в журнале сохранена!');
        serverCache.loaded = false;
        await refreshServerTeacherData(teacher);
      });
    }

    // Group creation modal & success modal controls
    root.querySelectorAll('[data-open-create-group]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.createGroupModalOpen = true;
        state.createdGroupInfo = null;
        renderTeacherPortal(true);
        const nameInp = document.getElementById('tch-modal-grp-name');
        if (nameInp) nameInp.focus();
      });
    });

    const closeCreateGrpModal = () => { state.createGroupModalOpen = false; renderTeacherPortal(true); };
    const cgClose = document.getElementById('tch-cg-close');
    const cgCancel = document.getElementById('tch-cg-cancel');
    if (cgClose) cgClose.addEventListener('click', closeCreateGrpModal);
    if (cgCancel) cgCancel.addEventListener('click', closeCreateGrpModal);

    const cgForm = document.getElementById('tch-create-group-modal-form');
    if (cgForm) {
      cgForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errBox = document.getElementById('tch-cg-err');
        const submitBtn = document.getElementById('tch-cg-submit');
        if (errBox) errBox.style.display = 'none';
        const name = (document.getElementById('tch-modal-grp-name').value || '').trim();
        const maxRaw = (document.getElementById('tch-modal-grp-max').value || '').trim();
        const maxMembers = parseInt(maxRaw, 10);

        if (name.length < 2) {
          if (errBox) { errBox.textContent = 'Введите название группы (минимум 2 символа).'; errBox.style.display = 'block'; }
          return;
        }
        if (!maxRaw || isNaN(maxMembers) || maxMembers < 1 || maxMembers > 500 || String(maxMembers) !== maxRaw) {
          if (errBox) { errBox.textContent = 'Укажите корректное количество участников (целое число от 1 до 500).'; errBox.style.display = 'block'; }
          return;
        }

        if (submitBtn) submitBtn.disabled = true;
        const res = await window.GrafikaApi.createTeacherGroup(name, teacher.subject || 'Инженерная графика', maxMembers);
        if (submitBtn) submitBtn.disabled = false;
        if (!res.ok) {
          if (errBox) { errBox.textContent = (res.data && res.data.error) || 'Не удалось создать группу.'; errBox.style.display = 'block'; }
          return;
        }
        const created = res.data.group;
        state.createGroupModalOpen = false;
        state.createdGroupInfo = {
          id: created.id,
          name: created.name,
          code: created.code,
          teacherName: created.teacherName || getFullName(teacher),
          maxMembers: created.maxMembers || maxMembers
        };
        state.section = 'groups';
        if (window.GrafikaShowToast) window.GrafikaShowToast(`Группа «${created.name}» создана! Код: ${created.code}`);
        serverCache.loaded = false;
        await refreshServerTeacherData(teacher);
      });
    }

    const closeCreatedModal = () => { state.createdGroupInfo = null; renderTeacherPortal(true); };
    const gcClose = document.getElementById('tch-gc-close');
    const gcOpenGroups = document.getElementById('tch-gc-open-groups');
    if (gcClose) gcClose.addEventListener('click', closeCreatedModal);
    if (gcOpenGroups) {
      gcOpenGroups.addEventListener('click', () => {
        state.createdGroupInfo = null;
        state.section = 'groups';
        renderTeacherPortal(true);
      });
    }

    root.querySelectorAll('[data-copy-code]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try { if (navigator.clipboard) await navigator.clipboard.writeText(btn.dataset.copyCode); } catch (e) {}
        if (window.GrafikaShowToast) window.GrafikaShowToast(`Код ${btn.dataset.copyCode} скопирован!`);
      });
    });
    root.querySelectorAll('[data-share-code]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const text = `Приглашение в группу «${btn.dataset.grpName}» (GRAFIX LAB). Код: ${btn.dataset.shareCode}`;
        try { if (navigator.clipboard) await navigator.clipboard.writeText(text); } catch (e) {}
        if (window.GrafikaShowToast) window.GrafikaShowToast(`Приглашение с кодом ${btn.dataset.shareCode} скопировано!`);
      });
    });
    root.querySelectorAll('[data-rotate-code]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const res = await window.GrafikaApi.rotateTeacherGroupCode(btn.dataset.rotateCode);
        if (res.ok && window.GrafikaShowToast) window.GrafikaShowToast(`Новый код: ${res.data.code}`);
        serverCache.loaded = false;
        await refreshServerTeacherData(teacher);
      });
    });
    root.querySelectorAll('[data-toggle-code]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await window.GrafikaApi.toggleTeacherGroupCode(btn.dataset.toggleCode);
        serverCache.loaded = false;
        await refreshServerTeacherData(teacher);
      });
    });
    root.querySelectorAll('[data-toggle-members]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.expandedGroupId = state.expandedGroupId === btn.dataset.toggleMembers ? null : btn.dataset.toggleMembers;
        renderTeacherPortal(true);
      });
    });
    root.querySelectorAll('[data-archive-grp]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await window.GrafikaApi.archiveTeacherGroup(btn.dataset.archiveGrp);
        serverCache.loaded = false;
        await refreshServerTeacherData(teacher);
      });
    });
    root.querySelectorAll('[data-delete-grp]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await window.GrafikaApi.deleteTeacherGroup(btn.dataset.deleteGrp);
        serverCache.loaded = false;
        await refreshServerTeacherData(teacher);
      });
    });
    root.querySelectorAll('[data-remove-member]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await window.GrafikaApi.removeTeacherGroupMember(btn.dataset.removeGrp, btn.dataset.removeMember);
        if (window.GrafikaShowToast) window.GrafikaShowToast('Студент убран из группы (история оценок сохранена).');
        serverCache.loaded = false;
        await refreshServerTeacherData(teacher);
      });
    });

    // Account profile edit form
    const profForm = document.getElementById('tch-profile-edit-form');
    if (profForm) {
      profForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await window.GrafikaApi.updateTeacherProfile({
          fullName: document.getElementById('tch-edit-fullname').value.trim(),
          institution: document.getElementById('tch-edit-inst').value.trim(),
          position: document.getElementById('tch-edit-pos').value.trim(),
          subject: document.getElementById('tch-edit-subj').value.trim()
        });
        if (!res.ok) {
          if (window.GrafikaShowToast) window.GrafikaShowToast((res.data && res.data.error) || 'Ошибка обновления профиля.');
          return;
        }
        if (res.data && res.data.user && window.GrafikaAuth.upsertLocalAccount) {
          window.GrafikaAuth.upsertLocalAccount(res.data.user);
        }
        if (window.GrafikaEdu && window.GrafikaEdu.syncAllAccountUI) {
          window.GrafikaEdu.syncAllAccountUI();
        }
        if (window.GrafikaShowToast) window.GrafikaShowToast('Личные данные обновлены!');
        renderTeacherPortal(true);
      });
    }
  }

  return {
    renderTeacherPortal,
    setTab,
    openStudentByDirectUrl,
    refreshServerTeacherData
  };
})();
