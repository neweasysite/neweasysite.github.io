// Nathaniel the Stalker — Christmas Euro Hunt (Core Engine, AI, Controls & Juice)
(function (global) {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // HUD & UI elements
  const hudEl = document.getElementById('hud');
  const touchEl = document.getElementById('touch-controls');
  const startScreen = document.getElementById('start-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const endScreen = document.getElementById('end-screen');

  const euroPillEl = document.getElementById('euro-pill');
  const euroCountEl = document.getElementById('euro-count');
  const comboBadgeEl = document.getElementById('combo-badge');
  const goalLabelEl = document.getElementById('goal-label');
  const goalFillEl = document.getElementById('goal-fill');
  const timerPillEl = document.getElementById('timer-pill');
  const timerTextEl = document.getElementById('timer-text');
  const stealthPillEl = document.getElementById('stealth-pill');
  const stealthIconEl = document.getElementById('stealth-icon');
  const stealthTextEl = document.getElementById('stealth-text');
  const toastEl = document.getElementById('toast-banner');

  const btnMute = document.getElementById('btn-mute');
  const btnPause = document.getElementById('btn-pause');
  const btnPlay = document.getElementById('btn-play');
  const btnResume = document.getElementById('btn-resume');
  const btnRestartPause = document.getElementById('btn-restart-pause');
  const btnMenuPause = document.getElementById('btn-menu-pause');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnMenuEnd = document.getElementById('btn-menu-end');

  const btnSneak = document.getElementById('btn-sneak');
  const sneakSubEl = document.getElementById('sneak-sub');
  const btnPounce = document.getElementById('btn-pounce');
  const pounceLabelEl = document.getElementById('pounce-label');
  const pounceSubEl = document.getElementById('pounce-sub');

  const joystickZone = document.getElementById('joystick-zone');
  const joystickKnob = document.getElementById('joystick-knob');

  const audio = new global.AudioManager();
  global.Characters.renderStartPortraits();

  const GOALS = [
    { euros: 5,  label: 'Candy Cane',       icon: '🍬' },
    { euros: 10, label: 'Lego Set',         icon: '🧱' },
    { euros: 15, label: 'Toy Train',        icon: '🚂' },
    { euros: 25, label: 'Christmas Legend', icon: '👑' },
  ];

  const DADDY_KURDE_LINES = [
    { text: 'Oh, kurde!',           voice: 'daddy_kurde1' },
    { text: 'Kurde, these lights!', voice: 'daddy_kurde2' },
    { text: 'Ah, kurde, my toe!',   voice: 'daddy_kurde3' },
    { text: 'Darn it!',             voice: 'daddy_darn' },
  ];

  // ==================== GAME STATE ====================
  let selectedDuration = 300; // 5 minutes default
  let gameState = 'menu'; // 'menu' | 'playing' | 'paused' | 'ended'
  let elapsed = 0;
  let timeLeft = 300;
  let euros = 0;
  let combo = 0;
  let bestCombo = 0;
  let totalPounces = 0;
  let unlockedGoalIdx = -1;
  let toastTimer = 0;
  let stepCooldown = 0;

  const earningsByNpc = { daddy: 0, anika: 0, cioci: 0, babci: 0 };

  // Camera
  const cam = { x: 400, y: 740, zoom: 1 };

  // Player — Nathaniel
  const player = {
    x: 370,
    y: 910,
    r: 16,
    facing: -Math.PI / 2,
    walkPhase: 0,
    sneakToggle: false,
    inShadow: false,
    hidden: false,
    hugTimer: 0,
    pounceTimer: 0,
    pounceDur: 0.34,
    pounceStartX: 0,
    pounceStartY: 0,
    pounceTargetX: 0,
    pounceTargetY: 0,
    bubbleText: '',
    bubbleTimer: 0,
    bubbleStyle: 'normal',
    invulnTimer: 0,
  };

  // Family NPCs
  let npcs = [];
  let particles = [];
  let floatingTexts = [];

  // Input state
  const keys = {};
  const joy = { active: false, pointerId: null, dx: 0, dy: 0, originX: 0, originY: 0 };

  function createNpcs() {
    return [
      {
        id: 'daddy',
        x: 1110, y: 715, r: 19,
        speed: 82,
        facing: Math.PI,
        walkPhase: 0,
        waypoints: [
          { x: 1110, y: 715 }, // Study tangled lights
          { x: 1065, y: 660 },
          { x: 890,  y: 740 },
          { x: 640,  y: 760 }, // Living room tree
          { x: 450,  y: 670 },
          { x: 1040, y: 310 }, // Hallway
          { x: 1150, y: 740 },
        ],
        wpIdx: 0,
        pauseTimer: 1.5,
        visionRange: 185,
        visionAngle: 0.72,
        visionColor: '255, 200, 95',
        canCurse: true,
        kurdeCooldown: 5.5, // First "Kurde!" arrives quickly so round starts with excitement!
        kurdeTimer: 0,
        kurdeMax: 5.8,
        stalkMeter: 0,
        pounceCooldown: 0,
        bubbleText: '',
        bubbleTimer: 0,
        bubbleStyle: 'normal',
      },
      {
        id: 'anika',
        x: 340, y: 375, r: 18,
        speed: 78,
        facing: 0,
        walkPhase: 0,
        waypoints: [
          { x: 340, y: 375 }, // Kitchen table
          { x: 520, y: 200 }, // Kitchen counter
          { x: 200, y: 170 },
          { x: 395, y: 450 }, // Doorway to living room
          { x: 400, y: 640 }, // Living room
          { x: 210, y: 730 }, // Fireplace
          { x: 395, y: 400 },
        ],
        wpIdx: 0,
        pauseTimer: 1.2,
        visionRange: 180,
        visionAngle: 0.72,
        visionColor: '255, 190, 145',
        canCurse: true,
        kurdeCooldown: 14,
        kurdeTimer: 0,
        kurdeMax: 5.8,
        stalkMeter: 0,
        pounceCooldown: 0,
        bubbleText: '',
        bubbleTimer: 0,
        bubbleStyle: 'normal',
      },
      {
        id: 'cioci',
        x: 960, y: 270, r: 18,
        speed: 92,
        facing: Math.PI / 2,
        walkPhase: 0,
        waypoints: [
          { x: 960,  y: 270 }, // Hallway
          { x: 1180, y: 310 },
          { x: 1060, y: 540 }, // Study entrance
          { x: 870,  y: 740 },
          { x: 520,  y: 740 }, // Living room
          { x: 640,  y: 270 }, // Kitchen doorway
          { x: 960,  y: 270 },
        ],
        wpIdx: 0,
        pauseTimer: 0.9,
        visionRange: 215,
        visionAngle: 0.88,
        visionColor: '110, 235, 200',
        canCurse: false, // Cioci NEVER curses!
        kurdeCooldown: 9999,
        kurdeTimer: 0,
        kurdeMax: 0,
        stalkMeter: 0,
        pounceCooldown: 0,
        spotCooldown: 0,
        bubbleText: '',
        bubbleTimer: 0,
        bubbleStyle: 'normal',
      },
      {
        id: 'babci',
        x: 495, y: 745, r: 18,
        speed: 62,
        facing: Math.PI,
        walkPhase: 0,
        waypoints: [
          { x: 495, y: 745 }, // Living room near tree
          { x: 255, y: 715 }, // Fireplace
          { x: 395, y: 575 },
          { x: 395, y: 380 }, // Kitchen
          { x: 505, y: 280 },
          { x: 395, y: 560 },
        ],
        wpIdx: 0,
        pauseTimer: 1.8,
        visionRange: 175,
        visionAngle: 0.78,
        visionColor: '255, 160, 210',
        canCurse: false, // Babci NEVER curses!
        kurdeCooldown: 9999,
        kurdeTimer: 0,
        kurdeMax: 0,
        stalkMeter: 0,
        pounceCooldown: 0,
        spotCooldown: 0,
        bubbleText: '',
        bubbleTimer: 0,
        bubbleStyle: 'normal',
      },
    ];
  }

  function resetRound() {
    timeLeft = selectedDuration;
    euros = 0;
    combo = 0;
    bestCombo = 0;
    totalPounces = 0;
    unlockedGoalIdx = -1;
    earningsByNpc.daddy = 0;
    earningsByNpc.anika = 0;
    earningsByNpc.cioci = 0;
    earningsByNpc.babci = 0;

    player.x = 370;
    player.y = 915; // Starts cozy & hidden behind the living room sofa!
    player.facing = -Math.PI / 2;
    player.walkPhase = 0;
    player.sneakToggle = false;
    player.hugTimer = 0;
    player.pounceTimer = 0;
    player.bubbleText = 'Shhh, sneaky time!';
    player.bubbleTimer = 2.6;
    player.bubbleStyle = 'normal';
    player.invulnTimer = 2.0;

    npcs = createNpcs();
    particles = [];
    floatingTexts = [];
    cam.x = player.x;
    cam.y = player.y - 80;

    updateSneakButtonUI();
    updateHudUI();
  }

  // ==================== UI HELPERS ====================
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    toastTimer = 2.8;
  }

  function updateSneakButtonUI() {
    btnSneak.classList.toggle('active', player.sneakToggle);
    btnSneak.setAttribute('aria-pressed', String(player.sneakToggle));
    sneakSubEl.textContent = player.sneakToggle ? 'ON' : 'OFF';
  }

  function updateHudUI() {
    euroCountEl.textContent = String(euros);
    if (combo >= 2) {
      comboBadgeEl.textContent = `x${combo}`;
      comboBadgeEl.classList.remove('hidden');
    } else {
      comboBadgeEl.classList.add('hidden');
    }

    // Goal progress bar
    const nextGoal = GOALS.find((g) => euros < g.euros) || GOALS[GOALS.length - 1];
    const prevThreshold = GOALS.filter((g) => g.euros < nextGoal.euros).pop()?.euros || 0;
    const pct = euros >= GOALS[GOALS.length - 1].euros
      ? 100
      : Math.max(0, Math.min(100, ((euros - prevThreshold) / (nextGoal.euros - prevThreshold)) * 100));
    goalLabelEl.textContent = euros >= GOALS[GOALS.length - 1].euros
      ? 'ALL GOALS! 👑'
      : `Next: €${nextGoal.euros} ${nextGoal.icon}`;
    goalFillEl.style.width = `${pct}%`;

    // Timer
    const sec = Math.max(0, Math.ceil(timeLeft));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    timerTextEl.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
    timerPillEl.classList.toggle('urgent', sec <= 30 && gameState === 'playing');

    // Stealth status pill
    stealthPillEl.classList.remove('hidden-state', 'visible', 'hugged');
    if (player.hugTimer > 0) {
      stealthPillEl.classList.add('hugged');
      stealthIconEl.textContent = '🤗';
      stealthTextEl.textContent = 'HUGGED!';
    } else if (player.hidden) {
      stealthPillEl.classList.add('hidden-state');
      stealthIconEl.textContent = '🌙';
      stealthTextEl.textContent = 'HIDDEN';
    } else {
      stealthPillEl.classList.add('visible');
      stealthIconEl.textContent = '👀';
      stealthTextEl.textContent = 'VISIBLE';
    }
  }

  function setScreen(state) {
    gameState = state;
    startScreen.classList.toggle('hidden', state !== 'menu');
    pauseScreen.classList.toggle('hidden', state !== 'paused');
    endScreen.classList.toggle('hidden', state !== 'ended');
    hudEl.classList.toggle('hidden', state === 'menu');
    touchEl.classList.toggle('hidden', state !== 'playing');
  }

  function finishRound() {
    setScreen('ended');
    audio.sfxFanfare();

    // Stars & rank
    let stars = 1;
    let rank = 'Sneaky Sprout!';
    if (euros >= 25) { stars = 5; rank = 'Christmas Euro Legend!'; }
    else if (euros >= 15) { stars = 4; rank = 'Master Stalker!'; }
    else if (euros >= 10) { stars = 3; rank = 'Shadow Ninja!'; }
    else if (euros >= 5)  { stars = 2; rank = 'Clever Elf!'; }

    document.getElementById('end-rank-title').textContent = rank;
    document.getElementById('end-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(5 - stars);
    document.getElementById('end-total-euros').textContent = String(euros);
    document.getElementById('end-meta').textContent = `Best Combo: x${Math.max(1, bestCombo)} • Pounces: ${totalPounces}`;

    const rewardsEl = document.getElementById('end-rewards');
    rewardsEl.innerHTML = '';
    for (const g of GOALS) {
      const chip = document.createElement('span');
      chip.className = 'reward-chip' + (euros >= g.euros ? ' unlocked' : '');
      chip.textContent = `${g.icon} €${g.euros} ${g.label}`;
      rewardsEl.appendChild(chip);
    }

    document.getElementById('bd-daddy').textContent = `€${earningsByNpc.daddy}`;
    document.getElementById('bd-anika').textContent = `€${earningsByNpc.anika}`;
    document.getElementById('bd-cioci').textContent = `€${earningsByNpc.cioci}`;
    document.getElementById('bd-babci').textContent = `€${earningsByNpc.babci}`;

    // Celebration confetti!
    for (let i = 0; i < 50; i++) {
      particles.push({
        type: 'confetti',
        x: cam.x + (Math.random() - 0.5) * 500,
        y: cam.y - 220 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * 140,
        vy: 50 + Math.random() * 120,
        color: ['#ffd24d', '#ff4d4d', '#32b86d', '#54a0ff', '#ffffff'][i % 5],
        life: 3.5 + Math.random() * 2,
        maxLife: 5.5,
        size: 5 + Math.random() * 5,
      });
    }
  }

  // ==================== POUNCE LOGIC ====================
  function findPounceTarget() {
    let best = null;
    let bestScore = -1;
    const maxDist = 175;

    for (const npc of npcs) {
      if (npc.pounceCooldown > 0) continue;
      const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
      if (dist > maxDist) continue;
      if (!global.GameMap.hasLineOfSight(player.x, player.y, npc.x, npc.y)) continue;

      const isKurde = npc.kurdeTimer > 0;
      const isStalkReady = npc.stalkMeter >= 0.99;
      if (!isKurde && !isStalkReady) continue;

      const score = (isKurde ? 200 : 100) - dist * 0.2;
      if (score > bestScore) {
        bestScore = score;
        best = { npc, isKurde };
      }
    }
    return best;
  }

  function triggerPounce() {
    if (gameState !== 'playing' || player.pounceTimer > 0 || player.hugTimer > 0) return;
    audio.unlock();

    const target = findPounceTarget();
    if (!target) {
      // Tiny playful hop even if nobody is in range
      audio.sfxPounce();
      player.pounceTimer = 0.22;
      player.pounceDur = 0.22;
      player.pounceStartX = player.x;
      player.pounceStartY = player.y;
      player.pounceTargetX = player.x + Math.cos(player.facing) * 28;
      player.pounceTargetY = player.y + Math.sin(player.facing) * 28;
      return;
    }

    const { npc, isKurde } = target;
    const fastBonus = isKurde && (npc.kurdeMax - npc.kurdeTimer) <= 2.6;
    const reward = fastBonus ? 2 : 1;

    // Leap toward the target!
    const angle = Math.atan2(npc.y - player.y, npc.x - player.x);
    player.facing = angle;
    player.pounceTimer = player.pounceDur;
    player.pounceStartX = player.x;
    player.pounceStartY = player.y;
    const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
    const hopDist = Math.max(0, dist - 42);
    player.pounceTargetX = player.x + Math.cos(angle) * hopDist;
    player.pounceTargetY = player.y + Math.sin(angle) * hopDist;
    player.invulnTimer = 2.6;

    // Update stats
    euros += reward;
    combo += 1;
    if (combo > bestCombo) bestCombo = combo;
    totalPounces += 1;
    earningsByNpc[npc.id] += reward;

    // Check goal milestones
    for (let i = unlockedGoalIdx + 1; i < GOALS.length; i++) {
      if (euros >= GOALS[i].euros) {
        unlockedGoalIdx = i;
        showToast(`${GOALS[i].icon} €${GOALS[i].euros} Goal: ${GOALS[i].label}!`);
      }
    }

    // Reset NPC window & give cooldown
    npc.kurdeTimer = 0;
    npc.stalkMeter = 0;
    npc.pounceCooldown = 6.5;
    npc.pauseTimer = 2.2;
    npc.facing = angle + Math.PI; // Turn toward Nathaniel laughing!

    // Nathaniel shouts!
    if (npc.id === 'cioci') {
      player.bubbleText = 'Boo! Give me one euro!';
      audio.speak('nath_boo', true);
    } else if (npc.id === 'babci') {
      player.bubbleText = 'Babci! Give me one euro!';
      audio.speak('nath_babci', true);
    } else {
      player.bubbleText = 'Give me one euro!';
      audio.speak('nath_euro', true);
    }
    player.bubbleTimer = 2.6;
    player.bubbleStyle = 'euro';

    // Family member laughs and pays!
    const replies = {
      daddy: { text: "Alright, alright, here's one euro!", voice: 'daddy_pay' },
      anika: { text: "Okay, sneaky boy, here's one euro!", voice: 'anika_pay' },
      cioci: { text: "Haha, okay, here's one euro!", voice: 'cioci_pay' },
      babci: { text: "Oh my little rascal, don't tell Daddy!", voice: 'babci_pay' },
    };
    const rep = replies[npc.id];
    npc.bubbleText = rep.text;
    npc.bubbleTimer = 3.2;
    npc.bubbleStyle = 'normal';
    setTimeout(() => {
      if (gameState === 'playing') audio.speak(rep.voice, false);
    }, 950);

    // Juice: SFX, golden coin burst, floating text, HUD pop
    audio.sfxPounce();
    setTimeout(() => audio.sfxCoin(fastBonus), 120);

    euroPillEl.classList.remove('pop');
    void euroPillEl.offsetWidth;
    euroPillEl.classList.add('pop');

    floatingTexts.push({
      x: npc.x,
      y: npc.y - 36,
      text: fastBonus ? '+€2 FAST BONUS!' : '+€1',
      color: fastBonus ? '#ffe866' : '#ffd24d',
      life: 1.5,
      maxLife: 1.5,
    });

    for (let i = 0; i < (fastBonus ? 18 : 12); i++) {
      const a = (i / (fastBonus ? 18 : 12)) * Math.PI * 2;
      const spd = 65 + Math.random() * 85;
      particles.push({
        type: i < reward * 2 ? 'coin' : 'spark',
        x: npc.x,
        y: npc.y - 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        color: i % 2 === 0 ? '#ffe46b' : '#fff9db',
        life: 0.9 + Math.random() * 0.4,
        maxLife: 1.3,
        size: i < reward * 2 ? 9 : 4.5,
      });
    }

    updateHudUI();
  }

  function triggerKurdeEvent(npc, forcedLineIndex) {
    const line = npc.id === 'anika'
      ? { text: 'Oh, kurde, the cookies!', voice: 'anika_kurde' }
      : DADDY_KURDE_LINES[
          typeof forcedLineIndex === 'number'
            ? forcedLineIndex % DADDY_KURDE_LINES.length
            : Math.floor(Math.random() * DADDY_KURDE_LINES.length)
        ];

    npc.kurdeTimer = npc.kurdeMax;
    npc.pauseTimer = npc.kurdeMax;
    npc.bubbleText = line.text;
    npc.bubbleTimer = npc.kurdeMax;
    npc.bubbleStyle = 'kurde';

    audio.sfxKurdeAlert();
    audio.speak(line.voice, false);
  }

  // ==================== UPDATE LOOP ====================
  function update(dt) {
    elapsed += dt;

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.add('hidden');
    }

    // Even in menu, keep NPCs strolling & lights twinkling for a living background!
    if (gameState === 'paused') return;

    if (gameState === 'playing') {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        updateHudUI();
        finishRound();
        return;
      }
    }

    // Update Player
    if (gameState === 'playing') {
      if (player.bubbleTimer > 0) player.bubbleTimer -= dt;
      if (player.invulnTimer > 0) player.invulnTimer -= dt;
      if (player.hugTimer > 0) player.hugTimer -= dt;

      if (player.pounceTimer > 0) {
        player.pounceTimer = Math.max(0, player.pounceTimer - dt);
        const t = 1 - (player.pounceTimer / player.pounceDur);
        const nx = player.pounceStartX + (player.pounceTargetX - player.pounceStartX) * t;
        const ny = player.pounceStartY + (player.pounceTargetY - player.pounceStartY) * t;
        const resolved = global.GameMap.resolveMovement(player.x, player.y, nx - player.x, ny - player.y, player.r);
        player.x = resolved.x;
        player.y = resolved.y;
      } else {
        // Movement input (Keyboard + Virtual Joystick)
        let mx = 0;
        let my = 0;
        if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
        if (keys['ArrowUp'] || keys['KeyW']) my -= 1;
        if (keys['ArrowDown'] || keys['KeyS']) my += 1;

        if (joy.active) {
          mx = joy.dx;
          my = joy.dy;
        }

        const mag = Math.hypot(mx, my);
        const sneaking = player.sneakToggle || !!keys['ShiftLeft'] || !!keys['ShiftRight'];

        if (mag > 0.08) {
          const normX = mx / Math.max(1, mag);
          const normY = my / Math.max(1, mag);
          const baseSpeed = player.hugTimer > 0 ? 75 : (sneaking ? 132 : 205);
          const res = global.GameMap.resolveMovement(
            player.x, player.y,
            normX * baseSpeed * dt,
            normY * baseSpeed * dt,
            player.r
          );
          player.x = res.x;
          player.y = res.y;
          player.facing = Math.atan2(normY, normX);
          player.walkPhase += dt * (sneaking ? 8 : 13);

          stepCooldown -= dt;
          if (stepCooldown <= 0) {
            audio.sfxStep(sneaking);
            stepCooldown = sneaking ? 0.38 : 0.26;
          }
        }
      }

      // Shadow & stealth state
      const sneaking = player.sneakToggle || !!keys['ShiftLeft'] || !!keys['ShiftRight'];
      player.inShadow = global.GameMap.isPointInShadow(player.x, player.y);
      player.hidden = (player.inShadow || sneaking) && player.pounceTimer <= 0 && player.hugTimer <= 0;
    }

    // Update NPCs
    for (const npc of npcs) {
      if (npc.bubbleTimer > 0) npc.bubbleTimer -= dt;
      if (npc.pounceCooldown > 0) npc.pounceCooldown -= dt;
      if (npc.spotCooldown > 0) npc.spotCooldown -= dt;

      // Active Kurde timer
      if (npc.kurdeTimer > 0) {
        npc.kurdeTimer -= dt;
        if (npc.kurdeTimer <= 0) {
          npc.kurdeTimer = 0;
          npc.kurdeCooldown = npc.id === 'daddy' ? (9 + Math.random() * 5) : (16 + Math.random() * 7);
        }
      } else if (gameState === 'playing' && npc.canCurse && npc.pounceCooldown <= 0) {
        npc.kurdeCooldown -= dt;
        if (npc.kurdeCooldown <= 0) {
          triggerKurdeEvent(npc);
        }
      }

      // Patrol movement
      if (npc.pauseTimer > 0) {
        npc.pauseTimer -= dt;
      } else {
        const wp = npc.waypoints[npc.wpIdx];
        const dx = wp.x - npc.x;
        const dy = wp.y - npc.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 14) {
          npc.wpIdx = (npc.wpIdx + 1) % npc.waypoints.length;
          npc.pauseTimer = 0.9 + Math.random() * 1.4;
        } else {
          const vx = (dx / dist) * npc.speed * dt;
          const vy = (dy / dist) * npc.speed * dt;
          const res = global.GameMap.resolveMovement(npc.x, npc.y, vx, vy, npc.r);
          npc.x = res.x;
          npc.y = res.y;
          npc.facing = Math.atan2(dy, dx);
          npc.walkPhase += dt * 7.5;
        }
      }

      if (gameState !== 'playing') continue;

      // Stalk Meter buildup when Nathaniel is HIDDEN nearby!
      const distToPlayer = Math.hypot(player.x - npc.x, player.y - npc.y);
      const hasLOS = global.GameMap.hasLineOfSight(npc.x, npc.y, player.x, player.y);

      if (npc.pounceCooldown <= 0 && player.hidden && distToPlayer < 235 && hasLOS) {
        const rate = npc.id === 'babci' ? 0.52 : 0.45;
        npc.stalkMeter = Math.min(1, npc.stalkMeter + dt * rate);
      } else if (npc.stalkMeter > 0 && distToPlayer > 270) {
        npc.stalkMeter = Math.max(0, npc.stalkMeter - dt * 0.25);
      }

      // Vision cone spotting for Cioci & Babci when Nathaniel is VISIBLE in the light!
      if ((npc.id === 'cioci' || npc.id === 'babci') && !player.hidden && player.invulnTimer <= 0 && npc.spotCooldown <= 0) {
        if (distToPlayer < npc.visionRange && hasLOS) {
          const angToPlayer = Math.atan2(player.y - npc.y, player.x - npc.x);
          let diff = angToPlayer - npc.facing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;

          if (Math.abs(diff) < npc.visionAngle * 0.55) {
            npc.spotCooldown = 4.5;
            npc.pauseTimer = 1.6;
            npc.facing = angToPlayer;
            player.invulnTimer = 3.0;

            if (npc.id === 'cioci') {
              // Cioci playfully catches Nathaniel!
              combo = 0;
              npc.bubbleText = 'Aha! Caught you, little stalker!';
              npc.bubbleTimer = 3.0;
              npc.bubbleStyle = 'normal';
              audio.sfxCaught();
              audio.speak('cioci_caught', false);
              // Gentle funny nudge back
              const nudge = global.GameMap.resolveMovement(
                player.x, player.y,
                Math.cos(angToPlayer) * 58,
                Math.sin(angToPlayer) * 58,
                player.r
              );
              player.x = nudge.x;
              player.y = nudge.y;
              floatingTexts.push({
                x: player.x, y: player.y - 34,
                text: 'Caught! Combo Reset',
                color: '#9bf6df', life: 1.5, maxLife: 1.5,
              });
            } else if (npc.id === 'babci') {
              // Babci gives a warm slowing hug & cookies!
              player.hugTimer = 2.1;
              npc.bubbleText = 'Come give Babci a big hug!';
              npc.bubbleTimer = 3.0;
              npc.bubbleStyle = 'normal';
              audio.sfxHug();
              audio.speak('babci_hug', false);
              for (let i = 0; i < 8; i++) {
                particles.push({
                  type: 'heart',
                  x: player.x + (Math.random() - 0.5) * 32,
                  y: player.y - 10,
                  vx: (Math.random() - 0.5) * 30,
                  vy: -40 - Math.random() * 40,
                  color: '#ff7eb6',
                  life: 1.4,
                  maxLife: 1.4,
                  size: 13,
                });
              }
            }
          }
        }
      }
    }

    // Update Particles & Floating Texts
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'coin' || p.type === 'spark') p.vy += 150 * dt;
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.life -= dt;
      ft.y -= 34 * dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    // Update Pounce Button Readiness
    if (gameState === 'playing') {
      const target = findPounceTarget();
      if (target) {
        const fastBonus = target.isKurde && (target.npc.kurdeMax - target.npc.kurdeTimer) <= 2.6;
        btnPounce.classList.add('ready');
        pounceLabelEl.textContent = 'POUNCE!';
        pounceSubEl.textContent = fastBonus ? 'BONUS €2!' : '€1';
      } else {
        btnPounce.classList.remove('ready');
        pounceLabelEl.textContent = 'POUNCE!';
        pounceSubEl.textContent = '€1';
      }
      updateHudUI();
    }

    // Smooth camera tracking
    const targetCamX = gameState === 'menu' ? 560 + Math.sin(elapsed * 0.25) * 140 : player.x;
    const targetCamY = gameState === 'menu' ? 620 + Math.cos(elapsed * 0.2) * 80 : player.y;
    cam.x += (targetCamX - cam.x) * Math.min(1, dt * 6);
    cam.y += (targetCamY - cam.y) * Math.min(1, dt * 6);
  }

  // ==================== RENDER LOOP ====================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Responsive zoom: portrait phone sees ~480px wide world; desktop sees ~1050px wide world
    if (w < 600) {
      cam.zoom = Math.max(0.76, Math.min(0.95, w / 460));
    } else {
      cam.zoom = Math.max(0.92, Math.min(1.12, w / 1180));
    }
  }

  function render(dt) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    ctx.clearRect(0, 0, vw, vh);

    // Clamp camera to world bounds
    const halfW = (vw / cam.zoom) / 2;
    const halfH = (vh / cam.zoom) / 2;
    const cx = Math.max(halfW, Math.min(global.GameMap.WORLD_W - halfW, cam.x));
    const cy = Math.max(halfH, Math.min(global.GameMap.WORLD_H - halfH, cam.y));

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cx, -cy);

    // 1. House floor, shadow zones, walls & furniture
    global.GameMap.drawHouseFloorAndProps(ctx, elapsed, dt);

    // 2. NPC Vision Cones on the floor
    for (const npc of npcs) {
      drawVisionCone(ctx, npc);
    }

    // 3. Stalk Meter Rings & Kurde Countdown Rings under NPCs
    const readyTarget = gameState === 'playing' ? findPounceTarget() : null;
    for (const npc of npcs) {
      drawNpcRings(ctx, npc, readyTarget && readyTarget.npc === npc);
    }

    // 4. Depth-sorted characters (Nathaniel + Family)
    const entities = [
      { kind: 'player', y: player.y },
      ...npcs.map((n) => ({ kind: 'npc', npc: n, y: n.y })),
    ].sort((a, b) => a.y - b.y);

    for (const ent of entities) {
      if (ent.kind === 'player') {
        const pounceArc = player.pounceTimer > 0 ? 1 - (player.pounceTimer / player.pounceDur) : 0;
        const sneaking = player.sneakToggle || !!keys['ShiftLeft'] || !!keys['ShiftRight'];
        global.Characters.drawCharacterSprite(ctx, 'nathaniel', player.x, player.y, {
          facing: player.facing,
          walkPhase: player.walkPhase,
          hidden: player.hidden,
          sneaking,
          pouncing: player.pounceTimer > 0,
          pounceArc,
          time: elapsed,
        });
        const badge = player.hidden
          ? { text: '🌙 HIDDEN', bg: 'rgba(26, 56, 118, 0.92)', border: '#8ec0ff' }
          : null;
        global.Characters.drawNameTag(ctx, 'nathaniel', player.x, player.y, badge);
      } else {
        const n = ent.npc;
        global.Characters.drawCharacterSprite(ctx, n.id, n.x, n.y, {
          facing: n.facing,
          walkPhase: n.walkPhase,
          kurdeActive: n.kurdeTimer > 0,
          time: elapsed,
        });
        const extra = n.kurdeTimer > 0
          ? { text: '! KURDE !', bg: '#d9383a', border: '#ffe566' }
          : n.stalkMeter >= 0.99
            ? { text: '💶 POUNCE!', bg: '#d98a00', border: '#fff2a6' }
            : null;
        global.Characters.drawNameTag(ctx, n.id, n.x, n.y, extra);
      }
    }

    // 5. Warm glowing fireplace / tree / lamp lighting
    global.GameMap.drawWarmLighting(ctx, elapsed);

    // 6. Particles (flying coins, sparks, hearts, confetti)
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      if (p.type === 'coin') {
        ctx.fillStyle = '#ffd24d';
        ctx.strokeStyle = '#9e5d00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#663800';
        ctx.font = '900 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('€', p.x, p.y + 0.5);
      } else if (p.type === 'heart') {
        ctx.font = `${p.size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('❤️', p.x, p.y);
      } else if (p.type === 'confetti') {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Comic Speech Bubbles (always on top of lighting!)
    if (player.bubbleTimer > 0 && gameState === 'playing') {
      global.Characters.drawSpeechBubble(ctx, player.bubbleText, player.x, player.y, player.bubbleStyle);
    }
    for (const n of npcs) {
      if (n.bubbleTimer > 0) {
        global.Characters.drawSpeechBubble(ctx, n.bubbleText, n.x, n.y, n.bubbleStyle);
      }
    }

    // 8. Floating "+€1" / "+€2 FAST BONUS!" popups
    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.font = '900 20px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#3b1d00';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();

    // 9. Screen-space Off-screen "! KURDE !" Directional Arrow
    if (gameState === 'playing') {
      drawOffscreenKurdeIndicators(ctx, cx, cy, vw, vh);
    }
  }

  function drawVisionCone(ctx, npc) {
    ctx.save();
    ctx.translate(npc.x, npc.y + 6);
    const halfAng = npc.visionAngle * 0.55;
    const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, npc.visionRange);
    grad.addColorStop(0, `rgba(${npc.visionColor}, 0.28)`);
    grad.addColorStop(1, `rgba(${npc.visionColor}, 0.02)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, npc.visionRange, npc.facing - halfAng, npc.facing + halfAng);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(${npc.visionColor}, 0.34)`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawNpcRings(ctx, npc, isPounceReady) {
    // Active Kurde countdown ring
    if (npc.kurdeTimer > 0) {
      const frac = Math.max(0, npc.kurdeTimer / npc.kurdeMax);
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 56, 58, 0.35)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(npc.x, npc.y + 12, 34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffcf4a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(npc.x, npc.y + 12, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
      ctx.restore();
    } else if (npc.stalkMeter > 0.02) {
      // Stalk buildup ring
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 188, 255, 0.28)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(npc.x, npc.y + 12, 30, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = npc.stalkMeter >= 0.99 ? '#ffe052' : '#69b3ff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(npc.x, npc.y + 12, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * npc.stalkMeter);
      ctx.stroke();
      ctx.restore();
    }

    if (isPounceReady) {
      const pulse = 38 + Math.sin(elapsed * 10) * 5;
      ctx.save();
      ctx.strokeStyle = '#ffe866';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(npc.x, npc.y + 12, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawOffscreenKurdeIndicators(ctx, cx, cy, vw, vh) {
    for (const npc of npcs) {
      if (npc.kurdeTimer <= 0) continue;
      const sx = (npc.x - cx) * cam.zoom + vw / 2;
      const sy = (npc.y - cy) * cam.zoom + vh / 2;

      const margin = 48;
      if (sx > margin && sx < vw - margin && sy > 90 && sy < vh - 140) continue;

      const ang = Math.atan2(sy - vh / 2, sx - vw / 2);
      const ix = Math.max(76, Math.min(vw - 76, vw / 2 + Math.cos(ang) * (vw / 2 - 68)));
      const iy = Math.max(108, Math.min(vh - 160, vh / 2 + Math.sin(ang) * (vh / 2 - 110)));

      ctx.save();
      const pulse = 1 + Math.sin(elapsed * 12) * 0.06;
      ctx.translate(ix, iy);
      ctx.scale(pulse, pulse);

      ctx.fillStyle = '#d9383a';
      ctx.strokeStyle = '#ffe566';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-64, -18, 128, 36, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 13px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = npc.id === 'daddy' ? '! KURDE ! Daddy' : '! KURDE ! Anika';
      ctx.fillText(label, 0, 0.5);
      ctx.restore();
    }
  }

  // ==================== INPUT HANDLERS ====================
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (gameState === 'playing') {
      if (e.code === 'Space' || e.code === 'KeyE') {
        e.preventDefault();
        triggerPounce();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        setScreen('paused');
      }
    } else if (gameState === 'paused' && (e.code === 'Escape' || e.code === 'KeyP')) {
      setScreen('playing');
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Virtual Joystick (multi-touch safe Pointer Events)
  const MAX_JOY_RADIUS = 38;
  joystickZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    const rect = joystickZone.getBoundingClientRect();
    joy.active = true;
    joy.pointerId = e.pointerId;
    joy.originX = rect.left + rect.width / 2;
    joy.originY = rect.top + rect.height / 2;
    joystickZone.setPointerCapture(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  });

  joystickZone.addEventListener('pointermove', (e) => {
    if (!joy.active || e.pointerId !== joy.pointerId) return;
    e.preventDefault();
    updateJoystick(e.clientX, e.clientY);
  });

  function endJoystick(e) {
    if (!joy.active || e.pointerId !== joy.pointerId) return;
    joy.active = false;
    joy.pointerId = null;
    joy.dx = 0;
    joy.dy = 0;
    joystickKnob.style.transform = 'translate(0px, 0px)';
  }
  joystickZone.addEventListener('pointerup', endJoystick);
  joystickZone.addEventListener('pointercancel', endJoystick);

  function updateJoystick(cx, cy) {
    const dx = cx - joy.originX;
    const dy = cy - joy.originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(MAX_JOY_RADIUS, dist);
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    joystickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
    joy.dx = dist > 6 ? (kx / MAX_JOY_RADIUS) : 0;
    joy.dy = dist > 6 ? (ky / MAX_JOY_RADIUS) : 0;
  }

  // Touch Action Buttons
  btnSneak.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    player.sneakToggle = !player.sneakToggle;
    updateSneakButtonUI();
    if (player.sneakToggle) audio.speak('nath_sneaky', false);
  });

  btnPounce.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerPounce();
  });

  // UI Buttons
  document.querySelectorAll('.dur-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dur-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedDuration = Number(btn.getAttribute('data-seconds')) || 300;
    });
  });

  btnPlay.addEventListener('click', () => {
    audio.unlock();
    resetRound();
    setScreen('playing');
    audio.startMusic();
    audio.speak('nath_sneaky', false);
  });

  btnMute.addEventListener('click', () => {
    audio.unlock();
    const m = audio.toggleMute();
    btnMute.textContent = m ? '🔇' : '🔊';
  });

  btnPause.addEventListener('click', () => {
    if (gameState === 'playing') setScreen('paused');
  });

  btnResume.addEventListener('click', () => {
    audio.unlock();
    setScreen('playing');
  });

  btnRestartPause.addEventListener('click', () => {
    audio.unlock();
    resetRound();
    setScreen('playing');
  });

  btnMenuPause.addEventListener('click', () => {
    audio.stopMusic();
    setScreen('menu');
  });

  btnPlayAgain.addEventListener('click', () => {
    audio.unlock();
    resetRound();
    setScreen('playing');
    audio.startMusic();
  });

  btnMenuEnd.addEventListener('click', () => {
    audio.stopMusic();
    setScreen('menu');
  });

  // ==================== MAIN LOOP & DEBUG HOOK ====================
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  npcs = createNpcs();

  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Clean debug/verification hook for automated QA
  global.__NATHANIEL_DEBUG__ = {
    getState: () => ({
      gameState,
      euros,
      timeLeft,
      combo,
      totalPounces,
      player: { x: player.x, y: player.y, hidden: player.hidden, inShadow: player.inShadow },
      npcs: npcs.map((n) => ({
        id: n.id, x: n.x, y: n.y, kurdeTimer: n.kurdeTimer, stalkMeter: n.stalkMeter, bubbleText: n.bubbleText
      })),
      earningsByNpc: { ...earningsByNpc },
    }),
    movePlayer: (x, y) => {
      player.x = x;
      player.y = y;
      cam.x = x;
      cam.y = y;
    },
    positionNpc: (id, x, y) => {
      const n = npcs.find((it) => it.id === id);
      if (n) { n.x = x; n.y = y; n.pauseTimer = 5; }
    },
    triggerDaddyKurde: (lineIdx = 1) => {
      const d = npcs.find((it) => it.id === 'daddy');
      if (d) triggerKurdeEvent(d, lineIdx);
    },
    triggerPounce,
    finishRoundNow: () => {
      timeLeft = 0;
      finishRound();
    },
  };
})(window);
