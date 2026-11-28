<script>
  import { onMount } from 'svelte';
  import { Chess } from 'chess.js';
  import { Chessground } from '@lichess-org/chessground';
  import { scenarios, destinations, lineToSan, scoreLabel } from './chess.js';
  import { AnalysisEngine } from './engine.js';
  import MorraCoach from './MorraCoach.svelte';
  import { lessonProgress } from './morra.js';
  import { lessons } from './curriculum.js';
  import { planQuestions } from './plans.js';
  import { assessMove } from './training.js';
  import { shouldAutoReply } from './opponent.js';
  let boardElement, board, engine;
  const initialRoot = { fen: lessons[0].startFen, children: [], parent: null, san: 'Start' };
  let root = $state.raw(initialRoot);
  let current = $state.raw(initialRoot);
  let fenInput = $state(initialRoot.fen), pgnInput = $state(''), error = $state('');
  let orientation = $state('white'), training = $state(true), revealed = $state(false);
  let lines = $state([]), engineStatus = $state('Engine loads when analysis is revealed');
  let selected = $state(0), note = $state(''), saved = $state([]), promotion = $state(null);
  let revision = $state(0);
  let activeLesson = $state(0);
  const lesson = $derived(activeLesson >= 0 ? lessons[activeLesson] : null);
  let lessonMode = $state('learn');
  let autoOpponent = $state(true);
  let planIndex = $state(0);
  let feedback = $state('');
  let stats = $state({ correct: 0, errors: 0, hints: 0 });
  const lessonState = $derived(lesson ? lessonProgress(lesson, current.fen) : null);
  const testing = $derived(Boolean(lesson && (lessonMode === 'plans' || lessonMode === 'recall')));
  const autoReply = $derived(Boolean(lesson && shouldAutoReply(lessonMode, autoOpponent, lessonState?.step)));
  $effect(() => {
    if (!autoReply) return;
    const step = lessonState.step;
    const timer = setTimeout(() => play(step.from, step.to, undefined, 'lesson'), 700);
    return () => clearTimeout(timer);
  });
  const game = () => new Chess(current.fen);
  const visible = $derived(!training || revealed);
  const turn = $derived(current.fen.split(' ')[1] === 'w' ? 'White' : 'Black');
  const path = $derived.by(() => { revision; const nodes = []; for (let n = current; n?.parent; n = n.parent) nodes.unshift(n); return nodes; });
  function sync() {
    const position = game();
    fenInput = current.fen; lines = []; promotion = null;
    board?.set({ fen: current.fen, orientation, turnColor: position.turn() === 'w' ? 'white' : 'black', check: position.isCheck(), drawable: { autoShapes: [] }, lastMove: current.move ? [current.move.from, current.move.to] : [], movable: { color: position.turn() === 'w' ? 'white' : 'black', dests: (lesson && lessonMode === 'plans') || autoReply ? new Map() : destinations(position) } });
    if (lesson && lessonMode === 'learn') {
      const step = lessonProgress(lesson, current.fen).step;
      if (step) showArrow(step.arrow);
    }
    if (visible && !testing && !position.isGameOver()) analyze(); else { engine?.cancel(); engineStatus = position.isGameOver() ? (position.isCheckmate() ? 'Checkmate' : 'Game over · drawn position') : 'Analysis hidden · calculate first'; }
  }
  function analyze() {
    if (!engine) engine = new AnalysisEngine(line => { lines = [...lines.filter(x => x.rank !== line.rank), line].sort((a,b) => a.rank - b.rank); }, status => engineStatus = status);
    engine.analyze(current.fen);
  }
  function navigate(node) { current = node; sync(); }
  function play(from, to, choice, source = 'player') {
    if (lesson && lessonMode === 'plans') return;
    if (autoReply && source === 'player') { sync(); return; }
    try {
      const position = game();
      const options = position.moves({ verbose: true }).filter(m => m.from === from && m.to === to);
      if (!choice && options.some(m => m.promotion)) { promotion = { from, to }; board.set({ fen: current.fen, movable: { dests: new Map() } }); return; }
      const move = position.move({ from, to, promotion: choice });
      if (lesson && lessonMode !== 'explore') {
        const assessment = assessMove(lesson, current.fen, lessonMode, from, to, choice);
        if (!assessment.accepted) {
          if (testing) stats.errors++;
          feedback = assessment.message; sync(); return;
        }
        if (testing && source === 'player') stats.correct++;
        feedback = `${assessment.step.color === 'w' ? 'Lesson move' : 'Black replies'}: ${move.san}. ${assessment.step.explanation}`;
      }
      let child = current.children.find(n => n.fen === position.fen());
      if (!child) { child = { fen: position.fen(), san: move.san, move, parent: current, children: [] }; current.children.push(child); revision++; }
      navigate(child); error = '';
    } catch { error = 'That move is not legal in this position.'; sync(); }
  }
  function loadFen(fen = fenInput, scenarioIndex = -1) {
    try { const position = new Chess(fen.trim()); root = { fen: position.fen(), children: [], parent: null, san: 'Start' }; current = root; selected = scenarioIndex; revealed = false; note = ''; revision++; error = ''; sync(); }
    catch (e) { error = `Could not load position: ${e.message}`; }
  }
  function loadScenario(index) { activeLesson = -1; loadFen(scenarios[+index].fen, +index); }
  function chooseLesson(index) { activeLesson = index; planIndex = 0; lessonMode = 'learn'; feedback = ''; stats = { correct: 0, errors: 0, hints: 0 }; training = true; loadFen(lessons[index].startFen); }
  function setLessonMode(mode) { lessonMode = mode; feedback = ''; stats = { correct: 0, errors: 0, hints: 0 }; training = true; planIndex = 0; loadFen(mode === 'plans' ? planQuestions[lesson.id][0].fen : lesson.startFen); }
  function setAutoOpponent(value) {
    autoOpponent = value;
    try { localStorage.setItem('pattern-lab-opponent', value ? 'auto' : 'manual'); } catch { /* Preference still applies for this session. */ }
    sync();
  }
  function nextPlan() { planIndex++; feedback = ''; loadFen(planQuestions[lesson.id][planIndex].fen); }
  function jumpLesson(fen) {
    const find = node => node.fen === fen ? node : node.children.map(find).find(Boolean);
    const existing = find(root);
    if (existing) navigate(existing); else loadFen(fen);
  }
  function showArrow(arrow) { board?.setAutoShapes([{ orig: arrow[0], dest: arrow[1], brush: 'green' }]); }
  function customFen() { activeLesson = -1; loadFen(); }
  function loadPgn() {
    try {
      const imported = new Chess(); imported.loadPgn(pgnInput); activeLesson = -1;
      const moves = imported.history({ verbose: true });
      const initial = moves[0]?.before || imported.fen(); loadFen(initial);
      for (const move of moves) play(move.from, move.to, move.promotion);
      pgnInput = ''; error = '';
    } catch (e) { error = `Could not import game: ${e.message}`; }
  }
  function reveal() { revealed = true; sync(); }
  function toggleTraining() { training = !training; revealed = false; sync(); }
  function follow(line) { const uci = line.moves[0]; if (uci) play(uci.slice(0,2), uci.slice(2,4), uci[4]); }
  function save() {
    const entry = { fen: current.fen, note, name: note.trim().slice(0,48) || `${turn} to move · ${new Date().toLocaleDateString()}` };
    const next = [entry, ...saved].slice(0,50);
    try { localStorage.setItem('pattern-lab-positions', JSON.stringify(next)); saved = next; error = ''; } catch { error = 'Your browser could not save this position.'; }
  }
  function restore(entry) { activeLesson = -1; loadFen(entry.fen); note = entry.note || ''; }
  function remove(index) { const next = saved.filter((_,i) => i !== index); try { localStorage.setItem('pattern-lab-positions', JSON.stringify(next)); saved = next; } catch { error = 'Could not update saved positions.'; } }
  onMount(() => {
    board = Chessground(boardElement, { fen: current.fen, movable: { free: false, events: { after: (from,to) => play(from,to) } }, drawable: { enabled: true }, animation: { enabled: true, duration: 180 } });
    try { const data = JSON.parse(localStorage.getItem('pattern-lab-positions') || '[]'); saved = Array.isArray(data) ? data.filter(x => typeof x?.fen === 'string' && typeof x?.name === 'string') : []; } catch { /* fresh storage */ }
    try { autoOpponent = localStorage.getItem('pattern-lab-opponent') !== 'manual'; } catch { /* Use default. */ }
    sync(); return () => { board.destroy(); engine?.destroy(); };
  });
