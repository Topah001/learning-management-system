(function (root) {
  'use strict';

  // Pure logic. No DOM access, so it can be tested with node:test.
  // Progress is stored under the same key as before, with extra fields added.

  const STORAGE_KEY = 'openstudy-progress-v1';
  const BACKUP_KEY = 'openstudy-progress-v1-backup';
  const FORMAT = 'open-study-progress';
  const VERSION = 2;
  const MAX_NOTE = 2000;
  const MAX_NAME = 80;
  const MAX_IMPORT = 1000000;
  const MAX_SEARCH = 100;
  const MAX_ACTIVITY = 400;
  const BOX_DAYS = [1, 2, 4, 8, 16];
  const BANNED_KEYS = ['__proto__', 'constructor', 'prototype'];
  const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
  const NOTE_KEY_RE = /^[A-Za-z0-9_-]{1,80}\/[A-Za-z0-9_-]{1,80}$/;
  const CARD_ID_RE = /^[A-Za-z0-9_.-]{1,160}$/;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ESCAPES[c]);
  }

  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function isNum(v) { return typeof v === 'number' && Number.isFinite(v); }
  function isId(v) { return typeof v === 'string' && ID_RE.test(v) && !BANNED_KEYS.includes(v); }
  function isDate(v) {
    if (typeof v !== 'string' || !DATE_RE.test(v)) return false;
    const d = new Date(v + 'T00:00:00Z');
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function localDate(date) {
    const d = date || new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function addDays(dateStr, n) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
  }

  function emptyProgress() {
    return {
      version: VERSION,
      completedLessons: {},
      quizScores: {},
      quizMissed: {},
      notes: {},
      cards: {},
      activity: [],
      name: '',
      lastLesson: null
    };
  }

  // Keeps only well-formed entries. Anything else is dropped rather than trusted.
  function sanitizeProgress(input) {
    const out = emptyProgress();
    if (!isObj(input)) return out;

    if (isObj(input.completedLessons)) {
      for (const [course, list] of Object.entries(input.completedLessons)) {
        if (!isId(course) || !Array.isArray(list)) continue;
        out.completedLessons[course] = [...new Set(list.filter(isId))];
      }
    }

    if (isObj(input.quizScores)) {
      for (const [course, s] of Object.entries(input.quizScores)) {
        if (isId(course) && isObj(s) && isNum(s.correct) && isNum(s.total) && isNum(s.percent)) {
          out.quizScores[course] = { correct: s.correct, total: s.total, percent: s.percent };
        }
      }
    }

    if (isObj(input.quizMissed)) {
      for (const [course, list] of Object.entries(input.quizMissed)) {
        if (isId(course) && Array.isArray(list)) {
          out.quizMissed[course] = list.filter((n) => Number.isInteger(n) && n >= 0 && n < 50).slice(0, 50);
        }
      }
    }

    if (isObj(input.notes)) {
      for (const [key, text] of Object.entries(input.notes)) {
        if (NOTE_KEY_RE.test(key) && typeof text === 'string' && text.trim()) {
          out.notes[key] = text.slice(0, MAX_NOTE);
        }
      }
    }

    if (isObj(input.cards)) {
      for (const [id, state] of Object.entries(input.cards)) {
        if (CARD_ID_RE.test(id) && isObj(state) && Number.isInteger(state.box) && state.box >= 1 && state.box <= 5 && isDate(state.due)) {
          out.cards[id] = { box: state.box, due: state.due };
        }
      }
    }

    if (Array.isArray(input.activity)) {
      out.activity = [...new Set(input.activity.filter(isDate))].sort().slice(-MAX_ACTIVITY);
    }

    if (typeof input.name === 'string') out.name = input.name.slice(0, MAX_NAME);

    if (isObj(input.lastLesson) && isId(input.lastLesson.courseId) && isId(input.lastLesson.lessonId)) {
      out.lastLesson = { courseId: input.lastLesson.courseId, lessonId: input.lastLesson.lessonId };
    }

    return out;
  }

  // Returns { progress, valid }. valid is false when the stored text is not JSON.
  function parseProgress(raw) {
    if (typeof raw !== 'string') return { progress: emptyProgress(), valid: false };
    try {
      return { progress: sanitizeProgress(JSON.parse(raw)), valid: true };
    } catch {
      return { progress: emptyProgress(), valid: false };
    }
  }

  function exportProgress(progress, today) {
    return JSON.stringify({
      format: FORMAT,
      version: VERSION,
      exportedOn: isDate(today) ? today : localDate(),
      progress: sanitizeProgress(progress)
    }, null, 2);
  }

  function importProgress(text) {
    if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'The file is empty.' };
    if (text.length > MAX_IMPORT) return { ok: false, error: 'The file is too large to be Open Study progress.' };
    let data;
    try { data = JSON.parse(text); } catch { return { ok: false, error: 'The file is not valid JSON.' }; }
    const body = isObj(data) && data.format === FORMAT && isObj(data.progress) ? data.progress : data;
    const recognised = isObj(body) && ['completedLessons', 'quizScores', 'notes', 'cards', 'activity'].some((k) => k in body);
    if (!recognised) return { ok: false, error: 'This file is not Open Study progress.' };
    return { ok: true, progress: sanitizeProgress(body) };
  }

  function addActivity(progress, date) {
    if (!isDate(date)) return progress;
    const days = [...new Set([...progress.activity, date])].sort().slice(-MAX_ACTIVITY);
    return { ...progress, activity: days };
  }

  // Consecutive days with real activity, ending today. If today has none yet,
  // the streak runs back from yesterday so it is not lost before the day ends.
  function currentStreak(activity, today) {
    const days = new Set(activity || []);
    let cursor = days.has(today) ? today : addDays(today, -1);
    let count = 0;
    while (days.has(cursor)) {
      count += 1;
      cursor = addDays(cursor, -1);
    }
    return count;
  }

  function isLessonDone(progress, courseId, lessonId) {
    return (progress.completedLessons[courseId] || []).includes(lessonId);
  }

  function markLesson(progress, courseId, lessonId, today) {
    const done = progress.completedLessons[courseId] || [];
    if (done.includes(lessonId)) return progress;
    const next = { ...progress, completedLessons: { ...progress.completedLessons, [courseId]: [...done, lessonId] } };
    return addActivity(next, today);
  }

  function setLastLesson(progress, courseId, lessonId) {
    const last = progress.lastLesson;
    if (last && last.courseId === courseId && last.lessonId === lessonId) return progress;
    return { ...progress, lastLesson: { courseId, lessonId } };
  }

  function setName(progress, name) {
    return { ...progress, name: String(name == null ? '' : name).slice(0, MAX_NAME).trim() };
  }

  function noteKey(courseId, lessonId) { return `${courseId}/${lessonId}`; }

  function getNote(progress, courseId, lessonId) {
    return progress.notes[noteKey(courseId, lessonId)] || '';
  }

  function setNote(progress, courseId, lessonId, text) {
    const key = noteKey(courseId, lessonId);
    const value = String(text == null ? '' : text).slice(0, MAX_NOTE);
    const notes = { ...progress.notes };
    if (value.trim()) notes[key] = value;
    else delete notes[key];
    return { ...progress, notes };
  }

  // Scores the questions at `indexes` (default: all). `missed` lists the indexes
  // that are still wrong. Questions outside `indexes` are assumed to be correct
  // already, so the overall correct count is total minus missed.
  function scoreAnswers(questions, answers, indexes) {
    const total = questions.length;
    const scope = Array.isArray(indexes) ? indexes : questions.map((_, i) => i);
    const results = scope.map((i) => {
      const q = questions[i];
      const raw = answers[i];
      const chosen = raw === undefined || raw === null || raw === '' ? null : Number(raw);
      return { index: i, correct: chosen === q.answer, chosen, answer: q.answer, explanation: q.explanation };
    });
    const missed = results.filter((r) => !r.correct).map((r) => r.index);
    const correct = total - missed.length;
    return { total, correct, percent: total ? Math.round((correct / total) * 100) : 0, missed, results };
  }

  // Keeps the best overall percentage. Records the still-missed questions for retry.
  function recordQuiz(progress, courseId, result, today) {
    const previous = progress.quizScores[courseId];
    const best = !previous || result.percent >= previous.percent
      ? { correct: result.correct, total: result.total, percent: result.percent }
      : previous;
    const next = {
      ...progress,
      quizScores: { ...progress.quizScores, [courseId]: best },
      quizMissed: { ...progress.quizMissed, [courseId]: result.missed.slice(0, 50) }
    };
    return addActivity(next, today);
  }

  function courseProgress(course, progress) {
    const done = (progress.completedLessons[course.id] || []).filter((id) => course.lessons.some((l) => l.id === id));
    const quizDone = Object.prototype.hasOwnProperty.call(progress.quizScores, course.id);
    const total = course.lessons.length + 1;
    const completed = done.length + Number(quizDone);
    return {
      completed,
      total,
      percent: Math.round((completed / total) * 100),
      quizDone,
      lessonsDone: done.length,
      complete: completed === total
    };
  }

  function hasProgress(progress) {
    return progress.lastLesson !== null
      || Object.values(progress.completedLessons).some((list) => list.length > 0)
      || Object.keys(progress.quizScores).length > 0;
  }

  function findLesson(courses, courseId, lessonId) {
    const course = courses.find((c) => c.id === courseId);
    const lesson = course && course.lessons.find((l) => l.id === lessonId);
    return course && lesson ? { course, lesson } : null;
  }

  // The next step to continue from: last lesson if still open, otherwise the
  // first open lesson in catalogue order. Null when every lesson is done.
  function resumeTarget(courses, progress) {
    const last = progress.lastLesson;
    if (last) {
      const found = findLesson(courses, last.courseId, last.lessonId);
      if (found && !isLessonDone(progress, found.course.id, found.lesson.id)) {
        return { courseId: found.course.id, lessonId: found.lesson.id, title: found.lesson.title, courseTitle: found.course.title };
      }
    }
    for (const course of courses) {
      for (const lesson of course.lessons) {
        if (!isLessonDone(progress, course.id, lesson.id)) {
          return { courseId: course.id, lessonId: lesson.id, title: lesson.title, courseTitle: course.title };
        }
      }
    }
    return null;
  }

  function cardsForLesson(course, lesson) {
    return lesson.cards.map((card, i) => ({
      id: `${course.id}.${lesson.id}.${i + 1}`,
      front: card.front,
      back: card.back,
      courseId: course.id,
      lessonId: lesson.id
    }));
  }

  // Cards from finished lessons only. New cards start in box 1, due today.
  function reviewSummary(courses, progress, today) {
    const deck = [];
    for (const course of courses) {
      for (const lesson of course.lessons) {
        if (!isLessonDone(progress, course.id, lesson.id)) continue;
        for (const card of cardsForLesson(course, lesson)) {
          const state = progress.cards[card.id] || { box: 1, due: today };
          deck.push({ ...card, box: state.box, due: state.due });
        }
      }
    }
    const due = deck
      .filter((c) => c.due <= today)
      .sort((a, b) => a.box - b.box || a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
    const boxes = [0, 0, 0, 0, 0];
    deck.forEach((c) => { boxes[c.box - 1] += 1; });
    return { total: deck.length, due, boxes };
  }

  // Leitner boxes: a known card moves up one box and waits longer.
  // A missed card goes back to box 1 and is due again today.
  function reviewCard(progress, cardId, knewIt, today) {
    const current = progress.cards[cardId] || { box: 1, due: today };
    const box = knewIt ? Math.min(5, current.box + 1) : 1;
    const due = knewIt ? addDays(today, BOX_DAYS[box - 1]) : today;
    const next = { ...progress, cards: { ...progress.cards, [cardId]: { box, due } } };
    return addActivity(next, today);
  }

  function searchLessons(courses, query) {
    const words = String(query == null ? '' : query).slice(0, MAX_SEARCH).toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hits = [];
    for (const course of courses) {
      for (const lesson of course.lessons) {
        const haystack = [course.title, lesson.title, ...lesson.explain, lesson.example, lesson.keyPoint].join(' ').toLowerCase();
        if (words.every((w) => haystack.includes(w))) {
          hits.push({ courseId: course.id, lessonId: lesson.id, courseTitle: course.title, lessonTitle: lesson.title });
        }
      }
    }
    return hits;
  }

  // Strips script-like content from try-it code. The preview iframe also has
  // an empty sandbox, so scripts cannot run even if something slips through.
  function sanitizeMarkup(code) {
    let out = String(code == null ? '' : code).slice(0, 4000);
    out = out.replace(/<\s*(script|iframe|object|embed|frame|frameset|base|meta|link|form)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
    out = out.replace(/<\s*\/?\s*(script|iframe|object|embed|frame|frameset|base|meta|link|form)\b[^>]*>/gi, '');
    out = out.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    out = out.replace(/javascript\s*:/gi, '');
    return out;
  }

  // response shapes: pick -> number, order/match -> array of numbers,
  // calc -> string, tryit -> string of code.
  function checkExercise(ex, response) {
    if (!ex || response === null || response === undefined) return false;
    switch (ex.type) {
      case 'pick':
        return response !== '' && Number(response) === ex.answer;
      case 'order':
        return Array.isArray(response) && response.length === ex.items.length && response.every((v, i) => v === i);
      case 'match':
        return Array.isArray(response) && response.length === ex.pairs.length && response.every((v, i) => v === i);
      case 'calc': {
        if (typeof response !== 'string' && typeof response !== 'number') return false;
        const text = String(response).replace(/,/g, '').trim();
        if (text === '') return false;
        const n = Number(text);
        return Number.isFinite(n) && Math.abs(n - ex.answer) < 1e-9;
      }
      case 'tryit':
        return typeof response === 'string' && new RegExp(ex.check, 'i').test(response);
      default:
        return false;
    }
  }

  function contrastRatio(hexA, hexB) {
    const lum = (hex) => {
      const h = hex.replace('#', '');
      const [r, g, b] = [0, 2, 4].map((i) => {
        const c = parseInt(h.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const a = lum(hexA);
    const b = lum(hexB);
    const [hi, lo] = a > b ? [a, b] : [b, a];
    return (hi + 0.05) / (lo + 0.05);
  }

  const api = {
    STORAGE_KEY, BACKUP_KEY, VERSION, MAX_NOTE, MAX_NAME, MAX_IMPORT, BOX_DAYS,
    esc, isDate, localDate, addDays, emptyProgress, sanitizeProgress, parseProgress,
    exportProgress, importProgress, addActivity, currentStreak, isLessonDone, markLesson,
    setLastLesson, setName, noteKey, getNote, setNote, scoreAnswers, recordQuiz,
    courseProgress, hasProgress, findLesson, resumeTarget, cardsForLesson, reviewSummary,
    reviewCard, searchLessons, sanitizeMarkup, checkExercise, contrastRatio
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.OpenStudy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
