import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { grandPrixLessons } from '../src/grand-prix.js';
import { lessons } from '../src/curriculum.js';
import { lessonProgress } from '../src/morra.js';
import { assessMove } from '../src/training.js';

test('both Grand Prix lines replay legally from move one through the recall finish', () => {
  assert.equal(grandPrixLessons.length, 2);
  for (const lesson of grandPrixLessons) {
    const board = new Chess();
    assert.equal(lesson.startFen, board.fen());
    for (const [index,step] of lesson.steps.entries()) {
      assert.equal(step.before, board.fen());
      assert.equal(lessonProgress(lesson,board.fen()).index,index);
      assert.ok(assessMove(lesson,board.fen(),'recall',step.from,step.to).accepted);
      const move = board.move({from:step.from,to:step.to});
      assert.equal(move.san,step.san);
      assert.equal(board.fen(),step.after);
      assert.ok(step.explanation.length>30);
    }
    assert.ok(lessonProgress(lesson,board.fen()).complete);
    assert.equal(board.isGameOver(),false);
  }
});
test('central challenge attacks c3 and the lesson saves the knight before continuing', () => {
  const lesson=grandPrixLessons.find(x=>x.id==='gp-centre');
  const threat=lesson.steps.find(x=>x.san==='d4' && x.color==='b');
  const position=new Chess(threat.after);
  assert.equal(position.get('c3').type,'n');
  assert.ok(position.isAttacked('c3','b'));
  assert.equal(lesson.steps[lesson.steps.indexOf(threat)+1].san,'Ne2');
});
test('the opening library has unique IDs and starts with Grand Prix while retaining Morra', () => {
  assert.equal(new Set(lessons.map(x=>x.id)).size,lessons.length);
  assert.equal(lessons[0].opening,'Grand Prix Attack');
  assert.ok(lessons.some(x=>x.opening==='Smith–Morra Gambit'));
});
