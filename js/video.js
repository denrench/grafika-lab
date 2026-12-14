/* ==========================================================================
   GRAFIX LAB — VIDEO PLAYER & MEDIA SYSTEM (js/video.js)
   - Supports MP4 & WebM real video playback with lazy-loading (preload="none")
   - Custom GRAFIX LAB controls: Play/Pause, Seek, Time, Volume/Mute, Fullscreen
   - Preserves exact aspect ratio (object-fit: contain), never stretches video
   - Single active video policy + pauseAll() on view switching
   - Persistent local MP4/WebM attachment via IndexedDB for prepared slots
   - Graceful Russian error UI if a file is missing or unsupported
   ========================================================================== */

window.GrafikaVideo = (function () {
  'use strict';

  const IDB_NAME = 'GrafikaVideoLibraryDB';
  const IDB_STORE = 'videos';
  const registry = new Set(); // active HTMLVideoElement instances
  const blobUrlCache = new Map(); // slotId -> objectURL

  // Catalog of video slots across GRAFIX LAB
  const DEFAULT_CATALOG = {
    'home-promo': {
      title: 'Презентация платформы GRAFIX LAB',
      kicker: 'ВИДЕООБЗОР ПЛАТФОРМЫ // GRAFIX LAB',
      desc: 'Познакомьтесь с возможностями цифровой лаборатории инженерной графики: 3D-моделирование, ортогональные проекции, чертёжный редактор и интерактивные уроки.',
      sources: [
        { src: 'assets/videos/grafix-lab-promo.mp4', type: 'video/mp4' }
      ],
      badge: 'MP4 • HD',
      allowAttach: true
    },
    'practice-guide': {
      title: 'Видеоинструкция: как выполнять практические задания',
      kicker: 'ПРАКТИКА // ВИДЕОИНСТРУКЦИЯ',
      desc: 'Краткое руководство по прохождению тестов, разбору ошибок и отправке результатов на проверку преподавателю.',
      sources: [],
      badge: 'MP4 / WebM',
      allowAttach: true
    },
    'builder-demo': {
      title: 'Демонстрация работы в 3D-конструкторе GRAFIX LAB',
      kicker: '3D-КОНСТРУКТОР // ВИДЕОДЕМОНСТРАЦИЯ',
      desc: 'Обзор интерфейса 3D-конструктора, работы с геометрическими фигурами, проекциями и материалами.',
      sources: [
        { src: 'assets/videos/grafix-lab-promo.mp4', type: 'video/mp4' }
      ],
      badge: 'MP4 • 3D',
      allowAttach: true
    }
  };

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // Generate crisp technical SVG poster cover (data URI) matching GRAFIX LAB aesthetic
  function makePosterDataUri(title, kicker) {
    const safeTitle = String(title || 'GRAFIX LAB').slice(0, 56).replace(/[&<>"]/g, '');
    const safeKicker = String(kicker || 'GRAFIX LAB // VIDEO').slice(0, 44).replace(/[&<>"]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0d1117"/>
          <stop offset="55%" stop-color="#141a24"/>
          <stop offset="100%" stop-color="#0b0e14"/>
        </linearGradient>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212,175,55,0.12)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="960" height="540" fill="url(#bg)"/>
      <rect width="960" height="540" fill="url(#grid)"/>
      <rect x="28" y="28" width="904" height="484" rx="18" fill="none" stroke="rgba(212,175,55,0.28)" stroke-width="1.5"/>
      <polygon points="780,145 865,195 865,295 780,345 695,295 695,195" fill="none" stroke="rgba(212,175,55,0.35)" stroke-width="2"/>
      <line x1="780" y1="145" x2="780" y2="245" stroke="rgba(212,175,55,0.25)" stroke-width="1.5" stroke-dasharray="6 5"/>
      <line x1="780" y1="245" x2="865" y2="295" stroke="rgba(212,175,55,0.25)" stroke-width="1.5" stroke-dasharray="6 5"/>
      <line x1="780" y1="245" x2="695" y2="295" stroke="rgba(212,175,55,0.25)" stroke-width="1.5" stroke-dasharray="6 5"/>
      <text x="64" y="96" fill="#D4AF37" font-family="monospace, sans-serif" font-size="16" font-weight="700" letter-spacing="2">${safeKicker}</text>
      <text x="64" y="452" fill="#F8FAFC" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="700">${safeTitle}</text>
      <text x="64" y="486" fill="#94A3B8" font-family="monospace, sans-serif" font-size="14">MP4 / WebM • GRAFIX LAB 3D ENGINEERING STUDIO</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  // IndexedDB helpers for persistent user-attached MP4/WebM files
  function openDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'slotId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveAttachedVideo(slotId, file) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({
        slotId,
        name: file.name,
        type: file.type || 'video/mp4',
        blob: file,
        savedAt: Date.now()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function loadAttachedVideo(slotId) {
    try {
      const db = await openDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(slotId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  }

  async function deleteAttachedVideo(slotId) {
    try {
      const db = await openDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(slotId);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (e) {
      return false;
    }
  }

  function pauseAll(exceptVideo) {
    registry.forEach(vid => {
      if (vid && vid !== exceptVideo && !vid.paused) {
        try { vid.pause(); } catch (e) {}
      }
    });
  }

  function resolveMeta(slotId, overrides) {
    const base = DEFAULT_CATALOG[slotId] || {
      title: 'Обучающий видеоматериал',
      kicker: 'GRAFIX LAB // ВИДЕОУРОК',
      desc: 'Прикрепите видеофайл в формате MP4 или WebM для просмотра прямо в этом разделе.',
      sources: [],
      badge: 'MP4 / WebM',
      allowAttach: true
    };
    return Object.assign({}, base, overrides || {});
  }

  async function mount(target, slotId, overrides) {
    const container = typeof target === 'string' ? document.getElementById(target) : target;
    if (!container) return;

    const meta = resolveMeta(slotId, overrides);
    const attached = await loadAttachedVideo(slotId);
    let activeSources = Array.isArray(meta.sources) ? meta.sources.slice() : [];
    let attachedName = '';

    if (attached && attached.blob) {
      const prevUrl = blobUrlCache.get(slotId);
      if (prevUrl) { try { URL.revokeObjectURL(prevUrl); } catch (e) {} }
      const objUrl = URL.createObjectURL(attached.blob);
      blobUrlCache.set(slotId, objUrl);
      activeSources = [{ src: objUrl, type: attached.type || 'video/mp4' }];
      attachedName = attached.name || 'Прикреплённое видео';
    }

    const hasVideo = activeSources.length > 0;
    const posterUri = meta.poster || makePosterDataUri(meta.title, meta.kicker);
    const compactCls = meta.compact ? ' is-compact' : '';

    container.innerHTML = `
      <div class="glv-card${compactCls}" data-glv-slot="${esc(slotId)}">
        <div class="glv-header">
          <div class="glv-head-text">
            <span class="tech-kicker">${esc(meta.kicker)}</span>
            <h3 class="glv-title">${esc(meta.title)}</h3>
            ${meta.desc ? `<p class="glv-desc">${esc(meta.desc)}</p>` : ''}
          </div>
          <div class="glv-head-actions">
            <span class="glv-format-badge">${esc(attachedName ? '✓ ' + attachedName : meta.badge)}</span>
            ${meta.allowAttach !== false ? `
              <label class="btn-secondary small glv-attach-btn" title="Прикрепить видеофайл MP4 или WebM">
                <input type="file" accept="video/mp4,video/webm,.mp4,.webm" class="glv-file-input" style="display:none;" />
                <span>${hasVideo ? 'Заменить видео' : '+ Прикрепить MP4 / WebM'}</span>
              </label>
            ` : ''}
            ${attached ? `<button type="button" class="mini-btn glv-reset-btn" title="Удалить прикреплённое видео">✕</button>` : ''}
          </div>
        </div>

        ${hasVideo ? `
          <div class="glv-stage" tabindex="0" aria-label="Видеоплеер: ${esc(meta.title)}">
            <video class="glv-video" playsinline preload="none" poster="${posterUri}">
              ${activeSources.map(s => `<source src="${esc(s.src)}" type="${esc(s.type || 'video/mp4')}" />`).join('')}
              Ваш браузер не поддерживает воспроизведение HTML5-видео.
            </video>

            <button type="button" class="glv-big-play" aria-label="Воспроизвести видео">
              <span class="glv-big-play-ring">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>
              </span>
            </button>

            <div class="glv-error-overlay" style="display:none;" role="alert">
              <div class="glv-error-box">
                <div class="glv-error-ico">⚠️</div>
                <strong>Не удалось воспроизвести видео</strong>
                <p>Файл не найден или формат не поддерживается браузером. Используйте MP4 (H.264) или WebM.</p>
                <div class="glv-error-actions">
                  <button type="button" class="btn-secondary small glv-retry-btn">Повторить</button>
                </div>
              </div>
            </div>

            <div class="glv-controls" aria-label="Управление воспроизведением">
              <div class="glv-seek-row">
                <input type="range" class="glv-seek" min="0" max="1000" value="0" step="1" aria-label="Перемотка видео" />
              </div>
              <div class="glv-ctrl-bar">
                <div class="glv-ctrl-left">
                  <button type="button" class="glv-btn glv-play-btn" aria-label="Воспроизвести / Пауза" title="Воспроизвести / Пауза">
                    <svg class="ico-play" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>
                    <svg class="ico-pause" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="display:none;"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                  </button>
                  <span class="glv-time"><span class="glv-cur">00:00</span> / <span class="glv-dur">00:00</span></span>
                </div>
                <div class="glv-ctrl-right">
                  <button type="button" class="glv-btn glv-mute-btn" aria-label="Звук" title="Включить / выключить звук">
                    <svg class="ico-vol" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                    <svg class="ico-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none;"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
                  </button>
                  <input type="range" class="glv-vol-slider" min="0" max="1" step="0.05" value="1" aria-label="Громкость" />
                  <button type="button" class="glv-btn glv-fs-btn" aria-label="На весь экран" title="Полноэкранный режим">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ` : `
          <div class="glv-placeholder" style="background-image:url('${posterUri}')">
            <div class="glv-placeholder-inner">
              <div class="glv-ph-icon">🎬</div>
              <strong>Место для видеоматериала готово</strong>
              <p>Поддерживаются форматы <strong>MP4</strong> и <strong>WebM</strong>. Прикрепите видеофайл кнопкой выше, чтобы смотреть его прямо в этом разделе.</p>
            </div>
          </div>
        `}
      </div>
    `;

    const card = container.querySelector('.glv-card');
    if (!card) return;

    // File attach handler (MP4 / WebM)
    const fileInput = card.querySelector('.glv-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const okExt = /\.(mp4|webm)$/i.test(file.name) || file.type === 'video/mp4' || file.type === 'video/webm';
        if (!okExt) {
          if (window.GrafikaShowToast) window.GrafikaShowToast('Поддерживаются только видеофайлы в формате MP4 и WebM.');
          fileInput.value = '';
          return;
        }
        try {
          await saveAttachedVideo(slotId, file);
          if (window.GrafikaShowToast) window.GrafikaShowToast(`Видео «${file.name}» прикреплено!`);
          await mount(container, slotId, overrides);
        } catch (e) {
          if (window.GrafikaShowToast) window.GrafikaShowToast('Не удалось сохранить видеофайл в браузере.');
        }
      });
    }

    const resetBtn = card.querySelector('.glv-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        await deleteAttachedVideo(slotId);
        if (window.GrafikaShowToast) window.GrafikaShowToast('Прикреплённое видео удалено.');
        await mount(container, slotId, overrides);
      });
    }

    if (!hasVideo) return;

    const stage = card.querySelector('.glv-stage');
    const video = card.querySelector('.glv-video');
    const bigPlay = card.querySelector('.glv-big-play');
    const playBtn = card.querySelector('.glv-play-btn');
    const icoPlay = card.querySelector('.ico-play');
    const icoPause = card.querySelector('.ico-pause');
    const seek = card.querySelector('.glv-seek');
    const curEl = card.querySelector('.glv-cur');
    const durEl = card.querySelector('.glv-dur');
    const muteBtn = card.querySelector('.glv-mute-btn');
    const icoVol = card.querySelector('.ico-vol');
    const icoMuted = card.querySelector('.ico-muted');
    const volSlider = card.querySelector('.glv-vol-slider');
    const fsBtn = card.querySelector('.glv-fs-btn');
    const errOverlay = card.querySelector('.glv-error-overlay');
    const retryBtn = card.querySelector('.glv-retry-btn');

    registry.add(video);

    function syncPlayUI() {
      const playing = !video.paused && !video.ended;
      stage.classList.toggle('is-playing', playing);
      if (icoPlay) icoPlay.style.display = playing ? 'none' : '';
      if (icoPause) icoPause.style.display = playing ? '' : 'none';
    }

    function syncVolumeUI() {
      const muted = video.muted || video.volume === 0;
      if (icoVol) icoVol.style.display = muted ? 'none' : '';
      if (icoMuted) icoMuted.style.display = muted ? '' : 'none';
      if (volSlider) volSlider.value = muted ? '0' : String(video.volume);
    }

    function syncSeekUI() {
      const dur = video.duration || 0;
      const cur = video.currentTime || 0;
      if (curEl) curEl.textContent = formatTime(cur);
      if (durEl) durEl.textContent = formatTime(dur);
      const pct = dur > 0 ? Math.min(1000, Math.round((cur / dur) * 1000)) : 0;
      if (seek) {
        seek.value = String(pct);
        seek.style.setProperty('--glv-pct', `${pct / 10}%`);
      }
    }

    function togglePlay() {
      if (errOverlay && errOverlay.style.display === 'flex') return;
      if (video.paused || video.ended) {
        pauseAll(video);
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (errOverlay) errOverlay.style.display = 'flex';
          });
        }
      } else {
        video.pause();
      }
    }

    if (bigPlay) bigPlay.addEventListener('click', togglePlay);
    if (playBtn) playBtn.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);

    video.addEventListener('play', () => {
      pauseAll(video);
      if (errOverlay) errOverlay.style.display = 'none';
      syncPlayUI();
    });
    video.addEventListener('pause', syncPlayUI);
    video.addEventListener('ended', syncPlayUI);
    video.addEventListener('loadedmetadata', syncSeekUI);
    video.addEventListener('timeupdate', syncSeekUI);
    video.addEventListener('volumechange', syncVolumeUI);

    video.addEventListener('error', () => {
      if (errOverlay) errOverlay.style.display = 'flex';
      syncPlayUI();
    });
    const firstSource = video.querySelector('source');
    if (firstSource) {
      firstSource.addEventListener('error', () => {
        if (errOverlay) errOverlay.style.display = 'flex';
        syncPlayUI();
      });
    }

    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        if (errOverlay) errOverlay.style.display = 'none';
        video.load();
        togglePlay();
      });
    }

    if (seek) {
      seek.addEventListener('input', () => {
        const dur = video.duration || 0;
        if (dur > 0) {
          video.currentTime = (Number(seek.value) / 1000) * dur;
        }
        seek.style.setProperty('--glv-pct', `${Number(seek.value) / 10}%`);
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        if (!video.muted && video.volume === 0) video.volume = 0.8;
        syncVolumeUI();
      });
    }

    if (volSlider) {
      volSlider.addEventListener('input', () => {
        const val = Number(volSlider.value);
        video.volume = val;
        video.muted = val === 0;
        syncVolumeUI();
      });
    }

    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        try {
          if (document.fullscreenElement) {
            document.exitFullscreen();
          } else if (stage.requestFullscreen) {
            stage.requestFullscreen();
          } else if (video.webkitEnterFullscreen) {
            video.webkitEnterFullscreen();
          }
        } catch (e) {}
      });
    }

    stage.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'm' || e.key === 'M') {
        video.muted = !video.muted;
      } else if (e.key === 'f' || e.key === 'F') {
        if (fsBtn) fsBtn.click();
      } else if (e.key === 'ArrowRight') {
        video.currentTime = Math.min(video.duration || 0, video.currentTime + 5);
      } else if (e.key === 'ArrowLeft') {
        video.currentTime = Math.max(0, video.currentTime - 5);
      }
    });

    syncPlayUI();
    syncVolumeUI();
    syncSeekUI();
  }

  function initStaticSlots() {
    const homeEl = document.getElementById('home-promo-video-root');
    if (homeEl) mount(homeEl, 'home-promo');

    const pracEl = document.getElementById('practice-guide-video-root');
    if (pracEl) mount(pracEl, 'practice-guide', { compact: true });

    const builderBtn = document.getElementById('ws-open-video-demo');
    const builderModal = document.getElementById('ws-video-demo-modal');
    const builderClose = document.getElementById('ws-video-demo-close');
    const builderRoot = document.getElementById('ws-video-demo-root');
    if (builderBtn && builderModal && builderRoot) {
      builderBtn.addEventListener('click', () => {
        builderModal.style.display = 'flex';
        mount(builderRoot, 'builder-demo');
      });
      const closeModal = () => {
        pauseAll();
        builderModal.style.display = 'none';
      };
      if (builderClose) builderClose.addEventListener('click', closeModal);
      builderModal.addEventListener('click', (e) => {
        if (e.target === builderModal) closeModal();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initStaticSlots);

  return {
    mount,
    pauseAll,
    initStaticSlots
  };
})();
