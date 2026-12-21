// House pets (v2.0.0): Sky (dog), Wednesday (cat stalking the aquarium), Eve (hamster), fish tank.
(function (global) {
  'use strict';
  const AQUA = { x: 1105, y: 922, w: 90, h: 44 };
  const AQUA_L = { x: 1080, y: 945 }, AQUA_R = { x: 1222, y: 945 };
  const CAGE = { x: 380, y: 925, w: 80, h: 52 };
  const SPOTS = [
    { x: 390, y: 270 }, { x: 560, y: 330 }, { x: 1000, y: 300 }, { x: 1250, y: 200 },
    { x: 330, y: 760 }, { x: 560, y: 820 }, { x: 980, y: 720 }, { x: 1250, y: 820 }, { x: 300, y: 880 },
  ];
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }

  class HousePets {
    constructor() {
      this.t = 0;
      this.hearts = [];
      this.bubbles = [];
      this.fish = Array.from({ length: 5 }, (_, i) => ({ x: Math.random() * 70, y: 8 + i * 6, v: 14 + Math.random() * 16, d: Math.random() < 0.5 ? -1 : 1, c: ['#ff8a2a', '#ffd23f', '#ff4f9a', '#4fc3ff', '#9bff6a'][i] }));
      this.sky = { id: 'sky', name: 'Sky', x: 420, y: 800, path: [], state: 'nap', timer: 6, face: 1, walk: 0 };
      this.wed = { id: 'wed', name: 'Wednesday', x: 1000, y: 760, path: [], state: 'go_l', timer: 0, face: 1, walk: 0 };
      this._route(this.wed, AQUA_L);
    }
    _route(pet, to) {
      const pts = global.GameMap.findPath ? global.GameMap.findPath(pet.x, pet.y, to.x, to.y) : null;
      pet.path = pts || [to];
    }
    _walk(pet, dt, sp) {
      const wp = pet.path[0];
      if (!wp) return true;
      const dx = wp.x - pet.x, dy = wp.y - pet.y, d = Math.hypot(dx, dy);
      if (d < 6) { pet.path.shift(); return pet.path.length === 0; }
      const k = Math.min(d, sp * dt);
      pet.x += dx / d * k; pet.y += dy / d * k;
      if (Math.abs(dx) > 1) pet.face = dx < 0 ? -1 : 1;
      pet.walk += dt * 12;
      return false;
    }
    update(dt) {
      this.t += dt;
      for (const f of this.fish) { f.x += f.d * f.v * dt; if (f.x < 4 || f.x > AQUA.w - 10) f.d = -f.d; }
      for (let i = this.hearts.length - 1; i >= 0; i--) { const h = this.hearts[i]; h.life -= dt; h.y -= 26 * dt; if (h.life <= 0) this.hearts.splice(i, 1); }
      for (let i = this.bubbles.length - 1; i >= 0; i--) { const b = this.bubbles[i]; b.life -= dt; if (b.life <= 0) this.bubbles.splice(i, 1); }
      // Sky: mostly naps, sometimes strolls through the whole house
      const s = this.sky;
      s.timer -= dt;
      if (s.state === 'nap' && s.timer <= 0) { s.state = 'walk'; this._route(s, rnd(SPOTS)); }
      else if (s.state === 'walk' && this._walk(s, dt, 45)) { s.state = 'nap'; s.timer = 10 + Math.random() * 10; }
      // Wednesday: stalks the aquarium from one side, then the other, wanders off, comes back
      const w = this.wed;
      w.timer -= dt;
      if (w.state === 'go_l' && this._walk(w, dt, 70)) { w.state = 'stare_l'; w.timer = 4; w.face = 1; }
      else if (w.state === 'stare_l' && w.timer <= 0) { w.state = 'go_r'; this._route(w, AQUA_R); }
      else if (w.state === 'go_r' && this._walk(w, dt, 70)) { w.state = 'stare_r'; w.timer = 4; w.face = -1; }
      else if (w.state === 'stare_r' && w.timer <= 0) { w.state = 'roam'; this._route(w, rnd(SPOTS)); }
      else if (w.state === 'roam' && this._walk(w, dt, 75)) { w.state = 'sit'; w.timer = 3 + Math.random() * 4; }
      else if (w.state === 'sit' && w.timer <= 0) { w.state = Math.random() < 0.5 ? 'go_l' : 'go_r'; this._route(w, w.state === 'go_l' ? AQUA_L : AQUA_R); }
    }
    nearest(px, py) {
      const c = [
        { id: 'sky', x: this.sky.x, y: this.sky.y, icon: '🐾', text: 'PET SKY' },
        { id: 'wed', x: this.wed.x, y: this.wed.y, icon: '🐾', text: 'PET WEDNESDAY' },
        { id: 'eve', x: CAGE.x + CAGE.w / 2, y: CAGE.y + CAGE.h / 2, icon: '🐹', text: 'HI EVE!' },
        { id: 'fish', x: AQUA.x + AQUA.w / 2, y: AQUA.y + AQUA.h / 2, icon: '🐠', text: 'WATCH FISH!' },
      ];
      let best = null, bd = 64;
      for (const o of c) { const d = Math.hypot(o.x - px, o.y - py); if (d < bd) { bd = d; best = o; } }
      return best;
    }
    interact(id) {
      let x, y, line;
      if (id === 'sky') { x = this.sky.x; y = this.sky.y; line = rnd(['Good boy, Sky!', 'Hi Sky!']); this.sky.wagBoost = 2.5; }
      else if (id === 'wed') { x = this.wed.x; y = this.wed.y; line = rnd(['Sneaky Wednesday!', 'Good kitty!']); this.wed.purr = 2.5; }
      else if (id === 'eve') { x = CAGE.x + CAGE.w / 2; y = CAGE.y; line = 'Look at little Eve!'; }
      else { x = AQUA.x + AQUA.w / 2; y = AQUA.y; line = 'Cool fishies!'; for (let i = 0; i < 8; i++) this.bubbles.push({ x: AQUA.x + 10 + Math.random() * 70, y: AQUA.y + 40, life: 1.6, s: 10 + Math.random() * 20 }); }
      if (id !== 'fish') for (let i = 0; i < 5; i++) this.hearts.push({ x: x + (Math.random() - 0.5) * 30, y: y - 20, life: 1.3 });
      return line;
    }
    _tag(ctx, name, x, y) {
      ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#000';
      ctx.strokeText(name, x, y); ctx.fillStyle = '#fff'; ctx.fillText(name, x, y);
    }
    draw(ctx) {
      const t = this.t;
      // aquarium
      ctx.fillStyle = '#4a3220'; ctx.fillRect(AQUA.x - 4, AQUA.y + AQUA.h - 2, AQUA.w + 8, 16);
      ctx.fillStyle = 'rgba(70,160,220,0.75)'; ctx.fillRect(AQUA.x, AQUA.y, AQUA.w, AQUA.h);
      ctx.fillStyle = '#d9c38a'; ctx.fillRect(AQUA.x, AQUA.y + AQUA.h - 7, AQUA.w, 7);
      ctx.strokeStyle = '#2f8a4a'; ctx.lineWidth = 2;
      for (const px of [14, 70]) { ctx.beginPath(); ctx.moveTo(AQUA.x + px, AQUA.y + AQUA.h - 6); ctx.quadraticCurveTo(AQUA.x + px + Math.sin(t * 2) * 5, AQUA.y + 20, AQUA.x + px, AQUA.y + 10); ctx.stroke(); }
      for (const f of this.fish) {
        ctx.save(); ctx.translate(AQUA.x + f.x + 3, AQUA.y + f.y); ctx.scale(f.d, 1);
        ctx.fillStyle = f.c; ctx.beginPath(); ctx.ellipse(0, 0, 5, 3, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-8, -3); ctx.lineTo(-8, 3); ctx.fill(); ctx.restore();
      }
      ctx.strokeStyle = '#cfeaff'; ctx.lineWidth = 2; ctx.strokeRect(AQUA.x, AQUA.y, AQUA.w, AQUA.h);
      for (const b of this.bubbles) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(b.x, b.y - (1.6 - b.life) * b.s * 2, 2.5, 0, 7); ctx.stroke(); }
      this._tag(ctx, '🐠 Fish', AQUA.x + AQUA.w / 2, AQUA.y - 6);
      // Eve's cage with wheel
      ctx.fillStyle = '#e9e2cf'; ctx.fillRect(CAGE.x, CAGE.y + CAGE.h - 8, CAGE.w, 8);
      ctx.strokeStyle = '#b0b8c0'; ctx.lineWidth = 1.5;
      for (let x = CAGE.x; x <= CAGE.x + CAGE.w; x += 6) { ctx.beginPath(); ctx.moveTo(x, CAGE.y); ctx.lineTo(x, CAGE.y + CAGE.h); ctx.stroke(); }
      ctx.strokeRect(CAGE.x, CAGE.y, CAGE.w, CAGE.h);
      const wx = CAGE.x + 54, wy = CAGE.y + 26, run = Math.sin(t * 0.4) > -0.2;
      ctx.strokeStyle = '#ff9fc6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(wx, wy, 16, 0, 7); ctx.stroke();
      ctx.save(); ctx.translate(wx, wy); ctx.rotate(run ? t * 6 : 0); ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke(); }
      ctx.restore();
      const hx = run ? wx : CAGE.x + 20, hy = run ? wy + 9 : CAGE.y + CAGE.h - 14;
      ctx.fillStyle = '#f4f1ec'; ctx.beginPath(); ctx.ellipse(hx, hy + (run ? Math.sin(t * 20) : 0), 8, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#9a9aa2'; ctx.beginPath(); ctx.ellipse(hx - 2, hy - 2, 5, 3.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(hx + 5, hy - 1, 1.2, 0, 7); ctx.fill();
      this._tag(ctx, '🐹 Eve', CAGE.x + CAGE.w / 2, CAGE.y - 6);
      // Sky (white & ginger dog)
      const s = this.sky, napping = s.state === 'nap';
      ctx.save(); ctx.translate(s.x, s.y); ctx.scale(s.face, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 9, 18, 5, 0, 0, 7); ctx.fill();
      const wag = Math.sin(t * (s.wagBoost > 0 ? 22 : 8)) * (napping && !(s.wagBoost > 0) ? 0.1 : 0.6);
      ctx.strokeStyle = '#d9772e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(-22, -10 + wag * 8); ctx.stroke();
      ctx.fillStyle = '#fbf7f0'; ctx.beginPath(); ctx.ellipse(0, napping ? 3 : 0, 16, napping ? 7 : 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#d9772e'; ctx.beginPath(); ctx.ellipse(-4, -2, 7, 5, 0, 0, 7); ctx.fill();
      if (!napping) { ctx.fillStyle = '#fbf7f0'; ctx.fillRect(-10, 5, 4, 7); ctx.fillRect(7, 5, 4, 7); }
      ctx.fillStyle = '#fbf7f0'; ctx.beginPath(); ctx.arc(14, napping ? 0 : -7, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#d9772e'; ctx.beginPath(); ctx.ellipse(10, napping ? -6 : -13, 4, 6, -0.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; if (napping) { ctx.fillRect(15, -1, 4, 1.5); } else { ctx.beginPath(); ctx.arc(17, -9, 1.6, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(22, napping ? 1 : -6, 2, 0, 7); ctx.fill();
      ctx.restore();
      if (s.wagBoost > 0) s.wagBoost -= 1 / 60;
      this._tag(ctx, 'Sky', s.x, s.y - 20);
      if (napping) { ctx.font = '13px sans-serif'; ctx.fillText('💤', s.x + 14, s.y - 26 - Math.sin(t * 2) * 3); }
      // Wednesday (black cat)
      const w = this.wed, staring = w.state === 'stare_l' || w.state === 'stare_r';
      ctx.save(); ctx.translate(w.x, w.y); ctx.scale(w.face, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 8, 14, 4, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#141418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-11, 0);
      ctx.quadraticCurveTo(-20, -4 + Math.sin(t * (staring ? 9 : 3)) * 6, -16, -16); ctx.stroke();
      ctx.fillStyle = '#141418'; ctx.beginPath(); ctx.ellipse(0, staring ? 3 : 0, 12, staring ? 5 : 7, 0, 0, 7); ctx.fill();
      ctx.fillRect(-8, 3, 3, 6); ctx.fillRect(6, 3, 3, 6);
      ctx.beginPath(); ctx.arc(12, staring ? 0 : -5, 6.5, 0, 7); ctx.fill();
      const hy2 = staring ? 0 : -5;
      ctx.beginPath(); ctx.moveTo(8, hy2 - 4); ctx.lineTo(9, hy2 - 11); ctx.lineTo(13, hy2 - 6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(13, hy2 - 6); ctx.lineTo(17, hy2 - 11); ctx.lineTo(18, hy2 - 3); ctx.fill();
      ctx.fillStyle = '#9dff6a'; ctx.beginPath(); ctx.arc(14, hy2 - 1, 1.6, 0, 7); ctx.arc(17.5, hy2 - 1, 1.4, 0, 7); ctx.fill();
      ctx.restore();
      this._tag(ctx, 'Wednesday', w.x, w.y - 18);
      if (staring) { ctx.font = '12px sans-serif'; ctx.fillText('👀🐟', w.x, w.y - 30); }
      if (w.purr > 0) { w.purr -= 1 / 60; ctx.font = '900 10px sans-serif'; ctx.fillStyle = '#ffd1e8'; ctx.fillText('purrr…', w.x, w.y - 32); }
      for (const h of this.hearts) { ctx.globalAlpha = Math.max(0, h.life); ctx.font = '14px sans-serif'; ctx.fillText('❤️', h.x, h.y); ctx.globalAlpha = 1; }
    }
  }
  global.HousePets = HousePets;
})(window);
