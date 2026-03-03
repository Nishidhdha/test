const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const speedEl = document.getElementById('speed');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');

const state = {
  running: false,
  paused: false,
  score: 0,
  highScore: Number(localStorage.getItem('neonHighScore') || 0),
  speed: 1,
  player: { x: canvas.width / 2 - 24, y: canvas.height - 52, w: 48, h: 24 },
  bullets: [],
  spawnDelay: 800,
  lastSpawn: 0,
  lastTick: 0,
};

highScoreEl.textContent = state.highScore;

function resetGame() {
  state.score = 0;
  state.speed = 1;
  state.spawnDelay = 800;
  state.lastSpawn = 0;
  state.bullets = [];
  state.player.x = canvas.width / 2 - state.player.w / 2;
  updateStats();
}

function updateStats() {
  scoreEl.textContent = state.score;
  highScoreEl.textContent = state.highScore;
  speedEl.textContent = `${state.speed.toFixed(1)}x`;
}

function spawnObstacle(now) {
  if (now - state.lastSpawn < state.spawnDelay) return;
  state.lastSpawn = now;
  const size = 20 + Math.random() * 36;
  state.bullets.push({
    x: Math.random() * (canvas.width - size),
    y: -size,
    size,
    vy: (2 + Math.random() * 2.5) * state.speed,
  });
}

function tick(now) {
  if (!state.running || state.paused) return;
  if (!state.lastTick) state.lastTick = now;

  const dt = Math.min(50, now - state.lastTick);
  state.lastTick = now;

  state.score += dt * 0.01;
  state.speed = 1 + Math.floor(state.score / 60) * 0.15;
  state.spawnDelay = Math.max(240, 800 - state.score * 1.6);

  spawnObstacle(now);

  state.bullets.forEach((obj) => {
    obj.y += obj.vy * (dt / 16);
  });
  state.bullets = state.bullets.filter((obj) => obj.y < canvas.height + obj.size);

  const hit = state.bullets.some((obj) =>
    obj.x < state.player.x + state.player.w &&
    obj.x + obj.size > state.player.x &&
    obj.y < state.player.y + state.player.h &&
    obj.y + obj.size > state.player.y,
  );

  if (hit) {
    endGame();
    return;
  }

  draw();
  updateStats();
  requestAnimationFrame(tick);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0f1834');
  grad.addColorStop(1, '#090d18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#7cf5ff22';
  for (let y = 0; y < canvas.height; y += 40) {
    ctx.fillRect(canvas.width / 2 - 1, y, 2, 20);
  }

  ctx.fillStyle = '#7cf5ff';
  ctx.shadowColor = '#7cf5ffaa';
  ctx.shadowBlur = 14;
  ctx.fillRect(state.player.x, state.player.y, state.player.w, state.player.h);

  ctx.shadowColor = '#ff5470aa';
  ctx.fillStyle = '#ff5470';
  state.bullets.forEach((obj) => {
    ctx.fillRect(obj.x, obj.y, obj.size, obj.size);
  });

  ctx.shadowBlur = 0;
}

function endGame() {
  state.running = false;
  pauseBtn.disabled = true;
  startBtn.disabled = false;
  startBtn.textContent = 'Play again';

  const finalScore = Math.floor(state.score);
  if (finalScore > state.highScore) {
    state.highScore = finalScore;
    localStorage.setItem('neonHighScore', String(finalScore));
  }
  updateStats();

  ctx.fillStyle = '#00000099';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 14);
  ctx.font = '22px sans-serif';
  ctx.fillText(`Score: ${finalScore}`, canvas.width / 2, canvas.height / 2 + 26);
}

function setPause(next) {
  if (!state.running) return;
  state.paused = next;
  pauseBtn.textContent = next ? 'Resume' : 'Pause';
  if (!next) {
    state.lastTick = 0;
    requestAnimationFrame(tick);
  }
}

window.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const move = e.key === 'ArrowLeft' ? -34 : 34;
  state.player.x = Math.max(0, Math.min(canvas.width - state.player.w, state.player.x + move));
});

startBtn.addEventListener('click', () => {
  resetGame();
  state.running = true;
  state.paused = false;
  state.lastTick = 0;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  pauseBtn.textContent = 'Pause';
  requestAnimationFrame(tick);
});

pauseBtn.addEventListener('click', () => setPause(!state.paused));

draw();
