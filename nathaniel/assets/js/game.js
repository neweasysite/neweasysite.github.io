// Nathaniel the Stalker v1.2.0 — 4-Direction Sprites, Strict Back-Only BOO!, Living Multi-Room House
(function (global) {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // HUD & UI
  const hudEl = document.getElementById('hud');
  const touchEl = document.getElementById('touch-controls');
  const startScreen = document.getElementById('start-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const endScreen = document.getElementById('end-screen');
  const creditsPopup = document.getElementById('credits-popup'); // v2.0.18 modal credits over the end screen
  const btnCreditsGotIt = document.getElementById('btn-credits-gotit');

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
  const btnFullscreenPause = document.getElementById('btn-fullscreen-pause'); // v2.0.23
  const btnFullscreenMenu = document.getElementById('btn-fullscreen-menu');   // v2.0.23
  const btnFinishPause = document.getElementById('btn-finish-pause');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnMenuEnd = document.getElementById('btn-menu-end');

  const btnPrank = document.getElementById('btn-prank');
  const prankIconEl = document.getElementById('prank-icon');
  const prankTextEl = document.getElementById('prank-text');
  const btnTiptoe = document.getElementById('btn-tiptoe');
  const tiptoeSubEl = document.getElementById('tiptoe-sub');
  const btnHide = document.getElementById('btn-hide');
  const hideEmojiEl = document.getElementById('hide-emoji');
  const hideLabelEl = document.getElementById('hide-label');
  const hideSubEl = document.getElementById('hide-sub');

  const btnPounce = document.getElementById('btn-pounce');
  const pounceLabelEl = document.getElementById('pounce-label');
  const pounceSubEl = document.getElementById('pounce-sub');

  const joystickZone = document.getElementById('joystick-zone');
  const joystickKnob = document.getElementById('joystick-knob');

  const audio = new global.AudioManager();
  const miniGames = new global.MiniGameManager(audio, (bonusEuros, gameId, completed) => {
    miniGameActive = false;
    const isTvGame = ['brick_racer', 'brick_tetris', 'pixel_snake', 'brick_breakout', 'space_shooter'].includes(gameId);
    const actualBonus = (isTvGame && tvRewardCooldown > 0) ? 0 : bonusEuros;
    if (isTvGame && actualBonus > 0) tvRewardCooldown = 25;
    if (actualBonus > 0) {
      euros += actualBonus;
      bonusEuros = actualBonus;
      audio.sfxCoin(true);
      showToast(`🎉 +€${bonusEuros} Bonus Euros!`);
    }
    if (gameId === 'gift_rush' && completed) {
      bonusChampion = true;
    }
    updateHudUI();
    // v2.0.20: if a big jump crossed more than one threshold, the next
    // bonus is still owed (normal play: cap €10 < 20-euro spacing, so a
    // bonus alone can never chain into the next game).
    checkMiniGameUnlocks();
  });
  // ===== v2.0.0: Winter Yard, house pets, kurde lock =====
  const yard = new global.WinterYard(audio);
  // v2.0.21: field stalls spend real round euros; the mushroom patch
  // pays €2 back in (and can cross a mini-game threshold like any gain).
  yard.onSpendEuros = (cost) => {
    if (euros < cost) return false;
    euros -= cost;
    updateHudUI();
    return true;
  };
  yard.onGainEuros = (amount) => {
    euros += amount;
    audio.sfxCoin(true);
    showToast('🍄 +€' + amount + ' Mushrooms!');
    updateHudUI();
    checkMiniGameUnlocks();
  };
  const housePets = new global.HousePets();
  const HOUSE_DOOR = { x: 600, y: 52 }; // v2.0.14: front door, top wall, left of centre (wall restored)
  const roomKurdeLock = {};
  yard.onExit = () => {
    player.x = 600; player.y = 104; player.facing = Math.PI / 2; // v2.0.14: back in through the top door, facing into the house
    cam.x = player.x; cam.y = player.y;
    resetInputState();
    player.bubbleText = yard.fleeing ? 'Phew! Safe home!' : 'Warm inside!';
    player.bubbleTimer = 2;
    yard.fleeing = false;
    resizeCanvas(); // v2.0.9: top world padding shrinks back after the yard
    updateHudUI();
  };
  function findNearDoor() {
    if (player.hidingCoverId) return false;
    return Math.hypot(HOUSE_DOOR.x - player.x, HOUSE_DOOR.y - player.y) <= 62;
  }
  function enterYard() {
    if (gameState !== 'playing' || yard.active) return false;
    if (player.hidingCoverId) exitCover();
    resetInputState();
    yard.enter();
    resizeCanvas(); // v2.0.9: top world padding grows to hold the yard energy HUD
    updateHudUI();
    return true;
  }
  function navRouteTo(npc, x, y, extra) {
    const pts = global.GameMap.findPath(npc.x, npc.y, x, y);
    if (!pts || !pts.length) return null;
    Object.assign(pts[pts.length - 1], extra || {}, { x, y });
    return pts;
  }
  function isSpotReserved(npc, x, y) {
    return npcs.some((o) => {
      if (o === npc) return false;
      const fin = o.route && o.route.length ? o.route[o.route.length - 1] : null;
      if (fin && Math.hypot(fin.x - x, fin.y - y) < 44) return true;
      return o.isWorking && Math.hypot(o.x - x, o.y - y) < 44;
    });
  }
  miniGames.onTvBank = (bonus) => {
    const actual = tvRewardCooldown > 0 ? 0 : bonus;
    if (actual > 0) {
      tvRewardCooldown = 25;
      euros += actual;
      audio.sfxCoin(true);
      showToast('🎉 +€' + actual + ' Bonus Euros!');
      updateHudUI();
    }
  };
  global.Characters.renderStartPortraits();

  // v2.0.20: bonus mini-games at €10 / €30 / €50 / €70 (was every €10,
  // which chained: the bonus itself nearly paid for the next game).
  const GOALS = [
    { euros: 10, label: 'Mini-Game!', icon: '🪙' },
    { euros: 30, label: 'Mini-Game!', icon: '🎁' },
    { euros: 50, label: 'Mini-Game!', icon: '🎄' },
    { euros: 70, label: 'Mini-Game!', icon: '☃️' },
  ];
  const MINIGAME_THRESHOLDS = [10, 30, 50, 70];

  const BABCI_MILD_CURSES = [
    { voice: 'babci_kurde',        text: 'Kurde!' },
    { voice: 'babci_oh_sugar',     text: 'Oh, sugar!' },
    { voice: 'babci_fiddlesticks', text: 'Fiddlesticks!' },
    { voice: 'babci_blast_it',     text: 'Blast it!' },
    { voice: 'babci_oh_my',        text: 'Oh my!' },
  ];
  const BABCI_REACTS = [
    { voice: 'babci_react_1', text: 'Oh my stars! One euro, kochanie.' },
    { voice: 'babci_react_2', text: 'Babci pays up!' },
    { voice: 'babci_react_3', text: 'You clever little stalker!' },
    { voice: 'babci_test',    text: 'Babci has a euro for you, kochanie.' },
  ];
  const BABCI_SPOTS = [
    { voice: 'babci_spot_1', text: 'I can see you, Nathaniel!' },
    { voice: 'babci_spot_2', text: 'Nathaniel! I can see you!' },
    { voice: 'babci_spot_3', text: 'There you are, Nathaniel!' },
  ];
  const BABCI_AMBIENTS = [
    { voice: 'babci_ambient_1', text: 'Such a nice Christmas.' },
    { voice: 'babci_ambient_2', text: 'Where is my knitting?' },
    { voice: 'babci_ambient_3', text: 'Ah, peace and quiet.' },
  ];

  // v2.0.11: spotting Nathaniel used to put the same "ha"-style bubble over
  // everyone's head. Bubble TEXTS now vary per character and situation
  // (recorded voices are unchanged); the picker never repeats the same
  // line twice in a row for the same character+situation.
  const SPOT_LINES = {
    daddy: [
      'Oi, I see you, champ!',
      'There he is! Sneaky lad!',
      'Caught in the act, son!',
      'Nice try, little stalker!',
      'Eyes on you, Nathaniel!',
    ],
    anika: [
      'I see you, sweetheart!',
      'There you are, sneaky boy!',
      'No hiding from Mummy!',
      'Spotted you, Nathaniel!',
      'Ah-ah, I saw that!',
    ],
    cioci: [
      'Gotcha, little stalker!',
      'I see you, cheeky monkey!',
      'Nice try, Nathaniel!',
      'Peekaboo — I see YOU!',
      'Caught you sneaking!',
    ],
    babci: [
      'There you are, kochanie!',
      'Babci sees you, dear!',
      'Oh! Hello, Nathaniel!',
      'I spy a little stalker!',
      'No hiding from Babci!',
    ],
  };
  const HEAR_LINES = {
    daddy: ['👂 What was that?', '👂 Hmm, footsteps?', '👂 Who is sneaking?', '👂 I heard that!'],
    anika: ['👂 Was that you, love?', '👂 Little feet?', '👂 Hmm, sneaky sounds...', '👂 Nathaniel?'],
    cioci: ['👂 Ooh, sneaky feet!', '👂 I hear a stalker!', '👂 Tip-tap, tip-tap...', '👂 Who goes there?'],
    babci: ['👂 Oh? Little footsteps?', '👂 Is that my Nathaniel?', '👂 Hmm, what a rustle...', '👂 Someone is sneaking!'],
  };
  const TIDY_LINES = {
    daddy: ['There! All tidy!', 'Fixed it. Again!', 'Sorted, champ-proof!', 'Tidy as new!'],
    anika: ['There, all tidy!', 'Fixed, sweetheart!', 'Nice and neat again!', 'All sorted now!'],
  };
  const GIVEBACK_LINES = {
    daddy: ['Hey! Give me back one euro!', 'Oi, sweets thief! One euro back!', 'Caught you! Euro, please!'],
    anika: ['Hey! Give me back one euro!', 'Nathaniel! Sweets first? Euro back!', 'Caught you, love! One euro!'],
    cioci: ['Aha! Give me back one euro!', 'Sweets bandit! One euro back!', 'Gotcha! Euro, cheeky!'],
  };
  const MESS_LINES = {
    daddy: [
      'Hey! Nathaniel, stop messing around! Give me one euro!',
      'Oi! Who made this mess? One euro, champ!',
      'Caught messing! Euro, please!',
    ],
    anika: [
      'Nathaniel! Stop making a mess! Give me one euro!',
      'Oh no, what a mess! One euro, love!',
      'Caught you, sneaky boy! Euro back!',
    ],
  };
  const lastBubblePick = {};
  function pickVariant(key, list) {
    if (!list || !list.length) return '';
    if (list.length === 1) return list[0];
    let idx = Math.floor(Math.random() * list.length);
    if (idx === lastBubblePick[key]) idx = (idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    lastBubblePick[key] = idx;
    return list[idx];
  }
  function spotLine(npc) { return pickVariant('spot:' + npc.id, SPOT_LINES[npc.id] || SPOT_LINES.cioci); }
  const MINIGAME_CYCLE = ['euro_rain', 'gift_rush', 'light_tree', 'snowball_fight'];
  const MINIGAME_ICONS = { euro_rain: '🪙', gift_rush: '🎁', light_tree: '🎄', snowball_fight: '☃️' };

  const DADDY_KURDE_LINES = [
    { text: 'Oh, kurde!',           voice: 'daddy_kurde1', setup: 'Come on, untangle...' },
    { text: 'Kurde, these lights!', voice: 'daddy_kurde2', setup: 'Why are these tangled...' },
    { text: 'Ah, kurde, my toe!',   voice: 'daddy_kurde3', setup: 'Whoa, watch the box...' },
  ];

  // Safe open Room Hubs + 2-sided Doorway Transitions so NPCs NEVER snag on walls or furniture!
  const ROOM_HUBS = {
    kitchen: { x: 495, y: 265 },
    hallway: { x: 965, y: 265 },
    living:  { x: 495, y: 740 },
    study:   { x: 1070, y: 720 },
  };

  const DOOR_TRANSITIONS = {
    'kitchen-living':  [{ x: 385, y: 440 }, { x: 385, y: 550 }],
    'living-kitchen':  [{ x: 385, y: 550 }, { x: 385, y: 440 }],
    'kitchen-hallway': [{ x: 675, y: 265 }, { x: 800, y: 265 }],
    'hallway-kitchen': [{ x: 800, y: 265 }, { x: 675, y: 265 }],
    'living-study':    [{ x: 675, y: 740 }, { x: 800, y: 740 }],
    'study-living':    [{ x: 800, y: 740 }, { x: 675, y: 740 }],
    'hallway-study':   [{ x: 1070, y: 420 }, { x: 1070, y: 535 }],
    'study-hallway':   [{ x: 1070, y: 535 }, { x: 1070, y: 420 }],
  };

  const ROOM_NEIGHBORS = {
    kitchen: ['living', 'hallway'],
    living:  ['kitchen', 'study'],
    hallway: ['kitchen', 'study'],
    study:   ['living', 'hallway'],
  };

  function getSpeakerVolume(npc) {
    if (!npc) return 1.0;
    const pRoom = global.GameMap.getRoomAt(player.x, player.y);
    const nRoom = global.GameMap.getRoomAt(npc.x, npc.y);
    if (pRoom === nRoom) return 1.0;
    const adj = ROOM_NEIGHBORS[pRoom] || [];
    return adj.includes(nRoom) ? 0.22 : 0.0;
  }

  // Rich signature multi-room task itineraries for each family member!
  const CHARACTER_ITINERARIES = {
    daddy: [
      { room: 'study',   x: 1105, y: 715, facing: 0,            task: '💡 Fixing lights!' },
      { room: 'living',  x: 165,  y: 745, facing: Math.PI,      task: '🔥 Tending fire!' },
      { room: 'living',  x: 505,  y: 615, facing: 0,            task: '🎄 Fixing tree!' },
      { room: 'hallway', x: 1185, y: 295, facing: 0,            task: '📦 Moving boxes!' },
      { room: 'kitchen', x: 255,  y: 158, facing: -Math.PI / 2, task: '🍪 Sneaking snack!' },
    ],
    anika: [
      { room: 'kitchen', x: 255,  y: 158, facing: -Math.PI / 2, task: '🍪 Baking cookies!' },
      { room: 'kitchen', x: 348,  y: 392, facing: -Math.PI / 2, task: '🍽️ Setting table!' },
      { room: 'living',  x: 505,  y: 640, facing: 0,            task: '🎄 Decorating!' },
      { room: 'hallway', x: 1065, y: 120, facing: -Math.PI / 2, task: '🎀 Checking wreath!' },
    ],
    cioci: [
      { room: 'hallway', x: 1065, y: 130, facing: -Math.PI / 2, task: '🎁 Wrapping gifts!' },
      { room: 'living',  x: 505,  y: 625, facing: 0,            task: '🎁 Checking gifts!' },
      { room: 'kitchen', x: 360,  y: 158, facing: -Math.PI / 2, task: '☕ Making tea!' },
      { room: 'study',   x: 895,  y: 635, facing: -Math.PI / 2, task: '📖 Reading!' },
    ],
    babci: [
      { room: 'living',  x: 165,  y: 745, facing: Math.PI,      task: '🔥 Warming up!' },
      { room: 'kitchen', x: 348,  y: 392, facing: -Math.PI / 2, task: '🥧 Making pierogi!' },
      { room: 'hallway', x: 1065, y: 125, facing: -Math.PI / 2, task: '❄️ Watching snow!' },
      { room: 'study',   x: 1155, y: 585, facing: 0,            task: '✨ Tidying up!' },
    ],
  };

  function buildRouteToStop(fromRoom, stop) {
    const pts = [];
    if (fromRoom === stop.room) {
      pts.push({ x: ROOM_HUBS[fromRoom].x, y: ROOM_HUBS[fromRoom].y });
      pts.push({ x: stop.x, y: stop.y, finalSpot: stop });
      return pts;
    }

    const directKey = `${fromRoom}-${stop.room}`;
    if (DOOR_TRANSITIONS[directKey]) {
      pts.push({ x: ROOM_HUBS[fromRoom].x, y: ROOM_HUBS[fromRoom].y });
      pts.push(...DOOR_TRANSITIONS[directKey]);
      pts.push({ x: ROOM_HUBS[stop.room].x, y: ROOM_HUBS[stop.room].y });
      pts.push({ x: stop.x, y: stop.y, finalSpot: stop });
      return pts;
    }

    // Diagonal rooms -> route via adjacent neighbor
    const mid = ROOM_NEIGHBORS[fromRoom][0];
    pts.push({ x: ROOM_HUBS[fromRoom].x, y: ROOM_HUBS[fromRoom].y });
    pts.push(...DOOR_TRANSITIONS[`${fromRoom}-${mid}`]);
    pts.push({ x: ROOM_HUBS[mid].x, y: ROOM_HUBS[mid].y });
    pts.push(...DOOR_TRANSITIONS[`${mid}-${stop.room}`]);
    pts.push({ x: ROOM_HUBS[stop.room].x, y: ROOM_HUBS[stop.room].y });
    pts.push({ x: stop.x, y: stop.y, finalSpot: stop });
    return pts;
  }

  function lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * Math.min(1, t);
  }

  // ==================== GAME STATE ====================
  let selectedDuration = 300;
  let gameState = 'menu';
  let elapsed = 0;
  let timeLeft = 300;
  let endlessElapsed = 0;
  let tvRewardCooldown = 0;
  const TV_SPOT = { x: 235, y: 582 };
  let euros = 0;
  let combo = 0;
  let bestCombo = 0;
  let totalPounces = 0;
  let unlockedGoalIdx = -1;
  let toastTimer = 0;
  let stepCooldown = 0;
  let sneakyCooldown = 0;
  let noiseRingCooldown = 0;
  let bonusChampion = false;
  let miniGameActive = false;
  let nextBonusAt = 10;
  let bonusIndex = 0;
  let babciAmbientCooldown = 24;
  let ciociCandyCooldown = 26;
  function createPranks() {
    return [
      // === LIVING ROOM (3) ===
      {
        id: 'sofa_clothes', room: 'living', icon: '👕', sfx: 'clothes',
        btnLabel: 'TOSS CLOTHES',
        x: 342, y: 780, standX: 342, standY: 735, standFacing: Math.PI / 2,
        angryText: '😤 Clothes on the floor?!',
        tidyText: '👕 Putting clothes back!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
      {
        id: 'tree_lights', room: 'living', icon: '🎄', sfx: 'tree',
        btnLabel: 'TURN OFF',
        x: 545, y: 655, standX: 505, standY: 645, standFacing: -0.2,
        angryText: '😤 The tree lights are off!',
        tidyText: '🎄 Turning tree lights on!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
      {
        id: 'living_gifts', room: 'living', icon: '🎁', sfx: 'gifts',
        btnLabel: 'SCATTER GIFTS',
        x: 515, y: 870, standX: 486, standY: 870, standFacing: 0,
        angryText: '😤 Hey! The presents!',
        tidyText: '🎁 Stacking presents!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },

      // === KITCHEN (3) ===
      {
        id: 'kitchen_pots', room: 'kitchen', icon: '🍳', sfx: 'pots',
        btnLabel: 'MOVE POTS',
        x: 255, y: 138, standX: 255, standY: 164, standFacing: -Math.PI / 2,
        angryText: '😤 Who moved my pots?!',
        tidyText: '🍳 Tidying the pots!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
      {
        id: 'kitchen_fridge', room: 'kitchen', icon: '❄️', sfx: 'tree',
        btnLabel: 'OPEN FRIDGE',
        x: 73, y: 276, standX: 142, standY: 276, standFacing: Math.PI, // v2.0.15: fridge low on the left wall, front right — stand east of it, facing west
        angryText: '😤 Who left the fridge open?!',
        tidyText: '❄️ Closing the fridge!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
      {
        id: 'kitchen_cookies', room: 'kitchen', icon: '🍪', sfx: 'gifts',
        btnLabel: 'SPILL COOKIES',
        x: 412, y: 136, standX: 412, standY: 164, standFacing: -Math.PI / 2,
        angryText: '😤 Hey! The cookie jar!',
        tidyText: '🍪 Picking up cookies!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },

      // === HALLWAY (3) ===
      {
        id: 'hall_shoes', room: 'hallway', icon: '👞', sfx: 'clothes',
        btnLabel: 'KICK SHOES',
        x: 905, y: 152, standX: 932, standY: 168, standFacing: Math.PI,
        angryText: '😤 The shoes in the hallway!',
        tidyText: '👞 Lining up the shoes!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
      {
        id: 'hall_coats', room: 'hallway', icon: '🧥', sfx: 'clothes',
        btnLabel: 'DROP COATS',
        x: 888, y: 205, standX: 922, standY: 218, standFacing: Math.PI,
        angryText: '😤 Coats on the floor?!',
        tidyText: '🧥 Hanging coats back up!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
      {
        id: 'hall_rug', room: 'hallway', icon: '🧹', sfx: 'clothes',
        btnLabel: 'KICK RUG',
        x: 1085, y: 230, standX: 1085, standY: 268, standFacing: -Math.PI / 2,
        angryText: '😤 Who crumpled the rug?!',
        tidyText: '🧹 Straightening the rug!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },

      // === STUDY / LIGHTS NOOK (3) ===
      {
        id: 'study_lamp', room: 'study', icon: '💡', sfx: 'tree',
        btnLabel: 'FLIP LAMP',
        x: 1252, y: 632, standX: 1252, standY: 662, standFacing: -Math.PI / 2,
        angryText: '😤 Who turned off my lamp?!',
        tidyText: '💡 Turning lamp back on!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
      {
        id: 'study_books', room: 'study', icon: '📚', sfx: 'gifts',
        btnLabel: 'DROP BOOKS',
        x: 895, y: 626, standX: 895, standY: 658, standFacing: -Math.PI / 2,
        angryText: '😤 My stack of books!',
        tidyText: '📚 Stacking the books!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
      {
        id: 'study_radio', room: 'study', icon: '📻', sfx: 'tree',
        btnLabel: 'RADIO STATIC',
        x: 1345, y: 632, standX: 1345, standY: 662, standFacing: -Math.PI / 2,
        angryText: '😤 Who messed with the radio?!',
        tidyText: '📻 Tuning the radio!',
        state: 'clean', cooldown: 0, fixerNpcId: null,
      },
    ];
  }

  function createSweetsBowls() {
    return [
      { id: 'hallway_sweets', room: 'hallway', label: "Cioci's Sweets", x: 1312, y: 292, cooldown: 0, maxCooldown: 25 },
      { id: 'kitchen_sweets', room: 'kitchen', label: 'Table Sweets',   x: 348,  y: 288, cooldown: 0, maxCooldown: 25 },
    ];
  }

  let sweetsBowls = createSweetsBowls();
  let pranks = createPranks();
  let noiseRings = [];
  let footprints = [];
  let footprintCooldown = 0;

  const keys = {};
  const joy = { active: false, pointerId: null, dx: 0, dy: 0, originX: 0, originY: 0 };

  function resetInputState() {
    joy.active = false;
    joy.dx = 0;
    joy.dy = 0;
    joy.pointerId = null;
    const jk = document.getElementById('joystick-knob'); if (jk) jk.style.transform = 'translate(0px, 0px)';
    for (const k of Object.keys(keys)) keys[k] = false;
  }
  const SNEAKY_COOLDOWN_SEC = 24;
  const SNEAKY_CHANCE = 0.28;

  const earningsByNpc = { daddy: 0, anika: 0, cioci: 0, babci: 0 };
  const cam = { x: 380, y: 760, zoom: 1 };

  const player = {
    x: 342,
    y: 856,
    r: 15,
    facing: -Math.PI / 2,
    walkPhase: 0,
    hidingCoverId: null,
    tiptoeToggle: false,
    isTiptoe: false,
    stealingBowlId: null,
    stealTimer: 0,
    sugarRushTimer: 0,
    exitHoldTimer: 0,
    listeningToNpcId: null,
    hugTimer: 0,
    pounceTimer: 0,
    pounceDur: 0.32,
    pounceStartX: 0,
    pounceStartY: 0,
    pounceTargetX: 0,
    pounceTargetY: 0,
    bubbleText: '',
    bubbleTimer: 0,
    bubbleStyle: 'normal',
    invulnTimer: 0,
  };

  let npcs = [];
  let particles = [];
  let floatingTexts = [];

  // keys & joy hoisted above resetInputState()

  function createNpcs() {
    const configs = [
      { id: 'daddy', speed: 94,  visionRange: 175, visionAngle: 0.72, visionColor: '255, 200, 95',  canCurse: true,  eavesdropThreshold: 2.7 },
      { id: 'anika', speed: 86,  visionRange: 170, visionAngle: 0.72, visionColor: '255, 190, 145', canCurse: true,  eavesdropThreshold: 3.0 },
      { id: 'cioci', speed: 96,  visionRange: 215, visionAngle: 0.86, visionColor: '110, 235, 200', canCurse: false, eavesdropThreshold: 999 },
      { id: 'babci', speed: 70,  visionRange: 170, visionAngle: 0.78, visionColor: '255, 160, 210', canCurse: false, eavesdropThreshold: 999 },
    ];

    return configs.map((cfg) => {
      const stop0 = CHARACTER_ITINERARIES[cfg.id][0];
      return {
        ...cfg,
        room: stop0.room,
        x: stop0.x,
        y: stop0.y,
        r: cfg.id === 'daddy' ? 19 : 18,
        facing: stop0.facing,
        targetFacing: stop0.facing,
        walkPhase: 0,
        stopIdx: 0,
        route: [],
        busyTimer: 5.5 + Math.random() * 2.5,
        isWorking: true,
        taskLabel: stop0.task,
        stuckTimer: 0,
        lastX: stop0.x,
        lastY: stop0.y,
        eavesdropTime: 0,
        setupSaid: false,
        kurdeTimer: 0,
        kurdeMax: 4.8,
        pounceCooldown: 0,
        politeCooldown: 0,
        spotCooldown: 0,
        spotSpeechCooldown: 0,
        unseenTimer: 5.0,
        investigateTimer: 0,
        investigateAngle: 0,
        glanceCooldown: 4.5 + Math.random() * 2.5,
        glanceTimer: 0,
        glanceOffset: 0,
        fixingPrankId: null,
        fixingTimer: 0,
        isProvoked: false,
        eatingSweetsTimer: 0,
        eatingBowlId: null,
        bubbleText: '',
        bubbleTimer: 0,
        bubbleStyle: 'normal',
      };
    });
  }

  function advanceNpcItinerary(npc, mustChangeRoom = false) {
    const list = CHARACTER_ITINERARIES[npc.id];
    const curRoom = global.GameMap.getRoomAt(npc.x, npc.y);

    let nextIdx = (npc.stopIdx + 1) % list.length;
    if (mustChangeRoom) {
      // Find next stop in itinerary that is in a DIFFERENT room!
      for (let i = 1; i <= list.length; i++) {
        const idx = (npc.stopIdx + i) % list.length;
        if (list[idx].room !== curRoom) {
          nextIdx = idx;
          break;
        }
      }
    }

    for (let k = 0; k < list.length && isSpotReserved(npc, list[nextIdx].x, list[nextIdx].y); k++) {
      nextIdx = (nextIdx + 1) % list.length;
    }
    npc.stopIdx = nextIdx;
    const stop = list[nextIdx];
    npc.room = stop.room;
    npc.route = navRouteTo(npc, stop.x, stop.y, { finalSpot: stop }) || buildRouteToStop(curRoom, stop);
    npc.busyTimer = 0;
    npc.isWorking = false;
    npc.taskLabel = '';
    npc.stuckTimer = 0;
  }

  // v2.0.20: FULL round reset (Play Again / Restart / Play). The old
  // reset only touched euros + player + NPCs, so ending a round in the
  // yard started the next one still outside, with smashed props, spent
  // bonuses and messed-up pranks carried over. Everything a round can
  // change is restored here: yard off + rebuilt, mini-game closed,
  // voices stopped, pranks/sweets/pets fresh, timers and cooldowns zero.
  function resetRound() {
    // Leave the yard WITHOUT its exit callback (no teleport/bubble):
    // the new round starts at home, behind the sofa, like the first one.
    if (yard.resetRound) yard.resetRound();
    yard.active = false;
    yard.fleeing = false;
    if (miniGames.reset) miniGames.reset();
    if (audio.stopAllVoices) audio.stopAllVoices();
    if (housePets.reset) housePets.reset();
    resetInputState();
    if (creditsPopup) creditsPopup.classList.add('hidden');
    toastTimer = 0;
    toastEl.classList.add('hidden');

    elapsed = 0;
    timeLeft = selectedDuration === 0 ? Infinity : selectedDuration;
    endlessElapsed = 0;
    tvRewardCooldown = 0;
    euros = 0;
    combo = 0;
    bestCombo = 0;
    totalPounces = 0;
    unlockedGoalIdx = -1;
    earningsByNpc.daddy = 0;
    earningsByNpc.anika = 0;
    earningsByNpc.cioci = 0;
    earningsByNpc.babci = 0;
    for (const k of Object.keys(roomKurdeLock)) delete roomKurdeLock[k];
    stepCooldown = 0;
    sneakyCooldown = 0;
    noiseRingCooldown = 0;
    footprintCooldown = 0;
    babciAmbientCooldown = 24;
    ciociCandyCooldown = 26;
    bonusChampion = false;
    miniGameActive = false;
    nextBonusAt = MINIGAME_THRESHOLDS[0];
    bonusIndex = 0;

    pranks = createPranks();
    sweetsBowls = createSweetsBowls();
    global.GameMap.treeLightsOff = false;
    global.GameMap.studyLampOff = false;

    const startCover = global.GameMap.getCoverById('sofa');
    player.x = startCover.hideX;
    player.y = startCover.hideY;
    player.hidingCoverId = startCover.id;
    player.exitHoldTimer = 0;
    player.listeningToNpcId = null;
    player.facing = -Math.PI / 2;
    player.walkPhase = 0;
    player.hugTimer = 0;
    player.pounceTimer = 0;
    player.pounceStartX = player.x;
    player.pounceStartY = player.y;
    player.pounceTargetX = player.x;
    player.pounceTargetY = player.y;
    player.stealingBowlId = null;
    player.stealTimer = 0;
    player.sugarRushTimer = 0;
    player.tiptoeToggle = false;
    player.isTiptoe = false;
    player.bubbleText = '';
    player.bubbleTimer = 0;
    player.bubbleStyle = 'normal';
    player.invulnTimer = 2.0;

    npcs = createNpcs();
    particles = [];
    floatingTexts = [];
    noiseRings = [];
    footprints = [];
    cam.frozen = false;
    cam.x = player.x;
    cam.y = player.y - 60;
    resizeCanvas(); // yard top padding shrinks back to the house layout

    updateHudUI();
  }

  // ==================== COVER HELPERS ====================
  function enterCover(cover) {
    if (!cover) return;
    player.hidingCoverId = cover.id;
    player.x = cover.hideX;
    player.y = cover.hideY;
    player.exitHoldTimer = 0;
    audio.sfxStep(true);
  }

  function maybePlaySneakyLine(force = false) {
    if (!player.hidingCoverId) return false;
    if (!force) {
      if (sneakyCooldown > 0) return false;
      if (Math.random() >= SNEAKY_CHANCE) return false;
    }
    sneakyCooldown = SNEAKY_COOLDOWN_SEC;
    player.bubbleText = 'Shhh, sneaky time!';
    player.bubbleTimer = 2.0;
    player.bubbleStyle = 'normal';
    audio.speak('nath_sneaky', false, () => !!player.hidingCoverId);
    return true;
  }

  function getHeldDirection() {
    let dx = 0;
    let dy = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) dx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) dx += 1;
    if (keys['ArrowUp'] || keys['KeyW']) dy -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) dy += 1;
    if (joy.active && Math.hypot(joy.dx, joy.dy) > 0.15) {
      dx = joy.dx;
      dy = joy.dy;
    }
    return { dx, dy };
  }

  function exitCover(forcedDx, forcedDy) {
    if (!player.hidingCoverId) return;
    const cover = global.GameMap.getCoverById(player.hidingCoverId);
    player.hidingCoverId = null;
    player.exitHoldTimer = 0;
    player.listeningToNpcId = null;
    // Immediately stop "Shhh, sneaky time!" voice & clear its bubble if Nathaniel leaves cover!
    audio.stopVoice('nath_sneaky');
    if (player.bubbleText === 'Shhh, sneaky time!') {
      player.bubbleText = '';
      player.bubbleTimer = 0;
    }
    if (cover) {
      const held = (typeof forcedDx === 'number' && typeof forcedDy === 'number')
        ? { dx: forcedDx, dy: forcedDy }
        : getHeldDirection();
      const out = global.GameMap.findDirectionalExit(cover, held.dx, held.dy, player.r);
      player.x = out.x;
      player.y = out.y;
      if (!out.usedDefault && out.angle !== null) {
        player.facing = out.angle;
      }
    }
  }

  function getPlayerSpottedBy() {
    for (const npc of npcs) {
      if (canNpcSeePlayer(npc)) return npc;
    }
    return null;
  }

  function getHideStatus() {
    if (player.hidingCoverId) {
      return {
        canAct: true,
        mode: 'exit',
        cover: global.GameMap.getCoverById(player.hidingCoverId),
        seenBy: null,
      };
    }
    const nearCover = global.GameMap.findNearestCover(player.x, player.y, 102);
    const seenBy = getPlayerSpottedBy();
    if (!nearCover) {
      return { canAct: false, mode: 'no_cover', cover: null, seenBy };
    }
    if (seenBy) {
      return { canAct: false, mode: 'seen', cover: nearCover, seenBy };
    }
    return { canAct: true, mode: 'can_hide', cover: nearCover, seenBy: null };
  }

  function toggleCoverAction() {
    if (gameState !== 'playing' || player.pounceTimer > 0 || player.hugTimer > 0) return;
    audio.unlock();
    const status = getHideStatus();
    if (!status.canAct) return; // Strictly blocked when no cover or seen by any adult!
    if (status.mode === 'exit') {
      exitCover();
    } else if (status.mode === 'can_hide' && status.cover) {
      enterCover(status.cover);
      maybePlaySneakyLine(false);
    }
  }

  // ==================== STRICT DIRECTIONAL STEALTH CHECKS ====================
  function angleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  }

  // STRICT dot-product check: returns true ONLY when Nathaniel is behind the NPC's back (dot < -0.25)!
  function isStrictlyBehindNpc(npc, px, py) {
    const dx = px - npc.x;
    const dy = py - npc.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return false;
    const fx = Math.cos(npc.facing);
    const fy = Math.sin(npc.facing);
    const dot = (fx * (dx / dist)) + (fy * (dy / dist));
    return dot < -0.25;
  }

  function canNpcSeePlayer(npc) {
    if (player.hidingCoverId) return false;
    const dist = Math.hypot(player.x - npc.x, player.y - npc.y);
    if (dist > npc.visionRange) return false;
    if (!global.GameMap.hasLineOfSight(npc.x, npc.y, player.x, player.y)) return false;
    const angToPlayer = Math.atan2(player.y - npc.y, player.x - npc.x);
    return angleDiff(angToPlayer, npc.facing) < npc.visionAngle * 0.55;
  }

  function canBooNpc(npc) {
    if (!npc || npc.canCurse || npc.pounceCooldown > 0) return false;
    if (player.hidingCoverId) return false;
    const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
    if (dist > 130) return false;
    if (!isStrictlyBehindNpc(npc, player.x, player.y)) return false;
    if (canNpcSeePlayer(npc)) return false;
    return global.GameMap.hasLineOfSight(player.x, player.y, npc.x, npc.y);
  }

  // ==================== POUNCE / BOO LOGIC ====================
  function findPounceTarget() {
    let best = null;
    let bestScore = -1;

    for (const npc of npcs) {
      if (npc.pounceCooldown > 0) continue;
      const dist = Math.hypot(npc.x - player.x, npc.y - player.y);

      // 0. CATCH CIOCI EATING SWEETS (+€5 BONUS — from ANY angle!)
      if (npc.id === 'cioci' && npc.eatingSweetsTimer > 0 && dist <= 150) {
        bestScore = 500;
        best = { npc, mode: 'catch_cioci_sweets' };
        continue;
      }

      // 1. Daddy / Anika during active "! KURDE !" window — ANYWHERE in the same room (or close LOS)!
      const sameRoomAsNpc = global.GameMap.getRoomAt(player.x, player.y) === global.GameMap.getRoomAt(npc.x, npc.y);
      if (npc.kurdeTimer > 0 && (sameRoomAsNpc || (dist <= 225 && global.GameMap.hasLineOfSight(player.x, player.y, npc.x, npc.y)))) {
        const score = 300 - dist * 0.15;
        if (score > bestScore) {
          bestScore = score;
          best = { npc, mode: 'kurde' };
        }
        continue;
      }

      // 2. STRICT Back-Only BOO! for Cioci & Babci!
      if (canBooNpc(npc)) {
        const score = 200 - dist * 0.3;
        if (score > bestScore) {
          bestScore = score;
          best = { npc, mode: 'boo' };
        }
      }
    }
    return best;
  }

  function triggerPounce() {
    if (yard.active) { yard.doSlash(); return; }
    if (gameState !== 'playing' || player.pounceTimer > 0 || player.hugTimer > 0) return;
    audio.unlock();

    const target = findPounceTarget();
    if (!target) {
      if (npcs.some((n) => n.kurdeTimer > 0)) {
        spawnFloatingText(player.x, player.y - 50, 'Too far! Get closer!', '#ffcf4a');
        showToast('🏃 Too far! Get closer!');
        return;
      }
      if (player.hidingCoverId) exitCover();
      audio.sfxPounce();
      player.pounceTimer = 0.2;
      player.pounceDur = 0.2;
      player.pounceStartX = player.x;
      player.pounceStartY = player.y;
      player.pounceTargetX = player.x + Math.cos(player.facing) * 26;
      player.pounceTargetY = player.y + Math.sin(player.facing) * 26;
      return;
    }

    const { npc, mode } = target;
    const wasHidden = !!player.hidingCoverId;
    if (player.hidingCoverId) exitCover();

    const fastBonus = mode === 'kurde' && (npc.kurdeMax - npc.kurdeTimer) <= 2.8;
    const isCiociCandy = mode === 'catch_cioci_sweets';
    const reward = isCiociCandy ? 5 : (fastBonus ? 2 : 1);

    const angle = Math.atan2(npc.y - player.y, npc.x - player.x);
    player.facing = angle;
    const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
    player.pounceDur = Math.min(0.40, Math.max(0.24, dist / 900));
    player.pounceTimer = player.pounceDur;
    player.pounceStartX = player.x;
    player.pounceStartY = player.y;
    const hopDist = Math.max(0, dist - 42);
    player.pounceTargetX = player.x + Math.cos(angle) * hopDist;
    player.pounceTargetY = player.y + Math.sin(angle) * hopDist;
    player.invulnTimer = 2.8;
    spawnBurst(player.x, player.y, '#ffe866', 10);

    euros += reward;
    combo += 1;
    if (combo > bestCombo) bestCombo = combo;
    let streakBonus = 0;
    if (combo >= 3 && combo % 3 === 0) {
      euros += 1; streakBonus = 1;
      spawnFloatingText(player.x, player.y - 54, '🔥 x' + combo + ' STREAK +€1!', '#ff9f43');
      spawnBurst(player.x, player.y - 10, '#ff9f43', 14);
      audio.sfxCoin(true);
    }
    totalPounces += 1;
    earningsByNpc[npc.id] += reward;

    for (let i = unlockedGoalIdx + 1; i < GOALS.length; i++) {
      if (euros >= GOALS[i].euros) {
        unlockedGoalIdx = i;
        showToast(`${GOALS[i].icon} €${GOALS[i].euros} Goal: ${GOALS[i].label}!`);
      }
    }

    npc.kurdeTimer = 0;
    npc.eavesdropTime = 0;
    npc.setupSaid = false;
    npc.pounceCooldown = 19;
    npc.facing = angle + Math.PI;
    npc.targetFacing = angle + Math.PI;
    npc.isWorking = false;
    npc.busyTimer = 1.6;
    npc.taskLabel = '😄 Paid €' + (reward + streakBonus) + '!';
    setTimeout(() => {
      if (gameState === 'playing') advanceNpcItinerary(npc, true);
    }, 1500);

    if (isCiociCandy) {
      npc.eatingSweetsTimer = 0;
      npc.eatingBowlId = null;
      player.bubbleText = 'CAUGHT YOU! Give me 5 euro! 🍬';
      player.bubbleTimer = 2.6;
      player.bubbleStyle = 'euro';
      npc.bubbleText = "Oops! You caught me, Nathaniel! Here's 5 euro, don't tell Babci!";
      npc.bubbleTimer = 3.8;
      npc.bubbleStyle = 'kurde';
      audio.sfxCoin(true);
      audio.speak('cioci_caught_sweets', true, null, getSpeakerVolume(npc));
      showToast('🍬 CAUGHT CIOCI EATING CANDY! +€5 BONUS! 💶');
      spawnFloatingText(npc.x, npc.y - 44, '+€5 CANDY CATCH! 🍬', '#ffe866');
      spawnBurst(npc.x, npc.y - 10, '#ffe866', 24);
    } else {
      if (npc.id === 'cioci') {
        player.bubbleText = 'BOO! Cioci, give me one euro!';
        audio.speak('nath_boo_cioci', true, null, 1.0);
      } else if (npc.id === 'babci') {
        player.bubbleText = 'BOO! Babci, give me one euro!';
        audio.speak('nath_boo_babci', true, null, 1.0);
      } else {
        player.bubbleText = 'BOO! Give me one euro!';
        audio.speak('nath_boo_euro', true, null, 1.0);
      }
      player.bubbleTimer = 2.5;
      player.bubbleStyle = 'euro';

      if (npc.id === 'babci') {
        const react = pickVariant('babci-react', BABCI_REACTS);
        npc.bubbleText = 'Oh my heart! Nathaniel!';
        npc.bubbleTimer = 2.2;
        npc.bubbleStyle = 'normal';
        setTimeout(() => {
          if (gameState === 'playing') audio.speak('babci_scared', false, null, getSpeakerVolume(npc));
        }, 550);
        setTimeout(() => {
          if (gameState === 'playing') {
            npc.bubbleText = react.text;
            npc.bubbleTimer = 2.8;
            audio.speak(react.voice, false, null, getSpeakerVolume(npc));
          }
        }, 2100);
      } else {
        const replies = {
          daddy: { text: "Alright, alright, here's one euro!", voice: 'daddy_pay' },
          anika: { text: "Okay, sneaky boy, here's one euro!", voice: 'anika_pay' },
          cioci: { text: "Haha, okay, here's one euro!", voice: 'cioci_pay' },
        };
        const rep = replies[npc.id];
        npc.bubbleText = rep.text;
        npc.bubbleTimer = 3.2;
        npc.bubbleStyle = 'normal';
        setTimeout(() => {
          if (gameState === 'playing') audio.speak(rep.voice, false, null, getSpeakerVolume(npc));
        }, 900);
      }
    }

    audio.sfxPounce();
    setTimeout(() => audio.sfxCoin(fastBonus), 120);

    euroPillEl.classList.remove('pop');
    void euroPillEl.offsetWidth;
    euroPillEl.classList.add('pop');

    floatingTexts.push({
      x: npc.x,
      y: npc.y - 36,
      text: fastBonus ? '+€2 FAST BONUS!' : (wasHidden ? '+€1 AMBUSH!' : '+€1 BOO!'),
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

    checkMiniGameUnlocks();
    updateHudUI();
  }

  function checkMiniGameUnlocks() {
    if (miniGameActive || gameState !== 'playing') return;
    if (bonusIndex < MINIGAME_THRESHOLDS.length && euros >= nextBonusAt) {
      const milestone = MINIGAME_THRESHOLDS[bonusIndex];
      const mgId = MINIGAME_CYCLE[bonusIndex];
      bonusIndex += 1;
      nextBonusAt = bonusIndex < MINIGAME_THRESHOLDS.length
        ? MINIGAME_THRESHOLDS[bonusIndex]
        : Infinity;
      miniGameActive = true;
      setTimeout(() => { if (gameState === 'playing' && miniGameActive) miniGames.open(mgId, milestone); }, 650);
    }
  }

  function emitFootstepNoise(x, y) {
    noiseRings.push({ x, y, r: 10, maxR: 145, life: 0.55, maxLife: 0.55 });
    const pRoom = global.GameMap.getRoomAt(x, y);
    for (const npc of npcs) {
      if (npc.kurdeTimer > 0) continue;
      const dist = Math.hypot(npc.x - x, npc.y - y);
      const sameRoom = global.GameMap.getRoomAt(npc.x, npc.y) === pRoom;
      if (dist <= 148 && (sameRoom || global.GameMap.hasLineOfSight(npc.x, npc.y, x, y))) {
        npc.investigateTimer = 2.6;
        npc.investigateAngle = Math.atan2(y - npc.y, x - npc.x);
        npc.isWorking = false;
        npc.bubbleText = pickVariant('hear:' + npc.id, HEAR_LINES[npc.id] || HEAR_LINES.cioci);
        npc.bubbleTimer = 1.6;
        npc.bubbleStyle = 'normal';
      }
    }
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 45 + Math.random() * 75;
      particles.push({
        type: 'spark',
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        color,
        size: 3 + Math.random() * 3,
        life: 0.65,
        maxLife: 0.65,
      });
    }
  }

  function spawnFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 1.6, maxLife: 1.6 });
  }

  function findNearestSweetsBowl() {
    if (player.hidingCoverId || player.hugTimer > 0 || player.pounceTimer > 0) return null;
    let best = null;
    let bestD = 78;
    for (const b of sweetsBowls) {
      if (b.cooldown > 0) continue;
      const d = Math.hypot(b.x - player.x, b.y - player.y);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    return best;
  }

  function startStealingSweets(forcedBowlId) {
    if (gameState !== 'playing') return false;
    const b = forcedBowlId ? sweetsBowls.find((it) => it.id === forcedBowlId) : findNearestSweetsBowl();
    if (!b || b.cooldown > 0) return false;
    audio.unlock();

    const pRoom = global.GameMap.getRoomAt(player.x, player.y);
    let witness = null;
    for (const n of npcs) {
      const nRoom = global.GameMap.getRoomAt(n.x, n.y);
      const d = Math.hypot(n.x - player.x, n.y - player.y);
      const los = global.GameMap.hasLineOfSight(n.x, n.y, player.x, player.y);
      if ((nRoom === pRoom && los) || (d <= 260 && los)) {
        witness = n;
        break;
      }
    }

    player.stealingBowlId = null;
    player.stealTimer = 0;

    if (witness) {
      b.cooldown = 6.0;
      euros = Math.max(0, euros - 1);
      combo = 0;
      witness.facing = Math.atan2(player.y - witness.y, player.x - witness.x);
      if (witness.id === 'babci') {
        const pick = Math.random() < 0.5
          ? { voice: 'babci_oh_my', text: 'Oh my!' }
          : { voice: 'babci_spot_3', text: 'There you are, Nathaniel!' };
        witness.bubbleText = pick.text;
        witness.bubbleTimer = 2.6;
        witness.bubbleStyle = 'kurde';
        audio.speak(pick.voice, true, null, getSpeakerVolume(witness));
      } else {
        witness.bubbleText = pickVariant('giveback:' + witness.id, GIVEBACK_LINES[witness.id] || GIVEBACK_LINES.cioci);
        witness.bubbleTimer = 2.6;
        witness.bubbleStyle = 'kurde';
        audio.speak(witness.id + '_giveback', true, null, getSpeakerVolume(witness));
      }
      witness.spotCooldown = 4.5;
      witness.spotSpeechCooldown = 18.0;
      witness.unseenTimer = 0;
      player.invulnTimer = 2.2;
      spawnFloatingText(player.x, player.y - 34, '-€1 CAUGHT!', '#ff4d6d');
      spawnBurst(player.x, player.y, '#ff4d6d', 14);
      showToast('🍬 Caught stealing sweets! -€1');
      updateHudUI();
      return true;
    }

    // INSTANT CANDY SNATCH! +€1 + immediate Sugar Rush!
    b.cooldown = b.maxCooldown || 25.0;
    euros += 1;
    player.sugarRushTimer = 5.5;
    player.bubbleText = 'Snatched! +€1 🍬⚡';
    player.bubbleTimer = 1.6;
    player.bubbleStyle = 'normal';
    audio.sfxCoin(true);
    spawnFloatingText(player.x, player.y - 34, '+€1 SUGAR RUSH! 🍬⚡', '#ffd93d');
    spawnBurst(b.x, b.y, '#ff66b2', 18);
    showToast('🍬⚡ Snatched sweets! Sugar Rush +€1');
    checkMiniGameUnlocks();
    updateHudUI();
    return true;
  }

  function findNearTv() {
    if (player.hidingCoverId || player.hugTimer > 0 || player.pounceTimer > 0) return false;
    return Math.hypot(TV_SPOT.x - player.x, TV_SPOT.y - player.y) <= 95;
  }

  function openTvMiniGame() {
    if (gameState !== 'playing' || miniGameActive) return false;
    audio.unlock();
    resetInputState();
    miniGameActive = true;
    miniGames.openTvMenu();
    return true;
  }

  let lastPetVoiceAt = 0;
  function playPetVoice(key) { // Nathaniel talks to the pets (short anti-spam cooldown)
    const now = performance.now();
    if (!key || now - lastPetVoiceAt < 2200) return;
    lastPetVoiceAt = now;
    audio.speak(key, true, null, 1.0);
  }

  // v2.0.10: the animal answers being petted, each species in its own voice.
  // Delayed ~0.55 s so Nathaniel's line starts first and the animal reply
  // lands on top of its tail instead of being drowned by it.
  // v2.0.15 (user correction): Sky indoors does NOT bark — only a quiet
  // "wrr" growl with the wrr bubble, petted or reacting to Nathaniel. The
  // full recorded MP3 bark belongs to Kajtek & Shrek outside, who are fine.
  // Wednesday meows only. Calls: sky->growl, wed->cat, checked not swapped.
  let lastPetSoundAt = 0;
  let skyGrowlCd = 0;
  let skyWasNear = false;
  let skyGrowlCount = 0;
  function skyQuietGrowl(volume, delay) {
    const sky = housePets.sky;
    sky.wrrT = 2.0;
    sky.wagBoost = 2;
    sky.alertT = 2.2; // lifts his head / stands even out of a nap
    sky.dir = global.Animals.dirFrom(player.x - sky.x, player.y - sky.y, sky.dir);
    skyGrowlCd = 7;
    skyGrowlCount++;
    if (audio.sfxDogGrowl) audio.sfxDogGrowl({ pitch: 1.08, volume, delay: delay || 0, dur: 0.65 });
  }
  // Sky notices Nathaniel nearby (same room / line of sight) and growls
  // quietly — tiptoeing shrinks the radius, hiding keeps him calm. Repeat
  // at most every 7 s while Nathaniel stays close, like the yard dogs' cd.
  function updateSkyReaction(dt) {
    if (skyGrowlCd > 0) skyGrowlCd -= dt;
    const sky = housePets.sky;
    const dist = Math.hypot(player.x - sky.x, player.y - sky.y);
    const radius = player.isTiptoe ? 85 : 165;
    const near = !player.hidingCoverId && dist < radius &&
      global.GameMap.hasLineOfSight(sky.x, sky.y, player.x, player.y);
    if (near && skyGrowlCd <= 0) {
      skyQuietGrowl(Math.max(0.35, 0.55 - (dist / radius) * 0.2), 0);
    }
    skyWasNear = near;
  }
  function playPetAnimalSound(id) {
    const now = performance.now();
    if (now - lastPetSoundAt < 1600) return;
    lastPetSoundAt = now;
    if (id === 'sky') skyQuietGrowl(0.5, 0.55); // quiet wrr only, NO bark indoors
    else if (id === 'wed' && audio.sfxCatPet) audio.sfxCatPet({ volume: 1, delay: 0.55 });
    else if (id === 'eve' && audio.sfxHamsterSqueak) audio.sfxHamsterSqueak({ volume: 1, delay: 0.5 });
    else if (id === 'fish' && audio.sfxFishBloop) audio.sfxFishBloop({ volume: 1, delay: 0.45 });
  }

  function triggerContextualAction() {
    if (yard.active) { yard.doAction(); updateHudUI(); return; }
    if (findNearDoor()) return enterYard();
    const pet = housePets.nearest(player.x, player.y);
    if (pet && !findNearestSweetsBowl() && !findNearTv()) {
      player.bubbleText = housePets.interact(pet.id);
      player.bubbleTimer = 2.2;
      playPetVoice(housePets.voiceFor(pet.id));
      playPetAnimalSound(pet.id);
      return;
    }
    const bowl = findNearestSweetsBowl();
    if (bowl) return startStealingSweets(bowl.id);
    if (findNearTv()) return openTvMiniGame();
    return triggerPrank();
  }

  function findNearestPrank() {
    if (player.hidingCoverId || player.hugTimer > 0 || player.pounceTimer > 0) return null;
    let best = null;
    let bestD = 120;
    for (const p of pranks) {
      if (p.cooldown > 0) continue;
      if (p.state !== 'clean' && p.id !== 'tree_lights') continue;
      const d = Math.hypot(p.x - player.x, p.y - player.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  function sendNpcToFixPrank(npc, p, silent = false) {
    if (!npc || !p || p.state !== 'messed') return;
    p.fixerNpcId = npc.id;
    npc.fixingPrankId = p.id;
    npc.fixingTimer = 0;
    npc.isProvoked = npc.canCurse;
    npc.investigateTimer = 0;
    npc.busyTimer = 0;
    npc.isWorking = false;
    npc.route = navRouteTo(npc, p.standX, p.standY, {}) || [{ x: p.standX, y: p.standY }];
    npc.targetFacing = p.standFacing;
    npc.taskLabel = p.tidyText;
    if (!silent && npc.canCurse) {
      npc.bubbleText = p.angryText;
      npc.bubbleTimer = 2.4;
      npc.bubbleStyle = 'normal';
    }
  }

  function triggerPrank(forcedPrankId) {
    if (gameState !== 'playing') return false;
    const p = forcedPrankId ? pranks.find((it) => it.id === forcedPrankId) : findNearestPrank();
    if (!p || p.cooldown > 0) return false;
    audio.unlock();

    // Christmas Tree ON/OFF toggle!
    if (p.id === 'tree_lights' && p.state === 'messed') {
      p.state = 'clean';
      p.cooldown = 0.7;
      if (p.fixerNpcId) {
        const fn = npcs.find((n) => n.id === p.fixerNpcId);
        if (fn && fn.fixingPrankId === p.id) { fn.fixingPrankId = null; fn.fixingTimer = 0; fn.isWorking = false; }
      }
      p.fixerNpcId = null;
      global.GameMap.treeLightsOff = false;
      audio.sfxCoin(false);
      spawnBurst(p.x, p.y, '#ffe866', 14);
      player.bubbleText = '🎄 Lights ON!';
      player.bubbleTimer = 1.3;
      player.bubbleStyle = 'normal';
      showToast('🎄 Tree lights back ON!');
      updateHudUI();
      return true;
    }

    if (p.state !== 'clean') return false;
    p.state = 'messed';
    p.fixerNpcId = null;
    if (p.id === 'tree_lights') {
      p.cooldown = 0.7;
      global.GameMap.treeLightsOff = true;
    }
    if (p.id === 'study_lamp') global.GameMap.studyLampOff = true;
    audio.sfxPrank(p.sfx);
    spawnBurst(p.x, p.y, '#c084fc', 12);

    const pRoom = global.GameMap.getRoomAt(player.x, player.y);
    let parentWitness = null;
    let helperWitness = null;
    for (const n of npcs) {
      const nRoom = global.GameMap.getRoomAt(n.x, n.y);
      if (nRoom !== pRoom) continue;
      const d = Math.hypot(n.x - player.x, n.y - player.y);
      const los = global.GameMap.hasLineOfSight(n.x, n.y, player.x, player.y);
      if (!los && d > 220) continue;
      if (n.id === 'daddy' || n.id === 'anika') {
        parentWitness = n;
        break;
      } else if (!helperWitness && (n.id === 'cioci' || n.id === 'babci')) {
        helperWitness = n;
      }
    }

    if (parentWitness) {
      euros = Math.max(0, euros - 1);
      combo = 0;
      parentWitness.facing = Math.atan2(player.y - parentWitness.y, player.x - parentWitness.x);
      const isDaddy = parentWitness.id === 'daddy';
      parentWitness.bubbleText = pickVariant('mess:' + parentWitness.id, MESS_LINES[parentWitness.id]);
      parentWitness.bubbleTimer = 3.2;
      parentWitness.bubbleStyle = 'kurde';
      audio.speak(isDaddy ? 'daddy_caught_mess' : 'anika_caught_mess', true, null, getSpeakerVolume(parentWitness));
      spawnFloatingText(player.x, player.y - 36, '-€1 CAUGHT MESSING UP!', '#ff4d6d');
      spawnBurst(player.x, player.y, '#ff4d6d', 16);
      showToast(`😤 ${isDaddy ? 'Daddy' : 'Mummy'} caught you making a mess! -€1`);
      sendNpcToFixPrank(parentWitness, p, true);
    } else if (helperWitness) {
      player.bubbleText = p.icon + ' Hehe!';
      player.bubbleTimer = 1.4;
      player.bubbleStyle = 'normal';
      sendNpcToFixPrank(helperWitness, p, true);
    } else {
      player.bubbleText = p.icon + ' Hehe!';
      player.bubbleTimer = 1.4;
      player.bubbleStyle = 'normal';
      showToast(`😈 ${p.id === 'tree_lights' ? 'Tree lights OFF' : p.btnLabel}!`);
    }
    updateHudUI();
    return true;
  }

  function triggerKurdeEvent(npc, forcedLineIdx) {
    if (!player.hidingCoverId) return; // HARD RULE: Daddy & Anika NEVER curse unless Nathaniel is hidden!
    const kRoom = global.GameMap.getRoomAt(npc.x, npc.y);
    if ((roomKurdeLock[kRoom] || 0) > elapsed) { npc.eavesdropTime = 0; return; } // only ONE kurde per room at a time
    roomKurdeLock[kRoom] = elapsed + npc.kurdeMax + 3;
    const line = npc.id === 'anika'
      ? { text: 'Oh, kurde, the cookies!', voice: 'anika_kurde' }
      : DADDY_KURDE_LINES[
          typeof forcedLineIdx === 'number'
            ? forcedLineIdx % DADDY_KURDE_LINES.length
            : Math.floor(Math.random() * DADDY_KURDE_LINES.length)
        ];

    npc.kurdeTimer = npc.kurdeMax;
    npc.busyTimer = npc.kurdeMax;
    npc.eavesdropTime = 0;
    npc.setupSaid = false;
    npc.bubbleText = line.text;
    npc.bubbleTimer = npc.kurdeMax;
    npc.bubbleStyle = 'kurde';

    audio.sfxKurdeAlert();
    audio.speak(line.voice, false, null, getSpeakerVolume(npc));
  }

  // ==================== UI HELPERS ====================
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    toastTimer = 2.8;
  }

  function updateHudUI() {
    euroCountEl.textContent = String(euros);
    if (combo >= 2) {
      comboBadgeEl.textContent = `x${combo}`;
      comboBadgeEl.classList.remove('hidden');
    } else {
      comboBadgeEl.classList.add('hidden');
    }

    const nextGoal = GOALS.find((g) => euros < g.euros) || GOALS[GOALS.length - 1];
    const prevThreshold = GOALS.filter((g) => g.euros < nextGoal.euros).pop()?.euros || 0;
    const pct = euros >= GOALS[GOALS.length - 1].euros
      ? 100
      : Math.max(0, Math.min(100, ((euros - prevThreshold) / (nextGoal.euros - prevThreshold)) * 100));
    goalLabelEl.textContent = euros >= GOALS[GOALS.length - 1].euros
      ? 'ALL GOALS! 👑'
      : `Next: €${nextGoal.euros} ${nextGoal.icon}`;
    goalFillEl.style.width = `${pct}%`;

    if (selectedDuration === 0) {
      const es = Math.floor(endlessElapsed);
      const em = Math.floor(es / 60);
      const esec = es % 60;
      timerTextEl.textContent = `∞ ${em}:${esec < 10 ? '0' : ''}${esec}`;
      timerPillEl.classList.remove('urgent');
    } else {
      const sec = Math.max(0, Math.ceil(timeLeft));
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      timerTextEl.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
      timerPillEl.classList.toggle('urgent', sec <= 30 && gameState === 'playing');
    }

    stealthPillEl.classList.remove('hidden-state', 'visible', 'hugged', 'tiptoe');
    if (player.hugTimer > 0) {
      stealthPillEl.classList.add('hugged');
      stealthIconEl.textContent = '🤗';
      stealthTextEl.textContent = 'HUGGED!';
    } else if (player.listeningToNpcId) {
      stealthPillEl.classList.add('hidden-state');
      stealthIconEl.textContent = '👂';
      stealthTextEl.textContent = 'LISTENING...';
    } else if (player.hidingCoverId) {
      const cov = global.GameMap.getCoverById(player.hidingCoverId);
      stealthPillEl.classList.add('hidden-state');
      stealthIconEl.textContent = cov ? cov.icon : '🛋️';
      stealthTextEl.textContent = cov ? cov.label.toUpperCase() : 'HIDING';
    } else if (player.isTiptoe) {
      stealthPillEl.classList.add('tiptoe');
      stealthIconEl.textContent = '👣';
      stealthTextEl.textContent = 'TIPTOE';
    } else {
      stealthPillEl.classList.add('visible');
      stealthIconEl.textContent = '👀';
      stealthTextEl.textContent = 'IN THE OPEN';
    }

    if (btnPrank) {
      const nearBowl = gameState === 'playing' ? findNearestSweetsBowl() : null;
      const nearTv = gameState === 'playing' ? findNearTv() : false;
      const nearP = gameState === 'playing' ? findNearestPrank() : null;
      const yAct = yard.active ? yard.getAction() : null;
      const nearDoorH = !yard.active && gameState === 'playing' && findNearDoor();
      const nearPet = !yard.active && gameState === 'playing' ? housePets.nearest(player.x, player.y) : null;
      if (yard.active) {
        btnPrank.classList.remove('sweets-mode', 'tv-mode');
        btnPrank.classList.toggle('hidden-prank', !yAct);
        if (yAct) { prankIconEl.textContent = yAct.icon; prankTextEl.textContent = yAct.text; }
      } else if (nearBowl) {
        btnPrank.classList.remove('hidden-prank', 'tv-mode');
        btnPrank.classList.add('sweets-mode');
        prankIconEl.textContent = '🍬';
        prankTextEl.textContent = 'STEAL SWEETS!';
      } else if (nearTv) {
        btnPrank.classList.remove('hidden-prank', 'sweets-mode');
        btnPrank.classList.add('tv-mode');
        prankIconEl.textContent = '📺';
        prankTextEl.textContent = 'PLAY TV';
      } else if (nearDoorH) {
        btnPrank.classList.remove('hidden-prank', 'sweets-mode', 'tv-mode');
        prankIconEl.textContent = '🚪';
        prankTextEl.textContent = 'GO OUTSIDE';
      } else if (nearPet) {
        btnPrank.classList.remove('hidden-prank', 'sweets-mode', 'tv-mode');
        prankIconEl.textContent = nearPet.icon;
        prankTextEl.textContent = nearPet.text;
      } else if (nearP) {
        btnPrank.classList.remove('hidden-prank', 'sweets-mode', 'tv-mode');
        prankIconEl.textContent = nearP.icon;
        prankTextEl.textContent = nearP.id === 'tree_lights'
          ? (nearP.state === 'messed' ? 'TURN ON' : 'TURN OFF')
          : nearP.btnLabel;
      } else {
        btnPrank.classList.add('hidden-prank');
        btnPrank.classList.remove('sweets-mode', 'tv-mode');
      }
    }

  if (btnTiptoe) {
      btnTiptoe.classList.toggle('active', player.tiptoeToggle);
      btnTiptoe.setAttribute('aria-pressed', String(player.tiptoeToggle));
      tiptoeSubEl.textContent = player.tiptoeToggle ? 'ON' : 'OFF';
    }

    const hideStatus = getHideStatus();
    btnHide.disabled = !hideStatus.canAct;
    btnHide.classList.toggle('locked', !hideStatus.canAct);
    btnHide.classList.toggle('active', hideStatus.canAct);
    btnHide.setAttribute('aria-pressed', String(hideStatus.mode === 'exit'));
    if (hideStatus.mode === 'exit') {
      hideEmojiEl.textContent = '👀';
      hideLabelEl.textContent = 'PEEKING';
      hideSubEl.textContent = 'TAP EXIT';
    } else if (hideStatus.mode === 'can_hide' && hideStatus.cover) {
      hideEmojiEl.textContent = hideStatus.cover.icon;
      hideLabelEl.textContent = 'HIDE!';
      hideSubEl.textContent = 'COVER';
    } else if (hideStatus.mode === 'seen') {
      hideEmojiEl.textContent = '👀';
      hideLabelEl.textContent = 'SEEN!';
      hideSubEl.textContent = "CAN'T HIDE";
    } else {
      hideEmojiEl.textContent = '🛋️';
      hideLabelEl.textContent = 'HIDE';
      hideSubEl.textContent = 'NO COVER';
    }
  }

  function setScreen(state) {
    if (state !== 'playing') resetInputState();
    gameState = state;
    startScreen.classList.toggle('hidden', state !== 'menu');
    pauseScreen.classList.toggle('hidden', state !== 'paused');
    endScreen.classList.toggle('hidden', state !== 'ended');
    if (state !== 'ended' && creditsPopup) creditsPopup.classList.add('hidden'); // v2.0.18: popup only over the end screen
    hudEl.classList.toggle('hidden', state === 'menu');
    touchEl.classList.toggle('hidden', state !== 'playing');
  }

  function finishRound() {
    setScreen('ended');
    // v2.0.18: modal credits popup pops over the results; "Got it"
    // dismisses it and reveals the end screen underneath.
    if (creditsPopup) {
      creditsPopup.classList.remove('hidden');
      if (btnCreditsGotIt) setTimeout(() => btnCreditsGotIt.focus(), 60);
    }
    audio.sfxFanfare();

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

  // ==================== MAIN UPDATE LOOP ====================
  function update(dt) {
    elapsed += dt;

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.add('hidden');
    }

    if (gameState === 'paused' || miniGameActive) return;

    if (gameState === 'playing') {
      if (tvRewardCooldown > 0) tvRewardCooldown = Math.max(0, tvRewardCooldown - dt);
      if (selectedDuration === 0) {
        endlessElapsed += dt;
      } else {
        timeLeft -= dt;
        if (timeLeft <= 0) {
          timeLeft = 0;
          updateHudUI();
          finishRound();
          return;
        }
      }
    }

    // v2.0.11: pets get the people's positions so they step aside instead of stacking
    if (gameState === 'playing') housePets.update(dt, [player].concat(npcs));
    if (gameState === 'playing' && !yard.active) updateSkyReaction(dt); // v2.0.15: Sky's quiet wrr
    if (yard.active && gameState === 'playing') {
      yard.update(dt, getHeldDirection());
      btnPounce.classList.toggle('ready', !!yard.hasSword);
      pounceLabelEl.textContent = yard.hasSword ? 'SLASH!' : 'NO SWORD';
      pounceSubEl.textContent = '⚔️';
      updateHudUI();
      return;
    }

    // 1. Update Player
    if (gameState === 'playing') {
      if (player.bubbleTimer > 0) player.bubbleTimer -= dt;
      if (sneakyCooldown > 0) sneakyCooldown = Math.max(0, sneakyCooldown - dt);
      if (player.invulnTimer > 0) player.invulnTimer -= dt;
      if (player.hugTimer > 0) player.hugTimer -= dt;

      if (player.pounceTimer > 0) {
        player.pounceTimer = Math.max(0, player.pounceTimer - dt);
        const t = 1 - (player.pounceTimer / player.pounceDur);
        const nx = player.pounceStartX + (player.pounceTargetX - player.pounceStartX) * t;
        const ny = player.pounceStartY + (player.pounceTargetY - player.pounceStartY) * t;
        const totalDx = nx - player.x;
        const totalDy = ny - player.y;
        const segs = Math.max(1, Math.ceil(Math.hypot(totalDx, totalDy) / 10));
        for (let s = 0; s < segs; s++) {
          const res = global.GameMap.resolveMovement(player.x, player.y, totalDx / segs, totalDy / segs, player.r);
          player.x = res.x;
          player.y = res.y;
        }
        if (Math.random() < 0.75) spawnBurst(player.x, player.y + 6, '#ffe866', 1);
      } else {
        let mx = 0;
        let my = 0;
        if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
        if (keys['ArrowUp'] || keys['KeyW']) my -= 1;
        if (keys['ArrowDown'] || keys['KeyS']) my += 1;
        if (joy.active) { mx = joy.dx; my = joy.dy; }

        const mag = Math.hypot(mx, my);

        if (player.hidingCoverId) {
          if (mag > 0.35) {
            player.exitHoldTimer += dt;
            if (player.exitHoldTimer >= 0.14) exitCover();
          } else {
            player.exitHoldTimer = 0;
          }
        } else if (mag > 0.08) {
          const normX = mx / Math.max(1, mag);
          const normY = my / Math.max(1, mag);
          const gentleJoy = joy.active && mag < 0.58;
          const ctrlHeld = !!(keys['ControlLeft'] || keys['ControlRight']);
          player.isTiptoe = player.tiptoeToggle || ctrlHeld || gentleJoy;

    if (player.stealingBowlId) { player.stealingBowlId = null; player.stealTimer = 0; }
          const rushMul = player.sugarRushTimer > 0 ? 1.32 : 1.0;
          const speed = player.hugTimer > 0 ? 75 : ((player.isTiptoe ? 110 : 210) * rushMul);
          const res = global.GameMap.resolveMovement(
            player.x, player.y,
            normX * speed * dt,
            normY * speed * dt,
            player.r
          );
          player.x = res.x;
          player.y = res.y;
          player.facing = Math.atan2(normY, normX);
          player.walkPhase += dt * (player.isTiptoe ? 7.5 : 13);

          footprintCooldown -= dt;
          if (footprintCooldown <= 0 && (player.isTiptoe || player.sugarRushTimer > 0)) {
            footprints.push({
              x: player.x + (Math.random() - 0.5) * 6,
              y: player.y + 12,
              sugar: player.sugarRushTimer > 0,
              life: 1.1,
              maxLife: 1.1,
            });
            if (footprints.length > 28) footprints.shift();
            footprintCooldown = player.sugarRushTimer > 0 ? 0.14 : 0.28;
          }
          stepCooldown -= dt;
          if (stepCooldown <= 0) {
            audio.sfxStep(player.isTiptoe);
            stepCooldown = player.isTiptoe ? 0.42 : 0.25;
          }

          if (!player.isTiptoe && player.hugTimer <= 0) {
            noiseRingCooldown -= dt;
            if (noiseRingCooldown <= 0) {
              emitFootstepNoise(player.x, player.y);
              noiseRingCooldown = 0.36;
            }
          }
        } else {
          player.isTiptoe = player.tiptoeToggle || !!(keys['ControlLeft'] || keys['ControlRight']);
        }
      }
    }

    // 2. Update Family NPCs (Living House Multi-Room Itineraries!)
    player.listeningToNpcId = null;

    for (const b of sweetsBowls) {
      if (b.cooldown > 0) {
        b.cooldown = Math.max(0, b.cooldown - dt);
        if (b.cooldown === 0) {
          spawnBurst(b.x, b.y, '#ffe866', 10);
          spawnFloatingText(b.x, b.y - 24, '+🍬 Sweets refilled!', '#ffd93d');
        }
      }
    }
    if (player.sugarRushTimer > 0) {
      player.sugarRushTimer = Math.max(0, player.sugarRushTimer - dt);
      if (Math.random() < 0.35) spawnBurst(player.x, player.y + 10, '#ff66b2', 1);
    }
    if (player.stealingBowlId) {
      const bowl = sweetsBowls.find((it) => it.id === player.stealingBowlId);
      if (!bowl || bowl.cooldown > 0 || player.hidingCoverId) {
        player.stealingBowlId = null;
        player.stealTimer = 0;
      } else {
        // Check if ANY adult is in the same room OR within 260px with line of sight!
        const pRoom = global.GameMap.getRoomAt(player.x, player.y);
        let witness = null;
        for (const n of npcs) {
          const nRoom = global.GameMap.getRoomAt(n.x, n.y);
          const d = Math.hypot(n.x - player.x, n.y - player.y);
          const los = global.GameMap.hasLineOfSight(n.x, n.y, player.x, player.y);
          if ((nRoom === pRoom && los) || (d <= 260 && los)) {
            witness = n;
            break;
          }
        }
        if (witness) {
          // CAUGHT STEALING SWEETS! Lose €1 & adult says "Give me back one euro!"
          player.stealingBowlId = null;
          player.stealTimer = 0;
          bowl.cooldown = 6.0;
          euros = Math.max(0, euros - 1);
          combo = 0;
          witness.facing = Math.atan2(player.y - witness.y, player.x - witness.x);
          if (witness.id === 'babci') {
            const pick = Math.random() < 0.5
              ? { voice: 'babci_oh_my', text: 'Oh my!' }
              : { voice: 'babci_spot_3', text: 'There you are, Nathaniel!' };
            witness.bubbleText = pick.text;
            witness.bubbleTimer = 2.6;
            witness.bubbleStyle = 'kurde';
            audio.speak(pick.voice, true);
          } else {
            witness.bubbleText = pickVariant('giveback:' + witness.id, GIVEBACK_LINES[witness.id] || GIVEBACK_LINES.cioci);
            witness.bubbleTimer = 2.6;
            witness.bubbleStyle = 'kurde';
            audio.speak(witness.id + '_giveback', true);
          }
          witness.spotCooldown = 4.5;
          witness.spotSpeechCooldown = 18.0;
          witness.unseenTimer = 0;
          player.invulnTimer = 2.2;
          spawnFloatingText(player.x, player.y - 34, '-€1 CAUGHT!', '#ff4d6d');
          spawnBurst(player.x, player.y, '#ff4d6d', 14);
          showToast('🍬 Caught stealing sweets! -€1');
          updateHudUI();
        } else {
          player.stealTimer += dt;
          if (player.stealTimer >= 1.4) {
            // SUCCESSFUL STEAL! +€1 + 5s Sugar Rush!
            player.stealingBowlId = null;
            player.stealTimer = 0;
            bowl.cooldown = bowl.maxCooldown || 25.0;
            euros += 1;
            player.sugarRushTimer = 5.0;
            player.bubbleText = 'Yummy! +€1 🍬';
            player.bubbleTimer = 1.8;
            player.bubbleStyle = 'normal';
            audio.sfxCoin(true);
            spawnFloatingText(player.x, player.y - 34, '+€1 🍬', '#ffd93d');
            spawnBurst(bowl.x, bowl.y, '#ff66b2', 14);
            showToast('🍬 Sugar Rush! +€1');
            checkMiniGameUnlocks();
            updateHudUI();
          }
        }
      }
    }

    for (const p of pranks) {
      if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt);
    }

    for (const npc of npcs) {
      if (npc.bubbleTimer > 0) npc.bubbleTimer -= dt;
      if (npc.pounceCooldown > 0) npc.pounceCooldown -= dt;
      if (npc.politeCooldown > 0) npc.politeCooldown -= dt;
      if (npc.spotCooldown > 0) npc.spotCooldown -= dt;
      if (npc.spotSpeechCooldown > 0) npc.spotSpeechCooldown -= dt;
      const seesNow = !player.hidingCoverId && canNpcSeePlayer(npc);
      if (!seesNow) npc.unseenTimer = Math.min(10, npc.unseenTimer + dt);

      if (npc.kurdeTimer > 0) {
        npc.kurdeTimer -= dt;
        if (npc.kurdeTimer <= 0) {
          npc.kurdeTimer = 0;
          npc.pounceCooldown = 6;
          if (!npc.fixingPrankId) advanceNpcItinerary(npc, false);
        }
      }

      // Babci peaceful ambient lines — SAME ROOM ONLY (never heard across the house!)
      if (npc.id === 'babci' && !npc.fixingPrankId && npc.bubbleTimer <= 0) {
        babciAmbientCooldown -= dt;
        if (babciAmbientCooldown <= 0) {
          babciAmbientCooldown = 26 + Math.random() * 10;
          const sameRoomBabci = global.GameMap.getRoomAt(npc.x, npc.y) === global.GameMap.getRoomAt(player.x, player.y);
          if (sameRoomBabci) {
            const amb = pickVariant('babci-ambient', BABCI_AMBIENTS);
            npc.bubbleText = amb.text;
            npc.bubbleTimer = 2.6;
            npc.bubbleStyle = 'normal';
            audio.speak(amb.voice, false, null, 1.0);
          }
        }
      }

      // Cioci sneaking sweets (+€5 CATCH opportunity!)
      if (npc.id === 'cioci' && !npc.fixingPrankId) {
        if (npc.eatingSweetsTimer > 0) {
          npc.eatingSweetsTimer -= dt;
          npc.waypoints = [];
          npc.isWorking = true;
          if (Math.random() < 0.25) spawnBurst(npc.x, npc.y - 4, '#ff66b2', 1);
          if (npc.eatingSweetsTimer <= 0) {
            const eb = sweetsBowls.find((b) => b.id === npc.eatingBowlId);
            if (eb && eb.cooldown <= 0) eb.cooldown = eb.maxCooldown || 25;
            npc.eatingBowlId = null;
            npc.isWorking = false;
            ciociCandyCooldown = 28 + Math.random() * 12;
            advanceNpcItinerary(npc, false);
          }
        } else if (npc.eatingBowlId) {
          const eb = sweetsBowls.find((b) => b.id === npc.eatingBowlId);
          if (!eb || eb.cooldown > 0) {
            npc.eatingBowlId = null;
          } else if (Math.hypot(eb.x - npc.x, eb.y - npc.y) <= 98) {
            npc.eatingSweetsTimer = 7.5;
            npc.waypoints = [];
            npc.bubbleText = Math.random() < 0.5 ? 'Mmm, just one little sweet...' : "Shhh, nobody's looking!";
            npc.bubbleTimer = 3.2;
            npc.bubbleStyle = 'normal';
          }
        } else {
          ciociCandyCooldown -= dt;
          if (ciociCandyCooldown <= 0) {
            const readyBowls = sweetsBowls.filter((b) => b.cooldown <= 0);
            if (readyBowls.length > 0) {
              const pick = readyBowls[Math.floor(Math.random() * readyBowls.length)];
              npc.eatingBowlId = pick.id;
              const standSpot = pick.id === 'kitchen_sweets'
                ? { x: 348, y: 376 }
                : { x: pick.x - 42, y: pick.y };
              npc.route = navRouteTo(npc, standSpot.x, standSpot.y, standSpot) || [standSpot];
              npc.busyTimer = 0;
              npc.isWorking = false;
              ciociCandyCooldown = 32;
            } else {
              ciociCandyCooldown = 10;
            }
          }
        }
      }

      // === PRANK DETECTION & TIDYING (ALL ADULTS IN SAME ROOM; CIOCI & BABCI SILENT!) ===
      if (!npc.fixingPrankId && npc.kurdeTimer <= 0) {
        const npcRoom = global.GameMap.getRoomAt(npc.x, npc.y);
        const candPranks = pranks
          .filter((p) => p.state === 'messed' && !p.fixerNpcId && p.room === npcRoom)
          .sort((a, b) => Math.hypot(a.x - npc.x, a.y - npc.y) - Math.hypot(b.x - npc.x, b.y - npc.y));
        if (candPranks.length > 0) {
          const p = candPranks[0];
          const isSilentHelper = npc.id === 'cioci' || npc.id === 'babci';
          sendNpcToFixPrank(npc, p, isSilentHelper);
        }
      }

      if (npc.fixingPrankId) {
        const fp = pranks.find((it) => it.id === npc.fixingPrankId);
        if (!fp || fp.state !== 'messed') {
          npc.fixingPrankId = null;
          npc.fixingTimer = 0;
          npc.isProvoked = false;
        } else {
          const dStand = Math.hypot(fp.standX - npc.x, fp.standY - npc.y);
          if (dStand <= 46) {
            npc.route = [];
            npc.isWorking = true;
            npc.facing = lerpAngle(npc.facing, fp.standFacing, dt * 7);
            npc.fixingTimer += dt;
            if (npc.fixingTimer >= 2.2) {
              fp.state = 'clean';
              fp.fixerNpcId = null;
              fp.cooldown = fp.id === 'tree_lights' ? 0.7 : 8.0;
              if (fp.id === 'tree_lights') global.GameMap.treeLightsOff = false;
              if (fp.id === 'study_lamp') global.GameMap.studyLampOff = false;
              spawnBurst(fp.x, fp.y, '#79f2c8', 12);
              if (npc.canCurse) {
                npc.bubbleText = pickVariant('tidy:' + npc.id, TIDY_LINES[npc.id] || TIDY_LINES.daddy);
                npc.bubbleTimer = 1.6;
                npc.bubbleStyle = 'normal';
              }
              npc.fixingPrankId = null;
              npc.fixingTimer = 0;
              npc.isProvoked = false;
              npc.isWorking = false;
              advanceNpcItinerary(npc, false);
            }
          } else if (npc.route.length === 0) {
            npc.route = navRouteTo(npc, fp.standX, fp.standY, {}) || [{ x: fp.standX, y: fp.standY }];
          }
        }
      }

      if (npc.fixingPrankId && npc.isWorking) {
        // Stay facing prop while tidying/fixing!
      } else if (npc.investigateTimer > 0) {
        npc.investigateTimer -= dt;
        // Turn toward heard footsteps & gently scan left-right (+/- 35 deg)!
        const scanOffset = Math.sin(elapsed * 4.5) * 0.58;
        npc.facing = lerpAngle(npc.facing, npc.investigateAngle + scanOffset, dt * 7);
        if (npc.investigateTimer <= 0) {
          npc.isWorking = npc.busyTimer > 0;
        }
      } else if (npc.busyTimer > 0) {
        npc.busyTimer -= dt;
        // Natural periodic look-around glance (+/- 45 deg for 1.2s every 5-7s)
        if (npc.kurdeTimer <= 0 && npc.isWorking) {
          if (npc.glanceTimer > 0) {
            npc.glanceTimer -= dt;
            npc.facing = lerpAngle(npc.facing, npc.targetFacing + npc.glanceOffset, dt * 5);
          } else {
            npc.facing = lerpAngle(npc.facing, npc.targetFacing, dt * 6);
            npc.glanceCooldown -= dt;
            if (npc.glanceCooldown <= 0) {
              npc.glanceTimer = 1.2;
              npc.glanceOffset = (Math.random() < 0.5 ? -1 : 1) * 0.78;
              npc.glanceCooldown = 5.0 + Math.random() * 2.2;
            }
          }
        } else {
          npc.facing = lerpAngle(npc.facing, npc.targetFacing, dt * 6);
        }
        if (npc.busyTimer <= 0 && npc.kurdeTimer <= 0) {
          advanceNpcItinerary(npc, false);
        }
      } else if (npc.route.length > 0) {
        npc.isWorking = false;
        // Corner-stuck watchdog: <10 px progress in 1.1 s -> re-path, then pick another goal
        npc.wdT = (npc.wdT || 0) + dt;
        if (npc.wdT >= 1.1) {
          const stuck = npc.wdX !== undefined && Math.hypot(npc.x - npc.wdX, npc.y - npc.wdY) < 10;
          npc.wdT = 0; npc.wdX = npc.x; npc.wdY = npc.y;
          if (stuck) {
            npc.wdFails = (npc.wdFails || 0) + 1;
            const fin = npc.route[npc.route.length - 1];
            const re = npc.wdFails < 2 ? navRouteTo(npc, fin.x, fin.y, fin) : null;
            if (re) npc.route = re;
            else { npc.wdFails = 0; npc.fixingPrankId = npc.fixingPrankId || null; advanceNpcItinerary(npc, true); }
          } else npc.wdFails = 0;
        }
        if (!npc.route.length) { advanceNpcItinerary(npc, false); }
        const wp = npc.route[0];
        const dx = wp.x - npc.x;
        const dy = wp.y - npc.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 16) {
          npc.route.shift();
          if (npc.route.length === 0) {
            npc.busyTimer = 6.0 + Math.random() * 2.5;
            npc.isWorking = true;
            if (wp.finalSpot) {
              npc.targetFacing = wp.finalSpot.facing;
              npc.taskLabel = wp.finalSpot.task;
            }
          }
        } else {
          const vx = (dx / dist) * npc.speed * dt;
          const vy = (dy / dist) * npc.speed * dt;
          const res = global.GameMap.resolveMovement(npc.x, npc.y, vx, vy, npc.r);
          const moved = Math.hypot(res.x - npc.x, res.y - npc.y);
          npc.x = res.x;
          npc.y = res.y;
          npc.targetFacing = Math.atan2(dy, dx);
          npc.facing = lerpAngle(npc.facing, npc.targetFacing, dt * 8);
          npc.walkPhase += dt * 8;

          // Collision-safe obstacle steering: NEVER bypass resolveMovement (prevents clipping under kitchen table!)
          if (moved < 0.25) {
            npc.stuckTimer += dt;
            const baseAng = Math.atan2(dy, dx);
            const steerSide = npc.steerDir || 1;
            const tryOffsets = [steerSide * 1.15, steerSide * 1.57, -steerSide * 1.15, -steerSide * 1.57, steerSide * 2.2];
            let steered = false;
            for (const off of tryOffsets) {
              const svx = Math.cos(baseAng + off) * npc.speed * dt;
              const svy = Math.sin(baseAng + off) * npc.speed * dt;
              const sres = global.GameMap.resolveMovement(npc.x, npc.y, svx, svy, npc.r);
              if (Math.hypot(sres.x - npc.x, sres.y - npc.y) > 0.35) {
                npc.x = sres.x;
                npc.y = sres.y;
                npc.facing = lerpAngle(npc.facing, baseAng + off, dt * 8);
                npc.steerDir = off >= 0 ? 1 : -1;
                steered = true;
                break;
              }
            }
            if (!steered && npc.stuckTimer > 1.2) {
              npc.steerDir = -(npc.steerDir || 1);
              npc.stuckTimer = 0;
              if (npc.route.length > 1) {
                npc.route.shift();
              } else {
                advanceNpcItinerary(npc, false);
              }
            }
          } else {
            npc.stuckTimer = 0;
          }
        }
      } else {
        advanceNpcItinerary(npc, false);
      }

      if (gameState !== 'playing') continue;

      const distToPlayer = Math.hypot(player.x - npc.x, player.y - npc.y);
      const hasLOS = global.GameMap.hasLineOfSight(npc.x, npc.y, player.x, player.y);

      // === EAVESDROPPING FOR DADDY & ANIKA ===
      if (npc.canCurse && npc.kurdeTimer <= 0 && npc.pounceCooldown <= 0) {
        // HARD RULE: Daddy & Anika NEVER curse unless Nathaniel is physically hidden behind cover!
        if (!player.hidingCoverId || canNpcSeePlayer(npc)) {
          // HARD RULE: Standing in front / in plain sight -> NEVER curse!
          npc.eavesdropTime = 0;
          npc.setupSaid = false;
          if (distToPlayer < 135 && hasLOS && npc.politeCooldown <= 0 && npc.bubbleTimer <= 0) {
            npc.politeCooldown = 8;
            npc.bubbleText = spotLine(npc); // v2.0.11: own spotting line per character
            npc.bubbleTimer = 2.4;
            npc.bubbleStyle = 'normal';
          }
        } else {
          const sameRoom = global.GameMap.getRoomAt(player.x, player.y) === global.GameMap.getRoomAt(npc.x, npc.y);
          if ((sameRoom && distToPlayer < 330) || distToPlayer < 245) {
            player.listeningToNpcId = npc.id;
            npc.eavesdropTime += dt * (npc.isProvoked ? 2.5 : 1.0);

            if (!npc.setupSaid && npc.eavesdropTime >= npc.eavesdropThreshold - 1.1) {
              npc.setupSaid = true;
              const setupTxt = npc.id === 'anika'
                ? 'Careful with the hot tray...'
                : DADDY_KURDE_LINES[Math.floor(Math.random() * DADDY_KURDE_LINES.length)].setup;
              npc.bubbleText = setupTxt;
              npc.bubbleTimer = 1.2;
              npc.bubbleStyle = 'normal';
            }

            if (npc.eavesdropTime >= npc.eavesdropThreshold) {
              triggerKurdeEvent(npc);
            }
          } else {
            npc.eavesdropTime = Math.max(0, npc.eavesdropTime - dt * 0.5);
          }
        }
      }

      // === VISION CONE SPOTTING FOR CIOCI & BABCI (Transition-only + 18s speech cooldown!) ===
      if (!npc.canCurse && !npc.fixingPrankId && !player.hidingCoverId && player.invulnTimer <= 0 && npc.spotCooldown <= 0) {
        if (seesNow && npc.unseenTimer >= 4.0) {
          npc.unseenTimer = 0;
          npc.spotCooldown = 8.0;
          npc.busyTimer = 1.6;
          npc.isWorking = false;
          const angToPlayer = Math.atan2(player.y - npc.y, player.x - npc.x);
          npc.facing = angToPlayer;
          npc.targetFacing = angToPlayer;
          player.invulnTimer = 3.5;

          const canSpeakSpot = npc.spotSpeechCooldown <= 0;
          if (canSpeakSpot) npc.spotSpeechCooldown = 18.0;

          if (npc.id === 'cioci') {
            combo = 0;
            if (canSpeakSpot) {
              npc.bubbleText = spotLine(npc); // v2.0.11 bubble text varies; cioci_caught voice unchanged
              npc.bubbleTimer = 2.8;
              npc.bubbleStyle = 'normal';
              audio.sfxCaught();
              audio.speak('cioci_caught', false, null, getSpeakerVolume(npc));
            }
            // No teleport/shove — just reset combo cleanly in place!
            floatingTexts.push({
              x: player.x, y: player.y - 34,
              text: 'Caught! Combo Reset',
              color: '#9bf6df', life: 1.5, maxLife: 1.5,
            });
          } else if (npc.id === 'babci') {
            if (canSpeakSpot) {
              const sp = pickVariant('babci-spot-voice', BABCI_SPOTS);
              npc.bubbleText = spotLine(npc); // v2.0.11 bubble text varies; Babci voice unchanged
              npc.bubbleTimer = 2.8;
              npc.bubbleStyle = 'normal';
              audio.speak(sp.voice, false, null, getSpeakerVolume(npc));
            }
          }
        } else if (seesNow) {
          npc.unseenTimer = 0;
        }
      }
    }

    // 2b. Footprints fade
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }

    // 3. Particles & Floating Texts
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'coin' || p.type === 'spark') p.vy += 150 * dt;
    }

    // Soft separation: adults never stack, they make room for Nathaniel, and so do the animals (v2.0.7)
    if (gameState === 'playing') {
      for (let i = 0; i < npcs.length; i++) for (let j = i + 1; j < npcs.length; j++) {
        const a = npcs[i], b = npcs[j];
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= 34) continue;
        if (d < 0.01) { dx = 1; dy = 0; d = 1; }
        const push = (34 - d) * 0.5 * Math.min(1, dt * 8) + 0.4;
        let r = global.GameMap.resolveMovement(a.x, a.y, -dx / d * push, -dy / d * push, a.r); a.x = r.x; a.y = r.y;
        r = global.GameMap.resolveMovement(b.x, b.y, dx / d * push, dy / d * push, b.r); b.x = r.x; b.y = r.y;
      }
      if (!player.hidingCoverId && player.pounceTimer <= 0) {
        for (const n of npcs) {
          const dx = n.x - player.x, dy = n.y - player.y, d = Math.hypot(dx, dy);
          if (d < 34 && d > 0.01) {
            const push = (34 - d) * Math.min(1, dt * 6) + 0.3;
            const r = global.GameMap.resolveMovement(n.x, n.y, dx / d * push, dy / d * push, n.r); n.x = r.x; n.y = r.y;
          }
        }
      }
      // v2.0.7: animals are NOT a carpet — same collision as people.
      // Sky/Wednesday shift aside when Nathaniel bumps them (like adults do),
      // and Nathaniel himself is stopped if the animal has nowhere to go.
      const pets = housePets.list();
      const separatePair = (a, b, minD, aShare) => {
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= minD) return;
        if (d < 0.01) { dx = 1; dy = 0.35; d = Math.hypot(dx, dy); }
        const push = (minD - d) * Math.min(1, dt * 10) + 0.4;
        let r = global.GameMap.resolveMovement(a.x, a.y, -dx / d * push * aShare, -dy / d * push * aShare, a.r);
        a.x = r.x; a.y = r.y;
        r = global.GameMap.resolveMovement(b.x, b.y, dx / d * push * (1 - aShare), dy / d * push * (1 - aShare), b.r);
        b.x = r.x; b.y = r.y;
      };
      if (player.pounceTimer <= 0) {
        for (const pet of pets) separatePair(player, pet, player.r + pet.r, 0.3);
      }
      for (const n of npcs) for (const pet of pets) separatePair(n, pet, n.r + pet.r, 0.5);
      if (pets.length > 1) separatePair(pets[0], pets[1], pets[0].r + pets[1].r, 0.5);
    }

    for (let i = noiseRings.length - 1; i >= 0; i--) {
      const nr = noiseRings[i];
      nr.life -= dt;
      nr.r = 10 + (1 - nr.life / nr.maxLife) * (nr.maxR - 10);
      if (nr.life <= 0) noiseRings.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.life -= dt;
      ft.y -= 34 * dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    // 4. Update Pounce / Boo Button
    if (gameState === 'playing') {
      const target = findPounceTarget();
      if (target) {
        btnPounce.classList.add('ready');
        if (target.mode === 'boo') {
          pounceLabelEl.textContent = 'BOO!';
          pounceSubEl.textContent = '€1';
        } else {
          const fastBonus = (target.npc.kurdeMax - target.npc.kurdeTimer) <= 2.8;
          pounceLabelEl.textContent = 'POUNCE!';
          pounceSubEl.textContent = fastBonus ? 'BONUS €2!' : '€1';
        }
      } else {
        btnPounce.classList.remove('ready');
        pounceLabelEl.textContent = 'POUNCE!';
        pounceSubEl.textContent = '€1';
      }
      updateHudUI();
    }

    const targetCamX = gameState === 'menu' ? 740 + Math.sin(elapsed * 0.25) * 180 : player.x;
    const targetCamY = gameState === 'menu' ? 520 + Math.cos(elapsed * 0.2) * 120 : player.y;
    if (!cam.frozen) {
    cam.x += (targetCamX - cam.x) * Math.min(1, dt * 6);
    cam.y += (targetCamY - cam.y) * Math.min(1, dt * 6);
    }
  }

  // ==================== RENDER LOOP ====================
  // v2.0.9: full-screen world with padding OUTSIDE the board. The HUD,
  // joystick and buttons overlay the world normally, but the camera may
  // overscroll past every board edge by the pad* amounts (screen px), so
  // when Nathaniel stands at the very top/bottom/left/right of the house or
  // yard, the board edge moves inward and the controls land on the snow
  // outside the board instead of covering him. No inset frame, no clipping.
  const view = {
    w: 300, h: 400, dpr: 1,
    padTop: 92, padBottom: 160, padLeft: 145, padRight: 252,
  };
  let safeProbe = null;
  function safeAreaInsets() {
    if (!safeProbe) {
      safeProbe = document.createElement('div');
      safeProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);' +
        'padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);';
      document.body.appendChild(safeProbe);
    }
    const cs = getComputedStyle(safeProbe);
    return {
      top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0, right: parseFloat(cs.paddingRight) || 0,
    };
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    view.dpr = dpr;
    view.w = w;
    view.h = h;

    const safe = safeAreaInsets();
    const landscapeShort = h < 500 && w > h;
    // Control sizes mirror the CSS clamps in style.css (v2.0.8 scaling kept),
    // so the world padding always matches the real joystick/button extents.
    const joy = landscapeShort ? 104 : Math.max(96, Math.min(132, w * 0.32));
    const btnPounce = landscapeShort ? 80 : Math.max(76, Math.min(96, w * 0.235));
    const btnHide = landscapeShort ? 62 : Math.max(56, Math.min(74, w * 0.18));
    const btnTiptoe = landscapeShort ? 52 : Math.max(46, Math.min(60, w * 0.145));
    const btnGap = Math.max(5, Math.min(9, w * 0.018));
    const actionW = btnTiptoe + btnHide + btnPounce + btnGap * 2;
    const shellBottom = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--bottom-padding')) || 0;
    const bottomOffset = Math.max(12, safe.bottom, shellBottom);

    // How far past each board edge the camera may overscroll (screen px).
    // Top: clear of the HUD (yard adds its energy bar). Bottom: clear of the
    // joystick and of the prank pill that pops up above the action buttons.
    // Left/right on phones: clear of the joystick / the whole button cluster,
    // so those controls sit on the snow outside the board at the side edges.
    view.padTop = safe.top + (yard.active ? 165 : landscapeShort ? 70 : 92);
    view.padBottom = bottomOffset + Math.max(joy, btnPounce + 48) + 10;
    if (w < 900) {
      view.padLeft = Math.min(170, safe.left + 20 + joy);
      view.padRight = Math.min(280, safe.right + 20 + actionW);
    } else {
      view.padLeft = safe.left + 64;
      view.padRight = safe.right + 72;
    }

    if (w < 600) {
      cam.zoom = Math.max(0.76, Math.min(0.95, w / 460));
    } else {
      cam.zoom = Math.max(0.84, Math.min(1.06, w / 1280));
    }
  }

  // Camera centre clamped to the board EXPANDED by the world padding: the
  // view may slide past the edge until the board edge is pad* px inside the
  // screen, which is exactly where the HUD/controls stop covering Nathaniel.
  function cameraCenter(camX, camY, worldW, worldH) {
    const halfW = (view.w / cam.zoom) / 2;
    const halfH = (view.h / cam.zoom) / 2;
    const axis = (value, half, world, padStart, padEnd) => {
      const min = half - padStart / cam.zoom;
      const max = world - half + padEnd / cam.zoom;
      if (min > max) return world / 2; // whole board fits: centre it
      return Math.max(min, Math.min(max, value));
    };
    return {
      x: axis(camX, halfW, worldW, view.padLeft, view.padRight),
      y: axis(camY, halfH, worldH, view.padTop, view.padBottom),
      halfW, halfH,
    };
  }

  // Snowy padding in world space, drawn under the board: drifts, sparkles
  // and the odd pine outside the walls/fence. Deterministic per grid cell so
  // it scrolls with the world instead of swimming across the screen.
  function drawExteriorSnow(left, top, right, bottom, worldW, worldH, base, shade) {
    ctx.fillStyle = base;
    ctx.fillRect(left, top, right - left, bottom - top);
    const step = 92;
    const x0 = Math.floor(left / step) * step;
    const y0 = Math.floor(top / step) * step;
    for (let gy = y0; gy < bottom + step; gy += step) {
      for (let gx = x0; gx < right + step; gx += step) {
        const seed = Math.sin(gx * 0.371 + gy * 0.917) * 43758.5453;
        const rnd = seed - Math.floor(seed);
        const px = gx + 18 + rnd * 56;
        const py = gy + 16 + ((rnd * 7.13) % 1) * 58;
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.ellipse(px, py, 30 + rnd * 26, 9 + rnd * 7, rnd * 0.6 - 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(px - 14 + rnd * 28, py - 12, 1.6, 0, Math.PI * 2);
        ctx.arc(px + 10 - rnd * 18, py + 9, 1.2, 0, Math.PI * 2);
        ctx.fill();
        // a pine here and there, only well clear of the board itself
        const outside = px < -42 || px > worldW + 42 || py < -42 || py > worldH + 42;
        if (outside && rnd > 0.68) {
          ctx.fillStyle = '#5a3c22';
          ctx.fillRect(px - 3, py + 8, 6, 12);
          ctx.fillStyle = '#1d5c38';
          for (const [ty, hw, hh] of [[8, 22, 24], [-8, 17, 22], [-22, 12, 18]]) {
            ctx.beginPath();
            ctx.moveTo(px, py + ty - hh);
            ctx.lineTo(px - hw, py + ty + 6);
            ctx.lineTo(px + hw, py + ty + 6);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = 'rgba(244, 248, 255, 0.9)';
          ctx.beginPath();
          ctx.moveTo(px, py - 40);
          ctx.lineTo(px - 6, py - 30);
          ctx.lineTo(px + 6, py - 30);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }
  view.drawExteriorSnow = drawExteriorSnow;
  view.cameraCenter = cameraCenter;

  function render(dt) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    ctx.clearRect(0, 0, vw, vh);

    if (yard.active) {
      yard.render(ctx, vw, vh, cam.zoom, view);
      return;
    }
    const centre = cameraCenter(cam.x, cam.y, global.GameMap.WORLD_W, global.GameMap.WORLD_H);
    const cx = centre.x;
    const cy = centre.y;

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cx, -cy);

    // snow outside the house walls (the world padding), then the house itself
    drawExteriorSnow(cx - centre.halfW, cy - centre.halfH, cx + centre.halfW, cy + centre.halfH,
      global.GameMap.WORLD_W, global.GameMap.WORLD_H, '#dcebf7', 'rgba(150, 185, 220, 0.35)');

    global.GameMap.drawHouseFloorAndWalls(ctx, elapsed, dt);

    // Draw expanding footstep sound-wave rings!
    const nearPrank = gameState === 'playing' ? findNearestPrank() : null;
    global.GameMap.drawPrankProps(ctx, pranks, nearPrank ? nearPrank.id : null, elapsed);
    housePets.draw(ctx, gameState === 'playing' && !yard.active && !player.hidingCoverId && (function () { const n = housePets.nearest(player.x, player.y); return n && n.id === 'fish'; })());
    // Front door to the Winter Yard (top wall, left of centre)
    global.GameMap.drawExteriorDoor(ctx, elapsed, findNearDoor());

    // Delicate tiptoe / Sugar Rush footprints
    for (const fp of footprints) {
      const a = Math.max(0, (fp.life / fp.maxLife) * 0.45);
      ctx.fillStyle = fp.sugar ? `rgba(255, 115, 185, ${a})` : `rgba(255, 245, 215, ${a})`;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, fp.sugar ? 3.2 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const nr of noiseRings) {
      ctx.save();
      const alpha = Math.max(0, (nr.life / nr.maxLife) * 0.65);
      ctx.strokeStyle = `rgba(255, 240, 170, ${alpha})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(nr.x, nr.y + 12, nr.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const npc of npcs) {
      drawVisionCone(ctx, npc);
    }

    const readyTarget = gameState === 'playing' ? findPounceTarget() : null;
    for (const npc of npcs) {
      drawNpcActionRings(ctx, npc, readyTarget && readyTarget.npc === npc);
    }

    const hideStatusNow = gameState === 'playing' ? getHideStatus() : null;
    const nearCover = (hideStatusNow && hideStatusNow.mode === 'can_hide') ? hideStatusNow.cover : null;

    const drawList = [];
    for (const cov of global.GameMap.COVER_FURNITURE) {
      const sortY = (cov.id === 'table' && player.hidingCoverId !== 'table') ? (cov.y + 18) : (cov.y + cov.h);
      drawList.push({ kind: 'cover', cov, y: sortY });
    }
    for (const n of npcs) {
      drawList.push({ kind: 'npc', npc: n, y: n.y + 18 });
    }
    if (!player.hidingCoverId) {
      drawList.push({ kind: 'player', y: player.y + 16 });
    }

    drawList.sort((a, b) => a.y - b.y);

    for (const item of drawList) {
      if (item.kind === 'cover') {
        const c = item.cov;
        const isOccupied = player.hidingCoverId === c.id;
        const isNearby = nearCover && nearCover.id === c.id;
        global.GameMap.drawFurnitureItem(ctx, c, elapsed, isNearby, isOccupied);

        if (isOccupied) {
          let nearestNpc = npcs[0];
          let minD = 99999;
          for (const n of npcs) {
            const d = Math.hypot(n.x - c.peekX, n.y - c.peekY);
            if (d < minD) { minD = d; nearestNpc = n; }
          }
          const lookAng = nearestNpc ? Math.atan2(nearestNpc.y - c.peekY, nearestNpc.x - c.peekX) : -Math.PI / 2;
          global.Characters.drawPeekingNathaniel(ctx, c.peekX, c.peekY, lookAng, elapsed);

          const badgeTxt = player.listeningToNpcId ? '👂 LISTENING...' : `${c.icon} HIDING`;
          drawPeekingBadge(ctx, c.peekX, c.peekY + 26, badgeTxt, !!player.listeningToNpcId);
        }
      } else if (item.kind === 'player') {
        const pounceArc = player.pounceTimer > 0 ? 1 - (player.pounceTimer / player.pounceDur) : 0;
        global.Characters.drawCharacterSprite(ctx, 'nathaniel', player.x, player.y, {
          facing: player.facing,
          walkPhase: player.walkPhase,
          pouncing: player.pounceTimer > 0,
          pounceArc,
          time: elapsed,
        });
        global.Characters.drawNameTag(ctx, 'nathaniel', player.x, player.y, null);
      } else if (item.kind === 'npc') {
        const n = item.npc;
        global.Characters.drawCharacterSprite(ctx, n.id, n.x, n.y, {
          facing: n.facing,
          walkPhase: n.walkPhase,
          kurdeActive: n.kurdeTimer > 0,
          working: n.isWorking,
          time: elapsed,
        });
        let extra = null;
        if (n.kurdeTimer > 0) {
          extra = { text: '! KURDE !', bg: '#d9383a', border: '#ffe566' };
        } else if (readyTarget && readyTarget.npc === n && readyTarget.mode === 'boo') {
          extra = { text: '💶 BOO!', bg: '#d98a00', border: '#fff2a6' };
        } else if (n.id === 'cioci' && n.eatingSweetsTimer > 0) {
          extra = { text: '🍬🤫 +€5!', bg: '#d92678', border: '#ffe866' };
        } else if (n.fixingPrankId) {
          extra = { text: n.isWorking ? '🔧 Tidying...' : '💢 Hey!', bg: '#b83227', border: '#ffe47a' };
        } else if (n.investigateTimer > 0) {
          extra = { text: '👂 ?', bg: '#c97b12', border: '#fff2a6' };
        } else if (n.busyTimer > 0 && n.taskLabel) {
          extra = { text: n.taskLabel, bg: 'rgba(20, 42, 34, 0.88)', border: 'rgba(255, 224, 130, 0.5)' };
        }
        global.Characters.drawNameTag(ctx, n.id, n.x, n.y, extra);
      }
    }

    if (player.listeningToNpcId && player.hidingCoverId) {
      const targetNpc = npcs.find((n) => n.id === player.listeningToNpcId);
      const cov = global.GameMap.getCoverById(player.hidingCoverId);
      if (targetNpc && cov) {
        drawEavesdropWaves(ctx, targetNpc.x, targetNpc.y - 16, cov.peekX, cov.peekY, elapsed);
      }
    }

    const nearBowlDraw = gameState === 'playing' ? findNearestSweetsBowl() : null;
    global.GameMap.drawSweetsBowls(ctx, sweetsBowls, nearBowlDraw ? nearBowlDraw.id : null, elapsed);
    global.GameMap.drawWarmLighting(ctx, elapsed);
    // v2.0.20: prank prompts on TOP of furniture/tree — never clipped.
    if (global.GameMap.drawPrankPrompts) {
      global.GameMap.drawPrankPrompts(ctx, pranks, nearPrank ? nearPrank.id : null, elapsed);
    }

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

    if (player.bubbleTimer > 0 && gameState === 'playing') {
      const cov = player.hidingCoverId ? global.GameMap.getCoverById(player.hidingCoverId) : null;
      const bx = cov ? cov.peekX : player.x;
      const by = cov ? cov.peekY + 24 : player.y;
      global.Characters.drawSpeechBubble(ctx, player.bubbleText, bx, by, player.bubbleStyle);
    }
    for (const n of npcs) {
      if (n.bubbleTimer > 0) {
        global.Characters.drawSpeechBubble(ctx, n.bubbleText, n.x, n.y, n.bubbleStyle);
      }
    }

    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.font = '900 20px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#3b1d00';
      ctx.lineWidth = 4;
      // v2.0.1: clamp floating text inside viewport; v2.0.9: below the HUD too
      let fx = ft.x, fy = ft.y;
      { const m = ctx.getTransform(), s = m.a || 1, hw = ctx.measureText(ft.text).width / 2;
        const l = s * (fx - hw) + m.e, r = s * (fx + hw) + m.e, t = m.d * (fy - 20) + m.f;
        const minX = 6 * view.dpr, maxX = (view.w - 6) * view.dpr, minY = (view.padTop + 6) * view.dpr;
        if (l < minX) fx += (minX - l) / s; else if (r > maxX) fx -= (r - maxX) / s;
        if (t < minY) fy += (minY - t) / s; }
      ctx.strokeText(ft.text, fx, fy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, fx, fy);
      ctx.restore();
    }

    ctx.restore();

    if (gameState === 'playing') {
      if (player.stealingBowlId) {
      const frac = Math.min(1, player.stealTimer / 1.4);
      const bx = player.x - 36;
      const by = player.y - 46;
      ctx.save();
      ctx.fillStyle = 'rgba(20, 12, 28, 0.85)';
      ctx.fillRect(bx, by, 72, 10);
      ctx.fillStyle = '#ff5ca8';
      ctx.fillRect(bx + 1.5, by + 1.5, (72 - 3) * frac, 7);
      ctx.strokeStyle = '#fff099';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(bx, by, 72, 10);
      ctx.restore();
    }
    drawOffscreenKurdeIndicators(ctx, cx, cy, vw, vh);
    }
  }

  function drawPeekingBadge(ctx, x, y, text, listening) {
    ctx.save();
    ctx.font = '800 10.5px Nunito, sans-serif';
    const w = ctx.measureText(text).width + 14;
    ctx.fillStyle = listening ? 'rgba(26, 76, 130, 0.95)' : 'rgba(22, 48, 88, 0.92)';
    ctx.strokeStyle = listening ? '#ffe566' : '#8ec0ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 9, w, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawEavesdropWaves(ctx, x1, y1, x2, y2, time) {
    ctx.save();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const dist = Math.hypot(x2 - x1, y2 - y1);
    for (let i = 0; i < 3; i++) {
      const t = ((time * 0.9 + i * 0.33) % 1);
      const px = x1 + Math.cos(ang) * (28 + t * (dist - 50));
      const py = y1 + Math.sin(ang) * (28 + t * (dist - 50));
      const alpha = Math.sin(t * Math.PI) * 0.78;
      ctx.strokeStyle = `rgba(255, 224, 110, ${alpha})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px, py, 9 + t * 8, ang - 0.65, ang + 0.65);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawVisionCone(ctx, npc) {
    ctx.save();
    ctx.translate(npc.x, npc.y + 6);
    const halfAng = npc.visionAngle * 0.55;
    const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, npc.visionRange);
    grad.addColorStop(0, `rgba(${npc.visionColor}, 0.28)`);
    grad.addColorStop(1, `rgba(${npc.visionColor}, 0.02)`);
    ctx.fillStyle = grad;
    // v2.0.1: raycast polygon clipped to walls
    const N = 22, R = npc.visionRange, ox = npc.x, oy = npc.y + 6;
    const walls = global.GameMap.WALLS || [];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i <= N; i++) {
      const a = npc.facing - halfAng + (2 * halfAng * i) / N;
      const dx = Math.cos(a), dy = Math.sin(a);
      let tMax = R;
      for (const w of walls) {
        let t0 = 0, t1 = tMax, ok = true;
        if (Math.abs(dx) < 1e-9) { if (ox < w.x || ox > w.x + w.w) ok = false; }
        else { let ta = (w.x - ox) / dx, tb = (w.x + w.w - ox) / dx; if (ta > tb) { const q = ta; ta = tb; tb = q; } t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); }
        if (ok && Math.abs(dy) < 1e-9) { if (oy < w.y || oy > w.y + w.h) ok = false; }
        else if (ok) { let ta = (w.y - oy) / dy, tb = (w.y + w.h - oy) / dy; if (ta > tb) { const q = ta; ta = tb; tb = q; } t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); }
        if (ok && t0 <= t1 && t0 > 0.5) tMax = t0;
      }
      ctx.lineTo(dx * tMax, dy * tMax);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(${npc.visionColor}, 0.34)`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawNpcActionRings(ctx, npc, isReady) {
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
    }
    if (isReady) {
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
    // v2.0.9: full-screen view; indicators stay clear of HUD and controls
    const pcx = vw / 2, pcy = vh / 2;
    for (const npc of npcs) {
      if (npc.kurdeTimer <= 0) continue;
      const sx = (npc.x - cx) * cam.zoom + pcx;
      const sy = (npc.y - cy) * cam.zoom + pcy;
      const margin = 48;
      if (sx > margin && sx < vw - margin && sy > view.padTop + 30 && sy < vh - view.padBottom - 30) continue;

      const ang = Math.atan2(sy - pcy, sx - pcx);
      const ix = Math.max(82, Math.min(vw - 82, pcx + Math.cos(ang) * (vw / 2 - 72)));
      const iy = Math.max(view.padTop + 26,
        Math.min(vh - view.padBottom - 26, pcy + Math.sin(ang) * (vh / 2 - 30)));
      const meters = Math.max(1, Math.round(Math.hypot(npc.x - player.x, npc.y - player.y) / 45));

      ctx.save();
      const pulse = 1 + Math.sin(elapsed * 12) * 0.06;
      ctx.translate(ix, iy);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#d9383a';
      ctx.strokeStyle = '#ffe566';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-74, -18, 148, 36, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 12.5px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const who = npc.id === 'daddy' ? 'Daddy' : 'Mummy';
      ctx.fillText(`! KURDE ! ${who} • ${meters}m`, 0, 0.5);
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
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyH') {
        e.preventDefault();
        toggleCoverAction();
      } else if (e.code === 'KeyF' || e.code === 'KeyQ') {
        triggerContextualAction();
      } else if (e.code === 'KeyC') {
        player.tiptoeToggle = !player.tiptoeToggle;
        updateHudUI();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        setScreen('paused');
      }
    } else if (gameState === 'paused' && (e.code === 'Escape' || e.code === 'KeyP')) {
      setScreen('playing');
    } else if ((gameState === 'paused' || gameState === 'menu') && e.code === 'KeyF') {
      toggleFullscreen(); // v2.0.23: F in pause/main menu (in game F stays the context action)
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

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

  if (btnTiptoe) {
    btnTiptoe.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.unlock();
      player.tiptoeToggle = !player.tiptoeToggle;
      updateHudUI();
    });
  }

  btnHide.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    toggleCoverAction();
  });

  btnPounce.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerPounce();
  });

  document.querySelectorAll('.dur-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dur-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const rawSec = Number(btn.getAttribute('data-seconds')); selectedDuration = Number.isNaN(rawSec) ? 300 : rawSec;
    });
  });

  btnPlay.addEventListener('click', () => {
    audio.unlock();
    resetRound();
    setScreen('playing');
    audio.startMusic();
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

  if (btnFinishPause) {
    btnFinishPause.addEventListener('click', () => {
      finishRound();
    });
  }

  if (btnPrank) {
    // One action per tap: pointerdown fires it, the trailing touchend/click (ghost click) is swallowed
    btnPrank.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      triggerContextualAction();
    });
    ['click', 'touchstart', 'touchend'].forEach((t) => btnPrank.addEventListener(t, (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false }));
  }

  btnMenuPause.addEventListener('click', () => {
    audio.stopMusic();
    setScreen('menu');
  });

  // v2.0.23: one fullscreen toggle, two buttons — labelled in the
  // pause menu, corner icon in the main menu. Label/icon follow the
  // real state (fullscreenchange), so leaving with Esc or the system
  // gesture stays in sync; toggling never touches pause/game state.
  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function syncFullscreenButtons() {
    const fs = isFullscreen();
    if (btnFullscreenPause) btnFullscreenPause.textContent = fs ? '🗗 EXIT FULLSCREEN' : '⛶ FULLSCREEN';
    if (btnFullscreenMenu) {
      btnFullscreenMenu.setAttribute('aria-label', fs ? 'Exit fullscreen' : 'Enter fullscreen');
      btnFullscreenMenu.title = fs ? 'Exit fullscreen' : 'Fullscreen';
      const expand = btnFullscreenMenu.querySelector('.fs-icon-expand');
      const compress = btnFullscreenMenu.querySelector('.fs-icon-compress');
      if (expand) expand.classList.toggle('hidden', fs);
      if (compress) compress.classList.toggle('hidden', !fs);
    }
  }
  function toggleFullscreen() {
    try {
      if (isFullscreen()) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) { const r = exit.call(document); if (r && r.catch) r.catch(() => {}); }
      } else {
        const el = document.documentElement;
        const req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (req) { const r = req.call(el); if (r && r.catch) r.catch(() => {}); }
      }
    } catch (e) { /* fullscreen refused (iframe/permissions) — game carries on */ }
    setTimeout(syncFullscreenButtons, 60);
  }
  const fullscreenSupported = !!(document.documentElement.requestFullscreen ||
    document.documentElement.webkitRequestFullscreen);
  if (!fullscreenSupported) {
    if (btnFullscreenPause) btnFullscreenPause.classList.add('hidden');
    if (btnFullscreenMenu) btnFullscreenMenu.classList.add('hidden');
  } else {
    if (btnFullscreenPause) btnFullscreenPause.addEventListener('click', toggleFullscreen);
    if (btnFullscreenMenu) btnFullscreenMenu.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', syncFullscreenButtons);
    document.addEventListener('webkitfullscreenchange', syncFullscreenButtons);
    syncFullscreenButtons();
  }

  if (btnCreditsGotIt) btnCreditsGotIt.addEventListener('click', () => {
    creditsPopup.classList.add('hidden');
    btnPlayAgain.focus();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && creditsPopup && !creditsPopup.classList.contains('hidden')) {
      creditsPopup.classList.add('hidden');
      btnPlayAgain.focus();
    }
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

  // Clean QA & Audit Hook
  global.__NATHANIEL_DEBUG__ = {
    yard: () => yard,
    pets: () => housePets,
    enterYardNow: () => { player.x = HOUSE_DOOR.x; player.y = HOUSE_DOOR.y + 10; return enterYard(); },
    contextAction: () => triggerContextualAction(),
    slash: () => triggerPounce(),
    npcPos: () => npcs.map((n) => ({ id: n.id, x: n.x, y: n.y, kurde: n.kurdeTimer > 0, room: global.GameMap.getRoomAt(n.x, n.y) })),
    getState: () => ({
      gameState,
      euros,
      timeLeft,
      combo,
      totalPounces,
      player: {
        x: Math.round(player.x),
        y: Math.round(player.y),
        dir: global.Characters.angleToDir(player.facing),
        hidingCoverId: player.hidingCoverId,
        listeningToNpcId: player.listeningToNpcId,
        room: global.GameMap.getRoomAt(player.x, player.y),
      },
      npcs: npcs.map((n) => ({
        id: n.id,
        room: n.room,
        actualRoom: global.GameMap.getRoomAt(n.x, n.y),
        x: Math.round(n.x),
        y: Math.round(n.y),
        dir: global.Characters.angleToDir(n.facing),
        isWorking: n.isWorking,
        kurdeTimer: Number(n.kurdeTimer.toFixed(2)),
        eavesdropTime: Number(n.eavesdropTime.toFixed(2)),
        pounceCooldown: Number(n.pounceCooldown.toFixed(1)),
        bubbleText: n.bubbleText,
      })),
      earningsByNpc: { ...earningsByNpc },
    }),
    getAudioState: () => ({
      activeVoiceKey: audio.activeVoiceKey,
      lastAnimalSound: audio.lastAnimalSound || null,
      barkBufferLoaded: !!audio.barkBuffer, // v2.0.13: real bark MP3 decoded
      voiceMix: audio.getVoiceMix ? audio.getVoiceMix() : [],
      sneakyActiveOrQueued: audio.isVoicePlaying('nath_sneaky'),
      sneakyCooldown: Number(sneakyCooldown.toFixed(2)),
      playerBubble: player.bubbleText,
      playerHiding: !!player.hidingCoverId,
    }),
    triggerSneakyLineNow: () => maybePlaySneakyLine(true),
    dogBarkNow: (pitch) => audio.sfxDogBark({ pitch: pitch || 1, volume: 1, count: 2, growl: true }), // v2.0.13 QA
    // v2.0.15 QA: Sky growls quietly indoors, never barks; fridge geometry
    getSkyGrowlState: () => ({ growls: skyGrowlCount, cd: Number(skyGrowlCd.toFixed(2)), wasNear: skyWasNear,
      sky: { x: Math.round(housePets.sky.x), y: Math.round(housePets.sky.y), state: housePets.sky.state,
        wrrT: Number((housePets.sky.wrrT || 0).toFixed(2)), alertT: Number((housePets.sky.alertT || 0).toFixed(2)) },
      lastAnimalSound: audio.lastAnimalSound || null }),
    getFridgeState: () => {
      const f = global.GameMap.STATIC_PROPS.find((p) => p.id === 'fridge');
      const counter = global.GameMap.STATIC_PROPS.find((p) => p.id === 'counter');
      const prank = pranks.find((p) => p.id === 'kitchen_fridge');
      return { fridge: { ...f }, counter: { ...counter }, stoveBottom: counter.y + 56,
        gapBelowStove: f.y - (counter.y + 56),
        prank: { x: prank.x, y: prank.y, standX: prank.standX, standY: prank.standY, standFacing: prank.standFacing, state: prank.state },
        standFree: global.GameMap.isCircleFree(prank.standX, prank.standY, 15) };
    },
    // v2.0.10 QA: fire a voice line / inspect the ducking mix directly
    speakVoiceNow: (key, vol) => audio.speak(key, true, null, typeof vol === 'number' ? vol : 1.0),
    getVoiceMix: () => (audio.getVoiceMix ? audio.getVoiceMix() : []),
    exitCoverNow: (dx, dy) => exitCover(dx, dy),
    setTiptoe: (on) => { player.tiptoeToggle = !!on; player.isTiptoe = !!on; updateHudUI(); },
    emitNoiseNow: () => emitFootstepNoise(player.x, player.y),
    getNpcInvestigate: (id) => {
      const n = npcs.find((it) => it.id === id);
      return n ? { investigateTimer: Number(n.investigateTimer.toFixed(2)), facing: n.facing, bubble: n.bubbleText } : null;
    },
    awardEurosAndCheckMiniGame: (amount) => {
      euros += amount;
      updateHudUI();
      checkMiniGameUnlocks();
    },
    openMiniGameNow: (id, milestone) => {
      miniGameActive = true;
      miniGames.open(id, milestone);
    },
    startActiveMiniGame: () => miniGames.startPlay(),
    finishActiveMiniGame: (scoreOverride) => {
      if (typeof scoreOverride === 'number') miniGames.score = scoreOverride;
      miniGames._finishPlay();
    },
    closeActiveMiniGame: () => {
      const bonus = Math.max(0, Math.min(miniGames.cfg ? miniGames.cfg.maxBonus : 5, miniGames.score));
      miniGames.close(bonus, true);
    },
    isMiniGameActive: () => miniGameActive,
    getPranks: () => pranks.map((p) => ({ id: p.id, state: p.state, cooldown: Number(p.cooldown.toFixed(1)), fixerNpcId: p.fixerNpcId })),
    triggerPrankNow: (id) => triggerPrank(id),
    isTreeLightsOff: () => !!global.GameMap.treeLightsOff,
    getSweetsBowls: () => sweetsBowls.map((b) => ({ id: b.id, room: b.room, x: b.x, y: b.y, cooldown: Number(b.cooldown.toFixed(1)) })),
    startStealSweetsNow: (id) => startStealingSweets(id),
    getSugarRush: () => Number(player.sugarRushTimer.toFixed(2)),
    getNextBonusAt: () => ({ nextBonusAt, bonusIndex, thresholds: MINIGAME_THRESHOLDS.slice(),
      cycle: MINIGAME_CYCLE.slice(),
      nextGame: bonusIndex < MINIGAME_CYCLE.length ? MINIGAME_CYCLE[bonusIndex] : null }),
    resetRoundNow: () => { resetRound(); setScreen('playing'); },
    getResetState: () => ({ yardActive: yard.active, euros, timeLeft, bonusIndex, nextBonusAt,
      miniGameActive, player: { x: Math.round(player.x), y: Math.round(player.y), hidingCoverId: player.hidingCoverId },
      pranksClean: pranks.every((p) => p.state === 'clean' && p.cooldown === 0),
      treeLightsOff: !!global.GameMap.treeLightsOff }),
    startCiociEatingSweetsNow: (bowlId) => {
      const c = npcs.find((n) => n.id === 'cioci');
      const b = sweetsBowls.find((it) => it.id === (bowlId || 'kitchen_sweets'));
      if (c && b) {
        c.x = b.x - 42; c.y = b.y;
        c.eatingBowlId = b.id;
        c.eatingSweetsTimer = 7.5;
        c.waypoints = [];
        c.bubbleText = 'Mmm, just one little sweet...';
        c.bubbleTimer = 3.5;
        c.bubbleStyle = 'normal';
        b.cooldown = 0;
      }
    },
    pounceNow: () => triggerPounce(),
    getSpeakerVolumeFor: (id) => {
      const n = npcs.find((it) => it.id === id);
      return getSpeakerVolume(n);
    },
    getLastVoice: () => ({ key: audio.lastVoiceKey || null, volume: audio.lastVoiceVolume || null, webAudioGain: !!audio.usingWebAudioGain }),
    forceBabciAmbientCheck: () => { babciAmbientCooldown = 0.01; },
    getPounceTarget: () => {
      const t = findPounceTarget();
      return t ? { npcId: t.npc.id, mode: t.mode } : null;
    },
    triggerKurdeNow: (id) => {
      const n = npcs.find((it) => it.id === id);
      if (n) triggerKurdeEvent(n, 0);
    },
    getPlayerPos: () => ({ x: Math.round(player.x), y: Math.round(player.y), bubble: player.bubbleText, pounceTimer: Number(player.pounceTimer.toFixed(2)) }),
    openTvNow: () => openTvMiniGame(),
    moveBrickLane: (d) => miniGames.moveBrickLane(d),
    getBrickState: () => ({ id: miniGames.currentId, phase: miniGames.phase, lane: miniGames.brickLane, score: miniGames.score }),
    getEurosNow: () => euros,
    getAllNpcsPos: () => npcs.map((n) => ({ id: n.id, x: Number(n.x.toFixed(1)), y: Number(n.y.toFixed(1)), r: n.r, room: global.GameMap.getRoomAt(n.x, n.y) })),
    getTimerInfo: () => ({ selectedDuration, timeLeft, endlessElapsed: Number(endlessElapsed.toFixed(2)), text: timerTextEl.textContent }),
    getBabciSpotState: () => {
      const b = npcs.find((n) => n.id === 'babci');
      return b ? { spotSpeechCooldown: Number(b.spotSpeechCooldown.toFixed(1)), unseenTimer: Number(b.unseenTimer.toFixed(1)), bubble: b.bubbleText } : null;
    },
    getHideStatus: () => {
      const s = getHideStatus();
      return { canAct: s.canAct, mode: s.mode, coverId: s.cover ? s.cover.id : null, seenBy: s.seenBy ? s.seenBy.id : null };
    },
    canBoo: (id) => {
      const n = npcs.find((it) => it.id === id);
      return canBooNpc(n);
    },
    stepSim: (seconds) => {
      const steps = Math.ceil(seconds / 0.04);
      for (let i = 0; i < steps; i++) update(0.04);
    },
    freezeCam: (x, y, zoom) => { if (x == null) { cam.frozen = false; resizeCanvas(); return; } cam.frozen = true; cam.x = x; cam.y = y; if (zoom) cam.zoom = zoom; if (yard.active) { yard.camFrozen = true; yard.cam.x = x; yard.cam.y = y; } },
    movePlayerOpen: (x, y, facing = -Math.PI / 2) => {
      player.hidingCoverId = null;
      player.x = x;
      player.y = y;
      player.facing = facing;
      cam.x = x;
      cam.y = y;
    },
    hideBehind: (coverId) => {
      const cov = global.GameMap.getCoverById(coverId);
      if (cov) {
        enterCover(cov);
        cam.x = cov.peekX;
        cam.y = cov.peekY;
      }
    },
    positionNpc: (id, x, y, facing = 0, task = '') => {
      const n = npcs.find((it) => it.id === id);
      if (n) {
        n.x = x;
        n.y = y;
        n.facing = facing;
        n.targetFacing = facing;
        n.room = global.GameMap.getRoomAt(x, y);
        n.route = [];
        n.busyTimer = 8;
        n.isWorking = true;
        n.pounceCooldown = 0;
        n.kurdeTimer = 0;
        n.eavesdropTime = 0;
        n.setupSaid = false;
        if (task) n.taskLabel = task;
      }
    },
    triggerPounce,
    // v2.0.9 test hooks: full-screen view + world padding (camera overscroll)
    getViewInsets: () => ({
      w: view.w, h: view.h, dpr: view.dpr,
      padTop: Math.round(view.padTop), padBottom: Math.round(view.padBottom),
      padLeft: Math.round(view.padLeft), padRight: Math.round(view.padRight),
      zoom: cam.zoom, vw: window.innerWidth, vh: window.innerHeight,
    }),
    getPlayerScreenPos: () => {
      const centre = cameraCenter(cam.x, cam.y, global.GameMap.WORLD_W, global.GameMap.WORLD_H);
      const toScreen = (x, y) => ({
        x: Math.round((x - centre.x) * cam.zoom + view.w / 2),
        y: Math.round((y - centre.y) * cam.zoom + view.h / 2),
      });
      const pos = toScreen(player.x, player.y);
      return {
        x: pos.x, y: pos.y,
        cam: { x: Math.round(centre.x), y: Math.round(centre.y) },
        board: {
          left: toScreen(0, 0).x, top: toScreen(0, 0).y,
          right: toScreen(global.GameMap.WORLD_W, global.GameMap.WORLD_H).x,
          bottom: toScreen(global.GameMap.WORLD_W, global.GameMap.WORLD_H).y,
        },
        view: { w: view.w, h: view.h },
      };
    },
    getYardState: () => {
      // v2.0.21: yard world spans the field (y -800) to the house (1100)
      const raw = cameraCenter(yard.cam.x, yard.cam.y + 800, 1500, 1900);
      const centre = { x: raw.x, y: raw.y - 800 };
      const toScreen = (x, y) => ({
        x: Math.round((x - centre.x) * cam.zoom + view.w / 2),
        y: Math.round((y - centre.y) * cam.zoom + view.h / 2),
      });
      return {
        active: yard.active,
        // v2.0.10 test hooks: sword spot + dog bark state
        sword: yard.sword ? { x: Math.round(yard.sword.x), y: Math.round(yard.sword.y), onGround: yard.sword.onGround } : null,
        hasSword: !!yard.hasSword,
        laundry: yard.laundryState ? yard.laundryState() : null, // v2.0.14 QA
        yardDoor: yard.doorState ? yard.doorState() : null, // v2.0.14 QA
        porch: yard.porchState ? yard.porchState() : null, // v2.0.15 QA
        yard16: yard.qaState ? yard.qaState() : null, // v2.0.16 QA: barn/shed/hammock/secret/audi cd
        dogs: (yard.dogs || []).map((d) => ({ name: d.name, x: Math.round(d.x), y: Math.round(d.y), dir: d.dir, state: d.state, bubbleT: Number((d.bubbleT || 0).toFixed(2)), barkCd: Number((d.barkCd || 0).toFixed(2)) })),
        p: yard.p ? { x: Math.round(yard.p.x), y: Math.round(yard.p.y) } : null,
        cam: { x: Math.round(yard.cam.x), y: Math.round(yard.cam.y) },
        screen: yard.p ? toScreen(yard.p.x, yard.p.y) : null,
        board: {
          left: toScreen(0, -800).x, top: toScreen(0, -800).y,
          right: toScreen(1500, 1100).x, bottom: toScreen(1500, 1100).y,
        },
      };
    },
    yardTeleport: (x, y) => { if (yard.p) { yard.p.x = x; yard.p.y = y; yard.cam.x = x; yard.cam.y = y; } },
    // v2.0.11 test hooks: house-pet navigation state + spotting-bubble variants
    getPetsState: () => housePets.list().map((p) => ({
      id: p.id, x: Math.round(p.x), y: Math.round(p.y), r: p.r, state: p.state,
      moving: !!p.moving, dest: p.dest ? { x: Math.round(p.dest.x), y: Math.round(p.dest.y) } : null,
      pathLen: p.path.length, gaveUp: p.gaveUp || 0,
      free: global.GameMap.isCircleFree(p.x, p.y, p.r),
    })),
    getPetSpots: () => (global.HousePets.SPOTS || []).map((s) => ({
      x: s.x, y: s.y,
      freeWed: global.GameMap.isCircleFree(s.x, s.y, 18),
      freeSky: global.GameMap.isCircleFree(s.x, s.y, 20),
    })),
    routePetNow: (id, x, y) => {
      const pet = housePets.list().find((p) => p.id === id);
      if (!pet) return false;
      const ok = housePets._route(pet, { x, y });
      if (ok) pet.state = id === 'sky' ? 'walk' : 'roam';
      return ok;
    },
    getBubbleVariants: () => ({ spot: SPOT_LINES, hear: HEAR_LINES, tidy: TIDY_LINES, giveback: GIVEBACK_LINES, mess: MESS_LINES }),
    simulateSpotBubbles: (rounds) => {
      const out = {};
      for (const id of Object.keys(SPOT_LINES)) {
        out[id] = [];
        for (let i = 0; i < (rounds || 12); i++) out[id].push(spotLine({ id }));
      }
      return out;
    },
    finishRoundNow: () => {
      timeLeft = 0;
      finishRound();
    },
  };
})(window);
