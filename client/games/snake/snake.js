const snakeCanvas = document.getElementById('game');
const snakeCtx = snakeCanvas.getContext('2d');
const snakeScoreEl = document.getElementById('score');
const snakeRestartBtn = document.getElementById('btn-restart');
const snakeLeaderboardEl = document.getElementById('leaderboard');

const gridSize = 20;
const tileCount = snakeCanvas.width / gridSize;

let snake;
let velocity;
let food;
let score;
let gameLoopId;

function snakeInit() {
  snake = [{ x: 10, y: 10 }];
  velocity = { x: 1, y: 0 };
  placeFood();
  score = 0;
  updateSnakeScore();
  if (gameLoopId) {
    clearInterval(gameLoopId);
  }
  gameLoopId = setInterval(snakeTick, 100);
}

function updateSnakeScore() {
  snakeScoreEl.textContent = score;
}

function placeFood() {
  food = {
    x: Math.floor(Math.random() * tileCount),
    y: Math.floor(Math.random() * tileCount)
  };
}

function snakeTick() {
  const head = {
    x: snake[0].x + velocity.x,
    y: snake[0].y + velocity.y
  };

  if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
    return snakeGameOver();
  }

  for (let i = 0; i < snake.length; i++) {
    if (snake[i].x === head.x && snake[i].y === head.y) {
      return snakeGameOver();
    }
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    updateSnakeScore();
    placeFood();
  } else {
    snake.pop();
  }

  drawSnakeGame();
}

function drawSnakeGame() {
  snakeCtx.fillStyle = '#020617';
  snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

  snakeCtx.fillStyle = '#38bdf8';
  for (const part of snake) {
    snakeCtx.fillRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
  }

  snakeCtx.fillStyle = '#f97316';
  snakeCtx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
}

function snakeGameOver() {
  clearInterval(gameLoopId);
  gameLoopId = null;
  snakeCtx.fillStyle = 'rgba(15,23,42,0.9)';
  snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
  submitSnakeScore();
  if (typeof ghShowResult === 'function') {
    ghShowResult(false, 'Score: ' + score);
  } else {
    snakeCtx.fillStyle = '#ef4444';
    snakeCtx.font = '24px system-ui';
    snakeCtx.textAlign = 'center';
    snakeCtx.fillText('Game Over', snakeCanvas.width / 2, snakeCanvas.height / 2);
    snakeCtx.fillStyle = '#e5e7eb';
    snakeCtx.font = '16px system-ui';
    snakeCtx.fillText('Score: ' + score, snakeCanvas.width / 2, snakeCanvas.height / 2 + 24);
  }
}

function handleSnakeKey(e) {
  if (e.key === 'ArrowUp' && velocity.y !== 1) {
    velocity = { x: 0, y: -1 };
  } else if (e.key === 'ArrowDown' && velocity.y !== -1) {
    velocity = { x: 0, y: 1 };
  } else if (e.key === 'ArrowLeft' && velocity.x !== 1) {
    velocity = { x: -1, y: 0 };
  } else if (e.key === 'ArrowRight' && velocity.x !== -1) {
    velocity = { x: 1, y: 0 };
  }
}

async function submitSnakeScore() {
  const user = getUser && getUser();
  if (!user) return;
  try {
    await apiPostScore({ gameId: 'snake', score });
    loadSnakeLeaderboard();
  } catch (err) {
    console.error(err);
  }
}

async function loadSnakeLeaderboard() {
  try {
    const scores = await apiGetLeaderboard('snake');
    snakeLeaderboardEl.innerHTML = '';
    scores.forEach((s, index) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${index + 1}. ${
        s.username || 'Guest'
      }</span><span>${s.score}</span>`;
      snakeLeaderboardEl.appendChild(li);
    });
  } catch (err) {
    console.error(err);
  }
}

document.addEventListener('keydown', handleSnakeKey);
snakeRestartBtn.addEventListener('click', snakeInit);

window.addEventListener('load', () => {
  snakeInit();
  loadSnakeLeaderboard();
});

