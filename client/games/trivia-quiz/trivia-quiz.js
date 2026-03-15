const questions = [
  { q: 'What is 2 + 2?', a: ['3', '4', '5'], correct: 1 },
  { q: 'Capital of France?', a: ['London', 'Paris', 'Berlin'], correct: 1 },
  { q: 'Largest planet?', a: ['Mars', 'Jupiter', 'Saturn'], correct: 1 },
  { q: '1 byte = ? bits', a: ['4', '8', '16'], correct: 1 },
  { q: 'HTML stands for?', a: ['Hyper Text Markup Language', 'High Tech', 'Home Tool'], correct: 0 },
];
const questionEl = document.getElementById('question');
const answersEl = document.getElementById('answers');
const scoreEl = document.getElementById('score');
const totalEl = document.getElementById('total');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let score = 0, index = 0, qOrder = [];

function init() {
  score = 0;
  qOrder = questions.map((_, i) => i).sort(() => Math.random() - 0.5);
  index = 0;
  scoreEl.textContent = '0';
  totalEl.textContent = questions.length;
  next();
}

function next() {
  if (index >= questions.length) { alert('Done! Score: ' + score + '/' + questions.length); submitScore(score); return; }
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

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'trivia-quiz', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('trivia-quiz'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
