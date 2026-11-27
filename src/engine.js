import { parseInfo } from './chess.js';
// Stop/consume bestmove before starting a new search, so old lines never leak into a new position.
export class AnalysisEngine {
  constructor(onLine, onStatus, factory = () => new Worker('/engine/stockfish-19-lite-single.js')) {
    this.onLine = onLine; this.onStatus = onStatus; this.ready = false; this.active = null; this.pending = null;
    this.worker = factory();
    this.worker.onerror = () => { this.failed = true; this.onStatus('Engine failed to load. Reload to retry.'); };
    this.worker.onmessage = ({ data }) => String(data).split('\n').forEach(line => this.receive(line));
    onStatus('Loading Stockfish…'); this.send('uci');
  }
  send(command) { this.worker.postMessage(command); }
  receive(line) {
    if (line === 'uciok') { this.send('setoption name Hash value 32'); this.send('setoption name MultiPV value 3'); this.send('isready'); }
    if (line === 'readyok') { this.ready = true; this.onStatus('Stockfish ready'); this.start(); }
    if (this.active && !this.active.cancelled && line.startsWith('info ')) {
      const info = parseInfo(line, this.active.fen);
      if (info) this.onLine(info);
    }
    if (line.startsWith('bestmove')) { const cancelled = this.active?.cancelled; this.active = null; if (this.pending) this.start(); else if (!cancelled) this.onStatus('Analysis complete'); }
  }
  analyze(fen) {
    this.pending = { fen };
    if (this.failed) return;
    if (this.active) { this.active.cancelled = true; this.send('stop'); }
    else this.start();
  }
  start() {
    if (!this.ready || !this.pending || this.active) return;
    this.active = this.pending; this.pending = null;
    this.onStatus('Analyzing · up to 5 seconds');
    this.send('position fen ' + this.active.fen); this.send('go movetime 5000');
  }
  cancel() { this.pending = null; if (this.active) { this.active.cancelled = true; this.send('stop'); } }
  destroy() { this.worker.terminate(); }
}
