'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { courses } = require('../courses.js');
const L = require('../learning.js');

const EXISTING_COURSES = ['web-basics', 'everyday-data', 'calm-focus'];
const EXISTING_LESSONS = {
  'web-basics': ['html', 'css'],
  'everyday-data': ['questions', 'averages'],
  'calm-focus': ['one-task', 'rest']
};

function allText() {
  return JSON.stringify(courses);
}

test('keeps the three original course ids and their lesson ids', () => {
  for (const id of EXISTING_COURSES) {
    assert.ok(courses.some((c) => c.id === id), `missing course ${id}`);
  }
  for (const [courseId, lessonIds] of Object.entries(EXISTING_LESSONS)) {
    const course = courses.find((c) => c.id === courseId);
    for (const lessonId of lessonIds) {
      assert.ok(course.lessons.some((l) => l.id === lessonId), `missing lesson ${courseId}/${lessonId}`);
    }
  }
});

test('has six courses with unique ids', () => {
  assert.equal(courses.length, 6);
  const ids = courses.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('every course is complete: 4 or 5 lessons and a 5 question quiz', () => {
  for (const course of courses) {
    for (const key of ['title', 'subject', 'summary', 'color', 'ink', 'art']) {
      assert.equal(typeof course[key], 'string', `${course.id} missing ${key}`);
      assert.ok(course[key].length > 0, `${course.id} empty ${key}`);
    }
    assert.ok(Number.isInteger(course.minutes) && course.minutes > 0, `${course.id} minutes`);
    assert.ok(course.lessons.length >= 4 && course.lessons.length <= 5, `${course.id} lesson count ${course.lessons.length}`);
    assert.equal(course.quiz.length, 5, `${course.id} quiz length`);
  }
});

test('lesson ids are unique within each course', () => {
  for (const course of courses) {
    const ids = course.lessons.map((l) => l.id);
    assert.equal(new Set(ids).size, ids.length, `duplicate lesson id in ${course.id}`);
  }
});

test('every lesson has explanation, example, key point, exercise and cards', () => {
  for (const course of courses) {
    for (const lesson of course.lessons) {
      const where = `${course.id}/${lesson.id}`;
      assert.ok(Array.isArray(lesson.explain) && lesson.explain.length >= 1, `${where} explain`);
      lesson.explain.forEach((p) => assert.ok(p.length > 20, `${where} short paragraph`));
      assert.ok(lesson.example.length > 10, `${where} example`);
      assert.ok(lesson.keyPoint.length > 10, `${where} keyPoint`);
      assert.ok(lesson.exercise && typeof lesson.exercise.prompt === 'string', `${where} exercise prompt`);
      assert.ok(Array.isArray(lesson.cards) && lesson.cards.length >= 1, `${where} cards`);
    }
  }
});

test('exercises have valid shapes and their own solution is accepted', () => {
  for (const course of courses) {
    for (const lesson of course.lessons) {
      const ex = lesson.exercise;
      const where = `${course.id}/${lesson.id} (${ex.type})`;
      assert.ok(typeof ex.explain === 'string' && ex.explain.length > 0, `${where} explain`);
      switch (ex.type) {
        case 'pick':
          assert.ok(Array.isArray(ex.options) && ex.options.length >= 2, `${where} options`);
          assert.ok(Number.isInteger(ex.answer) && ex.answer >= 0 && ex.answer < ex.options.length, `${where} answer index`);
          assert.ok(L.checkExercise(ex, ex.answer), `${where} correct answer passes`);
          assert.equal(L.checkExercise(ex, (ex.answer + 1) % ex.options.length), false, `${where} wrong answer fails`);
          break;
        case 'order':
          assert.ok(ex.items.length >= 3, `${where} items`);
          assert.ok(L.checkExercise(ex, ex.items.map((_, i) => i)), `${where} identity passes`);
          break;
        case 'match':
          assert.ok(ex.pairs.length >= 2, `${where} pairs`);
          assert.ok(L.checkExercise(ex, ex.pairs.map((_, i) => i)), `${where} identity passes`);
          break;
        case 'calc':
          assert.ok(Number.isFinite(ex.answer), `${where} answer`);
          assert.ok(L.checkExercise(ex, String(ex.answer)), `${where} answer passes`);
          break;
        case 'tryit':
          assert.ok(typeof ex.starter === 'string' && ex.starter.includes('<'), `${where} starter`);
          assert.ok(typeof ex.solution === 'string' && ex.solution.length > 0, `${where} solution`);
          assert.ok(L.checkExercise(ex, ex.starter + '\n' + ex.solution), `${where} solution passes`);
          assert.equal(L.checkExercise(ex, ex.starter), false, `${where} starter alone fails`);
          break;
        default:
          assert.fail(`${where} unknown type`);
      }
    }
  }
});

test('quiz answers are valid indexes and every question has an explanation', () => {
  for (const course of courses) {
    course.quiz.forEach((q, i) => {
      const where = `${course.id} question ${i + 1}`;
      assert.ok(q.question.length > 10, `${where} text`);
      assert.ok(Array.isArray(q.options) && q.options.length >= 3 && q.options.length <= 4, `${where} options`);
      assert.equal(new Set(q.options).size, q.options.length, `${where} duplicate options`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${where} answer index`);
      assert.ok(q.explanation.length > 10, `${where} explanation`);
    });
  }
});

test('card ids are unique across the whole catalogue', () => {
  const ids = [];
  for (const course of courses) {
    for (const lesson of course.lessons) {
      for (const card of L.cardsForLesson(course, lesson)) ids.push(card.id);
    }
  }
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[A-Za-z0-9_.-]{1,160}$/);
});

test('copy has no em dashes, en dashes or exclamation marks', () => {
  const text = allText();
  assert.equal(text.includes('\u2014'), false, 'em dash found');
  assert.equal(text.includes('\u2013'), false, 'en dash found');
  assert.equal(/!/.test(text.replace(/!=/g, '')), false, 'exclamation mark found');
});

test('every course colour passes 4.5:1 contrast with its ink', () => {
  for (const course of courses) {
    const ratio = L.contrastRatio(course.color, course.ink);
    assert.ok(ratio >= 4.5, `${course.id} contrast ${ratio.toFixed(2)}`);
  }
});

test('lesson ids are safe for routes and storage keys', () => {
  for (const course of courses) {
    assert.match(course.id, /^[a-z0-9-]+$/);
    for (const lesson of course.lessons) assert.match(lesson.id, /^[a-z0-9-]+$/);
  }
});
