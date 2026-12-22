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
  // animals Nathaniel smashes apart with the sword. Scattered with
  // clear lanes around/between them, and the dogs never leave their
  // pens, so no dog path is blocked. Solid while alive.
  const SNOW_FIGURES = [
    { kind: 'snowman', x: 1012, y: 92, r: 21, scarf: '#d9383a', alive: true },
    { kind: 'snowbunny', x: 1118, y: 66, r: 17, alive: true },
    { kind: 'snowman', x: 1206, y: 118, r: 19, scarf: '#2e5fa3', alive: true },
    { kind: 'snowbear', x: 1046, y: 188, r: 20, alive: true },
    { kind: 'snowcat', x: 1162, y: 202, r: 16, alive: true },
  ];
  const POOL = { x: 850, y: 405, r: 92 };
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

  function circRect(cx, cy, r, s) {
    const nx = Math.max(s.x, Math.min(cx, s.x + s.w)), ny = Math.max(s.y, Math.min(cy, s.y + s.h));
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }
  // v2.0.8: pines are solid trees, not a carpet — trunk/foliage circle blocks
  // Nathaniel and the boars alike (everyone who can enter the yard uses free()).
  const PINE_R = 15;
  function free(x, y, r, allowPool) {
    if (x < 20 + r || y < 20 + r || x > W - 20 - r || y > H - 20 - r) return false;
    // v2.0.18: the frozen pool is solid for boars/dogs, but Nathaniel can
    // hop on and slide (allowPool) — the rim is not a wall for him.
    if (!allowPool && Math.hypot(x - POOL.x, y - POOL.y) < POOL.r + r) return false;
    for (const s of SOLIDS) if (circRect(x, y, r, s)) return false;
    for (const s of PORCH_RAILS) if (circRect(x, y, r, s)) return false; // v2.0.15: porch walls block everyone
    for (const s of RECT_SOLIDS) if (circRect(x, y, r, s)) return false; // v2.0.16: barn/shed walls, hammock, bench, logs
    for (const c of CIRCLE_SOLIDS) if (Math.hypot(x - c.x, y - c.y) < c.r + r) return false;
    for (const pr of PROPS) if (pr.alive && Math.hypot(x - pr.x, y - pr.y) < pr.r + r) return false;
    for (const sf of SNOW_FIGURES) if (sf.alive && Math.hypot(x - sf.x, y - sf.y) < sf.r + r) return false; // v2.0.19
    for (const pn of PINES) {
      const dx = x - pn.x, dy = y - (pn.y + 4), rr = PINE_R + r;
      if (dx * dx + dy * dy < rr * rr) return false;
    }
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
      this.flakes = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 30 + Math.random() * 40, r: 1 + Math.random() * 2 }));
    }
    enter() {
      this.active = true;
      this.p = { x: SPAWN.x, y: SPAWN.y, facing: Math.PI, walk: 0, r: 15, vx: 0, vy: 0, hop: 0 }; // v2.0.18: velocity for ice sliding // v2.0.14: stepping out facing LEFT, the only way off the porch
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
      this.propsSmashed = 0; this.snowSmashed = 0; this.secretFound = false;
      this.fx = []; this.texts = []; this.prints = []; this.iceTrails = []; this.snowChunks = []; this.onIce = false; this.wasSliding = false; this.iceCd = 0;
      this.laundry = freshLaundry(); this.fallenLaundry = []; this.laundryCut = 0;
      this.boars = Array.from({ length: 5 }, (_, i) => this._newBoar(i));
      this.dogs = [
        { name: 'Kajtek', pen: SOLIDS[2], x: 1380, y: 130, tx: 1380, ty: 130, pal: 'kajtek', dir: 'down', walk: 0, moving: false, barkCd: 0, bubbleT: 0, wag: 0, idleT: 1, stuckT: 0, r: 15, dirPend: null, dirPendT: 0, anchorX: null, anchorY: null },
        { name: 'Shrek',  pen: SOLIDS[3], x: 846, y: 130, tx: 846, ty: 130, pal: 'shrek', dir: 'down', walk: 0, moving: false, barkCd: 0, bubbleT: 0, wag: 0, idleT: 2, stuckT: 0, r: 15, dirPend: null, dirPendT: 0, anchorX: null, anchorY: null },
      ];
      this.cam.x = this.p.x; this.cam.y = this.p.y;
      this.say("Brrr! It's snowy!");
    }
    _newBoar(i) {
      const tA = -150 + Math.random() * 300, pA = (Math.random() - 0.5) * 50;
      return { x: RC.x + RU.x * tA + RN.x * pA, y: RC.y + RU.y * tA + RN.y * pA, walk: Math.random() * 6,
        vx: 0, vy: 0, t: Math.random() * 2, alive: true, respawn: 0, trapped: 0, facing: 1, id: i, dir: 'down', moving: false };
    }
    say(t) { this.bubble = t; this.bubbleT = 2.2; }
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
    canSetTrap() {
      if (this.trapsCarried <= 0 || this.insideBarn() || this.insideShed()) return false;
      if (this.p.x > 650 && this.p.x < 812 && this.p.y > 758) return false; // v2.0.14: not on the porch
      return true;
    }
    getAction() {
      if (this.fleeing) return null;
      if (this.nearDoor()) return { icon: '🚪', text: 'GO INSIDE' };
      if (this.nearSword()) return { icon: '⚔️', text: 'PICK UP SWORD' };
      if (this.nearTrapSpot()) return { icon: '🪤', text: 'TAKE TRAP' };
      const dg = this.nearDog(); if (dg) return { icon: '🐕', text: 'PET ' + dg.name.toUpperCase() };
      if (this.canSetTrap()) return { icon: '🪤', text: 'SET TRAP (' + this.trapsCarried + ')' };
      return null;
    }
    doAction() {
      if (this.fleeing) return;
      if (this.nearDoor()) { this.exit(); return; }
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
      if (this.fleeing || !this.hasSword || this.swing > 0) return false;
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
        secretFound: !!this.secretFound, secretStar: { ...SECRET_STAR },
        dogsDir: (this.dogs || []).map((d) => ({ name: d.name, dir: d.dir })) };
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

      let mx = 0, my = 0, speed = 200;
      if (this.fleeing) {
        const wp = this.fleePts[0];
        if (!wp) { this.exit(); return; }
        const dx = wp.x - p.x, dy = wp.y - p.y, d = Math.hypot(dx, dy);
        if (d < 14) { this.fleePts.shift(); if (!this.fleePts.length) { this.exit(); return; } }
        else { mx = dx / d; my = dy / d; speed = 290; }
      } else if (input) {
        mx = input.dx; my = input.dy;
        const m = Math.hypot(mx, my);
        if (m > 1) { mx /= m; my /= m; }
        if (m < 0.08) { mx = 0; my = 0; }
      }
      // v2.0.18: frozen pool — Nathaniel hops on and slides with inertia.
      // On the ice velocity only eases toward the input (low grip, long
      // glide with no input); stepping off, the leftover momentum bleeds
      // out quickly on snow. The rim never wedges him: pool collision is
      // off for the player, other solids still stop (and kill) that axis.
      if (this.iceCd > 0) this.iceCd -= dt;
      if (p.hop > 0) p.hop = Math.max(0, p.hop - dt);
      const onIce = Math.hypot(p.x - POOL.x, p.y - POOL.y) < POOL.r;
      if (onIce && !this.onIce && !this.fleeing) {
        p.hop = 0.38; // little hop onto the ice
        this.stars(p.x, p.y + 10, '#dff6ff', 10);
        this._iceSound();
        if (this.iceCd <= 0) { this.iceCd = 6; this.say('Wheee! Ice! ⛸️'); }
      }
      this.onIce = onIce;
      const tx = mx * speed, ty = my * speed;
      if (onIce) {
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
        const pen = dg.pen;
        const board = { x: pen.x + pen.w / 2 - 34, y: pen.y + pen.h - 32, w: 68, h: 32 };
        const penFree = (x, y) => x > pen.x + 22 && x < pen.x + pen.w - 22 &&
          y > pen.y + 22 && y < pen.y + pen.h - 22 && !circRect(x, y, dg.r, board);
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
            dg.tx = Math.max(pen.x + 24, Math.min(pen.x + pen.w - 24, p.x));
            dg.ty = Math.max(pen.y + 24, Math.min(pen.y + pen.h - 24, p.y));
            if (!penFree(dg.tx, dg.ty)) dg.ty = board.y - dg.r - 6; // wait beside the board, not on it
          }
        } else if (dg.idleT > 0) {
          dg.idleT -= dt;
          dg.moving = false;
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        } else if (Math.hypot(dg.tx - dg.x, dg.ty - dg.y) < 6) {
          dg.idleT = 1.2 + Math.random() * 3.2; // sniff, sit, look around
          pickGoal();
          dg.moving = false;
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        }
        const dx = dg.tx - dg.x, dy = dg.ty - dg.y, d = Math.hypot(dx, dy);
        dg.moving = d > 2;
        if (dg.moving) {
          const sp = near ? 140 : 55, step = Math.min(d, sp * dt);
          const ox = dg.x, oy = dg.y;
          const nx = dg.x + dx / d * step, ny = dg.y + dy / d * step;
          if (penFree(nx, dg.y)) dg.x = nx;
          if (penFree(dg.x, ny)) dg.y = ny;
          const moved = Math.hypot(dg.x - ox, dg.y - oy);
          if (!near && moved < step * 0.35) {
            dg.stuckT = (dg.stuckT || 0) + dt;
            if (dg.stuckT > 0.5) { dg.stuckT = 0; dg.gaveUp = (dg.gaveUp || 0) + 1; pickGoal(); }
          } else dg.stuckT = 0;
          this._dogFace(dg, dx, dy, dt);
          dg.walk += dt * (near ? 20 : 11);
        } else if (near) this._dogFace(dg, p.x - dg.x, p.y - dg.y, dt);
        if (dg.wagBoost > 0) dg.wagBoost -= dt;
        if (near && dg.barkCd <= 0) { dg.barkCd = 4.5; dg.bubbleT = 1.9; this._bark(dg); }
      }

      // Boars
      for (const b of this.boars) {
        if (!b.alive) { b.respawn -= dt; if (b.respawn <= 0) Object.assign(b, this._newBoar(b.id)); continue; }
        if (b.trapped > 0) { b.moving = false; b.trapped -= dt; if (b.trapped <= 0) { this._defeat(b, '+1 BOAR! 🪤'); } continue; }
        const dpx = p.x - b.x, dpy = p.y - b.y, dp = Math.hypot(dpx, dpy);
        let sp = 60;
        if (!this.fleeing && dp < 250) { b.vx = dpx / dp; b.vy = dpy / dp; sp = 115; }
        else {
          b.t -= dt;
          if (b.t <= 0) { const a = Math.random() * Math.PI * 2; b.vx = Math.cos(a); b.vy = Math.sin(a); b.t = 1 + Math.random() * 2; }
          // v2.0.7: stay on the diagonal forest road
          const ox = b.x - RC.x, oy = b.y - RC.y, al = ox * RU.x + oy * RU.y, pe = ox * RN.x + oy * RN.y;
          const vn = b.vx * RN.x + b.vy * RN.y, vu = b.vx * RU.x + b.vy * RU.y;
          if ((pe > 34 && vn > 0) || (pe < -34 && vn < 0)) { b.vx -= 2 * vn * RN.x; b.vy -= 2 * vn * RN.y; }
          if ((al > 230 && vu > 0) || (al < -230 && vu < 0)) { b.vx -= 2 * vu * RU.x; b.vy -= 2 * vu * RU.y; }
        }
        const bx0 = b.x, by0 = b.y;
        move(b, b.vx * sp * dt, b.vy * sp * dt, 16);
        b.moving = Math.hypot(b.x - bx0, b.y - by0) > 0.05;
        if (b.vx || b.vy) b.dir = global.Animals.dirFrom(b.vx, b.vy, b.dir);
        if (b.moving) b.walk = (b.walk || 0) + dt * sp * 0.17;
        if (b.vx) b.facing = b.vx < 0 ? -1 : 1;
        for (const tr of this.traps) {
          if (!tr.shut && Math.hypot(tr.x - b.x, tr.y - b.y) < 24) {
            tr.shut = true; b.trapped = 1.6; b.x = tr.x; b.y = tr.y - 4;
            this._snap(); this.stars(tr.x, tr.y, '#dfe8ff', 14);
            this.float(tr.x, tr.y - 34, 'SNAP! 🪤🐗', '#ffffff');
            this.say('Gotcha, boar! Haha!');
          }
        }
        if (!this.fleeing && !b.trapped && dp < 30 && this.invuln <= 0) {
          this.energy = Math.max(0, this.energy - 18);
          this.invuln = 0.9;
          b.vx = -b.vx; b.vy = -b.vy; move(b, -dpx / dp * 40, -dpy / dp * 40, 16);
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
      for (const f of this.flakes) { f.y += f.v * dt; f.x += Math.sin(this.time + f.y * 0.02) * 10 * dt; if (f.y > H) { f.y = -5; f.x = Math.random() * W; } }

      // Camera follows Nathaniel (also during the run home)
      const k = Math.min(1, dt * (this.fleeing ? 8 : 6));
      if (!this.camFrozen) { this.cam.x += (p.x - this.cam.x) * k; this.cam.y += (p.y - this.cam.y) * k; }
    }
    _startFlee() {
      this.fleeing = true;
      if (this.hasSword) { this.hasSword = false; this.sword = { x: this.p.x + 18, y: this.p.y + 14, onGround: true }; }
      this.say('Whoa! Run home!');
      const p = this.p, pts = [];
      if (this.insideBarn()) pts.push({ x: 1252, y: BARN_DOOR.y }); // v2.0.16: out the barn door first
      else if (this.insideShed()) pts.push({ x: 1246, y: 765 });     // v2.0.16: out the shed's open side
      if (p.x > 900) pts.push({ x: 1240, y: 600 }, { x: 585, y: 600 }); // east/barn side: northern lane, never through the porch rails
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
      const centre = view && view.cameraCenter
        ? view.cameraCenter(this.cam.x, this.cam.y, W, H)
        : { x: this.cam.x, y: this.cam.y, halfW: vw / zoom / 2, halfH: vh / zoom / 2 };
      const cx = centre.x, cy = centre.y;
      ctx.save();
      ctx.translate(vw / 2, vh / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);

      // snowy padding outside the plot, then the yard itself
      if (view && view.drawExteriorSnow) {
        view.drawExteriorSnow(cx - centre.halfW, cy - centre.halfH, cx + centre.halfW, cy + centre.halfH,
          W, H, '#cfdfef', 'rgba(140, 175, 215, 0.4)');
      }
      // snow ground
      ctx.fillStyle = '#eef4fb'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(180,200,225,0.35)';
      for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse((i * 137) % W, (i * 251) % H, 40, 10, 0, 0, 7); ctx.fill(); }
      // plot fence
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, W - 28, H - 28);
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
      this._pen(ctx, SOLIDS[2], 'Kajtek'); this._pen(ctx, SOLIDS[3], 'Shrek');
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
      for (const d of this.dogs) ents.push({ y: d.y, f: () => this._dog(ctx, d) });
      for (const b of this.boars) if (b.alive) ents.push({ y: b.y, f: () => this._boar(ctx, b) });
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
          (this.snowSmashed ? '   ☃️ ' + this.snowSmashed : ''), vw / 2, by + 40); }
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
    _pen(ctx, s, name) {
      ctx.fillStyle = '#dfe7ef'; ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 5; ctx.strokeRect(s.x, s.y, s.w, s.h);
      ctx.lineWidth = 3; for (let x = s.x; x <= s.x + s.w; x += 22) { ctx.beginPath(); ctx.moveTo(x, s.y); ctx.lineTo(x, s.y + 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, s.y + s.h - 8); ctx.lineTo(x, s.y + s.h); ctx.stroke(); }
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(s.x + s.w / 2 - 30, s.y + s.h - 26, 60, 18);
      ctx.fillStyle = '#fff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(name.toUpperCase(), s.x + s.w / 2, s.y + s.h - 13);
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
    _player(ctx) {
      const p = this.p, t = this.time;
      if (this.invuln > 0 && Math.floor(t * 16) % 2) ctx.globalAlpha = 0.5;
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
      ctx.globalAlpha = 1;
      if (global.Characters.drawNameTag) global.Characters.drawNameTag(ctx, 'nathaniel', p.x, p.y, null);
    }
  }
  WinterYard.W = W; WinterYard.H = H;
  global.WinterYard = WinterYard;
})(window);