</script>

<svelte:head><meta name="description" content="Explore chess positions, calculate variations, and reveal Stockfish analysis when you are ready." /></svelte:head>
<header><a class="brand" href="/">♞ <span>Pattern<span class="muted">Lab</span></span></a><span class="header-label">Your opening. Your plan. Your next move.</span><span class="badge">INTERACTIVE PROTOTYPE</span></header>
<main>
  <div class="intro"><div><span class="eyebrow">THE SICILIAN WORKSHOP</span><h1>Find your plan in the Sicilian.</h1><p>Learn the ideas. Read the defence. Build an attack that has a purpose.</p></div><button disabled={testing} class:active={training} onclick={toggleTraining}>{training ? 'Training mode on' : 'Analysis mode on'}</button></div>
  <nav class="lesson-picker" aria-label="Sicilian opening lessons">
    {#each lessons as module, i}<button class:selected-lesson={activeLesson === i} onclick={() => chooseLesson(i)}><span class="module-index">{String(i + 1).padStart(2, '0')}</span><span><small class="opening-label">{module.opening}</small><strong>{module.title}</strong><small>{module.theme}</small></span></button>{/each}
  </nav>
  <div class="workspace">
    <section class="board-panel" aria-label="Chessboard and move navigation">
      <div class="board-heading"><span><span class="turn-dot" class:black={turn === 'Black'}></span>{turn} to move</span><button class="quiet" onclick={() => { orientation = orientation === 'white' ? 'black' : 'white'; board.set({ orientation }); }}>Flip board</button></div>
      <div class="board-frame"><div class="board" bind:this={boardElement}></div></div>
      {#if promotion}<div class="promotion"><strong>Promote to</strong>{#each ['q','r','b','n'] as piece}<button onclick={() => play(promotion.from, promotion.to, piece)}>{({q:'Queen',r:'Rook',b:'Bishop',n:'Knight'})[piece]}</button>{/each}</div>{/if}
      <div class="navigation"><button disabled={testing || !current.parent} onclick={() => navigate(root)}>Start</button><button disabled={testing || !current.parent} onclick={() => navigate(current.parent)}>Back</button><button disabled={testing || !current.children.length} onclick={() => navigate(current.children[0])}>Forward</button><button onclick={() => lesson ? setLessonMode(lessonMode) : loadFen(root.fen, selected)}>Restart pass</button></div>
      <p class="board-tip">Drag or click to move · Right-drag to draw arrows</p>
    </section>
    <aside>
      {#if lesson}<MorraCoach {lesson} fen={current.fen} mode={lessonMode} {feedback} {stats} {autoOpponent} {autoReply} onOpponent={setAutoOpponent} {planIndex} onNextPlan={nextPlan} onMode={setLessonMode} onPlay={(step, source) => play(step.from, step.to, undefined, source)} onJump={jumpLesson} onArrow={showArrow} onHint={() => stats.hints++} />{:else}<section class="panel"><h2>Free exploration</h2><p class="secondary">Try candidate moves, compare branches, or choose a guided lesson above.</p><label for="scenario">Example position</label><select id="scenario" value={selected} onchange={e => loadScenario(e.currentTarget.value)}>{#if selected === -1}<option value={-1} disabled>Custom position</option>{/if}{#each scenarios as scenario, i}<option value={i}>{scenario.name}</option>{/each}</select></section>{/if}
      <section class="panel analysis"><div class="panel-title"><h2>Engine perspective</h2><span class="small-tag">STOCKFISH 19</span></div>{#if testing}<p class="secondary">Stockfish is hidden during recall. Finish this pass or choose Explore to analyze other moves.</p>{:else if !visible}<div class="hidden-analysis"><span class="large-knight">♘</span><h3>First, trust your calculation.</h3><p>Imagine your move, their best reply, and your next move. Reveal the engine when you have a plan.</p><button class="primary reveal" onclick={reveal}>Reveal Stockfish analysis</button></div>{:else}<p class="engine-status" role="status">{engineStatus}</p><p class="score-note">Scores favor White when positive; Black when negative.</p>{#each lines as line}<button class="engine-line" onclick={() => follow(line)} title="Play the first move"><span class="score">{scoreLabel(line)}</span><span class="line-moves">{lineToSan(current.fen, line.moves).slice(0,8).join(' ')}</span><span class="depth">d{line.depth}</span></button>{/each}<button class="quiet" onclick={() => { lines = []; analyze(); }}>Analyze again</button>{/if}</section>
      <section class="panel"><div class="panel-title"><h2>Variation notebook</h2><span class="small-tag">EXPLORE</span></div><div class="move-list"><button disabled={testing} class:chosen={current === root} onclick={() => navigate(root)}>Start</button>{#each path as node, i}<button disabled={testing} class:chosen={current === node} onclick={() => navigate(node)}>{i + 1}. {node.san}</button>{/each}</div>{#if current.children.length}<p class="branch-label">Continue a saved branch</p><div class="move-list">{#each current.children as child}<button disabled={testing} onclick={() => navigate(child)}>{child.san}</button>{/each}</div>{:else}<p class="secondary">Play a move to explore a continuation. Go back and try another to keep both branches.</p>{/if}</section>
    </aside>
  </div>
  {#if error}<p class="error" role="alert">{error}</p>{/if}
  <div class="bottom-grid"><section class="panel"><h2>Your calculation notebook</h2><label for="thoughts">What is your plan, and what could Black do?</label><textarea id="thoughts" bind:value={note} placeholder="My target is… I need to prepare… Their strongest reply could be…" rows="3"></textarea><div class="actions"><button onclick={save}>Save position & notes</button></div></section><section class="panel"><h2>About this workshop</h2><p class="secondary">Two Grand Prix lines and four Morra lessons connect opening moves with development, central pressure, and defensive awareness. Follow the complete introductory line, recall its moves, then choose the right plan for selected positions. Choose automatic Black replies or play both sides during Learn and Recall. Auto-play follows the selected lesson line; adaptive opponents are a future step.</p><p class="secondary">References: <a href="https://www.simonandschuster.biz/books/Starting-Out-Sicilian-Grand-Prix-Attack/Gawain-Jones/9781857445473" target="_blank" rel="noreferrer">Starting Out: Sicilian Grand Prix Attack by Gawain Jones</a>; <a href="https://www.simonandschuster.com/books/Mayhem-in-the-Morra/Marc-Esserman/9781907982217" target="_blank" rel="noreferrer">Mayhem in the Morra! by Marc Esserman</a>. Lesson notes here are original, not copied book annotations.</p></section><section class="panel"><h2>Bring your own position</h2><label for="fen">FEN position</label><div class="input-row"><input id="fen" bind:value={fenInput} spellcheck="false"><button onclick={customFen}>Load FEN</button></div><details><summary>Import a PGN game</summary><textarea aria-label="PGN game" bind:value={pgnInput} rows="4" placeholder="Paste a PGN game here"></textarea><button onclick={loadPgn}>Import game</button></details></section><section class="panel"><h2>Saved positions <span class="muted">{saved.length}</span></h2>{#if !saved.length}<p class="secondary">Keep positions you want to revisit. Notes and positions stay in this browser.</p>{:else}<div class="saved-list">{#each saved as entry, i}<div><button class="quiet" onclick={() => restore(entry)}>{entry.name}</button><button class="quiet" aria-label={`Delete ${entry.name}`} onclick={() => remove(i)}>Delete</button></div>{/each}</div>{/if}</section></div>
</main>
<footer><span>Built with Lichess Chessground · chess.js · Stockfish</span><span>Analysis runs on your device. No account needed. {#if import.meta.env.PROD}<a href="/chess-source.tar.gz" download>Source code</a>{/if}</span></footer>
