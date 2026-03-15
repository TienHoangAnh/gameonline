const tttBoardEl = document.getElementById('board');
const tttStatusEl = document.getElementById('status');
const tttRestartBtn = document.getElementById('btn-restart');
const tttLeaderboardEl = document.getElementById('leaderboard');

let tttBoard;
let tttCurrent;
let tttGameOver;

function tttInit() {
  tttBoard = Array(9).fill(null);
  tttCurrent = 'X';
  tttGameOver = false;
  tttRender();
  tttStatusEl.textContent = 'Your turn';
}

function tttRender() {
  tttBoardEl.innerHTML = '';
  tttBoard.forEach((value, index) => {
    const cell = document.createElement('button');
    cell.className = 'ttt-cell';
    cell.textContent = value || '';
    cell.addEventListener('click', () => tttHandleClick(index));
    tttBoardEl.appendChild(cell);
  });
}

function tttCheckWinner(board) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  if (board.every((cell) => cell)) return 'draw';
  return null;
}

function tttHandleClick(index) {
  if (tttGameOver || tttBoard[index]) return;

  if (tttCurrent !== 'X') return;

  tttBoard[index] = 'X';
  tttCurrent = 'O';
  tttRender();

  const result = tttCheckWinner(tttBoard);
  if (result) {
    tttFinish(result);
    return;
  }

  tttStatusEl.textContent = 'Bot thinking...';
  setTimeout(tttBotMove, 450);
}

function tttBotMove() {
  if (tttGameOver) return;
  const emptyIndexes = tttBoard
    .map((v, i) => (v ? null : i))
    .filter((v) => v !== null);
  if (!emptyIndexes.length) return;

  const idx = emptyIndexes[Math.floor(Math.random() * emptyIndexes.length)];
  tttBoard[idx] = 'O';
  tttCurrent = 'X';
  tttRender();

  const result = tttCheckWinner(tttBoard);
  if (result) {
    tttFinish(result);
    return;
  }

  tttStatusEl.textContent = 'Your turn';
}

function tttFinish(result) {
  tttGameOver = true;
  if (result === 'draw') {
    tttStatusEl.textContent = 'Draw!';
  } else if (result === 'X') {
    tttStatusEl.textContent = 'You win!';
  } else {
    tttStatusEl.textContent = 'Bot wins!';
  }
  tttSubmitResult(result);
}

tttRestartBtn.addEventListener('click', tttInit);

function tttScoreFromResult(result) {
  if (result === 'X') return 3; // you win
  if (result === 'draw') return 1;
  return 0;
}

async function tttSubmitResult(result) {
  const user = getUser && getUser();
  if (!user) return;
  try {
    await apiPostScore({
      gameId: 'tictactoe',
      score: tttScoreFromResult(result)
    });
    tttLoadLeaderboard();
  } catch (err) {
    console.error(err);
  }
}

async function tttLoadLeaderboard() {
  try {
    const scores = await apiGetLeaderboard('tictactoe');
    tttLeaderboardEl.innerHTML = '';
    scores.forEach((s, index) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${index + 1}. ${
        s.username || 'Guest'
      }</span><span>${s.score}</span>`;
      tttLeaderboardEl.appendChild(li);
    });
  } catch (err) {
    console.error(err);
  }
}

window.addEventListener('load', () => {
  tttInit();
  tttLoadLeaderboard();
});

