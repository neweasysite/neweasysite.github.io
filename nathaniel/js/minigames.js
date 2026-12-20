// Unlockable Christmas Bonus Mini-Games: Euro Rain (€10) & Gift Rush (€20) — v1.3.0
(function (global) {
  'use strict';

  const CONFIGS = {
    euro_rain: {
      id: 'euro_rain',
      title: '🪙 EURO RAIN!',
      ribbon: '🎉 €10 BONUS MINI-GAME UNLOCKED!',
      desc: 'Slide Nathaniel\'s Euro Jar to catch falling €1 & €2 coins! Dodge the coal lumps 🪨!',
      duration: 15,
      maxBonus: 5,
    },
    gift_rush: {
      id: 'gift_rush',
      title: '🎁 GIFT RUSH!',
      ribbon: '🎉 €20 BONUS MINI-GAME UNLOCKED!',
      desc: 'Tap the glowing Christmas presents (🎁 €1 & 🌟 €2) under the tree! Avoid stinky socks 🧦!',
      duration: 15,
      maxBonus: 8,
    },
    light_tree: {
      id: 'light_tree',
      title: '🎄 LIGHT THE TREE!',
      ribbon: '🎉 BONUS MINI-GAME UNLOCKED!',
      desc: 'Tap the blinking bulbs 💡 and golden star ⭐ to light up the Christmas Tree! Avoid sparking plugs ⚡!',
      duration: 15,
      maxBonus: 7,
    },
    brick_racer: {
      id: 'brick_racer',
      title: '🏎️ BRICK RACER!',
      ribbon: '📺 LIVING ROOM RETRO TV!',
      desc: 'Classic Brick Game! Dodge oncoming pixel cars with ◀ LEFT / RIGHT ▶ and grab flashing € coins!',
      duration: 18,
      maxBonus: 3,
    },
  };

  class MiniGameManager {
    constructor(audio, onComplete) {
      this.audio = audio;
      this.onComplete = onComplete; // (bonusEuros, gameId, completed) => void

      this.overlay = document.getElementById('minigame-screen');
      this.introBox = document.getElementById('mg-intro');
      this.playBox = document.getElementById('mg-play');
      this.doneBox = document.getElementById('mg-done');

      this.ribbonEl = document.getElementById('mg-ribbon');
      this.titleEl = document.getElementById('mg-title');
      this.descEl = document.getElementById('mg-desc');
      this.btnStart = document.getElementById('mg-btn-start');
      this.btnSkip = document.getElementById('mg-btn-skip');

      this.hudTitleEl = document.getElementById('mg-hud-title');
      this.hudTimerEl = document.getElementById('mg-hud-timer');
      this.hudScoreEl = document.getElementById('mg-hud-score');
      this.canvas = document.getElementById('mg-canvas');
      this.ctx = this.canvas.getContext('2d');

      this.doneScoreEl = document.getElementById('mg-done-score');
      this.doneMsgEl = document.getElementById('mg-done-msg');
      this.btnBack = document.getElementById('mg-btn-back');
      this.brickControls = document.getElementById('mg-brick-controls');
      this.btnLeft = document.getElementById('mg-btn-left');
      this.btnRight = document.getElementById('mg-btn-right');

      this.active = false;
      this.phase = 'idle'; // 'idle' | 'intro' | 'playing' | 'done'
      this.currentId = null;
      this.cfg = null;
      this.timeLeft = 15;
      this.score = 0;
      this.rafId = null;
      this.lastTs = 0;

      // Euro Rain state
      this.jarX = 165;
      this.drops = [];
      this.spawnTimer = 0;
      this.mgParticles = [];
      this.snow = Array.from({ length: 24 }, () => ({
        x: Math.random() * 330, y: Math.random() * 400, r: 1.5 + Math.random() * 2, vy: 25 + Math.random() * 30
      }));
      this.keys = {};
      this.pointerDown = false;

      // Gift Rush 3x3 state
      this.cells = [];
      this.giftSpawnTimer = 0;

      this._bindEvents();
    }

    _bindEvents() {
      this.btnStart.addEventListener('click', () => {
        this.audio.unlock();
        this.startPlay();
      });

      this.btnSkip.addEventListener('click', () => {
        this.close(0, false);
      });

      this.btnBack.addEventListener('click', () => {
        const finalBonus = Math.max(0, Math.min(this.cfg ? this.cfg.maxBonus : 5, this.score));
        this.close(finalBonus, true);
      });

      if (this.btnLeft) {
        this.btnLeft.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.moveBrickLane(-1);
        });
      }
      if (this.btnRight) {
        this.btnRight.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.moveBrickLane(1);
        });
      }

      // Canvas pointer controls (works for both touch & mouse)
      const getCanvasPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - rect.left) / rect.width) * this.canvas.width,
          y: ((e.clientY - rect.top) / rect.height) * this.canvas.height,
        };
      };

      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.phase !== 'playing') return;
        e.preventDefault();
        this.pointerDown = true;
        const pos = getCanvasPos(e);
        if (this.currentId === 'euro_rain') {
          this.jarX = Math.max(38, Math.min(this.canvas.width - 38, pos.x));
        } else if (this.currentId === 'gift_rush') {
          this._tapGiftAt(pos.x, pos.y);
        } else if (this.currentId === 'light_tree') {
          this._tapBulbAt(pos.x, pos.y);
        } else if (this.currentId === 'brick_racer') {
          this.moveBrickLane(pos.x < this.canvas.width / 2 ? -1 : 1);
        }
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (this.phase !== 'playing' || this.currentId !== 'euro_rain') return;
        if (e.pointerType === 'mouse' || this.pointerDown) {
          const pos = getCanvasPos(e);
          this.jarX = Math.max(38, Math.min(this.canvas.width - 38, pos.x));
        }
      });

      window.addEventListener('pointerup', () => { this.pointerDown = false; });
      window.addEventListener('keydown', (e) => {
        const wasDown = !!this.keys[e.code];
        this.keys[e.code] = true;
        if (!wasDown && this.phase === 'playing' && this.currentId === 'brick_racer') {
          if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.moveBrickLane(-1);
          if (e.code === 'ArrowRight' || e.code === 'KeyD') this.moveBrickLane(1);
        }
      });
      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    }

    open(gameId) {
      const cfg = CONFIGS[gameId];
      if (!cfg) return;
      this.active = true;
      this.currentId = gameId;
      this.cfg = cfg;
      this.phase = 'intro';
      this.score = 0;
      this.timeLeft = cfg.duration;

      this.ribbonEl.textContent = cfg.ribbon;
      this.titleEl.textContent = cfg.title;
      this.descEl.textContent = cfg.desc;

      this.introBox.classList.remove('hidden');
      this.playBox.classList.add('hidden');
      this.doneBox.classList.add('hidden');
      this.overlay.classList.remove('hidden');
      this.audio.sfxFanfare();
    }

    startPlay() {
      if (!this.cfg) return;
      this.phase = 'playing';
      this.score = 0;
      this.timeLeft = this.cfg.duration;
      this.mgParticles = [];

      this.hudTitleEl.textContent = this.cfg.title;
      this.hudTimerEl.textContent = String(Math.ceil(this.timeLeft)) + 's';
      this.hudScoreEl.textContent = '€0 / €' + this.cfg.maxBonus;

      this.introBox.classList.add('hidden');
      this.playBox.classList.remove('hidden');
      this.doneBox.classList.add('hidden');
      if (this.brickControls) {
        this.brickControls.classList.toggle('hidden', this.currentId !== 'brick_racer');
      }

      if (this.currentId === 'euro_rain') {
        this.jarX = this.canvas.width / 2;
        this.drops = [
          { x: 95,  y: 70,  vy: 140, kind: 'euro1' },
          { x: 235, y: 150, vy: 155, kind: 'euro2' },
          { x: 165, y: 30,  vy: 145, kind: 'coal' },
        ];
        this.spawnTimer = 0.25;
      } else if (this.currentId === 'gift_rush') {
        this.cells = Array.from({ length: 9 }, (_, i) => ({
          idx: i,
          active: false,
          kind: 'gift1',
          timer: 0,
          maxTimer: 1.5,
        }));
        // Seed 3 immediate gifts so the grid looks lively right away!
        this._spawnGiftInCell(1, 'gift1');
        this._spawnGiftInCell(4, 'gift2');
        this._spawnGiftInCell(7, 'sock');
        this.giftSpawnTimer = 0.35;
      } else if (this.currentId === 'light_tree') {
        this.bulbs = [
          { x: 165, y: 78,  isStar: true,  state: 'idle', timer: 0 },
          { x: 140, y: 132, isStar: false, state: 'idle', timer: 0 },
          { x: 190, y: 132, isStar: false, state: 'idle', timer: 0 },
          { x: 118, y: 186, isStar: false, state: 'idle', timer: 0 },
          { x: 165, y: 186, isStar: false, state: 'idle', timer: 0 },
          { x: 212, y: 186, isStar: false, state: 'idle', timer: 0 },
          { x: 96,  y: 244, isStar: false, state: 'idle', timer: 0 },
          { x: 142, y: 244, isStar: false, state: 'idle', timer: 0 },
          { x: 188, y: 244, isStar: false, state: 'idle', timer: 0 },
          { x: 234, y: 244, isStar: false, state: 'idle', timer: 0 },
          { x: 120, y: 304, isStar: false, state: 'idle', timer: 0 },
          { x: 210, y: 304, isStar: false, state: 'idle', timer: 0 },
        ];
        this.bulbSpawnTimer = 0.25;
        this._activateBulb(0, 'star');
        this._activateBulb(4, 'bulb');
        this._activateBulb(7, 'bulb');
        this._activateBulb(9, 'zap');
      } else if (this.currentId === 'brick_racer') {
        this.brickLane = 1; // 0=left, 1=mid, 2=right
        this.brickCars = [{ lane: 0, y: -2 }, { lane: 2, y: -11 }];
        this.brickCoins = [{ lane: 1, y: -6 }];
        this.brickStepTimer = 0;
        this.brickRoadOffset = 0;
        this.brickDodged = 0;
        this.brickCrashed = false;
        this.brickCrashTimer = 0;
      }

      this.lastTs = performance.now();
      const loop = (ts) => {
        if (this.phase !== 'playing') return;
        const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
        this.lastTs = ts;
        this._update(dt);
        this._render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    _finishPlay() {
      this.phase = 'done';
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const bonus = Math.max(0, Math.min(this.cfg.maxBonus, this.score));
      this.doneScoreEl.textContent = '+€' + bonus;
      this.doneMsgEl.textContent = this.currentId === 'gift_rush'
        ? '🎄 Bonus Champion unlocked! Added to Nathaniel\'s Euro Jar!'
        : '✨ Awesome catching! Added straight to Nathaniel\'s Euro Jar!';

      this.playBox.classList.add('hidden');
      if (this.brickControls) this.brickControls.classList.add('hidden');
      this.doneBox.classList.remove('hidden');
      this.audio.sfxFanfare();
    }

    close(bonusEuros, completed) {
      this.active = false;
      this.phase = 'idle';
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const gid = this.currentId;
      this.overlay.classList.add('hidden');
      if (this.onComplete) this.onComplete(bonusEuros, gid, completed);
    }

    _spawnGiftInCell(idx, forcedKind) {
      const cell = this.cells[idx];
      if (!cell || cell.active) return;
      const r = Math.random();
      cell.kind = forcedKind || (r < 0.56 ? 'gift1' : r < 0.80 ? 'gift2' : 'sock');
      cell.maxTimer = cell.kind === 'gift2' ? 1.25 : 1.55;
      cell.timer = cell.maxTimer;
      cell.active = true;
    }

    _cellRect(idx) {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const pad = 16;
      const gap = 12;
      const size = (this.canvas.width - pad * 2 - gap * 2) / 3;
      const topY = 92;
      return {
        x: pad + col * (size + gap),
        y: topY + row * (size + gap),
        w: size,
        h: size,
      };
    }

    _tapGiftAt(px, py) {
      for (const cell of this.cells) {
        if (!cell.active) continue;
        const r = this._cellRect(cell.idx);
        if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
          cell.active = false;
          const cx = r.x + r.w / 2;
          const cy = r.y + r.h / 2;
          if (cell.kind === 'sock') {
            this.score = Math.max(0, this.score - 1);
            this.audio.sfxCaught();
            this._addPopup(cx, cy, '-€1 🧦', '#ff7b7b');
          } else {
            const pts = cell.kind === 'gift2' ? 2 : 1;
            this.score = Math.min(this.cfg.maxBonus, this.score + pts);
            this.audio.sfxCoin(pts === 2);
            this._addPopup(cx, cy, '+€' + pts + '!', '#ffe866');
          }
          this.hudScoreEl.textContent = '€' + this.score + ' / €' + this.cfg.maxBonus;
          return true;
        }
      }
      return false;
    }

    _activateBulb(idx, forcedKind) {
      const b = this.bulbs[idx];
      if (!b || b.state === 'lit' || b.state === 'blink' || b.state === 'zap') return;
      const r = Math.random();
      if (forcedKind === 'star' || b.isStar) {
        b.state = 'blink';
        b.kind = 'star';
        b.timer = 1.65;
      } else if (forcedKind === 'bulb' || r < 0.78) {
        b.state = 'blink';
        b.kind = 'bulb';
        b.timer = 1.85;
      } else {
        b.state = 'zap';
        b.kind = 'zap';
        b.timer = 1.4;
      }
    }

    _tapBulbAt(px, py) {
      for (const b of this.bulbs) {
        if (b.state !== 'blink' && b.state !== 'zap') continue;
        if (Math.hypot(px - b.x, py - b.y) <= 28) {
          if (b.state === 'zap') {
            b.state = 'idle';
            this.score = Math.max(0, this.score - 1);
            this.audio.sfxCaught();
            this._addPopup(b.x, b.y - 10, '-€1 ⚡', '#ff7b7b');
          } else {
            b.state = 'lit';
            const pts = b.kind === 'star' ? 2 : 1;
            this.score = Math.min(this.cfg.maxBonus, this.score + pts);
            this.audio.sfxCoin(pts === 2);
            this._addPopup(b.x, b.y - 10, '+€' + pts + (b.kind === 'star' ? ' ⭐' : ' 💡'), '#ffe866');
            if (this.bulbs.every((it) => it.state === 'lit')) {
              this.bulbs.forEach((it) => { it.state = 'idle'; it.timer = 0; });
              this._addPopup(165, 190, '✨ TREE LIT! ✨', '#79f2c8');
            }
          }
          this.hudScoreEl.textContent = '€' + this.score + ' / €' + this.cfg.maxBonus;
          return true;
        }
      }
      return false;
    }

    _addPopup(x, y, text, color) {
      this.mgParticles.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
    }

    moveBrickLane(delta) {
      if (this.phase !== 'playing' || this.currentId !== 'brick_racer' || this.brickCrashed) return;
      const next = Math.max(0, Math.min(2, this.brickLane + delta));
      if (next !== this.brickLane) {
        this.brickLane = next;
        this.audio.sfxStep(true);
      }
    }

    _update(dt) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.hudTimerEl.textContent = '0s';
        this._finishPlay();
        return;
      }
      this.hudTimerEl.textContent = String(Math.ceil(this.timeLeft)) + 's';

      for (const sf of this.snow) {
        sf.y += sf.vy * dt;
        if (sf.y > this.canvas.height) { sf.y = -4; sf.x = Math.random() * this.canvas.width; }
      }

      for (let i = this.mgParticles.length - 1; i >= 0; i--) {
        const p = this.mgParticles[i];
        p.life -= dt;
        p.y -= 42 * dt;
        if (p.life <= 0) this.mgParticles.splice(i, 1);
      }

      if (this.currentId === 'euro_rain') {
        const spd = 280;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) this.jarX -= spd * dt;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) this.jarX += spd * dt;
        this.jarX = Math.max(38, Math.min(this.canvas.width - 38, this.jarX));

        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.spawnTimer = 0.42;
          const r = Math.random();
          const kind = r < 0.52 ? 'euro1' : r < 0.78 ? 'euro2' : 'coal';
          this.drops.push({
            x: 28 + Math.random() * (this.canvas.width - 56),
            y: -18,
            vy: 145 + Math.random() * 75,
            kind,
          });
        }

        const jarY = this.canvas.height - 52;
        for (let i = this.drops.length - 1; i >= 0; i--) {
          const d = this.drops[i];
          d.y += d.vy * dt;
          if (Math.abs(d.x - this.jarX) < 38 && Math.abs(d.y - jarY) < 28) {
            this.drops.splice(i, 1);
            if (d.kind === 'coal') {
              this.score = Math.max(0, this.score - 1);
              this.audio.sfxCaught();
              this._addPopup(this.jarX, jarY - 24, 'OOPS! 🪨', '#ff7b7b');
            } else {
              const pts = d.kind === 'euro2' ? 2 : 1;
              this.score = Math.min(this.cfg.maxBonus, this.score + pts);
              this.audio.sfxCoin(pts === 2);
              this._addPopup(this.jarX, jarY - 24, '+€' + pts + '!', '#ffe866');
            }
            this.hudScoreEl.textContent = '€' + this.score + ' / €' + this.cfg.maxBonus;
          } else if (d.y > this.canvas.height + 24) {
            this.drops.splice(i, 1);
          }
        }
      } else if (this.currentId === 'gift_rush') {
        this.giftSpawnTimer -= dt;
        if (this.giftSpawnTimer <= 0) {
          this.giftSpawnTimer = 0.48;
          const free = this.cells.filter((c) => !c.active);
          if (free.length > 0) {
            const pick = free[Math.floor(Math.random() * free.length)];
            this._spawnGiftInCell(pick.idx);
          }
        }
        for (const c of this.cells) {
          if (!c.active) continue;
          c.timer -= dt;
          if (c.timer <= 0) c.active = false;
        }
      } else if (this.currentId === 'light_tree') {
        this.bulbSpawnTimer -= dt;
        if (this.bulbSpawnTimer <= 0) {
          this.bulbSpawnTimer = 0.52;
          const idle = this.bulbs.map((b, i) => ({ b, i })).filter((it) => it.b.state === 'idle');
          if (idle.length > 0) {
            const pick = idle[Math.floor(Math.random() * idle.length)];
            this._activateBulb(pick.i);
          }
        }
        for (const b of this.bulbs) {
          if (b.state === 'blink' || b.state === 'zap') {
            b.timer -= dt;
            if (b.timer <= 0) b.state = 'idle';
          }
        }
      } else if (this.currentId === 'brick_racer') {
        if (this.brickCrashed) {
          this.brickCrashTimer -= dt;
          if (this.brickCrashTimer <= 0) this._finishPlay();
          return;
        }
        const elapsedBrick = this.cfg.duration - this.timeLeft;
        const stepInterval = Math.max(0.085, 0.145 - elapsedBrick * 0.0028);
        this.brickStepTimer += dt;
        while (this.brickStepTimer >= stepInterval) {
          this.brickStepTimer -= stepInterval;
          this.brickRoadOffset = (this.brickRoadOffset + 1) % 4;
          for (const car of this.brickCars) car.y += 1;
          for (const coin of this.brickCoins) coin.y += 1;

          // Check player collision (player car occupies rows 15..18)
          for (const car of this.brickCars) {
            if (car.lane === this.brickLane && car.y >= 12 && car.y <= 18) {
              this.brickCrashed = true;
              this.brickCrashTimer = 0.75;
              if (this.audio.sfxCrash) this.audio.sfxCrash();
              return;
            }
          }
          // Check coin pickup
          for (let i = this.brickCoins.length - 1; i >= 0; i--) {
            const coin = this.brickCoins[i];
            if (coin.lane === this.brickLane && coin.y >= 14 && coin.y <= 19) {
              this.brickCoins.splice(i, 1);
              this.score = Math.min(this.cfg.maxBonus, this.score + 1);
              this.hudScoreEl.textContent = '€' + this.score + ' / €' + this.cfg.maxBonus;
              this.audio.sfxCoin(false);
            } else if (coin.y > 21) {
              this.brickCoins.splice(i, 1);
            }
          }
          // Recycle dodged cars & award €1 every 5 cars dodged
          for (let i = this.brickCars.length - 1; i >= 0; i--) {
            if (this.brickCars[i].y > 20) {
              this.brickCars.splice(i, 1);
              this.brickDodged += 1;
              if (this.brickDodged % 5 === 0 && this.score < this.cfg.maxBonus) {
                this.score += 1;
                this.hudScoreEl.textContent = '€' + this.score + ' / €' + this.cfg.maxBonus;
                this.audio.sfxCoin(false);
              }
            }
          }
          // Spawn new opponent car if highest car is past row 6
          const minY = this.brickCars.reduce((m, c) => Math.min(m, c.y), 99);
          if (minY >= 6) {
            const lane = Math.floor(Math.random() * 3);
            this.brickCars.push({ lane, y: -4 });
            if (Math.random() < 0.42 && this.brickCoins.length < 2) {
              const otherLanes = [0, 1, 2].filter((l) => l !== lane);
              this.brickCoins.push({ lane: otherLanes[Math.floor(Math.random() * otherLanes.length)], y: -2 });
            }
          }
        }
      }
    }

    _render() {
      const c = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;

      // Cozy festive starry winter background
      const bg = c.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0e2238');
      bg.addColorStop(1, '#163829');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);

      // Snowflakes
      c.fillStyle = 'rgba(255,255,255,0.65)';
      for (const sf of this.snow) {
        c.beginPath(); c.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2); c.fill();
      }

      if (this.currentId === 'euro_rain') {
        // Snowy ground
        c.fillStyle = '#e8f4ff';
        c.fillRect(0, h - 22, w, 22);

        // Falling coins & coal
        for (const d of this.drops) {
          c.save();
          if (d.kind === 'coal') {
            c.fillStyle = '#3b3e42';
            c.strokeStyle = '#1c1e21';
            c.lineWidth = 2.5;
            c.beginPath(); c.arc(d.x, d.y, 16, 0, Math.PI * 2); c.fill(); c.stroke();
            c.font = '18px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText('🪨', d.x, d.y + 1);
          } else {
            const is2 = d.kind === 'euro2';
            c.fillStyle = is2 ? '#fff08a' : '#ffcf4a';
            c.strokeStyle = is2 ? '#d97706' : '#a16207';
            c.lineWidth = 3;
            c.beginPath(); c.arc(d.x, d.y, is2 ? 20 : 17, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#5c2d00';
            c.font = '900 14px Fredoka, sans-serif';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(is2 ? '€2' : '€1', d.x, d.y + 1);
          }
          c.restore();
        }

        // Nathaniel's Golden Euro Jar!
        const jy = h - 54;
        c.save();
        c.fillStyle = 'rgba(255, 232, 130, 0.25)';
        c.strokeStyle = '#ffe566';
        c.lineWidth = 3;
        c.beginPath(); c.roundRect(this.jarX - 34, jy - 18, 68, 42, 12); c.fill(); c.stroke();
        c.fillStyle = '#d9383a';
        c.beginPath(); c.roundRect(this.jarX - 38, jy - 24, 76, 10, 5); c.fill();
        c.fillStyle = '#fff9db';
        c.font = '800 13px Fredoka, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('€ JAR', this.jarX, jy + 5);
        c.restore();
      } else if (this.currentId === 'gift_rush') {
        // Festive tree banner at top
        c.fillStyle = '#ffe566';
        c.font = '800 16px Fredoka, sans-serif';
        c.textAlign = 'center';
        c.fillText('🎄 TAP THE GLOWING GIFTS! 🎄', w / 2, 46);
        c.fillStyle = '#cce8d8';
        c.font = '700 12px Nunito, sans-serif';
        c.fillText('🎁 = +€1   •   🌟 = +€2   •   🧦 = -€1', w / 2, 70);

        for (const cell of this.cells) {
          const r = this._cellRect(cell.idx);
          c.save();
          c.fillStyle = 'rgba(255, 255, 255, 0.08)';
          c.strokeStyle = 'rgba(255, 224, 130, 0.28)';
          c.lineWidth = 2;
          c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 16); c.fill(); c.stroke();

          if (cell.active) {
            const scale = Math.min(1, (cell.maxTimer - cell.timer) * 6 + 0.5);
            const cx = r.x + r.w / 2;
            const cy = r.y + r.h / 2;
            c.translate(cx, cy);
            c.scale(scale, scale);

            if (cell.kind === 'sock') {
              c.fillStyle = '#5c3b46';
              c.strokeStyle = '#ff8a8a';
            } else if (cell.kind === 'gift2') {
              c.fillStyle = '#d98a00';
              c.strokeStyle = '#fff59d';
            } else {
              c.fillStyle = '#c93035';
              c.strokeStyle = '#ffe078';
            }
            c.lineWidth = 3;
            c.beginPath(); c.roundRect(-34, -34, 68, 68, 14); c.fill(); c.stroke();

            c.font = '28px sans-serif';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(cell.kind === 'sock' ? '🧦' : cell.kind === 'gift2' ? '🌟' : '🎁', 0, -6);

            c.fillStyle = '#ffffff';
            c.font = '900 13px Fredoka, sans-serif';
            c.fillText(cell.kind === 'sock' ? '-€1' : cell.kind === 'gift2' ? '+€2' : '+€1', 0, 20);
          }
          c.restore();
        }
      } else if (this.currentId === 'light_tree') {
        c.fillStyle = '#ffe566';
        c.font = '800 15px Fredoka, sans-serif';
        c.textAlign = 'center';
        c.fillText('🎄 TAP BLINKING BULBS! 🎄', w / 2, 34);
        c.fillStyle = '#cce8d8';
        c.font = '700 11.5px Nunito, sans-serif';
        c.fillText('💡 = +€1   •   ⭐ = +€2   •   ⚡ = -€1', w / 2, 54);

        // Giant festive Christmas tree silhouette!
        c.fillStyle = '#5c3a21';
        c.fillRect(145, 326, 40, 44);
        const tiers = [
          [165, 78, 108, 160, 222, 160],
          [165, 126, 82, 232, 248, 232],
          [165, 188, 56, 330, 274, 330],
        ];
        tiers.forEach((t, idx) => {
          c.fillStyle = idx % 2 === 0 ? '#145a32' : '#1b7a43';
          c.beginPath();
          c.moveTo(t[0], t[1]); c.lineTo(t[2], t[3]); c.lineTo(t[4], t[5]);
          c.closePath(); c.fill();
        });

        const bulbColors = ['#ff5252', '#ffd93d', '#54a0ff', '#ff9ff3', '#55efc4'];
        this.bulbs.forEach((b, idx) => {
          c.save();
          if (b.state === 'lit') {
            c.fillStyle = b.isStar ? '#fff066' : bulbColors[idx % bulbColors.length];
            c.shadowColor = c.fillStyle;
            c.shadowBlur = 14;
            c.beginPath(); c.arc(b.x, b.y, b.isStar ? 16 : 12, 0, Math.PI * 2); c.fill();
            c.shadowBlur = 0;
            c.font = b.isStar ? '18px sans-serif' : '13px sans-serif';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(b.isStar ? '⭐' : '✨', b.x, b.y + 1);
          } else if (b.state === 'blink') {
            const pulse = 1 + Math.sin(performance.now() * 0.015) * 0.14;
            c.translate(b.x, b.y); c.scale(pulse, pulse);
            c.fillStyle = b.kind === 'star' ? '#f59e0b' : '#ffe066';
            c.strokeStyle = '#ffffff'; c.lineWidth = 3;
            c.beginPath(); c.arc(0, 0, 20, 0, Math.PI * 2); c.fill(); c.stroke();
            c.font = '20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(b.kind === 'star' ? '⭐' : '💡', 0, 1);
          } else if (b.state === 'zap') {
            c.fillStyle = '#4c1d24';
            c.strokeStyle = '#ff6b6b'; c.lineWidth = 3;
            c.beginPath(); c.arc(b.x, b.y, 19, 0, Math.PI * 2); c.fill(); c.stroke();
            c.font = '20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText('⚡', b.x, b.y + 1);
          } else {
            c.fillStyle = 'rgba(15, 32, 22, 0.72)';
            c.strokeStyle = 'rgba(255, 255, 255, 0.25)'; c.lineWidth = 1.5;
            c.beginPath(); c.arc(b.x, b.y, 10, 0, Math.PI * 2); c.fill(); c.stroke();
          }
          c.restore();
        });
      }

      if (this.currentId === 'brick_racer') {
        // Authentic green Brick Game LCD background!
        c.fillStyle = '#9bbc0f';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#0f380f';
        c.lineWidth = 6;
        c.strokeRect(3, 3, w - 6, h - 6);

        const cols = 13;
        const rows = 20;
        const cell = 18;
        const ox = Math.floor((w - cols * cell) / 2);
        const oy = Math.floor((h - rows * cell) / 2);

        const drawPx = (gx, gy, on) => {
          if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return;
          const px = ox + gx * cell;
          const py = oy + gy * cell;
          c.strokeStyle = on ? '#0f380f' : 'rgba(15, 56, 15, 0.14)';
          c.lineWidth = 1.6;
          c.strokeRect(px + 1.5, py + 1.5, cell - 3, cell - 3);
          c.fillStyle = on ? '#0f380f' : 'rgba(15, 56, 15, 0.11)';
          c.fillRect(px + 4, py + 4, cell - 8, cell - 8);
        };

        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) drawPx(col, r, false);
        }
        for (let r = 0; r < rows; r++) {
          if ((r + (4 - this.brickRoadOffset)) % 4 !== 0) {
            drawPx(0, r, true);
            drawPx(cols - 1, r, true);
          }
        }
        const laneCenter = (lane) => 3 + lane * 3;
        const drawBrickCar = (lane, topRow) => {
          const cx = laneCenter(lane);
          const shape = [
            [0, 0],
            [-1, 1], [0, 1], [1, 1],
            [0, 2],
            [-1, 3], [1, 3],
          ];
          for (const [dx, dy] of shape) drawPx(cx + dx, topRow + dy, true);
        };

        for (const car of this.brickCars) drawBrickCar(car.lane, car.y);
        const blinkOn = Math.floor(performance.now() / 160) % 2 === 0;
        for (const coin of this.brickCoins) {
          const cx = laneCenter(coin.lane);
          drawPx(cx, coin.y, blinkOn);
          drawPx(cx, coin.y + 1, true);
          if (coin.y >= 0 && coin.y < rows) {
            c.fillStyle = '#0f380f';
            c.font = '900 13px monospace';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText('€', ox + (cx + 0.5) * cell, oy + (coin.y + 0.5) * cell);
          }
        }
        drawBrickCar(this.brickLane, 15);

        if (this.brickCrashed) {
          c.fillStyle = 'rgba(15, 56, 15, 0.88)';
          c.fillRect(ox + 18, h / 2 - 30, cols * cell - 36, 60);
          c.fillStyle = '#9bbc0f';
          c.font = '900 26px monospace';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('CRASH!', w / 2, h / 2);
        }
      }

      // Floating popups
      for (const p of this.mgParticles) {
        c.save();
        c.globalAlpha = Math.max(0, p.life / p.maxLife);
        c.font = '900 20px Fredoka, sans-serif';
        c.textAlign = 'center';
        c.strokeStyle = '#1b1b1b';
        c.lineWidth = 4;
        c.strokeText(p.text, p.x, p.y);
        c.fillStyle = p.color;
        c.fillText(p.text, p.x, p.y);
        c.restore();
      }
    }
  }

  global.MiniGameManager = MiniGameManager;
})(window);
