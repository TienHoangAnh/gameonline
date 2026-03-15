const questions = [
  { q: 'What is a variable?', a: ['A container for data', 'A function', 'A loop'], correct: 0 },
  { q: 'Which is a loop keyword in JavaScript?', a: ['for', 'if', 'var'], correct: 0 },
  { q: 'Array index starts at?', a: ['0', '1', '-1'], correct: 0 },
  { q: '=== means?', a: ['Strict equality', 'Assignment', 'Approximate'], correct: 0 },
  { q: 'DOM stands for?', a: ['Document Object Model', 'Data Object Model', 'Display Object Model'], correct: 0 },
];
const questionEl = document.getElementById('question');
const answersEl = document.getElementById('answers');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let score = 0, index = 0, qOrder = [];

function init() {
  score = 0;
  qOrder = questions.map((_, i) => i).sort(() => Math.random() - 0.5);
  index = 0;
  scoreEl.textContent = '0';
  next();
}

function next() {
  if (index >= questions.length) { alert('Done! Score: ' + score + '/5'); submitScore(score); return; }
  const q = questions[qOrder[index]];
  questionEl.textContent = (index + 1) + '. ' + q.q;
  answersEl.innerHTML = '';
  q.a.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'btn primary';
    btn.style.marginRight = '8px';
    btn.textContent = opt;
    btn.onclick = () => { if (i === q.correct) score++; scoreEl.textContent = score; index++; next(); };
    answersEl.appendChild(btn);
  });
}

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'programming-quiz', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('programming-quiz'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
