/* ==========================================================================
   GRAPHICA LAB — LIVE INTERACTIVE 3D ARCHITECTURAL HERO SCULPTURE (js/hero3d.js)
   Renders lightweight, high-DPI, theme-aware 3D isometric geometric compositions
   on:
   1. #gl-hero-3d-canvas    (Welcome / Auth Gateway Flagship Hero)
   2. #gl-cabinet-3d-canvas (Main Home / Student Studio Hero)
   Features:
   - Faceted nested isometric cube + intersecting wireframe octahedron
   - Rotating orthographic projection rings & X/Y/Z drafting axes
   - Live coordinate vertex callouts (V, H, W)
   - Interactive pointer tilt / drag rotation
   - Instant synchronization with all 4 themes (Sandstone, Digital Lavender,
     Neo Mint, Midnight Graphite)
   - Respects prefers-reduced-motion & body.reduced-motion
   ========================================================================== */

(function () {
  'use strict';

  function hexToRgba(hex, alpha) {
    if (!hex || hex[0] !== '#') return `rgba(169, 121, 82, ${alpha})`;
    const clean = hex.replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const n = parseInt(full, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getPalette() {
    const cs = getComputedStyle(document.documentElement);
    const get = (v, fb) => (cs.getPropertyValue(v) || '').trim() || fb;
    const isDark = document.documentElement.getAttribute('data-mode') === 'dark';
    return {
      isDark,
      primary: get('--primary', '#C59B72'),
      accent: get('--deep-accent', '#A97952'),
      accent2: get('--accent-secondary', '#A97952'),
      text: get('--text-primary', '#39352F'),
      textSec: get('--text-secondary', '#81776B'),
      border: get('--border-tech', '#CFC0AD'),
      surface: get('--surface', '#FFFCF6')
    };
  }

  function createSculptureInstance(canvas, opts) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = opts.width || 440;
    const H = opts.height || 380;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    // Base cube vertices (-1..1)
    const cubeVerts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1,  1], [1, -1,  1], [1, 1,  1], [-1, 1,  1]
    ];
    const cubeFaces = [
      [0, 1, 2, 3], [4, 5, 6, 7],
      [0, 1, 5, 4], [2, 3, 7, 6],
      [1, 2, 6, 5], [0, 3, 7, 4]
    ];

    // Outer wireframe octahedron vertices
    const octScale = 1.62;
    const octVerts = [
      [0, -octScale, 0], [0, octScale, 0],
      [-octScale, 0, 0], [octScale, 0, 0],
      [0, 0, -octScale], [0, 0, octScale]
    ];
    const octEdges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2]
    ];

    // Floating stepped satellite prism
    const satVerts = [
      [1.35, -0.45, -0.35], [1.85, -0.45, -0.35], [1.85, 0.05, -0.35], [1.35, 0.05, -0.35],
      [1.35, -0.45,  0.15], [1.85, -0.45,  0.15], [1.85, 0.05,  0.15], [1.35, 0.05,  0.15]
    ];

    let rotY = 0.62;
    let rotX = 0.46;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let palette = getPalette();

    function project(pt, rx, ry, scale, cx, cy) {
      let [x, y, z] = pt;
      // Rotate Y
      const cy1 = Math.cos(ry), sy1 = Math.sin(ry);
      const x1 = x * cy1 - z * sy1;
      const z1 = x * sy1 + z * cy1;
      // Rotate X
      const cx1 = Math.cos(rx), sx1 = Math.sin(rx);
      const y2 = y * cx1 - z1 * sx1;
      const z2 = y * sx1 + z1 * cx1;
      // Subtle perspective
      const fov = 5.4;
      const factor = fov / (fov + z2 * 0.42);
      return {
        x: cx + x1 * scale * factor,
        y: cy + y2 * scale * factor,
        z: z2
      };
    }

    function drawPolyhedron(verts, faces, rx, ry, scale, cx, cy, faceAlpha, strokeAlpha) {
      const projected = verts.map(v => project(v, rx, ry, scale, cx, cy));
      const sorted = faces.map((f, idx) => {
        const avgZ = f.reduce((s, vi) => s + projected[vi].z, 0) / f.length;
        return { f, avgZ, idx };
      }).sort((a, b) => b.avgZ - a.avgZ);

      sorted.forEach(({ f, idx }) => {
        ctx.beginPath();
        f.forEach((vi, k) => {
          const p = projected[vi];
          if (k === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();

        const shade = idx % 3 === 0 ? palette.primary : idx % 3 === 1 ? palette.accent : palette.accent2;
        ctx.fillStyle = shade;
        ctx.fill();

        ctx.strokeStyle = palette.isDark ? palette.accent2 : palette.text;
        ctx.lineWidth = 1.35;
        ctx.stroke();
      });

      return projected;
    }

    function drawFrame(time) {
      ctx.clearRect(0, 0, W, H);
      const cx = W * 0.5;
      const cy = H * 0.51;
      const baseScale = opts.scale || Math.min(W, H) * 0.21;
      const reduced = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
                      document.body.classList.contains('reduced-motion');

      if (!isDragging && !reduced) {
        rotY += opts.speed || 0.0042;
      }
      const rx = rotX + targetTiltX;
      const ry = rotY + targetTiltY;

      // 1. Subtle architectural radial guide & projection ellipse
      ctx.save();
      ctx.strokeStyle = hexToRgba(palette.accent, 0.18);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.ellipse(cx, cy + baseScale * 1.48, baseScale * 1.55, baseScale * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, baseScale * 1.72, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(palette.accent, 0.14);
      ctx.stroke();
      ctx.setLineDash([]);

      // Drafting crosshairs
      ctx.strokeStyle = hexToRgba(palette.border, 0.42);
      ctx.beginPath();
      ctx.moveTo(18, cy); ctx.lineTo(W - 18, cy);
      ctx.moveTo(cx, 18); ctx.lineTo(cx, H - 18);
      ctx.stroke();
      ctx.restore();

      // 2. X, Y, Z Engineering Axes
      const axes = [
        { pt: [2.15, 0, 0], label: 'X' },
        { pt: [0, -2.05, 0], label: 'Z' },
        { pt: [0, 0, 2.15], label: 'Y' }
      ];
      const origin = project([0, 0, 0], rx, ry, baseScale, cx, cy);
      axes.forEach((ax) => {
        const end = project(ax.pt, rx, ry, baseScale, cx, cy);
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = hexToRgba(palette.accent, 0.36);
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = palette.accent;
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(ax.label, end.x + 5, end.y + 3);
      });

      // 3. Outer Wireframe Octahedron
      const pOct = octVerts.map(v => project(v, rx * 0.9, -ry * 0.65, baseScale, cx, cy));
      ctx.strokeStyle = hexToRgba(palette.accent2, palette.isDark ? 0.42 : 0.34);
      ctx.lineWidth = 1.1;
      octEdges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(pOct[a].x, pOct[a].y);
        ctx.lineTo(pOct[b].x, pOct[b].y);
        ctx.stroke();
      });

      // 4. Primary Faceted Isometric Cube
      const pCube = drawPolyhedron(cubeVerts, cubeFaces, rx, ry, baseScale, cx, cy, palette.isDark ? 0.24 : 0.30, palette.isDark ? 0.72 : 0.58);

      // 5. Inner Core Wireframe Cube (counter-rotating)
      drawPolyhedron(cubeVerts, cubeFaces, -rx * 0.7, ry * 1.4, baseScale * 0.46, cx, cy, palette.isDark ? 0.30 : 0.22, 0.65);

      // 6. Floating Satellite Prism
      if (!opts.compact) {
        const bob = reduced ? 0 : Math.sin(time * 0.002) * 0.14;
        const bobbedSat = satVerts.map(([x, y, z]) => [x, y + bob, z]);
        drawPolyhedron(bobbedSat, cubeFaces, rx, ry * 1.15, baseScale * 0.85, cx, cy, palette.isDark ? 0.28 : 0.34, 0.55);
      }

      // 7. Precision Vertex Nodes & Coordinate Callouts
      pCube.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx === 1 || idx === 6 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = idx === 6 ? palette.accent2 : palette.accent;
        ctx.fill();
      });

      if (!opts.compact) {
        const vTop = pOct[0];
        ctx.fillStyle = hexToRgba(palette.textSec, 0.82);
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillText('V [0, 1, 0]', vTop.x + 8, vTop.y - 4);
      }
    }

    // Pointer interactivity
    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        rotY += dx * 0.008;
        rotX = Math.max(-1.1, Math.min(1.1, rotX + dy * 0.008));
      } else {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = (e.clientX - (rect.left + rect.width / 2)) / Math.max(240, window.innerWidth);
          const ny = (e.clientY - (rect.top + rect.height / 2)) / Math.max(240, window.innerHeight);
          targetTiltY = nx * 0.35;
          targetTiltX = ny * 0.25;
        }
      }
    }, { passive: true });
    window.addEventListener('pointerup', () => { isDragging = false; });

    window.addEventListener('grafika:themechange', () => {
      setTimeout(() => { palette = getPalette(); }, 40);
    });

    function loop(ts) {
      // Only draw when canvas is visible in layout
      if (canvas.offsetParent !== null) {
        drawFrame(ts || 0);
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    return { refreshPalette: () => { palette = getPalette(); } };
  }

  function initHero3D() {
    createSculptureInstance(document.getElementById('gl-hero-3d-canvas'), {
      width: 440,
      height: 360,
      scale: 78,
      speed: 0.0044,
      compact: false
    });

    createSculptureInstance(document.getElementById('gl-cabinet-3d-canvas'), {
      width: 220,
      height: 190,
      scale: 42,
      speed: 0.0038,
      compact: true
    });

    // Wire flagship hero CTA buttons cleanly to existing auth flows
    const ctaReg = document.getElementById('hero-cta-register');
    const ctaLog = document.getElementById('hero-cta-login');
    if (ctaReg) {
      ctaReg.addEventListener('click', () => {
        const anchor = document.getElementById('hero-roles-anchor');
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    if (ctaLog) {
      ctaLog.addEventListener('click', () => {
        const loginTrigger = document.getElementById('btn-open-login') || document.getElementById('btn-topbar-login');
        if (loginTrigger) loginTrigger.click();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHero3D);
  } else {
    initHero3D();
  }
})();
