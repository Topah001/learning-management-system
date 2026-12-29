'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { courses } = require('../courses.js');
const L = require('../learning.js');

const web = courses.find((c) => c.id === 'web-basics');
const data = courses.find((c) => c.id === 'everyday-data');

test('old progress shape is read and extended without losing data', () => {
  const old = JSON.stringify({
    completedLessons: { 'web-basics': ['html'] },
    quizScores: { 'web-basics': { correct: 2, total: 3, percent: 67 } }
  });
  const { progress, valid } = L.parseProgress(old);
  assert.equal(valid, true);
  assert.deepEqual(progress.completedLessons, { 'web-basics': ['html'] });
  assert.deepEqual(progress.quizScores, { 'web-basics': { correct: 2, total: 3, percent: 67 } });
  assert.deepEqual(progress.notes, {});
  assert.deepEqual(progress.cards, {});
  assert.equal(progress.version, 2);
});

test('corrupt storage gives empty progress and is reported as invalid', () => {
  for (const raw of ['{not json', '', null, 42]) {
    const result = L.parseProgress(raw);
    assert.equal(result.progress.activity.length, 0);
    assert.deepEqual(result.progress.completedLessons, {});
  }
  assert.equal(L.parseProgress('{not json').valid, false);
});

test('sanitising drops malformed entries and prototype keys', () => {
  const hostile = JSON.parse(`{
    "completedLessons": {"__proto__": ["x"], "web-basics": ["html", 5, "html", "<b>x</b>"]},
    "quizScores": {"web-basics": {"correct": "3", "total": 5, "percent": 60}, "everyday-data": {"correct": 4, "total": 5, "percent": 80}},
    "notes": {"web-basics/html": "ok", "bad key": "no", "x/y": ""},
    "cards": {"web-basics.html.1": {"box": 9, "due": "2026-01-01"}, "web-basics.html.2": {"box": 2, "due": "2026-02-30"}, "web-basics.css.1": {"box": 3, "due": "2026-05-01"}},
    "activity": ["2026-05-01", "nope", "2026-05-01", "2026-04-30"],
    "name": "Ama"
  }`);
  const p = L.sanitizeProgress(hostile);
  assert.equal(Object.getPrototypeOf(p.completedLessons), Object.prototype);
  assert.equal(Object.prototype.hasOwnProperty.call(p.completedLessons, '__proto__'), false);
  assert.deepEqual(p.completedLessons['web-basics'], ['html']);
  assert.equal(p.quizScores['web-basics'], undefined);
  assert.deepEqual(p.quizScores['everyday-data'], { correct: 4, total: 5, percent: 80 });
  assert.deepEqual(Object.keys(p.notes), ['web-basics/html']);
  assert.deepEqual(Object.keys(p.cards), ['web-basics.css.1']);
  assert.deepEqual(p.activity, ['2026-04-30', '2026-05-01']);
  assert.equal(p.name, 'Ama');
});

test('markLesson adds once, keeps the list unique and records activity', () => {
  let p = L.emptyProgress();
  p = L.markLesson(p, 'web-basics', 'html', '2026-05-01');
  const again = L.markLesson(p, 'web-basics', 'html', '2026-05-02');
  assert.equal(again, p, 'second completion changes nothing');
  assert.deepEqual(p.completedLessons['web-basics'], ['html']);
  assert.deepEqual(p.activity, ['2026-05-01']);
});

test('quiz scoring: indexes, percent and missed list', () => {
  const answers = [1, 0, 2, undefined, 1];
  const r = L.scoreAnswers(web.quiz, answers);
  assert.equal(r.total, 5);
  assert.equal(r.correct + r.missed.length, 5);
  for (const idx of r.missed) assert.ok(idx >= 0 && idx < 5);
  const expectedWrong = web.quiz.map((q, i) => (answers[i] === q.answer ? null : i)).filter((v) => v !== null);
  assert.deepEqual(r.missed, expectedWrong);
  assert.equal(r.percent, Math.round((r.correct / 5) * 100));
  assert.equal(r.results[3].chosen, null, 'unanswered counts as wrong');
});

