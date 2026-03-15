const items = [
  { hint: 'Fruit, red or green, company name', answer: 'apple' },
  { hint: 'Search engine, colorful letters', answer: 'google' },
  { hint: 'Social media, blue bird', answer: 'twitter' },
  { hint: 'Electric car company', answer: 'tesla' },
  { hint: 'Video platform, red play button', answer: 'youtube' },
];
const hintEl = document.getElementById('hint');
const guessEl = document.getElementById('guess');
const btnGuess = document.getElementById('btn-guess');
const btnRestart = document.getElementById('btn-restart');
const scoreEl = document.getElementById('score');
const leaderboardEl = document.getElementById('leaderboard');

let score = 0, current = null;

function next() {
  current = items[Math.floor(Math.random() * items.length)];
  hintEl.textContent = current.hint;
  guessEl.value = '';
}

function guess() {
  const val = guessEl.value.trim().toLowerCase();
  if (val === current.answer) { score++; scoreEl.textContent = score; next(); }
  else alert('Wrong! It was: ' + current.answer);
}

btnGuess.addEventListener('click', guess);
guessEl.addEventListener('keydown', e => { if (e.key === 'Enter') guess(); });
btnRestart.addEventListener('click', () => { next(); });

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'logo-guess', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('logo-guess'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
window.addEventListener('load', () => { next(); loadLeaderboard(); });
