const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const N = 15;
let board = [], current = 1, gameOver = false;

function init() {
  board = Array(N).fill(null).map(() => Array(N).fill(0));
  current = 1;
  gameOver = false;
  statusEl.textContent = 'Your turn (Black)';
  render();
}

function checkWin(r, c, p) {
  const dr = [0,1,1,1], dc = [1,0,1,-1];
  for (let d = 0; d < 4; d++) {
    let count = 1;
    for (let t = 1; t <= 4; t++) if (r+dr[d]*t >= 0 && r+dr[d]*t < N && c+dc[d]*t >= 0 && c+dc[d]*t < N && board[r+dr[d]*t][c+dc[d]*t] === p) count++; else break;
    for (let t = 1; t <= 4; t++) if (r-dr[d]*t >= 0 && r-dr[d]*t < N && c-dc[d]*t >= 0 && c-dc[d]*t < N && board[r-dr[d]*t][c-dc[d]*t] === p) count++; else break;
    if (count >= 5) return true;
  }
  return false;
}

function click(r, c) {
  if (gameOver || board[r][c] || current !== 1) return;
  board[r][c] = 1;
  if (checkWin(r, c, 1)) { statusEl.textContent = 'You win!'; gameOver = true; submitScore(3); render(); return; }
  current = 2;
  statusEl.textContent = 'Bot...';
  setTimeout(() => {
    const empty = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (!board[i][j]) empty.push([i,j]);
    if (empty.length === 0) { statusEl.textContent = 'Draw!'; gameOver = true; submitScore(1); render(); return; }
    const [ri, cj] = empty[Math.floor(Math.random() * empty.length)];
    board[ri][cj] = 2;
    if (checkWin(ri, cj, 2)) { statusEl.textContent = 'Bot wins!'; gameOver = true; submitScore(0); }
    else { current = 1; statusEl.textContent = 'Your turn (Black)'; }
    render();
  }, 300);
}

function render() {
  boardEl.innerHTML = '';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const cell = document.createElement('div');
    cell.className = 'gomoku-cell' + (board[r][c] === 1 ? ' b' : board[r][c] === 2 ? ' w' : '');
    cell.textContent = board[r][c] === 1 ? '●' : board[r][c] === 2 ? '○' : '';
    cell.onclick = () => click(r, c);
    boardEl.appendChild(cell);
  }
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'gomoku', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('gomoku'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
