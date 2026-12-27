const cv = document.getElementById('world'), g = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = {};
const names = ['warrior_idle', 'warrior_run', 'warrior_attack', 'castle', 'tower', 'sheep', 'tree', 'cloud', 'tiles', 'foam', 'red', 'yellow', 'purple', 'black'];
/* village pieces from the game's blue banner, under assets/hero/ */
const decor = {
  house1: 'house1', house2: 'house2', house3: 'house3', archery: 'archery',
  tree3: 'tree3', tree4: 'tree4',
  bush1: 'bush1', bush2: 'bush2', bush3: 'bush3', bush4: 'bush4',
  rock1: 'rock1', rock2: 'rock2', rock3: 'rock3', rock4: 'rock4',
  gold3: 'gold3', gold4: 'gold4', gold5: 'gold5',
  v_mine: 'villager_mine', v_wood: 'villager_wood', v_hammer: 'villager_hammer',
  water1: 'water1', water2: 'water2',
};
/* [frame width, frame height, frames, ground offset below the anchor] */
const art = {
  castle: [320, 256, 1, 82], tower: [128, 256, 1, 63], tree: [192, 256, 8, 74], sheep: [128, 128, 6, 0],
  house1: [128, 192, 1, 47], house2: [128, 192, 1, 52], house3: [128, 192, 1, 46], archery: [192, 256, 1, 73],
  tree3: [192, 192, 8, 44], tree4: [192, 192, 8, 42],
  bush1: [128, 128, 8, -4], bush2: [128, 128, 8, -8], bush3: [128, 128, 8, 0], bush4: [128, 128, 8, -5],
  rock1: [64, 64, 1, 8], rock2: [64, 64, 1, 10], rock3: [64, 64, 1, 9], rock4: [64, 64, 1, 13],
  gold3: [128, 128, 1, 4], gold4: [128, 128, 1, 2], gold5: [128, 128, 1, 16],
  v_mine: [192, 192, 8, 9], v_wood: [192, 192, 8, 9], v_hammer: [192, 192, 8, 9],
  warrior_idle: [192, 192, 8, 10], warrior_run: [192, 192, 6, 10], warrior_attack: [192, 192, 4, 10],
  red: [192, 192, 8, 10], yellow: [192, 192, 8, 10], purple: [192, 192, 8, 10], black: [192, 192, 8, 10],
};
let w, h, scale, land, heroes = [], last = 0, props = [], tide = [];
let raiders = [], spawnIn = 1, spawned = 0;

function add(n, x, y, ph, flip) {
  const p = { n, x, y, ph: ph || 0, flip: !!flip };
  p.sort = y + art[n][3];
  props.push(p);
}

/* A little blue-banner hamlet around the keep. Layouts are picked from the
   island's size (not the device) so every screen gets a balanced scene. */
