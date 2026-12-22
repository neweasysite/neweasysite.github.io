// Unlockable Christmas Bonus Mini-Games (v2.0.20 thresholds):
// Euro Rain €10, Gift Rush €30, Light the Tree €50, Snowball Fight €70.
// Every bonus game pays at most €10, so a bonus can never chain straight
// into the next threshold 20 euros later.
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
      ribbon: '🎉 €30 BONUS MINI-GAME UNLOCKED!',
      desc: 'Tap the glowing Christmas presents (🎁 €1 & 🌟 €2) under the tree! Avoid stinky socks 🧦!',
      duration: 15,
      maxBonus: 8,
    },
    light_tree: {
      id: 'light_tree',
      title: '🎄 LIGHT THE TREE!',
      ribbon: '🎉 €50 BONUS MINI-GAME UNLOCKED!',
      desc: 'Tap the blinking bulbs 💡 and golden star ⭐ to light up the Christmas Tree! Avoid sparking plugs ⚡!',
      duration: 15,
      maxBonus: 7,
    },
    snowball_fight: {
      id: 'snowball_fight',
      title: '☃️ SNOWBALL FIGHT!',
      ribbon: '🎉 €70 BONUS MINI-GAME UNLOCKED!',
      desc: 'Tap the snowmen popping up in the snow (☃️ €1 & 🌟 €2)! Dodge the icy puddles 🧊!',
      duration: 15,
      maxBonus: 10,
    },
    brick_racer: {
      id: 'brick_racer',
      title: '🏎️ BRICK RACER',
      ribbon: '📺 5-IN-1 RETRO TV!',
      desc: 'Dodge oncoming pixel cars with ◀ / ▶ and grab flashing ★ stars for PTS!',
      duration: 60,
      maxBonus: 3,
      isTv: true,
    },
    brick_tetris: {
      id: 'brick_tetris',
      title: '🧱 BRICK TETRIS',
      ribbon: '📺 5-IN-1 RETRO TV!',
      desc: 'Move ◀ / ▶, rotate ↻ and drop ▼ falling blocks to clear lines!',
      duration: 60,
      maxBonus: 3,
      isTv: true,
    },
    pixel_snake: {
      id: 'pixel_snake',
      title: '🐍 PIXEL SNAKE',
      ribbon: '📺 5-IN-1 RETRO TV!',
      desc: 'Steer the pixel snake with ▲ ▼ ◀ ▶ to eat flashing apples!',
      duration: 60,
      maxBonus: 3,
      isTv: true,
    },
    brick_breakout: {
      id: 'brick_breakout',
      title: '🏓 BRICK BREAKOUT',
      ribbon: '📺 5-IN-1 RETRO TV!',
      desc: 'Slide the paddle ◀ / ▶ to bounce the pixel ball & smash bricks!',
      duration: 60,
      maxBonus: 3,
      isTv: true,
    },
    space_shooter: {
      id: 'space_shooter',
      title: '🚀 SPACE SHOOTER',
      ribbon: '📺 5-IN-1 RETRO TV!',
      desc: 'Move ◀ / ▶ and tap 🔥 to blast descending pixel aliens!',
      duration: 60,
      maxBonus: 3,
      isTv: true,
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
      this.tvMenuBox = document.getElementById('mg-tv-menu');
      this.btnTvExit = document.getElementById('mg-tv-exit');
      this.tvBar = document.getElementById('mg-tv-bar');
      this.btnTvMenu = document.getElementById('mg-btn-tv-menu');
      this.btnTvQuit = document.getElementById('mg-btn-tv-quit');
      this.tvDoneActions = document.getElementById('mg-tv-done-actions');
      this.btnPlayAgainTv = document.getElementById('mg-btn-play-again');
      this.btnOtherGames = document.getElementById('mg-btn-other-games');
      this.tvGuardUntil = 0;
      this.brickControls = document.getElementById('mg-brick-controls');
      this.btnLeft = document.getElementById('mg-btn-left');
      this.btnRight = document.getElementById('mg-btn-right');
      this.btnUp = document.getElementById('mg-btn-up');
      this.btnDown = document.getElementById('mg-btn-down');
      this.btnAction = document.getElementById('mg-btn-action');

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

    _armTvGuard(ms) { this.tvGuardUntil = performance.now() + (ms || 400); }
    _tvGuarded() { return performance.now() < this.tvGuardUntil; }

    _bindEvents() {
      // Ghost-click shield: swallow stray taps/clicks on the overlay right after the TV opens or changes screen
      const shield = (e) => {
        if (!this.active || !this._tvGuarded()) return;
        e.preventDefault();
        e.stopPropagation();
      };
      ['click', 'touchend', 'pointerup', 'mouseup'].forEach((t) => this.overlay.addEventListener(t, shield, true));
      const safeTap = (el, fn) => {
        if (!el) return;
        el.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (this._tvGuarded()) return;
          fn(e);
        });
      };
      this.btnStart.addEventListener('click', () => {
        this.audio.unlock();
        this.startPlay();
      });

      this.btnSkip.addEventListener('click', () => {
        this.close(0, false);
      });

      safeTap(this.btnBack, () => {
        const finalBonus = Math.max(0, Math.min(this.cfg ? this.cfg.maxBonus : 5, this.score));
        this.close(finalBonus, true);
      });

      if (this.tvMenuBox) {
        this.tvMenuBox.querySelectorAll('.tv-game-btn').forEach((btn) => {
          safeTap(btn, () => {
            this.audio.unlock();
            const gid = btn.getAttribute('data-tv-game');
            if (gid && CONFIGS[gid]) {
              this.currentId = gid;
              this.cfg = CONFIGS[gid];
              this.startPlay();
            }
          });
        });
      }
      if (this.btnTvExit) {
        safeTap(this.btnTvExit, () => this.close(0, false));
      }
      if (this.btnTvMenu) {
        safeTap(this.btnTvMenu, () => {
          if (this.rafId) cancelAnimationFrame(this.rafId);
          this.openTvMenu();
        });
      }
      if (this.btnTvQuit) {
        safeTap(this.btnTvQuit, () => {
          const finalBonus = Math.max(0, Math.min(this.cfg ? this.cfg.maxBonus : 3, this.score));
          this.close(finalBonus, true);
        });
      }
      safeTap(this.btnPlayAgainTv, () => {
        if (!this.cfg || !this.cfg.isTv) return;
        this.audio.unlock();
        this._bankTvScore();
        this.startPlay();
      });
      safeTap(this.btnOtherGames, () => {
        this._bankTvScore();
        this.openTvMenu();
      });
      const bindHold = (el, fn) => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
      };
      bindHold(this.btnLeft,   () => this.tvInput('left'));
      bindHold(this.btnRight,  () => this.tvInput('right'));
      bindHold(this.btnUp,     () => this.tvInput('up'));
      bindHold(this.btnDown,   () => this.tvInput('down'));
      bindHold(this.btnAction, () => this.tvInput('action'));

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
        } else if (this.currentId === 'snowball_fight') {
          this._tapSnowAt(pos.x, pos.y);
        } else if (this.cfg && this.cfg.isTv) {
          if (this.currentId === 'space_shooter' && pos.y < this.canvas.height * 0.55) {
            this.tvInput('action');
          } else {
            this.tvInput(pos.x < this.canvas.width / 2 ? 'left' : 'right');
          }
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
        if (!wasDown && this.phase === 'playing' && this.cfg && this.cfg.isTv) {
          if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.tvInput('left');
          if (e.code === 'ArrowRight' || e.code === 'KeyD') this.tvInput('right');
          if (e.code === 'ArrowUp' || e.code === 'KeyW') this.tvInput('up');
          if (e.code === 'ArrowDown' || e.code === 'KeyS') this.tvInput('down');
          if (e.code === 'Space') this.tvInput('action');
        }
      });
      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    }

    openTvMenu() {
      if (this.cfg && this.cfg.isTv && this.score > this.getHi(this.currentId)) this._saveHi(this.currentId, this.score);
      this.active = true;
      this.phase = 'tv_menu';
      this.currentId = 'tv_menu';
      this.cfg = null;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this.tvMenuBox) this.tvMenuBox.classList.remove('hidden');
      this.introBox.classList.add('hidden');
      this.playBox.classList.add('hidden');
      this.doneBox.classList.add('hidden');
      if (this.brickControls) this.brickControls.classList.add('hidden');
      if (this.tvBar) this.tvBar.classList.add('hidden');
      if (this.tvBar) this.tvBar.classList.add('hidden');
      if (this.tvDoneActions) this.tvDoneActions.classList.add('hidden');
      this._refreshTvMenuHi();
      this.overlay.classList.remove('hidden');
      this._armTvGuard(400);
    }

    // Euro won in a TV round is banked when the player plays again / picks another game
    _bankTvScore() {
      if (this.phase !== 'done' || !this.cfg || !this.cfg.isTv) return;
      const bonus = Math.max(0, Math.min(this.cfg.maxBonus, this.score));
      this.score = 0;
    }

    // v2.0.20: full reset for Play Again — no overlay, score or timer
    // may leak into the next round.
    reset() {
      this.active = false;
      this.phase = 'idle';
      this.currentId = null;
      this.cfg = null;
      this.score = 0;
      this.timeLeft = 0;
      this.drops = [];
      this.cells = [];
      this.bulbs = [];
      this.snowTargets = [];
      this.mgParticles = [];
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
      this.overlay.classList.add('hidden');
      if (this.tvMenuBox) this.tvMenuBox.classList.add('hidden');
      this.introBox.classList.add('hidden');
      this.playBox.classList.add('hidden');
      this.doneBox.classList.add('hidden');
    }

    open(gameId, milestone) {
      const cfg = CONFIGS[gameId];
      if (!cfg) return;
      this.active = true;
      this.currentId = gameId;
      this.cfg = cfg;
      this.phase = 'intro';
      this.score = 0;
      this.timeLeft = cfg.duration;

      this.ribbonEl.textContent = milestone
        ? '🎉 €' + milestone + ' BONUS MINI-GAME UNLOCKED!'
        : cfg.ribbon;
      this.titleEl.textContent = cfg.title;
      this.descEl.textContent = cfg.desc;

      if (this.tvMenuBox) this.tvMenuBox.classList.add('hidden');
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
      if (this.cfg.isTv) this._tvHud(); else this.hudScoreEl.textContent = '€0 / €' + this.cfg.maxBonus;

      if (this.tvMenuBox) this.tvMenuBox.classList.add('hidden');
      if (this.tvDoneActions) this.tvDoneActions.classList.add('hidden');
      this._armTvGuard(400);
      this.introBox.classList.add('hidden');
      this.playBox.classList.remove('hidden');
      this.doneBox.classList.add('hidden');
      const isTv = !!(this.cfg && this.cfg.isTv);
      if (this.brickControls) this.brickControls.classList.toggle('hidden', !isTv);
      if (this.tvBar) this.tvBar.classList.toggle('hidden', !isTv);
      if (isTv && this.btnUp && this.btnDown && this.btnAction) {
        this.btnUp.classList.toggle('hidden', this.currentId !== 'pixel_snake');
        this.btnDown.classList.toggle('hidden', this.currentId !== 'pixel_snake' && this.currentId !== 'brick_tetris');
        this.btnAction.classList.toggle('hidden', this.currentId !== 'brick_tetris' && this.currentId !== 'space_shooter');
        if (this.currentId === 'brick_tetris') this.btnAction.textContent = '↻';
        else if (this.currentId === 'space_shooter') this.btnAction.textContent = '🔥';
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
      } else if (this.currentId === 'snowball_fight') {
        this.snowTargets = [];
        this.snowSpawnTimer = 0.3;
        this._spawnSnowTarget('snow1');
        this._spawnSnowTarget('snow2');
        this._spawnSnowTarget('puddle');
      } else if (this.currentId === 'brick_racer') {
        this.brickLane = 1; // 0=left, 1=mid, 2=right
        this.brickCars = [{ lane: 0, y: -2 }, { lane: 2, y: -11 }];
        this.brickCoins = [{ lane: 1, y: -6 }];
        this.brickStepTimer = 0;
        this.brickRoadOffset = 0;
        this.brickDodged = 0;
        this.brickCrashed = false;
        this.brickCrashTimer = 0;
      } else if (this.currentId === 'brick_tetris') {
        this.tetCols = 10;
        this.tetRows = 18;
        this.tetGrid = Array.from({ length: 18 }, () => Array(10).fill(0));
        this.tetDropTimer = 0;
        this.tetLines = 0;
        this.tetOver = false;
        this._spawnTetPiece();
      } else if (this.currentId === 'pixel_snake') {
        this.snCols = 13;
        this.snRows = 18;
        this.snake = [{ x: 6, y: 10 }, { x: 6, y: 11 }, { x: 6, y: 12 }];
        this.snDir = { x: 0, y: -1 };
        this.snNextDir = { x: 0, y: -1 };
        this.snStepTimer = 0;
        this.snApples = 0;
        this.snOver = false;
        this._spawnSnakeFood();
      } else if (this.currentId === 'brick_breakout') {
        this.bkCols = 13;
        this.bkRows = 18;
        this.bkPadX = 5; // occupies x..x+2
        this.bkBall = { x: 6, y: 14, dx: 1, dy: -1 };
        this.bkBricks = [];
        for (let r = 1; r <= 4; r++) {
          for (let col = 1; col < 12; col++) this.bkBricks.push({ x: col, y: r, alive: true });
        }
        this.bkStepTimer = 0;
        this.bkBroken = 0;
      } else if (this.currentId === 'space_shooter') {
        this.spCols = 13;
        this.spRows = 18;
        this.spShipX = 6;
        this.spBullets = [];
        this.spAliens = [];
        for (let r = 1; r <= 3; r++) {
          for (let col = 2; col <= 10; col += 2) this.spAliens.push({ x: col, y: r, alive: true });
        }
        this.spAlienDir = 1;
        this.spStepTimer = 0;
        this.spAlienMoveTick = 0;
        this.spAutoFireTimer = 0;
        this.spKills = 0;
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
      if (this.cfg.isTv) {
        const prevHi = this.getHi(this.currentId);
        if (this.score > prevHi) this._saveHi(this.currentId, this.score);
        this.doneScoreEl.textContent = this.score + ' PTS';
        this._tvDoneHi = this.score > prevHi ? '🏆 NEW HI-SCORE: ' + this.score + '!' : 'HI-SCORE: ' + prevHi;
      } else {
        this.doneScoreEl.textContent = '+€' + bonus;
      }
      this.doneMsgEl.textContent = this.currentId === 'gift_rush'
        ? '🎄 Bonus Champion unlocked! Added to Nathaniel\'s Euro Jar!'
        : '✨ Awesome catching! Added straight to Nathaniel\'s Euro Jar!';

      this.playBox.classList.add('hidden');
      if (this.brickControls) this.brickControls.classList.add('hidden');
      const isTv = !!(this.cfg && this.cfg.isTv);
      if (this.tvBar) this.tvBar.classList.add('hidden');
      if (this.tvDoneActions) this.tvDoneActions.classList.toggle('hidden', !isTv);
      if (isTv) {
        this.doneMsgEl.textContent = this._tvDoneHi + ' — Keep playing TV or go back to the game?';
      }
      this.doneBox.classList.remove('hidden');
      this._armTvGuard(400);
      this.audio.sfxFanfare();
    }

    close(bonusEuros, completed) {
      if (this.cfg && this.cfg.isTv) {
        if (this.score > this.getHi(this.currentId)) this._saveHi(this.currentId, this.score);
        bonusEuros = 0;
      }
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

    // v2.0.20 Snowball Fight (€70): snowmen pop up at random spots in the
    // snowfield; tap them before they duck back down. Icy puddles cost €1.
    _spawnSnowTarget(forcedKind) {
      if (!this.snowTargets) this.snowTargets = [];
      for (let tries = 0; tries < 12; tries++) {
        const x = 46 + Math.random() * (this.canvas.width - 92);
        const y = 96 + Math.random() * (this.canvas.height - 150);
        if (this.snowTargets.some((t) => Math.hypot(t.x - x, t.y - y) < 74)) continue;
        const r = Math.random();
        const kind = forcedKind || (r < 0.55 ? 'snow1' : r < 0.82 ? 'snow2' : 'puddle');
        const life = kind === 'snow2' ? 1.25 : 1.6;
        this.snowTargets.push({ x, y, kind, timer: life, maxTimer: life });
        return true;
      }
      return false;
    }

    _tapSnowAt(px, py) {
      if (!this.snowTargets) return false;
      for (let i = this.snowTargets.length - 1; i >= 0; i--) {
        const t = this.snowTargets[i];
        if (Math.hypot(px - t.x, py - t.y) > 38) continue;
        this.snowTargets.splice(i, 1);
        if (t.kind === 'puddle') {
          this.score = Math.max(0, this.score - 1);
          this.audio.sfxCaught();
          this._addPopup(t.x, t.y - 18, '-€1 🧊', '#9adcff');
        } else {
          const pts = t.kind === 'snow2' ? 2 : 1;
          this.score = Math.min(this.cfg.maxBonus, this.score + pts);
          this.audio.sfxCoin(pts === 2);
          this._addPopup(t.x, t.y - 18, '+€' + pts + ' ☃️', '#ffe866');
        }
        this.hudScoreEl.textContent = '€' + this.score + ' / €' + this.cfg.maxBonus;
        return true;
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

    tvInput(cmd) {
      if (this.phase !== 'playing' || !this.cfg || !this.cfg.isTv) return;
      if (this.currentId === 'brick_racer') {
        if (cmd === 'left') this.moveBrickLane(-1);
        if (cmd === 'right') this.moveBrickLane(1);
      } else if (this.currentId === 'brick_tetris' && !this.tetOver && this.tetPiece) {
        if (cmd === 'left' && this._tetFits(this.tetPiece.shape, this.tetPiece.x - 1, this.tetPiece.y)) {
          this.tetPiece.x -= 1; this.audio.sfxStep(true);
        } else if (cmd === 'right' && this._tetFits(this.tetPiece.shape, this.tetPiece.x + 1, this.tetPiece.y)) {
          this.tetPiece.x += 1; this.audio.sfxStep(true);
        } else if (cmd === 'down' && this._tetFits(this.tetPiece.shape, this.tetPiece.x, this.tetPiece.y + 1)) {
          this.tetPiece.y += 1;
        } else if (cmd === 'action' || cmd === 'up') {
          const rot = this.tetPiece.shape[0].map((_, c) => this.tetPiece.shape.map((r) => r[c]).reverse());
          if (this._tetFits(rot, this.tetPiece.x, this.tetPiece.y)) {
            this.tetPiece.shape = rot; this.audio.sfxStep(true);
          }
        }
      } else if (this.currentId === 'pixel_snake' && !this.snOver) {
        const map = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, up: { x: 0, y: -1 }, down: { x: 0, y: 1 } };
        const nd = map[cmd];
        if (nd && (nd.x !== -this.snDir.x || nd.y !== -this.snDir.y)) {
          this.snNextDir = nd;
          this.audio.sfxStep(true);
        }
      } else if (this.currentId === 'brick_breakout') {
        if (cmd === 'left') this.bkPadX = Math.max(0, this.bkPadX - 1);
        if (cmd === 'right') this.bkPadX = Math.min(this.bkCols - 3, this.bkPadX + 1);
        this.audio.sfxStep(true);
      } else if (this.currentId === 'space_shooter') {
        if (cmd === 'left') { this.spShipX = Math.max(1, this.spShipX - 1); this.audio.sfxStep(true); }
        else if (cmd === 'right') { this.spShipX = Math.min(this.spCols - 2, this.spShipX + 1); this.audio.sfxStep(true); }
        else if (cmd === 'action' || cmd === 'up') {
          if (this.spBullets.length < 4) {
            this.spBullets.push({ x: this.spShipX, y: this.spRows - 3 });
            this.audio.sfxStep(false);
          }
        }
      }
    }

    _spawnTetPiece() {
      const shapes = [
        [[1, 1, 1, 1]],
        [[1, 1], [1, 1]],
        [[0, 1, 0], [1, 1, 1]],
        [[1, 0, 0], [1, 1, 1]],
        [[0, 1, 1], [1, 1, 0]],
      ];
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      this.tetPiece = { shape, x: Math.floor((this.tetCols - shape[0].length) / 2), y: 0 };
      if (!this._tetFits(shape, this.tetPiece.x, this.tetPiece.y)) {
        this.tetOver = true;
        if (this.audio.sfxCrash) this.audio.sfxCrash();
        this._finishPlay();
      }
    }

    _tetFits(shape, px, py) {
      for (let r = 0; r < shape.length; r++) {
        for (let col = 0; col < shape[r].length; col++) {
          if (!shape[r][col]) continue;
          const gx = px + col, gy = py + r;
          if (gx < 0 || gx >= this.tetCols || gy >= this.tetRows) return false;
          if (gy >= 0 && this.tetGrid[gy][gx]) return false;
        }
      }
      return true;
    }

    _spawnSnakeFood() {
      for (let tries = 0; tries < 40; tries++) {
        const fx = Math.floor(Math.random() * this.snCols);
        const fy = Math.floor(Math.random() * this.snRows);
        if (!this.snake.some((s) => s.x === fx && s.y === fy)) {
          this.snFood = { x: fx, y: fy };
          return;
        }
      }
      this.snFood = { x: 6, y: 4 };
    }

    _awardTvPoint(pts) {
      this.score += (pts || 10);
      this._tvHud();
      this.audio.sfxCoin(false);
    }
    _hiKey(id) { return 'nath_tv_hi_' + id; }
    getHi(id) { try { return parseInt(localStorage.getItem(this._hiKey(id)) || '0', 10) || 0; } catch (e) { return 0; } }
    _saveHi(id, v) { try { localStorage.setItem(this._hiKey(id), String(v)); } catch (e) {} }
    _tvHud() {
      const hi = Math.max(this.getHi(this.currentId), this.score);
      this.hudScoreEl.textContent = this.score + ' PTS • HI ' + hi;
    }
    _refreshTvMenuHi() {
      if (!this.tvMenuBox) return;
      this.tvMenuBox.querySelectorAll('.tv-game-btn').forEach((btn) => {
        if (!btn.dataset.base) btn.dataset.base = btn.textContent;
        btn.textContent = btn.dataset.base + '  •  HI ' + this.getHi(btn.getAttribute('data-tv-game'));
      });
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
      } else if (this.currentId === 'snowball_fight') {
        this.snowSpawnTimer -= dt;
        if (this.snowSpawnTimer <= 0) {
          this.snowSpawnTimer = 0.5;
          if ((this.snowTargets || []).length < 5) this._spawnSnowTarget();
        }
        for (let i = (this.snowTargets || []).length - 1; i >= 0; i--) {
          this.snowTargets[i].timer -= dt;
          if (this.snowTargets[i].timer <= 0) this.snowTargets.splice(i, 1);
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
              this._awardTvPoint(25);
            } else if (coin.y > 21) {
              this.brickCoins.splice(i, 1);
            }
          }
          // Recycle dodged cars & award €1 every 5 cars dodged
          for (let i = this.brickCars.length - 1; i >= 0; i--) {
            if (this.brickCars[i].y > 20) {
              this.brickCars.splice(i, 1);
              this.brickDodged += 1;
              this.score += 5; this._tvHud();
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
      } else if (this.currentId === 'brick_tetris' && !this.tetOver && this.tetPiece) {
        this.tetDropTimer += dt;
        if (this.tetDropTimer >= 0.42) {
          this.tetDropTimer = 0;
          if (this._tetFits(this.tetPiece.shape, this.tetPiece.x, this.tetPiece.y + 1)) {
            this.tetPiece.y += 1;
          } else {
            for (let r = 0; r < this.tetPiece.shape.length; r++) {
              for (let col = 0; col < this.tetPiece.shape[r].length; col++) {
                if (this.tetPiece.shape[r][col] && this.tetPiece.y + r >= 0) {
                  this.tetGrid[this.tetPiece.y + r][this.tetPiece.x + col] = 1;
                }
              }
            }
            for (let r = this.tetRows - 1; r >= 0; r--) {
              if (this.tetGrid[r].every((v) => v === 1)) {
                this.tetGrid.splice(r, 1);
                this.tetGrid.unshift(Array(this.tetCols).fill(0));
                this.tetLines += 1;
                this._awardTvPoint();
                r++;
              }
            }
            this._spawnTetPiece();
          }
        }
      } else if (this.currentId === 'pixel_snake' && !this.snOver) {
        this.snStepTimer += dt;
        if (this.snStepTimer >= 0.19) {
          this.snStepTimer = 0;
          this.snDir = this.snNextDir;
          const head = { x: this.snake[0].x + this.snDir.x, y: this.snake[0].y + this.snDir.y };
          if (head.x < 0 || head.x >= this.snCols || head.y < 0 || head.y >= this.snRows || this.snake.some((s) => s.x === head.x && s.y === head.y)) {
            this.snOver = true;
            if (this.audio.sfxCrash) this.audio.sfxCrash();
            this._finishPlay();
            return;
          }
          this.snake.unshift(head);
          if (this.snFood && head.x === this.snFood.x && head.y === this.snFood.y) {
            this.snApples += 1;
            this._awardTvPoint(10);
            this._spawnSnakeFood();
          } else {
            this.snake.pop();
          }
        }
      } else if (this.currentId === 'brick_breakout') {
        this.bkStepTimer += dt;
        if (this.bkStepTimer >= 0.13) {
          this.bkStepTimer = 0;
          let nx = this.bkBall.x + this.bkBall.dx;
          let ny = this.bkBall.y + this.bkBall.dy;
          if (nx < 0 || nx >= this.bkCols) { this.bkBall.dx *= -1; nx = this.bkBall.x + this.bkBall.dx; }
          if (ny < 0) { this.bkBall.dy *= -1; ny = this.bkBall.y + this.bkBall.dy; }
          const hit = this.bkBricks.find((b) => b.alive && b.x === nx && b.y === ny);
          if (hit) {
            hit.alive = false;
            this.bkBall.dy *= -1;
            this.bkBroken += 1;
            this.audio.sfxStep(true);
            this._awardTvPoint(5);
          }
          if (ny === this.bkRows - 2 && nx >= this.bkPadX && nx <= this.bkPadX + 2) {
            this.bkBall.dy = -1;
            if (nx === this.bkPadX) this.bkBall.dx = -1;
            else if (nx === this.bkPadX + 2) this.bkBall.dx = 1;
            this.audio.sfxStep(false);
          } else if (ny >= this.bkRows) {
            if (this.audio.sfxCrash) this.audio.sfxCrash();
            this._finishPlay();
            return;
          }
          this.bkBall.x = Math.max(0, Math.min(this.bkCols - 1, nx));
          this.bkBall.y = Math.max(0, ny);
        }
      } else if (this.currentId === 'space_shooter') {
        this.spStepTimer += dt;
        this.spAutoFireTimer += dt;
        if (this.spAutoFireTimer >= 0.65 && this.spBullets.length < 3) {
          this.spAutoFireTimer = 0;
          this.spBullets.push({ x: this.spShipX, y: this.spRows - 3 });
        }
        if (this.spStepTimer >= 0.14) {
          this.spStepTimer = 0;
          for (let i = this.spBullets.length - 1; i >= 0; i--) {
            this.spBullets[i].y -= 1;
            const b = this.spBullets[i];
            const hit = this.spAliens.find((a) => a.alive && a.x === b.x && a.y === b.y);
            if (hit) {
              hit.alive = false;
              this.spBullets.splice(i, 1);
              this.spKills += 1;
              this.audio.sfxStep(true);
              this._awardTvPoint(10);
            } else if (b.y < 0) {
              this.spBullets.splice(i, 1);
            }
          }
          this.spAlienMoveTick += 1;
          if (this.spAlienMoveTick % 4 === 0) {
            const alive = this.spAliens.filter((a) => a.alive);
            if (alive.length === 0) {
              for (let r = 1; r <= 3; r++) {
                for (let col = 2; col <= 10; col += 2) this.spAliens.push({ x: col, y: r, alive: true });
              }
            } else {
              const hitEdge = alive.some((a) => a.x + this.spAlienDir <= 0 || a.x + this.spAlienDir >= this.spCols - 1);
              if (hitEdge) {
                this.spAlienDir *= -1;
                for (const a of alive) a.y += 1;
              } else {
                for (const a of alive) a.x += this.spAlienDir;
              }
              if (alive.some((a) => a.y >= this.spRows - 3)) {
                if (this.audio.sfxCrash) this.audio.sfxCrash();
                this._finishPlay();
                return;
              }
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

      if (this.currentId === 'snowball_fight') {
        c.fillStyle = '#e8f4ff';
        c.fillRect(0, 64, w, h - 64);
        c.fillStyle = 'rgba(150,190,230,0.35)';
        for (let i = 0; i < 7; i++) {
          c.beginPath();
          c.ellipse(30 + ((i * 67) % (w - 40)), 96 + ((i * 53) % (h - 130)), 34, 9, 0.2, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#ffe566';
        c.font = '800 15px Fredoka, sans-serif';
        c.textAlign = 'center';
        c.fillText('☃️ TAP THE SNOWMEN! ☃️', w / 2, 30);
        c.fillStyle = '#cce8d8';
        c.font = '700 11.5px Nunito, sans-serif';
        c.fillText('☃️ = +€1   •   🌟 = +€2   •   🧊 = -€1', w / 2, 50);
        for (const t of this.snowTargets || []) {
          const pop = Math.min(1, (t.maxTimer - t.timer) * 7 + 0.35);
          c.save();
          c.translate(t.x, t.y);
          c.scale(pop, pop);
          if (t.kind === 'puddle') {
            c.fillStyle = '#7cc4e8';
            c.strokeStyle = '#dff6ff';
            c.lineWidth = 3;
            c.beginPath(); c.ellipse(0, 8, 34, 15, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.font = '24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText('🧊', 0, 2);
          } else {
            c.fillStyle = 'rgba(90,120,160,0.3)';
            c.beginPath(); c.ellipse(2, 24, 26, 8, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#ffffff';
            c.strokeStyle = t.kind === 'snow2' ? '#f2c94c' : 'rgba(150,180,215,0.9)';
            c.lineWidth = t.kind === 'snow2' ? 3.5 : 2;
            c.beginPath(); c.arc(0, 12, 21, 0, Math.PI * 2); c.fill(); c.stroke();
            c.beginPath(); c.arc(0, -14, 14, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#26303a';
            c.beginPath(); c.arc(-4.5, -17, 2.2, 0, Math.PI * 2); c.arc(4.5, -17, 2.2, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#e67e22';
            c.beginPath(); c.moveTo(0, -13); c.lineTo(13, -10); c.lineTo(0, -8); c.closePath(); c.fill();
            c.fillStyle = t.kind === 'snow2' ? '#f2c94c' : '#d9383a';
            c.fillRect(-11, -4, 22, 6);
            c.font = '15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(t.kind === 'snow2' ? '🌟' : '☃️', 0, 15);
          }
          c.restore();
        }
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
            c.fillText('★', ox + (cx + 0.5) * cell, oy + (coin.y + 0.5) * cell);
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

      if (this.cfg && this.cfg.isTv && this.currentId !== 'brick_racer') {
        c.fillStyle = '#9bbc0f';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#0f380f';
        c.lineWidth = 6;
        c.strokeRect(3, 3, w - 6, h - 6);

        const cols = this.currentId === 'brick_tetris' ? this.tetCols : 13;
        const rows = 18;
        const cell = this.currentId === 'brick_tetris' ? 20 : 19;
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

        if (this.currentId === 'brick_tetris') {
          for (let r = 0; r < this.tetRows; r++) {
            for (let col = 0; col < this.tetCols; col++) {
              if (this.tetGrid[r][col]) drawPx(col, r, true);
            }
          }
          if (this.tetPiece) {
            for (let r = 0; r < this.tetPiece.shape.length; r++) {
              for (let col = 0; col < this.tetPiece.shape[r].length; col++) {
                if (this.tetPiece.shape[r][col]) drawPx(this.tetPiece.x + col, this.tetPiece.y + r, true);
              }
            }
          }
        } else if (this.currentId === 'pixel_snake') {
          for (const seg of this.snake) drawPx(seg.x, seg.y, true);
          if (this.snFood && Math.floor(performance.now() / 160) % 2 === 0) {
            drawPx(this.snFood.x, this.snFood.y, true);
          }
        } else if (this.currentId === 'brick_breakout') {
          for (const b of this.bkBricks) if (b.alive) drawPx(b.x, b.y, true);
          for (let p = 0; p < 3; p++) drawPx(this.bkPadX + p, this.bkRows - 2, true);
          drawPx(this.bkBall.x, this.bkBall.y, true);
        } else if (this.currentId === 'space_shooter') {
          for (const a of this.spAliens) if (a.alive) drawPx(a.x, a.y, true);
          for (const b of this.spBullets) drawPx(b.x, b.y, true);
          drawPx(this.spShipX, this.spRows - 2, true);
          drawPx(this.spShipX - 1, this.spRows - 1, true);
          drawPx(this.spShipX, this.spRows - 1, true);
          drawPx(this.spShipX + 1, this.spRows - 1, true);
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
