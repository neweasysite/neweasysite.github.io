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

  // v2.0.50: Cioci's ombre hair — light honey at the crown melting
  // down to dark brown at the ends, NO fringe (centre parting, open
  // forehead, hair swept to the sides), and in profile a swept band
  // + tapered fall down her back instead of a solid helmet cap.
  // Darken a hex colour — sleeves are a shade darker than the shirt
  // in EVERY direction (side view since v2.0.52, front/back v2.0.54)
  function shadeColor(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * f);
    const g = Math.round(((n >> 8) & 255) * f);
    const b = Math.round((n & 255) * f);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  // The skin hand every character has in every direction (v2.0.52
  // side view; v2.0.54 front/back get the exact same hand)
  function drawHand(ctx, hx, hy) {
    ctx.fillStyle = '#ffd6b5';
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.5)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(hx, hy, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // v2.0.57: Nathaniel's real haircut, taken from the preloader
  // poster (his original photo, redrawn): longer top combed over
  // from a parting on HIS LEFT side toward his right, short faded
  // sides, and a pale zigzag shaved into the fade above his LEFT
  // ear. His left is the viewer's right from the front and the
  // viewer's left from behind; the zigzag shows in the front,
  // back and LEFT profile only — never in the right profile.
  const NAT_HAIR_TOP = '#b0824a';   // poster blond-brown top
  const NAT_HAIR_LIGHT = '#dcb878'; // combed-over highlight
  function natFadeGradient(ctx, topY, bottomY) {
    // short faded sides: darker where they meet the top,
    // paler toward the skin at the bottom
    const g = ctx.createLinearGradient(0, topY, 0, bottomY);
    g.addColorStop(0, '#bd9257');
    g.addColorStop(1, '#d3ac72');
    return g;
  }
  function drawNatZigzag(ctx, pts, recessed) {
    // the shaved zigzag: a pale skin line with a soft groove
    // shadow under it so it still reads at game size.
    // v2.0.58: from the front, back and while hiding it is
    // shaved in, not a sticker stuck on — one pixel wide, gently
    // concave, NO brown outline: the same pale colour as the
    // zigzag generally, just without the outline. The side
    // profile keeps the v2.0.57 line as-is.
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (recessed) {
      ctx.strokeStyle = '#ffe2b8'; ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      return;
    }
    ctx.strokeStyle = 'rgba(122, 84, 40, 0.45)'; ctx.lineWidth = 2.9;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.strokeStyle = '#ffe2b8'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  // Front hair (also the peeking head, shifted by dy): faded
  // sides — wider on his left (viewer's right) where the temple
  // recedes and the zigzag sits — under a top mass swept from
  // the left parting down toward his right, fringe ending low
  // on the viewer's left, forehead open on the viewer's right.
  function drawNatHairFront(ctx, dy) {
    ctx.fillStyle = natFadeGradient(ctx, -27 + dy, -12 + dy);
    ctx.beginPath();
    ctx.moveTo(-11.5, -14 + dy);
    ctx.quadraticCurveTo(-12.2, -21 + dy, -7.5, -25.4 + dy);
    ctx.quadraticCurveTo(0, -28.4 + dy, 7.5, -25.4 + dy);
    ctx.quadraticCurveTo(12.2, -21 + dy, 11.5, -14 + dy);
    ctx.quadraticCurveTo(11.3, -12.6 + dy, 10.1, -13.1 + dy);
    ctx.quadraticCurveTo(9.0, -15.5 + dy, 8.2, -19.5 + dy); // his left temple recess
    ctx.quadraticCurveTo(7.3, -22.5 + dy, 5.2, -24.4 + dy);
    ctx.quadraticCurveTo(0, -25.2 + dy, -5, -24.6 + dy);
    ctx.quadraticCurveTo(-8.6, -23 + dy, -9.2, -19 + dy);
    ctx.quadraticCurveTo(-9.5, -15.5 + dy, -10.1, -13.1 + dy);
    ctx.quadraticCurveTo(-11.3, -12.6 + dy, -11.5, -14 + dy);
    ctx.closePath(); ctx.fill();
    // swept-over top mass
    ctx.fillStyle = NAT_HAIR_TOP;
    ctx.beginPath();
    ctx.moveTo(5.6, -24.4 + dy);
    ctx.quadraticCurveTo(6.4, -26.2 + dy, 4.4, -27.2 + dy);
    ctx.quadraticCurveTo(0, -28.9 + dy, -6.8, -27.7 + dy);
    ctx.quadraticCurveTo(-11.9, -26.4 + dy, -12.1, -21.8 + dy);
    ctx.quadraticCurveTo(-12.2, -19.4 + dy, -10.7, -18.7 + dy); // fringe tip, his right
    ctx.quadraticCurveTo(-6, -20.7 + dy, -0.5, -22.3 + dy);     // fringe edge sweeping up
    ctx.quadraticCurveTo(3.4, -23.5 + dy, 5.6, -24.4 + dy);
    ctx.closePath(); ctx.fill();
    // parting line on his left (viewer's right)
    ctx.strokeStyle = '#ecd3a4'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(5.3, -24.7 + dy);
    ctx.quadraticCurveTo(5.7, -26.4 + dy, 4.1, -27.9 + dy);
    ctx.stroke();
    // comb lines following the sweep toward his right
    ctx.strokeStyle = 'rgba(240, 205, 150, 0.55)'; ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(3.2, -26.6 + dy);
    ctx.quadraticCurveTo(-2.5, -27.3 + dy, -8.8, -25.2 + dy);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122, 84, 40, 0.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2.8, -25.2 + dy);
    ctx.quadraticCurveTo(-3, -25.6 + dy, -9.3, -22.9 + dy);
    ctx.moveTo(1.8, -23.9 + dy);
    ctx.quadraticCurveTo(-3.6, -24 + dy, -8.9, -21.3 + dy);
    ctx.stroke();
    // zigzag in the fade above his LEFT ear (viewer's right);
    // v2.0.58 recessed groove, pulled inside the hair silhouette
    // so it never pokes out past the fade (front + peeking/hiding)
    drawNatZigzag(ctx, [
      [7.6, -15.8 + dy], [10.0, -20.4 + dy],
      [8.9, -16.9 + dy], [10.7, -19.2 + dy],
    ], true);
  }

  function ciociOmbre(ctx, topY, bottomY) {
    const g = ctx.createLinearGradient(0, topY, 0, bottomY);
    g.addColorStop(0, '#ecca96');
    g.addColorStop(0.38, '#bd8a52');
    g.addColorStop(0.72, '#5d3a22');
    g.addColorStop(1, '#241610');
    return g;
  }

  // Front: skin column from under the chin to the collar/scarf line
  // (the head circle drawn next covers its top).
  function drawNeckFront(ctx, bottomY) {
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath(); ctx.roundRect(-4.1, -8, 8.2, bottomY + 8, 3); ctx.fill();
    ctx.fillStyle = '#f0be99'; // soft shadow right under the chin
    ctx.beginPath(); ctx.ellipse(0, -3.4, 3.8, 1.6, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.4)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-4.1, -3); ctx.lineTo(-4.1, bottomY - 0.7);
    ctx.moveTo(4.1, -3);  ctx.lineTo(4.1, bottomY - 0.7);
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
    ctx.beginPath(); ctx.roundRect(0.2, -9, 5.6, bottomY + 9, 2.6); ctx.fill();
    ctx.fillStyle = '#f0be99'; // jaw shadow
    ctx.beginPath(); ctx.ellipse(3, -4.4, 2.8, 1.4, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.4)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(5.8, -3.5); ctx.lineTo(5.8, bottomY - 0.4); ctx.stroke();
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

    // v2.0.57: same poster haircut as the front view (head
    // centre here is y=1 instead of y=-15, hence dy=16),
    // zigzag above his left ear on the viewer's right
    drawNatHairFront(ctx, 16);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-6.2 + lookX * 0.4, 2 + lookY * 0.3, 3.1, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(6.2 + lookX * 0.4,  2 + lookY * 0.3, 3.1, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1f1b18';
    ctx.beginPath();
    ctx.arc(-6.2 + lookX * 0.85, 2 + lookY * 0.6, 1.7, 0, Math.PI * 2);
    ctx.arc(6.2 + lookX * 0.85,  2 + lookY * 0.6, 1.7, 0, Math.PI * 2);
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
      jumpHeight = 24, // v2.0.59: sofa bounces arc higher than a pounce hop
      squash = 0,      // v2.0.59: 0..1 cushion landing squash (feet stay planted)
    } = opts;

    const dir = portrait ? 'down' : (forceDir || angleToDir(facing));
    const meta = CHAR_META[type] || CHAR_META.nathaniel;
    const sc = portrait ? 1.08 : meta.scale;
    const bob = portrait ? 0 : Math.abs(Math.sin(walkPhase)) * 3.2;
    const jumpY = pouncing ? Math.sin(pounceArc * Math.PI) * jumpHeight : 0;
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

    // v2.0.59: landing squash around the feet (shadow above stays put)
    if (squash > 0.01) {
      ctx.translate(0, 22);
      ctx.scale(1 + 0.16 * squash, 1 - 0.2 * squash);
      ctx.translate(0, -22);
    }

    if (dir === 'left' || dir === 'right') {
      ctx.save();
      if (dir === 'left') ctx.scale(-1, 1); // Mirror right-profile cleanly to left!
      // v2.0.57: which side of the character faces the viewer —
      // Nathaniel's zigzag/parting live on his left side only,
      // so the mirrored profile must know it is the left one
      drawSideProfile(ctx, type, walkPhase, pouncing, kurdeActive, working, workWiggle, dir);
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
      // v2.0.50 ombre, NO ponytails: one hair sheet behind her head
      // and shoulders, light crown -> dark hem at shoulder level
      ctx.fillStyle = ciociOmbre(ctx, -28, 3);
      ctx.beginPath(); ctx.ellipse(0, -15, 14.5, 12.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-14.2, -18);
      ctx.quadraticCurveTo(-15.6, -6, -14.8, 1.2);
      ctx.quadraticCurveTo(-10, 3.4, 0, 2.6);
      ctx.quadraticCurveTo(10, 3.4, 14.8, 1.2);
      ctx.quadraticCurveTo(15.6, -6, 14.2, -18);
      ctx.quadraticCurveTo(7, -22, 0, -22);
      ctx.quadraticCurveTo(-7, -22, -14.2, -18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 230, 190, 0.3)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-13.4, -13); ctx.quadraticCurveTo(-14, -6, -13.6, -0.5);
      ctx.moveTo(13.4, -13); ctx.quadraticCurveTo(14, -6, 13.6, -0.5);
      ctx.stroke();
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
      // dark bob framing her face, sides only, tops tucked up
      // under the hat brim so the hair clearly comes out of the hat
      ctx.fillStyle = '#3a2415';
      ctx.beginPath(); ctx.ellipse(0, -15, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-14.5, -18.6, 6, 18.6, 3);
      ctx.roundRect(8.5, -18.6, 6, 18.6, 3);
      ctx.fill();
    }

    // v2.0.42: the neck itself, chin to collar (scarf sits lower now)
    if (NECK_TYPES[type]) {
      drawNeckFront(ctx, type === 'cioci' ? 3.7 : type === 'lena' ? 3.3 : 1.5);
      if (type === 'anika') {
        // cardigan V opening delineating the base of her neck
        ctx.strokeStyle = '#8f2448'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-4.1, 0.2); ctx.lineTo(0, 2.6); ctx.lineTo(4.1, 0.2);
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
    ctx.arc(-7.8, -11.6, 2.5, 0, Math.PI * 2);
    ctx.arc(7.8, -11.6, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Front hair & beard
    if (type === 'nathaniel') {
      // v2.0.57: poster haircut — ears under the fade, swept
      // top from his left parting, zigzag above his left ear
      ctx.fillStyle = '#f5c7a3';
      ctx.beginPath();
      ctx.arc(-11.4, -14.4, 2.3, 0, Math.PI * 2);
      ctx.arc(11.4, -14.4, 2.3, 0, Math.PI * 2);
      ctx.fill();
      drawNatHairFront(ctx, 0);
    } else if (type === 'daddy') {
      // v2.0.1: almost bald buzzcut, clean-shaven
      ctx.fillStyle = 'rgba(74, 49, 33, 0.16)';
      ctx.beginPath(); ctx.arc(0, -16, 11.6, Math.PI * 1.08, Math.PI * 1.92); ctx.fill();
    } else if (type === 'anika') {
      // v2.0.55: NO axe-cut fringe — side parting, forehead open,
      // hair swept out to the sides; her eyes sit on skin, not hair
      ctx.fillStyle = '#6b3b26';
      ctx.beginPath();
      ctx.moveTo(2.6, -26.8);
      ctx.quadraticCurveTo(-3, -27.6, -8.6, -24.6);
      ctx.quadraticCurveTo(-12, -21.5, -12, -16);
      ctx.quadraticCurveTo(-12, -13.2, -10.9, -12.6);
      ctx.quadraticCurveTo(-10.2, -17.5, -6.4, -21.2);
      ctx.quadraticCurveTo(-2, -24.3, 2.6, -24.9);
      ctx.closePath();
      ctx.moveTo(2.6, -26.8);
      ctx.quadraticCurveTo(7, -27.2, 10, -24);
      ctx.quadraticCurveTo(12.2, -21, 12, -16);
      ctx.quadraticCurveTo(12, -13.2, 10.9, -12.6);
      ctx.quadraticCurveTo(10.3, -17.8, 7.6, -21.6);
      ctx.quadraticCurveTo(4.8, -24.2, 2.6, -24.9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(50, 28, 16, 0.6)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(2.6, -26.7); ctx.lineTo(2.6, -25.1); ctx.stroke(); // parting
      ctx.strokeStyle = 'rgba(220, 160, 110, 0.35)'; ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(0.6, -25.9); ctx.quadraticCurveTo(-4.6, -25.4, -8.8, -21.6);
      ctx.moveTo(4.6, -25.9); ctx.quadraticCurveTo(7.6, -25.2, 9.8, -21.8);
      ctx.stroke();
    } else if (type === 'cioci') {
      // v2.0.50: NO fringe — centre parting, forehead open, two
      // light-to-dark panels swept out to the sides of her face.
      // v2.0.56: each panel sits immediately behind her blush,
      // then ROUNDS inward under it and hugs her cheek and jaw.
      // It must not continue as a thin vertical strip outside the
      // face: below the blush the inner edge curves in toward
      // the chin, so the hair visibly frames the whole cheek.
      ctx.fillStyle = ciociOmbre(ctx, -28.5, -4);
      ctx.beginPath();
      ctx.moveTo(0, -27.6);
      ctx.quadraticCurveTo(-6.5, -27.8, -10.2, -23.4);
      ctx.quadraticCurveTo(-12.3, -20.4, -12.25, -14);
      ctx.quadraticCurveTo(-12.25, -8.5, -11.15, -4.9);
      ctx.quadraticCurveTo(-10.2, -3.9, -8.55, -4.35);
      ctx.quadraticCurveTo(-9.25, -6.4, -9.85, -8.9);
      ctx.quadraticCurveTo(-10.35, -11.2, -10.25, -15);
      ctx.quadraticCurveTo(-9.9, -19.5, -5.6, -22.6);
      ctx.quadraticCurveTo(-2.4, -24.2, 0, -24.6);
      ctx.closePath();
      ctx.moveTo(0, -27.6);
      ctx.quadraticCurveTo(6.5, -27.8, 10.2, -23.4);
      ctx.quadraticCurveTo(12.3, -20.4, 12.25, -14);
      ctx.quadraticCurveTo(12.25, -8.5, 11.15, -4.9);
      ctx.quadraticCurveTo(10.2, -3.9, 8.55, -4.35);
      ctx.quadraticCurveTo(9.25, -6.4, 9.85, -8.9);
      ctx.quadraticCurveTo(10.35, -11.2, 10.25, -15);
      ctx.quadraticCurveTo(9.9, -19.5, 5.6, -22.6);
      ctx.quadraticCurveTo(2.4, -24.2, 0, -24.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(70, 42, 22, 0.65)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -27.5); ctx.lineTo(0, -24.8); ctx.stroke(); // parting
      ctx.strokeStyle = 'rgba(255, 238, 205, 0.32)'; ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-1.8, -26.4); ctx.quadraticCurveTo(-6, -25.6, -9.4, -21.8);
      ctx.quadraticCurveTo(-11.25, -15, -11.15, -9.5);
      ctx.quadraticCurveTo(-11, -6.8, -10.05, -5.15);
      ctx.moveTo(1.8, -26.4); ctx.quadraticCurveTo(6, -25.6, 9.4, -21.8);
      ctx.quadraticCurveTo(11.25, -15, 11.15, -9.5);
      ctx.quadraticCurveTo(11, -6.8, 10.05, -5.15);
      ctx.stroke();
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
      // v2.0.55: NO axe-cut fringe — her hair parts in the middle
      // and spreads in a semicircle to the right and left, then
      // comes down right past her blush, framing cheeks and jaw
      ctx.fillStyle = '#8a4a26';
      ctx.beginPath();
      ctx.moveTo(0, -27.6);
      ctx.quadraticCurveTo(-6.5, -27.8, -10.2, -23.4);
      ctx.quadraticCurveTo(-12.3, -20.4, -12.2, -14);
      ctx.quadraticCurveTo(-12.1, -8, -11, -4.6);
      ctx.quadraticCurveTo(-10.3, -4.3, -10.35, -7.5);
      ctx.quadraticCurveTo(-10.45, -11, -10.2, -15);
      ctx.quadraticCurveTo(-9.9, -19.5, -5.6, -22.6);
      ctx.quadraticCurveTo(-2.4, -24.2, 0, -24.6);
      ctx.closePath();
      ctx.moveTo(0, -27.6);
      ctx.quadraticCurveTo(6.5, -27.8, 10.2, -23.4);
      ctx.quadraticCurveTo(12.3, -20.4, 12.2, -14);
      ctx.quadraticCurveTo(12.1, -8, 11, -4.6);
      ctx.quadraticCurveTo(10.3, -4.3, 10.35, -7.5);
      ctx.quadraticCurveTo(10.45, -11, 10.2, -15);
      ctx.quadraticCurveTo(9.9, -19.5, 5.6, -22.6);
      ctx.quadraticCurveTo(2.4, -24.2, 0, -24.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(60, 30, 14, 0.6)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -27.5); ctx.lineTo(0, -24.8); ctx.stroke(); // parting
      ctx.strokeStyle = 'rgba(235, 170, 110, 0.4)'; ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-1.8, -26.4); ctx.quadraticCurveTo(-6, -25.6, -9.4, -21.8);
      ctx.quadraticCurveTo(-11.2, -15, -11.1, -7);
      ctx.moveTo(1.8, -26.4); ctx.quadraticCurveTo(6, -25.6, 9.4, -21.8);
      ctx.quadraticCurveTo(11.2, -15, 11.1, -7);
      ctx.stroke();
      // pink earmuffs
      ctx.fillStyle = '#ff7ab8';
      ctx.beginPath(); ctx.arc(-11.5, -15, 4.6, 0, Math.PI * 2); ctx.arc(11.5, -15, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -16.5, 11.8, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else if (type === 'lena') {
      // v2.0.55: NO fringe under the hat — forehead open, eyes on
      // skin; her bob only frames the sides, out from under the hat
      // yellow bobble hat
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(0, -20.5, 11.6, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
      ctx.fillRect(-11.6, -22.5, 23.2, 4.4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -31.5, 4.2, 0, Math.PI * 2); ctx.fill();
    }

    // Two eyes + sparkle — v2.0.54: pushed out toward the edge of
    // the face (they used to sit in the middle of it)
    ctx.fillStyle = '#1f1b18';
    ctx.beginPath();
    ctx.arc(-6.4, -14.8, 1.75, 0, Math.PI * 2);
    ctx.arc(6.4, -14.8, 1.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-6.9, -15.4, 0.65, 0, Math.PI * 2);
    ctx.arc(5.9, -15.4, 0.65, 0, Math.PI * 2);
    ctx.fill();

    if (type === 'babci') {
      ctx.strokeStyle = '#d4a644'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(-6.4, -14.8, 3.6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(6.4, -14.8, 3.6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2.8, -14.8); ctx.lineTo(2.8, -14.8); ctx.stroke();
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

    // Subtle ears sticking out sides of back-of-head (v2.0.51:
    // not for the long-haired girls — their hair covers the ears)
    if (!NECK_TYPES[type]) {
      ctx.fillStyle = '#f5c7a3';
      ctx.beginPath();
      ctx.arc(-11.2, -15, 2.4, 0, Math.PI * 2);
      ctx.arc(11.2, -15, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // FULL BACK OF HEAD & HAIR (ZERO eyes, ZERO face!)
    if (type === 'nathaniel') {
      // v2.0.57: poster haircut from behind — faded back and
      // sides, swept top mass, parting on his left (viewer's
      // left from behind), zigzag above his left ear
      ctx.fillStyle = natFadeGradient(ctx, -27, -4);
      ctx.beginPath(); ctx.arc(0, -15.5, 11.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = NAT_HAIR_TOP;
      ctx.beginPath();
      ctx.moveTo(-5.4, -24.2);
      ctx.quadraticCurveTo(-6.2, -26.2, -4.2, -27.4);
      ctx.quadraticCurveTo(0.5, -28.9, 7, -27.6);
      ctx.quadraticCurveTo(11.9, -26.2, 12.1, -21.6);
      ctx.quadraticCurveTo(12.2, -18.9, 10.6, -18.2); // his right side, hair lower
      ctx.quadraticCurveTo(5, -19.4, -0.5, -20.0);    // lower edge across the back
      ctx.quadraticCurveTo(-4.6, -20.3, -6.6, -19.6);
      ctx.quadraticCurveTo(-7.6, -22, -5.4, -24.2);   // left edge clears the zigzag
      ctx.closePath(); ctx.fill();
      // parting on his left (viewer's left from behind)
      ctx.strokeStyle = '#ecd3a4'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-5.1, -24.6);
      ctx.quadraticCurveTo(-5.5, -26.3, -4, -27.7);
      ctx.stroke();
      // comb lines sweeping toward his right (viewer's right)
      ctx.strokeStyle = 'rgba(240, 205, 150, 0.55)'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-3.4, -26.4);
      ctx.quadraticCurveTo(2.5, -27.2, 8.8, -25);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(122, 84, 40, 0.35)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3, -25);
      ctx.quadraticCurveTo(3, -25.4, 9.4, -22.6);
      ctx.stroke();
      // zigzag in the fade above his LEFT ear (viewer's left);
      // v2.0.58 recessed groove inside the silhouette, as in front
      drawNatZigzag(ctx, [
        [-7.6, -15.8], [-10.0, -20.4], [-8.9, -16.9], [-10.7, -19.2],
      ], true);
      // faded nape hairline + nape of neck
      ctx.strokeStyle = 'rgba(122, 84, 40, 0.4)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(0, -15.5, 10.4, Math.PI * 0.28, Math.PI * 0.72); ctx.stroke();
      ctx.fillStyle = '#f0be99';
      ctx.beginPath(); ctx.ellipse(0, -4.8, 3.6, 1.9, 0, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'daddy') {
      // v2.0.1: bald back of head with faint buzz shadow
      ctx.fillStyle = '#ffd6b5';
      ctx.beginPath(); ctx.arc(0, -15.5, 11.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(74, 49, 33, 0.16)';
      ctx.beginPath(); ctx.arc(0, -15.5, 11.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0be99';
      ctx.fillRect(-4, -5.5, 8, 2.5);
    } else if (type === 'anika') {
      // v2.0.51: ONE sheet of long hair down her back (no two
      // separate strands — those read as ponytails), wavy hem
      ctx.fillStyle = '#5c3322';
      ctx.beginPath(); ctx.ellipse(0, -17, 12.8, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-12.8, -15);
      ctx.quadraticCurveTo(-13.6, -4, -12.6, 4.6);
      ctx.quadraticCurveTo(-8, 6.8, -4, 5.4);
      ctx.quadraticCurveTo(0, 7, 4, 5.4);
      ctx.quadraticCurveTo(8, 6.8, 12.6, 4.6);
      ctx.quadraticCurveTo(13.6, -4, 12.8, -15);
      ctx.quadraticCurveTo(6, -18, 0, -18);
      ctx.quadraticCurveTo(-6, -18, -12.8, -15);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(190, 130, 90, 0.28)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, -24); ctx.quadraticCurveTo(-8, -12, -7.4, 2);
      ctx.moveTo(0, -26); ctx.quadraticCurveTo(0, -12, 0, 3);
      ctx.moveTo(7, -24); ctx.quadraticCurveTo(8, -12, 7.4, 2);
      ctx.stroke();
    } else if (type === 'cioci') {
      // v2.0.51: from behind it is simply her long hair — one
      // ombre sheet (light crown -> dark ends) falling well past
      // her shoulders down her back, wavy hem, NO ponytails and
      // no nape gap; the red scarf just peeks out under the hem
      ctx.fillStyle = '#d9383a';
      ctx.beginPath(); ctx.roundRect(-8.5, 6.5, 17, 5, 2.5); ctx.fill();
      ctx.fillStyle = ciociOmbre(ctx, -28.5, 9);
      ctx.beginPath(); ctx.ellipse(0, -17, 13, 11.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-13, -15);
      ctx.quadraticCurveTo(-13.9, -2, -12.8, 7.4);
      ctx.quadraticCurveTo(-8.5, 9.8, -4.2, 8.2);
      ctx.quadraticCurveTo(0, 10, 4.2, 8.2);
      ctx.quadraticCurveTo(8.5, 9.8, 12.8, 7.4);
      ctx.quadraticCurveTo(13.9, -2, 13, -15);
      ctx.quadraticCurveTo(6.5, -18.2, 0, -18.2);
      ctx.quadraticCurveTo(-6.5, -18.2, -13, -15);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 230, 190, 0.18)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7.5, -24.5); ctx.quadraticCurveTo(-8.6, -10, -7.8, 4.5);
      ctx.moveTo(-2.5, -26.5); ctx.quadraticCurveTo(-2.8, -10, -2.4, 5.5);
      ctx.moveTo(2.5, -26.5); ctx.quadraticCurveTo(2.8, -10, 2.4, 5.5);
      ctx.moveTo(7.5, -24.5); ctx.quadraticCurveTo(8.6, -10, 7.8, 4.5);
      ctx.stroke();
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
      // v2.0.51: one sheet of long chestnut hair down her back
      // (no two strands / ponytails), white collar peeking under
      // the hem, pink earmuffs on the sides
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.roundRect(-8, 6.5, 16, 4.6, 2.3); ctx.fill();
      ctx.fillStyle = '#7a3b1e';
      ctx.beginPath(); ctx.ellipse(0, -17, 12.8, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-12.8, -15);
      ctx.quadraticCurveTo(-13.6, -3, -12.6, 6.2);
      ctx.quadraticCurveTo(-8, 8.4, -4, 7);
      ctx.quadraticCurveTo(0, 8.6, 4, 7);
      ctx.quadraticCurveTo(8, 8.4, 12.6, 6.2);
      ctx.quadraticCurveTo(13.6, -3, 12.8, -15);
      ctx.quadraticCurveTo(6, -18, 0, -18);
      ctx.quadraticCurveTo(-6, -18, -12.8, -15);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(220, 150, 95, 0.3)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, -24); ctx.quadraticCurveTo(-8, -11, -7.4, 3.5);
      ctx.moveTo(0, -26); ctx.quadraticCurveTo(0, -11, 0, 4.5);
      ctx.moveTo(7, -24); ctx.quadraticCurveTo(8, -11, 7.4, 3.5);
      ctx.stroke();
      ctx.fillStyle = '#ff7ab8';
      ctx.beginPath(); ctx.arc(-11.5, -15, 4.6, 0, Math.PI * 2); ctx.arc(11.5, -15, 4.6, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'lena') {
      // v2.0.51: one dark bob sheet ending at her shoulders (no
      // two side strands), yellow hat + pompom, scarf peeking
      // out under the hem
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.roundRect(-8.5, 0.5, 17, 5, 2.5); ctx.fill();
      ctx.fillStyle = '#3a2415';
      ctx.beginPath(); ctx.ellipse(0, -16.5, 12.6, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-12.6, -14.5);
      ctx.quadraticCurveTo(-13.3, -6, -12.4, 0.6);
      ctx.quadraticCurveTo(-8, 2.6, -4, 1.4);
      ctx.quadraticCurveTo(0, 3, 4, 1.4);
      ctx.quadraticCurveTo(8, 2.6, 12.4, 0.6);
      ctx.quadraticCurveTo(13.3, -6, 12.6, -14.5);
      ctx.quadraticCurveTo(6, -17.5, 0, -17.5);
      ctx.quadraticCurveTo(-6, -17.5, -12.6, -14.5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(200, 150, 100, 0.28)'; ctx.lineWidth = 1.15; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6.5, -23.5); ctx.quadraticCurveTo(-7.4, -12, -6.8, -1.5);
      ctx.moveTo(6.5, -23.5); ctx.quadraticCurveTo(7.4, -12, 6.8, -1.5);
      ctx.stroke();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(0, -20, 11.8, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.fillRect(-11.8, -21.5, 23.6, 4.6);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -31, 4.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ==================== 3. SIDE VIEW (facing RIGHT; mirrored for LEFT) ====================
  // v2.0.52: NOT a realistic profile. It is the SAME front face
  // turned sideways: same round head, same black dot eye with the
  // same sparkle, same smile arc, same rosy cheek — features just
  // shifted toward the facing side, plus a normal little nose.
  // No eyebrows, no lashes, no almond eye, no lip colour: nobody
  // has those from the front, so nobody gets them from the side.
  // Arms swing clearly forward/back while walking, sleeves a shade
  // darker than the shirt so the motion reads against the torso,
  // with a skin hand at the end of each arm (v2.0.52, restored in
  // v2.0.54 after v2.0.53 slimmed them and dropped the hands).
  function drawSideProfile(ctx, type, walkPhase, pouncing, kurdeActive, working, workWiggle, visibleSide) {
    const stride = Math.sin(walkPhase) * 6.5;

    const torsoCol =
      type === 'nathaniel' ? '#cc2e34' :
      type === 'daddy'     ? '#b3282b' :
      type === 'anika'     ? '#8f2448' :
      type === 'cioci'     ? '#136b53' :
      type === 'remek'     ? '#a85b2a' :
      type === 'fixit'     ? '#e07b1f' :
      type === 'oliwia'    ? '#e75480' :
      type === 'lena'      ? '#1f9e8f' : '#79468a';

    // Sleeve shades: visibly darker than the shirt (a red arm on a
    // red shirt used to vanish completely), far arm darker still.
    const armNearCol = shadeColor(torsoCol, 0.68);
    const armFarCol = shadeColor(torsoCol, 0.48);

    // Arm targets: walking = big opposite swing (near arm against
    // the front leg, far arm against the back leg), hands well
    // clear of the torso silhouette at both extremes.
    let nearHand, farHand;
    if (pouncing || kurdeActive) {
      nearHand = [14, -11]; farHand = [-12.5, -9.5];
    } else if (working) {
      nearHand = [13.5, 1 + workWiggle]; farHand = [11, 4.5 - workWiggle];
    } else {
      nearHand = [-stride * 1.4, 9.5];
      farHand = [stride * 1.4, 9.5];
    }
    function drawSideArm(col, hand, width) {
      ctx.strokeStyle = col; ctx.lineWidth = width; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -1.5);
      ctx.quadraticCurveTo(hand[0] * 0.45, 3.5, hand[0], hand[1]);
      ctx.stroke();
      drawHand(ctx, hand[0], hand[1]);
    }

    // Back leg
    ctx.fillStyle = type === 'nathaniel' ? '#223147' : '#262b31';
    ctx.beginPath(); ctx.roundRect(-3 - stride * 0.85, 10, 6, 12, 3); ctx.fill();
    ctx.fillStyle = type === 'nathaniel' ? '#a62629' : '#1b1410';
    ctx.beginPath(); ctx.ellipse(-stride * 0.85 + 1, 22, 5.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();

    // Front leg
    ctx.fillStyle = type === 'nathaniel' ? '#2c3e58' : type === 'daddy' ? '#2e353d' :
      type === 'remek' ? '#4a3a28' : type === 'fixit' ? '#2456a6' : type === 'oliwia' ? '#7a1f4d' : type === 'lena' ? '#134e4a' : '#3a2d36';
    ctx.beginPath(); ctx.roundRect(-3 + stride * 0.85, 10, 6, 12, 3); ctx.fill();
    ctx.fillStyle = type === 'nathaniel' ? '#d9383a' : '#2a1f19';
    ctx.beginPath(); ctx.ellipse(stride * 0.85 + 2, 22, 5.4, 2.9, 0, 0, Math.PI * 2); ctx.fill();

    // Far arm behind the torso — shoulder hidden, swinging
    // forearm + hand emerge in front of / behind the body
    drawSideArm(armFarCol, farHand, 5);

    // Side torso (slightly slimmer than front/back)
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

    const hairCol =
      type === 'nathaniel' ? '#b0824a' :
      type === 'anika'     ? '#5c3322' :
      type === 'babci'     ? '#dfe4ea' :
      type === 'remek'     ? '#8d8172' :
      type === 'oliwia'    ? '#7a3b1e' :
      type === 'lena'      ? '#3a2415' : '#5c3322';
    const hairLight =
      type === 'anika'  ? 'rgba(190, 130, 90, 0.35)' :
      type === 'oliwia' ? 'rgba(220, 150, 95, 0.35)' :
      type === 'lena'   ? 'rgba(200, 150, 100, 0.32)' :
      type === 'babci'  ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 238, 205, 0.32)';

    // Long hair: ONE sheet falling down her back, behind the head
    // and over the back edge of the torso — never a ponytail,
    // never over the face (v2.0.51, kept)
    const sheetHem = type === 'cioci' ? 7 : type === 'oliwia' ? 8 :
                     type === 'anika' ? 5 : type === 'lena' ? 1 : null;
    if (sheetHem !== null) {
      ctx.fillStyle = type === 'cioci' ? ciociOmbre(ctx, -27, sheetHem) : hairCol;
      ctx.beginPath();
      ctx.moveTo(-3.5, -25.5);
      ctx.quadraticCurveTo(-11.5, -26, -13.2, -18);
      ctx.quadraticCurveTo(-14.2, -6, -13.6, sheetHem - 2);
      ctx.quadraticCurveTo(-10.5, sheetHem + 1.6, -7, sheetHem);
      ctx.quadraticCurveTo(-5.2, sheetHem - 2.5, -5.2, -7);
      ctx.quadraticCurveTo(-5.4, -18, -3.5, -25.5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hairLight; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10.6, -21); ctx.quadraticCurveTo(-11.8, -8, -11.2, sheetHem - 3.5);
      ctx.moveTo(-8, -23); ctx.quadraticCurveTo(-8.8, -9, -8.4, sheetHem - 3);
      ctx.stroke();
    }
    if (type === 'babci') {
      // silver bun at the back of her head
      ctx.fillStyle = '#d0d7df'; ctx.strokeStyle = '#9aa5b0'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(-13, -16.5, 5.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#d4a644'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-16.5, -19.5); ctx.lineTo(-9.5, -13.5); ctx.stroke();
    }
    if (type === 'fixit') {
      ctx.fillStyle = '#9aa3ab'; // grey hair over the nape
      ctx.beginPath(); ctx.roundRect(-12.5, -20, 8, 14, 4); ctx.fill();
    }

    // Neck / throat under the head, in front of the hair sheet
    if (NECK_TYPES[type]) {
      drawNeckSide(ctx, (type === 'cioci' || type === 'lena') ? 0.4 : 1);
    } else {
      ctx.fillStyle = '#ffd6b5';
      ctx.beginPath(); ctx.roundRect(-0.5, -9, 6.4, 6, 2.6); ctx.fill();
      ctx.fillStyle = '#f0be99';
      ctx.beginPath(); ctx.ellipse(2.6, -4.4, 2.9, 1.4, 0, 0, Math.PI); ctx.fill();
    }

    // The head: the SAME round head as the front view
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath(); ctx.arc(0, -15, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.25)'; ctx.lineWidth = 1.2; ctx.stroke();

    // A normal little nose on the facing edge — a small rounded
    // bump, not a ball and not a profile snout
    ctx.fillStyle = '#ffd6b5';
    ctx.beginPath();
    ctx.moveTo(10.4, -15.6);
    ctx.quadraticCurveTo(13.7, -14.8, 13.9, -13.4);
    ctx.quadraticCurveTo(13.7, -12, 10.6, -11.5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 68, 36, 0.4)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10.9, -15.2);
    ctx.quadraticCurveTo(13.7, -14.7, 13.9, -13.4);
    ctx.quadraticCurveTo(13.7, -12.1, 11, -11.7);
    ctx.stroke();

    // Ear — only where the hair does not cover it (the long-haired
    // girls' hair covers theirs, Oliwia wears her earmuff instead)
    if (!NECK_TYPES[type]) {
      ctx.fillStyle = '#f5c7a3';
      ctx.beginPath(); ctx.arc(-4.4, -13.6, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120, 68, 36, 0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(-4.4, -13.6, 1.15, Math.PI * 0.4, Math.PI * 1.5); ctx.stroke();
    }

    // Hair / hat / cap on top — the same shapes as the front view,
    // nudged toward the back of the head so the face stays clear
    if (type === 'nathaniel') {
      // v2.0.57: poster haircut in profile (drawn facing right,
      // mirrored for left). Faded side under the swept top.
      // RIGHT side visible: fringe swept forward and low, no
      // parting, NO zigzag. LEFT side visible: parting line,
      // hairline higher at the temple, zigzag shaved in the
      // fade above the ear, exactly like the poster.
      ctx.fillStyle = natFadeGradient(ctx, -27, -8);
      ctx.beginPath();
      ctx.moveTo(8.8, -20.6);
      ctx.quadraticCurveTo(6.5, -25.4, 0, -27.4);
      ctx.quadraticCurveTo(-8.5, -27.8, -11.7, -22.6);
      ctx.quadraticCurveTo(-12.7, -16, -11.3, -10.4);
      ctx.quadraticCurveTo(-10.5, -7.7, -7.9, -7.5);   // nape
      ctx.quadraticCurveTo(-5.4, -7.7, -4.9, -10.6);   // behind the ear
      ctx.quadraticCurveTo(-4.6, -15.2, -1.8, -17.4);  // above the ear
      ctx.quadraticCurveTo(2.2, -19.1, 5.6, -20.1);
      ctx.quadraticCurveTo(7.9, -20.7, 8.8, -20.6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = NAT_HAIR_TOP;
      ctx.beginPath();
      if (visibleSide === 'left') {
        // his left: top mass set back from the temple
        ctx.moveTo(7, -23.4);
        ctx.quadraticCurveTo(6, -27.3, 0.5, -28.8);
        ctx.quadraticCurveTo(-7, -29, -11.1, -26.5);
        ctx.quadraticCurveTo(-12.7, -24.3, -12.4, -21);
        ctx.quadraticCurveTo(-8.6, -23.5, -3, -24.3);
        ctx.quadraticCurveTo(2.6, -24.7, 7, -23.4);
      } else {
        // his right: fringe swept forward, ending low
        ctx.moveTo(11.2, -18.9);
        ctx.quadraticCurveTo(10.8, -24.4, 5.2, -27.5);
        ctx.quadraticCurveTo(-3, -29, -9.6, -26.7);
        ctx.quadraticCurveTo(-12.5, -24.7, -12.3, -20.9);
        ctx.quadraticCurveTo(-8, -22.2, -2, -23.0);
        ctx.quadraticCurveTo(4.5, -23.2, 8.4, -21.8);
        ctx.quadraticCurveTo(10.6, -20.6, 11.2, -18.9);
      }
      ctx.closePath(); ctx.fill();
      ctx.lineCap = 'round';
      if (visibleSide === 'left') {
        // parting line over the crown + comb sweep away
        ctx.strokeStyle = '#f4dcb0'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(6.5, -24.1);
        ctx.quadraticCurveTo(0.5, -26.6, -6.8, -25.4);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(240, 205, 150, 0.55)'; ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(4.8, -26.4);
        ctx.quadraticCurveTo(-1, -27.8, -7.8, -26.6);
        ctx.stroke();
        // the zigzag, temple -> peak -> valley -> back of head
        drawNatZigzag(ctx, [
          [4.2, -19.4], [-0.8, -21.9], [-2.5, -18.4], [-7, -20.7],
        ]);
      } else {
        // comb lines sweeping forward into the fringe
        ctx.strokeStyle = 'rgba(240, 205, 150, 0.55)'; ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(-7.5, -26.6);
        ctx.quadraticCurveTo(0, -27.9, 7.8, -24.8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(122, 84, 40, 0.35)'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-6.5, -25);
        ctx.quadraticCurveTo(1, -26.1, 9, -22.4);
        ctx.stroke();
      }
    } else if (type === 'daddy') {
      // almost bald buzzcut, exactly the front view's faint shadow
      ctx.fillStyle = 'rgba(74, 49, 33, 0.16)';
      ctx.beginPath(); ctx.arc(-1, -16, 11.6, Math.PI * 1.08, Math.PI * 1.92); ctx.fill();
    } else if (type === 'cioci') {
      // v2.0.56: ombre, NO fringe and no ponytail. In profile her
      // hair comes forward until it is immediately BEHIND the
      // blush (blush centre x=3.6, rear edge x=1.1), then its
      // front edge rounds around her cheek and jaw. The old edge
      // sat around x=-3.6, leaving a bare slab of cheek between
      // the blush and the hair; now there is no such gap.
      ctx.fillStyle = ciociOmbre(ctx, -28.5, 6);
      ctx.beginPath();
      ctx.moveTo(8.7, -23.7);
      ctx.quadraticCurveTo(5.4, -27.9, -1.2, -28.2);
      ctx.quadraticCurveTo(-8.7, -28.3, -12.1, -22.7);
      ctx.quadraticCurveTo(-13.7, -17.5, -12.7, -11);
      ctx.quadraticCurveTo(-13.5, -4, -11.4, 2.6);
      ctx.quadraticCurveTo(-10.4, 6.8, -7.6, 6.2);
      ctx.quadraticCurveTo(-5.6, 5.1, -4.2, 6.6);
      ctx.quadraticCurveTo(-2.7, 5.7, -2.6, 2.6);
      // Rounded face-framing edge: just behind the blush at cheek
      // height, easing back only as it follows the jaw downward.
      ctx.quadraticCurveTo(-1.15, -1.6, -0.15, -6.2);
      ctx.quadraticCurveTo(0.72, -10.4, 0.78, -14.8);
      ctx.quadraticCurveTo(0.82, -19.2, 2.25, -21.5);
      ctx.quadraticCurveTo(4.1, -23.15, 6.35, -23.45);
      ctx.quadraticCurveTo(7.65, -23.55, 8.7, -23.7);
      ctx.closePath(); ctx.fill();
      // Soft, loose strands following that same rounded edge —
      // the face-framing one stays just inside the hair mass and
      // stops short of the hem, never slicked flat.
      ctx.strokeStyle = 'rgba(255, 238, 205, 0.27)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(5.8, -25.2); ctx.quadraticCurveTo(0.4, -27.3, -5.8, -25);
      ctx.moveTo(2.55, -21.6);
      ctx.quadraticCurveTo(0.15, -18.2, -0.08, -13.2);
      ctx.quadraticCurveTo(-0.22, -8.2, -1.45, -3.2);
      ctx.moveTo(-6.4, -24.4);
      ctx.quadraticCurveTo(-8.7, -18, -7.7, -10.5);
      ctx.quadraticCurveTo(-6.9, -4.5, -7.8, 1.8);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(74, 42, 22, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-3.4, -21.2);
      ctx.quadraticCurveTo(-4.7, -14.5, -3.9, -7.2);
      ctx.quadraticCurveTo(-3.55, -2.6, -4.45, 2.2);
      ctx.stroke();
    } else if (type === 'anika') {
      // v2.0.55: no fringe in profile either — a swept panel with a
      // curved hairline high over her forehead, falling in front of
      // her ear and widening into the sheet down her back
      ctx.fillStyle = '#6b3b26';
      ctx.beginPath();
      ctx.moveTo(8.8, -23.8);
      ctx.quadraticCurveTo(4, -27.6, -2, -27.9);
      ctx.quadraticCurveTo(-9, -27.8, -12, -22.5);
      ctx.quadraticCurveTo(-13.4, -16, -12.6, -6);
      ctx.quadraticCurveTo(-12.2, -2.6, -8.5, -2.8);
      ctx.quadraticCurveTo(-5.4, -3, -4, -5.6);
      ctx.quadraticCurveTo(-4.8, -11, -4.2, -16.5);
      ctx.quadraticCurveTo(-3.4, -20.6, 0.4, -22.4);
      ctx.quadraticCurveTo(4.4, -23.8, 8.8, -23.8);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(220, 160, 110, 0.35)'; ctx.lineWidth = 1.15; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(5.6, -25.4); ctx.quadraticCurveTo(0, -27.2, -6.2, -25.2);
      ctx.quadraticCurveTo(-9.6, -19, -9, -8);
      ctx.moveTo(-1.4, -21.8);
      ctx.quadraticCurveTo(-4, -17.5, -3.4, -11.5);
      ctx.stroke();
    } else if (type === 'babci') {
      ctx.fillStyle = '#dfe4ea';
      ctx.beginPath(); ctx.arc(-1.5, -18, 12.2, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
    } else if (type === 'remek') {
      // short greying hair, same cap of hair as the front view
      ctx.fillStyle = '#8d8172';
      ctx.beginPath(); ctx.arc(-1, -18.5, 12, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-13, -21, 3.6, 7, 1.8); ctx.fill();
      ctx.fillStyle = '#b8b0a2'; // grey streaks
      ctx.beginPath(); ctx.arc(-4.5, -24.5, 4.6, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.beginPath(); ctx.arc(3.5, -23.5, 3.4, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
      ctx.fillStyle = '#6f6252'; // darker flecks at the hairline
      ctx.beginPath(); ctx.arc(-1, -20.5, 8.5, Math.PI * 1.15, Math.PI * 1.85); ctx.fill();
    } else if (type === 'fixit') {
      // big grey beard, same as the front view, shifted forward;
      // the mouth is drawn over it below, exactly like the front
      ctx.fillStyle = '#9aa3ab';
      ctx.beginPath(); ctx.ellipse(1.5, -8, 10, 6, 0, 0, Math.PI); ctx.fill();
      ctx.beginPath(); ctx.ellipse(1.5, -6.5, 9.5, 7.5, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.fill();
      // flat cap with the brim forward
      ctx.fillStyle = '#5b4632';
      ctx.beginPath(); ctx.ellipse(-1, -21, 12.4, 6.4, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-13.4, -22.5, 24.8, 3.4);
      ctx.beginPath(); ctx.ellipse(10, -19.8, 5.8, 2, 0, 0, Math.PI * 2); ctx.fill(); // brim
      ctx.fillStyle = '#7a5f42';
      ctx.beginPath(); ctx.arc(-1, -26.8, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'oliwia') {
      // v2.0.55: the middle parting reads in profile too — hair
      // sweeps in a semicircle over her crown and comes down right
      // past her blush, framing her cheek and jaw; no fringe
      ctx.fillStyle = '#8a4a26';
      ctx.beginPath();
      ctx.moveTo(9, -23.6);
      ctx.quadraticCurveTo(4, -27.7, -2, -27.9);
      ctx.quadraticCurveTo(-9.2, -27.8, -12.2, -22.4);
      ctx.quadraticCurveTo(-13.5, -15, -12.7, -5);
      ctx.quadraticCurveTo(-12.3, -1.6, -8.6, -2);
      ctx.quadraticCurveTo(-4.6, -2.4, -1.6, -3.6);
      ctx.quadraticCurveTo(0.6, -4.4, 0.5, -7);
      ctx.quadraticCurveTo(0.7, -11, 0.3, -15.5);
      ctx.quadraticCurveTo(0, -19.6, 2.6, -21.9);
      ctx.quadraticCurveTo(5.4, -23.4, 9, -23.6);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(235, 170, 110, 0.42)'; ctx.lineWidth = 1.15; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-1.5, -16, 9.6, Math.PI * 1.04, Math.PI * 1.78);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-1.5, -16, 7.4, Math.PI * 1.08, Math.PI * 1.72);
      ctx.stroke();
      // pink earmuff over her ear, same as the front view
      ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-1, -16.5, 11.8, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.fillStyle = '#ff7ab8';
      ctx.beginPath(); ctx.arc(-2.6, -15, 4.6, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'lena') {
      // v2.0.55: NO fringe under the hat in profile — her bob comes
      // OUT OF the hat, down the side of her head (front edge well
      // behind her cheek), not from behind her head; the hat drawn
      // next covers the panel's top edge, so it emerges under the brim
      ctx.fillStyle = '#3a2415';
      ctx.beginPath();
      ctx.moveTo(-1.6, -19.2);
      ctx.quadraticCurveTo(-2.1, -13, -2.5, -7);
      ctx.quadraticCurveTo(-2.9, -2.6, -5.8, -1.4);
      ctx.quadraticCurveTo(-9.8, -0.4, -11.6, -2.6);
      ctx.quadraticCurveTo(-12.7, -9, -12.5, -19.2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(200, 150, 100, 0.32)'; ctx.lineWidth = 1.15; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-5.2, -18.4); ctx.quadraticCurveTo(-5.8, -11, -5.4, -4);
      ctx.moveTo(-9, -18.4); ctx.quadraticCurveTo(-9.7, -11, -9.3, -4.4);
      ctx.stroke();
      // yellow bobble hat, same as the front view
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(-1, -20.5, 11.6, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
      ctx.fillRect(-12.6, -22.5, 23.2, 4.4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-1, -31.5, 4.2, 0, Math.PI * 2); ctx.fill();
    }

    // The face itself — front-view features, shifted toward the
    // facing side. Same cheek, same eye, same smile. Nothing else.
    ctx.fillStyle = 'rgba(255, 120, 130, 0.36)';
    ctx.beginPath(); ctx.arc(3.6, -11.9, 2.5, 0, Math.PI * 2); ctx.fill();

    // v2.0.54: the eye sits out toward the facing edge of the face,
    // not in the middle of it; cheek and smile follow it
    ctx.fillStyle = '#1f1b18';
    ctx.beginPath(); ctx.arc(7.3, -14.8, 1.75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(6.8, -15.4, 0.65, 0, Math.PI * 2); ctx.fill();

    if (type === 'babci') {
      // her round glasses, same as the front view + temple arm
      ctx.strokeStyle = '#d4a644'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(7.3, -14.8, 3.6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3.7, -14.8); ctx.lineTo(-3.5, -15.1); ctx.stroke();
    }

    // v2.0.56: profile smile geometry, facing right. It starts
    // ON the face contour at the lips (x=10.25 is the head-circle
    // edge at this height), at y=-9.85 — the same level as the
    // centre/corner line of the front-view smile semicircle
    // (front arc endpoints sit at y=-9.85). From there it runs
    // horizontally left for half its
    // length, and only then curls gently upward toward the mouth
    // corner. Looking right = curl up to the LEFT; the left view
    // is the mirror image, so it curls up to the right there.
    // The old line floated on the cheek and rose toward the nose,
    // which read as a moustache.
    ctx.strokeStyle = '#703526'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath();
    if (kurdeActive) {
      // open mouth in profile: narrower than the front-view O
      ctx.fillStyle = '#702020';
      ctx.ellipse(6.6, -10.0, 2.0, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    } else if (pouncing) {
      ctx.fillStyle = '#702020'; ctx.arc(7.0, -10.3, 2.6, 0, Math.PI); ctx.fill();
    } else {
      ctx.moveTo(10.25, -9.85);          // on the face contour
      ctx.lineTo(7.15, -9.85);           // horizontal first half
      ctx.bezierCurveTo(6.2, -9.85, 5.55, -10.05, 4.95, -10.6);
      ctx.stroke();                      // gentle upward curl
    }

    // scarf wrap over the base of the neck (Cioci / Lenka)
    if (type === 'cioci' || type === 'lena') {
      ctx.fillStyle = type === 'cioci' ? '#d9383a' : '#f2c94c';
      ctx.beginPath(); ctx.roundRect(-6.5, 0.2, 15.5, 5.2, 2.6); ctx.fill();
      ctx.fillRect(3, 3.5, 5, 9);
    }

    // Near arm last, over torso / hair / scarf: darker sleeve
    // swinging clearly forward and back, skin hand on the end
    drawSideArm(armNearCol, nearHand, 5.6);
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
      drawArms(ctx, '#cc2e34', 10, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'daddy') {
      ctx.fillStyle = '#b3282b';
      ctx.beginPath(); ctx.roundRect(-14, -6, 28, 20, 8); ctx.fill();
      ctx.strokeStyle = '#1c6b40'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-5, -5); ctx.lineTo(-5, 13);
      ctx.moveTo(5, -5);  ctx.lineTo(5, 13);
      ctx.moveTo(-13, 4); ctx.lineTo(13, 4);
      ctx.stroke();
      drawArms(ctx, '#b3282b', 13, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'anika') {
      ctx.fillStyle = '#8f2448';
      ctx.beginPath(); ctx.roundRect(-12, -5, 24, 19, 8); ctx.fill();
      if (!isBack) {
        ctx.fillStyle = '#fff3de'; ctx.fillRect(-4, -5, 8, 18);
        ctx.fillStyle = '#ffd24d';
        ctx.beginPath(); ctx.arc(0, 4.8, 1.6, 0, Math.PI * 2); ctx.arc(0, 9.6, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      drawArms(ctx, '#8f2448', 11, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'cioci') {
      ctx.fillStyle = '#136b53';
      ctx.beginPath(); ctx.roundRect(-12, -5, 24, 20, 8); ctx.fill();
      if (!isBack) {
        // v2.0.51: scarf sits low so her whole neck shows above it
        ctx.fillStyle = '#d9383a';
        ctx.beginPath(); ctx.roundRect(-9.5, 3.6, 19, 5.5, 2.75); ctx.fill();
        ctx.fillRect(3, 6.6, 5, 8);
      }
      drawArms(ctx, '#136b53', 11, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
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
      drawArms(ctx, '#79468a', 12, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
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
      drawArms(ctx, '#a85b2a', 13, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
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
      drawArms(ctx, '#e07b1f', 13, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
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
      drawArms(ctx, '#e75480', 10, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    } else if (type === 'lena') {
      ctx.fillStyle = '#1f9e8f';
      ctx.beginPath(); ctx.roundRect(-11, -5, 22, 19, 8); ctx.fill();
      if (!isBack) {
        // v2.0.42: scarf wraps the base of the neck, not the chin;
        // from behind it is drawn under the nape in drawBackView
        ctx.fillStyle = '#f2c94c'; // scarf, low so her neck shows (v2.0.51)
        ctx.beginPath(); ctx.roundRect(-9, 3.2, 18, 5.5, 2.75); ctx.fill();
        ctx.fillRect(2.5, 6.2, 5, 7.5);
        ctx.fillStyle = '#0f766e';
        ctx.beginPath(); ctx.arc(-4, 8, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      drawArms(ctx, '#1f9e8f', 10, legSwing, pouncing, kurdeActive, working, workWiggle, isBack);
    }
  }

  // Front/back arms (v2.0.54): the SAME sleeves as the side view —
  // 5.6 wide, a shade darker than the shirt — ending in the same
  // skin hands the side view has had since v2.0.52.
  function drawArms(ctx, col, xOff, legSwing, pouncing, kurdeActive, working, workWiggle, isBack) {
    let leftHand, rightHand;
    if (pouncing || kurdeActive) {
      leftHand = [-(xOff + 8), -14]; rightHand = [xOff + 8, -14];
    } else if (working) {
      const yTgt = isBack ? -6 : 6;
      leftHand = [-(xOff + 4), yTgt + workWiggle];
      rightHand = [xOff + 4, yTgt - workWiggle];
    } else {
      leftHand = [-(xOff + 4), 9 - legSwing * 0.4];
      rightHand = [xOff + 4, 9 + legSwing * 0.4];
    }
    ctx.strokeStyle = shadeColor(col, 0.68);
    ctx.lineWidth = 5.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-xOff, pouncing || kurdeActive ? -2 : -1);
    ctx.lineTo(leftHand[0], leftHand[1]);
    ctx.moveTo(xOff, pouncing || kurdeActive ? -2 : -1);
    ctx.lineTo(rightHand[0], rightHand[1]);
    ctx.stroke();
    drawHand(ctx, leftHand[0], leftHand[1]);
    drawHand(ctx, rightHand[0], rightHand[1]);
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

  function drawSpeechBubble(ctx, text, x, y, style = 'normal', opts) {
    if (!text) return false;
    // v2.7.82: a speech bubble belongs to its speaker. The old
    // clamp below dragged ANY bubble onto the screen, so Mr
    // Fix-It talking on the yard popped his bubble up in the
    // middle of the village (and yard dogs/hens, villagers and
    // indoor adults did the same from off-screen). Now a bubble
    // only draws while its speaker is on screen (a small edge
    // margin keeps a half-visible speaker readable, and the
    // clamp still tidies a bubble at the very edge). The one
    // deliberate exception is opts.offscreen — the alien-town
    // "Help! 🆘" rescue marker, which is a direction hint.
    if (!(opts && opts.offscreen) && ctx.getTransform && ctx.canvas) {
      const m0 = ctx.getTransform();
      const s0 = Math.abs(m0.a) || 1;
      const sx = m0.a * x + m0.c * y + m0.e;
      const sy = m0.b * x + m0.d * y + m0.f;
      const mg0 = 56 * s0;
      if (sx < -mg0 || sx > ctx.canvas.width + mg0 ||
          sy < -mg0 || sy > ctx.canvas.height + mg0) return false;
    }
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

    // v2.7.89: painted shadow instead of shadowBlur (mobile GPU)
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.roundRect(bx, by + 3, bw, bh, 12);
    ctx.fill();
    ctx.fillStyle = isAlert ? '#fff1d6' : isEuro ? '#fffbe6' : '#ffffff';

    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();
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
    return true; // v2.7.82 QA: drawn (false = speaker off-screen)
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