function layOut() {
  props = []; tide = [];
  const L = land.x, R = L + land.cols * 64, T = land.y, B = T + land.rows * 64, cx = w / 2, rows = land.rows, cols = land.cols;
  const towers = w > 800;
  const sideL = towers ? cx - 318 - L : cx - 166 - L, sideR = towers ? R - (cx + 318) : R - (cx + 166);

  /* the keep, its guard pines and the sheep keep their old places */
  add('tree', L + 60, T + 60, 0);
  add('tree', R - 60, T + 80, 0.4);
  add('castle', cx, T + 60, 0);
  if (towers) { add('tower', cx - 250, T + 80, 0); add('tower', cx + 250, T + 80, 0); }
  add('sheep', L + 150, B - 50, 0);

  /* waves breaking on two rocks out in the bay */
  if (rows >= 7) { tide.push({ n: 'water2', x: L + 96, y: T - 86, ph: 0 }, { n: 'water1', x: R - 120, y: T - 78, ph: 0.4 }); }

  /* very short view (phone on its side): only small tufts under the walls */
  if (rows <= 3) {
    add('bush3', L + 44, B - 22, 0.2);
    add('rock2', R - 34, B - 14);
    add('bush1', R - 68, B - 24, 0.5);
    return;
  }

  /* wide view with room beside the towers: full wings, left and right */
  if (sideL >= 260 && sideR >= 260) {
    const exL = Math.max(0, Math.min(480, sideL - 288)), exR = Math.max(0, Math.min(480, sideR - 288));
    add('archery', L + 128 + exL * 0.2, T + 112, 0);
    add('bush3', L + 240 + exL * 0.2, T + 152, 0.3);
    add('bush2', L + 150 + exL * 0.1, B - 112, 0.6);
    add('rock2', L + 30, B - 24);
    add('tree3', L + 46, B - 80, 0.2);
    const gx = L + 236 + exL * 0.75;
    add('v_mine', gx - 34, B - 108, 0.1);
    add('gold5', gx, B - 86);
    add('gold4', gx + 54, B - 58);
    add('gold3', gx + 20, B - 42);

    const hx2 = R - 150 - exR * 0.55, hx1 = R - 246 - exR * 0.55;
    add('house2', hx2, T + 104);
    add('house1', hx1, T + 136);
    if (exR >= 110) add('house3', R - 348 - exR * 0.55, T + 172);
    add('v_hammer', hx1 + 16, T + 222, 0.3);
    add('bush1', R - 318 - exR * 0.55, B - 38, 0.5);
    add('tree4', R - 48, B - 86, 0.1);
    add('v_wood', R - 100, B - 50, 0.5);
    add('rock3', R - 28, B - 18);
    return;
  }

  /* low strip below the towers (short desktop / tablet windows) */
  if (rows <= 5) {
    if (rows === 5) {
      add('house1', L + 74, T + 236, 0);
      add('house2', R - 74, T + 230, 0);
      add('sheep', R - 190, B - 56, 0.4);
    }
    add('rock1', L + 24, B - 18);
    add('bush4', R - 30, B - 24, 0.2);
    return;
  }

  /* small phones: two cottages under the pines, a miner and a nugget seam */
  if (cols <= 8) {
    add('house1', L + 96, T + 256, 0);
    add('house2', R - 98, T + 252, 0);
    if (R - 186 > cx + 44) {
      add('v_mine', R - 150, B - 54, 0.2);
      add('gold3', R - 48, B - 46);
      add('gold4', R - 84, B - 28);
    }
    add('rock4', L + 26, B - 22);
    add('bush1', R - 26, B - 20, 0.4);
    return;
  }

  /* courtyard: buildings below the keep, meadow mined between them */
  const lift = Math.max(-26, Math.min(120, (B - T - 448) * 0.42));
  add('archery', L + 108, T + 280 + lift, 0);
  const hx2 = R - 110, hy2 = T + 262 + lift * 0.8, hx1 = hx2 - 76, hy1 = hy2 + 64;
  add('house2', hx2, hy2, 0);
  const haveH1 = hx1 - 61 > cx + 36 && hy1 + 48 < B - 10;
  if (haveH1) {
    add('house1', hx1, hy1, 0);
    add('v_hammer', hx1 + 16, hy1 + 64, 0.3);
  } else {
    add('v_hammer', hx2 - 46, hy2 + 58, 0.3);
  }
  add('tree4', R - 50, B - 88, 0.1);
  add('v_wood', R - 102, B - 54, 0.5);
  add('rock3', R - 26, B - 16);
  add('rock2', L + 26, B - 22);
  if (rows >= 8) {
    const ay = T + 280 + lift;
    add('tree3', L + 56, B - 94, 0.2);
    add('v_mine', cx - 105, ay + 39, 0.1);
    add('gold5', cx - 63, ay + 40);
    add('gold4', cx - 9, ay + 65);
    add('gold3', cx - 43, ay + 83);
    add('bush2', L + 150, B - 112, 0.6);
  } else {
    add('bush3', L + 42, B - 26, 0.2);
  }
}

function resize() {
  /* large monitors get bigger pixel art; shorter windows keep their room for the village */
  scale = innerWidth >= 1700 && innerHeight >= 900 ? 1.25 : Math.min(1, Math.max(0.55, innerWidth / 900));
  cv.width = cv.clientWidth; cv.height = cv.clientHeight;
  /* zoom out on short screens so the whole village fits under the title */
  const note = document.querySelector('.title small'), textEnd = note.offsetTop + note.offsetHeight;
  scale = Math.max(0.4, Math.min(scale, (cv.height - textEnd) / 512));
  w = cv.width / scale; h = cv.height / scale;
  const cols = Math.max(4, Math.floor((w - 40) / 64));
  /* keep the castle and towers below the title text */
  const top = Math.floor(textEnd / scale + 110);
  land = { x: (w - cols * 64) / 2, y: top, cols, rows: Math.max(3, Math.floor((h - top - 16) / 64)) };
  raiders = []; spawnIn = 1;
  muster();
  layOut();
}

/* eight blue warriors, each with a post of his own and his own raider, so the fights stay spread out */
function muster() {
  const width = land.cols * 64, bottom = land.y + land.rows * 64 - 40;
  const wide = width >= 900, per = wide ? 8 : 4;
  const front = wide ? bottom : Math.min(bottom, land.y + 560), rise = wide ? 90 : 190;
  heroes = Array.from({ length: 8 }, (_, i) => {
    const x = land.x + width * (i % per + 0.5) / per;
    const y = front - (wide ? i % 2 : Math.floor(i / 4)) * rise;
    return { x, y, homeX: x, homeY: y, goal: { x, y }, swing: -Math.random(), flip: i % 2 > 0, ph: Math.random(), wait: i * 0.4 };
  });
}

