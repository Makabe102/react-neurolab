/**
 * React NeuroLab — Головний контролер 7 когнітивних студій вивчення React 19
 */
(function () {
  const Store = window.NeuroStorage;
  const Engine = window.MiniReactEngine;
  const BOOKS = window.MEMORY_BOOKS || [];
  const ROOMS = window.MEMORY_PALACE_ROOMS || [];
  const SPRINT = window.SPRINT_14_DAYS || [];
  const LESSONS = window.REACT_LESSONS || [];
  const FEYNMAN = window.FEYNMAN_TOPICS || [];
  const CARDS = window.SRS_CARDS || [];
  const DRILLS = window.INTERLEAVE_DRILLS || [];
  const LABS = window.REACT_LABS || [];

  let state = Store.loadState();

  // Active UI pointers
  let activePhaseFilter = 'all';
  let activeLessonId = LESSONS[0] ? LESSONS[0].id : null;
  let srsQueue = [];
  let srsIndex = 0;
  let srsFlipped = false;
  let activeFeynmanId = FEYNMAN[0] ? FEYNMAN[0].id : null;
  let activeRoomId = ROOMS[0] ? ROOMS[0].id : null;
  let drillFilter = 'mix';
  let drillDeck = [];
  let drillIdx = 0;
  let drillAnswered = false;
  let drillConfidence = 'sure';
  let activeLabIdx = 0;
  let labHintStep = 0;

  // Pomodoro Focused / Diffuse state
  let pomoMode = 'focus'; // 'focus' (25m) | 'diffuse' (5m)
  let pomoTotalSec = 25 * 60;
  let pomoLeftSec = 25 * 60;
  let pomoRunning = false;
  let pomoTimerId = null;

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    const stack = $('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 260);
    }, 2900);
  }

  /* ==================== THEME & NAVIGATION ==================== */

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    const lbl = $('theme-toggle-label');
    if (lbl) lbl.textContent = t === 'dark' ? 'Світла паперова тема' : 'Темна тема (Еспресо)';
    const meta = $('meta-theme-color');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#141210' : '#fbf8f3');
    state.theme = t;
    Store.saveState(state);
  }

  function switchTab(tabId) {
    state.activeTab = tabId;
    Store.saveState(state);

    document.querySelectorAll('.rail-item, .dock-btn').forEach((btn) => {
      const on = btn.dataset.tab === tabId;
      btn.classList.toggle('active', on);
      if (btn.hasAttribute('aria-selected')) btn.setAttribute('aria-selected', String(on));
    });

    document.querySelectorAll('.studio-panel').forEach((p) => {
      const on = p.id === `panel-${tabId}`;
      p.hidden = !on;
      p.classList.toggle('active', on);
    });

    if (tabId === 'srs') refreshSrsView();
    if (tabId === 'practice') renderActiveLab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderGlobalMetrics() {
    const srsStats = Store.getSrsStats(state, CARDS);
    $('stat-streak').textContent = `${Store.computeStreak(state)} дн.`;
    $('stat-retention').textContent = `${srsStats.retentionPct}%`;
    $('stat-focus-min').textContent = `${state.focusMinutes || 0} хв`;
    $('stat-xp').textContent = `${state.xp || 0} XP`;

    $('badge-roadmap').textContent = `${state.completedLessons.length}/${LESSONS.length}`;
    $('badge-srs').textContent = String(srsStats.due);
    $('hero-due-count').textContent = String(srsStats.due);
    $('badge-feynman').textContent = `${Object.values(state.feynman).filter((x) => x.score >= 70).length}/${FEYNMAN.length}`;
    $('badge-palace').textContent = `${state.palacePassed.length}/${ROOMS.length}`;
    $('badge-interleave').textContent = `${state.drillMastered.length}/${DRILLS.length}`;
    $('badge-practice').textContent = `${state.completedLabs.length}/${LABS.length}`;
    $('badge-sprint').textContent = `${state.sprintDone.length}/${SPRINT.length}`;
    $('drill-mistakes-cnt').textContent = String(state.drillWrong.length);
  }

  /* ==================== POMODORO FOCUSED / DIFFUSE TIMER ==================== */

  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updatePomoUI() {
    const card = document.querySelector('.pomo-card');
    const txt = formatClock(pomoLeftSec);
    $('pomo-time-display').textContent = txt;
    $('mobile-pomo-time').textContent = txt;
    $('pomo-toggle-btn').textContent = pomoRunning ? 'Пауза' : 'Старт';
    $('pomo-mode-label').textContent = pomoMode === 'focus' ? 'Фокус · 25 хв' : 'Розсіяний · 5 хв';
    $('pomo-tip').textContent =
      pomoMode === 'focus'
        ? 'Чергуй 25 хв фокусу і 5 хв перерви — мозок формує нейронні зв’язки саме під час відпочинку.'
        : 'Відійди від екрана на 5 хв! У розсіяному режимі (Diffuse Mode) мозок сам склеює нові патерни React.';
    if (card) card.classList.toggle('is-diffuse', pomoMode === 'diffuse');
    const pct = Math.round(((pomoTotalSec - pomoLeftSec) / pomoTotalSec) * 100);
    $('pomo-bar-fill').style.width = `${pct}%`;

    document.querySelectorAll('.pomo-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pomo === pomoMode);
    });
  }

  function setPomoMode(mode) {
    pomoRunning = false;
    if (pomoTimerId) clearInterval(pomoTimerId);
    pomoTimerId = null;
    pomoMode = mode;
    pomoTotalSec = mode === 'focus' ? 25 * 60 : 5 * 60;
    pomoLeftSec = pomoTotalSec;
    updatePomoUI();
  }

  function togglePomo() {
    if (pomoRunning) {
      pomoRunning = false;
      clearInterval(pomoTimerId);
      pomoTimerId = null;
      updatePomoUI();
      return;
    }
    pomoRunning = true;
    pomoTimerId = setInterval(() => {
      pomoLeftSec--;
      if (pomoMode === 'focus' && pomoLeftSec % 60 === 0 && pomoLeftSec < pomoTotalSec) {
        state.focusMinutes = (state.focusMinutes || 0) + 1;
        Store.touchStudyDay(state, 1);
        renderGlobalMetrics();
      }
      if (pomoLeftSec <= 0) {
        clearInterval(pomoTimerId);
        pomoTimerId = null;
        pomoRunning = false;
        if (pomoMode === 'focus') {
          state.pomodoroSessions = (state.pomodoroSessions || 0) + 1;
          Store.touchStudyDay(state, 20);
          toast('Фокус-сесію завершено (+20 XP)! Час на 5 хв Розсіяного режиму.');
          setPomoMode('diffuse');
        } else {
          toast('Перерву завершено! Мозок готовий до наступного чанку React.');
          setPomoMode('focus');
        }
        renderGlobalMetrics();
        return;
      }
      updatePomoUI();
    }, 1000);
    updatePomoUI();
  }

  /* ==================== STUDIO 1: ROADMAP + DUAL CODING ==================== */

  function renderRoadmapFilters() {
    const wrap = $('roadmap-phase-filters');
    const phases = [
      { id: 'all', label: 'Усі 12 модулів' },
      { id: '1', label: '1 · Фундамент' },
      { id: '2', label: '2 · Списки і форми' },
      { id: '3', label: '3 · Ефекти і Ref' },
      { id: '4', label: '4 · Reducer і Context' },
      { id: '5', label: '5 · Hooks і Fiber' },
      { id: '6', label: '6 · React 19 Pro' }
    ];
    wrap.innerHTML = phases
      .map((p) => `<button type="button" class="pill-btn ${activePhaseFilter === p.id ? 'active' : ''}" data-phase="${p.id}">${p.label}</button>`)
      .join('');
    wrap.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePhaseFilter = btn.dataset.phase;
        renderRoadmapFilters();
        renderRoadmapList();
      });
    });
  }

  function renderRoadmapList() {
    const list = $('roadmap-chunk-list');
    const visible = activePhaseFilter === 'all'
      ? LESSONS
      : LESSONS.filter((l) => String(l.phase) === activePhaseFilter);

    if (visible.length && !visible.some((l) => l.id === activeLessonId)) {
      activeLessonId = visible[0].id;
    }

    list.innerHTML = visible
      .map((l) => {
        const done = state.completedLessons.includes(l.id);
        return `<button type="button" class="chunk-btn ${l.id === activeLessonId ? 'active' : ''} ${done ? 'done' : ''}" data-lid="${l.id}">
          <span class="chunk-btn-top"><span>Чанк #${l.chunkNumber} · ${l.durationMin} хв</span><span>${done ? '✓ Засвоєно' : 'Фаза ' + l.phase}</span></span>
          <strong class="chunk-btn-title">${escapeHtml(l.title)}</strong>
        </button>`;
      })
      .join('');

    list.querySelectorAll('.chunk-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLessonId = btn.dataset.lid;
        renderRoadmapList();
        renderLessonReader();
      });
    });

    renderLessonReader();
  }

  function renderLessonReader() {
    const reader = $('lesson-reader');
    const l = LESSONS.find((x) => x.id === activeLessonId) || LESSONS[0];
    if (!l) return;
    const done = state.completedLessons.includes(l.id);
    const idx = LESSONS.findIndex((x) => x.id === l.id);
    const nextLesson = LESSONS[idx + 1] || null;

    reader.innerHTML = `
      <div class="lesson-meta-row">
        <span class="pill-soft">${escapeHtml(l.phaseName)} · Чанк ${l.chunkNumber}/12</span>
        <span class="pill-soft pill-teal">${escapeHtml(l.memoryMethod)}</span>
      </div>
      <h2>${escapeHtml(l.title)}</h2>
      <p class="muted-text">${escapeHtml(l.summary)}</p>

      <div class="diagram-box">
        <span class="diagram-label">Dual Coding · Візуальна ментальна модель</span>
        ${l.diagramSvg}
      </div>

      <pre class="studio-code-block"><code>${escapeHtml(l.code)}</code></pre>

      <details class="why-box" open>
        <summary>Elaborative Interrogation: ${escapeHtml(l.whyQuestion)}</summary>
        <p>${escapeHtml(l.whyAnswer)}</p>
      </details>

      <div class="pitfall-box">
        <strong>Типова пастка новачка:</strong> ${escapeHtml(l.pitfall)}
      </div>

      <div class="lesson-footer-bar">
        <button type="button" class="btn-tactile ${done ? 'btn-teal' : 'btn-coral'}" id="lesson-complete-btn">
          ${done ? '✓ Засвоєно (натисни, щоб зняти)' : 'Позначити як засвоєно (+15 XP)'}
        </button>
        <div class="hero-quick-actions">
          <button type="button" class="btn-tactile btn-outline" id="lesson-goto-srs-btn">Закріпити в SRS-картках</button>
          ${nextLesson ? `<button type="button" class="btn-tactile btn-outline" id="lesson-next-btn">Далі: Чанк #${nextLesson.chunkNumber} →</button>` : ''}
        </div>
      </div>
    `;

    $('lesson-complete-btn').addEventListener('click', () => {
      const i = state.completedLessons.indexOf(l.id);
      if (i >= 0) {
        state.completedLessons.splice(i, 1);
        Store.saveState(state);
      } else {
        state.completedLessons.push(l.id);
        Store.touchStudyDay(state, 15);
        toast(`Чанк #${l.chunkNumber} засвоєно (+15 XP)! Переходь до карток або практики.`);
      }
      renderRoadmapList();
      renderGlobalMetrics();
    });

    $('lesson-goto-srs-btn').addEventListener('click', () => {
      switchTab('srs');
    });

    if (nextLesson) {
      $('lesson-next-btn').addEventListener('click', () => {
        activeLessonId = nextLesson.id;
        activePhaseFilter = 'all';
        renderRoadmapFilters();
        renderRoadmapList();
      });
    }
  }

  /* ==================== STUDIO 2: SM-2 SPACED REPETITION ==================== */

  function refreshSrsView(forceAll = false) {
    const stats = Store.getSrsStats(state, CARDS);
    $('srs-due-num').textContent = String(stats.due);
    $('srs-learning-num').textContent = String(stats.learning);
    $('srs-mastered-num').textContent = String(stats.mastered);

    srsQueue = forceAll ? [...CARDS] : Store.getDueSrsCards(state, CARDS);
    srsIndex = 0;
    srsFlipped = false;
    renderCurrentSrsCard();
  }

  function previewNextInterval(cardId, rating) {
    const clone = { srs: { [cardId]: state.srs[cardId] ? { ...state.srs[cardId] } : undefined }, studyDays: [...state.studyDays], xp: state.xp };
    if (!clone.srs[cardId]) delete clone.srs[cardId];
    // Compute interval without writing to storage
    const prev = clone.srs[cardId] || { reps: 0, interval: 0, ease: 2.5 };
    if (rating === 1) return '10 хв';
    const q = rating === 2 ? 3 : rating === 3 ? 4 : 5;
    const ease = Math.max(1.3, +(prev.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2));
    let iv;
    if (prev.reps === 0) iv = rating === 4 ? 4 : 1;
    else if (prev.reps === 1) iv = rating === 4 ? 8 : rating === 3 ? 6 : 3;
    else iv = Math.max(1, Math.round(prev.interval * (rating === 2 ? 1.2 : rating === 4 ? ease * 1.3 : ease)));
    return Store.formatIntervalLabel(iv, rating);
  }

  function renderCurrentSrsCard() {
    const scene = $('srs-card-scene');
    const doneBox = $('srs-done-box');
    const bar = $('srs-rating-bar');
    const cardEl = $('srs-flip-card');

    if (!srsQueue.length || srsIndex >= srsQueue.length) {
      scene.hidden = true;
      bar.hidden = true;
      doneBox.hidden = false;
      return;
    }

    scene.hidden = false;
    bar.hidden = false;
    doneBox.hidden = true;

    const card = srsQueue[srsIndex];
    const rec = state.srs[card.id];
    srsFlipped = false;
    cardEl.classList.remove('flipped');
    bar.classList.remove('ready');

    $('srs-card-topic').textContent = card.topic;
    $('srs-card-back-topic').textContent = card.topic;
    $('srs-card-meta').textContent = rec
      ? `Повторень: ${rec.reps} · Коеф. ${rec.ease} · (${srsIndex + 1}/${srsQueue.length})`
      : `Нова картка · (${srsIndex + 1}/${srsQueue.length})`;
    $('srs-card-front').textContent = card.front;
    $('srs-card-back').textContent = card.back;

    [1, 2, 3, 4].forEach((r) => {
      $(`rate-hint-${r}`).textContent = previewNextInterval(card.id, r);
    });
  }

  function flipSrsCard() {
    if (!srsQueue.length || srsIndex >= srsQueue.length) return;
    srsFlipped = !srsFlipped;
    $('srs-flip-card').classList.toggle('flipped', srsFlipped);
    if (srsFlipped) $('srs-rating-bar').classList.add('ready');
  }

  function rateSrsCard(rating) {
    if (!srsFlipped || !srsQueue[srsIndex]) return;
    const card = srsQueue[srsIndex];
    const updated = Store.reviewSrsCard(state, card.id, rating);
    if (rating === 1) {
      // Re-insert shortly later in current session
      srsQueue.push(card);
    }
    toast(`Заплановано через ${Store.formatIntervalLabel(updated.interval, rating)} (+${rating >= 3 ? 8 : 3} XP)`);
    srsIndex++;
    renderGlobalMetrics();
    const stats = Store.getSrsStats(state, CARDS);
    $('srs-due-num').textContent = String(stats.due);
    $('srs-learning-num').textContent = String(stats.learning);
    $('srs-mastered-num').textContent = String(stats.mastered);
    renderCurrentSrsCard();
  }

  /* ==================== STUDIO 3: FEYNMAN TECHNIQUE ==================== */

  function renderFeynmanList() {
    const list = $('feynman-topic-list');
    list.innerHTML = FEYNMAN.map((t) => {
      const saved = state.feynman[t.id];
      const passed = saved && saved.score >= 70;
      return `<button type="button" class="chunk-btn ${t.id === activeFeynmanId ? 'active' : ''} ${passed ? 'done' : ''}" data-fid="${t.id}">
        <span class="chunk-btn-top"><span>${escapeHtml(t.level)}</span><span>${saved ? saved.score + '%' : 'Не заповнено'}</span></span>
        <strong class="chunk-btn-title">${escapeHtml(t.title)}</strong>
      </button>`;
    }).join('');

    list.querySelectorAll('.chunk-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFeynmanId = btn.dataset.fid;
        renderFeynmanList();
        renderFeynmanWorkspace();
      });
    });

    renderFeynmanWorkspace();
  }

  function renderFeynmanWorkspace() {
    const topic = FEYNMAN.find((x) => x.id === activeFeynmanId) || FEYNMAN[0];
    if (!topic) return;
    const saved = state.feynman[topic.id];

    $('feynman-level-badge').textContent = topic.level;
    $('feynman-best-score').textContent = saved ? `Найкращий результат: ${saved.score}%` : 'Найкращий результат: —';
    $('feynman-topic-title').textContent = topic.title;
    $('feynman-topic-prompt').textContent = topic.prompt;
    $('feynman-textarea').value = saved ? saved.text : '';
    $('feynman-model-text').textContent = topic.modelAnswer;
    $('feynman-report').hidden = true;
    $('feynman-model-box').hidden = true;
  }

  function runFeynmanCheck() {
    const topic = FEYNMAN.find((x) => x.id === activeFeynmanId);
    if (!topic) return;
    const text = $('feynman-textarea').value;
    const res = Store.analyzeFeynmanExplanation(topic, text);

    $('feynman-report').hidden = false;
    $('feynman-score-num').textContent = `${res.score}%`;
    $('feynman-verdict').textContent = res.verdict;
    $('feynman-matched-list').innerHTML = res.matched.length
      ? res.matched.map((m) => `<li>${escapeHtml(m)}</li>`).join('')
      : '<li>Поки жодної — спробуй пояснити суть механізму.</li>';
    $('feynman-missed-list').innerHTML = res.missed.length
      ? res.missed.map((m) => `<li>${escapeHtml(m)}</li>`).join('')
      : '<li>Усі ключові опори розкрито! 🎉</li>';

    const jNote = $('feynman-jargon-note');
    if (res.jargonUsed.length) {
      jNote.hidden = false;
      jNote.textContent = `⚠ Знайдено складний жаргон (${res.jargonUsed.join(', ')}). Спробуйте замінити простішими словами!`;
    } else {
      jNote.hidden = true;
    }

    const prevBest = state.feynman[topic.id] ? state.feynman[topic.id].score : 0;
    state.feynman[topic.id] = {
      text,
      score: Math.max(prevBest, res.score),
      updatedAt: Date.now()
    };
    const xpGain = res.score >= 70 && prevBest < 70 ? 25 : 5;
    Store.touchStudyDay(state, xpGain);
    toast(res.score >= 70 ? `Тему пояснено на ${res.score}% (+${xpGain} XP)!` : `Оцінка Фейнмана: ${res.score}% — доповни прогалини.`);
    renderFeynmanList();
    // Re-show report after list refresh
    $('feynman-report').hidden = false;
    renderGlobalMetrics();
  }

  /* ==================== STUDIO 4: MEMORY PALACE (METHOD OF LOCI) ==================== */

  function renderPalace() {
    const grid = $('palace-floorplan');
    grid.innerHTML = ROOMS.map((r) => {
      const passed = state.palacePassed.includes(r.id);
      return `<button type="button" class="room-tile ${r.id === activeRoomId ? 'active' : ''} ${passed ? 'passed' : ''}" style="--room-color:${r.color}" data-rid="${r.id}">
        <span class="room-num">Кімната ${r.number}</span>
        <strong>${escapeHtml(r.name)}</strong>
        <small>${escapeHtml(r.subtitle)}</small>
      </button>`;
    }).join('');

    grid.querySelectorAll('.room-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRoomId = btn.dataset.rid;
        renderPalace();
      });
    });

    const room = ROOMS.find((r) => r.id === activeRoomId) || ROOMS[0];
    if (!room) return;
    const detail = $('palace-detail');
    const letters = ['A', 'B', 'C', 'D'];

    detail.innerHTML = `
      <div class="lesson-meta-row">
        <span class="pill-soft" style="background:${room.color}1c;color:${room.color}">Кімната ${room.number} · ${escapeHtml(room.name)}</span>
        <span class="muted-xs">${escapeHtml(room.metaphor)}</span>
      </div>
      <h2 style="margin-top:10px">${escapeHtml(room.subtitle)}</h2>
      <div class="palace-story-box">${escapeHtml(room.story)}</div>

      <h4>Просторові якорі кімнати (уяви кожен об’єкт):</h4>
      <div class="anchor-grid">
        ${room.anchors
          .map(
            (a) => `<div class="anchor-card"><strong>📍 ${escapeHtml(a.object)}</strong><span>${escapeHtml(a.concept)}</span></div>`
          )
          .join('')}
      </div>

      <div class="palace-quiz-box">
        <h4>Тест маршруту цієї кімнати:</h4>
        <p>${escapeHtml(room.recallQuestion)}</p>
        <div class="palace-options" id="palace-options">
          ${room.recallOptions
            .map(
              (opt, idx) =>
                `<button type="button" class="opt-choice" data-pidx="${idx}"><span class="opt-letter">${letters[idx]}</span><span>${escapeHtml(opt)}</span></button>`
            )
            .join('')}
        </div>
      </div>
    `;

    detail.querySelectorAll('#palace-options .opt-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.pidx);
        const allBtns = detail.querySelectorAll('#palace-options .opt-choice');
        allBtns.forEach((b, i) => {
          b.disabled = true;
          if (i === room.recallCorrect) b.classList.add('correct');
          else if (i === chosen) b.classList.add('wrong');
        });
        if (chosen === room.recallCorrect) {
          if (!state.palacePassed.includes(room.id)) {
            state.palacePassed.push(room.id);
            Store.touchStudyDay(state, 20);
            toast(`Кімнату ${room.number} закріплено в Палаці пам’яті (+20 XP)!`);
          } else {
            toast('Точно! Маршрут кімнати тримається в пам’яті.');
          }
          renderGlobalMetrics();
          setTimeout(() => renderPalace(), 850);
        } else {
          toast('Перечитай образ кімнати ще раз і спробуй знову!');
          setTimeout(() => {
            allBtns.forEach((b) => {
              b.disabled = false;
              b.classList.remove('correct', 'wrong');
            });
          }, 1200);
        }
      });
    });
  }

  /* ==================== STUDIO 5: INTERLEAVING + ACTIVE RECALL ==================== */

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildDrillDeck() {
    let pool = DRILLS;
    if (drillFilter === 'react-19') {
      pool = DRILLS.filter((d) => d.type === 'react-19');
    } else if (drillFilter === 'mistakes') {
      pool = DRILLS.filter((d) => state.drillWrong.includes(d.id));
    } else {
      // Interleaving priority: unmastered & mistakes first, thoroughly shuffled across topics
      const priority = DRILLS.filter((d) => state.drillWrong.includes(d.id) || !state.drillMastered.includes(d.id));
      pool = priority.length >= 6 ? priority : DRILLS;
    }
    drillDeck = shuffle(pool);
    drillIdx = 0;
    renderCurrentDrill();
  }

  function renderCurrentDrill() {
    const q = drillDeck[drillIdx];
    $('drill-progress-text').textContent = `Опановано: ${state.drillMastered.length} / ${DRILLS.length}`;
    $('drill-feedback').hidden = true;
    drillAnswered = false;

    if (!q) {
      $('drill-type-badge').textContent = 'Готово';
      $('drill-topic-badge').textContent = 'Помилок немає';
      $('drill-question').textContent = 'У цій категорії немає відкритих помилок! Перемкніть на «Розумний мікс».';
      $('drill-code').hidden = true;
      $('drill-options').innerHTML = '';
      $('confidence-strip').hidden = true;
      return;
    }

    $('confidence-strip').hidden = false;
    $('drill-type-badge').textContent = q.typeLabel;
    $('drill-topic-badge').textContent = q.topic;
    $('drill-question').textContent = q.question;

    const codeEl = $('drill-code');
    if (q.code) {
      codeEl.hidden = false;
      codeEl.querySelector('code').textContent = q.code;
    } else {
      codeEl.hidden = true;
    }

    const letters = ['A', 'B', 'C', 'D'];
    const optsWrap = $('drill-options');
    optsWrap.innerHTML = q.options
      .map(
        (opt, idx) =>
          `<button type="button" class="opt-choice" data-dopt="${idx}"><span class="opt-letter">${letters[idx]}</span><span>${escapeHtml(opt)}</span></button>`
      )
      .join('');

    optsWrap.querySelectorAll('.opt-choice').forEach((btn) => {
      btn.addEventListener('click', () => handleDrillAnswer(Number(btn.dataset.dopt)));
    });
  }

  function handleDrillAnswer(chosen) {
    if (drillAnswered) return;
    drillAnswered = true;
    const q = drillDeck[drillIdx];
    const isRight = chosen === q.correct;

    document.querySelectorAll('#drill-options .opt-choice').forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correct) btn.classList.add('correct');
      else if (idx === chosen) btn.classList.add('wrong');
    });

    const fbHead = $('drill-fb-head');
    if (isRight) {
      fbHead.className = 'drill-fb-head ok';
      fbHead.textContent =
        drillConfidence === 'sure'
          ? '✓ Правильно! Впевнена ментальна модель (+10 XP)'
          : '✓ Правильно! Вгадана інтуїція закріплена (+10 XP)';
      if (!state.drillMastered.includes(q.id)) state.drillMastered.push(q.id);
      state.drillWrong = state.drillWrong.filter((id) => id !== q.id);
      Store.touchStudyDay(state, 10);
    } else {
      fbHead.className = 'drill-fb-head err';
      fbHead.textContent =
        drillConfidence === 'sure'
          ? '✕ Гіпервпевнена помилка — найцінніший момент для мозку! Додано в «Мої помилки».'
          : '✕ Не зовсім так — розберіть пояснення нижче, додано в «Мої помилки».';
      if (!state.drillWrong.includes(q.id)) state.drillWrong.push(q.id);
      Store.touchStudyDay(state, 2);
    }

    $('drill-fb-text').textContent = q.explanation;
    $('drill-feedback').hidden = false;
    renderGlobalMetrics();
  }

  /* ==================== STUDIO 6: LIVE BLANK-PAGE REACT PRACTICE ==================== */

  function renderLabSelector() {
    const bar = $('lab-selector-bar');
    bar.innerHTML = LABS.map((lab, idx) => {
      const solved = state.completedLabs.includes(lab.id);
      return `<button type="button" class="lab-chip ${idx === activeLabIdx ? 'active' : ''} ${solved ? 'solved' : ''}" data-lidx="${idx}">#${lab.number}${solved ? ' ✓' : ''}</button>`;
    }).join('');

    bar.querySelectorAll('.lab-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLabIdx = Number(btn.dataset.lidx);
        renderActiveLab();
      });
    });
  }

  function renderActiveLab() {
    const lab = LABS[activeLabIdx] || LABS[0];
    if (!lab) return;
    labHintStep = 0;
    renderLabSelector();

    $('lab-phase-badge').textContent = lab.phase;
    $('lab-method-badge').textContent = lab.methodTag;
    $('lab-title').textContent = `Лаба #${lab.number}: ${lab.title}`;
    $('lab-desc').textContent = lab.description;
    $('lab-hint-box').hidden = true;
    $('lab-pass-banner').hidden = true;

    const code = state.labDrafts[lab.id] || lab.starterCode;
    $('lab-editor').value = code;

    renderLabChecks(lab, lab.checks.map(() => null));
    runLivePreview();
  }

  function renderLabChecks(lab, results) {
    const passed = results.filter((r) => r === true).length;
    $('lab-checks-counter').textContent = `${passed} / ${lab.checks.length}`;
    $('lab-checks-list').innerHTML = lab.checks
      .map((chk, i) => {
        const st = results[i];
        const cls = st === true ? 'pass' : st === false ? 'fail' : '';
        const icon = st === true ? '✓' : st === false ? '✕' : '○';
        return `<li class="lab-check-item ${cls}">${icon} ${escapeHtml(chk.label)}</li>`;
      })
      .join('');
  }

  function runLivePreview() {
    const lab = LABS[activeLabIdx];
    if (!lab) return;
    const code = $('lab-editor').value;
    Engine.mountLivePreview(code, lab.exportName, $('lab-live-preview'), lab.demoProps || {});
  }

  async function checkCurrentLab() {
    const lab = LABS[activeLabIdx];
    if (!lab) return;
    const code = $('lab-editor').value;
    state.labDrafts[lab.id] = code;
    Store.saveState(state);

    runLivePreview();
    const res = await Engine.evaluateLab(lab, code);
    renderLabChecks(lab, res.results);

    if (res.results.every(Boolean)) {
      $('lab-pass-banner').hidden = false;
      $('lab-next-btn').hidden = activeLabIdx >= LABS.length - 1;
      if (!state.completedLabs.includes(lab.id)) {
        state.completedLabs.push(lab.id);
        Store.touchStudyDay(state, 30);
        toast(`Лабу #${lab.number} пройдено (+30 XP)!`);
      } else {
        toast(`Усі автотести Лаби #${lab.number} зелені!`);
      }
      renderLabSelector();
      renderGlobalMetrics();
    } else if (res.error) {
      toast(res.error);
    } else {
      toast('Частина тестів ще не пройдена — подивись підказку або перевір деталі.');
    }
  }

  /* ==================== STUDIO 7: BOOKS & 14-DAY SPRINT ==================== */

  function renderBooksAndSprint() {
    $('books-grid').innerHTML = BOOKS.map(
      (b) => `
      <article class="paper-card book-card">
        <span class="pill-soft">${escapeHtml(b.tag)} · ${b.year}</span>
        <h3>${escapeHtml(b.title)}</h3>
        <span class="book-author">${escapeHtml(b.author)}</span>
        <p class="muted-text">${escapeHtml(b.coreIdea)}</p>
        <div class="book-tags">
          ${b.methods.map((m) => `<span class="book-tag">${escapeHtml(m)}</span>`).join('')}
        </div>
        <p class="book-react-tip"><strong>Для React:</strong> ${escapeHtml(b.reactTip)}</p>
        <div class="book-foot">
          <span class="muted-xs">На сайті: ${escapeHtml(b.siteTool)}</span>
          <button type="button" class="btn-tactile btn-outline" data-book-tab="${b.siteTab}">Спробувати →</button>
        </div>
      </article>`
    ).join('');

    $('books-grid').querySelectorAll('[data-book-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.bookTab));
    });

    renderSprintList();
  }

  function renderSprintList() {
    $('sprint-progress-pill').textContent = `${state.sprintDone.length} / ${SPRINT.length} днів`;
    $('sprint-list').innerHTML = SPRINT.map((s) => {
      const checked = state.sprintDone.includes(s.day);
      return `<label class="sprint-item ${checked ? 'checked' : ''}">
        <input type="checkbox" data-sprint-day="${s.day}" ${checked ? 'checked' : ''} />
        <div>
          <strong>День ${s.day} · ${escapeHtml(s.focus)}</strong>
          <small>${escapeHtml(s.task)}</small>
        </div>
      </label>`;
    }).join('');

    $('sprint-list').querySelectorAll('input[data-sprint-day]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const day = Number(cb.dataset.sprintDay);
        const i = state.sprintDone.indexOf(day);
        if (cb.checked && i < 0) {
          state.sprintDone.push(day);
          Store.touchStudyDay(state, 20);
          toast(`День ${day} спринту виконано (+20 XP)!`);
        } else if (!cb.checked && i >= 0) {
          state.sprintDone.splice(i, 1);
          Store.saveState(state);
        }
        renderSprintList();
        renderGlobalMetrics();
      });
    });
  }

  /* ==================== EVENTS & BOOTSTRAP ==================== */

  function bindEvents() {
    document.querySelectorAll('.rail-item, .dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.jump));
    });

    // Theme
    $('theme-toggle-btn').addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));
    $('mobile-theme-btn').addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));

    // Pomodoro
    $('pomo-toggle-btn').addEventListener('click', togglePomo);
    $('mobile-pomo-pill').addEventListener('click', togglePomo);
    $('pomo-reset-btn').addEventListener('click', () => setPomoMode(pomoMode));
    document.querySelectorAll('.pomo-chip').forEach((btn) => {
      btn.addEventListener('click', () => setPomoMode(btn.dataset.pomo));
    });

    // SRS
    $('srs-flip-card').addEventListener('click', flipSrsCard);
    $('srs-practice-all-btn').addEventListener('click', () => refreshSrsView(true));
    document.querySelectorAll('#srs-rating-bar .rate-btn').forEach((btn) => {
      btn.addEventListener('click', () => rateSrsCard(Number(btn.dataset.rate)));
    });

    // Keyboard shortcuts for SRS
    document.addEventListener('keydown', (e) => {
      if (state.activeTab !== 'srs') return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        flipSrsCard();
      } else if (['1', '2', '3', '4'].includes(e.key) && srsFlipped) {
        rateSrsCard(Number(e.key));
      }
    });

    // Feynman
    $('feynman-analyze-btn').addEventListener('click', runFeynmanCheck);
    $('feynman-reveal-btn').addEventListener('click', () => {
      $('feynman-model-box').hidden = !$('feynman-model-box').hidden;
    });

    // Interleaving
    document.querySelectorAll('[data-drill-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        drillFilter = btn.dataset.drillFilter;
        document.querySelectorAll('[data-drill-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        buildDrillDeck();
      });
    });

    document.querySelectorAll('.conf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        drillConfidence = btn.dataset.conf;
        document.querySelectorAll('.conf-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    $('drill-next-btn').addEventListener('click', () => {
      drillIdx++;
      if (drillIdx >= drillDeck.length) buildDrillDeck();
      else renderCurrentDrill();
    });

    // Practice Lab
    $('lab-editor').addEventListener('input', () => {
      const lab = LABS[activeLabIdx];
      if (lab) {
        state.labDrafts[lab.id] = $('lab-editor').value;
        Store.saveState(state);
      }
    });
    $('lab-editor').addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        checkCurrentLab();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const ta = $('lab-editor');
        const s = ta.selectionStart;
        ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(ta.selectionEnd);
        ta.selectionStart = ta.selectionEnd = s + 2;
      }
    });
    $('lab-run-btn').addEventListener('click', runLivePreview);
    $('lab-check-btn').addEventListener('click', checkCurrentLab);
    $('lab-hint-btn').addEventListener('click', () => {
      const lab = LABS[activeLabIdx];
      if (!lab || !lab.hints.length) return;
      const box = $('lab-hint-box');
      box.hidden = false;
      box.textContent = `Підказка ${labHintStep + 1}/${lab.hints.length}: ${lab.hints[labHintStep]}`;
      labHintStep = (labHintStep + 1) % lab.hints.length;
    });
    $('lab-reset-btn').addEventListener('click', () => {
      const lab = LABS[activeLabIdx];
      if (!lab) return;
      delete state.labDrafts[lab.id];
      Store.saveState(state);
      $('lab-editor').value = lab.starterCode;
      runLivePreview();
      renderLabChecks(lab, lab.checks.map(() => null));
      $('lab-pass-banner').hidden = true;
    });
    $('lab-solution-btn').addEventListener('click', () => {
      const lab = LABS[activeLabIdx];
      if (!lab) return;
      $('lab-editor').value = lab.solution;
      runLivePreview();
      toast('Показано зразок рішення — розбери його й спробуй потім переписати з пам’яті!');
    });
    $('lab-next-btn').addEventListener('click', () => {
      if (activeLabIdx < LABS.length - 1) {
        activeLabIdx++;
        renderActiveLab();
      }
    });

    document.querySelectorAll('.jsx-snip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ta = $('lab-editor');
        const ins = btn.dataset.ins.replace(/\\n/g, '\n');
        const s = ta.selectionStart;
        ta.value = ta.value.slice(0, s) + ins + ta.value.slice(ta.selectionEnd);
        ta.focus();
        ta.selectionStart = ta.selectionEnd = s + ins.length;
      });
    });

    // Export / Import / Reset
    $('export-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `react-neurolab-backup-${Store.getDateKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Резервну копію прогресу збережено!');
    });

    $('import-input').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          state = Object.assign(Store.createDefaultState(), parsed);
          Store.saveState(state);
          initViews();
          toast('Прогрес успішно відновлено!');
        } catch {
          toast('Некоректний JSON-файл.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('reset-btn').addEventListener('click', () => {
      if (!window.confirm('Скинути весь прогрес React NeuroLab (картки SM-2, Фейнман, Палац і лаби)?')) return;
      state = Store.createDefaultState();
      Store.saveState(state);
      initViews();
      toast('Прогрес скинуто. Починаємо з чистого аркуша!');
    });
  }

  function initViews() {
    applyTheme(state.theme || 'light');
    updatePomoUI();
    renderGlobalMetrics();
    renderRoadmapFilters();
    renderRoadmapList();
    refreshSrsView();
    renderFeynmanList();
    renderPalace();
    buildDrillDeck();
    renderActiveLab();
    renderBooksAndSprint();
    switchTab(state.activeTab || 'roadmap');
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    initViews();
  });
})();
