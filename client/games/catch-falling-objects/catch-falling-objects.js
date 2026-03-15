const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let basketX = canvas.width/2 - 40, items = [], score = 0, lives = 3, running = false;

function init() {
  basketX = canvas.width/2 - 40;
  items = [];
  score = 0;
  lives = 3;
  scoreEl.textContent = '0';
  livesEl.textContent = '3';
  running = true;
  requestAnimationFrame(loop);
}

function loop() {
  if (!running) return;
  if (Math.random() < 0.03) items.push({ x: Math.random() * (canvas.width - 30), y: 0, good: Math.random() > 0.2 });
  items.forEach(i => i.y += 2);
  items = items.filter(i => {
    if (i.y > canvas.height - 30) { if (i.x + 25 > basketX && i.x < basketX + 80) { if (i.good) score++; else lives--; livesEl.textContent = lives; } return false; }
    return true;
  });
  if (lives <= 0) { running = false; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle = '#ef4444'; ctx.font = '22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Game Over - Score: ' + score, canvas.width/2, canvas.height/2); submitScore(score); return; }
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#38bdf8'; ctx.fillRect(basketX, canvas.height - 35, 80, 25);
  items.forEach(i => { ctx.fillStyle = i.good ? '#22c55e' : '#ef4444'; ctx.beginPath(); ctx.arc(i.x + 15, i.y + 15, 15, 0, Math.PI*2); ctx.fill(); });
  requestAnimationFrame(loop);
}

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  basketX = (e.clientX - rect.left) * (canvas.width / rect.width) - 40;
  basketX = Math.max(0, Math.min(canvas.width - 80, basketX));
});

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'catch-falling-objects', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('catch-falling-objects'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
