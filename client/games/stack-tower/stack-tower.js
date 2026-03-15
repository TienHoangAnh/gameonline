const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const W = 120, H = 25;
let stack = [], falling = null, score = 0, running = false;

function init() {
  stack = [{ x: 80, w: W }];
  falling = { x: 80, w: W, y: 0, vx: 2 };
  score = 0;
  scoreEl.textContent = '0';
  running = true;
  requestAnimationFrame(loop);
}

function loop() {
  if (!running) return;
  const top = stack[stack.length - 1];
  falling.x += falling.vx;
  if (falling.x <= 0 || falling.x + falling.w >= canvas.width) falling.vx *= -1;
  falling.y += 3;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  stack.forEach((b, i) => {
    ctx.fillStyle = i % 2 ? '#38bdf8' : '#22c55e';
    ctx.fillRect(b.x, canvas.height - 50 - (i + 1) * H, b.w, H);
  });
  ctx.fillStyle = '#f97316';
  ctx.fillRect(falling.x, falling.y, falling.w, H);
  requestAnimationFrame(loop);
}

function drop() {
  if (!running || !falling) return;
  const top = stack[stack.length - 1];
  const overlapL = Math.max(falling.x, top.x);
  const overlapR = Math.min(falling.x + falling.w, top.x + top.w);
  if (overlapR <= overlapL) { running = false; ctx.fillStyle = '#ef4444'; ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Game Over - Score: ' + score, canvas.width/2, canvas.height/2); submitScore(score); return; }
  const newW = overlapR - overlapL;
  const newX = overlapL;
  stack.push({ x: newX, w: newW });
  score++;
  scoreEl.textContent = score;
  falling = { x: 80, w: Math.min(newW, W), y: 0, vx: 2 };
}

canvas.addEventListener('click', drop);
document.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); drop(); } });

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'stack-tower', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('stack-tower'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
