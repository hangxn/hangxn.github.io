// Engine catur mini: legal moves penuh + negamax alpha-beta.
// Bukan Stockfish — tapi depth 4 + quiescence + PST, cukup nyusahin.
export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
// PST dari sudut pandang putih, indeks 0 = a8 ... 63 = h1 (Michniewski simplified)
const PST = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
};
const KN = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const KDIR = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const isW = (p) => p && p === p.toUpperCase();
const col = (p) => (isW(p) ? 'w' : 'b');
const opp = (c) => (c === 'w' ? 'b' : 'w');
const fOf = (i) => i % 8, rOf = (i) => Math.floor(i / 8);
const sq = (f, r) => r * 8 + f;
const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
export const sqName = (i) => 'abcdefgh'[fOf(i)] + (8 - rOf(i));

export function parseFEN(fen = START_FEN) {
  const [rows, turn = 'w', castling = '-', ep = '-', half = '0', full = '1'] = fen.split(' ');
  const board = Array(64).fill(null);
  rows.split('/').forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += +ch;
      else board[sq(f++, r)] = ch;
    }
  });
  return {
    board, turn,
    castling: castling === '-' ? '' : castling,
    ep: ep === '-' ? -1 : sq('abcdefgh'.indexOf(ep[0]), 8 - +ep[1]),
    half: +half, full: +full,
  };
}
export function toFEN(s) {
  let out = '';
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = s.board[sq(f, r)];
      if (!p) empty++;
      else { if (empty) out += empty; empty = 0; out += p; }
    }
    if (empty) out += empty;
    if (r < 7) out += '/';
  }
  return `${out} ${s.turn} ${s.castling || '-'} ${s.ep >= 0 ? sqName(s.ep) : '-'} ${s.half} ${s.full}`;
}
export const newGame = () => parseFEN();

export function attacked(board, target, by) {
  const tf = fOf(target), tr = rOf(target);
  // pion: penyerang putih ada di bawah target (rank lebih besar), hitam di atas
  const pr = by === 'w' ? tr + 1 : tr - 1;
  for (const df of [-1, 1]) if (on(tf + df, pr)) {
    const p = board[sq(tf + df, pr)];
    if (p && col(p) === by && p.toLowerCase() === 'p') return true;
  }
  for (const [df, dr] of KN) if (on(tf + df, tr + dr)) {
    const p = board[sq(tf + df, tr + dr)];
    if (p && col(p) === by && p.toLowerCase() === 'n') return true;
  }
  for (const [df, dr] of KDIR) if (on(tf + df, tr + dr)) {
    const p = board[sq(tf + df, tr + dr)];
    if (p && col(p) === by && p.toLowerCase() === 'k') return true;
  }
  const slide = (dirs, types) => {
    for (const [df, dr] of dirs) {
      let f = tf + df, r = tr + dr;
      while (on(f, r)) {
        const p = board[sq(f, r)];
        if (p) { if (col(p) === by && types.includes(p.toLowerCase())) return true; break; }
        f += df; r += dr;
      }
    }
    return false;
  };
  return slide([[1,0],[-1,0],[0,1],[0,-1]], 'rq') || slide([[1,1],[1,-1],[-1,1],[-1,-1]], 'bq');
}
export const kingSq = (board, c) => board.indexOf(c === 'w' ? 'K' : 'k');
export const inCheck = (s, c = s.turn) => attacked(s.board, kingSq(s.board, c), opp(c));

function pseudoMoves(s) {
  const moves = [], { board, turn } = s;
  const push = (from, to, extra = {}) => moves.push({ from, to, piece: board[from], captured: board[to] || null, ...extra });
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (!p || col(p) !== turn) continue;
    const f = fOf(i), r = rOf(i), t = p.toLowerCase();
    if (t === 'p') {
      const dir = turn === 'w' ? -1 : 1;
      const startRank = turn === 'w' ? 6 : 1;
      const promoRank = turn === 'w' ? 0 : 7;
      const addPawn = (to, extra = {}) => {
        if (rOf(to) === promoRank) for (const pr of ['q', 'n', 'r', 'b']) push(i, to, { ...extra, promotion: turn === 'w' ? pr.toUpperCase() : pr });
        else push(i, to, extra);
      };
      if (on(f, r + dir) && !board[sq(f, r + dir)]) {
        addPawn(sq(f, r + dir));
        if (r === startRank && !board[sq(f, r + 2 * dir)]) push(i, sq(f, r + 2 * dir), { double: true });
      }
      for (const df of [-1, 1]) {
        const nf = f + df, nr = r + dir;
        if (!on(nf, nr)) continue;
        const to = sq(nf, nr), q = board[to];
        if (q && col(q) !== turn) addPawn(to);
        else if (to === s.ep) push(i, to, { ep: true, captured: turn === 'w' ? 'p' : 'P' });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [df, dr] of t === 'n' ? KN : KDIR) {
        const nf = f + df, nr = r + dr;
        if (!on(nf, nr)) continue;
        const q = board[sq(nf, nr)];
        if (!q || col(q) !== turn) push(i, sq(nf, nr));
      }
      if (t === 'k') {
        const home = turn === 'w' ? 60 : 4;
        if (i === home && !inCheck(s, turn)) {
          const rights = turn === 'w' ? ['K', 'Q'] : ['k', 'q'];
          const rook = turn === 'w' ? 'R' : 'r';
          // kingside
          if (s.castling.includes(rights[0]) && board[home + 3] === rook && !board[home + 1] && !board[home + 2]
            && !attacked(board, home + 1, opp(turn)) && !attacked(board, home + 2, opp(turn)))
            push(i, home + 2, { castle: 'K' });
          // queenside
          if (s.castling.includes(rights[1]) && board[home - 4] === rook && !board[home - 1] && !board[home - 2] && !board[home - 3]
            && !attacked(board, home - 1, opp(turn)) && !attacked(board, home - 2, opp(turn)))
            push(i, home - 2, { castle: 'Q' });
        }
      }
    } else {
      const dirs = t === 'r' ? [[1,0],[-1,0],[0,1],[0,-1]] : t === 'b' ? [[1,1],[1,-1],[-1,1],[-1,-1]] : KDIR;
      for (const [df, dr] of dirs) {
        let nf = f + df, nr = r + dr;
        while (on(nf, nr)) {
          const q = board[sq(nf, nr)];
          if (!q) push(i, sq(nf, nr));
          else { if (col(q) !== turn) push(i, sq(nf, nr)); break; }
          nf += df; nr += dr;
        }
      }
    }
  }
  return moves;
}

