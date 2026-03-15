const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const P = { P: '♙', N: '♘', B: '♗', R: '♖', Q: '♕', K: '♔', p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
let board = [], selected = null, turn = 1;

function init() {
  board = [
    'rnbqkbnr'.split(''), 'pppppppp'.split(''),
    '........'.split(''), '........'.split(''), '........'.split(''), '........'.split(''),
    'PPPPPPPP'.split(''), 'RNBQKBNR'.split('')
  ];
  selected = null;
  turn = 1;
  statusEl.textContent = 'Your turn (White)';
  render();
}

function getMoves(r, c) {
  const piece = board[r][c];
  if (!piece || (turn === 1 && piece === piece.toLowerCase()) || (turn === -1 && piece === piece.toUpperCase())) return [];
  const moves = [];
  const add = (nr, nc) => { if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) moves.push([nr, nc]); };
  const p = piece.toUpperCase();
  if (p === 'P') { const d = turn === 1 ? -1 : 1; add(r+d, c); if (board[r+d] && board[r+d][c] === '.' && ((turn === 1 && r === 6) || (turn === -1 && r === 1))) add(r+2*d, c); add(r+d, c-1); add(r+d, c+1); }
  if (p === 'R' || p === 'Q') { for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) if (x===0!==(y===0)) for (let k = 1; k < 8; k++) { const nr = r + x*k, nc = c + y*k; if (nr<0||nr>7||nc<0||nc>7) break; add(nr,nc); if (board[nr][nc] !== '.') break; } }
  if (p === 'B' || p === 'Q') { for (const [dx,dy] of [[1,1],[1,-1],[-1,1],[-1,-1]]) for (let k = 1; k < 8; k++) { const nr = r+dx*k, nc = c+dy*k; if (nr<0||nr>7||nc<0||nc>7) break; add(nr,nc); if (board[nr][nc] !== '.') break; } }
  if (p === 'N') { [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]].forEach(([a,b]) => add(r+a, c+b)); }
  if (p === 'K') { for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) add(r+x, c+y); }
  return moves.filter(([nr, nc]) => {
    const target = board[nr][nc];
    if (target === '.') return true;
    return turn === 1 ? target === target.toLowerCase() : target === target.toUpperCase();
  });
}

function click(r, c) {
  if (selected) {
    const moves = getMoves(selected[0], selected[1]);
    const m = moves.find(x => x[0] === r && x[1] === c);
    if (m) {
      board[r][c] = board[selected[0]][selected[1]];
      board[selected[0]][selected[1]] = '.';
      selected = null;
      turn *= -1;
      statusEl.textContent = turn === 1 ? 'Your turn (White)' : 'Bot...';
      if (turn === -1) setTimeout(botMove, 400);
    } else selected = null;
    render();
    return;
  }
  if (board[r][c] !== '.' && getMoves(r, c).length) selected = [r, c];
  render();
}

function botMove() {
  const pieces = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c] !== '.' && board[r][c] === board[r][c].toLowerCase()) pieces.push([r, c]);
  let move = null;
  pieces.forEach(([r, c]) => { getMoves(r, c).forEach(([nr, nc]) => { if (!move) move = { from: [r, c], to: [nr, nc] }; }); });
  if (move) { board[move.to[0]][move.to[1]] = board[move.from[0]][move.from[1]]; board[move.from[0]][move.from[1]] = '.'; }
  turn *= -1;
  statusEl.textContent = 'Your turn (White)';
  render();
}

function render() {
  boardEl.innerHTML = '';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const cell = document.createElement('div');
    cell.className = 'chess-cell' + ((r+c) % 2 ? ' dark' : ' light');
    if (selected && selected[0] === r && selected[1] === c) cell.classList.add('selected');
    cell.textContent = board[r][c] === '.' ? '' : P[board[r][c]];
    cell.onclick = () => click(r, c);
    boardEl.appendChild(cell);
  }
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'chess', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('chess'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
