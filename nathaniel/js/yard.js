// Winter Yard (v2.0.0): porch, bronze Audi, Kajtek & Shrek pens, frozen pool, washing lines,
// tree-lined road with wild boars, sword fight, energy bar with auto-run home, Barn with 2 bear traps.
(function (global) {
  'use strict';
  const W = 1500, H = 1100;
  const DOOR = { x: 1185, y: 262 };
  const SPAWN = { x: 1185, y: 290 };
  const SOLIDS = [
    { x: 760, y: 0, w: 480, h: 250, kind: 'house' },
    { x: 1236, y: 250, w: 10, h: 74 },              // porch right rail
    { x: 1120, y: 318, w: 126, h: 8 },              // porch bottom rail (exit is to the LEFT)
    { x: 1150, y: 420, w: 76, h: 170, kind: 'audi' },
    { x: 1270, y: 20, w: 212, h: 222, kind: 'pen' }, // Kajtek
    { x: 20, y: 480, w: 212, h: 240, kind: 'pen' },  // Shrek
    { x: 1310, y: 340, w: 172, h: 220, kind: 'barn' },
  ];
  const POOL = { x: 640, y: 660, r: 105 };
  const ROAD = { x0: 50, y0: 50, x1: 330, y1: 360 };
  const BARN_DOOR = { x: 1284, y: 450 };
  // v2.0.2: diagonal road axis (centre, along-vector, perpendicular) shared by road, pines and boars
  const RC = { x: 190, y: 205 }, RU = { x: Math.SQRT1_2, y: -Math.SQRT1_2 }, RN = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
  const PINES = [];
  for (let tA = -300; tA <= 300; tA += 46) for (const side of [-1, 1]) {
    const off = (side > 0 ? 128 : -86) + side * ((tA / 46) & 1) * 10; // lower-right row pushed out so foliage (drawn upward) clears the road
    const px = RC.x + RU.x * tA + RN.x * off, py = RC.y + RU.y * tA + RN.y * off;
    if (px > 30 && px < 560 && py > 52 && py < 470) PINES.push({ x: px, y: py });
  }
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
      this.sword = { x: 930, y: 480, onGround: true };
      this.swing = 0;
      this.fleeing = false;
      this.fleePts = [];
      this.kills = 0;
      this.bubble = ''; this.bubbleT = 0;
      this.audiCd = 0;
      this.trapsInBarn = 2; this.trapsCarried = 0; this.traps = [];
      this.fx = []; this.texts = []; this.prints = [];
      this.boars = Array.from({ length: 5 }, (_, i) => this._newBoar(i));
      this.dogs = [
        { name: 'Kajtek', pen: SOLIDS[4], x: 1380, y: 130, tx: 1380, ty: 130, col: '#c8642a', ear: '#8a3d14', barkCd: 0, bubbleT: 0, wag: 0 },
        { name: 'Shrek',  pen: SOLIDS[5], x: 125, y: 600, tx: 125, ty: 600, col: '#1d1d22', ear: '#000', barkCd: 0, bubbleT: 0, wag: 0 },
      ];
      this.cam.x = this.p.x; this.cam.y = this.p.y;
      this.say("Brrr! It's snowy!");
    }
    _newBoar(i) {
      const tA = -150 + Math.random() * 300, pA = (Math.random() - 0.5) * 50;
      return { x: RC.x + RU.x * tA + RN.x * pA, y: RC.y + RU.y * tA + RN.y * pA, walk: Math.random() * 6,
        vx: 0, vy: 0, t: Math.random() * 2, alive: true, respawn: 0, trapped: 0, facing: 1, id: i };
    }
    say(t) { this.bubble = t; this.bubbleT = 2.2; }
    float(x, y, t, c) { this.texts.push({ x, y, t, c: c || '#fff', life: 1.4 }); }
    stars(x, y, c, n) { for (let i = 0; i < n; i++) this.fx.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 200, life: 0.8, c }); }

    nearDoor() { return Math.hypot(this.p.x - DOOR.x, this.p.y - DOOR.y) < 55; }
    nearSword() { return this.sword.onGround && Math.hypot(this.p.x - this.sword.x, this.p.y - this.sword.y) < 48; }
    nearBarn() { return Math.hypot(this.p.x - BARN_DOOR.x, this.p.y - BARN_DOOR.y) < 60; }
    canSetTrap() {
      if (this.trapsCarried <= 0 || this.nearBarn()) return false;
      if (this.p.x > 1110 && this.p.y < 330) return false; // not on the porch
      return true;
    }
    getAction() {
      if (this.fleeing) return null;
      if (this.nearDoor()) return { icon: '🚪', text: 'GO INSIDE' };
      if (this.nearSword()) return { icon: '⚔️', text: 'PICK UP SWORD' };
      if (this.nearBarn() && this.trapsInBarn > 0 && this.trapsCarried < 2) return { icon: '🪤', text: 'TAKE TRAP' };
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
        if (d > 2) { dg.x += dx / d * Math.min(d, (near ? 140 : 55) * dt); dg.y += dy / d * Math.min(d, (near ? 140 : 55) * dt); dg.face = dx < 0 ? -1 : 1; }
        if (near && dg.barkCd <= 0) { dg.barkCd = 4.5; dg.bubbleT = 1.4; this._bark(); }
      }

      // Boars
      for (const b of this.boars) {
        if (!b.alive) { b.respawn -= dt; if (b.respawn <= 0) Object.assign(b, this._newBoar(b.id)); continue; }
        if (b.trapped > 0) { b.trapped -= dt; if (b.trapped <= 0) { this._defeat(b, '+1 BOAR! 🪤'); } continue; }
        const dpx = p.x - b.x, dpy = p.y - b.y, dp = Math.hypot(dpx, dpy);
        let sp = 60;
        if (!this.fleeing && dp < 250) { b.vx = dpx / dp; b.vy = dpy / dp; sp = 115; }
        else {
          b.t -= dt;
          if (b.t <= 0) { const a = Math.random() * Math.PI * 2; b.vx = Math.cos(a); b.vy = Math.sin(a); b.t = 1 + Math.random() * 2; }
          // v2.0.2: stay on the diagonal forest road
          const ox = b.x - RC.x, oy = b.y - RC.y, al = ox * RU.x + oy * RU.y, pe = ox * RN.x + oy * RN.y;
          const vn = b.vx * RN.x + b.vy * RN.y, vu = b.vx * RU.x + b.vy * RU.y;
          if ((pe > 34 && vn > 0) || (pe < -34 && vn < 0)) { b.vx -= 2 * vn * RN.x; b.vy -= 2 * vn * RN.y; }
          if ((al > 200 && vu > 0) || (al < -200 && vu < 0)) { b.vx -= 2 * vu * RU.x; b.vy -= 2 * vu * RU.y; }
        }
        move(b, b.vx * sp * dt, b.vy * sp * dt, 16);
        b.walk = (b.walk || 0) + dt * sp * 0.16;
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
      this.cam.x += (p.x - this.cam.x) * k; this.cam.y += (p.y - this.cam.y) * k;
    }
    _startFlee() {
      this.fleeing = true;
      if (this.hasSword) { this.hasSword = false; this.sword = { x: this.p.x + 18, y: this.p.y + 14, onGround: true }; }
      this.say('Whoa! Run home!');
      const p = this.p, pts = [];
      if (p.x > 1100 && p.y > 400) pts.push({ x: 1060, y: p.y });
      pts.push({ x: 1060, y: 360 }, { x: 1100, y: 290 }, { x: SPAWN.x, y: SPAWN.y }, { x: DOOR.x, y: DOOR.y + 4 });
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
      // driveway exit (where the house ends) + gate gap
      ctx.fillStyle = '#c9cfd6'; ctx.fillRect(590, 0, 160, 330);
      ctx.fillStyle = '#eef4fb'; ctx.fillRect(590, 8, 160, 12);
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('EXIT ⬆', 670, 48);
      // road to the top-left with pine trees on both sides
      ctx.save(); ctx.translate(RC.x, RC.y); ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#e2e8ee'; ctx.fillRect(-340, -66, 680, 132);
      ctx.fillStyle = '#b8a890'; ctx.fillRect(-340, -55, 680, 110);
      ctx.strokeStyle = 'rgba(120,100,80,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([18, 14]);
      ctx.beginPath(); ctx.moveTo(-340, -18); ctx.lineTo(340, -18); ctx.moveTo(-340, 18); ctx.lineTo(340, 18); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      for (const pn of PINES) this._pine(ctx, pn.x, pn.y);
      // washing lines (left of the exit)
      for (const ly of [110, 190]) {
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(330, ly - 40, 6, 46); ctx.fillRect(540, ly - 40, 6, 46);
        ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(333, ly - 36); ctx.quadraticCurveTo(438, ly - 22, 543, ly - 36); ctx.stroke();
        const cols = ['#d33', '#2a6', '#fff', '#36c', '#d33'];
        for (let k = 0; k < 5; k++) {
          const x = 355 + k * 38, sw = Math.sin(t * 2 + k) * 3;
          ctx.fillStyle = cols[k]; ctx.fillRect(x + sw, ly - 30, 22, k % 2 ? 26 : 18);
        }
      }
      // footprints
      for (const f of this.prints) { ctx.fillStyle = 'rgba(120,140,170,' + Math.min(0.4, f.life / 6) + ')'; ctx.beginPath(); ctx.ellipse(f.x, f.y, 4, 2.5, 0, 0, 7); ctx.fill(); }
      // frozen round pool
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(POOL.x, POOL.y, POOL.r + 12, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(POOL.x - 30, POOL.y - 30, 10, POOL.x, POOL.y, POOL.r);
      g.addColorStop(0, '#e6fbff'); g.addColorStop(1, '#7cc4e8'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(POOL.x, POOL.y, POOL.r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(POOL.x - 50, POOL.y - 20); ctx.lineTo(POOL.x + 10, POOL.y - 55); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.4 * Math.sin(t * 3)) + ')'; ctx.beginPath(); ctx.arc(POOL.x + 30, POOL.y - 40, 4, 0, 7); ctx.fill();
      // house + porch
      const hs = SOLIDS[0];
      ctx.fillStyle = '#b86b4b'; ctx.fillRect(hs.x, hs.y, hs.w, hs.h);
      ctx.fillStyle = '#fff'; ctx.fillRect(hs.x, hs.y, hs.w, 18);
      ctx.fillStyle = '#ffe9a8'; for (const wx of [830, 960, 1080]) ctx.fillRect(wx, 120, 60, 60);
      ctx.fillStyle = '#c8a070'; ctx.fillRect(1120, 250, 120, 70);
      this._door(ctx, DOOR.x, 250, t);
      ctx.fillStyle = '#7a5230'; ctx.fillRect(1236, 250, 10, 74); ctx.fillRect(1120, 318, 126, 8);
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 13px sans-serif'; ctx.fillText('⬅ PORCH', 1172, 310);
      // pens
      this._pen(ctx, SOLIDS[4], 'Kajtek'); this._pen(ctx, SOLIDS[5], 'Shrek');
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
      const bw = Math.min(260, vw - 40), bx = (vw - bw) / 2, by = 104;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx - 6, by - 6, bw + 12, 34);
      const e = this.energy / 100;
      ctx.fillStyle = this.energy <= 30 ? '#ff5a5a' : this.energy <= 55 ? '#ffc83d' : '#5be37d';
      ctx.fillRect(bx, by, bw * e, 22);
      ctx.fillStyle = '#fff'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚡ ENERGY ' + Math.round(this.energy) + '%', vw / 2, by + 16);
      ctx.font = '900 13px sans-serif';
      ctx.fillText((this.hasSword ? '⚔️ ' : '') + '🪤 x' + this.trapsCarried + '   🐗 ' + this.kills, vw / 2, by + 46);
      if (this.fleeing) { ctx.fillStyle = '#ffe866'; ctx.font = '900 20px sans-serif'; ctx.fillText('🏃 RUN HOME!', vw / 2, by + 74); }
    }
    _door(ctx, cx, by, t) {
      // v2.0.2: same oak door as inside: frame, 2 panels, brass knob, doormat, warm porch lamp
      ctx.fillStyle = '#4a2a15'; ctx.fillRect(cx - 30, by - 70, 60, 72);
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(cx - 24, by - 64, 48, 64);
      ctx.strokeStyle = '#5e3a1b'; ctx.lineWidth = 2;
      ctx.strokeRect(cx - 19, by - 59, 38, 24); ctx.strokeRect(cx - 19, by - 30, 38, 24);
      ctx.fillStyle = '#b8892c'; ctx.fillRect(cx + 13, by - 36, 5, 14);
      ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(cx + 15.5, by - 29, 3.6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,130,' + (0.35 + 0.1 * Math.sin(t * 3)) + ')'; ctx.beginPath(); ctx.arc(cx + 40, by - 52, 16, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(cx + 40, by - 52, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#6e4326'; ctx.fillRect(cx - 26, by + 2, 52, 14);
      ctx.strokeStyle = '#c9a15a'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 22, by + 5, 44, 8);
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
      ctx.fillStyle = '#fff'; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BARN', s.x + s.w / 2, s.y + 52);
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
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(s.x + 4, s.y + 6, s.w, s.h);
      ctx.fillStyle = '#8a6a32'; if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 18); ctx.fill(); } else ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = '#a8853f'; ctx.fillRect(s.x + 8, s.y + 50, s.w - 16, 70);
      ctx.fillStyle = '#2a3b4c'; ctx.fillRect(s.x + 10, s.y + 34, s.w - 20, 18); ctx.fillRect(s.x + 10, s.y + 120, s.w - 20, 14);
      ctx.fillStyle = '#fff'; ctx.fillRect(s.x + 6, s.y + 4, s.w - 12, 8); // snow on bonnet edge
      ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(s.x + 22 + i * 11, s.y + 20, 6, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(s.x + 6, s.y + 1, 14, 5); ctx.fillRect(s.x + s.w - 20, s.y + 1, 14, 5);
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('AUDI', s.x + s.w / 2, s.y + s.h + 16);
      ctx.restore();
    }
    _dog(ctx, d) {
      const wag = Math.sin(d.wag) * 0.6;
      ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.face || 1, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 12, 20, 6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = d.col; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(-26, -12 + wag * 8); ctx.stroke();
      ctx.fillStyle = d.col; ctx.beginPath(); ctx.ellipse(0, 0, 18, 10, 0, 0, 7); ctx.fill();
      ctx.fillRect(-12, 6, 4, 8); ctx.fillRect(8, 6, 4, 8);
      ctx.beginPath(); ctx.arc(16, -8, 9, 0, 7); ctx.fill();
      ctx.fillStyle = d.ear; ctx.beginPath(); ctx.ellipse(12, -14, 4, 7, -0.4, 0, 7); ctx.fill();
      ctx.fillStyle = d.name === 'Shrek' ? '#9f9' : '#000'; ctx.beginPath(); ctx.arc(19, -10, 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(25, -7, 2.2, 0, 7); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeText(d.name, d.x, d.y - 24); ctx.fillText(d.name, d.x, d.y - 24);
      if (d.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble) global.Characters.drawSpeechBubble(ctx, 'WOOF! WOOF! 🐕', d.x, d.y - 34, 'normal');
    }
    _boar(ctx, b) {
      // v2.0.2: bristly wild boar, 3/4 side view, 4 animated legs
      const moving = !(b.trapped > 0) && (Math.abs(b.vx) + Math.abs(b.vy)) > 0.05;
      const ph = b.walk || 0, bob = moving ? Math.abs(Math.sin(ph)) * 1.6 : 0;
      ctx.save(); ctx.translate(b.x, b.y);
      if (b.trapped > 0) ctx.rotate(Math.sin(this.time * 30) * 0.12);
      ctx.scale(b.facing, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(2, 15, 24, 6, 0, 0, 7); ctx.fill();
      const leg = (hx, phase, col) => {
        const sw = moving ? Math.sin(ph + phase) * 0.55 : 0;
        ctx.save(); ctx.translate(hx, 5 - bob); ctx.rotate(sw);
        ctx.fillStyle = col; ctx.fillRect(-2.5, 0, 5, 10);
        ctx.fillStyle = '#16100a'; ctx.fillRect(-3, 9, 6, 3);
        ctx.restore();
      };
      // far legs (darker, opposite phase)
      leg(-11, Math.PI, '#2c1c10'); leg(11, 0, '#2c1c10');
      ctx.translate(0, -bob);
      // curly tail
      ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(-20, -3); ctx.bezierCurveTo(-28, -8 + Math.sin(this.time * 9) * 2, -30, 2, -25, 0); ctx.stroke();
      // body
      ctx.fillStyle = '#4a2f1c'; ctx.beginPath(); ctx.ellipse(0, 0, 21, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6b4a31'; ctx.beginPath(); ctx.ellipse(2, 5, 15, 5, 0, 0, 7); ctx.fill();
      // bristly mane along the back
      ctx.fillStyle = '#24160b';
      for (let i = -16; i <= 12; i += 4) { ctx.beginPath(); ctx.moveTo(i, -9); ctx.lineTo(i + 2, -15 - (i > -4 && i < 8 ? 2 : 0)); ctx.lineTo(i + 4, -9); ctx.fill(); }
      // head wedge
      ctx.fillStyle = '#3f2717'; ctx.beginPath();
      ctx.moveTo(12, -10); ctx.quadraticCurveTo(24, -9, 31, -3); ctx.lineTo(31, 5); ctx.quadraticCurveTo(22, 10, 12, 8); ctx.closePath(); ctx.fill();
      // pointy ear
      ctx.fillStyle = '#2c1c10'; ctx.beginPath(); ctx.moveTo(14, -9); ctx.lineTo(16, -20); ctx.lineTo(21, -9); ctx.fill();
      ctx.fillStyle = '#8a5a44'; ctx.beginPath(); ctx.moveTo(15.5, -10); ctx.lineTo(16.5, -16); ctx.lineTo(19, -10); ctx.fill();
      // snout disc + nostrils
      ctx.fillStyle = '#b77a6a'; ctx.beginPath(); ctx.ellipse(32, 1, 3.5, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a1f18'; ctx.beginPath(); ctx.arc(32.6, -0.8, 0.9, 0, 7); ctx.arc(32.6, 2.8, 0.9, 0, 7); ctx.fill();
      // curved white tusks
      ctx.strokeStyle = '#fffbea'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(26, 6); ctx.quadraticCurveTo(30, 6, 30, 0); ctx.stroke();
      ctx.lineCap = 'butt';
      // eye + angry brow
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(21, -3, 2.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(21.7, -3, 1.3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#140c06'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(18, -7); ctx.lineTo(24, -5); ctx.stroke();
      ctx.translate(0, bob);
      // near legs
      leg(-13, 0, '#3a2414'); leg(9, Math.PI, '#3a2414');
      ctx.restore();
      if (b.trapped > 0) { ctx.fillStyle = '#ffe866'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💫', b.x, b.y - 24); }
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