export function makeMove(s, m) {
  const board = s.board.slice();
  const p = board[m.from];
  board[m.from] = null;
  if (m.ep) board[sq(fOf(m.to), rOf(m.from))] = null;
  board[m.to] = m.promotion || p;
  if (m.castle === 'K') { board[m.to - 1] = board[m.to + 1]; board[m.to + 1] = null; }
  if (m.castle === 'Q') { board[m.to + 1] = board[m.to - 2]; board[m.to - 2] = null; }
  let castling = s.castling;
  if (p === 'K') castling = castling.replace('K', '').replace('Q', '');
  if (p === 'k') castling = castling.replace('k', '').replace('q', '');
  const rookHome = { 63: 'K', 56: 'Q', 7: 'k', 0: 'q' };
  if (rookHome[m.from]) castling = castling.replace(rookHome[m.from], '');
  if (rookHome[m.to]) castling = castling.replace(rookHome[m.to], '');
  return {
    board, turn: opp(s.turn), castling,
    ep: m.double ? (m.from + m.to) / 2 : -1,
    half: p.toLowerCase() === 'p' || m.captured ? 0 : s.half + 1,
    full: s.full + (s.turn === 'b' ? 1 : 0),
  };
}
export function legalMoves(s) {
  return pseudoMoves(s).filter((m) => {
    const ns = makeMove(s, m);
    return !attacked(ns.board, kingSq(ns.board, s.turn), opp(s.turn));
  });
}
export function gameStatus(s) {
  const moves = legalMoves(s);
  const check = inCheck(s);
  if (!moves.length) return check ? { over: true, result: s.turn === 'w' ? '0-1' : '1-0', reason: 'skakmat', check } : { over: true, result: '½-½', reason: 'stalemate', check };
  if (s.half >= 100) return { over: true, result: '½-½', reason: '50 langkah', check };
  const pieces = s.board.filter(Boolean).map((p) => p.toLowerCase());
  if (pieces.every((t) => t === 'k') || (pieces.length === 3 && pieces.some((t) => t === 'b' || t === 'n')))
    return { over: true, result: '½-½', reason: 'materi tidak cukup', check };
  return { over: false, check, moves: moves.length };
}
export function moveNotation(s, m) {
  if (m.castle === 'K') return 'O-O';
  if (m.castle === 'Q') return 'O-O-O';
  const t = m.piece.toLowerCase();
  let n = t === 'p' ? (m.captured ? 'abcdefgh'[fOf(m.from)] + 'x' : '') : t.toUpperCase().replace('N', 'N') + (m.captured ? 'x' : '');
  n += sqName(m.to);
  if (m.promotion) n += '=' + m.promotion.toUpperCase();
  const ns = makeMove(s, m);
  const st = gameStatus(ns);
  if (st.over && st.reason === 'skakmat') n += '#';
  else if (st.check) n += '+';
  return n;
}

