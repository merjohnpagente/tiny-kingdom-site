document.documentElement.classList.add('js');
const cv = document.getElementById('world'), g = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = {};
const names = ['warrior_idle', 'warrior_run', 'warrior_attack', 'castle', 'tower', 'sheep', 'tree', 'cloud', 'tiles', 'foam'];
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
  warrior_idle: [192, 192, 8, 10], warrior_run: [192, 192, 8, 10], warrior_attack: [192, 192, 8, 10],
};
let w, h, scale, land, hero, goal, swing = 0, last = 0, props = [], tide = [];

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
  w = cv.width / scale; h = cv.height / scale;
  const cols = Math.max(4, Math.floor((w - 40) / 64));
  land = { x: (w - cols * 64) / 2, y: Math.floor(h * 0.54), cols, rows: Math.max(3, Math.floor(h * 0.42 / 64)) };
  hero = { x: w / 2, y: land.y + land.rows * 64 - 40, flip: false };
  goal = { ...hero };
  layOut();
}

function drawSprite(a, t) {
  const i = img[a.n]; if (!i || !i.naturalWidth) return;
  const [fw, fh, frames] = art[a.n];
  const frame = frames > 1 ? Math.floor((t + a.ph) * 10) % frames : 0;
  g.save(); g.translate(a.x, a.y); if (a.flip) g.scale(-1, 1);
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
  const dx = goal.x - hero.x, dy = goal.y - hero.y, d = Math.hypot(dx, dy);
  swing -= dt;
  let act = swing > 0 ? 'warrior_attack' : 'warrior_idle';
  if (d > 4) {
    const step = Math.min(d, 220 * dt);
    hero.x += dx / d * step; hero.y += dy / d * step; hero.flip = dx < 0; act = 'warrior_run';
    if (step === d) swing = 0.4;
  }
  const actors = props.concat([{ n: act, x: hero.x, y: hero.y, ph: 0, flip: hero.flip, sort: hero.y + 10 }]);
  actors.sort((a, b) => a.sort - b.sort);
  for (const a of actors) drawSprite(a, t);
  g.globalAlpha = 0.55;
  [0, 1].forEach(n => g.drawImage(img.cloud, ((t * (14 + n * 9) + n * w * 0.6) % (w + 576)) - 576, n * h * 0.22));
  g.globalAlpha = 1;
  if (onScreen) requestAnimationFrame(draw);
}

cv.addEventListener('pointerdown', e => {
  const b = cv.getBoundingClientRect();
  goal = {
    x: Math.max(land.x + 30, Math.min(land.x + land.cols * 64 - 30, (e.clientX - b.left) / scale)),
    y: Math.max(land.y + 40, Math.min(land.y + land.rows * 64 - 20, (e.clientY - b.top) / scale)),
  };
});

const load = (n, src) => new Promise(done => { const im = new Image(); img[n] = im; im.onload = im.onerror = done; im.src = src; });
Promise.all([
  ...names.map(n => load(n, n + '.png')),
  ...Object.keys(decor).map(n => load(n, 'assets/hero/' + decor[n] + '.png')),
]).then(() => { resize(); addEventListener('resize', () => { resize(); if (!onScreen) draw(last); }); ready = true; requestAnimationFrame(draw); });

/* ---------- The Five Banners: chapter atlas ---------- */
(() => {
  const root = document.documentElement;

  const tabs = Array.from(document.querySelectorAll('.chapter-tab'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = Math.max(0, tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true'));

  if (tabs.length) {
    const rail = tabs[0].parentElement;
    const reveal = i => {
      if (rail.scrollWidth <= rail.clientWidth + 1) return;
      const box = rail.getBoundingClientRect(), tab = tabs[i].getBoundingClientRect();
      const left = rail.scrollLeft + (tab.left - box.left) - (box.width - tab.width) / 2;
      rail.scrollTo({ left: Math.max(0, left), behavior: calm ? 'auto' : 'smooth' });
    };
    const activate = (next, moveFocus) => {
      if (next === current) return;
      tabs.forEach((tab, i) => {
        const on = i === next;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      current = next;
      if (moveFocus) tabs[next].focus();
      reveal(next);
    };

    tabs.forEach((tab, i) => {
      const on = i === current;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;

      tab.addEventListener('click', () => activate(i, false));
      tab.addEventListener('keydown', event => {
        let next = null;
        if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        activate(next, true);
      });
    });
  }

  /* map zoom dialog */
  const zoom = document.getElementById('map-zoom');
  if (zoom && typeof zoom.showModal === 'function') {
    const zoomImg = zoom.querySelector('.zoom-body img');
    const zoomTitle = zoom.querySelector('#zoom-title');
    const zoomNote = zoom.querySelector('.zoom-note');
    const closeZoom = () => { if (zoom.open) zoom.close(); };

    document.addEventListener('click', event => {
      const opener = event.target.closest && event.target.closest('[data-zoom]');
      if (opener) {
        const panel = opener.closest('.chapter');
        const map = panel && panel.querySelector('.map-frame img');
        if (!map) return;
        zoomImg.src = map.currentSrc || map.src;
        zoomImg.alt = map.alt;
        zoomTitle.textContent = panel.dataset.region || '';
        zoomNote.textContent = panel.dataset.chapter || '';
        zoom.style.setProperty('--water', panel.dataset.water || '#23303f');
        zoom.showModal();
        root.classList.add('zoom-open');
        return;
      }
      if (event.target === zoom || (event.target.closest && event.target.closest('[data-zoom-close]'))) closeZoom();
    });
    zoom.addEventListener('close', () => root.classList.remove('zoom-open'));
  } else {
    root.classList.add('no-zoom');
  }

  /* warm the other chapter maps once the page has settled */
  const warm = () => {
    const conn = navigator.connection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;
    panels.forEach(panel => {
      const map = panel.querySelector('.map-frame img');
      const src = map && map.getAttribute('src');
      if (src) new Image().src = src;
    });
  };
  addEventListener('load', () => setTimeout(warm, 700), { once: true });
})();
