/* ==========================================================================
   GRAFIX LAB — EXPANDED 3D GEOMETRIC CONSTRUCTOR STUDIO (js/builder3d.js)
   48 true 3D geometric elements across 4 categories, full XYZ transforms,
   multi-select, alignment, grouping, real BSP CSG booleans, educational
   geometry cards, dissectible assemblies, and persistent save/autosave.
   ========================================================================== */

window.GrafikaBuilder3D = (function () {
  'use strict';

  const U = 28; // 1 grid unit = 40mm = 28px
  const AUTOSAVE_KEY = 'grafika_builder_autosave_v2';
  const SAVED_LIST_KEY = 'grafika_builder_saved_v2';
  const FAV_COLORS_KEY = 'grafika_builder_fav_colors_v1';
  const DEFAULT_COLOR = '#D6BFA8';

  const CATEGORIES = [
    { id: 'all', label: 'Все' },
    { id: 'basic', label: 'Базовые' },
    { id: 'polygon', label: 'Многоугольники' },
    { id: 'complex', label: 'Сложные' },
    { id: 'constructive', label: 'Конструктив' }
  ];

  const MATERIALS = [
    { id: 'matte', label: 'Матовый', icon: '◻' },
    { id: 'glossy', label: 'Глянцевый', icon: '✦' },
    { id: 'metal', label: 'Металл', icon: '⚙' },
    { id: 'plastic', label: 'Пластик', icon: '◈' },
    { id: 'glass', label: 'Стекло', icon: '◇' },
    { id: 'wood', label: 'Дерево', icon: '▤' },
    { id: 'stone', label: 'Камень', icon: '⬡' },
    { id: 'rubber', label: 'Резина', icon: '●' }
  ];

  const COLOR_CATEGORIES = [
    { id: 'all', label: 'Все' },
    { id: 'basic', label: 'Основные' },
    { id: 'neutral', label: 'Нейтральные' },
    { id: 'pastel', label: 'Пастель' },
    { id: 'vivid', label: 'Яркие' },
    { id: 'dark', label: 'Тёмные' },
    { id: 'metal', label: 'Металл' },
    { id: 'extra', label: 'Доп.' }
  ];

  const COLOR_PALETTE = [
    // Основные (8)
    { hex: '#EF4444', name: 'Красный', cat: 'basic' },
    { hex: '#F97316', name: 'Оранжевый', cat: 'basic' },
    { hex: '#EAB308', name: 'Жёлтый', cat: 'basic' },
    { hex: '#22C55E', name: 'Зелёный', cat: 'basic' },
    { hex: '#38BDF8', name: 'Голубой', cat: 'basic' },
    { hex: '#2563EB', name: 'Синий', cat: 'basic' },
    { hex: '#8B5CF6', name: 'Фиолетовый', cat: 'basic' },
    { hex: '#EC4899', name: 'Розовый', cat: 'basic' },
    // Нейтральные (8)
    { hex: '#FFFFFF', name: 'Белый', cat: 'neutral' },
    { hex: '#F1F5F9', name: 'Светло-серый', cat: 'neutral' },
    { hex: '#CBD5E1', name: 'Серебристый', cat: 'neutral' },
    { hex: '#94A3B8', name: 'Серый', cat: 'neutral' },
    { hex: '#64748B', name: 'Стальной серый', cat: 'neutral' },
    { hex: '#475569', name: 'Графит', cat: 'neutral' },
    { hex: '#1E293B', name: 'Угольный', cat: 'neutral' },
    { hex: '#111827', name: 'Чёрный', cat: 'neutral' },
    // Пастельные (8)
    { hex: '#FECDD3', name: 'Нежно-розовый', cat: 'pastel' },
    { hex: '#FED7AA', name: 'Персиковый', cat: 'pastel' },
    { hex: '#FEF08A', name: 'Ванильный', cat: 'pastel' },
    { hex: '#BBF7D0', name: 'Мятный', cat: 'pastel' },
    { hex: '#BAE6FD', name: 'Небесный', cat: 'pastel' },
    { hex: '#DDD6FE', name: 'Лавандовый', cat: 'pastel' },
    { hex: '#F5D0FE', name: 'Пудровый', cat: 'pastel' },
    { hex: '#D6BFA8', name: 'Тёплый беж', cat: 'pastel' },
    // Яркие и насыщенные (8)
    { hex: '#FF2D55', name: 'Неон-малина', cat: 'vivid' },
    { hex: '#FF6B00', name: 'Мандарин', cat: 'vivid' },
    { hex: '#FFD600', name: 'Лимонный', cat: 'vivid' },
    { hex: '#84CC16', name: 'Лаймовый', cat: 'vivid' },
    { hex: '#06B6D4', name: 'Бирюзовый', cat: 'vivid' },
    { hex: '#0066FF', name: 'Электрик', cat: 'vivid' },
    { hex: '#A855F7', name: 'Ультрафиолет', cat: 'vivid' },
    { hex: '#F43F5E', name: 'Коралловый', cat: 'vivid' },
    // Тёмные (8)
    { hex: '#7F1D1D', name: 'Бордовый', cat: 'dark' },
    { hex: '#7C2D12', name: 'Тёмно-терракот', cat: 'dark' },
    { hex: '#14532D', name: 'Тёмно-зелёный', cat: 'dark' },
    { hex: '#064E3B', name: 'Изумрудный', cat: 'dark' },
    { hex: '#1E3A8A', name: 'Тёмно-синий', cat: 'dark' },
    { hex: '#312E81', name: 'Индиго', cat: 'dark' },
    { hex: '#4C1D95', name: 'Баклажановый', cat: 'dark' },
    { hex: '#451A03', name: 'Шоколадный', cat: 'dark' },
    // Металлические (8)
    { hex: '#D4AF37', name: 'Золото', cat: 'metal' },
    { hex: '#F3D06B', name: 'Светлое золото', cat: 'metal' },
    { hex: '#C0C0C0', name: 'Серебро', cat: 'metal' },
    { hex: '#E5E7EB', name: 'Платина', cat: 'metal' },
    { hex: '#CD7F32', name: 'Бронза', cat: 'metal' },
    { hex: '#8C6239', name: 'Античная бронза', cat: 'metal' },
    { hex: '#B87333', name: 'Медь', cat: 'metal' },
    { hex: '#71797E', name: 'Титан / Сталь', cat: 'metal' },
    // Дополнительные инженерные оттенки (8)
    { hex: '#C2785C', name: 'Терракота', cat: 'extra' },
    { hex: '#C8A165', name: 'Охра / Дуб', cat: 'extra' },
    { hex: '#6B8E23', name: 'Оливковый', cat: 'extra' },
    { hex: '#0D9488', name: 'Малахит', cat: 'extra' },
    { hex: '#0284C7', name: 'Сапфир', cat: 'extra' },
    { hex: '#4F46E5', name: 'Кобальт', cat: 'extra' },
    { hex: '#7E57C2', name: 'Аметист', cat: 'extra' },
    { hex: '#8D6E63', name: 'Орех / Камень', cat: 'extra' }
  ];

  // Color conversion helpers
  function normalizeHex(hex) {
    if (!hex) return DEFAULT_COLOR;
    let h = String(hex).trim().replace(/^#/, '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return '#' + h.toUpperCase();
  }

  function hexToRgb(hex) {
    const clean = (normalizeHex(hex) || DEFAULT_COLOR).slice(1);
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return ('#' + c(r) + c(g) + c(b)).toUpperCase();
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    if (s === 0) {
      const v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = t => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return {
      r: Math.round(hue2rgb(h + 1 / 3) * 255),
      g: Math.round(hue2rgb(h) * 255),
      b: Math.round(hue2rgb(h - 1 / 3) * 255)
    };
  }

  // ==========================================================================
  // 1. CATALOG OF ALL 48 GEOMETRIC ELEMENTS + EDUCATIONAL METADATA + SVG ICONS
  // ==========================================================================
  function svgThumb(body) {
    return `<svg viewBox="0 0 40 40" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  const SHAPE_CATALOG = [
    // --- КАТЕГОРИЯ 1: БАЗОВЫЕ ОБЪЁМНЫЕ ФИГУРЫ (16) ---
    {
      id: 'cube', cat: 'basic', name: 'Куб', dims: { w: 40, d: 40, h: 40 },
      desc: 'Правильный шестигранник, все грани которого — равные квадраты, пересекающиеся под прямым углом.',
      formula: 'V = a³, S = 6a²', stats: 'Вершин: 8 • Рёбер: 12 • Граней: 6',
      examples: 'Опорные кубические блоки, базовые заготовки, калибры и установочные призмы.',
      icon: svgThumb('<polygon points="20,5 33,12 20,19 7,12" fill="currentColor" fill-opacity="0.16"/><polygon points="7,12 20,19 20,34 7,27" fill="currentColor" fill-opacity="0.08"/><polygon points="33,12 20,19 20,34 33,27" fill="currentColor" fill-opacity="0.24"/>')
    },
    {
      id: 'block', cat: 'basic', name: 'Параллелепипед', dims: { w: 80, d: 40, h: 40 },
      desc: 'Призма, основанием которой служит прямоугольник; все шесть граней — прямоугольники.',
      formula: 'V = a·b·c, S = 2(ab+bc+ac)', stats: 'Вершин: 8 • Рёбер: 12 • Граней: 6',
      examples: 'Плиты основания, корпуса приборов, станины, строительные брусы и балки.',
      icon: svgThumb('<polygon points="18,8 35,14 22,21 5,15" fill="currentColor" fill-opacity="0.16"/><polygon points="5,15 22,21 22,32 5,26" fill="currentColor" fill-opacity="0.08"/><polygon points="35,14 22,21 22,32 35,25" fill="currentColor" fill-opacity="0.24"/>')
    },
    {
      id: 'sphere', cat: 'basic', name: 'Шар', dims: { w: 40, d: 40, h: 40 }, hasRadius: true,
      desc: 'Геометрическое тело, ограниченное сферой — поверхностью, все точки которой равноудалены от центра.',
      formula: 'V = 4/3·πR³, S = 4πR²', stats: 'Поверхность вращения (1 криволинейная поверхность)',
      examples: 'Шарикоподшипники, шаровые шарниры, купола, сферические резервуары.',
      icon: svgThumb('<circle cx="20" cy="20" r="13" fill="currentColor" fill-opacity="0.15"/><ellipse cx="20" cy="20" rx="13" ry="5" stroke-dasharray="2.5 2"/><ellipse cx="20" cy="20" rx="5.5" ry="13"/>')
    },
    {
      id: 'hemisphere', cat: 'basic', name: 'Полусфера', dims: { w: 40, d: 40, h: 24 }, hasRadius: true,
      desc: 'Половина шара, отсечённая плоскостью, проходящей через его центр.',
      formula: 'V = 2/3·πR³, S = 3πR²', stats: 'Граней: 2 (сферический купол + плоское основание)',
      examples: 'Архитектурные купола, днища сосудов давления, заглушки и отражатели.',
      icon: svgThumb('<path d="M7,25 A13,13 0 0,1 33,25 Z" fill="currentColor" fill-opacity="0.16"/><ellipse cx="20" cy="25" rx="13" ry="4.5" fill="currentColor" fill-opacity="0.22"/>')
    },
    {
      id: 'cylinder', cat: 'basic', name: 'Цилиндр', dims: { w: 40, d: 40, h: 44 }, hasRadius: true,
      desc: 'Тело вращения, образованное вращением прямоугольника вокруг одной из его сторон.',
      formula: 'V = πR²h, S = 2πR(R+h)', stats: 'Граней: 3 (2 основания + цилиндрическая поверхность)',
      examples: 'Валы, оси, поршни, колонны, ролики и цилиндрические штифты.',
      icon: svgThumb('<ellipse cx="20" cy="10" rx="11" ry="4.5" fill="currentColor" fill-opacity="0.18"/><path d="M9,10 V29 A11,4.5 0 0,0 31,29 V10" fill="currentColor" fill-opacity="0.10"/><ellipse cx="20" cy="29" rx="11" ry="4.5" stroke-dasharray="2.5 2"/>')
    },
    {
      id: 'half_cylinder', cat: 'basic', name: 'Полуцилиндр', dims: { w: 40, d: 24, h: 44 }, hasRadius: true,
      desc: 'Половина прямого кругового цилиндра, рассечённого осевой плоскостью.',
      formula: 'V = ½·πR²h', stats: 'Граней: 4 (2 полукруга + прямоугольное сечение + дуга)',
      examples: 'Своды, желоба, полуцилиндрические бобышки и крышки подшипников.',
      icon: svgThumb('<path d="M9,11 A11,4.5 0 0,1 31,11 L31,29 A11,4.5 0 0,1 9,29 Z" fill="currentColor" fill-opacity="0.16"/><line x1="9" y1="11" x2="31" y2="11"/><line x1="9" y1="29" x2="31" y2="29"/>')
    },
    {
      id: 'cone', cat: 'basic', name: 'Конус', dims: { w: 40, d: 40, h: 46 }, hasRadius: true,
      desc: 'Тело вращения, полученное вращением прямоугольного треугольника вокруг катета.',
      formula: 'V = ⅓·πR²h, S = πR(R+l)', stats: 'Вершин: 1 • Граней: 2 (основание + боковая)',
      examples: 'Конические переходы, центры станков, сопла, воронки и фаски.',
      icon: svgThumb('<path d="M20,6 L32,29 A12,4.5 0 0,1 8,29 Z" fill="currentColor" fill-opacity="0.16"/><ellipse cx="20" cy="29" rx="12" ry="4.5"/>')
    },
    {
      id: 'frustum_cone', cat: 'basic', name: 'Усечённый конус', dims: { w: 44, d: 44, h: 40 }, hasRadius: true,
      desc: 'Часть конуса между его основанием и секущей плоскостью, параллельной основанию.',
      formula: 'V = ⅓·πh(R²+Rr+r²)', stats: 'Граней: 3 (2 круга + коническая боковая)',
      examples: 'Переходники трубопроводов, конические втулки, опорные стойки и шкивы.',
      icon: svgThumb('<ellipse cx="20" cy="11" rx="7" ry="3" fill="currentColor" fill-opacity="0.22"/><path d="M13,11 L7,29 A13,4.5 0 0,0 33,29 L27,11" fill="currentColor" fill-opacity="0.12"/>')
    },
    {
      id: 'prism', cat: 'basic', name: 'Призма', dims: { w: 42, d: 42, h: 44 }, hasSides: true, defaultSides: 6,
      desc: 'Многогранник с двумя равными параллельными основаниями-многоугольниками и прямоугольными боковыми гранями.',
      formula: 'V = S_осн · h', stats: 'Для 6-угольной: В: 12 • Р: 18 • Г: 8',
      examples: 'Головки болтов, гайки, шестигранный прокат и шлицевые элементы.',
      icon: svgThumb('<polygon points="20,6 30,10 30,17 20,21 10,17 10,10" fill="currentColor" fill-opacity="0.18"/><path d="M10,17 V28 L20,34 L30,28 V17 M20,21 V34" fill="currentColor" fill-opacity="0.10"/>')
    },
    {
      id: 'tri_prism', cat: 'basic', name: 'Треугольная призма', dims: { w: 42, d: 42, h: 44 },
      desc: 'Прямая призма с треугольными основаниями и тремя прямоугольными боковыми гранями.',
      formula: 'V = S_△ · h', stats: 'Вершин: 6 • Рёбер: 9 • Граней: 5',
      examples: 'Рёбра жёсткости, направляющие клинья, оптические призмы и стропила.',
      icon: svgThumb('<polygon points="20,7 32,16 8,16" fill="currentColor" fill-opacity="0.18"/><path d="M8,16 V30 L20,34 L32,30 V16 M20,7 V21" fill="currentColor" fill-opacity="0.10"/>')
    },
    {
      id: 'pyramid', cat: 'basic', name: 'Пирамида', dims: { w: 42, d: 42, h: 46 },
      desc: 'Многогранник, основание которого — квадрат, а боковые грани — треугольники с общей вершиной.',
      formula: 'V = ⅓·a²·h', stats: 'Вершин: 5 • Рёбер: 8 • Граней: 5',
      examples: 'Опорные башмаки, бункеры, четырёхгранные наконечники и шатры.',
      icon: svgThumb('<polygon points="20,6 33,27 20,34 7,27" fill="currentColor" fill-opacity="0.16"/><line x1="20" y1="6" x2="20" y2="34"/>')
    },
    {
      id: 'frustum_pyramid', cat: 'basic', name: 'Усечённая пирамида', dims: { w: 44, d: 44, h: 38 },
      desc: 'Часть пирамиды, заключённая между её основанием и параллельным сечением.',
      formula: 'V = ⅓·h(S₁+S₂+√(S₁S₂))', stats: 'Вершин: 8 • Рёбер: 12 • Граней: 6',
      examples: 'Фундаментные опоры, вытяжные зонты, пирамидальные переходники и корпуса.',
      icon: svgThumb('<polygon points="20,8 28,12 20,16 12,12" fill="currentColor" fill-opacity="0.22"/><path d="M12,12 L6,28 L20,34 L34,28 L28,12 M20,16 V34" fill="currentColor" fill-opacity="0.10"/>')
    },
    {
      id: 'tetrahedron', cat: 'basic', name: 'Тетраэдр', dims: { w: 44, d: 44, h: 40 },
      desc: 'Правильный четырёхгранник, все четыре грани которого — равносторонние треугольники.',
      formula: 'V = a³√2 / 12, S = a²√3', stats: 'Вершин: 4 • Рёбер: 6 • Граней: 4',
      examples: 'Пространственные ферменные узлы, тетраэдральные сетки КЭА (FEM).',
      icon: svgThumb('<polygon points="20,6 33,30 7,30" fill="currentColor" fill-opacity="0.16"/><line x1="20" y1="6" x2="22" y2="23"/><line x1="7" y1="30" x2="22" y2="23"/><line x1="33" y1="30" x2="22" y2="23"/>')
    },
    {
      id: 'octahedron', cat: 'basic', name: 'Октаэдр', dims: { w: 42, d: 42, h: 46 },
      desc: 'Правильный восьмигранник, составленный из восьми равносторонних треугольников.',
      formula: 'V = a³√2 / 3, S = 2a²√3', stats: 'Вершин: 6 • Рёбер: 12 • Граней: 8',
      examples: 'Кристаллография, пространственные решётки и геометрические маркеры.',
      icon: svgThumb('<polygon points="20,4 33,20 20,36 7,20" fill="currentColor" fill-opacity="0.16"/><polygon points="7,20 20,24 33,20 20,16"/><line x1="20" y1="4" x2="20" y2="36"/>')
    },
    {
      id: 'dodecahedron', cat: 'basic', name: 'Додекаэдр', dims: { w: 42, d: 42, h: 42 },
      desc: 'Правильный двенадцатигранник, грани которого — 12 правильных пятиугольников.',
      formula: 'V ≈ 7.663·a³, S ≈ 20.646·a²', stats: 'Вершин: 20 • Рёбер: 30 • Граней: 12',
      examples: 'Геодезические купола, акустические сферы и сложные многогранные модели.',
      icon: svgThumb('<polygon points="20,5 33,14 29,31 11,31 7,14" fill="currentColor" fill-opacity="0.15"/><polygon points="20,12 27,17 24,25 16,25 13,17"/><line x1="20" y1="5" x2="20" y2="12"/><line x1="33" y1="14" x2="27" y2="17"/><line x1="7" y1="14" x2="13" y2="17"/>')
    },
    {
      id: 'icosahedron', cat: 'basic', name: 'Икосаэдр', dims: { w: 42, d: 42, h: 42 },
      desc: 'Правильный двадцатигранник, образованный 20 равносторонними треугольниками.',
      formula: 'V ≈ 2.182·a³, S = 5√3·a²', stats: 'Вершин: 12 • Рёбер: 30 • Граней: 20',
      examples: 'Геодезические оболочки, аппроксимация сфер в 3D-графике и CAD.',
      icon: svgThumb('<polygon points="20,5 33,13 33,27 20,35 7,27 7,13" fill="currentColor" fill-opacity="0.15"/><polygon points="20,11 29,25 11,25"/><line x1="20" y1="5" x2="20" y2="11"/><line x1="33" y1="13" x2="29" y2="25"/><line x1="7" y1="13" x2="11" y2="25"/>')
    },

    // --- КАТЕГОРИЯ 2: МНОГОУГОЛЬНИКИ И ПЛОСКИЕ ЭЛЕМЕНТЫ (12) ---
    {
      id: 'poly_triangle', cat: 'polygon', name: 'Треугольник', dims: { w: 44, d: 44, h: 6 },
      desc: 'Плоский 3D-элемент в форме равностороннего треугольника с заданной толщиной.',
      formula: 'S = a²√3 / 4', stats: 'Вершин профиля: 3 • Рёбер профиля: 3',
      examples: 'Косынки, угловые накладки, базовые треугольные сечения.',
      icon: svgThumb('<polygon points="20,8 34,31 6,31" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_square', cat: 'polygon', name: 'Квадрат', dims: { w: 44, d: 44, h: 6 },
      desc: 'Плоский четырёхугольник с равными сторонами и прямыми углами.',
      formula: 'S = a², P = 4a', stats: 'Вершин профиля: 4 • Рёбер профиля: 4',
      examples: 'Квадратные фланцы, прокладки, опорные подкладки и крышки.',
      icon: svgThumb('<rect x="8" y="8" width="24" height="24" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_rect', cat: 'polygon', name: 'Прямоугольник', dims: { w: 60, d: 36, h: 6 },
      desc: 'Плоский четырёхугольник с прямыми углами и заданным соотношением сторон.',
      formula: 'S = a·b, P = 2(a+b)', stats: 'Вершин профиля: 4 • Рёбер профиля: 4',
      examples: 'Листовые панели, таблички, прямоугольные заглушки и полки.',
      icon: svgThumb('<rect x="5" y="11" width="30" height="18" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_rhombus', cat: 'polygon', name: 'Ромб', dims: { w: 50, d: 36, h: 6 },
      desc: 'Четырёхугольник с четырьмя равными сторонами и перпендикулярными диагоналями.',
      formula: 'S = ½·d₁·d₂', stats: 'Вершин профиля: 4 • Рёбер профиля: 4',
      examples: 'Ромбические фланцы крепления, решётки и декоративные пластины.',
      icon: svgThumb('<polygon points="20,6 34,20 20,34 6,20" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_trapezoid', cat: 'polygon', name: 'Трапеция', dims: { w: 54, d: 38, h: 6 },
      desc: 'Четырёхугольник с двумя параллельными основаниями разной длины.',
      formula: 'S = ½·(a+b)·h', stats: 'Вершин профиля: 4 • Рёбер профиля: 4',
      examples: 'Трапецеидальные кронштейны, «ласточкин хвост», опорные накладки.',
      icon: svgThumb('<polygon points="12,10 28,10 35,30 5,30" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_pentagon', cat: 'polygon', name: 'Пятиугольник', dims: { w: 44, d: 44, h: 6 }, hasRadius: true,
      desc: 'Правильный выпуклый пятиугольник с равными сторонами и углами по 108°.',
      formula: 'S ≈ 1.720·a²', stats: 'Вершин профиля: 5 • Рёбер профиля: 5',
      examples: 'Специальные крышки, элементы додекаэдра и конструкционные шаблоны.',
      icon: svgThumb('<polygon points="20,6 34,16 29,33 11,33 6,16" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_hexagon', cat: 'polygon', name: 'Шестиугольник', dims: { w: 44, d: 44, h: 6 }, hasRadius: true,
      desc: 'Правильный шестиугольник с углами 120° и радиусом описанной окружности, равным стороне.',
      formula: 'S = 3√3/2 · R²', stats: 'Вершин профиля: 6 • Рёбер профиля: 6',
      examples: 'Сечения гаек и болтов, сотовые панели, шестигранные шайбы.',
      icon: svgThumb('<polygon points="20,6 32,13 32,27 20,34 8,27 8,13" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_octagon', cat: 'polygon', name: 'Восьмиугольник', dims: { w: 44, d: 44, h: 6 }, hasRadius: true,
      desc: 'Правильный восьмиугольник с внутренними углами по 135°.',
      formula: 'S = 2(1+√2)·a²', stats: 'Вершин профиля: 8 • Рёбер профиля: 8',
      examples: 'Восьмигранные опоры, переходные пластины и архитектурные основания.',
      icon: svgThumb('<polygon points="14,6 26,6 34,14 34,26 26,34 14,34 6,26 6,14" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_circle', cat: 'polygon', name: 'Круг', dims: { w: 44, d: 44, h: 6 }, hasRadius: true,
      desc: 'Плоский круглый диск, ограниченный окружностью заданного радиуса.',
      formula: 'S = πR², C = 2πR', stats: 'Круговая граница (диск толщиной h)',
      examples: 'Глухие фланцы, круглые диски, крышки люков и основания цилиндров.',
      icon: svgThumb('<circle cx="20" cy="20" r="13" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_ellipse', cat: 'polygon', name: 'Эллипс', dims: { w: 60, d: 36, h: 6 },
      desc: 'Овальная плоская фигура с большой и малой полуосями a и b.',
      formula: 'S = π·a·b', stats: 'Кривая 2-го порядка (эллиптический диск)',
      examples: 'Наклонные сечения цилиндров, овальные фланцы и смотровые лючки.',
      icon: svgThumb('<ellipse cx="20" cy="20" rx="15" ry="9.5" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_star', cat: 'polygon', name: 'Звезда', dims: { w: 48, d: 48, h: 6 }, hasSides: true, defaultSides: 5,
      desc: 'Невыпуклый звёздчатый многоугольник с чередующимися внешними и внутренними вершинами.',
      formula: '2N вершин (внешние R, внутренние r)', stats: 'Для 5-лучевой: 10 вершин профиля',
      examples: 'Звёздочки цепных передач, профили храповиков и шлицевые диски.',
      icon: svgThumb('<polygon points="20,5 24,15 35,15 26,22 29,33 20,26 11,33 14,22 5,15 16,15" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'poly_custom', cat: 'polygon', name: 'Произвольный многоуг.', dims: { w: 46, d: 46, h: 6 }, hasSides: true, defaultSides: 7,
      desc: 'Параметрический N-угольник с настраиваемым числом сторон (от 3 до 16).',
      formula: 'S = ½·N·R²·sin(2π/N)', stats: 'Вершин профиля: N • Рёбер: N',
      examples: 'Построение произвольных многогранных сечений и шаблонов.',
      icon: svgThumb('<polygon points="20,5 31,10 34,22 27,33 13,33 6,22 9,10" fill="currentColor" fill-opacity="0.18"/><circle cx="20" cy="20" r="2" fill="currentColor"/>')
    },

    // --- КАТЕГОРИЯ 3: СЛОЖНЫЕ ГЕОМЕТРИЧЕСКИЕ ЭЛЕМЕНТЫ (12) ---
    {
      id: 'torus', cat: 'complex', name: 'Тор', dims: { w: 50, d: 50, h: 20 }, hasRadius: true, hasInnerRatio: true, defaultInnerRatio: 0.35,
      desc: 'Поверхность вращения, образованная вращением окружности вокруг не пересекающей её оси.',
      formula: 'V = 2π²Rr², S = 4π²Rr', stats: 'Тороидальная поверхность (род 1)',
      examples: 'Уплотнительные кольца (O-ring), тороидальные переходы, маховики и шины.',
      icon: svgThumb('<ellipse cx="20" cy="20" rx="14" ry="9" fill="currentColor" fill-opacity="0.18"/><ellipse cx="20" cy="20" rx="6" ry="3.5" fill="var(--bg-surface, #fff)"/>')
    },
    {
      id: 'hollow_cylinder', cat: 'complex', name: 'Полый цилиндр', dims: { w: 44, d: 44, h: 44 }, hasRadius: true, hasInnerRatio: true, defaultInnerRatio: 0.58,
      desc: 'Цилиндр с соосным внутренним сквозным отверстием.',
      formula: 'V = π(R² − r²)·h', stats: 'Граней: 4 (2 кольца + внешняя + внутренняя)',
      examples: 'Втулки, подшипниковые кольца, гильзы цилиндров и стаканы.',
      icon: svgThumb('<ellipse cx="20" cy="10" rx="12" ry="4.5" fill="currentColor" fill-opacity="0.18"/><ellipse cx="20" cy="10" rx="6.5" ry="2.4"/><path d="M8,10 V29 A12,4.5 0 0,0 32,29 V10" fill="currentColor" fill-opacity="0.10"/>')
    },
    {
      id: 'hollow_cube', cat: 'complex', name: 'Полый куб', dims: { w: 44, d: 44, h: 44 }, hasInnerRatio: true, defaultInnerRatio: 0.62,
      desc: 'Кубическая коробчатая рама со сквозной квадратной полостью внутри.',
      formula: 'V = (a² − b²)·h', stats: 'Вершин: 16 • Рёбер: 24 • Граней: 10',
      examples: 'Квадратные профильные трубы, корпуса редукторов и коробчатые опоры.',
      icon: svgThumb('<rect x="7" y="7" width="26" height="26" fill="currentColor" fill-opacity="0.14"/><rect x="13" y="13" width="14" height="14" fill="var(--bg-surface, #fff)"/><line x1="7" y1="7" x2="13" y2="13"/><line x1="33" y1="7" x2="27" y2="13"/><line x1="7" y1="33" x2="13" y2="27"/><line x1="33" y1="33" x2="27" y2="27"/>')
    },
    {
      id: 'pipe', cat: 'complex', name: 'Полая труба', dims: { w: 80, d: 28, h: 28 }, hasInnerRatio: true, defaultInnerRatio: 0.68,
      desc: 'Протяжённый тонкостенный полый цилиндр, ориентированный вдоль горизонтальной оси.',
      formula: 'V = π(R² − r²)·L', stats: 'Трубчатое тело вращения со сквозным каналом',
      examples: 'Трубопроводы, патрубки, рамы, гидравлические магистрали и гильзы.',
      icon: svgThumb('<ellipse cx="10" cy="20" rx="4" ry="9" fill="currentColor" fill-opacity="0.22"/><ellipse cx="10" cy="20" rx="2" ry="4.5"/><path d="M10,11 H30 A4,9 0 0,1 30,29 H10" fill="currentColor" fill-opacity="0.12"/>')
    },
    {
      id: 'ring', cat: 'complex', name: 'Кольцо', dims: { w: 50, d: 50, h: 10 }, hasRadius: true, hasInnerRatio: true, defaultInnerRatio: 0.56,
      desc: 'Плоское круговое кольцо (шайба) с концентрическим отверстием.',
      formula: 'S = π(R² − r²)', stats: 'Кольцевая шайба (2 торца + 2 цилиндра)',
      examples: 'Шайбы ГОСТ 11371, стопорные кольца, фланцевые прокладки.',
      icon: svgThumb('<circle cx="20" cy="20" r="13" fill="currentColor" fill-opacity="0.18"/><circle cx="20" cy="20" r="6.5" fill="var(--bg-surface, #fff)"/>')
    },
    {
      id: 'arch', cat: 'complex', name: 'Арка', dims: { w: 68, d: 32, h: 48 },
      desc: 'Объёмный арочный блок с полуцилиндрическим проёмом в нижней части.',
      formula: 'V = (W·H − ½πR²)·D', stats: 'Арочный свод с плоскими боковыми гранями',
      examples: 'Мостовые пролёты, арочные кронштейны, скобы и опорные порталы.',
      icon: svgThumb('<path d="M6,33 V15 A14,12 0 0,1 34,15 V33 H26 V22 A6,6 0 0,0 14,22 V33 Z" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'cut_sphere', cat: 'complex', name: 'Сфера с вырезом', dims: { w: 46, d: 46, h: 46 }, hasRadius: true,
      desc: 'Шар с удалённым передним октантом (1/8 объёма), наглядно показывающий внутреннее сечение.',
      formula: 'V = ⅞ · (4/3·πR³)', stats: 'Сферическая оболочка + 3 плоских сечения',
      examples: 'Разрезы сферических деталей и учебные модели по начертательной геометрии.',
      icon: svgThumb('<path d="M20,7 A13,13 0 1,0 33,20 L20,20 Z" fill="currentColor" fill-opacity="0.18"/><path d="M20,7 V20 H33" stroke-width="2"/>')
    },
    {
      id: 'cyl_hole', cat: 'complex', name: 'Цилиндр с отверстием', dims: { w: 48, d: 48, h: 36 }, hasInnerRatio: true, defaultInnerRatio: 0.42,
      desc: 'Массивный цилиндр с центральным сквозным технологическим отверстием.',
      formula: 'V = π(R² − r²)·h', stats: 'Внешний ØD + внутреннее отверстие Ød',
      examples: 'Ступицы зубчатых колёс, фланцы, муфты и шкивы.',
      icon: svgThumb('<ellipse cx="20" cy="11" rx="13" ry="5" fill="currentColor" fill-opacity="0.18"/><ellipse cx="20" cy="11" rx="5" ry="2"/><path d="M7,11 V28 A13,5 0 0,0 33,28 V11" fill="currentColor" fill-opacity="0.10"/>')
    },
    {
      id: 'cube_hole', cat: 'complex', name: 'Куб с отверстием', dims: { w: 46, d: 46, h: 42 }, hasInnerRatio: true, defaultInnerRatio: 0.48,
      desc: 'Кубический корпус с круглым сквозным цилиндрическим отверстием по вертикальной оси.',
      formula: 'V = (a² − πr²)·h', stats: '4 плоские боковые грани + цилиндрический канал',
      examples: 'Корпуса подшипников, кондукторные блоки, крепёжные сухари.',
      icon: svgThumb('<rect x="7" y="7" width="26" height="26" rx="2" fill="currentColor" fill-opacity="0.16"/><circle cx="20" cy="20" r="6.5" fill="var(--bg-surface, #fff)"/>')
    },
    {
      id: 'chamfer_box', cat: 'complex', name: 'Тело со срезами', dims: { w: 48, d: 48, h: 40 },
      desc: 'Призматический блок с технологическими фасками 45° по вертикальным рёбрам.',
      formula: 'Восьмиугольный контур со срезами', stats: 'Вершин: 16 • Рёбер: 24 • Граней: 10',
      examples: 'Детали со снятыми фасками по ГОСТ, крышки, корпуса и направляющие.',
      icon: svgThumb('<polygon points="13,7 27,7 33,13 33,27 27,33 13,33 7,27 7,13" fill="currentColor" fill-opacity="0.18"/><line x1="13" y1="7" x2="7" y2="13"/><line x1="27" y1="7" x2="33" y2="13"/>')
    },
    {
      id: 'slotted_block', cat: 'complex', name: 'Блок с пазом', dims: { w: 56, d: 40, h: 38 },
      desc: 'Инженерная деталь П-образного профиля со сквозным технологическим пазом.',
      formula: 'П-образное сечение (вырез по центру)', stats: 'Вершин: 16 • Рёбер: 24 • Граней: 10',
      examples: 'Станочные пазы, направляющие ползунов, вилки и зажимные призмы.',
      icon: svgThumb('<path d="M6,32 V9 H15 V21 H25 V9 H34 V32 Z" fill="currentColor" fill-opacity="0.18"/>')
    },
    {
      id: 'compound_body', cat: 'complex', name: 'Объединённое тело', dims: { w: 56, d: 44, h: 48 },
      desc: 'Составная машиностроительная деталь: опорная плита, цилиндрическая бобышка и верхний выступ.',
      formula: 'Составной объём V = V₁ + V₂ + V₃', stats: '3 сопряжённых геометрических элемента',
      examples: 'Фланцевые опоры, корпуса клапанов, ступенчатые кронштейны.',
      icon: svgThumb('<rect x="5" y="25" width="30" height="9" fill="currentColor" fill-opacity="0.16"/><rect x="11" y="15" width="18" height="10" fill="currentColor" fill-opacity="0.22"/><ellipse cx="20" cy="11" rx="6" ry="4" fill="currentColor" fill-opacity="0.28"/>')
    },

    // --- КАТЕГОРИЯ 4: КОНСТРУКТИВНЫЕ ЭЛЕМЕНТЫ (8) ---
    {
      id: 'thin_plate', cat: 'constructive', name: 'Тонкая пластина', dims: { w: 72, d: 52, h: 5 },
      desc: 'Листовой конструкционный элемент малой толщины для оснований, перегородок и обшивок.',
      formula: 'V = a·b·t (t ≪ a, b)', stats: 'Вершин: 8 • Рёбер: 12 • Граней: 6',
      examples: 'Листовой металл, опорные плиты, перегородки и монтажные платы.',
      icon: svgThumb('<polygon points="20,13 36,20 20,27 4,20" fill="currentColor" fill-opacity="0.18"/><path d="M4,20 V23 L20,30 L36,23 V20"/>')
    },
    {
      id: 'rod', cat: 'constructive', name: 'Стержень', dims: { w: 80, d: 10, h: 10 }, hasRadius: true,
      desc: 'Тонкий протяжённый цилиндрический элемент круглого сечения.',
      formula: 'V = πr²·L', stats: 'Осевой цилиндрический элемент (L ≫ d)',
      examples: 'Тяги, шпильки, раскосы ферм, валы и оси механизмов.',
      icon: svgThumb('<line x1="6" y1="32" x2="34" y2="8" stroke-width="4.2"/><circle cx="34" cy="8" r="2.5" fill="currentColor"/>')
    },
    {
      id: 'beam', cat: 'constructive', name: 'Балка (двутавр)', dims: { w: 84, d: 24, h: 32 },
      desc: 'Несущий конструктивный профиль двутаврового сечения с высокой жёсткостью на изгиб.',
      formula: 'Двутавровый профиль (2 полки + стенка)', stats: 'Вершин: 24 • Рёбер: 36 • Граней: 14',
      examples: 'Мостовые балки, каркасы зданий, крановые пути и рамы машин.',
      icon: svgThumb('<path d="M9,8 H31 V13 H23 V27 H31 V32 H9 V27 H17 V13 H9 Z" fill="currentColor" fill-opacity="0.20"/>')
    },
    {
      id: 'axis_elem', cat: 'constructive', name: 'Ось', dims: { w: 84, d: 8, h: 8 },
      desc: 'Трёхмерная направляющая ось с коническим указателем направления.',
      formula: 'Осевой вектор направления', stats: 'Стержень + конический наконечник',
      examples: 'Оси вращения, оси симметрии на сборочных чертежах и координатные оси.',
      icon: svgThumb('<line x1="6" y1="30" x2="31" y2="10" stroke-width="2"/><polygon points="34,7 25,9 30,15" fill="currentColor"/>')
    },
    {
      id: 'grid_elem', cat: 'constructive', name: 'Сетка', dims: { w: 72, d: 72, h: 5 },
      desc: 'Пространственная решётка из взаимно перпендикулярных конструктивных рёбер.',
      formula: 'Решётчатая модульная панель 3×3', stats: 'Каркасная 3D-сетка',
      examples: 'Опорные решётки, координатные трафареты, строительные фермы и настилы.',
      icon: svgThumb('<rect x="7" y="7" width="26" height="26"/><line x1="15.5" y1="7" x2="15.5" y2="33"/><line x1="24.5" y1="7" x2="24.5" y2="33"/><line x1="7" y1="15.5" x2="33" y2="15.5"/><line x1="7" y1="24.5" x2="33" y2="24.5"/>')
    },
    {
      id: 'guide_rail', cat: 'constructive', name: 'Направляющая', dims: { w: 80, d: 24, h: 18 },
      desc: 'Профильная направляющая типа «ласточкин хвост» для линейного перемещения узлов.',
      formula: 'Трапецеидальный профиль направляющей', stats: 'Вершин: 12 • Рёбер: 18 • Граней: 8',
      examples: 'Станочные направляющие, суппорты, каретки и линейные модули.',
      icon: svgThumb('<polygon points="8,30 13,14 27,14 32,30" fill="currentColor" fill-opacity="0.18"/><line x1="5" y1="30" x2="35" y2="30"/>')
    },
    {
      id: 'vertex_point', cat: 'constructive', name: 'Точка / вершина', dims: { w: 12, d: 12, h: 12 },
      desc: 'Трёхмерный узловой маркер для обозначения характерных точек, центров и вершин.',
      formula: 'P(x, y, z)', stats: 'Узловой маркер (октаэдр)',
      examples: 'Центры отверстий, базовые точки отсчёта и узлы пространственных построений.',
      icon: svgThumb('<circle cx="20" cy="20" r="6" fill="currentColor" fill-opacity="0.35"/><line x1="20" y1="6" x2="20" y2="11"/><line x1="20" y1="29" x2="20" y2="34"/><line x1="6" y1="20" x2="11" y2="20"/><line x1="29" y1="20" x2="34" y2="20"/>')
    },
    {
      id: 'edge_line', cat: 'constructive', name: 'Линия / ребро', dims: { w: 72, d: 5, h: 5 },
      desc: 'Тонкий пространственный отрезок-ребро для каркасного и линейного моделирования.',
      formula: 'Отрезок AB длиной L', stats: 'Вершин: 2 конца (призматический отрезок)',
      examples: 'Линии связи, вспомогательные рёбра, пространственные каркасы и растяжки.',
      icon: svgThumb('<line x1="7" y1="31" x2="33" y2="9" stroke-width="2.2"/><circle cx="7" cy="31" r="2.8" fill="currentColor"/><circle cx="33" cy="9" r="2.8" fill="currentColor"/>')
    }
  ];

  const SHAPE_MAP = {};
  SHAPE_CATALOG.forEach(s => { SHAPE_MAP[s.id] = s; });

  // ==========================================================================
  // 2. MATHEMATICAL 3D MESH GENERATORS (ALL 48 SHAPES, 100% WATERTIGHT SOLIDS)
  // ==========================================================================

  // 2D ear-clipping triangulator for arbitrary simple CCW polygons (convex & concave)
  function earClip2D(pts) {
    const n = pts.length;
    if (n < 3) return [];
    if (n === 3) return [[0, 1, 2]];
    // Ensure CCW winding
    let area = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const idx = [];
    for (let i = 0; i < n; i++) idx.push(area >= 0 ? i : n - 1 - i);

    function cross2(a, b, c) {
      return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    }
    function ptInTri(p, a, b, c) {
      const c1 = cross2(a, b, p), c2 = cross2(b, c, p), c3 = cross2(c, a, p);
      return c1 >= -1e-6 && c2 >= -1e-6 && c3 >= -1e-6;
    }

    const tris = [];
    let guard = n * n + 10;
    while (idx.length > 3 && guard-- > 0) {
      let clipped = false;
      const m = idx.length;
      for (let i = 0; i < m; i++) {
        const i0 = idx[(i - 1 + m) % m], i1 = idx[i], i2 = idx[(i + 1) % m];
        const a = pts[i0], b = pts[i1], c = pts[i2];
        if (cross2(a, b, c) <= 1e-6) continue;
        let hasInside = false;
        for (let j = 0; j < m; j++) {
          const ij = idx[j];
          if (ij === i0 || ij === i1 || ij === i2) continue;
          if (ptInTri(pts[ij], a, b, c)) { hasInside = true; break; }
        }
        if (!hasInside) {
          tris.push([i0, i1, i2]);
          idx.splice(i, 1);
          clipped = true;
          break;
        }
      }
      if (!clipped) break;
    }
    if (idx.length === 3) tris.push([idx[0], idx[1], idx[2]]);
    return tris;
  }

  function makeBoxRaw(x0, y0, z0, x1, y1, z1, col) {
    const vertices = [
      [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
      [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]
    ];
    const faces = [
      { idx: [0, 3, 2, 1], color: col },
      { idx: [4, 5, 6, 7], color: col },
      { idx: [0, 1, 5, 4], color: col },
      { idx: [2, 3, 7, 6], color: col },
      { idx: [1, 2, 6, 5], color: col },
      { idx: [3, 0, 4, 7], color: col }
    ];
    return { vertices, faces };
  }

  function extrude2D(pts, z0, z1, col) {
    // Ensure CCW
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const p = area >= 0 ? pts : pts.slice().reverse();
    const n = p.length;
    const vertices = [];
    for (let i = 0; i < n; i++) vertices.push([p[i][0], p[i][1], z0]);
    for (let i = 0; i < n; i++) vertices.push([p[i][0], p[i][1], z1]);

    const faces = [];
    const tris = earClip2D(p);
    // Bottom cap (outward -Z => reverse winding)
    for (const t of tris) faces.push({ idx: [t[0], t[2], t[1]], color: col });
    // Top cap (outward +Z)
    for (const t of tris) faces.push({ idx: [n + t[0], n + t[1], n + t[2]], color: col });
    // Side walls (outward)
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      faces.push({ idx: [i, next, n + next, n + i], color: col });
    }
    return { vertices, faces };
  }

  function extrudeRing2D(outerPts, innerPts, z0, z1, col) {
    // Both outerPts and innerPts CCW of same length n
    const n = outerPts.length;
    const vertices = [];
    // 0..n-1 outer bottom, n..2n-1 outer top, 2n..3n-1 inner bottom, 3n..4n-1 inner top
    for (let i = 0; i < n; i++) vertices.push([outerPts[i][0], outerPts[i][1], z0]);
    for (let i = 0; i < n; i++) vertices.push([outerPts[i][0], outerPts[i][1], z1]);
    for (let i = 0; i < n; i++) vertices.push([innerPts[i][0], innerPts[i][1], z0]);
    for (let i = 0; i < n; i++) vertices.push([innerPts[i][0], innerPts[i][1], z1]);

    const faces = [];
    for (let i = 0; i < n; i++) {
      const nx = (i + 1) % n;
      // Outer wall
      faces.push({ idx: [i, nx, n + nx, n + i], color: col });
      // Inner wall (inward normal)
      faces.push({ idx: [2 * n + nx, 2 * n + i, 3 * n + i, 3 * n + nx], color: col });
      // Top ring
      faces.push({ idx: [n + i, n + nx, 3 * n + nx, 3 * n + i], color: col });
      // Bottom ring
      faces.push({ idx: [nx, i, 2 * n + i, 2 * n + nx], color: col });
    }
    return { vertices, faces };
  }

  function mergeRawMeshes(list) {
    const vertices = [];
    const faces = [];
    for (const m of list) {
      if (!m || !m.vertices) continue;
      const off = vertices.length;
      for (const v of m.vertices) vertices.push([v[0], v[1], v[2]]);
      for (const f of m.faces) {
        faces.push({ idx: f.idx.map(i => i + off), color: f.color });
      }
    }
    return { vertices, faces };
  }

  function regularPoly2D(n, rx, ry, startAngle) {
    const pts = [];
    const a0 = startAngle || 0;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * Math.PI * 2;
      pts.push([Math.cos(a) * rx, Math.sin(a) * ry]);
    }
    return pts;
  }

  function makeFrustumRaw(sides, rxBot, ryBot, rxTop, ryTop, z0, z1, col, startAng) {
    const bot = regularPoly2D(sides, rxBot, ryBot, startAng);
    const top = regularPoly2D(sides, rxTop, ryTop, startAng);
    const vertices = [];
    for (let i = 0; i < sides; i++) vertices.push([bot[i][0], bot[i][1], z0]);
    for (let i = 0; i < sides; i++) vertices.push([top[i][0], top[i][1], z1]);

    const faces = [];
    // Bottom cap
    const botIdx = [];
    for (let i = sides - 1; i >= 0; i--) botIdx.push(i);
    faces.push({ idx: botIdx, color: col });
    // Top cap
    if (rxTop > 0.01 && ryTop > 0.01) {
      const topIdx = [];
      for (let i = 0; i < sides; i++) topIdx.push(sides + i);
      faces.push({ idx: topIdx, color: col });
      for (let i = 0; i < sides; i++) {
        const nx = (i + 1) % sides;
        faces.push({ idx: [i, nx, sides + nx, sides + i], color: col });
      }
    } else {
      const apexIdx = vertices.length;
      vertices.push([0, 0, z1]);
      for (let i = 0; i < sides; i++) {
        const nx = (i + 1) % sides;
        faces.push({ idx: [i, nx, apexIdx], color: col });
      }
    }
    return { vertices, faces };
  }

  function makeSphereRaw(rx, ry, rz, zCenter, stacks, slices, col) {
    const vertices = [];
    const faces = [];
    vertices.push([0, 0, zCenter - rz]); // south pole 0
    for (let st = 1; st < stacks; st++) {
      const phi = -Math.PI / 2 + (st / stacks) * Math.PI;
      const cp = Math.cos(phi), sp = Math.sin(phi);
      for (let sl = 0; sl < slices; sl++) {
        const th = (sl / slices) * Math.PI * 2;
        vertices.push([cp * Math.cos(th) * rx, cp * Math.sin(th) * ry, zCenter + sp * rz]);
      }
    }
    const northIdx = vertices.length;
    vertices.push([0, 0, zCenter + rz]);

    for (let sl = 0; sl < slices; sl++) {
      const nx = (sl + 1) % slices;
      faces.push({ idx: [0, 1 + nx, 1 + sl], color: col });
    }
    for (let st = 0; st < stacks - 2; st++) {
      const r0 = 1 + st * slices;
      const r1 = 1 + (st + 1) * slices;
      for (let sl = 0; sl < slices; sl++) {
        const nx = (sl + 1) % slices;
        faces.push({ idx: [r0 + sl, r0 + nx, r1 + nx, r1 + sl], color: col });
      }
    }
    const lastRow = 1 + (stacks - 2) * slices;
    for (let sl = 0; sl < slices; sl++) {
      const nx = (sl + 1) % slices;
      faces.push({ idx: [lastRow + sl, lastRow + nx, northIdx], color: col });
    }
    return { vertices, faces };
  }

  function makeHemisphereRaw(rx, ry, rz, stacks, slices, col) {
    const vertices = [];
    const faces = [];
    // Bottom center 0
    vertices.push([0, 0, 0]);
    for (let st = 0; st < stacks; st++) {
      const phi = (st / stacks) * (Math.PI / 2);
      const cp = Math.cos(phi), sp = Math.sin(phi);
      for (let sl = 0; sl < slices; sl++) {
        const th = (sl / slices) * Math.PI * 2;
        vertices.push([cp * Math.cos(th) * rx, cp * Math.sin(th) * ry, sp * rz]);
      }
    }
    const northIdx = vertices.length;
    vertices.push([0, 0, rz]);

    // Flat bottom disk
    for (let sl = 0; sl < slices; sl++) {
      const nx = (sl + 1) % slices;
      faces.push({ idx: [0, 1 + nx, 1 + sl], color: col });
    }
    // Dome rings
    for (let st = 0; st < stacks - 1; st++) {
      const r0 = 1 + st * slices;
      const r1 = 1 + (st + 1) * slices;
      for (let sl = 0; sl < slices; sl++) {
        const nx = (sl + 1) % slices;
        faces.push({ idx: [r0 + sl, r0 + nx, r1 + nx, r1 + sl], color: col });
      }
    }
    const topRow = 1 + (stacks - 1) * slices;
    for (let sl = 0; sl < slices; sl++) {
      const nx = (sl + 1) % slices;
      faces.push({ idx: [topRow + sl, topRow + nx, northIdx], color: col });
    }
    return { vertices, faces };
  }

  function makeTorusRaw(majorR, minorR, segMajor, segMinor, zCenter, col) {
    const vertices = [];
    const faces = [];
    for (let i = 0; i < segMajor; i++) {
      const u = (i / segMajor) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      for (let j = 0; j < segMinor; j++) {
        const v = (j / segMinor) * Math.PI * 2;
        const r = majorR + minorR * Math.cos(v);
        vertices.push([r * cu, r * su, zCenter + minorR * Math.sin(v)]);
      }
    }
    for (let i = 0; i < segMajor; i++) {
      const ni = (i + 1) % segMajor;
      for (let j = 0; j < segMinor; j++) {
        const nj = (j + 1) % segMinor;
        const a = i * segMinor + j;
        const b = ni * segMinor + j;
        const c = ni * segMinor + nj;
        const d = i * segMinor + nj;
        faces.push({ idx: [a, b, c, d], color: col });
      }
    }
    return { vertices, faces };
  }

  function makeOctahedronRaw(rx, ry, rz, zCenter, col) {
    const vertices = [
      [0, 0, zCenter + rz],
      [rx, 0, zCenter],
      [0, ry, zCenter],
      [-rx, 0, zCenter],
      [0, -ry, zCenter],
      [0, 0, zCenter - rz]
    ];
    const faces = [
      { idx: [0, 1, 2], color: col },
      { idx: [0, 2, 3], color: col },
      { idx: [0, 3, 4], color: col },
      { idx: [0, 4, 1], color: col },
      { idx: [5, 2, 1], color: col },
      { idx: [5, 3, 2], color: col },
      { idx: [5, 4, 3], color: col },
      { idx: [5, 1, 4], color: col }
    ];
    return { vertices, faces };
  }

  function makeIcosahedronRaw(rx, ry, rz, zCenter, col) {
    const t = (1 + Math.sqrt(5)) / 2;
    const rawV = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ];
    const norm = Math.sqrt(1 + t * t);
    const vertices = rawV.map(v => [(v[0] / norm) * rx, (v[1] / norm) * ry, zCenter + (v[2] / norm) * rz]);
    const idxFaces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];
    // Ensure outward winding by checking dot(normal, centroid) > 0
    const faces = idxFaces.map(f => {
      const a = rawV[f[0]], b = rawV[f[1]], c = rawV[f[2]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const cx = a[0] + b[0] + c[0], cy = a[1] + b[1] + c[1], cz = a[2] + b[2] + c[2];
      const ok = nx * cx + ny * cy + nz * cz > 0;
      return { idx: ok ? f : [f[0], f[2], f[1]], color: col };
    });
    return { vertices, faces };
  }

  function makeDodecahedronRaw(rx, ry, rz, zCenter, col) {
    // Dual of icosahedron: 20 vertices = normalized centroids of icosahedron's 20 faces;
    // 12 pentagonal faces = around each of the 12 icosahedron vertices!
    const ico = makeIcosahedronRaw(1, 1, 1, 0, col);
    const rawVerts = ico.faces.map(f => {
      const a = ico.vertices[f.idx[0]], b = ico.vertices[f.idx[1]], c = ico.vertices[f.idx[2]];
      const mx = a[0] + b[0] + c[0], my = a[1] + b[1] + c[1], mz = a[2] + b[2] + c[2];
      const l = Math.hypot(mx, my, mz) || 1;
      return [mx / l, my / l, mz / l];
    });
    const vertices = rawVerts.map(v => [v[0] * rx, v[1] * ry, zCenter + v[2] * rz]);
    const faces = [];
    for (let vi = 0; vi < ico.vertices.length; vi++) {
      const axis = ico.vertices[vi]; // outward normal of this pentagonal face
      const adj = [];
      ico.faces.forEach((f, fi) => {
        if (f.idx.includes(vi)) adj.push(fi);
      });
      // Build local tangent basis around axis to sort the 5 dual vertices CCW
      const ref = Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      const tx = axis[1] * ref[2] - axis[2] * ref[1];
      const ty = axis[2] * ref[0] - axis[0] * ref[2];
      const tz = axis[0] * ref[1] - axis[1] * ref[0];
      const tl = Math.hypot(tx, ty, tz) || 1;
      const u = [tx / tl, ty / tl, tz / tl];
      const w = [
        axis[1] * u[2] - axis[2] * u[1],
        axis[2] * u[0] - axis[0] * u[2],
        axis[0] * u[1] - axis[1] * u[0]
      ];
      adj.sort((ia, ib) => {
        const pa = rawVerts[ia], pb = rawVerts[ib];
        const angA = Math.atan2(pa[0] * w[0] + pa[1] * w[1] + pa[2] * w[2], pa[0] * u[0] + pa[1] * u[1] + pa[2] * u[2]);
        const angB = Math.atan2(pb[0] * w[0] + pb[1] * w[1] + pb[2] * w[2], pb[0] * u[0] + pb[1] * u[1] + pb[2] * u[2]);
        return angA - angB;
      });
      // Verify outward orientation
      const a = rawVerts[adj[0]], b = rawVerts[adj[1]], c = rawVerts[adj[2]];
      const nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
      const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      const nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (nx * axis[0] + ny * axis[1] + nz * axis[2] < 0) adj.reverse();
      faces.push({ idx: adj, color: col });
    }
    return { vertices, faces };
  }

  function makeCutSphereRaw(rx, ry, rz, zCenter, col) {
    // 3/4 sphere (cutaway octant x>0, y<0, z>zCenter) using clean solid CSG or direct mesh
    const sph = makeSphereRaw(rx, ry, rz, zCenter, 8, 14, col);
    const cutBox = makeBoxRaw(0, -ry * 1.3, zCenter, rx * 1.3, 0, zCenter + rz * 1.3, col);
    if (window.GrafikaCSG) {
      return window.GrafikaCSG.booleanOp(sph, cutBox, 'subtract', col);
    }
    return sph;
  }

  function makeCubeHoleRaw(sx, sy, sz, innerRatio, col) {
    const n = 16;
    const outer = [];
    const inner = [];
    const rIn = Math.min(sx, sy) * 0.5 * Math.max(0.18, Math.min(0.82, innerRatio || 0.48));
    // Project rays onto square perimeter so outer and inner rings share 1:1 vertex count n!
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = Math.abs(ca) > 1e-6 ? (sx * 0.5) / Math.abs(ca) : 1e9;
      const ty = Math.abs(sa) > 1e-6 ? (sy * 0.5) / Math.abs(sa) : 1e9;
      const t = Math.min(tx, ty);
      outer.push([ca * t, sa * t]);
      inner.push([ca * rIn, sa * rIn]);
    }
    return extrudeRing2D(outer, inner, 0, sz, col);
  }

  function makeArchRaw(sx, sy, sz, col) {
    // Build 2D arch profile in XZ plane then map to 3D extruded along Y (-sy/2..+sy/2)
    const hw = sx / 2;
    const rIn = hw * 0.54;
    const springZ = Math.max(sz * 0.35, sz - hw * 0.9);
    const archPtsXZ = [];
    // Outer contour clockwise-to-CCW in XZ:
    archPtsXZ.push([-hw, 0]);
    archPtsXZ.push([-rIn, 0]);
    // Inner semicircular arch from left (-rIn) over top to right (+rIn)
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const a = Math.PI - (i / segs) * Math.PI;
      archPtsXZ.push([Math.cos(a) * rIn, springZ + Math.sin(a) * rIn]);
    }
    archPtsXZ.push([rIn, 0]);
    archPtsXZ.push([hw, 0]);
    archPtsXZ.push([hw, sz]);
    archPtsXZ.push([-hw, sz]);

    // Extrude in XY then swap Y/Z so extrusion depth runs along Y
    const rawXY = extrude2D(archPtsXZ, -sy / 2, sy / 2, col);
    const vertices = rawXY.vertices.map(v => [v[0], v[2], v[1]]);
    // Swapping Y and Z flips handedness -> reverse face winding to restore outward normals!
    const faces = rawXY.faces.map(f => ({ idx: f.idx.slice().reverse(), color: f.color }));
    return { vertices, faces };
  }

  function rotateRawVertices(raw, rxDeg, ryDeg, rzDeg, pivotZ) {
    if (!rxDeg && !ryDeg && !rzDeg) return raw;
    const rx = (rxDeg || 0) * Math.PI / 180;
    const ry = (ryDeg || 0) * Math.PI / 180;
    const rz = (rzDeg || 0) * Math.PI / 180;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);

    const vertices = raw.vertices.map(v => {
      let x = v[0], y = v[1], z = v[2] - pivotZ;
      // Rotate X
      let y1 = y * cx - z * sx;
      let z1 = y * sx + z * cx;
      y = y1; z = z1;
      // Rotate Y
      let x2 = x * cy + z * sy;
      let z2 = -x * sy + z * cy;
      x = x2; z = z2;
      // Rotate Z
      let x3 = x * cz - y * sz;
      let y3 = x * sz + y * cz;
      return [x3, y3, z + pivotZ];
    });
    return { vertices, faces: raw.faces };
  }

  function translateRawVertices(raw, dx, dy, dz) {
    const vertices = raw.vertices.map(v => [v[0] + dx, v[1] + dy, v[2] + dz]);
    return { vertices, faces: raw.faces };
  }

  function buildItemRawMesh(item) {
    const col = item.color || '#D6BFA8';
    const sx = ((item.w || 40) / 40) * U;
    const sy = ((item.d || 40) / 40) * U;
    const sz = ((item.h || 40) / 40) * U;
    const innerRatio = Math.max(0.18, Math.min(0.84, item.innerRatio || 0.55));
    const sides = Math.max(3, Math.min(16, Math.round(item.sides || 6)));

    // Baked CSG solid
    if (item.type === 'csg' && item.csgRaw && item.csgRaw.vertices && item.csgRaw.faces) {
      const cloned = {
        vertices: item.csgRaw.vertices.map(v => [v[0], v[1], v[2]]),
        faces: item.csgRaw.faces.map(f => ({ idx: f.idx.slice(), color: col }))
      };
      const rot = rotateRawVertices(cloned, item.rx || 0, item.ry || 0, item.rz || 0, item.csgPivotZ || 0);
      return translateRawVertices(rot, (item.gx || 0) * U, (item.gy || 0) * U, (item.gz || 0) * U);
    }

    let raw;
    switch (item.type) {
      // --- BASIC SOLIDS ---
      case 'cube':
      case 'block':
      case 'thin_plate':
        raw = makeBoxRaw(-sx / 2, -sy / 2, 0, sx / 2, sy / 2, sz, col);
        break;
      case 'sphere':
        raw = makeSphereRaw(sx / 2, sy / 2, sz / 2, sz / 2, 8, 14, col);
        break;
      case 'hemisphere':
        raw = makeHemisphereRaw(sx / 2, sy / 2, sz, 6, 14, col);
        break;
      case 'cylinder':
        raw = makeFrustumRaw(18, sx / 2, sy / 2, sx / 2, sy / 2, 0, sz, col, 0);
        break;
      case 'half_cylinder': {
        const pts = [];
        const segs = 12;
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI;
          pts.push([Math.cos(a) * (sx / 2), Math.sin(a) * sy - sy / 2]);
        }
        raw = extrude2D(pts, 0, sz, col);
        break;
      }
      case 'cone':
        raw = makeFrustumRaw(18, sx / 2, sy / 2, 0, 0, 0, sz, col, 0);
        break;
      case 'frustum_cone':
        raw = makeFrustumRaw(18, sx / 2, sy / 2, sx * 0.27, sy * 0.27, 0, sz, col, 0);
        break;
      case 'prism':
        raw = makeFrustumRaw(sides, sx / 2, sy / 2, sx / 2, sy / 2, 0, sz, col, Math.PI / sides);
        break;
      case 'tri_prism':
        raw = makeFrustumRaw(3, sx / 2, sy / 2, sx / 2, sy / 2, 0, sz, col, Math.PI / 2);
        break;
      case 'pyramid':
        raw = makeFrustumRaw(4, sx * 0.68, sy * 0.68, 0, 0, 0, sz, col, Math.PI / 4);
        break;
      case 'frustum_pyramid':
        raw = makeFrustumRaw(4, sx * 0.68, sy * 0.68, sx * 0.34, sy * 0.34, 0, sz, col, Math.PI / 4);
        break;
      case 'tetrahedron':
        raw = makeFrustumRaw(3, sx * 0.56, sy * 0.56, 0, 0, 0, sz, col, Math.PI / 2);
        break;
      case 'octahedron':
        raw = makeOctahedronRaw(sx / 2, sy / 2, sz / 2, sz / 2, col);
        break;
      case 'dodecahedron':
        raw = makeDodecahedronRaw(sx / 2, sy / 2, sz / 2, sz / 2, col);
        break;
      case 'icosahedron':
        raw = makeIcosahedronRaw(sx / 2, sy / 2, sz / 2, sz / 2, col);
        break;

      // --- POLYGONS & FLAT 3D ELEMENTS ---
      case 'poly_triangle':
        raw = extrude2D(regularPoly2D(3, sx / 2, sy / 2, Math.PI / 2), 0, sz, col);
        break;
      case 'poly_square':
      case 'poly_rect':
        raw = makeBoxRaw(-sx / 2, -sy / 2, 0, sx / 2, sy / 2, sz, col);
        break;
      case 'poly_rhombus':
        raw = extrude2D([[0, -sy / 2], [sx / 2, 0], [0, sy / 2], [-sx / 2, 0]], 0, sz, col);
        break;
      case 'poly_trapezoid':
        raw = extrude2D([[-sx / 2, -sy / 2], [sx / 2, -sy / 2], [sx * 0.28, sy / 2], [-sx * 0.28, sy / 2]], 0, sz, col);
        break;
      case 'poly_pentagon':
        raw = extrude2D(regularPoly2D(5, sx / 2, sy / 2, Math.PI / 2), 0, sz, col);
        break;
      case 'poly_hexagon':
        raw = extrude2D(regularPoly2D(6, sx / 2, sy / 2, 0), 0, sz, col);
        break;
      case 'poly_octagon':
        raw = extrude2D(regularPoly2D(8, sx / 2, sy / 2, Math.PI / 8), 0, sz, col);
        break;
      case 'poly_circle':
        raw = extrude2D(regularPoly2D(20, sx / 2, sx / 2, 0), 0, sz, col);
        break;
      case 'poly_ellipse':
        raw = extrude2D(regularPoly2D(22, sx / 2, sy / 2, 0), 0, sz, col);
        break;
      case 'poly_star': {
        const pts = [];
        const nPts = Math.max(4, Math.min(12, sides));
        for (let i = 0; i < nPts * 2; i++) {
          const a = Math.PI / 2 + (i / (nPts * 2)) * Math.PI * 2;
          const rMul = (i % 2 === 0) ? 0.5 : 0.22;
          pts.push([Math.cos(a) * sx * rMul, Math.sin(a) * sy * rMul]);
        }
        raw = extrude2D(pts, 0, sz, col);
        break;
      }
      case 'poly_custom':
        raw = extrude2D(regularPoly2D(sides, sx / 2, sy / 2, Math.PI / 2), 0, sz, col);
        break;

      // --- COMPLEX ELEMENTS ---
      case 'torus': {
        const majorR = Math.min(sx, sy) * 0.36;
        const minorR = Math.max(2.5, Math.min(sz * 0.48, majorR * Math.max(0.22, Math.min(0.6, innerRatio))));
        raw = makeTorusRaw(majorR, minorR, 18, 10, minorR, col);
        break;
      }
      case 'hollow_cylinder':
      case 'ring':
      case 'cyl_hole': {
        const outer = regularPoly2D(18, sx / 2, sy / 2, 0);
        const inner = regularPoly2D(18, (sx / 2) * innerRatio, (sy / 2) * innerRatio, 0);
        raw = extrudeRing2D(outer, inner, 0, sz, col);
        break;
      }
      case 'pipe': {
        // Horizontal hollow pipe along X
        const outer = regularPoly2D(16, sy / 2, sz / 2, 0);
        const inner = regularPoly2D(16, (sy / 2) * innerRatio, (sz / 2) * innerRatio, 0);
        const vertical = extrudeRing2D(outer, inner, -sx / 2, sx / 2, col);
        // Rotate 90° around Y so Z-axis aligns with X-axis, then lift by sz/2
        const rotated = rotateRawVertices(vertical, 0, 90, 0, 0);
        raw = translateRawVertices(rotated, 0, 0, sz / 2);
        break;
      }
      case 'hollow_cube': {
        const hw = sx / 2, hd = sy / 2;
        const iw = hw * innerRatio, id = hd * innerRatio;
        const outer = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
        const inner = [[-iw, -id], [iw, -id], [iw, id], [-iw, id]];
        raw = extrudeRing2D(outer, inner, 0, sz, col);
        break;
      }
      case 'arch':
        raw = makeArchRaw(sx, sy, sz, col);
        break;
      case 'cut_sphere':
        raw = makeCutSphereRaw(sx / 2, sy / 2, sz / 2, sz / 2, col);
        break;
      case 'cube_hole':
        raw = makeCubeHoleRaw(sx, sy, sz, innerRatio, col);
        break;
      case 'chamfer_box': {
        const hw = sx / 2, hd = sy / 2;
        const ch = Math.min(hw, hd) * 0.32;
        const pts = [
          [-hw + ch, -hd], [hw - ch, -hd],
          [hw, -hd + ch], [hw, hd - ch],
          [hw - ch, hd], [-hw + ch, hd],
          [-hw, hd - ch], [-hw, -hd + ch]
        ];
        raw = extrude2D(pts, 0, sz, col);
        break;
      }
      case 'slotted_block': {
        const hw = sx / 2, hd = sy / 2;
        const slotW = sx * 0.22;
        const slotH = sz * 0.52;
        // Build U-profile in XZ and extrude along Y
        const prof = [
          [-hw, 0], [hw, 0], [hw, sz], [slotW, sz],
          [slotW, sz - slotH], [-slotW, sz - slotH],
          [-slotW, sz], [-hw, sz]
        ];
        const rawXY = extrude2D(prof, -hd, hd, col);
        raw = {
          vertices: rawXY.vertices.map(v => [v[0], v[2], v[1]]),
          faces: rawXY.faces.map(f => ({ idx: f.idx.slice().reverse(), color: f.color }))
        };
        break;
      }
      case 'compound_body': {
        const b1 = makeBoxRaw(-sx / 2, -sy / 2, 0, sx / 2, sy / 2, sz * 0.32, col);
        const b2 = makeFrustumRaw(14, sx * 0.34, sy * 0.34, sx * 0.34, sy * 0.34, sz * 0.32, sz * 0.78, col, 0);
        const b3 = makeFrustumRaw(14, sx * 0.18, sy * 0.18, sx * 0.18, sy * 0.18, sz * 0.78, sz, col, 0);
        raw = mergeRawMeshes([b1, b2, b3]);
        break;
      }

      // --- CONSTRUCTIVE ELEMENTS ---
      case 'rod': {
        const cyl = makeFrustumRaw(12, sy / 2, sz / 2, sy / 2, sz / 2, -sx / 2, sx / 2, col, 0);
        raw = translateRawVertices(rotateRawVertices(cyl, 0, 90, 0, 0), 0, 0, sz / 2);
        break;
      }
      case 'beam': {
        // I-beam profile in YZ extruded along X
        const hd = sy / 2, flT = sz * 0.2, webW = sy * 0.16;
        const prof = [
          [-hd, 0], [hd, 0], [hd, flT], [webW, flT],
          [webW, sz - flT], [hd, sz - flT], [hd, sz], [-hd, sz],
          [-hd, sz - flT], [-webW, sz - flT], [-webW, flT], [-hd, flT]
        ];
        const rawXY = extrude2D(prof, -sx / 2, sx / 2, col);
        // Map (x_2d->y, y_2d->z, z_extr->x)
        raw = {
          vertices: rawXY.vertices.map(v => [v[2], v[0], v[1]]),
          faces: rawXY.faces.map(f => ({ idx: f.idx.slice(), color: f.color }))
        };
        break;
      }
      case 'axis_elem': {
        const rShaft = Math.max(1.8, Math.min(sy, sz) * 0.28);
        const shaft = makeFrustumRaw(10, rShaft, rShaft, rShaft, rShaft, -sx / 2, sx * 0.34, col, 0);
        const head = makeFrustumRaw(12, rShaft * 2.5, rShaft * 2.5, 0, 0, sx * 0.34, sx / 2, col, 0);
        const combined = mergeRawMeshes([shaft, head]);
        raw = translateRawVertices(rotateRawVertices(combined, 0, 90, 0, 0), 0, 0, rShaft * 2.5);
        break;
      }
      case 'grid_elem': {
        const bars = [];
        const bw = Math.max(1.8, Math.min(sx, sy) * 0.055);
        const cnt = 4;
        for (let i = 0; i < cnt; i++) {
          const t = -0.5 + i / (cnt - 1);
          bars.push(makeBoxRaw(-sx / 2, t * sy - bw / 2, 0, sx / 2, t * sy + bw / 2, sz, col));
          bars.push(makeBoxRaw(t * sx - bw / 2, -sy / 2, 0, t * sx + bw / 2, sy / 2, sz, col));
        }
        raw = mergeRawMeshes(bars);
        break;
      }
      case 'guide_rail': {
        const hd = sy / 2;
        const prof = [[-hd, 0], [hd, 0], [hd * 0.62, sz], [-hd * 0.62, sz]];
        const rawXY = extrude2D(prof, -sx / 2, sx / 2, col);
        raw = {
          vertices: rawXY.vertices.map(v => [v[2], v[0], v[1]]),
          faces: rawXY.faces.map(f => ({ idx: f.idx.slice(), color: f.color }))
        };
        break;
      }
      case 'vertex_point':
        raw = makeOctahedronRaw(sx / 2, sy / 2, sz / 2, sz / 2, col);
        break;
      case 'edge_line': {
        const rLine = Math.max(1.4, Math.min(sy, sz) * 0.36);
        const bar = makeBoxRaw(-sx / 2, -rLine, 0, sx / 2, rLine, rLine * 2, col);
        raw = bar;
        break;
      }
      default:
        raw = makeBoxRaw(-sx / 2, -sy / 2, 0, sx / 2, sy / 2, sz, col);
    }

    const rotated = rotateRawVertices(raw, item.rx || 0, item.ry || 0, item.rz || 0, sz / 2);
    return translateRawVertices(rotated, (item.gx || 0) * U, (item.gy || 0) * U, (item.gz || 0) * U);
  }

  function compileBuilderItem(item, isSelected) {
    const raw = buildItemRawMesh(item);
    const compiled = window.GrafikaModels.compileMesh(raw);
    const customCol = item.color || DEFAULT_COLOR;
    const mat = item.material || 'matte';
    const faceCols = item.faceColors || {};
    compiled.faces.forEach((f, fi) => {
      f.customColor = faceCols[fi] || customCol;
      f.material = mat;
      f.isSelected = !!isSelected;
      f.itemId = item.id;
      f.localFaceIdx = fi;
    });
    compiled.meta = { id: item.id, type: item.type, isSelected: !!isSelected };
    return compiled;
  }

  // ==========================================================================
  // 3. READY-TO-DISSECT COMPLEX 3D MODELS (5 ASSEMBLIES)
  // ==========================================================================
  const PRESET_MODELS = {
    arch: {
      title: 'Инженерная арка с колоннами',
      items: [
        { id: 101, type: 'cube', name: 'Опора левая', gx: -1.5, gy: 0, gz: 0, w: 40, d: 40, h: 40, color: '#94A3B8', material: 'ceramic' },
        { id: 102, type: 'cube', name: 'Опора правая', gx: 1.5, gy: 0, gz: 0, w: 40, d: 40, h: 40, color: '#94A3B8', material: 'ceramic' },
        { id: 103, type: 'cylinder', name: 'Колонна левая', gx: -1.5, gy: 0, gz: 1, w: 34, d: 34, h: 52, color: '#D6BFA8', material: 'matte' },
        { id: 104, type: 'cylinder', name: 'Колонна правая', gx: 1.5, gy: 0, gz: 1, w: 34, d: 34, h: 52, color: '#D6BFA8', material: 'matte' },
        { id: 105, type: 'arch', name: 'Арочный свод', gx: 0, gy: 0, gz: 2.3, w: 148, d: 36, h: 46, color: '#6366F1', material: 'plastic' }
      ]
    },
    tower: {
      title: 'Машиностроительный узел',
      items: [
        { id: 201, type: 'chamfer_box', name: 'Опорная плита', gx: 0, gy: 0, gz: 0, w: 96, d: 96, h: 20, color: '#475569', material: 'metal' },
        { id: 202, type: 'hollow_cylinder', name: 'Корпус втулки', gx: 0, gy: 0, gz: 0.5, w: 56, d: 56, h: 56, innerRatio: 0.55, color: '#0EA5E9', material: 'metal' },
        { id: 203, type: 'ring', name: 'Упорное кольцо', gx: 0, gy: 0, gz: 1.9, w: 68, d: 68, h: 10, innerRatio: 0.52, color: '#F59E0B', material: 'metal' },
        { id: 204, type: 'frustum_cone', name: 'Конический патрубок', gx: 0, gy: 0, gz: 2.15, w: 44, d: 44, h: 32, color: '#94A3B8', material: 'metal' },
        { id: 205, type: 'torus', name: 'Уплотнительный тор', gx: 0, gy: 0, gz: 2.95, w: 34, d: 34, h: 12, innerRatio: 0.35, color: '#EF4444', material: 'plastic' }
      ]
    },
    stepped: {
      title: 'Ступенчатая база ГОСТ',
      items: [
        { id: 301, type: 'thin_plate', name: 'Базовая плита', gx: 0, gy: 0, gz: 0, w: 112, d: 84, h: 12, color: '#94A3B8', material: 'metal' },
        { id: 302, type: 'slotted_block', name: 'Блок с пазом', gx: -0.6, gy: 0, gz: 0.3, w: 56, d: 46, h: 42, color: '#D6BFA8', material: 'matte' },
        { id: 303, type: 'cube_hole', name: 'Кондуктор с отверстием', gx: 0.85, gy: 0, gz: 0.3, w: 46, d: 46, h: 42, innerRatio: 0.48, color: '#10B981', material: 'plastic' },
        { id: 304, type: 'tri_prism', name: 'Ребро жёсткости', gx: 0.1, gy: -0.7, gz: 0.3, w: 30, d: 24, h: 36, color: '#F59E0B', material: 'matte' }
      ]
    },
    flange_valve: {
      title: 'Фланцевый патрубок с трубой',
      items: [
        { id: 401, type: 'poly_octagon', name: 'Восьмигранный фланец', gx: 0, gy: 0, gz: 0, w: 84, d: 84, h: 12, color: '#475569', material: 'metal' },
        { id: 402, type: 'cyl_hole', name: 'Вертикальная стойка', gx: 0, gy: 0, gz: 0.3, w: 46, d: 46, h: 52, innerRatio: 0.48, color: '#0EA5E9', material: 'metal' },
        { id: 403, type: 'pipe', name: 'Боковая труба', gx: 0.9, gy: 0, gz: 0.75, w: 72, d: 26, h: 26, innerRatio: 0.65, color: '#6366F1', material: 'metal' },
        { id: 404, type: 'hemisphere', name: 'Верхний колпак', gx: 0, gy: 0, gz: 1.6, w: 46, d: 46, h: 24, color: '#EC4899', material: 'plastic' }
      ]
    },
    bridge_truss: {
      title: 'Пространственная опора с балкой',
      items: [
        { id: 501, type: 'grid_elem', name: 'Опорная решётка', gx: 0, gy: 0, gz: 0, w: 120, d: 72, h: 6, color: '#475569', material: 'metal' },
        { id: 502, type: 'frustum_pyramid', name: 'Фундамент левый', gx: -1.3, gy: 0, gz: 0.15, w: 40, d: 40, h: 36, color: '#94A3B8', material: 'ceramic' },
        { id: 503, type: 'frustum_pyramid', name: 'Фундамент правый', gx: 1.3, gy: 0, gz: 0.15, w: 40, d: 40, h: 36, color: '#94A3B8', material: 'ceramic' },
        { id: 504, type: 'beam', name: 'Несущая балка-двутавр', gx: 0, gy: 0, gz: 1.05, w: 128, d: 26, h: 32, color: '#F59E0B', material: 'metal' },
        { id: 505, type: 'guide_rail', name: 'Верхняя направляющая', gx: 0, gy: 0, gz: 1.85, w: 96, d: 22, h: 14, color: '#10B981', material: 'metal' }
      ]
    }
  };

  // ==========================================================================
  // 4. STATE MANAGEMENT & PERSISTENCE
  // ==========================================================================
  const state = {
    items: [],
    selectedIds: [], // supports single & multi-select
    nextId: 1000,
    nextGroupId: 1,
    history: [],
    redoStack: [],
    activeCategory: 'all',
    searchQuery: '',
    inspectedType: 'cube',
    activeColor: '#6366F1',
    activeMaterial: 'matte',
    activeColorCat: 'all',
    facePaintMode: false,
    eyedropperMode: false,
    copiedStyle: null,
    favColors: [],
    yaw: -0.785,
    pitch: 0.55,
    scale: 1.75,
    showGrid: true,
    wireframe: false,
    isDragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    combinedMesh: null,
    initialized: false
  };

  function normalizeItem(raw) {
    const def = SHAPE_MAP[raw.type] || SHAPE_MAP.cube;
    const d = def ? def.dims : { w: 40, d: 40, h: 40 };
    return {
      id: raw.id || (++state.nextId),
      type: raw.type || 'cube',
      name: raw.name || (def ? def.name : 'Элемент'),
      gx: typeof raw.gx === 'number' ? raw.gx : 0,
      gy: typeof raw.gy === 'number' ? raw.gy : 0,
      gz: typeof raw.gz === 'number' ? raw.gz : 0,
      rx: typeof raw.rx === 'number' ? raw.rx : 0,
      ry: typeof raw.ry === 'number' ? raw.ry : 0,
      rz: typeof raw.rz === 'number' ? raw.rz : ((raw.rot || 0) * 90),
      w: typeof raw.w === 'number' ? raw.w : d.w,
      d: typeof raw.d === 'number' ? raw.d : d.d,
      h: typeof raw.h === 'number' ? raw.h : d.h,
      innerRatio: typeof raw.innerRatio === 'number' ? raw.innerRatio : (def && def.defaultInnerRatio ? def.defaultInnerRatio : 0.55),
      sides: typeof raw.sides === 'number' ? raw.sides : (def && def.defaultSides ? def.defaultSides : 6),
      color: raw.color || DEFAULT_COLOR,
      material: raw.material || 'matte',
      faceColors: (raw.faceColors && typeof raw.faceColors === 'object') ? Object.assign({}, raw.faceColors) : {},
      groupId: raw.groupId || null,
      csgRaw: raw.csgRaw || null,
      csgPivotZ: raw.csgPivotZ || 0
    };
  }

  function persistAutoSave() {
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({
        items: state.items,
        nextId: state.nextId,
        nextGroupId: state.nextGroupId,
        updatedAt: Date.now()
      }));
    } catch (e) {}
  }

  function loadAutoSave() {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) {
        state.items = parsed.items.map(normalizeItem);
        state.nextId = Math.max(1000, parsed.nextId || 1000, ...state.items.map(i => i.id + 1));
        state.nextGroupId = Math.max(1, parsed.nextGroupId || 1);
        state.selectedIds = state.items.length ? [state.items[state.items.length - 1].id] : [];
        return true;
      }
    } catch (e) {}
    return false;
  }

  function getSavedConstructions() {
    try {
      const raw = localStorage.getItem(SAVED_LIST_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return [];
  }

  function setSavedConstructions(list) {
    try {
      localStorage.setItem(SAVED_LIST_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function pushHistory() {
    state.history.push(JSON.stringify(state.items));
    if (state.history.length > 40) state.history.shift();
    state.redoStack = [];
  }

  function notifyToast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }

  function getSelectedItems() {
    const set = new Set(state.selectedIds);
    return state.items.filter(it => set.has(it.id));
  }

  function selectById(id, additive) {
    const target = state.items.find(it => it.id === id);
    if (!target) return;
    const idsToToggle = target.groupId
      ? state.items.filter(it => it.groupId === target.groupId).map(it => it.id)
      : [id];

    if (additive) {
      const cur = new Set(state.selectedIds);
      const allSelected = idsToToggle.every(x => cur.has(x));
      if (allSelected) idsToToggle.forEach(x => cur.delete(x));
      else idsToToggle.forEach(x => cur.add(x));
      state.selectedIds = Array.from(cur);
    } else {
      state.selectedIds = idsToToggle;
    }
    state.inspectedType = target.type;
    renderAll();
  }

  // ==========================================================================
  // 5. CORE ACTIONS (ADD, TRANSFORM, DUPLICATE, DELETE, ALIGN, GROUP, CSG)
  // ==========================================================================
  function addShape(type) {
    const def = SHAPE_MAP[type];
    if (!def) return;
    pushHistory();

    let gx = 0, gy = 0, gz = 0;
    const sel = getSelectedItems();
    if (sel.length === 1) {
      gx = sel[0].gx;
      gy = sel[0].gy;
      gz = Math.round((sel[0].gz + (sel[0].h || 40) / 40) * 100) / 100;
    }
    while (state.items.some(it => Math.abs(it.gx - gx) < 0.2 && Math.abs(it.gy - gy) < 0.2 && Math.abs(it.gz - gz) < 0.2)) {
      gz = Math.round((gz + 1) * 100) / 100;
      if (gz > 4.5) {
        gz = 0;
        gx = Math.round(((gx + 1.5 + 3) % 6 - 3) * 100) / 100;
      }
    }

    const sameCount = state.items.filter(i => i.type === type).length + 1;
    const item = normalizeItem({
      id: ++state.nextId,
      type,
      name: `${def.name} #${sameCount}`,
      gx, gy, gz,
      w: def.dims.w, d: def.dims.d, h: def.dims.h,
      innerRatio: def.defaultInnerRatio || 0.55,
      sides: def.defaultSides || 6,
      color: state.activeColor || DEFAULT_COLOR,
      material: state.activeMaterial || 'matte'
    });

    state.items.push(item);
    state.selectedIds = [item.id];
    state.inspectedType = type;
    persistAutoSave();
    renderAll();
    notifyToast(`Добавлено: ${def.name}`);
  }

  function nudgeSelected(axis, delta) {
    const sel = getSelectedItems();
    if (!sel.length) return;
    pushHistory();
    sel.forEach(it => {
      if (axis === 'x') it.gx = Math.round(Math.max(-6, Math.min(6, it.gx + delta)) * 100) / 100;
      if (axis === 'y') it.gy = Math.round(Math.max(-6, Math.min(6, it.gy + delta)) * 100) / 100;
      if (axis === 'z') it.gz = Math.round(Math.max(0, Math.min(8, it.gz + delta)) * 100) / 100;
    });
    persistAutoSave();
    renderAll();
  }

  function rotateSelected(axis, degDelta) {
    const sel = getSelectedItems();
    if (!sel.length) return;
    pushHistory();
    sel.forEach(it => {
      const key = axis === 'x' ? 'rx' : (axis === 'y' ? 'ry' : 'rz');
      it[key] = ((it[key] || 0) + degDelta + 360) % 360;
    });
    persistAutoSave();
    renderAll();
  }

  function duplicateSelected() {
    const sel = getSelectedItems();
    if (!sel.length) return;
    pushHistory();
    const newIds = [];
    const groupMap = {};
    sel.forEach(it => {
      const copy = JSON.parse(JSON.stringify(it));
      copy.id = ++state.nextId;
      copy.name = `${it.name} (копия)`;
      copy.gx = Math.round(Math.min(6, it.gx + 1) * 100) / 100;
      if (it.groupId) {
        if (!groupMap[it.groupId]) groupMap[it.groupId] = 'grp_' + (++state.nextGroupId);
        copy.groupId = groupMap[it.groupId];
      }
      state.items.push(copy);
      newIds.push(copy.id);
    });
    state.selectedIds = newIds;
    persistAutoSave();
    renderAll();
    notifyToast(`Скопировано объектов: ${newIds.length}`);
  }

  function deleteSelected() {
    if (!state.selectedIds.length) return;
    pushHistory();
    const delSet = new Set(state.selectedIds);
    state.items = state.items.filter(it => !delSet.has(it.id));
    state.selectedIds = state.items.length ? [state.items[state.items.length - 1].id] : [];
    persistAutoSave();
    renderAll();
    notifyToast('Выбранные объекты удалены');
  }

  function alignSelected(mode) {
    const sel = getSelectedItems();
    if (!sel.length) return;
    pushHistory();
    if (mode === 'floor') {
      sel.forEach(it => { it.gz = 0; });
    } else if (mode === 'center_xy') {
      const avgX = sel.reduce((s, it) => s + it.gx, 0) / sel.length;
      const avgY = sel.reduce((s, it) => s + it.gy, 0) / sel.length;
      sel.forEach(it => {
        it.gx = Math.round((it.gx - avgX) * 100) / 100;
        it.gy = Math.round((it.gy - avgY) * 100) / 100;
      });
    } else if (mode === 'align_x' && sel.length > 1) {
      const ref = sel[0].gx;
      sel.forEach(it => { it.gx = ref; });
    } else if (mode === 'align_y' && sel.length > 1) {
      const ref = sel[0].gy;
      sel.forEach(it => { it.gy = ref; });
    } else if (mode === 'align_z' && sel.length > 1) {
      const ref = sel[0].gz;
      sel.forEach(it => { it.gz = ref; });
    } else if (mode === 'snap') {
      sel.forEach(it => {
        it.gx = Math.round(it.gx * 2) / 2;
        it.gy = Math.round(it.gy * 2) / 2;
        it.gz = Math.max(0, Math.round(it.gz * 2) / 2);
      });
    }
    persistAutoSave();
    renderAll();
  }

  function groupSelected() {
    const sel = getSelectedItems();
    if (sel.length < 2) {
      notifyToast('Выберите минимум 2 объекта для группировки (Shift+клик или чекбоксы)');
      return;
    }
    pushHistory();
    const gid = 'grp_' + (++state.nextGroupId);
    sel.forEach(it => { it.groupId = gid; });
    persistAutoSave();
    renderAll();
    notifyToast(`Сгруппировано объектов: ${sel.length}`);
  }

  function ungroupSelected() {
    const sel = getSelectedItems();
    const grouped = sel.filter(it => it.groupId);
    if (!grouped.length) {
      notifyToast('Среди выбранных нет сгруппированных объектов');
      return;
    }
    pushHistory();
    grouped.forEach(it => { it.groupId = null; });
    persistAutoSave();
    renderAll();
    notifyToast('Группа разгруппирована');
  }

  function applyBooleanOp(op) {
    const sel = getSelectedItems();
    if (sel.length < 2) {
      notifyToast('Для булевой операции выберите минимум 2 пересекающихся тела');
      return;
    }
    if (!window.GrafikaCSG) {
      notifyToast('Модуль CSG не загружен');
      return;
    }
    // Preserve selection order (first selected = Base A, rest = B)
    const ordered = state.selectedIds.map(id => state.items.find(it => it.id === id)).filter(Boolean);
    if (ordered.length < 2) return;

    const baseItem = ordered[0];
    let accRaw = buildItemRawMesh(baseItem);
    for (let i = 1; i < ordered.length; i++) {
      const otherRaw = buildItemRawMesh(ordered[i]);
      accRaw = window.GrafikaCSG.booleanOp(accRaw, otherRaw, op, baseItem.color);
      if (!accRaw || !accRaw.faces || !accRaw.faces.length) {
        notifyToast('Результат операции пуст (тела не пересекаются или полностью вычтены)');
        return;
      }
    }

    // Center baked CSG mesh around its bounding box center in XY and minZ at 0 so it can be moved/rotated cleanly!
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const v of accRaw.vertices) {
      if (v[0] < minX) minX = v[0]; if (v[0] > maxX) maxX = v[0];
      if (v[1] < minY) minY = v[1]; if (v[1] > maxY) maxY = v[1];
      if (v[2] < minZ) minZ = v[2]; if (v[2] > maxZ) maxZ = v[2];
    }
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = minZ;
    const localVerts = accRaw.vertices.map(v => [
      Math.round((v[0] - cx) * 1000) / 1000,
      Math.round((v[1] - cy) * 1000) / 1000,
      Math.round((v[2] - cz) * 1000) / 1000
    ]);

    const opLabels = { union: 'Объединение', subtract: 'Вычитание', intersect: 'Пересечение' };
    pushHistory();
    const removeSet = new Set(ordered.map(it => it.id));
    state.items = state.items.filter(it => !removeSet.has(it.id));

    const newCsgItem = normalizeItem({
      id: ++state.nextId,
      type: 'csg',
      name: `${opLabels[op]} (${baseItem.name})`,
      gx: Math.round((cx / U) * 100) / 100,
      gy: Math.round((cy / U) * 100) / 100,
      gz: Math.max(0, Math.round((cz / U) * 100) / 100),
      rx: 0, ry: 0, rz: 0,
      w: Math.round(((maxX - minX) / U) * 40),
      d: Math.round(((maxY - minY) / U) * 40),
      h: Math.round(((maxZ - minZ) / U) * 40),
      color: baseItem.color || '#6366F1',
      material: baseItem.material || 'matte',
      csgRaw: { vertices: localVerts, faces: accRaw.faces },
      csgPivotZ: (maxZ - minZ) / 2
    });

    state.items.push(newCsgItem);
    state.selectedIds = [newCsgItem.id];
    persistAutoSave();
    renderAll();
    notifyToast(`Выполнена булева операция: ${opLabels[op]}`);
  }

  function loadPreset(presetKey, notify) {
    const preset = PRESET_MODELS[presetKey] || PRESET_MODELS.arch;
    pushHistory();
    state.items = preset.items.map(raw => {
      const it = normalizeItem(raw);
      it.id = ++state.nextId;
      return it;
    });
    state.selectedIds = state.items.length ? [state.items[state.items.length - 1].id] : [];
    if (state.items.length) state.inspectedType = state.items[state.items.length - 1].type;
    persistAutoSave();
    renderAll();
    if (notify) notifyToast(`Загружена модель: ${preset.title}`);
  }

  function saveConstruction() {
    if (!state.items.length) {
      notifyToast('Сцена пуста — добавьте хотя бы один элемент');
      return;
    }
    const nameInput = document.getElementById('b-save-name-input');
    const saved = getSavedConstructions();
    const customName = nameInput && nameInput.value.trim()
      ? nameInput.value.trim()
      : `Модель #${saved.length + 1} (${state.items.length} эл.)`;
    saved.unshift({
      id: 'sav_' + Date.now(),
      name: customName,
      date: new Date().toLocaleDateString('ru-RU'),
      count: state.items.length,
      items: JSON.parse(JSON.stringify(state.items))
    });
    setSavedConstructions(saved.slice(0, 20));
    if (nameInput) nameInput.value = '';
    persistAutoSave();
    renderSavedList();
    notifyToast(`Модель «${customName}» сохранена`);
  }

  // ==========================================================================
  // 6. UI RENDERERS (LIBRARY, OUTLINER, INSPECTOR, SHAPE INFO, SAVED LIST)
  // ==========================================================================
  function renderLibrary() {
    const tabsEl = document.getElementById('b-cat-tabs');
    const gridEl = document.getElementById('b-shape-grid');
    if (!gridEl) return;

    if (tabsEl && !tabsEl.dataset.bound) {
      tabsEl.innerHTML = CATEGORIES.map(c => {
        const cnt = c.id === 'all' ? SHAPE_CATALOG.length : SHAPE_CATALOG.filter(s => s.cat === c.id).length;
        return `<button type="button" class="b-cat-tab ${c.id === state.activeCategory ? 'active' : ''}" data-cat="${c.id}">${c.label} <span>${cnt}</span></button>`;
      }).join('');
      tabsEl.querySelectorAll('.b-cat-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          state.activeCategory = btn.dataset.cat;
          tabsEl.querySelectorAll('.b-cat-tab').forEach(b => b.classList.toggle('active', b.dataset.cat === state.activeCategory));
          renderLibrary();
        });
      });
      tabsEl.dataset.bound = '1';
    }

    const q = (state.searchQuery || '').trim().toLowerCase();
    const filtered = SHAPE_CATALOG.filter(s => {
      if (state.activeCategory !== 'all' && s.cat !== state.activeCategory) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      gridEl.innerHTML = `<div class="b-empty-msg">Ничего не найдено по запросу «${q}»</div>`;
      return;
    }

    gridEl.innerHTML = filtered.map(s => `
      <button type="button" class="b-shape-card" data-add-shape="${s.id}" title="${s.name} — ${s.desc}">
        <span class="b-shape-thumb">${s.icon}</span>
        <span class="b-shape-label">${s.name}</span>
      </button>
    `).join('');

    gridEl.querySelectorAll('[data-add-shape]').forEach(btn => {
      btn.addEventListener('click', () => addShape(btn.dataset.addShape));
      btn.addEventListener('mouseenter', () => {
        state.inspectedType = btn.dataset.addShape;
        renderShapeInfo();
      });
    });
  }

  function renderShapeInfo() {
    const box = document.getElementById('b-shape-info-card');
    if (!box) return;
    const sel = getSelectedItems();
    const type = (sel.length === 1 && SHAPE_MAP[sel[0].type]) ? sel[0].type : state.inspectedType;
    const info = SHAPE_MAP[type];
    if (!info) {
      box.innerHTML = `
        <div class="b-info-head"><strong>Составное CSG-тело</strong></div>
        <p class="b-info-desc">Результат булевой операции (объединение, вычитание или пересечение) над объёмными телами. Сохраняет полную 3D-геометрию и ортогональные проекции.</p>
      `;
      return;
    }
    const catObj = CATEGORIES.find(c => c.id === info.cat);
    box.innerHTML = `
      <div class="b-info-head">
        <span class="b-info-thumb">${info.icon}</span>
        <div>
          <strong>${info.name}</strong>
          <span class="b-info-cat">${catObj ? catObj.label : ''}</span>
        </div>
      </div>
      <p class="b-info-desc">${info.desc}</p>
      <div class="b-info-meta">
        <div><span>Формула:</span> <code>${info.formula}</code></div>
        <div><span>Топология:</span> ${info.stats}</div>
        <div><span>В черчении:</span> ${info.examples}</div>
      </div>
    `;
  }

  function renderOutliner() {
    const listEl = document.getElementById('b-scene-outliner');
    if (!listEl) return;
    const selSet = new Set(state.selectedIds);

    if (!state.items.length) {
      listEl.innerHTML = `<div class="b-empty-msg">Сцена пуста. Выберите фигуру в библиотеке слева.</div>`;
      return;
    }

    listEl.innerHTML = state.items.map(it => {
      const checked = selSet.has(it.id);
      const grpBadge = it.groupId ? `<span class="b-grp-badge" title="Группа">⊞</span>` : '';
      return `
        <div class="b-outliner-row ${checked ? 'selected' : ''}" data-ol-id="${it.id}">
          <input type="checkbox" class="b-ol-check" data-ol-chk="${it.id}" ${checked ? 'checked' : ''} aria-label="Выбрать ${it.name}" />
          <span class="b-ol-swatch" style="background:${it.color || '#D6BFA8'}"></span>
          <span class="b-ol-name">${grpBadge}${it.name}</span>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.b-outliner-row').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.classList.contains('b-ol-check')) return;
        const id = parseInt(row.dataset.olId, 10);
        selectById(id, e.shiftKey || e.ctrlKey || e.metaKey);
      });
    });
    listEl.querySelectorAll('.b-ol-check').forEach(chk => {
      chk.addEventListener('change', () => {
        const id = parseInt(chk.dataset.olChk, 10);
        selectById(id, true);
      });
    });
  }

  function renderInspector() {
    const sel = getSelectedItems();
    const countEl = document.getElementById('builder-count');
    const selNameEl = document.getElementById('builder-selected-name');
    if (countEl) countEl.textContent = state.items.length;
    if (selNameEl) {
      if (sel.length === 0) selNameEl.textContent = 'НЕТ';
      else if (sel.length === 1) selNameEl.textContent = sel[0].name;
      else selNameEl.textContent = `ВЫБРАНО: ${sel.length}`;
    }

    const emptyNotice = document.getElementById('b-insp-empty');
    const fieldsWrap = document.getElementById('b-insp-fields');
    if (emptyNotice) emptyNotice.style.display = sel.length ? 'none' : 'block';
    if (fieldsWrap) fieldsWrap.style.display = sel.length ? 'block' : 'none';

    // Enable/disable boolean & group buttons
    const canBool = sel.length >= 2;
    ['b-csg-union', 'b-csg-sub', 'b-csg-inter', 'b-grp-group'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.disabled = !canBool;
    });
    const ungrpBtn = document.getElementById('b-grp-ungroup');
    if (ungrpBtn) ungrpBtn.disabled = !sel.some(it => it.groupId);

    if (!sel.length) return;
    const primary = sel[0];
    const def = SHAPE_MAP[primary.type] || {};

    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el) el.value = v;
    };

    setVal('b-inp-name', primary.name || '');
    setVal('b-inp-x', primary.gx);
    setVal('b-inp-y', primary.gy);
    setVal('b-inp-z', primary.gz);
    setVal('b-inp-rx', primary.rx || 0);
    setVal('b-inp-ry', primary.ry || 0);
    setVal('b-inp-rz', primary.rz || 0);
    setVal('b-inp-w', primary.w || 40);
    setVal('b-inp-d', primary.d || 40);
    setVal('b-inp-h', primary.h || 40);

    const innerRow = document.getElementById('b-row-inner');
    if (innerRow) {
      innerRow.style.display = def.hasInnerRatio ? 'flex' : 'none';
      setVal('b-inp-inner', Math.round((primary.innerRatio || 0.55) * 100));
    }
    const sidesRow = document.getElementById('b-row-sides');
    if (sidesRow) {
      sidesRow.style.display = def.hasSides ? 'flex' : 'none';
      setVal('b-inp-sides', primary.sides || 6);
    }

    // Sync active material card highlight & color studio preview with primary selected object
    if (!state.facePaintMode && !state.eyedropperMode && primary.color) {
      state.activeColor = normalizeHex(primary.color) || DEFAULT_COLOR;
    }
    syncColorStudioUI();
  }

  // ==========================================================================
  // 6B. FULL COLOR & MATERIALS STUDIO (56 PALETTE + HSL/HEX/RGB + FAVORITES)
  // ==========================================================================
  function loadFavColors() {
    try {
      const raw = localStorage.getItem(FAV_COLORS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.map(normalizeHex).filter(Boolean);
      }
    } catch (e) {}
    return ['#6366F1', '#0EA5E9', '#D4AF37', '#EF4444'];
  }

  function saveFavColors() {
    try {
      localStorage.setItem(FAV_COLORS_KEY, JSON.stringify(state.favColors));
    } catch (e) {}
  }

  function setActiveColor(hex, applyToSel) {
    const norm = normalizeHex(hex);
    if (!norm) return;
    state.activeColor = norm;
    if (applyToSel && !state.facePaintMode) {
      const sel = getSelectedItems();
      if (sel.length) {
        pushHistory();
        sel.forEach(it => { it.color = norm; });
        persistAutoSave();
        renderAll();
        return;
      }
    }
    syncColorStudioUI();
  }

  function setSelectedMaterial(matId) {
    state.activeMaterial = matId;
    const sel = getSelectedItems();
    if (!sel.length) {
      syncColorStudioUI();
      const m = MATERIALS.find(x => x.id === matId);
      notifyToast(`Активный материал для новых фигур: ${m ? m.label : matId}`);
      return;
    }
    pushHistory();
    sel.forEach(it => { it.material = matId; });
    persistAutoSave();
    renderAll();
    const m = MATERIALS.find(x => x.id === matId);
    notifyToast(`Материал: ${m ? m.label : matId}`);
  }

  function applyColorToAll() {
    if (!state.items.length) return;
    pushHistory();
    state.items.forEach(it => {
      it.color = state.activeColor;
      it.faceColors = {};
    });
    persistAutoSave();
    renderAll();
    notifyToast(`Цвет ${state.activeColor} применён ко всей модели`);
  }

  function resetSelectedColor() {
    const sel = getSelectedItems();
    if (!sel.length) return;
    pushHistory();
    sel.forEach(it => {
      it.color = DEFAULT_COLOR;
      it.material = 'matte';
      it.faceColors = {};
    });
    state.activeColor = DEFAULT_COLOR;
    persistAutoSave();
    renderAll();
    notifyToast('Исходный цвет и материал восстановлены');
  }

  function clearSelectedFaceColors() {
    const sel = getSelectedItems();
    if (!sel.length) return;
    pushHistory();
    sel.forEach(it => { it.faceColors = {}; });
    persistAutoSave();
    renderAll();
    notifyToast('Окрашивание отдельных граней сброшено');
  }

  function copySelectedColor() {
    const sel = getSelectedItems();
    if (!sel.length) {
      state.eyedropperMode = !state.eyedropperMode;
      state.facePaintMode = false;
      syncColorStudioUI();
      if (state.eyedropperMode) notifyToast('Пипетка: кликните по объекту на 3D-сцене');
      return;
    }
    const primary = sel[0];
    state.copiedStyle = { color: primary.color || DEFAULT_COLOR, material: primary.material || 'matte' };
    state.activeColor = state.copiedStyle.color;
    syncColorStudioUI();
    notifyToast(`Скопирован цвет ${state.copiedStyle.color}`);
  }

  function pasteCopiedColor() {
    if (!state.copiedStyle) {
      notifyToast('Сначала скопируйте цвет с объекта (Пипетка)');
      return;
    }
    const sel = getSelectedItems();
    if (!sel.length) {
      notifyToast('Выберите целевой объект для вставки цвета');
      return;
    }
    pushHistory();
    sel.forEach(it => {
      it.color = state.copiedStyle.color;
      it.material = state.copiedStyle.material;
    });
    state.activeColor = state.copiedStyle.color;
    persistAutoSave();
    renderAll();
    notifyToast(`Применён цвет ${state.copiedStyle.color}`);
  }

  function addFavoriteColor() {
    const hex = normalizeHex(state.activeColor);
    if (!hex) return;
    if (!state.favColors.includes(hex)) {
      state.favColors.unshift(hex);
      if (state.favColors.length > 18) state.favColors.pop();
      saveFavColors();
      renderFavColors();
      notifyToast(`Цвет ${hex} добавлен в любимые`);
    } else {
      notifyToast(`Цвет ${hex} уже в любимых`);
    }
  }

  function removeFavoriteColor(hex) {
    state.favColors = state.favColors.filter(c => c !== hex);
    saveFavColors();
    renderFavColors();
  }

  function renderFavColors() {
    const wrap = document.getElementById('b-fav-colors-grid');
    if (!wrap) return;
    if (!state.favColors.length) {
      wrap.innerHTML = `<span class="b-empty-inline">Нажмите «+ В любимые»</span>`;
      return;
    }
    wrap.innerHTML = state.favColors.map(c => `
      <span class="b-fav-chip">
        <button type="button" class="b-swatch-btn ${c === state.activeColor ? 'active' : ''}" data-color="${c}" style="background:${c}" title="${c}"></button>
        <button type="button" class="b-fav-del" data-del-fav="${c}" title="Удалить из любимых">×</button>
      </span>
    `).join('');
    wrap.querySelectorAll('[data-color]').forEach(btn => {
      btn.addEventListener('click', () => setActiveColor(btn.dataset.color, true));
    });
    wrap.querySelectorAll('[data-del-fav]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeFavoriteColor(btn.dataset.delFav);
      });
    });
  }

  function renderColorPalette() {
    const tabsEl = document.getElementById('b-color-cat-tabs');
    const gridEl = document.getElementById('b-color-palette-grid');
    if (!gridEl) return;

    if (tabsEl && !tabsEl.dataset.bound) {
      tabsEl.innerHTML = COLOR_CATEGORIES.map(c => `
        <button type="button" class="b-cat-tab ${c.id === state.activeColorCat ? 'active' : ''}" data-col-cat="${c.id}">${c.label}</button>
      `).join('');
      tabsEl.querySelectorAll('[data-col-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.activeColorCat = btn.dataset.colCat;
          tabsEl.querySelectorAll('[data-col-cat]').forEach(b => b.classList.toggle('active', b.dataset.colCat === state.activeColorCat));
          renderColorPalette();
        });
      });
      tabsEl.dataset.bound = '1';
    }

    const list = state.activeColorCat === 'all'
      ? COLOR_PALETTE
      : COLOR_PALETTE.filter(c => c.cat === state.activeColorCat);

    gridEl.innerHTML = list.map(c => `
      <button type="button" class="b-swatch-btn ${c.hex === state.activeColor ? 'active' : ''}" data-color="${c.hex}" style="background:${c.hex}" title="${c.name} (${c.hex})" aria-label="${c.name}"></button>
    `).join('');

    gridEl.querySelectorAll('[data-color]').forEach(btn => {
      btn.addEventListener('click', () => setActiveColor(btn.dataset.color, true));
    });
  }

  function renderMaterialCards() {
    const wrap = document.getElementById('b-material-grid');
    if (!wrap) return;
    if (!wrap.dataset.bound) {
      wrap.innerHTML = MATERIALS.map(m => `
        <button type="button" class="b-mat-card" data-mat="${m.id}" title="${m.label}">
          <span class="b-mat-ico">${m.icon}</span>
          <span class="b-mat-lbl">${m.label}</span>
        </button>
      `).join('');
      wrap.querySelectorAll('[data-mat]').forEach(btn => {
        btn.addEventListener('click', () => setSelectedMaterial(btn.dataset.mat));
      });
      wrap.dataset.bound = '1';
    }
    const sel = getSelectedItems();
    const curMat = sel.length ? (sel[0].material || 'matte') : 'matte';
    wrap.querySelectorAll('[data-mat]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mat === curMat);
    });
  }

  function syncColorStudioUI() {
    const hex = normalizeHex(state.activeColor) || DEFAULT_COLOR;
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el) el.value = val;
    };

    const prev = document.getElementById('b-color-preview');
    if (prev) prev.style.background = hex;
    const prevHex = document.getElementById('b-color-preview-hex');
    if (prevHex) prevHex.textContent = hex;
    const prevRgb = document.getElementById('b-color-preview-rgb');
    if (prevRgb) prevRgb.textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

    setEl('b-inp-color', hex);
    setEl('b-inp-hex', hex);
    setEl('b-inp-r', rgb.r);
    setEl('b-inp-g', rgb.g);
    setEl('b-inp-b', rgb.b);
    setEl('b-hsl-h', hsl.h);
    setEl('b-hsl-s', hsl.s);
    setEl('b-hsl-l', hsl.l);

    const hLbl = document.getElementById('b-hsl-h-val');
    const sLbl = document.getElementById('b-hsl-s-val');
    const lLbl = document.getElementById('b-hsl-l-val');
    if (hLbl) hLbl.textContent = `${hsl.h}°`;
    if (sLbl) sLbl.textContent = `${hsl.s}%`;
    if (lLbl) lLbl.textContent = `${hsl.l}%`;

    document.querySelectorAll('.b-swatch-btn').forEach(btn => {
      btn.classList.toggle('active', (btn.dataset.color || '').toUpperCase() === hex);
    });

    const faceBtn = document.getElementById('b-toggle-face-paint');
    if (faceBtn) faceBtn.classList.toggle('active', !!state.facePaintMode);
    const eyeBtn = document.getElementById('b-eyedropper-btn');
    if (eyeBtn) eyeBtn.classList.toggle('active', !!state.eyedropperMode);
    const pasteBtn = document.getElementById('b-paste-color-btn');
    if (pasteBtn) {
      pasteBtn.disabled = !state.copiedStyle;
      pasteBtn.style.borderLeft = state.copiedStyle ? `5px solid ${state.copiedStyle.color}` : '';
    }
    const canvas = document.getElementById('builder-canvas');
    if (canvas) {
      canvas.style.cursor = state.facePaintMode ? 'crosshair' : (state.eyedropperMode ? 'copy' : 'grab');
    }
    renderMaterialCards();
  }

  function renderSavedList() {
    const listEl = document.getElementById('saved-constructions-list');
    if (!listEl) return;
    const saved = getSavedConstructions();
    if (!saved.length) {
      listEl.innerHTML = `<div class="b-empty-msg">Нет сохранённых моделей. Нажмите «Сохранить».</div>`;
      return;
    }
    listEl.innerHTML = saved.map((sc, idx) => `
      <div class="saved-item">
        <div class="saved-item-info">
          <strong>${sc.name}</strong>
          <span>${sc.date || ''} • ${(sc.items || []).length} эл.</span>
        </div>
        <div class="saved-item-actions">
          <button type="button" data-load-idx="${idx}">Открыть</button>
          <button type="button" class="del-saved" data-del-idx="${idx}" title="Удалить">✕</button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-load-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.loadIdx, 10);
        const sc = getSavedConstructions()[idx];
        if (!sc) return;
        pushHistory();
        state.items = (sc.items || []).map(normalizeItem);
        state.nextId = Math.max(state.nextId, ...state.items.map(i => i.id + 1));
        state.selectedIds = state.items.length ? [state.items[0].id] : [];
        persistAutoSave();
        renderAll();
        notifyToast(`Загружена модель: ${sc.name}`);
      });
    });

    listEl.querySelectorAll('[data-del-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.delIdx, 10);
        const arr = getSavedConstructions();
        arr.splice(idx, 1);
        setSavedConstructions(arr);
        renderSavedList();
        notifyToast('Сохранённая модель удалена');
      });
    });
  }

  function renderCanvasAndOrtho() {
    const canvas = document.getElementById('builder-canvas');
    if (!canvas || !window.GrafikaEngine3D || !window.GrafikaModels) return;
    const ctx = canvas.getContext('2d');
    const selSet = new Set(state.selectedIds);

    const visibleItems = state.items.filter(it => !it.hidden);
    const subMeshes = visibleItems.map(it => compileBuilderItem(it, selSet.has(it.id)));
    const merged = window.GrafikaModels.mergeMeshes(subMeshes);
    state.combinedMesh = merged;

    // Optional distance measurement between 2 selected objects
    let measurePair = null;
    if (state.measureMode && state.selectedIds.length >= 2) {
      const a = state.items.find(i => i.id === state.selectedIds[0]);
      const b = state.items.find(i => i.id === state.selectedIds[1]);
      if (a && b) {
        const ax = a.gx * U, ay = a.gy * U, az = (a.gz + (a.h || 40) / 80) * U;
        const bx = b.gx * U, by = b.gy * U, bz = (b.gz + (b.h || 40) / 80) * U;
        const distMm = Math.round(Math.hypot(a.gx - b.gx, a.gy - b.gy, a.gz - b.gz) * 40 * 10) / 10;
        measurePair = { a: [ax, ay, az], b: [bx, by, bz], label: `${distMm} мм` };
      }
    }

    window.GrafikaEngine3D.renderMesh3D(ctx, merged, {
      cy: canvas.height / 2 + 34,
      panX: state.panX || 0,
      panY: state.panY || 0,
      yaw: state.yaw,
      pitch: state.pitch,
      scale: state.scale,
      projection: state.projection || 'persp',
      mode: state.wireframe ? 'wireframe' : 'solid',
      showGrid: state.showGrid,
      showAxes: state.showAxes !== false,
      showDimensions: !!state.showDimensions,
      measurePair,
      gridZ: 0
    });

    const miniCanvas = document.getElementById('builder-mini-ortho');
    if (miniCanvas) {
      window.GrafikaEngine3D.renderMongeEpure(miniCanvas.getContext('2d'), merged, {
        scale: 0.42,
        showHelpers: true,
        showHidden: true
      });
    }
  }

  function renderAll() {
    renderCanvasAndOrtho();
    renderOutliner();
    renderInspector();
    renderShapeInfo();
    if (window.GrafikaWorkshop3D && window.GrafikaWorkshop3D.onRender) {
      window.GrafikaWorkshop3D.onRender(state);
    }
  }

  // ==========================================================================
  // 7. EVENT BINDINGS & CANVAS INTERACTION
  // ==========================================================================
  function handleCanvasClick(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 34;

    // Pixel-accurate face hit-test first
    const hit = (state.combinedMesh && window.GrafikaEngine3D.hitTestFace)
      ? window.GrafikaEngine3D.hitTestFace(state.combinedMesh, {
          cx, cy, yaw: state.yaw, pitch: state.pitch, scale: state.scale
        }, mx, my)
      : null;

    if (hit && hit.itemId !== undefined) {
      const targetItem = state.items.find(it => it.id === hit.itemId);
      if (targetItem) {
        if (state.facePaintMode) {
          pushHistory();
          if (!targetItem.faceColors || typeof targetItem.faceColors !== 'object') targetItem.faceColors = {};
          targetItem.faceColors[hit.localFaceIdx] = state.activeColor;
          persistAutoSave();
          renderAll();
          notifyToast(`Грань #${hit.localFaceIdx + 1} окрашена в ${state.activeColor}`);
          return;
        }
        if (state.eyedropperMode) {
          const sampledCol = (targetItem.faceColors && targetItem.faceColors[hit.localFaceIdx]) || targetItem.color || DEFAULT_COLOR;
          state.copiedStyle = { color: sampledCol, material: targetItem.material || 'matte' };
          state.activeColor = normalizeHex(sampledCol) || DEFAULT_COLOR;
          state.eyedropperMode = false;
          syncColorStudioUI();
          notifyToast(`Пипетка: скопирован цвет ${state.activeColor}`);
          return;
        }
        selectById(targetItem.id, e.shiftKey || e.ctrlKey || e.metaKey);
        return;
      }
    }

    // Fallback centroid pick
    let bestId = null;
    let bestDist = 48;
    for (const it of state.items) {
      const cz = (it.gz + ((it.h || 40) / 40) * 0.5) * U;
      const pt = window.GrafikaEngine3D.transformPoint([it.gx * U, it.gy * U, cz], state.yaw, state.pitch, state.scale);
      const d = Math.hypot(mx - (cx + pt.sx), my - (cy + pt.sy));
      if (d < bestDist) {
        bestDist = d;
        bestId = it.id;
      }
    }
    if (bestId !== null) {
      selectById(bestId, e.shiftKey || e.ctrlKey || e.metaKey);
    }
  }

  function bindEvents() {
    // Search box
    const searchEl = document.getElementById('b-shape-search');
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        state.searchQuery = searchEl.value;
        renderLibrary();
      });
    }

    // Color Studio: native picker, HEX, RGB, HSL sliders, favorites & paint tools
    const nativeCol = document.getElementById('b-inp-color');
    if (nativeCol) {
      nativeCol.addEventListener('input', () => setActiveColor(nativeCol.value, true));
    }
    const hexInp = document.getElementById('b-inp-hex');
    if (hexInp) {
      hexInp.addEventListener('change', () => {
        const norm = normalizeHex(hexInp.value);
        if (norm) setActiveColor(norm, true);
        else syncColorStudioUI();
      });
    }
    ['b-inp-r', 'b-inp-g', 'b-inp-b'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          const r = parseInt(document.getElementById('b-inp-r')?.value || '0', 10) || 0;
          const g = parseInt(document.getElementById('b-inp-g')?.value || '0', 10) || 0;
          const b = parseInt(document.getElementById('b-inp-b')?.value || '0', 10) || 0;
          setActiveColor(rgbToHex(r, g, b), true);
        });
      }
    });
    ['b-hsl-h', 'b-hsl-s', 'b-hsl-l'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          const h = parseInt(document.getElementById('b-hsl-h')?.value || '0', 10) || 0;
          const s = parseInt(document.getElementById('b-hsl-s')?.value || '50', 10) || 0;
          const l = parseInt(document.getElementById('b-hsl-l')?.value || '50', 10) || 0;
          const rgb = hslToRgb(h, s, l);
          setActiveColor(rgbToHex(rgb.r, rgb.g, rgb.b), true);
        });
      }
    });

    const bindColBtn = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bindColBtn('b-more-colors-toggle', () => {
      const btn = document.getElementById('b-more-colors-toggle');
      const drawer = document.getElementById('b-advanced-color-drawer');
      if (!btn || !drawer) return;
      const isOpen = drawer.style.display !== 'none';
      drawer.style.display = isOpen ? 'none' : 'block';
      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    });
    bindColBtn('b-add-fav-color', addFavoriteColor);
    bindColBtn('b-apply-all-color', applyColorToAll);
    bindColBtn('b-reset-color', resetSelectedColor);
    bindColBtn('b-clear-faces', clearSelectedFaceColors);
    bindColBtn('b-copy-color-btn', copySelectedColor);
    bindColBtn('b-paste-color-btn', pasteCopiedColor);
    bindColBtn('b-toggle-face-paint', () => {
      state.facePaintMode = !state.facePaintMode;
      if (state.facePaintMode) state.eyedropperMode = false;
      syncColorStudioUI();
      notifyToast(state.facePaintMode ? 'Режим окраски граней ВКЛ — кликните по любой грани 3D-модели' : 'Режим окраски граней ВЫКЛ');
    });
    bindColBtn('b-eyedropper-btn', () => {
      state.eyedropperMode = !state.eyedropperMode;
      if (state.eyedropperMode) state.facePaintMode = false;
      syncColorStudioUI();
      if (state.eyedropperMode) notifyToast('Пипетка ВКЛ — кликните по объекту на 3D-сцене');
    });

    // Inspector inputs
    const bindInput = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        const sel = getSelectedItems();
        if (!sel.length) return;
        pushHistory();
        fn(sel, el.value);
        persistAutoSave();
        renderAll();
      });
    };

    bindInput('b-inp-name', (sel, v) => { sel[0].name = v.trim() || sel[0].name; });
    bindInput('b-inp-x', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.gx = Math.max(-6, Math.min(6, n)); }); });
    bindInput('b-inp-y', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.gy = Math.max(-6, Math.min(6, n)); }); });
    bindInput('b-inp-z', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.gz = Math.max(0, Math.min(8, n)); }); });
    bindInput('b-inp-rx', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.rx = ((n % 360) + 360) % 360; }); });
    bindInput('b-inp-ry', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.ry = ((n % 360) + 360) % 360; }); });
    bindInput('b-inp-rz', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.rz = ((n % 360) + 360) % 360; }); });
    bindInput('b-inp-w', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.w = Math.max(4, Math.min(200, n)); }); });
    bindInput('b-inp-d', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.d = Math.max(4, Math.min(200, n)); }); });
    bindInput('b-inp-h', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.h = Math.max(3, Math.min(200, n)); }); });
    bindInput('b-inp-inner', (sel, v) => { const n = parseFloat(v); if (!isNaN(n)) sel.forEach(it => { it.innerRatio = Math.max(0.18, Math.min(0.84, n / 100)); }); });
    bindInput('b-inp-sides', (sel, v) => { const n = parseInt(v, 10); if (!isNaN(n)) sel.forEach(it => { it.sides = Math.max(3, Math.min(16, n)); }); });

    // Nudge buttons
    document.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('click', () => nudgeSelected(btn.dataset.move, parseFloat(btn.dataset.dir) * 0.5));
    });
    // Quick 90° rotate buttons
    document.querySelectorAll('[data-rot-axis]').forEach(btn => {
      btn.addEventListener('click', () => rotateSelected(btn.dataset.rotAxis, 90));
    });
    // Align buttons
    document.querySelectorAll('[data-align]').forEach(btn => {
      btn.addEventListener('click', () => alignSelected(btn.dataset.align));
    });

    // Duplicate & Delete
    const dupBtn = document.getElementById('builder-dup-part');
    const delBtn = document.getElementById('builder-delete-part');
    if (dupBtn) dupBtn.addEventListener('click', duplicateSelected);
    if (delBtn) delBtn.addEventListener('click', deleteSelected);

    // Select all / deselect
    const selAllBtn = document.getElementById('b-sel-all');
    const selNoneBtn = document.getElementById('b-sel-none');
    if (selAllBtn) selAllBtn.addEventListener('click', () => { state.selectedIds = state.items.map(i => i.id); renderAll(); });
    if (selNoneBtn) selNoneBtn.addEventListener('click', () => { state.selectedIds = []; renderAll(); });

    // Boolean CSG & Group buttons
    const bindClick = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bindClick('b-csg-union', () => applyBooleanOp('union'));
    bindClick('b-csg-sub', () => applyBooleanOp('subtract'));
    bindClick('b-csg-inter', () => applyBooleanOp('intersect'));
    bindClick('b-grp-group', groupSelected);
    bindClick('b-grp-ungroup', ungroupSelected);

    // Presets
    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => loadPreset(btn.dataset.preset, true));
    });

    // Bottom Dock
    bindClick('b-undo', () => {
      if (!state.history.length) return;
      state.redoStack.push(JSON.stringify(state.items));
      state.items = JSON.parse(state.history.pop()).map(normalizeItem);
      state.selectedIds = state.items.length ? [state.items[state.items.length - 1].id] : [];
      persistAutoSave();
      renderAll();
    });
    bindClick('b-redo', () => {
      if (!state.redoStack.length) return;
      state.history.push(JSON.stringify(state.items));
      state.items = JSON.parse(state.redoStack.pop()).map(normalizeItem);
      persistAutoSave();
      renderAll();
    });
    bindClick('b-reset', () => {
      state.yaw = -0.785; state.pitch = 0.55; state.scale = 1.75;
      renderCanvasAndOrtho();
    });
    bindClick('b-clear', () => {
      pushHistory();
      state.items = [];
      state.selectedIds = [];
      persistAutoSave();
      renderAll();
      notifyToast('3D-сцена очищена');
    });
    bindClick('b-grid-toggle', () => {
      state.showGrid = !state.showGrid;
      const btn = document.getElementById('b-grid-toggle');
      if (btn) {
        btn.classList.toggle('active', state.showGrid);
        btn.textContent = `⊞ СЕТКА: ${state.showGrid ? 'ВКЛ' : 'ВЫКЛ'}`;
      }
      renderCanvasAndOrtho();
    });
    bindClick('b-wire-toggle', () => {
      state.wireframe = !state.wireframe;
      const btn = document.getElementById('b-wire-toggle');
      if (btn) {
        btn.classList.toggle('active', state.wireframe);
        btn.textContent = `⬡ КАРКАС: ${state.wireframe ? 'ВКЛ' : 'ВЫКЛ'}`;
      }
      renderCanvasAndOrtho();
    });
    bindClick('b-save-construction', saveConstruction);

    // Canvas mouse + touch orbit & click picking
    const canvas = document.getElementById('builder-canvas');
    if (canvas) {
      canvas.addEventListener('mousedown', (e) => {
        state.isDragging = true;
        state.dragMoved = false;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
      });
      window.addEventListener('mousemove', (e) => {
        if (!state.isDragging) return;
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        if (Math.hypot(dx, dy) > 3) state.dragMoved = true;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        state.yaw += dx * 0.0085;
        state.pitch = Math.max(-1.2, Math.min(1.45, state.pitch + dy * 0.0085));
        renderCanvasAndOrtho();
      });
      window.addEventListener('mouseup', (e) => {
        if (state.isDragging && !state.dragMoved && e.target === canvas) {
          handleCanvasClick(e, canvas);
        }
        state.isDragging = false;
      });
      canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        state.scale = Math.max(0.75, Math.min(3.4, state.scale * (e.deltaY > 0 ? 0.92 : 1.08)));
        renderCanvasAndOrtho();
      }, { passive: false });

      // Touch support for mobile
      canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          state.isDragging = true;
          state.dragMoved = false;
          state.lastX = e.touches[0].clientX;
          state.lastY = e.touches[0].clientY;
        }
      }, { passive: true });
      canvas.addEventListener('touchmove', (e) => {
        if (!state.isDragging || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - state.lastX;
        const dy = e.touches[0].clientY - state.lastY;
        if (Math.hypot(dx, dy) > 3) state.dragMoved = true;
        state.lastX = e.touches[0].clientX;
        state.lastY = e.touches[0].clientY;
        state.yaw += dx * 0.009;
        state.pitch = Math.max(-1.2, Math.min(1.45, state.pitch + dy * 0.009));
        renderCanvasAndOrtho();
      }, { passive: true });
      canvas.addEventListener('touchend', () => { state.isDragging = false; });
    }

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const view = document.getElementById('view-builder');
      if (!view || !view.classList.contains('active')) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); }
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); nudgeSelected('x', 0.5); }
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); nudgeSelected('x', -0.5); }
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); nudgeSelected('y', 0.5); }
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); nudgeSelected('y', -0.5); }
      else if (e.key === 'e' || e.key === 'E') { e.preventDefault(); nudgeSelected('z', 0.5); }
      else if (e.key === 'q' || e.key === 'Q') { e.preventDefault(); nudgeSelected('z', -0.5); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); rotateSelected('z', 90); }
    });
  }

  function init() {
    if (state.initialized) {
      renderAll();
      return;
    }
    state.initialized = true;
    state.favColors = loadFavColors();
    renderLibrary();
    renderColorPalette();
    renderFavColors();
    renderMaterialCards();
    bindEvents();
    renderSavedList();
    if (!loadAutoSave()) {
      loadPreset('arch', false);
    } else {
      renderAll();
    }
    syncColorStudioUI();
    if (window.GrafikaWorkshop3D) {
      window.GrafikaWorkshop3D.init();
      window.GrafikaWorkshop3D.onRender(state);
    }
  }

  function loadExternalAssembly(items, title) {
    if (!Array.isArray(items) || !items.length) return;
    if (!state.initialized) init();
    pushHistory();
    state.items = items.map(normalizeItem);
    state.nextId = Math.max(state.nextId, ...state.items.map(i => i.id + 1));
    state.selectedIds = state.items.length ? [state.items[0].id] : [];
    state.yaw = -0.785;
    state.pitch = 0.52;
    state.scale = 1.45;
    persistAutoSave();
    renderAll();
    if (title) notifyToast(`Модель «${title}» открыта в 3D-конструкторе`);
  }

  return {
    init,
    renderAll,
    addShape,
    applyBooleanOp,
    groupSelected,
    ungroupSelected,
    saveConstruction,
    loadPreset,
    loadExternalAssembly,
    SHAPE_CATALOG,
    state
  };
})();
