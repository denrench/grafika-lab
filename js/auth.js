/* ==========================================================================
   ГРАФИКА LAB — ACCOUNT, IMMUTABLE ROLE & TEACHER VERIFICATION (DEMO)
   (js/auth.js)
   Notes on Security:
   - This is a frontend-only DEMO auth & storage system (no backend server).
   - It is explicitly labeled as DEMO in the UI and never claims server-grade
     cryptographic security.
   - Enforces immutable role per email, prevents re-registration with another
     role, binds a simple integrity signature to detect manual LocalStorage
     role tampering, and removes any post-login role switcher.
   ========================================================================== */

window.GrafikaAuth = (function () {
  'use strict';

  const STORAGE_ACCOUNTS = 'grafika_accounts_v3';
  const STORAGE_SESSION = 'grafika_session_v3';
  const STORAGE_TEACHER_DATA = 'grafika_teacher_data_v3';

  // Simple deterministic integrity checksum (DEMO client-side tamper guard)
  function computeRoleSeal(email, role) {
    const str = `GLAB::${email.toLowerCase()}::${role}::IMMUTABLE_V3`;
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  // Salted client-side hash (DEMO only — explicitly not a substitute for server-side bcrypt/argon2)
  function hashPassDemo(pw, emailSalt) {
    const str = `GLAB_DEMO_SALT::${(emailSalt || '').toLowerCase()}::${pw}`;
    let h1 = 2166136261;
    let h2 = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 16777619);
      h2 = Math.imul(h2 ^ c, 2654435761);
    }
    return 'demohash_' + (h1 >>> 0).toString(36) + '_' + (h2 >>> 0).toString(36);
  }

  function legacyHashPassDemo(pw) {
    let h = 0;
    for (let i = 0; i < pw.length; i++) {
      h = ((h << 5) - h) + pw.charCodeAt(i);
      h |= 0;
    }
    return 'demo_' + Math.abs(h).toString(36);
  }

  function createDefaultStudentProfile(firstName, lastName, email, institution, group, joinCode, lang, isDemoSeed) {
    const base = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      role: 'student',
      roleSeal: computeRoleSeal(email, 'student'),
      firstName,
      lastName,
      email: email.toLowerCase(),
      institution: institution || 'Технический колледж',
      group: group || 'ИГ-204',
      groupId: null,
      teacherId: null,
      joinCode: joinCode || '',
      language: lang || 'ru',
      createdAt: new Date().toISOString().slice(0, 10),
      lastActivity: new Date().toISOString().slice(0, 16).replace('T', ' '),
      avatarFrame: 'default',
      level: 1,
      points: 0,
      currentChapter: 1,
      readChapters: [],
      textbookBookmarks: [],
      lastAlbumPage: 0,
      completedLessons: [],
      inProgressLessons: [],
      lessonScores: {},
      gradesHistory: [],
      teacherComments: [],
      pointsLedger: [],
      rewardedKeys: [],
      ownedStoreItems: [],
      achievements: [],
      hintsInventory: { firstStep: 1, dimensions: 0, projection: 0, placement: 0 },
      topicStats: {},
      savedConstructions: []
    };

    if (isDemoSeed) {
      base.points = 65;
      base.level = 2;
      base.currentChapter = 2;
      base.readChapters = [1];
      base.textbookBookmarks = [1];
      base.completedLessons = ['les-01'];
      base.lessonScores = {
        'les-01': { score: 92, date: '2026-11-20', status: 'done', title: 'Основы инженерной графики' }
      };
      base.gradesHistory = [
        {
          id: 'gr_init_1',
          lessonId: 'les-01',
          lessonTitle: 'Основы инженерной графики',
          taskTitle: 'Отличия чертежа и пространственное мышление',
          date: '2026-11-20',
          resultPct: 92,
          gradeLabel: 'Очень хорошо',
          pointsAwarded: 25,
          status: 'done',
          strengths: 'Отличное понимание роли чертежа и базовых геометрических понятий.',
          errors: 'Небольшая неточность при определении типа линии.',
          recommendation: 'Переходите к уроку 2 «Чертёжные инструменты и линии ГОСТ».'
        }
      ];
      base.pointsLedger = [
        { id: 'pt_init_1', date: '2026-11-20', action: 'Прочтение главы 1 учебника', delta: +15 },
        { id: 'pt_init_2', date: '2026-11-20', action: 'Урок 01: Практика (92%)', delta: +30 },
        { id: 'pt_init_3', date: '2026-11-20', action: 'Первое достижение: Старт в графике', delta: +20 }
      ];
      base.rewardedKeys = ['chapter:1', 'lesson:les-01', 'practice:les-01:92'];
      base.achievements = ['first_chapter', 'first_lesson'];
      base.topicStats = {
        'Основы инженерной графики': 92,
        'Чертёжные инструменты': 78,
        'Ортогональные проекции': 74
      };
    }
    return base;
  }

  function createDefaultTeacherProfile(firstName, lastName, email, institution, position, subject, verifyMethod, verifyCode, lang, verifyInfo) {
    let verificationStatus = 'Pending';
    const lowerEmail = email.toLowerCase();
    const codeUpper = (verifyCode || '').trim().toUpperCase();

    if (verifyMethod === 'admin' && (codeUpper === 'ADMIN-2026' || codeUpper === 'LAB-2026')) {
      verificationStatus = 'Verified';
    } else if (verifyMethod === 'inst' && (codeUpper === 'INST-77' || codeUpper === 'UNI-2026')) {
      verificationStatus = 'Verified';
    } else if (verifyMethod === 'email' && (lowerEmail.endsWith('.edu') || lowerEmail.endsWith('.ac.uk') || lowerEmail.includes('uni') || lowerEmail.includes('edu.'))) {
      verificationStatus = 'Verified';
    } else if (codeUpper === 'REJECT') {
      verificationStatus = 'Rejected';
    }

    return {
      id: 'tch_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      role: 'teacher',
      roleSeal: computeRoleSeal(email, 'teacher'),
      firstName,
      lastName,
      email: lowerEmail,
      institution: institution || 'Кафедра инженерной графики',
      position: position || 'Старший преподаватель',
      subject: subject || 'Инженерная и компьютерная графика',
      verifyMethod,
      verifyCode: verifyCode || '',
      verifyInfo: (verifyInfo || '').trim(),
      verificationStatus, // 'Pending' | 'Verified' | 'Rejected'
      language: lang || 'ru',
      createdAt: new Date().toISOString().slice(0, 10)
    };
  }

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(STORAGE_ACCOUNTS);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    // Seed 2 demo accounts so evaluators can log in immediately
    const demoTeacher = createDefaultTeacherProfile(
      'Алексей', 'Соколов', 'teacher@uni.edu', 'Кафедра инженерной графики', 'Доцент', 'Инженерная графика и CAD', 'email', 'ADMIN-2026', 'ru'
    );
    demoTeacher.id = 'tch_demo_1';
    demoTeacher.passwordHash = hashPassDemo('123456', demoTeacher.email);
    demoTeacher.verificationStatus = 'Verified';

    const demoStudent = createDefaultStudentProfile(
      'Данил', 'Панин', 'student@grafika.lab', 'Политехнический колледж', 'Группа ИГ-204', 'IG-204', 'ru', true
    );
    demoStudent.id = 'usr_demo_1';
    demoStudent.groupId = 'grp_1';
    demoStudent.teacherId = 'tch_demo_1';
    demoStudent.passwordHash = hashPassDemo('123456', demoStudent.email);

    const seeded = [demoStudent, demoTeacher];
    saveAccounts(seeded);
    return seeded;
  }

  function saveAccounts(list) {
    try {
      localStorage.setItem(STORAGE_ACCOUNTS, JSON.stringify(list));
    } catch (e) {}
  }

  function loadTeacherData() {
    try {
      const raw = localStorage.getItem(STORAGE_TEACHER_DATA);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Backfill teacherId for legacy seeded groups
        (parsed.groups || []).forEach(g => {
          if (!g.teacherId) g.teacherId = 'tch_demo_1';
        });
        (parsed.submissions || []).forEach(s => {
          if (!s.teacherId) s.teacherId = 'tch_demo_1';
          if (!s.groupId) s.groupId = 'grp_1';
          if (!Array.isArray(s.gradeHistory)) s.gradeHistory = [];
          if (!Array.isArray(s.errors)) s.errors = [];
        });
        return parsed;
      }
    } catch (e) {}
    const initial = {
      groups: [
        {
          id: 'grp_1',
          teacherId: 'tch_demo_1',
          teacherEmail: 'teacher@uni.edu',
          name: 'Группа ИГ-204',
          course: '1 курс — Инженерная графика',
          code: 'IG-204',
          codeActive: true,
          createdAt: '2026-11-15',
          students: []
        },
        {
          id: 'grp_2',
          teacherId: 'tch_demo_1',
          teacherEmail: 'teacher@uni.edu',
          name: 'Группа АРХ-102',
          course: '1 курс — Архитектурное черчение',
          code: 'ARH-102',
          codeActive: true,
          createdAt: '2026-11-16',
          students: []
        }
      ],
      assignments: [
        {
          id: 'asg_1',
          teacherId: 'tch_demo_1',
          topic: 'Ортогональные проекции',
          lesson: 'Метод Монжа (V, H, W)',
          title: 'Построить 3 проекции ступенчатой опоры',
          difficulty: 'Intermediate',
          groupId: 'grp_1',
          groupName: 'Группа ИГ-204',
          deadline: '2026-11-30',
          instructions: 'Изучите деталь в Лаборатории проекций и определите невидимые контуры паза на профильной проекции W.'
        },
        {
          id: 'asg_2',
          teacherId: 'tch_demo_1',
          topic: 'Изометрия',
          lesson: 'Построение изометрического овала',
          title: 'Собрать цилиндрическую втулку в конструкторе',
          difficulty: 'Beginner',
          groupId: 'grp_2',
          groupName: 'Группа АРХ-102',
          deadline: '2026-12-03',
          instructions: 'Создайте основание 60×40×20 и установите сверху цилиндр Ø30.'
        }
      ],
      submissions: [
        {
          id: 'sub_demo_1',
          studentId: 'usr_demo_1',
          studentEmail: 'student@grafika.lab',
          studentName: 'Данил Панин',
          groupId: 'grp_1',
          groupName: 'Группа ИГ-204',
          teacherId: 'tch_demo_1',
          lessonId: 'les-01',
          topic: 'Основы инженерной графики',
          taskTitle: 'Отличия чертежа и пространственное мышление',
          submittedAt: '2026-11-20',
          status: 'graded',
          autoScore: 92,
          grade: 92,
          comment: 'Отличное понимание базовых геометрических понятий.',
          workSummary: 'Выполнено 3/3 заданий вводной практики с точностью 92%.',
          errors: ['Небольшая неточность при определении типа линии.'],
          gradeHistory: [
            { prevGrade: null, newGrade: 92, date: '2026-11-20 14:10', changedBy: 'Алексей Соколов', reason: 'Первичная проверка', comment: 'Отличное понимание базовых геометрических понятий.' }
          ]
        }
      ]
    };
    saveTeacherData(initial);
    return initial;
  }

  function saveTeacherData(data) {
    try {
      localStorage.setItem(STORAGE_TEACHER_DATA, JSON.stringify(data));
    } catch (e) {}
  }

  function getCurrentUser() {
    try {
      const sessRaw = localStorage.getItem(STORAGE_SESSION) || sessionStorage.getItem(STORAGE_SESSION);
      if (!sessRaw) return (serverVerifiedSession && verifiedUserCache) ? verifiedUserCache : null;
      const sess = JSON.parse(sessRaw);
      const accounts = loadAccounts();
      const user = accounts.find(a => a.id === sess.userId && a.email === sess.email);
      if (!user) return (serverVerifiedSession && verifiedUserCache) ? verifiedUserCache : null;

      // Verify immutable role seal & session role consistency (DEMO client-side tamper detection)
      const expectedSeal = computeRoleSeal(user.email, user.role);
      if (user.roleSeal !== expectedSeal || sess.role !== user.role) {
        // Tampering detected in storage -> force logout
        localStorage.removeItem(STORAGE_SESSION);
        sessionStorage.removeItem(STORAGE_SESSION);
        if (window.GrafikaShowToast) {
          window.GrafikaShowToast('Обнаружено изменение роли в localStorage. Сессия сброшена по правилам безопасности.');
        }
        return null;
      }
      return user;
    } catch (e) {
      return null;
    }
  }

  function saveCurrentUser(updatedUser) {
    if (!updatedUser || !updatedUser.id) return;
    updatedUser.lastActivity = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const accounts = loadAccounts();
    const idx = accounts.findIndex(a => a.id === updatedUser.id);
    if (idx !== -1) {
      // Never allow role or locked binding mutation on existing user
      updatedUser.role = accounts[idx].role;
      updatedUser.roleSeal = accounts[idx].roleSeal;
      if (accounts[idx].bindingLocked) {
        updatedUser.groupId = accounts[idx].groupId;
        updatedUser.group_id = accounts[idx].group_id;
        updatedUser.teacherId = accounts[idx].teacherId;
        updatedUser.teacher_id = accounts[idx].teacher_id;
        updatedUser.teacher_group_id = accounts[idx].teacher_group_id;
        updatedUser.institution_id = accounts[idx].institution_id;
        updatedUser.bindingLocked = true;
      }
      accounts[idx] = updatedUser;
    } else {
      accounts.push(updatedUser);
    }
    saveAccounts(accounts);

    // Immediately sync progress to Supabase PostgreSQL so teacher & student see it live
    if (window.GrafikaApi && window.GrafikaApi.getToken()) {
      window.GrafikaApi.syncStudentProgress(updatedUser).then(() => {
        try {
          if (typeof BroadcastChannel !== 'undefined') {
            const bc = new BroadcastChannel('grafix_progress_sync');
            bc.postMessage({ type: 'progress_updated', userId: updatedUser.id, ts: Date.now() });
            bc.close();
          }
        } catch (e) {}
      }).catch(() => {});
    }

    // Immediately refresh Student Account progress UI without waiting for view switch
    if (window.GrafikaEdu && window.GrafikaEdu.renderStudentAccountPage) {
      try { window.GrafikaEdu.renderStudentAccountPage(); } catch (e) {}
    }
  }

  function setSession(user, remember) {
    const payload = JSON.stringify({
      userId: user.id,
      email: user.email,
      role: user.role
    });
    if (remember === false) {
      localStorage.removeItem(STORAGE_SESSION);
      sessionStorage.setItem(STORAGE_SESSION, payload);
    } else {
      sessionStorage.removeItem(STORAGE_SESSION);
      localStorage.setItem(STORAGE_SESSION, payload);
    }
  }

  let serverVerifiedSession = false;
  let verifiedUserCache = null;

  function isServerVerified() {
    return Boolean(
      serverVerifiedSession &&
      (verifiedUserCache || getCurrentUser())
    );
  }

  async function logout() {
    serverVerifiedSession = false;
    verifiedUserCache = null;
    if (window.GrafikaApi) {
      try {
        await window.GrafikaApi.logout();
      } catch (e) {}
      window.GrafikaApi.setToken('');
    }
    localStorage.removeItem(STORAGE_SESSION);
    sessionStorage.removeItem(STORAGE_SESSION);
  }

  function nowStamp() {
    return new Date().toISOString().slice(0, 16).replace('T', ' ');
  }

  function emailExists(email) {
    const norm = (email || '').trim().toLowerCase();
    return loadAccounts().some(a => a.email === norm);
  }

  function resetPasswordDemo(email, newPass, newPass2) {
    const t = window.GrafikaI18n.t;
    const norm = (email || '').trim().toLowerCase();
    if (!norm || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm)) {
      return { ok: false, error: t('err_email') };
    }
    if (!newPass || newPass.length < 6) {
      return { ok: false, error: t('err_pass_len') };
    }
    if (newPass !== newPass2) {
      return { ok: false, error: t('err_pass_match') };
    }
    const accounts = loadAccounts();
    const acc = accounts.find(a => a.email === norm);
    if (!acc) {
      return { ok: false, error: 'Аккаунт с таким email не найден.' };
    }
    acc.passwordHash = hashPassDemo(newPass, norm);
    saveAccounts(accounts);
    return { ok: true, email: norm };
  }

  function registerStudent(payload) {
    const t = window.GrafikaI18n.t;
    const email = (payload.email || '').trim().toLowerCase();
    if (!payload.firstName || !payload.lastName || !email || !payload.institution || !payload.group || !payload.password) {
      return { ok: false, error: t('err_required') };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: t('err_email') };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: t('err_pass_len') };
    }
    if (payload.password !== payload.password2) {
      return { ok: false, error: t('err_pass_match') };
    }
    const accounts = loadAccounts();
    if (accounts.some(a => a.email === email)) {
      return { ok: false, error: t('err_email_exists'), emailExists: true };
    }

    const user = createDefaultStudentProfile(
      payload.firstName.trim(),
      payload.lastName.trim(),
      email,
      payload.institution.trim(),
      payload.group.trim(),
      (payload.joinCode || '').trim(),
      payload.language || 'ru',
      false
    );
    user.passwordHash = hashPassDemo(payload.password, email);

    // Bind strictly by invite code to a specific teacher's group (never by loose name match)
    if (user.joinCode) {
      const tData = loadTeacherData();
      const grp = tData.groups.find(g => g.codeActive && g.code.toUpperCase() === user.joinCode.toUpperCase());
      if (grp) {
        user.groupId = grp.id;
        user.teacherId = grp.teacherId;
        user.group = grp.name;
      }
    }

    accounts.push(user);
    saveAccounts(accounts);
    setSession(user);
    return { ok: true, user };
  }

  function joinGroupByCode(code) {
    const user = getCurrentUser();
    if (!user || user.role !== 'student') return { ok: false, error: 'Только для студентов.' };
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return { ok: false, error: 'Введите код приглашения группы.' };
    const tData = loadTeacherData();
    const grp = tData.groups.find(g => g.codeActive && g.code.toUpperCase() === clean);
    if (!grp) return { ok: false, error: 'Активная группа с таким кодом не найдена.' };

    user.groupId = grp.id;
    user.teacherId = grp.teacherId;
    user.group = grp.name;
    user.joinCode = grp.code;
    user.lastActivity = nowStamp();
    saveCurrentUser(user);
    return { ok: true, group: grp };
  }

  function registerTeacher(payload) {
    const t = window.GrafikaI18n.t;
    const email = (payload.email || '').trim().toLowerCase();
    if (!payload.firstName || !payload.lastName || !email || !payload.institution || !payload.position || !payload.subject || !payload.password) {
      return { ok: false, error: t('err_required') };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: t('err_email') };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: t('err_pass_len') };
    }
    if (payload.password !== payload.password2) {
      return { ok: false, error: t('err_pass_match') };
    }
    const accounts = loadAccounts();
    if (accounts.some(a => a.email === email)) {
      return { ok: false, error: t('err_email_exists'), emailExists: true };
    }

    const user = createDefaultTeacherProfile(
      payload.firstName.trim(),
      payload.lastName.trim(),
      email,
      payload.institution.trim(),
      payload.position.trim(),
      payload.subject.trim(),
      payload.verifyMethod || 'app',
      payload.verifyCode || '',
      payload.language || 'ru',
      payload.verifyInfo || ''
    );
    user.passwordHash = hashPassDemo(payload.password, email);
    accounts.push(user);
    saveAccounts(accounts);
    setSession(user);

    return { ok: true, user };
  }

  function login(email, password, remember) {
    const t = window.GrafikaI18n.t;
    const normEmail = (email || '').trim().toLowerCase();
    if (!normEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normEmail)) {
      return { ok: false, error: t('err_email') };
    }
    const accounts = loadAccounts();
    const byEmail = accounts.find(a => a.email === normEmail);
    if (!byEmail) {
      return { ok: false, error: 'Аккаунт с таким email не найден. Проверьте адрес или создайте новый аккаунт.' };
    }
    const salted = hashPassDemo(password || '', normEmail);
    const legacy = legacyHashPassDemo(password || '');
    if (byEmail.passwordHash !== salted && byEmail.passwordHash !== legacy) {
      return { ok: false, error: 'Неверный пароль. Попробуйте снова или нажмите «Забыли пароль?».' };
    }
    // Upgrade legacy hash seamlessly on sign-in
    byEmail.passwordHash = salted;
    byEmail.lastActivity = nowStamp();
    saveAccounts(accounts);
    setSession(byEmail, remember !== false);
    return { ok: true, user: byEmail };
  }

  function demoQuickLogin(role) {
    const accounts = loadAccounts();
    const targetEmail = role === 'teacher' ? 'teacher@uni.edu' : 'student@grafika.lab';
    const user = accounts.find(a => a.email === targetEmail);
    if (user) {
      user.lastActivity = nowStamp();
      saveAccounts(accounts);
      setSession(user);
      return user;
    }
    return null;
  }

  function updateCurrentUserLang(lang) {
    const user = getCurrentUser();
    if (user) {
      user.language = lang;
      saveCurrentUser(user);
    }
  }

  // Strict teacher isolation: returns ONLY groups & registered students belonging to this teacher
  function getTeacherGroups(teacher) {
    if (!teacher || teacher.role !== 'teacher') return [];
    const tData = loadTeacherData();
    return (tData.groups || []).filter(g => g.teacherId === teacher.id);
  }

  function getTeacherStudents(teacher) {
    if (!teacher || teacher.role !== 'teacher') return [];
    const myGroupIds = new Set(getTeacherGroups(teacher).map(g => g.id));
    const accounts = loadAccounts();
    return accounts.filter(a => a.role === 'student' && (myGroupIds.has(a.groupId) || a.teacherId === teacher.id));
  }

  function getTeacherSubmissions(teacher) {
    if (!teacher || teacher.role !== 'teacher') return [];
    const myGroupIds = new Set(getTeacherGroups(teacher).map(g => g.id));
    const myStudentIds = new Set(getTeacherStudents(teacher).map(s => s.id));
    const tData = loadTeacherData();
    return (tData.submissions || []).filter(s => s.teacherId === teacher.id || myGroupIds.has(s.groupId) || myStudentIds.has(s.studentId));
  }

  function getDisplayName(u) {
    if (!u) return '';
    if (u.fullName && String(u.fullName).trim()) return String(u.fullName).trim();
    return `${u.firstName || ''} ${u.lastName || ''}`.trim();
  }

  // Called when a student completes/submits a lesson quiz or practical assignment
  function submitStudentWork(payload) {
    const user = getCurrentUser();
    if (!user || user.role !== 'student') return null;
    const tData = loadTeacherData();
    if (!Array.isArray(tData.submissions)) tData.submissions = [];

    const grp = tData.groups.find(g => g.id === user.groupId);
    const subId = payload.id || ('sub_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5));
    const sub = {
      id: subId,
      studentId: user.id,
      studentEmail: user.email,
      studentName: getDisplayName(user),
      groupId: user.groupId || null,
      groupName: grp ? grp.name : (user.group || 'Без группы'),
      teacherId: user.teacherId || (grp ? grp.teacherId : null),
      lessonId: payload.lessonId || '',
      topic: payload.topic || 'Инженерная графика',
      taskTitle: payload.taskTitle || 'Практическое задание',
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'pending_review',
      autoScore: typeof payload.autoScore === 'number' ? payload.autoScore : null,
      grade: null,
      comment: '',
      workSummary: payload.workSummary || 'Работа отправлена на проверку преподавателю.',
      errors: Array.isArray(payload.errors) ? payload.errors : [],
      pointsAwarded: payload.pointsAwarded || 0,
      gradeHistory: []
    };

    tData.submissions.unshift(sub);
    saveTeacherData(tData);
    user.lastActivity = nowStamp();
    saveCurrentUser(user);
    if (window.GrafikaApi && window.GrafikaApi.getToken() && window.GrafikaApi.submitStudentWork) {
      window.GrafikaApi.submitStudentWork(payload).then(() => {
        try {
          if (typeof BroadcastChannel !== 'undefined') {
            const bc = new BroadcastChannel('grafix_progress_sync');
            bc.postMessage({ type: 'submission_created', userId: user.id, ts: Date.now() });
            bc.close();
          }
        } catch (e) {}
      }).catch(() => {});
    }
    return sub;
  }

  // Helper: calculate fair points from a 0..100 grade
  function pointsForGrade(grade) {
    if (grade >= 95) return 35;
    if (grade >= 85) return 28;
    if (grade >= 75) return 22;
    if (grade >= 60) return 15;
    return 0;
  }

  // Manual Teacher Grading (0..100) with strict ownership, no double points, synced to student
  function gradeSubmission(subId, rawGrade, comment, statusOverride) {
    const teacher = getCurrentUser();
    if (!teacher || teacher.role !== 'teacher' || teacher.verificationStatus !== 'Verified') {
      return { ok: false, error: 'Недостаточно прав. Требуется подтверждённый статус преподавателя.' };
    }
    const grade = Math.max(0, Math.min(100, Math.round(Number(rawGrade))));
    if (isNaN(grade)) return { ok: false, error: 'Укажите корректную оценку от 0 до 100.' };

    const tData = loadTeacherData();
    const myGroupIds = new Set(getTeacherGroups(teacher).map(g => g.id));
    const sub = (tData.submissions || []).find(s => s.id === subId);
    if (!sub || (sub.teacherId !== teacher.id && !myGroupIds.has(sub.groupId))) {
      return { ok: false, error: 'Доступ запрещён: работа не относится к вашим учебным группам.' };
    }

    const teacherName = getDisplayName(teacher);
    const prevGrade = sub.grade;
    const finalStatus = statusOverride === 'needs_revision' ? 'needs_revision' : 'graded';
    sub.grade = grade;
    sub.comment = (comment || '').trim() || 'Проверено преподавателем.';
    sub.status = finalStatus;
    if (!Array.isArray(sub.gradeHistory)) sub.gradeHistory = [];
    sub.gradeHistory.unshift({
      prevGrade,
      newGrade: grade,
      date: nowStamp(),
      changedBy: teacherName,
      reason: prevGrade === null ? 'Первичное выставление оценки' : 'Повторная проверка',
      comment: sub.comment
    });

    // Sync into student's permanent account & award points idempotently
    const accounts = loadAccounts();
    const st = accounts.find(a => a.id === sub.studentId || a.email === sub.studentEmail);
    if (st && st.role === 'student') {
      if (!Array.isArray(st.gradesHistory)) st.gradesHistory = [];
      if (!Array.isArray(st.rewardedKeys)) st.rewardedKeys = [];
      if (!Array.isArray(st.pointsLedger)) st.pointsLedger = [];

      const rewardKey = `sub_grade:${sub.id}`;
      let ptsDelta = 0;
      const targetPts = pointsForGrade(grade);
      if (!st.rewardedKeys.includes(rewardKey)) {
        st.rewardedKeys.push(rewardKey);
        ptsDelta = Math.max(0, targetPts - (sub.pointsAwarded || 0));
        sub.pointsAwarded = (sub.pointsAwarded || 0) + ptsDelta;
        if (ptsDelta > 0) {
          st.points = (st.points || 0) + ptsDelta;
          st.level = Math.floor(st.points / 60) + 1;
          st.pointsLedger.unshift({
            id: 'pt_' + Date.now(),
            date: new Date().toISOString().slice(0, 10),
            action: `Оценка преподавателя: ${sub.taskTitle} (${grade}%)`,
            delta: ptsDelta
          });
        }
      }

      const existingIdx = st.gradesHistory.findIndex(g => g.submissionId === sub.id || (sub.lessonId && g.lessonId === sub.lessonId && g.taskTitle === sub.taskTitle));
      const gradeLabel = grade >= 90 ? 'Отлично' : grade >= 75 ? 'Хорошо' : grade >= 60 ? 'Удовлетворительно' : 'Требует исправления';
      const entry = {
        id: existingIdx !== -1 ? st.gradesHistory[existingIdx].id : ('gr_' + Date.now()),
        submissionId: sub.id,
        lessonId: sub.lessonId || '',
        lessonTitle: sub.topic || 'Практика',
        taskTitle: sub.taskTitle,
        date: sub.submittedAt,
        resultPct: grade,
        gradeLabel,
        pointsAwarded: sub.pointsAwarded || 0,
        status: finalStatus === 'needs_revision' ? 'repeat' : 'done',
        strengths: grade >= 75 ? 'Работа подтверждена преподавателем.' : 'Требуется доработка отдельных этапов.',
        errors: (sub.errors && sub.errors.length) ? sub.errors.join(' ') : 'Критических ошибок не указано.',
        recommendation: sub.comment,
        teacherComment: sub.comment,
        gradeHistory: sub.gradeHistory.slice()
      };
      if (existingIdx !== -1) st.gradesHistory[existingIdx] = Object.assign(st.gradesHistory[existingIdx], entry);
      else st.gradesHistory.unshift(entry);

      if (!st.topicStats) st.topicStats = {};
      if (sub.topic) st.topicStats[sub.topic] = grade;
      saveAccounts(accounts);
    }

    saveTeacherData(tData);
    return { ok: true, submission: sub };
  }

  // Revise/Correct Already Graded Work with Mandatory Reason & Full Audit History
  function reviseSubmissionGrade(subId, rawNewGrade, reason, comment) {
    const teacher = getCurrentUser();
    if (!teacher || teacher.role !== 'teacher' || teacher.verificationStatus !== 'Verified') {
      return { ok: false, error: 'Недостаточно прав для изменения оценки.' };
    }
    const cleanReason = (reason || '').trim();
    if (!cleanReason) {
      return { ok: false, error: 'Укажите обязательную причину изменения оценки.' };
    }
    const newGrade = Math.max(0, Math.min(100, Math.round(Number(rawNewGrade))));
    if (isNaN(newGrade)) return { ok: false, error: 'Укажите корректную новую оценку (0–100).' };

    const tData = loadTeacherData();
    const myGroupIds = new Set(getTeacherGroups(teacher).map(g => g.id));
    const sub = (tData.submissions || []).find(s => s.id === subId);
    if (!sub || (sub.teacherId !== teacher.id && !myGroupIds.has(sub.groupId))) {
      return { ok: false, error: 'Доступ запрещён: работа не относится к вашим группам.' };
    }

    const prevGrade = sub.grade;
    const teacherName = getDisplayName(teacher);
    const cleanComment = (comment || '').trim() || cleanReason;

    sub.grade = newGrade;
    sub.comment = cleanComment;
    sub.status = newGrade >= 60 ? 'graded' : 'needs_revision';
    sub.wasRevised = true;
    if (!Array.isArray(sub.gradeHistory)) sub.gradeHistory = [];
    sub.gradeHistory.unshift({
      prevGrade,
      newGrade,
      date: nowStamp(),
      changedBy: teacherName,
      reason: cleanReason,
      comment: cleanComment
    });

    // Update student record + adjust points delta cleanly (NO double bonuses)
    const accounts = loadAccounts();
    const st = accounts.find(a => a.id === sub.studentId || a.email === sub.studentEmail);
    if (st && st.role === 'student') {
      if (!Array.isArray(st.gradesHistory)) st.gradesHistory = [];
      if (!Array.isArray(st.pointsLedger)) st.pointsLedger = [];

      const oldPts = sub.pointsAwarded || 0;
      const newTargetPts = pointsForGrade(newGrade);
      const ptsDiff = newTargetPts - oldPts;
      if (ptsDiff !== 0) {
        st.points = Math.max(0, (st.points || 0) + ptsDiff);
        st.level = Math.floor(st.points / 60) + 1;
        sub.pointsAwarded = newTargetPts;
        st.pointsLedger.unshift({
          id: 'pt_rev_' + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          action: `Корректировка баллов после пересмотра оценки (${prevGrade}% → ${newGrade}%)`,
          delta: ptsDiff
        });
      }

      const idx = st.gradesHistory.findIndex(g => g.submissionId === sub.id || (sub.lessonId && g.lessonId === sub.lessonId && g.taskTitle === sub.taskTitle));
      const gradeLabel = newGrade >= 90 ? 'Отлично' : newGrade >= 75 ? 'Хорошо' : newGrade >= 60 ? 'Удовлетворительно' : 'Требует исправления';
      const updatedFields = {
        submissionId: sub.id,
        resultPct: newGrade,
        gradeLabel,
        pointsAwarded: sub.pointsAwarded || 0,
        status: newGrade >= 60 ? 'done' : 'repeat',
        teacherComment: cleanComment,
        recommendation: cleanComment,
        wasRevised: true,
        updatedNotice: 'Оценка по заданию была обновлена преподавателем',
        gradeHistory: sub.gradeHistory.slice()
      };
      if (idx !== -1) {
        st.gradesHistory[idx] = Object.assign(st.gradesHistory[idx], updatedFields);
      } else {
        st.gradesHistory.unshift(Object.assign({
          id: 'gr_' + Date.now(),
          lessonId: sub.lessonId || '',
          lessonTitle: sub.topic || 'Практика',
          taskTitle: sub.taskTitle,
          date: sub.submittedAt,
          strengths: '',
          errors: (sub.errors || []).join(' ')
        }, updatedFields));
      }
      if (!st.topicStats) st.topicStats = {};
      if (sub.topic) st.topicStats[sub.topic] = newGrade;
      saveAccounts(accounts);
    }

    saveTeacherData(tData);
    return { ok: true, submission: sub };
  }

  function addTeacherCommentToStudent(studentId, commentText) {
    const teacher = getCurrentUser();
    if (!teacher || teacher.role !== 'teacher' || teacher.verificationStatus !== 'Verified') {
      return { ok: false, error: 'Требуется подтверждённый аккаунт преподавателя.' };
    }
    const clean = (commentText || '').trim();
    if (!clean) return { ok: false, error: 'Введите текст комментария.' };

    const myStudents = getTeacherStudents(teacher);
    if (!myStudents.some(s => s.id === studentId)) {
      return { ok: false, error: 'Студент не относится к вашим учебным группам.' };
    }
    const accounts = loadAccounts();
    const st = accounts.find(a => a.id === studentId);
    if (!st) return { ok: false, error: 'Студент не найден.' };
    if (!Array.isArray(st.teacherComments)) st.teacherComments = [];
    st.teacherComments.unshift({
      id: 'tc_' + Date.now(),
      date: nowStamp(),
      author: getDisplayName(teacher),
      text: clean
    });
    saveAccounts(accounts);
    return { ok: true };
  }

  // Anti-abuse Graphica Points Awarding
  function awardPoints(uniqueKey, amount, actionLabel, allowImprovementDelta) {
    const user = getCurrentUser();
    if (!user || user.role !== 'student') return { awarded: 0 };
    if (!user.rewardedKeys) user.rewardedKeys = [];
    if (!user.pointsLedger) user.pointsLedger = [];

    if (!allowImprovementDelta && user.rewardedKeys.includes(uniqueKey)) {
      return { awarded: 0, duplicate: true };
    }

    if (!user.rewardedKeys.includes(uniqueKey)) {
      user.rewardedKeys.push(uniqueKey);
    }

    user.points = (user.points || 0) + amount;
    user.level = Math.floor(user.points / 60) + 1;
    user.lastActivity = nowStamp();
    user.pointsLedger.unshift({
      id: 'pt_' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      action: actionLabel,
      delta: amount
    });
    saveCurrentUser(user);
    return { awarded: amount, balance: user.points, level: user.level };
  }

  function spendPoints(itemId, cost, label) {
    const user = getCurrentUser();
    if (!user || user.role !== 'student') return { ok: false, error: 'Только для студентов' };
    if ((user.points || 0) < cost) return { ok: false, error: 'Недостаточно GRAFIX Points' };

    user.points -= cost;
    if (!user.ownedStoreItems) user.ownedStoreItems = [];
    if (!user.ownedStoreItems.includes(itemId)) {
      user.ownedStoreItems.push(itemId);
    }
    user.pointsLedger.unshift({
      id: 'sp_' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      action: `Магазин: ${label}`,
      delta: -cost
    });
    saveCurrentUser(user);
    return { ok: true, balance: user.points };
  }

  // ---- SERVER-BACKED RBAC ASYNC API WRAPPERS ----
  function upsertLocalAccount(serverUser) {
    if (!serverUser || !serverUser.id) return serverUser;
    const normalized = Object.assign({}, serverUser);
    if (!normalized.email) {
      normalized.email = `id_${normalized.id}@grafika.local`;
    }
    normalized.roleSeal = computeRoleSeal(normalized.email, normalized.role);
    if (normalized.group_id && !normalized.groupId) normalized.groupId = normalized.group_id;
    if (normalized.teacher_id && !normalized.teacherId) normalized.teacherId = normalized.teacher_id;
    const accounts = loadAccounts();
    const idx = accounts.findIndex(a => a.id === normalized.id || (normalized.email && a.email === normalized.email));
    if (idx !== -1) {
      accounts[idx] = Object.assign({}, accounts[idx], normalized);
    } else {
      accounts.push(normalized);
    }
    saveAccounts(accounts);
    return normalized;
  }

  function syncLocalGroupsForTeacher(groups) {
    if (!Array.isArray(groups)) return;
    const tData = loadTeacherData();
    groups.forEach(g => {
      const idx = tData.groups.findIndex(x => x.id === g.id || x.group_id === g.group_id);
      if (idx !== -1) tData.groups[idx] = g;
      else tData.groups.push(g);
    });
    saveTeacherData(tData);
  }

  async function registerTeacherAsync(payload) {
    if (!window.GrafikaApi) return { ok: false, error: 'Сервер авторизации недоступен.' };
    const res = await window.GrafikaApi.registerTeacher(payload);
    if (res.networkError) return { ok: false, error: 'Не удалось подключиться к серверу. Проверьте соединение.' };
    if (!res.ok) {
      return {
        ok: false,
        field: res.data && res.data.field,
        error: (res.data && res.data.error) || 'Ошибка регистрации преподавателя.'
      };
    }
    // Auto-login immediately after registration (persistent session)
    const token = (res.data && res.data.token) || '';
    if (token) window.GrafikaApi.setToken(token, true);
    const user = upsertLocalAccount(res.data.user);
    setSession(user, true);
    verifiedUserCache = user;
    serverVerifiedSession = Boolean(token);
    syncLocalGroupsForTeacher(res.data.groups || []);
    return { ok: true, autoLoggedIn: true, user, groups: res.data.groups || [], teacher_groups: res.data.teacher_groups || [] };
  }

  async function registerStudentAsync(payload) {
    if (!window.GrafikaApi) return { ok: false, error: 'Сервер авторизации недоступен.' };
    const res = await window.GrafikaApi.registerStudent(payload);
    if (res.networkError) return { ok: false, error: 'Не удалось подключиться к серверу. Проверьте соединение.' };
    if (!res.ok) {
      return {
        ok: false,
        field: res.data && res.data.field,
        error: (res.data && res.data.error) || 'Ошибка регистрации студента.'
      };
    }
    // Auto-login immediately after registration (persistent session)
    const token = (res.data && res.data.token) || '';
    if (token) window.GrafikaApi.setToken(token, true);
    const user = upsertLocalAccount(res.data.user);
    setSession(user, true);
    verifiedUserCache = user;
    serverVerifiedSession = Boolean(token);
    return { ok: true, autoLoggedIn: true, user };
  }

  async function loginAsync(fullName, password, remember, phone) {
    if (!window.GrafikaApi) return { ok: false, error: 'Сервер авторизации недоступен.' };
    const res = await window.GrafikaApi.login(fullName, password, phone || '', remember !== false);
    if (res.networkError) return { ok: false, error: 'Не удалось подключиться к серверу. Проверьте соединение.' };
    if (!res.ok) {
      return {
        ok: false,
        requirePhone: Boolean(res.data && res.data.requirePhone),
        error: (res.data && res.data.error) || 'Неверное ФИО или пароль.'
      };
    }
    window.GrafikaApi.setToken(res.data.token, remember !== false);
    const user = upsertLocalAccount(res.data.user);
    setSession(user, remember !== false);
    verifiedUserCache = user;
    serverVerifiedSession = true;
    return { ok: true, user };
  }

  async function resetPasswordAsync(email, resetToken, password, password2) {
    if (!window.GrafikaApi) return { ok: false, error: 'Сервер авторизации недоступен.' };
    const res = await window.GrafikaApi.resetPassword(email, resetToken, password, password2);
    if (res.networkError) return { ok: false, error: 'Не удалось подключиться к серверу. Проверьте соединение.' };
    if (!res.ok) return { ok: false, error: (res.data && res.data.error) || 'Не удалось обновить пароль.' };
    serverVerifiedSession = false;
    verifiedUserCache = null;
    window.GrafikaApi.setToken('');
    localStorage.removeItem(STORAGE_SESSION);
    sessionStorage.removeItem(STORAGE_SESSION);
    return { ok: true, fullName: res.data.fullName || '' };
  }

  async function joinGroupByCodeAsync(code) {
    if (!window.GrafikaApi || !window.GrafikaApi.getToken()) return joinGroupByCode(code);
    const res = await window.GrafikaApi.joinGroup(code);
    if (res.networkError) return joinGroupByCode(code);
    if (!res.ok) return { ok: false, error: (res.data && res.data.error) || 'Не удалось присоединиться к группе.' };
    const user = upsertLocalAccount(res.data.user);
    setSession(user, true);
    return { ok: true, user, group: res.data.group };
  }

  async function hydrateFromServer() {
    if (!window.GrafikaApi) {
      serverVerifiedSession = false;
      verifiedUserCache = null;
      localStorage.removeItem(STORAGE_SESSION);
      sessionStorage.removeItem(STORAGE_SESSION);
      return null;
    }
    // Always verify session directly with server (uses HttpOnly cookie and/or Bearer token)
    const res = await window.GrafikaApi.fetchMe();
    if (res.ok && res.data && res.data.user) {
      const user = upsertLocalAccount(res.data.user);
      const isPersistent = Boolean(localStorage.getItem('grafika_api_token_v4'));
      setSession(user, isPersistent);
      verifiedUserCache = user;
      serverVerifiedSession = true;
      return user;
    }
    // Session expired, revoked, missing, or user not found in DB -> clear client state
    serverVerifiedSession = false;
    verifiedUserCache = null;
    window.GrafikaApi.setToken('');
    localStorage.removeItem(STORAGE_SESSION);
    sessionStorage.removeItem(STORAGE_SESSION);
    return null;
  }

  // Unified persistent storage for completed, permanently locked tests (per user or guest)
  const STORAGE_COMPLETED_TESTS = 'grafika_completed_tests_v1';

  function getTestScopeKey() {
    const u = getCurrentUser();
    return (u && u.id) ? `user:${u.id}` : 'guest';
  }

  function loadAllCompletedTestsMap() {
    try {
      const raw = localStorage.getItem(STORAGE_COMPLETED_TESTS);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function getCompletedTest(testKey) {
    const u = getCurrentUser();
    if (u && u.completedTests && u.completedTests[testKey] && u.completedTests[testKey].locked) {
      return u.completedTests[testKey];
    }
    const all = loadAllCompletedTestsMap();
    const scope = getTestScopeKey();
    if (all[scope] && all[scope][testKey] && all[scope][testKey].locked) {
      return all[scope][testKey];
    }
    return null;
  }

  function saveCompletedTest(testKey, record) {
    // Immutability guard: once a test is completed & locked, it can NEVER be overwritten
    const existing = getCompletedTest(testKey);
    if (existing && existing.locked) return existing;

    const lockedRec = Object.assign({}, record, {
      locked: true,
      completedAt: record.completedAt || new Date().toISOString().slice(0, 16).replace('T', ' ')
    });

    try {
      const all = loadAllCompletedTestsMap();
      const scope = getTestScopeKey();
      if (!all[scope]) all[scope] = {};
      all[scope][testKey] = lockedRec;
      localStorage.setItem(STORAGE_COMPLETED_TESTS, JSON.stringify(all));
    } catch (e) {}

    const u = getCurrentUser();
    if (u && u.role === 'student') {
      if (!u.completedTests || typeof u.completedTests !== 'object') u.completedTests = {};
      u.completedTests[testKey] = lockedRec;
      saveCurrentUser(u);
    }
    return lockedRec;
  }

  return {
    getCurrentUser,
    isServerVerified,
    getCompletedTest,
    saveCompletedTest,
    saveCurrentUser,
    upsertLocalAccount,
    hydrateFromServer,
    emailExists,
    resetPasswordDemo,
    resetPasswordAsync,
    registerStudent,
    registerStudentAsync,
    joinGroupByCode,
    joinGroupByCodeAsync,
    registerTeacher,
    registerTeacherAsync,
    login,
    loginAsync,
    demoQuickLogin,
    logout,
    updateCurrentUserLang,
    awardPoints,
    spendPoints,
    loadTeacherData,
    saveTeacherData,
    getTeacherGroups,
    getTeacherStudents,
    getTeacherSubmissions,
    submitStudentWork,
    gradeSubmission,
    reviseSubmissionGrade,
    addTeacherCommentToStudent
  };
})();
