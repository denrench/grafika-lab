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

  function getTodayLocalIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  let state = {
    tab: 'home', // Teacher workspace is unified on Главная; regular Аккаунт opens #view-account
    section: 'students', // 5 sections on Teacher Главная: 'students' | 'groups' | 'journal' | 'reviews' | 'analytics'
    activeGroupId: 'all', // Global group filter on 'home'
    accEditOpen: false, // Collapsible profile editor inside Главная hero banner
    // Students list
    searchQuery: '',
    sortBy: 'lname_asc',
    selectedStudentId: null,
    // Reviews (3-level drill-down: Groups -> Group Students -> Student Detailed Review)
    revGroupId: null,
    revStudentId: null,
    revGroupFilter: 'all', // 'all' | 'has_pending' | 'in_progress' | 'needs_revision' | 'all_checked'
    revStudent: 'all',
    revStatus: 'all',
    revDate: '',
    openReviewSubId: null,
    annotMode: 'error', // 'error' | 'good'
    draftAnnotations: {}, // { [subId]: [{ x, y, type, note }] }
    lightboxImageUrl: null,
    // Analytics (2-level: Group Comparison -> Group Deep-Dive)
    analyticsGroupId: null,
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
      pending_review: 'Отправлено',
      sent: 'Отправлено',
      reviewing: 'На проверке',
      auto_graded: 'Проверено',
      teacher_graded: 'Проверено',
      graded: 'Проверено',
      needs_revision: 'Требует доработки'
    };
    return map[st] || st || 'Отправлено';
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

    const lessonsDone = Array.isArray(st.completedLessons) ? st.completedLessons.length : 0;
    const pracObj = (st.practiceResults && typeof st.practiceResults === 'object') ? st.practiceResults : {};
    const pracDoneFromMap = Object.values(pracObj).filter(r => r && r.status === 'done').length;
    const practiceDone = Math.max(pracDoneFromMap, mySubs.filter(s => s.status !== 'needs_revision').length, gh.length);
    const readChaptersCount = Array.isArray(st.readChapters) ? st.readChapters.length : 0;
    const doneCount = Math.max(lessonsDone + practiceDone, gh.length, mySubs.length);
    const expected = Math.max(totalExpectedTasks || 12, lessonsDone + practiceDone);
    const undoneCount = Math.max(0, 24 - (lessonsDone + practiceDone));
    const progress = Math.min(100, Math.round(((lessonsDone + practiceDone + readChaptersCount * 0.5) / 24) * 100));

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
      lessonsDone,
      practiceDone,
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
    state.tab = 'home';
    if (['students', 'groups', 'journal', 'reviews', 'analytics'].includes(tabName)) {
      state.section = tabName;
    }
    state.selectedStudentId = null;
    state.openReviewSubId = null;
    state.editingCell = null;
    renderTeacherPortal(true);
    const teacher = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (teacher && teacher.role === 'teacher') {
      refreshServerTeacherData(teacher);
    }
    document.querySelectorAll('[data-teacher-tab]').forEach(b => {
      b.classList.toggle('active', b.dataset.teacherTab === state.tab);
    });
    const topHomeBtn = document.getElementById('topbar-home-btn');
    const topAccBtn = document.getElementById('topbar-account-btn');
    if (topHomeBtn) topHomeBtn.classList.add('active');
    if (topAccBtn) topAccBtn.classList.remove('active');
  }

  let seenSubmissionIds = null;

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
        const freshSubs = (subRes.ok && subRes.data && subRes.data.submissions) || [];
        // Real notification when a new student work arrives
        if (seenSubmissionIds !== null) {
          const brandNew = freshSubs.filter(s => (s.status === 'sent' || s.status === 'pending_review') && !seenSubmissionIds.has(s.id));
          if (brandNew.length > 0 && window.GrafikaShowToast) {
            const first = brandNew[0];
            window.GrafikaShowToast(`🔔 Новая работа на проверку от ${first.studentName}: «${first.taskTitle}»`);
          }
        }
        seenSubmissionIds = new Set(freshSubs.map(s => s.id));
        serverCache.submissions = freshSubs;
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

  // ---- SECTION 2.1: MY STUDENTS (DEDUPLICATED, NUMBERED 1..N, ALPHABETICAL BY SURNAME) ----
  function renderStudentsSection(groups, students, subs, journalEntries, expectedTasks) {
    if (state.selectedStudentId) {
      const st = students.find(s => s.id === state.selectedStudentId);
      if (st) return renderStudentDetail(st, subs, journalEntries, expectedTasks);
    }

    // Strict deduplication by student id
    const seenIds = new Set();
    const uniqueStudents = students.filter(st => {
      if (!st || !st.id || seenIds.has(st.id)) return false;
      seenIds.add(st.id);
      return true;
    });

    let enriched = uniqueStudents.map(st => ({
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
            <p class="mono-muted">Единый нумерованный список студентов ваших групп (сортировка по фамилии в алфавитном порядке).</p>
          </div>
          <div class="tch-filters-row">
            <input type="text" id="tch-st-search" class="tch-filter-input" placeholder="Поиск по ФИО..." value="${esc(state.searchQuery)}" />
            <select id="tch-st-sort" class="tch-filter-select">
              <option value="lname_asc" ${state.sortBy === 'lname_asc' ? 'selected' : ''}>По фамилии (А → Я)</option>
              <option value="lname_desc" ${state.sortBy === 'lname_desc' ? 'selected' : ''}>По фамилии (Я → А)</option>
              <option value="progress_desc" ${state.sortBy === 'progress_desc' ? 'selected' : ''}>Прогресс (высокий → низкий)</option>
              <option value="progress_asc" ${state.sortBy === 'progress_asc' ? 'selected' : ''}>Прогресс (низкий → высокий)</option>
              <option value="grade_desc" ${state.sortBy === 'grade_desc' ? 'selected' : ''}>Средняя оценка (↓)</option>
              <option value="attention_desc" ${state.sortBy === 'attention_desc' ? 'selected' : ''}>Требуют внимания (сначала)</option>
            </select>
          </div>
        </div>

        ${enriched.length === 0 ? `
          <div class="tch-empty-state">
            <p>В выбранной группе пока нет студентов. Перейдите в раздел <strong>«Мои группы»</strong> на этой странице, чтобы создать группу и скопировать код приглашения.</p>
          </div>
        ` : `
          <div class="tch-students-table-wrap">
            <table class="tch-data-table">
              <thead>
                <tr>
                  <th style="width:46px;">№</th>
                  <th>Фамилия и имя</th>
                  <th>Группа</th>
                  <th>Пройдено уроков</th>
                  <th>Выполнено заданий</th>
                  <th>Прогресс</th>
                  <th>Ср. оценка</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${enriched.map(({ st, fullName, stats }, idx) => {
                  return `
                    <tr class="tch-st-table-row" data-open-student="${esc(st.id)}" style="cursor:pointer;">
                      <td><strong class="mono-muted">${idx + 1}</strong></td>
                      <td>
                        <strong>${esc(fullName)}</strong>
                        ${st.lastActivity ? `<div class="mono-muted" style="font-size:11.5px;">Активность: ${esc(st.lastActivity)}</div>` : ''}
                      </td>
                      <td><span class="tch-pill-tag">${esc(st.group || 'Без группы')}</span></td>
                      <td><strong>${stats.lessonsDone}</strong> <span class="mono-muted">/ 12</span></td>
                      <td><strong>${stats.practiceDone}</strong></td>
                      <td>
                        <div class="tch-mini-progress">
                          <div class="tch-mini-progress-bar"><div style="width:${stats.progress}%"></div></div>
                          <span>${stats.progress}%</span>
                        </div>
                      </td>
                      <td><strong class="accent-cyan">${stats.avg ? stats.avg + '%' : '—'}</strong></td>
                      <td><button type="button" class="btn-secondary small" data-open-student="${esc(st.id)}">Карточка →</button></td>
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
            <p class="mono-muted">Группа: <strong>${esc(st.group || '—')}</strong> • Последняя активность: <strong>${esc(st.lastActivity || '—')}</strong></p>
          </div>
          <div class="tch-badges-wrap">
            ${stats.badges.map(b => `<span class="tch-status-pill ${b.cls}">${esc(b.text)}</span>`).join('')}
          </div>
        </div>

        <div class="tch-kpi-grid" style="margin-bottom:18px;">
          <div class="tch-kpi-box"><span class="tch-kpi-val accent-cyan">${stats.progress}%</span><span class="tch-kpi-lbl">Общий прогресс</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${stats.lessonsDone} / 12</span><span class="tch-kpi-lbl">Пройдено уроков</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${stats.practiceDone}</span><span class="tch-kpi-lbl">Выполнено заданий</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val accent-cyan">${stats.avg ? stats.avg + '%' : '—'}</span><span class="tch-kpi-lbl">Средний балл тестов</span></div>
        </div>

        <div class="edu-box" style="margin-bottom:16px;">
          <h4>Пройденные уроки и изученные главы</h4>
          <div class="tch-badges-wrap" style="margin-top:8px;">
            ${(st.completedLessons || []).length
              ? (st.completedLessons || []).map(lid => `<span class="tch-status-pill good">Урок ${esc(String(lid).replace('les-', ''))} ✓</span>`).join('')
              : '<span class="mono-muted">Пройденных уроков пока нет.</span>'}
            ${(st.readChapters || []).map(cid => `<span class="tch-status-pill neutral">Глава ${esc(cid)}</span>`).join('')}
          </div>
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

  const LESSON_CATALOG = [
    { id: 'les-01', num: '01', title: 'Основы инженерной графики и ЕСКД' },
    { id: 'les-02', num: '02', title: 'Чертёжные линии ГОСТ, форматы и масштабы' },
    { id: 'les-03', num: '03', title: 'Деление отрезков, перпендикуляры и сопряжения' },
    { id: 'les-04', num: '04', title: 'Плоские фигуры: окружности, дуги и многоугольники' },
    { id: 'les-05', num: '05', title: 'Многогранники и тела вращения в 3D' },
    { id: 'les-06', num: '06', title: 'Три основных вида предмета (V, H, W)' },
    { id: 'les-07', num: '07', title: 'Эпюр Монжа и построение третьего вида через 45°' },
    { id: 'les-08', num: '08', title: 'Изометрические оси 120° и построение овала' },
    { id: 'les-09', num: '09', title: 'Разрезы и сечения деталей по ГОСТ 2.305' },
    { id: 'les-10', num: '10', title: 'Нанесение размеров и предельных отклонений' },
    { id: 'les-11', num: '11', title: 'Резьбовые и разъёмные соединения' },
    { id: 'les-12', num: '12', title: 'Чтение и деталирование сборочных чертежей' }
  ];

  function getStudentStartedCount(st) {
    const startedObj = (st && st.startedLessons && typeof st.startedLessons === 'object') ? st.startedLessons : {};
    const compArr = Array.isArray(st && st.completedLessons) ? st.completedLessons : [];
    return new Set([...Object.keys(startedObj), ...compArr]).size;
  }

  function getStudentInProgressCount(st) {
    const startedObj = (st && st.startedLessons && typeof st.startedLessons === 'object') ? st.startedLessons : {};
    const compSet = new Set(Array.isArray(st && st.completedLessons) ? st.completedLessons : []);
    return Object.keys(startedObj).filter(id => !compSet.has(id)).length;
  }

  // ---- SECTION 3: 3-LEVEL WORK REVIEWS (GROUPS -> GROUP STUDENTS -> STUDENT DETAILED REVIEW & DRAWING ANNOTATIONS) ----
  function renderReviewsSection(allGroups, allStudents, allSubs, allJournal, expectedTasks) {
    const activeGroups = allGroups.filter(g => !g.archived);

    // LEVEL 1: LIST OF TEACHER'S GROUPS
    if (!state.revGroupId) {
      return `
        <div class="dash-card tch-section-card">
          <div class="tch-section-head">
            <div>
              <h3 class="tch-section-title">Проверка работ — выберите группу (${activeGroups.length})</h3>
              <p class="mono-muted">Нажмите на группу, чтобы увидеть студентов, начатые ими уроки и работы на проверку.</p>
            </div>
          </div>
          ${activeGroups.length === 0 ? `
            <div class="tch-empty-state">
              <p>У вас пока нет учебных групп. Создайте группу в разделе <strong>«Аккаунт → Мои группы»</strong>.</p>
            </div>
          ` : `
            <div class="tch-rev-groups-grid">
              ${activeGroups.map(g => {
                const gid = g.group_id || g.id;
                const grpStudents = allStudents.filter(s => s.group_id === gid || s.groupId === gid);
                const stIds = new Set(grpStudents.map(s => s.id));
                const grpSubs = allSubs.filter(s => s.group_id === gid || s.groupId === gid || stIds.has(s.student_id) || stIds.has(s.studentId));
                const startedSum = grpStudents.reduce((sum, st) => sum + getStudentStartedCount(st), 0);
                const pendingCnt = grpSubs.filter(s => s.status === 'sent' || s.status === 'pending_review' || s.status === 'reviewing').length;
                const avgProg = grpStudents.length
                  ? Math.round(grpStudents.reduce((sum, st) => sum + analyzeStudent(st, grpSubs, allJournal, expectedTasks).progress, 0) / grpStudents.length)
                  : 0;
                return `
                  <button type="button" class="tch-rev-group-card" data-rev-open-group="${esc(gid)}">
                    <div class="tch-rev-grp-top">
                      <strong class="tch-rev-grp-name">${esc(g.name)}</strong>
                      ${pendingCnt > 0 ? `<span class="status-chip pending">${pendingCnt} ждут проверки</span>` : `<span class="status-chip done">Всё проверено</span>`}
                    </div>
                    <div class="tch-rev-grp-metrics">
                      <div><span>Студентов</span><strong>${grpStudents.length}</strong></div>
                      <div><span>Начато уроков</span><strong>${startedSum}</strong></div>
                      <div><span>Ожидают проверки</span><strong class="accent-cyan">${pendingCnt}</strong></div>
                      <div><span>Прогресс группы</span><strong>${avgProg}%</strong></div>
                    </div>
                    <div class="tch-mini-progress" style="margin-top:10px;">
                      <div class="tch-mini-progress-bar"><div style="width:${avgProg}%"></div></div>
                      <span>${avgProg}%</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          `}
        </div>
      `;
    }

    const activeGrp = allGroups.find(g => (g.group_id || g.id) === state.revGroupId);
    const grpStudents = allStudents
      .filter(s => s.group_id === state.revGroupId || s.groupId === state.revGroupId)
      .slice()
      .sort((a, b) => getFullName(a).localeCompare(getFullName(b), 'ru'));
    const grpStIds = new Set(grpStudents.map(s => s.id));
    const grpSubs = allSubs.filter(s => s.group_id === state.revGroupId || s.groupId === state.revGroupId || grpStIds.has(s.student_id) || grpStIds.has(s.studentId));

    // LEVEL 2: STUDENTS INSIDE SELECTED GROUP + 5 FILTERS
    if (!state.revStudentId) {
      const enriched = grpStudents.map(st => {
        const stSubs = grpSubs.filter(s => s.student_id === st.id || s.studentId === st.id);
        const stats = analyzeStudent(st, stSubs, allJournal, expectedTasks);
        const startedCnt = getStudentStartedCount(st);
        const inProgCnt = getStudentInProgressCount(st);
        const completedCnt = Array.isArray(st.completedLessons) ? st.completedLessons.length : 0;
        const pendingCnt = stSubs.filter(s => s.status === 'sent' || s.status === 'pending_review' || s.status === 'reviewing').length;
        const checkedCnt = stSubs.filter(s => s.status === 'teacher_graded' || s.status === 'graded').length;
        const revisionCnt = stSubs.filter(s => s.status === 'needs_revision').length;
        return { st, fullName: getFullName(st), stats, startedCnt, inProgCnt, completedCnt, pendingCnt, checkedCnt, revisionCnt, totalSubs: stSubs.length };
      });

      const filtered = enriched.filter(row => {
        if (state.revGroupFilter === 'has_pending') return row.pendingCnt > 0;
        if (state.revGroupFilter === 'in_progress') return row.inProgCnt > 0;
        if (state.revGroupFilter === 'needs_revision') return row.revisionCnt > 0;
        if (state.revGroupFilter === 'all_checked') return row.totalSubs > 0 && row.pendingCnt === 0 && row.revisionCnt === 0;
        return true;
      });

      return `
        <div class="dash-card tch-section-card">
          <div class="tch-section-head">
            <div>
              <button type="button" class="auth-back-btn" id="tch-rev-back-groups" style="margin-bottom:8px;">← Назад к группам</button>
              <h3 class="tch-section-title">Группа «${esc(activeGrp ? activeGrp.name : 'Группа')}» — проверка работ (${filtered.length})</h3>
              <p class="mono-muted">Нажмите на студента, чтобы открыть его уроки, начатые задания, чертежи и подробную проверку.</p>
            </div>
          </div>

          <div class="tch-rev-filter-pills" role="group" aria-label="Фильтр студентов">
            <button type="button" class="tch-grp-pill ${state.revGroupFilter === 'all' ? 'active' : ''}" data-rev-filter="all">Все студенты (${enriched.length})</button>
            <button type="button" class="tch-grp-pill ${state.revGroupFilter === 'has_pending' ? 'active' : ''}" data-rev-filter="has_pending">Есть работы на проверку (${enriched.filter(r => r.pendingCnt > 0).length})</button>
            <button type="button" class="tch-grp-pill ${state.revGroupFilter === 'in_progress' ? 'active' : ''}" data-rev-filter="in_progress">Начатые незавершённые (${enriched.filter(r => r.inProgCnt > 0).length})</button>
            <button type="button" class="tch-grp-pill ${state.revGroupFilter === 'needs_revision' ? 'active' : ''}" data-rev-filter="needs_revision">Требуют доработки (${enriched.filter(r => r.revisionCnt > 0).length})</button>
            <button type="button" class="tch-grp-pill ${state.revGroupFilter === 'all_checked' ? 'active' : ''}" data-rev-filter="all_checked">Все работы проверены (${enriched.filter(r => r.totalSubs > 0 && r.pendingCnt === 0 && r.revisionCnt === 0).length})</button>
          </div>

          ${filtered.length === 0 ? `
            <div class="tch-empty-state"><p>По выбранному фильтру студентов в группе нет.</p></div>
          ` : `
            <div class="tch-students-table-wrap">
              <table class="tch-data-table">
                <thead>
                  <tr>
                    <th style="width:42px;">№</th>
                    <th>Фамилия и имя</th>
                    <th>Прогресс</th>
                    <th>Начато</th>
                    <th>Завершено</th>
                    <th>На проверке</th>
                    <th>Проверено</th>
                    <th>Успеваемость</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map((r, i) => `
                    <tr class="tch-st-table-row" data-rev-open-student="${esc(r.st.id)}" style="cursor:pointer;">
                      <td><strong class="mono-muted">${i + 1}</strong></td>
                      <td><strong>${esc(r.fullName)}</strong></td>
                      <td>
                        <div class="tch-mini-progress">
                          <div class="tch-mini-progress-bar"><div style="width:${r.stats.progress}%"></div></div>
                          <span>${r.stats.progress}%</span>
                        </div>
                      </td>
                      <td><strong>${r.startedCnt}</strong></td>
                      <td><strong>${r.completedCnt}</strong></td>
                      <td>${r.pendingCnt > 0 ? `<span class="status-chip pending">${r.pendingCnt}</span>` : '<span class="mono-muted">0</span>'}</td>
                      <td><strong>${r.checkedCnt}</strong></td>
                      <td><strong class="accent-cyan">${r.stats.avg ? r.stats.avg + '%' : '—'}</strong></td>
                      <td><button type="button" class="btn-secondary small" data-rev-open-student="${esc(r.st.id)}">Проверить →</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      `;
    }

    // LEVEL 3: SELECTED STUDENT'S LESSONS (5 STATUSES) + DETAILED RUBRIC & DRAWING ANNOTATIONS
    const st = grpStudents.find(s => s.id === state.revStudentId);
    if (!st) {
      state.revStudentId = null;
      return renderReviewsSection(allGroups, allStudents, allSubs, allJournal, expectedTasks);
    }
    const stFullName = getFullName(st);
    const stSubs = grpSubs.filter(s => s.student_id === st.id || s.studentId === st.id);
    const startedMap = (st.startedLessons && typeof st.startedLessons === 'object') ? st.startedLessons : {};
    const compSet = new Set(Array.isArray(st.completedLessons) ? st.completedLessons : []);
    const stStats = analyzeStudent(st, stSubs, allJournal, expectedTasks);

    return `
      <div class="dash-card tch-section-card">
        <div class="tch-section-head">
          <div>
            <button type="button" class="auth-back-btn" id="tch-rev-back-students" style="margin-bottom:8px;">← Назад к студентам группы «${esc(activeGrp ? activeGrp.name : '')}»</button>
            <h3 class="tch-section-title">${esc(stFullName)} — проверка уроков и работ</h3>
            <p class="mono-muted">Группа: <strong>${esc(st.group || '')}</strong> • Прогресс: <strong>${stStats.progress}%</strong> • Успеваемость: <strong>${stStats.avg ? stStats.avg + '%' : '—'}</strong></p>
          </div>
        </div>

        <div class="edu-box" style="margin-bottom:18px;">
          <h4>Уроки студента (Не начат / В процессе / Ожидает проверки / Проверено / Требует доработки)</h4>
          <div class="tch-lesson-status-grid">
            ${LESSON_CATALOG.map(les => {
              const stInfo = startedMap[les.id] || null;
              const isComp = compSet.has(les.id);
              const lesSub = stSubs.find(s => s.lessonId === les.id || (s.taskTitle && s.taskTitle.includes(les.title.slice(0, 14))));
              let stLabel = 'Не начат';
              let stCls = 'neutral';
              if (lesSub) {
                if (lesSub.status === 'teacher_graded' || lesSub.status === 'graded') { stLabel = `Проверено (${lesSub.grade}%)`; stCls = 'done'; }
                else if (lesSub.status === 'needs_revision') { stLabel = 'Требует доработки'; stCls = 'warn'; }
                else { stLabel = 'Ожидает проверки'; stCls = 'pending'; }
              } else if (isComp) {
                stLabel = 'Проверено'; stCls = 'done';
              } else if (stInfo) {
                stLabel = 'В процессе'; stCls = 'pending';
              }
              const progPct = isComp ? 100 : (stInfo ? (stInfo.progressPct || 25) : 0);
              const stages = stInfo && Array.isArray(stInfo.stagesCompleted) ? stInfo.stagesCompleted : [];
              return `
                <div class="tch-les-stat-card">
                  <div class="tch-les-stat-top">
                    <span class="mono-muted" style="font-size:11px;font-weight:700;">УРОК ${les.num}</span>
                    <span class="status-chip ${stCls}">${esc(stLabel)}</span>
                  </div>
                  <div class="tch-les-stat-title">${esc(les.title)}</div>
                  ${stInfo ? `<div class="mono-muted" style="font-size:11px;margin-top:4px;">Начат: ${esc(stInfo.startedAt)} • Прогресс: ${progPct}%</div>` : ''}
                  ${stages.length ? `<div class="mono-muted" style="font-size:11px;margin-top:3px;">Этапы: ${esc(stages.join(' → '))}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <h4 style="margin:0 0 12px;">Отправленные работы студента (${stSubs.length})</h4>
        ${stSubs.length === 0 ? `
          <div class="tch-empty-state"><p>Студент ещё не отправлял работы на проверку. Оценку можно выставить только после начала или отправки задания.</p></div>
        ` : stSubs.map((sub, idx) => {
          const isOpen = state.openReviewSubId === sub.id;
          const initScore = sub.grade !== null && sub.grade !== undefined ? sub.grade : (sub.autoScore !== null && sub.autoScore !== undefined ? sub.autoScore : 80);
          const secLabel = sub.section || 'Практика';
          const dr = sub.detailedReview || {};
          const pins = state.draftAnnotations[sub.id] !== undefined
            ? state.draftAnnotations[sub.id]
            : (Array.isArray(sub.annotations) ? sub.annotations : []);

          return `
            <div class="tch-review-card ${isOpen ? 'is-open' : ''}">
              <div class="tch-review-top">
                <div>
                  <div class="tch-grp-title-row">
                    <span class="mono-muted" style="font-weight:800;">#${idx + 1}</span>
                    <strong>${esc(sub.taskTitle)}</strong>
                    <span class="tch-pill-tag">${esc(secLabel)}</span>
                    <span class="status-chip ${statusClass(sub.status)}">${statusLabel(sub.status)}</span>
                  </div>
                  <div class="mono-muted" style="font-size:12px;margin-top:4px;">
                    Отправлено: ${esc(sub.submittedAt)}
                    ${sub.gradedAt ? ` • Проверено: ${esc(sub.gradedAt)}` : ''}
                    ${sub.grade !== null && sub.grade !== undefined ? ` • Итоговая оценка: <strong class="accent-cyan">${sub.grade}%</strong>` : ''}
                  </div>
                </div>
                <button type="button" class="btn-secondary small" data-toggle-review="${esc(sub.id)}">${isOpen ? 'Свернуть' : 'Открыть проверку'}</button>
              </div>

              ${isOpen ? `
                <div class="tch-review-drawer">
                  <div class="tch-two-col-grid">
                    <div class="edu-box">
                      <h4>Работа студента и визуальные отметки</h4>
                      <p style="font-size:13.5px;margin-bottom:8px;">${esc(sub.workSummary || 'Работа отправлена студентом.')}</p>
                      ${sub.imageUrl ? `
                        <div class="tch-annot-toolbar">
                          <button type="button" class="mini-btn ${state.annotMode === 'error' ? 'active' : ''}" data-annot-mode="error">✕ Отметить ошибку</button>
                          <button type="button" class="mini-btn ${state.annotMode === 'good' ? 'active' : ''}" data-annot-mode="good">✓ Удачный элемент</button>
                          <button type="button" class="mini-btn" data-zoom-work-img="${esc(sub.imageUrl)}">🔍 Увеличить</button>
                        </div>
                        <div class="tch-annot-stage is-editable" data-annot-stage="${esc(sub.id)}" title="Нажмите на чертёж, чтобы поставить отметку">
                          <img src="${esc(sub.imageUrl)}" alt="Работа студента" class="tch-annot-img" />
                          ${pins.map((p, pi) => `
                            <span class="tch-annot-pin ${p.type === 'good' ? 'is-good' : 'is-err'}" style="left:${Number(p.x)}%;top:${Number(p.y)}%;" title="${esc(p.note || '')}">${pi + 1}</span>
                          `).join('')}
                        </div>
                        ${pins.length ? `
                          <div class="tch-annot-legend">
                            ${pins.map((p, pi) => `
                              <div class="tch-annot-legend-row">
                                <span class="tch-annot-dot ${p.type === 'good' ? 'is-good' : 'is-err'}">${pi + 1}</span>
                                <span><strong>${p.type === 'good' ? 'Удачный элемент' : 'Ошибка'}:</strong> ${esc(p.note || 'Отметка на чертеже')}</span>
                                <button type="button" class="mini-btn" data-annot-del="${esc(sub.id)}" data-annot-idx="${pi}">✕</button>
                              </div>
                            `).join('')}
                          </div>
                        ` : '<p class="mono-muted" style="font-size:11.5px;margin-top:6px;">Нажмите на любое место чертежа, чтобы отметить ошибку или удачный элемент.</p>'}
                      ` : ''}
                    </div>

                    <div class="edu-box">
                      <h4>Критерии выполнения и автоматический разбор</h4>
                      <div class="mono-muted" style="font-size:12.5px;margin-bottom:8px;">
                        Раздел: <strong>${esc(secLabel)}</strong><br/>
                        Критерии: ${esc(sub.expectedAnswer || 'Точность линий ГОСТ 2.303, проекционные связи, габаритные размеры')}<br/>
                        ${sub.autoScore !== null && sub.autoScore !== undefined ? `Автооценка теста: <strong>${sub.autoScore}%</strong>` : ''}
                      </div>
                      ${asArr(sub.errors).length ? `
                        <strong style="font-size:12.5px;">Зафиксированные ошибки:</strong>
                        ${asArr(sub.errors).map(e => `<div class="tch-err-line">• ${esc(e)}</div>`).join('')}
                      ` : '<p class="mono-muted">Автоматических ошибок не зафиксировано.</p>'}
                    </div>
                  </div>

                  <div class="tch-manual-grade-box">
                    <h4>Подробная проверка по критериям</h4>
                    <div class="tch-rubric-form-grid">
                      <div class="form-field">
                        <label for="rev-good-${esc(sub.id)}">✓ Что выполнено хорошо</label>
                        <textarea id="rev-good-${esc(sub.id)}" rows="2" class="tch-textarea" placeholder="Удачно выполненные элементы...">${esc(dr.goodPoints || '')}</textarea>
                      </div>
                      <div class="form-field">
                        <label for="rev-err-${esc(sub.id)}">✕ Обнаруженные ошибки</label>
                        <textarea id="rev-err-${esc(sub.id)}" rows="2" class="tch-textarea" placeholder="Ошибки в чертеже или расчётах...">${esc(dr.foundErrors || '')}</textarea>
                      </div>
                      <div class="form-field">
                        <label for="rev-fix-${esc(sub.id)}">🔧 Что необходимо исправить</label>
                        <textarea id="rev-fix-${esc(sub.id)}" rows="2" class="tch-textarea" placeholder="Что нужно доработать...">${esc(dr.toFix || '')}</textarea>
                      </div>
                      <div class="form-field">
                        <label for="rev-cmt-${esc(sub.id)}">💬 Комментарий преподавателя</label>
                        <textarea id="rev-cmt-${esc(sub.id)}" rows="2" class="tch-textarea" placeholder="Индивидуальный комментарий студенту...">${esc(sub.comment || '')}</textarea>
                      </div>
                    </div>

                    <div class="tch-grade-controls" style="margin-top:12px;">
                      <label><strong>Итоговая оценка (0–100):</strong></label>
                      <input type="range" min="0" max="100" value="${initScore}" id="rev-slider-${esc(sub.id)}" class="tch-grade-slider" />
                      <input type="number" min="0" max="100" value="${initScore}" id="rev-num-${esc(sub.id)}" class="tch-score-num" />
                      <select id="rev-status-${esc(sub.id)}" class="tch-filter-select">
                        <option value="teacher_graded" ${sub.status === 'teacher_graded' || sub.status === 'graded' || sub.status === 'sent' || sub.status === 'pending_review' ? 'selected' : ''}>Проверено</option>
                        <option value="needs_revision" ${sub.status === 'needs_revision' ? 'selected' : ''}>Требует доработки</option>
                        <option value="reviewing" ${sub.status === 'reviewing' ? 'selected' : ''}>На проверке</option>
                      </select>
                    </div>
                    <div class="mono-muted" style="font-size:11.5px;margin-bottom:10px;">Дата и время проверки фиксируются сервером автоматически (${getTodayLocalIso()}) — ручная подмена даты невозможна.</div>

                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                      <button type="button" class="btn-primary small" data-submit-grade="${esc(sub.id)}">Сохранить проверку</button>
                      <button type="button" class="btn-secondary small" data-return-revision="${esc(sub.id)}">Требует доработки</button>
                    </div>

                    ${asArr(sub.gradeHistory).length ? `
                      <div class="tch-audit-box">
                        <strong>История выставления и изменения оценок (${asArr(sub.gradeHistory).length})</strong>
                        ${asArr(sub.gradeHistory).map(h => `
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
                        const todayIso = getTodayLocalIso();
                        const isPast = d.iso < todayIso;
                        const isFuture = d.iso > todayIso;
                        const isLocked = isPast || isFuture;
                        const cellCls = hasVal ? (cell.grade >= 85 ? 'val-high' : (cell.grade >= 60 ? 'val-mid' : 'val-low')) : 'val-empty';
                        const titleTxt = isFuture
                          ? `${d.iso} — Оценку можно выставить только после начала выполнения соответствующего задания`
                          : (isPast
                            ? (hasVal ? `${cell.grade}% — прошедшая дата` : `${d.iso} — нельзя ставить оценку задним числом`)
                            : (hasVal ? `${cell.grade}% — нажмите для редактирования` : `Выставить оценку за сегодня (${d.iso})`));
                        return `
                          <td class="jrn-cell ${d.isWeekend ? 'is-weekend' : ''} ${isLocked ? 'is-past-locked' : ''} ${cellCls}"
                              data-jrn-cell="1"
                              data-date-state="${isFuture ? 'future' : (isPast ? 'past' : 'today')}"
                              data-st-id="${esc(st.id)}"
                              data-grp-id="${esc(stGroupId)}"
                              data-date="${d.iso}"
                              data-st-name="${esc(fullName)}"
                              title="${titleTxt}">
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

  // ---- SECTION 5: 2-LEVEL ANALYTICS (GROUP COMPARISON FIRST -> GROUP DEEP-DIVE) ----
  function renderAnalyticsSection(allGroups, allStudents, allSubs, allJournal, expectedTasks) {
    const activeGroups = allGroups.filter(g => !g.archived);

    // Build real per-group comparison stats
    const groupRows = activeGroups.map(g => {
      const gid = g.group_id || g.id;
      const gStudents = allStudents.filter(s => s.group_id === gid || s.groupId === gid);
      const stIds = new Set(gStudents.map(s => s.id));
      const gSubs = allSubs.filter(s => s.group_id === gid || s.groupId === gid || stIds.has(s.student_id) || stIds.has(s.studentId));
      const gJrn = allJournal.filter(j => j.group_id === gid || stIds.has(j.student_id));
      const data = buildGroupAnalyticsData(gStudents, gSubs, gJrn, expectedTasks);
      const avgLessonPct = gStudents.length
        ? Math.round(gStudents.reduce((s, st) => s + Math.min(100, Math.round(((Array.isArray(st.completedLessons) ? st.completedLessons.length : 0) / 12) * 100)), 0) / gStudents.length)
        : 0;
      const unfinishedLessons = gStudents.reduce((s, st) => s + getStudentInProgressCount(st), 0);
      const pts = data.perfLinePoints;
      const delta = pts.length >= 2 ? (pts[pts.length - 1].val - pts[0].val) : 0;
      return {
        gid,
        name: g.name,
        studentsCount: gStudents.length,
        gStudents,
        gSubs,
        gJrn,
        data,
        avgGrade: data.grpAvg,
        avgProgress: data.avgCompletion,
        avgLessonPct,
        completedTasks: data.completedTasksTotal,
        unfinishedLessons,
        pendingCount: data.pendingCount,
        delta
      };
    });

    // LEVEL 1: GROUP COMPARISON DASHBOARD
    if (!state.analyticsGroupId) {
      const topProg = groupRows.slice().sort((a, b) => b.avgProgress - a.avgProgress)[0] || null;
      const topGrade = groupRows.slice().sort((a, b) => b.avgGrade - a.avgGrade)[0] || null;
      const lagging = groupRows.filter(r => r.studentsCount > 0).slice().sort((a, b) => a.avgProgress - b.avgProgress)[0] || null;
      const compareProgressBars = groupRows.map(r => ({ label: r.name, val: r.avgProgress }));
      const compareGradeBars = groupRows.map(r => ({ label: r.name, val: r.avgGrade }));
      const overallTimeline = buildGroupAnalyticsData(allStudents, allSubs, allJournal, expectedTasks).perfLinePoints;

      return `
        <div class="dash-card tch-section-card">
          <div class="tch-section-head">
            <div>
              <h3 class="tch-section-title">Аналитика и сравнение групп (${groupRows.length})</h3>
              <p class="mono-muted">Реальные показатели успеваемости и прогресса всех ваших групп. Нажмите на группу для подробной аналитики.</p>
            </div>
          </div>

          ${groupRows.length === 0 ? `
            <div class="tch-empty-state"><p>Создайте хотя бы одну группу в разделе «Аккаунт → Мои группы», чтобы увидеть аналитику.</p></div>
          ` : `
            <!-- LEADER / LAGGING REAL-DATA SUMMARY -->
            <div class="tch-anl-insights-grid" style="margin-bottom:18px;">
              <div class="edu-box">
                <span class="mono-muted" style="font-size:11px;">НАИБОЛЬШИЙ ПРОГРЕСС</span>
                <div style="font-size:16px;font-weight:800;margin-top:4px;">${topProg ? esc(topProg.name) : '—'}</div>
                <div class="accent-cyan" style="font-weight:700;">${topProg ? topProg.avgProgress + '% общего прогресса' : 'Нет данных'}</div>
              </div>
              <div class="edu-box">
                <span class="mono-muted" style="font-size:11px;">ВЫСШАЯ УСПЕВАЕМОСТЬ</span>
                <div style="font-size:16px;font-weight:800;margin-top:4px;">${topGrade && topGrade.avgGrade ? esc(topGrade.name) : '—'}</div>
                <div class="accent-cyan" style="font-weight:700;">${topGrade && topGrade.avgGrade ? topGrade.avgGrade + '% средний балл' : 'Оценок пока нет'}</div>
              </div>
              <div class="edu-box">
                <span class="mono-muted" style="font-size:11px;">ТРЕБУЕТ ВНИМАНИЯ (ОТСТАЁТ)</span>
                <div style="font-size:16px;font-weight:800;margin-top:4px;">${lagging ? esc(lagging.name) : '—'}</div>
                <div class="mono-muted">${lagging ? `${lagging.avgProgress}% прогресс • ${lagging.pendingCount} ждут проверки` : 'Нет данных'}</div>
              </div>
            </div>

            <!-- LEFT: GROUP NAME | RIGHT: COMPARATIVE PERFORMANCE & PROGRESS -->
            <div class="tch-anl-group-list">
              ${groupRows.map(r => `
                <button type="button" class="tch-anl-group-row" data-anl-open-group="${esc(r.gid)}">
                  <div class="tch-anl-grp-left">
                    <strong class="tch-anl-grp-title">${esc(r.name)}</strong>
                    <span class="mono-muted">${r.studentsCount} студ. • Динамика: ${r.delta > 0 ? `+${r.delta}% ↑` : (r.delta < 0 ? `${r.delta}% ↓` : 'стабильно')}</span>
                  </div>
                  <div class="tch-anl-grp-right">
                    <div class="tch-anl-metric-strip">
                      <div><span>Успеваемость</span><strong class="accent-cyan">${r.avgGrade ? r.avgGrade + '%' : '—'}</strong></div>
                      <div><span>Уроки</span><strong>${r.avgLessonPct}%</strong></div>
                      <div><span>Выполнено</span><strong>${r.completedTasks}</strong></div>
                      <div><span>В процессе</span><strong>${r.unfinishedLessons}</strong></div>
                      <div><span>На проверке</span><strong>${r.pendingCount}</strong></div>
                    </div>
                    <div class="tch-mini-progress" style="margin-top:8px;">
                      <div class="tch-mini-progress-bar"><div style="width:${r.avgProgress}%"></div></div>
                      <span>${r.avgProgress}%</span>
                    </div>
                  </div>
                </button>
              `).join('')}
            </div>

            <div class="tch-analytics-grid" style="margin-top:18px;">
              <div class="edu-box">
                <h4>Сравнение прогресса групп (%)</h4>
                ${renderBarChartSVG(compareProgressBars, 'Нет данных по группам', '%')}
              </div>
              <div class="edu-box">
                <h4>Сравнение успеваемости групп (%)</h4>
                ${renderBarChartSVG(compareGradeBars, 'Оценок по группам пока нет', '%')}
              </div>
              <div class="edu-box tch-analytics-wide">
                <h4>Динамика результатов по времени</h4>
                ${renderLineChartSVG(overallTimeline, 'Появится после первых проверенных работ или оценок в журнале')}
              </div>
            </div>
          `}
        </div>
      `;
    }

    // LEVEL 2: DEEP-DIVE ANALYTICS FOR SELECTED GROUP
    const gRow = groupRows.find(r => r.gid === state.analyticsGroupId);
    if (!gRow) {
      state.analyticsGroupId = null;
      return renderAnalyticsSection(allGroups, allStudents, allSubs, allJournal, expectedTasks);
    }
    const a = gRow.data;
    const freqErrors = {};
    gRow.gSubs.forEach(s => {
      asArr(s.errors).forEach(err => {
        const k = String(err).slice(0, 70);
        freqErrors[k] = (freqErrors[k] || 0) + 1;
      });
      if (s.detailedReview && s.detailedReview.foundErrors) {
        const k = String(s.detailedReview.foundErrors).slice(0, 70);
        freqErrors[k] = (freqErrors[k] || 0) + 1;
      }
    });
    const topErrors = Object.entries(freqErrors).sort((x, y) => y[1] - x[1]).slice(0, 5);

    const topicScores = {};
    a.analyzed.forEach(stObj => {
      stObj.stats.masteredTopics.concat(stObj.stats.difficultTopics).forEach(t => {
        if (!topicScores[t.topic]) topicScores[t.topic] = [];
        topicScores[t.topic].push(t.avg);
      });
    });
    const topicSummary = Object.entries(topicScores).map(([topic, vals]) => ({
      topic,
      avg: Math.round(vals.reduce((x, y) => x + y, 0) / vals.length)
    }));
    const strongTopics = topicSummary.filter(t => t.avg >= 75);
    const weakTopics = topicSummary.filter(t => t.avg < 75);

    return `
      <div class="dash-card tch-section-card">
        <div class="tch-section-head">
          <div>
            <button type="button" class="auth-back-btn" id="tch-anl-back-groups" style="margin-bottom:8px;">← Назад к сравнению групп</button>
            <h3 class="tch-section-title">Подробная аналитика группы «${esc(gRow.name)}»</h3>
            <p class="mono-muted">Студентов: <strong>${gRow.studentsCount}</strong> • Средняя успеваемость: <strong>${gRow.avgGrade ? gRow.avgGrade + '%' : '—'}</strong> • Общий прогресс: <strong>${gRow.avgProgress}%</strong></p>
          </div>
        </div>

        <div class="tch-kpi-grid" style="margin-bottom:18px;">
          <div class="tch-kpi-box"><span class="tch-kpi-val accent-cyan">${gRow.avgGrade ? gRow.avgGrade + '%' : '—'}</span><span class="tch-kpi-lbl">Средняя оценка</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${gRow.avgProgress}%</span><span class="tch-kpi-lbl">Общий прогресс</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${gRow.avgLessonPct}%</span><span class="tch-kpi-lbl">Прохождение уроков</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${gRow.completedTasks}</span><span class="tch-kpi-lbl">Выполнено заданий</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val">${gRow.unfinishedLessons}</span><span class="tch-kpi-lbl">Уроков в процессе</span></div>
          <div class="tch-kpi-box"><span class="tch-kpi-val accent-cyan">${gRow.pendingCount}</span><span class="tch-kpi-lbl">Ждут проверки</span></div>
        </div>

        <div class="tch-analytics-grid">
          <div class="edu-box">
            <h4>Успеваемость и прогресс студентов</h4>
            ${renderBarChartSVG(a.studentCompareItems, 'В группе пока нет студентов', '%')}
          </div>
          <div class="edu-box">
            <h4>Динамика обучения группы</h4>
            ${renderLineChartSVG(a.perfLinePoints, 'Появится после первых оценок')}
          </div>
          <div class="edu-box">
            <h4>Результаты по урокам и темам</h4>
            ${renderBarChartSVG(a.completionItems, 'Сданных заданий по темам пока нет', ' раб.')}
          </div>
          <div class="edu-box">
            <h4>Сильные / слабые темы и частые ошибки</h4>
            <div style="margin-bottom:10px;">
              <strong style="font-size:12px;">Сильные темы (≥ 75%):</strong>
              <div class="tch-badges-wrap" style="margin-top:4px;">
                ${strongTopics.length ? strongTopics.map(t => `<span class="tch-status-pill good">${esc(t.topic)} (${t.avg}%)</span>`).join('') : '<span class="mono-muted">Пока нет</span>'}
              </div>
            </div>
            <div style="margin-bottom:10px;">
              <strong style="font-size:12px;">Слабые темы (&lt; 75%):</strong>
              <div class="tch-badges-wrap" style="margin-top:4px;">
                ${weakTopics.length ? weakTopics.map(t => `<span class="tch-status-pill alert">${esc(t.topic)} (${t.avg}%)</span>`).join('') : '<span class="mono-muted">Слабых тем не выявлено</span>'}
              </div>
            </div>
            <div>
              <strong style="font-size:12px;">Частые ошибки:</strong>
              ${topErrors.length ? topErrors.map(([err, cnt]) => `<div class="tch-err-line">• ${esc(err)} (${cnt}×)</div>`).join('') : '<div class="mono-muted" style="margin-top:4px;">Ошибок не зафиксировано</div>'}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ---- SECTION: MY GROUPS (EXCLUSIVELY INSIDE TEACHER ACCOUNT — NO "SEND TO STUDENTS" BUTTON) ----
  function renderGroupsSection(groups, students, teacher) {
    const activeGroups = groups.filter(g => !g.archived);
    const archivedGroups = groups.filter(g => g.archived);
    const fallbackTeacherName = getFullName(teacher);
    return `
      <div class="dash-card tch-section-card" id="tch-account-groups-section">
        <div class="tch-section-head">
          <div>
            <span class="tech-kicker">УЧЕБНЫЕ ГРУППЫ И КОДЫ ПРИСОЕДИНЕНИЯ</span>
            <h3 class="tch-section-title">Мои группы (${activeGroups.length}${archivedGroups.length ? ` • В архиве: ${archivedGroups.length}` : ''})</h3>
            <p class="mono-muted">Создавайте учебные группы, копируйте уникальный код и просматривайте список присоединившихся студентов.</p>
          </div>
          <button type="button" class="btn-primary small" id="tch-open-create-group-btn" data-open-create-group="1">+ Создать группу</button>
        </div>

        <div class="tch-groups-grid">
          ${groups.length === 0 ? '<div class="tch-empty-state"><p>У вас пока нет созданных групп. Нажмите <strong>«+ Создать группу»</strong>, чтобы получить уникальный код присоединения для студентов.</p></div>' : groups.map(g => {
            const gid = g.id || g.group_id;
            const grpCode = g.code || g.inviteCode || '';
            const grpStudents = students
              .filter(s => (s.groupId === gid || s.group_id === gid))
              .sort((a, b) => getFullName(a).localeCompare(getFullName(b), 'ru'));
            const maxMembers = Number(g.maxMembers) > 0 ? Number(g.maxMembers) : 30;
            const fillPct = Math.min(100, Math.round((grpStudents.length / maxMembers) * 100));
            const isFull = grpStudents.length >= maxMembers;
            const tName = g.teacherName || fallbackTeacherName;
            const isExpanded = state.expandedGroupId === gid;
            const isArchived = Boolean(g.archived);
            return `
              <div class="tch-group-card-pro ${isArchived ? 'is-archived' : ''}" data-group-card="${esc(gid)}">
                <div class="tch-grp-card-top">
                  <div>
                    <div class="tch-grp-title-row">
                      <h4 class="tch-grp-name">${esc(g.name)}</h4>
                      <span class="status-chip ${isArchived ? 'pending' : (isFull ? 'warn' : (g.codeActive !== false ? 'done' : 'pending'))}">
                        ${isArchived ? 'В архиве' : (isFull ? 'Мест нет' : (g.codeActive !== false ? 'Код активен' : 'Код отключён'))}
                      </span>
                    </div>
                    <div class="mono-muted" style="margin-top:4px;">Преподаватель: <strong>${esc(tName)}</strong></div>
                    <div class="tch-grp-capacity-row">
                      <span>Студентов: <strong>${grpStudents.length}</strong> <span class="mono-muted">(лимит ${maxMembers})</span></span>
                      <div class="tch-mini-progress-bar" style="width:110px;"><div style="width:${fillPct}%"></div></div>
                    </div>
                  </div>
                  <div class="tch-invite-pill-box">
                    <span class="tch-invite-label">Код группы</span>
                    <div style="display:flex;align-items:center;gap:8px;margin-top:4px;">
                      <code class="tch-invite-code">${esc(grpCode)}</code>
                      <button type="button" class="btn-primary small" data-copy-code="${esc(grpCode)}" data-grp-name="${esc(g.name)}" ${isArchived ? 'disabled' : ''}>Скопировать</button>
                    </div>
                  </div>
                </div>

                <div class="tch-grp-actions-bar">
                  <button type="button" class="btn-secondary small" data-toggle-members="${esc(gid)}">${isExpanded ? 'Скрыть студентов' : `Список студентов (${grpStudents.length})`}</button>
                  <button type="button" class="btn-secondary small" data-rotate-code="${esc(gid)}" ${isArchived ? 'disabled' : ''}>Обновить код</button>
                  <button type="button" class="mini-btn" data-toggle-code="${esc(gid)}" ${isArchived ? 'disabled' : ''}>${g.codeActive !== false ? 'Отключить код' : 'Включить код'}</button>
                  ${!isArchived ? `<button type="button" class="mini-btn" data-archive-grp="${esc(gid)}">В архив</button>` : ''}
                  ${teacher && teacher.role === 'teacher' && (!g.teacher_id || g.teacher_id === teacher.id) ? `<button type="button" class="mini-btn tch-danger-btn" data-delete-grp="${esc(gid)}" data-delete-grp-name="${esc(g.name)}">Удалить</button>` : ''}
                </div>

                ${isExpanded ? `
                  <div class="tch-grp-members-drawer">
                    <div class="tch-grp-members-head">
                      <strong>Студенты группы «${esc(g.name)}» (${grpStudents.length})</strong>
                    </div>
                    ${grpStudents.length === 0 ? `<p class="mono-muted" style="margin:6px 0 0;">В этой группе пока нет студентов. Скопируйте код <strong>${esc(grpCode)}</strong> и передайте его студентам.</p>` : grpStudents.map((st, idx) => `
                      <div class="tch-grp-member-row">
                        <div>
                          <strong class="mono-muted" style="margin-right:8px;">${idx + 1}.</strong>
                          <strong>${esc(getFullName(st))}</strong>
                        </div>
                        <div style="display:flex;gap:8px;align-items:center;">
                          <button type="button" class="mini-btn" data-open-student="${esc(st.id)}">Карточка</button>
                          <button type="button" class="mini-btn tch-danger-btn" data-remove-member="${esc(st.id)}" data-remove-grp="${esc(gid)}">Убрать</button>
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
                  <label for="tch-modal-grp-max">Макс. количество участников (необязательно)</label>
                  <input type="number" id="tch-modal-grp-max" min="1" max="500" value="30" placeholder="30" autocomplete="off" />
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
                  <label>Дата оценки (фиксируется сервером)</label>
                  <input type="text" value="${esc(c.date)}" readonly disabled class="tch-readonly-input" />
                </div>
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
    const specialty = teacher.subject || teacher.specialty || 'Инженерная графика';
    const activeGroupObj = gid === 'all' ? null : allGroups.find(g => g.group_id === gid || g.id === gid);
    const groupTitleSummary = activeGroupObj
      ? activeGroupObj.name
      : (allGroups.length ? allGroups.filter(g => !g.archived).map(g => g.name).join(', ') : 'Группы не созданы');

    const topHomeBtn = document.getElementById('topbar-home-btn');
    const topAccBtn = document.getElementById('topbar-account-btn');
    const teacherViewEl = document.getElementById('view-teacher');
    if (teacherViewEl && teacherViewEl.classList.contains('active')) {
      if (topHomeBtn) topHomeBtn.classList.add('active');
      if (topAccBtn) topAccBtn.classList.remove('active');
    }

    if (!['students', 'journal', 'reviews', 'analytics'].includes(state.section)) {
      state.section = 'students';
    }

    let sectionHtml = '';
    if (serverCache.loading && !serverCache.loaded) {
      sectionHtml = `<div class="dash-card"><p class="mono-muted">Загрузка данных кабинета преподавателя...</p></div>`;
    } else if (serverCache.loadError) {
      sectionHtml = `<div class="dash-card"><p style="color:var(--accent-red);">${esc(serverCache.loadError)}</p><button type="button" class="btn-secondary small" id="tch-retry-load">Повторить загрузку</button></div>`;
    } else {
      if (state.section === 'students') sectionHtml = renderStudentsSection(allGroups, fStudents, fSubs, fJournal, expectedTasks);
      else if (state.section === 'journal') sectionHtml = renderJournalSection(allGroups, fStudents, fJournal);
      else if (state.section === 'reviews') sectionHtml = renderReviewsSection(allGroups, allStudents, allSubs, allJournal, expectedTasks);
      else if (state.section === 'analytics') sectionHtml = renderAnalyticsSection(allGroups, allStudents, allSubs, allJournal, expectedTasks);
    }

    const newSentCount = fSubs.filter(s => s.status === 'sent' || s.status === 'pending_review').length;

    root.innerHTML = `
      <div class="tch-home-wrap">
        ${serverCache.accessDeniedMsg ? `<div class="auth-error-box" style="display:block;margin-bottom:14px;">${esc(serverCache.accessDeniedMsg)}</div>` : ''}
        ${newSentCount > 0 && state.section !== 'reviews' ? `
          <div class="acc-grade-notifications" style="margin-bottom:14px;">
            <div class="acc-ntf-header" style="margin-bottom:0;">
              <strong>🔔 Поступили новые работы от студентов на проверку (${newSentCount})</strong>
              <button type="button" class="btn-primary small" data-home-sec="reviews">Открыть «Проверка работ» →</button>
            </div>
          </div>
        ` : ''}

        <!-- TOP SUMMARY BANNER (INCLUDING SPECIALTY & PROFILE EDIT FROM FORMER TEACHER ACCOUNT) -->
        <div class="dash-card tch-hero-banner">
          <div class="tch-hero-top">
            <div>
              <span class="tech-badge auth-theme-badge">ГЛАВНАЯ ПРЕПОДАВАТЕЛЯ</span>
              <h2 class="tch-hero-greeting">Здравствуйте, ${esc(fullName)}!</h2>
              <p class="mono-muted">Специальность: <strong>${esc(specialty)}</strong> • Группы: <strong>${esc(groupTitleSummary)}</strong></p>
            </div>
            <div class="tch-hero-right-col">
              <div class="tch-hero-kpis">
                <div class="tch-mini-kpi"><strong>${fStudents.length}</strong><span>Студентов</span></div>
                <div class="tch-mini-kpi"><strong>${pendingCount}</strong><span>На проверке</span></div>
                <div class="tch-mini-kpi"><strong class="accent-cyan">${overallAvg ? overallAvg + '%' : '—'}</strong><span>Успеваемость</span></div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                <button type="button" class="btn-primary small" id="tch-home-create-group-btn" data-open-create-group="1">+ Создать группу</button>
                <button type="button" class="btn-secondary small" id="tch-acc-edit-toggle">${state.accEditOpen ? 'Скрыть редактирование' : 'Редактировать данные'}</button>
              </div>
            </div>
          </div>

          ${state.accEditOpen ? `
            <div class="tch-acc-edit-drawer" style="margin-top:14px;">
              <div class="panel-title">РЕДАКТИРОВАНИЕ ДАННЫХ ПРЕПОДАВАТЕЛЯ</div>
              <form id="tch-profile-edit-form" class="tch-edit-grid-form">
                <div class="form-field">
                  <label for="tch-edit-fullname">Имя и фамилия *</label>
                  <input type="text" id="tch-edit-fullname" value="${esc(fullName)}" required />
                </div>
                <div class="form-field">
                  <label for="tch-edit-subj">Специальность *</label>
                  <input type="text" id="tch-edit-subj" value="${esc(specialty)}" placeholder="Инженерная графика" />
                </div>
                <div class="form-field">
                  <label for="tch-edit-inst">Учебное заведение</label>
                  <input type="text" id="tch-edit-inst" value="${esc(teacher.institution || '')}" />
                </div>
                <div class="form-field">
                  <label for="tch-edit-pos">Должность</label>
                  <input type="text" id="tch-edit-pos" value="${esc(teacher.position || '')}" placeholder="Преподаватель" />
                </div>
                <div class="tch-edit-actions">
                  <button type="submit" class="btn-primary small" id="tch-save-profile-btn">Сохранить изменения</button>
                </div>
              </form>
            </div>
          ` : ''}

          ${allGroups.length > 0 ? `
            <div class="tch-group-switcher" role="group" aria-label="Фильтр по группам">
              <button type="button" class="tch-grp-pill ${gid === 'all' ? 'active' : ''}" data-switch-grp="all">Все группы (${allGroups.length})</button>
              ${allGroups.filter(g => !g.archived).map(g => `
                <button type="button" class="tch-grp-pill ${gid === (g.group_id || g.id) ? 'active' : ''}" data-switch-grp="${esc(g.group_id || g.id)}">${esc(g.name)}</button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <!-- 4 WORKSPACE SECTIONS ON TEACHER HOME («Мои группы» lives in Teacher Account) -->
        <div class="tch-hub-cards tch-hub-4col" role="tablist" aria-label="Разделы преподавателя">
          <button type="button" class="tch-hub-card ${state.section === 'students' ? 'active' : ''}" data-home-sec="students">
            <span class="tch-hub-title">Мои студенты</span>
            <span class="tch-hub-meta">${fStudents.length} участн.</span>
          </button>
          <button type="button" class="tch-hub-card ${state.section === 'journal' ? 'active' : ''}" data-home-sec="journal">
            <span class="tch-hub-title">Журнал</span>
            <span class="tch-hub-meta">Оценки и даты</span>
          </button>
          <button type="button" class="tch-hub-card ${state.section === 'reviews' ? 'active' : ''}" data-home-sec="reviews">
            <span class="tch-hub-title">Проверка работ</span>
            <span class="tch-hub-meta">${pendingCount} ожидают</span>
          </button>
          <button type="button" class="tch-hub-card ${state.section === 'analytics' ? 'active' : ''}" data-home-sec="analytics">
            <span class="tch-hub-title">Аналитика</span>
            <span class="tch-hub-meta">Сравнение групп</span>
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

    // 3-Level Reviews navigation (Groups -> Students -> Student Detail)
    root.querySelectorAll('[data-rev-open-group]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.revGroupId = btn.dataset.revOpenGroup;
        state.revStudentId = null;
        state.openReviewSubId = null;
        renderTeacherPortal(true);
      });
    });
    const revBackGroups = document.getElementById('tch-rev-back-groups');
    if (revBackGroups) {
      revBackGroups.addEventListener('click', () => {
        state.revGroupId = null;
        state.revStudentId = null;
        state.openReviewSubId = null;
        renderTeacherPortal(true);
      });
    }
    root.querySelectorAll('[data-rev-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.revGroupFilter = btn.dataset.revFilter;
        renderTeacherPortal(true);
      });
    });
    root.querySelectorAll('[data-rev-open-student]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        state.revStudentId = el.dataset.revOpenStudent;
        state.openReviewSubId = null;
        renderTeacherPortal(true);
      });
    });
    const revBackSt = document.getElementById('tch-rev-back-students');
    if (revBackSt) {
      revBackSt.addEventListener('click', () => {
        state.revStudentId = null;
        state.openReviewSubId = null;
        renderTeacherPortal(true);
      });
    }

    // 2-Level Analytics navigation (Group Comparison -> Group Deep-Dive)
    root.querySelectorAll('[data-anl-open-group]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.analyticsGroupId = btn.dataset.anlOpenGroup;
        renderTeacherPortal(true);
      });
    });
    const anlBackGroups = document.getElementById('tch-anl-back-groups');
    if (anlBackGroups) {
      anlBackGroups.addEventListener('click', () => {
        state.analyticsGroupId = null;
        renderTeacherPortal(true);
      });
    }

    // Visual drawing annotation markers (good / error pins on student drawing/image)
    root.querySelectorAll('[data-annot-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.annotMode = btn.dataset.annotMode;
        renderTeacherPortal(true);
      });
    });
    root.querySelectorAll('[data-annot-stage]').forEach(stageEl => {
      stageEl.addEventListener('click', (e) => {
        if (e.target && e.target.classList.contains('tch-annot-pin')) return;
        const subId = stageEl.dataset.annotStage;
        const rect = stageEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.max(2, Math.min(98, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
        const y = Math.max(2, Math.min(98, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
        const promptTitle = state.annotMode === 'good'
          ? 'Комментарий к удачному элементу на чертеже:'
          : 'Опишите ошибку в этом месте чертежа:';
        const note = (typeof window.prompt === 'function') ? window.prompt(promptTitle, '') : '';
        if (note === null) return;
        const targetSub = subs.find(s => s.id === subId);
        const cur = state.draftAnnotations[subId] !== undefined
          ? state.draftAnnotations[subId].slice()
          : (targetSub && Array.isArray(targetSub.annotations) ? targetSub.annotations.slice() : []);
        cur.push({ x, y, type: state.annotMode, note: String(note || '').trim() });
        state.draftAnnotations[subId] = cur;
        renderTeacherPortal(true);
      });
    });
    root.querySelectorAll('[data-annot-del]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const subId = btn.dataset.annotDel;
        const idx = parseInt(btn.dataset.annotIdx, 10);
        const targetSub = subs.find(s => s.id === subId);
        const cur = state.draftAnnotations[subId] !== undefined
          ? state.draftAnnotations[subId].slice()
          : (targetSub && Array.isArray(targetSub.annotations) ? targetSub.annotations.slice() : []);
        cur.splice(idx, 1);
        state.draftAnnotations[subId] = cur;
        renderTeacherPortal(true);
      });
    });

    root.querySelectorAll('[data-toggle-review]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.toggleReview;
        const opening = state.openReviewSubId !== id;
        state.openReviewSubId = opening ? id : null;
        if (opening) {
          const targetSub = subs.find(s => s.id === id);
          if (targetSub && (targetSub.status === 'sent' || targetSub.status === 'pending_review') && window.GrafikaApi && window.GrafikaApi.startTeacherReview) {
            targetSub.status = 'reviewing';
            window.GrafikaApi.startTeacherReview(id).catch(() => {});
          }
        }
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
      const goodEl = document.getElementById(`rev-good-${subId}`);
      const errEl = document.getElementById(`rev-err-${subId}`);
      const fixEl = document.getElementById(`rev-fix-${subId}`);
      const finalStatus = overrideStatus || (stSel ? stSel.value : 'teacher_graded');
      const targetSub = subs.find(s => s.id === subId);
      const annotations = state.draftAnnotations[subId] !== undefined
        ? state.draftAnnotations[subId]
        : (targetSub && Array.isArray(targetSub.annotations) ? targetSub.annotations : []);

      const payload = {
        grade: nm ? Number(nm.value) : null,
        status: finalStatus,
        comment: cmt ? cmt.value.trim() : '',
        goodPoints: goodEl ? goodEl.value.trim() : '',
        foundErrors: errEl ? errEl.value.trim() : '',
        toFix: fixEl ? fixEl.value.trim() : '',
        annotations
      };
      const res = await window.GrafikaApi.gradeTeacherSubmission(subId, payload);
      if (!res.ok) {
        if (window.GrafikaShowToast) window.GrafikaShowToast((res.data && res.data.error) || 'Ошибка сохранения проверки.');
        return;
      }
      delete state.draftAnnotations[subId];
      if (window.GrafikaShowToast) window.GrafikaShowToast('Проверка, отметки и оценка сохранены и отправлены студенту!');
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          const bc = new BroadcastChannel('grafix_progress_sync');
          bc.postMessage({ type: 'grade_updated', subId, ts: Date.now() });
          bc.close();
        }
      } catch (e) {}
      serverCache.loaded = false;
      await refreshServerTeacherData(teacher);
    }

    root.querySelectorAll('[data-submit-grade]').forEach(btn => {
      btn.addEventListener('click', () => submitGrade(btn.dataset.submitGrade, null));
    });
    root.querySelectorAll('[data-return-revision]').forEach(btn => {
      btn.addEventListener('click', () => submitGrade(btn.dataset.returnRevision, 'needs_revision'));
    });

    // Electronic Journal controls & cell modal (server-enforced date rules: no future, no backdating without work)
    const jrnYear = document.getElementById('jrn-year-select');
    if (jrnYear) jrnYear.addEventListener('change', () => { state.journalYearStart = Number(jrnYear.value); renderTeacherPortal(true); });
    root.querySelectorAll('[data-jrn-month]').forEach(btn => {
      btn.addEventListener('click', () => { state.journalMonthKey = btn.dataset.jrnMonth; renderTeacherPortal(true); });
    });
    root.querySelectorAll('[data-jrn-cell]').forEach(td => {
      td.addEventListener('click', () => {
        const dState = td.dataset.dateState;
        if (dState === 'future' || td.dataset.date > getTodayLocalIso()) {
          if (window.GrafikaShowToast) window.GrafikaShowToast('Оценку можно выставить только после начала выполнения соответствующего задания');
          return;
        }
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
        if (window.GrafikaShowToast) window.GrafikaShowToast('Оценка и комментарий сохранены в журнале и синхронизированы со студентом!');
        try {
          if (typeof BroadcastChannel !== 'undefined') {
            const bc = new BroadcastChannel('grafix_progress_sync');
            bc.postMessage({ type: 'grade_updated', ts: Date.now() });
            bc.close();
          }
        } catch (e) {}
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
        const maxMembers = maxRaw ? parseInt(maxRaw, 10) : 30;

        if (name.length < 2) {
          if (errBox) { errBox.textContent = 'Введите название группы (минимум 2 символа).'; errBox.style.display = 'block'; }
          return;
        }
        if (isNaN(maxMembers) || maxMembers < 1 || maxMembers > 500) {
          if (errBox) { errBox.textContent = 'Укажите корректное количество участников (от 1 до 500).'; errBox.style.display = 'block'; }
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
          code: created.code || created.inviteCode,
          teacherName: created.teacherName || getFullName(teacher),
          maxMembers: created.maxMembers || maxMembers
        };
        state.tab = 'home';
        state.section = 'groups';
        if (window.GrafikaShowToast) window.GrafikaShowToast(`Группа «${created.name}» создана! Код: ${created.code || created.inviteCode}`);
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
        state.tab = 'home';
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
        if (!teacher || teacher.role !== 'teacher') {
          if (window.GrafikaShowToast) window.GrafikaShowToast('Удалять группу может только преподаватель.');
          return;
        }
        const gName = btn.dataset.deleteGrpName || '';
        if (typeof window.confirm === 'function' && !window.confirm(`Удалить группу${gName ? ` «${gName}»` : ''}?`)) {
          return;
        }
        const res = await window.GrafikaApi.deleteTeacherGroup(btn.dataset.deleteGrp);
        if (!res.ok) {
          if (window.GrafikaShowToast) window.GrafikaShowToast((res.data && res.data.error) || 'Не удалось удалить группу.');
          return;
        }
        if (window.GrafikaShowToast) window.GrafikaShowToast(`Группа${gName ? ` «${gName}»` : ''} удалена.`);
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

  // Live background sync for Teacher Portal (updates students & progress automatically every 6s + BroadcastChannel + tab focus)
  let liveSyncTimer = null;
  function ensureTeacherLiveSync() {
    if (liveSyncTimer) return;
    const triggerRefreshIfSafe = () => {
      const teacher = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
      const viewEl = document.getElementById('view-teacher');
      if (!teacher || teacher.role !== 'teacher' || !viewEl || !viewEl.classList.contains('active')) return;
      if (state.createGroupModalOpen || state.createdGroupInfo || state.editingCell || state.accEditOpen) return;
      const ae = document.activeElement;
      if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT')) return;
      refreshServerTeacherData(teacher);
    };
    liveSyncTimer = setInterval(triggerRefreshIfSafe, 6000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') triggerRefreshIfSafe();
    });
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('grafix_progress_sync');
        bc.onmessage = () => triggerRefreshIfSafe();
      }
    } catch (e) {}
  }

  async function renderGroupsIntoAccount(containerId) {
    const slot = document.getElementById(containerId);
    const teacher = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (!slot || !teacher || teacher.role !== 'teacher') return;
    if (!serverCache.loaded && !serverCache.loading) {
      await refreshServerTeacherData(teacher);
    }
    slot.innerHTML = renderGroupsSection(serverCache.groups, serverCache.students, teacher) + renderModals(serverCache.journalEntries, teacher);
    bindPortalEvents(slot, teacher, serverCache.groups, serverCache.students, serverCache.submissions, serverCache.journalEntries);
  }

  return {
    renderTeacherPortal: function (skip) { ensureTeacherLiveSync(); return renderTeacherPortal(skip); },
    renderGroupsIntoAccount,
    setTab,
    openStudentByDirectUrl,
    refreshServerTeacherData
  };
})();
