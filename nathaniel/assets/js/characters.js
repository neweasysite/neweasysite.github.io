// True 4-Direction Expressive Character Renderer (Front, Back, Left Profile, Right Profile) — v1.2.0
(function (global) {
  'use strict';

  const CHAR_META = {
    nathaniel: { name: 'Nathaniel', tagBg: '#1d7a46', tagBorder: '#ffe27a', scale: 0.88 },
    daddy:     { name: 'Daddy',     tagBg: '#a62629', tagBorder: '#ffd24d', scale: 1.12 },
    anika:     { name: 'Mummy',     tagBg: '#9e2b58', tagBorder: '#ffc2d9', scale: 1.03 },
    cioci:     { name: 'Cioci',     tagBg: '#156b59', tagBorder: '#9bf6df', scale: 1.04 },
    babci:     { name: 'Babci',     tagBg: '#6c3b7a', tagBorder: '#f0c4ff', scale: 0.98 },
  };

  function angleToDir(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    if (Math.abs(c) >= Math.abs(s)) return c >= 0 ? 'right' : 'left';
    return s >= 0 ? 'down' : 'up';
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
      ctx.fillStyle = type === 'nathaniel' ? '#2c3e58' : type === 'daddy' ? '#2e353d' : '#3a2d36';
      ctx.beginPath();
      ctx.roundRect(-8, 10 + legSwing * 0.4, 6, 12, 3);
      ctx.roundRect(2, 10 - legSwing * 0.4, 6, 12, 3);
      ctx.fill();

      ctx.fillStyle = type === 'nathaniel' ? '#d9383a' : '#261c17';
      ctx.beginPath();
      ctx.ellipse(-5, 22 + legSwing * 0.3, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 22 - legSwing * 0.3, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Torso & arms
    drawFrontBackTorso(ctx, type, false, legSwing, pouncing, kurdeActive, working, workWiggle);

    // Back hair behind face
    if (type === 'anika') {
      ctx.fillStyle = '#5c3322';
      ctx.beginPath(); ctx.ellipse(0, -13, 14, 13, 0, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'cioci') {
      ctx.fillStyle = '#291c18';
      ctx.beginPath(); ctx.ellipse(0, -12, 14.5, 14, 0, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'babci') {
      ctx.fillStyle = '#d6dbe0';
      ctx.beginPath(); ctx.arc(0, -27, 6.2, 0, Math.PI * 2); ctx.fill();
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
    ctx.fillStyle = type === 'nathaniel' ? '#2c3e58' : type === 'daddy' ? '#2e353d' : '#3a2d36';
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
      // Long flowing chestnut hair cascading down her back!
      ctx.fillStyle = '#5c3322';
      ctx.beginPath(); ctx.arc(0, -16, 12.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-12, -16, 24, 24, 10); ctx.fill();
      ctx.strokeStyle = '#7d4a34'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-5, -14); ctx.lineTo(-5, 4);
      ctx.moveTo(4, -14);  ctx.lineTo(4, 4);
      ctx.stroke();
    } else if (type === 'cioci') {
      // Dark flowing hair + red scarf knot & tail clearly visible on back!
      ctx.fillStyle = '#291c18';
      ctx.beginPath(); ctx.arc(0, -16, 12.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-12.5, -16, 25, 22, 10); ctx.fill();
      ctx.strokeStyle = '#45312b'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, -14); ctx.lineTo(-4, 2);
      ctx.moveTo(4, -14);  ctx.lineTo(4, 2);
      ctx.stroke();
      // Red scarf draped on back
      ctx.fillStyle = '#d9383a';
      ctx.beginPath(); ctx.roundRect(-9, -4, 18, 6, 3); ctx.fill();
      ctx.fillRect(-3, 0, 6, 13);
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
    ctx.fillStyle = type === 'nathaniel' ? '#2c3e58' : type === 'daddy' ? '#2e353d' : '#3a2d36';
    ctx.beginPath(); ctx.roundRect(-3 + stride * 0.6, 10, 6, 12, 3); ctx.fill();
    ctx.fillStyle = type === 'nathaniel' ? '#d9383a' : '#2a1f19';
    ctx.beginPath(); ctx.ellipse(stride * 0.6 + 2, 22, 5.4, 2.9, 0, 0, Math.PI * 2); ctx.fill();

    // Side torso (slightly slimmer profile)
    const torsoCol =
      type === 'nathaniel' ? '#cc2e34' :
      type === 'daddy'     ? '#b3282b' :
      type === 'anika'     ? '#8f2448' :
      type === 'cioci'     ? '#136b53' : '#79468a';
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
      ctx.fillStyle = '#fff3de'; ctx.fillRect(4, -5, 5, 17);
    } else if (type === 'cioci') {
      ctx.fillStyle = '#d9383a'; ctx.beginPath(); ctx.roundRect(-7, -7, 16, 6, 3); ctx.fill();
      ctx.fillRect(3, -3, 5, 12);
    } else if (type === 'babci') {
      ctx.fillStyle = '#fff5e4'; ctx.beginPath(); ctx.roundRect(2, 1, 7, 13, 3); ctx.fill();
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
        ctx.beginPath(); ctx.arc(0, 1, 1.6, 0, Math.PI * 2); ctx.arc(0, 7, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      drawArms(ctx, '#8f2448', 4.8, 11, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'cioci') {
      ctx.fillStyle = '#136b53';
      ctx.beginPath(); ctx.roundRect(-12, -5, 24, 20, 8); ctx.fill();
      if (!isBack) {
        ctx.fillStyle = '#d9383a';
        ctx.beginPath(); ctx.roundRect(-10, -7, 20, 6, 3); ctx.fill();
        ctx.fillRect(3, -3, 5, 13);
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
