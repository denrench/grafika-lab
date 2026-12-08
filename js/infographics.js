/* ==========================================================================
   GRAFIX LAB — EDUCATIONAL ENGINEERING GRAPHICS INFOGRAPHICS (js/infographics.js)
   10 theme-aware (Light + Dark mode) vector SVG technical schematics:
   1. Three Main Projection Views (V, H, W)
   2. 3D-to-2D Unfolding Schema
   3. Isometric Axes X, Y, Z (120°) & Coefficients
   4. Geometric Solids Construction & Formulas
   5. Step-by-Step Stepped Part Construction
   6. Sections & Cuts (ГОСТ 2.305)
   7. Dimensioning Rules (ГОСТ 2.307)
   8. Right vs Wrong Blueprint Comparison
   9. Line Types Reference (ГОСТ 2.303)
   10. Scales & Key Engineering Formulas (ГОСТ 2.302)
   ========================================================================== */

window.GrafikaInfographics = (function () {
  'use strict';

  const CARDS = [
    {
      id: 'three-views',
      badge: 'ГОСТ 2.305',
      title: '1. Три основных вида проекций (V, H, W)',
      formula: 'V (X, Z) • H (X, Y) • W (Y, Z)',
      desc: 'Главный вид (спереди V) задаёт длину и высоту; вид сверху (H) расположен строго под V; вид слева (W) — справа от V на одной горизонтальной линии связи.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Три основных вида проекций V, H, W">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <!-- Projection axes -->
        <line x1="168" y1="18" x2="168" y2="152" class="isvg-axis"/>
        <line x1="22" y1="92" x2="298" y2="92" class="isvg-axis"/>
        <!-- 45 deg miter line -->
        <line x1="168" y1="92" x2="232" y2="152" class="isvg-aux" stroke-dasharray="4 3"/>
        <!-- Front view V -->
        <path d="M52,78 V34 H92 V54 H134 V78 Z" class="isvg-solid"/>
        <text x="44" y="28" class="isvg-lbl-acc">V (Спереди)</text>
        <!-- Top view H -->
        <rect x="52" y="106" width="82" height="36" class="isvg-solid"/>
        <line x1="92" y1="106" x2="92" y2="142" class="isvg-line"/>
        <text x="44" y="155" class="isvg-lbl-acc">H (Сверху)</text>
        <!-- Side view W -->
        <rect x="192" y="34" width="36" height="44" class="isvg-solid"/>
        <line x1="192" y1="54" x2="228" y2="54" class="isvg-line"/>
        <text x="190" y="28" class="isvg-lbl-acc">W (Слева)</text>
        <!-- Projection link lines -->
        <line x1="52" y1="78" x2="52" y2="106" class="isvg-aux" stroke-dasharray="3 3"/>
        <line x1="134" y1="78" x2="134" y2="106" class="isvg-aux" stroke-dasharray="3 3"/>
        <line x1="134" y1="34" x2="192" y2="34" class="isvg-aux" stroke-dasharray="3 3"/>
        <line x1="134" y1="78" x2="192" y2="78" class="isvg-aux" stroke-dasharray="3 3"/>
        <text x="278" y="88" class="isvg-lbl">X</text>
        <text x="172" y="26" class="isvg-lbl">Z</text>
        <text x="172" y="152" class="isvg-lbl">Y</text>
      </svg>`
    },
    {
      id: '3d-to-2d',
      badge: 'МЕТОД МОНЖА',
      title: '2. Переход от 3D-модели к плоскому чертежу',
      formula: '3D (X,Y,Z) → Развёртка плоскостей → 2D Эпюр',
      desc: 'Пространственная деталь проецируется перпендикулярными лучами на плоскости V, H и W, после чего плоскости H и W разворачиваются на 90° в одну плоскость листа.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Переход от 3D к 2D чертежу">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <!-- 3D Cube left -->
        <polygon points="44,64 78,46 112,64 78,82" class="isvg-face-top"/>
        <polygon points="44,64 78,82 78,120 44,102" class="isvg-face-left"/>
        <polygon points="78,82 112,64 112,102 78,120" class="isvg-face-right"/>
        <text x="46" y="138" class="isvg-lbl-acc">3D-модель</text>
        <!-- Arrow -->
        <path d="M128,84 H164 M156,77 L164,84 L156,91" class="isvg-arrow"/>
        <text x="128" y="72" class="isvg-lbl">90°</text>
        <!-- 2D Views right -->
        <rect x="184" y="34" width="44" height="36" class="isvg-solid"/>
        <text x="196" y="56" class="isvg-lbl">V</text>
        <rect x="184" y="86" width="44" height="34" class="isvg-solid"/>
        <text x="196" y="107" class="isvg-lbl">H</text>
        <rect x="244" y="34" width="36" height="36" class="isvg-solid"/>
        <text x="256" y="56" class="isvg-lbl">W</text>
        <line x1="184" y1="70" x2="184" y2="86" class="isvg-aux" stroke-dasharray="3 2"/>
        <line x1="228" y1="70" x2="228" y2="86" class="isvg-aux" stroke-dasharray="3 2"/>
        <line x1="228" y1="52" x2="244" y2="52" class="isvg-aux" stroke-dasharray="3 2"/>
        <text x="192" y="138" class="isvg-lbl-acc">Плоский чертёж</text>
      </svg>`
    },
    {
      id: 'isometry-axes',
      badge: 'ГОСТ 2.317',
      title: '3. Оси X, Y, Z и прямоугольная изометрия (120°)',
      formula: '∠XOY = ∠YOZ = ∠ZOX = 120° • k = 0.82 (прив. 1.0)',
      desc: 'В прямоугольной изометрии все три оси расположены под углом 120° друг к другу, а оси X и Y наклонены на 30° к горизонтали. Окружности проецируются в эллипсы.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Оси изометрии X, Y, Z под 120 градусов">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <!-- Horizontal guide -->
        <line x1="40" y1="92" x2="280" y2="92" class="isvg-aux" stroke-dasharray="4 4"/>
        <!-- Z axis -->
        <line x1="160" y1="92" x2="160" y2="24" stroke="#60A5FA" stroke-width="2.4"/>
        <text x="166" y="32" fill="#60A5FA" font-size="12" font-weight="700">Z</text>
        <!-- X axis (left down 30 deg) -->
        <line x1="160" y1="92" x2="82" y2="137" stroke="#F87171" stroke-width="2.4"/>
        <text x="68" y="146" fill="#F87171" font-size="12" font-weight="700">X</text>
        <!-- Y axis (right down 30 deg) -->
        <line x1="160" y1="92" x2="238" y2="137" stroke="#34D399" stroke-width="2.4"/>
        <text x="242" y="146" fill="#34D399" font-size="12" font-weight="700">Y</text>
        <!-- Angle labels -->
        <text x="114" y="64" class="isvg-lbl-acc">120°</text>
        <text x="182" y="64" class="isvg-lbl-acc">120°</text>
        <text x="148" y="138" class="isvg-lbl-acc">120°</text>
        <text x="86" y="106" class="isvg-lbl">30°</text>
        <text x="214" y="106" class="isvg-lbl">30°</text>
        <circle cx="160" cy="92" r="3.5" class="isvg-dot"/>
      </svg>`
    },
    {
      id: 'geo-solids',
      badge: 'ГЕОМЕТРИЯ',
      title: '4. Базовые геометрические тела и их проекции',
      formula: 'Призма • Цилиндр (V=πr²h) • Конус (V=⅓πr²h)',
      desc: 'Сложные машиностроительные детали состоят из комбинации элементарных тел: призм, цилиндров, конусов и пирамид. Определяйте каждое тело по его контуру на V и H.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Геометрические тела: призма, цилиндр, конус">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <!-- Prism -->
        <polygon points="34,54 58,42 82,54 58,66" class="isvg-face-top"/>
        <polygon points="34,54 58,66 58,118 34,106" class="isvg-face-left"/>
        <polygon points="58,66 82,54 82,106 58,118" class="isvg-face-right"/>
        <text x="36" y="142" class="isvg-lbl-acc">Призма</text>
        <!-- Cylinder -->
        <ellipse cx="158" cy="52" rx="24" ry="10" class="isvg-face-top"/>
        <path d="M134,52 V110 A24,10 0 0,0 182,110 V52" class="isvg-face-left"/>
        <line x1="158" y1="36" x2="158" y2="126" class="isvg-axis"/>
        <text x="134" y="142" class="isvg-lbl-acc">Цилиндр</text>
        <!-- Cone -->
        <polygon points="258,38 232,114 284,114" class="isvg-face-right"/>
        <ellipse cx="258" cy="114" rx="26" ry="8" class="isvg-face-top"/>
        <line x1="258" y1="30" x2="258" y2="126" class="isvg-axis"/>
        <text x="240" y="142" class="isvg-lbl-acc">Конус</text>
      </svg>`
    },
    {
      id: 'step-by-step',
      badge: 'АЛГОРИТМ',
      title: '5. Пошаговая схема построения сложной детали',
      formula: '1. Габариты → 2. Основа → 3. Вырез → 4. Размеры',
      desc: 'Начинайте построение с габаритного прямоугольника и осей симметрии, затем вычитайте пазы и отверстия, и только в конце обводите видимый контур и проставляйте размеры.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Пошаговое построение детали в 4 этапа">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <!-- Step 1 -->
        <rect x="20" y="46" width="54" height="54" class="isvg-aux-box" stroke-dasharray="4 3"/>
        <text x="26" y="120" class="isvg-lbl-acc">1. Габарит</text>
        <!-- Step 2 -->
        <path d="M92,100 V46 H118 V70 H146 V100 Z" class="isvg-solid"/>
        <text x="96" y="120" class="isvg-lbl-acc">2. Ступень</text>
        <!-- Step 3 -->
        <path d="M164,100 V46 H190 V70 H218 V100 Z" class="isvg-solid"/>
        <rect x="174" y="82" width="22" height="18" class="isvg-cut"/>
        <text x="170" y="120" class="isvg-lbl-acc">3. Вырез</text>
        <!-- Step 4 -->
        <path d="M236,100 V46 H262 V70 H290 V100 Z" class="isvg-solid"/>
        <rect x="246" y="82" width="22" height="18" class="isvg-cut"/>
        <line x1="236" y1="36" x2="290" y2="36" class="isvg-dim"/>
        <text x="256" y="32" class="isvg-lbl-dim">80</text>
        <text x="240" y="120" class="isvg-lbl-acc">4. Размеры</text>
      </svg>`
    },
    {
      id: 'sections-cuts',
      badge: 'ГОСТ 2.305',
      title: '6. Разрезы и сечения (штриховка 45°)',
      formula: 'Сечение = только в плоскости • Разрез = в плоскости + за ней',
      desc: 'Сечение показывает только фигуру, попавшую в секущую плоскость А–А. Разрез дополнительно показывает видимые элементы детали, расположенные за секущей плоскостью.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Сечение и разрез по ГОСТ 2.305">
        <defs>
          <pattern id="infoHatch45" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--theme-primary)" stroke-width="1.3"/>
          </pattern>
        </defs>
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <!-- Cut plane A-A -->
        <rect x="30" y="48" width="76" height="62" class="isvg-solid"/>
        <line x1="68" y1="30" x2="68" y2="126" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="10 4"/>
        <text x="74" y="38" fill="#F59E0B" font-size="11" font-weight="700">А–А</text>
        <!-- Hatch section result -->
        <path d="M160,44 H284 V116 H160 Z" fill="url(#infoHatch45)" class="isvg-outline"/>
        <rect x="200" y="64" width="44" height="52" class="isvg-bg"/>
        <rect x="200" y="64" width="44" height="52" fill="none" class="isvg-outline"/>
        <line x1="222" y1="34" x2="222" y2="126" class="isvg-axis"/>
        <text x="188" y="34" class="isvg-lbl-acc">Разрез А–А (45°)</text>
        <text x="164" y="142" class="isvg-lbl">Отверстие не штрихуется</text>
      </svg>`
    },
    {
      id: 'dimensioning',
      badge: 'ГОСТ 2.307',
      title: '7. Правила нанесения размеров на чертеже',
      formula: 'Отступ 7–10 мм • Знаки: Ø (диаметр), R (радиус), □ (квадрат)',
      desc: 'Размерные линии проводят параллельно измеряемому отрезку на расстоянии 7–10 мм от контура. Выносные линии выступают за стрелки на 1–5 мм. Единицы «мм» не пишут.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Правила нанесения размеров ГОСТ 2.307">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <!-- Part -->
        <rect x="64" y="62" width="160" height="68" class="isvg-solid"/>
        <circle cx="144" cy="96" r="18" class="isvg-cut"/>
        <line x1="144" y1="68" x2="144" y2="124" class="isvg-axis"/>
        <line x1="116" y1="96" x2="172" y2="96" class="isvg-axis"/>
        <!-- Width dim -->
        <line x1="64" y1="38" x2="64" y2="62" class="isvg-dim"/>
        <line x1="224" y1="38" x2="224" y2="62" class="isvg-dim"/>
        <line x1="64" y1="44" x2="224" y2="44" class="isvg-dim"/>
        <text x="136" y="38" class="isvg-lbl-dim">120</text>
        <!-- Height dim -->
        <line x1="224" y1="62" x2="262" y2="62" class="isvg-dim"/>
        <line x1="224" y1="130" x2="262" y2="130" class="isvg-dim"/>
        <line x1="254" y1="62" x2="254" y2="130" class="isvg-dim"/>
        <text x="262" y="100" class="isvg-lbl-dim">50</text>
        <!-- Diameter callout -->
        <line x1="157" y1="83" x2="196" y2="54" class="isvg-dim"/>
        <text x="180" y="54" class="isvg-lbl-dim">Ø36</text>
        <text x="64" y="150" class="isvg-lbl">Отступ 7–10 мм • Все размеры в мм</text>
      </svg>`
    },
    {
      id: 'right-vs-wrong',
      badge: 'РАЗБОР ОШИБОК',
      title: '8. Сравнение: правильно vs неправильно',
      formula: '✓ Штриховая для скрытых • ✗ Пересечение размеров',
      desc: 'Частые ошибки новичков: пересечение размерных линий, изображение невидимого отверстия сплошной линией вместо штриховой и отсутствие осевой линии у цилиндра.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Сравнение правильного и неправильного чертежа">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <!-- Correct left -->
        <rect x="26" y="46" width="114" height="68" class="isvg-solid"/>
        <line x1="62" y1="46" x2="62" y2="114" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="5 3"/>
        <line x1="104" y1="46" x2="104" y2="114" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="5 3"/>
        <line x1="83" y1="36" x2="83" y2="124" class="isvg-axis"/>
        <text x="36" y="30" fill="#10B981" font-size="11.5" font-weight="800">✓ ПРАВИЛЬНО</text>
        <text x="26" y="142" class="isvg-lbl">Штриховая + ось</text>
        <!-- Divider -->
        <line x1="160" y1="20" x2="160" y2="150" class="isvg-aux"/>
        <!-- Wrong right -->
        <rect x="180" y="46" width="114" height="68" class="isvg-solid"/>
        <line x1="216" y1="46" x2="216" y2="114" stroke="#EF4444" stroke-width="2"/>
        <line x1="258" y1="46" x2="258" y2="114" stroke="#EF4444" stroke-width="2"/>
        <text x="184" y="30" fill="#EF4444" font-size="11.5" font-weight="800">✗ ОШИБКА</text>
        <text x="178" y="142" class="isvg-lbl">Сплошная без оси</text>
      </svg>`
    },
    {
      id: 'line-types',
      badge: 'ГОСТ 2.303',
      title: '9. Основные типы линий чертежа',
      formula: 'Основная S = 0.5–1.4 мм • Тонкая S/3–S/2',
      desc: 'Каждая линия несёт технический смысл: толстая — видимый контур, штриховая — скрытый контур, штрихпунктирная — ось симметрии, тонкая — выносные и размерные линии.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Типы линий ГОСТ 2.303">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <line x1="24" y1="38" x2="160" y2="38" class="isvg-line" stroke-width="3"/>
        <text x="172" y="42" class="isvg-lbl-acc">Сплошная основная (S)</text>
        <line x1="24" y1="68" x2="160" y2="68" class="isvg-dim" stroke-width="1.2"/>
        <text x="172" y="72" class="isvg-lbl">Сплошная тонкая (S/3)</text>
        <line x1="24" y1="98" x2="160" y2="98" stroke="#F59E0B" stroke-width="1.8" stroke-dasharray="8 4"/>
        <text x="172" y="102" class="isvg-lbl">Штриховая (скрытые)</text>
        <line x1="24" y1="128" x2="160" y2="128" class="isvg-axis" stroke-width="1.4"/>
        <text x="172" y="132" class="isvg-lbl">Штрихпунктирная (оси)</text>
      </svg>`
    },
    {
      id: 'scales-formulas',
      badge: 'ГОСТ 2.302',
      title: '10. Памятка масштабов и формул',
      formula: 'Натуральный 1:1 • Уменьшение 1:2, 1:5 • Увеличение 2:1, 5:1',
      desc: 'Независимо от выбранного масштаба изображения, на чертеже ВСЕГДА проставляются действительные натуральные размеры детали в миллиметрах.',
      svg: `<svg viewBox="0 0 320 170" class="info-svg" role="img" aria-label="Масштабы ГОСТ 2.302">
        <rect x="8" y="8" width="304" height="154" rx="10" class="isvg-bg"/>
        <rect x="26" y="64" width="32" height="32" class="isvg-solid"/>
        <text x="28" y="114" class="isvg-lbl-acc">1:2</text>
        <text x="26" y="54" class="isvg-lbl-dim">40</text>
        <rect x="96" y="48" width="54" height="54" class="isvg-solid"/>
        <text x="112" y="120" class="isvg-lbl-acc">1:1</text>
        <text x="115" y="40" class="isvg-lbl-dim">40</text>
        <rect x="190" y="32" width="90" height="80" class="isvg-solid"/>
        <text x="224" y="128" class="isvg-lbl-acc">2:1</text>
        <text x="226" y="25" class="isvg-lbl-dim">40</text>
        <text x="26" y="150" class="isvg-lbl">Размерное число (40) не зависит от масштаба!</text>
      </svg>`
    }
  ];

  function renderInto(containerId, opts) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (el.dataset.infoRendered === '1') return;
    el.dataset.infoRendered = '1';
    const compact = Boolean(opts && opts.compact);
    const items = compact ? CARDS.slice(0, 6) : CARDS;

    el.innerHTML = `
      <div class="dash-card info-gallery-card">
        <div class="tch-section-head">
          <div>
            <span class="tech-kicker">ОБРАЗОВАТЕЛЬНАЯ ИНФОГРАФИКА // ГОСТ ЕСКД</span>
            <h3 class="tch-section-title">Справочные схемы инженерной графики (${items.length})</h3>
            <p class="mono-muted">Наглядные схемы проекций, изометрии, разрезов, типов линий и правил нанесения размеров — адаптированы для светлой и тёмной темы.</p>
          </div>
        </div>
        <div class="info-cards-grid">
          ${items.map(c => `
            <article class="info-diagram-card" data-info-id="${c.id}">
              <div class="info-card-top">
                <span class="tch-pill-tag">${c.badge}</span>
                <span class="info-formula-pill">${c.formula}</span>
              </div>
              <h4 class="info-card-title">${c.title}</h4>
              <div class="info-svg-wrap">${c.svg}</div>
              <p class="info-card-desc">${c.desc}</p>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  function initAllMounts() {
    renderInto('textbook-infographics-mount', { compact: false });
    renderInto('chal-infographics-mount', { compact: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllMounts);
  } else {
    initAllMounts();
  }

  return { CARDS, renderInto, initAllMounts };
})();
