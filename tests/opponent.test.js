import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldAutoReply } from '../src/opponent.js';
import { lessons } from '../src/curriculum.js';
import { assessMove } from '../src/training.js';

test('automatic partner plays only Black in Learn and Recall', () => {
  for (const mode of ['learn','recall','explore','plans']) {
    assert.equal(shouldAutoReply(mode,true,{color:'w'}),false);
    assert.equal(shouldAutoReply(mode,true,{color:'b'}),mode === 'learn' || mode === 'recall');
    assert.equal(shouldAutoReply(mode,false,{color:'b'}),false);
  }
  assert.equal(Boolean(shouldAutoReply('learn',true,null)),false);
});
test('manual Black recall accepts lesson replies and rejects different legal replies', async () => {
  const { Chess } = await import('chess.js');
  for (const lesson of lessons.filter(x=>x.id!=='defence')) {
    const step=lesson.steps.find(x=>x.color==='b');
    assert.ok(assessMove(lesson,step.before,'recall',step.from,step.to).accepted);
    const alternative=new Chess(step.before).moves({verbose:true}).find(x=>x.san!==step.san);
    assert.equal(assessMove(lesson,step.before,'recall',alternative.from,alternative.to).accepted,false);
  }
});
