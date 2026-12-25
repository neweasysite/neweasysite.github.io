// House pets (v2.0.7): Sky (dog), Wednesday (cat stalking the aquarium), Eve (hamster running in her wheel),
// big glowing fish tank. All walkers use the shared 4-direction animated renderer from animals.js.
(function (global) {
  'use strict';
  const AQUA = { x: 1020, y: 842, w: 210, h: 82 };      // glass
  const AQUA_SOLID = { x: 1012, y: 836, w: 226, h: 128 }; // glass + stand (matches GameMap.STATIC_PROPS)
  // v2.0.11: stare spots sit on open floor beside the tank (the tank itself is
  // a solid piece of furniture for animals — nobody walks on/through it).
  const AQUA_L = { x: 986, y: 950 }, AQUA_R = { x: 1266, y: 950 };
  // v2.0.7: cage out of the doorway, in the living-room corner (solid prop in map.js STATIC_PROPS)
  const CAGE = { x: 56, y: 920, w: 80, h: 52 };
  // v2.0.11: wander goals ONLY on open floor, with clearance from every solid.
  // (The old list had {390,270} — the middle of the kitchen table — and
  // {560,330} inside the cupboard's edge, so Wednesday wedged herself
  // against the table forever, re-routing to a goal inside the furniture.)
  const SPOTS = [
    { x: 180, y: 235 }, { x: 510, y: 180 }, { x: 350, y: 430 },          // kitchen floor, around the table
    { x: 1065, y: 200 }, { x: 930, y: 345 },                              // hallway
    { x: 455, y: 650 }, { x: 200, y: 650 }, { x: 342, y: 920 },           // living room
    { x: 1105, y: 715 }, { x: 920, y: 715 }, { x: 1075, y: 800 },         // lights nook, clear of the tank
  ];
  const VOICE = { sky: 'nath_pet_sky', wed: 'nath_pet_wednesday', eve: 'nath_pet_eve', fish: 'nath_pet_fish' };
  const LINES = { sky: 'Good boy, Sky!', wed: 'Hey Wednesday, good kitty!', eve: 'Hi Eve! Look at you go!', fish: 'Cool fishies!' };
  // v2.0.28: tap-to-call, like Kajtek/Shrek outside. Sky is the house
  // DOG and comes running; Wednesday is a cat and pointedly does not;
  // Eve and the fish react where they are.
  const CALL_VOICE = { sky: 'nath_call_sky', wed: 'nath_call_wednesday', eve: 'nath_call_eve', fish: 'nath_call_fish' };
  const CALL_LINES = { sky: 'Sky! Come here!', wed: 'Wednesday! Come here!', eve: 'Eve! Hello!', fish: 'Hello, fishies!' };
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rectDist(px, py, r) { const nx = Math.max(r.x, Math.min(px, r.x + r.w)), ny = Math.max(r.y, Math.min(py, r.y + r.h)); return Math.hypot(px - nx, py - ny); }

  class HousePets {
    constructor() {
      this.t = 0;
      this.hearts = [];
      this.bubbles = [];
      this.airBubbles = Array.from({ length: 14 }, (_, i) => ({ x: 20 + (i % 4) * 10 + Math.random() * 6, y: Math.random() * AQUA.h, v: 22 + Math.random() * 22, r: 1.6 + Math.random() * 2.4 }));
      const cols = ['#ff8a1f', '#ffd23f', '#ff4f6a', '#ff9a3c', '#ffe066'];
      this.fish = Array.from({ length: 5 }, (_, i) => ({ x: 20 + Math.random() * (AQUA.w - 60), y: 14 + i * 11, v: 20 + Math.random() * 18, d: i % 2 ? -1 : 1, c: cols[i], s: 1.15 + (i % 3) * 0.2, ph: Math.random() * 6 }));
      // v2.0.11: Sky naps on the floor south of the sofa (he used to start
      // INSIDE the sofa solid and get teleported out by _unstick).
      this.sky = { id: 'sky', name: 'Sky', x: 342, y: 920, r: 16, path: [], state: 'nap', timer: 6, dir: 'right', walk: 0, moving: false, stuckT: 0, dest: null, routeTries: 0, routeTime: 0 };
      this.wed = { id: 'wed', name: 'Wednesday', x: 1000, y: 760, r: 14, path: [], state: 'go_l', timer: 0, dir: 'right', walk: 0, moving: false, stuckT: 0, dest: null, routeTries: 0, routeTime: 0 };
      this.cage = CAGE;
      this.callCd = {}; this.lastCall = null; this.playerPos = null;
      this.eveBoostT = 0; this.evePhase = 0; this.fishBoostT = 0;
      this._route(this.wed, AQUA_L);
    }
    // Nearest point on open floor to (x,y) for a body of radius r, or null.
    _nearestFree(x, y, r) {
      const M = global.GameMap;
      if (!M) return { x, y };
      if (M.isCircleFree(x, y, r)) return { x, y };
      for (let rad = 10; rad <= 140; rad += 10) {
        let best = null, bd = 1e9;
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
          const nx = x + Math.cos(a) * rad, ny = y + Math.sin(a) * rad;
          if (M.isCircleFree(nx, ny, r)) { const d = Math.hypot(nx - x, ny - y); if (d < bd) { bd = d; best = { x: nx, y: ny }; } }
        }
        if (best) return best;
      }
      return null;
    }
    // v2.0.11 animal navigation: the goal is snapped onto open floor first
    // (never inside a table/tank/sofa), the path comes from the nav grid
    // around furniture, and an unreachable goal is reported (false) so the
    // caller picks another spot instead of wedging against the obstacle.
    _route(pet, to) {
      const M = global.GameMap;
      const goal = this._nearestFree(to.x, to.y, pet.r + 4);
      if (!goal) { pet.path = []; pet.dest = null; return false; }
      const pts = M && M.findPath ? M.findPath(pet.x, pet.y, goal.x, goal.y) : null;
      if (!pts || !pts.length) { pet.path = []; pet.dest = null; return false; }
      // findPath appends the exact goal; keep only waypoints on open floor
      pet.path = pts.filter((p) => !M || M.isCircleFree(p.x, p.y, pet.r));
      if (!pet.path.length) pet.path = [goal];
      pet.dest = goal;
      pet.routeTries = 0;
      pet.routeTime = 0;
      pet.stuckT = 0;
      return true;
    }
    // Pick a wander goal on open floor, away from the other pet, that is
    // actually reachable; tries a few spots before giving up (pet rests).
    _pickSpot(pet) {
      const other = pet === this.sky ? this.wed : this.sky;
      const shuffled = SPOTS.slice().sort(() => Math.random() - 0.5);
      for (const spot of shuffled.slice(0, 5)) {
        if (Math.hypot(spot.x - pet.x, spot.y - pet.y) < 120) continue;      // worth the trip
        if (other && Math.hypot(spot.x - other.x, spot.y - other.y) < 80) continue;
        if (this._route(pet, spot)) return true;
      }
      pet.path = []; pet.dest = null;
      return false;
    }
    // v2.0.7: pets are solid walkers — they slide around walls, furniture and Eve's
    // cage via the same resolveMovement as people, and re-route if wedged.
    _unstick(pet) {
      const M = global.GameMap;
      if (!M || M.isCircleFree(pet.x, pet.y, pet.r)) return;
      for (let rad = 8; rad <= 72; rad += 8) {
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
          const nx = pet.x + Math.cos(a) * rad, ny = pet.y + Math.sin(a) * rad;
          if (M.isCircleFree(nx, ny, pet.r)) { pet.x = nx; pet.y = ny; return; }
        }
      }
    }
    _walk(pet, dt, sp) {
      const wp = pet.path[0];
      if (!wp) { pet.moving = false; return true; }
      pet.routeTime = (pet.routeTime || 0) + dt;
      if (pet.routeTime > 30) { // goal proved unreachable in practice: give up, rest, pick a new one later
        pet.path = []; pet.dest = null; pet.moving = false; pet.gaveUp = (pet.gaveUp || 0) + 1;
        return true;
      }
      const dx = wp.x - pet.x, dy = wp.y - pet.y, d = Math.hypot(dx, dy);
      if (d < 6) { pet.path.shift(); pet.stuckT = 0; if (pet.path.length === 0) { pet.moving = false; pet.dest = null; return true; } return false; }
      const k = Math.min(d, sp * dt);
      const ox = pet.x, oy = pet.y;
      const M = global.GameMap;
      if (M && M.resolveMovement) {
        const res = M.resolveMovement(pet.x, pet.y, dx / d * k, dy / d * k, pet.r);
        pet.x = res.x; pet.y = res.y;
      } else { pet.x += dx / d * k; pet.y += dy / d * k; }
      const moved = Math.hypot(pet.x - ox, pet.y - oy);
      if (moved < k * 0.35) {
        pet.stuckT = (pet.stuckT || 0) + dt;
        if (pet.stuckT > 0.5) {
          // Wedged (corner, furniture leg, a person in the way): step back
          // onto open floor and re-route around it. After two failed
          // re-routes the goal is abandoned — the pet rests and chooses a
          // new spot instead of grinding against the obstacle forever.
          pet.stuckT = 0;
          pet.routeTries = (pet.routeTries || 0) + 1;
          const dest = pet.dest || pet.path[pet.path.length - 1];
          this._unstick(pet);
          if (pet.routeTries > 2 || !dest || !this._routeKeepTries(pet, dest)) {
            pet.path = []; pet.dest = null; pet.moving = false; pet.gaveUp = (pet.gaveUp || 0) + 1;
            return true;
          }
        }
      } else pet.stuckT = 0;
      pet.dir = global.Animals.dirFrom(dx, dy, pet.dir);
      pet.moving = true;
      pet.walk += dt * 13;
      return false;
    }
    _routeKeepTries(pet, dest) {
      const tries = pet.routeTries, time = pet.routeTime;
      const ok = this._route(pet, dest);
      pet.routeTries = tries; pet.routeTime = time;
      return ok;
    }
    // Gentle separation: pets step aside from people and each other instead
    // of stacking or shoving through (solids still win via resolveMovement).
    _separate(pet, others, dt) {
      const M = global.GameMap;
      if (!M || !others) return;
      for (const o of others) {
        if (!o || o === pet) continue;
        let dx = pet.x - o.x, dy = pet.y - o.y;
        const minD = pet.r + (o.r || 15) + 4;
        let d = Math.hypot(dx, dy);
        if (d >= minD) continue;
        if (d < 0.01) { dx = 1; dy = 0.35; d = Math.hypot(dx, dy); }
        const push = Math.min(minD - d, 90 * dt) + 0.3;
        const res = M.resolveMovement(pet.x, pet.y, dx / d * push, dy / d * push, pet.r);
        pet.x = res.x; pet.y = res.y;
      }
    }
    list() { return [this.sky, this.wed]; }
    // v2.0.20: Play Again puts the house pets back where a fresh round starts.
    reset() {
      this.hearts = [];
      this.bubbles = [];
      Object.assign(this.sky, { x: 342, y: 920, path: [], state: 'nap', timer: 6, dir: 'right', walk: 0, moving: false, stuckT: 0, dest: null, routeTries: 0, routeTime: 0, wagBoost: 0, wrrT: 0, alertT: 0, callT: 0, trickT: 0, orbitA: 0, routeCd: 0 });
      Object.assign(this.wed, { x: 1000, y: 760, path: [], state: 'go_l', timer: 0, dir: 'right', walk: 0, moving: false, stuckT: 0, dest: null, routeTries: 0, routeTime: 0, meowT: 0, ignoreT: 0 });
      this.callCd = {}; this.lastCall = null; this.eveBoostT = 0; this.fishBoostT = 0;
      this._route(this.wed, AQUA_L);
    }
    update(dt, people) {
      this.t += dt;
      if (people && people[0]) this.playerPos = { x: people[0].x, y: people[0].y };
      for (const k of Object.keys(this.callCd)) if (this.callCd[k] > 0) this.callCd[k] -= dt;
      if (this.eveBoostT > 0) this.eveBoostT -= dt;
      if (this.fishBoostT > 0) this.fishBoostT -= dt;
      this.evePhase += dt * (this.eveBoostT > 0 ? 11 : 5);
      const fishMul = this.fishBoostT > 0 ? 2.6 : 1;
      // v2.7.77: turn-around margin fits the WHOLE fish — body,
      // wagging tail (drawn out to -15*s) and nose (+10*s) — so
      // no tail ever pokes through the left or right glass when
      // a fish turns at the end of the tank. (The old fixed
      // 12 px margin was narrower than the biggest fish's tail.)
      for (const f of this.fish) {
        const m = 16 * (f.s || 1.2) + 3;
        f.x += f.d * f.v * fishMul * dt;
        if (f.x < m) { f.x = m; f.d = 1; }
        if (f.x > AQUA.w - m) { f.x = AQUA.w - m; f.d = -1; }
        f.ph += dt * 11;
      }
      for (const b of this.airBubbles) { b.y -= b.v * dt; if (b.y < 4) { b.y = AQUA.h - 12; b.x = 20 + Math.floor(Math.random() * 4) * 10 + Math.random() * 6; } }
      for (let i = this.hearts.length - 1; i >= 0; i--) { const h = this.hearts[i]; h.life -= dt; h.y -= 26 * dt; if (h.life <= 0) this.hearts.splice(i, 1); }
      for (let i = this.bubbles.length - 1; i >= 0; i--) { const b = this.bubbles[i]; b.life -= dt; if (b.life <= 0) this.bubbles.splice(i, 1); }
      // Sky: mostly naps (curled up), sometimes trots through the whole house
      const s = this.sky;
      if (s.alertT > 0) s.alertT -= dt; // v2.0.15: head up while he growls wrr
      // v2.0.28: called by tap — Sky runs to Nathaniel (re-routing as
      // he moves), circles him doing tricks, then settles back down.
      if ((s.state === 'call' || s.state === 'trick') && this.playerPos) {
        const pp = this.playerPos;
        s.alertT = Math.max(s.alertT || 0, 0.4); s.wagBoost = Math.max(s.wagBoost || 0, 0.6);
        if (s.state === 'call') {
          s.callT -= dt; s.routeCd = (s.routeCd || 0) - dt;
          const dp = Math.hypot(pp.x - s.x, pp.y - s.y);
          if (dp < 58) { s.state = 'trick'; s.trickT = 3.4; s.orbitA = Math.atan2(s.y - pp.y, s.x - pp.x); s.path = []; }
          else {
            if (s.routeCd <= 0) { s.routeCd = 0.65; this._route(s, { x: pp.x, y: pp.y + 34 }); }
            if (this._walk(s, dt, 132) && dp >= 58 && s.routeCd > 0.2) s.routeCd = 0.2;
          }
          if (s.callT <= 0) { s.state = 'nap'; s.timer = 5; s.path = []; }
        } else {
          s.trickT -= dt; s.orbitA += dt * 3.6;
          const tx = pp.x + Math.cos(s.orbitA) * 48, ty = pp.y + 8 + Math.sin(s.orbitA) * 34;
          const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy);
          if (d > 3) {
            const M = global.GameMap, k = Math.min(d, 150 * dt);
            if (M && M.resolveMovement) { const r = M.resolveMovement(s.x, s.y, dx / d * k, dy / d * k, s.r); s.x = r.x; s.y = r.y; }
            else { s.x += dx / d * k; s.y += dy / d * k; }
            s.dir = global.Animals.dirFrom(dx, dy, s.dir); s.moving = true; s.walk += dt * 15;
          }
          if (Math.random() < dt * 2.4) this.hearts.push({ x: s.x + (Math.random() - 0.5) * 26, y: s.y - 24, life: 1.2 });
          if (s.trickT <= 0) { s.state = 'nap'; s.timer = 7 + Math.random() * 6; s.moving = false; }
        }
      }
      s.timer -= dt;
      if (s.state === 'nap' && s.timer <= 0) {
        if (this._pickSpot(s)) s.state = 'walk';
        else s.timer = 4 + Math.random() * 4; // no reachable spot right now: nap a bit more
      }
      else if (s.state === 'walk' && this._walk(s, dt, 52)) { s.state = 'nap'; s.timer = 10 + Math.random() * 10; }
      // Wednesday: stalks the aquarium from the left side, then the right, wanders off, comes back
      const w = this.wed;
      if (w.ignoreT > 0) { // v2.0.28: called, looked, decided not to come
        w.ignoreT -= dt; w.moving = false;
        if (this.playerPos && w.ignoreT > 1.15) w.dir = global.Animals.dirFrom(this.playerPos.x - w.x, this.playerPos.y - w.y, w.dir);
        else if (this.playerPos) w.dir = global.Animals.dirFrom(w.x - this.playerPos.x, w.y - this.playerPos.y, w.dir);
      }
      w.timer -= dt;
      if (w.ignoreT > 0) { /* cat privilege: stays put */ }
      else if (w.state === 'go_l' && this._walk(w, dt, 74)) { w.state = 'stare_l'; w.timer = 4.5; w.dir = 'right'; }
      else if (w.state === 'stare_l' && w.timer <= 0) { w.state = 'go_r'; if (!this._route(w, AQUA_R)) { w.state = 'sit'; w.timer = 3; } }
      else if (w.state === 'go_r' && this._walk(w, dt, 74)) { w.state = 'stare_r'; w.timer = 4.5; w.dir = 'left'; }
      else if (w.state === 'stare_r' && w.timer <= 0) {
        if (this._pickSpot(w)) w.state = 'roam';
        else { w.state = 'sit'; w.timer = 3 + Math.random() * 4; }
      }
      else if (w.state === 'roam' && this._walk(w, dt, 78)) { w.state = 'sit'; w.timer = 3 + Math.random() * 4; }
      else if (w.state === 'sit' && w.timer <= 0) {
        w.state = Math.random() < 0.5 ? 'go_l' : 'go_r';
        if (!this._route(w, w.state === 'go_l' ? AQUA_L : AQUA_R)) { w.state = 'sit'; w.timer = 3; }
      }
      // step aside from people and each other; never end a frame inside a
      // solid (table, tank, cage, furniture, wall), even after a bump
      const crowd = (people || []).concat([s, w]);
      this._separate(s, crowd, dt);
      this._separate(w, crowd, dt);
      this._unstick(s); this._unstick(w);
    }
    nearest(px, py) {
      const c = [
        { id: 'sky', d: Math.hypot(this.sky.x - px, this.sky.y - py), icon: '🐾', text: 'PET SKY' },
        { id: 'wed', d: Math.hypot(this.wed.x - px, this.wed.y - py), icon: '🐾', text: 'PET WEDNESDAY' },
        { id: 'eve', d: Math.hypot(CAGE.x + CAGE.w / 2 - px, CAGE.y + CAGE.h / 2 - py), icon: '🐹', text: 'HI EVE!' },
        { id: 'fish', d: rectDist(px, py, AQUA_SOLID) + 14, icon: '🐠', text: 'WATCH FISH!' },
      ];
      let best = null, bd = 64;
      for (const o of c) if (o.d < bd) { bd = o.d; best = o; }
      return best;
    }
    interact(id) {
      let x, y;
      // v2.0.12: bubble over the petted animal matches its sound —
      // dog growls "wrr!", cat meows "miau!" (was "purrr…" over the cat).
      if (id === 'sky') { x = this.sky.x; y = this.sky.y; this.sky.wagBoost = 2.5; this.sky.wrrT = 2.5; this.sky.alertT = 2.5; }
      else if (id === 'wed') { x = this.wed.x; y = this.wed.y; this.wed.meowT = 2.5; }
      else if (id === 'eve') { x = CAGE.x + CAGE.w / 2; y = CAGE.y; }
      else { x = AQUA.x + AQUA.w / 2; y = AQUA.y; for (let i = 0; i < 10; i++) this.bubbles.push({ x: AQUA.x + 14 + Math.random() * (AQUA.w - 28), y: AQUA.y + AQUA.h - 10, life: 1.6, s: 14 + Math.random() * 24 }); }
      if (id !== 'fish') for (let i = 0; i < 5; i++) this.hearts.push({ x: x + (Math.random() - 0.5) * 30, y: y - 20, life: 1.3 });
      this.lastVoice = VOICE[id];
      return LINES[id];
    }
    voiceFor(id) { return VOICE[id]; }
    callVoiceFor(id) { return CALL_VOICE[id]; }
    callLineFor(id) { return CALL_LINES[id]; }
    // v2.0.28: tap an animal in the house. Generous touch targets;
    // returns the animal id or null. Sky comes, Wednesday ignores,
    // Eve speeds up in her wheel, the fish dart about.
    // v2.7.78: which animal is under the point (no side effects),
    // so the tap handler can let a tap on Sky beat an overlapping
    // adult ellipse. dist = finger-to-centre, for nearest-wins.
    petAt(wx, wy) {
      const dSky = Math.hypot(this.sky.x - wx, this.sky.y - (wy + 6));
      if (dSky < 58) return { id: 'sky', dist: dSky };
      const dWed = Math.hypot(this.wed.x - wx, this.wed.y - (wy + 6));
      if (dWed < 54) return { id: 'wed', dist: dWed };
      if (wx > CAGE.x - 18 && wx < CAGE.x + CAGE.w + 18 && wy > CAGE.y - 34 && wy < CAGE.y + CAGE.h + 18)
        return { id: 'eve', dist: Math.hypot(CAGE.x + CAGE.w / 2 - wx, CAGE.y + CAGE.h / 2 - wy) };
      if (wx > AQUA.x - 18 && wx < AQUA.x + AQUA.w + 18 && wy > AQUA.y - 30 && wy < AQUA.y + AQUA.h + 58)
        return { id: 'fish', dist: Math.hypot(AQUA.x + AQUA.w / 2 - wx, AQUA.y + AQUA.h / 2 - wy) };
      return null;
    }
    callAt(wx, wy, player) {
      if (player) this.playerPos = { x: player.x, y: player.y };
      const hit = this.petAt(wx, wy);
      const id = hit ? hit.id : null;
      if (!id) return null;
      if ((this.callCd[id] || 0) > 0) return id; // tap landed; voice on cooldown
      this.callCd[id] = 1.5;
      this.lastCall = { id, voice: CALL_VOICE[id], line: CALL_LINES[id], at: this.t };
      if (id === 'sky') {
        const s = this.sky;
        s.state = 'call'; s.callT = 11; s.trickT = 0; s.routeCd = 0; s.timer = 0;
        s.wagBoost = 2.5; s.wrrT = 2.2; s.alertT = 2.5;
        if (this.playerPos) this._route(s, { x: this.playerPos.x, y: this.playerPos.y + 34 });
      } else if (id === 'wed') {
        this.wed.meowT = 2.5; this.wed.ignoreT = 2.0; // looks, meows, stays
      } else if (id === 'eve') {
        this.eveBoostT = 3.2;
        for (let i = 0; i < 5; i++) this.hearts.push({ x: CAGE.x + CAGE.w / 2 + (Math.random() - 0.5) * 34, y: CAGE.y - 8, life: 1.2 });
      } else {
        this.fishBoostT = 3.0;
        for (const f of this.fish) f.d = Math.random() < 0.5 ? -1 : 1;
        for (let i = 0; i < 12; i++) this.bubbles.push({ x: AQUA.x + 14 + Math.random() * (AQUA.w - 28), y: AQUA.y + AQUA.h - 10, life: 1.6, s: 14 + Math.random() * 24 });
      }
      return id;
    }
    callState() {
      return { lastCall: this.lastCall,
        sky: { state: this.sky.state, x: Math.round(this.sky.x), y: Math.round(this.sky.y),
          callT: Number((this.sky.callT || 0).toFixed(2)), trickT: Number((this.sky.trickT || 0).toFixed(2)) },
        wed: { state: this.wed.state, x: Math.round(this.wed.x), y: Math.round(this.wed.y),
          ignoreT: Number((this.wed.ignoreT || 0).toFixed(2)) },
        eveBoostT: Number((this.eveBoostT || 0).toFixed(2)),
        fishBoostT: Number((this.fishBoostT || 0).toFixed(2)) };
    }
    _tag(ctx, name, x, y) {
      ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#000';
      ctx.strokeText(name, x, y); ctx.fillStyle = '#fff'; ctx.fillText(name, x, y);
    }
    _rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
    _aquarium(ctx, nearby) {
      const t = this.t, A = AQUA;
      // warm/cyan glow so the tank is impossible to miss
      const gl = ctx.createRadialGradient(A.x + A.w / 2, A.y + A.h / 2, 20, A.x + A.w / 2, A.y + A.h / 2, 190);
      gl.addColorStop(0, 'rgba(80,230,255,' + (0.42 + 0.08 * Math.sin(t * 2)) + ')'); gl.addColorStop(1, 'rgba(80,230,255,0)');
      ctx.fillStyle = gl; ctx.fillRect(A.x - 190, A.y - 150, A.w + 380, A.h + 330);
      // wooden stand
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(A.x - 6, A.y + A.h + 40, A.w + 20, 8);
      ctx.fillStyle = '#5a3820'; this._rr(ctx, A.x - 8, A.y + A.h + 2, A.w + 16, 44, 4); ctx.fill();
      ctx.fillStyle = '#7a4f2c'; ctx.fillRect(A.x - 8, A.y + A.h + 2, A.w + 16, 7);
      ctx.fillStyle = '#4a2c18'; ctx.fillRect(A.x + 10, A.y + A.h + 14, A.w / 2 - 16, 28); ctx.fillRect(A.x + A.w / 2 + 6, A.y + A.h + 14, A.w / 2 - 16, 28);
      ctx.fillStyle = '#d9a441'; ctx.fillRect(A.x + A.w / 2 - 9, A.y + A.h + 26, 4, 5); ctx.fillRect(A.x + A.w / 2 + 5, A.y + A.h + 26, 4, 5);
      // tank back + water
      ctx.fillStyle = '#0b5f86'; ctx.fillRect(A.x - 4, A.y - 4, A.w + 8, A.h + 8);
      const wg = ctx.createLinearGradient(0, A.y, 0, A.y + A.h);
      wg.addColorStop(0, '#7df3ff'); wg.addColorStop(0.55, '#25c4ef'); wg.addColorStop(1, '#0f8fcf');
      ctx.fillStyle = wg; ctx.fillRect(A.x, A.y, A.w, A.h);
      // light shafts
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      for (let i = 0; i < 4; i++) { const sx = A.x + 20 + i * 55 + Math.sin(t * 0.7 + i) * 6; ctx.beginPath(); ctx.moveTo(sx, A.y); ctx.lineTo(sx + 24, A.y); ctx.lineTo(sx + 6, A.y + A.h); ctx.lineTo(sx - 18, A.y + A.h); ctx.fill(); }
      // gravel, rocks, castle, plants
      ctx.fillStyle = '#e6cf8f'; ctx.fillRect(A.x, A.y + A.h - 10, A.w, 10);
      ctx.fillStyle = '#c9b073'; for (let i = 0; i < 26; i++) ctx.fillRect(A.x + 4 + i * 8, A.y + A.h - 7 + (i % 3), 3, 2);
      ctx.fillStyle = '#9aa6b3'; ctx.beginPath(); ctx.ellipse(A.x + 150, A.y + A.h - 11, 14, 8, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#c28bd8'; ctx.fillRect(A.x + 96, A.y + A.h - 34, 30, 24); ctx.fillRect(A.x + 96, A.y + A.h - 40, 7, 7); ctx.fillRect(A.x + 119, A.y + A.h - 40, 7, 7); ctx.fillRect(A.x + 107, A.y + A.h - 40, 7, 7);
      ctx.fillStyle = '#5b2f78'; ctx.fillRect(A.x + 104, A.y + A.h - 24, 14, 14);
      ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      for (const [px, h, c] of [[16, 52, '#1fae5a'], [26, 40, '#4fd37c'], [186, 56, '#1fae5a'], [176, 38, '#4fd37c'], [64, 30, '#2fc46e']]) {
        ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(A.x + px, A.y + A.h - 8);
        ctx.quadraticCurveTo(A.x + px + Math.sin(t * 1.8 + px) * 7, A.y + A.h - h * 0.55, A.x + px + Math.sin(t * 1.8 + px + 1) * 5, A.y + A.h - h); ctx.stroke();
      }
      ctx.lineCap = 'butt';
      // air stone + rising bubbles
      ctx.fillStyle = '#e8f4ff'; ctx.fillRect(A.x + 33, A.y + A.h - 13, 14, 4);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.6;
      for (const b of this.airBubbles) { ctx.beginPath(); ctx.arc(A.x + b.x + Math.sin(t * 3 + b.y * 0.1) * 2.5, A.y + b.y, b.r, 0, 7); ctx.stroke(); }
      // tropical fish with wagging tails — clipped to the glass
      // (v2.7.77 belt and braces: even a fish restored from an
      // old save at the very edge can never draw outside)
      ctx.save();
      ctx.beginPath(); ctx.rect(A.x + 2, A.y + 2, A.w - 4, A.h - 4); ctx.clip();
      for (const f of this.fish) {
        ctx.save(); ctx.translate(A.x + f.x, A.y + f.y); ctx.scale(f.d * f.s, f.s);
        const wag = Math.sin(f.ph) * 4;
        ctx.fillStyle = f.c; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-15, -6 + wag * 0.7); ctx.lineTo(-15, 6 + wag * 0.7); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, 0, 10, 6.2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-1, -6, 2.6, 12);
        ctx.fillStyle = '#f08a00'; ctx.beginPath(); ctx.moveTo(-2, -5.5); ctx.lineTo(2, -11 + wag * 0.3); ctx.lineTo(5, -5) ; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(5.5, -1.5, 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(6, -1.5, 1, 0, 7); ctx.fill();
        ctx.restore();
      }
      ctx.restore(); // v2.7.77 end of glass clip
      for (const b of this.bubbles) { ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y - (1.6 - b.life) * b.s * 2.4, 3.4, 0, 7); ctx.stroke(); }
      // glass frame + reflections + lid
      ctx.strokeStyle = '#e7fbff'; ctx.lineWidth = 4; ctx.strokeRect(A.x, A.y, A.w, A.h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(A.x + 14, A.y + 4); ctx.lineTo(A.x + 40, A.y + 4); ctx.lineTo(A.x + 14, A.y + A.h - 4); ctx.lineTo(A.x + 6, A.y + A.h - 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(A.x + 50, A.y + 4); ctx.lineTo(A.x + 58, A.y + 4); ctx.lineTo(A.x + 34, A.y + A.h - 4); ctx.lineTo(A.x + 28, A.y + A.h - 4); ctx.fill();
      ctx.fillStyle = '#2b2f36'; ctx.fillRect(A.x - 6, A.y - 10, A.w + 12, 8);
      ctx.fillStyle = '#fff6b0'; ctx.fillRect(A.x + 20, A.y - 8, A.w - 40, 3);
      // v2.0.11: no "FISH TANK" sign — the aquarium speaks for itself.
      if (nearby) { ctx.strokeStyle = 'rgba(255,224,120,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.strokeRect(A.x - 12, A.y - 14, A.w + 24, A.h + 68); ctx.setLineDash([]); }
    }
    _eve(ctx) {
      const t = this.t;
      ctx.fillStyle = '#e9e2cf'; ctx.fillRect(CAGE.x, CAGE.y + CAGE.h - 8, CAGE.w, 8);
      ctx.strokeStyle = '#b0b8c0'; ctx.lineWidth = 1.5;
      for (let x = CAGE.x; x <= CAGE.x + CAGE.w; x += 6) { ctx.beginPath(); ctx.moveTo(x, CAGE.y); ctx.lineTo(x, CAGE.y + CAGE.h); ctx.stroke(); }
      ctx.strokeRect(CAGE.x, CAGE.y, CAGE.w, CAGE.h);
      const wx = CAGE.x + 52, wy = CAGE.y + 26, run = this.eveBoostT > 0 || Math.sin(t * 0.4) > -0.2;
      ctx.strokeStyle = '#ff9fc6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(wx, wy, 17, 0, 7); ctx.stroke();
      ctx.save(); ctx.translate(wx, wy); ctx.rotate(run ? -this.evePhase : 0); ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(17, 0); ctx.stroke(); }
      ctx.restore();
      // hamster: runs on the bottom of the wheel (facing right) or sits on the cage floor
      const hx = run ? wx - 2 : CAGE.x + 22, hy = run ? wy + 8 : CAGE.y + CAGE.h - 14;
      const sp = run ? this.evePhase * 4.4 : 0;
      ctx.save(); ctx.translate(hx, hy); ctx.scale(1.3, 1.3);
      const leg = (x, ph, col) => { const sw = run ? Math.sin(sp + ph) : 0; ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, 3); ctx.lineTo(x + sw * 4.5, 8 - Math.max(0, Math.cos(sp + ph)) * 2.2); ctx.stroke(); ctx.lineCap = 'butt'; };
      leg(-4, Math.PI, '#e3a3b6'); leg(5, 0, '#e3a3b6');
      ctx.fillStyle = '#f4f1ec'; ctx.beginPath(); ctx.ellipse(0, run ? Math.abs(Math.sin(sp)) * -0.8 : 0, 9, 6.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#9a9aa2'; ctx.beginPath(); ctx.ellipse(-3, -2.5, 5.6, 3.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f4f1ec'; ctx.beginPath(); ctx.arc(8, -1.2, 4.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#9a9aa2'; ctx.beginPath(); ctx.arc(5.6, -5, 2.1, 0, 7); ctx.fill();
      ctx.fillStyle = '#f7b6c8'; ctx.beginPath(); ctx.arc(12.2, -0.2, 1.1, 0, 7); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(9.4, -2.4, 1.1, 0, 7); ctx.fill();
      leg(0, run ? Math.PI * 0.5 : 0, '#f7c4d2'); leg(7, run ? -Math.PI * 0.5 : 0, '#f7c4d2');
      ctx.restore();
      this._tag(ctx, '🐹 Eve', CAGE.x + CAGE.w / 2, CAGE.y - 6);
    }
    _skyNap(ctx, s) {
      const t = this.t, br = 1 + Math.sin(t * 2) * 0.035;
      ctx.save(); ctx.translate(s.x, s.y); if (s.dir === 'left') ctx.scale(-1, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 10, 22, 6, 0, 0, 7); ctx.fill();
      // curled tail around the back
      ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-4, 4, 17, Math.PI * 0.45, Math.PI * 1.05); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.save(); ctx.scale(1, br);
      ctx.fillStyle = '#fbf7f0'; ctx.beginPath(); ctx.ellipse(-1, 3, 17, 10.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e08a3c'; ctx.beginPath(); ctx.ellipse(-6, -1, 8, 5.4, -0.1, 0, 7); ctx.fill();
      ctx.restore();
      // head resting on front paws
      ctx.fillStyle = '#fbf7f0'; ctx.beginPath(); ctx.ellipse(8, 3, 4, 2.8, 0, 0, 7); ctx.ellipse(16, 5, 4, 2.8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fbf7f0'; ctx.beginPath(); ctx.arc(14, 0, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#e08a3c'; ctx.beginPath(); ctx.ellipse(10, -2, 4, 6.5, 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#fffaf2'; ctx.beginPath(); ctx.ellipse(20, 3, 5.5, 3.6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(24, 2, 2.2, 1.8, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#222'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(16.5, -1.5, 2.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.restore();
    }
    _catSit(ctx, w, staring) {
      const t = this.t;
      ctx.save(); ctx.translate(w.x, w.y); if (w.dir === 'left') ctx.scale(-1, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, 12, 14, 4.5, 0, 0, 7); ctx.fill();
      const sw = Math.sin(t * (staring ? 5 : 2.4));
      ctx.strokeStyle = '#17171c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-7, 9); ctx.bezierCurveTo(-18, 12, -17 + sw * 3, 4, -12 + sw * 4, 3); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#17171c'; ctx.beginPath(); ctx.ellipse(-3, 4, 9, 8, 0, 0, 7); ctx.fill();   // haunch
      ctx.beginPath(); ctx.ellipse(2, -3, 6.5, 10, 0.12, 0, 7); ctx.fill();                       // chest
      ctx.fillRect(4, 3, 3.4, 9); ctx.fillStyle = '#2a2a32'; ctx.fillRect(3.4, 10.5, 5, 2.6);       // front legs + paws
      ctx.fillStyle = '#17171c';
      const hx = 6, hy = -14 + (staring ? Math.sin(t * 1.5) * 0.6 : 0);
      ctx.beginPath(); ctx.arc(hx, hy, 6.6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx - 5.5, hy - 3); ctx.lineTo(hx - 4.5, hy - 12); ctx.lineTo(hx - 0.5, hy - 5.5); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx + 0.5, hy - 5.5); ctx.lineTo(hx + 5, hy - 12); ctx.lineTo(hx + 6.4, hy - 2); ctx.fill();
      ctx.fillStyle = '#7a4b5a'; ctx.beginPath(); ctx.moveTo(hx - 4.6, hy - 4.5); ctx.lineTo(hx - 4.1, hy - 9.5); ctx.lineTo(hx - 1.2, hy - 5.5); ctx.fill();
      ctx.fillStyle = '#9dff6a'; ctx.beginPath(); ctx.ellipse(hx + 3.2, hy - 1, 1.9, 2.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(hx + 3.6, hy - 1, 0.6, 1.9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f08fa8'; ctx.beginPath(); ctx.arc(hx + 6.3, hy + 1.8, 1.1, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(220,220,230,0.75)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(hx + 5, hy + 2); ctx.lineTo(hx + 11, hy); ctx.moveTo(hx + 5, hy + 3); ctx.lineTo(hx + 11, hy + 4); ctx.stroke();
      ctx.restore();
    }
    draw(ctx, nearTank) {
      const t = this.t, A = global.Animals;
      this._aquarium(ctx, !!nearTank);
      this._eve(ctx);
      // Sky
      const s = this.sky;
      if (s.state === 'nap' && !(s.alertT > 0)) this._skyNap(ctx, s); // v2.0.15: awake + standing for the wrr
      else { ctx.save(); ctx.translate(s.x, s.y); A.draw(ctx, { kind: 'dog', pal: A.PAL.sky, dir: s.dir, ph: s.walk, moving: s.moving, t, wag: s.wagBoost > 0 ? 22 : 9 }); ctx.restore(); }
      if (s.wagBoost > 0) s.wagBoost -= 1 / 60;
      this._tag(ctx, 'Sky', s.x, s.y - 22);
      if (s.wrrT > 0) { // v2.0.12: "wrr!" over the dog while he growls+barks
        s.wrrT -= 1 / 60; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText('wrr!', s.x, s.y - 38);
        ctx.fillStyle = '#ffb35c'; ctx.fillText('wrr!', s.x, s.y - 38);
      } else if (s.state === 'nap' && !(s.alertT > 0)) { ctx.font = '13px sans-serif'; ctx.fillText('💤', s.x + 14, s.y - 28 - Math.sin(t * 2) * 3); }
      // Wednesday
      const w = this.wed, staring = w.state === 'stare_l' || w.state === 'stare_r', sitting = staring || w.state === 'sit';
      if (sitting) this._catSit(ctx, w, staring);
      else { ctx.save(); ctx.translate(w.x, w.y); A.draw(ctx, { kind: 'cat', pal: A.PAL.wed, dir: w.dir, ph: w.walk, moving: w.moving, t, wag: 3.4 }); ctx.restore(); }
      this._tag(ctx, 'Wednesday', w.x, w.y - 26);
      if (staring) { ctx.font = '12px sans-serif'; ctx.fillText('👀🐟', w.x, w.y - 38); }
      if (w.meowT > 0) { // v2.0.12: "miau!" over the cat (was "purrr…")
        w.meowT -= 1 / 60; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText('miau!', w.x, w.y - 40);
        ctx.fillStyle = '#ffd1e8'; ctx.fillText('miau!', w.x, w.y - 40);
      }
      for (const h of this.hearts) { ctx.globalAlpha = Math.max(0, h.life); ctx.font = '14px sans-serif'; ctx.fillText('❤️', h.x, h.y); ctx.globalAlpha = 1; }
    }
  }
  HousePets.SPOTS = SPOTS;
  HousePets.AQUA_SOLID = AQUA_SOLID;
  global.HousePets = HousePets;
})(window);
