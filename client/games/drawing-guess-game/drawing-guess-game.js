const words = ['apple', 'house', 'sun', 'car', 'tree', 'cat', 'star', 'heart'];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const guessEl = document.getElementById('guess');
const btnCheck = document.getElementById('btn-check');
const btnNext = document.getElementById('btn-next');
const scoreEl = document.getElementById('score');
const leaderboardEl = document.getElementById('leaderboard');

let currentWord = '', score = 0, drawing = false;

function nextWord() {
  currentWord = words[Math.floor(Math.random() * words.length)];
  document.getElementById('hint').textContent = 'Draw: ' + currentWord;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  guessEl.value = '';
}

canvas.addEventListener('mousedown', () => drawing = true);
canvas.addEventListener('mouseup', () => drawing = false);
canvas.addEventListener('mouseleave', () => drawing = false);
canvas.addEventListener('mousemove', e => {
  if (!drawing) return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI*2);
  ctx.fill();
});

btnCheck.addEventListener('click', () => {
  if (guessEl.value.trim().toLowerCase() === currentWord) { score++; scoreEl.textContent = score; nextWord(); }
  else alert('Wrong! Word was: ' + currentWord);
});
btnNext.addEventListener('click', nextWord);

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'drawing-guess-game', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('drawing-guess-game'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
window.addEventListener('load', () => { nextWord(); loadLeaderboard(); });
