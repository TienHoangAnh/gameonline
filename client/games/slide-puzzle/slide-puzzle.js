const gridEl = document.getElementById('grid');
const movesEl = document.getElementById('moves');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let board = [], empty = 15, moves = 0;

function init() {
  board = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0];
  for (let i = 15; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [board[i], board[j]] = [board[j], board[i]];
  }
  empty = board.indexOf(0);
  moves = 0;
  movesEl.textContent = '0';
  render();
}

function render() {
  gridEl.innerHTML = '';
  board.forEach((val, i) => {
    const cell = document.createElement('div');
    cell.className = 'slide-cell' + (val === 0 ? ' empty' : '');
    cell.textContent = val || '';
    cell.onclick = () => swap(i);
    gridEl.appendChild(cell);
  });
}

function swap(i) {
  const row = Math.floor(i / 4), col = i % 4;
  const er = Math.floor(empty / 4), ec = empty % 4;
  if ((Math.abs(row - er) === 1 && col === ec) || (Math.abs(col - ec) === 1 && row === er)) {
    board[empty] = board[i]; board[i] = 0; empty = i; moves++; movesEl.textContent = moves;
    render();
    if (board.every((v, idx) => v === (idx + 1) % 16)) {
      setTimeout(() => { alert('You win! Moves: ' + moves); submitScore(1000 - moves); }, 100);
    }
  }
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'slide-puzzle', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('slide-puzzle'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${1000-s.score} moves</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
