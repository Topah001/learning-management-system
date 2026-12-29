(() => {
  'use strict';

  const L = OpenStudy;
  const { courses } = OpenStudyCourses;
  const e = L.esc;
  const THEME_KEY = 'openstudy-theme';
  const view = document.getElementById('app');
  const toastBox = document.getElementById('toast');
  const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  const storage = openStorage();
  let progress = loadProgress();
  let quiz = null;      // { courseId, mode, indexes, result }
  let review = null;    // { queue, total, revealed }
  let searchQuery = '';
  let pendingImport = null;
  let resetAsked = false;
  let toastTimer = 0;
  let noteTimer = 0;
  let tryTimer = 0;

  function openStorage() {
    try {
      const s = window.localStorage;
      const probe = '__openstudy_probe__';
      s.setItem(probe, '1');
      s.removeItem(probe);
      return s;
    } catch {
      return null;
    }
  }

  function loadProgress() {
    if (!storage) return L.emptyProgress();
    let raw = null;
    try { raw = storage.getItem(L.STORAGE_KEY); } catch { return L.emptyProgress(); }
    if (raw === null) return L.emptyProgress();
    const parsed = L.parseProgress(raw);
    if (!parsed.valid) {
      // Keep the unreadable text so nothing is lost before the learner saves again.
      try { storage.setItem(L.BACKUP_KEY, raw); } catch { /* storage full or blocked */ }
    }
    return parsed.progress;
  }

  function persist() {
    if (!storage) {
      toast('Browser storage is blocked, so progress will not be kept after this page closes.');
      return false;
    }
    try {
      storage.setItem(L.STORAGE_KEY, JSON.stringify(progress));
      return true;
    } catch {
      toast('Browser storage is full, so this change was not saved.');
      return false;
    }
  }

  function today() { return L.localDate(); }

  function toast(message) {
    toastBox.textContent = message;
    toastBox.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBox.classList.remove('visible'), 3200);
  }

  function parseRoute() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(safeDecode);
    if (!parts.length) return { name: 'home' };
    if (parts.length === 1 && parts[0] === 'review') return { name: 'review' };
    if (parts.length === 1 && parts[0] === 'data') return { name: 'data' };
    if (parts[0] === 'course' && parts[1]) {
      const course = courses.find((c) => c.id === parts[1]);
      if (!course) return { name: 'missing' };
      if (parts.length === 2) return { name: 'course', course };
      if (parts.length === 4 && parts[2] === 'lesson') {
        const lesson = course.lessons.find((l) => l.id === parts[3]);
        return lesson ? { name: 'lesson', course, lesson } : { name: 'missing' };
      }
      if (parts.length === 3 && parts[2] === 'quiz') return { name: 'quiz', course };
      if (parts.length === 3 && parts[2] === 'complete') return { name: 'complete', course };
    }
    return { name: 'missing' };
  }

  function safeDecode(s) {
    try { return decodeURIComponent(s); } catch { return ''; }
  }

  function render(opts = {}) {
    const route = parseRoute();
    if (route.name !== 'quiz') quiz = null;
    if (route.name !== 'review') review = null;
    if (route.name !== 'data') { pendingImport = null; resetAsked = false; }
    if (route.name === 'lesson') {
      const next = L.setLastLesson(progress, route.course.id, route.lesson.id);
      if (next !== progress) { progress = next; persist(); }
    }

    let html;
    try {
      html = viewFor(route);
    } catch {
      html = '<h1 tabindex="-1">Something went wrong</h1><p>This page could not be drawn. Try the course list.</p><p><a class="btn" href="#/">Back to the courses</a></p>';
    }
    view.innerHTML = html;
    if (route.name === 'lesson') initExercise(route.lesson);
    updateNav(route.name);
    document.title = titleFor(route);

    if (opts.focus === 'h1') {
      window.scrollTo(0, 0);
      const h = view.querySelector('h1');
      if (h) h.focus({ preventScroll: true });
    } else if (opts.focus) {
      const el = document.getElementById(opts.focus);
      if (el) el.focus();
    }
  }

  function titleFor(route) {
    const base = 'Open Study';
    switch (route.name) {
      case 'course': return `${route.course.title} | ${base}`;
      case 'lesson': return `${route.lesson.title} | ${route.course.title} | ${base}`;
      case 'quiz': return `Quiz: ${route.course.title} | ${base}`;
      case 'complete': return `Completion page | ${base}`;
      case 'review': return `Review | ${base}`;
      case 'data': return `My progress | ${base}`;
      case 'missing': return `Not found | ${base}`;
      default: return `${base}: learn one small thing today`;
    }
  }

  function updateNav(name) {
    const current = name === 'review' ? '#/review' : name === 'data' ? '#/data' : name === 'home' ? '#/' : '#/';
    document.querySelectorAll('.topbar nav a').forEach((a) => {
      if (a.getAttribute('href') === current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function viewFor(route) {
    switch (route.name) {
      case 'home': return homeView();
      case 'course': return courseView(route.course);
      case 'lesson': return lessonView(route.course, route.lesson);
      case 'quiz': return quizView(route.course);
      case 'complete': return completeView(route.course);
      case 'review': return reviewView();
      case 'data': return dataView();
      default: return missingView();
    }
  }

  function crumbs(items) {
    const parts = items.map((item) => (item.href
      ? `<a href="${e(item.href)}">${e(item.label)}</a>`
      : `<span aria-current="page">${e(item.label)}</span>`));
    return `<nav class="crumbs" aria-label="Breadcrumb">${parts.join('<span class="sep" aria-hidden="true">/</span>')}</nav>`;
  }

  function courseVars(course) {
    return `--course:${e(course.color)};--course-ink:${e(course.ink)}`;
  }

  function courseHash(course) {
    const cp = L.courseProgress(course, progress);
    const open = course.lessons.find((l) => !L.isLessonDone(progress, course.id, l.id));
    if (open) return `#/course/${course.id}/lesson/${open.id}`;
    if (!cp.quizDone) return `#/course/${course.id}/quiz`;
    return `#/course/${course.id}/complete`;
  }

  // ---------- Home ----------

  function homeView() {
    const day = today();
    const started = L.hasProgress(progress);
    const target = L.resumeTarget(courses, progress);
    const streak = L.currentStreak(progress.activity, day);
    const dueCount = L.reviewSummary(courses, progress, day).due.length;

    let cta;
    if (!started) {
      const first = courses[0];
      cta = `<a class="btn btn-primary" href="#/course/${e(first.id)}/lesson/${e(first.lessons[0].id)}">Start with ${e(first.lessons[0].title)}</a>`;
    } else if (target) {
      cta = `<a class="btn btn-primary" href="#/course/${e(target.courseId)}/lesson/${e(target.lessonId)}">Continue: ${e(target.title)}</a>`;
    } else {
      const open = courses.find((c) => !L.courseProgress(c, progress).complete);
      cta = open
        ? `<a class="btn btn-primary" href="${e(courseHash(open))}">Finish ${e(open.title)}</a>`
        : '<a class="btn btn-primary" href="#/review">Review your cards</a>';
    }

    const streakText = streak === 0
      ? 'Finish a lesson today to start a streak.'
      : `${streak} ${streak === 1 ? 'day' : 'days'} in a row with real study activity.`;

    const nextCourse = (target && courses.find((c) => c.id === target.courseId)) || courses.find((c) => !L.courseProgress(c, progress).complete) || courses[0];
    const nextStep = L.courseProgress(nextCourse, progress);

    const cards = courses.map((course) => {
      const cp = L.courseProgress(course, progress);
      const status = cp.complete ? 'Complete' : `${cp.completed} of ${cp.total} steps done`;
      return `<article class="course-card" style="${courseVars(course)}">
  <div class="course-art">${course.art}</div>
  <div class="course-info">
    <p class="subject">${e(course.subject)}</p>
    <h3><a href="#/course/${e(course.id)}">${e(course.title)}</a></h3>
    <p class="summary">${e(course.summary)}</p>
    <p class="status">${e(status)}<span>${course.lessons.length} lessons and a quiz</span></p>
    <div class="bar" aria-hidden="true"><span style="width:${cp.percent}%"></span></div>
  </div>
</article>`;
    }).join('');

    return `
<section class="hero" aria-labelledby="hero-title" style="${courseVars(nextCourse)}">
  <div class="hero-copy">
    <h1 id="hero-title" tabindex="-1">Learn one small thing today</h1>
    <p class="lede">Short lessons for campus life, each with a worked example and something to try. Finish one between classes.</p>
    <div class="hero-actions">${cta}${dueCount ? `<a class="btn" href="#/review">Review cards (${dueCount} due)</a>` : ''}</div>
    <p class="streak">${e(streakText)}</p>
  </div>
  <div class="hero-art">${nextCourse.art}<p>${e(nextCourse.title)}<span>${nextStep.completed} of ${nextStep.total} steps done</span></p></div>
</section>

<section class="section" aria-labelledby="courses-title">
  <div class="section-head">
    <h2 id="courses-title">Courses</h2>
    <form class="search" role="search" action="#/">
      <label for="search-input">Find a lesson</label>
      <input id="search-input" type="search" autocomplete="off" placeholder="Try median or budget" value="${e(searchQuery)}">
    </form>
  </div>
  <div id="search-results" aria-live="polite">${searchHtml(searchQuery)}</div>
  <div class="course-grid">${cards}</div>
</section>`;
  }

  function searchHtml(query) {
    if (!query.trim()) return '';
    const hits = L.searchLessons(courses, query);
    if (!hits.length) return `<p class="search-empty">No lessons match "${e(query.trim())}".</p>`;
    return `<ul class="search-hits">${hits.map((h) => `<li><a href="#/course/${e(h.courseId)}/lesson/${e(h.lessonId)}">${e(h.lessonTitle)}</a> <span class="hit-course">${e(h.courseTitle)}</span></li>`).join('')}</ul>`;
  }

  // ---------- Course ----------

  function courseView(course) {
    const cp = L.courseProgress(course, progress);
    const quizLocked = !course.lessons.every((l) => L.isLessonDone(progress, course.id, l.id));
    const lessonsLeft = course.lessons.filter((l) => !L.isLessonDone(progress, course.id, l.id)).length;
    const best = progress.quizScores[course.id];
    const continueLabel = cp.lessonsDone || cp.quizDone ? 'Continue' : 'Start the course';

    const items = course.lessons.map((lesson) => {
      const done = L.isLessonDone(progress, course.id, lesson.id);
      return `<li><a href="#/course/${e(course.id)}/lesson/${e(lesson.id)}"><span class="step-state ${done ? 'done' : ''}">${done ? 'Done' : 'To do'}</span>${e(lesson.title)}</a></li>`;
    }).join('');

    const quizBlock = quizLocked
      ? `<p>Finish all ${course.lessons.length} lessons to unlock the quiz. ${lessonsLeft} ${lessonsLeft === 1 ? 'is' : 'are'} still open.</p>`
      : `<p><a class="btn" href="#/course/${e(course.id)}/quiz">${cp.quizDone ? 'Take the quiz again' : 'Open the quiz'}</a></p>`;
    const bestText = best ? `<p class="meta">Best quiz score: ${e(best.percent)}% (${e(best.correct)} of ${e(best.total)}).</p>` : '';

    const completion = cp.complete
      ? `<section class="panel" aria-labelledby="completion-title"><h2 id="completion-title">Completion page</h2><p>You finished every lesson and the quiz. You can print a personal record of it.</p><p><a class="btn" href="#/course/${e(course.id)}/complete">Open the completion page</a></p></section>`
      : '';

    return `
${crumbs([{ label: 'Courses', href: '#/' }, { label: course.title }])}
<div class="course-page" style="${courseVars(course)}"><header class="course-head">
  <div class="course-head-art">${course.art}</div>
  <div class="course-head-text">
    <p class="subject">${e(course.subject)}</p>
    <h1 tabindex="-1">${e(course.title)}</h1>
    <p class="lede">${e(course.summary)}</p>
    <p class="meta">${course.lessons.length} lessons and a ${course.quiz.length}-question quiz. About ${e(course.minutes)} minutes.</p>
  </div>
</header>

<section class="panel" aria-labelledby="progress-title">
  <h2 id="progress-title">Your progress</h2>
  <p>${cp.completed} of ${cp.total} steps done.</p>
  <div class="bar bar-wide" aria-hidden="true"><span style="width:${cp.percent}%"></span></div>
  <p><a class="btn btn-primary" href="${e(courseHash(course))}">${continueLabel}</a></p>
</section>

<section aria-labelledby="lessons-title">
  <h2 id="lessons-title">Lessons</h2>
  <ol class="lesson-list">${items}</ol>
</section>

<section class="panel" aria-labelledby="quiz-title">
  <h2 id="quiz-title">Quiz</h2>
  ${quizBlock}
  ${bestText}
</section>
${completion}</div>`;
  }

  // ---------- Lesson ----------

  function lessonView(course, lesson) {
    const idx = course.lessons.indexOf(lesson);
    const done = L.isLessonDone(progress, course.id, lesson.id);
    const note = L.getNote(progress, course.id, lesson.id);
    const prev = idx > 0 ? course.lessons[idx - 1] : null;
    const next = idx < course.lessons.length - 1 ? course.lessons[idx + 1] : null;
    const cards = lesson.cards.length;

    const controls = done
      ? `<p class="done-note" id="done-note" tabindex="-1">Lesson complete. Its ${cards} flash ${cards === 1 ? 'card is' : 'cards are'} now in your review deck.</p>`
      : `<button type="button" class="btn btn-primary" data-action="complete" data-course="${e(course.id)}" data-lesson="${e(lesson.id)}">Mark lesson complete</button>`;

    const pager = `<nav class="pager" aria-label="Lessons in this course">${prev ? `<a class="btn" href="#/course/${e(course.id)}/lesson/${e(prev.id)}">Previous: ${e(prev.title)}</a>` : ''}${next ? `<a class="btn" href="#/course/${e(course.id)}/lesson/${e(next.id)}">Next: ${e(next.title)}</a>` : `<a class="btn" href="${e(courseHash(course))}">Back to ${e(course.title)}</a>`}</nav>`;

    return `<div class="lesson-page" style="${courseVars(course)}">
${crumbs([{ label: 'Courses', href: '#/' }, { label: course.title, href: `#/course/${course.id}` }, { label: lesson.title }])}
<header class="lesson-head">
  <div><p class="kicker">Lesson ${idx + 1} of ${course.lessons.length}</p><h1 tabindex="-1">${e(lesson.title)}</h1></div>
  <div class="lesson-head-art">${course.art}</div>
</header>
<div class="lesson-body">
<nav class="lesson-rail" aria-label="Lessons in ${e(course.title)}"><ol>${course.lessons.map((l, n) => `<li><a href="#/course/${e(course.id)}/lesson/${e(l.id)}"${l === lesson ? ' aria-current="page"' : ''}><span class="dot${L.isLessonDone(progress, course.id, l.id) ? ' done' : ''}">${n + 1}</span><span>${e(l.title)}${L.isLessonDone(progress, course.id, l.id) ? '<span class="visually-hidden">, done</span>' : ''}</span></a></li>`).join('')}</ol></nav>
<div class="lesson-main">
<div class="lesson-text">${lesson.explain.map((p) => `<p>${e(p)}</p>`).join('')}</div>

<section class="example" aria-labelledby="example-title">
  <h2 id="example-title">Worked example</h2>
  <p>${e(lesson.example)}</p>
</section>

<section class="exercise" aria-labelledby="exercise-title">
  <h2 id="exercise-title">Try it</h2>
  ${exerciseHtml(lesson.exercise)}
  <div class="ex-actions"><button type="button" class="btn btn-primary" data-action="check">Check my answer</button></div>
  <p id="ex-feedback" class="feedback" role="status"></p>
</section>

<section class="keypoint" aria-labelledby="key-title">
  <h2 id="key-title">Key point</h2>
  <p>${e(lesson.keyPoint)}</p>
</section>

<section class="controls" aria-label="Lesson status">${controls}</section>

<section class="notes" aria-labelledby="notes-title">
  <h2 id="notes-title">Your notes</h2>
  <label for="note-text">Write anything you want to remember. Notes are saved in this browser.</label>
  <textarea id="note-text" rows="5" data-course="${e(course.id)}" data-lesson="${e(lesson.id)}">${e(note)}</textarea>
  <p id="note-status" class="status" role="status"></p>
</section>

${pager}
</div>
</div>
</div>`;
  }

  function exerciseHtml(ex) {
    switch (ex.type) {
      case 'pick':
        return `<div data-exercise="pick"><fieldset class="pick"><legend>${e(ex.prompt)}</legend>${ex.options.map((o, i) => `<label class="choice"><input type="radio" name="pick" value="${i}"> <span>${e(o)}</span></label>`).join('')}</fieldset></div>`;
      case 'order': {
        const order = ex.items.map((_, i) => i).reverse();
        return `<div data-exercise="order"><p>${e(ex.prompt)} Use the buttons to move each step.</p><ol class="order-list">${order.map((i) => `<li data-index="${i}"><span class="order-text">${e(ex.items[i])}</span><span class="order-buttons"><button type="button" class="btn btn-small" data-action="order-up" aria-label="Move up: ${e(ex.items[i])}">Up</button><button type="button" class="btn btn-small" data-action="order-down" aria-label="Move down: ${e(ex.items[i])}">Down</button></span></li>`).join('')}</ol></div>`;
      }
      case 'match': {
        const order = ex.pairs.map((_, i) => i).reverse();
        return `<div data-exercise="match"><p>${e(ex.prompt)}</p>${ex.pairs.map((p, i) => `<div class="match-row"><label for="match-${i}">${e(p[0])}</label><select id="match-${i}" data-match="${i}"><option value="">Choose a match</option>${order.map((k) => `<option value="${k}">${e(ex.pairs[k][1])}</option>`).join('')}</select></div>`).join('')}</div>`;
      }
      case 'calc':
        return `<div data-exercise="calc"><label class="calc-label" for="calc-input">${e(ex.prompt)}</label><input id="calc-input" class="calc-input" type="text" inputmode="decimal" autocomplete="off"></div>`;
      case 'tryit':
        return `<div data-exercise="tryit"><p>${e(ex.prompt)}</p><label for="tryit-code">Code. Edit it and the preview updates.</label><textarea id="tryit-code" rows="9" spellcheck="false" data-tryit="1">${e(ex.starter)}</textarea><p class="preview-label">Preview</p><iframe id="tryit-frame" class="preview" title="Preview of your code" sandbox="" referrerpolicy="no-referrer"></iframe></div>`;
      default:
        return '<p>This exercise is not available.</p>';
    }
  }

  function initExercise(lesson) {
    const ex = lesson.exercise;
    if (ex.type !== 'tryit') return;
    const frame = document.getElementById('tryit-frame');
    if (frame) frame.srcdoc = L.sanitizeMarkup(ex.starter);
  }

  function readResponse(ex) {
    const root = view.querySelector('[data-exercise]');
    if (!root) return null;
    switch (ex.type) {
      case 'pick': {
        const checked = root.querySelector('input[name="pick"]:checked');
        return checked ? Number(checked.value) : null;
      }
      case 'order':
        return Array.from(root.querySelectorAll('li')).map((li) => Number(li.dataset.index));
      case 'match':
        return ex.pairs.map((_, i) => {
          const sel = root.querySelector(`select[data-match="${i}"]`);
          return sel && sel.value !== '' ? Number(sel.value) : NaN;
        });
      case 'calc': {
        const input = root.querySelector('#calc-input');
        return input && input.value.trim() !== '' ? input.value : null;
      }
      case 'tryit': {
        const area = root.querySelector('#tryit-code');
        return area ? area.value : null;
      }
      default:
        return null;
    }
  }

  function checkCurrentExercise() {
    const route = parseRoute();
    if (route.name !== 'lesson') return;
    const ex = route.lesson.exercise;
    const box = document.getElementById('ex-feedback');
    const response = readResponse(ex);
    if (response === null) {
      box.textContent = ex.type === 'calc' ? 'Type an answer first.' : 'Choose or arrange an answer first.';
      box.className = 'feedback';
      return;
    }
    const ok = L.checkExercise(ex, response);
    box.textContent = `${ok ? 'Correct.' : 'Not yet.'} ${ex.explain}`;
    box.className = `feedback ${ok ? 'right' : 'wrong'}`;
  }

  function markComplete(button) {
    const course = courses.find((c) => c.id === button.dataset.course);
    if (!course) return;
    progress = L.markLesson(progress, course.id, button.dataset.lesson, today());
    persist();
    render({ focus: 'done-note' });
    toast('Lesson marked complete.');
  }

  function saveNote(field) {
    clearTimeout(noteTimer);
    progress = L.setNote(progress, field.dataset.course, field.dataset.lesson, field.value);
    const ok = persist();
    const status = document.getElementById('note-status');
    if (status) status.textContent = ok ? 'Saved in this browser.' : 'Not saved.';
  }

  // ---------- Quiz ----------

  function startQuizState(course) {
    const missed = (progress.quizMissed[course.id] || []).filter((i) => i >= 0 && i < course.quiz.length);
    if (progress.quizScores[course.id] && missed.length) {
      return { courseId: course.id, mode: 'retry', indexes: missed, result: null };
    }
    return { courseId: course.id, mode: 'full', indexes: course.quiz.map((_, i) => i), result: null };
  }

  function quizView(course) {
    const lessonsDone = course.lessons.every((l) => L.isLessonDone(progress, course.id, l.id));
    if (!lessonsDone) {
      return `${crumbs([{ label: 'Courses', href: '#/' }, { label: course.title, href: `#/course/${course.id}` }, { label: 'Quiz' }])}
<h1 tabindex="-1">Quiz: ${e(course.title)}</h1>
<p class="lede">Finish all ${course.lessons.length} lessons to unlock the quiz.</p>
<p><a class="btn" href="#/course/${e(course.id)}">Back to the course</a></p>`;
    }
    if (!quiz || quiz.courseId !== course.id) quiz = startQuizState(course);
    const best = progress.quizScores[course.id];
    const bestText = best ? `Best score so far: ${best.percent}% (${best.correct} of ${best.total}).` : 'No score yet.';
    const head = `${crumbs([{ label: 'Courses', href: '#/' }, { label: course.title, href: `#/course/${course.id}` }, { label: 'Quiz' }])}`;

    if (quiz.result) {
      const r = quiz.result;
      const rows = r.results.map((x) => {
        const q = course.quiz[x.index];
        const picked = x.chosen === null ? 'No answer' : q.options[x.chosen];
        return `<li class="result ${x.correct ? 'right' : 'wrong'}">
  <p class="result-title"><strong>${x.correct ? 'Correct.' : 'Not this time.'}</strong> ${e(q.question)}</p>
  ${x.correct ? '' : `<p>Your answer: ${e(picked)}. Correct answer: ${e(q.options[q.answer])}.</p>`}
  <p>${e(q.explanation)}</p>
</li>`;
      }).join('');
      const retryBtn = r.missed.length
        ? `<button type="button" class="btn btn-primary" data-action="quiz-retry">Retry the ${r.missed.length} missed ${r.missed.length === 1 ? 'question' : 'questions'}</button>`
        : '';
      const doneLink = L.courseProgress(course, progress).complete
        ? `<a class="btn" href="#/course/${e(course.id)}/complete">Open the completion page</a>` : '';
      return `${head}
<h1 tabindex="-1">Quiz results: ${e(course.title)}</h1>
<p class="score" id="score-line">${r.correct} of ${r.total} correct overall (${r.percent}%). ${e(bestText)}</p>
<ol class="results">${rows}</ol>
<div class="actions">${retryBtn}<button type="button" class="btn" data-action="quiz-full">Take the full quiz again</button>${doneLink}<a class="btn btn-quiet" href="#/course/${e(course.id)}">Back to the course</a></div>`;
    }

    const modeText = quiz.mode === 'retry'
      ? `You missed ${quiz.indexes.length} ${quiz.indexes.length === 1 ? 'question' : 'questions'} last time. Retry those. Your best score is kept.`
      : 'Choose one answer for each question, then check.';

    const questions = quiz.indexes.map((i) => {
      const q = course.quiz[i];
      return `<fieldset class="q"><legend><span class="q-num">${i + 1}.</span> ${e(q.question)}</legend>${q.options.map((o, n) => `<label class="choice"><input type="radio" name="q${i}" value="${n}"> <span>${e(o)}</span></label>`).join('')}</fieldset>`;
    }).join('');

    return `${head}
<h1 tabindex="-1">Quiz: ${e(course.title)}</h1>
<p class="lede">${e(modeText)}</p>
<p class="meta">${e(bestText)}</p>
<form id="quiz-form" class="quiz-form" novalidate>
  ${questions}
  <p id="quiz-error" class="feedback wrong" role="alert"></p>
  <button type="submit" class="btn btn-primary">Check my answers</button>
</form>`;
  }

  function submitQuiz(form) {
    const course = courses.find((c) => c.id === (quiz && quiz.courseId));
    if (!course) return;
    const answers = [];
    const unanswered = [];
    for (const i of quiz.indexes) {
      const checked = form.querySelector(`input[name="q${i}"]:checked`);
      answers[i] = checked ? checked.value : undefined;
      if (!checked) unanswered.push(i);
    }
    const error = document.getElementById('quiz-error');
    if (unanswered.length) {
      error.textContent = `Choose an answer for question ${unanswered[0] + 1} to continue.`;
      const first = form.querySelector(`input[name="q${unanswered[0]}"]`);
      if (first) first.focus();
      return;
    }
    const result = L.scoreAnswers(course.quiz, answers, quiz.indexes);
    progress = L.recordQuiz(progress, course.id, result, today());
    persist();
    quiz.result = result;
    render({ focus: 'h1' });
    toast('Your quiz score has been saved.');
  }

  // ---------- Completion ----------

  function completeView(course) {
    const cp = L.courseProgress(course, progress);
    const head = crumbs([{ label: 'Courses', href: '#/' }, { label: course.title, href: `#/course/${course.id}` }, { label: 'Completion page' }]);
    if (!cp.complete) {
      return `${head}
<h1 tabindex="-1">Completion page</h1>
<p class="lede">Finish every lesson and the quiz to make this page.</p>
<p><a class="btn" href="#/course/${e(course.id)}">Back to the course</a></p>`;
    }
    const best = progress.quizScores[course.id];
    return `${head}
<h1 tabindex="-1">Completion page</h1>
<div class="no-print">
  <form id="name-form" class="name-form" action="#/course/${e(course.id)}/complete">
    <label for="cert-name">Your name</label>
    <input id="cert-name" type="text" maxlength="80" autocomplete="name" value="${e(progress.name)}">
    <p class="meta">Type your name. It is saved in this browser and shown on the page below.</p>
  </form>
  <div class="actions"><button type="button" class="btn btn-primary" data-action="print">Print this page</button></div>
</div>
<article class="print-page" aria-labelledby="print-title">
  <p class="print-brand">Open Study</p>
  <h2 id="print-title" class="print-name">${progress.name ? e(progress.name) : 'Your name'}</h2>
  <p>has finished the course <strong>${e(course.title)}</strong>.</p>
  <p>Lessons finished: ${cp.lessonsDone} of ${course.lessons.length}. Best quiz score: ${e(best.percent)}% (${e(best.correct)} of ${e(best.total)}).</p>
  <p>Printed on ${e(today())}</p>
  <p class="print-note">This is a personal record of finishing these lessons in this browser. It is not an accredited certificate.</p>
</article>`;
  }

  // ---------- Review ----------

  function reviewView() {
    const day = today();
    const summary = L.reviewSummary(courses, progress, day);
    const head = crumbs([{ label: 'Courses', href: '#/' }, { label: 'Review' }]);
    if (summary.total === 0) {
      return `${head}
<h1 tabindex="-1">Review</h1>
<p class="lede">Finish a lesson to add its flash cards to your review deck.</p>
<p><a class="btn" href="#/">Go to the courses</a></p>`;
    }
    if (!review) review = { queue: summary.due.slice(), total: summary.total, revealed: false };

    const boxText = ['every day', 'every 2 days', 'every 4 days', 'every 8 days', 'every 16 days'];
    const boxes = `<ul class="boxes">${summary.boxes.map((n, i) => `<li><strong>Box ${i + 1}</strong> (${boxText[i]}): ${n} ${n === 1 ? 'card' : 'cards'}</li>`).join('')}</ul>`;
    const intro = `<p class="lede">Cards you know move to a box you see less often. Cards you miss come back the same day.</p>`;

    if (!review.queue.length) {
      return `${head}
<h1 tabindex="-1">Review</h1>
${intro}
<p>No cards are due right now. ${summary.total} ${summary.total === 1 ? 'card is' : 'cards are'} in your deck.</p>
${boxes}`;
    }

    const card = review.queue[0];
    const answerArea = review.revealed
      ? `<p class="card-label">Answer</p><p class="card-back">${e(card.back)}</p>
  <div class="actions"><button type="button" class="btn btn-primary" id="knew-btn" data-action="knew">I knew it</button><button type="button" class="btn" id="notyet-btn" data-action="notyet">Not yet</button></div>`
      : '<div class="actions"><button type="button" class="btn btn-primary" id="reveal-btn" data-action="reveal">Show answer</button></div>';

    return `${head}
<h1 tabindex="-1">Review</h1>
${intro}
<p>${review.queue.length} ${review.queue.length === 1 ? 'card' : 'cards'} left to answer today. ${summary.total} in your deck.</p>
<section class="flashcard" aria-label="Flash card">
  <p class="card-label">Question</p>
  <p class="card-front">${e(card.front)}</p>
  ${answerArea}
</section>
<details class="boxes-details"><summary>Your boxes</summary>${boxes}</details>`;
  }

  // ---------- Data ----------

  function dataView() {
    const day = today();
    const streak = L.currentStreak(progress.activity, day);
    const lessonsDone = courses.reduce((n, c) => n + (progress.completedLessons[c.id] || []).filter((id) => c.lessons.some((l) => l.id === id)).length, 0);
    const totalLessons = courses.reduce((n, c) => n + c.lessons.length, 0);
    const quizzes = Object.keys(progress.quizScores).length;
    const deck = L.reviewSummary(courses, progress, day).total;

    let importArea;
    if (pendingImport && pendingImport.error) {
      importArea = `<p class="feedback wrong" role="alert">${e(pendingImport.error)}</p>`;
    } else if (pendingImport) {
      importArea = `<p>Replace the progress in this browser with the file <strong>${e(pendingImport.name)}</strong>? Your current progress is kept as a backup in this browser.</p>
  <div class="actions"><button type="button" class="btn btn-primary" id="import-confirm" data-action="import-confirm">Replace progress</button><button type="button" class="btn" data-action="import-cancel">Cancel</button></div>`;
    } else {
      importArea = '';
    }

    const resetArea = resetAsked
      ? `<p>This deletes lessons, quiz scores, notes, flash cards and the streak in this browser. Download a file first if you want to keep a copy.</p>
  <div class="actions"><button type="button" class="btn btn-danger" id="reset-confirm" data-action="reset-confirm">Yes, reset everything</button><button type="button" class="btn" id="reset-cancel" data-action="reset-cancel">Cancel</button></div>`
      : '<div class="actions"><button type="button" class="btn" data-action="reset-ask">Reset progress</button></div>';

    return `${crumbs([{ label: 'Courses', href: '#/' }, { label: 'My progress' }])}
<h1 tabindex="-1">My progress</h1>
<p class="lede">Everything is stored in this browser only. There is no account and nothing is sent anywhere.</p>

<section class="panel" aria-labelledby="summary-title">
  <h2 id="summary-title">Summary</h2>
  <ul class="facts">
    <li><strong>${streak}</strong> ${streak === 1 ? 'day' : 'days'} in a row with study activity</li>
    <li><strong>${lessonsDone}</strong> of ${totalLessons} lessons complete</li>
    <li><strong>${quizzes}</strong> ${quizzes === 1 ? 'quiz' : 'quizzes'} with a score</li>
    <li><strong>${deck}</strong> ${deck === 1 ? 'flash card' : 'flash cards'} in your review deck</li>
  </ul>
</section>

<section class="panel" aria-labelledby="export-title">
  <h2 id="export-title">Save a copy</h2>
  <p>Download your progress as a file. You can load it again in this browser or another one.</p>
  <div class="actions"><button type="button" class="btn btn-primary" data-action="export">Download progress file</button></div>
</section>

<section class="panel" aria-labelledby="import-title">
  <h2 id="import-title">Load a file</h2>
  <label for="import-file">Choose a progress file (.json)</label>
  <input id="import-file" type="file" accept=".json,application/json">
  ${importArea}
</section>

<section class="panel" aria-labelledby="reset-title">
  <h2 id="reset-title">Reset</h2>
  ${resetArea}
</section>`;
  }

  // ---------- Not found ----------

  function missingView() {
    return `<h1 tabindex="-1">This page is not here</h1>
<p class="lede">The link may be old, or the course may have changed.</p>
<p><a class="btn btn-primary" href="#/">Back to the courses</a></p>`;
  }

  // ---------- Theme ----------

  function currentDark() {
    const explicit = document.documentElement.dataset.theme;
    if (explicit === 'dark') return true;
    if (explicit === 'light') return false;
    return !!(darkQuery && darkQuery.matches);
  }

  function applyTheme(mode) {
    const root = document.documentElement;
    if (mode) root.dataset.theme = mode;
    else delete root.dataset.theme;
    const button = document.querySelector('[data-action="theme"]');
    if (button) button.textContent = currentDark() ? 'Light mode' : 'Dark mode';
  }

  function initTheme() {
    let stored = null;
    try { stored = storage ? storage.getItem(THEME_KEY) : null; } catch { stored = null; }
    applyTheme(stored === 'light' || stored === 'dark' ? stored : null);
    if (darkQuery && darkQuery.addEventListener) {
      darkQuery.addEventListener('change', () => {
        if (!document.documentElement.dataset.theme) applyTheme(null);
      });
    }
  }

  function toggleTheme() {
    const next = currentDark() ? 'light' : 'dark';
    applyTheme(next);
    try { if (storage) storage.setItem(THEME_KEY, next); } catch { /* theme still applies for this visit */ }
  }

  // ---------- Export, import, reset ----------

  function exportFile() {
    const day = today();
    const blob = new Blob([L.exportProgress(progress, day)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `open-study-progress-${day}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Progress file downloaded.');
  }

  function readImportFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > L.MAX_IMPORT) {
      pendingImport = { error: 'The file is too large to be Open Study progress.' };
      render({ focus: 'import-file' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = L.importProgress(String(reader.result || ''));
      pendingImport = result.ok ? { name: file.name, progress: result.progress } : { error: result.error };
      render({ focus: pendingImport.progress ? 'import-confirm' : 'import-file' });
    };
    reader.onerror = () => {
      pendingImport = { error: 'The file could not be read.' };
      render({ focus: 'import-file' });
    };
    reader.readAsText(file);
  }

  function confirmImport() {
    if (!pendingImport || !pendingImport.progress) return;
    if (storage) {
      try { storage.setItem(L.BACKUP_KEY, JSON.stringify(progress)); } catch { /* backup is best effort */ }
    }
    progress = pendingImport.progress;
    pendingImport = null;
    persist();
    quiz = null;
    review = null;
    render({ focus: 'h1' });
    toast('Progress loaded from the file.');
  }

  function resetProgress() {
    progress = L.emptyProgress();
    resetAsked = false;
    persist();
    quiz = null;
    review = null;
    render({ focus: 'h1' });
    toast('Progress reset.');
  }

  // ---------- Flash cards ----------

  function answerCard(knew) {
    if (!review || !review.queue.length) return;
    const card = review.queue[0];
    progress = L.reviewCard(progress, card.id, knew, today());
    persist();
    review.queue.shift();
    if (!knew) review.queue.push({ ...card });
    review.revealed = false;
    render({ focus: 'reveal-btn' });
  }

  // ---------- Events ----------

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    switch (action) {
      case 'theme':
        toggleTheme();
        break;
      case 'check':
        checkCurrentExercise();
        break;
      case 'complete':
        markComplete(button);
        break;
      case 'order-up':
      case 'order-down': {
        const li = button.closest('li');
        if (!li) break;
        if (action === 'order-up' && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling);
        if (action === 'order-down' && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li);
        const same = li.querySelector(`[data-action="${action}"]`);
        if (same) same.focus();
        break;
      }
      case 'quiz-retry': {
        const course = courses.find((c) => c.id === (quiz && quiz.courseId));
        if (!course) break;
        const missed = (progress.quizMissed[course.id] || []).filter((i) => i >= 0 && i < course.quiz.length);
        quiz = { courseId: course.id, mode: 'retry', indexes: missed, result: null };
        render({ focus: 'h1' });
        break;
      }
      case 'quiz-full': {
        const course = courses.find((c) => c.id === (quiz && quiz.courseId));
        if (!course) break;
        quiz = { courseId: course.id, mode: 'full', indexes: course.quiz.map((_, i) => i), result: null };
        render({ focus: 'h1' });
        break;
      }
      case 'reveal':
        if (review) { review.revealed = true; render({ focus: 'knew-btn' }); }
        break;
      case 'knew':
        answerCard(true);
        break;
      case 'notyet':
        answerCard(false);
        break;
      case 'print':
        window.print();
        break;
      case 'export':
        exportFile();
        break;
      case 'import-confirm':
        confirmImport();
        break;
      case 'import-cancel':
        pendingImport = null;
        render({ focus: 'import-file' });
        break;
      case 'reset-ask':
        resetAsked = true;
        render({ focus: 'reset-confirm' });
        break;
      case 'reset-confirm':
        resetProgress();
        break;
      case 'reset-cancel':
        resetAsked = false;
        render({ focus: 'h1' });
        break;
      default:
        break;
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (form.id === 'quiz-form') {
      event.preventDefault();
      submitQuiz(form);
    } else if (form.id === 'name-form' || form.getAttribute('role') === 'search') {
      event.preventDefault();
    }
  });

  document.addEventListener('input', (event) => {
    const t = event.target;
    if (t.id === 'search-input') {
      searchQuery = t.value.slice(0, 100);
      const box = document.getElementById('search-results');
      if (box) box.innerHTML = searchHtml(searchQuery);
    } else if (t.id === 'cert-name') {
      progress = L.setName(progress, t.value);
      persist();
      const el = document.getElementById('print-title');
      if (el) el.textContent = progress.name || 'Your name';
    } else if (t.id === 'note-text') {
      const field = t;
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => saveNote(field), 500);
      const status = document.getElementById('note-status');
      if (status) status.textContent = 'Saving...';
    } else if (t.id === 'tryit-code') {
      const frame = document.getElementById('tryit-frame');
      clearTimeout(tryTimer);
      tryTimer = setTimeout(() => {
        if (frame) frame.srcdoc = L.sanitizeMarkup(t.value);
      }, 350);
    }
  });

  document.addEventListener('change', (event) => {
    const t = event.target;
    if (t.id === 'note-text') saveNote(t);
    else if (t.id === 'import-file') readImportFile(t);
  });

  window.addEventListener('hashchange', () => render({ focus: 'h1' }));

  initTheme();
  render({ focus: null });
})();
