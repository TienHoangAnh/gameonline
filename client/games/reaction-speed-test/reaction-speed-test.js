const box = document.getElementById('box');
const bestEl = document.getElementById('best');
const lastEl = document.getElementById('last');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let best = Infinity;
let last = null;
let state = 'wait';
let timeoutId;
let startTime;

function setState(s, text) {
  state = s;
  box.className = 'reaction-box ' + s;
  box.textContent = text;
}

function startWait() {
  setState('wait', 'Wait for green...');
  const delay = 1500 + Math.random() * 2500;
  timeoutId = setTimeout(() => {
    startTime = Date.now();
    setState('ready', 'CLICK NOW!');
  }, delay);
}

box.addEventListener('click', () => {
  if (state === 'wait') {
    clearTimeout(timeoutId);
    setState('too-early', 'Too early! Click to try again.');
    return;
  }
  if (state === 'ready') {
    last = Date.now() - startTime;
    lastEl.textContent = last;
    if (last < best) { best = last; bestEl.textContent = best; }
    setState('result', last + ' ms');
    submitScore(10000 - (best === Infinity ? last : best));
    return;
  }
  if (state === 'too-early' || state === 'result') {
    startWait();
  }
});

function submitScore(s) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  apiPostScore({ gameId: 'reaction-speed-test', score: Math.round(s) }).then(() => loadLeaderboard()).catch(e => console.error(e));
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('reaction-speed-test');
    leaderboardEl.innerHTML = '';
    list.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${i + 1}. ${s.username || 'Guest'}</span><span>${10000 - s.score} ms</span>`;
      leaderboardEl.appendChild(li);
    });
  } catch (e) { console.error(e); }
}

btnRestart.addEventListener('click', () => { startWait(); });
window.addEventListener('load', () => { startWait(); loadLeaderboard(); });
