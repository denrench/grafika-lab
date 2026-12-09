/* ==========================================================================
   ГРАФИКА LAB — DYNAMIC LIGHT ATMOSPHERES + INTERACTIVE 3D DRAWING ALBUM
   (js/album.js)
   Features:
   1. Dynamic Light Theme Manager (Arctic, Pink Graphite, Fresh Sage, Warm Paper)
      - Smooth 650ms transition across CSS variables, 3D meshes, ortho drawings,
        and album sheets.
      - Respects prefers-reduced-motion & persists to localStorage.
   2. 12 High-Precision Technical Engineering Drawings (GOST 2.305 / 2.307 / 2.317)
      rendered dynamically via crisp SVG vector drafting & computed 3D projections.
   3. Realistic 3D Two-Sided Page-Flip Engine:
      - Open book spread (Left + Right pages) with spine crease, paper grain,
        ESKD stamp frame, and dynamic moving shadow.
      - Physics-inspired 3D leaf rotation around central spine (0deg -> -180deg)
        with front/back faces and bend shading gradient.
      - View modes: ALBUM (2-page spread), SINGLE PAGE, THUMBNAILS drawer.
      - Bookmarks with animation & filter.
      - Interactive Zoom Lightbox (Zoom In, Zoom Out, Reset, Pan drag).
   ========================================================================== */

