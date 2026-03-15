const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const btnRestart = document.getElementById('btn-restart');
const leaderboardEl = document.getElementById('leaderboard');

const SHIP_SPEED = 5;
const BULLET_SPEED = 12;
const FIRE_INTERVAL = 10;
const SHIP_R = 14;
const SHIP_MARGIN = 25;
const POWERUP_R = 10;
const SPREAD_45 = Math.SQRT1_2;
const SCORE_PER_LEVEL = 350;
const POWERUPS_NEEDED_FOR_LEVEL2 = 1;
const POWERUPS_NEEDED_FOR_LEVEL3 = 3;

let shipX, shipY;
let bullets = [], asteroids = [], powerUps = [];
let score = 0, powerLevel = 1, powerUpCount = 0, running = false, animId;
let keys = { left: false, right: false, up: false, down: false };
let fireCounter = 0;
let lastLevelShown = 1;
let levelTransitionActive = false;
let levelTransitionTo = 0;

function getGameLevel() {
  return 1 + Math.min(2, Math.floor(score / SCORE_PER_LEVEL));
}

function getAsteroidHp(r) {
  if (r < 18) return 1;
  if (r < 23) return 2;
  return 3;
}

function init() {
  shipX = canvas.width / 2;
  shipY = canvas.height - 50;
  bullets = [];
  asteroids = [];
  powerUps = [];
  score = 0;
  powerLevel = 1;
  powerUpCount = 0;
  lastLevelShown = 1;
  levelTransitionActive = false;
  levelTransitionTo = 0;
  scoreEl.textContent = '0';
  fireCounter = 0;
  keys = { left: false, right: false, up: false, down: false };
  running = true;
  if (animId) cancelAnimationFrame(animId);
  loop();
}

function spawnBullets() {
  const cy = shipY - 18;
  if (powerLevel === 1) {
    bullets.push({ x: shipX, y: cy, vx: 0, vy: -BULLET_SPEED });
  } else if (powerLevel === 2) {
    bullets.push({ x: shipX - 6, y: cy, vx: 0, vy: -BULLET_SPEED });
    bullets.push({ x: shipX + 6, y: cy, vx: 0, vy: -BULLET_SPEED });
  } else {
    bullets.push({ x: shipX, y: cy, vx: 0, vy: -BULLET_SPEED });
    bullets.push({ x: shipX, y: cy, vx: -BULLET_SPEED * SPREAD_45, vy: -BULLET_SPEED * SPREAD_45 });
    bullets.push({ x: shipX, y: cy, vx: BULLET_SPEED * SPREAD_45, vy: -BULLET_SPEED * SPREAD_45 });
  }
}

