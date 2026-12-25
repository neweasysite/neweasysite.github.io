// Cozy Irish Christmas House v1.1.0 — Physical Furniture Cover, Real Occlusion & 4-Room Layout
(function (global) {
  'use strict';

  const WORLD_W = 1480;
  const WORLD_H = 1040;

  const ROOMS = [
    { id: 'kitchen',  name: 'Kitchen',        x: 40,  y: 40,  w: 700, h: 460, style: 'tiles' },
    { id: 'hallway',  name: 'Hallway',        x: 740, y: 40,  w: 700, h: 440, style: 'pine' },
    { id: 'living',   name: 'Living Room',    x: 40,  y: 500, w: 700, h: 500, style: 'oak' },
    { id: 'study',    name: 'Lights Nook',    x: 740, y: 480, w: 700, h: 520, style: 'walnut' },
  ];

  // Solid walls with wide doorways so movement is buttery smooth
  const WALLS = [
    { x: 0,    y: 0,    w: 1480, h: 40 },
    { x: 0,    y: 1000, w: 1480, h: 40 },
    { x: 0,    y: 0,    w: 40,   h: 1040 },
    { x: 1440, y: 0,    w: 40,   h: 1040 },

    // Kitchen <-> Living Room (doorway x: 300..470)
    { x: 40,   y: 488,  w: 260,  h: 24 },
    { x: 470,  y: 488,  w: 270,  h: 24 },

    // Kitchen <-> Hallway (doorway y: 185..345) — v2.0.14: the partition
    // wall removed for the 2.0.13 foyer is restored; the front door moved
    // LEFT of it into the kitchen's north wall (x:600, where the fridge was).
    { x: 728,  y: 40,   w: 24,   h: 145 },
    { x: 728,  y: 345,  w: 24,   h: 167 },

    // Living Room <-> Lights Nook (doorway y: 655..825)
    { x: 728,  y: 512,  w: 24,   h: 143 },
    { x: 728,  y: 825,  w: 24,   h: 175 },

    // Hallway <-> Lights Nook (doorway x: 980..1160)
    { x: 752,  y: 468,  w: 228,  h: 24 },
    { x: 1160, y: 468,  w: 280,  h: 24 },
  ];

  // Static architectural props (not cover spots, solid collision)
  const STATIC_PROPS = [
    { id: 'counter',   type: 'counter',   x: 70,   y: 52,  w: 380, h: 66 },
    // v2.0.15: fridge moved DOWN the left kitchen wall, well away from the
    // gas stove on the counter (stove ends y:118, fridge starts y:232) and
    // turned back-to-the-west-wall, front facing RIGHT (east): depth runs
    // west-east (w:62), door width runs north-south (h:88).
    { id: 'fridge',    type: 'fridge',    x: 42,   y: 232, w: 62,  h: 88, front: 'right' },
    { id: 'fireplace', type: 'fireplace', x: 48,   y: 665, w: 72,  h: 162 },
    { id: 'desk',      type: 'desk',      x: 1200, y: 540, w: 190, h: 82 },
    { id: 'tv_stand',  type: 'tv_stand',  x: 182,  y: 518, w: 106, h: 46 },
    { id: 'aquarium',  type: 'aquarium',  x: 1012, y: 836, w: 226, h: 128 }, // v2.0.7: big glowing fish tank (drawn by pets.js)
    // v2.0.7: Eve's hamster cage moved OUT of the Living Room <-> Lights Nook doorway
    // (was x:640,y:730, right in the entrance) into the living-room corner by the fireplace.
    // Solid for Nathaniel, adults and animals; nav grid routes everyone around it.
    { id: 'hamster_cage', type: 'hamster_cage', x: 56, y: 920, w: 80, h: 52 }, // drawn by pets.js
  ];

  // Physical COVER FURNITURE — Nathaniel physically hides BEHIND them (furniture renders ON TOP of his body!)
  // Each item has: hideX/hideY (where Nathaniel tucks in), peekX/peekY (where his peeking head & eyes appear),
  // exitX/exitY (safe spot when popping out), and label.
  const COVER_FURNITURE = [
    // === LIVING ROOM ===
    {
      id: 'sofa', type: 'sofa', room: 'living', label: 'Behind Sofa', icon: '🛋️',
      x: 240, y: 785, w: 205, h: 78,
      hideX: 342, hideY: 856, peekX: 342, peekY: 804, exitX: 342, exitY: 888,
    },
    {
      id: 'tree', type: 'tree', room: 'living', label: 'Behind Tree', icon: '🎄',
      x: 545, y: 550, w: 112, h: 112,
      hideX: 602, hideY: 645, peekX: 598, peekY: 600, exitX: 602, exitY: 690,
    },
    {
      id: 'presents', type: 'presents', room: 'living', label: 'Behind Presents', icon: '🎁',
      x: 540, y: 845, w: 115, h: 76,
      hideX: 598, hideY: 912, peekX: 598, peekY: 864, exitX: 598, exitY: 944,
    },
    {
      id: 'curtain_lr', type: 'curtain', room: 'living', label: 'Behind Curtain', icon: '🪟',
      x: 68, y: 530, w: 96, h: 66,
      hideX: 116, hideY: 586, peekX: 116, peekY: 562, exitX: 116, exitY: 622,
    },

    // === KITCHEN ===
    {
      id: 'table', type: 'table', room: 'kitchen', label: 'Under Table', icon: '🍽️',
      x: 250, y: 240, w: 195, h: 108,
      hideX: 348, hideY: 334, peekX: 348, peekY: 288, exitX: 348, exitY: 374,
    },
    {
      id: 'island', type: 'island', room: 'kitchen', label: 'Behind Island', icon: '🧁',
      x: 78, y: 345, w: 120, h: 68,
      hideX: 138, hideY: 404, peekX: 138, peekY: 365, exitX: 138, exitY: 438,
    },
    {
      id: 'cupboard', type: 'cupboard', room: 'kitchen', label: 'Behind Cupboard', icon: '🚪',
      x: 565, y: 345, w: 120, h: 74,
      hideX: 625, hideY: 408, peekX: 625, peekY: 370, exitX: 625, exitY: 444,
    },

    // === HALLWAY ===
    {
      id: 'coatrack', type: 'coatrack', room: 'hallway', label: 'Behind Coats', icon: '🧥',
      x: 786, y: 90, w: 86, h: 86,
      hideX: 829, hideY: 164, peekX: 829, peekY: 126, exitX: 829, exitY: 202,
    },
    {
      id: 'shoecab', type: 'console', room: 'hallway', label: 'Behind Cabinet', icon: '🥾',
      x: 1235, y: 265, w: 155, h: 66,
      hideX: 1312, hideY: 320, peekX: 1312, peekY: 284, exitX: 1312, exitY: 356,
    },
    {
      id: 'curtain_hall', type: 'curtain', room: 'hallway', label: 'Behind Curtain', icon: '🪟',
      x: 1205, y: 66, w: 118, h: 66,
      hideX: 1264, hideY: 122, peekX: 1264, peekY: 98, exitX: 1264, exitY: 158,
    },

    // === LIGHTS NOOK / STUDY ===
    {
      id: 'studyChair', type: 'armchair', room: 'study', label: 'Behind Armchair', icon: '🪑',
      x: 915, y: 825, w: 96, h: 84,
      hideX: 963, hideY: 898, peekX: 963, peekY: 848, exitX: 963, exitY: 936,
    },
    {
      id: 'bookshelf', type: 'bookshelf', room: 'study', label: 'Behind Bookshelf', icon: '📚',
      x: 815, y: 530, w: 160, h: 68,
      hideX: 895, hideY: 588, peekX: 895, peekY: 556, exitX: 895, exitY: 626,
    },
    {
      id: 'ornamentBoxes', type: 'boxes', room: 'study', label: 'Behind Boxes', icon: '📦',
      x: 1255, y: 830, w: 128, h: 82,
      hideX: 1319, hideY: 900, peekX: 1319, peekY: 852, exitX: 1319, exitY: 938,
    },
  ];

  // Open, well-lit adult activity spots per room (NEVER inside cover spots!)
  // Each spot has a facing angle (e.g. facing fireplace, counter, tangled lights, presents) so adults look busy!
  const ROOM_ACTIVITY_SPOTS = {
    kitchen: [
      { x: 260, y: 158, facing: -Math.PI / 2, task: '🍪 Baking!' },
      { x: 510, y: 205, facing: Math.PI,      task: '☕ Hot cocoa!' },
      { x: 350, y: 420, facing: -Math.PI / 2, task: '🍪 Cookies!' },
      { x: 180, y: 235, facing: 0,            task: '🥣 Mixing!' },
    ],
    hallway: [
      { x: 900,  y: 220, facing: -Math.PI / 2, task: '❄️ Snow outside!' }, // v2.0.14: hallway again (wall restored), looking north
      { x: 1120, y: 315, facing: 0,            task: '🎁 Wrapping!' },
      { x: 930,  y: 345, facing: -Math.PI / 4, task: '📱 Checking list!' },
      { x: 1060, y: 255, facing: Math.PI / 2,  task: '🧣 Tidying up!' },
    ],
    living: [
      { x: 185, y: 745, facing: Math.PI,      task: '🔥 Warming up!' },
      { x: 455, y: 650, facing: 0,            task: '🎄 Decorating!' },
      { x: 345, y: 685, facing: Math.PI / 2,  task: '🎁 Checking gifts!' },
      { x: 200, y: 650, facing: Math.PI / 3,  task: '🧦 Stockings!' },
    ],
    study: [
      { x: 1105, y: 715, facing: 0,            task: '💡 Fixing lights!' },
      { x: 1215, y: 675, facing: -Math.PI / 2, task: '🔌 Untangling!' },
      { x: 1075, y: 805, facing: -Math.PI / 3, task: '🔧 Testing bulbs!' },
      { x: 920,  y: 715, facing: 0,            task: '📦 Sorting!' },
    ],
  };

  // Warm festive light sources
  const LIGHTS = [
    { x: 120,  y: 745, r: 235, color: '255, 148, 66',  intensity: 0.34, flicker: true },  // Fireplace
    { x: 600,  y: 605, r: 215, color: '255, 214, 102', intensity: 0.28, flicker: true },  // Christmas Tree
    { x: 345,  y: 285, r: 235, color: '255, 226, 158', intensity: 0.22, flicker: false }, // Kitchen Lamp
    { x: 1065, y: 260, r: 220, color: '255, 220, 150', intensity: 0.20, flicker: false }, // Hallway Lamp
    { x: 1140, y: 700, r: 230, color: '255, 200, 110', intensity: 0.26, flicker: true },  // Lights Nook
  ];

  // v2.7.66: north-wall window x positions (52 wide each).
  // 415/700/820/940 = the yard facade windows shifted by the
  // door offset (730 outside -> 600 inside); the rest continue
  // the same 120 rhythm along the longer indoor wall.
  const HOUSE_WINDOWS = [175, 295, 415, 700, 820, 940, 1060, 1180, 1300];
  const FACADE_WINDOWS_INDOOR = [415, 700, 820, 940];

  const windowSnow = Array.from({ length: 28 }, () => ({
    x: Math.random(), y: Math.random(),
    r: 1.2 + Math.random() * 2.2,
    vy: 0.14 + Math.random() * 0.2,
    vx: -0.05 + Math.random() * 0.1,
  }));

  function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return (dx * dx + dy * dy) < (cr * cr);
  }

  function getRoomAt(x, y) {
    for (const r of ROOMS) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.id;
    }
    return 'hallway';
  }

  function getRoomLabel(roomId) {
    const r = ROOMS.find((it) => it.id === roomId);
    return r ? r.name : 'House';
  }

  function findNearestCover(x, y, maxDist = 92) {
    let best = null;
    let bestD = maxDist;
    for (const c of COVER_FURNITURE) {
      // Distance to the hide spot or furniture center
      const dHide = Math.hypot(x - c.hideX, y - c.hideY);
      const dExit = Math.hypot(x - c.exitX, y - c.exitY);
      const d = Math.min(dHide, dExit);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  function getCoverById(id) {
    return COVER_FURNITURE.find((c) => c.id === id) || null;
  }

  function isCircleFree(x, y, radius) {
    if (x < 40 + radius || x > WORLD_W - 40 - radius || y < 40 + radius || y > WORLD_H - 40 - radius) {
      return false;
    }
    const solids = [...WALLS, ...STATIC_PROPS, ...COVER_FURNITURE];
    for (const s of solids) {
      if (circleIntersectsRect(x, y, radius, s.x, s.y, s.w, s.h)) return false;
    }
    return true;
  }

  function findDirectionalExit(cover, dirX, dirY, radius) {
    const fallback = { x: cover.exitX, y: cover.exitY, angle: null, usedDefault: true };
    const mag = Math.hypot(dirX || 0, dirY || 0);
    if (mag < 0.15) return fallback;

    const baseAngle = Math.atan2(dirY, dirX);
    const cx = cover.x + cover.w / 2;
    const cy = cover.y + cover.h / 2;
    const halfW = cover.w / 2 + radius + 8;
    const halfH = cover.h / 2 + radius + 8;

    const offsets = [0, 0.26, -0.26]; // 0 deg, +15 deg, -15 deg
    for (const off of offsets) {
      const a = baseAngle + off;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const tx = Math.abs(ux) > 1e-4 ? halfW / Math.abs(ux) : Infinity;
      const ty = Math.abs(uy) > 1e-4 ? halfH / Math.abs(uy) : Infinity;
      const dist = Math.min(tx, ty);
      const candX = cx + ux * dist;
      const candY = cy + uy * dist;
      if (isCircleFree(candX, candY, radius)) {
        return { x: candX, y: candY, angle: a, usedDefault: false };
      }
    }
    return fallback;
  }

  function resolveMovement(x, y, dx, dy, radius, ignoreCoverId = null) {
    const solids = [
      ...WALLS,
      ...STATIC_PROPS,
      ...COVER_FURNITURE.filter((c) => c.id !== ignoreCoverId),
    ];

    let nx = x + dx;
    let ny = y;
    for (const s of solids) {
      if (circleIntersectsRect(nx, ny, radius, s.x, s.y, s.w, s.h)) {
        nx = x;
        break;
      }
    }

    ny = y + dy;
    for (const s of solids) {
      if (circleIntersectsRect(nx, ny, radius, s.x, s.y, s.w, s.h)) {
        ny = y;
        break;
      }
    }

    nx = Math.max(40 + radius, Math.min(WORLD_W - 40 - radius, nx));
    ny = Math.max(40 + radius, Math.min(WORLD_H - 40 - radius, ny));
    return { x: nx, y: ny };
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    const steps = 16;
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

  // ==================== FLOOR, WALLS & STATIC PROPS ====================
  function drawHouseFloorAndWalls(ctx, time, dt) {
    ctx.fillStyle = '#181412';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // 1. Rooms & Floors
    for (const r of ROOMS) {
      if (r.style === 'tiles') {
        const tile = 44;
        for (let ty = r.y; ty < r.y + r.h; ty += tile) {
          for (let tx = r.x; tx < r.x + r.w; tx += tile) {
            const alt = ((Math.floor(tx / tile) + Math.floor(ty / tile)) % 2) === 0;
            ctx.fillStyle = alt ? '#e8dcc6' : '#c9d1bd';
            ctx.fillRect(tx, ty, Math.min(tile, r.x + r.w - tx), Math.min(tile, r.y + r.h - ty));
          }
        }
      } else {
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

      ctx.save();
      ctx.font = '800 16px Nunito, sans-serif';
      ctx.fillStyle = 'rgba(255, 248, 232, 0.24)';
      ctx.textAlign = 'left';
      ctx.fillText(r.name.toUpperCase(), r.x + 18, r.y + r.h - 14);
      ctx.restore();
    }

    // 2. Cozy Rugs
    drawRug(ctx, 170, 640, 340, 195, '#8d2429', '#d49d3b', '#63171b');
    drawRug(ctx, 975, 650, 290, 165, '#1e5b3f', '#d4a644', '#133d29');
    drawRug(ctx, 985, 86, 150, 72, '#7d4d2c', '#e6c27a', '#593319');
    drawRug(ctx, 548, 84, 104, 162, '#8d2429', '#d49d3b', '#63171b'); // v2.0.14: entrance runner from the front door (x:600)

    // 3. Tangled Christmas lights in Lights Nook
    drawTangledLights(ctx, 1130, 705, time);

    // 4. Walls
    for (const w of WALLS) {
      ctx.fillStyle = '#2d1e17';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = '#473025';
      ctx.fillRect(w.x + 3, w.y + 3, Math.max(0, w.w - 6), Math.max(0, w.h - 6));
      ctx.strokeStyle = '#1b110c';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }

    // 5. v2.7.66: the north wall windows copy the FACADE layout
    // seen from the yard, door-relative 1:1. Outside (yard.js
    // FACADE_WINDOWS) the windows sit at x 545 / 830 / 950 / 1070
    // (52 wide) around the door at 730 — one west of the porch,
    // then three east of it, evenly spaced. Inside the door is at
    // 600, exactly 130 west, so the same windows land at
    // 415 / 700 / 820 / 940. No sidelights hugging the door any
    // more. The 120 rhythm continues past the facade section to
    // the longer indoor wall (kitchen windows over the counter,
    // hallway windows east, one behind the hallway curtain).
    for (const wx of HOUSE_WINDOWS) drawWinterWindow(ctx, wx, 4, 52, 34, time, dt);

    // 5b. Subtle twinkling Christmas garlands across the 4 interior doorways
    drawDoorwayGarland(ctx, 304, 492, 466, 492, time);
    drawDoorwayGarland(ctx, 984, 472, 1156, 472, time);
    drawDoorwayGarland(ctx, 554, 47, 646, 47, time); // v2.0.14: garland over the front door
    drawDoorwayGarland(ctx, 732, 660, 732, 820, time);

    // 5c. Warm flickering fireplace glow & rising embers in Living Room
    const firePulse = 0.22 + Math.sin(time * 7.5) * 0.04;
    const fGrad = ctx.createRadialGradient(118, 746, 12, 118, 746, 155);
    fGrad.addColorStop(0, `rgba(255, 165, 65, ${firePulse})`);
    fGrad.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = fGrad;
    ctx.beginPath(); ctx.arc(118, 746, 155, 0, Math.PI * 2); ctx.fill();
    for (let e = 0; e < 3; e++) {
      const ep = ((time * 0.55 + e * 0.33) % 1);
      ctx.fillStyle = `rgba(255, 220, 110, ${(1 - ep) * 0.65})`;
      ctx.beginPath();
      ctx.arc(124 + Math.sin(time * 4 + e * 2) * 8 + ep * 18, 746 - ep * 22 + (e - 1) * 14, 2.2 * (1 - ep * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }

    // 5d. Gentle warm steam wisps rising from Kitchen counter pots & cocoa
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const sp = (time * 0.42 + s * 0.33) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - sp) * 0.28})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sx = 248 + s * 14 + Math.sin(time * 3 + s) * 4;
      const sy = 88 - sp * 26;
      ctx.arc(sx, sy, 4 + sp * 4, 0, Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.restore();

    // 6. Static Props
    for (const p of STATIC_PROPS) {
      drawFurnitureItem(ctx, p, time, false, false);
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
    ctx.fillStyle = '#0d1d3b';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff5c2';
    ctx.beginPath();
    ctx.arc(x + w - 34, y + 14, 7, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.strokeStyle = '#e8dfd0';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x + w / 3, y); ctx.lineTo(x + w / 3, y + h);
    ctx.moveTo(x + (2 * w) / 3, y); ctx.lineTo(x + (2 * w) / 3, y + h);
    ctx.stroke();
    const glow = ctx.createLinearGradient(0, y + h, 0, y + h + 65);
    glow.addColorStop(0, 'rgba(170, 212, 255, 0.24)');
    glow.addColorStop(1, 'rgba(170, 212, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 10, y + h, w + 20, 65);
    ctx.restore();
  }

  function drawDoorwayGarland(ctx, x1, y1, x2, y2, time) {
    ctx.save();
    ctx.strokeStyle = '#1b5e36';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const bulbCols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff'];
    const count = 6;
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const bx = x1 + (x2 - x1) * t;
      const by = y1 + (y2 - y1) * t;
      const on = Math.sin(time * 3.8 + i * 1.2) > -0.15;
      ctx.fillStyle = on ? bulbCols[i % bulbCols.length] : '#2c3e33';
      ctx.beginPath();
      ctx.arc(bx, by, on ? 3.2 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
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
    const pts = [[-42, -12], [-18, -28], [6, -6], [30, 14], [48, -10], [16, -20], [-20, 20], [-6, 12]];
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

  // ==================== INDIVIDUAL FURNITURE RENDERER ====================
  function drawFurnitureItem(ctx, f, time, isNearby = false, isOccupied = false) {
    if (f.type === 'aquarium' || f.type === 'hamster_cage') return; // drawn by pets.js
    ctx.save();

    // Subtle warm golden outline when Nathaniel is right next to a cover spot (so a 7yo knows he can hide here!)
    if (isNearby && !isOccupied) {
      ctx.strokeStyle = 'rgba(255, 224, 120, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      drawRoundedRect(ctx, f.x - 5, f.y - 5, f.w + 10, f.h + 10, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (isOccupied) {
      // Soft moonlight stealth glow around the furniture currently hiding Nathaniel
      ctx.strokeStyle = 'rgba(130, 195, 255, 0.85)';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, f.x - 4, f.y - 4, f.w + 8, f.h + 8, 14);
      ctx.stroke();
    }

    // Soft drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    drawRoundedRect(ctx, f.x + 5, f.y + 7, f.w, f.h, 10);
    ctx.fill();

    if (f.type === 'tv_stand') {
      // Cozy wooden TV cabinet
      drawRoundedRect(ctx, f.x, f.y + 8, f.w, f.h - 8, 8);
      ctx.fillStyle = '#5c3824';
      ctx.fill();
      ctx.strokeStyle = '#361f12';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Retro TV chassis on top
      drawRoundedRect(ctx, f.x + 12, f.y + 2, f.w - 24, 34, 6);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Glowing green Brick Game LCD screen with animated mini-car pixels!
      const glow = 0.85 + Math.sin(time * 5) * 0.15;
      drawRoundedRect(ctx, f.x + 18, f.y + 6, f.w - 44, 24, 3);
      ctx.fillStyle = `rgba(155, 188, 15, ${glow})`;
      ctx.fill();
      // Tiny animated pixel road/car on the TV screen
      const roadShift = Math.floor(time * 8) % 6;
      ctx.fillStyle = '#0f380f';
      for (let ry = 0; ry < 20; ry += 6) {
        ctx.fillRect(f.x + 21, f.y + 7 + ((ry + roadShift) % 20), 3, 3);
        ctx.fillRect(f.x + f.w - 31, f.y + 7 + ((ry + roadShift) % 20), 3, 3);
      }
      const carX = f.x + 36 + Math.round(Math.sin(time * 2.4)) * 9;
      ctx.fillRect(carX, f.y + 21, 5, 6);
      ctx.fillRect(carX - 2, f.y + 23, 9, 3);
      // Little console & controller beside TV
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(f.x + f.w - 18, f.y + 13, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(f.x + f.w - 18, f.y + 23, 2.5, 0, Math.PI * 2); ctx.fill();
      // Floating "📺 PLAY" badge when nearby
      if (isNearby) {
        const bob = Math.sin(time * 6) * 2.5;
        const bx = f.x + f.w / 2;
        const by = f.y - 16 + bob;
        ctx.fillStyle = 'rgba(2, 132, 199, 0.94)';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.6;
        drawRoundedRect(ctx, bx - 40, by - 10, 80, 20, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 10.5px Nunito, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('📺 PLAY TV!', bx, by + 0.5);
      }
    } else if (f.type === 'fireplace') {
      ctx.fillStyle = '#78342b';
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 6);
      ctx.fill();
      ctx.fillStyle = '#4d271f';
      ctx.fillRect(f.x + 10, f.y + 24, f.w - 20, f.h - 48);
      const fl = Math.sin(time * 12) * 5;
      ctx.fillStyle = '#ff6d1f';
      ctx.beginPath();
      ctx.arc(f.x + f.w - 14, f.y + f.h / 2, 22 + fl * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe052';
      ctx.beginPath();
      ctx.arc(f.x + f.w - 16, f.y + f.h / 2 + fl * 0.2, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c3824';
      ctx.fillRect(f.x + f.w - 12, f.y - 4, 14, f.h + 8);
      ['#d9383a', '#268c53', '#d9383a'].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(f.x + f.w - 8, f.y + 18 + idx * 46, 10, 18);
        ctx.fillStyle = '#fff';
        ctx.fillRect(f.x + f.w - 8, f.y + 18 + idx * 46, 10, 5);
      });
    } else if (f.type === 'tree') {
      // v2.7.77: a proper PERSPECTIVE Christmas tree, like the
      // pines on the road to the shop (village.js drawTree) —
      // trunk in a stand, three tapering tiers rising to a star
      // on top — only smaller, house-sized. No more top-down
      // concentric star-circles with the star in the middle.
      // Footprint/hide spot unchanged (f.x..f.x+f.w, base at the
      // bottom of the box), so hiding behind it works as before.
      const cx = f.x + f.w / 2;
      const baseY = f.y + f.h - 6;          // floor line of the tree
      const lightsOff = !!global.GameMap.treeLightsOff;
      // soft shadow pool under the branches
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 2, 46, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // trunk + stand
      ctx.fillStyle = '#5e4028';
      ctx.fillRect(cx - 5, baseY - 16, 10, 16);
      ctx.fillStyle = '#8a2f2b';
      drawRoundedRect(ctx, cx - 17, baseY - 5, 34, 8, 3);
      ctx.fill();
      ctx.fillStyle = '#ffd24d';
      ctx.fillRect(cx - 17, baseY - 5, 34, 2.5);
      // three perspective tiers, widest at the bottom (same
      // curved-triangle language as the village pines)
      const tiers = [
        { w: 92, top: -58, h: 46 },
        { w: 72, top: -84, h: 42 },
        { w: 48, top: -106, h: 38 },
      ];
      tiers.forEach((tier, i) => {
        const ty = baseY + tier.top;
        ctx.fillStyle = lightsOff
          ? (i % 2 === 0 ? '#0c361e' : '#124628')
          : (i % 2 === 0 ? '#145a32' : '#1e7a46');
        ctx.beginPath();
        ctx.moveTo(cx - tier.w / 2, ty + tier.h);
        ctx.quadraticCurveTo(cx, ty - 7, cx + tier.w / 2, ty + tier.h);
        ctx.quadraticCurveTo(cx, ty + tier.h - 11, cx - tier.w / 2, ty + tier.h);
        ctx.fill();
        // lighter front face so the tier reads as volume, not a
        // flat cut-out (the dolny bok of the branches)
        ctx.fillStyle = lightsOff ? 'rgba(255,255,255,0.05)' : 'rgba(140,255,180,0.13)';
        ctx.beginPath();
        ctx.moveTo(cx - tier.w * 0.36, ty + tier.h * 0.52);
        ctx.quadraticCurveTo(cx, ty - 2, cx + tier.w * 0.36, ty + tier.h * 0.52);
        ctx.quadraticCurveTo(cx, ty + tier.h * 0.4, cx - tier.w * 0.36, ty + tier.h * 0.52);
        ctx.fill();
      });
      // garland swags across the tiers
      ctx.strokeStyle = lightsOff ? '#3d4a3a' : '#ffd24d';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (const [gw, gy] of [[80, -34], [62, -58], [42, -80]]) {
        ctx.beginPath();
        ctx.moveTo(cx - gw / 2, baseY + gy);
        ctx.quadraticCurveTo(cx, baseY + gy + 13, cx + gw / 2, baseY + gy);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
      // baubles + twinkling lights hung on the tiers
      const ornCols = ['#ff4d4d', '#ffd93d', '#54a0ff', '#ff9ff3', '#ffffff'];
      const orns = [
        [-30, -26], [-8, -20], [16, -28], [34, -22],
        [-24, -50], [2, -44], [24, -52],
        [-14, -72], [12, -76], [0, -92],
      ];
      orns.forEach(([ox, oy], i) => {
        const bright = !lightsOff && Math.sin(time * 4 + i * 1.3) > 0;
        if (bright) {
          ctx.fillStyle = ornCols[i % ornCols.length] + '44';
          ctx.beginPath();
          ctx.arc(cx + ox, baseY + oy, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = lightsOff ? '#2f3d34' : ornCols[i % ornCols.length];
        ctx.beginPath();
        ctx.arc(cx + ox, baseY + oy, lightsOff ? 3.2 : (bright ? 4.8 : 3.8), 0, Math.PI * 2);
        ctx.fill();
        if (!lightsOff) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath();
          ctx.arc(cx + ox - 1.4, baseY + oy - 1.4, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      // star on TOP, where a star belongs
      const starY = baseY - 112;
      if (!lightsOff) {
        ctx.fillStyle = 'rgba(255,229,102,0.3)';
        ctx.beginPath();
        ctx.arc(cx, starY, 17 + Math.sin(time * 3) * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = lightsOff ? '#5c5a44' : '#ffe566';
      ctx.beginPath();
      for (let a = 0; a < 10; a++) {
        const ang = -Math.PI / 2 + (a / 10) * Math.PI * 2;
        const rr = a % 2 === 0 ? 11 : 4.8;
        const px = cx + Math.cos(ang) * rr;
        const py = starY + Math.sin(ang) * rr;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      // gifts at the foot of the tree, in front of the stand
      const gifts = [
        { dx: -48, dy: -20, w: 24, h: 20, c: '#d9383a', r: '#ffd24d' },
        { dx: 26,  dy: -18, w: 26, h: 22, c: '#2e86de', r: '#ff6b6b' },
        { dx: -34, dy: -34, w: 20, h: 17, c: '#f0932b', r: '#ffffff' },
      ];
      for (const g of gifts) {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(cx + g.dx + 2, baseY + g.dy + g.h - 1, g.w, 3);
        ctx.fillStyle = g.c;
        ctx.fillRect(cx + g.dx, baseY + g.dy, g.w, g.h);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(cx + g.dx, baseY + g.dy, g.w, 4);
        ctx.fillStyle = g.r;
        ctx.fillRect(cx + g.dx + g.w / 2 - 2, baseY + g.dy, 4, g.h);
        ctx.fillRect(cx + g.dx, baseY + g.dy + g.h / 2 - 2, g.w, 4);
      }
    } else if (f.type === 'sofa') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 14);
      ctx.fillStyle = '#1f6142';
      ctx.fill();
      ctx.strokeStyle = '#113a26';
      ctx.lineWidth = 3;
      ctx.stroke();
      // High backrest along bottom edge (perfect for ducking behind!)
      drawRoundedRect(ctx, f.x + 6, f.y + f.h - 24, f.w - 12, 20, 8);
      ctx.fillStyle = '#13402a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 56, 58, 0.45)';
      ctx.lineWidth = 3;
      for (let px = f.x + 30; px < f.x + f.w - 20; px += 44) {
        ctx.beginPath();
        ctx.moveTo(px, f.y + 8);
        ctx.lineTo(px, f.y + f.h - 26);
        ctx.stroke();
      }
      ctx.fillStyle = '#d9383a';
      drawRoundedRect(ctx, f.x + 18, f.y + 14, 26, 26, 6);
      ctx.fill();
    } else if (f.type === 'presents') {
      // Tall colorful stack of wrapped Christmas presents
      const boxes = [
        { x: f.x + 4,  y: f.y + 14, w: 50, h: 52, c: '#d9383a', r: '#ffd24d' },
        { x: f.x + 56, y: f.y + 20, w: 54, h: 48, c: '#2e86de', r: '#ffffff' },
        { x: f.x + 26, y: f.y + 2,  w: 48, h: 36, c: '#27ae60', r: '#ff6b6b' },
      ];
      for (const b of boxes) {
        drawRoundedRect(ctx, b.x, b.y, b.w, b.h, 6);
        ctx.fillStyle = b.c;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = b.r;
        ctx.fillRect(b.x + b.w / 2 - 4, b.y, 8, b.h);
        ctx.fillRect(b.x, b.y + b.h / 2 - 4, b.w, 8);
      }
    } else if (f.type === 'curtain') {
      // Heavy crimson velvet window curtain with lush folds
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 10);
      ctx.fillStyle = '#7d1c2b';
      ctx.fill();
      ctx.strokeStyle = '#470d16';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      for (let px = f.x + 14; px < f.x + f.w - 10; px += 18) {
        ctx.fillStyle = 'rgba(255, 190, 190, 0.16)';
        ctx.fillRect(px, f.y + 6, 6, f.h - 12);
      }
      // Gold curtain rod & tieback
      ctx.fillStyle = '#ffd24d';
      ctx.fillRect(f.x - 4, f.y + 4, f.w + 8, 6);
    } else if (f.type === 'armchair') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 16);
      ctx.fillStyle = '#9c3236';
      ctx.fill();
      ctx.strokeStyle = '#5e1a1d';
      ctx.lineWidth = 3;
      ctx.stroke();
      drawRoundedRect(ctx, f.x + 14, f.y + 12, f.w - 28, f.h - 32, 10);
      ctx.fillStyle = '#b84247';
      ctx.fill();
      drawRoundedRect(ctx, f.x + 8, f.y + f.h - 22, f.w - 16, 18, 8);
      ctx.fillStyle = '#7a2125';
      ctx.fill();
    } else if (f.type === 'table') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 12);
      ctx.fillStyle = '#a46b3e';
      ctx.fill();
      ctx.strokeStyle = '#633c1e';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#b52b2e';
      ctx.fillRect(f.x + 16, f.y + f.h / 2 - 14, f.w - 32, 28);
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
    } else if (f.type === 'island' || f.type === 'cupboard') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 8);
      ctx.fillStyle = f.type === 'island' ? '#d9ccb4' : '#7a4b2a';
      ctx.fill();
      ctx.strokeStyle = f.type === 'island' ? '#807058' : '#4a2b16';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Festive breadboard / cookie jar
      ctx.fillStyle = '#d9383a';
      ctx.beginPath();
      ctx.arc(f.x + 34, f.y + f.h / 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd24d';
      ctx.beginPath();
      ctx.arc(f.x + f.w - 32, f.y + f.h / 2, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.type === 'counter') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 6);
      ctx.fillStyle = '#d9ccb4';
      ctx.fill();
      ctx.strokeStyle = '#807058';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#2d3436';
      ctx.fillRect(f.x + 24, f.y + 10, 96, 46);
      [[48, 25], [96, 25], [48, 43], [96, 43]].forEach(([bx, by]) => {
        ctx.fillStyle = '#636e72';
        ctx.beginPath();
        ctx.arc(f.x + bx, f.y + by, 7.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#95a5a6';
      drawRoundedRect(ctx, f.x + 240, f.y + 12, 95, 42, 6);
      ctx.fill();
    } else if (f.type === 'fridge') {
      // v2.0.15: back against the west wall, FRONT facing right (east).
      // Side/top of the cabinet on the left, door face on the right edge:
      // vertical door seam, freezer split and a vertical handle all sit on
      // the east face, magnets on the door — the turn reads at a glance.
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(f.x - 2, f.y + 4, 5, f.h - 6); // shadow where the back meets the wall
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 7);
      ctx.fillStyle = '#c3ced4'; // cabinet side/top
      ctx.fill();
      ctx.strokeStyle = '#7f8c8d';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // door face (east strip)
      drawRoundedRect(ctx, f.x + f.w - 20, f.y + 3, 17, f.h - 6, 5);
      ctx.fillStyle = '#eef3f6';
      ctx.fill();
      ctx.strokeStyle = '#95a5a6';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // freezer/fridge split across the door face
      ctx.strokeStyle = '#aeb9bf';
      ctx.beginPath();
      ctx.moveTo(f.x + f.w - 20, f.y + 30);
      ctx.lineTo(f.x + f.w - 3, f.y + 30);
      ctx.stroke();
      // vertical handle on the front (right) face
      ctx.fillStyle = '#7f8c8d';
      drawRoundedRect(ctx, f.x + f.w - 9, f.y + 38, 4.5, 30, 2);
      ctx.fill();
      // magnets + a note on the door
      ctx.fillStyle = '#fff7d6';
      ctx.fillRect(f.x + f.w - 17, f.y + 8, 9, 12);
      for (const [mx, my, mc] of [[-15, 12, '#d9383a'], [-8, 17, '#27ae60'], [-14, 54, '#f39c12'], [-8, 74, '#2e86de']]) {
        ctx.fillStyle = mc;
        ctx.beginPath(); ctx.arc(f.x + f.w + mx, f.y + my, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      // vents at the back (west side)
      ctx.strokeStyle = 'rgba(90,105,115,0.55)';
      ctx.lineWidth = 1.6;
      for (let vy = f.y + 12; vy < f.y + f.h - 8; vy += 9) {
        ctx.beginPath(); ctx.moveTo(f.x + 6, vy); ctx.lineTo(f.x + 20, vy); ctx.stroke();
      }
    } else if (f.type === 'coatrack') {
      const cx = f.x + f.w / 2;
      const cy = f.y + f.h / 2;
      ctx.fillStyle = '#5c3a21';
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1f5e3b';
      ctx.beginPath();
      ctx.arc(cx - 12, cy + 8, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b82e32';
      ctx.beginPath();
      ctx.arc(cx + 13, cy - 4, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d4a644';
      ctx.beginPath();
      ctx.arc(cx + 2, cy + 12, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.type === 'console' || f.type === 'desk') {
      drawRoundedRect(ctx, f.x, f.y, f.w, f.h, 8);
      ctx.fillStyle = '#7a4b2a';
      ctx.fill();
      ctx.strokeStyle = '#472813';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(f.x + 20, f.y + 16, 46, 32);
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
    } else if (f.type === 'boxes') {
      // Festive ornament storage boxes
      drawRoundedRect(ctx, f.x + 2, f.y + 14, 62, 60, 6);
      ctx.fillStyle = '#c48f56';
      ctx.fill();
      ctx.strokeStyle = '#7a5126';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#e0b079';
      ctx.fillRect(f.x + 26, f.y + 14, 14, 60);

      drawRoundedRect(ctx, f.x + 58, f.y + 6, 66, 66, 6);
      ctx.fillStyle = '#b37d44';
      ctx.fill();
      ctx.stroke();
      // Peeking red/gold ornaments on top
      ctx.fillStyle = '#d9383a';
      ctx.beginPath();
      ctx.arc(f.x + 82, f.y + 34, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd24d';
      ctx.beginPath();
      ctx.arc(f.x + 102, f.y + 42, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Small crisp "HIDE" hint pill when Nathaniel is right next to cover!
    if (isNearby && !isOccupied) {
      ctx.font = '800 10.5px Nunito, sans-serif';
      const txt = `${f.icon} HIDE`;
      const tw = ctx.measureText(txt).width + 12;
      const hx = f.x + f.w / 2;
      const hy = f.y - 12;
      ctx.fillStyle = 'rgba(22, 48, 36, 0.92)';
      ctx.strokeStyle = '#ffe078';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, hx - tw / 2, hy - 9, tw, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff9de';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, hx, hy + 0.5);
    }

    ctx.restore();
  }

  function drawWarmLighting(ctx, time) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of LIGHTS) {
      if (global.GameMap.treeLightsOff && l.x === 600 && l.y === 605) continue;
      if (global.GameMap.studyLampOff && l.x === 1140 && l.y === 700) continue;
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

  function drawPrankProps(ctx, pranks, activePrankId, time) {
    ctx.save();
    for (const p of pranks) {
      const messed = p.state === 'messed';
      if (p.id === 'sofa_clothes') {
        if (!messed) {
          // Neatly folded sweater & scarf on the sofa cushion
          drawRoundedRect(ctx, 316, 796, 30, 18, 5);
          ctx.fillStyle = '#e04f5f'; ctx.fill();
          ctx.strokeStyle = '#7d1f2a'; ctx.lineWidth = 1.6; ctx.stroke();
          drawRoundedRect(ctx, 350, 798, 26, 15, 5);
          ctx.fillStyle = '#3b82f6'; ctx.fill();
          ctx.strokeStyle = '#1e3a8a'; ctx.stroke();
        } else {
          // Clothes tossed messily across the living-room rug in front of the sofa!
          ctx.save();
          ctx.translate(316, 756); ctx.rotate(-0.32);
          drawRoundedRect(ctx, -18, -10, 36, 20, 6);
          ctx.fillStyle = '#e04f5f'; ctx.fill();
          ctx.strokeStyle = '#7d1f2a'; ctx.lineWidth = 1.8; ctx.stroke();
          ctx.restore();
          ctx.save();
          ctx.translate(362, 746); ctx.rotate(0.45);
          drawRoundedRect(ctx, -16, -9, 32, 18, 6);
          ctx.fillStyle = '#3b82f6'; ctx.fill();
          ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 1.8; ctx.stroke();
          ctx.restore();
          ctx.save();
          ctx.translate(388, 766); ctx.rotate(-0.6);
          drawRoundedRect(ctx, -12, -5, 24, 10, 4);
          ctx.fillStyle = '#facc15'; ctx.fill();
          ctx.restore();
        }
      } else if (p.id === 'kitchen_pots') {
        if (!messed) {
          // Two shiny pots neatly lined up on the kitchen counter
          [232, 272].forEach((px) => {
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath(); ctx.arc(px, 84, 13, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#64748b';
            ctx.beginPath(); ctx.arc(px, 84, 4, 0, Math.PI * 2); ctx.fill();
          });
        } else {
          // Pots knocked crooked / scattered on kitchen floor & counter edge!
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(224, 132, 13, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath(); ctx.arc(276, 142, 11, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#334155'; ctx.stroke();
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath(); ctx.ellipse(252, 128, 12, 6, 0.35, 0, Math.PI * 2); ctx.fill();
          ctx.stroke();
        }
      } else if (p.id === 'tree_lights') {
        if (messed) {
          // v2.0.20: dangling cord + OFF badge WEST of the tree (tree spans
          // x 545..657) so the foliage never clips the badge.
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(566, 642); ctx.quadraticCurveTo(532, 662, 514, 664); ctx.stroke();
          ctx.fillStyle = '#ef4444';
          drawRoundedRect(ctx, 466, 654, 48, 20, 9); ctx.fill();
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = '800 10px Nunito, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('🔌 OFF!', 490, 664.5);
        }
      } else if (p.id === 'living_gifts') {
        if (!messed) {
          // Neat festive gifts tucked beside presents pile
          ctx.fillStyle = '#ec4899'; ctx.fillRect(512, 858, 20, 18);
          ctx.fillStyle = '#fde047'; ctx.fillRect(520, 858, 4, 18);
          ctx.fillStyle = '#06b6d4'; ctx.fillRect(514, 882, 18, 16);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(521, 882, 4, 16);
        } else {
          // Presents scattered crookedly across the floor!
          ctx.save(); ctx.translate(486, 846); ctx.rotate(-0.42);
          ctx.fillStyle = '#ec4899'; ctx.fillRect(-10, -9, 20, 18);
          ctx.fillStyle = '#fde047'; ctx.fillRect(-2, -9, 4, 18);
          ctx.restore();
          ctx.save(); ctx.translate(502, 905); ctx.rotate(0.5);
          ctx.fillStyle = '#06b6d4'; ctx.fillRect(-9, -8, 18, 16);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-2, -8, 4, 16);
          ctx.restore();
          ctx.save(); ctx.translate(474, 882); ctx.rotate(-0.2);
          ctx.fillStyle = '#f97316'; ctx.fillRect(-8, -8, 16, 16);
          ctx.fillStyle = '#fef08a'; ctx.fillRect(-2, -8, 4, 16);
          ctx.restore();
        }
      } else if (p.id === 'hall_shoes') {
        if (!messed) {
          // Two neat winter boots lined up by the Hallway coatrack
          ctx.fillStyle = '#7c2d12';
          drawRoundedRect(ctx, 882, 134, 18, 10, 4); ctx.fill();
          drawRoundedRect(ctx, 882, 148, 18, 10, 4); ctx.fill();
          ctx.fillStyle = '#dc2626';
          drawRoundedRect(ctx, 876, 118, 22, 10, 4); ctx.fill();
        } else {
          // Boots & scarf kicked askew across the Hallway floor!
          ctx.save(); ctx.translate(904, 168); ctx.rotate(-0.65);
          ctx.fillStyle = '#7c2d12'; drawRoundedRect(ctx, -9, -5, 18, 10, 4); ctx.fill();
          ctx.restore();
          ctx.save(); ctx.translate(932, 144); ctx.rotate(0.8);
          ctx.fillStyle = '#7c2d12'; drawRoundedRect(ctx, -9, -5, 18, 10, 4); ctx.fill();
          ctx.restore();
          ctx.save(); ctx.translate(918, 182); ctx.rotate(0.3);
          ctx.fillStyle = '#dc2626'; drawRoundedRect(ctx, -12, -5, 24, 10, 4); ctx.fill();
          ctx.restore();
        }
      } else if (p.id === 'study_lamp') {
        if (!messed) {
          // Warm glowing desk lamp in Lights Nook / Study
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(1252, 578, 13, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 2; ctx.stroke();
        } else {
          // Desk lamp knocked dark + spilled ornaments!
          ctx.fillStyle = '#475569';
          ctx.beginPath(); ctx.arc(1252, 578, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ef4444';
          drawRoundedRect(ctx, 1228, 616, 48, 20, 9); ctx.fill();
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = '800 10px Nunito, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('💡 OFF!', 1252, 626.5);
        }
      } else if (p.id === 'kitchen_fridge') {
        // v2.0.15: fridge at x:42..104, y:232..320, front facing RIGHT —
        // handle, open door and icy glow all spill east onto the floor.
        if (!messed) {
          ctx.fillStyle = '#94a3b8';
          drawRoundedRect(ctx, 95, 266, 5, 22, 2); ctx.fill(); // vertical handle on the east face
        } else {
          ctx.fillStyle = 'rgba(125, 211, 252, 0.42)';
          ctx.beginPath();
          ctx.moveTo(104, 238); ctx.lineTo(172, 252); ctx.lineTo(172, 306); ctx.lineTo(104, 316);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#e0f2fe';
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
          ctx.save(); ctx.translate(104, 238); ctx.rotate(-0.62); // door swung open toward the north-east
          drawRoundedRect(ctx, 0, 0, 10, 78, 3); ctx.fill(); ctx.stroke();
          ctx.restore();
          ctx.fillStyle = '#0284c7';
          drawRoundedRect(ctx, 118, 268, 54, 18, 8); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = '800 9.5px Nunito, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('❄️ OPEN!', 145, 277.5);
        }
      } else if (p.id === 'kitchen_cookies') {
        if (!messed) {
          // Neat glass cookie jar on kitchen counter
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(412, 92, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d97706';
          ctx.beginPath(); ctx.arc(409, 90, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(416, 94, 3.5, 0, Math.PI * 2); ctx.fill();
        } else {
          // Spilled cookies & tipped jar on kitchen floor!
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.4;
          [[396, 134], [412, 144], [428, 132], [405, 126], [422, 142]].forEach(([cx, cy]) => {
            ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
        }
      } else if (p.id === 'hall_coats') {
        if (!messed) {
          // Tidy coats hanging on hallway rack edge
          ctx.fillStyle = '#1d4ed8';
          drawRoundedRect(ctx, 868, 178, 18, 14, 5); ctx.fill();
          ctx.fillStyle = '#b91c1c';
          drawRoundedRect(ctx, 872, 194, 16, 12, 5); ctx.fill();
        } else {
          // Coats dropped in a heap on the hallway floor!
          ctx.save(); ctx.translate(884, 204); ctx.rotate(-0.35);
          ctx.fillStyle = '#1d4ed8'; drawRoundedRect(ctx, -16, -9, 32, 18, 6); ctx.fill();
          ctx.restore();
          ctx.save(); ctx.translate(898, 218); ctx.rotate(0.45);
          ctx.fillStyle = '#b91c1c'; drawRoundedRect(ctx, -14, -8, 28, 16, 6); ctx.fill();
          ctx.restore();
        }
      } else if (p.id === 'hall_rug') {
        if (!messed) {
          // Straight festive hallway runner rug
          drawRoundedRect(ctx, 1040, 210, 90, 36, 6);
          ctx.fillStyle = '#991b1b'; ctx.fill();
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.stroke();
        } else {
          // Crumpled & kicked sideways hallway rug!
          ctx.save(); ctx.translate(1085, 228); ctx.rotate(0.32);
          drawRoundedRect(ctx, -40, -16, 76, 32, 8);
          ctx.fillStyle = '#991b1b'; ctx.fill();
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
        }
      } else if (p.id === 'study_books') {
        if (!messed) {
          // Neat stack of colorful books by the bookshelf
          ctx.fillStyle = '#2563eb'; ctx.fillRect(880, 600, 30, 8);
          ctx.fillStyle = '#16a34a'; ctx.fillRect(882, 608, 26, 8);
          ctx.fillStyle = '#dc2626'; ctx.fillRect(884, 616, 22, 8);
        } else {
          // Books tumbled across the study floor!
          ctx.save(); ctx.translate(876, 626); ctx.rotate(-0.45);
          ctx.fillStyle = '#2563eb'; ctx.fillRect(-14, -5, 28, 10); ctx.restore();
          ctx.save(); ctx.translate(908, 634); ctx.rotate(0.5);
          ctx.fillStyle = '#16a34a'; ctx.fillRect(-13, -5, 26, 10); ctx.restore();
          ctx.save(); ctx.translate(894, 618); ctx.rotate(0.2);
          ctx.fillStyle = '#dc2626'; ctx.fillRect(-12, -4, 24, 9); ctx.restore();
        }
      } else if (p.id === 'study_radio') {
        if (!messed) {
          // Cozy Christmas radio on the right side of the study desk
          drawRoundedRect(ctx, 1328, 576, 34, 22, 5);
          ctx.fillStyle = '#92400e'; ctx.fill();
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = '#86efac'; ctx.fillRect(1334, 582, 14, 10);
        } else {
          // Radio buzzing static!
          drawRoundedRect(ctx, 1328, 576, 34, 22, 5);
          ctx.fillStyle = '#475569'; ctx.fill();
          ctx.fillStyle = '#ef4444';
          drawRoundedRect(ctx, 1316, 614, 58, 18, 8); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = '800 9.5px Nunito, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('📻 STATIC!', 1345, 623.5);
        }
      }

    }
    ctx.restore();
  }

  // v2.0.20: prank prompts draw in their OWN top layer (game.js calls this
  // after cover furniture), so a prompt can never hide behind the tree or
  // sofa. The tree prompt also sits fully WEST of the foliage
  // (prompt right edge ~542 < tree left edge 545): whole text visible.
  function drawPrankPrompts(ctx, pranks, activePrankId, time) {
    ctx.save();
    for (const p of pranks) {
      const messed = p.state === 'messed';
      const showPrompt = p.id === activePrankId && p.cooldown <= 0 && (!messed || p.id === 'tree_lights');
      if (!showPrompt) continue;
      const bob = Math.sin(time * 6) * 2.5;
      const txt = p.id === 'tree_lights' ? (messed ? '🎄 TURN ON' : '🎄 TURN OFF') : (p.icon + ' PRANK');
      ctx.font = '800 10.5px Nunito, sans-serif';
      const tw = ctx.measureText(txt).width + 14;
      const bx = p.id === 'tree_lights' ? 492 : p.x;
      const by = (p.id === 'tree_lights' ? 629 : p.y - 26) + bob;
      ctx.fillStyle = 'rgba(138, 43, 226, 0.94)';
      ctx.strokeStyle = '#ffe47a';
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, bx - tw / 2, by - 10, tw, 20, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, bx, by + 0.5);
    }
    ctx.restore();
  }

  function drawSweetsBowls(ctx, bowls, activeBowlId, time) {
    ctx.save();
    for (const b of bowls) {
      const ready = b.cooldown <= 0;
      // Glass candy bowl rim + warm shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 5, 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ready ? '#fff5f8' : '#cbd5e1';
      ctx.strokeStyle = ready ? '#ff4da6' : '#64748b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 17, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Colorful wrapped candies inside the bowl!
      if (ready) {
        const candies = [
          { dx: -6, dy: -3, c: '#ef4444' },
          { dx: 5,  dy: -4, c: '#facc15' },
          { dx: 0,  dy: 3,  c: '#22c55e' },
          { dx: -5, dy: 4,  c: '#ec4899' },
          { dx: 6,  dy: 3,  c: '#38bdf8' },
        ];
        for (const c of candies) {
          ctx.fillStyle = c.c;
          ctx.beginPath();
          ctx.arc(b.x + c.dx, b.y + c.dy, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!ready && b.maxCooldown > 0) {
        const prog = 1 - Math.min(1, b.cooldown / b.maxCooldown);
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 19, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
        ctx.stroke();
      }
      if (b.id === activeBowlId && ready) {
        const bob = Math.sin(time * 6) * 2.5;
        const txt = '🍬 SWEETS';
        ctx.font = '800 10.5px Nunito, sans-serif';
        const tw = ctx.measureText(txt).width + 14;
        const bx = b.x;
        const by = b.y - 24 + bob;
        ctx.fillStyle = 'rgba(225, 48, 138, 0.95)';
        ctx.strokeStyle = '#fff099';
        ctx.lineWidth = 1.6;
        drawRoundedRect(ctx, bx - tw / 2, by - 10, tw, 20, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, bx, by + 0.5);
      }
    }
    ctx.restore();
  }


  // ==================== v2.0.0 NAV GRID (BFS pathfinding around furniture) ====================
  const NAV = 24;
  let navGrid = null, NC = 0, NR = 0;
  function buildNav() {
    NC = Math.ceil(WORLD_W / NAV); NR = Math.ceil(WORLD_H / NAV);
    navGrid = new Uint8Array(NC * NR);
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
      navGrid[r * NC + c] = isCircleFree(c * NAV + NAV / 2, r * NAV + NAV / 2, 19) ? 1 : 0;
    }
  }
  function nearestFreeCell(x, y) {
    const c0 = Math.floor(x / NAV), r0 = Math.floor(y / NAV);
    for (let rad = 0; rad < 6; rad++) {
      let best = -1, bd = 1e9;
      for (let r = r0 - rad; r <= r0 + rad; r++) for (let c = c0 - rad; c <= c0 + rad; c++) {
        if (r < 0 || c < 0 || r >= NR || c >= NC || !navGrid[r * NC + c]) continue;
        const d = Math.hypot(c * NAV + NAV / 2 - x, r * NAV + NAV / 2 - y);
        if (d < bd) { bd = d; best = r * NC + c; }
      }
      if (best >= 0) return best;
    }
    return -1;
  }
  function segmentFree(x0, y0, x1, y1, rad) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      if (!isCircleFree(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, rad)) return false;
    }
    return true;
  }
  function findPath(x0, y0, x1, y1) {
    if (!navGrid) buildNav();
    const s = nearestFreeCell(x0, y0), g = nearestFreeCell(x1, y1);
    if (s < 0 || g < 0) return null;
    const prev = new Int32Array(NC * NR).fill(-1);
    prev[s] = s;
    const q = [s]; let qi = 0;
    const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    while (qi < q.length) {
      const cur = q[qi++];
      if (cur === g) break;
      const cc = cur % NC, cr = (cur - cc) / NC;
      for (const [dc, dr] of dirs) {
        const nc = cc + dc, nr = cr + dr;
        if (nc < 0 || nr < 0 || nc >= NC || nr >= NR) continue;
        const ni = nr * NC + nc;
        if (!navGrid[ni] || prev[ni] !== -1) continue;
        if (dc && dr && (!navGrid[cr * NC + nc] || !navGrid[nr * NC + cc])) continue;
        prev[ni] = cur; q.push(ni);
      }
    }
    if (prev[g] === -1) return null;
    const cells = [];
    for (let c = g; c !== s; c = prev[c]) cells.push(c);
    cells.reverse();
    const pts = cells.map((i) => ({ x: (i % NC) * NAV + NAV / 2, y: Math.floor(i / NC) * NAV + NAV / 2 }));
    pts.push({ x: x1, y: y1 });
    // String-pull: skip waypoints while the straight segment stays clear
    const out = [];
    let ax = x0, ay = y0, i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !segmentFree(ax, ay, pts[j].x, pts[j].y, 18)) j--;
      out.push(pts[j]); ax = pts[j].x; ay = pts[j].y; i = j + 1;
    }
    return out;
  }
  // v2.0.14: front door in the TOP wall, LEFT of centre (x:600, in the
  // kitchen's north wall where the fridge used to stand; the kitchen<->
  // hallway partition is restored). Opens north into the yard.
  // v2.7.53: the yard porch itself, copied 1:1 north of the door so it
  // is already there behind the door from inside (user test: "I walk up
  // to the door, behind it is snow, and then suddenly a porch — that's
  // crap"). Same geometry as yard.js relative to its door (730,850):
  // deck 148x84, north + east balustrades, two west stubs with the one
  // west opening, threshold, footprints, gate posts, lantern, arrow.
  // Pure scenery from indoors — nobody walks onto it here; stepping
  // out still switches to the yard exactly as before, where the same
  // porch is real floor with the same rails.
  const HOUSE_PORCH = {
    deck: { x: 526, y: -84, w: 148, h: 84 },
    rails: [
      { x: 520, y: -92, w: 160, h: 12, side: 'north' },
      { x: 666, y: -92, w: 14, h: 92, side: 'east' },
      { x: 518, y: -84, w: 14, h: 10, side: 'west-stub-north' },
      { x: 518, y: -10, w: 14, h: 10, side: 'west-stub-south' },
    ],
    opening: { x: 518, y: -74, w: 14, h: 64 },
    door: { x: 600, y: 0 },
  };
  function drawHousePorch(ctx, time) {
    const cx = HOUSE_PORCH.door.x;
    const { deck } = HOUSE_PORCH;
    // deck planks, same wood as the yard porch
    ctx.fillStyle = '#c8a070'; ctx.fillRect(deck.x, deck.y, deck.w, deck.h);
    ctx.strokeStyle = 'rgba(90,60,30,0.35)'; ctx.lineWidth = 1.5;
    for (let ix = deck.x + 16; ix < deck.x + deck.w; ix += 16) {
      ctx.beginPath(); ctx.moveTo(ix, deck.y); ctx.lineTo(ix, deck.y + deck.h); ctx.stroke();
    }
    // balustrades drawn exactly on the yard PORCH_RAILS rects
    const rail = (rx, ry, rw, rh, vertical) => {
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(rx, ry, rw, rh);
      ctx.fillStyle = '#6e4326';
      if (vertical) { for (let by = ry + 4; by < ry + rh - 2; by += 9) ctx.fillRect(rx + 2, by, rw - 4, 3); }
      else { for (let bx = rx + 4; bx < rx + rw - 2; bx += 9) ctx.fillRect(bx, ry + 2, 3, rh - 4); }
      ctx.fillStyle = '#fff'; // snow sitting on the rail
      if (vertical) ctx.fillRect(rx - 1, ry, 4, rh); else ctx.fillRect(rx, ry - 2, rw, 4);
    };
    for (const r of HOUSE_PORCH.rails) rail(r.x, r.y, r.w, r.h, r.h > r.w);
    // the west opening: warm light spilling out, pale threshold,
    // footprints leading away to the left — as on the yard
    const og = ctx.createLinearGradient(cx - 82, 0, cx - 170, 0);
    og.addColorStop(0, 'rgba(255,214,130,0.5)'); og.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = og; ctx.fillRect(cx - 170, -70, 88, 56);
    ctx.fillStyle = '#e8cf9e'; ctx.fillRect(cx - 88, -74, 22, 64); // threshold
    ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.lineWidth = 1.5;
    for (let ty = -64; ty < -10; ty += 11) {
      ctx.beginPath(); ctx.moveTo(cx - 87, ty); ctx.lineTo(cx - 67, ty); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(120,140,170,0.45)';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(cx - 106 - i * 22, -50 + (i % 2) * 14, 5, 3, 0, 0, 7); ctx.fill(); }
    // gate posts with snowy caps
    for (const [postX, postY] of [[cx - 82, -94], [cx + 66, -94], [cx - 84, -88], [cx - 84, -12], [cx + 66, -14]]) {
      ctx.fillStyle = '#5e3a1b'; ctx.fillRect(postX, postY, 14, 14);
      ctx.fillStyle = '#fff'; ctx.fillRect(postX - 1, postY - 3, 16, 4);
    }
    // lantern on the north gate post
    ctx.fillStyle = 'rgba(255,214,130,' + (0.4 + 0.12 * Math.sin(time * 3)) + ')';
    ctx.beginPath(); ctx.arc(cx - 77, -98, 16, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2a18'; ctx.fillRect(cx - 82, -106, 10, 13);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(cx - 80, -103, 6, 7);
    // WELCOME mat on the deck in front of the door, as in the yard
    ctx.fillStyle = '#6e4326'; drawRoundedRect(ctx, cx - 27, -20, 54, 16, 4); ctx.fill();
    ctx.strokeStyle = '#c9a15a'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 23, -17, 46, 10);
    ctx.fillStyle = '#e6c27a'; ctx.font = '900 7px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('WELCOME', cx, -12);
    // off the porch to the left, same painted arrow as the yard
    ctx.fillStyle = 'rgba(90,60,30,0.8)'; ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⬅', cx, -60);
  }
  // v2.7.54: the one front-door spec both sides draw from
  // (yard.js keeps an identical copy — QA asserts they match).
  const FRONT_DOOR = { slabW: 68, frameW: 82, matW: 68, wreathR: 11, single: true, wreath: true, knobSide: 'east' };
  function drawFrontDoorWreath(ctx, cx, cy) {
    ctx.strokeStyle = '#1f6b3a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, FRONT_DOOR.wreathR, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d9383a';
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * FRONT_DOOR.wreathR, cy + Math.sin(a) * FRONT_DOOR.wreathR, 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx - 6, cy + 6); ctx.lineTo(cx + 6, cy + 6); ctx.closePath(); ctx.fill(); // bow
  }
  function drawExteriorDoor(ctx, time, near) {
    const cx = 600;
    ctx.save();
    // v2.7.67: the porch behind the door is drawn by yard.js
    // (_porch, the yard's own drawing cloned north of the wall);
    // only the door itself is drawn here, over it.
    // warm porch-light glow spilling south into the foyer
    const g = ctx.createRadialGradient(cx, 42, 6, cx, 42, 105);
    g.addColorStop(0, 'rgba(255, 214, 130, 0.35)'); g.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 105, 0, 210, 140);
    // v2.7.54: ONE front door, the same from both sides (user test:
    // "inside there are double doors, outside a single door, the
    // wreath only inside — decide and unify, width included").
    // Decided: a single oak door, slab 68 wide in an 82 frame,
    // two stacked panels, frosted glass in the top panel, the
    // Christmas wreath in the middle and the brass knob on the
    // east edge — drawn identically in yard.js _door, only the
    // wall band it sits in is taller out there.
    const FD = FRONT_DOOR;
    ctx.fillStyle = '#4a2a15'; ctx.fillRect(cx - FD.frameW / 2, -4, FD.frameW, 50);
    ctx.fillStyle = '#8a5a2e'; ctx.fillRect(cx - FD.slabW / 2, 1, FD.slabW, 40);
    ctx.strokeStyle = '#5e3a1b'; ctx.lineWidth = 2;
    ctx.strokeRect(cx - 26, 6, 52, 14); ctx.strokeRect(cx - 26, 24, 52, 12);
    ctx.fillStyle = 'rgba(190, 225, 255, 0.75)'; ctx.fillRect(cx - 20, 9, 40, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(cx - FD.slabW / 2 + 1, 2, FD.slabW - 2, 3);
    drawFrontDoorWreath(ctx, cx, 21);
    // brass knob + plate (east side, same edge as outside)
    ctx.fillStyle = '#b8892c'; ctx.fillRect(cx + 24, 15, 5, 13);
    ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(cx + 26.5, 21, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6318'; ctx.lineWidth = 1; ctx.stroke();
    // doormat inside, below the door — same 68 width as outside
    ctx.fillStyle = '#6e4326'; drawRoundedRect(ctx, cx - FD.matW / 2, 50, FD.matW, 32, 5); ctx.fill();
    ctx.strokeStyle = '#c9a15a'; ctx.lineWidth = 2; drawRoundedRect(ctx, cx - FD.matW / 2 + 5, 54, FD.matW - 10, 24, 4); ctx.stroke();
    ctx.fillStyle = '#e6c27a'; ctx.font = '900 10px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('WELCOME', cx, 66);
    // snowy boots waiting beside the door
    for (const bx of [cx - 74, cx - 58]) {
      ctx.fillStyle = '#274b73'; drawRoundedRect(ctx, bx, 54, 12, 22, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(bx, 54, 12, 5);
    }
    // label on the foyer runner
    const a = near ? 1 : 0.75 + 0.2 * Math.sin(time * 3);
    ctx.globalAlpha = a; ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = 3; ctx.strokeStyle = '#2d1e17'; ctx.strokeText('🚪 YARD ❄️', cx, 108);
    ctx.fillStyle = near ? '#ffe866' : '#fff'; ctx.fillText('🚪 YARD ❄️', cx, 108);
    ctx.restore();
  }

  global.GameMap = {
    drawExteriorDoor,
    HOUSE_PORCH, // v2.7.53 QA: indoor porch copy geometry
    HOUSE_WINDOWS, FACADE_WINDOWS_INDOOR, // v2.7.66 QA: window layout
    FRONT_DOOR, // v2.7.54 QA: unified front-door spec
    treeLightsOff: false,
    studyLampOff: false,
    WORLD_W,
    WORLD_H,
    ROOMS,
    WALLS,
    STATIC_PROPS,
    COVER_FURNITURE,
    ROOM_ACTIVITY_SPOTS,
    LIGHTS,
    getRoomAt,
    getRoomLabel,
    findNearestCover,
    getCoverById,
    isCircleFree,
    findDirectionalExit,
    resolveMovement,
    findPath,
    hasLineOfSight,
    drawHouseFloorAndWalls,
    drawFurnitureItem,
    drawWarmLighting,
    drawPrankProps,
    drawPrankPrompts,
    drawSweetsBowls,
    drawRoundedRect,
  };
})(window);
