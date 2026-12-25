// Unlockable Christmas Bonus Mini-Games (v2.0.20 thresholds):
// Euro Rain €10, Gift Rush €30, Light the Tree €50, Snowball Fight €70,
// and the v2.7.56 grand finale: Santa's Golden Sleigh at €150.
// Every threshold bonus game pays at most €10 (Santa €20 — he is last,
// there is no next threshold to chain into), so a bonus can never chain
// straight into the next threshold 20 euros later. The playground sled
// race is not a threshold bonus; since v2.7.61 it pays at
// most €3 total: winner €3, 2nd €1, last place €0.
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
    // v2.7.56: the €150 grand finale. Santa's sleigh crosses the
    // sky dropping presents; Nathaniel catches them in the big
    // sack. 🎁 €1, 🌟 €2, the rare golden present €5, coal 🪨 -€1.
    // 25 seconds, max €20 — the biggest bonus in the game.
    santa_sleigh: {
      id: 'santa_sleigh',
      title: "🎅 SANTA'S GOLDEN SLEIGH!",
      ribbon: '👑 €150 GRAND BONUS UNLOCKED!',
      desc: "Santa is flying over the house dropping presents! Slide Nathaniel's big sack to catch 🎁 €1, 🌟 €2 and the rare golden present €5! Dodge the coal 🪨!",
      duration: 25,
      maxBonus: 20,
    },
    // v2.0.25: sled run from the playground hill.
    // v2.7.59: rebuilt as a proper SLED RACE, Crash-Team-Racing
    // style — Nathaniel picks TWO rivals (family, Mr Fix-It, and
    // Kamil once unlocked), countdown with a rocket start, drift
    // boosts, ❓ item crates, banana/ice traps, homing snowballs,
    // turbos and shields. Reward cap was €10: 7 track coins +
    // podium prize €3/€2/€1.
    // v2.7.60: tuned for a 7-year-old (Castiel: too hard even for
    // him) — far fewer obstacles, 12 coins, ❓ crates in pairs,
    // ⚡ boost pads, slower top speed, rivals who genuinely crash
    // into things, and a pulled-back camera so much more of the
    // track ahead is visible.
    // v2.7.61: STILL too hard, so: Nathaniel is now plainly the
    // fastest sled, rivals stumble on their own, dodge worse and
    // hesitate with items, and his snowballs AUTO-AIM (lock-on
    // reticle, homing forward or backward) so a throw actually
    // hits something. Track stars ⭐ are just for fun + a tiny
    // boost — euros come only from the podium: winner €3,
    // 2nd €1, LAST PLACE €0. Max €3 for the whole race.
    sled_run: {
      id: 'sled_run',
      title: '🛷 SLED RACE!',
      ribbon: '🏁 THE BIG SLED RACE!',
      desc: 'Pick 2 rivals and race them down the hill! Grab ⭐ stars, ❓ crates and ⚡ boost pads, drop traps and fire auto-aim snowballs 🎯☃️! Winner €3, 2nd €1, last place €0.',
      duration: 150,
      maxBonus: 3,
      isSled: true,
    },
    // v2.0.29: Nu Pogodi-style egg catch in the coop. Hens roll
    // eggs down four chutes (left/right, up/down); catch 20 with
    // the basket, tempo rises as you catch, a miss just splats —
    // no money penalty. The 20 eggs then ride in the HUD until
    // Babci at home trades them for €3 (game.js).
    egg_catch: {
      id: 'egg_catch',
      title: '🥚 EGG CATCH!',
      ribbon: '🐔 THE HENS ARE LAYING!',
      desc: 'Catch 20 eggs! Push the joystick toward the chute (or drag on the coop) to move the basket. It gets faster, a dropped egg just splats — but watch out for pink ZBUKI: catching one smashes 2 eggs in your basket, so let it fall!',
      duration: 9999,
      maxBonus: 0,
      isEggs: true,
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

  // v2.7.59 sled race roster. speed = top-speed factor, skill =
  // obstacle avoidance, aggro = how keen they are with items/traps.
  // v2.7.60: skill lowered across the board — rivals must visibly
  // bonk into trees and rocks too, not glide through perfectly.
  const SLED_RACERS = [
    // v2.7.62: REAL difficulty tiers (diff shown as stars on the
    // select screen). Cioci is weak and wobbly, Daddy is properly
    // good, and the girls (Oliwia, Lenka) are genuinely hard.
    // v2.7.63: the girls are harder still, and Kamil the game
    // admin is the HARDEST of all (diff 6).
    // v2.7.65: Kamil is now plainly the FASTEST sled on the hill,
    // not just the cleanest driver. speedF 1.24 puts his top
    // speed at 374 -> 583 (rival base 302+168p x 1.24) — about
    // 14% faster than Lenka (329 -> 512) and about 11% faster
    // than Nathaniel himself (338 -> 526), so he visibly pulls
    // away from Lenka instead of riding beside her. Beating him
    // takes rocket starts, boost pads, drift boosts and items.
    // Skill 0.99: he almost never stumbles and steers round
    // obstacles instead of hitting them (see _updateSledRival),
    // and his rocket start is guaranteed (see _initSledRace).
    { id: 'cioci',  name: 'Cioci',      icon: '🧣', color: '#156b59', trait: 'Wobbly sled',     diff: 1, speedF: 0.90, skill: 0.30, aggro: 0.30 },
    { id: 'babci',  name: 'Babci',      icon: '👵', color: '#6c3b7a', trait: 'Trap queen',      diff: 2, speedF: 0.93, skill: 0.45, aggro: 0.60 },
    { id: 'remek',  name: 'Remek',      icon: '🪵', color: '#7a4a1f', trait: 'Strong & heavy',  diff: 2, speedF: 0.96, skill: 0.40, aggro: 0.32 },
    { id: 'fixit',  name: 'Mr Fix-It',  icon: '🔧', color: '#b45309', trait: 'Fixes & boosts',  diff: 3, speedF: 0.99, skill: 0.56, aggro: 0.48 },
    { id: 'anika',  name: 'Mummy',      icon: '👩', color: '#9e2b58', trait: 'Smooth steering', diff: 3, speedF: 1.00, skill: 0.64, aggro: 0.38 },
    { id: 'daddy',  name: 'Daddy',      icon: '👨', color: '#a62629', trait: 'Fast & brave',    diff: 4, speedF: 1.03, skill: 0.68, aggro: 0.50 },
    { id: 'oliwia', name: 'Oliwia',     icon: '🎀', color: '#c2185b', trait: 'Light & nimble',  diff: 5, speedF: 1.08, skill: 0.88, aggro: 0.65 },
    { id: 'lena',   name: 'Lenka',      icon: '🌼', color: '#0f766e', trait: 'Careful lines',   diff: 5, speedF: 1.09, skill: 0.92, aggro: 0.60 },
    { id: 'kamil',  name: 'Kamil',      icon: '🕵️', color: '#1d7a46', trait: 'Game admin!',     diff: 6, speedF: 1.24, skill: 0.99, aggro: 0.92, locked: true },
  ];
  const SLED_ITEMS = {
    banana:   { icon: '🍌', label: 'BANANA!' },
    ice:      { icon: '🧊', label: 'ICE TRAP!' },
    snowball: { icon: '☃️', label: '🎯 FIRE!' }, // v2.7.61 auto-aim
    turbo:    { icon: '⚡', label: 'TURBO!' },
    shield:   { icon: '🛡️', label: 'SHIELD!' },
  };

  // v2.7.64: the REAL character faces from the game itself —
  // no generic emoji / hand-drawn heads. Draws the character's
  // own front sprite (head + torso, portrait style) centred on
  // (x, y) where y is the sprite origin; Kamil uses his own
  // game-admin sprite from yard.js, clipped to the upper body.
  function drawGameFace(c, id, x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale || 1, scale || 1);
    if (id === 'kamil') {
      if (global.WinterYard && global.WinterYard.drawKamilMan) {
        c.beginPath(); c.rect(-26, -44, 52, 52); c.clip();
        c.translate(0, 35); // head centre lands at y-19, like the others
        global.WinterYard.drawKamilMan(c, performance.now() / 1000);
      }
    } else if (global.Characters && global.Characters.drawCharacterSprite) {
      global.Characters.drawCharacterSprite(c, id, 0, 0, { portrait: true });
    }
    c.restore();
  }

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
      this.sledSelectBox = document.getElementById('mg-sled-select'); // v2.7.59
      this.sledRacersEl = document.getElementById('mg-sled-racers');
      this.sledHintEl = document.getElementById('mg-sled-hint');
      this.btnSledStart = document.getElementById('mg-sled-start');
      this.btnSledRandom = document.getElementById('mg-sled-random');
      this.btnSledBack = document.getElementById('mg-sled-back');
      this.btnSledItem = document.getElementById('mg-sled-item');
      this.sledItemIconEl = document.getElementById('mg-sled-item-icon');
      this.sledItemLabelEl = document.getElementById('mg-sled-item-label');
      this.sledChosen = ['daddy', 'cioci']; // last picked rivals
      this.sledKamilUnlocked = false; // game.js sets this (10 Kamils)
      this.tvMenuBox = document.getElementById('mg-tv-menu');
      this.btnTvExit = document.getElementById('mg-tv-exit');
      this.tvBar = document.getElementById('mg-tv-bar');
      this.btnTvMenu = document.getElementById('mg-btn-tv-menu');
      this.btnTvQuit = document.getElementById('mg-btn-tv-quit');
      this.btnCloseX = document.getElementById('mg-btn-close-x'); // v2.0.29 X at the top (sled + eggs)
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
      // v2.0.31: analog joystick replaces arrow buttons in sled + eggs
      this.joyBox = document.getElementById('mg-joystick');
      this.joyBase = document.getElementById('mg-joy-base');
      this.joyKnob = document.getElementById('mg-joy-knob');
      this.joyLabel = document.getElementById('mg-joy-label');
      this.joy = { x: 0, y: 0, active: false, id: null };
      this.joyHopArmed = true;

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

      // v2.7.59 sled race: opponent select + item button
      if (this.btnSledStart) safeTap(this.btnSledStart, () => {
        if (this.sledChosen.length !== 2) return;
        this.audio.unlock();
        this.startPlay();
      });
      if (this.btnSledRandom) safeTap(this.btnSledRandom, () => {
        const pool = SLED_RACERS.filter((r) => !r.locked || this.sledKamilUnlocked);
        const shuffled = pool.slice().sort(() => Math.random() - 0.5);
        this.sledChosen = [shuffled[0].id, shuffled[1].id];
        this.audio.unlock();
        this._renderSledSelect();
      });
      if (this.btnSledBack) safeTap(this.btnSledBack, () => this.exitSled());
      if (this.btnSledItem) {
        this.btnSledItem.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          this.audio.unlock();
          this.sledInput('action');
        });
      }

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
      // v2.0.26: leave the sled run at any moment (coins already
      // grabbed are kept; the sled cooldown started with the ride
      // is what stops exit-and-refarm loops). No tap guard here:
      // EXIT must work instantly, even right after starting.
      if (this.btnCloseX) this.btnCloseX.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (this.cfg && this.cfg.isEggs) this.exitEggs(); else this.exitSled();
      });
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
      // v2.0.25: sled steering buttons are hold-to-steer
      const sledHold = (el, side) => {
        if (!el) return;
        const off = () => { if (this.sledHeld) this.sledHeld[side] = false; };
        el.addEventListener('pointerup', off);
        el.addEventListener('pointerleave', off);
        el.addEventListener('pointercancel', off);
      };
      sledHold(this.btnLeft, 'left');
      sledHold(this.btnRight, 'right');
      bindHold(this.btnUp,     () => this.tvInput('up'));
      bindHold(this.btnDown,   () => this.tvInput('down'));
      bindHold(this.btnAction, () => this.tvInput('action'));

      // v2.0.31: analog joystick — sled steers proportionally and
      // hops on an upward flick; eggs basket follows the push
      // direction (diagonals set side+row together). Smooth touch,
      // no arrow buttons in these two games.
      const joySet = (dx, dy) => {
        const mag = Math.hypot(dx, dy);
        if (mag > 1) { dx /= mag; dy /= mag; }
        this.joy.x = dx; this.joy.y = dy;
        if (this.joyKnob) this.joyKnob.style.transform =
          'translate(' + (dx * 40) + 'px,' + (dy * 40) + 'px)';
        if (this.phase !== 'playing') return;
        if (this.currentId === 'egg_catch') {
          if (dx < -0.42) this.eggInput('left');
          else if (dx > 0.42) this.eggInput('right');
          if (dy < -0.42) this.eggInput('up');
          else if (dy > 0.42) this.eggInput('down');
        } else if (this.currentId === 'sled_run') {
          if (dy < -0.68 && this.joyHopArmed) {
            this.joyHopArmed = false;
            this.sledInput('hop'); // flick up = hop (v2.7.59: action = item)
          } else if (dy > -0.3) this.joyHopArmed = true;
        }
      };
      const joyReset = () => {
        this.joy.active = false; this.joy.id = null;
        this.joyHopArmed = true;
        joySet(0, 0);
      };
      this._joyReset = joyReset;
      if (this.joyBase) {
        const joyMove = (e) => {
          const r = this.joyBase.getBoundingClientRect();
          joySet((e.clientX - (r.left + r.width / 2)) / (r.width / 2),
                 (e.clientY - (r.top + r.height / 2)) / (r.height / 2));
        };
        this.joyBase.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          this.joy.active = true; this.joy.id = e.pointerId;
          try { this.joyBase.setPointerCapture(e.pointerId); } catch (_) {}
          joyMove(e);
        });
        this.joyBase.addEventListener('pointermove', (e) => {
          if (!this.joy.active || e.pointerId !== this.joy.id) return;
          e.preventDefault();
          joyMove(e);
        });
        ['pointerup', 'pointercancel'].forEach((t) =>
          this.joyBase.addEventListener(t, (e) => {
            if (e.pointerId === this.joy.id) joyReset();
          }));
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
        if (this.currentId === 'euro_rain' || this.currentId === 'santa_sleigh') {
          this.jarX = Math.max(38, Math.min(this.canvas.width - 38, pos.x));
        } else if (this.currentId === 'gift_rush') {
          this._tapGiftAt(pos.x, pos.y);
        } else if (this.currentId === 'light_tree') {
          this._tapBulbAt(pos.x, pos.y);
        } else if (this.currentId === 'snowball_fight') {
          this._tapSnowAt(pos.x, pos.y);
        } else if (this.currentId === 'egg_catch') {
          // v2.0.29: tap the quadrant — basket jumps to that chute
          this.eggInput(pos.x < this.canvas.width / 2 ? 'left' : 'right');
          this.eggInput(pos.y < this.canvas.height / 2 ? 'up' : 'down');
        } else if (this.currentId === 'sled_run') {
          this.sledDragX = pos.x; // v2.0.25: drag to steer, swipe up to hop
          this.sledDragY = pos.y;
        } else if (this.cfg && this.cfg.isTv) {
          if (this.currentId === 'space_shooter' && pos.y < this.canvas.height * 0.55) {
            this.tvInput('action');
          } else {
            this.tvInput(pos.x < this.canvas.width / 2 ? 'left' : 'right');
          }
        }
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (this.phase !== 'playing') return;
        if (this.currentId === 'egg_catch' && this.pointerDown) {
          // v2.0.31: drag across the coop — basket follows the finger
          const pos = getCanvasPos(e);
          this.eggInput(pos.x < this.canvas.width / 2 ? 'left' : 'right');
          this.eggInput(pos.y < this.canvas.height / 2 ? 'up' : 'down');
          return;
        }
        if (this.currentId === 'sled_run' && this.pointerDown) {
          const pos = getCanvasPos(e);
          if (this.sledDragY != null && this.sledDragY - pos.y > 42) {
            this.sledInput('hop'); // swipe up = hop
            this.sledDragY = pos.y;
          }
          this.sledDragX = pos.x;
          return;
        }
        if (this.currentId !== 'euro_rain' && this.currentId !== 'santa_sleigh') return;
        if (e.pointerType === 'mouse' || this.pointerDown) {
          const pos = getCanvasPos(e);
          this.jarX = Math.max(38, Math.min(this.canvas.width - 38, pos.x));
        }
      });

      window.addEventListener('pointerup', () => { this.pointerDown = false; });
      window.addEventListener('keydown', (e) => {
        const wasDown = !!this.keys[e.code];
        this.keys[e.code] = true;
        // v2.0.26: Esc leaves the sled run immediately (game.js
        // ignores Esc/P while a mini-game is up, so no pause clash).
        if (e.code === 'Escape' && this.cfg && this.cfg.isSled) { this.exitSled(); return; }
        if (e.code === 'Escape' && this.cfg && this.cfg.isEggs) { this.exitEggs(); return; }
        if (!wasDown && this.phase === 'playing' && this.cfg && (this.cfg.isTv || this.cfg.isSled || this.cfg.isEggs)) {
          if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.tvInput('left');
          if (e.code === 'ArrowRight' || e.code === 'KeyD') this.tvInput('right');
          if (e.code === 'ArrowUp' || e.code === 'KeyW') this.tvInput('up');
          if (e.code === 'ArrowDown' || e.code === 'KeyS') this.tvInput('down');
          if (e.code === 'Space') this.tvInput('action');
        }
      });
      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    }

    // v2.0.26: bail out of the sled run right now — from the intro
    // or mid-ride — instead of waiting out the descent after an
    // accidental entry. v2.7.61: quitting pays €0 — euros come
    // only from the podium (winner €3, 2nd €1, last €0), and
    // track stars are never euros.
    exitSled() {
      if (!this.cfg || !this.cfg.isSled) return false;
      if (this.phase !== 'playing' && this.phase !== 'intro' && this.phase !== 'select') return false;
      const bonus = 0;
      this.sledExitedEarly = true;
      this.close(bonus, false);
      return true;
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
      if (this.joyBox) this.joyBox.classList.add('hidden');
      if (this.tvBar) this.tvBar.classList.add('hidden');
      if (this.btnCloseX) this.btnCloseX.classList.add('hidden');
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
      if (this.btnCloseX) this.btnCloseX.classList.add('hidden');
      if (this.tvMenuBox) this.tvMenuBox.classList.add('hidden');
      if (this.sledSelectBox) this.sledSelectBox.classList.add('hidden'); // v2.7.59
      if (this.btnSledItem) this.btnSledItem.classList.add('hidden');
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
      // v2.0.26: sled intro says plainly how to get in and back out
      this.sledExitedEarly = false;
      if (this.btnStart) this.btnStart.textContent = cfg.isSled ? '🛷 RIDE THE SLED!'
        : cfg.isEggs ? '🥚 CATCH THE EGGS!' : 'PLAY BONUS! 🎄';
      if (this.btnSkip) this.btnSkip.textContent = cfg.isSled
        ? '✖ NOT NOW — BACK TO PLAYGROUND'
        : cfg.isEggs ? '✖ NOT NOW — BACK TO COOP'
        : '⏭️ Skip — Leaderboard later 🏆'; // v2.7.59 skipped bonus waits on the board
      if (this.btnCloseX) this.btnCloseX.classList.add('hidden');

      if (this.tvMenuBox) this.tvMenuBox.classList.add('hidden');
      this.playBox.classList.add('hidden');
      this.doneBox.classList.add('hidden');
      if (cfg.isSled) {
        // v2.7.59: pick two rivals first — no intro card
        this.phase = 'select';
        this.introBox.classList.add('hidden');
        if (this.sledSelectBox) this.sledSelectBox.classList.remove('hidden');
        this._renderSledSelect();
      } else {
        if (this.sledSelectBox) this.sledSelectBox.classList.add('hidden');
        this.introBox.classList.remove('hidden');
      }
      this.overlay.classList.remove('hidden');
      this.audio.sfxFanfare();
    }

    // v2.7.59: opponent select grid with real portraits; Kamil is
    // locked until all ten hidden Kamils are found.
    _renderSledSelect() {
      if (!this.sledRacersEl) return;
      // a locked Kamil can never stay chosen
      this.sledChosen = this.sledChosen.filter((id) => {
        const r = SLED_RACERS.find((x) => x.id === id);
        return r && (!r.locked || this.sledKamilUnlocked);
      });
      this.sledRacersEl.textContent = '';
      for (const r of SLED_RACERS) {
        const locked = r.locked && !this.sledKamilUnlocked;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sled-racer-btn' + (locked ? ' locked' : '') +
          (this.sledChosen.includes(r.id) ? ' selected' : '');
        btn.dataset.racerId = r.id;
        btn.setAttribute('aria-pressed', String(this.sledChosen.includes(r.id)));
        const cv = document.createElement('canvas');
        cv.width = 64; cv.height = 64;
        const c = cv.getContext('2d');
        if (r.id === 'kamil' && locked) {
          c.font = '40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('🔒', 32, 34);
        } else if (r.id === 'kamil') {
          drawGameFace(c, 'kamil', 32, 46, 1.05); // v2.7.64 real Kamil face
        } else if (global.Characters && global.Characters.drawCharacterSprite) {
          global.Characters.drawCharacterSprite(c, r.id, 32, 48, { portrait: true });
        } else {
          c.font = '36px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(r.icon, 32, 34);
        }
        const name = document.createElement('span');
        name.className = 'sled-racer-name';
        name.textContent = (locked ? '🔒 ' : '') + r.name;
        const trait = document.createElement('span');
        trait.className = 'sled-racer-trait';
        trait.textContent = locked ? 'Find 10 Kamils!' : r.trait;
        // v2.7.62: difficulty stars so the kid can pick an easy
        // race (Cioci ⭐) or a hard one (the girls ⭐⭐⭐⭐⭐);
        // v2.7.63 Kamil alone gets six — the game admin is hardest
        const diff = document.createElement('span');
        diff.className = 'sled-racer-diff diff-' + (r.diff || 3);
        diff.textContent = locked ? '⭐'.repeat(r.diff || 5) :
          '⭐'.repeat(r.diff || 3) + ' ' +
          ['', 'EASY', 'EASY+', 'MEDIUM', 'HARD', 'VERY HARD', 'ADMIN!'][r.diff || 3];
        btn.appendChild(cv); btn.appendChild(name); btn.appendChild(trait);
        btn.appendChild(diff);
        btn.addEventListener('click', () => {
          this.audio.unlock();
          if (locked) {
            if (this.sledHintEl) this.sledHintEl.textContent =
              '🔒 Kamil races only after you find all 10 hidden Kamils! 🕵️';
            if (this.audio.sfxCaught) this.audio.sfxCaught();
            return;
          }
          const at = this.sledChosen.indexOf(r.id);
          if (at >= 0) this.sledChosen.splice(at, 1);
          else {
            if (this.sledChosen.length >= 2) this.sledChosen.shift(); // oldest swaps out
            this.sledChosen.push(r.id);
          }
          if (this.audio.sfxStep) this.audio.sfxStep(true);
          this._renderSledSelect();
        });
        this.sledRacersEl.appendChild(btn);
      }
      const n = this.sledChosen.length;
      if (this.sledHintEl) {
        const names = this.sledChosen.map((id) =>
          (SLED_RACERS.find((x) => x.id === id) || {}).name).join(' + ');
        this.sledHintEl.textContent = n === 2
          ? '🏁 Nathaniel vs ' + names + ' — ready!'
          : 'Tap ' + (2 - n) + ' more racer' + (2 - n === 1 ? '' : 's') + ' to challenge.';
      }
      if (this.btnSledStart) {
        this.btnSledStart.disabled = n !== 2;
        this.btnSledStart.textContent = n === 2 ? '🏁 START RACE!' : '🏁 PICK 2 RACERS (' + n + '/2)';
      }
    }

    startPlay() {
      if (!this.cfg) return;
      this.phase = 'playing';
      this.score = 0;
      this.timeLeft = this.cfg.duration;
      this.mgParticles = [];

      this.hudTitleEl.textContent = this.cfg.title;
      this.hudTimerEl.textContent = String(Math.ceil(this.timeLeft)) + 's';
      if (this.cfg.isTv) this._tvHud();
      else if (this.cfg.isEggs) { this.hudScoreEl.textContent = '🥚 0 / 20'; this.hudTimerEl.textContent = '🐔'; }
      else this.hudScoreEl.textContent = '€0 / €' + this.cfg.maxBonus;

      if (this.tvMenuBox) this.tvMenuBox.classList.add('hidden');
      if (this.sledSelectBox) this.sledSelectBox.classList.add('hidden'); // v2.7.59
      if (this.tvDoneActions) this.tvDoneActions.classList.add('hidden');
      this._armTvGuard(400);
      this.introBox.classList.add('hidden');
      this.playBox.classList.remove('hidden');
      this.doneBox.classList.add('hidden');
      const isTv = !!(this.cfg && this.cfg.isTv);
      const isSled = !!(this.cfg && this.cfg.isSled);
      const isEggs = !!(this.cfg && this.cfg.isEggs);
      // v2.0.31: arrow buttons only in the TV brick games; sled and
      // eggs steer with the analog joystick (X at the top stays)
      if (this.brickControls) this.brickControls.classList.toggle('hidden', !isTv);
      if (this.joyBox) this.joyBox.classList.toggle('hidden', !isSled && !isEggs);
      if (this.joyLabel) this.joyLabel.textContent = isEggs ? 'MOVE BASKET' : 'STEER • FLICK ⬆ HOP';
      if (this.btnSledItem) this.btnSledItem.classList.toggle('hidden', !isSled); // v2.7.59
      if (this._joyReset) this._joyReset();
      if (this.tvBar) this.tvBar.classList.toggle('hidden', !isTv);
      // v2.0.29: X close at the TOP of the window for sled + eggs,
      // always reachable, nothing under the movement arrows
      if (this.btnCloseX) this.btnCloseX.classList.toggle('hidden', !isSled && !isEggs);
      if (this.onPlayStart) this.onPlayStart(this.currentId); // v2.0.26: sled cooldown starts with the ride
      if (isTv && this.btnUp && this.btnDown && this.btnAction) {
        this.btnUp.classList.toggle('hidden', this.currentId !== 'pixel_snake');
        this.btnDown.classList.toggle('hidden', this.currentId !== 'pixel_snake' && this.currentId !== 'brick_tetris');
        this.btnAction.classList.toggle('hidden',
          this.currentId !== 'brick_tetris' && this.currentId !== 'space_shooter');
        if (this.currentId === 'brick_tetris') this.btnAction.textContent = '↻';
        else if (this.currentId === 'space_shooter') this.btnAction.textContent = '🔥';
      }

      if (this.currentId === 'euro_rain' || this.currentId === 'santa_sleigh') {
        this.jarX = this.canvas.width / 2;
        this.sleighX = this.canvas.width / 2;
        this.sleighDir = 1;
        this.drops = this.currentId === 'santa_sleigh'
          ? [
            { x: 95,  y: 90,  vy: 150, kind: 'gift1' },
            { x: 235, y: 170, vy: 165, kind: 'star2' },
            { x: 165, y: 50,  vy: 155, kind: 'coal' },
          ]
          : [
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
      } else if (this.currentId === 'sled_run') {
        this._initSledRace(); // v2.7.59 CTR-style race vs 2 rivals
      } else if (this.currentId === 'egg_catch') {
        this.eggPos = { side: -1, row: 0 }; // basket: left/right x up/down
        this.eggBasket = null; // v2.0.31 smoothed basket position
        this.eggRolls = [];                 // {side,row,t} t 0..1 down the chute
        this.eggCaught = 0;
        this.eggMissed = 0;
        this.eggSpawnT = 0.7;
        this.eggSplats = [];
        this.eggHenFlap = [0, 0, 0, 0];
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
      } else if (this.cfg.isEggs) {
        this.doneScoreEl.textContent = '🥚 ' + this.eggCaught + ' / 20';
      } else {
        this.doneScoreEl.textContent = '+€' + bonus;
      }
      this.doneMsgEl.textContent = this.currentId === 'egg_catch'
        ? '🧺 20 eggs in the basket! Take them home and find Babci — she pays €3!'
        : this.currentId === 'gift_rush'
        ? '🎄 Bonus Champion unlocked! Added to Nathaniel\'s Euro Jar!'
        : this.currentId === 'sled_run'
          ? (this.sledPodiumText || '🛷 Great racing!') // v2.7.59
          : '✨ Awesome catching! Added straight to Nathaniel\'s Euro Jar!';

      this.playBox.classList.add('hidden');
      if (this.brickControls) this.brickControls.classList.add('hidden');
      if (this.joyBox) this.joyBox.classList.add('hidden');
      const isTv = !!(this.cfg && this.cfg.isTv);
      if (this.tvBar) this.tvBar.classList.add('hidden');
      if (this.btnCloseX) this.btnCloseX.classList.add('hidden');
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
      if (this.sledSelectBox) this.sledSelectBox.classList.add('hidden'); // v2.7.59
      if (this.btnSledItem) this.btnSledItem.classList.add('hidden');
      if (this.btnCloseX) this.btnCloseX.classList.add('hidden'); // v2.0.26
      if (this.joyBox) this.joyBox.classList.add('hidden');
      if (this._joyReset) this._joyReset();
      if (this.tvBar) this.tvBar.classList.add('hidden');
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
            this.audio.sfxCoin(pts >= 2);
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

    // v2.0.25: sled input — hold ◀ ▶ to steer.
    // v2.7.59 race: ⬆/flick/swipe = hop, ACTION (🔥 button / Space)
    // = rocket start during the countdown, then use the item.
    sledInput(cmd) {
      if (this.phase !== 'playing' || this.currentId !== 'sled_run') return;
      if (!this.sledHeld) this.sledHeld = { left: false, right: false };
      if (cmd === 'left') { this.sledHeld.left = true; this.sledVx -= 0.9; }
      else if (cmd === 'right') { this.sledHeld.right = true; this.sledVx += 0.9; }
      else if (cmd === 'hop' || cmd === 'up') {
        if ((this.sledCountdown || 0) > 0) return;
        if (this.sledZ <= 0.5 && this.sledCrashT <= 0 && (this.sledSpinT || 0) <= 0) {
          this.sledVz = 440;
          this.sledJumps = (this.sledJumps || 0) + 1;
          this.audio.sfxStep && this.audio.sfxStep(true);
        }
      } else if (cmd === 'action') {
        if ((this.sledCountdown || 0) > 0) {
          // CTR rocket start: tap in the green window just before GO
          if (this.sledCountdown <= 0.45 && !this.sledRocketArmed && !this.sledWheelspin) {
            this.sledRocketArmed = true;
            this._addPopup(165, 150, '🚀 ROCKET START!', '#ffe866');
            if (this.audio.sfxCoin) this.audio.sfxCoin(true);
          } else if (!this.sledRocketArmed && !this.sledWheelspin) {
            this.sledWheelspin = true; // too early: wheels spin in the snow
            this._addPopup(165, 150, '💨 Too early!', '#ffb3b3');
            if (this.audio.sfxCaught) this.audio.sfxCaught();
          }
          return;
        }
        if (this.sledItem) this._sledUseItem(this._sledPlayer());
        else this.sledInput('hop');
      }
    }

    // v2.0.29: basket to one of the four chutes (Nu Pogodi style)
    eggInput(cmd) {
      if (this.phase !== 'playing' || this.currentId !== 'egg_catch') return;
      const before = this.eggPos.side + ':' + this.eggPos.row;
      if (cmd === 'left') this.eggPos.side = -1;
      else if (cmd === 'right') this.eggPos.side = 1;
      else if (cmd === 'up') this.eggPos.row = 0;
      else if (cmd === 'down') this.eggPos.row = 1;
      if (before !== this.eggPos.side + ':' + this.eggPos.row) this.audio.sfxStep && this.audio.sfxStep(true);
    }
    exitEggs() {
      if (!this.cfg || !this.cfg.isEggs) return false;
      if (this.phase !== 'playing' && this.phase !== 'intro') return false;
      this.close(0, false); // basket not full yet — no eggs carried, no cooldown
      return true;
    }
    eggCatchState() {
      return { id: this.currentId, phase: this.phase, caught: this.eggCaught || 0,
        missed: this.eggMissed || 0, rolling: (this.eggRolls || []).length,
        pos: this.eggPos ? { ...this.eggPos } : null,
        basket: this.eggBasket ? { cx: Math.round(this.eggBasket.cx), cy: Math.round(this.eggBasket.cy) } : null,
        joy: this.joy ? { x: Number(this.joy.x.toFixed(2)), y: Number(this.joy.y.toFixed(2)), active: this.joy.active } : null,
        joyVisible: !!(this.joyBox && !this.joyBox.classList.contains('hidden')),
        arrowsVisible: !!(this.brickControls && !this.brickControls.classList.contains('hidden')),
        exitVisible: !!(this.btnCloseX && !this.btnCloseX.classList.contains('hidden')),
        face: 'game-sprite', // v2.7.64 Nathaniel's real face, no emoji
        tempo: Number((1 + (this.eggCaught || 0) * 0.055).toFixed(2)) };
    }
    tvInput(cmd) {
      if (this.currentId === 'sled_run') { this.sledInput(cmd); return; }
      if (this.currentId === 'egg_catch') { this.eggInput(cmd); return; }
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

    // v2.0.25: sled track generation WITH LOGIC, not obstacle soup:
    // - obstacle rows are spaced 340..560px apart (a touch denser
    //   late in the run, never below 330), so there is always time
    //   to react between rows;
    // - every row leaves a guaranteed gap of two adjacent lanes,
    //   and the gap never jumps more than two lanes from the
    //   previous row's gap, so the line through is always rideable;
    // - ramps come every ~2400..3800px with a clear landing zone
    //   (no obstacles for 700px after a ramp);
    // - exactly 10 euro coins are placed, in row gaps or arcing
    //   over ramps — the reward cap, like every mini-game.
    _genSledTrack() {
      const LANES = [-0.76, -0.38, 0, 0.38, 0.76];
      const KINDS = ['tree', 'rock', 'snowman', 'log'];
      this.sledLength = 26000; // v2.7.60 shorter race (~1 min at the gentler speed)
      this.sledObstacles = [];
      this.sledRamps = [];
      this.sledCoins = [];
      const coinDists = [];
      for (let i = 1; i <= 12; i++) coinDists.push((this.sledLength / 13) * i); // v2.7.60: 12 coins + podium
      let coinIdx = 0;
      let d = 1400; // v2.7.60 clear run-up before the first row
      let gapLane = 2; // index of the left lane of the 2-lane gap
      let nextRamp = 2700 + Math.random() * 700;
      let lastRowD = 0;
      this.sledMinRowGap = 1e9;
      while (d < this.sledLength - 1400) {
        if (d >= nextRamp) {
          this.sledRamps.push({ d, lane: LANES[1 + Math.floor(Math.random() * 3)] });
          if (coinIdx < coinDists.length && Math.abs(coinDists[coinIdx] - d) < 1500) {
            // coin arcing over the ramp — grab it mid-flight
            this.sledCoins.push({ d: d + 330, lane: this.sledRamps[this.sledRamps.length - 1].lane, air: true, taken: false });
            coinIdx++;
          }
          d += 1150; // v2.7.60 long clear landing zone after the ramp
          nextRamp = d + 1900 + Math.random() * 1100;
          lastRowD = d - 1150;
          continue;
        }
        // obstacle row with a guaranteed, reachable gap
        gapLane = Math.max(0, Math.min(3, gapLane + Math.floor(Math.random() * 3) - 1)); // v2.7.60 gap moves at most 1 lane
        const progress = d / this.sledLength;
        const maxObs = progress < 0.55 ? 1 : 2; // v2.7.61 at most 2 a row, 1 for most of the race
        let placed = 0;
        const order = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
        for (const li of order) {
          if (li === gapLane || li === gapLane + 1) continue;
          if (placed >= maxObs) break;
          if (Math.random() < 0.62) { // v2.7.61 sparser rows
            this.sledObstacles.push({ d, lane: LANES[li], kind: KINDS[Math.floor(Math.random() * KINDS.length)], hit: false });
            placed++;
          }
        }
        if (lastRowD) this.sledMinRowGap = Math.min(this.sledMinRowGap, d - lastRowD);
        lastRowD = d;
        if (coinIdx < coinDists.length && d >= coinDists[coinIdx] - 400) {
          this.sledCoins.push({ d: d + 60, lane: (LANES[gapLane] + LANES[gapLane + 1]) / 2, air: false, taken: false });
          coinIdx++;
        }
        const spacing = 780 - progress * 180 + Math.random() * 170; // v2.7.61 780..950 early -> 600..770 late
        d += Math.max(590, spacing);
      }
      // top up coins in clear spots if the ramps/rows missed any
      let guard = 0;
      while (this.sledCoins.length < 12 && guard++ < 40) {
        const cd = 2000 + (this.sledLength - 4000) * (this.sledCoins.length / 12);
        const clash = this.sledObstacles.some((o) => Math.abs(o.d - cd) < 260 && Math.abs(o.lane) < 0.3);
        this.sledCoins.push({ d: cd + guard * 37, lane: clash ? 0.57 : 0, air: false, taken: false });
      }
      this.sledCoins = this.sledCoins.slice(0, 12);
      // v2.7.60: ❓ item crates in PAIRS every ~1.8k (CTR style) —
      // two lanes covered, so a small driver actually grabs one
      this.sledCrates = [];
      for (let cd = 1900; cd < this.sledLength - 1500; cd += 1550 + Math.random() * 500) { // v2.7.61 crates more often
        const i = Math.floor(Math.random() * LANES.length);
        for (const li of [i, (i + 2) % LANES.length]) {
          this.sledCrates.push({ d: cd, lane: LANES[li], active: true, respawnT: 0 });
        }
      }
      // v2.7.60: ⚡ boost pads — ride over one for a free turbo.
      // Pure fun, no aiming needed; rivals can use them too.
      this.sledBoostPads = [];
      for (let bd = 2700; bd < this.sledLength - 1400; bd += 2150 + Math.random() * 600) { // v2.7.61 pads more often
        let lane = [-0.38, 0, 0.38][Math.floor(Math.random() * 3)];
        const clash = (ln) => this.sledObstacles.some((o) => Math.abs(o.d - bd) < 220 && Math.abs(o.lane - ln) < 0.42);
        if (clash(lane)) lane = clash(0) ? -lane || 0.38 : 0;
        this.sledBoostPads.push({ d: bd, lane, active: true, usedBy: {} }); // each racer may use a pad once
      }
    }
    sledState() {
      return { id: this.currentId, phase: this.phase, score: this.score,
        length: this.sledLength || 0,
        dist: Math.round(this.sledDist || 0),
        lane: Number((this.sledLane || 0).toFixed(2)),
        z: Math.round(this.sledZ || 0),
        speed: Math.round(this.sledSpeed || 0),
        obstacles: (this.sledObstacles || []).length,
        ramps: (this.sledRamps || []).length,
        coins: (this.sledCoins || []).length,
        coinsTaken: (this.sledCoins || []).filter((c) => c.taken).length,
        minRowGap: this.sledMinRowGap === 1e9 ? null : Math.round(this.sledMinRowGap || 0),
        crashes: this.sledCrashes || 0, jumps: this.sledJumps || 0,
        finished: !!this.sledFinished, timeLeft: Number((this.timeLeft || 0).toFixed(1)),
        exitVisible: !!(this.btnCloseX && !this.btnCloseX.classList.contains('hidden')),
        joy: this.joy ? { x: Number(this.joy.x.toFixed(2)), y: Number(this.joy.y.toFixed(2)), active: this.joy.active } : null,
        joyVisible: !!(this.joyBox && !this.joyBox.classList.contains('hidden')),
        arrowsVisible: !!(this.brickControls && !this.brickControls.classList.contains('hidden')),
        exitedEarly: !!this.sledExitedEarly,
        // v2.7.59 race state
        chosen: (this.sledChosen || []).slice(),
        kamilUnlocked: !!this.sledKamilUnlocked,
        countdown: Number((this.sledCountdown || 0).toFixed(2)),
        place: this.sledPlace || null,
        item: this.sledItem || null,
        boostT: Number((this.sledBoostT || 0).toFixed(2)),
        shieldT: Number((this.sledShieldT || 0).toFixed(2)),
        spinT: Number((this.sledSpinT || 0).toFixed(2)),
        driftCharge: Number((this.sledDriftCharge || 0).toFixed(2)),
        raceTime: Number((this.sledRaceTime || 0).toFixed(1)),
        podium: this.sledPodium || null,
        faces: 'game-sprites', // v2.7.64 real character faces on the sleds
        rivals: (this.sledRivals || []).map((r) => ({ id: r.id, name: r.name,
          dist: Math.round(r.dist), lane: Number(r.lane.toFixed(2)),
          speed: Math.round(r.speed), item: r.item || null,
          spinT: Number((r.spinT || 0).toFixed(2)), crashes: r.crashes || 0, stumbles: r.stumbles || 0,
          finished: !!r.finished, finishTime: r.finishTime || null,
          diff: r.diff || null, speedF: r.speedF, skill: r.skill, aggro: r.aggro })), // v2.7.62 tiers
        traps: (this.sledTraps || []).length,
        crates: (this.sledCrates || []).length,
        boostPads: (this.sledBoostPads || []).length,
        boostPadsUsed: (this.sledBoostPads || []).filter((b) => b.usedBy && b.usedBy.nathaniel).length,
        camScale: this.sledCamScale || null,
        viewAhead: Math.round(306 / (this.sledCamScale || 0.68)),
        projectiles: (this.sledProjectiles || []).length,
        // v2.7.61 QA: auto-aim, stumbles, podium-only euros
        autoAimTarget: (() => { const t = this._sledAutoAimTarget ? this._sledAutoAimTarget() : null;
          return t ? t.id : null; })(),
        prizes: [3, 1, 0], maxBonus: this.cfg ? this.cfg.maxBonus : null,
        stars: this.sledCoinsTaken || 0,
        rivalStumbles: (this.sledRivals || []).reduce((n, r) => n + (r.stumbles || 0), 0),
        // v2.7.63 QA: full tier table + top speeds. Player curve
        // is 338 -> 526; v2.7.65 Kamil (speedF 1.24, 374 -> 583)
        // is the fastest of all, clearly ahead of Lenka (1.09).
        playerTopSpeed: [338, 526],
        racerTiers: SLED_RACERS.map((r) => ({ id: r.id, diff: r.diff,
          speedF: r.speedF, skill: r.skill, aggro: r.aggro,
          topSpeed: [Math.round(302 * r.speedF), Math.round(470 * r.speedF)] })) };
    }
    // ==================== v2.7.59 SLED RACE ====================
    _initSledRace() {
      this._genSledTrack();
      // exactly two rivals; defaults keep QA/direct starts working
      let chosen = (this.sledChosen || []).filter((id) => {
        const r = SLED_RACERS.find((x) => x.id === id);
        return r && (!r.locked || this.sledKamilUnlocked);
      });
      if (chosen.length !== 2) chosen = ['daddy', 'cioci'];
      this.sledChosen = chosen.slice();
      this.sledCamScale = 0.68; // v2.7.60 pulled-back camera: ~450 units of track ahead visible
      this.sledDist = 0;
      this.sledLane = 0;
      this.sledVx = 0;
      this.sledZ = 0;
      this.sledVz = 0;
      this.sledSpeed = 0;
      this.sledCrashT = 0;
      this.sledInvuln = 0;
      this.sledCrashes = 0;
      this.sledJumps = 0;
      this.sledDragX = null;
      this.sledDragY = null;
      this.sledHeld = { left: false, right: false };
      this.sledFinished = false;
      this.sledCountdown = 3.4;
      this.sledCountBeep = 4;
      this.sledRocketArmed = false;
      this.sledWheelspin = false;
      this.sledRaceTime = 0;
      this.sledPlace = 2;
      this.sledItem = null;
      this.sledBoostT = 0;
      this.sledShieldT = 0;
      this.sledSpinT = 0;
      this.sledDriftT = 0;
      this.sledDriftCharge = 0;
      this.sledDriftDir = 0;
      this.sledCoinsTaken = 0;
      this.sledPodium = null;
      this.sledPodiumText = null;
      this.sledTraps = [];
      this.sledProjectiles = [];
      const lanes = [-0.56, 0.56];
      this.sledRivals = chosen.map((id, i) => {
        const base = SLED_RACERS.find((x) => x.id === id);
        return { ...base, dist: -25, lane: lanes[i], vx: 0, z: 0, vz: 0,
          speed: 0, crashT: 0, invuln: 0, spinT: 0, boostT: 0, shieldT: 0,
          item: null, itemT: 0, thinkT: Math.random() * 0.3, targetLane: lanes[i],
          finished: false, finishTime: null, bubble: '', bubbleT: 0, crashes: 0,
          stumbles: 0, // v2.7.62 weak rivals trip often, the girls almost never
          stumbleT: this._sledStumbleEvery(base.skill) + i * 2, // v2.7.63 Kamil: longer than the race
          // v2.7.65: the game admin NEVER fluffs the start — his
          // rocket start is guaranteed, every single race.
          rocket: base.id === 'kamil' ||
            Math.random() < 0.04 + base.skill * base.skill * 0.85 };
      });
      this._sledSyncItemButton();
      this.hudScoreEl.textContent = '⭐0 • 2nd'; // v2.7.61 stars, not euros
    }
    // Player as a racer-shaped object so items/traps share one path.
    _sledPlayer() {
      return { id: 'nathaniel', name: 'Nathaniel', isPlayer: true,
        get dist() { return this._mg.sledDist; }, set dist(v) { this._mg.sledDist = v; },
        get lane() { return this._mg.sledLane; }, set lane(v) { this._mg.sledLane = v; },
        get z() { return this._mg.sledZ; },
        get item() { return this._mg.sledItem; }, set item(v) { this._mg.sledItem = v; },
        get shieldT() { return this._mg.sledShieldT; }, set shieldT(v) { this._mg.sledShieldT = v; },
        get boostT() { return this._mg.sledBoostT; }, set boostT(v) { this._mg.sledBoostT = v; },
        _mg: this };
    }
    _sledRacers() { return [this._sledPlayer(), ...(this.sledRivals || [])]; }
    _sledPlaceOf(id) {
      const all = this._sledRacers().slice().sort((a, b) => b.dist - a.dist);
      return all.findIndex((r) => r.id === id) + 1;
    }
    _sledSyncItemButton() {
      if (!this.btnSledItem) return;
      const counting = (this.sledCountdown || 0) > 0;
      const item = this.sledItem ? SLED_ITEMS[this.sledItem] : null;
      this.btnSledItem.classList.toggle('empty', !counting && !item);
      if (this.sledItemIconEl) this.sledItemIconEl.textContent =
        counting ? '🔥' : item ? item.icon : '❓';
      if (this.sledItemLabelEl) this.sledItemLabelEl.textContent =
        counting ? 'ROCKET!' : item ? item.label : 'NO ITEM';
    }
    _sledGiveItem(racer) {
      if (racer.item) return false;
      const place = this._sledPlaceOf(racer.id);
      // CTR catch-up: leaders get defence, last place gets speed
      let pool;
      // v2.7.61: Nathaniel's crates are generous — auto-aim
      // snowballs and turbos come up often so he always has a
      // way back into the race. Rivals keep the old mix.
      if (racer.isPlayer) {
        pool = place === 1
          ? ['snowball', 'snowball', 'banana', 'ice', 'shield', 'turbo']
          : ['snowball', 'snowball', 'turbo', 'turbo', 'shield', 'banana'];
      } else if (place === 1) pool = ['banana', 'banana', 'ice', 'shield', 'snowball'];
      else if (place === 2) pool = ['banana', 'ice', 'snowball', 'turbo', 'shield'];
      else pool = ['turbo', 'turbo', 'snowball', 'snowball', 'shield'];
      if (racer.id === 'fixit') pool = pool.concat(['turbo', 'shield']);
      if (racer.id === 'babci') pool = pool.concat(['banana', 'ice']);
      racer.item = pool[Math.floor(Math.random() * pool.length)];
      if (!racer.isPlayer) racer.itemT = (2.6 - (racer.aggro || 0.5) * 1.8) +
          Math.random() * (3.2 - (racer.aggro || 0.5) * 2.4); // v2.7.62 keen rivals fire sooner
      if (racer.isPlayer) {
        this._addPopup(165, 205, SLED_ITEMS[racer.item].icon + ' ' + SLED_ITEMS[racer.item].label, '#ffe866');
        this._sledSyncItemButton();
        if (this.audio.sfxCoin) this.audio.sfxCoin(false);
      }
      return true;
    }
    // v2.7.61 AUTO-AIM target for Nathaniel's snowball: the
    // nearest rival, ahead OR behind (leading the race? throw it
    // backwards over your shoulder). The reticle in the render
    // and the homing in the update use this same pick, so what
    // the kid sees locked on is what the snowball chases.
    _sledAutoAimTarget() {
      const rivals = (this.sledRivals || []).filter((r) => !r.finished);
      if (!rivals.length) return null;
      return rivals.slice().sort((a, b) =>
        Math.abs(a.dist - this.sledDist) - Math.abs(b.dist - this.sledDist))[0];
    }
    _sledUseItem(racer) {
      const item = racer.item;
      if (!item) return false;
      racer.item = null;
      if (racer.isPlayer) this._sledSyncItemButton();
      if (item === 'banana' || item === 'ice') {
        // v2.7.61: Nathaniel's trap slides into the lane of the
        // nearest rival behind him (auto-aimed drop), so it
        // actually threatens somebody instead of sitting alone.
        let trapLane = racer.lane;
        if (racer.isPlayer) {
          const behind = (this.sledRivals || [])
            .filter((r) => r.dist < racer.dist - 40)
            .sort((a, b) => b.dist - a.dist)[0];
          if (behind) trapLane = behind.lane;
        }
        this.sledTraps.push({ d: racer.dist - 90, lane: trapLane, kind: item,
          owner: racer.id, armT: 0.7, ownerImmuneT: 2.5 });
        if (racer.isPlayer) this._addPopup(165, 230, SLED_ITEMS[item].icon + ' Trap dropped!', '#ffe866');
      } else if (item === 'turbo') {
        racer.boostT = Math.max(racer.boostT || 0, 1.7);
        if (racer.isPlayer) { this._addPopup(165, 205, '⚡ TURBO!', '#8be9ff'); if (this.audio.sfxPounce) this.audio.sfxPounce(); }
      } else if (item === 'shield') {
        racer.shieldT = 7;
        if (racer.isPlayer) this._addPopup(165, 205, '🛡️ SHIELD!', '#a8ffc9');
      } else if (item === 'snowball') {
        // v2.7.61 AUTO-AIM: Nathaniel's snowball locks onto the
        // nearest rival either way and homes hard (see update);
        // rivals still only throw forwards, weakly.
        const target = racer.isPlayer ? this._sledAutoAimTarget()
          : this._sledRacers()
            .filter((r) => r.id !== racer.id && r.dist > racer.dist + 30)
            .sort((a, b) => a.dist - b.dist)[0];
        const dir = target && target.dist < racer.dist ? -1 : 1;
        this.sledProjectiles.push({ d: racer.dist + dir * 60, lane: racer.lane,
          owner: racer.id, targetId: target ? target.id : null,
          dir, autoAim: !!racer.isPlayer, life: racer.isPlayer ? 3.2 : 2.2 });
        if (racer.isPlayer) this._addPopup(165, 205,
          target ? '🎯☃️ Locked on ' + target.name + '!' : '☃️ Snowball away!', '#dff2ff');
        if (this.audio.sfxStep) this.audio.sfxStep(true);
      }
      return true;
    }
    _sledSpin(racer, cause) {
      if ((racer.shieldT || 0) > 0) {
        racer.shieldT = 0;
        if (racer.isPlayer) { this._addPopup(165, 205, '🛡️ Shield saved you!', '#a8ffc9'); this._sledSyncItemButton(); }
        return false;
      }
      if (racer.isPlayer) {
        this.sledSpinT = 0.65; // v2.7.61 gentler still for the kid
        this.sledCrashT = Math.max(this.sledCrashT, 0.55);
        this.sledInvuln = 2.2;
        this._addPopup(165, 190, cause === 'banana' ? '🍌 SLIPPED!' : cause === 'ice' ? '🧊 ICE SPIN!' : '☃️ SNOWBALLED!', '#ff9f9f');
      } else {
        racer.spinT = 1.65 - (racer.skill || 0.5) * 0.75; // v2.7.63 Kamil shakes it off in ~0.9 s, Cioci ~1.4 s
        racer.crashT = Math.max(racer.crashT, 0.7);
        racer.invuln = 2.2;
        racer.bubble = cause === 'banana' ? '🍌 Whoa!' : cause === 'ice' ? '🧊 Slippery!' : '☃️ Hey!';
        racer.bubbleT = 1.6;
      }
      if (this.audio.sfxCrash) this.audio.sfxCrash();
      return true;
    }
    _sledFinishRace(timedOut) {
      if (this.sledFinished) return;
      this.sledFinished = true;
      const order = this._sledRacers().slice().sort((a, b) => {
        const af = a.isPlayer ? this.sledRaceTime : a.finishTime;
        const bf = b.isPlayer ? this.sledRaceTime : b.finishTime;
        if (af != null && bf != null) return af - bf;
        if (af != null) return -1;
        if (bf != null) return 1;
        return b.dist - a.dist;
      });
      const place = order.findIndex((r) => r.isPlayer) + 1;
      this.sledPlace = place;
      // v2.7.61: euros ONLY from the podium — winner €3, 2nd
      // €1, last place €0, timeout €0. Stars never pay.
      const prize = timedOut ? 0 : [3, 1, 0][place - 1] || 0;
      const coins = this.sledCoinsTaken || 0;
      this.score = Math.min(this.cfg.maxBonus, prize);
      const medal = ['🥇', '🥈', '🥉'][place - 1] || '🏁';
      const lines = order.map((r, i) => {
        const t = r.isPlayer ? this.sledRaceTime : r.finishTime;
        const time = t != null ? t.toFixed(1) + 's'
          : Math.round(Math.min(100, (r.dist / this.sledLength) * 100)) + '%';
        return ['🥇', '🥈', '🥉'][i] + ' ' + r.name + ' ' + time;
      });
      this.sledPodium = { place, prize, coins, order: order.map((r) => r.id) };
      this.sledPodiumText = medal + ' ' + ['1st', '2nd', '3rd'][place - 1] + ' place! ' +
        lines.join(' • ') + ' — ⭐' + coins + ' stars, prize €' + prize +
        (place === 3 ? ' (last place: no euros — race again!)' : '!');
      this._finishPlay();
    }
    // v2.7.63: seconds between self-stumbles. Weak rivals trip
    // every ~9-15 s as before; above skill 0.8 the interval
    // stretches hard — Oliwia ~40 s, Lenka ~55 s, and Kamil
    // (0.99) ~90 s, longer than the whole ~60 s race, so the
    // game admin practically never falls over on his own.
    _sledStumbleEvery(skill) {
      const base = (5.5 + skill * 12) + Math.random() * (4 + skill * 7);
      return base * (1 + Math.max(0, skill - 0.8) * 14);
    }
    _updateSledRival(r, dt) {
      if (r.finished) { r.speed = Math.max(0, r.speed - 300 * dt); r.dist += r.speed * dt; return; }
      if (r.crashT > 0) r.crashT -= dt;
      if (r.invuln > 0) r.invuln -= dt;
      if (r.spinT > 0) r.spinT -= dt;
      if (r.boostT > 0) r.boostT -= dt;
      if (r.shieldT > 0) r.shieldT -= dt;
      if (r.bubbleT > 0) r.bubbleT -= dt;
      const progress = Math.min(1, Math.max(0, r.dist / this.sledLength));
      // mild rubber-banding keeps the race close and fun
      const gap = r.dist - this.sledDist;
      const rubber = gap < -1500 ? 1.02 + r.skill * 0.05
        : gap > 450 ? Math.min(1, 0.84 + r.skill * 0.16) : 1; // v2.7.63 Cioci eases off, Kamil never does
      let target = (302 + progress * 168) * (r.speedF || 1) * rubber; // v2.7.65 Kamil 1.24 = fastest on the hill
      if (r.boostT > 0) target *= 1.45;
      if (r.spinT > 0) target *= 0.32;
      else if (r.crashT > 0) target *= 0.45;
      // v2.7.65: acceleration follows the tier too — Kamil (1.24)
      // gets up to his top speed visibly sooner than Lenka (1.09),
      // weak rivals spool up slowest.
      r.speed += (target - r.speed) * Math.min(1,
        dt * (r.boostT > 0 ? 2.6 : 1.05 + (r.speedF || 1) * 0.55));
      // v2.7.61: rivals STUMBLE on their own — a wobble, a spin,
      // stars round the head — more often when they are ahead of
      // Nathaniel, so the lead keeps coming back to the kid.
      if (r.spinT <= 0 && r.z <= 0.5 && this.sledRaceTime > 3) {
        r.stumbleT = (r.stumbleT || 6) - dt * (gap > 250 ? 1.9 - r.skill * 0.9 : 1);
        if (r.stumbleT <= 0) {
          r.stumbleT = this._sledStumbleEvery(r.skill); // v2.7.63 top tier almost never trips
          r.stumbles = (r.stumbles || 0) + 1;
          r.spinT = 1.0 - r.skill * 0.45;
          r.crashT = Math.max(r.crashT, 0.75 - r.skill * 0.3);
          r.vx = (Math.random() < 0.5 ? -1 : 1) * 1.25;
          r.bubble = ['💫 Oops! I tripped!', '💫 Whoa, wobbly!', '❄️ Slipped!'][Math.floor(Math.random() * 3)];
          r.bubbleT = 1.7;
          if (Math.abs(r.dist - this.sledDist) < 750) {
            this._addPopup(165, 150, '💫 ' + r.name + ' stumbled!', '#ffd9a8');
            if (this.audio.sfxCrash) this.audio.sfxCrash();
          }
        }
      }
      // steering brain: pick a lane avoiding what is just ahead,
      // chase crates sometimes, wander a little like a person
      r.thinkT -= dt;
      if (r.thinkT <= 0) {
        r.thinkT = (0.62 - r.skill * 0.48) + Math.random() * (0.42 - r.skill * 0.3); // v2.7.63 Kamil re-plans ~3x a second
        const LANES = [-0.76, -0.38, 0, 0.38, 0.76];
        // v2.7.63: obstacle fear grows steeply at the top — Kamil
        // and the girls treat a blocked lane as poison and pick
        // the clean line almost every time, Cioci still daydreams
        const fear = 4.2 * r.skill + Math.max(0, r.skill - 0.8) * 20;
        let best = r.lane, bestScore = -1e9;
        for (const lane of LANES) {
          let sc = -Math.abs(lane - r.lane) * 1.4 + Math.random() * (2.0 - r.skill * 1.8); // v2.7.63 Kamil barely wobbles
          for (const o of this.sledObstacles) {
            const ahead = o.d - r.dist;
            const sight = 260 + r.skill * 460; // v2.7.63 Kamil sees trouble ~710 ahead
            if (ahead > 0 && ahead < sight && Math.abs(o.lane - lane) < 0.32) {
              sc -= (0.35 + 0.65 * (sight - ahead) / sight) * fear;
            }
          }
          for (const t of this.sledTraps) {
            const ahead = t.d - r.dist;
            if (ahead > 0 && ahead < 380 && Math.abs(t.lane - lane) < 0.32) sc -= 2.6 * r.skill + Math.max(0, r.skill - 0.8) * 8;
          }
          if (!r.item) for (const cr of this.sledCrates) {
            const ahead = cr.d - r.dist;
            if (cr.active && ahead > 0 && ahead < 700 && Math.abs(cr.lane - lane) < 0.3) sc += 2.4 * r.aggro; // v2.7.62
          }
          // do not sit exactly on another racer
          for (const other of this._sledRacers()) {
            if (other.id !== r.id && Math.abs(other.dist - r.dist) < 130 &&
                Math.abs(other.lane - lane) < 0.3) sc -= 1.2;
          }
          if (sc > bestScore) { bestScore = sc; best = lane; }
        }
        r.targetLane = best;
      }
      const steer = Math.max(-1, Math.min(1, (r.targetLane - r.lane) * 2.4));
      r.vx += steer * (r.z > 4 ? 1.4 + r.skill * 1.4 : 2.1 + r.skill * 2.2) * dt; // v2.7.63 top tier darts between lanes
      r.vx *= Math.exp(-3.4 * dt);
      r.lane = Math.max(-1, Math.min(1, r.lane + r.vx * dt));
      const prev = r.dist;
      r.dist += r.speed * dt;
      // ramps
      for (const ramp of this.sledRamps) {
        if (prev < ramp.d && r.dist >= ramp.d && r.z <= 0.5 && Math.abs(r.lane - ramp.lane) < 0.42) {
          r.vz = 560;
          if (Math.abs(r.dist - this.sledDist) < 700) r.bubble = 'Wheee! 🛷', r.bubbleT = 1.2;
        }
      }
      if (r.vz !== 0 || r.z > 0) {
        r.z += r.vz * dt; r.vz -= 1180 * dt;
        if (r.z <= 0) { r.z = 0; r.vz = 0; }
      }
      // obstacles: rivals REALLY hit them (v2.7.60) — spin, bounce
      // off, lose speed, exactly like Nathaniel does
      if (r.invuln <= 0 && r.z < 24 && r.spinT <= 0) {
        for (const o of this.sledObstacles) {
          if (Math.abs(o.d - r.dist) > 30 || Math.abs(o.lane - r.lane) >= 0.3) continue;
          // v2.7.63: last-second swerve — Kamil slips past ~69%
          // of the obstacles he still clips, the girls ~53-59%,
          // weak rivals never do. Combined with the steering
          // brain above, the admin almost never crashes at all.
          if (Math.random() < Math.max(0, r.skill - 0.55) * 1.6) { r.invuln = 0.8; break; }
          r.crashT = 1.05 - r.skill * 0.5; r.spinT = 1.05 - r.skill * 0.5; r.invuln = 2.2; // v2.7.62 weak rivals stay down longer
          r.crashes = (r.crashes || 0) + 1;
          r.vx = (r.lane < o.lane ? -1 : 1) * 1.3;
          r.bubble = ['💫 Ouch!', '💥 Crash!', '🌲 Bonk!'][Math.floor(Math.random() * 3)];
          r.bubbleT = 1.6;
          if (Math.abs(r.dist - this.sledDist) < 650) {
            this._addPopup(165, 150, '💫 ' + r.name + ' crashed!', '#ffd9a8');
            if (this.audio.sfxCrash) this.audio.sfxCrash();
          }
          break;
        }
      }
      // ⚡ boost pads work for rivals too (v2.7.60)
      for (const pad of this.sledBoostPads || []) {
        if (pad.usedBy[r.id] || Math.abs(pad.d - r.dist) > 44 || Math.abs(pad.lane - r.lane) > 0.42 || r.z > 30) continue;
        pad.usedBy[r.id] = true;
        r.boostT = Math.max(r.boostT || 0, 1.25);
        r.bubble = '⚡ Wheee!'; r.bubbleT = 1.1;
      }
      // item crates
      for (const cr of this.sledCrates) {
        if (!cr.active || Math.abs(cr.d - r.dist) > 42 || Math.abs(cr.lane - r.lane) > 0.36) continue;
        if (this._sledGiveItem(r)) { cr.active = false; cr.respawnT = 7; }
      }
      // use items with intent
      if (r.item) {
        r.itemT -= dt;
        const someoneBehind = this._sledRacers().some((o) => o.id !== r.id &&
          r.dist - o.dist > 60 && r.dist - o.dist < 800);
        const someoneAhead = this._sledRacers().some((o) => o.id !== r.id &&
          o.dist - r.dist > 60 && o.dist - r.dist < 1300);
        const want = r.item === 'turbo' || r.item === 'shield' ? r.itemT <= 0
          : r.item === 'snowball' ? (someoneAhead && r.itemT <= 0.4)
          : (someoneBehind || r.itemT <= -2.5);
        if (want) this._sledUseItem(r);
      }
      if (r.dist >= this.sledLength && !r.finished) {
        r.finished = true;
        r.finishTime = this.sledRaceTime;
        r.bubble = '🏁 Finished!'; r.bubbleT = 2.5;
        this._addPopup(165, 120, '🏁 ' + r.name + ' finished!', '#dff2ff');
        if (this.audio.sfxFanfare) this.audio.sfxFanfare();
      }
    }
    _updateSled(dt) {
      // countdown: revving on the start line, rocket-start window
      if ((this.sledCountdown || 0) > 0) {
        this.sledCountdown -= dt;
        const beep = Math.ceil(this.sledCountdown);
        if (beep !== this.sledCountBeep && beep >= 0) {
          this.sledCountBeep = beep;
          if (this.audio.sfxCoin) this.audio.sfxCoin(beep === 0);
        }
        if (this.sledCountdown <= 0) {
          this.sledCountdown = 0;
          if (this.sledRocketArmed) {
            this.sledBoostT = 1.5;
            this.sledSpeed = 430;
          } else if (this.sledWheelspin) {
            this.sledSpinT = 0.45; // v2.7.61 wheelspin barely punishes
            this.sledSpeed = 60;
          } else {
            this.sledSpeed = 262; // v2.7.61 snappier launch for the kid
          }
          // v2.7.65: launch speed scales with the tier as well —
          // Kamil rockets away at ~421, Lenka at ~367 even when
          // she rockets too, so the admin leads from the first
          // second instead of riding beside her.
          for (const r of this.sledRivals) r.speed =
            (r.rocket ? 300 + r.skill * 40 : 190 + r.skill * 45) * (r.speedF || 1);
          this._addPopup(165, 150, '🟢 GO!', '#5be37d');
          this._sledSyncItemButton();
        }
        return;
      }
      this.sledRaceTime += dt;
      const progress = Math.min(1, this.sledDist / this.sledLength);
      if (this.sledCrashT > 0) this.sledCrashT -= dt;
      if (this.sledInvuln > 0) this.sledInvuln -= dt;
      if (this.sledSpinT > 0) this.sledSpinT -= dt;
      if (this.sledBoostT > 0) this.sledBoostT -= dt;
      if (this.sledShieldT > 0) this.sledShieldT -= dt;
      let targetSpeed = 338 + progress * 188; // v2.7.61 top speed 526 — fastest sled on the hill
      if (this.sledBoostT > 0) targetSpeed *= 1.45;
      if (this.sledSpinT > 0) targetSpeed *= 0.55; // v2.7.61 crash/spin slow you less
      else if (this.sledCrashT > 0) targetSpeed *= 0.58;
      this.sledSpeed += (targetSpeed - this.sledSpeed) *
        Math.min(1, dt * (this.sledBoostT > 0 ? 2.6 : 1.6));
      // steering + CTR drift: hold a hard steer to charge, release
      // it for a mini-turbo (blue, then orange)
      const steerPower = this.sledZ > 4 ? 3.1 : 5.7; // v2.7.61 stronger steering for small hands
      let steerIn = 0;
      if (this.keys['ArrowLeft'] || this.keys['KeyA'] || (this.sledHeld && this.sledHeld.left)) steerIn -= 1;
      if (this.keys['ArrowRight'] || this.keys['KeyD'] || (this.sledHeld && this.sledHeld.right)) steerIn += 1;
      if (this.joy && this.joy.active && Math.abs(this.joy.x) > 0.08) steerIn += this.joy.x * 1.9;
      if (this.pointerDown && this.sledDragX != null) {
        const wantLane = Math.max(-1, Math.min(1, (this.sledDragX - this.canvas.width / 2) / 104));
        steerIn += (wantLane - this.sledLane) * 3.2;
      }
      steerIn = Math.max(-2, Math.min(2, steerIn));
      this.sledVx += steerIn * steerPower * dt;
      const drifting = Math.abs(steerIn) > 0.75 && this.sledZ <= 0.5 &&
        this.sledSpeed > 320 && this.sledSpinT <= 0; // v2.7.61 drift works at kid speed
      if (drifting) {
        if (this.sledDriftDir !== Math.sign(steerIn)) {
          this.sledDriftDir = Math.sign(steerIn);
          this.sledDriftT = 0;
        }
        this.sledDriftT += dt;
        this.sledDriftCharge = this.sledDriftT >= 1.15 ? 2 : this.sledDriftT >= 0.55 ? 1 : 0; // v2.7.60 quicker charge
        if (Math.random() < dt * 30) this.mgParticles.push({
          x: 165 + this.sledLane * 104 - Math.sign(steerIn) * 20, y: 336,
          life: 0.4, maxLife: 0.4, text: '✦',
          color: this.sledDriftCharge >= 2 ? '#ff9f43' : '#54c8ff' });
      } else {
        if (this.sledDriftCharge > 0 && this.sledSpinT <= 0) {
          this.sledBoostT = Math.max(this.sledBoostT, this.sledDriftCharge >= 2 ? 1.35 : 0.8);
          this._addPopup(165, 205, this.sledDriftCharge >= 2 ? '🔥 DRIFT BOOST!' : '💨 Drift boost!', '#8be9ff');
          if (this.audio.sfxPounce) this.audio.sfxPounce();
        }
        this.sledDriftT = 0;
        this.sledDriftCharge = 0;
        this.sledDriftDir = 0;
      }
      this.sledVx *= Math.exp(-3.2 * dt);
      this.sledLane += this.sledVx * dt;
      if (this.sledLane < -1) { this.sledLane = -1; this.sledVx = Math.max(0, this.sledVx); }
      if (this.sledLane > 1) { this.sledLane = 1; this.sledVx = Math.min(0, this.sledVx); }
      const prevDist = this.sledDist;
      this.sledDist += this.sledSpeed * dt;
      for (const r of this.sledRamps) {
        if (prevDist < r.d && this.sledDist >= r.d && this.sledZ <= 0.5 &&
            Math.abs(this.sledLane - r.lane) < 0.42) {
          this.sledVz = 560;
          this.sledJumps++;
          this._addPopup(165, 150, 'WHEEE! 🛷', '#dff2ff');
          this.audio.sfxStep && this.audio.sfxStep(true);
        }
      }
      if (this.sledVz !== 0 || this.sledZ > 0) {
        this.sledZ += this.sledVz * dt;
        this.sledVz -= 1180 * dt;
        if (this.sledZ <= 0) {
          this.sledZ = 0; this.sledVz = 0;
          for (let i = 0; i < 8; i++) this.mgParticles.push({
            x: 165 + this.sledLane * 104 + (Math.random() - 0.5) * 36, y: 330,
            life: 0.5, maxLife: 0.5, text: '❄', color: '#ffffff' });
          this.audio.sfxStep && this.audio.sfxStep(false);
        }
      }
      if (this.sledInvuln <= 0 && this.sledZ < 24 && this.sledSpinT <= 0) {
        for (const o of this.sledObstacles) {
          if (o.hit || Math.abs(o.d - this.sledDist) > 30) continue;
          if (Math.abs(o.lane - this.sledLane) < 0.20) { // v2.7.61 very forgiving hitbox, near-misses pass
            o.hit = true;
            this.sledCrashes++;
            this.sledCrashT = 0.65;
            this.sledInvuln = 2.2;
            this.sledVx = (this.sledLane < o.lane ? -1 : 1) * 1.4;
            this._addPopup(165, 190, 'CRASH! 💫', '#ff9f9f');
            if (this.audio.sfxCrash) this.audio.sfxCrash();
            break;
          }
        }
      }
      for (const c of this.sledCoins) {
        if (c.taken || Math.abs(c.d - this.sledDist) > 46) continue;
        if (Math.abs(c.lane - this.sledLane) > 0.44) continue; // v2.7.60 generous coin grab
        if (c.air && this.sledZ < 26) continue;
        if (!c.air && this.sledZ > 64) continue;
        c.taken = true;
        this.sledCoinsTaken = (this.sledCoinsTaken || 0) + 1;
        // v2.7.61: stars are fun + a tiny boost, never euros —
        // only the podium pays (winner €3, 2nd €1, last €0).
        this.sledBoostT = Math.max(this.sledBoostT, 0.22);
        this._addPopup(165 + this.sledLane * 104, 268, '+⭐', '#ffe866');
        this.audio.sfxCoin(false);
      }
      // item crates for Nathaniel
      for (const cr of this.sledCrates || []) {
        if (!cr.active) {
          cr.respawnT -= dt;
          if (cr.respawnT <= 0) cr.active = true;
          continue;
        }
        if (Math.abs(cr.d - this.sledDist) <= 52 && Math.abs(cr.lane - this.sledLane) <= 0.46 &&
            this.sledZ < 40) { // v2.7.60 generous crate grab
          if (this._sledGiveItem(this._sledPlayer())) { cr.active = false; cr.respawnT = 7; }
        }
      }
      // ⚡ boost pads (v2.7.60): free turbo just for riding over one
      for (const pad of this.sledBoostPads || []) {
        if (pad.usedBy.nathaniel || Math.abs(pad.d - this.sledDist) > 46 ||
            Math.abs(pad.lane - this.sledLane) > 0.44 || this.sledZ > 30) continue;
        pad.usedBy.nathaniel = true;
        pad.active = false; // dims on screen once Nathaniel used it
        this.sledBoostT = Math.max(this.sledBoostT, 1.25);
        this._addPopup(165, 205, '⚡ BOOST!', '#8be9ff');
        if (this.audio.sfxPounce) this.audio.sfxPounce();
      }
      // rivals race
      for (const r of this.sledRivals || []) this._updateSledRival(r, dt);
      // traps arm, then bite whoever rides over them (not the owner
      // right after dropping, never through a shield or a jump)
      for (let i = this.sledTraps.length - 1; i >= 0; i--) {
        const t = this.sledTraps[i];
        if (t.armT > 0) t.armT -= dt;
        if (t.ownerImmuneT > 0) t.ownerImmuneT -= dt;
        if (t.d < this.sledDist - 1400 && this.sledRivals.every((r) => t.d < r.dist - 400)) {
          this.sledTraps.splice(i, 1);
          continue;
        }
        if (t.armT > 0) continue;
        for (const racer of this._sledRacers()) {
          if (racer.id === t.owner && t.ownerImmuneT > 0) continue;
          const z = racer.isPlayer ? this.sledZ : racer.z;
          const invuln = racer.isPlayer ? this.sledInvuln : racer.invuln;
          if (Math.abs(t.d - racer.dist) <= 34 && Math.abs(t.lane - racer.lane) <= (t.kind === 'ice' ? 0.4 : 0.3) &&
              z < 24 && invuln <= 0) {
            this._sledSpin(racer, t.kind);
            this.sledTraps.splice(i, 1);
            break;
          }
        }
      }
      // homing snowballs — v2.7.61 AUTO-AIM: Nathaniel's locks
      // on and homes hard in either direction, curving onto the
      // target's lane and catching him even mid-hop; rivals'
      // snowballs track Nathaniel weakly and often miss.
      for (let i = this.sledProjectiles.length - 1; i >= 0; i--) {
        const pr = this.sledProjectiles[i];
        pr.life -= dt;
        const target = this._sledRacers().find((r) => r.id === pr.targetId);
        const dir = pr.dir || 1;
        pr.d += dir * (pr.autoAim ? 1020 : 820) * dt;
        if (target) {
          const trk = pr.autoAim ? 3.4 : target.isPlayer ? 0.75 : 1.4;
          const pull = pr.autoAim ? 7.5 : 3.2;
          pr.lane += Math.max(-trk * dt, Math.min(trk * dt, (target.lane - pr.lane) * pull * dt));
          // auto-aim also bends the flight onto the target, so a
          // rival who speeds up or brakes still gets caught
          if (pr.autoAim) pr.d += (target.dist - pr.d) * Math.min(1, dt * 1.15);
        }
        let dead = pr.life <= 0;
        const reached = target && (dir > 0 ? pr.d >= target.dist - 12 : pr.d <= target.dist + 12);
        if (reached) {
          const z = target.isPlayer ? this.sledZ : target.z;
          const tol = pr.autoAim ? 0.62 : target.isPlayer ? 0.24 : 0.38;
          if (Math.abs(pr.lane - target.lane) <= tol && z < (pr.autoAim ? 90 : 34)) {
            if (pr.autoAim) this._addPopup(165, 190, '🎯☃️ Got ' + target.name + '!', '#ffe866');
            this._sledSpin(target, 'snowball');
          } else if (target.isPlayer) {
            this._addPopup(165, 190, '☃️ Missed you!', '#dff2ff');
          }
          dead = true;
        }
        if (dead) this.sledProjectiles.splice(i, 1);
      }
      // bumping: sleds shove each other, nobody ghosts through
      const racers = this._sledRacers();
      for (let i = 0; i < racers.length; i++) for (let j = i + 1; j < racers.length; j++) {
        const a = racers[i], b = racers[j];
        if (Math.abs(a.dist - b.dist) < 46 && Math.abs(a.lane - b.lane) < 0.3) {
          const dir = a.lane <= b.lane ? -1 : 1;
          a.lane = Math.max(-1, Math.min(1, a.lane + dir * 0.55 * dt));
          b.lane = Math.max(-1, Math.min(1, b.lane - dir * 0.55 * dt));
          if (a.isPlayer || b.isPlayer) {
            if (Math.random() < dt * 2) this._addPopup(165, 215, '💥 BUMP!', '#ffd9a8');
          }
        }
      }
      // live position + HUD
      const newPlace = this._sledPlaceOf('nathaniel');
      if (newPlace !== this.sledPlace && this.sledRaceTime > 1) {
        this._addPopup(165, 120, newPlace === 1 ? '🥇 1st!' : newPlace === 2 ? '🥈 2nd' : '🥉 3rd',
          newPlace === 1 ? '#ffe866' : '#dff2ff');
      }
      this.sledPlace = newPlace;
      this.hudScoreEl.textContent = '⭐' + (this.sledCoinsTaken || 0) + ' • ' +
        ['1st', '2nd', '3rd'][newPlace - 1];
      if (this.sledZ <= 0 && Math.abs(this.sledVx) > 0.7 && Math.random() < dt * 26) {
        this.mgParticles.push({ x: 165 + this.sledLane * 104 - Math.sign(this.sledVx) * 18,
          y: 334, life: 0.45, maxLife: 0.45, text: '❄', color: '#eaf6ff' });
      }
      if (this.sledBoostT > 0 && Math.random() < dt * 40) {
        this.mgParticles.push({ x: 165 + this.sledLane * 104 + (Math.random() - 0.5) * 44,
          y: 348, life: 0.35, maxLife: 0.35, text: '🔥', color: '#ffb52e' });
      }
      if (this.sledDist >= this.sledLength) this._sledFinishRace(false);
    }

    // ---------- v2.0.29 egg catch (Nu Pogodi in the coop) ----------
    _eggChute(side, row) {
      const top = row === 0;
      return { hx: side < 0 ? 36 : 294, hy: top ? 104 : 238,
               cx: side < 0 ? 108 : 222, cy: top ? 166 : 300 };
    }
    _updateEggs(dt) {
      // v2.0.31: basket slides smoothly to the chosen chute
      const bt = this._eggChute(this.eggPos.side, this.eggPos.row);
      if (!this.eggBasket) this.eggBasket = { cx: bt.cx, cy: bt.cy };
      const bk = 1 - Math.exp(-14 * dt);
      this.eggBasket.cx += (bt.cx - this.eggBasket.cx) * bk;
      this.eggBasket.cy += (bt.cy - this.eggBasket.cy) * bk;
      for (const sf of this.snow) {
        sf.y += sf.vy * dt;
        if (sf.y > this.canvas.height) { sf.y = -4; sf.x = Math.random() * this.canvas.width; }
      }
      for (let i = this.mgParticles.length - 1; i >= 0; i--) {
        const pt = this.mgParticles[i];
        pt.life -= dt; pt.y -= 42 * dt;
        if (pt.life <= 0) this.mgParticles.splice(i, 1);
      }
      for (let i = this.eggSplats.length - 1; i >= 0; i--) {
        this.eggSplats[i].life -= dt;
        if (this.eggSplats[i].life <= 0) this.eggSplats.splice(i, 1);
      }
      for (let i = 0; i < 4; i++) if (this.eggHenFlap[i] > 0) this.eggHenFlap[i] -= dt;
      // rising tempo: eggs roll faster and come thicker as the
      // basket fills (20 caught ends the game)
      const travel = Math.max(1.15, 2.7 - this.eggCaught * 0.075);
      const spawnEvery = Math.max(0.62, 1.45 - this.eggCaught * 0.04);
      const maxRolling = Math.min(5, 2 + Math.floor(this.eggCaught / 6));
      this.eggSpawnT -= dt;
      const normalRolling = this.eggRolls.filter((e) => !e.zbuk).length;
      if (this.eggSpawnT <= 0 && this.eggRolls.length < maxRolling &&
          this.eggCaught + normalRolling < 20) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const row = Math.random() < 0.5 ? 0 : 1;
        // fairness: never demand both sides in the same instant
        const clash = this.eggRolls.some((e) => e.t > 0.5 && e.side !== side);
        if (clash) { this.eggSpawnT = 0.28; }
        else {
          // v2.0.29 ZBUK: a pink bad egg — catching it smashes 2
          // eggs already in the basket, so let it fall!
          const zbuk = this.eggCaught >= 3 && Math.random() < 0.15;
          this.eggRolls.push({ side, row, t: 0, zbuk });
          this.eggHenFlap[(side < 0 ? 0 : 2) + row] = 0.5;
          this.eggSpawnT = spawnEvery * (0.8 + Math.random() * 0.45);
          if (this.audio.sfxStep) this.audio.sfxStep(false);
        }
      }
      for (let i = this.eggRolls.length - 1; i >= 0; i--) {
        const e = this.eggRolls[i];
        e.t += dt / travel;
        if (e.t < 1) continue;
        this.eggRolls.splice(i, 1);
        const ch = this._eggChute(e.side, e.row);
        if (this.eggPos.side === e.side && this.eggPos.row === e.row && e.zbuk) {
          this.eggCaught = Math.max(0, this.eggCaught - 2);
          this.score = this.eggCaught;
          this.eggSplats.push({ x: ch.cx, y: ch.cy + 26, life: 1.6, pink: true });
          this._addPopup(ch.cx, ch.cy - 34, 'ZBUK! -2 🥚💥', '#ff8fd0');
          if (this.audio.sfxCaught) this.audio.sfxCaught();
          this.hudScoreEl.textContent = '🥚 ' + this.eggCaught + ' / 20';
        } else if (this.eggPos.side === e.side && this.eggPos.row === e.row) {
          this.eggCaught++;
          this.score = this.eggCaught;
          this._addPopup(ch.cx, ch.cy - 34, '🥚 ' + this.eggCaught + '!', '#ffe866');
          if (this.audio.sfxCoin) this.audio.sfxCoin(this.eggCaught % 5 === 0);
          this.hudScoreEl.textContent = '🥚 ' + this.eggCaught + ' / 20';
          this.hudTimerEl.textContent = '⚡' + (1 + this.eggCaught * 0.055).toFixed(1);
          if (this.eggCaught >= 20) { this._finishPlay(); return; }
        } else if (e.zbuk) {
          // dodged the zbuk — exactly right, no penalty
          this.eggSplats.push({ x: ch.cx, y: ch.cy + 26, life: 1.2, pink: true });
          this._addPopup(ch.cx, ch.cy - 20, 'Phew! 😅', '#ffb3e2');
        } else {
          // a miss just splats — no money penalty, keep catching
          this.eggMissed++;
          this.eggSplats.push({ x: ch.cx, y: ch.cy + 26, life: 1.6 });
          this._addPopup(ch.cx, ch.cy - 20, 'SPLAT! 🍳', '#ffb3b3');
          if (this.audio.sfxCaught) this.audio.sfxCaught();
        }
      }
    }
    _renderEggs(c, w, h) {
      // warm coop interior
      const bg = c.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#4a3220'); bg.addColorStop(1, '#6b4a2a');
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      c.fillStyle = '#8a6a3a'; c.fillRect(0, h - 34, w, 34); // straw floor
      c.strokeStyle = 'rgba(240,210,130,0.5)'; c.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        c.beginPath(); c.moveTo(8 + i * 24, h - 8); c.lineTo(20 + i * 24, h - 26); c.stroke();
      }
      // four chutes with hens
      for (const side of [-1, 1]) for (const row of [0, 1]) {
        const ch = this._eggChute(side, row);
        c.strokeStyle = '#a97c46'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); c.moveTo(ch.hx, ch.hy + 22); c.lineTo(ch.cx, ch.cy + 8); c.stroke();
        c.strokeStyle = '#c99a5b'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(ch.hx, ch.hy + 18); c.lineTo(ch.cx, ch.cy + 4); c.stroke();
        // perch + nest
        c.fillStyle = '#7a5527';
        c.fillRect(ch.hx - 24, ch.hy + 16, 48, 7);
        c.fillStyle = '#e8c85a';
        c.beginPath(); c.ellipse(ch.hx, ch.hy + 14, 20, 7, 0, 0, Math.PI * 2); c.fill();
        const flap = this.eggHenFlap[(side < 0 ? 0 : 2) + row] > 0;
        c.font = (flap ? 40 : 34) + 'px sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.save();
        c.translate(ch.hx, ch.hy - (flap ? 6 : 0));
        if (side > 0) c.scale(-1, 1);
        c.fillText('🐔', 0, 0);
        c.restore();
      }
      // rolling eggs
      c.font = '24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const e of this.eggRolls) {
        const ch = this._eggChute(e.side, e.row);
        const x = ch.hx + (ch.cx - ch.hx) * e.t;
        const y = (ch.hy + 12) + (ch.cy - ch.hy - 12) * e.t - Math.sin(e.t * Math.PI) * 4;
        c.save(); c.translate(x, y); c.rotate(e.t * (e.side < 0 ? 5 : -5));
        if (e.zbuk) { // pink bad egg, unmistakable
          c.fillStyle = '#ff6fc4'; c.strokeStyle = '#c22a8a'; c.lineWidth = 2.4;
          c.beginPath(); c.ellipse(0, 0, 11, 14, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#7a1455'; c.font = '800 13px Nunito, sans-serif';
          c.fillText('✖', 0, 1);
        } else c.fillText('🥚', 0, 0);
        c.restore();
      }
      // splats
      for (const sp of this.eggSplats) {
        c.globalAlpha = Math.min(1, sp.life);
        c.font = '26px sans-serif';
        c.fillText(sp.pink ? '💗' : '🍳', sp.x, sp.y);
        c.globalAlpha = 1;
      }
      // Nathaniel in the middle — v2.7.64 his REAL face from the
      // game (poster haircut + zigzag), not a boy emoji — basket
      // sliding to the chosen chute in front of him.
      const bc = this.eggBasket || this._eggChute(this.eggPos.side, this.eggPos.row);
      drawGameFace(c, 'nathaniel', w / 2, bc.cy + 26, 1.45);
      c.font = '40px sans-serif';
      c.fillText('🧺', bc.cx, bc.cy + 14);
      if (this.eggCaught > 0) {
        c.font = '17px sans-serif';
        c.fillText('🥚'.repeat(Math.min(5, Math.ceil(this.eggCaught / 4))), bc.cx, bc.cy - 16);
      }
      // popups
      for (const pt of this.mgParticles) {
        c.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        c.font = '800 19px Nunito, sans-serif';
        c.fillStyle = pt.color;
        c.fillText(pt.text, pt.x, pt.y);
        c.globalAlpha = 1;
      }
    }

    _update(dt) {
      if (this.currentId === 'egg_catch') { this._updateEggs(dt); return; } // v2.0.29 no clock, catch 20
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.hudTimerEl.textContent = '0s';
        if (this.currentId === 'sled_run') this._sledFinishRace(true); // v2.7.59 podium by position
        else this._finishPlay();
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

      if (this.currentId === 'sled_run') {
        this._updateSled(dt); // v2.0.25
      } else if (this.currentId === 'euro_rain' || this.currentId === 'santa_sleigh') {
        const santa = this.currentId === 'santa_sleigh';
        const spd = 300;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) this.jarX -= spd * dt;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) this.jarX += spd * dt;
        this.jarX = Math.max(38, Math.min(this.canvas.width - 38, this.jarX));
        if (santa) {
          // the sleigh crosses the sky and turns at the edges;
          // presents fall from wherever Santa happens to be
          this.sleighX += this.sleighDir * 105 * dt;
          if (this.sleighX > this.canvas.width - 46) { this.sleighX = this.canvas.width - 46; this.sleighDir = -1; }
          if (this.sleighX < 46) { this.sleighX = 46; this.sleighDir = 1; }
        }
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.spawnTimer = santa ? 0.34 : 0.42;
          const r = Math.random();
          const kind = santa
            ? (r < 0.44 ? 'gift1' : r < 0.70 ? 'star2' : r < 0.80 ? 'gold5' : 'coal')
            : (r < 0.52 ? 'euro1' : r < 0.78 ? 'euro2' : 'coal');
          this.drops.push({
            x: santa
              ? Math.max(24, Math.min(this.canvas.width - 24, this.sleighX + (Math.random() * 64 - 32)))
              : 28 + Math.random() * (this.canvas.width - 56),
            y: santa ? 44 : -18,
            vy: (santa ? 165 : 145) + Math.random() * 85,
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
              const pts = d.kind === 'gold5' ? 5
                : (d.kind === 'euro2' || d.kind === 'star2') ? 2 : 1;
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

    // v2.7.59: a rival on their sled — coloured sled, coat, hat,
    // name pill, item icon, shield bubble, spin when trapped.
    _drawSledRival(c, x, y, r) {
      const z = r.z || 0;
      c.fillStyle = 'rgba(90,120,160,' + Math.max(0.12, 0.36 - z / 420) + ')';
      c.beginPath(); c.ellipse(x + 3, y + 20, 26 - Math.min(10, z / 10), 7, 0, 0, 7); c.fill();
      c.save();
      c.translate(x, y - z);
      const spin = (r.spinT || 0) > 0 ? Math.sin(performance.now() / 55) * 0.85 : 0;
      c.rotate(Math.max(-0.4, Math.min(0.4, (r.vx || 0) * 0.2)) + spin);
      c.scale(0.76, 0.76); // v2.7.60 smaller rivals, camera further back
      c.strokeStyle = '#8a5a2e'; c.lineWidth = 4.5; c.lineCap = 'round';
      for (const sd of [-1, 1]) {
        c.beginPath();
        c.moveTo(sd * 17, 20); c.lineTo(sd * 17, -14);
        c.quadraticCurveTo(sd * 17, -25, sd * 8, -26);
        c.stroke();
      }
      c.fillStyle = r.color;
      if (c.roundRect) { c.beginPath(); c.roundRect(-21, -16, 42, 32, 7); c.fill(); }
      else c.fillRect(-21, -16, 42, 32);
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = -1; i <= 1; i++) c.fillRect(i * 13 - 4.5, -14, 9, 28);
      c.strokeStyle = '#37474f'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(-8, 2); c.lineTo(-13, -16); c.moveTo(8, 2); c.lineTo(13, -16); c.stroke();
      c.fillStyle = '#26303a';
      c.fillRect(-19, -22, 11, 7); c.fillRect(8, -22, 11, 7);
      // v2.7.64: the rival's REAL face/body from the game seated
      // on the sled — no generic head, hair or hat any more.
      drawGameFace(c, r.id, 0, -2, 1.02);
      // sled front board over the waist, so they sit IN the sled
      c.fillStyle = r.color;
      if (c.roundRect) { c.beginPath(); c.roundRect(-21, 8, 42, 10, 5); c.fill(); }
      else c.fillRect(-21, 8, 42, 10);
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = -1; i <= 1; i++) c.fillRect(i * 13 - 4.5, 9, 9, 8);
      if ((r.shieldT || 0) > 0) {
        c.strokeStyle = 'rgba(110,255,190,0.9)'; c.lineWidth = 3;
        c.fillStyle = 'rgba(110,255,190,0.14)';
        c.beginPath(); c.arc(0, -8, 34, 0, 7); c.fill(); c.stroke();
      }
      c.restore();
      // name pill + held item + taunt bubble
      c.font = '800 11px Nunito, sans-serif'; c.textAlign = 'center';
      const label = r.name + (r.item ? ' ' + SLED_ITEMS[r.item].icon : ''); // v2.7.64 face is on the sled, no emoji icon
      const tw = c.measureText(label).width + 14;
      c.fillStyle = 'rgba(18,36,28,0.88)';
      if (c.roundRect) { c.beginPath(); c.roundRect(x - tw / 2, y - z - 62, tw, 18, 9); c.fill(); }
      else c.fillRect(x - tw / 2, y - z - 62, tw, 18);
      c.strokeStyle = r.color; c.lineWidth = 1.8;
      if (c.roundRect) { c.beginPath(); c.roundRect(x - tw / 2, y - z - 62, tw, 18, 9); c.stroke(); }
      c.fillStyle = '#fff'; c.textBaseline = 'middle';
      c.fillText(label, x, y - z - 52);
      c.textBaseline = 'alphabetic';
      if (r.bubble && r.bubbleT > 0) {
        c.font = '800 12px Nunito, sans-serif';
        const bw = c.measureText(r.bubble).width + 16;
        c.fillStyle = 'rgba(255,255,255,0.95)';
        if (c.roundRect) { c.beginPath(); c.roundRect(x - bw / 2, y - z - 88, bw, 20, 10); c.fill(); }
        else c.fillRect(x - bw / 2, y - z - 88, bw, 20);
        c.fillStyle = '#26303a'; c.textBaseline = 'middle';
        c.fillText(r.bubble, x, y - z - 77);
        c.textBaseline = 'alphabetic';
      }
    }

    // v2.0.25: sled run rendering — curving groomed track, pines and
    // flags streaming past, obstacles/ramps/coins, Nathaniel on his
    // sled with jump shadow, progress bar to the finish.
    // v2.7.59: rivals, item crates, traps, snowballs, countdown,
    // live position and race progress markers.
    // v2.7.60: camera pulled back (CAM 0.68) and racers drawn
    // smaller — ~450 units of track ahead on screen instead of
    // ~318, so a 7-year-old sees obstacles coming in time.
    _renderSled(c, w, h) {
      const dist = this.sledDist || 0;
      const centreAt = (d) => w / 2 + Math.sin(d * 0.0016) * 27 + Math.sin(d * 0.00053 + 1.7) * 15;
      const halfW = 104; // v2.7.60 narrower track on screen
      const playerY = 306;
      const CAM = this.sledCamScale || 0.68; // v2.7.60 longitudinal zoom-out
      const ES = 0.88; // entity draw scale to match
      const shake = this.sledCrashT > 0 ? (Math.random() - 0.5) * 7 : 0;
      c.save();
      c.translate(shake, 0);
      // snowy hillside
      const bg = c.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#dceefb'); bg.addColorStop(1, '#f4faff');
      c.fillStyle = bg; c.fillRect(-8, 0, w + 16, h);
      // distant tree line + sky band at the top
      c.fillStyle = '#bcd9f2'; c.fillRect(-8, 0, w + 16, 34);
      c.fillStyle = '#2e6b4a';
      for (let i = 0; i < 14; i++) {
        const tx = (i * 53 + 18) % (w + 30) - 12;
        c.beginPath(); c.moveTo(tx, 6); c.lineTo(tx - 11, 36); c.lineTo(tx + 11, 36); c.closePath(); c.fill();
      }
      // track surface in strips (follows the curve)
      for (let sy = h; sy > -40; sy -= 40) {
        const d0 = dist + (playerY - sy) / CAM;
        const d1 = dist + (playerY - (sy - 40)) / CAM;
        c.fillStyle = (Math.floor(d0 / 200) % 2 === 0) ? '#eef7ff' : '#e2f0fc';
        c.beginPath();
        c.moveTo(centreAt(d0) - halfW, sy);
        c.lineTo(centreAt(d0) + halfW, sy);
        c.lineTo(centreAt(d1) + halfW, sy - 40);
        c.lineTo(centreAt(d1) - halfW, sy - 40);
        c.closePath(); c.fill();
      }
      // icy centre sheen + edge lines
      c.strokeStyle = 'rgba(140,190,235,0.75)'; c.lineWidth = 3;
      for (const s of [-1, 1]) {
        c.beginPath();
        for (let sy = h; sy > -40; sy -= 40) {
          const d0 = dist + (playerY - sy) / CAM;
          const x = centreAt(d0) + s * halfW;
          if (sy === h) c.moveTo(x, sy); else c.lineTo(x, sy);
        }
        c.stroke();
      }
      // side pines + flags streaming past (deterministic by segment)
      const seg = 240; // v2.7.60 side scenery spaced for the wider view
      const firstSeg = Math.floor((dist - 200) / seg);
      for (let i = firstSeg; i < firstSeg + 5; i++) {
        const dSeg = i * seg;
        const sy = playerY - (dSeg - dist) * CAM;
        if (sy < -60 || sy > h + 60) continue;
        const cx = centreAt(dSeg);
        const rnd = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1;
        for (const s of [-1, 1]) {
          const px = cx + s * (halfW + 17 + rnd * 13);
          if (px < -24 || px > w + 24) continue;
          c.fillStyle = '#5a3c22'; c.fillRect(px - 2.5, sy, 5, 10);
          for (const [ty, hw, hh] of [[-3, 17, 19], [-15, 13, 17], [-26, 9, 14]]) {
            c.fillStyle = '#1f6b3a';
            c.beginPath(); c.moveTo(px, sy + ty - hh); c.lineTo(px - hw, sy + ty + 6); c.lineTo(px + hw, sy + ty + 6);
            c.closePath(); c.fill();
            c.fillStyle = '#cfd8e4'; // v2.0.44 grey tip
            c.beginPath(); c.moveTo(px, sy + ty - hh); c.lineTo(px - hw * 0.45, sy + ty - hh * 0.45);
            c.lineTo(px + hw * 0.45, sy + ty - hh * 0.45); c.closePath(); c.fill();
          }
          // course flag on the track edge
          const fx = cx + s * (halfW - 4);
          c.strokeStyle = '#6b4a2b'; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(fx, sy + 12); c.lineTo(fx, sy - 16); c.stroke();
          c.fillStyle = (i + (s > 0 ? 1 : 0)) % 2 ? '#d9383a' : '#2e5fa3';
          c.beginPath(); c.moveTo(fx, sy - 16); c.lineTo(fx + 15, sy - 11); c.lineTo(fx, sy - 6);
          c.closePath(); c.fill();
        }
      }
      const toScreen = (d, lane) => ({ x: centreAt(d) + lane * halfW, y: playerY - (d - dist) * CAM });
      // finish banner
      const fin = toScreen(this.sledLength, 0);
      if (fin.y > -60 && fin.y < h + 40) {
        for (let i = 0; i < 10; i++) {
          c.fillStyle = i % 2 ? '#26303a' : '#ffffff';
          c.fillRect(centreAt(this.sledLength) - halfW + i * (halfW * 2 / 10), fin.y - 8, halfW * 2 / 10, 16);
        }
        c.font = '900 15px Fredoka, sans-serif'; c.textAlign = 'center';
        c.fillStyle = '#26303a';
        c.fillText('🏁 FINISH 🏁', centreAt(this.sledLength), fin.y - 18);
      }
      // ramps
      for (const r of this.sledRamps || []) {
        const pos = toScreen(r.d, r.lane);
        if (pos.y < -70 || pos.y > h + 50) continue;
        c.save(); c.translate(pos.x, pos.y); c.scale(ES, ES); c.translate(-pos.x, -pos.y);
        c.fillStyle = 'rgba(90,120,160,0.35)';
        c.beginPath(); c.ellipse(pos.x + 3, pos.y + 16, 42, 9, 0, 0, 7); c.fill();
        const rg = c.createLinearGradient(0, pos.y + 18, 0, pos.y - 26);
        rg.addColorStop(0, '#cfe8fa'); rg.addColorStop(1, '#ffffff');
        c.fillStyle = rg;
        c.beginPath();
        c.moveTo(pos.x - 42, pos.y + 18); c.lineTo(pos.x + 42, pos.y + 18);
        c.lineTo(pos.x + 30, pos.y - 24); c.lineTo(pos.x - 30, pos.y - 24);
        c.closePath(); c.fill();
        c.strokeStyle = '#7fb6e0'; c.lineWidth = 2.6; c.stroke();
        c.fillStyle = '#d9383a';
        c.beginPath();
        c.moveTo(pos.x - 14, pos.y + 8); c.lineTo(pos.x, pos.y - 12); c.lineTo(pos.x + 14, pos.y + 8);
        c.lineTo(pos.x + 7, pos.y + 8); c.lineTo(pos.x, pos.y - 3); c.lineTo(pos.x - 7, pos.y + 8);
        c.closePath(); c.fill();
        c.restore();
      }
      // coins
      for (const coin of this.sledCoins || []) {
        if (coin.taken) continue;
        const pos = toScreen(coin.d, coin.lane);
        if (pos.y < -50 || pos.y > h + 40) continue;
        c.save(); c.translate(pos.x, pos.y); c.scale(ES, ES); c.translate(-pos.x, -pos.y);
        const bob = Math.sin(performance.now() / 280 + coin.d) * 3;
        const cy = pos.y - (coin.air ? 44 : 16) + bob;
        c.fillStyle = 'rgba(255,232,130,0.4)';
        c.beginPath(); c.arc(pos.x, cy, 19, 0, 7); c.fill();
        c.fillStyle = '#ffcf4a'; c.strokeStyle = '#a16207'; c.lineWidth = 3;
        c.beginPath(); c.arc(pos.x, cy, 14, 0, 7); c.fill(); c.stroke();
        c.font = '17px sans-serif'; // v2.7.61 stars, not euro coins
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('⭐', pos.x, cy + 1);
        c.textBaseline = 'alphabetic';
        c.restore();
      }
      // v2.7.60 ⚡ boost pads: glowing chevron mats on the snow
      for (const pad of this.sledBoostPads || []) {
        if (!pad.active) continue;
        const pos = toScreen(pad.d, pad.lane);
        if (pos.y < -60 || pos.y > h + 40) continue;
        c.save(); c.translate(pos.x, pos.y); c.scale(ES, ES); c.translate(-pos.x, -pos.y);
        const pulse = 0.75 + Math.sin(performance.now() / 180 + pad.d) * 0.25;
        c.fillStyle = 'rgba(80,200,255,' + (0.35 * pulse) + ')';
        c.beginPath(); c.ellipse(pos.x, pos.y + 6, 40, 17, 0, 0, 7); c.fill();
        const pg = c.createLinearGradient(0, pos.y - 14, 0, pos.y + 16);
        pg.addColorStop(0, '#37b6ff'); pg.addColorStop(1, '#1668c9');
        c.fillStyle = pg; c.strokeStyle = '#dff4ff'; c.lineWidth = 2.2;
        if (c.roundRect) { c.beginPath(); c.roundRect(pos.x - 34, pos.y - 13, 68, 27, 9); c.fill(); c.stroke(); }
        else { c.fillRect(pos.x - 34, pos.y - 13, 68, 27); c.strokeRect(pos.x - 34, pos.y - 13, 68, 27); }
        c.fillStyle = '#fff'; c.font = '900 19px Fredoka, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('⚡▲▲', pos.x, pos.y + 1);
        c.textBaseline = 'alphabetic';
        c.restore();
      }
      // v2.7.59 item crates
      for (const cr of this.sledCrates || []) {
        if (!cr.active) continue;
        const pos = toScreen(cr.d, cr.lane);
        if (pos.y < -50 || pos.y > h + 40) continue;
        c.save(); c.translate(pos.x, pos.y); c.scale(ES, ES); c.translate(-pos.x, -pos.y);
        const bob = Math.sin(performance.now() / 240 + cr.d) * 3;
        const cy = pos.y - 20 + bob;
        c.fillStyle = 'rgba(255,120,220,0.35)';
        c.beginPath(); c.arc(pos.x, cy, 24, 0, 7); c.fill();
        const cg = c.createLinearGradient(0, cy - 16, 0, cy + 16);
        cg.addColorStop(0, '#ff8fd0'); cg.addColorStop(1, '#c2188f');
        c.fillStyle = cg; c.strokeStyle = '#fff'; c.lineWidth = 2.4;
        if (c.roundRect) { c.beginPath(); c.roundRect(pos.x - 16, cy - 16, 32, 32, 7); c.fill(); c.stroke(); }
        else { c.fillRect(pos.x - 16, cy - 16, 32, 32); c.strokeRect(pos.x - 16, cy - 16, 32, 32); }
        c.fillStyle = '#fff'; c.font = '900 22px Fredoka, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('?', pos.x, cy + 1);
        c.textBaseline = 'alphabetic';
        c.restore();
      }
      // v2.7.59 traps on the snow
      for (const t of this.sledTraps || []) {
        const pos = toScreen(t.d, t.lane);
        if (pos.y < -50 || pos.y > h + 40) continue;
        c.save(); c.translate(pos.x, pos.y); c.scale(ES, ES); c.translate(-pos.x, -pos.y);
        if (t.kind === 'ice') {
          c.fillStyle = 'rgba(150,220,255,0.75)';
          c.strokeStyle = '#5aa8dd'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(pos.x, pos.y + 8, 34, 13, 0, 0, 7); c.fill(); c.stroke();
          c.font = '17px sans-serif'; c.textAlign = 'center';
          c.fillText('🧊', pos.x, pos.y + 13);
        } else {
          c.font = '27px sans-serif'; c.textAlign = 'center';
          c.fillText('🍌', pos.x, pos.y + 12);
        }
        c.restore();
      }
      // obstacles (far to near)
      const obs = (this.sledObstacles || [])
        .filter((o) => Math.abs(o.d - dist) < 760) // v2.7.60 wider view
        .sort((a, b) => b.d - a.d);
      for (const o of obs) {
        const pos = toScreen(o.d, o.lane);
        if (pos.y < -70 || pos.y > h + 50) continue;
        c.save(); c.translate(pos.x, pos.y); c.scale(ES, ES); c.translate(-pos.x, -pos.y);
        c.fillStyle = 'rgba(90,120,160,0.32)';
        c.beginPath(); c.ellipse(pos.x + 3, pos.y + 14, 24, 7, 0, 0, 7); c.fill();
        if (o.kind === 'tree') {
          c.fillStyle = '#5a3c22'; c.fillRect(pos.x - 4, pos.y, 8, 16);
          for (const [ty, hw, hh] of [[-2, 26, 28], [-20, 19, 24], [-36, 12, 20]]) {
            c.fillStyle = '#1c6b38';
            c.beginPath(); c.moveTo(pos.x, pos.y + ty - hh); c.lineTo(pos.x - hw, pos.y + ty + 8);
            c.lineTo(pos.x + hw, pos.y + ty + 8); c.closePath(); c.fill();
            c.fillStyle = '#cfd8e4'; c.fillRect(pos.x - hw + 4, pos.y + ty + 4, hw * 2 - 8, 3); // v2.0.44 grey snow
          }
        } else if (o.kind === 'rock') {
          c.fillStyle = '#7d8894';
          c.beginPath();
          c.moveTo(pos.x - 24, pos.y + 14); c.lineTo(pos.x - 16, pos.y - 14);
          c.lineTo(pos.x + 4, pos.y - 22); c.lineTo(pos.x + 24, pos.y - 6);
          c.lineTo(pos.x + 20, pos.y + 14); c.closePath(); c.fill();
          c.fillStyle = '#9aa7b4';
          c.beginPath();
          c.moveTo(pos.x - 16, pos.y - 14); c.lineTo(pos.x + 4, pos.y - 22);
          c.lineTo(pos.x + 10, pos.y - 4); c.lineTo(pos.x - 6, pos.y); c.closePath(); c.fill();
          c.fillStyle = '#fff';
          c.beginPath(); c.ellipse(pos.x - 2, pos.y - 19, 13, 5, -0.2, 0, 7); c.fill();
        } else if (o.kind === 'snowman') {
          const ball = (x, y, r) => {
            c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
            c.strokeStyle = 'rgba(150,180,215,0.85)'; c.lineWidth = 1.8; c.stroke();
          };
          ball(pos.x, pos.y + 2, 19); ball(pos.x, pos.y - 22, 13); ball(pos.x, pos.y - 40, 9.5);
          c.fillStyle = '#26303a';
          c.beginPath(); c.arc(pos.x - 3.4, pos.y - 42, 1.7, 0, 7); c.arc(pos.x + 3.4, pos.y - 42, 1.7, 0, 7); c.fill();
          c.fillStyle = '#e67e22';
          c.beginPath(); c.moveTo(pos.x, pos.y - 39); c.lineTo(pos.x + 13, pos.y - 36); c.lineTo(pos.x, pos.y - 34);
          c.closePath(); c.fill();
          c.fillStyle = '#d9383a'; c.fillRect(pos.x - 10, pos.y - 33, 20, 6);
          c.strokeStyle = '#6e4a26'; c.lineWidth = 3; c.lineCap = 'round';
          c.beginPath(); c.moveTo(pos.x - 11, pos.y - 24); c.lineTo(pos.x - 26, pos.y - 36);
          c.moveTo(pos.x + 11, pos.y - 24); c.lineTo(pos.x + 26, pos.y - 34); c.stroke();
        } else { // log
          c.fillStyle = '#7a4a26';
          if (c.roundRect) { c.beginPath(); c.roundRect(pos.x - 30, pos.y - 6, 60, 20, 9); c.fill(); }
          else c.fillRect(pos.x - 30, pos.y - 6, 60, 20);
          c.fillStyle = '#d9b078';
          c.beginPath(); c.ellipse(pos.x - 28, pos.y + 4, 7, 10, 0, 0, 7); c.fill();
          c.beginPath(); c.ellipse(pos.x + 28, pos.y + 4, 7, 10, 0, 0, 7); c.fill();
          c.strokeStyle = '#a8763e'; c.lineWidth = 1.8;
          c.beginPath(); c.ellipse(pos.x - 28, pos.y + 4, 3.6, 5.5, 0, 0, 7); c.stroke();
          c.beginPath(); c.ellipse(pos.x + 28, pos.y + 4, 3.6, 5.5, 0, 0, 7); c.stroke();
          c.fillStyle = '#fff'; c.fillRect(pos.x - 30, pos.y - 10, 60, 6);
        }
        c.restore();
      }
      // v2.7.59 rivals (far to near, so nearer sleds overlap right)
      const rivals = (this.sledRivals || []).slice().sort((a, b) => b.dist - a.dist);
      // v2.7.61: while Nathaniel holds a snowball, the auto-aim
      // lock-on reticle pulses round the rival it will chase.
      const lockTarget = this.sledItem === 'snowball' ? this._sledAutoAimTarget() : null;
      for (const r of rivals) {
        const pos = toScreen(r.dist, r.lane);
        if (pos.y < -110 || pos.y > h + 80) continue;
        this._drawSledRival(c, pos.x, pos.y, r);
        if (lockTarget && r.id === lockTarget.id) {
          const pulse = 34 + Math.sin(performance.now() / 140) * 4;
          const ly = pos.y - (r.z || 0) - 8;
          c.strokeStyle = '#ff3355'; c.lineWidth = 3;
          c.beginPath(); c.arc(pos.x, ly, pulse, 0, 7); c.stroke();
          c.beginPath();
          for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
            c.moveTo(pos.x + dx * (pulse - 7), ly + dy * (pulse - 7));
            c.lineTo(pos.x + dx * (pulse + 8), ly + dy * (pulse + 8));
          }
          c.stroke();
          c.font = '17px sans-serif'; c.textAlign = 'center';
          c.fillText('🎯', pos.x + pulse * 0.72, ly - pulse * 0.72);
        }
      }
      // homing snowballs
      for (const pr of this.sledProjectiles || []) {
        const pos = toScreen(pr.d, pr.lane);
        if (pos.y < -60 || pos.y > h + 40) continue;
        if (pr.autoAim) { // v2.7.61 homing trail
          c.strokeStyle = 'rgba(255,51,85,0.55)'; c.lineWidth = 2.4;
          c.beginPath(); c.arc(pos.x, pos.y - 18, 17, 0, 7); c.stroke();
        }
        c.font = '26px sans-serif'; c.textAlign = 'center';
        c.fillText('☃️', pos.x, pos.y - 18);
        c.fillStyle = 'rgba(180,220,255,0.6)';
        c.beginPath(); c.arc(pos.x, pos.y - 8, 5, 0, 7); c.fill();
      }
      // Nathaniel on the sled
      const px = centreAt(dist) + (this.sledLane || 0) * halfW;
      const z = this.sledZ || 0;
      const tilt = Math.max(-0.4, Math.min(0.4, (this.sledVx || 0) * 0.22)) +
        (this.sledCrashT > 0 ? Math.sin(performance.now() / 60) * 0.3 : 0) +
        ((this.sledSpinT || 0) > 0 ? Math.sin(performance.now() / 55) * 0.85 : 0); // v2.7.59 trap spin
      c.fillStyle = 'rgba(90,120,160,' + Math.max(0.12, 0.38 - z / 420) + ')';
      c.beginPath(); c.ellipse(px + 3, playerY + 20, 27 - Math.min(11, z / 9), 7.5, 0, 0, 7); c.fill();
      c.save();
      c.translate(px, playerY - z);
      c.rotate(tilt);
      const sc = 0.88 + Math.min(0.18, z / 520); // v2.7.60 Nathaniel smaller on screen too
      c.scale(sc, sc);
      // sled runners + seat
      c.strokeStyle = '#8a5a2e'; c.lineWidth = 4.5; c.lineCap = 'round';
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(s * 17, 20); c.lineTo(s * 17, -14);
        c.quadraticCurveTo(s * 17, -25, s * 8, -26);
        c.stroke();
      }
      c.fillStyle = '#c0392b';
      if (c.roundRect) { c.beginPath(); c.roundRect(-21, -16, 42, 32, 7); c.fill(); }
      else c.fillRect(-21, -16, 42, 32);
      c.fillStyle = '#e8b34b';
      for (let i = -1; i <= 1; i++) c.fillRect(i * 13 - 4.5, -14, 9, 28);
      // legs in boots, red puffer, arms holding the rope
      c.strokeStyle = '#37474f'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(-8, 2); c.lineTo(-13, -16); c.moveTo(8, 2); c.lineTo(13, -16); c.stroke();
      c.fillStyle = '#26303a';
      c.fillRect(-19, -22, 11, 7); c.fillRect(8, -22, 11, 7);
      // v2.7.64: Nathaniel's REAL face/body from the game on the
      // sled — poster haircut and zigzag, no generic head/hat.
      drawGameFace(c, 'nathaniel', 0, -2, 1.02);
      // sled front board over the waist, so he sits IN the sled
      c.fillStyle = '#c0392b';
      if (c.roundRect) { c.beginPath(); c.roundRect(-21, 8, 42, 10, 5); c.fill(); }
      else c.fillRect(-21, 8, 42, 10);
      c.fillStyle = '#e8b34b';
      for (let i = -1; i <= 1; i++) c.fillRect(i * 13 - 4.5, 9, 9, 8);
      if ((this.sledShieldT || 0) > 0) { // v2.7.59 shield bubble
        c.strokeStyle = 'rgba(110,255,190,0.9)'; c.lineWidth = 3;
        c.fillStyle = 'rgba(110,255,190,0.14)';
        c.beginPath(); c.arc(0, -8, 38, 0, 7); c.fill(); c.stroke();
      }
      c.restore();
      // progress bar to the finish
      const prog = Math.min(1, dist / this.sledLength);
      c.fillStyle = 'rgba(20,40,70,0.55)';
      if (c.roundRect) { c.beginPath(); c.roundRect(18, h - 26, w - 36, 15, 7); c.fill(); }
      else c.fillRect(18, h - 26, w - 36, 15);
      c.fillStyle = '#5be37d';
      if (c.roundRect) { c.beginPath(); c.roundRect(20, h - 24, (w - 40) * prog, 11, 5); c.fill(); }
      else c.fillRect(20, h - 24, (w - 40) * prog, 11);
      c.font = '13px sans-serif'; c.textAlign = 'left';
      c.fillText('🛷', 16 + (w - 44) * prog, h - 30);
      c.textAlign = 'right';
      c.fillText('🏁', w - 14, h - 30);
      // v2.7.59 rival markers on the progress bar
      for (const r of this.sledRivals || []) {
        const rp = Math.min(1, Math.max(0, r.dist / this.sledLength));
        // v2.7.64 mini real face as the progress marker
        drawGameFace(c, r.id, 20 + (w - 40) * rp, h - 24, 0.42);
      }
      // live position, speed and item slot
      const place = this.sledPlace || 2;
      c.fillStyle = 'rgba(18,36,28,0.82)';
      if (c.roundRect) { c.beginPath(); c.roundRect(10, 42, 86, 40, 12); c.fill(); }
      else c.fillRect(10, 42, 86, 40);
      c.strokeStyle = place === 1 ? '#ffe866' : 'rgba(255,255,255,0.4)'; c.lineWidth = 2;
      if (c.roundRect) { c.beginPath(); c.roundRect(10, 42, 86, 40, 12); c.stroke(); }
      c.fillStyle = '#fff'; c.textAlign = 'center';
      c.font = '900 21px Fredoka, sans-serif';
      c.fillText(['🥇 1st', '🥈 2nd', '🥉 3rd'][place - 1] || '', 53, 66);
      c.font = '800 11px Nunito, sans-serif'; c.fillStyle = '#cfe8ff';
      c.fillText(Math.round((this.sledSpeed || 0) / 7) + ' km/h', 53, 79);
      if (this.sledItem) {
        c.fillStyle = 'rgba(18,36,28,0.82)';
        if (c.roundRect) { c.beginPath(); c.roundRect(w - 62, 42, 52, 52, 14); c.fill(); }
        else c.fillRect(w - 62, 42, 52, 52);
        c.strokeStyle = '#ffe866'; c.lineWidth = 2.4;
        if (c.roundRect) { c.beginPath(); c.roundRect(w - 62, 42, 52, 52, 14); c.stroke(); }
        c.font = '30px sans-serif'; c.textAlign = 'center';
        c.fillText(SLED_ITEMS[this.sledItem].icon, w - 36, 78);
      }
      if ((this.sledDriftCharge || 0) > 0) {
        c.font = '900 15px Fredoka, sans-serif'; c.textAlign = 'center';
        c.fillStyle = this.sledDriftCharge >= 2 ? '#ff9f43' : '#54c8ff';
        c.fillText('DRIFT… release!', w / 2, 58);
      }
      // countdown lights + rocket-start hint
      if ((this.sledCountdown || 0) > 0) {
        const n = Math.ceil(this.sledCountdown);
        c.fillStyle = 'rgba(10,24,18,0.45)'; c.fillRect(-8, 0, w + 16, h);
        for (let i = 0; i < 3; i++) {
          const on = n <= 3 - i;
          c.fillStyle = on ? (n === 1 ? '#5be37d' : '#ff5252') : 'rgba(255,255,255,0.25)';
          c.beginPath(); c.arc(w / 2 - 44 + i * 44, 92, 17, 0, 7); c.fill();
          c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke();
        }
        c.fillStyle = '#fff'; c.textAlign = 'center';
        c.font = '900 64px Fredoka, sans-serif';
        c.fillText(String(Math.max(1, n)), w / 2, 185);
        c.font = '800 15px Nunito, sans-serif'; c.fillStyle = '#ffe866';
        c.fillText(this.sledRocketArmed ? '🚀 ROCKET START READY!'
          : this.sledWheelspin ? '💨 Too early — wheels spinning!'
          : 'Tap 🔥 just before GO for a ROCKET START!', w / 2, 218);
        const names = (this.sledRivals || []).map((r) => r.name).join('  vs  ');
        c.font = '800 14px Nunito, sans-serif'; c.fillStyle = '#dff2ff';
        c.fillText('🛷 Nathaniel  vs  ' + names, w / 2, 244);
      }
      c.restore();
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

      if (this.currentId === 'egg_catch') {
        this._renderEggs(c, w, h); // v2.0.29
      } else if (this.currentId === 'sled_run') {
        this._renderSled(c, w, h); // v2.0.25
      } else if (this.currentId === 'euro_rain' || this.currentId === 'santa_sleigh') {
        const santa = this.currentId === 'santa_sleigh';
        if (santa) {
          // moon + Santa's sleigh crossing the sky (flips with
          // direction), presents spill from under it
          c.fillStyle = '#fff3c4';
          c.beginPath(); c.arc(w - 42, 44, 21, 0, Math.PI * 2); c.fill();
          c.fillStyle = 'rgba(255,243,196,0.25)';
          c.beginPath(); c.arc(w - 42, 44, 32, 0, Math.PI * 2); c.fill();
          c.save();
          c.translate(this.sleighX || w / 2, 34 + Math.sin(performance.now() / 420) * 4);
          if ((this.sleighDir || 1) < 0) c.scale(-1, 1);
          c.font = '34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('🦌🛷🎅', 0, 0);
          c.restore();
        }
        // Snowy ground
        c.fillStyle = '#e8f4ff';
        c.fillRect(0, h - 22, w, 22);

        // Falling coins & coal (Santa: presents, stars, gold)
        for (const d of this.drops) {
          c.save();
          if (santa && d.kind !== 'coal') {
            if (d.kind === 'gold5') {
              c.fillStyle = 'rgba(255,214,64,' + (0.35 + 0.2 * Math.sin(performance.now() / 125)) + ')';
              c.beginPath(); c.arc(d.x, d.y, 24, 0, Math.PI * 2); c.fill();
            }
            c.font = (d.kind === 'gold5' ? '30px' : '26px') + ' sans-serif';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(d.kind === 'gift1' ? '🎁' : d.kind === 'star2' ? '🌟' : '👑', d.x, d.y);
            c.fillStyle = '#ffe866';
            c.font = '900 11px Fredoka, sans-serif';
            c.fillText(d.kind === 'gift1' ? '€1' : d.kind === 'star2' ? '€2' : '€5', d.x, d.y + 20);
          } else if (d.kind === 'coal') {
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

        // Nathaniel's Golden Euro Jar — for Santa, the big red sack!
        const jy = h - 54;
        c.save();
        if (santa) {
          c.fillStyle = '#b91c2e';
          c.strokeStyle = '#ffe566';
          c.lineWidth = 3;
          c.beginPath(); c.roundRect(this.jarX - 36, jy - 16, 72, 44, 16); c.fill(); c.stroke();
          c.fillStyle = '#fff9db';
          c.beginPath(); c.roundRect(this.jarX - 40, jy - 26, 80, 13, 6); c.fill();
          c.fillStyle = '#fff9db';
          c.font = '800 13px Fredoka, sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('🎅 SACK', this.jarX, jy + 7);
        } else {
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
        }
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
