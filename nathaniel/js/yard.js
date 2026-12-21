// Winter Yard (v2.0.5, layout from Kamil's sketch): porch, bronze Audi, Kajtek & Shrek pens, frozen pool, washing lines,
// tree-lined road with wild boars, sword fight, energy bar with auto-run home, Barn with 2 bear traps.
(function (global) {
  'use strict';
  const W = 1500, H = 1100;
  // v2.0.5: layout 1:1 from Kamil's sketch - DOM along the BOTTOM, flat porch at its right end (open to the LEFT, NO steps),
  // STODOLA on the right, AUDI in front of DOM, KAJTEK top-right, SHREK top-centre-left + 4 pines, clotheslines far left,
  // diagonal pine-lined forest road in the top-left corner.
  const DOOR = { x: 1180, y: 830 };
  const SPAWN = { x: 1180, y: 806 };
  const SOLIDS = [
    { x: 500, y: 850, w: 740, h: 250, kind: 'house' },
    { x: 1236, y: 762, w: 10, h: 92 },               // porch right rail
    { x: 1110, y: 762, w: 136, h: 8 },               // porch top rail (flat porch, open to the LEFT, no steps)
    { x: 782, y: 642, w: 176, h: 78, kind: 'audi' }, // v2.0.5: Audi centred on DOM, a bit lower, beside the curved driveway
    { x: 1270, y: 20, w: 212, h: 222, kind: 'pen' }, // Kajtek (top-right)
    { x: 740, y: 20, w: 212, h: 222, kind: 'pen' },  // Shrek (top, left of Kajtek)
    { x: 1310, y: 440, w: 172, h: 220, kind: 'barn' }, // Stodola (right edge)
    { x: 290, y: 846, w: 210, h: 10 },               // short fence divider left of DOM
  ];
  const POOL = { x: 850, y: 405, r: 92 };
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
    for (let vy = 70, k = 0; vy <= 500; vy += 52, k++) PINES.push({ x: 660 + (k & 1) * 18, y: vy }); // v2.0.5: pines from the top edge (no vertical road)
  PINES.sort((a, b) => a.y - b.y);

  function circRect(cx, cy, r, s) {
    const nx = Math.max(s.x, Math.min(cx, s.x + s.w)), ny = Math.max(s.y, Math.min(cy, s.y + s.h));
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }
  function free(x, y, r) {
    if (x < 20 + r || y < 20 + r || x > W - 20 - r || y > H - 20 - r) return false;
    if (Math.hypot(x - POOL.x, y - POOL.y) < POOL.r + r) return false;
    for (const s of SOLIDS) if (circRect(x, y, r, s)) return false;
    return true;
  }
  function move(o, dx, dy, r) {
    if (free(o.x + dx, o.y, r)) o.x += dx;
    if (free(o.x, o.y + dy, r)) o.y += dy;
  }
  function dirOf(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return Math.abs(c) > Math.abs(s) ? (c > 0 ? 'right' : 'left') : (s > 0 ? 'down' : 'up');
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
      this.p = { x: SPAWN.x, y: SPAWN.y, facing: Math.PI, walk: 0, r: 15 };
      this.energy = 100;
      this.invuln = 0;
      this.hasSword = false;
      this.sword = { x: 640, y: 520, onGround: true };
      this.swing = 0;
      this.fleeing = false;
      this.fleePts = [];
      this.kills = 0;
      this.bubble = ''; this.bubbleT = 0;
      this.audiCd = 0; this.petVoiceCd = 0; this.camFrozen = false;
      this.trapsInBarn = 2; this.trapsCarried = 0; this.traps = [];
      this.fx = []; this.texts = []; this.prints = [];
      this.boars = Array.from({ length: 5 }, (_, i) => this._newBoar(i));
      this.dogs = [
        { name: 'Kajtek', pen: SOLIDS[4], x: 1380, y: 130, tx: 1380, ty: 130, pal: 'kajtek', dir: 'down', walk: 0, moving: false, barkCd: 0, bubbleT: 0, wag: 0 },
        { name: 'Shrek',  pen: SOLIDS[5], x: 846, y: 130, tx: 846, ty: 130, pal: 'shrek', dir: 'down', walk: 0, moving: false, barkCd: 0, bubbleT: 0, wag: 0 },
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
    nearDog() { let best = null, bd = 78; for (const d of this.dogs) { const k = Math.hypot(d.x - this.p.x, d.y - this.p.y); if (k < bd) { bd = k; best = d; } } return best; }
    canSetTrap() {
      if (this.trapsCarried <= 0 || this.nearBarn()) return false;
      if (this.p.x > 1100 && this.p.y > 752) return false; // not on the porch
      return true;
    }
    getAction() {
      if (this.fleeing) return null;
      if (this.nearDoor()) return { icon: '🚪', text: 'GO INSIDE' };
      if (this.nearSword()) return { icon: '⚔️', text: 'PICK UP SWORD' };
      if (this.nearBarn() && this.trapsInBarn > 0 && this.trapsCarried < 2) return { icon: '🪤', text: 'TAKE TRAP' };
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
      if (this.nearBarn() && this.trapsInBarn > 0 && this.trapsCarried < 2) {
        this.trapsInBarn--; this.trapsCarried++;
        this.say(this.trapsCarried === 2 ? 'Two traps! Hehe!' : 'A bear trap!'); this._clank(); return;
      }
      const dg = this.nearDog();
      if (dg) {
        dg.wagBoost = 2; dg.dir = global.Animals.dirFrom(this.p.x - dg.x, this.p.y - dg.y, dg.dir);
        this.say('Hey ' + dg.name + (dg.name === 'Kajtek' ? ', good boy!' : '! Who\'s a good dog?'));
        for (let i = 0; i < 4; i++) this.fx.push({ x: dg.x + (Math.random() - 0.5) * 30, y: dg.y - 24, vx: (Math.random() - 0.5) * 60, vy: -80 - Math.random() * 60, life: 0.9, c: '#ff6fa5' });
        this.float(dg.x, dg.y - 40, '❤️', '#ff6fa5');
        if (this.petVoiceCd <= 0) { this.petVoiceCd = 2.2; this.audio.speak && this.audio.speak('nath_pet_' + dg.name.toLowerCase(), true, null, 1.0); }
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
      return true;
    }
    _defeat(b, txt) {
      b.alive = false; b.respawn = 10;
      this.kills++;
      this.stars(b.x, b.y, '#ffe866', 16);
      this.float(b.x, b.y - 30, txt, '#ffe866');
      this._squeal();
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
    _squeal() { this._tone('sawtooth', 900, 1500, 0.22, 0.1); }
    _bark() { this._tone('square', 420, 220, 0.11, 0.12); setTimeout(() => this._tone('square', 440, 230, 0.1, 0.12), 170); }

    update(dt, input) {
      if (!this.active) return;
      this.time += dt;
      const p = this.p;
      if (this.bubbleT > 0) this.bubbleT -= dt;
      if (this.invuln > 0) this.invuln -= dt;
      if (this.swing > 0) this.swing = Math.max(0, this.swing - dt);
      if (this.audiCd > 0) this.audiCd -= dt;
      if (this.petVoiceCd > 0) this.petVoiceCd -= dt;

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
      if (mx || my) {
        const ox = p.x, oy = p.y;
        move(p, mx * speed * dt, my * speed * dt, p.r);
        if (this.fleeing && Math.hypot(p.x - ox, p.y - oy) < 0.5) { p.x += mx * speed * dt; p.y += my * speed * dt; } // never stall on the run home
        p.facing = Math.atan2(my, mx);
        p.walk += dt * 13;
        if (Math.random() < dt * 8) this.prints.push({ x: p.x, y: p.y + 16, life: 6 });
      }

      // Audi line
      const audi = SOLIDS[3];
      if (!this.fleeing && this.audiCd <= 0 && circRect(p.x, p.y, 48, audi)) {
        this.audiCd = 8;
        this.say('Oh, Audi! Cioci is rich!');
        this.audio.speak && this.audio.speak('nath_audi', true, null, 1.0);
      }

      // Dogs
      for (const dg of this.dogs) {
        dg.wag += dt * 14;
        if (dg.bubbleT > 0) dg.bubbleT -= dt;
        if (dg.barkCd > 0) dg.barkCd -= dt;
        const pen = dg.pen;
        const near = circRect(p.x, p.y, 120, pen);
        if (near) { dg.tx = Math.max(pen.x + 24, Math.min(pen.x + pen.w - 24, p.x)); dg.ty = Math.max(pen.y + 24, Math.min(pen.y + pen.h - 24, p.y)); }
        else if (Math.hypot(dg.tx - dg.x, dg.ty - dg.y) < 6) { dg.tx = pen.x + 30 + Math.random() * (pen.w - 60); dg.ty = pen.y + 30 + Math.random() * (pen.h - 60); }
        const dx = dg.tx - dg.x, dy = dg.ty - dg.y, d = Math.hypot(dx, dy);
        dg.moving = d > 2;
        if (dg.moving) { dg.x += dx / d * Math.min(d, (near ? 140 : 55) * dt); dg.y += dy / d * Math.min(d, (near ? 140 : 55) * dt); dg.dir = global.Animals.dirFrom(dx, dy, dg.dir); dg.walk += dt * (near ? 20 : 11); }
        else if (near) dg.dir = global.Animals.dirFrom(p.x - dg.x, p.y - dg.y, dg.dir);
        if (dg.wagBoost > 0) dg.wagBoost -= dt;
        if (near && dg.barkCd <= 0) { dg.barkCd = 4.5; dg.bubbleT = 1.4; this._bark(); }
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
          // v2.0.5: stay on the diagonal forest road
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
      for (const tr of this.traps) if (tr.shut) tr.t += dt;

      for (let i = this.fx.length - 1; i >= 0; i--) { const f = this.fx[i]; f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 400 * dt; if (f.life <= 0) this.fx.splice(i, 1); }
      for (let i = this.texts.length - 1; i >= 0; i--) { const t = this.texts[i]; t.life -= dt; t.y -= 30 * dt; if (t.life <= 0) this.texts.splice(i, 1); }
      for (let i = this.prints.length - 1; i >= 0; i--) { this.prints[i].life -= dt; if (this.prints[i].life <= 0) this.prints.splice(i, 1); }
      if (this.prints.length > 120) this.prints.shift();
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
      if (p.x > 1130 && p.y < 700) pts.push({ x: 1200, y: 700 }); // barn side: come down along the right edge first
      pts.push({ x: 1070, y: 700 }, { x: 1070, y: 800 }, { x: 1130, y: 806 }, { x: SPAWN.x, y: SPAWN.y }, { x: DOOR.x, y: DOOR.y + 4 });
      this.fleePts = pts;
    }

    // ---------- RENDER ----------
    render(ctx, vw, vh, zoom) {
      const t = this.time;
      const halfW = vw / zoom / 2, halfH = vh / zoom / 2;
      const cx = Math.max(halfW, Math.min(W - halfW, this.cam.x));
      const cy = Math.max(halfH, Math.min(H - halfH, this.cam.y));
      ctx.save();
      ctx.fillStyle = '#0d1a2b'; ctx.fillRect(0, 0, vw, vh);
      ctx.translate(vw / 2, vh / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);

      // snow ground
      ctx.fillStyle = '#eef4fb'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(180,200,225,0.35)';
      for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse((i * 137) % W, (i * 251) % H, 40, 10, 0, 0, 7); ctx.fill(); }
      // plot fence
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, W - 28, H - 28);
      // diagonal forest road into the top-left corner (pines drawn along BOTH edges)
      ctx.save(); ctx.translate(RC.x, RC.y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#e2e8ee'; ctx.fillRect(-440, -ROAD_HALF - 12, 880, 2 * ROAD_HALF + 24);
      ctx.fillStyle = '#9c8b74'; ctx.fillRect(-440, -ROAD_HALF, 880, 2 * ROAD_HALF); // v2.0.5: gravel (szuter), no markings
      for (let i = 0; i < 260; i++) { const gx = -440 + ((i * 97) % 880), gy = -ROAD_HALF + 4 + ((i * 53) % (2 * ROAD_HALF - 8));
        ctx.fillStyle = i % 3 === 0 ? '#7a6b58' : (i % 3 === 1 ? '#b5a68f' : '#6d6253'); ctx.beginPath(); ctx.arc(gx, gy, 1.5 + (i % 3), 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(245,249,253,0.75)';
      for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(-420 + ((i * 131) % 860), ((i * 29) % 90) - 45, 6 + (i % 4) * 3, 4 + (i % 3) * 2, i * 0.9, 0, 7); ctx.fill(); }
      ctx.restore();
      // v2.0.5: curved gravel driveway: diagonal road end -> sweeps past Audi -> porch, with a branch up to the barn
      const drive = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(560, 560); ctx.bezierCurveTo(640, 640, 690, 770, 870, 770); ctx.quadraticCurveTo(1010, 770, 1100, 800); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(1000, 772); ctx.bezierCurveTo(1150, 760, 1270, 720, 1284, 600); ctx.stroke(); };
      drive(2 * ROAD_HALF + 24, '#e2e8ee'); drive(2 * ROAD_HALF - 20, '#9c8b74');
      for (let i = 0; i < 160; i++) { const t = (i * 0.618) % 1, u = 1 - t;
        const gx = u*u*u*560 + 3*u*u*t*640 + 3*u*t*t*690 + t*t*t*870 + ((i * 37) % 60) - 30, gy = u*u*u*560 + 3*u*u*t*640 + 3*u*t*t*770 + t*t*t*770 + ((i * 53) % 50) - 25;
        ctx.fillStyle = i % 3 === 0 ? '#7a6b58' : (i % 3 === 1 ? '#b5a68f' : '#6d6253'); ctx.beginPath(); ctx.arc(gx, gy, 1.5 + (i % 3), 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(245,249,253,0.75)';
      for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse(900 + i * 38, 770 + ((i * 29) % 20) - 10, 7, 4, i, 0, 7); ctx.fill(); }
      // short fence divider left of DOM + clotheslines just past it
      ctx.fillStyle = '#7a5230'; ctx.fillRect(290, 846, 210, 5);
      for (let fx = 290; fx <= 500; fx += 30) ctx.fillRect(fx - 2, 838, 5, 20);
      ctx.fillStyle = '#fff'; ctx.fillRect(290, 843, 210, 3);
      for (const ly of [940, 1022]) {
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(116, ly - 44, 6, 50); ctx.fillRect(436, ly - 44, 6, 50);
        ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(119, ly - 40); ctx.quadraticCurveTo(279, ly - 26, 439, ly - 40); ctx.stroke();
        const cols = ['#d33', '#2a6', '#fff', '#36c', '#ffb300', '#d33'];
        for (let k = 0; k < 6; k++) {
          const x = 134 + k * 50, sw = Math.sin(t * 2 + k) * 3;
          ctx.fillStyle = cols[k]; ctx.fillRect(x + sw, ly - 34, 24, k % 2 ? 28 : 19);
          ctx.fillStyle = '#8a6a3a'; ctx.fillRect(x + sw + 10, ly - 37, 3, 5);
        }
      }
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🧺 CLOTHESLINES', 279, 892);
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
      for (const wx of [540, 660, 780, 900, 1030]) {
        ctx.fillStyle = '#4a2a15'; ctx.fillRect(wx - 3, hs.y + 12, 58, 40);
        ctx.fillStyle = 'rgba(255,226,140,' + (0.85 + 0.1 * Math.sin(t * 2 + wx)) + ')'; ctx.fillRect(wx, hs.y + 15, 52, 34);
        ctx.fillStyle = '#4a2a15'; ctx.fillRect(wx + 24, hs.y + 15, 4, 34); ctx.fillRect(wx, hs.y + 30, 52, 3);
        ctx.fillStyle = '#fff'; ctx.fillRect(wx - 4, hs.y + 52, 60, 4);
      }
      // flat porch at the right end of DOM: same level as the house, no steps, open to the LEFT
      const px0 = 1112, py0 = 766, pw = 128, ph = 84;
      ctx.fillStyle = '#c8a070'; ctx.fillRect(px0, py0, pw, ph);
      ctx.strokeStyle = 'rgba(90,60,30,0.35)'; ctx.lineWidth = 1.5;
      for (let ix = px0 + 16; ix < px0 + pw; ix += 16) { ctx.beginPath(); ctx.moveTo(ix, py0); ctx.lineTo(ix, py0 + ph); ctx.stroke(); }
      ctx.fillStyle = '#7a5230'; ctx.fillRect(1236, 762, 10, 92); ctx.fillRect(1110, 762, 136, 8);
      ctx.fillStyle = '#9a6a3c'; for (const rx of [1114, 1160, 1206]) ctx.fillRect(rx, 758, 6, 16); ctx.fillRect(1236, 850, 10, 6);
      ctx.fillStyle = '#fff'; ctx.fillRect(1110, 758, 136, 4); ctx.fillRect(1238, 762, 6, 90);
      ctx.fillStyle = 'rgba(90,60,30,0.75)'; ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⬅', 1138, 826);
      this._door(ctx, DOOR.x, hs.y, t);
      // pens
      this._pen(ctx, SOLIDS[4], 'Kajtek'); this._pen(ctx, SOLIDS[5], 'Shrek');
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
      // barn
      this._barn(ctx, SOLIDS[6]);
      // bronze Audi (perpendicular to house)
      this._audi(ctx, SOLIDS[3]);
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
      for (const d of this.dogs) ents.push({ y: d.y, f: () => this._dog(ctx, d) });
      for (const b of this.boars) if (b.alive) ents.push({ y: b.y, f: () => this._boar(ctx, b) });
      ents.push({ y: this.p.y, f: () => this._player(ctx) });
      ents.sort((a, b) => a.y - b.y).forEach((e) => e.f());
      for (const f of this.fx) { ctx.fillStyle = f.c; ctx.font = '14px sans-serif'; ctx.fillText('✦', f.x, f.y); }
      for (const tx of this.texts) { ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(tx.t, tx.x, tx.y); ctx.fillStyle = tx.c; ctx.fillText(tx.t, tx.x, tx.y); }
      if (this.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble) global.Characters.drawSpeechBubble(ctx, this.bubble, this.p.x, this.p.y - 52, 'normal');
      // snowfall
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (const f of this.flakes) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
      ctx.restore();

      // HUD: energy bar + traps + boars
      const bw = Math.min(200, vw - 60), bx = (vw - bw) / 2, by = 92;
      ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fillRect(bx - 5, by - 4, bw + 10, 26);
      const e = this.energy / 100;
      ctx.fillStyle = this.energy <= 30 ? '#ff5a5a' : this.energy <= 55 ? '#ffc83d' : '#5be37d';
      ctx.globalAlpha = 0.9; ctx.fillRect(bx, by, bw * e, 18); ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚡ ENERGY ' + Math.round(this.energy) + '%', vw / 2, by + 14);
      ctx.font = '900 13px sans-serif';
      ctx.fillText((this.hasSword ? '⚔️ ' : '') + '🪤 x' + this.trapsCarried + '   🐗 ' + this.kills, vw / 2, by + 40);
      if (this.fleeing) { ctx.fillStyle = '#ffe866'; ctx.font = '900 20px sans-serif'; ctx.fillText('🏃 RUN HOME!', vw / 2, by + 66); }
    }
    _door(ctx, cx, top, t) {
      // v2.0.5: the same oak door as inside: wooden frame cut into the wall, 2 panels, brass knob, doormat, warm porch lamp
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
    _barn(ctx, s) {
      ctx.fillStyle = '#a3342b'; ctx.fillRect(s.x, s.y + 30, s.w, s.h - 30);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(s.x - 10, s.y + 34); ctx.lineTo(s.x + s.w / 2, s.y - 10); ctx.lineTo(s.x + s.w + 10, s.y + 34); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeRect(s.x + 10, s.y + 60, s.w - 20, s.h - 80);
      ctx.fillStyle = '#3a2416'; ctx.fillRect(s.x - 4, BARN_DOOR.y - 40, 16, 80); // open doorway on the left side
      ctx.fillStyle = '#fff'; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BARN · STODOŁA', s.x + s.w / 2, s.y + 52);
      for (let i = 0; i < this.trapsInBarn; i++) this._trap(ctx, BARN_DOOR.x - 6, BARN_DOOR.y - 20 + i * 36, false, 0.75);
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
      if (d.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble) global.Characters.drawSpeechBubble(ctx, 'WOOF! WOOF! 🐕', d.x, d.y - 38, 'normal');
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
      global.Characters.drawCharacterSprite(ctx, 'nathaniel', p.x, p.y, { facing: p.facing, walkPhase: p.walk, time: t });
      const bob = Math.abs(Math.sin(p.walk)) * 3.2;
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
