const area = document.getElementById('area');
const clicksEl = document.getElementById('clicks');
const timeEl = document.getElementById('time');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const DURATION = 5;
let clicks = 0;
let timeLeft = DURATION;
let running = false;
let timerId;

function start() {
  clicks = 0;
  timeLeft = DURATION;
  running = true;
  area.className = 'click-area running';
  area.textContent = 'Click as fast as you can!';
  clicksEl.textContent = '0';
  timeEl.textContent = DURATION;
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft--;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) end();
  }, 1000);
}

function end() {
  running = false;
  clearInterval(timerId);
  area.className = 'click-area';
  area.textContent = 'Done! ' + clicks + ' clicks. CPS: ' + (clicks / DURATION).toFixed(1) + ' — Click to play again';
  submitScore(clicks);
  loadLeaderboard();
}

area.addEventListener('click', () => {
  if (!running) { start(); return; }
  clicks++;
  clicksEl.textContent = clicks;
});

function submitScore(s) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  apiPostScore({ gameId: 'click-speed-test', score: s }).then(() => loadLeaderboard()).catch(e => console.error(e));
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('click-speed-test');
    leaderboardEl.innerHTML = '';
    list.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${i + 1}. ${s.username || 'Guest'}</span><span>${s.score} (${(s.score / DURATION).toFixed(1)}/s)</span>`;
      leaderboardEl.appendChild(li);
    });
  } catch (e) { console.error(e); }
}

btnRestart.addEventListener('click', () => { if (!running) start(); });
window.addEventListener('load', loadLeaderboard);