function loop() {
  if (!running) return;

  const gameLevel = getGameLevel();
  if (gameLevel > lastLevelShown && !levelTransitionActive) {
    levelTransitionActive = true;
    levelTransitionTo = gameLevel;
  }

  if (!levelTransitionActive) {
    if (keys.left) shipX = Math.max(SHIP_MARGIN, shipX - SHIP_SPEED);
    if (keys.right) shipX = Math.min(canvas.width - SHIP_MARGIN, shipX + SHIP_SPEED);
    if (keys.up) shipY = Math.max(SHIP_MARGIN, shipY - SHIP_SPEED);
    if (keys.down) shipY = Math.min(canvas.height - SHIP_MARGIN, shipY + SHIP_SPEED);

    fireCounter++;
    if (fireCounter >= FIRE_INTERVAL) {
      fireCounter = 0;
      spawnBullets();
    }
  const astRates = [0.018, 0.026, 0.034];
  const astSpeedMin = [0.7, 1, 1.2];
  const astSpeedMax = [1.6, 2.2, 2.8];
  const idx = gameLevel - 1;
  if (Math.random() < astRates[idx]) {
    const r = 12 + Math.random() * 14;
    const vyMin = astSpeedMin[idx];
    const vyMax = astSpeedMax[idx];
    asteroids.push({
      x: Math.random() * canvas.width,
      y: -20,
      r,
      hp: getAsteroidHp(r),
      maxHp: getAsteroidHp(r),
      vx: (Math.random() - 0.5) * (1 + idx * 0.3),
      vy: vyMin + Math.random() * (vyMax - vyMin)
    });
  }

  if (gameLevel >= 2 && Math.random() < 0.004) {
    powerUps.push({
      x: 20 + Math.random() * (canvas.width - 40),
      y: -15,
      vy: 1.2 + Math.random() * 0.8
    });
  }

  powerUps = powerUps.filter((p) => {
    p.y += p.vy;
    if (p.y > canvas.height + 20) return false;
    if (Math.hypot(shipX - p.x, shipY - p.y) < SHIP_R + POWERUP_R) {
      powerUpCount++;
      if (powerUpCount >= POWERUPS_NEEDED_FOR_LEVEL3) powerLevel = 3;
      else if (powerUpCount >= POWERUPS_NEEDED_FOR_LEVEL2) powerLevel = 2;
      return false;
    }
    return true;
  });

  bullets = bullets.filter((b) => {
    b.x += b.vx;
    b.y += b.vy;
    if (b.y < -10 || b.x < -10 || b.x > canvas.width + 10) return false;
    const i = asteroids.findIndex((a) => Math.hypot(b.x - a.x, b.y - a.y) < a.r);
    if (i >= 0) {
      const a = asteroids[i];
      a.hp--;
      score += 10;
      scoreEl.textContent = score;
      if (a.hp <= 0) asteroids.splice(i, 1);
      return false;
    }
    return true;
  });

    asteroids.forEach((a) => {
      a.x += a.vx;
      a.y += a.vy;
      if (Math.hypot(shipX - a.x, shipY - a.y) < SHIP_R + a.r) running = false;
    });
    asteroids = asteroids.filter((a) => a.y < canvas.height + 30);
  }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#eab308';
  bullets.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  asteroids.forEach((a) => {
    const gray = 120 + (a.hp / a.maxHp) * 80;
    ctx.fillStyle = `rgb(${gray},${gray + 20},${gray + 40})`;
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    ctx.fill();
    if (a.maxHp > 1) {
      ctx.fillStyle = '#0f172a';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(a.hp, a.x, a.y + 3);
    }
  });

  ctx.fillStyle = '#22c55e';
  powerUps.forEach((p) => {
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - POWERUP_R);
    ctx.lineTo(p.x + POWERUP_R, p.y);
    ctx.lineTo(p.x, p.y + POWERUP_R);
    ctx.lineTo(p.x - POWERUP_R, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  ctx.fillStyle = 'rgba(148,163,184,0.9)';
  ctx.font = '11px system-ui';
  ctx.textAlign = 'left';
  ctx.fillText('Level ' + gameLevel + ' · Sức mạnh: ' + powerLevel + '/3', 8, canvas.height - 8);

  if (levelTransitionActive) {
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 42px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Level ' + levelTransitionTo, canvas.width / 2, canvas.height / 2 - 20);
    ctx.fillStyle = 'rgba(148,163,184,0.95)';
    ctx.font = '14px system-ui';
    ctx.fillText('Nhấn phím hoặc click để tiếp tục', canvas.width / 2, canvas.height / 2 + 25);
  }

  if (!running) {
    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ef4444';
    ctx.font = '22px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over - Score: ' + score, canvas.width / 2, canvas.height / 2);
    submitScore(score);
    return;
  }

  animId = requestAnimationFrame(loop);
}

function dismissLevelTransition() {
  if (levelTransitionActive) {
    levelTransitionActive = false;
    lastLevelShown = levelTransitionTo;
  }
}

document.addEventListener('keydown', (e) => {
  if (levelTransitionActive) {
    dismissLevelTransition();
    e.preventDefault();
    return;
  }
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
});

canvas.addEventListener('click', () => {
  if (levelTransitionActive) dismissLevelTransition();
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
});

function submitScore(s) {
  const user = typeof getUser !== 'undefined' && getUser();
  if (!user) return;
  apiPostScore({ gameId: 'asteroid-shooter', score: s }).then(() => loadLeaderboard()).catch(() => {});
}

async function loadLeaderboard() {
  try {
    const list = await apiGetLeaderboard('asteroid-shooter');
    leaderboardEl.innerHTML = '';
    list.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${i + 1}. ${s.username || 'Guest'}</span><span>${s.score}</span>`;
      leaderboardEl.appendChild(li);
    });
  } catch (_) {}
}

btnRestart.addEventListener('click', init);
window.addEventListener('load', () => {
  init();
  loadLeaderboard();
});
