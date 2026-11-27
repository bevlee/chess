<script>
  import { lessonProgress } from './morra.js';
  import PlanQuiz from './PlanQuiz.svelte';
  import { planQuestions } from './plans.js';
  let { lesson, fen, mode, feedback, stats, onMode, onPlay, onJump, onArrow, onHint, planIndex, onNextPlan } = $props();
  let hint = $state(false);
  const progress = $derived(lessonProgress(lesson, fen));
  const testing = $derived(mode === 'plans' || mode === 'recall');

  $effect(() => { fen; lesson.id; mode; hint = false; });
  function showHint() { hint = true; onHint(); if (progress.step) onArrow(progress.step.arrow); }
</script>
<section class="panel coach">
  <div class="panel-title"><h2>Your move, your idea</h2><span class="small-tag">{mode === 'learn' ? 'GUIDED' : mode === 'plans' ? 'PLANS' : mode === 'recall' ? 'RECALL' : 'EXPLORE'}</span></div>
  <div class="training-modes" aria-label="Learning stages">
    <button class:active={mode === 'learn'} onclick={() => onMode('learn')}>1. Learn</button>
    <button class:active={mode === 'recall'} disabled={lesson.id === 'defence'} onclick={() => onMode('recall')}>2. Recall moves</button>
    <button class:active={mode === 'plans'} onclick={() => onMode('plans')}>3. Choose a plan</button>
    <button class:active={mode === 'explore'} onclick={() => onMode('explore')}>Explore</button>
  </div>
  {#if mode === 'plans'}
    <PlanQuiz questions={planQuestions[lesson.id]} index={planIndex} onNext={onNextPlan} onRestart={() => onMode('plans')} />
  {:else}
  <p class="coach-theme">{lesson.theme}</p>
  <p class="prompt">{lesson.overview}</p>
  {#if lesson.id === 'defence'}<p class="trap-notice">Demonstration of mistakes. Recall tests are disabled so you don’t rehearse the losing line as a recommendation.</p>{/if}
  <div class="lesson-progress" aria-label="Lesson progress">{#each lesson.steps as step, i}<button disabled={testing} class:done={progress.index > i} class:current={progress.index === i} aria-label={`Jump to before ${step.san}`} title={`Before ${step.san}`} onclick={() => onJump(step.before)}></button>{/each}</div>
  {#if progress.complete}
    <div class="coach-message"><span class="eyebrow">{testing ? 'REVIEW COMPLETE' : 'LINE COMPLETE'}</span><h3>{testing ? 'You recalled this lesson’s line.' : 'Keep the idea, not just the moves.'}</h3><p>{lesson.takeaway}</p>
    {#if testing}<p>{stats.correct} moves completed · {stats.errors} retries · {stats.hints} hints. {stats.hints ? 'Try another pass without hints.' : 'Next, try recognizing the idea in a different position.'}</p>{/if}</div>
    <div class="actions">{#if mode === 'learn' && lesson.id !== 'defence'}<button class="primary" onclick={() => onMode('recall')}>Test the complete line</button>{:else if mode === 'recall' || lesson.id === 'defence'}<button class="primary" onclick={() => onMode('plans')}>Choose a plan for the position</button>{:else}<button onclick={() => onMode(mode)}>Repeat this pass</button>{/if}<button onclick={() => onMode('explore')}>Explore freely</button></div>
  {:else if progress.offLine}
    <div class="coach-message"><span class="eyebrow">YOUR OWN VARIATION</span><h3>Let’s investigate your idea.</h3><p>You’ve left the illustrative line. That doesn’t make your move wrong. Continue exploring, or reveal Stockfish below to compare continuations.</p></div>
    <button onclick={() => onJump(lesson.startFen)}>Return to lesson position</button>
  {:else}
    <div class="coach-message"><span class="eyebrow">{progress.step.color === 'w' ? 'WHITE TO MOVE' : 'BLACK’S REPLY'} · {progress.index + 1} / {lesson.steps.length}</span>
    <h3>{lesson.id === 'defence' ? 'Follow the trap, then rewind.' : progress.step.color === 'b' && testing ? 'Black is responding…' : mode === 'learn' ? `The lesson move is ${progress.step.san}` : mode === 'recall' ? 'Recall the move on the board.' : 'What would you play here?'}</h3>
    {#if mode === 'learn' || hint}<p class="move-guidance"><strong>{progress.step.san}</strong> — {progress.step.explanation}</p>{:else}<p>{testing ? 'Make the move from the line you studied. A different legal move will return to this position for another try.' : 'Think about what your move achieves and your opponent’s strongest response.'}</p>{/if}</div>
    <div class="actions">{#if mode !== 'learn'}<button disabled={testing && progress.step.color === 'b'} onclick={showHint}>{hint ? 'Show arrow again' : 'Give me a hint'}</button>{/if}{#if !testing}<button class="primary" onclick={() => onPlay(progress.step, 'lesson')}>{lesson.id === 'defence' ? 'Demonstrate next move' : progress.step.color === 'b' ? 'Play example reply' : 'Play lesson move'}</button>{/if}</div>
  {/if}
  <p class="training-feedback" role="status" aria-live="polite">{feedback}</p>
  <details class="watch"><summary>What should I watch out for?</summary><p>{lesson.watch}</p></details>
  {/if}
  <p class="lesson-disclaimer">{mode === 'explore' ? 'Free exploration · Other moves may be playable.' : 'Following one selected line · This is not a claim that every alternative is bad.'}</p>
</section>
