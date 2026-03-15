const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let shipX = canvas.width / 2 - 20;
let bullets = [];
let invaders = [];
let score = 0;
let running = false;
let animId;

function init() {
  shipX = canvas.width / 2 - 20;
  bullets = [];
  invaders = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 8; col++)
      invaders.push({ x: 30 + col * 45, y: 40 + row * 35, w: 36, h: 28 });
  score = 0;
  scoreEl.textContent = '0';
  running = true;
  if (animId) cancelAnimationFrame(animId);
  loop();
}

function loop() {
  if (!running) return;
  bullets = bullets.filter(b => {
    b.y -= 8;
    if (b.y < 0) return false;
    const idx = invaders.findIndex(inv => b.x >= inv.x && b.x <= inv.x + inv.w && b.y >= inv.y && b.y <= inv.y + inv.h);
    if (idx >= 0) { invaders.splice(idx, 1); score += 10; scoreEl.textContent = score; return false; }
    return true;
  });
  if (invaders.length === 0) { running = false; ctx.fillStyle = '#22c55e'; ctx.font = '24px system-ui'; ctx.textAlign = 'center'; ctx.fillText('You win! Score: ' + score, canvas.width / 2, canvas.height / 2); submitScore(score); return; }
  if (invaders.some(inv => inv.y + inv.h >= canvas.height - 50)) { running = false; ctx.fillStyle = '#ef4444'; ctx.font = '24px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Game Over! Score: ' + score, canvas.width / 2, canvas.height / 2); submitScore(score); return; }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(shipX, canvas.height - 45, 40, 25);
  ctx.fillStyle = '#eab308';
  bullets.forEach(b => ctx.fillRect(b.x, b.y, 4, 12));
  ctx.fillStyle = '#ef4444';
  invaders.forEach(inv => ctx.fillRect(inv.x, inv.y, inv.w, inv.h));
  animId = requestAnimationFrame(loop);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') shipX = Math.max(0, shipX - 15);
  if (e.key === 'ArrowRight') shipX = Math.min(canvas.width - 40, shipX + 15);
  if (e.key === ' ' && running) { e.preventDefault(); bullets.push({ x: shipX + 18, y: canvas.height - 50 }); }
});

function submitScore(s) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  apiPostScore({ gameId: 'space-invaders', score: s }).then(() => loadLeaderboard()).catch(e => console.error(e));
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('space-invaders');
    leaderboardEl.innerHTML = '';
    list.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${i + 1}. ${s.username || 'Guest'}</span><span>${s.score}</span>`;
      leaderboardEl.appendChild(li);
    });
  } catch (e) { console.error(e); }
}

btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
