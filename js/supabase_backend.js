/* ==========================================================================
   GRAFIX LAB — SUPABASE POSTGRESQL CLOUD BACKEND (js/supabase_backend.js)
   Real cross-device cloud database & API over Supabase REST (/rest/v1/*).
   ========================================================================== */

window.GrafikaSupabase = (function () {
  'use strict';

  // Live Supabase PostgreSQL Cloud Backend configuration
  const CONFIG = window.GRAFIX_SUPABASE_CONFIG || {
    url: 'https://ktxtmznplakjxkdxanhu.supabase.co',
    anonKey: 'sb_publishable_l6_6S90ak3UONXbqlJU-1g_eIFz2wcG'
  };

  function getUrl() {
    return String(CONFIG.url || '').trim().replace(/\/+$/, '');
  }

  function getKey() {
    return String(CONFIG.anonKey || '').trim();
  }

  function isConfigured() {
    return Boolean(getUrl() && getKey() && /^https:\/\/.+\.supabase\.co$/i.test(getUrl()));
  }

  async function sbFetch(table, query, method, body, extraHeaders) {
    const url = `${getUrl()}/rest/v1/${table}${query ? '?' + query : ''}`;
    const key = getKey();
    const headers = Object.assign({
      'apikey': key,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    }, key.startsWith('eyJ') ? { 'Authorization': `Bearer ${key}` } : {}, extraHeaders || {});
    const opts = { method: method || 'GET', headers };
    if (body !== undefined && body !== null) {
      opts.body = JSON.stringify(body);
    }
    const resp = await fetch(url, opts);
    let data = null;
    try { data = await resp.json(); } catch (e) { data = null; }
    return { ok: resp.ok, status: resp.status, data };
  }

  function rowToUser(row) {
    if (!row) return null;
    const prog = (row.progress_json && typeof row.progress_json === 'object') ? row.progress_json : {};
    return Object.assign({
      level: 1,
      points: 0,
      bonusPoints: 0,
      currentChapter: 1,
      readChapters: [],
      textbookBookmarks: [],
      completedLessons: [],
      inProgressLessons: [],
      startedLessons: {},
      lessonScores: {},
      gradesHistory: [],
      practiceResults: {},
      completedPracticeTasks: {},
      draftingWorks: [],
      dailyQuests: {},
      dailyRewardDates: [],
      pointsLedger: [],
      rewardedKeys: [],
      ownedStoreItems: [],
      achievements: [],
      savedConstructions: []
    }, prog, {
      id: row.id,
      role: row.role,
      firstName: row.first_name || '',
      lastName: row.last_name || '',
      fullName: row.full_name || '',
      email: prog.contactEmail || row.email || '',
      institution: row.institution || 'Алматинский Многопрофильный Колледж',
      position: row.position || 'Преподаватель',
      subject: row.subject || 'Инженерная графика',
      group: row.group_name || 'Без группы',
      group_id: row.group_id || null,
      groupId: row.group_id || null,
      teacher_id: row.teacher_id || null,
      teacherName: prog.teacherName || '',
      groupCourse: prog.groupCourse || 'Инженерная графика',
      joinCode: row.join_code || '',
      language: row.language || 'ru',
      verificationStatus: 'Verified',
      createdAt: row.created_at || '',
      lastActivity: row.last_activity || ''
    });
  }

  function rowToGroup(row) {
    if (!row) return null;
    return {
      id: row.id,
      group_id: row.id,
      teacher_id: row.teacher_id,
      teacherName: row.teacher_name || '',
      name: row.name,
      course: row.course || 'Инженерная графика',
      maxMembers: Number(row.max_members) || 30,
      code: row.invite_code,
      inviteCode: row.invite_code,
      codeActive: row.code_active !== false,
      active: row.code_active !== false,
      archived: Boolean(row.archived),
      createdAt: row.created_at || ''
    };
  }

  function rowToSubmission(row) {
    if (!row) return null;
    const extra = (row.payload_json && typeof row.payload_json === 'object') ? row.payload_json : {};
    return Object.assign({}, extra, {
      id: row.id,
      student_id: row.student_id,
      studentId: row.student_id,
      studentName: row.student_name || '',
      group_id: row.group_id || null,
      groupId: row.group_id || null,
      teacher_id: row.teacher_id || null,
      taskTitle: row.task_title || extra.taskTitle || '',
      section: extra.section || 'Практика',
      groupName: extra.groupName || '',
      status: row.status || 'sent',
      grade: row.grade !== undefined ? row.grade : null,
      comment: row.teacher_comment || '',
      teacherComment: row.teacher_comment || '',
      detailedReview: extra.detailedReview || null,
      annotations: Array.isArray(extra.annotations) ? extra.annotations : [],
      submittedAt: row.submitted_at || '',
      gradedAt: row.graded_at || ''
    });
  }

  function rowToJournal(row) {
    if (!row) return null;
    return {
      id: row.id,
      teacher_id: row.teacher_id,
      student_id: row.student_id,
      group_id: row.group_id || null,
      date: row.entry_date,
      grade: row.grade !== undefined ? row.grade : null,
      topic: row.topic || '',
      comment: row.comment || '',
      history: Array.isArray(row.history_json) ? row.history_json : []
    };
  }

  async function findUserRowByEmail(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (!clean) return null;
    const res = await sbFetch('grafix_users', `email=eq.${encodeURIComponent(clean)}&limit=1`, 'GET');
    if (res.ok && Array.isArray(res.data) && res.data.length) return res.data[0];
    return null;
  }

  async function getSessionUserRow(token) {
    if (!token) return null;
    const sRes = await sbFetch('grafix_sessions', `token=eq.${encodeURIComponent(token)}&limit=1`, 'GET');
    if (!sRes.ok || !Array.isArray(sRes.data) || !sRes.data.length) return null;
    const uid = sRes.data[0].user_id;
    const uRes = await sbFetch('grafix_users', `id=eq.${encodeURIComponent(uid)}&limit=1`, 'GET');
    if (!uRes.ok || !Array.isArray(uRes.data) || !uRes.data.length) return null;
    return uRes.data[0];
  }

  async function handle(method, path, body, h) {
    const b = body || {};
    const cleanPath = String(path || '').split('?')[0];
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = h.almatyDate();

    // 1. Validate group invite code
    if (method === 'POST' && cleanPath === '/api/groups/validate-code') {
      const code = String(b.code || '').trim().toUpperCase();
      if (!code) return { status: 400, ok: false, data: { ok: false, error: 'Неверный код группы. Проверьте правильность введённых данных' } };
      const gRes = await sbFetch('grafix_groups', `invite_code=eq.${encodeURIComponent(code)}&archived=eq.false&code_active=eq.true&limit=1`, 'GET');
      if (!gRes.ok || !Array.isArray(gRes.data) || !gRes.data.length) {
        return { status: 404, ok: false, data: { ok: false, error: 'Неверный код группы. Проверьте правильность введённых данных' } };
      }
      return { status: 200, ok: true, data: { ok: true, group: rowToGroup(gRes.data[0]) } };
    }

    // 2. Register Student
    if (method === 'POST' && cleanPath === '/api/auth/register-student') {
      const fullName = String(b.fullName || `${b.firstName || ''} ${b.lastName || ''}`).trim();
      const password = String(b.password || '');
      const emailVal = h.normEmail(b.email || b.phone || '');
      if (fullName.length < 2 || password.length < 8) {
        return { status: 400, ok: false, data: { ok: false, error: 'Заполните ФИО и пароль (минимум 8 символов).' } };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        return { status: 400, ok: false, data: { ok: false, field: 'email', error: 'Введите корректный адрес электронной почты.' } };
      }
      const existing = await findUserRowByEmail(emailVal);
      if (existing) {
        return { status: 409, ok: false, data: { ok: false, field: 'email', error: 'Эта электронная почта уже зарегистрирована. Войдите в аккаунт.' } };
      }
      const joinCode = String(b.joinCode || b.groupCode || '').trim().toUpperCase();
      if (!joinCode) {
        return { status: 400, ok: false, data: { ok: false, field: 'groupCode', error: 'Введите код группы от преподавателя.' } };
      }
      const gRes = await sbFetch('grafix_groups', `invite_code=eq.${encodeURIComponent(joinCode)}&archived=eq.false&code_active=eq.true&limit=1`, 'GET');
      if (!gRes.ok || !Array.isArray(gRes.data) || !gRes.data.length) {
        return { status: 404, ok: false, data: { ok: false, field: 'groupCode', error: 'Неверный код группы. Проверьте правильность введённых данных' } };
      }
      const grpRow = gRes.data[0];
      const parts = fullName.split(/\s+/).filter(Boolean);
      const uid = 'stu_' + Date.now() + '_' + h.randomHex(3);
      const passwordHash = await h.hashPasswordSecure(password);
      const newRow = {
        id: uid,
        role: 'student',
        first_name: b.firstName || parts[0] || fullName,
        last_name: b.lastName || parts.slice(1).join(' ') || '',
        full_name: fullName,
        email: emailVal,
        password_hash: passwordHash,
        institution: b.institution || 'Алматинский Многопрофильный Колледж',
        group_name: grpRow.name,
        group_id: grpRow.id,
        teacher_id: grpRow.teacher_id,
        join_code: joinCode,
        language: b.language || (window.GrafikaI18n ? window.GrafikaI18n.getLang() : 'ru'),
        progress_json: {
          introVideoSeen: true,
          teacherName: grpRow.teacher_name || '',
          groupCourse: grpRow.course || 'Инженерная графика'
        },
        created_at: today,
        last_activity: nowStr
      };
      const ins = await sbFetch('grafix_users', '', 'POST', newRow);
      if (!ins.ok) {
        return { status: 500, ok: false, data: { ok: false, error: 'Не удалось создать аккаунт в базе данных Supabase.' } };
      }
      const tok = 'sb_' + Date.now() + '_' + h.randomHex(10);
      await sbFetch('grafix_sessions', '', 'POST', { token: tok, user_id: uid });
      return { status: 200, ok: true, data: { ok: true, token: tok, user: rowToUser(newRow) } };
    }

    // 3. Register Teacher
    if (method === 'POST' && cleanPath === '/api/auth/register-teacher') {
      const fullName = String(b.fullName || `${b.firstName || ''} ${b.lastName || ''}`).trim();
      const password = String(b.password || '');
      const emailVal = h.normEmail(b.email || b.phone || '');
      if (fullName.length < 2 || password.length < 8) {
        return { status: 400, ok: false, data: { ok: false, error: 'Заполните ФИО и пароль (минимум 8 символов).' } };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        return { status: 400, ok: false, data: { ok: false, field: 'email', error: 'Введите корректный адрес электронной почты.' } };
      }
      const existing = await findUserRowByEmail(emailVal);
      let dbEmail = emailVal;
      if (existing) {
        const atIdx = emailVal.indexOf('@');
        const tag = 'g' + h.randomHex(3);
        dbEmail = atIdx > 0
          ? `${emailVal.slice(0, atIdx)}+${tag}${emailVal.slice(atIdx)}`
          : `${emailVal}_${tag}`;
      }
      const parts = fullName.split(/\s+/).filter(Boolean);
      const uid = 'tch_' + Date.now() + '_' + h.randomHex(3);
      const passwordHash = await h.hashPasswordSecure(password);
      const newRow = {
        id: uid,
        role: 'teacher',
        first_name: b.firstName || parts[0] || fullName,
        last_name: b.lastName || parts.slice(1).join(' ') || '',
        full_name: fullName,
        email: dbEmail,
        password_hash: passwordHash,
        institution: b.institution || 'Алматинский Многопрофильный Колледж',
        position: b.position || 'Преподаватель',
        subject: b.subject || 'Инженерная графика',
        language: b.language || (window.GrafikaI18n ? window.GrafikaI18n.getLang() : 'ru'),
        progress_json: { contactEmail: emailVal, introVideoSeen: true },
        created_at: today,
        last_activity: nowStr
      };
      const ins = await sbFetch('grafix_users', '', 'POST', newRow);
      if (!ins.ok) {
        return { status: 500, ok: false, data: { ok: false, error: 'Не удалось создать аккаунт преподавателя в Supabase.' } };
      }
      const tok = 'sb_' + Date.now() + '_' + h.randomHex(10);
      await sbFetch('grafix_sessions', '', 'POST', { token: tok, user_id: uid });
      return { status: 200, ok: true, data: { ok: true, token: tok, user: rowToUser(newRow), groups: [] } };
    }

    async function enrichStudentGroupMeta(row) {
      const userObj = rowToUser(row);
      if (userObj && userObj.role === 'student' && userObj.group_id && !userObj.teacherName) {
        const gRes = await sbFetch('grafix_groups', `id=eq.${encodeURIComponent(userObj.group_id)}&limit=1`, 'GET');
        if (gRes.ok && Array.isArray(gRes.data) && gRes.data.length) {
          userObj.teacherName = gRes.data[0].teacher_name || '';
          userObj.groupCourse = gRes.data[0].course || userObj.groupCourse || 'Инженерная графика';
          userObj.group = gRes.data[0].name || userObj.group;
        }
      }
      return userObj;
    }

    // 4. Login
    if (method === 'POST' && cleanPath === '/api/auth/login') {
      const q = String(b.fullName || '').trim();
      const pass = String(b.password || '');
      if (!q || !pass) return { status: 400, ok: false, data: { ok: false, error: 'Введите ФИО и пароль.' } };
      const encoded = encodeURIComponent(q);
      const res = await sbFetch('grafix_users', `or=(full_name.ilike.${encoded},email.ilike.${encoded})&limit=20`, 'GET');
      if (!res.ok || !Array.isArray(res.data) || !res.data.length) {
        return { status: 401, ok: false, data: { ok: false, error: 'Неверное ФИО или пароль.' } };
      }
      let matched = null;
      for (const row of res.data) {
        if (await h.verifyPasswordSecure({ passwordHash: row.password_hash }, pass)) {
          matched = row;
          break;
        }
      }
      if (!matched) {
        return { status: 401, ok: false, data: { ok: false, error: 'Неверное ФИО или пароль.' } };
      }
      const tok = 'sb_' + Date.now() + '_' + h.randomHex(10);
      await sbFetch('grafix_sessions', '', 'POST', { token: tok, user_id: matched.id });
      const nextProg = Object.assign({}, matched.progress_json || {}, { introVideoSeen: true });
      await sbFetch('grafix_users', `id=eq.${encodeURIComponent(matched.id)}`, 'PATCH', { last_activity: nowStr, progress_json: nextProg });
      matched.last_activity = nowStr;
      matched.progress_json = nextProg;
      return { status: 200, ok: true, data: { ok: true, token: tok, user: await enrichStudentGroupMeta(matched) } };
    }

    // 5. Reset password (verified single-use EmailJS OTP -> updates password_hash & invalidates ALL old sessions)
    if (method === 'POST' && cleanPath === '/api/auth/reset-password') {
      const emailQ = h.normEmail(b.email || b.phone || '');
      const resetToken = String(b.resetToken || '').trim();
      const newPw = String(b.password || '');
      const newPw2 = String(b.password2 || newPw);
      if (newPw.length < 8 || newPw !== newPw2) {
        return { status: 400, ok: false, data: { ok: false, error: 'Пароль должен содержать минимум 8 символов и совпадать.' } };
      }
      const dbLocal = h.loadStaticDb();
      const rec = dbLocal.phoneCodes[`reset_password:${emailQ}`];
      if (!rec || !rec.used || rec.consumed || !resetToken || rec.resetToken !== resetToken || (rec.expiresAt && Date.now() > rec.expiresAt)) {
        return { status: 400, ok: false, data: { ok: false, error: 'Сессия восстановления недействительна или код уже использован.' } };
      }
      const userRow = await findUserRowByEmail(emailQ);
      if (!userRow) {
        return { status: 400, ok: false, data: { ok: false, error: 'Не удалось обновить пароль. Запросите новый код.' } };
      }
      const newHash = await h.hashPasswordSecure(newPw);
      await sbFetch('grafix_users', `id=eq.${encodeURIComponent(userRow.id)}`, 'PATCH', { password_hash: newHash });
      await sbFetch('grafix_sessions', `user_id=eq.${encodeURIComponent(userRow.id)}`, 'DELETE');
      rec.consumed = true;
      h.saveStaticDb(dbLocal);
      return { status: 200, ok: true, data: { ok: true, fullName: userRow.full_name || '' } };
    }

    // 6. Session Me & Logout
    const token = h.getToken();
    if (method === 'GET' && cleanPath === '/api/auth/me') {
      const meRow = await getSessionUserRow(token);
      if (!meRow) return { status: 401, ok: false, data: { ok: false, error: 'Не авторизован' } };
      return { status: 200, ok: true, data: { ok: true, user: await enrichStudentGroupMeta(meRow) } };
    }
    if (method === 'POST' && cleanPath === '/api/auth/logout') {
      if (token) await sbFetch('grafix_sessions', `token=eq.${encodeURIComponent(token)}`, 'DELETE');
      return { status: 200, ok: true, data: { ok: true } };
    }

    const meRow = await getSessionUserRow(token);
    if (!meRow) return { status: 401, ok: false, data: { ok: false, error: 'Не авторизован' } };

    // 7. Student endpoints
    if (method === 'PUT' && cleanPath === '/api/student/progress') {
      const safe = ['introVideoSeen','level','points','bonusPoints','currentChapter','readChapters','textbookBookmarks','lastAlbumPage','completedLessons','inProgressLessons','startedLessons','lessonScores','gradesHistory','practiceResults','completedPracticeTasks','completedTests','draftingWorks','dailyQuests','dailyRewardDates','pointsLedger','rewardedKeys','ownedStoreItems','achievements','hintsInventory','topicStats','savedConstructions','language','theme','selectedColorTheme','colorMode'];
      const prog = Object.assign({}, meRow.progress_json || {});
      safe.forEach(k => { if (b[k] !== undefined) prog[k] = b[k]; });
      const patch = { progress_json: prog, last_activity: nowStr };
      if (b.language) patch.language = b.language;
      await sbFetch('grafix_users', `id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', patch);
      meRow.progress_json = prog;
      meRow.last_activity = nowStr;
      return { status: 200, ok: true, data: { ok: true, user: rowToUser(meRow) } };
    }

    if (method === 'POST' && cleanPath === '/api/student/join-group') {
      const code = String(b.code || '').trim().toUpperCase();
      const gRes = await sbFetch('grafix_groups', `invite_code=eq.${encodeURIComponent(code)}&archived=eq.false&code_active=eq.true&limit=1`, 'GET');
      if (!gRes.ok || !Array.isArray(gRes.data) || !gRes.data.length) {
        return { status: 404, ok: false, data: { ok: false, error: 'Неверный код группы. Проверьте правильность введённых данных' } };
      }
      const grp = gRes.data[0];
      const nextProg = Object.assign({}, meRow.progress_json || {}, {
        teacherName: grp.teacher_name || '',
        groupCourse: grp.course || 'Инженерная графика'
      });
      await sbFetch('grafix_users', `id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', {
        group_name: grp.name,
        group_id: grp.id,
        teacher_id: grp.teacher_id,
        join_code: code,
        progress_json: nextProg
      });
      meRow.group_name = grp.name; meRow.group_id = grp.id; meRow.teacher_id = grp.teacher_id; meRow.join_code = code; meRow.progress_json = nextProg;
      return { status: 200, ok: true, data: { ok: true, group: rowToGroup(grp), user: rowToUser(meRow) } };
    }

    if (method === 'POST' && cleanPath === '/api/student/submissions') {
      let resolvedTeacherId = meRow.teacher_id || null;
      let resolvedGroupName = meRow.group_name || '';
      if (!resolvedTeacherId && meRow.group_id) {
        const gRes = await sbFetch('grafix_groups', `id=eq.${encodeURIComponent(meRow.group_id)}&limit=1`, 'GET');
        if (gRes.ok && Array.isArray(gRes.data) && gRes.data[0]) {
          resolvedTeacherId = gRes.data[0].teacher_id || null;
          resolvedGroupName = gRes.data[0].name || resolvedGroupName;
        }
      }
      const taskTitle = String(b.taskTitle || b.title || 'Практическая работа').trim();
      const enrichedPayload = Object.assign({}, b, {
        groupName: b.groupName || resolvedGroupName,
        section: b.section || 'Практика',
        submittedTime: nowStr.slice(11, 16)
      });

      // Deduplication: if student already has an open ('sent'/'pending_review'/'reviewing') submission for the same task, update it instead of duplicating
      const dupCheck = await sbFetch(
        'grafix_submissions',
        `student_id=eq.${encodeURIComponent(meRow.id)}&task_title=eq.${encodeURIComponent(taskTitle)}&order=submitted_at.desc&limit=1`,
        'GET'
      );
      const existingSub = (dupCheck.ok && Array.isArray(dupCheck.data) && dupCheck.data[0]) || null;
      if (existingSub && (existingSub.status === 'sent' || existingSub.status === 'pending_review' || existingSub.status === 'reviewing')) {
        const mergedPayload = Object.assign({}, existingSub.payload_json || {}, enrichedPayload);
        await sbFetch('grafix_submissions', `id=eq.${encodeURIComponent(existingSub.id)}`, 'PATCH', {
          teacher_id: resolvedTeacherId,
          group_id: meRow.group_id,
          status: 'sent',
          payload_json: mergedPayload,
          submitted_at: nowStr
        });
        existingSub.payload_json = mergedPayload;
        existingSub.status = 'sent';
        existingSub.submitted_at = nowStr;
        return { status: 200, ok: true, data: { ok: true, updated: true, submission: rowToSubmission(existingSub) } };
      }

      const sid = 'sub_' + Date.now() + '_' + h.randomHex(3);
      const subRow = {
        id: sid,
        student_id: meRow.id,
        student_name: meRow.full_name,
        group_id: meRow.group_id,
        teacher_id: resolvedTeacherId,
        task_title: taskTitle,
        status: 'sent',
        payload_json: enrichedPayload,
        submitted_at: nowStr
      };
      await sbFetch('grafix_submissions', '', 'POST', subRow);
      return { status: 200, ok: true, data: { ok: true, submission: rowToSubmission(subRow) } };
    }

    const resubM = cleanPath.match(/^\/api\/student\/submissions\/([^/]+)\/resubmit$/);
    if (method === 'POST' && resubM) {
      const subId = decodeURIComponent(resubM[1]);
      const curRes = await sbFetch('grafix_submissions', `id=eq.${encodeURIComponent(subId)}&student_id=eq.${encodeURIComponent(meRow.id)}&limit=1`, 'GET');
      const curSub = (curRes.ok && Array.isArray(curRes.data) && curRes.data[0]) || null;
      if (!curSub) {
        return { status: 404, ok: false, data: { ok: false, error: 'Работа не найдена.' } };
      }
      const prevPayload = Object.assign({}, curSub.payload_json || {});
      const revHist = Array.isArray(prevPayload.revisionHistory) ? prevPayload.revisionHistory.slice() : [];
      revHist.unshift({
        submittedAt: curSub.submitted_at || '',
        gradedAt: curSub.graded_at || '',
        prevGrade: curSub.grade !== undefined ? curSub.grade : null,
        prevComment: curSub.teacher_comment || '',
        prevSummary: prevPayload.workSummary || ''
      });
      prevPayload.revisionHistory = revHist;
      if (b.workSummary) prevPayload.workSummary = String(b.workSummary).trim();
      if (b.imageUrl) prevPayload.imageUrl = b.imageUrl;
      if (b.fileName) prevPayload.fileName = b.fileName;
      prevPayload.resubmittedCount = (Number(prevPayload.resubmittedCount) || 0) + 1;

      await sbFetch('grafix_submissions', `id=eq.${encodeURIComponent(subId)}&student_id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', {
        status: 'sent',
        payload_json: prevPayload,
        submitted_at: nowStr
      });
      curSub.status = 'sent';
      curSub.payload_json = prevPayload;
      curSub.submitted_at = nowStr;
      return { status: 200, ok: true, data: { ok: true, submission: rowToSubmission(curSub) } };
    }

    if (method === 'GET' && cleanPath === '/api/student/results') {
      const [subRes, jrnRes] = await Promise.all([
        sbFetch('grafix_submissions', `student_id=eq.${encodeURIComponent(meRow.id)}&order=submitted_at.desc`, 'GET'),
        sbFetch('grafix_journal', `student_id=eq.${encodeURIComponent(meRow.id)}&order=entry_date.desc`, 'GET')
      ]);
      const submissions = (subRes.ok && Array.isArray(subRes.data)) ? subRes.data.map(rowToSubmission) : [];
      const journal = (jrnRes.ok && Array.isArray(jrnRes.data)) ? jrnRes.data.map(rowToJournal) : [];
      const prog = meRow.progress_json || {};
      const notifications = Array.isArray(prog.gradeNotifications) ? prog.gradeNotifications : [];
      return {
        status: 200,
        ok: true,
        data: {
          ok: true,
          submissions,
          journal,
          notifications,
          teacherName: prog.teacherName || '',
          user: rowToUser(meRow)
        }
      };
    }

    if (method === 'POST' && cleanPath === '/api/student/notifications/read') {
      const prog = Object.assign({}, meRow.progress_json || {});
      if (Array.isArray(prog.gradeNotifications)) {
        prog.gradeNotifications = prog.gradeNotifications.map(n => Object.assign({}, n, { seen: true }));
        await sbFetch('grafix_users', `id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', { progress_json: prog });
        meRow.progress_json = prog;
      }
      return { status: 200, ok: true, data: { ok: true } };
    }

    // 8. Teacher endpoints (strictly teacher role & own records)
    if (cleanPath.startsWith('/api/teacher/')) {
      if (meRow.role !== 'teacher') {
        return { status: 403, ok: false, data: { ok: false, error: 'Доступно только преподавателям.' } };
      }
      if (method === 'GET' && cleanPath === '/api/teacher/groups') {
        const res = await sbFetch('grafix_groups', `teacher_id=eq.${encodeURIComponent(meRow.id)}&order=created_at.desc`, 'GET');
        const list = (res.ok && Array.isArray(res.data)) ? res.data.map(rowToGroup) : [];
        return { status: 200, ok: true, data: { ok: true, groups: list } };
      }
      if (method === 'POST' && cleanPath === '/api/teacher/groups') {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = 'GL-' + Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        const gid = 'grp_' + Date.now() + '_' + h.randomHex(3);
        const row = {
          id: gid,
          teacher_id: meRow.id,
          teacher_name: meRow.full_name,
          name: String(b.name || '').trim() || 'Новая группа',
          course: b.course || meRow.subject || 'Инженерная графика',
          max_members: Number(b.maxMembers) > 0 ? Number(b.maxMembers) : 30,
          invite_code: code,
          code_active: true,
          archived: false,
          created_at: today
        };
        const ins = await sbFetch('grafix_groups', '', 'POST', row);
        if (!ins.ok) return { status: 500, ok: false, data: { ok: false, error: 'Не удалось создать группу в Supabase.' } };
        return { status: 200, ok: true, data: { ok: true, group: rowToGroup(row) } };
      }
      const rotM = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)\/rotate-code$/);
      if (method === 'POST' && rotM) {
        const gid = decodeURIComponent(rotM[1]);
        const newCode = 'GL-' + Math.random().toString(36).slice(2, 6).toUpperCase();
        await sbFetch('grafix_groups', `id=eq.${encodeURIComponent(gid)}&teacher_id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', { invite_code: newCode });
        return { status: 200, ok: true, data: { ok: true } };
      }
      const togM = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)\/toggle-code$/);
      if (method === 'POST' && togM) {
        const gid = decodeURIComponent(togM[1]);
        const cur = await sbFetch('grafix_groups', `id=eq.${encodeURIComponent(gid)}&teacher_id=eq.${encodeURIComponent(meRow.id)}&limit=1`, 'GET');
        const nextActive = cur.ok && cur.data && cur.data[0] ? !cur.data[0].code_active : true;
        await sbFetch('grafix_groups', `id=eq.${encodeURIComponent(gid)}&teacher_id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', { code_active: nextActive });
        return { status: 200, ok: true, data: { ok: true } };
      }
      const arcM = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)\/archive$/);
      if (method === 'POST' && arcM) {
        const gid = decodeURIComponent(arcM[1]);
        await sbFetch('grafix_groups', `id=eq.${encodeURIComponent(gid)}&teacher_id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', { archived: true, code_active: false });
        return { status: 200, ok: true, data: { ok: true } };
      }
      const delMemM = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)\/members\/([^/]+)$/);
      if (method === 'DELETE' && delMemM) {
        const sid = decodeURIComponent(delMemM[2]);
        await sbFetch('grafix_users', `id=eq.${encodeURIComponent(sid)}&teacher_id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', { group_id: null, teacher_id: null, group_name: 'Без группы' });
        return { status: 200, ok: true, data: { ok: true } };
      }
      const delGrpM = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)$/);
      if (method === 'DELETE' && delGrpM) {
        const gid = decodeURIComponent(delGrpM[1]);
        await sbFetch('grafix_users', `group_id=eq.${encodeURIComponent(gid)}&teacher_id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', { group_id: null, group_name: 'Без группы' });
        await sbFetch('grafix_groups', `id=eq.${encodeURIComponent(gid)}&teacher_id=eq.${encodeURIComponent(meRow.id)}`, 'DELETE');
        return { status: 200, ok: true, data: { ok: true } };
      }
      if (method === 'GET' && cleanPath === '/api/teacher/students') {
        const gRes = await sbFetch('grafix_groups', `teacher_id=eq.${encodeURIComponent(meRow.id)}&select=id,name`, 'GET');
        const myGroupIds = (gRes.ok && Array.isArray(gRes.data)) ? gRes.data.map(g => g.id).filter(Boolean) : [];
        let query = `role=eq.student&teacher_id=eq.${encodeURIComponent(meRow.id)}`;
        if (myGroupIds.length) {
          const inList = myGroupIds.map(id => `"${id}"`).join(',');
          query = `role=eq.student&or=(teacher_id.eq.${encodeURIComponent(meRow.id)},group_id.in.(${encodeURIComponent(inList)}))`;
        }
        const res = await sbFetch('grafix_users', query, 'GET');
        const seen = new Set();
        const list = (res.ok && Array.isArray(res.data))
          ? res.data.filter(r => { if (!r || !r.id || seen.has(r.id)) return false; seen.add(r.id); return true; }).map(rowToUser)
          : [];
        return { status: 200, ok: true, data: { ok: true, students: list } };
      }
      const stCmtM = cleanPath.match(/^\/api\/teacher\/students\/([^/]+)\/comment$/);
      if (method === 'POST' && stCmtM) {
        const sid = decodeURIComponent(stCmtM[1]);
        const sRes = await sbFetch('grafix_users', `id=eq.${encodeURIComponent(sid)}&teacher_id=eq.${encodeURIComponent(meRow.id)}&limit=1`, 'GET');
        if (!sRes.ok || !Array.isArray(sRes.data) || !sRes.data.length) {
          return { status: 403, ok: false, data: { ok: false, error: 'У вас нет доступа к этому студенту.' } };
        }
        const stRow = sRes.data[0];
        const prog = Object.assign({}, stRow.progress_json || {});
        if (!Array.isArray(prog.teacherComments)) prog.teacherComments = [];
        prog.teacherComments.unshift({ date: nowStr, author: meRow.full_name, text: String(b.text || '').trim() });
        await sbFetch('grafix_users', `id=eq.${encodeURIComponent(sid)}`, 'PATCH', { progress_json: prog });
        return { status: 200, ok: true, data: { ok: true } };
      }
      if (method === 'GET' && cleanPath === '/api/teacher/submissions') {
        const gRes = await sbFetch('grafix_groups', `teacher_id=eq.${encodeURIComponent(meRow.id)}&select=id,name`, 'GET');
        const myGroupIds = (gRes.ok && Array.isArray(gRes.data)) ? gRes.data.map(g => g.id).filter(Boolean) : [];
        let query = `teacher_id=eq.${encodeURIComponent(meRow.id)}&order=submitted_at.desc`;
        if (myGroupIds.length) {
          const inList = myGroupIds.map(id => `"${id}"`).join(',');
          query = `or=(teacher_id.eq.${encodeURIComponent(meRow.id)},group_id.in.(${encodeURIComponent(inList)}))&order=submitted_at.desc`;
        }
        const res = await sbFetch('grafix_submissions', query, 'GET');
        const seen = new Set();
        const list = (res.ok && Array.isArray(res.data))
          ? res.data.filter(r => { if (!r || !r.id || seen.has(r.id)) return false; seen.add(r.id); return true; }).map(rowToSubmission)
          : [];
        return { status: 200, ok: true, data: { ok: true, submissions: list } };
      }
      const startRevM = cleanPath.match(/^\/api\/teacher\/submissions\/([^/]+)\/start-review$/);
      if (method === 'POST' && startRevM) {
        const subId = decodeURIComponent(startRevM[1]);
        const sRes = await sbFetch('grafix_submissions', `id=eq.${encodeURIComponent(subId)}&limit=1`, 'GET');
        const subRec = (sRes.ok && Array.isArray(sRes.data) && sRes.data[0]) || null;
        if (!subRec) return { status: 404, ok: false, data: { ok: false, error: 'Работа не найдена.' } };
        const owned = await verifyTeacherOwnsStudent(subRec.student_id);
        if (!owned && subRec.teacher_id !== meRow.id) {
          return { status: 403, ok: false, data: { ok: false, error: 'Доступ запрещён.' } };
        }
        if (subRec.status === 'sent' || subRec.status === 'pending_review') {
          await sbFetch('grafix_submissions', `id=eq.${encodeURIComponent(subId)}`, 'PATCH', {
            status: 'reviewing',
            teacher_id: meRow.id
          });
        }
        return { status: 200, ok: true, data: { ok: true, status: 'reviewing' } };
      }
      const getLocalTodayIso = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      };

      async function verifyTeacherOwnsStudent(studentId) {
        if (!studentId) return null;
        const sRes = await sbFetch('grafix_users', `id=eq.${encodeURIComponent(studentId)}&limit=1`, 'GET');
        if (!sRes.ok || !Array.isArray(sRes.data) || !sRes.data[0]) return null;
        const stRow = sRes.data[0];
        if (stRow.teacher_id === meRow.id) return stRow;
        if (stRow.group_id) {
          const gRes = await sbFetch('grafix_groups', `id=eq.${encodeURIComponent(stRow.group_id)}&teacher_id=eq.${encodeURIComponent(meRow.id)}&limit=1`, 'GET');
          if (gRes.ok && Array.isArray(gRes.data) && gRes.data[0]) return stRow;
        }
        return null;
      }

      async function syncGradeToStudentRecord(studentId, entry) {
        const stRow = await verifyTeacherOwnsStudent(studentId);
        if (!stRow) return false;
        const prog = Object.assign({}, stRow.progress_json || {});
        if (!Array.isArray(prog.gradesHistory)) prog.gradesHistory = [];
        if (!Array.isArray(prog.gradeNotifications)) prog.gradeNotifications = [];

        const matchIdx = prog.gradesHistory.findIndex(g =>
          (entry.submissionId && g.submissionId === entry.submissionId) ||
          (entry.journalKey && g.journalKey === entry.journalKey)
        );
        const isUpdate = matchIdx !== -1;
        const prev = isUpdate ? prog.gradesHistory[matchIdx] : null;
        const hist = prev && Array.isArray(prev.gradeHistory) ? prev.gradeHistory.slice() : [];
        hist.unshift({
          date: nowStr,
          changedBy: meRow.full_name,
          prevGrade: prev ? prev.resultPct : null,
          newGrade: entry.grade,
          reason: entry.comment || (isUpdate ? 'Обновление оценки преподавателем' : 'Проверка работы преподавателем')
        });

        const gradeLabel = entry.status === 'needs_revision'
          ? 'Требуется доработка'
          : (entry.grade >= 90 ? 'Отлично (5)' : entry.grade >= 75 ? 'Хорошо (4)' : entry.grade >= 60 ? 'Удовл. (3)' : 'Нужно доработать');

        const syncedEntry = {
          id: (prev && prev.id) || ('tgr_' + Date.now() + '_' + h.randomHex(2)),
          submissionId: entry.submissionId || null,
          journalKey: entry.journalKey || null,
          lessonId: entry.lessonId || '',
          lessonTitle: entry.topic || 'Проверка преподавателя',
          taskTitle: entry.taskTitle || 'Задание',
          date: entry.date,
          gradedAt: nowStr,
          gradedBy: meRow.full_name,
          teacherId: meRow.id,
          resultPct: entry.grade,
          gradeLabel,
          status: entry.status === 'needs_revision' ? 'needs_revision' : 'done',
          teacherComment: entry.comment || '',
          detailedReview: entry.detailedReview || null,
          annotations: Array.isArray(entry.annotations) ? entry.annotations : [],
          wasRevised: isUpdate,
          updatedNotice: isUpdate ? `Преподаватель ${meRow.full_name} обновил(а) оценку или комментарий` : '',
          gradeHistory: hist
        };

        if (isUpdate) prog.gradesHistory[matchIdx] = syncedEntry;
        else prog.gradesHistory.unshift(syncedEntry);

        prog.gradeNotifications.unshift({
          id: 'ntf_' + Date.now() + '_' + h.randomHex(2),
          type: isUpdate ? 'updated' : 'new',
          taskTitle: entry.taskTitle || entry.topic || 'Задание',
          grade: entry.grade,
          comment: entry.comment || '',
          teacherName: meRow.full_name,
          date: entry.date,
          gradedAt: nowStr,
          status: entry.status || 'teacher_graded',
          seen: false
        });
        if (prog.gradeNotifications.length > 25) {
          prog.gradeNotifications = prog.gradeNotifications.slice(0, 25);
        }

        await sbFetch('grafix_users', `id=eq.${encodeURIComponent(stRow.id)}`, 'PATCH', { progress_json: prog });
        return true;
      }

      const subGrM = cleanPath.match(/^\/api\/teacher\/submissions\/([^/]+)\/grade$/);
      if (method === 'POST' && subGrM) {
        const subId = decodeURIComponent(subGrM[1]);
        // Server strictly fixes grading date/time — client cannot spoof future or past dates
        const todayLocal = getLocalTodayIso();
        const journalDate = todayLocal;
        const subLookup = await sbFetch('grafix_submissions', `id=eq.${encodeURIComponent(subId)}&limit=1`, 'GET');
        const subRec = (subLookup.ok && Array.isArray(subLookup.data) && subLookup.data[0]) || null;
        if (!subRec) {
          return { status: 404, ok: false, data: { ok: false, error: 'Работа не найдена.' } };
        }
        const ownedSt = await verifyTeacherOwnsStudent(subRec.student_id);
        if (!ownedSt && subRec.teacher_id !== meRow.id) {
          return { status: 403, ok: false, data: { ok: false, error: 'Работа принадлежит другому преподавателю.' } };
        }
        const numGrade = (b.grade !== '' && b.grade !== null && b.grade !== undefined) ? Number(b.grade) : null;
        const commentText = String(b.comment || '').trim();
        const detailedReview = {
          goodPoints: String(b.goodPoints || (b.detailedReview && b.detailedReview.goodPoints) || '').trim(),
          foundErrors: String(b.foundErrors || (b.detailedReview && b.detailedReview.foundErrors) || '').trim(),
          toFix: String(b.toFix || (b.detailedReview && b.detailedReview.toFix) || '').trim(),
          comment: commentText
        };
        const prevPayload = Object.assign({}, subRec.payload_json || {});
        const annotations = Array.isArray(b.annotations) ? b.annotations : (Array.isArray(prevPayload.annotations) ? prevPayload.annotations : []);
        const sHist = Array.isArray(prevPayload.gradeHistory) ? prevPayload.gradeHistory.slice() : [];
        sHist.unshift({
          date: nowStr,
          changedBy: meRow.full_name,
          prevGrade: subRec.grade !== undefined ? subRec.grade : null,
          newGrade: numGrade,
          autoScore: prevPayload.autoScore !== undefined ? prevPayload.autoScore : null,
          comment: commentText
        });
        prevPayload.gradeHistory = sHist;
        prevPayload.gradedBy = meRow.full_name;
        prevPayload.journalDate = journalDate;
        prevPayload.detailedReview = detailedReview;
        prevPayload.annotations = annotations;

        await sbFetch('grafix_submissions', `id=eq.${encodeURIComponent(subId)}`, 'PATCH', {
          teacher_id: meRow.id,
          grade: numGrade,
          status: b.status || 'teacher_graded',
          teacher_comment: commentText,
          payload_json: prevPayload,
          graded_at: nowStr
        });

        // Automatically write the grade & comment into Electronic Journal under server-fixed todayLocal
        if (b.status !== 'needs_revision' && numGrade !== null && !isNaN(numGrade)) {
          const curJ = await sbFetch('grafix_journal', `teacher_id=eq.${encodeURIComponent(meRow.id)}&student_id=eq.${encodeURIComponent(subRec.student_id)}&entry_date=eq.${encodeURIComponent(journalDate)}&limit=1`, 'GET');
          const exJ = (curJ.ok && Array.isArray(curJ.data) && curJ.data[0]) || null;
          const jHist = exJ && Array.isArray(exJ.history_json) ? exJ.history_json.slice() : [];
          jHist.unshift({ date: nowStr, changedBy: meRow.full_name, prevGrade: exJ ? exJ.grade : null, newGrade: numGrade, comment: commentText || subRec.task_title || '' });
          if (exJ) {
            await sbFetch('grafix_journal', `id=eq.${encodeURIComponent(exJ.id)}`, 'PATCH', {
              grade: numGrade, topic: subRec.task_title || exJ.topic || '', comment: commentText, history_json: jHist
            });
          } else {
            await sbFetch('grafix_journal', '', 'POST', {
              id: 'jrn_' + Date.now() + '_' + h.randomHex(3),
              teacher_id: meRow.id,
              student_id: subRec.student_id,
              group_id: subRec.group_id || null,
              entry_date: journalDate,
              grade: numGrade,
              topic: subRec.task_title || '',
              comment: commentText,
              history_json: jHist
            });
          }
        }

        // Automatically sync grade, detailed review, drawing annotations & notification into student's Supabase record
        await syncGradeToStudentRecord(subRec.student_id, {
          submissionId: subRec.id,
          topic: prevPayload.topic || subRec.task_title || 'Практическая работа',
          taskTitle: subRec.task_title || 'Практическая работа',
          date: journalDate,
          grade: numGrade,
          status: b.status || 'teacher_graded',
          comment: commentText,
          detailedReview,
          annotations
        });

        return { status: 200, ok: true, data: { ok: true, journalDate, gradedAt: nowStr } };
      }
      if (method === 'GET' && cleanPath === '/api/teacher/journal') {
        const res = await sbFetch('grafix_journal', `teacher_id=eq.${encodeURIComponent(meRow.id)}`, 'GET');
        const list = (res.ok && Array.isArray(res.data)) ? res.data.map(rowToJournal) : [];
        return { status: 200, ok: true, data: { ok: true, entries: list } };
      }
      if ((method === 'PUT' || method === 'POST') && cleanPath === '/api/teacher/journal/cell') {
        const todayLocal = getLocalTodayIso();
        const requestedDate = String(b.date || todayLocal).slice(0, 10);
        // 1. Strictly block future dates (grading before task starts)
        if (requestedDate > todayLocal) {
          return { status: 400, ok: false, data: { ok: false, error: 'Оценку можно выставить только после начала выполнения соответствующего задания' } };
        }
        const stId = b.student_id || b.studentId;
        const ownedStudent = await verifyTeacherOwnsStudent(stId);
        if (!ownedStudent) {
          return { status: 403, ok: false, data: { ok: false, error: 'Вы можете выставлять оценки только своим студентам.' } };
        }
        // 2. Verify student actually started or submitted a task (and for past dates, verify work happened on that exact date!)
        const stProg = (ownedStudent.progress_json && typeof ownedStudent.progress_json === 'object') ? ownedStudent.progress_json : {};
        const startedMap = (stProg.startedLessons && typeof stProg.startedLessons === 'object') ? stProg.startedLessons : {};
        const completedArr = Array.isArray(stProg.completedLessons) ? stProg.completedLessons : [];
        const pracMap = (stProg.practiceResults && typeof stProg.practiceResults === 'object') ? stProg.practiceResults : {};
        const stSubsRes = await sbFetch('grafix_submissions', `student_id=eq.${encodeURIComponent(stId)}`, 'GET');
        const stSubs = (stSubsRes.ok && Array.isArray(stSubsRes.data)) ? stSubsRes.data : [];

        const hasAnyStartedOrDone = Object.keys(startedMap).length > 0 || completedArr.length > 0 || Object.keys(pracMap).length > 0 || stSubs.length > 0;
        if (!hasAnyStartedOrDone) {
          return { status: 400, ok: false, data: { ok: false, error: 'Оценку можно выставить только после начала выполнения соответствующего задания' } };
        }
        if (requestedDate < todayLocal) {
          const hadSubOnDate = stSubs.some(s => String(s.submitted_at || '').startsWith(requestedDate));
          const hadLessonOnDate = Object.values(startedMap).some(l => l && (String(l.startedAt || '').startsWith(requestedDate) || String(l.lastInteractionAt || '').startsWith(requestedDate)));
          const hadPracOnDate = Object.values(pracMap).some(r => r && String(r.updatedAt || '').startsWith(requestedDate));
          if (!hadSubOnDate && !hadLessonOnDate && !hadPracOnDate) {
            return { status: 400, ok: false, data: { ok: false, error: 'Нельзя выставлять оценку задним числом: за эту дату студент не выполнял и не отправлял работу.' } };
          }
        }

        const entryDate = requestedDate;
        const grpId = b.group_id || b.groupId || ownedStudent.group_id || null;
        const commentText = String(b.comment || '').trim();
        const topicText = String(b.topic || '').trim() || `Оценка в журнале (${entryDate})`;
        const cur = await sbFetch('grafix_journal', `teacher_id=eq.${encodeURIComponent(meRow.id)}&student_id=eq.${encodeURIComponent(stId)}&entry_date=eq.${encodeURIComponent(entryDate)}&limit=1`, 'GET');
        const existing = (cur.ok && cur.data && cur.data[0]) || null;
        const prevGrade = existing ? existing.grade : null;
        const newGrade = (b.grade !== '' && b.grade !== null && b.grade !== undefined) ? Number(b.grade) : null;
        const hist = existing && Array.isArray(existing.history_json) ? existing.history_json.slice() : [];
        hist.unshift({ date: nowStr, changedBy: meRow.full_name, prevGrade, newGrade, comment: commentText });
        if (existing) {
          await sbFetch('grafix_journal', `id=eq.${encodeURIComponent(existing.id)}`, 'PATCH', {
            grade: newGrade, topic: topicText, comment: commentText, history_json: hist
          });
        } else {
          await sbFetch('grafix_journal', '', 'POST', {
            id: 'jrn_' + Date.now() + '_' + h.randomHex(3),
            teacher_id: meRow.id,
            student_id: stId,
            group_id: grpId,
            entry_date: entryDate,
            grade: newGrade,
            topic: topicText,
            comment: commentText,
            history_json: hist
          });
        }

        if (newGrade !== null && !isNaN(newGrade)) {
          await syncGradeToStudentRecord(stId, {
            journalKey: `jrn_${meRow.id}_${entryDate}`,
            topic: topicText,
            taskTitle: topicText,
            date: entryDate,
            grade: newGrade,
            status: 'teacher_graded',
            comment: commentText
          });
        }

        return { status: 200, ok: true, data: { ok: true, entryDate, gradedAt: nowStr } };
      }
      if (method === 'PUT' && cleanPath === '/api/teacher/profile') {
        const patch = {};
        if (b.fullName) {
          patch.full_name = String(b.fullName).trim();
          const pts = patch.full_name.split(/\s+/).filter(Boolean);
          patch.first_name = pts[0] || patch.full_name;
          patch.last_name = pts.slice(1).join(' ') || '';
        }
        if (b.institution !== undefined) patch.institution = String(b.institution).trim();
        if (b.position !== undefined) patch.position = String(b.position).trim();
        if (b.subject !== undefined) patch.subject = String(b.subject).trim();
        if (b.specialty !== undefined) patch.subject = String(b.specialty).trim();
        await sbFetch('grafix_users', `id=eq.${encodeURIComponent(meRow.id)}`, 'PATCH', patch);
        Object.assign(meRow, patch);
        return { status: 200, ok: true, data: { ok: true, user: rowToUser(meRow) } };
      }
      return { status: 200, ok: true, data: { ok: true, groups: [], students: [], submissions: [], assignments: [], entries: [] } };
    }

    return { status: 404, ok: false, data: { ok: false, error: 'Неизвестный маршрут Supabase API.' } };
  }

  return {
    CONFIG,
    isConfigured,
    findUserRowByEmail,
    handle
  };
})();
