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
  const eggPillEl = document.getElementById('egg-pill'); // v2.0.29 full egg basket rides in the HUD
  const comboBadgeEl = document.getElementById('combo-badge');
  const goalLabelEl = document.getElementById('goal-label');
  const goalFillEl = document.getElementById('goal-fill');
  const timerPillEl = document.getElementById('timer-pill');
  const timerTextEl = document.getElementById('timer-text');
  const toastEl = document.getElementById('toast-banner');

  const btnMute = document.getElementById('btn-mute');
  const btnPause = document.getElementById('btn-pause');
  const btnPlay = document.getElementById('btn-play');
  const btnContinue = document.getElementById('btn-continue'); // v2.0.45
  const continueSubEl = document.getElementById('continue-sub');
  const playLabelEl = document.getElementById('play-label');
  const btnReloadPause = document.getElementById('btn-reload-pause'); // v2.0.45
  const btnResume = document.getElementById('btn-resume');
  const btnRestartPause = document.getElementById('btn-restart-pause');
  const btnMenuPause = document.getElementById('btn-menu-pause');
  const btnFullscreenPause = document.getElementById('btn-fullscreen-pause'); // v2.0.23
  const btnFullscreenMenu = document.getElementById('btn-fullscreen-menu');   // v2.0.23
  const optionsScreen = document.getElementById('options-screen'); // v2.7.57 zoom options
  const btnOptionsMenu = document.getElementById('btn-options-menu');
  const btnOptionsPause = document.getElementById('btn-options-pause');
  const btnOptionsBack = document.getElementById('btn-options-back');
  const zoomSlider = document.getElementById('zoom-slider');
  const zoomValueEl = document.getElementById('zoom-value');
  const pauseZoomValueEl = document.getElementById('pause-zoom-value');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const musicSlider = document.getElementById('music-slider'); // v2.7.81
  const musicValueEl = document.getElementById('music-value');
  const pauseMusicValueEl = document.getElementById('pause-music-value');
  const btnMusicUp = document.getElementById('btn-music-up');
  const btnMusicDown = document.getElementById('btn-music-down');
  const zoomPillEl = document.getElementById('zoom-pill'); // v2.7.58 pinch readout
  const btnFinishPause = document.getElementById('btn-finish-pause');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnMenuEnd = document.getElementById('btn-menu-end');
  const btnSaveScore = document.getElementById('btn-save-score');   // v2.0.39 scoreboard PNG
  const btnShareScore = document.getElementById('btn-share-score'); // v2.0.39 Web Share

  const btnPrank = document.getElementById('btn-prank');
  const prankIconEl = document.getElementById('prank-icon');
  const prankTextEl = document.getElementById('prank-text');
  const btnTiptoe = document.getElementById('btn-tiptoe');
  const tiptoeSubEl = document.getElementById('tiptoe-sub');
  const tiptoeEmojiEl = document.getElementById('tiptoe-emoji'); // v2.0.26: TIPTOE indoors only; SNOWBALL sits in the HIDE slot outside
  const tiptoeLabelEl = document.getElementById('tiptoe-label');
  const btnHide = document.getElementById('btn-hide');
  const hideEmojiEl = document.getElementById('hide-emoji');
  const hideLabelEl = document.getElementById('hide-label');
  const hideSubEl = document.getElementById('hide-sub');

  const btnPounce = document.getElementById('btn-pounce');
  const pounceEmojiEl = document.getElementById('pounce-emoji'); // v2.7.61
  const pounceLabelEl = document.getElementById('pounce-label');
  const pounceSubEl = document.getElementById('pounce-sub');

  const adminPromptEl = document.getElementById('admin-prompt'); // v2.7.49 Kamil invitation
  const adminQuestionEl = document.getElementById('admin-question');
  const adminPortraitEl = document.getElementById('admin-portrait');
  const btnAdminYes = document.getElementById('btn-admin-yes');
  const btnAdminNo = document.getElementById('btn-admin-no');
  const alienHudEl = document.getElementById('alien-hud'); // v2.7.49 alien town
  const alienKillsEl = document.getElementById('alien-kills');
  const alienProgressEl = document.getElementById('alien-progress-fill');
  const alienHealthFillEl = document.getElementById('alien-health-fill'); // v2.7.54
  const alienHealthNumEl = document.getElementById('alien-health-num');
  const alienHealthMeterEl = document.getElementById('alien-health-meter');
  const alienGoalEl = document.getElementById('alien-goal');
  const btnAlienExit = document.getElementById('btn-alien-exit');
  const btnAlienFire = document.getElementById('btn-alien-fire');
  const leaderboardEl = document.getElementById('leaderboard'); // v2.7.51 sled-hill board window
  const lbStatsEl = document.getElementById('lb-stats');
  const lbBonusesEl = document.getElementById('lb-bonuses'); // v2.7.59 skipped bonuses
  const btnLeaderboardClose = document.getElementById('btn-leaderboard-close');
  const btnLbBonuses = document.getElementById('btn-lb-bonuses'); // v2.7.61
  const bonusPopupEl = document.getElementById('bonus-popup'); // v2.7.61
  const bonusPopupListEl = document.getElementById('bonus-popup-list');
  const btnBonusPopupClose = document.getElementById('btn-bonus-popup-close');
  const shopEl = document.getElementById('shop-screen'); // v2.7.66 Jadzia Shop
  const shopGoodsEl = document.getElementById('shop-goods');
  const shopEurosEl = document.getElementById('shop-euros');
  const shopMsgEl = document.getElementById('shop-msg');
  const btnShopClose = document.getElementById('btn-shop-close');
  const joystickZone = document.getElementById('joystick-zone');
  const joystickBase = joystickZone ? joystickZone.querySelector('.joystick-base') : null;
  const joystickKnob = document.getElementById('joystick-knob');

  const audio = new global.AudioManager();

  // v2.0.31: preloader TAP TO START is the audio-unlock gesture.
  // The inline preloader script dispatches this event synchronously
  // from the click handler, so creating/resuming the AudioContext
  // and starting the menu music happens inside the user gesture and
  // autoplay policy cannot block it. startMusic() is idempotent, so
  // PLAY NOW afterwards continues the same loop without restarting.
  // The main menu stays inert (unfocusable/unclickable) behind the
  // preloader until that tap, so nobody can slip past the gate.
  const preloaderEl = document.getElementById('preloader');
  function startMenuMusicFromPreloader() {
    if (startScreen) {
      try { startScreen.inert = false; } catch (e) { /* older browser: overlay still covers it */ }
    }
    audio.unlock();
    audio.setGameSoundsEnabled(false); // v2.7.79 menu = music only
    audio.startMusic('menu');
  }
  if (preloaderEl && startScreen && !global.__NATHANIEL_PRELOADER_STARTED__) {
    try { startScreen.inert = true; } catch (e) { /* older browser: overlay still covers it */ }
  }
  global.addEventListener('nathaniel:preloader-start', startMenuMusicFromPreloader);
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
    // v2.7.59: a skipped bonus is not lost and not reminded — it
    // waits on the LEADERBOARD board to be chosen and played any
    // time. Playing it through takes it off that list.
    if (currentBonus && gameId === currentBonus.id) {
      if (completed) {
        removeSkippedBonus(gameId);
      } else {
        addSkippedBonus(gameId, currentBonus.milestone);
        showToast('🎁 Bonus saved on the Leaderboard — play it any time! 🏆');
      }
      currentBonus = null;
      saveRun();
    }
    // v2.0.29: 20 eggs caught — the full basket hangs in the HUD
    // until Nathaniel finds Babci at home (€3, then hens rest).
    if (gameId === 'egg_catch' && completed && miniGames.eggCaught >= 20) {
      eggsCarried = 20;
      yard.eggsCarried = 20;
      showToast('🥚 20 eggs! Take them home to Babci! 👵');
    }
    // v2.0.26: however the sled run ends — finished, EXIT SLED
    // mid-ride, or backed out of the intro — Nathaniel lands back
    // on the playground beside the sled, never on top of it.
    if (gameId === 'sled_run' && yard.active && yard.returnFromSled) yard.returnFromSled();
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
    saveRun(); // v2.0.45 money is part of the save, at once
    return true;
  };
  yard.onGainEuros = (amount, kind, opts) => {
    euros += amount;
    // v2.7.73: a candy sale beyond Nathaniel's sight farms
    // silently — the euro lands and the counter ticks up, but no
    // coin sound and no toast announce a sale he never saw.
    if (!(opts && opts.silent)) {
      audio.sfxCoin(true);
      showToast(kind === 'eggs' ? '🥚 +€' + amount + ' Eggs!' :
        kind === 'remek' ? '🔨 +€' + amount + ' Uncle Remek!' :
        kind === 'hopscotch' ? '🎲 +€' + amount + ' Hopscotch!' :
        kind === 'candy' ? '🍭 +€' + amount + ' Candy floss!' : // v2.7.66
        '🍄 +€' + amount + ' Mushrooms!'); // v2.0.29 + v2.0.35
    }
    updateHudUI();
    saveRun(); // v2.0.45
    checkMiniGameUnlocks();
  };
  // v2.0.25: sled hill on the snow playground opens the sled-run
  // mini-game; the round timer pauses while it runs (miniGameActive)
  // and the coin reward (max €10) lands through the normal callback.
  yard.onSled = () => {
    if (gameState !== 'playing' || miniGameActive) return false;
    miniGameActive = true;
    // v2.7.59 sled race: Kamil joins the rival roster only once
    // all ten hidden Kamils are found
    miniGames.sledKamilUnlocked = kamilCountNow() >= 10;
    miniGames.open('sled_run');
    return true;
  };
  // v2.0.26: sled cooldown starts when the ride actually starts,
  // so backing out of an accidental entry is free.
  miniGames.onPlayStart = (gameId) => {
    if (gameId === 'sled_run') yard.sledCd = 150;
  };
  // v2.0.26: Cioci back home -> next visit in 2 minutes
  // v2.7.79: she comes IN through the front door after
  // Nathaniel — until this moment there is no Cioci in the
  // house at all (she was outside, not in two places at once).
  yard.onCiociDone = () => {
    ciociVisitActive = false;
    ciociVisitTimer = 120;
    ciociEntersHouse();
  };
  // v2.0.28: boar dragged in on the sled -> hallway scene with Daddy
  yard.onBoarSledHome = () => startBoarScene();
  // v2.0.29: coop basket opens the Nu Pogodi egg catch
  yard.onEggCatch = () => {
    if (gameState !== 'playing' || miniGameActive) return false;
    miniGameActive = true;
    miniGames.open('egg_catch');
    return true;
  };
  const housePets = new global.HousePets();
  const HOUSE_DOOR = { x: 600, y: 52 }; // v2.0.14: front door, top wall, left of centre (wall restored)
  // v2.7.90: door re-entry guard. The held stick now survives
  // the front door (no resetInputState there any more), so the
  // opposite trigger must not fire off the same held direction
  // that carried him through — e.g. the auto-flee run home with
  // the stick held north would bounce him straight back out, or
  // leaving by the pink button with the stick held south would
  // walk him back in. After a crossing the guard blocks the
  // way back until the input is released or pushed AWAY from
  // the door; a normal crossing (south in, north out) pushes
  // away by definition, so it clears on the next frame and an
  // intentional turn-back still works at once.
  let doorGuard = null; // 'house' = just came in, 'yard' = just went out
  function updateDoorGuard() {
    if (!doorGuard) { yard.doorEntryBlocked = false; return; }
    const held = getHeldDirection();
    const released = !joy.active && !Object.keys(keys).some((k) => keys[k]);
    const away = doorGuard === 'house' ? held.dy > 0.25 : held.dy < -0.25;
    if (released || away) doorGuard = null;
    yard.doorEntryBlocked = doorGuard === 'yard';
  }
  const roomKurdeLock = {};
  yard.onSceneChange = () => { saveRun(); }; // v2.7.67 village gate crossing saves like the front door
  yard.onExit = () => {
    player.x = 600; player.y = 104; player.facing = Math.PI / 2; // v2.0.14: back in through the top door, facing into the house
    cam.x = player.x; cam.y = player.y;
    // v2.7.90: NO resetInputState() at the front door. It killed
    // the held joystick (joy.active=false under a thumb that was
    // still down, knob snapped centre, stick base left shifted),
    // so Nathaniel froze indoors until the player lifted and
    // re-touched the stick. The village gate never reset input
    // and always felt right — the door now works the same: the
    // held stick/keys simply keep walking him through. The
    // doorGuard (above) stops that same held direction from
    // bouncing him straight back out.
    doorGuard = 'house'; yard.doorEntryBlocked = false;
    // v2.0.49: the run home ends out loud (v2.0.50 text: "Safe at home!")
    if (yard.fleeing) sayNathaniel('Safe at home!', 2.4, 'normal', 'nath_safe_home', 0);
    else sayNathaniel('Warm inside!', 2, 'normal', 'nath_warm_inside', 20);
    yard.fleeing = false;
    // v2.7.79: Nathaniel is in first. If Cioci is still out
    // (yard visit / village walk), she hurries home after him
    // and enters through the door — she is NOT already inside.
    if (yard.cioci && yard.cioci.phase !== 'return' && yard.cioci.phase !== 'flee') {
      yard.cioci.phase = 'return';
      if (yard._ciociRouteHome) yard._ciociRouteHome(yard.cioci);
    }
    syncCiociPresence();
    resizeCanvas(); // v2.0.9: top world padding shrinks back after the yard
    updateHudUI(); // v2.0.33 egg basket pill stays in the corner indoors too
    saveRun(); // v2.0.45: exact state saved at the door
    tryDeliverEggs(); // v2.0.33 Babci by the door? eggs change hands at once
  };
  function findNearDoor() {
    if (player.hidingCoverId || player.bounceCoverId) return false; // v2.0.59
    return Math.hypot(HOUSE_DOOR.x - player.x, HOUSE_DOOR.y - player.y) <= 62;
  }
  function enterYard() {
    if (gameState !== 'playing' || yard.active) return false;
    if (player.hidingCoverId) exitCover();
    autoHide = null;
    // v2.7.90: no resetInputState() here either (see yard.onExit)
    // — stepping out with the stick held keeps him walking off
    // the porch; doorGuard blocks an instant bounce back in.
    doorGuard = 'yard'; yard.doorEntryBlocked = true;
    yard.enter();
    // v2.7.55 (user test): leaving the house RESETS Cioci's
    // seeking clock. She was indoors with Nathaniel, so she
    // cannot already be waiting on the yard saying "There you
    // are!" the second he steps out — the next visit is a full
    // 2 minutes of outdoor time away. Any visit left over from
    // before he popped indoors is cancelled the same way — she
    // came back in with him, she is never waiting at the door.
    ciociVisitTimer = 120;
    // v2.7.79: a Cioci who is still outside STAYS outside (she
    // keeps hurrying home and will enter after him). The old
    // cancel teleported her back indoors — she was in the
    // house and on the yard at the same time.
    syncCiociPresence();
    resizeCanvas(); // v2.0.9: top world padding grows to hold the yard energy HUD
    updateHudUI();
    saveRun(); // v2.0.45: exact state saved at the door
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
  // ===== v2.0.39: browser storage — record score, last result,
  // round length and mute survive closing the game =====
  const SAVE_KEY = 'nathaniel-the-stalker-save-v1';
  function loadSave() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(SAVE_KEY);
      const data = raw ? JSON.parse(raw) : null;
      return (data && typeof data === 'object') ? data : {};
    } catch (e) { return {}; }
  }
  const saveData = loadSave();
  function storeSave() {
    try {
      if (global.localStorage) global.localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (e) { /* private mode / full storage: game carries on */ }
  }
  // ===== v2.7.57/58: fixed proportions + saved camera zoom =====
  // The SHORT screen side always frames the same slice of world
  // (VIEW_SHORT world units at 100%), in portrait and landscape
  // alike; the long side simply sees further, so a tablet or
  // desktop no longer shrinks everything. v2.7.58 rebased the
  // scale: what was 120% in v2.7.57 is the new 100% (that size
  // felt right), with room to pull back to 60% (see much more)
  // or push in to 140% (big characters). Presets every 20.
  // Saved like mute/duration; pinch zooms too (see INPUT).
  const VIEW_SHORT = 430 / 1.2; // world units across short side at 100%
  const UI_SHORT_REF = 430; // HUD scale keeps its v2.7.57 reference
  const ZOOM_MIN = 0.6, ZOOM_MAX = 1.4;
  const clampZoom = (z) => Math.max(ZOOM_MIN, Math.min(ZOOM_MAX,
    (typeof z === 'number' && !Number.isNaN(z)) ? z : 1));
  // One-time migration: a zoom saved on the v2.7.57 scale is
  // divided by 1.2, so the picture on screen does not change —
  // only the number does (old 120% -> new 100%, old 100% -> 83%).
  if (saveData.zoomScale !== 2) {
    if (typeof saveData.zoom === 'number' && !Number.isNaN(saveData.zoom))
      saveData.zoom = clampZoom(Math.round((saveData.zoom / 1.2) * 100) / 100);
    saveData.zoomScale = 2;
    storeSave();
  }
  let userZoom = clampZoom(saveData.zoom);
  let optionsOpen = false;
  function syncZoomUI() {
    const pct = Math.round(userZoom * 100);
    if (zoomSlider) zoomSlider.value = String(pct);
    if (zoomValueEl) zoomValueEl.textContent = pct + '%';
    if (pauseZoomValueEl) pauseZoomValueEl.textContent = pct + '%';
    // [data-zoom]: music presets share the styling class (v2.7.81)
    document.querySelectorAll('.zoom-preset-btn[data-zoom]').forEach((b) =>
      b.classList.toggle('active', Number(b.getAttribute('data-zoom')) === pct));
  }
  function setUserZoom(z, save, raw) {
    // raw = live pinch: follow the fingers exactly, save on release.
    // Otherwise tidy 1% steps (slider / pinch end / migration).
    userZoom = clampZoom(raw ? z : Math.round(z * 100) / 100);
    if (save !== false) { saveData.zoom = userZoom; saveData.zoomScale = 2; storeSave(); }
    syncZoomUI();
    resizeCanvas(); // cam.zoom = base (fixed proportions) x userZoom
    return userZoom;
  }
  // ===== v2.7.81: music volume in OPTIONS (menu gear + pause) =====
  // 100% is exactly the level the game already had — the good
  // base level. 0% silences only the music (voices/SFX stay,
  // unlike the HUD mute), 200% is twice as loud. Saved like
  // zoom/mute, applied live while the slider moves, so the
  // menu waltz / house / yard / village tracks all follow.
  const MUSIC_VOL_MAX = 2;
  const clampMusicVol = (v) => Math.max(0, Math.min(MUSIC_VOL_MAX,
    (typeof v === 'number' && !Number.isNaN(v)) ? v : 1));
  let musicVolume = clampMusicVol(saveData.musicVolume);
  if (audio.setMusicVolume) audio.setMusicVolume(musicVolume);
  function syncMusicUI() {
    const pct = Math.round(musicVolume * 100);
    if (musicSlider) musicSlider.value = String(pct);
    if (musicValueEl) musicValueEl.textContent = pct + '%';
    if (pauseMusicValueEl) pauseMusicValueEl.textContent = pct + '%';
    document.querySelectorAll('.music-preset-btn').forEach((b) =>
      b.classList.toggle('active', Number(b.getAttribute('data-music')) === pct));
  }
  function setMusicVolume(v, save) {
    musicVolume = clampMusicVol(Math.round(v * 100) / 100);
    if (audio.setMusicVolume) audio.setMusicVolume(musicVolume);
    if (save !== false) { saveData.musicVolume = musicVolume; storeSave(); }
    syncMusicUI();
    return musicVolume;
  }
  function openOptions() {
    optionsOpen = true;
    syncZoomUI();
    syncMusicUI(); // v2.7.81
    if (optionsScreen) optionsScreen.classList.remove('hidden');
    if (zoomSlider) { try { zoomSlider.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
  }
  function closeOptions() {
    optionsOpen = false;
    if (optionsScreen) optionsScreen.classList.add('hidden');
  }
  // v2.0.41: sword remembered in the saved state — once Nathaniel
  // has picked it up it stays his (in/out of the house, new round,
  // reopening the game), instead of reappearing on the snow.
  yard.rememberedSword = !!saveData.hasSword;
  yard.onSwordRemembered = () => { saveData.hasSword = true; storeSave(); saveRun(); }; // v2.0.45
  // v2.0.43: hidden Kamils — found ids + achievement bonus persist
  // in browser storage; +€1 per Kamil, +€10 once for all ten.
  yard.kamilSavedIds = Array.isArray(saveData.kamils) ? saveData.kamils : [];
  yard.onKamilFound = (count, total) => {
    saveData.kamils = yard.kamilFoundIds ? [...yard.kamilFoundIds] : saveData.kamils;
    let reward = 1, all = false;
    if (count >= total && !saveData.kamilReward) {
      saveData.kamilReward = true; reward += 10; all = true;
    }
    storeSave();
    euros += reward;
    audio.sfxCoin(true);
    showToast(all ? '🏆 ALL 10 KAMILS FOUND! Achievement +€' + reward + ' 🎮'
      : '🕵️ Kamil found! ' + count + '/' + total + ' +€1 🎄');
    refreshBestLines();
    updateHudUI();
    saveRun(); // v2.0.45
    if (count < total) checkMiniGameUnlocks(); // v2.7.49 the tenth asks his question first
  };
  // ===== v2.7.49: Kamil's special alien-town game =====
  // Tenth Kamil: he stands at the discovery spot and asks out
  // loud. NO -> he waits for good on the open square in front of
  // the house; approach + pink button / tap repeats the short
  // question. YES -> a separate town world (alien.js): machine
  // gun, joystick, EXIT, aliens, a health bar. v2.7.54: €20 only
  // for the first victory (40 aliens); every next victory needs
  // 20 more aliens (60, 80...) and pays nothing — Kamil says he
  // defeated the aliens again. The lifetime beaten-alien total
  // lives in the save and shows on the leaderboard. The
  // Christmas round (and its timer) waits exactly as left.
  const alienTown = new global.AlienTown(audio);
  alienTown.wins = Math.max(0, saveData.alienWins | 0);
  // old saves: each past victory was 40 beaten aliens, minimum
  if (typeof saveData.alienKillsTotal !== 'number')
    saveData.alienKillsTotal = alienTown.wins * 40;
  alienTown.reset(); // goal/health for the saved win count
  let adminPromptKind = null;
  let alienFireHeld = false;
  let alienAim = { active: false, x: 0, y: 0, pointerId: null };
  function drawAdminPortrait() {
    if (!adminPortraitEl || !yard._kamilMan) return;
    const c = adminPortraitEl.getContext('2d');
    c.clearRect(0, 0, adminPortraitEl.width, adminPortraitEl.height);
    const glow = c.createRadialGradient(90, 72, 8, 90, 72, 82);
    glow.addColorStop(0, 'rgba(126,255,190,0.42)');
    glow.addColorStop(1, 'rgba(126,255,190,0)');
    c.fillStyle = glow;
    c.beginPath(); c.arc(90, 72, 82, 0, Math.PI * 2); c.fill();
    c.font = '25px sans-serif'; c.textAlign = 'center';
    c.fillText('🛸', 31, 42); c.fillText('👽', 151, 52);
    c.save();
    c.translate(90, 132);
    c.scale(1.72, 1.72);
    yard._kamilMan(c, 1.25);
    c.restore();
  }
  function openAdminPrompt(kind) {
    if (gameState !== 'playing' || miniGameActive || alienTown.active) return false;
    adminPromptKind = kind === 'long' ? 'long' : 'short';
    resetInputState();
    if (adminQuestionEl) adminQuestionEl.textContent = adminPromptKind === 'long'
      ? '“Nathaniel, you found all ten of me! I made a special game just for you. Aliens are invading a little town, and only you can save it. Do you want to go there now?”'
      : '“Ready for my special alien game, Nathaniel? Shall we go now?”';
    drawAdminPortrait();
    if (adminPromptEl) adminPromptEl.classList.remove('hidden');
    document.body.classList.add('admin-prompt-open');
    audio.unlock();
    audio.playVoice(adminPromptKind === 'long' ? 'kamil_ufo_invite' : 'kamil_ufo_invite_short',
      { priority: true });
    if (btnAdminYes) setTimeout(() => btnAdminYes.focus(), 60);
    return true;
  }
  function closeAdminPrompt() {
    adminPromptKind = null;
    if (adminPromptEl) adminPromptEl.classList.add('hidden');
    document.body.classList.remove('admin-prompt-open');
  }
  yard.onAdminTalk = (kind) => openAdminPrompt(kind);
  // ===== v2.7.51: LEADERBOARD window (sled-hill board) =====
  // Small window, live stats + credits with clickable links. It
  // exists so an ENDLESS player — who may never see an
  // end-of-round screen — still meets the credits in the world.
  // While it is open the world holds its breath exactly like
  // Kamil's question: no timer, no yard, no mini-game ambush.
  let leaderboardOpen = false;
  let shopOpen = false; // v2.7.66 Jadzia Shop window
  const BONUS_TITLES = { // v2.7.59 leaderboard buttons
    euro_rain: '🪙 Euro Rain',
    gift_rush: '🎁 Gift Rush',
    light_tree: '🎄 Light the Tree',
    snowball_fight: '☃️ Snowball Fight',
    santa_sleigh: "🎅 Santa's Golden Sleigh",
  };
  function lbTimeText() {
    const secs = Math.max(0, Math.floor(selectedDuration === 0
      ? endlessElapsed : selectedDuration - timeLeft));
    return Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') +
      (selectedDuration === 0 ? ' ∞' : '');
  }
  function renderLeaderboard() {
    if (!lbStatsEl) return;
    const rows = [
      ['💶 Euros', '€' + euros],
      ['🏆 Best score', saveData.best ? '€' + saveData.best.euros : '—'],
      ['🕵️ Kamils', kamilCountNow() + '/10'],
      ['⏱️ Time', lbTimeText()],
      ['💥 Best combo', 'x' + Math.max(1, bestCombo)],
      ['👻 Boos / catches', String(totalPounces)], // v2.7.61 plain words, not 'pounces'
      ['🧔 Daddy', '€' + earningsByNpc.daddy],
      ['👩 Mummy', '€' + earningsByNpc.anika],
      ['🧣 Cioci', '€' + earningsByNpc.cioci],
      ['👵 Babci', '€' + earningsByNpc.babci],
      // v2.7.54: lifetime beaten aliens, always on the board —
      // 0 before the first game so it is visibly there waiting.
      ['👽 Aliens beaten', String(saveData.alienKillsTotal || 0)],
      // v2.7.56: the yard stats moved off the game screen for
      // good — the leaderboard is their only home now.
      ['🐗 Boars beaten', String(yard.kills || 0)],
      ['🪤 Traps carried', String(yard.trapsCarried || 0)],
      ['🍄 Mushrooms', (yard.mushroomPicked || 0) + '/3'],
      ['🎯 Snowball hits', String(yard.snowHits || 0)],
      ['🧺 Laundry cut', String(yard.laundryCut || 0)],
      ['☃️ Snow smashed', String((yard.snowSmashed || 0) + (yard.propsSmashed || 0))],
      ['🍭 Candy floss', ((yard.candy && yard.candy.sold) || 0) + '/30'], // v2.7.66
    ];
    const extras = [];
    if (yard.boarSledDeliveries) extras.push('🐗🛷 x' + yard.boarSledDeliveries);
    if (yard.mushroomWins) extras.push('🍄 x' + yard.mushroomWins);
    if (saveData.alienWins) extras.push('👽🏆 x' + saveData.alienWins);
    if (eggsCarried >= 20) extras.push('🥚20 👵');
    lbStatsEl.textContent = '';
    for (const [label, value] of rows) {
      const row = document.createElement('div');
      row.className = 'lb-row';
      const lab = document.createElement('span'); lab.textContent = label;
      const val = document.createElement('b'); val.textContent = value;
      row.appendChild(lab); row.appendChild(val);
      lbStatsEl.appendChild(row);
    }
    if (extras.length) {
      const row = document.createElement('div');
      row.className = 'lb-row lb-wide';
      row.textContent = extras.join('   •   ');
      lbStatsEl.appendChild(row);
    }
    // v2.7.61: the big BONUSES button sits at the TOP of the
    // board and opens the bonus popup. Waiting bonuses are
    // counted on the button and on the world board badge, so
    // the way to them is impossible to miss. All in English,
    // like the whole game.
    yard.pendingBonusCount = skippedBonuses.length;
    if (btnLbBonuses) {
      btnLbBonuses.textContent = skippedBonuses.length
        ? '🎁 BONUSES (' + skippedBonuses.length + ' waiting!) ▶'
        : '🎁 BONUSES ▶';
      btnLbBonuses.classList.toggle('has-waiting', skippedBonuses.length > 0);
    }
    if (lbBonusesEl) {
      lbBonusesEl.textContent = '';
      const hint = document.createElement('div');
      hint.className = 'lb-bonuses-hint';
      hint.textContent = skippedBonuses.length
        ? '👆 Tap BONUSES and pick one to play!'
        : 'No bonuses waiting right now. A skipped bonus will wait here 🎁';
      lbBonusesEl.appendChild(hint);
    }
    renderBonusPopup();
  }
  function openLeaderboard() {
    if (gameState !== 'playing' || miniGameActive || alienTown.active || adminPromptKind) return false;
    if (leaderboardOpen) return true;
    leaderboardOpen = true;
    resetInputState();
    renderLeaderboard();
    if (leaderboardEl) leaderboardEl.classList.remove('hidden');
    document.body.classList.add('leaderboard-open');
    audio.unlock();
    if (audio.sfxCoin) audio.sfxCoin(false);
    if (btnLeaderboardClose) setTimeout(() => btnLeaderboardClose.focus(), 60);
    return true;
  }
  function closeLeaderboard() {
    if (typeof closeBonusPopup === 'function') closeBonusPopup(); // v2.7.61
    if (!leaderboardOpen) return false;
    leaderboardOpen = false;
    if (leaderboardEl) leaderboardEl.classList.add('hidden');
    document.body.classList.remove('leaderboard-open');
    return true;
  }
  yard.onLeaderboard = () => openLeaderboard();
  if (btnLeaderboardClose) btnLeaderboardClose.addEventListener('click', () => {
    audio.unlock(); closeLeaderboard();
  });
  if (leaderboardEl) leaderboardEl.addEventListener('click', (e) => {
    if (e.target === leaderboardEl) closeLeaderboard(); // tap outside the card
  });
  // v2.7.61: BONUSES popup — every bonus game listed; the ones
  // waiting (skipped earlier, or owed right now) are colourful
  // and tappable, the rest are grey with the reason on them:
  // 🔒 still to unlock at its euro milestone, ✓ already played.
  const BONUS_POPUP_STYLE = {
    euro_rain: 'bonus-c-gold', gift_rush: 'bonus-c-pink',
    light_tree: 'bonus-c-green', snowball_fight: 'bonus-c-blue',
    santa_sleigh: 'bonus-c-red',
  };
  function bonusPopupState(id, milestone) {
    if (skippedBonuses.some((b) => b.id === id)) return 'waiting';
    if (pendingBonus && pendingBonus.id === id) return 'waiting';
    return euros >= milestone ? 'done' : 'locked';
  }
  function renderBonusPopup() {
    if (!bonusPopupListEl) return;
    bonusPopupListEl.textContent = '';
    MINIGAME_CYCLE.forEach((id, i) => {
      const milestone = MINIGAME_THRESHOLDS[i];
      const state = bonusPopupState(id, milestone);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.bonusId = id;
      btn.dataset.bonusState = state;
      btn.className = 'bonus-popup-btn ' + (state === 'waiting'
        ? 'available ' + (BONUS_POPUP_STYLE[id] || '')
        : 'unavailable');
      btn.disabled = state !== 'waiting';
      const title = BONUS_TITLES[id] || id;
      btn.textContent = state === 'waiting'
        ? '▶ PLAY  ' + title + '  (€' + milestone + ')'
        : state === 'done'
          ? '✓ ' + title + ' — already played'
          : '🔒 ' + title + ' — unlocks at €' + milestone;
      if (state === 'waiting') btn.addEventListener('click', () => {
        audio.unlock();
        closeBonusPopup();
        if (skippedBonuses.some((b) => b.id === id)) openSkippedBonus(id);
        else if (pendingBonus && pendingBonus.id === id) {
          const b = pendingBonus;
          pendingBonus = null;
          if (pendingBonusTimer) { clearTimeout(pendingBonusTimer); pendingBonusTimer = null; }
          closeLeaderboard();
          openBonusGame(b.id, b.milestone, true);
        }
      });
      bonusPopupListEl.appendChild(btn);
    });
  }
  let bonusPopupOpen = false;
  function openBonusPopup() {
    renderBonusPopup();
    bonusPopupOpen = true;
    if (bonusPopupEl) bonusPopupEl.classList.remove('hidden');
    if (btnBonusPopupClose) setTimeout(() => btnBonusPopupClose.focus(), 60);
    return true;
  }
  function closeBonusPopup() {
    bonusPopupOpen = false;
    if (bonusPopupEl) bonusPopupEl.classList.add('hidden');
    return true;
  }
  if (btnLbBonuses) btnLbBonuses.addEventListener('click', () => {
    audio.unlock(); openBonusPopup();
  });
  if (btnBonusPopupClose) btnBonusPopupClose.addEventListener('click', () => {
    audio.unlock(); closeBonusPopup();
  });
  if (bonusPopupEl) bonusPopupEl.addEventListener('click', (e) => {
    if (e.target === bonusPopupEl) closeBonusPopup();
  });
  // v2.7.66: JADZIA SHOP (Pani Jadzia, renamed v2.7.80) — walking in (pink button at the
  // door) opens the goods window. Sugar €2 only after the candy
  // machine is found in the barn; one bag makes 30 flosses, then
  // v2.7.82 the next delivery lands 30 real minutes later and
  // the shop window counts it down live until Nathaniel can buy
  // the sugar and put it in the machine again like the first
  // time. Lollipops and other bits too. Greyed goods stay
  // tappable so Pani Jadzia can say why not.
  const SHOP_GOODS = [
    { id: 'sugar', icon: '🍭', name: 'Candy floss sugar', desc: 'One big bag — makes 30 candy flosses!', cost: 2 },
    { id: 'lollipop', icon: '🍬', name: 'Lollipop', desc: 'Sugar rush — run faster!', cost: 1 },
    { id: 'cocoa', icon: '☕', name: 'Hot cocoa', desc: 'Warm and cosy + energy', cost: 1 },
    { id: 'cookie', icon: '🍪', name: 'Ginger cookie', desc: '+25% energy', cost: 1 },
    { id: 'sticker', icon: '⭐', name: 'Star sticker', desc: 'For your sled!', cost: 1 },
    { id: 'balloon', icon: '🎈', name: 'Red balloon', desc: 'It floats!', cost: 2 },
  ];
  let shopBoughtThisVisit = false;
  let shopCountdownTimer = null; // v2.7.82 live sugar-delivery countdown
  function sugarCountdownText(sec) {
    const s = Math.max(0, Math.ceil(sec || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function stopShopCountdown() {
    if (shopCountdownTimer) { clearInterval(shopCountdownTimer); shopCountdownTimer = null; }
  }
  // The world waits while the shop window is open, but the
  // delivery is real time — tick the countdown in place (no
  // full re-render, so a finger on a button is never disturbed)
  // and flip the sugar back to buyable the moment it lands.
  function startShopCountdown() {
    stopShopCountdown();
    shopCountdownTimer = setInterval(() => {
      if (!shopOpen) { stopShopCountdown(); return; }
      const st = yard.shopState ? yard.shopState() : {};
      const el = shopGoodsEl ? shopGoodsEl.querySelector('.shop-sugar-countdown') : null;
      if (st.sugarRestockInSec > 0) {
        if (el) el.textContent = '🚚 Delivery in ' +
          sugarCountdownText(st.sugarRestockInSec) + ' ⏳';
      } else if (el) {
        renderShop('🚚🍭 The sugar delivery is here! Fresh sugar, dear!');
        if (audio.sfxCoin) audio.sfxCoin(true);
      }
    }, 250);
  }
  function shopVoice(key) {
    if (audio.playVoice) audio.playVoice(key, { priority: true, recordedOnly: true });
  }
  function renderShop(msg) {
    if (!shopGoodsEl) return;
    const st = yard.shopState ? yard.shopState() : {};
    if (shopEurosEl) shopEurosEl.textContent = '💶 You have €' + euros;
    if (shopMsgEl && msg) shopMsgEl.textContent = msg;
    shopGoodsEl.textContent = '';
    for (const g of SHOP_GOODS) {
      let reason = '';
      let countdown = false;
      if (g.id === 'sugar') {
        if (!st.foundMachine) reason = 'Find the candy machine in the barn first!';
        else if (st.sugarRestockInSec > 0) {
          // v2.7.82: used up — show when the delivery lands
          reason = '🚚 Delivery in ' +
            sugarCountdownText(st.sugarRestockInSec) + ' ⏳';
          countdown = true;
        } else if (st.hasSugar) reason = '🍭 In the machine! ' + st.sold + '/30 sold';
        else if (st.sugarGone || st.sugarBought) reason = 'Sold out — the sugar is all gone!';
      }
      if (!reason && euros < g.cost) reason = 'Need €' + g.cost;
      const owned = st.treats && st.treats[g.id] ? '  ×' + st.treats[g.id] : '';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.goodId = g.id;
      btn.className = 'shop-good' + (reason ? ' unavailable' : ' available') +
        (g.id === 'sugar' ? ' shop-good-sugar' : '');
      btn.innerHTML = '<span class="shop-good-icon">' + g.icon + '</span>' +
        '<span class="shop-good-main"><b>' + g.name + owned + '</b>' +
        '<small' + (countdown ? ' class="shop-sugar-countdown"' : '') + '>' +
        (reason || g.desc) + '</small></span>' +
        '<span class="shop-good-price">€' + g.cost + '</span>';
      btn.addEventListener('click', () => buyShopGood(g.id));
      shopGoodsEl.appendChild(btn);
    }
  }
  function buyShopGood(id) {
    audio.unlock();
    const res = yard.buyShopItem ? yard.buyShopItem(id) : { ok: false };
    if (res.ok) {
      shopBoughtThisVisit = true;
      if (audio.sfxCoin) audio.sfxCoin(true);
      if (id === 'sugar') { shopVoice('shop_sugar'); renderShop('🍭 Sugar! Place the machine where the kids play!'); }
      else if (id === 'lollipop') { shopVoice('shop_lollipop'); renderShop('🍬 Yummy! Sugar rush!'); }
      else { shopVoice('shop_thanks'); renderShop('Thank you, dear!'); }
      updateHudUI();
      saveRun();
      return true;
    }
    if (res.reason === 'needMachine') {
      shopVoice('shop_need_machine');
      renderShop('That sugar is for a candy floss machine, dear. Have a look in your barn!');
    } else if (res.reason === 'noSugar') {
      shopVoice('shop_no_sugar');
      renderShop(res.restockInSec > 0
        ? 'Sorry, dear. 🚚 Sugar delivery in ' + sugarCountdownText(res.restockInSec) + '!'
        : 'Sorry, dear. The sugar is all gone.');
    } else if (res.reason === 'haveSugar') {
      renderShop('🍭 The sugar is already in your machine, dear!');
    } else if (res.reason === 'noMoney') {
      renderShop('Not enough euros, dear. Boo somebody first! 👻');
    }
    return false;
  }
  function openShop() {
    if (gameState !== 'playing' || miniGameActive || alienTown.active || adminPromptKind) return false;
    if (shopOpen) return true;
    shopOpen = true;
    shopBoughtThisVisit = false;
    resetInputState();
    if (yard.shop) yard.shop.visits = (yard.shop.visits || 0) + 1;
    renderShop('Hello, Nathaniel! Welcome to my shop! 🛍️');
    startShopCountdown(); // v2.7.82
    if (shopEl) shopEl.classList.remove('hidden');
    document.body.classList.add('shop-open');
    audio.unlock();
    shopVoice('shop_hello');
    if (btnShopClose) setTimeout(() => btnShopClose.focus(), 60);
    return true;
  }
  function closeShop() {
    if (!shopOpen) return false;
    shopOpen = false;
    stopShopCountdown(); // v2.7.82
    if (shopEl) shopEl.classList.add('hidden');
    document.body.classList.remove('shop-open');
    if (shopBoughtThisVisit) shopVoice('shop_thanks');
    saveRun();
    return true;
  }
  yard.onShop = () => openShop();
  if (btnShopClose) btnShopClose.addEventListener('click', () => {
    audio.unlock(); closeShop();
  });
  if (shopEl) shopEl.addEventListener('click', (e) => {
    if (e.target === shopEl) closeShop();
  });

  function updateAlienHud() {
    if (alienKillsEl) alienKillsEl.textContent = alienTown.kills + ' / ' + alienTown.goal;
    if (alienProgressEl) alienProgressEl.style.width =
      Math.round(100 * alienTown.kills / alienTown.goal) + '%';
    const hp = Math.max(0, Math.round(alienTown.health));
    if (alienHealthFillEl) {
      alienHealthFillEl.style.width = hp + '%';
      alienHealthFillEl.classList.toggle('low', hp <= 30);
    }
    if (alienHealthNumEl) alienHealthNumEl.textContent = String(hp);
    if (alienHealthMeterEl) alienHealthMeterEl.setAttribute('aria-valuenow', String(hp));
    if (alienGoalEl) alienGoalEl.textContent = (alienTown.defeated
      ? '💥 The aliens got you!'
      : alienTown.wins === 0
        ? 'Save the town • Reward €20'
        : 'Save the town again • ' + alienTown.goal + ' aliens, no euros!') +
      ' • 🆘 ' + alienTown.rescued + '/' + alienTown.rescues.length;
  }
  function enterAlienTown() {
    if (gameState !== 'playing' || alienTown.active || miniGameActive) return false;
    if (kamilCountNow() < 10) return false; // v2.7.49 Kamil's game unlocks with the tenth Kamil
    closeAdminPrompt();
    yard.sendAdminHome(false); // he waits by the house for the return
    resetInputState();
    alienFireHeld = false;
    alienAim.active = false;
    alienTown.enter();
    document.body.classList.add('alien-mode');
    if (alienHudEl) alienHudEl.classList.remove('hidden');
    if (btnAlienFire) btnAlienFire.classList.remove('hidden');
    hudEl.classList.add('hidden');
    touchEl.classList.remove('hidden');
    updateAlienHud();
    audio.unlock();
    if (audio.sfxUfo) audio.sfxUfo();
    saveRun();
    return true;
  }
  function exitAlienTown(reason) {
    if (!alienTown.active) return false;
    alienTown.exit();
    alienFireHeld = false;
    alienAim.active = false;
    document.body.classList.remove('alien-mode');
    if (alienHudEl) alienHudEl.classList.add('hidden');
    if (btnAlienFire) { btnAlienFire.classList.add('hidden'); btnAlienFire.classList.remove('firing'); }
    // back on the square, facing Kamil
    if (yard.p) {
      yard.p.x = 455; yard.p.y = 826; yard.p.facing = -Math.PI / 2;
      yard.cam.x = yard.p.x; yard.cam.y = yard.p.y;
    }
    resetInputState();
    hudEl.classList.remove('hidden');
    touchEl.classList.toggle('hidden', gameState !== 'playing');
    updateHudUI();
    if (reason === 'victory') showToast(alienTown.wins <= 1
      ? '🎉 Town saved! Kamil pays €20! 💶'
      : '🎉 Town saved again! Next time: ' + alienTown.goalForWins(alienTown.wins) + ' aliens! 👽');
    else if (reason === 'defeat') showToast('💥 Oh no! The aliens got you — try again, Nathaniel! 👽');
    else showToast('🕵️ Back with Kamil — the aliens will wait! 👽');
    saveRun();
    // no bonus mini-game ambush on the way out of Kamil's game:
    // an owed milestone opens at the next euro gain instead
    return true;
  }
  alienTown.onKill = () => {
    saveData.alienKillsTotal = (saveData.alienKillsTotal || 0) + 1;
    storeSave();
  };
  alienTown.onVictory = (info) => {
    // v2.7.54: euros only once, ever (until a brand-new game).
    // Repeat victories: Kamil's "again" line, no money to farm.
    saveData.alienWins = info.wins;
    if (info.first && info.reward > 0) {
      euros += info.reward;
      audio.sfxCoin(true);
      audio.playVoice('kamil_ufo_reward', { priority: true });
    } else {
      audio.playVoice('kamil_ufo_again', { priority: true });
    }
    storeSave();
    updateHudUI();
    updateAlienHud();
    saveRun();
  };
  alienTown.onDefeat = () => { updateAlienHud(); saveRun(); };
  alienTown.onFinished = (result) => exitAlienTown(result === 'defeat' ? 'defeat' : 'victory');
  if (btnAdminYes) btnAdminYes.addEventListener('click', () => { audio.unlock(); enterAlienTown(); });
  if (btnAdminNo) btnAdminNo.addEventListener('click', () => {
    audio.unlock();
    const wasLong = adminPromptKind === 'long';
    closeAdminPrompt();
    yard.sendAdminHome(true);
    showToast(wasLong
      ? '🕵️ Kamil will wait on the square in front of the house! 🛸'
      : '🕵️ Kamil stays here — talk to him any time! 🛸');
    saveRun();
  });
  if (btnAlienExit) btnAlienExit.addEventListener('click', () => { audio.unlock(); exitAlienTown('exit'); });
  if (btnAlienFire) {
    const fireOn = (e) => {
      e.preventDefault(); e.stopPropagation();
      audio.unlock();
      alienFireHeld = true;
      btnAlienFire.classList.add('firing');
      try { btnAlienFire.setPointerCapture(e.pointerId); } catch (err) {}
    };
    const fireOff = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      alienFireHeld = false;
      btnAlienFire.classList.remove('firing');
    };
    btnAlienFire.addEventListener('pointerdown', fireOn);
    btnAlienFire.addEventListener('pointerup', fireOff);
    btnAlienFire.addEventListener('pointercancel', fireOff);
    btnAlienFire.addEventListener('lostpointercapture', () => fireOff(null));
    btnAlienFire.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  let lastResult = saveData.lastResult || null;
  function bestLineText() {
    const b = saveData.best;
    const kamils = (yard.kamils ? yard.kamilCount()
      : (Array.isArray(saveData.kamils) ? saveData.kamils.length : 0));
    const parts = [];
    if (b) parts.push(`🏆 Best score: €${b.euros} • ${b.rank}`);
    parts.push(`🕵️ Hidden Kamils: ${kamils}/10`);
    return parts.join(' • ');
  }
  function refreshBestLines() {
    // v2.0.45: the main menu shows only the record (if any) — the
    // Hidden Kamils counter lives in the game (toast on Continue,
    // pause screen, end screen), not alone on the main page.
    const menuEl = document.getElementById('menu-best');
    if (menuEl) {
      const b = saveData.best;
      menuEl.textContent = b ? `🏆 Best score: €${b.euros} • ${b.rank}` : '';
      menuEl.classList.toggle('hidden', !b);
    }
    refreshSaveUI();
  }
  // The scoreboard picture: a proper little poster of the result,
  // drawn fresh each time so Save and Share always carry the
  // latest round (Share makes its own snapshot too).
  function makeScoreboardCanvas() {
    const r = lastResult || { euros, stars: 1, rank: 'Sneaky Sprout!', combo: Math.max(1, bestCombo),
      pounces: totalPounces, breakdown: { ...earningsByNpc }, isRecord: false };
    const cv = document.createElement('canvas');
    cv.width = 1080; cv.height = 1350;
    const c = cv.getContext('2d');
    const grad = c.createLinearGradient(0, 0, 0, 1350);
    grad.addColorStop(0, '#0f3d2e'); grad.addColorStop(0.55, '#14532d'); grad.addColorStop(1, '#7a1f1f');
    c.fillStyle = grad; c.fillRect(0, 0, 1080, 1350);
    // snow dots
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 160; i++) {
      const x = (i * 173) % 1080, y = (i * 291) % 1350, rad = 2 + (i % 4);
      c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
    }
    c.strokeStyle = '#ffcf4a'; c.lineWidth = 10;
    c.beginPath(); c.roundRect(36, 36, 1008, 1278, 42); c.stroke();
    c.textAlign = 'center';
    c.fillStyle = '#ffe9a8';
    c.font = '700 44px Fredoka, Nunito, sans-serif';
    c.fillText('🎄 CHRISTMAS EURO HUNT 🎄', 540, 130);
    c.fillStyle = '#ffffff';
    c.font = '700 92px Fredoka, Nunito, sans-serif';
    c.fillText('NATHANIEL', 540, 232);
    c.fillStyle = '#ffcf4a';
    c.font = '600 58px Fredoka, Nunito, sans-serif';
    c.fillText('the Stalker', 540, 302);
    c.font = '76px sans-serif';
    c.fillText('⭐'.repeat(r.stars || 1) + '☆'.repeat(5 - (r.stars || 1)), 540, 408);
    c.fillStyle = '#ffffff';
    c.font = '700 64px Fredoka, Nunito, sans-serif';
    c.fillText(r.rank || '', 540, 492);
    if (r.isRecord) {
      c.fillStyle = '#ffcf4a';
      c.font = '700 46px Fredoka, Nunito, sans-serif';
      c.fillText('🏆 NEW RECORD! 🏆', 540, 556);
    }
    // big euro coin
    const coinY = r.isRecord ? 740 : 710;
    c.fillStyle = '#ffcf4a'; c.strokeStyle = '#9e5d00'; c.lineWidth = 12;
    c.beginPath(); c.arc(540, coinY, 138, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#4d2c00';
    c.font = '900 128px Nunito, sans-serif';
    c.fillText('€' + r.euros, 540, coinY + 46);
    c.fillStyle = '#ffffff';
    c.font = '800 42px Nunito, sans-serif';
    c.fillText(`Best Combo: x${r.combo}   •   Boos / catches: ${r.pounces}`, 540, coinY + 218);
    const bd = r.breakdown || {};
    c.font = '800 44px Nunito, sans-serif';
    c.fillText(`🧔 Daddy €${bd.daddy || 0}    👩 Mummy €${bd.anika || 0}`, 540, coinY + 300);
    c.fillText(`🧣 Cioci €${bd.cioci || 0}    👵 Babci €${bd.babci || 0}`, 540, coinY + 366);
    if (saveData.best) {
      c.fillStyle = '#ffe9a8';
      c.font = '800 40px Nunito, sans-serif';
      c.fillText(`🏆 Best score: €${saveData.best.euros}`, 540, 1222);
    }
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.font = '700 30px Nunito, sans-serif';
    c.fillText('Developed by K.G. STUDIO • Easy-Site.pl', 540, 1276);
    return cv;
  }
  function scoreboardBlob() {
    return new Promise((resolve) => {
      try { makeScoreboardCanvas().toBlob((b) => resolve(b), 'image/png'); }
      catch (e) { resolve(null); }
    });
  }
  async function downloadScoreboard() {
    const blob = await scoreboardBlob();
    if (!blob) { showToast('📸 Could not make the picture'); return false; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nathaniel-score-' + ((lastResult && lastResult.euros) || euros) + '-euros.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast('📸 Scoreboard saved!');
    return true;
  }
  async function shareScoreboard() {
    // Sharing makes its own fresh snapshot of the scoreboard.
    const blob = await scoreboardBlob();
    const text = `🎄 Nathaniel the Stalker — I collected €${(lastResult && lastResult.euros) || euros}! ` +
      `${(lastResult && lastResult.rank) || ''} Can you beat it? 💶`;
    if (blob && navigator.share) {
      const file = new File([blob], 'nathaniel-score.png', { type: 'image/png' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Nathaniel the Stalker', text });
          return true;
        } catch (e) {
          if (e && e.name === 'AbortError') return false; // player closed the sheet
        }
      }
    }
    if (navigator.share) {
      try { await navigator.share({ title: 'Nathaniel the Stalker', text }); return true; }
      catch (e) { if (e && e.name === 'AbortError') return false; }
    }
    // No Web Share (desktop browser): fall back to saving the
    // picture so it can be sent by hand — Messenger/WhatsApp/SMS.
    showToast('📤 Sharing not available here — saving the picture instead');
    return downloadScoreboard();
  }
  if (btnSaveScore) btnSaveScore.addEventListener('click', () => { downloadScoreboard(); });
  if (btnShareScore) btnShareScore.addEventListener('click', () => { shareScoreboard(); });
  global.Characters.renderStartPortraits();

  // v2.0.20: bonus mini-games at €10 / €30 / €50 / €70 (was every €10,
  // which chained: the bonus itself nearly paid for the next game).
  // v2.7.56: grand finale at €150 — Santa's Golden Sleigh, max €20.
  // The Next bar stays until €150, then leaves the screen for good.
  const GOALS = [
    { euros: 10, label: 'Mini-Game!', icon: '🪙' },
    { euros: 30, label: 'Mini-Game!', icon: '🎁' },
    { euros: 50, label: 'Mini-Game!', icon: '🎄' },
    { euros: 70, label: 'Mini-Game!', icon: '☃️' },
    { euros: 150, label: "Santa's Golden Sleigh!", icon: '🎅' },
  ];
  const MINIGAME_THRESHOLDS = [10, 30, 50, 70, 150];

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
  const MINIGAME_CYCLE = ['euro_rain', 'gift_rush', 'light_tree', 'snowball_fight', 'santa_sleigh'];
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

  // v2.0.33: how audible an indoor adult is RIGHT NOW — a smooth
  // function of distance and walls, re-read live while they speak
  // (audio.js volumeFn), so walking toward a muffled voice from
  // the next room makes it louder and clearer mid-line, and
  // walking away muffles it again. Same room: full up close,
  // easing down across the room. Adjacent room: a dull murmur
  // through the wall, stronger near the shared wall/doorway —
  // and if Nathaniel can actually SEE the speaker through the
  // doorway (line of sight), the wall no longer muffles them.
  // Diagonal room: barely-there murmur that grows as he crosses
  // the house. Outside in the yard, indoor voices are silent.
  function getSpeakerVolume(npc) {
    if (!npc) return 1.0;
    if (yard.active) return 0;
    const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
    const pRoom = global.GameMap.getRoomAt(player.x, player.y);
    const nRoom = global.GameMap.getRoomAt(npc.x, npc.y);
    const sameRoomVol = Math.max(0.62, Math.min(1.0, 1.15 - dist / 900));
    if (pRoom === nRoom) return sameRoomVol;
    if (global.GameMap.hasLineOfSight(npc.x, npc.y, player.x, player.y)) {
      return sameRoomVol * 0.82; // through the open doorway, distance still counts
    }
    const adj = ROOM_NEIGHBORS[pRoom] || [];
    if (adj.includes(nRoom)) {
      return Math.max(0.14, Math.min(0.36, 0.44 - dist / 1500));
    }
    return Math.max(0.04, Math.min(0.10, 0.17 - dist / 6500));
  }

  // v2.0.33: every adult line carries its live audibility, so the
  // mixer keeps re-reading distance/rooms while it plays.
  function speakNpc(npc, key, priority, recordedOnly) {
    if (!npc) return audio.speak(key, !!priority, null, 1.0, !!recordedOnly);
    return audio.speak(key, !!priority, null, getSpeakerVolume(npc),
      !!recordedOnly, () => getSpeakerVolume(npc));
  }

  // v2.0.49: Nathaniel's indoor bubbles are SPOKEN in his own
  // recorded voice (en-US-AnaNeural +8% / +8 Hz, see audio.js),
  // not silent text. Per-line cooldown stops hint bubbles from
  // spamming; story beats pass cd 0 and always speak.
  const _nathVoiceAt = {};
  let lastNathVoice = null; // QA
  function sayNathaniel(text, timer, style, voiceKey, cd) {
    player.bubbleText = text;
    player.bubbleTimer = timer;
    if (style) player.bubbleStyle = style;
    if (!voiceKey) return;
    const now = performance.now() / 1000;
    if (cd > 0 && now - (_nathVoiceAt[voiceKey] || -1e9) < cd) return;
    _nathVoiceAt[voiceKey] = now;
    lastNathVoice = { text, voiceKey };
    if (audio.playVoice) audio.playVoice(voiceKey, { priority: true, recordedOnly: true });
    else audio.speak(voiceKey, true, null, 1.0, true);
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
  let selectedDuration = 0; // v2.0.41: ENDLESS is the default round time
  let gameState = 'menu';
  let elapsed = 0;
  let timeLeft = Infinity; // v2.0.41: endless by default
  let endlessElapsed = 0;
  let tvRewardCooldown = 0;
  let eggsCarried = 0;   // v2.0.29: 20 caught eggs, delivered to Babci for €3
  let eggCooldown = 0;   // v2.0.29: hens rest only AFTER the delivery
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
  // v2.0.26: Cioci pops outside every 2 minutes to find Nathaniel
  // (bubble only, no voice). Timer holds while he is indoors and
  // fires as soon as he is out; next visit 2 min after she is home.
  let ciociVisitTimer = 120;
  let ciociVisitActive = false;
  // v2.0.28: tap-to-hide auto-sneak + boar sled hallway scene
  let autoHide = null;
  let boarScene = null;
  let bounceHintShown = false; // v2.0.59: joystick hint once per round
  let lastPetCallAt = {};
  let nextBonusAt = 10;
  let bonusIndex = 0;
  // v2.7.59: skipped bonuses (leaderboard list), the bonus whose
  // intro/play is open right now, and an unlocked bonus waiting
  // for its moment (after the money is collected, never at the
  // jump-out-of-hiding instant).
  let skippedBonuses = [];
  let currentBonus = null;
  let pendingBonus = null;
  let pendingBonusTimer = null;
  let adminPendingEuros = null; // v2.7.56 easter egg money editor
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
    // v2.7.90: a reset must also send the floating stick base
    // home — leaving the zone shifted with joy-live on was the
    // "frozen stick" look (base displaced, knob centred, dead
    // until re-touched). Door transitions no longer reset at
    // all; this covers pause/mini-game/admin resets.
    if (joystickZone) {
      joystickZone.classList.remove('joy-live');
      joystickZone.style.transform = 'translate(0px, 0px)';
    }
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
    // v2.0.59: sofa/armchair bouncing (see BOUNCE module below)
    bounceCoverId: null,
    bounceHops: 0,
    bounceHopKind: null, // 'on' | 'move' | 'off' while a bounce hop flies
    bounceCooldown: 0,
    bounceSquash: 0,
    bounceLineCooldown: 0, // v2.0.62: >=5 s of silence between bounce lines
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
    doorGuard = null; yard.doorEntryBlocked = false; // v2.7.90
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
    eggsCarried = 0; eggCooldown = 0; yard.eggsCarried = 0; yard.eggCd = 0;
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
    closeLeaderboard(); // v2.7.51 fresh round, no window left open
    ciociVisitTimer = 120; ciociVisitActive = false; // v2.0.26 first visit 2 min in
    autoHide = null; boarScene = null; lastPetCallAt = {}; // v2.0.28
    nextBonusAt = MINIGAME_THRESHOLDS[0];
    bonusIndex = 0;
    skippedBonuses = []; // v2.7.59 fresh round, no skipped bonuses
    currentBonus = null;
    pendingBonus = null;
    if (pendingBonusTimer) { clearTimeout(pendingBonusTimer); pendingBonusTimer = null; }
    // v2.7.56 admin money: applied once at start, earlier bonus
    // thresholds skipped so nothing pops up right after starting
    if (adminPendingEuros != null) {
      applyAdminMoney(adminPendingEuros);
      adminPendingEuros = null;
      refreshAdminPending();
    }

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
    player.bounceCoverId = null; // v2.0.59
    player.bounceHops = 0;
    player.bounceHopKind = null;
    player.bounceCooldown = 0;
    player.bounceSquash = 0;
    player.bounceLineCooldown = 0; // v2.0.62
    bounceHintShown = false;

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

  // ==================== v2.0.45: FULL SAVE SYSTEM ====================
  // The whole game, exactly as it is, in browser storage:
  // money/combo/pounces/earnings, timer, goals + mini-game bonus
  // ladder, eggs, Nathaniel (house + yard position, hiding, tiptoe),
  // the whole family (positions, routes, tasks, kurde timers),
  // pranks, sweets, lights, house pets, and the complete yard
  // (yard.serializeState: props, laundry, gates, dogs, boars, kids,
  // hens, Remek, girls, Fix-It, Cioci, sled, traps, Kamils...).
  // Autosaved every 1.2 s in play, on pause/menu, at the front
  // door, on money/Kamil/sword events, and when the page hides or
  // closes. Main menu: CONTINUE resumes it exactly; NEW GAME is a
  // brand-new game from absolute zero (v2.0.46: Kamils 0/10, €0,
  // house/yard/family/items rebuilt, sword back on the snow,
  // record + last result + TV hi-scores erased, storage clean —
  // only the menu choices round length + mute + zoom + music
  // volume survive, because
  // the player just picked them); RELOAD in pause erases the same
  // plus those settings and lands back on the menu.
  function plainClone(v, seen) {
    if (v === Infinity) return { __inf: 1 };
    if (v === -Infinity) return { __inf: -1 };
    if (typeof v === 'number' && Number.isNaN(v)) return 0;
    if (!v || typeof v !== 'object') return (typeof v === 'function' || typeof v === 'undefined') ? undefined : v;
    seen = seen || new WeakMap();
    if (seen.has(v)) return undefined;
    if (Array.isArray(v)) {
      const arr = []; seen.set(v, arr);
      for (const it of v) { const c = plainClone(it, seen); arr.push(c === undefined ? null : c); }
      return arr;
    }
    const out = {}; seen.set(v, out);
    for (const k of Object.keys(v)) {
      const c = plainClone(v[k], seen);
      if (c !== undefined) out[k] = c;
    }
    return out;
  }
  function plainRevive(v) {
    if (!v || typeof v !== 'object') return v;
    if (v.__inf === 1) return Infinity;
    if (v.__inf === -1) return -Infinity;
    if (Array.isArray(v)) return v.map(plainRevive);
    const out = {};
    for (const k of Object.keys(v)) out[k] = plainRevive(v[k]);
    return out;
  }
  function hasSavedRun() {
    return !!(saveData.run && typeof saveData.run === 'object' &&
      typeof saveData.run.euros === 'number');
  }
  function kamilCountNow() {
    if (yard.kamils && yard.kamils.length) return yard.kamilCount();
    return Array.isArray(saveData.kamils) ? saveData.kamils.length : 0;
  }
  function serializeRun() {
    // v2.7.89: yard.serializeState() already returns a plain
    // clone and alien.serialize() a plain object — running the
    // WHOLE run through plainClone again cloned the biggest
    // part of the save twice every autosave (a visible hitch
    // every 1.2 s on weaker phones). Clone only the house part,
    // attach yard/alien as-is: identical save format.
    const run = plainClone({
      v: 1, savedAt: Date.now(),
      selectedDuration, elapsed, timeLeft, endlessElapsed,
      euros, combo, bestCombo, totalPounces,
      earningsByNpc: { ...earningsByNpc }, unlockedGoalIdx,
      bonusIndex, nextBonusAt, bonusChampion,
      skippedBonuses, pendingBonus, // v2.7.59 leaderboard list + owed bonus
      tvRewardCooldown, eggsCarried, eggCooldown,
      ciociVisitTimer, ciociVisitActive,
      player: { ...player }, npcs, pranks, sweetsBowls,
      treeLightsOff: !!global.GameMap.treeLightsOff,
      studyLampOff: !!global.GameMap.studyLampOff,
      roomKurdeLock: { ...roomKurdeLock },
      cam: { x: cam.x, y: cam.y },
      cooldowns: {
        stepCooldown, sneakyCooldown, noiseRingCooldown, footprintCooldown,
        babciAmbientCooldown, ciociCandyCooldown,
        skyGrowlCd, skyWasNear, skyGrowlCount, lastPetVoiceAt, lastPetSoundAt,
      },
      lastPetCallAt, autoHide, boarScene, footprints,
      pets: {
        t: housePets.t, sky: housePets.sky, wed: housePets.wed,
        fish: housePets.fish, airBubbles: housePets.airBubbles,
        evePhase: housePets.evePhase, eveBoostT: housePets.eveBoostT,
        fishBoostT: housePets.fishBoostT, callCd: housePets.callCd,
      },
      yardActive: !!yard.active,
      mini: (miniGameActive && miniGames.currentId) ? {
        id: miniGames.currentId, phase: miniGames.phase,
        score: miniGames.score, timeLeft: miniGames.timeLeft,
        eggCaught: miniGames.eggCaught || 0,
        bonus: currentBonus, // v2.7.59 so a skip after Continue still lands on the board
        sledChosen: miniGames.sledChosen ? miniGames.sledChosen.slice() : null, // v2.7.59 race rivals
      } : null,
      kamils: yard.kamilFoundIds ? [...yard.kamilFoundIds]
        : (Array.isArray(saveData.kamils) ? [...saveData.kamils] : []),
      hasSword: !!(yard.hasSword || saveData.hasSword),
      alienActive: !!alienTown.active,
    });
    run.yard = yard.serializeState ? yard.serializeState() : null;
    run.alien = alienTown.serialize(); // v2.7.49 invasion progress
    return run;
  }
  function saveRun() {
    if (gameState !== 'playing' && gameState !== 'paused') return false;
    try {
      saveData.run = serializeRun();
      saveData.kamils = saveData.run.kamils;
      if (saveData.run.hasSword) saveData.hasSword = true;
      storeSave();
      return true;
    } catch (e) { return false; }
  }
  let newGameArmUntil = 0, reloadArmUntil = 0, restartArmUntil = 0;
  // v2.0.46: anything a fresh start would erase? Drives the
  // NEW GAME label + two-tap confirm even when no run is saved
  // (finished round, but Kamils/record/sword still on file).
  function hasProgressToErase() {
    return hasSavedRun() || kamilCountNow() > 0 || !!saveData.best ||
      !!saveData.lastResult || !!saveData.hasSword || !!saveData.kamilReward ||
      !!saveData.alienWins || !!saveData.alienKillsTotal; // v2.7.49/54
  }
  function refreshSaveUI() {
    const run = hasSavedRun() ? saveData.run : null;
    if (btnContinue) {
      btnContinue.classList.toggle('hidden', !run);
      if (run && continueSubEl) {
        const where = run.yardActive ? '🌲 outside' : '🏠 at home';
        const clock = !run.selectedDuration ? '∞ endless'
          : '⏱ ' + Math.floor(Math.max(0, run.timeLeft || 0) / 60) + ':' +
            String(Math.floor(Math.max(0, run.timeLeft || 0) % 60)).padStart(2, '0') + ' left';
        continueSubEl.textContent = '€' + run.euros + ' • ' + where + ' • ' + clock;
      }
    }
    if (btnPlay && playLabelEl) {
      const progress = hasProgressToErase();
      const armed = progress && Date.now() < newGameArmUntil;
      btnPlay.classList.toggle('new-game-btn', !!run);
      btnPlay.classList.toggle('confirm-btn', !!armed);
      playLabelEl.textContent = armed
        ? '⚠️ SURE? NEW GAME ERASES EVERYTHING — TAP AGAIN'
        : progress ? '✨ NEW GAME' : 'PLAY NOW!';
      const spark = document.getElementById('play-sparkle');
      if (spark) spark.classList.toggle('hidden', progress);
    }
    if (btnRestartPause) {
      const armed = Date.now() < restartArmUntil;
      btnRestartPause.classList.toggle('confirm-btn', armed);
      btnRestartPause.textContent = armed
        ? '⚠️ SURE? ERASE EVERYTHING — TAP AGAIN'
        : 'RESTART ROUND ↻';
    }
    if (btnReloadPause) {
      const armed = Date.now() < reloadArmUntil;
      btnReloadPause.classList.toggle('confirm-btn', armed);
      btnReloadPause.textContent = armed
        ? '⚠️ SURE? ERASE EVERYTHING — TAP AGAIN'
        : '↻ RELOAD — RESET EVERYTHING';
    }
    const pauseEl = document.getElementById('pause-progress');
    if (pauseEl) {
      const parts = ['💶 €' + euros, '🕵️ Hidden Kamils: ' + kamilCountNow() + '/10'];
      if (saveData.best) parts.push('🏆 Best: €' + saveData.best.euros);
      pauseEl.textContent = parts.join(' • ');
    }
  }
  function restoreRun() {
    if (!hasSavedRun()) return false;
    const run = plainRevive(saveData.run);
    // Collection state first, so the fresh base round is built with
    // the right Kamils/sword, then the saved world goes over it.
    yard.kamilSavedIds = Array.isArray(run.kamils) ? run.kamils
      : (Array.isArray(saveData.kamils) ? saveData.kamils : []);
    yard.rememberedSword = !!(run.hasSword || saveData.hasSword);
    if (typeof run.selectedDuration === 'number') {
      selectedDuration = run.selectedDuration;
      saveData.duration = selectedDuration;
      document.querySelectorAll('.dur-btn').forEach((b) =>
        b.classList.toggle('active', Number(b.getAttribute('data-seconds')) === selectedDuration));
    }
    resetRound();
    const num = (v, d) => (typeof v === 'number' && !Number.isNaN(v) ? v : d);
    elapsed = num(run.elapsed, 0);
    endlessElapsed = num(run.endlessElapsed, 0);
    timeLeft = selectedDuration === 0 ? Infinity : num(run.timeLeft, selectedDuration);
    euros = num(run.euros, 0); combo = num(run.combo, 0);
    bestCombo = num(run.bestCombo, 0); totalPounces = num(run.totalPounces, 0);
    if (run.earningsByNpc) for (const k of Object.keys(earningsByNpc))
      earningsByNpc[k] = num(run.earningsByNpc[k], 0);
    unlockedGoalIdx = num(run.unlockedGoalIdx, -1);
    bonusIndex = num(run.bonusIndex, 0);
    nextBonusAt = (typeof run.nextBonusAt === 'number') ? run.nextBonusAt
      : (bonusIndex < MINIGAME_THRESHOLDS.length ? MINIGAME_THRESHOLDS[bonusIndex] : Infinity);
    bonusChampion = !!run.bonusChampion;
    // v2.7.59: only real bonus-cycle games, each at most once
    skippedBonuses = (Array.isArray(run.skippedBonuses) ? run.skippedBonuses : [])
      .filter((b, i, arr) => b && MINIGAME_CYCLE.includes(b.id) &&
        typeof b.milestone === 'number' &&
        arr.findIndex((x) => x && x.id === b.id) === i);
    pendingBonus = (run.pendingBonus && MINIGAME_CYCLE.includes(run.pendingBonus.id) &&
      typeof run.pendingBonus.milestone === 'number') ? run.pendingBonus : null;
    currentBonus = null;
    tvRewardCooldown = num(run.tvRewardCooldown, 0);
    eggsCarried = num(run.eggsCarried, 0); eggCooldown = num(run.eggCooldown, 0);
    ciociVisitTimer = num(run.ciociVisitTimer, 120);
    ciociVisitActive = !!run.ciociVisitActive;
    if (run.player) Object.assign(player, run.player);
    if (Array.isArray(run.npcs)) for (const saved of run.npcs) {
      const npc = npcs.find((n) => n.id === saved.id);
      if (npc) Object.assign(npc, saved);
    }
    if (Array.isArray(run.pranks)) for (const saved of run.pranks) {
      const pr = pranks.find((x) => x.id === saved.id);
      if (pr) Object.assign(pr, saved);
    }
    if (Array.isArray(run.sweetsBowls)) for (const saved of run.sweetsBowls) {
      const bowl = sweetsBowls.find((x) => x.id === saved.id);
      if (bowl) Object.assign(bowl, saved);
    }
    global.GameMap.treeLightsOff = !!run.treeLightsOff;
    global.GameMap.studyLampOff = !!run.studyLampOff;
    for (const k of Object.keys(roomKurdeLock)) delete roomKurdeLock[k];
    if (run.roomKurdeLock) Object.assign(roomKurdeLock, run.roomKurdeLock);
    if (run.cam) { cam.x = num(run.cam.x, cam.x); cam.y = num(run.cam.y, cam.y); }
    if (run.cooldowns) {
      const c = run.cooldowns;
      stepCooldown = num(c.stepCooldown, 0); sneakyCooldown = num(c.sneakyCooldown, 0);
      noiseRingCooldown = num(c.noiseRingCooldown, 0);
      footprintCooldown = num(c.footprintCooldown, 0);
      babciAmbientCooldown = num(c.babciAmbientCooldown, 24);
      ciociCandyCooldown = num(c.ciociCandyCooldown, 26);
      skyGrowlCd = num(c.skyGrowlCd, 0); skyWasNear = !!c.skyWasNear;
      skyGrowlCount = num(c.skyGrowlCount, 0);
      // v2.7.78: lastPetVoiceAt / lastPetSoundAt / lastPetCallAt
      // are performance.now() stamps — meaningless after a reload
      // (the clock restarts near zero). Restoring them blocked
      // Sky's call voice and growl for as long as the previous
      // session had lasted, while Wednesday (never called that
      // session, no stamp) answered fine. Anti-spam clocks start
      // fresh on Continue; they are never saved meaningfully.
      lastPetVoiceAt = 0; lastPetSoundAt = 0;
    }
    lastPetCallAt = {};
    autoHide = run.autoHide || null;
    boarScene = run.boarScene || null;
    footprints = Array.isArray(run.footprints) ? run.footprints : [];
    if (run.pets) {
      housePets.t = num(run.pets.t, 0);
      if (run.pets.sky) Object.assign(housePets.sky, run.pets.sky);
      if (run.pets.wed) Object.assign(housePets.wed, run.pets.wed);
      if (Array.isArray(run.pets.fish)) housePets.fish = run.pets.fish;
      if (Array.isArray(run.pets.airBubbles)) housePets.airBubbles = run.pets.airBubbles;
      housePets.evePhase = num(run.pets.evePhase, 0);
      housePets.eveBoostT = num(run.pets.eveBoostT, 0);
      housePets.fishBoostT = num(run.pets.fishBoostT, 0);
      housePets.callCd = run.pets.callCd || {};
    }
    if (run.yard && yard.restoreState) yard.restoreState(run.yard);
    alienTown.wins = Math.max(0, saveData.alienWins | 0); // v2.7.54
    if (run.alien) alienTown.restore(run.alien); else alienTown.reset();
    // v2.7.49: closed mid-invasion -> Continue lands back in the
    // town with the same kill count; closed during Kamil's
    // question -> he is simply waiting on the front square.
    if (run.alienActive && yard.active) {
      setScreen('playing');
      resizeCanvas();
      enterAlienTown();
      showToast('👽 Back to Kamil’s alien town! ' + alienTown.kills + '/' + alienTown.goal);
      saveRun();
      refreshSaveUI();
      return true;
    }
    yard.eggsCarried = eggsCarried; yard.eggCd = eggCooldown;
    miniGameActive = false;
    setScreen('playing');
    resizeCanvas();
    updateHudUI();
    // A mini-game that was open when the game closed reopens with
    // its score and clock (fresh board, same progress).
    if (run.mini && run.mini.id && run.mini.id !== 'tv_menu' &&
        (run.mini.phase === 'intro' || run.mini.phase === 'playing')) {
      miniGameActive = true;
      if (Array.isArray(run.mini.sledChosen)) miniGames.sledChosen = run.mini.sledChosen.slice(); // v2.7.59
      miniGames.sledKamilUnlocked = kamilCountNow() >= 10;
      if (run.mini.bonus && MINIGAME_CYCLE.includes(run.mini.bonus.id)) {
        currentBonus = run.mini.bonus; // v2.7.59
      } else if (MINIGAME_CYCLE.includes(run.mini.id)) {
        const bi = MINIGAME_CYCLE.indexOf(run.mini.id);
        currentBonus = { id: run.mini.id, milestone: MINIGAME_THRESHOLDS[bi], fromLeaderboard: false };
      }
      miniGames.open(run.mini.id, currentBonus ? currentBonus.milestone : undefined);
      if (run.mini.phase === 'playing') {
        miniGames.startPlay();
        miniGames.score = num(run.mini.score, 0);
        if (typeof run.mini.timeLeft === 'number' && run.mini.timeLeft > 0)
          miniGames.timeLeft = run.mini.timeLeft;
        if (run.mini.id === 'egg_catch') miniGames.eggCaught = num(run.mini.eggCaught, 0);
      }
    } else if (run.mini && run.mini.id === 'tv_menu') {
      miniGameActive = true;
      miniGames.openTvMenu();
    }
    showToast('▶ Welcome back! €' + euros + ' • 🕵️ Hidden Kamils: ' + kamilCountNow() + '/10');
    if (pendingBonus && !miniGameActive) schedulePendingBonus(1200); // v2.7.59
    saveRun();
    refreshSaveUI();
    return true;
  }
  // v2.0.46: ONE hard reset behind NEW GAME, RESTART ROUND and
  // RELOAD, so no start-over path can leave anything behind.
  // Erases every storage key the game owns (the save + the TV
  // brick-game hi-scores), then zeroes all in-memory progress:
  // saved run, Kamils + achievement, sword, record, last result.
  // The yard copies (kamilSavedIds/kamilFoundIds/rememberedSword)
  // MUST clear before resetRound() rebuilds the yard from them —
  // that was the 2.0.45 bug: a new game still showed 9 Kamils.
  // keepSettings keeps only round length + mute + zoom + music
  // volume (menu choices);
  // keepRecord keeps only the record + last result (PLAY AGAIN
  // right after a finished round, where he just earned them).
  function wipeProgress(opts) {
    const keepSettings = !!(opts && opts.keepSettings);
    const keepRecord = !!(opts && opts.keepRecord);
    const keptDuration = selectedDuration;
    const keptMuted = !!saveData.muted;
    const keptZoom = userZoom; // v2.7.57: zoom is a setting, like mute
    const keptMusicVol = musicVolume; // v2.7.81: music volume too
    const keptBest = keepRecord ? saveData.best : null;
    const keptResult = keepRecord ? saveData.lastResult : null;
    try {
      const ls = global.localStorage;
      if (ls) {
        const doomed = [];
        for (let i = 0; i < ls.length; i++) {
          const k = ls.key(i);
          if (k && (k === SAVE_KEY || k.indexOf('nath_') === 0 || k.indexOf('nathaniel') === 0))
            doomed.push(k);
        }
        doomed.forEach((k) => ls.removeItem(k));
      }
    } catch (e) { /* storage unavailable: in-memory reset still happens */ }
    for (const k of Object.keys(saveData)) delete saveData[k];
    saveData.endlessDefaultV41 = true; // defaults already applied, never re-migrate
    saveData.duration = keepSettings ? keptDuration : 0;
    if (keepSettings && keptMuted) saveData.muted = true;
    userZoom = keepSettings ? keptZoom : 1; // RELOAD resets zoom too
    saveData.zoomScale = 2; // v2.7.58: zoom already on the new scale
    if (keepSettings && keptZoom !== 1) saveData.zoom = keptZoom;
    syncZoomUI();
    // v2.7.81: NEW GAME keeps the music volume he just picked;
    // RELOAD (no keepSettings) returns it to the 100% base.
    musicVolume = keepSettings ? keptMusicVol : 1;
    if (audio.setMusicVolume) audio.setMusicVolume(musicVolume);
    if (keepSettings && keptMusicVol !== 1) saveData.musicVolume = keptMusicVol;
    syncMusicUI();
    if (keptBest) saveData.best = keptBest;
    if (keptResult) saveData.lastResult = keptResult;
    lastResult = keptResult || null;
    selectedDuration = saveData.duration;
    document.querySelectorAll('.dur-btn').forEach((b) =>
      b.classList.toggle('active', Number(b.getAttribute('data-seconds')) === selectedDuration));
    if (!keepSettings) {
      if (audio.setMuted) audio.setMuted(false);
      btnMute.textContent = '🔊';
    }
    yard.rememberedSword = false;
    yard.hasSword = false;
    yard.kamilSavedIds = []; yard.kamilFoundIds = [];
    if (yard.kamils) yard.kamils.forEach((km) => { km.found = false; km.morphT = 0; });
    yard.lastKamil = null;
    yard.admin = { mode: 'hidden', x: 455, y: 762, bubble: '', bubbleT: 0, appearT: 0, promptDelayT: 0, promptKind: null, revealId: null };
    if (yard._syncAdminSolid) yard._syncAdminSolid();
    alienTown.wins = 0; alienTown.reset(); alienTown.exit(); // v2.7.49/54 invasion + wins wiped too
    closeAdminPrompt();
    document.body.classList.remove('alien-mode');
    if (alienHudEl) alienHudEl.classList.add('hidden');
    if (btnAlienFire) btnAlienFire.classList.add('hidden');
    newGameArmUntil = 0; reloadArmUntil = 0; restartArmUntil = 0;
  }
  function startNewGame() {
    // v2.0.46: NEW GAME = brand-new game from absolute zero —
    // Kamils 0/10, €0, house/yard/family/items rebuilt by
    // resetRound, sword back on the snow, record/hi-scores gone,
    // storage rewritten clean by the fresh saveRun below.
    wipeProgress({ keepSettings: true });
    resetRound();
    setScreen('playing');
    audio.startMusic();
    showToast('✨ New game! 🕵️ Hidden Kamils: 0/10');
    saveRun();
    refreshBestLines();
  }
  function wipeEverything() {
    // RELOAD: same hard reset, settings included, back to the
    // menu with storage left completely clean — the next game
    // writes a brand-new save from zero.
    wipeProgress();
    resetRound();
    setScreen('menu');
    refreshBestLines();
    showToast('↻ Everything reset — brand new game! 🎄');
  }

  // ==================== COVER HELPERS ====================
  function enterCover(cover) {
    if (!cover) return;
    player.bounceCoverId = null; player.bounceHopKind = null; // v2.0.59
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
    player.bubbleText = 'Sneaky time!';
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
    // Immediately stop the "Sneaky time!" voice & clear its bubble if Nathaniel leaves cover!
    audio.stopVoice('nath_sneaky');
    if (player.bubbleText === 'Sneaky time!') {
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

  // ==================== v2.0.59: SOFA / ARMCHAIR BOUNCING ====================
  // The bajer: standing right against the sofa or the armchair (soft
  // seats only — never the table, counter, desk or anything hard) and
  // pressing POUNCE jumps Nathaniel ONTO the cushions. On top, the
  // joystick / arrow keys bounce him right, left, up and down across
  // the cushions; pushing toward an edge he is already at jumps him
  // back OFF onto the floor. POUNCE on top is a big boing in place
  // (or a hop the held way), HIDE / tapping the seat jumps off.
  // Nathaniel chats while bouncing (nath_bounce1-5, registry voice).
  // While on the cushions he is in the open: adults can spot him, but
  // no Boo/kurde/prank/sweets/TV/egg hand-over happens from up there.
  // v2.0.62: EVERY soft seat in the house takes him — the living-room
  // sofa and the study armchair — from every side he
  // v2.7.59: plus the two red curtain-sofas Castiel spotted: the one
  // beside the TV in the living room and the one in the room
  // diagonally up-right (the hallway). They read as red sofas, so
  // they bounce exactly like the sofa/armchair.
  // can reach, with a generous reach (his sprite visually touches the
  // seat long before his centre is within the old 22 px), and also
  // straight from hiding behind that same seat (the round starts
  // behind the sofa!). A kurde/Boo target still wins the button, so
  // the core catch is never stolen; with no target the button reads
  // JUMP ON! and mounts. Bounce lines are throttled by TIME, not hop
  // count: at least 5 s of silence after the bubble (and voice) ends
  // before the next line, on any seat.
  const BOUNCE_SEATS = {
    sofa:     { insetX: 26, top: 16, bottom: 26, stepX: 48, stepY: 24 },
    armchair: { insetX: 24, top: 18, bottom: 26, stepX: 34, stepY: 24 },
    curtain:  { insetX: 24, top: 14, bottom: 24, stepX: 40, stepY: 22 }, // v2.7.59 red curtain-sofas
  };
  const BOUNCE_LINES = [
    { text: "It's so much fun! 🛋️", voice: 'nath_bounce1' },
    { text: 'Bounce, bounce, bounce! 🛋️', voice: 'nath_bounce2' },
    { text: "Look at me, I'm bouncing! 🛋️", voice: 'nath_bounce3' },
    { text: 'Up and down, up and down! 🛋️', voice: 'nath_bounce4' },
    { text: 'This is the best! 🛋️', voice: 'nath_bounce5' },
  ];
  function bounceBounds(cov) {
    const s = BOUNCE_SEATS[cov.type];
    return {
      minX: cov.x + s.insetX, maxX: cov.x + cov.w - s.insetX,
      minY: cov.y + s.top, maxY: cov.y + cov.h - s.bottom,
    };
  }
  // The soft seat Nathaniel can jump on right now, or null.
  // v2.0.62: generous reach — centre within 42 px of the rect (his
  // sprite is ~40 px wide, so at the old r+7 he looked glued to the
  // seat yet POUNCE only hopped in place). Hiding BEHIND a soft seat
  // counts too: POUNCE then climbs onto its cushions instead of
  // hopping out (a kurde/Boo target still takes the button first).
  function touchingBounceCover() {
    if (yard.active || player.bounceCoverId) return null;
    if (player.hidingCoverId) {
      const cov = global.GameMap.getCoverById(player.hidingCoverId);
      return cov && BOUNCE_SEATS[cov.type] ? cov : null;
    }
    let best = null, bestD = player.r + 27;
    for (const cov of global.GameMap.COVER_FURNITURE) {
      if (!BOUNCE_SEATS[cov.type]) continue;
      const cx = Math.max(cov.x, Math.min(player.x, cov.x + cov.w));
      const cy = Math.max(cov.y, Math.min(player.y, cov.y + cov.h));
      const d = Math.hypot(player.x - cx, player.y - cy);
      if (d <= bestD) { bestD = d; best = cov; }
    }
    return best;
  }
  function startBounceHop(tx, ty, kind, dur) {
    player.pounceDur = dur;
    player.pounceTimer = dur;
    player.pounceStartX = player.x;
    player.pounceStartY = player.y;
    player.pounceTargetX = tx;
    player.pounceTargetY = ty;
    player.bounceHopKind = kind;
    if (Math.hypot(tx - player.x, ty - player.y) > 4) {
      player.facing = Math.atan2(ty - player.y, tx - player.x);
    }
  }
  function mountBounce(cov) {
    const b = bounceBounds(cov);
    autoHide = null;
    player.hidingCoverId = null; // v2.0.62: climbing on from behind the seat
    player.exitHoldTimer = 0;
    player.stealingBowlId = null;
    player.stealTimer = 0;
    player.bounceCoverId = cov.id;
    player.bounceHops = 0;
    audio.sfxPounce();
    startBounceHop(
      Math.max(b.minX, Math.min(player.x, b.maxX)),
      Math.max(b.minY, Math.min(player.y, b.maxY)),
      'on', 0.36);
    if (!bounceHintShown) {
      bounceHintShown = true;
      showToast('🛋️ Bounce with the joystick! Push to the edge to jump off!');
    }
    updateHudUI();
    return true;
  }
  function jumpOffBounce(dx, dy, quiet) {
    const base = Math.atan2(dy, dx);
    // v2.0.59: wide fan — east off the armchair the aquarium blocks
    // the straight landing, so he arcs around it to free floor.
    for (const dist of [58, 72, 84, 48]) {
      for (const off of [0, 0.45, -0.45, 0.9, -0.9, 1.25, -1.25]) {
        const tx = player.x + Math.cos(base + off) * dist;
        const ty = player.y + Math.sin(base + off) * dist;
        if (global.GameMap.isCircleFree(tx, ty, player.r)) {
          audio.sfxPounce();
          startBounceHop(tx, ty, 'off', 0.38);
          return true;
        }
      }
    }
    if (quiet) return false;
    // Nowhere to land that way: boing in place instead of getting stuck.
    spawnFloatingText(player.x, player.y - 52, 'No room! 🛋️', '#ffe680');
    startBounceHop(player.x, player.y, 'move', 0.32);
    return false;
  }
  function jumpOffBounceAny() {
    if (!player.bounceCoverId || player.pounceTimer > 0) return false;
    const dirs = [
      [Math.cos(player.facing), Math.sin(player.facing)],
      [0, 1], [0, -1], [1, 0], [-1, 0],
    ];
    for (const [dx, dy] of dirs) {
      // snap to the cardinal the facing mostly points at
      const sx = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
      const sy = sx === 0 ? Math.sign(dy) : 0;
      if (jumpOffBounce(sx, sy, true)) return true;
    }
    return boingInPlace();
  }
  // One cardinal bounce across the cushions; at the edge, off he goes.
  function bounceStep(dx, dy) {
    const cov = global.GameMap.getCoverById(player.bounceCoverId);
    if (!cov || player.pounceTimer > 0) return false;
    const s = BOUNCE_SEATS[cov.type];
    const b = bounceBounds(cov);
    let tx = player.x, ty = player.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      const dir = dx >= 0 ? 1 : -1;
      const atEdge = dir > 0 ? player.x >= b.maxX - 7 : player.x <= b.minX + 7;
      if (atEdge) return jumpOffBounce(dir, 0);
      tx = Math.max(b.minX, Math.min(player.x + dir * s.stepX, b.maxX));
    } else {
      const dir = dy >= 0 ? 1 : -1;
      const atEdge = dir > 0 ? player.y >= b.maxY - 7 : player.y <= b.minY + 7;
      if (atEdge) return jumpOffBounce(0, dir);
      ty = Math.max(b.minY, Math.min(player.y + dir * s.stepY, b.maxY));
    }
    if (Math.hypot(tx - player.x, ty - player.y) < 5) {
      return jumpOffBounce(Math.sign(tx - player.x) || Math.sign(dx), Math.sign(ty - player.y) || Math.sign(dy));
    }
    startBounceHop(tx, ty, 'move', 0.3);
    return true;
  }
  function boingInPlace() {
    if (!player.bounceCoverId || player.pounceTimer > 0) return false;
    startBounceHop(player.x, player.y, 'move', 0.34);
    return true;
  }
  function onBounceLand(kind) {
    player.bounceHopKind = null;
    player.bounceSquash = 1;
    player.bounceCooldown = 0.07;
    if (kind === 'off') {
      player.bounceCoverId = null;
      player.bounceHops = 0;
      audio.sfxStep(false);
      spawnBurst(player.x, player.y + 10, '#d8c9a8', 5);
      updateHudUI();
      return;
    }
    player.bounceHops += 1;
    if (audio.sfxBoing) audio.sfxBoing(player.bounceHops - 1);
    spawnBurst(player.x, player.y + 12, '#ffe9a8', 4);
    // v2.0.62: a line on landing, then SILENCE — at least 5 s after
    // the 2.2 s bubble (which outlasts every bounce voice clip) has
    // gone before the next line may start, however fast he bounces
    // and whichever seat he is on. The cooldown survives jumping
    // off and mounting the other seat.
    if (!(player.bounceLineCooldown > 0)) { // old saves have no field yet
      const line = player.bounceHops === 1
        ? BOUNCE_LINES[0]
        : pickVariant('bounce-line', BOUNCE_LINES);
      sayNathaniel(line.text, 2.2, 'normal', line.voice, 0);
      player.bounceLineCooldown = 2.2 + 5;
    }
    updateHudUI();
  }

  function getPlayerSpottedBy() {
    for (const npc of npcs) {
      if (canNpcSeePlayer(npc)) return npc;
    }
    return null;
  }

  function getHideStatus() {
    if (player.bounceCoverId) { // v2.0.59: HIDE slot = jump off the cushions
      return {
        canAct: player.pounceTimer <= 0,
        mode: 'bounce_off',
        cover: global.GameMap.getCoverById(player.bounceCoverId),
        seenBy: null,
      };
    }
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
    if (yard.active) return; // v2.0.26: no hiding outdoors (Shift/H must not act on stale house state)
    if (gameState !== 'playing' || player.pounceTimer > 0 || player.hugTimer > 0) return;
    audio.unlock();
    if (player.bounceCoverId) { jumpOffBounceAny(); return; } // v2.0.59
    const status = getHideStatus();
    if (!status.canAct) return; // Strictly blocked when no cover or seen by any adult!
    if (status.mode === 'exit') {
      exitCover();
    } else if (status.mode === 'can_hide' && status.cover) {
      enterCover(status.cover);
      maybePlaySneakyLine(false);
    }
  }

  // v2.0.28: tap a hiding spot. Nobody watching -> Nathaniel hides
  // there; from far away he tiptoes to it by himself first. If an
  // adult can see him, he refuses with a message instead.
  function coverAtPoint(wx, wy) {
    let best = null, bd = 1e9;
    for (const c of global.GameMap.COVER_FURNITURE) {
      const inRect = wx > c.x - 22 && wx < c.x + c.w + 22 && wy > c.y - 30 && wy < c.y + c.h + 34;
      const d = Math.min(Math.hypot(wx - c.hideX, wy - c.hideY),
        Math.hypot(wx - c.peekX, wy - c.peekY), Math.hypot(wx - c.exitX, wy - c.exitY));
      if ((inRect || d < 62) && d < bd) { bd = d; best = c; }
    }
    return best;
  }
  function cantHideMessage() {
    sayNathaniel("They're watching! I can't hide! 👀", 2.4, 'normal', 'nath_cant_hide', 5);
    showToast("👀 They're watching — can't hide!");
    updateHudUI();
  }
  function tapCover(cover) {
    if (!cover || yard.active || gameState !== 'playing' || boarScene) return false;
    if (player.bounceCoverId) { // v2.0.59: tap the seat he is on = jump off
      if (cover.id === player.bounceCoverId) jumpOffBounceAny();
      return true;
    }
    if (player.hidingCoverId === cover.id) { exitCover(); return true; }
    if (player.hidingCoverId) exitCover();
    if (getPlayerSpottedBy()) { autoHide = null; cantHideMessage(); return false; }
    const near = Math.hypot(player.x - cover.exitX, player.y - cover.exitY) < 104 ||
      Math.hypot(player.x - cover.hideX, player.y - cover.hideY) < 104;
    if (near) {
      autoHide = null;
      enterCover(cover);
      maybePlaySneakyLine(false);
      updateHudUI();
      return true;
    }
    const path = global.GameMap.findPath(player.x, player.y, cover.exitX, cover.exitY);
    if (!path || !path.length) {
      sayNathaniel("Can't get there! 🛋️", 2.0, 'normal', 'nath_cant_get_there', 5);
      return true;
    }
    autoHide = { coverId: cover.id, path: path.slice(), t: 0, stuckT: 0, lastX: player.x, lastY: player.y };
    player.tiptoeToggle = true;
    player.isTiptoe = true;
    sayNathaniel('Sneaking quietly! 👣', 1.6, 'normal', 'nath_sneaking', 8);
    updateHudUI();
    return true;
  }
  function updateAutoHide(dt) {
    if (!autoHide) return false;
    const cover = global.GameMap.getCoverById(autoHide.coverId);
    if (!cover || player.hidingCoverId || yard.active) { autoHide = null; return false; }
    const held = getHeldDirection();
    if (Math.hypot(held.dx, held.dy) > 0.35) { autoHide = null; return false; } // player takes over
    if (getPlayerSpottedBy()) { autoHide = null; cantHideMessage(); return true; }
    autoHide.t += dt;
    if (autoHide.t > 25) { autoHide = null; return false; }
    player.isTiptoe = true;
    player.tiptoeToggle = true;
    while (autoHide.path.length &&
           Math.hypot(autoHide.path[0].x - player.x, autoHide.path[0].y - player.y) < 14) autoHide.path.shift();
    const wp = autoHide.path[0] || { x: cover.exitX, y: cover.exitY };
    const dx = wp.x - player.x, dy = wp.y - player.y, d = Math.hypot(dx, dy);
    const arrived = Math.hypot(player.x - cover.exitX, player.y - cover.exitY) < 30 || d < 10;
    if (arrived) {
      autoHide = null;
      if (getPlayerSpottedBy()) { cantHideMessage(); return true; }
      enterCover(cover);
      maybePlaySneakyLine(false);
      updateHudUI();
      return true;
    }
    const speed = 122; // tiptoe pace the whole way
    const res = global.GameMap.resolveMovement(player.x, player.y, dx / d * speed * dt, dy / d * speed * dt, player.r);
    const moved = Math.hypot(res.x - player.x, res.y - player.y);
    player.x = res.x; player.y = res.y;
    player.facing = Math.atan2(dy, dx);
    player.walkPhase += dt * 7.5;
    if (moved < speed * dt * 0.25) {
      autoHide.stuckT += dt;
      if (autoHide.stuckT > 0.8) {
        const path = global.GameMap.findPath(player.x, player.y, cover.exitX, cover.exitY);
        if (path && path.length) { autoHide.path = path.slice(); autoHide.stuckT = 0; }
        else { autoHide = null; sayNathaniel("Can't get there! 🛋️", 2.0, 'normal', 'nath_cant_get_there', 5); }
      }
    } else autoHide.stuckT = 0;
    return true;
  }

  // v2.0.28: hallway scene — Nathaniel drags the boar in on the
  // sled, Daddy comes over, four recorded lines, €5.
  const BOAR_SCENE_LINES = [
    { at: 0.5, voice: 'daddy_boar1', text: 'What have you got there, Nathaniel?' },
    { at: 2.2, voice: 'daddy_boar2', text: 'A boar?! On a sled?!' },
    { at: 3.9, voice: 'daddy_boar3', text: 'Ha! Five euros, you earned it!', pay: true },
    { at: 5.7, voice: 'daddy_boar4', text: 'Good job, son!' },
  ];
  function startBoarScene() {
    const daddy = npcs.find((n) => n.id === 'daddy');
    resetInputState();
    autoHide = null;
    player.hidingCoverId = null;
    player.bounceCoverId = null; player.bounceHopKind = null; // v2.0.59
    player.x = 600; player.y = 150; player.facing = Math.PI / 2;
    sayNathaniel('Daddy! Look! 🐗🛷', 2.2, 'euro', 'nath_daddy_look', 0);
    if (daddy) {
      // v2.0.29: Daddy is RIGHT THERE at the hallway entrance, beside
      // Nathaniel and the sled — he does not call out from another
      // room or walk in from one.
      daddy.x = 682; daddy.y = 140; daddy.route = []; daddy.busyTimer = 0;
      daddy.facing = Math.atan2(150 - 140, 600 - 682);
      daddy.isWorking = false; daddy.kurdeTimer = 0; daddy.fixingPrankId = null;
      daddy.bubbleText = ''; daddy.bubbleTimer = 0;
    }
    if (audio.stopSpeaker) audio.stopSpeaker('daddy'); // no leftover line over the scene
    if (audio._loadVoiceBuffer) for (const l of BOAR_SCENE_LINES) audio._loadVoiceBuffer(l.voice);
    boarScene = { t: 0, step: 0, paid: false, sledX: 600, sledY: 104, done: false,
      waitingKey: null, waitUntil: 0, gapT: 0.45 }; // v2.0.29 sequential lines
    cam.x = 665; cam.y = 165;
    resizeCanvas();
    updateHudUI();
    return true;
  }
  function updateBoarScene(dt) {
    if (!boarScene) return false;
    boarScene.t += dt;
    const daddy = npcs.find((n) => n.id === 'daddy');
    if (daddy) {
      // v2.0.29: he stays at the entrance beside Nathaniel and the
      // sled for the whole scene, looking at them.
      daddy.x = 682; daddy.y = 140; daddy.route = [];
      daddy.facing = Math.atan2(player.y - daddy.y, player.x - daddy.x);
      if (daddy.bubbleTimer > 0) daddy.bubbleTimer -= dt;
    }
    if (player.bubbleTimer > 0) player.bubbleTimer -= dt;
    // v2.0.29 SEQUENTIAL lines: the next daddy_boar clip starts only
    // after the previous one has actually finished (plus a short
    // breath), never on a fixed timer — so lines cannot overlap,
    // cut each other off or stutter through the same-speaker fade.
    if (boarScene.waitingKey) {
      const stillTalking = audio.isVoicePlaying
        ? audio.isVoicePlaying(boarScene.waitingKey)
        : boarScene.t < boarScene.waitUntil;
      // safety cap: a clip that failed to load must never freeze the scene
      if ((!stillTalking && boarScene.t >= boarScene.waitUntil) ||
          boarScene.t >= boarScene.waitUntil + 5) {
        boarScene.waitingKey = null;
        boarScene.gapT = boarScene.step >= BOAR_SCENE_LINES.length ? 0.9 : 0.35;
      }
    } else if (boarScene.step < BOAR_SCENE_LINES.length) {
      boarScene.gapT -= dt;
      if (boarScene.gapT <= 0) {
        const line = BOAR_SCENE_LINES[boarScene.step++];
        if (daddy) {
          daddy.bubbleText = line.text;
          daddy.bubbleTimer = 12; // stays up until the next line replaces it
          daddy.bubbleStyle = 'normal';
        }
        const started = speakNpc(daddy, line.voice, true, true); // v2.0.33 live volume
        boarScene.waitingKey = line.voice;
        // floor so a failed/muted clip still gets its moment; the
        // real clip end (isVoicePlaying) is what normally gates us
        boarScene.waitUntil = boarScene.t + (started ? 0.9 : 1.7);
        if (line.pay && !boarScene.paid) {
          boarScene.paid = true;
          euros += 5;
          earningsByNpc.daddy += 5;
          audio.sfxCoin(true);
          spawnFloatingText(player.x, player.y - 44, '+€5 🐗🛷', '#5be37d');
          spawnBurst(player.x, player.y - 10, '#ffe866', 18);
          showToast('🐗🛷 Daddy pays €5 for the boar!');
          updateHudUI();
          checkMiniGameUnlocks();
        }
      }
    } else {
      boarScene.gapT -= dt;
    }
    cam.x += (665 - cam.x) * Math.min(1, dt * 5);
    cam.y += (165 - cam.y) * Math.min(1, dt * 5);
    if (boarScene.step >= BOAR_SCENE_LINES.length && !boarScene.waitingKey &&
        boarScene.gapT <= 0 && !boarScene.done) {
      boarScene.done = true;
      boarScene = null;
      // v2.0.41: sled lands parked in the safe playground spot,
      // never left blocking the house entrance.
      if (yard.parkYardSled) yard.parkYardSled();
      else if (yard.yardSled) { yard.yardSled.state = 'gone'; yard.yardSled.boarId = null; }
      yard.boarQuestDone = true;
      yard.boarSledDeliveries = (yard.boarSledDeliveries || 0) + 1;
      yard.downBoarId = null;
      const loaded = (yard.boars || []).find((b) => b.loaded);
      if (loaded) { loaded.loaded = false; loaded.down = false; loaded.alive = false; loaded.respawn = 10; }
      sayNathaniel('€5! 🐗💶', 2.2, 'euro', 'nath_five_euros', 0);
      if (daddy) advanceNpcItinerary(daddy, false);
      updateHudUI();
    }
    return true;
  }
  function drawBoarSceneSled() {
    if (!boarScene) return;
    const x = boarScene.sledX, y = boarScene.sledY;
    ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 24);
    ctx.quadraticCurveTo(x + 8, y + 36, player.x, player.y + 2); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(x + 2, y + 18, 34, 8, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(-30, side * 14); ctx.lineTo(24, side * 14);
      ctx.quadraticCurveTo(36, side * 14, 38, side * 7); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#b3541e';
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-28, -16, 56, 32, 6); ctx.fill(); }
    else ctx.fillRect(-28, -16, 56, 32);
    ctx.fillStyle = '#d98a4b';
    for (let i = -2; i <= 2; i++) ctx.fillRect(-26, i * 7 - 2, 52, 4);
    ctx.restore();
    ctx.save(); ctx.translate(x, y - 6); ctx.rotate(Math.PI / 2);
    // v2.0.29: on his side ON the sled in the hallway too
    if (global.Animals && global.Animals.drawDownBoar)
      global.Animals.drawDownBoar(ctx, { dir: 'right', t: elapsed, scale: 0.92 });
    ctx.restore();
    ctx.fillStyle = '#ffe866'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('💫', x + Math.sin(elapsed * 3) * 8, y - 34);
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
    if (npc.awayOutdoors) return false; // v2.7.79 she is outside
    if (player.hidingCoverId) return false;
    const dist = Math.hypot(player.x - npc.x, player.y - npc.y);
    if (dist > npc.visionRange) return false;
    if (!global.GameMap.hasLineOfSight(npc.x, npc.y, player.x, player.y)) return false;
    const angToPlayer = Math.atan2(player.y - npc.y, player.x - npc.x);
    return angleDiff(angToPlayer, npc.facing) < npc.visionAngle * 0.55;
  }

  function canBooNpc(npc) {
    if (!npc || npc.canCurse || npc.pounceCooldown > 0) return false;
    if (!isStrictlyBehindNpc(npc, player.x, player.y)) return false;
    if (!global.GameMap.hasLineOfSight(player.x, player.y, npc.x, npc.y)) return false;
    // v2.7.64: hidden Nathaniel gets the same BOO window as when
    // sneaking up behind Babci/Cioci — her back to his hiding
    // place in the SAME room is enough, across the whole room
    // (like the Daddy/Mummy kurde catch). Out in the open the
    // old close-range sneak rule is unchanged.
    if (player.hidingCoverId) {
      return global.GameMap.getRoomAt(player.x, player.y) ===
        global.GameMap.getRoomAt(npc.x, npc.y);
    }
    const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
    if (dist > 130) return false;
    if (canNpcSeePlayer(npc)) return false;
    return true;
  }

  // ==================== POUNCE / BOO LOGIC ====================
  // v2.0.31: ONE rule set for the POUNCE button AND for tapping an
  // adult on the canvas — tap does exactly what the button does, on
  // exactly the adult under the finger. Rules: Daddy/Mummy can only
  // be caught on "kurde" while Nathaniel is hidden, in the same
  // room; Cioci/Babci Boo only strictly from behind (canBooNpc),
  // including from cover in the same room (v2.7.64);
  // Cioci caught eating sweets as before. Outside that window a tap
  // on an adult is a harmless no-op (see tapAdultAt).
  function pounceTargetForNpc(npc) {
    if (!npc || npc.awayOutdoors || npc.pounceCooldown > 0) return null; // v2.7.79
    if (player.bounceCoverId) return null; // v2.0.59: no Boo from the cushions
    const dist = Math.hypot(npc.x - player.x, npc.y - player.y);

    // 0. CATCH CIOCI EATING SWEETS (+€5 BONUS — from ANY angle!)
    if (npc.id === 'cioci' && npc.eatingSweetsTimer > 0 && dist <= 150) {
      return { npc, mode: 'catch_cioci_sweets', score: 500 };
    }

    // 1. Daddy / Anika during the "! KURDE !" window — only while
    // Nathaniel is hidden and only in the same room.
    const sameRoomAsNpc = global.GameMap.getRoomAt(player.x, player.y) === global.GameMap.getRoomAt(npc.x, npc.y);
    if (npc.canCurse && npc.kurdeTimer > 0 && player.hidingCoverId && sameRoomAsNpc) {
      return { npc, mode: 'kurde', score: 300 - dist * 0.15 };
    }

    // 2. STRICT Back-Only BOO! for Cioci & Babci!
    if (canBooNpc(npc)) {
      return { npc, mode: 'boo', score: 200 - dist * 0.3 };
    }
    return null;
  }

  function findPounceTarget() {
    let best = null;
    for (const npc of npcs) {
      const cand = pounceTargetForNpc(npc);
      if (cand && (!best || cand.score > best.score)) best = cand;
    }
    return best;
  }

  // v2.0.31: which adult is under the tap? Generous ellipse over the
  // sprite + name tag, nearest centre wins when adults overlap.
  // v2.0.38: ellipse grown (46x58 -> 64x78, centre a touch higher)
  // after S25 play showed a kid's finger landing beside the sprite
  // or above the name tag missed the adult entirely — same generous
  // radius the yard girls/Remek tap already uses (64).
  function adultAtPoint(wx, wy) {
    let best = null, bestQ = 1;
    for (const npc of npcs) {
      if (npc.awayOutdoors) continue; // v2.7.79
      const dx = (wx - npc.x) / 64;
      const dy = (wy - (npc.y - 10)) / 78;
      const q = dx * dx + dy * dy;
      if (q <= 1 && q < bestQ) { bestQ = q; best = npc; }
    }
    return best;
  }

  // v2.0.38: a tap on an adult outside the action window used to be
  // a silent no-op, so on the phone it read as "tapping people in
  // the house does nothing". The rules are unchanged (no euro, no
  // hop out of cover), but the tap now answers with a short hint
  // over the adult saying what is missing. One hint per adult per
  // 0.9 s so mashing does not stack floating texts.
  const lastAdultTapHintAt = {};
  let lastAdultTapHint = null; // v2.0.38 QA
  function adultTapHint(npc) {
    const now = performance.now();
    if (lastAdultTapHintAt[npc.id] && now - lastAdultTapHintAt[npc.id] < 900) return;
    lastAdultTapHintAt[npc.id] = now;
    const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
    let text;
    let subText = null;
    if (npc.pounceCooldown > 0) text = 'Just got one! 💶';
    else if (npc.canCurse) { // Daddy / Mummy: kurde + hidden + same room
      if (npc.kurdeTimer > 0) text = player.hidingCoverId ? 'Same room! 🤫' : 'Hide and keep watch! 🛋️👀';
      else {
        // v2.0.61: waiting alone did not teach the rule — the tap
        // now says BOTH halves: wait for the kurde AND hide and
        // watch, because the catch only works from cover.
        text = 'Wait for kurde… 🤫';
        subText = 'Hide and keep watch! 🛋️👀';
      }
    } else if (npc.id === 'cioci' && npc.eatingSweetsTimer > 0) {
      text = 'Get closer! 🍬';
    } else if (player.hidingCoverId) {
      // v2.7.64: from cover the BOO opens when her back is to
      // Nathaniel in the same room — say exactly that.
      const sameRoom = global.GameMap.getRoomAt(player.x, player.y) ===
        global.GameMap.getRoomAt(npc.x, npc.y);
      text = sameRoom ? 'Wait till her back is to you! 🤫' : 'Same room, back to you! 🤫';
    }
    else if (dist > 130) text = 'Get closer, then BOO! 🤫';
    else text = 'Sneak behind her! 🤫';
    lastAdultTapHint = { npcId: npc.id, text: subText ? text + ' ' + subText : text };
    if (subText) {
      // two stacked lines, held a beat longer so both can be read
      spawnFloatingText(npc.x, npc.y - 114, text, '#ffe680', 2.4);
      spawnFloatingText(npc.x, npc.y - 88, subText, '#ffe680', 2.4);
    } else {
      spawnFloatingText(npc.x, npc.y - 88, text, '#ffe680');
    }
  }

  // v2.0.38: nearest indoor adult for the purple context button
  // (same pill as TALK TO OLIVIA! / TALK TO UNCLE REMEK!). An adult
  // in the action window (kurde catch / Boo / Cioci sweets) is
  // offered first, from any distance the rules allow; otherwise
  // the nearest adult in the same room within reach. Pressing the
  // button runs tapAdultAt on that adult — exactly the canvas tap,
  // no second interaction path to drift out of sync.
  const ADULT_BUTTON_LABEL = { daddy: 'DADDY', anika: 'MUMMY', cioci: 'CIOCI', babci: 'BABCI' };
  function nearAdultForButton() {
    if (yard.active || gameState !== 'playing' || miniGameActive || boarScene) return null;
    if (player.bounceCoverId) return null; // v2.0.59
    const win = findPounceTarget();
    if (win) return { npc: win.npc, window: true, mode: win.mode, dist: Math.hypot(win.npc.x - player.x, win.npc.y - player.y) };
    if (player.hidingCoverId || player.hugTimer > 0 || player.pounceTimer > 0) return null;
    const pRoom = global.GameMap.getRoomAt(player.x, player.y);
    let best = null, bestD = 150;
    for (const npc of npcs) {
      if (npc.awayOutdoors) continue; // v2.7.79
      if (global.GameMap.getRoomAt(npc.x, npc.y) !== pRoom) continue;
      const d = Math.hypot(npc.x - player.x, npc.y - player.y);
      if (d < bestD) { bestD = d; best = npc; }
    }
    return best ? { npc: best, window: false, mode: null, dist: bestD } : null;
  }

  // v2.0.31: tap an adult = press POUNCE on that adult. In the
  // action window it catches/boos exactly like the button; outside
  // the window it does nothing harmful — no hop out of cover, no
  // fall-through to the hiding spot or pet behind them — but since
  // v2.0.38 it answers with a hint (adultTapHint) instead of silence.
  function tapAdultAt(wx, wy) {
    if (yard.active || gameState !== 'playing' || miniGameActive || boarScene) return false;
    if (player.bounceCoverId) return false; // v2.0.59: tap falls through to the seat = jump off
    const npc = adultAtPoint(wx, wy);
    if (!npc) return false;
    if (npc.id === 'babci' && tryDeliverEggs()) return true; // v2.0.33 tap = hand over eggs
    if (pounceTargetForNpc(npc)) triggerPounce(npc.id);
    else adultTapHint(npc); // v2.0.38 tap always answers
    return true;
  }

  function triggerPounce(forcedNpcId) {
    if (yard.active) { if (!forcedNpcId) yard.doSlash(); return false; }
    if (gameState !== 'playing' || player.pounceTimer > 0 || player.hugTimer > 0) return false;
    audio.unlock();

    // v2.0.59: on the cushions POUNCE is the bounce button — a hop
    // the held way, or a big boing in place when nothing is held.
    if (player.bounceCoverId) {
      if (forcedNpcId) return false;
      const held = getHeldDirection();
      if (Math.hypot(held.dx, held.dy) > 0.35) return bounceStep(held.dx, held.dy);
      return boingInPlace();
    }

    // v2.0.31: a tap on an adult forces that adult; if they are not
    // in the action window right now, nothing happens at all.
    const target = forcedNpcId
      ? pounceTargetForNpc(npcs.find((n) => n.id === forcedNpcId))
      : findPounceTarget();
    if (!target) {
      if (forcedNpcId) return false;
      // v2.0.59: touching the sofa/armchair with nobody to pounce on
      // = jump onto the cushions and bounce. Soft seats only.
      const seat = touchingBounceCover();
      if (seat) return mountBounce(seat);
      if (npcs.some((n) => n.kurdeTimer > 0)) {
        spawnFloatingText(player.x, player.y - 50, 'Too far! Get closer!', '#ffcf4a');
        showToast('🏃 Too far! Get closer!');
        return false;
      }
      if (player.hidingCoverId) exitCover();
      audio.sfxPounce();
      player.pounceTimer = 0.2;
      player.pounceDur = 0.2;
      player.pounceStartX = player.x;
      player.pounceStartY = player.y;
      player.pounceTargetX = player.x + Math.cos(player.facing) * 26;
      player.pounceTargetY = player.y + Math.sin(player.facing) * 26;
      return false;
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
      sayNathaniel('CAUGHT YOU! Give me 5 euro! 🍬', 2.6, 'euro', 'nath_caught_candy', 0);
      npc.bubbleText = "Oops! You caught me, Nathaniel! Here's 5 euro, don't tell Babci!";
      npc.bubbleTimer = 3.8;
      npc.bubbleStyle = 'kurde';
      audio.sfxCoin(true);
      speakNpc(npc, 'cioci_caught_sweets', true);
      showToast('🍬 CAUGHT CIOCI EATING CANDY! +€5 BONUS! 💶');
      spawnFloatingText(npc.x, npc.y - 44, '+€5 CANDY CATCH! 🍬', '#ffe866');
      spawnBurst(npc.x, npc.y - 10, '#ffe866', 24);
    } else {
      // v2.7.83: BOO! is an interrupt line. Whoever is talking
      // right now (Babci mid-sentence, anyone) is faded out
      // fast and every waiting line is dropped, so Nathaniel
      // boos in the moment of the button press — never queued
      // behind a sentence that finishes after everyone has
      // walked away. The victim's reply below is scheduled
      // after this and queues behind the BOO.
      if (npc.id === 'cioci') {
        player.bubbleText = 'BOO! Cioci, give me one euro!';
        audio.playVoice('nath_boo_cioci', { priority: true, interrupt: true });
      } else if (npc.id === 'babci') {
        player.bubbleText = 'BOO! Babci, give me one euro!';
        audio.playVoice('nath_boo_babci', { priority: true, interrupt: true });
      } else {
        player.bubbleText = 'BOO! Give me one euro!';
        audio.playVoice('nath_boo_euro', { priority: true, interrupt: true });
      }
      player.bubbleTimer = 2.5;
      player.bubbleStyle = 'euro';

      if (npc.id === 'babci') {
        const react = pickVariant('babci-react', BABCI_REACTS);
        npc.bubbleText = 'Oh my heart! Nathaniel!';
        npc.bubbleTimer = 2.2;
        npc.bubbleStyle = 'normal';
        setTimeout(() => {
          if (gameState === 'playing') speakNpc(npc, 'babci_scared', false);
        }, 550);
        setTimeout(() => {
          if (gameState === 'playing') {
            npc.bubbleText = react.text;
            npc.bubbleTimer = 2.8;
            speakNpc(npc, react.voice, false);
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
          if (gameState === 'playing') speakNpc(npc, rep.voice, false);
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

    // v2.7.59: the unlocked bonus appears only AFTER the money is
    // collected from Daddy/Mummy/Cioci — pounce landed, coin paid,
    // "here's one euro" reaction heard — never at the jump-out-of-
    // hiding instant. The world keeps running meanwhile.
    checkMiniGameUnlocks(2800);
    updateHudUI();
    return true;
  }

  // v2.7.59: skipped-bonus list (leaderboard) helpers
  function addSkippedBonus(id, milestone) {
    if (!MINIGAME_CYCLE.includes(id)) return false;
    if (skippedBonuses.some((b) => b.id === id)) return false;
    skippedBonuses.push({ id, milestone });
    skippedBonuses.sort((a, b) => a.milestone - b.milestone);
    return true;
  }
  function removeSkippedBonus(id) {
    skippedBonuses = skippedBonuses.filter((b) => b.id !== id);
  }
  function openBonusGame(id, milestone, fromLeaderboard) {
    currentBonus = { id, milestone, fromLeaderboard: !!fromLeaderboard };
    miniGameActive = true;
    resetInputState();
    miniGames.open(id, milestone);
    saveRun();
    return true;
  }
  // Chosen by hand on the leaderboard board.
  function openSkippedBonus(id) {
    if (gameState !== 'playing' || miniGameActive || alienTown.active || adminPromptKind) return false;
    const b = skippedBonuses.find((x) => x.id === id);
    if (!b) return false;
    closeLeaderboard();
    return openBonusGame(b.id, b.milestone, true);
  }
  function schedulePendingBonus(delayMs) {
    if (pendingBonusTimer) clearTimeout(pendingBonusTimer);
    pendingBonusTimer = setTimeout(tryOpenPendingBonus, Math.max(0, delayMs || 0));
  }
  function tryOpenPendingBonus() {
    pendingBonusTimer = null;
    if (!pendingBonus) return;
    // Wait quietly while something else owns the screen (pause,
    // Kamil's question, alien town, leaderboard, another mini-game)
    // — no popup over it, no reminder toast, it just opens after.
    if (gameState !== 'playing' || miniGameActive || adminPromptKind ||
        alienTown.active || leaderboardOpen) {
      schedulePendingBonus(600);
      return;
    }
    const b = pendingBonus;
    pendingBonus = null;
    openBonusGame(b.id, b.milestone, false);
  }

  function checkMiniGameUnlocks(delayMs) {
    if (miniGameActive || pendingBonus || currentBonus || gameState !== 'playing') return;
    if (adminPromptKind || alienTown.active || leaderboardOpen) return; // v2.7.49 Kamil first; owed bonus opens after
    if (bonusIndex < MINIGAME_THRESHOLDS.length && euros >= nextBonusAt) {
      const milestone = MINIGAME_THRESHOLDS[bonusIndex];
      const mgId = MINIGAME_CYCLE[bonusIndex];
      bonusIndex += 1;
      nextBonusAt = bonusIndex < MINIGAME_THRESHOLDS.length
        ? MINIGAME_THRESHOLDS[bonusIndex]
        : Infinity;
      // v2.7.59: owed, not instant — the world (pounce landing,
      // coin, the pay-up reaction) keeps running until the bonus
      // intro opens after the delay. miniGameActive only turns on
      // when the intro actually opens.
      pendingBonus = { id: mgId, milestone };
      schedulePendingBonus(typeof delayMs === 'number' ? delayMs : 650);
      saveRun();
    }
  }

  function emitFootstepNoise(x, y) {
    noiseRings.push({ x, y, r: 10, maxR: 145, life: 0.55, maxLife: 0.55 });
    const pRoom = global.GameMap.getRoomAt(x, y);
    for (const npc of npcs) {
      if (npc.awayOutdoors || npc.kurdeTimer > 0) continue; // v2.7.79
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

  function spawnFloatingText(x, y, text, color, life) {
    const t = life || 1.6; // v2.0.61: two-line hints stay up longer
    floatingTexts.push({ x, y, text, color, life: t, maxLife: t });
  }

  function findNearestSweetsBowl() {
    if (player.hidingCoverId || player.bounceCoverId || player.hugTimer > 0 || player.pounceTimer > 0) return null; // v2.0.59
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
      if (n.awayOutdoors) continue; // v2.7.79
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
        speakNpc(witness, pick.voice, true);
      } else {
        witness.bubbleText = pickVariant('giveback:' + witness.id, GIVEBACK_LINES[witness.id] || GIVEBACK_LINES.cioci);
        witness.bubbleTimer = 2.6;
        witness.bubbleStyle = 'kurde';
        speakNpc(witness, witness.id + '_giveback', true);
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
    sayNathaniel('Snatched! +€1 🍬⚡', 1.6, 'normal', 'nath_snatched', 4);
    audio.sfxCoin(true);
    spawnFloatingText(player.x, player.y - 34, '+€1 SUGAR RUSH! 🍬⚡', '#ffd93d');
    spawnBurst(b.x, b.y, '#ff66b2', 18);
    showToast('🍬⚡ Snatched sweets! Sugar Rush +€1');
    checkMiniGameUnlocks();
    updateHudUI();
    return true;
  }

  function findNearTv() {
    if (player.hidingCoverId || player.bounceCoverId || player.hugTimer > 0 || player.pounceTimer > 0) return false; // v2.0.59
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
    if (!key || (now >= lastPetVoiceAt && now - lastPetVoiceAt < 2200)) return;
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
    skyGrowlCd = 25; // v2.7.72: dogs rarely — Sky greets, then quiet
    skyGrowlCount++;
    if (audio.sfxDogGrowl) audio.sfxDogGrowl({ pitch: 1.08, volume, delay: delay || 0, dur: 0.65 });
  }
  // Sky notices Nathaniel nearby (same room / line of sight) and growls
  // quietly — tiptoeing shrinks the radius, hiding keeps him calm. Repeat
  // at most every 25 s while Nathaniel stays close (v2.7.72: rarely).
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
    if (now >= lastPetSoundAt && now - lastPetSoundAt < 1600) return; // v2.7.78 clock-reset safe
    lastPetSoundAt = now;
    if (id === 'sky') skyQuietGrowl(0.5, 0.55); // quiet wrr only, NO bark indoors
    else if (id === 'wed' && audio.sfxCatPet) audio.sfxCatPet({ volume: 1, delay: 0.55 });
    else if (id === 'eve' && audio.sfxHamsterSqueak) audio.sfxHamsterSqueak({ volume: 1, delay: 0.5 });
    else if (id === 'fish' && audio.sfxFishBloop) audio.sfxFishBloop({ volume: 1, delay: 0.45 });
  }

  // v2.0.28: tap a house animal — Nathaniel calls it in his recorded
  // voice; Sky comes, Wednesday ignores him, Eve/fish react in place.
  function callHousePet(id) {
    if (!id) return false;
    const now = performance.now();
    if (lastPetCallAt[id] != null && now >= lastPetCallAt[id] &&
        now - lastPetCallAt[id] < 1500) return true; // v2.7.78 clock-reset safe
    lastPetCallAt[id] = now;
    player.bubbleText = housePets.callLineFor(id);
    player.bubbleTimer = 2.2;
    player.bubbleStyle = 'normal';
    const voice = housePets.callVoiceFor(id);
    if (audio.playVoice) audio.playVoice(voice, { priority: true, recordedOnly: true });
    else audio.speak(voice, true, null, 1.0, true);
    playPetAnimalSound(id);
    return true;
  }
  function triggerContextualAction() {
    if (yard.active) { yard.doAction(); updateHudUI(); return; }
    if (player.bounceCoverId) return false; // v2.0.59
    // v2.0.38: purple button by an indoor adult = the canvas tap on
    // them. In the action window it beats every other context (the
    // euro moment is brief); outside the window it is offered only
    // when nothing else claims the button (see updateHudUI order).
    // v2.7.65: EXCEPT the Babci/Cioci BOO — scaring them lives on
    // the big round BOO! button ONLY (sneaking up behind them and
    // from cover alike). The pink pill never says BOO any more, so
    // pressing it in that window must never scare either; it falls
    // through to whatever other context it is actually showing.
    const adultWin = nearAdultForButton();
    if (adultWin && adultWin.window && adultWin.mode !== 'boo') {
      tapAdultAt(adultWin.npc.x, adultWin.npc.y - 10);
      updateHudUI();
      return;
    }
    if (findNearDoor()) return enterYard();
    const pet = housePets.nearest(player.x, player.y);
    if (pet && !findNearestSweetsBowl() && !findNearTv()) {
      housePets.callAt(
        pet.id === 'sky' ? housePets.sky.x : pet.id === 'wed' ? housePets.wed.x :
        pet.id === 'eve' ? 96 : 1125,
        pet.id === 'sky' ? housePets.sky.y : pet.id === 'wed' ? housePets.wed.y :
        pet.id === 'eve' ? 946 : 883, player);
      callHousePet(pet.id);
      return;
    }
    const bowl = findNearestSweetsBowl();
    if (bowl) return startStealingSweets(bowl.id);
    if (findNearTv()) return openTvMiniGame();
    // v2.0.38: prank prop vs nearby adult — the nearer one owns the
    // purple button (mirrors the updateHudUI order below).
    const adultNear = nearAdultForButton();
    const nearP = findNearestPrank();
    const prankDist = nearP ? Math.hypot(nearP.x - player.x, nearP.y - player.y) : Infinity;
    if (nearP && (!adultNear || prankDist <= adultNear.dist) && triggerPrank()) return true;
    if (adultNear) {
      // v2.7.65: in the BOO window the pink pill never acts on her
      // at all — a tap on her here would BOO, and BOO is the round
      // button's job alone. (The egg hand-over needs no button in
      // that window: tryDeliverEggs pays out on contact by itself.)
      if (adultNear.window && adultNear.mode === 'boo') return false;
      tapAdultAt(adultNear.npc.x, adultNear.npc.y - 10);
      updateHudUI();
      return true;
    }
    return triggerPrank();
  }

  function findNearestPrank() {
    if (player.hidingCoverId || player.bounceCoverId || player.hugTimer > 0 || player.pounceTimer > 0) return null; // v2.0.59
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
      sayNathaniel('🎄 Lights ON!', 1.3, 'normal', 'nath_lights_on', 4);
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
      speakNpc(parentWitness, isDaddy ? 'daddy_caught_mess' : 'anika_caught_mess', true);
      spawnFloatingText(player.x, player.y - 36, '-€1 CAUGHT MESSING UP!', '#ff4d6d');
      spawnBurst(player.x, player.y, '#ff4d6d', 16);
      showToast(`😤 ${isDaddy ? 'Daddy' : 'Mummy'} caught you making a mess! -€1`);
      sendNpcToFixPrank(parentWitness, p, true);
    } else if (helperWitness) {
      sayNathaniel(p.icon + ' That was funny!', 1.4, 'normal', 'nath_hehe', 5);
      sendNpcToFixPrank(helperWitness, p, true);
    } else {
      sayNathaniel(p.icon + ' That was funny!', 1.4, 'normal', 'nath_hehe', 5);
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
    speakNpc(npc, line.voice, false);
  }

  // ==================== UI HELPERS ====================
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    toastTimer = 2.8;
  }

  // v2.7.89: HUD runs every frame — write to the DOM only when
  // the value actually changed. Unconditional textContent /
  // style.width / setAttribute writes each frame forced style
  // recalc + repaint of the glass pills over the canvas.
  const hudCache = {};
  function setText(el, txt) { if (el && el.textContent !== txt) el.textContent = txt; }
  function setAttr(el, name, val) { if (el && el.getAttribute(name) !== val) el.setAttribute(name, val); }
  let goalWrapEl = null;
  function updateHudUI() {
    setText(euroCountEl, String(euros));
    if (eggPillEl) eggPillEl.classList.toggle('hidden', eggsInBasket() < 20); // v2.0.33 basket hangs in the top corner until delivered
    if (combo >= 2) {
      setText(comboBadgeEl, `x${combo}`);
      comboBadgeEl.classList.remove('hidden');
    } else {
      comboBadgeEl.classList.add('hidden');
    }

    // v2.7.56: after the last bonus (€150 Santa) the Next bar leaves the
    // screen entirely — no "Next: €70" / "ALL GOALS" hanging over
    // the game at €80 and beyond.
    if (!goalWrapEl) goalWrapEl = goalLabelEl.closest('.goal-wrap');
    const allGoalsDone = euros >= GOALS[GOALS.length - 1].euros;
    // v2.7.61: the top sign also points at waiting bonuses, and
    // stays up after the last goal while a bonus is waiting —
    // it leads to the Leaderboard board by the sled hill.
    yard.pendingBonusCount = skippedBonuses.length;
    const waiting = skippedBonuses.length;
    if (goalWrapEl) goalWrapEl.classList.toggle('hidden', allGoalsDone && !waiting);
    const goalKey = euros + '|' + waiting;
    if (hudCache.goalKey !== goalKey) {
      hudCache.goalKey = goalKey;
      if (!allGoalsDone) {
        const nextGoal = GOALS.find((g) => euros < g.euros) || GOALS[GOALS.length - 1];
        const prevThreshold = GOALS.filter((g) => g.euros < nextGoal.euros).pop()?.euros || 0;
        const pct = Math.max(0, Math.min(100,
          ((euros - prevThreshold) / (nextGoal.euros - prevThreshold)) * 100));
        setText(goalLabelEl, `Next bonus: €${nextGoal.euros} ${nextGoal.icon}` +
          (waiting ? ` • 🎁${waiting} waiting 🏆` : ''));
        goalFillEl.style.width = `${pct}%`;
      } else if (waiting) {
        setText(goalLabelEl, `🎁 ${waiting} bonus${waiting === 1 ? '' : 'es'} waiting 🏆`);
        goalFillEl.style.width = '100%';
      }
    }

    if (selectedDuration === 0) {
      const es = Math.floor(endlessElapsed);
      const em = Math.floor(es / 60);
      const esec = es % 60;
      setText(timerTextEl, `∞ ${em}:${esec < 10 ? '0' : ''}${esec}`);
      timerPillEl.classList.remove('urgent');
    } else {
      const sec = Math.max(0, Math.ceil(timeLeft));
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      setText(timerTextEl, `${m}:${s < 10 ? '0' : ''}${s}`);
      timerPillEl.classList.toggle('urgent', sec <= 30 && gameState === 'playing');
    }

    // v2.7.86: no stealth status pill in the HUD any more — the
    // sneaking/hiding state is visible on Nathaniel himself, and
    // the pill only clashed with the egg basket in the corner.

    if (btnPrank) {
      const nearBowl = gameState === 'playing' ? findNearestSweetsBowl() : null;
      const nearTv = gameState === 'playing' ? findNearTv() : false;
      const nearP = gameState === 'playing' ? findNearestPrank() : null;
      const yAct = yard.active ? yard.getAction() : null;
      const nearDoorH = !yard.active && gameState === 'playing' && findNearDoor();
      const nearPet = !yard.active && gameState === 'playing' && !player.bounceCoverId ? housePets.nearest(player.x, player.y) : null; // v2.0.59
      const nearAdult = !yard.active && gameState === 'playing' ? nearAdultForButton() : null; // v2.0.38
      if (yard.active) {
        btnPrank.classList.remove('sweets-mode', 'tv-mode');
        btnPrank.classList.toggle('hidden-prank', !yAct);
        if (yAct) { setText(prankIconEl, yAct.icon); setText(prankTextEl, yAct.text); }
      } else if (nearAdult && nearAdult.window && nearAdult.mode !== 'boo') {
        // v2.0.38: action window open — the purple button is the tap.
        // v2.7.65: but never for the Babci/Cioci BOO. That scare is
        // the big round BOO! button alone — sneaking up behind her
        // and hiding in cover alike — so no second pink BOO pill
        // above it. In the BOO window the pill only ever shows a
        // genuinely different nearby action (sweets/TV/door/pet/
        // prank below), never the scare and never TALK TO her
        // (tapping her then would BOO anyway).
        btnPrank.classList.remove('hidden-prank', 'sweets-mode', 'tv-mode');
        setText(prankIconEl, '🎯');
        setText(prankTextEl, nearAdult.mode === 'catch_cioci_sweets'
          ? 'CAUGHT YOU, CIOCI! 🍬 €5'
          : 'GOTCHA, ' + ADULT_BUTTON_LABEL[nearAdult.npc.id] + '! KURDE €1');
      } else if (nearBowl) {
        btnPrank.classList.remove('hidden-prank', 'tv-mode');
        btnPrank.classList.add('sweets-mode');
        setText(prankIconEl, '🍬');
        setText(prankTextEl, 'STEAL SWEETS!');
      } else if (nearTv) {
        btnPrank.classList.remove('hidden-prank', 'sweets-mode');
        btnPrank.classList.add('tv-mode');
        setText(prankIconEl, '📺');
        setText(prankTextEl, 'PLAY TV');
      } else if (false) { // v2.7.69: door has no pink button, walking in crosses
      } else if (nearPet) {
        btnPrank.classList.remove('hidden-prank', 'sweets-mode', 'tv-mode');
        setText(prankIconEl, nearPet.icon);
        setText(prankTextEl, nearPet.text);
      } else if (nearP && (!nearAdult ||
          Math.hypot(nearP.x - player.x, nearP.y - player.y) <= nearAdult.dist)) {
        // v2.0.38: nearer of prank prop / adult owns the button
        btnPrank.classList.remove('hidden-prank', 'sweets-mode', 'tv-mode');
        setText(prankIconEl, nearP.icon);
        setText(prankTextEl, nearP.id === 'tree_lights'
          ? (nearP.state === 'messed' ? 'TURN ON' : 'TURN OFF')
          : nearP.btnLabel);
      } else if (nearAdult && nearAdult.npc.id === 'babci' && eggsInBasket() >= 20 &&
          !(nearAdult.window && nearAdult.mode === 'boo')) {
        // v2.7.61: the egg hand-over says so, plainly — this is
        // NOT the BOO button, Babci pays €3 for the basket.
        // v2.7.65: not in her BOO window either — pressing it from
        // cover would have scared her instead of paying the eggs,
        // and the round BOO! button is the only scare button.
        // Contact alone delivers the eggs (tryDeliverEggs).
        btnPrank.classList.remove('hidden-prank', 'sweets-mode', 'tv-mode');
        setText(prankIconEl, '🥚');
        setText(prankTextEl, 'GIVE EGGS TO BABCI! €3');
      } else if (nearAdult && !(nearAdult.window && nearAdult.mode === 'boo')) {
        // v2.0.38: by an indoor adult, like by the girls / Remek.
        // v2.7.65: not in the BOO window — TALK TO BABCI/CIOCI then
        // would just be the pink BOO in disguise (the tap scares),
        // and the round BOO! button is the only scare button.
        btnPrank.classList.remove('hidden-prank', 'sweets-mode', 'tv-mode');
        setText(prankIconEl, '💬');
        setText(prankTextEl, 'TALK TO ' + ADULT_BUTTON_LABEL[nearAdult.npc.id] + '!');
      } else {
        btnPrank.classList.add('hidden-prank');
        btnPrank.classList.remove('sweets-mode', 'tv-mode');
      }
    }

    // v2.0.26: button slots follow the place. Outdoors HIDE is
    // meaningless (it sat there greyed-out "NO COVER"), so it is
    // GONE outside and SNOWBALL/THROW takes its exact slot; TIPTOE
    // is indoors-only too (it does nothing in the yard), so outside
    // there is no dead/blocked button at all. Indoors TIPTOE and
    // HIDE both come back as before.
    if (btnTiptoe) {
      btnTiptoe.classList.toggle('hidden', yard.active);
      if (!yard.active) {
        btnTiptoe.classList.toggle('active', player.tiptoeToggle);
        setAttr(btnTiptoe, 'aria-pressed', String(player.tiptoeToggle));
        if (tiptoeEmojiEl) setText(tiptoeEmojiEl, '👣');
        if (tiptoeLabelEl) setText(tiptoeLabelEl, 'TIPTOE');
        setText(tiptoeSubEl, player.tiptoeToggle ? 'ON' : 'OFF');
      }
    }

    if (yard.active) {
      // SNOWBALL in the HIDE slot. On bare ice (rink / frozen pool)
      // and on the gravel road/driveway (v2.0.31) scooping is
      // blocked — greyed "NO SNOW" — but a ball scooped earlier
      // still throws from there (THROW! stays live).
      const snow = yard.snowballState ? yard.snowballState()
        : { holding: !!yard.snowHeld, onIce: false, onGravel: false, noSnow: false, canScoop: !yard.snowHeld, canThrow: !!yard.snowHeld };
      const noSnow = !snow.holding && !!(snow.noSnow || snow.onIce || snow.onGravel);
      const playerDown = !!snow.down; // v2.0.31: lying/getting up — no actions
      btnHide.classList.add('snowball-mode');
      btnHide.disabled = noSnow || playerDown;
      btnHide.classList.toggle('locked', noSnow || playerDown);
      btnHide.classList.toggle('active', snow.holding);
      setAttr(btnHide, 'aria-pressed', String(snow.holding));
      setAttr(btnHide, 'aria-label', snow.holding ? 'Throw snowball'
        : noSnow ? (snow.onGravel && !snow.onIce ? 'Snowball — no snow on the gravel road' : 'Snowball — no snow on the ice')
        : 'Scoop a snowball');
      setText(hideEmojiEl, playerDown ? '💫' : noSnow ? (snow.onGravel && !snow.onIce ? '🛣️' : '⛸️') : '❄️');
      setText(hideLabelEl, playerDown ? 'OUCH!' : snow.holding ? 'THROW!' : 'SNOWBALL');
      setText(hideSubEl, playerDown ? 'GET UP…' : snow.holding ? 'TAP!' : noSnow ? 'NO SNOW' : 'SCOOP');
    } else {
      btnHide.classList.remove('snowball-mode');
      setAttr(btnHide, 'aria-label', 'Hide behind cover');
      const hideStatus = getHideStatus();
      btnHide.disabled = !hideStatus.canAct;
      btnHide.classList.toggle('locked', !hideStatus.canAct);
      btnHide.classList.toggle('active', hideStatus.canAct);
      setAttr(btnHide, 'aria-pressed', String(hideStatus.mode === 'exit'));
      if (hideStatus.mode === 'exit') {
        setText(hideEmojiEl, '👀');
        setText(hideLabelEl, 'PEEKING');
        setText(hideSubEl, 'TAP EXIT');
      } else if (hideStatus.mode === 'bounce_off') { // v2.0.59
        setText(hideEmojiEl, '🛋️');
        setText(hideLabelEl, 'JUMP OFF');
        setText(hideSubEl, 'TAP');
      } else if (hideStatus.mode === 'can_hide' && hideStatus.cover) {
        setText(hideEmojiEl, hideStatus.cover.icon);
        setText(hideLabelEl, 'HIDE!');
        setText(hideSubEl, 'COVER');
      } else if (hideStatus.mode === 'seen') {
        setText(hideEmojiEl, '👀');
        setText(hideLabelEl, 'SEEN!');
        setText(hideSubEl, "CAN'T HIDE");
      } else {
        setText(hideEmojiEl, '🛋️');
        setText(hideLabelEl, 'HIDE');
        setText(hideSubEl, 'NO COVER');
      }
    }
  }


  // ==================== v2.7.79 MUSIC ZONES + MENU SILENCE ====================
  // Menu = calm waltz and NO game sounds (Nathaniel does not
  // talk behind the menu); house = mischievous caper; yard =
  // adventure; village = folk dance. Zone changes crossfade
  // in audio.js. Sounds only start with PLAY/CONTINUE/NEW GAME.
  function musicZoneNow() {
    if (gameState === 'menu' || gameState === 'ended') return 'menu';
    if (alienTown.active) return 'yard';
    if (yard.active) {
      const p = yard.p;
      return (p && yard.inVillage && yard.inVillage(p.x, p.y)) || yard._wasVillage
        ? 'village' : 'yard';
    }
    return 'home';
  }
  function syncMusicZone() {
    if (audio.setGameSoundsEnabled) {
      audio.setGameSoundsEnabled(gameState !== 'menu');
    }
    if (audio.musicPlaying && audio.setMusicZone) {
      audio.setMusicZone(musicZoneNow());
    }
  }

  // ==================== v2.7.79 CIOCI: ONE PLACE AT A TIME ====================
  // While the outdoor Cioci exists (yard visit, village walk,
  // hurrying home), the indoor Cioci is simply not in the
  // house: not drawn, no vision, no BOO, no sweets, no tap.
  // She reappears by walking in through the front door.
  function ciociIndoorNpc() { return npcs.find((n) => n.id === 'cioci') || null; }
  function syncCiociPresence() {
    const npc = ciociIndoorNpc();
    if (!npc) return;
    const away = !!yard.cioci;
    if (away && !npc.awayOutdoors) {
      npc.bubbleText = ''; npc.bubbleTimer = 0;
      npc.eatingSweetsTimer = 0; npc.eatingBowlId = null;
      npc.kurdeTimer = 0; npc.investigateTimer = 0;
      npc.fixingPrankId = null; npc.fixingTimer = 0;
    }
    npc.awayOutdoors = away;
  }
  function ciociEntersHouse() {
    const npc = ciociIndoorNpc();
    if (!npc) return;
    npc.awayOutdoors = false;
    npc.eatingSweetsTimer = 0; npc.eatingBowlId = null;
    npc.kurdeTimer = 0; npc.investigateTimer = 0;
    npc.fixingPrankId = null; npc.fixingTimer = 0;
    const stop = CHARACTER_ITINERARIES.cioci[npc.stopIdx % CHARACTER_ITINERARIES.cioci.length];
    if (!yard.active) {
      // Nathaniel is inside: she comes through the front door
      // behind him and walks to her next job from there.
      npc.x = HOUSE_DOOR.x; npc.y = HOUSE_DOOR.y + 46;
      npc.facing = Math.PI / 2; npc.targetFacing = Math.PI / 2;
      npc.room = global.GameMap.getRoomAt(npc.x, npc.y);
      npc.route = navRouteTo(npc, stop.x, stop.y, { finalSpot: stop }) || [];
      npc.isWorking = false; npc.taskLabel = ''; npc.busyTimer = 0;
      npc.bubbleText = 'Warm inside! 🧣'; npc.bubbleTimer = 2.6; npc.bubbleStyle = 'normal';
    } else {
      // She got home while Nathaniel is still out: by the time
      // he comes in she is back at her job, not at the door.
      npc.x = stop.x; npc.y = stop.y;
      npc.facing = stop.facing; npc.targetFacing = stop.facing;
      npc.room = stop.room; npc.route = [];
      npc.isWorking = true; npc.taskLabel = stop.task;
      npc.busyTimer = 5.5 + Math.random() * 2.5;
      npc.bubbleText = ''; npc.bubbleTimer = 0;
    }
    npc.lastX = npc.x; npc.lastY = npc.y; npc.stuckTimer = 0;
  }

  function setScreen(state) {
    if (state !== 'playing') resetInputState();
    // v2.0.45: leaving play for pause/menu saves the exact game,
    // so CONTINUE in the main menu always resumes where he is.
    if ((state === 'paused' || state === 'menu') && gameState === 'playing') saveRun();
    if (state !== 'playing') closeLeaderboard(); // v2.7.51 window only lives in play
    gameState = state;
    if (state === 'menu' || state === 'paused') refreshSaveUI();
    startScreen.classList.toggle('hidden', state !== 'menu');
    pauseScreen.classList.toggle('hidden', state !== 'paused');
    endScreen.classList.toggle('hidden', state !== 'ended');
    if (state !== 'ended' && creditsPopup) creditsPopup.classList.add('hidden'); // v2.0.18: popup only over the end screen
    hudEl.classList.toggle('hidden', state === 'menu');
    touchEl.classList.toggle('hidden', state !== 'playing');
    syncMusicZone(); // v2.7.79 menu silence + zone crossfade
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
    document.getElementById('end-meta').textContent = `Best Combo: x${Math.max(1, bestCombo)} • Boos / catches: ${totalPounces}`;

    const rewardsEl = document.getElementById('end-rewards');
    rewardsEl.innerHTML = '';
    for (const g of GOALS) {
      const chip = document.createElement('span');
      chip.className = 'reward-chip' + (euros >= g.euros ? ' unlocked' : '');
      chip.textContent = `${g.icon} €${g.euros} ${g.label}`;
      rewardsEl.appendChild(chip);
    }

    // v2.0.39: record score + last result into browser storage
    const isRecord = !saveData.best || euros > saveData.best.euros;
    lastResult = { euros, stars, rank, combo: Math.max(1, bestCombo), pounces: totalPounces,
      breakdown: { ...earningsByNpc }, isRecord, date: new Date().toISOString() };
    saveData.lastResult = lastResult;
    if (isRecord) saveData.best = { euros, stars, rank, combo: lastResult.combo,
      pounces: totalPounces, date: lastResult.date };
    delete saveData.run; // v2.0.45: round finished — no Continue into a finished round
    storeSave();
    refreshBestLines();
    const endBestEl = document.getElementById('end-best');
    if (endBestEl) endBestEl.textContent =
      (isRecord ? '🏆 NEW RECORD! ' : '') + bestLineText();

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

  // v2.0.33: egg delivery on CONTACT with Babci at home. The
  // basket count is kept in two places (here + yard, so the coop
  // knows it is full); sync from whichever still holds the 20 so
  // a desync can never eat the delivery. Checked every frame
  // indoors, on tapping Babci, and the moment Nathaniel comes
  // back inside — approaching her is enough, no button, +€3 at
  // once, basket pill leaves the HUD corner, hens start resting.
  function eggsInBasket() {
    return Math.max(eggsCarried || 0, yard.eggsCarried || 0);
  }
  function tryDeliverEggs() {
    if (gameState !== 'playing' || yard.active || boarScene || miniGameActive) return false;
    if (player.bounceCoverId) return false; // v2.0.59: not from the cushions
    if (eggsInBasket() < 20) return false;
    eggsCarried = 20; yard.eggsCarried = 20; // resync both copies
    const babci = npcs.find((n) => n.id === 'babci');
    if (!babci) return false;
    if (Math.hypot(babci.x - player.x, babci.y - player.y) > 96) return false;
    eggsCarried = 0; yard.eggsCarried = 0;
    eggCooldown = 180; yard.eggCd = 180;
    euros += 3; earningsByNpc.babci += 3;
    babci.facing = Math.atan2(player.y - babci.y, player.x - babci.x);
    babci.bubbleText = 'Thank you for the eggs, kochanie! Here are three euros! 🥚💶';
    babci.bubbleTimer = 5; babci.bubbleStyle = 'normal';
    sayNathaniel('Eggs for Babci! 🥚', 2, 'normal', 'nath_eggs_babci', 0);
    // v2.0.34: dedicated three-euro egg line, not babci_react_1;
    // v2.0.49: a short beat after Nathaniel's line, not on top of it
    setTimeout(() => { if (gameState === 'playing') speakNpc(babci, 'babci_eggs_3euro', true, true); }, 650);
    audio.sfxCoin(true);
    spawnFloatingText(player.x, player.y - 44, '+€3 🥚', '#5be37d');
    spawnBurst(player.x, player.y - 10, '#ffe866', 16);
    showToast('👵 Babci pays €3 for the eggs! Hens rest a while 🐔');
    updateHudUI();
    checkMiniGameUnlocks();
    return true;
  }

  // ==================== MAIN UPDATE LOOP ====================
  function update(dt) {
    elapsed += dt;
    syncMusicZone(); // v2.7.79 house/yard/village crossfades
    syncCiociPresence(); // v2.7.79 no indoor Cioci while she is out

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.add('hidden');
    }

    if (gameState === 'paused' || miniGameActive) return;
    if (adminPromptKind) return; // v2.7.49 Kamil is asking — world holds its breath
    if (leaderboardOpen || shopOpen) return; // v2.7.51 board / v2.7.66 shop — timer and world wait
    updateDoorGuard(); // v2.7.90: release/away-push re-arms the front door
    if (alienTown.active && gameState === 'playing') {
      const dir = getHeldDirection();
      alienTown.update(dt, {
        dx: dir.dx, dy: dir.dy,
        firing: alienFireHeld || !!keys['Space'] || !!keys['KeyF'] || alienAim.active,
        aimActive: alienAim.active, aimX: alienAim.x, aimY: alienAim.y,
      });
      updateAlienHud();
      return;
    }
    if (boarScene && gameState === 'playing') {
      housePets.update(dt, [player].concat(npcs));
      // v2.0.43: Mr Fix-It stays frozen outside during the scene —
      // his position is remembered exactly, like the sled's.
      updateBoarScene(dt);
      updateHudUI();
      return;
    }

    if (gameState === 'playing') {
      if (tvRewardCooldown > 0) tvRewardCooldown = Math.max(0, tvRewardCooldown - dt);
      if (eggCooldown > 0) { eggCooldown = Math.max(0, eggCooldown - dt); yard.eggCd = eggCooldown; }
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
    // v2.0.39: the house is kept EXACTLY as Nathaniel left it —
    // family and pets frozen in place while he is outside (the one
    // exception is Daddy appearing in the boar-sled scene).
    // v2.0.43: the yard is kept exactly too — Mr Fix-It no longer
    // works on while Nathaniel is indoors; his position and job
    // are remembered and he resumes when Nathaniel comes back out.
    if (gameState === 'playing' && !yard.active) housePets.update(dt, [player].concat(npcs));
    if (gameState === 'playing' && !yard.active) updateSkyReaction(dt); // v2.0.15: Sky's quiet wrr
    // v2.0.26: Cioci visit clock — counts during play (not pause /
    // mini-game, handled by the early return above); she only comes
    // out while Nathaniel is outside, otherwise the visit waits.
    // v2.7.55: the clock only runs while Nathaniel is actually
    // outside — indoor time never brings the visit closer.
    if (gameState === 'playing' && !ciociVisitActive && yard.active) {
      ciociVisitTimer -= dt;
      if (ciociVisitTimer <= 0 && yard.active && !yard.fleeing && yard.startCiociVisit()) {
        ciociVisitActive = true;
      }
    }
    // v2.7.79: Nathaniel went in first — Cioci keeps hurrying
    // home outside and enters through the door after him.
    if (gameState === 'playing' && !yard.active && yard.cioci && yard._updateCioci) {
      yard._updateCioci(dt);
      syncCiociPresence();
    }
    if (yard.active && gameState === 'playing') {
      yard.update(dt, getHeldDirection());
      btnPounce.classList.toggle('ready', !!yard.hasSword);
      setText(pounceEmojiEl, '⚔️');
      setText(pounceLabelEl, yard.hasSword ? 'SLASH!' : 'NO SWORD');
      setText(pounceSubEl, yard.hasSword ? 'SWORD' : 'FIND SWORD');
      updateHudUI();
      return;
    }

    // v2.0.33: full basket + contact with Babci at home = +€3
    // (also re-checked after movement below, so the frame he
    // reaches her is the frame she pays).
    tryDeliverEggs();

    // 1. Update Player
    if (gameState === 'playing') {
      if (player.bubbleTimer > 0) player.bubbleTimer -= dt;
      if (sneakyCooldown > 0) sneakyCooldown = Math.max(0, sneakyCooldown - dt);
      if (player.invulnTimer > 0) player.invulnTimer -= dt;
      if (player.hugTimer > 0) player.hugTimer -= dt;

      if (player.bounceCooldown > 0) player.bounceCooldown = Math.max(0, player.bounceCooldown - dt);
      if (player.bounceSquash > 0) player.bounceSquash = Math.max(0, player.bounceSquash - dt * 5.5);
      if (player.bounceLineCooldown > 0) player.bounceLineCooldown = Math.max(0, player.bounceLineCooldown - dt); // v2.0.62

      if (player.pounceTimer > 0) {
        player.pounceTimer = Math.max(0, player.pounceTimer - dt);
        const t = 1 - (player.pounceTimer / player.pounceDur);
        const nx = player.pounceStartX + (player.pounceTargetX - player.pounceStartX) * t;
        const ny = player.pounceStartY + (player.pounceTargetY - player.pounceStartY) * t;
        if (player.bounceHopKind) {
          // v2.0.59: bounce hops fly over/onto the seat — no collision
          // resolve, the cushion bounds and landing checks already ran.
          player.x = nx;
          player.y = ny;
        } else {
          const totalDx = nx - player.x;
          const totalDy = ny - player.y;
          const segs = Math.max(1, Math.ceil(Math.hypot(totalDx, totalDy) / 10));
          for (let s = 0; s < segs; s++) {
            const res = global.GameMap.resolveMovement(player.x, player.y, totalDx / segs, totalDy / segs, player.r);
            player.x = res.x;
            player.y = res.y;
          }
        }
        if (Math.random() < 0.75) spawnBurst(player.x, player.y + 6, '#ffe866', 1);
        if (player.pounceTimer <= 0 && player.bounceHopKind) {
          onBounceLand(player.bounceHopKind);
        }
      } else if (player.bounceCoverId) {
        // v2.0.59: on the cushions the joystick/arrows bounce him
        // right/left/up/down; holding a direction chains hops, and
        // pushing at an edge jumps him off (bounceStep decides).
        let mx = 0;
        let my = 0;
        if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
        if (keys['ArrowUp'] || keys['KeyW']) my -= 1;
        if (keys['ArrowDown'] || keys['KeyS']) my += 1;
        if (joy.active) { mx = joy.dx; my = joy.dy; }
        if (Math.hypot(mx, my) > 0.45 && player.bounceCooldown <= 0 && player.hugTimer <= 0) {
          bounceStep(mx, my);
        }
      } else {
        const autoMoved = !player.hidingCoverId && updateAutoHide(dt); // v2.0.28 tap-to-hide sneak
        let mx = 0;
        let my = 0;
        if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
        if (keys['ArrowUp'] || keys['KeyW']) my -= 1;
        if (keys['ArrowDown'] || keys['KeyS']) my += 1;
        if (joy.active) { mx = joy.dx; my = joy.dy; }

        const mag = Math.hypot(mx, my);

        if (autoMoved) {
          // tiptoeing to the tapped hiding spot; manual input cancels in updateAutoHide
        } else if (player.hidingCoverId) {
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

    // v2.7.70: touching the front door transfers to the other
    // side automatically — no pink button, no loading screen,
    // both ways (yard.js does the outside touch). Coming back
    // in spawns at y=104, trigger is y<80, so it never bounces
    // straight back out.
    if (gameState === 'playing' && !yard.active && !player.hidingCoverId &&
        !player.bounceCoverId && doorGuard !== 'house' &&
        player.y < HOUSE_DOOR.y + 28 &&
        Math.abs(player.x - HOUSE_DOOR.x) < 36) {
      enterYard();
      updateHudUI();
      return;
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
            speakNpc(witness, pick.voice, true); // v2.0.33 live room volume
          } else {
            witness.bubbleText = pickVariant('giveback:' + witness.id, GIVEBACK_LINES[witness.id] || GIVEBACK_LINES.cioci);
            witness.bubbleTimer = 2.6;
            witness.bubbleStyle = 'kurde';
            speakNpc(witness, witness.id + '_giveback', true); // v2.0.33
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
            sayNathaniel('That tastes great! +€1 🍬', 1.8, 'normal', 'nath_yummy', 4);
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
      if (npc.awayOutdoors) continue; // v2.7.79 Cioci is outside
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
            speakNpc(npc, amb.voice, false); // v2.0.33 ambient follows distance too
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
              speakNpc(npc, 'cioci_caught', false);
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
              speakNpc(npc, sp.voice, false);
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
        if (a.awayOutdoors || b.awayOutdoors) continue; // v2.7.79
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= 34) continue;
        if (d < 0.01) { dx = 1; dy = 0; d = 1; }
        const push = (34 - d) * 0.5 * Math.min(1, dt * 8) + 0.4;
        let r = global.GameMap.resolveMovement(a.x, a.y, -dx / d * push, -dy / d * push, a.r); a.x = r.x; a.y = r.y;
        r = global.GameMap.resolveMovement(b.x, b.y, dx / d * push, dy / d * push, b.r); b.x = r.x; b.y = r.y;
      }
      if (!player.hidingCoverId && !player.bounceCoverId && player.pounceTimer <= 0) { // v2.0.59
        for (const n of npcs) {
          if (n.awayOutdoors) continue; // v2.7.79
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
      if (player.pounceTimer <= 0 && !player.bounceCoverId) { // v2.0.59: pets do not shove him off the cushions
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

    tryDeliverEggs(); // v2.0.33 contact made during this frame's movement

    // 4. Update Pounce / Boo Button
    if (gameState === 'playing') {
      const target = findPounceTarget();
      // v2.7.61: the big button says what it DOES, in plain
      // English a 7-year-old gets: BOO = scare Cioci/Babci from
      // behind for €1, GOTCHA = catch Daddy/Mummy saying
      // "kurde" while hidden, CAUGHT = Cioci eating candy.
      // It is never the egg hand-over — that is the purple
      // GIVE EGGS TO BABCI button by Babci herself.
      if (player.bounceCoverId) { // v2.0.59: on the cushions it boings
        btnPounce.classList.add('ready');
        if (pounceEmojiEl) pounceEmojiEl.textContent = '🛋️';
        pounceLabelEl.textContent = 'BOING!';
        pounceSubEl.textContent = 'BOUNCE';
      } else if (target) {
        btnPounce.classList.add('ready');
        if (target.mode === 'boo') {
          if (pounceEmojiEl) pounceEmojiEl.textContent = '👻';
          pounceLabelEl.textContent = 'BOO!';
          pounceSubEl.textContent = 'SCARE ' + ADULT_BUTTON_LABEL[target.npc.id] + ' • €1';
        } else if (target.mode === 'catch_cioci_sweets') {
          if (pounceEmojiEl) pounceEmojiEl.textContent = '🍬';
          pounceLabelEl.textContent = 'CAUGHT!';
          pounceSubEl.textContent = 'CANDY • €5';
        } else {
          const fastBonus = (target.npc.kurdeMax - target.npc.kurdeTimer) <= 2.8;
          if (pounceEmojiEl) pounceEmojiEl.textContent = '🎯';
          pounceLabelEl.textContent = 'GOTCHA!';
          pounceSubEl.textContent = fastBonus ? 'KURDE! • €2 FAST' : 'KURDE! • €1';
        }
      } else if (touchingBounceCover()) { // v2.0.59: touching a soft seat
        btnPounce.classList.add('ready');
        if (pounceEmojiEl) pounceEmojiEl.textContent = '🛋️';
        pounceLabelEl.textContent = 'JUMP ON!';
        pounceSubEl.textContent = 'SOFA';
      } else {
        btnPounce.classList.remove('ready');
        if (pounceEmojiEl) pounceEmojiEl.textContent = '👻';
        pounceLabelEl.textContent = 'BOO!';
        pounceSubEl.textContent = 'SCARE • €1';
      }
      updateHudUI();
    }

    const targetCamX = gameState === 'menu' ? 740 + Math.sin(elapsed * 0.25) * 180 : player.x;
    const targetCamY = gameState === 'menu' ? 520 + Math.cos(elapsed * 0.2) * 120 : player.y;
    // v2.7.53: porch reveal — approaching the front door indoors
    // eases the top overscroll from the base pad to porchPadTop, so
    // the porch copied behind the door (deck, rails, lantern) sits
    // fully below the HUD; walking away eases it back. Yard keeps
    // its fixed 165 (set in resizeCanvas), alien town ignores padTop.
    {
      let targetPadTop = view.basePadTop != null ? view.basePadTop : view.padTop;
      if (!yard.active && !alienTown.active && gameState !== 'menu') {
        const fx = Math.max(0, Math.min(1, 1 - Math.max(0, Math.abs(player.x - HOUSE_DOOR.x) - 150) / 230));
        const fy = Math.max(0, Math.min(1, 1 - Math.max(0, player.y - 190) / 230));
        const f = fx * fy;
        const eased = f * f * (3 - 2 * f);
        targetPadTop += ((view.porchPadTop || targetPadTop) - targetPadTop) * eased;
      }
      view.padTop += (targetPadTop - view.padTop) * Math.min(1, dt * 5);
      if (Math.abs(targetPadTop - view.padTop) < 0.4) view.padTop = targetPadTop;
    }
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
    baseZoom: 1, userZoom: 1, uiScale: 1, // v2.7.57 fixed proportions
  };
  // v2.7.89 adaptive resolution: a strong phone (S25) never
  // notices this; a weaker GPU (Pixel 10 Tensor, thermal
  // throttling after a few minutes — "w pewnym momencie
  // zaczęła mulić") steps the canvas backing store down
  // 2 -> 1.6 -> 1.3 -> 1.15 and drops the glass backdrop blur,
  // trading a little sharpness for a steady frame rate. It
  // steps back up only after a long fast stretch, so it never
  // oscillates. Fill-rate is the one cost culling cannot cut.
  const perfState = {
    dprCap: 2, emaMs: 16.7, winSum: 0, winN: 0,
    slowWins: 0, fastWins: 0, lastChange: 0, changes: 0,
  };
  const DPR_STEPS = [2, 1.6, 1.3, 1.15];
  function perfTick(rawMs) {
    if (!(rawMs > 0) || rawMs > 250) return; // tab switch / hitch: ignore
    perfState.emaMs = perfState.emaMs * 0.96 + rawMs * 0.04;
    if (gameState !== 'playing') return;
    perfState.winSum += rawMs; perfState.winN++;
    // window = 90 frames or 3 s, whichever first: at 8 fps a
    // frame-count window alone would take 12 s to react
    if (perfState.winN < 90 && perfState.winSum < 3000) return;
    const avg = perfState.winSum / perfState.winN;
    perfState.winSum = 0; perfState.winN = 0;
    perfState.slowWins = avg > 21 ? perfState.slowWins + 1 : 0;
    perfState.fastWins = avg < 18.2 ? perfState.fastWins + 1 : 0;
    const now = performance.now();
    if (now - perfState.lastChange < 4000) return;
    const idx = DPR_STEPS.indexOf(perfState.dprCap);
    let next = null;
    if (perfState.slowWins >= 2 && idx < DPR_STEPS.length - 1) next = DPR_STEPS[idx + 1];
    else if (perfState.fastWins >= 8 && idx > 0) next = DPR_STEPS[idx - 1];
    if (next == null) return;
    perfState.dprCap = next;
    perfState.lastChange = now;
    perfState.changes++;
    perfState.slowWins = 0; perfState.fastWins = 0;
    document.body.classList.toggle('perf-mode', next < 2);
    resizeCanvas();
  }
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
    const dpr = Math.min(window.devicePixelRatio || 1, perfState.dprCap);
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
    // v2.7.56: control sizes mirror the CSS clamps in style.css
    // (phone portrait / phone landscape / tablet), so the world
    // padding always matches the real joystick/button extents.
    // Controls are anchored to the bottom corners now (no centred
    // 680px strip), so the side pads follow the corner insets.
    const tablet = w >= 700 && h >= 501;
    const clampN = (lo, v, hi) => Math.max(lo, Math.min(hi, v));
    const joy = landscapeShort ? clampN(106, h * 0.26, 122)
      : tablet ? clampN(134, w * 0.165, 158)
      : clampN(96, w * 0.32, 132);
    const btnPounce = landscapeShort ? clampN(80, h * 0.205, 90)
      : tablet ? clampN(96, w * 0.115, 114)
      : clampN(76, w * 0.235, 96);
    const btnHide = landscapeShort ? clampN(62, h * 0.16, 70)
      : tablet ? clampN(74, w * 0.09, 88)
      : clampN(56, w * 0.18, 74);
    const btnTiptoe = landscapeShort ? clampN(52, h * 0.135, 58)
      : tablet ? clampN(60, w * 0.072, 72)
      : clampN(46, w * 0.145, 60);
    const btnGap = clampN(6, w * 0.016, 14);
    const actionW = btnTiptoe + btnHide + btnPounce + btnGap * 2;
    const insetBase = clampN(14, w * 0.034, 36);
    const insetLeft = Math.max(insetBase, Math.min(safe.left, 36));
    const insetRight = Math.max(insetBase, Math.min(safe.right, 36));
    const shellBottom = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--bottom-padding')) || 0;
    const fsLift = document.body.classList.contains('fs-mode') ? (h > w ? 40 : 8) : 0;
    const bottomOffset = Math.max(14, safe.bottom, shellBottom) + fsLift;

    // How far past each board edge the camera may overscroll (screen px).
    // Top: clear of the HUD (yard adds its energy bar). Bottom: clear of the
    // joystick and of the prank pill that pops up above the action buttons.
    // Left/right on phones: clear of the joystick / the whole button cluster,
    // so those controls sit on the snow outside the board at the side edges.
    // v2.7.53: basePadTop is the normal indoor overscroll; near the
    // front door the camera eases to porchPadTop (in update) so the
    // whole porch behind the door clears the HUD instead of hiding
    // under the timer/stealth pills. view.padTop itself is NOT reset
    // here, so door transitions (yard 165 <-> house) never snap.
    // v2.7.56: yard top padding shrinks in landscape — the stats
    // line is gone and the energy pill hugs the top edge, so the
    // camera no longer overscrolls 165px of snow over the game.
    // v2.7.57: UI grows with the short side too (HUD pills, cards,
    // toast — style.css reads --ui-scale), capped so a desktop does
    // not get billboard menus and a short landscape stays 1:1.
    // The thumb controls keep their physical caps from v2.7.56:
    // a child's thumb does not grow with the tablet.
    const shortSide = Math.min(w, h);
    // HUD scale is width-capped too, so the three top clusters
    // never grow into each other on a portrait tablet; cards get
    // their own, bolder scale (they only have to fit the screen).
    view.uiScale = clampN(1, Math.min(shortSide / UI_SHORT_REF, h / 640, w / 760), 1.5);
    view.cardScale = clampN(1, Math.min(w / 560, h / 640), 1.5);
    document.documentElement.style.setProperty('--ui-scale', view.uiScale.toFixed(3));
    document.documentElement.style.setProperty('--card-scale', view.cardScale.toFixed(3));
    const ui = view.uiScale;
    view.basePadTop = safe.top + Math.round((yard.active ? (w > h ? 72 : 165) : landscapeShort ? 70 : 92) * ui);
    view.porchPadTop = safe.top + Math.round((landscapeShort ? 205 : 315) * ui); // v2.7.66 yard slice behind the door
    if (yard.active || view.padTop == null) view.padTop = view.basePadTop;
    view.padBottom = bottomOffset + Math.max(joy + 14, btnPounce + 48) + 10;
    view.padLeft = insetLeft + joy + 8;
    view.padRight = insetRight + actionW + 8;

    // v2.7.57/58 fixed proportions: the short side always frames
    // VIEW_SHORT world units at 100% zoom, whatever the screen —
    // phone portrait, phone landscape, tablet and desktop all
    // show Nathaniel at the same relative size; wider screens
    // just see further sideways. The floor keeps tiny phones
    // playable, the cap stops a huge TV zooming into his nose.
    view.baseZoom = clampN(0.72 * 1.2, shortSide / VIEW_SHORT, 2.75 * 1.2);
    view.userZoom = userZoom;
    if (!cam.frozen) cam.zoom = view.baseZoom * userZoom;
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

    if (alienTown.active) {
      alienTown.render(ctx, view, cam.zoom * 0.94, elapsed);
      return;
    }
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
      global.GameMap.WORLD_W, global.GameMap.WORLD_H, '#eef4fb', 'rgba(180, 200, 225, 0.35)');

    // v2.7.67: the real yard north of the house, cloned 1:1 with
    // the yard's own drawing (porch, driveway, Audi, hammock
    // corner, pool, pens, people) over the whole visible north
    // side — no clipped square, architecture runs off-screen.
    if (yard.drawHouseYardSlice) yard.drawHouseYardSlice(ctx, elapsed, {
      left: cx - centre.halfW, top: cy - centre.halfH,
      right: cx + centre.halfW, bottom: cy + centre.halfH,
    });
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
      if (!npc.awayOutdoors) drawVisionCone(ctx, npc); // v2.7.79
    }

    const readyTarget = gameState === 'playing' ? findPounceTarget() : null;
    for (const npc of npcs) {
      if (!npc.awayOutdoors) drawNpcActionRings(ctx, npc, readyTarget && readyTarget.npc === npc);
    }

    const hideStatusNow = gameState === 'playing' ? getHideStatus() : null;
    const nearCover = (hideStatusNow && hideStatusNow.mode === 'can_hide') ? hideStatusNow.cover : null;

    const drawList = [];
    for (const cov of global.GameMap.COVER_FURNITURE) {
      const sortY = (cov.id === 'table' && player.hidingCoverId !== 'table') ? (cov.y + 18) : (cov.y + cov.h);
      drawList.push({ kind: 'cover', cov, y: sortY });
    }
    for (const n of npcs) {
      if (n.awayOutdoors) continue; // v2.7.79 not in the house
      drawList.push({ kind: 'npc', npc: n, y: n.y + 18 });
    }
    if (!player.hidingCoverId) {
      // v2.0.59: bouncing ON a seat draws him over the furniture,
      // never tucked behind it like a hiding spot.
      drawList.push({ kind: 'player', y: player.bounceCoverId ? 1e9 : player.y + 16 });
    }
    if (boarScene) drawList.push({ kind: 'boarScene', y: boarScene.sledY + 20 }); // v2.0.28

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
      } else if (item.kind === 'boarScene') {
        drawBoarSceneSled();
      } else if (item.kind === 'player') {
        const pounceArc = player.pounceTimer > 0 ? 1 - (player.pounceTimer / player.pounceDur) : 0;
        const bouncing = !!player.bounceCoverId;
        if (bouncing && player.pounceTimer <= 0) {
          // v2.0.59: cushion dent under his feet while he sits/bounces
          ctx.save();
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.beginPath();
          ctx.ellipse(player.x, player.y + 20, 24 + player.bounceSquash * 7, 8 + player.bounceSquash * 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        const idleBob = bouncing && player.pounceTimer <= 0
          ? Math.abs(Math.sin(elapsed * 5.2)) * 2.2 : 0;
        global.Characters.drawCharacterSprite(ctx, 'nathaniel', player.x, player.y - idleBob, {
          facing: player.facing,
          walkPhase: player.walkPhase,
          pouncing: player.pounceTimer > 0,
          pounceArc,
          jumpHeight: player.bounceHopKind ? 38 : 24, // v2.0.59
          squash: player.bounceSquash,
          time: elapsed,
        });
        global.Characters.drawNameTag(ctx, 'nathaniel', player.x, player.y - idleBob, null);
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
    if (adminPromptKind) {
      if (e.code === 'Enter' || e.code === 'KeyY') { e.preventDefault(); enterAlienTown(); }
      else if (e.code === 'Escape' || e.code === 'KeyN') { e.preventDefault(); if (btnAdminNo) btnAdminNo.click(); }
      return;
    }
    if (leaderboardOpen) { // v2.7.51 Esc / Enter / Space / F closes the board window
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyF') {
        e.preventDefault(); closeLeaderboard();
      }
      return;
    }
    if (shopOpen) { // v2.7.66 Esc closes the shop window
      if (e.code === 'Escape') { e.preventDefault(); closeShop(); }
      return;
    }
    // v2.7.57: OPTIONS swallows Esc (back, not resume); −/+ zoom
    // anywhere except while typing (admin password/money inputs).
    if (optionsOpen && e.code === 'Escape') { e.preventDefault(); closeOptions(); return; }
    const typing = document.activeElement && document.activeElement.tagName === 'INPUT' &&
      document.activeElement.type !== 'range';
    if (!typing && !miniGameActive &&
        (e.code === 'Equal' || e.code === 'NumpadAdd' || e.code === 'Minus' || e.code === 'NumpadSubtract')) {
      e.preventDefault();
      setUserZoom(userZoom + ((e.code === 'Equal' || e.code === 'NumpadAdd') ? 0.05 : -0.05));
      return;
    }
    if (alienTown.active && gameState === 'playing') {
      if (e.code === 'Space' || e.code === 'KeyF') e.preventDefault(); // held = machine gun
      else if (e.code === 'Escape') { e.preventDefault(); exitAlienTown('exit'); }
      return;
    }
    if (gameState === 'playing') {
      if (e.code === 'Space' || e.code === 'KeyE') {
        e.preventDefault();
        triggerPounce();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyH') {
        e.preventDefault();
        toggleCoverAction();
      } else if (e.code === 'KeyF' || e.code === 'KeyQ') {
        triggerContextualAction();
      } else if (e.code === 'KeyC' || e.code === 'KeyT') {
        if (yard.active) { yard.snowballAction(); } // v2.0.25: scoop/throw outside
        else player.tiptoeToggle = !player.tiptoeToggle;
        updateHudUI();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!miniGameActive) setScreen('paused'); // v2.0.26: Esc in a mini-game is its own exit (sled), no pause clash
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

  // ===== v2.7.58: pinch zoom (two fingers on the game) =====
  // The typical pinch: BOTH fingers land on the canvas (the
  // world itself), then spread to zoom in / squeeze to zoom
  // out, 60-140%, saved on release. Deliberately hard to trip
  // by accident: one finger never zooms, a thumb on the
  // joystick plus a thumb on a button never zooms (those are
  // not canvas touches), and the fingers must change their
  // distance by a real margin before the zoom engages — a
  // stray second touch or a small wobble changes nothing.
  // The second finger's tap is swallowed, so pinching over a
  // character does not also poke them. Works in the house,
  // the yard and the alien town; mini-games/menus keep theirs.
  const pinchPointers = new Map(); // pointerId -> {x, y}, canvas touches only
  let pinch = null; // {ids:[a,b], startDist, startZoom, engaged}
  let zoomPillTimer = 0;
  function showZoomPill() {
    if (!zoomPillEl) return;
    zoomPillEl.textContent = '🔍 ' + Math.round(userZoom * 100) + '%';
    zoomPillEl.classList.remove('hidden');
    clearTimeout(zoomPillTimer);
    zoomPillTimer = setTimeout(() => zoomPillEl.classList.add('hidden'), 900);
  }
  function pinchAllowed() {
    return gameState === 'playing' && !miniGameActive && !adminPromptKind &&
      !leaderboardOpen && !shopOpen && !optionsOpen && !boarScene;
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || !pinchAllowed()) return;
    pinchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinchPointers.size === 2 && !pinch) {
      const ids = [...pinchPointers.keys()];
      const a = pinchPointers.get(ids[0]), b = pinchPointers.get(ids[1]);
      pinch = { ids, startDist: Math.hypot(a.x - b.x, a.y - b.y),
        startZoom: userZoom, engaged: false };
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pinchPointers.has(e.pointerId)) return;
    pinchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pinch || !pinchAllowed()) return;
    const a = pinchPointers.get(pinch.ids[0]);
    const b = pinchPointers.get(pinch.ids[1]);
    if (!a || !b) return;
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (!pinch.engaged) {
      // Fingers landed almost on top of each other: wait until
      // they are a real pinch apart before anchoring, so the
      // ratio never explodes from a tiny starting distance.
      if (pinch.startDist < 36) {
        if (dist >= 36) { pinch.startDist = dist; pinch.startZoom = userZoom; }
        return;
      }
      // Dead zone: only a deliberate spread/squeeze engages.
      if (Math.abs(dist - pinch.startDist) < Math.max(12, pinch.startDist * 0.05)) return;
      pinch.engaged = true;
      pinch.startDist = dist; // re-anchor: no jump when it engages
      pinch.startZoom = userZoom;
      showZoomPill();
      e.preventDefault();
      return;
    }
    setUserZoom(pinch.startZoom * (dist / pinch.startDist), false, true);
    showZoomPill();
    e.preventDefault();
  });
  const endPinchPointer = (e) => {
    if (!pinchPointers.has(e.pointerId)) return;
    pinchPointers.delete(e.pointerId);
    if (pinch && pinch.ids.includes(e.pointerId)) {
      if (pinch.engaged) { setUserZoom(userZoom); showZoomPill(); } // snap 1% + save
      pinch = null;
    }
  };
  canvas.addEventListener('pointerup', endPinchPointer);
  canvas.addEventListener('pointercancel', endPinchPointer);
  // iOS Safari page-pinch never fights the game pinch.
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // Tap on the canvas: outdoors Kajtek/Shrek, the yard sled and
  // the downed boar; indoors an adult (v2.0.31: same as POUNCE),
  // the house animals and hiding spots.
  canvas.addEventListener('pointerdown', (e) => {
    if (gameState !== 'playing' || miniGameActive || boarScene) return;
    if (e.pointerType === 'touch' && pinchPointers.size > 1) return; // v2.7.58 second pinch finger never taps
    const rect = canvas.getBoundingClientRect();
    audio.unlock();
    if (alienTown.active) {
      // desktop mouse aim + hold to fire (touch uses FIRE button)
      if (e.pointerType === 'mouse') {
        const vc = alienTown.viewCam || { x: alienTown.p.x, y: alienTown.p.y, zoom: cam.zoom };
        alienAim.active = true;
        alienAim.pointerId = e.pointerId;
        alienAim.x = vc.x + (e.clientX - rect.left - view.w / 2) / vc.zoom;
        alienAim.y = vc.y + (e.clientY - rect.top - view.h / 2) / vc.zoom;
        e.preventDefault();
      }
      return;
    }
    if (adminPromptKind || leaderboardOpen || shopOpen) return;
    if (yard.active) {
      const WEST = global.WinterYard.WORLD_WEST || 0; // v2.7.66 village
      const raw = cameraCenter(yard.cam.x - WEST, yard.cam.y + 800,
        (global.WinterYard.WORLD_EAST || 1500) - WEST, 1900);
      const wx = raw.x + WEST + (e.clientX - rect.left - view.w / 2) / cam.zoom;
      const wy = (raw.y - 800) + (e.clientY - rect.top - view.h / 2) / cam.zoom;
      if (yard.tapAdminAt && yard.tapAdminAt(wx, wy)) { e.preventDefault(); updateHudUI(); return; } // v2.7.49 Kamil in person
      if (yard.tapLeaderboardAt && yard.tapLeaderboardAt(wx, wy)) { e.preventDefault(); updateHudUI(); return; } // v2.7.51 board
      if (yard.tapSledAt && yard.tapSledAt(wx, wy)) { e.preventDefault(); updateHudUI(); return; }
      if (yard.tapKamilAt && yard.tapKamilAt(wx, wy)) { e.preventDefault(); updateHudUI(); return; } // v2.0.43 hidden Kamil
      if (yard.tapNpcAt && yard.tapNpcAt(wx, wy)) { e.preventDefault(); updateHudUI(); return; } // v2.0.35 Remek / Oliwia / Lena
      if (yard.tapMachineAt && yard.tapMachineAt(wx, wy)) { e.preventDefault(); updateHudUI(); return; } // v2.7.66
      if (yard.tapVillagerAt && yard.tapVillagerAt(wx, wy)) { e.preventDefault(); updateHudUI(); return; } // v2.7.66
      if (yard.callDogAt && yard.callDogAt(wx, wy)) { e.preventDefault(); updateHudUI(); }
      return;
    }
    const centre = cameraCenter(cam.x, cam.y, global.GameMap.WORLD_W, global.GameMap.WORLD_H);
    const wx = centre.x + (e.clientX - rect.left - view.w / 2) / cam.zoom;
    const wy = centre.y + (e.clientY - rect.top - view.h / 2) / cam.zoom;
    // v2.7.78: a tap ON Sky/Wednesday is theirs even when an
    // adult's generous tap ellipse overlaps them (Babci by the
    // sofa used to swallow taps meant for Sky) — nearer centre
    // wins, unless the adult is in the euro action window.
    const petHit = housePets.petAt ? housePets.petAt(wx, wy) : null;
    const adultHit = adultAtPoint(wx, wy);
    const petFirst = petHit && (!adultHit ||
      (!pounceTargetForNpc(adultHit) &&
       petHit.dist < Math.hypot(wx - adultHit.x, wy - (adultHit.y - 10))));
    if (!petFirst && tapAdultAt(wx, wy)) { e.preventDefault(); updateHudUI(); return; }
    const petId = housePets.callAt(wx, wy, player);
    if (petId) { e.preventDefault(); callHousePet(petId); updateHudUI(); return; }
    const cover = coverAtPoint(wx, wy);
    if (cover) { e.preventDefault(); tapCover(cover); }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!alienTown.active || !alienAim.active || e.pointerId !== alienAim.pointerId) return;
    const rect = canvas.getBoundingClientRect();
    const vc = alienTown.viewCam || { x: alienTown.p.x, y: alienTown.p.y, zoom: cam.zoom };
    alienAim.x = vc.x + (e.clientX - rect.left - view.w / 2) / vc.zoom;
    alienAim.y = vc.y + (e.clientY - rect.top - view.h / 2) / vc.zoom;
  });
  const endAlienAim = (e) => {
    if (e.pointerId === alienAim.pointerId) { alienAim.active = false; alienAim.pointerId = null; }
  };
  canvas.addEventListener('pointerup', endAlienAim);
  canvas.addEventListener('pointercancel', endAlienAim);

  // v2.7.57: mouse wheel zooms the camera (desktop), same saved
  // 60-140% as OPTIONS. Mini-games keep their own canvas/wheel.
  canvas.addEventListener('wheel', (e) => {
    if (miniGameActive || adminPromptKind || leaderboardOpen || optionsOpen) return;
    if (gameState !== 'playing' && gameState !== 'menu') return;
    e.preventDefault();
    setUserZoom(userZoom + (e.deltaY < 0 ? 0.05 : -0.05));
  }, { passive: false });

  // v2.7.56: floating stick origin, the AAA way (Brawl Stars /
  // PUBG Mobile default / CoD Mobile floating mode). The drawn
  // stick rests in the bottom-left thumb arc, but the origin
  // centres under the thumb wherever it lands in the activation
  // zone (clamped near home and on-screen), the whole stick
  // visually shifts there while held, and if the thumb pushes
  // well past full deflection the origin follows it, so a small
  // hand never loses the stick mid-run. On release it glides
  // back home. Travel radius scales with the drawn base.
  let joyRadius = 38;
  let joyHomeX = 0, joyHomeY = 0, joyBaseR = 46;
  function joyClampOrigin(x, y) {
    const maxOff = 68;
    let ox = x - joyHomeX, oy = y - joyHomeY;
    const d = Math.hypot(ox, oy);
    if (d > maxOff) { ox = ox / d * maxOff; oy = oy / d * maxOff; }
    return {
      x: Math.max(joyBaseR + 4, Math.min(window.innerWidth - joyBaseR - 4, joyHomeX + ox)),
      y: Math.max(joyBaseR + 4, Math.min(window.innerHeight - joyBaseR - 4, joyHomeY + oy)),
    };
  }
  function joyPaintOrigin() {
    joystickZone.style.transform =
      `translate(${joy.originX - joyHomeX}px, ${joy.originY - joyHomeY}px)`;
  }
  joystickZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    // Home = centre of the drawn base at rest (transform cleared
    // first so a still-gliding stick measures true).
    joystickZone.classList.add('joy-live');
    joystickZone.style.transform = 'translate(0px, 0px)';
    const base = (joystickBase || joystickZone).getBoundingClientRect();
    joyHomeX = base.left + base.width / 2;
    joyHomeY = base.top + base.height / 2;
    joyBaseR = base.width / 2;
    const knobW = joystickKnob.getBoundingClientRect().width || 44;
    joyRadius = Math.max(30, joyBaseR - knobW / 2 + 8);
    const origin = joyClampOrigin(e.clientX, e.clientY);
    joy.active = true;
    joy.pointerId = e.pointerId;
    joy.originX = origin.x;
    joy.originY = origin.y;
    joyPaintOrigin();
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
    joystickZone.classList.remove('joy-live');
    joystickZone.style.transform = 'translate(0px, 0px)';
  }
  joystickZone.addEventListener('pointerup', endJoystick);
  joystickZone.addEventListener('pointercancel', endJoystick);

  function updateJoystick(cx, cy) {
    let dx = cx - joy.originX;
    let dy = cy - joy.originY;
    let dist = Math.hypot(dx, dy);
    // Dynamic follow: thumb far past full deflection drags the
    // origin along (keeping a margin), Brawl-Stars style.
    const followAt = joyRadius + 26;
    if (dist > followAt) {
      const excess = dist - followAt;
      const origin = joyClampOrigin(
        joy.originX + dx / dist * excess,
        joy.originY + dy / dist * excess);
      joy.originX = origin.x;
      joy.originY = origin.y;
      joyPaintOrigin();
      dx = cx - joy.originX;
      dy = cy - joy.originY;
      dist = Math.hypot(dx, dy);
    }
    const clamped = Math.min(joyRadius, dist);
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    joystickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
    const dead = Math.max(5, joyRadius * 0.14);
    joy.dx = dist > dead ? (kx / joyRadius) : 0;
    joy.dy = dist > dead ? (ky / joyRadius) : 0;
  }

  if (btnTiptoe) {
    btnTiptoe.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.unlock();
      if (!yard.active) player.tiptoeToggle = !player.tiptoeToggle; // v2.0.26: TIPTOE indoors only (hidden outside)
      updateHudUI();
    });
  }

  btnHide.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    // v2.0.26: this slot is SNOWBALL outdoors, HIDE indoors.
    if (yard.active) { audio.unlock(); yard.snowballAction(); updateHudUI(); }
    else toggleCoverAction();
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
      saveData.duration = selectedDuration; storeSave(); // v2.0.39
    });
  });

  // ===== v2.7.56 easter egg: admin money editor =====
  // 7 taps on the NATHANIEL title in the main menu -> password ->
  // money editor. The amount applies at game start (new game or
  // Continue); every bonus threshold at or below it is skipped,
  // so e.g. €140 starts clean with Santa's €150 still ahead and
  // no earlier bonus ambushing the player right after start.
  function applyAdminMoney(amount) {
    euros = amount;
    bonusIndex = MINIGAME_THRESHOLDS.filter((t) => t <= amount).length;
    nextBonusAt = bonusIndex < MINIGAME_THRESHOLDS.length
      ? MINIGAME_THRESHOLDS[bonusIndex] : Infinity;
    unlockedGoalIdx = GOALS.filter((goal) => goal.euros <= amount).length - 1;
  }
  function refreshAdminPending() {
    const el = document.getElementById('admin-pending');
    if (!el) return;
    if (adminPendingEuros == null) { el.classList.add('hidden'); el.textContent = ''; return; }
    const next = MINIGAME_THRESHOLDS.find((t) => t > adminPendingEuros);
    el.textContent = '🕵️ Admin: €' + adminPendingEuros + ' at start' +
      (next ? ' • next bonus €' + next : ' • all bonuses skipped');
    el.classList.remove('hidden');
  }
  (function initAdminEasterEgg() {
    const title = document.querySelector('#start-screen .game-title');
    const passBox = document.getElementById('admin-pass');
    const moneyBox = document.getElementById('admin-money');
    const passInput = document.getElementById('admin-pass-input');
    const passError = document.getElementById('admin-pass-error');
    const moneyInput = document.getElementById('admin-money-input');
    const moneyNote = document.getElementById('admin-money-note');
    if (!title || !passBox || !moneyBox) return;
    let taps = 0, tapTimer = 0;
    title.addEventListener('click', () => {
      taps += 1;
      title.classList.remove('admin-tap');
      void title.offsetWidth;
      title.classList.add('admin-tap');
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => { taps = 0; }, 3000);
      if (taps >= 7) {
        taps = 0;
        passError.classList.add('hidden');
        passInput.value = '';
        passBox.classList.remove('hidden');
        setTimeout(() => { try { passInput.focus(); } catch (e) { /* menu still usable */ } }, 60);
      }
    });
    const closePass = () => passBox.classList.add('hidden');
    const closeMoney = () => moneyBox.classList.add('hidden');
    const tryPassword = () => {
      if (passInput.value.trim().toLowerCase() === 'kamiliusz') {
        closePass();
        moneyInput.value = adminPendingEuros != null ? String(adminPendingEuros) : '';
        moneyBox.classList.remove('hidden');
        setTimeout(() => { try { moneyInput.focus(); moneyInput.select(); } catch (e) { /* ok */ } }, 60);
      } else {
        passError.classList.remove('hidden');
        passInput.value = '';
        try { passInput.focus(); } catch (e) { /* ok */ }
      }
    };
    document.getElementById('btn-admin-pass-ok').addEventListener('click', tryPassword);
    document.getElementById('btn-admin-pass-cancel').addEventListener('click', closePass);
    passInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryPassword(); });
    passBox.addEventListener('click', (e) => { if (e.target === passBox) closePass(); });
    const setMoney = () => {
      const raw = Math.floor(Number(moneyInput.value));
      if (!Number.isFinite(raw) || raw < 0) {
        moneyNote.textContent = 'Type an amount, e.g. 140 💶';
        return;
      }
      adminPendingEuros = Math.min(9999, raw);
      refreshAdminPending();
      closeMoney();
      showToast('🕵️ Admin: €' + adminPendingEuros + ' at start!');
    };
    document.getElementById('btn-admin-money-set').addEventListener('click', setMoney);
    document.getElementById('btn-admin-money-cancel').addEventListener('click', closeMoney);
    moneyInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') setMoney(); });
    moneyBox.addEventListener('click', (e) => { if (e.target === moneyBox) closeMoney(); });
  })();

  btnPlay.addEventListener('click', () => {
    audio.unlock();
    // v2.0.46: NEW GAME erases EVERYTHING (run, Kamils, sword,
    // record, hi-scores), so it asks once whenever anything is on
    // file — saved run or not (two-tap confirm, no blocking
    // dialog a 7-year-old cannot get out of). A truly fresh
    // PLAY NOW! starts on the first tap.
    if (hasProgressToErase() && Date.now() >= newGameArmUntil) {
      newGameArmUntil = Date.now() + 4000;
      refreshSaveUI();
      setTimeout(refreshSaveUI, 4100);
      return;
    }
    startNewGame();
  });

  if (btnContinue) btnContinue.addEventListener('click', () => {
    audio.unlock();
    newGameArmUntil = 0;
    if (restoreRun()) {
      if (adminPendingEuros != null) {
        applyAdminMoney(adminPendingEuros);
        adminPendingEuros = null;
        refreshAdminPending();
        updateHudUI();
        saveRun();
      }
      audio.startMusic();
    } else refreshSaveUI();
  });

  if (btnReloadPause) btnReloadPause.addEventListener('click', () => {
    audio.unlock();
    if (Date.now() >= reloadArmUntil) {
      reloadArmUntil = Date.now() + 4000;
      refreshSaveUI();
      setTimeout(refreshSaveUI, 4100);
      return;
    }
    wipeEverything();
    audio.startMusic();
  });

  btnMute.addEventListener('click', () => {
    audio.unlock();
    const m = audio.toggleMute();
    btnMute.textContent = m ? '🔇' : '🔊';
    saveData.muted = m; storeSave(); // v2.0.39
  });

  btnPause.addEventListener('click', () => {
    if (gameState === 'playing') setScreen('paused');
  });

  btnResume.addEventListener('click', () => {
    audio.unlock();
    setScreen('playing');
  });

  // v2.7.57 OPTIONS (camera zoom): gear in the main menu, button
  // in pause; the slider applies live behind the card and saves.
  if (btnOptionsMenu) btnOptionsMenu.addEventListener('click', () => { audio.unlock(); openOptions(); });
  if (btnOptionsPause) btnOptionsPause.addEventListener('click', () => { audio.unlock(); openOptions(); });
  if (btnOptionsBack) btnOptionsBack.addEventListener('click', () => { audio.unlock(); closeOptions(); });
  if (optionsScreen) optionsScreen.addEventListener('click', (e) => {
    if (e.target === optionsScreen) closeOptions();
  });
  if (zoomSlider) zoomSlider.addEventListener('input', () => setUserZoom(Number(zoomSlider.value) / 100));
  if (btnZoomIn) btnZoomIn.addEventListener('click', () => setUserZoom(userZoom + 0.05));
  if (btnZoomOut) btnZoomOut.addEventListener('click', () => setUserZoom(userZoom - 0.05));
  document.querySelectorAll('.zoom-preset-btn[data-zoom]').forEach((b) =>
    b.addEventListener('click', () => setUserZoom(Number(b.getAttribute('data-zoom')) / 100)));
  syncZoomUI();
  // v2.7.81 music volume: slider + steppers + presets, live.
  // The tap that opens OPTIONS already unlocked audio, so the
  // menu/pause music follows the slider as it moves.
  if (musicSlider) musicSlider.addEventListener('input', () => {
    audio.unlock();
    setMusicVolume(Number(musicSlider.value) / 100);
  });
  if (btnMusicUp) btnMusicUp.addEventListener('click', () => { audio.unlock(); setMusicVolume(musicVolume + 0.1); });
  if (btnMusicDown) btnMusicDown.addEventListener('click', () => { audio.unlock(); setMusicVolume(musicVolume - 0.1); });
  document.querySelectorAll('.music-preset-btn').forEach((b) =>
    b.addEventListener('click', () => { audio.unlock(); setMusicVolume(Number(b.getAttribute('data-music')) / 100); }));
  syncMusicUI();

  btnRestartPause.addEventListener('click', () => {
    audio.unlock();
    // v2.0.46: RESTART ROUND is start-over too — same hard reset
    // as NEW GAME (Kamils 0/10, €0, record/hi-scores gone), so it
    // asks once first; a stray tap in pause erases nothing.
    if (Date.now() >= restartArmUntil) {
      restartArmUntil = Date.now() + 4000;
      refreshSaveUI();
      setTimeout(refreshSaveUI, 4100);
      return;
    }
    wipeProgress({ keepSettings: true });
    resetRound();
    setScreen('playing');
    audio.startMusic();
    showToast('✨ New game! 🕵️ Hidden Kamils: 0/10');
    saveRun(); // fresh save replaces the old one at once
    refreshBestLines();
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
    audio.unlock();
    audio.startMusic(); // v2.0.31: menu music keeps playing in the menu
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
    document.body.classList.toggle('fs-mode', fs); // v2.0.25: lifts bottom controls 12px in fullscreen (v2.7.56, was 56px)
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
    // v2.0.46: PLAY AGAIN is a new game from zero too (Kamils
    // 0/10, sword back on the snow, hi-scores gone) — only the
    // record + last result he just earned on this screen stay.
    wipeProgress({ keepSettings: true, keepRecord: true });
    resetRound();
    setScreen('playing');
    audio.startMusic();
    showToast('✨ New game! 🕵️ Hidden Kamils: 0/10');
    saveRun();
    refreshBestLines();
  });

  btnMenuEnd.addEventListener('click', () => {
    audio.unlock();
    audio.startMusic(); // v2.0.31: menu music keeps playing in the menu
    setScreen('menu');
  });

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  npcs = createNpcs();
  // v2.0.39: restore saved round length / mute / best score.
  // v2.0.41: ENDLESS is the default — a one-time migration puts
  // everyone on endless (the old 5 MIN was only ever the old
  // default); any duration picked after this is saved and kept.
  if (!saveData.endlessDefaultV41) {
    saveData.endlessDefaultV41 = true;
    saveData.duration = 0;
    storeSave();
  }
  selectedDuration = typeof saveData.duration === 'number' ? saveData.duration : 0;
  document.querySelectorAll('.dur-btn').forEach((b) =>
    b.classList.toggle('active', Number(b.getAttribute('data-seconds')) === selectedDuration));
  if (saveData.muted && audio.setMuted) { audio.setMuted(true); btnMute.textContent = '🔇'; }
  refreshBestLines(); // v2.0.45: also shows CONTINUE when a saved game exists
  // v2.0.45 autosave: every 1.2 s in play/pause (mini-games too,
  // update() early-returns there), and whenever the page is hidden
  // or closed — closing the game never loses the exact state.
  // v2.7.89: 2.5 s, not 1.2 s — serialising the whole world +
  // a synchronous localStorage write is a main-thread hitch;
  // hiding/closing the page still saves instantly below.
  setInterval(() => { if (gameState === 'playing' || gameState === 'paused') saveRun(); }, 2500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveRun(); });
  global.addEventListener('pagehide', () => saveRun());
  global.addEventListener('beforeunload', () => saveRun());

  let lastTs = performance.now();
  function frame(ts) {
    perfTick(ts - lastTs);
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // v2.0.31: tell the preloader the game is ready, which enables
  // TAP TO START. If the player already tapped through the long
  // fallback before we got here, honour that tap and start music.
  global.__NATHANIEL_GAME_READY__ = true;
  if (global.__NATHANIEL_PRELOADER_STARTED__) startMenuMusicFromPreloader();
  global.dispatchEvent(new Event('nathaniel:game-ready'));

  // Clean QA & Audit Hook
  global.__NATHANIEL_DEBUG__ = {
    yard: () => yard,
    getPerfState: () => ({ dprCap: perfState.dprCap, dpr: view.dpr,
      emaMs: Number(perfState.emaMs.toFixed(2)), changes: perfState.changes,
      slowWins: perfState.slowWins, fastWins: perfState.fastWins, winN: perfState.winN,
      perfMode: document.body.classList.contains('perf-mode'),
      canvas: [canvas.width, canvas.height] }), // v2.7.89 QA
    alien: () => alienTown, // v2.7.49 QA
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
      unlocked: !!audio.unlocked,
      musicPlaying: !!audio.musicPlaying,
      musicStep: audio.stepIndex || 0,
      ctxState: audio.ctx ? audio.ctx.state : null,
      musicGain: audio.musicGain ? Number(audio.musicGain.gain.value.toFixed(3)) : null,
      masterGain: audio.masterGain ? Number(audio.masterGain.gain.value.toFixed(3)) : null,
      muted: !!audio.muted,
      activeVoiceKey: audio.activeVoiceKey,
      lastAnimalSound: audio.lastAnimalSound || null,
      barkBufferLoaded: !!audio.barkBuffer, // v2.0.13: real bark MP3 decoded
      voiceMix: audio.getVoiceMix ? audio.getVoiceMix() : [],
      music: audio.musicState ? audio.musicState() : null, // v2.7.79 zones + menu gate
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
      if (MINIGAME_CYCLE.includes(id)) {
        openBonusGame(id, milestone || MINIGAME_THRESHOLDS[MINIGAME_CYCLE.indexOf(id)], false);
      } else {
        miniGameActive = true;
        if (id === 'sled_run') miniGames.sledKamilUnlocked = kamilCountNow() >= 10; // v2.7.59 QA
        miniGames.open(id, milestone);
      }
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
      nextGame: bonusIndex < MINIGAME_CYCLE.length ? MINIGAME_CYCLE[bonusIndex] : null,
      skippedBonuses: skippedBonuses.map((b) => ({ ...b })), // v2.7.59
      pendingBonus: pendingBonus ? { ...pendingBonus } : null,
      currentBonus: currentBonus ? { ...currentBonus } : null,
      miniGameActive }),
    openSkippedBonusNow: (id) => openSkippedBonus(id), // v2.7.59 QA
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
    // v2.0.59 QA: sofa/armchair bouncing state + drivers
    getBounceState: () => ({
      coverId: player.bounceCoverId,
      hops: player.bounceHops,
      hopKind: player.bounceHopKind,
      lineCooldown: Number((player.bounceLineCooldown || 0).toFixed(2)), // v2.0.62
      bubbleTimer: Number(player.bubbleTimer.toFixed(2)),
      touching: (() => { const c = touchingBounceCover(); return c ? c.id : null; })(),
      x: Math.round(player.x), y: Math.round(player.y),
      bubble: player.bubbleText,
      pounceLabel: pounceLabelEl ? pounceLabelEl.textContent : null,
    }),
    bounceStepNow: (dx, dy) => bounceStep(dx, dy),
    jumpOffBounceNow: () => jumpOffBounceAny(),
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
    // v2.0.31 QA: tap-on-adult rule checks + world->screen for taps
    getPounceTargetFor: (id) => {
      const t = pounceTargetForNpc(npcs.find((n) => n.id === id));
      return t ? { npcId: t.npc.id, mode: t.mode } : null;
    },
    tapAdultAt: (wx, wy) => tapAdultAt(wx, wy),
    // v2.0.38 QA: purple button by an indoor adult + tap hint
    getNearAdultButton: () => {
      const a = nearAdultForButton();
      return a ? { npcId: a.npc.id, window: a.window, mode: a.mode } : null;
    },
    getPrankButtonState: () => {
      updateHudUI();
      return {
        visible: !!(btnPrank && !btnPrank.classList.contains('hidden-prank')),
        icon: prankIconEl ? prankIconEl.textContent : null,
        text: prankTextEl ? prankTextEl.textContent : null,
      };
    },
    getLastAdultTapHint: () => lastAdultTapHint,
    adultAtPoint: (wx, wy) => { const n = adultAtPoint(wx, wy); return n ? n.id : null; },
    getNpcScreenPos: (id) => {
      const n = npcs.find((it) => it.id === id);
      if (!n) return null;
      const centre = cameraCenter(cam.x, cam.y, global.GameMap.WORLD_W, global.GameMap.WORLD_H);
      return {
        x: Math.round((n.x - centre.x) * cam.zoom + view.w / 2),
        y: Math.round((n.y - centre.y) * cam.zoom + view.h / 2),
        wx: Math.round(n.x), wy: Math.round(n.y), zoom: cam.zoom,
      };
    },
    triggerKurdeNow: (id) => {
      const n = npcs.find((it) => it.id === id);
      if (n) triggerKurdeEvent(n, 0);
    },
    getPlayerPos: () => ({ x: Math.round(player.x), y: Math.round(player.y), bubble: player.bubbleText, pounceTimer: Number(player.pounceTimer.toFixed(2)) }),
    // v2.0.31 QA: sled/egg joystick state + voice clip playback
    getSledMiniState: () => miniGames.sledState(),
    miniGames: () => miniGames, // v2.7.59 QA sled race drivers
    setSledKamilUnlockedNow: (on) => { miniGames.sledKamilUnlocked = !!on; return miniGames.sledKamilUnlocked; }, // v2.7.59 QA
    getEggMiniState: () => miniGames.eggCatchState(),
    playVoiceNow: (key) => audio.playVoice(key, { priority: true, recordedOnly: true }),
    openTvNow: () => openTvMiniGame(),
    moveBrickLane: (d) => miniGames.moveBrickLane(d),
    getBrickState: () => ({ id: miniGames.currentId, phase: miniGames.phase, lane: miniGames.brickLane, score: miniGames.score }),
    // v2.7.56 QA: joystick ergonomics — drawn base/button rects,
    // floating origin vs home, live vector (screenshot rounds
    // measure corner insets from this on phone/tablet sizes)
    getJoystickState: () => {
      const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect();
        return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height),
          cx: Math.round(b.x + b.width / 2), cy: Math.round(b.y + b.height / 2) }; };
      return {
        viewport: { w: window.innerWidth, h: window.innerHeight },
        base: r(joystickBase), zone: r(joystickZone),
        pounce: r(btnPounce), hide: r(btnHide), tiptoe: r(btnTiptoe),
        alienFire: r(btnAlienFire),
        active: joy.active, dx: Number(joy.dx.toFixed(2)), dy: Number(joy.dy.toFixed(2)),
        doorGuard, yardActive: yard.active, // v2.7.90 QA door crossing
        origin: { x: Math.round(joy.originX), y: Math.round(joy.originY) },
        home: { x: Math.round(joyHomeX), y: Math.round(joyHomeY) },
        radius: Math.round(joyRadius),
        fsMode: document.body.classList.contains('fs-mode'),
      };
    },
    // v2.0.26 QA: action-button slots indoors vs outdoors
    getActionButtonsState: () => { updateHudUI(); return {
      yardActive: yard.active,
      tiptoeVisible: !!(btnTiptoe && !btnTiptoe.classList.contains('hidden')),
      tiptoeLabel: tiptoeLabelEl ? tiptoeLabelEl.textContent : null,
      slotLabel: hideLabelEl.textContent, slotSub: hideSubEl.textContent,
      slotEmoji: hideEmojiEl.textContent,
      slotDisabled: btnHide.disabled,
      slotSnowballMode: btnHide.classList.contains('snowball-mode'),
      slotLocked: btnHide.classList.contains('locked'),
      snowball: yard.snowballState ? yard.snowballState() : null,
    }; },
    snowballNow: () => { const ok = yard.active ? yard.snowballAction() : false; updateHudUI(); return ok; },
    // v2.0.26 QA: Cioci visit clock / force a visit now
    getCiociVisitState: () => ({ timer: Number(ciociVisitTimer.toFixed(1)),
      active: ciociVisitActive, yardCioci: yard.qaState ? yard.qaState().cioci : null,
      // v2.7.79 one Cioci at a time
      indoor: (() => { const n = ciociIndoorNpc(); return n ? {
        awayOutdoors: !!n.awayOutdoors, x: Math.round(n.x), y: Math.round(n.y),
        bubble: n.bubbleText } : null; })(),
      outdoor: yard.cioci ? { x: Math.round(yard.cioci.x), y: Math.round(yard.cioci.y),
        phase: yard.cioci.phase } : null }),
    ciociVisitNow: () => {
      if (!yard.active) return false;
      ciociVisitTimer = 0;
      if (!ciociVisitActive && yard.startCiociVisit && yard.startCiociVisit()) ciociVisitActive = true;
      return ciociVisitActive;
    },
    // v2.0.26 QA: tap-to-call a dog by name (same path as canvas tap)
    callDogNow: (name) => {
      const d = (yard.dogs || []).find((x) => x.name === name);
      if (!d || !yard.callDogAt) return null;
      const called = yard.callDogAt(d.x, d.y - 8);
      return called ? { name: called.name, state: called.state, callT: called.callT } : null;
    },
    getSledState: () => (miniGames.sledState ? miniGames.sledState() : null), // v2.0.25 QA
    sledInput: (cmd) => { if (miniGames.sledInput) miniGames.sledInput(cmd); },
    getEurosNow: () => euros,
    setEurosNow: (n) => { euros = n; updateHudUI(); return euros; }, // v2.7.56 QA: goal-bar hide check
    setBonusStateNow: (idx, at) => { bonusIndex = idx; nextBonusAt = at; return { bonusIndex, nextBonusAt }; },
    checkBonusNow: () => { checkMiniGameUnlocks(); return { bonusIndex, nextBonusAt }; },
    getAdminState: () => ({ pending: adminPendingEuros, euros, bonusIndex,
      nextBonusAt: nextBonusAt === Infinity ? 'Infinity' : nextBonusAt }),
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
      player.bounceCoverId = null; player.bounceHopKind = null; player.pounceTimer = 0; // v2.0.59
      player.x = x;
      player.y = y;
      player.facing = facing;
      cam.x = x;
      cam.y = y;
    },
    hideBehind: (coverId) => {
      const cov = global.GameMap.getCoverById(coverId);
      if (cov) {
        player.bounceCoverId = null; player.bounceHopKind = null; player.pounceTimer = 0; // v2.0.59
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
      // v2.7.57 fixed proportions: visible world + zoom parts
      baseZoom: view.baseZoom, userZoom, uiScale: view.uiScale,
      visibleWorld: { w: Math.round(view.w / cam.zoom), h: Math.round(view.h / cam.zoom),
        short: Math.round(Math.min(view.w, view.h) / cam.zoom) },
    }),
    // v2.7.57 QA: zoom options state + drivers
    getZoomState: () => ({
      userZoom, pct: Math.round(userZoom * 100), baseZoom: view.baseZoom,
      camZoom: cam.zoom, uiScale: view.uiScale, optionsOpen,
      optionsVisible: !!(optionsScreen && !optionsScreen.classList.contains('hidden')),
      sliderValue: zoomSlider ? Number(zoomSlider.value) : null,
      valueText: zoomValueEl ? zoomValueEl.textContent : null,
      pauseValueText: pauseZoomValueEl ? pauseZoomValueEl.textContent : null,
      savedZoom: (typeof saveData.zoom === 'number') ? saveData.zoom : null,
      viewport: { w: window.innerWidth, h: window.innerHeight },
      visibleShort: Math.round(Math.min(view.w, view.h) / cam.zoom),
      zoomMin: ZOOM_MIN, zoomMax: ZOOM_MAX, viewShort: VIEW_SHORT,
      pinchEngaged: !!(pinch && pinch.engaged), pinchPointers: pinchPointers.size,
      zoomPillText: zoomPillEl ? zoomPillEl.textContent : null,
      zoomPillVisible: !!(zoomPillEl && !zoomPillEl.classList.contains('hidden')),
      menuVersion: (document.querySelector('#start-screen .festive-ribbon') || {}).textContent || null,
    }),
    setZoomNow: (pct) => setUserZoom(pct / 100),
    // v2.7.81 QA: music volume options state + drivers
    getMusicState: () => ({
      musicVolume, pct: Math.round(musicVolume * 100),
      sliderValue: musicSlider ? Number(musicSlider.value) : null,
      valueText: musicValueEl ? musicValueEl.textContent : null,
      pauseValueText: pauseMusicValueEl ? pauseMusicValueEl.textContent : null,
      savedMusicVolume: (typeof saveData.musicVolume === 'number') ? saveData.musicVolume : null,
      audioVolume: audio.musicVolume,
      musicGain: audio.musicGain ? Number(audio.musicGain.gain.value.toFixed(3)) : null,
      baseGain: audio.musicBaseGain,
      optionsVisible: !!(optionsScreen && !optionsScreen.classList.contains('hidden')),
      presetActive: (() => { const b = document.querySelector('.music-preset-btn.active');
        return b ? Number(b.getAttribute('data-music')) : null; })(),
    }),
    setMusicVolumeNow: (pct) => setMusicVolume(pct / 100),
    openOptionsNow: () => { openOptions(); return optionsOpen; },
    closeOptionsNow: () => { closeOptions(); return optionsOpen; },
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
      const WEST = global.WinterYard.WORLD_WEST || 0; // v2.7.66 village
      const raw = cameraCenter(yard.cam.x - WEST, yard.cam.y + 800,
        (global.WinterYard.WORLD_EAST || 1500) - WEST, 1900);
      const centre = { x: raw.x + WEST, y: raw.y - 800 };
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
        village: yard.villageState ? yard.villageState() : null, // v2.7.66 QA
        shopOpen: !!shopOpen,
        dogs: (yard.dogs || []).map((d) => ({ name: d.name, x: Math.round(d.x), y: Math.round(d.y), dir: d.dir, state: d.state, bubbleT: Number((d.bubbleT || 0).toFixed(2)), barkCd: Number((d.barkCd || 0).toFixed(2)) })),
        p: yard.p ? { x: Math.round(yard.p.x), y: Math.round(yard.p.y) } : null,
        cam: { x: Math.round(yard.cam.x), y: Math.round(yard.cam.y) },
        screen: yard.p ? toScreen(yard.p.x, yard.p.y) : null,
        board: {
          left: toScreen(0, -800).x, top: toScreen(0, -800).y,
          right: toScreen(global.WinterYard.WORLD_EAST || 1500, 1100).x, bottom: toScreen(1500, 1100).y,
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
    // v2.0.28 QA: new voices, pet calls, tap-to-hide, boar sled scene
    getVoiceKeys28: () => (audio.voiceKeys ? audio.voiceKeys() : []),
    // v2.0.49 QA: last spoken Nathaniel bubble (indoor + yard)
    getNathVoice49: () => ({ indoor: lastNathVoice, yard: yard.lastSayVoice || null,
      bubble: player.bubbleText, yardBubble: yard.bubble || '' }),
    callPetNow: (id) => {
      const pts = { sky: [housePets.sky.x, housePets.sky.y], wed: [housePets.wed.x, housePets.wed.y],
        eve: [96, 946], fish: [1125, 883] };
      const pt = pts[id]; if (!pt) return null;
      const hit = housePets.callAt(pt[0], pt[1], player);
      if (hit) callHousePet(hit);
      return { hit, call: housePets.callState ? housePets.callState() : null,
        bubble: player.bubbleText, lastVoice: audio.lastVoiceKey || null };
    },
    getPetCallState: () => (housePets.callState ? housePets.callState() : null),
    tapCoverNow: (coverId) => {
      const cov = global.GameMap.getCoverById(coverId);
      if (!cov) return null;
      const ok = tapCover(cov);
      return { ok, autoHide: autoHide ? { coverId: autoHide.coverId, pathLen: autoHide.path.length } : null,
        hidingCoverId: player.hidingCoverId, bubble: player.bubbleText,
        seenBy: getPlayerSpottedBy() ? getPlayerSpottedBy().id : null };
    },
    getAutoHideState: () => ({ autoHide: autoHide ? { coverId: autoHide.coverId,
      pathLen: autoHide.path.length, t: Number(autoHide.t.toFixed(2)) } : null,
      hidingCoverId: player.hidingCoverId, tiptoe: !!player.isTiptoe,
      x: Math.round(player.x), y: Math.round(player.y), bubble: player.bubbleText }),
    getBoarSceneState: () => ({ active: !!boarScene,
      t: boarScene ? Number(boarScene.t.toFixed(2)) : null,
      step: boarScene ? boarScene.step : null, paid: boarScene ? !!boarScene.paid : null,
      waitingKey: boarScene ? boarScene.waitingKey : null,
      daddy: (() => { const d = npcs.find((n) => n.id === 'daddy');
        return d ? { x: Math.round(d.x), y: Math.round(d.y), bubble: d.bubbleText } : null; })(),
      player: { x: Math.round(player.x), y: Math.round(player.y) },
      voiceMix: audio.getVoiceMix ? audio.getVoiceMix() : [],
      euros, daddyEarned: earningsByNpc.daddy,
      sledQuest: yard.sledQuestState ? yard.sledQuestState() : null }),
    tapSledNow: () => {
      if (!yard.yardSled) return null;
      const hit = yard.tapSledAt(yard.yardSled.x, yard.yardSled.y);
      return { hit, sledQuest: yard.sledQuestState() };
    },
    defeatBoarNow: (i) => {
      const b = (yard.boars || [])[i || 0];
      if (!b) return null;
      yard._defeat(b, '+1 BOAR!');
      return { down: !!b.down, alive: b.alive, sledQuest: yard.sledQuestState() };
    },
    // v2.0.29 QA: spatial sound samples, boar side pose, sled
    // rotation/on-top, sword+snowball with sled, coop + egg game
    get29State: () => ({
      yard16: yard.qaState ? (() => { const q = yard.qaState();
        return { spatial: q.spatial, boars29: q.boars29, coop29: q.coop29,
          insideCoop: q.insideCoop, sledQuest: q.sledQuest }; })() : null,
      euros, miniGameActive,
    }),
    spatialAt29: (x, y, maxDist) => yard.spatialAt(x, y, maxDist),
    throwSnowball29: (sx, sy) => { yard._throwSnowball(sx, sy, sx + 120, sy, 'kid');
      return yard.lastSpatialSound || null; },
    startBoarSceneNow: () => startBoarScene(),
    stepBoarScene: (dt) => { if (boarScene) updateBoarScene(dt || 0.1); return boarScene ? boarScene.step : null; },
    miniGames29: () => miniGames,
    startEggGame29: () => yard.startEggCatch ? yard.startEggCatch() : false,
    eggCatch29: () => ({ carried: eggsCarried, basket: eggsInBasket(),
      yardCarried: yard.eggsCarried || 0, cooldown: Math.round(eggCooldown),
      mg: miniGames.eggCatchState ? miniGames.eggCatchState() : null,
      pillVisible: !!(eggPillEl && !eggPillEl.classList.contains('hidden')),
      pillText: eggPillEl ? eggPillEl.textContent : null,
      pillRect: eggPillEl ? (() => { const r = eggPillEl.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })() : null,
      babciDist: (() => { const b = npcs.find((n) => n.id === 'babci');
        return b ? Math.round(Math.hypot(b.x - player.x, b.y - player.y)) : null; })() }),
    // v2.0.33 QA: egg delivery + live room voices
    deliverEggsNow: () => tryDeliverEggs(),
    setEggsCarriedNow: (n) => { eggsCarried = n; yard.eggsCarried = n; updateHudUI(); return eggsInBasket(); },
    speakNpcNow: (id, key) => speakNpc(npcs.find((n) => n.id === id), key, true, true),
    // v2.0.35 QA: Uncle Remek + hopscotch girls
    get35State: () => ({ npc35: yard.npcState35 ? yard.npcState35() : null,
      euros, voiceMix: audio.getVoiceMix ? audio.getVoiceMix() : [],
      lastVoice: audio.lastVoiceKey || null }),
    tapNpcNow: (x, y) => yard.tapNpcAt ? yard.tapNpcAt(x, y) : false,
    slashNow: () => yard.doSlash ? yard.doSlash() : false,
    giveSwordNow: () => { yard.hasSword = true; yard.rememberedSword = true;
      if (yard.sword) yard.sword.onGround = false;
      saveData.hasSword = true; storeSave(); return yard.hasSword; },
    finishRoundNow: () => {
      timeLeft = 0;
      finishRound();
    },
    // v2.0.39 QA: persistence, Mr Fix-It, storage, scoreboard
    get39State: () => ({ fixit: yard.fixitState ? yard.fixitState() : null,
      damage: yard.damageState ? yard.damageState() : null,
      npcPos: npcs.map((n) => ({ id: n.id, x: Math.round(n.x), y: Math.round(n.y) })),
      save: JSON.parse(JSON.stringify(saveData)), lastResult,
      yardActive: yard.active, euros }),
    fixitNow: (dt) => { yard.updateFixit(dt || 1); return yard.fixitState(); },
    scoreboardNow: () => { const cv = makeScoreboardCanvas();
      return { w: cv.width, h: cv.height, dataUrl: cv.toDataURL('image/png') }; },
    // v2.0.45 QA: full save system
    getSaveState: () => {
      let keys = [];
      try { for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); } catch (e) {}
      return {
        hasRun: hasSavedRun(),
        runEuros: hasSavedRun() ? saveData.run.euros : null,
        runYardActive: hasSavedRun() ? !!saveData.run.yardActive : null,
        runSavedAt: hasSavedRun() ? saveData.run.savedAt : null,
        runBytes: hasSavedRun() ? JSON.stringify(saveData.run).length : 0,
        continueVisible: !!(btnContinue && !btnContinue.classList.contains('hidden')),
        continueSub: continueSubEl ? continueSubEl.textContent : null,
        playLabel: playLabelEl ? playLabelEl.textContent : null,
        menuBest: (document.getElementById('menu-best') || {}).textContent || '',
        pauseProgress: (document.getElementById('pause-progress') || {}).textContent || '',
        kamils: kamilCountNow(), euros, gameState,
        storageKeys: keys,
        saveKeys: Object.keys(saveData),
      };
    },
    saveNow: () => saveRun(),
    continueNow: () => restoreRun(),
    newGameNow: () => { startNewGame(); return true; },
    reloadNow: () => { wipeEverything(); return true; },
    // v2.0.46 QA: hard-reset audit + menu fit on phone sizes
    get46State: () => {
      let keys = [], stored = null;
      try {
        for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
        stored = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      } catch (e) {}
      const menu = document.getElementById('start-screen');
      const credits = menu ? menu.querySelector('.credits-line') : null;
      const cr = credits ? credits.getBoundingClientRect() : null;
      return {
        gameState, euros, kamils: kamilCountNow(),
        kamilIds: yard.kamilFoundIds ? [...yard.kamilFoundIds] : [],
        yardKamilsFound: yard.kamils ? yard.kamils.filter((k) => k.found).length : null,
        hasSword: !!yard.hasSword, rememberedSword: !!yard.rememberedSword,
        swordOnGround: yard.sword ? !!yard.sword.onGround : null,
        best: saveData.best || null, lastResult: !!lastResult,
        kamilReward: !!saveData.kamilReward,
        hasRun: hasSavedRun(),
        runEuros: hasSavedRun() ? saveData.run.euros : null,
        runKamils: hasSavedRun() ? (saveData.run.kamils || []).length : null,
        saveKeys: Object.keys(saveData), storageKeys: keys,
        storedKeys: stored ? Object.keys(stored) : null,
        storedKamils: stored && Array.isArray(stored.kamils) ? stored.kamils.length : null,
        selectedDuration, muted: !!saveData.muted,
        playLabel: playLabelEl ? playLabelEl.textContent : null,
        continueVisible: !!(btnContinue && !btnContinue.classList.contains('hidden')),
        menuBest: (document.getElementById('menu-best') || {}).textContent || '',
        pauseProgress: (document.getElementById('pause-progress') || {}).textContent || '',
        menuScrollH: menu ? menu.scrollHeight : null,
        menuClientH: menu ? menu.clientHeight : null,
        creditsBottom: cr ? Math.round(cr.bottom) : null,
        viewportH: window.innerHeight, viewportW: window.innerWidth,
      };
    },
    // v2.7.49 QA: Kamil invitation + alien town
    getAlienState: () => ({
      prompt: adminPromptKind,
      promptVisible: !!(adminPromptEl && !adminPromptEl.classList.contains('hidden')),
      promptText: adminQuestionEl ? adminQuestionEl.textContent : null,
      admin: yard.adminState ? yard.adminState() : null,
      alien: alienTown.state(),
      euros, gameState, yardActive: yard.active,
      alienHudVisible: !!(alienHudEl && !alienHudEl.classList.contains('hidden')),
      fireVisible: !!(btnAlienFire && !btnAlienFire.classList.contains('hidden')),
      normalHudVisible: !hudEl.classList.contains('hidden'),
      actionButtonsVisible: (() => {
        const el = document.querySelector('.action-buttons');
        return !!el && getComputedStyle(el).display !== 'none';
      })(),
      alienWins: saveData.alienWins || 0,
      alienKillsTotal: saveData.alienKillsTotal || 0,
      alienHealth: alienTown.health, alienGoal: alienTown.goal,
      alienHudText: alienHudEl ? alienHudEl.textContent.replace(/\s+/g, ' ').trim() : null,
      frontDoorInside: global.GameMap.FRONT_DOOR || null,
      frontDoorOutside: yard.doorState ? yard.doorState().frontDoor : null,
      menuVersion: (document.querySelector('#start-screen .festive-ribbon') || {}).textContent || null,
    }),
    talkToKamilNow: () => yard.talkToAdmin ? yard.talkToAdmin() : false,
    // v2.7.51 QA: leaderboard board + window + credits links
    getLeaderboardState: () => ({
      open: leaderboardOpen,
      visible: !!(leaderboardEl && !leaderboardEl.classList.contains('hidden')),
      board: yard.leaderboardState ? yard.leaderboardState() : null,
      action: yard.active && yard.getAction ? yard.getAction() : null,
      statsText: lbStatsEl ? lbStatsEl.textContent : null,
      bonusButtons: bonusPopupListEl ? [...bonusPopupListEl.querySelectorAll('.bonus-popup-btn')]
        .map((b) => ({ id: b.dataset.bonusId, state: b.dataset.bonusState,
          disabled: !!b.disabled, text: b.textContent })) : [],
      bonusesButton: btnLbBonuses ? btnLbBonuses.textContent : null,
      bonusPopupOpen: !!(bonusPopupEl && !bonusPopupEl.classList.contains('hidden')), // v2.7.59
      skippedBonuses: skippedBonuses.map((b) => ({ ...b })),
      creditsText: leaderboardEl ? leaderboardEl.textContent.replace(/\s+/g, ' ').trim() : null,
      links: leaderboardEl ? [...leaderboardEl.querySelectorAll('a')].map((a) => a.getAttribute('href')) : [],
      euros, gameState, yardActive: yard.active, selectedDuration,
      menuVersion: (document.querySelector('#start-screen .festive-ribbon') || {}).textContent || null,
    }),
    openLeaderboardNow: () => openLeaderboard(),
    openBonusPopupNow: () => openBonusPopup(), // v2.7.61
    closeBonusPopupNow: () => closeBonusPopup(),
    closeLeaderboardNow: () => closeLeaderboard(),
    adminAnswerNow: (yes) => {
      if (yes) return enterAlienTown();
      if (btnAdminNo) { btnAdminNo.click(); return true; }
      return false;
    },
    enterAlienNow: () => enterAlienTown(),
    exitAlienNow: () => exitAlienTown('exit'),
    alienSpawnNow: (n) => alienTown.forceSpawn(n || 1),
    alienFireNow: (on) => { alienFireHeld = !!on; return alienFireHeld; },
    alienStepNow: (seconds, input) => {
      const steps = Math.max(1, Math.round((seconds || 1) * 60));
      for (let i = 0; i < steps; i++) alienTown.update(1 / 60, input || {});
      updateAlienHud();
      return alienTown.state();
    },
    alienKillNow: (n) => {
      let made = 0;
      for (let i = 0; i < (n || 1); i++) {
        if (!alienTown.aliens.length) alienTown.forceSpawn(4);
        const a = alienTown.aliens[0];
        if (!a) break;
        a.hp = 0;
        alienTown._killAlien(a);
        alienTown.aliens = alienTown.aliens.filter((x) => x.hp > 0);
        made++;
      }
      updateAlienHud();
      return made;
    },
    discoverKamilNow: () => {
      const km = (yard.kamils || []).find((k) => !k.found);
      return km ? yard.discoverKamil(km) : false;
    },
    // v2.7.82 QA: yard bubbles stay out of the village + the
    // 30-minute sugar delivery countdown in Jadzia Shop
    get82State: () => {
      const bub = (ent) => ent ? { bubble: ent.bubble || '',
        bubbleT: Number((ent.bubbleT || 0).toFixed(2)),
        x: Math.round(ent.x), y: Math.round(ent.y) } : null;
      const rect = (el) => { if (!el) return null;
        const b = el.getBoundingClientRect();
        return { x: Math.round(b.x), y: Math.round(b.y),
          w: Math.round(b.width), h: Math.round(b.height),
          right: Math.round(b.right), bottom: Math.round(b.bottom),
          visible: !el.classList.contains('hidden') &&
            getComputedStyle(el).display !== 'none' }; };
      return {
        menuVersion: (document.querySelector('#start-screen .festive-ribbon') || {}).textContent || null,
        yardActive: !!yard.active,
        player: yard.p ? { x: Math.round(yard.p.x), y: Math.round(yard.p.y),
          inVillage: !!(yard.inVillage && yard.inVillage(yard.p.x, yard.p.y)) } : null,
        bubbles: {
          player: { bubble: yard.bubble || '', bubbleT: Number((yard.bubbleT || 0).toFixed(2)) },
          fixit: bub(yard.fixit), remek: bub(yard.remek), admin: bub(yard.admin),
          girls: (yard.girls || []).map(bub),
          cioci: yard.cioci ? { ...bub(yard.cioci), phase: yard.cioci.phase } : null,
          villagers: (yard.villagers || []).filter((v) => v.bubbleT > 0).map(bub),
          dogs: (yard.dogs || []).map((d) => ({ name: d.name,
            bubbleT: Number((d.bubbleT || 0).toFixed(2)) })),
          vdogs: (yard.vdogs || []).map((d) => ({
            barkT: Number((d.barkT || 0).toFixed(2)) })),
        },
        shop: yard.shopState ? yard.shopState() : null,
        candy: yard.candy ? { ...yard.candy } : null,
        shopRaw: yard.shop ? { ...yard.shop } : null,
        shopOpen: !!shopOpen,
        shopText: shopEl ? shopEl.textContent.replace(/\s+/g, ' ').trim() : null,
        countdownText: (() => { const el = shopGoodsEl &&
          shopGoodsEl.querySelector('.shop-sugar-countdown');
          return el ? el.textContent : null; })(),
        sugarBtn: (() => { const b = shopGoodsEl &&
          shopGoodsEl.querySelector('[data-good-id="sugar"]');
          return b ? { text: b.textContent.replace(/\s+/g, ' ').trim(),
            cls: b.className, rect: rect(b) } : null; })(),
        euros, gameState,
        viewport: { w: window.innerWidth, h: window.innerHeight },
        hud: { root: rect(hudEl),
          left: rect(document.querySelector('.hud-left')),
          center: rect(document.querySelector('.hud-center')),
          right: rect(document.querySelector('.hud-right')),
          euro: rect(document.getElementById('euro-pill')),
          goal: rect(document.querySelector('.goal-wrap')),
          timer: rect(document.getElementById('timer-pill')),
          egg: rect(document.getElementById('egg-pill')),
          mute: rect(document.getElementById('btn-mute')),
          pause: rect(document.getElementById('btn-pause')) },
        shopCard: rect(shopEl ? shopEl.querySelector('.shop-card') : null),
      };
    },
    openShopNow: () => openShop(),
    closeShopNow: () => closeShop(),
    buyShopNow: (id) => buyShopGood(id || 'sugar'),
    // QA driver: pretend the bag was just used up, delivery in
    // `sec` seconds (default the real 30 minutes)
    sugarUsedUpNow: (sec) => {
      yard.candy.found = true;
      yard.candy.hasSugar = false;
      yard.candy.sugarBought = true;
      yard.candy.sold = 30;
      yard.shop.sugarGone = true;
      yard.shop.sugarRestockAt = Date.now() +
        (typeof sec === 'number' ? sec : 30 * 60) * 1000;
      // v2.7.83: keep soldOutAt consistent (delivery = sold
      // out + 30 min) so a short QA countdown reads as a bag
      // that sold out 30 min before the delivery lands
      yard.shop.sugarSoldOutAt = yard.shop.sugarRestockAt - 30 * 60 * 1000;
      if (shopOpen) renderShop();
      return yard.shopState();
    },
    // v2.7.83 QA: BOO! interrupt + sugar clock from sold-out.
    // speakBooNow fires the exact interrupt path triggerPounce
    // uses; candySaleNow runs one real sale completion through
    // yard._completeCandySale at a chosen sold count.
    speakBooNow: (key) => audio.playVoice(key || 'nath_boo_cioci',
      { priority: true, interrupt: true }),
    candySaleNow: (soldBefore) => {
      yard.candy.found = true;
      yard.candy.hasSugar = true;
      yard.candy.sugarBought = true;
      yard.candy.sold = typeof soldBefore === 'number' ? soldBefore : 29;
      yard.shop.sugarGone = false;
      yard.shop.sugarSoldOutAt = null;
      yard.shop.sugarRestockAt = null;
      if (!yard.machine) yard.machine = { state: 'placed', x: 0, y: 0 };
      const prevState = yard.machine.state;
      yard.machine.state = 'placed';
      const before = Date.now();
      const ok = yard._completeCandySale(yard.machine);
      const after = Date.now();
      yard.machine.state = prevState;
      return { ok, before, after, candy: { ...yard.candy },
        shop: yard.shopState ? yard.shopState() : null,
        shopRaw: yard.shop ? { ...yard.shop } : null };
    },
    get83State: () => ({
      menuVersion: (document.querySelector('#start-screen .festive-ribbon') || {}).textContent || null,
      voiceMix: audio.getVoiceMix ? audio.getVoiceMix() : [],
      activeVoiceKey: audio.activeVoiceKey || null,
      lastVoiceKey: audio.lastVoiceKey || null,
      booBuffers: ['nath_boo_euro', 'nath_boo_cioci', 'nath_boo_babci']
        .map((k) => !!audio.voiceBuffers[k]),
      playerBubble: player.bubbleText,
      euros, gameState, yardActive: !!yard.active,
      shop: yard.shopState ? yard.shopState() : null,
      shopRaw: yard.shop ? { ...yard.shop } : null,
      candy: yard.candy ? { ...yard.candy } : null,
      lastCandySale: yard.lastCandySale || null,
    }),
    // v2.7.84 QA: Mr Fix-It barn escape, removed bench/table,
    // stale voice lines dropped from the queue.
    get84State: () => ({
      menuVersion: (document.querySelector('#start-screen .festive-ribbon') || {}).textContent || null,
      fixit: yard.fixitState ? yard.fixitState() : null,
      furniture: yard.qaState ? (() => { const q = yard.qaState();
        return { tables: q.tables, benches: q.benches }; })() : null,
      voiceMix: audio.getVoiceMix ? audio.getVoiceMix() : [],
      staleDropped: audio._staleDropped || 0,
      freshMs: audio._voiceFreshMs ? {
        cold: audio._voiceFreshMs('nath_hey_cold'),
        kurde: audio._voiceFreshMs('babci_kurde'),
        pay: audio._voiceFreshMs('cioci_pay'),
        girl: audio._voiceFreshMs('oliwia_hello'),
      } : null,
      gameState, yardActive: !!yard.active,
    }),
    // v2.7.85 QA: Mr Fix-It like the household — Nathaniel
    // pushes him aside, he never pushes Nathaniel; his found
    // path goes between obstacles, squeezing only when wedged.
    get85State: () => ({
      menuVersion: (document.querySelector('#start-screen .festive-ribbon') || {}).textContent || null,
      fixit: yard.fixitState ? yard.fixitState() : null,
      player: yard.p ? { x: Math.round(yard.p.x), y: Math.round(yard.p.y),
        vx: Math.round(yard.p.vx || 0), vy: Math.round(yard.p.vy || 0) } : null,
      dist: (yard.p && yard.fixit)
        ? Math.round(Math.hypot(yard.p.x - yard.fixit.x, yard.p.y - yard.fixit.y)) : null,
      gameState, yardActive: !!yard.active,
    }),
    // QA driver: place both bodies, optionally send Mr Fix-It
    // to a goal through his real path planner.
    fixit85Place: (fx, fy, px, py, gx, gy) => {
      if (!yard.fixit || !yard.p) return null;
      const f = yard.fixit;
      f.x = fx; f.y = fy; f.job = null; f.path = null;
      f.escape = false; f.escapeR = null; f.escapeTried = false;
      f.state = 'idle'; f.idleT = 999; f.greeted = true; f.skip = {};
      yard.p.x = px; yard.p.y = py; yard.p.vx = 0; yard.p.vy = 0;
      yard.cam.x = fx; yard.cam.y = fy; yard.camFrozen = true;
      let planned = null;
      if (gx != null && gy != null) {
        planned = yard._fixitGoTo(gx, gy);
        if (planned) { f.state = 'patrol'; }
      }
      return { planned, fixit: yard.fixitState(),
        path: f.path ? f.path.map((pt) => ({ x: Math.round(pt.x), y: Math.round(pt.y) })) : null };
    },
    // QA driver: step Mr Fix-It (and optionally walk Nathaniel
    // at a fixed velocity through the yard's own move()) while
    // tracking the tightest clearance he walks through and how
    // far each body actually travelled.
    fixit85Step: (seconds, pvx, pvy) => {
      const f = yard.fixit, p = yard.p;
      if (!f || !p) return null;
      const dt = 1 / 60, steps = Math.max(1, Math.round((seconds || 1) * 60));
      const p0 = { x: p.x, y: p.y }, f0 = { x: f.x, y: f.y };
      let minClear = 99, minDist = 99;
      const wasWalking = f.state === 'patrol' || f.state === 'toJob';
      for (let i = 0; i < steps; i++) {
        // stop on arrival so patrol/idle does not wander off
        // and pollute the measurement
        if (wasWalking && f.state === 'idle') break;
        if (pvx || pvy) {
          p.vx = pvx || 0; p.vy = pvy || 0;
          // the yard's own player mover is module-private; the
          // QA walk mirrors it via update() input instead when
          // needed — here a plain step is enough to test the
          // push, the ground is chosen clear for it.
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        yard.time += dt;
        yard._updateFixit(dt);
        const c = yard.fixitClearanceNow();
        if (c < minClear) minClear = c;
        const d = Math.hypot(p.x - f.x, p.y - f.y);
        if (d < minDist) minDist = d;
      }
      return { fixit: yard.fixitState(),
        player: { x: Math.round(p.x), y: Math.round(p.y) },
        playerMoved: Math.round(Math.hypot(p.x - p0.x, p.y - p0.y)),
        fixitMoved: Math.round(Math.hypot(f.x - f0.x, f.y - f0.y)),
        minClearance: minClear, minDist: Math.round(minDist) };
    },
  };
})(window);
