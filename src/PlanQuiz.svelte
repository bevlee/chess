<script>
  import { assessPlan } from './plans.js';
  let { questions, index, onNext, onRestart } = $props();
  let selected = $state(null), tries = $state(0);
  const question = $derived(questions[index]);
  const result = $derived(selected === null ? null : assessPlan(question, selected));
  $effect(() => { question; selected = null; tries = 0; });
  function answer(i) { selected = i; tries++; }
</script>
<div class="coach-message"><span class="eyebrow">PLAN QUESTION {index + 1} / {questions.length}</span><h3>{question.question}</h3><p>Inspect the board, then choose the plan that best fits this lesson’s position.</p></div>
<div class="plan-answers" aria-label="Possible plans">{#each question.answers as item, i}<button class:plan-correct={selected === i && result?.correct} class:plan-retry={selected === i && !result?.correct} disabled={result?.correct} onclick={() => answer(i)}><span>{String.fromCharCode(65 + i)}</span>{item.text}</button>{/each}</div>
{#if result}<div class="plan-result" role="status"><strong>{result.correct ? 'That fits the position.' : 'Reassess the position.'}</strong><p>{result.explanation}</p>{#if !result.correct}<p>Try another plan. The board stays on the same position.</p>{/if}</div>{/if}
{#if result?.correct}<div class="actions">{#if index < questions.length - 1}<button class="primary" onclick={onNext}>Next position</button>{:else}<p class="secondary">Plan review complete · {tries} {tries === 1 ? 'attempt' : 'attempts'} on this question.</p><button onclick={onRestart}>Review plans again</button>{/if}</div>{/if}
<p class="lesson-disclaimer">These questions assess the reason for a plan, not whether you remember a move name.</p>
