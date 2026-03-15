const gridEl = document.getElementById('grid');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let board = [], score = 0, first = null;

function init() {
  board = Array(16).fill(0).map(() => Math.random() < 0.7 ? 2 : 4);
  score = 0;
  first = null;
  scoreEl.textContent = '0';
  render();
}

function render() {
  gridEl.innerHTML = '';
  board.forEach((val, i) => {
    const cell = document.createElement('div');
    cell.className = 'nm-cell';
    cell.textContent = val || '';
    cell.onclick = () => {
      if (!val) return;
      if (first === null) { first = i; return; }
      if (first === i) { first = null; return; }
      if (board[first] === board[i]) {
        board[first] = 0;
        board[i] *= 2;
        score += board[i];
        scoreEl.textContent = score;
        const empty = board.filter(x => !x).length;
        if (empty) board[board.indexOf(0)] = Math.random() < 0.8 ? 2 : 4;
        first = null;
      } else first = i;
      render();
    };
    gridEl.appendChild(cell);
  });
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'number-merge', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('number-merge'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
