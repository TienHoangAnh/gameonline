const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreP1 = document.getElementById('score-p1');
const scoreP2 = document.getElementById('score-p2');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const PADDLE_W = 10, PADDLE_H = 80;
const BALL_R = 8;
let paddle1Y, paddle2Y, ballX, ballY, ballDX, ballDY;
let score1 = 0, score2 = 0;
let running = false;
let animId;

function init() {
  paddle1Y = canvas.height / 2 - PADDLE_H / 2;
  paddle2Y = canvas.height / 2 - PADDLE_H / 2;
  resetBall();
  score1 = 0;
  score2 = 0;
  scoreP1.textContent = '0';
  scoreP2.textContent = '0';
  running = true;
  if (animId) cancelAnimationFrame(animId);
  loop();
}

function resetBall() {
  ballX = canvas.width / 2;
  ballY = canvas.height / 2;
  ballDX = (Math.random() > 0.5 ? 1 : -1) * 4;
  ballDY = (Math.random() - 0.5) * 3;
}

function loop() {
  if (!running) return;
  // Paddle 1 (player) - already moved by key
  // Paddle 2 (bot) - follow ball
  const botCenter = paddle2Y + PADDLE_H / 2;
  if (botCenter < ballY - 15) paddle2Y += 3;
  else if (botCenter > ballY + 15) paddle2Y -= 3;
  paddle2Y = Math.max(0, Math.min(canvas.height - PADDLE_H, paddle2Y));

  ballX += ballDX;
  ballY += ballDY;

  if (ballY <= BALL_R || ballY >= canvas.height - BALL_R) ballDY *= -1;
  if (ballX <= BALL_R + PADDLE_W) {
    if (ballY >= paddle1Y && ballY <= paddle1Y + PADDLE_H) {
      ballDX *= -1;
      ballX = PADDLE_W + BALL_R;
    } else {
      score2++;
      scoreP2.textContent = score2;
      if (score2 >= 5) return gameOver(false);
      resetBall();
    }
  }
  if (ballX >= canvas.width - BALL_R - PADDLE_W) {
    if (ballY >= paddle2Y && ballY <= paddle2Y + PADDLE_H) {
      ballDX *= -1;
      ballX = canvas.width - PADDLE_W - BALL_R;
    } else {
      score1++;
      scoreP1.textContent = score1;
      if (score1 >= 5) return gameOver(true);
      resetBall();
    }
  }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(10, paddle1Y, PADDLE_W, PADDLE_H);
  ctx.fillRect(canvas.width - 10 - PADDLE_W, paddle2Y, PADDLE_W, PADDLE_H);
  ctx.beginPath();
  ctx.arc(ballX, ballY, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  animId = requestAnimationFrame(loop);
}

function gameOver(won) {
  running = false;
  if (animId) cancelAnimationFrame(animId);
  ctx.fillStyle = 'rgba(15,23,42,0.9)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = won ? '#22c55e' : '#ef4444';
  ctx.font = '24px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'You win!' : 'Bot wins!', canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '14px system-ui';
  ctx.fillText('Final: ' + score1 + ' - ' + score2, canvas.width / 2, canvas.height / 2 + 28);
  submitScore(score1);
}

function submitScore(score) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  (async () => {
    try {
      await apiPostScore({ gameId: 'pong', score });
      loadLeaderboard();
    } catch (e) { console.error(e); }
  })();
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('pong');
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
  if (!running) return;
  if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
    e.preventDefault();
    paddle1Y = Math.max(0, paddle1Y - 25);
  }
  if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
    e.preventDefault();
    paddle1Y = Math.min(canvas.height - PADDLE_H, paddle1Y + 25);
  }
});

btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
