/* ==========================================================================
   ГРАФИКА LAB — 3D CAD RENDERING & ORTHOGRAPHIC PROJECTION ENGINE (js/engine3d.js)
   Features:
   - True 3D Euler & Orbit Camera transformation (Z-up engineering coordinate system)
   - Painter's Algorithm with Back-Face Culling & Hidden Edge Detection
   - GOST 2.303-68 Line Types:
     * Solid thick lines (Visible contour edges)
     * Dashed lines (Hidden edges behind faces)
     * Dash-dot lines (Axes of symmetry & projection connection rays)
   - Exact Orthographic Ray-Polygon Occlusion Tester for Front (V), Top (H), Left (W)
   - Laser Scan 3D Slice Effect & Progressive Blueprint Drawing
   ========================================================================== */

window.GrafikaEngine3D = (function () {
  'use strict';

  const Models = window.GrafikaModels;

  // Transform a 3D point [x, y, z] (Z-up) using camera yaw (around Z), pitch (around X), and optional perspective
  function transformPoint(pt, yaw, pitch, scale, explodeFactor, partDir, perspDist) {
    let x = pt[0];
    let y = pt[1];
    let z = pt[2];

    if (explodeFactor && partDir) {
      x += partDir[0] * explodeFactor;
      y += partDir[1] * explodeFactor;
      z += partDir[2] * explodeFactor;
    }

    // Rotate around Z axis by yaw
    const cosZ = Math.cos(yaw);
    const sinZ = Math.sin(yaw);
    const x1 = x * cosZ - y * sinZ;
    const y1 = x * sinZ + y * cosZ;
    const z1 = z;

    // Rotate around X axis by pitch
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const depth = y1 * cosX + z1 * sinX;
    const pFactor = perspDist ? (perspDist / Math.max(120, perspDist + depth)) : 1;
    const effScale = scale * pFactor;
    const sx = x1 * effScale;
    const sy = (-z1 * cosX + y1 * sinX) * effScale;

    return { sx, sy, depth, raw: [x, y, z] };
  }

  // Transform normal vector
  function transformNormal(n, yaw, pitch) {
    const cosZ = Math.cos(yaw);
    const sinZ = Math.sin(yaw);
    const x1 = n[0] * cosZ - n[1] * sinZ;
    const y1 = n[0] * sinZ + n[1] * cosZ;
    const z1 = n[2];

    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const nx = x1;
    const ny = -z1 * cosX + y1 * sinX;
    const nz = y1 * cosX + z1 * sinX; // nz < 0 faces camera
    return [nx, ny, nz];
  }

  function getThemeCanvas() {
    if (window.GrafikaAlbumAndTheme && window.GrafikaAlbumAndTheme.getActiveTheme) {
      return window.GrafikaAlbumAndTheme.getActiveTheme().canvas;
    }
    return {
      meshPrimary: '#D6BFA8',
      meshSecondary: '#C8AD92',
      meshAccent: '#BD8D65',
      meshSelected: '#BD8D65',
      edgeVisible: '#40352D',
      edgeHidden: '#BD8D65',
      gridLine: 'rgba(138, 98, 70, 0.14)',
      orthoGrid: 'rgba(138, 98, 70, 0.08)',
      axisX: '#B8564B',
      axisY: '#5B7F58',
      axisZ: '#8A6246',
      dimColor: '#8A6246',
      paperBg: '#FFF9F1',
      inkMain: '#40352D',
      inkAccent: '#8A6246',
      inkHidden: '#BD8D65',
      inkMuted: '#887A6E'
    };
  }

  // Shade hex color by brightness factor [0.72 .. 1.08]
  function shadeColor(hex, factor, alpha) {
    const tc = getThemeCanvas();
    const clean = (hex || tc.meshPrimary).replace('#', '');
    const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.substring(0, 2), 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.substring(2, 4), 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.substring(4, 6), 16) * factor)));
    if (alpha !== undefined && alpha < 1) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    return `rgb(${r}, ${g}, ${b})`;
  }

  // Draw 3D coordinate grid on XY plane (z = gridZ)
  function draw3DFloorGrid(ctx, cx, cy, yaw, pitch, scale, gridZ, radiusUnits, stepPx) {
    const tc = getThemeCanvas();
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = tc.gridLine;

    const maxCoord = radiusUnits * stepPx;
    for (let i = -radiusUnits; i <= radiusUnits; i++) {
      const c = i * stepPx;
      const p1 = transformPoint([-maxCoord, c, gridZ], yaw, pitch, scale);
      const p2 = transformPoint([maxCoord, c, gridZ], yaw, pitch, scale);
      ctx.beginPath();
      ctx.moveTo(cx + p1.sx, cy + p1.sy);
      ctx.lineTo(cx + p2.sx, cy + p2.sy);
      ctx.stroke();

      const q1 = transformPoint([c, -maxCoord, gridZ], yaw, pitch, scale);
      const q2 = transformPoint([c, maxCoord, gridZ], yaw, pitch, scale);
      ctx.beginPath();
      ctx.moveTo(cx + q1.sx, cy + q1.sy);
      ctx.lineTo(cx + q2.sx, cy + q2.sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw X, Y, Z coordinate axes with technical labels
  function draw3DAxes(ctx, cx, cy, yaw, pitch, scale, length) {
    const tc = getThemeCanvas();
    const origin = transformPoint([0, 0, 0], yaw, pitch, scale);
    const axes = [
      { label: 'X', end: [length, 0, 0], color: tc.axisX },
      { label: 'Y', end: [0, length, 0], color: tc.axisY },
      { label: 'Z', end: [0, 0, length], color: tc.axisZ }
    ];

    ctx.save();
    ctx.font = '700 11px "JetBrains Mono", monospace';
    for (const ax of axes) {
      const pEnd = transformPoint(ax.end, yaw, pitch, scale);
      ctx.strokeStyle = ax.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + origin.sx, cy + origin.sy);
      ctx.lineTo(cx + pEnd.sx, cy + pEnd.sy);
      ctx.stroke();

      // Axis endpoint dot & label
      ctx.fillStyle = ax.color;
      ctx.beginPath();
      ctx.arc(cx + pEnd.sx, cy + pEnd.sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(ax.label, cx + pEnd.sx + 6, cy + pEnd.sy + 4);
    }
    ctx.restore();
  }

  // Draw transparent V, H, W projection planes in 3D space
  function drawProjectionPlanes3D(ctx, cx, cy, yaw, pitch, scale) {
    const S = 85;
    const planes = [
      { name: 'V', corners: [[-S, S, -S], [S, S, -S], [S, S, S], [-S, S, S]], color: 'rgba(138, 98, 70, 0.08)', border: 'rgba(138, 98, 70, 0.35)' },
      { name: 'H', corners: [[-S, -S, -S], [S, -S, -S], [S, S, -S], [-S, S, -S]], color: 'rgba(189, 141, 101, 0.08)', border: 'rgba(189, 141, 101, 0.35)' },
      { name: 'W', corners: [[S, -S, -S], [S, S, -S], [S, S, S], [S, -S, S]], color: 'rgba(214, 191, 168, 0.14)', border: 'rgba(138, 98, 70, 0.3)' }
    ];

    ctx.save();
    ctx.font = '700 11px "JetBrains Mono", monospace';
    for (const pl of planes) {
      const pts = pl.corners.map(c => transformPoint(c, yaw, pitch, scale));
      ctx.fillStyle = pl.color;
      ctx.strokeStyle = pl.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(cx + p.sx, cy + p.sy);
        else ctx.lineTo(cx + p.sx, cy + p.sy);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#8A6246';
      ctx.fillText(pl.name, cx + pts[2].sx - 14, cy + pts[2].sy + 14);
    }
    ctx.restore();
  }

  // Draw 3D CAD Dimension Line between two 3D points
  function draw3DDimension(ctx, cx, cy, pA, pB, offsetVec, label, yaw, pitch, scale) {
    const a0 = transformPoint(pA, yaw, pitch, scale);
    const b0 = transformPoint(pB, yaw, pitch, scale);
    const a1 = transformPoint([pA[0] + offsetVec[0], pA[1] + offsetVec[1], pA[2] + offsetVec[2]], yaw, pitch, scale);
    const b1 = transformPoint([pB[0] + offsetVec[0], pB[1] + offsetVec[1], pB[2] + offsetVec[2]], yaw, pitch, scale);

    ctx.save();
    ctx.strokeStyle = '#8A6246';
    ctx.fillStyle = '#8A6246';
    ctx.lineWidth = 1.1;

    // Extension lines
    ctx.beginPath();
    ctx.moveTo(cx + a0.sx, cy + a0.sy);
    ctx.lineTo(cx + a1.sx, cy + a1.sy);
    ctx.moveTo(cx + b0.sx, cy + b0.sy);
    ctx.lineTo(cx + b1.sx, cy + b1.sy);
    ctx.stroke();

    // Dimension line
    ctx.beginPath();
    ctx.moveTo(cx + a1.sx, cy + a1.sy);
    ctx.lineTo(cx + b1.sx, cy + b1.sy);
    ctx.stroke();

    // Midpoint label
    const mx = cx + (a1.sx + b1.sx) / 2;
    const my = cy + (a1.sy + b1.sy) / 2;
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FFF9F1';
    const tw = ctx.measureText(label).width + 10;
    ctx.fillRect(mx - tw / 2, my - 7, tw, 14);
    ctx.strokeRect(mx - tw / 2, my - 7, tw, 14);
    ctx.fillStyle = '#40352D';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, mx, my);
    ctx.restore();
  }

  // Main 3D Mesh Renderer on a 2D Canvas Context
  function renderMesh3D(ctx, mesh, options) {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const cx = (options.cx !== undefined ? options.cx : width / 2) + (options.panX || 0);
    const cy = (options.cy !== undefined ? options.cy : height / 2) + (options.panY || 0);
    const yaw = options.yaw || -0.68;
    const pitch = options.pitch || 0.48;
    const scale = options.scale || 1.8;
    const perspDist = options.projection === 'persp' ? 420 : 0;
    const mode = options.mode || 'solid'; // 'solid' | 'wireframe' | 'hidden' | 'ortho'
    const showAxes = options.showAxes !== false;
    const showGrid = options.showGrid !== false;
    const showHiddenEdges = !!options.showHiddenEdges || mode === 'hidden';
    const showDimensions = !!options.showDimensions;
    const showPlanes = !!options.showPlanes;
    const explodeFactor = options.explodeFactor || 0;
    const scanProgress = options.scanProgress; // null or [0..1]

    if (options.clear !== false) {
      ctx.clearRect(0, 0, width, height);
    }

    if (showGrid) {
      draw3DFloorGrid(ctx, cx, cy, yaw, pitch, scale, options.gridZ !== undefined ? options.gridZ : -42, 5, 28);
    }

    // Soft studio ground contact shadow under the 3D model
    if (mode !== 'wireframe' && mesh && mesh.vertices && mesh.vertices.length > 0) {
      const gz = options.gridZ !== undefined ? options.gridZ : -42;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (let vi = 0; vi < mesh.vertices.length; vi++) {
        const v = mesh.vertices[vi];
        if (v[0] < minX) minX = v[0];
        if (v[0] > maxX) maxX = v[0];
        if (v[1] < minY) minY = v[1];
        if (v[1] > maxY) maxY = v[1];
      }
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;
      const rx3 = Math.max(18, (maxX - minX) * 0.62);
      const ry3 = Math.max(18, (maxY - minY) * 0.62);
      const pCenter = transformPoint([midX + 6, midY + 6, gz], yaw, pitch, scale, 0, null, perspDist);
      const pEdgeX = transformPoint([midX + rx3, midY, gz], yaw, pitch, scale, 0, null, perspDist);
      const pEdgeY = transformPoint([midX, midY + ry3, gz], yaw, pitch, scale, 0, null, perspDist);
      const rPx = Math.max(18, Math.hypot(pEdgeX.sx - pCenter.sx, pEdgeX.sy - pCenter.sy), Math.hypot(pEdgeY.sx - pCenter.sx, pEdgeY.sy - pCenter.sy));
      const ryPx = Math.max(10, rPx * 0.56);
      ctx.save();
      const grad = ctx.createRadialGradient(cx + pCenter.sx, cy + pCenter.sy, rPx * 0.1, cx + pCenter.sx, cy + pCenter.sy, rPx);
      const isDark = document.documentElement.getAttribute('data-mode') === 'dark';
      grad.addColorStop(0, isDark ? 'rgba(0, 0, 0, 0.42)' : 'rgba(15, 23, 42, 0.18)');
      grad.addColorStop(0.65, isDark ? 'rgba(0, 0, 0, 0.16)' : 'rgba(15, 23, 42, 0.06)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx + pCenter.sx, cy + pCenter.sy, rPx, ryPx, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (showPlanes) {
      drawProjectionPlanes3D(ctx, cx, cy, yaw, pitch, scale);
    }

    // Dual-light studio illumination (key directional + soft rim fill)
    const lightDir = Models.vecNorm([-0.45, -0.65, 0.62]);
    const rimDir = Models.vecNorm([0.65, 0.45, 0.48]);

    const hiddenSet = options.hiddenParts || null;
    const selPartId = options.selectedPartId || null;

    const preparedFaces = mesh.faces.map((f, fIdx) => {
      if (hiddenSet && f.partId && hiddenSet.has(f.partId)) {
        return { fIdx, face: f, tPts: [], tNorm: [0, 0, 1], avgDepth: 1e9, isFront: false, brightness: 1, hidden: true };
      }
      const partDir = f.partDir || [0, 0, 0];
      const tPts = f.idx.map(vi => transformPoint(mesh.vertices[vi], yaw, pitch, scale, explodeFactor, partDir, perspDist));
      const tNorm = transformNormal(f.normal, yaw, pitch);
      let avgDepth = 0;
      for (const p of tPts) avgDepth += p.depth;
      avgDepth /= tPts.length;

      // Facing camera if tNorm[2] < 0
      const isFront = tNorm[2] < 0.02;
      const diffuse = Math.max(0, Models.vecDot(f.normal, lightDir));
      const rim = Math.max(0, Models.vecDot(f.normal, rimDir)) * 0.14;
      const spec = (f.material === 'glossy' || f.material === 'metal' || f.material === 'glass')
        ? Math.pow(Math.max(0, -tNorm[2]), 3) * 0.22
        : 0;
      const brightness = Math.min(1.42, 0.72 + diffuse * 0.38 + rim + spec);
      const isPartSel = !!(f.isSelected || (selPartId && f.partId === selPartId));

      return {
        fIdx,
        face: f,
        tPts,
        tNorm,
        avgDepth,
        isFront,
        brightness,
        isPartSel,
        hidden: false
      };
    });

    // Sort faces back-to-front (largest depth to smallest depth)
    const sortedFaces = preparedFaces.slice().sort((a, b) => b.avgDepth - a.avgDepth);

    const tc = getThemeCanvas();

    // 1. Draw solid faces FIRST (Painter's algorithm: strict opaque alpha=1.0 & back-face culling so front faces ALWAYS occlude rear objects)
    for (const pf of sortedFaces) {
      if (pf.hidden) continue;
      if (mode !== 'wireframe' && !pf.isFront) {
        continue; // Strict back-face culling for 100% opaque, solid 3D geometry
      }
      ctx.beginPath();
      pf.tPts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(cx + p.sx, cy + p.sy);
        else ctx.lineTo(cx + p.sx, cy + p.sy);
      });
      ctx.closePath();

      if (mode !== 'wireframe') {
        let baseCol = tc.meshPrimary;
        if (pf.face.customColor) baseCol = pf.face.customColor;
        else if (pf.face.color === '#BD8D65' || pf.face.color === '#B58963') baseCol = tc.meshAccent;
        else if (pf.face.color === '#C8AD92' || pf.face.color === '#CFB69E') baseCol = tc.meshSecondary;
        else if (pf.face.color && pf.face.color !== '#D6BFA8') baseCol = pf.face.color;

        // Material-aware lighting response:
        // Strictly opaque (1.0) for ALL solid materials; translucent ONLY when material === 'glass'
        const mat = pf.face.material || 'matte';
        const fillAlpha = (mat === 'glass') ? 0.46 : 1.0;
        let bFactor = pf.brightness;

        const specDir1 = Models.vecNorm([-0.32, -0.52, 0.79]);
        const specDot = Math.max(0, Models.vecDot(pf.face.normal, specDir1));

        if (mat === 'matte') {
          bFactor = 0.80 + (pf.brightness - 0.78) * 0.92;
        } else if (mat === 'glossy') {
          const spec = Math.pow(specDot, 14);
          bFactor = 0.76 + (pf.brightness - 0.78) * 1.28 + spec * 0.42;
        } else if (mat === 'metal') {
          const spec = Math.pow(specDot, 5);
          const rim = Math.pow(1 - Math.abs(pf.tNorm[2]), 2) * 0.12;
          bFactor = 0.64 + (pf.brightness - 0.78) * 1.55 + spec * 0.34 + rim;
        } else if (mat === 'plastic') {
          const spec = Math.pow(specDot, 10);
          bFactor = 0.80 + (pf.brightness - 0.78) * 1.12 + spec * 0.25;
        } else if (mat === 'glass') {
          const spec = Math.pow(specDot, 16);
          const fresnel = Math.pow(1 - Math.abs(pf.tNorm[2]), 2.2) * 0.28;
          bFactor = 0.96 + (pf.brightness - 0.78) * 0.9 + spec * 0.45 + fresnel;
        } else if (mat === 'wood') {
          const grain = Math.sin((pf.fIdx + 1) * 1.73) * 0.055;
          const satin = Math.pow(specDot, 6) * 0.08;
          bFactor = 0.78 + (pf.brightness - 0.78) * 0.95 + grain + satin;
        } else if (mat === 'stone') {
          const mineral = Math.cos((pf.fIdx + 1) * 2.41) * 0.065;
          bFactor = 0.74 + (pf.brightness - 0.78) * 1.18 + mineral;
        } else if (mat === 'rubber') {
          bFactor = 0.66 + (pf.brightness - 0.78) * 0.76;
        } else if (mat === 'ceramic') {
          const spec = Math.pow(specDot, 12) * 0.22;
          bFactor = 0.86 + (pf.brightness - 0.78) * 0.85 + spec;
        } else if (mat === 'blueprint') {
          baseCol = '#2563EB';
          bFactor = 0.82 + (pf.brightness - 0.78) * 0.9;
        }

        ctx.fillStyle = shadeColor(baseCol, bFactor, fillAlpha);
        ctx.fill();

        // Crisp polygon seam seal (eliminates sub-pixel gaps; bright edge rim for glass)
        if (mat === 'glass') {
          ctx.strokeStyle = shadeColor(baseCol, Math.min(1.45, bFactor * 1.25), 0.72);
          ctx.lineWidth = 1.05;
        } else {
          ctx.strokeStyle = pf.face.isSelected
            ? shadeColor(baseCol, Math.min(1.25, bFactor * 1.06), 1.0)
            : shadeColor(baseCol, bFactor * 0.96, 1.0);
          ctx.lineWidth = 0.85;
        }
        ctx.stroke();
      } else {
        // Wireframe mode
        ctx.strokeStyle = pf.isFront ? tc.edgeVisible : tc.gridLine;
        ctx.lineWidth = pf.isFront ? 1.3 : 0.8;
        ctx.stroke();
      }
    }

    // 2. Optional technical hidden-edge dashed lines (drawn subtly ONLY when showHiddenEdges is explicitly enabled, never making faces transparent)
    if (showHiddenEdges && mode !== 'wireframe') {
      ctx.save();
      ctx.strokeStyle = tc.edgeHidden;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 1.0;
      ctx.setLineDash([4, 4]);
      for (const edge of mesh.edges) {
        if (!edge.isCrease) continue;
        const f0 = preparedFaces[edge.faces[0]];
        const f1 = edge.faces[1] !== undefined ? preparedFaces[edge.faces[1]] : null;
        const isHidden = (!f0.isFront) && (!f1 || !f1.isFront);
        if (isHidden) {
          const partDir = f0.face.partDir || [0, 0, 0];
          const pA = transformPoint(mesh.vertices[edge.a], yaw, pitch, scale, explodeFactor, partDir);
          const pB = transformPoint(mesh.vertices[edge.b], yaw, pitch, scale, explodeFactor, partDir);
          ctx.beginPath();
          ctx.moveTo(cx + pA.sx, cy + pA.sy);
          ctx.lineTo(cx + pB.sx, cy + pB.sy);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3. Draw sharp visible CAD feature edges on front-facing geometry
    if (mode !== 'wireframe') {
      ctx.save();
      for (const edge of mesh.edges) {
        if (!edge.isCrease) continue;
        const f0 = preparedFaces[edge.faces[0]];
        const f1 = edge.faces[1] !== undefined ? preparedFaces[edge.faces[1]] : null;
        if (f0.hidden && (!f1 || f1.hidden)) continue;
        const isVisible = (!f0.hidden && f0.isFront) || (f1 && !f1.hidden && f1.isFront);
        if (isVisible) {
          const isSel = !!(f0.isPartSel || (f1 && f1.isPartSel));
          ctx.strokeStyle = (options.highlightOutline || isSel) ? tc.meshAccent : tc.edgeVisible;
          ctx.lineWidth = (options.highlightOutline || isSel) ? 2.15 : 1.35;
          const partDir = f0.face.partDir || [0, 0, 0];
          const pA = transformPoint(mesh.vertices[edge.a], yaw, pitch, scale, explodeFactor, partDir, perspDist);
          const pB = transformPoint(mesh.vertices[edge.b], yaw, pitch, scale, explodeFactor, partDir, perspDist);
          ctx.beginPath();
          ctx.moveTo(cx + pA.sx, cy + pA.sy);
          ctx.lineTo(cx + pB.sx, cy + pB.sy);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 4. Axes overlay
    if (showAxes) {
      draw3DAxes(ctx, cx, cy, yaw, pitch, scale, options.axisLength || 82);
    }

    // 4b. 3D Distance Measurement Overlay (when 2 objects are measured)
    if (options.measurePair && options.measurePair.a && options.measurePair.b) {
      const mA = transformPoint(options.measurePair.a, yaw, pitch, scale, 0, [0, 0, 0], perspDist);
      const mB = transformPoint(options.measurePair.b, yaw, pitch, scale, 0, [0, 0, 0], perspDist);
      const ax = cx + mA.sx, ay = cy + mA.sy;
      const bx = cx + mB.sx, by = cy + mB.sy;
      ctx.save();
      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath(); ctx.arc(ax, ay, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fill();
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      const lbl = options.measurePair.label || '';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      const tw = ctx.measureText(lbl).width + 14;
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(mx - tw / 2, my - 22, tw, 20);
      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(mx - tw / 2, my - 22, tw, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, mx, my - 8);
      ctx.restore();
    }

    // 5. Optional 3D Dimensions
    if (showDimensions) {
      // Compute bounding box
      let minX = Infinity, maxX = -Infinity;
      let minY = Infinity, maxY = -Infinity;
      let minZ = Infinity, maxZ = -Infinity;
      for (const v of mesh.vertices) {
        if (v[0] < minX) minX = v[0];
        if (v[0] > maxX) maxX = v[0];
        if (v[1] < minY) minY = v[1];
        if (v[1] > maxY) maxY = v[1];
        if (v[2] < minZ) minZ = v[2];
        if (v[2] > maxZ) maxZ = v[2];
      }
      draw3DDimension(ctx, cx, cy, [minX, minY, minZ], [maxX, minY, minZ], [0, -18, 0], `${Math.round(maxX - minX)}`, yaw, pitch, scale);
      draw3DDimension(ctx, cx, cy, [maxX, minY, minZ], [maxX, maxY, minZ], [18, 0, 0], `${Math.round(maxY - minY)}`, yaw, pitch, scale);
      draw3DDimension(ctx, cx, cy, [minX, maxY, minZ], [minX, maxY, maxZ], [-18, 0, 0], `${Math.round(maxZ - minZ)}`, yaw, pitch, scale);
    }

    // 6. Laser Scan Plane Animation Effect (if scanProgress is active in [0..1])
    if (typeof scanProgress === 'number' && scanProgress >= 0 && scanProgress <= 1) {
      const scanZ = 65 - scanProgress * 130;
      const S = 78;
      const corners = [
        [-S, -S, scanZ],
        [S, -S, scanZ],
        [S, S, scanZ],
        [-S, S, scanZ]
      ].map(c => transformPoint(c, yaw, pitch, scale));

      ctx.save();
      ctx.fillStyle = 'rgba(189, 141, 101, 0.22)';
      ctx.strokeStyle = '#8A6246';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#BD8D65';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      corners.forEach((p, i) => {
        if (i === 0) ctx.moveTo(cx + p.sx, cy + p.sy);
        else ctx.lineTo(cx + p.sx, cy + p.sy);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    return sortedFaces;
  }

  // ==========================================================================
  // TRUE ORTHOGRAPHIC PROJECTION & HIDDEN-LINE OCCLUSION ENGINE
  // Views:
  // - 'front' (V): projects along +Y. 2D coords: u = +X, v = -Z, depth = +Y (smaller Y is closer)
  // - 'top'   (H): projects along -Z. 2D coords: u = +X, v = +Y, depth = -Z (larger Z is closer)
  // - 'left'  (W): projects along +X. 2D coords: u = +Y, v = -Z, depth = +X (smaller X is closer)
  // ==========================================================================

  function projectVertexOrtho(pt, viewType) {
    const x = pt[0], y = pt[1], z = pt[2];
    if (viewType === 'front') {
      return { u: x, v: -z, depth: y };
    } else if (viewType === 'top') {
      return { u: x, v: y, depth: -z };
    } else if (viewType === 'left') {
      return { u: y, v: -z, depth: x };
    }
    return { u: x, v: -z, depth: y };
  }

  // Point-in-2D-polygon test (even-odd / winding) with strict interior margin
  function pointStrictlyInPoly2D(pu, pv, polyPts) {
    // Bounding box check
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    for (const p of polyPts) {
      if (p.u < minU) minU = p.u;
      if (p.u > maxU) maxU = p.u;
      if (p.v < minV) minV = p.v;
      if (p.v > maxV) maxV = p.v;
    }
    const eps = 0.35;
    if (pu <= minU + eps || pu >= maxU - eps || pv <= minV + eps || pv >= maxV - eps) {
      return false;
    }

    // Distance to polygon edges check (don't occlude points lying on the boundary of the polygon)
    for (let i = 0; i < polyPts.length; i++) {
      const a = polyPts[i];
      const b = polyPts[(i + 1) % polyPts.length];
      const du = b.u - a.u;
      const dv = b.v - a.v;
      const lenSq = du * du + dv * dv;
      if (lenSq > 0.0001) {
        const t = Math.max(0, Math.min(1, ((pu - a.u) * du + (pv - a.v) * dv) / lenSq));
        const dist = Math.hypot(pu - (a.u + t * du), pv - (a.v + t * dv));
        if (dist < 0.45) return false;
      }
    }

    let inside = false;
    for (let i = 0, j = polyPts.length - 1; i < polyPts.length; j = i++) {
      const xi = polyPts[i].u, yi = polyPts[i].v;
      const xj = polyPts[j].u, yj = polyPts[j].v;
      const intersect = ((yi > pv) !== (yj > pv)) &&
        (pu < (xj - xi) * (pv - yi) / (yj - yi + 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  // Compute exact 2D orthographic visible & hidden segments for a 3D mesh
  function computeOrthoDrawing(mesh, viewType, variantMutation) {
    const projVerts = mesh.vertices.map(v => projectVertexOrtho(v, viewType));

    // Prepare projected polygons for occlusion testing
    const projFaces = mesh.faces.map((f) => {
      const pts = f.idx.map(vi => projVerts[vi]);
      let minDepth = Infinity;
      let avgDepth = 0;
      for (const p of pts) {
        if (p.depth < minDepth) minDepth = p.depth;
        avgDepth += p.depth;
      }
      avgDepth /= pts.length;
      return { pts, minDepth, avgDepth };
    });

    const visibleSegments = [];
    const hiddenSegments = [];
    const seenVisible = new Set();
    const seenHidden = new Set();

    function segKey(u1, v1, u2, v2) {
      const a = `${Math.round(u1 * 2)},${Math.round(v1 * 2)}`;
      const b = `${Math.round(u2 * 2)},${Math.round(v2 * 2)}`;
      return a < b ? `${a}_${b}` : `${b}_${a}`;
    }

    for (const edge of mesh.edges) {
      if (!edge.isCrease) continue;
      const pA = projVerts[edge.a];
      const pB = projVerts[edge.b];
      const len2D = Math.hypot(pB.u - pA.u, pB.v - pA.v);
      if (len2D < 0.8) continue; // Foreshortened perpendicular edge

      // Test midpoint of edge against all faces
      const midU = (pA.u + pB.u) / 2;
      const midV = (pA.v + pB.v) / 2;
      const midDepth = (pA.depth + pB.depth) / 2;

      let occluded = false;
      for (let fIdx = 0; fIdx < projFaces.length; fIdx++) {
        if (edge.faces.includes(fIdx)) continue;
        const pf = projFaces[fIdx];
        // If face is closer to camera than edge midpoint
        if (pf.avgDepth < midDepth - 0.8) {
          if (pointStrictlyInPoly2D(midU, midV, pf.pts)) {
            occluded = true;
            break;
          }
        }
      }

      const key = segKey(pA.u, pA.v, pB.u, pB.v);
      if (!occluded) {
        if (!seenVisible.has(key)) {
          seenVisible.add(key);
          visibleSegments.push({ u1: pA.u, v1: pA.v, u2: pB.u, v2: pB.v });
        }
      } else {
        if (!seenHidden.has(key) && !seenVisible.has(key)) {
          seenHidden.add(key);
          hiddenSegments.push({ u1: pA.u, v1: pA.v, u2: pB.u, v2: pB.v });
        }
      }
    }

    // Filter out hidden segments that lie directly under a visible segment
    const cleanHidden = hiddenSegments.filter(h => {
      const k = segKey(h.u1, h.v1, h.u2, h.v2);
      return !seenVisible.has(k);
    });

    // Optional challenge distractor mutations (for incorrect quiz choices)
    if (variantMutation === 'swap-hidden') {
      // Remove hidden lines or turn them solid
      return { visibleSegments: visibleSegments.concat(cleanHidden), hiddenSegments: [] };
    } else if (variantMutation === 'mirror-u') {
      return {
        visibleSegments: visibleSegments.map(s => ({ u1: -s.u1, v1: s.v1, u2: -s.u2, v2: s.v2 })),
        hiddenSegments: cleanHidden.map(s => ({ u1: -s.u1, v1: s.v1, u2: -s.u2, v2: s.v2 }))
      };
    } else if (variantMutation === 'drop-inner') {
      return {
        visibleSegments: visibleSegments.filter((_, idx) => idx % 3 !== 1),
        hiddenSegments: []
      };
    }

    return { visibleSegments, hiddenSegments: cleanHidden };
  }

  // Render an orthographic engineering drawing onto a 2D canvas
  // Crisp filled GOST 2.307 arrowhead helper
  function drawGostArrow(ctx, x, y, dx, dy, size) {
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const s = size || 6.5;
    const w = s * 0.28;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - ux * s + px * w, y - uy * s + py * w);
    ctx.lineTo(x - ux * s - px * w, y - uy * s - py * w);
    ctx.closePath();
    ctx.fill();
  }

  function renderOrthoView(ctx, mesh, viewType, options) {
    options = options || {};
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const showHidden = options.showHidden !== false;
    const showAxes = options.showAxes !== false;
    const showDims = options.showDims !== false;
    const showSection = !!options.showSection;
    const zoom = options.zoom || 1.0;
    const drawProgress = options.drawProgress !== undefined ? options.drawProgress : 1;

    ctx.clearRect(0, 0, w, h);

    const tc = getThemeCanvas();
    ctx.fillStyle = tc.paperBg || '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Subtle millimeter grid
    ctx.save();
    ctx.strokeStyle = tc.orthoGrid;
    ctx.lineWidth = 0.8;
    const step = 18;
    for (let x = step; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // Crisp ESKD inner frame border
    ctx.strokeStyle = tc.frameBorder || 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.restore();

    const { visibleSegments, hiddenSegments } = computeOrthoDrawing(mesh, viewType, options.variantMutation);

    // Compute exact projected bounding box for auto-centering & crisp zoom scaling
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    const allSegs = visibleSegments.concat(hiddenSegments);
    for (const s of allSegs) {
      minU = Math.min(minU, s.u1, s.u2);
      maxU = Math.max(maxU, s.u1, s.u2);
      minV = Math.min(minV, s.v1, s.v2);
      maxV = Math.max(maxV, s.v1, s.v2);
    }
    if (!isFinite(minU)) { minU = -20; maxU = 20; minV = -20; maxV = 20; }

    const spanU = Math.max(12, maxU - minU);
    const spanV = Math.max(12, maxV - minV);
    const padX = showDims ? 44 : 24;
    const padY = showDims ? 38 : 24;
    const fitScale = Math.min((w - padX * 2) / spanU, (h - padY * 2) / spanV);
    const scale = (options.autoFit === false && options.scale)
      ? options.scale * zoom
      : Math.min(3.4, Math.max(0.28, fitScale)) * zoom;

    const midU = (minU + maxU) / 2;
    const midV = (minV + maxV) / 2;
    const cx = w / 2 - (showDims ? 6 : 0) - midU * scale;
    const cy = h / 2 - (showDims ? 4 : 0) - midV * scale;

    // Optional 45° GOST cross-section hatching inside projected front-facing faces
    if (showSection && mesh.faces && mesh.faces.length && drawProgress >= 0.9) {
      ctx.save();
      ctx.beginPath();
      for (const f of mesh.faces) {
        const pts = f.idx.map(vi => projectVertexOrtho(mesh.vertices[vi], viewType));
        pts.forEach((p, idx) => {
          const sx = cx + p.u * scale;
          const sy = cy + p.v * scale;
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
      }
      ctx.clip();
      ctx.strokeStyle = tc.inkAccent;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 0.9;
      const diag = w + h;
      for (let d = -diag; d < diag; d += 7) {
        ctx.beginPath();
        ctx.moveTo(d, 0);
        ctx.lineTo(d + h, h);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Symmetry centerlines (GOST 2.303 thin dash-dot line)
    if (showAxes) {
      const centerX = cx + midU * scale;
      const centerY = cy + midV * scale;
      ctx.save();
      ctx.strokeStyle = tc.inkMuted;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([12, 3.5, 2, 3.5]);
      ctx.beginPath();
      ctx.moveTo(12, centerY); ctx.lineTo(w - 12, centerY);
      ctx.moveTo(centerX, 12); ctx.lineTo(centerX, h - 12);
      ctx.stroke();
      ctx.restore();
    }

    // Draw hidden edges (GOST 2.303 dashed line S/2)
    if (showHidden && hiddenSegments.length > 0) {
      ctx.save();
      ctx.strokeStyle = tc.inkHidden;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([5, 3.5]);
      const maxH = Math.ceil(hiddenSegments.length * drawProgress);
      for (let i = 0; i < maxH; i++) {
        const s = hiddenSegments[i];
        ctx.beginPath();
        ctx.moveTo(cx + s.u1 * scale, cy + s.v1 * scale);
        ctx.lineTo(cx + s.u2 * scale, cy + s.v2 * scale);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw visible contour edges (GOST 2.303 solid thick line S)
    ctx.save();
    ctx.strokeStyle = tc.inkMain;
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const maxVisCount = Math.ceil(visibleSegments.length * drawProgress);
    for (let i = 0; i < maxVisCount; i++) {
      const s = visibleSegments[i];
      ctx.beginPath();
      ctx.moveTo(cx + s.u1 * scale, cy + s.v1 * scale);
      ctx.lineTo(cx + s.u2 * scale, cy + s.v2 * scale);
      ctx.stroke();
    }
    ctx.restore();

    // Draw GOST 2.307 width & height dimension lines with crisp filled arrows
    if (showDims && visibleSegments.length > 0 && drawProgress >= 0.95) {
      ctx.save();
      ctx.strokeStyle = tc.inkAccent;
      ctx.fillStyle = tc.inkAccent;
      ctx.lineWidth = 0.95;
      ctx.font = '700 10px "JetBrains Mono", monospace';

      const leftX = cx + minU * scale;
      const rightX = cx + maxU * scale;
      const topY = cy + minV * scale;
      const botY = cy + maxV * scale;

      // Horizontal overall dimension (below object)
      const dimY = Math.min(h - 13, botY + 18);
      if (rightX - leftX > 18 && dimY > botY + 6) {
        ctx.beginPath();
        ctx.moveTo(leftX, botY + 2); ctx.lineTo(leftX, dimY + 4);
        ctx.moveTo(rightX, botY + 2); ctx.lineTo(rightX, dimY + 4);
        ctx.moveTo(leftX, dimY); ctx.lineTo(rightX, dimY);
        ctx.stroke();
        drawGostArrow(ctx, leftX, dimY, -1, 0, 6);
        drawGostArrow(ctx, rightX, dimY, 1, 0, 6);
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(maxU - minU)}`, (leftX + rightX) / 2, dimY - 3);
      }

      // Vertical overall dimension (to the right of object)
      const dimX = Math.min(w - 14, rightX + 18);
      if (botY - topY > 18 && dimX > rightX + 6) {
        ctx.beginPath();
        ctx.moveTo(rightX + 2, topY); ctx.lineTo(dimX + 4, topY);
        ctx.moveTo(rightX + 2, botY); ctx.lineTo(dimX + 4, botY);
        ctx.moveTo(dimX, topY); ctx.lineTo(dimX, botY);
        ctx.stroke();
        drawGostArrow(ctx, dimX, topY, 0, -1, 6);
        drawGostArrow(ctx, dimX, botY, 0, 1, 6);
        ctx.save();
        ctx.translate(dimX - 4, (topY + botY) / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(maxV - minV)}`, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    // Zoom badge if zoomed != 100%
    if (Math.abs(zoom - 1.0) > 0.04) {
      ctx.save();
      ctx.fillStyle = tc.inkMuted;
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`М ${Math.round(zoom * 100)}%`, w - 10, 16);
      ctx.restore();
    }
  }

  // Render Complete Monge Epure (All 3 Views + 45-degree Projection Connection Lines)
  function renderMongeEpure(ctx, mesh, options) {
    options = options || {};
    const tc = getThemeCanvas();
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = tc.paperBg || '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    const ox = Math.round(w * 0.50);
    const oy = Math.round(h * 0.50);
    const showHelpers = options.showHelpers !== false;
    const showHidden = options.showHidden !== false;
    const zoom = options.zoom || 1.0;

    // Auto-fit scale to mesh 3D bounding box so complex houses/cars/bridges never clip
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    if (mesh && mesh.vertices && mesh.vertices.length > 0) {
      for (const v of mesh.vertices) {
        minX = Math.min(minX, v[0]); maxX = Math.max(maxX, v[0]);
        minY = Math.min(minY, v[1]); maxY = Math.max(maxY, v[1]);
        minZ = Math.min(minZ, v[2]); maxZ = Math.max(maxZ, v[2]);
      }
    } else {
      minX = -20; maxX = 20; minY = -20; maxY = 20; minZ = -20; maxZ = 20;
    }
    const maxSpan = Math.max(24, maxX - minX, maxY - minY, maxZ - minZ);
    const quadSize = Math.min(ox, oy) - 24;
    const autoSc = Math.min(1.1, Math.max(0.18, (quadSize * 0.78) / maxSpan));
    const sc = autoSc * zoom;
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    const midZ = (minZ + maxZ) / 2;

    // Coordinate axes X, Y, Z and 45 deg bisector
    ctx.save();
    ctx.strokeStyle = tc.frameBorder || 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.strokeStyle = tc.inkAccent;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(10, oy); ctx.lineTo(w - 10, oy);
    ctx.moveTo(ox, 10); ctx.lineTo(ox, h - 10);
    ctx.stroke();

    const bisLen = Math.min(w - ox, h - oy) - 10;
    ctx.strokeStyle = tc.inkHidden;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + bisLen, oy + bisLen);
    ctx.stroke();

    ctx.fillStyle = tc.inkMuted;
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.fillText('V (Спереди)', 10, 18);
    ctx.fillText('W (Сбоку)', ox + 8, 18);
    ctx.fillText('H (Сверху)', 10, h - 10);
    ctx.fillStyle = tc.inkAccent;
    ctx.fillText('45°', ox + bisLen - 22, oy + bisLen - 6);
    ctx.restore();

    // Quadrant centers
    const halfQ = Math.round(Math.min(ox, oy) * 0.52);
    const vCx = ox - halfQ - midX * sc, vCy = oy - halfQ + midZ * sc;
    const hCx = ox - halfQ - midX * sc, hCy = oy + halfQ - midY * sc;
    const wCx = ox + halfQ - midY * sc, wCy = oy - halfQ + midZ * sc;

    // Projection connection rays
    if (showHelpers && mesh && mesh.vertices && mesh.vertices.length > 0) {
      ctx.save();
      ctx.strokeStyle = tc.inkHidden;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([3, 3]);
      for (const xVal of [minX, maxX]) {
        ctx.beginPath();
        ctx.moveTo(vCx + xVal * sc, vCy - minZ * sc);
        ctx.lineTo(hCx + xVal * sc, hCy + maxY * sc);
        ctx.stroke();
      }
      for (const zVal of [minZ, maxZ]) {
        ctx.beginPath();
        ctx.moveTo(vCx + maxX * sc, vCy - zVal * sc);
        ctx.lineTo(wCx + maxY * sc, wCy - zVal * sc);
        ctx.stroke();
      }
      for (const yVal of [minY, maxY]) {
        const rayY = hCy + yVal * sc;
        const turnX = ox + (rayY - oy);
        ctx.beginPath();
        ctx.moveTo(hCx + maxX * sc, rayY);
        ctx.lineTo(turnX, rayY);
        ctx.lineTo(turnX, wCy - maxZ * sc);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSubView(viewType, subCx, subCy) {
      const { visibleSegments, hiddenSegments } = computeOrthoDrawing(mesh, viewType);
      if (showHidden) {
        ctx.save();
        ctx.strokeStyle = tc.inkHidden;
        ctx.lineWidth = 0.9;
        ctx.setLineDash([3, 3]);
        for (const s of hiddenSegments) {
          ctx.beginPath();
          ctx.moveTo(subCx + s.u1 * sc, subCy + s.v1 * sc);
          ctx.lineTo(subCx + s.u2 * sc, subCy + s.v2 * sc);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = tc.inkMain;
      ctx.lineWidth = 1.45;
      ctx.lineCap = 'round';
      for (const s of visibleSegments) {
        ctx.beginPath();
        ctx.moveTo(subCx + s.u1 * sc, subCy + s.v1 * sc);
        ctx.lineTo(subCx + s.u2 * sc, subCy + s.v2 * sc);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawSubView('front', vCx, vCy);
    drawSubView('top', hCx, hCy);
    drawSubView('left', wCx, wCy);
  }

  // Exact front-to-back 2D face hit-test for clicking objects or painting individual faces
  function hitTestFace(mesh, options, mx, my) {
    if (!mesh || !mesh.faces || !mesh.faces.length) return null;
    const cx = options.cx;
    const cy = options.cy;
    const yaw = options.yaw || -0.68;
    const pitch = options.pitch || 0.48;
    const scale = options.scale || 1.8;

    const candidates = [];
    for (let fIdx = 0; fIdx < mesh.faces.length; fIdx++) {
      const f = mesh.faces[fIdx];
      const tNorm = transformNormal(f.normal, yaw, pitch);
      if (tNorm[2] >= 0.02) continue; // back-facing
      const tPts = f.idx.map(vi => transformPoint(mesh.vertices[vi], yaw, pitch, scale, 0, [0, 0, 0]));
      let avgDepth = 0;
      const poly2d = tPts.map(p => {
        avgDepth += p.depth;
        return [cx + p.sx, cy + p.sy];
      });
      avgDepth /= tPts.length;
      candidates.push({ fIdx, face: f, poly2d, avgDepth });
    }
    // Front-to-back: smallest depth first
    candidates.sort((a, b) => a.avgDepth - b.avgDepth);

    function ptInPoly(x, y, poly) {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1];
        const xj = poly[j][0], yj = poly[j][1];
        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    }

    for (const c of candidates) {
      if (ptInPoly(mx, my, c.poly2d)) {
        return {
          fIdx: c.fIdx,
          itemId: c.face.itemId,
          localFaceIdx: c.face.localFaceIdx,
          face: c.face
        };
      }
    }
    return null;
  }

  return {
    transformPoint,
    renderMesh3D,
    hitTestFace,
    computeOrthoDrawing,
    renderOrthoView,
    renderMongeEpure
  };
})();
