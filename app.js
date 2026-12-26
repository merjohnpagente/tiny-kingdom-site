const cv = document.getElementById('world'), g = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = {};
const names = ['warrior_idle', 'warrior_run', 'warrior_attack', 'castle', 'tower', 'sheep', 'tree', 'cloud', 'tiles', 'foam'];
let w, h, scale, land, hero, goal, swing = 0, last = 0;

function resize() {
  scale = Math.min(1, Math.max(0.55, innerWidth / 900));
  cv.width = cv.clientWidth; cv.height = cv.clientHeight;
  w = cv.width / scale; h = cv.height / scale;
  const cols = Math.max(4, Math.floor((w - 40) / 64));
  land = { x: (w - cols * 64) / 2, y: Math.floor(h * 0.54), cols, rows: Math.max(3, Math.floor(h * 0.42 / 64)) };
  hero = { x: w / 2, y: land.y + land.rows * 64 - 40, flip: false };
  goal = { ...hero };
}

function sprite(name, fw, fh, x, y, t, flip) {
  const i = img[name], frame = Math.floor(t * 10) % Math.floor(i.width / fw);
  g.save(); g.translate(x, y); if (flip) g.scale(-1, 1);
  g.drawImage(i, frame * fw, 0, fw, fh, -fw / 2, -fh * 0.65, fw, fh);
  g.restore();
}

function draw(ms) {
  const t = still ? 0 : ms / 1000, dt = Math.min(0.05, (ms - last) / 1000); last = ms;
  g.setTransform(scale, 0, 0, scale, 0, 0); g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, w, h);
  const { x, y, cols, rows } = land;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++)
    if (!c || !r || c === cols - 1 || r === rows - 1)
      g.drawImage(img.foam, (Math.floor(t * 10) % 16) * 192, 0, 192, 192, x + c * 64 - 64, y + r * 64 - 64, 192, 192);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++)
    g.drawImage(img.tiles, c ? (c === cols - 1 ? 128 : 64) : 0, r ? (r === rows - 1 ? 128 : 64) : 0, 64, 64, x + c * 64, y + r * 64, 64, 64);
  const right = x + cols * 64;
  sprite('tree', 192, 256, x + 60, y + 60, t);
  sprite('tree', 192, 256, right - 60, y + 80, t + 0.4);
  sprite('castle', 320, 256, w / 2, y + 60, 0);
  if (w > 800) { sprite('tower', 128, 256, w / 2 - 250, y + 80, 0); sprite('tower', 128, 256, w / 2 + 250, y + 80, 0); }
  sprite('sheep', 128, 128, x + 150, y + rows * 64 - 50, t);
  const dx = goal.x - hero.x, dy = goal.y - hero.y, d = Math.hypot(dx, dy);
  swing -= dt;
  let act = swing > 0 ? 'warrior_attack' : 'warrior_idle';
  if (d > 4) {
    const step = Math.min(d, 220 * dt);
    hero.x += dx / d * step; hero.y += dy / d * step; hero.flip = dx < 0; act = 'warrior_run';
    if (step === d) swing = 0.4;
  }
  sprite(act, 192, 192, hero.x, hero.y, t, hero.flip);
  g.globalAlpha = 0.55;
  [0, 1].forEach(n => g.drawImage(img.cloud, ((t * (14 + n * 9) + n * w * 0.6) % (w + 576)) - 576, n * h * 0.22));
  g.globalAlpha = 1;
  requestAnimationFrame(draw);
}

cv.addEventListener('pointerdown', e => {
  const b = cv.getBoundingClientRect();
  goal = {
    x: Math.max(land.x + 30, Math.min(land.x + land.cols * 64 - 30, (e.clientX - b.left) / scale)),
    y: Math.max(land.y + 40, Math.min(land.y + land.rows * 64 - 20, (e.clientY - b.top) / scale)),
  };
});

Promise.all(names.map(n => new Promise(done => { img[n] = new Image(); img[n].onload = done; img[n].src = n + '.png'; })))
  .then(() => { resize(); addEventListener('resize', resize); requestAnimationFrame(draw); });
