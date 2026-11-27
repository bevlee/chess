import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { morraLessons, lessonProgress } from '../src/morra.js';

test('all guided moves are legal and progress matches each board position', () => {
  for (const lesson of morraLessons) {
    const game = new Chess(lesson.startFen);
    for (const [index, step] of lesson.steps.entries()) {
      assert.equal(game.fen(), step.before);
      assert.equal(lessonProgress(lesson, game.fen()).index, index);
      game.move({ from: step.from, to: step.to });
      assert.equal(game.fen(), step.after);
    }
    assert.ok(lessonProgress(lesson, game.fen()).complete);
  }
});
test('Siberian warning demonstrates a real mate and labels the mistakes', () => {
  const lesson = morraLessons.find(x => x.id === 'defence');
  assert.ok(new Chess(lesson.steps.at(-1).after).isCheckmate());
  assert.match(lesson.steps[0].explanation, /mistake/);
  assert.match(lesson.steps[2].explanation, /mistake/);
  assert.ok(lessonProgress(lesson, new Chess().fen()).offLine);
});
test('declined lesson recovers material rather than teaching a pawn-down attack', () => {
  const lesson = morraLessons.find(x => x.id === 'declined');
  const game = new Chess(lesson.steps.at(-1).after);
  const pieces = game.board().flat().filter(Boolean);
  assert.equal(pieces.filter(x => x.color === 'w').length, pieces.filter(x => x.color === 'b').length);
});

test('introductory lessons start at move one and replay each complete sample line', async () => {
  const { fullMorraLessons } = await import('../src/morra.js');
  for (const lesson of fullMorraLessons) {
    const game = new Chess();
    assert.equal(lesson.startFen, game.fen());
    for (const step of lesson.steps) {
      assert.equal(step.before,game.fen());
      game.move(step.san);
      assert.equal(step.after,game.fen());
    }
  }
});
