/* ==========================================================================
   GRAPHICA LAB — SIGNATURE VISUAL IDENTITY & SUBTLE PARALLAX (js/identity.js)
   Injects:
   - Architectural coordinate markers (non-intrusive background drafting layer)
   - Signature Graphica Element (intersecting isometric cube + projection orbit)
     in Auth Gateway, Cabinet Hero, and Bootloader
   - Compact 3D geometric sigils in major section headers
   - Lightweight GPU-accelerated mouse parallax (respects prefers-reduced-motion)
   ========================================================================== */

(function () {
  'use strict';

  function buildSignatureSVG(size) {
    return `
      <svg class="gl-signature-svg" viewBox="0 0 180 180" width="${size}" height="${size}" aria-hidden="true">
        <defs>
          <linearGradient id="glFaceA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="var(--accent-secondary)" stop-opacity="0.12"/>
          </linearGradient>
          <linearGradient id="glFaceB" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--accent-secondary)" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.08"/>
          </linearGradient>
        </defs>
        <!-- Outer orthographic projection ring -->
        <g class="sig-orbit">
          <circle cx="90" cy="90" r="74" fill="none" stroke="var(--deep-accent)" stroke-opacity="0.26" stroke-width="1" stroke-dasharray="5 6"/>
          <circle cx="90" cy="16" r="2.6" fill="var(--deep-accent)" opacity="0.75"/>
          <circle cx="164" cy="90" r="2.2" fill="var(--accent-secondary)" opacity="0.65"/>
        </g>
        <!-- Drafting crosshair axes -->
        <line x1="12" y1="90" x2="168" y2="90" stroke="var(--deep-accent)" stroke-opacity="0.20" stroke-width="0.9"/>
        <line x1="90" y1="12" x2="90" y2="168" stroke="var(--deep-accent)" stroke-opacity="0.20" stroke-width="0.9"/>
        <!-- Inner floating intersecting isometric geometry -->
        <g class="sig-float">
          <!-- Back wireframe prism -->
          <polygon points="90,26 140,55 140,113 90,142 40,113 40,55" fill="none" stroke="var(--border-tech)" stroke-width="1.2" stroke-dasharray="3 3"/>
          <!-- Primary isometric cube -->
          <polygon points="90,42 128,64 90,86 52,64" fill="url(#glFaceA)" stroke="var(--deep-accent)" stroke-width="1.4"/>
          <polygon points="52,64 90,86 90,130 52,108" fill="url(#glFaceB)" stroke="var(--deep-accent)" stroke-width="1.4"/>
          <polygon points="128,64 90,86 90,130 128,108" fill="var(--object-light)" stroke="var(--deep-accent)" stroke-width="1.4"/>
          <!-- Intersecting orthographic projection plane -->
          <polygon points="90,56 144,87 90,118 36,87" fill="none" stroke="var(--accent-secondary)" stroke-width="1.2" opacity="0.75"/>
          <!-- Precision center node -->
          <circle class="sig-pulse" cx="90" cy="86" r="3.8" fill="var(--deep-accent)"/>
          <circle cx="90" cy="42" r="2.2" fill="var(--accent-secondary)"/>
          <circle cx="128" cy="64" r="2.2" fill="var(--accent-secondary)"/>
          <circle cx="52" cy="64" r="2.2" fill="var(--accent-secondary)"/>
        </g>
      </svg>
    `;
  }

  function buildAccentWireframeSVG(size) {
    return `
      <svg class="gl-signature-svg" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">
        <g class="sig-float">
          <polygon points="60,14 102,38 102,84 60,108 18,84 18,38" fill="none" stroke="var(--deep-accent)" stroke-opacity="0.32" stroke-width="1.2"/>
          <polyline points="18,38 60,62 102,38" fill="none" stroke="var(--deep-accent)" stroke-opacity="0.36" stroke-width="1.1"/>
          <line x1="60" y1="62" x2="60" y2="108" stroke="var(--deep-accent)" stroke-opacity="0.36" stroke-width="1.1"/>
          <polygon points="60,30 84,44 60,58 36,44" fill="var(--object-light)" stroke="var(--accent-secondary)" stroke-opacity="0.55" stroke-width="1"/>
        </g>
      </svg>
    `;
  }

  function buildMiniSigilSVG() {
    return `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="var(--object-light)"/>
        <polyline points="3,7 12,12 21,7"/>
        <line x1="12" y1="12" x2="12" y2="22"/>
      </svg>
    `;
  }

  function injectArchitecturalIdentity() {
    // 1. Subtle architectural coordinate markers in background
    if (!document.querySelector('.gl-arch-coords')) {
      const coords = document.createElement('div');
      coords.className = 'gl-arch-coords';
      coords.setAttribute('aria-hidden', 'true');
      coords.innerHTML = `
        <span class="gl-coord-tag tl">ISO 128 // X·Y·Z</span>
        <span class="gl-coord-tag tr">SCALE 1:1</span>
        <span class="gl-coord-tag bl">00.00 // STUDIO</span>
        <span class="gl-coord-tag br">CAD GRID</span>
      `;
      document.body.prepend(coords);
    }

    // Auth Gateway kept intentionally clean & minimalist (no floating decorative SVGs)

    // 3. Signature Graphica Element inside Student Cabinet Hero
    const cabHero = document.querySelector('#view-home .cabinet-hero-card');
    if (cabHero && !cabHero.querySelector('.gl-cabinet-signature')) {
      const cabSig = document.createElement('div');
      cabSig.className = 'gl-cabinet-signature gl-signature-stage';
      cabSig.dataset.parallax = '10';
      cabSig.innerHTML = buildSignatureSVG(156);
      cabHero.appendChild(cabSig);
    }

    // 4. Compact geometric sigil in major section headers (non-intrusive)
    const sectionSpecs = [
      { sel: '#view-lessons .lab-header-bar > div:first-child, #view-lessons .section-head', code: 'MOD // 01' },
      { sel: '#view-textbook .lab-header-bar > div:first-child, #view-textbook .section-head', code: 'DOC // 02' },
      { sel: '#view-figures .lab-header-bar > div:first-child, #view-figures .section-head', code: 'GEO // 03' },
      { sel: '#view-projection .lab-header-bar > div:first-child, #view-projection .section-head', code: 'PRJ // 04' },
      { sel: '#view-album .lab-header-bar > div:first-child, #view-album .section-head', code: 'ALB // 05' },
      { sel: '#view-builder .lab-header-bar > div:first-child, #view-builder .section-head', code: 'CAD // 06' },
      { sel: '#view-account .lab-header-bar > div:first-child, #view-account .section-head', code: 'PRF // 07' },
      { sel: '#view-teacher .lab-header-bar > div:first-child, #view-teacher .section-head', code: 'TCH // 08' }
    ];

    sectionSpecs.forEach(({ sel, code }) => {
      const head = document.querySelector(sel);
      if (head && !head.querySelector('.gl-section-sigil')) {
        const sigil = document.createElement('div');
        sigil.className = 'gl-section-sigil';
        sigil.innerHTML = `${buildMiniSigilSVG()}<span>${code}</span>`;
        head.prepend(sigil);
      }
    });

    // 5. Subtle GPU-accelerated mouse parallax for signature geometric objects
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      let rafId = null;
      let targetX = 0;
      let targetY = 0;

      window.addEventListener('pointermove', (e) => {
        if (document.body.classList.contains('reduced-motion')) return;
        targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          document.querySelectorAll('.gl-signature-stage[data-parallax]').forEach((el) => {
            const depth = parseFloat(el.dataset.parallax) || 10;
            const dx = (targetX * depth).toFixed(2);
            const dy = (targetY * depth).toFixed(2);
            const base = el.classList.contains('gl-cabinet-signature') ? 'translateY(-50%) ' : '';
            el.style.transform = `${base}translate3d(${dx}px, ${dy}px, 0)`;
          });
        });
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectArchitecturalIdentity);
  } else {
    injectArchitecturalIdentity();
  }
})();
