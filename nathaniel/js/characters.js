// Expressive Character Renderer, Family NPCs & Start-Screen Portraits
(function (global) {
  'use strict';

  const CHAR_META = {
    nathaniel: { name: 'Nathaniel', tagBg: '#1d7a46', tagBorder: '#ffe27a', scale: 0.88 },
    daddy:     { name: 'Daddy',     tagBg: '#a62629', tagBorder: '#ffd24d', scale: 1.12 },
    anika:     { name: 'Anika',     tagBg: '#9e2b58', tagBorder: '#ffc2d9', scale: 1.03 },
    cioci:     { name: 'Cioci',     tagBg: '#156b59', tagBorder: '#9bf6df', scale: 1.04 },
    babci:     { name: 'Babci',     tagBg: '#6c3b7a', tagBorder: '#f0c4ff', scale: 0.98 },
  };

  function drawCharacterSprite(ctx, type, x, y, opts = {}) {
    const {
      facing = 0,
      walkPhase = 0,
      hidden = false,
      sneaking = false,
      pouncing = false,
      pounceArc = 0,
      kurdeActive = false,
      time = 0,
      portrait = false,
    } = opts;

    const meta = CHAR_META[type] || CHAR_META.nathaniel;
    const sc = portrait ? 1.08 : meta.scale;
    const bob = portrait ? 0 : Math.abs(Math.sin(walkPhase)) * (sneaking ? 1.8 : 3.5);
    const jumpY = pouncing ? Math.sin(pounceArc * Math.PI) * 22 : 0;
    const crouchY = (sneaking || hidden) && !pouncing ? 4 : 0;
    const shakeX = kurdeActive ? Math.sin(time * 38) * 2.5 : 0;

    ctx.save();
    ctx.translate(x + shakeX, y - bob - jumpY + crouchY);
    ctx.scale(sc, sc);

    // Ground shadow
    if (!portrait) {
      ctx.fillStyle = hidden ? 'rgba(20, 48, 110, 0.45)' : 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 22 + bob + jumpY - crouchY, 17, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stealth twilight cloak tint when hidden
    if (hidden && !portrait) {
      ctx.globalAlpha = 0.76;
      // Soft moonlight stealth ring
      ctx.strokeStyle = 'rgba(130, 188, 255, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 22 + bob - crouchY, 21, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const legSwing = portrait ? 0 : Math.sin(walkPhase) * 4.5;

    // Legs / Shoes
    if (!portrait) {
      ctx.fillStyle = type === 'nathaniel' ? '#2c3e58' : type === 'daddy' ? '#2e353d' : '#3a2d36';
      ctx.beginPath();
      ctx.roundRect(-8, 10 + legSwing * 0.4, 6, 12, 3);
      ctx.roundRect(2, 10 - legSwing * 0.4, 6, 12, 3);
      ctx.fill();

      // Little shoes
      ctx.fillStyle = type === 'nathaniel' ? '#d9383a' : '#261c17';
      ctx.beginPath();
      ctx.ellipse(-5, 22 + legSwing * 0.3, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 22 - legSwing * 0.3, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // ==================== TORSO & OUTFITS ====================
    if (type === 'nathaniel') {
      // Slim 7yo boy in cozy red & green knit Christmas sweater
      ctx.fillStyle = '#cc2e34';
      ctx.beginPath();
      ctx.roundRect(-11, -5, 22, 18, 7);
      ctx.fill();
      // Green festive band & cream snowflake dots
      ctx.fillStyle = '#1f7a49';
      ctx.fillRect(-10, 1, 20, 6);
      ctx.fillStyle = '#fff8e7';
      [-6, 0, 6].forEach((dx) => {
        ctx.beginPath();
        ctx.arc(dx, 4, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });
      // Arms (raised if pouncing!)
      ctx.strokeStyle = '#cc2e34';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (pouncing) {
        ctx.moveTo(-10, -2); ctx.lineTo(-18, -14);
        ctx.moveTo(10, -2);  ctx.lineTo(18, -14);
      } else {
        ctx.moveTo(-10, -1); ctx.lineTo(-14, 9 - legSwing * 0.4);
        ctx.moveTo(10, -1);  ctx.lineTo(14, 9 + legSwing * 0.4);
      }
      ctx.stroke();
    } else if (type === 'daddy') {
      // Festive tartan plaid shirt
      ctx.fillStyle = '#b3282b';
      ctx.beginPath();
      ctx.roundRect(-14, -6, 28, 20, 8);
      ctx.fill();
      ctx.strokeStyle = '#1c6b40';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-5, -5); ctx.lineTo(-5, 13);
      ctx.moveTo(5, -5);  ctx.lineTo(5, 13);
      ctx.moveTo(-13, 4); ctx.lineTo(13, 4);
      ctx.stroke();
      // Arms (waving if kurde!)
      ctx.strokeStyle = '#b3282b';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (kurdeActive) {
        ctx.moveTo(-13, -2); ctx.lineTo(-22, -14);
        ctx.moveTo(13, -2);  ctx.lineTo(22, -14);
      } else {
        ctx.moveTo(-13, -1); ctx.lineTo(-17, 10);
        ctx.moveTo(13, -1);  ctx.lineTo(17, 10);
      }
      ctx.stroke();
    } else if (type === 'anika') {
      // Cozy cream & burgundy Christmas cardigan
      ctx.fillStyle = '#8f2448';
      ctx.beginPath();
      ctx.roundRect(-12, -5, 24, 19, 8);
      ctx.fill();
      ctx.fillStyle = '#fff3de';
      ctx.fillRect(-4, -5, 8, 18);
      ctx.fillStyle = '#ffd24d';
      ctx.beginPath();
      ctx.arc(0, 1, 1.6, 0, Math.PI * 2);
      ctx.arc(0, 7, 1.6, 0, Math.PI * 2);
      ctx.fill();
      // Arms
      ctx.strokeStyle = '#8f2448';
      ctx.lineWidth = 4.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, -1); ctx.lineTo(-15, 9);
      ctx.moveTo(11, -1);  ctx.lineTo(15, 9);
      ctx.stroke();
    } else if (type === 'cioci') {
      // Stylish emerald Christmas coat + bright red scarf
      ctx.fillStyle = '#136b53';
      ctx.beginPath();
      ctx.roundRect(-12, -5, 24, 20, 8);
      ctx.fill();
      // Red festive scarf
      ctx.fillStyle = '#d9383a';
      ctx.beginPath();
      ctx.roundRect(-10, -7, 20, 6, 3);
      ctx.fill();
      ctx.fillRect(3, -3, 5, 13);
      // Arms
      ctx.strokeStyle = '#136b53';
      ctx.lineWidth = 4.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, -1); ctx.lineTo(-15, 9);
      ctx.moveTo(11, -1);  ctx.lineTo(15, 9);
      ctx.stroke();
    } else if (type === 'babci') {
      // Warm plum-lavender shawl & cozy cream apron
      ctx.fillStyle = '#79468a';
      ctx.beginPath();
      ctx.roundRect(-13, -5, 26, 20, 9);
      ctx.fill();
      ctx.fillStyle = '#fff5e4';
      ctx.beginPath();
      ctx.roundRect(-7, 2, 14, 13, 4);
      ctx.fill();
      // Warm shawl collar
      ctx.strokeStyle = '#d8b4e8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -4, 9, 0.2, Math.PI - 0.2);
      ctx.stroke();
      // Arms
      ctx.strokeStyle = '#79468a';
      ctx.lineWidth = 4.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, 0); ctx.lineTo(-16, 9);
      ctx.moveTo(12, 0);  ctx.lineTo(16, 9);
      ctx.stroke();
    }

    // ==================== HEAD, HAIR & FACE ====================
    const lookX = portrait ? 0 : Math.cos(facing) * 2.5;
    const lookY = portrait ? 0 : Math.sin(facing) * 1.5;

    // Back hair for Anika / Cioci / Babci
    if (type === 'anika') {
      ctx.fillStyle = '#5c3322';
      ctx.beginPath();
      ctx.ellipse(0, -13, 14, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'cioci') {
      ctx.fillStyle = '#291c18';
      ctx.beginPath();
      ctx.ellipse(0, -12, 14.5, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'babci') {
      // Cute silver bun on top!
      ctx.fillStyle = '#d6dbe0';
      ctx.beginPath();
      ctx.arc(0, -27, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a4aeb8';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Head skin
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath();
    ctx.arc(0, -15, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 120, 130, 0.35)';
    ctx.beginPath();
    ctx.arc(-6 + lookX * 0.4, -12.5, 2.5, 0, Math.PI * 2);
    ctx.arc(6 + lookX * 0.4, -12.5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Hair front / style
    if (type === 'nathaniel') {
      // Light blond verging on light brown (dirty blond / honey brown) tousled 7yo hair!
      ctx.fillStyle = '#c49b5c';
      ctx.beginPath();
      ctx.arc(0, -18, 12, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
      // Playful tousled tufts & golden highlight
      ctx.beginPath();
      ctx.moveTo(-10, -21); ctx.lineTo(-5, -28); ctx.lineTo(0, -23);
      ctx.lineTo(4, -29);   ctx.lineTo(9, -22);  ctx.lineTo(11, -18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e6c885';
      ctx.beginPath();
      ctx.arc(-2, -23, 4.5, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (type === 'daddy') {
      ctx.fillStyle = '#4a3121';
      ctx.beginPath();
      ctx.arc(0, -18, 12, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      // Friendly short beard
      ctx.fillStyle = 'rgba(74, 49, 33, 0.65)';
      ctx.beginPath();
      ctx.arc(0, -11.5, 9.5, 0.15, Math.PI - 0.15);
      ctx.fill();
    } else if (type === 'anika') {
      ctx.fillStyle = '#6b3b26';
      ctx.beginPath();
      ctx.arc(0, -18, 12.2, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
    } else if (type === 'cioci') {
      ctx.fillStyle = '#291c18';
      ctx.beginPath();
      ctx.arc(0, -18, 12.2, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
    } else if (type === 'babci') {
      ctx.fillStyle = '#dfe4ea';
      ctx.beginPath();
      ctx.arc(0, -18, 12.2, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
    }

    // Eyes
    ctx.fillStyle = '#1f1b18';
    ctx.beginPath();
    ctx.arc(-3.8 + lookX, -15 + lookY * 0.5, 1.7, 0, Math.PI * 2);
    ctx.arc(3.8 + lookX, -15 + lookY * 0.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
    // Eye sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.3 + lookX, -15.6 + lookY * 0.5, 0.65, 0, Math.PI * 2);
    ctx.arc(3.3 + lookX, -15.6 + lookY * 0.5, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Babci's cute round glasses
    if (type === 'babci') {
      ctx.strokeStyle = '#d4a644';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-3.8 + lookX, -15 + lookY * 0.5, 3.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3.8 + lookX, -15 + lookY * 0.5, 3.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.2 + lookX, -15 + lookY * 0.5);
      ctx.lineTo(0.2 + lookX, -15 + lookY * 0.5);
      ctx.stroke();
    }

    // Mouth / expression
    ctx.strokeStyle = '#703526';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (kurdeActive) {
      // Funny shocked "O" mouth when yelling Kurde!
      ctx.fillStyle = '#702020';
      ctx.arc(lookX * 0.6, -10.2, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (pouncing) {
      // Big triumphant shout smile!
      ctx.fillStyle = '#702020';
      ctx.arc(lookX * 0.5, -10.5, 3.2, 0, Math.PI);
      ctx.fill();
    } else {
      ctx.arc(lookX * 0.5, -11.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();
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
    const bw = Math.min(260, tw + paddingX * 2);
    const bh = 30;
    const bx = x - bw / 2;
    const by = y - 92;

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

    // Tail triangle
    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    ctx.moveTo(x - 6, by + bh - 1);
    ctx.lineTo(x + 6, by + bh - 1);
    ctx.lineTo(x, by + bh + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isAlert ? '#b31b1d' : isEuro ? '#8f4f00' : '#1b2b23';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, by + bh / 2 + 0.5, bw - 12);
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
    drawCharacterSprite,
    drawNameTag,
    drawSpeechBubble,
    renderStartPortraits,
  };
})(window);
