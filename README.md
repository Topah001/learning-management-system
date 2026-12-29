# Open Study

A small study site with six short courses: web design foundations, making sense of everyday data, a calmer focus routine, money basics on a student budget, study skills that work, and writing clearly for assignments.

Each course has four or five lessons. Each lesson has a short explanation, a worked example, one small exercise, and a key point. Each course ends with a five-question quiz that explains every answer.

## Open it

Open `index.html` in a modern browser. There is nothing to install and no server to run. It is plain HTML, CSS and JavaScript, so it also works on GitHub Pages.

## What it does

- Courses, lessons and quizzes, with hash links (`#/`, `#/course/<id>`, `#/course/<id>/lesson/<id>`, `#/course/<id>/quiz`) so the back button and refresh work.
- Progress per course, a Continue button that picks up where you left off, and search across lesson text.
- Quizzes: retry the questions you missed. The best score is kept.
- Flash cards from finished lessons, with simple Leitner boxes (a card you know waits longer each time).
- Personal notes for each lesson.
- A day streak. It only counts real activity: finished lessons, quiz answers and card reviews.
- A printable completion page with a name you type. It is a personal record, not an accredited certificate.
- Download and load a progress file, and reset with a confirmation step.
- Light and dark themes, following your system setting or the toggle in the header.

## Files

- `index.html` is the page shell.
- `courses.js` holds all the course content.
- `learning.js` holds the logic: progress, scoring, streaks, flash cards, search and checks. It has no DOM code.
- `app.js` draws the views and handles clicks and storage.
- `styles.css` holds the styles.
- `tests/` holds the `node:test` tests for content and logic.

## Your data

Progress is saved in this browser only, under the key `openstudy-progress-v1`. The file is JSON with these fields: `completedLessons`, `quizScores`, `quizMissed`, `notes`, `cards`, `activity`, `name`, `lastLesson`, and `version` (now 2). Progress saved by the earlier version still loads. If the saved text cannot be read, it is copied to `openstudy-progress-v1-backup` before the page starts fresh. Clearing site data for this page removes everything.

## Test

The tests use Node's built-in test runner and need no packages. From the project folder, with Node 18 or later:

    node --test tests/

Or in Docker, without installing Node on the machine:

    docker run --rm --network none -v "$(pwd):/a:ro" -w /a node:24-alpine node --test tests/

The tests check that every course has four or five lessons and a five-question quiz, that every quiz answer index is valid, that ids are unique, that each exercise accepts its own answer, that course colours meet 4.5:1 contrast with their text, and that the scoring, streak, flash card and storage logic behaves as described.

## Limits

This is a local prototype. It has no accounts, no sync between devices, no instructor tools, and no accredited certificates. Answers you have chosen but not yet checked are lost on reload. Missed questions are saved, so they are still offered for retry after a reload.
