import { Chess } from 'chess.js';
export const scenarios = [
  { name: 'Open board', theme: 'Explore', fen: new Chess().fen(), prompt: 'Build a position, try candidate moves, and compare the resulting plans.' },
  { name: 'A forcing finish', theme: 'Back-rank pattern', fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', prompt: 'White to move. Find a forcing move. Which squares can the black king escape to?' },
  { name: 'Two targets', theme: 'Knight fork', fen: '4r1k1/5p1p/6p1/3N4/8/8/5PPP/6K1 w - - 0 1', prompt: 'White to move. Can you attack the king and another valuable piece with the same move?' },
];
export function destinations(game) {
  const result = new Map();
  for (const move of game.moves({ verbose: true })) {
    if (!result.has(move.from)) result.set(move.from, []);
    if (!result.get(move.from).includes(move.to)) result.get(move.from).push(move.to);
  }
  return result;
}
export function lineToSan(fen, moves) {
  const game = new Chess(fen), result = [];
  for (const uci of moves) {
    try { result.push(game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san); }
    catch { break; }
  }
  return result;
}
export function parseInfo(text, fen) {
  const depth = text.match(/\bdepth (\d+)/), score = text.match(/\bscore (cp|mate) (-?\d+)/), pv = text.match(/\bpv (.+)$/);
  if (!depth || !score || !pv || /\b(lowerbound|upperbound)\b/.test(text)) return null;
  const perspective = fen.split(' ')[1] === 'w' ? 1 : -1;
  return { rank: Number(text.match(/\bmultipv (\d+)/)?.[1] || 1), depth: +depth[1], kind: score[1], value: +score[2] * perspective, moves: pv[1].trim().split(/\s+/) };
}
export function scoreLabel(line) {
  if (!line) return '—';
  return line.kind === 'mate' ? `${line.value < 0 ? '−' : '+'}M${Math.abs(line.value)}` : `${line.value >= 0 ? '+' : ''}${(line.value / 100).toFixed(2)}`;
}
