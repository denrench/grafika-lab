/* ==========================================================================
   GRAFIX LAB — 3D WORKSHOP CONTROLLER (js/workshop3d.js)
   Top Project Menu, 7 Quick Views, Perspective/Ortho toggle, Camera Pan,
   Left Color-Coded Tool Dock, Right 5-Tab Properties Panel + Scene Settings,
   Ready 3D Models Gallery (5 categories), Interactive Learning Mode (4 steps),
   Per-object Visibility, Confirmed Clear, and Bottom Status Bar.
   ========================================================================== */

window.GrafikaWorkshop3D = (function () {
  'use strict';

  const PROJECT_NAME_KEY = 'grafika_ws_project_name_v1';

  const GALLERY_CATEGORIES = [
    { id: 'all', label: 'Все' },
    { id: 'arch', label: 'Архитектура' },
    { id: 'transport', label: 'Транспорт' },
    { id: 'furniture', label: 'Мебель' },
    { id: 'engineering', label: 'Техника' },
    { id: 'geometry', label: 'Геометрия' }
  ];

  const GALLERY_ITEMS = [
    // Архитектура (5)
    { id: 'arch_house2', cat: 'arch', source: 'studio', name: 'Двухэтажный дом', color: '#3B82F6', ico: '🏠' },
    { id: 'arch_cottage', cat: 'arch', source: 'studio', name: 'Загородный коттедж', color: '#F59E0B', ico: '🏡' },
    { id: 'arch_school', cat: 'arch', source: 'studio', name: 'Школа / колледж', color: '#EF4444', ico: '🏫' },
    { id: 'arch_highrise', cat: 'arch', source: 'studio', name: 'Многоэтажное здание', color: '#0EA5E9', ico: '🏢' },
    { id: 'arch_bridge', cat: 'arch', source: 'studio', name: 'Арочный мост', color: '#6366F1', ico: '🌉' },
    // Транспорт (5)
    { id: 'veh_sedan', cat: 'transport', source: 'studio', name: 'Легковой автомобиль', color: '#2563EB', ico: '🚗' },
    { id: 'veh_sport', cat: 'transport', source: 'studio', name: 'Спортивная машина', color: '#EF4444', ico: '🏎' },
    { id: 'veh_bus', cat: 'transport', source: 'studio', name: 'Автобус', color: '#0EA5E9', ico: '🚌' },
    { id: 'veh_bike', cat: 'transport', source: 'studio', name: 'Велосипед', color: '#10B981', ico: '🚲' },
    { id: 'veh_plane', cat: 'transport', source: 'studio', name: 'Самолёт', color: '#8B5CF6', ico: '✈' },
    // Мебель (5)
    { id: 'furn_desk', cat: 'furniture', source: 'studio', name: 'Стол с ящиками', color: '#C8A165', ico: '🪑' },
    { id: 'furn_chair', cat: 'furniture', source: 'studio', name: 'Стул', color: '#B45309', ico: '🪑' },
    { id: 'furn_wardrobe', cat: 'furniture', source: 'studio', name: 'Шкаф с дверцами', color: '#D97706', ico: '🚪' },
    { id: 'furn_bed', cat: 'furniture', source: 'studio', name: 'Кровать', color: '#6366F1', ico: '🛏' },
    { id: 'furn_sofa', cat: 'furniture', source: 'studio', name: 'Диван', color: '#4F46E5', ico: '🛋' },
    // Техника (5)
    { id: 'eng_gear', cat: 'engineering', source: 'studio', name: 'Шестерня (12 зубьев)', color: '#64748B', ico: '⚙' },
    { id: 'eng_bearing', cat: 'engineering', source: 'studio', name: 'Шарикоподшипник', color: '#0EA5E9', ico: '◎' },
    { id: 'eng_flange', cat: 'engineering', source: 'studio', name: 'Фланец ГОСТ', color: '#475569', ico: '⬡' },
    { id: 'eng_pipes', cat: 'engineering', source: 'studio', name: 'Трубный узел (тройник)', color: '#0284C7', ico: '🔧' },
    { id: 'eng_slotted', cat: 'engineering', source: 'studio', name: 'Деталь с отверстиями', color: '#6366F1', ico: '🔩' },
    // Геометрия (3)
    { id: 'arch', cat: 'geometry', source: 'preset', name: 'Арка с колоннами', color: '#8B5CF6', ico: '🏛' },
    { id: 'tower', cat: 'geometry', source: 'preset', name: 'Узел с тором и втулкой', color: '#10B981', ico: '⬡' },
    { id: 'stepped', cat: 'geometry', source: 'preset', name: 'Ступенчатая база ГОСТ', color: '#F59E0B', ico: '▣' }
  ];

  const LEARNING_MISSIONS = [
    {
      id: 'm1',
      level: 'Шаг 1 / 4',
      title: 'Основы: Куб и цвет',
      desc: 'Добавьте Куб с левой панели, измените его размеры на вкладке «Геометрия» и покрасьте в любимый цвет.',
      tip: 'Совет: выберите цвет в палитре ДО нажатия на фигуру — она сразу появится цветной!',
      actionLabel: 'Добавить куб',
      runAction() { window.GrafikaBuilder3D?.addShape('cube'); }
    },
    {
      id: 'm2',
      level: 'Шаг 2 / 4',
      title: 'Архитектура: 3D-дом',
      desc: 'Откройте готовую модель дома, изучите её составные части в списке объектов и попробуйте скрыть крышу, чтобы заглянуть внутрь.',
      tip: 'Совет: вращайте сцену ЛКМ, а для перемещения камеры зажмите Shift + ЛКМ.',
      actionLabel: 'Загрузить 3D-дом',
      runAction() { loadGalleryItem(GALLERY_ITEMS[0]); }
    },
    {
      id: 'm3',
      level: 'Шаг 3 / 4',
      title: 'Транспорт: Автомобиль',
      desc: 'Загрузите легковой автомобиль, переключитесь на вид «Спереди» и «Сбоку», перекрасьте кузов в спортивный красный или металлик.',
      tip: 'Совет: на вкладке «Цвет и материал» выберите материал «Глянцевый» или «Стекло» для окон.',
      actionLabel: 'Загрузить авто',
      runAction() { loadGalleryItem(GALLERY_ITEMS[5]); }
    },
    {
      id: 'm4',
      level: 'Шаг 4 / 4',
      title: 'Сложная деталь: Отверстие (CSG)',
      desc: 'Создайте Куб и Цилиндр в центре (Z=0), выделите оба объекта в списке и нажмите «Вычесть (A − B)», чтобы получить настоящее сквозное отверстие!',
      tip: 'Совет: включите «Линейку» или «Проекции» в верхней панели, чтобы проверить чертёж детали.',
      actionLabel: 'Загрузить деталь с пазами',
      runAction() { loadGalleryItem(GALLERY_ITEMS[19]); }
    }
  ];

  const wsState = {
    activeTool: 'select',
    activePropTab: 'obj',
    galleryCat: 'all',
    learningOn: false,
    missionIdx: 0,
    camNavMode: 'orbit',
    isPanning: false,
    panStartX: 0,
    panStartY: 0,
    initialized: false
  };

  function tr(text) {
    return (window.GrafikaI18n && window.GrafikaI18n.tr) ? window.GrafikaI18n.tr(text) : text;
  }

  function notify(msg) {
    if (typeof window.showToast === 'function') window.showToast(tr(msg));
  }

  function loadGalleryItem(item) {
    if (!item || !window.GrafikaBuilder3D) return;
    if (item.source === 'preset') {
      window.GrafikaBuilder3D.loadPreset(item.id, true);
    } else if (window.GrafikaModelsStudio) {
      const items = window.GrafikaModelsStudio.toBuilderItems(item.id);
      window.GrafikaBuilder3D.loadExternalAssembly(items, item.name);
    }
    const modal = document.getElementById('ws-models-modal');
    if (modal) modal.style.display = 'none';
  }

  function setPropTab(tabId) {
    wsState.activePropTab = tabId;
    document.querySelectorAll('[data-ws-ptab]').forEach(b => {
      b.classList.toggle('active', b.dataset.wsPtab === tabId);
    });
    document.querySelectorAll('[data-ws-pane]').forEach(p => {
      p.style.display = p.dataset.wsPane === tabId ? 'block' : 'none';
    });
  }

  function setActiveTool(toolId) {
    wsState.activeTool = toolId;
    document.querySelectorAll('[data-ws-tool]').forEach(b => {
      b.classList.toggle('active', b.dataset.wsTool === toolId);
    });
    const labels = {
      select: 'Выделение',
      move: 'Перемещение (Положение)',
      rotate: 'Вращение (Положение)',
      scale: 'Масштаб (Геометрия)',
      measure: 'Измерение расстояния (выберите 2 объекта)'
    };
    const lblEl = document.getElementById('ws-status-tool');
    if (lblEl) lblEl.textContent = labels[toolId] || toolId;

    const bState = window.GrafikaBuilder3D?.state;
    if (bState) {
      bState.measureMode = (toolId === 'measure');
      if (toolId === 'move' || toolId === 'rotate') setPropTab('pos');
      else if (toolId === 'scale') setPropTab('geom');
      window.GrafikaBuilder3D.renderAll();
    }
  }

  function setCameraView(view) {
    const bState = window.GrafikaBuilder3D?.state;
    if (!bState) return;
    bState.panX = 0; bState.panY = 0;
    if (view === 'iso') { bState.yaw = -0.785; bState.pitch = 0.55; }
    else if (view === 'front') { bState.yaw = 0; bState.pitch = 0; }
    else if (view === 'back') { bState.yaw = Math.PI; bState.pitch = 0; }
    else if (view === 'left') { bState.yaw = -Math.PI / 2; bState.pitch = 0; }
    else if (view === 'right') { bState.yaw = Math.PI / 2; bState.pitch = 0; }
    else if (view === 'top') { bState.yaw = 0; bState.pitch = Math.PI / 2; }
    else if (view === 'bottom') { bState.yaw = 0; bState.pitch = -Math.PI / 2; }
    document.querySelectorAll('[data-ws-cam]').forEach(b => b.classList.toggle('active', b.dataset.wsCam === view));
    window.GrafikaBuilder3D.renderAll();
  }

  function renderGallery() {
    const tabs = document.getElementById('ws-gallery-tabs');
    const grid = document.getElementById('ws-gallery-grid');
    if (!grid) return;

    if (tabs && !tabs.dataset.bound) {
      tabs.innerHTML = GALLERY_CATEGORIES.map(c => {
        const cnt = c.id === 'all' ? GALLERY_ITEMS.length : GALLERY_ITEMS.filter(x => x.cat === c.id).length;
        return `<button type="button" class="b-cat-tab ${c.id === wsState.galleryCat ? 'active' : ''}" data-ws-gcat="${c.id}">${c.label} <span>${cnt}</span></button>`;
      }).join('');
      tabs.querySelectorAll('[data-ws-gcat]').forEach(btn => {
        btn.addEventListener('click', () => {
          wsState.galleryCat = btn.dataset.wsGcat;
          tabs.querySelectorAll('[data-ws-gcat]').forEach(b => b.classList.toggle('active', b.dataset.wsGcat === wsState.galleryCat));
          renderGallery();
        });
      });
      tabs.dataset.bound = '1';
    }

    const list = wsState.galleryCat === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter(x => x.cat === wsState.galleryCat);

    grid.innerHTML = list.map(it => `
      <button type="button" class="ws-gal-card" data-ws-load-gal="${it.id}">
        <span class="ws-gal-thumb" style="background:color-mix(in srgb, ${it.color} 16%, var(--surface-secondary)); color:${it.color}; border-color:color-mix(in srgb, ${it.color} 35%, transparent);">${it.ico}</span>
        <span class="ws-gal-name">${it.name}</span>
      </button>
    `).join('');

    grid.querySelectorAll('[data-ws-load-gal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const found = GALLERY_ITEMS.find(x => x.id === btn.dataset.wsLoadGal);
        if (found) loadGalleryItem(found);
      });
    });
  }

  function renderLearningBar() {
    const bar = document.getElementById('ws-learning-bar');
    if (!bar) return;
    bar.style.display = wsState.learningOn ? 'flex' : 'none';
    if (!wsState.learningOn) return;
    const m = LEARNING_MISSIONS[wsState.missionIdx] || LEARNING_MISSIONS[0];
    bar.innerHTML = `
      <div class="ws-learn-info">
        <span class="ws-learn-badge">🎓 ${m.level}</span>
        <strong>${m.title}</strong>
        <span class="ws-learn-desc">${m.desc}</span>
        <em class="ws-learn-tip">${m.tip}</em>
      </div>
      <div class="ws-learn-actions">
        <button type="button" class="btn-primary small" data-ws-learn="do">${m.actionLabel}</button>
        <button type="button" class="btn-secondary small" data-ws-learn="next">Следующее →</button>
        <button type="button" class="mini-btn" data-ws-learn="close" title="Скрыть обучение">✕</button>
      </div>
    `;
  }

  function onRender(bState) {
    if (!bState) return;
    // Update bottom status bar
    const sel = bState.items.filter(it => bState.selectedIds.includes(it.id));
    const coordsEl = document.getElementById('ws-status-coords');
    if (coordsEl) {
      if (sel.length === 1) coordsEl.textContent = `X: ${sel[0].gx} • Y: ${sel[0].gy} • Z: ${sel[0].gz}`;
      else if (sel.length > 1) coordsEl.textContent = `Выбрано объектов: ${sel.length}`;
      else coordsEl.textContent = 'X: 0 • Y: 0 • Z: 0';
    }
    const zoomEl = document.getElementById('ws-status-zoom');
    const qZoomEl = document.getElementById('ws-quick-zoom-val');
    const zoomTxt = `${Math.round((bState.scale / 1.75) * 100)}%`;
    if (zoomEl) zoomEl.textContent = zoomTxt;
    if (qZoomEl) qZoomEl.textContent = zoomTxt;
    const cntEl = document.getElementById('ws-status-count');
    if (cntEl) cntEl.textContent = `${bState.items.length} объ.`;
    const projEl = document.getElementById('ws-status-proj');
    if (projEl) projEl.textContent = (bState.projection || 'persp') === 'persp' ? 'Перспектива' : 'Ортогональ';

    // Show Scene Settings when nothing is selected; show Object Tabs when selected
    const sceneBox = document.getElementById('ws-scene-settings');
    const objTabsBox = document.getElementById('ws-obj-tabs-wrap');
    if (sceneBox) sceneBox.style.display = sel.length ? 'none' : 'block';
    if (objTabsBox) objTabsBox.style.display = sel.length ? 'block' : 'none';

    // Update Object Type readout
    const typeEl = document.getElementById('ws-obj-type');
    if (typeEl && sel.length) {
      const def = window.GrafikaBuilder3D.SHAPE_CATALOG.find(s => s.id === sel[0].type);
      typeEl.textContent = def ? def.name : (sel[0].type === 'csg' ? 'Составное 3D-тело' : sel[0].type);
    }

    // Add per-object Eye visibility button to every outliner row
    document.querySelectorAll('#b-scene-outliner .b-outliner-row').forEach(row => {
      if (row.querySelector('.ws-eye-btn')) return;
      const id = parseInt(row.dataset.olId, 10);
      const item = bState.items.find(i => i.id === id);
      if (!item) return;
      const eye = document.createElement('button');
      eye.type = 'button';
      eye.className = 'ws-eye-btn';
      eye.title = item.hidden ? 'Показать объект' : 'Скрыть объект';
      eye.textContent = item.hidden ? '🙈' : '👁';
      if (item.hidden) row.style.opacity = '0.48';
      row.appendChild(eye);
    });
  }

  function bindWorkshopEvents() {
    // Editable Project Name
    const nameInp = document.getElementById('ws-project-name');
    if (nameInp) {
      try {
        const savedName = localStorage.getItem(PROJECT_NAME_KEY);
        if (savedName) nameInp.value = savedName;
      } catch (e) {}
      nameInp.addEventListener('change', () => {
        const v = nameInp.value.trim() || 'Мой 3D-проект';
        nameInp.value = v;
        try { localStorage.setItem(PROJECT_NAME_KEY, v); } catch (e) {}
        const saveInp = document.getElementById('b-save-name-input');
        if (saveInp && !saveInp.value) saveInp.value = v;
      });
    }

    // New Project (with confirmation if scene non-empty)
    document.getElementById('ws-new-project')?.addEventListener('click', () => {
      const bState = window.GrafikaBuilder3D?.state;
      if (bState && bState.items.length > 0 && !window.confirm(tr('Создать новый пустой проект? Текущая сцена будет очищена.'))) {
        return;
      }
      document.getElementById('b-clear')?.click();
      if (nameInp) {
        nameInp.value = tr('Новый 3D-проект');
        try { localStorage.setItem(PROJECT_NAME_KEY, nameInp.value); } catch (e) {}
      }
    });

    // Confirmed Clear button
    document.getElementById('ws-clear-confirm')?.addEventListener('click', () => {
      const bState = window.GrafikaBuilder3D?.state;
      if (!bState || bState.items.length === 0) return;
      if (window.confirm(tr('Очистить всю 3D-сцену?'))) {
        document.getElementById('b-clear')?.click();
      }
    });

    // Top quick Save button
    document.getElementById('ws-top-save')?.addEventListener('click', () => {
      const saveInp = document.getElementById('b-save-name-input');
      if (saveInp && nameInp && !saveInp.value.trim()) saveInp.value = nameInp.value.trim();
      window.GrafikaBuilder3D?.saveConstruction();
    });

    // Perspective / Orthographic toggle
    document.getElementById('ws-toggle-persp')?.addEventListener('click', () => {
      const bState = window.GrafikaBuilder3D?.state;
      if (!bState) return;
      bState.projection = (bState.projection || 'persp') === 'persp' ? 'ortho' : 'persp';
      const btn = document.getElementById('ws-toggle-persp');
      if (btn) btn.textContent = bState.projection === 'persp' ? '◫ Перспектива' : '⊞ Ортогональ';
      window.GrafikaBuilder3D.renderAll();
    });

    // Ruler / 3D Dimensions toggle
    document.getElementById('ws-tool-ruler')?.addEventListener('click', () => {
      const bState = window.GrafikaBuilder3D?.state;
      if (!bState) return;
      bState.showDimensions = !bState.showDimensions;
      document.getElementById('ws-tool-ruler')?.classList.toggle('active', bState.showDimensions);
      window.GrafikaBuilder3D.renderAll();
      notify(bState.showDimensions ? '3D-линейка и габариты ВКЛ' : '3D-линейка ВЫКЛ');
    });

    // Quick Camera Views (7 views)
    document.querySelectorAll('[data-ws-cam]').forEach(btn => {
      btn.addEventListener('click', () => setCameraView(btn.dataset.wsCam));
    });

    // Left Tool Dock mode buttons
    document.querySelectorAll('[data-ws-tool]').forEach(btn => {
      btn.addEventListener('click', () => setActiveTool(btn.dataset.wsTool));
    });

    // Left Tool Dock direct add-shape buttons
    document.querySelectorAll('[data-ws-add]').forEach(btn => {
      btn.addEventListener('click', () => window.GrafikaBuilder3D?.addShape(btn.dataset.wsAdd));
    });

    // Toggle full 48-shape library drawer
    document.getElementById('ws-toggle-all-shapes')?.addEventListener('click', () => {
      const box = document.getElementById('ws-all-shapes-drawer');
      if (!box) return;
      const open = box.style.display !== 'none';
      box.style.display = open ? 'none' : 'block';
    });

    // Toggle live projections panel
    document.getElementById('ws-toggle-ortho-panel')?.addEventListener('click', () => {
      const row = document.getElementById('ws-bottom-projections');
      if (!row) return;
      const open = row.style.display !== 'none';
      row.style.display = open ? 'none' : 'grid';
      document.getElementById('ws-toggle-ortho-panel')?.classList.toggle('active', !open);
      window.GrafikaBuilder3D?.renderAll();
    });

    // Delegated click handler on #view-builder for menus, commands, 5 property tabs, outliner eye, and learning controls
    const closeAllMenus = () => {
      document.querySelectorAll('.ws-dropdown.open').forEach(d => d.classList.remove('open'));
      document.querySelectorAll('.ws-menu-trigger.active').forEach(t => t.classList.remove('active'));
    };

    const runMenuCommand = (cmd) => {
      closeAllMenus();
      const bState = window.GrafikaBuilder3D?.state;
      if (cmd === 'new') document.getElementById('ws-new-project')?.click();
      else if (cmd === 'open') {
        const m = document.getElementById('ws-open-project-modal');
        if (m) m.style.display = 'flex';
      } else if (cmd === 'save') document.getElementById('ws-top-save')?.click();
      else if (cmd === 'gallery') document.getElementById('ws-open-models-gallery')?.click();
      else if (cmd === 'clear') document.getElementById('ws-clear-confirm')?.click();
      else if (cmd === 'undo') document.getElementById('b-undo')?.click();
      else if (cmd === 'redo') document.getElementById('b-redo')?.click();
      else if (cmd === 'dup') document.getElementById('builder-dup-part')?.click();
      else if (cmd === 'del') document.getElementById('builder-delete-part')?.click();
      else if (cmd === 'sel_all' && bState) { bState.selectedIds = bState.items.map(i => i.id); window.GrafikaBuilder3D.renderAll(); }
      else if (cmd === 'sel_none' && bState) { bState.selectedIds = []; window.GrafikaBuilder3D.renderAll(); }
      else if (cmd === 'group') window.GrafikaBuilder3D?.groupSelected();
      else if (cmd === 'ungroup') window.GrafikaBuilder3D?.ungroupSelected();
      else if (cmd === 'align_floor') document.querySelector('[data-align="floor"]')?.click();
      else if (cmd === 'align_center') document.querySelector('[data-align="center_xy"]')?.click();
      else if (cmd === 'align_snap') document.querySelector('[data-align="snap"]')?.click();
      else if (cmd === 'shapes') {
        const m = document.getElementById('ws-shapes-modal');
        if (m) m.style.display = 'flex';
      } else if (cmd === 'csg_union') window.GrafikaBuilder3D?.applyBooleanOp('union');
      else if (cmd === 'csg_sub') window.GrafikaBuilder3D?.applyBooleanOp('subtract');
      else if (cmd === 'csg_inter') window.GrafikaBuilder3D?.applyBooleanOp('intersect');
      else if (cmd.startsWith('cam_')) setCameraView(cmd.replace('cam_', ''));
      else if (cmd === 'persp') document.getElementById('ws-toggle-persp')?.click();
      else if (cmd === 'wire') document.getElementById('b-wire-toggle')?.click();
      else if (cmd === 'ortho_panel') document.getElementById('ws-toggle-ortho-panel')?.click();
      else if (cmd === 'ruler') document.getElementById('ws-tool-ruler')?.click();
      else if (cmd === 'toggle_grid' && bState) { bState.showGrid = !bState.showGrid; window.GrafikaBuilder3D.renderAll(); }
      else if (cmd === 'toggle_axes' && bState) { bState.showAxes = !(bState.showAxes !== false); window.GrafikaBuilder3D.renderAll(); }
      else if (cmd === 'learning') document.getElementById('ws-toggle-learning')?.click();
      else if (cmd === 'reset_cam') {
        if (bState) { bState.panX = 0; bState.panY = 0; bState.scale = 1.75; }
        setCameraView('iso');
      }
    };

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.ws-menu-item')) closeAllMenus();
    });

    // Quick Zoom, Fit-to-Screen, Camera Orbit/Pan/Home, Fullscreen & Modals
    const syncCanvasSize = () => {
      const view = document.getElementById('view-builder');
      const stage = document.getElementById('ws-canvas-stage');
      const cv = document.getElementById('builder-canvas');
      if (!stage || !cv) return;
      if (view && view.classList.contains('active') && window.innerWidth > 960 && !document.fullscreenElement && !view.classList.contains('ws-pseudo-fullscreen')) {
        const topbar = document.getElementById('main-topbar');
        const topH = topbar ? Math.ceil(topbar.getBoundingClientRect().bottom) : 70;
        const availH = Math.max(480, window.innerHeight - topH - 14);
        view.style.height = `${availH}px`;
      } else if (view && window.innerWidth <= 960) {
        view.style.height = '';
      }
      const rect = stage.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 120) return;
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        window.GrafikaBuilder3D?.renderAll();
      }
    };

    const fitToScreen = () => {
      const bState = window.GrafikaBuilder3D?.state;
      const cv = document.getElementById('builder-canvas');
      if (!bState || !cv) return;
      bState.panX = 0;
      bState.panY = 0;
      const verts = bState.combinedMesh?.vertices;
      if (verts && verts.length > 0) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (let i = 0; i < verts.length; i++) {
          const v = verts[i];
          if (v[0] < minX) minX = v[0];
          if (v[0] > maxX) maxX = v[0];
          if (v[1] < minY) minY = v[1];
          if (v[1] > maxY) maxY = v[1];
          if (v[2] < minZ) minZ = v[2];
          if (v[2] > maxZ) maxZ = v[2];
        }
        const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 28);
        const targetPx = Math.min(cv.width, cv.height) * 0.56;
        bState.scale = Math.max(0.75, Math.min(3.4, Math.round((targetPx / (span * 1.15)) * 100) / 100));
      } else {
        bState.scale = 1.75;
      }
      window.GrafikaBuilder3D.renderAll();
      notify('Объект вписан в рабочую область');
    };

    const setCamNavMode = (mode) => {
      wsState.camNavMode = mode;
      document.getElementById('ws-cam-orbit-mode')?.classList.toggle('active', mode === 'orbit');
      document.getElementById('ws-cam-pan-mode')?.classList.toggle('active', mode === 'pan');
      const cv = document.getElementById('builder-canvas');
      if (cv) cv.style.cursor = mode === 'pan' ? 'grab' : 'default';
    };

    const updateFullscreenBtn = () => {
      const btn = document.getElementById('ws-fullscreen-btn');
      const view = document.getElementById('view-builder');
      const active = Boolean(document.fullscreenElement) || Boolean(view?.classList.contains('ws-pseudo-fullscreen'));
      if (btn) {
        btn.textContent = active ? '✕ Выйти' : '⛶ На весь экран';
        btn.classList.toggle('active', active);
      }
      setTimeout(syncCanvasSize, 60);
    };

    document.getElementById('ws-fullscreen-btn')?.addEventListener('click', () => {
      const view = document.getElementById('view-builder');
      if (!view) return;
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {
          view.classList.remove('ws-pseudo-fullscreen');
          updateFullscreenBtn();
        });
      } else if (view.classList.contains('ws-pseudo-fullscreen')) {
        view.classList.remove('ws-pseudo-fullscreen');
        updateFullscreenBtn();
      } else if (view.requestFullscreen) {
        view.requestFullscreen().catch(() => {
          view.classList.toggle('ws-pseudo-fullscreen');
          updateFullscreenBtn();
        });
      } else {
        view.classList.toggle('ws-pseudo-fullscreen');
        updateFullscreenBtn();
      }
    });
    document.addEventListener('fullscreenchange', updateFullscreenBtn);

    document.getElementById('ws-zoom-in')?.addEventListener('click', () => {
      const bState = window.GrafikaBuilder3D?.state;
      if (!bState) return;
      bState.scale = Math.min(3.4, Math.round(bState.scale * 1.15 * 100) / 100);
      window.GrafikaBuilder3D.renderAll();
    });
    document.getElementById('ws-zoom-out')?.addEventListener('click', () => {
      const bState = window.GrafikaBuilder3D?.state;
      if (!bState) return;
      bState.scale = Math.max(0.75, Math.round(bState.scale * 0.87 * 100) / 100);
      window.GrafikaBuilder3D.renderAll();
    });
    document.getElementById('ws-zoom-reset')?.addEventListener('click', () => {
      const bState = window.GrafikaBuilder3D?.state;
      if (!bState) return;
      bState.scale = 1.75;
      window.GrafikaBuilder3D.renderAll();
      notify('Масштаб сброшен: 100%');
    });
    document.getElementById('ws-fit-screen')?.addEventListener('click', fitToScreen);
    document.getElementById('ws-cam-orbit-mode')?.addEventListener('click', () => setCamNavMode('orbit'));
    document.getElementById('ws-cam-pan-mode')?.addEventListener('click', () => setCamNavMode('pan'));
    document.getElementById('ws-cam-home')?.addEventListener('click', () => {
      const bState = window.GrafikaBuilder3D?.state;
      if (bState) { bState.panX = 0; bState.panY = 0; bState.scale = 1.75; }
      setCameraView('iso');
      notify('Камера возвращена в исходное положение');
    });

    // Dynamic full-viewport canvas sizing
    const stageEl = document.getElementById('ws-canvas-stage');
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncCanvasSize());
      ro.observe(stageEl);
    }
    window.addEventListener('resize', syncCanvasSize);
    const builderSection = document.getElementById('view-builder');
    if (builderSection && typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => {
        if (builderSection.classList.contains('active')) {
          setTimeout(syncCanvasSize, 40);
        }
      });
      mo.observe(builderSection, { attributes: true, attributeFilter: ['class'] });
    }
    setTimeout(syncCanvasSize, 80);

    document.getElementById('ws-open-project-btn')?.addEventListener('click', () => runMenuCommand('open'));
    document.getElementById('ws-open-project-close')?.addEventListener('click', () => {
      const m = document.getElementById('ws-open-project-modal');
      if (m) m.style.display = 'none';
    });
    document.getElementById('ws-open-shapes-modal')?.addEventListener('click', () => runMenuCommand('shapes'));
    document.getElementById('ws-shapes-modal-close')?.addEventListener('click', () => {
      const m = document.getElementById('ws-shapes-modal');
      if (m) m.style.display = 'none';
    });

    const viewEl = document.getElementById('view-builder');
    if (viewEl && !viewEl.dataset.wsDelegated) {
      viewEl.dataset.wsDelegated = '1';
      viewEl.addEventListener('click', (e) => {
        const menuTrig = e.target.closest('[data-ws-menu]');
        if (menuTrig) {
          e.preventDefault();
          const key = menuTrig.dataset.wsMenu;
          const drop = viewEl.querySelector(`[data-ws-drop="${key}"]`);
          const wasOpen = drop && drop.classList.contains('open');
          closeAllMenus();
          if (drop && !wasOpen) {
            drop.classList.add('open');
            menuTrig.classList.add('active');
          }
          return;
        }
        const cmdBtn = e.target.closest('[data-ws-cmd]');
        if (cmdBtn) {
          e.preventDefault();
          runMenuCommand(cmdBtn.dataset.wsCmd);
          return;
        }
        const ptab = e.target.closest('[data-ws-ptab]');
        if (ptab) {
          e.preventDefault();
          setPropTab(ptab.dataset.wsPtab);
          return;
        }
        const learnBtn = e.target.closest('[data-ws-learn]');
        if (learnBtn) {
          e.preventDefault();
          const act = learnBtn.dataset.wsLearn;
          if (act === 'do') {
            const m = LEARNING_MISSIONS[wsState.missionIdx] || LEARNING_MISSIONS[0];
            m.runAction();
          } else if (act === 'next') {
            wsState.missionIdx = (wsState.missionIdx + 1) % LEARNING_MISSIONS.length;
            renderLearningBar();
          } else if (act === 'close') {
            wsState.learningOn = false;
            document.getElementById('ws-toggle-learning')?.classList.remove('active');
            renderLearningBar();
          }
          return;
        }
        const eyeBtn = e.target.closest('.ws-eye-btn');
        if (eyeBtn) {
          e.preventDefault();
          e.stopPropagation();
          const row = eyeBtn.closest('.b-outliner-row');
          const bState = window.GrafikaBuilder3D?.state;
          if (row && bState) {
            const id = parseInt(row.dataset.olId, 10);
            const item = bState.items.find(i => i.id === id);
            if (item) {
              item.hidden = !item.hidden;
              window.GrafikaBuilder3D.renderAll();
            }
          }
          return;
        }
        if (e.target.closest('#b-sel-all')) {
          const bState = window.GrafikaBuilder3D?.state;
          if (bState) {
            bState.selectedIds = bState.items.map(i => i.id);
            window.GrafikaBuilder3D.renderAll();
          }
          return;
        }
        if (e.target.closest('#b-sel-none')) {
          const bState = window.GrafikaBuilder3D?.state;
          if (bState) {
            bState.selectedIds = [];
            window.GrafikaBuilder3D.renderAll();
          }
          return;
        }
      });
    }

    // Scene Settings toggles (when no object selected)
    document.getElementById('ws-scene-grid-chk')?.addEventListener('change', (e) => {
      if (window.GrafikaBuilder3D?.state) {
        window.GrafikaBuilder3D.state.showGrid = e.target.checked;
        window.GrafikaBuilder3D.renderAll();
      }
    });
    document.getElementById('ws-scene-axes-chk')?.addEventListener('change', (e) => {
      if (window.GrafikaBuilder3D?.state) {
        window.GrafikaBuilder3D.state.showAxes = e.target.checked;
        window.GrafikaBuilder3D.renderAll();
      }
    });

    // Ready 3D Models Gallery Modal
    document.getElementById('ws-open-models-gallery')?.addEventListener('click', () => {
      renderGallery();
      const modal = document.getElementById('ws-models-modal');
      if (modal) modal.style.display = 'flex';
    });
    document.getElementById('ws-models-modal-close')?.addEventListener('click', () => {
      const modal = document.getElementById('ws-models-modal');
      if (modal) modal.style.display = 'none';
    });
    document.getElementById('ws-models-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'ws-models-modal') e.target.style.display = 'none';
    });

    // Interactive Learning Mode toggle
    document.getElementById('ws-toggle-learning')?.addEventListener('click', () => {
      wsState.learningOn = !wsState.learningOn;
      document.getElementById('ws-toggle-learning')?.classList.toggle('active', wsState.learningOn);
      renderLearningBar();
    });

    // Camera Pan on #builder-canvas (Shift + Left Drag, Right/Middle Drag, or Pan Mode)
    const canvas = document.getElementById('builder-canvas');
    if (canvas) {
      canvas.addEventListener('contextmenu', e => e.preventDefault());
      canvas.addEventListener('mousedown', (e) => {
        if (e.button === 2 || e.button === 1 || e.shiftKey || (e.button === 0 && wsState.camNavMode === 'pan')) {
          wsState.isPanning = true;
          wsState.panStartX = e.clientX;
          wsState.panStartY = e.clientY;
          canvas.style.cursor = 'grabbing';
          if (window.GrafikaBuilder3D?.state) window.GrafikaBuilder3D.state.isDragging = false;
        }
      });
      window.addEventListener('mousemove', (e) => {
        if (!wsState.isPanning || !window.GrafikaBuilder3D?.state) return;
        const dx = e.clientX - wsState.panStartX;
        const dy = e.clientY - wsState.panStartY;
        wsState.panStartX = e.clientX;
        wsState.panStartY = e.clientY;
        window.GrafikaBuilder3D.state.panX = (window.GrafikaBuilder3D.state.panX || 0) + dx;
        window.GrafikaBuilder3D.state.panY = (window.GrafikaBuilder3D.state.panY || 0) + dy;
        window.GrafikaBuilder3D.renderAll();
      });
      window.addEventListener('mouseup', () => {
        if (wsState.isPanning) {
          wsState.isPanning = false;
          canvas.style.cursor = wsState.camNavMode === 'pan' ? 'grab' : 'default';
        }
      });
    }
  }

  function init() {
    if (wsState.initialized) return;
    wsState.initialized = true;
    if (window.GrafikaBuilder3D?.state) {
      window.GrafikaBuilder3D.state.projection = 'persp';
      window.GrafikaBuilder3D.state.showAxes = true;
    }
    bindWorkshopEvents();
    setPropTab('obj');
    renderGallery();
  }

  return { init, onRender, setPropTab, setCameraView, setActiveTool };
})();