function battle(dt) {
  heroes.forEach(k => {
    let r = k.foe;
    if (!r) {
      k.goal = { x: k.homeX, y: k.homeY };
      k.wait -= dt;
      if (k.wait > 0) return;
      /* a new raider shows up beside this post */
      const side = spawned % 2 ? 1 : -1;
      r = k.foe = {
        n: ['red', 'yellow', 'purple', 'black'][spawned++ % 4], hp: 3, fade: 0.01, ph: Math.random(),
        x: Math.max(land.x + 30, Math.min(land.x + land.cols * 64 - 30, k.homeX + side * 140)),
        y: k.homeY + Math.random() * 30 - 15, flip: side > 0,
      };
      raiders.push(r);
    }
    if (r.hp <= 0) { k.foe = null; k.wait = 0.8 + Math.random(); return; }
    r.fade = Math.min(1, r.fade + dt * 2);
    const dx = k.x - r.x, dy = k.y - r.y, d = Math.hypot(dx, dy);
    r.flip = dx < 0;
    if (d > 70) { r.x += dx / d * 35 * dt; r.y += dy / d * 35 * dt; }
    const side = k.x <= r.x ? -1 : 1;
    if (d > 80) k.goal = { x: r.x + side * 64, y: r.y };
    else {
      k.goal = { x: k.x, y: k.y };
      k.flip = r.x < k.x;
      if (k.swing <= -0.35) { k.swing = 0.4; r.hp--; r.x -= side * 14; }
    }
  });
  for (const r of raiders) if (r.hp <= 0) r.fade -= dt * 2;
  raiders = raiders.filter(r => r.hp > 0 || r.fade > 0);
}

/* one warrior's step for this frame, returned as something to draw */
function march(k, dt) {
  const dx = k.goal.x - k.x, dy = k.goal.y - k.y, d = Math.hypot(dx, dy);
  k.swing -= dt;
  let act = k.swing > 0 ? 'warrior_attack' : 'warrior_idle';
  if (d > 4) {
    const step = Math.min(d, 90 * dt);
    k.x += dx / d * step; k.y += dy / d * step; k.flip = dx < 0; act = 'warrior_run';
  }
  return { n: act, x: k.x, y: k.y, ph: k.ph, flip: k.flip, sort: k.y + 10 };
}

function drawSprite(a, t) {
  const i = img[a.n]; if (!i || !i.naturalWidth) return;
  const [fw, fh, frames] = art[a.n];
  const frame = frames > 1 ? Math.floor((t + a.ph) * 10) % frames : 0;
  g.save(); g.translate(a.x, a.y); if (a.flip) g.scale(-1, 1);
  if (a.fade !== undefined) g.globalAlpha = Math.max(0, a.fade);
  g.drawImage(i, frame * fw, 0, fw, fh, -fw / 2, -fh * 0.65, fw, fh);
  g.restore();
}

/* stop drawing once the hero is scrolled away, so the rest of the page stays smooth */
let onScreen = true, ready = false;
new IntersectionObserver(([entry]) => {
  const was = onScreen;
  onScreen = entry.isIntersecting;
  if (ready && onScreen && !was) requestAnimationFrame(draw);
}).observe(cv);

function draw(ms) {
  const t = still ? 0 : ms / 1000, dt = Math.min(0.05, (ms - last) / 1000); last = ms;
  g.setTransform(scale, 0, 0, scale, 0, 0); g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, w, h);
  const { x, y, cols, rows } = land;
  /* clouds drift in the sky, behind the island and everyone on it */
  g.globalAlpha = 0.4;
  [0, 1].forEach(n => g.drawImage(img.cloud, ((t * (14 + n * 9) + n * w * 0.6) % (w + 576)) - 576, n * y * 0.35));
  g.globalAlpha = 1;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++)
    if (!c || !r || c === cols - 1 || r === rows - 1)
      g.drawImage(img.foam, (Math.floor(t * 10) % 16) * 192, 0, 192, 192, x + c * 64 - 64, y + r * 64 - 64, 192, 192);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++)
    g.drawImage(img.tiles, c ? (c === cols - 1 ? 128 : 64) : 0, r ? (r === rows - 1 ? 128 : 64) : 0, 64, 64, x + c * 64, y + r * 64, 64, 64);
  for (const r of tide) {
    const i = img[r.n]; if (!i || !i.naturalWidth) continue;
    const f = still ? 0 : Math.floor((t + r.ph) * 10) % 16;
    g.drawImage(i, f * 64, 0, 64, 64, r.x - 32, r.y - 32, 64, 64);
  }
  if (!still) battle(dt);
  const actors = props.concat(raiders.map(r => ({ ...r, sort: r.y + 10 })), heroes.map(k => march(k, dt)));
  actors.sort((a, b) => a.sort - b.sort);
  for (const a of actors) drawSprite(a, t);
  if (onScreen) requestAnimationFrame(draw);
}

const load = (n, src) => new Promise(done => { const im = new Image(); img[n] = im; im.onload = im.onerror = done; im.src = src; });
Promise.all([
  ...names.map(n => load(n, n + '.png')),
  ...Object.keys(decor).map(n => load(n, 'assets/hero/' + decor[n] + '.png')),
]).then(() => { resize(); addEventListener('resize', () => { resize(); if (!onScreen) draw(last); }); ready = true; requestAnimationFrame(draw); });

