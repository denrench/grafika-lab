/* ==========================================================================
   ГРАФИКА LAB — CENTRALIZED MULTILINGUAL ENGINE (RU / EN / KZ)
   (js/i18n.js)
   ========================================================================== */

window.GrafikaI18n = (function () {
  'use strict';

  const DICT = {
    ru: {
      // Welcome & Auth
      brand_sub: 'ИНТЕРАКТИВНАЯ ПЛАТФОРМА ИНЖЕНЕРНОЙ ГРАФИКИ И 3D',
      welcome_pill: 'GRAFIX LAB // ИНЖЕНЕРНАЯ ГРАФИКА • ПРОЕКЦИИ • 3D-МОДЕЛИРОВАНИЕ',
      welcome_headline: 'Пространство, где геометрия становится понятной',
      welcome_motto: 'ВИДИ. ПОСТРОЙ. ПОНИМАЙ.',
      welcome_desc: 'Изучай инженерную графику, создавай 3D-модели, проходи практику и развивай навыки пространственного мышления.',
      who_are_you: 'Выберите роль для регистрации',
      role_student_badge: 'ДЛЯ СТУДЕНТОВ И УЧЕНИКОВ',
      role_student_title: 'Я студент',
      role_student_desc: 'Изучай темы, создавай построения, проходи задания, получай оценки, зарабатывай баллы и отслеживай свой прогресс.',
      role_student_btn: 'Я студент',
      role_teacher_badge: 'ДЛЯ ПРЕПОДАВАТЕЛЕЙ И КАФЕДР',
      role_teacher_title: 'Я преподаватель',
      role_teacher_desc: 'Создавай учебные группы, назначай задания, проверяй работы, выставляй оценки и отслеживай прогресс студентов.',
      role_teacher_btn: 'Я преподаватель',
      auth_about: 'О проекте',
      auth_help: 'Помощь',
      auth_login_link: 'Уже есть аккаунт? Войти',
      auth_back_roles: '← Назад к выбору роли',
      // Student Registration
      reg_student_title: 'Создание аккаунта студента',
      reg_student_sub: 'Заполните данные для создания личного учебного кабинета.',
      f_first_name: 'Имя *',
      f_last_name: 'Фамилия *',
      f_email: 'Электронная почта *',
      f_institution: 'Учебное заведение *',
      f_group: 'Группа *',
      f_join_code: 'Код приглашения (необязательно)',
      f_password: 'Пароль (минимум 6 символов) *',
      f_password2: 'Подтверждение пароля *',
      f_language: 'Язык интерфейса',
      btn_create_student: 'Создать аккаунт студента',
      // Teacher Registration
      reg_teacher_title: 'Создание аккаунта преподавателя',
      reg_teacher_sub: 'Заполните данные для работы с учебными группами и проверки заданий студентов.',
      f_position: 'Должность *',
      f_subject: 'Преподаваемый предмет *',
      verify_block_title: 'Подтверждение статуса преподавателя',
      verify_method_label: 'Способ подтверждения',
      verify_m_email: 'Корпоративная почта учебного заведения',
      verify_m_admin: 'Код администратора',
      verify_m_inst: 'Код учебного заведения',
      verify_m_app: 'Запрос на проверку администрацией',
      f_verify_code: 'Код преподавателя (если есть)',
      f_verify_info: 'Дополнительная информация (необязательно)',
      btn_create_teacher: 'Создать аккаунт преподавателя',
      // Login
      login_title: 'Вход в личный кабинет',
      login_sub: 'Введите электронную почту и пароль. Ваш кабинет откроется автоматически.',
      btn_login: 'Войти в кабинет',
      demo_quick_student: 'Демо-вход: Студент',
      demo_quick_teacher: 'Демо-вход: Преподаватель',
      // Errors & Auth Notices
      err_required: 'Пожалуйста, заполните все обязательные поля.',
      err_email: 'Введите корректный адрес электронной почты.',
      err_pass_len: 'Пароль должен содержать не менее 6 символов.',
      err_pass_match: 'Пароли не совпадают.',
      err_email_exists: 'Аккаунт с этим Email уже зарегистрирован. Смена роли через повторную регистрацию запрещена.',
      err_login_fail: 'Неверный email или пароль.',
      auth_success_student: 'Аккаунт студента создан! Переход в личный кабинет...',
      auth_success_teacher_v: 'Статус преподавателя подтверждён (DEMO)! Открытие Teacher Dashboard...',
      auth_success_teacher_p: 'Заявка отправлена (статус: Pending). Полный доступ откроется после подтверждения.',
      role_locked_notice: 'Роль аккаунта неизменяема. Изменение роли возможно только через администратора.',
      // Top Navigation
      nav_home: 'Главная / Аккаунт',
      nav_textbook: 'Учебник',
      nav_figures: 'Фигуры',
      nav_lessons: 'Уроки',
      nav_projection: 'Проекции',
      nav_album: 'Альбом чертежей',
      nav_builder: '3D-конструктор',
      nav_practice: 'Практика',
      nav_results: 'Мои результаты',
      nav_guided: 'По шагам',
      nav_store: 'Магазин',
      nav_account: 'Аккаунт',
      nav_teacher: 'Кабинет преподавателя',
      btn_logout: 'Выйти',
      topbar_guest_label: 'Гость',
      topbar_login_btn: 'Вход',
      credits_kicker: 'ОБРАЗОВАТЕЛЬНЫЙ ПРОЕКТ // О СОЗДАТЕЛЯХ',
      credits_desc: 'Образовательный проект по изучению инженерной графики, черчения, проекций и 3D-моделирования.',
      credits_devs_lbl: 'Разработчики сайта',
      credits_teacher_lbl: 'Преподаватель',
      credits_group_lbl: 'Группа',
      credits_college_lbl: 'Колледж',
      credits_college_name: 'Алматинский Многопрофильный Колледж',
      // Student Dashboard
      dash_continue_tag: 'ПРОДОЛЖИТЬ ОБУЧЕНИЕ',
      dash_continue_btn: 'Продолжить урок →',
      dash_path_title: 'Мой учебный путь',
      dash_quick_title: 'Быстрый доступ',
      // Geometry Catalog
      fig_kicker: 'КАТАЛОГ ГЕОМЕТРИЧЕСКИХ ТЕЛ // ОТ ПРОСТОГО К СЛОЖНОМУ',
      fig_title: 'ГЕОМЕТРИЧЕСКИЕ ФИГУРЫ — ПОНЯТНОЕ ИЗУЧЕНИЕ',
      fig_btn_study: 'Изучить',
      fig_btn_build: 'Попробовать построить',
      // Guided Build
      gb_kicker: 'GUIDED BUILD // ПОШАГОВОЕ 3D-ПОСТРОЕНИЕ',
      gb_title: 'ПОСТРОЕНИЕ ПО ШАГАМ',
      gb_step_hint: 'Подсказка',
      gb_step_repeat: 'Повторить шаг',
      gb_step_next: 'Следующий шаг →',
      gb_step_check: 'Проверить модель ✓',
      // Lessons & Practice
      les_kicker: 'ИНТЕРАКТИВНЫЕ УРОКИ // ТЕОРИЯ + ДЕМО + ПРАКТИКА',
      les_title: 'УРОКИ ИНЖЕНЕРНОЙ ГРАФИКИ',
      les_why: 'Зачем это нужно?',
      les_what: 'Что мы изучим?',
      les_example: 'Визуальный 3D-пример и виды',
      les_start_practice: 'Перейти к практике: Проверь себя →',
      prac_title: 'ПРАКТИКА — ПРОВЕРЬ СЕБЯ',
      prac_submit: 'Проверить ответ и получить оценку',
      // Store
      store_kicker: 'GRAFIX POINTS // МАГАЗИН НАГРАД',
      store_title: 'POINTS STORE — ПОЛЕЗНЫЕ УЛУЧШЕНИЯ',
      store_balance: 'Ваш баланс:',
      store_buy: 'Обменять',
      store_owned: 'Куплено ✓',
      store_fair_note: 'Баллы нельзя тратить на покупку оценок или пропуск обязательных заданий — только на подсказки, дополнительные материалы и оформление.',
      // Account
      acc_kicker: 'ЛИЧНЫЙ ПРОФИЛЬ СТУДЕНТА',
      acc_title: 'МОЙ АККАУНТ И АНАЛИТИКА',
      acc_grades: 'Таблица оценок',
      acc_tasks: 'Задания и статусы',
      acc_strengths: 'Сильные стороны',
      acc_difficulties: 'Над чем стоит поработать',
      acc_ledger: 'Журнал начислений GRAFIX Points',
      // Teacher
      tch_kicker: 'TEACHER DASHBOARD // УПРАВЛЕНИЕ ОБУЧЕНИЕМ (DEMO)',
      tch_title: 'КАБИНЕТ ПРЕПОДАВАТЕЛЯ',
      tch_status_pending: 'Ожидает подтверждения (Pending)',
      tch_status_verified: 'Подтверждён (Verified)',
      tch_status_rejected: 'Отклонён (Rejected)',
      // Album Step-by-Step
      alb_step_prev: 'Предыдущий шаг',
      alb_step_next: 'Следующий шаг',
      alb_step_all: 'Показать всё',
      alb_dims_toggle: 'Размеры',
      alb_compare_3d: 'Сравнить с 3D'
    },
    en: {
      brand_sub: 'INTERACTIVE ENGINEERING GRAPHICS & 3D PLATFORM',
      welcome_pill: 'GRAFIX LAB // ENGINEERING GRAPHICS • PROJECTIONS • 3D MODELING',
      welcome_headline: 'A space where geometry becomes clear',
      welcome_motto: 'SEE. BUILD. UNDERSTAND.',
      welcome_desc: 'Learn engineering graphics, build 3D models, complete practical exercises, and develop spatial reasoning.',
      who_are_you: 'Choose your role to register',
      role_student_badge: 'FOR STUDENTS & LEARNERS',
      role_student_title: 'I am a Student',
      role_student_desc: 'Study topics, create constructions, complete tasks, receive grades, earn points, and track your progress.',
      role_student_btn: 'I am a Student',
      role_teacher_badge: 'FOR TEACHERS & DEPARTMENTS',
      role_teacher_title: 'I am a Teacher',
      role_teacher_desc: 'Create study groups, assign tasks, review submissions, grade work, and monitor student progress.',
      role_teacher_btn: 'I am a Teacher',
      auth_about: 'About',
      auth_help: 'Help',
      auth_login_link: 'Already have an account? Sign in',
      auth_back_roles: '← Back to role selection',
      reg_student_title: 'Student Registration',
      reg_student_sub: 'Create your personal learning account. Account role is permanently bound.',
      f_first_name: 'First Name',
      f_last_name: 'Last Name',
      f_email: 'Email',
      f_institution: 'Institution / School',
      f_group: 'Group / Class',
      f_join_code: 'Group Join Code (optional)',
      f_password: 'Password (min 6 chars)',
      f_password2: 'Confirm Password',
      f_language: 'Interface Language',
      btn_create_student: 'Create Student Account',
      reg_teacher_title: 'Teacher Registration',
      reg_teacher_sub: 'Instructor status verification is required for full teacher tools (DEMO workflow).',
      f_position: 'Academic Position',
      f_subject: 'Subject Taught',
      verify_block_title: 'Teacher Status Verification (DEMO)',
      verify_method_label: 'Verification Method',
      verify_m_email: 'Institutional / Academic Email (.edu / .ac / .ru)',
      verify_m_admin: 'Administrator Verification Code (DEMO: ADMIN-2026)',
      verify_m_inst: 'Institution Code (DEMO: INST-77)',
      verify_m_app: 'Manual Verification Request',
      f_verify_code: 'Teacher Code (if available)',
      f_verify_info: 'Additional verification details',
      btn_create_teacher: 'Create Teacher Account',
      login_title: 'Sign in to GRAFIX LAB',
      login_sub: 'Enter your email and password. Your role and language will be restored automatically.',
      btn_login: 'Sign In',
      demo_quick_student: 'Demo Sign-in: Student',
      demo_quick_teacher: 'Demo Sign-in: Teacher',
      err_required: 'Please fill in all required fields.',
      err_email: 'Please enter a valid email address.',
      err_pass_len: 'Password must be at least 6 characters long.',
      err_pass_match: 'Passwords do not match.',
      err_email_exists: 'This email is already registered. Switching roles via re-registration is blocked.',
      err_login_fail: 'Invalid email or password.',
      auth_success_student: 'Student account created! Opening Student Dashboard...',
      auth_success_teacher_v: 'Teacher status Verified (DEMO)! Opening Teacher Dashboard...',
      auth_success_teacher_p: 'Application submitted (Status: Pending). Full access unlocks after verification.',
      role_locked_notice: 'Account role is immutable and can only be changed through an administrator.',
      nav_home: 'Home / Account',
      nav_textbook: 'Textbook',
      nav_figures: 'Figures',
      nav_lessons: 'Lessons',
      nav_projection: 'Projections',
      nav_album: 'Drawing Album',
      nav_builder: '3D Builder',
      nav_practice: 'Practice',
      nav_results: 'My Results',
      nav_guided: 'Guided Build',
      nav_store: 'Points Store',
      nav_account: 'Account',
      nav_teacher: 'Teacher Hub',
      btn_logout: 'Sign Out',
      topbar_guest_label: 'Guest',
      topbar_login_btn: 'Log in',
      credits_kicker: 'EDUCATIONAL PROJECT // CREDITS',
      credits_desc: 'An educational project for studying engineering graphics, technical drawing, projections, and 3D modeling.',
      credits_devs_lbl: 'Site Developers',
      credits_teacher_lbl: 'Instructor',
      credits_group_lbl: 'Group',
      credits_college_lbl: 'College',
      credits_college_name: 'Almaty Multidisciplinary College',
      dash_continue_tag: 'CONTINUE LEARNING',
      dash_continue_btn: 'Continue Lesson →',
      dash_path_title: 'My Learning Path',
      dash_quick_title: 'Quick Access',
      fig_kicker: 'GEOMETRIC SOLIDS CATALOG // STEP-BY-STEP',
      fig_title: 'GEOMETRIC FIGURES — EASY TO MASTER',
      fig_btn_study: 'Study',
      fig_btn_build: 'Try Building',
      gb_kicker: 'GUIDED BUILD // STEP-BY-STEP 3D TRAINER',
      gb_title: 'GUIDED BUILD MODE',
      gb_step_hint: 'Hint',
      gb_step_repeat: 'Repeat Step',
      gb_step_next: 'Next Step →',
      gb_step_check: 'Check Model ✓',
      les_kicker: 'INTERACTIVE LESSONS // THEORY + DEMO + PRACTICE',
      les_title: 'ENGINEERING GRAPHICS LESSONS',
      les_why: 'Why does it matter?',
      les_what: 'What you will learn',
      les_example: 'Visual 3D Example & Views',
      les_start_practice: 'Go to Practice: Test Yourself →',
      prac_title: 'PRACTICE — TEST YOURSELF',
      prac_submit: 'Submit & Get Graded',
      store_kicker: 'GRAFIX POINTS // REWARDS STORE',
      store_title: 'POINTS STORE — HELPFUL UNLOCKS',
      store_balance: 'Your Balance:',
      store_buy: 'Redeem',
      store_owned: 'Unlocked ✓',
      store_fair_note: 'Points cannot buy grades or skip mandatory assignments — only hints, extra study examples, and profile customization.',
      acc_kicker: 'STUDENT PERSONAL PROFILE',
      acc_title: 'MY ACCOUNT & ANALYTICS',
      acc_grades: 'Grades Table',
      acc_tasks: 'Assignments & Status',
      acc_strengths: 'Strengths',
      acc_difficulties: 'Areas to Improve',
      acc_ledger: 'GRAFIX Points History',
      tch_kicker: 'TEACHER DASHBOARD // CLASS MANAGEMENT (DEMO)',
      tch_title: 'TEACHER DASHBOARD',
      tch_status_pending: 'Pending Verification',
      tch_status_verified: 'Verified Instructor',
      tch_status_rejected: 'Verification Rejected',
      alb_step_prev: 'Previous Step',
      alb_step_next: 'Next Step',
      alb_step_all: 'Show Full',
      alb_dims_toggle: 'Dimensions',
      alb_compare_3d: 'Compare 3D'
    },
    kz: {
      brand_sub: 'ИНЖЕНЕРЛІК ГРАФИКА ЖӘНЕ 3D ПЛАТФОРМАСЫ',
      welcome_pill: 'GRAFIX LAB // ИНЖЕНЕРЛІК ГРАФИКА • ПРОЕКЦИЯЛАР • 3D-МОДЕЛЬДЕУ',
      welcome_headline: 'Геометрия түсінікті болатын кеңістік',
      welcome_motto: 'КӨР. ҚҰРАСТЫР. ТҮСІН.',
      welcome_desc: 'Инженерлік графиканы меңгер, 3D-модельдер жаса, тәжірибеден өт және кеңістіктік ойлау қабілетіңді дамыт.',
      who_are_you: 'Тіркелу үшін рөлді таңдаңыз',
      role_student_badge: 'СТУДЕНТТЕР МЕН ОҚУШЫЛАР ҮШІН',
      role_student_title: 'Мен студентпін',
      role_student_desc: 'Тақырыптарды үйрен, сызбалар құрастыр, тапсырмалар орында, баға ал, ұпай жина және прогресіңді бақыла.',
      role_student_btn: 'Мен студентпін',
      role_teacher_badge: 'ОҚЫТУШЫЛАР МЕН КАФЕДРАЛАР ҮШІН',
      role_teacher_title: 'Мен оқытушымын',
      role_teacher_desc: 'Оқу топтарын құр, тапсырмалар бер, жұмыстарды тексер, баға қой және студенттердің үлгерімін бақыла.',
      role_teacher_btn: 'Мен оқытушымын',
      auth_about: 'Жоба туралы',
      auth_help: 'Көмек',
      auth_login_link: 'Аккаунтыңыз бар ма? Кіру',
      auth_back_roles: '← Рөлді таңдауға оралу',
      reg_student_title: 'Студентті тіркеу',
      reg_student_sub: 'Жеке оқу аккаунтын жасаңыз. Аккаунт рөлі тұрақты түрде бекітіледі.',
      f_first_name: 'Аты',
      f_last_name: 'Тегі',
      f_email: 'Email',
      f_institution: 'Оқу орны',
      f_group: 'Топ / Сынып',
      f_join_code: 'Топқа қосылу коды (міндетті емес)',
      f_password: 'Құпиясөз (кемінде 6 таңба)',
      f_password2: 'Құпиясөзді қайталаңыз',
      f_language: 'Интерфейс тілі',
      btn_create_student: 'Студент аккаунтын құру',
      reg_teacher_title: 'Оқытушыны тіркеу',
      reg_teacher_sub: 'Оқытушы мүмкіндіктері үшін мәртебені растау қажет (DEMO жүйесі).',
      f_position: 'Лауазымы',
      f_subject: 'Оқытатын пәні',
      verify_block_title: 'Оқытушы мәртебесін растау (DEMO)',
      verify_method_label: 'Растау тәсілі',
      verify_m_email: 'Корпоративтік / оқу поштасы (.edu / .ac / .ru)',
      verify_m_admin: 'Әкімші растау коды (DEMO: ADMIN-2026)',
      verify_m_inst: 'Мекеме коды (DEMO: INST-77)',
      verify_m_app: 'Растауға өтінім (қолмен тексеру)',
      f_verify_code: 'Растау коды немесе өтінім түсіндірмесі',
      btn_create_teacher: 'Оқытушы аккаунтын құру',
      login_title: 'GRAFIX LAB жүйесіне кіру',
      login_sub: 'Email мен құпиясөзді енгізіңіз. Рөліңіз бен тіліңіз автоматты түрде қалпына келеді.',
      btn_login: 'Кабинетке кіру',
      demo_quick_student: 'Демо-кіру: Студент',
      demo_quick_teacher: 'Демо-кіру: Оқытушы',
      err_required: 'Барлық міндетті өрістерді толтырыңыз.',
      err_email: 'Дұрыс электрондық пошта мекенжайын енгізіңіз.',
      err_pass_len: 'Құпиясөз кемінде 6 таңбадан тұруы керек.',
      err_pass_match: 'Құпиясөздер сәйкес келмейді.',
      err_email_exists: 'Бұл Email бұрын тіркелген. Қайта тіркелу арқылы рөлді өзгертуге тыйым салынған.',
      err_login_fail: 'Email немесе құпиясөз қате.',
      auth_success_student: 'Студент аккаунты құрылды! Жеке кабинет ашылуда...',
      auth_success_teacher_v: 'Оқытушы мәртебесі расталды (DEMO)! Кабинет ашылуда...',
      auth_success_teacher_p: 'Өтінім жіберілді (Мәртебе: Pending). Толық қолжетімділік растаудан кейін ашылады.',
      role_locked_notice: 'Аккаунт рөлі өзгертілмейді. Рөлді тек әкімші арқылы өзгертуге болады.',
      nav_home: 'Басты бет / Аккаунт',
      nav_textbook: 'Оқулық',
      nav_figures: 'Фигуралар',
      nav_lessons: 'Сабақтар',
      nav_projection: 'Проекциялар',
      nav_album: 'Сызбалар альбомы',
      nav_builder: '3D-конструктор',
      nav_practice: 'Тәжірибе',
      nav_results: 'Менің нәтижелерім',
      nav_guided: 'Қадамдап құру',
      nav_store: 'Дүкен',
      nav_account: 'Аккаунт',
      nav_teacher: 'Оқытушы кабинеті',
      btn_logout: 'Шығу',
      topbar_guest_label: 'Қонақ',
      topbar_login_btn: 'Кіру',
      credits_kicker: 'БІЛІМ БЕРУ ЖОБАСЫ // АВТОРЛАР ТУРАЛЫ',
      credits_desc: 'Инженерлік графиканы, сызуды, проекцияларды және 3D-модельдеуді меңгеруге арналған білім беру жобасы.',
      credits_devs_lbl: 'Сайтты әзірлеушілер',
      credits_teacher_lbl: 'Оқытушы',
      credits_group_lbl: 'Топ',
      credits_college_lbl: 'Колледж',
      credits_college_name: 'Алматы көпсалалы колледжі',
      dash_continue_tag: 'ОҚУДЫ ЖАЛҒАСТЫРУ',
      dash_continue_btn: 'Сабақты жалғастыру →',
      dash_path_title: 'Менің оқу жолым',
      dash_quick_title: 'Жылдам өту',
      fig_kicker: 'ГЕОМЕТРИЯЛЫҚ ДЕНЕЛЕР КАТАЛОГЫ',
      fig_title: 'ГЕОМЕТРИЯЛЫҚ ФИГУРАЛАР — ОҢАЙ МЕҢГЕРУ',
      fig_btn_study: 'Зерттеу',
      fig_btn_build: 'Құрастырып көру',
      gb_kicker: 'GUIDED BUILD // ҚАДАМДАП 3D-ҚҰРАСТЫРУ',
      gb_title: 'ҚАДАМДАП ҚҰРАСТЫРУ РЕЖИМІ',
      gb_step_hint: 'Кеңес',
      gb_step_repeat: 'Қадамды қайталау',
      gb_step_next: 'Келесі қадам →',
      gb_step_check: 'Модельді тексеру ✓',
      les_kicker: 'ИНТЕРАКТИВТІ САБАҚТАР // ТЕОРИЯ + ДЕМО + ТӘЖІРИБЕ',
      les_title: 'ИНЖЕНЕРЛІК ГРАФИКА САБАҚТАРЫ',
      les_why: 'Бұл не үшін қажет?',
      les_what: 'Нені үйренеміз?',
      les_example: 'Визуалды 3D-мысал және көріністер',
      les_start_practice: 'Тәжірибеге өту: Өзіңді тексер →',
      prac_title: 'ТӘЖІРИБЕ — ӨЗІҢДІ ТЕКСЕР',
      prac_submit: 'Жауапты тексеру және баға алу',
      store_kicker: 'GRAFIX POINTS // СЫЙЛЫҚТАР ДҮКЕНІ',
      store_title: 'POINTS STORE — ПАЙДАЛЫ МҮМКІНДІКТЕР',
      store_balance: 'Сіздің балансыңыз:',
      store_buy: 'Айырбастау',
      store_owned: 'Сатып алынды ✓',
      store_fair_note: 'Ұпайлармен баға сатып алуға немесе міндетті тапсырмаларды өткізіп жіберуге болмайды — тек кеңестер, қосымша мысалдар және безендіру.',
      acc_kicker: 'СТУДЕНТТІҢ ЖЕКЕ ПРОФИЛІ',
      acc_title: 'МЕНІҢ АККАУНТЫМ ЖӘНЕ ТАЛДАУ',
      acc_grades: 'Бағалар кестесі',
      acc_tasks: 'Тапсырмалар мен мәртебелер',
      acc_strengths: 'Мықты тұстарым',
      acc_difficulties: 'Нені жетілдіру керек',
      acc_ledger: 'GRAFIX Points тарихы',
      tch_kicker: 'TEACHER DASHBOARD // ОҚУДЫ БАСҚАРУ (DEMO)',
      tch_title: 'ОҚЫТУШЫ КАБИНЕТІ',
      tch_status_pending: 'Растауды күтуде (Pending)',
      tch_status_verified: 'Расталған оқытушы (Verified)',
      tch_status_rejected: 'Қабылданбады (Rejected)',
      alb_step_prev: 'Алдыңғы қадам',
      alb_step_next: 'Келесі қадам',
      alb_step_all: 'Толық көрсету',
      alb_dims_toggle: 'Өлшемдер',
      alb_compare_3d: '3D-мен салыстыру'
    }
  };

  // Comprehensive lossless RU -> { kz, en } phrase table for all UI, forms, cabinet,
  // textbook chrome, lessons, figures, builder, album, practice & teacher portal
  const PHRASES = {
    // Topbar & Auth
    'О проекте': { kz: 'Жоба туралы', en: 'About' },
    'Помощь': { kz: 'Көмек', en: 'Help' },
    'Войти': { kz: 'Кіру', en: 'Sign In' },
    'Выйти': { kz: 'Шығу', en: 'Sign Out' },
    'Профиль': { kz: 'Профиль', en: 'Profile' },
    'Регистрация студента': { kz: 'Студентті тіркеу', en: 'Student Registration' },
    'Регистрация преподавателя': { kz: 'Оқытушыны тіркеу', en: 'Teacher Registration' },
    'Вход в аккаунт': { kz: 'Аккаунтқа кіру', en: 'Sign In' },
    'Восстановление пароля': { kz: 'Құпиясөзді қалпына келтіру', en: 'Password Recovery' },
    'Восстановление доступа к аккаунту': { kz: 'Аккаунтқа қолжетімділікті қалпына келтіру', en: 'Recover Account Access' },
    'Введите электронную почту вашего аккаунта и задайте новый пароль.': { kz: 'Аккаунтыңыздың электрондық поштасын енгізіп, жаңа құпиясөз орнатыңыз.', en: 'Enter your account email and set a new password.' },
    '← Назад ко входу': { kz: '← Кіруге оралу', en: '← Back to Sign In' },
    'Забыли пароль?': { kz: 'Құпиясөзді ұмыттыңыз ба?', en: 'Forgot password?' },
    'Создать аккаунт →': { kz: 'Аккаунт құру →', en: 'Create account →' },
    'Запомнить меня на этом устройстве': { kz: 'Мені осы құрылғыда есте сақтау', en: 'Remember me on this device' },
    'Сохранить новый пароль': { kz: 'Жаңа құпиясөзді сақтау', en: 'Save New Password' },
    'Надёжность пароля': { kz: 'Құпиясөз сенімділігі', en: 'Password strength' },
    'Слабый пароль': { kz: 'Әлсіз құпиясөз', en: 'Weak password' },
    'Средний пароль': { kz: 'Орташа құпиясөз', en: 'Medium password' },
    'Хороший пароль': { kz: 'Жақсы құпиясөз', en: 'Good password' },
    'Надёжный пароль': { kz: 'Сенімді құпиясөз', en: 'Strong password' },
    '📐 Проекции по ГОСТ (V, H, W)': { kz: '📐 МЕСТ проекциялары (V, H, W)', en: '📐 Orthographic Views (V, H, W)' },
    '🧊 Интерактивный 3D-конструктор': { kz: '🧊 Интерактивті 3D-конструктор', en: '🧊 Interactive 3D Builder' },
    '📘 Уроки с проверкой и баллами': { kz: '📘 Тексеруі мен ұпайы бар сабақтар', en: '📘 Graded Lessons & Points' },
    '📖 Альбом чертежей 3D': { kz: '📖 3D сызбалар альбомы', en: '📖 3D Drawing Album' },
    'Уроки, 3D-фигуры и пошаговые построения': { kz: 'Сабақтар, 3D-фигуралар және қадамдап салу', en: 'Lessons, 3D figures & step-by-step builds' },
    'Оценки, GRAFIX Points и аналитика тем': { kz: 'Бағалар, GRAFIX Points және тақырып талдауы', en: 'Grades, GRAFIX Points & topic analytics' },
    'Учебные группы, коды приглашения и задания': { kz: 'Оқу топтары, шақыру кодтары және тапсырмалар', en: 'Study groups, invite codes & assignments' },
    'Проверка работ и подтверждение статуса': { kz: 'Жұмыстарды тексеру және мәртебені растау', en: 'Work grading & status verification' },
    // Placeholders
    'Введите имя': { kz: 'Атыңызды енгізіңіз', en: 'Enter first name' },
    'Введите фамилию': { kz: 'Тегіңізді енгізіңіз', en: 'Enter last name' },
    'Введите электронную почту': { kz: 'Электрондық поштаны енгізіңіз', en: 'Enter email address' },
    'Введите название учебного заведения': { kz: 'Оқу орнының атауын енгізіңіз', en: 'Enter school or college name' },
    'Введите свою группу': { kz: 'Тобыңызды енгізіңіз', en: 'Enter your group' },
    'Введите код приглашения (если есть)': { kz: 'Шақыру кодын енгізіңіз (бар болса)', en: 'Enter invite code (optional)' },
    'Придумайте пароль': { kz: 'Құпиясөз ойлап табыңыз', en: 'Create a password' },
    'Повторите пароль': { kz: 'Құпиясөзді қайталаңыз', en: 'Repeat password' },
    'Введите вашу должность': { kz: 'Лауазымыңызды енгізіңіз', en: 'Enter your position' },
    'Введите преподаваемый предмет': { kz: 'Оқытатын пәніңізді енгізіңіз', en: 'Enter subject taught' },
    'Введите код подтверждения (если есть)': { kz: 'Растау кодын енгізіңіз (бар болса)', en: 'Enter verification code (optional)' },
    'Укажите кафедру или комментарий для подтверждения': { kz: 'Кафедраны немесе растау түсіндірмесін көрсетіңіз', en: 'Department or verification note (optional)' },
    'Введите ФИО': { kz: 'Аты-жөніңізді енгізіңіз', en: 'Enter full name' },
    'Введите код приглашения': { kz: 'Шақыру кодын енгізіңіз', en: 'Enter invite code' },
    'Введите номер телефона': { kz: 'Телефон нөмірін енгізіңіз', en: 'Enter phone number' },
    'Введите код из SMS': { kz: 'SMS кодын енгізіңіз', en: 'Enter SMS code' },
    'Введите учебное заведение': { kz: 'Оқу орнын енгізіңіз', en: 'Enter institution' },
    'Введите новый пароль': { kz: 'Жаңа құпиясөзді енгізіңіз', en: 'Enter new password' },
    'Введите пароль': { kz: 'Құпиясөзді енгізіңіз', en: 'Enter password' },
    'Код приглашения группы (напр. IG-204)': { kz: 'Топқа шақыру коды (мыс. IG-204)', en: 'Group invite code (e.g. IG-204)' },
    'Поиск по имени или фамилии...': { kz: 'Аты немесе тегі бойынша іздеу...', en: 'Search by first or last name...' },
    // Student Cabinet & 7 Cards
    'УРОВЕНЬ': { kz: 'ДЕҢГЕЙ', en: 'LEVEL' },
    'БАЛЛЫ': { kz: 'ҰПАЙ', en: 'POINTS' },
    'ПРОГРЕСС': { kz: 'ПРОГРЕСС', en: 'PROGRESS' },
    'Открыть учебник': { kz: 'Оқулықты ашу', en: 'Open Textbook' },
    'Присоединиться к группе': { kz: 'Топқа қосылу', en: 'Join Group' },
    'ЛИЧНЫЙ КАБИНЕТ // ВСЕ РАЗДЕЛЫ ПЛАТФОРМЫ': { kz: 'ЖЕКЕ КАБИНЕТ // ПЛАТФОРМАНЫҢ БАРЛЫҚ БӨЛІМДЕРІ', en: 'PERSONAL CABINET // ALL PLATFORM SECTIONS' },
    'Выберите раздел для обучения и практики': { kz: 'Оқу және тәжірибе бөлімін таңдаңыз', en: 'Choose a section to study and practice' },
    'ПУТЬ: УЧЕБНИК → УРОКИ → ПРАКТИКА → ОЦЕНКА → ПРОГРЕСС': { kz: 'ЖОЛ: ОҚУЛЫҚ → САБАҚТАР → ТӘЖІРИБЕ → БАҒА → ПРОГРЕСС', en: 'PATH: TEXTBOOK → LESSONS → PRACTICE → GRADE → PROGRESS' },
    'Учебник': { kz: 'Оқулық', en: 'Textbook' },
    'Уроки': { kz: 'Сабақтар', en: 'Lessons' },
    'Геометрические фигуры': { kz: 'Геометриялық фигуралар', en: 'Geometric Figures' },
    '3D-конструктор': { kz: '3D-конструктор', en: '3D Builder' },
    'Альбом чертежей': { kz: 'Сызбалар альбомы', en: 'Drawing Album' },
    'Практика и задания': { kz: 'Тәжірибе және тапсырмалар', en: 'Practice & Tasks' },
    'Мои результаты': { kz: 'Менің нәтижелерім', en: 'My Results' },
    'Открыть учебник →': { kz: 'Оқулықты ашу →', en: 'Open Textbook →' },
    'Перейти к урокам →': { kz: 'Сабақтарға өту →', en: 'Go to Lessons →' },
    'Изучить фигуры →': { kz: 'Фигураларды зерттеу →', en: 'Explore Figures →' },
    'Открыть конструктор →': { kz: 'Конструкторды ашу →', en: 'Open Builder →' },
    'Листать альбом →': { kz: 'Альбомды парақтау →', en: 'Flip Album →' },
    'Начать практику →': { kz: 'Тәжірибені бастау →', en: 'Start Practice →' },
    'Смотреть результаты →': { kz: 'Нәтижелерді көру →', en: 'View Results →' },
    'Полноценная интерактивная книга по инженерной графике: 12 подробных глав, схемы, примеры, пошаговые построения, ошибки и проверка знаний.': { kz: 'Инженерлік графика бойынша толық интерактивті кітап: 12 толық тарау, сызбалар, мысалдар, қадамдап салу, қателер және білім тексеру.', en: 'Complete interactive engineering graphics book: 12 detailed chapters, diagrams, worked examples, step-by-step builds, mistakes, and quizzes.' },
    'Последовательная программа из 12 уроков, связанных с учебником: цель, визуальное демо, практика, самостоятельное задание и оценки.': { kz: 'Оқулықпен байланысқан 12 дәйекті сабақ: мақсат, визуалды демо, тәжірибе, өзіндік тапсырма және бағалар.', en: 'Sequential 12-lesson curriculum linked to the textbook: goals, visual demos, practice quizzes, tasks, and grades.' },
    'Самостоятельная библиотека 3D-фигур: вращение, масштаб, грани/вершины/рёбра, обозначения, схемы построения и практические задания.': { kz: 'Дербес 3D-фигуралар кітапханасы: айналдыру, масштаб, жақтар/төбелер/қырлар, белгілеулер, сызбалар және тапсырмалар.', en: 'Standalone 3D solids library: orbit, zoom, faces/vertices/edges, labels, orthographic schematics, and practice links.' },
    'Самостоятельное создание геометрических конструкций из 3D-примитивов с привязкой к сетке, историей действий и живыми проекциями.': { kz: 'Торға байлау, әрекеттер тарихы және тірі проекциялар арқылы 3D-примитивтерден конструкциялар жасау.', en: 'Assemble 3D geometric structures from primitives with snap-to-grid, Undo/Redo, and live orthographic views.' },
    'Интерактивная книга с настоящей 3D-анимацией перелистывания страниц, поэтапным построением чертежей, зумом и полноэкранным режимом.': { kz: 'Бетті 3D-парақтау анимациясы, кезең-кезеңімен сызу, масштабтау және толық экран режимі бар интерактивті кітап.', en: 'Interactive book with realistic 3D page-flipping, step-by-step drafting stages, zoom lightbox, and fullscreen mode.' },
    'Лаборатория ортогональных проекций (V/H/W), пошаговый Guided Build, чертёжные тренировки и испытания пространственного мышления.': { kz: 'Ортогональ проекциялар зертханасы (V/H/W), қадамдап Guided Build, сызу жаттығулары және кеңістіктік сынақтар.', en: 'Orthographic Projection Lab (V/H/W), Guided Build trainer, 2D drafting exercises, and spatial challenges.' },
    'Таблица оценок, журнал GRAFIX Points, достижения, график прогресса, сильные стороны, сложные темы и магазин наград.': { kz: 'Бағалар кестесі, GRAFIX Points журналы, жетістіктер, прогресс графигі, мықты тұстар, күрделі тақырыптар және сыйлықтар дүкені.', en: 'Grades table, GRAFIX Points ledger, achievements, progress chart, strengths, weak topics, and rewards store.' },
    // Textbook Chrome
    'УЧЕБНИК ПО ИНЖЕНЕРНОЙ ГРАФИКЕ И ГЕОМЕТРИИ': { kz: 'ИНЖЕНЕРЛІК ГРАФИКА ЖӘНЕ ГЕОМЕТРИЯ ОҚУЛЫҒЫ', en: 'ENGINEERING GRAPHICS & GEOMETRY TEXTBOOK' },
    'ИНТЕРАКТИВНЫЙ УЧЕБНИК // 12 ПОЛНОЦЕННЫХ ГЛАВ • ЕСКД И 3D': { kz: 'ИНТЕРАКТИВТІ ОҚУЛЫҚ // 12 ТОЛЫҚ ТАРАУ • МЕСТ ЖӘНЕ 3D', en: 'INTERACTIVE TEXTBOOK // 12 COMPLETE CHAPTERS • ISO & 3D' },
    'СОДЕРЖАНИЕ УЧЕБНИКА': { kz: 'ОҚУЛЫҚ МАЗМҰНЫ', en: 'TABLE OF CONTENTS' },
    'Продолжить чтение →': { kz: 'Оқуды жалғастыру →', en: 'Continue Reading →' },
    '1. Введение и теория': { kz: '1. Кіріспе және теория', en: '1. Intro & Theory' },
    '2. Схема и примеры': { kz: '2. Сызба және мысалдар', en: '2. Diagram & Examples' },
    '3. Пошаговое построение и ошибки': { kz: '3. Қадамдап салу және қателер', en: '3. Steps & Mistakes' },
    '4. Итог и проверка знаний': { kz: '4. Қорытынды және тексеру', en: '4. Summary & Quiz' },
    '1. Введение в тему': { kz: '1. Тақырыпқа кіріспе', en: '1. Introduction' },
    '2. Основные понятия': { kz: '2. Негізгі ұғымдар', en: '2. Key Concepts' },
    '3. Подробная теория': { kz: '3. Толық теория', en: '3. Detailed Theory' },
    '4. Визуальное объяснение и схема': { kz: '4. Визуалды түсіндірме және сызба', en: '4. Visual Diagram' },
    '5. Разбор реальных примеров': { kz: '5. Нақты мысалдарды талдау', en: '5. Worked Examples' },
    '6. Пошаговое построение': { kz: '6. Қадамдап салу', en: '6. Step-by-Step Construction' },
    '7. Типичные ошибки и как их исправить': { kz: '7. Жиі кездесетін қателер және шешімі', en: '7. Common Mistakes & Fixes' },
    '8. Практическое применение': { kz: '8. Тәжірибелік қолданылуы', en: '8. Practical Applications' },
    '9. Самостоятельная практика': { kz: '9. Өзіндік тәжірибе', en: '9. Try Yourself' },
    '11. Проверка знаний по главе': { kz: '11. Тарау бойынша білімді тексеру', en: '11. Chapter Knowledge Check' },
    '← Предыдущая глава': { kz: '← Алдыңғы тарау', en: '← Previous Chapter' },
    'Следующая глава →': { kz: 'Келесі тарау →', en: 'Next Chapter →' },
    'Далее по главе →': { kz: 'Тарауды жалғастыру →', en: 'Next Section →' },
    'Проверить ответы по главе': { kz: 'Тарау жауаптарын тексеру', en: 'Check Chapter Answers' },
    'Открыть практический модуль →': { kz: 'Тәжірибе модулін ашу →', en: 'Open Practice Module →' },
    'Отметить главу прочитанной (+15 PTS)': { kz: 'Тарауды оқылды деп белгілеу (+15 PTS)', en: 'Mark Chapter Read (+15 PTS)' },
    '✓ Глава отмечена как прочитанная': { kz: '✓ Тарау оқылды деп белгіленді', en: '✓ Chapter Marked as Read' },
    '☆ В закладки': { kz: '☆ Бетбелгіге', en: '☆ Bookmark' },
    '★ В закладках': { kz: '★ Бетбелгіде', en: '★ Bookmarked' },
    // Lessons & Practice
    'ПРОГРАММА ОБУЧЕНИЯ': { kz: 'ОҚУ БАҒДАРЛАМАСЫ', en: 'CURRICULUM' },
    '1. Зачем это нужно?': { kz: '1. Бұл не үшін қажет?', en: '1. Why Does It Matter?' },
    '2. Что мы изучим?': { kz: '2. Нені үйренеміз?', en: '2. What You Will Learn' },
    '3. Самостоятельное задание': { kz: '3. Өзіндік тапсырма', en: '3. Independent Task' },
    'ВИЗУАЛЬНЫЙ 3D-ПРИМЕР И ОРТОГОНАЛЬНЫЕ ВИДЫ': { kz: 'ВИЗУАЛДЫ 3D-МЫСАЛ ЖӘНЕ ОРТОГОНАЛЬ КӨРІНІСТЕР', en: 'VISUAL 3D EXAMPLE & ORTHOGRAPHIC VIEWS' },
    'Повторить в Guided Build →': { kz: 'Guided Build-та қайталау →', en: 'Practice in Guided Build →' },
    'Проверить ответ и получить оценку ✓': { kz: 'Жауапты тексеріп баға алу ✓', en: 'Submit & Get Graded ✓' },
    'ПРАКТИКА — ТРЕНАЖЁРЫ, ПОСТРОЕНИЯ И ЗАДАНИЯ': { kz: 'ТӘЖІРИБЕ — ТРЕНАЖЕРЛЕР, САЛУ ЖӘНЕ ТАПСЫРМАЛАР', en: 'PRACTICE — TRAINERS, BUILDS & ASSIGNMENTS' },
    'Мои оценки и баллы →': { kz: 'Менің бағаларым мен ұпайларым →', en: 'My Grades & Points →' },
    'Лаборатория проекций (Метод Монжа)': { kz: 'Проекциялар зертханасы (Монж әдісі)', en: 'Projection Lab (Monge Method)' },
    'Открыть Лабораторию проекций →': { kz: 'Проекциялар зертханасын ашу →', en: 'Open Projection Lab →' },
    'Начать пошаговое построение →': { kz: 'Қадамдап құрастыруды бастау →', en: 'Start Guided Build →' },
    'Открыть тренировки →': { kz: 'Жаттығуларды ашу →', en: 'Open Drafting Drills →' },
    'Пройти испытания →': { kz: 'Сынақтардан өту →', en: 'Take Challenges →' },
    // Figures Inspector
    '✕ Закрыть инспектор': { kz: '✕ Инспекторды жабу', en: '✕ Close Inspector' },
    '+ Приблизить': { kz: '+ Жақындату', en: '+ Zoom In' },
    '− Отдалить': { kz: '− Алыстату', en: '− Zoom Out' },
    '↺ Сброс': { kz: '↺ Қалпына келтіру', en: '↺ Reset' },
    'Обозначения: ВКЛ': { kz: 'Белгілеулер: ҚОСУЛЫ', en: 'Labels: ON' },
    'Обозначения: ВЫКЛ': { kz: 'Белгілеулер: ӨШІРУЛІ', en: 'Labels: OFF' },
    'Каркас': { kz: 'Қаңқа', en: 'Wireframe' },
    'Грани': { kz: 'Жақтары', en: 'Faces' },
    'Вершины': { kz: 'Төбелері', en: 'Vertices' },
    'Рёбра': { kz: 'Қырлары', en: 'Edges' },
    'Геометрические свойства': { kz: 'Геометриялық қасиеттері', en: 'Geometric Properties' },
    'Примеры применения': { kz: 'Қолдану мысалдары', en: 'Real-World Applications' },
    'СХЕМАТИЧЕСКОЕ ПОСТРОЕНИЕ (ВИДЫ V / H / W)': { kz: 'СҰЛБАЛЫҚ САЛУ (V / H / W КӨРІНІСТЕРІ)', en: 'SCHEMATIC PROJECTION (V / H / W VIEWS)' },
    '📘 Открыть урок': { kz: '📘 Сабақты ашу', en: '📘 Open Lesson' },
    '🧭 Практическое задание →': { kz: '🧭 Тәжірибелік тапсырма →', en: '🧭 Practical Task →' },
    // Teacher Portal Topbar & Tabs
    'Главная': { kz: 'Басты бет', en: 'Overview' },
    'Студенты': { kz: 'Студенттер', en: 'Students' },
    'Группы': { kz: 'Топтар', en: 'Groups' },
    'Задания': { kz: 'Тапсырмалар', en: 'Assignments' },
    'Проверка работ': { kz: 'Жұмыстарды тексеру', en: 'Review Queue' },
    'Оценки': { kz: 'Бағалар', en: 'Grades' },
    'Аналитика': { kz: 'Талдау', en: 'Analytics' },
    'Мои студенты': { kz: 'Менің студенттерім', en: 'My Students' },
    'Учебные группы': { kz: 'Оқу топтары', en: 'Study Groups' },
    'Работы на проверку': { kz: 'Тексеруге жіберілген жұмыстар', en: 'Submissions to Grade' },
    'Журнал и исправление оценок': { kz: 'Баға журналы және түзету', en: 'Gradebook & Revisions' },
    'Профиль →': { kz: 'Профиль →', en: 'Profile →' },
    'Выставить оценку': { kz: 'Баға қою', en: 'Submit Grade' },
    'Изменить оценку': { kz: 'Бағаны өзгерту', en: 'Revise Grade' },
    'Сохранить новую оценку': { kz: 'Жаңа бағаны сақтау', en: 'Save Revised Grade' },
    'КОММЕНТАРИИ ПРЕПОДАВАТЕЛЯ': { kz: 'ОҚЫТУШЫ ТҮСІНДІРМЕЛЕРІ', en: 'TEACHER COMMENTS' },
    'Уменьшить анимацию интерфейса (Reduced Motion)': { kz: 'Интерфейс анимациясын азайту (Reduced Motion)', en: 'Reduce Interface Motion' },
    'ПРОДОЛЖИТЬ': { kz: 'ЖАЛҒАСТЫРУ', en: 'CONTINUE' },
    '3D-ЗАСТАВКА': { kz: '3D-КІРІСПЕ', en: '3D INTRO' }
  };

  function normalizeLang(code) {
    if (!code) return 'ru';
    const c = String(code).trim().toLowerCase();
    if (c === 'kk' || c === 'kz' || c === 'kk-kz') return 'kz';
    if (c === 'en' || c === 'en-us' || c === 'en-gb') return 'en';
    if (c === 'ru' || c === 'ru-ru') return 'ru';
    return 'ru';
  }

  function toHtmlLang(code) {
    const n = normalizeLang(code);
    return n === 'kz' ? 'kk' : n;
  }

  let currentLang = normalizeLang(localStorage.getItem('grafika_lang_v3') || 'ru');
  if (!DICT[currentLang]) currentLang = 'ru';

  const origTextMap = new WeakMap();
  const origPlaceholderMap = new WeakMap();
  const origTitleMap = new WeakMap();
  const origAriaMap = new WeakMap();

  const jsonState = {
    loaded: false,
    files: { ru: 'i18n/ru.json', kz: 'i18n/kk.json', en: 'i18n/en.json' }
  };

  function mergeJsonLocale(lang, data) {
    if (!data || typeof data !== 'object') return;
    const nLang = normalizeLang(lang);
    if (data.ui && typeof data.ui === 'object') {
      DICT[nLang] = Object.assign(DICT[nLang] || {}, data.ui);
    }
    if (data.phrases && typeof data.phrases === 'object') {
      Object.keys(data.phrases).forEach(ruKey => {
        if (!PHRASES[ruKey]) PHRASES[ruKey] = {};
        PHRASES[ruKey][nLang] = data.phrases[ruKey];
      });
    }
    if (Array.isArray(data.patterns)) {
      if (!window.GrafikaI18n) return;
      if (!window.GrafikaI18n.PATTERNS) window.GrafikaI18n.PATTERNS = { ru: [], kz: [], en: [] };
      if (!window.GrafikaI18n.PATTERNS[nLang]) window.GrafikaI18n.PATTERNS[nLang] = [];
      data.patterns.forEach(p => {
        if (!p || !p.pattern) return;
        try {
          const rx = new RegExp(p.pattern, p.flags || '');
          const exists = window.GrafikaI18n.PATTERNS[nLang].some(e => e[0].source === rx.source && e[1] === p.replace);
          if (!exists) window.GrafikaI18n.PATTERNS[nLang].push([rx, p.replace]);
        } catch (e) {}
      });
    }
  }

  function loadJsonLocales() {
    if (typeof fetch !== 'function') return Promise.resolve();
    const ver = '20261208-i18n2';
    const langs = ['ru', 'kz', 'en'];
    return Promise.all(langs.map(l =>
      fetch(`${jsonState.files[l]}?v=${ver}`, { cache: 'no-cache' })
        .then(r => (r.ok ? r.json() : null))
        .then(data => { if (data) mergeJsonLocale(l, data); })
        .catch(() => null)
    )).then(() => {
      jsonState.loaded = true;
      document.documentElement.setAttribute('lang', toHtmlLang(currentLang));
      isApplyingDOM = true;
      try { applyDOMLocalization(currentLang); } finally { isApplyingDOM = false; }
      window.dispatchEvent(new CustomEvent('grafika:i18nready', { detail: { lang: currentLang } }));
      if (currentLang !== 'ru') {
        window.dispatchEvent(new CustomEvent('grafika:langchange', { detail: { lang: currentLang } }));
      }
    });
  }

  function t(key) {
    return (DICT[currentLang] && DICT[currentLang][key]) || DICT.ru[key] || key;
  }

  let phrasesLowerCache = null;
  let phrasesLowerSize = 0;

  function getLowerHit(trimmed) {
    const keys = Object.keys(PHRASES);
    if (!phrasesLowerCache || phrasesLowerSize !== keys.length) {
      phrasesLowerCache = Object.create(null);
      for (let i = 0; i < keys.length; i++) {
        phrasesLowerCache[keys[i].toLowerCase()] = PHRASES[keys[i]];
      }
      phrasesLowerSize = keys.length;
    }
    return phrasesLowerCache[trimmed.toLowerCase()] || null;
  }

  function translatePhrase(text, lang) {
    const targetLang = normalizeLang(lang || currentLang);
    if (!text) return text;
    const trimmed = String(text).trim();
    if (!trimmed) return text;
    const hit = PHRASES[trimmed] || getLowerHit(trimmed);
    if (hit && hit[targetLang]) {
      let out = hit[targetLang];
      if (!PHRASES[trimmed] && trimmed === trimmed.toUpperCase() && trimmed !== trimmed.toLowerCase()) {
        out = out.toUpperCase();
      }
      return text.replace(trimmed, out);
    }
    const pats = window.GrafikaI18n && window.GrafikaI18n.PATTERNS && window.GrafikaI18n.PATTERNS[targetLang];
    if (pats) {
      for (let i = 0; i < pats.length; i++) {
        if (pats[i][0].test(trimmed)) {
          return text.replace(trimmed, trimmed.replace(pats[i][0], pats[i][1]));
        }
      }
    }
    return text;
  }

  function tr(text, lang) {
    return translatePhrase(text, lang || currentLang);
  }

  function isIgnoredNode(el) {
    if (!el) return false;
    if (el.closest && el.closest('[data-i18n-ignore]')) return true;
    return false;
  }

  function applyDOMLocalization(lang) {
    const targetLang = normalizeLang(lang || currentLang);

    // 1. Update page title & html lang attribute
    const titles = {
      ru: 'GRAFIX LAB — 3D-платформа инженерной графики',
      kz: 'GRAFIX LAB — Инженерлік графиканың 3D-платформасы',
      en: 'GRAFIX LAB — 3D Engineering Graphics Platform'
    };
    document.title = titles[targetLang] || titles.ru;
    document.documentElement.setAttribute('lang', toHtmlLang(targetLang));

    // 2. Translate all [data-i18n] elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
      if (isIgnoredNode(el)) return;
      const k = el.getAttribute('data-i18n');
      const val = (DICT[targetLang] && DICT[targetLang][k]) || DICT.ru[k];
      if (val) el.textContent = val;
    });

    // 3. Translate placeholders losslessly
    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
      if (isIgnoredNode(el)) return;
      if (!origPlaceholderMap.has(el)) {
        origPlaceholderMap.set(el, el.getAttribute('placeholder') || '');
      }
      const orig = origPlaceholderMap.get(el);
      const nextPh = translatePhrase(orig, targetLang);
      if (el.getAttribute('placeholder') !== nextPh) {
        el.setAttribute('placeholder', nextPh);
      }
    });

    // 3a. Translate title tooltips & aria-labels losslessly
    document.querySelectorAll('[title]').forEach(el => {
      if (isIgnoredNode(el)) return;
      if (!origTitleMap.has(el)) {
        origTitleMap.set(el, el.getAttribute('title') || '');
      }
      const orig = origTitleMap.get(el);
      const nextTitle = translatePhrase(orig, targetLang);
      if (el.getAttribute('title') !== nextTitle) {
        el.setAttribute('title', nextTitle);
      }
    });
    document.querySelectorAll('[aria-label]').forEach(el => {
      if (isIgnoredNode(el)) return;
      if (!origAriaMap.has(el)) {
        origAriaMap.set(el, el.getAttribute('aria-label') || '');
      }
      const orig = origAriaMap.get(el);
      const nextAria = translatePhrase(orig, targetLang);
      if (el.getAttribute('aria-label') !== nextAria) {
        el.setAttribute('aria-label', nextAria);
      }
    });

    // 3b. Translate <option> elements inside <select> dropdowns losslessly
    document.querySelectorAll('select option').forEach(opt => {
      if (opt.hasAttribute('data-i18n') || isIgnoredNode(opt)) return;
      if (!origTextMap.has(opt)) {
        origTextMap.set(opt, opt.textContent || '');
      }
      const orig = origTextMap.get(opt);
      const nextOpt = translatePhrase(orig, targetLang);
      if (opt.textContent !== nextOpt) {
        opt.textContent = nextOpt;
      }
    });

    // 4. Lossless text-node translation for static/dynamic UI strings in PHRASES
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.parentElement) return NodeFilter.FILTER_REJECT;
        const tag = node.parentElement.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        if (node.parentElement.hasAttribute('data-i18n') || isIgnoredNode(node.parentElement)) return NodeFilter.FILTER_REJECT;
        const trimmed = (node.nodeValue || '').trim();
        if (!trimmed) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let node;
    while ((node = walker.nextNode())) {
      const trimmed = node.nodeValue.trim();
      if (!origTextMap.has(node)) {
        const hasExact = Boolean(PHRASES[trimmed]);
        let hasPat = false;
        if (!hasExact && window.GrafikaI18n && window.GrafikaI18n.PATTERNS) {
          const allPats = [
            ...(window.GrafikaI18n.PATTERNS.ru || []),
            ...(window.GrafikaI18n.PATTERNS.kz || []),
            ...(window.GrafikaI18n.PATTERNS.en || [])
          ];
          hasPat = allPats.some(p => p[0].test(trimmed));
        }
        if (hasExact || hasPat) {
          origTextMap.set(node, node.nodeValue);
        }
      }
      if (origTextMap.has(node)) {
        const orig = origTextMap.get(node);
        const nextVal = translatePhrase(orig, targetLang);
        if (node.nodeValue !== nextVal) {
          node.nodeValue = nextVal;
        }
      }
    }
  }

  function auditDOM() {
    const lang = currentLang;
    const leaks = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        if (isIgnoredNode(p)) return NodeFilter.FILTER_REJECT;
        const rect = p.getBoundingClientRect ? p.getBoundingClientRect() : null;
        if (!rect || (rect.width === 0 && rect.height === 0)) return NodeFilter.FILTER_REJECT;
        const txt = (node.nodeValue || '').trim();
        if (!txt) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const ruOnlyRx = /[А-Яа-яЁё]{3,}/;
    const ruLeakInKzRx = /(Пожалуйста|Выберите|Открыть|Сохранить|Удалить|Назад в аккаунт|Вписать|Перспектива|Ортогональ|Выделение|Перемещение|Изменение|Геометрия|Настройки|Редактирование|Объекты сцены|Палитра цветов|Чертёжный редактор|Готовые|Сбросить)/;
    const allowSelfLang = /^(Русский|Қазақша|English)$/;
    let totalVisible = 0;
    let n;
    while ((n = walker.nextNode())) {
      const txt = n.nodeValue.trim();
      totalVisible++;
      if (allowSelfLang.test(txt)) continue;
      if (lang === 'en' && ruOnlyRx.test(txt)) {
        leaks.push({ tag: n.parentElement.tagName, id: n.parentElement.id || '', text: txt.slice(0, 120) });
      } else if (lang === 'kz' && ruLeakInKzRx.test(txt)) {
        leaks.push({ tag: n.parentElement.tagName, id: n.parentElement.id || '', text: txt.slice(0, 120) });
      }
    }
    return { lang, totalVisible, leakCount: leaks.length, samples: leaks.slice(0, 40) };
  }

  const LANG_META = {
    ru: { flag: '🇷🇺', name: 'Русский' },
    kz: { flag: '🇰🇿', name: 'Қазақша' },
    en: { flag: '🇬🇧', name: 'English' }
  };

  function syncLangDropdownUI(lang) {
    const meta = LANG_META[lang] || LANG_META.ru;
    document.querySelectorAll('.lang-btn, .lang-option-item').forEach(b => {
      const active = b.dataset.lang === lang;
      b.classList.toggle('active', active);
      if (b.hasAttribute('aria-checked')) b.setAttribute('aria-checked', active ? 'true' : 'false');
    });
    document.querySelectorAll('[data-lang-dropdown]').forEach(wrap => {
      const fEl = wrap.querySelector('.lang-trigger-flag');
      const nEl = wrap.querySelector('.lang-trigger-name');
      if (fEl) fEl.textContent = meta.flag;
      if (nEl) nEl.textContent = meta.name;
    });
  }

  let mutationTimer = null;
  let isApplyingDOM = false;

  function initLangDropdowns() {
    document.querySelectorAll('[data-lang-dropdown]').forEach(wrap => {
      if (wrap.dataset.langBound) return;
      wrap.dataset.langBound = '1';
      const trigger = wrap.querySelector('.lang-menu-trigger');
      if (trigger) {
        trigger.addEventListener('click', (e) => {
          e.stopPropagation();
          const willOpen = !wrap.classList.contains('open');
          document.querySelectorAll('[data-lang-dropdown].open').forEach(w => {
            w.classList.remove('open');
            const tBtn = w.querySelector('.lang-menu-trigger');
            if (tBtn) tBtn.setAttribute('aria-expanded', 'false');
          });
          if (willOpen) {
            wrap.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      }
      wrap.querySelectorAll('.lang-option-item').forEach(opt => {
        opt.addEventListener('click', (e) => {
          e.stopPropagation();
          const chosen = opt.dataset.lang;
          wrap.classList.remove('open');
          if (trigger) trigger.setAttribute('aria-expanded', 'false');
          if (chosen) setLang(chosen, true);
        });
      });
    });

    if (!window.__grafikaLangGlobalBound) {
      window.__grafikaLangGlobalBound = true;
      document.addEventListener('click', () => {
        document.querySelectorAll('[data-lang-dropdown].open').forEach(w => {
          w.classList.remove('open');
          const tBtn = w.querySelector('.lang-menu-trigger');
          if (tBtn) tBtn.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          document.querySelectorAll('[data-lang-dropdown].open').forEach(w => {
            w.classList.remove('open');
            const tBtn = w.querySelector('.lang-menu-trigger');
            if (tBtn) tBtn.setAttribute('aria-expanded', 'false');
          });
        }
      });

      // Automatically translate dynamically rendered content (Teacher Portal, Modals, Practice, Textbook)
      if (typeof MutationObserver !== 'undefined' && document.body) {
        const obs = new MutationObserver(() => {
          if (isApplyingDOM || currentLang === 'ru') return;
          if (mutationTimer) clearTimeout(mutationTimer);
          mutationTimer = setTimeout(() => {
            isApplyingDOM = true;
            try { applyDOMLocalization(currentLang); } finally { isApplyingDOM = false; }
          }, 45);
        });
        obs.observe(document.body, { childList: true, subtree: true });
      }
    }
    syncLangDropdownUI(currentLang);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangDropdowns);
  } else {
    initLangDropdowns();
  }

  function getLang() {
    return currentLang;
  }

  function setLang(lang, persistToAccount) {
    const norm = normalizeLang(lang);
    if (!DICT[norm]) return;
    currentLang = norm;
    localStorage.setItem('grafika_lang_v3', norm);
    document.documentElement.setAttribute('lang', toHtmlLang(norm));

    // Update active language buttons & dropdowns everywhere
    syncLangDropdownUI(norm);

    // Update registration language dropdowns if present
    document.querySelectorAll('.reg-lang-select').forEach(sel => {
      sel.value = norm;
    });

    // Persist into active account if logged in
    if (persistToAccount !== false && window.GrafikaAuth && window.GrafikaAuth.updateCurrentUserLang) {
      window.GrafikaAuth.updateCurrentUserLang(norm);
    }

    // Dispatch event first so dynamic modules re-render their localized data
    window.dispatchEvent(new CustomEvent('grafika:langchange', { detail: { lang: norm } }));

    // Apply DOM & phrase localization immediately and after dynamic renders settle
    isApplyingDOM = true;
    try { applyDOMLocalization(norm); } finally { isApplyingDOM = false; }
    setTimeout(() => {
      isApplyingDOM = true;
      try { applyDOMLocalization(norm); } finally { isApplyingDOM = false; }
    }, 60);
  }

  // Trigger JSON locale loading immediately on script init
  if (typeof window !== 'undefined') {
    setTimeout(() => { loadJsonLocales(); }, 0);
  }

  return {
    t,
    tr,
    getLang,
    setLang,
    normalizeLang,
    translatePhrase,
    applyDOMLocalization,
    loadJsonLocales,
    auditDOM,
    DICT,
    PHRASES
  };
})();