test('retry scores only missed questions and keeps the best score', () => {
  let p = L.emptyProgress();
  const first = L.scoreAnswers(web.quiz, [0, 0, 0, 0, 0]); // deliberately mostly wrong
  p = L.recordQuiz(p, web.id, first, '2026-05-01');
  const firstBest = p.quizScores[web.id];
  assert.equal(firstBest.correct, first.correct);
  assert.deepEqual(p.quizMissed[web.id], first.missed);

  const retryAnswers = [];
  for (const i of first.missed) retryAnswers[i] = web.quiz[i].answer;
  const retry = L.scoreAnswers(web.quiz, retryAnswers, first.missed);
  assert.equal(retry.missed.length, 0);
  p = L.recordQuiz(p, web.id, retry, '2026-05-02');
  assert.equal(p.quizScores[web.id].percent, 100, 'combined retry raises best');
  assert.equal(p.quizScores[web.id].correct, 5);
  assert.deepEqual(p.quizMissed[web.id], []);

  const worse = L.scoreAnswers(web.quiz, [0, 0, 0, 0, 0]);
  p = L.recordQuiz(p, web.id, worse, '2026-05-03');
  assert.equal(p.quizScores[web.id].percent, 100, 'a worse attempt does not lower the best');
});

test('course progress counts lessons plus quiz and reports completion', () => {
  let p = L.emptyProgress();
  let cp = L.courseProgress(web, p);
  assert.equal(cp.total, web.lessons.length + 1);
  assert.equal(cp.complete, false);
  for (const lesson of web.lessons) p = L.markLesson(p, web.id, lesson.id, '2026-05-01');
  p = L.recordQuiz(p, web.id, L.scoreAnswers(web.quiz, [1, 0, 0, 1, 0]), '2026-05-01');
  cp = L.courseProgress(web, p);
  assert.equal(cp.complete, true);
  assert.equal(cp.percent, 100);
});

test('streak counts real activity days ending today, and survives until the day ends', () => {
  const act = ['2026-05-01', '2026-05-02', '2026-05-03', '2026-05-05'];
  assert.equal(L.currentStreak(act, '2026-05-03'), 3);
  assert.equal(L.currentStreak(act, '2026-05-04'), 3, 'today empty, yesterday still counts');
  assert.equal(L.currentStreak(act, '2026-05-07'), 0, 'no activity today or yesterday after the gap');
  assert.equal(L.currentStreak(act, '2026-05-05'), 1);
  assert.equal(L.currentStreak(['2026-05-04', '2026-05-05'], '2026-05-05'), 2);
  assert.equal(L.currentStreak(['2026-05-04'], '2026-05-05'), 1, 'today empty, yesterday still counts');
  assert.equal(L.currentStreak([], '2026-05-05'), 0);
});

