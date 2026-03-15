const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let circles = [], score = 0, timeLeft = 30, running = false, timerId;

function init() {
  circles = [];
  score = 0;
  timeLeft = 30;
  scoreEl.textContent = '0';
  timeEl.textContent = '30';
  running = true;
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => { timeLeft--; timeEl.textContent = timeLeft; if (timeLeft <= 0) end(); }, 1000);
  spawn();
  requestAnimationFrame(loop);
}

function spawn() {
  if (!running || circles.length > 0) return;
  circles.push({
    x: 40 + Math.random() * (canvas.width - 80),
    y: 40 + Math.random() * (canvas.height - 80),
    r: 25
  });
}

function loop() {
  if (!running) return;
  if (circles.length === 0) spawn();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  circles.forEach(c => {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI*2);
    ctx.fill();
  });
  requestAnimationFrame(loop);
}

canvas.addEventListener('click', e => {
  if (!running) return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  const i = circles.findIndex(c => Math.hypot(x - c.x, y - c.y) <= c.r);
  if (i >= 0) { circles.splice(i, 1); score++; scoreEl.textContent = score; }
});

function end() {
  running = false;
  clearInterval(timerId);
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '22px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Time up! Score: ' + score, canvas.width/2, canvas.height/2);
  submitScore(score);
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'tap-the-circle', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('tap-the-circle'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
