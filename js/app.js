/* ==========================================================================
   ГРАФИКА LAB — MAIN APPLICATION CONTROLLER (js/app.js)
   Orchestrates:
   1. Animated 3D CAD Startup Bootloader
   2. Hero 3D Assembly Viewport with Live Telemetry, Solid/Wireframe/X-Ray/Explode/Dims
   3. Dashboard, Interactive SVG Skill Tree, Daily Quest, Achievements
   4. Projection Lab (6 GOST 3D parts + Live Front/Top/Left/Monge Ortho Drawings + Laser Scan)
   5. Isometric 3D Builder (6 Primitives, Grid Snapping, 3D Picking, Undo/Redo, Live Ortho, Save)
   6. Interactive Step-by-Step Training Lessons (Fillet, Monge Epure, Isometric Oval)
   7. Spatial Reasoning Challenges & Competency Radar
   ========================================================================== */

(function () {
  'use strict';

  const Models = window.GrafikaModels;
  const Engine = window.GrafikaEngine3D;

  // ==========================================================================
  // APPLICATION STATE & PERSISTENCE
  // ==========================================================================
  const defaultState = {
    xp: 1450,
    level: 4,
    lessonsDone: 7,
    tasksDone: 19,
    dailyCount: 2,
    dailyCompleted: false,
    currentView: 'home',
    selectedSkillId: 'iso-1',
    userRole: null, // 'teacher' | 'student'
    userName: '',
    userGroup: '',
    userTrack: 'Инженерная графика и CAD',
    savedConstructions: [
      {
        name: 'Сборка #01: Портальная рама',
        date: 'ГОСТ-СБ-01',
        items: [
          { id: 1, type: 'cube', gx: -1, gy: 0, gz: 0, rot: 0 },
          { id: 2, type: 'cube', gx: 1, gy: 0, gz: 0, rot: 0 },
          { id: 3, type: 'cube', gx: -1, gy: 0, gz: 1, rot: 0 },
          { id: 4, type: 'cube', gx: 1, gy: 0, gz: 1, rot: 0 },
          { id: 5, type: 'block', gx: 0, gy: 0, gz: 2, rot: 0 },
          { id: 6, type: 'pyramid', gx: 0, gy: 0, gz: 3, rot: 0 }
        ]
      }
    ]
  };

  let appState = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem('grafika_lab_state_v1');
      if (raw) {
        return Object.assign({}, defaultState, JSON.parse(raw));
      }
    } catch (e) {
      // ignore storage errors
    }
    return JSON.parse(JSON.stringify(defaultState));
  }

  function saveState() {
    try {
      localStorage.setItem('grafika_lab_state_v1', JSON.stringify(appState));
    } catch (e) {
      // ignore
    }
  }

  function showToast(text) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const translated = (window.GrafikaI18n && window.GrafikaI18n.tr) ? window.GrafikaI18n.tr(String(text || '')) : String(text || '');
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = translated;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 300);
    }, 3400);
  }
  window.GrafikaShowToast = showToast;

  function addXP(amount, reason) {
    appState.xp += amount;
    appState.level = Math.floor(appState.xp / 400) + 1;
    saveState();
    updateDashboardHeaderUI();
    showToast(`+${amount} XP // ${reason}`);
  }

  function updateDashboardHeaderUI() {
    const lvlEl = document.getElementById('header-lvl');
    const xpEl = document.getElementById('header-xp');
    const statXp = document.getElementById('stat-xp');
    const statLvl = document.getElementById('stat-level');
    const statTasks = document.getElementById('stat-tasks');
    const statLessons = document.getElementById('stat-lessons');

    if (lvlEl) lvlEl.textContent = appState.level;
    if (xpEl) xpEl.textContent = appState.xp.toLocaleString('ru-RU');
    if (statXp) statXp.textContent = appState.xp.toLocaleString('ru-RU');
    if (statLvl) statLvl.textContent = `УРОВЕНЬ ${appState.level}`;
    if (statTasks) statTasks.textContent = appState.tasksDone;
    if (statLessons) statLessons.textContent = `${appState.lessonsDone} / 12`;

    // Role personalization in Topbar & Welcome Strip
    const roleBadge = document.getElementById('header-role-badge');
    const userNameEl = document.getElementById('header-user-name');
    const roleSubEl = document.getElementById('topbar-role-sub');
    const groupPill = document.getElementById('topbar-group-pill');
    const rwsBadge = document.getElementById('rws-badge');
    const rwsGreeting = document.getElementById('rws-greeting');
    const rwsCourse = document.getElementById('rws-course');
    const rankLbl = document.getElementById('stat-rank-label');

    const isTeacher = appState.userRole === 'teacher';
    document.body.classList.toggle('is-teacher-role', isTeacher);
    const nameWords = String(appState.userName || '').trim().split(/\s+/).filter(Boolean);
    const userInitials = nameWords.length >= 2
      ? `${nameWords[0][0]}${nameWords[1][0]}`.toUpperCase()
      : (String(appState.userName || 'АК').slice(0, 2)).toUpperCase();
    if (roleBadge) roleBadge.textContent = userInitials;
    if (userNameEl) userNameEl.textContent = 'Аккаунт';
    if (roleSubEl) roleSubEl.textContent = isTeacher ? 'КАБИНЕТ ПРЕПОДАВАТЕЛЯ' : 'ОБРАЗОВАТЕЛЬНАЯ СТУДИЯ';
    if (groupPill) groupPill.textContent = appState.userGroup || 'СТУДИЯ АКТИВНА';
    if (rwsBadge) rwsBadge.textContent = isTeacher ? 'РЕЖИМ ПРЕПОДАВАТЕЛЯ' : 'КАБИНЕТ СТУДЕНТА';
    if (rwsGreeting) {
      rwsGreeting.textContent = isTeacher
        ? `Здравствуйте, ${appState.userName}! Режим демонстрации и управления потоком (${appState.userGroup})`
        : `Добро пожаловать в мастерскую, ${appState.userName} (${appState.userGroup})`;
    }
    if (rwsCourse) rwsCourse.textContent = `Дисциплина: ${appState.userTrack}`;
    if (rankLbl) rankLbl.textContent = isTeacher ? 'Преподаватель кафедры' : 'Инженер-конструктор';

    // Daily quest step 3
    const step3 = document.getElementById('daily-step-3');
    const statusTxt = document.getElementById('daily-status-text');
    if (step3 && statusTxt) {
      if (appState.dailyCount >= 3) {
        step3.classList.add('done');
        statusTxt.textContent = '3 / 3 ВЫПОЛНЕНО (+150 XP)';
      } else {
        step3.classList.remove('done');
        statusTxt.textContent = `${appState.dailyCount} / 3 ВЫПОЛНЕНО`;
      }
    }
  }

  // ==========================================================================
  // 0. WELCOME, REGISTRATION, LOGIN & IMMUTABLE ROLE GATEWAY
  // ==========================================================================
  function initAuthGateway() {
    const gateway = document.getElementById('auth-gateway');
    if (!gateway || !window.GrafikaAuth) return;

    function showAuthPanel(panelId) {
      document.querySelectorAll('.auth-step-panel').forEach(p => {
        p.classList.toggle('active', p.id === panelId);
      });
      document.querySelectorAll('.auth-error-box, .auth-success-box').forEach(b => { b.style.display = 'none'; });
      const topLoginBtn = document.getElementById('btn-topbar-login');
      const topRegBtn = document.getElementById('btn-topbar-register');
      if (topLoginBtn) topLoginBtn.classList.toggle('active', panelId === 'auth-panel-login' || panelId === 'auth-panel-forgot');
      if (topRegBtn) topRegBtn.classList.toggle('active', panelId === 'auth-panel-roles' || panelId === 'auth-panel-student' || panelId === 'auth-panel-teacher');
      // Always start auth forms with clean validation states
      if (panelId === 'auth-panel-student' || panelId === 'auth-panel-teacher' || panelId === 'auth-panel-forgot') {
        const panel = document.getElementById(panelId);
        const form = panel ? panel.querySelector('form') : null;
        if (form) {
          form.reset();
          form.querySelectorAll('.input-invalid, .input-valid').forEach(i => i.classList.remove('input-invalid', 'input-valid'));
          form.querySelectorAll('.field-hint-err').forEach(h => { h.textContent = ''; });
          form.querySelectorAll('.pass-strength-fill').forEach(f => { f.style.width = '0%'; f.className = 'pass-strength-fill'; });
          form.querySelectorAll('.pass-strength-lbl').forEach(l => { l.textContent = 'Минимум 8 символов'; });
        }
      }
      if (panelId === 'auth-panel-login') {
        const loginFormEl = document.getElementById('form-login');
        if (loginFormEl) {
          loginFormEl.reset();
          loginFormEl.querySelectorAll('.input-invalid, .input-valid').forEach(i => i.classList.remove('input-invalid', 'input-valid'));
          loginFormEl.querySelectorAll('.field-hint-err').forEach(h => { h.textContent = ''; });
        }
        const lgNameInp = document.getElementById('lg-fullname');
        const lgPassInp = document.getElementById('lg-pass');
        const phoneWrap = document.getElementById('lg-phone-wrap');
        const phoneInp = document.getElementById('lg-phone');
        if (lgNameInp) lgNameInp.value = '';
        if (lgPassInp) lgPassInp.value = '';
        if (phoneWrap) phoneWrap.style.display = 'none';
        if (phoneInp) phoneInp.value = '';
      }
    }

    const STUDENT_PROTECTED_VIEWS = new Set([
      'home', 'lessons', 'account', 'textbook', 'practice', 'album',
      'projection', 'builder', 'drafting', 'axonometry', 'training', 'challenges', 'figures',
      'guided', 'progress'
    ]);
    const GUEST_PUBLIC_VIEWS = new Set([
      'home', 'textbook', 'lessons', 'album', 'projection', 'drafting',
      'axonometry', 'figures', 'builder', 'training', 'guided', 'practice', 'challenges'
    ]);
    const TEACHER_SUB_TABS = new Set(['home', 'students', 'reviews', 'journal', 'analytics', 'groups']);
    let pendingAuthRedirect = null;
    let isGuestMode = false;
    try { sessionStorage.removeItem('grafika_guest_mode'); } catch (e) {}

    window.GrafikaIsGuest = () => false;
    window.GrafikaIsGuestPublicView = () => false;

    const guestModal = document.getElementById('guest-auth-modal');
    function openGuestAuthModal() {
      if (guestModal) guestModal.style.display = 'flex';
    }
    function closeGuestAuthModal() {
      if (guestModal) guestModal.style.display = 'none';
    }
    window.GrafikaOpenGuestAuthModal = openGuestAuthModal;

    function applyGuestUI(active) {
      document.body.classList.toggle('is-guest-mode', Boolean(active));
      if (active) document.body.classList.remove('is-teacher-role');
      const mainNav = document.getElementById('main-nav-menu');
      const teacherNav = document.getElementById('teacher-nav-menu');
      const roleBadge = document.getElementById('header-role-badge');
      const userNameEl = document.getElementById('header-user-name');
      const roleSubEl = document.getElementById('topbar-role-sub');
      const groupPill = document.getElementById('topbar-group-pill');
      const logoutBtnEl = document.getElementById('btn-logout-topbar');
      const rwsBadge = document.getElementById('rws-badge');
      const rwsGreeting = document.getElementById('rws-greeting');
      const rwsCourse = document.getElementById('rws-course');
      const cabJoinFormEl = document.getElementById('cab-join-group-form');

      if (active) {
        if (mainNav) mainNav.style.display = 'flex';
        if (teacherNav) teacherNav.style.display = 'none';
        if (roleBadge) roleBadge.textContent = 'ГОСТЬ';
        if (userNameEl) userNameEl.textContent = 'Гость';
        if (roleSubEl) roleSubEl.textContent = 'ГОСТЕВОЙ РЕЖИМ';
        if (groupPill) groupPill.textContent = 'ОТКРЫТЫЙ ДОСТУП';
        if (logoutBtnEl) {
          logoutBtnEl.removeAttribute('data-i18n');
          logoutBtnEl.textContent = 'Войти';
        }
        if (rwsBadge) rwsBadge.textContent = 'ГОСТЕВОЙ РЕЖИМ';
        if (rwsGreeting) rwsGreeting.textContent = 'Добро пожаловать в GRAFIX LAB!';
        if (rwsCourse) rwsCourse.textContent = 'Ознакомительный режим • Учебник, уроки, 3D-проекции и альбом';
        if (cabJoinFormEl) cabJoinFormEl.style.display = 'none';
      } else {
        if (logoutBtnEl) {
          logoutBtnEl.setAttribute('data-i18n', 'btn_logout');
          logoutBtnEl.textContent = 'Выйти';
        }
        if (cabJoinFormEl) cabJoinFormEl.style.display = '';
      }
    }

    function enterGuestMode() {
      // Guest access disabled: registration / login required
      isGuestMode = false;
      try { sessionStorage.removeItem('grafika_guest_mode'); } catch (e) {}
      lockProtectedViews('auth-panel-roles');
    }

    function exitGuestMode(panelId) {
      isGuestMode = false;
      try { sessionStorage.removeItem('grafika_guest_mode'); } catch (e) {}
      closeGuestAuthModal();
      applyGuestUI(false);
      lockProtectedViews(panelId || 'auth-panel-login');
    }

    const guestEnterBtn = document.getElementById('btn-guest-enter-site');
    if (guestEnterBtn) {
      guestEnterBtn.addEventListener('click', () => enterGuestMode('home'));
    }
    const topbarGuestLoginBtn = document.getElementById('topbar-guest-login-btn');
    if (topbarGuestLoginBtn) {
      topbarGuestLoginBtn.addEventListener('click', () => exitGuestMode('auth-panel-login'));
    }
    const guestModalCloseBtn = document.getElementById('guest-modal-close');
    const guestModalLoginBtn = document.getElementById('guest-modal-login');
    const guestModalRegBtn = document.getElementById('guest-modal-register');
    if (guestModalCloseBtn) guestModalCloseBtn.addEventListener('click', closeGuestAuthModal);
    if (guestModalLoginBtn) guestModalLoginBtn.addEventListener('click', () => exitGuestMode('auth-panel-login'));
    if (guestModalRegBtn) guestModalRegBtn.addEventListener('click', () => exitGuestMode('auth-panel-roles'));
    if (guestModal) {
      guestModal.addEventListener('click', (e) => {
        if (e.target === guestModal) closeGuestAuthModal();
      });
    }

    function parseRequestedRoute() {
      const rawHash = (window.location.hash || '').replace(/^#/, '');
      const hashParts = rawHash.split('?');
      const hashView = (hashParts[0] || '').toLowerCase();
      const hashParams = new URLSearchParams(hashParts[1] || '');
      const params = new URLSearchParams(window.location.search);
      const qView = (params.get('view') || '').toLowerCase();
      const target = (hashView && hashView !== 'auth') ? hashView : qView;
      const directStudentId = params.get('student_id') || hashParams.get('student_id') || '';
      return { target, directStudentId };
    }

    function lockProtectedViews(panelId) {
      document.body.classList.remove('is-teacher-role');
      document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
      gateway.classList.remove('hidden');
      showAuthPanel(panelId || 'auth-panel-roles');
    }

    window.GrafikaRequireAuth = function (requestedView) {
      if (requestedView && requestedView !== 'auth') {
        pendingAuthRedirect = { target: String(requestedView).toLowerCase(), directStudentId: '' };
      }
      lockProtectedViews('auth-panel-roles');
      if (window.location.hash && window.location.hash !== '#auth') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search + '#auth');
      }
    };

    function enterPlatformWithUser(user) {
      if (!user || !window.GrafikaAuth || !window.GrafikaAuth.isServerVerified()) {
        const hasReg = localStorage.getItem('grafix_has_registered') === '1';
        lockProtectedViews(hasReg ? 'auth-panel-login' : 'auth-panel-roles');
        return;
      }
      // Permanently disable auto-intro video for registered/authenticated users
      try {
        localStorage.setItem('grafix_intro_video_seen', '1');
        localStorage.setItem('grafix_has_registered', '1');
        document.cookie = 'grafix_intro_seen=1; max-age=315360000; path=/; SameSite=Lax';
      } catch (e) {}
      isGuestMode = false;
      try { sessionStorage.removeItem('grafika_guest_mode'); } catch (e) {}
      applyGuestUI(false);
      closeGuestAuthModal();
      if (window.GrafikaI18n && user.language) {
        window.GrafikaI18n.setLang(user.language, false);
      }
      if (window.GrafikaAlbumAndTheme) {
        if (user.selectedColorTheme || user.theme) {
          window.GrafikaAlbumAndTheme.applyTheme(user.selectedColorTheme || user.theme, false);
        }
        if (user.colorMode && window.GrafikaAlbumAndTheme.applyColorMode) {
          window.GrafikaAlbumAndTheme.applyColorMode(user.colorMode, false);
        }
      }
      gateway.classList.add('hidden');
      if (window.GrafikaEdu) window.GrafikaEdu.syncAllAccountUI();

      const redir = pendingAuthRedirect;
      pendingAuthRedirect = null;

      const TEACHER_SHARED_EDU_VIEWS = new Set(['account', 'projection', 'builder', 'figures', 'textbook', 'drafting', 'album', 'axonometry', 'lessons', 'practice']);
      if (user.role === 'teacher') {
        if (redir && redir.directStudentId && window.GrafikaTeacherPortal && window.GrafikaTeacherPortal.openStudentByDirectUrl) {
          switchView('teacher');
          window.GrafikaTeacherPortal.openStudentByDirectUrl(redir.directStudentId);
          return;
        }
        if (redir && redir.target && TEACHER_SHARED_EDU_VIEWS.has(redir.target)) {
          switchView(redir.target);
          return;
        }
        const desiredTab = (redir && TEACHER_SUB_TABS.has(redir.target)) ? redir.target : 'home';
        if (window.GrafikaTeacherPortal && window.GrafikaTeacherPortal.setTab) {
          window.GrafikaTeacherPortal.setTab(desiredTab);
        }
        switchView('teacher');
      } else {
        const desiredView = (redir && STUDENT_PROTECTED_VIEWS.has(redir.target)) ? redir.target : 'home';
        switchView(desiredView);
      }
    }

    // Strict startup: NEVER trust localStorage alone — lock protected views until server confirms session
    const initialRoute = parseRequestedRoute();
    if (initialRoute.target || initialRoute.directStudentId) {
      pendingAuthRedirect = initialRoute;
    }
    const defaultAuthPanel = (function () {
      try { return localStorage.getItem('grafix_has_registered') === '1' ? 'auth-panel-login' : 'auth-panel-roles'; } catch (e) { return 'auth-panel-roles'; }
    })();
    lockProtectedViews(defaultAuthPanel);

    if (window.GrafikaAuth.hydrateFromServer) {
      window.GrafikaAuth.hydrateFromServer().then((srvUser) => {
        if (srvUser && window.GrafikaAuth.isServerVerified()) {
          enterPlatformWithUser(srvUser);
          enforceRoleUrlGuard();
        } else {
          try { sessionStorage.removeItem('grafika_guest_mode'); } catch (e) {}
          lockProtectedViews(defaultAuthPanel);
          if (initialRoute.target) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search + '#auth');
          }
        }
      }).catch(() => {
        lockProtectedViews(defaultAuthPanel);
      });
    }

    // Role Selection Cards -> Dedicated Registration Forms (with active theme selection state)
    const btnSt = document.getElementById('btn-choose-student');
    const btnTc = document.getElementById('btn-choose-teacher');
    const cardSt = document.getElementById('role-card-student');
    const cardTc = document.getElementById('role-card-teacher');
    const btnLg = document.getElementById('btn-open-login');
    const btnTopLg = document.getElementById('btn-topbar-login');
    const btnTopReg = document.getElementById('btn-topbar-register');
    const btnFg = document.getElementById('btn-open-forgot');
    const btnFgBack = document.getElementById('btn-forgot-back');
    const btnLgToReg = document.getElementById('btn-login-to-register');

    function setSelectedAuthRole(role) {
      const isStudent = role === 'student';
      const isTeacher = role === 'teacher';
      if (btnSt) {
        btnSt.classList.toggle('is-selected', isStudent);
        btnSt.classList.toggle('is-unselected', isTeacher);
        btnSt.setAttribute('aria-pressed', isStudent ? 'true' : 'false');
      }
      if (btnTc) {
        btnTc.classList.toggle('is-selected', isTeacher);
        btnTc.classList.toggle('is-unselected', isStudent);
        btnTc.setAttribute('aria-pressed', isTeacher ? 'true' : 'false');
      }
      if (cardSt) cardSt.classList.toggle('is-selected', isStudent);
      if (cardTc) cardTc.classList.toggle('is-selected', isTeacher);
    }

    if (btnSt) {
      btnSt.addEventListener('click', () => {
        setSelectedAuthRole('student');
        showAuthPanel('auth-panel-student');
      });
    }
    if (btnTc) {
      btnTc.addEventListener('click', () => {
        setSelectedAuthRole('teacher');
        showAuthPanel('auth-panel-teacher');
      });
    }
    document.querySelectorAll('[data-open-login]').forEach(btn => {
      btn.addEventListener('click', () => showAuthPanel('auth-panel-login'));
    });
    if (btnTopLg) btnTopLg.addEventListener('click', () => showAuthPanel('auth-panel-login'));
    if (btnTopReg) btnTopReg.addEventListener('click', () => showAuthPanel('auth-panel-roles'));
    if (btnFg) btnFg.addEventListener('click', () => showAuthPanel('auth-panel-forgot'));
    if (btnFgBack) btnFgBack.addEventListener('click', () => showAuthPanel('auth-panel-login'));
    if (btnLgToReg) btnLgToReg.addEventListener('click', () => showAuthPanel('auth-panel-roles'));

    // Validation helpers (Full Name, Phone, 8+ char Password)
    function validateFullNameVal(raw) {
      const clean = (raw || '').trim().replace(/\s+/g, ' ');
      if (!clean) return 'Укажите ФИО';
      const parts = clean.split(' ').filter(p => p.length >= 2);
      if (clean.length < 4 || parts.length < 2) return 'Введите минимум фамилию и имя';
      if (!/^[\p{L}\-\s']+$/u.test(clean)) return 'ФИО может содержать только буквы, пробелы и дефис';
      return '';
    }

    function validatePhoneVal(raw) {
      const clean = (raw || '').trim();
      if (!clean) return 'Укажите электронную почту';
      if (clean.includes('@')) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return 'Введите корректный адрес электронной почты (например, name@gmail.com)';
        return '';
      }
      const digits = clean.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) return 'Введите корректную электронную почту (например, name@gmail.com)';
      return '';
    }

    function validateEmailVal(raw) {
      const clean = (raw || '').trim();
      if (!clean) return 'Укажите электронную почту';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return 'Введите корректный Email (например, name@gmail.com)';
      return '';
    }

    function validatePasswordVal(pw) {
      if (!pw) return 'Введите пароль';
      if (pw.length < 8) return 'Пароль должен содержать минимум 8 символов';
      return '';
    }

    function validatePasswordMatchVal(pw, pw2) {
      if (!pw2) return 'Повторите пароль';
      if (pw !== pw2) return 'Пароли не совпадают';
      return '';
    }

    // Inline field validation helper
    function setFieldState(inputId, hintId, msg) {
      const el = document.getElementById(inputId);
      const hint = document.getElementById(hintId);
      if (!el) return;
      if (msg) {
        el.classList.add('input-invalid');
        el.classList.remove('input-valid');
        if (hint) hint.textContent = msg;
      } else {
        el.classList.remove('input-invalid');
        if (el.value.trim()) el.classList.add('input-valid');
        else el.classList.remove('input-valid');
        if (hint) hint.textContent = '';
      }
    }

    function clearFormFieldStates(form) {
      form.querySelectorAll('.input-invalid, .input-valid').forEach(i => {
        i.classList.remove('input-invalid', 'input-valid');
      });
      form.querySelectorAll('.field-hint-err').forEach(h => { h.textContent = ''; });
    }

    // 3-Step Password Recovery via Email OTP (Email -> Single-use Code -> New Password)
    const forgotForm = document.getElementById('form-forgot-pass');
    const fgState = { email: '', verificationId: '', resetToken: '', timer: null, left: 0 };

    function resetForgotFlow() {
      if (fgState.timer) { clearInterval(fgState.timer); fgState.timer = null; }
      fgState.email = '';
      fgState.verificationId = '';
      fgState.resetToken = '';
      fgState.left = 0;
      const stepEmail = document.getElementById('fg-step-email');
      const stepCode = document.getElementById('fg-step-code');
      const stepPass = document.getElementById('fg-step-password');
      const sub = document.getElementById('fg-step-subtitle');
      const emailInp = document.getElementById('fg-email');
      const sendBtn = document.getElementById('btn-fg-send-code');
      const resendBtn = document.getElementById('btn-fg-resend-code');
      if (stepEmail) stepEmail.style.display = 'block';
      if (stepCode) stepCode.style.display = 'none';
      if (stepPass) stepPass.style.display = 'none';
      if (emailInp) { emailInp.disabled = false; emailInp.value = ''; }
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'Отправить код'; }
      if (resendBtn) resendBtn.disabled = true;
      if (sub) sub.textContent = 'Шаг 1 из 3: введите электронную почту, указанную при регистрации — мы отправим одноразовый код подтверждения.';
    }

    function startFgCooldown(sec) {
      if (fgState.timer) clearInterval(fgState.timer);
      fgState.left = sec || 60;
      const resendBtn = document.getElementById('btn-fg-resend-code');
      const hint = document.getElementById('fg-resend-hint');
      if (resendBtn) resendBtn.disabled = true;
      const tick = () => {
        if (fgState.left <= 0) {
          clearInterval(fgState.timer);
          fgState.timer = null;
          if (resendBtn) resendBtn.disabled = false;
          if (hint) hint.textContent = 'Можно запросить новый код на почту';
          return;
        }
        if (hint) hint.textContent = `Повторная отправка через ${fgState.left} сек.`;
        fgState.left--;
      };
      tick();
      fgState.timer = setInterval(tick, 1000);
    }

    if (forgotForm) {
      const btnFgSend = document.getElementById('btn-fg-send-code');
      const btnFgResend = document.getElementById('btn-fg-resend-code');
      const btnFgVerify = document.getElementById('btn-fg-verify-code');
      const btnOpenForgot = document.getElementById('btn-open-forgot');
      if (btnOpenForgot) btnOpenForgot.addEventListener('click', resetForgotFlow);

      async function sendRecoveryCode() {
        const errBox = document.getElementById('err-forgot');
        const okBox = document.getElementById('ok-forgot');
        const emailInp = document.getElementById('fg-email');
        errBox.style.display = 'none';
        okBox.style.display = 'none';
        const emailVal = emailInp ? emailInp.value.trim() : '';
        const emailErr = validateEmailVal(emailVal);
        setFieldState('fg-email', 'hint-fg-email', emailErr);
        if (emailErr) return;

        if (btnFgSend) { btnFgSend.disabled = true; btnFgSend.textContent = 'Отправка...'; }
        if (btnFgResend) btnFgResend.disabled = true;
        const res = await window.GrafikaApi.sendPhoneCode(emailVal, 'reset_password');
        if (btnFgSend) { btnFgSend.disabled = false; btnFgSend.textContent = 'Отправить код'; }

        if (!res.ok) {
          const msg = (res.data && res.data.error) || 'Не удалось отправить код на почту.';
          errBox.textContent = msg;
          errBox.style.display = 'block';
          if (res.data && res.data.retryAfterSeconds) startFgCooldown(res.data.retryAfterSeconds);
          else if (btnFgResend) btnFgResend.disabled = false;
          return;
        }

        fgState.email = emailVal.toLowerCase();
        fgState.verificationId = (res.data && res.data.verificationId) || '';
        const stepCode = document.getElementById('fg-step-code');
        const codeInp = document.getElementById('fg-code');
        const sub = document.getElementById('fg-step-subtitle');
        if (stepCode) stepCode.style.display = 'block';
        if (codeInp) { codeInp.value = ''; codeInp.focus(); }
        if (sub) sub.textContent = 'Шаг 2 из 3: введите 6-значный одноразовый код из письма.';
        okBox.textContent = 'Если аккаунт с этой почтой зарегистрирован, код подтверждения отправлен. Проверьте «Входящие» и «Спам».';
        okBox.style.display = 'block';
        startFgCooldown((res.data && res.data.cooldownSeconds) || 60);
      }

      async function verifyRecoveryCode() {
        const errBox = document.getElementById('err-forgot');
        const okBox = document.getElementById('ok-forgot');
        const codeInp = document.getElementById('fg-code');
        errBox.style.display = 'none';
        okBox.style.display = 'none';
        const codeVal = codeInp ? codeInp.value.trim() : '';
        if (!/^\d{6}$/.test(codeVal)) {
          setFieldState('fg-code', 'hint-fg-code', 'Введите 6-значный код из письма');
          return;
        }
        if (btnFgVerify) btnFgVerify.disabled = true;
        const res = await window.GrafikaApi.verifyPhoneCode(fgState.email, codeVal, fgState.verificationId, 'reset_password');
        if (btnFgVerify) btnFgVerify.disabled = false;

        if (!res.ok) {
          const msg = (res.data && res.data.error) || 'Неверный или просроченный код подтверждения.';
          setFieldState('fg-code', 'hint-fg-code', msg);
          errBox.textContent = msg;
          errBox.style.display = 'block';
          return;
        }

        fgState.resetToken = (res.data && res.data.resetToken) || '';
        setFieldState('fg-code', 'hint-fg-code', '');
        const stepEmail = document.getElementById('fg-step-email');
        const stepCode = document.getElementById('fg-step-code');
        const stepPass = document.getElementById('fg-step-password');
        const sub = document.getElementById('fg-step-subtitle');
        if (stepEmail) stepEmail.style.display = 'none';
        if (stepCode) stepCode.style.display = 'none';
        if (stepPass) stepPass.style.display = 'block';
        if (sub) sub.textContent = 'Шаг 3 из 3: придумайте новый надёжный пароль (минимум 8 символов).';
        okBox.textContent = 'Код подтверждён! Задайте новый пароль.';
        okBox.style.display = 'block';
        const p1 = document.getElementById('fg-pass');
        if (p1) p1.focus();
      }

      if (btnFgSend) btnFgSend.addEventListener('click', sendRecoveryCode);
      if (btnFgResend) btnFgResend.addEventListener('click', sendRecoveryCode);
      if (btnFgVerify) btnFgVerify.addEventListener('click', verifyRecoveryCode);

      forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errBox = document.getElementById('err-forgot');
        const okBox = document.getElementById('ok-forgot');
        const btn = document.getElementById('btn-submit-forgot');
        errBox.style.display = 'none';
        okBox.style.display = 'none';

        if (!fgState.resetToken || !fgState.email) {
          errBox.textContent = 'Сначала подтвердите электронную почту одноразовым кодом.';
          errBox.style.display = 'block';
          return;
        }

        const pwVal = document.getElementById('fg-pass').value;
        const pw2Val = document.getElementById('fg-pass2').value;
        let hasErr = false;

        const pwErr = validatePasswordVal(pwVal);
        setFieldState('fg-pass', 'hint-fg-pass', pwErr);
        if (pwErr) hasErr = true;

        const pw2Err = validatePasswordMatchVal(pwVal, pw2Val);
        setFieldState('fg-pass2', 'hint-fg-pass2', pw2Err);
        if (pw2Err) hasErr = true;

        if (hasErr) {
          errBox.textContent = 'Исправьте ошибки в форме перед сохранением пароля.';
          errBox.style.display = 'block';
          return;
        }

        if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
        const res = await window.GrafikaAuth.resetPasswordAsync(fgState.email, fgState.resetToken, pwVal, pw2Val);
        if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
        if (!res.ok) {
          errBox.textContent = res.error;
          errBox.style.display = 'block';
          return;
        }
        okBox.textContent = 'Пароль успешно изменён';
        okBox.style.display = 'block';
        showToast('Пароль успешно изменён');
        const lgName = document.getElementById('lg-fullname');
        if (lgName && res.fullName) lgName.value = res.fullName;
        setTimeout(() => {
          resetForgotFlow();
          showAuthPanel('auth-panel-login');
          const loginOk = document.getElementById('ok-login');
          if (loginOk) {
            loginOk.textContent = 'Пароль успешно изменён. Войдите в аккаунт с новым паролем.';
            loginOk.style.display = 'block';
          }
        }, 900);
      });
    }

    document.querySelectorAll('[data-auth-back]').forEach(b => {
      b.addEventListener('click', () => showAuthPanel('auth-panel-roles'));
    });

    // Password Show/Hide Toggles
    document.querySelectorAll('[data-toggle-pass]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePass);
        if (!input) return;
        const isPass = input.type === 'password';
        input.type = isPass ? 'text' : 'password';
        btn.classList.toggle('is-visible', isPass);
        btn.setAttribute('aria-label', isPass ? 'Скрыть пароль' : 'Показать пароль');
      });
    });

    // Live Password Strength Evaluator (8+ char minimum) & Live Match Check
    function bindPasswordStrengthAndMatch(passId, pass2Id, fillId, lblId, hintPassId, hintPass2Id) {
      const inp = document.getElementById(passId);
      const inp2 = document.getElementById(pass2Id);
      const fill = document.getElementById(fillId);
      const lbl = document.getElementById(lblId);
      if (!inp) return;
      const syncStrengthAndMatch = () => {
        const v = inp.value || '';
        if (fill && lbl) {
          let score = 0;
          if (v.length >= 8) score++;
          if (v.length >= 11) score++;
          if (/[A-ZА-ЯЁ]/.test(v) && /[a-zа-яё]/.test(v)) score++;
          if (/[0-9]/.test(v)) score++;
          if (/[^A-Za-zА-Яа-яЁё0-9]/.test(v)) score++;
          const levels = [
            { pct: 0, text: 'Минимум 8 символов', cls: '' },
            { pct: 25, text: v.length < 8 ? `Ещё ${8 - v.length} симв. (мин. 8)` : 'Слабый пароль', cls: 'weak' },
            { pct: 50, text: 'Средний пароль', cls: 'medium' },
            { pct: 75, text: 'Хороший пароль', cls: 'good' },
            { pct: 100, text: 'Надёжный пароль', cls: 'strong' }
          ];
          const lvl = v.length === 0 ? levels[0] : (v.length < 8 ? levels[1] : levels[Math.min(4, Math.max(1, score))]);
          fill.style.width = `${lvl.pct}%`;
          fill.className = `pass-strength-fill ${lvl.cls}`;
          lbl.textContent = lvl.text;
        }
        if (v.length > 0) {
          setFieldState(passId, hintPassId, validatePasswordVal(v));
        }
        if (inp2 && inp2.value.length > 0) {
          setFieldState(pass2Id, hintPass2Id, validatePasswordMatchVal(v, inp2.value));
        }
      };
      inp.addEventListener('input', syncStrengthAndMatch);
      if (inp2) {
        inp2.addEventListener('input', () => {
          setFieldState(pass2Id, hintPass2Id, validatePasswordMatchVal(inp.value, inp2.value));
        });
      }
    }
    bindPasswordStrengthAndMatch('st-pass', 'st-pass2', 'st-pass-fill', 'st-pass-lbl', 'hint-st-pass', 'hint-st-pass2');
    bindPasswordStrengthAndMatch('tc-pass', 'tc-pass2', 'tc-pass-fill', 'tc-pass-lbl', 'hint-tc-pass', 'hint-tc-pass2');

    // Live field validation on blur for instant feedback
    function bindBlurCheck(inputId, hintId, fn) {
      const el = document.getElementById(inputId);
      if (!el) return;
      el.addEventListener('blur', () => {
        if (el.value.trim()) setFieldState(inputId, hintId, fn(el.value));
      });
    }
    bindBlurCheck('st-fullname', 'hint-st-fullname', validateFullNameVal);
    bindBlurCheck('st-phone', 'hint-st-phone', validatePhoneVal);
    bindBlurCheck('tc-fullname', 'hint-tc-fullname', validateFullNameVal);
    bindBlurCheck('tc-inst', 'hint-tc-inst', (v) => v.trim().length < 2 ? 'Укажите учебное заведение' : '');
    bindBlurCheck('tc-phone', 'hint-tc-phone', validatePhoneVal);

    // ---- GROUP INVITE CODE CHECK CONTROLLER (Student Registration) ----
    const studentGroupState = {
      verified: false,
      code: '',
      groupName: '',
      teacherName: ''
    };

    function resetStudentGroupState() {
      studentGroupState.verified = false;
      studentGroupState.code = '';
      studentGroupState.groupName = '';
      studentGroupState.teacherName = '';
      const box = document.getElementById('st-group-verify-box');
      if (box) { box.style.display = 'none'; box.className = 'auth-verify-feedback'; box.innerHTML = ''; }
    }

    const stGroupCodeInp = document.getElementById('st-group-code');
    const stCheckGroupBtn = document.getElementById('btn-check-group-code');
    if (stGroupCodeInp) {
      stGroupCodeInp.addEventListener('input', () => {
        if (studentGroupState.verified && stGroupCodeInp.value.trim().toUpperCase() !== studentGroupState.code) {
          resetStudentGroupState();
        }
      });
    }
    if (stCheckGroupBtn && stGroupCodeInp) {
      stCheckGroupBtn.addEventListener('click', async () => {
        const raw = stGroupCodeInp.value.trim().toUpperCase();
        const box = document.getElementById('st-group-verify-box');
        resetStudentGroupState();
        if (!raw) {
          setFieldState('st-group-code', 'hint-st-group-code', 'Введите код приглашения преподавателя');
          return;
        }
        setFieldState('st-group-code', 'hint-st-group-code', '');
        stCheckGroupBtn.disabled = true;
        const res = await window.GrafikaApi.validateGroupCode(raw);
        stCheckGroupBtn.disabled = false;
        if (!res.ok) {
          const errMsg = (res.data && res.data.error) || 'Группа с таким кодом не найдена. Проверьте код у преподавателя';
          setFieldState('st-group-code', 'hint-st-group-code', errMsg);
          if (box) {
            box.className = 'auth-verify-feedback is-error';
            box.textContent = errMsg;
            box.style.display = 'block';
          }
          return;
        }
        studentGroupState.verified = true;
        studentGroupState.code = res.data.code || raw;
        studentGroupState.groupName = res.data.groupName || '';
        studentGroupState.teacherName = res.data.teacherName || '';
        const capInfo = (res.data.maxMembers) ? ` • Мест занято: ${res.data.memberCount || 0} из ${res.data.maxMembers}` : '';
        setFieldState('st-group-code', 'hint-st-group-code', '');
        if (box) {
          box.className = 'auth-verify-feedback is-valid';
          box.innerHTML = `<strong>Группа найдена!</strong> Вы присоединитесь к группе: <strong>${studentGroupState.groupName}</strong><br><span class="mono-muted">Преподаватель: ${studentGroupState.teacherName}${capInfo}</span>`;
          box.style.display = 'block';
        }
      });
    }

    // ---- SMS PHONE VERIFICATION CONTROLLER (Student & Teacher) ----
    function createPhoneVerificationController(prefix, purpose) {
      const state = {
        verified: false,
        phoneNormalized: '',
        verificationId: '',
        token: '',
        cooldownTimer: null,
        cooldownLeft: 0
      };

      const phoneInp = document.getElementById(`${prefix}-phone`);
      const sendBtn = document.getElementById(`btn-${prefix}-send-sms`);
      const smsBox = document.getElementById(`${prefix}-sms-box`);
      const smsCodeInp = document.getElementById(`${prefix}-sms-code`);
      const verifyBtn = document.getElementById(`btn-${prefix}-verify-sms`);
      const resendBtn = document.getElementById(`btn-${prefix}-resend-sms`);
      const resendHint = document.getElementById(`${prefix}-sms-resend-hint`);
      const verifiedBadge = document.getElementById(`${prefix}-phone-verified-badge`);

      function stopTimer() {
        if (state.cooldownTimer) {
          clearInterval(state.cooldownTimer);
          state.cooldownTimer = null;
        }
        state.cooldownLeft = 0;
      }

      function startCooldown(seconds) {
        stopTimer();
        state.cooldownLeft = seconds;
        if (resendBtn) resendBtn.disabled = true;
        const tick = () => {
          if (state.cooldownLeft <= 0) {
            stopTimer();
            if (resendBtn) resendBtn.disabled = false;
            if (resendHint) resendHint.textContent = 'Можно запросить новый код на почту';
            return;
          }
          if (resendHint) resendHint.textContent = `Повторная отправка через ${state.cooldownLeft} сек.`;
          state.cooldownLeft--;
        };
        tick();
        state.cooldownTimer = setInterval(tick, 1000);
      }

      function reset() {
        stopTimer();
        state.verified = false;
        state.phoneNormalized = '';
        state.verificationId = '';
        state.token = '';
        if (smsBox) smsBox.style.display = 'none';
        if (smsCodeInp) smsCodeInp.value = '';
        if (verifiedBadge) verifiedBadge.style.display = 'none';
        if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'Отправить код'; }
        setFieldState(`${prefix}-sms-code`, `hint-${prefix}-sms`, '');
      }

      if (phoneInp) {
        phoneInp.addEventListener('input', () => {
          if (state.verified || state.verificationId) {
            reset();
          }
        });
      }

      async function requestSms() {
        if (!phoneInp) return;
        const emailVal = phoneInp.value.trim();
        const err = validateEmailVal(emailVal);
        setFieldState(`${prefix}-phone`, `hint-${prefix}-phone`, err);
        if (err) return;

        if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = 'Отправка...'; }
        if (resendBtn) resendBtn.disabled = true;
        const res = await window.GrafikaApi.sendPhoneCode(emailVal, purpose);
        if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'Отправить код'; }

        if (!res.ok) {
          const msg = (res.data && res.data.error) || 'Не удалось отправить код на почту.';
          setFieldState(`${prefix}-phone`, `hint-${prefix}-phone`, msg);
          if (res.data && res.data.retryAfterSeconds) {
            startCooldown(res.data.retryAfterSeconds);
          } else if (resendBtn) {
            resendBtn.disabled = false;
          }
          return;
        }

        state.verificationId = (res.data && res.data.verificationId) || '';
        if (smsBox) smsBox.style.display = 'block';
        if (smsCodeInp) { smsCodeInp.value = ''; smsCodeInp.focus(); }
        setFieldState(`${prefix}-sms-code`, `hint-${prefix}-sms`, '');
        startCooldown((res.data && res.data.cooldownSeconds) || 60);
        showToast('Код подтверждения отправлен на почту! Проверьте «Входящие» и «Спам».');
      }

      async function verifySms() {
        if (!phoneInp || !smsCodeInp) return;
        const emailVal = phoneInp.value.trim();
        const codeVal = smsCodeInp.value.trim();
        if (!/^\d{6}$/.test(codeVal)) {
          setFieldState(`${prefix}-sms-code`, `hint-${prefix}-sms`, 'Введите 6-значный код из письма');
          return;
        }
        if (verifyBtn) verifyBtn.disabled = true;
        const res = await window.GrafikaApi.verifyPhoneCode(emailVal, codeVal, state.verificationId, purpose);
        if (verifyBtn) verifyBtn.disabled = false;

        if (!res.ok) {
          const msg = (res.data && res.data.error) || 'Неверный код подтверждения.';
          setFieldState(`${prefix}-sms-code`, `hint-${prefix}-sms`, msg);
          return;
        }

        stopTimer();
        state.verified = true;
        state.token = (res.data && res.data.phoneVerificationToken) || '';
        state.phoneNormalized = (res.data && res.data.phoneNormalized) || '';
        setFieldState(`${prefix}-sms-code`, `hint-${prefix}-sms`, '');
        setFieldState(`${prefix}-phone`, `hint-${prefix}-phone`, '');
        if (smsBox) smsBox.style.display = 'none';
        if (verifiedBadge) verifiedBadge.style.display = 'inline-flex';
        if (sendBtn) { sendBtn.textContent = 'Подтверждена ✓'; sendBtn.disabled = true; }
        showToast('Электронная почта подтверждена!');
      }

      if (sendBtn) sendBtn.addEventListener('click', requestSms);
      if (resendBtn) resendBtn.addEventListener('click', requestSms);
      if (verifyBtn) verifyBtn.addEventListener('click', verifySms);

      return { state, reset };
    }

    const stPhoneCtrl = createPhoneVerificationController('st', 'register_student');
    const tcPhoneCtrl = createPhoneVerificationController('tc', 'register_teacher');

    // Reset verification widgets whenever returning to role selection
    document.querySelectorAll('[data-auth-back]').forEach(b => {
      b.addEventListener('click', () => {
        resetStudentGroupState();
        stPhoneCtrl.reset();
        tcPhoneCtrl.reset();
      });
    });

    // Student Registration Submit (MANDATORY: verified Group Invite Code + SMS-verified Phone + 8+ char Password)
    const regStudentForm = document.getElementById('form-reg-student');
    if (regStudentForm) {
      regStudentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errBox = document.getElementById('err-student');
        const okBox = document.getElementById('ok-student');
        const btn = document.getElementById('btn-submit-student');
        errBox.style.display = 'none';
        okBox.style.display = 'none';

        const payload = {
          fullName: document.getElementById('st-fullname').value,
          groupCode: document.getElementById('st-group-code').value.trim().toUpperCase(),
          phone: document.getElementById('st-phone').value,
          phoneVerificationToken: stPhoneCtrl.state.token,
          password: document.getElementById('st-pass').value,
          password2: document.getElementById('st-pass2').value
        };

        let hasErr = false;
        const nameErr = validateFullNameVal(payload.fullName);
        setFieldState('st-fullname', 'hint-st-fullname', nameErr);
        if (nameErr) hasErr = true;

        if (!payload.groupCode || !studentGroupState.verified || studentGroupState.code !== payload.groupCode) {
          setFieldState('st-group-code', 'hint-st-group-code', 'Введите действительный код преподавателя и нажмите «Проверить код»');
          hasErr = true;
        } else {
          setFieldState('st-group-code', 'hint-st-group-code', '');
        }

        const phoneErr = validateEmailVal(payload.phone);
        if (phoneErr) {
          setFieldState('st-phone', 'hint-st-phone', phoneErr);
          hasErr = true;
        } else if (!stPhoneCtrl.state.verified || !stPhoneCtrl.state.token) {
          setFieldState('st-phone', 'hint-st-phone', 'Подтвердите электронную почту кодом из письма перед завершением регистрации');
          hasErr = true;
        } else {
          setFieldState('st-phone', 'hint-st-phone', '');
        }

        const pwErr = validatePasswordVal(payload.password);
        setFieldState('st-pass', 'hint-st-pass', pwErr);
        if (pwErr) hasErr = true;

        const pw2Err = validatePasswordMatchVal(payload.password, payload.password2);
        setFieldState('st-pass2', 'hint-st-pass2', pw2Err);
        if (pw2Err) hasErr = true;

        if (hasErr) {
          errBox.textContent = 'Проверьте код группы, подтвердите электронную почту кодом из письма и заполните все поля.';
          errBox.style.display = 'block';
          return;
        }

        if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
        const res = await window.GrafikaAuth.registerStudentAsync(payload);
        if (!res.ok) {
          if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
          if (res.field === 'phone' || res.field === 'email') setFieldState('st-phone', 'hint-st-phone', res.error);
          if (res.field === 'fullName') setFieldState('st-fullname', 'hint-st-fullname', res.error);
          if (res.field === 'groupCode') setFieldState('st-group-code', 'hint-st-group-code', res.error);
          if (res.field === 'password') setFieldState('st-pass', 'hint-st-pass', res.error);
          if (res.field === 'password2') setFieldState('st-pass2', 'hint-st-pass2', res.error);
          errBox.textContent = res.error;
          errBox.style.display = 'block';
          return;
        }
        okBox.textContent = `Аккаунт создан и привязан к группе «${res.user.group}»! Открываем главную страницу студента...`;
        okBox.style.display = 'block';
        showToast('Регистрация выполнена! Добро пожаловать в GRAFIX LAB.');
        setTimeout(() => {
          if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
          resetStudentGroupState();
          stPhoneCtrl.reset();
          pendingAuthRedirect = { target: 'home', directStudentId: '' };
          enterPlatformWithUser(res.user);
        }, 450);
      });
    }

    // Teacher Registration Submit (MANDATORY: SMS-verified Phone + 8+ char Password)
    const regTeacherForm = document.getElementById('form-reg-teacher');
    if (regTeacherForm) {
      regTeacherForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errBox = document.getElementById('err-teacher');
        const okBox = document.getElementById('ok-teacher');
        const btn = document.getElementById('btn-submit-teacher');
        errBox.style.display = 'none';
        okBox.style.display = 'none';

        const payload = {
          fullName: document.getElementById('tc-fullname').value,
          institution: document.getElementById('tc-inst').value,
          phone: document.getElementById('tc-phone').value,
          phoneVerificationToken: tcPhoneCtrl.state.token,
          password: document.getElementById('tc-pass').value,
          password2: document.getElementById('tc-pass2').value
        };

        let hasErr = false;
        const nameErr = validateFullNameVal(payload.fullName);
        setFieldState('tc-fullname', 'hint-tc-fullname', nameErr);
        if (nameErr) hasErr = true;

        const instErr = payload.institution.trim().length < 2 ? 'Укажите учебное заведение' : '';
        setFieldState('tc-inst', 'hint-tc-inst', instErr);
        if (instErr) hasErr = true;

        const phoneErr = validateEmailVal(payload.phone);
        if (phoneErr) {
          setFieldState('tc-phone', 'hint-tc-phone', phoneErr);
          hasErr = true;
        } else if (!tcPhoneCtrl.state.verified || !tcPhoneCtrl.state.token) {
          setFieldState('tc-phone', 'hint-tc-phone', 'Подтвердите электронную почту кодом из письма перед завершением регистрации');
          hasErr = true;
        } else {
          setFieldState('tc-phone', 'hint-tc-phone', '');
        }

        const pwErr = validatePasswordVal(payload.password);
        setFieldState('tc-pass', 'hint-tc-pass', pwErr);
        if (pwErr) hasErr = true;

        const pw2Err = validatePasswordMatchVal(payload.password, payload.password2);
        setFieldState('tc-pass2', 'hint-tc-pass2', pw2Err);
        if (pw2Err) hasErr = true;

        if (hasErr) {
          errBox.textContent = 'Подтвердите электронную почту кодом из письма и проверьте все обязательные поля.';
          errBox.style.display = 'block';
          return;
        }

        if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
        const res = await window.GrafikaAuth.registerTeacherAsync(payload);
        if (!res.ok) {
          if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
          if (res.field === 'phone' || res.field === 'email') setFieldState('tc-phone', 'hint-tc-phone', res.error);
          if (res.field === 'fullName') setFieldState('tc-fullname', 'hint-tc-fullname', res.error);
          if (res.field === 'institution') setFieldState('tc-inst', 'hint-tc-inst', res.error);
          if (res.field === 'password') setFieldState('tc-pass', 'hint-tc-pass', res.error);
          if (res.field === 'password2') setFieldState('tc-pass2', 'hint-tc-pass2', res.error);
          errBox.textContent = res.error;
          errBox.style.display = 'block';
          return;
        }
        okBox.textContent = 'Аккаунт преподавателя создан! Открываем ваш личный кабинет...';
        okBox.style.display = 'block';
        showToast('Регистрация выполнена! Добро пожаловать в кабинет преподавателя.');
        setTimeout(() => {
          if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
          tcPhoneCtrl.reset();
          pendingAuthRedirect = { target: 'home', directStudentId: '' };
          enterPlatformWithUser(res.user);
        }, 450);
      });
    }

    // Login Form Submit (ФИО + Пароль, без номера телефона)
    const loginForm = document.getElementById('form-login');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errBox = document.getElementById('err-login');
        const okBox = document.getElementById('ok-login');
        const btn = document.getElementById('btn-submit-login');
        errBox.style.display = 'none';
        if (okBox) okBox.style.display = 'none';
        clearFormFieldStates(loginForm);

        const fullNameVal = document.getElementById('lg-fullname').value.trim();
        const passVal = document.getElementById('lg-pass').value;

        let hasErr = false;
        if (!fullNameVal) {
          setFieldState('lg-fullname', 'hint-lg-fullname', 'Введите ФИО');
          hasErr = true;
        }
        if (!passVal) {
          setFieldState('lg-pass', 'hint-lg-pass', 'Введите пароль');
          hasErr = true;
        }
        if (hasErr) {
          errBox.textContent = 'Заполните обязательные поля для входа.';
          errBox.style.display = 'block';
          return;
        }

        const rememberEl = document.getElementById('lg-remember');
        if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
        const res = await window.GrafikaAuth.loginAsync(
          fullNameVal,
          passVal,
          rememberEl ? rememberEl.checked : true,
          ''
        );
        if (!res.ok) {
          if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
          errBox.textContent = res.error;
          errBox.style.display = 'block';
          return;
        }
        const displayName = res.user.fullName || `${res.user.firstName || ''} ${res.user.lastName || ''}`.trim();
        if (okBox) {
          okBox.textContent = `Вход выполнен (${res.user.role === 'teacher' ? 'Преподаватель' : 'Студент'})! Открываем кабинет...`;
          okBox.style.display = 'block';
        }
        if (btn) {
          btn.classList.remove('is-loading');
          btn.classList.add('is-success');
        }
        showToast(`Добро пожаловать, ${displayName}!`);
        setTimeout(() => {
          if (btn) { btn.disabled = false; btn.classList.remove('is-loading', 'is-success'); }
          enterPlatformWithUser(res.user);
        }, 380);
      });
    }

    // Strict URL Hash / Query Guard & Direct Student Link Server Protection
    function enforceRoleUrlGuard() {
      const { target, directStudentId } = parseRequestedRoute();
      const verified = window.GrafikaAuth && window.GrafikaAuth.isServerVerified();
      const u = verified ? window.GrafikaAuth.getCurrentUser() : null;
      if (!u) {
        if (isGuestMode) {
          if (target && !GUEST_PUBLIC_VIEWS.has(target)) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search + '#home');
            openGuestAuthModal();
          } else if (target && GUEST_PUBLIC_VIEWS.has(target)) {
            switchView(target);
          }
          return;
        }
        if (target || directStudentId) {
          pendingAuthRedirect = { target, directStudentId };
          window.history.replaceState(null, '', window.location.pathname + window.location.search + '#auth');
        }
        lockProtectedViews('auth-panel-login');
        return;
      }
      if (target === 'teacher' && u.role !== 'teacher') {
        window.history.replaceState(null, '', '#home');
        showToast('Доступ запрещён: студент не может перейти в кабинет преподавателя через URL.');
        switchView('home');
        return;
      }
      if (u.role === 'teacher') {
        if (directStudentId && window.GrafikaTeacherPortal && window.GrafikaTeacherPortal.openStudentByDirectUrl) {
          switchView('teacher');
          window.GrafikaTeacherPortal.openStudentByDirectUrl(directStudentId);
          return;
        }
        if (target && TEACHER_SUB_TABS.has(target) && window.GrafikaTeacherPortal && window.GrafikaTeacherPortal.setTab) {
          window.GrafikaTeacherPortal.setTab(target);
          switchView('teacher');
          return;
        }
        const TEACHER_SHARED_EDU = new Set(['account', 'projection', 'builder', 'figures', 'textbook', 'drafting', 'album', 'axonometry', 'lessons', 'practice']);
        if (target && TEACHER_SHARED_EDU.has(target)) {
          switchView(target);
          return;
        }
        if (target && target !== 'teacher' && STUDENT_PROTECTED_VIEWS.has(target)) {
          window.history.replaceState(null, '', '#teacher');
          switchView('teacher');
        }
      } else if (target && STUDENT_PROTECTED_VIEWS.has(target)) {
        switchView(target);
      }
    }
    window.addEventListener('hashchange', enforceRoleUrlGuard);
    window.addEventListener('storage', () => {
      const hasToken = window.GrafikaApi && window.GrafikaApi.getToken();
      const u = window.GrafikaAuth.getCurrentUser();
      if (!hasToken || !u) {
        window.GrafikaAuth.logout();
        lockProtectedViews('auth-panel-login');
      }
    });

    // Secure Logout Handler (confirmation + server session revocation + Back/bfcache protection)
    async function performSecureLogout() {
      if (typeof window.confirm === 'function' && !window.confirm('Вы действительно хотите выйти из аккаунта?')) {
        return;
      }
      pendingAuthRedirect = null;
      try {
        localStorage.setItem('grafix_intro_video_seen', '1');
        localStorage.setItem('grafix_has_registered', '1');
      } catch (e) {}
      await window.GrafikaAuth.logout();
      lockProtectedViews('auth-panel-login');
      try {
        window.history.replaceState({ loggedOut: true }, '', window.location.pathname + '#auth');
      } catch (e) {}
      showToast('Вы вышли из аккаунта. Все данные и прогресс сохранены.');
    }

    ['btn-logout-topbar', 'btn-logout-account'].forEach(btnId => {
      const btn = document.getElementById(btnId);
      if (btn && !btn.dataset.logoutBound) {
        btn.dataset.logoutBound = '1';
        btn.addEventListener('click', () => {
          performSecureLogout();
        });
      }
    });

    // Guard against browser Back button or bfcache restoring a protected page after logout
    const enforceAuthOnHistoryReturn = () => {
      const hasToken = window.GrafikaApi && window.GrafikaApi.getToken();
      const verified = window.GrafikaAuth && window.GrafikaAuth.isServerVerified && window.GrafikaAuth.isServerVerified();
      if (!hasToken || !verified) {
        lockProtectedViews('auth-panel-login');
        try {
          window.history.replaceState({ loggedOut: true }, '', window.location.pathname + '#auth');
        } catch (e) {}
      }
    };
    window.addEventListener('popstate', enforceAuthOnHistoryReturn);
    window.addEventListener('pageshow', (e) => {
      if (e && e.persisted) enforceAuthOnHistoryReturn();
    });

    // About & Help buttons on minimalist auth page (clean dedicated info modal)
    const aboutBtn = document.getElementById('auth-about-btn');
    const helpBtn = document.getElementById('auth-help-btn');
    const infoModal = document.getElementById('auth-info-modal');
    const infoKicker = document.getElementById('auth-info-kicker');
    const infoTitle = document.getElementById('auth-info-title');
    const infoBody = document.getElementById('auth-info-body');
    const infoClose = document.getElementById('auth-info-close');
    const infoOk = document.getElementById('auth-info-ok');

    function openAuthInfoModal(kicker, title, htmlBody) {
      if (!infoModal) return;
      if (infoKicker) infoKicker.textContent = kicker;
      if (infoTitle) infoTitle.textContent = title;
      if (infoBody) infoBody.innerHTML = htmlBody;
      infoModal.style.display = 'flex';
    }
    function closeAuthInfoModal() {
      if (infoModal) infoModal.style.display = 'none';
    }

    if (aboutBtn && infoModal) {
      aboutBtn.addEventListener('click', () => {
        const t = (k, fb) => (window.GrafikaI18n && window.GrafikaI18n.t ? window.GrafikaI18n.t(k) : fb);
        openAuthInfoModal(
          t('credits_kicker', 'О ПРОЕКТЕ // GRAFIX LAB'),
          'GRAFIX LAB',
          `<p class="modal-desc">${t('credits_desc', 'Образовательный проект по изучению инженерной графики, черчения, проекций и 3D-моделирования.')}</p>` +
          `<div class="pc-modal-college">` +
            `<div class="pc-college-logo-wrap pc-logo-sm"><img src="assets/amk-logo.jpg" alt="Алматинский Многопрофильный Колледж" class="amk-logo-img" /></div>` +
            `<div class="pc-college-text"><span class="pc-meta-label">${t('credits_college_lbl', 'Колледж')}</span><strong class="pc-college-name">${t('credits_college_name', 'Алматинский Многопрофильный Колледж')}</strong></div>` +
          `</div>` +
          `<ul class="auth-info-list" style="margin-top:12px;">` +
            `<li><strong>${t('credits_devs_lbl', 'Разработчики сайта')}:</strong> <span data-i18n-ignore>Узякова Диана, Скобилева Вероника</span></li>` +
            `<li><strong>${t('credits_teacher_lbl', 'Преподаватель')}:</strong> <span data-i18n-ignore>Китуева Сауле Сериковна</span></li>` +
            `<li><strong>${t('credits_group_lbl', 'Группа')}:</strong> <span data-i18n-ignore>ПО25-2Б</span></li>` +
          `</ul>`
        );
      });
    }
    if (helpBtn && infoModal) {
      helpBtn.addEventListener('click', () => {
        openAuthInfoModal(
          'ПОМОЩЬ // ВХОД И РЕГИСТРАЦИЯ',
          'Как войти или создать аккаунт',
          '<ul class="auth-info-list">' +
          '<li><strong>Вход:</strong> нажмите «Вход» в верхней панели и введите ваши ФИО и пароль. Роль определится автоматически.</li>' +
          '<li><strong>Регистрация:</strong> выберите роль «Я студент» или «Я преподаватель», заполните 5 обязательных полей и задайте пароль от 8 символов.</li>' +
          '<li><strong>Восстановление доступа:</strong> на форме входа нажмите «Забыли пароль?», введите вашу электронную почту, подтвердите одноразовый код из письма и задайте новый пароль.</li>' +
          '</ul>'
        );
      });
    }
    if (infoClose) infoClose.addEventListener('click', closeAuthInfoModal);
    if (infoOk) infoOk.addEventListener('click', closeAuthInfoModal);
    if (infoModal) {
      infoModal.addEventListener('click', (e) => {
        if (e.target === infoModal) closeAuthInfoModal();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && infoModal && infoModal.style.display === 'flex') {
        closeAuthInfoModal();
      }
    });
  }

  // ==========================================================================
  // 1. STARTUP 3D BOOTLOADER ANIMATION
  // ==========================================================================
  let bootAnimId = null;

  function runBootSequence(forceReplay) {
    const overlay = document.getElementById('boot-overlay');
    const canvas = document.getElementById('boot-canvas');
    const bar = document.getElementById('boot-progress-bar');
    const pctEl = document.getElementById('boot-percent');
    const stageEl = document.getElementById('boot-stage-label');
    const l1 = document.getElementById('boot-line-1');
    const l2 = document.getElementById('boot-line-2');
    const l3 = document.getElementById('boot-line-3');

    if (!overlay || !canvas) return;

    // Only show when explicitly replayed so the Welcome Role Registration Gateway appears immediately on entry
    if (!forceReplay) {
      overlay.classList.add('hidden');
      return;
    }

    overlay.classList.remove('hidden');
    const ctx = canvas.getContext('2d');
    const startTime = performance.now();
    const duration = 2300; // fast 2.3s engineering boot

    function finishBoot() {
      if (bootAnimId) cancelAnimationFrame(bootAnimId);
      sessionStorage.setItem('grafika_boot_done', '1');
      overlay.classList.add('hidden');
    }

    const skipBtn = document.getElementById('boot-skip-btn');
    if (skipBtn) {
      skipBtn.onclick = finishBoot;
    }

    function step(now) {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);
      const pct = Math.round(p * 100);

      if (bar) bar.style.width = `${pct}%`;
      if (pctEl) pctEl.textContent = `${pct}%`;

      if (p < 0.35) {
        if (stageEl) stageEl.textContent = 'INITIALIZING AXES X-Y-Z';
        l1.className = 'boot-line active';
        l2.className = 'boot-line';
        l3.className = 'boot-line';
      } else if (p < 0.7) {
        if (stageEl) stageEl.textContent = 'CONSTRUCTING WIREFRAME';
        l1.className = 'boot-line done';
        l2.className = 'boot-line active';
        l3.className = 'boot-line';
      } else {
        if (stageEl) stageEl.textContent = 'ISOMETRIC PROJECTION READY';
        l1.className = 'boot-line done';
        l2.className = 'boot-line done';
        l3.className = 'boot-line active';
      }

      drawBootCanvas(ctx, p);

      if (p < 1) {
        bootAnimId = requestAnimationFrame(step);
      } else {
        setTimeout(finishBoot, 220);
      }
    }

    bootAnimId = requestAnimationFrame(step);
  }

  function drawBootCanvas(ctx, p) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const cx = w / 2;
    const cy = h / 2 + 10;
    ctx.clearRect(0, 0, w, h);

    const yaw = -0.78 + p * 1.45;
    const pitch = 0.52;
    const scale = 1.45;

    // Stage 1: Coordinate Axes grow out from origin (0..0.35)
    const axisP = Math.min(1, p / 0.32);
    const L = 75 * axisP;
    const origin = Engine.transformPoint([0, 0, 0], yaw, pitch, scale);
    const axes = [
      { name: 'X', pt: [L, 0, 0], color: '#B8564B' },
      { name: 'Y', pt: [0, L, 0], color: '#5B7F58' },
      { name: 'Z', pt: [0, 0, L], color: '#8A6246' }
    ];

    ctx.font = '700 11px "JetBrains Mono", monospace';
    for (const a of axes) {
      const end = Engine.transformPoint(a.pt, yaw, pitch, scale);
      ctx.strokeStyle = a.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + origin.sx, cy + origin.sy);
      ctx.lineTo(cx + end.sx, cy + end.sy);
      ctx.stroke();
      if (axisP > 0.5) {
        ctx.fillStyle = a.color;
        ctx.fillText(a.name, cx + end.sx + 5, cy + end.sy + 4);
      }
    }

    // Stage 2: Wireframe cube builds edge by edge (0.2 .. 0.7)
    if (p > 0.18) {
      const cubeP = Math.min(1, (p - 0.18) / 0.45);
      const S = 38;
      const verts = [
        [-S, -S, -S], [S, -S, -S], [S, S, -S], [-S, S, -S],
        [-S, -S, S], [S, -S, S], [S, S, S], [-S, S, S]
      ].map(v => Engine.transformPoint(v, yaw, pitch, scale));

      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]
      ];

      ctx.strokeStyle = '#8A6246';
      ctx.lineWidth = 1.8;
      const totalEdges = edges.length;
      const drawCount = cubeP * totalEdges;

      for (let i = 0; i < Math.min(totalEdges, Math.ceil(drawCount)); i++) {
        const segFrac = Math.min(1, drawCount - i);
        const e = edges[i];
        const pA = verts[e[0]];
        const pB = verts[e[1]];
        ctx.beginPath();
        ctx.moveTo(cx + pA.sx, cy + pA.sy);
        ctx.lineTo(cx + pA.sx + (pB.sx - pA.sx) * segFrac, cy + pA.sy + (pB.sy - pA.sy) * segFrac);
        ctx.stroke();
      }
    }

    // Stage 3: Morph into isometric stepped engineering figure (0.62 .. 1.0)
    if (p > 0.62) {
      const isoP = Math.min(1, (p - 0.62) / 0.38);
      const innerMesh = Models.PROJECTION_MODELS[0].build();
      ctx.save();
      ctx.globalAlpha = isoP;
      Engine.renderMesh3D(ctx, innerMesh, {
        clear: false,
        cx,
        cy,
        yaw,
        pitch,
        scale: 0.95 + isoP * 0.25,
        mode: 'solid',
        showGrid: false,
        showAxes: true
      });
      ctx.restore();
    }
  }

  // ==========================================================================
  // 2. NAVIGATION BETWEEN VIEWS
  // ==========================================================================
  function switchView(viewName) {
    if (window.GrafikaVideo && window.GrafikaVideo.pauseAll) {
      window.GrafikaVideo.pauseAll();
    }
    if (viewName === 'store') viewName = 'home';

    // Strict registration/login requirement: no guest mode allowed
    if (!window.GrafikaAuth || !window.GrafikaAuth.isServerVerified()) {
      if (window.GrafikaRequireAuth) window.GrafikaRequireAuth(viewName);
      return;
    } else {
      // Strict RBAC Role Guard for authenticated users
      const u = window.GrafikaAuth.getCurrentUser();
      if (!u) {
        if (window.GrafikaRequireAuth) window.GrafikaRequireAuth(viewName);
        return;
      }
      const TEACHER_SHARED_VIEWS = new Set(['teacher', 'account', 'projection', 'builder', 'figures', 'textbook', 'drafting', 'album', 'axonometry', 'lessons', 'practice']);
      if (viewName === 'teacher' && u.role !== 'teacher') {
        showToast('Доступ к кабинету преподавателя открыт только для преподавателей.');
        viewName = 'home';
      } else if (u.role === 'teacher' && !TEACHER_SHARED_VIEWS.has(viewName)) {
        viewName = 'teacher';
      }
    }

    appState.currentView = viewName;
    saveState();

    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });

    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
    });
    document.querySelectorAll('.mob-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mobNav === viewName);
    });
    const topHomeBtn = document.getElementById('topbar-home-btn');
    const topAccBtn = document.getElementById('topbar-account-btn');
    if (topHomeBtn) topHomeBtn.classList.toggle('active', viewName === 'home' || viewName === 'teacher');
    if (topAccBtn) topAccBtn.classList.toggle('active', viewName === 'account');

    // Trigger immediate redraw for the activated view
    if (viewName === 'projection') {
      renderProjectionLabAll();
    } else if (viewName === 'drafting' && window.GrafikaDrafting) {
      window.GrafikaDrafting.init();
    } else if (viewName === 'album' && window.GrafikaAlbumAndTheme) {
      window.GrafikaAlbumAndTheme.renderAlbumView();
    } else if (viewName === 'builder') {
      renderBuilderAll();
    } else if (viewName === 'axonometry') {
      renderAxonometryStage();
    } else if (viewName === 'training') {
      renderTrainingCanvas();
    } else if (viewName === 'challenges') {
      renderCurrentChallenge();
    } else if (viewName === 'progress') {
      renderProgressPage();
    } else if (viewName === 'textbook' && window.GrafikaTextbook) {
      window.GrafikaTextbook.renderTextbook();
    } else if (viewName === 'practice') {
      if (window.GrafikaPractice) window.GrafikaPractice.renderPracticeHub();
      if (window.GrafikaEdu) window.GrafikaEdu.renderPracticeHub();
    } else if (viewName === 'figures' && window.GrafikaEdu) {
      window.GrafikaEdu.renderFiguresCatalog();
    } else if (viewName === 'guided' && window.GrafikaEdu) {
      window.GrafikaEdu.renderGuidedBuildUI();
    } else if (viewName === 'lessons' && window.GrafikaEdu) {
      window.GrafikaEdu.renderLessonsView();
    } else if (viewName === 'account' && window.GrafikaEdu) {
      window.GrafikaEdu.renderStudentAccountPage();
    } else if (viewName === 'teacher' && window.GrafikaEdu) {
      window.GrafikaEdu.renderTeacherDashboard();
    }
    if (window.GrafikaI18n && window.GrafikaI18n.applyDOMLocalization) {
      window.GrafikaI18n.applyDOMLocalization();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.GrafikaSwitchView = switchView;

  function closeGrafixDrawer() {
    const drawer = document.getElementById('grafix-nav-drawer');
    const backdrop = document.getElementById('grafix-nav-backdrop');
    const btn = document.getElementById('grafix-menu-toggle');
    if (drawer) { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); }
    if (backdrop) { backdrop.classList.remove('is-open'); backdrop.setAttribute('aria-hidden', 'true'); }
    if (btn) { btn.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
  }

  function openGrafixDrawer() {
    const drawer = document.getElementById('grafix-nav-drawer');
    const backdrop = document.getElementById('grafix-nav-backdrop');
    const btn = document.getElementById('grafix-menu-toggle');
    if (drawer) { drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); }
    if (backdrop) { backdrop.classList.add('is-open'); backdrop.setAttribute('aria-hidden', 'false'); }
    if (btn) { btn.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    const activeSec = document.querySelector('.view-section.active');
    const curView = activeSec ? activeSec.id.replace('view-', '') : 'home';
    document.querySelectorAll('#grafix-nav-drawer .gnd-item[data-nav]').forEach(it => {
      it.classList.toggle('active', it.dataset.nav === curView);
    });
  }

  function initNavigation() {
    const menuToggle = document.getElementById('grafix-menu-toggle');
    const drawerClose = document.getElementById('grafix-nav-close');
    const drawerBackdrop = document.getElementById('grafix-nav-backdrop');
    const drawerGoAcc = document.getElementById('gnd-go-account');
    if (menuToggle && !menuToggle.dataset.bound) {
      menuToggle.dataset.bound = '1';
      menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const drawer = document.getElementById('grafix-nav-drawer');
        if (drawer && drawer.classList.contains('is-open')) closeGrafixDrawer();
        else openGrafixDrawer();
      });
    }
    if (drawerClose) drawerClose.addEventListener('click', closeGrafixDrawer);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeGrafixDrawer);
    if (drawerGoAcc) {
      drawerGoAcc.addEventListener('click', () => {
        closeGrafixDrawer();
        switchView('account');
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeGrafixDrawer();
    });

    document.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        closeGrafixDrawer();
        const curUser = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
        if (curUser && curUser.role === 'teacher' && el.dataset.nav === 'home') {
          switchView('teacher');
          if (window.GrafikaTeacherPortal && window.GrafikaTeacherPortal.setTab) {
            window.GrafikaTeacherPortal.setTab('home');
          }
        } else {
          switchView(el.dataset.nav);
        }
        document.querySelectorAll('#grafix-nav-drawer .gnd-item[data-nav]').forEach(it => {
          it.classList.toggle('active', it.dataset.nav === el.dataset.nav);
        });
        const navMenu = document.getElementById('main-nav-menu');
        const teacherNavMenu = document.getElementById('teacher-nav-menu');
        const toggleBtn = document.getElementById('mobile-nav-toggle');
        if (navMenu) navMenu.classList.remove('mobile-open');
        if (teacherNavMenu) teacherNavMenu.classList.remove('mobile-open');
        if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Teacher Topbar Tabs
    document.querySelectorAll('[data-teacher-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        switchView('teacher');
        if (window.GrafikaTeacherPortal) {
          window.GrafikaTeacherPortal.setTab(btn.dataset.teacherTab);
        }
      });
    });

    // Student "Отправить на проверку" buttons in Drafting Editor & 3D Builder
    const cadSubBtn = document.getElementById('cad-submit-review-btn');
    if (cadSubBtn && !cadSubBtn.dataset.bound) {
      cadSubBtn.dataset.bound = '1';
      cadSubBtn.addEventListener('click', () => {
        const u = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
        if (!u || u.role !== 'student') {
          showToast('Отправлять работы на проверку могут только студенты.');
          return;
        }
        const objCount = parseInt((document.getElementById('cad-obj-count') || {}).textContent || '0', 10) || 0;
        if (objCount <= 0) {
          showToast('Сначала выполните чертёж на листе — пустой лист нельзя отправить на проверку.');
          return;
        }
        const cv = document.getElementById('cad-draft-canvas');
        let imgUrl = '';
        try { if (cv) imgUrl = cv.toDataURL('image/png'); } catch (e) {}
        const titleInp = (typeof window.prompt === 'function')
          ? window.prompt('Введите название чертежа для отправки преподавателю:', `Чертёж (${objCount} элем.)`)
          : `Чертёж (${objCount} элем.)`;
        if (titleInp === null) return;
        const cleanTitle = String(titleInp || '').trim() || `Чертёж (${objCount} элем.)`;
        window.GrafikaAuth.submitStudentWork({
          section: 'Чертёжный редактор',
          topic: '2D-черчение по ГОСТ',
          taskTitle: cleanTitle,
          workSummary: `Выполнен технический чертёж «${cleanTitle}» в Чертёжном редакторе (элементов: ${objCount}).`,
          imageUrl: imgUrl
        });
        showToast(`Чертёж «${cleanTitle}» отправлен преподавателю на проверку!`);
      });
    }

    const wsSubBtn = document.getElementById('ws-submit-review-btn');
    if (wsSubBtn && !wsSubBtn.dataset.bound) {
      wsSubBtn.dataset.bound = '1';
      wsSubBtn.addEventListener('click', () => {
        const u = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
        if (!u || u.role !== 'student') {
          showToast('Отправлять 3D-модели на проверку могут только студенты.');
          return;
        }
        const countEl = document.getElementById('builder-count');
        const objCount = parseInt((countEl ? countEl.textContent : '0') || '0', 10) || 0;
        if (objCount <= 0) {
          showToast('Добавьте хотя бы одну 3D-фигуру на сцену перед отправкой на проверку.');
          return;
        }
        const cv = document.getElementById('builder-canvas');
        let imgUrl = '';
        try { if (cv) imgUrl = cv.toDataURL('image/png'); } catch (e) {}
        const nameInp = document.getElementById('ws-project-name');
        const projName = (nameInp && nameInp.value.trim()) || `3D-модель (${objCount} объ.)`;
        window.GrafikaAuth.submitStudentWork({
          section: '3D-конструктор',
          topic: '3D-моделирование',
          taskTitle: projName,
          workSummary: `Создана 3D-модель «${projName}» в 3D-конструкторе (объектов на сцене: ${objCount}).`,
          imageUrl: imgUrl
        });
        showToast(`3D-модель «${projName}» отправлена преподавателю на проверку!`);
      });
    }

    // Student Join Group by Invite Code form inside Cabinet (server-enforced lock)
    const cabJoinForm = document.getElementById('cab-join-group-form');
    if (cabJoinForm) {
      cabJoinForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('cab-join-code-input');
        const res = window.GrafikaAuth.joinGroupByCodeAsync
          ? await window.GrafikaAuth.joinGroupByCodeAsync(inp ? inp.value : '')
          : window.GrafikaAuth.joinGroupByCode(inp ? inp.value : '');
        if (!res.ok) {
          showToast(res.error);
          return;
        }
        if (inp) inp.value = '';
        showToast(`Вы успешно присоединились к группе «${res.group.name}»!`);
        if (window.GrafikaEdu) window.GrafikaEdu.syncAllAccountUI();
      });
    }

    // Mobile & compact responsive menu toggle (clean state management for Student & Teacher nav)
    const mobileToggle = document.getElementById('mobile-nav-toggle');
    const navMenu = document.getElementById('main-nav-menu');
    const teacherNavMenu = document.getElementById('teacher-nav-menu');
    let isMobileNavOpen = false;

    function getActiveRoleNav() {
      const curUser = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
      return (curUser && curUser.role === 'teacher' && teacherNavMenu) ? teacherNavMenu : navMenu;
    }

    function setMobileNavOpen(open) {
      isMobileNavOpen = Boolean(open);
      if (navMenu) navMenu.classList.remove('mobile-open');
      if (teacherNavMenu) teacherNavMenu.classList.remove('mobile-open');
      const activeNav = getActiveRoleNav();
      if (isMobileNavOpen && activeNav) {
        activeNav.classList.add('mobile-open');
      }
      if (mobileToggle) {
        mobileToggle.setAttribute('aria-expanded', isMobileNavOpen ? 'true' : 'false');
        mobileToggle.textContent = isMobileNavOpen ? '✕' : '☰';
        mobileToggle.setAttribute('aria-label', isMobileNavOpen ? 'Закрыть меню навигации' : 'Открыть меню навигации');
      }
    }

    if (mobileToggle) {
      mobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        setMobileNavOpen(!isMobileNavOpen);
      });
    }
    if (teacherNavMenu) {
      teacherNavMenu.addEventListener('click', (e) => e.stopPropagation());
      teacherNavMenu.querySelectorAll('[data-teacher-tab]').forEach(btn => {
        btn.addEventListener('click', () => setMobileNavOpen(false));
      });
    }
    if (navMenu) {
      navMenu.addEventListener('click', (e) => e.stopPropagation());
      navMenu.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => setMobileNavOpen(false));
      });
    }
    document.addEventListener('click', (e) => {
      if (!isMobileNavOpen) return;
      const activeNav = getActiveRoleNav();
      if (mobileToggle && mobileToggle.contains(e.target)) return;
      if (activeNav && activeNav.contains(e.target)) return;
      setMobileNavOpen(false);
    });
    window.addEventListener('resize', () => {
      if (isMobileNavOpen && window.innerWidth > 1180) {
        setMobileNavOpen(false);
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isMobileNavOpen) {
        setMobileNavOpen(false);
      }
    });

    document.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', () => {
        switchView(el.dataset.go);
      });
    });

    // Escape key skips boot or closes modal
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const boot = document.getElementById('boot-overlay');
        if (boot && !boot.classList.contains('hidden')) {
          boot.classList.add('hidden');
        }
        const modal = document.getElementById('profile-modal');
        if (modal) modal.style.display = 'none';
      }
    });

    // Profile modal handlers
    const profBtn = document.getElementById('profile-modal-btn');
    const modal = document.getElementById('profile-modal');
    const closeBtn = document.getElementById('profile-modal-close');
    const okBtn = document.getElementById('close-modal-ok');
    const replayBtn = document.getElementById('replay-boot-btn');

    if (profBtn && modal) {
      profBtn.addEventListener('click', () => { modal.style.display = 'flex'; });
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
    }
    if (okBtn && modal) {
      okBtn.addEventListener('click', () => { modal.style.display = 'none'; });
    }
    if (replayBtn && modal) {
      replayBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        runBootSequence(true);
      });
    }
  }

  // ==========================================================================
  // 3. HERO INTERACTIVE 3D VIEWPORT
  // ==========================================================================
  const heroMesh = Models.createHeroAssembly();
  const heroState = {
    yaw: -0.65,
    pitch: 0.48,
    scale: 1.85,
    autoRotate: true,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    mode: 'solid', // 'solid' | 'wireframe'
    showHiddenEdges: false,
    showDimensions: false,
    exploded: false,
    explodeAnim: 0
  };

  function initHero3D() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const vEl = document.getElementById('hero-verts');
    const eEl = document.getElementById('hero-edges');
    if (vEl) vEl.textContent = heroMesh.vertices.length;
    if (eEl) eEl.textContent = heroMesh.edges.length;

    // Mouse orbit interaction
    canvas.addEventListener('mousedown', (e) => {
      heroState.isDragging = true;
      heroState.autoRotate = false;
      heroState.lastX = e.clientX;
      heroState.lastY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!heroState.isDragging) return;
      const dx = e.clientX - heroState.lastX;
      const dy = e.clientY - heroState.lastY;
      heroState.lastX = e.clientX;
      heroState.lastY = e.clientY;
      heroState.yaw += dx * 0.0085;
      heroState.pitch = Math.max(-1.2, Math.min(1.35, heroState.pitch + dy * 0.0085));
      updateHeroTelemetry();
    });

    window.addEventListener('mouseup', () => {
      heroState.isDragging = false;
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.92 : 1.08;
      heroState.scale = Math.max(0.9, Math.min(3.1, heroState.scale * factor));
    }, { passive: false });

    // Hero HUD Mode Buttons
    const btnSolid = document.getElementById('hero-btn-solid');
    const btnWire = document.getElementById('hero-btn-wire');
    const btnXray = document.getElementById('hero-btn-xray');
    const btnExplode = document.getElementById('hero-btn-explode');
    const btnDims = document.getElementById('hero-btn-dims');
    const modeReadout = document.getElementById('hero-mode-readout');

    function syncHeroButtons() {
      btnSolid.classList.toggle('active', heroState.mode === 'solid');
      btnWire.classList.toggle('active', heroState.mode === 'wireframe');
      btnXray.classList.toggle('active', heroState.showHiddenEdges);
      btnExplode.classList.toggle('active', heroState.exploded);
      btnDims.classList.toggle('active', heroState.showDimensions);
      if (modeReadout) {
        if (heroState.mode === 'wireframe') modeReadout.textContent = 'WIREFRAME';
        else if (heroState.showHiddenEdges) modeReadout.textContent = 'X-RAY GOST';
        else modeReadout.textContent = 'ISOMETRIC';
      }
    }

    if (btnSolid) {
      btnSolid.addEventListener('click', () => {
        heroState.mode = 'solid';
        syncHeroButtons();
      });
    }
    if (btnWire) {
      btnWire.addEventListener('click', () => {
        heroState.mode = 'wireframe';
        syncHeroButtons();
      });
    }
    if (btnXray) {
      btnXray.addEventListener('click', () => {
        heroState.showHiddenEdges = !heroState.showHiddenEdges;
        syncHeroButtons();
      });
    }
    if (btnExplode) {
      btnExplode.addEventListener('click', () => {
        heroState.exploded = !heroState.exploded;
        syncHeroButtons();
      });
    }
    if (btnDims) {
      btnDims.addEventListener('click', () => {
        heroState.showDimensions = !heroState.showDimensions;
        syncHeroButtons();
      });
    }

    function animateHero() {
      if (appState.currentView === 'home') {
        if (heroState.autoRotate && !heroState.isDragging) {
          heroState.yaw += 0.0045;
          updateHeroTelemetry();
        }
        const targetExplode = heroState.exploded ? 0.65 : 0;
        heroState.explodeAnim += (targetExplode - heroState.explodeAnim) * 0.12;

        Engine.renderMesh3D(ctx, heroMesh, {
          yaw: heroState.yaw,
          pitch: heroState.pitch,
          scale: heroState.scale,
          mode: heroState.mode,
          showHiddenEdges: heroState.showHiddenEdges,
          showDimensions: heroState.showDimensions,
          explodeFactor: heroState.explodeAnim,
          gridZ: -44
        });
      }
      requestAnimationFrame(animateHero);
    }

    requestAnimationFrame(animateHero);
  }

  function updateHeroTelemetry() {
    const xEl = document.getElementById('hero-coord-x');
    const yEl = document.getElementById('hero-coord-y');
    const zEl = document.getElementById('hero-coord-z');
    if (!xEl || !yEl || !zEl) return;

    const degYaw = ((heroState.yaw * 180 / Math.PI) % 360 + 360) % 360;
    const degPitch = (heroState.pitch * 180 / Math.PI);
    xEl.textContent = degYaw.toFixed(2).padStart(6, '0');
    yEl.textContent = Math.abs(degPitch).toFixed(2).padStart(6, '0');
    zEl.textContent = (heroState.scale * 10).toFixed(2).padStart(6, '0');
  }

  // ==========================================================================
  // 4. DASHBOARD: INTERACTIVE SKILL TREE & ACHIEVEMENTS
  // ==========================================================================
  function initDashboard() {
    updateDashboardHeaderUI();
    renderSkillTreeSVG();
    renderDashboardAchievements();

    const contBtn = document.getElementById('dash-continue-btn');
    if (contBtn) {
      contBtn.addEventListener('click', () => {
        switchView('training');
      });
    }
  }

  function renderSkillTreeSVG() {
    const svg = document.getElementById('skill-tree-svg');
    if (!svg) return;

    const tc = (window.GrafikaAlbumAndTheme && window.GrafikaAlbumAndTheme.getActiveTheme)
      ? window.GrafikaAlbumAndTheme.getActiveTheme().canvas
      : {
          paperGrid: 'rgba(138, 98, 70, 0.06)',
          inkAccent: '#8A6246',
          inkHidden: '#BD8D65',
          inkMain: '#40352D',
          inkMuted: '#887A6E',
          paperBg: '#FFF9F1',
          meshPrimary: '#E9DCCB'
        };

    const nodes = Models.SKILL_NODES;
    const nodeMap = {};
    nodes.forEach(n => { nodeMap[n.id] = n; });

    let html = '';

    // Background technical grid lines inside SVG
    for (let x = 40; x < 780; x += 60) {
      html += `<line x1="${x}" y1="0" x2="${x}" y2="340" stroke="${tc.paperGrid}" stroke-width="1"/>`;
    }
    for (let y = 40; y < 340; y += 60) {
      html += `<line x1="0" y1="${y}" x2="780" y2="${y}" stroke="${tc.paperGrid}" stroke-width="1"/>`;
    }

    // Connection edges
    nodes.forEach(n => {
      n.links.forEach(targetId => {
        const t = nodeMap[targetId];
        if (!t) return;
        const isActiveLink = n.status === 'passed';
        const stroke = isActiveLink ? tc.inkAccent : tc.inkHidden;
        const dash = isActiveLink ? '' : 'stroke-dasharray="5,5"';
        html += `<line x1="${n.x}" y1="${n.y}" x2="${t.x}" y2="${t.y}" stroke="${stroke}" stroke-width="2.2" ${dash} />`;
      });
    });

    // Nodes (with opaque base rect so connector lines never bleed through node cards)
    nodes.forEach(n => {
      const isSelected = appState.selectedSkillId === n.id;
      let fill = tc.paperBg;
      let stroke = tc.inkHidden;
      let tagColor = tc.inkMuted;

      if (n.status === 'passed') {
        fill = tc.meshPrimary;
        stroke = tc.inkAccent;
        tagColor = tc.inkAccent;
      } else if (n.status === 'current') {
        fill = tc.paperBg;
        stroke = tc.inkHidden;
        tagColor = tc.inkAccent;
      } else if (n.status === 'available') {
        fill = tc.paperBg;
        stroke = tc.inkHidden;
        tagColor = tc.inkMain;
      }

      const ring = isSelected
        ? `<rect x="${n.x - 74}" y="${n.y - 36}" width="148" height="72" rx="14" fill="none" stroke="${tc.inkAccent}" stroke-width="1.6" stroke-dasharray="4,3"/>`
        : '';

      const displayBranch = n.shortBranch || n.branch;

      html += `
        <g class="skill-node-group" data-skill-id="${n.id}">
          ${ring}
          <rect x="${n.x - 66}" y="${n.y - 28}" width="132" height="56" rx="11" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <text x="${n.x}" y="${n.y - 6}" text-anchor="middle" fill="${tagColor}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">${displayBranch}</text>
          <text x="${n.x}" y="${n.y + 13}" text-anchor="middle" fill="${tc.inkMain}" font-family="Inter, sans-serif" font-size="10.5" font-weight="700">${n.mod}</text>
        </g>
      `;
    });

    svg.innerHTML = html;

    svg.querySelectorAll('.skill-node-group').forEach(g => {
      g.addEventListener('click', () => {
        appState.selectedSkillId = g.dataset.skillId;
        renderSkillTreeSVG();
        updateSkillInspector();
      });
    });

    updateSkillInspector();
  }

  function updateSkillInspector() {
    const node = Models.SKILL_NODES.find(n => n.id === appState.selectedSkillId) || Models.SKILL_NODES[0];
    const badge = document.getElementById('si-status-badge');
    const branch = document.getElementById('si-branch');
    const title = document.getElementById('si-title');
    const desc = document.getElementById('si-desc');
    const xp = document.getElementById('si-xp');
    const mod = document.getElementById('si-mod');
    const btn = document.getElementById('si-action-btn');

    const statusLabels = {
      passed: 'ПРОЙДЕНО ✓',
      current: 'ТЕКУЩАЯ ЦЕЛЬ',
      available: 'ДОСТУПНО ДЛЯ ИЗУЧЕНИЯ',
      locked: 'ТРЕБУЕТСЯ ПРЕДЫДУЩИЙ УЗЕЛ'
    };

    if (badge) badge.textContent = statusLabels[node.status] || 'МОДУЛЬ';
    if (branch) branch.textContent = `ВЕТКА: ${node.branch}`;
    if (title) title.textContent = node.title;
    if (desc) desc.textContent = node.desc;
    if (xp) xp.textContent = node.xp;
    if (mod) mod.textContent = node.mod;

    if (btn) {
      btn.onclick = () => {
        switchView(node.targetView);
        showToast(`Открыт модуль: ${node.title}`);
      };
    }
  }

  function renderDashboardAchievements() {
    const list = document.getElementById('dash-ach-list');
    if (!list) return;
    list.innerHTML = Models.ACHIEVEMENTS.slice(0, 3).map(a => `
      <div class="ach-item">
        <span class="ach-icon">${a.icon}</span>
        <span class="ach-name">${a.name}</span>
        <span class="ach-sub">${a.sub}</span>
      </div>
    `).join('');
  }

  // ==========================================================================
  // 5. PROJECTION LAB — 32 REALISTIC 3D MODELS & LINKED GOST TECHNICAL DRAWINGS
  // ==========================================================================
  const projState = {
    modelId: 'arch_house2',
    category: 'all',
    search: '',
    mesh: null,
    parts: [],
    hiddenParts: new Set(),
    selectedPartId: null,
    explodeFactor: 0,
    scaleX: 1.0,
    scaleY: 1.0,
    scaleZ: 1.0,
    yaw: -0.68,
    pitch: 0.46,
    scale: 1.95,
    drawingZoom: 1.0,
    mode: '3d', // '3d' | 'ortho' | 'wireframe' | 'hidden'
    showAxes: true,
    showHidden: true,
    showHelpers: true,
    showDims: true,
    showSection: false,
    showPlanes: false,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    scanProgress: null,
    orthoDrawProgress: 1
  };

  function renderProjModelList() {
    const Studio = window.GrafikaModelsStudio;
    const listEl = document.getElementById('proj-model-list');
    const tabsEl = document.getElementById('proj-cat-tabs');
    if (!Studio || !listEl) return;

    if (tabsEl && !tabsEl.dataset.bound) {
      tabsEl.innerHTML = Studio.STUDIO_CATEGORIES.map(c => {
        const cnt = c.id === 'all' ? Studio.STUDIO_MODELS.length : Studio.STUDIO_MODELS.filter(m => m.cat === c.id).length;
        return `<button type="button" class="b-cat-tab ${c.id === projState.category ? 'active' : ''}" data-proj-cat="${c.id}">${c.label} <span>${cnt}</span></button>`;
      }).join('');
      tabsEl.querySelectorAll('[data-proj-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          projState.category = btn.dataset.projCat;
          tabsEl.querySelectorAll('[data-proj-cat]').forEach(b => b.classList.toggle('active', b.dataset.projCat === projState.category));
          renderProjModelList();
        });
      });
      tabsEl.dataset.bound = '1';
    }

    const q = (projState.search || '').trim().toLowerCase();
    const list = Studio.STUDIO_MODELS.filter(m => {
      if (projState.category !== 'all' && m.cat !== projState.category) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.note.toLowerCase().includes(q) || m.code.toLowerCase().includes(q);
    });

    if (!list.length) {
      listEl.innerHTML = `<div class="b-empty-msg">Ничего не найдено</div>`;
      return;
    }

    listEl.innerHTML = list.map(m => `
      <button type="button" class="model-item-btn ${m.id === projState.modelId ? 'active' : ''}" data-model-id="${m.id}">
        <span>${m.name}</span>
        <span class="model-code">${m.difficulty}</span>
      </button>
    `).join('');

    listEl.querySelectorAll('[data-model-id]').forEach(btn => {
      btn.addEventListener('click', () => selectProjectionModel(btn.dataset.modelId));
    });
  }

  function renderProjPartsList() {
    const el = document.getElementById('proj-parts-list');
    if (!el) return;
    if (!projState.parts.length) {
      el.innerHTML = `<div class="b-empty-msg">Нет отдельных частей</div>`;
      return;
    }
    el.innerHTML = projState.parts.map(p => {
      const isHidden = projState.hiddenParts.has(p.partId);
      const isSel = projState.selectedPartId === p.partId;
      return `
        <div class="proj-part-row ${isSel ? 'selected' : ''} ${isHidden ? 'is-hidden' : ''}" data-part-select="${p.partId}">
          <input type="checkbox" class="proj-part-vis" data-part-vis="${p.partId}" ${!isHidden ? 'checked' : ''} title="Показать / скрыть деталь" />
          <span class="b-ol-swatch" style="background:${p.color}"></span>
          <span class="b-ol-name">${p.name}</span>
        </div>
      `;
    }).join('');

    el.querySelectorAll('[data-part-select]').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.classList.contains('proj-part-vis')) return;
        const pid = row.dataset.partSelect;
        projState.selectedPartId = projState.selectedPartId === pid ? null : pid;
        renderProjPartsList();
        renderProjectionLabAll();
      });
    });

    el.querySelectorAll('[data-part-vis]').forEach(chk => {
      chk.addEventListener('change', () => {
        const pid = chk.dataset.partVis;
        if (chk.checked) projState.hiddenParts.delete(pid);
        else projState.hiddenParts.add(pid);
        rebuildActiveProjMesh();
      });
    });
  }

  function renderReadyProjectsGrid() {
    const Studio = window.GrafikaModelsStudio;
    const grid = document.getElementById('proj-ready-projects-grid');
    if (!Studio || !grid) return;

    grid.innerHTML = Studio.READY_PROJECTS.map(pr => {
      const built = Studio.buildModel(pr.modelId);
      const partTags = built.parts.slice(0, 6).map(p => `<span>${p.name}</span>`).join('');
      const stepsHtml = pr.steps.map(st => `<li>${st}</li>`).join('');
      return `
        <article class="proj-ready-card">
          <div class="proj-ready-top">
            <span class="proj-ready-cat">${pr.category}</span>
            <span class="proj-ready-diff">${pr.difficulty}</span>
          </div>
          <h4>${pr.title}</h4>
          <p class="proj-ready-desc">${pr.desc}</p>
          <div class="proj-ready-parts-tags">${partTags}</div>
          <ol class="proj-ready-steps">${stepsHtml}</ol>
          <div class="proj-ready-actions">
            <button type="button" class="btn-primary small" data-open-project="${pr.modelId}">Открыть 3D + Чертёж</button>
            <button type="button" class="btn-secondary small" data-edit-project="${pr.modelId}">✎ В 3D-конструктор</button>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-open-project]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectProjectionModel(btn.dataset.openProject);
        const topEl = document.getElementById('view-projection');
        if (topEl) topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    grid.querySelectorAll('[data-edit-project]').forEach(btn => {
      btn.addEventListener('click', () => openStudioModelInBuilder(btn.dataset.editProject));
    });
  }

  function openStudioModelInBuilder(modelId) {
    const Studio = window.GrafikaModelsStudio;
    if (!Studio || !window.GrafikaBuilder3D) return;
    const def = Studio.MODEL_MAP[modelId] || Studio.STUDIO_MODELS[0];
    const items = Studio.toBuilderItems(def.id, {
      scaleX: projState.scaleX,
      scaleY: projState.scaleY,
      scaleZ: projState.scaleZ,
      hiddenParts: projState.hiddenParts
    });
    switchView('builder');
    window.GrafikaBuilder3D.loadExternalAssembly(items, def.name);
  }

  function rebuildActiveProjMesh() {
    const Studio = window.GrafikaModelsStudio;
    if (!Studio) return;
    const built = Studio.buildModel(projState.modelId, {
      scaleX: projState.scaleX,
      scaleY: projState.scaleY,
      scaleZ: projState.scaleZ,
      hiddenParts: projState.hiddenParts
    });
    projState.mesh = built.mesh;
    projState.parts = built.parts;
    const def = built.def;

    // Update specification & live dimensions
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const v of projState.mesh.vertices) {
      minX = Math.min(minX, v[0]); maxX = Math.max(maxX, v[0]);
      minY = Math.min(minY, v[1]); maxY = Math.max(maxY, v[1]);
      minZ = Math.min(minZ, v[2]); maxZ = Math.max(maxZ, v[2]);
    }
    const dx = isFinite(minX) ? Math.round(maxX - minX) : 0;
    const dy = isFinite(minY) ? Math.round(maxY - minY) : 0;
    const dz = isFinite(minZ) ? Math.round(maxZ - minZ) : 0;

    const setT = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
    setT('spec-code', def.code);
    setT('spec-dims', `${dx} × ${dy} × ${dz} мм`);
    setT('spec-topo', `${projState.parts.length} част. / ${projState.mesh.faces.length} гран.`);
    setT('spec-diff', def.difficulty);
    setT('spec-note', def.note);
    setT('proj-active-title', `3D-МОДЕЛЬ // ${def.name.toUpperCase()}`);

    renderProjPartsList();
    renderProjectionLabAll();
  }

  function initProjectionLab() {
    renderProjModelList();
    renderReadyProjectsGrid();

    const searchInp = document.getElementById('proj-model-search');
    if (searchInp) {
      searchInp.addEventListener('input', () => {
        projState.search = searchInp.value;
        renderProjModelList();
      });
    }

    // Mode buttons: 3D VIEW, ORTHOGRAPHIC, WIRE FRAME, HIDDEN EDGES
    document.querySelectorAll('[data-proj-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-proj-mode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const m = btn.dataset.projMode;
        projState.mode = m;
        if (m === 'ortho') {
          projState.yaw = -Math.PI / 4;
          projState.pitch = 0.61548;
        } else if (m === 'hidden') {
          projState.showHidden = true;
          const chk = document.getElementById('proj-toggle-hidden');
          if (chk) chk.checked = true;
        }
        renderProjectionLabAll();
      });
    });

    // Layer toggles
    const bindToggle = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        projState[key] = el.checked;
        renderProjectionLabAll();
      });
    };
    bindToggle('proj-toggle-axes', 'showAxes');
    bindToggle('proj-toggle-hidden', 'showHidden');
    bindToggle('proj-toggle-helpers', 'showHelpers');
    bindToggle('proj-toggle-dims', 'showDims');
    bindToggle('proj-toggle-section', 'showSection');
    bindToggle('proj-toggle-planes', 'showPlanes');

    // Explode & live X/Y/Z scale sliders
    const bindSlider = (id, lblId, onVal) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const v = parseInt(el.value, 10) || 0;
        const lbl = document.getElementById(lblId);
        if (lbl) lbl.textContent = `${v}%`;
        onVal(v);
      });
    };
    bindSlider('proj-explode-slider', 'proj-explode-val', v => { projState.explodeFactor = (v / 100) * 32; renderProjectionLabAll(); });
    bindSlider('proj-scale-x', 'proj-scale-x-val', v => { projState.scaleX = v / 100; rebuildActiveProjMesh(); });
    bindSlider('proj-scale-y', 'proj-scale-y-val', v => { projState.scaleY = v / 100; rebuildActiveProjMesh(); });
    bindSlider('proj-scale-z', 'proj-scale-z-val', v => { projState.scaleZ = v / 100; rebuildActiveProjMesh(); });

    const showAllBtn = document.getElementById('proj-show-all-parts');
    if (showAllBtn) {
      showAllBtn.addEventListener('click', () => {
        projState.hiddenParts.clear();
        projState.selectedPartId = null;
        rebuildActiveProjMesh();
      });
    }

    const resetModelBtn = document.getElementById('proj-reset-model-btn');
    if (resetModelBtn) {
      resetModelBtn.addEventListener('click', () => {
        projState.explodeFactor = 0;
        projState.scaleX = 1; projState.scaleY = 1; projState.scaleZ = 1;
        projState.hiddenParts.clear();
        projState.selectedPartId = null;
        [['proj-explode-slider', 'proj-explode-val', 0], ['proj-scale-x', 'proj-scale-x-val', 100], ['proj-scale-y', 'proj-scale-y-val', 100], ['proj-scale-z', 'proj-scale-z-val', 100]].forEach(([s, l, val]) => {
          const se = document.getElementById(s), le = document.getElementById(l);
          if (se) se.value = val;
          if (le) le.textContent = `${val}%`;
        });
        rebuildActiveProjMesh();
        showToast('Модель собрана и возвращена в исходное состояние');
      });
    }

    const openBuilderBtn = document.getElementById('proj-open-in-builder');
    if (openBuilderBtn) {
      openBuilderBtn.addEventListener('click', () => openStudioModelInBuilder(projState.modelId));
    }

    // Drawing Zoom controls
    const updateDrawZoom = (nextZoom) => {
      projState.drawingZoom = Math.max(0.6, Math.min(2.4, Math.round(nextZoom * 100) / 100));
      const lbl = document.getElementById('proj-draw-zoom-val');
      if (lbl) lbl.textContent = `${Math.round(projState.drawingZoom * 100)}%`;
      renderProjectionLabAll();
    };
    const dzIn = document.getElementById('proj-draw-zoom-in');
    const dzOut = document.getElementById('proj-draw-zoom-out');
    const dzRes = document.getElementById('proj-draw-zoom-reset');
    if (dzIn) dzIn.addEventListener('click', () => updateDrawZoom(projState.drawingZoom + 0.2));
    if (dzOut) dzOut.addEventListener('click', () => updateDrawZoom(projState.drawingZoom - 0.2));
    if (dzRes) dzRes.addEventListener('click', () => updateDrawZoom(1.0));

    // Smooth 3D camera transition helper
    let projCamAnimId = null;
    function animateProjCamera(targetYaw, targetPitch, targetScale) {
      if (projCamAnimId) cancelAnimationFrame(projCamAnimId);
      const startYaw = projState.yaw;
      const startPitch = projState.pitch;
      const startScale = projState.scale;
      const endScale = typeof targetScale === 'number' ? targetScale : startScale;
      const t0 = performance.now();
      const dur = 360;
      function frame(now) {
        const p = Math.min(1, (now - t0) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        projState.yaw = startYaw + (targetYaw - startYaw) * ease;
        projState.pitch = startPitch + (targetPitch - startPitch) * ease;
        projState.scale = startScale + (endScale - startScale) * ease;
        renderProjectionLabAll();
        if (p < 1) projCamAnimId = requestAnimationFrame(frame);
      }
      projCamAnimId = requestAnimationFrame(frame);
    }

    // Camera presets (all 6 standard views + Isometry)
    document.querySelectorAll('[data-cam]').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.cam;
        if (preset === 'iso') animateProjCamera(-0.68, 0.46);
        else if (preset === 'front') animateProjCamera(0, 0);
        else if (preset === 'back') animateProjCamera(Math.PI, 0);
        else if (preset === 'top') animateProjCamera(0, Math.PI / 2);
        else if (preset === 'bottom') animateProjCamera(0, -Math.PI / 2);
        else if (preset === 'left') animateProjCamera(-Math.PI / 2, 0);
      });
    });

    // Mobile Obsidian CAD Pro Bottom 5-Tab Bar
    document.querySelectorAll('[data-mob-nav]').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.mobNav));
    });

    // Role-aware "← Назад в аккаунт" button in 3D Models, 3D Constructor, Figures & Textbook
    document.querySelectorAll('[data-back-to-account]').forEach(btn => {
      btn.addEventListener('click', () => {
        const isAuth = window.GrafikaAuth && window.GrafikaAuth.isServerVerified && window.GrafikaAuth.isServerVerified();
        const user = isAuth ? window.GrafikaAuth.getCurrentUser() : null;
        if (user && user.role === 'teacher') {
          switchView('teacher');
          const tchAccTab = document.querySelector('#teacher-nav-menu [data-teacher-tab="account"]');
          if (tchAccTab) tchAccTab.click();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (user) {
          switchView('account');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          switchView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    // 3D Zoom & reset buttons
    const zIn = document.getElementById('proj-zoom-in');
    const zOut = document.getElementById('proj-zoom-out');
    const zRes = document.getElementById('proj-reset-cam');
    if (zIn) zIn.addEventListener('click', () => { projState.scale = Math.min(3.6, projState.scale * 1.15); renderProjectionLabAll(); });
    if (zOut) zOut.addEventListener('click', () => { projState.scale = Math.max(0.7, projState.scale * 0.87); renderProjectionLabAll(); });
    if (zRes) zRes.addEventListener('click', () => animateProjCamera(-0.68, 0.46, 1.95));

    // SCAN OBJECT button
    const scanBtn = document.getElementById('btn-scan-object');
    if (scanBtn) scanBtn.addEventListener('click', triggerObjectLaserScan);

    // 3D viewport drag orbit + touch support
    const canvas3d = document.getElementById('proj-3d-canvas');
    if (canvas3d) {
      canvas3d.addEventListener('mousedown', (e) => {
        projState.isDragging = true;
        projState.lastX = e.clientX;
        projState.lastY = e.clientY;
      });
      window.addEventListener('mousemove', (e) => {
        if (!projState.isDragging) return;
        const dx = e.clientX - projState.lastX;
        const dy = e.clientY - projState.lastY;
        projState.lastX = e.clientX;
        projState.lastY = e.clientY;
        projState.yaw += dx * 0.009;
        projState.pitch = Math.max(-1.4, Math.min(1.55, projState.pitch + dy * 0.009));
        renderProjectionLabAll();
      });
      window.addEventListener('mouseup', () => { projState.isDragging = false; });
      canvas3d.addEventListener('wheel', (e) => {
        e.preventDefault();
        projState.scale = Math.max(0.75, Math.min(3.6, projState.scale * (e.deltaY > 0 ? 0.92 : 1.08)));
        renderProjectionLabAll();
      }, { passive: false });
      canvas3d.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          projState.isDragging = true;
          projState.lastX = e.touches[0].clientX;
          projState.lastY = e.touches[0].clientY;
        }
      }, { passive: true });
      canvas3d.addEventListener('touchmove', (e) => {
        if (!projState.isDragging || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - projState.lastX;
        const dy = e.touches[0].clientY - projState.lastY;
        projState.lastX = e.touches[0].clientX;
        projState.lastY = e.touches[0].clientY;
        projState.yaw += dx * 0.009;
        projState.pitch = Math.max(-1.4, Math.min(1.55, projState.pitch + dy * 0.009));
        renderProjectionLabAll();
      }, { passive: true });
      canvas3d.addEventListener('touchend', () => { projState.isDragging = false; });
    }

    selectProjectionModel('arch_house2');
  }

  function selectProjectionModel(modelId) {
    const Studio = window.GrafikaModelsStudio;
    if (!Studio) return;
    if (typeof modelId === 'number') {
      const m = Studio.STUDIO_MODELS[modelId] || Studio.STUDIO_MODELS[0];
      modelId = m.id;
    }
    projState.modelId = Studio.MODEL_MAP[modelId] ? modelId : Studio.STUDIO_MODELS[0].id;
    projState.hiddenParts.clear();
    projState.selectedPartId = null;
    projState.explodeFactor = 0;
    projState.scaleX = 1; projState.scaleY = 1; projState.scaleZ = 1;

    [['proj-explode-slider', 'proj-explode-val', 0], ['proj-scale-x', 'proj-scale-x-val', 100], ['proj-scale-y', 'proj-scale-y-val', 100], ['proj-scale-z', 'proj-scale-z-val', 100]].forEach(([s, l, val]) => {
      const se = document.getElementById(s), le = document.getElementById(l);
      if (se) se.value = val;
      if (le) le.textContent = `${val}%`;
    });

    document.querySelectorAll('#proj-model-list .model-item-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.modelId === projState.modelId);
    });

    rebuildActiveProjMesh();
  }

  function triggerObjectLaserScan() {
    const banner = document.getElementById('scan-banner');
    if (banner) banner.classList.add('active');

    projState.showAxes = true;
    const axesChk = document.getElementById('proj-toggle-axes');
    if (axesChk) axesChk.checked = true;

    const start = performance.now();
    const duration = 1200;

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      projState.scanProgress = p;
      projState.orthoDrawProgress = p;
      renderProjectionLabAll();

      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        projState.scanProgress = null;
        projState.orthoDrawProgress = 1;
        if (banner) banner.classList.remove('active');
        renderProjectionLabAll();
        addXP(40, 'Построение ортогональных проекций по 3D-модели');
      }
    }
    requestAnimationFrame(step);
  }

  function renderProjectionLabAll() {
    if (!projState.mesh) return;

    const c3d = document.getElementById('proj-3d-canvas');
    const cFront = document.getElementById('ortho-front-canvas');
    const cLeft = document.getElementById('ortho-left-canvas');
    const cTop = document.getElementById('ortho-top-canvas');
    const cEpure = document.getElementById('ortho-epure-canvas');

    if (c3d) {
      let renderMode = 'solid';
      if (projState.mode === 'wireframe') renderMode = 'wireframe';
      else if (projState.mode === 'hidden') renderMode = 'hidden';

      Engine.renderMesh3D(c3d.getContext('2d'), projState.mesh, {
        yaw: projState.yaw,
        pitch: projState.pitch,
        scale: projState.scale,
        mode: renderMode,
        showAxes: projState.showAxes,
        showHiddenEdges: projState.showHidden || projState.mode === 'hidden',
        showDimensions: projState.showDims,
        showPlanes: projState.showPlanes,
        explodeFactor: projState.explodeFactor,
        selectedPartId: projState.selectedPartId,
        highlightOutline: projState.scanProgress !== null,
        scanProgress: projState.scanProgress
      });
    }

    const orthoOpts = {
      zoom: projState.drawingZoom,
      showHidden: projState.showHidden,
      showAxes: projState.showAxes,
      showDims: projState.showDims,
      showSection: projState.showSection,
      drawProgress: projState.orthoDrawProgress
    };

    if (cFront) Engine.renderOrthoView(cFront.getContext('2d'), projState.mesh, 'front', orthoOpts);
    if (cLeft) Engine.renderOrthoView(cLeft.getContext('2d'), projState.mesh, 'left', orthoOpts);
    if (cTop) Engine.renderOrthoView(cTop.getContext('2d'), projState.mesh, 'top', orthoOpts);
    if (cEpure) {
      Engine.renderMongeEpure(cEpure.getContext('2d'), projState.mesh, {
        zoom: projState.drawingZoom,
        showHelpers: projState.showHelpers,
        showHidden: projState.showHidden
      });
    }
  }

  // ==========================================================================
  // 6. ISOMETRIC BUILDER — 3D SPATIAL CONSTRUCTOR (MODULE 03)
  // ==========================================================================
  const builderState = {
    items: [],
    selectedId: null,
    nextId: 10,
    history: [],
    redoStack: [],
    yaw: -0.785,
    pitch: 0.55,
    scale: 1.85,
    showGrid: true,
    wireframe: false,
    isDragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    combinedMesh: null
  };

  const PRIMITIVE_NAMES = {
    cube: 'Куб (1×1×1)',
    block: 'Прямоуг. блок (2×1×1)',
    cylinder: 'Цилиндр (Ø1×1)',
    sphere: 'Сфера (Ø1.0)',
    prism: 'Призма (1×1×1)',
    pyramid: 'Пирамида (1×1×1)'
  };

  function pushBuilderHistory() {
    builderState.history.push(JSON.stringify(builderState.items));
    if (builderState.history.length > 35) builderState.history.shift();
    builderState.redoStack = [];
  }

  function initIsometricBuilder() {
    window.showToast = showToast;
    if (window.GrafikaBuilder3D) {
      window.GrafikaBuilder3D.init();
      return;
    }
    // Fallback if Builder3D unavailable
    loadBuilderPreset('arch', false);

    // Add Primitive buttons
    document.querySelectorAll('[data-prim]').forEach(btn => {
      btn.addEventListener('click', () => {
        addBuilderPrimitive(btn.dataset.prim);
      });
    });

    // Coordinate nudgers (+X/-X, +Y/-Y, +Z/-Z)
    document.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const axis = btn.dataset.move;
        const dir = parseInt(btn.dataset.dir, 10);
        nudgeSelectedPart(axis, dir);
      });
    });

    // Rotate & Delete part
    const rotBtn = document.getElementById('builder-rotate-part');
    const delBtn = document.getElementById('builder-delete-part');
    if (rotBtn) rotBtn.addEventListener('click', rotateSelectedPart);
    if (delBtn) delBtn.addEventListener('click', deleteSelectedPart);

    // Preset blueprints
    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        loadBuilderPreset(btn.dataset.preset, true);
      });
    });

    // Bottom CAD Dock buttons
    const undoBtn = document.getElementById('b-undo');
    const redoBtn = document.getElementById('b-redo');
    const resetBtn = document.getElementById('b-reset');
    const clearBtn = document.getElementById('b-clear');
    const gridBtn = document.getElementById('b-grid-toggle');
    const wireBtn = document.getElementById('b-wire-toggle');
    const saveBtn = document.getElementById('b-save-construction');

    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        if (builderState.history.length === 0) return;
        builderState.redoStack.push(JSON.stringify(builderState.items));
        builderState.items = JSON.parse(builderState.history.pop());
        builderState.selectedId = builderState.items.length ? builderState.items[builderState.items.length - 1].id : null;
        renderBuilderAll();
      });
    }

    if (redoBtn) {
      redoBtn.addEventListener('click', () => {
        if (builderState.redoStack.length === 0) return;
        builderState.history.push(JSON.stringify(builderState.items));
        builderState.items = JSON.parse(builderState.redoStack.pop());
        renderBuilderAll();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        builderState.yaw = -0.785;
        builderState.pitch = 0.55;
        builderState.scale = 1.85;
        renderBuilderAll();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        pushBuilderHistory();
        builderState.items = [];
        builderState.selectedId = null;
        renderBuilderAll();
        showToast('Изометрическая сцена очищена');
      });
    }

    if (gridBtn) {
      gridBtn.addEventListener('click', () => {
        builderState.showGrid = !builderState.showGrid;
        gridBtn.classList.toggle('active', builderState.showGrid);
        gridBtn.textContent = `⊞ GRID: ${builderState.showGrid ? 'ON' : 'OFF'}`;
        renderBuilderAll();
      });
    }

    if (wireBtn) {
      wireBtn.addEventListener('click', () => {
        builderState.wireframe = !builderState.wireframe;
        wireBtn.classList.toggle('active', builderState.wireframe);
        wireBtn.textContent = `⬡ WIREFRAME: ${builderState.wireframe ? 'ON' : 'OFF'}`;
        renderBuilderAll();
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', saveCurrentConstruction);
    }

    // Canvas mouse orbit & click-picking of 3D primitives
    const canvas = document.getElementById('builder-canvas');
    if (canvas) {
      canvas.addEventListener('mousedown', (e) => {
        builderState.isDragging = true;
        builderState.dragMoved = false;
        builderState.lastX = e.clientX;
        builderState.lastY = e.clientY;
      });

      window.addEventListener('mousemove', (e) => {
        if (!builderState.isDragging) return;
        const dx = e.clientX - builderState.lastX;
        const dy = e.clientY - builderState.lastY;
        if (Math.hypot(dx, dy) > 3) builderState.dragMoved = true;
        builderState.lastX = e.clientX;
        builderState.lastY = e.clientY;
        builderState.yaw += dx * 0.0085;
        builderState.pitch = Math.max(-1.2, Math.min(1.45, builderState.pitch + dy * 0.0085));
        renderBuilderAll();
      });

      window.addEventListener('mouseup', (e) => {
        if (builderState.isDragging && !builderState.dragMoved && e.target === canvas) {
          handleBuilderCanvasClick(e, canvas);
        }
        builderState.isDragging = false;
      });

      canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        builderState.scale = Math.max(0.9, Math.min(3.2, builderState.scale * (e.deltaY > 0 ? 0.92 : 1.08)));
        renderBuilderAll();
      }, { passive: false });
    }

    // Keyboard shortcuts for isometric builder when view-builder is active
    window.addEventListener('keydown', (e) => {
      if (appState.currentView !== 'builder') return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelectedPart();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        nudgeSelectedPart('x', 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        nudgeSelectedPart('x', -1);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        nudgeSelectedPart('y', 1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        nudgeSelectedPart('y', -1);
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'PageUp') {
        e.preventDefault();
        nudgeSelectedPart('z', 1);
      } else if (e.key === 'q' || e.key === 'Q' || e.key === 'PageDown') {
        e.preventDefault();
        nudgeSelectedPart('z', -1);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        rotateSelectedPart();
      }
    });

    renderSavedConstructionsList();
  }

  function addBuilderPrimitive(type) {
    pushBuilderHistory();

    // Find smart non-overlapping grid position
    let gx = 0, gy = 0, gz = 0;
    const sel = builderState.items.find(it => it.id === builderState.selectedId);
    if (sel) {
      gx = sel.gx;
      gy = sel.gy;
      gz = sel.gz + 1;
    }
    // Stack upwards if cell occupied
    while (builderState.items.some(it => it.gx === gx && it.gy === gy && it.gz === gz)) {
      gz++;
    }
    if (gz > 4) {
      gz = 0;
      gx = (gx + 1) % 3;
    }

    const newItem = {
      id: ++builderState.nextId,
      type,
      gx,
      gy,
      gz,
      rot: 0
    };
    builderState.items.push(newItem);
    builderState.selectedId = newItem.id;
    renderBuilderAll();

    // Check daily quest completion
    if (builderState.items.length >= 4 && !appState.dailyCompleted) {
      appState.dailyCount = 3;
      appState.dailyCompleted = true;
      addXP(150, 'Ежедневная задача: Собрана изометрическая конструкция!');
    }
  }

  function nudgeSelectedPart(axis, dir) {
    const sel = builderState.items.find(it => it.id === builderState.selectedId);
    if (!sel) return;
    pushBuilderHistory();
    if (axis === 'x') sel.gx = Math.max(-4, Math.min(4, sel.gx + dir));
    if (axis === 'y') sel.gy = Math.max(-4, Math.min(4, sel.gy + dir));
    if (axis === 'z') sel.gz = Math.max(0, Math.min(5, sel.gz + dir));
    renderBuilderAll();
  }

  function rotateSelectedPart() {
    const sel = builderState.items.find(it => it.id === builderState.selectedId);
    if (!sel) return;
    pushBuilderHistory();
    sel.rot = (sel.rot + 1) % 4;
    renderBuilderAll();
  }

  function deleteSelectedPart() {
    if (!builderState.selectedId) return;
    pushBuilderHistory();
    builderState.items = builderState.items.filter(it => it.id !== builderState.selectedId);
    builderState.selectedId = builderState.items.length ? builderState.items[builderState.items.length - 1].id : null;
    renderBuilderAll();
  }

  function handleBuilderCanvasClick(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 30;
    const U = 28;

    // Pick closest projected primitive centroid
    let bestId = null;
    let bestDist = 42;
    for (const it of builderState.items) {
      const pt = Engine.transformPoint([it.gx * U, it.gy * U, (it.gz + 0.5) * U], builderState.yaw, builderState.pitch, builderState.scale);
      const d = Math.hypot(mx - (cx + pt.sx), my - (cy + pt.sy));
      if (d < bestDist) {
        bestDist = d;
        bestId = it.id;
      }
    }
    if (bestId !== null) {
      builderState.selectedId = bestId;
      renderBuilderAll();
    }
  }

  function loadBuilderPreset(presetName, notify) {
    pushBuilderHistory();
    if (presetName === 'arch') {
      builderState.items = [
        { id: 101, type: 'cube', gx: -1, gy: 0, gz: 0, rot: 0 },
        { id: 102, type: 'cube', gx: 1, gy: 0, gz: 0, rot: 0 },
        { id: 103, type: 'cylinder', gx: -1, gy: 0, gz: 1, rot: 0 },
        { id: 104, type: 'cylinder', gx: 1, gy: 0, gz: 1, rot: 0 },
        { id: 105, type: 'block', gx: 0, gy: 0, gz: 2, rot: 0 },
        { id: 106, type: 'prism', gx: 0, gy: 0, gz: 3, rot: 1 }
      ];
    } else if (presetName === 'tower') {
      builderState.items = [
        { id: 201, type: 'block', gx: 0, gy: -1, gz: 0, rot: 0 },
        { id: 202, type: 'block', gx: 0, gy: 0, gz: 0, rot: 0 },
        { id: 203, type: 'block', gx: 0, gy: 1, gz: 0, rot: 0 },
        { id: 204, type: 'cylinder', gx: 0, gy: 0, gz: 1, rot: 0 },
        { id: 205, type: 'cylinder', gx: 0, gy: 0, gz: 2, rot: 0 },
        { id: 206, type: 'sphere', gx: 0, gy: 0, gz: 3, rot: 0 }
      ];
    } else {
      builderState.items = [
        { id: 301, type: 'cube', gx: -1, gy: -1, gz: 0, rot: 0 },
        { id: 302, type: 'cube', gx: 0, gy: -1, gz: 0, rot: 0 },
        { id: 303, type: 'cube', gx: 1, gy: -1, gz: 0, rot: 0 },
        { id: 304, type: 'cube', gx: -1, gy: 0, gz: 0, rot: 0 },
        { id: 305, type: 'cube', gx: -1, gy: 0, gz: 1, rot: 0 },
        { id: 306, type: 'pyramid', gx: -1, gy: 0, gz: 2, rot: 0 }
      ];
    }
    builderState.selectedId = builderState.items[builderState.items.length - 1].id;
    renderBuilderAll();
    if (notify) showToast('Загружена типовая 3D-конструкция');
  }

  function saveCurrentConstruction() {
    if (builderState.items.length === 0) {
      showToast('Сцена пуста — добавьте хотя бы одну деталь');
      return;
    }
    const idx = appState.savedConstructions.length + 1;
    appState.savedConstructions.unshift({
      name: `Сборка #0${idx} (${builderState.items.length} дет.)`,
      date: `ГОСТ-СБ-0${idx}`,
      items: JSON.parse(JSON.stringify(builderState.items))
    });
    saveState();
    renderSavedConstructionsList();
    addXP(80, 'Конструкция сохранена в архив чертежей');
  }

  function renderSavedConstructionsList() {
    const list = document.getElementById('saved-constructions-list');
    if (!list) return;
    list.innerHTML = appState.savedConstructions.map((sc, idx) => `
      <div class="saved-item">
        <span>${sc.name}</span>
        <button data-load-idx="${idx}">ЗАГРУЗИТЬ</button>
      </div>
    `).join('');

    list.querySelectorAll('[data-load-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sc = appState.savedConstructions[parseInt(btn.dataset.loadIdx, 10)];
        if (sc) {
          pushBuilderHistory();
          builderState.items = JSON.parse(JSON.stringify(sc.items));
          builderState.selectedId = builderState.items.length ? builderState.items[0].id : null;
          renderBuilderAll();
          showToast(`Загружена: ${sc.name}`);
        }
      });
    });
  }

  function renderBuilderAll() {
    if (window.GrafikaBuilder3D) {
      window.GrafikaBuilder3D.renderAll();
      return;
    }
    const canvas = document.getElementById('builder-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Build combined mesh from placed primitives
    const subMeshes = builderState.items.map(it =>
      Models.createBuilderPrimitive(it.type, it.gx, it.gy, it.gz, it.rot, it.id, it.id === builderState.selectedId)
    );
    const merged = Models.mergeMeshes(subMeshes);
    builderState.combinedMesh = merged;

    Engine.renderMesh3D(ctx, merged, {
      cy: canvas.height / 2 + 30,
      yaw: builderState.yaw,
      pitch: builderState.pitch,
      scale: builderState.scale,
      mode: builderState.wireframe ? 'wireframe' : 'solid',
      showGrid: builderState.showGrid,
      showAxes: true,
      gridZ: 0
    });

    // Update top counters & inspector coordinates
    const countEl = document.getElementById('builder-count');
    const selNameEl = document.getElementById('builder-selected-name');
    const selX = document.getElementById('sel-x');
    const selY = document.getElementById('sel-y');
    const selZ = document.getElementById('sel-z');

    if (countEl) countEl.textContent = builderState.items.length;
    const selItem = builderState.items.find(it => it.id === builderState.selectedId);
    if (selItem) {
      if (selNameEl) selNameEl.textContent = PRIMITIVE_NAMES[selItem.type] || selItem.type.toUpperCase();
      if (selX) selX.textContent = selItem.gx;
      if (selY) selY.textContent = selItem.gy;
      if (selZ) selZ.textContent = selItem.gz;
    } else {
      if (selNameEl) selNameEl.textContent = 'НЕТ';
      if (selX) selX.textContent = '0';
      if (selY) selY.textContent = '0';
      if (selZ) selZ.textContent = '0';
    }

    // Update live mini Monge orthographic drawing of the user's custom construction
    const miniCanvas = document.getElementById('builder-mini-ortho');
    if (miniCanvas) {
      Engine.renderMongeEpure(miniCanvas.getContext('2d'), merged, {
        scale: 0.44,
        showHelpers: true,
        showHidden: true
      });
    }
  }

  // ==========================================================================
  // 7. INTERACTIVE STEP-BY-STEP TRAINING LESSONS (MODULE 04)
  // ==========================================================================
  const trainState = {
    lessonIdx: 0,
    stepIdx: 0,
    paramVal: 60
  };

  function initTrainingModule() {
    const navList = document.getElementById('lesson-nav-list');
    if (navList) {
      navList.innerHTML = Models.TRAINING_LESSONS.map((les, idx) => `
        <button class="lesson-nav-item ${idx === 0 ? 'active' : ''}" data-les-idx="${idx}">
          <span class="ln-num">${les.tag}</span>
          <span class="ln-title">${les.title}</span>
        </button>
      `).join('');

      navList.querySelectorAll('.lesson-nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
          selectTrainingLesson(parseInt(btn.dataset.lesIdx, 10));
        });
      });
    }

    const slider = document.getElementById('train-param-slider');
    if (slider) {
      slider.addEventListener('input', () => {
        trainState.paramVal = parseFloat(slider.value);
        renderTrainingCanvas();
      });
    }

    const prevBtn = document.getElementById('train-prev-step');
    const nextBtn = document.getElementById('train-next-step');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (trainState.stepIdx > 0) {
          trainState.stepIdx--;
          updateTrainingUI();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const les = Models.TRAINING_LESSONS[trainState.lessonIdx];
        if (trainState.stepIdx < les.steps.length - 1) {
          trainState.stepIdx++;
          updateTrainingUI();
          if (trainState.stepIdx === les.steps.length - 1) {
            appState.lessonsDone = Math.min(12, appState.lessonsDone + 1);
            addXP(100, `Завершено построение: ${les.title}`);
          }
        } else {
          // Move to next lesson
          const nextLes = (trainState.lessonIdx + 1) % Models.TRAINING_LESSONS.length;
          selectTrainingLesson(nextLes);
        }
      });
    }

    selectTrainingLesson(0);
  }

  function selectTrainingLesson(idx) {
    trainState.lessonIdx = idx;
    trainState.stepIdx = 0;
    const les = Models.TRAINING_LESSONS[idx];
    trainState.paramVal = les.paramDefault;

    document.querySelectorAll('#lesson-nav-list .lesson-nav-item').forEach((b, i) => {
      b.classList.toggle('active', i === idx);
    });

    const slider = document.getElementById('train-param-slider');
    const label = document.getElementById('train-param-label');
    if (slider) {
      slider.min = les.paramMin;
      slider.max = les.paramMax;
      slider.value = les.paramDefault;
    }
    if (label) label.textContent = les.paramLabel;

    updateTrainingUI();
  }

  function updateTrainingUI() {
    const les = Models.TRAINING_LESSONS[trainState.lessonIdx];
    const step = les.steps[trainState.stepIdx];

    document.getElementById('train-lesson-tag').textContent = les.tag;
    document.getElementById('train-lesson-title').textContent = les.title;
    document.getElementById('train-step-num').textContent = trainState.stepIdx + 1;
    document.getElementById('train-step-total').textContent = les.steps.length;
    document.getElementById('train-step-heading').textContent = step.heading;
    document.getElementById('train-step-body').textContent = step.body;

    renderTrainingCanvas();
  }

  function renderTrainingCanvas() {
    const canvas = document.getElementById('training-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Millimeter grid
    ctx.strokeStyle = 'rgba(138, 98, 70, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 25; x < w; x += 25) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 25; y < h; y += 25) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const les = Models.TRAINING_LESSONS[trainState.lessonIdx];
    const step = trainState.stepIdx;
    const R = trainState.paramVal;

    if (les.id === 'fillet') {
      // External Tangent Arc (Fillet) between two circles O1 and O2
      const O1 = { x: 260, y: 265, r: 58 };
      const O2 = { x: 500, y: 265, r: 44 };

      // Base circles O1, O2
      ctx.strokeStyle = '#40352D';
      ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.arc(O1.x, O1.y, O1.r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(O2.x, O2.y, O2.r, 0, Math.PI * 2); ctx.stroke();

      // Centers
      ctx.fillStyle = '#40352D';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('O₁ (R₁=58)', O1.x - 34, O1.y + 22);
      ctx.fillText('O₂ (R₂=44)', O2.x - 34, O2.y + 22);

      // Compute exact intersection O3 of circle(O1, R1+R) and circle(O2, R2+R)
      const rA = O1.r + R;
      const rB = O2.r + R;
      const d = O2.x - O1.x;
      const a = (rA * rA - rB * rB + d * d) / (2 * d);
      const hSq = Math.max(0, rA * rA - a * a);
      const O3 = { x: O1.x + a, y: O1.y - Math.sqrt(hSq) };

      const angO1ToO3 = Math.atan2(O3.y - O1.y, O3.x - O1.x);
      const angO2ToO3 = Math.atan2(O3.y - O2.y, O3.x - O2.x);

      if (step >= 1) {
        // Auxiliary construction arcs (R1+R) and (R2+R) centered around their true intersection O3
        ctx.save();
        ctx.strokeStyle = '#BD8D65';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(O1.x, O1.y, rA, angO1ToO3 - 0.35, angO1ToO3 + 0.35); ctx.stroke();
        ctx.beginPath(); ctx.arc(O2.x, O2.y, rB, angO2ToO3 - 0.35, angO2ToO3 + 0.35); ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#8A6246';
        ctx.beginPath(); ctx.arc(O3.x, O3.y, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillText(`O₃ (R=${Math.round(R)})`, O3.x - 36, O3.y - 14);
      }

      // Tangency points K1 and K2
      const ang1 = Math.atan2(O1.y - O3.y, O1.x - O3.x);
      const ang2 = Math.atan2(O2.y - O3.y, O2.x - O3.x);
      const K1 = { x: O3.x + R * Math.cos(ang1), y: O3.y + R * Math.sin(ang1) };
      const K2 = { x: O3.x + R * Math.cos(ang2), y: O3.y + R * Math.sin(ang2) };

      if (step >= 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(138, 98, 70, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(O3.x, O3.y); ctx.lineTo(O1.x, O1.y);
        ctx.moveTo(O3.x, O3.y); ctx.lineTo(O2.x, O2.y);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#5B7F58';
        ctx.beginPath(); ctx.arc(K1.x, K1.y, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(K2.x, K2.y, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillText('K₁', K1.x - 24, K1.y - 8);
        ctx.fillText('K₂', K2.x + 12, K2.y - 8);
      }

      if (step >= 3) {
        // Final thick tangent fillet arc from K2 to K1
        ctx.save();
        ctx.strokeStyle = '#8A6246';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(O3.x, O3.y, R, ang2, ang1);
        ctx.stroke();
        ctx.restore();
      }
    } else if (les.id === 'monge') {
      // Step-by-step Monge Epure construction
      const ox = 390, oy = 195;
      const W = 110, H = 75, Y = R; // groove depth

      // Axes
      ctx.strokeStyle = 'rgba(138, 98, 70, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(40, oy); ctx.lineTo(w - 40, oy);
      ctx.moveTo(ox, 20); ctx.lineTo(ox, h - 20);
      ctx.stroke();

      // Step 1: Front view V
      const vx = ox - 150, vy = oy - 25;
      ctx.strokeStyle = '#40352D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(vx - W, vy);
      ctx.lineTo(vx, vy);
      ctx.lineTo(vx, vy - H);
      ctx.lineTo(vx - 35, vy - H);
      ctx.lineTo(vx - 35, vy - H + 30);
      ctx.lineTo(vx - W + 35, vy - H + 30);
      ctx.lineTo(vx - W + 35, vy - H);
      ctx.lineTo(vx - W, vy - H);
      ctx.closePath();
      ctx.stroke();

      if (step >= 1) {
        // Projection lines down to H and Top View
        const hy = oy + 30;
        ctx.save();
        ctx.strokeStyle = 'rgba(138, 98, 70, 0.35)';
        ctx.setLineDash([4, 4]);
        for (const xOff of [-W, -W + 35, -35, 0]) {
          ctx.beginPath(); ctx.moveTo(vx + xOff, vy); ctx.lineTo(vx + xOff, hy + Y); ctx.stroke();
        }
        ctx.restore();

        ctx.strokeStyle = '#40352D';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(vx - W, hy, W, Y);
        ctx.beginPath();
        ctx.moveTo(vx - W + 35, hy); ctx.lineTo(vx - W + 35, hy + Y);
        ctx.moveTo(vx - 35, hy); ctx.lineTo(vx - 35, hy + Y);
        ctx.stroke();
      }

      if (step >= 2) {
        // 45 degree bisector & horizontal rays
        ctx.strokeStyle = '#BD8D65';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + 165, oy + 165); ctx.stroke();

        const hy = oy + 30;
        ctx.save();
        ctx.strokeStyle = 'rgba(189, 141, 101, 0.5)';
        ctx.setLineDash([4, 4]);
        for (const yVal of [hy, hy + Y]) {
          const d = yVal - oy;
          ctx.beginPath();
          ctx.moveTo(vx, yVal);
          ctx.lineTo(ox + d, yVal);
          ctx.lineTo(ox + d, vy - H);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (step >= 3) {
        // Left View W with dashed hidden groove line
        const wx = ox + 30;
        ctx.strokeStyle = '#40352D';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(wx, vy - H, Y, H);

        ctx.save();
        ctx.strokeStyle = '#8A6246';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        ctx.moveTo(wx, vy - H + 30);
        ctx.lineTo(wx + Y, vy - H + 30);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Isometric Axes (120 deg) & Isometric Oval Construction
      const cx = w / 2, cy = h / 2 - 15;
      const cos30 = Math.cos(Math.PI / 6);
      const sin30 = 0.5;

      // Step 1: 120 deg axes
      ctx.strokeStyle = 'rgba(138, 98, 70, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 140); ctx.lineTo(cx, cy + 140); // Z
      ctx.moveTo(cx - 160 * cos30, cy - 160 * sin30); ctx.lineTo(cx + 160 * cos30, cy + 160 * sin30); // X
      ctx.moveTo(cx + 160 * cos30, cy - 160 * sin30); ctx.lineTo(cx - 160 * cos30, cy + 160 * sin30); // Y
      ctx.stroke();

      // Isometric rhombus corners
      const A = { x: cx - R * 2 * cos30, y: cy };
      const C = { x: cx + R * 2 * cos30, y: cy };
      const B = { x: cx, y: cy - R };
      const D = { x: cx, y: cy + R };

      if (step >= 1) {
        ctx.strokeStyle = '#887A6E';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
        ctx.lineTo(C.x, C.y); ctx.lineTo(D.x, D.y);
        ctx.closePath();
        ctx.stroke();
      }

      if (step >= 2) {
        // Four-center oval construction rays from B and D
        const m1 = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
        const m2 = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };
        const m3 = { x: (A.x + D.x) / 2, y: (A.y + D.y) / 2 };
        const m4 = { x: (D.x + C.x) / 2, y: (D.y + C.y) / 2 };

        ctx.save();
        ctx.strokeStyle = '#BD8D65';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(D.x, D.y); ctx.lineTo(m1.x, m1.y);
        ctx.moveTo(D.x, D.y); ctx.lineTo(m2.x, m2.y);
        ctx.moveTo(B.x, B.y); ctx.lineTo(m3.x, m3.y);
        ctx.moveTo(B.x, B.y); ctx.lineTo(m4.x, m4.y);
        ctx.stroke();
        ctx.restore();
      }

      if (step >= 3) {
        // Draw smooth isometric oval and cylinder extruded body
        const rx = R * Math.sqrt(1.5);
        const ry = R * Math.sqrt(0.5);
        ctx.save();
        ctx.strokeStyle = '#40352D';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Extruded bottom cylinder contour
        const hCyl = 75;
        ctx.beginPath();
        ctx.ellipse(cx, cy + hCyl, rx, ry, 0, 0, Math.PI);
        ctx.moveTo(cx - rx, cy); ctx.lineTo(cx - rx, cy + hCyl);
        ctx.moveTo(cx + rx, cy); ctx.lineTo(cx + rx, cy + hCyl);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // ==========================================================================
  // 8. SPATIAL REASONING CHALLENGES & LOCKED TESTING ENGINE (MODULE 05)
  // ==========================================================================
  const CHAL_TEST_KEY = 'challenges:gost_v1';
  const chalState = {
    idx: 0,
    yaw: -0.68,
    pitch: 0.50,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    currentMesh: null,
    finished: false,
    completedAt: '',
    resultSaved: false,
    answers: {} // { [chalId]: { selected: number[], checked: boolean, isCorrect: boolean } }
  };

  function getChalAnswer(chalId) {
    if (!chalState.answers[chalId]) {
      chalState.answers[chalId] = { selected: [], checked: false, isCorrect: false };
    }
    return chalState.answers[chalId];
  }

  function restoreCompletedChallengesIfAny() {
    if (!window.GrafikaAuth || !window.GrafikaAuth.getCompletedTest) return false;
    const saved = window.GrafikaAuth.getCompletedTest(CHAL_TEST_KEY);
    if (!saved || !saved.locked) return false;
    chalState.finished = true;
    chalState.resultSaved = true;
    chalState.completedAt = saved.completedAt || '';
    chalState.answers = {};
    Models.CHALLENGES.forEach(c => {
      const picked = (saved.answers && Array.isArray(saved.answers[c.id])) ? saved.answers[c.id].slice() : [];
      const expected = (c.correctOptions || [0]).slice().sort((a, b) => a - b);
      const sortedPicked = picked.slice().sort((a, b) => a - b);
      const ok = expected.length === sortedPicked.length && expected.every((v, i) => v === sortedPicked[i]);
      chalState.answers[c.id] = { selected: picked, checked: true, isCorrect: ok };
    });
    return true;
  }

  function updateChallengeHUD() {
    const total = Models.CHALLENGES.length;
    let answeredCnt = 0, correctCnt = 0, wrongCnt = 0, score = 0;
    Models.CHALLENGES.forEach(c => {
      const a = chalState.answers[c.id];
      if (a && a.selected && a.selected.length > 0) answeredCnt++;
      if (chalState.finished && a && a.checked) {
        if (a.isCorrect) { correctCnt++; score += c.xp; }
        else wrongCnt++;
      }
    });
    const setEl = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setEl('chal-correct-cnt', chalState.finished ? correctCnt : 0);
    setEl('chal-wrong-cnt', chalState.finished ? wrongCnt : 0);
    setEl('chal-score', chalState.finished ? score : 0);
    setEl('chal-index', `${chalState.idx + 1} / ${total}`);

    const fill = document.getElementById('chal-progress-fill');
    if (fill) {
      const pct = chalState.finished ? 100 : Math.round((answeredCnt / total) * 100);
      fill.style.width = `${Math.max(8, pct)}%`;
    }

    const finishBtn = document.getElementById('chal-finish-btn');
    if (finishBtn) {
      if (chalState.finished) {
        finishBtn.disabled = true;
        finishBtn.textContent = 'Тест завершён ✓';
      } else {
        const allAnswered = answeredCnt === total;
        finishBtn.disabled = !allAnswered;
        finishBtn.textContent = allAnswered ? 'Завершить тест ✓' : `Завершить тест (${answeredCnt} / ${total})`;
      }
    }

    const dots = document.getElementById('chal-nav-dots');
    if (dots) {
      dots.innerHTML = Models.CHALLENGES.map((c, i) => {
        const a = chalState.answers[c.id];
        let cls = i === chalState.idx ? 'is-current' : '';
        if (chalState.finished && a) {
          cls += a.isCorrect ? ' is-ok' : ' is-err';
        } else if (a && a.selected && a.selected.length > 0 && i !== chalState.idx) {
          cls += ' is-selected-dot';
        }
        return `<button type="button" class="chal-dot-btn ${cls.trim()}" data-chal-jump="${i}" title="Вопрос ${i + 1}">${i + 1}</button>`;
      }).join('');
      dots.querySelectorAll('[data-chal-jump]').forEach(btn => {
        btn.addEventListener('click', () => {
          chalState.idx = parseInt(btn.dataset.chalJump, 10);
          renderCurrentChallenge();
        });
      });
    }
    return { total, answeredCnt, correctCnt, wrongCnt, score };
  }

  function renderChallengesSummaryCard() {
    const summary = document.getElementById('chal-summary-card');
    if (!summary) return;
    if (!chalState.finished) {
      summary.style.display = 'none';
      return;
    }
    const { total, correctCnt, wrongCnt, score } = updateChallengeHUD();
    const pct = Math.round((correctCnt / total) * 100);
    const topicsToReview = Models.CHALLENGES
      .filter(c => !(chalState.answers[c.id] && chalState.answers[c.id].isCorrect))
      .map(c => c.topic);

    summary.style.display = 'block';
    summary.innerHTML = `
      <div class="test-locked-banner">
        <span>✓ Тест завершён и зафиксирован • Изменение ответов заблокировано</span>
        <span class="mono-muted">${chalState.completedAt || ''}</span>
      </div>
      <div class="chal-summary-head">
        <div>
          <span class="tech-badge auth-theme-badge">ИТОГОВЫЙ РЕЗУЛЬТАТ</span>
          <h3 style="margin:8px 0 4px;">Результат: <span class="accent-cyan">${pct}%</span></h3>
          <p class="mono-muted" style="margin:0;">Правильные ответы подсвечены зелёным ниже. Вы можете просматривать любой вопрос (1–${total}) в режиме чтения.</p>
        </div>
        <div class="chal-summary-kpis">
          <div class="tch-mini-kpi"><strong style="color:#16A34A;">${correctCnt} / ${total}</strong><span>Правильно</span></div>
          <div class="tch-mini-kpi"><strong style="color:#DC2626;">${wrongCnt}</strong><span>Ошибок</span></div>
          <div class="tch-mini-kpi"><strong class="accent-cyan">+${score}</strong><span>Баллов</span></div>
        </div>
      </div>

      ${topicsToReview.length ? `
        <div class="chal-review-topics-box">
          <strong>Темы, которые рекомендуется повторить:</strong>
          <ul>${topicsToReview.map(t => `<li>${t}</li>`).join('')}</ul>
        </div>
      ` : `<div class="chal-review-topics-box is-perfect"><strong>Отличный результат!</strong> Все задания по чтению чертежей ГОСТ выполнены безошибочно.</div>`}

      <div class="chal-summary-breakdown">
        ${Models.CHALLENGES.map((c, idx) => {
          const a = chalState.answers[c.id];
          const ok = a && a.isCorrect;
          return `
            <div class="chal-break-row ${ok ? 'is-ok' : 'is-err'}">
              <div>
                <strong>#${idx + 1}. ${c.topic}</strong>
                <div class="mono-muted" style="font-size:12.5px;margin-top:2px;">${c.explanation}</div>
              </div>
              <span class="status-chip ${ok ? 'done' : 'warn'}">${ok ? 'Верно' : 'Ошибка'}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function finishChallengesTest() {
    // Hard logic guard: NEVER allow re-submitting a completed test
    if (chalState.finished) return;

    const total = Models.CHALLENGES.length;
    const unanswered = Models.CHALLENGES.filter(c => {
      const a = chalState.answers[c.id];
      return !a || !a.selected || a.selected.length === 0;
    });
    if (unanswered.length > 0) {
      showToast(`Ответьте на все вопросы перед завершением теста (осталось: ${unanswered.length}).`);
      return;
    }

    let correctCnt = 0, wrongCnt = 0, score = 0;
    const savedAnswers = {};
    const savedCorrect = {};
    Models.CHALLENGES.forEach(c => {
      const a = getChalAnswer(c.id);
      const expected = (c.correctOptions || [0]).slice().sort((x, y) => x - y);
      const picked = (a.selected || []).slice().sort((x, y) => x - y);
      const ok = expected.length === picked.length && expected.every((v, i) => v === picked[i]);
      a.checked = true;
      a.isCorrect = ok;
      savedAnswers[c.id] = picked;
      savedCorrect[c.id] = expected;
      if (ok) { correctCnt++; score += c.xp; }
      else wrongCnt++;
    });

    chalState.finished = true;
    chalState.completedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const pct = Math.round((correctCnt / total) * 100);
    const maxScore = Models.CHALLENGES.reduce((s, c) => s + c.xp, 0);

    // Permanently lock & persist completed test across reloads
    if (window.GrafikaAuth && window.GrafikaAuth.saveCompletedTest) {
      window.GrafikaAuth.saveCompletedTest(CHAL_TEST_KEY, {
        answers: savedAnswers,
        correctAnswers: savedCorrect,
        correctCount: correctCnt,
        wrongCount: wrongCnt,
        totalCount: total,
        score,
        pct,
        completedAt: chalState.completedAt
      });
    }

    // Save result once to student account & server (if authenticated student)
    const isGuest = window.GrafikaIsGuest && window.GrafikaIsGuest();
    const user = (!isGuest && window.GrafikaAuth && window.GrafikaAuth.isServerVerified())
      ? window.GrafikaAuth.getCurrentUser()
      : null;

    if (user && user.role === 'student' && !chalState.resultSaved) {
      chalState.resultSaved = true;
      if (score > 0) addXP(score, `Тест «Испытания» завершён (${correctCnt}/${total})`);
      const freshUser = window.GrafikaAuth.getCurrentUser() || user;
      const nowDate = new Date().toISOString().slice(0, 10);
      if (!Array.isArray(freshUser.gradesHistory)) freshUser.gradesHistory = [];
      freshUser.gradesHistory.unshift({
        id: 'chal_test_' + Date.now(),
        title: `Тест «Испытания по чтению чертежей» (${correctCnt}/${total})`,
        topic: 'Испытания ГОСТ',
        date: nowDate,
        resultPct: pct,
        score: pct,
        pointsEarned: score
      });
      freshUser.lastActivity = chalState.completedAt;
      window.GrafikaAuth.saveCurrentUser(freshUser);
      if (window.GrafikaApi && window.GrafikaApi.submitStudentWork) {
        window.GrafikaApi.submitStudentWork({
          lessonId: 'challenges-gost',
          topic: 'Испытания по чтению чертежей ГОСТ',
          taskTitle: `Итоговый тест «Испытания» (${correctCnt} из ${total})`,
          autoScore: pct,
          workSummary: `Правильных ответов: ${correctCnt} из ${total} (${pct}%). Набрано баллов: ${score} из ${maxScore}.`,
          errors: Models.CHALLENGES
            .filter(c => !(chalState.answers[c.id] && chalState.answers[c.id].isCorrect))
            .map(c => `Повторить тему: ${c.topic}`)
        }).catch(() => {});
      }
    }

    renderCurrentChallenge();
    const summaryEl = document.getElementById('chal-summary-card');
    if (summaryEl) summaryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function initChallengesModule() {
    const prevBtn = document.getElementById('chal-prev-btn');
    const nextBtn = document.getElementById('chal-next-btn');
    const finishBtn = document.getElementById('chal-finish-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (chalState.idx > 0) {
          chalState.idx--;
          renderCurrentChallenge();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (chalState.idx < Models.CHALLENGES.length - 1) {
          chalState.idx++;
          renderCurrentChallenge();
        }
      });
    }
    if (finishBtn) {
      finishBtn.addEventListener('click', finishChallengesTest);
    }

    document.querySelectorAll('[data-chal-cam]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-chal-cam]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const preset = btn.dataset.chalCam;
        if (preset === 'front') { chalState.yaw = 0; chalState.pitch = 0; }
        else if (preset === 'top') { chalState.yaw = 0; chalState.pitch = Math.PI / 2 - 0.01; }
        else if (preset === 'left') { chalState.yaw = Math.PI / 2; chalState.pitch = 0; }
        else { chalState.yaw = -0.68; chalState.pitch = 0.50; }
        renderChallenge3DOnly();
      });
    });

    const c3d = document.getElementById('challenge-3d-canvas');
    if (c3d) {
      c3d.addEventListener('mousedown', (e) => {
        chalState.isDragging = true;
        chalState.lastX = e.clientX;
        chalState.lastY = e.clientY;
      });
      window.addEventListener('mousemove', (e) => {
        if (!chalState.isDragging) return;
        const dx = e.clientX - chalState.lastX;
        const dy = e.clientY - chalState.lastY;
        chalState.lastX = e.clientX;
        chalState.lastY = e.clientY;
        chalState.yaw += dx * 0.009;
        chalState.pitch = Math.max(-1.2, Math.min(1.4, chalState.pitch + dy * 0.009));
        renderChallenge3DOnly();
      });
      window.addEventListener('mouseup', () => {
        chalState.isDragging = false;
      });
    }

    window.addEventListener('grafika:themechange', () => {
      renderCurrentChallenge();
    });

    restoreCompletedChallengesIfAny();
    renderCurrentChallenge();
  }

  function renderChallenge3DOnly() {
    const c3d = document.getElementById('challenge-3d-canvas');
    if (!c3d || !chalState.currentMesh) return;
    Engine.renderMesh3D(c3d.getContext('2d'), chalState.currentMesh, {
      yaw: chalState.yaw,
      pitch: chalState.pitch,
      scale: 1.65,
      mode: 'solid',
      showAxes: true,
      showHiddenEdges: false
    });
  }

  function renderCurrentChallenge() {
    if (!chalState.finished) restoreCompletedChallengesIfAny();

    const chal = Models.CHALLENGES[chalState.idx];
    const ans = getChalAnswer(chal.id);
    chalState.currentMesh = Models.PROJECTION_MODELS[chal.modelIdx].build();

    document.getElementById('chal-category').textContent = chal.category;
    document.getElementById('chal-xp-reward').textContent = `+${chal.xp} PTS`;
    document.getElementById('chal-question').textContent = chal.question;

    const prevBtn = document.getElementById('chal-prev-btn');
    const nextBtn = document.getElementById('chal-next-btn');
    if (prevBtn) prevBtn.disabled = chalState.idx === 0;
    if (nextBtn) nextBtn.disabled = chalState.idx === Models.CHALLENGES.length - 1;

    const activeLayout = document.getElementById('chal-active-layout');
    if (activeLayout) activeLayout.classList.toggle('test-locked', chalState.finished);

    updateChallengeHUD();
    renderChallengesSummaryCard();
    renderChallenge3DOnly();

    const refStrip = document.getElementById('chal-ref-views-strip');
    if (refStrip) {
      refStrip.style.display = chal.type === 'multi_text' ? 'grid' : 'none';
      if (chal.type === 'multi_text') {
        const cf = document.getElementById('chal-ref-front');
        const ct = document.getElementById('chal-ref-top');
        const cl = document.getElementById('chal-ref-left');
        if (cf) Engine.renderOrthoView(cf.getContext('2d'), chalState.currentMesh, 'front', { scale: 0.72, showHidden: true, showAxes: true, showDims: false });
        if (ct) Engine.renderOrthoView(ct.getContext('2d'), chalState.currentMesh, 'top', { scale: 0.72, showHidden: true, showAxes: true, showDims: false });
        if (cl) Engine.renderOrthoView(cl.getContext('2d'), chalState.currentMesh, 'left', { scale: 0.72, showHidden: true, showAxes: true, showDims: false });
      }
    }

    const grid = document.getElementById('chal-options-grid');
    const optTitle = document.getElementById('chal-options-title');
    if (!grid) return;

    const letters = ['A', 'B', 'C', 'D'];
    const isMulti = chal.type === 'multi_text';
    const isLocked = chalState.finished;
    grid.classList.toggle('is-text-options', isMulti);

    if (optTitle) {
      optTitle.textContent = isLocked
        ? 'РЕЗУЛЬТАТ ВОПРОСА (ОТВЕТЫ ЗАБЛОКИРОВАНЫ)'
        : (isMulti ? 'ВЫБЕРИТЕ ВСЕ ВЕРНЫЕ ВАРИАНТЫ (НЕСКОЛЬКО ОТВЕТОВ)' : 'ВЫБЕРИТЕ ВЕРНЫЙ ЧЕРТЁЖ ПО ГОСТ (A, B, C, D)');
    }

    if (isMulti) {
      grid.innerHTML = chal.textOptions.map((txt, i) => {
        const isSel = ans.selected.includes(i);
        const isRight = chal.correctOptions.includes(i);
        let stateCls = (!isLocked && isSel) ? 'is-selected' : '';
        let tagHtml = '';
        if (isLocked) {
          stateCls += ' test-opt-locked';
          if (isRight) {
            stateCls += ' correct test-opt-correct';
            tagHtml = `<span class="test-opt-tag is-ok">${isSel ? '✓ Верно' : '✓ Правильный ответ'}</span>`;
          } else if (isSel && !isRight) {
            stateCls += ' wrong test-opt-wrong';
            tagHtml = `<span class="test-opt-tag is-err">✕ Ваш выбор</span>`;
          }
        }
        return `
          <button type="button" class="chal-opt-btn chal-text-opt ${stateCls}" data-opt-idx="${i}" ${isLocked ? 'disabled aria-disabled="true"' : ''}>
            <span class="chal-check-box">${isSel ? '✓' : ''}</span>
            <span class="chal-opt-label">${letters[i]}.</span>
            <span class="chal-opt-txt">${txt}</span>
            ${tagHtml}
          </button>
        `;
      }).join('');
    } else {
      grid.innerHTML = letters.map((L, i) => {
        const isSel = ans.selected.includes(i);
        const isRight = chal.correctOptions.includes(i);
        let stateCls = (!isLocked && isSel) ? 'is-selected' : '';
        let tagHtml = '';
        if (isLocked) {
          stateCls += ' test-opt-locked';
          if (isRight) {
            stateCls += ' correct test-opt-correct';
            tagHtml = `<span class="test-opt-tag is-ok">${isSel ? '✓ Верно' : '✓ Правильный'}</span>`;
          } else if (isSel && !isRight) {
            stateCls += ' wrong test-opt-wrong';
            tagHtml = `<span class="test-opt-tag is-err">✕ Ошибка</span>`;
          }
        }
        return `
          <button type="button" class="chal-opt-btn ${stateCls}" data-opt-idx="${i}" ${isLocked ? 'disabled aria-disabled="true"' : ''}>
            <div style="display:flex;align-items:center;justify-content:space-between;width:100%;margin-bottom:6px;">
              <span class="chal-opt-label">ВАРИАНТ ${L}</span>
              ${tagHtml}
            </div>
            <canvas id="chal-opt-canvas-${i}" width="280" height="190"></canvas>
          </button>
        `;
      }).join('');

      const distractors = [
        { view: chal.targetView, mut: 'swap-hidden' },
        { view: chal.targetView === 'top' ? 'front' : 'top', mut: null },
        { view: chal.targetView, mut: 'drop-inner' }
      ];
      let dPtr = 0;

      letters.forEach((_, i) => {
        const c = document.getElementById(`chal-opt-canvas-${i}`);
        if (!c) return;
        if (chal.correctOptions.includes(i)) {
          Engine.renderOrthoView(c.getContext('2d'), chalState.currentMesh, chal.targetView, {
            scale: 1.25, showHidden: true, showAxes: true, showDims: true
          });
        } else {
          const d = distractors[dPtr++];
          Engine.renderOrthoView(c.getContext('2d'), chalState.currentMesh, d.view, {
            scale: 1.25, showHidden: true, showAxes: true, showDims: true, variantMutation: d.mut
          });
        }
      });
    }

    const fb = document.getElementById('chal-feedback-text');
    if (fb) {
      if (isLocked) {
        fb.innerHTML = ans.isCorrect
          ? `<div class="test-q-explain"><strong style="color:#16A34A;">✓ ВЕРНО!</strong> ${chal.explanation}</div>`
          : `<div class="test-q-explain is-err"><strong style="color:#DC2626;">✕ НЕВЕРНО.</strong> ${chal.explanation}</div>`;
      } else {
        fb.textContent = isMulti
          ? 'Выберите один или несколько вариантов. Вы можете менять выбор до нажатия «Завершить тест».'
          : 'Выберите вариант чертежа. Вы можете менять выбор до нажатия «Завершить тест».';
      }
    }

    if (!isLocked) {
      grid.querySelectorAll('.chal-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (chalState.finished) return;
          const picked = parseInt(btn.dataset.optIdx, 10);
          if (isMulti) {
            const pos = ans.selected.indexOf(picked);
            if (pos === -1) ans.selected.push(picked);
            else ans.selected.splice(pos, 1);
          } else {
            ans.selected = [picked];
          }
          renderCurrentChallenge();
        });
      });
    }

    if (window.GrafikaInfographics && window.GrafikaInfographics.renderInto) {
      window.GrafikaInfographics.renderInto('chal-infographics-mount', { compact: true });
    }
  }

  // ==========================================================================
  // 9. PROGRESS & COMPETENCY RADAR (MODULE 06)
  // ==========================================================================
  function initProgressModule() {
    const resetBtn = document.getElementById('reset-progress-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        localStorage.removeItem('grafika_lab_state_v1');
        appState = JSON.parse(JSON.stringify(defaultState));
        updateDashboardHeaderUI();
        renderProgressPage();
        showToast('Прогресс сброшен к базовым параметрам');
      });
    }
    renderProgressPage();
  }

  function renderProgressPage() {
    // Full achievements grid
    const achGrid = document.getElementById('full-ach-grid');
    if (achGrid) {
      achGrid.innerHTML = Models.ACHIEVEMENTS.map(a => `
        <div class="ach-item" style="opacity: ${a.unlocked || appState.xp > 1600 ? 1 : 0.55}">
          <span class="ach-icon">${a.icon}</span>
          <span class="ach-name">${a.name}</span>
          <span class="ach-sub">${a.sub}</span>
        </div>
      `).join('');
    }

    // Draw Competency Radar Chart
    const canvas = document.getElementById('progress-radar-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2 + 6;
    const R = 115;
    ctx.clearRect(0, 0, w, h);

    const labels = [
      'Геометрия',
      'Проекции V/H/W',
      'Изометрия 3D',
      'Чтение чертежей',
      'ГОСТ Размеры',
      'Сборка узлов'
    ];
    const values = [0.92, 0.88, 0.85, 0.78, 0.82, 0.74];

    // Draw concentric hex webs
    for (let ring = 1; ring <= 4; ring++) {
      const r = (R * ring) / 4;
      ctx.strokeStyle = ring === 4 ? 'rgba(138, 98, 70, 0.45)' : 'rgba(138, 98, 70, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 - Math.PI / 2;
        const px = cx + r * Math.cos(ang);
        const py = cy + r * Math.sin(ang);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Spokes & labels
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#40352D';
    ctx.textAlign = 'center';
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 - Math.PI / 2;
      const px = cx + R * Math.cos(ang);
      const py = cy + R * Math.sin(ang);
      ctx.strokeStyle = 'rgba(138, 98, 70, 0.22)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      const lx = cx + (R + 34) * Math.cos(ang);
      const ly = cy + (R + 22) * Math.sin(ang);
      ctx.fillText(labels[i], lx, ly + 4);
    }

    // Data polygon (theme-aware)
    const tcRadar = (window.GrafikaAlbumAndTheme && window.GrafikaAlbumAndTheme.getActiveTheme)
      ? window.GrafikaAlbumAndTheme.getActiveTheme().canvas
      : { meshPrimary: '#E3D0BA', inkAccent: '#B49779' };
    ctx.fillStyle = tcRadar.meshPrimary + '66';
    ctx.strokeStyle = tcRadar.inkAccent || '#B49779';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 - Math.PI / 2;
      const r = R * values[i];
      const px = cx + r * Math.cos(ang);
      const py = cy + r * Math.sin(ang);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // ==========================================================================
  // 8. SCROLL-REVEAL ANIMATIONS & REDUCED MOTION PREFERENCE
  // ==========================================================================
  function initMotionAndReveal() {
    const toggle = document.getElementById('toggle-reduced-motion');
    const saved = localStorage.getItem('grafika_reduced_motion') === '1';
    if (saved) {
      document.documentElement.classList.add('reduced-motion');
      if (toggle) toggle.checked = true;
    }
    if (toggle) {
      toggle.addEventListener('change', () => {
        document.documentElement.classList.toggle('reduced-motion', toggle.checked);
        localStorage.setItem('grafika_reduced_motion', toggle.checked ? '1' : '0');
        showToast(toggle.checked ? 'Анимации интерфейса уменьшены' : 'Плавные анимации включены');
      });
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.dash-card, .reveal-on-scroll, .figure-card, .store-card').forEach(el => {
        el.classList.add('reveal-ready');
        observer.observe(el);
      });
    }
  }

  // ==========================================================================
  // 8B. AXONOMETRY & ISOMETRIC AXES INTERACTIVE MODULE
  // ==========================================================================
  let activeAxoTab = 'iso';

  function renderAxonometryStage(tabId) {
    if (tabId) activeAxoTab = tabId;
    const stage = document.getElementById('axo-svg-stage');
    const cap = document.getElementById('axo-caption');
    if (!stage) return;

    document.querySelectorAll('#view-axonometry [data-axo-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.axoMode === activeAxoTab);
    });

    const isDark = document.documentElement.getAttribute('data-mode') === 'dark';
    const ink = isDark ? '#F5F5F7' : '#18181B';
    const muted = isDark ? '#9CA3AF' : '#64748B';
    const grid = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
    const gold = '#D4AF37';
    const red = '#EF4444';
    const green = '#10B981';
    const blue = '#38BDF8';
    const faceTop = isDark ? 'rgba(212,175,55,0.22)' : 'rgba(212,175,55,0.25)';
    const faceLeft = isDark ? 'rgba(56,189,248,0.16)' : 'rgba(56,189,248,0.18)';
    const faceRight = isDark ? 'rgba(16,185,129,0.16)' : 'rgba(16,185,129,0.18)';

    if (activeAxoTab === 'iso') {
      stage.innerHTML = `
        <svg viewBox="0 0 640 360" width="100%" height="360" role="img" aria-label="Изометрические оси 120 градусов">
          <defs>
            <pattern id="axoGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${grid}" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="640" height="360" fill="url(#axoGrid)" rx="12"/>
          <!-- Horizontal reference line -->
          <line x1="90" y1="205" x2="550" y2="205" stroke="${muted}" stroke-width="1.2" stroke-dasharray="6 5"/>
          <text x="530" y="198" fill="${muted}" font-size="11" font-family="JetBrains Mono, monospace">ГОРИЗОНТ</text>
          <!-- Axis Z (vertical) -->
          <line x1="320" y1="205" x2="320" y2="42" stroke="${blue}" stroke-width="3" stroke-linecap="round"/>
          <polygon points="320,34 314,48 326,48" fill="${blue}"/>
          <text x="332" y="48" fill="${blue}" font-size="16" font-weight="800" font-family="Space Grotesk, sans-serif">Z (высота, k = 1)</text>
          <!-- Axis X (30 deg down-left) -->
          <line x1="320" y1="205" x2="155" y2="300" stroke="${red}" stroke-width="3" stroke-linecap="round"/>
          <polygon points="148,304 162,302 156,291" fill="${red}"/>
          <text x="86" y="324" fill="${red}" font-size="15" font-weight="800" font-family="Space Grotesk, sans-serif">X (длина, k = 1)</text>
          <!-- Axis Y (30 deg down-right) -->
          <line x1="320" y1="205" x2="485" y2="300" stroke="${green}" stroke-width="3" stroke-linecap="round"/>
          <polygon points="492,304 484,291 478,302" fill="${green}"/>
          <text x="456" y="324" fill="${green}" font-size="15" font-weight="800" font-family="Space Grotesk, sans-serif">Y (глубина, k = 1)</text>
          <!-- Origin -->
          <circle cx="320" cy="205" r="5" fill="${gold}" stroke="${ink}" stroke-width="1.5"/>
          <text x="328" y="224" fill="${ink}" font-size="13" font-weight="700">O</text>
          <!-- Angle arcs -->
          <path d="M 248 205 A 72 72 0 0 0 258 241" fill="none" stroke="${gold}" stroke-width="2"/>
          <text x="218" y="228" fill="${gold}" font-size="13" font-weight="700">30°</text>
          <path d="M 392 205 A 72 72 0 0 1 382 241" fill="none" stroke="${gold}" stroke-width="2"/>
          <text x="396" y="228" fill="${gold}" font-size="13" font-weight="700">30°</text>
          <path d="M 320 140 A 65 65 0 0 0 264 237" fill="none" stroke="${muted}" stroke-width="1.4" stroke-dasharray="4 3"/>
          <text x="242" y="152" fill="${ink}" font-size="13" font-weight="700">120°</text>
          <path d="M 320 140 A 65 65 0 0 1 376 237" fill="none" stroke="${muted}" stroke-width="1.4" stroke-dasharray="4 3"/>
          <text x="372" y="152" fill="${ink}" font-size="13" font-weight="700">120°</text>
          <text x="303" y="278" fill="${ink}" font-size="13" font-weight="700">120°</text>
        </svg>`;
      if (cap) cap.textContent = 'Прямоугольная изометрия (ГОСТ 2.317-2011): углы между осями X, Y, Z равны 120°, наклон X и Y к горизонтали — 30°, размеры откладываются в натуральную величину (1:1).';
    } else if (activeAxoTab === 'dim') {
      stage.innerHTML = `
        <svg viewBox="0 0 640 360" width="100%" height="360" role="img" aria-label="Диметрические оси">
          <rect width="640" height="360" fill="none" rx="12"/>
          <line x1="90" y1="200" x2="550" y2="200" stroke="${muted}" stroke-width="1.2" stroke-dasharray="6 5"/>
          <!-- Z -->
          <line x1="320" y1="200" x2="320" y2="42" stroke="${blue}" stroke-width="3"/>
          <polygon points="320,34 314,48 326,48" fill="${blue}"/>
          <text x="332" y="50" fill="${blue}" font-size="15" font-weight="800">Z (k = 1)</text>
          <!-- X: 7 deg 10 min (slope 1:8) -->
          <line x1="320" y1="200" x2="112" y2="226" stroke="${red}" stroke-width="3"/>
          <polygon points="104,227 118,231 116,219" fill="${red}"/>
          <text x="74" y="252" fill="${red}" font-size="15" font-weight="800">X (7°10′, k = 1)</text>
          <!-- Y: 41 deg 25 min (slope 7:8) -->
          <line x1="320" y1="200" x2="455" y2="318" stroke="${green}" stroke-width="3"/>
          <polygon points="462,324 456,310 447,319" fill="${green}"/>
          <text x="415" y="344" fill="${green}" font-size="15" font-weight="800">Y (41°25′, k = 0.5)</text>
          <circle cx="320" cy="200" r="5" fill="${gold}" stroke="${ink}" stroke-width="1.5"/>
          <text x="200" y="232" fill="${gold}" font-size="13" font-weight="700">7°10′ (уклон 1:8)</text>
          <text x="392" y="238" fill="${gold}" font-size="13" font-weight="700">41°25′ (уклон 7:8)</text>
        </svg>`;
      if (cap) cap.textContent = 'Прямоугольная диметрия: по осям X и Z размеры откладывают без сокращения (k = 1), а по оси Y — в два раза меньше (k = 0.5), что удобно для деталей с развитым передним фасадом.';
    } else if (activeAxoTab === 'cube') {
      stage.innerHTML = `
        <svg viewBox="0 0 640 360" width="100%" height="360" role="img" aria-label="Построение куба в изометрии">
          <!-- Axes behind cube -->
          <line x1="320" y1="230" x2="320" y2="36" stroke="${blue}" stroke-width="1.6" stroke-dasharray="5 4"/>
          <line x1="320" y1="230" x2="130" y2="338" stroke="${red}" stroke-width="1.6" stroke-dasharray="5 4"/>
          <line x1="320" y1="230" x2="510" y2="338" stroke="${green}" stroke-width="1.6" stroke-dasharray="5 4"/>
          <!-- Cube faces -->
          <polygon points="320,86 424,146 320,206 216,146" fill="${faceTop}" stroke="${ink}" stroke-width="2.4"/>
          <polygon points="216,146 320,206 320,318 216,258" fill="${faceLeft}" stroke="${ink}" stroke-width="2.4"/>
          <polygon points="424,146 320,206 320,318 424,258" fill="${faceRight}" stroke="${ink}" stroke-width="2.4"/>
          <!-- Hidden back edges -->
          <line x1="320" y1="86" x2="320" y2="198" stroke="${muted}" stroke-width="1.4" stroke-dasharray="5 4"/>
          <line x1="320" y1="198" x2="216" y2="258" stroke="${muted}" stroke-width="1.4" stroke-dasharray="5 4"/>
          <line x1="320" y1="198" x2="424" y2="258" stroke="${muted}" stroke-width="1.4" stroke-dasharray="5 4"/>
          <!-- Step badges -->
          <text x="48" y="76" fill="${ink}" font-size="13" font-weight="700">1. Оси X, Y, Z (120°)</text>
          <text x="48" y="102" fill="${red}" font-size="13" font-weight="700">2. Ромб основания (a × a)</text>
          <text x="444" y="76" fill="${blue}" font-size="13" font-weight="700">3. Вертикали вдоль Z</text>
          <text x="444" y="102" fill="${gold}" font-size="13" font-weight="700">4. Верхняя грань + штриховка</text>
          <text x="200" y="294" fill="${red}" font-size="13" font-weight="800">a</text>
          <text x="434" y="294" fill="${green}" font-size="13" font-weight="800">a</text>
          <text x="434" y="206" fill="${blue}" font-size="13" font-weight="800">a</text>
        </svg>`;
      if (cap) cap.textContent = 'Пошаговое построение куба в изометрии: сначала строят нижний ромб со стороной a параллельно осям X и Y, поднимают вертикальные рёбра вдоль Z и замыкают верхнюю грань.';
    } else {
      stage.innerHTML = `
        <svg viewBox="0 0 640 360" width="100%" height="360" role="img" aria-label="Окружность и овал в изометрии">
          <!-- Isometric rhombus -->
          <polygon points="320,58 494,158 320,258 146,158" fill="none" stroke="${muted}" stroke-width="1.6" stroke-dasharray="6 4"/>
          <!-- Axes inside rhombus -->
          <line x1="233" y1="108" x2="407" y2="208" stroke="${red}" stroke-width="1.6" stroke-dasharray="5 3"/>
          <line x1="407" y1="108" x2="233" y2="208" stroke="${green}" stroke-width="1.6" stroke-dasharray="5 3"/>
          <!-- Major & Minor axes of ellipse -->
          <line x1="176" y1="158" x2="464" y2="158" stroke="${gold}" stroke-width="1.6"/>
          <line x1="320" y1="92" x2="320" y2="224" stroke="${blue}" stroke-width="1.6"/>
          <!-- Isometric Ellipse -->
          <ellipse cx="320" cy="158" rx="122" ry="71" fill="${faceTop}" stroke="${ink}" stroke-width="3"/>
          <!-- 4 centers -->
          <circle cx="320" cy="58" r="4" fill="${gold}"/>
          <circle cx="320" cy="258" r="4" fill="${gold}"/>
          <circle cx="236" cy="158" r="4" fill="${blue}"/>
          <circle cx="404" cy="158" r="4" fill="${blue}"/>
          <text x="330" y="54" fill="${gold}" font-size="12" font-weight="700">O₁ (центр большой дуги)</text>
          <text x="330" y="274" fill="${gold}" font-size="12" font-weight="700">O₂</text>
          <text x="150" y="314" fill="${gold}" font-size="13.5" font-weight="800">Большая ось эллипса = 1.22 · d</text>
          <text x="150" y="336" fill="${blue}" font-size="13.5" font-weight="800">Малая ось эллипса = 0.71 · d</text>
        </svg>`;
      if (cap) cap.textContent = 'Окружность диаметром d в изометрии проецируется в эллипс (овал): большая ось равна 1.22·d, малая ось равна 0.71·d, а на чертеже овал строят методом 4 центров внутри изометрического ромба.';
    }
  }

  function initAxonometryView() {
    document.querySelectorAll('#view-axonometry [data-axo-mode]').forEach(btn => {
      if (btn.dataset.axoBound) return;
      btn.dataset.axoBound = '1';
      btn.addEventListener('click', () => {
        renderAxonometryStage(btn.dataset.axoMode);
      });
    });
    renderAxonometryStage('iso');
  }

  // ==========================================================================
  // INITIALIZE ALL MODULES ON DOM READY
  // ==========================================================================
  window.addEventListener('DOMContentLoaded', () => {
    appState.currentView = 'home';
    initAuthGateway();
    initNavigation();
    runBootSequence(false);
    initHero3D();
    initDashboard();
    initProjectionLab();
    initIsometricBuilder();
    initAxonometryView();
    const accJoinForm = document.getElementById('acc-join-group-form');
    if (accJoinForm && !accJoinForm.dataset.bound) {
      accJoinForm.dataset.bound = '1';
      accJoinForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('acc-join-group-input');
        const msg = document.getElementById('acc-join-group-msg');
        const btn = document.getElementById('acc-join-group-btn');
        const code = inp ? inp.value.trim().toUpperCase() : '';
        if (!code || code.length < 3) {
          if (msg) { msg.textContent = 'Введите код группы от преподавателя.'; msg.style.color = 'var(--accent-red, #EF4444)'; msg.style.display = 'block'; }
          return;
        }
        if (btn) btn.disabled = true;
        const res = window.GrafikaAuth && window.GrafikaAuth.joinGroupByCodeAsync
          ? await window.GrafikaAuth.joinGroupByCodeAsync(code)
          : { ok: false, error: 'Не удалось присоединиться к группе.' };
        if (btn) btn.disabled = false;
        if (!res.ok) {
          if (msg) { msg.textContent = res.error || 'Неверный код группы. Проверьте правильность введённых данных'; msg.style.color = 'var(--accent-red, #EF4444)'; msg.style.display = 'block'; }
          return;
        }
        if (inp) inp.value = '';
        if (msg) { msg.textContent = `Вы успешно присоединились к группе «${res.user.group}»!`; msg.style.color = '#10B981'; msg.style.display = 'block'; }
        if (window.GrafikaShowToast) window.GrafikaShowToast(`Группа обновлена: ${res.user.group}`);
        if (window.GrafikaEdu && window.GrafikaEdu.syncAllAccountUI) window.GrafikaEdu.syncAllAccountUI();
      });
    }
    initTrainingModule();
    initChallengesModule();
    initProgressModule();
    if (window.GrafikaTextbook) {
      window.GrafikaTextbook.initTextbook();
    }
    if (window.GrafikaEdu) {
      window.GrafikaEdu.initEduPlatform();
    }
    initMotionAndReveal();

    window.addEventListener('grafika:themechange', () => {
      renderSkillTreeSVG();
      renderProjectionLabAll();
      renderBuilderAll();
      renderAxonometryStage();
      renderTrainingCanvas();
      renderCurrentChallenge();
      renderProgressPage();
    });
  });
})();
