// Animals (v2.0.7): shared 4-directional quadruped renderer (dog, cat, boar) with real animated trotting legs.
// draw(ctx, a): a = { kind, pal, dir:'left'|'right'|'up'|'down', ph (walk phase), moving, t (time), wag (tail speed) }
// Drawn around the ground-ish centre (0,0) of the current transform; the caller translates to the animal.
(function (global) {
  'use strict';
  const CFG = {
    dog:  { rx: 17, ry: 9.5, L: 9, lw: 4.4, hr: 8.5, fw: 12.5, bh: 11, flh: 4.4 },
    cat:  { rx: 14, ry: 6.8, L: 8, lw: 3.4, hr: 6.6, fw: 8.5,  bh: 8.5, flh: 4 },
    boar: { rx: 21, ry: 12,  L: 9, lw: 5.2, hr: 9.5, fw: 15.5, bh: 13.5, flh: 4.4 },
  };
  function ell(ctx, x, y, rx, ry, col, rot) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7); ctx.fill(); }
  function tri(ctx, ax, ay, bx, by, cx, cy, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill(); }
  function shadow(ctx, w, y) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, y, w, 5.5, 0, 0, 7); ctx.fill(); }

  function sideLeg(ctx, c, a, pal, hx, hy, phase, far) {
    const sw = a.moving ? Math.sin(a.ph + phase) * 0.72 : 0;
    const lift = a.moving ? Math.max(0, Math.cos(a.ph + phase)) * 2.6 : 0;
    ctx.save(); ctx.translate(hx, hy - lift); ctx.rotate(sw);
    ctx.fillStyle = far ? pal.dark : pal.leg || pal.body;
    ctx.fillRect(-c.lw / 2, -1, c.lw, c.L + 1);
    ctx.fillStyle = a.kind === 'boar' ? '#17100a' : (far ? pal.dark : pal.paw || pal.body);
    ctx.fillRect(-c.lw / 2 - 0.6, c.L - 3, c.lw + 1.6, 3.4);
    ctx.restore();
  }

  function side(ctx, a, c, pal) {
    const t = a.t, mv = a.moving, k = a.kind;
    const bob = mv ? Math.abs(Math.sin(a.ph)) * 1.5 : 0;
    const hipY = c.ry * 0.55, fx = c.rx * 0.62, bx = -c.rx * 0.6;
    shadow(ctx, c.rx + 4, c.ry + c.L - 3);
    sideLeg(ctx, c, a, pal, fx, hipY, Math.PI, true);   // far front
    sideLeg(ctx, c, a, pal, bx, hipY, 0, true);          // far back
    ctx.save(); ctx.translate(0, -bob);
    const wag = Math.sin(t * (a.wag || 8));
    // tail
    ctx.lineCap = 'round';
    if (k === 'dog') {
      ctx.strokeStyle = pal.tail || pal.body; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(-c.rx + 3, -2); ctx.quadraticCurveTo(-c.rx - 6, -4, -c.rx - 7 + wag * 2.5, -12 + wag * 2); ctx.stroke();
    } else if (k === 'cat') {
      const sw = Math.sin(t * (a.wag || 3));
      ctx.strokeStyle = pal.body; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-c.rx + 2, -1); ctx.bezierCurveTo(-c.rx - 9, 2 + sw * 3, -c.rx - 13, -8 + sw * 5, -c.rx - 8 + sw * 4, -19); ctx.stroke();
    } else {
      ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-c.rx + 1, -3); ctx.bezierCurveTo(-c.rx - 8, -8 + Math.sin(t * 9) * 2, -c.rx - 10, 2, -c.rx - 5, 0); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    // body
    ell(ctx, 0, 0, c.rx, c.ry, pal.body);
    ell(ctx, 1, c.ry * 0.45, c.rx * 0.78, c.ry * 0.5, pal.belly);
    if (k === 'dog' && pal.patch) { ell(ctx, -4, -c.ry * 0.25, c.rx * 0.45, c.ry * 0.55, pal.patch, -0.1); }
    if (k === 'boar') {
      ell(ctx, -2, -c.ry * 0.55, c.rx * 0.8, c.ry * 0.42, pal.dark);
      ctx.fillStyle = '#1b1008';
      for (let i = -17; i <= 12; i += 3.6) { ctx.beginPath(); ctx.moveTo(i, -c.ry + 2); ctx.lineTo(i + 1.8, -c.ry - 5 - (i > -6 && i < 8 ? 2 : 0)); ctx.lineTo(i + 3.6, -c.ry + 2); ctx.fill(); }
    }
    // head
    const hx = c.rx * 0.88, hy = k === 'cat' ? -c.ry * 0.55 : -c.ry * 0.55;
    if (k === 'dog') {
      ell(ctx, hx, hy, c.hr, c.hr * 0.95, pal.head || pal.belly);
      if (pal.patch) ell(ctx, hx - 3, hy - 3, 5, 5.2, pal.patch);
      ell(ctx, hx + 7.5, hy + 2.5, 6, 4.2, pal.muzzle || pal.belly);
      ell(ctx, hx + 12.5, hy + 0.8, 2.3, 1.9, pal.nose);
      ell(ctx, hx - 2.5, hy - 1, 3.4, 6.5, pal.ear, 0.35 + (mv ? Math.sin(a.ph * 2) * 0.1 : 0));
      ell(ctx, hx + 3.5, hy - 2.6, 1.7, 1.7, pal.eye);
    } else if (k === 'cat') {
      ell(ctx, hx, hy, c.hr, c.hr * 0.9, pal.body);
      tri(ctx, hx - 5, hy - 3, hx - 4, hy - 12, hx + 0.5, hy - 5.5, pal.body);
      tri(ctx, hx + 0.5, hy - 5.5, hx + 5, hy - 12, hx + 6, hy - 2.5, pal.body);
      tri(ctx, hx - 4, hy - 4.5, hx - 3.6, hy - 9.5, hx - 0.8, hy - 5.5, pal.inner);
      ell(ctx, hx + 3.2, hy - 1.3, 1.9, 2.4, pal.eye);
      ell(ctx, hx + 3.6, hy - 1.3, 0.6, 1.9, '#000');
      ell(ctx, hx + 6.3, hy + 1.6, 1.1, 0.9, '#f08fa8');
      ctx.strokeStyle = 'rgba(220,220,230,0.75)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(hx + 5, hy + 2); ctx.lineTo(hx + 11, hy + 0); ctx.moveTo(hx + 5, hy + 3); ctx.lineTo(hx + 11, hy + 4); ctx.stroke();
    } else {
      ctx.fillStyle = pal.head; ctx.beginPath();
      ctx.moveTo(hx - 6, hy - 9); ctx.quadraticCurveTo(hx + 5, hy - 10, hx + 12, hy - 2); ctx.lineTo(hx + 12, hy + 6); ctx.quadraticCurveTo(hx + 3, hy + 11, hx - 6, hy + 9); ctx.closePath(); ctx.fill();
      tri(ctx, hx - 5, hy - 7, hx - 2, hy - 18, hx + 3, hy - 8, pal.dark);
      tri(ctx, hx - 3.6, hy - 8, hx - 2, hy - 14, hx + 1, hy - 8.4, '#8a5a44');
      ell(ctx, hx + 12.8, hy + 2, 3.8, 5.4, pal.snout);
      ell(ctx, hx + 13.6, hy + 0.4, 0.9, 1, '#3a1f18'); ell(ctx, hx + 13.6, hy + 3.8, 0.9, 1, '#3a1f18');
      ctx.strokeStyle = '#fffbea'; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx + 7, hy + 7); ctx.quadraticCurveTo(hx + 12, hy + 8, hx + 11, hy + 1); ctx.stroke(); ctx.lineCap = 'butt';
      ell(ctx, hx + 3.5, hy - 2.4, 2.3, 2.3, '#fff'); ell(ctx, hx + 4.2, hy - 2.4, 1.3, 1.3, '#000');
      ctx.strokeStyle = '#140c06'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(hx + 0.5, hy - 6.4); ctx.lineTo(hx + 6.8, hy - 4); ctx.stroke();
    }
    ctx.restore();
    sideLeg(ctx, c, a, pal, bx, hipY - bob, Math.PI, false); // near back
    sideLeg(ctx, c, a, pal, fx, hipY - bob, 0, false);       // near front
  }

  function frontLeg(ctx, c, a, pal, x, y, phase) {
    const lift = a.moving ? Math.max(0, Math.sin(a.ph + phase)) * 4.2 : 0;
    ctx.fillStyle = pal.leg || pal.body; ctx.fillRect(x - c.lw / 2, y - lift, c.lw, c.L * 1.15);
    ctx.fillStyle = a.kind === 'boar' ? '#17100a' : (pal.paw || pal.body); ctx.fillRect(x - c.lw / 2 - 0.8, y - lift + c.L * 1.15 - 2.6, c.lw + 1.6, 3.4);
  }

  function front(ctx, a, c, pal) {
    const k = a.kind, mv = a.moving, t = a.t;
    const sway = mv ? Math.sin(a.ph) * 1.2 : 0, bob = mv ? Math.abs(Math.sin(a.ph)) * 1.2 : 0;
    shadow(ctx, c.fw + 5, c.bh * 0.7 + c.L * 1.15 - 2);
    // hind paws peeking
    ctx.fillStyle = pal.dark; ctx.fillRect(-c.fw - 1, c.bh * 0.5, c.lw, c.L * 0.9); ctx.fillRect(c.fw + 1 - c.lw, c.bh * 0.5, c.lw, c.L * 0.9);
    ctx.save(); ctx.translate(sway, -bob);
    ell(ctx, 0, 0, c.fw, c.bh, pal.body);
    ell(ctx, 0, c.bh * 0.35, c.fw * 0.62, c.bh * 0.55, pal.belly);
    if (k === 'dog' && pal.patch) ell(ctx, -c.fw * 0.45, -c.bh * 0.3, c.fw * 0.42, c.bh * 0.55, pal.patch);
    if (k === 'boar') { ell(ctx, 0, -c.bh * 0.55, c.fw * 0.8, c.bh * 0.4, pal.dark); }
    ctx.restore();
    frontLeg(ctx, c, a, pal, -c.fw * 0.45 + sway, c.bh * 0.7, 0);
    frontLeg(ctx, c, a, pal, c.fw * 0.45 + sway, c.bh * 0.7, Math.PI);
    // head
    ctx.save(); ctx.translate(sway, -bob);
    const hy = c.bh * 0.12, r = c.hr * 1.05;
    if (k === 'dog') {
      ell(ctx, -r * 0.95, hy - 1, 3.8, 7, pal.ear, 0.25); ell(ctx, r * 0.95, hy - 1, 3.8, 7, pal.ear, -0.25);
      ell(ctx, 0, hy, r, r * 0.95, pal.head || pal.belly);
      if (pal.patch) ell(ctx, -r * 0.45, hy - r * 0.4, r * 0.5, r * 0.55, pal.patch);
      ell(ctx, 0, hy + r * 0.38, r * 0.55, r * 0.42, pal.muzzle || pal.belly);
      ell(ctx, 0, hy + r * 0.2, 2.3, 1.8, pal.nose);
      ell(ctx, -r * 0.42, hy - r * 0.18, 1.7, 1.8, pal.eye); ell(ctx, r * 0.42, hy - r * 0.18, 1.7, 1.8, pal.eye);
    } else if (k === 'cat') {
      tri(ctx, -r * 0.95, hy - 2, -r * 0.7, hy - r - 5, -r * 0.1, hy - r + 1, pal.body);
      tri(ctx, r * 0.95, hy - 2, r * 0.7, hy - r - 5, r * 0.1, hy - r + 1, pal.body);
      ell(ctx, 0, hy, r, r * 0.9, pal.body);
      tri(ctx, -r * 0.8, hy - r * 0.7, -r * 0.65, hy - r - 2, -r * 0.3, hy - r * 0.8, pal.inner);
      tri(ctx, r * 0.8, hy - r * 0.7, r * 0.65, hy - r - 2, r * 0.3, hy - r * 0.8, pal.inner);
      for (const s of [-1, 1]) { ell(ctx, s * r * 0.4, hy - 0.5, 1.9, 2.5, pal.eye); ell(ctx, s * r * 0.4, hy - 0.5, 0.6, 1.9, '#000'); }
      ell(ctx, 0, hy + r * 0.32, 1.2, 0.9, '#f08fa8');
      ctx.strokeStyle = 'rgba(220,220,230,0.75)'; ctx.lineWidth = 0.8; ctx.beginPath();
      for (const s of [-1, 1]) { ctx.moveTo(s * 2.5, hy + 3); ctx.lineTo(s * 9, hy + 2); ctx.moveTo(s * 2.5, hy + 4); ctx.lineTo(s * 9, hy + 5.5); } ctx.stroke();
    } else {
      tri(ctx, -r * 0.9, hy - 2, -r * 1.15, hy - r - 6, -r * 0.2, hy - r * 0.85, pal.dark);
      tri(ctx, r * 0.9, hy - 2, r * 1.15, hy - r - 6, r * 0.2, hy - r * 0.85, pal.dark);
      ell(ctx, 0, hy, r * 1.02, r * 0.95, pal.head);
      ell(ctx, 0, hy + r * 0.42, r * 0.62, r * 0.5, pal.snout);
      ell(ctx, -2.2, hy + r * 0.42, 1, 1.4, '#3a1f18'); ell(ctx, 2.2, hy + r * 0.42, 1, 1.4, '#3a1f18');
      ctx.strokeStyle = '#fffbea'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.55, hy + r * 0.5); ctx.quadraticCurveTo(s * r * 0.85, hy + r * 0.55, s * r * 0.8, hy + r * 0.0); ctx.stroke(); }
      ctx.lineCap = 'butt';
      for (const s of [-1, 1]) { ell(ctx, s * r * 0.42, hy - r * 0.2, 2, 2, '#fff'); ell(ctx, s * r * 0.42, hy - r * 0.2, 1.1, 1.1, '#000'); }
      ctx.strokeStyle = '#140c06'; ctx.lineWidth = 1.6; ctx.beginPath();
      ctx.moveTo(-r * 0.75, hy - r * 0.55); ctx.lineTo(-r * 0.15, hy - r * 0.35); ctx.moveTo(r * 0.75, hy - r * 0.55); ctx.lineTo(r * 0.15, hy - r * 0.35); ctx.stroke();
    }
    ctx.restore();
  }

  function back(ctx, a, c, pal) {
    const k = a.kind, mv = a.moving, t = a.t;
    const sway = mv ? Math.sin(a.ph) * 1.2 : 0, bob = mv ? Math.abs(Math.sin(a.ph)) * 1.2 : 0;
    shadow(ctx, c.fw + 5, c.bh * 0.7 + c.L * 1.15 - 2);
    ctx.save(); ctx.translate(sway, -bob);
    const r = c.hr * 0.98, hy = -c.bh * 0.78;
    // head seen from behind peeking over the back
    if (k === 'dog') {
      ell(ctx, 0, hy, r, r * 0.9, pal.head && pal.patch ? pal.patch : pal.body);
      ell(ctx, -r * 0.95, hy + 2, 3.8, 7, pal.ear, 0.25); ell(ctx, r * 0.95, hy + 2, 3.8, 7, pal.ear, -0.25);
    } else if (k === 'cat') {
      tri(ctx, -r * 0.95, hy + 1, -r * 0.7, hy - r - 5, -r * 0.1, hy - r + 1, pal.body);
      tri(ctx, r * 0.95, hy + 1, r * 0.7, hy - r - 5, r * 0.1, hy - r + 1, pal.body);
      ell(ctx, 0, hy, r, r * 0.9, pal.body);
    } else {
      tri(ctx, -r * 0.9, hy, -r * 1.15, hy - r - 6, -r * 0.2, hy - r * 0.85, pal.dark);
      tri(ctx, r * 0.9, hy, r * 1.15, hy - r - 6, r * 0.2, hy - r * 0.85, pal.dark);
      ell(ctx, 0, hy, r, r * 0.9, pal.dark);
    }
    ell(ctx, 0, 0, c.fw, c.bh, pal.body);
    if (k === 'dog' && pal.patch) ell(ctx, 0, -c.bh * 0.15, c.fw * 0.55, c.bh * 0.6, pal.patch);
    if (k === 'boar') { ell(ctx, 0, -c.bh * 0.2, c.fw * 0.28, c.bh * 0.85, pal.dark); }
    // tail on the rump
    const wag = Math.sin(t * (a.wag || 8));
    ctx.lineCap = 'round';
    if (k === 'dog') { ctx.strokeStyle = pal.tail || pal.body; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(0, c.bh * 0.35); ctx.quadraticCurveTo(wag * 6, c.bh * 0.05, wag * 8, -c.bh * 0.35); ctx.stroke(); }
    else if (k === 'cat') { const sw = Math.sin(t * (a.wag || 3)); ctx.strokeStyle = pal.body; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(0, c.bh * 0.4); ctx.bezierCurveTo(sw * 7, c.bh * 0.1, -sw * 7, -c.bh * 0.6, sw * 5, -c.bh * 1.2); ctx.stroke(); }
    else { ctx.strokeStyle = '#2a190d'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, c.bh * 0.4); ctx.bezierCurveTo(7, c.bh * 0.1, -5, -2, 2, -c.bh * 0.15); ctx.stroke(); }
    ctx.lineCap = 'butt';
    ctx.restore();
    frontLeg(ctx, c, a, pal, -c.fw * 0.5 + sway, c.bh * 0.7, 0);
    frontLeg(ctx, c, a, pal, c.fw * 0.5 + sway, c.bh * 0.7, Math.PI);
  }

  function draw(ctx, a) {
    const c = CFG[a.kind], pal = a.pal;
    ctx.save();
    if (a.scale) ctx.scale(a.scale, a.scale);
    if (a.dir === 'left') { ctx.scale(-1, 1); side(ctx, a, c, pal); }
    else if (a.dir === 'right') side(ctx, a, c, pal);
    else if (a.dir === 'up') back(ctx, a, c, pal);
    else front(ctx, a, c, pal);
    ctx.restore();
  }
  // v2.0.29: a defeated boar lies ON HIS SIDE — a dedicated pose, not
  // the standing sprite squashed flat (that read as lying on his belly
  // with legs underneath). The whole flank faces the viewer: belly
  // patch low, bristle ridge along the top edge, head resting on the
  // ground with a flopped ear and a shut X eye, all four legs sticking
  // out sideways toward the viewer with hooves in the air, tail curled
  // flat. Drawn around (0,0); caller translates/rotates (sled angle,
  // hallway) and flips with dir:'left'.
  // v2.0.31: a.variant 1..3 folds the legs/ear/tail/head differently
  // so defeated boars do not all lie identically. Variant 0 is the
  // classic pose, unchanged — the sled/hallway quest boar uses it.
  function drawDownBoar(ctx, a) {
    const pal = PAL.boar, t = a.t || 0;
    const V = Math.max(0, Math.min(3, a.variant || 0));
    const FAR_LEGS = [
      [[-13, 8, -19, 19], [11, 8, 6, 20]],
      [[-13, 8, -25, 15], [11, 8, 13, 17]],
      [[-13, 8, -11, 20], [11, 8, 1, 21]],
      [[-13, 8, -20, 17], [11, 8, 10, 15]],
    ][V];
    const NEAR_LEGS = [
      [[-15, 10, -21, 23], [13, 10, 9, 24]],
      [[-15, 10, -28, 19], [13, 10, 17, 20]],
      [[-15, 10, -13, 24], [13, 10, 3, 25]],
      [[-15, 10, -19, 25], [13, 10, 19, 15]],
    ][V];
    const HOOF_ROT = [[0.5, -0.35], [0.95, -0.85], [0.15, 0.45], [0.65, -1.15]][V];
    const TAIL = [
      [-34, 0, -36, 8, -30, 11],
      [-35, -4, -38, 4, -31, 9],
      [-32, 4, -33, 12, -27, 13],
      [-36, 2, -34, 11, -28, 8],
    ][V];
    const EAR = [
      [19, -6, 15, -15, 26, -8],
      [19, -6, 12, -11, 26, -8],
      [19, -6, 17, -17, 26, -8],
      [19, -6, 14, -13, 25, -6],
    ][V];
    const HEAD_DY = [0, 2, -1, 3][V];
    ctx.save();
    if (a.scale) ctx.scale(a.scale, a.scale);
    if (a.dir === 'left') ctx.scale(-1, 1);
    if (a.alpha != null) ctx.globalAlpha = Math.max(0, Math.min(1, a.alpha));
    // ground contact shadow: long and flat, the body is IN the snow
    ctx.fillStyle = 'rgba(40,60,90,0.30)';
    ctx.beginPath(); ctx.ellipse(1, 15, 34, 7.5, 0, 0, 7); ctx.fill();
    // far-side legs peeking out from under the flank (darker)
    ctx.strokeStyle = pal.dark; ctx.lineCap = 'round'; ctx.lineWidth = 5;
    for (const leg of FAR_LEGS) {
      ctx.beginPath(); ctx.moveTo(leg[0], leg[1]); ctx.lineTo(leg[2], leg[3]); ctx.stroke();
    }
    ctx.fillStyle = '#17100a';
    for (const leg of FAR_LEGS) ctx.fillRect(leg[2] - 4, leg[3] - 2, 8, 4); // far hooves
    // tail curled flat on the ground behind him
    ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-25, 2);
    ctx.bezierCurveTo(TAIL[0], TAIL[1], TAIL[2], TAIL[3], TAIL[4], TAIL[5]); ctx.stroke();
    // the flank itself: one big horizontal body, slightly domed
    ell(ctx, -2, 1, 27, 14.5, pal.body);
    ell(ctx, -3, -4, 23, 10, pal.dark);            // dark saddle along the back
    ell(ctx, -1, 7, 21, 8, pal.belly);             // pale belly facing the viewer
    ell(ctx, -14, 3, 10, 8.5, pal.body);           // hindquarter roundness
    // bristle ridge standing along the top edge of the back
    ctx.fillStyle = '#1b1008';
    for (let i = -24; i <= 14; i += 3.8) {
      const topY = 1 - 14.5 * Math.sqrt(Math.max(0, 1 - ((i + 2) / 27) ** 2));
      ctx.beginPath();
      ctx.moveTo(i, topY + 3); ctx.lineTo(i + 1.9, topY - 4.5); ctx.lineTo(i + 3.8, topY + 3);
      ctx.fill();
    }
    // near legs sticking straight out toward the viewer, hooves up —
    // the clearest "rolled onto his side" cue there is
    ctx.strokeStyle = pal.leg; ctx.lineWidth = 6;
    for (const leg of NEAR_LEGS) {
      ctx.beginPath(); ctx.moveTo(leg[0], leg[1]); ctx.lineTo(leg[2], leg[3]); ctx.stroke();
    }
    ctx.fillStyle = '#17100a';
    NEAR_LEGS.forEach((leg, i) => {
      ctx.save(); ctx.translate(leg[2] - 1, leg[3] + 1); ctx.rotate(HOOF_ROT[i]);
      ctx.fillRect(-4.5, -2, 9, 4.5); ctx.restore();
    });
    // head resting sideways on the ground, snout forward
    ctx.save(); ctx.translate(0, HEAD_DY);
    ctx.fillStyle = pal.head;
    ctx.beginPath();
    ctx.moveTo(16, -8); ctx.quadraticCurveTo(30, -9, 36, -1);
    ctx.lineTo(36, 8); ctx.quadraticCurveTo(28, 13, 17, 10);
    ctx.closePath(); ctx.fill();
    tri(ctx, EAR[0], EAR[1], EAR[2], EAR[3], EAR[4], EAR[5], pal.dark); // ear flopped flat
    tri(ctx, 20.5, -7, 18, -12, 24, -8.4, '#8a5a44');
    ell(ctx, 37, 3.5, 4.2, 5.6, pal.snout);        // snout disc on the snow
    ell(ctx, 38, 1.6, 1, 1.1, '#3a1f18'); ell(ctx, 38, 5.6, 1, 1.1, '#3a1f18');
    ctx.strokeStyle = '#fffbea'; ctx.lineWidth = 2.2; // tusk curving up
    ctx.beginPath(); ctx.moveTo(31, 9); ctx.quadraticCurveTo(37, 10, 36, 2); ctx.stroke();
    // shut X eye — out cold, not standing there blinking
    ctx.strokeStyle = '#140c06'; ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(24.5, -3.5); ctx.lineTo(29.5, 1.5);
    ctx.moveTo(29.5, -3.5); ctx.lineTo(24.5, 1.5);
    ctx.stroke();
    ctx.restore(); // head
    ctx.lineCap = 'butt';
    ctx.restore();
  }
  function dirFrom(dx, dy, prev) {
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return prev || 'right';
    return Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }

  const PAL = {
    sky:    { body: '#fbf7f0', belly: '#ffffff', head: '#fbf7f0', patch: '#e08a3c', ear: '#c9702a', dark: '#d9d2c6', leg: '#fbf7f0', paw: '#ffffff', nose: '#222', eye: '#222', muzzle: '#fffaf2', tail: '#e08a3c' },
    kajtek: { body: '#c8642a', belly: '#e8a068', head: '#c8642a', ear: '#8a3d14', dark: '#8f4519', leg: '#c8642a', paw: '#e8a068', nose: '#222', eye: '#111', muzzle: '#e8a068', tail: '#c8642a' },
    shrek:  { body: '#25252c', belly: '#3b3b44', head: '#25252c', ear: '#0d0d10', dark: '#121216', leg: '#25252c', paw: '#3b3b44', nose: '#000', eye: '#9dff9d', muzzle: '#3b3b44', tail: '#25252c' },
    wed:    { body: '#17171c', belly: '#23232a', head: '#17171c', ear: '#17171c', inner: '#7a4b5a', dark: '#0b0b0e', leg: '#17171c', paw: '#2a2a32', eye: '#9dff6a', nose: '#f08fa8' },
    boar:   { body: '#4a2f1c', belly: '#6b4a31', head: '#3f2717', dark: '#24160b', leg: '#3a2414', snout: '#c98b7a' },
  };
  global.Animals = { draw, drawDownBoar, dirFrom, PAL, CFG };
})(window);
