const names = ['Rock', 'Paper', 'Scissors'];
const resultEl = document.getElementById('result');
const winsEl = document.getElementById('wins');
const lossesEl = document.getElementById('losses');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

let wins = 0, losses = 0;

document.querySelectorAll('.rps-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const player = parseInt(btn.dataset.choice, 10);
    const bot = Math.floor(Math.random() * 3);
    const win = (player === 0 && bot === 2) || (player === 1 && bot === 0) || (player === 2 && bot === 1);
    const draw = player === bot;
    if (win) wins++;
    if (!draw && !win) losses++;
    winsEl.textContent = wins;
    lossesEl.textContent = losses;
    resultEl.textContent = 'You: ' + names[player] + ' — Bot: ' + names[bot] + (draw ? ' — Draw!' : win ? ' — You win!' : ' — Bot wins!');
  });
});

btnRestart.addEventListener('click', () => {
  submitScore(wins);
  wins = 0;
  losses = 0;
  winsEl.textContent = '0';
  lossesEl.textContent = '0';
  resultEl.textContent = '';
});

function submitScore(s) { const u = typeof getUser !== 'undefined' && getUser(); if (!u) return; apiPostScore({ gameId: 'rock-paper-scissors', score: s }).then(() => loadLeaderboard()).catch(() => {}); }
async function loadLeaderboard() { try { const list = await apiGetLeaderboard('rock-paper-scissors'); leaderboardEl.innerHTML = ''; list.forEach((s,i) => { const li = document.createElement('li'); li.className = 'gh-leaderboard-item'; li.innerHTML = `<span>${i+1}. ${s.username||'Guest'}</span><span>${s.score}</span>`; leaderboardEl.appendChild(li); }); } catch(_) {} }
window.addEventListener('load', loadLeaderboard);
