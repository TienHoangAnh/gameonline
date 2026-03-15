const gridEl = document.getElementById('grid');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const R = 9, C = 9, MINES = 10;
let grid = [], revealed = [], flags = [], startTime, running = false;

function init() {
  grid = []; revealed = []; flags = []; running = true; startTime = Date.now();
  for (let r = 0; r < R; r++) { grid[r] = []; revealed[r] = []; flags[r] = []; for (let c = 0; c < C; c++) { grid[r][c] = 0; revealed[r][c] = false; flags[r][c] = false; } }
  let placed = 0;
  while (placed < MINES) { const r = Math.floor(Math.random() * R), c = Math.floor(Math.random() * C); if (grid[r][c] !== -1) { grid[r][c] = -1; placed++; } }
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (grid[r][c] !== -1) { let n = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (r+dr>=0&&r+dr<R&&c+dc>=0&&c+dc<C&&grid[r+dr][c+dc]===-1) n++; grid[r][c] = n; }
  render();
}

function render() {
  gridEl.innerHTML = '';
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const cell = document.createElement('div');
    cell.className = 'mine-cell' + (revealed[r][c] ? ' revealed' : '') + (grid[r][c] === -1 && revealed[r][c] ? ' mine' : '');
    if (revealed[r][c]) cell.textContent = grid[r][c] === -1 ? '💣' : grid[r][c] || '';
    else if (flags[r][c]) cell.textContent = '🚩';
    cell.onclick = () => click(r, c);
    cell.oncontextmenu = (e) => { e.preventDefault(); flags[r][c] = !flags[r][c]; render(); };
    gridEl.appendChild(cell);
  }
}

function click(r, c) {
  if (!running || revealed[r][c] || flags[r][c]) return;
  if (grid[r][c] === -1) { running = false; revealed[r][c] = true; render(); alert('Boom! Game Over'); return; }
  function reveal(rr, cc) {
    if (rr < 0 || rr >= R || cc < 0 || cc >= C || revealed[rr][cc]) return;
    revealed[rr][cc] = true;
    if (grid[rr][cc] === 0) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) reveal(rr+dr, cc+dc);
  }
  reveal(r, c);
  render();
  const hidden = revealed.flat().filter(x => !x).length;
  if (hidden === MINES) { running = false; const time = Math.floor((Date.now() - startTime) / 1000); alert('You win! Time: ' + time + 's'); submitScore(10000 - time); }
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'minesweeper', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('minesweeper'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${10000-s.score}s</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
