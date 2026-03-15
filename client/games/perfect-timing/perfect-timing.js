const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const zoneLeft = 100, zoneWidth = 80;
let barX = 0, score = 0, running = false, dir = 1;

function init() {
  barX = 0;
  score = 0;
  dir = 1;
  scoreEl.textContent = '0';
  running = true;
  requestAnimationFrame(loop);
}

function loop() {
  if (!running) return;
  barX += dir * 3;
  if (barX <= 0 || barX >= canvas.width - 20) dir *= -1;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(zoneLeft, 30, zoneWidth, 60);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(barX, 40, 20, 40);
  requestAnimationFrame(loop);
}

canvas.addEventListener('click', () => {
  if (!running) return;
  if (barX + 20 >= zoneLeft && barX <= zoneLeft + zoneWidth) { score++; scoreEl.textContent = score; }
  else { running = false; ctx.fillStyle = '#ef4444'; ctx.font = '18px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Miss! Score: ' + score, canvas.width/2, canvas.height/2); submitScore(score); }
});

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'perfect-timing', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('perfect-timing'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
