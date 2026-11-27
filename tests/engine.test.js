import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scenarios } from '../src/chess.js';

test('bundled WASM engine completes UCI handshake and finds back-rank mate', { timeout: 15000 }, async () => {
  // Isolate the vendor CommonJS CLI from this application's ESM package scope.
  const directory = await mkdtemp(join(tmpdir(), 'pattern-lab-engine-'));
  for (const extension of ['js', 'wasm']) await copyFile(`public/engine/stockfish-19-lite-single.${extension}`, join(directory, `stockfish-19-lite-single.${extension}`));
  const child = spawn(process.execPath, [join(directory, 'stockfish-19-lite-single.js')]);
  try {
    await new Promise((resolve, reject) => {
      let buffer = '', stage = 0;
      child.on('error', reject);
      child.on('exit', code => reject(new Error(`Engine exited early: ${code}`)));
      child.stdout.on('data', data => {
        buffer += data;
        const lines = buffer.split('\n'); buffer = lines.pop();
        for (const text of lines) {
          if (text.trim() === 'uciok' && stage === 0) { stage = 1; child.stdin.write('isready\n'); }
          if (text.trim() === 'readyok' && stage === 1) { stage = 2; child.stdin.write(`position fen ${scenarios[1].fen}\ngo depth 10\n`); }
          if (text.startsWith('bestmove')) { try { assert.match(text, /^bestmove e1e8/); resolve(); } catch (error) { reject(error); } }
        }
      });
      child.stdin.write('uci\n');
    });
  } finally { child.kill(); await rm(directory, { recursive: true, force: true }); }
});
