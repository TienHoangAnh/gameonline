const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const s1El = document.getElementById('s1');
const s2El = document.getElementById('s2');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const G = 20, N = 20;
let s1 = [{x:5,y:5}], s2 = [{x:14,y:14}], v1 = {x:1,y:0}, v2 = {x:-1,y:0}, food = {x:10,y:10}, score1 = 0, score2 = 0, running = false, tid;

function init() {
  s1 = [{x:5,y:5}]; s2 = [{x:14,y:14}]; v1 = {x:1,y:0}; v2 = {x:-1,y:0};
  score1 = 0; score2 = 0; s1El.textContent = '0'; s2El.textContent = '0';
  placeFood();
  running = true;
  if (tid) clearInterval(tid);
  tid = setInterval(tick, 120);
}

function placeFood() {
  do {
    food.x = Math.floor(Math.random() * N);
    food.y = Math.floor(Math.random() * N);
  } while (s1.some(p => p.x === food.x && p.y === food.y) || s2.some(p => p.x === food.x && p.y === food.y));
}

function tick() {
  const h1 = { x: s1[0].x + v1.x, y: s1[0].y + v1.y };
  const h2 = { x: s2[0].x + v2.x, y: s2[0].y + v2.y };
  if (h1.x < 0 || h1.x >= N || h1.y < 0 || h1.y >= N || s1.some(p => p.x === h1.x && p.y === h1.y) || s2.some(p => p.x === h1.x && p.y === h1.y)) { running = false; clearInterval(tid); ctx.fillStyle = '#ef4444'; ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('You lose! Bot: ' + score2, canvas.width/2, canvas.height/2); submitScore(score1); return; }
  if (h2.x < 0 || h2.x >= N || h2.y < 0 || h2.y >= N || s1.some(p => p.x === h2.x && p.y === h2.y) || s2.some(p => p.x === h2.x && p.y === h2.y)) { running = false; clearInterval(tid); ctx.fillStyle = '#22c55e'; ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('You win! Score: ' + score1, canvas.width/2, canvas.height/2); submitScore(score1); return; }
  s1.unshift(h1); s2.unshift(h2);
  if (h1.x === food.x && h1.y === food.y) { score1++; s1El.textContent = score1; placeFood(); } else s1.pop();
  if (h2.x === food.x && h2.y === food.y) { score2++; s2El.textContent = score2; placeFood(); } else s2.pop();
  const dirs = [{x:0,y:-1},{x:0,y:1},{x:1,y:0},{x:-1,y:0}];
  const best = dirs.map(d => ({ d, nx: s2[0].x + d.x, ny: s2[0].y + d.y })).filter(t => t.nx >= 0 && t.nx < N && t.ny >= 0 && t.ny < N && !s2.some(p => p.x === t.nx && p.y === t.ny) && !s1.some(p => p.x === t.nx && p.y === t.ny)).sort((a, b) => Math.hypot(a.nx - food.x, a.ny - food.y) - Math.hypot(b.nx - food.x, b.ny - food.y))[0];
  if (best) v2 = best.d;
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#38bdf8'; s1.forEach(p => ctx.fillRect(p.x*G, p.y*G, G-2, G-2));
  ctx.fillStyle = '#ef4444'; s2.forEach(p => ctx.fillRect(p.x*G, p.y*G, G-2, G-2));
  ctx.fillStyle = '#22c55e'; ctx.fillRect(food.x*G, food.y*G, G-2, G-2);
}

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' && v1.y !== 1) v1 = {x:0,y:-1};
  if (e.key === 'ArrowDown' && v1.y !== -1) v1 = {x:0,y:1};
  if (e.key === 'ArrowLeft' && v1.x !== 1) v1 = {x:-1,y:0};
  if (e.key === 'ArrowRight' && v1.x !== -1) v1 = {x:1,y:0};
});

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'snake-battle', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('snake-battle'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
