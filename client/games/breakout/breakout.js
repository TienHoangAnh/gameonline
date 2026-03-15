const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const PADDLE_W = 80, PADDLE_H = 12;
const BALL_R = 6;
const BRICK_COLS = 8, BRICK_ROWS = 5;
const BRICK_W = (canvas.width - 20) / BRICK_COLS - 4;
const BRICK_H = 22;

let paddleX, ballX, ballY, ballDX, ballDY, score, bricks, running, animId;

function init() {
  paddleX = canvas.width / 2 - PADDLE_W / 2;
  ballX = canvas.width / 2;
  ballY = canvas.height - 50;
  ballDX = 3;
  ballDY = -3;
  score = 0;
  scoreEl.textContent = '0';
  bricks = [];
  for (let r = 0; r < BRICK_ROWS; r++) {
    for (let c = 0; c < BRICK_COLS; c++) {
      bricks.push({
        x: 12 + c * (BRICK_W + 4),
        y: 40 + r * (BRICK_H + 4),
        w: BRICK_W,
        h: BRICK_H,
        alive: true
      });
    }
  }
  running = true;
  if (animId) cancelAnimationFrame(animId);
  loop();
}

function loop() {
  if (!running) return;
  ballX += ballDX;
  ballY += ballDY;
  if (ballX <= BALL_R || ballX >= canvas.width - BALL_R) ballDX *= -1;
  if (ballY <= BALL_R) ballDY *= -1;
  if (ballY >= canvas.height - BALL_R) {
    if (ballX >= paddleX && ballX <= paddleX + PADDLE_W) {
      ballDY *= -1;
      ballY = canvas.height - PADDLE_H - BALL_R - 2;
    } else {
      return gameOver();
    }
  }
  bricks.forEach(b => {
    if (!b.alive) return;
    if (ballX + BALL_R >= b.x && ballX - BALL_R <= b.x + b.w &&
        ballY + BALL_R >= b.y && ballY - BALL_R <= b.y + b.h) {
      b.alive = false;
      score += 10;
      scoreEl.textContent = score;
      ballDY *= -1;
    }
  });
  const allDead = bricks.every(b => !b.alive);
  if (allDead) return win();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(paddleX, canvas.height - PADDLE_H - 10, PADDLE_W, PADDLE_H);
  ctx.beginPath();
  ctx.arc(ballX, ballY, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  bricks.forEach(b => {
    if (b.alive) {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
  });
  animId = requestAnimationFrame(loop);
}

function gameOver() {
  running = false;
  if (animId) cancelAnimationFrame(animId);
  ctx.fillStyle = 'rgba(15,23,42,0.9)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ef4444';
  ctx.font = '24px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '14px system-ui';
  ctx.fillText('Score: ' + score, canvas.width / 2, canvas.height / 2 + 28);
  submitScore(score);
}

function win() {
  running = false;
  if (animId) cancelAnimationFrame(animId);
  ctx.fillStyle = 'rgba(15,23,42,0.9)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#22c55e';
  ctx.font = '24px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('You win!', canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = '#e5e7eb';
  ctx.fillText('Score: ' + score, canvas.width / 2, canvas.height / 2 + 28);
  submitScore(score);
}

function submitScore(s) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  apiPostScore({ gameId: 'breakout', score: s }).then(() => loadLeaderboard()).catch(e => console.error(e));
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('breakout');
    leaderboardEl.innerHTML = '';
    list.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${i + 1}. ${s.username || 'Guest'}</span><span>${s.score}</span>`;
      leaderboardEl.appendChild(li);
    });
  } catch (e) { console.error(e); }
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  paddleX = Math.max(0, Math.min(canvas.width - PADDLE_W, x - PADDLE_W / 2));
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') paddleX = Math.max(0, paddleX - 20);
  if (e.key === 'ArrowRight') paddleX = Math.min(canvas.width - PADDLE_W, paddleX + 20);
});

btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
