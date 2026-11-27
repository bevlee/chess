import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { morraLessons } from '../src/morra.js';
import { assessMove } from '../src/training.js';

test('closed practice accepts only the selected line, without calling other legal moves bad', () => {
  for (const lesson of morraLessons.filter(x => x.id !== 'defence')) {
    for (const step of lesson.steps.filter(x => x.color === 'w')) {
      for (const choice of new Chess(step.before).moves({ verbose: true })) {
        for (const mode of ['learn','recall']) {
          const result = assessMove(lesson,step.before,mode,choice.from,choice.to);
          assert.equal(result.accepted,choice.san === step.san);
          if (!result.accepted && mode !== 'learn') assert.match(result.message,/Other legal moves may also be playable/);
        }
      }
    }
  }
});
test('a rejected attempt leaves a position ready for the correct retry', () => {
  const lesson = morraLessons[0], step = lesson.steps[0];
  const wrong = new Chess(step.before).moves({ verbose: true }).find(x => x.san !== step.san);
  const game = new Chess(step.before);
  assert.equal(assessMove(lesson,game.fen(),'recall',wrong.from,wrong.to).accepted,false);
  assert.equal(game.fen(),step.before);
  const retry = assessMove(lesson,game.fen(),'recall',step.from,step.to);
  assert.equal(retry.accepted,true);
  game.move({from:step.from,to:step.to});
  assert.equal(game.fen(),step.after);
});
test('exploration accepts alternatives, while finished closed lines reject further moves', () => {
  const lesson=morraLessons[0];
  assert.equal(assessMove(lesson,lesson.startFen,'explore','a2','a3').accepted,true);
  assert.equal(assessMove(lesson,lesson.steps.at(-1).after,'recall','a2','a3').accepted,false);
});

test('plan questions cannot advance by playing even the lesson move', () => {
  const lesson=morraLessons[0], step=lesson.steps[0];
  assert.equal(assessMove(lesson,step.before,'plans',step.from,step.to).accepted,false);
});
