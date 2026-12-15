/**
 * React NeuroLab — Когнітивний рушій пам’яті та збереження прогресу
 * - Реальний алгоритм інтервального повторення SM-2 (Spaced Repetition)
 * - Аналізатор прогалин для Методу Фейнмана
 * - Облік Помодоро-сесій (Focused/Diffuse), Палацу пам’яті, 14-денного спринту і серії днів
 */
(function () {
  const STORAGE_KEY = 'react_neurolab_v1';
  const DAY_MS = 24 * 60 * 60 * 1000;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getDateKey(date = new Date()) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function createDefaultState() {
    return {
      version: 1,
      theme: 'light', // Editorial Warm Paper Light default (distinct from dark review sites!)
      activeTab: 'roadmap',
      xp: 0,
      studyDays: [], // ['YYYY-MM-DD', ...]
      focusMinutes: 0,
      pomodoroSessions: 0,
      completedLessons: [],
      srs: {}, // { [cardId]: { reps, interval, ease, dueAt, lastReviewedAt } }
      feynman: {}, // { [topicId]: { text, score, updatedAt } }
      palacePassed: [], // ['room-1', ...]
      drillMastered: [], // ['d1', ...]
      drillWrong: [], // ['d3', ...]
      completedLabs: [], // ['rl1', ...]
      labDrafts: {}, // { [labId]: code }
      sprintDone: [] // [1, 2, ...]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(createDefaultState(), parsed);
    } catch {
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }

  function touchStudyDay(state, xpGain = 0) {
    const today = getDateKey();
    if (!state.studyDays.includes(today)) {
      state.studyDays.push(today);
      state.studyDays.sort();
    }
    if (xpGain > 0) {
      state.xp = (state.xp || 0) + xpGain;
    }
    saveState(state);
  }

  function computeStreak(state) {
    const set = new Set(state.studyDays || []);
    if (set.size === 0) return 0;
    const today = new Date();
    let streak = 0;
    let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    // If user hasn't studied today yet, check if yesterday keeps streak alive
    if (!set.has(getDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
      if (!set.has(getDateKey(cursor))) return 0;
    }

    while (set.has(getDateKey(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  /**
   * SM-2 Spaced Repetition Scheduler
   * rating: 1 = Знову (Again), 2 = Важко (Hard), 3 = Добре (Good), 4 = Легко (Easy)
   */
  function reviewSrsCard(state, cardId, rating, now = Date.now()) {
    const prev = state.srs[cardId] || { reps: 0, interval: 0, ease: 2.5, dueAt: 0 };
    let { reps, interval, ease } = prev;

    if (rating === 1) {
      // Forgot -> reset repetitions, review again in 10 minutes
      reps = 0;
      interval = 0;
      ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
      const dueAt = now + 10 * 60 * 1000;
      state.srs[cardId] = { reps, interval, ease, dueAt, lastReviewedAt: now, lastRating: rating };
      touchStudyDay(state, 3);
      return state.srs[cardId];
    }

    // Quality mapping to SM-2 scale (Hard=3, Good=4, Easy=5)
    const q = rating === 2 ? 3 : rating === 3 ? 4 : 5;
    ease = Math.max(1.3, +(ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2));

    if (reps === 0) {
      interval = rating === 4 ? 4 : rating === 3 ? 1 : 1;
    } else if (reps === 1) {
      interval = rating === 4 ? 8 : rating === 3 ? 6 : 3;
    } else {
      const mult = rating === 2 ? 1.2 : rating === 4 ? ease * 1.3 : ease;
      interval = Math.max(1, Math.round(interval * mult));
    }
    reps += 1;

    const dueAt = now + interval * DAY_MS;
    state.srs[cardId] = { reps, interval, ease, dueAt, lastReviewedAt: now, lastRating: rating };
    touchStudyDay(state, rating >= 3 ? 8 : 5);
    return state.srs[cardId];
  }

  function getDueSrsCards(state, allCards, now = Date.now()) {
    const overdue = [];
    const fresh = [];
    for (const card of allCards) {
      const rec = state.srs[card.id];
      if (!rec) {
        fresh.push(card);
      } else if (rec.dueAt <= now) {
        overdue.push({ card, dueAt: rec.dueAt });
      }
    }
    overdue.sort((a, b) => a.dueAt - b.dueAt);
    return [...overdue.map((x) => x.card), ...fresh];
  }

  function getSrsStats(state, allCards, now = Date.now()) {
    let mastered = 0;
    let learning = 0;
    let due = 0;
    for (const card of allCards) {
      const rec = state.srs[card.id];
      if (!rec) {
        due++;
      } else {
        if (rec.dueAt <= now) due++;
        if (rec.reps >= 2 && rec.interval >= 6) mastered++;
        else learning++;
      }
    }
    const retentionPct = allCards.length
      ? Math.round(((mastered * 1 + learning * 0.5) / allCards.length) * 100)
      : 0;
    return { total: allCards.length, mastered, learning, due, retentionPct };
  }

  function formatIntervalLabel(intervalDays, rating) {
    if (rating === 1 || intervalDays === 0) return '10 хв';
    if (intervalDays === 1) return '1 день';
    if (intervalDays >= 2 && intervalDays <= 4) return `${intervalDays} дні`;
    return `${intervalDays} днів`;
  }

  /**
   * Smart Feynman Technique Gap & Simplicity Analyzer
   */
  function analyzeFeynmanExplanation(topic, rawText) {
    const text = String(rawText || '').trim();
    const lower = text.toLowerCase();
    const words = text.split(/\s+/).filter(Boolean);

    const matched = [];
    const missed = [];
    for (const concept of topic.concepts) {
      const hit = concept.keywords.some((kw) => lower.includes(kw.toLowerCase()));
      if (hit) matched.push(concept.label);
      else missed.push(concept.label);
    }

    const jargonUsed = (topic.jargonFlags || []).filter((j) => lower.includes(j.toLowerCase()));
    const conceptRatio = topic.concepts.length ? matched.length / topic.concepts.length : 0;
    const lengthBonus = words.length >= 18 ? 1 : words.length / 18;
    const jargonPenalty = jargonUsed.length * 8;
    const rawScore = Math.round(conceptRatio * 85 + lengthBonus * 15 - jargonPenalty);
    const score = Math.max(0, Math.min(100, words.length < 4 ? 0 : rawScore));

    let verdict = 'Спробуйте доповнити ключові ідеї своїми словами.';
    if (words.length < 8) {
      verdict = 'Пояснення занадто коротке — напишіть 2–4 прості речення, ніби пояснюєте другу.';
    } else if (score >= 85 && missed.length === 0) {
      verdict = 'Блискуче пояснення у стилі Фейнмана! Усі ключові опори розкрито просто й чітко.';
    } else if (score >= 60) {
      verdict = 'Хороша база! Закрийте ще 1–2 пропущені моменти нижче, щоб закріпити на 100%.';
    }

    return { score, wordCount: words.length, matched, missed, jargonUsed, verdict };
  }

  window.NeuroStorage = {
    STORAGE_KEY,
    getDateKey,
    createDefaultState,
    loadState,
    saveState,
    touchStudyDay,
    computeStreak,
    reviewSrsCard,
    getDueSrsCards,
    getSrsStats,
    formatIntervalLabel,
    analyzeFeynmanExplanation
  };
})();