test('date arithmetic crosses month and year boundaries', () => {
  assert.equal(L.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(L.addDays('2027-01-01', -1), '2026-12-31');
  assert.equal(L.addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(L.isDate('2026-02-30'), false);
  assert.equal(L.isDate('2026-12-29'), true);
});

test('leitner boxes move up on success and reset on a miss', () => {
  const today = '2026-06-01';
  let p = L.emptyProgress();
  const id = 'web-basics.html.1';
  p = L.reviewCard(p, id, true, today);
  assert.deepEqual(p.cards[id], { box: 2, due: '2026-06-03' });
  p = L.reviewCard(p, id, true, '2026-06-03');
  assert.deepEqual(p.cards[id], { box: 3, due: '2026-06-07' });
  p = L.reviewCard(p, id, false, '2026-06-07');
  assert.deepEqual(p.cards[id], { box: 1, due: '2026-06-07' });
  let q = L.emptyProgress();
  for (let i = 0; i < 10; i++) q = L.reviewCard(q, id, true, today);
  assert.equal(q.cards[id].box, 5, 'box capped at 5');
});

test('review deck only holds cards from finished lessons, due ones first', () => {
  const today = '2026-06-01';
  let p = L.emptyProgress();
  let s = L.reviewSummary(courses, p, today);
  assert.equal(s.total, 0);
  p = L.markLesson(p, web.id, 'html', today);
  s = L.reviewSummary(courses, p, today);
  assert.equal(s.total, web.lessons[0].cards.length);
  assert.equal(s.due.length, s.total);
  p = L.reviewCard(p, s.due[0].id, true, today);
  s = L.reviewSummary(courses, p, today);
  assert.equal(s.due.length, s.total - 1);
  assert.equal(s.boxes[1], 1);
});

test('notes are trimmed to a limit and removed when emptied', () => {
  let p = L.emptyProgress();
  p = L.setNote(p, web.id, 'html', 'Remember the h1 rule.');
  assert.equal(L.getNote(p, web.id, 'html'), 'Remember the h1 rule.');
  p = L.setNote(p, web.id, 'html', 'x'.repeat(5000));
  assert.equal(L.getNote(p, web.id, 'html').length, L.MAX_NOTE);
  p = L.setNote(p, web.id, 'html', '   ');
  assert.equal(L.getNote(p, web.id, 'html'), '');
  assert.equal(p.notes['web-basics/html'], undefined);
});

test('export then import round trips, and bad files are refused', () => {
  let p = L.emptyProgress();
  p = L.markLesson(p, data.id, 'questions', '2026-05-01');
  p = L.setNote(p, data.id, 'questions', 'Note <script>alert(1)</script>');
  const text = L.exportProgress(p, '2026-05-01');
  const back = L.importProgress(text);
  assert.equal(back.ok, true);
  assert.deepEqual(back.progress.completedLessons, p.completedLessons);
  assert.equal(L.getNote(back.progress, data.id, 'questions'), 'Note <script>alert(1)</script>');
  assert.equal(L.importProgress('').ok, false);
  assert.equal(L.importProgress('nope').ok, false);
  assert.equal(L.importProgress('{"hello": 1}').ok, false);
  assert.equal(L.importProgress('x'.repeat(L.MAX_IMPORT + 1)).ok, false);
  assert.equal(L.importProgress(JSON.stringify({ completedLessons: { 'web-basics': ['html'] } })).ok, true, 'bare progress object accepted');
});

test('search matches every word across lesson text', () => {
  assert.deepEqual(L.searchLessons(courses, '   '), []);
  const hits = L.searchLessons(courses, 'median outlier');
  assert.ok(hits.some((h) => h.lessonId === 'averages'));
  assert.equal(L.searchLessons(courses, 'zzqqxx').length, 0);
  assert.ok(L.searchLessons(courses, 'KES').length >= 2);
});

test('escape covers the characters that matter in HTML', () => {
  assert.equal(L.esc('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
  assert.equal(L.esc(null), '');
});

test('markup sanitiser strips scripts, frames and event handlers', () => {
  const clean = L.sanitizeMarkup('<p onclick="x()">hi</p><script>alert(1)</script><img src=x onerror=alert(2)><iframe src="y"></iframe>');
  assert.equal(/script|iframe|onclick|onerror|alert/i.test(clean), false, clean);
  assert.ok(clean.includes('<p'));
});

test('exercise checks: calc accepts commas, pick rejects empty input', () => {
  assert.equal(L.checkExercise({ type: 'calc', answer: 5820 }, '5,820'), true);
  assert.equal(L.checkExercise({ type: 'calc', answer: 5820 }, ''), false);
  assert.equal(L.checkExercise({ type: 'calc', answer: 5820 }, 'abc'), false);
  assert.equal(L.checkExercise({ type: 'pick', options: ['a', 'b'], answer: 0 }, ''), false);
  assert.equal(L.checkExercise({ type: 'pick', options: ['a', 'b'], answer: 0 }, 0), true);
  assert.equal(L.checkExercise({ type: 'order', items: ['a', 'b', 'c'] }, [0, 2, 1]), false);
  assert.equal(L.checkExercise({ type: 'match', pairs: [['a', 'b'], ['c', 'd']] }, [0, NaN]), false);
});

test('resume target follows the last lesson, then the first open lesson', () => {
  let p = L.emptyProgress();
  let t = L.resumeTarget(courses, p);
  assert.equal(t.courseId, 'web-basics');
  assert.equal(t.lessonId, 'html');
  p = L.setLastLesson(p, 'everyday-data', 'averages');
  t = L.resumeTarget(courses, p);
  assert.equal(t.lessonId, 'averages');
  p = L.markLesson(p, 'everyday-data', 'averages', '2026-05-01');
  t = L.resumeTarget(courses, p);
  assert.equal(t.courseId, 'web-basics');
});
