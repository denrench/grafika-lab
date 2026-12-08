/* ==========================================================================
   GRAFIX LAB — INTERACTIVE 2D CAD DRAFTING EDITOR (js/drafting.js)
   Coordinate grid, millimeter rulers, snap, Line/Rect/Circle/Polygon/Guide/
   Dimension/Text tools, exact numeric placement, Undo/Redo, persistent
   save/load, and real PNG & binary PDF 1.4 export.
   ========================================================================== */

window.GrafikaDrafting = (function () {
  'use strict';

  const STORAGE_KEY = 'grafika_cad_drawings_v1';
  const AUTOSAVE_KEY = 'grafika_cad_autosave_v1';
  const RULER_SIZE = 26;
  const PX_PER_MM = 4; // 1 mm = 4 px at 100% zoom

  const state = {
    tool: 'line', // select | line | rect | circle | poly | guide | dim | text
    lineStyle: 'solid', // solid | dashed | axis
    strokeColor: '#D4AF37',
    lineWidth: 2.2,
    polySides: 6,
    snap: true,
    showGrid: true,
    showRulers: true,
    paperMode: 'obsidian', // 'obsidian' | 'gost-white'
    zoom: 1.0,
    shapes: [],
    selectedId: null,
    nextId: 100,
    history: [],
    redoStack: [],
    isDrawing: false,
    startPt: null,
    curPt: null,
    hoverMm: { x: 0, y: 0 },
    initialized: false
  };

  function notify(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }

  function pushHistory() {
    state.history.push(JSON.stringify(state.shapes));
    if (state.history.length > 40) state.history.shift();
    state.redoStack = [];
  }

  function persistAutoSave() {
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({
        shapes: state.shapes,
        nextId: state.nextId,
        paperMode: state.paperMode
      }));
    } catch (e) {}
  }

  function loadAutoSave() {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.shapes) && parsed.shapes.length > 0) {
        state.shapes = parsed.shapes;
        state.nextId = Math.max(100, parsed.nextId || 100);
        if (parsed.paperMode) state.paperMode = parsed.paperMode;
        return true;
      }
    } catch (e) {}
    return false;
  }

  function getSavedDrawings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return [];
  }

  function setSavedDrawings(arr) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function loadSampleDrawing() {
    pushHistory();
    state.shapes = [
      { id: 1, type: 'guide', x1: 20, y1: 60, x2: 180, y2: 60, style: 'axis', color: '#94A3B8', width: 1.1 },
      { id: 2, type: 'guide', x1: 100, y1: 15, x2: 100, y2: 110, style: 'axis', color: '#94A3B8', width: 1.1 },
      { id: 3, type: 'rect', x1: 45, y1: 30, x2: 155, y2: 90, style: 'solid', color: '#D4AF37', width: 2.4 },
      { id: 4, type: 'circle', x1: 100, y1: 60, r: 18, style: 'solid', color: '#D4AF37', width: 2.4 },
      { id: 5, type: 'circle', x1: 62, y1: 60, r: 6, style: 'solid', color: '#D4AF37', width: 2.0 },
      { id: 6, type: 'circle', x1: 138, y1: 60, r: 6, style: 'solid', color: '#D4AF37', width: 2.0 },
      { id: 7, type: 'dim', x1: 45, y1: 102, x2: 155, y2: 102, style: 'solid', color: '#38BDF8', width: 1.2 },
      { id: 8, type: 'dim', x1: 168, y1: 30, x2: 168, y2: 90, style: 'solid', color: '#38BDF8', width: 1.2 },
      { id: 9, type: 'text', x1: 86, y1: 24, text: 'ПЛАСТИНА ГОСТ 2.307', color: '#D4AF37' }
    ];
    state.nextId = 100;
    state.selectedId = null;
    persistAutoSave();
    render();
  }

  // Coordinate transforms (mm <-> canvas px)
  function mmToPx(mm) {
    const off = state.showRulers ? RULER_SIZE : 0;
    return off + mm * PX_PER_MM * state.zoom;
  }

  function pxToMm(px) {
    const off = state.showRulers ? RULER_SIZE : 0;
    let mm = (px - off) / (PX_PER_MM * state.zoom);
    if (state.snap) mm = Math.round(mm / 5) * 5;
    else mm = Math.round(mm * 10) / 10;
    return Math.max(0, mm);
  }

  function drawArrow(ctx, x, y, dx, dy, sz) {
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const s = sz || 8;
    const w = s * 0.28;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - ux * s + px * w, y - uy * s + py * w);
    ctx.lineTo(x - ux * s - px * w, y - uy * s - py * w);
    ctx.closePath();
    ctx.fill();
  }

  function resolveColor(col) {
    if (state.paperMode === 'gost-white' && (col === '#FFFFFF' || col === '#F8FAFC')) return '#181B20';
    if (state.paperMode === 'obsidian' && (col === '#181B20' || col === '#000000')) return '#FFFFFF';
    return col || '#D4AF37';
  }

  function drawShape(ctx, sh, isSelected, isPreview) {
    ctx.save();
    const col = isSelected ? '#38BDF8' : resolveColor(sh.color);
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = (sh.width || 2.2) * (isSelected ? 1.35 : 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (isPreview) ctx.globalAlpha = 0.72;

    if (sh.style === 'dashed') ctx.setLineDash([7, 5]);
    else if (sh.style === 'axis') ctx.setLineDash([14, 4, 2, 4]);
    else ctx.setLineDash([]);

    if (sh.type === 'line' || sh.type === 'guide') {
      if (sh.type === 'guide' && sh.style === 'solid') ctx.setLineDash([12, 4, 2, 4]);
      ctx.beginPath();
      ctx.moveTo(mmToPx(sh.x1), mmToPx(sh.y1));
      ctx.lineTo(mmToPx(sh.x2), mmToPx(sh.y2));
      ctx.stroke();
    } else if (sh.type === 'rect') {
      const x = mmToPx(Math.min(sh.x1, sh.x2));
      const y = mmToPx(Math.min(sh.y1, sh.y2));
      const w = Math.abs(mmToPx(sh.x2) - mmToPx(sh.x1));
      const h = Math.abs(mmToPx(sh.y2) - mmToPx(sh.y1));
      ctx.strokeRect(x, y, w, h);
      if (isPreview) {
        ctx.setLineDash([]);
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(`${Math.round(Math.abs(sh.x2 - sh.x1))} × ${Math.round(Math.abs(sh.y2 - sh.y1))} мм`, x + 4, y - 6);
      }
    } else if (sh.type === 'circle') {
      const cx = mmToPx(sh.x1), cy = mmToPx(sh.y1);
      const rPx = Math.max(1, (sh.r || 10) * PX_PER_MM * state.zoom);
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      ctx.stroke();
      // Center crosshair
      ctx.save();
      ctx.setLineDash([]);
      ctx.lineWidth = 0.9;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy);
      ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5);
      ctx.stroke();
      ctx.restore();
      if (isPreview) {
        ctx.setLineDash([]);
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(`R${Math.round(sh.r)} (Ø${Math.round(sh.r * 2)})`, cx + 8, cy - 8);
      }
    } else if (sh.type === 'poly') {
      const cx = mmToPx(sh.x1), cy = mmToPx(sh.y1);
      const rPx = Math.max(2, (sh.r || 15) * PX_PER_MM * state.zoom);
      const n = Math.max(3, Math.min(12, sh.sides || 6));
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        const px = cx + Math.cos(a) * rPx;
        const py = cy + Math.sin(a) * rPx;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (sh.type === 'dim') {
      const x1 = mmToPx(sh.x1), y1 = mmToPx(sh.y1);
      const x2 = mmToPx(sh.x2), y2 = mmToPx(sh.y2);
      const distMm = Math.round(Math.hypot(sh.x2 - sh.x1, sh.y2 - sh.y1) * 10) / 10;
      ctx.setLineDash([]);
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.stroke();
      // Extension ticks
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len * 6, ny = dx / len * 6;
      ctx.beginPath();
      ctx.moveTo(x1 - nx, y1 - ny); ctx.lineTo(x1 + nx, y1 + ny);
      ctx.moveTo(x2 - nx, y2 - ny); ctx.lineTo(x2 + nx, y2 + ny);
      ctx.stroke();
      if (len > 14) {
        drawArrow(ctx, x1, y1, -dx, -dy, 8);
        drawArrow(ctx, x2, y2, dx, dy, 8);
      }
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${distMm} мм`, (x1 + x2) / 2, (y1 + y2) / 2 - 7);
    } else if (sh.type === 'text') {
      ctx.setLineDash([]);
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(sh.text || 'Подпись', mmToPx(sh.x1), mmToPx(sh.y1));
    }
    ctx.restore();
  }

  function renderToContext(ctx, w, h, forExport) {
    const isDark = !forExport && state.paperMode === 'obsidian';
    const bg = isDark ? '#0D1015' : '#FFFFFF';
    const gridMinor = isDark ? 'rgba(212, 175, 55, 0.06)' : 'rgba(15, 23, 42, 0.05)';
    const gridMajor = isDark ? 'rgba(212, 175, 55, 0.14)' : 'rgba(15, 23, 42, 0.11)';
    const rulerBg = isDark ? '#14181F' : '#F1F5F9';
    const rulerInk = isDark ? '#94A3B8' : '#475569';

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const off = (state.showRulers && !forExport) ? RULER_SIZE : 0;

    // Coordinate Grid
    if (state.showGrid) {
      ctx.save();
      const step5 = 5 * PX_PER_MM * state.zoom;
      const maxMmX = Math.ceil((w - off) / (PX_PER_MM * state.zoom));
      const maxMmY = Math.ceil((h - off) / (PX_PER_MM * state.zoom));
      for (let mx = 0; mx <= maxMmX; mx += 5) {
        const x = off + mx * PX_PER_MM * state.zoom;
        ctx.strokeStyle = (mx % 25 === 0) ? gridMajor : gridMinor;
        ctx.lineWidth = (mx % 25 === 0) ? 1.0 : 0.7;
        ctx.beginPath(); ctx.moveTo(x, off); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let my = 0; my <= maxMmY; my += 5) {
        const y = off + my * PX_PER_MM * state.zoom;
        ctx.strokeStyle = (my % 25 === 0) ? gridMajor : gridMinor;
        ctx.lineWidth = (my % 25 === 0) ? 1.0 : 0.7;
        ctx.beginPath(); ctx.moveTo(off, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.restore();
    }

    // Export ESKD Border + Stamp
    if (forExport) {
      ctx.save();
      ctx.strokeStyle = '#181B20';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(w - 230, h - 64, 216, 50);
      ctx.fillStyle = '#181B20';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText('GRAFIX LAB // CAD ЧЕРТЁЖ', w - 218, h - 44);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText(`ГОСТ 2.104 • ${new Date().toLocaleDateString('ru-RU')}`, w - 218, h - 26);
      ctx.restore();
    }

    // Shapes
    for (const sh of state.shapes) {
      drawShape(ctx, sh, !forExport && sh.id === state.selectedId, false);
    }

    // Active drag preview
    if (!forExport && state.isDrawing && state.startPt && state.curPt) {
      const preview = buildDragShape(state.startPt, state.curPt);
      if (preview) drawShape(ctx, preview, false, true);
    }

    // Top & Left Millimeter Rulers
    if (state.showRulers && !forExport) {
      ctx.save();
      ctx.fillStyle = rulerBg;
      ctx.fillRect(0, 0, w, RULER_SIZE);
      ctx.fillRect(0, 0, RULER_SIZE, h);
      ctx.strokeStyle = isDark ? '#252B36' : '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, RULER_SIZE); ctx.lineTo(w, RULER_SIZE);
      ctx.moveTo(RULER_SIZE, 0); ctx.lineTo(RULER_SIZE, h);
      ctx.stroke();

      ctx.fillStyle = rulerInk;
      ctx.strokeStyle = rulerInk;
      ctx.font = '600 9px "JetBrains Mono", monospace';

      const maxMmX = Math.ceil((w - RULER_SIZE) / (PX_PER_MM * state.zoom));
      for (let mx = 0; mx <= maxMmX; mx += 5) {
        const x = RULER_SIZE + mx * PX_PER_MM * state.zoom;
        const tall = (mx % 20 === 0);
        ctx.beginPath(); ctx.moveTo(x, RULER_SIZE); ctx.lineTo(x, RULER_SIZE - (tall ? 10 : 5)); ctx.stroke();
        if (tall && mx > 0) ctx.fillText(`${mx}`, x + 2, 11);
      }
      const maxMmY = Math.ceil((h - RULER_SIZE) / (PX_PER_MM * state.zoom));
      for (let my = 0; my <= maxMmY; my += 5) {
        const y = RULER_SIZE + my * PX_PER_MM * state.zoom;
        const tall = (my % 20 === 0);
        ctx.beginPath(); ctx.moveTo(RULER_SIZE, y); ctx.lineTo(RULER_SIZE - (tall ? 10 : 5), y); ctx.stroke();
        if (tall && my > 0) {
          ctx.save();
          ctx.translate(10, y - 2);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText(`${my}`, 0, 0);
          ctx.restore();
        }
      }
      ctx.fillStyle = '#D4AF37';
      ctx.fillText('мм', 4, 15);
      ctx.restore();
    }
  }

  function buildDragShape(a, b) {
    const base = {
      id: state.nextId + 1,
      type: state.tool,
      style: state.tool === 'guide' ? 'axis' : state.lineStyle,
      color: state.strokeColor,
      width: state.tool === 'guide' ? 1.1 : state.lineWidth
    };
    if (state.tool === 'line' || state.tool === 'rect' || state.tool === 'guide' || state.tool === 'dim') {
      return Object.assign(base, { x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
    if (state.tool === 'circle' || state.tool === 'poly') {
      const r = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 10) / 10);
      return Object.assign(base, { x1: a.x, y1: a.y, r, sides: state.polySides });
    }
    return null;
  }

  function hitTestShape(mmPt) {
    let best = null, bestDist = 7;
    for (let i = state.shapes.length - 1; i >= 0; i--) {
      const sh = state.shapes[i];
      let d = 999;
      if (sh.type === 'circle' || sh.type === 'poly') {
        d = Math.abs(Math.hypot(mmPt.x - sh.x1, mmPt.y - sh.y1) - (sh.r || 10));
      } else if (sh.type === 'rect') {
        const minX = Math.min(sh.x1, sh.x2), maxX = Math.max(sh.x1, sh.x2);
        const minY = Math.min(sh.y1, sh.y2), maxY = Math.max(sh.y1, sh.y2);
        if (mmPt.x >= minX - 4 && mmPt.x <= maxX + 4 && mmPt.y >= minY - 4 && mmPt.y <= maxY + 4) {
          d = Math.min(Math.abs(mmPt.x - minX), Math.abs(mmPt.x - maxX), Math.abs(mmPt.y - minY), Math.abs(mmPt.y - maxY));
        }
      } else if (sh.type === 'text') {
        d = Math.hypot(mmPt.x - sh.x1, mmPt.y - sh.y1) * 0.5;
      } else {
        // Point to segment distance
        const dx = (sh.x2 || 0) - sh.x1, dy = (sh.y2 || 0) - sh.y1;
        const l2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((mmPt.x - sh.x1) * dx + (mmPt.y - sh.y1) * dy) / l2));
        d = Math.hypot(mmPt.x - (sh.x1 + t * dx), mmPt.y - (sh.y1 + t * dy));
      }
      if (d < bestDist) { bestDist = d; best = sh; }
    }
    return best;
  }

  function render() {
    const canvas = document.getElementById('cad-draft-canvas');
    if (!canvas) return;
    renderToContext(canvas.getContext('2d'), canvas.width, canvas.height, false);

    const cntEl = document.getElementById('cad-obj-count');
    if (cntEl) cntEl.textContent = state.shapes.length;
    const zoomEl = document.getElementById('cad-zoom-val');
    if (zoomEl) zoomEl.textContent = `${Math.round(state.zoom * 100)}%`;
    const delBtn = document.getElementById('cad-del-selected');
    if (delBtn) delBtn.disabled = !state.selectedId;
  }

  function renderSavedList() {
    const listEl = document.getElementById('cad-saved-list');
    if (!listEl) return;
    const arr = getSavedDrawings();
    if (!arr.length) {
      listEl.innerHTML = `<div class="b-empty-msg">Нет сохранённых чертежей</div>`;
      return;
    }
    listEl.innerHTML = arr.map((d, idx) => `
      <div class="saved-item">
        <div class="saved-item-info">
          <strong>${d.name}</strong>
          <span>${d.date} • ${(d.shapes || []).length} эл.</span>
        </div>
        <div class="saved-item-actions">
          <button type="button" data-cad-load="${idx}">Открыть</button>
          <button type="button" class="del-saved" data-cad-del="${idx}">✕</button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-cad-load]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = getSavedDrawings()[parseInt(btn.dataset.cadLoad, 10)];
        if (!d) return;
        pushHistory();
        state.shapes = JSON.parse(JSON.stringify(d.shapes || []));
        state.selectedId = null;
        persistAutoSave();
        render();
        notify(`Загружен чертёж: ${d.name}`);
      });
    });
    listEl.querySelectorAll('[data-cad-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const arr2 = getSavedDrawings();
        arr2.splice(parseInt(btn.dataset.cadDel, 10), 1);
        setSavedDrawings(arr2);
        renderSavedList();
      });
    });
  }

  // Real PNG Export with ESKD border & title block
  function exportPNG() {
    const offCanvas = document.createElement('canvas');
    offCanvas.width = 1120;
    offCanvas.height = 720;
    const prevPaper = state.paperMode;
    state.paperMode = 'gost-white';
    renderToContext(offCanvas.getContext('2d'), offCanvas.width, offCanvas.height, true);
    state.paperMode = prevPaper;

    const a = document.createElement('a');
    a.href = offCanvas.toDataURL('image/png');
    a.download = `grafix-lab-drawing-${Date.now()}.png`;
    a.click();
    notify('Чертёж экспортирован в PNG');
  }

  // Real self-contained binary PDF 1.4 generator (embeds crisp JPEG sheet into a genuine .pdf file!)
  function exportPDF() {
    const offCanvas = document.createElement('canvas');
    offCanvas.width = 1120;
    offCanvas.height = 720;
    const prevPaper = state.paperMode;
    state.paperMode = 'gost-white';
    renderToContext(offCanvas.getContext('2d'), offCanvas.width, offCanvas.height, true);
    state.paperMode = prevPaper;

    const dataUrl = offCanvas.toDataURL('image/jpeg', 0.94);
    const b64 = dataUrl.split(',')[1];
    const binStr = atob(b64);
    const imgBytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) imgBytes[i] = binStr.charCodeAt(i);

    // A4 Landscape in points: 842 x 595
    const pw = 842, ph = 595;
    const enc = new TextEncoder();
    const parts = [];
    const offsets = [0];
    let byteLen = 0;

    function pushStr(s) {
      const b = enc.encode(s);
      parts.push(b);
      byteLen += b.length;
    }
    function pushBytes(b) {
      parts.push(b);
      byteLen += b.length;
    }
    function startObj(n) {
      offsets[n] = byteLen;
      pushStr(`${n} 0 obj\n`);
    }

    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');
    startObj(1); pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    startObj(2); pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    startObj(3); pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
    startObj(4);
    pushStr(`<< /Type /XObject /Subtype /Image /Width ${offCanvas.width} /Height ${offCanvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`);
    pushBytes(imgBytes);
    pushStr('\nendstream\nendobj\n');
    const contentStream = `q ${pw - 40} 0 0 ${Math.round((pw - 40) * offCanvas.height / offCanvas.width)} 20 40 cm /Im0 Do Q`;
    startObj(5);
    pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`);

    const xrefPos = byteLen;
    pushStr(`xref\n0 6\n0000000000 65535 f \n`);
    for (let i = 1; i <= 5; i++) {
      pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
    }
    pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

    const blob = new Blob(parts, { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grafix-lab-drawing-${Date.now()}.pdf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    notify('Чертёж экспортирован в PDF');
  }

  function addExactShape() {
    const x1 = parseFloat(document.getElementById('cad-ex-x')?.value || '40') || 40;
    const y1 = parseFloat(document.getElementById('cad-ex-y')?.value || '40') || 40;
    const v1 = Math.max(2, parseFloat(document.getElementById('cad-ex-w')?.value || '50') || 50);
    const v2 = Math.max(2, parseFloat(document.getElementById('cad-ex-h')?.value || '30') || 30);

    pushHistory();
    let sh;
    if (state.tool === 'circle' || state.tool === 'poly') {
      sh = { id: ++state.nextId, type: state.tool, x1, y1, r: v1, sides: state.polySides, style: state.lineStyle, color: state.strokeColor, width: state.lineWidth };
    } else if (state.tool === 'rect') {
      sh = { id: ++state.nextId, type: 'rect', x1, y1, x2: x1 + v1, y2: y1 + v2, style: state.lineStyle, color: state.strokeColor, width: state.lineWidth };
    } else if (state.tool === 'dim') {
      sh = { id: ++state.nextId, type: 'dim', x1, y1, x2: x1 + v1, y2: y1, style: 'solid', color: state.strokeColor, width: 1.2 };
    } else if (state.tool === 'text') {
      const txt = document.getElementById('cad-text-inp')?.value.trim() || 'Размер ГОСТ';
      sh = { id: ++state.nextId, type: 'text', x1, y1, text: txt, color: state.strokeColor };
    } else {
      sh = { id: ++state.nextId, type: state.tool === 'guide' ? 'guide' : 'line', x1, y1, x2: x1 + v1, y2: y1, style: state.tool === 'guide' ? 'axis' : state.lineStyle, color: state.strokeColor, width: state.lineWidth };
    }
    state.shapes.push(sh);
    state.selectedId = sh.id;
    persistAutoSave();
    render();
    notify('Элемент добавлен по точным размерам');
  }

  function bindEvents() {
    // Tool buttons
    document.querySelectorAll('[data-cad-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tool = btn.dataset.cadTool;
        document.querySelectorAll('[data-cad-tool]').forEach(b => b.classList.toggle('active', b.dataset.cadTool === state.tool));
      });
    });

    // Line style buttons
    document.querySelectorAll('[data-cad-style]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.lineStyle = btn.dataset.cadStyle;
        document.querySelectorAll('[data-cad-style]').forEach(b => b.classList.toggle('active', b.dataset.cadStyle === state.lineStyle));
      });
    });

    // Color swatches
    document.querySelectorAll('[data-cad-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.strokeColor = btn.dataset.cadColor;
        document.querySelectorAll('[data-cad-color]').forEach(b => b.classList.toggle('active', b.dataset.cadColor === state.strokeColor));
      });
    });

    const bindClick = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bindClick('cad-undo', () => {
      if (!state.history.length) return;
      state.redoStack.push(JSON.stringify(state.shapes));
      state.shapes = JSON.parse(state.history.pop());
      state.selectedId = null;
      persistAutoSave();
      render();
    });
    bindClick('cad-redo', () => {
      if (!state.redoStack.length) return;
      state.history.push(JSON.stringify(state.shapes));
      state.shapes = JSON.parse(state.redoStack.pop());
      persistAutoSave();
      render();
    });
    bindClick('cad-clear', () => {
      pushHistory();
      state.shapes = [];
      state.selectedId = null;
      persistAutoSave();
      render();
      notify('Чертёжный лист очищен');
    });
    bindClick('cad-sample', () => { loadSampleDrawing(); notify('Загружен учебный чертёж ГОСТ'); });
    bindClick('cad-del-selected', () => {
      if (!state.selectedId) return;
      pushHistory();
      state.shapes = state.shapes.filter(s => s.id !== state.selectedId);
      state.selectedId = null;
      persistAutoSave();
      render();
    });
    bindClick('cad-snap-toggle', () => {
      state.snap = !state.snap;
      const b = document.getElementById('cad-snap-toggle');
      if (b) { b.classList.toggle('active', state.snap); b.textContent = `⊞ Привязка: ${state.snap ? 'ВКЛ' : 'ВЫКЛ'}`; }
    });
    bindClick('cad-paper-toggle', () => {
      state.paperMode = state.paperMode === 'obsidian' ? 'gost-white' : 'obsidian';
      const b = document.getElementById('cad-paper-toggle');
      if (b) b.textContent = state.paperMode === 'obsidian' ? '◐ Лист: Тёмный CAD' : '☀ Лист: Белый ГОСТ';
      persistAutoSave();
      render();
    });
    bindClick('cad-zoom-in', () => { state.zoom = Math.min(2.2, Math.round((state.zoom + 0.15) * 100) / 100); render(); });
    bindClick('cad-zoom-out', () => { state.zoom = Math.max(0.6, Math.round((state.zoom - 0.15) * 100) / 100); render(); });
    bindClick('cad-zoom-reset', () => { state.zoom = 1.0; render(); });
    bindClick('cad-add-exact', addExactShape);
    bindClick('cad-export-png', exportPNG);
    bindClick('cad-export-pdf', exportPDF);
    bindClick('cad-save-btn', () => {
      const inp = document.getElementById('cad-save-name');
      const arr = getSavedDrawings();
      const name = (inp && inp.value.trim()) ? inp.value.trim() : `Чертёж #${arr.length + 1}`;
      arr.unshift({ name, date: new Date().toLocaleDateString('ru-RU'), shapes: JSON.parse(JSON.stringify(state.shapes)) });
      setSavedDrawings(arr.slice(0, 20));
      if (inp) inp.value = '';
      renderSavedList();
      notify(`Чертёж «${name}» сохранён`);
    });

    // Canvas drawing interaction (mouse + touch)
    const canvas = document.getElementById('cad-draft-canvas');
    if (canvas) {
      function getCanvasMm(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const px = (clientX - rect.left) * (canvas.width / rect.width);
        const py = (clientY - rect.top) * (canvas.height / rect.height);
        return { x: pxToMm(px), y: pxToMm(py) };
      }

      function onDown(clientX, clientY) {
        const pt = getCanvasMm(clientX, clientY);
        if (state.tool === 'select') {
          const hit = hitTestShape(pt);
          state.selectedId = hit ? hit.id : null;
          render();
          return;
        }
        if (state.tool === 'text') {
          const txt = document.getElementById('cad-text-inp')?.value.trim() || 'Подпись ГОСТ';
          pushHistory();
          const sh = { id: ++state.nextId, type: 'text', x1: pt.x, y1: pt.y, text: txt, color: state.strokeColor };
          state.shapes.push(sh);
          state.selectedId = sh.id;
          persistAutoSave();
          render();
          return;
        }
        state.isDrawing = true;
        state.startPt = pt;
        state.curPt = pt;
      }

      function onMove(clientX, clientY) {
        const pt = getCanvasMm(clientX, clientY);
        state.hoverMm = pt;
        const coordEl = document.getElementById('cad-cursor-coords');
        if (coordEl) coordEl.textContent = `X: ${pt.x} мм • Y: ${pt.y} мм`;
        if (!state.isDrawing) return;
        state.curPt = pt;
        render();
      }

      function onUp() {
        if (!state.isDrawing || !state.startPt || !state.curPt) { state.isDrawing = false; return; }
        const dist = Math.hypot(state.curPt.x - state.startPt.x, state.curPt.y - state.startPt.y);
        if (dist >= 2) {
          pushHistory();
          const sh = buildDragShape(state.startPt, state.curPt);
          if (sh) {
            sh.id = ++state.nextId;
            state.shapes.push(sh);
            state.selectedId = sh.id;
            persistAutoSave();
          }
        }
        state.isDrawing = false;
        state.startPt = null;
        state.curPt = null;
        render();
      }

      canvas.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
      window.addEventListener('mousemove', e => { if (state.isDrawing || e.target === canvas) onMove(e.clientX, e.clientY); });
      window.addEventListener('mouseup', onUp);

      canvas.addEventListener('touchstart', e => { if (e.touches.length === 1) { e.preventDefault(); onDown(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
      canvas.addEventListener('touchmove', e => { if (e.touches.length === 1) { e.preventDefault(); onMove(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
      canvas.addEventListener('touchend', onUp);
    }
  }

  function init() {
    if (state.initialized) { render(); return; }
    state.initialized = true;
    bindEvents();
    renderSavedList();
    if (!loadAutoSave()) loadSampleDrawing();
    else render();
  }

  return { init, render, exportPNG, exportPDF, addExactShape, state };
})();