window.GrafikaAlbumAndTheme = (function () {
  'use strict';

  // ==========================================================================
  // 1. UNIFIED 7-PALETTE × 2-MODE (LIGHT / DARK) THEME ENGINE
  //    Independent axes: selectedColorTheme (data-theme) + colorMode (data-mode)
  // ==========================================================================
  const LEGACY_THEME_MAP = {
    'pink-graphite': 'digital-lavender',
    'fresh-sage': 'neo-mint',
    'warm-paper': 'digital-lavender',
    'sandstone': 'digital-lavender',
    'arctic': 'digital-lavender',
    'midnight-graphite': 'digital-lavender',
    'royal-blue': 'digital-lavender'
  };

  function normalizeThemeId(id) {
    if (!id) return 'obsidian-gold';
    const mapped = LEGACY_THEME_MAP[id] || id;
    return THEMES[mapped] ? mapped : 'obsidian-gold';
  }

  function normalizeColorMode(m) {
    return m === 'light' ? 'light' : 'dark';
  }

  const THEMES = {
    'obsidian-gold': {
      id: 'obsidian-gold', name: 'Obsidian Gold', ruName: 'Obsidian CAD — Чёрный и золото',
      swatches: ['#0B0D10', '#161A20', '#D4AF37'],
      canvas: {
        meshPrimary: '#C8CFD8', meshSecondary: '#94A3B8', meshAccent: '#D4AF37', meshSelected: '#D4AF37',
        edgeVisible: '#1E242E', edgeHidden: '#B8912A', gridLine: 'rgba(212, 175, 55, 0.12)', orthoGrid: 'rgba(0, 0, 0, 0.05)',
        axisX: '#EF4444', axisY: '#10B981', axisZ: '#D4AF37', dimColor: '#D4AF37',
        paperBg: '#FFFFFF', paperGrid: 'rgba(0, 0, 0, 0.045)', inkMain: '#181B20', inkAccent: '#B8912A', inkHidden: '#94A3B8', inkMuted: '#64748B', frameBorder: '#DCDCDC'
      }
    },
    'digital-lavender': {
      id: 'digital-lavender', name: 'Digital Lavender', ruName: 'Digital Lavender — Лаванда',
      swatches: ['#FFFFFF', '#A99AE8', '#8170CE'],
      canvas: {
        meshPrimary: '#CFC5F4', meshSecondary: '#A99AE8', meshAccent: '#8170CE', meshSelected: '#8170CE',
        edgeVisible: '#222222', edgeHidden: '#9687DC', gridLine: 'rgba(0, 0, 0, 0.06)', orthoGrid: 'rgba(0, 0, 0, 0.05)',
        axisX: '#C76D82', axisY: '#4F9A84', axisZ: '#8170CE', dimColor: '#8170CE',
        paperBg: '#FFFFFF', paperGrid: 'rgba(0, 0, 0, 0.045)', inkMain: '#222222', inkAccent: '#8170CE', inkHidden: '#A99AE8', inkMuted: '#777777', frameBorder: '#EAEAEA'
      }
    },
    'neo-mint': {
      id: 'neo-mint', name: 'Neo Mint', ruName: 'Neo Mint — Нео-мята',
      swatches: ['#FFFFFF', '#91C8B0', '#4F9D80'],
      canvas: {
        meshPrimary: '#B8DEC9', meshSecondary: '#91C8B0', meshAccent: '#4F9D80', meshSelected: '#4F9D80',
        edgeVisible: '#222222', edgeHidden: '#6FB599', gridLine: 'rgba(0, 0, 0, 0.06)', orthoGrid: 'rgba(0, 0, 0, 0.05)',
        axisX: '#C46F6B', axisY: '#3E8E6E', axisZ: '#4F9D80', dimColor: '#4F9D80',
        paperBg: '#FFFFFF', paperGrid: 'rgba(0, 0, 0, 0.045)', inkMain: '#222222', inkAccent: '#4F9D80', inkHidden: '#91C8B0', inkMuted: '#777777', frameBorder: '#EAEAEA'
      }
    },
    'bordeaux': {
      id: 'bordeaux', name: 'Bordeaux', ruName: 'Бордо',
      swatches: ['#6B122E', '#A97582', '#481426'],
      canvas: {
        meshPrimary: '#D4ABB6', meshSecondary: '#A97582', meshAccent: '#6B122E', meshSelected: '#481426',
        edgeVisible: '#222222', edgeHidden: '#A97582', gridLine: 'rgba(0, 0, 0, 0.06)', orthoGrid: 'rgba(0, 0, 0, 0.05)',
        axisX: '#6B122E', axisY: '#5B8C6B', axisZ: '#A97582', dimColor: '#6B122E',
        paperBg: '#FFFFFF', paperGrid: 'rgba(0, 0, 0, 0.045)', inkMain: '#222222', inkAccent: '#6B122E', inkHidden: '#A97582', inkMuted: '#777777', frameBorder: '#EAEAEA'
      }
    },
    'navy': {
      id: 'navy', name: 'Navy', ruName: 'Тёмно-синяя',
      swatches: ['#1B263E', '#A7A7B9', '#E7E1D8'],
      canvas: {
        meshPrimary: '#C6C8D6', meshSecondary: '#A7A7B9', meshAccent: '#1B263E', meshSelected: '#1B263E',
        edgeVisible: '#222222', edgeHidden: '#75798E', gridLine: 'rgba(0, 0, 0, 0.06)', orthoGrid: 'rgba(0, 0, 0, 0.05)',
        axisX: '#B35E5B', axisY: '#4E826C', axisZ: '#1B263E', dimColor: '#1B263E',
        paperBg: '#FFFFFF', paperGrid: 'rgba(0, 0, 0, 0.045)', inkMain: '#222222', inkAccent: '#1B263E', inkHidden: '#A7A7B9', inkMuted: '#777777', frameBorder: '#EAEAEA'
      }
    }
  };

  const THEME_ORDER = ['obsidian-gold', 'digital-lavender', 'neo-mint', 'bordeaux', 'navy'];
  const THEME_UI_META = {
    'obsidian-gold': {
      code: 'PRO CAD', title: 'Obsidian Gold', ru: 'Obsidian CAD (Золото)', kz: 'Obsidian CAD (Алтын)',
      descRu: 'Чёрный, матовый графит, белый и золото', descKz: 'Қара, графит, ақ және алтын стиль', descEn: 'Obsidian black, matte graphite, white & gold',
      swatches: ['#0B0D10', '#161A20', '#D4AF37'],
      light: { bg: '#FFFFFF', surf: '#FFFFFF', sec: '#F8F8F8', acc: '#D4AF37', deep: '#B8912A', txt: '#181B20', txtSec: '#64748B', brd: '#EAEAEA', btnTxt: '#FFFFFF' },
      dark:  { bg: '#0B0D10', surf: '#14181F', sec: '#1B2029', acc: '#D4AF37', deep: '#E5C158', txt: '#FFFFFF', txtSec: '#A1A8B3', brd: '#252B36', btnTxt: '#0B0D10' }
    },
    'digital-lavender': {
      code: 'THEME 01', title: 'Digital Lavender', ru: 'Digital Lavender', kz: 'Digital Lavender',
      descRu: 'Современные лавандовые акценты', descKz: 'Заманауи лаванда екпіндері', descEn: 'Modern lavender accents',
      swatches: ['#FFFFFF', '#A99AE8', '#8170CE'],
      light: { bg: '#FFFFFF', surf: '#FFFFFF', sec: '#F8F8F8', acc: '#A99AE8', deep: '#8170CE', txt: '#222222', txtSec: '#777777', brd: '#EAEAEA', btnTxt: '#FFFFFF' },
      dark:  { bg: '#000000', surf: '#101010', sec: '#171717', acc: '#B6A8F4', deep: '#A99AE8', txt: '#FFFFFF', txtSec: '#B8B8B8', brd: '#292929', btnTxt: '#000000' }
    },
    'neo-mint': {
      code: 'THEME 02', title: 'Neo Mint', ru: 'Neo Mint', kz: 'Neo Mint',
      descRu: 'Свежие мятные инженерные акценты', descKz: 'Балғын жалбыз инженерлік екпіндері', descEn: 'Fresh technological mint accents',
      swatches: ['#FFFFFF', '#91C8B0', '#4F9D80'],
      light: { bg: '#FFFFFF', surf: '#FFFFFF', sec: '#F8F8F8', acc: '#91C8B0', deep: '#4F9D80', txt: '#222222', txtSec: '#777777', brd: '#EAEAEA', btnTxt: '#FFFFFF' },
      dark:  { bg: '#000000', surf: '#101010', sec: '#171717', acc: '#91C8B0', deep: '#6CC09E', txt: '#FFFFFF', txtSec: '#B8B8B8', brd: '#292929', btnTxt: '#000000' }
    },
    'bordeaux': {
      code: 'THEME 03', title: 'Bordeaux', ru: 'Бордо', kz: 'Бордо',
      descRu: 'Глубокий бордовый, розовый и тёмный винный', descKz: 'Қанық бордо, қызғылт және қою шарап түсі', descEn: 'Deep bordeaux, dusty rose & dark wine',
      swatches: ['#6B122E', '#A97582', '#481426'],
      light: { bg: '#FFFFFF', surf: '#FFFFFF', sec: '#F8F8F8', acc: '#A97582', deep: '#6B122E', txt: '#222222', txtSec: '#777777', brd: '#EAEAEA', btnTxt: '#FFFFFF' },
      dark:  { bg: '#000000', surf: '#101010', sec: '#171717', acc: '#A97582', deep: '#B33A5E', txt: '#FFFFFF', txtSec: '#B8B8B8', brd: '#292929', btnTxt: '#FFFFFF' }
    },
    'navy': {
      code: 'THEME 04', title: 'Navy', ru: 'Тёмно-синяя', kz: 'Қою көк',
      descRu: 'Строгий тёмно-синий, серебристый и светлый', descKz: 'Қою көк, күміс және ақшыл реңктер', descEn: 'Classic navy, silver mist & warm ivory',
      swatches: ['#1B263E', '#A7A7B9', '#E7E1D8'],
      light: { bg: '#FFFFFF', surf: '#FFFFFF', sec: '#F8F8F8', acc: '#4B5B7D', deep: '#1B263E', txt: '#222222', txtSec: '#777777', brd: '#EAEAEA', btnTxt: '#FFFFFF' },
      dark:  { bg: '#000000', surf: '#101010', sec: '#171717', acc: '#A7A7B9', deep: '#5D78B0', txt: '#FFFFFF', txtSec: '#B8B8B8', brd: '#292929', btnTxt: '#FFFFFF' }
    }
  };

  let selectedColorTheme = normalizeThemeId(
    localStorage.getItem('selectedColorTheme') || localStorage.getItem('grafika_theme_v2') || 'obsidian-gold'
  );
  let colorMode = normalizeColorMode(localStorage.getItem('colorMode') || 'dark');

  function renderThemePreviewCards() {
    const lang = (window.GrafikaI18n && window.GrafikaI18n.getLang) ? window.GrafikaI18n.getLang() : 'ru';
    const activeBadgeTxt = lang === 'en' ? '✓ Active' : lang === 'kz' ? '✓ Белсенді' : '✓ Активна';
    const applyTxt = lang === 'en' ? 'Apply' : lang === 'kz' ? 'Қолдану' : 'Применить';
    const appliedTxt = lang === 'en' ? 'Applied ✓' : lang === 'kz' ? 'Қолданылды ✓' : 'Применена ✓';
    const previewCta = lang === 'en' ? 'Open Lab' : lang === 'kz' ? 'Ашу' : 'Открыть';
    const previewTitle = lang === 'en' ? '3D Projections' : lang === 'kz' ? '3D Проекция' : '3D-Проекции';

    const html = THEME_ORDER.map(id => {
      const meta = THEME_UI_META[id];
      const m = colorMode === 'dark' ? meta.dark : meta.light;
      const isActive = selectedColorTheme === id;
      const dispName = lang === 'en' ? meta.title : lang === 'kz' ? meta.kz : meta.ru;
      const dispDesc = lang === 'en' ? meta.descEn : lang === 'kz' ? meta.descKz : meta.descRu;
      return `
        <div class="theme-preview-card ${isActive ? 'is-active' : ''}" data-theme-card="${id}">
          <div class="tpc-header">
            <div class="tpc-title-group">
              <span class="tpc-code">${meta.code}</span>
              <div class="tpc-name">${dispName}</div>
              <div class="tpc-sub">${dispDesc}</div>
            </div>
            ${isActive ? `<span class="tpc-active-badge">${activeBadgeTxt}</span>` : ''}
          </div>
          <div class="tpc-mockup" style="background:${m.bg};border-color:${m.brd};color:${m.txt};background-image:linear-gradient(to right,${m.brd}55 1px,transparent 1px),linear-gradient(to bottom,${m.brd}55 1px,transparent 1px);background-size:16px 16px;">
            <div class="tpc-mockup-bar" style="border-color:${m.brd};">
              <span class="tpc-mockup-brand" style="color:${m.txt};">
                <span class="tpc-mockup-dot" style="background:${m.acc};"></span>
                GRAFIX LAB
              </span>
              <span class="tpc-mockup-pill" style="background:${m.sec};color:${m.deep};">${colorMode.toUpperCase()}</span>
            </div>
            <div class="tpc-mockup-body">
              <div class="tpc-mockup-card" style="background:${m.surf};border-color:${m.brd};">
                <div>
                  <div class="tpc-mockup-heading" style="color:${m.txt};">${previewTitle}</div>
                  <div class="tpc-mockup-text" style="color:${m.txtSec};">X · Y · Z Studio</div>
                </div>
                <div class="tpc-mockup-actions">
                  <span class="tpc-mockup-btn" style="background:${m.deep};color:${m.btnTxt};">${previewCta}</span>
                  <span class="tpc-mockup-tag" style="background:${m.sec};color:${m.txt};border-color:${m.brd};">3D</span>
                </div>
              </div>
              <div class="tpc-mockup-side" style="background:${m.sec};border-color:${m.brd};">
                <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
                  <polygon points="20,4 35,12 35,28 20,36 5,28 5,12" fill="${m.acc}38" stroke="${m.deep}" stroke-width="1.6"/>
                  <polyline points="5,12 20,20 35,12" fill="none" stroke="${m.deep}" stroke-width="1.4"/>
                  <line x1="20" y1="20" x2="20" y2="36" stroke="${m.deep}" stroke-width="1.4"/>
                </svg>
              </div>
            </div>
          </div>
          <div class="tpc-swatches">
            ${meta.swatches.map(hex => `<span class="tpc-swatch" style="background:${hex}" title="${hex}"></span>`).join('')}
          </div>
          <button type="button" class="tpc-apply-btn" data-apply-theme="${id}" ${isActive ? 'disabled' : ''}>
            ${isActive ? appliedTxt : applyTxt}
          </button>
        </div>
      `;
    }).join('');

    ['modal-theme-cards-root', 'account-appearance-grid'].forEach(rootId => {
      const el = document.getElementById(rootId);
      if (!el) return;
      el.innerHTML = html;
      el.querySelectorAll('[data-apply-theme]').forEach(btn => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.applyTheme, true));
      });
    });
  }

  function getActiveTheme() {
    const base = THEMES[selectedColorTheme] || THEMES['digital-lavender'];
    if (colorMode !== 'dark') return base;
    const dm = (THEME_UI_META[selectedColorTheme] || THEME_UI_META['digital-lavender']).dark;
    return Object.assign({}, base, {
      mode: 'dark',
      canvas: Object.assign({}, base.canvas, {
        meshPrimary: '#636B82',
        meshSecondary: '#4E566B',
        meshAccent: dm.deep,
        meshSelected: dm.deep,
        edgeVisible: '#F3F4F6',
        edgeHidden: '#F59E0B',
        gridLine: 'rgba(255, 255, 255, 0.09)',
        orthoGrid: 'rgba(255, 255, 255, 0.07)',
        axisX: '#F87171',
        axisY: '#34D399',
        axisZ: '#60A5FA',
        dimColor: '#60A5FA',
        paperBg: '#12131A',
        paperGrid: 'rgba(255, 255, 255, 0.08)',
        inkMain: '#F3F4F6',
        inkAccent: dm.deep,
        inkHidden: '#F59E0B',
        inkMuted: '#A1A8B8',
        frameBorder: '#2D3242'
      })
    });
  }

  function syncModeToggleUI() {
    const lang = (window.GrafikaI18n && window.GrafikaI18n.getLang) ? window.GrafikaI18n.getLang() : 'ru';
    const lbl = colorMode === 'dark'
      ? (lang === 'en' ? 'Dark' : lang === 'kz' ? 'Қараңғы' : 'Тёмная')
      : (lang === 'en' ? 'Light' : lang === 'kz' ? 'Ашық' : 'Светлая');
    document.querySelectorAll('[data-toggle-color-mode]').forEach(btn => {
      btn.setAttribute('aria-pressed', colorMode === 'dark' ? 'true' : 'false');
      const txtEl = btn.querySelector('.mode-label-text');
      if (txtEl) txtEl.textContent = lbl;
    });
  }

  function persistThemeSettings() {
    localStorage.setItem('selectedColorTheme', selectedColorTheme);
    localStorage.setItem('grafika_theme_v2', selectedColorTheme);
    localStorage.setItem('colorMode', colorMode);
    if (window.GrafikaAuth && window.GrafikaAuth.getCurrentUser) {
      const u = window.GrafikaAuth.getCurrentUser();
      if (u && (u.selectedColorTheme !== selectedColorTheme || u.colorMode !== colorMode || u.theme !== selectedColorTheme)) {
        u.selectedColorTheme = selectedColorTheme;
        u.theme = selectedColorTheme;
        u.colorMode = colorMode;
        window.GrafikaAuth.saveCurrentUser(u);
      }
    }
  }

  function applyTheme(themeId, announce) {
    const resolvedId = normalizeThemeId(themeId);
    if (!THEMES[resolvedId]) return;
    selectedColorTheme = resolvedId;
    document.documentElement.setAttribute('data-theme', resolvedId);
    document.documentElement.setAttribute('data-mode', colorMode);
    persistThemeSettings();

    document.querySelectorAll('[data-theme-pick]').forEach(btn => {
      const active = normalizeThemeId(btn.dataset.themePick) === resolvedId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    const meta = THEME_UI_META[resolvedId] || THEME_UI_META['digital-lavender'];
    const lang = (window.GrafikaI18n && window.GrafikaI18n.getLang) ? window.GrafikaI18n.getLang() : 'ru';
    const dispLabel = lang === 'en' ? meta.title : lang === 'kz' ? meta.kz : meta.ru;
    document.querySelectorAll('.current-theme-label').forEach(el => {
      el.textContent = dispLabel;
    });

    syncModeToggleUI();
    renderThemePreviewCards();

    window.dispatchEvent(new CustomEvent('grafika:themechange', { detail: getActiveTheme() }));
    renderAlbumView();

    if (announce && window.GrafikaShowToast) {
      const msg = lang === 'en' ? `Palette applied: ${meta.title}` : lang === 'kz' ? `Палитра қолданылды: ${meta.kz}` : `Палитра применена: ${meta.ru}`;
      window.GrafikaShowToast(msg);
    }
  }

  function applyColorMode(mode, announce) {
    colorMode = normalizeColorMode(mode);
    document.documentElement.setAttribute('data-theme', selectedColorTheme);
    document.documentElement.setAttribute('data-mode', colorMode);
    persistThemeSettings();

    syncModeToggleUI();
    renderThemePreviewCards();

    window.dispatchEvent(new CustomEvent('grafika:themechange', { detail: getActiveTheme() }));
    renderAlbumView();

    if (announce && window.GrafikaShowToast) {
      const lang = (window.GrafikaI18n && window.GrafikaI18n.getLang) ? window.GrafikaI18n.getLang() : 'ru';
      const msg = colorMode === 'dark'
        ? (lang === 'en' ? 'Dark mode enabled' : lang === 'kz' ? 'Қараңғы режим қосылды' : 'Включён тёмный режим')
        : (lang === 'en' ? 'Light mode enabled' : lang === 'kz' ? 'Ашық режим қосылды' : 'Включён светлый режим');
      window.GrafikaShowToast(msg);
    }
  }

  function toggleColorMode(announce) {
    applyColorMode(colorMode === 'dark' ? 'light' : 'dark', announce);
  }

  window.addEventListener('grafika:langchange', () => {
    renderThemePreviewCards();
    syncModeToggleUI();
    const meta = THEME_UI_META[selectedColorTheme] || THEME_UI_META['digital-lavender'];
    const lang = (window.GrafikaI18n && window.GrafikaI18n.getLang) ? window.GrafikaI18n.getLang() : 'ru';
    const dispLabel = lang === 'en' ? meta.title : lang === 'kz' ? meta.kz : meta.ru;
    document.querySelectorAll('.current-theme-label').forEach(el => { el.textContent = dispLabel; });
  });

  // ==========================================================================
  // 2. 12 HIGH-PRECISION TECHNICAL DRAWINGS FOR THE ALBUM
  // ==========================================================================
  const ALBUM_PAGES = [
    {
      page: 1,
      code: 'DRAWING 01',
      gost: 'ГОСТ 2.303-68 // ЛИНИИ И СОПРЯЖЕНИЯ',
      title: 'ВНЕШНЕЕ И ВНУТРЕННЕЕ СОПРЯЖЕНИЕ ДУГ',
      level: 'EASY',
      desc: 'Построение плавных переходов (сопряжений) между двумя окружностями заданными радиусами R₁, R₂ и сопрягающей дугой R.',
      dims: 'R₁=28 • R₂=20 • R=42 мм',
      type: 'fillet-sheet'
    },
    {
      page: 2,
      code: 'DRAWING 02',
      gost: 'ГОСТ 2.305-2008 // МЕТОД МОНЖА',
      title: 'КОМПЛЕКСНЫЙ ЭПЮР СТУПЕНЧАТОЙ ОПОРЫ',
      level: 'EASY',
      desc: 'Три проекции (фронтальная V, горизонтальная H, профильная W) с постоянной прямой чертежа под углом 45° и линиями связи.',
      dims: '80 × 60 × 60 мм',
      type: 'epure-model',
      modelIdx: 0
    },
    {
      page: 3,
      code: 'DRAWING 03',
      gost: 'ГОСТ 2.317-2011 // АКСОНОМЕТРИЯ',
      title: 'ИЗОМЕТРИЧЕСКАЯ ПРОЕКЦИЯ ОПОРЫ С ПАЗОМ',
      level: 'MEDIUM',
      desc: 'Прямоугольная изометрия в осях X, Y, Z под углом 120° с выносными размерными линиями и штриховым невидимым контуром.',
      dims: 'Масштаб 1:1 • Изометрия',
      type: 'iso-model',
      modelIdx: 0
    },
    {
      page: 4,
      code: 'DRAWING 04',
      gost: 'ГОСТ 2.305-2008 // ДЕТАЛЬ С ОТВЕРСТИЕМ',
      title: 'КРОНШТЕЙН С Т-ОБРАЗНЫМ ВЫРЕЗОМ И КАНАЛОМ',
      level: 'MEDIUM',
      desc: 'Ортогональные проекции детали с внутренним сквозным призматическим отверстием. Чтение видимых и скрытых штриховых кромок.',
      dims: '100 × 60 × 80 мм',
      type: 'epure-model',
      modelIdx: 1
    },
    {
      page: 5,
      code: 'DRAWING 05',
      gost: 'ГОСТ 2.307-2011 // ТЕЛА ВРАЩЕНИЯ',
      title: 'ЦИЛИНДРИЧЕСКАЯ ВТУЛКА С ОПОРНЫМ ФЛАНЦЕМ',
      level: 'MEDIUM',
      desc: 'Сочетание цилиндрических поверхностей вращения и призматического основания. Нанесение знаков диаметра Ø и осевых штрихпунктирных линий.',
      dims: 'Ø90 × Ø56 × 75 мм',
      type: 'epure-model',
      modelIdx: 2
    },
    {
      page: 6,
      code: 'DRAWING 06',
      gost: 'ГОСТ 2.317-2011 // ОВАЛЫ В ИЗОМЕТРИИ',
      title: 'ПОСТРОЕНИЕ ИЗОМЕТРИЧЕСКОГО ОВАЛА И ЦИЛИНДРА',
      level: 'MEDIUM',
      desc: 'Четырёхцентровой способ вычерчивания эллипса (овала) в изометрическом ромбе со стороной D и построение тела вращения.',
      dims: 'Ø70 × 65 мм • Угол 120°',
      type: 'iso-oval-sheet'
    },
    {
      page: 7,
      code: 'DRAWING 07',
      gost: 'ГОСТ 2.305-2008 // НАКЛОННЫЕ ГРАНИ',
      title: 'НАПРАВЛЯЮЩАЯ СТАНКА С РЕБРОМ ЖЁСТКОСТИ',
      level: 'HARD',
      desc: 'Построение проекций наклонного ребра жёсткости. Анализ проекционного укорочения наклонной грани на горизонтальной и профильной плоскостях.',
      dims: '96 × 64 × 72 мм',
      type: 'epure-model',
      modelIdx: 3
    },
    {
      page: 8,
      code: 'DRAWING 08',
      gost: 'ГОСТ 2.305-2008 // РАЗРЕЗЫ И СЕЧЕНИЯ',
      title: 'ФРОНТАЛЬНЫЙ РАЗРЕЗ КОРПУСА ПОДШИПНИКА А-А',
      level: 'HARD',
      desc: 'Соединение половины вида и половины фронтального разреза со штриховкой металла под углом 45° по ГОСТ 2.306-68.',
      dims: '90 × 90 × 90 мм • Разрез А-А',
      type: 'section-sheet'
    },
    {
      page: 9,
      code: 'DRAWING 09',
      gost: 'ГОСТ 2.317-2011 // ПРОСТРАНСТВЕННЫЙ КАРКАС',
      title: 'КОРПУС С ПЕРЕСЕКАЮЩИМИСЯ СКВОЗНЫМИ ОКНАМИ',
      level: 'HARD',
      desc: 'Аксонометрический чертёж полого корпуса с взаимно перпендикулярными каналами по осям X, Y и вертикальным колодцем Z.',
      dims: '90 × 90 × 90 мм',
      type: 'iso-model',
      modelIdx: 4
    },
    {
      page: 10,
      code: 'DRAWING 10',
      gost: 'ГОСТ 2.307-2011 // РАЗМЕРНЫЕ ЦЕПИ',
      title: 'ПОЛЗУН СТАНКА (КОМПЛЕКСНЫЙ ЧЕРТЁЖ)',
      level: 'HARD',
      desc: 'Комбинированная деталь с направляющим пазом, двухскатной призмой и цилиндрической цапфой. Полная размерная схема.',
      dims: '110 × 75 × 85 мм',
      type: 'epure-model',
      modelIdx: 5
    },
    {
      page: 11,
      code: 'DRAWING 11',
      gost: 'ГОСТ 2.317-2011 // КОМБИНИРОВАННЫЕ ТЕЛА',
      title: 'ИЗОМЕТРИЯ МАШИНОСТРОИТЕЛЬНОГО ПОЛЗУНА',
      level: 'EXPERT',
      desc: 'Наглядное объёмное изображение сложной детали с выявлением видимых и скрытых контуров всех конструктивных элементов.',
      dims: '110 × 75 × 85 мм • М 1:1',
      type: 'iso-model',
      modelIdx: 5
    },
    {
      page: 12,
      code: 'DRAWING 12',
      gost: 'ГОСТ 2.109-73 // СБОРОЧНЫЙ ЧЕРТЁЖ',
      title: 'МНОГОКОМПОНЕНТНЫЙ СБОРОЧНЫЙ УЗЕЛ CAD-MECH-09',
      level: 'EXPERT',
      desc: 'Итоговый сборочный узел лаборатории: базовый корпус, цилиндрическая башня, фланцы, клиновое ребро и направляющий штифт.',
      dims: '150 × 118 × 112 мм • СБ',
      type: 'assembly-sheet'
    }
  ];

  // ==========================================================================
  // 3. SVG TECHNICAL DRAFTING GENERATOR FOR EACH ALBUM PAGE
  // ==========================================================================
  function generateDrawingSVG(pageObj, forZoom) {
    const theme = getActiveTheme().canvas;
    const W = 500;
    const H = 350;
    const ink = theme.inkMain;
    const acc = theme.inkAccent;
    const hid = theme.inkHidden;
    const mut = theme.inkMuted;
    const grid = theme.paperGrid;

    let body = '';

    // Background technical millimeter grid
    for (let x = 20; x < W; x += 20) {
      body += `<line x1="${x}" y1="12" x2="${x}" y2="${H - 12}" stroke="${grid}" stroke-width="0.8"/>`;
    }
    for (let y = 20; y < H; y += 20) {
      body += `<line x1="12" y1="${y}" x2="${W - 12}" y2="${y}" stroke="${grid}" stroke-width="0.8"/>`;
    }

    // Center symmetry axes helper
    const drawCrosshair = (cx, cy, r) => `
      <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${mut}" stroke-width="0.9" stroke-dasharray="10,3,2,3"/>
      <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="${mut}" stroke-width="0.9" stroke-dasharray="10,3,2,3"/>
    `;

    // Dimension arrow helper
    const drawDim = (x1, y1, x2, y2, label, offset) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len * offset;
      const ny = dx / len * offset;
      const ax = x1 + nx, ay = y1 + ny;
      const bx = x2 + nx, by = y2 + ny;
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      return `
        <line x1="${x1}" y1="${y1}" x2="${ax}" y2="${ay}" stroke="${acc}" stroke-width="0.9"/>
        <line x1="${x2}" y1="${y2}" x2="${bx}" y2="${by}" stroke="${acc}" stroke-width="0.9"/>
        <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${acc}" stroke-width="1.1"/>
        <circle cx="${ax}" cy="${ay}" r="2" fill="${acc}"/>
        <circle cx="${bx}" cy="${by}" r="2" fill="${acc}"/>
        <rect x="${mx - 22}" y="${my - 8}" width="44" height="15" rx="3" fill="${theme.paperBg}" stroke="${acc}" stroke-width="0.8"/>
        <text x="${mx}" y="${my + 3}" text-anchor="middle" fill="${ink}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">${label}</text>
      `;
    };

    if (pageObj.type === 'fillet-sheet') {
      const O1 = { x: 165, y: 215, r: 54 };
      const O2 = { x: 345, y: 215, r: 40 };
      const R = 88;
      const rA = O1.r + R;
      const rB = O2.r + R;
      const d = O2.x - O1.x;
      const a = (rA * rA - rB * rB + d * d) / (2 * d);
      const O3 = { x: O1.x + a, y: O1.y - Math.sqrt(Math.max(0, rA * rA - a * a)) };
      const ang1 = Math.atan2(O1.y - O3.y, O1.x - O3.x);
      const ang2 = Math.atan2(O2.y - O3.y, O2.x - O3.x);
      const K1 = { x: O3.x + R * Math.cos(ang1), y: O3.y + R * Math.sin(ang1) };
      const K2 = { x: O3.x + R * Math.cos(ang2), y: O3.y + R * Math.sin(ang2) };

      body += drawCrosshair(O1.x, O1.y, 72);
      body += drawCrosshair(O2.x, O2.y, 58);
      body += `<circle cx="${O1.x}" cy="${O1.y}" r="${O1.r}" fill="none" stroke="${ink}" stroke-width="2.2"/>`;
      body += `<circle cx="${O2.x}" cy="${O2.y}" r="${O2.r}" fill="none" stroke="${ink}" stroke-width="2.2"/>`;
      // Construction rays
      body += `<line x1="${O3.x}" y1="${O3.y}" x2="${O1.x}" y2="${O1.y}" stroke="${hid}" stroke-width="1.1" stroke-dasharray="5,4"/>`;
      body += `<line x1="${O3.x}" y1="${O3.y}" x2="${O2.x}" y2="${O2.y}" stroke="${hid}" stroke-width="1.1" stroke-dasharray="5,4"/>`;
      // Auxiliary arcs
      body += `<circle cx="${O3.x}" cy="${O3.y}" r="3.5" fill="${acc}"/>`;
      body += `<text x="${O3.x}" y="${O3.y - 10}" text-anchor="middle" fill="${acc}" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">O₃ (R₁+R, R₂+R)</text>`;
      // Tangent fillet arc SVG path
      body += `<path d="M ${K2.x.toFixed(1)} ${K2.y.toFixed(1)} A ${R} ${R} 0 0 1 ${K1.x.toFixed(1)} ${K1.y.toFixed(1)}" fill="none" stroke="${acc}" stroke-width="2.8"/>`;
      body += `<circle cx="${K1.x}" cy="${K1.y}" r="3.5" fill="${ink}"/>`;
      body += `<circle cx="${K2.x}" cy="${K2.y}" r="3.5" fill="${ink}"/>`;
      body += `<text x="${K1.x - 16}" y="${K1.y - 6}" fill="${ink}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">K₁</text>`;
      body += `<text x="${K2.x + 8}" y="${K2.y - 6}" fill="${ink}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">K₂</text>`;
      body += drawDim(O1.x, O1.y + 54, O2.x, O2.y + 54, '180 мм', 28);
    } else if (pageObj.type === 'iso-oval-sheet') {
      const cx = 250, cy = 145;
      const R = 54;
      const cos30 = Math.cos(Math.PI / 6);
      const A = { x: cx - R * 2 * cos30, y: cy };
      const C = { x: cx + R * 2 * cos30, y: cy };
      const B = { x: cx, y: cy - R };
      const D = { x: cx, y: cy + R };
      const m1 = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
      const m2 = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };
      const m3 = { x: (A.x + D.x) / 2, y: (A.y + D.y) / 2 };
      const m4 = { x: (D.x + C.x) / 2, y: (D.y + C.y) / 2 };
      const rx = R * Math.sqrt(1.5);
      const ry = R * Math.sqrt(0.5);
      const hCyl = 82;

      // Isometric axes 120 deg
      body += `<line x1="${cx}" y1="30" x2="${cx}" y2="310" stroke="${mut}" stroke-width="1" stroke-dasharray="10,3,2,3"/>`;
      body += `<line x1="${cx - 140 * cos30}" y1="${cy - 70}" x2="${cx + 140 * cos30}" y2="${cy + 70}" stroke="${mut}" stroke-width="1" stroke-dasharray="10,3,2,3"/>`;
      body += `<line x1="${cx + 140 * cos30}" y1="${cy - 70}" x2="${cx - 140 * cos30}" y2="${cy + 70}" stroke="${mut}" stroke-width="1" stroke-dasharray="10,3,2,3"/>`;
      // Isometric rhombus
      body += `<polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y} ${D.x},${D.y}" fill="none" stroke="${hid}" stroke-width="1.2" stroke-dasharray="4,3"/>`;
      // 4-center rays
      body += `<line x1="${D.x}" y1="${D.y}" x2="${m1.x}" y2="${m1.y}" stroke="${acc}" stroke-width="1" stroke-dasharray="3,3"/>`;
      body += `<line x1="${D.x}" y1="${D.y}" x2="${m2.x}" y2="${m2.y}" stroke="${acc}" stroke-width="1" stroke-dasharray="3,3"/>`;
      body += `<line x1="${B.x}" y1="${B.y}" x2="${m3.x}" y2="${m3.y}" stroke="${acc}" stroke-width="1" stroke-dasharray="3,3"/>`;
      body += `<line x1="${B.x}" y1="${B.y}" x2="${m4.x}" y2="${m4.y}" stroke="${acc}" stroke-width="1" stroke-dasharray="3,3"/>`;
      // Top & bottom ellipses + vertical cylinder walls
      body += `<ellipse cx="${cx}" cy="${cy + hCyl}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${hid}" stroke-width="1.3" stroke-dasharray="5,4"/>`;
      body += `<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.3"/>`;
      body += `<ellipse cx="${cx}" cy="${cy}" rx="${(rx * 0.48).toFixed(1)}" ry="${(ry * 0.48).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.8"/>`;
      body += `<path d="M ${(cx - rx).toFixed(1)} ${cy} L ${(cx - rx).toFixed(1)} ${cy + hCyl} A ${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(cx + rx).toFixed(1)} ${cy + hCyl} L ${(cx + rx).toFixed(1)} ${cy}" fill="none" stroke="${ink}" stroke-width="2.3"/>`;
      body += drawDim(cx - rx, cy + hCyl + 18, cx + rx, cy + hCyl + 18, 'Ø70 мм', 24);
    } else if (pageObj.type === 'section-sheet') {
      // Front half-view / half-section A-A with 45-deg hatching
      const cx = 250, cy = 175;
      body += `
        <defs>
          <pattern id="hatch45" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="${acc}" stroke-width="1.1" />
          </pattern>
        </defs>
      `;
      body += drawCrosshair(cx, cy, 135);
      // Left half: external view
      body += `<path d="M ${cx} ${cy - 85} L ${cx - 55} ${cy - 85} L ${cx - 55} ${cy - 30} L ${cx - 110} ${cy - 30} L ${cx - 110} ${cy + 75} L ${cx} ${cy + 75}" fill="none" stroke="${ink}" stroke-width="2.3"/>`;
      body += `<line x1="${cx - 110}" y1="${cy + 35}" x2="${cx}" y2="${cy + 35}" stroke="${ink}" stroke-width="1.6"/>`;
      // Hidden bore in left half
      body += `<line x1="${cx - 32}" y1="${cy - 85}" x2="${cx - 32}" y2="${cy + 75}" stroke="${hid}" stroke-width="1.3" stroke-dasharray="6,4"/>`;
      body += `<line x1="${cx - 82}" y1="${cy + 35}" x2="${cx - 82}" y2="${cy + 75}" stroke="${hid}" stroke-width="1.3" stroke-dasharray="6,4"/>`;

      // Right half: Section A-A with hatching polygons
      body += `<polygon points="${cx + 32},${cy - 85} ${cx + 55},${cy - 85} ${cx + 55},${cy - 30} ${cx + 110},${cy - 30} ${cx + 110},${cy + 35} ${cx + 82},${cy + 35} ${cx + 82},${cy + 75} ${cx + 32},${cy + 75}" fill="url(#hatch45)" stroke="${ink}" stroke-width="2.3"/>`;
      body += `<line x1="${cx}" y1="${cy - 85}" x2="${cx + 32}" y2="${cy - 85}" stroke="${ink}" stroke-width="2.3"/>`;
      body += `<line x1="${cx}" y1="${cy + 75}" x2="${cx + 32}" y2="${cy + 75}" stroke="${ink}" stroke-width="2.3"/>`;
      body += `<line x1="${cx + 82}" y1="${cy + 75}" x2="${cx + 110}" y2="${cy + 75}" stroke="${ink}" stroke-width="2.3"/>`;
      body += `<line x1="${cx + 110}" y1="${cy + 35}" x2="${cx + 110}" y2="${cy + 75}" stroke="${ink}" stroke-width="2.3"/>`;

      body += `<text x="${cx - 65}" y="${cy - 102}" text-anchor="middle" fill="${mut}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">ВИД СПЕРЕДИ</text>`;
      body += `<text x="${cx + 68}" y="${cy - 102}" text-anchor="middle" fill="${acc}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">РАЗРЕЗ А-А (ГОСТ 2.306)</text>`;
      body += drawDim(cx - 110, cy + 75, cx + 110, cy + 75, 'Ø140 мм', 28);
      body += drawDim(cx - 32, cy - 85, cx + 32, cy - 85, 'Ø42', -20);
    } else if (pageObj.type === 'epure-model') {
      // Compute live exact orthographic views (V, H, W) + 45° Monge lines from our 3D model!
      const modelDef = window.GrafikaModels.PROJECTION_MODELS[pageObj.modelIdx || 0];
      const mesh = modelDef.build();
      const ox = 250, oy = 175;
      const sc = 0.88;

      // Monge axes & 45-deg bisector
      body += `<line x1="24" y1="${oy}" x2="${W - 24}" y2="${oy}" stroke="${acc}" stroke-width="1.2"/>`;
      body += `<line x1="${ox}" y1="20" x2="${ox}" y2="${H - 20}" stroke="${acc}" stroke-width="1.2"/>`;
      body += `<line x1="${ox}" y1="${oy}" x2="${ox + 150}" y2="${oy + 150}" stroke="${hid}" stroke-width="1.2"/>`;
      body += `<text x="34" y="34" fill="${acc}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">V (СПЕРЕДИ)</text>`;
      body += `<text x="${W - 95}" y="34" fill="${acc}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">W (СЛЕВА)</text>`;
      body += `<text x="34" y="${H - 22}" fill="${acc}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">H (СВЕРХУ)</text>`;
      body += `<text x="${ox + 128}" y="${oy + 145}" fill="${hid}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">45°</text>`;

      const vCx = ox - 98, vCy = oy - 74;
      const hCx = ox - 98, hCy = oy + 78;
      const wCx = ox + 78, wCy = oy - 74;

      // Bounding projection connection rays
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
      mesh.vertices.forEach(v => {
        minX = Math.min(minX, v[0]); maxX = Math.max(maxX, v[0]);
        minY = Math.min(minY, v[1]); maxY = Math.max(maxY, v[1]);
        minZ = Math.min(minZ, v[2]); maxZ = Math.max(maxZ, v[2]);
      });

      [minX, maxX].forEach(xv => {
        body += `<line x1="${(vCx + xv * sc).toFixed(1)}" y1="${(vCy - minZ * sc).toFixed(1)}" x2="${(hCx + xv * sc).toFixed(1)}" y2="${(hCy + maxY * sc).toFixed(1)}" stroke="${hid}" stroke-width="0.85" stroke-dasharray="3,3"/>`;
      });
      [minZ, maxZ].forEach(zv => {
        body += `<line x1="${(vCx + maxX * sc).toFixed(1)}" y1="${(vCy - zv * sc).toFixed(1)}" x2="${(wCx + maxY * sc).toFixed(1)}" y2="${(wCy - zv * sc).toFixed(1)}" stroke="${hid}" stroke-width="0.85" stroke-dasharray="3,3"/>`;
      });
      [minY, maxY].forEach(yv => {
        const ry = hCy + yv * sc;
        const tx = ox + (ry - oy);
        body += `<polyline points="${(hCx + maxX * sc).toFixed(1)},${ry.toFixed(1)} ${tx.toFixed(1)},${ry.toFixed(1)} ${tx.toFixed(1)},${(wCy - maxZ * sc).toFixed(1)}" fill="none" stroke="${hid}" stroke-width="0.85" stroke-dasharray="3,3"/>`;
      });

      const renderOrthoGroup = (viewType, cx, cy) => {
        const { visibleSegments, hiddenSegments } = window.GrafikaEngine3D.computeOrthoDrawing(mesh, viewType);
        hiddenSegments.forEach(s => {
          body += `<line x1="${(cx + s.u1 * sc).toFixed(1)}" y1="${(cy + s.v1 * sc).toFixed(1)}" x2="${(cx + s.u2 * sc).toFixed(1)}" y2="${(cy + s.v2 * sc).toFixed(1)}" stroke="${hid}" stroke-width="1.3" stroke-dasharray="5,3"/>`;
        });
        visibleSegments.forEach(s => {
          body += `<line x1="${(cx + s.u1 * sc).toFixed(1)}" y1="${(cy + s.v1 * sc).toFixed(1)}" x2="${(cx + s.u2 * sc).toFixed(1)}" y2="${(cy + s.v2 * sc).toFixed(1)}" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>`;
        });
      };

      renderOrthoGroup('front', vCx, vCy);
      renderOrthoGroup('top', hCx, hCy);
      renderOrthoGroup('left', wCx, wCy);
    } else if (pageObj.type === 'iso-model' || pageObj.type === 'assembly-sheet') {
      // Render crisp isometric 3D vector projection of the mesh with shaded faces & hidden dashed edges
      const mesh = pageObj.type === 'assembly-sheet'
        ? window.GrafikaModels.createHeroAssembly()
        : window.GrafikaModels.PROJECTION_MODELS[pageObj.modelIdx || 0].build();

      const cx = 250, cy = 180;
      const yaw = -0.72, pitch = 0.54;
      const sc = pageObj.type === 'assembly-sheet' ? 1.55 : 1.75;

      // Isometric axes
      const orig = window.GrafikaEngine3D.transformPoint([0, 0, 0], yaw, pitch, sc);
      const axList = [
        { lbl: 'X', pt: [88, 0, 0], col: theme.axisX },
        { lbl: 'Y', pt: [0, 88, 0], col: theme.axisY },
        { lbl: 'Z', pt: [0, 0, 82], col: theme.axisZ }
      ];
      axList.forEach(a => {
        const pEnd = window.GrafikaEngine3D.transformPoint(a.pt, yaw, pitch, sc);
        body += `<line x1="${(cx + orig.sx).toFixed(1)}" y1="${(cy + orig.sy).toFixed(1)}" x2="${(cx + pEnd.sx).toFixed(1)}" y2="${(cy + pEnd.sy).toFixed(1)}" stroke="${a.col}" stroke-width="1.2" stroke-dasharray="8,3,2,3"/>`;
        body += `<text x="${(cx + pEnd.sx + 6).toFixed(1)}" y="${(cy + pEnd.sy + 4).toFixed(1)}" fill="${a.col}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">${a.lbl}</text>`;
      });

      // Prepare painter's sorted polygons
      const lightDir = window.GrafikaModels.vecNorm([-0.45, -0.65, 0.62]);
      const cosZ = Math.cos(yaw), sinZ = Math.sin(yaw);
      const cosX = Math.cos(pitch), sinX = Math.sin(pitch);

      const pFaces = mesh.faces.map(f => {
        const pts = f.idx.map(vi => window.GrafikaEngine3D.transformPoint(mesh.vertices[vi], yaw, pitch, sc));
        let avgD = 0;
        pts.forEach(p => { avgD += p.depth; });
        avgD /= pts.length;
        const n = f.normal;
        const y1 = n[0] * sinZ + n[1] * cosZ;
        const nz = y1 * cosX + n[2] * sinX;
        const isFront = nz < 0.02;
        const diff = Math.max(0, window.GrafikaModels.vecDot(n, lightDir));
        return { f, pts, avgD, isFront, diff };
      });

      const sorted = pFaces.slice().sort((a, b) => b.avgD - a.avgD);

      // Hidden crease edges first
      mesh.edges.forEach(e => {
        if (!e.isCrease) return;
        const f0 = pFaces[e.faces[0]];
        const f1 = e.faces[1] !== undefined ? pFaces[e.faces[1]] : null;
        if (!f0.isFront && (!f1 || !f1.isFront)) {
          const pA = window.GrafikaEngine3D.transformPoint(mesh.vertices[e.a], yaw, pitch, sc);
          const pB = window.GrafikaEngine3D.transformPoint(mesh.vertices[e.b], yaw, pitch, sc);
          body += `<line x1="${(cx + pA.sx).toFixed(1)}" y1="${(cy + pA.sy).toFixed(1)}" x2="${(cx + pB.sx).toFixed(1)}" y2="${(cy + pB.sy).toFixed(1)}" stroke="${hid}" stroke-width="1.15" stroke-dasharray="5,4"/>`;
        }
      });

      // Shaded front faces
      sorted.forEach(pf => {
        if (!pf.isFront) return;
        const polyStr = pf.pts.map(p => `${(cx + p.sx).toFixed(1)},${(cy + p.sy).toFixed(1)}`).join(' ');
        const fillOp = (0.14 + pf.diff * 0.22).toFixed(2);
        body += `<polygon points="${polyStr}" fill="${acc}" fill-opacity="${fillOp}" stroke="none"/>`;
      });

      // Visible sharp contour edges
      mesh.edges.forEach(e => {
        if (!e.isCrease) return;
        const f0 = pFaces[e.faces[0]];
        const f1 = e.faces[1] !== undefined ? pFaces[e.faces[1]] : null;
        if (f0.isFront || (f1 && f1.isFront)) {
          const pA = window.GrafikaEngine3D.transformPoint(mesh.vertices[e.a], yaw, pitch, sc);
          const pB = window.GrafikaEngine3D.transformPoint(mesh.vertices[e.b], yaw, pitch, sc);
          body += `<line x1="${(cx + pA.sx).toFixed(1)}" y1="${(cy + pA.sy).toFixed(1)}" x2="${(cx + pB.sx).toFixed(1)}" y2="${(cy + pB.sy).toFixed(1)}" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
        }
      });
    }

    // Progressive stage reveal overlay if user is in step-by-step drafting mode (stages 1..3)
    const stage = forZoom ? 4 : (albumState.buildStage || 4);
    const clipId = `stageClip_${pageObj.page}_${forZoom ? 'z' : 'p'}`;
    const stageWidths = { 1: 165, 2: 315, 3: 425, 4: W };
    const clipW = stageWidths[stage] || W;
    const hideDimStyle = (!albumState.showDims && !forZoom) ? 'opacity:0;' : '';

    return `
      <svg viewBox="0 0 ${W} ${H}" class="sheet-drawing-svg ${forZoom ? 'zoom-svg' : ''}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="${clipId}">
            <rect x="0" y="0" width="${clipW}" height="${H}"/>
          </clipPath>
        </defs>
        <rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="${theme.frameBorder}" stroke-width="1.2"/>
        <g clip-path="url(#${clipId})">${body}</g>
        ${stage < 4 ? `<line x1="${clipW}" y1="10" x2="${clipW}" y2="${H - 10}" stroke="${acc}" stroke-width="1.4" stroke-dasharray="5,4"/>` : ''}
        <g style="${hideDimStyle}"></g>
      </svg>
    `;
  }

  // Generate complete HTML for a single engineering sheet (Header + Drawing + ESKD Title Block Stamp)
  function renderSheetHTML(pageObj) {
    if (!pageObj) {
      return `<div class="album-sheet-inner empty-sheet"></div>`;
    }
    const isBookmarked = albumState.bookmarks.includes(pageObj.page);
    const pageNumStr = String(pageObj.page).padStart(2, '0');
    const totalStr = String(ALBUM_PAGES.length).padStart(2, '0');

    return `
      <div class="album-sheet-inner" data-sheet-page="${pageObj.page}">
        <div class="sheet-frame-outer">
          <!-- Sheet Top Meta Header -->
          <div class="sheet-top-bar">
            <div class="sheet-code-group">
              <span class="sheet-code">${pageObj.code}</span>
              <span class="sheet-gost">${pageObj.gost}</span>
            </div>
            <div class="sheet-actions-group">
              <span class="sheet-level-pill level-${pageObj.level.toLowerCase()}">УРОВЕНЬ: ${pageObj.level}</span>
              <button class="sheet-icon-btn bookmark-toggle-btn ${isBookmarked ? 'active' : ''}" data-bm-page="${pageObj.page}" title="Сохранить лист в закладки">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="${isBookmarked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                </svg>
              </button>
              <button class="sheet-icon-btn zoom-open-btn" data-zoom-page="${pageObj.page}" title="Увеличить чертёж (Zoom)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Sheet Title & Description -->
          <div class="sheet-heading-block">
            <h3 class="sheet-title">${pageObj.title}</h3>
            <p class="sheet-desc">${pageObj.desc}</p>
          </div>

          <!-- Interactive Drawing Vector Canvas (Clickable for Zoom) -->
          <div class="sheet-drawing-stage" data-zoom-page="${pageObj.page}" title="Нажмите для увеличения чертежа">
            ${generateDrawingSVG(pageObj, false)}
            <span class="sheet-zoom-hint">🔍 Нажмите для детального увеличения</span>
          </div>

          <!-- Bottom ESKD Engineering Title Block (Штамп ГОСТ 2.104-2006) -->
          <div class="sheet-eskd-stamp">
            <div class="stamp-cell stamp-inst">
              <span class="stamp-lbl">КАФЕДРА // ЛАБОРАТОРИЯ</span>
              <strong>GRAFIX LAB • ЕСКД</strong>
            </div>
            <div class="stamp-cell stamp-dims">
              <span class="stamp-lbl">ГАБАРИТЫ / ПАРАМЕТРЫ</span>
              <strong>${pageObj.dims}</strong>
            </div>
            <div class="stamp-cell stamp-page">
              <span class="stamp-lbl">ЛИСТ</span>
              <strong>${pageNumStr} / ${totalStr}</strong>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // 4. INTERACTIVE 3D PAGE-FLIP ALBUM CONTROLLER
  // ==========================================================================
  const albumState = {
    mode: 'album', // 'album' (2-page spread) | 'single' (1 page) | 'thumbnails'
    leftPageIdx: 0, // 0, 2, 4, 6, 8, 10 in spread mode; any 0..11 in single mode
    isFlipping: false,
    buildStage: 4, // 1..4 step-by-step construction stage
    showDims: true,
    bookmarks: JSON.parse(localStorage.getItem('grafika_album_bookmarks') || '[1, 4]'),
    onlyBookmarked: false,
    zoomPage: null,
    zoomScale: 1.0,
    zoomPanX: 0,
    zoomPanY: 0,
    isPanning: false,
    panStartX: 0,
    panStartY: 0
  };

  function saveBookmarks() {
    localStorage.setItem('grafika_album_bookmarks', JSON.stringify(albumState.bookmarks));
  }

  function saveLastAlbumPage(idx) {
    const safeIdx = Math.max(0, Math.min(ALBUM_PAGES.length - 1, idx || 0));
    try { localStorage.setItem('grafika_album_last_page', String(safeIdx)); } catch (e) {}
    const u = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (u && u.lastAlbumPage !== safeIdx) {
      u.lastAlbumPage = safeIdx;
      window.GrafikaAuth.saveCurrentUser(u);
    }
    const sel = document.getElementById('album-page-select');
    if (sel) sel.value = String(safeIdx);
  }

  function getFlipDurationMs() {
    const sel = document.getElementById('album-speed-select');
    const val = sel ? parseInt(sel.value, 10) : 780;
    return (val >= 500 && val <= 1200) ? val : 780;
  }

  function isReducedMotionActive() {
    return (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
           document.body.classList.contains('reduced-motion');
  }

  function updateAlbumPaginationReadout() {
    const total = ALBUM_PAGES.length;
    const readout = document.getElementById('album-page-counter');
    const homeBtn = document.getElementById('album-home-btn');
    const edgeLeft = document.getElementById('album-edge-left');
    const edgeRight = document.getElementById('album-edge-right');
    const stackL = document.getElementById('book-stack-left');
    const stackR = document.getElementById('book-stack-right');
    const lang = (window.GrafikaI18n && window.GrafikaI18n.getLang) ? window.GrafikaI18n.getLang() : 'ru';

    let currentStr = '';
    let atStart = false;
    let atEnd = false;

    if (albumState.mode === 'single') {
      const pNum = albumState.leftPageIdx + 1;
      currentStr = lang === 'en' ? `Page ${pNum} of ${total}` : lang === 'kz' ? `${pNum} / ${total} бет` : `Страница ${pNum} из ${total}`;
      atStart = albumState.leftPageIdx <= 0;
      atEnd = albumState.leftPageIdx >= total - 1;
    } else {
      const pLeft = albumState.leftPageIdx + 1;
      const pRight = Math.min(total, albumState.leftPageIdx + 2);
      currentStr = lang === 'en' ? `Pages ${pLeft}–${pRight} of ${total}` : lang === 'kz' ? `${pLeft}–${pRight} / ${total} бет` : `Страницы ${pLeft}–${pRight} из ${total}`;
      atStart = albumState.leftPageIdx <= 0;
      atEnd = albumState.leftPageIdx >= total - 2;
    }

    if (readout) readout.textContent = currentStr;
    if (homeBtn) homeBtn.disabled = atStart || albumState.isFlipping;

    // Show/hide wide side-edge click zones based on book bounds & active flip state
    if (edgeLeft) edgeLeft.classList.toggle('is-hidden', atStart || albumState.isFlipping);
    if (edgeRight) edgeRight.classList.toggle('is-hidden', atEnd || albumState.isFlipping);

    // Dynamic physical page-stack thickness (left grows, right shrinks as you read)
    const ratio = total > 2 ? albumState.leftPageIdx / (total - 2) : 0.5;
    if (stackL) stackL.style.width = `${Math.round(5 + ratio * 11)}px`;
    if (stackR) stackR.style.width = `${Math.round(16 - ratio * 11)}px`;

    const sel = document.getElementById('album-page-select');
    if (sel) sel.value = String(albumState.leftPageIdx);

    // Bookmark count pill
    const bmCount = document.getElementById('album-bm-count');
    if (bmCount) bmCount.textContent = albumState.bookmarks.length;
  }

  function renderAlbumView() {
    const bookSpread = document.getElementById('album-book-spread');
    const singleWrap = document.getElementById('album-single-wrap');
    const thumbWrap = document.getElementById('album-thumbnails-wrap');
    const stageArea = document.getElementById('album-stage-area');
    if (!bookSpread || !singleWrap || !thumbWrap) return;

    // Sync view mode buttons
    document.querySelectorAll('[data-album-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.albumMode === albumState.mode);
    });

    if (albumState.mode === 'thumbnails') {
      if (stageArea) stageArea.style.display = 'none';
      thumbWrap.style.display = 'block';
      renderThumbnailsGrid();
      updateAlbumPaginationReadout();
      return;
    }

    if (stageArea) stageArea.style.display = 'flex';
    thumbWrap.style.display = 'none';

    if (albumState.mode === 'single') {
      bookSpread.style.display = 'none';
      singleWrap.style.display = 'block';
      const pageObj = ALBUM_PAGES[albumState.leftPageIdx];
      singleWrap.innerHTML = `<div class="single-sheet-card">${renderSheetHTML(pageObj)}</div>`;
      bindSheetInteractions(singleWrap);
    } else {
      // Ensure even index for 2-page spread
      if (albumState.leftPageIdx % 2 !== 0) {
        albumState.leftPageIdx = Math.max(0, albumState.leftPageIdx - 1);
      }
      bookSpread.style.display = 'grid';
      singleWrap.style.display = 'none';

      const leftSlot = document.getElementById('album-page-left');
      const rightSlot = document.getElementById('album-page-right');
      const flipLeaf = document.getElementById('album-flip-leaf');

      if (leftSlot) leftSlot.innerHTML = renderSheetHTML(ALBUM_PAGES[albumState.leftPageIdx]);
      if (rightSlot) rightSlot.innerHTML = renderSheetHTML(ALBUM_PAGES[albumState.leftPageIdx + 1]);
      if (flipLeaf && !albumState.isFlipping) {
        flipLeaf.className = 'album-flip-leaf';
        flipLeaf.innerHTML = '';
      }

      bindSheetInteractions(bookSpread);
    }

    updateAlbumPaginationReadout();
  }

  // ==========================================================================
  // 8-STRIP CHAINED 3D CURVED PAPER ENGINE (PIXEL-LOCKED, ZERO BLEED-THROUGH)
  // ==========================================================================
  const NUM_STRIPS = 8;

  function buildCurvedLeafDOM(flipLeaf, dir, frontHTML, backHTML) {
    flipLeaf.innerHTML = '';
    flipLeaf.className = `album-flip-leaf is-active-curved ${dir === 'next' ? 'dir-next' : 'dir-prev'}`;

    const refSlot = document.getElementById(dir === 'next' ? 'album-page-right' : 'album-page-left');
    const pageW = (refSlot && refSlot.offsetWidth > 100) ? refSlot.offsetWidth : (flipLeaf.offsetWidth || 440);
    const stripW = pageW / NUM_STRIPS;

    const strips = [];
    let parent = flipLeaf;

    for (let i = 0; i < NUM_STRIPS; i++) {
      const strip = document.createElement('div');
      strip.className = 'flip-strip';

      const frontOffsetPx = dir === 'next' ? (-i * stripW) : (-(NUM_STRIPS - 1 - i) * stripW);
      const backOffsetPx = dir === 'next' ? (-(NUM_STRIPS - 1 - i) * stripW) : (-i * stripW);

      const frontFace = document.createElement('div');
      frontFace.className = 'flip-strip-face front';
      const frontContent = document.createElement('div');
      frontContent.className = 'flip-strip-content';
      frontContent.style.width = `${pageW}px`;
      frontContent.style.left = `${frontOffsetPx.toFixed(2)}px`;
      frontContent.innerHTML = frontHTML;
      const frontShade = document.createElement('div');
      frontShade.className = 'flip-strip-shade';
      frontFace.appendChild(frontContent);
      frontFace.appendChild(frontShade);

      const backFace = document.createElement('div');
      backFace.className = 'flip-strip-face back';
      const backContent = document.createElement('div');
      backContent.className = 'flip-strip-content';
      backContent.style.width = `${pageW}px`;
      backContent.style.left = `${backOffsetPx.toFixed(2)}px`;
      backContent.innerHTML = backHTML;
      const backShade = document.createElement('div');
      backShade.className = 'flip-strip-shade';
      backFace.appendChild(backContent);
      backFace.appendChild(backShade);

      strip.appendChild(frontFace);
      strip.appendChild(backFace);
      parent.appendChild(strip);

      strips.push({ el: strip, frontShade, backShade });
      parent = strip;
    }
    return strips;
  }

  function applyCurvedLeafPose(strips, castShadowEl, dir, progress, cornerPos, dragYFactor) {
    const p = Math.max(0, Math.min(1, progress));
    const sign = dir === 'next' ? -1 : 1;
    const bell = Math.sin(p * Math.PI); // 0 when flat, 1.0 at mid-turn peak arch
    const cornerSign = cornerPos === 'top' ? 1 : (cornerPos === 'bottom' ? -1 : 0);
    const yPull = (typeof dragYFactor === 'number') ? Math.max(-1, Math.min(1, dragYFactor)) : 0;

    // 8-segment outer-edge-first parabolic paper arch distribution
    const totalDeg = p * 180;
    const earlyPeel = Math.sin(Math.min(1, p * 2.1) * Math.PI);
    const archWeights = [0, 5.0, 7.2, 8.8, 8.8, 7.6, 6.2, 4.8];
    const totalArch = archWeights.reduce((a, b) => a + b, 0) * bell;
    const baseDeg = Math.max(0, Math.min(180, totalDeg - totalArch * 0.72));

    strips.forEach((st, i) => {
      const outerBoost = (i >= 4) ? (earlyPeel * (i - 3) * 1.45) : 0;
      const deg = (i === 0) ? (sign * baseDeg) : (sign * (archWeights[i] * bell + outerBoost));
      const baseTwist = (cornerSign * 1.05 + yPull * 0.9) * sign * bell;
      const twist = (i === 0) ? baseTwist : (baseTwist * 0.22);
      st.el.style.transform = `rotateY(${deg.toFixed(2)}deg) rotateZ(${twist.toFixed(2)}deg)`;

      // Realistic curved paper lighting: spine crease shadow -> specular ridge -> outer soft shadow
      if (i === 0) {
        st.frontShade.style.background = `linear-gradient(${dir === 'next' ? 'to right' : 'to left'}, rgba(0,0,0,${(0.20 * bell).toFixed(3)}), transparent)`;
        st.backShade.style.background = `linear-gradient(${dir === 'next' ? 'to left' : 'to right'}, rgba(0,0,0,${(0.20 * bell).toFixed(3)}), transparent)`;
      } else if (i >= 3 && i <= 5) {
        const spec = (bell * (i === 4 ? 0.24 : 0.14)).toFixed(3);
        st.frontShade.style.background = `rgba(255,255,255,${spec})`;
        st.backShade.style.background = `rgba(255,255,255,${(spec * 0.65).toFixed(3)})`;
      } else {
        const dim = (bell * (0.05 + i * 0.022)).toFixed(3);
        st.frontShade.style.background = `rgba(0,0,0,${dim})`;
        st.backShade.style.background = `rgba(0,0,0,${(dim * 0.9).toFixed(3)})`;
      }
    });

    if (castShadowEl) {
      const shiftPct = dir === 'next' ? (38 - p * 76) : (-38 + p * 76);
      castShadowEl.style.opacity = (bell * 0.92).toFixed(3);
      castShadowEl.style.transform = `translateX(${shiftPct.toFixed(1)}%) scaleX(${(0.32 + bell * 0.56).toFixed(3)})`;
    }
  }

  function animateCurvedFlip(fromP, toP, durationMs, dir, cornerPos, strips, castShadowEl, onDone, fromYFactor) {
    const startTime = performance.now();
    const dur = Math.max(180, durationMs);
    const startY = typeof fromYFactor === 'number' ? fromYFactor : 0;

    function step(now) {
      const rawT = Math.min(1, (now - startTime) / dur);
      const eased = rawT < 0.5
        ? 4 * rawT * rawT * rawT
        : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      const curP = fromP + (toP - fromP) * eased;
      const curY = startY * (1 - eased);
      applyCurvedLeafPose(strips, castShadowEl, dir, curP, cornerPos, curY);
      if (rawT < 1) {
        requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      }
    }
    requestAnimationFrame(step);
  }

  // Physics-inspired 5-Strip Curved 3D Page Flip Animation
  function flipAlbumPage(direction, targetOverrideIdx, cornerPos) {
    if (albumState.isFlipping) return;
    const total = ALBUM_PAGES.length;

    if (albumState.mode === 'thumbnails') {
      albumState.mode = 'album';
      renderAlbumView();
    }

    const durationMs = getFlipDurationMs();

    // In Single Page mode: smooth 3D card turn
    if (albumState.mode === 'single') {
      const nextIdx = (typeof targetOverrideIdx === 'number')
        ? Math.max(0, Math.min(total - 1, targetOverrideIdx))
        : albumState.leftPageIdx + (direction === 'next' ? 1 : -1);
      if (nextIdx < 0 || nextIdx >= total || nextIdx === albumState.leftPageIdx) return;
      if (isReducedMotionActive()) {
        albumState.leftPageIdx = nextIdx;
        saveLastAlbumPage(nextIdx);
        renderAlbumView();
        return;
      }
      const singleWrap = document.getElementById('album-single-wrap');
      albumState.isFlipping = true;
      updateAlbumPaginationReadout();
      if (singleWrap) singleWrap.classList.add(direction === 'next' ? 'single-flip-next' : 'single-flip-prev');
      setTimeout(() => {
        albumState.leftPageIdx = nextIdx;
        saveLastAlbumPage(nextIdx);
        renderAlbumView();
        if (singleWrap) singleWrap.classList.remove('single-flip-next', 'single-flip-prev');
        albumState.isFlipping = false;
        updateAlbumPaginationReadout();
      }, 420);
      return;
    }

    // In 2-Page Spread ALBUM mode: 5-strip curved 3D paper turn
    const step = direction === 'next' ? 2 : -2;
    const targetLeftIdx = (typeof targetOverrideIdx === 'number')
      ? Math.max(0, Math.min(total - 2, targetOverrideIdx % 2 === 0 ? targetOverrideIdx : targetOverrideIdx - 1))
      : albumState.leftPageIdx + step;
    if (targetLeftIdx < 0 || targetLeftIdx >= total || targetLeftIdx === albumState.leftPageIdx) return;

    if (isReducedMotionActive()) {
      albumState.leftPageIdx = targetLeftIdx;
      saveLastAlbumPage(targetLeftIdx);
      renderAlbumView();
      return;
    }

    const leftSlot = document.getElementById('album-page-left');
    const rightSlot = document.getElementById('album-page-right');
    const flipLeaf = document.getElementById('album-flip-leaf');
    const castShadow = document.getElementById('album-cast-shadow');
    if (!leftSlot || !rightSlot || !flipLeaf) return;

    albumState.isFlipping = true;
    updateAlbumPaginationReadout();

    let frontHTML = '';
    let backHTML = '';
    if (direction === 'next') {
      frontHTML = renderSheetHTML(ALBUM_PAGES[albumState.leftPageIdx + 1]);
      backHTML = renderSheetHTML(ALBUM_PAGES[targetLeftIdx]);
      rightSlot.innerHTML = renderSheetHTML(ALBUM_PAGES[targetLeftIdx + 1]);
    } else {
      frontHTML = renderSheetHTML(ALBUM_PAGES[albumState.leftPageIdx]);
      backHTML = renderSheetHTML(ALBUM_PAGES[targetLeftIdx + 1]);
      leftSlot.innerHTML = renderSheetHTML(ALBUM_PAGES[targetLeftIdx]);
    }

    const strips = buildCurvedLeafDOM(flipLeaf, direction, frontHTML, backHTML);
    applyCurvedLeafPose(strips, castShadow, direction, 0, cornerPos || 'bottom');

    animateCurvedFlip(0, 1, durationMs, direction, cornerPos || 'bottom', strips, castShadow, () => {
      albumState.leftPageIdx = targetLeftIdx;
      albumState.isFlipping = false;
      saveLastAlbumPage(targetLeftIdx);
      if (castShadow) { castShadow.style.opacity = '0'; castShadow.style.transform = ''; }
      flipLeaf.className = 'album-flip-leaf';
      flipLeaf.innerHTML = '';
      renderAlbumView();
    });
  }

  function renderThumbnailsGrid() {
    const grid = document.getElementById('album-thumbnails-grid');
    if (!grid) return;

    const list = albumState.onlyBookmarked
      ? ALBUM_PAGES.filter(p => albumState.bookmarks.includes(p.page))
      : ALBUM_PAGES;

    if (list.length === 0) {
      grid.innerHTML = `<div class="thumb-empty-msg">У вас пока нет сохранённых закладок. Нажмите на иконку закладки на любом листе альбома!</div>`;
      return;
    }

    grid.innerHTML = list.map(p => {
      const isCurrent = (albumState.mode === 'single')
        ? (albumState.leftPageIdx === p.page - 1)
        : (p.page - 1 === albumState.leftPageIdx || p.page - 1 === albumState.leftPageIdx + 1);
      const isBm = albumState.bookmarks.includes(p.page);

      return `
        <div class="album-thumb-card ${isCurrent ? 'current' : ''}" data-jump-page="${p.page}">
          <div class="thumb-top">
            <span class="thumb-code">${p.code}</span>
            <span class="thumb-bm ${isBm ? 'active' : ''}">${isBm ? '★ В закладках' : `Лист ${String(p.page).padStart(2, '0')}`}</span>
          </div>
          <div class="thumb-svg-preview">
            ${generateDrawingSVG(p, false)}
          </div>
          <div class="thumb-title">${p.title}</div>
          <div class="thumb-meta">${p.dims}</div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-jump-page]').forEach(card => {
      card.addEventListener('click', () => {
        const pageNum = parseInt(card.dataset.jumpPage, 10);
        jumpToAlbumPage(pageNum);
      });
    });
  }

  function jumpToAlbumPage(pageNum) {
    const idx = Math.max(0, Math.min(ALBUM_PAGES.length - 1, pageNum - 1));
    const targetLeft = idx % 2 === 0 ? idx : idx - 1;
    const wasThumb = albumState.mode === 'thumbnails';
    albumState.mode = 'album';
    if (wasThumb) {
      renderAlbumView();
    }
    if (targetLeft === albumState.leftPageIdx) {
      renderAlbumView();
      return;
    }
    const dir = targetLeft > albumState.leftPageIdx ? 'next' : 'prev';
    flipAlbumPage(dir, targetLeft);
  }

  function bindSheetInteractions(container) {
    container.querySelectorAll('[data-bm-page]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pageNum = parseInt(btn.dataset.bmPage, 10);
        const idx = albumState.bookmarks.indexOf(pageNum);
        if (idx === -1) {
          albumState.bookmarks.push(pageNum);
          btn.classList.add('active', 'bm-pop');
          if (window.GrafikaShowToast) window.GrafikaShowToast(`Лист ${String(pageNum).padStart(2, '0')} добавлен в закладки`);
        } else {
          albumState.bookmarks.splice(idx, 1);
          btn.classList.remove('active');
          if (window.GrafikaShowToast) window.GrafikaShowToast(`Лист ${String(pageNum).padStart(2, '0')} удалён из закладок`);
        }
        saveBookmarks();
        updateAlbumPaginationReadout();
        renderAlbumView();
      });
    });

    container.querySelectorAll('[data-zoom-page]').forEach(el => {
      el.addEventListener('click', () => {
        const pageNum = parseInt(el.dataset.zoomPage, 10);
        openZoomModal(pageNum);
      });
    });
  }

  // ==========================================================================
  // 5B. MULTILINGUAL SYSTEM (RU / KZ / EN) & ROLE SECURITY
  // ==========================================================================
  const I18N_DICT = {
    ru: {
      authSub: 'ИНТЕРАКТИВНАЯ ЛАБОРАТОРИЯ ИНЖЕНЕРНОЙ ГРАФИКИ',
      aboutBtn: 'О проекте',
      helpBtn: 'Помощь',
      heroPill: 'ОБРАЗОВАТЕЛЬНАЯ 3D-ПЛАТФОРМА И ТРЕНАЖЁР ЧЕРЧЕНИЯ',
      heroMotto: 'ВИДИ. ПОСТРОЙ. ПОНИМАЙ.',
      heroQuote: '«Изучай черчение, проекции и изометрию через практику, эксперименты и интерактивные задания».',
      whoAreYou: 'Кто вы?',
      teacherBadge: 'ДЛЯ ПРЕПОДАВАТЕЛЕЙ И КАФЕДР (ЗАЩИЩЁННЫЙ ДОСТУП)',
      teacherTitle: 'Я преподаватель',
      teacherDesc: 'Демонстрируйте 3D-проекции на интерактивной доске, проводите наглядные разборы эпюра Монжа, проверяйте конструкции и управляйте учебными группами.',
      teacherSubmit: 'ВОЙТИ КАК ПРЕПОДАВАТЕЛЬ',
      studentBadge: 'ДЛЯ СТУДЕНТОВ И УЧЕНИКОВ',
      studentTitle: 'Я ученик / студент',
      studentDesc: 'Изучайте проекции в интерактивной 3D-лаборатории, собирайте изометрические конструкции, проходите испытания и прокачивайте дерево инженерных навыков.',
      studentSubmit: 'НАЧАТЬ ОБУЧЕНИЕ В ЛАБОРАТОРИИ',
      nav1: 'Главная',
      nav2: 'Лаборатория проекций',
      nav3: 'Альбом чертежей',
      nav4: 'Изометрия 3D',
      nav5: 'Тренировки',
      nav6: 'Испытания',
      nav7: 'Мой прогресс',
      switchRole: 'Сменить роль',
      ctaStart: 'НАЧАТЬ ОБУЧЕНИЕ',
      ctaAlbum: 'ОТКРЫТЬ АЛЬБОМ ЧЕРТЕЖЕЙ',
      ctaProj: '3D-ЛАБОРАТОРИЯ ПРОЕКЦИЙ'
    },
    kz: {
      authSub: 'ИНЖЕНЕРЛІК ГРАФИКАНЫҢ ИНТЕРАКТИВТІ ЗЕРТХАНАСЫ',
      aboutBtn: 'Жоба туралы',
      helpBtn: 'Көмек',
      heroPill: 'БІЛІМ БЕРУ 3D-ПЛАТФОРМАСЫ ЖӘНЕ СЫЗУ ТРЕНАЖЕРІ',
      heroMotto: 'КӨР. ҚҰРАСТЫР. ТҮСІН.',
      heroQuote: '«Сызуды, проекцияларды және изометрияны тәжірибе мен интерактивті тапсырмалар арқылы үйрен».',
      whoAreYou: 'Сіз кімсіз?',
      teacherBadge: 'ОҚЫТУШЫЛАР МЕН КАФЕДРАЛАР ҮШІН (ҚОРҒАЛҒАН КІРУ)',
      teacherTitle: 'Мен оқытушымын',
      teacherDesc: 'Интерактивті тақтада 3D-проекцияларды көрсетіңіз, Монж эпюрін талдаңыз, құрылымдарды тексеріңіз және оқу топтарын басқарыңыз.',
      teacherSubmit: 'ОҚЫТУШЫ РЕТІНДЕ КІРУ',
      studentBadge: 'СТУДЕНТТЕР МЕН ОҚУШЫЛАР ҮШІН',
      studentTitle: 'Мен оқушымын / студентпін',
      studentDesc: 'Интерактивті 3D-зертханада проекцияларды зерттеңіз, изометриялық фигураларды жинаңыз, сынақтардан өтіп, инженерлік дағдыларды дамытыңыз.',
      studentSubmit: 'ЗЕРТХАНАДА ОҚУДЫ БАСТАУ',
      nav1: 'Басты бет',
      nav2: 'Проекциялар зертханасы',
      nav3: 'Сызбалар альбомы',
      nav4: 'Изометрия 3D',
      nav5: 'Жаттығулар',
      nav6: 'Сынақтар',
      nav7: 'Менің прогресім',
      switchRole: 'Рөлді ауыстыру',
      ctaStart: 'ОҚУДЫ БАСТАУ',
      ctaAlbum: 'СЫЗБАЛАР АЛЬБОМЫН АШУ',
      ctaProj: '3D-ПРОЕКЦИЯЛАР ЗЕРТХАНАСЫ'
    },
    en: {
      authSub: 'INTERACTIVE ENGINEERING GRAPHICS LABORATORY',
      aboutBtn: 'About',
      helpBtn: 'Help',
      heroPill: 'EDUCATIONAL 3D PLATFORM & DRAFTING TRAINER',
      heroMotto: 'SEE. BUILD. UNDERSTAND.',
      heroQuote: '“Master technical drafting, orthographic projections, and isometry through hands-on practice and interactive challenges.”',
      whoAreYou: 'Who are you?',
      teacherBadge: 'FOR INSTRUCTORS & DEPARTMENTS (VERIFIED ACCESS)',
      teacherTitle: 'I am a Teacher',
      teacherDesc: 'Demonstrate 3D projections on an interactive board, explain Monge epures, inspect student constructions, and manage study groups.',
      teacherSubmit: 'ENTER AS TEACHER',
      studentBadge: 'FOR STUDENTS & LEARNERS',
      studentTitle: 'I am a Student',
      studentDesc: 'Explore projections in the interactive 3D lab, build isometric constructions, complete spatial challenges, and level up your skill tree.',
      studentSubmit: 'START LEARNING IN LAB',
      nav1: 'Home',
      nav2: 'Projection Lab',
      nav3: 'Drawing Album',
      nav4: 'Isometry 3D',
      nav5: 'Training',
      nav6: 'Challenges',
      nav7: 'My Progress',
      switchRole: 'Switch Role',
      ctaStart: 'START TRAINING',
      ctaAlbum: 'OPEN DRAWING ALBUM',
      ctaProj: '3D PROJECTION LAB'
    }
  };

  function applyLanguage(lang) {
    const dict = I18N_DICT[lang] || I18N_DICT.ru;
    localStorage.setItem('grafika_lang_v2', lang);

    document.querySelectorAll('.lang-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === lang);
    });

    const setTxt = (sel, txt) => {
      const el = document.querySelector(sel);
      if (el && txt) el.textContent = txt;
    };

    setTxt('.auth-brand .brand-sub', dict.authSub);
    setTxt('#auth-about-btn', dict.aboutBtn);
    setTxt('#auth-help-btn', dict.helpBtn);
    setTxt('.auth-pill-tag', dict.heroPill);
    setTxt('.auth-main-subtitle', dict.heroMotto);
    setTxt('.auth-main-desc', dict.heroQuote);
    setTxt('.auth-who-question', dict.whoAreYou);
    setTxt('#role-card-teacher .role-card-badge', dict.teacherBadge);
    setTxt('#role-card-teacher .role-card-title', dict.teacherTitle);
    setTxt('#role-card-teacher .role-card-desc', dict.teacherDesc);
    setTxt('#form-teacher .role-submit-btn span', dict.teacherSubmit);
    setTxt('#role-card-student .role-card-badge', dict.studentBadge);
    setTxt('#role-card-student .role-card-title', dict.studentTitle);
    setTxt('#role-card-student .role-card-desc', dict.studentDesc);
    setTxt('#form-student .role-submit-btn span', dict.studentSubmit);

    // Main nav items
    const navMap = {
      home: ['01', dict.nav1],
      projection: ['02', dict.nav2],
      album: ['03', dict.nav3],
      builder: ['04', dict.nav4],
      training: ['05', dict.nav5],
      challenges: ['06', dict.nav6],
      progress: ['07', dict.nav7]
    };
    Object.keys(navMap).forEach(key => {
      const btn = document.querySelector(`.main-nav [data-nav="${key}"]`);
      if (btn) {
        btn.innerHTML = `<span class="nav-idx">${navMap[key][0]}</span> ${navMap[key][1]}`;
      }
    });

    setTxt('#switch-role-topbtn', dict.switchRole);
    setTxt('.hero-subtitle', dict.heroMotto);
    setTxt('.hero-cta-row [data-go="training"] span', dict.ctaStart);
    setTxt('.hero-cta-row [data-go="album"] span', dict.ctaAlbum);
    setTxt('.hero-cta-row [data-go="projection"] span', dict.ctaProj);
  }
  function openZoomModal(pageNum) {
    const pageObj = ALBUM_PAGES.find(p => p.page === pageNum);
    if (!pageObj) return;

    albumState.zoomPage = pageObj;
    albumState.zoomScale = 1.0;
    albumState.zoomPanX = 0;
    albumState.zoomPanY = 0;

    const modal = document.getElementById('album-zoom-modal');
    const titleEl = document.getElementById('zoom-sheet-title');
    const metaEl = document.getElementById('zoom-sheet-meta');
    const stageEl = document.getElementById('zoom-canvas-holder');

    if (!modal || !stageEl) return;
    if (titleEl) titleEl.textContent = `${pageObj.code} — ${pageObj.title}`;
    if (metaEl) metaEl.textContent = `${pageObj.gost} • ${pageObj.dims}`;

    stageEl.innerHTML = generateDrawingSVG(pageObj, true);
    applyZoomTransform();
    modal.style.display = 'flex';
  }

  function applyZoomTransform() {
    const holder = document.getElementById('zoom-canvas-holder');
    const pctEl = document.getElementById('zoom-scale-readout');
    if (holder) {
      holder.style.transform = `translate(${albumState.zoomPanX}px, ${albumState.zoomPanY}px) scale(${albumState.zoomScale})`;
    }
    if (pctEl) {
      pctEl.textContent = `${Math.round(albumState.zoomScale * 100)}%`;
    }
  }

  // ==========================================================================
  // 6. INITIALIZATION & EVENT BINDINGS
  // ==========================================================================
  function initAlbumAndThemes() {
    // Apply saved or default palette & color mode immediately (independent axes)
    applyTheme(selectedColorTheme, false);
    applyColorMode(colorMode, false);

    // Bind Light / Dark mode toggle buttons in both topbars
    document.querySelectorAll('[data-toggle-color-mode]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleColorMode(true);
      });
    });

    // Apply saved or default language via centralized GrafikaI18n (RU / KZ / EN)
    const savedLang = localStorage.getItem('grafika_lang_v3') || 'ru';
    if (window.GrafikaI18n) {
      window.GrafikaI18n.setLang(savedLang, false);
    }
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.GrafikaI18n) {
          window.GrafikaI18n.setLang(btn.dataset.lang, true);
        }
      });
    });

    // Step-by-step drafting controls inside Drawing Album
    const stPrev = document.getElementById('album-step-prev');
    const stNext = document.getElementById('album-step-next');
    const stAll = document.getElementById('album-step-all');
    const stDims = document.getElementById('album-dims-toggle');
    const st3d = document.getElementById('album-compare-3d');
    const stLabel = document.getElementById('album-stage-readout');

    function syncStageReadout() {
      const names = { 1: 'Этап 1/4: Оси и база', 2: 'Этап 2/4: Контуры', 3: 'Этап 3/4: Связи и штрихи', 4: 'Этап 4/4: Полный чертёж' };
      if (stLabel) stLabel.textContent = names[albumState.buildStage] || names[4];
      if (stDims) stDims.textContent = albumState.showDims ? 'Скрыть размеры' : 'Показать размеры';
    }
    syncStageReadout();

    if (stPrev) stPrev.addEventListener('click', () => {
      albumState.buildStage = Math.max(1, albumState.buildStage - 1);
      syncStageReadout();
      renderAlbumView();
    });
    if (stNext) stNext.addEventListener('click', () => {
      albumState.buildStage = Math.min(4, albumState.buildStage + 1);
      syncStageReadout();
      renderAlbumView();
    });
    if (stAll) stAll.addEventListener('click', () => {
      albumState.buildStage = 4;
      syncStageReadout();
      renderAlbumView();
    });
    if (stDims) stDims.addEventListener('click', () => {
      albumState.showDims = !albumState.showDims;
      syncStageReadout();
      renderAlbumView();
    });
    if (st3d) st3d.addEventListener('click', () => {
      if (window.GrafikaSwitchView) window.GrafikaSwitchView('projection');
    });

    // Touch-swipe gestures on the Open Book Spread (pointer drag handled cleanly below)
    const spreadEl = document.getElementById('album-book-spread');
    if (spreadEl) {
      let touchStartX = null;
      spreadEl.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      spreadEl.addEventListener('touchend', (e) => {
        if (touchStartX === null || !e.changedTouches) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (dx < -50) flipAlbumPage('next');
        else if (dx > 50) flipAlbumPage('prev');
      }, { passive: true });
    }

    // Keyboard ArrowLeft / ArrowRight page turning when Album view is active
    window.addEventListener('keydown', (e) => {
      const albumSec = document.getElementById('view-album');
      if (!albumSec || !albumSec.classList.contains('active')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        flipAlbumPage('next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        flipAlbumPage('prev');
      }
    });

    // Theme dropdown toggle buttons
    const themeToggleBtns = document.querySelectorAll('.theme-menu-trigger');
    const themePopovers = document.querySelectorAll('.theme-dropdown-menu');

    themeToggleBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const menuId = btn.dataset.targetMenu;
        const menu = document.getElementById(menuId);
        if (menu) {
          const isOpen = menu.classList.contains('open');
          themePopovers.forEach(m => m.classList.remove('open'));
          if (!isOpen) {
            // Auto-flip horizontal alignment if trigger is near the left edge of the viewport
            const rect = btn.getBoundingClientRect();
            if (rect.left < 300) {
              menu.style.left = '0px';
              menu.style.right = 'auto';
            } else {
              menu.style.right = '0px';
              menu.style.left = 'auto';
            }
            menu.classList.add('open');
          }
        }
      });
    });

    document.addEventListener('click', () => {
      themePopovers.forEach(m => m.classList.remove('open'));
    });

    themePopovers.forEach(menu => {
      menu.addEventListener('click', (e) => e.stopPropagation());
    });

    document.querySelectorAll('[data-theme-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.themePick, true);
        themePopovers.forEach(m => m.classList.remove('open'));
      });
    });

    // Album flip arrows
    const prevBtn = document.getElementById('album-prev-btn');
    const nextBtn = document.getElementById('album-next-btn');
    const prevFloat = document.getElementById('album-arrow-left');
    const nextFloat = document.getElementById('album-arrow-right');

    const homeBtn = document.getElementById('album-home-btn');
    if (homeBtn) {
      homeBtn.addEventListener('click', () => {
        if (albumState.leftPageIdx > 0) {
          flipAlbumPage('prev', 0);
        }
      });
    }

    const speedSelect = document.getElementById('album-speed-select');
    if (speedSelect) {
      const savedSpeed = localStorage.getItem('grafika_album_speed');
      if (savedSpeed && ['600', '780', '900'].includes(savedSpeed)) speedSelect.value = savedSpeed;
      speedSelect.addEventListener('change', () => {
        localStorage.setItem('grafika_album_speed', speedSelect.value);
        document.documentElement.style.setProperty('--album-flip-ms', `${speedSelect.value}ms`);
      });
    }

    [prevBtn, prevFloat].forEach(b => {
      if (b) b.addEventListener('click', () => flipAlbumPage('prev'));
    });
    [nextBtn, nextFloat].forEach(b => {
      if (b) b.addEventListener('click', () => flipAlbumPage('next'));
    });

    // Populate Page Selector Dropdown (#album-page-select) with animated 3D jump
    const pageSelect = document.getElementById('album-page-select');
    if (pageSelect) {
      pageSelect.innerHTML = ALBUM_PAGES.map((p, i) => `<option value="${i}">Стр. ${String(i + 1).padStart(2, '0')} — ${p.title}</option>`).join('');
      pageSelect.addEventListener('change', () => {
        const idx = parseInt(pageSelect.value, 10) || 0;
        jumpToAlbumPage(idx + 1);
      });
    }

    // Fullscreen Toggle (#album-fullscreen-btn)
    const fsBtn = document.getElementById('album-fullscreen-btn');
    const albumSec = document.getElementById('view-album');
    if (fsBtn && albumSec) {
      fsBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          if (albumSec.requestFullscreen) albumSec.requestFullscreen().catch(() => {});
          fsBtn.textContent = '✕ ВЫЙТИ';
        } else {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          fsBtn.textContent = '⛶ ЭКРАН';
        }
      });
      document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) fsBtn.textContent = '⛶ ЭКРАН';
      });
    }

    // Wide Side-Edge Single-Click Page Turning (Right Edge -> Forward, Left Edge -> Backward)
    // Center of the page does NOT flip (reserved for reading & zoom).
    const edgeRightEl = document.getElementById('album-edge-right');
    const edgeLeftEl = document.getElementById('album-edge-left');

    function bindSideEdgeZone(edgeEl, dir) {
      if (!edgeEl) return;
      const triggerFlip = (clientY) => {
        if (albumState.isFlipping || albumState.mode !== 'album') return;
        const rect = edgeEl.getBoundingClientRect();
        const relY = rect.height > 0 ? (clientY - rect.top) / rect.height : 0.5;
        const clickPos = relY < 0.35 ? 'top' : (relY > 0.65 ? 'bottom' : 'center');
        flipAlbumPage(dir, undefined, clickPos);
      };

      edgeEl.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerFlip(e.clientY);
      });

      edgeEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerFlip(0);
        }
      });
    }

    bindSideEdgeZone(edgeRightEl, 'next');
    bindSideEdgeZone(edgeLeftEl, 'prev');

    // Restore last opened album page accurately into albumState.leftPageIdx
    const initUser = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    const savedLocalIdx = parseInt(localStorage.getItem('grafika_album_last_page') || '', 10);
    const restoredIdx = (initUser && typeof initUser.lastAlbumPage === 'number' && initUser.lastAlbumPage >= 0)
      ? initUser.lastAlbumPage
      : (!isNaN(savedLocalIdx) ? savedLocalIdx : 0);
    if (restoredIdx > 0 && restoredIdx < ALBUM_PAGES.length) {
      albumState.leftPageIdx = restoredIdx % 2 === 0 ? restoredIdx : restoredIdx - 1;
      if (pageSelect) pageSelect.value = String(albumState.leftPageIdx);
    }

    // Album view mode buttons (ALBUM / SINGLE PAGE / THUMBNAILS)
    document.querySelectorAll('[data-album-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        albumState.mode = btn.dataset.albumMode;
        albumState.onlyBookmarked = false;
        const bmFilterBtn = document.getElementById('album-filter-bookmarks');
        if (bmFilterBtn) bmFilterBtn.classList.remove('active');
        renderAlbumView();
      });
    });

    // Bookmarks filter toggle
    const bmFilterBtn = document.getElementById('album-filter-bookmarks');
    if (bmFilterBtn) {
      bmFilterBtn.addEventListener('click', () => {
        albumState.onlyBookmarked = !albumState.onlyBookmarked;
        bmFilterBtn.classList.toggle('active', albumState.onlyBookmarked);
        if (albumState.onlyBookmarked) {
          albumState.mode = 'thumbnails';
        }
        renderAlbumView();
      });
    }

    // Zoom modal controls
    const zModal = document.getElementById('album-zoom-modal');
    const zClose = document.getElementById('zoom-modal-close');
    const zIn = document.getElementById('zoom-btn-in');
    const zOut = document.getElementById('zoom-btn-out');
    const zReset = document.getElementById('zoom-btn-reset');
    const zViewport = document.getElementById('zoom-pan-viewport');

    if (zClose && zModal) zClose.addEventListener('click', () => { zModal.style.display = 'none'; });
    if (zIn) zIn.addEventListener('click', () => { albumState.zoomScale = Math.min(3.2, albumState.zoomScale + 0.25); applyZoomTransform(); });
    if (zOut) zOut.addEventListener('click', () => { albumState.zoomScale = Math.max(0.6, albumState.zoomScale - 0.25); applyZoomTransform(); });
    if (zReset) zReset.addEventListener('click', () => { albumState.zoomScale = 1.0; albumState.zoomPanX = 0; albumState.zoomPanY = 0; applyZoomTransform(); });

    if (zViewport) {
      zViewport.addEventListener('mousedown', (e) => {
        albumState.isPanning = true;
        albumState.panStartX = e.clientX - albumState.zoomPanX;
        albumState.panStartY = e.clientY - albumState.zoomPanY;
      });
      window.addEventListener('mousemove', (e) => {
        if (!albumState.isPanning) return;
        albumState.zoomPanX = e.clientX - albumState.panStartX;
        albumState.zoomPanY = e.clientY - albumState.panStartY;
        applyZoomTransform();
      });
      window.addEventListener('mouseup', () => {
        albumState.isPanning = false;
      });
      zViewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.15 : -0.15;
        albumState.zoomScale = Math.max(0.6, Math.min(3.2, albumState.zoomScale + delta));
        applyZoomTransform();
      }, { passive: false });
    }

    // Mobile-optimized Album: auto single-page mode, touch swipe page flip, inline zoom & portrait hint
    const mobSpreadEl = document.querySelector('#view-album .album-book-spread');
    if (mobSpreadEl && !mobSpreadEl.dataset.mobileBound) {
      mobSpreadEl.dataset.mobileBound = '1';
      let mobZoom = 1.0;

      const tip = document.createElement('div');
      tip.className = 'album-portrait-tip';
      tip.textContent = '💡 Для крупного просмотра чертежа можно повернуть телефон горизонтально';

      const zoomBar = document.createElement('div');
      zoomBar.className = 'album-mobile-zoom-bar';
      zoomBar.innerHTML = `
        <span style="font-size:11.5px;font-weight:700;">Масштаб чертежа:</span>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="mini-btn" id="alb-mob-zout">−</button>
          <strong id="alb-mob-zval" style="font-size:12px;min-width:40px;text-align:center;">100%</strong>
          <button type="button" class="mini-btn" id="alb-mob-zin">+</button>
          <button type="button" class="mini-btn" id="alb-mob-zreset">1:1</button>
        </div>
      `;
      mobSpreadEl.parentElement.insertBefore(tip, mobSpreadEl);
      mobSpreadEl.parentElement.insertBefore(zoomBar, mobSpreadEl);

      const mobNavRow = document.createElement('div');
      mobNavRow.className = 'album-mobile-nav-row';
      mobNavRow.innerHTML = `
        <button type="button" class="btn-secondary small" id="alb-mob-prev">← Предыдущая</button>
        <button type="button" class="btn-primary small" id="alb-mob-next">Следующая →</button>
      `;
      mobSpreadEl.parentElement.appendChild(mobNavRow);
      mobNavRow.querySelector('#alb-mob-prev')?.addEventListener('click', () => flipAlbumPage(-1));
      mobNavRow.querySelector('#alb-mob-next')?.addEventListener('click', () => flipAlbumPage(1));

      const applyMobZoom = () => {
        const cvs = mobSpreadEl.parentElement.querySelectorAll('.album-page-slot.left-page canvas, #album-single-wrap canvas');
        const lbl = document.getElementById('alb-mob-zval');
        cvs.forEach(cv => {
          cv.style.transformOrigin = 'top center';
          cv.style.transform = mobZoom === 1 ? '' : `scale(${mobZoom})`;
        });
        if (lbl) lbl.textContent = `${Math.round(mobZoom * 100)}%`;
      };
      zoomBar.querySelector('#alb-mob-zin')?.addEventListener('click', () => { mobZoom = Math.min(2.2, Math.round((mobZoom + 0.25) * 100) / 100); applyMobZoom(); });
      zoomBar.querySelector('#alb-mob-zout')?.addEventListener('click', () => { mobZoom = Math.max(0.75, Math.round((mobZoom - 0.25) * 100) / 100); applyMobZoom(); });
      zoomBar.querySelector('#alb-mob-zreset')?.addEventListener('click', () => { mobZoom = 1.0; applyMobZoom(); });

      // Touch swipe left/right to flip album pages on phone
      let touchX = 0, touchY = 0;
      mobSpreadEl.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          touchX = e.touches[0].clientX;
          touchY = e.touches[0].clientY;
        }
      }, { passive: true });
      mobSpreadEl.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchX;
        const dy = e.changedTouches[0].clientY - touchY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          const leftSlot = mobSpreadEl.querySelector('.album-page-slot.left-page');
          if (leftSlot) {
            leftSlot.classList.remove('mob-flipping');
            void leftSlot.offsetWidth;
            leftSlot.classList.add('mob-flipping');
          }
          flipAlbumPage(dx < 0 ? 1 : -1);
        }
      }, { passive: true });

      const syncMobileMode = () => {
        if (window.innerWidth <= 860 && albumState.mode !== 'single') {
          albumState.mode = 'single';
          renderAlbumView();
        }
      };
      syncMobileMode();
      window.addEventListener('resize', syncMobileMode);
    }

    renderAlbumView();
  }

  window.addEventListener('DOMContentLoaded', initAlbumAndThemes);

  return {
    THEMES,
    ALBUM_PAGES,
    getActiveTheme,
    applyTheme,
    applyColorMode,
    toggleColorMode,
    getColorMode: () => colorMode,
    getSelectedColorTheme: () => selectedColorTheme,
    renderAlbumView,
    flipAlbumPage
  };
})();
