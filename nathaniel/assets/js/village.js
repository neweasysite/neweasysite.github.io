/* ============================================================
   Nathaniel the Stalker — v2.7.74: THE VILLAGE
   ------------------------------------------------------------
   The driveway road runs north past the snowball playground,
   turns west through a gate in the playground fence and winds
   through a proper snowy village: cottages with yards, barns,
   sheds, fields between the houses (winter — no tractors),
   a church with a graveyard, villagers at work, dogs running
   and barking, a deer in the fields, cars that stop and wait
   for pedestrians, and Jadzia Shop (Pani Jadzia's Polish village shop, v2.7.80) at the far end.

   This module owns the village GEOMETRY and DRAWING. The yard
   module owns behaviour (collisions via free(), updates, save
   state) and calls into here. Coordinates are yard-world
   coordinates: the village extends west of x=0 down to
   WORLD_WEST, at playground latitudes (y roughly -780..-40).

   The road is a rounded, uneven ribbon: a polyline of control
   points with varying half-width, drawn with round joins so
   every bend is smooth. The road surface itself is bare
   (no snow to scoop); the verges and fields are snowy.
   ============================================================ */
(function (global) {
  'use strict';

  const WORLD_WEST = -3600;
  const AREA = { x: -3560, y: -790, w: 3620, h: 800 }; // walkable village ground
  // Scene gate at the east end of the road: Nathaniel arrives on
  // the road just inside it and leaves by the same gate (the pink
  // button, like the front door). The playground fence stays shut.
  const GATE = { x: -60, y: -302, spawn: { x: -185, y: -304 },
    playSpawn: { x: 128, y: -295 } };
  // v2.7.68: turning area (plac manewrowy) in front of the yard
  // entrance — a cleared asphalt bulb at the east end of the
  // road where the village car turns around and heads back west
  // instead of vanishing at the gate.
  const TURN = { x: -155, y: -300, rx: 98, ry: 74 };

  // ---- The winding village road -------------------------------------
  // Gentle control points, ~420 px apart, joined by a Catmull-Rom
  // spline sampled every few pixels: the road bends in long smooth
  // curves, never in angular zigzags. w = half width (wide: a car
  // and Nathaniel pass each other with room to spare).
  const ROAD_CTRL = [
    { x: 28, y: -298, w: 58 }, // ends at the playground fence/gate
    { x: -160, y: -302, w: 58 },
    { x: -560, y: -338, w: 60 },
    { x: -980, y: -306, w: 58 },
    { x: -1400, y: -352, w: 61 },
    { x: -1820, y: -318, w: 58 },
    { x: -2240, y: -364, w: 61 },
    { x: -2660, y: -332, w: 58 },
    { x: -3060, y: -376, w: 60 },
    { x: -3370, y: -428, w: 56 },
  ];
  const ROAD_PTS = [];
  (function () {
    const P = ROAD_CTRL;
    const ext = [P[0], ...P, P[P.length - 1]];
    for (let i = 1; i < ext.length - 2; i++) {
      const p0 = ext[i - 1], p1 = ext[i], p2 = ext[i + 1], p3 = ext[i + 2];
      const steps = 30;
      for (let j = 0; j < steps; j++) {
        const t = j / steps, t2 = t * t, t3 = t2 * t;
        const cr = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        ROAD_PTS.push({ x: cr(p0.x, p1.x, p2.x, p3.x),
          y: cr(p0.y, p1.y, p2.y, p3.y), w: p1.w + (p2.w - p1.w) * t });
      }
    }
    ROAD_PTS.push({ ...P[P.length - 1] });
  })();
  // Precomputed segments with cumulative length (cars drive along it)
  const ROAD_SEGS = [];
  let ROAD_LEN = 0;
  for (let i = 0; i < ROAD_PTS.length - 1; i++) {
    const a = ROAD_PTS[i], b = ROAD_PTS[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    // v2.7.89: segment geometry precomputed once — roadDist() is
    // called from steering/AI every frame and used to recompute
    // dx/dy/L2 + Math.hypot for all ~270 segments per call.
    ROAD_SEGS.push({ a, b, len, s0: ROAD_LEN,
      dx: b.x - a.x, dy: b.y - a.y,
      L2: (b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y) || 1,
      minx: Math.min(a.x, b.x), maxx: Math.max(a.x, b.x),
      miny: Math.min(a.y, b.y), maxy: Math.max(a.y, b.y) });
    ROAD_LEN += len;
  }
  function roadPointAt(s) {
    s = Math.max(0, Math.min(ROAD_LEN, s));
    let lo = 0, hi = ROAD_SEGS.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (s > ROAD_SEGS[mid].s0 + ROAD_SEGS[mid].len) lo = mid + 1;
      else hi = mid;
    }
    const seg = ROAD_SEGS[lo];
    const t = seg.len ? (s - seg.s0) / seg.len : 0;
    const x = seg.a.x + (seg.b.x - seg.a.x) * t;
    const y = seg.a.y + (seg.b.y - seg.a.y) * t;
    // heading from neighbours a few samples away: smooth, no kinks
    const i0 = Math.max(0, lo - 3), i1 = Math.min(ROAD_PTS.length - 1, lo + 4);
    const ang = Math.atan2(ROAD_PTS[i1].y - ROAD_PTS[i0].y,
      ROAD_PTS[i1].x - ROAD_PTS[i0].x);
    const w = seg.a.w + (seg.b.w - seg.a.w) * t;
    return { x, y, ang, w };
  }
  // Distance from a point to the road centreline + nearest s.
  // v2.7.89: exact same result, far less work — a segment whose
  // bounding box is already farther than the best hit so far is
  // rejected with four compares, and squared distances avoid
  // Math.hypot until the single winner is known. This ran
  // ~46k segment tests per frame just painting ground drifts.
  function roadDist(x, y) {
    let best2 = Infinity, bestS = 0, bestW = 58;
    for (const seg of ROAD_SEGS) {
      const bx = x < seg.minx ? seg.minx - x : (x > seg.maxx ? x - seg.maxx : 0);
      if (bx * bx >= best2) continue;
      const by = y < seg.miny ? seg.miny - y : (y > seg.maxy ? y - seg.maxy : 0);
      if (bx * bx + by * by >= best2) continue;
      let t = ((x - seg.a.x) * seg.dx + (y - seg.a.y) * seg.dy) / seg.L2;
      t = t < 0 ? 0 : (t > 1 ? 1 : t);
      const ex = x - (seg.a.x + seg.dx * t), ey = y - (seg.a.y + seg.dy * t);
      const d2 = ex * ex + ey * ey;
      if (d2 < best2) { best2 = d2; bestS = seg.s0 + seg.len * t; bestW = seg.a.w + (seg.b.w - seg.a.w) * t; }
    }
    return { d: Math.sqrt(best2), s: bestS, w: bestW };
  }
  function onRoad(x, y, margin) {
    const r = roadDist(x, y);
    if (r.d <= r.w + (margin || 0)) return true;
    // v2.7.68: the turning bulb is cleared asphalt too (no snow)
    const m = margin || 0;
    const ex = (x - TURN.x) / (TURN.rx + m), ey = (y - TURN.y) / (TURN.ry + m);
    return ex * ex + ey * ey <= 1;
  }

  // ---- Buildings -----------------------------------------------------
  // Set well back from the road, hundreds of pixels apart, with
  // yards and fields between them — nothing stands on top of
  // anything else and the road corridor stays completely clear.
  const SHOP = { x: -3420, y: -625, w: 214, h: 152, doorX: -3313, doorY: -458 };
  const CHURCH = { x: -2980, y: -640, w: 224, h: 176, doorX: -2868, doorY: -448 };
  const CEMETERY = { x: -3050, y: -232, w: 212, h: 152, gateX: -2944, gateY: -80 };

  const HOUSES = [
    { x: -650, y: -610, w: 180, h: 132, wall: '#e8dcc4', roof: '#8a3b2e', door: 'S', name: 'h1' },
    { x: -1390, y: -195, w: 170, h: 126, wall: '#dfe6ea', roof: '#3e5a74', door: 'N', name: 'h2' },
    { x: -1810, y: -615, w: 186, h: 136, wall: '#f0e2c8', roof: '#5d7a3a', door: 'S', name: 'h3' },
    { x: -2500, y: -198, w: 172, h: 128, wall: '#ead9d2', roof: '#7a3b52', door: 'N', name: 'h4' },
    { x: -2620, y: -608, w: 176, h: 130, wall: '#e2e8d8', roof: '#8a5a2e', door: 'S', name: 'h5' },
  ];
  const BARNS = [
    { x: -1020, y: -205, w: 160, h: 122, name: 'b1' },
    { x: -2180, y: -600, w: 164, h: 124, name: 'b2' },
  ];
  const SHEDS = [
    { x: -1080, y: -590, w: 92, h: 72, name: 's1' },
    { x: -2050, y: -185, w: 96, h: 76, name: 's2' },
  ];
  // Big fields between the houses: snowy, walkable, furrows under snow.
  const FIELDS = [
    { x: -430, y: -778, w: 330, h: 138 },
    { x: -1280, y: -782, w: 360, h: 142 },
    { x: -2080, y: -782, w: 380, h: 142 },
    { x: -2900, y: -788, w: 330, h: 122 },
    { x: -460, y: -218, w: 280, h: 152 },
    { x: -1680, y: -222, w: 340, h: 156 },
    { x: -3380, y: -232, w: 290, h: 162 },
  ];
  // Yard fences: short runs with a wide gate gap on the path.
  // They sit in the yards, far from the road — never across it.
  const FENCE_RUNS = [];
  function fenceRun(x, y, w, h) { FENCE_RUNS.push({ x, y, w, h }); }
  // h1 yard (south of house)
  fenceRun(-682, -452, 84, 10); fenceRun(-522, -452, 84, 10);
  fenceRun(-682, -452, 10, 34); fenceRun(-448, -452, 10, 34);
  // h3 yard
  fenceRun(-1844, -452, 88, 10); fenceRun(-1676, -452, 88, 10);
  fenceRun(-1844, -452, 10, 34); fenceRun(-1598, -452, 10, 34);
  // h5 yard
  fenceRun(-2652, -452, 84, 10); fenceRun(-2492, -452, 84, 10);
  fenceRun(-2652, -452, 10, 34); fenceRun(-2418, -452, 10, 34);
  // h2 yard (north of house)
  fenceRun(-1420, -238, 80, 10); fenceRun(-1270, -238, 80, 10);
  fenceRun(-1420, -238, 10, 62); fenceRun(-1200, -238, 10, 62);
  // h4 yard (north)
  fenceRun(-2530, -240, 80, 10); fenceRun(-2380, -240, 80, 10);
  fenceRun(-2530, -240, 10, 62); fenceRun(-2310, -240, 10, 62);
  // cemetery fence (wide gate at south centre)
  fenceRun(CEMETERY.x, CEMETERY.y, CEMETERY.w, 10);
  fenceRun(CEMETERY.x, CEMETERY.y + CEMETERY.h - 10, 76, 10);
  fenceRun(CEMETERY.x + 136, CEMETERY.y + CEMETERY.h - 10, 76, 10);
  fenceRun(CEMETERY.x, CEMETERY.y, 10, CEMETERY.h);
  fenceRun(CEMETERY.x + CEMETERY.w - 10, CEMETERY.y, 10, CEMETERY.h);
  // churchyard low wall fragments, wide gap on the path
  fenceRun(-3010, -454, 92, 10); fenceRun(-2818, -454, 92, 10);

  const TREES = [
    { x: -320, y: -520, s: 1.15 }, { x: -880, y: -520, s: 1.25 },
    { x: -1180, y: -510, s: 1.05 }, { x: -1470, y: -535, s: 1.2 },
    { x: -1980, y: -515, s: 1.1 }, { x: -2380, y: -520, s: 1.25 },
    { x: -2760, y: -525, s: 1.05 }, { x: -3220, y: -540, s: 1.15 },
    { x: -620, y: -120, s: 1.1 }, { x: -1520, y: -115, s: 1.2 },
    { x: -2220, y: -120, s: 1.05 }, { x: -2760, y: -130, s: 1.15, bare: true },
    { x: -1880, y: -180, s: 1.55 }, // the village Christmas tree on the green
  ];
  const LAMPS = [
    { x: -300, y: -212 }, { x: -1050, y: -428 }, { x: -1750, y: -232 },
    { x: -2450, y: -452 }, { x: -3160, y: -470 },
  ];

  // Smashable props (sword): hay bales, snowmen, crates, barrels.
  // All in yards and fields, well clear of the road. Destroyed
  // ones stay destroyed forever (saved; Fix-It never comes here).
  const PROPS = [
    { id: 'hay1', kind: 'hay', x: -300, y: -712 }, { id: 'hay2', kind: 'hay', x: -1010, y: -716 },
    { id: 'hay3', kind: 'hay', x: -1920, y: -716 }, { id: 'hay4', kind: 'hay', x: -1540, y: -150 },
    { id: 'hay5', kind: 'hay', x: -3240, y: -160 },
    { id: 'snow1', kind: 'snowman', x: -520, y: -430 }, { id: 'snow2', kind: 'snowman', x: -1760, y: -430 },
    { id: 'snow3', kind: 'snowman', x: -1510, y: -82 },
    { id: 'crate1', kind: 'crate', x: -920, y: -52 }, { id: 'crate2', kind: 'crate', x: -3460, y: -440 },
    { id: 'barrel1', kind: 'barrel', x: -2100, y: -450 }, { id: 'barrel2', kind: 'barrel', x: -1035, y: -485 },
    { id: 'wood1', kind: 'woodpile', x: -1568, y: -545 }, { id: 'wood2', kind: 'woodpile', x: -2330, y: -560 },
    // v2.7.72: a proper demolition haul everywhere — clusters on
    // every field and in the yards, all clear of the road, the
    // paths, doors and the turning bulb (checked in tests).
    // north fields
    { id: 'hay6', kind: 'hay', x: -150, y: -690 }, { id: 'crate3', kind: 'crate', x: -390, y: -745 },
    { id: 'wood3', kind: 'woodpile', x: -215, y: -752 },
    { id: 'crate4', kind: 'crate', x: -1225, y: -735 }, { id: 'barrel3', kind: 'barrel', x: -940, y: -668 },
    { id: 'hay7', kind: 'hay', x: -2025, y: -682 }, { id: 'crate5', kind: 'crate', x: -1785, y: -738 },
    { id: 'barrel4', kind: 'barrel', x: -1852, y: -662 }, { id: 'wood4', kind: 'woodpile', x: -1735, y: -688 },
    { id: 'hay8', kind: 'hay', x: -2825, y: -722 }, { id: 'crate6', kind: 'crate', x: -2660, y: -700 },
    { id: 'barrel5', kind: 'barrel', x: -2745, y: -752 },
    // south fields
    { id: 'hay9', kind: 'hay', x: -395, y: -148 }, { id: 'crate7', kind: 'crate', x: -248, y: -118 },
    { id: 'snow4', kind: 'snowman', x: -322, y: -92 },
    { id: 'crate8', kind: 'crate', x: -1625, y: -118 }, { id: 'barrel6', kind: 'barrel', x: -1452, y: -198 },
    { id: 'snow5', kind: 'snowman', x: -1582, y: -82 },
    { id: 'crate9', kind: 'crate', x: -3332, y: -108 }, { id: 'barrel7', kind: 'barrel', x: -3148, y: -202 },
    { id: 'wood5', kind: 'woodpile', x: -3185, y: -92 },
    // yards, barns, sheds, green, shop & church ends
    { id: 'crate10', kind: 'crate', x: -642, y: -424 }, { id: 'barrel8', kind: 'barrel', x: -714, y: -428 },
    { id: 'crate11', kind: 'crate', x: -1698, y: -432 }, { id: 'barrel9', kind: 'barrel', x: -1868, y: -426 },
    { id: 'snow6', kind: 'snowman', x: -2612, y: -426 }, { id: 'crate12', kind: 'crate', x: -2402, y: -424 },
    { id: 'barrel10', kind: 'barrel', x: -1428, y: -104 }, { id: 'snow7', kind: 'snowman', x: -1148, y: -92 },
    { id: 'crate13', kind: 'crate', x: -1152, y: -178 },
    { id: 'crate14', kind: 'crate', x: -2558, y: -158 }, { id: 'snow8', kind: 'snowman', x: -2278, y: -128 },
    { id: 'hay10', kind: 'hay', x: -818, y: -158 }, { id: 'barrel11', kind: 'barrel', x: -1082, y: -138 },
    { id: 'crate15', kind: 'crate', x: -1898, y: -138 }, { id: 'hay11', kind: 'hay', x: -2125, y: -148 },
    { id: 'wood6', kind: 'woodpile', x: -918, y: -562 }, { id: 'crate16', kind: 'crate', x: -1152, y: -545 },
    { id: 'hay12', kind: 'hay', x: -1942, y: -562 }, { id: 'crate17', kind: 'crate', x: -2262, y: -518 },
    { id: 'snow9', kind: 'snowman', x: -1912, y: -86 }, { id: 'crate18', kind: 'crate', x: -1822, y: -92 },
    { id: 'snow10', kind: 'snowman', x: -3522, y: -518 }, { id: 'wood7', kind: 'woodpile', x: -3522, y: -378 },
    { id: 'crate19', kind: 'crate', x: -2758, y: -88 },
    { id: 'crate20', kind: 'crate', x: -242, y: -502 }, { id: 'hay13', kind: 'hay', x: -425, y: -562 },
  ];
  const PROP_R = { hay: 26, snowman: 20, crate: 18, barrel: 16, woodpile: 24 };

  // Solid rects for collision (buildings + fences + trees + lamps + well)
  const WELL = { x: -1760, y: -165, r: 24 };
  function solids() {
    const out = [];
    out.push({ x: SHOP.x, y: SHOP.y, w: SHOP.w, h: SHOP.h });
    out.push({ x: CHURCH.x, y: CHURCH.y, w: CHURCH.w, h: CHURCH.h });
    for (const b of HOUSES.concat(BARNS, SHEDS)) out.push({ x: b.x, y: b.y, w: b.w, h: b.h });
    for (const f of FENCE_RUNS) out.push(f);
    for (const t of TREES) out.push({ x: t.x - 9, y: t.y - 9, w: 18, h: 18 });
    for (const l of LAMPS) out.push({ x: l.x - 6, y: l.y - 6, w: 12, h: 12 });
    out.push({ x: WELL.x - WELL.r, y: WELL.y - WELL.r, w: WELL.r * 2, h: WELL.r * 2 });
    // gate posts either side of the road (the gap itself is wide open)
    out.push({ x: GATE.x - 9, y: GATE.y - 96, w: 18, h: 18 });
    out.push({ x: GATE.x - 9, y: GATE.y + 78, w: 18, h: 18 });
    return out;
  }
  const SOLIDS = solids();

  // Gravestones inside the cemetery (drawn; small solids handled by yard)
  const GRAVES = [];
  (function () {
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        GRAVES.push({
          x: CEMETERY.x + 34 + col * 36 + (rnd() - 0.5) * 8,
          y: CEMETERY.y + 36 + row * 42 + (rnd() - 0.5) * 8,
          tilt: (rnd() - 0.5) * 0.16,
          candle: rnd() < 0.45,
          cross: rnd() < 0.3,
        });
      }
    }
  })();

  // Villagers: a handful, spread along the whole village, nobody
  // standing in the road. Behaviour lives in yard.js.
  const VILLAGERS = [
    { id: 'v_shovel', job: 'shovel', x: -560, y: -438, coat: '#b3543a', hat: '#5a3a26', skin: '#f2c79b', name: 'Mr Doyle' },
    { id: 'v_wood', job: 'carryWood', x: -1560, y: -505, coat: '#3a6b4f', hat: '#24382c', skin: '#e8b58a', name: 'Paddy' },
    { id: 'v_sweep', job: 'sweep', x: -3178, y: -512, coat: '#7a4a72', hat: '#4a2c44', skin: '#f6d3ae', name: 'Mrs Byrne', female: true },
    { id: 'v_walk', job: 'walkRoad', x: -1500, y: -270, coat: '#2e5a8a', hat: '#1c3854', skin: '#d99e6e', name: 'Sean' },
    { id: 'v_hens', job: 'hens', x: -2414, y: -38, coat: '#c2852e', hat: '#6b4a1c', skin: '#e8b58a', name: 'Mrs Kelly', female: true },
  ];
  // Two village dogs — Kajtek and Shrek cloned in other colours
  // (same 4-direction animated dog, see drawDog). Palettes in the
  // Animals.PAL shape.
  const DOGS = [
    { id: 'dog1', x: -398, y: -408, home: { x: -398, y: -408 },
      pal: { body: '#e8dcc8', belly: '#f7efe0', head: '#e8dcc8', patch: '#8a5a34', ear: '#6e4526', dark: '#c9b896', leg: '#e8dcc8', paw: '#f7efe0', nose: '#222', eye: '#111', muzzle: '#f7efe0', tail: '#8a5a34' } },
    { id: 'dog2', x: -2260, y: -255, home: { x: -2260, y: -255 },
      pal: { body: '#7d8894', belly: '#aeb8c2', head: '#7d8894', patch: '#3e4a56', ear: '#2e3842', dark: '#59636e', leg: '#7d8894', paw: '#aeb8c2', nose: '#111', eye: '#111', muzzle: '#aeb8c2', tail: '#3e4a56' } },
  ];
  const DEER_HOME = { x: -1120, y: -705 };
  const DEER_FLEE = { x: -1460, y: -758 };

  // ---- Drawing helpers ------------------------------------------------
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function shadow(ctx, x, y, rx, ry) {
    ctx.fillStyle = 'rgba(30,50,80,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Deterministic pseudo-random for decoration scatter
  function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  // v2.7.89 viewport culling: the village is 3620 px wide, the
  // phone shows ~700. Everything static used to be repainted
  // every frame (whole village + whole yard: ~8.7k paths/frame),
  // which is what melted weaker GPUs (Pixel 10) while a faster
  // phone stayed smooth. `view` is the visible world rect
  // {x0,y0,x1,y1}; null = draw everything (old behaviour).
  function inView(view, x, y, m) {
    if (!view) return true;
    const mm = m || 0;
    return x > view.x0 - mm && x < view.x1 + mm &&
      y > view.y0 - mm && y < view.y1 + mm;
  }
  function rectInView(view, x, y, w, h, m) {
    if (!view) return true;
    const mm = m || 0;
    return x + w > view.x0 - mm && x < view.x1 + mm &&
      y + h > view.y0 - mm && y < view.y1 + mm;
  }
  // v2.7.89: static scatter (drifts, road grit/lumps/patches,
  // rondo grit) is placed ONCE here with the exact same hash
  // formulas the per-frame painter used — identical picture,
  // but no hash()/onRoad()/roadPointAt() churn every frame.
  const DRIFTS = [];
  for (let i = 0; i < 170; i++) {
    const x = AREA.x + hash(i * 3 + 1) * AREA.w;
    const y = AREA.y + hash(i * 3 + 2) * AREA.h;
    if (onRoad(x, y, 6)) continue;
    DRIFTS.push({ x, y, rx: 26 + hash(i) * 46, ry: 8 + hash(i + 50) * 12,
      rot: hash(i + 9) * 0.6 - 0.3 });
  }
  const ROAD_PATCHES = [], ROAD_GRIT = [], ROAD_LUMPS = [], TURN_GRIT = [];
  for (let i = 0; i < 34; i++) {
    const p = roadPointAt(hash(i * 7 + 3) * ROAD_LEN);
    const off = (hash(i + 40) - 0.5) * p.w * 1.1;
    ROAD_PATCHES.push({ x: p.x + Math.cos(p.ang + Math.PI / 2) * off,
      y: p.y + Math.sin(p.ang + Math.PI / 2) * off,
      rx: 9 + hash(i) * 14, ry: 5 + hash(i + 8) * 7, rot: p.ang });
  }
  for (let i = 0; i < 170; i++) {
    const p = roadPointAt(hash(i * 11 + 5) * ROAD_LEN);
    const off = (hash(i + 90) - 0.5) * p.w * 1.7;
    ROAD_GRIT.push({ x: p.x + Math.cos(p.ang + Math.PI / 2) * off,
      y: p.y + Math.sin(p.ang + Math.PI / 2) * off });
  }
  for (let i = 0; i < 90; i++) {
    const p = roadPointAt(hash(i * 13 + 2) * ROAD_LEN);
    if (p.x > -310) continue; // never round the rondo (v2.7.69)
    const side = i % 2 ? 1 : -1;
    const off = side * (p.w + 10 + hash(i + 30) * 16);
    ROAD_LUMPS.push({ x: p.x + Math.cos(p.ang + Math.PI / 2) * off,
      y: p.y + Math.sin(p.ang + Math.PI / 2) * off,
      rx: 10 + hash(i) * 16, ry: 5 + hash(i + 4) * 6, rot: p.ang });
  }
  for (let i = 0; i < 46; i++) {
    const a = hash(i * 7 + 2) * Math.PI * 2, rr2 = Math.sqrt(hash(i * 13 + 5));
    TURN_GRIT.push({ x: TURN.x + Math.cos(a) * rr2 * (TURN.rx - 8),
      y: TURN.y + Math.sin(a) * rr2 * (TURN.ry - 8) });
  }

  // ---- Ground: snow, fields, road, paths ------------------------------
  function drawGround(ctx, t, view) {
    // Snowy village ground (slightly bluer than the playground snow)
    if (rectInView(view, AREA.x, AREA.y, AREA.w, AREA.h)) {
      const g = ctx.createLinearGradient(0, AREA.y, 0, AREA.y + AREA.h);
      g.addColorStop(0, '#eef4fb');
      g.addColorStop(1, '#e2ecf7');
      ctx.fillStyle = g;
      ctx.fillRect(AREA.x, AREA.y, AREA.w, AREA.h);
    }
    // Soft drifts (precomputed, culled)
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (const d of DRIFTS) {
      if (!inView(view, d.x, d.y, 80)) continue;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.rx, d.ry, d.rot, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fields: furrows showing through the snow, fence posts, hay bales
    for (const f of FIELDS) {
      if (!rectInView(view, f.x, f.y, f.w, f.h, 30)) continue;
      ctx.fillStyle = '#e6eef6';
      rr(ctx, f.x, f.y, f.w, f.h, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(140,160,190,0.5)';
      ctx.lineWidth = 2;
      rr(ctx, f.x, f.y, f.w, f.h, 14); ctx.stroke();
      ctx.strokeStyle = 'rgba(150,140,120,0.35)';
      ctx.lineWidth = 3;
      for (let fy = f.y + 14; fy < f.y + f.h - 8; fy += 16) {
        ctx.beginPath();
        ctx.moveTo(f.x + 8, fy);
        ctx.bezierCurveTo(f.x + f.w * 0.35, fy + 3, f.x + f.w * 0.65, fy - 3, f.x + f.w - 8, fy + 1);
        ctx.stroke();
      }
      // fence posts around the field
      ctx.fillStyle = '#7a5c3e';
      for (let px = f.x + 6; px < f.x + f.w - 4; px += 34) {
        ctx.fillRect(px, f.y - 3, 5, 9);
        ctx.fillRect(px, f.y + f.h - 6, 5, 9);
      }
      for (let py = f.y + 10; py < f.y + f.h - 8; py += 34) {
        ctx.fillRect(f.x - 3, py, 5, 9);
        ctx.fillRect(f.x + f.w - 2, py, 5, 9);
      }
    }
    // Scarecrow in the big north field
    if (inView(view, -1100, -705, 90)) drawScarecrow(ctx, -1100, -705, t);
    // Frozen ditch along the south fields
    if (rectInView(view, -2420, -70, 960, 40, 20)) {
    ctx.strokeStyle = 'rgba(150,190,225,0.8)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2420, -52);
    ctx.bezierCurveTo(-2100, -38, -1780, -60, -1460, -44);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2420, -54);
    ctx.bezierCurveTo(-2100, -40, -1780, -62, -1460, -46);
    ctx.stroke();
    }

    drawRoad(ctx, t, view);
    if (inView(view, -3185, -352, 320)) drawShopSnowTurn(ctx);
    if (inView(view, TURN.x, TURN.y, 260)) drawTurnArea(ctx);
    drawHouseSnow(ctx, view);
    drawPaths(ctx, view);
  }

  // v2.7.78: packed-snow turning patch south of the shop, where
  // the village car drives out onto the snow, swings round and
  // heads back east instead of vanishing at the road end. Flat
  // trampled snow with tyre arcs, no asphalt, no sign.
  function drawShopSnowTurn(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(206,222,240,0.38)';
    ctx.beginPath();
    ctx.ellipse(-3185, -352, 235, 104, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(222,234,248,0.34)';
    ctx.beginPath();
    ctx.ellipse(-3185, -352, 205, 86, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,168,200,0.38)';
    ctx.lineCap = 'round';
    for (const [rx, ry, wdt] of [[196, 74, 9], [168, 58, 8], [138, 44, 7]]) {
      ctx.lineWidth = wdt;
      ctx.beginPath();
      ctx.ellipse(-3195, -358, rx, ry, -0.04, Math.PI * 0.72, Math.PI * 2.18);
      ctx.stroke();
    }
    ctx.restore();
  }

  // v2.7.69: the turning area (rondo) before the yard entrance —
  // bare asphalt edge to edge, NO snow rim, NO white framing
  // round its edges (Castiel: "rondo bez śniegu na
  // obrzeżach/obramowaniu"). The asphalt apron runs from the
  // bulb east to the gate fence so the entrance lane is one
  // clear piece of road a car can drive in on, nothing standing
  // in the middle of it.
  function drawTurnArea(ctx) {
    ctx.fillStyle = '#4c5258';
    // entrance apron: bulb -> gate, covering the road's snowy
    // verge banks too (152 wide) so no white frame is left
    // round the rondo or the entrance lane
    rr(ctx, TURN.x - 10, TURN.y - 76, 104 - (TURN.x - 10), 152, 76);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(TURN.x, TURN.y, TURN.rx + 14, TURN.ry + 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // tyre tracks arcing round the bulb
    ctx.strokeStyle = 'rgba(28,32,38,0.28)';
    ctx.lineCap = 'round';
    for (const [rx, ry, wdt] of [[70, 44, 7], [54, 32, 6]]) {
      ctx.lineWidth = wdt;
      ctx.beginPath();
      ctx.ellipse(TURN.x + 6, TURN.y, rx, ry, 0, -2.5, 2.5);
      ctx.stroke();
    }
    // grit speckle like the road (precomputed v2.7.89)
    ctx.fillStyle = 'rgba(220,225,230,0.45)';
    for (const gp of TURN_GRIT) ctx.fillRect(gp.x, gp.y, 2.4, 2.4);
    // v2.7.69: no snow lumps round the rim either — the edge of
    // the rondo is clean asphalt meeting the snowfield.
  }

  // v2.7.69: snow spilling out from the houses — a drift apron
  // runs from each house front across its yard and only just
  // onto the street: the white tip reaches ~9 px past the
  // asphalt edge (~14 px with the shadow rim) on a 118 px road,
  // never anywhere near half of it. (In 2.7.68 the tip reached
  // ~38 px and the trampled paths below ran to the road centre,
  // which is the snow tongue Castiel screenshotted.)
  function roadCentreYAt(x) {
    let best = ROAD_PTS[0], bd = Infinity;
    for (const p of ROAD_PTS) {
      const d = Math.abs(p.x - x);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  function drawHouseSnow(ctx, view) {
    for (const b of HOUSES) {
      if (!rectInView(view, b.x, b.y, b.w, b.h + 190, 60)) continue;
      const cx = b.x + b.w / 2;
      const rp = b._rp || (b._rp = roadCentreYAt(cx)); // static: cache once
      const north = b.y + b.h < rp.y; // house on the north side
      const fromY = north ? b.y + b.h - 10 : b.y + 10;
      // barely onto the street: base 2 px past the asphalt edge,
      // rounded tip ~9 px past it (see the quadratic below)
      const toY = north ? rp.y - rp.w + 2 : rp.y + rp.w - 2;
      const dir = north ? 1 : -1;
      const w0 = b.w * 0.48, w1 = b.w * 0.37;
      const seed = hash(b.x * 0.7);
      const sway = (seed - 0.5) * 26;
      const apron = (dy, grow) => {
        ctx.beginPath();
        ctx.moveTo(cx - w0 - grow, fromY + dy);
        ctx.bezierCurveTo(cx - w0 * 0.94 - grow, fromY + (toY - fromY) * 0.5 + dy,
          cx - w1 - grow + sway, toY - dir * 40 + dy,
          cx - w1 * 0.72 + sway, toY + dy);
        ctx.quadraticCurveTo(cx + sway, toY + dir * (7 + grow), cx + w1 * 0.72 + sway, toY + dy);
        ctx.bezierCurveTo(cx + w1 + grow + sway, toY - dir * 40 + dy,
          cx + w0 * 0.94 + grow, fromY + (toY - fromY) * 0.5 + dy,
          cx + w0 + grow, fromY + dy);
        ctx.quadraticCurveTo(cx, fromY - dir * 14 + dy, cx - w0 - grow, fromY + dy);
        ctx.closePath();
      };
      ctx.fillStyle = 'rgba(165,185,212,0.5)'; // blue-grey shadow rim
      apron(dir * 3, 5); ctx.fill();
      const g = ctx.createLinearGradient(0, fromY, 0, toY);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#f2f7fc');
      ctx.fillStyle = g;
      apron(0, 0); ctx.fill();
      // soft drift shading + sparkle inside the apron
      ctx.fillStyle = 'rgba(190,208,232,0.35)';
      for (let i = 0; i < 7; i++) {
        const f = 0.12 + hash(b.x + i * 13) * 0.8;
        const y = fromY + (toY - fromY) * f;
        const x = cx + sway * f + (hash(b.x + i * 29) - 0.5) * b.w * (0.72 - 0.3 * f);
        ctx.beginPath();
        ctx.ellipse(x, y, 14 + hash(i + b.x) * 22, 5 + hash(i * 3 + b.x) * 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 12; i++) {
        const f = hash(b.x + i * 41);
        const y = fromY + (toY - fromY) * f;
        const x = cx + sway * f + (hash(b.x + i * 17) - 0.5) * b.w * 0.7;
        ctx.fillRect(x, y, 2.6, 2.6);
      }
    }
  }

  function drawScarecrow(ctx, x, y, t) {
    shadow(ctx, x, y + 16, 20, 6);
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 16); ctx.lineTo(x, y - 34); ctx.stroke();
    const sway = Math.sin(t * 0.9) * 2;
    ctx.beginPath(); ctx.moveTo(x - 24, y - 22 + sway); ctx.lineTo(x + 24, y - 22 - sway); ctx.stroke();
    // coat
    ctx.fillStyle = '#7a5a8a';
    rr(ctx, x - 11, y - 26, 22, 30, 6); ctx.fill();
    ctx.fillStyle = '#5e4370';
    rr(ctx, x - 11, y - 6, 22, 10, 4); ctx.fill();
    // straw hands + head
    ctx.strokeStyle = '#d9b45e';
    ctx.lineWidth = 3;
    for (const sx of [-24, 24]) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(x + sx, y - 22); ctx.lineTo(x + sx + i * 4, y - 14); ctx.stroke();
      }
    }
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath(); ctx.arc(x, y - 38, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath(); ctx.arc(x - 3.5, y - 39, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 3.5, y - 39, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y - 35, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // hat with snow
    ctx.fillStyle = '#8a6a34';
    ctx.beginPath(); ctx.ellipse(x, y - 46, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    rr(ctx, x - 8, y - 58, 16, 13, 4); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(x, y - 57, 9, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  }

  function roadPath(ctx, view) {
    // The sampled spline itself: dense points, round joins — the
    // ribbon bends in long smooth curves with no angular corners.
    // v2.7.89: only the stretch near the camera is stroked (the
    // widest pass is 152 px, so a 190 px margin covers the caps);
    // stroking all 271 points x4 passes every frame was pure waste
    // when 90% of the road was off-screen.
    ctx.beginPath();
    let started = false, firstS = 0;
    for (let i = 0; i < ROAD_PTS.length; i++) {
      const p = ROAD_PTS[i];
      if (view && (p.x < view.x0 - 190 || p.x > view.x1 + 190 ||
          p.y < view.y0 - 190 || p.y > view.y1 + 190)) { started = false; continue; }
      if (!started) {
        ctx.moveTo(p.x, p.y); started = true;
        if (!firstS) firstS = i < ROAD_SEGS.length ? ROAD_SEGS[i].s0 : ROAD_LEN;
      } else ctx.lineTo(p.x, p.y);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return firstS; // arc length at path start: keeps dashes pinned
  }
  function drawRoad(ctx, t, view) {
    if (view && !rectInView(view, AREA.x, -560, AREA.w, 340, 60)) return;
    // Snowy verge banks either side (ploughed snow), same spline
    for (const pass of [
      { width: 152, color: '#ffffff' },
      { width: 138, color: '#dbe7f4' },
    ]) {
      ctx.strokeStyle = pass.color;
      ctx.lineWidth = pass.width;
      roadPath(ctx, view); ctx.stroke();
    }
    // Asphalt ribbon
    ctx.strokeStyle = '#4c5258';
    ctx.lineWidth = 118;
    roadPath(ctx, view); ctx.stroke();
    // Worn centre dashes following the curve
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 20]);
    ctx.lineDashOffset = -(roadPath(ctx, view) % 36);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    // Worn patches / grit / verge lumps: precomputed + culled
    ctx.fillStyle = 'rgba(30,34,40,0.35)';
    for (const d of ROAD_PATCHES) {
      if (!inView(view, d.x, d.y, 40)) continue;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.rx, d.ry, d.rot, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(220,225,230,0.5)';
    for (const d of ROAD_GRIT) {
      if (!inView(view, d.x, d.y, 10)) continue;
      ctx.fillRect(d.x, d.y, 2.4, 2.4);
    }
    ctx.fillStyle = '#ffffff';
    for (const d of ROAD_LUMPS) {
      if (!inView(view, d.x, d.y, 50)) continue;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.rx, d.ry, d.rot, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPaths(ctx, view) {
    // Trampled-snow paths from doors/gates to the road, gently
    // curved like the road itself (quadratic through a mid point).
    // v2.7.69: every path ENDS 4 px before the asphalt edge, so
    // with the 30 px round cap the snow reaches only ~11 px onto
    // the 118 px road — lekko, a little way, never to the middle.
    // (Before, the ends sat 6-38 px from the road CENTRELINE, so
    // the cap pushed snow to/past half the road: Castiel's
    // screenshot.) Endpoints are measured against ROAD_PTS.
    // The shop needs no path: its front already stands at the
    // asphalt edge.
    ctx.strokeStyle = 'rgba(205,220,238,0.95)';
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    const paths = [
      [[-560, -470], [-566, -436], [-562, -401]],          // h1 (edge -397)
      [[-1305, -232], [-1302, -258], [-1312, -284]],       // h2 (edge -288)
      [[-1717, -472], [-1722, -428], [-1712, -386]],       // h3 (edge -382)
      [[-2414, -234], [-2410, -262], [-2422, -288]],       // h4 (edge -292)
      [[-2532, -472], [-2536, -436], [-2526, -403]],       // h5 (edge -399)
      [[-2868, -452], [-2872, -432], [-2862, -412]],       // church (edge -408)
      [[-2944, -80], [-2936, -150], [-2960, -222]],        // cemetery gate (south)
      [[-940, -200], [-944, -222], [-934, -243]],          // barn b1 (edge -247)
      [[-2098, -470], [-2102, -440], [-2092, -412]],       // barn b2 (edge -408)
      [[-1760, -150], [-1764, -204], [-1752, -257]],       // well / green (edge -261)
    ];
    for (const pts of paths) {
      if (!inView(view, pts[1][0], pts[1][1], 220)) continue;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
      ctx.stroke();
    }
    // footprints on paths
    ctx.fillStyle = 'rgba(160,185,215,0.6)';
    for (const pts of paths) {
      if (!inView(view, pts[1][0], pts[1][1], 220)) continue;
      for (let sIdx = 0; sIdx <= 10; sIdx++) {
        const t = sIdx / 10, u = 1 - t;
        const x = u * u * pts[0][0] + 2 * u * t * pts[1][0] + t * t * pts[2][0];
        const y = u * u * pts[0][1] + 2 * u * t * pts[1][1] + t * t * pts[2][1];
        const side = sIdx % 2 ? 5 : -5;
        ctx.beginPath();
        ctx.ellipse(x + side, y, 3.4, 2.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ---- Buildings --------------------------------------------------------
  function drawRoof(ctx, b, roofColor, t) {
    // Snowy pitched roof seen from above-ish: ridge along x
    const ridgeY = b.y + b.h * 0.42;
    ctx.fillStyle = roofColor;
    rr(ctx, b.x - 8, b.y - 10, b.w + 16, b.h + 14, 10); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    rr(ctx, b.x - 8, ridgeY, b.w + 16, b.y + b.h + 4 - ridgeY, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(b.x - 6, ridgeY); ctx.lineTo(b.x + b.w + 6, ridgeY); ctx.stroke();
    // snow blanket on the roof, thicker near the ridge
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    rr(ctx, b.x - 4, b.y - 8, b.w + 8, (ridgeY - b.y) * 0.86, 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    rr(ctx, b.x - 2, ridgeY + 2, b.w + 4, b.h * 0.3, 8); ctx.fill();
    // icicles along the eaves
    ctx.fillStyle = 'rgba(190,225,250,0.9)';
    for (let ix = b.x + 4; ix < b.x + b.w - 2; ix += 15) {
      const len = 6 + hash(ix * 1.7 + b.y) * 9;
      ctx.beginPath();
      ctx.moveTo(ix, b.y + b.h + 3);
      ctx.lineTo(ix + 3, b.y + b.h + 3 + len);
      ctx.lineTo(ix + 6, b.y + b.h + 3);
      ctx.closePath(); ctx.fill();
    }
  }
  function drawWindow(ctx, x, y, w, h, t, seed) {
    const flicker = 0.9 + Math.sin(t * 2.2 + seed * 7) * 0.08;
    ctx.fillStyle = '#5a4632';
    rr(ctx, x - 3, y - 3, w + 6, h + 6, 4); ctx.fill();
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, `rgba(255,214,120,${flicker})`);
    g.addColorStop(1, `rgba(255,170,70,${flicker})`);
    ctx.fillStyle = g;
    rr(ctx, x, y, w, h, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,30,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
    // snow sill
    ctx.fillStyle = '#ffffff';
    rr(ctx, x - 4, y + h + 2, w + 8, 5, 2.5); ctx.fill();
    // warm glow spill
    ctx.fillStyle = 'rgba(255,200,100,0.10)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 14, w * 0.9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawChimneySmoke(ctx, x, y, t, seed) {
    ctx.fillStyle = '#8a4a3a';
    rr(ctx, x - 9, y - 22, 18, 24, 3); ctx.fill();
    ctx.fillStyle = '#ffffff';
    rr(ctx, x - 10, y - 25, 20, 6, 3); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const ph = ((t * 0.22 + i * 0.25 + seed) % 1);
      const sx = x + Math.sin((ph * 5 + seed) * 2) * 7 * ph + ph * 14;
      const sy = y - 28 - ph * 52;
      ctx.fillStyle = `rgba(240,245,250,${0.5 * (1 - ph)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 6 + ph * 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawHouse(ctx, b, t) {
    shadow(ctx, b.x + b.w / 2, b.y + b.h + 12, b.w * 0.56, 16);
    // walls (front face below the roof)
    ctx.fillStyle = b.wall;
    rr(ctx, b.x, b.y + b.h * 0.55, b.w, b.h * 0.45 + 6, 6); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    rr(ctx, b.x, b.y + b.h - 8, b.w, 14, 6); ctx.fill();
    drawRoof(ctx, b, b.roof, t);
    drawChimneySmoke(ctx, b.x + b.w * 0.78, b.y + b.h * 0.3, t, hash(b.x));
    const frontY = b.y + b.h * 0.62;
    const doorX = b.x + b.w / 2;
    // windows either side of the door
    drawWindow(ctx, b.x + 20, frontY, 30, 34, t, b.x);
    drawWindow(ctx, b.x + b.w - 50, frontY, 30, 34, t, b.x + 3);
    // door with wreath
    ctx.fillStyle = '#5e3a22';
    rr(ctx, doorX - 17, frontY - 4, 34, b.h * 0.38 + 8, 5); ctx.fill();
    ctx.fillStyle = '#7a4c2c';
    rr(ctx, doorX - 13, frontY, 26, b.h * 0.38, 4); ctx.fill();
    ctx.strokeStyle = '#2e6b3a';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(doorX, frontY + 16, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c22e2e';
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(doorX + Math.cos(a) * 10, frontY + 16 + Math.sin(a) * 10, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd24d';
    ctx.beginPath(); ctx.arc(doorX + 9, frontY + b.h * 0.2, 3, 0, Math.PI * 2); ctx.fill();
    // fairy lights along the eaves
    const cols = ['#ff5a5a', '#ffd24d', '#5ad66b', '#5ab0ff', '#ff8ad6'];
    for (let i = 0; i <= 12; i++) {
      const lx = b.x + 6 + (b.w - 12) * i / 12;
      const ly = b.y + b.h + 2 + Math.sin(i / 12 * Math.PI * 4) * 3;
      const on = Math.sin(t * 3 + i * 1.7 + b.x) > -0.4;
      ctx.fillStyle = on ? cols[i % cols.length] : 'rgba(120,120,120,0.5)';
      ctx.beginPath(); ctx.arc(lx, ly, 3.2, 0, Math.PI * 2); ctx.fill();
      if (on) {
        ctx.fillStyle = 'rgba(255,240,180,0.25)';
        ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  function drawBarn(ctx, b, t) {
    shadow(ctx, b.x + b.w / 2, b.y + b.h + 12, b.w * 0.56, 15);
    ctx.fillStyle = '#9e3d2e';
    rr(ctx, b.x, b.y + b.h * 0.5, b.w, b.h * 0.5 + 6, 6); ctx.fill();
    // plank lines
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let px = b.x + 14; px < b.x + b.w - 6; px += 16) {
      ctx.beginPath(); ctx.moveTo(px, b.y + b.h * 0.52); ctx.lineTo(px, b.y + b.h + 4); ctx.stroke();
    }
    drawRoof(ctx, b, '#6e4a3a', t);
    // big X-braced doors
    const dx = b.x + b.w / 2 - 34, dy = b.y + b.h * 0.56, dw = 68, dh = b.h * 0.44 + 4;
    ctx.fillStyle = '#7e2f22';
    rr(ctx, dx, dy, dw, dh, 4); ctx.fill();
    ctx.strokeStyle = '#e8dcc8';
    ctx.lineWidth = 5;
    ctx.strokeRect(dx + 3, dy + 3, dw - 6, dh - 6);
    ctx.beginPath();
    ctx.moveTo(dx + 3, dy + 3); ctx.lineTo(dx + dw - 3, dy + dh - 3);
    ctx.moveTo(dx + dw - 3, dy + 3); ctx.lineTo(dx + 3, dy + dh - 3);
    ctx.moveTo(dx + dw / 2, dy); ctx.lineTo(dx + dw / 2, dy + dh);
    ctx.stroke();
    drawWindow(ctx, b.x + 16, b.y + b.h * 0.6, 24, 26, t, b.x + 9);
  }
  function drawShed(ctx, b, t) {
    shadow(ctx, b.x + b.w / 2, b.y + b.h + 10, b.w * 0.55, 12);
    ctx.fillStyle = '#7a6a55';
    rr(ctx, b.x, b.y + b.h * 0.5, b.w, b.h * 0.5 + 5, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    for (let px = b.x + 12; px < b.x + b.w - 4; px += 13) {
      ctx.beginPath(); ctx.moveTo(px, b.y + b.h * 0.52); ctx.lineTo(px, b.y + b.h + 3); ctx.stroke();
    }
    drawRoof(ctx, b, '#4f5a52', t);
    ctx.fillStyle = '#5e4f3c';
    rr(ctx, b.x + b.w / 2 - 15, b.y + b.h * 0.58, 30, b.h * 0.42 + 4, 4); ctx.fill();
    ctx.fillStyle = '#2c2c2c';
    ctx.beginPath(); ctx.arc(b.x + b.w / 2 + 8, b.y + b.h * 0.78, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  function drawShop(ctx, t) {
    const b = SHOP;
    shadow(ctx, b.x + b.w / 2, b.y + b.h + 14, b.w * 0.58, 17);
    ctx.fillStyle = '#f3e6cf';
    rr(ctx, b.x, b.y + b.h * 0.5, b.w, b.h * 0.5 + 8, 7); ctx.fill();
    drawRoof(ctx, b, '#2e6b5e', t);
    drawChimneySmoke(ctx, b.x + b.w * 0.16, b.y + b.h * 0.28, t, 0.4);
    // sign board
    ctx.fillStyle = '#17504a';
    rr(ctx, b.x + 18, b.y + b.h * 0.52, b.w - 36, 30, 7); ctx.fill();
    ctx.strokeStyle = '#ffd24d';
    ctx.lineWidth = 2.4;
    rr(ctx, b.x + 18, b.y + b.h * 0.52, b.w - 36, 30, 7); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 19px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("JADZIA SHOP", b.x + b.w / 2, b.y + b.h * 0.52 + 16);
    // big shop windows with goods silhouettes
    for (const wx of [b.x + 16, b.x + b.w - 72]) {
      ctx.fillStyle = '#4a3626';
      rr(ctx, wx - 3, b.y + b.h * 0.72, 62, 40, 5); ctx.fill();
      const g = ctx.createLinearGradient(0, b.y + b.h * 0.72, 0, b.y + b.h * 0.72 + 40);
      g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#ffb45e');
      ctx.fillStyle = g;
      rr(ctx, wx, b.y + b.h * 0.72 + 3, 56, 34, 4); ctx.fill();
      // jars & sweets on shelves
      const jarCols = ['#c22e4a', '#2e8a5a', '#e8a13a', '#5a7ac2', '#b45ec2'];
      for (let shelf = 0; shelf < 2; shelf++) {
        const sy = b.y + b.h * 0.72 + 14 + shelf * 16;
        ctx.fillStyle = 'rgba(90,60,30,0.85)';
        ctx.fillRect(wx + 3, sy + 6, 50, 3);
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = jarCols[(j + shelf * 2 + (wx > b.x + 100 ? 1 : 0)) % jarCols.length];
          rr(ctx, wx + 6 + j * 13, sy - 6, 9, 12, 3); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.fillRect(wx + 7 + j * 13, sy - 4, 3, 8);
        }
      }
    }
    // door (centre) with glass + OPEN sign + bell
    const doorX = b.doorX;
    ctx.fillStyle = '#17504a';
    rr(ctx, doorX - 20, b.y + b.h * 0.7, 40, b.h * 0.3 + 10, 6); ctx.fill();
    ctx.fillStyle = '#ffe2a0';
    rr(ctx, doorX - 14, b.y + b.h * 0.7 + 6, 28, 26, 4); ctx.fill();
    ctx.fillStyle = '#17504a';
    ctx.font = '800 10px Nunito, sans-serif';
    ctx.fillText('OPEN', doorX, b.y + b.h * 0.7 + 19);
    ctx.fillStyle = '#ffd24d';
    ctx.beginPath(); ctx.arc(doorX + 13, b.y + b.h * 0.88, 3.4, 0, Math.PI * 2); ctx.fill();
    // striped awning with snow
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#f6f0e2' : '#c22e4a';
      ctx.beginPath();
      const ax = b.x + 8 + i * (b.w - 16) / 8;
      ctx.moveTo(ax, b.y + b.h * 0.68);
      ctx.lineTo(ax + (b.w - 16) / 8, b.y + b.h * 0.68);
      ctx.lineTo(ax + (b.w - 16) / 8 - 3, b.y + b.h * 0.68 + 16);
      ctx.lineTo(ax + 3, b.y + b.h * 0.68 + 16);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    rr(ctx, b.x + 8, b.y + b.h * 0.68 - 4, b.w - 16, 7, 3.5); ctx.fill();
    // crates & sacks by the door (functional dressing, not labelled)
    drawCrate(ctx, b.x + b.w - 24, b.y + b.h + 16, 1);
    drawCrate(ctx, b.x + 22, b.y + b.h + 18, 0.85);
    ctx.fillStyle = '#c9b18a';
    ctx.beginPath(); ctx.ellipse(b.x + 44, b.y + b.h + 20, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(b.x + 44, b.y + b.h + 13, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  function drawChurch(ctx, t) {
    const b = CHURCH;
    shadow(ctx, b.x + b.w / 2, b.y + b.h + 14, b.w * 0.58, 17);
    // nave walls
    ctx.fillStyle = '#cfd4d8';
    rr(ctx, b.x, b.y + b.h * 0.48, b.w, b.h * 0.52 + 8, 7); ctx.fill();
    // stone courses
    ctx.strokeStyle = 'rgba(90,100,115,0.35)';
    ctx.lineWidth = 2;
    for (let sy = b.y + b.h * 0.56; sy < b.y + b.h; sy += 14) {
      ctx.beginPath(); ctx.moveTo(b.x + 4, sy); ctx.lineTo(b.x + b.w - 4, sy); ctx.stroke();
    }
    drawRoof(ctx, b, '#3c4654', t);
    // arched stained-glass windows, glowing
    for (let i = 0; i < 3; i++) {
      const wx = b.x + 34 + i * 62, wy = b.y + b.h * 0.6;
      ctx.fillStyle = '#5a6470';
      ctx.beginPath();
      ctx.moveTo(wx - 13, wy + 44);
      ctx.lineTo(wx - 13, wy + 8);
      ctx.quadraticCurveTo(wx, wy - 14, wx + 13, wy + 8);
      ctx.lineTo(wx + 13, wy + 44);
      ctx.closePath(); ctx.fill();
      const cols = ['#e8b13a', '#b43a5e', '#3a6bb4'];
      ctx.fillStyle = cols[i % 3];
      ctx.beginPath();
      ctx.moveTo(wx - 9, wy + 42);
      ctx.lineTo(wx - 9, wy + 9);
      ctx.quadraticCurveTo(wx, wy - 9, wx + 9, wy + 9);
      ctx.lineTo(wx + 9, wy + 42);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,230,160,0.55)';
      ctx.beginPath();
      ctx.moveTo(wx - 9, wy + 42);
      ctx.lineTo(wx - 9, wy + 9);
      ctx.quadraticCurveTo(wx, wy - 9, wx + 9, wy + 9);
      ctx.lineTo(wx + 9, wy + 42);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,45,55,0.8)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(wx, wy - 6); ctx.lineTo(wx, wy + 42);
      ctx.moveTo(wx - 9, wy + 20); ctx.lineTo(wx + 9, wy + 20);
      ctx.stroke();
    }
    // tower + spire + cross + clock (west end)
    const tx = b.x + 6, tw = 56;
    ctx.fillStyle = '#bfc6cc';
    rr(ctx, tx, b.y - 66, tw, b.h * 0.62 + 66, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,115,0.4)';
    for (let sy = b.y - 40; sy < b.y + b.h * 0.5; sy += 16) {
      ctx.beginPath(); ctx.moveTo(tx + 4, sy); ctx.lineTo(tx + tw - 4, sy); ctx.stroke();
    }
    // belfry arch
    ctx.fillStyle = '#2c333c';
    ctx.beginPath();
    ctx.moveTo(tx + tw / 2 - 11, b.y - 18);
    ctx.lineTo(tx + tw / 2 - 11, b.y - 44);
    ctx.quadraticCurveTo(tx + tw / 2, b.y - 58, tx + tw / 2 + 11, b.y - 44);
    ctx.lineTo(tx + tw / 2 + 11, b.y - 18);
    ctx.closePath(); ctx.fill();
    // bell
    const swing = Math.sin(t * 1.4) * 0.12;
    ctx.save();
    ctx.translate(tx + tw / 2, b.y - 50);
    ctx.rotate(swing);
    ctx.fillStyle = '#c9a13a';
    ctx.beginPath();
    ctx.moveTo(-8, 16);
    ctx.quadraticCurveTo(-8, 2, -3, -2);
    ctx.lineTo(3, -2);
    ctx.quadraticCurveTo(8, 2, 8, 16);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-10, 16, 20, 4);
    ctx.restore();
    // clock
    ctx.fillStyle = '#f6f0dc';
    ctx.beginPath(); ctx.arc(tx + tw / 2, b.y + 12, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3c4654'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tx + tw / 2, b.y + 12, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx + tw / 2, b.y + 12); ctx.lineTo(tx + tw / 2 + 6, b.y + 5);
    ctx.moveTo(tx + tw / 2, b.y + 12); ctx.lineTo(tx + tw / 2 - 2, b.y + 1);
    ctx.stroke();
    // spire
    ctx.fillStyle = '#2e3742';
    ctx.beginPath();
    ctx.moveTo(tx - 6, b.y - 64);
    ctx.lineTo(tx + tw / 2, b.y - 138);
    ctx.lineTo(tx + tw + 6, b.y - 64);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(tx + tw / 2 - 12, b.y - 108);
    ctx.lineTo(tx + tw / 2, b.y - 138);
    ctx.lineTo(tx + tw / 2 + 12, b.y - 108);
    ctx.quadraticCurveTo(tx + tw / 2, b.y - 100, tx + tw / 2 - 12, b.y - 108);
    ctx.closePath(); ctx.fill();
    // cross
    ctx.strokeStyle = '#e8c95e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tx + tw / 2, b.y - 160); ctx.lineTo(tx + tw / 2, b.y - 136);
    ctx.moveTo(tx + tw / 2 - 8, b.y - 152); ctx.lineTo(tx + tw / 2 + 8, b.y - 152);
    ctx.stroke();
    // arched door (east, facing the path)
    const doorX = b.doorX;
    ctx.fillStyle = '#4a3421';
    ctx.beginPath();
    ctx.moveTo(doorX - 18, b.y + b.h + 6);
    ctx.lineTo(doorX - 18, b.y + b.h * 0.74);
    ctx.quadraticCurveTo(doorX, b.y + b.h * 0.62, doorX + 18, b.y + b.h * 0.74);
    ctx.lineTo(doorX + 18, b.y + b.h + 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2e6b3a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(doorX, b.y + b.h * 0.8, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c22e2e';
    ctx.beginPath(); ctx.arc(doorX, b.y + b.h * 0.8 - 9, 3, 0, Math.PI * 2); ctx.fill();
  }
  function drawCemetery(ctx, t) {
    const c = CEMETERY;
    // darker, quieter snow inside
    ctx.fillStyle = '#e3ebf4';
    rr(ctx, c.x, c.y, c.w, c.h, 10); ctx.fill();
    // path cross
    ctx.fillStyle = 'rgba(200,214,232,0.9)';
    ctx.fillRect(c.gateX - 14, c.y + 8, 28, c.h - 16);
    ctx.fillRect(c.x + 10, c.y + c.h / 2 - 12, c.w - 20, 24);
    for (const gr of GRAVES) {
      shadow(ctx, gr.x, gr.y + 12, 13, 4.5);
      ctx.save();
      ctx.translate(gr.x, gr.y);
      ctx.rotate(gr.tilt);
      if (gr.cross) {
        ctx.fillStyle = '#9aa4ae';
        ctx.fillRect(-3, -26, 6, 34);
        ctx.fillRect(-10, -20, 20, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-10, -22, 20, 3.4);
      } else {
        ctx.fillStyle = '#a8b2bc';
        ctx.beginPath();
        ctx.moveTo(-11, 10);
        ctx.lineTo(-11, -12);
        ctx.quadraticCurveTo(0, -24, 11, -12);
        ctx.lineTo(11, 10);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(70,80,95,0.5)';
        ctx.fillRect(-6, -8, 12, 2.4);
        ctx.fillRect(-6, -2, 12, 2.4);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, -17, 11, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (gr.candle) {
        const fl = 0.75 + Math.sin(t * 9 + gr.x) * 0.25;
        ctx.fillStyle = `rgba(255,190,80,${0.35 * fl})`;
        ctx.beginPath(); ctx.arc(gr.x + 14, gr.y + 6, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c22e2e';
        rr(ctx, gr.x + 10, gr.y + 2, 8, 10, 2); ctx.fill();
        ctx.fillStyle = `rgba(255,220,130,${fl})`;
        ctx.beginPath(); ctx.ellipse(gr.x + 14, gr.y + 1, 2.6, 4, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  function drawFences(ctx, view) {
    for (const f of FENCE_RUNS) {
      if (!rectInView(view, f.x, f.y, f.w, f.h, 40)) continue;
      const horiz = f.w >= f.h;
      ctx.strokeStyle = '#6e5136';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      if (horiz) {
        for (const off of [2.5, 7.5]) {
          ctx.beginPath(); ctx.moveTo(f.x, f.y + off); ctx.lineTo(f.x + f.w, f.y + off); ctx.stroke();
        }
        ctx.fillStyle = '#7d5c3e';
        for (let px = f.x + 2; px < f.x + f.w - 2; px += 22) {
          ctx.fillRect(px, f.y - 4, 5.5, 15);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px - 0.5, f.y - 6.5, 6.5, 3.4);
          ctx.fillStyle = '#7d5c3e';
        }
      } else {
        for (const off of [2.5, 7.5]) {
          ctx.beginPath(); ctx.moveTo(f.x + off, f.y); ctx.lineTo(f.x + off, f.y + f.h); ctx.stroke();
        }
        ctx.fillStyle = '#7d5c3e';
        for (let py = f.y + 2; py < f.y + f.h - 2; py += 22) {
          ctx.fillRect(f.x - 1.5, py, 13, 5.5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(f.x - 1.5, py - 2.5, 13, 3.2);
          ctx.fillStyle = '#7d5c3e';
        }
      }
    }
  }
  function drawTree(ctx, tr, t) {
    const { x, y, s } = tr;
    shadow(ctx, x, y + 14 * s, 30 * s, 9 * s);
    ctx.fillStyle = '#5e4028';
    rr(ctx, x - 4.5 * s, y - 6 * s, 9 * s, 22 * s, 3); ctx.fill();
    if (tr.bare) {
      ctx.strokeStyle = '#4a3a2e';
      ctx.lineCap = 'round';
      const branch = (bx, by, ang, len, wdt, depth) => {
        if (depth === 0 || len < 6) return;
        const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
        ctx.lineWidth = wdt;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
        // snow on top of the branch
        ctx.strokeStyle = 'rgba(196,208,224,0.95)'; // v2.7.68 slightly grey snow, visible against the background
        ctx.lineWidth = Math.max(1.4, wdt * 0.45);
        ctx.beginPath(); ctx.moveTo(bx, by - wdt * 0.4); ctx.lineTo(ex, ey - wdt * 0.4); ctx.stroke();
        ctx.strokeStyle = '#4a3a2e';
        branch(ex, ey, ang - 0.42, len * 0.72, wdt * 0.68, depth - 1);
        branch(ex, ey, ang + 0.38, len * 0.74, wdt * 0.68, depth - 1);
      };
      branch(x, y - 4 * s, -Math.PI / 2, 34 * s, 7 * s, 4);
      return;
    }
    // snowy pine, three tiers
    const tiers = [
      { w: 62, top: -34, h: 40 },
      { w: 48, top: -58, h: 38 },
      { w: 32, top: -80, h: 36 },
    ];
    for (const tier of tiers) {
      ctx.fillStyle = '#1f5c3d';
      ctx.beginPath();
      ctx.moveTo(x - tier.w / 2 * s, y + (tier.top + tier.h) * s);
      ctx.quadraticCurveTo(x, y + (tier.top - 6) * s, x + tier.w / 2 * s, y + (tier.top + tier.h) * s);
      ctx.quadraticCurveTo(x, y + (tier.top + tier.h - 10) * s, x - tier.w / 2 * s, y + (tier.top + tier.h) * s);
      ctx.fill();
      // v2.7.68: snow on the pines is slightly grey-blue with a
      // darker rim, so it stays visible against the white ground
      // behind the tree instead of melting into it
      ctx.fillStyle = 'rgba(150,168,192,0.9)';
      ctx.beginPath();
      ctx.moveTo(x - tier.w * 0.36 * s, y + (tier.top + tier.h * 0.46) * s);
      ctx.quadraticCurveTo(x, y + (tier.top - 2) * s, x + tier.w * 0.36 * s, y + (tier.top + tier.h * 0.46) * s);
      ctx.quadraticCurveTo(x, y + (tier.top + tier.h * 0.33) * s, x - tier.w * 0.36 * s, y + (tier.top + tier.h * 0.46) * s);
      ctx.fill();
      ctx.fillStyle = 'rgba(203,215,230,0.96)';
      ctx.beginPath();
      ctx.moveTo(x - tier.w * 0.34 * s, y + (tier.top + tier.h * 0.42) * s);
      ctx.quadraticCurveTo(x, y + (tier.top - 4) * s, x + tier.w * 0.34 * s, y + (tier.top + tier.h * 0.42) * s);
      ctx.quadraticCurveTo(x, y + (tier.top + tier.h * 0.3) * s, x - tier.w * 0.34 * s, y + (tier.top + tier.h * 0.42) * s);
      ctx.fill();
    }
    ctx.fillStyle = '#cbd7e6'; // v2.7.68 grey snow cap
    ctx.beginPath(); ctx.arc(x, y - 82 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
  }
  function drawLamp(ctx, l, t) {
    shadow(ctx, l.x, l.y + 4, 12, 4);
    ctx.strokeStyle = '#2e3742';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x, l.y - 52); ctx.stroke();
    const glow = 0.75 + Math.sin(t * 2.4 + l.x) * 0.1;
    ctx.fillStyle = `rgba(255,214,130,${0.22 * glow})`;
    ctx.beginPath(); ctx.arc(l.x, l.y - 58, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,226,160,${glow})`;
    ctx.beginPath(); ctx.arc(l.x, l.y - 58, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e3742';
    ctx.beginPath();
    ctx.moveTo(l.x - 11, l.y - 64);
    ctx.lineTo(l.x, l.y - 76);
    ctx.lineTo(l.x + 11, l.y - 64);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(l.x - 8, l.y - 67);
    ctx.lineTo(l.x, l.y - 76);
    ctx.lineTo(l.x + 8, l.y - 67);
    ctx.quadraticCurveTo(l.x, l.y - 63, l.x - 8, l.y - 67);
    ctx.fill();
    // light pool on snow
    ctx.fillStyle = 'rgba(255,220,150,0.14)';
    ctx.beginPath(); ctx.ellipse(l.x, l.y + 6, 40, 13, 0, 0, Math.PI * 2); ctx.fill();
  }
  function drawWell(ctx, t) {
    const { x, y, r } = WELL;
    shadow(ctx, x, y + r * 0.8, r + 8, 9);
    ctx.fillStyle = '#8d99a5';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5e6a75';
    ctx.beginPath(); ctx.ellipse(x, y - 3, r - 6, (r - 6) * 0.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#274b63';
    ctx.beginPath(); ctx.ellipse(x, y - 3, r - 11, (r - 11) * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(180,220,250,0.5)';
    ctx.beginPath(); ctx.ellipse(x - 5, y - 7, 8, 3.4, -0.4, 0, Math.PI * 2); ctx.fill();
    // posts + little roof + bucket
    ctx.fillStyle = '#6e5136';
    ctx.fillRect(x - r - 2, y - 52, 6, 54);
    ctx.fillRect(x + r - 4, y - 52, 6, 54);
    ctx.fillStyle = '#7e2f22';
    ctx.beginPath();
    ctx.moveTo(x - r - 10, y - 50);
    ctx.lineTo(x, y - 74);
    ctx.lineTo(x + r + 10, y - 50);
    ctx.lineTo(x + r + 4, y - 44);
    ctx.lineTo(x, y - 64);
    ctx.lineTo(x - r - 4, y - 44);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - r - 6, y - 52);
    ctx.lineTo(x, y - 74);
    ctx.lineTo(x + r + 6, y - 52);
    ctx.quadraticCurveTo(x, y - 60, x - r - 6, y - 52);
    ctx.fill();
    const sway = Math.sin(t * 1.1) * 2.4;
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - 58); ctx.lineTo(x + sway, y - 34); ctx.stroke();
    ctx.fillStyle = '#8a5a34';
    rr(ctx, x + sway - 7, y - 34, 14, 12, 3); ctx.fill();
  }

  // ---- Smashable props ---------------------------------------------------
  function drawCrate(ctx, x, y, s) {
    s = s || 1;
    shadow(ctx, x, y + 13 * s, 17 * s, 5.5 * s);
    ctx.fillStyle = '#a97c4c';
    rr(ctx, x - 16 * s, y - 16 * s, 32 * s, 30 * s, 3); ctx.fill();
    ctx.strokeStyle = '#7d5a34';
    ctx.lineWidth = 3 * s;
    ctx.strokeRect(x - 14 * s, y - 14 * s, 28 * s, 26 * s);
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y - 14 * s); ctx.lineTo(x + 14 * s, y + 12 * s);
    ctx.moveTo(x + 14 * s, y - 14 * s); ctx.lineTo(x - 14 * s, y + 12 * s);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    rr(ctx, x - 16 * s, y - 20 * s, 32 * s, 7 * s, 3.5 * s); ctx.fill();
  }
  function drawProp(ctx, p, destroyed, t) {
    const { x, y } = p;
    if (destroyed) {
      // rubble that stays forever
      ctx.fillStyle = 'rgba(120,130,145,0.35)';
      ctx.beginPath(); ctx.ellipse(x, y + 8, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      if (p.kind === 'hay') {
        ctx.strokeStyle = '#c9a54e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const a = hash(i * 3 + x) * Math.PI * 2, d = 6 + hash(i + x) * 18;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * d, y + 6 + Math.sin(a) * d * 0.4);
          ctx.lineTo(x + Math.cos(a) * d + 10, y + 4 + Math.sin(a) * d * 0.4);
          ctx.stroke();
        }
      } else if (p.kind === 'snowman') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(x, y + 8, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8762e';
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 4); ctx.lineTo(x + 22, y + 8); ctx.lineTo(x + 8, y + 10);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#5e4028'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 16, y + 10); ctx.lineTo(x - 26, y + 2); ctx.stroke();
      } else if (p.kind === 'crate' || p.kind === 'woodpile') {
        ctx.fillStyle = '#8a6844';
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.translate(x - 16 + i * 8, y + 6 + (i % 2) * 4);
          ctx.rotate((hash(i + x) - 0.5) * 0.9);
          ctx.fillRect(-11, -3, 22, 6);
          ctx.restore();
        }
      } else if (p.kind === 'barrel') {
        ctx.fillStyle = '#7d5a34';
        ctx.save();
        ctx.translate(x, y + 6); ctx.rotate(1.35);
        rr(ctx, -13, -17, 26, 34, 8); ctx.fill();
        ctx.strokeStyle = '#4a3a26'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(13, -8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(13, 8); ctx.stroke();
        ctx.restore();
      }
      return;
    }
    if (p.kind === 'hay') {
      shadow(ctx, x, y + 18, 30, 9);
      ctx.fillStyle = '#d9b45e';
      ctx.beginPath(); ctx.ellipse(x, y, 27, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b8923e'; ctx.lineWidth = 3;
      for (const rr2 of [19, 12, 5]) {
        ctx.beginPath(); ctx.ellipse(x, y, rr2, rr2 * 0.88, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = '#e8cc7e'; ctx.lineWidth = 2.4;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + hash(x) * 2;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 7);
        ctx.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 21);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x, y - 20, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'snowman') {
      shadow(ctx, x, y + 20, 24, 8);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y + 8, 19, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 16, 13.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(170,200,235,0.45)';
      ctx.beginPath(); ctx.ellipse(x + 7, y + 14, 11, 8, 0.5, 0, Math.PI * 2); ctx.fill();
      // stick arms
      ctx.strokeStyle = '#5e4028'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      const wave = Math.sin(t * 1.6 + x) * 2;
      ctx.beginPath(); ctx.moveTo(x - 12, y - 8); ctx.lineTo(x - 30, y - 20 + wave); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 12, y - 8); ctx.lineTo(x + 30, y - 22 - wave); ctx.stroke();
      // face
      ctx.fillStyle = '#2c2c2c';
      ctx.beginPath(); ctx.arc(x - 4.5, y - 19, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 4.5, y - 19, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8762e';
      ctx.beginPath();
      ctx.moveTo(x, y - 16); ctx.lineTo(x + 13, y - 13.5); ctx.lineTo(x, y - 12);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2c2c2c';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(x, y - 2 + i * 8, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      // scarf + hat
      ctx.fillStyle = '#c22e4a';
      rr(ctx, x - 12, y - 7, 24, 7, 3.5); ctx.fill();
      rr(ctx, x + 4, y - 2, 7, 15, 3); ctx.fill();
      ctx.fillStyle = '#2e3742';
      ctx.beginPath(); ctx.ellipse(x, y - 28, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
      rr(ctx, x - 8.5, y - 42, 17, 15, 3); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x, y - 42, 9, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'crate') {
      drawCrate(ctx, x, y, 1.05);
    } else if (p.kind === 'barrel') {
      shadow(ctx, x, y + 16, 18, 6);
      ctx.fillStyle = '#8a6844';
      rr(ctx, x - 15, y - 20, 30, 36, 9); ctx.fill();
      ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 2.4;
      for (const px of [-7, 0, 7]) {
        ctx.beginPath(); ctx.moveTo(x + px, y - 19); ctx.lineTo(x + px, y + 15); ctx.stroke();
      }
      ctx.strokeStyle = '#3c3c3c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 15, y - 10); ctx.lineTo(x + 15, y - 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 15, y + 7); ctx.lineTo(x + 15, y + 7); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x, y - 20, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'woodpile') {
      shadow(ctx, x, y + 14, 30, 8);
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
          const lx = x - 20 + i * 13 + row * 5, ly = y + 6 - row * 11;
          ctx.fillStyle = '#7d5a34';
          ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#c9a97a';
          ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#a97c4c'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(lx, ly, 2.6, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.ellipse(x - 2, y - 22, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---- People --------------------------------------------------------------
  // Villagers: own top-down style (family sprites are family-only).
  function drawPerson(ctx, v, t) {
    const x = v.x, y = v.y;
    const moving = Math.abs(v.vx || 0) + Math.abs(v.vy || 0) > 4;
    const bob = moving ? Math.abs(Math.sin(v.walkPhase || 0)) * 3 : Math.sin(t * 1.8 + (v.seed || 0)) * 0.8;
    const face = v.facing != null ? v.facing : Math.PI / 2;
    const fx = Math.cos(face), fy = Math.sin(face);
    shadow(ctx, x, y + 20, 17, 6.5);
    // legs
    ctx.strokeStyle = '#3a3f4a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    const step = moving ? Math.sin(v.walkPhase || 0) * 9 : 0;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 8 - bob * 0.4); ctx.lineTo(x - 6 + step * fx * 0.6, y + 19);
    ctx.moveTo(x + 6, y + 8 - bob * 0.4); ctx.lineTo(x + 6 - step * fx * 0.6, y + 19);
    ctx.stroke();
    // boots
    ctx.fillStyle = '#2c2620';
    ctx.beginPath(); ctx.ellipse(x - 6 + step * fx * 0.6, y + 20, 5.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 6 - step * fx * 0.6, y + 20, 5.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    // coat body
    ctx.fillStyle = v.coat;
    ctx.beginPath();
    ctx.ellipse(x, y - 2 - bob, 16.5, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(x, y + 8 - bob, 15, 10, 0, 0, Math.PI);
    ctx.fill();
    // coat buttons / zip
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x + fx * 6, y - 14 - bob); ctx.lineTo(x + fx * 8, y + 12 - bob); ctx.stroke();
    // arms (job poses)
    const armSwing = moving ? Math.sin(v.walkPhase || 0) * 6 : 0;
    ctx.strokeStyle = v.coat;
    ctx.lineWidth = 8;
    let handL = { x: x - 17, y: y + 6 - bob + armSwing * 0.5 };
    let handR = { x: x + 17, y: y + 6 - bob - armSwing * 0.5 };
    if (v.pose === 'shovel' || v.pose === 'sweep') {
      const sw = Math.sin(t * 2.6 + (v.seed || 0)) * 10;
      handL = { x: x - 8 + fx * 14, y: y + 2 - bob + fy * 8 };
      handR = { x: x + 10 + fx * 16 + sw * 0.4, y: y + 10 - bob + fy * 10 };
    } else if (v.pose === 'chop') {
      const raise = (Math.sin(t * 2.2 + (v.seed || 0)) + 1) / 2;
      handL = { x: x - 6 + fx * 10, y: y - 6 - bob - raise * 16 };
      handR = { x: x + 6 + fx * 12, y: y - 4 - bob - raise * 18 };
    } else if (v.pose === 'carry') {
      handL = { x: x - 10 + fx * 13, y: y + 4 - bob };
      handR = { x: x + 10 + fx * 13, y: y + 4 - bob };
    } else if (v.pose === 'push') {
      handL = { x: x - 9 + fx * 18, y: y + 2 - bob + fy * 12 };
      handR = { x: x + 9 + fx * 18, y: y + 2 - bob + fy * 12 };
    } else if (v.pose === 'reach') {
      handR = { x: x + 14 + fx * 10, y: y - 14 - bob - Math.sin(t * 2 + (v.seed || 0)) * 5 };
    } else if (v.pose === 'scatter') {
      const sw = Math.sin(t * 3 + (v.seed || 0)) * 9;
      handR = { x: x + 16 + sw, y: y + 2 - bob };
    } else if (v.pose === 'pray') {
      handL = { x: x - 4 + fx * 12, y: y - 2 - bob };
      handR = { x: x + 4 + fx * 12, y: y - 2 - bob };
    }
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 8 - bob); ctx.lineTo(handL.x, handL.y);
    ctx.moveTo(x + 13, y - 8 - bob); ctx.lineTo(handR.x, handR.y);
    ctx.stroke();
    // mittens
    ctx.fillStyle = v.hat;
    ctx.beginPath(); ctx.arc(handL.x, handL.y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(handR.x, handR.y, 5, 0, Math.PI * 2); ctx.fill();
    // job props in hands
    if (v.pose === 'shovel') {
      ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(handL.x, handL.y - 8); ctx.lineTo(handR.x + fx * 16, handR.y + 14); ctx.stroke();
      ctx.fillStyle = '#b43a2e';
      ctx.save();
      ctx.translate(handR.x + fx * 20, handR.y + 18);
      ctx.rotate(face + Math.PI / 2);
      rr(ctx, -9, -4, 18, 13, 4); ctx.fill();
      ctx.restore();
      // tossed snow arc
      const ph = ((t * 0.42 + (v.seed || 0)) % 1);
      if (ph < 0.6) {
        const sx = handR.x + fx * 20 + (ph / 0.6) * 34 * (fx || 0.6);
        const sy = handR.y + 14 - Math.sin(ph / 0.6 * Math.PI) * 26;
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (v.pose === 'sweep') {
      ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(handL.x, handL.y - 10); ctx.lineTo(handR.x + fx * 18, handR.y + 16); ctx.stroke();
      ctx.fillStyle = '#d9b45e';
      ctx.save();
      ctx.translate(handR.x + fx * 22, handR.y + 19);
      ctx.rotate(face + Math.PI / 2 + Math.sin(t * 2.6 + (v.seed || 0)) * 0.3);
      ctx.beginPath();
      ctx.moveTo(-3, -6); ctx.lineTo(3, -6); ctx.lineTo(11, 9); ctx.lineTo(-11, 9);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (v.pose === 'chop') {
      const raise = (Math.sin(t * 2.2 + (v.seed || 0)) + 1) / 2;
      ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(handR.x, handR.y);
      ctx.lineTo(handR.x + fx * 12, handR.y - 6 - raise * 16);
      ctx.stroke();
      ctx.fillStyle = '#9aa4ae';
      ctx.save();
      ctx.translate(handR.x + fx * 14, handR.y - 8 - raise * 17);
      ctx.rotate(face);
      ctx.beginPath();
      ctx.moveTo(0, -8); ctx.lineTo(11, -4); ctx.lineTo(11, 7); ctx.lineTo(0, 9);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (v.pose === 'carry') {
      // armful of logs
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#7d5a34';
        rr(ctx, x - 13 + fx * 12, y - 4 - bob + i * 7, 26, 6.5, 3); ctx.fill();
        ctx.fillStyle = '#c9a97a';
        ctx.beginPath(); ctx.arc(x + 13 + fx * 12, y - 1 - bob + i * 7, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (v.pose === 'bag') {
      ctx.fillStyle = '#e8dcc4';
      rr(ctx, handR.x - 7, handR.y + 2, 15, 17, 4); ctx.fill();
      ctx.strokeStyle = '#a97c4c'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(handR.x, handR.y + 3, 6, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#c22e4a';
      ctx.beginPath(); ctx.arc(handR.x, handR.y + 9, 4, 0, Math.PI * 2); ctx.fill();
    } else if (v.pose === 'postbag') {
      ctx.fillStyle = '#5e4630';
      rr(ctx, x - 20, y - 2 - bob, 15, 18, 4); ctx.fill();
      ctx.fillStyle = '#ffffff';
      rr(ctx, x - 17, y + 1 - bob, 9, 6, 1.5); ctx.fill();
    }
    // v2.7.77: the FACE never rotates. Villagers keep moving and
    // working exactly as before (arms, props and legs still
    // follow their heading), but the head is always drawn
    // normal, front-on — no more face sliding round the head /
    // vanishing / spinning 360° (Paddy with the firewood).
    // scarf
    ctx.fillStyle = v.hat;
    ctx.beginPath(); ctx.ellipse(x, y - 17 - bob, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
    // head — always centred, always front
    const hx = x, hy = y - 27 - bob;
    ctx.fillStyle = v.skin;
    ctx.beginPath(); ctx.arc(hx, hy, 11.5, 0, Math.PI * 2); ctx.fill();
    if (v.female) {
      // hair bun + sides
      ctx.fillStyle = v.hair || '#6b4a2a';
      ctx.beginPath(); ctx.arc(hx, hy - 9, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx - 10, hy + 2, 4.5, 9, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx + 10, hy + 2, 4.5, 9, -0.2, 0, Math.PI * 2); ctx.fill();
    }
    // winter hat
    ctx.fillStyle = v.hat;
    ctx.beginPath();
    ctx.ellipse(hx, hy - 5, 12.5, 8.5, 0, Math.PI, 0);
    ctx.fill();
    rr(ctx, hx - 12.5, hy - 7, 25, 6, 3); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx, hy - 14, 4.6, 0, Math.PI * 2); ctx.fill();
    // face — v2.7.77: always the same normal front face,
    // whatever direction the villager walks or works in
    ctx.fillStyle = '#2c2c2c';
    ctx.beginPath(); ctx.arc(hx - 4, hy + 1, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(hx + 4, hy + 1, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(hx, hy + 4, 4, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(240,130,130,0.55)';
    ctx.beginPath(); ctx.arc(hx - 7.5, hy + 4, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(hx + 7.5, hy + 4, 3.2, 0, Math.PI * 2); ctx.fill();
    // breath puffs drift forward-down from the fixed face
    const bph = ((t * 0.5 + (v.seed || 0) * 3) % 1);
    if (bph < 0.45) {
      ctx.fillStyle = `rgba(255,255,255,${0.4 * (1 - bph / 0.45)})`;
      ctx.beginPath();
      ctx.arc(hx + bph * 10, hy + 8 + bph * 4, 3 + bph * 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawShopkeeper(ctx, x, y, t) {
    drawPerson(ctx, {
      x, y, coat: '#b45e8a', hat: '#7a3b5e', skin: '#f6d3ae',
      female: true, hair: '#8a8a8a', facing: Math.PI / 2, seed: 0.31,
      pose: 'wave', vx: 0, vy: 0,
    }, t);
    // apron
    ctx.fillStyle = '#f6f0e2';
    rr(ctx, x - 10, y - 8, 20, 24, 5); ctx.fill();
    ctx.fillStyle = '#e8dcc4';
    rr(ctx, x - 6, y + 6, 12, 8, 3); ctx.fill();
  }

  // ---- Animals & cars ------------------------------------------------------
  function drawDog(ctx, d, t) {
    // Kajtek and Shrek cloned in other colours: the same
    // 4-direction animated dog (trotting legs, wagging tail,
    // front/back/side views), never a top-down blob.
    const A = global.Animals;
    if (A && A.draw) {
      ctx.save();
      ctx.translate(d.x, d.y);
      A.draw(ctx, { kind: 'dog', pal: d.pal || A.PAL.kajtek,
        dir: d.dir || 'right', ph: d.walkPhase || 0,
        moving: (d.curSp || 0) > 12, t,
        wag: d.barkT > 0 ? 24 : ((d.curSp || 0) > 12 ? 12 : 7) });
      ctx.restore();
      if (d.barkT > 0 && global.Characters && global.Characters.drawSpeechBubble)
        global.Characters.drawSpeechBubble(ctx, 'wrr! 🐕', d.x, d.y - 38, 'normal');
      return;
    }
    shadow(ctx, d.x, d.y + 10, 20, 6);
    ctx.fillStyle = '#b07a45';
    ctx.beginPath(); ctx.ellipse(d.x, d.y, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  // v2.7.76: the deer in EIGHT real directions, upright in the
  // game's perspective. The old sprite was a side view spun
  // around with ctx.rotate(facing): walking north it lay on its
  // back, walking south head-down like a falling plank, and its
  // legs only moved while fleeing. Now the body axis is the
  // heading projected onto the ground (vertical travel squashed
  // by the perspective), legs always hang DOWN to the ground and
  // swing along the heading, the head/neck ride at the front
  // end, the white tail at the back. Side, diagonal, front and
  // back views all read as the same animal standing on its feet.
  function drawDeer(ctx, d, t) {
    const x = d.x, y = d.y;
    const face = d.facing != null ? d.facing : Math.PI;
    // snap the heading to one of 8 directions for the pose; the
    // movement itself stays free-angle, the pose just never
    // rolls over between sectors.
    const sector = ((Math.round(face / (Math.PI / 4)) % 8) + 8) % 8;
    const sa = sector * Math.PI / 4;
    const hx = Math.cos(sa), hy = Math.sin(sa); // heading on the ground
    const ux = hx, uy = hy * 0.42;              // body axis on screen
    const px = -hy, py = hx * 0.42;             // across the body
    const sp = d.curSp || 0;
    const moving = sp > 8;
    const fleeing = d.mode === 'flee' && moving;
    const ph = d.walkPhase || 0;
    const leap = fleeing ? Math.abs(Math.sin(ph)) * 11 : 0;
    const bob = moving && !fleeing ? Math.abs(Math.sin(ph)) * 1.6 : 0;
    const grazeAmt = d.grazeAmt || 0; // 0 head up .. 1 nose in the snow
    const backView = hy < -0.35;      // walking away from us
    const frontView = hy > 0.35;      // walking toward us
    shadow(ctx, x, y + 16, 14 + Math.abs(hx) * 14, 7.5);
    ctx.save();
    ctx.translate(x, y - leap - bob);
    const bodyY = -14; // body centre above the ground line
    const bl = 23;     // half body length along the axis
    const bw = 8.5;    // half body width across it
    const at = (along, across, dy) => [ux * along + px * across,
                                       bodyY + uy * along + py * across + (dy || 0)];
    // ---- legs: hang straight down, swing along the heading ----
    // walk/trot = diagonal pairs; gallop = front pair together,
    // hind pair together, tucked under at the top of the leap.
    const amp = fleeing ? 15 : moving ? 6.5 + Math.min(4, sp * 0.03) : 0;
    const legs = [
      { along: 15, across: -bw * 0.72, pair: 0, far: true },
      { along: -15, across: -bw * 0.72, pair: 1, far: true },
      { along: -15, across: bw * 0.72, pair: 0, far: false },
      { along: 15, across: bw * 0.72, pair: 1, far: false },
    ];
    const drawLeg = (leg) => {
      const phase = fleeing
        ? (leg.along > 0 ? 0 : Math.PI)
        : leg.pair * Math.PI;
      const swing = Math.sin(ph + phase) * amp;
      const lift = moving ? Math.max(0, Math.cos(ph + phase)) *
        (fleeing ? 9 : 3.2) : 0;
      const [hipX, hipY] = at(leg.along, leg.across, 6);
      const footX = hipX + ux * swing + px * 0;
      const footY = 15 - lift + uy * swing + py * 0 + (leg.across > 0 ? 1.5 : -1.5);
      const kneeX = (hipX + footX) / 2 + ux * (fleeing ? 3 : 1.5);
      const kneeY = (hipY + footY) / 2 + 1;
      ctx.strokeStyle = leg.far ? '#7d5330' : '#96683f';
      ctx.lineWidth = leg.far ? 4 : 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.quadraticCurveTo(kneeX, kneeY, footX, footY);
      ctx.stroke();
      ctx.fillStyle = '#43301d';
      ctx.beginPath();
      ctx.ellipse(footX + ux * 2, footY + 1, 3.2, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const leg of legs) if (leg.far) drawLeg(leg);
    // ---- tail: white flash at the back end, up when fleeing ----
    const [tailX, tailY] = at(-bl - 2, 0, fleeing ? -7 : -2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(tailX, tailY, backView ? 6.5 : 5.5, backView ? 8 : 4.6,
      Math.atan2(uy, ux) + (fleeing ? -0.5 : 0.25), 0, Math.PI * 2);
    ctx.fill();
    // ---- body: an ellipse along the projected axis, never rolled ----
    const tilt = Math.atan2(uy, ux);
    const bodyRx = Math.hypot(ux * bl, uy * bl) + bw * Math.abs(hy) * 0.55;
    const bodyRy = 11.5 + Math.abs(hy) * 3.5;
    ctx.fillStyle = '#a9744a';
    ctx.beginPath();
    ctx.ellipse(0, bodyY, Math.max(13, bodyRx), bodyRy, tilt, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c08d5c'; // lighter saddle on top
    ctx.beginPath();
    ctx.ellipse(-ux * 2, bodyY - 4 + -uy * 2, Math.max(10, bodyRx * 0.72),
      bodyRy * 0.62, tilt, 0, Math.PI * 2);
    ctx.fill();
    if (!frontView) { // white spots on the flank/back
      ctx.fillStyle = 'rgba(255,250,240,0.8)';
      for (const [sa2, sc] of [[-12, -2], [-4, 3], [4, -4], [-16, 3], [8, 2], [-8, -5]]) {
        const [sx2, sy2] = at(sa2, sc * (1 - Math.abs(hy) * 0.4), -3);
        ctx.beginPath(); ctx.arc(sx2, sy2, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    // ---- neck + head at the front end ----
    const headDrop = grazeAmt * (backView ? 13 : 24);
    const [neckX, neckY] = at(bl - 4, 0, -3);
    const headAlong = bl + 11 - grazeAmt * 3;
    const [headX, headY0] = at(headAlong, 0, -13 + headDrop);
    const headY = headY0;
    ctx.strokeStyle = '#a9744a';
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(neckX, neckY);
    ctx.quadraticCurveTo((neckX + headX) / 2 + ux * 3,
      (neckY + headY) / 2 - 4 + grazeAmt * 6, headX, headY);
    ctx.stroke();
    // ears: big, either side of the head, twitch now and then
    const twitch = Math.sin(t * 3.1 + (d.seed || 0) * 7) > 0.93 ? 0.3 : 0;
    const alert = d.mode === 'alert' || fleeing;
    for (const sideSign of [-1, 1]) {
      const ex = headX + px * sideSign * 6 - ux * 3;
      const ey = headY - 6 + py * sideSign * 6 - uy * 3;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(sideSign * (0.55 + (alert ? 0.15 : 0)) + twitch * sideSign);
      ctx.fillStyle = '#a9744a';
      ctx.beginPath(); ctx.ellipse(0, -6, 3.6, 8.2, 0, 0, Math.PI * 2); ctx.fill();
      if (!backView) {
        ctx.fillStyle = '#e8cdb0';
        ctx.beginPath(); ctx.ellipse(0, -6, 1.9, 5.4, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // head: muzzle points along the heading (down-screen when
    // coming at us, hidden behind the ears when going away)
    ctx.fillStyle = '#b57f52';
    ctx.beginPath();
    ctx.ellipse(headX, headY, 8.5 + Math.abs(hx) * 2.5, 7.6,
      tilt + grazeAmt * 0.45, 0, Math.PI * 2);
    ctx.fill();
    if (!backView) {
      const muzX = headX + ux * 9, muzY = headY + uy * 9 + 2.5 + grazeAmt * 4;
      ctx.fillStyle = '#c99a6d';
      ctx.beginPath();
      ctx.ellipse(muzX, muzY, 5.2, 4.2, tilt, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a3421';
      ctx.beginPath();
      ctx.arc(muzX + ux * 4, muzY + uy * 4, 2.4, 0, Math.PI * 2);
      ctx.fill();
      // eyes: both when facing us, the near one in profile
      ctx.fillStyle = '#2c1e12';
      const eyeR = alert ? 2.9 : 2.3;
      const eyeSides = frontView ? [-1, 1] : [hx >= 0 ? 1 : -1];
      for (const es of eyeSides) {
        const exx = headX + ux * 3.5 + px * es * 5.2;
        const eyy = headY - 2 + uy * 3.5 + py * es * 5.2;
        ctx.beginPath(); ctx.arc(exx, eyy, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(exx + 0.9, eyy - 0.9, 0.95, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2c1e12';
      }
    }
    // near legs over the body bottom
    for (const leg of legs) if (!leg.far) drawLeg(leg);
    ctx.restore();
    if (d.mode === 'alert') {
      ctx.fillStyle = '#e8762e';
      ctx.font = '900 22px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x, y - 58 + Math.sin(t * 8) * 2);
    }
  }
  function drawCar(ctx, car, t) {
    const x = car.x, y = car.y;
    shadow(ctx, x, y + 16, 52, 15);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(car.ang);
    // body
    ctx.fillStyle = car.color;
    rr(ctx, -46, -21, 92, 42, 13); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    rr(ctx, -46, 8, 92, 13, 8); ctx.fill();
    // cabin + windows
    ctx.fillStyle = 'rgba(20,30,45,0.92)';
    rr(ctx, -22, -17, 42, 34, 9); ctx.fill();
    ctx.fillStyle = 'rgba(170,215,245,0.75)';
    rr(ctx, 8, -15, 10, 30, 5); ctx.fill();
    rr(ctx, -20, -15, 8, 30, 5); ctx.fill();
    // snow on the roof
    ctx.fillStyle = '#ffffff';
    rr(ctx, -16, -14, 30, 28, 8); ctx.fill();
    ctx.fillStyle = 'rgba(200,220,240,0.7)';
    rr(ctx, -16, 6, 30, 8, 4); ctx.fill();
    // wheels
    ctx.fillStyle = '#1c1c20';
    for (const [wx, wy] of [[30, -21], [30, 21], [-30, -21], [-30, 21]]) {
      rr(ctx, wx - 9, wy - 4.5, 18, 9, 4); ctx.fill();
      ctx.fillStyle = '#8d99a5';
      ctx.beginPath(); ctx.arc(wx, wy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1c20';
    }
    // headlights + beams
    const beam = car.stopped ? 0.1 : 0.16;
    const bg = ctx.createLinearGradient(46, 0, 130, 0);
    bg.addColorStop(0, `rgba(255,240,190,${beam})`);
    bg.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(46, -16); ctx.lineTo(132, -30); ctx.lineTo(132, 30); ctx.lineTo(46, 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(45, -13, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(45, 13, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill();
    // brake lights glow when stopped/waiting
    ctx.fillStyle = car.stopped ? '#ff3b30' : 'rgba(200,60,50,0.75)';
    ctx.beginPath(); ctx.ellipse(-45, -13, 3.6, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-45, 13, 3.6, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    if (car.stopped) {
      ctx.fillStyle = 'rgba(255,60,50,0.3)';
      ctx.beginPath(); ctx.ellipse(-52, 0, 12, 17, 0, 0, Math.PI * 2); ctx.fill();
    }
    // v2.7.77: white reversing lights while it backs up to turn
    // around at the shop end
    if (car.reversing) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-54, 0, 13, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(-45, -13, 3.6, 5.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-45, 13, 3.6, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // exhaust puffs
    const ph = ((t * 0.9 + (car.seed || 0)) % 1);
    const bx = x - Math.cos(car.ang) * (50 + ph * 22);
    const by = y - Math.sin(car.ang) * (50 + ph * 22) - ph * 9;
    ctx.fillStyle = `rgba(235,240,246,${0.4 * (1 - ph)})`;
    ctx.beginPath(); ctx.arc(bx, by, 4 + ph * 8, 0, Math.PI * 2); ctx.fill();
    if (car.hornT > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      rr(ctx, x - 30, y - 66, 62, 24, 10); ctx.fill();
      ctx.fillStyle = '#3a3a3a';
      ctx.font = '900 15px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Beep!', x + 1, y - 53);
    }
  }

  // ---- Candy floss machine (barn find, pulled on a rope) -------------------
  // v2.7.74: EIGHT directions done properly, in the game's own
  // perspective, and SMALL — a low little machine cart, not a
  // tall stall (no awning, no garland, no poles). The cart is a
  // real box drawn in the same oblique projection as the houses:
  // the counter top is the footprint turned in the ground plane
  // and the south-facing sides are extruded straight down from
  // it, so the lower side (dolny bok) is ALWAYS visible — the
  // long side east/west, the short end north/south, two sides
  // meeting at the south corner on the diagonals. Nothing is
  // ever squashed or narrowed to fake a turn: body, bowl, dome,
  // wheels and sign keep their true size in all eight poses,
  // the length simply swings into the depth when he pulls
  // north or south. m.dispAng settles exactly on the eight
  // compass poses (yard.js quantises the target); the swing
  // between poses is a quick smooth roll, never a pop.
  // Local axes: a = along the cart toward the handle (rączka),
  // b = across it, h = height above the ground point m.x/m.y.
  const CANDY_A = 25;   // half length (handle end +a)
  const CANDY_B = 21;   // half width across
  const CANDY_GRIP_A = 50; // grip bar centre, a-coordinate
  const CANDY_GRIP_H = 15; // grip bar height
  // Ground depth is compressed on screen, exactly like the
  // houses (roof depth shallower than the footprint, south
  // wall below it): the top face stays readable without
  // swallowing the lower side.
  const CANDY_DEPTH = 0.62;
  function candyAng(m) {
    if (m && typeof m.dispAng === 'number') return m.dispAng;
    if (m && m.state === 'carried' && typeof m.ang === 'number') return m.ang;
    return (m && m.side < 0) ? Math.PI : 0;
  }
  function candyGrip(m) {
    const a = candyAng(m);
    return { x: m.x + Math.cos(a) * CANDY_GRIP_A,
      y: m.y + Math.sin(a) * CANDY_GRIP_A * CANDY_DEPTH - CANDY_GRIP_H,
      side: Math.cos(a) < 0 ? -1 : 1, ang: a };
  }
  function drawCandyMachine(ctx, m, t, opts) {
    opts = opts || {};
    const x = m.x, y = m.y;
    const ang = candyAng(m);
    const ux = Math.cos(ang), uy = Math.sin(ang);   // toward the handle
    const vx = -uy, vy = ux;                        // across the cart
    const A = CANDY_A, B = CANDY_B;
    const sp = Math.hypot(m.vx || 0, m.vy || 0);
    const bob = sp > 8 ? Math.abs(Math.sin(t * 11)) * Math.min(1.8, sp / 80) : 0;
    // project a local point: ground plane turned with the cart,
    // height straight up the screen (the houses' projection)
    const P = (a, b, h) => ({ x: x + a * ux + b * vx,
      y: y + (a * uy + b * vy) * CANDY_DEPTH - (h || 0) });
    const poly = (pts, fill, stroke, lw) => {
      ctx.beginPath();
      pts.forEach((p, i) => { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) {
        ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2.2;
        ctx.lineJoin = 'round'; ctx.stroke();
      }
    };
    // ground shadow: a soft ellipse matching the projected
    // footprint in this pose
    const shRx = A * Math.abs(ux) + B * Math.abs(vx) + 11;
    const shRy = (A * Math.abs(uy) + B * Math.abs(vy)) * CANDY_DEPTH + 9;
    ctx.save();
    ctx.translate(x + 3, y + 7);
    ctx.scale(shRx, shRy);
    const shG = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    shG.addColorStop(0, 'rgba(30,50,80,0.30)');
    shG.addColorStop(0.75, 'rgba(30,50,80,0.18)');
    shG.addColorStop(1, 'rgba(30,50,80,0)');
    ctx.fillStyle = shG;
    ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (opts.placed && opts.hasSugar) {
      // inviting dashed ring round the footprint so kids (and
      // the player) spot the little stall
      const pulse = 0.5 + Math.sin(t * 2.6) * 0.5;
      ctx.strokeStyle = `rgba(255,150,200,${0.35 + pulse * 0.3})`;
      ctx.lineWidth = 3.4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -t * 22;
      ctx.beginPath();
      ctx.ellipse(x, y + 5, shRx + 6, shRy + 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // ---- wheels: on the two across sides, axle across the cart.
    // A wheel is a circle in the (travel, up) plane, projected
    // honestly: face-on east/west, a tilted ellipse on the
    // diagonals, edge-on (tyre tread) north/south. Same radius
    // in every pose — it turns, it never shrinks.
    const wheel = (s) => {
      const c = P(-12, s * (B + 2.5), 10 + bob * 0.4);
      const R = 9.8;
      const wp = (th, r) => ({ x: c.x + Math.cos(th) * r * ux,
        y: c.y + Math.cos(th) * r * uy * CANDY_DEPTH - Math.sin(th) * r });
      const ring = (r) => {
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const p = wp(i / 24 * Math.PI * 2, r);
          if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
        }
        ctx.closePath();
      };
      // tyre (stroked fat so the edge-on pose still has width)
      ring(R - 2.4);
      ctx.fillStyle = '#2c2c30'; ctx.fill();
      ctx.strokeStyle = '#2c2c30'; ctx.lineWidth = 5.4;
      ctx.lineJoin = 'round'; ctx.stroke();
      // cream rim + spokes, rolling with m.wheel
      ring(R - 4.6);
      ctx.fillStyle = '#f6f0e2'; ctx.fill();
      ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      const w0 = m.wheel || 0;
      for (let i = 0; i < 3; i++) {
        const p1 = wp(w0 + i * Math.PI / 3, R - 5);
        const p2 = wp(w0 + i * Math.PI / 3 + Math.PI, R - 5);
        ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();
      // tread ticks across the tyre, readable edge-on
      ctx.strokeStyle = 'rgba(246,240,226,0.38)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const th = w0 + i * Math.PI / 3;
        const p = wp(th, R - 1.2);
        ctx.moveTo(p.x - vx * 3, p.y - vy * CANDY_DEPTH * 3);
        ctx.lineTo(p.x + vx * 3, p.y + vy * CANDY_DEPTH * 3);
      }
      ctx.stroke();
      // pink hub + gold cap (screen-round in every pose)
      ctx.fillStyle = '#c22e4a';
      ctx.beginPath(); ctx.arc(c.x, c.y, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd24d';
      ctx.beginPath(); ctx.arc(c.x, c.y, 1.7, 0, Math.PI * 2); ctx.fill();
      // snow kicked onto the bottom of the tyre
      const bp = wp(-Math.PI / 2, R + 0.5);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.ellipse(bp.x, bp.y, 3 + 3.5 * Math.abs(ux), 2.6, 0, 0, Math.PI * 2); ctx.fill();
    };
    // ---- pull handle: two arms from the handle-end corners to
    // a wooden grip bar across the travel direction. The rope
    // ties to the middle of that bar (candyGrip).
    const handle = () => {
      const grip = candyGrip(m);
      const root = (s) => P(A - 1, s * 12, 15 + bob);
      const end = (s) => ({ x: grip.x + vx * 12 * s, y: grip.y + vy * CANDY_DEPTH * 12 * s });
      ctx.lineCap = 'round';
      for (const [col, lw, dy] of [['#6b4a2b', 5, 0], ['#a9763f', 2, -1.3]]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath();
        for (const s of [-1, 1]) {
          const r = root(s), g = end(s);
          ctx.moveTo(r.x, r.y + dy); ctx.lineTo(g.x, g.y + dy);
        }
        ctx.stroke();
      }
      const barA = end(-1.22), barB = end(1.22);
      ctx.strokeStyle = '#a8763e'; ctx.lineWidth = 8.6;
      ctx.beginPath(); ctx.moveTo(barA.x, barA.y); ctx.lineTo(barB.x, barB.y); ctx.stroke();
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 1.9;
      for (const f of [-0.6, -0.2, 0.2, 0.6]) {
        const bx = grip.x + vx * 15 * f, by = grip.y + vy * CANDY_DEPTH * 15 * f;
        ctx.beginPath();
        ctx.moveTo(bx - ux * 4.3, by - uy * CANDY_DEPTH * 4.3);
        ctx.lineTo(bx + ux * 4.3, by + uy * CANDY_DEPTH * 4.3);
        ctx.stroke();
      }
      ctx.fillStyle = '#c22e4a';
      for (const e of [barA, barB]) {
        ctx.beginPath(); ctx.arc(e.x, e.y, 4.3, 0, Math.PI * 2); ctx.fill();
      }
      if (!opts.carried) {
        // parked: the rope hangs coiled from the grip, loose
        // end dangling with its knot — ready to be picked up
        const cx = grip.x + ux * 3, cy = grip.y + 22;
        ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(cx, cy, 7, 9.5, ux * 0.18, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#a9763f'; ctx.lineWidth = 1.7;
        ctx.setLineDash([4, 3.4]);
        ctx.beginPath(); ctx.ellipse(cx, cy, 7, 9.5, ux * 0.18, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(grip.x + ux * 7, grip.y + 27);
        ctx.quadraticCurveTo(grip.x + ux * 12, grip.y + 35, grip.x + ux * 8, grip.y + 41);
        ctx.stroke();
        ctx.fillStyle = '#7a4a1e';
        ctx.beginPath(); ctx.arc(grip.x + ux * 8, grip.y + 42, 3, 0, Math.PI * 2); ctx.fill();
      }
    };
    // ---- kickstand at the end opposite the handle: down when
    // parked (tripod with the two wheels), folded up while pulled
    const kickstand = () => {
      const root = P(-A + 2, 0, 14 + bob);
      const foot = opts.carried ? P(-A - 5, 0, 21 + bob) : P(-A - 9, 0, 0);
      ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(root.x, root.y); ctx.lineTo(foot.x, foot.y); ctx.stroke();
      ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(root.x, root.y - 1.2); ctx.lineTo(foot.x, foot.y - 1.2); ctx.stroke();
      if (!opts.carried) {
        ctx.fillStyle = '#5e4630';
        ctx.beginPath(); ctx.ellipse(foot.x, foot.y + 1, 5.6, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      }
    };
    // which across-side faces the viewer (south)? vy>0: +b side
    const southWheelS = vy >= 0 ? 1 : -1;
    const handleSouth = uy > 0.25;    // handle toward the viewer
    const standSouth = uy < -0.25;    // kickstand end toward viewer
    // behind the body: far wheel, far handle / far kickstand
    // (heading north/south both wheels flank the end instead)
    if (Math.abs(vy) >= 0.25) wheel(-southWheelS);
    if (!handleSouth) handle();
    if (!standSouth) kickstand();
    // ---- body: the south-facing sides, extruded down from the
    // counter footprint. This lower side is the whole point:
    // it is there in every one of the eight poses, modest in
    // height (19 px), striped cream-and-pink like a fair cart.
    const H0 = 6 + bob, H1 = 27 + bob;   // body bottom / top
    const edges = [
      { p1: [-A, B], p2: [A, B], n: [vx, vy], long: true },     // +b side
      { p1: [A, B], p2: [A, -B], n: [ux, uy], long: false },    // handle end
      { p1: [A, -B], p2: [-A, -B], n: [-vx, -vy], long: true },  // -b side
      { p1: [-A, -B], p2: [-A, B], n: [-ux, -uy], long: false }, // back end
    ];
    const visible = edges.filter((e) => e.n[1] > 0.02);
    for (const e of visible) {
      const [a1, b1] = e.p1, [a2, b2] = e.p2;
      const shade = 1 - Math.max(0, e.n[1]) * 0.16; // more south = lighter
      const base = e.long ? [246, 240, 226] : [238, 228, 208];
      const col = `rgb(${base.map((c) => Math.round(c * shade)).join(',')})`;
      poly([P(a1, b1, H1), P(a2, b2, H1), P(a2, b2, H0), P(a1, b1, H0)],
        col, '#a83a63', 2.2);
      // pink candy stripes standing on the side, following it
      // round the corner — same width on every face
      const len = Math.hypot(a2 - a1, b2 - b1);
      const nStripes = Math.max(2, Math.round(len / 13));
      ctx.save();
      poly([P(a1, b1, H1), P(a2, b2, H1), P(a2, b2, H0), P(a1, b1, H0)], null, null);
      ctx.clip();
      ctx.fillStyle = `rgba(232,90,138,${0.55 + Math.max(0, e.n[1]) * 0.3})`;
      for (let i = 0; i < nStripes; i++) {
        const t0 = (i + 0.18) / nStripes, t1 = (i + 0.62) / nStripes;
        const la = (tt) => a1 + (a2 - a1) * tt, lb = (tt) => b1 + (b2 - b1) * tt;
        poly([P(la(t0), lb(t0), H1), P(la(t1), lb(t1), H1),
          P(la(t1), lb(t1), H0), P(la(t0), lb(t0), H0)], ctx.fillStyle, null);
      }
      // shaded foot + pink trim under the counter
      poly([P(a1, b1, H0 + 5), P(a2, b2, H0 + 5), P(a2, b2, H0), P(a1, b1, H0)],
        'rgba(90,50,30,0.20)', null);
      poly([P(a1, b1, H1), P(a2, b2, H1), P(a2, b2, H1 - 3.4), P(a1, b1, H1 - 3.4)],
        'rgba(180,58,104,0.85)', null);
      ctx.restore();
      // corner posts where the side meets its neighbours
      ctx.strokeStyle = '#a83a63'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      for (const [a, b] of [e.p1, e.p2]) {
        const top = P(a, b, H1), bot = P(a, b, H0);
        ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bot.x, bot.y); ctx.stroke();
      }
    }
    // near wheel in front of the lower side (both wheels when
    // heading north/south: they flank the short end, edge-on)
    wheel(southWheelS);
    if (Math.abs(vy) < 0.25) wheel(-southWheelS);
    // ---- counter: wooden slab a touch wider than the body.
    // Its south band, then the top face with planks + snow.
    const CA = A + 2.5, CB = B + 2.5, CH0 = H1, CH1 = H1 + 4;
    for (const e of visible) {
      const s1 = [Math.sign(e.p1[0]) * CA, Math.sign(e.p1[1]) * CB];
      const s2 = [Math.sign(e.p2[0]) * CA, Math.sign(e.p2[1]) * CB];
      poly([P(s1[0], s1[1], CH1), P(s2[0], s2[1], CH1),
        P(s2[0], s2[1], CH0), P(s1[0], s1[1], CH0)], '#c94f7d', '#a83a63', 1.8);
    }
    const topPts = [[CA, CB], [CA, -CB], [-CA, -CB], [-CA, CB]]
      .map(([a, b]) => P(a, b, CH1));
    poly(topPts, '#dde5ea', '#8d99a5', 2.2);
    // inset panel line on the steel top, turned with the cart
    poly([[CA - 4, CB - 4], [CA - 4, -CB + 4], [-CA + 4, -CB + 4], [-CA + 4, CB - 4]]
      .map(([a, b]) => P(a, b, CH1)), null, 'rgba(180,58,104,0.40)', 1.8);
    // ---- round €1 sign hanging on the lower side, upright and
    // the same size in every pose: on the long side east/west,
    // on the short end north/south, at the south corner diagonal
    {
      let anchor;
      const longSide = visible.find((e) => e.long);
      if (longSide) {
        anchor = [11, Math.sign(longSide.p1[1]) * B];
      } else if (visible.length === 1) {
        anchor = [Math.sign(visible[0].p1[0]) * A, 0];
      } else {
        anchor = [0, B];
      }
      const top = P(anchor[0], anchor[1], CH0);
      const c = P(anchor[0], anchor[1], 16.5 + bob);
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(top.x - 6, top.y); ctx.lineTo(c.x - 5, c.y - 8);
      ctx.moveTo(top.x + 6, top.y); ctx.lineTo(c.x + 5, c.y - 8);
      ctx.stroke();
      ctx.fillStyle = '#17504a';
      ctx.beginPath(); ctx.arc(c.x, c.y, 9.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd24d'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 9.8, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '900 11px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('€1', c.x, c.y + 0.5);
    }
    // ---- on the counter: sugar sack + paper cones at the
    // handle-end corners, the spinning bowl behind them. Drawn
    // north-to-south so the near things overlap the far ones.
    const items = [];
    if (opts.hasSugar) items.push({ a: 18, b: -12, kind: 'sack' });
    items.push({ a: 18, b: 12, kind: 'cones' });
    items.push({ a: -8, b: 0, kind: 'bowl' });
    items.sort((i1, i2) => P(i1.a, i1.b, 0).y - P(i2.a, i2.b, 0).y); // north first
    for (const it of items) {
      const p = P(it.a, it.b, CH1);
      if (it.kind === 'sack') {
        ctx.fillStyle = '#e8dcc4';
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 5, 7.6, 6.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b39b72'; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 5, 7.6, 6.6, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 10.6, 5.6, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e85a8a';
        ctx.font = '900 8px Nunito, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('S', p.x, p.y - 4.4);
      } else if (it.kind === 'cones') {
        ctx.fillStyle = '#8d99a5';
        rr(ctx, p.x - 5.5, p.y - 9, 11, 10, 2.5); ctx.fill();
        ctx.fillStyle = '#6e7a86';
        rr(ctx, p.x - 5.5, p.y - 9, 11, 3.2, 1.6); ctx.fill();
        ctx.strokeStyle = '#e8dcc4'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - 3, p.y - 8); ctx.lineTo(p.x - 5.5, p.y - 18);
        ctx.moveTo(p.x, p.y - 8); ctx.lineTo(p.x, p.y - 20);
        ctx.moveTo(p.x + 3, p.y - 8); ctx.lineTo(p.x + 5.5, p.y - 18);
        ctx.stroke();
      } else {
        // steel spinning bowl on a low pedestal — round, the
        // same size whichever way the cart points
        ctx.fillStyle = '#6e7a86';
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 2, 12, 5.4, 0, 0, Math.PI * 2); ctx.fill();
        const bowlG = ctx.createLinearGradient(0, p.y - 16, 0, p.y);
        bowlG.addColorStop(0, '#e6edf3');
        bowlG.addColorStop(0.55, '#b9c6d2');
        bowlG.addColorStop(1, '#8494a2');
        ctx.fillStyle = bowlG;
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 7, 17.5, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6e7a86'; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 7, 17.5, 10, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#5e6a75';
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 9, 13.6, 7.4, 0, 0, Math.PI * 2); ctx.fill();
        // spinner head in the middle of the bowl
        ctx.fillStyle = '#3f4a54';
        rr(ctx, p.x - 4.4, p.y - 15, 8.8, 7.4, 2.4); ctx.fill();
        ctx.fillStyle = '#c22e4a';
        ctx.beginPath(); ctx.arc(p.x, p.y - 15.6, 3.4, 0, Math.PI * 2); ctx.fill();
        if (opts.hasSugar) {
          // pink floss cloud heaped in the bowl, puffs orbiting
          // while it spins, wisps rising through the guard
          const spin = opts.spinning ? t * 7 : 0.7;
          ctx.fillStyle = '#ffb7d9';
          for (let i = 0; i < 8; i++) {
            const aa = spin + i / 8 * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(p.x + Math.cos(aa) * 8.2, p.y - 11 + Math.sin(aa) * 4, 5.9, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#ffd7ea';
          ctx.beginPath(); ctx.arc(p.x - 4.8, p.y - 15.4, 7.4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(p.x + 5.2, p.y - 14.6, 6.7, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(p.x, p.y - 18.6, 6.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath(); ctx.arc(p.x - 2.4, p.y - 20.4, 3.5, 0, Math.PI * 2); ctx.fill();
          if (opts.spinning) {
            for (let i = 0; i < 3; i++) {
              const ph = ((t * 0.55 + i / 3) % 1);
              ctx.fillStyle = `rgba(255,183,217,${0.5 * (1 - ph)})`;
              ctx.beginPath();
              ctx.arc(p.x + Math.sin(ph * 7 + i) * 7, p.y - 26 - ph * 18, 3 + ph * 4.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else {
          // empty bowl: a few sugar crystals round the spinner
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          for (let i = 0; i < 9; i++) {
            const aa = i / 9 * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(p.x + Math.cos(aa) * 8.6, p.y - 9.4 + Math.sin(aa) * 4.6, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // clear glass guard dome over the bowl — low, so the
        // whole machine stays a small machine, not a stall
        ctx.fillStyle = 'rgba(190,230,250,0.13)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 7, 19, 19, 0, Math.PI, Math.PI * 2);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(150,205,240,0.85)'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 7, 19, 19, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 7, 14.4, 14.6, 0, Math.PI * 1.16, Math.PI * 1.5);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(150,205,240,0.55)'; ctx.lineWidth = 1.7;
        for (const rx of [8.5, -8.5]) {
          ctx.beginPath();
          ctx.ellipse(p.x, p.y - 7, Math.abs(rx), 19, 0,
            rx > 0 ? Math.PI * 1.5 : Math.PI, rx > 0 ? Math.PI * 2 : Math.PI * 1.5);
          ctx.stroke();
        }
      }
    }
    // in front of the body: handle toward the viewer, or the
    // kickstand end toward the viewer
    if (handleSouth) handle();
    if (standSouth) kickstand();
  }
  // The rope: tied to the grip bar, held in Nathaniel's mitten.
  // Taut when the cart trails at full stretch, sagging when he
  // slows or turns back toward it. Drawn over both of them.
  function drawCandyRope(ctx, m, p, t) {
    if (!m || !p || m.state !== 'carried') return;
    const grip = candyGrip(m);
    const dx = grip.x - p.x, dy = grip.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    const hand = { x: p.x + dx / d * 14, y: p.y + 6 + dy / d * 5 };
    const centreDist = Math.hypot(p.x - m.x, p.y - m.y);
    const slack = Math.max(0, Math.min(1, (96 - centreDist) / 52));
    const sag = 3 + slack * 21;
    const mx = (grip.x + hand.x) / 2, my = (grip.y + hand.y) / 2 + sag;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#5e3a1b';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(grip.x, grip.y);
    ctx.quadraticCurveTo(mx, my, hand.x, hand.y);
    ctx.stroke();
    ctx.strokeStyle = '#c99a5e';
    ctx.lineWidth = 2.1;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(grip.x, grip.y);
    ctx.quadraticCurveTo(mx, my, hand.x, hand.y);
    ctx.stroke();
    ctx.setLineDash([]);
    // knot where the rope ties to the rączka
    ctx.fillStyle = '#7a4a1e';
    ctx.beginPath(); ctx.arc(grip.x, grip.y, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5e3a1b';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(grip.x, grip.y, 4.8, 0, Math.PI * 2); ctx.stroke();
    // Nathaniel's red mitten gripping the rope end
    ctx.fillStyle = '#d6303a';
    ctx.beginPath(); ctx.arc(hand.x, hand.y, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8c1d24';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hand.x, hand.y, 6.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(hand.x - dx / d * 4.6, hand.y - dy / d * 4.6, 3.4, 2.6, Math.atan2(dy, dx), 0, Math.PI * 2); ctx.fill();
  }
  function drawCandyFlossInHand(ctx, x, y, t, bite) {
    // stick + pink cloud, shrinking as it's eaten (bite 0..1)
    const s = 1 - bite * 0.55;
    ctx.strokeStyle = '#e8dcc4';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x + 2, y - 8); ctx.stroke();
    ctx.fillStyle = '#ffb7d9';
    ctx.beginPath(); ctx.arc(x + 3, y - 17, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd7ea';
    ctx.beginPath(); ctx.arc(x - 2, y - 21, 7.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 8, y - 12, 6 * s, 0, Math.PI * 2); ctx.fill();
    if (bite > 0.15) {
      // bite notch
      ctx.fillStyle = 'rgba(238,244,251,0.95)';
      ctx.beginPath(); ctx.arc(x + 12 * s, y - 22, 5.4 * s, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---- Layered static drawing ----------------------------------------------
  // drawBack: ground-level dressing entities walk in front of.
  // drawFront: buildings/trees entities pass behind (y-sorted by caller
  // is overkill here; roofs sit north of their footprints so drawing
  // them after entities reads correctly in this top-down view).
  function drawBack(ctx, t, destroyed, view) {
    if (rectInView(view, CEMETERY.x, CEMETERY.y, CEMETERY.w, CEMETERY.h, 60))
      drawCemetery(ctx, t);
    drawFences(ctx, view);
    for (const p of PROPS) {
      if (!inView(view, p.x, p.y, 120)) continue;
      drawProp(ctx, p, !!(destroyed && destroyed[p.id]), t);
    }
    if (inView(view, WELL.x, WELL.y, 140)) drawWell(ctx, t);
    // hen coop corner near Mrs Kelly's shed + hens' run
    if (inView(view, -2414, -38, 140)) {
      ctx.fillStyle = 'rgba(205,220,238,0.8)';
      rr(ctx, -2462, -64, 96, 52, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(140,160,190,0.6)';
      ctx.lineWidth = 2;
      rr(ctx, -2462, -64, 96, 52, 10); ctx.stroke();
    }
    // logs waiting by the chopping block
    if (inView(view, -1860, -545, 120))
      drawProp(ctx, { kind: 'woodpile', x: -1860, y: -545 }, false, t);
    // wheelbarrow resting spot marker (barrow itself is dynamic)
    // snowy hedge along the south edge, behind the fields
    ctx.fillStyle = '#2e5c40';
    for (let hx = -3530; hx < 40; hx += 40) {
      if (!inView(view, hx, -18, 60)) continue;
      ctx.beginPath();
      ctx.ellipse(hx, -18 + hash(hx) * 8, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.ellipse(hx, -27 + hash(hx) * 8, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e5c40';
    }
    // scene gate: two posts with lanterns either side of the road,
    // wide open between them — the way back to the playground
    for (const gy of [GATE.y - 87, GATE.y + 87]) {
      if (!inView(view, GATE.x, gy, 90)) continue;
      shadow(ctx, GATE.x, gy + 12, 16, 5);
      ctx.fillStyle = '#5e3a1b';
      rr(ctx, GATE.x - 8, gy - 34, 16, 46, 4); ctx.fill();
      ctx.fillStyle = '#ffffff';
      rr(ctx, GATE.x - 10, gy - 39, 20, 7, 3.5); ctx.fill();
      const glow = 0.7 + Math.sin(t * 2.6 + gy) * 0.12;
      ctx.fillStyle = 'rgba(255,214,130,' + (0.30 * glow) + ')';
      ctx.beginPath(); ctx.arc(GATE.x, gy - 22, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2a18';
      rr(ctx, GATE.x - 6, gy - 29, 12, 15, 3); ctx.fill();
      ctx.fillStyle = '#ffd98a';
      rr(ctx, GATE.x - 3.5, gy - 26, 7, 9, 2); ctx.fill();
    }
    // post box by the road near the shop
    if (!inView(view, -3196, -447, 70)) return;
    ctx.fillStyle = '#1d7a46';
    rr(ctx, -3206, -462, 20, 30, 5); ctx.fill();
    ctx.fillStyle = '#14532f';
    rr(ctx, -3206, -462, 20, 9, 4); ctx.fill();
    ctx.fillStyle = '#ffffff';
    rr(ctx, -3209, -468, 26, 7, 3.5); ctx.fill();
    ctx.fillStyle = '#0f2c1a';
    ctx.fillRect(-3202, -448, 12, 3);
  }
  // Depth-sorted front items: the yard render interleaves these
  // with characters by base y, so Nathaniel walks behind roofs
  // and in front of front doors correctly.
  // forest wall west + north, placed once (was 50 fresh objects
  // + closures allocated every single frame)
  const FOREST_TREES = [];
  for (let i = 0; i < 16; i++)
    FOREST_TREES.push({ x: -3546 + (i % 2) * 26, y: -770 + i * 52, s: 1.25 + hash(i * 3) * 0.35 });
  for (let i = 0; i < 34; i++)
    FOREST_TREES.push({ x: -3500 + i * 106, y: -774 + (i % 2) * 20, s: 1.2 + hash(i * 5 + 2) * 0.4 });
  function frontItems(view) {
    const items = [];
    for (const b of HOUSES) if (rectInView(view, b.x, b.y, b.w, b.h, 240))
      items.push({ x: b.x + b.w / 2, y: b.y + b.h + 6, draw: (ctx, t) => drawHouse(ctx, b, t) });
    for (const b of BARNS) if (rectInView(view, b.x, b.y, b.w, b.h, 240))
      items.push({ x: b.x + b.w / 2, y: b.y + b.h + 6, draw: (ctx, t) => drawBarn(ctx, b, t) });
    for (const b of SHEDS) if (rectInView(view, b.x, b.y, b.w, b.h, 240))
      items.push({ x: b.x + b.w / 2, y: b.y + b.h + 6, draw: (ctx, t) => drawShed(ctx, b, t) });
    if (rectInView(view, SHOP.x, SHOP.y, SHOP.w, SHOP.h, 260))
      items.push({ x: SHOP.x + SHOP.w / 2, y: SHOP.y + SHOP.h + 8, draw: (ctx, t) => drawShop(ctx, t) });
    if (rectInView(view, CHURCH.x, CHURCH.y, CHURCH.w, CHURCH.h, 300))
      items.push({ x: CHURCH.x + CHURCH.w / 2, y: CHURCH.y + CHURCH.h + 8, draw: (ctx, t) => drawChurch(ctx, t) });
    for (const tr of TREES) if (inView(view, tr.x, tr.y, 170))
      items.push({ x: tr.x, y: tr.y + 12, draw: (ctx, t) => drawTree(ctx, tr, t) });
    for (const l of LAMPS) if (inView(view, l.x, l.y, 120))
      items.push({ x: l.x, y: l.y + 4, draw: (ctx, t) => drawLamp(ctx, l, t) });
    if (inView(view, -1880, -180, 240))
      items.push({ x: -1880, y: -168, draw: (ctx, t) => drawVillageTree(ctx, t) });
    for (const tr of FOREST_TREES) if (inView(view, tr.x, tr.y, 170))
      items.push({ x: tr.x, y: tr.y + 12, draw: (ctx, t) => drawTree(ctx, tr, t) });
    return items;
  }
  function drawFront(ctx, t) {
    for (const item of frontItems().sort((a, b) => a.y - b.y)) item.draw(ctx, t);
  }
  function drawVillageTree(ctx, t) {
    // village Christmas tree on the green by the well, decorated
    drawTree(ctx, { x: -1880, y: -180, s: 1.55 }, t);
    const cols = ['#ff5a5a', '#ffd24d', '#5ad66b', '#5ab0ff', '#ff8ad6'];
    for (let i = 0; i < 22; i++) {
      const a = hash(i * 3 + 1) * Math.PI * 2;
      const d = 8 + hash(i * 3 + 2) * 30;
      const bx = -1880 + Math.cos(a) * d;
      const by = -180 - 26 - hash(i * 3 + 3) * 78 + Math.abs(Math.cos(a)) * 10;
      const on = Math.sin(t * 3.4 + i * 2.1) > -0.5;
      ctx.fillStyle = on ? cols[i % cols.length] : 'rgba(130,130,130,0.6)';
      ctx.beginPath(); ctx.arc(bx, by, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    // star on top
    ctx.fillStyle = '#ffd24d';
    ctx.save();
    ctx.translate(-1880, -180 - 132);
    ctx.rotate(Math.sin(t * 1.4) * 0.12);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 5 : 11;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // presents under the tree
    for (const [gx, gy, gc] of [[-1908, -156, '#c22e4a'], [-1856, -152, '#2e6bb4'], [-1882, -146, '#2e8a5a']]) {
      ctx.fillStyle = gc;
      rr(ctx, gx - 10, gy - 8, 20, 16, 3); ctx.fill();
      ctx.fillStyle = '#ffd24d';
      ctx.fillRect(gx - 2, gy - 8, 4, 16);
      ctx.fillRect(gx - 10, gy - 2, 20, 4);
    }
  }

  global.Village = {
    WORLD_WEST, AREA, GATE, TURN, ROAD_CTRL, ROAD_PTS, ROAD_LEN, roadPointAt, roadDist, onRoad,
    SHOP, CHURCH, CEMETERY, HOUSES, BARNS, SHEDS, FIELDS, FENCE_RUNS,
    TREES, LAMPS, PROPS, PROP_R, SOLIDS, GRAVES, VILLAGERS, DOGS,
    DEER_HOME, DEER_FLEE, WELL,
    drawGround, drawBack, drawFront, frontItems, drawPerson, drawShopkeeper,
    drawDog, drawDeer, drawCar, drawCandyMachine, drawCandyRope, candyGrip, candyAng, drawCandyFlossInHand,
    drawProp,
  };
})(window);
