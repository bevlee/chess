import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { scenarios, destinations, parseInfo, scoreLabel, lineToSan } from '../src/chess.js';
import { AnalysisEngine } from '../src/engine.js';

test('legal destinations respect check, castling and promotion', () => {
  const checked = new Chess('4r1k1/8/8/8/8/8/8/R3K3 w Q - 0 1');
  assert.equal(destinations(checked).has('a1'), false);
  assert.ok(destinations(new Chess('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1')).get('e1').includes('g1'));
  assert.deepEqual(destinations(new Chess('4k3/P7/8/8/8/8/8/4K3 w - - 0 1')).get('a7'), ['a8']);
});
test('sample positions demonstrate a mate and a forcing fork', () => {
  const mate = new Chess(scenarios[1].fen); mate.move('Re8#'); assert.ok(mate.isCheckmate());
  const fork = new Chess(scenarios[2].fen); fork.move('Nf6+'); assert.ok(fork.isCheck());
  assert.ok(fork.moves().length > 0);
  for (const reply of fork.moves()) { const branch = new Chess(fork.fen()); branch.move(reply); assert.ok(branch.moves().some(m => m.startsWith('Nxe8'))); }
});
test('engine scores use White perspective and lines use legal SAN', () => {
  const line = parseInfo('info depth 12 multipv 2 score cp 123 nodes 2000 pv e7e5 g1f3', 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
  assert.equal(scoreLabel(line), '-1.23'); assert.equal(line.rank, 2);
  assert.equal(parseInfo('info depth 4 score cp 50 lowerbound pv e2e4', scenarios[0].fen), null);
  assert.deepEqual(lineToSan(scenarios[0].fen, ['e2e4', 'e7e5', 'g1f3']), ['e4','e5','Nf3']);
});
test('rapid position switches discard old results and only start the latest search', () => {
  const sent = [], results = [];
  const worker = { postMessage: x => sent.push(x), terminate() {} };
  const engine = new AnalysisEngine(x => results.push(x), () => {}, () => worker);
  const emit = data => worker.onmessage({data});
  engine.analyze(scenarios[0].fen); emit('uciok'); emit('readyok');
  assert.equal(sent.at(-1), 'go movetime 5000');
  engine.analyze(scenarios[1].fen); engine.analyze(scenarios[2].fen);
  emit('info depth 5 score cp 100 pv e2e4'); assert.equal(results.length, 0);
  emit('bestmove e2e4'); assert.ok(sent.includes('position fen ' + scenarios[2].fen));
  assert.ok(!sent.includes('position fen ' + scenarios[1].fen));
  emit('info depth 7 score cp 200 pv d5f6'); assert.equal(results.length, 1);
  engine.cancel(); emit('info depth 8 score cp 300 pv d5f6'); assert.equal(results.length, 1);
});
