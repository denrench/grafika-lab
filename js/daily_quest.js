/* ==========================================================================
   GRAFIX LAB — DAILY QUEST SYSTEM (ASIA/ALMATY TIMEZONE, +5 GRAFIX POINTS)
   (js/daily_quest.js)
   Unifies: TEXTBOOK -> 2D DRAFTING -> 3D CONSTRUCTOR -> SUBMIT & +5 PTS
   - Deterministic calendar-day rotation in Asia/Almaty (UTC+5)
   - Teacher custom daily quest override support
   - 4-step progress tracker (not_started | in_progress | done)
   - Server-verified one-time +5 GRAFIX Points reward per date
   - History of previous daily quests + unified Student Progress Hub sync
   ========================================================================== */

window.GrafikaDailyQuest = (function () {
  'use strict';

  const LOCAL_KEY = 'grafika_daily_quests_v1';

  const QUEST_POOL = [
    {
      id: 'dq_ch1_plate', chapterId: 1,
      title: 'От теории к 3D: базовая пластина',
      step1: 'Пройдите Главу 1 учебника и изучите основы инженерной графики',
      step2: 'Постройте контур пластины с подписью в Чертёжном редакторе',
      step3: 'Создайте 3D-модель пластины в 3D-конструкторе по чертежу',
      step4: 'Отправьте результат и завершите задание дня'
    },
    {
      id: 'dq_ch2_lines', chapterId: 2,
      title: 'Типы линий ГОСТ 2.303 и объёмный блок',
      step1: 'Изучите Главу 2 учебника (сплошные, штриховые и осевые линии)',
      step2: 'Выполните чертёж с 3 типами линий в Чертёжном редакторе',
      step3: 'Соберите деталь с пазом в 3D-конструкторе и включите ортогональные виды',
      step4: 'Подтвердите выполнение и получите +5 GRAFIX Points'
    },
    {
      id: 'dq_ch5_solids', chapterId: 5,
      title: 'Геометрическая композиция из 3 тел',
      step1: 'Повторите Главу 5 учебника (многогранники и тела вращения)',
      step2: 'Начертите проекции призмы и цилиндра с осями в Чертёжном редакторе',
      step3: 'Постройте композицию из призмы, цилиндра и конуса в 3D-конструкторе',
      step4: 'Завершите задание дня и зафиксируйте награду'
    },
    {
      id: 'dq_ch6_ortho', chapterId: 6,
      title: 'Три ортогональные проекции (V, H, W)',
      step1: 'Изучите Главу 6 учебника по методу Монжа и линиям связи',
      step2: 'Постройте главный вид и вид сверху с направляющими в Чертёжном редакторе',
      step3: 'Перенесите чертёж в 3D-конструктор и сравните проекции V, H, W',
      step4: 'Отправьте результат и завершите задание дня'
    },
    {
      id: 'dq_ch7_hidden', chapterId: 7,
      title: 'Деталь со скрытым внутренним пазом',
      step1: 'Изучите Главу 7 учебника (невидимые контуры и штриховые линии)',
      step2: 'Постройте корпус со штриховым каналом в Чертёжном редакторе',
      step3: 'Создайте деталь с вырезом (CSG или блок с пазом) в 3D-конструкторе',
      step4: 'Подтвердите результат и получите +5 GRAFIX Points'
    },
    {
      id: 'dq_ch8_flange', chapterId: 8,
      title: 'Машиностроительный фланец с отверстиями',
      step1: 'Изучите Главу 8 учебника (тела вращения и соосные отверстия)',
      step2: 'Начертите фланец с отверстиями и осями в Чертёжном редакторе',
      step3: 'Создайте 3D-модель фланца или шестерни в 3D-конструкторе',
      step4: 'Завершите задание дня и получите награду'
    },
    {
      id: 'dq_ch10_dims', chapterId: 10,
      title: 'Правила нанесения размеров ГОСТ 2.307',
      step1: 'Изучите Главу 10 учебника (размерные линии и обозначения Ø, R)',
      step2: 'Нанесите минимум 2 размера на чертёж в Чертёжном редакторе',
      step3: 'Включите 3D-линейку и проверьте габариты своей 3D-модели',
      step4: 'Отправьте работу и завершите задание дня'
    },
    {
      id: 'dq_arch_house', chapterId: 12,
      title: 'Архитектурный проект: современный 3D-дом',
      step1: 'Изучите Главу 12 учебника (переход от чертежа к 3D-модели)',
      step2: 'Выполните эскиз плана основания дома в Чертёжном редакторе',
      step3: 'Создайте или доработайте 3D-модель дома с крышей и окнами в 3D-конструкторе',
      step4: 'Завершите задание дня и получите +5 GRAFIX Points'
    }
  ];

  let customQuestCache = null;

  function getAlmatyDateStr() {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Almaty',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date());
    } catch (e) {
      const d = new Date(Date.now() + 5 * 3600 * 1000);
      return d.toISOString().slice(0, 10);
    }
  }

  function getQuestForDate(dateStr) {
    if (customQuestCache && customQuestCache.date === dateStr) {
      return {
        id: customQuestCache.id,
        chapterId: customQuestCache.chapterId || 1,
        title: customQuestCache.title,
        step1: customQuestCache.step1,
        step2: customQuestCache.step2,
        step3: customQuestCache.step3,
        step4: customQuestCache.step4,
        isCustomTeacher: true
      };
    }
    // Deterministic hash of YYYY-MM-DD so every user gets the exact same quest for that Asia/Almaty day
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) {
      hash = ((hash * 31) + dateStr.charCodeAt(i)) % 100000;
    }
    return QUEST_POOL[hash % QUEST_POOL.length];
  }

  function loadAllRecords() {
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (user && user.dailyQuests && typeof user.dailyQuests === 'object') {
      return user.dailyQuests;
    }
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {};
  }

  function saveAllRecords(records) {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(records)); } catch (e) {}
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (user && user.role === 'student') {
      user.dailyQuests = records;
      window.GrafikaAuth.saveCurrentUser(user);
    }
  }

  function getTodayState() {
    const today = getAlmatyDateStr();
    const quest = getQuestForDate(today);
    const records = loadAllRecords();
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    const serverClaimed = Boolean(user && Array.isArray(user.dailyRewardDates) && user.dailyRewardDates.includes(today));

    let rec = records[today];
    if (!rec) {
      rec = {
        date: today,
        questId: quest.id,
        title: quest.title,
        chapterId: quest.chapterId,
        steps: { s1: 'not_started', s2: 'not_started', s3: 'not_started', s4: 'not_started' },
        completed: false,
        rewardClaimed: serverClaimed,
        rewardPoints: 5
      };
    } else {
      rec.title = quest.title;
      rec.chapterId = quest.chapterId;
      if (serverClaimed) {
        rec.rewardClaimed = true;
        rec.completed = true;
        rec.steps = { s1: 'done', s2: 'done', s3: 'done', s4: 'done' };
      }
    }

    // Auto-sync real progress from Textbook (s1), Drafting (s2), and 3D Builder (s3)
    if (user && !rec.rewardClaimed) {
      const readCh = Array.isArray(user.readChapters) ? user.readChapters.map(Number) : [];
      if (readCh.includes(Number(quest.chapterId))) rec.steps.s1 = 'done';
      const dw = Array.isArray(user.draftingWorks) ? user.draftingWorks : [];
      if (dw.some(w => Number(w.chapterId) === Number(quest.chapterId))) rec.steps.s2 = 'done';
    }

    return { today, quest, rec, records };
  }

  function markStepStatus(stepKey, status) {
    const { today, quest, rec, records } = getTodayState();
    if (rec.rewardClaimed) return;
    if (rec.steps[stepKey] === 'done' && status === 'in_progress') return;
    rec.steps[stepKey] = status;
    records[today] = rec;
    saveAllRecords(records);
    renderDailyQuestCard();
  }

  function markStepDone(stepKey) {
    markStepStatus(stepKey, 'done');
  }

  async function completeAndClaim() {
    const { today, quest, rec, records } = getTodayState();
    if (rec.rewardClaimed) {
      if (window.showToast) window.showToast('Награда за сегодняшнее задание дня уже получена!');
      return;
    }
    if (rec.steps.s1 !== 'done' || rec.steps.s2 !== 'done' || rec.steps.s3 !== 'done') {
      if (window.showToast) window.showToast('Сначала завершите Шаги 1, 2 и 3 (Учебник, Чертёжный редактор и 3D-конструктор).');
      return;
    }

    rec.steps.s4 = 'done';
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;

    if (user && user.role === 'student' && window.GrafikaApi && window.GrafikaApi.claimDailyQuestReward) {
      const resp = await window.GrafikaApi.claimDailyQuestReward({
        date: today,
        questId: quest.id,
        title: quest.title,
        steps: rec.steps
      });
      if (resp && resp.ok && resp.data && resp.data.user) {
        window.GrafikaAuth.saveCurrentUser(resp.data.user);
        rec.completed = true;
        rec.rewardClaimed = true;
        records[today] = rec;
        saveAllRecords(records);
        if (window.GrafikaEdu && window.GrafikaEdu.syncAllAccountUI) window.GrafikaEdu.syncAllAccountUI();
        renderDailyQuestCard();
        renderUnifiedProgressHub();
        if (window.showToast) window.showToast('🏆 Задание дня выполнено! Начислено +5 GRAFIX Points!');
        return;
      }
      if (resp && resp.data && resp.data.alreadyClaimed) {
        rec.completed = true;
        rec.rewardClaimed = true;
        records[today] = rec;
        saveAllRecords(records);
        renderDailyQuestCard();
        if (window.showToast) window.showToast('Награда за сегодня уже была начислена ранее.');
        return;
      }
    }

    // Offline / static GitHub Pages fallback (still strictly once per Asia/Almaty date!)
    rec.completed = true;
    rec.rewardClaimed = true;
    rec.completedAt = today;
    records[today] = rec;
    if (user && user.role === 'student') {
      if (!Array.isArray(user.dailyRewardDates)) user.dailyRewardDates = [];
      if (!user.dailyRewardDates.includes(today)) {
        user.dailyRewardDates.push(today);
        user.points = (Number(user.points) || 0) + 5;
        user.bonusPoints = (Number(user.bonusPoints) || 0) + 5;
        if (!Array.isArray(user.pointsLedger)) user.pointsLedger = [];
        user.pointsLedger.unshift({ date: today, delta: '+5', reason: `Задание дня (${today}): ${quest.title}` });
      }
    }
    saveAllRecords(records);
    if (window.GrafikaEdu && window.GrafikaEdu.syncAllAccountUI) window.GrafikaEdu.syncAllAccountUI();
    renderDailyQuestCard();
    renderUnifiedProgressHub();
    if (window.showToast) window.showToast('🏆 Задание дня выполнено! Начислено +5 GRAFIX Points!');
  }

  function statusLabel(st) {
    if (st === 'done') return 'Выполнено';
    if (st === 'in_progress') return 'В процессе';
    return 'Не начато';
  }

  function renderDailyQuestCard() {
    const host = document.getElementById('daily-quest-home-card');
    if (!host) return;
    const { today, quest, rec, records } = getTodayState();
    const doneCnt = ['s1', 's2', 's3', 's4'].filter(k => rec.steps[k] === 'done').length;
    const pct = Math.round((doneCnt / 4) * 100);
    const readyToClaim = !rec.rewardClaimed && rec.steps.s1 === 'done' && rec.steps.s2 === 'done' && rec.steps.s3 === 'done';

    const historyKeys = Object.keys(records).filter(d => d !== today).sort().reverse().slice(0, 5);
    const historyHtml = historyKeys.length ? `
      <div class="dq-history-box">
        <div class="dq-hist-title">История предыдущих заданий дня</div>
        <div class="dq-hist-list">
          ${historyKeys.map(d => {
            const h = records[d];
            return `<div class="dq-hist-row"><span>${d} — ${h.title || 'Задание дня'}</span><strong class="${h.rewardClaimed ? 'is-ok' : 'is-miss'}">${h.rewardClaimed ? '✓ +5 PTS' : 'Не завершено'}</strong></div>`;
          }).join('')}
        </div>
      </div>
    ` : '';

    host.innerHTML = `
      <div class="dq-head">
        <div>
          <span class="tech-kicker">ЗАДАНИЕ ДНЯ // ${today} (ASIA/ALMATY)${quest.isCustomTeacher ? ' • ОТ ПРЕПОДАВАТЕЛЯ' : ''}</span>
          <h3 class="dq-title">${quest.title}</h3>
        </div>
        <div class="dq-reward-badge ${rec.rewardClaimed ? 'claimed' : ''}">
          ${rec.rewardClaimed ? '✓ +5 GRAFIX Points получено' : '🏆 Награда: +5 GRAFIX Points'}
        </div>
      </div>

      <div class="dq-progress-wrap">
        <div class="dq-progress-meta">
          <span>Прогресс задания дня: <strong>${doneCnt} / 4 этапов</strong></span>
          <strong>${pct}%</strong>
        </div>
        <div class="lp-track"><div class="lp-fill" style="width:${pct}%;"></div></div>
      </div>

      <div class="dq-steps-grid">
        <div class="dq-step-card st-${rec.steps.s1}">
          <div class="dq-step-top"><span class="dq-step-num">ШАГ 1</span><span class="dq-st-pill">${statusLabel(rec.steps.s1)}</span></div>
          <p>${quest.step1}</p>
          <button type="button" class="mini-btn" data-dq-go="s1">${rec.steps.s1 === 'done' ? '✓ Глава изучена' : '📚 Открыть учебник →'}</button>
        </div>
        <div class="dq-step-card st-${rec.steps.s2}">
          <div class="dq-step-top"><span class="dq-step-num">ШАГ 2</span><span class="dq-st-pill">${statusLabel(rec.steps.s2)}</span></div>
          <p>${quest.step2}</p>
          <button type="button" class="mini-btn" data-dq-go="s2">${rec.steps.s2 === 'done' ? '✓ Чертёж готов' : '📐 Чертёжный редактор →'}</button>
        </div>
        <div class="dq-step-card st-${rec.steps.s3}">
          <div class="dq-step-top"><span class="dq-step-num">ШАГ 3</span><span class="dq-st-pill">${statusLabel(rec.steps.s3)}</span></div>
          <p>${quest.step3}</p>
          <button type="button" class="mini-btn" data-dq-go="s3">${rec.steps.s3 === 'done' ? '✓ 3D-модель готова' : '🧱 3D-конструктор →'}</button>
        </div>
        <div class="dq-step-card st-${rec.steps.s4}">
          <div class="dq-step-top"><span class="dq-step-num">ШАГ 4</span><span class="dq-st-pill">${statusLabel(rec.steps.s4)}</span></div>
          <p>${quest.step4}</p>
          <button type="button" class="btn-primary small" id="dq-claim-btn" ${rec.rewardClaimed ? 'disabled' : ''}>
            ${rec.rewardClaimed ? '✓ Выполнено (+5 PTS)' : (readyToClaim ? '🏆 Завершить и получить +5 PTS' : 'Завершить задание')}
          </button>
        </div>
      </div>
      ${historyHtml}
    `;

    host.querySelector('[data-dq-go="s1"]')?.addEventListener('click', () => {
      markStepStatus('s1', 'in_progress');
      if (window.GrafikaTextbook && window.GrafikaTextbook.openChapter) {
        window.GrafikaTextbook.openChapter(quest.chapterId);
      }
      if (typeof window.GrafikaSwitchView === 'function') window.GrafikaSwitchView('textbook');
    });
    host.querySelector('[data-dq-go="s2"]')?.addEventListener('click', () => {
      markStepStatus('s2', 'in_progress');
      if (window.GrafikaDraftingTasks && window.GrafikaDraftingTasks.openChapterAssignment) {
        window.GrafikaDraftingTasks.openChapterAssignment(quest.chapterId);
      } else if (typeof window.GrafikaSwitchView === 'function') {
        window.GrafikaSwitchView('drafting');
      }
    });
    host.querySelector('[data-dq-go="s3"]')?.addEventListener('click', () => {
      markStepStatus('s3', 'in_progress');
      if (typeof window.GrafikaSwitchView === 'function') window.GrafikaSwitchView('builder');
    });
    host.querySelector('#dq-claim-btn')?.addEventListener('click', completeAndClaim);
  }

  // ---- UNIFIED STUDENT PROGRESS HUB (Section 8) ----
  function renderUnifiedProgressHub() {
    const host = document.getElementById('unified-progress-hub');
    if (!host) return;
    const user = window.GrafikaAuth ? window.GrafikaAuth.getCurrentUser() : null;
    if (!user) return;
    const readCount = Array.isArray(user.readChapters) ? user.readChapters.length : 0;
    const pracDone = user.practiceResults ? Object.values(user.practiceResults).filter(r => r && r.status === 'done').length : 0;
    const draftCount = Array.isArray(user.draftingWorks) ? user.draftingWorks.length : 0;
    const modelsCount = Array.isArray(user.savedConstructions) ? user.savedConstructions.length : 0;
    const dailyDone = Array.isArray(user.dailyRewardDates) ? user.dailyRewardDates.length : 0;
    const totalPts = Number(user.points) || 0;
    const bonusPts = Number(user.bonusPoints) || (dailyDone * 5);
    const basePts = Math.max(0, totalPts - bonusPts);
    const overallPct = Math.min(100, Math.round(((readCount / 12) * 35) + ((pracDone / 36) * 35) + (Math.min(draftCount, 6) / 6 * 15) + (Math.min(modelsCount + dailyDone, 5) / 5 * 15)));

    host.innerHTML = `
      <div class="uph-head">
        <div>
          <span class="tech-kicker">ЕДИНАЯ СИСТЕМА ПРОГРЕССА СТУДЕНТА</span>
          <h3 style="margin:2px 0 0;">Сводка по всем разделам GRAFIX LAB</h3>
        </div>
        <div class="uph-overall-pill">Общий прогресс: <strong>${overallPct}%</strong></div>
      </div>
      <div class="lp-track" style="margin:10px 0 14px;"><div class="lp-fill" style="width:${overallPct}%;"></div></div>
      <div class="uph-grid">
        <div class="uph-card"><span>📚 Главы учебника</span><strong>${readCount} / 12</strong></div>
        <div class="uph-card"><span>✅ Практика</span><strong>${pracDone} / 36</strong></div>
        <div class="uph-card"><span>📐 Чертежи CAD</span><strong>${draftCount}</strong></div>
        <div class="uph-card"><span>🧱 3D-модели</span><strong>${modelsCount}</strong></div>
        <div class="uph-card"><span>🗓 Задания дня</span><strong>${dailyDone}</strong></div>
        <div class="uph-card"><span>⭐ Основные / Бонус</span><strong>${basePts} + ${bonusPts} PTS</strong></div>
      </div>
    `;
  }

  function init() {
    if (window.GrafikaApi && window.GrafikaApi.getCustomDailyQuest) {
      window.GrafikaApi.getCustomDailyQuest().then(r => {
        if (r && r.ok && r.data && r.data.quest) {
          customQuestCache = r.data.quest;
          renderDailyQuestCard();
        }
      }).catch(() => {});
    }
    renderDailyQuestCard();
    renderUnifiedProgressHub();

    // Auto-complete Step 3 when student saves or builds a 3D model
    document.getElementById('ws-top-save')?.addEventListener('click', () => markStepDone('s3'));
    document.getElementById('b-save-construction')?.addEventListener('click', () => markStepDone('s3'));
    // Auto-complete Step 1 when student marks a textbook chapter read
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#tb-mark-read-btn')) {
        setTimeout(() => { markStepDone('s1'); renderUnifiedProgressHub(); }, 120);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 180));
  else setTimeout(init, 180);

  return { init, renderDailyQuestCard, renderUnifiedProgressHub, markStepDone, markStepStatus, getAlmatyDateStr, getTodayState };
})();
