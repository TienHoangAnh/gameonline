const otBoardEl = document.getElementById('board');
const otStatusEl = document.getElementById('status');
const otRoomInput = document.getElementById('room-id');
const otBtnCreate = document.getElementById('btn-create');
const otBtnJoin = document.getElementById('btn-join');
const otLeaderboardEl = document.getElementById('leaderboard');

let otSocket = io();
let otBoard = Array(9).fill(null);
let otCurrent = 'X';
let otPlayers = [];
let otRoomId = null;

function otRenderBoard() {
  otBoardEl.innerHTML = '';
  otBoard.forEach((value, index) => {
    const cell = document.createElement('button');
    cell.className = 'ttt-cell';
    cell.textContent = value || '';
    cell.addEventListener('click', () => otHandleMove(index));
    otBoardEl.appendChild(cell);
  });
}

function otMyMark() {
  const idx = otPlayers.indexOf(otSocket.id);
  if (idx === 0) return 'X';
  if (idx === 1) return 'O';
  return null;
}

function otIsMyTurn() {
  return otMyMark() && otMyMark() === otCurrent;
}

function otHandleMove(index) {
  if (!otRoomId) return;
  if (!otIsMyTurn()) return;
  otSocket.emit('tictactoe:move', { roomId: otRoomId, index });
}

otSocket.on('tictactoe:state', (state) => {
  otBoard = state.board;
  otCurrent = state.current;
  otPlayers = state.players || [];
  otRenderBoard();

  const mark = otMyMark();
  if (!mark) {
    otStatusEl.textContent = 'Waiting for players...';
  } else if (otIsMyTurn()) {
    otStatusEl.textContent = `Your turn (${mark})`;
  } else {
    otStatusEl.textContent = `Opponent turn (${otCurrent})`;
  }
});

otSocket.on('tictactoe:error', (payload) => {
  otShowToast(payload.message || 'Error');
  // Không set otRoomId khi create bị từ chối, để user có thể bấm Join
  if (payload.message && payload.message.includes('already exists')) {
    otRoomId = null;
  }
});

otSocket.on('tictactoe:gameover', (payload) => {
  otBoard = payload.board;
  otRenderBoard();
  const winner = payload.winner;
  const mark = otMyMark();

  if (winner === 'draw') {
    otStatusEl.textContent = 'Draw!';
    otSubmitResult('draw');
  } else if (winner === mark) {
    otStatusEl.textContent = 'You win!';
    otSubmitResult('win');
  } else {
    otStatusEl.textContent = 'You lose!';
    otSubmitResult('lose');
  }
});

function otShowToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  el.classList.add('show');
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.classList.add('hidden'), 200);
  }, 2200);
}

otBtnCreate.addEventListener('click', () => {
  const roomId = otRoomInput.value.trim() || 'room-' + Math.floor(Math.random() * 9999);
  otRoomId = roomId;
  otSocket.emit('tictactoe:create', { roomId });
  otShowToast('Created room ' + roomId);
});

otBtnJoin.addEventListener('click', () => {
  const roomId = otRoomInput.value.trim();
  if (!roomId) {
    otShowToast('Nhập Room ID để join');
    return;
  }
  otRoomId = roomId;
  otSocket.emit('tictactoe:join', { roomId });
  otShowToast('Joining room ' + roomId);
});

function otScoreFromResult(result) {
  if (result === 'win') return 3;
  if (result === 'draw') return 1;
  return 0;
}

async function otSubmitResult(result) {
  const user = getUser && getUser();
  if (!user) return;
  try {
    await apiPostScore({
      gameId: 'online-tictactoe',
      score: otScoreFromResult(result)
    });
    otLoadLeaderboard();
  } catch (err) {
    console.error(err);
  }
}

async function otLoadLeaderboard() {
  try {
    const scores = await apiGetLeaderboard('online-tictactoe');
    otLeaderboardEl.innerHTML = '';
    scores.forEach((s, index) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${index + 1}. ${
        s.username || 'Guest'
      }</span><span>${s.score}</span>`;
      otLeaderboardEl.appendChild(li);
    });
  } catch (err) {
    console.error(err);
  }
}

window.addEventListener('load', () => {
  otRenderBoard();
  otLoadLeaderboard();
});

