import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { lessons } from '../src/curriculum.js';
import { planQuestions, assessPlan } from '../src/plans.js';

test('each lesson has reachable quiz positions, three plans and one explained answer', () => {
  for (const lesson of lessons) {
    const positions = new Set(lesson.steps.flatMap(step => [step.before,step.after]));
    assert.ok(planQuestions[lesson.id].length);
    for (const question of planQuestions[lesson.id]) {
      assert.ok(positions.has(question.fen));
      assert.ok(new Chess(question.fen).moves().length);
      assert.equal(question.answers.length,3);
      assert.equal(question.answers.filter(x=>x.correct).length,1);
      for (let i=0;i<3;i++) {
        const answer=assessPlan(question,i);
        assert.equal(answer.correct,question.answers[i].correct);
        assert.ok(answer.explanation.length>40);
      }
      assert.equal(assessPlan(question,9),null);
    }
  }
});
