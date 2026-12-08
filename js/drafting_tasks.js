/* ==========================================================================
   GRAFIX LAB — CHAPTER-LINKED 2D DRAFTING ASSIGNMENTS, REAL AUTO-CHECKER,
   READ-ONLY TEXTBOOK DIAGRAM VIEWER & 2D-TO-3D BRIDGE (js/drafting_tasks.js)
   Links: TEXTBOOK (read-only) -> 2D DRAFTING (tasks + real check) -> 3D BUILDER
   ========================================================================== */

window.GrafikaDraftingTasks = (function () {
  'use strict';

  const CHAPTER_TASKS = [
    {
      chapterId: 1, lessonNum: '01',
      title: 'Контур базовой пластины',
      desc: 'По изученной Главе 1 постройте в чистом листе внешний прямоугольный контур пластины (примерно 80×50 мм) сплошной основной линией и добавьте подпись чертежа.',
      steps: ['Выберите инструмент «▭ Прямоуг.» и тип линии «Сплошная».', 'Начертите прямоугольник 80×50 мм (или задайте точные размеры слева).', 'Добавьте подпись инструментом «T Подпись».'],
      reqs: [
        { id: 'r1', label: 'Минимум 1 прямоугольник сплошной линией', check: (sh) => sh.some(s => s.type === 'rect' && (s.style || 'solid') === 'solid') },
        { id: 'r2', label: 'Габариты контура не менее 40×25 мм', check: (sh) => sh.some(s => s.type === 'rect' && Math.abs(s.x2 - s.x1) >= 40 && Math.abs(s.y2 - s.y1) >= 25) },
        { id: 'r3', label: 'Присутствует текстовая подпись чертежа (T)', check: (sh) => sh.some(s => s.type === 'text' && (s.text || '').trim().length >= 2) }
      ]
    },
    {
      chapterId: 2, lessonNum: '02',
      title: 'Типы линий ГОСТ 2.303-68',
      desc: 'По Главе 2 продемонстрируйте три обязательных типа линий ЕСКД: сплошной контур детали, внутренний невидимый контур штриховой линией и осевую линию симметрии.',
      steps: ['Начертите внешний контур сплошной линией (▭ или ╱).', 'Переключите тип линии на «Штриховая» и покажите внутренний паз.', 'Переключите на «Осевая» (или «┄ Направл.») и проведите ось симметрии.'],
      reqs: [
        { id: 'r1', label: 'Есть сплошная основная линия (видимый контур)', check: (sh) => sh.some(s => (s.style || 'solid') === 'solid' && (s.type === 'rect' || s.type === 'line' || s.type === 'circle')) },
        { id: 'r2', label: 'Есть штриховая линия (невидимый контур)', check: (sh) => sh.some(s => s.style === 'dashed') },
        { id: 'r3', label: 'Есть осевая / штрихпунктирная линия', check: (sh) => sh.some(s => s.style === 'axis' || s.type === 'guide') }
      ]
    },
    {
      chapterId: 3, lessonNum: '03',
      title: 'Геометрические построения и окружность',
      desc: 'По Главе 3 выполните геометрическое построение: проведите 2 взаимно пересекающиеся оси, постройте окружность с центром в точке пересечения и нанесите отрезок касательной.',
      steps: ['Проведите горизонтальную и вертикальную оси (тип «Осевая»).', 'Постройте окружность «◯ Круг» радиусом 20–40 мм.', 'Добавьте минимум 2 отрезка «╱ Линия».'],
      reqs: [
        { id: 'r1', label: 'Построена окружность (◯ Круг)', check: (sh) => sh.some(s => s.type === 'circle' && (s.r || 0) >= 10) },
        { id: 'r2', label: 'Проведены минимум 2 осевые / направляющие линии', check: (sh) => sh.filter(s => s.style === 'axis' || s.type === 'guide').length >= 2 },
        { id: 'r3', label: 'Добавлены минимум 2 отрезка (╱ Линия)', check: (sh) => sh.filter(s => s.type === 'line').length >= 2 }
      ]
    },
    {
      chapterId: 4, lessonNum: '04',
      title: 'Правильный многоугольник с размерами',
      desc: 'По Главе 4 постройте правильный шестиугольник («⬡ Многоуг.»), вписанную/описанную окружность и нанесите размерную линию.',
      steps: ['Добавьте «⬡ Многоуг.» по центру листа.', 'Проведите осевую линию через центр.', 'Укажите габарит инструментом «↔ Размер».'],
      reqs: [
        { id: 'r1', label: 'Построен многоугольник (⬡ Многоуг.)', check: (sh) => sh.some(s => s.type === 'poly') },
        { id: 'r2', label: 'Проведена осевая линия', check: (sh) => sh.some(s => s.style === 'axis' || s.type === 'guide') },
        { id: 'r3', label: 'Нанесена минимум 1 размерная линия (↔ Размер)', check: (sh) => sh.some(s => s.type === 'dim') }
      ]
    },
    {
      chapterId: 5, lessonNum: '05',
      title: 'Проекции цилиндра и призмы',
      desc: 'По Главе 5 изобразите на одном листе проекцию призмы (прямоугольник) и проекцию цилиндра (окружность) с осевыми линиями.',
      steps: ['Начертите прямоугольник (главный вид призмы).', 'Рядом постройте окружность (вид сверху цилиндра).', 'Проведите центровые оси для обеих фигур.'],
      reqs: [
        { id: 'r1', label: 'Есть прямоугольная проекция (▭ Прямоуг.)', check: (sh) => sh.some(s => s.type === 'rect') },
        { id: 'r2', label: 'Есть круговая проекция (◯ Круг)', check: (sh) => sh.some(s => s.type === 'circle') },
        { id: 'r3', label: 'Есть осевые линии симметрии', check: (sh) => sh.some(s => s.style === 'axis' || s.type === 'guide') }
      ]
    },
    {
      chapterId: 6, lessonNum: '06',
      title: 'Две ортогональные проекции (V и H)',
      desc: 'По Главе 6 постройте главный вид (V) и вид сверху (H) прямоугольной детали в проекционной связи с направляющими линиями и размерами.',
      steps: ['Начертите верхний прямоугольник (Вид спереди V).', 'Строго под ним начертите второй прямоугольник (Вид сверху H).', 'Соедините их направляющими «┄ Направл.» и укажите «↔ Размер».'],
      reqs: [
        { id: 'r1', label: 'Построены минимум 2 прямоугольных вида (V и H)', check: (sh) => sh.filter(s => s.type === 'rect').length >= 2 },
        { id: 'r2', label: 'Показана линия проекционной связи (┄ Направл. / Осевая)', check: (sh) => sh.some(s => s.type === 'guide' || s.style === 'axis') },
        { id: 'r3', label: 'Проставлены размеры (↔ Размер)', check: (sh) => sh.some(s => s.type === 'dim') }
      ]
    },
    {
      chapterId: 7, lessonNum: '07',
      title: 'Деталь со скрытым внутренним пазом',
      desc: 'По Главе 7 выполните чертёж корпуса с невидимым сквозным каналом: внешний контур — сплошной, внутренний паз — двумя штриховыми линиями.',
      steps: ['Постройте внешний прямоугольник корпуса.', 'Выберите «Штриховая» и проведите 2 линии внутреннего канала.', 'Добавьте габаритный размер.'],
      reqs: [
        { id: 'r1', label: 'Внешний контур сплошной линией', check: (sh) => sh.some(s => s.type === 'rect' && (s.style || 'solid') === 'solid') },
        { id: 'r2', label: 'Минимум 2 штриховые линии скрытого паза', check: (sh) => sh.filter(s => s.style === 'dashed').length >= 2 },
        { id: 'r3', label: 'Нанесена размерная линия (↔ Размер)', check: (sh) => sh.some(s => s.type === 'dim') }
      ]
    },
    {
      chapterId: 8, lessonNum: '08',
      title: 'Фланец с центральным и крепёжными отверстиями',
      desc: 'По Главе 8 начертите круглый фланец: наружная окружность, соосное центральное отверстие, минимум 2 крепёжных отверстия и 2 перпендикулярные оси.',
      steps: ['Проведите вертикальную и горизонтальную оси через центр.', 'Постройте большой круг фланца и внутреннее отверстие.', 'Добавьте 2 малых отверстия и проставьте размер.'],
      reqs: [
        { id: 'r1', label: 'Минимум 3 окружности (внешний контур + отверстия)', check: (sh) => sh.filter(s => s.type === 'circle').length >= 3 },
        { id: 'r2', label: 'Минимум 2 центровые оси', check: (sh) => sh.filter(s => s.style === 'axis' || s.type === 'guide').length >= 2 },
        { id: 'r3', label: 'Указан размер (↔ Размер)', check: (sh) => sh.some(s => s.type === 'dim') }
      ]
    },
    {
      chapterId: 9, lessonNum: '09',
      title: 'Разрез и обозначение сечения (А–А)',
      desc: 'По Главе 9 выполните эскиз разреза детали: внешний контур, линии штриховки (минимум 3 наклонных отрезка под 45°) и подпись «А–А».',
      steps: ['Постройте контур детали (▭ Прямоуг.).', 'Проведите минимум 3 параллельных отрезка штриховки.', 'Добавьте подпись разреза инструментом «T Подпись».'],
      reqs: [
        { id: 'r1', label: 'Построен контур сечения (▭ Прямоуг.)', check: (sh) => sh.some(s => s.type === 'rect') },
        { id: 'r2', label: 'Нанесена штриховка (минимум 3 отрезка ╱ Линия)', check: (sh) => sh.filter(s => s.type === 'line').length >= 3 },
        { id: 'r3', label: 'Добавлено текстовое обозначение разреза (T)', check: (sh) => sh.some(s => s.type === 'text') }
      ]
    },
    {
      chapterId: 10, lessonNum: '10',
      title: 'Полное нанесение размеров ГОСТ 2.307',
      desc: 'По Главе 10 начертите пластину с отверстием и нанесите минимум 2 размерные линии (длину и высоту) с соблюдением отступа от контура.',
      steps: ['Постройте прямоугольную пластину и круглое отверстие.', 'Вынесите размер длины и размер высоты инструментом «↔ Размер».', 'Добавьте осевые линии отверстия.'],
      reqs: [
        { id: 'r1', label: 'Контур пластины + отверстие (▭ и ◯)', check: (sh) => sh.some(s => s.type === 'rect') && sh.some(s => s.type === 'circle') },
        { id: 'r2', label: 'Нанесены минимум 2 размерные линии (↔ Размер)', check: (sh) => sh.filter(s => s.type === 'dim').length >= 2 },
        { id: 'r3', label: 'Есть осевая линия', check: (sh) => sh.some(s => s.style === 'axis' || s.type === 'guide') }
      ]
    },
    {
      chapterId: 11, lessonNum: '11',
      title: 'Сборочный чертёж узла из 2 деталей',
      desc: 'По Главе 11 изобразите сопряжение двух деталей (основание и крышка/втулка) с осями, размерами и текстовой позицией.',
      steps: ['Начертите 2 сопряжённых контура (например, 2 прямоугольника или прямоугольник + цилиндр).', 'Добавьте ось симметрии и габаритный размер.', 'Подпишите позиции деталей инструментом «T».'],
      reqs: [
        { id: 'r1', label: 'Минимум 2 основных контура деталей', check: (sh) => sh.filter(s => s.type === 'rect' || s.type === 'circle' || s.type === 'poly').length >= 2 },
        { id: 'r2', label: 'Есть размерная линия и ось', check: (sh) => sh.some(s => s.type === 'dim') && sh.some(s => s.style === 'axis' || s.type === 'guide') },
        { id: 'r3', label: 'Есть подпись позиций (T)', check: (sh) => sh.some(s => s.type === 'text') }
      ]
    },
    {
      chapterId: 12, lessonNum: '12',
      title: 'Итоговый чертёж детали для 3D-моделирования',
      desc: 'По Главе 12 создайте полноценный чертёж пластины с отверстием, осями, 2 размерами и подписью — а затем нажмите «Создать 3D-модель по чертежу», чтобы перенести его в 3D-конструктор!',
      steps: ['Начертите основание (▭) и отверстие/выступ (◯).', 'Проведите оси симметрии и 2 размерные линии.', 'Проверьте работу, отправьте преподавателю и перейдите в 3D-конструктор.'],
      reqs: [
        { id: 'r1', label: 'Основание (▭) и элемент (◯ или ⬡)', check: (sh) => sh.some(s => s.type === 'rect') && sh.some(s => s.type === 'circle' || s.type === 'poly') },
        { id: 'r2', label: 'Оси симметрии + минимум 2 размера', check: (sh) => sh.some(s => s.style === 'axis' || s.type === 'guide') && sh.filter(s => s.type === 'dim').length >= 2 },
        { id: 'r3', label: 'Подпись чертежа (T)', check: (sh) => sh.some(s => s.type === 'text') }
      ]
    }
  ];

  let activeChapterId = 1;
  let lastCheckResult = null;
  let lastSubmittedShapes = null;

  function notify(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }

  function getStudiedChapters() {
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (!user) return [1];
    const read = Array.isArray(user.readChapters) ? user.readChapters.map(Number) : [];
    const cur = Number(user.currentChapter) || 1;
    const set = new Set([1, cur, ...read]);
    return Array.from(set).sort((a, b) => a - b);
  }

  function evaluateCurrentDrawing(chapterId) {
    const task = CHAPTER_TASKS.find(t => t.chapterId === Number(chapterId)) || CHAPTER_TASKS[0];
    const shapes = (window.GrafikaDrafting && window.GrafikaDrafting.state && Array.isArray(window.GrafikaDrafting.state.shapes))
      ? window.GrafikaDrafting.state.shapes
      : [];

    if (shapes.length === 0) {
      return {
        task,
        score: 0,
        passed: false,
        results: task.reqs.map(r => ({ label: r.label, ok: false })),
        errors: ['Чертёжный лист пуст! Сначала постройте элементы чертежа согласно условию задания.']
      };
    }

    const results = task.reqs.map(r => ({ label: r.label, ok: Boolean(r.check(shapes)) }));
    const okCount = results.filter(r => r.ok).length;
    const score = Math.round((okCount / task.reqs.length) * 100);
    const errors = results.filter(r => !r.ok).map(r => `Не выполнено требование: ${r.label}`);

    return {
      task,
      score,
      passed: okCount === task.reqs.length,
      results,
      errors,
      shapeCount: shapes.length
    };
  }

  function renderTaskPanel() {
    const host = document.getElementById('cad-chapter-task-panel');
    if (!host) return;
    const studied = getStudiedChapters();
    const task = CHAPTER_TASKS.find(t => t.chapterId === activeChapterId) || CHAPTER_TASKS[0];
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    const works = (user && Array.isArray(user.draftingWorks)) ? user.draftingWorks : [];
    const prevWork = works.find(w => Number(w.chapterId) === task.chapterId);

    const optionsHtml = CHAPTER_TASKS.map(t => {
      const isStudied = studied.includes(t.chapterId);
      const isDone = works.some(w => Number(w.chapterId) === t.chapterId && w.passed);
      const mark = isDone ? ' ✓' : (isStudied ? '' : ' 🔒 (сначала изучите главу)');
      return `<option value="${t.chapterId}" ${t.chapterId === activeChapterId ? 'selected' : ''} ${!isStudied ? 'disabled' : ''}>Глава ${t.chapterId} (Урок ${t.lessonNum}): ${t.title}${mark}</option>`;
    }).join('');

    let feedbackHtml = '';
    if (lastCheckResult && lastCheckResult.task.chapterId === task.chapterId) {
      const cls = lastCheckResult.passed ? 'is-pass' : 'is-warn';
      feedbackHtml = `
        <div class="cad-check-box ${cls}">
          <div class="cad-check-head">
            <strong>${lastCheckResult.passed ? '✓ Автопроверка пройдена' : '⚠ Найдены замечания'} (${lastCheckResult.score}%)</strong>
          </div>
          <ul class="cad-check-list">
            ${lastCheckResult.results.map(r => `<li class="${r.ok ? 'ok' : 'err'}">${r.ok ? '✓' : '✕'} ${r.label}</li>`).join('')}
          </ul>
          ${lastCheckResult.errors.length ? `<div class="cad-check-tip">Рекомендация: исправьте отмеченные пункты и нажмите «Проверить» снова, либо отправьте преподавателю на ручную проверку.</div>` : ''}
        </div>
      `;
    }

    host.innerHTML = `
      <div class="cad-task-head">
        <div>
          <span class="tech-kicker">ЗАДАНИЕ ПО УЧЕБНИКУ // ГЛАВА ${task.chapterId} • УРОК ${task.lessonNum}</span>
          <h4 class="cad-task-title">${task.title}</h4>
        </div>
        ${prevWork ? `<span class="cad-task-status ${prevWork.passed ? 'done' : 'sent'}">${prevWork.passed ? `✓ Сдано (${prevWork.autoScore}%)` : 'На проверке'}</span>` : ''}
      </div>
      <select id="cad-task-chapter-select" class="b-search-input" style="margin:6px 0 8px;">${optionsHtml}</select>
      <p class="cad-task-desc">${task.desc}</p>
      <ol class="cad-task-steps">
        ${task.steps.map(s => `<li>${s}</li>`).join('')}
      </ol>
      ${feedbackHtml}
      <div class="cad-task-actions">
        <button type="button" class="btn-secondary small" id="cad-task-clean-sheet" title="Очистить лист для нового задания">📄 Чистый лист</button>
        <button type="button" class="btn-primary small" id="cad-task-check">✓ Проверить</button>
        <button type="button" class="btn-secondary small" id="cad-task-submit">📤 Отправить работу</button>
        <button type="button" class="btn-secondary small cad-to-3d-btn" id="cad-send-to-3d">🧊 В 3D-конструктор →</button>
      </div>
    `;

    host.querySelector('#cad-task-chapter-select')?.addEventListener('change', (e) => {
      activeChapterId = parseInt(e.target.value, 10) || 1;
      lastCheckResult = null;
      renderTaskPanel();
    });

    host.querySelector('#cad-task-clean-sheet')?.addEventListener('click', () => {
      if (window.GrafikaDrafting && window.GrafikaDrafting.state) {
        window.GrafikaDrafting.state.shapes = [];
        window.GrafikaDrafting.state.selectedId = null;
        window.GrafikaDrafting.render();
        lastCheckResult = null;
        renderTaskPanel();
        notify('Открыт чистый рабочий лист для выполнения задания');
      }
    });

    host.querySelector('#cad-task-check')?.addEventListener('click', () => {
      lastCheckResult = evaluateCurrentDrawing(activeChapterId);
      renderTaskPanel();
      if (lastCheckResult.passed) {
        notify(`Отлично! Чертёж по главе ${activeChapterId} прошёл проверку (${lastCheckResult.score}%)`);
      } else {
        notify(`Найдено замечаний: ${lastCheckResult.errors.length}. Исправьте и проверьте снова.`);
      }
    });

    host.querySelector('#cad-task-submit')?.addEventListener('click', async () => {
      const res = evaluateCurrentDrawing(activeChapterId);
      lastCheckResult = res;
      if (res.shapeCount === 0 || !window.GrafikaDrafting?.state?.shapes?.length) {
        renderTaskPanel();
        notify('Нельзя отправить пустой чертёж — выполните построение на листе.');
        return;
      }
      const shapesCopy = JSON.parse(JSON.stringify(window.GrafikaDrafting.state.shapes));
      lastSubmittedShapes = { chapterId: activeChapterId, title: res.task.title, shapes: shapesCopy };
      try { localStorage.setItem('grafika_last_draft_for_3d', JSON.stringify(lastSubmittedShapes)); } catch (e) {}

      const userNow = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
      if (userNow && userNow.role === 'student') {
        if (!Array.isArray(userNow.draftingWorks)) userNow.draftingWorks = [];
        const record = {
          id: 'dw_' + Date.now(),
          chapterId: activeChapterId,
          title: `Глава ${activeChapterId}: ${res.task.title}`,
          autoScore: res.score,
          passed: res.passed,
          shapeCount: shapesCopy.length,
          status: res.passed ? 'auto_passed' : 'pending_review',
          submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
        };
        userNow.draftingWorks = [record, ...userNow.draftingWorks.filter(w => Number(w.chapterId) !== activeChapterId)];
        window.GrafikaAuth.saveCurrentUser(userNow);
        if (window.GrafikaApi && window.GrafikaApi.submitStudentWork) {
          window.GrafikaApi.submitStudentWork({
            type: 'drafting_assignment',
            lessonId: activeChapterId,
            title: record.title,
            grade: res.passed ? res.score : null,
            status: res.passed ? 'auto_graded' : 'pending_review',
            payload: { chapterId: activeChapterId, shapeCount: shapesCopy.length, autoScore: res.score, errors: res.errors }
          }).catch(() => {});
        }
      }
      if (window.GrafikaDailyQuest && window.GrafikaDailyQuest.markStepDone) {
        window.GrafikaDailyQuest.markStepDone('s2');
      }
      renderTaskPanel();
      notify(res.passed
        ? `Чертёж по главе ${activeChapterId} принят (${res.score}%) и сохранён в вашем портфолио!`
        : `Чертёж отправлен преподавателю на ручную проверку (${res.score}% по автопроверке).`);
    });

    host.querySelector('#cad-send-to-3d')?.addEventListener('click', () => {
      sendDrawingTo3D();
    });
  }

  // ---- REAL 2D DRAWING -> 3D CONSTRUCTOR EXTRUSION & PROJECTION COMPARISON ----
  function sendDrawingTo3D() {
    const shapes = (window.GrafikaDrafting && window.GrafikaDrafting.state && window.GrafikaDrafting.state.shapes) || [];
    const buildable = shapes.filter(s => s.type === 'rect' || s.type === 'circle' || s.type === 'poly' || s.type === 'line');
    if (buildable.length === 0) {
      notify('Начертите хотя бы один контур (прямоугольник, круг или многоугольник), чтобы перенести его в 3D.');
      return;
    }

    // Compute 2D bounding center to center the extruded 3D assembly neatly at (0,0,0)
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    buildable.forEach(s => {
      if (s.type === 'circle' || s.type === 'poly') {
        const r = s.r || 15;
        minX = Math.min(minX, s.x1 - r); maxX = Math.max(maxX, s.x1 + r);
        minY = Math.min(minY, s.y1 - r); maxY = Math.max(maxY, s.y1 + r);
      } else {
        minX = Math.min(minX, s.x1, s.x2); maxX = Math.max(maxX, s.x1, s.x2);
        minY = Math.min(minY, s.y1, s.y2); maxY = Math.max(maxY, s.y1, s.y2);
      }
    });
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    const palette = ['#6366F1', '#0EA5E9', '#10B981', '#F59E0B', '#D4AF37'];
    const items = buildable.slice(0, 14).map((s, idx) => {
      const col = palette[idx % palette.length];
      if (s.type === 'rect') {
        const w = Math.max(16, Math.min(140, Math.round(Math.abs(s.x2 - s.x1))));
        const d = Math.max(16, Math.min(140, Math.round(Math.abs(s.y2 - s.y1))));
        const gx = Math.round((((s.x1 + s.x2) / 2 - cx) / 36) * 4) / 4;
        const gy = Math.round((((s.y1 + s.y2) / 2 - cy) / 36) * 4) / 4;
        return { type: 'block', name: `Основание из чертежа #${idx + 1}`, gx, gy, gz: 0, w, d, h: 24, color: col, material: 'matte' };
      }
      if (s.type === 'circle') {
        const dia = Math.max(14, Math.min(120, Math.round((s.r || 15) * 2)));
        const gx = Math.round(((s.x1 - cx) / 36) * 4) / 4;
        const gy = Math.round(((s.y1 - cy) / 36) * 4) / 4;
        return { type: 'cylinder', name: `Цилиндр из чертежа #${idx + 1}`, gx, gy, gz: 0.6, w: dia, d: dia, h: 36, color: col, material: 'metal' };
      }
      if (s.type === 'poly') {
        const dia = Math.max(18, Math.min(120, Math.round((s.r || 18) * 2)));
        const gx = Math.round(((s.x1 - cx) / 36) * 4) / 4;
        const gy = Math.round(((s.y1 - cy) / 36) * 4) / 4;
        return { type: 'prism', name: `Призма из чертежа #${idx + 1}`, gx, gy, gz: 0, w: dia, d: dia, h: 34, sides: s.sides || 6, color: col, material: 'glossy' };
      }
      const len = Math.max(16, Math.min(120, Math.round(Math.hypot(s.x2 - s.x1, s.y2 - s.y1))));
      const gx = Math.round((((s.x1 + s.x2) / 2 - cx) / 36) * 4) / 4;
      const gy = Math.round((((s.y1 + s.y2) / 2 - cy) / 36) * 4) / 4;
      return { type: 'rod', name: `Ребро из чертежа #${idx + 1}`, gx, gy, gz: 0.2, w: len, d: 10, h: 10, color: col, material: 'metal' };
    });

    if (typeof window.GrafikaSwitchView === 'function') window.GrafikaSwitchView('builder');
    else document.querySelector('[data-nav="builder"]')?.click();

    setTimeout(() => {
      if (window.GrafikaBuilder3D && window.GrafikaBuilder3D.loadExternalAssembly) {
        window.GrafikaBuilder3D.loadExternalAssembly(items, `3D по чертежу (Глава ${activeChapterId})`);
      }
      // Open live 3-view orthographic projection panel so student can compare 3D model with 2D blueprint!
      const orthoPanel = document.getElementById('ws-bottom-projections');
      if (orthoPanel && orthoPanel.style.display === 'none') {
        document.getElementById('ws-toggle-ortho-panel')?.click();
      }
      if (window.GrafikaDailyQuest && window.GrafikaDailyQuest.markStepDone) {
        window.GrafikaDailyQuest.markStepDone('s3');
      }
      notify('Чертёж перенесён в 3D-конструктор! Открыты живые ортогональные проекции (V, H, W) для сравнения.');
    }, 120);
  }

  function openChapterAssignment(chapterId) {
    activeChapterId = Number(chapterId) || 1;
    lastCheckResult = null;
    if (typeof window.GrafikaSwitchView === 'function') window.GrafikaSwitchView('drafting');
    else document.querySelector('[data-nav="drafting"]')?.click();
    setTimeout(() => {
      if (window.GrafikaDrafting && window.GrafikaDrafting.state) {
        window.GrafikaDrafting.state.shapes = [];
        window.GrafikaDrafting.state.selectedId = null;
        window.GrafikaDrafting.render();
      }
      renderTaskPanel();
      notify(`Открыт чистый рабочий лист для задания по Главе ${activeChapterId} (оригинал в учебнике не изменяется)`);
    }, 80);
  }

  // ---- READ-ONLY TEXTBOOK DIAGRAM PROTECTION + ZOOM/PAN VIEWER MODAL ----
  function ensureReadOnlyModal() {
    let modal = document.getElementById('tb-readonly-viewer');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'tb-readonly-viewer';
    modal.className = 'modal-backdrop';
    modal.style.display = 'none';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="modal-card tb-ro-modal-card">
        <div class="modal-header">
          <div>
            <span class="tech-kicker">🔒 ТОЛЬКО ПРОСМОТР // ОРИГИНАЛ УЧЕБНИКА ЗАЩИЩЁН</span>
            <h3 id="tb-ro-title" style="margin:2px 0 0;">Учебный чертёж</h3>
          </div>
          <div class="tb-ro-controls">
            <button type="button" class="mini-btn" id="tb-ro-zoom-out" title="Уменьшить">−</button>
            <span id="tb-ro-zoom-lbl" class="ws-zoom-pill">100%</span>
            <button type="button" class="mini-btn" id="tb-ro-zoom-in" title="Увеличить">+</button>
            <button type="button" class="mini-btn" id="tb-ro-reset" title="Сбросить">1:1</button>
            <button type="button" class="modal-close" id="tb-ro-close" aria-label="Закрыть">✕</button>
          </div>
        </div>
        <div class="tb-ro-stage" id="tb-ro-stage">
          <div class="tb-ro-content" id="tb-ro-content"></div>
        </div>
        <div class="tb-ro-footer">
          <span class="mono-muted">Перетаскивайте схему для перемещения • Редактирование оригинала заблокировано</span>
          <button type="button" class="btn-primary small" id="tb-ro-open-editor">📐 Выполнить чертёж в редакторе →</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let dragging = false;
    let sx = 0, sy = 0;
    let modalChapter = 1;

    const applyTransform = () => {
      const c = modal.querySelector('#tb-ro-content');
      const lbl = modal.querySelector('#tb-ro-zoom-lbl');
      if (c) c.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
      if (lbl) lbl.textContent = `${Math.round(zoom * 100)}%`;
    };

    modal.querySelector('#tb-ro-zoom-in').addEventListener('click', () => { zoom = Math.min(3, Math.round((zoom + 0.25) * 100) / 100); applyTransform(); });
    modal.querySelector('#tb-ro-zoom-out').addEventListener('click', () => { zoom = Math.max(0.5, Math.round((zoom - 0.25) * 100) / 100); applyTransform(); });
    modal.querySelector('#tb-ro-reset').addEventListener('click', () => { zoom = 1; panX = 0; panY = 0; applyTransform(); });
    modal.querySelector('#tb-ro-close').addEventListener('click', () => { modal.style.display = 'none'; });
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
    modal.querySelector('#tb-ro-open-editor').addEventListener('click', () => {
      modal.style.display = 'none';
      openChapterAssignment(modalChapter);
    });

    const stage = modal.querySelector('#tb-ro-stage');
    stage.addEventListener('mousedown', (e) => { dragging = true; sx = e.clientX; sy = e.clientY; stage.style.cursor = 'grabbing'; });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      panX += e.clientX - sx; panY += e.clientY - sy;
      sx = e.clientX; sy = e.clientY;
      applyTransform();
    });
    window.addEventListener('mouseup', () => { dragging = false; stage.style.cursor = 'grab'; });

    modal._openWithNode = (node, title, chapterId) => {
      modalChapter = chapterId || 1;
      zoom = 1; panX = 0; panY = 0;
      const titleEl = modal.querySelector('#tb-ro-title');
      const content = modal.querySelector('#tb-ro-content');
      if (titleEl) titleEl.textContent = title || 'Учебный чертёж (только просмотр)';
      if (content) {
        content.innerHTML = '';
        if (node.tagName === 'CANVAS') {
          const img = document.createElement('img');
          img.src = node.toDataURL('image/png');
          img.style.maxWidth = '100%';
          img.style.pointerEvents = 'none';
          content.appendChild(img);
        } else {
          const clone = node.cloneNode(true);
          clone.style.pointerEvents = 'none';
          clone.style.maxWidth = '100%';
          content.appendChild(clone);
        }
      }
      applyTransform();
      modal.style.display = 'flex';
    };
    return modal;
  }

  function protectTextbookDiagrams() {
    const tbView = document.getElementById('view-textbook');
    if (!tbView) return;
    const modal = ensureReadOnlyModal();
    const curCh = (window.GrafikaAuth && window.GrafikaAuth.getCurrentUser()?.currentChapter) || 1;

    tbView.querySelectorAll('svg, canvas').forEach(el => {
      if (el.closest('.btn-back-account') || el.closest('.tb-ro-bar') || el.dataset.roProtected) return;
      const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (rect && rect.width > 0 && rect.width < 100) return; // skip tiny icons
      el.dataset.roProtected = '1';
      el.setAttribute('data-readonly', 'true');
      el.setAttribute('contenteditable', 'false');

      const parent = el.parentElement;
      if (!parent || parent.querySelector('.tb-ro-bar')) return;
      const bar = document.createElement('div');
      bar.className = 'tb-ro-bar';
      bar.innerHTML = `
        <span class="tb-ro-pill">🔒 Только просмотр</span>
        <div class="tb-ro-btns">
          <button type="button" class="mini-btn tb-ro-zoom-btn">🔍 Увеличить схему</button>
          <button type="button" class="mini-btn tb-ro-draft-btn">📐 Чертёж по главе →</button>
        </div>
      `;
      bar.querySelector('.tb-ro-zoom-btn').addEventListener('click', () => {
        const heading = parent.closest('.tb-section, .info-card, .tb-card')?.querySelector('h3, h4')?.textContent || 'Схема учебника';
        modal._openWithNode(el, heading, curCh);
      });
      bar.querySelector('.tb-ro-draft-btn').addEventListener('click', () => {
        const activeBtn = tbView.querySelector('.tb-toc-item.active');
        const chId = activeBtn ? parseInt(activeBtn.dataset.chapterId || activeBtn.dataset.ch || curCh, 10) : curCh;
        openChapterAssignment(chId || 1);
      });
      parent.appendChild(bar);
    });
  }

  function init() {
    renderTaskPanel();
    protectTextbookDiagrams();
    const tbView = document.getElementById('view-textbook');
    if (tbView && typeof MutationObserver !== 'undefined') {
      let t = null;
      const mo = new MutationObserver(() => {
        if (t) clearTimeout(t);
        t = setTimeout(protectTextbookDiagrams, 120);
      });
      mo.observe(tbView, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 150));
  else setTimeout(init, 150);

  return { init, renderTaskPanel, openChapterAssignment, evaluateCurrentDrawing, sendDrawingTo3D, CHAPTER_TASKS };
})();