// --- evaluasi (sudut pandang putih) ---
export function evaluate(s) {
  let score = 0, bishops = { w: 0, b: 0 };
  const pawns = { w: [], b: [] };
  for (let i = 0; i < 64; i++) {
    const p = s.board[i];
    if (!p) continue;
    const t = p.toLowerCase(), c = col(p);
    const pstIdx = c === 'w' ? i : sq(fOf(i), 7 - rOf(i));
    const v = VAL[t] + PST[t][pstIdx];
    score += c === 'w' ? v : -v;
    if (t === 'b') bishops[c]++;
    if (t === 'p') pawns[c].push(i);
  }
  if (bishops.w >= 2) score += 30;
  if (bishops.b >= 2) score -= 30;
  // pion bebas (passed pawn) + pion dobel
  for (const c of ['w', 'b']) {
    const sign = c === 'w' ? 1 : -1, dir = c === 'w' ? -1 : 1;
    const files = {};
    for (const i of pawns[c]) files[fOf(i)] = (files[fOf(i)] || 0) + 1;
    for (const i of pawns[c]) {
      if (files[fOf(i)] > 1) score -= sign * 12;
      let passed = true;
      for (const j of pawns[opp(c)]) {
        if (Math.abs(fOf(j) - fOf(i)) <= 1 && (dir < 0 ? rOf(j) < rOf(i) : rOf(j) > rOf(i))) { passed = false; break; }
      }
      if (passed) score += sign * (c === 'w' ? (6 - rOf(i)) * 9 : (rOf(i) - 1) * 9);
    }
  }
  return score;
}

const MATE = 100000;
function orderMoves(moves) {
  for (const m of moves) {
    m._o = 0;
    if (m.captured) m._o += 10 * VAL[m.captured.toLowerCase()] - VAL[m.piece.toLowerCase()] / 10;
    if (m.promotion) m._o += VAL[m.promotion.toLowerCase()];
  }
  moves.sort((a, b) => b._o - a._o);
  return moves;
}
let nodes = 0, deadline = 0, aborted = false;
function qsearch(s, alpha, beta, ply) {
  if ((++nodes & 2047) === 0 && Date.now() > deadline) { aborted = true; return 0; }
  const stand = (s.turn === 'w' ? 1 : -1) * evaluate(s);
  const check = inCheck(s);
  if (!check) {
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
  }
  let moves = legalMoves(s);
  if (!moves.length) return check ? -MATE + ply : 0;
  if (!check) moves = moves.filter((m) => m.captured || m.promotion);
  orderMoves(moves);
  for (const m of moves) {
    const sc = -qsearch(makeMove(s, m), -beta, -alpha, ply + 1);
    if (aborted) return 0;
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}
function search(s, depth, alpha, beta, ply, tt) {
  if ((++nodes & 2047) === 0 && Date.now() > deadline) { aborted = true; return 0; }
  if (s.half >= 100) return 0;
  if (depth === 0) return qsearch(s, alpha, beta, ply);
  const key = s.board.map((p) => p || '.').join('') + s.turn + s.castling + s.ep;
  const hit = tt.get(key);
  if (hit && hit.depth >= depth) {
    if (hit.flag === 0) return hit.score;
    if (hit.flag === 1 && hit.score > alpha) alpha = hit.score;
    if (hit.flag === 2 && hit.score < beta) beta = hit.score;
    if (alpha >= beta) return hit.score;
  }
  const moves = orderMoves(legalMoves(s));
  if (!moves.length) return inCheck(s) ? -MATE + ply : 0;
  const alpha0 = alpha;
  let best = -Infinity;
  for (const m of moves) {
    const sc = -search(makeMove(s, m), depth - 1, -beta, -alpha, ply + 1, tt);
    if (aborted) return 0;
    if (sc > best) best = sc;
    if (sc > alpha) alpha = sc;
    if (alpha >= beta) break;
  }
  tt.set(key, { depth, score: best, flag: best <= alpha0 ? 2 : best >= beta ? 1 : 0 });
  return best;
}
// Langkah terbaik buat giliran sekarang. Iterative deepening, maks depth 4.
export function bestMove(s, { maxDepth = 4, timeMs = 1500 } = {}) {
  const moves = orderMoves(legalMoves(s));
  if (!moves.length) return null;
  if (moves.length === 1) return { move: moves[0], depth: 0, score: 0, nodes: 1 };
  deadline = Date.now() + timeMs;
  nodes = 0;
  let best = moves[0], bestScore = -Infinity, doneDepth = 0;
  for (let depth = 1; depth <= maxDepth; depth++) {
    aborted = false;
    const tt = new Map();
    let curBest = null, curScore = -Infinity, alpha = -Infinity;
    const ordered = [best, ...moves.filter((m) => m !== best)];
    for (const m of ordered) {
      const sc = -search(makeMove(s, m), depth - 1, -Infinity, -alpha, 1, tt);
      if (aborted) break;
      if (sc > curScore) { curScore = sc; curBest = m; }
      if (sc > alpha) alpha = sc;
    }
    if (!aborted && curBest) { best = curBest; bestScore = curScore; doneDepth = depth; }
    if (aborted || Date.now() > deadline) break;
    if (bestScore > MATE - 1000) break; // sudah ketemu mat
  }
  const { _o, ...clean } = best;
  return { move: clean, depth: doneDepth, score: bestScore, nodes };
}
export function perft(s, depth) {
  if (depth === 0) return 1;
  let n = 0;
  for (const m of legalMoves(s)) n += perft(makeMove(s, m), depth - 1);
  return n;
}
