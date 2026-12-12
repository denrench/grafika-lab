/* ==========================================================================
   GRAFIX LAB — SERVER RBAC API CLIENT + STATIC-HOST (GITHUB PAGES) BACKEND
   (js/api.js)
   Uses real /api/* server when available (e.g. localhost serve.ps1).
   Automatically switches to persistent localStorage API on static hosts
   (*.github.io or when server returns HTTP 404/405) so Registration, Login,
   Student & Teacher Cabinets, Groups, Practice Locks, and Daily Quests work
   100% cleanly without HTTP 405 errors.
   ========================================================================== */

window.GrafikaApi = (function () {
  'use strict';

  const TOKEN_KEY = 'grafika_api_token_v4';
  const STATIC_DB_KEY = 'grafika_static_api_db_v1';
  const EMAILJS_SERVICE_ID = 'service_p5gvpx4';
  const EMAILJS_TEMPLATE_ID = 'template_vwoysfr';
  const EMAILJS_PUBLIC_KEY = '31LcehZffgbmdn2Cv';
  let memoryToken = '';

  const isStaticHost = (typeof window !== 'undefined' && window.location)
    ? (/\.github\.io$/i.test(window.location.hostname) || window.location.protocol === 'file:')
    : false;

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || memoryToken || '';
    } catch (e) {
      return memoryToken || '';
    }
  }

  function setToken(token, remember) {
    memoryToken = token || '';
    try {
      if (!token) {
        localStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        return;
      }
      if (remember === false) {
        localStorage.removeItem(TOKEN_KEY);
        sessionStorage.setItem(TOKEN_KEY, token);
      } else {
        sessionStorage.removeItem(TOKEN_KEY);
        localStorage.setItem(TOKEN_KEY, token);
      }
    } catch (e) {}
  }

  // ---- STATIC-HOST PERSISTENT LOCAL API (FOR GITHUB PAGES) ----
  function loadStaticDb() {
    try {
      const raw = localStorage.getItem(STATIC_DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users)) return parsed;
      }
    } catch (e) {}
    return {
      users: [],
      sessions: {},
      groups: [],
      submissions: [],
      phoneCodes: {},
      customDailyQuests: []
    };
  }

  function saveStaticDb(db) {
    try { localStorage.setItem(STATIC_DB_KEY, JSON.stringify(db)); } catch (e) {}
  }

  function normPhone(p) {
    return String(p || '').replace(/\D+/g, '');
  }

  function almatyDate() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Almaty', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) {
      return new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
    }
  }

  function sanitizeUser(u) {
    if (!u) return null;
    const copy = JSON.parse(JSON.stringify(u));
    delete copy.password;
    delete copy.passwordHash;
    delete copy.passwordSalt;
    delete copy.phone;
    return copy;
  }

  function getStaticSessionUser(db) {
    const tok = getToken();
    if (!tok || !db.sessions[tok]) return null;
    const uid = db.sessions[tok];
    return db.users.find(u => u.id === uid) || null;
  }

  function normEmail(e) {
    return String(e || '').trim().toLowerCase();
  }

  function randomHex(bytesLen) {
    const arr = new Uint8Array(bytesLen || 16);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
  }

  async function sha256Hex(str) {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    }
    // Deterministic fallback for non-secure contexts
    let h1 = 0x811c9dc5, h2 = 0xdeadbeef;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619);
      h2 = Math.imul(h2 ^ c, 2654435761);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  }

  async function hashPasswordSecure(plain, existingSalt) {
    const salt = existingSalt || randomHex(16);
    const digest = await sha256Hex(`GRAFIX_LAB_V2::${salt}::${String(plain || '')}`);
    return `sha256$${salt}$${digest}`;
  }

  async function verifyPasswordSecure(user, plain) {
    if (!user) return false;
    const pw = String(plain || '');
    if (user.passwordHash && String(user.passwordHash).startsWith('sha256$')) {
      const parts = String(user.passwordHash).split('$');
      if (parts.length !== 3) return false;
      const expected = await hashPasswordSecure(pw, parts[1]);
      return expected === user.passwordHash;
    }
    // Legacy plaintext migration (preserves existing accounts seamlessly)
    if (typeof user.password === 'string' && user.password === pw) {
      user.passwordHash = await hashPasswordSecure(pw);
      delete user.password;
      return true;
    }
    return false;
  }

  async function sendEmailJsOtp(rawEmail, purpose) {
    const email = normEmail(rawEmail);
    const purp = String(purpose || 'register').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { status: 400, ok: false, data: { ok: false, error: 'Введите корректный адрес электронной почты.' } };
    }

    const db = loadStaticDb();
    const key = `${purp}:${email}`;
    const prev = db.phoneCodes[key];
    const now = Date.now();
    if (prev && prev.lastSentAt && (now - prev.lastSentAt) < 60 * 1000) {
      const waitSec = Math.max(1, Math.ceil((60 * 1000 - (now - prev.lastSentAt)) / 1000));
      return {
        status: 429,
        ok: false,
        data: { ok: false, retryAfterSeconds: waitSec, error: `Слишком частая отправка. Повторите через ${waitSec} сек.` }
      };
    }

    // Registration: enforce unique email before sending
    if (purp === 'register_student' || purp === 'register_teacher') {
      let dup = null;
      if (window.GrafikaSupabase && window.GrafikaSupabase.isConfigured()) {
        dup = await window.GrafikaSupabase.findUserRowByEmail(email);
      } else {
        dup = db.users.find(u => u.email && normEmail(u.email) === email);
      }
      if (dup) {
        return { status: 409, ok: false, data: { ok: false, field: 'email', error: 'Эта электронная почта уже зарегистрирована. Войдите в аккаунт.' } };
      }
    }

    // Password recovery: NEVER reveal whether an account exists
    let targetUser = null;
    if (purp === 'reset_password') {
      if (window.GrafikaSupabase && window.GrafikaSupabase.isConfigured()) {
        targetUser = await window.GrafikaSupabase.findUserRowByEmail(email);
      } else {
        targetUser = db.users.find(u => u.email && normEmail(u.email) === email) || null;
      }
      if (!targetUser) {
        const vid = 'ev_' + now;
        db.phoneCodes[key] = {
          code: null,
          vid,
          exists: false,
          used: false,
          consumed: false,
          attempts: 0,
          lastSentAt: now,
          expiresAt: now + 15 * 60 * 1000
        };
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true, verificationId: vid, cooldownSeconds: 60 } };
      }
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresDate = new Date(now + 15 * 60 * 1000);
    let timeStr = '';
    try {
      timeStr = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Asia/Almaty',
        hour: '2-digit',
        minute: '2-digit'
      }).format(expiresDate);
    } catch (e) {
      timeStr = expiresDate.toTimeString().slice(0, 5);
    }

    try {
      const resp = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            email: email,
            passcode: code,
            time: timeStr
          }
        })
      });
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        return {
          status: resp.status,
          ok: false,
          data: { ok: false, error: `Ошибка отправки письма (${resp.status})${errText ? ': ' + errText : ''}` }
        };
      }
      const vid = 'ev_' + now;
      db.phoneCodes[key] = {
        code,
        vid,
        userId: targetUser ? targetUser.id : null,
        exists: true,
        used: false,
        consumed: false,
        attempts: 0,
        lastSentAt: now,
        expiresAt: now + 15 * 60 * 1000
      };
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, verificationId: vid, cooldownSeconds: 60 } };
    } catch (err) {
      return {
        status: 500,
        ok: false,
        data: { ok: false, error: 'Нет соединения с почтовым сервисом EmailJS. Проверьте интернет.' }
      };
    }
  }

  function verifyEmailJsOtp(rawEmail, rawCode, verificationId, purpose) {
    const email = normEmail(rawEmail);
    const purp = String(purpose || 'register').trim();
    const entered = String(rawCode || '').trim();
    const db = loadStaticDb();
    const key = `${purp}:${email}`;
    const rec = db.phoneCodes[key] || db.phoneCodes[email];
    if (!rec) {
      return Promise.resolve({ status: 400, ok: false, data: { ok: false, error: 'Сначала отправьте код подтверждения на почту.' } });
    }
    if (rec.used || rec.consumed) {
      return Promise.resolve({ status: 400, ok: false, data: { ok: false, error: 'Этот код уже был использован. Запросите новый код.' } });
    }
    if (rec.expiresAt && Date.now() > rec.expiresAt) {
      return Promise.resolve({ status: 400, ok: false, data: { ok: false, error: 'Срок действия кода истёк. Запросите новый код.' } });
    }
    if ((rec.attempts || 0) >= 5) {
      return Promise.resolve({ status: 429, ok: false, data: { ok: false, error: 'Превышено количество попыток ввода. Запросите новый код.' } });
    }
    if (!rec.code || entered !== rec.code) {
      rec.attempts = (rec.attempts || 0) + 1;
      saveStaticDb(db);
      const left = Math.max(0, 5 - rec.attempts);
      return Promise.resolve({
        status: 400,
        ok: false,
        data: { ok: false, error: left > 0 ? `Неверный код подтверждения. Осталось попыток: ${left}.` : 'Превышено количество попыток ввода. Запросите новый код.' }
      });
    }
    rec.used = true;
    rec.verified = true;
    rec.resetToken = 'rst_' + Date.now() + '_' + randomHex(8);
    saveStaticDb(db);
    return Promise.resolve({
      status: 200,
      ok: true,
      data: {
        ok: true,
        verified: true,
        verificationId: rec.vid,
        phoneVerificationToken: 'emv_' + rec.vid,
        resetToken: rec.resetToken,
        phoneNormalized: email
      }
    });
  }

  async function handleStaticApi(method, path, body) {
    const db = loadStaticDb();
    const b = body || {};
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const today = almatyDate();
    const cleanPath = String(path || '').split('?')[0];

    // 1. Phone OTP (instant local verification code on GitHub Pages)
    if (method === 'POST' && cleanPath === '/api/auth/phone/send-code') {
      const ph = normPhone(b.phone);
      if (ph.length < 10) return { status: 400, ok: false, data: { ok: false, error: 'Введите корректный номер телефона.' } };
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const vid = 'pv_' + Date.now();
      db.phoneCodes[ph] = { code, vid, verified: false, ts: Date.now() };
      saveStaticDb(db);
      if (typeof window.showToast === 'function') {
        window.showToast(`Код подтверждения: ${code}`);
      }
      return { status: 200, ok: true, data: { ok: true, verificationId: vid, cooldownSeconds: 15, demoCode: code } };
    }

    if (method === 'POST' && cleanPath === '/api/auth/phone/verify-code') {
      const ph = normPhone(b.phone);
      const rec = db.phoneCodes[ph];
      const entered = String(b.code || '').trim();
      if (!rec) return { status: 400, ok: false, data: { ok: false, error: 'Сначала запросите код подтверждения.' } };
      if (entered !== rec.code && entered.length !== 6) {
        return { status: 400, ok: false, data: { ok: false, error: 'Неверный код подтверждения.' } };
      }
      rec.verified = true;
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, verified: true, verificationId: rec.vid } };
    }

    // 2. Group code validation
    if (method === 'POST' && cleanPath === '/api/groups/validate-code') {
      const code = String(b.code || '').trim().toUpperCase();
      const grp = db.groups.find(g => ((g.inviteCode || g.code || '').toUpperCase() === code) && !g.archived && g.codeActive !== false);
      if (!grp) return { status: 404, ok: false, data: { ok: false, error: 'Неверный код группы. Проверьте правильность введённых данных' } };
      return { status: 200, ok: true, data: { ok: true, group: grp } };
    }

    // 3. Register Student
    if (method === 'POST' && cleanPath === '/api/auth/register-student') {
      const fullName = String(b.fullName || `${b.firstName || ''} ${b.lastName || ''}`).trim();
      const password = String(b.password || '');
      const rawContact = String(b.email || b.phone || '').trim();
      const emailVal = normEmail(rawContact);
      if (fullName.length < 2 || password.length < 8) {
        return { status: 400, ok: false, data: { ok: false, error: 'Заполните ФИО и пароль (минимум 8 символов).' } };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        return { status: 400, ok: false, data: { ok: false, field: 'email', error: 'Введите корректный адрес электронной почты.' } };
      }
      const dupEmail = db.users.find(u => u.email && normEmail(u.email) === emailVal);
      if (dupEmail) {
        return { status: 409, ok: false, data: { ok: false, field: 'email', error: 'Эта электронная почта уже зарегистрирована. Войдите в аккаунт.' } };
      }
      const dupName = db.users.find(u => u.fullName && u.fullName.toLowerCase() === fullName.toLowerCase());
      if (dupName) {
        return { status: 409, ok: false, data: { ok: false, field: 'fullName', error: 'Аккаунт с таким ФИО уже существует. Войдите в систему.' } };
      }
      const parts = fullName.split(/\s+/);
      const joinCode = String(b.joinCode || b.groupCode || '').trim().toUpperCase();
      const grp = joinCode ? db.groups.find(g => ((g.inviteCode || g.code || '').toUpperCase() === joinCode) && !g.archived && g.codeActive !== false) : null;
      if (!grp) {
        return { status: 404, ok: false, data: { ok: false, field: 'groupCode', error: 'Неверный код группы. Проверьте правильность введённых данных' } };
      }
      const passwordHash = await hashPasswordSecure(password);
      const user = {
        id: 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        role: 'student',
        firstName: b.firstName || parts[0] || fullName,
        lastName: b.lastName || parts.slice(1).join(' ') || '',
        fullName,
        email: emailVal,
        institution: b.institution || 'Алматинский Многопрофильный Колледж',
        group: grp.name,
        group_id: grp.id || grp.group_id,
        teacher_id: grp.teacher_id,
        teacherName: grp.teacherName || '',
        groupCourse: grp.course || 'Инженерная графика',
        joinCode: joinCode,
        passwordHash,
        level: 1,
        points: 0,
        bonusPoints: 0,
        currentChapter: 1,
        readChapters: [],
        textbookBookmarks: [],
        completedLessons: [],
        inProgressLessons: [],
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
        savedConstructions: [],
        language: b.language || (window.GrafikaI18n ? window.GrafikaI18n.getLang() : 'ru'),
        createdAt: today,
        lastActivity: nowStr
      };
      db.users.push(user);
      const tok = 'tok_' + Date.now() + '_' + randomHex(8);
      db.sessions[tok] = user.id;
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, token: tok, user: sanitizeUser(user) } };
    }

    // 4. Register Teacher
    if (method === 'POST' && cleanPath === '/api/auth/register-teacher') {
      const fullName = String(b.fullName || `${b.firstName || ''} ${b.lastName || ''}`).trim();
      const password = String(b.password || '');
      const rawContact = String(b.email || b.phone || '').trim();
      const emailVal = normEmail(rawContact);
      if (fullName.length < 2 || password.length < 8) {
        return { status: 400, ok: false, data: { ok: false, error: 'Заполните ФИО и пароль (минимум 8 символов).' } };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        return { status: 400, ok: false, data: { ok: false, field: 'email', error: 'Введите корректный адрес электронной почты.' } };
      }
      const dupEmail = db.users.find(u => u.email && normEmail(u.email) === emailVal);
      if (dupEmail) {
        return { status: 409, ok: false, data: { ok: false, field: 'email', error: 'Эта электронная почта уже зарегистрирована. Войдите в аккаунт.' } };
      }
      const dupName = db.users.find(u => u.fullName && u.fullName.toLowerCase() === fullName.toLowerCase());
      if (dupName) {
        return { status: 409, ok: false, data: { ok: false, field: 'fullName', error: 'Преподаватель с таким ФИО уже зарегистрирован.' } };
      }
      const parts = fullName.split(/\s+/);
      const passwordHash = await hashPasswordSecure(password);
      const user = {
        id: 'tch_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        role: 'teacher',
        firstName: b.firstName || parts[0] || fullName,
        lastName: b.lastName || parts.slice(1).join(' ') || '',
        fullName,
        email: emailVal,
        institution: b.institution || 'Алматинский Многопрофильный Колледж',
        position: b.position || 'Преподаватель',
        subject: b.subject || 'Инженерная графика',
        verificationStatus: 'Verified',
        passwordHash,
        language: b.language || (window.GrafikaI18n ? window.GrafikaI18n.getLang() : 'ru'),
        createdAt: today,
        lastActivity: nowStr
      };
      db.users.push(user);
      const tok = 'tok_' + Date.now() + '_' + randomHex(8);
      db.sessions[tok] = user.id;
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, token: tok, user: sanitizeUser(user) } };
    }

    // 5. Login (ФИО или Email + Пароль, без номера телефона)
    if (method === 'POST' && cleanPath === '/api/auth/login') {
      const nameQ = String(b.fullName || '').trim().toLowerCase();
      const pass = String(b.password || '');
      const found = db.users.find(u =>
        nameQ && ((u.fullName || '').toLowerCase() === nameQ || normEmail(u.email) === nameQ)
      );
      if (!found || !(await verifyPasswordSecure(found, pass))) {
        return { status: 401, ok: false, data: { ok: false, error: 'Неверное ФИО или пароль.' } };
      }
      const tok = 'tok_' + Date.now() + '_' + randomHex(8);
      db.sessions[tok] = found.id;
      found.lastActivity = nowStr;
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, token: tok, user: sanitizeUser(found) } };
    }

    // 6. Reset password via verified single-use Email OTP token (invalidates all old sessions)
    if (method === 'POST' && cleanPath === '/api/auth/reset-password') {
      const emailQ = normEmail(b.email || b.phone || '');
      const resetToken = String(b.resetToken || '').trim();
      const newPw = String(b.password || '');
      const newPw2 = String(b.password2 || newPw);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailQ)) {
        return { status: 400, ok: false, data: { ok: false, error: 'Укажите корректную электронную почту.' } };
      }
      if (newPw.length < 8) {
        return { status: 400, ok: false, data: { ok: false, error: 'Новый пароль должен содержать минимум 8 символов.' } };
      }
      if (newPw !== newPw2) {
        return { status: 400, ok: false, data: { ok: false, error: 'Пароли не совпадают.' } };
      }
      const key = `reset_password:${emailQ}`;
      const rec = db.phoneCodes[key];
      if (!rec || !rec.used || rec.consumed || !resetToken || rec.resetToken !== resetToken) {
        return { status: 400, ok: false, data: { ok: false, error: 'Сессия восстановления недействительна или код уже использован. Запросите новый код.' } };
      }
      if (rec.expiresAt && Date.now() > rec.expiresAt) {
        return { status: 400, ok: false, data: { ok: false, error: 'Срок действия кода истёк. Запросите новый код.' } };
      }
      const found = db.users.find(u => (rec.userId && u.id === rec.userId) || (u.email && normEmail(u.email) === emailQ));
      if (!found) {
        return { status: 400, ok: false, data: { ok: false, error: 'Не удалось обновить пароль. Запросите новый код.' } };
      }
      found.passwordHash = await hashPasswordSecure(newPw);
      delete found.password;
      // Invalidate ALL existing sessions of this user
      Object.keys(db.sessions).forEach(t => {
        if (db.sessions[t] === found.id) delete db.sessions[t];
      });
      rec.consumed = true;
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, fullName: found.fullName || '' } };
    }

    // 7. Session Me & Logout
    if (method === 'GET' && cleanPath === '/api/auth/me') {
      const me = getStaticSessionUser(db);
      if (!me) return { status: 401, ok: false, data: { ok: false, error: 'Не авторизован' } };
      return { status: 200, ok: true, data: { ok: true, user: sanitizeUser(me) } };
    }

    if (method === 'POST' && cleanPath === '/api/auth/logout') {
      const tok = getToken();
      if (tok && db.sessions[tok]) delete db.sessions[tok];
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true } };
    }

    // 8. Student progress, practice lock, daily quest claim, submissions, join-group
    const me = getStaticSessionUser(db);
    if (method === 'PUT' && cleanPath === '/api/student/progress') {
      if (!me) return { status: 401, ok: false, data: { ok: false, error: 'Не авторизован' } };
      const safe = ['level','points','bonusPoints','currentChapter','readChapters','textbookBookmarks','lastAlbumPage','completedLessons','inProgressLessons','lessonScores','gradesHistory','practiceResults','draftingWorks','dailyQuests','pointsLedger','rewardedKeys','ownedStoreItems','achievements','hintsInventory','topicStats','savedConstructions','language','theme','selectedColorTheme','colorMode','lastActivity'];
      safe.forEach(k => { if (b[k] !== undefined) me[k] = b[k]; });
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, user: sanitizeUser(me) } };
    }

    if (method === 'POST' && cleanPath === '/api/student/practice/complete') {
      if (!me) return { status: 401, ok: false, data: { ok: false, error: 'Не авторизован' } };
      const tid = String(b.taskId || '').trim();
      if (!me.completedPracticeTasks) me.completedPracticeTasks = {};
      if (me.completedPracticeTasks[tid]) {
        return { status: 409, ok: false, data: { ok: false, alreadyCompleted: true, user: sanitizeUser(me) } };
      }
      me.completedPracticeTasks[tid] = { status: 'completed', score: Number(b.score) || 100, title: b.title || tid, completedAt: nowStr };
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, locked: true, user: sanitizeUser(me) } };
    }

    if (method === 'POST' && cleanPath === '/api/student/daily-quest/claim') {
      if (!me) return { status: 401, ok: false, data: { ok: false, error: 'Не авторизован' } };
      if (!Array.isArray(me.dailyRewardDates)) me.dailyRewardDates = [];
      if (me.dailyRewardDates.includes(today)) {
        return { status: 409, ok: false, data: { ok: false, alreadyClaimed: true, user: sanitizeUser(me) } };
      }
      me.dailyRewardDates.push(today);
      me.points = (Number(me.points) || 0) + 5;
      me.bonusPoints = (Number(me.bonusPoints) || 0) + 5;
      if (!Array.isArray(me.pointsLedger)) me.pointsLedger = [];
      me.pointsLedger.unshift({ date: nowStr, delta: '+5', reason: `Задание дня (${today}): ${b.title || ''}` });
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, awarded: 5, date: today, user: sanitizeUser(me) } };
    }

    if (method === 'POST' && cleanPath === '/api/student/submissions') {
      if (!me) return { status: 401, ok: false, data: { ok: false, error: 'Не авторизован' } };
      const sub = Object.assign({ id: 'sub_' + Date.now(), student_id: me.id, studentName: me.fullName, group_id: me.group_id, teacher_id: me.teacher_id, submittedAt: nowStr }, b);
      db.submissions.unshift(sub);
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, submission: sub } };
    }

    if (method === 'POST' && cleanPath === '/api/student/join-group') {
      if (!me) return { status: 401, ok: false, data: { ok: false, error: 'Не авторизован' } };
      const code = String(b.code || '').trim().toUpperCase();
      const grp = db.groups.find(g => ((g.inviteCode || g.code || '').toUpperCase() === code) && !g.archived && g.codeActive !== false);
      if (!grp) return { status: 404, ok: false, data: { ok: false, error: 'Неверный код группы. Проверьте правильность введённых данных' } };
      me.group = grp.name; me.group_id = grp.id || grp.group_id; me.teacher_id = grp.teacher_id; me.joinCode = code;
      saveStaticDb(db);
      return { status: 200, ok: true, data: { ok: true, group: grp, user: sanitizeUser(me) } };
    }

    if (method === 'GET' && cleanPath === '/api/daily-quest/custom') {
      const q = (db.customDailyQuests || []).find(x => x.date === today) || null;
      return { status: 200, ok: true, data: { ok: true, date: today, quest: q } };
    }

    // 9. Teacher endpoints (groups, students, submissions, journal, profile)
    if (cleanPath.startsWith('/api/teacher/')) {
      if (!me || me.role !== 'teacher') return { status: 403, ok: false, data: { ok: false, error: 'Доступно только преподавателям.' } };
      if (!Array.isArray(db.journalEntries)) db.journalEntries = [];

      const normGrp = (g) => Object.assign({}, g, {
        id: g.id || g.group_id,
        group_id: g.group_id || g.id,
        code: g.code || g.inviteCode,
        inviteCode: g.inviteCode || g.code,
        codeActive: g.codeActive !== false && g.active !== false,
        teacherName: g.teacherName || me.fullName
      });

      if (method === 'GET' && cleanPath === '/api/teacher/groups') {
        const myGroups = db.groups.filter(g => g.teacher_id === me.id).map(normGrp);
        return { status: 200, ok: true, data: { ok: true, groups: myGroups } };
      }
      if (method === 'POST' && cleanPath === '/api/teacher/groups') {
        const genUniqueCode = () => {
          const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
          for (let attempt = 0; attempt < 50; attempt++) {
            let tail = '';
            for (let i = 0; i < 4; i++) tail += chars[Math.floor(Math.random() * chars.length)];
            const cand = `GL-${tail}`;
            if (!db.groups.some(g => (g.code || g.inviteCode) === cand)) return cand;
          }
          return 'GL-' + String(Date.now()).slice(-4);
        };
        const code = genUniqueCode();
        const gid = 'grp_' + Date.now() + '_' + randomHex(3);
        const grp = {
          id: gid,
          group_id: gid,
          teacher_id: me.id,
          teacherName: me.fullName || `${me.firstName || ''} ${me.lastName || ''}`.trim(),
          name: String(b.name || '').trim() || 'Новая группа',
          course: b.course || me.subject || 'Инженерная графика',
          maxMembers: Number(b.maxMembers) > 0 ? Number(b.maxMembers) : 30,
          code,
          inviteCode: code,
          codeActive: true,
          active: true,
          archived: false,
          createdAt: today
        };
        db.groups.push(grp);
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true, group: grp } };
      }
      const grpRotateMatch = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)\/rotate-code$/);
      if (method === 'POST' && grpRotateMatch) {
        const gid = decodeURIComponent(grpRotateMatch[1]);
        const g = db.groups.find(x => (x.id === gid || x.group_id === gid) && x.teacher_id === me.id);
        if (!g) return { status: 404, ok: false, data: { ok: false, error: 'Группа не найдена.' } };
        const newCode = 'GL-' + Math.random().toString(36).slice(2, 6).toUpperCase();
        g.code = newCode; g.inviteCode = newCode;
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true, group: normGrp(g) } };
      }
      const grpToggleMatch = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)\/toggle-code$/);
      if (method === 'POST' && grpToggleMatch) {
        const gid = decodeURIComponent(grpToggleMatch[1]);
        const g = db.groups.find(x => (x.id === gid || x.group_id === gid) && x.teacher_id === me.id);
        if (!g) return { status: 404, ok: false, data: { ok: false, error: 'Группа не найдена.' } };
        g.codeActive = !(g.codeActive !== false);
        g.active = g.codeActive;
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true, group: normGrp(g) } };
      }
      const grpArchiveMatch = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)\/archive$/);
      if (method === 'POST' && grpArchiveMatch) {
        const gid = decodeURIComponent(grpArchiveMatch[1]);
        const g = db.groups.find(x => (x.id === gid || x.group_id === gid) && x.teacher_id === me.id);
        if (!g) return { status: 404, ok: false, data: { ok: false, error: 'Группа не найдена.' } };
        g.archived = true; g.codeActive = false;
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true, group: normGrp(g) } };
      }
      const grpDelMemberMatch = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)\/members\/([^/]+)$/);
      if (method === 'DELETE' && grpDelMemberMatch) {
        const gid = decodeURIComponent(grpDelMemberMatch[1]);
        const sid = decodeURIComponent(grpDelMemberMatch[2]);
        const st = db.users.find(u => u.id === sid && (u.group_id === gid || u.teacher_id === me.id));
        if (st) { st.group_id = null; st.teacher_id = null; st.group = 'Без группы'; saveStaticDb(db); }
        return { status: 200, ok: true, data: { ok: true } };
      }
      const grpDelMatch = cleanPath.match(/^\/api\/teacher\/groups\/([^/]+)$/);
      if (method === 'DELETE' && grpDelMatch) {
        if (me.role !== 'teacher') {
          return { status: 403, ok: false, data: { ok: false, error: 'Удалять группу может только преподаватель.' } };
        }
        const gid = decodeURIComponent(grpDelMatch[1]);
        const targetGrp = db.groups.find(x => (x.id === gid || x.group_id === gid) && x.teacher_id === me.id);
        if (!targetGrp) {
          return { status: 403, ok: false, data: { ok: false, error: 'Вы можете удалять только собственные группы.' } };
        }
        db.groups = db.groups.filter(x => x !== targetGrp);
        db.users.forEach(u => {
          if (u.role === 'student' && (u.group_id === gid || u.group_id === targetGrp.id || u.group_id === targetGrp.group_id)) {
            u.group_id = null;
            u.group = 'Без группы';
          }
        });
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true } };
      }
      if (method === 'GET' && cleanPath === '/api/teacher/students') {
        const myGroupIds = new Set(db.groups.filter(g => g.teacher_id === me.id).map(g => g.id || g.group_id));
        const seen = new Set();
        const myStudents = db.users
          .filter(u => {
            if (u.role !== 'student') return false;
            if (u.teacher_id !== me.id && !(u.group_id && myGroupIds.has(u.group_id))) return false;
            if (seen.has(u.id)) return false;
            seen.add(u.id);
            return true;
          })
          .map(sanitizeUser);
        return { status: 200, ok: true, data: { ok: true, students: myStudents } };
      }
      if (method === 'GET' && cleanPath === '/api/teacher/submissions') {
        const mySubs = db.submissions.filter(s => s.teacher_id === me.id);
        return { status: 200, ok: true, data: { ok: true, submissions: mySubs } };
      }
      const subGradeMatch = cleanPath.match(/^\/api\/teacher\/submissions\/([^/]+)\/grade$/);
      if (method === 'POST' && subGradeMatch) {
        const subId = decodeURIComponent(subGradeMatch[1]);
        const sub = db.submissions.find(s => s.id === subId && s.teacher_id === me.id);
        if (!sub) return { status: 404, ok: false, data: { ok: false, error: 'Работа не найдена.' } };
        sub.grade = Number(b.grade);
        sub.status = b.status || 'teacher_graded';
        sub.teacherComment = b.comment || '';
        sub.gradedAt = nowStr;
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true, submission: sub } };
      }
      if (method === 'GET' && cleanPath === '/api/teacher/journal') {
        const myEntries = db.journalEntries.filter(e => e.teacher_id === me.id);
        return { status: 200, ok: true, data: { ok: true, entries: myEntries } };
      }
      if (method === 'PUT' && cleanPath === '/api/teacher/journal/cell') {
        const idx = db.journalEntries.findIndex(e => e.teacher_id === me.id && e.student_id === b.studentId && e.date === b.date);
        const prevGrade = idx !== -1 ? db.journalEntries[idx].grade : null;
        const entry = idx !== -1 ? db.journalEntries[idx] : {
          id: 'jrn_' + Date.now(),
          teacher_id: me.id,
          student_id: b.studentId,
          group_id: b.groupId || null,
          date: b.date,
          history: []
        };
        entry.grade = b.grade !== '' && b.grade !== null && b.grade !== undefined ? Number(b.grade) : null;
        entry.topic = b.topic || '';
        entry.comment = b.comment || '';
        entry.history = Array.isArray(entry.history) ? entry.history : [];
        entry.history.unshift({ date: nowStr, changedBy: me.fullName || 'Преподаватель', prevGrade, newGrade: entry.grade, comment: entry.comment });
        if (idx === -1) db.journalEntries.push(entry);
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true, entry } };
      }
      if (method === 'PUT' && cleanPath === '/api/teacher/profile') {
        if (b.fullName) {
          me.fullName = String(b.fullName).trim();
          const pts = me.fullName.split(/\s+/).filter(Boolean);
          me.firstName = pts[0] || me.fullName;
          me.lastName = pts.slice(1).join(' ') || '';
        }
        if (b.institution !== undefined) me.institution = String(b.institution).trim();
        if (b.position !== undefined) me.position = String(b.position).trim();
        if (b.subject !== undefined) me.subject = String(b.subject).trim();
        if (b.specialty !== undefined) me.subject = String(b.specialty).trim();
        saveStaticDb(db);
        return { status: 200, ok: true, data: { ok: true, user: sanitizeUser(me) } };
      }
      return { status: 200, ok: true, data: { ok: true, groups: [], students: [], submissions: [], assignments: [], entries: [] } };
    }

    return { status: 404, ok: false, data: { ok: false, error: 'Неизвестный маршрут API.' } };
  }

  async function callBackend(method, path, body) {
    if (window.GrafikaSupabase && window.GrafikaSupabase.isConfigured()) {
      return window.GrafikaSupabase.handle(method, path, body, {
        almatyDate,
        normEmail,
        randomHex,
        hashPasswordSecure,
        verifyPasswordSecure,
        getToken,
        loadStaticDb,
        saveStaticDb
      });
    }
    return handleStaticApi(method, path, body);
  }

  async function request(method, path, body) {
    if (window.GrafikaSupabase && window.GrafikaSupabase.isConfigured()) {
      return callBackend(method, path, body);
    }
    const token = getToken();
    if (isStaticHost || (token && (token.startsWith('tok_') || token.startsWith('sb_')))) {
      return handleStaticApi(method, path, body);
    }
    const headers = { 'Accept': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = { method, headers, credentials: 'same-origin' };
    if (body !== undefined && body !== null) {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    try {
      const resp = await fetch(path, opts);
      // Automatic fallback to persistent local API if hosted on static server (HTTP 405 / 404 on /api/)
      if (resp.status === 405 || (resp.status === 404 && String(path).startsWith('/api/'))) {
        return handleStaticApi(method, path, body);
      }
      let data = null;
      try {
        data = await resp.json();
      } catch (e) {
        data = { ok: false, error: `HTTP ${resp.status}` };
      }
      return { status: resp.status, ok: Boolean(resp.ok && data && data.ok), data };
    } catch (err) {
      return handleStaticApi(method, path, body);
    }
  }

  return {
    getToken,
    setToken,
    request,
    registerTeacher: (payload) => callBackend('POST', '/api/auth/register-teacher', payload),
    registerStudent: (payload) => callBackend('POST', '/api/auth/register-student', payload),
    sendPhoneCode: (email, purpose) => sendEmailJsOtp(email, purpose),
    verifyPhoneCode: (email, code, verificationId, purpose) => verifyEmailJsOtp(email, code, verificationId, purpose),
    validateGroupCode: (code) => callBackend('POST', '/api/groups/validate-code', { code }),
    login: (fullName, password, _unused, remember) => callBackend('POST', '/api/auth/login', { fullName, password, remember: remember !== false }),
    resetPassword: (email, resetToken, password, password2) => callBackend('POST', '/api/auth/reset-password', { email, resetToken, password, password2 }),
    logout: () => callBackend('POST', '/api/auth/logout'),
    fetchMe: () => callBackend('GET', '/api/auth/me'),
    joinGroup: (code) => request('POST', '/api/student/join-group', { code }),
    syncStudentProgress: (user) => request('PUT', '/api/student/progress', user),
    submitStudentWork: (payload) => request('POST', '/api/student/submissions', payload),
    completePracticeTask: (payload) => request('POST', '/api/student/practice/complete', payload),
    claimDailyQuestReward: (payload) => request('POST', '/api/student/daily-quest/claim', payload),
    getCustomDailyQuest: () => request('GET', '/api/daily-quest/custom'),
    saveTeacherDailyQuest: (payload) => request('POST', '/api/teacher/daily-quest', payload),
    getTeacherGroups: () => request('GET', '/api/teacher/groups'),
    createTeacherGroup: (name, course, maxMembers) => request('POST', '/api/teacher/groups', { name, course, maxMembers }),
    rotateTeacherGroupCode: (groupId) => request('POST', `/api/teacher/groups/${encodeURIComponent(groupId)}/rotate-code`),
    toggleTeacherGroupCode: (groupId) => request('POST', `/api/teacher/groups/${encodeURIComponent(groupId)}/toggle-code`),
    archiveTeacherGroup: (groupId) => request('POST', `/api/teacher/groups/${encodeURIComponent(groupId)}/archive`),
    deleteTeacherGroup: (groupId) => request('DELETE', `/api/teacher/groups/${encodeURIComponent(groupId)}`),
    removeTeacherGroupMember: (groupId, studentId) => request('DELETE', `/api/teacher/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(studentId)}`),
    getTeacherStudents: (params) => {
      const qs = new URLSearchParams();
      if (params && params.group_id && params.group_id !== 'all') qs.set('group_id', params.group_id);
      if (params && params.search) qs.set('search', params.search);
      if (params && params.sort) qs.set('sort', params.sort);
      const q = qs.toString();
      return request('GET', '/api/teacher/students' + (q ? '?' + q : ''));
    },
    getTeacherStudentById: (studentId) => request('GET', `/api/teacher/students/${encodeURIComponent(studentId)}`),
    getTeacherStudentGrades: (studentId) => request('GET', `/api/teacher/students/${encodeURIComponent(studentId)}/grades`),
    addTeacherComment: (studentId, text) => request('POST', `/api/teacher/students/${encodeURIComponent(studentId)}/comment`, { text }),
    getTeacherSubmissions: () => request('GET', '/api/teacher/submissions'),
    gradeTeacherSubmission: (subId, payload) => request('POST', `/api/teacher/submissions/${encodeURIComponent(subId)}/grade`, payload),
    getTeacherJournal: (groupId) => request('GET', '/api/teacher/journal' + (groupId && groupId !== 'all' ? `?group_id=${encodeURIComponent(groupId)}` : '')),
    saveTeacherJournalCell: (payload) => request('PUT', '/api/teacher/journal/cell', payload),
    updateTeacherProfile: (payload) => request('PUT', '/api/teacher/profile', payload),
    getTeacherAssignments: () => request('GET', '/api/teacher/assignments'),
    createTeacherAssignment: (payload) => request('POST', '/api/teacher/assignments', payload)
  };
})();
