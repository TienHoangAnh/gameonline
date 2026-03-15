const gridEl = document.getElementById('grid');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let board = [];
let score = 0;

function init() {
  board = Array(4).fill(null).map(() => Array(4).fill(0));
  score = 0;
  scoreEl.textContent = '0';
  addRandom();
  addRandom();
  render();
}

function addRandom() {
  const empty = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      if (board[r][c] === 0) empty.push({ r, c });
  if (empty.length === 0) return;
  const { r, c } = empty[Math.floor(Math.random() * empty.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
}

function mergeLine(line) {
  const filtered = line.filter(x => x !== 0);
  const merged = [];
  for (let i = 0; i < filtered.length; i++) {
    if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
      merged.push(filtered[i] * 2);
      score += filtered[i] * 2;
      i++;
    } else merged.push(filtered[i]);
  }
  while (merged.length < 4) merged.push(0);
  return merged;
}

function move(dir) {
  let moved = false;
  if (dir === 'left') {
    for (let r = 0; r < 4; r++) {
      const merged = mergeLine(board[r]);
      if (JSON.stringify(merged) !== JSON.stringify(board[r])) moved = true;
      board[r] = merged;
    }
  } else if (dir === 'right') {
    for (let r = 0; r < 4; r++) {
      const merged = mergeLine(board[r].slice().reverse()).reverse();
      if (JSON.stringify(merged) !== JSON.stringify(board[r])) moved = true;
      board[r] = merged;
    }
  } else if (dir === 'up') {
    for (let c = 0; c < 4; c++) {
      const col = board.map(row => row[c]);
      const merged = mergeLine(col);
      if (JSON.stringify(merged) !== JSON.stringify(col)) moved = true;
      for (let r = 0; r < 4; r++) board[r][c] = merged[r];
    }
  } else if (dir === 'down') {
    for (let c = 0; c < 4; c++) {
      const col = board.map(row => row[c]).reverse();
      const merged = mergeLine(col).reverse();
      if (JSON.stringify(merged) !== JSON.stringify(board.map(row => row[c]))) moved = true;
      for (let r = 0; r < 4; r++) board[r][c] = merged[r];
    }
  }
  if (moved) {
    addRandom();
    scoreEl.textContent = score;
  }
  render();
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      if (board[r][c] === 2048) {
        setTimeout(() => { alert('You win! 2048'); submitScore(score); }, 100);
        return;
      }
  const empty = board.some(row => row.some(c => c === 0));
  let canMove = empty;
  if (!canMove) {
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        if (c < 3 && board[r][c] === board[r][c + 1]) canMove = true;
        if (r < 3 && board[r][c] === board[r + 1][c]) canMove = true;
      }
  }
  if (!canMove) setTimeout(() => { alert('Game Over. Score: ' + score); submitScore(score); }, 100);
}

function render() {
  gridEl.innerHTML = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const cell = document.createElement('div');
      cell.className = 'game-2048-cell' + (board[r][c] ? ' n' + board[r][c] : '');
      cell.textContent = board[r][c] || '';
      gridEl.appendChild(cell);
    }
  }
}

function submitScore(s) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  apiPostScore({ gameId: '2048', score: s }).then(() => loadLeaderboard()).catch(e => console.error(e));
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('2048');
    leaderboardEl.innerHTML = '';
    list.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${i + 1}. ${s.username || 'Guest'}</span><span>${s.score}</span>`;
      leaderboardEl.appendChild(li);
    });
  } catch (e) { console.error(e); }
}

document.addEventListener('keydown', (e) => {
  const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', W: 'up', s: 'down', S: 'down', a: 'left', A: 'left', d: 'right', D: 'right' };
  if (map[e.key]) { e.preventDefault(); move(map[e.key]); }
});

btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
