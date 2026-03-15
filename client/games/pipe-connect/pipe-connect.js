const gridEl = document.getElementById('grid');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const ROTATIONS = ['│', '─', '└', '┌', '┐', '┘', '╋'];
let board = [], score = 0;

function init() {
  board = [];
  for (let i = 0; i < 16; i++) board.push(Math.floor(Math.random() * ROTATIONS.length));
  score = 0;
  scoreEl.textContent = '0';
  render();
}

function render() {
  gridEl.innerHTML = '';
  board.forEach((rot, i) => {
    const cell = document.createElement('div');
    cell.className = 'pipe-cell';
    cell.textContent = ROTATIONS[rot];
    cell.onclick = () => { board[i] = (board[i] + 1) % ROTATIONS.length; score++; scoreEl.textContent = score; render(); };
    gridEl.appendChild(cell);
  });
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'pipe-connect', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('pipe-connect'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
