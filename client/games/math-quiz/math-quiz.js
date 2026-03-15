const questionEl = document.getElementById('question');
const answerEl = document.getElementById('answer');
const btnSubmit = document.getElementById('btn-submit');
const btnRestart = document.getElementById('btn-restart');
const scoreEl = document.getElementById('score');
const leaderboardEl = document.getElementById('leaderboard');

let score = 0, correctAnswer = 0, timeLeft = 30, timerId;

function gen() {
  const a = Math.floor(Math.random() * 20) + 1, b = Math.floor(Math.random() * 20) + 1;
  const op = ['+', '-', '*'][Math.floor(Math.random() * 3)];
  let ans = 0;
  if (op === '+') ans = a + b;
  else if (op === '-') ans = a - b;
  else ans = a * b;
  questionEl.textContent = a + ' ' + op + ' ' + b + ' = ?';
  correctAnswer = ans;
  answerEl.value = '';
}

function init() {
  score = 0;
  timeLeft = 30;
  scoreEl.textContent = '0';
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft--;
    if (timeLeft <= 0) { clearInterval(timerId); alert('Time up! Score: ' + score); submitScore(score); return; }
  }, 1000);
  gen();
}

btnSubmit.addEventListener('click', () => {
  const val = parseInt(answerEl.value, 10);
  if (val === correctAnswer) { score++; scoreEl.textContent = score; }
  gen();
});

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'math-quiz', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('math-quiz'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
