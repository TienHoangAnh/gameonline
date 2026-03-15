const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let dinoY = 0;
let dinoVel = 0;
let groundY = canvas.height - 40;
let obstacles = [];
let score = 0;
let running = false;
let animId;

const GRAVITY = 0.6;
const JUMP = -12;

function init() {
  dinoY = groundY - 40;
  dinoVel = 0;
  obstacles = [];
  score = 0;
  scoreEl.textContent = '0';
  running = true;
  if (animId) cancelAnimationFrame(animId);
  loop();
}

function loop() {
  if (!running) return;
  dinoVel += GRAVITY;
  dinoY += dinoVel;
  if (dinoY >= groundY - 40) {
    dinoY = groundY - 40;
    dinoVel = 0;
  }
  score++;
  scoreEl.textContent = Math.floor(score / 10);
  if (Math.random() < 0.02) obstacles.push({ x: canvas.width, w: 24, h: 40 });
  obstacles.forEach(o => {
    o.x -= 5;
    if (o.x + o.w < 0) obstacles.shift();
    const dx = Math.abs((canvas.width / 2 - 20) - (o.x + o.w / 2));
    const dy = Math.abs((dinoY + 20) - (groundY - o.h / 2));
    if (dx < 25 && dy < 35) return endGame();
  });

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(50, dinoY, 40, 40);
  ctx.fillStyle = '#ef4444';
  obstacles.forEach(o => ctx.fillRect(o.x, groundY - o.h, o.w, o.h));
  animId = requestAnimationFrame(loop);
}

function jump() {
  if (dinoY >= groundY - 40.1) dinoVel = JUMP;
}

function endGame() {
  running = false;
  if (animId) cancelAnimationFrame(animId);
  ctx.fillStyle = 'rgba(15,23,42,0.9)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ef4444';
  ctx.font = '24px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = '#e5e7eb';
  ctx.fillText('Score: ' + Math.floor(score / 10), canvas.width / 2, canvas.height / 2 + 28);
  submitScore(Math.floor(score / 10));
}

function submitScore(s) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  apiPostScore({ gameId: 'dino-runner', score: s }).then(() => loadLeaderboard()).catch(e => console.error(e));
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('dino-runner');
    leaderboardEl.innerHTML = '';
    list.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${i + 1}. ${s.username || 'Guest'}</span><span>${s.score}</span>`;
      leaderboardEl.appendChild(li);
    });
  } catch (e) { console.error(e); }
}

document.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } });
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
