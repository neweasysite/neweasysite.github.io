// True 4-Direction Expressive Character Renderer (Front, Back, Left Profile, Right Profile) — v1.2.0
(function (global) {
  'use strict';

  const CHAR_META = {
    nathaniel: { name: 'Nathaniel', tagBg: '#1d7a46', tagBorder: '#ffe27a', scale: 0.88 },
    daddy:     { name: 'Daddy',     tagBg: '#a62629', tagBorder: '#ffd24d', scale: 1.12 },
    anika:     { name: 'Mummy',     tagBg: '#9e2b58', tagBorder: '#ffc2d9', scale: 1.03 },
    cioci:     { name: 'Cioci',     tagBg: '#156b59', tagBorder: '#9bf6df', scale: 1.04 },
    babci:     { name: 'Babci',     tagBg: '#6c3b7a', tagBorder: '#f0c4ff', scale: 0.98 },
    // v2.0.35: Uncle Remek (shed) + Oliwia & Lena (hopscotch girls)
    remek:     { name: 'Uncle Remek', tagBg: '#7a4a1f', tagBorder: '#ffcf87', scale: 1.08 },
    oliwia:    { name: 'Oliwia',    tagBg: '#c2185b', tagBorder: '#ffd1e3', scale: 0.82 },
    lena:      { name: 'Lenka',      tagBg: '#0f766e', tagBorder: '#99f6e4', scale: 0.80 },
    // v2.0.39: Mr Fix-It, the handyman who rebuilds the yard
    fixit:     { name: 'Mr Fix-It', tagBg: '#b45309', tagBorder: '#fde68a', scale: 1.1 },
  };

  function angleToDir(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    if (Math.abs(c) >= Math.abs(s)) return c >= 0 ? 'right' : 'left';
    return s >= 0 ? 'down' : 'up';
  }

  // v2.0.42: Mummy, Cioci, Oliwia & Lenka get a real neck in every
  // direction. Before, the back-hair ellipse hung below the chin and
  // read as a beard; Babci never had that ellipse, so she is untouched.
  const NECK_TYPES = { anika: true, cioci: true, oliwia: true, lena: true };

  // Front: skin column from under the chin to the collar/scarf line
  // (the head circle drawn next covers its top).
  function drawNeckFront(ctx, bottomY) {
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath(); ctx.roundRect(-3.6, -8, 7.2, bottomY + 8, 3); ctx.fill();
    ctx.fillStyle = '#f0be99'; // soft shadow right under the chin
    ctx.beginPath(); ctx.ellipse(0, -3.4, 3.4, 1.6, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.35)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3.6, -3); ctx.lineTo(-3.6, bottomY - 0.7);
    ctx.moveTo(3.6, -3);  ctx.lineTo(3.6, bottomY - 0.7);
    ctx.stroke();
  }

  // Back: nape column + collar/scarf band, drawn BEFORE the hair mass
  // so the hair covers the top of the neck and the nape shows between
  // the hairline (hairBottomY) and the collar.
  function drawNapeBack(ctx, hairBottomY, collarCol) {
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath(); ctx.roundRect(-3.6, -9, 7.2, 10, 3); ctx.fill();
    ctx.fillStyle = '#f0be99'; // shadow where the hair ends
    ctx.beginPath(); ctx.ellipse(0, hairBottomY + 0.7, 3.4, 1.5, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.35)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3.6, hairBottomY + 1); ctx.lineTo(-3.6, -0.5);
    ctx.moveTo(3.6, hairBottomY + 1);  ctx.lineTo(3.6, -0.5);
    ctx.stroke();
    ctx.fillStyle = collarCol;
    ctx.beginPath(); ctx.roundRect(-7.5, 0.2, 15, 4.2, 2); ctx.fill();
  }

  // Side profile (facing right): throat column under the jaw, in front
  // of the hair falling down her back.
  function drawNeckSide(ctx, bottomY) {
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath(); ctx.roundRect(-0.5, -9, 6, bottomY + 9, 2.6); ctx.fill();
    ctx.fillStyle = '#f0be99'; // jaw shadow
    ctx.beginPath(); ctx.ellipse(2.5, -4.6, 3, 1.5, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(5.5, -3.5); ctx.lineTo(5.5, bottomY - 0.4); ctx.stroke();
  }

  // Peeking head & hands over cover furniture
  function drawPeekingNathaniel(ctx, x, y, lookAngle = -Math.PI / 2, time = 0) {
    const bob = Math.sin(time * 3.5) * 1.4;
    const lookX = Math.cos(lookAngle) * 3.2;
    const lookY = Math.sin(lookAngle) * 1.6;

    ctx.save();
    ctx.translate(x, y + bob);

    ctx.fillStyle = '#ffd6b5';
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.35)';
    ctx.lineWidth = 1.2;
    [-11, 11].forEach((hx) => {
      ctx.beginPath();
      ctx.ellipse(hx, 6, 4.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath();
    ctx.arc(0, 1, 11, Math.PI * 1.02, Math.PI * 1.98);
    ctx.lineTo(10.5, 6);
    ctx.lineTo(-10.5, 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#c49b5c';
    ctx.beginPath();
    ctx.arc(0, -1, 11.8, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -4); ctx.lineTo(-5, -12); ctx.lineTo(0, -6);
    ctx.lineTo(4, -13);  ctx.lineTo(9, -5);   ctx.lineTo(11, -1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e6c885';
    ctx.beginPath();
    ctx.arc(-2, -7, 4.2, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-4 + lookX * 0.4, 2 + lookY * 0.3, 3.1, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(4 + lookX * 0.4,  2 + lookY * 0.3, 3.1, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1f1b18';
    ctx.beginPath();
    ctx.arc(-4 + lookX * 0.85, 2 + lookY * 0.6, 1.7, 0, Math.PI * 2);
    ctx.arc(4 + lookX * 0.85,  2 + lookY * 0.6, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ==================== MAIN 4-DIRECTION SPRITE RENDERER ====================
  function drawCharacterSprite(ctx, type, x, y, opts = {}) {
    const {
      facing = Math.PI / 2,
      walkPhase = 0,
      pouncing = false,
      pounceArc = 0,
      kurdeActive = false,
      working = false,
      time = 0,
      portrait = false,
      forceDir = null,
    } = opts;

    const dir = portrait ? 'down' : (forceDir || angleToDir(facing));
    const meta = CHAR_META[type] || CHAR_META.nathaniel;
    const sc = portrait ? 1.08 : meta.scale;
    const bob = portrait ? 0 : Math.abs(Math.sin(walkPhase)) * 3.2;
    const jumpY = pouncing ? Math.sin(pounceArc * Math.PI) * 24 : 0;
    const shakeX = kurdeActive ? Math.sin(time * 38) * 2.5 : 0;
    const workWiggle = working ? Math.sin(time * 8) * 3.2 : 0;

    ctx.save();
    ctx.translate(x + shakeX, y - bob - jumpY);
    ctx.scale(sc, sc);

    // Ground shadow
    if (!portrait) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 22 + bob + jumpY, dir === 'left' || dir === 'right' ? 14 : 17, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (dir === 'left' || dir === 'right') {
      ctx.save();
      if (dir === 'left') ctx.scale(-1, 1); // Mirror right-profile cleanly to left!
      drawSideProfile(ctx, type, walkPhase, pouncing, kurdeActive, working, workWiggle);
      ctx.restore();
    } else if (dir === 'up') {
      drawBackView(ctx, type, walkPhase, pouncing, kurdeActive, working, workWiggle);
    } else {
      drawFrontView(ctx, type, walkPhase, pouncing, kurdeActive, working, workWiggle, portrait);
    }

    ctx.restore();
  }

  // ==================== 1. FRONT VIEW (facing DOWN) ====================
  function drawFrontView(ctx, type, walkPhase, pouncing, kurdeActive, working, workWiggle, portrait) {
    const legSwing = portrait ? 0 : Math.sin(walkPhase) * 4.5;

    if (!portrait) {
      ctx.fillStyle = type === 'nathaniel' ? '#2c3e58' : type === 'daddy' ? '#2e353d' :
        type === 'remek' ? '#4a3a28' : type === 'fixit' ? '#2456a6' : type === 'oliwia' ? '#7a1f4d' : type === 'lena' ? '#134e4a' : '#3a2d36';
      ctx.beginPath();
      ctx.roundRect(-8, 10 + legSwing * 0.4, 6, 12, 3);
      ctx.roundRect(2, 10 - legSwing * 0.4, 6, 12, 3);
      ctx.fill();

      ctx.fillStyle = type === 'nathaniel' ? '#d9383a' : type === 'oliwia' ? '#ffffff' :
        type === 'lena' ? '#f2c94c' : '#261c17';
      ctx.beginPath();
      ctx.ellipse(-5, 22 + legSwing * 0.3, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 22 - legSwing * 0.3, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Torso & arms
    drawFrontBackTorso(ctx, type, false, legSwing, pouncing, kurdeActive, working, workWiggle);

    // Back hair behind face
    if (type === 'anika') {
      // v2.0.42: hair frames the face and falls in side locks past her
      // shoulders — nothing hangs under the chin any more
      ctx.fillStyle = '#5c3322';
      ctx.beginPath(); ctx.ellipse(0, -15, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-15, -16, 6.5, 21, 3.2);
      ctx.roundRect(8.5, -16, 6.5, 21, 3.2);
      ctx.fill();
    } else if (type === 'cioci') {
      ctx.fillStyle = '#291c18';
      ctx.beginPath(); ctx.ellipse(0, -15, 14.5, 12.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-15.5, -16, 7, 19, 3.5);
      ctx.roundRect(8.5, -16, 7, 19, 3.5);
      ctx.fill();
    } else if (type === 'babci') {
      ctx.fillStyle = '#d6dbe0';
      ctx.beginPath(); ctx.arc(0, -27, 6.2, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'oliwia') {
      // v2.0.48: long chestnut (kasztanowe) hair in side locks past her shoulders
      ctx.fillStyle = '#7a3b1e';
      ctx.beginPath(); ctx.ellipse(0, -14.5, 14.5, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-15, -15, 6.5, 21, 3.2);
      ctx.roundRect(8.5, -15, 6.5, 21, 3.2);
      ctx.fill();
    } else if (type === 'lena') {
      // dark bob framing her face, sides only
      ctx.fillStyle = '#3a2415';
      ctx.beginPath(); ctx.ellipse(0, -15, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-14.5, -16, 6, 16, 3);
      ctx.roundRect(8.5, -16, 6, 16, 3);
      ctx.fill();
    }

    // v2.0.42: the neck itself, chin to collar (scarf sits lower now)
    if (NECK_TYPES[type]) {
      drawNeckFront(ctx, (type === 'cioci' || type === 'lena') ? 0.2 : 1.5);
      if (type === 'anika') {
        // cardigan V opening delineating the base of her neck
        ctx.strokeStyle = '#8f2448'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-3.6, 0.2); ctx.lineTo(0, 2.6); ctx.lineTo(3.6, 0.2);
        ctx.stroke();
      }
    }

    // Head skin
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath(); ctx.arc(0, -15, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.25)'; ctx.lineWidth = 1.2; ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 120, 130, 0.36)';
    ctx.beginPath();
    ctx.arc(-6, -12.5, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -12.5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Front hair & beard
    if (type === 'nathaniel') {
      ctx.fillStyle = '#c49b5c';
      ctx.beginPath(); ctx.arc(0, -18, 12, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-10, -21); ctx.lineTo(-5, -28); ctx.lineTo(0, -23);
      ctx.lineTo(4, -29);   ctx.lineTo(9, -22);  ctx.lineTo(11, -18);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e6c885';
      ctx.beginPath(); ctx.arc(-2, -23, 4.5, Math.PI, Math.PI * 2); ctx.fill();
    } else if (type === 'daddy') {
      // v2.0.1: almost bald buzzcut, clean-shaven
      ctx.fillStyle = 'rgba(74, 49, 33, 0.16)';
      ctx.beginPath(); ctx.arc(0, -16, 11.6, Math.PI * 1.08, Math.PI * 1.92); ctx.fill();
    } else if (type === 'anika') {
      ctx.fillStyle = '#6b3b26';
      ctx.beginPath(); ctx.arc(0, -18, 12.2, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    } else if (type === 'cioci') {
      ctx.fillStyle = '#291c18';
      ctx.beginPath(); ctx.arc(0, -18, 12.2, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    } else if (type === 'babci') {
      ctx.fillStyle = '#dfe4ea';
      ctx.beginPath(); ctx.arc(0, -18, 12.2, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
    } else if (type === 'remek') {
      // v2.0.36: clean-shaven, short greying hair, no cap
      ctx.fillStyle = '#f5c7a3'; // ears
      ctx.beginPath();
      ctx.arc(-11.4, -14, 2.6, 0, Math.PI * 2);
      ctx.arc(11.4, -14, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8d8172'; // short grey-brown hair, sides end above the ears
      ctx.beginPath(); ctx.arc(0, -18.5, 12, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-12, -21, 3.6, 7, 1.8);
      ctx.roundRect(8.4, -21, 3.6, 7, 1.8);
      ctx.fill();
      ctx.fillStyle = '#b8b0a2'; // grey streaks
      ctx.beginPath(); ctx.arc(-3.5, -24.5, 4.6, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.beginPath(); ctx.arc(4.5, -23.5, 3.4, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
      ctx.fillStyle = '#6f6252'; // darker flecks at the hairline
      ctx.beginPath(); ctx.arc(0, -20.5, 8.5, Math.PI * 1.15, Math.PI * 1.85); ctx.fill();
    } else if (type === 'fixit') {
      // v2.0.39: flat cap + big grey beard, the classic handyman
      ctx.fillStyle = '#9aa3ab'; // beard
      ctx.beginPath(); ctx.ellipse(0, -6.5, 9.5, 7.5, 0, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -8, 10, 6, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#5b4632'; // flat cap
      ctx.beginPath(); ctx.ellipse(0, -21, 12.4, 6.4, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-12.4, -22.5, 24.8, 3.4);
      ctx.beginPath(); ctx.ellipse(0, -19.6, 13.6, 2.6, 0, 0, Math.PI); ctx.fill(); // brim
      ctx.fillStyle = '#7a5f42'; ctx.beginPath(); ctx.arc(0, -26.8, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'oliwia') {
      ctx.fillStyle = '#8a4a26';
      ctx.beginPath(); ctx.arc(0, -18, 12.2, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
      // pink earmuffs
      ctx.fillStyle = '#ff7ab8';
      ctx.beginPath(); ctx.arc(-11.5, -15, 4.6, 0, Math.PI * 2); ctx.arc(11.5, -15, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -16.5, 11.8, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else if (type === 'lena') {
      ctx.fillStyle = '#3a2415';
      ctx.beginPath(); ctx.arc(0, -18, 12.2, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
      // yellow bobble hat
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(0, -20.5, 11.6, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
      ctx.fillRect(-11.6, -22.5, 23.2, 4.4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -31.5, 4.2, 0, Math.PI * 2); ctx.fill();
    }

    // Two eyes + sparkle
    ctx.fillStyle = '#1f1b18';
    ctx.beginPath();
    ctx.arc(-3.8, -14.8, 1.75, 0, Math.PI * 2);
    ctx.arc(3.8, -14.8, 1.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.3, -15.4, 0.65, 0, Math.PI * 2);
    ctx.arc(3.3, -15.4, 0.65, 0, Math.PI * 2);
    ctx.fill();

    if (type === 'babci') {
      ctx.strokeStyle = '#d4a644'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(-3.8, -14.8, 3.6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(3.8, -14.8, 3.6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.2, -14.8); ctx.lineTo(0.2, -14.8); ctx.stroke();
    }

    // Mouth
    ctx.strokeStyle = '#703526'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath();
    if (kurdeActive) {
      ctx.fillStyle = '#702020'; ctx.arc(0, -10.0, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (pouncing) {
      ctx.fillStyle = '#702020'; ctx.arc(0, -10.3, 3.2, 0, Math.PI); ctx.fill();
    } else {
      ctx.arc(0, -11.3, 3.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
  }

  // ==================== 2. BACK VIEW (facing UP — ZERO FACE, FULL BACK OF HEAD!) ====================
  function drawBackView(ctx, type, walkPhase, pouncing, kurdeActive, working, workWiggle) {
    const legSwing = Math.sin(walkPhase) * 4.5;

    // Legs & heels
    ctx.fillStyle = type === 'nathaniel' ? '#2c3e58' : type === 'daddy' ? '#2e353d' :
      type === 'remek' ? '#4a3a28' : type === 'fixit' ? '#2456a6' : type === 'oliwia' ? '#7a1f4d' : type === 'lena' ? '#134e4a' : '#3a2d36';
    ctx.beginPath();
    ctx.roundRect(-8, 10 - legSwing * 0.4, 6, 12, 3);
    ctx.roundRect(2, 10 + legSwing * 0.4, 6, 12, 3);
    ctx.fill();
    ctx.fillStyle = type === 'nathaniel' ? '#b02527' : '#1b130f';
    ctx.beginPath();
    ctx.ellipse(-5, 22 - legSwing * 0.3, 4.4, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(5, 22 + legSwing * 0.3, 4.4, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back of torso & arms
    drawFrontBackTorso(ctx, type, true, legSwing, pouncing, kurdeActive, working, workWiggle);

    // Subtle ears sticking out sides of back-of-head
    ctx.fillStyle = '#f5c7a3';
    ctx.beginPath();
    ctx.arc(-11.2, -15, 2.4, 0, Math.PI * 2);
    ctx.arc(11.2, -15, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // FULL BACK OF HEAD & HAIR (ZERO eyes, ZERO face!)
    if (type === 'nathaniel') {
      ctx.fillStyle = '#c49b5c';
      ctx.beginPath(); ctx.arc(0, -15.5, 11.8, 0, Math.PI * 2); ctx.fill();
      // Tousled hair tufts on crown
      ctx.beginPath();
      ctx.moveTo(-9, -21); ctx.lineTo(-4, -29); ctx.lineTo(1, -24);
      ctx.lineTo(5, -28);  ctx.lineTo(9, -21);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e6c885';
      ctx.beginPath(); ctx.arc(-2, -21, 5, Math.PI, Math.PI * 2); ctx.fill();
      // Subtle nape of neck
      ctx.fillStyle = '#f0be99';
      ctx.fillRect(-3.5, -5.5, 7, 2.5);
    } else if (type === 'daddy') {
      // v2.0.1: bald back of head with faint buzz shadow
      ctx.fillStyle = '#ffd6b5';
      ctx.beginPath(); ctx.arc(0, -15.5, 11.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(74, 49, 33, 0.16)';
      ctx.beginPath(); ctx.arc(0, -15.5, 11.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0be99';
      ctx.fillRect(-4, -5.5, 8, 2.5);
    } else if (type === 'anika') {
      // v2.0.42: chestnut hair ends above her shoulders with side
      // strands down her back, nape of the neck showing between them
      drawNapeBack(ctx, -4.6, '#7a1d3d');
      ctx.fillStyle = '#5c3322';
      ctx.beginPath(); ctx.ellipse(0, -17, 12.6, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-12, -16, 24, 11.4, 8); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-13, -14, 5.5, 20, 2.7);
      ctx.roundRect(7.5, -14, 5.5, 20, 2.7);
      ctx.fill();
      ctx.strokeStyle = '#7d4a34'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10.2, -12); ctx.lineTo(-10.2, 3);
      ctx.moveTo(10.2, -12);  ctx.lineTo(10.2, 3);
      ctx.stroke();
    } else if (type === 'cioci') {
      // Dark hair + side strands, nape showing, red scarf below it
      drawNapeBack(ctx, -4.6, '#d9383a');
      ctx.fillStyle = '#291c18';
      ctx.beginPath(); ctx.ellipse(0, -17, 12.8, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-12.5, -16, 25, 11.4, 8); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-13.5, -14, 6, 18, 3);
      ctx.roundRect(7.5, -14, 6, 18, 3);
      ctx.fill();
      ctx.strokeStyle = '#45312b'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10.5, -12); ctx.lineTo(-10.5, 1);
      ctx.moveTo(10.5, -12);  ctx.lineTo(10.5, 1);
      ctx.stroke();
      // Red scarf tail draped on her back, under the nape
      ctx.fillStyle = '#d9383a';
      ctx.fillRect(-3, 3, 6, 10);
    } else if (type === 'babci') {
      // Full silver-white hair + prominent silver bun right on the back of her head!
      ctx.fillStyle = '#dfe4ea';
      ctx.beginPath(); ctx.arc(0, -15.5, 12.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cfd6de';
      ctx.strokeStyle = '#9aa5b0';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -16, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cute hair pin in bun
      ctx.strokeStyle = '#d4a644'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-5, -19); ctx.lineTo(5, -13); ctx.stroke();
    } else if (type === 'remek') {
      // v2.0.36: short greying hair from behind, clean nape, no cap
      ctx.fillStyle = '#ffd6b5';
      ctx.beginPath(); ctx.arc(0, -15.5, 11.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8d8172';
      ctx.beginPath(); ctx.ellipse(0, -18, 12, 10.2, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-12, -20, 24, 11, 5); ctx.fill(); // short back, ends above the neck
      ctx.fillStyle = '#b8b0a2'; // grey streaks
      ctx.beginPath(); ctx.arc(-3.5, -23, 5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.beginPath(); ctx.arc(4.5, -21.5, 3.6, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
      ctx.strokeStyle = '#6f6252'; ctx.lineWidth = 1.4; // hairline over the nape
      ctx.beginPath(); ctx.moveTo(-9, -10.5); ctx.quadraticCurveTo(0, -7.5, 9, -10.5); ctx.stroke();
      ctx.fillStyle = '#f0be99';
      ctx.fillRect(-4, -5.5, 8, 2.5);
    } else if (type === 'fixit') {
      // v2.0.39: flat cap + grey hair over the nape from behind
      ctx.fillStyle = '#ffd6b5';
      ctx.beginPath(); ctx.arc(0, -15.5, 11.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9aa3ab';
      ctx.beginPath(); ctx.roundRect(-11.5, -19, 23, 12, 5); ctx.fill();
      ctx.fillStyle = '#5b4632';
      ctx.beginPath(); ctx.ellipse(0, -21, 12.6, 6.6, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-12.6, -22.5, 25.2, 3.6);
      ctx.fillStyle = '#7a5f42'; ctx.beginPath(); ctx.arc(0, -27, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0be99'; ctx.fillRect(-4, -5.5, 8, 2.5);
    } else if (type === 'oliwia') {
      // v2.0.48: chestnut side strands down her back, nape showing
      // between them over the white coat collar, earmuffs on the sides
      drawNapeBack(ctx, -4.6, '#ffffff');
      ctx.fillStyle = '#7a3b1e';
      ctx.beginPath(); ctx.ellipse(0, -17, 12.6, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-12, -16, 24, 11.4, 8); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-13, -14, 5.5, 21, 2.7);
      ctx.roundRect(7.5, -14, 5.5, 21, 2.7);
      ctx.fill();
      ctx.strokeStyle = '#9c5a30'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10.2, -12); ctx.lineTo(-10.2, 4);
      ctx.moveTo(10.2, -12);  ctx.lineTo(10.2, 4);
      ctx.stroke();
      ctx.fillStyle = '#ff7ab8';
      ctx.beginPath(); ctx.arc(-11.5, -15, 4.6, 0, Math.PI * 2); ctx.arc(11.5, -15, 4.6, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'lena') {
      // dark bob ending above her shoulders + yellow hat, pompom on
      // top, nape showing over the yellow scarf
      drawNapeBack(ctx, -4.6, '#f2c94c');
      ctx.fillStyle = '#3a2415';
      ctx.beginPath(); ctx.ellipse(0, -16, 12.4, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-12, -15, 24, 10.4, 8); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-13, -13, 5.5, 15, 2.7);
      ctx.roundRect(7.5, -13, 5.5, 15, 2.7);
      ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(0, -20, 11.8, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.fillRect(-11.8, -21.5, 23.6, 4.6);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -31, 4.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ==================== 3. SIDE PROFILE (facing RIGHT; mirrored for LEFT) ====================
  function drawSideProfile(ctx, type, walkPhase, pouncing, kurdeActive, working, workWiggle) {
    const stride = Math.sin(walkPhase) * 6.5;

    // Back leg
    ctx.fillStyle = type === 'nathaniel' ? '#223147' : '#262b31';
    ctx.beginPath(); ctx.roundRect(-3 - stride * 0.6, 10, 6, 12, 3); ctx.fill();
    ctx.fillStyle = type === 'nathaniel' ? '#a62629' : '#1b1410';
    ctx.beginPath(); ctx.ellipse(-stride * 0.6 + 1, 22, 5.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();

    // Front leg
    ctx.fillStyle = type === 'nathaniel' ? '#2c3e58' : type === 'daddy' ? '#2e353d' :
      type === 'remek' ? '#4a3a28' : type === 'fixit' ? '#2456a6' : type === 'oliwia' ? '#7a1f4d' : type === 'lena' ? '#134e4a' : '#3a2d36';
    ctx.beginPath(); ctx.roundRect(-3 + stride * 0.6, 10, 6, 12, 3); ctx.fill();
    ctx.fillStyle = type === 'nathaniel' ? '#d9383a' : '#2a1f19';
    ctx.beginPath(); ctx.ellipse(stride * 0.6 + 2, 22, 5.4, 2.9, 0, 0, Math.PI * 2); ctx.fill();

    // Side torso (slightly slimmer profile)
    const torsoCol =
      type === 'nathaniel' ? '#cc2e34' :
      type === 'daddy'     ? '#b3282b' :
      type === 'anika'     ? '#8f2448' :
      type === 'cioci'     ? '#136b53' :
      type === 'remek'     ? '#a85b2a' :
      type === 'fixit'     ? '#e07b1f' :
      type === 'oliwia'    ? '#e75480' :
      type === 'lena'      ? '#1f9e8f' : '#79468a';
    ctx.fillStyle = torsoCol;
    ctx.beginPath(); ctx.roundRect(-9, -6, 18, 19, 7); ctx.fill();

    // Outfit side accents
    if (type === 'nathaniel') {
      ctx.fillStyle = '#1f7a49'; ctx.fillRect(-8, 1, 16, 6);
      ctx.fillStyle = '#fff8e7'; ctx.beginPath(); ctx.arc(3, 4, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'daddy') {
      ctx.strokeStyle = '#1c6b40'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 12); ctx.moveTo(-8, 4); ctx.lineTo(8, 4); ctx.stroke();
    } else if (type === 'anika') {
      ctx.fillStyle = '#fff3de'; ctx.fillRect(4, 0, 5, 12); // blouse below the neck
    } else if (type === 'cioci') {
      ctx.fillStyle = '#d9383a'; ctx.beginPath(); ctx.roundRect(-7, -1, 16, 5.5, 2.75); ctx.fill();
      ctx.fillRect(3, 2.5, 5, 10);
    } else if (type === 'babci') {
      ctx.fillStyle = '#fff5e4'; ctx.beginPath(); ctx.roundRect(2, 1, 7, 13, 3); ctx.fill();
    } else if (type === 'remek') {
      ctx.strokeStyle = '#6e3a16'; ctx.lineWidth = 2.6; // plaid + tool belt
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 12); ctx.moveTo(-8, 3); ctx.lineTo(8, 3); ctx.stroke();
      ctx.fillStyle = '#4a2f18'; ctx.fillRect(-8, 9, 16, 4);
      ctx.fillStyle = '#c0c8d0'; ctx.fillRect(3, 9.6, 3, 2.8);
    } else if (type === 'fixit') {
      ctx.fillStyle = '#2456a6'; ctx.fillRect(-8, 4, 16, 9); // overalls bib side
      ctx.fillStyle = '#f5d90a'; ctx.fillRect(-8, 1.5, 16, 2.6); // hi-vis stripe
      ctx.fillStyle = '#4a2f18'; ctx.fillRect(-8, 10.5, 16, 3); // tool belt
    } else if (type === 'oliwia') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-8, 9, 16, 3.4); // coat hem trim
      ctx.fillStyle = '#c2185b'; ctx.beginPath(); ctx.arc(4, 3, 1.7, 0, Math.PI * 2); ctx.arc(4, 7.5, 1.7, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'lena') {
      ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.roundRect(-7, -1, 16, 5.5, 2.75); ctx.fill(); // scarf below the neck
      ctx.fillRect(3, 2.5, 5, 10);
    }

    // Side Head Profile (facing RIGHT -> +X)
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath(); ctx.arc(0, -15, 11.2, 0, Math.PI * 2); ctx.fill();
    // Cute little profile nose pointing right!
    ctx.beginPath(); ctx.arc(10.8, -13.5, 2.5, 0, Math.PI * 2); ctx.fill();

    // Side Hair & Profile features
    if (type === 'nathaniel') {
      ctx.fillStyle = '#c49b5c';
      ctx.beginPath(); ctx.arc(-1, -17.5, 11.8, Math.PI * 0.72, Math.PI * 2.02); ctx.fill();
      // Forward tuft
      ctx.beginPath();
      ctx.moveTo(-8, -22); ctx.lineTo(-2, -29); ctx.lineTo(4, -24); ctx.lineTo(10, -24); ctx.lineTo(8, -18);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e6c885';
      ctx.beginPath(); ctx.arc(1, -23, 4, Math.PI, Math.PI * 2); ctx.fill();
    } else if (type === 'daddy') {
      // v2.0.1: almost bald, clean-shaven profile
      ctx.fillStyle = 'rgba(74, 49, 33, 0.16)';
      ctx.beginPath(); ctx.arc(-1.5, -16.5, 11.6, Math.PI * 0.85, Math.PI * 1.9); ctx.fill();
    } else if (type === 'anika') {
      ctx.fillStyle = '#5c3322';
      ctx.beginPath(); ctx.arc(-1.5, -17, 12.2, Math.PI * 0.65, Math.PI * 2.05); ctx.fill();
      // Hair flowing down the BACK of her head (-X side!)
      ctx.beginPath(); ctx.roundRect(-13, -17, 11, 23, 6); ctx.fill();
    } else if (type === 'cioci') {
      ctx.fillStyle = '#291c18';
      ctx.beginPath(); ctx.arc(-1.5, -17, 12.2, Math.PI * 0.65, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-13.5, -17, 11.5, 22, 6); ctx.fill();
    } else if (type === 'babci') {
      ctx.fillStyle = '#dfe4ea';
      ctx.beginPath(); ctx.arc(-1.5, -17, 12, Math.PI * 0.65, Math.PI * 2.02); ctx.fill();
      // Iconic silver bun sticking out the BACK (-X) of her head!
      ctx.fillStyle = '#d0d7df'; ctx.strokeStyle = '#9aa5b0'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(-13.5, -17, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === 'remek') {
      // v2.0.36: clean-shaven profile, short greying hair, no cap
      ctx.fillStyle = '#8d8172';
      ctx.beginPath(); ctx.arc(-1, -17.5, 11.8, Math.PI * 0.7, Math.PI * 2.02); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-12.2, -19, 7.5, 9.5, 3.5); ctx.fill(); // short back hair, above the neck
      ctx.fillStyle = '#b8b0a2'; // grey streak
      ctx.beginPath(); ctx.arc(-3, -23.5, 4.6, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.fillStyle = '#f5c7a3'; // ear
      ctx.beginPath(); ctx.arc(-1.5, -14.5, 2.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0a878';
      ctx.beginPath(); ctx.arc(-1.5, -14.5, 1.3, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'fixit') {
      // v2.0.39: flat cap with brim forward + grey beard profile
      ctx.fillStyle = '#9aa3ab';
      ctx.beginPath(); ctx.ellipse(3.5, -7.5, 8, 6.4, 0, 0, Math.PI); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-11, -19, 9, 13, 4); ctx.fill(); // grey back hair
      ctx.fillStyle = '#5b4632';
      ctx.beginPath(); ctx.ellipse(-1, -21, 12.4, 6.4, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-13.4, -22.5, 24.8, 3.4);
      ctx.beginPath(); ctx.ellipse(9.5, -19.8, 6.4, 2.2, 0, 0, Math.PI); ctx.fill(); // brim
      ctx.fillStyle = '#7a5f42'; ctx.beginPath(); ctx.arc(-1, -26.8, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5c7a3'; ctx.beginPath(); ctx.arc(-2, -14.5, 2.7, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'oliwia') {
      ctx.fillStyle = '#7a3b1e';
      ctx.beginPath(); ctx.arc(-1.5, -17, 12.2, Math.PI * 0.65, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-13, -17, 11, 26, 6); ctx.fill(); // hair down her back
      ctx.fillStyle = '#ff7ab8'; // earmuff on the visible ear
      ctx.beginPath(); ctx.arc(-1, -15, 4.8, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'lena') {
      ctx.fillStyle = '#3a2415';
      ctx.beginPath(); ctx.arc(-1.5, -16, 12.2, Math.PI * 0.6, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-13, -16, 11, 17, 6); ctx.fill(); // bob at the back
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(-1, -20.5, 11.4, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
      ctx.fillRect(-12.4, -22.5, 22.8, 4.4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-1, -31.5, 4.2, 0, Math.PI * 2); ctx.fill();
    }

    // v2.0.42: throat/neck under the jaw (scarf wraps its base)
    if (NECK_TYPES[type]) {
      drawNeckSide(ctx, (type === 'cioci' || type === 'lena') ? -0.8 : 1);
    }

    // ONE Eye on the facing (+X) side!
    ctx.fillStyle = '#1f1b18';
    ctx.beginPath(); ctx.arc(5.5, -15.2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(5.9, -15.8, 0.65, 0, Math.PI * 2); ctx.fill();

    // Rosy cheek on facing side
    ctx.fillStyle = 'rgba(255, 120, 130, 0.38)';
    ctx.beginPath(); ctx.arc(6.5, -12.3, 2.3, 0, Math.PI * 2); ctx.fill();

    // Babci side glasses
    if (type === 'babci') {
      ctx.strokeStyle = '#d4a644'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(5.8, -15.2, 3.6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2.2, -15.2); ctx.lineTo(-4, -15.5); ctx.stroke();
    }

    // Side Mouth
    ctx.strokeStyle = '#703526'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.beginPath();
    if (kurdeActive) {
      ctx.fillStyle = '#702020'; ctx.arc(7.5, -10.2, 2.5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.moveTo(5.5, -10.5); ctx.quadraticCurveTo(8, -9.8, 9.5, -11.2); ctx.stroke();
    }

    // Front swinging / working arm!
    ctx.strokeStyle = torsoCol; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    if (pouncing || kurdeActive) {
      ctx.moveTo(1, -1); ctx.lineTo(14, -11);
    } else if (working) {
      ctx.moveTo(1, -1); ctx.lineTo(14, 1 + workWiggle);
    } else {
      ctx.moveTo(0, -1); ctx.lineTo(-stride * 0.7 + 2, 10);
    }
    ctx.stroke();
  }

  // Shared torso helper for front/back views
  function drawFrontBackTorso(ctx, type, isBack, legSwing, pouncing, kurdeActive, working, workWiggle) {
    if (type === 'nathaniel') {
      ctx.fillStyle = '#cc2e34';
      ctx.beginPath(); ctx.roundRect(-11, -5, 22, 18, 7); ctx.fill();
      ctx.fillStyle = '#1f7a49'; ctx.fillRect(-10, 1, 20, 6);
      if (!isBack) {
        ctx.fillStyle = '#fff8e7';
        [-6, 0, 6].forEach((dx) => { ctx.beginPath(); ctx.arc(dx, 4, 1.5, 0, Math.PI * 2); ctx.fill(); });
      }
      drawArms(ctx, '#cc2e34', 4.5, 10, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'daddy') {
      ctx.fillStyle = '#b3282b';
      ctx.beginPath(); ctx.roundRect(-14, -6, 28, 20, 8); ctx.fill();
      ctx.strokeStyle = '#1c6b40'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-5, -5); ctx.lineTo(-5, 13);
      ctx.moveTo(5, -5);  ctx.lineTo(5, 13);
      ctx.moveTo(-13, 4); ctx.lineTo(13, 4);
      ctx.stroke();
      drawArms(ctx, '#b3282b', 5.5, 13, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'anika') {
      ctx.fillStyle = '#8f2448';
      ctx.beginPath(); ctx.roundRect(-12, -5, 24, 19, 8); ctx.fill();
      if (!isBack) {
        ctx.fillStyle = '#fff3de'; ctx.fillRect(-4, -5, 8, 18);
        ctx.fillStyle = '#ffd24d';
        ctx.beginPath(); ctx.arc(0, 4.8, 1.6, 0, Math.PI * 2); ctx.arc(0, 9.6, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      drawArms(ctx, '#8f2448', 4.8, 11, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'cioci') {
      ctx.fillStyle = '#136b53';
      ctx.beginPath(); ctx.roundRect(-12, -5, 24, 20, 8); ctx.fill();
      if (!isBack) {
        // v2.0.42: scarf wraps the base of the neck, not the chin
        ctx.fillStyle = '#d9383a';
        ctx.beginPath(); ctx.roundRect(-9.5, 0, 19, 5.5, 2.75); ctx.fill();
        ctx.fillRect(3, 3, 5, 10);
      }
      drawArms(ctx, '#136b53', 4.8, 11, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'babci') {
      ctx.fillStyle = '#79468a';
      ctx.beginPath(); ctx.roundRect(-13, -5, 26, 20, 9); ctx.fill();
      if (!isBack) {
        ctx.fillStyle = '#fff5e4';
        ctx.beginPath(); ctx.roundRect(-7, 2, 14, 13, 4); ctx.fill();
        ctx.strokeStyle = '#d8b4e8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -4, 9, 0.2, Math.PI - 0.2); ctx.stroke();
      } else {
        // Lavender shawl V-drape visible across her back!
        ctx.fillStyle = '#9e68b0';
        ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(12, -4); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
      }
      drawArms(ctx, '#79468a', 4.8, 12, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'remek') {
      // stocky plaid work shirt + tool belt with a hammer loop
      ctx.fillStyle = '#a85b2a';
      ctx.beginPath(); ctx.roundRect(-14, -6, 28, 20, 8); ctx.fill();
      ctx.strokeStyle = '#6e3a16'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-6, -5); ctx.lineTo(-6, 13);
      ctx.moveTo(6, -5);  ctx.lineTo(6, 13);
      ctx.moveTo(-13, 3); ctx.lineTo(13, 3);
      ctx.stroke();
      ctx.fillStyle = '#4a2f18'; ctx.fillRect(-13, 9.5, 26, 4.6);
      ctx.fillStyle = '#c0c8d0'; ctx.fillRect(-2.4, 10.2, 4.8, 3.2); // buckle
      if (!isBack) { ctx.fillStyle = '#8a4a20'; ctx.fillRect(7, 0, 5.4, 5.4); } // chest pocket
      drawArms(ctx, '#a85b2a', 5.4, 13, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'fixit') {
      // v2.0.39: orange hi-vis vest over blue overalls + tool belt
      ctx.fillStyle = '#2456a6';
      ctx.beginPath(); ctx.roundRect(-14, -6, 28, 20, 8); ctx.fill();
      ctx.fillStyle = '#e07b1f';
      ctx.beginPath(); ctx.roundRect(-14, -6, 9.5, 17, 6); ctx.fill();
      ctx.beginPath(); ctx.roundRect(4.5, -6, 9.5, 17, 6); ctx.fill();
      ctx.fillStyle = '#f5d90a'; ctx.fillRect(-13, 2.5, 26, 3); // reflective stripe
      if (!isBack) {
        ctx.fillStyle = '#1b4076'; ctx.fillRect(-4, -2, 8, 9); // bib pocket
        ctx.fillStyle = '#c0c8d0'; ctx.fillRect(-1.6, -4.6, 3.2, 3.2); // buckle
      }
      ctx.fillStyle = '#4a2f18'; ctx.fillRect(-13, 10, 26, 4.4); // tool belt
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(6.5, 11, 5, 6.5); // pouch
      drawArms(ctx, '#e07b1f', 5.4, 13, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'oliwia') {
      ctx.fillStyle = '#e75480';
      ctx.beginPath(); ctx.roundRect(-11, -5, 22, 19, 8); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-10, 9.5, 20, 3.6); // hem trim
      if (!isBack) {
        ctx.fillStyle = '#c2185b';
        ctx.beginPath(); ctx.arc(0, 3.2, 1.7, 0, Math.PI * 2); ctx.arc(0, 7.8, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, -5, 7.5, 0.25, Math.PI - 0.25); ctx.stroke(); // collar
      }
      drawArms(ctx, '#e75480', 4.4, 10, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'lena') {
      ctx.fillStyle = '#1f9e8f';
      ctx.beginPath(); ctx.roundRect(-11, -5, 22, 19, 8); ctx.fill();
      if (!isBack) {
        // v2.0.42: scarf wraps the base of the neck, not the chin;
        // from behind it is drawn under the nape in drawBackView
        ctx.fillStyle = '#f2c94c'; // scarf
        ctx.beginPath(); ctx.roundRect(-9, 0, 18, 5.5, 2.75); ctx.fill();
        ctx.fillRect(2.5, 3, 5, 9);
        ctx.fillStyle = '#0f766e';
        ctx.beginPath(); ctx.arc(-4, 8, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      drawArms(ctx, '#1f9e8f', 4.4, 10, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    }
  }

  function drawArms(ctx, col, width, xOff, legSwing, pouncing, kurdeActive, working, workWiggle, isBack) {
    ctx.strokeStyle = col;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (pouncing || kurdeActive) {
      ctx.moveTo(-xOff, -2); ctx.lineTo(-(xOff + 8), -14);
      ctx.moveTo(xOff, -2);  ctx.lineTo(xOff + 8, -14);
    } else if (working) {
      const yTgt = isBack ? -6 : 6;
      ctx.moveTo(-xOff, -1); ctx.lineTo(-(xOff + 4), yTgt + workWiggle);
      ctx.moveTo(xOff, -1);  ctx.lineTo(xOff + 4, yTgt - workWiggle);
    } else {
      ctx.moveTo(-xOff, -1); ctx.lineTo(-(xOff + 4), 9 - legSwing * 0.4);
      ctx.moveTo(xOff, -1);  ctx.lineTo(xOff + 4, 9 + legSwing * 0.4);
    }
    ctx.stroke();
  }

  function drawNameTag(ctx, type, x, y, extraBadge) {
    const meta = CHAR_META[type] || CHAR_META.nathaniel;
    ctx.save();
    ctx.font = '800 12px Nunito, sans-serif';
    const text = meta.name;
    const tw = ctx.measureText(text).width;
    const pw = tw + 14;
    const ph = 18;
    const py = y - 48;

    ctx.fillStyle = meta.tagBg;
    ctx.strokeStyle = meta.tagBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - pw / 2, py - ph / 2, pw, ph, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fffdf7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, py + 0.5);

    if (extraBadge) {
      ctx.font = '800 10.5px Nunito, sans-serif';
      const bw = ctx.measureText(extraBadge.text).width + 12;
      const by = y + 32;
      ctx.fillStyle = extraBadge.bg;
      ctx.strokeStyle = extraBadge.border;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(x - bw / 2, by - 9, bw, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(extraBadge.text, x, by + 0.5);
    }
    ctx.restore();
  }

  function drawSpeechBubble(ctx, text, x, y, style = 'normal') {
    ctx.save();
    ctx.font = '800 13.5px Nunito, sans-serif';
    const paddingX = 12;
    const tw = ctx.measureText(text).width;
    const bw = Math.min(265, tw + paddingX * 2);
    const bh = 30;
    let bx = x - bw / 2;
    let by = y - 92;
    // v2.0.1: clamp bubble inside the visible canvas (10px margin)
    { const m = ctx.getTransform(); const s = m.a || 1; const mg = 10 * s;
      const W = ctx.canvas.width, H = ctx.canvas.height;
      const l = s * bx + m.e, r = s * (bx + bw) + m.e, t = m.d * by + m.f;
      if (l < mg) bx += (mg - l) / s; else if (r > W - mg) bx -= (r - (W - mg)) / s;
      if (t < mg) by += (mg - t) / m.d; }

    const isAlert = style === 'kurde';
    const isEuro = style === 'euro';

    ctx.fillStyle = isAlert ? '#fff1d6' : isEuro ? '#fffbe6' : '#ffffff';
    ctx.strokeStyle = isAlert ? '#d9383a' : isEuro ? '#e09600' : '#2a3d33';
    ctx.lineWidth = isAlert || isEuro ? 2.6 : 2;

    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    x = Math.max(bx + 14, Math.min(bx + bw - 14, x));
    ctx.moveTo(x - 6, by + bh - 1);
    ctx.lineTo(x + 6, by + bh - 1);
    ctx.lineTo(x, by + bh + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isAlert ? '#b31b1d' : isEuro ? '#8f4f00' : '#1b2b23';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5, bw - 12);
    ctx.restore();
  }

  function renderStartPortraits() {
    const canvases = document.querySelectorAll('.cast-portrait');
    canvases.forEach((cv) => {
      const ch = cv.getAttribute('data-char');
      const c = cv.getContext('2d');
      c.clearRect(0, 0, cv.width, cv.height);
      drawCharacterSprite(c, ch, cv.width / 2, cv.height / 2 + 16, { portrait: true });
    });
  }

  global.Characters = {
    CHAR_META,
    angleToDir,
    drawPeekingNathaniel,
    drawCharacterSprite,
    drawNameTag,
    drawSpeechBubble,
    renderStartPortraits,
  };
})(window);
