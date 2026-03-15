const inputEl = document.getElementById('input');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const usedEl = document.getElementById('used');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let score = 0, timeLeft = 60, used = new Set(), running = false, timerId;

function init() {
  score = 0;
  timeLeft = 60;
  used = new Set();
  scoreEl.textContent = '0';
  timeEl.textContent = '60';
  usedEl.textContent = '';
  inputEl.value = '';
  running = true;
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => { timeLeft--; timeEl.textContent = timeLeft; if (timeLeft <= 0) { running = false; clearInterval(timerId); alert('Time up! Score: ' + score); submitScore(score); } }, 1000);
}

inputEl.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !running) return;
  const word = inputEl.value.trim().toLowerCase();
  inputEl.value = '';
  if (word.length < 4 || used.has(word)) return;
  used.add(word);
  score += word.length;
  scoreEl.textContent = score;
  usedEl.textContent = 'Used: ' + [...used].slice(-5).join(', ');
});

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'word-battle', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('word-battle'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
