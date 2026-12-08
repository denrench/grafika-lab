/* ==========================================================================
   GRAPHICA LAB — TOPIC-BASED PRACTICE ENGINE (js/practice.js)
   Completely separated from the pure-theory Textbook, linked 1-to-1 via:
   - topic_id   ('topic-01' .. 'topic-12')
   - chapter_id (1 .. 12)
   - task_id    ('task-01-quiz', 'task-01-match', 'task-01-lab', ...)
   - student_id (GrafikaAuth.getCurrentUser().id)
   Persists results independently in user.practiceResults + server DB sync.
   ========================================================================== */

window.GrafikaPractice = (function () {
  'use strict';

  let activeTopicId = null; // null = overview of all 12 topics; 'topic-01'..'topic-12' = topic detail
  let statusFilter = 'all'; // all | not_started | in_progress | done

  // Curated interactive matching / error-finding & hands-on lab tasks for all 12 topics
  const TOPIC_EXTRA_TASKS = {
    1: {
      matchTitle: 'Задание 2. Сопоставление видов графических документов',
      matchTypeLabel: 'Сопоставление',
      matchPrompt: 'Соотнесите каждый вид графического изображения с его точным назначением по ЕСКД:',
      pairs: [
        { left: 'Рабочий чертёж', right: 'Точные ортогональные виды и размеры для изготовления детали' },
        { left: 'Технический рисунок', right: 'Наглядное объёмное изображение от руки в аксонометрии' },
        { left: 'Эскиз', right: 'Временный чертёж от руки с соблюдением проекционных связей' }
      ],
      labTitle: 'Задание 3. Декомпозиция реального объекта в 3D-библиотеке',
      labTypeLabel: '3D-анализ',
      labView: 'figures',
      labBtn: 'Открыть библиотеку 3D-фигур →',
      labDesc: 'Откройте библиотеку 3D-фигур, выберите 2 базовых тела (призму и цилиндр), проанализируйте их грани и представьте, из каких примитивов состоит корпус кронштейна.',
      labChecks: [
        'Изучены базовые геометрические тела в 3D-инспекторе',
        'Определены оси пространства X, Y, Z для выбранного объекта',
        'Выделены видимые и скрытые элементы формы'
      ]
    },
    2: {
      matchTitle: 'Задание 2. Работа с типами линий ГОСТ 2.303-68',
      matchTypeLabel: 'Поиск и сопоставление',
      matchPrompt: 'Сопоставьте тип чертёжной линии с её областью применения:',
      pairs: [
        { left: 'Сплошная толстая (S)', right: 'Видимые контуры детали и рамка чертежа' },
        { left: 'Штриховая (S/2)', right: 'Невидимые внутренние контуры и пазы' },
        { left: 'Штрихпунктирная тонкая', right: 'Оси симметрии и центровые линии окружностей' }
      ],
      labTitle: 'Задание 3. Оформление чертежа и проверка штампа ЕСКД',
      labTypeLabel: 'Чертёжная работа',
      labView: 'album',
      labBtn: 'Открыть Альбом чертежей →',
      labDesc: 'Откройте первый разворот Альбома чертежей, проверьте отступы рамки (20 / 5 / 5 / 5 мм), контраст толщин линий и заполнение основной надписи.',
      labChecks: [
        'Проверены поля рамки чертежа (слева 20 мм, остальные 5 мм)',
        'Определены сплошные, штриховые и штрихпунктирные линии на листе',
        'Проверен масштаб и соответствие действительных размерных чисел'
      ]
    },
    3: {
      matchTitle: 'Задание 2. Геометрические построения и сопряжения',
      matchTypeLabel: 'Определение элементов',
      matchPrompt: 'Сопоставьте геометрическую операцию с её ключевым правилом:',
      pairs: [
        { left: 'Серединный перпендикуляр', right: 'Пересечение двух дуг радиусом больше половины отрезка' },
        { left: 'Сопряжение двух прямых дугой R', right: 'Нахождение центра O на расстоянии R и точек касания T1, T2' },
        { left: 'Деление отрезка на равные части', right: 'Вспомогательный луч с равными засечками и параллельные прямые' }
      ],
      labTitle: 'Задание 3. Интерактивное построение сопряжения дугой',
      labTypeLabel: 'Интерактивное построение',
      labView: 'training',
      labBtn: 'Открыть Чертёжные тренировки →',
      labDesc: 'Перейдите в модуль «Чертёжные тренировки», выберите построение сопряжения, измените радиус R и пройдите все шаги нахождения центра и точек касания.',
      labChecks: [
        'Определено положение центра сопряжения O при выбранном радиусе R',
        'Найдены перпендикуляры к сторонам угла для точек касания T1 и T2',
        'Проверена плавность перехода дуги в прямые участки'
      ]
    },
    4: {
      matchTitle: 'Задание 2. Свойства плоских геометрических фигур',
      matchTypeLabel: 'Определение элементов',
      matchPrompt: 'Соотнесите геометрическую фигуру с правилом её точного построения:',
      pairs: [
        { left: 'Правильный шестиугольник', right: 'Сторона равна радиусу описанной окружности (a = R)' },
        { left: 'Окружность', right: 'Задаётся пересечением двух центровых штрихпунктирных осей и Ø = 2R' },
        { left: 'Правильный треугольник', right: 'Строится делением окружности на 3 равные части по 120°' }
      ],
      labTitle: 'Задание 3. Построение многоугольников и сопряжённых контуров',
      labTypeLabel: 'Чертёжная работа',
      labView: 'training',
      labBtn: 'Перейти к чертёжной тренировке →',
      labDesc: 'Отработайте деление окружности и построение сопряжённых контуров в модуле чертёжных тренировок, контролируя симметрию по осям.',
      labChecks: [
        'Проведены взаимно перпендикулярные центровые оси окружности',
        'Выполнено деление окружности на равные сектора',
        'Проверена точность замыкания контура многоугольника'
      ]
    },
    5: {
      matchTitle: 'Задание 2. Свойства многогранников и тел вращения',
      matchTypeLabel: 'Сопоставление',
      matchPrompt: 'Сопоставьте геометрическое тело с его ключевой характеристикой:',
      pairs: [
        { left: 'Куб (гексаэдр)', right: '6 плоских граней, 8 вершин и 12 равных рёбер' },
        { left: 'Цилиндр', right: 'Тело вращения прямоугольника вокруг оси; вид сверху — окружность' },
        { left: 'Пирамида', right: 'Многогранник с основанием и боковыми треугольными гранями в общей вершине' }
      ],
      labTitle: 'Задание 3. Исследование объёмных тел в 3D-инспекторе',
      labTypeLabel: 'Работа с 3D-объектами',
      labView: 'figures',
      labBtn: 'Открыть 3D-библиотеку фигур →',
      labDesc: 'Откройте 3D-библиотеку фигур, сравните многогранники (призму, пирамиду) и тела вращения (цилиндр, конус, сферу) при вращении модели.',
      labChecks: [
        'Изучены вершины, рёбра и грани многогранников',
        'Проверены проекции цилиндра и конуса с разных ракурсов',
        'Определена ось вращения для тел вращения'
      ]
    },
    6: {
      matchTitle: 'Задание 2. Соотнесение видов и плоскостей проекций',
      matchTypeLabel: 'Работа с проекциями',
      matchPrompt: 'Сопоставьте основной вид чертежа с плоскостью проецирования и направлением взгляда:',
      pairs: [
        { left: 'Главный вид (спереди)', right: 'Фронтальная плоскость V — даёт максимум информации о форме' },
        { left: 'Вид сверху', right: 'Горизонтальная плоскость H — располагается строго под главным видом' },
        { left: 'Вид слева', right: 'Профильная плоскость W — располагается строго справа от главного вида' }
      ],
      labTitle: 'Задание 3. Анализ видов объекта в Лаборатории проекций',
      labTypeLabel: 'Лаборатория проекций',
      labView: 'projection',
      labBtn: 'Открыть Лабораторию проекций →',
      labDesc: 'Вращайте 3D-деталь в Лаборатории проекций и сравните, как меняются контуры на главном виде, виде сверху и виде слева.',
      labChecks: [
        'Определён главный вид детали на плоскости V',
        'Проверено расположение видов H и W относительно главного вида',
        'Включено отображение скрытых рёбер для анализа внутренних элементов'
      ]
    },
    7: {
      matchTitle: 'Задание 2. Проекционные связи и координаты Монжа',
      matchTypeLabel: 'Работа с проекциями',
      matchPrompt: 'Соотнесите пару видов с общей координатой, которая их связывает:',
      pairs: [
        { left: 'Вид спереди (V) и Вид сверху (H)', right: 'Связаны вертикальными линиями по координате длины X' },
        { left: 'Вид спереди (V) и Вид слева (W)', right: 'Связаны горизонтальными линиями по координате высоты Z' },
        { left: 'Вид сверху (H) и Вид слева (W)', right: 'Связаны через постоянную прямую 45° по координате глубины Y' }
      ],
      labTitle: 'Задание 3. Определение верной проекции по 3D-модели',
      labTypeLabel: 'Испытание чтения',
      labView: 'challenges',
      labBtn: 'Открыть Испытания проекций →',
      labDesc: 'Пройдите интерактивное испытание пространственного мышления: изучите 3D-деталь и выберите верный ортогональный вид среди четырёх чертежей.',
      labChecks: [
        'Проверено совпадение ширины (X) между видами V и H',
        'Проверена передача глубины (Y) через линию 45°',
        'Выбран верный ортогональный чертёж в испытании'
      ]
    },
    8: {
      matchTitle: 'Задание 2. Правила изометрического проецирования',
      matchTypeLabel: 'Сопоставление',
      matchPrompt: 'Сопоставьте элемент изометрии с его геометрическим параметром:',
      pairs: [
        { left: 'Углы между осями X, Y, Z', right: 'Равны 120° (оси X и Y наклонены на 30° к горизонтали)' },
        { left: 'Окружность в изометрии', right: 'Проецируется в изометрический овал (эллипс)' },
        { left: 'Ось высоты Z', right: 'Направлена строго вертикально вверх' }
      ],
      labTitle: 'Задание 3. Создание объёмной фигуры в 3D-конструкторе',
      labTypeLabel: '3D-конструктор',
      labView: 'builder',
      labBtn: 'Открыть 3D-конструктор →',
      labDesc: 'Соберите в Изометрическом 3D-конструкторе ступенчатую деталь из 2–3 примитивов с привязкой к сетке и проверьте её изометрический вид.',
      labChecks: [
        'Размещено базовое основание детали на сетке',
        'Добавлен верхний выступ или цилиндрический элемент по осям X, Y, Z',
        'Проверен изометрический и ортогональный режимы отображения'
      ]
    },
    9: {
      matchTitle: 'Задание 2. Поиск ошибок в расстановке размеров ГОСТ 2.307',
      matchTypeLabel: 'Поиск ошибок на чертеже',
      matchPrompt: 'Соотнесите размерный знак или правило с его корректным применением:',
      pairs: [
        { left: 'Знак Ø перед числом', right: 'Обозначает диаметр окружности или цилиндрического отверстия' },
        { left: 'Знак R перед числом', right: 'Обозначает радиус дуги скругления (со стрелкой из центра)' },
        { left: 'Расстояние размерной линии от контура', right: 'Не менее 10 мм; размерные линии не должны пересекаться' }
      ],
      labTitle: 'Задание 3. Анализ размерных цепей в Альбоме чертежей',
      labTypeLabel: 'Чертёжная работа',
      labView: 'album',
      labBtn: 'Открыть Альбом с размерами →',
      labDesc: 'Откройте Альбом чертежей, включите отображение размеров и проверьте отсутствие дублирования габаритных и поэлементных размеров.',
      labChecks: [
        'Выделены габаритные размеры (длина, ширина, высота)',
        'Проверена правильность обозначений Ø и R на листе',
        'Убедились, что ни один размер не повторяется на разных видах'
      ]
    },
    10: {
      matchTitle: 'Задание 2. Отличия разрезов и сечений',
      matchTypeLabel: 'Сопоставление',
      matchPrompt: 'Сопоставьте вид изображения с правилом его выполнения по ГОСТ 2.305:',
      pairs: [
        { left: 'Разрез', right: 'Показывает то, что в секущей плоскости И то, что расположено за ней' },
        { left: 'Сечение', right: 'Показывает ТОЛЬКО фигуру, попавшую непосредственно в секущую плоскость' },
        { left: 'Штриховка металла', right: 'Выполняется сплошными тонкими линиями под углом 45°' }
      ],
      labTitle: 'Задание 3. Чтение чертежей с разрезами в Альбоме',
      labTypeLabel: 'Чертёжная работа',
      labView: 'album',
      labBtn: 'Изучить разрезы в Альбоме →',
      labDesc: 'Откройте листы с разрезами в Альбоме чертежей, используйте пошаговый просмотр этапов (1/4 → 4/4) и проанализируйте заштрихованные стенки детали.',
      labChecks: [
        'Определено положение секущей плоскости на чертеже',
        'Отделены пустоты (отверстия без штриховки) от материала стенки',
        'Проверено соединение половины вида с половиной разреза по оси симметрии'
      ]
    },
    11: {
      matchTitle: 'Задание 2. Анализ составной инженерной детали',
      matchTypeLabel: 'Определение элементов',
      matchPrompt: 'Соотнесите этап анализа сложного объекта с его результатом:',
      pairs: [
        { left: 'Мысленная декомпозиция', right: 'Разбиение детали на призму, цилиндр, ребро жёсткости и паз' },
        { left: 'Анализ вырезов и отверстий', right: 'Выявление внутренних контуров, требующих штриховых линий или разреза' },
        { left: 'Проверка соосности и симметрии', right: 'Упрощение чертежа за счёт базовых осей симметрии' }
      ],
      labTitle: 'Задание 3. Пошаговая сборка сложной ступенчатой детали',
      labTypeLabel: 'Пошаговое 3D-построение',
      labView: 'guided',
      labBtn: 'Открыть Guided Build →',
      labDesc: 'Выполните пошаговое построение составной детали в модуле Guided Build, соблюдая точные миллиметровые координаты каждого элемента.',
      labChecks: [
        'Построено базовое основание сложной детали',
        'Добавлены конструктивные элементы с соблюдением размеров',
        'Выполнена проверка готовой конструкции'
      ]
    },
    12: {
      matchTitle: 'Задание 2. Переход от 2D-чертежа к 3D-модели (CAD)',
      matchTypeLabel: 'Сопоставление',
      matchPrompt: 'Сопоставьте этап 3D-моделирования по чертежу с операцией CAD:',
      pairs: [
        { left: 'Чтение 3 проекций (V, H, W)', right: 'Определение габаритов X×Y×Z и базового контура детали' },
        { left: 'Выдавливание и вращение', right: 'Создание базового объёмного тела из 2D-эскиза' },
        { left: 'Булевы вырезы и проверка видов', right: 'Формирование пазов/отверстий и сверка 3D-модели с чертежом' }
      ],
      labTitle: 'Задание 3. Создание 3D-модели по чертежу в конструкторе',
      labTypeLabel: 'Итоговая 3D-работа',
      labView: 'builder',
      labBtn: 'Создать 3D-модель в конструкторе →',
      labDesc: 'Спроектируйте и сохраните собственную 3D-модель в конструкторе по изученным ортогональным проекциям и проверьте её на всех трёх видах.',
      labChecks: [
        'Собрана 3D-модель детали с точными пропорциями',
        'Проверено совпадение видов спереди, сверху и слева',
        'Конструкция сохранена в профиле студента'
      ]
    }
  };

  function getChapters() {
    if (!window.GrafikaTextbook || !window.GrafikaTextbook.CHAPTERS) return [];
    const base = window.GrafikaTextbook.CHAPTERS;
    const lang = (window.GrafikaI18n && window.GrafikaI18n.getLang) ? window.GrafikaI18n.getLang() : 'ru';
    const loc = (window.GrafikaLocalesEdu && window.GrafikaLocalesEdu.getLocalizedChapters)
      ? window.GrafikaLocalesEdu.getLocalizedChapters(base, lang)
      : base;
    return loc.map((ch, idx) => Object.assign({}, base[idx], ch, {
      topic_id: `topic-${String(ch.id).padStart(2, '0')}`,
      chapter_id: ch.id
    }));
  }

  function getPracticeResults(user) {
    if (!user) return {};
    if (!user.practiceResults || typeof user.practiceResults !== 'object') {
      user.practiceResults = {};
    }
    return user.practiceResults;
  }

  function getTasksForTopic(ch) {
    const tid = ch.topic_id;
    const num = String(ch.id).padStart(2, '0');
    const extra = TOPIC_EXTRA_TASKS[ch.id] || TOPIC_EXTRA_TASKS[1];
    return [
      {
        task_id: `task-${num}-quiz`,
        topic_id: tid,
        chapter_id: ch.id,
        type: 'quiz',
        typeLabel: 'Тест по теме',
        title: `Задание 1. Проверка понимания темы «${ch.title}»`,
        questions: ch.quiz || []
      },
      {
        task_id: `task-${num}-match`,
        topic_id: tid,
        chapter_id: ch.id,
        type: 'match',
        typeLabel: extra.matchTypeLabel,
        title: extra.matchTitle,
        prompt: extra.matchPrompt,
        pairs: extra.pairs
      },
      {
        task_id: `task-${num}-lab`,
        topic_id: tid,
        chapter_id: ch.id,
        type: 'lab',
        typeLabel: extra.labTypeLabel,
        title: extra.labTitle,
        desc: extra.labDesc,
        labView: extra.labView,
        labBtn: extra.labBtn,
        checks: extra.labChecks
      }
    ];
  }

  function saveTaskResult(task, scorePct, errorsList, recommendation) {
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (!user) return null;
    const results = getPracticeResults(user);
    const prev = results[task.task_id] || {};
    const attempts = (prev.attempts || 0) + 1;
    const passed = scorePct >= 60;
    const bestScore = Math.max(prev.score || 0, scorePct);
    const record = {
      task_id: task.task_id,
      topic_id: task.topic_id,
      chapter_id: task.chapter_id,
      student_id: user.id,
      title: task.title,
      type: task.type,
      score: bestScore,
      lastScore: scorePct,
      status: passed ? 'done' : 'in_progress',
      attempts,
      errors: errorsList || [],
      recommendation: recommendation || (passed ? 'Отличный результат! Переходите к следующему заданию.' : 'Повторите теорию в соответствующей главе учебника и попробуйте ещё раз.'),
      updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };
    results[task.task_id] = record;

    // Sync into gradesHistory & topicStats so Results page & Teacher Portal display it
    if (!Array.isArray(user.gradesHistory)) user.gradesHistory = [];
    const ch = getChapters().find(c => c.topic_id === task.topic_id);
    const gradeLabel = scorePct >= 90 ? 'Отлично' : scorePct >= 75 ? 'Хорошо' : scorePct >= 60 ? 'Зачтено' : 'Требует повторения';
    const existingGradeIdx = user.gradesHistory.findIndex(g => g.id === `prac_${task.task_id}`);
    const gradeEntry = {
      id: `prac_${task.task_id}`,
      lessonId: task.topic_id,
      lessonTitle: ch ? ch.title : task.topic_id,
      taskTitle: task.title,
      date: new Date().toISOString().slice(0, 10),
      resultPct: bestScore,
      gradeLabel,
      pointsAwarded: passed ? 20 : 0,
      status: passed ? 'done' : 'in_progress',
      attempts,
      strengths: passed ? 'Уверенное применение теоретического материала на практике.' : 'Задание выполнено частично.',
      errors: (errorsList && errorsList.length) ? errorsList.join('; ') : 'Ошибок не обнаружено.',
      recommendation: record.recommendation
    };
    if (existingGradeIdx !== -1) user.gradesHistory[existingGradeIdx] = gradeEntry;
    else user.gradesHistory.unshift(gradeEntry);

    if (!user.topicStats) user.topicStats = {};
    if (ch) user.topicStats[ch.title] = bestScore;

    user.lastActivity = record.updatedAt;
    window.GrafikaAuth.saveCurrentUser(user);

    if (passed && window.GrafikaAuth.awardPoints) {
      const aw = window.GrafikaAuth.awardPoints(`practice_task:${task.task_id}`, 20, `Практика: ${task.title} (${scorePct}%)`);
      if (window.GrafikaShowToast) {
        window.GrafikaShowToast(aw.duplicate ? `Задание сохранено (${scorePct}%)` : `Задание выполнено (${scorePct}%)! +20 PTS`);
      }
    } else if (window.GrafikaShowToast) {
      window.GrafikaShowToast(`Результат сохранён: ${scorePct}%. Попробуйте улучшить результат!`);
    }

    if (window.GrafikaEdu && window.GrafikaEdu.syncAllAccountUI) {
      window.GrafikaEdu.syncAllAccountUI();
    }
    return record;
  }

  function calcTopicStats(ch, results) {
    const tasks = getTasksForTopic(ch);
    const total = tasks.length;
    let done = 0;
    let attempted = 0;
    let scoreSum = 0;
    tasks.forEach(t => {
      const r = results[t.task_id];
      if (r) {
        attempted++;
        if (r.status === 'done') done++;
        scoreSum += (r.score || 0);
      }
    });
    const pct = total ? Math.round((done / total) * 100) : 0;
    const avg = attempted ? Math.round(scoreSum / attempted) : 0;
    const status = done === total ? 'done' : (attempted > 0 ? 'in_progress' : 'not_started');
    const statusText = status === 'done' ? 'Выполнено ✓' : status === 'in_progress' ? 'В процессе' : 'Не начато';
    return { tasks, total, done, attempted, pct, avg, status, statusText };
  }

  function openTopic(topicId) {
    activeTopicId = topicId;
    if (window.GrafikaSwitchView) {
      window.GrafikaSwitchView('practice');
    }
    renderPracticeHub();
    const sec = document.getElementById('view-practice');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openTextbookChapter(chapterId) {
    if (window.GrafikaSwitchView) window.GrafikaSwitchView('textbook');
    if (window.GrafikaTextbook && window.GrafikaTextbook.openChapter) {
      window.GrafikaTextbook.openChapter(chapterId, 'theory');
    }
  }

  function renderTopicOverview(root, chapters, results) {
    let totalTasks = 0;
    let totalDone = 0;
    let scoreSum = 0;
    let scoredCount = 0;

    const enriched = chapters.map(ch => {
      const st = calcTopicStats(ch, results);
      totalTasks += st.total;
      totalDone += st.done;
      if (st.attempted > 0) { scoreSum += st.avg; scoredCount++; }
      return { ch, st };
    });

    const overallPct = totalTasks ? Math.round((totalDone / totalTasks) * 100) : 0;
    const overallAvg = scoredCount ? Math.round(scoreSum / scoredCount) : 0;

    const filtered = enriched.filter(({ st }) => statusFilter === 'all' || st.status === statusFilter);
    const lang = (window.GrafikaI18n && window.GrafikaI18n.getLang) ? window.GrafikaI18n.getLang() : 'ru';
    const topicPrefix = lang === 'en' ? 'TOPIC' : lang === 'kz' ? 'ТАҚЫРЫП' : 'ТЕМА';
    const tasksLbl = lang === 'en' ? 'Tasks:' : lang === 'kz' ? 'Тапсырма:' : 'Заданий:';

    root.innerHTML = `
      <div class="prac-summary-strip dash-card">
        <div class="prac-sum-metrics">
          <div class="prac-sum-item">
            <span class="mono-muted">ВЫПОЛНЕНО ЗАДАНИЙ</span>
            <strong>${totalDone} / ${totalTasks}</strong>
          </div>
          <div class="prac-sum-item">
            <span class="mono-muted">ОБЩИЙ ПРОГРЕСС ПРАКТИКИ</span>
            <strong class="accent-cyan">${overallPct}%</strong>
          </div>
          <div class="prac-sum-item">
            <span class="mono-muted">СРЕДНИЙ БАЛЛ</span>
            <strong>${overallAvg ? overallAvg + '%' : '—'}</strong>
          </div>
        </div>
        <div class="prac-filter-pills" role="group">
          <button class="mode-btn ${statusFilter === 'all' ? 'active' : ''}" data-pfilter="all">Все темы (12)</button>
          <button class="mode-btn ${statusFilter === 'not_started' ? 'active' : ''}" data-pfilter="not_started">Не начатые</button>
          <button class="mode-btn ${statusFilter === 'in_progress' ? 'active' : ''}" data-pfilter="in_progress">В процессе</button>
          <button class="mode-btn ${statusFilter === 'done' ? 'active' : ''}" data-pfilter="done">Выполненные</button>
        </div>
      </div>

      <div class="prac-topics-grid">
        ${filtered.length ? filtered.map(({ ch, st }) => `
          <div class="prac-topic-card dash-card status-${st.status}" data-topic-card="${ch.topic_id}">
            <div class="prac-tc-head">
              <span class="prac-tc-num">${topicPrefix} ${ch.num}</span>
              <span class="prac-status-pill st-${st.status}">${st.statusText}</span>
            </div>
            <h3 class="prac-tc-title">${ch.title}</h3>
            <p class="prac-tc-desc">${ch.subtitle}</p>
            <div class="prac-tc-progress">
              <div class="prac-tc-meta">
                <span>${tasksLbl} <strong>${st.done} / ${st.total}</strong></span>
                <span class="accent-cyan"><strong>${st.pct}%</strong></span>
              </div>
              <div class="lp-track"><div class="lp-fill" style="width:${st.pct}%;"></div></div>
            </div>
            <div class="prac-tc-actions">
              ${st.done >= st.total && st.total > 0
                ? `<span class="prac-locked-done-pill">✓ Выполнено • ${st.pct}%</span>`
                : `<button type="button" class="btn-primary small" data-open-topic="${ch.topic_id}">Перейти к заданиям →</button>`}
              <button type="button" class="btn-ghost small" data-open-chapter="${ch.chapter_id}">📖 Учебник</button>
            </div>
          </div>
        `).join('') : `<div class="dash-card"><p class="mono-muted">Нет тем с выбранным статусом фильтра.</p></div>`}
      </div>
    `;

    root.querySelectorAll('[data-pfilter]').forEach(btn => {
      btn.addEventListener('click', () => {
        statusFilter = btn.dataset.pfilter;
        renderPracticeHub();
      });
    });

    root.querySelectorAll('[data-open-topic]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTopicId = btn.dataset.openTopic;
        renderPracticeHub();
      });
    });

    root.querySelectorAll('[data-open-chapter]').forEach(btn => {
      btn.addEventListener('click', () => {
        openTextbookChapter(parseInt(btn.dataset.openChapter, 10));
      });
    });
  }

  function renderTopicDetail(root, ch, results) {
    const st = calcTopicStats(ch, results);

    const tasksHtml = st.tasks.map((task) => {
      const saved = results[task.task_id];
      const badgeCls = saved && saved.status === 'done' ? 'st-done' : saved ? 'st-in_progress' : 'st-not_started';
      const badgeTxt = saved && saved.status === 'done' ? `Выполнено • ${saved.score}%` : saved ? `Попыток: ${saved.attempts} • ${saved.score}%` : 'Не выполнено';

      let bodyHtml = '';
      if (task.type === 'quiz') {
        const savedQuiz = (window.GrafikaAuth && window.GrafikaAuth.getCompletedTest)
          ? window.GrafikaAuth.getCompletedTest('practice:' + task.task_id)
          : null;
        const isLocked = Boolean(savedQuiz && savedQuiz.locked);
        bodyHtml = `
          ${isLocked ? `
            <div class="test-locked-banner">
              <span>✓ Тест завершён • Верно ${savedQuiz.correctCount} из ${savedQuiz.totalCount} (${savedQuiz.pct}%) • Ответы заблокированы</span>
              <span class="mono-muted">${savedQuiz.completedAt || ''}</span>
            </div>
          ` : ''}
          <div class="edu-quiz-list ${isLocked ? 'test-locked' : ''}" data-prac-quiz-box="${task.task_id}">
            ${task.questions.map((q, qi) => {
              const pickedVal = isLocked && savedQuiz.answers ? savedQuiz.answers[qi] : -1;
              const isQCorrect = isLocked && pickedVal === q.ans;
              return `
                <div class="edu-quiz-item">
                  <div class="edu-q-title">${qi + 1}. ${q.q}</div>
                  <div class="edu-q-opts">
                    ${q.opts.map((opt, oi) => {
                      let cls = 'edu-radio-opt';
                      let tag = '';
                      if (isLocked) {
                        cls += ' test-opt-locked';
                        if (oi === q.ans) {
                          cls += ' test-opt-correct';
                          tag = `<span class="test-opt-tag is-ok">${pickedVal === oi ? '✓ Верно' : '✓ Правильный ответ'}</span>`;
                        } else if (pickedVal === oi) {
                          cls += ' test-opt-wrong';
                          tag = `<span class="test-opt-tag is-err">✕ Ваш ответ</span>`;
                        }
                      }
                      return `
                        <label class="${cls}">
                          <input type="radio" name="pq-${task.task_id}-${qi}" value="${oi}" ${pickedVal === oi ? 'checked' : ''} ${isLocked ? 'disabled' : ''} />
                          <span>${opt}</span>
                          ${tag}
                        </label>
                      `;
                    }).join('')}
                  </div>
                  ${isLocked ? `<div class="test-q-explain ${isQCorrect ? '' : 'is-err'}">${isQCorrect ? '✓ Верно!' : '✕ Неверно.'} ${q.exp}</div>` : `<div class="tb-q-feedback" id="pq-fb-${task.task_id}-${qi}"></div>`}
                </div>
              `;
            }).join('')}
          </div>
          <div class="prac-task-actions">
            <button type="button" class="btn-primary small" data-submit-quiz="${task.task_id}" disabled>${isLocked ? 'Тест завершён ✓' : `Завершить тест (0 / ${task.questions.length})`}</button>
            <span class="mono-muted" id="pq-sum-${task.task_id}">${isLocked ? `Результат: ${savedQuiz.pct}% (верно ${savedQuiz.correctCount}, ошибок ${savedQuiz.wrongCount})` : ''}</span>
          </div>
        `;
      } else if (task.type === 'match') {
        const curUser = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
        const serverLocked = Boolean(curUser && curUser.completedPracticeTasks && curUser.completedPracticeTasks[task.task_id]);
        const isMatchLocked = serverLocked || Boolean(saved && saved.status === 'done');
        const rightOpts = task.pairs.map((p, idx) => ({ idx, text: p.right }));
        const rotated = rightOpts.slice(1).concat(rightOpts.slice(0, 1));
        bodyHtml = `
          ${isMatchLocked ? `<div class="test-locked-banner"><span>✓ Задание успешно выполнено (${saved ? saved.score : 100}%) • Повторное прохождение заблокировано</span></div>` : ''}
          <p class="prac-task-prompt">${task.prompt}</p>
          <div class="prac-match-list ${isMatchLocked ? 'test-locked' : ''}">
            ${task.pairs.map((p, pi) => `
              <div class="prac-match-row">
                <div class="prac-match-left"><strong>${pi + 1}. ${p.left}</strong></div>
                <select class="prac-match-select" id="pm-${task.task_id}-${pi}" ${isMatchLocked ? 'disabled' : ''}>
                  <option value="">— Выберите соответствие —</option>
                  ${rotated.map(ro => `<option value="${ro.idx}" ${isMatchLocked && ro.idx === pi ? 'selected' : ''}>${ro.text}</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
          <div class="prac-task-actions">
            ${isMatchLocked
              ? `<span class="prac-locked-done-pill">✓ Выполнено • ${saved ? saved.score : 100}%</span>`
              : `<button type="button" class="btn-primary small" data-submit-match="${task.task_id}">Завершить задание</button>`}
            <span class="mono-muted" id="pm-sum-${task.task_id}"></span>
          </div>
        `;
      } else if (task.type === 'lab') {
        const curUser = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
        const serverLocked = Boolean(curUser && curUser.completedPracticeTasks && curUser.completedPracticeTasks[task.task_id]);
        const isLabLocked = serverLocked || Boolean(saved && saved.status === 'done');
        bodyHtml = `
          ${isLabLocked ? `<div class="test-locked-banner"><span>✓ Практическая работа выполнена (${saved ? saved.score : 100}%) • Изменение результата заблокировано</span></div>` : ''}
          <p class="prac-task-prompt">${task.desc}</p>
          <div class="prac-lab-checks ${isLabLocked ? 'test-locked' : ''}">
            ${task.checks.map((chk, ci) => `
              <label class="prac-check-item">
                <input type="checkbox" class="prac-lab-cb-${task.task_id}" value="${ci}" ${isLabLocked ? 'checked disabled' : ''} />
                <span>${chk}</span>
              </label>
            `).join('')}
          </div>
          <div class="prac-task-actions">
            ${isLabLocked
              ? `<span class="prac-locked-done-pill">✓ Выполнено • ${saved ? saved.score : 100}%</span>`
              : `<button type="button" class="btn-secondary small" data-launch-lab="${task.labView}">${task.labBtn}</button>
                 <button type="button" class="btn-primary small" data-submit-lab="${task.task_id}">Завершить задание</button>`}
          </div>
        `;
      }

      const savedMeta = saved ? `
        <div class="prac-saved-report">
          <div><strong>Оценка:</strong> ${saved.score}% • <strong>Попыток:</strong> ${saved.attempts} • <strong>Обновлено:</strong> ${saved.updatedAt}</div>
          ${saved.errors && saved.errors.length ? `<div class="prac-err-line"><strong>Ошибки:</strong> ${saved.errors.join(' | ')}</div>` : ''}
          <div class="mono-muted"><strong>Рекомендация:</strong> ${saved.recommendation}</div>
        </div>
      ` : '';

      return `
        <div class="prac-task-card dash-card" data-task-id="${task.task_id}" data-topic-id="${task.topic_id}">
          <div class="prac-task-head">
            <div>
              <span class="tech-badge cyan">${task.typeLabel}</span>
              <h3 class="prac-task-title">${task.title}</h3>
            </div>
            <span class="prac-status-pill ${badgeCls}">${badgeTxt}</span>
          </div>
          ${bodyHtml}
          ${savedMeta}
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="prac-detail-header dash-card" data-topic-id="${ch.topic_id}">
        <div class="prac-detail-top">
          <button type="button" class="btn-ghost small" id="prac-back-all">← Все темы практики</button>
          <button type="button" class="btn-secondary small" id="prac-open-textbook" data-chapter-id="${ch.chapter_id}">📖 Изучить тему в учебнике</button>
        </div>
        <div class="prac-detail-title-row">
          <div>
            <span class="tech-kicker">ТЕМА ${ch.num} • ID: ${ch.topic_id}</span>
            <h2 class="prac-detail-title">${ch.title}</h2>
            <p class="prac-tc-desc">${ch.subtitle}</p>
          </div>
          <div class="prac-detail-stat">
            <span>Выполнено: <strong>${st.done} / ${st.total}</strong> (${st.pct}%)</span>
            <div class="lp-track" style="width:180px;margin-top:6px;"><div class="lp-fill" style="width:${st.pct}%;"></div></div>
          </div>
        </div>
      </div>

      <div class="prac-tasks-stack">
        ${tasksHtml}
      </div>
    `;

    const backBtn = document.getElementById('prac-back-all');
    if (backBtn) backBtn.addEventListener('click', () => { activeTopicId = null; renderPracticeHub(); });

    const tbBtn = document.getElementById('prac-open-textbook');
    if (tbBtn) tbBtn.addEventListener('click', () => openTextbookChapter(ch.chapter_id));

    // Bind Quiz dynamic enable + permanent lock on submission
    root.querySelectorAll('[data-prac-quiz-box]').forEach(box => {
      const tid = box.dataset.pracQuizBox;
      const task = st.tasks.find(t => t.task_id === tid);
      const btn = root.querySelector(`[data-submit-quiz="${tid}"]`);
      if (!task || !btn) return;
      const alreadyLocked = window.GrafikaAuth && window.GrafikaAuth.getCompletedTest && window.GrafikaAuth.getCompletedTest('practice:' + tid);
      if (alreadyLocked) return;
      const updateBtn = () => {
        let answered = 0;
        task.questions.forEach((_, qi) => {
          if (box.querySelector(`input[name="pq-${tid}-${qi}"]:checked`)) answered++;
        });
        btn.disabled = answered < task.questions.length;
        btn.textContent = answered === task.questions.length
          ? 'Завершить тест ✓'
          : `Завершить тест (${answered} / ${task.questions.length})`;
      };
      box.addEventListener('change', updateBtn);
      updateBtn();
    });

    root.querySelectorAll('[data-submit-quiz]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.submitQuiz;
        const task = st.tasks.find(t => t.task_id === tid);
        if (!task) return;
        // Hard logic guard: never allow re-submission of a completed test
        if (window.GrafikaAuth && window.GrafikaAuth.getCompletedTest && window.GrafikaAuth.getCompletedTest('practice:' + tid)) {
          return;
        }
        let correct = 0;
        const errors = [];
        const pickedAnswers = {};
        const correctAnswers = {};
        for (let qi = 0; qi < task.questions.length; qi++) {
          if (!root.querySelector(`input[name="pq-${tid}-${qi}"]:checked`)) {
            if (window.GrafikaShowToast) window.GrafikaShowToast('Ответьте на все вопросы перед завершением теста.');
            return;
          }
        }
        task.questions.forEach((q, qi) => {
          const picked = root.querySelector(`input[name="pq-${tid}-${qi}"]:checked`);
          const val = parseInt(picked.value, 10);
          pickedAnswers[qi] = val;
          correctAnswers[qi] = q.ans;
          if (val === q.ans) correct++;
          else errors.push(`Вопрос ${qi + 1}: неверный ответ`);
        });
        const totalQ = task.questions.length;
        const wrongCount = totalQ - correct;
        const pct = Math.round((correct / Math.max(1, totalQ)) * 100);
        const rec = pct >= 80 ? 'Отличное усвоение теории! Переходите к следующему заданию.' : `Повторите главу ${ch.num} учебника.`;
        if (window.GrafikaAuth && window.GrafikaAuth.saveCompletedTest) {
          window.GrafikaAuth.saveCompletedTest('practice:' + tid, {
            answers: pickedAnswers,
            correctAnswers,
            correctCount: correct,
            wrongCount,
            totalCount: totalQ,
            score: pct,
            pct
          });
        }
        saveTaskResult(task, pct, errors, rec);
        if (pct >= 60 && window.GrafikaApi && window.GrafikaApi.completePracticeTask) {
          window.GrafikaApi.completePracticeTask({ taskId: task.task_id, score: pct, title: task.title }).then(r => {
            if (r && r.ok && r.data && r.data.user && window.GrafikaAuth) window.GrafikaAuth.saveCurrentUser(r.data.user);
          }).catch(() => {});
        }
        renderPracticeHub();
      });
    });

    // Bind Match submission (locks permanently once passed 100%; allows fixing if errors)
    root.querySelectorAll('[data-submit-match]').forEach(btn => {
      btn.addEventListener('click', () => {
        const task = st.tasks.find(t => t.task_id === btn.dataset.submitMatch);
        if (!task) return;
        const curUser = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
        if ((results[task.task_id] && results[task.task_id].status === 'done') || (curUser && curUser.completedPracticeTasks && curUser.completedPracticeTasks[task.task_id])) {
          if (window.GrafikaShowToast) window.GrafikaShowToast('Задание уже выполнено и заблокировано.');
          return;
        }
        let correct = 0;
        const errors = [];
        task.pairs.forEach((p, pi) => {
          const sel = document.getElementById(`pm-${task.task_id}-${pi}`);
          const val = sel ? sel.value : '';
          if (val !== '' && parseInt(val, 10) === pi) {
            correct++;
          } else {
            errors.push(`Неверное соответствие для «${p.left}»`);
          }
        });
        const pct = Math.round((correct / Math.max(1, task.pairs.length)) * 100);
        const rec = pct === 100 ? 'Безупречное сопоставление всех понятий! Задание завершено и заблокировано.' : `Есть ошибки — исправьте и попробуйте снова (см. главу ${ch.num} учебника).`;
        saveTaskResult(task, pct, errors, rec);
        if (pct === 100 && window.GrafikaApi && window.GrafikaApi.completePracticeTask) {
          window.GrafikaApi.completePracticeTask({ taskId: task.task_id, score: pct, title: task.title }).then(r => {
            if (r && r.ok && r.data && r.data.user && window.GrafikaAuth) window.GrafikaAuth.saveCurrentUser(r.data.user);
          }).catch(() => {});
        }
        renderPracticeHub();
      });
    });

    // Bind Lab launch & completion (locks permanently once 100% completed)
    root.querySelectorAll('[data-launch-lab]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.GrafikaSwitchView) window.GrafikaSwitchView(btn.dataset.launchLab);
      });
    });

    root.querySelectorAll('[data-submit-lab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const task = st.tasks.find(t => t.task_id === btn.dataset.submitLab);
        if (!task) return;
        const curUser = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
        if ((results[task.task_id] && results[task.task_id].status === 'done') || (curUser && curUser.completedPracticeTasks && curUser.completedPracticeTasks[task.task_id])) {
          if (window.GrafikaShowToast) window.GrafikaShowToast('Задание уже выполнено и заблокировано.');
          return;
        }
        const cbs = Array.from(root.querySelectorAll(`.prac-lab-cb-${task.task_id}`));
        const checkedCount = cbs.filter(c => c.checked).length;
        const pct = Math.round((checkedCount / Math.max(1, cbs.length)) * 100);
        const errors = checkedCount < cbs.length ? [`Выполнено ${checkedCount} из ${cbs.length} пунктов практической работы`] : [];
        const rec = pct === 100 ? 'Практическая работа полностью выполнена и зафиксирована!' : 'Отметьте все пункты после выполнения работы, чтобы завершить задание.';
        saveTaskResult(task, pct, errors, rec);
        if (pct === 100 && window.GrafikaApi && window.GrafikaApi.completePracticeTask) {
          window.GrafikaApi.completePracticeTask({ taskId: task.task_id, score: pct, title: task.title }).then(r => {
            if (r && r.ok && r.data && r.data.user && window.GrafikaAuth) window.GrafikaAuth.saveCurrentUser(r.data.user);
          }).catch(() => {});
        }
        renderPracticeHub();
      });
    });
  }

  function renderPracticeHub() {
    const root = document.getElementById('practice-topics-root');
    if (!root) return;
    const chapters = getChapters();
    if (!chapters.length) return;
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    const results = getPracticeResults(user);

    if (activeTopicId) {
      const ch = chapters.find(c => c.topic_id === activeTopicId);
      if (ch) {
        renderTopicDetail(root, ch, results);
      } else {
        activeTopicId = null;
        renderTopicOverview(root, chapters, results);
      }
    } else {
      renderTopicOverview(root, chapters, results);
    }

    if (window.GrafikaI18n && window.GrafikaI18n.applyDOMLocalization) {
      window.GrafikaI18n.applyDOMLocalization();
    }
  }

  function initPractice() {
    renderPracticeHub();
    window.addEventListener('grafika:langchange', renderPracticeHub);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPractice);
  } else {
    initPractice();
  }

  return {
    renderPracticeHub,
    openTopic,
    openTextbookChapter,
    getTasksForTopic
  };
})();
