// Winter Yard (v2.0.7, layout from Kamil's sketch): porch, bronze Audi, Kajtek & Shrek pens, frozen pool, washing lines,
// tree-lined road with wild boars, sword fight, energy bar with auto-run home, Barn with 2 bear traps.
(function (global) {
  'use strict';
  const W = 1500, H = 1100;
  // v2.0.7: layout 1:1 from Kamil's sketch - DOM along the BOTTOM,
  // STODOLA on the right, AUDI in front of DOM, KAJTEK top-right, SHREK top-centre-left + 4 pines, clotheslines far left,
  // diagonal pine-lined forest road in the top-left corner.
  // v2.0.14: front door + flat porch LEFT of centre on DOM (x:730, matching
  // the door moved left inside the house). The Audi sits slightly LEFT of
  // the porch, nose-west in front of it, so the only way off the porch is
  // to the LEFT — north is blocked by the car, exactly like the real yard.
  const DOOR = { x: 730, y: 850 };
  const SPAWN = { x: 730, y: 804 };
  // v2.0.15: the porch has REAL walls/railings now (user test: "the porch
  // walls should be an obstacle, you can only leave to the left — right now
  // you can walk out any way, it's a fake"). North and east sides are solid
  // balustrades, the south side is the house wall with the door, and the
  // west side has only two short stubs leaving ONE opening (y 784..828,
  // level with the spawn/door) — the only way on or off the porch is LEFT.
  const PORCH = { x: 656, y: 766, w: 148, h: 84 };
  // v2.0.16: opening widened 44 -> 64 px (body is 30 px) so leaving the
  // porch no longer needs aiming at the middle of the gap; the two west
  // stubs + gate posts + lantern + lit threshold make it READ as the one
  // entrance, and north/east/south stay walled — out is still only LEFT.
  const PORCH_RAILS = [
    { x: 650, y: 758, w: 160, h: 12, side: 'north' },  // top balustrade
    { x: 796, y: 758, w: 14, h: 92, side: 'east' },    // right balustrade, down to the house wall
    { x: 648, y: 766, w: 14, h: 10, side: 'west-stub-north' },
    { x: 648, y: 840, w: 14, h: 10, side: 'west-stub-south' },
  ];
  const PORCH_OPENING = { x: 648, y: 776, w: 14, h: 64 }; // the west gap, nothing solid here
  const SOLIDS = [
    { x: 500, y: 850, w: 740, h: 250, kind: 'house' },
    { x: 612, y: 642, w: 176, h: 78, kind: 'audi' }, // v2.0.14: Audi slightly left of the porch, blocking the north exit (left exit stays clear)
    { x: 1270, y: 20, w: 212, h: 222, kind: 'pen' }, // Kajtek (top-right)
    { x: 740, y: 20, w: 212, h: 222, kind: 'pen' },  // Shrek (top, left of Kajtek)
    { x: 290, y: 846, w: 210, h: 10 },               // short fence divider left of DOM
  ];
  // v2.0.23: a pen is a real enclosure now, not one solid block. The
  // fence is four walls with a 56 px gate gap in the south wall; the
  // gate panel fills the gap only while shut. Open gate = a real
  // passage both ways for the dog AND Nathaniel; shut gate blocks
  // everyone. (Before, the whole pen rect was solid in free(), so
  // Nathaniel could never step inside even with the gate wide open,
  // and the dog only got out through a special-case corridor.)
  // The name board hangs inside the south-west corner, clear of the
  // gate lane — it used to sit right in front of the gate.
  const PENS = [SOLIDS[2], SOLIDS[3]];
  const PEN_GATE_W = 56;
  function penCx(s) { return s.x + s.w / 2; }
  function penAt(x, y) {
    for (const s of PENS) if (x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) return s;
    return null;
  }
  const PEN_GATES = PENS.map((s) => {
    const cx = penCx(s), gy = s.y + s.h - 12; // south wall band
    return {
      pen: s, cx, open: false,
      board: { x: s.x + 8, y: s.y + s.h - 30, w: 68, h: 30 },
      panel: { x: cx - PEN_GATE_W / 2, y: gy, w: PEN_GATE_W, h: 12 },
      walls: [
        { x: s.x, y: s.y, w: s.w, h: 12 },                    // north
        { x: s.x, y: s.y, w: 12, h: s.h },                    // west
        { x: s.x + s.w - 12, y: s.y, w: 12, h: s.h },         // east
        { x: s.x, y: gy, w: (cx - PEN_GATE_W / 2) - s.x, h: 12 },        // south, west of gate
        { x: cx + PEN_GATE_W / 2, y: gy, w: (s.x + s.w) - (cx + PEN_GATE_W / 2), h: 12 }, // south, east of gate
      ],
    };
  });
  function penGateOf(pen) { return PEN_GATES.find((g) => g.pen === pen) || null; }
  // v2.0.16: STODOŁA is enterable now (cutaway interior, west door gap
  // y 520..580), with the bear traps + hay bales + crates inside to smash
  // with the sword. Next to it (south) an unlabelled farm shed, open on
  // the west side, with a log pile, crates and a raised deck to climb on.
  const BARN = { x: 1310, y: 440, w: 172, h: 220 };
  const SHED = { x: 1300, y: 690, w: 182, h: 150 };
  const BARN_WALLS = [
    { x: 1310, y: 440, w: 172, h: 14 }, { x: 1468, y: 440, w: 14, h: 220 },
    { x: 1310, y: 646, w: 172, h: 14 },
    { x: 1310, y: 454, w: 14, h: 66 }, { x: 1310, y: 580, w: 14, h: 66 }, // west wall, door gap between
  ];
  const SHED_WALLS = [
    { x: 1300, y: 690, w: 182, h: 14 }, { x: 1468, y: 690, w: 14, h: 150 },
    { x: 1300, y: 826, w: 182, h: 14 },
    { x: 1300, y: 704, w: 14, h: 26 }, { x: 1300, y: 800, w: 14, h: 26 }, // west side mostly open
  ];
  // v2.0.16: hammock corner at porch-entrance level, between Kajtek's pen
  // and the porch: decorated Christmas tree west, bare tree east, hammock
  // strung between them, round table + bench by the house wall. None of it
  // blocks the porch's left exit (x<=662) or the barn driveway (rerouted
  // north of the hammock).
  const HAMMOCK = { treeX: 905, oakX: 1085, y: 806, tableX: 1155, tableY: 800 };
  const SECRET_STAR = { x: 880, y: 776 }; // golden star fallen behind the Christmas tree, no sign
  const RECT_SOLIDS = [
    ...BARN_WALLS, ...SHED_WALLS,
    { x: 1330, y: 712, w: 104, h: 26 },        // shed log pile
    { x: 928, y: 790, w: 134, h: 30 },         // hammock fabric
    { x: 1112, y: 834, w: 88, h: 14 },         // bench by the house wall
  ];
  const CIRCLE_SOLIDS = [
    { x: HAMMOCK.treeX, y: HAMMOCK.y + 6, r: 15 },  // Christmas tree trunk
    { x: HAMMOCK.oakX, y: HAMMOCK.y + 6, r: 16 },   // oak trunk
    { x: HAMMOCK.tableX, y: HAMMOCK.tableY, r: 25 },// round table
  ];
  // Smashable barn/shed props (module state, reset on enter): round hay
  // bales + crates + a barrel. Solid while alive, gone once slashed.
  const PROPS = [
    { kind: 'hay', x: 1392, y: 508, r: 23, alive: true },
    { kind: 'hay', x: 1438, y: 572, r: 23, alive: true },
    { kind: 'hay', x: 1372, y: 606, r: 21, alive: true },
    { kind: 'crate', x: 1436, y: 486, r: 19, alive: true },
    { kind: 'barrel', x: 1350, y: 482, r: 16, alive: true },
    { kind: 'crate', x: 1348, y: 806, r: 19, alive: true },  // in the shed (south wall, clear of the walk lane)
    { kind: 'hay', x: 1440, y: 800, r: 21, alive: true },    // in the shed
  ];
  const TRAP_SPOTS = [{ x: 1356, y: 532 }, { x: 1356, y: 570 }]; // inside the barn, by the door
  // v2.0.19: snow figures on the open snow between Shrek's pen
  // (x 740..952) and Kajtek's pen (x 1270..1482) — snowmen and snow
  // animals Nathaniel smashes apart with the sword. Solid while alive.
  // v2.0.21: nudged apart so a clear lane (x ~1090) runs north between
  // them to the gate behind the snowmen — the way out to the field.
  const SNOW_FIGURES = [
    { kind: 'snowman', x: 990, y: 96, r: 21, scarf: '#d9383a', alive: true },
    { kind: 'snowbunny', x: 1184, y: 58, r: 17, alive: true },
    { kind: 'snowman', x: 1218, y: 134, r: 19, scarf: '#2e5fa3', alive: true },
    { kind: 'snowbear', x: 1016, y: 198, r: 20, alive: true },
    { kind: 'snowcat', x: 1152, y: 210, r: 16, alive: true },
  ];
  const POOL = { x: 850, y: 405, r: 92 };
  // v2.0.21: the ice rink is NOT on the family yard any more. North of
  // the pens and the snowmen, through a gate in the top fence, is the
  // public FIELD (negative y): a much bigger irregular rink, lots of
  // skating kids, parents watching from the edge, food stalls where
  // Nathaniel spends euros on bonuses, and the forest behind the rink
  // (mushroom clearing at its edge). The yard between the pens is just
  // open snow again.
  const FIELD = { x: 600, top: -800, right: 1486, bottom: 14 };
  const GATE = { x0: 1066, x1: 1154, y: 14 }; // behind the snowmen
  GATE.cx = (GATE.x0 + GATE.x1) / 2;
  const GOOD_BOY_RANGE = 650; // v2.0.24: see _praiseDogKill
  const ICE_FIELD = [
    [760, -520], [900, -600], [1090, -625], [1260, -590], [1375, -470],
    [1395, -320], [1310, -190], [1150, -135], [950, -125], [800, -180],
    [705, -300], [715, -430],
  ];
  // Food stalls along the south edge of the field, flanking the gate
  // path. Price + effect are on the menu board; buying spends real
  // euros from the round (game.js callback) for a real bonus.
  const STALLS = [
    // v2.0.22: burger = full meal, refills energy to 100% (€5);
    // cocoa = small top-up +20⚡ and warmth (€2); candy = speed.
    // Price + effect are on the board before buying; energy products
    // cannot be bought at full energy (see _buyStall).
    { id: 'burger', x: 690, y: -118, w: 150, h: 70, icon: '🍔', price: 5,
      effect: '⚡100%', label: 'BURGER €5 ⚡100%', awning: '#d9383a', awning2: '#fff3d6',
      vendor: { coat: '#27ae60', hat: '#f2c94c', skin: '#c98a5e' } },
    { id: 'candy', x: 875, y: -118, w: 150, h: 70, icon: '🍬', price: 2,
      effect: 'SPEED!', label: 'CANDY €2 SPEED!', awning: '#ff7ab8', awning2: '#ffffff',
      vendor: { coat: '#7d3ff2', hat: '#ff7ab8', skin: '#f7d7b5' } },
    { id: 'cocoa', x: 1195, y: -118, w: 150, h: 70, icon: '☕', price: 2,
      effect: '+20⚡🧣', label: 'COCOA €2 +20⚡ WARM🧣', awning: '#2e5fa3', awning2: '#dff2ff',
      vendor: { coat: '#b3541e', hat: '#2e5fa3', skin: '#8a5a3b' } },
  ];
  // Parents watching from the rink edge (solid, gentle idle sway).
  const PARENTS = [
    { x: 668, y: -300, coat: '#37474f', hat: '#26303a', skin: '#f2c49b', hair: '#4a2c14', style: 'dad', prop: 'mug', scarf: '#d9383a' },
    { x: 682, y: -452, coat: '#8e2a4e', hat: '#f2c94c', skin: '#f7d7b5', hair: '#6e3a12', style: 'mum', prop: 'phone', scarf: '#36c5f0' },
    { x: 1432, y: -330, coat: '#1f6b4a', hat: '#d9383a', skin: '#c98a5e', hair: '#1c1410', style: 'dad', prop: 'camera', scarf: '#f2c94c' },
    { x: 1418, y: -492, coat: '#2e5fa3', hat: '#ffffff', skin: '#8a5a3b', hair: '#120d0a', style: 'mum', prop: 'pockets', scarf: '#ff7ab8' },
    { x: 762, y: -604, coat: '#6d4034', hat: '#27ae60', skin: '#f2c49b', hair: '#b3541e', style: 'mum', prop: 'bag', scarf: '#ffffff' },
    { x: 1296, y: -622, coat: '#26356e', hat: '#f2c94c', skin: '#f7d7b5', hair: '#3a2a18', style: 'dad', prop: 'wave', scarf: '#27ae60' },
  ];
  // Forest behind the rink: dense pine rows across the north of the
  // field, with a clearing in the middle for the mushroom patch.
  const FOREST_PINES = [];
  for (let row = 0; row < 4; row++) {
    const fy = -652 - row * 52;
    for (let fx = 618 + (row % 2) * 34; fx <= 1470; fx += 66) {
      if (row === 0 && fx > 820 && fx < 1300) continue; // mushroom clearing mouth
      FOREST_PINES.push({ x: fx + ((row * 37 + fx) % 13) - 6, y: fy });
    }
  }
  const MUSHROOM_SPOTS = [
    { x: 912, y: -664 }, { x: 1006, y: -648 }, { x: 1104, y: -668 },
    { x: 1198, y: -650 }, { x: 958, y: -706 }, { x: 1058, y: -694 },
    { x: 1152, y: -710 }, { x: 1240, y: -692 }, { x: 876, y: -700 },
  ];
  const MUSHROOM_SIGN = { x: 846, y: -624 };
  // v2.0.23: wider board on a deep-teal ground. The old board was
  // painted #8a5a2e — the exact colour of the borowik cap — so the cap
  // vanished into the background and only the pale stem showed, as if
  // collecting bare mushroom legs paid the euros; and the "×3 = €2"
  // text, centred too far right, stuck out past the board's edge.
  // Now the whole composition (mushroom + text) is measured and
  // centred inside the board, cap and stem both readable.
  const MUSHROOM_SIGN_BOARD = { x: MUSHROOM_SIGN.x - 50, y: MUSHROOM_SIGN.y - 56, w: 100, h: 54, bg: '#174a3a' };
  // v2.0.22: the sign is a hard obstacle over its WHOLE drawn board +
  // post. Nobody enters this rect from any side.
  const MUSHROOM_SIGN_SOLID = { x: MUSHROOM_SIGN_BOARD.x - 2, y: MUSHROOM_SIGN_BOARD.y - 6, w: MUSHROOM_SIGN_BOARD.w + 4, h: 90 };
  const FENCE_SOLIDS = [
    { x: -20, y: 6, w: GATE.x0 + 20, h: 16 },              // yard north fence, west of gate
    { x: GATE.x1, y: 6, w: W - GATE.x1 + 20, h: 16 },     // ...and east of gate
    { x: FIELD.x - 8, y: FIELD.top, w: 16, h: FIELD.bottom - FIELD.top }, // field west fence
    { x: FIELD.right - 8, y: FIELD.top, w: 16, h: FIELD.bottom - FIELD.top }, // field east fence
  ];
  function onIceField(x, y) {
    let inside = false;
    for (let i = 0, j = ICE_FIELD.length - 1; i < ICE_FIELD.length; j = i++) {
      const xi = ICE_FIELD[i][0], yi = ICE_FIELD[i][1];
      const xj = ICE_FIELD[j][0], yj = ICE_FIELD[j][1];
      if (((yi > y) !== (yj > y)) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // v2.0.10: sword rests on the snow in front of the house (left of the Audi,
  // clear of pines/pool/driveway), so Nathaniel can pick it up BEFORE walking
  // into the boars on their road — not right at the door either.
  const SWORD_HOME = { x: 560, y: 712 }; // v2.0.14: west of the Audi, still in front of the house, before the boars
  const BARN_DOOR = { x: 1284, y: 550 };
  // diagonal forest road into the top-left corner: centre, along-vector (down-right), perpendicular (up-right)
  const SQ = Math.SQRT1_2;
  const RC = { x: 300, y: 300 }, RU = { x: SQ, y: SQ }, RN = { x: SQ, y: -SQ };
  const ROAD_HALF = 55;
  const PINES = [];
  let pi = 0;
  for (let tA = -380; tA <= 330; tA += 46, pi++) for (const side of [-1, 1]) {
    const zig = (pi & 1) * 8;
    const off = side > 0 ? ROAD_HALF + 42 + zig : -(ROAD_HALF + 62 + zig); // lower-left row pushed out: foliage is drawn upward
    const px = RC.x + RU.x * tA + RN.x * off, py = RC.y + RU.y * tA + RN.y * off;
    if (px > 34 && px < 600 && py > 62 && py < 640) PINES.push({ x: px, y: py });
  }
    for (let vy = 70, k = 0; vy <= 500; vy += 52, k++) PINES.push({ x: 660 + (k & 1) * 18, y: vy }); // v2.0.7: pines from the top edge (no vertical road)
  PINES.sort((a, b) => a.y - b.y);
  // v2.0.22: pine buckets for fast free() probes from animal steering
  function pineBuckets(list) {
    const map = new Map();
    for (const pn of list) {
      const k = Math.floor(pn.x / 90) + Math.floor(pn.y / 90) * 100;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(pn);
    }
    return map;
  }
  const PINE_GRID = pineBuckets(PINES);
  const FOREST_GRID = pineBuckets(FOREST_PINES);
  function pineHit(grid, x, y, r) {
    const gx = Math.floor(x / 90), gy = Math.floor(y / 90), rr = PINE_R + r;
    for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
      const cell = grid.get(i + j * 100);
      if (!cell) continue;
      for (const pn of cell) {
        const dx = x - pn.x;
        if (dx > rr || dx < -rr) continue;
        const dy = y - (pn.y + 4);
        if (dx * dx + dy * dy < rr * rr) return true;
      }
    }
    return false;
  }

  function circRect(cx, cy, r, s) {
    if (cx < s.x - r || cx > s.x + s.w + r || cy < s.y - r || cy > s.y + s.h + r) return false; // v2.0.22 quick reject
    const nx = Math.max(s.x, Math.min(cx, s.x + s.w)), ny = Math.max(s.y, Math.min(cy, s.y + s.h));
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }
  // v2.0.8: pines are solid trees, not a carpet — trunk/foliage circle blocks
  // Nathaniel and the boars alike (everyone who can enter the yard uses free()).
  const PINE_R = 15;
  function free(x, y, r, allowPool) {
    // v2.0.21: the world is the yard (0..W, 0..H) plus the public field
    // north of the fence; the only way between them is the gate behind
    // the snowmen (FENCE_SOLIDS blocks every other crossing).
    const inYard = x >= 20 + r && y >= 20 + r && x <= W - 20 - r && y <= H - 20 - r;
    const inField = x >= FIELD.x + 14 + r && x <= FIELD.right - 14 - r &&
      y >= FIELD.top + 16 + r && y <= 46;
    if (!inYard && !inField) return false;
    if (y < 42) for (const s of FENCE_SOLIDS) if (circRect(x, y, r, s)) return false;
    if (y < 0) { // field-only obstacles (v2.0.22 area guard: steer() probes free() a lot)
      for (const s of STALLS) if (circRect(x, y, r, s)) return false;
      for (const par of PARENTS) if (Math.hypot(x - par.x, y - par.y) < 15 + r) return false;
    }
    if (y < -590 && pineHit(FOREST_GRID, x, y, r)) return false;
    if (y < -540 && circRect(x, y, r, MUSHROOM_SIGN_SOLID)) return false; // v2.0.22: whole sign board + post
    // v2.0.18: the frozen pool is solid for boars/dogs, but Nathaniel can
    // hop on and slide (allowPool) — the rim is not a wall for him.
    if (!allowPool && Math.abs(x - POOL.x) < 130 && Math.abs(y - POOL.y) < 130 &&
        Math.hypot(x - POOL.x, y - POOL.y) < POOL.r + r) return false;
    for (const s of SOLIDS) if (s.kind !== 'pen' && circRect(x, y, r, s)) return false;
    // v2.0.23: pen fences — walls + name board always solid, the gate
    // panel only while shut, so an open gate is a real passage.
    if (y < 290) for (const g of PEN_GATES) {
      const s = g.pen;
      if (x <= s.x - 34 || x >= s.x + s.w + 34 || y <= s.y - 34 || y >= s.y + s.h + 34) continue;
      for (const w of g.walls) if (circRect(x, y, r, w)) return false;
      if (!g.open && circRect(x, y, r, g.panel)) return false;
      if (circRect(x, y, r, g.board)) return false;
    }
    if (x > 610 && x < 850 && y > 720 && y < 890)
      for (const s of PORCH_RAILS) if (circRect(x, y, r, s)) return false; // v2.0.15: porch walls block everyone
    if (x > 900) for (const s of RECT_SOLIDS) if (circRect(x, y, r, s)) return false; // v2.0.16: barn/shed walls, hammock, bench, logs
    if (x > 860 && x < 1210 && y > 740 && y < 860)
      for (const c of CIRCLE_SOLIDS) if (Math.hypot(x - c.x, y - c.y) < c.r + r) return false;
    if (x > 1280) for (const pr of PROPS) if (pr.alive && Math.hypot(x - pr.x, y - pr.y) < pr.r + r) return false;
    if (y < 260 && x > 930) for (const sf of SNOW_FIGURES) if (sf.alive && Math.hypot(x - sf.x, y - sf.y) < sf.r + r) return false; // v2.0.19
    if (x < 730 && y < 690 && pineHit(PINE_GRID, x, y, r)) return false; // pines live west/north only
    return true;
  }
  function move(o, dx, dy, r, allowPool) {
    if (free(o.x + dx, o.y, r, allowPool)) o.x += dx;
    if (free(o.x, o.y + dy, r, allowPool)) o.y += dy;
  }
  function dirOf(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return Math.abs(c) > Math.abs(s) ? (c > 0 ? 'right' : 'left') : (s > 0 ? 'down' : 'up');
  }

  // v2.0.22: natural animal steering (Kajtek/Shrek + boars). Animals used
  // to run in a straight line at their goal and axis-slide along trees,
  // fences and buildings (free dogs even teleported out when wedged),
  // while boars snapped their velocity AND sprite to a brand-new
  // direction every frame — right-left-up-down in a millisecond. Now
  // every animal carries a heading (ang) and a current speed (curSp)
  // with inertia: the heading may only turn at a limited rate, speed
  // accelerates/brakes smoothly, and whisker probes ahead pick a clear
  // line around obstacles early, sticking to the side first chosen
  // (avoidSide hysteresis) so nobody zigzags around a pine. Movement is
  // only ever into a free spot, so nothing enters a tree/building/fence.
  const TAU = Math.PI * 2;
  function wrapAng(a) { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; }
  function turnToward(cur, target, maxStep) {
    const d = wrapAng(target - cur);
    return cur + Math.max(-maxStep, Math.min(maxStep, d));
  }
  // How far along ang the body (radius r) can go before hitting something.
  function clearDist(x, y, ang, maxDist, r, freeFn) {
    const cx = Math.cos(ang), cy = Math.sin(ang);
    for (let d = 12; d <= maxDist; d += 10) if (!freeFn(x + cx * d, y + cy * d, r)) return d - 10;
    return maxDist;
  }
  function segmentFree(x1, y1, x2, y2, r) {
    const d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(d / 13));
    for (let i = 1; i < n; i++) { const t = i / n; if (!free(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r)) return false; }
    return free(x2, y2, r);
  }
  const STEER_OFFSETS = [0, 0.34, -0.34, 0.68, -0.68, 1.05, -1.05, 1.5, -1.5, 2.1, -2.1, Math.PI];
  // v2.0.22: tangent slide — when the forward step is blocked by a
  // trunk/wall the body is grazing, take a small step rotated around
  // the obstacle (the side closer to the desired direction first)
  // instead of grinding to a halt on the tangent point.
  function slideStep(ent, desiredAng, step, sdt, r, freeFn, turnRate) {
    const esc = Math.max(step * 0.7, 18 * sdt);
    const side = wrapAng(desiredAng - ent.ang) >= 0 ? 1 : -1;
    for (const off of [0.55, -0.55, 1.1, -1.1]) {
      const a = ent.ang + off * side;
      const ex = ent.x + Math.cos(a) * esc, ey = ent.y + Math.sin(a) * esc;
      if (freeFn(ex, ey, r)) {
        ent.x = ex; ent.y = ey;
        ent.ang = wrapAng(turnToward(ent.ang, a, turnRate * 0.6 * sdt));
        ent.curSp = Math.max(ent.curSp, 18);
        return true;
      }
    }
    return false;
  }
  // Steer ent toward desiredAng at up to targetSpeed for dt seconds.
  // freeFn(x, y, r) says whether the body fits there. Returns px moved.
  function steer(ent, desiredAng, targetSpeed, dt, r, freeFn, opts) {
    opts = opts || {};
    if (ent.ang == null) ent.ang = desiredAng;
    if (ent.curSp == null) ent.curSp = 0;
    if (ent.escapeT > 0) { ent.escapeT -= dt; desiredAng = ent.escapeAng; }
    const turnRate = opts.turn || 2.6, accel = opts.accel || 560;
    const look = opts.look || Math.max(54, Math.min(110, 42 + targetSpeed * 0.3));
    if (ent.avoidT > 0) { ent.avoidT -= dt; if (ent.avoidT <= 0) ent.avoidSide = 0; }
    const steps = Math.max(1, Math.ceil(dt / 0.02)), sdt = dt / steps;
    let moved = 0;
    for (let s = 0; s < steps; s++) {
      // Pick the clearest line near the desired one. Cost: deviation from
      // desired + how hard the body must turn + blocked whisker, with a
      // bonus for keeping the side already chosen around an obstacle.
      let bestAng = desiredAng, bestScore = 1e9, bestOff = 0;
      const desiredClear = clearDist(ent.x, ent.y, desiredAng, look, r, freeFn) >= look;
      const offsets = desiredClear ? STEER_OFFSETS.slice(0, 3) : STEER_OFFSETS;
      for (const off of offsets) {
        const a = desiredAng + off;
        const clear = clearDist(ent.x, ent.y, a, look, r, freeFn);
        let score = Math.abs(off) * 1.15 + Math.abs(wrapAng(a - ent.ang)) * 0.34;
        if (clear < look) score += (1 - clear / look) * 3.4;
        if (clear < 24) score += 2.2;
        if (ent.avoidSide && Math.abs(off) > 0.1) score += Math.sign(off) === ent.avoidSide ? -0.18 : 0.2;
        if (score < bestScore) { bestScore = score; bestAng = a; bestOff = off; }
      }
      if (Math.abs(bestOff) > 0.2) { ent.avoidSide = Math.sign(bestOff); ent.avoidT = 0.9; }
      const clearAhead = clearDist(ent.x, ent.y, ent.ang, look, r, freeFn);
      ent.ang = wrapAng(turnToward(ent.ang, bestAng, turnRate * sdt));
      // Brake for what is ahead and while still pivoting onto the new
      // line — a dog/boar slows into a turn instead of strafing sideways.
      let speedScale = clearAhead < look ? Math.max(0.3, Math.min(1, clearAhead / look)) : 1;
      const mis = Math.abs(wrapAng(bestAng - ent.ang));
      if (mis > 0.9) speedScale *= Math.max(0.32, 1 - (mis - 0.9) * 0.55);
      const want = targetSpeed * speedScale, dv = want - ent.curSp;
      const maxDv = (dv > 0 ? accel : accel * 1.35) * sdt;
      ent.curSp += Math.max(-maxDv, Math.min(maxDv, dv));
      if (targetSpeed === 0 && ent.curSp < 0.5) ent.curSp = 0;
      const step = ent.curSp * sdt;
      if (step > 0.001) {
        const cx = Math.cos(ent.ang), cy = Math.sin(ent.ang);
        if (!freeFn(ent.x, ent.y, r)) { ent.x += cx * step; ent.y += cy * step; moved += step; ent.blockT = 0; } // escape a solid margin
        else if (freeFn(ent.x + cx * step, ent.y + cy * step, r)) { ent.x += cx * step; ent.y += cy * step; moved += step; ent.blockT = 0; }
        else if (freeFn(ent.x + cx * step * 0.45, ent.y + cy * step * 0.45, r)) {
          ent.x += cx * step * 0.45; ent.y += cy * step * 0.45; moved += step * 0.45; ent.blockT = 0;
        } else if (slideStep(ent, desiredAng, step, sdt, r, freeFn, turnRate)) {
          moved += Math.max(step * 0.7, 18 * sdt); ent.blockT = 0;
        } else {
          ent.curSp *= 0.35; // nose against something: stop, keep turning — never push through
          ent.blockT = (ent.blockT || 0) + sdt;
          if (ent.blockT > 0.3) {
            // Wedged in a pocket (e.g. between two pines): squeeze out
            // toward the clearest direction in a full circle scan.
            // Small real steps only — still no teleporting.
            let bestA = null, bestClear = -1;
            for (let k = 0; k < 32; k++) {
              const a = k / 32 * TAU;
              // the pocket can be tighter than the whisker sample step:
              // only directions the body can actually squeeze into count
              if (!freeFn(ent.x + Math.cos(a) * 2.5, ent.y + Math.sin(a) * 2.5, r)) continue;
              const c = clearDist(ent.x, ent.y, a, 64, r, freeFn);
              if (c > bestClear) { bestClear = c; bestA = a; }
            }
            if (bestA != null) {
              ent.escapeAng = bestA; ent.escapeT = 0.8; ent.blockT = 0;
              ent.ang = wrapAng(turnToward(ent.ang, bestA, turnRate * 2.2 * sdt));
              const esc = Math.max(step, 30 * sdt);
              const ex = ent.x + Math.cos(bestA) * esc, ey = ent.y + Math.sin(bestA) * esc;
              if (freeFn(ex, ey, r)) { ent.x = ex; ent.y = ey; moved += esc; ent.curSp = Math.max(ent.curSp, 30); }
            }
          }
        }
      }
    }
    ent.moving = moved > 0.04;
    ent.vx = Math.cos(ent.ang) * ent.curSp;
    ent.vy = Math.sin(ent.ang) * ent.curSp;
    return moved;
  }
  // Sprite direction from the (smooth) heading, with a diagonal dead
  // zone + a short hold, so the 4-way sprite never flickers
  // right-up-right-up while the animal runs a diagonal.
  function faceHeading(ent, dt, hold) {
    if (ent.ang == null) return;
    const cand = dirOf(ent.ang);
    if (cand === ent.dir) { ent.dirPend = null; ent.dirPendT = 0; return; }
    const c = Math.abs(Math.cos(ent.ang)), s = Math.abs(Math.sin(ent.ang));
    const dominant = (cand === 'left' || cand === 'right') ? c > s * 1.42 : s > c * 1.42;
    if (!dominant) { ent.dirPend = null; ent.dirPendT = 0; return; }
    if (ent.dirPend !== cand) { ent.dirPend = cand; ent.dirPendT = 0; return; }
    ent.dirPendT = (ent.dirPendT || 0) + dt;
    if (ent.dirPendT >= (hold == null ? 0.16 : hold)) { ent.dir = cand; ent.dirPend = null; ent.dirPendT = 0; }
  }

  // v2.0.22: route planning for a released dog — A* over a coarse grid
  // of the yard (pens, house, barn/shed, Audi, pool, pines, snowmen,
  // stalls/fences are all solid in free()), string-pulled into long
  // clear legs. The dog then pure-pursuits the route with steer(), so
  // it arcs around buildings and trees instead of butting into them.
  const GRID = { x0: 24, y0: 48, cell: 22, cols: 67, rows: 47 };
  let gridCache = null;
  function walkGrid(r) {
    const key = r + '|' + PROPS.map((p) => (p.alive ? 1 : 0)).join('') +
      SNOW_FIGURES.map((p) => (p.alive ? 1 : 0)).join('') +
      PEN_GATES.map((g) => (g.open ? 1 : 0)).join(''); // v2.0.23: open gates change the walkable grid
    if (gridCache && gridCache.key === key) return gridCache.walk;
    const walk = new Uint8Array(GRID.cols * GRID.rows);
    for (let j = 0; j < GRID.rows; j++) for (let i = 0; i < GRID.cols; i++) {
      walk[j * GRID.cols + i] = free(GRID.x0 + i * GRID.cell, GRID.y0 + j * GRID.cell, r + 5) ? 1 : 0;
    }
    gridCache = { key, walk };
    return walk;
  }
  function findPath(sx, sy, tx, ty, r) {
    if (segmentFree(sx, sy, tx, ty, r + 1)) return [{ x: sx, y: sy }, { x: tx, y: ty }];
    const walk = walkGrid(r), cols = GRID.cols, rows = GRID.rows;
    const nearest = (x, y) => {
      const ci = Math.max(0, Math.min(cols - 1, Math.round((x - GRID.x0) / GRID.cell)));
      const cj = Math.max(0, Math.min(rows - 1, Math.round((y - GRID.y0) / GRID.cell)));
      let best = -1, bd = 1e18;
      for (let rad = 0; rad <= 9; rad++) {
        for (let j = cj - rad; j <= cj + rad; j++) for (let i = ci - rad; i <= ci + rad; i++) {
          if (i < 0 || j < 0 || i >= cols || j >= rows || !walk[j * cols + i]) continue;
          const d = (GRID.x0 + i * GRID.cell - x) ** 2 + (GRID.y0 + j * GRID.cell - y) ** 2;
          if (d < bd) { bd = d; best = j * cols + i; }
        }
        if (best >= 0) return best;
      }
      return -1;
    };
    const start = nearest(sx, sy), goal = nearest(tx, ty);
    if (start < 0 || goal < 0) return null;
    const gi = goal % cols, gj = (goal / cols) | 0;
    const gScore = new Float32Array(cols * rows).fill(Infinity);
    const came = new Int32Array(cols * rows).fill(-1);
    const closed = new Uint8Array(cols * rows);
    const heapF = [], heapI = [];
    const push = (f, idx) => {
      heapF.push(f); heapI.push(idx);
      let c = heapF.length - 1;
      while (c > 0) { const par = (c - 1) >> 1; if (heapF[par] <= heapF[c]) break;
        [heapF[par], heapF[c]] = [heapF[c], heapF[par]]; [heapI[par], heapI[c]] = [heapI[c], heapI[par]]; c = par; }
    };
    const pop = () => {
      const top = heapI[0], lf = heapF.pop(), li = heapI.pop();
      if (heapF.length) {
        heapF[0] = lf; heapI[0] = li;
        let c = 0;
        for (;;) { const l = c * 2 + 1, rr = l + 1; let m = c;
          if (l < heapF.length && heapF[l] < heapF[m]) m = l;
          if (rr < heapF.length && heapF[rr] < heapF[m]) m = rr;
          if (m === c) break;
          [heapF[m], heapF[c]] = [heapF[c], heapF[m]]; [heapI[m], heapI[c]] = [heapI[c], heapI[m]]; c = m; }
      }
      return top;
    };
    gScore[start] = 0;
    push(Math.hypot(gi - (start % cols), gj - ((start / cols) | 0)), start);
    let found = false;
    while (heapF.length) {
      const cur = pop();
      if (closed[cur]) continue;
      closed[cur] = 1;
      if (cur === goal) { found = true; break; }
      const ci = cur % cols, cj = (cur / cols) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = ci + di, nj = cj + dj;
        if (ni < 0 || nj < 0 || ni >= cols || nj >= rows || !walk[nj * cols + ni]) continue;
        if (di && dj && (!walk[cj * cols + ni] || !walk[nj * cols + ci])) continue; // no corner cutting
        const nIdx = nj * cols + ni;
        const ng = gScore[cur] + (di && dj ? 1.414 : 1);
        if (ng < gScore[nIdx]) {
          gScore[nIdx] = ng; came[nIdx] = cur;
          push(ng + Math.hypot(gi - ni, gj - nj), nIdx);
        }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let cur = goal; cur >= 0; cur = came[cur]) cells.push(cur);
    cells.reverse();
    const pts = [{ x: sx, y: sy }];
    for (const idx of cells) pts.push({ x: GRID.x0 + (idx % cols) * GRID.cell, y: GRID.y0 + ((idx / cols) | 0) * GRID.cell });
    pts.push({ x: tx, y: ty });
    // String-pull: keep only the furthest waypoint visible in a clear line.
    const smooth = [pts[0]];
    let i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !segmentFree(pts[i].x, pts[i].y, pts[j].x, pts[j].y, r + 3)) j--;
      smooth.push(pts[j]);
      i = j;
    }
    return smooth;
  }
  // Pure-pursuit target: the point `look` px ahead of the dog's
  // projection onto its route — chasing it rounds every corner in an arc.
  function pursuitPoint(path, x, y, look) {
    let bestD = 1e18, seg = 0, t = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const ax = path[i].x, ay = path[i].y, bx = path[i + 1].x, by = path[i + 1].y;
      const abx = bx - ax, aby = by - ay, len2 = abx * abx + aby * aby || 1;
      const tt = Math.max(0, Math.min(1, ((x - ax) * abx + (y - ay) * aby) / len2));
      const d = (x - (ax + abx * tt)) ** 2 + (y - (ay + aby * tt)) ** 2;
      if (d < bestD) { bestD = d; seg = i; t = tt; }
    }
    let px = path[seg].x + (path[seg + 1].x - path[seg].x) * t;
    let py = path[seg].y + (path[seg + 1].y - path[seg].y) * t;
    let remain = look;
    for (let i = seg; i < path.length - 1; i++) {
      const bx = path[i + 1].x, by = path[i + 1].y;
      const d = Math.hypot(bx - px, by - py);
      if (d >= remain) { const k = d > 0 ? remain / d : 0; return { x: px + (bx - px) * k, y: py + (by - py) * k }; }
      remain -= d; px = bx; py = by;
    }
    return path[path.length - 1];
  }

  // v2.0.8: two clotheslines at a clear diagonal (not level), each with its
  // own set of clothes — different shapes, colours and order per line.
  const CLOTHESLINES = [ // v2.0.14: module-level so the sword can cut the laundry
    { x1: 116, y1: 888, x2: 436, y2: 950, items: [ // slopes DOWN to the right
      { kind: 'shirt', c: '#d9383a', w: 30, h: 30 },
      { kind: 'pants', c: '#2e5fa3', w: 24, h: 38 },
      { kind: 'towel', c: '#ffffff', c2: '#36c5f0', w: 34, h: 26 },
      { kind: 'dress', c: '#ff7ab8', w: 28, h: 40 },
      { kind: 'socks', c: '#ffb300', w: 18, h: 16 },
      { kind: 'shirt', c: '#27ae60', w: 28, h: 28 },
    ] },
    { x1: 116, y1: 1020, x2: 436, y2: 982, items: [ // slopes UP to the right
      { kind: 'sheet', c: '#fdf6e3', c2: '#e8b4d8', w: 44, h: 34 },
      { kind: 'shirt', c: '#7d3ff2', w: 28, h: 30 },
      { kind: 'pants', c: '#37474f', w: 24, h: 36 },
      { kind: 'towel', c: '#ffe082', c2: '#d9383a', w: 32, h: 24 },
      { kind: 'dress', c: '#00a8a8', w: 28, h: 38 },
      { kind: 'socks', c: '#ffffff', w: 18, h: 15 },
    ] },
  ];

  // v2.0.14: where a laundry item hangs on its diagonal line (render + sword share this)
  function laundryItemPos(line, k) {
    const f = 0.09 + (k / (line.items.length - 1)) * 0.82;
    return {
      x: line.x1 + (line.x2 - line.x1) * f,
      y: line.y1 + (line.y2 - line.y1) * f + Math.sin(f * Math.PI) * 7,
    };
  }
  function freshLaundry() {
    return CLOTHESLINES.map((l) => ({ x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2,
      items: l.items.map((it) => ({ ...it, cut: false })) }));
  }

  class WinterYard {
    constructor(audio) {
      this.audio = audio;
      this.active = false;
      this.cam = { x: SPAWN.x, y: SPAWN.y };
      this.time = 0;
      this.onExit = null;
      this.flakes = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: FIELD.top + Math.random() * (H - FIELD.top), v: 30 + Math.random() * 40, r: 1 + Math.random() * 2 }));
    }
    enter() {
      this.active = true;
      this.p = { x: SPAWN.x, y: SPAWN.y, facing: Math.PI, walk: 0, r: 15, vx: 0, vy: 0, hop: 0, fallT: 0, fallSide: 1, getupT: 0 }; // v2.0.18 ice velocity; v2.0.20 fall state // v2.0.14: stepping out facing LEFT, the only way off the porch
      this.energy = 100;
      this.invuln = 0;
      this.hasSword = false;
      this.sword = { x: SWORD_HOME.x, y: SWORD_HOME.y, onGround: true };
      this.swing = 0;
      this.fleeing = false;
      this.fleePts = [];
      this.kills = 0;
      this.bubble = ''; this.bubbleT = 0;
      this.audiCd = 0; this.petVoiceCd = 0; this.petSoundCd = 0; this.camFrozen = false;
      this.trapsInBarn = 2; this.trapsCarried = 0; this.traps = [];
      for (const pr of PROPS) pr.alive = true; // v2.0.16: hay/crates back for a fresh visit
      for (const sf of SNOW_FIGURES) sf.alive = true; // v2.0.19: snow figures rebuilt for a fresh visit
      for (const g of PEN_GATES) g.open = false; // v2.0.23: both pen gates shut, dogs penned
      this.propsSmashed = 0; this.snowSmashed = 0; this.secretFound = false;
      this.fx = []; this.texts = []; this.prints = []; this.iceTrails = []; this.snowChunks = []; this.onIce = false; this.wasSliding = false; this.iceCd = 0;
      this.laundry = freshLaundry(); this.fallenLaundry = []; this.laundryCut = 0;
      this.boars = Array.from({ length: 5 }, (_, i) => this._newBoar(i));
      // v2.0.21: dogs start penned; Nathaniel can let each one out at
      // its pen gate, then it roams the yard, patrols to the forest
      // road and bites boars (state: pen -> exiting -> roam/chase).
      // v2.0.22: ang/curSp = heading + speed with inertia (steer()),
      // path/pathGoal = A* route when free, avoidSide = committed side
      // around an obstacle. No detour teleports any more.
      const dogBase = { dir: 'down', walk: 0, moving: false, barkCd: 0, bubbleT: 0, wag: 0, stuckT: 0, r: 15,
        dirPend: null, dirPendT: 0, anchorX: null, anchorY: null, state: 'pen', biteCd: 0, goalT: 0, exitPts: [],
        ang: Math.PI / 2, curSp: 0, avoidSide: 0, avoidT: 0, path: null, pathGoal: null, pathT: 0,
        progT: 0, progX: null, progY: null, stuckN: 0, gateOpen: false, gatePts: null, gatePen: null };
      this.dogs = [
        { ...dogBase, name: 'Kajtek', pen: SOLIDS[2], x: 1380, y: 130, tx: 1380, ty: 130, pal: 'kajtek', idleT: 1 },
        { ...dogBase, name: 'Shrek',  pen: SOLIDS[3], x: 846, y: 130, tx: 846, ty: 130, pal: 'shrek', idleT: 2 },
      ];
      this.dogKills = 0;
      this.lastDogKillPraise = null; // v2.0.24 QA: last dog kill + whether the praise bubble showed
      // v2.0.21: eight kids, boys and girls, skating loops on the big
      // public rink on the field (none on the yard any more).
      const kid = (cx, cy, rx, ry, phase, speed, dir, coat, hat, scarf, skin, girl, hair) => ({
        x: cx + Math.cos(phase) * rx, y: cy + Math.sin(phase) * ry, vx: 0, vy: 0, r: 13,
        cx, cy, rx, ry, phase, speed, dir, coat, hat, scarf, skin, girl, hair,
        state: 'skate', fallT: 0, attackCd: 0, walk: Math.random() * 6, facing: 0,
      });
      this.iceKids = [
        kid(900, -430, 110, 55, 0.4, 0.62, 1, '#2e5fa3', '#f2c94c', '#d9383a', '#f2c49b', false, '#4a2c14'),
        kid(1120, -470, 130, 58, 2.6, 0.55, -1, '#ff7ab8', '#ffffff', '#36c5f0', '#f7d7b5', true, '#6e3a12'),
        kid(1240, -300, 82, 68, 4.2, 0.7, 1, '#27ae60', '#d9383a', '#f2c94c', '#c98a5e', false, '#1c1410'),
        kid(920, -262, 118, 44, 1.4, 0.66, -1, '#7d3ff2', '#36c5f0', '#ff7ab8', '#8a5a3b', true, '#120d0a'),
        kid(1052, -352, 68, 88, 5.3, 0.6, 1, '#e67e22', '#2e5fa3', '#ffffff', '#f2c49b', false, '#b3541e'),
        kid(828, -358, 54, 78, 3.1, 0.74, -1, '#00a8a8', '#ff7ab8', '#f2c94c', '#f7d7b5', true, '#e8c85a'),
        kid(1176, -206, 92, 34, 0.9, 0.8, 1, '#d9383a', '#27ae60', '#ffffff', '#c98a5e', false, '#26303a'),
        kid(1012, -538, 88, 30, 4.8, 0.72, -1, '#f2c94c', '#d9383a', '#2e5fa3', '#8a5a3b', true, '#3a2a18'),
      ];
      // v2.0.21: stall bonuses + mushroom patch state
      this.speedBoostT = 0; this.warmT = 0; this.stallCd = 0; this.purchases = 0;
      this.mushrooms = []; this.mushroomActive = false; this.mushroomPicked = 0;
      this.mushroomMistakes = 0; this.mushroomCd = 0; this.mushroomWins = 0;
      this.cam.x = this.p.x; this.cam.y = this.p.y;
      this.say("Brrr! It's snowy!");
    }
    // v2.0.20: Play Again — rebuild the whole yard (props, figures,
    // laundry, traps, sword, energy, kids) but stay INACTIVE: the new
    // round starts inside the house, not out here.
    resetRound() {
      this.enter();
      this.active = false;
      this.fleeing = false;
      this.fleePts = [];
      this.bubble = '';
      this.bubbleT = 0;
      this.camFrozen = false;
      this.cam.x = SPAWN.x;
      this.cam.y = SPAWN.y;
    }
    _newBoar(i) {
      const tA = -150 + Math.random() * 300, pA = (Math.random() - 0.5) * 50;
      const ang = Math.random() * Math.PI * 2;
      // v2.0.22: heading/speed with inertia + a committed escape heading
      // (fleeAng) that only rotates gradually — no instant direction flips.
      return { x: RC.x + RU.x * tA + RN.x * pA, y: RC.y + RU.y * tA + RN.y * pA, walk: Math.random() * 6,
        vx: 0, vy: 0, t: Math.random() * 2, alive: true, respawn: 0, trapped: 0, facing: 1, id: i, dir: 'down', moving: false, hp: 2,
        ang, curSp: 0, avoidSide: 0, avoidT: 0, dirPend: null, dirPendT: 0,
        wanderAng: ang, fleeAng: ang, fleeT: 0, retreatT: 0 };
    }
    say(t) { this.bubble = t; this.bubbleT = 2.2; }
    // v2.0.24: Nathaniel only praises a dog ("Good boy, Kajtek!") when
    // he could actually have seen the kill. Before, the bubble popped
    // wherever he stood — on the ice rink he was shouting "Good boy!"
    // at a boar kill happening unseen back on the yard. Now the kill
    // must be within GOOD_BOY_RANGE world px of him (generous: wider
    // than a portrait phone screen, so the dog need not be visible,
    // just nearby — yard/Audi/porch to the forest road all count),
    // he must be on the yard side of the fence (not out on the public
    // field/rink, and yard update never runs while he is in the
    // house), and not shut inside the barn/shed while the kill
    // happens outside its walls (or vice versa).
    _praiseDogKill(dg, prey) {
      const p = this.p;
      const dist = p ? Math.hypot(prey.x - p.x, prey.y - p.y) : Infinity;
      const inBarn = (o) => o.x > BARN.x && o.x < BARN.x + BARN.w && o.y > BARN.y && o.y < BARN.y + BARN.h;
      const inShed = (o) => o.x > SHED.x && o.x < SHED.x + SHED.w && o.y > SHED.y && o.y < SHED.y + SHED.h;
      const shown = !!(this.active && p && p.y >= GATE.y && dist <= GOOD_BOY_RANGE &&
        inBarn(p) === inBarn(prey) && inShed(p) === inShed(prey));
      this.lastDogKillPraise = { dog: dg.name, x: Math.round(prey.x), y: Math.round(prey.y),
        dist: Math.round(dist), shown };
      if (shown) this.say('Good boy, ' + dg.name + '! 🐕');
      return shown;
    }
    float(x, y, t, c) { this.texts.push({ x, y, t, c: c || '#fff', life: 1.4 }); }
    stars(x, y, c, n) { for (let i = 0; i < n; i++) this.fx.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 200, life: 0.8, c }); }

    nearDoor() { return Math.hypot(this.p.x - DOOR.x, this.p.y - DOOR.y) < 55; }
    nearSword() { return this.sword.onGround && Math.hypot(this.p.x - this.sword.x, this.p.y - this.sword.y) < 48; }
    nearBarn() { return Math.hypot(this.p.x - BARN_DOOR.x, this.p.y - BARN_DOOR.y) < 60; }
    insideBarn() { return this.p.x > BARN.x && this.p.x < BARN.x + BARN.w && this.p.y > BARN.y && this.p.y < BARN.y + BARN.h; }
    insideShed() { return this.p.x > SHED.x && this.p.x < SHED.x + SHED.w && this.p.y > SHED.y && this.p.y < SHED.y + SHED.h; }
    // v2.0.16: traps live INSIDE the barn now — walk in through the west
    // door and pick one up by the doorway.
    nearTrapSpot() {
      if (this.trapsInBarn <= 0 || this.trapsCarried >= 2) return false;
      return TRAP_SPOTS.slice(0, this.trapsInBarn).some((s) => Math.hypot(this.p.x - s.x, this.p.y - s.y) < 56);
    }
    nearDog() { let best = null, bd = 78; for (const d of this.dogs) { const k = Math.hypot(d.x - this.p.x, d.y - this.p.y); if (k < bd) { bd = k; best = d; } } return best; }
    // v2.0.21: pen gate on the south fence of each pen — stand there to
    // let that dog out (it then roams the yard and hunts boars).
    // v2.0.23: the gate works from BOTH sides and toggles — Nathaniel
    // can step into the pen through the open gate, shut it behind him
    // and open it again from inside. Reach is measured to the gate
    // panel itself, so inside and outside both count.
    penGate(dg) { return { x: penCx(dg.pen), y: dg.pen.y + dg.pen.h + 34 }; }
    nearPenGate() {
      for (const dg of this.dogs) {
        const gx = penCx(dg.pen), gy = dg.pen.y + dg.pen.h - 6;
        if (Math.hypot(gx - this.p.x, gy - this.p.y) < 64) return dg;
      }
      return null;
    }
    // v2.0.23: free() for a dog crossing a pen gate — real fence
    // collision, but the frozen pool south of Shrek's pen does not
    // shove him sideways out of the gate lane (its solid margin
    // reaches the lane; the lane itself stays north of the ice).
    _penLaneFree(pen) {
      const cx = penCx(pen);
      return (x, y, r) => {
        if (!free(x, y, r, true)) return false;
        if (y > pen.y + pen.h - 6 && Math.abs(x - cx) > 40 &&
            Math.hypot(x - POOL.x, y - POOL.y) < POOL.r + r) return false;
        return true;
      };
    }
    // v2.0.21: standing in front of a food stall on the field
    nearStall() {
      for (const s of STALLS) {
        if (this.p.x > s.x - 12 && this.p.x < s.x + s.w + 12 &&
            this.p.y > s.y + s.h - 8 && this.p.y < s.y + s.h + 54) return s;
      }
      return null;
    }
    nearMushroom() {
      if (!this.mushroomActive) return null;
      let best = null, bd = 50;
      for (const m of this.mushrooms) {
        if (m.picked) continue;
        const d = Math.hypot(m.x - this.p.x, m.y - this.p.y);
        if (d < bd) { bd = d; best = m; }
      }
      return best;
    }
    canSetTrap() {
      if (this.trapsCarried <= 0 || this.insideBarn() || this.insideShed()) return false;
      if (this.p.x > 650 && this.p.x < 812 && this.p.y > 758) return false; // v2.0.14: not on the porch
      return true;
    }
    getAction() {
      if (this.fleeing || (this.p && this.p.fallT > 0)) return null;
      if (this.nearDoor()) return { icon: '🚪', text: 'GO INSIDE' };
      const stall = this.nearStall();
      if (stall) return { icon: stall.icon, text: stall.label };
      const mush = this.nearMushroom();
      if (mush) return { icon: '🍄', text: 'PICK MUSHROOM ' + this.mushroomPicked + '/3' };
      const gateDog = this.nearPenGate();
      if (gateDog) {
        if (gateDog.state === 'pen') return { icon: '🐕', text: 'LET ' + gateDog.name.toUpperCase() + ' OUT!' };
        const g = penGateOf(gateDog.pen);
        return g && g.open ? { icon: '🚪', text: 'CLOSE GATE' } : { icon: '🚪', text: 'OPEN GATE' };
      }
      if (this.nearSword()) return { icon: '⚔️', text: 'PICK UP SWORD' };
      if (this.nearTrapSpot()) return { icon: '🪤', text: 'TAKE TRAP' };
      const dg = this.nearDog(); if (dg) return { icon: '🐕', text: 'PET ' + dg.name.toUpperCase() };
      if (this.canSetTrap()) return { icon: '🪤', text: 'SET TRAP (' + this.trapsCarried + ')' };
      return null;
    }
    // v2.0.21: buy from a field stall — real euros out of the round
    // (game.js owns the purse), real bonus in return. No charge when
    // he cannot afford it or a burger would be wasted on full energy.
    _buyStall(s) {
      if (this.stallCd > 0) return;
      // v2.0.22: no buying energy at full energy — burger (100%) and
      // cocoa (+20) both refuse, uncharged, when the bar is already full.
      if ((s.id === 'burger' || s.id === 'cocoa') && this.energy >= 100) {
        this.say("I'm full! ⚡100%"); this.stallCd = 0.6; return;
      }
      const paid = this.onSpendEuros ? this.onSpendEuros(s.price) : false;
      if (!paid) {
        this.say('Need €' + s.price + '! 💶');
        this.float(s.x + s.w / 2, s.y - 16, '€' + s.price + ' 💶', '#ffd98a');
        this.stallCd = 0.8;
        return;
      }
      this.stallCd = 0.9;
      this.purchases++;
      const cx = s.x + s.w / 2;
      if (s.id === 'burger') {
        this.energy = 100; // v2.0.22: full meal, full bar
        this.say('Yum! Full energy! 🍔⚡');
        this.float(cx, s.y - 18, '-€5  ⚡100%', '#5be37d');
      } else if (s.id === 'candy') {
        this.speedBoostT = 45;
        this.say('Sugar rush! 🍬💨');
        this.float(cx, s.y - 18, '-€2  SPEED! 💨', '#ff9fd0');
      } else {
        this.warmT = 90;
        this.energy = Math.min(100, this.energy + 20); // v2.0.22: small top-up
        this.say('Warm cocoa! ☕🧣');
        this.float(cx, s.y - 18, '-€2  +20⚡ WARM 🧣', '#ffd98a');
      }
      this.stars(cx, s.y + s.h - 6, '#ffe866', 12);
      if (this.audio.sfxCoin) this.audio.sfxCoin(false);
    }
    // v2.0.21: open the pen gate — the dog trots out and roams free
    _releaseDog(dg) {
      const cx = penCx(dg.pen);
      const g = penGateOf(dg.pen);
      if (g) g.open = true; // v2.0.23: the panel really leaves the gap
      dg.gateOpen = true;
      dg.state = 'exiting';
      dg.exitPts = [{ x: cx, y: dg.pen.y + dg.pen.h - 40 }, { x: cx, y: dg.pen.y + dg.pen.h + 50 }];
      dg.gatePts = null; dg.gatePen = null;
      dg.idleT = 0; dg.anchorX = null; dg.anchorY = null;
      dg.path = null; dg.pathGoal = null; dg.avoidSide = 0; dg.avoidT = 0; // v2.0.22
      dg.bubbleT = 2.2;
      this.say('Go on, ' + dg.name + '! 🐕');
      this.float(cx, dg.pen.y + dg.pen.h - 8, '🐕💨', '#ffffff');
      this._happyBark(dg);
    }
    // v2.0.23: open/shut a pen gate after the dog is out. Shutting is
    // refused while Nathaniel or the dog stands in the gate lane, so
    // nobody gets wedged in the panel. Opening with the dog back
    // inside sends him trotting out again.
    _togglePenGate(dg) {
      const g = penGateOf(dg.pen);
      if (!g) return;
      const cx = g.cx, bottom = dg.pen.y + dg.pen.h;
      if (g.open) {
        // only the threshold itself: standing at the normal action
        // spot south of the gate (bottom+34) must still close it
        const inLane = (o) => Math.abs(o.x - cx) < 36 && o.y > bottom - 30 && o.y < bottom + 18;
        if (inLane(this.p) || inLane(dg)) { this.say('Mind the gate! 🚪'); return; }
        g.open = false; dg.gateOpen = false;
        if (dg.state === 'exiting' && penAt(dg.x, dg.y) === dg.pen) { dg.state = 'pen'; dg.exitPts = []; }
        dg.gatePts = null; dg.gatePen = null;
        this.say('Gate shut! 🚪');
        this.float(cx, bottom - 16, '🚪', '#ffffff');
        this._clank();
      } else {
        g.open = true; dg.gateOpen = true;
        this.say('Gate open! 🚪');
        this.float(cx, bottom - 16, '🚪', '#ffffff');
        this._clank();
        if (penAt(dg.x, dg.y) === dg.pen && dg.state !== 'exiting') this._releaseDog(dg);
      }
    }
    // v2.0.21: mushroom patch at the forest edge behind the rink.
    // Nine mushrooms pop up, only three are the good brown thick-stem
    // ones; pick all three for €2. A wrong pick just goes poof — no
    // money penalty — and the patch rests 2 minutes after a win so it
    // cannot be farmed.
    _spawnMushrooms() {
      const order = MUSHROOM_SPOTS.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const good = new Set(order.slice(0, 3));
      const badKinds = ['muchomor', 'purple', 'green', 'blue', 'orange', 'pale'];
      let badI = 0;
      this.mushrooms = MUSHROOM_SPOTS.map((s, i) => ({
        x: s.x, y: s.y, edible: good.has(i), picked: false,
        kind: good.has(i) ? 'borowik' : badKinds[badI++ % badKinds.length],
        popT: -i * 0.14, sway: Math.random() * 6,
      }));
      this.mushroomActive = true;
      this.mushroomPicked = 0;
      this.say('🍄 Pick 3 BROWN thick-stem ones! €2');
      this.float(1058, -640, '🍄 3 = €2', '#ffe866');
      for (const m of this.mushrooms) this.stars(m.x, m.y - 8, '#dff6ff', 3);
    }
    _pickMushroom(m) {
      m.picked = true;
      if (!m.edible) {
        this.mushroomMistakes++;
        this.float(m.x, m.y - 34, 'YUCK! 🤢', '#c9f2c9');
        this.stars(m.x, m.y - 6, '#9fd49f', 10);
        this.say('Yuck! Not that one! 🍄');
        this._tone('sine', 500, 140, 0.25, 0.14);
        return;
      }
      this.mushroomPicked++;
      this.float(m.x, m.y - 34, 'YUM! 🍄 ' + this.mushroomPicked + '/3', '#ffe866');
      this.stars(m.x, m.y - 8, '#ffe866', 12);
      if (this.audio.sfxCoin) this.audio.sfxCoin(false);
      if (this.mushroomPicked >= 3) {
        this.mushroomActive = false;
        this.mushroomCd = 120;
        this.mushroomWins++;
        this.say('Three good ones! +€2 🍄💶');
        this.float(this.p.x, this.p.y - 48, '+€2 🍄', '#5be37d');
        if (this.onGainEuros) this.onGainEuros(2, 'mushrooms');
      } else {
        this.say('Good one! ' + this.mushroomPicked + ' of 3! 🍄');
      }
    }
    doAction() {
      if (this.fleeing) return;
      if (this.nearDoor()) { this.exit(); return; }
      const stall = this.nearStall();
      if (stall) { this._buyStall(stall); return; }
      const mush = this.nearMushroom();
      if (mush) { this._pickMushroom(mush); return; }
      const gateDog = this.nearPenGate();
      if (gateDog) {
        if (gateDog.state === 'pen') this._releaseDog(gateDog);
        else this._togglePenGate(gateDog); // v2.0.23: open/shut from either side
        return;
      }
      if (this.nearSword()) {
        this.sword.onGround = false; this.hasSword = true;
        this.say('A sword! Hiyaa!'); this.audio.sfxCoin && this.audio.sfxCoin(false); return;
      }
      if (this.nearTrapSpot()) {
        this.trapsInBarn--; this.trapsCarried++;
        this.say(this.trapsCarried === 2 ? 'Two traps! Hehe!' : 'A bear trap!'); this._clank(); return;
      }
      const dg = this.nearDog();
      if (dg) {
        dg.wagBoost = 2; dg.bubbleT = 2.4; // v2.0.12: "wrr!" over the petted dog
        dg.dir = global.Animals.dirFrom(this.p.x - dg.x, this.p.y - dg.y, dg.dir);
        dg.ang = Math.atan2(this.p.y - dg.y, this.p.x - dg.x); // v2.0.22
        this.say('Hey ' + dg.name + (dg.name === 'Kajtek' ? ', good boy!' : '! Who\'s a good dog?'));
        for (let i = 0; i < 4; i++) this.fx.push({ x: dg.x + (Math.random() - 0.5) * 30, y: dg.y - 24, vx: (Math.random() - 0.5) * 60, vy: -80 - Math.random() * 60, life: 0.9, c: '#ff6fa5' });
        this.float(dg.x, dg.y - 40, '❤️', '#ff6fa5');
        if (this.petVoiceCd <= 0) { this.petVoiceCd = 2.2; this.audio.speak && this.audio.speak('nath_pet_' + dg.name.toLowerCase(), true, null, 1.0); }
        // v2.0.10: the dog answers too — soft happy bark + whine, just after
        // Nathaniel's line starts so neither drowns the other out.
        if (this.petSoundCd <= 0) { this.petSoundCd = 1.6; this._happyBark(dg); }
        return;
      }
      if (this.canSetTrap()) {
        const a = this.p.facing;
        this.traps.push({ x: this.p.x + Math.cos(a) * 30, y: this.p.y + Math.sin(a) * 30 + 8, shut: false, t: 0 });
        this.trapsCarried--; this.say('Trap set!'); this._clank();
      }
    }
    doSlash() {
      if (this.fleeing || (this.p && this.p.fallT > 0) || !this.hasSword || this.swing > 0) return false;
      this.swing = 0.32;
      this._whoosh();
      for (const b of this.boars) {
        if (!b.alive || b.trapped) continue;
        const dx = b.x - this.p.x, dy = b.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 72) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < 1.15 || d < 34) this._defeat(b, '+1 BOAR!');
      }
      this._slashLaundry();
      this._slashProps();
      this._slashSnow();
      return true;
    }
    // v2.0.16: hay bales, crates and the barrel in the barn/shed smash
    // apart under the sword — straw/wood burst, the prop is gone (and its
    // collision with it) until the next visit to the yard.
    _slashProps() {
      let smashed = 0;
      for (const pr of PROPS) {
        if (!pr.alive) continue;
        const dx = pr.x - this.p.x, dy = pr.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 86) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) >= 1.2 && d >= 44) continue;
        pr.alive = false; smashed++; this.propsSmashed++;
        const col = pr.kind === 'hay' ? '#e8c85a' : '#b07a3f';
        this.stars(pr.x, pr.y, col, 18);
        this.float(pr.x, pr.y - 30, pr.kind === 'hay' ? 'WHACK! 🌾' : 'CRASH! 📦', '#ffe866');
      }
      if (smashed) {
        this._snap();
        if (this.propsSmashed === smashed) this.say('Hehe! Smash it all! ⚔️');
        else if (this.propsSmashed >= PROPS.length) this.say('Everything is SMASHED! 😈');
      }
      return smashed;
    }
    // v2.0.19: snowmen / snow animals between the dog pens burst into
    // flying snow chunks under the sword and collapse into a lumpy
    // pile (carrot / scarf / ears left in the snow). Collision goes
    // with them; they are rebuilt on the next visit to the yard.
    _slashSnow() {
      let smashed = 0;
      for (const sf of SNOW_FIGURES) {
        if (!sf.alive) continue;
        const dx = sf.x - this.p.x, dy = sf.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 88) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) >= 1.2 && d >= 44) continue;
        sf.alive = false; smashed++; this.snowSmashed++;
        for (let i = 0; i < 22; i++) {
          const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 170;
          this.snowChunks.push({ x: sf.x + (Math.random() - 0.5) * sf.r,
            y: sf.y - 14 - Math.random() * 26,
            vx: Math.cos(a) * sp + Math.cos(this.p.facing) * 70,
            vy: -60 - Math.random() * 170,
            r: 2.5 + Math.random() * 5.5, life: 0.9 + Math.random() * 0.5,
            groundY: sf.y + 8 + Math.random() * 16 });
        }
        this.stars(sf.x, sf.y - 20, '#ffffff', 10);
        this.float(sf.x, sf.y - 52, 'POOF! ☃️', '#dff2ff');
      }
      if (smashed) {
        this._snowPoof();
        if (this.snowSmashed === smashed) this.say('Hehe! Take that, snowman! ☃️⚔️');
        else if (this.snowSmashed >= SNOW_FIGURES.length) this.say('All the snow figures are DOWN! 😈☃️');
      }
      return smashed;
    }
    _defeat(b, txt) {
      b.alive = false; b.respawn = 10;
      this.kills++;
      this.stars(b.x, b.y, '#ffe866', 16);
      this.float(b.x, b.y - 30, txt, '#ffe866');
      this._squeal();
    }
    // v2.0.14: with the sword Nathaniel can also slash the washing on the
    // diagonal clotheslines — items in the swing arc are cut down, tumble
    // onto the snow and stay there as a crumpled pile; pegs + a ragged
    // remnant stay on the line. Boar fighting above is untouched.
    _slashLaundry() {
      if (!this.laundry) return 0;
      let cutNow = 0;
      for (const line of this.laundry) {
        line.items.forEach((it, k) => {
          if (it.cut) return;
          const pos = laundryItemPos(line, k);
          const dx = pos.x - this.p.x, dy = (pos.y + it.h / 2) - this.p.y, d = Math.hypot(dx, dy);
          if (d > 82) return;
          let da = Math.atan2(dy, dx) - this.p.facing;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          if (Math.abs(da) >= 1.2 && d >= 40) return;
          it.cut = true; cutNow++; this.laundryCut++;
          this.fallenLaundry.push({ x: pos.x, y: pos.y, groundY: pos.y + 52 + Math.random() * 14,
            vy: -30 - Math.random() * 40, vx: Math.cos(this.p.facing) * 60 + (Math.random() - 0.5) * 50,
            rot: 0, vr: (Math.random() - 0.5) * 9, landed: false, it });
          this.stars(pos.x, pos.y + it.h / 2, it.c, 8);
          this.float(pos.x, pos.y - 14, 'SNIP! ✂️', '#ffffff');
        });
      }
      if (cutNow) {
        this._snip();
        if (this.laundryCut === cutNow) this.say('Hehe! Take that, laundry! ⚔️🧺');
        else if (this.laundryCut >= 12) this.say('All the washing is DOWN! 😈');
      }
      return cutNow;
    }
    laundryState() {
      const total = (this.laundry || CLOTHESLINES).reduce((n, l) => n + l.items.length, 0);
      return { cut: this.laundryCut || 0, total, fallen: (this.fallenLaundry || []).length,
        lines: (this.laundry || []).map((l) => l.items.map((it) => !!it.cut)) };
    }
    doorState() {
      const audi = SOLIDS[1];
      return { door: { ...DOOR }, spawn: { ...SPAWN }, audi: { x: audi.x, y: audi.y, w: audi.w, h: audi.h },
        swordHome: { ...SWORD_HOME } };
    }
    // v2.0.15 QA: porch geometry + whether a body at (x,y) is on open floor
    porchState() {
      return { porch: { ...PORCH }, rails: PORCH_RAILS.map((r) => ({ ...r })),
        opening: { ...PORCH_OPENING }, spawn: { ...SPAWN }, door: { ...DOOR },
        spawnFree: free(SPAWN.x, SPAWN.y, 15),
        openingFree: free(PORCH_OPENING.x + 7, PORCH_OPENING.y + PORCH_OPENING.h / 2, 15) };
    }
    // v2.0.16 QA: barn/shed/hammock/secret/audi-cooldown state
    qaState() {
      return { audiCd: Number((this.audiCd || 0).toFixed(2)),
        barn: { ...BARN }, shed: { ...SHED }, hammock: { ...HAMMOCK },
        insideBarn: this.p ? this.insideBarn() : false,
        insideShed: this.p ? this.insideShed() : false,
        trapsInBarn: this.trapsInBarn, trapsCarried: this.trapsCarried,
        props: PROPS.map((pr) => ({ kind: pr.kind, x: pr.x, y: pr.y, alive: pr.alive })),
        propsSmashed: this.propsSmashed || 0,
        // v2.0.18 QA: canopies exactly over the entrances + ice state
        barnDoorGap: { y0: 520, y1: 580 }, barnCanopy: { y0: 520, y1: 580, cy: 550 },
        barnDoorPanel: null, // v2.0.19: red cross panel removed
        shedOpening: { y0: 730, y1: 800 }, shedCanopy: { y0: 730, y1: 800, cy: 765 },
        pool: { ...POOL }, onIce: !!this.onIce,
        // v2.0.19 QA: snow figures between the pens + red door panel gone
        snowFigures: SNOW_FIGURES.map((sf) => ({ kind: sf.kind, x: sf.x, y: sf.y, alive: sf.alive })),
        snowSmashed: this.snowSmashed || 0, snowChunks: (this.snowChunks || []).length,
        barnRedDoorPanel: false,
        vel: this.p ? { vx: Math.round(this.p.vx || 0), vy: Math.round(this.p.vy || 0) } : null,
        // v2.0.21 QA: rink on the public field behind the gate (NOT on
        // the yard), stalls, parents, forest, mushrooms, free dogs
        iceField: ICE_FIELD.map((pt) => pt.slice()),
        onIceField: this.p ? onIceField(this.p.x, this.p.y) : false,
        field: { ...FIELD }, gate: { ...GATE },
        inField: this.p ? this.p.y < GATE.y : false,
        gateFree: free(GATE.cx, GATE.y, 15),
        fenceBlockedWest: !free(1000, GATE.y, 15),
        fenceBlockedEast: !free(1220, GATE.y, 15),
        stalls: STALLS.map((s) => ({ id: s.id, x: s.x, y: s.y, price: s.price, effect: s.effect, label: s.label })),
        parents: PARENTS.map((par) => ({ x: par.x, y: par.y, style: par.style, prop: par.prop })),
        forestPines: FOREST_PINES.length,
        purchases: this.purchases || 0,
        speedBoostT: Number((this.speedBoostT || 0).toFixed(1)),
        warmT: Number((this.warmT || 0).toFixed(1)),
        mushrooms: (this.mushrooms || []).map((m) => ({ x: m.x, y: m.y, edible: m.edible, picked: m.picked, kind: m.kind })),
        mushroomActive: !!this.mushroomActive, mushroomPicked: this.mushroomPicked || 0,
        mushroomMistakes: this.mushroomMistakes || 0,
        mushroomCd: Number((this.mushroomCd || 0).toFixed(1)),
        mushroomWins: this.mushroomWins || 0,
        dogKills: this.dogKills || 0,
        // v2.0.24 QA: "Good boy" praise range + last kill verdict
        goodBoyRange: GOOD_BOY_RANGE,
        lastDogKillPraise: this.lastDogKillPraise || null,
        bubble: this.bubble || '', bubbleT: Number((this.bubbleT || 0).toFixed(2)),
        dogs21: (this.dogs || []).map((d) => ({ name: d.name, state: d.state,
          x: Math.round(d.x), y: Math.round(d.y), released: d.state !== 'pen' })),
        boars21: (this.boars || []).map((b) => ({ alive: b.alive, hp: b.hp,
          x: Math.round(b.x), y: Math.round(b.y) })),
        energy: this.energy,
        playerFallT: this.p ? Number((this.p.fallT || 0).toFixed(2)) : 0,
        iceKids: (this.iceKids || []).map((k) => ({ x: Math.round(k.x), y: Math.round(k.y), state: k.state,
          girl: !!k.girl,
          fallT: Number((k.fallT || 0).toFixed(2)), attackCd: Number((k.attackCd || 0).toFixed(2)),
          onIce: onIceField(k.x, k.y) })),
        secretFound: !!this.secretFound, secretStar: { ...SECRET_STAR },
        dogsDir: (this.dogs || []).map((d) => ({ name: d.name, dir: d.dir })),
        // v2.0.23 QA: pen gates are real passages (open) / walls (shut)
        pens: PEN_GATES.map((g, i) => ({ name: (this.dogs && this.dogs[i]) ? this.dogs[i].name : '',
          open: g.open, cx: g.cx, bottom: g.pen.y + g.pen.h, board: { ...g.board },
          gateFree: free(g.cx, g.pen.y + g.pen.h - 6, 15),
          insideFree: free(g.cx, g.pen.y + 80, 15),
          fenceBlockedWest: !free(g.pen.x + 40, g.pen.y + g.pen.h - 6, 15),
          fenceBlockedEast: !free(g.pen.x + g.pen.w - 40, g.pen.y + g.pen.h - 6, 15),
          playerInPen: this.p ? penAt(this.p.x, this.p.y) === g.pen : false })),
        // v2.0.22 QA: steering state + sign obstacle
        mushroomSign: { ...MUSHROOM_SIGN }, mushroomSignSolid: { ...MUSHROOM_SIGN_SOLID },
        mushroomSignBoard: { ...MUSHROOM_SIGN_BOARD },
        signTopBlocked: !free(MUSHROOM_SIGN.x, MUSHROOM_SIGN.y - 40, 15),
        signBehindBlocked: !free(MUSHROOM_SIGN.x, MUSHROOM_SIGN.y - 66, 15),
        dogs22: (this.dogs || []).map((d) => ({ name: d.name, state: d.state, dir: d.dir,
          x: Math.round(d.x), y: Math.round(d.y),
          ang: Number((d.ang || 0).toFixed(3)), curSp: Math.round(d.curSp || 0),
          pathPts: d.path ? d.path.length : 0, stuckN: d.stuckN || 0 })),
        boars22: (this.boars || []).map((b) => ({ alive: b.alive, dir: b.dir,
          x: Math.round(b.x), y: Math.round(b.y),
          ang: Number((b.ang || 0).toFixed(3)), fleeAng: Number((b.fleeAng || 0).toFixed(3)),
          curSp: Math.round(b.curSp || 0), fleeT: Number((b.fleeT || 0).toFixed(2)) })) };
    }
    exit() {
      this.active = false;
      if (this.onExit) this.onExit();
    }

    // ---------- tiny Web Audio SFX ----------
    _ctx() { try { return this.audio.ctx || this.audio.audioCtx || (this._ac = this._ac || new (global.AudioContext || global.webkitAudioContext)()); } catch (e) { return null; } }
    _tone(type, f0, f1, dur, vol) {
      const ac = this._ctx(); if (!ac) return;
      try {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
      } catch (e) {}
    }
    _snap() { this._tone('square', 1800, 120, 0.12, 0.25); this._tone('triangle', 900, 60, 0.25, 0.2); }
    _clank() { this._tone('square', 700, 500, 0.08, 0.12); }
    _whoosh() { this._tone('sawtooth', 500, 90, 0.18, 0.09); }
    // v2.0.18: glassy ice scrape — high sine gliss + a soft crackle tone
    _iceSound() { this._tone('sine', 2400, 900, 0.45, 0.07); this._tone('triangle', 3400, 1600, 0.3, 0.045); }
    _snip() { this._tone('square', 2600, 500, 0.09, 0.14); this._tone('triangle', 1500, 300, 0.16, 0.1); } // v2.0.14: fabric cut
    _snowPoof() { this._tone('sine', 900, 140, 0.28, 0.22); this._tone('triangle', 1500, 300, 0.2, 0.12); } // v2.0.19: snow bursting apart
    _squeal() { this._tone('sawtooth', 900, 1500, 0.22, 0.1); }
    // v2.0.10: Kajtek & Shrek bark like dogs (noise + formants in audio.js),
    // Kajtek higher, Shrek deeper, quieter the further Nathaniel stands.
    _dogPitch(dg) { return dg && dg.name === 'Kajtek' ? 1.28 : 0.82; }
    _bark(dg) {
      const dist = dg && this.p ? Math.hypot(dg.x - this.p.x, dg.y - this.p.y) : 140;
      const volume = Math.max(0.35, Math.min(1, 1.05 - dist / 520));
      // v2.0.12: growl "wrr" first, then the barks (bubble says "wrr!")
      if (this.audio.sfxDogBark) this.audio.sfxDogBark({ pitch: this._dogPitch(dg), volume, count: 2, growl: true });
    }
    // v2.0.16: dog facing with hysteresis. Walking slowly past a pen used
    // to flip Kajtek/Shrek right-up-right-up every frame (the diagonal
    // boundary in dirFrom). Now a new direction must be clearly dominant
    // (outside a diagonal dead zone) AND stay the candidate for 0.45 s
    // before the sprite turns — the dog waits until Nathaniel has really
    // moved on, then turns once.
    _dogFace(dg, dx, dy, dt) {
      const cand = global.Animals.dirFrom(dx, dy, dg.dir);
      if (cand === dg.dir) { dg.dirPend = null; dg.dirPendT = 0; return; }
      const horiz = cand === 'left' || cand === 'right';
      const dominant = horiz ? Math.abs(dx) > Math.abs(dy) * 1.35
                             : Math.abs(dy) > Math.abs(dx) * 1.35;
      if (!dominant) { dg.dirPend = null; dg.dirPendT = 0; return; }
      if (dg.dirPend !== cand) { dg.dirPend = cand; dg.dirPendT = 0; return; }
      dg.dirPendT += dt;
      if (dg.dirPendT >= 0.45) { dg.dir = cand; dg.dirPend = null; dg.dirPendT = 0; }
    }
    _happyBark(dg) {
      // v2.0.11: full volume — the petted dog must be clearly heard
      // v2.0.12: sfxDogHappy now starts with the "wrr" growl
      if (this.audio.sfxDogHappy) this.audio.sfxDogHappy({ pitch: this._dogPitch(dg), volume: 1, delay: 0.55 });
    }

    // v2.0.20: Nathaniel falls on the ice — about 8% energy per fall,
    // and at 30% or below he packs up and runs home, exactly like the
    // boar-hit rule. One charge per fall (fallT guards re-entry).
    _fallPlayer(vx, vy) {
      const p = this.p;
      if (!p || p.fallT > 0 || p.getupT > 0 || this.fleeing) return false;
      p.fallT = 0.95;
      p.fallSide = vx >= 0 ? 1 : -1;
      p.vx = vx; p.vy = vy;
      // v2.0.21: hot cocoa warmth halves the fall cost (8% -> 4%)
      const cost = this.warmT > 0 ? 4 : 8;
      this.energy = Math.max(0, this.energy - cost);
      this.float(p.x, p.y - 42, '-' + cost + '% ⚡' + (cost === 4 ? '🧣' : ''), '#ff8a8a');
      this.stars(p.x, p.y + 8, '#dff6ff', 12);
      this._iceSound();
      this.say('Whoa! Ouch! 🧊');
      if (this.energy <= 30) this._startFlee();
      return true;
    }
    // v2.0.20: kids skate loops on the ice field. Crash into one and it
    // bounces off, falls, gets up angry and charges Nathaniel; a landed
    // charge knocks Nathaniel down too (see _fallPlayer). Nobody wedges:
    // bodies are pushed apart and fallen kids slide with friction.
    _updateIceKids(dt) {
      const p = this.p;
      for (const k of this.iceKids || []) {
        if (k.attackCd > 0) k.attackCd -= dt;
        k.walk += dt * 9;
        if (k.state === 'fallen') {
          k.fallT -= dt;
          const fr = Math.exp(-1.8 * dt);
          k.vx *= fr; k.vy *= fr;
          k.x += k.vx * dt; k.y += k.vy * dt;
          if (!onIceField(k.x, k.y)) { // slide stops at the snowy edge
            k.x -= k.vx * dt; k.y -= k.vy * dt; k.vx *= 0.3; k.vy *= 0.3;
          }
          if (k.fallT <= 0) { k.state = 'attack'; this.float(k.x, k.y - 40, '😤', '#ffb3b3'); }
          continue;
        }
        if (k.state === 'attack' && !this.fleeing) {
          const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy) || 1;
          if (d > 340 || p.fallT > 0) {
            k.state = 'skate'; // too far / already down: back to skating
          } else {
            const sp = onIceField(k.x, k.y) ? 165 : 120;
            k.vx = (dx / d) * sp; k.vy = (dy / d) * sp;
            k.x += k.vx * dt; k.y += k.vy * dt;
            k.facing = Math.atan2(dy, dx);
            if (d < 30 && k.attackCd <= 0 && p.getupT <= 0) {
              k.attackCd = 2.6;
              k.vx = -(dx / d) * 130; k.vy = -(dy / d) * 130; // kid bounces back
              k.x += k.vx * dt * 4; k.y += k.vy * dt * 4;
              this._fallPlayer((dx / d) * 230 + p.vx * 0.3, (dy / d) * 230 + p.vy * 0.3);
              k.state = 'skate';
            }
            continue;
          }
        }
        // skating loop (ellipse), easing back onto it after a chase
        k.phase += dt * k.speed * k.dir;
        const tx = k.cx + Math.cos(k.phase) * k.rx;
        const ty = k.cy + Math.sin(k.phase) * k.ry;
        const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy);
        const sp = Math.min(150, 40 + d * 1.6);
        if (d > 2) {
          k.vx = (dx / d) * sp; k.vy = (dy / d) * sp;
          k.x += k.vx * dt; k.y += k.vy * dt;
          k.facing = Math.atan2(k.vy, k.vx);
        }
        if (Math.random() < dt * 10) this.iceTrails.push({ x: k.x, y: k.y + 12, ang: k.facing, life: 1.8 });
      }
      // Nathaniel crashes into a kid: kid bounces off and falls; a fast
      // crash puts Nathaniel down as well. Separation always applied.
      if (!this.fleeing) {
        for (const k of this.iceKids || []) {
          let dx = k.x - p.x, dy = k.y - p.y, d = Math.hypot(dx, dy);
          if (d >= 29) continue;
          if (d < 0.01) { dx = 1; dy = 0.3; d = Math.hypot(dx, dy); }
          const nx = dx / d, ny = dy / d;
          const relVx = p.vx - k.vx, relVy = p.vy - k.vy;
          const impact = relVx * nx + relVy * ny;
          const push = (29 - d) / 2 + 0.5;
          k.x += nx * push; k.y += ny * push;
          move(p, -nx * push, -ny * push, p.r, true);
          // Only a crash Nathaniel drives into fells the kid — a kid
          // skating past a standing Nathaniel just gets pushed aside,
          // otherwise they would chain-knock him down on their loops.
          const playerImpact = p.vx * nx + p.vy * ny;
          if (k.state !== 'fallen' && impact > 55 && playerImpact > 45) {
            k.state = 'fallen';
            k.fallT = 1.15;
            k.vx = nx * (150 + impact * 0.8);
            k.vy = ny * (150 + impact * 0.8);
            this.float(k.x, k.y - 40, '💫', '#dff6ff');
            this.stars(k.x, k.y + 6, '#ffffff', 10);
            this._iceSound();
            if (impact > 150) {
              this._fallPlayer(-nx * 160 + p.vx * 0.25, -ny * 160 + p.vy * 0.25);
            } else {
              p.vx *= 0.35; p.vy *= 0.35; // Nathaniel bounces off, stays up
            }
          }
        }
      }
    }

    // v2.0.22: a released dog roams the yard, patrols up to the forest
    // road and chases + bites boars (two bites finish one; the boar
    // flees the dog, never Nathaniel, while a dog is on it). Movement
    // is steer() with heading/speed inertia along an A* route
    // (findPath + pure pursuit): the dog arcs around trees, pens, the
    // Audi, pool, barn and snowmen instead of running straight at the
    // goal and grinding along whatever is in the way. No teleporting
    // out of wedges — a stuck dog just replans and tries the other side.
    _updateFreeDog(dg, dt) {
      const p = this.p;
      if (dg.biteCd > 0) dg.biteCd -= dt;
      const dogFree = (x, y, r) => y >= 44 && free(x, y, r); // yard + forest road, never the field
      const stepTo = (tx, ty, sp, turn, arrive) => {
        // v2.0.23: crossing a pen fence goes through the gate, both
        // ways — a free dog whose goal is inside a pen (or who ended
        // up inside one) queues gate-lane waypoints instead of
        // butting into the fence; a shut gate means wait at the gate
        // on his own side until Nathaniel opens it.
        const dgPen = penAt(dg.x, dg.y), tgPen = penAt(tx, ty);
        if ((dg.gatePts && dg.gatePts.length) || dgPen !== tgPen) {
          const pen = dg.gatePen || dgPen || tgPen;
          const gate = penGateOf(pen), cx = penCx(pen), bottom = pen.y + pen.h;
          if (!gate.open) {
            dg.gatePts = null; dg.gatePen = null;
            const wy = dgPen ? bottom - 46 : bottom + 50;
            const dWait = Math.hypot(cx - dg.x, wy - dg.y);
            steer(dg, Math.atan2(wy - dg.y, cx - dg.x), Math.min(sp, 40 + dWait * 1.5),
              dt, dg.r, this._penLaneFree(pen), { turn: 2.6, accel: 560, look: 64 });
            faceHeading(dg, dt, 0.14);
            dg.walk += dt * (4 + dg.curSp * 0.085);
            return false;
          }
          if (!dg.gatePts || !dg.gatePts.length) {
            dg.gatePen = pen;
            dg.gatePts = dgPen
              ? [{ x: cx, y: bottom - 40 }, { x: cx, y: bottom + 50 }]
              : [{ x: cx, y: bottom + 50 }, { x: cx, y: bottom - 40 }];
          }
          const wp = dg.gatePts[0];
          if (Math.hypot(wp.x - dg.x, wp.y - dg.y) < 11) {
            dg.gatePts.shift();
            if (!dg.gatePts.length) { dg.gatePts = null; dg.gatePen = null; dg.path = null; }
            return false;
          }
          steer(dg, Math.atan2(wp.y - dg.y, wp.x - dg.x), Math.min(sp, 175),
            dt, dg.r, this._penLaneFree(pen), { turn: 2.7, accel: 560, look: 64 });
          faceHeading(dg, dt, 0.14);
          dg.walk += dt * (4 + dg.curSp * 0.085);
          return false;
        }
        const distGoal = Math.hypot(tx - dg.x, ty - dg.y);
        let px = tx, py = ty;
        if (segmentFree(dg.x, dg.y, tx, ty, dg.r + 1)) {
          dg.path = null; dg.pathGoal = null; // clear line: run straight at it
        } else {
          dg.pathT = (dg.pathT || 0) - dt;
          if (!dg.path || dg.pathT <= 0) {
            dg.path = findPath(dg.x, dg.y, tx, ty, dg.r);
            dg.pathGoal = { x: tx, y: ty };
            dg.pathT = sp > 190 ? 0.55 : 2.6; // chase replans often, patrol rarely
          }
          if (dg.path && dg.path.length > 1) {
            const pp = pursuitPoint(dg.path, dg.x, dg.y, 54);
            px = pp.x; py = pp.y;
          }
        }
        let vx = px - dg.x, vy = py - dg.y;
        const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
        // Gentle separation folded into the desired direction (the
        // heading still turns smoothly) instead of positional shoving.
        const dp = Math.hypot(dg.x - p.x, dg.y - p.y);
        if (dp < 40 && dp > 0.01) { const w = (40 - dp) / 40 * 0.85; vx += (dg.x - p.x) / dp * w; vy += (dg.y - p.y) / dp * w; }
        for (const o of this.dogs) {
          if (o === dg || o.state === 'pen' || o.state === 'exiting') continue;
          const d = Math.hypot(dg.x - o.x, dg.y - o.y);
          if (d < 44 && d > 0.01) { const w = (44 - d) / 44 * 0.7; vx += (dg.x - o.x) / d * w; vy += (dg.y - o.y) / d * w; }
        }
        const targetSpeed = arrive ? Math.min(sp, 40 + distGoal * 1.5) : sp;
        steer(dg, Math.atan2(vy, vx), targetSpeed, dt, dg.r, dogFree, { turn: turn || 2.5, accel: 620 });
        faceHeading(dg, dt, 0.14);
        dg.walk += dt * (4 + dg.curSp * 0.085);
        // Stuck watchdog: no progress while the goal is far -> replan
        // and commit to the other side of the obstacle. Never a jump.
        dg.progT = (dg.progT || 0) + dt;
        if (dg.progT > 0.9) {
          const movedP = dg.progX == null ? 99 : Math.hypot(dg.x - dg.progX, dg.y - dg.progY);
          if (movedP < 9 && distGoal > 48) {
            dg.path = null; dg.pathT = 0;
            dg.avoidSide = dg.avoidSide ? -dg.avoidSide : (dg.x < tx ? 1 : -1);
            dg.avoidT = 1.1; dg.curSp *= 0.45; dg.stuckN = (dg.stuckN || 0) + 1;
          }
          dg.progT = 0; dg.progX = dg.x; dg.progY = dg.y;
        }
        return distGoal < 16;
      };
      if (dg.state === 'exiting') {
        const wp = dg.exitPts[0];
        if (!wp) { dg.state = 'roam'; dg.idleT = 0.4; dg.goalT = 0; dg.path = null; return; }
        // v2.0.23: out through the real open gate — the same fence
        // collision Nathaniel uses, no special-case corridor.
        if (Math.hypot(wp.x - dg.x, wp.y - dg.y) < 9) { dg.exitPts.shift(); return; }
        steer(dg, Math.atan2(wp.y - dg.y, wp.x - dg.x), 152, dt, dg.r, this._penLaneFree(dg.pen),
          { turn: 2.7, accel: 560, look: 64 });
        faceHeading(dg, dt, 0.14);
        dg.walk += dt * (4 + dg.curSp * 0.085);
        return;
      }
      // hunt: nearest live boar on the yard/forest side
      let prey = null, pd = 580;
      for (const b of this.boars) {
        if (!b.alive || b.trapped) continue;
        const d = Math.hypot(b.x - dg.x, b.y - dg.y);
        if (d < pd) { pd = d; prey = b; }
      }
      if (prey) {
        dg.state = 'chase';
        dg.idleT = 0;
        if (dg.barkCd <= 0 && pd < 300) { dg.barkCd = 3.4; dg.bubbleT = 1.6; this._bark(dg); }
        stepTo(prey.x, prey.y, 238, 3.1, false);
        const dNow = Math.hypot(prey.x - dg.x, prey.y - dg.y);
        if (dNow < 38 && dg.biteCd <= 0 && prey.alive && !prey.trapped) {
          dg.biteCd = 0.95;
          prey.hp = (prey.hp == null ? 2 : prey.hp) - 1;
          const bx = prey.x - dg.x, by = prey.y - dg.y, bd = Math.hypot(bx, by) || 1;
          // v2.0.22: bitten boar bolts along a committed escape heading
          // with a speed burst — it curves away, no 46 px teleport shove.
          prey.fleeAng = Math.atan2(by / bd, bx / bd);
          prey.fleeT = 0.85; prey.retreatT = 0.85;
          prey.curSp = Math.max(prey.curSp || 0, 205);
          this.stars(prey.x, prey.y - 10, '#ffe866', 10);
          this._bark(dg);
          if (prey.hp <= 0) {
            this.dogKills++;
            this._defeat(prey, dg.name.toUpperCase() + ' GOT IT! 🐕🐗');
            this._praiseDogKill(dg, prey); // v2.0.24: only if Nathaniel was near enough to see it
            dg.wagBoost = 2.5; dg.bubbleT = 2;
          } else {
            this.float(prey.x, prey.y - 36, 'CHOMP! 🐕', '#ffd98a');
          }
        }
        return;
      }
      dg.state = 'roam';
      if (dg.idleT > 0) { dg.idleT -= dt; dg.moving = false; dg.curSp = 0; return; }
      dg.goalT -= dt;
      if (dg.goalT <= 0 || Math.hypot(dg.tx - dg.x, dg.ty - dg.y) < 18) {
        // patrol: forest road, yard middle, in front of the pens/barn
        const spots = [
          { x: 430, y: 430 }, { x: 318, y: 318 }, { x: 215, y: 215 },
          { x: 1010, y: 365 }, { x: 1185, y: 545 }, { x: 615, y: 525 },
          { x: 985, y: 695 }, { x: 1245, y: 335 }, { x: 520, y: 640 },
          { x: 1110, y: 300 },
        ];
        for (let i = 0; i < 10; i++) {
          const s = spots[Math.floor(Math.random() * spots.length)];
          if (free(s.x, s.y, dg.r) && Math.hypot(s.x - dg.x, s.y - dg.y) > 170) { dg.tx = s.x; dg.ty = s.y; break; }
        }
        dg.goalT = 9;
        dg.path = null; dg.pathGoal = null;
        if (Math.random() < 0.35) { dg.idleT = 1 + Math.random() * 2.2; dg.moving = false; dg.curSp = 0; return; }
      }
      stepTo(dg.tx, dg.ty, 148, 2.4, true);
    }

    update(dt, input) {
      if (!this.active) return;
      this.time += dt;
      const p = this.p;
      if (this.bubbleT > 0) this.bubbleT -= dt;
      if (this.invuln > 0) this.invuln -= dt;
      if (this.swing > 0) this.swing = Math.max(0, this.swing - dt);
      if (this.audiCd > 0) this.audiCd -= dt;
      if (this.petVoiceCd > 0) this.petVoiceCd -= dt;
      if (this.petSoundCd > 0) this.petSoundCd -= dt;
      if (this.speedBoostT > 0) this.speedBoostT -= dt; // v2.0.21 candy
      if (this.warmT > 0) this.warmT -= dt;             // v2.0.21 cocoa
      if (this.stallCd > 0) this.stallCd -= dt;
      if (this.mushroomCd > 0) this.mushroomCd -= dt;
      for (const m of this.mushrooms || []) if (m.popT < 1) m.popT = Math.min(1, m.popT + dt * 2.4);
      // v2.0.21: approaching the forest clearing behind the rink
      // sprouts the mushroom patch (once per cooldown).
      if (!this.fleeing && !this.mushroomActive && this.mushroomCd <= 0 &&
          p.y < -552 && p.x > 800 && p.x < 1320) this._spawnMushrooms();

      let mx = 0, my = 0, speed = this.speedBoostT > 0 ? 268 : 200;
      if (this.fleeing) {
        const wp = this.fleePts[0];
        if (!wp) { this.exit(); return; }
        const dx = wp.x - p.x, dy = wp.y - p.y, d = Math.hypot(dx, dy);
        if (d < 14) { this.fleePts.shift(); if (!this.fleePts.length) { this.exit(); return; } }
        else { mx = dx / d; my = dy / d; speed = 290; }
      } else if (input && !(p.fallT > 0)) {
        mx = input.dx; my = input.dy;
        const m = Math.hypot(mx, my);
        if (m > 1) { mx /= m; my /= m; }
        if (m < 0.08) { mx = 0; my = 0; }
      }
      // v2.0.20: fallen on the ice — no steering until he gets back up,
      // then a short grace so the kids cannot chain-knock him down.
      if (p.fallT > 0) {
        p.fallT = Math.max(0, p.fallT - dt);
        if (p.fallT === 0) p.getupT = 1.0;
      }
      if (p.getupT > 0) p.getupT = Math.max(0, p.getupT - dt);
      // v2.0.18: frozen pool — Nathaniel hops on and slides with inertia.
      // On the ice velocity only eases toward the input (low grip, long
      // glide with no input); stepping off, the leftover momentum bleeds
      // out quickly on snow. The rim never wedges him: pool collision is
      // off for the player, other solids still stop (and kill) that axis.
      if (this.iceCd > 0) this.iceCd -= dt;
      if (p.hop > 0) p.hop = Math.max(0, p.hop - dt);
      const onIce = Math.hypot(p.x - POOL.x, p.y - POOL.y) < POOL.r || onIceField(p.x, p.y); // v2.0.20: pool OR ice field
      if (onIce && !this.onIce && !this.fleeing) {
        p.hop = 0.38; // little hop onto the ice
        this.stars(p.x, p.y + 10, '#dff6ff', 10);
        this._iceSound();
        if (this.iceCd <= 0) { this.iceCd = 6; this.say('Wheee! Ice! ⛸️'); }
      }
      this.onIce = onIce;
      const tx = mx * speed, ty = my * speed;
      if (p.fallT > 0) {
        const k = 1 - Math.exp(-1.6 * dt); // sliding to a stop on his bum
        p.vx += (0 - p.vx) * k; p.vy += (0 - p.vy) * k;
      } else if (onIce) {
        const grip = this.fleeing ? 5 : ((mx || my) ? 2.4 : 0.55);
        const k = 1 - Math.exp(-grip * dt);
        p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k;
      } else if (this.wasSliding) {
        const k = 1 - Math.exp(-7 * dt);
        p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k;
      } else { p.vx = tx; p.vy = ty; }
      this.wasSliding = onIce || (this.wasSliding && Math.hypot(p.vx - tx, p.vy - ty) > 8);
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 1) {
        const ox = p.x, oy = p.y;
        move(p, p.vx * dt, p.vy * dt, p.r, true);
        if (Math.abs(p.x - ox) < Math.abs(p.vx * dt) * 0.4) p.vx = 0; // wall kills that axis, no grinding/wedging
        if (Math.abs(p.y - oy) < Math.abs(p.vy * dt) * 0.4) p.vy = 0;
        if (this.fleeing && Math.hypot(p.x - ox, p.y - oy) < 0.5) { p.x += mx * speed * dt; p.y += my * speed * dt; } // never stall on the run home
        if (mx || my) p.facing = Math.atan2(my, mx);
        else if (onIce) p.facing = Math.atan2(p.vy, p.vx);
        p.walk += dt * (onIce ? 4.5 : 13); // legs mostly still while gliding
        if (onIce) {
          if (spd > 55 && Math.random() < dt * 22)
            this.iceTrails.push({ x: p.x, y: p.y + 14, ang: Math.atan2(p.vy, p.vx), life: 2.6 });
        } else if (Math.random() < dt * 8) this.prints.push({ x: p.x, y: p.y + 16, life: 6 });
      }

      this._updateIceKids(dt); // v2.0.20: skating kids + crashes + attacks

      // Audi line — v2.0.16: minimum 30 s between repeats (was 8 s, so it
      // fired almost every time Nathaniel walked away and came back)
      const audi = SOLIDS[1];
      if (!this.fleeing && this.audiCd <= 0 && circRect(p.x, p.y, 48, audi)) {
        this.audiCd = 30;
        this.say('Oh, Audi! Cioci is rich!');
        this.audio.speak && this.audio.speak('nath_audi', true, null, 1.0);
      }

      // v2.0.16 secret: a golden star bauble fallen in the snow behind the
      // Christmas tree by the hammock — no sign, just a sparkle to spot.
      if (!this.secretFound && !this.fleeing &&
          Math.hypot(p.x - SECRET_STAR.x, p.y - SECRET_STAR.y) < 36) {
        this.secretFound = true;
        this.energy = Math.min(100, this.energy + 20);
        this.say('A golden star! ⭐');
        this.float(SECRET_STAR.x, SECRET_STAR.y - 26, '⭐ +20% ⚡', '#ffe866');
        this.stars(SECRET_STAR.x, SECRET_STAR.y, '#ffe866', 16);
        if (this.audio.sfxCoin) this.audio.sfxCoin(true);
      }

      // Dogs (v2.0.11 pen logic): wander goals on open pen floor only, idle
      // pauses between trips, the name board at the pen's bottom edge is an
      // obstacle they walk around (never over), axis-separated movement so
      // fences/board slide instead of wedging, and a stuck dog abandons its
      // goal and picks a new one. Nathaniel nearby still draws them to the
      // fence to bark.
      for (const dg of this.dogs) {
        dg.wag += dt * 14;
        if (dg.bubbleT > 0) dg.bubbleT -= dt;
        if (dg.barkCd > 0) dg.barkCd -= dt;
        if (dg.state !== 'pen') { // v2.0.21: released — roam/patrol/hunt
          this._updateFreeDog(dg, dt);
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        }
        const pen = dg.pen;
        const board = penGateOf(pen).board; // v2.0.23: name board in the SW corner, gate lane clear
        const penFree = (x, y) => x > pen.x + 27 && x < pen.x + pen.w - 27 &&
          y > pen.y + 27 && y < pen.y + pen.h - 27 && !circRect(x, y, dg.r, board);
        const pickGoal = () => {
          for (let i = 0; i < 12; i++) {
            const gx = pen.x + 34 + Math.random() * (pen.w - 68);
            const gy = pen.y + 34 + Math.random() * (pen.h - 68);
            if (penFree(gx, gy) && Math.hypot(gx - dg.x, gy - dg.y) > 50) { dg.tx = gx; dg.ty = gy; return; }
          }
          dg.tx = pen.x + pen.w / 2; dg.ty = pen.y + 60;
        };
        const near = circRect(p.x, p.y, 120, pen);
        if (!near) { dg.anchorX = null; dg.anchorY = null; }
        if (near) {
          dg.idleT = 0;
          // v2.0.16: retarget only once Nathaniel has moved a real step
          // (34 px) from the last anchor — a slow shuffle along the fence
          // no longer drags the dog's goal (and facing) back and forth.
          if (dg.anchorX == null || Math.hypot(p.x - dg.anchorX, p.y - dg.anchorY) > 34) {
            dg.anchorX = p.x; dg.anchorY = p.y;
            dg.tx = Math.max(pen.x + 28, Math.min(pen.x + pen.w - 28, p.x));
            dg.ty = Math.max(pen.y + 28, Math.min(pen.y + pen.h - 28, p.y));
            if (!penFree(dg.tx, dg.ty)) dg.ty = board.y - dg.r - 6; // wait beside the board, not on it
          }
        } else if (dg.idleT > 0) {
          dg.idleT -= dt;
          dg.moving = false; dg.curSp = 0;
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        } else if (Math.hypot(dg.tx - dg.x, dg.ty - dg.y) < 6) {
          dg.idleT = 1.2 + Math.random() * 3.2; // sniff, sit, look around
          pickGoal();
          dg.moving = false; dg.curSp = 0;
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        }
        const dx = dg.tx - dg.x, dy = dg.ty - dg.y, d = Math.hypot(dx, dy);
        if (d > 3) {
          // v2.0.22: same steering as outside — heading/speed inertia,
          // whiskers around the name board and fences, easing in as the
          // goal nears instead of axis-sliding along the fence line.
          const sp = near ? 140 : 55;
          steer(dg, Math.atan2(dy, dx), Math.min(sp, 34 + d * 1.35), dt, dg.r, penFree,
            { turn: near ? 2.9 : 2.1, accel: 520, look: 58 });
          faceHeading(dg, dt, 0.16);
          dg.walk += dt * (3.5 + dg.curSp * 0.09);
          if (!near && dg.curSp < 9 && d > 26) {
            dg.stuckT = (dg.stuckT || 0) + dt;
            if (dg.stuckT > 0.7) { dg.stuckT = 0; dg.gaveUp = (dg.gaveUp || 0) + 1; pickGoal(); }
          } else dg.stuckT = 0;
        } else {
          dg.moving = false; dg.curSp = 0;
          if (near) {
            this._dogFace(dg, p.x - dg.x, p.y - dg.y, dt);
            dg.ang = wrapAng(turnToward(dg.ang, Math.atan2(p.y - dg.y, p.x - dg.x), 2.2 * dt));
          }
        }
        if (dg.wagBoost > 0) dg.wagBoost -= dt;
        if (near && dg.barkCd <= 0) { dg.barkCd = 4.5; dg.bubbleT = 1.9; this._bark(dg); }
      }

      // Boars (v2.0.22 steering): heading + speed carry inertia and the
      // escape heading is committed — it rotates toward "away from the
      // dog" at a limited rate and coasts after the dog drops back, so
      // a fleeing boar curves away in one natural arc instead of
      // snapping right-left-up-down every frame. Wander turns are
      // gradual too, and the forest road is kept with a soft pull
      // toward its centre instead of instant mirror reflections.
      for (const b of this.boars) {
        if (!b.alive) { b.respawn -= dt; if (b.respawn <= 0) Object.assign(b, this._newBoar(b.id)); continue; }
        if (b.trapped > 0) { b.moving = false; b.curSp = 0; b.trapped -= dt; if (b.trapped <= 0) { this._defeat(b, '+1 BOAR! 🪤'); } continue; }
        const dpx = p.x - b.x, dpy = p.y - b.y, dp = Math.hypot(dpx, dpy);
        // v2.0.21: a released dog on its tail — the boar bolts from the
        // dog and leaves Nathaniel alone (he is safe behind his dogs).
        let hunter = null, hd = 215;
        for (const dg of this.dogs) {
          if (dg.state === 'pen' || dg.state === 'exiting') continue;
          const d = Math.hypot(dg.x - b.x, dg.y - b.y);
          if (d < hd) { hd = d; hunter = dg; }
        }
        if (b.retreatT > 0) b.retreatT -= dt;
        let desired = b.wanderAng, sp = 58, turn = 1.7;
        if (hunter) {
          const rawAway = Math.atan2(b.y - hunter.y, b.x - hunter.x);
          // Hysteresis: the committed escape line swings toward the new
          // away-direction at max ~83°/s, never in one frame.
          b.fleeAng = b.fleeT > 0
            ? wrapAng(turnToward(b.fleeAng, rawAway, 1.45 * dt))
            : rawAway;
          b.fleeT = 0.65;
          desired = b.fleeAng; sp = 140; turn = 2.75;
        } else if (b.retreatT > 0) {
          desired = b.fleeAng; sp = 158; turn = 2.6; // bitten / bounced off Nathaniel
          if (b.fleeT > 0) b.fleeT -= dt;
        } else if (b.fleeT > 0) {
          b.fleeT -= dt; // coast out of the escape, easing down — no snap back
          desired = b.fleeAng; sp = 96; turn = 2.2;
        } else if (!this.fleeing && dp < 250) {
          desired = Math.atan2(dpy, dpx); sp = 112; turn = 2.25; // charge Nathaniel, turning like a boar
        } else {
          b.t -= dt;
          if (b.t <= 0) { // new wander heading: a turn, never a reversal snap
            b.wanderAng = wrapAng(b.wanderAng + (Math.random() - 0.5) * 2.0);
            b.t = 1.4 + Math.random() * 2.2;
          }
          b.wanderAng = wrapAng(b.wanderAng + Math.sin(this.time * 0.65 + b.id * 1.7) * 0.22 * dt);
          // Soft road-keeping: blend a pull back to the road centre /
          // middle into the desired direction as the edges near.
          let vx = Math.cos(b.wanderAng), vy = Math.sin(b.wanderAng);
          const ox = b.x - RC.x, oy = b.y - RC.y;
          const al = ox * RU.x + oy * RU.y, pe = ox * RN.x + oy * RN.y;
          if (Math.abs(pe) > 30) { const k = Math.min(1, (Math.abs(pe) - 30) / 48) * 1.5; vx += -Math.sign(pe) * RN.x * k; vy += -Math.sign(pe) * RN.y * k; }
          if (Math.abs(al) > 212) { const k = Math.min(1, (Math.abs(al) - 212) / 55) * 1.6; vx += -Math.sign(al) * RU.x * k; vy += -Math.sign(al) * RU.y * k; }
          desired = Math.atan2(vy, vx); sp = 58; turn = 1.7;
        }
        steer(b, desired, sp, dt, 16, (x, y, r) => y >= 40 && free(x, y, r),
          { turn, accel: 500, look: sp > 100 ? 104 : 72 });
        faceHeading(b, dt, 0.18);
        b.walk = (b.walk || 0) + dt * (2 + (b.curSp || 0) * 0.14);
        b.facing = Math.cos(b.ang) < 0 ? -1 : 1;
        for (const tr of this.traps) {
          if (!tr.shut && Math.hypot(tr.x - b.x, tr.y - b.y) < 24) {
            tr.shut = true; b.trapped = 1.6; b.x = tr.x; b.y = tr.y - 4;
            this._snap(); this.stars(tr.x, tr.y, '#dfe8ff', 14);
            this.float(tr.x, tr.y - 34, 'SNAP! 🪤🐗', '#ffffff');
            this.say('Gotcha, boar! Haha!');
          }
        }
        if (!this.fleeing && !b.trapped && !hunter && dp < 30 && this.invuln <= 0) { // v2.0.21: dogs keep him safe
          this.energy = Math.max(0, this.energy - 18);
          this.invuln = 0.9;
          // v2.0.22: bounce off along a committed retreat heading with
          // a speed burst — the body curves away, no instant reversal.
          b.fleeAng = Math.atan2(b.y - p.y, b.x - p.x);
          b.fleeT = 0.6; b.retreatT = 0.6;
          b.curSp = Math.max(b.curSp || 0, 175);
          this.float(p.x, p.y - 40, '-18% ⚡', '#ff8a8a');
          if (this.energy <= 30) this._startFlee();
        }
      }
      // v2.0.7: boars are solid too — Nathaniel never walks over an animal
      for (const b of this.boars) {
        if (!b.alive || b.trapped) continue;
        let dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy);
        if (d < 31) {
          if (d < 0.01) { dx = 1; dy = 0.35; d = Math.hypot(dx, dy); }
          const push = (31 - d) * Math.min(1, dt * 10) + 0.4;
          move(b, dx / d * push * 0.7, dy / d * push * 0.7, 16);
          move(p, -dx / d * push * 0.3, -dy / d * push * 0.3, p.r, true); // v2.0.18: shoved onto the ice is fine
        }
      }
      for (let i = 0; i < this.boars.length; i++) for (let j = i + 1; j < this.boars.length; j++) {
        const a = this.boars[i], b = this.boars[j];
        if (!a.alive || !b.alive || a.trapped || b.trapped) continue;
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < 32) {
          if (d < 0.01) { dx = 1; dy = 0.35; d = Math.hypot(dx, dy); }
          const push = (32 - d) * 0.5 * Math.min(1, dt * 10) + 0.3;
          move(a, -dx / d * push, -dy / d * push, 16);
          move(b, dx / d * push, dy / d * push, 16);
        }
      }
      for (const tr of this.traps) if (tr.shut) tr.t += dt;

      for (const f of this.fallenLaundry || []) {
        if (f.landed) continue;
        f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
        if (f.y >= f.groundY) { f.y = f.groundY; f.landed = true; this.stars(f.x, f.y + 8, '#ffffff', 5); }
      }
      for (let i = this.fx.length - 1; i >= 0; i--) { const f = this.fx[i]; f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 400 * dt; if (f.life <= 0) this.fx.splice(i, 1); }
      // v2.0.19: snow chunks arc, land on the snow and melt away
      for (let i = (this.snowChunks || []).length - 1; i >= 0; i--) { const c = this.snowChunks[i];
        c.life -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 520 * dt;
        if (c.y >= c.groundY) { c.y = c.groundY; c.vy = 0; c.vx *= 0.6; c.life -= dt * 1.6; }
        if (c.life <= 0) this.snowChunks.splice(i, 1); }
      for (let i = this.texts.length - 1; i >= 0; i--) { const t = this.texts[i]; t.life -= dt; t.y -= 30 * dt; if (t.life <= 0) this.texts.splice(i, 1); }
      for (let i = this.prints.length - 1; i >= 0; i--) { this.prints[i].life -= dt; if (this.prints[i].life <= 0) this.prints.splice(i, 1); }
      if (this.prints.length > 120) this.prints.shift();
      for (let i = (this.iceTrails || []).length - 1; i >= 0; i--) { this.iceTrails[i].life -= dt; if (this.iceTrails[i].life <= 0) this.iceTrails.splice(i, 1); }
      if (this.iceTrails && this.iceTrails.length > 90) this.iceTrails.shift();
      for (const f of this.flakes) { f.y += f.v * dt; f.x += Math.sin(this.time + f.y * 0.02) * 10 * dt; if (f.y > H) { f.y = FIELD.top - 5; f.x = Math.random() * W; } }

      // Camera follows Nathaniel (also during the run home)
      const k = Math.min(1, dt * (this.fleeing ? 8 : 6));
      if (!this.camFrozen) { this.cam.x += (p.x - this.cam.x) * k; this.cam.y += (p.y - this.cam.y) * k; }
    }
    _startFlee() {
      this.fleeing = true;
      if (this.p) { this.p.fallT = 0; this.p.getupT = 0; } // v2.0.20: up and running home
      if (this.hasSword) { this.hasSword = false; this.sword = { x: this.p.x + 18, y: this.p.y + 14, onGround: true }; }
      this.say('Whoa! Run home!');
      const p = this.p, pts = [];
      if (this.insideBarn()) pts.push({ x: 1252, y: BARN_DOOR.y }); // v2.0.16: out the barn door first
      else if (this.insideShed()) pts.push({ x: 1246, y: 765 });     // v2.0.16: out the shed's open side
      // v2.0.21: from the field, home is through the gate behind the
      // snowmen, down the open snow between the pens, then west.
      if (p.y < GATE.y) pts.push({ x: GATE.cx, y: -70 }, { x: GATE.cx, y: 90 }, { x: 1110, y: 320 }, { x: 905, y: 560 }, { x: 585, y: 600 });
      else if (penAt(p.x, p.y)) { // v2.0.23: run home out of the pen gate (he throws it open)
        const pen = penAt(p.x, p.y), g = penGateOf(pen);
        if (g) g.open = true;
        const dg = this.dogs.find((d) => d.pen === pen);
        if (dg) dg.gateOpen = true;
        pts.push({ x: penCx(pen), y: pen.y + pen.h - 40 }, { x: penCx(pen), y: pen.y + pen.h + 52 },
          { x: 1110, y: 320 }, { x: 905, y: 560 }, { x: 585, y: 600 });
      }
      else if (p.x > 900 && p.y < 300) pts.push({ x: 1110, y: 320 }, { x: 905, y: 560 }, { x: 585, y: 600 }); // snowmen plaza
      else if (p.x > 900) pts.push({ x: 1240, y: 600 }, { x: 585, y: 600 }); // east/barn side: northern lane, never through the porch rails
      else if (p.x < 500 && p.y > 860) pts.push({ x: 560, y: 900 }); // laundry side: around the fence divider first
      // v2.0.15: run in ONLY through the west opening of the porch
      // balustrade, across the porch and in through the door.
      pts.push({ x: 585, y: 804 }, { x: SPAWN.x, y: SPAWN.y }, { x: DOOR.x, y: DOOR.y + 4 });
      this.fleePts = pts;
    }

    // ---------- RENDER ----------
    render(ctx, vw, vh, zoom, view) {
      const t = this.time;
      // v2.0.9: full-screen yard; camera overscrolls past the plot edge into
      // the snowy padding outside the fence (view.pad*), so the HUD/controls
      // land on that snow instead of covering Nathaniel at any edge.
      // v2.0.21: world now spans FIELD.top..H — shift into the camera
      // helper's 0-based axis and back, so the field scrolls like the yard.
      const centreRaw = view && view.cameraCenter
        ? view.cameraCenter(this.cam.x, this.cam.y - FIELD.top, W, H - FIELD.top)
        : { x: this.cam.x, y: this.cam.y - FIELD.top, halfW: vw / zoom / 2, halfH: vh / zoom / 2 };
      const centre = { x: centreRaw.x, y: centreRaw.y + FIELD.top, halfW: centreRaw.halfW, halfH: centreRaw.halfH };
      const cx = centre.x, cy = centre.y;
      ctx.save();
      ctx.translate(vw / 2, vh / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);

      // snowy padding outside the plot, then the yard itself
      if (view && view.drawExteriorSnow) {
        view.drawExteriorSnow(cx - centre.halfW, cy - centre.halfH, cx + centre.halfW, cy + centre.halfH,
          W, H, '#cfdfef', 'rgba(140, 175, 215, 0.4)');
      }
      // v2.0.21: public field north of the fence — trampled snow, the
      // forest floor band behind the rink, then the yard itself.
      ctx.fillStyle = '#e6eff9';
      ctx.fillRect(FIELD.x, FIELD.top, FIELD.right - FIELD.x, FIELD.bottom - FIELD.top);
      ctx.fillStyle = '#cfdfec'; // forest shade band behind the rink
      ctx.fillRect(FIELD.x, FIELD.top, FIELD.right - FIELD.x, 168);
      ctx.fillStyle = 'rgba(170,195,225,0.4)';
      for (let i = 0; i < 46; i++) {
        const fx = FIELD.x + ((i * 173) % (FIELD.right - FIELD.x - 60)) + 30;
        const fy = FIELD.top + ((i * 211) % 760) + 24;
        ctx.beginPath(); ctx.ellipse(fx, fy, 42, 10, 0, 0, 7); ctx.fill();
      }
      // trampled path: gate -> stalls -> rink, and along the stalls
      ctx.fillStyle = 'rgba(205,190,165,0.55)';
      ctx.beginPath(); ctx.ellipse(GATE.cx, -62, 46, 84, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(1043, -26, 360, 26, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(120,140,170,0.4)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath(); ctx.ellipse(GATE.cx - 12 + (i % 2) * 24, 6 - i * 17, 5, 3, 0, 0, 7); ctx.fill();
      }
      // snow ground (yard)
      ctx.fillStyle = '#eef4fb'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(180,200,225,0.35)';
      for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse((i * 137) % W, (i * 251) % H, 40, 10, 0, 0, 7); ctx.fill(); }
      // plot fence — north side has the gate gap behind the snowmen
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(14, H - 14); ctx.lineTo(14, 14); ctx.lineTo(GATE.x0, 14);
      ctx.moveTo(GATE.x1, 14); ctx.lineTo(W - 14, 14); ctx.lineTo(W - 14, H - 14); ctx.lineTo(14, H - 14);
      ctx.stroke();
      this._fieldFence(ctx, t);
      // diagonal forest road into the top-left corner (pines drawn along BOTH edges)
      ctx.save(); ctx.translate(RC.x, RC.y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#9c8b74'; ctx.fillRect(-440, -ROAD_HALF, 880, 2 * ROAD_HALF); // v2.0.7: gravel (szuter), no markings
      for (let i = 0; i < 260; i++) { const gx = -440 + ((i * 97) % 880), gy = -ROAD_HALF + 4 + ((i * 53) % (2 * ROAD_HALF - 8));
        ctx.fillStyle = i % 3 === 0 ? '#7a6b58' : (i % 3 === 1 ? '#b5a68f' : '#6d6253'); ctx.beginPath(); ctx.arc(gx, gy, 1.5 + (i % 3), 0, 7); ctx.fill(); }
      ctx.restore();
      // v2.0.7: curved gravel driveway: diagonal road end -> sweeps past Audi -> porch, with a branch up to the barn
      const drive = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // v2.0.14: driveway sweeps in from the left to the porch; branch east up to the barn
        ctx.beginPath(); ctx.moveTo(560, 560); ctx.bezierCurveTo(580, 680, 620, 770, 700, 788); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(800, 786); ctx.bezierCurveTo(950, 700, 1240, 688, 1284, 600); ctx.stroke(); }; // v2.0.16: branch sweeps NORTH of the hammock corner
      drive(2 * ROAD_HALF, '#9c8b74'); // v2.0.7: no snow border, same width/tone as boar road
      for (let i = 0; i < 160; i++) { const t = (i * 0.618) % 1, u = 1 - t;
        const gx = u*u*u*560 + 3*u*u*t*580 + 3*u*t*t*620 + t*t*t*700 + ((i * 37) % 60) - 30, gy = u*u*u*560 + 3*u*u*t*680 + 3*u*t*t*770 + t*t*t*788 + ((i * 53) % 50) - 25;
        ctx.fillStyle = i % 3 === 0 ? '#7a6b58' : (i % 3 === 1 ? '#b5a68f' : '#6d6253'); ctx.beginPath(); ctx.arc(gx, gy, 1.5 + (i % 3), 0, 7); ctx.fill(); }
      // short fence divider left of DOM + clotheslines just past it
      ctx.fillStyle = '#7a5230'; ctx.fillRect(290, 846, 210, 5);
      for (let fx = 290; fx <= 500; fx += 30) ctx.fillRect(fx - 2, 838, 5, 20);
      ctx.fillStyle = '#fff'; ctx.fillRect(290, 843, 210, 3);
      const lines = this.laundry || CLOTHESLINES;
      for (const line of lines) {
        const ang = Math.atan2(line.y2 - line.y1, line.x2 - line.x1);
        // posts follow the diagonal: each end at its own height
        ctx.fillStyle = '#6b4a2b';
        ctx.fillRect(line.x1 - 3, line.y1 - 4, 6, 56);
        ctx.fillRect(line.x2 - 3, line.y2 - 4, 6, 56);
        ctx.fillStyle = '#fff';
        ctx.fillRect(line.x1 - 4, line.y1 - 7, 8, 4);
        ctx.fillRect(line.x2 - 4, line.y2 - 7, 8, 4);
        // sagging diagonal rope
        ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.quadraticCurveTo((line.x1 + line.x2) / 2, (line.y1 + line.y2) / 2 + 13, line.x2, line.y2);
        ctx.stroke();
        line.items.forEach((it, k) => {
          const pos = laundryItemPos(line, k);
          const x = pos.x, y = pos.y;
          if (it.cut) { // v2.0.14: pegs + ragged remnant left on the line
            ctx.save(); ctx.translate(x, y); ctx.rotate(ang * 0.85);
            ctx.fillStyle = it.c;
            ctx.beginPath();
            ctx.moveTo(-it.w / 2, 0); ctx.lineTo(it.w / 2, 0); ctx.lineTo(it.w / 2 - 4, 7);
            ctx.lineTo(2, 3); ctx.lineTo(-4, 9); ctx.lineTo(-it.w / 2 + 3, 5);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#8a6a3a';
            ctx.fillRect(-it.w / 2 + 2, -4, 3, 6); ctx.fillRect(it.w / 2 - 5, -4, 3, 6);
            ctx.restore();
            return;
          }
          const sway = Math.sin(t * 2 + k * 1.3 + line.y1) * 0.045;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang * 0.85 + sway); // top edge follows the diagonal, hangs naturally
          ctx.fillStyle = it.c;
          if (it.kind === 'shirt') {
            ctx.fillRect(-it.w / 2, 0, it.w, it.h);
            ctx.fillRect(-it.w / 2 - 7, 2, 8, 13); ctx.fillRect(it.w / 2 - 1, 2, 8, 13); // sleeves
          } else if (it.kind === 'pants') {
            ctx.fillRect(-it.w / 2, 0, it.w, 9);
            ctx.fillRect(-it.w / 2, 9, it.w / 2 - 2, it.h - 9);
            ctx.fillRect(2, 9, it.w / 2 - 2, it.h - 9); // two legs
          } else if (it.kind === 'dress') {
            ctx.beginPath();
            ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(it.w / 2, it.h); ctx.lineTo(-it.w / 2, it.h);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-it.w / 2 + 3, it.h - 6, it.w - 6, 3);
          } else if (it.kind === 'sheet') {
            ctx.fillRect(-it.w / 2, 0, it.w, it.h);
            ctx.fillStyle = it.c2; ctx.fillRect(-it.w / 2, it.h - 7, it.w, 4);
          } else if (it.kind === 'socks') {
            ctx.fillRect(-9, 0, 7, it.h); ctx.fillRect(-9, it.h - 5, 11, 5);
            ctx.fillRect(3, 0, 7, it.h - 3); ctx.fillRect(3, it.h - 8, 11, 5);
          } else { // towel with stripes
            ctx.fillRect(-it.w / 2, 0, it.w, it.h);
            ctx.fillStyle = it.c2;
            ctx.fillRect(-it.w / 2, 5, it.w, 4); ctx.fillRect(-it.w / 2, it.h - 8, it.w, 4);
          }
          ctx.fillStyle = '#8a6a3a'; // pegs
          ctx.fillRect(-it.w / 2 + 2, -4, 3, 6); ctx.fillRect(it.w / 2 - 5, -4, 3, 6);
          ctx.restore();
        });
      }
      // v2.0.15: no "CLOTHESLINES" sign — you can see they're clothes.
      // v2.0.14: cut laundry tumbling down / crumpled on the snow
      for (const f of this.fallenLaundry || []) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.landed ? f.rot * 0.15 : f.rot);
        if (f.landed) { ctx.fillStyle = 'rgba(120,140,170,0.35)'; ctx.beginPath(); ctx.ellipse(0, f.it.h * 0.32, f.it.w * 0.62, 6, 0, 0, 7); ctx.fill(); }
        ctx.fillStyle = f.it.c;
        const squash = f.landed ? 0.45 : 1;
        ctx.fillRect(-f.it.w / 2, 0, f.it.w, f.it.h * squash);
        if (f.it.c2) { ctx.fillStyle = f.it.c2; ctx.fillRect(-f.it.w / 2, f.it.h * squash - 5, f.it.w, 3); }
        ctx.restore();
      }
      for (const pn of PINES) this._pine(ctx, pn.x, pn.y);
      // footprints
      for (const f of this.prints) { ctx.fillStyle = 'rgba(120,140,170,' + Math.min(0.4, f.life / 6) + ')'; ctx.beginPath(); ctx.ellipse(f.x, f.y, 4, 2.5, 0, 0, 7); ctx.fill(); }
      // frozen round pool
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(POOL.x, POOL.y, POOL.r + 12, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(POOL.x - 30, POOL.y - 30, 10, POOL.x, POOL.y, POOL.r);
      g.addColorStop(0, '#e6fbff'); g.addColorStop(1, '#7cc4e8'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(POOL.x, POOL.y, POOL.r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(POOL.x - 50, POOL.y - 20); ctx.lineTo(POOL.x + 10, POOL.y - 55); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.4 * Math.sin(t * 3)) + ')'; ctx.beginPath(); ctx.arc(POOL.x + 30, POOL.y - 40, 4, 0, 7); ctx.fill();
      // v2.0.18: ice cracks + Nathaniel's fading skate trails on the pool
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
      for (const cr of [[-58, 34, -20, 12, 14, 26], [36, 52, 52, 22, 74, 30], [-16, -66, 2, -40, -8, -14]]) {
        ctx.beginPath(); ctx.moveTo(POOL.x + cr[0], POOL.y + cr[1]); ctx.lineTo(POOL.x + cr[2], POOL.y + cr[3]); ctx.lineTo(POOL.x + cr[4], POOL.y + cr[5]); ctx.stroke();
      }
      for (const tr of (this.iceTrails || [])) {
        ctx.save(); ctx.translate(tr.x, tr.y); ctx.rotate(tr.ang);
        ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.75, tr.life / 2.6 * 0.75) + ')';
        ctx.beginPath(); ctx.ellipse(0, -4, 11, 2.2, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, 4, 11, 2.2, 0, 0, 7); ctx.fill();
        ctx.restore();
      }
      // v2.0.21: the big public rink on the field — snowy rim, glassy
      // blue ice, cracks and skate scratches. Forest behind it.
      for (const pn of FOREST_PINES) this._pine(ctx, pn.x, pn.y);
      ctx.beginPath();
      ICE_FIELD.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
      ctx.closePath();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.stroke();
      const ig = ctx.createLinearGradient(720, -620, 1400, -120);
      ig.addColorStop(0, '#e2f7ff'); ig.addColorStop(0.55, '#a8dcf5'); ig.addColorStop(1, '#74bde6');
      ctx.fillStyle = ig; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
      for (const cr of [[830, -470, 905, -440, 960, -462], [1150, -380, 1225, -350, 1280, -372], [920, -230, 990, -208, 1050, -226], [1060, -540, 1120, -516, 1180, -534]]) {
        ctx.beginPath(); ctx.moveTo(cr[0], cr[1]); ctx.lineTo(cr[2], cr[3]); ctx.lineTo(cr[4], cr[5]); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 16; i++) {
        const sx = 800 + ((i * 97) % 520), sy = -540 + ((i * 61) % 360);
        if (!onIceField(sx, sy)) continue;
        ctx.beginPath(); ctx.arc(sx, sy, 18 + (i % 3) * 9, 0.3, 2.4); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,' + (0.45 + 0.35 * Math.sin(t * 3.4)) + ')';
      ctx.beginPath(); ctx.arc(1210, -470, 4, 0, 7); ctx.arc(880, -320, 3.2, 0, 7); ctx.arc(1040, -180, 3, 0, 7); ctx.fill();
      // lamps + benches around the rink, mushroom sign + patch
      for (const [lx, ly] of [[688, -190], [1412, -205], [700, -545], [1400, -540]]) this._lamp(ctx, lx, ly, t);
      for (const [bx, by] of [[652, -368], [1448, -410]]) this._bench(ctx, bx, by);
      for (const m of this.mushrooms || []) if (!m.picked) this._mushroom(ctx, m, t);
      // DOM along the bottom: snowy roof + front wall band facing the yard
      const hs = SOLIDS[0];
      ctx.fillStyle = '#6d4034'; ctx.fillRect(hs.x, hs.y, hs.w, hs.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2;
      for (let ry = hs.y + 86; ry < hs.y + hs.h; ry += 24) { ctx.beginPath(); ctx.moveTo(hs.x, ry); ctx.lineTo(hs.x + hs.w, ry); ctx.stroke(); }
      ctx.fillStyle = '#f4f8ff';
      for (const [sx, sy, sw, sh] of [[520, 930, 200, 40], [780, 960, 260, 50], [560, 1030, 300, 40], [1000, 1040, 200, 36], [1060, 930, 120, 30]]) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(sx, sy, sw, sh, 16); else ctx.rect(sx, sy, sw, sh); ctx.fill(); }
      ctx.fillStyle = '#d28a62'; ctx.fillRect(hs.x, hs.y, hs.w, 66);               // wall facing the yard
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(hs.x, hs.y + 66, hs.w, 6);  // eave shadow
      ctx.fillStyle = '#fff'; ctx.fillRect(hs.x - 4, hs.y - 5, hs.w + 8, 7);       // snow along the wall base
      for (const wx of [545, 830, 950, 1070]) { // v2.0.14: windows clear of the left-of-centre door (x:730)
        ctx.fillStyle = '#4a2a15'; ctx.fillRect(wx - 3, hs.y + 12, 58, 40);
        ctx.fillStyle = 'rgba(255,226,140,' + (0.85 + 0.1 * Math.sin(t * 2 + wx)) + ')'; ctx.fillRect(wx, hs.y + 15, 52, 34);
        ctx.fillStyle = '#4a2a15'; ctx.fillRect(wx + 24, hs.y + 15, 4, 34); ctx.fillRect(wx, hs.y + 30, 52, 3);
        ctx.fillStyle = '#fff'; ctx.fillRect(wx - 4, hs.y + 52, 60, 4);
      }
      // v2.0.14: flat porch LEFT of centre on DOM, same level as the house,
      // no steps; Audi parked just north-west of it, exit only to the left.
      // v2.0.15: drawn balustrades match the PORCH_RAILS solids exactly —
      // north + east walls, two west stubs, one west opening. No fake exit.
      const px0 = PORCH.x, py0 = PORCH.y, pw = PORCH.w, ph = PORCH.h;
      ctx.fillStyle = '#c8a070'; ctx.fillRect(px0, py0, pw, ph);
      ctx.strokeStyle = 'rgba(90,60,30,0.35)'; ctx.lineWidth = 1.5;
      for (let ix = px0 + 16; ix < px0 + pw; ix += 16) { ctx.beginPath(); ctx.moveTo(ix, py0); ctx.lineTo(ix, py0 + ph); ctx.stroke(); }
      const rail = (rx, ry, rw, rh, vertical) => {
        ctx.fillStyle = '#8a5a2e'; ctx.fillRect(rx, ry, rw, rh); // top rail body
        ctx.fillStyle = '#6e4326';
        if (vertical) { for (let by = ry + 4; by < ry + rh - 2; by += 9) ctx.fillRect(rx + 2, by, rw - 4, 3); }
        else { for (let bx = rx + 4; bx < rx + rw - 2; bx += 9) ctx.fillRect(bx, ry + 2, 3, rh - 4); }
        ctx.fillStyle = '#fff'; // snow sitting on the rail
        if (vertical) ctx.fillRect(rx - 1, ry, 4, rh); else ctx.fillRect(rx, ry - 2, rw, 4);
      };
      for (const r of PORCH_RAILS) rail(r.x, r.y, r.w, r.h, r.h > r.w);
      // v2.0.16: the widened west opening reads as THE entrance — warm
      // light spilling out, a pale threshold strip, gate posts with snowy
      // caps and a hanging lantern, footprints leading away to the left.
      const og = ctx.createLinearGradient(648, 0, 560, 0);
      og.addColorStop(0, 'rgba(255,214,130,0.5)'); og.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = og; ctx.fillRect(560, PORCH_OPENING.y + 4, 88, PORCH_OPENING.h - 8);
      ctx.fillStyle = '#e8cf9e'; ctx.fillRect(642, PORCH_OPENING.y, 22, PORCH_OPENING.h); // threshold
      ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.lineWidth = 1.5;
      for (let ty = PORCH_OPENING.y + 10; ty < PORCH_OPENING.y + PORCH_OPENING.h; ty += 11) {
        ctx.beginPath(); ctx.moveTo(643, ty); ctx.lineTo(663, ty); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(120,140,170,0.45)';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(624 - i * 22, 800 + (i % 2) * 14, 5, 3, 0, 0, 7); ctx.fill(); }
      for (const [postX, postY] of [[648, 756], [796, 756], [646, 762], [646, 838], [796, 836]]) {
        ctx.fillStyle = '#5e3a1b'; ctx.fillRect(postX, postY, 14, 14);
        ctx.fillStyle = '#fff'; ctx.fillRect(postX - 1, postY - 3, 16, 4); // snowy post cap
      }
      // lantern on the north gate post
      ctx.fillStyle = 'rgba(255,214,130,' + (0.4 + 0.12 * Math.sin(t * 3)) + ')';
      ctx.beginPath(); ctx.arc(653, 752, 16, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2a18'; ctx.fillRect(648, 744, 10, 13);
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(650, 747, 6, 7);
      ctx.fillStyle = 'rgba(90,60,30,0.8)'; ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⬅', 730, 790); // off the porch to the left
      this._door(ctx, DOOR.x, hs.y, t);
      // v2.0.16: hammock corner (secret star first, peeking from behind
      // the Christmas tree), then pens, barn and the unlabelled shed
      this._hammockCorner(ctx, t);
      this._pen(ctx, SOLIDS[2], 'Kajtek', this.dogs && this.dogs[0]);
      this._pen(ctx, SOLIDS[3], 'Shrek', this.dogs && this.dogs[1]);
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
      this._barn(ctx, BARN);
      this._shed(ctx, SHED);
      // bronze Audi (perpendicular to house)
      this._audi(ctx, SOLIDS[1]);
      // traps
      for (const tr of this.traps) this._trap(ctx, tr.x, tr.y, tr.shut);
      // sword on the snow
      if (this.sword.onGround) {
        ctx.save(); ctx.translate(this.sword.x, this.sword.y); ctx.rotate(0.5 + Math.sin(t * 2) * 0.05);
        this._swordShape(ctx); ctx.restore();
        ctx.fillStyle = 'rgba(255,232,102,' + (0.35 + 0.3 * Math.sin(t * 4)) + ')'; ctx.beginPath(); ctx.arc(this.sword.x, this.sword.y, 26, 0, 7); ctx.fill();
      }
      // entities depth sorted
      const ents = [];
      for (const sf of SNOW_FIGURES) ents.push({ y: sf.y, f: () => this._snowFigure(ctx, sf) }); // v2.0.19
      for (const s of STALLS) ents.push({ y: s.y + s.h, f: () => this._stall(ctx, s, t) }); // v2.0.21
      for (const par of PARENTS) ents.push({ y: par.y, f: () => this._parent(ctx, par, t) }); // v2.0.21
      // v2.0.22: mushroom sign in the depth layer (base y+24) so it
      // never paints over a character standing behind/near it, and a
      // character in front correctly overlaps its post.
      ents.push({ y: MUSHROOM_SIGN.y + 24, f: () => this._mushroomSign(ctx, t) });
      for (const d of this.dogs) ents.push({ y: d.y, f: () => this._dog(ctx, d) });
      for (const b of this.boars) if (b.alive) ents.push({ y: b.y, f: () => this._boar(ctx, b) });
      for (const k of this.iceKids || []) ents.push({ y: k.y, f: () => this._iceKid(ctx, k) }); // v2.0.21 field rink
      ents.push({ y: this.p.y, f: () => this._player(ctx) });
      ents.sort((a, b) => a.y - b.y).forEach((e) => e.f());
      // v2.0.19: flying / landed snow chunks from smashed figures
      for (const c of this.snowChunks || []) {
        ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.95, c.life) + ')';
        ctx.strokeStyle = 'rgba(150,180,215,' + Math.min(0.7, c.life) + ')'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill(); ctx.stroke();
      }
      for (const f of this.fx) { ctx.fillStyle = f.c; ctx.font = '14px sans-serif'; ctx.fillText('✦', f.x, f.y); }
      for (const tx of this.texts) { ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(tx.t, tx.x, tx.y); ctx.fillStyle = tx.c; ctx.fillText(tx.t, tx.x, tx.y); }
      if (this.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble) global.Characters.drawSpeechBubble(ctx, this.bubble, this.p.x, this.p.y - 52, 'normal');
      // snowfall
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (const f of this.flakes) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
      ctx.restore();

      // HUD: energy bar + traps + boars, under the main HUD. The top world
      // padding (view.padTop) is sized so this never covers Nathaniel.
      const padTop = view ? view.padTop : 165;
      const bw = Math.min(200, vw - 60), bx = (vw - bw) / 2, by = Math.max(88, padTop - 72);
      ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fillRect(bx - 5, by - 4, bw + 10, 26);
      const e = this.energy / 100;
      ctx.fillStyle = this.energy <= 30 ? '#ff5a5a' : this.energy <= 55 ? '#ffc83d' : '#5be37d';
      ctx.globalAlpha = 0.9; ctx.fillRect(bx, by, bw * e, 18); ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚡ ENERGY ' + Math.round(this.energy) + '%', vw / 2, by + 14);
      if (this.fleeing) { ctx.fillStyle = '#ffe866'; ctx.font = '900 17px sans-serif'; ctx.fillText('🏃 RUN HOME!', vw / 2, by + 40); }
      else { ctx.font = '900 13px sans-serif';
        ctx.fillText((this.hasSword ? '⚔️ ' : '') + '🪤 x' + this.trapsCarried + '   🐗 ' + this.kills +
          (this.laundryCut ? '   🧺✂️ ' + this.laundryCut : '') +
          (this.propsSmashed ? '   🌾 ' + this.propsSmashed : '') +
          (this.snowSmashed ? '   ☃️ ' + this.snowSmashed : '') +
          (this.speedBoostT > 0 ? '   🍬💨 ' + Math.ceil(this.speedBoostT) + 's' : '') +
          (this.warmT > 0 ? '   ☕🧣 ' + Math.ceil(this.warmT) + 's' : '') +
          (this.mushroomActive ? '   🍄 ' + this.mushroomPicked + '/3' : ''), vw / 2, by + 40); }
    }
    _door(ctx, cx, top, t) {
      // v2.0.7: the same oak door as inside: wooden frame cut into the wall, 2 panels, brass knob, doormat, warm porch lamp
      ctx.fillStyle = '#4a2a15'; ctx.fillRect(cx - 31, top - 2, 62, 68);
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(cx - 25, top + 2, 50, 64);
      ctx.strokeStyle = '#5e3a1b'; ctx.lineWidth = 2;
      ctx.strokeRect(cx - 19, top + 8, 38, 22); ctx.strokeRect(cx - 19, top + 35, 38, 24);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(cx - 24, top + 3, 4, 62);
      ctx.fillStyle = '#b8892c'; ctx.fillRect(cx + 12, top + 28, 6, 14);
      ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(cx + 15, top + 36, 3.8, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,130,' + (0.35 + 0.1 * Math.sin(t * 3)) + ')'; ctx.beginPath(); ctx.arc(cx + 46, top + 16, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(cx + 46, top + 16, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#6e4326'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(cx - 27, top - 20, 54, 16, 4); else ctx.rect(cx - 27, top - 20, 54, 16); ctx.fill();
      ctx.strokeStyle = '#c9a15a'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 23, top - 17, 46, 10);
      ctx.fillStyle = '#e6c27a'; ctx.font = '900 7px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('WELCOME', cx, top - 10);
    }
    _pine(ctx, x, y) {
      ctx.fillStyle = 'rgba(40,60,90,0.18)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 12, 18, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3c22'; ctx.fillRect(x - 3, y, 6, 12);
      for (const [ty, hw, hh] of [[-6, 21, 22], [-20, 16, 20], [-33, 11, 17]]) {
        ctx.fillStyle = '#1f6b3a'; ctx.beginPath(); ctx.moveTo(x, y + ty - hh); ctx.lineTo(x - hw, y + ty + 6); ctx.lineTo(x + hw, y + ty + 6); ctx.fill();
        ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.moveTo(x, y + ty - hh); ctx.lineTo(x - hw * 0.45, y + ty - hh * 0.45); ctx.lineTo(x + hw * 0.45, y + ty - hh * 0.45); ctx.fill();
        ctx.fillRect(x - hw + 3, y + ty + 3, hw * 2 - 6, 2.5);
      }
    }
    _pen(ctx, s, name, dg) {
      ctx.fillStyle = '#dfe7ef'; ctx.fillRect(s.x, s.y, s.w, s.h);
      const gx = penCx(s), gy = s.y + s.h;
      const gate = penGateOf(s);
      const open = !!(gate && gate.open); // v2.0.23: drawn from the real gate state
      // fence border: south side stops at the gate gap when open
      ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, gy); ctx.lineTo(s.x, s.y); ctx.lineTo(s.x + s.w, s.y); ctx.lineTo(s.x + s.w, gy);
      if (open) {
        ctx.moveTo(s.x, gy); ctx.lineTo(gx - 28, gy);
        ctx.moveTo(gx + 28, gy); ctx.lineTo(s.x + s.w, gy);
      } else { ctx.moveTo(s.x, gy); ctx.lineTo(s.x + s.w, gy); }
      ctx.stroke();
      ctx.lineWidth = 3;
      for (let x = s.x; x <= s.x + s.w; x += 22) {
        ctx.beginPath(); ctx.moveTo(x, s.y); ctx.lineTo(x, s.y + 8); ctx.stroke();
        if (!(open && x > gx - 30 && x < gx + 30)) { // no fence ticks across the open lane
          ctx.beginPath(); ctx.moveTo(x, gy - 8); ctx.lineTo(x, gy); ctx.stroke();
        }
      }
      // v2.0.21: gate in the south fence — shut with a latch while the
      // dog is penned, swung flat against the outside fence once open,
      // so the lane itself is visibly (and really) clear.
      if (open) {
        ctx.fillStyle = 'rgba(120,140,170,0.5)';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(gx - 8 + (i % 2) * 16, gy + 14 + i * 11, 4.5, 2.6, 0, 0, 7); ctx.fill(); }
        ctx.save(); ctx.translate(gx + 28, gy); ctx.rotate(0.24);
        ctx.fillStyle = '#a8763e'; ctx.fillRect(0, -5, 54, 10);
        ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2.5; ctx.strokeRect(0, -5, 54, 10);
        for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * 14, -5); ctx.lineTo(i * 14, 5); ctx.stroke(); }
        ctx.restore();
      } else {
        ctx.fillStyle = '#c8a070';
        ctx.fillRect(gx - 28, gy - 7, 56, 14);
        ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2.5;
        ctx.strokeRect(gx - 28, gy - 7, 56, 14);
        for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(gx - 28 + i * 14, gy - 7); ctx.lineTo(gx - 28 + i * 14, gy + 7); ctx.stroke(); }
        ctx.fillStyle = '#37474f'; ctx.fillRect(gx + 16, gy - 4, 9, 8); // latch
        ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(gx + 20, gy, 2.4, 0, 7); ctx.fill();
      }
      // v2.0.23: name board inside the south-west corner, clear of the gate
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(s.x + 12, gy - 26, 60, 18);
      ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2; ctx.strokeRect(s.x + 12, gy - 26, 60, 18);
      ctx.fillStyle = '#fff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(name.toUpperCase(), s.x + 42, gy - 13);
    }
    // v2.0.21: field fences (west/east) + the gate behind the snowmen,
    // swung open with posts and a snowy threshold.
    _fieldFence(ctx, t) {
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const fx of [FIELD.x, FIELD.right]) {
        ctx.beginPath(); ctx.moveTo(fx, FIELD.top + 6); ctx.lineTo(fx, FIELD.bottom); ctx.stroke();
        ctx.fillStyle = '#6b4a2b';
        for (let fy = FIELD.top + 20; fy < FIELD.bottom; fy += 58) ctx.fillRect(fx - 4, fy, 8, 16);
        ctx.fillStyle = '#fff';
        for (let fy = FIELD.top + 20; fy < FIELD.bottom; fy += 58) ctx.fillRect(fx - 5, fy - 3, 10, 4);
      }
      // gate posts + open gate door (into the field)
      for (const gx of [GATE.x0, GATE.x1]) {
        ctx.fillStyle = '#5e3a1b'; ctx.fillRect(gx - 7, GATE.y - 12, 14, 26);
        ctx.fillStyle = '#fff'; ctx.fillRect(gx - 8, GATE.y - 15, 16, 5);
      }
      ctx.save(); ctx.translate(GATE.x0 + 4, GATE.y); ctx.rotate(-0.72);
      ctx.fillStyle = '#a8763e'; ctx.fillRect(0, -6, GATE.x1 - GATE.x0 - 10, 12);
      ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2.5;
      ctx.strokeRect(0, -6, GATE.x1 - GATE.x0 - 10, 12);
      for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * 16, -6); ctx.lineTo(i * 16, 6); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,214,130,' + (0.35 + 0.12 * Math.sin(t * 3)) + ')';
      ctx.beginPath(); ctx.arc(GATE.x1, GATE.y - 22, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2a18'; ctx.fillRect(GATE.x1 - 5, GATE.y - 30, 10, 13);
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(GATE.x1 - 3, GATE.y - 27, 6, 7);
    }
    _lamp(ctx, x, y, t) {
      ctx.fillStyle = 'rgba(255,214,130,' + (0.3 + 0.1 * Math.sin(t * 2.6 + x)) + ')';
      ctx.beginPath(); ctx.arc(x, y - 44, 30, 0, 7); ctx.fill();
      ctx.fillStyle = '#37474f'; ctx.fillRect(x - 3, y - 42, 6, 46);
      ctx.fillStyle = '#26303a'; ctx.fillRect(x - 8, y - 56, 16, 16);
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 5, y - 53, 10, 10);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y - 57, 10, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(90,120,160,0.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 5, 13, 4.5, 0, 0, 7); ctx.fill();
    }
    _bench(ctx, x, y) {
      ctx.fillStyle = 'rgba(90,120,160,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 34, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(x - 32, y - 6, 64, 9); ctx.fillRect(x - 32, y + 6, 64, 7);
      ctx.fillStyle = '#6e4326'; ctx.fillRect(x - 26, y + 12, 7, 8); ctx.fillRect(x + 19, y + 12, 7, 8);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 32, y - 10, 64, 5);
    }
    // v2.0.21: food stall — striped awning with string lights, vendor
    // behind the counter, goods on show, menu board with price+effect.
    _stall(ctx, s, t) {
      const cx = s.x + s.w / 2;
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(cx + 4, s.y + s.h + 8, s.w * 0.56, 11, 0, 0, 7); ctx.fill();
      // booth body
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(s.x, s.y + 18, s.w, s.h - 18);
      ctx.strokeStyle = 'rgba(70,45,20,0.55)'; ctx.lineWidth = 2;
      for (let px = s.x + 16; px < s.x + s.w; px += 16) { ctx.beginPath(); ctx.moveTo(px, s.y + 20); ctx.lineTo(px, s.y + s.h); ctx.stroke(); }
      // vendor (head + shoulders over the counter, gentle bob)
      const bob = Math.sin(t * 2.2 + s.x) * 1.6;
      ctx.fillStyle = s.vendor.coat;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(cx - 17, s.y + 8 + bob, 34, 30, 9); ctx.fill(); }
      else ctx.fillRect(cx - 17, s.y + 8 + bob, 34, 30);
      ctx.fillStyle = '#fff'; ctx.fillRect(cx - 10, s.y + 16 + bob, 20, 18); // apron
      ctx.fillStyle = s.vendor.skin; ctx.beginPath(); ctx.arc(cx, s.y - 2 + bob, 12, 0, 7); ctx.fill();
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.arc(cx - 4, s.y - 3 + bob, 1.8, 0, 7); ctx.arc(cx + 4, s.y - 3 + bob, 1.8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8c5a3a'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(cx, s.y + 1 + bob, 4.4, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.fillStyle = s.vendor.hat;
      ctx.beginPath(); ctx.arc(cx, s.y - 7 + bob, 12.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 14, s.y - 9 + bob, 28, 4.5);
      // counter + goods
      ctx.fillStyle = '#a8763e'; ctx.fillRect(s.x - 5, s.y + 34, s.w + 10, 12);
      ctx.fillStyle = '#fff'; ctx.fillRect(s.x - 5, s.y + 32, s.w + 10, 4);
      ctx.font = '19px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(s.icon, s.x + 26, s.y + 31);
      ctx.fillText(s.icon, s.x + s.w - 26, s.y + 31);
      if (s.id === 'cocoa' || s.id === 'burger') { // steam curls
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        for (const sx of [s.x + 26, s.x + s.w - 26]) {
          ctx.beginPath();
          ctx.moveTo(sx, s.y + 12);
          ctx.quadraticCurveTo(sx + Math.sin(t * 3 + sx) * 4, s.y + 2, sx, s.y - 8);
          ctx.stroke();
        }
      }
      // striped awning + scalloped edge + string lights
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 ? s.awning2 : s.awning;
        const ax = s.x - 10 + i * ((s.w + 20) / 8);
        ctx.beginPath();
        ctx.moveTo(ax, s.y - 26); ctx.lineTo(ax + (s.w + 20) / 8, s.y - 26);
        ctx.lineTo(ax + (s.w + 20) / 8 + 5, s.y - 2); ctx.lineTo(ax - 5, s.y - 2);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(ax + (s.w + 20) / 16, s.y - 2, (s.w + 20) / 16, 0, Math.PI); ctx.fill();
      }
      ctx.fillStyle = '#fff'; ctx.fillRect(s.x - 10, s.y - 30, s.w + 20, 6); // snow on awning
      const bulbCols = ['#ff5a5a', '#f2c94c', '#36c5f0', '#5be37d', '#ff7ab8'];
      for (let i = 0; i < 9; i++) {
        const bx = s.x - 4 + i * ((s.w + 8) / 8);
        ctx.fillStyle = bulbCols[i % bulbCols.length];
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 4 + i * 1.4);
        ctx.beginPath(); ctx.arc(bx, s.y + 3, 3.4, 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      }
      // menu board: icon + price + effect (the only writing on a stall)
      ctx.fillStyle = '#3a2a18';
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(cx - 44, s.y + s.h - 24, 88, 22, 5); ctx.fill(); }
      else ctx.fillRect(cx - 44, s.y + s.h - 24, 88, 22);
      ctx.strokeStyle = '#c9a15a'; ctx.lineWidth = 1.6; ctx.strokeRect(cx - 42, s.y + s.h - 22, 84, 18);
      ctx.fillStyle = '#ffe9a8'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(s.icon + ' €' + s.price + '  ' + s.effect, cx, s.y + s.h - 8);
    }
    // v2.0.21: a parent at the rink edge — long coat, scarf, watching
    // the ice; mums with bun/ponytail, dads with beard.
    // v2.0.22: NOT all with the same mug any more — each parent has a
    // different prop/pose (par.prop): mug, phone, camera, hands in
    // pockets, shopping bag, waving at the kids.
    _parent(ctx, par, t) {
      const sway = Math.sin(t * 1.6 + par.x * 0.05) * 1.4;
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(par.x + 2, par.y + 24, 17, 6, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(par.x + sway, par.y);
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 6; ctx.lineCap = 'round'; // legs/boots
      ctx.beginPath(); ctx.moveTo(-5, 12); ctx.lineTo(-6, 24); ctx.moveTo(5, 12); ctx.lineTo(6, 24); ctx.stroke();
      ctx.fillStyle = par.coat; // long coat
      ctx.beginPath();
      ctx.moveTo(-13, -16); ctx.lineTo(13, -16); ctx.lineTo(16, 16); ctx.lineTo(-16, 16);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 15); ctx.stroke();
      // v2.0.22: arms + prop per parent (only ONE mug in the crowd)
      ctx.strokeStyle = par.coat; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const arm = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
      const hand = (x, y) => { ctx.fillStyle = par.skin; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill(); };
      if (par.prop === 'mug') {
        arm(-12, -10, -19, 6); hand(-19, 7);
        arm(12, -10, 20, -2); hand(20, -2);
        ctx.fillStyle = '#d9383a'; ctx.fillRect(17, -8, 8, 9); // the one mug
        ctx.fillStyle = '#fff'; ctx.fillRect(17, -10, 8, 3);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6; // steam
        ctx.beginPath(); ctx.moveTo(20, -13); ctx.quadraticCurveTo(18, -17, 21, -20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(24, -13); ctx.quadraticCurveTo(22, -17, 25, -20); ctx.stroke();
      } else if (par.prop === 'phone') {
        arm(-12, -10, -6, 2); arm(12, -10, 6, 2); // both hands up at the chest
        ctx.fillStyle = '#26303a'; ctx.fillRect(-5, -6, 10, 15); // phone
        ctx.fillStyle = '#bfe9ff'; ctx.fillRect(-3.5, -4.5, 7, 11); // lit screen
        hand(-6, 3); hand(6, 3);
      } else if (par.prop === 'camera') {
        arm(-12, -10, -8, -20); arm(12, -10, 8, -20); // camera raised to the face
        ctx.fillStyle = '#26303a'; ctx.fillRect(-9, -30, 18, 12);
        ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.arc(0, -24, 5, 0, 7); ctx.fill(); // lens
        ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.arc(-1.5, -25.5, 1.8, 0, 7); ctx.fill();
        hand(-8, -20); hand(8, -20);
        if (Math.sin(t * 0.9 + par.x) > 0.985) { // occasional flash
          ctx.fillStyle = 'rgba(255,255,220,0.9)';
          ctx.beginPath(); ctx.arc(6, -32, 6, 0, 7); ctx.fill();
        }
      } else if (par.prop === 'pockets') {
        arm(-12, -10, -8, 4); arm(12, -10, 8, 4); // hands buried in coat pockets
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(-5, 6); ctx.moveTo(12, 2); ctx.lineTo(5, 6); ctx.stroke();
        ctx.fillStyle = par.scarf; // spare mittens dangling on a string
        ctx.beginPath(); ctx.arc(-15, 12, 4, 0, 7); ctx.arc(15, 12, 4, 0, 7); ctx.fill();
      } else if (par.prop === 'bag') {
        arm(12, -10, 19, 4); hand(19, 5);
        arm(-12, -10, -18, -1); arm(-18, -1, -11, 4); hand(-11, 4); // hand on hip
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; // bag handles
        ctx.beginPath(); ctx.moveTo(15, 6); ctx.quadraticCurveTo(19, 0, 23, 6); ctx.stroke();
        ctx.fillStyle = '#e8b34b'; // shopping bag with groceries peeking out
        ctx.beginPath(); ctx.moveTo(12, 7); ctx.lineTo(27, 7); ctx.lineTo(25, 23); ctx.lineTo(14, 23); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#27ae60'; ctx.beginPath(); ctx.arc(17, 6, 3.6, 0, 7); ctx.fill();
        ctx.fillStyle = '#d9383a'; ctx.beginPath(); ctx.arc(23, 5, 3.2, 0, 7); ctx.fill();
      } else { // wave: one arm up, waving at the kids on the ice
        arm(-12, -10, -19, 6); hand(-19, 7);
        const wv = Math.sin(t * 6 + par.x * 0.1) * 5;
        arm(12, -10, 21 + wv, -24); hand(21 + wv, -25);
      }
      ctx.fillStyle = par.scarf; ctx.fillRect(-9, -20, 18, 6); ctx.fillRect(3, -15, 6, 13);
      ctx.fillStyle = par.skin; ctx.beginPath(); ctx.arc(0, -29, 11, 0, 7); ctx.fill(); // head
      if (par.style === 'mum') {
        ctx.fillStyle = par.hair;
        ctx.beginPath(); ctx.arc(0, -33, 11.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
        ctx.beginPath(); ctx.arc(9, -40, 5.5, 0, 7); ctx.fill(); // bun
        ctx.fillRect(-13, -32, 5, 16); ctx.fillRect(8, -32, 5, 16); // hair sides
      } else {
        ctx.fillStyle = par.hair;
        ctx.beginPath(); ctx.arc(0, -24, 9, Math.PI * 0.1, Math.PI * 0.9); ctx.fill(); // beard
      }
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.arc(-3.8, -30, 1.8, 0, 7); ctx.arc(3.8, -30, 1.8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8c5a3a'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(0, -25.5, 3.8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.fillStyle = par.hat; // bobble hat
      ctx.beginPath(); ctx.arc(0, -34, 12, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-12.5, -36, 25, 5);
      ctx.beginPath(); ctx.arc(0, -47, 4.6, 0, 7); ctx.fill();
      ctx.restore();
    }
    // v2.0.21: mushroom rules sign at the clearing mouth: a brown
    // thick-stem mushroom, x3 = €2. No words needed.
    // v2.0.23: deep-teal board (the old brown matched the cap exactly,
    // so only the pale stem showed) and the mushroom + text measured
    // as one composition and centred in the board — nothing sticks
    // out past either edge.
    _mushroomSign(ctx, t) {
      const { x, y } = MUSHROOM_SIGN;
      const b = MUSHROOM_SIGN_BOARD;
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 3, y - 6, 6, 30); // post
      ctx.fillStyle = b.bg;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 6); ctx.fill(); }
      else ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#0d2f24'; ctx.lineWidth = 2.5; ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(255,248,230,0.55)'; ctx.lineWidth = 1.4;
      ctx.strokeRect(b.x + 4, b.y + 4, b.w - 8, b.h - 8);
      ctx.fillStyle = '#fff'; ctx.fillRect(b.x, b.y - 4, b.w, 6); // snow on top
      // centred composition: mushroom (28 wide) + gap + measured text
      const label = '×3 = €2';
      let fontPx = 16;
      ctx.font = '900 ' + fontPx + 'px sans-serif';
      let textW = ctx.measureText(label).width;
      const maxTextW = b.w - 16 - 28 - 7;
      if (textW > maxTextW) { // shrink to fit, never overflow the board
        fontPx = Math.max(11, Math.floor(fontPx * maxTextW / textW));
        ctx.font = '900 ' + fontPx + 'px sans-serif';
        textW = ctx.measureText(label).width;
      }
      const totalW = 28 + 7 + textW;
      const startX = x - totalW / 2;
      this._mushroomShape(ctx, startX + 14, y - 13, 'borowik', 1.0, 0, true);
      ctx.fillStyle = '#fff8e6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, startX + 28 + 7 + textW / 2, y - 28);
      ctx.textBaseline = 'alphabetic';
    }
    _mushroomShape(ctx, x, y, kind, sc, sway, outline) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(sc, sc);
      const caps = {
        borowik: '#8a5a2e', muchomor: '#d9383a', purple: '#7d3ff2',
        green: '#27ae60', blue: '#2e7fd9', orange: '#e67e22', pale: '#e8dcc0',
      };
      // stem: thick and pale for the good borowik, thin for the rest
      ctx.fillStyle = kind === 'borowik' ? '#f3e2c2' : '#eef0ea';
      if (kind === 'borowik') {
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-8, -12, -4, -17);
        ctx.lineTo(4, -17); ctx.quadraticCurveTo(8, -12, 6, 0);
        ctx.closePath(); ctx.fill();
        if (outline) { ctx.strokeStyle = 'rgba(46,28,8,0.65)'; ctx.lineWidth = 1.3; ctx.stroke(); }
      } else ctx.fillRect(-2.6, -16, 5.2, 16);
      ctx.fillStyle = caps[kind] || '#8a5a2e'; // cap
      ctx.beginPath(); ctx.arc(0, -16, kind === 'borowik' ? 13 : 11, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(0, -10, kind === 'borowik' ? -13 : -11, -16);
      ctx.closePath(); ctx.fill();
      if (outline) { ctx.strokeStyle = 'rgba(46,28,8,0.65)'; ctx.lineWidth = 1.3; ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-4, -23, 5, 2.6, -0.5, 0, 7); ctx.fill();
      if (kind !== 'borowik') { // spots on the bad ones
        ctx.fillStyle = '#ffffff';
        for (const [sx, sy] of [[-5, -21], [3, -25], [6, -18], [-1, -18]]) {
          ctx.beginPath(); ctx.arc(sx, sy, 2.1, 0, 7); ctx.fill();
        }
      }
      ctx.restore();
    }
    _mushroom(ctx, m, t) {
      const pop = Math.max(0, Math.min(1, m.popT));
      if (pop <= 0) return;
      const sc = (0.9 + Math.sin(m.sway) * 0.12) * (0.4 + 0.6 * pop) *
        (1 + Math.sin(t * 2.4 + m.sway) * 0.03);
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(m.x + 2, m.y + 3, 13 * sc, 4.5 * sc, 0, 0, 7); ctx.fill();
      if (m.edible) { // a soft golden glint on the good ones
        ctx.fillStyle = 'rgba(255,232,102,' + (0.22 + 0.14 * Math.sin(t * 3.4 + m.sway)) + ')';
        ctx.beginPath(); ctx.arc(m.x, m.y - 14, 19, 0, 7); ctx.fill();
      }
      this._mushroomShape(ctx, m.x, m.y, m.kind, sc, Math.sin(t * 1.8 + m.sway) * 0.05);
    }
    // v2.0.19: snow figure drawing — snowman (carrot nose, scarf, stick
    // arms, coal eyes/buttons), snow bunny, snow bear, snow cat. Smashed
    // ones leave a lumpy snow pile with their bits in it.
    _snowFigure(ctx, sf) {
      const ball = (x, y, r) => {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.fillStyle = 'rgba(190,215,240,0.55)';
        ctx.beginPath(); ctx.ellipse(x + r * 0.35, y + r * 0.45, r * 0.55, r * 0.32, 0.5, 0, 7); ctx.fill();
      };
      const coal = (x, y, r) => { ctx.fillStyle = '#26303a'; ctx.beginPath(); ctx.arc(x, y, r || 2.2, 0, 7); ctx.fill(); };
      ctx.fillStyle = 'rgba(90,120,160,0.28)';
      ctx.beginPath(); ctx.ellipse(sf.x + 3, sf.y + sf.r * 0.55, sf.r * 1.05, sf.r * 0.34, 0, 0, 7); ctx.fill();
      if (!sf.alive) { // collapsed pile + leftover bits
        ball(sf.x - sf.r * 0.45, sf.y + 4, sf.r * 0.55);
        ball(sf.x + sf.r * 0.4, sf.y + 6, sf.r * 0.48);
        ball(sf.x, sf.y - 2, sf.r * 0.42);
        if (sf.kind === 'snowman') {
          ctx.fillStyle = '#e67e22'; // carrot lying in the pile
          ctx.beginPath(); ctx.moveTo(sf.x + 4, sf.y - 4); ctx.lineTo(sf.x + 22, sf.y + 2); ctx.lineTo(sf.x + 5, sf.y + 4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = sf.scarf; ctx.fillRect(sf.x - 16, sf.y + 6, 22, 6); // scarf remnant
        }
        coal(sf.x - 8, sf.y - 6); coal(sf.x + 10, sf.y + 8);
        return;
      }
      if (sf.kind === 'snowman') {
        ctx.strokeStyle = '#6e4a26'; ctx.lineWidth = 3; ctx.lineCap = 'round'; // stick arms
        ctx.beginPath(); ctx.moveTo(sf.x - 12, sf.y - 22); ctx.lineTo(sf.x - 30, sf.y - 36);
        ctx.moveTo(sf.x - 24, sf.y - 31); ctx.lineTo(sf.x - 27, sf.y - 40); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sf.x + 12, sf.y - 22); ctx.lineTo(sf.x + 30, sf.y - 34);
        ctx.moveTo(sf.x + 24, sf.y - 30); ctx.lineTo(sf.x + 30, sf.y - 39); ctx.stroke();
        ball(sf.x, sf.y, sf.r);                 // base
        ball(sf.x, sf.y - sf.r * 1.25, sf.r * 0.72); // belly
        ball(sf.x, sf.y - sf.r * 2.15, sf.r * 0.52); // head
        const hy = sf.y - sf.r * 2.15;
        coal(sf.x - 4.5, hy - 2); coal(sf.x + 4.5, hy - 2); // eyes
        ctx.fillStyle = '#e67e22'; // carrot nose
        ctx.beginPath(); ctx.moveTo(sf.x, hy + 1); ctx.lineTo(sf.x + 16, hy + 4); ctx.lineTo(sf.x, hy + 6); ctx.closePath(); ctx.fill();
        coal(sf.x - 5, hy + 9, 1.7); coal(sf.x, hy + 11, 1.7); coal(sf.x + 5, hy + 9, 1.7); // smile
        ctx.fillStyle = sf.scarf; // scarf + tail
        ctx.fillRect(sf.x - sf.r * 0.55, hy + sf.r * 0.42, sf.r * 1.1, 7);
        ctx.fillRect(sf.x + sf.r * 0.3, hy + sf.r * 0.42 + 6, 8, 16);
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(sf.x + sf.r * 0.3, hy + sf.r * 0.42 + 18, 8, 3);
        coal(sf.x, sf.y - sf.r * 1.35, 2.6); coal(sf.x, sf.y - sf.r * 1.05, 2.6); // buttons
        ctx.fillStyle = '#37474f'; // little hat
        ctx.fillRect(sf.x - 10, hy - sf.r * 0.52 - 3, 20, 5);
        ctx.fillRect(sf.x - 7, hy - sf.r * 0.52 - 13, 14, 11);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sf.x, hy - sf.r * 0.52 - 13, 7, 3, 0, 0, 7); ctx.fill();
      } else if (sf.kind === 'snowbunny') {
        ball(sf.x, sf.y, sf.r);                       // body
        ball(sf.x, sf.y - sf.r * 1.15, sf.r * 0.62);  // head
        const hy = sf.y - sf.r * 1.15;
        for (const s of [-1, 1]) { // long ears, pink inside
          ctx.save(); ctx.translate(sf.x + s * 6, hy - 8); ctx.rotate(s * 0.22);
          ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(0, -13, 5, 15, 0, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffb7cd'; ctx.beginPath(); ctx.ellipse(0, -12, 2.4, 10, 0, 0, 7); ctx.fill();
          ctx.restore();
        }
        coal(sf.x - 4, hy - 2); coal(sf.x + 4, hy - 2);
        ctx.fillStyle = '#ff7ab8'; ctx.beginPath(); ctx.arc(sf.x, hy + 3, 2.6, 0, 7); ctx.fill(); // nose
        ball(sf.x - sf.r * 0.85, sf.y + sf.r * 0.45, 7); ball(sf.x + sf.r * 0.85, sf.y + sf.r * 0.45, 7); // feet
      } else if (sf.kind === 'snowbear') {
        ball(sf.x, sf.y, sf.r);
        ball(sf.x, sf.y - sf.r * 1.2, sf.r * 0.66);
        const hy = sf.y - sf.r * 1.2;
        ball(sf.x - sf.r * 0.5, hy - sf.r * 0.5, 6.5); ball(sf.x + sf.r * 0.5, hy - sf.r * 0.5, 6.5); // round ears
        ctx.fillStyle = '#eaf3fc'; ctx.beginPath(); ctx.ellipse(sf.x, hy + 5, 7.5, 5.5, 0, 0, 7); ctx.fill(); // muzzle
        coal(sf.x - 5, hy - 3); coal(sf.x + 5, hy - 3); coal(sf.x, hy + 3, 3); // eyes + nose
        ball(sf.x - sf.r * 0.9, sf.y - 4, 8); ball(sf.x + sf.r * 0.9, sf.y - 4, 8); // paws
        ctx.fillStyle = '#d9383a'; ctx.fillRect(sf.x - sf.r * 0.6, hy + sf.r * 0.55, sf.r * 1.2, 6); // scarf
      } else { // snowcat
        ball(sf.x, sf.y, sf.r);
        ball(sf.x, sf.y - sf.r * 1.2, sf.r * 0.64);
        const hy = sf.y - sf.r * 1.2;
        for (const s of [-1, 1]) { // pointy ears
          ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(sf.x + s * 3, hy - 7); ctx.lineTo(sf.x + s * 10, hy - 18); ctx.lineTo(sf.x + s * 11, hy - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffb7cd';
          ctx.beginPath(); ctx.moveTo(sf.x + s * 6, hy - 8); ctx.lineTo(sf.x + s * 9.5, hy - 14); ctx.lineTo(sf.x + s * 10, hy - 6); ctx.closePath(); ctx.fill();
        }
        coal(sf.x - 4.5, hy - 1); coal(sf.x + 4.5, hy - 1);
        ctx.fillStyle = '#ff7ab8'; ctx.beginPath(); ctx.arc(sf.x, hy + 3.5, 2.3, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(90,110,140,0.7)'; ctx.lineWidth = 1.3; // whiskers
        for (const s of [-1, 1]) for (const dy of [-2, 2]) {
          ctx.beginPath(); ctx.moveTo(sf.x + s * 6, hy + 4 + dy * 0.5); ctx.lineTo(sf.x + s * 17, hy + 3 + dy); ctx.stroke();
        }
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; // tail curling up
        ctx.beginPath(); ctx.moveTo(sf.x + sf.r * 0.8, sf.y + 4);
        ctx.quadraticCurveTo(sf.x + sf.r + 14, sf.y - 6, sf.x + sf.r + 8, sf.y - 26); ctx.stroke();
        ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(sf.x + sf.r * 0.8, sf.y + 8);
        ctx.quadraticCurveTo(sf.x + sf.r + 14, sf.y - 2, sf.x + sf.r + 8, sf.y - 22); ctx.stroke();
      }
    }
    // v2.0.16: smashable prop drawing (hay bale / crate / barrel), plus the
    // straw-and-splinters pile it leaves behind.
    _prop(ctx, pr) {
      if (!pr.alive) {
        ctx.fillStyle = pr.kind === 'hay' ? 'rgba(232,200,90,0.75)' : 'rgba(176,122,63,0.7)';
        ctx.beginPath(); ctx.ellipse(pr.x, pr.y + 4, pr.r * 0.95, pr.r * 0.42, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = pr.kind === 'hay' ? '#c9a83a' : '#7a5230'; ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(pr.x + i * 7 - 5, pr.y + 6); ctx.lineTo(pr.x + i * 7 + 6, pr.y - 2); ctx.stroke(); }
        return;
      }
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(pr.x + 3, pr.y + pr.r * 0.72, pr.r, pr.r * 0.36, 0, 0, 7); ctx.fill();
      if (pr.kind === 'hay') {
        ctx.fillStyle = '#e3bc4e'; ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, 7); ctx.fill();
        ctx.strokeStyle = '#b98f2e'; ctx.lineWidth = 2.5;
        for (const rr of [0.78, 0.55, 0.32]) { ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * rr, 0.4, 5.6); ctx.stroke(); }
        ctx.strokeStyle = '#8a6a1e'; ctx.beginPath(); ctx.moveTo(pr.x - pr.r, pr.y); ctx.lineTo(pr.x + pr.r, pr.y); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(pr.x - 4, pr.y - pr.r + 4, pr.r * 0.55, 5, -0.2, 0, 7); ctx.fill();
      } else if (pr.kind === 'crate') {
        const w = pr.r * 2;
        ctx.fillStyle = '#a8763e'; ctx.fillRect(pr.x - pr.r, pr.y - pr.r, w, w);
        ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 3; ctx.strokeRect(pr.x - pr.r + 2, pr.y - pr.r + 2, w - 4, w - 4);
        ctx.beginPath(); ctx.moveTo(pr.x - pr.r + 2, pr.y - pr.r + 2); ctx.lineTo(pr.x + pr.r - 2, pr.y + pr.r - 2);
        ctx.moveTo(pr.x + pr.r - 2, pr.y - pr.r + 2); ctx.lineTo(pr.x - pr.r + 2, pr.y + pr.r - 2); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(pr.x - pr.r, pr.y - pr.r - 3, w, 5);
      } else { // barrel
        ctx.fillStyle = '#7a4a26'; ctx.beginPath(); ctx.ellipse(pr.x, pr.y, pr.r, pr.r * 0.92, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(pr.x, pr.y - pr.r * 0.45, pr.r * 0.94, pr.r * 0.3, 0, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(pr.x, pr.y + pr.r * 0.45, pr.r * 0.94, pr.r * 0.3, 0, 0, 7); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(pr.x, pr.y - pr.r * 0.72, pr.r * 0.7, 5, 0, 0, 7); ctx.fill();
      }
    }
    // v2.0.17: pitched roof in the game's top-down cutaway, replacing the
    // bare white triangle that used to sit on the rectangle. Four sloped
    // planes frame the visible interior: eaves overhang the walls by
    // 12 px with a dark fascia/gutter line and icicles, shingle rows run
    // down each slope with snow lying along the eave, the cut edge shows
    // a beam with rafter tails, and snow-capped ridge segments run in
    // from both gable ends so the ridge direction reads at a glance.
    // ridge 'ns' = ridge along the long north-south axis (barn),
    // ridge 'ew' = east-west (shed). Pure drawing: walls, door gaps,
    // collisions and smashables are untouched.
    _roofFrame(ctx, s, ridge, pal) {
      const ov = 12, inn = 18; // eave overhang / cut-edge inset from wall face
      const ox = s.x - ov, oy = s.y - ov, ow = s.w + ov * 2, oh = s.h + ov * 2;
      const ix = s.x + inn, iy = s.y + inn, iw = s.w - inn * 2, ih = s.h - inn * 2;
      // band corners: outer A->B, inner D->C (D under A, C under B);
      // P(u,t): u along the band, t 0 at the eave, 1 at the cut edge
      const bands = [
        { kind: ridge === 'ns' ? 'gable' : 'slope', A: [ox, oy], B: [ox + ow, oy], C: [ix + iw, iy], D: [ix, iy] },          // north
        { kind: ridge === 'ns' ? 'gable' : 'slope', A: [ox + ow, oy + oh], B: [ox, oy + oh], C: [ix, iy + ih], D: [ix + iw, iy + ih] }, // south
        { kind: ridge === 'ns' ? 'slope' : 'gable', A: [ox, oy + oh], B: [ox, oy], C: [ix, iy], D: [ix, iy + ih] },          // west
        { kind: ridge === 'ns' ? 'slope' : 'gable', A: [ox + ow, oy], B: [ox + ow, oy + oh], C: [ix + iw, iy + ih], D: [ix + iw, iy] }, // east
      ];
      const P = (b, u, t) => [
        (b.A[0] + (b.B[0] - b.A[0]) * u) * (1 - t) + (b.D[0] + (b.C[0] - b.D[0]) * u) * t,
        (b.A[1] + (b.B[1] - b.A[1]) * u) * (1 - t) + (b.D[1] + (b.C[1] - b.D[1]) * u) * t,
      ];
      const poly = (pts, fill) => {
        ctx.fillStyle = fill; ctx.beginPath();
        pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.closePath(); ctx.fill();
      };
      const strip = (b, t0, t1, fill) => poly([P(b, 0, t0), P(b, 1, t0), P(b, 1, t1), P(b, 0, t1)], fill);
      // roof shadow cast on the snow, south-east
      for (const b of bands) poly([b.A, b.B, b.C, b.D].map((p) => [p[0] + 7, p[1] + 9]), 'rgba(90,110,140,0.25)');
      for (const b of bands) {
        const len = Math.hypot(b.B[0] - b.A[0], b.B[1] - b.A[1]);
        // slope shading: dark at the eave, lighter up toward the ridge
        strip(b, 0, 1, b.kind === 'slope' ? pal.base : pal.gable);
        strip(b, 0, 0.3, pal.dark);
        strip(b, 0.62, 1, pal.light);
        // shingle rows down the slope + staggered joints
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
        for (const t of [0.3, 0.55, 0.8]) {
          const p0 = P(b, 0.01, t), p1 = P(b, 0.99, t);
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.5;
        const joints = Math.floor(len / 24);
        for (let i = 1; i < joints; i++) {
          const u = i / joints, p0 = P(b, u, (i % 2) * 0.3), p1 = P(b, u, (i % 2) * 0.3 + 0.3);
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        }
        // snow lying along the eave, wavy melt edge
        const snowT = b.kind === 'slope' ? 0.3 : 0.22;
        const snowPts = [P(b, 0, 0), P(b, 1, 0)];
        for (let i = 12; i >= 0; i--) {
          const u = i / 12;
          snowPts.push(P(b, u, snowT + Math.sin(u * len * 0.11 + (b.A[0] + b.A[1]) * 0.01) * 0.05));
        }
        poly(snowPts, '#f4f8ff');
        // a couple of snow patches higher up the slope
        if (b.kind === 'slope') {
          ctx.fillStyle = 'rgba(244,248,255,0.85)';
          for (const u of [0.28, 0.68]) {
            const c = P(b, u, 0.72);
            ctx.beginPath(); ctx.ellipse(c[0], c[1], len * 0.045, 3.5, Math.atan2(b.B[1] - b.A[1], b.B[0] - b.A[0]), 0, 7); ctx.fill();
          }
        }
        // icicles hanging off the slope eaves
        if (b.kind === 'slope') {
          ctx.fillStyle = 'rgba(220,240,255,0.95)';
          const n = Math.floor(len / 20);
          for (let i = 1; i < n; i++) {
            const u = i / n, tip = P(b, u, -0.22), l = P(b, u - 0.012, 0), r = P(b, u + 0.012, 0);
            poly([l, r, tip], 'rgba(220,240,255,0.95)');
          }
        }
      }
      // fascia / gutter line around the eaves
      ctx.strokeStyle = pal.fascia; ctx.lineWidth = 4;
      ctx.strokeRect(ox, oy, ow, oh);
      // cut edge: beam + rafter tails poking into the interior
      ctx.strokeStyle = pal.beam; ctx.lineWidth = 4;
      ctx.strokeRect(ix, iy, iw, ih);
      ctx.fillStyle = pal.beam;
      const rafter = (x, y, w, h) => ctx.fillRect(x, y, w, h);
      if (ridge === 'ns') {
        for (let y = iy + 16; y < iy + ih - 8; y += 28) { rafter(ix - 2, y, 10, 5); rafter(ix + iw - 8, y, 10, 5); }
      } else {
        for (let x = ix + 16; x < ix + iw - 8; x += 28) { rafter(x, iy - 2, 5, 10); rafter(x, iy + ih - 8, 5, 10); }
      }
      // snow-capped ridge segments running in from both gable ends
      const ridgeSeg = (cx, cy, dx, dy) => {
        const L = 34, hw = 7;
        const px = -dy, py = dx; // perpendicular
        poly([
          [cx + px * hw, cy + py * hw], [cx + dx * L + px * hw, cy + dy * L + py * hw],
          [cx + dx * (L + 10), cy + dy * (L + 10)],
          [cx + dx * L - px * hw, cy + dy * L - py * hw], [cx - px * hw, cy - py * hw],
        ], '#f4f8ff');
        ctx.strokeStyle = 'rgba(90,110,140,0.55)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * (L + 8), cy + dy * (L + 8)); ctx.stroke();
      };
      if (ridge === 'ns') {
        ridgeSeg(s.x + s.w / 2, oy + 4, 0, 1);
        ridgeSeg(s.x + s.w / 2, oy + oh - 4, 0, -1);
      } else {
        ridgeSeg(ox + 4, s.y + s.h / 2, 1, 0);
        ridgeSeg(ox + ow - 4, s.y + s.h / 2, -1, 0);
      }
    }
    // v2.0.18: door canopy (daszek) sitting EXACTLY over an entrance:
    // its span is the entrance span (y0..y1, edges flush, ridge on the
    // entrance centreline), projecting west from the wall face. Before,
    // the only thing over the barn door was the open door panel hanging
    // half a door too high, so the "canopy" read as floating above and
    // beside the entrance. Pure drawing, no collision — he walks under it.
    _doorCanopy(ctx, wallX, y0, y1, pal) {
      const x1 = wallX + 4, x0 = wallX - 38, cy = (y0 + y1) / 2;
      const poly = (pts, fill) => { ctx.fillStyle = fill; ctx.beginPath();
        pts.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
        ctx.closePath(); ctx.fill(); };
      poly([[x0 + 5, y0 + 7], [x1 + 5, y0 + 7], [x1 + 5, y1 + 7], [x0 + 5, y1 + 7]], 'rgba(90,110,140,0.28)'); // shadow
      poly([[x0, y0], [x1, y0], [x1, cy], [x0, cy]], pal.light);  // north slope
      poly([[x0, cy], [x1, cy], [x1, y1], [x0, y1]], pal.base);   // south slope
      ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;   // shingle rows
      for (const f of [0.33, 0.66]) {
        ctx.beginPath(); ctx.moveTo(x0 + 2, y0 + (cy - y0) * f); ctx.lineTo(x1 - 2, y0 + (cy - y0) * f); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0 + 2, y1 - (y1 - cy) * f); ctx.lineTo(x1 - 2, y1 - (y1 - cy) * f); ctx.stroke();
      }
      ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x0, cy - 4, x1 - x0, 8); // snow on the ridge
      ctx.fillRect(x0, y0, 9, y1 - y0);                                // snow along the west eave
      ctx.strokeStyle = pal.fascia; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.fillStyle = pal.fascia;                                      // brackets at both ends
      ctx.fillRect(x0 + 3, y0 + 3, 14, 5); ctx.fillRect(x0 + 3, y1 - 8, 14, 5);
      ctx.fillStyle = 'rgba(220,240,255,0.95)';                        // icicles off the eave
      const n = Math.max(3, Math.floor((y1 - y0) / 16));
      for (let i = 1; i < n; i++) { const iy = y0 + (y1 - y0) * i / n;
        poly([[x0, iy - 3], [x0, iy + 3], [x0 - 8, iy]], 'rgba(220,240,255,0.95)'); }
    }
    // v2.0.16: barn as a cutaway you walk INTO (v2.0.17: no sign on it —
    // you can see it's a barn; proper pitched roof frame instead):
    // straw floor, red plank walls, open west door, traps by the
    // doorway, hay/crates/barrel to smash.
    _barn(ctx, s) {
      ctx.fillStyle = '#d9b96a'; ctx.fillRect(s.x, s.y, s.w, s.h); // straw floor
      ctx.strokeStyle = 'rgba(160,120,40,0.5)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 26; i++) { const gx = s.x + 16 + ((i * 53) % (s.w - 32)), gy = s.y + 20 + ((i * 71) % (s.h - 40));
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 12, gy + 3); ctx.stroke(); }
      const warm = ctx.createRadialGradient(s.x + s.w / 2, s.y + s.h / 2, 10, s.x + s.w / 2, s.y + s.h / 2, 130);
      warm.addColorStop(0, 'rgba(255,214,130,0.35)'); warm.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = warm; ctx.fillRect(s.x, s.y, s.w, s.h);
      for (const pr of PROPS) if (pr.x > s.x && pr.x < s.x + s.w && pr.y > s.y && pr.y < s.y + s.h) this._prop(ctx, pr);
      for (let i = 0; i < this.trapsInBarn; i++) this._trap(ctx, TRAP_SPOTS[i].x, TRAP_SPOTS[i].y, false, 0.85);
      // walls (match BARN_WALLS) — red planks, white trim, snow on top
      for (const w of BARN_WALLS) {
        ctx.fillStyle = '#a3342b'; ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
        if (w.w > w.h) { for (let px = w.x + 14; px < w.x + w.w; px += 14) { ctx.beginPath(); ctx.moveTo(px, w.y); ctx.lineTo(px, w.y + w.h); ctx.stroke(); } }
        else { for (let py = w.y + 14; py < w.y + w.h; py += 14) { ctx.beginPath(); ctx.moveTo(w.x, py); ctx.lineTo(w.x + w.w, py); ctx.stroke(); } }
        ctx.fillStyle = '#fff';
        if (w.w > w.h) ctx.fillRect(w.x, w.y - 3, w.w, 5); else ctx.fillRect(w.x - 3, w.y, 5, w.h);
      }
      // pitched roof frame (cutaway, interior visible), ridge north-south
      this._roofFrame(ctx, s, 'ns', { base: '#6b4038', light: '#7d4c40', dark: '#4e2c26', gable: '#5d352e', fascia: '#3a201b', beam: '#7a5230' });
      // v2.0.19: the red door panel with the white cross that hung
      // beside the canopy is GONE (user: looked like a stray red
      // crate) — just the warm light in the doorway and the canopy.
      ctx.fillStyle = 'rgba(255,214,130,0.55)'; ctx.fillRect(s.x - 16, BARN_DOOR.y - 30, 32, 60);
      // canopy exactly over the door gap (y 520..580, centre 550)
      this._doorCanopy(ctx, s.x, 520, 580, { base: '#6b4038', light: '#7d4c40', fascia: '#3a201b' });
    }
    // v2.0.16: farm shed next to the barn, NO sign — open west side, log
    // pile, a raised deck with steps to climb/wander on, crates + hay.
    _shed(ctx, s) {
      ctx.fillStyle = '#c9b18a'; ctx.fillRect(s.x, s.y, s.w, s.h); // packed-earth floor
      ctx.fillStyle = 'rgba(120,95,60,0.35)';
      for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(s.x + 24 + ((i * 61) % (s.w - 48)), s.y + 26 + ((i * 47) % (s.h - 52)), 16, 5, 0, 0, 7); ctx.fill(); }
      // raised deck along the east wall + two steps down to the floor
      ctx.fillStyle = '#9a6b3a'; ctx.fillRect(1396, 706, 72, 62);
      ctx.strokeStyle = 'rgba(70,45,20,0.55)'; ctx.lineWidth = 1.5;
      for (let py = 714; py < 768; py += 9) { ctx.beginPath(); ctx.moveTo(1396, py); ctx.lineTo(1468, py); ctx.stroke(); }
      ctx.fillStyle = '#b07f46'; ctx.fillRect(1378, 716, 18, 42);
      ctx.fillStyle = '#c49155'; ctx.fillRect(1362, 724, 16, 26);
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(1396, 764, 72, 5); // deck edge shadow line
      // log pile (solid) with cut ends showing
      ctx.fillStyle = '#6e4a26'; ctx.fillRect(1330, 712, 104, 26);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) {
        ctx.fillStyle = '#d9b078'; ctx.beginPath(); ctx.arc(1342 + i * 15, 719 + j * 12, 6, 0, 7); ctx.fill();
        ctx.strokeStyle = '#a8763e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(1342 + i * 15, 719 + j * 12, 3, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = '#fff'; ctx.fillRect(1328, 708, 108, 5);
      for (const pr of PROPS) if (pr.x > s.x && pr.x < s.x + s.w && pr.y > s.y && pr.y < s.y + s.h) this._prop(ctx, pr);
      // wheelbarrow + buckets in the corner
      ctx.fillStyle = '#3f7a4a'; ctx.beginPath(); ctx.moveTo(1336, 756); ctx.lineTo(1376, 756); ctx.lineTo(1368, 776); ctx.lineTo(1344, 776); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(1356, 780, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(1340, 750, 32, 6);
      for (const [bx, by, bc] of [[1446, 812, '#c0392b'], [1422, 816, '#2e5fa3']]) {
        ctx.fillStyle = bc; ctx.beginPath(); ctx.moveTo(bx - 8, by - 8); ctx.lineTo(bx + 8, by - 8); ctx.lineTo(bx + 6, by + 8); ctx.lineTo(bx - 6, by + 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(bx - 8, by - 11, 16, 4);
      }
      // walls (match SHED_WALLS) — weathered grey-brown planks, snow caps
      for (const w of SHED_WALLS) {
        ctx.fillStyle = '#7d6a52'; ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.5;
        if (w.w > w.h) { for (let px = w.x + 14; px < w.x + w.w; px += 14) { ctx.beginPath(); ctx.moveTo(px, w.y); ctx.lineTo(px, w.y + w.h); ctx.stroke(); } }
        else { for (let py = w.y + 14; py < w.y + w.h; py += 14) { ctx.beginPath(); ctx.moveTo(w.x, py); ctx.lineTo(w.x + w.w, py); ctx.stroke(); } }
        ctx.fillStyle = '#fff';
        if (w.w > w.h) ctx.fillRect(w.x, w.y - 3, w.w, 5); else ctx.fillRect(w.x - 3, w.y, 5, w.h);
      }
      // pitched roof frame (cutaway, interior visible), ridge east-west,
      // grey shingles so the shed reads as the plainer building
      this._roofFrame(ctx, s, 'ew', { base: '#5f666e', light: '#6f767f', dark: '#454b52', gable: '#52585f', fascia: '#31363c', beam: '#6e5638' });
      // v2.0.18: canopy exactly over the open west side (y 730..800,
      // centre 765 — same centreline as the roof ridge segment)
      this._doorCanopy(ctx, s.x, 730, 800, { base: '#5f666e', light: '#6f767f', fascia: '#31363c' });
    }
    // v2.0.16: hammock corner — decorated Christmas tree, bare oak,
    // striped hammock between them, round table + bench, secret star.
    _hammockCorner(ctx, t) {
      const { treeX, oakX, y, tableX, tableY } = HAMMOCK;
      // secret golden star in the snow (drawn first: peeks from behind tree)
      if (!this.secretFound) {
        const sx = SECRET_STAR.x, sy = SECRET_STAR.y;
        ctx.fillStyle = 'rgba(255,232,102,' + (0.3 + 0.25 * Math.sin(t * 4)) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 17, 0, 7); ctx.fill();
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(t * 2) * 0.2);
        ctx.fillStyle = '#f2c94c'; ctx.strokeStyle = '#b8892c'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 5 : 11;
          const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      // bench against the house wall + round table with snowy top & mugs
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(1112, 834, 88, 14);
      ctx.fillStyle = '#6e4326'; ctx.fillRect(1118, 846, 8, 6); ctx.fillRect(1186, 846, 8, 6);
      ctx.fillStyle = '#fff'; ctx.fillRect(1112, 831, 88, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(tableX + 3, tableY + 16, 27, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#9a6b3a'; ctx.beginPath(); ctx.arc(tableX, tableY, 26, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(tableX, tableY, 22, 0, 7); ctx.stroke();
      ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.arc(tableX - 3, tableY - 3, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#c0392b'; ctx.fillRect(tableX - 12, tableY - 6, 7, 8);
      ctx.fillStyle = '#2e5fa3'; ctx.fillRect(tableX + 6, tableY + 2, 7, 8);
      // hammock ropes + sagging striped fabric between the trees
      ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(treeX + 8, y - 6); ctx.lineTo(932, y - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(oakX - 8, y - 6); ctx.lineTo(1058, y - 2); ctx.stroke();
      const sway = Math.sin(t * 1.4) * 2;
      ctx.save(); ctx.translate(0, sway);
      ctx.fillStyle = '#d9383a';
      ctx.beginPath(); ctx.moveTo(930, y - 4);
      ctx.quadraticCurveTo(995, y + 30, 1060, y - 4);
      ctx.quadraticCurveTo(995, y + 12, 930, y - 4); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      const cols = ['#fff3d6', '#27ae60', '#fff3d6', '#d9383a', '#fff3d6'];
      cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(930 + i * 27, y - 6, 14, 42); });
      ctx.restore();
      ctx.strokeStyle = 'rgba(90,30,30,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(930, y - 4); ctx.quadraticCurveTo(995, y + 30, 1060, y - 4); ctx.stroke();
      ctx.restore();
      // decorated Christmas tree (west)
      ctx.fillStyle = 'rgba(40,60,90,0.18)'; ctx.beginPath(); ctx.ellipse(treeX + 4, y + 14, 24, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3c22'; ctx.fillRect(treeX - 4, y, 8, 14);
      for (const [ty, hw, hh] of [[-8, 30, 30], [-28, 23, 27], [-46, 15, 23]]) {
        ctx.fillStyle = '#1c6b38'; ctx.beginPath(); ctx.moveTo(treeX, y + ty - hh); ctx.lineTo(treeX - hw, y + ty + 8); ctx.lineTo(treeX + hw, y + ty + 8); ctx.fill();
        ctx.fillStyle = '#f4f8ff'; ctx.fillRect(treeX - hw + 4, y + ty + 4, hw * 2 - 8, 3);
      }
      const baubles = ['#ff5a5a', '#f2c94c', '#36c5f0', '#ff7ab8', '#5be37d'];
      for (let i = 0; i < 14; i++) {
        const bx = treeX + Math.sin(i * 2.4) * (8 + (i % 4) * 5), by = y - 12 - i * 4.2;
        ctx.fillStyle = baubles[i % baubles.length];
        ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,232,102,' + (0.45 + 0.3 * Math.sin(t * 3)) + ')';
      ctx.beginPath(); ctx.arc(treeX, y - 74, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2c94c'; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('★', treeX, y - 69);
      // bare oak (east) with snowy branches
      ctx.fillStyle = 'rgba(40,60,90,0.18)'; ctx.beginPath(); ctx.ellipse(oakX + 4, y + 14, 22, 7, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5a4030'; ctx.lineCap = 'round';
      ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(oakX, y + 14); ctx.lineTo(oakX - 2, y - 34); ctx.stroke();
      ctx.lineWidth = 6;
      for (const [ex, ey] of [[-30, -58], [26, -62], [-14, -76], [16, -84], [0, -92]]) {
        ctx.beginPath(); ctx.moveTo(oakX - 2, y - 32); ctx.quadraticCurveTo(oakX + ex * 0.5, y - 52, oakX + ex, y + ey); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(244,248,255,0.9)'; ctx.lineWidth = 2.5;
      for (const [ex, ey] of [[-30, -60], [26, -64], [0, -94]]) {
        ctx.beginPath(); ctx.moveTo(oakX + ex - 8, y + ey); ctx.lineTo(oakX + ex + 8, y + ey - 2); ctx.stroke();
      }
    }
    _trap(ctx, x, y, shut, sc = 1) {
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 4, 20, 7, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5d6670'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 8, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#9aa4ae'; ctx.fillRect(-4, -3, 8, 6);
      ctx.strokeStyle = '#c3ccd4'; ctx.lineWidth = 2;
      if (shut) { ctx.beginPath(); for (let i = -12; i <= 12; i += 4) { ctx.moveTo(i, -10); ctx.lineTo(i + 2, -2); } ctx.stroke(); }
      else { ctx.beginPath(); for (let i = -14; i <= 14; i += 4) { ctx.moveTo(i, -8); ctx.lineTo(i + 2, -13); ctx.moveTo(i, 8); ctx.lineTo(i + 2, 13); } ctx.stroke(); }
      ctx.restore();
    }
    _audi(ctx, s) {
      // dark bronze Audi parked horizontally in front of DOM (nose pointing LEFT)
      ctx.save();
      const rr = (x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(s.x + 6, s.y + 8, s.w, s.h, 20); ctx.fill();
      ctx.fillStyle = '#16171b';
      for (const wx of [s.x + 24, s.x + s.w - 52]) { ctx.fillRect(wx, s.y - 4, 28, 8); ctx.fillRect(wx, s.y + s.h - 4, 28, 8); }
      ctx.fillStyle = '#8a6a32'; rr(s.x, s.y, s.w, s.h, 22); ctx.fill();
      ctx.fillStyle = '#a8853f'; rr(s.x + 8, s.y + 6, s.w - 16, 12, 6); ctx.fill();                 // roofline highlight
      ctx.fillStyle = '#9a783a'; rr(s.x + 8, s.y + 12, 46, s.h - 24, 10); ctx.fill();               // hood
      ctx.fillStyle = '#a8853f'; rr(s.x + 60, s.y + 9, 70, s.h - 18, 12); ctx.fill();               // cabin roof
      ctx.fillStyle = '#2a3b4c'; rr(s.x + 54, s.y + 10, 14, s.h - 20, 5); ctx.fill();               // windscreen
      ctx.fillStyle = '#2a3b4c'; rr(s.x + 124, s.y + 11, 12, s.h - 22, 5); ctx.fill();              // rear window
      ctx.fillStyle = '#f4f8ff'; rr(s.x + 74, s.y + 16, 42, s.h - 32, 8); ctx.fill();               // snow on the roof
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(s.x + 1, s.y + 7, 6, 15); ctx.fillRect(s.x + 1, s.y + s.h - 22, 6, 15); // headlights
      ctx.fillStyle = '#c0392b'; ctx.fillRect(s.x + s.w - 6, s.y + 8, 5, 12); ctx.fillRect(s.x + s.w - 6, s.y + s.h - 20, 5, 12);
      ctx.strokeStyle = '#e4e4e4'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(s.x + 18 + i * 5.6, s.y + s.h / 2, 4.4, 0, 7); ctx.stroke(); } // four rings
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('AUDI', s.x + s.w / 2, s.y - 10);
      ctx.restore();
    }
    _dog(ctx, d) {
      const A = global.Animals;
      ctx.save(); ctx.translate(d.x, d.y);
      A.draw(ctx, { kind: 'dog', pal: A.PAL[d.pal], dir: d.dir, ph: d.walk, moving: d.moving, t: this.time, wag: d.wagBoost > 0 ? 24 : (d.moving ? 12 : 7) });
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeText(d.name, d.x, d.y - 28); ctx.fillText(d.name, d.x, d.y - 28);
      // v2.0.12: "wrr!" over the dog — he growls first, then barks
      if (d.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble) global.Characters.drawSpeechBubble(ctx, 'wrr! 🐕', d.x, d.y - 38, 'normal');
    }
    _boar(ctx, b) {
      const A = global.Animals;
      const trapped = b.trapped > 0;
      ctx.save(); ctx.translate(b.x, b.y);
      if (trapped) ctx.rotate(Math.sin(this.time * 30) * 0.12);
      A.draw(ctx, { kind: 'boar', pal: A.PAL.boar, dir: b.dir || 'right', ph: b.walk || 0, moving: !trapped && b.moving, t: this.time, wag: 9 });
      ctx.restore();
      if (trapped) { ctx.fillStyle = '#ffe866'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💫', b.x, b.y - 28); }
    }
    _swordShape(ctx) {
      ctx.fillStyle = '#d9e2ea'; ctx.fillRect(-2, -30, 4, 30);
      ctx.beginPath(); ctx.moveTo(-2, -30); ctx.lineTo(0, -36); ctx.lineTo(2, -30); ctx.fill();
      ctx.fillStyle = '#c9a227'; ctx.fillRect(-7, -1, 14, 3);
      ctx.fillStyle = '#6b3d1e'; ctx.fillRect(-2, 2, 4, 9);
    }
    // v2.0.20: a kid on skates — coat, bobble hat, scarf, arms out for
    // balance; fallen kids lie on the ice with skates in the air.
    _iceKid(ctx, k) {
      const fallen = k.state === 'fallen';
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(k.x + 2, k.y + 15, fallen ? 24 : 15, 6, 0, 0, 7); ctx.fill();
      ctx.save();
      ctx.translate(k.x, k.y);
      if (fallen) ctx.rotate(1.35);
      else ctx.rotate(Math.sin(k.walk) * 0.06);
      const legSwing = fallen ? 0 : Math.sin(k.walk * 1.6) * 6;
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 8); ctx.lineTo(-6 - legSwing * 0.4, 20);
      ctx.moveTo(4, 8); ctx.lineTo(6 + legSwing * 0.4, 20);
      ctx.stroke();
      ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 2.4; // skate blades
      ctx.beginPath();
      ctx.moveTo(-11 - legSwing * 0.4, 22); ctx.lineTo(-1 - legSwing * 0.4, 22);
      ctx.moveTo(1 + legSwing * 0.4, 22); ctx.lineTo(11 + legSwing * 0.4, 22);
      ctx.stroke();
      ctx.strokeStyle = k.coat; ctx.lineWidth = 5; // arms out for balance
      const armY = fallen ? -16 : -2 + Math.sin(k.walk * 1.6) * 3;
      ctx.beginPath();
      ctx.moveTo(-8, -4); ctx.lineTo(-19, armY);
      ctx.moveTo(8, -4); ctx.lineTo(19, armY - (fallen ? 4 : 0));
      ctx.stroke();
      ctx.fillStyle = k.coat; // puffy coat
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-11, -10, 22, 20, 7); ctx.fill(); }
      else ctx.fillRect(-11, -10, 22, 20);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.moveTo(-9, 4); ctx.lineTo(9, 4); ctx.stroke();
      if (k.girl) { // flared coat skirt
        ctx.fillStyle = k.coat;
        ctx.beginPath(); ctx.moveTo(-11, 4); ctx.lineTo(11, 4); ctx.lineTo(16, 15); ctx.lineTo(-16, 15);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(-16, 13, 32, 3);
      }
      ctx.fillStyle = k.scarf; ctx.fillRect(-8, -13, 16, 5);
      ctx.fillRect(4, -9, 5, 11); // scarf tail
      if (k.girl) { // ponytail + hair sides under the hat
        ctx.fillStyle = k.hair;
        ctx.save(); ctx.translate(9, -24); ctx.rotate(0.5 + Math.sin(k.walk * 1.6) * 0.12);
        ctx.beginPath(); ctx.ellipse(0, 9, 4.6, 11, 0, 0, 7); ctx.fill();
        ctx.restore();
        ctx.fillRect(-12, -26, 4.5, 13); ctx.fillRect(7.5, -26, 4.5, 13);
        ctx.fillStyle = k.scarf; ctx.beginPath(); ctx.arc(9, -26, 3, 0, 7); ctx.fill(); // hair tie
      }
      ctx.fillStyle = k.skin; // head
      ctx.beginPath(); ctx.arc(0, -20, 10, 0, 7); ctx.fill();
      if (!k.girl) { ctx.fillStyle = k.hair; ctx.fillRect(-10, -27, 20, 4); } // fringe
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.arc(-3.4, -21, 1.7, 0, 7); ctx.arc(3.4, -21, 1.7, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8c5a3a'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (fallen || k.state === 'attack') { ctx.arc(0, -14.5, 3, Math.PI * 1.15, Math.PI * 1.85); } // cross face
      else { ctx.arc(0, -17.5, 3.4, Math.PI * 0.15, Math.PI * 0.85); } // grin
      ctx.stroke();
      ctx.fillStyle = k.hat; // bobble hat
      ctx.beginPath(); ctx.arc(0, -24, 10.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-11, -26, 22, 4.5);
      ctx.beginPath(); ctx.arc(0, -35, 4.4, 0, 7); ctx.fill();
      ctx.restore();
      if (fallen) {
        ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('💫', k.x, k.y - 30);
      }
    }
    _player(ctx) {
      const p = this.p, t = this.time;
      if (this.invuln > 0 && Math.floor(t * 16) % 2) ctx.globalAlpha = 0.5;
      const fallen = p.fallT > 0; // v2.0.20: lying on the ice, stars overhead
      if (fallen) {
        ctx.fillStyle = 'rgba(90,120,160,0.3)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 14, 26, 7, 0, 0, 7); ctx.fill();
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(1.3 * (p.fallSide || 1));
        ctx.translate(-p.x, -p.y);
      }
      const dir = dirOf(p.facing);
      const hopY = p.hop > 0 ? Math.sin((1 - p.hop / 0.38) * Math.PI) * 14 : 0; // v2.0.18: hop onto the ice
      global.Characters.drawCharacterSprite(ctx, 'nathaniel', p.x, p.y - hopY, { facing: p.facing, walkPhase: p.walk, time: t });
      const bob = Math.abs(Math.sin(p.walk)) * 3.2 + hopY;
      ctx.save(); ctx.translate(p.x, p.y - bob); ctx.scale(0.88, 0.88);
      const side = dir === 'left' || dir === 'right';
      if (dir === 'left') ctx.scale(-1, 1);
      // sword behind body when walking up
      const drawSword = () => {
        if (!this.hasSword) return;
        ctx.save();
        const sw = this.swing > 0 ? (1 - this.swing / 0.32) : 0;
        if (side) { ctx.translate(10, 4); ctx.rotate(0.6 + sw * 1.8); }
        else if (dir === 'down') { ctx.translate(13, 4); ctx.rotate(2.6 - sw * 1.6); }
        else { ctx.translate(-13, 2); ctx.rotate(-0.4 + sw * 1.4); }
        this._swordShape(ctx);
        ctx.restore();
      };
      if (dir === 'up') drawSword();
      // puffer jacket
      ctx.fillStyle = '#d6303a';
      const jw = side ? 18 : 26;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-jw / 2, -4, jw, 17, 6); ctx.fill(); } else ctx.fillRect(-jw / 2, -4, jw, 17);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
      for (const yy of [1, 6]) { ctx.beginPath(); ctx.moveTo(-jw / 2 + 2, yy); ctx.lineTo(jw / 2 - 2, yy); ctx.stroke(); }
      if (dir === 'down') { ctx.strokeStyle = '#8c1d24'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 13); ctx.stroke(); }
      ctx.fillStyle = '#fff'; ctx.fillRect(-jw / 2, -6, jw, 4); // fluffy collar
      // bobble hat
      ctx.fillStyle = '#1f5fbf';
      ctx.beginPath(); ctx.arc(side ? -1 : 0, -19, 12.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-13, -21, 26, 5);
      ctx.beginPath(); ctx.arc(side ? -4 : 0, -33, 5, 0, 7); ctx.fill();
      if (dir !== 'up') drawSword();
      ctx.restore();
      if (fallen) {
        ctx.restore();
        ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('💫', p.x, p.y - 32);
      }
      ctx.globalAlpha = 1;
      if (global.Characters.drawNameTag) global.Characters.drawNameTag(ctx, 'nathaniel', p.x, p.y, null);
    }
  }
  WinterYard.W = W; WinterYard.H = H;
  global.WinterYard = WinterYard;
})(window);

