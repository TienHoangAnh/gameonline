const flappyCanvas = document.getElementById('game');
const flappyCtx = flappyCanvas.getContext('2d');
const flappyScoreEl = document.getElementById('score');
const flappyRestartBtn = document.getElementById('btn-restart');
const flappyLeaderboardEl = document.getElementById('leaderboard');

// Đơn vị vật lý: pixel/giây (độc lập FPS)
const GRAVITY = 750;
const JUMP_SPEED = -450;
const PIPE_SPEED = 150;
const PIPE_WIDTH = 40;
const BIRD_R = 10;
const BIRD_X = 100;
const BIRD_IMG_SIZE = 20;
const BIRD_IMG_PATH = 'flappybird.jpg';

let birdY;
let birdVel;
let pipes;
let flappyScore;
let flappyRunning = false;
let lastTime = 0;
const flappyBirdImg = new Image();
flappyBirdImg.src = '/games/flappybird/' + BIRD_IMG_PATH;

function resetFlappy() {
  birdY = flappyCanvas.height / 2;
  birdVel = 0;
  pipes = [];
  flappyScore = 0;
  flappyScoreEl.textContent = flappyScore;
  flappyRunning = true;
  lastTime = 0;
  spawnPipe();
}

function spawnPipe() {
  const gap = 150;
  const topHeight = 40 + Math.random() * 200;
  pipes.push({
    x: flappyCanvas.width,
    top: topHeight,
    bottom: topHeight + gap,
    passed: false
  });
}

function updateFlappy(timestamp) {
  if (!flappyRunning) return;

  const now = timestamp != null ? timestamp : performance.now();
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if (dt <= 0 || dt > 0.1) dt = 1 / 60;
  if (lastTime === 0) dt = 0;

  birdVel += GRAVITY * dt;
  birdY += birdVel * dt;

  pipes.forEach((p) => {
    p.x -= PIPE_SPEED * dt;
  });

  if (pipes.length && pipes[0].x < -PIPE_WIDTH - 10) {
    pipes.shift();
  }

  if (!pipes.length || pipes[pipes.length - 1].x < flappyCanvas.width - 180) {
    spawnPipe();
  }

  pipes.forEach((p) => {
    if (!p.passed && p.x + PIPE_WIDTH < BIRD_X) {
      p.passed = true;
      flappyScore += 1;
      flappyScoreEl.textContent = flappyScore;
    }
  });

  if (birdY > flappyCanvas.height || birdY < 0) {
    return flappyGameOver();
  }

  for (const p of pipes) {
    if (BIRD_X + BIRD_R > p.x && BIRD_X - BIRD_R < p.x + PIPE_WIDTH) {
      if (birdY - BIRD_R < p.top || birdY + BIRD_R > p.bottom) {
        return flappyGameOver();
      }
    }
  }

  flappyCtx.fillStyle = '#020617';
  flappyCtx.fillRect(0, 0, flappyCanvas.width, flappyCanvas.height);

  flappyCtx.fillStyle = '#22c55e';
  pipes.forEach((p) => {
    flappyCtx.fillRect(p.x, 0, PIPE_WIDTH, p.top);
    flappyCtx.fillRect(p.x, p.bottom, PIPE_WIDTH, flappyCanvas.height - p.bottom);
  });

  const drawBird = () => {
    const w = BIRD_IMG_SIZE;
    const h = BIRD_IMG_SIZE;
    const loaded = flappyBirdImg.complete && flappyBirdImg.naturalWidth;
    if (loaded) {
      const angle = Math.max(-0.5, Math.min(0.5, birdVel * 0.002));
      flappyCtx.save();
      flappyCtx.translate(BIRD_X, birdY);
      flappyCtx.rotate(angle);
      flappyCtx.drawImage(flappyBirdImg, -w / 2, -h / 2, w, h);
      flappyCtx.restore();
    } else {
      flappyCtx.fillStyle = '#38bdf8';
      flappyCtx.beginPath();
      flappyCtx.arc(BIRD_X, birdY, BIRD_R, 0, Math.PI * 2);
      flappyCtx.fill();
    }
  };
  drawBird();

  requestAnimationFrame(updateFlappy);
}

function flappyGameOver() {
  flappyRunning = false;
  flappyCtx.fillStyle = 'rgba(15,23,42,0.9)';
  flappyCtx.fillRect(0, 0, flappyCanvas.width, flappyCanvas.height);
  submitFlappyScore();
  if (typeof ghShowResult === 'function') {
    ghShowResult(false, 'Score: ' + flappyScore);
  } else {
    flappyCtx.fillStyle = '#ef4444';
    flappyCtx.font = '24px system-ui';
    flappyCtx.textAlign = 'center';
    flappyCtx.fillText('Game Over', flappyCanvas.width / 2, flappyCanvas.height / 2);
    flappyCtx.fillStyle = '#e5e7eb';
    flappyCtx.font = '16px system-ui';
    flappyCtx.fillText('Score: ' + flappyScore, flappyCanvas.width / 2, flappyCanvas.height / 2 + 24);
  }
}

function handleFlappyInput() {
  if (!flappyRunning) {
    resetFlappy();
    requestAnimationFrame(updateFlappy);
  } else {
    birdVel = JUMP_SPEED;
  }
}

async function submitFlappyScore() {
  const user = getUser && getUser();
  if (!user) return;
  try {
    await apiPostScore({ gameId: 'flappybird', score: flappyScore });
    loadFlappyLeaderboard();
  } catch (err) {
    console.error(err);
  }
}

async function loadFlappyLeaderboard() {
  try {
    const scores = await apiGetLeaderboard('flappybird');
    flappyLeaderboardEl.innerHTML = '';
    scores.forEach((s, index) => {
      const li = document.createElement('li');
      li.className = 'gh-leaderboard-item';
      li.innerHTML = `<span>${index + 1}. ${
        s.username || 'Guest'
      }</span><span>${s.score}</span>`;
      flappyLeaderboardEl.appendChild(li);
    });
  } catch (err) {
    console.error(err);
  }
}

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    handleFlappyInput();
  }
});

flappyCanvas.addEventListener('click', handleFlappyInput);
flappyRestartBtn.addEventListener('click', () => {
  resetFlappy();
  requestAnimationFrame(updateFlappy);
});

window.addEventListener('load', () => {
  resetFlappy();
  lastTime = performance.now();
  requestAnimationFrame(updateFlappy);
  loadFlappyLeaderboard();
});

