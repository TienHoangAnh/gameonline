const gridEl = document.getElementById('grid');
const movesEl = document.getElementById('moves');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const EMOJIS = ['🎮', '🎯', '🎲', '🎸', '🎺', '🎻', '🏀', '⚽'];
let cards = [];
let flipped = [];
let moves = 0;
let lock = false;

function init() {
  let pairs = EMOJIS.slice(0, 8).concat(EMOJIS.slice(0, 8));
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  cards = pairs.map((emoji, id) => ({ id, emoji, matched: false }));
  flipped = [];
  moves = 0;
  movesEl.textContent = '0';
  lock = false;
  render();
}

function render() {
  gridEl.innerHTML = '';
  cards.forEach((card, index) => {
    const div = document.createElement('div');
    div.className = 'memory-card' + (card.matched ? ' matched' : '') + (flipped.includes(index) || card.matched ? ' flipped' : '');
    div.textContent = flipped.includes(index) || card.matched ? card.emoji : '?';
    div.onclick = () => !lock && !card.matched && !flipped.includes(index) && click(index);
    gridEl.appendChild(div);
  });
}

function click(index) {
  if (flipped.length === 2) return;
  flipped.push(index);
  render();
  if (flipped.length === 2) {
    moves++;
    movesEl.textContent = moves;
    lock = true;
    const [a, b] = flipped;
    if (cards[a].emoji === cards[b].emoji) {
      cards[a].matched = true;
      cards[b].matched = true;
      flipped = [];
      lock = false;
      if (cards.every(c => c.matched)) setTimeout(() => { alert('You win! Moves: ' + moves); submitScore(moves); }, 200);
    } else {
      setTimeout(() => { flipped = []; lock = false; render(); }, 600);
    }
  }
}

function submitScore(s) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  apiPostScore({ gameId: 'memory-card', score: 1000 - s }).then(() => loadLeaderboard()).catch(e => console.error(e));
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('memory-card');
    leaderboardEl.innerHTML = '';
    list.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${i + 1}. ${s.username || 'Guest'}</span><span>${1000 - s.score} moves</span>`;
      leaderboardEl.appendChild(li);
    });
  } catch (e) { console.error(e); }
}

btnRestart.addEventListener('click', init);
window.addEventListener('load', () => { init(); loadLeaderboard(); });
