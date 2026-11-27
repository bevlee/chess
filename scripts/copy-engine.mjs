import { readdir, copyFile, mkdir } from 'node:fs/promises';
const source = 'node_modules/stockfish/bin';
await mkdir('public/engine', { recursive: true });
for (const name of await readdir(source)) {
  if (/^stockfish-.*lite-single.*\.(js|wasm)$/.test(name)) await copyFile(`${source}/${name}`, `public/engine/${name}`);
}
await mkdir('public/licenses', { recursive: true });
for (const [from, to] of [
  ['node_modules/stockfish/Copying.txt', 'stockfish.txt'],
  ['node_modules/@lichess-org/chessground/LICENSE', 'chessground.txt'],
  ['node_modules/chess.js/LICENSE', 'chess-js.txt'],
  ['node_modules/svelte/LICENSE.md', 'svelte.txt'],
  ['THIRD_PARTY.md', 'third-party.md'],
]) await copyFile(from, `public/licenses/${to}`);
