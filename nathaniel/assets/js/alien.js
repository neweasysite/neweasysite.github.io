// Kamil's special game (v2.7.49, tuned in v2.7.50): a real little winter town —
// streets, houses, gardens, people, cars — invaded by UFOs.
// Nathaniel, a machine gun, 40 aliens, €20 the first time only.
// v2.7.54: a health bar that drains slowly under alien zaps (he
// CAN lose), every next victory needs 20 more aliens (40, 60,
// 80...), and repeat victories pay no euros — Kamil just says
// he defeated the aliens again, so there is no farming.
// separate controls; the Christmas game waits exactly as left.
// v2.7.55 audit: moving cars are solid for EVERYONE (aliens and
// civilians used to walk under them, spawns could land inside
// one, bullets flew through); big aliens shove parked cars
// around; traffic brakes smoothly for people, parked cars and
// each other and can never overlap any of them; a UFO sometimes
// abducts a driving car into space and later parachutes it
// back; five people are trapped at building doors — stand by a
// glowing door to rescue them (+15 health, no euros to farm).
(function (global) {
  'use strict';

  const W = 3120, H = 2140;
  const BASE_GOAL = 40, GOAL_STEP = 20, REWARD = 20;
  const MAX_HEALTH = 100, ZAP_DAMAGE = 4; // slow drain: 25 zaps to fall
  const V_ROADS = [480, 1200, 1920, 2640];
  const H_ROADS = [420, 1040, 1660];
  const ROAD_W = 190, ROAD_H = 180;
  const BLOCK_X = [[70, 360], [600, 1080], [1320, 1800], [2040, 2520], [2760, 3050]];
  const BLOCK_Y = [[70, 305], [535, 925], [1155, 1545], [1775, 2070]];
  const SPAWN = { x: 1560, y: 1040 };
  // v2.7.50: the gun is kid-sized now — big enough to read as a
  // machine gun, small enough that Nathaniel stays visible.
  const GUN_SCALE = 0.76;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const TAU = Math.PI * 2;
  function wrapAng(a) { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; }
  function turnToward(cur, target, maxStep) {
    const d = wrapAng(target - cur);
    return cur + clamp(d, -maxStep, maxStep);
  }
  function dirOf(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return Math.abs(c) > Math.abs(s) ? (c > 0 ? 'right' : 'left') : (s > 0 ? 'down' : 'up');
  }
  function hash01(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }

  // Eight alien kinds. Every one is drawn in all four directions
  // (front face / back of head / both profiles) in _drawAlien.
  const ALIEN_TYPES = [
    { id: 'classic', name: 'Classic Grey', body: '#8fd18b', dark: '#4d8a52', eye: '#101820', hp: 3, speed: 82, r: 16, scale: 1.0 },
    { id: 'cyclops', name: 'Purple Cyclops', body: '#b388ff', dark: '#6d3fc4', eye: '#ffe680', hp: 4, speed: 74, r: 17, scale: 1.05 },
    { id: 'triple', name: 'Orange Triple-Eye', body: '#ffb26b', dark: '#c46a1e', eye: '#26303a', hp: 3, speed: 96, r: 15, scale: 0.95, zigzag: true },
    { id: 'robot', name: 'Blue Robot', body: '#7cc4e8', dark: '#2e5fa3', eye: '#ff4d6d', hp: 6, speed: 62, r: 18, scale: 1.08 },
    { id: 'tentacle', name: 'Pink Tentacle', body: '#ff9ec9', dark: '#c94f86', eye: '#26303a', hp: 4, speed: 88, r: 16, scale: 1.0, zigzag: true },
    { id: 'antenna', name: 'Tall Antenna', body: '#c6e86b', dark: '#7a9a2e', eye: '#26303a', hp: 2, speed: 118, r: 14, scale: 1.02, dasher: true },
    { id: 'crab', name: 'Red Crab', body: '#ff7a6b', dark: '#b83227', eye: '#fff3d6', hp: 7, speed: 58, r: 20, scale: 1.14 },
    { id: 'squid', name: 'Teal Squid', body: '#5fd4c4', dark: '#1e7a6e', eye: '#102a28', hp: 5, speed: 92, r: 16, scale: 1.03, dasher: true },
  ];

  const HOUSE_PALETTES = [
    { wall: '#f2d5b8', roof: '#8c3b2e', door: '#5e3a1b', trim: '#fff8eb' },
    { wall: '#dbe8f5', roof: '#37474f', door: '#2e5fa3', trim: '#ffffff' },
    { wall: '#f5e6a8', roof: '#6d4034', door: '#8c1d24', trim: '#fff8eb' },
    { wall: '#e8d5f2', roof: '#4a3a6b', door: '#37474f', trim: '#ffffff' },
    { wall: '#d9ecd2', roof: '#2e5c3a', door: '#6e4326', trim: '#fff8eb' },
    { wall: '#f7c9c9', roof: '#7a2e35', door: '#26303a', trim: '#ffffff' },
    { wall: '#e6e0d4', roof: '#5a4632', door: '#1d7a46', trim: '#fff8eb' },
    { wall: '#cfe3e8', roof: '#8a5a2e', door: '#8c3b2e', trim: '#ffffff' },
  ];
  const CIVILIAN_PALETTES = [
    { coat: '#d9383a', hat: '#f2c94c', skin: '#f2c49b', hair: '#4a2c14', pants: '#2c3e58' },
    { coat: '#2e5fa3', hat: '#ffffff', skin: '#8a5a3b', hair: '#120d0a', pants: '#37474f' },
    { coat: '#27ae60', hat: '#d9383a', skin: '#f7d7b5', hair: '#6e3a12', pants: '#3a2d36' },
    { coat: '#ff7ab8', hat: '#36c5f0', skin: '#c98a5e', hair: '#1c1410', pants: '#7a1f4d' },
    { coat: '#7d3ff2', hat: '#f2c94c', skin: '#f2c49b', hair: '#b3541e', pants: '#26303a' },
    { coat: '#e67e22', hat: '#2e5fa3', skin: '#8a5a3b', hair: '#26303a', pants: '#4a3a28' },
    { coat: '#00a8a8', hat: '#ff7ab8', skin: '#f7d7b5', hair: '#e8c85a', pants: '#134e4a' },
    { coat: '#f2c94c', hat: '#27ae60', skin: '#c98a5e', hair: '#3a2a18', pants: '#5a4632' },
  ];

  function buildTown() {
    const houses = [], specials = [], trees = [], lamps = [], parkedCars = [], fences = [], gardens = [];
    let seed = 1;
    const rnd = () => hash01(seed++ * 17.31);
    for (let by = 0; by < BLOCK_Y.length; by++) {
      for (let bx = 0; bx < BLOCK_X.length; bx++) {
        const [x0, x1] = BLOCK_X[bx], [y0, y1] = BLOCK_Y[by];
        const bw = x1 - x0, bh = y1 - y0;
        if (bx === 2 && by === 1) continue; // town park + hall (below)
        if (bx === 1 && by === 2) {
          specials.push({ kind: 'shop', label: '🛒 SHOP', x: x0 + 70, y: y0 + 80, w: 340, h: 190, wall: '#f5e6a8', roof: '#2e5fa3', door: '#26303a' });
          gardens.push({ x: x0 + 8, y: y0 + 8, w: bw - 16, h: bh - 16, kind: 'plaza' });
          continue;
        }
        if (bx === 3 && by === 1) {
          specials.push({ kind: 'school', label: '🏫 SCHOOL', x: x0 + 60, y: y0 + 70, w: 360, h: 200, wall: '#f2d5b8', roof: '#8c1d24', door: '#5e3a1b' });
          gardens.push({ x: x0 + 8, y: y0 + 8, w: bw - 16, h: bh - 16, kind: 'playground' });
          continue;
        }
        if (bx === 3 && by === 2) {
          specials.push({ kind: 'bakery', label: '🥐 BAKERY', x: x0 + 70, y: y0 + 90, w: 340, h: 190, wall: '#f7c9c9', roof: '#6d4034', door: '#8c3b2e' });
          gardens.push({ x: x0 + 8, y: y0 + 8, w: bw - 16, h: bh - 16, kind: 'plaza' });
          continue;
        }
        if (bx === 0 && by === 2) {
          specials.push({ kind: 'church', label: '⛪ CHURCH', x: x0 + 45, y: y0 + 70, w: 200, h: 250, wall: '#e6e0d4', roof: '#37474f', door: '#5e3a1b' });
          gardens.push({ x: x0 + 8, y: y0 + 8, w: bw - 16, h: bh - 16, kind: 'garden' });
          continue;
        }
        const cols = bw > 400 ? 2 : 1;
        const rows = bh > 330 ? 2 : 1;
        const pw = bw / cols, ph = bh / rows;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const px = x0 + c * pw, py = y0 + r * ph;
          const hw = Math.min(178, pw - 72), hh = Math.min(124, ph - 74);
          const hx = px + (pw - hw) / 2, hy = py + (ph - hh) / 2 - 8;
          const frontSouth = (by + r) % 2 === 0;
          const house = {
            x: hx, y: hy, w: hw, h: hh,
            plot: { x: px + 7, y: py + 7, w: pw - 14, h: ph - 14 },
            pal: HOUSE_PALETTES[Math.floor(rnd() * HOUSE_PALETTES.length)],
            roofStyle: Math.floor(rnd() * 3),
            frontSouth,
            chimneyX: hx + hw * (0.22 + rnd() * 0.5),
            lights: rnd() > 0.35,
            snowman: rnd() > 0.72,
            seed: seed,
          };
          houses.push(house);
          gardens.push({ ...house.plot, kind: 'garden', house });
          // garden fence with a gate gap on the street side
          const f = house.plot, gateW = 54;
          const gateCx = hx + hw / 2;
          const fy = frontSouth ? f.y + f.h : f.y;
          fences.push({ x: f.x, y: f.y, w: f.w, h: 6 });
          fences.push({ x: f.x, y: f.y + f.h - 6, w: f.w, h: 6 });
          fences.push({ x: f.x, y: f.y, w: 6, h: f.h });
          fences.push({ x: f.x + f.w - 6, y: f.y, w: 6, h: f.h });
          // cut the gate by replacing the street-side fence with two runs
          const sideIdx = frontSouth ? fences.length - 3 : fences.length - 4;
          const side = fences[sideIdx];
          fences.splice(sideIdx, 1,
            { x: side.x, y: side.y, w: Math.max(0, gateCx - gateW / 2 - side.x), h: 6 },
            { x: gateCx + gateW / 2, y: side.y, w: Math.max(0, side.x + side.w - (gateCx + gateW / 2)), h: 6 });
          house.gate = { x: gateCx, y: fy };
          // a tree or two per garden, clear of the house and gate path
          const corners = [
            { x: px + 36, y: py + 40 }, { x: px + pw - 36, y: py + 40 },
            { x: px + 36, y: py + ph - 36 }, { x: px + pw - 36, y: py + ph - 36 },
          ].filter((c) => Math.abs(c.x - gateCx) > 52);
          const nTrees = 1 + (rnd() > 0.45 ? 1 : 0);
          for (let i = 0; i < nTrees && corners.length; i++) {
            const c = corners.splice(Math.floor(rnd() * corners.length), 1)[0];
            trees.push({ x: c.x, y: c.y, r: 13, pine: rnd() > 0.45, s: 0.85 + rnd() * 0.45, seed: seed });
          }
        }
      }
    }
    // town hall in the park block
    specials.push({ kind: 'hall', label: '🏛️ TOWN HALL', x: 1390, y: 575, w: 340, h: 170, wall: '#e6e0d4', roof: '#2e5c3a', door: '#5e3a1b' });
    gardens.push({ x: 1328, y: 543, w: 464, h: 374, kind: 'park' });
    for (const [tx, ty] of [[1380, 800], [1740, 800], [1380, 900], [1740, 900], [1450, 610], [1670, 610]])
      trees.push({ x: tx, y: ty, r: 14, pine: true, s: 1.05, seed: seed++ });
    // street lamps along every road
    for (const x of V_ROADS) for (let y = 180; y < H - 120; y += 300) {
      if (H_ROADS.some((hy) => Math.abs(hy - y) < 130)) continue;
      lamps.push({ x: x - ROAD_W / 2 - 16, y });
      lamps.push({ x: x + ROAD_W / 2 + 16, y: y + 150 });
    }
    for (const y of H_ROADS) for (let x = 220; x < W - 160; x += 340) {
      if (V_ROADS.some((vx) => Math.abs(vx - x) < 150)) continue;
      lamps.push({ x, y: y - ROAD_H / 2 - 16 });
    }
    // Parked cars tucked right out to the kerbs (v2.7.50): their
    // outer flank sits on the pavement edge, so the whole body
    // clears the traffic lanes — a moving car passes with daylight
    // between the two instead of overlapping the parked one.
    // Collision boxes match the drawn 100x46 body exactly.
    const carCols = ['#d9383a', '#2e5fa3', '#f2c94c', '#27ae60', '#e6e0d4', '#7d3ff2', '#37474f', '#e67e22'];
    let ci = 0;
    for (const x of V_ROADS) for (let y = 250; y < H - 220; y += 430) {
      if (H_ROADS.some((hy) => Math.abs(hy - y) < 210)) continue;
      parkedCars.push({ x: x - ROAD_W / 2 + 9, y, w: 46, h: 100, ang: Math.PI / 2, col: carCols[ci++ % carCols.length] });
      parkedCars.push({ x: x + ROAD_W / 2 - 9, y: y + 180, w: 46, h: 100, ang: -Math.PI / 2, col: carCols[ci++ % carCols.length] });
    }
    for (const y of H_ROADS) for (let x = 300; x < W - 260; x += 520) {
      if (V_ROADS.some((vx) => Math.abs(vx - x) < 230)) continue;
      parkedCars.push({ x, y: y - ROAD_H / 2 + 8, w: 100, h: 46, ang: 0, col: carCols[ci++ % carCols.length] });
    }
    return { houses, specials, trees, lamps, parkedCars, fences, gardens };
  }

  class AlienTown {
    constructor(audio) {
      this.audio = audio;
      this.active = false;
      this.town = buildTown();
      this.onVictory = null;  // {first, reward, goal, wins} at the last alien
      this.onDefeat = null;   // health hit zero
      this.onKill = null;     // every alien beaten (lifetime total)
      this.onFinished = null; // celebration/defeat over -> back to Kamil
      this.wins = 0;          // completed invasions, set from the save
      this.reset();
    }
    goalForWins(wins) { return BASE_GOAL + GOAL_STEP * Math.max(0, wins | 0); }
    reset() {
      this.started = false;
      this.completed = false;
      this.defeated = false;
      this.defeatT = 0;
      this.hurtT = 0;
      this.health = MAX_HEALTH;
      this.maxHealth = MAX_HEALTH;
      this.goal = this.goalForWins(this.wins);
      this.totalToSpawn = this.goal + 20; // spare aliens in reserve
      this.rewarded = this.wins > 0; // €20 already claimed on win #1
      this.time = 0;
      this.kills = 0;
      this.spawned = 0;
      this.wave = 0;
      this.ufoTimer = 0.7;
      this.celebrateT = 0;
      this.shake = 0;
      this.bannerT = 0;
      this.p = { x: SPAWN.x, y: SPAWN.y, r: 15, facing: -Math.PI / 2, aim: -Math.PI / 2, walk: 0, vx: 0, vy: 0, invuln: 0, recoil: 0 };
      this.cam = { x: SPAWN.x, y: SPAWN.y };
      this.aliens = [];
      this.bullets = [];
      this.particles = [];
      this.texts = [];
      this.ufos = [];
      this.abductT = 18; // first car abduction ~18 s in (if in sight)
      this.abductions = 0;
      this.pushes = 0;
      // v2.7.55: parked cars are live objects now — big aliens
      // shove them around the town (home = where they started).
      this.parkedCars = this.town.parkedCars.map((c) => ({
        ...c, homeX: c.x, homeY: c.y, pushT: 0, wobble: 0, honkCd: 0, textCd: 0,
      }));
      this.fireCd = 0;
      this.muzzleT = 0;
      this.lastShotAt = -9;
      this.shotsFired = 0;
      this.hits = 0;
      // moving traffic: loops around four blocks, right-hand lanes
      this.cars = [
        { x0: V_ROADS[0] + 30, y0: H_ROADS[0] - 28, x1: V_ROADS[1] - 30, y1: H_ROADS[1] + 28, s: 0, speed: 118, col: '#d9383a', honkCd: 0 },
        { x0: V_ROADS[1] + 30, y0: H_ROADS[1] - 28, x1: V_ROADS[2] - 30, y1: H_ROADS[2] + 28, s: 900, speed: 104, col: '#2e5fa3', honkCd: 0 },
        { x0: V_ROADS[2] + 30, y0: H_ROADS[0] - 28, x1: V_ROADS[3] - 30, y1: H_ROADS[1] + 28, s: 500, speed: 126, col: '#f2c94c', honkCd: 0 },
        { x0: V_ROADS[0] + 30, y0: H_ROADS[1] - 28, x1: V_ROADS[1] - 30, y1: H_ROADS[2] + 28, s: 1500, speed: 98, col: '#27ae60', honkCd: 0 },
        { x0: V_ROADS[1] + 30, y0: H_ROADS[0] - 28, x1: V_ROADS[2] - 30, y1: H_ROADS[1] + 28, s: 1900, speed: 112, col: '#e6e0d4', honkCd: 0 },
      ];
      for (const car of this.cars) {
        car.state = 'drive'; car.cur = car.speed; car.stoppedT = 0;
        car.liftH = 0; car.spin = 0; car.returnT = 0; car.reverseT = 0; car.bounceT = 0;
      }
      for (const car of this.cars) this._placeCar(car);
      // v2.7.55: five trapped people at building doors. Stand on
      // the glowing ring to let them out (+15 health each).
      this.rescues = this.town.specials.map((sp, i) => {
        const doorX = sp.x + sp.w / 2, doorY = sp.y + sp.h;
        let stand = { x: doorX, y: doorY + 40 };
        for (const [ox, oy] of [[0, 40], [96, 40], [-96, 40], [0, 78], [120, 70], [-120, 70]]) {
          if (this.free(doorX + ox, doorY + oy, 16)) { stand = { x: doorX + ox, y: doorY + oy }; break; }
        }
        return {
          id: sp.kind, label: sp.label, x: doorX, y: doorY,
          sx: stand.x, sy: stand.y, state: 'trapped', progress: 0,
          guardSpawned: false, kid: sp.kind === 'school' || i === 3,
          pal: CIVILIAN_PALETTES[(i * 3 + 1) % CIVILIAN_PALETTES.length],
          r: sp.kind === 'school' ? 11 : 14, seed: 40 + i,
        };
      });
      this.rescued = 0;
      this.rescuees = [];
      this.civilians = [];
      const spots = [];
      for (const x of V_ROADS) for (const y of H_ROADS) spots.push({ x: x + 130, y: y + 120 });
      for (let i = 0; i < 28; i++) {
        const base = spots[i % spots.length];
        const kid = i % 3 === 2;
        this.civilians.push({
          x: clamp(base.x + (hash01(i * 3.7) - 0.5) * 420, 70, W - 70),
          y: clamp(base.y + (hash01(i * 9.1) - 0.5) * 360, 70, H - 70),
          r: kid ? 11 : 14, kid, pal: CIVILIAN_PALETTES[i % CIVILIAN_PALETTES.length],
          ang: hash01(i * 5.3) * TAU, walk: hash01(i * 7.7) * 6, vx: 0, vy: 0,
          state: 'wander', tx: 0, ty: 0, goalT: hash01(i * 2.9) * 3,
          bubble: '', bubbleT: 0, panicT: 0, seed: i,
        });
        const c = this.civilians[i];
        if (!this._solidFree(c.x, c.y, c.r)) { c.x = SPAWN.x + (i % 7 - 3) * 90; c.y = SPAWN.y + 150 + Math.floor(i / 7) * 70; }
        c.tx = c.x; c.ty = c.y;
      }
      this.flakes = Array.from({ length: 70 }, (_, i) => ({
        x: hash01(i * 3.1) * W, y: hash01(i * 7.9) * H,
        v: 26 + hash01(i * 5.5) * 36, r: 1 + hash01(i * 9.3) * 2.2, ph: hash01(i * 4.4) * TAU,
      }));
    }
    enter() {
      if (this.completed || this.defeated || !this.started) this.reset();
      this.active = true;
      this.started = true;
      this.bannerT = this.kills > 0 ? 0 : 4.2;
      if (this.kills === 0 && this.rescued < this.rescues.length)
        this.texts.push({ x: this.p.x, y: this.p.y - 64, t: '🆘 Rescue people at glowing doors!', c: '#ffd6e8', life: 3.4, maxLife: 3.4 });
      this.cam.x = this.p.x; this.cam.y = this.p.y;
    }
    exit() { this.active = false; }

    // ---------- collision ----------
    _rectHit(x, y, r, rect) {
      const nx = clamp(x, rect.x, rect.x + rect.w), ny = clamp(y, rect.y, rect.y + rect.h);
      return (x - nx) ** 2 + (y - ny) ** 2 < r * r;
    }
    free(x, y, r) {
      if (x < 36 + r || y < 36 + r || x > W - 36 - r || y > H - 36 - r) return false;
      const t = this.town;
      for (const h of t.houses) if (this._rectHit(x, y, r, h)) return false;
      for (const s of t.specials) if (this._rectHit(x, y, r, s)) return false;
      for (const f of t.fences) if (f.w > 0 && this._rectHit(x, y, r, f)) return false;
      for (const tr of t.trees) if (Math.hypot(x - tr.x, y - tr.y) < tr.r + r) return false;
      for (const c of (this.parkedCars || t.parkedCars)) {
        if (this._rectHit(x, y, r, { x: c.x - c.w / 2, y: c.y - c.h / 2, w: c.w, h: c.h })) return false;
      }
      if (Math.hypot(x - 1560, y - 838) < 52 + r) return false; // park fountain
      if (Math.hypot(x - 1405, y - 815) < 24 + r) return false; // big Christmas tree
      return true;
    }
    los(x1, y1, x2, y2) {
      const d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(d / 16));
      for (let i = 1; i < n; i++) {
        const t = i / n;
        if (!this._solidFree(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 3)) return false;
      }
      return true;
    }
    // v2.7.51: moving cars are solid for Nathaniel. v2.7.55 audit:
    // they are solid for EVERYONE now — aliens and civilians used
    // to walk straight under the traffic, UFO drops could land
    // inside a car and bullets flew through bodies. The collision
    // box is the drawn 100x46 body, turned with the car (traffic
    // only ever drives axis-aligned around its block, so the box
    // is exact). A car being abducted / parachuting high above
    // the street is not solid; it becomes solid again as it lands.
    _carRect(car) {
      const vertical = Math.abs(Math.sin(car.ang)) > 0.5;
      const w = vertical ? 46 : 100, h = vertical ? 100 : 46;
      return { x: car.x - w / 2, y: car.y - h / 2, w, h };
    }
    _carSolid(car) {
      return car.state === 'drive' || car.state === 'reverse' ||
        (car.state === 'parachute' && car.liftH < 42);
    }
    _carHitAt(x, y, r) {
      for (const car of this.cars || []) {
        if (!this._carSolid(car)) continue;
        if (Math.abs(x - car.x) > 90 || Math.abs(y - car.y) > 90) continue;
        if (this._rectHit(x, y, r, this._carRect(car))) return car;
      }
      return null;
    }
    _parkedHitAt(x, y, r) {
      for (const c of this.parkedCars || []) {
        if (Math.abs(x - c.x) > 90 || Math.abs(y - c.y) > 90) continue;
        if (this._rectHit(x, y, r, { x: c.x - c.w / 2, y: c.y - c.h / 2, w: c.w, h: c.h })) return c;
      }
      return null;
    }
    _rectsOverlap(a, b, pad) {
      pad = pad || 0;
      return a.x - pad < b.x + b.w && b.x - pad < a.x + a.w &&
        a.y - pad < b.y + b.h && b.y - pad < a.y + a.h;
    }
    // May a parked-car body sit at this rect? Never inside a
    // building/fence/tree, never on a person/alien/Nathaniel,
    // never overlapping another car, never sealing a rescue door.
    _parkedRectFree(rect, self, pusher) {
      if (rect.x < 30 || rect.y < 30 || rect.x + rect.w > W - 30 || rect.y + rect.h > H - 30) return false;
      const t = this.town;
      for (const h of t.houses) if (this._rectsOverlap(rect, h, 2)) return false;
      for (const sp of t.specials) if (this._rectsOverlap(rect, sp, 2)) return false;
      for (const f of t.fences) if (f.w > 0 && this._rectsOverlap(rect, f, 1)) return false;
      for (const tr of t.trees)
        if (this._rectHit(tr.x, tr.y, tr.r + 2, rect)) return false;
      if (this._rectHit(1560, 838, 54, rect)) return false;
      if (this._rectHit(1405, 815, 26, rect)) return false;
      for (const c of this.parkedCars || [])
        if (c !== self && this._rectsOverlap(rect, { x: c.x - c.w / 2, y: c.y - c.h / 2, w: c.w, h: c.h }, 3)) return false;
      for (const car of this.cars || [])
        if (this._carSolid(car) && this._rectsOverlap(rect, this._carRect(car), 3)) return false;
      const ents = [this.p, ...(this.aliens || []), ...(this.civilians || []), ...(this.rescuees || [])];
      for (const e of ents) {
        if (!e || e === pusher) continue;
        if (this._rectHit(e.x, e.y, (e.r || 14) - 2, rect)) return false;
      }
      for (const r of this.rescues || [])
        if (r.state === 'trapped' && this._rectHit(r.sx, r.sy, 36, rect)) return false;
      return true;
    }
    // v2.7.55: a big alien walking into a parked car SHOVES it
    // (axis-snapped slide, snow spray, wobble, the odd honk)
    // instead of phasing under it. The car stops dead against
    // walls, people and other cars — it can block a lane and
    // cause a honking traffic jam, which is the joke.
    _tryPushParked(ent, dx, dy) {
      if (ent.typeIdx === undefined) return false; // aliens only
      const car = this._parkedHitAt(ent.x + dx, ent.y + dy, ent.r) ||
        this._parkedHitAt(ent.x + dx * 2.2, ent.y + dy * 2.2, ent.r);
      if (!car) return false;
      const horiz = Math.abs(dx) >= Math.abs(dy);
      const step = Math.min(Math.abs(horiz ? dx : dy) * 0.46, 3.2);
      if (step < 0.05) return false;
      const nx = car.x + (horiz ? Math.sign(dx) * step : 0);
      const ny = car.y + (horiz ? 0 : Math.sign(dy) * step);
      if (Math.hypot(nx - car.homeX, ny - car.homeY) > 175) return false;
      const rect = { x: nx - car.w / 2, y: ny - car.h / 2, w: car.w, h: car.h };
      if (!this._parkedRectFree(rect, car, ent)) {
        car.wobble = Math.min(1, (car.wobble || 0) + 0.3);
        return false;
      }
      car.x = nx; car.y = ny;
      car.pushT = 0.3; car.wobble = Math.min(1, (car.wobble || 0) + 0.55);
      this.pushes++;
      if (Math.random() < 0.35)
        this.particles.push({ x: car.x + (Math.random() - 0.5) * car.w, y: car.y + car.h / 2 - 4,
          vx: (Math.random() - 0.5) * 60, vy: -26 - Math.random() * 40,
          life: 0.5, maxLife: 0.5, c: '#ffffff', size: 2.6, grav: 260 });
      if (car.textCd <= 0) {
        car.textCd = 5;
        this.texts.push({ x: car.x, y: car.y - 44, t: '💪 PUSH! 🚗', c: '#ffe680', life: 0.9, maxLife: 0.9 });
        if (this.audio && this.audio.sfxCoin) this.audio.sfxCoin(false);
      }
      return true;
    }
    // How deep a point sits inside a car body (expanded by r):
    // 0 outside, otherwise the distance to the nearest way out.
    _carPenetration(x, y, r) {
      let depth = 0;
      for (const car of this.cars || []) {
        if (!this._carSolid(car)) continue;
        const b = this._carRect(car);
        const ex0 = b.x - r, ex1 = b.x + b.w + r;
        const ey0 = b.y - r, ey1 = b.y + b.h + r;
        if (x > ex0 && x < ex1 && y > ey0 && y < ey1)
          depth = Math.max(depth, Math.min(x - ex0, ex1 - x, y - ey0, ey1 - y));
      }
      return depth;
    }
    _solidFree(x, y, r) {
      return this.free(x, y, r) && !this._carHitAt(x, y, r);
    }
    _freePlayer(x, y, r) { return this._solidFree(x, y, r); }
    // A car turning a corner sweeps its body sideways in one frame
    // and can land on Nathaniel standing at the kerb; a restored
    // save can also put him where a car now is. Either way he is
    // pushed out to the nearest side of the body — never left
    // inside it, never teleported across the street.
    _resolveCarOverlapEnt(p) {
      if (!p || !this._carHitAt(p.x, p.y, p.r)) return false;
      const car = this._carHitAt(p.x, p.y, p.r);
      const b = this._carRect(car);
      const candidates = [
        { x: b.x - p.r - 1, y: p.y }, { x: b.x + b.w + p.r + 1, y: p.y },
        { x: p.x, y: b.y - p.r - 1 }, { x: p.x, y: b.y + b.h + p.r + 1 },
      ].sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y));
      for (const c of candidates) {
        if (this._solidFree(c.x, c.y, p.r)) { p.x = c.x; p.y = c.y; return true; }
      }
      p.x = candidates[0].x; p.y = candidates[0].y;
      return true;
    }
    _resolveCarOverlap() { return this._resolveCarOverlapEnt(this.p); }
    _move(ent, dx, dy) {
      // v2.7.55: one solid world for player, aliens, civilians
      // and rescuees — axis-separated slide along every body;
      // an alien whose step is blocked by a parked car shoves
      // it instead. Starting inside a moving car (corner sweep,
      // restored save) always allows a step toward the outside.
      const step = (nx, ny) => this._solidFree(nx, ny, ent.r) ||
        (this.free(nx, ny, ent.r) &&
          this._carPenetration(nx, ny, ent.r) < this._carPenetration(ent.x, ent.y, ent.r));
      if (step(ent.x + dx, ent.y)) ent.x += dx;
      else if (dx) this._tryPushParked(ent, dx, 0);
      if (step(ent.x, ent.y + dy)) ent.y += dy;
      else if (dy) this._tryPushParked(ent, 0, dy);
    }
    _steer(ent, desired, speed, dt, turnRate) {
      // pick the clearest heading near the desired one (whiskers),
      // turn toward it with inertia, then move axis-separated.
      let best = desired, bestScore = -1e9;
      for (const off of [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.0, -2.0]) {
        const a = desired + off;
        const ahead = this._solidFree(ent.x + Math.cos(a) * 40, ent.y + Math.sin(a) * 40, ent.r) ? 1 : 0;
        const ahead2 = this._solidFree(ent.x + Math.cos(a) * 74, ent.y + Math.sin(a) * 74, ent.r) ? 1 : 0;
        const score = ahead * 3 + ahead2 * 2 - Math.abs(off) * 1.15;
        if (score > bestScore) { bestScore = score; best = a; }
      }
      ent.ang = turnToward(ent.ang == null ? desired : ent.ang, best, (turnRate || 3.4) * dt);
      const vx = Math.cos(ent.ang) * speed, vy = Math.sin(ent.ang) * speed;
      const ox = ent.x, oy = ent.y;
      this._move(ent, vx * dt, vy * dt);
      ent.vx = dt > 0 ? (ent.x - ox) / dt : 0;
      ent.vy = dt > 0 ? (ent.y - oy) / dt : 0;
      return Math.hypot(ent.x - ox, ent.y - oy);
    }

    // ---------- spawning: UFOs drop the invasion ----------
    _spawnPointNearPlayer() {
      for (let i = 0; i < 24; i++) {
        const ang = Math.random() * TAU;
        const d = 430 + Math.random() * 420;
        const x = clamp(this.p.x + Math.cos(ang) * d, 90, W - 90);
        const y = clamp(this.p.y + Math.sin(ang) * d, 90, H - 90);
        if (this._solidFree(x, y, 20)) return { x, y };
      }
      for (const x of V_ROADS) for (const y of H_ROADS)
        if (this._solidFree(x, y, 20)) return { x, y };
      return { x: SPAWN.x + 160, y: SPAWN.y };
    }
    _launchUfo() {
      if (this.spawned >= this.totalToSpawn || this.completed || this.defeated) return false;
      const drop = this._spawnPointNearPlayer();
      const fromLeft = Math.random() < 0.5;
      const count = Math.min(this.totalToSpawn - this.spawned, 4 + Math.floor(Math.random() * 4) + (this.wave > 5 ? 1 : 0));
      this.ufos.push({
        x: fromLeft ? -180 : W + 180, y: drop.y - 260, tx: drop.x, ty: drop.y,
        phase: 'arrive', t: 0, count, dropped: 0, dropT: 0, dir: fromLeft ? 1 : -1,
        hue: Math.random() * TAU,
      });
      this.wave++;
      if (this.audio && this.audio.sfxUfo) this.audio.sfxUfo();
      return true;
    }
    _dropAlien(x, y) {
      if (this.spawned >= this.totalToSpawn) return null;
      // first sixteen spawns guarantee all eight kinds twice
      let typeIdx;
      if (this.spawned < 16) typeIdx = (this.spawned * 3 + Math.floor(this.spawned / 8)) % 8;
      else typeIdx = Math.floor(Math.random() * ALIEN_TYPES.length);
      const type = ALIEN_TYPES[typeIdx];
      let px = x, py = y;
      // v2.7.55: never materialise inside a car or building —
      // widen the search, then fall back to a street crossing.
      for (let i = 0; i < 40 && !this._solidFree(px, py, type.r); i++) {
        const spread = 130 + i * 14;
        px = x + (Math.random() - 0.5) * spread;
        py = y + (Math.random() - 0.5) * spread;
      }
      if (!this._solidFree(px, py, type.r)) {
        const pt = this._spawnPointNearPlayer();
        px = pt.x; py = pt.y;
      }
      const alien = {
        x: px, y: py, r: type.r, type: type.id, typeIdx,
        hp: type.hp, maxHp: type.hp, ang: Math.atan2(this.p.y - py, this.p.x - px),
        walk: Math.random() * 6, vx: 0, vy: 0, descendT: 1.15, flashT: 0,
        dashT: 1 + Math.random() * 2, zapCd: 0, seed: Math.random() * 100,
      };
      this.aliens.push(alien);
      this.spawned++;
      return alien;
    }
    forceSpawn(n) {
      let made = 0;
      for (let i = 0; i < (n || 1); i++) {
        const pt = this._spawnPointNearPlayer();
        if (this._dropAlien(pt.x, pt.y)) made++;
      }
      return made;
    }

    // ---------- combat ----------
    _muzzle() {
      // just inside the drawn barrel tip of the smaller v2.7.50 gun
      return {
        x: this.p.x + Math.cos(this.p.aim) * 38,
        y: this.p.y - 5 + Math.sin(this.p.aim) * 38,
      };
    }
    _fire(dt) {
      this.fireCd -= dt;
      if (this.fireCd > 0) return;
      this.fireCd = 0.105; // machine gun: ~9.5 rounds a second
      const spread = (Math.random() - 0.5) * 0.055;
      const a = this.p.aim + spread;
      const m = this._muzzle();
      this.bullets.push({
        x: m.x, y: m.y, vx: Math.cos(a) * 940, vy: Math.sin(a) * 940,
        life: 0.72, ang: a,
      });
      this.shotsFired++;
      this.muzzleT = 0.045;
      this.p.recoil = 1;
      this.shake = Math.min(3.2, this.shake + 0.55);
      // spent shell casing
      this.particles.push({
        x: this.p.x + Math.cos(this.p.aim + 1.2) * 12, y: this.p.y - 4,
        vx: Math.cos(this.p.aim + 1.9) * 90 + (Math.random() - 0.5) * 50,
        vy: -70 - Math.random() * 60, life: 0.55, maxLife: 0.55,
        c: '#f2c94c', size: 2.4, grav: 520, shell: true,
      });
      if (this.audio && this.audio.sfxMachineGun) this.audio.sfxMachineGun();
    }
    _burst(x, y, c, n, speed) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, sp = (0.3 + Math.random() * 0.7) * (speed || 170);
        this.particles.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 55,
          life: 0.45 + Math.random() * 0.4, maxLife: 0.85,
          c, size: 2 + Math.random() * 3.4, grav: 430,
        });
      }
    }
    _killAlien(alien) {
      const type = ALIEN_TYPES[alien.typeIdx];
      this.kills = Math.min(this.goal, this.kills + 1);
      if (this.onKill) this.onKill(this.kills); // lifetime total on the leaderboard
      this._burst(alien.x, alien.y - 12, type.body, 22, 210);
      this._burst(alien.x, alien.y - 12, '#7dffbe', 12, 150);
      this.texts.push({
        x: alien.x, y: alien.y - 48, t: '👽 ' + this.kills + '/' + this.goal,
        c: '#7dffbe', life: 1.15, maxLife: 1.15,
      });
      if (this.audio && this.audio.sfxAlienDie) this.audio.sfxAlienDie();
      if (this.kills >= this.goal && !this.completed && !this.defeated) {
        this.completed = true;
        this.celebrateT = 3.6;
        this.bannerT = 3.6;
        for (const c of this.civilians) {
          c.state = 'cheer'; c.bubble = ['Hooray! 🎉', 'Nathaniel saved us!', 'Thank you! 💶'][c.seed % 3];
          c.bubbleT = 3.2;
        }
        for (let i = 0; i < 70; i++) {
          this.particles.push({
            x: this.p.x + (Math.random() - 0.5) * 520, y: this.p.y - 190 - Math.random() * 120,
            vx: (Math.random() - 0.5) * 70, vy: 35 + Math.random() * 70,
            life: 2.4, maxLife: 2.4, c: ['#ff4d6d', '#ffd24d', '#36c5f0', '#7dffbe', '#c084fc'][i % 5],
            size: 3.4, grav: 26, confetti: true,
          });
        }
        // v2.7.54: €20 only for the very first victory. Later
        // victories pay nothing (no farming) and the next run
        // asks for 20 more aliens.
        const first = this.wins === 0;
        this.rewarded = true;
        this.wins += 1;
        if (this.onVictory) this.onVictory({
          first, reward: first ? REWARD : 0, goal: this.goal, wins: this.wins,
          nextGoal: this.goalForWins(this.wins),
        });
      }
    }

    _defeat() {
      if (this.defeated || this.completed) return;
      this.defeated = true;
      this.defeatT = 3.4;
      this.bannerT = 3.4;
      this.shake = Math.min(8, this.shake + 4);
      this.texts.push({ x: this.p.x, y: this.p.y - 58, t: '💥 OH NO!', c: '#ffb3c8', life: 1.6, maxLife: 1.6 });
      for (const c of this.civilians) {
        c.bubble = c.kid ? 'Nathaniel! 😱' : 'Oh no! The aliens! 👽';
        c.bubbleT = 2.6;
      }
      if (this.audio && this.audio.sfxAlienDie) this.audio.sfxAlienDie();
      if (this.onDefeat) this.onDefeat({ kills: this.kills, goal: this.goal });
    }

    // ---------- traffic ----------
    _carPerimeter(car) {
      const w = car.x1 - car.x0, h = car.y1 - car.y0;
      return 2 * (w + h);
    }
    _carPoseAt(car, sIn) {
      const w = car.x1 - car.x0, h = car.y1 - car.y0;
      let s = ((sIn % this._carPerimeter(car)) + this._carPerimeter(car)) % this._carPerimeter(car);
      if (s < w) return { x: car.x0 + s, y: car.y0, ang: 0 };
      if ((s -= w) < h) return { x: car.x1, y: car.y0 + s, ang: Math.PI / 2 };
      if ((s -= h) < w) return { x: car.x1 - s, y: car.y1, ang: Math.PI };
      s -= w; return { x: car.x0, y: car.y1 - s, ang: -Math.PI / 2 };
    }
    _placeCar(car) {
      const pose = this._carPoseAt(car, car.s);
      car.x = pose.x; car.y = pose.y; car.ang = pose.ang;
      car.stopped = false;
    }
    // Would this car body overlap a person, a parked car or
    // another moving car? The hard guarantee behind the braking:
    // traffic advances in small substeps and simply never takes
    // a step that would overlap anything (corner sweeps too).
    _carBodyBlocked(car, x, y, ang) {
      const vertical = Math.abs(Math.sin(ang)) > 0.5;
      const rect = { x: x - (vertical ? 23 : 50), y: y - (vertical ? 50 : 23),
        w: vertical ? 46 : 100, h: vertical ? 100 : 46 };
      const ents = [this.p, ...(this.aliens || []), ...(this.civilians || []), ...(this.rescuees || [])];
      for (const e of ents) {
        if (!e || Math.abs(e.x - x) > 110 || Math.abs(e.y - y) > 110) continue;
        if (this._rectHit(e.x, e.y, Math.max(6, (e.r || 14) - 3), rect)) return 'person';
      }
      for (const c of this.parkedCars || []) {
        if (Math.abs(c.x - x) > 130 || Math.abs(c.y - y) > 130) continue;
        if (this._rectsOverlap(rect, { x: c.x - c.w / 2, y: c.y - c.h / 2, w: c.w, h: c.h }, 2)) return 'parked';
      }
      for (const o of this.cars || []) {
        if (o === car || !this._carSolid(o)) continue;
        if (Math.abs(o.x - x) > 150 || Math.abs(o.y - y) > 150) continue;
        if (this._rectsOverlap(rect, this._carRect(o), 3)) return 'car';
      }
      return null;
    }
    // Distance to the nearest obstacle in the lane ahead, for
    // smooth braking instead of the old point-ahead full stop.
    _carObstacleDist(car) {
      const ca = Math.cos(car.ang), sa = Math.sin(car.ang);
      let best = 1e9;
      // lonHalf/latHalf are the obstacle's real half-extents
      // along / across this car's heading, so a parked car at
      // the kerb (8 px clear of the lane) never brakes traffic.
      const consider = (ex, ey, lonHalf, latHalf) => {
        const rx = ex - car.x, ry = ey - car.y;
        const lon = rx * ca + ry * sa, lat = -rx * sa + ry * ca;
        if (lon > 30 && lon < 230 && Math.abs(lat) < 21 + latHalf)
          best = Math.min(best, lon - 50 - lonHalf);
      };
      const vert = Math.abs(sa) > 0.5;
      const ents = [this.p, ...(this.aliens || []), ...(this.civilians || []), ...(this.rescuees || [])];
      for (const e of ents) if (e) consider(e.x, e.y, (e.r || 14) * 0.8, (e.r || 14) * 0.8);
      for (const c of this.parkedCars || [])
        consider(c.x, c.y, (vert ? c.h : c.w) / 2, (vert ? c.w : c.h) / 2);
      for (const o of this.cars || []) {
        if (o === car || !this._carSolid(o)) continue;
        const oVert = Math.abs(Math.sin(o.ang)) > 0.5;
        consider(o.x, o.y, oVert === vert ? 50 : 23, oVert === vert ? 23 : 50);
      }
      return best;
    }
    _updateCars(dt) {
      for (const car of this.cars) {
        if (car.honkCd > 0) car.honkCd -= dt;
        if (car.bounceT > 0) car.bounceT -= dt;
        if (car.state === 'gone') {
          car.returnT -= dt;
          if (car.returnT <= 0) this._returnCar(car);
          continue;
        }
        if (car.state === 'lift' || car.state === 'parachute') continue; // UFO / gravity own it
        const scared = this.ufos.some((u) => u.kind === 'abduct' && u.car === car &&
          Math.hypot(u.x - car.x, u.y - (car.y - 190)) < 300);
        let target = car.speed * (this.completed ? 0.55 : 1);
        if (scared) target = 0;
        else if (car.reverseT > 0) target = -38;
        else {
          const d = this._carObstacleDist(car);
          if (d < 150) target = Math.min(target, car.speed * clamp((d - 14) / 110, 0, 1));
        }
        const rate = target < car.cur ? 300 : 95; // brake hard, pull away gently
        car.cur += clamp(target - car.cur, -rate * dt, rate * dt);
        if (car.reverseT > 0) car.reverseT -= dt;
        // advance in substeps; never overlap anything, ever
        let move = car.cur * dt, blockedBy = null;
        const steps = Math.max(1, Math.ceil(Math.abs(move) / 5));
        for (let i = 0; i < steps; i++) {
          const ds = move / steps;
          const pose = this._carPoseAt(car, car.s + ds);
          blockedBy = this._carBodyBlocked(car, pose.x, pose.y, pose.ang);
          if (blockedBy) { car.cur = Math.min(car.cur, 0); break; }
          car.s += ds;
          car.x = pose.x; car.y = pose.y; car.ang = pose.ang;
        }
        car.stopped = Math.abs(car.cur) < 4 && (blockedBy || target === 0);
        if (car.stopped && !scared) {
          car.stoppedT += dt;
          if (car.honkCd <= 0 && blockedBy) {
            car.honkCd = 2.6;
            this.texts.push({ x: car.x, y: car.y - 42, t: '📯 BEEP!', c: '#ffe680', life: 0.8, maxLife: 0.8 });
          }
          // gridlocked at a crossing for ages? reverse out of it
          if (car.stoppedT > 7 && blockedBy === 'car') {
            car.reverseT = 1.3; car.stoppedT = 0;
            this.texts.push({ x: car.x, y: car.y - 42, t: '🚗💢 BEEP BEEP!', c: '#ffb3c8', life: 1, maxLife: 1 });
          }
        } else car.stoppedT = 0;
      }
      for (const c of this.parkedCars || []) {
        if (c.pushT > 0) c.pushT -= dt;
        if (c.textCd > 0) c.textCd -= dt;
        if (c.wobble > 0) c.wobble = Math.max(0, c.wobble - dt * 2.4);
      }
    }
    // v2.7.55: the UFOs steal a driving car — beam it spinning
    // into space, then parachute it back onto its own loop a
    // few seconds later. Pure slapstick, no euros involved.
    forceAbductCar() {
      if (this.ufos.some((u) => u.kind === 'abduct')) return false;
      const driving = this.cars.filter((c) => c.state === 'drive');
      if (driving.length < 2) return false;
      driving.sort((a, b) => dist(a, this.p) - dist(b, this.p));
      const car = driving[0];
      const fromLeft = car.x > W / 2;
      this.ufos.push({
        kind: 'abduct', car, x: fromLeft ? car.x - 700 : car.x + 700,
        y: car.y - 430, tx: car.x, ty: car.y, phase: 'abduct-arrive',
        t: 0, count: 0, dropped: 0, dropT: 0, dir: fromLeft ? 1 : -1,
        hue: Math.random() * TAU, liftT: 0,
      });
      if (this.audio && this.audio.sfxUfo) this.audio.sfxUfo();
      return true;
    }
    _returnCar(car) {
      // find a clear stretch of its own loop to parachute onto
      for (let off = 0; off < this._carPerimeter(car); off += 60) {
        const pose = this._carPoseAt(car, car.s + off);
        if (!this._carBodyBlocked(car, pose.x, pose.y, pose.ang) &&
            this._solidFree(pose.x, pose.y, 4)) {
          car.s += off;
          car.x = pose.x; car.y = pose.y; car.ang = pose.ang;
          car.state = 'parachute'; car.liftH = 320; car.spin = 0; car.cur = 0;
          this.texts.push({ x: car.x, y: car.y - 70, t: '🪂 MY CAR IS BACK!', c: '#ffe680', life: 1.4, maxLife: 1.4 });
          return true;
        }
      }
      car.returnT = 1.5; // nowhere clear yet — circle in space a bit
      return false;
    }
    _updateAbduction(dt) {
      if (!this.completed && !this.defeated) {
        this.abductT -= dt;
        if (this.abductT <= 0) {
          const nearCar = this.cars.some((c) => c.state === 'drive' && dist(c, this.p) < 900);
          if (nearCar && this.forceAbductCar()) this.abductT = 24 + Math.random() * 14;
          else this.abductT = 3;
        }
      }
      for (const car of this.cars) {
        if (car.state === 'parachute') {
          car.liftH -= 132 * dt;
          if (car.liftH <= 0) {
            car.liftH = 0; car.state = 'drive'; car.cur = 0; car.bounceT = 0.5;
            this._burst(car.x, car.y + 18, '#ffffff', 16, 130);
            this.texts.push({ x: car.x, y: car.y - 46, t: '📯 THUMP! 🚗', c: '#ffe680', life: 1, maxLife: 1 });
            for (const e of [this.p, ...this.aliens, ...this.civilians, ...this.rescuees])
              this._resolveCarOverlapEnt(e);
          }
        }
      }
    }
    // v2.7.55: rescue the trapped people at the building doors.
    _updateRescues(dt) {
      for (const r of this.rescues) {
        if (r.state !== 'trapped') continue;
        const d = Math.hypot(this.p.x - r.sx, this.p.y - r.sy);
        const alienNear = this.aliens.some((a) => a.hp > 0 &&
          Math.hypot(a.x - r.sx, a.y - r.sy) < 105);
        if (d < 62 && !this.completed && !this.defeated) {
          if (!r.guardSpawned && r.progress > 0.12) {
            r.guardSpawned = true;
            for (let i = 0; i < 2; i++)
              this._dropAlien(r.sx + (i ? 150 : -150), r.sy + 90);
            this.texts.push({ x: r.sx, y: r.sy - 66, t: '👽 They heard you!', c: '#ffb3c8', life: 1.2, maxLife: 1.2 });
          }
          r.progress = Math.min(1, r.progress + dt / 1.5 * (alienNear ? 0.45 : 1));
          if (Math.random() < dt * 9)
            this.particles.push({ x: r.x + (Math.random() - 0.5) * 34, y: r.y - 20,
              vx: (Math.random() - 0.5) * 40, vy: -50 - Math.random() * 40,
              life: 0.6, maxLife: 0.6, c: '#ffd6e8', size: 3, grav: -30 });
          if (r.progress >= 1) {
            r.state = 'rescued';
            this.rescued++;
            const healed = Math.min(15, this.maxHealth - this.health);
            this.health += healed;
            let ix = V_ROADS[0], iy = H_ROADS[0], id = 1e18;
            for (const x of V_ROADS) for (const y of H_ROADS) {
              const dd = Math.hypot(r.sx - x, r.sy - y);
              if (dd < id) { id = dd; ix = x; iy = y; }
            }
            this.rescuees.push({
              x: r.x, y: r.y + 16, r: r.r, kid: r.kid, pal: r.pal, seed: r.seed,
              ang: Math.PI / 2, walk: 0, vx: 0, vy: 0, state: 'run',
              tx: ix, ty: iy, bubble: 'Thank you, Nathaniel! 💕', bubbleT: 3,
              panicT: 0, safeT: 0,
            });
            this._burst(r.x, r.y - 24, '#ffd6e8', 20, 160);
            this.texts.push({ x: r.sx, y: r.sy - 70,
              t: '🆘 RESCUED ' + this.rescued + '/' + this.rescues.length +
                (healed > 0 ? '  +' + healed + ' ❤️' : '  💕'),
              c: '#ffd6e8', life: 1.8, maxLife: 1.8 });
            if (this.audio && this.audio.sfxCoin) this.audio.sfxCoin(true);
          }
        } else {
          r.progress = Math.max(0, r.progress - dt * 0.22);
        }
      }
      for (let i = this.rescuees.length - 1; i >= 0; i--) {
        const c = this.rescuees[i];
        if (c.bubbleT > 0) c.bubbleT -= dt;
        if (c.state === 'run') {
          const desired = Math.atan2(c.ty - c.y, c.tx - c.x);
          this._steer(c, desired, c.kid ? 152 : 138, dt, 4);
          c.walk += dt * 15;
          if (Math.hypot(c.tx - c.x, c.ty - c.y) < 44) {
            c.state = 'safe'; c.safeT = 4;
            c.bubble = 'Safe! 🎉'; c.bubbleT = 3;
          }
        } else {
          c.safeT -= dt;
          c.ang = turnToward(c.ang, Math.atan2(this.p.y - c.y, this.p.x - c.x), 4 * dt);
          c.walk += dt * 9;
          if (c.safeT <= 0) {
            this._burst(c.x, c.y - 16, '#7dffbe', 10, 100);
            this.rescuees.splice(i, 1);
          }
        }
      }
    }

    // ---------- main update ----------
    update(dt, input) {
      if (!this.active) return;
      input = input || {};
      this.time += dt;
      if (this.bannerT > 0) this.bannerT -= dt;
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 14);
      if (this.muzzleT > 0) this.muzzleT -= dt;
      if (this.p.invuln > 0) this.p.invuln -= dt;
      if (this.hurtT > 0) this.hurtT -= dt;
      if (this.p.recoil > 0) this.p.recoil = Math.max(0, this.p.recoil - dt * 9);

      // victory celebration / defeat, then back to Kamil's yard
      if (this.completed && this.celebrateT > 0) {
        this.celebrateT -= dt;
        if (this.celebrateT <= 0 && this.onFinished) this.onFinished('victory');
      }
      if (this.defeated && this.defeatT > 0) {
        this.defeatT -= dt;
        if (this.defeatT <= 0 && this.onFinished) this.onFinished('defeat');
      }

      // player movement (joystick / keys), gun follows the aim
      let mx = input.dx || 0, my = input.dy || 0;
      const mag = Math.hypot(mx, my);
      if (mag > 1) { mx /= mag; my /= mag; }
      if (mag < 0.08) { mx = 0; my = 0; }
      const speed = this.defeated ? 0 : (input.firing ? 196 : 228); // v2.7.54 down = down
      if (mx || my) {
        this.p.facing = Math.atan2(my, mx);
        this.p.walk += dt * 13;
      }
      this._move(this.p, mx * speed * dt, my * speed * dt);
      this.p.vx = mx * speed; this.p.vy = my * speed;

      // aim: pointer if held on the canvas, else nearest alien in
      // sight (kid-friendly auto-aim), else movement facing.
      let aimTarget = null, aimDist = 560;
      for (const a of this.aliens) {
        if (a.hp <= 0) continue;
        const d = dist(this.p, a);
        if (d < aimDist && this.los(this.p.x, this.p.y - 6, a.x, a.y - 10)) {
          aimTarget = a; aimDist = d;
        }
      }
      if (input.aimActive && typeof input.aimX === 'number') {
        this.p.aim = Math.atan2(input.aimY - (this.p.y - 6), input.aimX - this.p.x);
      } else if (aimTarget) {
        const lead = clamp(aimDist / 940, 0, 0.45) * 0.72;
        this.p.aim = Math.atan2(
          (aimTarget.y - 12 + (aimTarget.vy || 0) * lead) - (this.p.y - 6),
          (aimTarget.x + (aimTarget.vx || 0) * lead) - this.p.x);
        if (!mx && !my) this.p.facing = this.p.aim;
      } else if (mx || my) {
        this.p.aim = this.p.facing;
      }
      if (input.firing && !this.completed && !this.defeated) this._fire(dt);
      else this.fireCd = Math.min(this.fireCd, 0.02);

      // UFO waves
      if (!this.completed && !this.defeated) {
        this.ufoTimer -= dt;
        const alive = this.aliens.filter((a) => a.hp > 0).length;
        if (this.ufoTimer <= 0 && alive < 15 && this.spawned < this.totalToSpawn) {
          if (this._launchUfo()) this.ufoTimer = 8.5 + Math.random() * 3.5;
          else this.ufoTimer = 2;
        } else if (this.ufoTimer <= 0) this.ufoTimer = 1.6;
      }
      for (const u of this.ufos) {
        u.t += dt;
        if (u.kind === 'abduct') {
          const car = u.car;
          if (u.phase === 'abduct-arrive') {
            u.tx = car.x; u.ty = car.y;
            const dx = car.x - u.x, dy = (car.y - 200) - u.y, d = Math.hypot(dx, dy);
            const sp = clamp(d * 1.9, 220, 680);
            if (d < 30) {
              u.phase = 'abduct-lift'; u.liftT = 0;
              car.state = 'lift'; car.cur = 0; car.liftH = 0; car.spin = 0;
              this.texts.push({ x: car.x, y: car.y - 58, t: '😱 MY CAR! 🛸', c: '#ffb3c8', life: 1.6, maxLife: 1.6 });
              if (this.audio && this.audio.sfxUfo) this.audio.sfxUfo();
            } else { u.x += dx / d * sp * dt; u.y += dy / d * sp * dt; }
          } else if (u.phase === 'abduct-lift') {
            u.x = car.x + Math.sin(this.time * 2 + u.hue) * 8;
            u.y = car.y - 200 - car.liftH * 0.55;
            u.liftT += dt;
            car.liftH = Math.min(300, car.liftH + dt * 118);
            car.spin += dt * 2.3;
            if (Math.random() < dt * 14)
              this.particles.push({ x: car.x + (Math.random() - 0.5) * 90, y: car.y - car.liftH + 16,
                vx: (Math.random() - 0.5) * 30, vy: -90 - Math.random() * 70,
                life: 0.7, maxLife: 0.7, c: '#7dffbe', size: 2.8, grav: -60 });
            if (car.liftH >= 300) {
              car.state = 'gone'; car.returnT = 7; car.liftH = 0; car.spin = 0;
              this.abductions++;
              u.phase = 'leave';
              this.texts.push({ x: car.x, y: car.y - 120, t: '🛸 BYE CAR! 👋🚗', c: '#7dffbe', life: 1.6, maxLife: 1.6 });
            }
          } else {
            u.x += u.dir * 620 * dt;
            u.y -= 260 * dt;
          }
          continue;
        }
        if (u.phase === 'arrive') {
          const dx = u.tx - u.x, dy = (u.ty - 190) - u.y, d = Math.hypot(dx, dy);
          const sp = clamp(d * 1.7, 190, 620);
          if (d < 26) { u.phase = 'drop'; u.dropT = 0.35; }
          else { u.x += dx / d * sp * dt; u.y += dy / d * sp * dt; }
        } else if (u.phase === 'drop') {
          u.x += Math.sin(this.time * 1.6 + u.hue) * 14 * dt;
          u.y += Math.cos(this.time * 2.1 + u.hue) * 9 * dt;
          u.dropT -= dt;
          if (u.dropT <= 0 && u.dropped < u.count) {
            u.dropT = 0.62;
            u.dropped++;
            const a = this._dropAlien(
              u.tx + (Math.random() - 0.5) * 120,
              u.ty + (Math.random() - 0.5) * 100);
            if (a) this._burst(a.x, a.y - 70, '#7dffbe', 7, 80);
          }
          if (u.dropped >= u.count) u.phase = 'leave';
        } else {
          u.x += u.dir * 560 * dt;
          u.y -= 150 * dt;
        }
      }
      this.ufos = this.ufos.filter((u) => u.x > -420 && u.x < W + 420 && u.y > -420);

      // aliens hunt people (and Nathaniel)
      for (const a of this.aliens) {
        if (a.hp <= 0) continue;
        if (a.flashT > 0) a.flashT -= dt;
        if (a.zapCd > 0) a.zapCd -= dt;
        if (a.descendT > 0) a.descendT = Math.max(0, a.descendT - dt);
        const type = ALIEN_TYPES[a.typeIdx];
        let target = this.p, td = dist(a, this.p);
        if (type.id !== 'antenna' && type.id !== 'squid') {
          for (const c of [...this.civilians, ...this.rescuees]) {
            const d = dist(a, c);
            if (d < td && d < 470) { target = c; td = d; }
          }
        }
        let desired = Math.atan2(target.y - a.y, target.x - a.x);
        // v2.7.55: the big lads shove parked cars out of their
        // way (toward their victim) instead of walking round.
        if ((type.id === 'crab' || type.id === 'robot' || type.id === 'cyclops') &&
            a.descendT <= 0 && !this.completed && !this.defeated) {
          let bestCar = null, bestD = 96;
          for (const c of this.parkedCars) {
            const d = Math.hypot(c.x - a.x, c.y - a.y);
            if (d < bestD && Math.hypot(c.x - c.homeX, c.y - c.homeY) < 160) { bestD = d; bestCar = c; }
          }
          if (bestCar) {
            const toCar = Math.atan2(bestCar.y - a.y, bestCar.x - a.x);
            if (Math.abs(wrapAng(toCar - desired)) < 0.85) desired = toCar;
          }
        }
        if (type.zigzag) desired += Math.sin(this.time * 4.2 + a.seed) * 0.62;
        let sp = type.speed * (a.descendT > 0 ? 0.25 : 1);
        if (type.dasher) {
          a.dashT -= dt;
          if (a.dashT < -0.55) a.dashT = 1.6 + Math.random() * 1.8;
          if (a.dashT < 0) sp *= 2.05;
        }
        if (this.completed || this.defeated) { desired = Math.atan2(a.y - this.p.y, a.x - this.p.x); sp *= 1.35; }
        this._steer(a, desired, sp, dt, type.id === 'crab' || type.id === 'robot' ? 2.2 : 3.6);
        a.walk += dt * (4 + sp * 0.075);
        // zap / bump
        if (td < a.r + (target.r || 14) + 7 && a.zapCd <= 0 && a.descendT <= 0) {
          a.zapCd = 0.85;
          this._burst(target.x, target.y - 14, '#7dffbe', 9, 120);
          if (target === this.p) {
            if (this.p.invuln <= 0 && !this.completed && !this.defeated) {
              // v2.7.54: the health bar drains slowly — 4 of 100
              // per zap, at most one zap per 0.65 s, so it takes
              // ~16 s of being mauled non-stop to actually lose.
              this.p.invuln = 0.65;
              this.hurtT = 0.4;
              this.health = Math.max(0, this.health - ZAP_DAMAGE);
              this.shake = Math.min(6, this.shake + 2.6);
              const kx = Math.cos(desired) * 34, ky = Math.sin(desired) * 34;
              this._move(this.p, kx, ky);
              this.texts.push({ x: this.p.x, y: this.p.y - 52, t: '⚡ OUCH! -' + ZAP_DAMAGE + ' ❤️', c: '#ffb3c8', life: 0.8, maxLife: 0.8 });
              if (this.health <= 0) this._defeat();
            }
          } else {
            target.panicT = 1.6;
            target.bubble = target.kid ? 'Mummy! 😱' : 'Aliens! Run! 👽';
            target.bubbleT = 1.7;
          }
        }
      }
      // alien separation
      for (let i = 0; i < this.aliens.length; i++) for (let j = i + 1; j < this.aliens.length; j++) {
        const a = this.aliens[i], b = this.aliens[j];
        if (a.hp <= 0 || b.hp <= 0) continue;
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        const minD = a.r + b.r + 4;
        if (d >= minD) continue;
        if (d < 0.01) { dx = 1; dy = 0.3; d = Math.hypot(dx, dy); }
        const push = (minD - d) * 0.5 * Math.min(1, dt * 9);
        this._move(a, -dx / d * push, -dy / d * push);
        this._move(b, dx / d * push, dy / d * push);
      }

      // civilians: stroll the town, flee the invasion, cheer at the end
      for (const c of this.civilians) {
        if (c.bubbleT > 0) c.bubbleT -= dt;
        if (c.panicT > 0) c.panicT -= dt;
        // v2.7.55: step out of the road when traffic bears down
        for (const car of this.cars) {
          if (!this._carSolid(car) || Math.abs(car.cur) < 30) continue;
          const rx = c.x - car.x, ry = c.y - car.y;
          const lon = rx * Math.cos(car.ang) + ry * Math.sin(car.ang);
          const lat = -rx * Math.sin(car.ang) + ry * Math.cos(car.ang);
          if (lon > 40 && lon < 190 && Math.abs(lat) < 52) {
            const side = lat >= 0 ? 1 : -1;
            this._move(c, -Math.sin(car.ang) * side * 130 * dt,
              Math.cos(car.ang) * side * 130 * dt);
            if (c.bubbleT <= 0 && lon < 120) { c.bubble = '🚗 Watch out!'; c.bubbleT = 1.1; }
          }
        }
        let threat = null, threatD = 390;
        for (const a of this.aliens) {
          if (a.hp <= 0) continue;
          const d = dist(c, a);
          if (d < threatD) { threat = a; threatD = d; }
        }
        for (const u of this.ufos) {
          if (u.phase !== 'drop') continue;
          const d = Math.hypot(c.x - u.tx, c.y - u.ty);
          if (d < threatD) { threat = { x: u.tx, y: u.ty }; threatD = d; }
        }
        if (this.completed) {
          c.state = 'cheer';
          const desired = Math.atan2(this.p.y - c.y, this.p.x - c.x);
          if (dist(c, this.p) > 130) this._steer(c, desired, c.kid ? 92 : 78, dt, 3);
          else { c.ang = turnToward(c.ang, desired, 4 * dt); c.vx = 0; c.vy = 0; }
          c.walk += dt * 9;
        } else if (threat) {
          c.state = 'flee';
          let desired = Math.atan2(c.y - threat.y, c.x - threat.x);
          // bias toward the nearest street crossing so they run
          // along real streets instead of into garden fences
          let ix = V_ROADS[0], iy = H_ROADS[0], id = 1e18;
          for (const x of V_ROADS) for (const y of H_ROADS) {
            const d = Math.hypot(c.x - x, c.y - y) + Math.hypot(threat.x - x, threat.y - y) * -0.35;
            if (d < id) { id = d; ix = x; iy = y; }
          }
          const toCross = Math.atan2(iy - c.y, ix - c.x);
          if (Math.abs(wrapAng(toCross - desired)) < 1.25) desired = desired * 0.45 + toCross * 0.55;
          const sp = (c.kid ? 138 : 118) * (c.panicT > 0 ? 1.22 : 1);
          this._steer(c, desired, sp, dt, 4.2);
          c.walk += dt * 15;
          if (c.bubbleT <= 0 && threatD < 190 && Math.random() < dt * 0.5) {
            c.bubble = c.kid ? 'Aliens! 😱' : ['Run! 👽', 'Help! 🛸', 'To the houses!'][c.seed % 3];
            c.bubbleT = 1.6;
          }
        } else {
          c.state = 'wander';
          c.goalT -= dt;
          if (c.goalT <= 0 || Math.hypot(c.tx - c.x, c.ty - c.y) < 26) {
            c.goalT = 3 + Math.random() * 4;
            const onV = Math.random() < 0.5;
            c.tx = onV ? V_ROADS[Math.floor(Math.random() * V_ROADS.length)] + (Math.random() < 0.5 ? -128 : 128)
              : 120 + Math.random() * (W - 240);
            c.ty = onV ? 120 + Math.random() * (H - 240)
              : H_ROADS[Math.floor(Math.random() * H_ROADS.length)] + (Math.random() < 0.5 ? -122 : 122);
            if (!this.free(c.tx, c.ty, c.r)) { c.tx = c.x; c.ty = c.y; }
          }
          const desired = Math.atan2(c.ty - c.y, c.tx - c.x);
          if (Math.hypot(c.tx - c.x, c.ty - c.y) > 18) {
            this._steer(c, desired, c.kid ? 62 : 52, dt, 2.6);
            c.walk += dt * 8;
          } else { c.vx = 0; c.vy = 0; }
        }
      }

      this._updateRescues(dt); // v2.7.55 trapped people at doors
      this._updateAbduction(dt); // v2.7.55 UFO car theft + parachute
      this._updateCars(dt);
      // v2.7.55: nobody is ever left inside a car body
      for (const e of [this.p, ...this.aliens, ...this.civilians, ...this.rescuees])
        this._resolveCarOverlapEnt(e);

      // bullets
      for (const b of this.bullets) {
        b.life -= dt;
        const steps = 3;
        for (let s = 0; s < steps && b.life > 0; s++) {
          b.x += b.vx * dt / steps;
          b.y += b.vy * dt / steps;
          let hit = null;
          for (const a of this.aliens) {
            if (a.hp <= 0) continue;
            const ay = a.y - 12 - (a.descendT > 0 ? a.descendT * 62 : 0);
            if (Math.hypot(b.x - a.x, b.y - ay) < a.r + 7) { hit = a; break; }
          }
          if (hit) {
            b.life = 0;
            this.hits++;
            hit.hp--;
            hit.flashT = 0.09;
            this._burst(b.x, b.y, ALIEN_TYPES[hit.typeIdx].body, 6, 125);
            if (hit.hp <= 0) this._killAlien(hit);
            else if (this.audio && this.audio.sfxAlienHit) this.audio.sfxAlienHit();
            break;
          }
          const carHit = this._carHitAt(b.x, b.y, 2);
          if (carHit || !this.free(b.x, b.y, 2)) {
            b.life = 0;
            this._burst(b.x, b.y, '#ffe9a8', 5, 95);
            if (carHit && carHit.honkCd <= 0) {
              carHit.honkCd = 2.6;
              this.texts.push({ x: carHit.x, y: carHit.y - 44, t: '🚗 HEY! 📯', c: '#ffe680', life: 0.9, maxLife: 0.9 });
            }
            break;
          }
        }
      }
      this.bullets = this.bullets.filter((b) => b.life > 0);
      this.aliens = this.aliens.filter((a) => a.hp > 0);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vy += (p.grav || 0) * dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.life -= dt; t.y -= 32 * dt;
        if (t.life <= 0) this.texts.splice(i, 1);
      }
      for (const f of this.flakes) {
        f.y += f.v * dt;
        f.x += Math.sin(this.time * 0.8 + f.ph) * 16 * dt;
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
      }
      const k = Math.min(1, dt * 5.2);
      this.cam.x += (this.p.x - this.cam.x) * k;
      this.cam.y += (this.p.y - this.cam.y) * k;
    }

    serialize() {
      return {
        started: this.started, completed: this.completed, rewarded: this.rewarded,
        wins: this.wins, goal: this.goal, health: this.health, defeated: this.defeated,
        time: this.time, kills: this.kills, spawned: this.spawned, wave: this.wave,
        ufoTimer: this.ufoTimer, shotsFired: this.shotsFired, hits: this.hits,
        p: { x: this.p.x, y: this.p.y, facing: this.p.facing, aim: this.p.aim },
        aliens: this.aliens.map((a) => ({ x: a.x, y: a.y, typeIdx: a.typeIdx, hp: a.hp, ang: a.ang, descendT: 0 })),
        civilians: this.civilians.map((c) => ({ x: c.x, y: c.y, ang: c.ang, state: c.state })),
        cars: this.cars.map((c) => c.s),
        parkedCars: this.parkedCars.map((c) => ({ x: Math.round(c.x), y: Math.round(c.y) })),
        rescues: this.rescues.map((r) => r.state), rescued: this.rescued,
        abductions: this.abductions,
      };
    }
    restore(s) {
      if (!s || typeof s !== 'object') return false;
      this.reset();
      this.started = !!s.started;
      this.completed = !!s.completed;
      // v2.7.54: goal follows the win count (old saves have no
      // goal/wins here — game.js seeds this.wins from the save).
      if (typeof s.wins === 'number') this.wins = Math.max(0, s.wins | 0);
      this.goal = (typeof s.goal === 'number' && s.goal >= BASE_GOAL)
        ? s.goal : this.goalForWins(this.wins);
      this.totalToSpawn = this.goal + 20;
      this.rewarded = !!s.rewarded || this.wins > 0;
      this.defeated = !!s.defeated;
      this.health = clamp(typeof s.health === 'number' ? s.health : MAX_HEALTH, 0, MAX_HEALTH);
      if (this.defeated) this.health = 0;
      this.time = s.time || 0;
      this.kills = clamp(s.kills || 0, 0, this.goal);
      this.spawned = clamp(s.spawned || 0, 0, this.totalToSpawn);
      this.wave = s.wave || 0;
      this.ufoTimer = typeof s.ufoTimer === 'number' ? s.ufoTimer : 1;
      this.shotsFired = s.shotsFired || 0;
      this.hits = s.hits || 0;
      if (s.p) Object.assign(this.p, s.p);
      this.cam.x = this.p.x; this.cam.y = this.p.y;
      this.aliens = (Array.isArray(s.aliens) ? s.aliens : []).map((a) => {
        const type = ALIEN_TYPES[clamp(a.typeIdx || 0, 0, 7)];
        return { x: a.x, y: a.y, r: type.r, type: type.id, typeIdx: a.typeIdx || 0,
          hp: Math.max(1, a.hp || type.hp), maxHp: type.hp, ang: a.ang || 0,
          walk: Math.random() * 6, vx: 0, vy: 0, descendT: 0, flashT: 0,
          dashT: 1.5, zapCd: 0, seed: Math.random() * 100 };
      });
      if (Array.isArray(s.civilians)) s.civilians.forEach((saved, i) => {
        if (this.civilians[i] && saved) Object.assign(this.civilians[i], saved);
      });
      if (Array.isArray(s.cars)) s.cars.forEach((sv, i) => {
        if (this.cars[i] && typeof sv === 'number') { this.cars[i].s = sv; this._placeCar(this.cars[i]); }
      });
      if (Array.isArray(s.parkedCars)) s.parkedCars.forEach((sv, i) => {
        const c = this.parkedCars[i];
        if (c && sv && typeof sv.x === 'number' && typeof sv.y === 'number' &&
            this._parkedRectFree({ x: sv.x - c.w / 2, y: sv.y - c.h / 2, w: c.w, h: c.h }, c, null)) {
          c.x = sv.x; c.y = sv.y;
        }
      });
      if (Array.isArray(s.rescues)) s.rescues.forEach((st, i) => {
        if (this.rescues[i] && st === 'rescued') {
          this.rescues[i].state = 'rescued'; this.rescues[i].progress = 1;
          this.rescues[i].guardSpawned = true;
        }
      });
      this.rescued = this.rescues.filter((r) => r.state === 'rescued').length;
      this.abductions = s.abductions || 0;
      this.active = false;
      return true;
    }
    state() {
      const types = {};
      const dirs = {};
      for (const a of this.aliens) {
        types[a.type] = (types[a.type] || 0) + 1;
        const d = dirOf(a.ang);
        dirs[d] = (dirs[d] || 0) + 1;
      }
      return {
        active: this.active, started: this.started, completed: this.completed,
        defeated: this.defeated, health: this.health, maxHealth: this.maxHealth,
        zapDamage: ZAP_DAMAGE, wins: this.wins, nextGoal: this.goalForWins(this.wins),
        rewarded: this.rewarded, kills: this.kills, goal: this.goal,
        reward: this.wins === 0 ? REWARD : 0,
        spawned: this.spawned, totalToSpawn: this.totalToSpawn, wave: this.wave,
        aliensAlive: this.aliens.length, alienTypesAlive: types, alienDirs: dirs,
        alienTypeCount: ALIEN_TYPES.length,
        civilians: this.civilians.length,
        civilianKids: this.civilians.filter((c) => c.kid).length,
        civiliansFleeing: this.civilians.filter((c) => c.state === 'flee').length,
        ufos: this.ufos.map((u) => ({ phase: u.phase, x: Math.round(u.x), y: Math.round(u.y), dropped: u.dropped, count: u.count })),
        bullets: this.bullets.length, shotsFired: this.shotsFired, hits: this.hits,
        gunScale: GUN_SCALE, // v2.7.50 QA
        player: { x: Math.round(this.p.x), y: Math.round(this.p.y), aim: Number(this.p.aim.toFixed(2)) },
        world: { w: W, h: H },
        town: {
          houses: this.town.houses.length, specials: this.town.specials.map((s) => s.kind),
          gardens: this.town.gardens.length, trees: this.town.trees.length,
          lamps: this.town.lamps.length, parkedCars: this.town.parkedCars.length,
          movingCars: this.cars.length, vRoads: V_ROADS.length, hRoads: H_ROADS.length,
          fences: this.town.fences.length,
        },
        spawnFree: this.free(SPAWN.x, SPAWN.y, 15),
        // v2.7.51 QA: moving-car collision for Nathaniel
        cars: this.cars.map((c) => ({ x: Math.round(c.x), y: Math.round(c.y),
          ang: Number(c.ang.toFixed(2)), stopped: !!c.stopped, rect: this._carRect(c) })),
        // v2.7.51 QA: sign board vs window tops on specials
        specialSigns: this.town.specials.map((sp) => {
          const lay = this._specialLayout(sp);
          const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w &&
            a.y < b.y + b.h && b.y < a.y + a.h;
          const signRect = { x: sp.x, y: lay.sign.y, w: sp.w, h: lay.sign.h };
          return { kind: sp.kind, label: sp.label,
            signTop: lay.sign.y, signBottom: lay.sign.y + lay.sign.h,
            windowTop: lay.windows[0].y, windows: lay.windows.length,
            door: lay.door,
            signOverlapsWindows: lay.windows.some((wn) => overlap(signRect, wn)),
            doorOverlapsWindows: lay.windows.some((wn) => overlap(lay.door, wn)),
            awningOverlapsWindows: lay.awning
              ? lay.windows.some((wn) => overlap(lay.awning, wn)) : false,
            awningOverlapsDoor: lay.awning ? overlap(lay.awning, lay.door) : false };
        }),
        // v2.7.51 QA: house facades — side windows vs door+porch
        houseFacades: (() => {
          let overlaps = 0;
          for (const hs of this.town.houses) {
            const wins = [
              { x: hs.x + 14, y: hs.y + 49, w: 36, h: 40 },
              { x: hs.x + hs.w - 50, y: hs.y + 49, w: 36, h: 40 }];
            const porch = { x: hs.x + hs.w / 2 - 29, y: hs.y + hs.h - 72, w: 58, h: 72 };
            for (const wn of wins)
              if (wn.x < porch.x + porch.w && porch.x < wn.x + wn.w &&
                  wn.y < porch.y + porch.h && porch.y < wn.y + wn.h) overlaps++;
          }
          return { houses: this.town.houses.length, doorWindowOverlaps: overlaps,
            centreWindow: false };
        })(),
        playerInCar: !!this._carHitAt(this.p.x, this.p.y, this.p.r),
        // v2.7.55 QA: nobody under a car, no overlaps, new systems
        aliensInCars: this.aliens.filter((a) => this._carHitAt(a.x, a.y, a.r)).length,
        civiliansInCars: this.civilians.filter((c) => this._carHitAt(c.x, c.y, c.r)).length,
        aliensInParked: this.aliens.filter((a) => this._parkedHitAt(a.x, a.y, a.r)).length,
        carOverlaps: (() => {
          let n = 0;
          for (const car of this.cars) {
            if (!this._carSolid(car)) continue;
            const rect = this._carRect(car);
            for (const e of [this.p, ...this.aliens, ...this.civilians, ...this.rescuees])
              if (this._rectHit(e.x, e.y, Math.max(6, (e.r || 14) - 3), rect)) n++;
            for (const c of this.parkedCars)
              if (this._rectsOverlap(rect, { x: c.x - c.w / 2, y: c.y - c.h / 2, w: c.w, h: c.h }, 2)) n++;
            for (const o of this.cars)
              if (o !== car && this._carSolid(o) && this._rectsOverlap(rect, this._carRect(o), 3)) n++;
          }
          return n;
        })(),
        parkedMoved: this.parkedCars.filter((c) => Math.hypot(c.x - c.homeX, c.y - c.homeY) > 4).length,
        parkedCarsPos: this.parkedCars.map((c) => ({ x: Math.round(c.x), y: Math.round(c.y),
          homeX: c.homeX, homeY: c.homeY })),
        pushes: this.pushes, abductions: this.abductions,
        carStates: this.cars.map((c) => c.state),
        rescues: this.rescues.map((r) => ({ id: r.id, state: r.state,
          sx: Math.round(r.sx), sy: Math.round(r.sy),
          progress: Number(r.progress.toFixed(2)) })),
        rescued: this.rescued, rescueTotal: this.rescues.length,
        rescuees: this.rescuees.length,
        playerCarPenetration: Number(this._carPenetration(this.p.x, this.p.y, this.p.r).toFixed(1)),
        celebrateT: Number((this.celebrateT || 0).toFixed(2)),
      };
    }

    // ---------- rendering ----------
    render(ctx, view, zoom, now) {
      const vw = view.w / zoom, vh = view.h / zoom;
      const camX = clamp(this.cam.x, vw / 2 - 190, W - vw / 2 + 190);
      const camY = clamp(this.cam.y, vh / 2 - 170, H - vh / 2 + 170);
      this.viewCam = { x: camX, y: camY, zoom, vw, vh };
      const shX = this.shake ? (Math.random() - 0.5) * this.shake : 0;
      const shY = this.shake ? (Math.random() - 0.5) * this.shake : 0;
      // dusk backdrop beyond the town
      const bg = ctx.createLinearGradient(0, 0, 0, view.h);
      bg.addColorStop(0, '#16283f'); bg.addColorStop(0.55, '#27435c'); bg.addColorStop(1, '#3d5a74');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.save();
      ctx.translate(view.w / 2, view.h / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-camX + shX, -camY + shY);
      const vis = { x0: camX - vw / 2 - 90, y0: camY - vh / 2 - 90, x1: camX + vw / 2 + 90, y1: camY + vh / 2 + 90 };
      this._drawBackdrop(ctx, vis, now);
      this._drawGround(ctx, vis, now);
      // UFO shadows + beams under everything standing
      for (const u of this.ufos) this._drawUfoShadow(ctx, u, now);
      // depth-sorted standing world
      const ents = [];
      const t = this.town;
      for (const g of t.gardens) if (g.kind === 'park') ents.push({ y: 760, f: () => this._drawParkFeatures(ctx, now) });
      for (const h of t.houses) if (h.x + h.w > vis.x0 && h.x < vis.x1 && h.y + h.h > vis.y0 && h.y < vis.y1)
        ents.push({ y: h.y + h.h, f: () => this._drawHouse(ctx, h, now) });
      for (const s of t.specials) if (s.x + s.w > vis.x0 && s.x < vis.x1 && s.y + s.h > vis.y0 && s.y < vis.y1)
        ents.push({ y: s.y + s.h, f: () => this._drawSpecial(ctx, s, now) });
      for (const tr of t.trees) if (tr.x > vis.x0 && tr.x < vis.x1 && tr.y > vis.y0 && tr.y < vis.y1)
        ents.push({ y: tr.y + 10, f: () => this._drawTree(ctx, tr, now) });
      for (const l of t.lamps) if (l.x > vis.x0 && l.x < vis.x1 && l.y > vis.y0 && l.y < vis.y1)
        ents.push({ y: l.y + 8, f: () => this._drawLamp(ctx, l, now) });
      for (const c of this.parkedCars) if (c.x > vis.x0 - 70 && c.x < vis.x1 + 70 && c.y > vis.y0 - 70 && c.y < vis.y1 + 70)
        ents.push({ y: c.y + 26, f: () => this._drawCar(ctx, c.x, c.y,
          c.ang + (c.wobble > 0 ? Math.sin(now * 26 + c.x) * 0.045 * c.wobble : 0), c.col, false) });
      for (const car of this.cars) {
        if (car.state === 'gone') continue;
        if (car.x > vis.x0 - 110 && car.x < vis.x1 + 110 && car.y > vis.y0 - 380 && car.y < vis.y1 + 110)
          ents.push({ y: car.y + 28, f: () => this._drawMovingCar(ctx, car, now) });
      }
      for (const r of this.rescues) if (r.state === 'trapped')
        ents.push({ y: r.y + 18, f: () => this._drawRescue(ctx, r, now) });
      for (const c of this.civilians) ents.push({ y: c.y + 14, f: () => this._drawCivilian(ctx, c, now) });
      for (const c of this.rescuees) ents.push({ y: c.y + 14, f: () => this._drawCivilian(ctx, c, now) });
      for (const a of this.aliens) ents.push({ y: a.y + 14, f: () => this._drawAlien(ctx, a, now) });
      ents.push({ y: this.p.y + 16, f: () => this._drawPlayer(ctx, now) });
      ents.sort((a, b) => a.y - b.y);
      for (const e of ents) e.f();
      // bullets, particles, floating text
      for (const b of this.bullets) {
        ctx.strokeStyle = 'rgba(255,233,168,0.95)';
        ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x - b.vx * 0.022, b.y - b.vy * 0.022);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.fillStyle = '#fff7d6';
        ctx.beginPath(); ctx.arc(b.x, b.y, 2.4, 0, TAU); ctx.fill();
      }
      for (const p of this.particles) {
        ctx.globalAlpha = clamp(p.life / (p.maxLife || 0.6), 0, 1);
        ctx.fillStyle = p.c;
        if (p.confetti) ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size * 0.55);
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      for (const c of [...this.civilians, ...this.rescuees]) {
        if (c.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble)
          global.Characters.drawSpeechBubble(ctx, c.bubble, c.x, c.y - (c.kid ? 52 : 66), 'normal');
      }
      for (const r of this.rescues) {
        if (r.state !== 'trapped') continue;
        if (Math.hypot(r.x - this.p.x, r.y - this.p.y) > 620) continue;
        if (global.Characters && global.Characters.drawSpeechBubble)
          // v2.7.82: the one off-screen bubble that stays — a
          // rescue direction hint, clamped to the screen edge.
          global.Characters.drawSpeechBubble(ctx, 'Help! 🆘', r.x, r.y - 86, 'normal', { offscreen: true });
      }
      ctx.font = '900 16px Nunito, sans-serif'; ctx.textAlign = 'center';
      for (const t2 of this.texts) {
        ctx.globalAlpha = clamp(t2.life / t2.maxLife, 0, 1);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(8,25,28,0.85)';
        ctx.strokeText(t2.t, t2.x, t2.y);
        ctx.fillStyle = t2.c;
        ctx.fillText(t2.t, t2.x, t2.y);
      }
      ctx.globalAlpha = 1;
      // saucers fly above the rooftops
      for (const u of this.ufos) this._drawUfo(ctx, u, now);
      // falling snow
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      for (const f of this.flakes) {
        if (f.x < vis.x0 || f.x > vis.x1 || f.y < vis.y0 || f.y > vis.y1) continue;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
      }
      ctx.restore();
      this._drawScreenFx(ctx, view, now);
    }
    _drawScreenFx(ctx, view, now) {
      // gentle dusk vignette
      const g = ctx.createRadialGradient(view.w / 2, view.h / 2, Math.min(view.w, view.h) * 0.42,
        view.w / 2, view.h / 2, Math.max(view.w, view.h) * 0.78);
      g.addColorStop(0, 'rgba(10,18,40,0)');
      g.addColorStop(1, 'rgba(10,18,40,0.34)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, view.w, view.h);
      // v2.7.54: red pulse when a zap lands / health runs low
      const hurtA = this.defeated ? 0.34
        : Math.max(this.hurtT > 0 ? 0.30 * (this.hurtT / 0.4) : 0,
            this.health <= 30 && !this.completed ? 0.13 + 0.07 * Math.sin(now * 6) : 0);
      if (hurtA > 0.01) {
        const hg = ctx.createRadialGradient(view.w / 2, view.h / 2, Math.min(view.w, view.h) * 0.34,
          view.w / 2, view.h / 2, Math.max(view.w, view.h) * 0.72);
        hg.addColorStop(0, 'rgba(217,4,41,0)');
        hg.addColorStop(1, 'rgba(217,4,41,' + hurtA.toFixed(3) + ')');
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, view.w, view.h);
      }
      // off-screen alien direction markers
      if (this.viewCam && !this.completed && !this.defeated) {
        const { x: camX, y: camY, zoom } = this.viewCam;
        const shown = [];
        for (const a of this.aliens) {
          const sx = view.w / 2 + (a.x - camX) * zoom;
          const sy = view.h / 2 + (a.y - camY) * zoom;
          if (sx > 26 && sx < view.w - 26 && sy > 76 && sy < view.h - 26) continue;
          const ang = Math.atan2(sy - view.h / 2, sx - view.w / 2);
          if (shown.some((s) => Math.abs(wrapAng(s - ang)) < 0.24)) continue;
          shown.push(ang);
          const mx = clamp(sx, 30, view.w - 30);
          const my = clamp(sy, 92, view.h - 34);
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(ang);
          ctx.fillStyle = 'rgba(53,224,138,0.92)';
          ctx.beginPath();
          ctx.moveTo(13, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8);
          ctx.closePath(); ctx.fill();
          ctx.restore();
          ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('👽', mx, my - 13);
          if (shown.length >= 6) break;
        }
        // nearest trapped person gets a pink 🆘 marker
        let bestR = null, bestRD = 1e18;
        for (const r of this.rescues) {
          if (r.state !== 'trapped') continue;
          const d = Math.hypot(r.sx - this.p.x, r.sy - this.p.y);
          if (d < bestRD) { bestRD = d; bestR = r; }
        }
        if (bestR) {
          const sx = view.w / 2 + (bestR.sx - camX) * zoom;
          const sy = view.h / 2 + (bestR.sy - camY) * zoom;
          if (!(sx > 26 && sx < view.w - 26 && sy > 76 && sy < view.h - 26)) {
            const mx = clamp(sx, 30, view.w - 30), my = clamp(sy, 92, view.h - 34);
            ctx.fillStyle = 'rgba(255,77,141,0.92)';
            ctx.beginPath(); ctx.arc(mx, my, 13, 0, TAU); ctx.fill();
            ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('🆘', mx, my + 5);
          }
        }
      }
      if (this.bannerT > 0) {
        const a = clamp(this.bannerT, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        const label = this.defeated ? '💥 OH NO! The aliens got you!'
          : this.completed ? (this.wins <= 1 ? '🎉 TOWN SAVED! +€20 💶' : '🎉 TOWN SAVED AGAIN! 👽')
          : '👽 Defeat ' + this.goal + ' aliens!' + (this.wins === 0 ? ' Reward €20 💶' : ' Again!');
        ctx.font = '800 19px Fredoka, Nunito, sans-serif';
        const w = Math.min(view.w - 28, ctx.measureText(label).width + 38);
        const x = (view.w - w) / 2, y = 86;
        ctx.fillStyle = 'rgba(8,25,28,0.88)';
        ctx.strokeStyle = '#7dffbe'; ctx.lineWidth = 2;
        rr(ctx, x, y, w, 42, 21); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#eafff2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, view.w / 2, y + 22);
        ctx.restore();
      }
    }
    _drawBackdrop(ctx, vis, now) {
      // pine forest + hills ringing the town
      ctx.fillStyle = '#223d55';
      ctx.fillRect(-420, -420, W + 840, H + 840);
      for (let i = 0; i < 190; i++) {
        const x = -360 + hash01(i * 3.3) * (W + 720);
        const y = -360 + hash01(i * 8.7) * (H + 720);
        if (x > -40 && x < W + 40 && y > -40 && y < H + 40) continue;
        if (x < vis.x0 - 60 || x > vis.x1 + 60 || y < vis.y0 - 60 || y > vis.y1 + 60) continue;
        const s = 0.8 + hash01(i * 5.1) * 0.9;
        ctx.fillStyle = i % 3 ? '#17382c' : '#1d4636';
        ctx.beginPath();
        ctx.moveTo(x, y - 58 * s); ctx.lineTo(x + 25 * s, y + 8 * s); ctx.lineTo(x - 25 * s, y + 8 * s);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(238,246,255,0.75)';
        ctx.beginPath();
        ctx.moveTo(x, y - 58 * s); ctx.lineTo(x + 11 * s, y - 30 * s); ctx.lineTo(x - 11 * s, y - 30 * s);
        ctx.closePath(); ctx.fill();
      }
      // moon + stars over the rooftops
      ctx.fillStyle = 'rgba(255,248,220,0.95)';
      ctx.beginPath(); ctx.arc(2860, -190, 44, 0, TAU); ctx.fill();
      ctx.fillStyle = '#223d55';
      ctx.beginPath(); ctx.arc(2882, -202, 38, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 90; i++) {
        const x = hash01(i * 6.7) * (W + 600) - 300;
        const y = -380 + hash01(i * 4.9) * 330;
        ctx.fillRect(x, y, 2.4, 2.4);
      }
    }
    _drawGround(ctx, vis, now) {
      const t = this.town;
      // snow-covered town base
      ctx.fillStyle = '#dcebf7';
      ctx.fillRect(0, 0, W, H);
      // block lawns
      for (let by = 0; by < BLOCK_Y.length; by++) for (let bx = 0; bx < BLOCK_X.length; bx++) {
        const [x0, x1] = BLOCK_X[bx], [y0, y1] = BLOCK_Y[by];
        ctx.fillStyle = (bx + by) % 2 ? '#cfe4d8' : '#d7e9dc';
        rr(ctx, x0 - 26, y0 - 26, x1 - x0 + 52, y1 - y0 + 52, 22); ctx.fill();
      }
      // gardens: lawn, path, hedge blobs, flower beds under snow
      for (const g of t.gardens) {
        if (g.x + g.w < vis.x0 || g.x > vis.x1 || g.y + g.h < vis.y0 || g.y > vis.y1) continue;
        ctx.fillStyle = g.kind === 'park' ? '#c9e6cf' : g.kind === 'plaza' ? '#e3e8ee' : '#cfe8d4';
        rr(ctx, g.x, g.y, g.w, g.h, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(120,160,140,0.35)'; ctx.lineWidth = 2;
        rr(ctx, g.x, g.y, g.w, g.h, 12); ctx.stroke();
        if (g.house) {
          const h = g.house;
          // driveway + front path
          ctx.fillStyle = '#b9c4cf';
          const dy0 = h.frontSouth ? h.y + h.h - 8 : g.y;
          const dy1 = h.frontSouth ? g.y + g.h : h.y + 8;
          ctx.fillRect(h.gate.x - 27, Math.min(dy0, dy1), 54, Math.abs(dy1 - dy0));
          ctx.fillStyle = '#e8ddc8';
          ctx.fillRect(h.x + h.w / 2 - 13, Math.min(dy0, dy1), 26, Math.abs(dy1 - dy0));
          // hedge + flower dots
          for (let i = 0; i < 7; i++) {
            const hx = g.x + 22 + hash01(h.seed * 3 + i * 7) * (g.w - 44);
            const hy = g.y + 20 + hash01(h.seed * 5 + i * 11) * (g.h - 40);
            if (hx > h.x - 18 && hx < h.x + h.w + 18 && hy > h.y - 18 && hy < h.y + h.h + 18) continue;
            ctx.fillStyle = '#2e6b4a';
            ctx.beginPath(); ctx.arc(hx, hy, 11, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.beginPath(); ctx.ellipse(hx, hy - 6, 9, 4.5, 0, 0, TAU); ctx.fill();
          }
          for (let i = 0; i < 9; i++) {
            const fx = g.x + 18 + hash01(h.seed * 13 + i * 3) * (g.w - 36);
            const fy = g.y + 16 + hash01(h.seed * 17 + i * 5) * (g.h - 32);
            ctx.fillStyle = ['#ff7ab8', '#f2c94c', '#ff5a5a', '#c084fc'][i % 4];
            ctx.beginPath(); ctx.arc(fx, fy, 3, 0, TAU); ctx.fill();
          }
          if (h.snowman) this._drawSnowman(ctx, g.x + 34, g.y + g.h - 30);
          // mailbox + bins by the gate
          ctx.fillStyle = '#2e5fa3';
          rr(ctx, h.gate.x + 36, h.gate.y - 12, 18, 13, 4); ctx.fill();
          ctx.fillStyle = '#26303a'; ctx.fillRect(h.gate.x + 43, h.gate.y + 1, 4, 12);
          ctx.fillStyle = '#37474f';
          rr(ctx, h.gate.x - 56, h.gate.y - 10, 15, 19, 3); ctx.fill();
          ctx.fillStyle = '#27ae60';
          rr(ctx, h.gate.x - 38, h.gate.y - 10, 15, 19, 3); ctx.fill();
        }
      }
      // park paths
      ctx.strokeStyle = '#e8ddc8'; ctx.lineWidth = 30; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(1560, 925); ctx.lineTo(1560, 745); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1330, 838); ctx.lineTo(1790, 838); ctx.stroke();
      ctx.beginPath(); ctx.arc(1560, 838, 74, 0, TAU); ctx.stroke();
      // roads: sidewalks, asphalt, kerb snow, centre dashes
      const drawRoad = (x, y, w, h, vertical) => {
        ctx.fillStyle = '#aebac6';
        ctx.fillRect(x - 22, y - 22, w + 44, h + 44);
        ctx.fillStyle = '#c3cedb';
        ctx.fillRect(x - 18, y - 18, w + 36, h + 36);
        ctx.fillStyle = '#3a4656';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        if (vertical) { ctx.fillRect(x + 26, y, 34, h); ctx.fillRect(x + w - 60, y, 34, h); }
        else { ctx.fillRect(x, y + 26, w, 34); ctx.fillRect(x, y + h - 60, w, 34); }
        ctx.fillStyle = '#f2e7b8';
        if (vertical) for (let yy = y + 26; yy < y + h - 30; yy += 74) ctx.fillRect(x + w / 2 - 3, yy, 6, 38);
        else for (let xx = x + 26; xx < x + w - 30; xx += 74) ctx.fillRect(xx, y + h / 2 - 3, 38, 6);
        ctx.fillStyle = 'rgba(238,246,255,0.9)';
        if (vertical) { ctx.fillRect(x, y, 7, h); ctx.fillRect(x + w - 7, y, 7, h); }
        else { ctx.fillRect(x, y, w, 7); ctx.fillRect(x, y + h - 7, w, 7); }
      };
      for (const x of V_ROADS) drawRoad(x - ROAD_W / 2, -30, ROAD_W, H + 60, true);
      for (const y of H_ROADS) drawRoad(-30, y - ROAD_H / 2, W + 60, ROAD_H, false);
      // zebra crossings at every junction
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      for (const x of V_ROADS) for (const y of H_ROADS) {
        for (let i = -2; i <= 2; i++) {
          ctx.fillRect(x - ROAD_W / 2 + 12, y - ROAD_H / 2 - 34 + 0, 0, 0);
          ctx.fillRect(x + i * 34 - 11, y - ROAD_H / 2 - 40, 22, 30);
          ctx.fillRect(x + i * 34 - 11, y + ROAD_H / 2 + 10, 22, 30);
          ctx.fillRect(x - ROAD_W / 2 - 40, y + i * 34 - 11, 30, 22);
          ctx.fillRect(x + ROAD_W / 2 + 10, y + i * 34 - 11, 30, 22);
        }
        // manhole
        ctx.fillStyle = '#2c3542';
        ctx.beginPath(); ctx.arc(x + 46, y + 38, 13, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#55636f'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + 46, y + 38, 9, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
      }
      // garden fences (picket look)
      for (const f of t.fences) {
        if (f.w <= 0 || f.x + f.w < vis.x0 || f.x > vis.x1 || f.y + f.h < vis.y0 || f.y > vis.y1) continue;
        ctx.fillStyle = '#8a6844';
        ctx.fillRect(f.x, f.y, f.w, f.h);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        if (f.w > f.h) ctx.fillRect(f.x, f.y, f.w, 2.4);
        else ctx.fillRect(f.x, f.y, 2.4, f.h);
      }
      // bus stop + post box + hydrant on the main street
      this._drawStreetProps(ctx, now);
    }
    _drawSnowman(ctx, x, y) {
      ctx.fillStyle = 'rgba(90,120,160,0.30)';
      ctx.beginPath(); ctx.ellipse(x + 2, y + 4, 17, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y - 6, 14, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 26, 10, 0, TAU); ctx.fill();
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.arc(x - 3.4, y - 28, 1.6, 0, TAU); ctx.arc(x + 3.4, y - 28, 1.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e67e22';
      ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.lineTo(x + 11, y - 22); ctx.lineTo(x, y - 20); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d9383a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 8, y - 17); ctx.lineTo(x + 8, y - 17); ctx.stroke();
    }
    _drawStreetProps(ctx, now) {
      // bus stop
      const bx = 1310, by = H_ROADS[1] - ROAD_H / 2 - 52;
      ctx.fillStyle = 'rgba(90,120,160,0.28)';
      ctx.beginPath(); ctx.ellipse(bx + 40, by + 40, 48, 8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(160,210,240,0.42)';
      rr(ctx, bx, by, 86, 38, 6); ctx.fill();
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 3;
      rr(ctx, bx, by, 86, 38, 6); ctx.stroke();
      ctx.fillStyle = '#8c1d24'; rr(ctx, bx - 3, by - 9, 92, 11, 5); ctx.fill();
      ctx.fillStyle = '#ffffff'; rr(ctx, bx - 3, by - 12, 92, 6, 3); ctx.fill();
      ctx.fillStyle = '#26303a'; ctx.fillRect(bx + 8, by + 24, 70, 6);
      ctx.fillStyle = '#2e5fa3';
      ctx.beginPath(); ctx.arc(bx + 104, by + 8, 14, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 14px Nunito, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('BUS', bx + 104, by + 13);
      // red post box + hydrant
      ctx.fillStyle = '#c0272d'; rr(ctx, 1818, 1128, 24, 34, 7); ctx.fill();
      ctx.fillStyle = '#26303a'; ctx.fillRect(1823, 1138, 14, 4);
      ctx.fillStyle = '#ffffff'; rr(ctx, 1818, 1124, 24, 7, 3); ctx.fill();
      ctx.fillStyle = '#d9383a';
      rr(ctx, 1066, 570, 15, 24, 5); ctx.fill();
      ctx.beginPath(); ctx.arc(1073, 570, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f2c94c'; ctx.fillRect(1062, 580, 23, 5);
    }
    _drawParkFeatures(ctx, now) {
      // frozen fountain
      ctx.fillStyle = 'rgba(90,120,160,0.30)';
      ctx.beginPath(); ctx.ellipse(1563, 852, 56, 15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#9db3c4';
      ctx.beginPath(); ctx.ellipse(1560, 838, 54, 30, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#bfe6ff';
      ctx.beginPath(); ctx.ellipse(1560, 836, 45, 23, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(1560, 836, 30, 14, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#8aa4ba'; ctx.fillRect(1554, 788, 12, 42);
      ctx.beginPath(); ctx.ellipse(1560, 790, 24, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#eaf6ff';
      ctx.beginPath(); ctx.ellipse(1560, 787, 19, 7, 0, 0, TAU); ctx.fill();
      // benches
      for (const [x, y, a] of [[1452, 800, 0.5], [1668, 800, -0.5], [1452, 884, -0.4], [1668, 884, 0.4]]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        ctx.fillStyle = '#7a4a26'; rr(ctx, -30, -8, 60, 16, 5); ctx.fill();
        ctx.fillStyle = '#96603a'; rr(ctx, -30, -8, 60, 6, 3); ctx.fill();
        ctx.fillStyle = '#ffffff'; rr(ctx, -30, -11, 60, 5, 2); ctx.fill();
        ctx.restore();
      }
      // big Christmas tree with twinkling lights
      const tx = 1405, ty = 815;
      ctx.fillStyle = 'rgba(90,120,160,0.32)';
      ctx.beginPath(); ctx.ellipse(tx + 4, ty + 18, 46, 11, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6e4326'; ctx.fillRect(tx - 7, ty + 2, 14, 18);
      const tiers = [[58, 16], [46, -22], [34, -56], [21, -86]];
      tiers.forEach(([w, oy], i) => {
        ctx.fillStyle = i % 2 ? '#1d5c3a' : '#25734a';
        ctx.beginPath();
        ctx.moveTo(tx, ty + oy - 44); ctx.lineTo(tx + w, ty + oy + 18); ctx.lineTo(tx - w, ty + oy + 18);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.moveTo(tx, ty + oy - 44); ctx.lineTo(tx + w * 0.42, ty + oy - 8); ctx.lineTo(tx - w * 0.42, ty + oy - 8);
        ctx.closePath(); ctx.fill();
      });
      for (let i = 0; i < 34; i++) {
        const f = i / 34, ang = f * TAU * 3.2 + 0.6;
        const lx = tx + Math.cos(ang) * (48 - f * 34);
        const ly = ty + 8 - f * 118;
        const tw = 0.55 + 0.45 * Math.sin(now * 4 + i * 1.7);
        ctx.fillStyle = ['#ff5a5a', '#ffd24d', '#36c5f0', '#ff7ab8'][i % 4];
        ctx.globalAlpha = tw;
        ctx.beginPath(); ctx.arc(lx, ly, 3.4, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⭐', tx, ty - 126);
      // playground: slide + swings
      const px = 2180, py = 800;
      ctx.fillStyle = '#e8ddc8'; rr(ctx, px - 92, py - 62, 220, 130, 16); ctx.fill();
      ctx.strokeStyle = '#2e5fa3'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px - 58, py + 34); ctx.lineTo(px - 58, py - 34); ctx.lineTo(px - 8, py - 34); ctx.stroke();
      ctx.strokeStyle = '#d9383a'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(px - 10, py - 30); ctx.quadraticCurveTo(px + 34, py + 6, px + 62, py + 30); ctx.stroke();
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px + 92, py + 38); ctx.lineTo(px + 108, py - 36); ctx.lineTo(px + 124, py + 38); ctx.stroke();
      const sw = Math.sin(now * 1.8) * 12;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(px + 108, py - 34); ctx.lineTo(px + 108 + sw, py + 12); ctx.stroke();
      ctx.fillStyle = '#f2c94c'; ctx.fillRect(px + 94 + sw, py + 12, 28, 7);
    }
    _drawHouse(ctx, h, now) {
      const { x, y, w, hh } = { x: h.x, y: h.y, w: h.w, hh: h.h };
      ctx.fillStyle = 'rgba(80,105,145,0.30)';
      ctx.beginPath(); ctx.ellipse(x + w / 2 + 5, y + hh + 7, w * 0.54, 13, 0, 0, TAU); ctx.fill();
      // walls (front face + shaded side)
      ctx.fillStyle = h.pal.wall;
      rr(ctx, x, y + 26, w, hh - 26, 7); ctx.fill();
      ctx.fillStyle = 'rgba(70,50,30,0.14)';
      ctx.fillRect(x + w - 20, y + 26, 20, hh - 26);
      ctx.strokeStyle = 'rgba(90,65,40,0.35)'; ctx.lineWidth = 2;
      rr(ctx, x, y + 26, w, hh - 26, 7); ctx.stroke();
      // roof: three styles, snow on top
      const roofY = y - 16, eaveY = y + 34;
      ctx.fillStyle = h.pal.roof;
      ctx.beginPath();
      if (h.roofStyle === 0) { // gable
        ctx.moveTo(x - 13, eaveY); ctx.lineTo(x + w * 0.24, roofY); ctx.lineTo(x + w * 0.76, roofY); ctx.lineTo(x + w + 13, eaveY);
      } else if (h.roofStyle === 1) { // hip
        ctx.moveTo(x - 13, eaveY); ctx.lineTo(x + w * 0.16, roofY + 8); ctx.lineTo(x + w * 0.84, roofY + 8); ctx.lineTo(x + w + 13, eaveY);
      } else { // steep
        ctx.moveTo(x - 10, eaveY); ctx.lineTo(x + w / 2, roofY - 16); ctx.lineTo(x + w + 10, eaveY);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,25,18,0.45)'; ctx.lineWidth = 2.4; ctx.stroke();
      // shingle rows
      ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2;
      for (let i = 1; i <= 3; i++) {
        const yy = roofY + (eaveY - roofY) * i / 4;
        const inset = (1 - i / 4) * w * 0.2;
        ctx.beginPath(); ctx.moveTo(x - 8 + inset * 0.4, yy); ctx.lineTo(x + w + 8 - inset * 0.4, yy); ctx.stroke();
      }
      // snow cap
      ctx.fillStyle = 'rgba(248,252,255,0.94)';
      ctx.beginPath();
      if (h.roofStyle === 2) {
        ctx.moveTo(x + w / 2, roofY - 16); ctx.lineTo(x + w / 2 + 30, roofY + 16); ctx.lineTo(x + w / 2 - 30, roofY + 16);
      } else {
        const ry = h.roofStyle === 1 ? roofY + 8 : roofY;
        rr(ctx, x + w * 0.2, ry - 5, w * 0.6, 15, 7);
      }
      ctx.closePath(); ctx.fill();
      // chimney + smoke
      ctx.fillStyle = '#9a5a4a';
      ctx.fillRect(h.chimneyX - 9, roofY - 22, 18, 34);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(h.chimneyX - 11, roofY - 26, 22, 7);
      for (let i = 0; i < 4; i++) {
        const f = ((now * 0.22 + i * 0.25 + h.seed * 0.13) % 1);
        ctx.globalAlpha = 0.34 * (1 - f);
        ctx.fillStyle = '#eef6ff';
        ctx.beginPath();
        ctx.arc(h.chimneyX + Math.sin(now + i * 2 + h.seed) * 5 + f * 17, roofY - 32 - f * 44, 5 + f * 10, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // warm windows
      const win = (wx, wy, ww, wh) => {
        const glow = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 3, wx + ww / 2, wy + wh / 2, 42);
        glow.addColorStop(0, 'rgba(255,196,80,0.34)'); glow.addColorStop(1, 'rgba(255,196,80,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(wx + ww / 2, wy + wh / 2, 42, 0, TAU); ctx.fill();
        ctx.fillStyle = h.pal.trim; rr(ctx, wx - 3, wy - 3, ww + 6, wh + 6, 5); ctx.fill();
        ctx.fillStyle = '#ffd98a'; rr(ctx, wx, wy, ww, wh, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,244,200,0.9)'; ctx.fillRect(wx + 2, wy + 2, ww - 4, wh * 0.34);
        ctx.strokeStyle = 'rgba(110,75,35,0.65)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
        ctx.stroke();
      };
      win(x + 17, y + 52, 30, 34);
      win(x + w - 47, y + 52, 30, 34);
      // v2.7.51: no centre window — it sat right where the door
      // porch roof lands (porch top y+49..52, old window y+44..70,
      // same centre column), so the porch rode over the glass.
      // Two side windows + the door glass are the facade now,
      // with clear wall between every opening.
      // door + porch + wreath
      const dx = x + w / 2 - 17, dy = y + hh - 56;
      ctx.fillStyle = 'rgba(90,65,40,0.30)';
      rr(ctx, dx - 12, dy - 13, 58, 13, 6); ctx.fill();
      ctx.fillStyle = '#ffffff'; rr(ctx, dx - 12, dy - 16, 58, 7, 3); ctx.fill();
      ctx.fillStyle = h.pal.door; rr(ctx, dx, dy, 34, 56, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; rr(ctx, dx, dy, 34, 56, 6); ctx.stroke();
      ctx.fillStyle = '#ffd98a'; rr(ctx, dx + 8, dy + 7, 18, 17, 3); ctx.fill();
      ctx.strokeStyle = '#2e7d46'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(dx + 17, dy + 36, 8, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#d9383a';
      ctx.beginPath(); ctx.arc(dx + 17, dy + 28, 3, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(dx + 28, dy + 34, 3, 0, TAU); ctx.fill();
      // Christmas lights along the eaves
      if (h.lights) {
        for (let i = 0; i <= 12; i++) {
          const lx = x - 6 + (w + 12) * i / 12;
          const ly = eaveY + 5 + Math.sin(i * 1.35) * 3.4;
          const tw = 0.55 + 0.45 * Math.sin(now * 3.6 + i * 1.9 + h.seed);
          ctx.globalAlpha = tw;
          ctx.fillStyle = ['#ff5a5a', '#ffd24d', '#36c5f0', '#7dffbe', '#ff7ab8'][i % 5];
          ctx.beginPath(); ctx.arc(lx, ly, 3.5, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
    // v2.7.51 facade layout audit — ONE source of truth for where
    // the sign, awning, windows and door sit on a special
    // building, used by both the drawing and the QA state, so
    // what is checked is exactly what is drawn. Rules:
    //  - sign board y+54..88, right under the roof eave;
    //  - shop/bakery awning y+92..106, between sign and windows;
    //  - window tops at y+96 (y+108 under an awning) or lower on
    //    taller buildings — never under the sign or awning;
    //  - windows only in the wall zones LEFT and RIGHT of the
    //    centre door, with a 14 px pier of clear wall between
    //    door frame and nearest window — the door never stands
    //    on a window again (it used to cover the middle one).
    _specialLayout(s) {
      const { x, y, w, h } = s;
      const door = { x: x + w / 2 - 24, y: y + h - 78, w: 48, h: 78 };
      const shopfront = s.kind === 'shop' || s.kind === 'bakery';
      const winTop = Math.max(y + (shopfront ? 108 : 96), y + h - 92);
      const winH = (y + h - 16) - winTop;
      const windows = [];
      for (const [zx0, zx1] of [[x + 20, door.x - 14], [door.x + door.w + 14, x + w - 20]]) {
        const zoneW = zx1 - zx0;
        const n = zoneW >= 110 ? 2 : 1;
        const gap = 14;
        const ww = Math.min(62, (zoneW - (n - 1) * gap) / n);
        const total = n * ww + (n - 1) * gap;
        const startX = zx0 + (zoneW - total) / 2;
        for (let i = 0; i < n; i++)
          windows.push({ x: startX + i * (ww + gap), y: winTop, w: ww, h: winH });
      }
      return {
        sign: { y: y + 54, h: 34 },
        awning: shopfront ? { x: x + 18, y: y + 92, w: w - 36, h: 14 } : null,
        windows, door,
      };
    }
    _drawSpecial(ctx, s, now) {
      const { x, y, w, h } = s;
      ctx.fillStyle = 'rgba(80,105,145,0.30)';
      ctx.beginPath(); ctx.ellipse(x + w / 2 + 6, y + h + 8, w * 0.53, 15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = s.wall;
      rr(ctx, x, y + 42, w, h - 42, 9); ctx.fill();
      ctx.strokeStyle = 'rgba(90,65,40,0.4)'; ctx.lineWidth = 2.4;
      rr(ctx, x, y + 42, w, h - 42, 9); ctx.stroke();
      if (s.kind === 'church') {
        // tower + spire + cross
        ctx.fillStyle = s.wall; rr(ctx, x + w / 2 - 34, y - 58, 68, 118, 7); ctx.fill();
        ctx.fillStyle = s.roof;
        ctx.beginPath();
        ctx.moveTo(x + w / 2 - 44, y - 52); ctx.lineTo(x + w / 2, y - 132); ctx.lineTo(x + w / 2 + 44, y - 52);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y - 132); ctx.lineTo(x + w / 2 + 17, y - 102); ctx.lineTo(x + w / 2 - 17, y - 102);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y - 156); ctx.lineTo(x + w / 2, y - 128);
        ctx.moveTo(x + w / 2 - 11, y - 147); ctx.lineTo(x + w / 2 + 11, y - 147);
        ctx.stroke();
        // v2.7.51: round tower window lifted clear of the main
        // roof's top edge (y-8) — at y-18 its bottom arc dipped
        // 7 px into the roof band drawn over the tower.
        ctx.fillStyle = '#bfe6ff';
        ctx.beginPath(); ctx.arc(x + w / 2, y - 30, 17, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x + w / 2, y - 30, 17, 0, TAU); ctx.stroke();
      }
      // main roof
      ctx.fillStyle = s.roof;
      ctx.beginPath();
      ctx.moveTo(x - 15, y + 52); ctx.lineTo(x + w * 0.2, y - 8); ctx.lineTo(x + w * 0.8, y - 8); ctx.lineTo(x + w + 15, y + 52);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,25,18,0.45)'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = 'rgba(248,252,255,0.94)';
      rr(ctx, x + w * 0.17, y - 13, w * 0.66, 16, 8); ctx.fill();
      if (s.kind === 'hall') {
        ctx.fillStyle = '#8a6844'; ctx.fillRect(x + w / 2 - 4, y - 52, 8, 42);
        const wave = Math.sin(now * 5) * 4;
        ctx.fillStyle = '#35e08a';
        ctx.beginPath();
        ctx.moveTo(x + w / 2 + 4, y - 52);
        ctx.quadraticCurveTo(x + w / 2 + 30, y - 50 + wave, x + w / 2 + 52, y - 42 + wave);
        ctx.quadraticCurveTo(x + w / 2 + 28, y - 36 + wave, x + w / 2 + 4, y - 34);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 15px Nunito, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('€', x + w / 2 + 25, y - 39 + wave * 0.6);
      }
      // sign board, tucked right under the roof eave (y+52).
      // v2.7.51: it used to sit at y+58..94, which rode over the
      // tops of the Town Hall windows (the hall is the shortest
      // special, h170, so its windows start at y+78). The board
      // now ends at y+88 and the windows below start at y+96 at
      // the earliest — a clear gap on every special building.
      ctx.font = '800 21px Fredoka, Nunito, sans-serif';
      const tw = ctx.measureText(s.label).width + 34;
      ctx.fillStyle = '#26303a';
      rr(ctx, x + w / 2 - tw / 2, y + 54, tw, 34, 10); ctx.fill();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4;
      rr(ctx, x + w / 2 - tw / 2, y + 54, tw, 34, 10); ctx.stroke();
      ctx.fillStyle = '#fff8eb'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s.label, x + w / 2, y + 72);
      // shopfront / windows + door + awning, all placed by
      // _specialLayout (v2.7.51): windows flank the door with
      // clear wall between, nothing rides over anything else.
      const layout = this._specialLayout(s);
      for (const win of layout.windows) {
        const wx = win.x, ww = win.w, winTop = win.y, winH = win.h;
        const glow = ctx.createRadialGradient(wx + ww / 2, winTop + winH / 2, 4, wx + ww / 2, winTop + winH / 2, 56);
        glow.addColorStop(0, 'rgba(255,196,80,0.32)'); glow.addColorStop(1, 'rgba(255,196,80,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(wx + ww / 2, winTop + winH / 2, 56, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffffff'; rr(ctx, wx - 3, winTop, ww + 6, winH, 6); ctx.fill();
        ctx.fillStyle = s.kind === 'shop' || s.kind === 'bakery' ? '#cdeffd' : '#ffd98a';
        rr(ctx, wx, winTop + 3, ww, winH - 6, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.moveTo(wx + 8, y + h - 19); ctx.lineTo(wx + ww * 0.5, winTop + 3); ctx.lineTo(wx + ww * 0.72, winTop + 3); ctx.lineTo(wx + 28, y + h - 19);
        ctx.closePath(); ctx.fill();
        if (s.kind === 'bakery') { ctx.font = '24px sans-serif'; ctx.fillText('🥐🍰', wx + ww / 2, winTop + winH / 2 + 8); }
        if (s.kind === 'shop') { ctx.font = '24px sans-serif'; ctx.fillText('🧸🍬', wx + ww / 2, winTop + winH / 2 + 8); }
      }
      const door = layout.door;
      ctx.fillStyle = s.door; rr(ctx, door.x, door.y, door.w, door.h, 7); ctx.fill();
      ctx.fillStyle = '#ffd98a'; rr(ctx, door.x + 8, door.y + 10, 32, 30, 4); ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(door.x + 39, door.y + 44, 3.4, 0, TAU); ctx.fill();
      // striped awning for shop + bakery: a valance band between
      // the sign board and the shopfront windows (v2.7.51 — it
      // used to hang at y+104..128, over the window tops and the
      // top of the door).
      if (layout.awning) {
        const aw = layout.awning;
        for (let i = 0; i < 14; i++) {
          ctx.fillStyle = i % 2 ? '#ffffff' : (s.kind === 'shop' ? '#2e5fa3' : '#d9383a');
          const ax = aw.x + i * aw.w / 14;
          ctx.beginPath();
          ctx.moveTo(ax, aw.y); ctx.lineTo(ax + aw.w / 14, aw.y);
          ctx.lineTo(ax + aw.w / 14 - 4, aw.y + aw.h); ctx.lineTo(ax + 4, aw.y + aw.h);
          ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillRect(aw.x, aw.y, aw.w, 4);
      }
    }
    _drawTree(ctx, tr, now) {
      ctx.fillStyle = 'rgba(80,105,145,0.30)';
      ctx.beginPath(); ctx.ellipse(tr.x + 3, tr.y + 9, 24 * tr.s, 7, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6e4326';
      ctx.fillRect(tr.x - 4 * tr.s, tr.y - 8 * tr.s, 8 * tr.s, 18 * tr.s);
      if (tr.pine) {
        const tiers = [[34, 2], [27, -24], [19, -48]];
        tiers.forEach(([w, oy], i) => {
          ctx.fillStyle = i % 2 ? '#1d5c3a' : '#25734a';
          ctx.beginPath();
          ctx.moveTo(tr.x, tr.y + (oy - 34) * tr.s);
          ctx.lineTo(tr.x + w * tr.s, tr.y + oy * tr.s);
          ctx.lineTo(tr.x - w * tr.s, tr.y + oy * tr.s);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.72)';
          ctx.beginPath();
          ctx.moveTo(tr.x, tr.y + (oy - 34) * tr.s);
          ctx.lineTo(tr.x + w * 0.42 * tr.s, tr.y + (oy - 12) * tr.s);
          ctx.lineTo(tr.x - w * 0.42 * tr.s, tr.y + (oy - 12) * tr.s);
          ctx.closePath(); ctx.fill();
        });
      } else {
        for (const [ox, oy, r] of [[0, -34, 27], [-20, -18, 20], [20, -18, 20], [0, -14, 22]]) {
          ctx.fillStyle = '#3d7a52';
          ctx.beginPath(); ctx.arc(tr.x + ox * tr.s, tr.y + oy * tr.s, r * tr.s, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.82)';
          ctx.beginPath(); ctx.ellipse(tr.x + ox * tr.s, tr.y + (oy - r * 0.55) * tr.s, r * 0.72 * tr.s, r * 0.3 * tr.s, 0, 0, TAU); ctx.fill();
        }
      }
    }
    _drawLamp(ctx, l, now) {
      const glow = ctx.createRadialGradient(l.x, l.y - 54, 3, l.x, l.y - 54, 64);
      glow.addColorStop(0, 'rgba(255,214,120,0.42)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(l.x, l.y - 54, 64, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#26303a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(l.x, l.y + 6); ctx.lineTo(l.x, l.y - 50); ctx.stroke();
      ctx.fillStyle = '#37474f';
      ctx.beginPath(); ctx.ellipse(l.x, l.y + 8, 10, 4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(l.x, l.y - 56, 8.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#26303a'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(l.x, l.y - 56, 8.5, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(l.x, l.y - 65, 10, 4, 0, 0, TAU); ctx.fill();
    }
    _drawCar(ctx, x, y, ang, col, moving, stopped) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(10,16,26,0.38)';
      ctx.beginPath(); ctx.ellipse(3, 7, 52, 25, 0, 0, TAU); ctx.fill();
      if (moving) { // headlight beams
        const beam = ctx.createLinearGradient(48, 0, 150, 0);
        beam.addColorStop(0, 'rgba(255,233,168,0.34)'); beam.addColorStop(1, 'rgba(255,233,168,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(46, -16); ctx.lineTo(152, -34); ctx.lineTo(152, 34); ctx.lineTo(46, 16);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#141a22';
      for (const [wx, wy] of [[-32, -24], [30, -24], [-32, 15], [30, 15]]) rr(ctx, wx, wy, 20, 11, 4), ctx.fill();
      ctx.fillStyle = col;
      rr(ctx, -50, -23, 100, 46, 15); ctx.fill();
      ctx.strokeStyle = 'rgba(10,16,26,0.45)'; ctx.lineWidth = 2.4;
      rr(ctx, -50, -23, 100, 46, 15); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.20)';
      rr(ctx, -46, -20, 92, 13, 7); ctx.fill();
      // cabin + glass
      ctx.fillStyle = col;
      rr(ctx, -27, -19, 52, 38, 11); ctx.fill();
      ctx.strokeStyle = 'rgba(10,16,26,0.4)'; rr(ctx, -27, -19, 52, 38, 11); ctx.stroke();
      ctx.fillStyle = '#bfe6ff';
      rr(ctx, 8, -15, 15, 30, 5); ctx.fill();
      rr(ctx, -23, -15, 13, 30, 5); ctx.fill();
      ctx.fillStyle = 'rgba(70,110,150,0.75)';
      rr(ctx, -8, -16, 13, 32, 4); ctx.fill();
      // snow on the roof + bonnet
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      rr(ctx, -24, -17, 46, 15, 7); ctx.fill();
      rr(ctx, 30, -16, 17, 12, 6); ctx.fill();
      // lights
      ctx.fillStyle = moving ? '#ffe9a8' : '#d8dee6';
      ctx.beginPath(); ctx.arc(48, -15, 5, 0, TAU); ctx.arc(48, 15, 5, 0, TAU); ctx.fill();
      ctx.fillStyle = stopped ? '#ff2e3e' : '#a31e22';
      ctx.beginPath(); ctx.arc(-48, -15, 4.6, 0, TAU); ctx.arc(-48, 15, 4.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#26303a';
      ctx.fillRect(-50, -7, 4, 14);
      ctx.restore();
    }
    _drawMovingCar(ctx, car, now) {
      if (car.state === 'lift' || car.state === 'parachute') {
        // shadow stays on the street while the car floats
        ctx.fillStyle = 'rgba(16,34,52,0.34)';
        const sh = clamp(1 - car.liftH / 420, 0.35, 1);
        ctx.beginPath(); ctx.ellipse(car.x + 8, car.y + 16, 54 * sh, 24 * sh, 0, 0, TAU); ctx.fill();
        if (car.state === 'parachute') {
          const cy = car.y - car.liftH;
          ctx.strokeStyle = 'rgba(38,48,58,0.8)'; ctx.lineWidth = 2.4;
          for (const ox of [-38, -14, 14, 38]) {
            ctx.beginPath(); ctx.moveTo(car.x + ox, cy - 8);
            ctx.lineTo(car.x + ox * 1.5, cy - 78); ctx.stroke();
          }
          ctx.fillStyle = '#ff4d8d';
          ctx.beginPath(); ctx.ellipse(car.x, cy - 78, 72, 30, 0, Math.PI, TAU); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.ellipse(car.x, cy - 78, 38, 30, 0, Math.PI, TAU); ctx.fill();
          ctx.fillStyle = '#ff4d8d';
          ctx.beginPath(); ctx.ellipse(car.x, cy - 78, 15, 30, 0, Math.PI, TAU); ctx.fill();
        }
        const scale = car.state === 'lift' ? clamp(1 - car.liftH / 620, 0.55, 1) : 1;
        ctx.save();
        ctx.translate(car.x, car.y - car.liftH);
        ctx.scale(scale, scale);
        ctx.translate(-car.x, -car.y);
        this._drawCar(ctx, car.x, car.y, car.ang + (car.spin || 0), car.col, true, true);
        ctx.restore();
        return;
      }
      const bounce = car.bounceT > 0 ? Math.abs(Math.sin(car.bounceT * 16)) * 5 * car.bounceT : 0;
      this._drawCar(ctx, car.x, car.y - bounce, car.ang, car.col, true,
        car.stopped || car.cur < car.speed * 0.45);
    }
    _drawRescue(ctx, r, now) {
      // glowing stand-here ring + progress arc
      const pulse = 0.72 + Math.sin(now * 4.4 + r.seed) * 0.28;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,77,141,' + (0.55 + 0.4 * pulse).toFixed(2) + ')';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]); ctx.lineDashOffset = -now * 46;
      ctx.beginPath(); ctx.ellipse(r.sx, r.sy + 8, 40, 17, 0, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      if (r.progress > 0) {
        ctx.strokeStyle = '#7dffbe'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(r.sx, r.sy - 34, 17, -Math.PI / 2, -Math.PI / 2 + r.progress * TAU);
        ctx.stroke();
      }
      ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🆘', r.sx, r.sy - 22 + Math.sin(now * 3.4 + r.seed) * 4);
      ctx.restore();
      // the trapped person peeking out of the doorway, waving
      this._drawCivilian(ctx, {
        x: r.x, y: r.y + 8, kid: r.kid, pal: r.pal, ang: Math.PI / 2,
        walk: now * 7 + r.seed, state: 'cheer', seed: r.seed,
      }, now);
    }
    _drawPlayer(ctx, now) {
      const p = this.p;
      const moving = Math.hypot(p.vx, p.vy) > 12;
      const dir = dirOf(p.facing);
      ctx.save();
      if (p.invuln > 0 && Math.floor(now * 14) % 2 === 0) ctx.globalAlpha = 0.45;
      // gun behind him when aiming up-screen
      if (dir === 'up') this._drawGun(ctx, now);
      if (global.Characters && global.Characters.drawCharacterSprite) {
        global.Characters.drawCharacterSprite(ctx, 'nathaniel', p.x, p.y, {
          facing: p.facing, walkPhase: moving ? p.walk : 0, time: now,
        });
      } else {
        ctx.fillStyle = '#2e5fa3';
        ctx.beginPath(); ctx.arc(p.x, p.y - 12, 17, 0, TAU); ctx.fill();
      }
      if (dir !== 'up') this._drawGun(ctx, now);
      ctx.restore();
    }
    _drawGun(ctx, now) {
      const p = this.p;
      const recoil = p.recoil * 5;
      ctx.save();
      // held a touch forward of the body, so even aiming down-screen
      // the stock stays below Nathaniel's face (v2.7.50)
      ctx.translate(p.x + Math.cos(p.aim) * 15, p.y - 5 + Math.sin(p.aim) * 15);
      ctx.rotate(p.aim);
      ctx.scale(GUN_SCALE, GUN_SCALE);
      ctx.translate(-recoil, 0);
      // arms to the gun
      ctx.strokeStyle = '#d9383a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(13, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-14, -7); ctx.lineTo(25, -2); ctx.stroke();
      ctx.fillStyle = '#f2c49b';
      ctx.beginPath(); ctx.arc(14, 4, 4.6, 0, TAU); ctx.arc(26, -2, 4.6, 0, TAU); ctx.fill();
      // machine-gun body: receiver, long barrel, magazine, stock, sight
      ctx.fillStyle = '#26303a';
      rr(ctx, -14, -6, 38, 12, 4); ctx.fill();
      ctx.fillStyle = '#37474f';
      rr(ctx, -12, -8, 30, 5, 2.5); ctx.fill();
      ctx.fillStyle = '#141a22';
      ctx.fillRect(24, -3, 24, 6);
      ctx.fillRect(43, -5, 7, 10);
      ctx.fillStyle = '#55636f';
      for (let i = 0; i < 4; i++) ctx.fillRect(28 + i * 5, -4.6, 2.4, 9.2);
      ctx.fillStyle = '#6e4326';
      ctx.beginPath();
      ctx.moveTo(-14, -4); ctx.lineTo(-27, 1); ctx.lineTo(-27, 9); ctx.lineTo(-13, 7);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#141a22';
      ctx.save(); ctx.translate(4, 6); ctx.rotate(0.32); rr(ctx, -4, 0, 9, 19, 3); ctx.fill(); ctx.restore();
      ctx.fillRect(14, -13, 4, 7);
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath(); ctx.arc(16, -14, 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(-6, -2, 13, 3);
      // muzzle flash
      if (this.muzzleT > 0) {
        ctx.fillStyle = 'rgba(255,214,90,0.95)';
        ctx.beginPath();
        ctx.moveTo(50, 0); ctx.lineTo(66, -8); ctx.lineTo(61, 0); ctx.lineTo(70, 3); ctx.lineTo(58, 6); ctx.lineTo(64, 11);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff7d6';
        ctx.beginPath(); ctx.arc(54, 0, 6, 0, TAU); ctx.fill();
        const glow = ctx.createRadialGradient(56, 0, 2, 56, 0, 44);
        glow.addColorStop(0, 'rgba(255,196,80,0.5)'); glow.addColorStop(1, 'rgba(255,196,80,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(56, 0, 44, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    _drawCivilian(ctx, c, now) {
      const dir = dirOf(c.ang);
      const fleeing = c.state === 'flee';
      const cheering = c.state === 'cheer';
      const s = c.kid ? 0.72 : 1;
      const bob = Math.abs(Math.sin(c.walk)) * (fleeing ? 4.4 : 2.6);
      ctx.save();
      ctx.translate(c.x, c.y - bob);
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(60,85,120,0.34)';
      ctx.beginPath(); ctx.ellipse(0, 20 + bob, 16, 6, 0, 0, TAU); ctx.fill();
      const legSwing = Math.sin(c.walk) * (fleeing ? 8 : 5);
      ctx.strokeStyle = c.pal.pants; ctx.lineWidth = 8; ctx.lineCap = 'round';
      if (dir === 'left' || dir === 'right') {
        const f = dir === 'right' ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(f * legSwing, 19); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-f * legSwing, 19); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(-6, 19 - Math.max(0, legSwing) * 0.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(6, 4); ctx.lineTo(6, 19 - Math.max(0, -legSwing) * 0.5); ctx.stroke();
      }
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.ellipse(-6, 20, 6, 3.4, 0, 0, TAU); ctx.ellipse(6, 20, 6, 3.4, 0, 0, TAU); ctx.fill();
      // winter coat
      ctx.fillStyle = c.pal.coat;
      rr(ctx, -13, -18, 26, 27, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(20,25,35,0.35)'; ctx.lineWidth = 2;
      rr(ctx, -13, -18, 26, 27, 10); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(-13, 3, 26, 5);
      if (dir === 'down') {
        ctx.strokeStyle = 'rgba(20,25,35,0.4)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, 8); ctx.stroke();
      }
      // arms: up in panic / cheer, swinging otherwise
      ctx.strokeStyle = c.pal.coat; ctx.lineWidth = 8;
      const armSwing = Math.sin(c.walk) * 7;
      if (fleeing || cheering) {
        const wave = cheering ? Math.sin(now * 9 + c.seed) * 5 : 0;
        ctx.beginPath(); ctx.moveTo(-11, -12); ctx.lineTo(-21, -30 + wave); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(11, -12); ctx.lineTo(21, -30 - wave); ctx.stroke();
        ctx.fillStyle = c.pal.skin;
        ctx.beginPath(); ctx.arc(-21, -31 + wave, 4.6, 0, TAU); ctx.arc(21, -31 - wave, 4.6, 0, TAU); ctx.fill();
      } else if (dir === 'left' || dir === 'right') {
        const f = dir === 'right' ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(f * armSwing, 4); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(-17, 3 + armSwing * 0.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, -11); ctx.lineTo(17, 3 - armSwing * 0.5); ctx.stroke();
      }
      // head by direction
      const hx = dir === 'right' ? 3 : dir === 'left' ? -3 : 0;
      ctx.fillStyle = c.pal.skin;
      ctx.beginPath(); ctx.arc(hx, -29, 12, 0, TAU); ctx.fill();
      if (dir === 'up') {
        ctx.fillStyle = c.pal.hair;
        ctx.beginPath(); ctx.arc(hx, -31, 12, 0, TAU); ctx.fill();
      } else if (dir === 'down') {
        ctx.fillStyle = c.pal.hair;
        ctx.beginPath(); ctx.arc(hx, -35, 11.4, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = '#1c1410';
        ctx.beginPath(); ctx.arc(hx - 4.4, -29, 1.7, 0, TAU); ctx.arc(hx + 4.4, -29, 1.7, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,130,150,0.55)';
        ctx.beginPath(); ctx.arc(hx - 7.5, -24.5, 3, 0, TAU); ctx.arc(hx + 7.5, -24.5, 3, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 2;
        ctx.beginPath();
        if (fleeing) ctx.arc(hx, -21.5, 3.2, 0, TAU);
        else ctx.arc(hx, -25, 4.6, 0.25, Math.PI - 0.25);
        ctx.stroke();
      } else {
        const f = dir === 'right' ? 1 : -1;
        ctx.fillStyle = c.pal.hair;
        ctx.beginPath(); ctx.arc(hx - f * 2, -34, 11, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
        ctx.fillStyle = c.pal.skin;
        ctx.beginPath(); ctx.ellipse(hx + f * 10.5, -26, 4.4, 3.4, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#1c1410';
        ctx.beginPath(); ctx.arc(hx + f * 5.5, -29, 1.8, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,130,150,0.55)';
        ctx.beginPath(); ctx.arc(hx + f * 6.5, -24, 3, 0, TAU); ctx.fill();
      }
      // bobble hat
      ctx.fillStyle = c.pal.hat;
      ctx.beginPath(); ctx.arc(hx, -37, 12.4, Math.PI, TAU); ctx.fill();
      ctx.fillRect(hx - 12.4, -39, 24.8, 5.4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(hx, -50, 4.6, 0, TAU); ctx.fill();
      ctx.restore();
    }
    _drawAlien(ctx, a, now) {
      const type = ALIEN_TYPES[a.typeIdx];
      const dir = dirOf(a.ang);
      const lift = a.descendT > 0 ? a.descendT * 62 : 0;
      const bob = Math.abs(Math.sin(a.walk)) * 3.4;
      const s = type.scale;
      ctx.save();
      ctx.fillStyle = 'rgba(20,50,40,0.34)';
      ctx.beginPath(); ctx.ellipse(a.x, a.y + 16, 19 * s * (1 - lift / 260), 6.5, 0, 0, TAU); ctx.fill();
      if (lift > 2) { // beam sparkle column while descending
        ctx.strokeStyle = 'rgba(126,255,190,0.55)'; ctx.lineWidth = 3;
        ctx.setLineDash([7, 8]); ctx.lineDashOffset = -now * 60;
        ctx.beginPath(); ctx.moveTo(a.x, a.y - lift - 44); ctx.lineTo(a.x, a.y + 12); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.translate(a.x, a.y - bob - lift);
      ctx.scale(s, s);
      if (a.flashT > 0) ctx.globalAlpha = 0.72;
      const body = a.flashT > 0 ? '#ffffff' : type.body;
      const dark = a.flashT > 0 ? '#d8dee6' : type.dark;
      const legSwing = Math.sin(a.walk) * 7;
      const side = dir === 'left' || dir === 'right';
      const f = dir === 'left' ? -1 : 1;
      // legs / tentacles / crab legs
      ctx.strokeStyle = dark; ctx.lineCap = 'round';
      if (type.id === 'tentacle' || type.id === 'squid') {
        ctx.lineWidth = 6.5;
        for (let i = -2; i <= 2; i++) {
          const wig = Math.sin(a.walk * 1.7 + i * 1.35) * 6;
          ctx.beginPath();
          ctx.moveTo(i * 6.5, 8);
          ctx.quadraticCurveTo(i * 8 + wig, 17, i * 9.5 + wig * 1.5, 24);
          ctx.stroke();
        }
      } else if (type.id === 'crab') {
        ctx.lineWidth = 5.5;
        for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
          const wig = Math.sin(a.walk * 2 + i * 1.6 + (sgn > 0 ? 2 : 0)) * 4;
          ctx.beginPath();
          ctx.moveTo(sgn * 13, 4 + i * 4);
          ctx.lineTo(sgn * (24 + wig * 0.4), 10 + i * 5 + wig * 0.3);
          ctx.lineTo(sgn * (29 + wig * 0.4), 19 + i * 3);
          ctx.stroke();
        }
      } else {
        ctx.lineWidth = 7.5;
        if (side) {
          ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(f * legSwing, 21); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(-f * legSwing, 21); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(-6.5, 7); ctx.lineTo(-6.5, 21 - Math.max(0, legSwing) * 0.55); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(6.5, 7); ctx.lineTo(6.5, 21 - Math.max(0, -legSwing) * 0.55); ctx.stroke();
        }
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(-6.5, 22, 6, 3.2, 0, 0, TAU); ctx.ellipse(6.5, 22, 6, 3.2, 0, 0, TAU); ctx.fill();
      }
      // torso by kind
      ctx.fillStyle = body;
      if (type.id === 'crab') {
        ctx.beginPath(); ctx.ellipse(0, 0, 23, 16, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(0, -1, 16, 10.5, 0, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-20, -6); ctx.quadraticCurveTo(0, -15, 20, -6); ctx.stroke();
      } else if (type.id === 'robot') {
        rr(ctx, -15, -17, 30, 29, 7); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.6; rr(ctx, -15, -17, 30, 29, 7); ctx.stroke();
        ctx.fillStyle = '#26303a'; rr(ctx, -9, -9, 18, 13, 3); ctx.fill();
        ctx.fillStyle = Math.floor(now * 3 + a.seed) % 2 ? '#7dffbe' : '#ff4d6d';
        ctx.beginPath(); ctx.arc(-4, -2.5, 2.7, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffd24d';
        ctx.beginPath(); ctx.arc(4, -2.5, 2.7, 0, TAU); ctx.fill();
      } else if (type.id === 'antenna') {
        rr(ctx, -9.5, -24, 19, 36, 9); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.4; rr(ctx, -9.5, -24, 19, 36, 9); ctx.stroke();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(0, -3, 5.5, 9, 0, 0, TAU); ctx.fill();
      } else if (type.id === 'squid') {
        ctx.beginPath();
        ctx.moveTo(-15, 11); ctx.quadraticCurveTo(-17, -16, 0, -19);
        ctx.quadraticCurveTo(17, -16, 15, 11);
        ctx.quadraticCurveTo(7, 5, 0, 11); ctx.quadraticCurveTo(-7, 5, -15, 11);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.4; ctx.stroke();
      } else {
        rr(ctx, -13, -17, 26, 29, 11); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.4; rr(ctx, -13, -17, 26, 29, 11); ctx.stroke();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(0, -2, 6.5, 8.5, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#7dffbe';
        ctx.beginPath(); ctx.arc(0, -5, 3, 0, TAU); ctx.fill();
      }
      // arms / claws reaching the way they move
      ctx.strokeStyle = dark; ctx.lineWidth = 7;
      const reach = Math.sin(a.walk * 1.4) * 4;
      if (type.id === 'crab') {
        for (const sgn of [-1, 1]) {
          const cx = side ? f * 24 : sgn * 25;
          const cy = side && sgn < 0 ? 6 : -7 + reach * sgn * 0.4;
          ctx.beginPath(); ctx.moveTo(sgn * 16, 0); ctx.lineTo(cx, cy + 5); ctx.stroke();
          ctx.fillStyle = body;
          ctx.beginPath(); ctx.arc(cx, cy, 10, 0, TAU); ctx.fill();
          ctx.strokeStyle = dark; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(cx, cy, 10, 0, TAU); ctx.stroke();
          ctx.fillStyle = '#eaf6ff';
          ctx.beginPath();
          ctx.moveTo(cx + (side ? f * 4 : sgn * 4), cy - 8);
          ctx.lineTo(cx + (side ? f * 15 : sgn * 15), cy - 1);
          ctx.lineTo(cx + (side ? f * 4 : sgn * 4), cy + 3);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = dark; ctx.lineWidth = 7;
        }
      } else if (side) {
        ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(f * (21 + reach), -3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-f * 3, -9); ctx.lineTo(f * (14 - reach), 5); ctx.stroke();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.arc(f * (22 + reach), -3, 5.4, 0, TAU); ctx.fill();
      } else {
        const ay = dir === 'down' ? 2 : -6;
        ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(-21, ay + reach); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, -11); ctx.lineTo(21, ay - reach); ctx.stroke();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.arc(-21, ay + reach, 5.2, 0, TAU); ctx.arc(21, ay - reach, 5.2, 0, TAU); ctx.fill();
      }
      // head by direction — face front, plain back, profile sides
      const headY = type.id === 'crab' ? -19 : type.id === 'antenna' ? -40 : -31;
      const hx = side ? f * 4 : 0;
      if (type.id === 'robot') {
        ctx.fillStyle = body;
        rr(ctx, hx - 15, headY - 14, 30, 27, 7); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.6; rr(ctx, hx - 15, headY - 14, 30, 27, 7); ctx.stroke();
        ctx.strokeStyle = dark; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.moveTo(hx, headY - 14); ctx.lineTo(hx, headY - 27); ctx.stroke();
        ctx.fillStyle = Math.floor(now * 4 + a.seed) % 2 ? '#ff4d6d' : '#ffd24d';
        ctx.beginPath(); ctx.arc(hx, headY - 30, 4.4, 0, TAU); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(hx - 16, headY, 4.6, 0, TAU); ctx.arc(hx + 16, headY, 4.6, 0, TAU); ctx.fill();
        if (dir !== 'up') {
          ctx.fillStyle = '#141a22';
          rr(ctx, hx - 11 + (side ? f * 4 : 0), headY - 7, 22, 11, 5); ctx.fill();
          ctx.fillStyle = type.eye;
          const ex = side ? hx + f * 7 : hx;
          ctx.beginPath(); ctx.arc(ex - (side ? 0 : 5.5), headY - 1.5, 2.8, 0, TAU); ctx.fill();
          if (!side) { ctx.beginPath(); ctx.arc(ex + 5.5, headY - 1.5, 2.8, 0, TAU); ctx.fill(); }
          ctx.strokeStyle = dark; ctx.lineWidth = 2.2;
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath(); ctx.moveTo(hx + i * 6, headY + 8); ctx.lineTo(hx + i * 6, headY + 12); ctx.stroke();
          }
        }
      } else {
        const hr = type.id === 'classic' ? 16.5 : type.id === 'crab' ? 12 : 14.5;
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.ellipse(hx, headY, hr, hr * 1.12, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(hx, headY, hr, hr * 1.12, 0, 0, TAU); ctx.stroke();
        if (type.id === 'antenna' || type.id === 'classic') {
          ctx.strokeStyle = dark; ctx.lineWidth = 3.2;
          const n = type.id === 'antenna' ? 3 : 2;
          for (let i = 0; i < n; i++) {
            const ax = hx + (i - (n - 1) / 2) * 10;
            const sway = Math.sin(now * 5 + a.seed + i * 2) * 3.4;
            ctx.beginPath(); ctx.moveTo(ax, headY - hr * 0.92);
            ctx.quadraticCurveTo(ax + sway, headY - hr - 11, ax + sway * 1.6, headY - hr - 19);
            ctx.stroke();
            ctx.fillStyle = '#7dffbe';
            ctx.beginPath(); ctx.arc(ax + sway * 1.6, headY - hr - 21, 3.8, 0, TAU); ctx.fill();
          }
        }
        if (type.id === 'squid') {
          ctx.fillStyle = dark;
          ctx.beginPath();
          ctx.moveTo(hx - hr, headY - 4);
          ctx.quadraticCurveTo(hx, headY - hr - 17, hx + hr, headY - 4);
          ctx.quadraticCurveTo(hx, headY - 12, hx - hr, headY - 4);
          ctx.closePath(); ctx.fill();
        }
        if (dir === 'up') {
          // back of the head: markings, no face
          ctx.strokeStyle = dark; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(hx, headY - 2, hr * 0.55, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
          ctx.fillStyle = dark;
          ctx.beginPath(); ctx.arc(hx, headY - 7, 3.2, 0, TAU); ctx.fill();
        } else if (side) {
          const ex = hx + f * hr * 0.48;
          this._alienEye(ctx, type, ex, headY - 2, 1);
          if (type.id === 'triple') this._alienEye(ctx, type, hx + f * 2, headY - 10, 0.72);
          ctx.strokeStyle = dark; ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(hx + f * hr * 0.62, headY + 7, 4.6, f > 0 ? -0.5 : Math.PI - 1.1, f > 0 ? 1.25 : Math.PI + 0.5);
          ctx.stroke();
          ctx.fillStyle = body;
          ctx.beginPath(); ctx.ellipse(hx + f * (hr + 1), headY + 3, 5, 3.6, 0, 0, TAU); ctx.fill();
        } else {
          if (type.id === 'cyclops') {
            this._alienEye(ctx, type, hx, headY - 3, 1.65);
          } else if (type.id === 'triple') {
            this._alienEye(ctx, type, hx - 7.5, headY - 1, 0.92);
            this._alienEye(ctx, type, hx + 7.5, headY - 1, 0.92);
            this._alienEye(ctx, type, hx, headY - 11, 0.8);
          } else if (type.id === 'crab') {
            ctx.strokeStyle = dark; ctx.lineWidth = 3.4;
            for (const sgn of [-1, 1]) {
              ctx.beginPath(); ctx.moveTo(hx + sgn * 6, headY - 8); ctx.lineTo(hx + sgn * 9, headY - 19); ctx.stroke();
              this._alienEye(ctx, type, hx + sgn * 9.5, headY - 22, 0.82);
            }
          } else {
            this._alienEye(ctx, type, hx - 6.8, headY - 2, 1.08);
            this._alienEye(ctx, type, hx + 6.8, headY - 2, 1.08);
          }
          ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(hx, headY + 6.5, 5.4, 0.3, Math.PI - 0.3); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          for (const sgn of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(hx + sgn * 4 - 1.8, headY + 9.5);
            ctx.lineTo(hx + sgn * 4, headY + 14);
            ctx.lineTo(hx + sgn * 4 + 1.8, headY + 9.5);
            ctx.closePath(); ctx.fill();
          }
        }
      }
      ctx.restore();
      // health pips for the tough ones
      if (a.maxHp > 3 && a.hp < a.maxHp) {
        const w = 38, x0 = a.x - w / 2, y0 = a.y - lift - 74 * s;
        ctx.fillStyle = 'rgba(8,25,28,0.72)';
        rr(ctx, x0 - 2, y0 - 2, w + 4, 9, 4.5); ctx.fill();
        ctx.fillStyle = '#35e08a';
        rr(ctx, x0, y0, w * clamp(a.hp / a.maxHp, 0, 1), 5, 2.5); ctx.fill();
      }
    }
    _alienEye(ctx, type, x, y, s) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x, y, 5.6 * s, 7 * s, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = type.eye;
      ctx.beginPath(); ctx.ellipse(x, y + 0.6 * s, 3.1 * s, 4.6 * s, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x - 1.2 * s, y - 1.8 * s, 1.35 * s, 0, TAU); ctx.fill();
    }
    _drawUfoShadow(ctx, u, now) {
      const gx = u.phase === 'arrive' ? u.x : u.tx;
      const gy = u.phase === 'arrive' ? u.y + 190 : u.ty;
      ctx.fillStyle = 'rgba(16,34,52,0.34)';
      ctx.beginPath(); ctx.ellipse(gx + 26, gy + 24, 86, 25, 0, 0, TAU); ctx.fill();
      if (u.kind === 'abduct' && (u.phase === 'abduct-lift' || u.phase === 'abduct-arrive')) {
        const car = u.car;
        const gy = car.y - (car.liftH || 0);
        const pulse = 0.75 + Math.sin(now * 7 + u.hue) * 0.2;
        const beam = ctx.createLinearGradient(0, u.y + 26, 0, gy + 20);
        beam.addColorStop(0, 'rgba(126,255,190,' + (0.5 * pulse) + ')');
        beam.addColorStop(1, 'rgba(126,255,190,0.08)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(u.x - 34, u.y + 24); ctx.lineTo(u.x + 34, u.y + 24);
        ctx.lineTo(car.x + 66, gy + 20); ctx.lineTo(car.x - 66, gy + 20);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(126,255,190,0.8)'; ctx.lineWidth = 3;
        ctx.setLineDash([12, 9]); ctx.lineDashOffset = -now * 80;
        ctx.beginPath(); ctx.ellipse(car.x, car.y + 16, 72, 20, 0, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (u.phase === 'drop') {
        const pulse = 0.75 + Math.sin(now * 6 + u.hue) * 0.16;
        const beam = ctx.createLinearGradient(0, u.y + 26, 0, gy + 16);
        beam.addColorStop(0, 'rgba(126,255,190,' + (0.42 * pulse) + ')');
        beam.addColorStop(1, 'rgba(126,255,190,0.06)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(u.x - 34, u.y + 24);
        ctx.lineTo(u.x + 34, u.y + 24);
        ctx.lineTo(u.tx + 76, gy + 16);
        ctx.lineTo(u.tx - 76, gy + 16);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(126,255,190,0.75)'; ctx.lineWidth = 3;
        ctx.setLineDash([12, 9]); ctx.lineDashOffset = -now * 70;
        ctx.beginPath(); ctx.ellipse(u.tx, gy + 14, 76, 21, 0, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    _drawUfo(ctx, u, now) {
      ctx.save();
      ctx.translate(u.x, u.y + Math.sin(now * 2.2 + u.hue) * 5);
      const glow = ctx.createRadialGradient(0, 8, 8, 0, 8, 130);
      glow.addColorStop(0, 'rgba(126,255,190,0.34)'); glow.addColorStop(1, 'rgba(126,255,190,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 8, 130, 0, TAU); ctx.fill();
      // dome with a little pilot
      ctx.fillStyle = 'rgba(190,240,255,0.88)';
      ctx.beginPath(); ctx.ellipse(0, -22, 38, 30, 0, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = '#8fd18b';
      ctx.beginPath(); ctx.ellipse(0, -27, 13, 15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#101820';
      ctx.beginPath(); ctx.ellipse(-5, -29, 3.4, 5, -0.3, 0, TAU); ctx.ellipse(5, -29, 3.4, 5, 0.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(-13, -38, 15, 8, -0.5, Math.PI * 0.9, Math.PI * 1.55); ctx.stroke();
      // saucer body
      const body = ctx.createLinearGradient(0, -24, 0, 30);
      body.addColorStop(0, '#d7e3ee'); body.addColorStop(0.45, '#8fa6ba'); body.addColorStop(1, '#4c6076');
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 2, 92, 27, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 2, 92, 27, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#6d859c';
      ctx.beginPath(); ctx.ellipse(0, 15, 58, 16, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#2c3e50';
      ctx.beginPath(); ctx.ellipse(0, 21, 30, 9, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7dffbe';
      ctx.beginPath(); ctx.ellipse(0, 21, 19, 5.6, 0, 0, TAU); ctx.fill();
      // rim lights chasing round
      for (let i = 0; i < 11; i++) {
        const f = i / 10;
        const lx = -78 + f * 156;
        const ly = 8 + Math.sin(f * Math.PI) * 13;
        const on = Math.floor(now * 7 + i + u.hue) % 3 !== 0;
        ctx.fillStyle = on ? ['#ff5a5a', '#ffd24d', '#36c5f0', '#7dffbe'][i % 4] : '#54687c';
        ctx.beginPath(); ctx.arc(lx, ly, 5.2, 0, TAU); ctx.fill();
        if (on) {
          ctx.globalAlpha = 0.32;
          ctx.beginPath(); ctx.arc(lx, ly, 11, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
    }
  }

  AlienTown.W = W; AlienTown.H = H;
  AlienTown.GOAL = BASE_GOAL; AlienTown.BASE_GOAL = BASE_GOAL;
  AlienTown.GOAL_STEP = GOAL_STEP; AlienTown.REWARD = REWARD;
  AlienTown.MAX_HEALTH = MAX_HEALTH; AlienTown.ZAP_DAMAGE = ZAP_DAMAGE;
  AlienTown.TYPES = ALIEN_TYPES;
  AlienTown.GUN_SCALE = GUN_SCALE;
  global.AlienTown = AlienTown;
})(window);
