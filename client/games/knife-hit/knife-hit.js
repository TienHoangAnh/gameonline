const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const cx = canvas.width/2;
let knives = [], angle = 0, score = 0, running = false;

function init() {
  knives = [];
  angle = 0;
  score = 0;
  scoreEl.textContent = '0';
  running = true;
  requestAnimationFrame(loop);
}

function loop() {
  if (!running) return;
  angle += 0.02;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(cx, 180, 70, 0, Math.PI*2);
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 4;
  ctx.stroke();
  knives.forEach((k, i) => {
    ctx.save();
    ctx.translate(cx, 180);
    ctx.rotate(k);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-4, -80, 8, 60);
    ctx.restore();
  });
  ctx.save();
  ctx.translate(cx, 50);
  ctx.rotate(angle);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-4, 0, 8, 50);
  ctx.restore();
  requestAnimationFrame(loop);
}

canvas.addEventListener('click', () => {
  if (!running) return;
  const newAngle = angle % (Math.PI*2);
  const gap = 0.4;
  const hit = knives.some(k => Math.abs((k - newAngle + Math.PI*4) % (Math.PI*2)) < gap || Math.abs((k - newAngle + Math.PI*4) % (Math.PI*2) - Math.PI*2) < gap);
  if (hit) { running = false; ctx.fillStyle = '#ef4444'; ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Hit! Game Over - Score: ' + score, cx, canvas.height/2); submitScore(score); return; }
  knives.push(newAngle);
  score++;
  scoreEl.textContent = score;
});

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'knife-hit', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('knife-hit'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
