const colors = ['#ef4444','#f97316','#eab308','#22c55e','#38bdf8','#8b5cf6','#ec4899','#64748b'];
const targetEl = document.getElementById('target');
const optionsEl = document.getElementById('options');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let score = 0, targetColor;

function next() {
  targetColor = colors[Math.floor(Math.random() * colors.length)];
  targetEl.style.background = targetColor;
  const opts = [targetColor];
  while (opts.length < 4) { const c = colors[Math.floor(Math.random() * colors.length)]; if (!opts.includes(c)) opts.push(c); }
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  optionsEl.innerHTML = '';
  opts.forEach(c => {
    const div = document.createElement('div');
    div.className = 'color-opt';
    div.style.background = c;
    div.onclick = () => { if (c === targetColor) { score++; scoreEl.textContent = score; next(); } else { alert('Wrong! Score: ' + score); submitScore(score); next(); score = 0; scoreEl.textContent = '0'; } };
    optionsEl.appendChild(div);
  });
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'color-match', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('color-match'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', () => { score = 0; scoreEl.textContent = '0'; next(); });
window.addEventListener('load', () => { next(); loadLeaderboard(); });
