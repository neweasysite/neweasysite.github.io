// Cozy Irish Christmas House Map — Rooms, Colliders, Shadow Zones, Warm Lights & Renderer
(function (global) {
  'use strict';

  const WORLD_W = 1480;
  const WORLD_H = 1040;

  // Room definitions for floor styles & labels
  const ROOMS = [
    { id: 'kitchen',  name: 'Kitchen',        x: 40,  y: 40,  w: 700, h: 460, style: 'tiles' },
    { id: 'hallway',  name: 'Hallway',        x: 740, y: 40,  w: 700, h: 440, style: 'pine' },
    { id: 'living',   name: 'Living Room',    x: 40,  y: 500, w: 700, h: 500, style: 'oak' },
    { id: 'study',    name: 'Lights Nook',    x: 740, y: 480, w: 700, h: 520, style: 'walnut' },
  ];

  // Solid walls (outer boundary + interior walls with wide comfortable doorways)
  const WALLS = [
    // Outer walls
    { x: 0,    y: 0,    w: 1480, h: 40 },
    { x: 0,    y: 1000, w: 1480, h: 40 },
    { x: 0,    y: 0,    w: 40,   h: 1040 },
    { x: 1440, y: 0,    w: 40,   h: 1040 },

    // Kitchen <-> Living Room horizontal divider (wide doorway at x: 310..480)
    { x: 40,   y: 488,  w: 270,  h: 24 },
    { x: 480,  y: 488,  w: 260,  h: 24 },

    // Kitchen <-> Hallway vertical divider (wide doorway at y: 190..350)
    { x: 728,  y: 40,   w: 24,   h: 150 },
    { x: 728,  y: 350,  w: 24,   h: 162 },

    // Living Room <-> Study vertical divider (wide doorway at y: 660..830)
    { x: 728,  y: 512,  w: 24,   h: 148 },
    { x: 728,  y: 830,  w: 24,   h: 170 },

    // Hallway <-> Study horizontal divider (wide doorway at x: 980..1160)
    { x: 752,  y: 468,  w: 228,  h: 24 },
    { x: 1160, y: 468,  w: 280,  h: 24 },
  ];

  // Furniture obstacles (solid collision boxes + visual type)
  const FURNITURE = [
    // Kitchen
    { id: 'counter',   type: 'counter',   x: 70,   y: 56,  w: 390, h: 68 },
    { id: 'table',     type: 'table',     x: 250,  y: 230, w: 190, h: 110 },
    { id: 'fridge',    type: 'fridge',    x: 590,  y: 56,  w: 84,  h: 72 },

    // Living Room
    { id: 'fireplace', type: 'fireplace', x: 48,   y: 660, w: 74,  h: 160 },
    { id: 'tree',      type: 'tree',      x: 550,  y: 545, w: 110, h: 110 },
    { id: 'sofa',      type: 'sofa',      x: 270,  y: 780, w: 200, h: 76 },
    { id: 'armchair1', type: 'armchair',  x: 160,  y: 560, w: 74,  h: 70 },

    // Hallway
    { id: 'coatrack',  type: 'coatrack',  x: 800,  y: 74,  w: 64,  h: 64 },
    { id: 'console',   type: 'console',   x: 1250, y: 210, w: 150, h: 64 },

    // Study / Lights Nook
    { id: 'desk',      type: 'desk',      x: 1180, y: 555, w: 190, h: 86 },
    { id: 'bookshelf', type: 'bookshelf', x: 840,  y: 525, w: 155, h: 62 },
    { id: 'studyChair',type: 'armchair',  x: 960,  y: 840, w: 78,  h: 74 },
  ];

  // Clear, cozy Shadow Zones where Nathaniel is automatically HIDDEN!
  const SHADOW_ZONES = [
    { id: 'sh_sofa',     label: 'Behind Sofa',    x: 250,  y: 864, w: 240, h: 112 },
    { id: 'sh_tree',     label: 'Behind Tree',    x: 540,  y: 660, w: 155, h: 115 },
    { id: 'sh_table',    label: 'Table Shadow',   x: 80,   y: 225, w: 145, h: 150 },
    { id: 'sh_kitchen',  label: 'Pantry Corner',  x: 555,  y: 345, w: 150, h: 125 },
    { id: 'sh_hall1',    label: 'Coat Corner',    x: 775,  y: 148, w: 145, h: 130 },
    { id: 'sh_hall2',    label: 'Curtain Shadow', x: 1245, y: 65,  w: 170, h: 125 },
    { id: 'sh_study1',   label: 'Bookshelf Nook', x: 800,  y: 595, w: 175, h: 115 },
    { id: 'sh_study2',   label: 'Velvet Curtain', x: 1265, y: 810, w: 155, h: 165 },
  ];

  // Warm festive light sources (fireplace, Christmas tree, cozy lamps)
  const LIGHTS = [
    { x: 115,  y: 740, r: 230, color: '255, 148, 66',  intensity: 0.34, flicker: true },  // Fireplace
    { x: 605,  y: 600, r: 205, color: '255, 214, 102', intensity: 0.28, flicker: true },  // Christmas Tree
    { x: 345,  y: 285, r: 220, color: '255, 226, 158', intensity: 0.24, flicker: false }, // Kitchen Ceiling
    { x: 1060, y: 260, r: 210, color: '255, 220, 150', intensity: 0.20, flicker: false }, // Hallway Lamp
    { x: 1240, y: 640, r: 215, color: '255, 200, 110', intensity: 0.26, flicker: true },  // Study Lights
  ];

  // Snowflakes visible through the big Hallway winter window
  const windowSnow = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.2 + Math.random() * 2.2,
    vy: 0.14 + Math.random() * 0.2,
    vx: -0.05 + Math.random() * 0.1,
  }));

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return (dx * dx + dy * dy) < (cr * cr);
  }

  function isPointInShadow(x, y) {
    for (const s of SHADOW_ZONES) {
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return true;
    }
    return false;
  }

  function getRoomAt(x, y) {
    for (const r of ROOMS) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.name;
    }
    return 'House';
  }

  // Smooth sliding circle-vs-rect collision resolution
  function resolveMovement(x, y, dx, dy, radius) {
    const allSolids = [...WALLS, ...FURNITURE];
    let nx = x + dx;
    let ny = y;

    for (const s of allSolids) {
      if (circleIntersectsRect(nx, ny, radius, s.x, s.y, s.w, s.h)) {
        nx = x;
        break;
      }
    }

    ny = y + dy;
    for (const s of allSolids) {
      if (circleIntersectsRect(nx, ny, radius, s.x, s.y, s.w, s.h)) {
        ny = y;
        break;
      }
    }

    nx = Math.max(40 + radius, Math.min(WORLD_W - 40 - radius, nx));
    ny = Math.max(40 + radius, Math.min(WORLD_H - 40 - radius, ny));
    return { x: nx, y: ny };
  }

  // Line-of-sight check (walls block vision cones; furniture is low except bookshelf/fridge)
  function hasLineOfSight(x1, y1, x2, y2) {
    const steps = 14;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      for (const w of WALLS) {
        if (px >= w.x && px <= w.x + w.w && py >= w.y && py <= w.y + w.h) return false;
      }
    }
    return true;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // ==================== MAP RENDERER ====================
  function drawHouseFloorAndProps(ctx, time, dt) {
    // Base warm backdrop
    ctx.fillStyle = '#181412';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // 1. Rooms & Floors
    for (const r of ROOMS) {
      if (r.style === 'tiles') {
        // Warm checkered Irish kitchen tiles
        const tile = 44;
        for (let ty = r.y; ty < r.y + r.h; ty += tile) {
          for (let tx = r.x; tx < r.x + r.w; tx += tile) {
            const alt = ((Math.floor(tx / tile) + Math.floor(ty / tile)) % 2) === 0;
            ctx.fillStyle = alt ? '#e8dcc6' : '#c9d1bd';
            ctx.fillRect(tx, ty, Math.min(tile, r.x + r.w - tx), Math.min(tile, r.y + r.h - ty));
          }
        }
      } else {
        // Cozy wood planks
        const palette = r.style === 'oak'
          ? ['#8d5d3b', '#835434', '#946441']
          : r.style === 'pine'
            ? ['#9c6e46', '#92643e', '#a4764d']
            : ['#6e482e', '#644028', '#774f34'];
        const plankH = 28;
        let row = 0;
        for (let py = r.y; py < r.y + r.h; py += plankH) {
          ctx.fillStyle = palette[row % palette.length];
          ctx.fillRect(r.x, py, r.w, Math.min(plankH, r.y + r.h - py));
          ctx.strokeStyle = 'rgba(35, 18, 8, 0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(r.x, py);
          ctx.lineTo(r.x + r.w, py);
          ctx.stroke();
          row++;
        }
      }

      // Subtle room label watermark
      ctx.save();
      ctx.font = '800 16px Nunito, sans-serif';
      ctx.fillStyle = 'rgba(255, 248, 232, 0.22)';
      ctx.textAlign = 'left';
      ctx.fillText(r.name.toUpperCase(), r.x + 18, r.y + r.h - 14);
      ctx.restore();
    }

    // 2. Decorative Rugs
    // Living room festive crimson rug
    drawRug(ctx, 185, 645, 340, 200, '#8d2429', '#d49d3b', '#63171b');
    // Study emerald Irish rug
    drawRug(ctx, 930, 665, 310, 175, '#1e5b3f', '#d4a644', '#133d29');
    // Hallway welcome mat
    drawRug(ctx, 985, 86, 150, 74, '#7d4d2c', '#e6c27a', '#593319');

    // 3. Shadow Zones (super readable cool twilight hiding spots!)
    for (const s of SHADOW_ZONES) {
      ctx.save();
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 18);
      const grad = ctx.createRadialGradient(
        s.x + s.w / 2, s.y + s.h / 2, 12,
        s.x + s.w / 2, s.y + s.h / 2, Math.max(s.w, s.h) * 0.65
      );
      grad.addColorStop(0, 'rgba(13, 25, 58, 0.66)');
      grad.addColorStop(1, 'rgba(18, 36, 78, 0.34)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(135, 184, 255, 0.5)';
      ctx.stroke();
      ctx.setLineDash([]);

      // Small crescent moon icon + "SHADOW" hint
      ctx.font = '700 11px Nunito, sans-serif';
      ctx.fillStyle = 'rgba(195, 222, 255, 0.72)';
      ctx.textAlign = 'center';
      ctx.fillText('🌙 SHADOW', s.x + s.w / 2, s.y + s.h - 11);
      ctx.restore();
    }

    // 4. Tangled blinking Christmas lights on the Study floor (Daddy's favorite "Kurde!" spot)
    drawTangledLights(ctx, 1110, 690, time);

    // 5. Walls (with cozy dark pine molding & festive holly garland accents)
    for (const w of WALLS) {
      ctx.fillStyle = '#2d1e17';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = '#473025';
      ctx.fillRect(w.x + 3, w.y + 3, Math.max(0, w.w - 6), Math.max(0, w.h - 6));
      ctx.strokeStyle = '#1b110c';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }

    // 6. Big Snowy Winter Window in Hallway (top wall, x: 960..1180)
    drawWinterWindow(ctx, 960, 4, 220, 34, time, dt);

    // 7. Furniture & Festive Props
    for (const f of FURNITURE) {
      drawFurnitureItem(ctx, f, time);
    }
  }

  function drawRug(ctx, x, y, w, h, main, border, inner) {
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = main;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = border;
    ctx.stroke();
    drawRoundedRect(ctx, x + 12, y + 12, w - 24, h - 24, 6);
    ctx.lineWidth = 2;
    ctx.strokeStyle = inner;
    ctx.stroke();
    ctx.restore();
  }

  function drawWinterWindow(ctx, x, y, w, h, time, dt) {
    ctx.save();
    // Night sky frame
    ctx.fillStyle = '#0d1d3b';
    ctx.fillRect(x, y, w, h);
    // Moon glow
    ctx.fillStyle = '#fff5c2';
    ctx.beginPath();
    ctx.arc(x + w - 34, y + 14, 7, 0, Math.PI * 2);
    ctx.fill();
    // Animated falling snow outside
    ctx.fillStyle = '#ffffff';
    for (const sf of windowSnow) {
      sf.y += sf.vy * (dt || 0.016);
      sf.x += sf.vx * (dt || 0.016);
      if (sf.y > 1) { sf.y = 0; sf.x = Math.random(); }
      if (sf.x < 0) sf.x = 1;
      if (sf.x > 1) sf.x = 0;
      ctx.beginPath();
      ctx.arc(x + sf.x * w, y + sf.y * h, sf.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Window panes & snow sill
    ctx.strokeStyle = '#e8dfd0';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x + w / 3, y); ctx.lineTo(x + w / 3, y + h);
    ctx.moveTo(x + (2 * w) / 3, y); ctx.lineTo(x + (2 * w) / 3, y + h);
    ctx.stroke();
    // Frosty glow spilling onto hallway floor
    const glow = ctx.createLinearGradient(0, y + h, 0, y + h + 65);
    glow.addColorStop(0, 'rgba(170, 212, 255, 0.24)');
    glow.addColorStop(1, 'rgba(170, 212, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 10, y + h, w + 20, 65);
    ctx.restore();
  }

  function drawTangledLights(ctx, cx, cy, time) {
    ctx.save();
    ctx.strokeStyle = '#1f4228';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 50, cy - 10);
    ctx.bezierCurveTo(cx - 20, cy - 45, cx + 35, cy + 35, cx + 55, cy - 15);
    ctx.bezierCurveTo(cx + 25, cy - 35, cx - 35, cy + 40, cx - 10, cy + 15);
    ctx.stroke();

    const colors = ['#ff4d4d', '#ffd23f', '#38e07b', '#4db8ff'];
    const pts = [
      [-42, -12], [-18, -28], [6, -6], [30, 14], [48, -10], [16, -20], [-20, 20], [-6, 12]
    ];
    pts.forEach(([ox, oy], i) => {
      const on = Math.sin(time * 5 + i * 1.1) > -0.25;
      const col = colors[i % colors.length];
      ctx.fillStyle = on ? col : '#4a4a4a';
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, on ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
      if (on) {
        ctx.fillStyle = col + '44';
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function drawFurnitureItem(ctx, f, time) {
    ctx.save();
    // Soft floor drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    drawRoundedRect(ctx, f.x + 5, f.y + 7, f.w, f.h, 10);
    ctx.fill();

    if (f.type === 'fireplace') {
      // Brick fireplace
      ctx.fillStyle = '#78342b';
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 6);
      ctx.fill();
      ctx.fillStyle = '#4d271f';
      ctx.fillRect(f.x + 10, f.y + 24, f.w - 20, f.h - 48);
      // Animated crackling fire
      const fl = Math.sin(time * 12) * 5;
      ctx.fillStyle = '#ff6d1f';
      ctx.beginPath();
      ctx.arc(f.x + f.w - 14, f.y + f.h / 2, 22 + fl * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe052';
      ctx.beginPath();
      ctx.arc(f.x + f.w - 16, f.y + f.h / 2 + fl * 0.2, 12, 0, Math.PI * 2);
      ctx.fill();
      // Mantlepiece & tiny stockings
      ctx.fillStyle = '#5c3824';
      ctx.fillRect(f.x + f.w - 12, f.y - 4, 14, f.h + 8);
      ['#d9383a', '#268c53', '#d9383a'].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(f.x + f.w - 8, f.y + 18 + idx * 46, 10, 18);
        ctx.fillStyle = '#fff';
        ctx.fillRect(f.x + f.w - 8, f.y + 18 + idx * 46, 10, 5);
      });
    } else if (f.type === 'tree') {
      // Twinkling Christmas Tree + wrapped presents!
      const cx = f.x + f.w / 2;
      const cy = f.y + f.h / 2;
      // Presents around base
      const gifts = [
        { dx: -44, dy: 28, w: 24, h: 20, c: '#d9383a', r: '#ffd24d' },
        { dx: 24,  dy: 32, w: 26, h: 22, c: '#2e86de', r: '#ff6b6b' },
        { dx: -38, dy: -40, w: 22, h: 20, c: '#f0932b', r: '#ffffff' },
      ];
      for (const g of gifts) {
        ctx.fillStyle = g.c;
        ctx.fillRect(cx + g.dx, cy + g.dy, g.w, g.h);
        ctx.fillStyle = g.r;
        ctx.fillRect(cx + g.dx + g.w / 2 - 2, cy + g.dy, 4, g.h);
        ctx.fillRect(cx + g.dx, cy + g.dy + g.h / 2 - 2, g.w, 4);
      }
      // Layered pine boughs
      [54, 42, 30, 18].forEach((rad, i) => {
        ctx.fillStyle = i % 2 === 0 ? '#145a32' : '#1e7a46';
        ctx.beginPath();
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2 + i * 0.25;
          const rr = a % 2 === 0 ? rad : rad * 0.78;
          const px = cx + Math.cos(ang) * rr;
          const py = cy + Math.sin(ang) * rr;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      });
      // Blinking ornaments
      const ornCols = ['#ff4d4d', '#ffd93d', '#54a0ff', '#ff9ff3', '#ffffff'];
      for (let i = 0; i < 10; i++) {
        const ang = i * 0.65 + 0.3;
        const dist = 16 + (i % 3) * 12;
        const ox = cx + Math.cos(ang) * dist;
        const oy = cy + Math.sin(ang) * dist;
        const bright = Math.sin(time * 4 + i * 1.3) > 0;
        ctx.fillStyle = ornCols[i % ornCols.length];
        ctx.beginPath();
        ctx.arc(ox, oy, bright ? 4.8 : 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Golden star topper
      ctx.fillStyle = '#ffe566';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.type === 'sofa') {
      // Cozy Irish emerald tartan sofa
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 14);
      ctx.fillStyle = '#1f6142';
      ctx.fill();
      ctx.strokeStyle = '#113a26';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Backrest & cushions
      drawRoundedRect(ctx, f.x + 8, f.y + f.h - 22, f.w - 16, 16, 8);
      ctx.fillStyle = '#15452e';
      ctx.fill();
      // Festive plaid cushion lines
      ctx.strokeStyle = 'rgba(217, 56, 58, 0.45)';
      ctx.lineWidth = 3;
      for (let px = f.x + 30; px < f.x + f.w - 20; px += 44) {
        ctx.beginPath();
        ctx.moveTo(px, f.y + 8);
        ctx.lineTo(px, f.y + f.h - 24);
        ctx.stroke();
      }
      // Cozy throw pillow
      ctx.fillStyle = '#d9383a';
      drawRoundedRect(ctx, f.x + 18, f.y + 16, 26, 26, 6);
      ctx.fill();
    } else if (f.type === 'armchair') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 14);
      ctx.fillStyle = '#9c3236';
      ctx.fill();
      ctx.strokeStyle = '#5e1a1d';
      ctx.lineWidth = 3;
      ctx.stroke();
      drawRoundedRect(ctx, f.x + 12, f.y + 12, f.w - 24, f.h - 24, 8);
      ctx.fillStyle = '#b84247';
      ctx.fill();
    } else if (f.type === 'table') {
      // Kitchen table with gingerbread cookies & cocoa mugs!
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 12);
      ctx.fillStyle = '#a46b3e';
      ctx.fill();
      ctx.strokeStyle = '#633c1e';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Red festive runner
      ctx.fillStyle = '#b52b2e';
      ctx.fillRect(f.x + 16, f.y + f.h / 2 - 14, f.w - 32, 28);
      // Plate of gingerbread cookies
      ctx.fillStyle = '#fff8eb';
      ctx.beginPath();
      ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 22, 0, Math.PI * 2);
      ctx.fill();
      [[-7, -5], [7, -4], [0, 7]].forEach(([dx, dy]) => {
        ctx.fillStyle = '#b56c2e';
        ctx.beginPath();
        ctx.arc(f.x + f.w / 2 + dx, f.y + f.h / 2 + dy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
      // Two hot cocoa mugs
      [f.x + 36, f.x + f.w - 36].forEach((mx) => {
        ctx.fillStyle = '#27ae60';
        ctx.beginPath();
        ctx.arc(mx, f.y + f.h / 2, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5c3317';
        ctx.beginPath();
        ctx.arc(mx, f.y + f.h / 2, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (f.type === 'counter') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 6);
      ctx.fillStyle = '#d9ccb4';
      ctx.fill();
      ctx.strokeStyle = '#807058';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Stove burners
      ctx.fillStyle = '#2d3436';
      ctx.fillRect(f.x + 24, f.y + 10, 96, 48);
      [[48, 26], [96, 26], [48, 46], [96, 46]].forEach(([bx, by]) => {
        ctx.fillStyle = '#636e72';
        ctx.beginPath();
        ctx.arc(f.x + bx, f.y + by, 8, 0, Math.PI * 2);
        ctx.fill();
      });
      // Sink
      ctx.fillStyle = '#95a5a6';
      drawRoundedRect(ctx, f.x + 240, f.y + 12, 95, 44, 6);
      ctx.fill();
    } else if (f.type === 'fridge') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 8);
      ctx.fillStyle = '#dfe6e9';
      ctx.fill();
      ctx.strokeStyle = '#95a5a6';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else if (f.type === 'coatrack') {
      ctx.fillStyle = '#5c3a21';
      ctx.beginPath();
      ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9383a';
      ctx.beginPath();
      ctx.arc(f.x + f.w / 2 + 8, f.y + f.h / 2 - 4, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#27ae60';
      ctx.beginPath();
      ctx.arc(f.x + f.w / 2 - 10, f.y + f.h / 2 + 6, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.type === 'console' || f.type === 'desk') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 8);
      ctx.fillStyle = '#7a4b2a';
      ctx.fill();
      ctx.strokeStyle = '#472813';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Papers & festive candle/lamp
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(f.x + 20, f.y + 16, 46, 34);
      ctx.fillStyle = '#ffd24d';
      ctx.beginPath();
      ctx.arc(f.x + f.w - 30, f.y + f.h / 2, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.type === 'bookshelf') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 6);
      ctx.fillStyle = '#593319';
      ctx.fill();
      ctx.strokeStyle = '#331c0c';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const bcols = ['#d9383a', '#2e86de', '#27ae60', '#f39c12', '#8e44ad'];
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = bcols[i % bcols.length];
        ctx.fillRect(f.x + 12 + i * 15, f.y + 10, 11, f.h - 20);
      }
    }
    ctx.restore();
  }

  function drawWarmLighting(ctx, time) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of LIGHTS) {
      const flick = l.flicker ? (Math.sin(time * 7 + l.x) * 0.04) : 0;
      const alpha = Math.max(0.05, l.intensity + flick);
      const grad = ctx.createRadialGradient(l.x, l.y, 10, l.x, l.y, l.r);
      grad.addColorStop(0, `rgba(${l.color}, ${alpha})`);
      grad.addColorStop(1, `rgba(${l.color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  global.GameMap = {
    WORLD_W,
    WORLD_H,
    ROOMS,
    WALLS,
    FURNITURE,
    SHADOW_ZONES,
    LIGHTS,
    isPointInShadow,
    getRoomAt,
    resolveMovement,
    hasLineOfSight,
    drawHouseFloorAndProps,
    drawWarmLighting,
    drawRoundedRect,
  };
})(window);
