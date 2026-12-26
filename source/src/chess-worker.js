import { bestMove } from './chess.js';
self.onmessage = (e) => {
  const { state, id } = e.data;
  const t0 = Date.now();
  const res = bestMove(state, { maxDepth: 4, timeMs: 1600 });
  self.postMessage({ id, res, ms: Date.now() - t0 });
};
