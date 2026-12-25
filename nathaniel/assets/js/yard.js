// Winter Yard (v2.0.7, layout from Kamil's sketch): porch, bronze Audi, Kajtek & Shrek pens, frozen pool, washing lines,
// tree-lined road with wild boars, sword fight, energy bar with auto-run home, Barn with 2 bear traps.
(function (global) {
  'use strict';
  const W = 1500, H = 1100;
  // v2.0.7: layout 1:1 from Kamil's sketch - DOM along the BOTTOM,
  // STODOLA on the right, AUDI in front of DOM, KAJTEK top-right, SHREK top-centre-left + 4 pines, clotheslines far left,
  // diagonal pine-lined forest road in the top-left corner.
  // v2.0.14: front door + flat porch LEFT of centre on DOM (x:730, matching
  // the door moved left inside the house). The Audi sits slightly LEFT of
  // the porch, nose-west in front of it, so the only way off the porch is
  // to the LEFT — north is blocked by the car, exactly like the real yard.
  const DOOR = { x: 730, y: 850 };
  // v2.7.54: identical copy of map.js FRONT_DOOR — one single
  // front door both sides, same width, wreath both sides.
  const FRONT_DOOR = { slabW: 68, frameW: 82, matW: 68, wreathR: 11, single: true, wreath: true, knobSide: 'east' };
  const SPAWN = { x: 730, y: 804 };
  // v2.0.15: the porch has REAL walls/railings now (user test: "the porch
  // walls should be an obstacle, you can only leave to the left — right now
  // you can walk out any way, it's a fake"). North and east sides are solid
  // balustrades, the south side is the house wall with the door, and the
  // west side has only two short stubs leaving ONE opening (y 784..828,
  // level with the spawn/door) — the only way on or off the porch is LEFT.
  const PORCH = { x: 656, y: 766, w: 148, h: 84 };
  // v2.0.16: opening widened 44 -> 64 px (body is 30 px) so leaving the
  // porch no longer needs aiming at the middle of the gap; the two west
  // stubs + gate posts + lantern + lit threshold make it READ as the one
  // entrance, and north/east/south stay walled — out is still only LEFT.
  const PORCH_RAILS = [
    { x: 650, y: 758, w: 160, h: 12, side: 'north' },  // top balustrade
    { x: 796, y: 758, w: 14, h: 92, side: 'east' },    // right balustrade, down to the house wall
    { x: 648, y: 766, w: 14, h: 10, side: 'west-stub-north' },
    { x: 648, y: 840, w: 14, h: 10, side: 'west-stub-south' },
  ];
  const PORCH_OPENING = { x: 648, y: 776, w: 14, h: 64 }; // the west gap, nothing solid here
  const SOLIDS = [
    { x: 500, y: 850, w: 740, h: 250, kind: 'house' },
    { x: 612, y: 642, w: 176, h: 78, kind: 'audi' }, // v2.0.14: Audi slightly left of the porch, blocking the north exit (left exit stays clear)
    { x: 1270, y: 20, w: 212, h: 222, kind: 'pen' }, // Kajtek (top-right)
    { x: 740, y: 20, w: 212, h: 222, kind: 'pen' },  // Shrek (top, left of Kajtek)
    { x: 290, y: 846, w: 210, h: 10 },               // short fence divider left of DOM
  ];
  // v2.0.23: a pen is a real enclosure now, not one solid block. The
  // fence is four walls with a 56 px gate gap in the south wall; the
  // gate panel fills the gap only while shut. Open gate = a real
  // passage both ways for the dog AND Nathaniel; shut gate blocks
  // everyone. (Before, the whole pen rect was solid in free(), so
  // Nathaniel could never step inside even with the gate wide open,
  // and the dog only got out through a special-case corridor.)
  // The name board hangs inside the south-west corner, clear of the
  // gate lane — it used to sit right in front of the gate.
  const PENS = [SOLIDS[2], SOLIDS[3]];
  const PEN_GATE_W = 56;
  function penCx(s) { return s.x + s.w / 2; }
  function penAt(x, y) {
    for (const s of PENS) if (x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) return s;
    return null;
  }
  const PEN_GATES = PENS.map((s) => {
    const cx = penCx(s), gy = s.y + s.h - 12; // south wall band
    return {
      pen: s, cx, open: false,
      board: { x: s.x + 8, y: s.y + s.h - 30, w: 68, h: 30 },
      panel: { x: cx - PEN_GATE_W / 2, y: gy, w: PEN_GATE_W, h: 12 },
      walls: [
        { x: s.x, y: s.y, w: s.w, h: 12 },                    // north
        { x: s.x, y: s.y, w: 12, h: s.h },                    // west
        { x: s.x + s.w - 12, y: s.y, w: 12, h: s.h },         // east
        { x: s.x, y: gy, w: (cx - PEN_GATE_W / 2) - s.x, h: 12 },        // south, west of gate
        { x: cx + PEN_GATE_W / 2, y: gy, w: (s.x + s.w) - (cx + PEN_GATE_W / 2), h: 12 }, // south, east of gate
      ],
    };
  });
  function penGateOf(pen) { return PEN_GATES.find((g) => g.pen === pen) || null; }
  // v2.0.16: STODOŁA is enterable now (cutaway interior, west door gap
  // y 520..580), with the bear traps + hay bales + crates inside to smash
  // with the sword. Next to it (south) an unlabelled farm shed, open on
  // the west side, with a log pile, crates and a raised deck to climb on.
  // v2.0.25: the barn is BIGGER (220x256, grown west+north) with a
  // wider west door (gap y 500..566) and far more inside to smash.
  // v2.7.73: bigger again, stretched NORTH (220x336, y 324..660 —
  // an 82 px lane stays between its roof and Kajtek's pen gate,
  // wide enough to swing the candy cart round to the gate),
  // with a much wider west exit (gap y 437..547, 110 px) level
  // with the candy machine standing dead centre (1372,492) and
  // smashables ringed around it. The coop keeps its own roof
  // and the shared-wall passage at y 500..566.
  const BARN = { x: 1262, y: 324, w: 220, h: 336 };
  const SHED = { x: 1300, y: 690, w: 182, h: 150 };
  // v2.0.29: chicken coop annexed to the EAST (right) side of the
  // barn — the upper farm building. There is no room for a separate
  // building above it (Kajtek's pen sits there), so the coop shares
  // the barn's east wall and a 66 px passage (y 500..566, level with
  // the barn door) leads straight through from inside the barn.
  // No sign on it: hens, nests and a perch say what it is.
  const COOP = { x: 1482, y: 404, w: 264, h: 256 };
  const COOP_PASSAGE = { x: 1468, y: 500, w: 28, h: 66 }; // gap in the shared wall
  const WORLD_EAST = COOP.x + COOP.w + 14; // camera/tap world width incl. coop
  // v2.7.66: THE VILLAGE west of the playground (village.js owns
  // geometry + drawing; this module owns behaviour + save state).
  const VIL = global.Village || null;
  const WORLD_WEST = VIL ? VIL.WORLD_WEST : 0;
  // Village props Nathaniel smashed with the sword stay smashed
  // FOREVER: Mr Fix-It never goes to the village, a new round
  // does not rebuild them, and the set lives in its own storage
  // key as well as in the yard save (only RELOAD wipes it).
  const VIL_DESTROYED_KEY = 'nath_village_destroyed_v1';
  // v2.7.82: a used-up sugar bag is not gone for good any more.
  // Jadzia Shop gets a fresh delivery 30 real minutes after the
  // 30th floss sells (wall clock, saved with the run, so closing
  // the game does not pause the delivery), the shop window counts
  // it down live, and then Nathaniel buys the sugar and puts it
  // in the machine again exactly like the first time.
  // v2.7.83 (Castiel's rule, made explicit): the 30 minutes run
  // from the moment selling ENDS — the 30th floss, when the
  // sugar runs out — never from buying the bag, placing the
  // machine or the first sale. That moment is stamped as
  // shop.sugarSoldOutAt in _completeCandySale and the delivery
  // time is always soldOutAt + SUGAR_RESTOCK_MS.
  const SUGAR_RESTOCK_MS = 30 * 60 * 1000;
  let VIL_DESTROYED = {};
  try {
    const rawDestroyed = global.localStorage && global.localStorage.getItem(VIL_DESTROYED_KEY);
    if (rawDestroyed) VIL_DESTROYED = JSON.parse(rawDestroyed) || {};
  } catch (e) { VIL_DESTROYED = {}; }
  function vilSaveDestroyed() {
    try {
      if (global.localStorage) global.localStorage.setItem(VIL_DESTROYED_KEY, JSON.stringify(VIL_DESTROYED));
    } catch (e) { /* storage full/blocked: the yard save still carries it */ }
  }
  // Moving village cars are solid for everyone on foot (a stopped
  // car is a wall, never a ghost). The yard update refreshes this
  // module-level list; free() reads it.
  let VIL_CAR_SOLIDS = [];
  // v2.7.75: the candy floss machine is a real object once it is
  // unhitched (standing in the barn or placed as a stall): nobody
  // walks through its middle any more — not Nathaniel, not Cioci,
  // Mr Fix-It, the kids, villagers, dogs or boars. The solid is
  // only the CORE of the little cart (34x26 against the drawn
  // 50x42 box, handle excluded), so a body can still graze/slip
  // past the edge, it just can never cross the centre. While
  // Nathaniel pulls it (state 'carried') it is NOT solid: the rope
  // physics already keeps it off his back, and its own footprint
  // probes must not collide with itself. free() reads the live
  // machine object through this reference, so placing, taking,
  // crossing the village gate and loading a save all stay in sync
  // with no refresh step to forget. Because the core lives in
  // free(), every mover that already respects free() — player
  // move(), steer() whiskers, Cioci/Mr Fix-It A* grids — routes
  // around it automatically.
  let MACHINE_REF = null;
  const MACHINE_CORE_A = 17; // half length of the solid core (drawn 25)
  const MACHINE_CORE_B = 13; // half width of the solid core (drawn 21)
  function machineSolid() {
    const m = MACHINE_REF;
    return (m && m.state !== 'carried') ? m : null;
  }
  // Is a body of radius r at (x, y) inside the machine's core?
  // Oriented box in the cart's own frame (parked it faces east or
  // west, so this is the drawn box shrunk toward its centre).
  function machineCoreHit(x, y, r) {
    const m = machineSolid();
    if (!m) return false;
    const dx = x - m.x, dy = y - m.y;
    if (dx > 72 || dx < -72 || dy > 72 || dy < -72) return false;
    const a = (m.side < 0) ? Math.PI : 0;
    const ca = Math.cos(-a), sa = Math.sin(-a);
    const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
    return Math.abs(lx) < MACHINE_CORE_A + r && Math.abs(ly) < MACHINE_CORE_B + r;
  }
  // Push a point out of the core to the nearest face (for the one
  // mover that walks a parametric lane: the road-verge villager).
  function machinePushOut(x, y, r) {
    const m = machineSolid();
    if (!m || !machineCoreHit(x, y, r)) return null;
    const a = (m.side < 0) ? Math.PI : 0;
    const ca = Math.cos(-a), sa = Math.sin(-a);
    const dx = x - m.x, dy = y - m.y;
    let lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
    const ex = MACHINE_CORE_A + r - Math.abs(lx);
    const ey = MACHINE_CORE_B + r - Math.abs(ly);
    if (ex < ey) lx = Math.sign(lx || 1) * (MACHINE_CORE_A + r);
    else ly = Math.sign(ly || 1) * (MACHINE_CORE_B + r);
    const cb = Math.cos(a), sb = Math.sin(a);
    return { x: m.x + lx * cb - ly * sb, y: m.y + lx * sb + ly * cb };
  }
  // A* grid caches must rebuild when the machine is placed/taken/
  // moved, or Cioci and Mr Fix-It would plan straight through it.
  function machineSolidKey() {
    const m = machineSolid();
    return m ? '|M' + Math.round(m.x) + ',' + Math.round(m.y) + ',' + (m.side < 0 ? -1 : 1) : '';
  }
  const COOP_WALLS = [
    { x: COOP.x, y: COOP.y, w: COOP.w, h: 14 },                       // north
    { x: COOP.x + COOP.w - 14, y: COOP.y, w: 14, h: COOP.h },         // east
    { x: COOP.x, y: COOP.y + COOP.h - 14, w: COOP.w, h: 14 },         // south
    // west side is the shared barn wall (in BARN_WALLS, with the gap)
  ];
  // Nest boxes along the north and south walls + the egg basket by
  // the passage. Eggs appear in the nests during the collecting game.
  const COOP_NESTS = [
    { x: 1562, y: 446 }, { x: 1636, y: 446 }, { x: 1710, y: 446 },
    { x: 1562, y: 618 }, { x: 1636, y: 618 }, { x: 1710, y: 618 },
  ];
  const EGG_BASKET = { x: 1536, y: 533 };
  const BARN_WALLS = [
    { x: 1262, y: 324, w: 220, h: 14 }, // north (v2.7.73 stretched up)
    { x: 1468, y: 324, w: 14, h: 176 }, { x: 1468, y: 566, w: 14, h: 94 }, // east wall, coop passage y 500..566 between (v2.0.29)
    { x: 1262, y: 646, w: 220, h: 14 }, // south
    { x: 1262, y: 338, w: 14, h: 99 }, { x: 1262, y: 547, w: 14, h: 99 }, // west wall, wide door gap y 437..547 between (v2.7.73)
  ];
  const SHED_WALLS = [
    { x: 1300, y: 690, w: 182, h: 14 }, { x: 1468, y: 690, w: 14, h: 150 },
    { x: 1300, y: 826, w: 182, h: 14 },
    { x: 1300, y: 704, w: 14, h: 26 }, { x: 1300, y: 800, w: 14, h: 26 }, // west side mostly open
  ];
  // v2.0.16: hammock corner at porch-entrance level, between Kajtek's pen
  // and the porch: decorated Christmas tree west, bare tree east, hammock
  // strung between them, round table + bench by the house wall. None of it
  // blocks the porch's left exit (x<=662) or the barn driveway (rerouted
  // north of the hammock).
  const HAMMOCK = { treeX: 905, oakX: 1085, y: 806, tableX: 1155, tableY: 800 };
  const SECRET_STAR = { x: 880, y: 776 }; // golden star fallen behind the Christmas tree, no sign
  // v2.0.35: Uncle Remek works in the shed (the lower farm building
  // on the yard) — sawing at the deck/log pile, then stacking by the
  // hay. He reacts out loud when Nathaniel smashes the shed props.
  // v2.0.49: Nathaniel's yard bubbles are SPOKEN, not silent.
  // say() looks the bubble up here (exact text, or a prefix for
  // bubbles carrying a live number) and plays his recorded line
  // in his own voice. Third value = repeat cooldown in seconds
  // so hint bubbles (no snow / need the sled) never spam; the
  // run-home and basket-full lines always speak. Bubbles with
  // their own voice already wired (Audi, Kamil, dog call) are
  // deliberately NOT in this map — no double lines.
  const NATH_SAY_VOICE = [
    ['Time to run home!', 'nath_run_home', 0],
    ['It\'s snowy out here!', 'nath_brrr_snowy', 20],
    ['Something sparkles, get closer! 👀', 'nath_sparkles', 6],
    ['Got the sled! 🛷', 'nath_sled_got', 3],
    ['Heave! Boar sled again! 🐗🛷', 'nath_sled_boar_again', 3],
    ['Sled parked! 🛷', 'nath_sled_parked', 3],
    ['Boar parked on the sled! 🐗🛷', 'nath_sled_boar_parked', 3],
    ['Park the boar sled first! 🐗🛷', 'nath_park_boar_first', 5],
    ['I need the sled! 🛷', 'nath_need_sled', 5],
    ['The sled! Get closer! 🛷', 'nath_sled_closer', 5],
    ['Get closer to the boar! 🐗', 'nath_get_closer_boar', 5],
    ['Heave! Boar loaded! 🐗🛷', 'nath_boar_loaded', 3],
    ['Too lively! Defeat him first! 🐗', 'nath_too_lively', 5],
    ['Hopscotch! 🎲', 'nath_hopscotch', 8],
    ['Back on the playground! 🛷', 'nath_playground_back', 8],
    ['Basket full! 🥚 Take the eggs home to Babci!', 'nath_basket_full', 0],
    ['Hens are resting!', 'nath_hens_resting', 8],
    ['I\'m full! ⚡100%', 'nath_full_energy', 6],
    ['Need €', 'nath_need_more_euros', 6],
    ['Full energy again! 🍔⚡', 'nath_yum_burger', 3],
    ['Sugar rush! 🍬💨', 'nath_sugar_rush', 3],
    ['Warm cocoa! ☕🧣', 'nath_warm_cocoa', 3],
    ['Go on, Kajtek! 🐕', 'nath_go_on_kajtek', 6],
    ['Go on, Shrek! 🐕', 'nath_go_on_shrek', 6],
    ['Good boy, Kajtek! 🐕', 'nath_pet_kajtek', 40],
    ['Good boy, Shrek! 🐕', 'nath_pet_shrek', 40],
    ['Mind the gate! 🚪', 'nath_mind_gate', 6],
    ['Gate shut! 🚪', 'nath_gate_shut', 4],
    ['Gate open! 🚪', 'nath_gate_open', 4],
    ['🍄 Pick 3 BROWN thick-stem ones! €2', 'nath_mushroom_pick', 10],
    ['Yuck! Not that one! 🍄', 'nath_mushroom_yuck', 3],
    ['Three good ones! +€2 🍄💶', 'nath_mushroom_three', 3],
    ['Good one!', 'nath_mushroom_good', 3],
    ['I need my sled for the hill! 🛷 Bring it up here!', 'nath_sled_hill', 6],
    ['Sled is resting!', 'nath_sled_resting', 6],
    ['Got my trap back! 🪤', 'nath_trap_back', 3],
    ['Trap back! Throw it again! 🪤', 'nath_trap_back_throw', 3],
    ['A sword for me!', 'nath_sword_pickup', 3],
    ['A bear trap!', 'nath_trap_pickup', 3],
    ['Two traps for me!', 'nath_two_traps', 3],
    ['Trap away! 🪤', 'nath_trap_away', 3],
    ['Take that! ⚔️', 'nath_sword_ha', 4],
    ['Snow fort demolished! ⚔️☃️', 'nath_snowfort_down', 3],
    ['Run, chickens, run! 🐔💨', 'nath_bok_bok', 5],
    ['No snow on the ice! ⛸️', 'nath_no_snow_ice', 6],
    ['No snow on the road! 🛣️', 'nath_no_snow_road', 6],
    ['Snowball! ❄️', 'nath_snowball', 5],
    ['Sword away, snowball time! ❄️', 'nath_sword_away_snowball', 5],
    ['Take that! ❄️', 'nath_take_that', 4],
    ['Gotcha! ❄️😈', 'nath_gotcha', 4],
    ['Got Uncle Remek! ❄️😈', 'nath_got_remek', 4],
    ['Got Oliwia! ❄️😈', 'nath_got_oliwia', 4],
    ['Got Lenka! ❄️😈', 'nath_got_lenka', 4],
    ['Got Cioci! ❄️😈', 'nath_got_cioci', 4],
    ['Scared him! ❄️🐗', 'nath_scared_boar', 4],
    ['Cioci got me! ❄️😂', 'nath_cioci_got_me', 4],
    ['Hey! Cold! ❄️', 'nath_hey_cold', 5],
    ['Smash it all! ⚔️', 'nath_smash_all', 6],
    ['Everything is SMASHED! 😈', 'nath_everything_smashed', 3],
    ['Take that, snowman! ☃️⚔️', 'nath_snowman_take', 6],
    ['All the snow figures are DOWN! 😈☃️', 'nath_snow_figures_down', 3],
    ['He stays! Get the sled! 🛷', 'nath_boar_stays', 6],
    ['Take that, laundry! ⚔️🧺', 'nath_laundry_take', 6],
    ['All the washing is DOWN! 😈', 'nath_washing_down', 3],
    ['Ouch, that hurt! 🧊', 'nath_ouch_ice', 4],
    ['Hey! No fair! 😤❄️', 'nath_hey_no_fair', 4],
    ['Look at me sliding! ⛸️', 'nath_wheee_ice', 12],
    ['A golden star! ⭐', 'nath_golden_star', 3],
    ['Gotcha, boar!', 'nath_gotcha_boar', 4],
    // v2.7.66: village + candy floss lines (bubble = clip text)
    ['A candy floss machine! I can pull it like a sled! 🍭', 'nath_candy_machine', 0],
    ['I need sugar from the village shop! 🍭', 'nath_candy_need_sugar', 8],
    ['Sugar! Now the machine can make candy floss! 🍭', 'nath_candy_got_sugar', 0],
    ['Candy floss! One euro! Come and get it! 🍭', 'nath_candy_placed', 6],
    ['One euro! Thank you! 🍭', 'nath_candy_sold', 4],
    ['All the sugar is gone! 🍭', 'nath_candy_soldout', 0],
    ['The village! Look, Cioci, a shop! 🏘️', 'nath_village', 0],
    ['A lollipop! Yummy! 🍭', 'nath_shop_lollipop', 4],
    ['Look! A deer! 🦌', 'nath_deer', 10],
  ];
  const REMEK_SPOTS = [
    { x: 1400, y: 766, face: -Math.PI / 2 },      // at the deck, facing the log pile
    { x: 1432, y: 786, face: Math.PI * 0.28 },    // by the hay bale + buckets
  ];
  const REMEK_LINES = {
    hello:   { voice: 'remek_hello',     bubble: 'Mind your step, Nathaniel! 🔨' },
    smash1:  { voice: 'remek_smash1',    bubble: 'Hey! That was my good crate! 😤' },
    smash2:  { voice: 'remek_smash2',    bubble: 'Oi! Watch it, little stalker!' },
    smash3:  { voice: 'remek_smash3',    bubble: 'Kurde! Mind the hay, boy!' },
    smash4:  { voice: 'remek_smash4',    bubble: 'You break it, you stack it!' },
    all:     { voice: 'remek_all',       bubble: 'Fine... €2 for the show. Now let me work!' },
    sword:   { voice: 'remek_sword',     bubble: 'Oi! Careful with that sword!' },
    tap1:    { voice: 'remek_tap1',      bubble: "I'm fixing this shelf. Again. 🔨" },
    tap2:    { voice: 'remek_tap2',      bubble: 'Hand me that hammer... not the sword!' },
    ambient: { voice: 'remek_ambient_1', bubble: 'Hmm... this plank goes here.' },
  };
  // v2.0.35: Oliwia & Lena play hopscotch (klasy) in chalk on the
  // driveway just north of the hammock. The court runs west->east,
  // 1 by the Christmas tree to 10 by the oak; 4/5 and 7/8 are the
  // classic double squares. Tap a girl and Nathaniel gets a turn:
  // step on the glowing squares 1..10 for €2 (once per round).
  // v2.0.45: the whole court + girls moved UP (722 -> 664), clear
  // of the oak's dry branches (they end at y~714) and the Christmas
  // tree, so nobody hops "on the tree" any more; the benches/table
  // that crowded it moved up too (see YARD_TABLES/YARD_BENCHES) and
  // the driveway lane east of square 10 to the barn stays wide open.
  // HOP_FEET_DY: a girl's entity y is her sprite centre, her feet /
  // ground shadow land ~18 px below it — she stands at cy-18 so her
  // feet land exactly in the CENTRE of the square, not on its lower
  // line (before, entity y == cy put her feet on the bottom edge).
  const HOP_Y = 664;
  const HOP_FEET_DY = 18;
  function hopStand(sq) { return { x: sq.cx, y: sq.cy - HOP_FEET_DY }; }
  const HOP_SQUARES = [
    { n: 1, cx: 928, cy: HOP_Y }, { n: 2, cx: 960, cy: HOP_Y },
    { n: 3, cx: 992, cy: HOP_Y },
    { n: 4, cx: 1024, cy: HOP_Y - 17 }, { n: 5, cx: 1024, cy: HOP_Y + 17 },
    { n: 6, cx: 1056, cy: HOP_Y },
    { n: 7, cx: 1088, cy: HOP_Y - 17 }, { n: 8, cx: 1088, cy: HOP_Y + 17 },
    { n: 9, cx: 1120, cy: HOP_Y }, { n: 10, cx: 1152, cy: HOP_Y },
  ];
  const HOP_CENTRE = { x: 1040, y: HOP_Y };
  // v2.0.45: watch spots moved up with the court, south of it and
  // west of the oak branches / north of the hammock — nothing
  // covers the girls and they cover nothing. The idle watcher
  // stands between the two watch spots.
  const GIRL_WATCH = { oliwia: { x: 960, y: 726 }, lena: { x: 1048, y: 726 } };
  const GIRL_IDLE_WATCH = { x: 1004, y: 726 };
  const GIRL_LINES = {
    oliwia: {
      hello: { voice: 'oliwia_hello', bubble: 'Nathaniel! Play hopscotch with us? 🎲' },
      turn:  { voice: 'oliwia_turn',  bubble: 'Hop on the glowing squares, 1 to 10!' },
      cheer: { voice: 'oliwia_cheer', bubble: 'You did it! Ten! €2 for you! 🎉' },
      oops:  { voice: 'oliwia_oops',  bubble: 'Oops! Wrong square! Start again!' },
      tap:   { voice: 'oliwia_tap',   bubble: "I'm Oliwia! Lenka always wins... not today!" },
      sword: { voice: 'oliwia_sword', bubble: 'Hey! No swords in hopscotch!' },
    },
    lena: {
      hello: { voice: 'lena_hello', bubble: "Hi Nathaniel! We're playing hopscotch! 🎲" },
      turn:  { voice: 'lena_rules', bubble: 'Only the glowing square. No skipping!' },
      cheer: { voice: 'lena_cheer', bubble: 'Yay! Perfect hopping, Nathaniel! 🎉' },
      oops:  { voice: 'lena_oops',  bubble: 'Hee hee! That was the wrong one!' },
      tap:   { voice: 'lena_tap',   bubble: "I'm Lenka! Hop, hop, hop!" },
      sword: { voice: 'lena_sword', bubble: "Careful! You'll cut the chalk lines!" },
    },
  };
  // v2.0.39: Mr Fix-It ("Pan Złota Rączka") — the deep handyman
  // voice. He slowly patrols the whole map and rebuilds everything
  // Nathaniel smashed: barn/shed/playground props, snow figures,
  // snow forts and the cut laundry (sewn back onto the line). He
  // also stops by Uncle Remek and offers to help rebuild the shed.
  // His voice is spatial like every outdoor voice: full up close,
  // muffled with distance, silent beyond hearing range.
  const FIXIT_LINES = {
    hello:   { voice: 'fixit_hello',   bubble: "Hello, Nathaniel! I'm Mr Fix-It! 🔧" },
    work1:   { voice: 'fixit_work1',   bubble: 'There we go. Good as new! 🔧' },
    work2:   { voice: 'fixit_work2',   bubble: 'A little hammering, a little magic. 🔨' },
    work3:   { voice: 'fixit_work3',   bubble: 'Hmm... this needs a proper fix. 🤔' },
    laundry: { voice: 'fixit_laundry', bubble: "I'll sew the laundry back together! 🧵" },
    remek:   { voice: 'fixit_remek',   bubble: "Remek, my friend! I'll help you rebuild this shed! 🔨" },
    snow:    { voice: 'fixit_snow',    bubble: 'Even snowmen deserve a second chance. ☃️' },
    done:    { voice: 'fixit_done',    bubble: 'All fixed! Now, where is my tea? ☕' },
    tap:     { voice: 'fixit_tap',     bubble: 'Careful, Nathaniel. I just fixed that! 🔧' },
  };
  // Slow patrol of the WHOLE map when nothing is broken: laundry,
  // snowmen gate, field stalls, snow playground, barn, shed (Remek),
  // hammock and back past the house.
  const FIXIT_PATROL = [
    { x: 560, y: 712 }, { x: 320, y: 838 }, { x: 700, y: 300 },
    { x: 1110, y: 300 }, { x: 1110, y: -70 }, { x: 880, y: -20 },
    // v2.7.85: patrol points on clear ground — (320,-140) stood
    // on the snowman (clearance 2, every leg there planned as a
    // wedged r=2 squeeze over him) and (700,700) inside the Audi
    // (no route at all). Both moved to open snow beside them.
    { x: 360, y: -105 }, { x: 320, y: -470 }, { x: 880, y: -20 },
    { x: 1110, y: 300 }, { x: 1240, y: 492 }, { x: 1246, y: 765 }, // v2.7.73 barn door moved up with the machine
    { x: 1040, y: 742 }, { x: 860, y: 700 }, // east of the Audi, south of the court
  ];
  const RECT_SOLIDS = [
    ...BARN_WALLS, ...SHED_WALLS, ...COOP_WALLS,
    { x: 1330, y: 712, w: 104, h: 26 },        // shed log pile
    { x: 928, y: 790, w: 134, h: 30 },         // hammock fabric
    { x: 1112, y: 834, w: 88, h: 14 },         // bench by the house wall
  ];
  const CIRCLE_SOLIDS = [
    { x: HAMMOCK.treeX, y: HAMMOCK.y + 6, r: 15 },  // Christmas tree trunk
    { x: HAMMOCK.oakX, y: HAMMOCK.y + 6, r: 16 },   // oak trunk
    { x: HAMMOCK.tableX, y: HAMMOCK.tableY, r: 25 },// round table
  ];
  // Smashable barn/shed props (module state, reset on enter): round hay
  // bales + crates + a barrel. Solid while alive, gone once slashed.
  const PROPS = [
    // v2.7.83: barn props spread apart — crates no longer sit
    // on the hay bales (NW crate was inside the NW bale, both
    // NE crates overlapped the NE bale, SE/SW pairs touched).
    // Every barn prop now clears its neighbours; the west
    // pull-out lane and coop lane stay clear as before.
    // v2.7.73: a demolition ring around the candy machine in
    // the middle of the stretched barn — north row in the new
    // stretch, east/south rows where they were, and the west
    // pull-out lane (door y 437..547 to the machine) and the
    // coop passage lane (y 500..566) kept completely clear.
    { kind: 'hay', x: 1372, y: 378, r: 23, alive: true },    // north of the machine
    { kind: 'hay', x: 1316, y: 404, r: 23, alive: true },    // north-west
    { kind: 'hay', x: 1368, y: 606, r: 21, alive: true },    // south (v2.7.83 spread)
    { kind: 'crate', x: 1454, y: 402, r: 19, alive: true },  // north-east (v2.7.83 off the hay)
    { kind: 'barrel', x: 1292, y: 362, r: 16, alive: true }, // north-west corner
    { kind: 'crate', x: 1452, y: 626, r: 19, alive: true },  // south-east corner (v2.7.83 spread)
    { kind: 'sack', x: 1412, y: 584, r: 17, alive: true },   // v2.7.83 clear of crate + hay
    { kind: 'barrel', x: 1296, y: 610, r: 16, alive: true }, // south-west corner
    // ...more in the shed (deck + floor, walk lanes kept clear)...
    { kind: 'crate', x: 1348, y: 806, r: 19, alive: true },
    { kind: 'hay', x: 1442, y: 802, r: 21, alive: true },
    { kind: 'barrel', x: 1330, y: 744, r: 16, alive: true },
    { kind: 'crate', x: 1440, y: 736, r: 19, alive: true },  // up on the deck
    { kind: 'sack', x: 1388, y: 812, r: 17, alive: true },
    // ...and a demolition corner on the snow playground (v2.0.25)
    { kind: 'crate', x: 150, y: -560, r: 19, alive: true, play: true }, // v2.7.69 moved north, out of the village entrance lane
    { kind: 'barrel', x: 472, y: -352, r: 16, alive: true, play: true },
    { kind: 'hay', x: 315, y: -555, r: 21, alive: true, play: true }, // v2.7.69 moved north, entrance lane clear for the car
    { kind: 'crate', x: 545, y: -105, r: 19, alive: true, play: true }, // v2.7.63 moved SE, clear of the east snow wall (was overlapping it)
    { kind: 'sack', x: 215, y: -565, r: 17, alive: true, play: true }, // v2.7.69 was ON the entrance spawn (112,-302)
    { kind: 'barrel', x: 422, y: -162, r: 16, alive: true, play: true },
    // v2.7.72: more demolition on the playground and around the
    // rink field (play:true = drawn in the open-world layer).
    // Clear of the village gate lane, sled hill, forts, stalls,
    // the rink ice and every gate/path.
    { kind: 'barrel', x: 182, y: -502, r: 16, alive: true, play: true },
    { kind: 'crate', x: 522, y: -472, r: 19, alive: true, play: true },
    { kind: 'sack', x: 298, y: -94, r: 17, alive: true, play: true },
    { kind: 'crate', x: 104, y: -104, r: 19, alive: true, play: true },
    { kind: 'hay', x: 645, y: -402, r: 21, alive: true, play: true },
    { kind: 'barrel', x: 642, y: -622, r: 16, alive: true, play: true },
    { kind: 'crate', x: 1452, y: -122, r: 19, alive: true, play: true },
    { kind: 'hay', x: 1452, y: -622, r: 21, alive: true, play: true },
    // v2.7.79: was (640,-92) — dead centre of the 82 px corridor
    // between the field fence and the burger stall, sealing
    // Cioci's only way home around the rink (A* null, she wedged
    // by the boar forest). On the playground it demolishes just
    // as well and blocks no path.
    { kind: 'sack', x: 470, y: -80, r: 17, alive: true, play: true },
    // v2.7.73: more of the barn ring (appended: save-safe, the
    // restore treats props past the saved array as alive)
    { kind: 'crate', x: 1446, y: 356, r: 19, alive: true },  // barn NE corner (v2.7.83 spread)
    { kind: 'hay', x: 1408, y: 430, r: 21, alive: true },    // barn east inner (v2.7.83: was under both NE crates)
    { kind: 'crate', x: 1332, y: 350, r: 19, alive: true },  // barn north inner (v2.7.83: was inside the NW hay bale)
    { kind: 'barrel', x: 1448, y: 452, r: 16, alive: true }, // barn east, north of coop lane
    { kind: 'barrel', x: 1342, y: 570, r: 16, alive: true }, // barn south inner (v2.7.83 spread)
    { kind: 'crate', x: 1332, y: 634, r: 19, alive: true },  // barn south-west inner (v2.7.83 off barrel + hay)
  ];
  const TRAP_SPOTS = [{ x: 1298, y: 428 }, { x: 1298, y: 556 }]; // v2.7.73 inside the barn, flanking the wide door, out of the pull-out lane
  // v2.0.19: snow figures on the open snow between Shrek's pen
  // (x 740..952) and Kajtek's pen (x 1270..1482) — snowmen and snow
  // animals Nathaniel smashes apart with the sword. Solid while alive.
  // v2.0.21: nudged apart so a clear lane (x ~1090) runs north between
  // them to the gate behind the snowmen — the way out to the field.
  const SNOW_FIGURES = [
    { kind: 'snowman', x: 990, y: 96, r: 21, scarf: '#d9383a', alive: true },
    { kind: 'snowbunny', x: 1184, y: 58, r: 17, alive: true },
    { kind: 'snowman', x: 1218, y: 134, r: 19, scarf: '#2e5fa3', alive: true },
    { kind: 'snowbear', x: 1016, y: 198, r: 20, alive: true },
    { kind: 'snowcat', x: 1152, y: 210, r: 16, alive: true },
    // v2.0.25: more snow figures to demolish on the snow playground
    { kind: 'snowman', x: 182, y: -522, r: 20, scarf: '#27ae60', alive: true },
    { kind: 'snowbear', x: 452, y: -542, r: 20, alive: true },
    { kind: 'snowcat', x: 524, y: -362, r: 16, alive: true },
    { kind: 'snowbunny', x: 92, y: -172, r: 17, alive: true },
    { kind: 'snowman', x: 332, y: -158, r: 19, scarf: '#7d3ff2', alive: true },
    // v2.7.72: more snow figures to flatten (appended: save-safe)
    { kind: 'snowbunny', x: 542, y: -562, r: 17, alive: true },
    { kind: 'snowcat', x: 252, y: -468, r: 16, alive: true },
    { kind: 'snowbear', x: 1448, y: -255, r: 20, alive: true },
    { kind: 'snowman', x: 1450, y: -452, r: 19, scarf: '#e8762e', alive: true },
  ];
  const POOL = { x: 850, y: 405, r: 92 };
  // v2.0.25: picnic tables + benches in the middle of the yard.
  // They are real obstacles for dogs/boars/kids (solid in free()),
  // but Nathaniel climbs OVER them (allowPool path in free()):
  // raised sprite, a touch slower while crossing, never wedged.
  // v2.0.45: the table + benches around the hopscotch court moved
  // UP (north) with it, arranged as a little spectator corner north
  // of the squares — table west, long bench centre, nothing over
  // the court, nothing in the driveway lane to the barn (east of
  // square 10 / x>1180 stays completely clear).
  // v2.7.84: the lowest table (952,584, closest to the girls'
  // hopscotch court) is gone, and so is the vertical bench by
  // the barn entrance (1204,356, 17x88) — it read as a stray
  // plank Nathaniel was hiding behind, not a bench.
  const YARD_TABLES = [
    { x: 1062, y: 442, r: 30 },
    { x: 1158, y: 562, r: 30 },
  ];
  const YARD_BENCHES = [
    { x: 1018, y: 592, w: 98, h: 17 }, // was 1092,648: right over squares 7-10
    { x: 864, y: 512, w: 88, h: 17 },  // was 880,540: nudged up with the table
  ];
  function onFurniture(x, y) {
    for (const tb of YARD_TABLES) if (Math.hypot(x - tb.x, y - tb.y) < tb.r + 4) return true;
    for (const bn of YARD_BENCHES)
      if (x > bn.x - 6 && x < bn.x + bn.w + 6 && y > bn.y - 6 && y < bn.y + bn.h + 6) return true;
    return false;
  }
  // v2.0.21: the ice rink is NOT on the family yard any more. North of
  // the pens and the snowmen, through a gate in the top fence, is the
  // public FIELD (negative y): a much bigger irregular rink, lots of
  // skating kids, parents watching from the edge, food stalls where
  // Nathaniel spends euros on bonuses, and the forest behind the rink
  // (mushroom clearing at its edge). The yard between the pens is just
  // open snow again.
  const FIELD = { x: 600, top: -800, right: 1486, bottom: 14 };
  const GATE = { x0: 1066, x1: 1154, y: 14 }; // behind the snowmen
  GATE.cx = (GATE.x0 + GATE.x1) / 2;
  const GOOD_BOY_COOLDOWN = 40; // v2.0.50: spontaneous praise at most once per 40 s (see _praiseDogKill)
  // v2.0.25: SNOW PLAYGROUND ("pobojowisko") west of the rink — a
  // fenced demolition field with a sled hill, snow forts, snow
  // figures, crates and kids having a snowball fight. Two ways in:
  // (1) left from the rink through a gap in the field's west fence
  // (y -330..-210), (2) from the yard up the boar road, out through
  // a second gap in the north fence (x 128..212) where the road
  // leaves the plot, then north through the playground's south gate.
  // v2.0.26: the road itself now BENDS north into that gate. Before,
  // the diagonal gravel ran straight into the north-west fence
  // corner (painted over the fence, no gate) and the short spur to
  // the playground gate ended in the snow, barely touching the
  // diagonal — the passage read as disconnected from the road.
  // Now one gravel ribbon: diagonal -> smooth bend -> gate in the
  // yard fence -> corridor -> playground south gate -> inside the
  // playground, and the NW corner is plain snow inside an unbroken
  // fence. ROAD_PATH is the centreline (render + QA walkability).
  const PLAY = { x: 36, y: -786, w: 564, h: 756 }; // right edge = field west fence (600), bottom -30
  // v2.0.26: Cioci's outdoor visit (every 2 min, timed in game.js).
  // v2.0.28: real recorded lines (Grok pack) — bubble text matches
  // the clip she actually says, picked at random, never twice in a row.
  // v2.0.32: the old outdoor clips were NOT indoor Cioci's voice
  // (user test) and slowing them down did not fix that. Grok
  // regenerated the pack from his original voice script (17 clips,
  // installed as-is, natural tempo, no atempo) — outdoor voice is
  // back on with those. If a future pack is wrong again, flipping
  // this flag mutes outdoors to bubbles only.
  const CIOCI_OUTDOOR_VOICE = true;
  const CIOCI_LINES = [
    { text: 'There you are! 💕', voice: 'cioci_found1' },
    { text: 'Found you, Nathaniel! 😄', voice: 'cioci_found2' },
    { text: 'Ah, there you are, sweetheart! 🧣', voice: 'cioci_found3' },
    { text: 'I was looking for you! 👀', voice: 'cioci_found4' },
    { text: 'There he is! 😄', voice: 'cioci_found5' },
  ];
  const CIOCI_COLD_LINES = [
    { text: "Brrr, it's freezing out here! 🥶", voice: 'cioci_cold1' },
    { text: "Oh, it's so cold! 🥶", voice: 'cioci_cold2' },
  ];
  // v2.7.52: Cioci spots the wild boars and bolts home — recorded
  // voice at last (was a silent bubble). 3-clip pool, picked at
  // random per visit, never the same clip twice in a row; the
  // bubble is the exact text of the clip she says.
  const CIOCI_BOAR_LINES = [
    { text: "Oh no, wild boars! Quick, let's run home!", voice: 'cioci_boars_home_1' },
    { text: 'Whoa! Wild boars! Run back to the house, quick!', voice: 'cioci_boars_home_2' },
    { text: 'Aah! Wild boars! Run home, run home!', voice: 'cioci_boars_home_3' },
  ];
  // v2.0.31: the yard sled (not the playground hill sled) waits by
  // the laundry on the west side of the yard, well away from the
  // porch entrance and its west exit lane — it blocks no passage
  // (porch, driveway, fence-divider gap and laundry all stay clear).
  // Tap it to take it, tap a defeated boar to load him, drag him
  // home slowly for Daddy's €5.
  const YARD_SLED_HOME = { x: 270, y: 795 };
  // v2.0.41: after the boar is delivered the sled does not vanish
  // at the house door (blocking the entrance) — it ends up parked
  // in a safe spot on the snowball-fight playground, clear of the
  // south gate lane, the rink gap, forts and props.
  const YARD_SLED_PARK = { x: 470, y: -96, ang: 0.35 };
  const PLAY_GAP_WEST = { y0: -330, y1: -210 };    // rink -> playground
  const ROAD_GAP = { x0: 128, x1: 212 };           // yard north fence, boar road exit
  ROAD_GAP.cx = (ROAD_GAP.x0 + ROAD_GAP.x1) / 2;   // 170: gate centreline
  // v2.0.26 road centreline: up the diagonal, bending north through
  // both gates (yard fence y=14, playground fence y=-30) and ending
  // inside the playground where the trampled path takes over.
  const ROAD_PATH = [
    { x: 470, y: 470 }, { x: 340, y: 340 }, { x: 252, y: 252 },
    { x: 204, y: 206 }, { x: 178, y: 150 }, { x: 170, y: 86 },
    { x: 170, y: 14 }, { x: 170, y: -30 }, { x: 170, y: -92 },
  ];
  const SLED_HILL = { x: 302, y: -648, rx: 238, ry: 122 };
  const SLED_START = { x: 302, y: -662 };          // top of the icy run (start flags)
  // v2.0.43: there is no sled waiting on the hill any more — the
  // ride needs Nathaniel's own yard sled attached (podpięte sanki)
  // and dragged up here with him. The flags mark the start; the
  // hilltop itself is open snow he can stand on with his sled.
  // Return spot is just south of the start, back on the playground.
  const SLED_RETURN = { x: SLED_START.x, y: SLED_START.y + 68 };
  // v2.0.43: rink lamps. Only the small base point at the bottom of
  // the post collides (LAMP_R) — the tall lamp never blocks the
  // passage around the rink. The post/head draw in the depth-sorted
  // entity layer (base y), so Nathaniel and his sled pass BEHIND a
  // lamp when they are above its base and in front of it below.
  const RINK_LAMPS = [
    { x: 688, y: -190 }, { x: 1412, y: -205 },
    { x: 700, y: -545 }, { x: 1400, y: -540 },
  ];
  const LAMP_R = 6;
  // v2.0.43: TEN hidden Kamils (the game admin) morph-disguised as
  // Christmas decorations — decorated trees replacing three road
  // pines, snowmen, a gift, candy canes and a wreath in free spots
  // across the yard, playground and rink field. Peek/tap one up
  // close: he morphs out for a moment, Nathaniel says hello
  // (alternating "Hello, Kamil!" / "Hello, game admin!"), the
  // screen pixelates for 2 s, and what is left behind is an
  // ordinary tree/decoration. Found ids persist in browser
  // storage (game.js), counter 0/10, +€1 each, +€10 achievement
  // bonus for all ten.
  // v2.0.44: only TWO trees morph into Kamil (road top + playground
  // corner); the other two road spots are a gift and candy canes now,
  // so decorated trees do not give the game away.
  // v2.0.47 (user screenshot): the hopscotch snowman and the wreath
  // stood side by side (59 px apart) right IN the shed entrance.
  // They are split far apart now and NO Kamil stands on any
  // entrance: the snowman moved north to the open snow south of
  // Kajtek's pen (1120,330 — 234 px from the barn door, 455 px from
  // the shed opening), and the wreath went BELOW the shed onto the
  // empty south-east square (1390,905 — south of the shed wall,
  // east of the house, 201 px from the shed opening). The pair is
  // now ~635 px apart. Ids are unchanged, so found Kamils in an
  // existing save stay found. EVERY undiscovered Kamil now gives
  // himself away (v2.0.47): moving eyes, wrong movement, and a
  // periodic morph where Kamil himself fades through the
  // decoration — see _kamilTell/_kamil.
  const KAMILS = [
    { id: 'kamil_road_top',  kind: 'tree',    x: 268,  y: 120,  r: 15, eyes: true },
    { id: 'kamil_road_mid',  kind: 'gift',    x: 490,  y: 353,  r: 16, eyes: true },
    { id: 'kamil_road_low',  kind: 'candy',   x: 171,  y: 347,  r: 14, eyes: true },
    { id: 'kamil_hill_snow', kind: 'snowman', x: 110,  y: -600, r: 19, eyes: true },
    { id: 'kamil_stall_gift',kind: 'gift',    x: 1405, y: -95,  r: 16, eyes: true },
    { id: 'kamil_rink_candy',kind: 'candy',   x: 648,  y: -520, r: 14, eyes: true },
    { id: 'kamil_hop_snow',  kind: 'snowman', x: 1120, y: 330,  r: 19, eyes: true },
    { id: 'kamil_laundry_gift', kind: 'gift', x: 150,  y: 820,  r: 16, eyes: true },
    { id: 'kamil_play_tree', kind: 'tree',    x: 552,  y: -640, r: 15, eyes: true },
    { id: 'kamil_barn_wreath', kind: 'wreath',x: 1390, y: 905,  r: 15, eyes: true },
  ];
  // v2.7.49: after the tenth Kamil, the game admin himself stays
  // in the world. His permanent spot is the open snow square in
  // front of the house, west of the Audi: clear of the porch exit
  // lane (x 585..648), the driveway curve, the sword spot and the
  // laundry, with room to walk all the way around him.
  const ADMIN_HOME = { x: 455, y: 762 };
  const ADMIN_SOLID = { x: ADMIN_HOME.x, y: ADMIN_HOME.y, r: 17, active: false };
  // Snow forts: low solid walls (3 sword hits each, then rubble).
  // v2.7.62: every fort is a DIFFERENT size now — long and low,
  // short and chunky, a slim side wall, a thick side wall, a low
  // middle one — different lengths, thicknesses and heights
  // (rise = how high the wall stands above its footprint), not
  // five copies of the same slab.
  const FORTS = [
    { x: 104, y: -440, w: 158, h: 24, rise: 18, hp: 3 }, // long, low, north-west
    { x: 388, y: -446, w: 112, h: 32, rise: 14, hp: 3 }, // short, chunky, north-east
    { x: 116, y: -248, w: 22, h: 98,  rise: 16, hp: 3 }, // slim west side wall
    { x: 472, y: -268, w: 36, h: 134, rise: 12, hp: 3 }, // thick east side wall
    { x: 268, y: -412, w: 116, h: 22, rise: 14, hp: 3 }, // low middle wall (v2.7.70: clear north of the whole village road lane, incl. its y=-370 edge)
  ];
  const PLAY_PINES = [];
  for (let py = -742; py <= -84; py += 74) {
    if (py > -390 && py < -220) continue; // v2.7.70: keep the whole village gate mouth clear (the -372 pine sat in it)
    PLAY_PINES.push({ x: 66 + ((py * 7) % 13), y: py });
  }
  for (let px = 120; px <= 540; px += 76) PLAY_PINES.push({ x: px, y: -756 + ((px * 3) % 11) });
  function inPlayground(x, y) { return x < 600 && y < -30 && x > 30 && y > -792; }
  const ICE_FIELD = [
    [760, -520], [900, -600], [1090, -625], [1260, -590], [1375, -470],
    [1395, -320], [1310, -190], [1150, -135], [950, -125], [800, -180],
    [705, -300], [715, -430],
  ];
  // Food stalls along the south edge of the field, flanking the gate
  // path. Price + effect are on the menu board; buying spends real
  // euros from the round (game.js callback) for a real bonus.
  const STALLS = [
    // v2.0.22: burger = full meal, refills energy to 100% (€5);
    // cocoa = small top-up +20⚡ and warmth (€2); candy = speed.
    // Price + effect are on the board before buying; energy products
    // cannot be bought at full energy (see _buyStall).
    { id: 'burger', x: 690, y: -118, w: 150, h: 70, icon: '🍔', price: 5,
      effect: '⚡100%', label: 'BURGER €5 ⚡100%', awning: '#d9383a', awning2: '#fff3d6',
      vendor: { coat: '#27ae60', hat: '#f2c94c', skin: '#c98a5e' } },
    { id: 'candy', x: 875, y: -118, w: 150, h: 70, icon: '🍬', price: 2,
      effect: 'SPEED!', label: 'CANDY €2 SPEED!', awning: '#ff7ab8', awning2: '#ffffff',
      vendor: { coat: '#7d3ff2', hat: '#ff7ab8', skin: '#f7d7b5' } },
    { id: 'cocoa', x: 1195, y: -118, w: 150, h: 70, icon: '☕', price: 2,
      effect: '+20⚡🧣', label: 'COCOA €2 +20⚡ WARM🧣', awning: '#2e5fa3', awning2: '#dff2ff',
      vendor: { coat: '#b3541e', hat: '#2e5fa3', skin: '#8a5a3b' } },
  ];
  // Parents watching from the rink edge (solid, gentle idle sway).
  const PARENTS = [
    { x: 668, y: -300, coat: '#37474f', hat: '#26303a', skin: '#f2c49b', hair: '#4a2c14', style: 'dad', prop: 'mug', scarf: '#d9383a' },
    { x: 682, y: -452, coat: '#8e2a4e', hat: '#f2c94c', skin: '#f7d7b5', hair: '#6e3a12', style: 'mum', prop: 'phone', scarf: '#36c5f0' },
    { x: 1432, y: -330, coat: '#1f6b4a', hat: '#d9383a', skin: '#c98a5e', hair: '#1c1410', style: 'dad', prop: 'camera', scarf: '#f2c94c' },
    { x: 1418, y: -492, coat: '#2e5fa3', hat: '#ffffff', skin: '#8a5a3b', hair: '#120d0a', style: 'mum', prop: 'pockets', scarf: '#ff7ab8' },
    { x: 762, y: -604, coat: '#6d4034', hat: '#27ae60', skin: '#f2c49b', hair: '#b3541e', style: 'mum', prop: 'bag', scarf: '#ffffff' },
    { x: 1296, y: -622, coat: '#26356e', hat: '#f2c94c', skin: '#f7d7b5', hair: '#3a2a18', style: 'dad', prop: 'wave', scarf: '#27ae60' },
  ];
  // Forest behind the rink: dense pine rows across the north of the
  // field, with a clearing in the middle for the mushroom patch.
  const FOREST_PINES = [];
  for (let row = 0; row < 4; row++) {
    const fy = -652 - row * 52;
    for (let fx = 618 + (row % 2) * 34; fx <= 1470; fx += 66) {
      if (row === 0 && fx > 820 && fx < 1300) continue; // mushroom clearing mouth
      FOREST_PINES.push({ x: fx + ((row * 37 + fx) % 13) - 6, y: fy });
    }
  }
  // v2.0.60: the whole patch respawns on the RIGHT of the mushroom
  // sign board (board spans x 796..896), never above/behind it. The
  // old spot at (876,-700) sat in the board's column north of it,
  // wedged between the solid sign and the pine row — there is no
  // passage behind the board, so that mushroom could not be picked.
  // Every spot below is east of the board with margin, stands on
  // ground Nathaniel can actually occupy (clear of pines, parents
  // and the sign), and is reachable on foot from the clearing mouth.
  const MUSHROOM_SPOTS = [
    { x: 958, y: -644 }, { x: 1062, y: -640 }, { x: 1166, y: -644 },
    { x: 1258, y: -646 }, { x: 1010, y: -670 }, { x: 1112, y: -666 },
    { x: 1214, y: -670 }, { x: 947, y: -688 }, { x: 1282, y: -690 },
  ];
  const MUSHROOM_SIGN = { x: 846, y: -624 };
  // v2.0.23: wider board on a deep-teal ground. The old board was
  // painted #8a5a2e — the exact colour of the borowik cap — so the cap
  // vanished into the background and only the pale stem showed, as if
  // collecting bare mushroom legs paid the euros; and the "×3 = €2"
  // text, centred too far right, stuck out past the board's edge.
  // Now the whole composition (mushroom + text) is measured and
  // centred inside the board, cap and stem both readable.
  const MUSHROOM_SIGN_BOARD = { x: MUSHROOM_SIGN.x - 50, y: MUSHROOM_SIGN.y - 56, w: 100, h: 54, bg: '#174a3a' };
  // v2.0.22: the sign is a hard obstacle over its WHOLE drawn board +
  // post. Nobody enters this rect from any side.
  const MUSHROOM_SIGN_SOLID = { x: MUSHROOM_SIGN_BOARD.x - 2, y: MUSHROOM_SIGN_BOARD.y - 6, w: MUSHROOM_SIGN_BOARD.w + 4, h: 90 };
  // v2.7.51: LEADERBOARD board outside the yard, on the east flank
  // of the sled hill beside the sled-run start flags (SLED_START
  // 302,-662; the board centre is 142 px east of it, so the ride
  // action and the board action never fight over the pink button).
  // Clear of the snow-bear figure (452,-542), Kamil's tree
  // (552,-640), the north pines and both forts, with open snow to
  // walk all the way around it and a standing spot in front
  // (south) of the board. Approaching shows LEADERBOARD on the
  // pink button; tapping the board works too. The window it opens
  // (game.js) carries the live stats + the credits with clickable
  // links, so ENDLESS players see the credits in the world.
  const LEADERBOARD_SIGN = { x: 438, y: -620 };
  const LEADERBOARD_BOARD = { x: LEADERBOARD_SIGN.x - 62, y: LEADERBOARD_SIGN.y - 64, w: 124, h: 58, bg: '#174a3a' };
  // the whole drawn board + both posts is a hard obstacle, exactly
  // like the mushroom sign — nobody walks through the board.
  const LEADERBOARD_SOLID = { x: LEADERBOARD_BOARD.x - 2, y: LEADERBOARD_BOARD.y - 6, w: LEADERBOARD_BOARD.w + 4, h: 96 };
  const FENCE_SOLIDS = [
    { x: -20, y: 6, w: ROAD_GAP.x0 + 20, h: 16 },         // yard north fence, west of the road gap
    { x: ROAD_GAP.x1, y: 6, w: GATE.x0 - ROAD_GAP.x1, h: 16 }, // between road gap and rink gate
    { x: GATE.x1, y: 6, w: W - GATE.x1 + 20, h: 16 },     // ...and east of gate
    // field west fence, split by the playground gap (v2.0.25)
    { x: FIELD.x - 8, y: FIELD.top, w: 16, h: PLAY_GAP_WEST.y0 - FIELD.top },
    { x: FIELD.x - 8, y: PLAY_GAP_WEST.y1, w: 16, h: FIELD.bottom - PLAY_GAP_WEST.y1 },
    { x: FIELD.right - 8, y: FIELD.top, w: 16, h: FIELD.bottom - FIELD.top }, // field east fence
    // playground fences: west split by the OPEN village gate
    // (v2.7.69: no pink button, no loading fade — Nathaniel just
    // walks through the gate on the asphalt apron, smoothly,
    // and a car can drive in the same way), north solid, south
    // with the road gate
    { x: 28, y: -786, w: 16, h: 414 },
    { x: 28, y: -228, w: 16, h: 198 },
    { x: 28, y: -794, w: 580, h: 16 },
    { x: 28, y: -38, w: ROAD_GAP.x0 - 28, h: 16 },
    { x: ROAD_GAP.x1, y: -38, w: 608 - ROAD_GAP.x1, h: 16 },
  ];
  function onIceField(x, y) {
    let inside = false;
    for (let i = 0, j = ICE_FIELD.length - 1; i < ICE_FIELD.length; j = i++) {
      const xi = ICE_FIELD[i][0], yi = ICE_FIELD[i][1];
      const xj = ICE_FIELD[j][0], yj = ICE_FIELD[j][1];
      if (((yi > y) !== (yj > y)) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // v2.0.26: bare-ice surfaces with no loose snow to scoop — the big
  // rink and the frozen pool. The pool's snowy rim (outside POOL.r)
  // still counts as snow, so scooping works right at its edge.
  function onIceSurface(x, y) {
    return onIceField(x, y) || Math.hypot(x - POOL.x, y - POOL.y) < POOL.r;
  }
  // v2.0.10: sword rests on the snow in front of the house (left of the Audi,
  // clear of pines/pool/driveway), so Nathaniel can pick it up BEFORE walking
  // into the boars on their road — not right at the door either.
  const SWORD_HOME = { x: 560, y: 712 }; // v2.0.14: west of the Audi, still in front of the house, before the boars
  const BARN_DOOR = { x: 1236, y: 492 }; // v2.7.73: wide door gap y 437..547, level with the machine
  // diagonal forest road into the top-left corner: centre, along-vector (down-right), perpendicular (up-right)
  const SQ = Math.SQRT1_2;
  const RC = { x: 300, y: 300 }, RU = { x: SQ, y: SQ }, RN = { x: SQ, y: -SQ };
  const ROAD_HALF = 55;
  // v2.0.32: the boar road is Cioci's no-go area (module-level so her
  // A* grid can use it too, not just the visit steering).
  function inBoarZone(x, y) {
    if (y < 36 || x > 660 || y > 720) return false;
    const ox = x - RC.x, oy = y - RC.y;
    const al = ox * RU.x + oy * RU.y, pe = ox * RN.x + oy * RN.y;
    if (Math.abs(pe) < 118 && al > -430 && al < 330) return true;
    return x < 250 && y < 250; // bend + road gate corner
  }
  // v2.0.32: where Cioci may walk at all — solid-free, never on the
  // rink ice, never on the boar road. Her pathfinding and her feet
  // use the exact same rule, so a planned route is always walkable.
  function ciociPassable(x, y, r) {
    return free(x, y, r) && !onIceField(x, y) && !inBoarZone(x, y);
  }
  function ciociSegmentFree(x1, y1, x2, y2, r) {
    const d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(d / 13));
    for (let i = 1; i < n; i++) { const t = i / n; if (!ciociPassable(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r)) return false; }
    return ciociPassable(x2, y2, r);
  }
  // v2.0.40: Mr Fix-It walks by Cioci's rules — solid-free (free()
  // covers buildings, fences, pen walls, trees, tables/benches,
  // hammock, stalls, props, figures, forts), never on the rink
  // ice, never on the boar road. Before, only his A* grid excluded
  // the ice: the direct-leg shortcut, the string-pull smoothing
  // and his feet all used plain free(), so a smoothed leg could
  // cut across the rink corner and he happily strolled the boar
  // road to the playground. Grid, segments and steps now share
  // this one rule, so a planned route is always walkable. The
  // playground is reached through the field's west gap instead.
  function fixitPassable(x, y, r) {
    return free(x, y, r) && !onIceField(x, y) && !inBoarZone(x, y);
  }
  function fixitSegmentFree(x1, y1, x2, y2, r) {
    const d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(d / 13));
    for (let i = 1; i < n; i++) { const t = i / n; if (!fixitPassable(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r)) return false; }
    return fixitPassable(x2, y2, r);
  }
  // v2.0.31: the gravel road/driveway has NO snow on it, exactly
  // like bare ice — scooping a snowball there is blocked (NO SNOW),
  // while a ball scooped on snow can still be thrown from the road.
  // Geometry mirrors the render 1:1: the diagonal rect, the bend +
  // gate ribbon (94 wide), and both driveway beziers (110 wide).
  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function distToPolyline(px, py, pts) {
    let best = Infinity;
    for (let i = 0; i + 1 < pts.length; i++) {
      const d = distToSegment(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      if (d < best) best = d;
    }
    return best;
  }
  const GRAVEL_BEND_PTS = (() => {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, v = 1 - u;
      pts.push([
        v * v * 238 + 2 * v * u * 158 + u * u * ROAD_GAP.cx,
        v * v * 238 + 2 * v * u * 178 + u * u * 86,
      ]);
    }
    pts.push([ROAD_GAP.cx, -92]);
    return pts;
  })();
  const GRAVEL_DRIVE_PTS = [
    [560, 560, 580, 680, 620, 770, 700, 788],
    [800, 786, 950, 690, 1160, 585, 1240, 492],
  ].map((P) => {
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const u = i / 32, v = 1 - u;
      pts.push([
        v * v * v * P[0] + 3 * v * v * u * P[2] + 3 * v * u * u * P[4] + u * u * u * P[6],
        v * v * v * P[1] + 3 * v * v * u * P[3] + 3 * v * u * u * P[5] + u * u * u * P[7],
      ]);
    }
    return pts;
  });
  function onGravelSurface(x, y) {
    const dx = x - RC.x, dy = y - RC.y;
    const along = dx * RU.x + dy * RU.y;
    const perp = dx * RN.x + dy * RN.y;
    if (along >= -150 && along <= 440 && Math.abs(perp) <= ROAD_HALF) return true;
    if (distToPolyline(x, y, GRAVEL_BEND_PTS) <= 47) return true;
    for (const pts of GRAVEL_DRIVE_PTS) {
      if (distToPolyline(x, y, pts) <= ROAD_HALF) return true;
    }
    // v2.7.66: the village road is bare asphalt — no snow to scoop
    // on it; the snowy verges and fields either side scoop fine.
    if (VIL && x < 200 && y < -170 && y > -560 && VIL.onRoad(x, y, -3)) return true;
    return false;
  }
  // v2.0.27: ONE gravel texture for the whole road. The old speckle
  // formulas ((i*97)%w, (i*53)%h) put the stones on dotted diagonal
  // stripes — on the straight diagonal they read as painted lanes,
  // nothing like the gravel at the bend / driveway. Deterministic
  // hash scatter instead: same stones, same density, every section.
  function hash01(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  const GRAVEL_COLS = ['#7a6b58', '#b5a68f', '#6d6253', '#8d7d68'];
  function gravelDot(ctx, i, seed, x, y) {
    ctx.fillStyle = GRAVEL_COLS[Math.floor(hash01(seed + i * 3.7) * GRAVEL_COLS.length)];
    ctx.beginPath(); ctx.arc(x, y, 1.5 + hash01(seed + i * 9.1) * 2.1, 0, 7); ctx.fill();
  }
  // v2.7.89: the 670 gravel stones are placed ONCE (same hash
  // formulas, identical picture) instead of ~2000 Math.sin
  // hashes per frame; the painter just culls + fills.
  // Diagonal stones live in the road's rotated frame (drawn
  // under translate/rotate), bend stones in world coords.
  const GRAVEL_DIAG = [], GRAVEL_BEND = [];
  for (let i = 0; i < 460; i++) {
    const dx = -146 + hash01(i * 1.31) * 582;
    const dy = -ROAD_HALF + 5 + hash01(i * 2.17 + 40) * (2 * ROAD_HALF - 10);
    GRAVEL_DIAG.push({
      x: dx, y: dy,
      wx: RC.x + (dx - dy) * SQ, wy: RC.y + (dx + dy) * SQ, // world pos, for culling
      c: GRAVEL_COLS[Math.floor(hash01(11 + i * 3.7) * GRAVEL_COLS.length)],
      r: 1.5 + hash01(11 + i * 9.1) * 2.1,
    });
  }
  for (let i = 0; i < 210; i++) {
    const u = hash01(i * 1.73 + 7);
    let gx, gy, tx, ty;
    if (u < 0.55) { // quadratic bend 238,238 -> ctrl 158,178 -> 170,86
      const q = u / 0.55, v = 1 - q;
      gx = v * v * 238 + 2 * v * q * 158 + q * q * ROAD_GAP.cx;
      gy = v * v * 238 + 2 * v * q * 178 + q * q * 86;
      tx = 2 * v * (158 - 238) + 2 * q * (ROAD_GAP.cx - 158);
      ty = 2 * v * (178 - 238) + 2 * q * (86 - 178);
    } else { gx = ROAD_GAP.cx; gy = 86 - ((u - 0.55) / 0.45) * 172; tx = 0; ty = -1; }
    const tl = Math.hypot(tx, ty) || 1, off = (hash01(i * 2.93 + 21) - 0.5) * 76;
    GRAVEL_BEND.push({
      x: gx + (-ty / tl) * off, y: gy + (tx / tl) * off,
      c: GRAVEL_COLS[Math.floor(hash01(101 + i * 3.7) * GRAVEL_COLS.length)],
      r: 1.5 + hash01(101 + i * 9.1) * 2.1,
    });
  }
  const GRAVEL_DRIVE = [];
  for (const [seed, P] of [[201, [560, 560, 580, 680, 620, 770, 700, 788]],
                           [301, [800, 786, 950, 690, 1160, 585, 1240, 492]]]) {
    for (let i = 0; i < 240; i++) {
      const t = hash01(seed + i * 1.47), u = 1 - t;
      const gx = u*u*u*P[0] + 3*u*u*t*P[2] + 3*u*t*t*P[4] + t*t*t*P[6];
      const gy = u*u*u*P[1] + 3*u*u*t*P[3] + 3*u*t*t*P[5] + t*t*t*P[7];
      const tx = 3*u*u*(P[2]-P[0]) + 6*u*t*(P[4]-P[2]) + 3*t*t*(P[6]-P[4]);
      const ty = 3*u*u*(P[3]-P[1]) + 6*u*t*(P[5]-P[3]) + 3*t*t*(P[7]-P[5]);
      const tl = Math.hypot(tx, ty) || 1, off = (hash01(seed + i * 2.61) - 0.5) * 88;
      GRAVEL_DRIVE.push({
        x: gx + (-ty / tl) * off, y: gy + (tx / tl) * off,
        c: GRAVEL_COLS[Math.floor(hash01(seed + i * 3.7) * GRAVEL_COLS.length)],
        r: 1.5 + hash01(seed + i * 9.1) * 2.1,
      });
    }
  }
  function drawGravelDots(ctx, dots, vis) {
    for (const d of dots) {
      if (vis && !vis(d.wx != null ? d.wx : d.x, d.wy != null ? d.wy : d.y, 24)) continue;
      ctx.fillStyle = d.c;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill();
    }
  }
  const PINES = [];
  let pi = 0;
  for (let tA = -380; tA <= 330; tA += 46, pi++) for (const side of [-1, 1]) {
    const zig = (pi & 1) * 8;
    const off = side > 0 ? ROAD_HALF + 42 + zig : -(ROAD_HALF + 62 + zig); // lower-left row pushed out: foliage is drawn upward
    const px = RC.x + RU.x * tA + RN.x * off, py = RC.y + RU.y * tA + RN.y * off;
    if (px > 34 && px < 600 && py > 62 && py < 640) PINES.push({ x: px, y: py });
  }
    for (let vy = 70, k = 0; vy <= 500; vy += 52, k++) PINES.push({ x: 660 + (k & 1) * 18, y: vy }); // v2.0.7: pines from the top edge (no vertical road)
  PINES.sort((a, b) => a.y - b.y);
  // v2.7.89: pines hiding under a Kamil tree, resolved once
  // (was KAMILS.some() per pine per frame)
  const KAMIL_TREE_PTS = new Set(PINES
    .filter((pn) => KAMILS.some((km) => km.kind === 'tree' &&
      Math.abs(km.x - pn.x) < 6 && Math.abs(km.y - pn.y) < 6))
    .map((pn) => pn.x + ',' + pn.y));
  // v2.0.22: pine buckets for fast free() probes from animal steering
  function pineBuckets(list) {
    const map = new Map();
    for (const pn of list) {
      const k = Math.floor(pn.x / 90) + Math.floor(pn.y / 90) * 100;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(pn);
    }
    return map;
  }
  const PINE_GRID = pineBuckets(PINES);
  const FOREST_GRID = pineBuckets(FOREST_PINES);
  const PLAY_GRID = pineBuckets(PLAY_PINES); // v2.0.25
  function pineHit(grid, x, y, r) {
    const gx = Math.floor(x / 90), gy = Math.floor(y / 90), rr = PINE_R + r;
    for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
      const cell = grid.get(i + j * 100);
      if (!cell) continue;
      for (const pn of cell) {
        const dx = x - pn.x;
        if (dx > rr || dx < -rr) continue;
        const dy = y - (pn.y + 4);
        if (dx * dx + dy * dy < rr * rr) return true;
      }
    }
    return false;
  }

  function circRect(cx, cy, r, s) {
    if (cx < s.x - r || cx > s.x + s.w + r || cy < s.y - r || cy > s.y + s.h + r) return false; // v2.0.22 quick reject
    const nx = Math.max(s.x, Math.min(cx, s.x + s.w)), ny = Math.max(s.y, Math.min(cy, s.y + s.h));
    const ex = cx - nx, ey = cy - ny;
    return ex * ex + ey * ey < r * r;
  }
  // v2.0.8: pines are solid trees, not a carpet — trunk/foliage circle blocks
  // Nathaniel and the boars alike (everyone who can enter the yard uses free()).
  const PINE_R = 15;
  function free(x, y, r, allowPool, ignoreMachine) {
    // v2.0.21: the world is the yard (0..W, 0..H) plus the public field
    // north of the fence; the only way between them is the gate behind
    // the snowmen (FENCE_SOLIDS blocks every other crossing).
    const inYard = x >= 20 + r && y >= 20 + r && x <= W - 20 - r && y <= H - 20 - r;
    const inField = x >= FIELD.x + 14 + r && x <= FIELD.right - 14 - r &&
      y >= FIELD.top + 16 + r && y <= 46;
    // v2.0.25: snow playground west of the field + the corridor strip
    // between its south fence and the yard's north fence (road gate).
    const inPlay = x >= 40 + r && x <= 642 && y >= -772 + r && y <= 46;
    // v2.0.29: the coop annex east of the barn (walls in RECT_SOLIDS
    // keep everyone in; the only way in/out is the barn passage)
    const inCoop = x >= BARN.x && x <= COOP.x + COOP.w - 6 - r &&
      y >= COOP.y + 8 + r && y <= COOP.y + COOP.h - 8 - r;
    // v2.7.73: the barn stretched north past the yard's east
    // bound — its interior is walkable ground in its own right
    // (the walls in RECT_SOLIDS still block everywhere but the
    // wide west door and the coop passage)
    const inBarn = x >= BARN.x - 24 && x <= BARN.x + BARN.w &&
      y >= BARN.y && y <= BARN.y + BARN.h;
    // v2.7.67: the village, its own scene west of the playground
    // fence — road, snowy verges, fields between the houses,
    // yards, churchyard. In/out only through the scene gate
    // (pink button), never by walking through the fence.
    const inVillage = !!VIL && x >= VIL.AREA.x + 16 + r && x <= 48 - r &&
      y >= VIL.AREA.y + 16 + r && y <= VIL.AREA.y + VIL.AREA.h - 10 - r;
    // v2.7.70: the gate corridor. inPlay starts at x>=55 and
    // inVillage ends at x<=33 (body radius 15), so the strip
    // between them belonged to NO region and free() refused
    // every step into it — an invisible wall across the open
    // gate, exactly as reported ("ściana bez przycisku"). The
    // asphalt lane through the fence gap is walkable ground in
    // its own right; the fence solids still block everywhere
    // except the gap itself.
    const inGateLane = !!VIL && x >= -90 && x <= 150 && y >= -384 && y <= -216;
    if (!inYard && !inField && !inPlay && !inCoop && !inBarn && !inVillage && !inGateLane) return false;
    // v2.7.75: the unhitched candy machine's core blocks everyone
    // (its own footprint probes pass ignoreMachine — a cart never
    // collides with itself).
    if (!ignoreMachine && machineCoreHit(x, y, r)) return false;
    if (y < 42 && x > -60) for (const s of FENCE_SOLIDS) if (circRect(x, y, r, s)) return false;
    if (VIL && x < 90 && y < -10) { // village solids, area-guarded
      for (const s of VIL.SOLIDS) if (circRect(x, y, r, s)) return false;
      for (const pr of VIL.PROPS) {
        if (VIL_DESTROYED[pr.id]) continue; // smashed forever: rubble only
        const dx = x - pr.x; if (dx > 70 || dx < -70) continue;
        const dy = y - pr.y; if (dy > 70 || dy < -70) continue;
        const prr = (VIL.PROP_R[pr.kind] || 18) + r;
        if (dx * dx + dy * dy < prr * prr) return false;
      }
      for (const cs of VIL_CAR_SOLIDS) {
        const dx = x - cs.x; if (dx > 80 || dx < -80) continue;
        const dy = y - cs.y; if (dy > 80 || dy < -80) continue;
        // oriented box: project into the car's frame
        const ca = Math.cos(-cs.ang), sa = Math.sin(-cs.ang);
        const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
        if (Math.abs(lx) < 40 + r && Math.abs(ly) < 16 + r) return false; // v2.7.67 slim core: always room to pass
      }
    }
    if (y < 0 && x > 560) { // field-only obstacles (stalls/parents live x>=668)
      for (const s of STALLS) if (circRect(x, y, r, s)) return false;
      for (const par of PARENTS) {
        const dx = x - par.x, dy = y - par.y, rr = 15 + r;
        if (dx * dx + dy * dy < rr * rr) return false;
      }
    }
    if (y < -590 && x > 560 && pineHit(FOREST_GRID, x, y, r)) return false;
    if (y < -540 && x > 700 && circRect(x, y, r, MUSHROOM_SIGN_SOLID)) return false; // v2.0.22: whole sign board + post
    if (y < -540 && x > 320 && x < 560 && circRect(x, y, r, LEADERBOARD_SOLID)) return false; // v2.7.51: leaderboard board + posts
    // v2.0.18: the frozen pool is solid for boars/dogs, but Nathaniel can
    // hop on and slide (allowPool) — the rim is not a wall for him.
    if (!allowPool && Math.abs(x - POOL.x) < 130 && Math.abs(y - POOL.y) < 130) {
      const dx = x - POOL.x, dy = y - POOL.y, rr = POOL.r + r;
      if (dx * dx + dy * dy < rr * rr) return false;
    }
    if (x > 230) for (const s of SOLIDS) if (s.kind !== 'pen' && circRect(x, y, r, s)) return false;
    // v2.0.23: pen fences — walls + name board always solid, the gate
    // panel only while shut, so an open gate is a real passage.
    if (y < 290 && x > 650) for (const g of PEN_GATES) {
      const s = g.pen;
      if (x <= s.x - 34 || x >= s.x + s.w + 34 || y <= s.y - 34 || y >= s.y + s.h + 34) continue;
      for (const w of g.walls) if (circRect(x, y, r, w)) return false;
      if (!g.open && circRect(x, y, r, g.panel)) return false;
      if (circRect(x, y, r, g.board)) return false;
    }
    if (x > 610 && x < 850 && y > 720 && y < 890)
      for (const s of PORCH_RAILS) if (circRect(x, y, r, s)) return false; // v2.0.15: porch walls block everyone
    if (x > 900) for (const s of RECT_SOLIDS) if (circRect(x, y, r, s)) return false; // v2.0.16: barn/shed walls, hammock, bench, logs
    if (x > 860 && x < 1210 && y > 740 && y < 860)
      for (const c of CIRCLE_SOLIDS) {
        const dx = x - c.x, dy = y - c.y, rr = c.r + r;
        if (dx * dx + dy * dy < rr * rr) return false;
      }
    if (x > 30) for (const pr of PROPS) { // v2.0.25: barn/shed/playground props, quick-rejected
      if (!pr.alive) continue;
      const dx = x - pr.x; if (dx > 64 || dx < -64) continue;
      const dy = y - pr.y; if (dy > 64 || dy < -64) continue;
      const rr = pr.r + r;
      if (dx * dx + dy * dy < rr * rr) return false;
    }
    if (y < 260 && x > 20) for (const sf of SNOW_FIGURES) { // v2.0.19 + v2.0.25 playground figures
      if (!sf.alive) continue;
      const dx = x - sf.x; if (dx > 64 || dx < -64) continue;
      const dy = y - sf.y; if (dy > 64 || dy < -64) continue;
      const rr = sf.r + r;
      if (dx * dx + dy * dy < rr * rr) return false;
    }
    // v2.0.25: snow forts + playground pines are solid for everyone
    if (x < 640 && y < 0) {
      for (const f of FORTS) if (f.hp > 0 && circRect(x, y, r, f)) return false;
      if (pineHit(PLAY_GRID, x, y, r)) return false;
    }
    // v2.0.43: rink lamps collide only at the small base point at
    // the bottom of the post — Nathaniel, his sled (footprint
    // samples call free() too) and everyone else can pass close
    // behind or in front of a lamp, never through its foot.
    if (y < -120 && y > -620 && x > 620 && x < 1480) {
      for (const lp of RINK_LAMPS) {
        const dx = x - lp.x; if (dx > 30 || dx < -30) continue;
        const dy = y - lp.y; if (dy > 30 || dy < -30) continue;
        if (dx * dx + dy * dy < (LAMP_R + r) * (LAMP_R + r)) return false;
      }
    }
    // v2.0.25: yard tables/benches block dogs/boars/kids, but
    // Nathaniel (allowPool path) climbs over them.
    if (!allowPool && x > 800 && x < 1300 && y > 320 && y < 720) {
      for (const tb of YARD_TABLES) {
        const dx = x - tb.x, dy = y - tb.y, rr = tb.r + r;
        if (dx * dx + dy * dy < rr * rr) return false;
      }
      for (const bn of YARD_BENCHES) if (circRect(x, y, r, bn)) return false;
    }
    if (x > -10 && x < 730 && y < 690 && pineHit(PINE_GRID, x, y, r)) return false; // pines live west/north only
    // v2.0.43: Kamil decorations are solid like the trees/snowmen
    // they imitate, found or not (ordinary decoration afterwards).
    if (x > 60) for (const km of KAMILS) {
      const dx = x - km.x; if (dx > 44 || dx < -44) continue;
      const dy = y - km.y; if (dy > 44 || dy < -44) continue;
      if (dx * dx + dy * dy < (km.r + r) * (km.r + r)) return false;
    }
    // v2.7.49: Kamil the game admin is a person, not a carpet —
    // solid wherever he currently stands (reveal spot / home square).
    if (ADMIN_SOLID.active) {
      const dx = x - ADMIN_SOLID.x, dy = y - ADMIN_SOLID.y;
      if (dx * dx + dy * dy < (ADMIN_SOLID.r + r) * (ADMIN_SOLID.r + r)) return false;
    }
    return true;
  }
  function move(o, dx, dy, r, allowPool) {
    // v2.7.68: already inside a solid's margin at FULL body radius
    // (e.g. a car braked to a stop with its bumper inside
    // Nathaniel's circle) — always let the body walk out, in any
    // direction, never wedge it inside the obstacle forever. The
    // old check used r=0, so a body 44 px from a car centre (box
    // half-length 40 + radius 15 = 55) counted as "free" yet every
    // step at full radius was refused: total wedge in front of
    // the car, exactly as reported.
    if (!free(o.x, o.y, r, allowPool)) { o.x += dx; o.y += dy; return; }
    if (free(o.x + dx, o.y + dy, r, allowPool)) { o.x += dx; o.y += dy; return; }
    let moved = false;
    if (dx && free(o.x + dx, o.y, r, allowPool)) { o.x += dx; moved = true; }
    if (dy && free(o.x, o.y + dy, r, allowPool)) { o.y += dy; moved = true; }
    if (moved) return;
    // v2.7.68: corner slide — pushing along a face (the car's
    // front bumper, a wall end) used to catch on the sharp
    // oriented-box corner and stop dead. Try the same step
    // rotated either way, smallest turn first; the destination
    // must still be fully free, so nothing tunnels or squeezes
    // through a gap, the body just slips around the corner.
    const step = Math.hypot(dx, dy);
    if (!step) return;
    const base = Math.atan2(dy, dx);
    for (const turn of [0.55, -0.55, 1.05, -1.05, 1.57, -1.57]) {
      const nx = Math.cos(base + turn) * step, ny = Math.sin(base + turn) * step;
      if (free(o.x + nx, o.y + ny, r, allowPool)) { o.x += nx; o.y += ny; return; }
    }
  }
  function dirOf(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return Math.abs(c) > Math.abs(s) ? (c > 0 ? 'right' : 'left') : (s > 0 ? 'down' : 'up');
  }

  // v2.0.22: natural animal steering (Kajtek/Shrek + boars). Animals used
  // to run in a straight line at their goal and axis-slide along trees,
  // fences and buildings (free dogs even teleported out when wedged),
  // while boars snapped their velocity AND sprite to a brand-new
  // direction every frame — right-left-up-down in a millisecond. Now
  // every animal carries a heading (ang) and a current speed (curSp)
  // with inertia: the heading may only turn at a limited rate, speed
  // accelerates/brakes smoothly, and whisker probes ahead pick a clear
  // line around obstacles early, sticking to the side first chosen
  // (avoidSide hysteresis) so nobody zigzags around a pine. Movement is
  // only ever into a free spot, so nothing enters a tree/building/fence.
  const TAU = Math.PI * 2;
  function wrapAng(a) { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; }
  function turnToward(cur, target, maxStep) {
    const d = wrapAng(target - cur);
    return cur + Math.max(-maxStep, Math.min(maxStep, d));
  }
  // How far along ang the body (radius r) can go before hitting something.
  function clearDist(x, y, ang, maxDist, r, freeFn) {
    const cx = Math.cos(ang), cy = Math.sin(ang);
    for (let d = 12; d <= maxDist; d += 10) if (!freeFn(x + cx * d, y + cy * d, r)) return d - 10;
    return maxDist;
  }
  function segmentFree(x1, y1, x2, y2, r) {
    const d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(d / 13));
    for (let i = 1; i < n; i++) { const t = i / n; if (!free(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r)) return false; }
    return free(x2, y2, r);
  }
  const STEER_OFFSETS = [0, 0.34, -0.34, 0.68, -0.68, 1.05, -1.05, 1.5, -1.5, 2.1, -2.1, Math.PI];
  // v2.0.22: tangent slide — when the forward step is blocked by a
  // trunk/wall the body is grazing, take a small step rotated around
  // the obstacle (the side closer to the desired direction first)
  // instead of grinding to a halt on the tangent point.
  function slideStep(ent, desiredAng, step, sdt, r, freeFn, turnRate) {
    const esc = Math.max(step * 0.7, 18 * sdt);
    const side = wrapAng(desiredAng - ent.ang) >= 0 ? 1 : -1;
    for (const off of [0.55, -0.55, 1.1, -1.1]) {
      const a = ent.ang + off * side;
      const ex = ent.x + Math.cos(a) * esc, ey = ent.y + Math.sin(a) * esc;
      if (freeFn(ex, ey, r)) {
        ent.x = ex; ent.y = ey;
        ent.ang = wrapAng(turnToward(ent.ang, a, turnRate * 0.6 * sdt));
        ent.curSp = Math.max(ent.curSp, 18);
        return true;
      }
    }
    return false;
  }
  // Steer ent toward desiredAng at up to targetSpeed for dt seconds.
  // freeFn(x, y, r) says whether the body fits there. Returns px moved.
  function steer(ent, desiredAng, targetSpeed, dt, r, freeFn, opts) {
    opts = opts || {};
    if (ent.ang == null) ent.ang = desiredAng;
    if (ent.curSp == null) ent.curSp = 0;
    if (ent.escapeT > 0) { ent.escapeT -= dt; desiredAng = ent.escapeAng; }
    const turnRate = opts.turn || 2.6, accel = opts.accel || 560;
    const look = opts.look || Math.max(54, Math.min(110, 42 + targetSpeed * 0.3));
    if (ent.avoidT > 0) { ent.avoidT -= dt; if (ent.avoidT <= 0) ent.avoidSide = 0; }
    const steps = Math.max(1, Math.ceil(dt / 0.02)), sdt = dt / steps;
    let moved = 0;
    for (let s = 0; s < steps; s++) {
      // Pick the clearest line near the desired one. Cost: deviation from
      // desired + how hard the body must turn + blocked whisker, with a
      // bonus for keeping the side already chosen around an obstacle.
      let bestAng = desiredAng, bestScore = 1e9, bestOff = 0;
      const desiredClear = clearDist(ent.x, ent.y, desiredAng, look, r, freeFn) >= look;
      const offsets = desiredClear ? STEER_OFFSETS.slice(0, 3) : STEER_OFFSETS;
      for (const off of offsets) {
        const a = desiredAng + off;
        const clear = clearDist(ent.x, ent.y, a, look, r, freeFn);
        let score = Math.abs(off) * 1.15 + Math.abs(wrapAng(a - ent.ang)) * 0.34;
        if (clear < look) score += (1 - clear / look) * 3.4;
        if (clear < 24) score += 2.2;
        if (ent.avoidSide && Math.abs(off) > 0.1) score += Math.sign(off) === ent.avoidSide ? -0.18 : 0.2;
        if (score < bestScore) { bestScore = score; bestAng = a; bestOff = off; }
      }
      if (Math.abs(bestOff) > 0.2) { ent.avoidSide = Math.sign(bestOff); ent.avoidT = 0.9; }
      const clearAhead = clearDist(ent.x, ent.y, ent.ang, look, r, freeFn);
      ent.ang = wrapAng(turnToward(ent.ang, bestAng, turnRate * sdt));
      // Brake for what is ahead and while still pivoting onto the new
      // line — a dog/boar slows into a turn instead of strafing sideways.
      let speedScale = clearAhead < look ? Math.max(0.3, Math.min(1, clearAhead / look)) : 1;
      const mis = Math.abs(wrapAng(bestAng - ent.ang));
      if (mis > 0.9) speedScale *= Math.max(0.32, 1 - (mis - 0.9) * 0.55);
      const want = targetSpeed * speedScale, dv = want - ent.curSp;
      const maxDv = (dv > 0 ? accel : accel * 1.35) * sdt;
      ent.curSp += Math.max(-maxDv, Math.min(maxDv, dv));
      if (targetSpeed === 0 && ent.curSp < 0.5) ent.curSp = 0;
      const step = ent.curSp * sdt;
      if (step > 0.001) {
        const cx = Math.cos(ent.ang), cy = Math.sin(ent.ang);
        if (!freeFn(ent.x, ent.y, r)) { ent.x += cx * step; ent.y += cy * step; moved += step; ent.blockT = 0; } // escape a solid margin
        else if (freeFn(ent.x + cx * step, ent.y + cy * step, r)) { ent.x += cx * step; ent.y += cy * step; moved += step; ent.blockT = 0; }
        else if (freeFn(ent.x + cx * step * 0.45, ent.y + cy * step * 0.45, r)) {
          ent.x += cx * step * 0.45; ent.y += cy * step * 0.45; moved += step * 0.45; ent.blockT = 0;
        } else if (slideStep(ent, desiredAng, step, sdt, r, freeFn, turnRate)) {
          moved += Math.max(step * 0.7, 18 * sdt); ent.blockT = 0;
        } else {
          ent.curSp *= 0.35; // nose against something: stop, keep turning — never push through
          ent.blockT = (ent.blockT || 0) + sdt;
          if (ent.blockT > 0.3) {
            // Wedged in a pocket (e.g. between two pines): squeeze out
            // toward the clearest direction in a full circle scan.
            // Small real steps only — still no teleporting.
            let bestA = null, bestClear = -1;
            for (let k = 0; k < 32; k++) {
              const a = k / 32 * TAU;
              // the pocket can be tighter than the whisker sample step:
              // only directions the body can actually squeeze into count
              if (!freeFn(ent.x + Math.cos(a) * 2.5, ent.y + Math.sin(a) * 2.5, r)) continue;
              const c = clearDist(ent.x, ent.y, a, 64, r, freeFn);
              if (c > bestClear) { bestClear = c; bestA = a; }
            }
            if (bestA != null) {
              ent.escapeAng = bestA; ent.escapeT = 0.8; ent.blockT = 0;
              ent.ang = wrapAng(turnToward(ent.ang, bestA, turnRate * 2.2 * sdt));
              const esc = Math.max(step, 30 * sdt);
              const ex = ent.x + Math.cos(bestA) * esc, ey = ent.y + Math.sin(bestA) * esc;
              if (freeFn(ex, ey, r)) { ent.x = ex; ent.y = ey; moved += esc; ent.curSp = Math.max(ent.curSp, 30); }
            }
          }
        }
      }
    }
    ent.moving = moved > 0.04;
    ent.vx = Math.cos(ent.ang) * ent.curSp;
    ent.vy = Math.sin(ent.ang) * ent.curSp;
    return moved;
  }
  // Sprite direction from the (smooth) heading, with a diagonal dead
  // zone + a short hold, so the 4-way sprite never flickers
  // right-up-right-up while the animal runs a diagonal.
  function faceHeading(ent, dt, hold) {
    if (ent.ang == null) return;
    const cand = dirOf(ent.ang);
    if (cand === ent.dir) { ent.dirPend = null; ent.dirPendT = 0; return; }
    const c = Math.abs(Math.cos(ent.ang)), s = Math.abs(Math.sin(ent.ang));
    const dominant = (cand === 'left' || cand === 'right') ? c > s * 1.42 : s > c * 1.42;
    if (!dominant) { ent.dirPend = null; ent.dirPendT = 0; return; }
    if (ent.dirPend !== cand) { ent.dirPend = cand; ent.dirPendT = 0; return; }
    ent.dirPendT = (ent.dirPendT || 0) + dt;
    if (ent.dirPendT >= (hold == null ? 0.16 : hold)) { ent.dir = cand; ent.dirPend = null; ent.dirPendT = 0; }
  }

  // v2.0.22: route planning for a released dog — A* over a coarse grid
  // of the yard (pens, house, barn/shed, Audi, pool, pines, snowmen,
  // stalls/fences are all solid in free()), string-pulled into long
  // clear legs. The dog then pure-pursuits the route with steer(), so
  // it arcs around buildings and trees instead of butting into them.
  const GRID = { x0: 24, y0: 48, cell: 22, cols: 67, rows: 47 };
  let gridCache = null;
  function walkGrid(r) {
    const key = r + '|' + PROPS.map((p) => (p.alive ? 1 : 0)).join('') +
      SNOW_FIGURES.map((p) => (p.alive ? 1 : 0)).join('') +
      PEN_GATES.map((g) => (g.open ? 1 : 0)).join('') +
      FORTS.map((f) => f.hp).join('') + machineSolidKey(); // v2.0.23 gates / v2.0.25 forts / v2.7.75 machine core
    if (gridCache && gridCache.key === key) return gridCache.walk;
    const walk = new Uint8Array(GRID.cols * GRID.rows);
    for (let j = 0; j < GRID.rows; j++) for (let i = 0; i < GRID.cols; i++) {
      walk[j * GRID.cols + i] = free(GRID.x0 + i * GRID.cell, GRID.y0 + j * GRID.cell, r + 5) ? 1 : 0;
    }
    gridCache = { key, walk };
    return walk;
  }
  // v2.0.32: Cioci's own walk grid spans the WHOLE world (yard +
  // field + playground + corridor), with her rules baked in: no rink
  // ice, no boar road. Before, A* only covered the yard and she
  // steered blind at hand-placed waypoints everywhere else — she
  // looped forever along the ice edge, at the road gate and by the
  // barn, and never got home after saying she was cold.
  // v2.7.79: cols 185 -> 212. The village extension shifted x0
  // west but never widened the grid, so it ended at x=876 — the
  // snowmen gate (x 1066..1154), her ONLY way around the boar
  // road, was outside her own map. A* returned null from the
  // playground/village, she steered straight at home and wedged
  // on the fences by the boar forest, never getting back.
  const CIOCI_GRID = { x0: -3540, y0: -772, cell: 24, cols: 212, rows: 79 }; // spans village + field + yard
  let ciociGridCache = null;
  function ciociWalkGrid(r) {
    const key = r + '|' + PROPS.map((p) => (p.alive ? 1 : 0)).join('') +
      SNOW_FIGURES.map((p) => (p.alive ? 1 : 0)).join('') +
      PEN_GATES.map((g) => (g.open ? 1 : 0)).join('') +
      FORTS.map((f) => f.hp).join('') + machineSolidKey(); // v2.7.75 machine core
    if (ciociGridCache && ciociGridCache.key === key) return ciociGridCache.walk;
    const walk = new Uint8Array(CIOCI_GRID.cols * CIOCI_GRID.rows);
    for (let j = 0; j < CIOCI_GRID.rows; j++) for (let i = 0; i < CIOCI_GRID.cols; i++) {
      walk[j * CIOCI_GRID.cols + i] =
        // v2.7.79: r+2, not r+5 — the fat grid sealed the only
        // way home: the strip between the food stalls (bottom
        // y=-48) and the yard fence (y=6) south of the rink is
        // 54 px, and at r+5=21 every grid row through it was
        // blocked, so A* from the playground/village was null
        // and she wedged on the boar-forest fence. Her feet
        // still collide at her real radius in steer().
        ciociPassable(CIOCI_GRID.x0 + i * CIOCI_GRID.cell, CIOCI_GRID.y0 + j * CIOCI_GRID.cell, r + 2) ? 1 : 0;
    }
    ciociGridCache = { key, walk };
    return walk;
  }
  // v2.0.39: Mr Fix-It's own walk grid — same whole-world span as
  // Cioci's, but slimmer (r+2, not r+5: her fat grid seals the shed
  // doorway shut). v2.0.40: rink ice AND boar road off-limits
  // (fixitPassable), same as Cioci.
  const FIXIT_GRID = { x0: 24, y0: -772, cell: 8, cols: 184, rows: 234 }; // fine enough for the shed gaps
  let fixitGridCache = null;
  // v2.7.85: how much room he has at a point, as the biggest body
  // radius that still fits there. His sprite is ~38 px wide, so a
  // route planned at his slim r=11 alone hugs every hay bale and
  // reads as walking ON the obstacles. Routes now pay for tight
  // cells and prefer the middle of the gap between obstacles;
  // squeezing through a tight gap is only the wedged fallback.
  function fixitClearance(x, y) {
    for (const r of [19, 16, 13, 11, 8, 5, 2, 0])
      if (fixitPassable(x, y, r)) return r;
    return -1;
  }
  function fixitGridData(r) {
    const key = r + '|' + PROPS.map((p) => (p.alive ? 1 : 0)).join('') +
      SNOW_FIGURES.map((p) => (p.alive ? 1 : 0)).join('') +
      PEN_GATES.map((g) => (g.open ? 1 : 0)).join('') +
      FORTS.map((f) => f.hp).join('') + machineSolidKey(); // v2.7.75 machine core
    if (fixitGridCache && fixitGridCache.key === key) return fixitGridCache;
    const walk = new Uint8Array(FIXIT_GRID.cols * FIXIT_GRID.rows);
    const cost = new Float32Array(FIXIT_GRID.cols * FIXIT_GRID.rows);
    for (let j = 0; j < FIXIT_GRID.rows; j++) for (let i = 0; i < FIXIT_GRID.cols; i++) {
      const x = FIXIT_GRID.x0 + i * FIXIT_GRID.cell, y = FIXIT_GRID.y0 + j * FIXIT_GRID.cell;
      const idx = j * FIXIT_GRID.cols + i;
      if (!fixitPassable(x, y, r + 1)) continue;
      walk[idx] = 1;
      // v2.7.85 clearance price per cell: open ground is free,
      // grazing an obstacle is dear, so A* centres him between
      // obstacles and takes the wide gap over the tight one.
      cost[idx] = fixitPassable(x, y, 19) ? 0 :
        fixitPassable(x, y, 16) ? 0.4 :
        fixitPassable(x, y, 13) ? 1.6 : 4.5;
    }
    fixitGridCache = { key, walk, cost };
    return fixitGridCache;
  }
  function fixitWalkGrid(r) { return fixitGridData(r).walk; }
  function findCiociPath(sx, sy, tx, ty, r) {
    return findPath(sx, sy, tx, ty, r,
      { grid: CIOCI_GRID, walk: ciociWalkGrid(r), seg: ciociSegmentFree });
  }
  function findPath(sx, sy, tx, ty, r, opts) {
    const G = (opts && opts.grid) || GRID;
    const segFree = (opts && opts.seg) || segmentFree;
    // v2.7.85: opts.directR / opts.smoothR / opts.cost let Mr
    // Fix-It demand real clearance on the shortcut legs and pay
    // for tight cells, so he walks between obstacles, not over
    // their edges. Other callers keep the old radii and no cost.
    const directR = (opts && opts.directR != null) ? opts.directR : r + 1;
    const smoothR = (opts && opts.smoothR != null) ? opts.smoothR : r + 3;
    const cellCost = (opts && opts.cost) || null;
    if (segFree(sx, sy, tx, ty, directR)) return [{ x: sx, y: sy }, { x: tx, y: ty }];
    const walk = (opts && opts.walk) || walkGrid(r), cols = G.cols, rows = G.rows;
    const nearest = (x, y) => {
      const ci = Math.max(0, Math.min(cols - 1, Math.round((x - G.x0) / G.cell)));
      const cj = Math.max(0, Math.min(rows - 1, Math.round((y - G.y0) / G.cell)));
      let best = -1, bd = 1e18;
      for (let rad = 0; rad <= 9; rad++) {
        for (let j = cj - rad; j <= cj + rad; j++) for (let i = ci - rad; i <= ci + rad; i++) {
          if (i < 0 || j < 0 || i >= cols || j >= rows || !walk[j * cols + i]) continue;
          const d = (G.x0 + i * G.cell - x) ** 2 + (G.y0 + j * G.cell - y) ** 2;
          if (d < bd) { bd = d; best = j * cols + i; }
        }
        if (best >= 0) return best;
      }
      return -1;
    };
    const start = nearest(sx, sy), goal = nearest(tx, ty);
    if (start < 0 || goal < 0) return null;
    const gi = goal % cols, gj = (goal / cols) | 0;
    const gScore = new Float32Array(cols * rows).fill(Infinity);
    const came = new Int32Array(cols * rows).fill(-1);
    const closed = new Uint8Array(cols * rows);
    const heapF = [], heapI = [];
    const push = (f, idx) => {
      heapF.push(f); heapI.push(idx);
      let c = heapF.length - 1;
      while (c > 0) { const par = (c - 1) >> 1; if (heapF[par] <= heapF[c]) break;
        [heapF[par], heapF[c]] = [heapF[c], heapF[par]]; [heapI[par], heapI[c]] = [heapI[c], heapI[par]]; c = par; }
    };
    const pop = () => {
      const top = heapI[0], lf = heapF.pop(), li = heapI.pop();
      if (heapF.length) {
        heapF[0] = lf; heapI[0] = li;
        let c = 0;
        for (;;) { const l = c * 2 + 1, rr = l + 1; let m = c;
          if (l < heapF.length && heapF[l] < heapF[m]) m = l;
          if (rr < heapF.length && heapF[rr] < heapF[m]) m = rr;
          if (m === c) break;
          [heapF[m], heapF[c]] = [heapF[c], heapF[m]]; [heapI[m], heapI[c]] = [heapI[c], heapI[m]]; c = m; }
      }
      return top;
    };
    gScore[start] = 0;
    push(Math.hypot(gi - (start % cols), gj - ((start / cols) | 0)), start);
    let found = false;
    while (heapF.length) {
      const cur = pop();
      if (closed[cur]) continue;
      closed[cur] = 1;
      if (cur === goal) { found = true; break; }
      const ci = cur % cols, cj = (cur / cols) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = ci + di, nj = cj + dj;
        if (ni < 0 || nj < 0 || ni >= cols || nj >= rows || !walk[nj * cols + ni]) continue;
        // no corner cutting (Mr Fix-It may: his grid otherwise
        // seals the shed/barn doorways shut, and his smoothed
        // legs are still segment-checked before he walks them)
        if (di && dj && !(opts && opts.cornerCut) && (!walk[cj * cols + ni] || !walk[nj * cols + ci])) continue;
        const nIdx = nj * cols + ni;
        const ng = gScore[cur] + (di && dj ? 1.414 : 1) *
          (cellCost ? 1 + cellCost[nIdx] : 1); // v2.7.85 tight cells cost more
        if (ng < gScore[nIdx]) {
          gScore[nIdx] = ng; came[nIdx] = cur;
          push(ng + Math.hypot(gi - ni, gj - nj), nIdx);
        }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let cur = goal; cur >= 0; cur = came[cur]) cells.push(cur);
    cells.reverse();
    const pts = [{ x: sx, y: sy }];
    for (const idx of cells) pts.push({ x: G.x0 + (idx % cols) * G.cell, y: G.y0 + ((idx / cols) | 0) * G.cell });
    pts.push({ x: tx, y: ty });
    // String-pull: keep only the furthest waypoint visible in a clear line.
    const smooth = [pts[0]];
    let i = 0;
    while (i < pts.length - 1) {
      // v2.0.32: cap the lookahead so a world-spanning Cioci route
      // stays cheap to plan on a phone (legs are still long).
      let j = Math.min(pts.length - 1, i + 28);
      while (j > i + 1 && !segFree(pts[i].x, pts[i].y, pts[j].x, pts[j].y, smoothR)) j--;
      smooth.push(pts[j]);
      i = j;
    }
    return smooth;
  }
  // Pure-pursuit target: the point `look` px ahead of the dog's
  // projection onto its route — chasing it rounds every corner in an arc.
  function pursuitPoint(path, x, y, look) {
    let bestD = 1e18, seg = 0, t = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const ax = path[i].x, ay = path[i].y, bx = path[i + 1].x, by = path[i + 1].y;
      const abx = bx - ax, aby = by - ay, len2 = abx * abx + aby * aby || 1;
      const tt = Math.max(0, Math.min(1, ((x - ax) * abx + (y - ay) * aby) / len2));
      const d = (x - (ax + abx * tt)) ** 2 + (y - (ay + aby * tt)) ** 2;
      if (d < bestD) { bestD = d; seg = i; t = tt; }
    }
    let px = path[seg].x + (path[seg + 1].x - path[seg].x) * t;
    let py = path[seg].y + (path[seg + 1].y - path[seg].y) * t;
    let remain = look;
    for (let i = seg; i < path.length - 1; i++) {
      const bx = path[i + 1].x, by = path[i + 1].y;
      const d = Math.hypot(bx - px, by - py);
      if (d >= remain) { const k = d > 0 ? remain / d : 0; return { x: px + (bx - px) * k, y: py + (by - py) * k }; }
      remain -= d; px = bx; py = by;
    }
    return path[path.length - 1];
  }

  // v2.0.8: two clotheslines at a clear diagonal (not level), each with its
  // own set of clothes — different shapes, colours and order per line.
  const CLOTHESLINES = [ // v2.0.14: module-level so the sword can cut the laundry
    { x1: 116, y1: 888, x2: 436, y2: 950, items: [ // slopes DOWN to the right
      { kind: 'shirt', c: '#d9383a', w: 30, h: 30 },
      { kind: 'pants', c: '#2e5fa3', w: 24, h: 38 },
      { kind: 'towel', c: '#ffffff', c2: '#36c5f0', w: 34, h: 26 },
      { kind: 'dress', c: '#ff7ab8', w: 28, h: 40 },
      { kind: 'socks', c: '#ffb300', w: 18, h: 16 },
      { kind: 'shirt', c: '#27ae60', w: 28, h: 28 },
    ] },
    { x1: 116, y1: 1020, x2: 436, y2: 982, items: [ // slopes UP to the right
      { kind: 'sheet', c: '#fdf6e3', c2: '#e8b4d8', w: 44, h: 34 },
      { kind: 'shirt', c: '#7d3ff2', w: 28, h: 30 },
      { kind: 'pants', c: '#37474f', w: 24, h: 36 },
      { kind: 'towel', c: '#ffe082', c2: '#d9383a', w: 32, h: 24 },
      { kind: 'dress', c: '#00a8a8', w: 28, h: 38 },
      { kind: 'socks', c: '#ffffff', w: 18, h: 15 },
    ] },
  ];

  // v2.0.14: where a laundry item hangs on its diagonal line (render + sword share this)
  function laundryItemPos(line, k) {
    const f = 0.09 + (k / (line.items.length - 1)) * 0.82;
    return {
      x: line.x1 + (line.x2 - line.x1) * f,
      y: line.y1 + (line.y2 - line.y1) * f + Math.sin(f * Math.PI) * 7,
    };
  }
  function freshLaundry() {
    return CLOTHESLINES.map((l) => ({ x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2,
      items: l.items.map((it) => ({ ...it, cut: false })) }));
  }
  // v2.0.45: plain-data clone for the full save. Functions (girl
  // after/resume callbacks, Fix-It job apply) are dropped and
  // re-derived on restore; Infinity (a downed quest boar's downT)
  // is encoded so JSON does not turn it into null.
  function clonePlain(v, seen) {
    if (v === Infinity) return { __inf: 1 };
    if (v === -Infinity) return { __inf: -1 };
    if (typeof v === 'number' && Number.isNaN(v)) return 0;
    if (!v || typeof v !== 'object') return (typeof v === 'function' || typeof v === 'undefined') ? undefined : v;
    seen = seen || new WeakMap();
    if (seen.has(v)) return undefined; // circular ref: caller re-links
    if (Array.isArray(v)) {
      const arr = []; seen.set(v, arr);
      for (const it of v) { const c = clonePlain(it, seen); arr.push(c === undefined ? null : c); }
      return arr;
    }
    const out = {}; seen.set(v, out);
    for (const k of Object.keys(v)) {
      const c = clonePlain(v[k], seen);
      if (c !== undefined) out[k] = c;
    }
    return out;
  }
  function revivePlain(v) {
    if (!v || typeof v !== 'object') return v;
    if (v.__inf === 1) return Infinity;
    if (v.__inf === -1) return -Infinity;
    if (Array.isArray(v)) return v.map(revivePlain);
    const out = {};
    for (const k of Object.keys(v)) out[k] = revivePlain(v[k]);
    return out;
  }

  class WinterYard {
    constructor(audio) {
      this.audio = audio;
      this.active = false;
      this.cam = { x: SPAWN.x, y: SPAWN.y };
      this.time = 0;
      this.onExit = null;
      this.flakes = Array.from({ length: 90 }, () => ({ x: WORLD_WEST + Math.random() * (WORLD_EAST - WORLD_WEST), y: FIELD.top + Math.random() * (H - FIELD.top), v: 24 + Math.random() * 34, r: 1 + Math.random() * 2.2, ph: Math.random() * 6.28, a: 0.35 + Math.random() * 0.5 })); // v2.0.27 rare soft snowfall outdoors
    }
    enter() {
      // v2.0.39: the yard is built ONCE per round and then kept
      // exactly as Nathaniel left it — smashed props, cut laundry,
      // open gates, dogs out, sword/traps/sled where they lie,
      // Remek, the girls and Mr Fix-It mid-job. Popping indoors and
      // back out no longer rebuilds the world. Only Nathaniel
      // himself steps out of the door again, warmed up (energy
      // back to full). A fresh round goes through resetRound().
      if (this.worldBuilt) {
        this.active = true;
        this.p = { x: SPAWN.x, y: SPAWN.y, facing: Math.PI, walk: 0, r: 15, vx: 0, vy: 0, hop: 0, fallT: 0, fallSide: 1, getupT: 0, fallGraceT: 0 };
        this.energy = 100;
        this.invuln = 0; this.swing = 0;
        this.fleeing = false; this.fleePending = false; this.fleePts = [];
        this.snowballs = []; this.snowHeld = false; this.scoopT = 0;
        this.inSnowZone = false; this.snowLineArmed = false; // v2.0.59
        this.cam.x = SPAWN.x; this.cam.y = SPAWN.y;
        this._wasVillage = false; // v2.7.69 gate crossing state
        this.say("It's snowy out here!");
        return;
      }
      this.active = true;
      this.p = { x: SPAWN.x, y: SPAWN.y, facing: Math.PI, walk: 0, r: 15, vx: 0, vy: 0, hop: 0, fallT: 0, fallSide: 1, getupT: 0, fallGraceT: 0 }; // v2.0.18 ice velocity; v2.0.20 fall state // v2.0.14: stepping out facing LEFT, the only way off the porch
      this.energy = 100;
      this.invuln = 0;
      // v2.0.41: the game remembers Nathaniel already had the
  // sword (saved state, set by game.js) — it stays in his hand
  // across going in/out and across rounds, not back on the snow.
      this.hasSword = !!this.rememberedSword;
      this.sword = { x: SWORD_HOME.x, y: SWORD_HOME.y, onGround: !this.hasSword };
      this.swing = 0;
      this.fleeing = false;
      this.fleePending = false; // v2.0.31: run home only after getting up
      this.fleePts = [];
      this.kills = 0;
      this.bubble = ''; this.bubbleT = 0;
      this.audiCd = 0; this.petVoiceCd = 0; this.petSoundCd = 0; this.camFrozen = false;
      this.trapsInBarn = 2; this.trapsCarried = 0; this.traps = [];
      for (const pr of PROPS) pr.alive = true; // v2.0.16: hay/crates back for a fresh visit
      for (const sf of SNOW_FIGURES) sf.alive = true; // v2.0.19: snow figures rebuilt for a fresh visit
      for (const f of FORTS) { f.hp = 3; f.fallT = 0; } // v2.0.25 forts rebuilt; v2.0.26 fallT = collapse anim
      this.snowballs = []; this.snowHeld = false; this.scoopT = 0; this.throwCd = 0;
      this.inSnowZone = false; this.snowLineArmed = false; // v2.0.59
      this.cioci = null; // v2.0.26 outdoor visit entity (game.js restarts it if Nathaniel pops in/out)
      // v2.0.28 boar sled quest: one defeated boar stays down, the
      // yard sled can be taken/loaded/dragged home once per round.
      this.yardSled = { x: YARD_SLED_HOME.x, y: YARD_SLED_HOME.y, ang: 0.4,
        state: this.boarQuestDone ? 'gone' : 'yard', boarId: null, trail: [] };
      this.downBoarId = null; this.boarSledDeliveries = this.boarSledDeliveries || 0;
      this.snowSlowT = 0; this.sledCd = 0; this.snowHits = 0; this.trapsReused = 0;
      for (const g of PEN_GATES) g.open = false; // v2.0.23: both pen gates shut, dogs penned
      this.propsSmashed = 0; this.snowSmashed = 0; this.secretFound = false;
      this.fx = []; this.texts = []; this.prints = []; this.iceTrails = []; this.snowChunks = []; this.onIce = false; this.wasSliding = false; this.iceCd = 0;
      this.laundry = freshLaundry(); this.fallenLaundry = []; this.laundryCut = 0;
      this.boars = Array.from({ length: 5 }, (_, i) => this._newBoar(i));
      // v2.0.21: dogs start penned; Nathaniel can let each one out at
      // its pen gate, then it roams the yard, patrols to the forest
      // road and bites boars (state: pen -> exiting -> roam/chase).
      // v2.0.22: ang/curSp = heading + speed with inertia (steer()),
      // path/pathGoal = A* route when free, avoidSide = committed side
      // around an obstacle. No detour teleports any more.
      const dogBase = { dir: 'down', walk: 0, moving: false, barkCd: 0, bubbleT: 0, wag: 0, stuckT: 0, r: 15,
        dirPend: null, dirPendT: 0, anchorX: null, anchorY: null, state: 'pen', biteCd: 0, goalT: 0, exitPts: [],
        ang: Math.PI / 2, curSp: 0, avoidSide: 0, avoidT: 0, path: null, pathGoal: null, pathT: 0,
        progT: 0, progX: null, progY: null, stuckN: 0, gateOpen: false, gatePts: null, gatePen: null,
        callT: 0, trickT: 0, orbitA: 0, callCd: 0 }; // v2.0.26 tap-to-call + tricks
      this.dogs = [
        { ...dogBase, name: 'Kajtek', pen: SOLIDS[2], x: 1380, y: 130, tx: 1380, ty: 130, pal: 'kajtek', idleT: 1 },
        { ...dogBase, name: 'Shrek',  pen: SOLIDS[3], x: 846, y: 130, tx: 846, ty: 130, pal: 'shrek', idleT: 2 },
      ];
      this.dogKills = 0;
      this.lastDogKillPraise = null; // v2.0.24 QA: last dog kill + whether the praise bubble showed
      this._goodBoyPraiseAt = -1e9; // v2.0.50: yard-time of the last spontaneous "Good boy" (40 s cooldown)
      // v2.0.21: eight kids, boys and girls, skating loops on the big
      // public rink on the field (none on the yard any more).
      const kid = (cx, cy, rx, ry, phase, speed, dir, coat, hat, scarf, skin, girl, hair) => ({
        x: cx + Math.cos(phase) * rx, y: cy + Math.sin(phase) * ry, vx: 0, vy: 0, r: 13,
        cx, cy, rx, ry, phase, speed, dir, coat, hat, scarf, skin, girl, hair,
        state: 'skate', fallT: 0, attackCd: 0, walk: Math.random() * 6, facing: 0,
        // v2.0.25: steering state — chasing kids arc around stalls,
        // fences and tables instead of walking through them
        ang: 0, curSp: 0, avoidSide: 0, avoidT: 0, giveUpT: 0,
        // v2.0.43: yard-wander after payback / snow play off the rink
        yardT: 0, tx: cx, ty: cy, goalT: 0, throwT: 2 + Math.random() * 2, afterFall: null,
        anchorX: cx, anchorY: cy, // v2.0.44: incident spot a kid mills around off the rink
      });
      this.iceKids = [
        kid(900, -430, 110, 55, 0.4, 0.62, 1, '#2e5fa3', '#f2c94c', '#d9383a', '#f2c49b', false, '#4a2c14'),
        kid(1120, -470, 130, 58, 2.6, 0.55, -1, '#ff7ab8', '#ffffff', '#36c5f0', '#f7d7b5', true, '#6e3a12'),
        kid(1240, -300, 82, 68, 4.2, 0.7, 1, '#27ae60', '#d9383a', '#f2c94c', '#c98a5e', false, '#1c1410'),
        kid(920, -262, 118, 44, 1.4, 0.66, -1, '#7d3ff2', '#36c5f0', '#ff7ab8', '#8a5a3b', true, '#120d0a'),
        kid(1052, -352, 68, 88, 5.3, 0.6, 1, '#e67e22', '#2e5fa3', '#ffffff', '#f2c49b', false, '#b3541e'),
        kid(828, -358, 54, 78, 3.1, 0.74, -1, '#00a8a8', '#ff7ab8', '#f2c94c', '#f7d7b5', true, '#e8c85a'),
        kid(1176, -206, 92, 34, 0.9, 0.8, 1, '#d9383a', '#27ae60', '#ffffff', '#c98a5e', false, '#26303a'),
        kid(1012, -538, 88, 30, 4.8, 0.72, -1, '#f2c94c', '#d9383a', '#2e5fa3', '#8a5a3b', true, '#3a2a18'),
      ];
      // v2.0.25: four kids having a snowball fight on the playground
      const pkid = (x, y, coat, hat, scarf, skin, girl, hair) => ({
        x, y, vx: 0, vy: 0, r: 13, coat, hat, scarf, skin, girl, hair,
        state: 'wander', fallT: 0, attackCd: 0, walk: Math.random() * 6, facing: 0,
        ang: Math.random() * 6.28, curSp: 0, avoidSide: 0, avoidT: 0, giveUpT: 0,
        tx: x, ty: y, goalT: Math.random() * 2, throwT: 1.5 + Math.random() * 3, play: true,
      });
      this.playKids = [
        pkid(180, -382, '#d9383a', '#36c5f0', '#f2c94c', '#f2c49b', false, '#4a2c14'),
        pkid(448, -384, '#ff7ab8', '#ffffff', '#27ae60', '#f7d7b5', true, '#6e3a12'),
        pkid(205, -196, '#2e5fa3', '#f2c94c', '#d9383a', '#c98a5e', false, '#1c1410'),
        pkid(432, -198, '#27ae60', '#ff7ab8', '#ffffff', '#8a5a3b', true, '#120d0a'),
      ];
      // v2.0.21: stall bonuses + mushroom patch state
      // v2.0.29: hens in the coop annex + egg-collecting game state.
      // Short dexterity run (30 s): eggs pop up in the nests, run to
      // them before the hens settle; every 3 eggs = €1, cap €5 (the
      // small bonus-game cap), 120 s cooldown like the mushrooms.
      const hen = (x, y, body, wing, comb) => ({
        x, y, tx: x, ty: y, ang: Math.random() * 6.28, curSp: 0,
        walk: Math.random() * 6, goalT: Math.random() * 2, peckT: Math.random() * 2,
        flapT: 0, cluckCd: Math.random() * 3, bubbleT: 0, dir: 1, body, wing, comb,
      });
      this.chickens = [
        hen(1580, 500, '#f7f2e6', '#e3d5b8', '#d9383a'),
        hen(1660, 560, '#c8642a', '#a34d1e', '#d9383a'),
        hen(1606, 590, '#f7f2e6', '#d9c9a8', '#e67e22'),
        hen(1700, 486, '#8a5a3b', '#6e452a', '#d9383a'),
        hen(1560, 566, '#e8b4d8', '#d18fb8', '#d9383a'),
        hen(1686, 606, '#f2c94c', '#d9a92e', '#c0392b'),
        hen(1628, 470, '#5a4632', '#423322', '#d9383a'),
        hen(1718, 548, '#f7f2e6', '#e3d5b8', '#27ae60'),
      ];
      this.eggCd = this.eggCd || 0; this.eggsCarried = this.eggsCarried || 0; // v2.0.29 survive popping indoors (Babci delivery + cooldown live in game.js)
      // v2.0.35: Uncle Remek in the shed + Oliwia & Lena at the
      // hopscotch court. The €2 rewards are once per ROUND, so the
      // paid flags survive popping indoors (reset in resetRound).
      this.remekPaid = !!this.remekPaid; this.hopPaid = !!this.hopPaid;
      this.remek = { x: REMEK_SPOTS[0].x, y: REMEK_SPOTS[0].y, ang: REMEK_SPOTS[0].face,
        walk: 0, state: 'work', spot: 0, workT: 13, reactT: 0, reactCd: 0, kurdeT: 0,
        bubble: '', bubbleT: 0, lastVoice: null, smashCount: 0, greeted: false,
        tapCd: 0, tapIdx: 0, ambientT: 20, clankT: 2.4, working: true };
      const girl = (id, role) => ({ id, role, x: 0, y: 0, ang: Math.PI / 2, walk: 0,
        state: 'watch', sq: 0, dir: 1, pauseT: 0.7, hopT: 0, fromX: 0, fromY: 0,
        tx: 0, ty: 0, after: null, bubble: '', bubbleT: 0, lastVoice: null,
        clapT: 0, jumpT: 0, tapCd: 0, startleT: 0, resume: null, bounce: 0 });
      const oliwia = girl('oliwia', 'hop');
      const hopStart = hopStand(HOP_SQUARES[0]); // v2.0.45 feet in the square centre
      oliwia.x = hopStart.x; oliwia.y = hopStart.y;
      oliwia.state = 'hopPause'; oliwia.ang = 0;
      const lena = girl('lena', 'watch');
      lena.x = GIRL_IDLE_WATCH.x; lena.y = GIRL_IDLE_WATCH.y; lena.ang = -Math.PI / 2;
      this.girls = [oliwia, lena];
      this.hopGame = { phase: 'idle', next: 1, introT: 0, awayT: 0, oopsCd: 0,
        resumeT: 0, stone: { x: 1012, y: 706, tx: 1012, ty: 706, t: 1, fromX: 1012, fromY: 706 } }; // v2.0.45 stone up with the court
      this.npcSwordCd = 0;
      this.speedBoostT = 0; this.warmT = 0; this.stallCd = 0; this.purchases = 0;
      this.mushrooms = []; this.mushroomActive = false; this.mushroomPicked = 0;
      this.mushroomMistakes = 0; this.mushroomCd = 0; this.mushroomWins = 0;
      this._initVillage(); // v2.7.66 villagers, dogs, deer, cars, candy machine
      // v2.0.39: Mr Fix-It starts by the driveway, toolbox in hand
      this.fixit = { id: 'fixit', x: 1180, y: 690, ang: Math.PI, walk: 0, r: 15,
        state: 'idle', idleT: 2.5, path: null, job: null, workT: 0, clankT: 0,
        bubble: '', bubbleT: 0, lastVoice: null, tapCd: 0, tapIdx: 0,
        greeted: false, remekCd: 0, voiceCd: 0, repairs: 0, patrolI: 0,
        progT: 0, progX: 1180, progY: 690, progLen: null, skip: {},
        escape: false, escapeR: null, escapeTried: false, pathEndsAtDoor: false, goal: null };
      // v2.0.43: hidden Kamils — found ones stay found across
      // rounds/reopening (ids from browser storage via game.js).
      const savedKamils = new Set(this.kamilFoundIds || this.kamilSavedIds || []);
      this.kamils = KAMILS.map((km) => ({ ...km, found: savedKamils.has(km.id), morphT: 0 }));
      this.kamilFoundIds = [...savedKamils];
      this.kamilPixelT = 0; this.kamilPixelDelayT = 0; this.kamilPixelDur = 1.15; // v2.0.44 pixelation AFTER he shows
      // v2.7.49: a save that already has all ten Kamils gets the
      // admin waiting on the front square at once; a fresh game
      // keeps him hidden until the tenth discovery.
      if (this.kamilCount() < this.kamils.length) {
        this.admin = { mode: 'hidden', x: ADMIN_HOME.x, y: ADMIN_HOME.y, bubble: '', bubbleT: 0, appearT: 0, promptDelayT: 0, promptKind: null, revealId: null };
      } else if (!this.admin || this.admin.mode === 'hidden') {
        this.admin = { mode: 'home', x: ADMIN_HOME.x, y: ADMIN_HOME.y, bubble: '', bubbleT: 0, appearT: 0, promptDelayT: 0, promptKind: null, revealId: null };
      }
      this._syncAdminSolid();
      this.worldBuilt = true; // v2.0.39: keep this world for the round
      this.cam.x = this.p.x; this.cam.y = this.p.y;
      this.say("It's snowy out here!");
    }
    // v2.0.20: Play Again — rebuild the whole yard (props, figures,
    // laundry, traps, sword, energy, kids) but stay INACTIVE: the new
    // round starts inside the house, not out here.
    resetRound() {
      this.worldBuilt = false; // v2.0.39: a new round rebuilds the yard
      this.boarQuestDone = false; this.boarSledDeliveries = 0; // v2.0.28 fresh round, fresh quest
      this.remekPaid = false; this.hopPaid = false; // v2.0.35 €2 rewards re-arm each round
      this.enter();
      this.active = false;
      this.fleeing = false;
      this.fleePts = [];
      this.bubble = '';
      this.bubbleT = 0;
      this.camFrozen = false;
      this.cam.x = SPAWN.x;
      this.cam.y = SPAWN.y;
    }
    // ---------- v2.0.45: FULL yard save / restore ----------
    // Everything that can change outdoors, as plain JSON data:
    // Nathaniel's yard position/energy, sword, sled (+boar on it),
    // traps, smashed props/snow figures/forts, cut + fallen
    // laundry, pen gates, dogs, boars, rink/playground kids, hens,
    // Remek, the hopscotch girls + game, Mr Fix-It, visiting Cioci,
    // mushrooms, eggs, Kamils, counters and cooldowns. Module-level
    // scenery state (PROPS/SNOW_FIGURES/FORTS/PEN_GATES) is saved as
    // compact arrays and re-applied on restore.
    serializeState() {
      if (!this.worldBuilt) return { worldBuilt: false, active: false };
      const fallen = (this.fallenLaundry || []).map((fl) => {
        let line = -1, item = -1;
        (this.laundry || []).forEach((l, li) => l.items.forEach((it, ii) => {
          if (it === fl.it) { line = li; item = ii; }
        }));
        return { x: fl.x, y: fl.y, groundY: fl.groundY, rot: fl.rot || 0,
          landed: !!fl.landed, line, item };
      });
      return clonePlain({
        v: 1, worldBuilt: true, active: !!this.active, time: this.time,
        p: this.p, cam: this.cam, camFrozen: !!this.camFrozen,
        energy: this.energy, invuln: this.invuln, swing: this.swing,
        hasSword: !!this.hasSword, sword: this.sword,
        fleeing: !!this.fleeing, fleePending: !!this.fleePending, fleePts: this.fleePts,
        kills: this.kills, bubble: this.bubble, bubbleT: this.bubbleT,
        audiCd: this.audiCd, petVoiceCd: this.petVoiceCd, petSoundCd: this.petSoundCd,
        trapsInBarn: this.trapsInBarn, trapsCarried: this.trapsCarried, traps: this.traps,
        yardSled: this.yardSled, downBoarId: this.downBoarId,
        boarQuestDone: !!this.boarQuestDone, boarSledDeliveries: this.boarSledDeliveries || 0,
        snowSlowT: this.snowSlowT, sledCd: this.sledCd, snowHits: this.snowHits,
        trapsReused: this.trapsReused,
        propsAlive: PROPS.map((pr) => !!pr.alive),
        snowAlive: SNOW_FIGURES.map((sf) => !!sf.alive),
        forts: FORTS.map((f) => ({ hp: f.hp, fallT: f.fallT || 0 })),
        gatesOpen: PEN_GATES.map((g) => !!g.open),
        propsSmashed: this.propsSmashed, snowSmashed: this.snowSmashed,
        secretFound: !!this.secretFound,
        laundryCut: this.laundryCut,
        laundry: (this.laundry || []).map((l) => l.items.map((it) => !!it.cut)),
        fallenLaundry: fallen,
        boars: this.boars,
        dogs: (this.dogs || []).map((d) => { const c = { ...d }; delete c.pen; delete c.gatePen; return c; }),
        dogKills: this.dogKills, lastDogKillPraise: this.lastDogKillPraise || null,
        goodBoyPraiseAt: (this._goodBoyPraiseAt == null ? -1e9 : this._goodBoyPraiseAt),
        lastDogCall: this.lastDogCall || null,
        iceKids: this.iceKids, playKids: this.playKids, chickens: this.chickens,
        eggCd: this.eggCd || 0, eggsCarried: this.eggsCarried || 0,
        remek: this.remek, remekPaid: !!this.remekPaid, hopPaid: !!this.hopPaid,
        girls: (this.girls || []).map((g) => { const c = { ...g }; delete c.after; delete c.resume; return c; }),
        hopGame: this.hopGame, npcSwordCd: this.npcSwordCd,
        fixit: (() => { const f = { ...(this.fixit || {}) }; delete f.job; delete f.path; delete f.pathGoal; return f; })(),
        cioci: this.cioci || null,
        ciociSnowHits: this.ciociSnowHits || 0, ciociSnowThrows: this.ciociSnowThrows || 0,
        ciociSnowBack: this.ciociSnowBack || 0,
        speedBoostT: this.speedBoostT, warmT: this.warmT,
        stallCd: this.stallCd, purchases: this.purchases,
        mushrooms: this.mushrooms, mushroomActive: !!this.mushroomActive,
        mushroomPicked: this.mushroomPicked, mushroomMistakes: this.mushroomMistakes,
        mushroomCd: this.mushroomCd, mushroomWins: this.mushroomWins,
        kamilFoundIds: [...(this.kamilFoundIds || [])],
        admin: this.admin || null, // v2.7.49 game-admin invitation state
        // v2.7.66: the whole village — machine, sugar, sales,
        // shop, treats, villagers, dogs, deer, cars, flags and
        // the forever-smashed props (also in their own storage).
        village: {
          machine: this.machine || null, candy: this.candy || null,
          shop: this.shop || null, treats: this.treats || null,
          villagers: this.villagers || [], vdogs: this.vdogs || [],
          deer: this.deer || null, deer2: this.deer2 || null, cars: this.cars || [],
          carTimer: this.carTimer || 0,
          flags: this.villageFlags || {},
          destroyed: { ...VIL_DESTROYED },
        },
        snowballs: this.snowballs, snowHeld: !!this.snowHeld,
        inSnowZone: !!this.inSnowZone, snowLineArmed: !!this.snowLineArmed, // v2.0.59
        scoopT: this.scoopT, throwCd: this.throwCd,
        onIce: !!this.onIce, wasSliding: !!this.wasSliding, iceCd: this.iceCd,
        prints: (this.prints || []).slice(-160),
        iceTrails: (this.iceTrails || []).slice(-80),
        snowChunks: (this.snowChunks || []).slice(-60),
      });
    }
    restoreState(raw) {
      if (!raw || typeof raw !== 'object') return false;
      const s = revivePlain(raw);
      if (!s.worldBuilt) { this.resetRound(); this.active = false; return true; }
      // Build a fresh yard first (all entities + module scenery),
      // then lay the saved state over it exactly as it was left.
      this.worldBuilt = false;
      this.boarQuestDone = !!s.boarQuestDone;
      this.remekPaid = !!s.remekPaid; this.hopPaid = !!s.hopPaid;
      this.kamilSavedIds = Array.isArray(s.kamilFoundIds) ? s.kamilFoundIds : (this.kamilSavedIds || []);
      this.enter();
      const put = (key, val) => { if (val !== undefined && val !== null) this[key] = val; };
      put('time', s.time); put('p', s.p); put('cam', s.cam);
      this.camFrozen = !!s.camFrozen;
      put('energy', s.energy); put('invuln', s.invuln); put('swing', s.swing);
      this.hasSword = !!s.hasSword; put('sword', s.sword);
      this.fleeing = !!s.fleeing; this.fleePending = !!s.fleePending;
      put('fleePts', s.fleePts); put('kills', s.kills);
      put('bubble', s.bubble); put('bubbleT', s.bubbleT);
      put('audiCd', s.audiCd); put('petVoiceCd', s.petVoiceCd); put('petSoundCd', s.petSoundCd);
      put('trapsInBarn', s.trapsInBarn); put('trapsCarried', s.trapsCarried); put('traps', s.traps);
      put('yardSled', s.yardSled);
      this.downBoarId = (s.downBoarId === undefined ? null : s.downBoarId);
      this.boarQuestDone = !!s.boarQuestDone;
      put('boarSledDeliveries', s.boarSledDeliveries);
      put('snowSlowT', s.snowSlowT); put('sledCd', s.sledCd);
      put('snowHits', s.snowHits); put('trapsReused', s.trapsReused);
      // props/figures appended after the save was written start alive
      if (Array.isArray(s.propsAlive)) PROPS.forEach((pr, i) => { pr.alive = i < s.propsAlive.length ? !!s.propsAlive[i] : true; });
      if (Array.isArray(s.snowAlive)) SNOW_FIGURES.forEach((sf, i) => { sf.alive = i < s.snowAlive.length ? !!s.snowAlive[i] : true; });
      if (Array.isArray(s.forts)) FORTS.forEach((f, i) => {
        if (s.forts[i]) { f.hp = s.forts[i].hp; f.fallT = s.forts[i].fallT || 0; }
      });
      if (Array.isArray(s.gatesOpen)) PEN_GATES.forEach((g, i) => { g.open = !!s.gatesOpen[i]; });
      put('propsSmashed', s.propsSmashed); put('snowSmashed', s.snowSmashed);
      this.secretFound = !!s.secretFound;
      put('laundryCut', s.laundryCut);
      if (Array.isArray(s.laundry)) (this.laundry || []).forEach((l, li) => {
        l.items.forEach((it, ii) => { it.cut = !!(s.laundry[li] && s.laundry[li][ii]); });
      });
      this.fallenLaundry = (Array.isArray(s.fallenLaundry) ? s.fallenLaundry : [])
        .filter((fl) => fl.line >= 0 && this.laundry[fl.line] && this.laundry[fl.line].items[fl.item])
        .map((fl) => ({ x: fl.x, y: fl.y, groundY: fl.groundY, vy: 0, vx: 0,
          rot: fl.rot || 0, vr: 0, landed: !!fl.landed,
          it: this.laundry[fl.line].items[fl.item] }));
      put('boars', s.boars);
      if (Array.isArray(s.dogs)) {
        this.dogs = s.dogs.map((d, i) => ({
          ...d,
          pen: d.name === 'Shrek' ? SOLIDS[3] : SOLIDS[2],
          gatePen: null, path: d.path || null, gatePts: d.gatePts || null,
        }));
      }
      put('dogKills', s.dogKills);
      this.lastDogKillPraise = s.lastDogKillPraise || null;
      this._goodBoyPraiseAt = (typeof s.goodBoyPraiseAt === 'number' ? s.goodBoyPraiseAt : -1e9);
      this.lastDogCall = s.lastDogCall || null;
      put('iceKids', s.iceKids); put('playKids', s.playKids); put('chickens', s.chickens);
      put('eggCd', s.eggCd); put('eggsCarried', s.eggsCarried);
      put('remek', s.remek);
      this.remekPaid = !!s.remekPaid; this.hopPaid = !!s.hopPaid;
      put('hopGame', s.hopGame); put('npcSwordCd', s.npcSwordCd);
      if (Array.isArray(s.girls) && s.girls.length) {
        this.girls = s.girls.map((g) => {
          const girl = { ...g, after: null, resume: null, bounce: 0 };
          // A walk whose arrival callback was not saved settles
          // where it was heading: hopper back on her square
          // (feet-centre), watcher back at her watch spot.
          if (girl.state === 'walkTo' || girl.state === 'startle') {
            if (girl.role === 'hop') {
              const st = hopStand(HOP_SQUARES[Math.max(0, Math.min(9, girl.sq || 0))]);
              girl.x = st.x; girl.y = st.y; girl.state = 'hopPause'; girl.pauseT = 0.7;
            } else {
              const w = GIRL_WATCH[girl.id] || GIRL_IDLE_WATCH;
              girl.x = (this.hopGame && this.hopGame.phase !== 'idle') ? w.x : GIRL_IDLE_WATCH.x;
              girl.y = (this.hopGame && this.hopGame.phase !== 'idle') ? w.y : GIRL_IDLE_WATCH.y;
              girl.state = 'watch';
            }
          }
          if (girl.state === 'hopping') { // land the hop she was mid-way through
            girl.x = girl.tx; girl.y = girl.ty; girl.sq = girl.pendingSq;
            girl.state = 'hopPause'; girl.pauseT = 0.6;
          }
          if (girl.state === 'hopPause') { // snap feet exactly to the square centre
            const st = hopStand(HOP_SQUARES[Math.max(0, Math.min(9, girl.sq || 0))]);
            girl.x = st.x; girl.y = st.y;
          }
          return girl;
        });
      }
      if (s.fixit) {
        // His current job's apply() cannot be saved; he re-picks the
        // same broken thing on his next scan from exactly this spot.
        this.fixit = { ...s.fixit, job: null, path: null, pathGoal: null,
          escape: false, escapeR: null, escapeTried: false, pathEndsAtDoor: false, goal: null,
          state: 'idle', idleT: Math.min(s.fixit.idleT || 0.4, 0.4) };
      }
      this.cioci = s.cioci || null;
      put('ciociSnowHits', s.ciociSnowHits); put('ciociSnowThrows', s.ciociSnowThrows);
      put('ciociSnowBack', s.ciociSnowBack);
      put('speedBoostT', s.speedBoostT); put('warmT', s.warmT);
      put('stallCd', s.stallCd); put('purchases', s.purchases);
      put('mushrooms', s.mushrooms);
      // v2.0.60: a save from before the patch moved east may hold a
      // mushroom above/behind the sign board where nobody can reach
      // it. Spawns always use MUSHROOM_SPOTS in order, so re-seat
      // every saved mushroom on its spot (picked/edible/kind kept).
      if (Array.isArray(this.mushrooms)) this.mushrooms.forEach((m, i) => {
        const spot = MUSHROOM_SPOTS[i];
        if (m && spot) { m.x = spot.x; m.y = spot.y; }
      });
      this.mushroomActive = !!s.mushroomActive;
      put('mushroomPicked', s.mushroomPicked); put('mushroomMistakes', s.mushroomMistakes);
      put('mushroomCd', s.mushroomCd); put('mushroomWins', s.mushroomWins);
      if (Array.isArray(s.kamilFoundIds)) {
        const found = new Set(s.kamilFoundIds);
        this.kamilFoundIds = [...found];
        this.kamilSavedIds = [...found];
        (this.kamils || []).forEach((km) => { km.found = found.has(km.id); km.morphT = 0; });
      }
      if (s.admin && typeof s.admin === 'object') this.admin = s.admin;
      else if (this.kamilCount() >= (this.kamils || []).length && this.kamils.length)
        this.admin = { mode: 'home', x: ADMIN_HOME.x, y: ADMIN_HOME.y, bubble: '', bubbleT: 0, appearT: 0, promptDelayT: 0, promptKind: null, revealId: null };
      this._syncAdminSolid();
      if (s.village && typeof s.village === 'object') { // v2.7.66
        const vg = s.village;
        if (vg.machine) { this.machine = vg.machine; MACHINE_REF = this.machine; } // v2.7.75
        if (this.machine && this.machine.dispAng == null)
          this.machine.dispAng = this.machine.side < 0 ? Math.PI : 0;
        // v2.7.73: a machine a pre-2.7.73 save left in the barn
        // re-seats dead centre of the stretched barn
        if (this.machine && this.machine.state === 'barn') {
          this.machine.x = BARN.x + BARN.w / 2;
          this.machine.y = BARN.y + BARN.h / 2;
          this.machine.side = -1; this.machine.ang = Math.PI; this.machine.dispAng = Math.PI;
        }
        if (vg.candy) this.candy = vg.candy;
        if (vg.shop) this.shop = vg.shop;
        // v2.7.82: a delivery that came due while the game was
        // closed is already on the shelf; a pre-2.7.82 save with
        // the sugar used up (no delivery time) restocks at once.
        this._sugarRestockCheck();
        if (vg.treats) this.treats = vg.treats;
        if (Array.isArray(vg.villagers) && vg.villagers.length) this.villagers = vg.villagers;
        if (Array.isArray(vg.vdogs) && vg.vdogs.length) this.vdogs = vg.vdogs;
        if (vg.deer) this.deer = vg.deer;
        if (vg.deer2) this.deer2 = vg.deer2;
        if (Array.isArray(vg.cars)) this.cars = vg.cars;
        if (typeof vg.carTimer === 'number') this.carTimer = vg.carTimer;
        if (vg.flags) this.villageFlags = vg.flags;
        if (vg.destroyed && typeof vg.destroyed === 'object') {
          VIL_DESTROYED = { ...VIL_DESTROYED, ...vg.destroyed };
          vilSaveDestroyed();
        }
        // a customer mid-errand in the save keeps walking; the
        // kid objects themselves were restored above
        if (this.candy && this.candy.customerId) {
          const cust = (this.iceKids || []).concat(this.playKids || [])
            .concat(this.villagers || [])
            .find((k) => k.candy && k.candy.id === this.candy.customerId);
          if (!cust) this.candy.customerId = null;
        }
        // v2.7.67: the village was rebuilt far bigger — anyone a
        // pre-2.7.67 save left inside a building/fence (or with a
        // job that no longer exists) goes back to their new home.
        if (VIL) {
          const freshV = {}; for (const d of VIL.VILLAGERS) freshV[d.id] = d;
          this.villagers = (this.villagers || [])
            .filter((v) => freshV[v.id])
            .map((v) => {
              const d = freshV[v.id];
              v.job = d.job; v.home = { x: d.x, y: d.y };
              v.name = d.name; v.coat = d.coat; v.hat = d.hat; v.skin = d.skin;
              if (!free(v.x, v.y, 15) || v.candy) {
                v.x = d.x; v.y = d.y; v.candy = null;
                v.crossPhase = null; v.crossDir = 0; // v2.7.81
                if (v.job === 'walkRoad') {
                  // back on his verge lane at his saved s, so
                  // the next update does not snap him there
                  if (v.s < 900 || v.s > 2600) v.s = 1500;
                  v.laneOff = (v.dir < 0 ? -84 : 84);
                  const rp = VIL.roadPointAt(v.s);
                  v.x = rp.x + Math.cos(rp.ang + Math.PI / 2) * v.laneOff;
                  v.y = rp.y + Math.sin(rp.ang + Math.PI / 2) * v.laneOff;
                }
              }
              if (v.job === 'walkRoad' && (v.s < 900 || v.s > 2600)) v.s = 1500;
              // v2.7.81: a crossing saved mid-road resumes as a
              // crossing; anything malformed settles to strolling
              // (laneOff itself is derived from his spot if absent,
              // so an old save never jumps him across the street).
              if (v.crossPhase !== 'wait' && v.crossPhase !== 'cross') {
                v.crossPhase = null; v.crossDir = 0;
              }
              return v;
            });
          for (const d of VIL.VILLAGERS)
            if (!this.villagers.some((v) => v.id === d.id))
              this.villagers.push({ ...d, home: { x: d.x, y: d.y }, tx: d.x, ty: d.y,
                vx: 0, vy: 0, ang: Math.PI / 2, facing: Math.PI / 2, walkPhase: 0,
                seed: 0.3, phase: 'work', phaseT: 3, routeI: 0, bubble: '', bubbleT: 0,
                tapCd: 0, pose: 'stand', avoidSide: 0, avoidT: 0, curSp: 0, r: 15,
                s: 1500, dir: 1, stopT: 0, candy: null,
                laneOff: 84, crossPhase: null, crossDir: 0, crossWaitT: 0 });
          const freshD = {}; for (const d of VIL.DOGS) freshD[d.id] = d;
          this.vdogs = (this.vdogs || []).filter((d) => freshD[d.id]).map((d) => {
            const f = freshD[d.id];
            d.home = { ...f.home }; d.pal = f.pal; d.dir = d.dir || 'right';
            // v2.7.78: a village dog saved east of the gate (it
            // used to follow Nathaniel onto the yard) goes home —
            // village dogs never leave the village.
            if (!free(d.x, d.y, 13) || d.x > -112) {
              d.x = f.x; d.y = f.y; d.tx = f.x; d.ty = f.y;
              d.mode = 'home'; d.sniffT = 0; d.goalT = 0; d.curSp = 0;
            }
            return d;
          });
          for (const d of VIL.DOGS)
            if (!this.vdogs.some((x) => x.id === d.id))
              this.vdogs.push({ ...d, name: 'Village dog', vx: 0, vy: 0, ang: 0, facing: 0,
                walkPhase: 0, seed: 0.2, tx: d.x, ty: d.y, goalT: 2, barkT: 0, barkCd: 2,
                bubbleT: 0, curSp: 0, avoidSide: 0, avoidT: 0, r: 13, dir: 'right' });
          for (const dr of [this.deer, this.deer2]) {
            if (!dr) continue;
            if (!dr.home) dr.home = { x: VIL.DEER_HOME.x, y: VIL.DEER_HOME.y };
            if (!free(dr.x, dr.y, 16)) {
              dr.x = dr.home.x; dr.y = dr.home.y;
              dr.tx = dr.x; dr.ty = dr.y; dr.mode = 'graze'; dr.curSp = 0;
            }
          }
          this.cars = (this.cars || []).slice(0, 1).filter((c) =>
            c.s > 120 && c.s < VIL.ROAD_LEN - 60);
          if (this.machine && this.machine.state === 'placed' &&
              this.inVillage(this.machine.x, this.machine.y) &&
              !this._machineFootprintFree(this.machine.x, this.machine.y, this.machine.ang || 0)) {
            this.machine.x = -300; this.machine.y = -218; // safe verge by the gate road
          }
          // v2.7.81 BUGFIX (teleport to the village start after
          // loading): _wasVillage used to be restored only when
          // Nathaniel stood in the gate lane (y -392..-198). A
          // save left deep in the village — north field, south
          // side, by the shop — loaded with _wasVillage=false,
          // so his first westward step in the road lane fired
          // crossVillageGate('toVillage') and dumped him back
          // at GATE.spawn, the start of the village. The side
          // is simply where he stands: anywhere in the village
          // area counts, not just the gate mouth.
          this._wasVillage = !!(this.p && this.inVillage(this.p.x, this.p.y));
          if (this.p && this.inVillage(this.p.x, this.p.y) && !free(this.p.x, this.p.y, 15)) {
            this.p.x = VIL.GATE.spawn.x; this.p.y = VIL.GATE.spawn.y;
            this.cam.x = this.p.x; this.cam.y = this.p.y;
          }
        }
      }
      put('snowballs', s.snowballs);
      this.snowHeld = !!s.snowHeld;
      this.inSnowZone = !!s.inSnowZone; this.snowLineArmed = !!s.snowLineArmed; // v2.0.59
      put('scoopT', s.scoopT); put('throwCd', s.throwCd);
      this.onIce = !!s.onIce; this.wasSliding = !!s.wasSliding; put('iceCd', s.iceCd);
      put('prints', s.prints); put('iceTrails', s.iceTrails); put('snowChunks', s.snowChunks);
      this.fx = []; this.texts = [];
      this.worldBuilt = true;
      this.active = !!s.active;
      return true;
    }
    _newBoar(i) {
      const tA = -150 + Math.random() * 300, pA = (Math.random() - 0.5) * 50;
      const ang = Math.random() * Math.PI * 2;
      // v2.0.22: heading/speed with inertia + a committed escape heading
      // (fleeAng) that only rotates gradually — no instant direction flips.
      return { x: RC.x + RU.x * tA + RN.x * pA, y: RC.y + RU.y * tA + RN.y * pA, walk: Math.random() * 6,
        vx: 0, vy: 0, t: Math.random() * 2, alive: true, respawn: 0, trapped: 0, facing: 1, id: i, dir: 'down', moving: false, hp: 2,
        ang, curSp: 0, avoidSide: 0, avoidT: 0, dirPend: null, dirPendT: 0,
        wanderAng: ang, fleeAng: ang, fleeT: 0, retreatT: 0,
        snowScareT: 0, snowReturnT: 0, down: false, questDown: false, downT: 0, loaded: false, downPose: null }; // v2.0.26 snowball scare; v2.0.29 down-on-side state
    }
    say(t) {
      this.bubble = t; this.bubbleT = 2.2;
      // v2.0.49: speak the bubble in Nathaniel's recorded voice
      const hit = NATH_SAY_VOICE.find(([txt]) => t === txt || t.startsWith(txt));
      if (!hit || !this.audio) return;
      const [, voiceKey, cd] = hit;
      const now = this.time || 0;
      this._sayVoiceAt = this._sayVoiceAt || {};
      if (cd > 0 && now - (this._sayVoiceAt[voiceKey] || -1e9) < cd) return;
      this._sayVoiceAt[voiceKey] = now;
      this.lastSayVoice = { text: t, voiceKey, at: now }; // QA
      if (this.audio.playVoice) this.audio.playVoice(voiceKey, { priority: true, recordedOnly: true });
      else if (this.audio.speak) this.audio.speak(voiceKey, true, null, 1.0, true);
    }
    // v2.0.59: Nathaniel's snowball-hit line only every third hit
    // (1st, 4th, 7th...), not at every single splat. snowHits was
    // already incremented for this hit by the caller.
    _snowHitSay(t) {
      if (((this.snowHits || 1) - 1) % 3 === 0) this.say(t);
    }
    // v2.0.24: Nathaniel only praises a dog ("Good boy, Kajtek!") when
    // he could actually have seen the kill. v2.0.50 (Castiel's rule):
    // spontaneous praise ONLY when the dog AND the boar he just
    // killed are both actually visible on screen (inside the exact
    // camera rect the last render used, _viewCentre) in Nathaniel's
    // presence, and at most once per GOOD_BOY_COOLDOWN (40 s, shared
    // by both dogs). Passing a dog, or a kill off-screen / behind a
    // barn/shed/coop wall, says nothing. Tapping the dog or petting
    // him with the action button still praises him every time —
    // that is the player asking for it (callDogAt / nearDog).
    _praiseDogKill(dg, prey) {
      const p = this.p;
      const dist = p ? Math.hypot(prey.x - p.x, prey.y - p.y) : Infinity;
      const inBarn = (o) => o.x > BARN.x && o.x < BARN.x + BARN.w && o.y > BARN.y && o.y < BARN.y + BARN.h;
      const inShed = (o) => o.x > SHED.x && o.x < SHED.x + SHED.w && o.y > SHED.y && o.y < SHED.y + SHED.h;
      const inCoop = (o) => o.x > COOP.x && o.x < COOP.x + COOP.w && o.y > COOP.y && o.y < COOP.y + COOP.h;
      const v = this._viewCentre;
      const onScreen = (o) => !!v && Math.abs(o.x - v.x) <= v.halfW - 12 && Math.abs(o.y - v.y) <= v.halfH - 12;
      const dogVisible = onScreen(dg), preyVisible = onScreen(prey);
      const cooldownLeft = Math.max(0, GOOD_BOY_COOLDOWN - ((this.time || 0) - (this._goodBoyPraiseAt == null ? -1e9 : this._goodBoyPraiseAt)));
      const shown = !!(this.active && p && dogVisible && preyVisible && cooldownLeft <= 0 &&
        inBarn(p) === inBarn(prey) && inShed(p) === inShed(prey) && inCoop(p) === inCoop(prey));
      this.lastDogKillPraise = { dog: dg.name, x: Math.round(prey.x), y: Math.round(prey.y),
        dist: Math.round(dist), shown, dogVisible, preyVisible,
        cooldownLeft: Number(cooldownLeft.toFixed(1)) };
      if (shown) { this._goodBoyPraiseAt = this.time || 0; this.say('Good boy, ' + dg.name + '! 🐕'); }
      return shown;
    }
    float(x, y, t, c) { this.texts.push({ x, y, t, c: c || '#fff', life: 1.4 }); }
    stars(x, y, c, n) { for (let i = 0; i < n; i++) this.fx.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 200, life: 0.8, c }); }

    nearDoor() { return Math.hypot(this.p.x - DOOR.x, this.p.y - DOOR.y) < 55; }
    nearSword() { return this.sword.onGround && Math.hypot(this.p.x - this.sword.x, this.p.y - this.sword.y) < 48; }
    nearBarn() { return Math.hypot(this.p.x - BARN_DOOR.x, this.p.y - BARN_DOOR.y) < 60; }
    insideBarn() { return this.p.x > BARN.x && this.p.x < BARN.x + BARN.w && this.p.y > BARN.y && this.p.y < BARN.y + BARN.h; }
    insideShed() { return this.p.x > SHED.x && this.p.x < SHED.x + SHED.w && this.p.y > SHED.y && this.p.y < SHED.y + SHED.h; }
    insideCoop() { return !!(this.p && this.p.x > COOP.x && this.p.x < COOP.x + COOP.w && this.p.y > COOP.y && this.p.y < COOP.y + COOP.h); }
    nearEggBasket() {
      return !!(this.p && this.insideCoop() &&
        Math.hypot(this.p.x - EGG_BASKET.x, this.p.y - EGG_BASKET.y) < 76);
    }
    // v2.0.16: traps live INSIDE the barn now — walk in through the west
    // door and pick one up by the doorway.
    nearTrapSpot() {
      if (this.trapsInBarn <= 0 || this.trapsCarried >= 2) return false;
      return TRAP_SPOTS.slice(0, this.trapsInBarn).some((s) => Math.hypot(this.p.x - s.x, this.p.y - s.y) < 56);
    }
    nearDog() { let best = null, bd = 78; for (const d of this.dogs) { const k = Math.hypot(d.x - this.p.x, d.y - this.p.y); if (k < bd) { bd = k; best = d; } } return best; }
    // v2.0.26: tap Kajtek/Shrek -> Nathaniel calls him in his own
    // recorded child voice ("Hey Kajtek, good boy!" / "Hey Shrek!
    // Who's a good dog?" — existing clips, recordedOnly so never
    // phone TTS; same-speaker queueing fades his previous line, so
    // Nathaniel never talks over himself). A free dog runs to
    // Nathaniel, circles him doing tricks, then goes back to
    // roaming/hunting; a penned dog comes to its gate and spins
    // there. Returns the called dog or null (tap missed both).
    callDogAt(wx, wy) {
      if (!this.p || this.fleeing || this._isPlayerDown()) return null;
      let best = null, bd = 62; // generous touch target around the sprite
      for (const d of this.dogs || []) {
        const k = Math.hypot(d.x - wx, d.y - (wy + 8));
        if (k < bd) { bd = k; best = d; }
      }
      if (!best || best.callCd > 0) return best || null;
      best.callCd = 1.4;
      best.callT = 10; best.trickT = 0; best.idleT = 0;
      best.path = null; best.pathGoal = null; best.gatePts = null; best.gatePen = null;
      best.wagBoost = 2.5; best.bubbleT = 2;
      const voiceKey = 'nath_pet_' + best.name.toLowerCase();
      if (this.audio.playVoice) this.audio.playVoice(voiceKey, { priority: true, recordedOnly: true });
      else if (this.audio.speak) this.audio.speak(voiceKey, true, null, 1.0, true);
      this.petVoiceCd = Math.max(this.petVoiceCd || 0, 2.2); // no duplicate pet line on top
      this.say(best.name + '! 🐕');
      this.float(best.x, best.y - 44, '❤️', '#ff6fa5');
      this.lastDogCall = { name: best.name, voiceKey, state: best.state, at: this.time };
      return best;
    }
    // ---------- v2.0.43: hidden Kamils (game admin) ----------
    kamilCount() { return (this.kamils || []).filter((k) => k.found).length; }
    nearKamil() {
      if (!this.p) return null;
      let best = null, bd = 74;
      for (const km of this.kamils || []) {
        if (km.found) continue;
        const d = Math.hypot(km.x - this.p.x, km.y - this.p.y);
        if (d < bd) { bd = d; best = km; }
      }
      return best;
    }
    discoverKamil(km) {
      if (!km || km.found) return false;
      // v2.0.44 sequence: Kamil FIRST appears in full and waves while
      // Nathaniel greets him (Kamil himself never speaks), and only
      // then does the screen pixelate briefly. morphT 3.6 s total:
      // pop out, stand waving ~2 s, pixelate, settle back.
      const willComplete = this.kamilCount() + 1 >= (this.kamils || []).length;
      km.found = true; km.morphT = willComplete ? 0 : 3.6; km.morphDur = 3.6;
      this.kamilFoundIds = (this.kamils || []).filter((k) => k.found).map((k) => k.id);
      const count = this.kamilCount(), total = (this.kamils || []).length;
      // alternating hello: 1st Kamil, 2nd game admin, 3rd Kamil...
      const admin = count % 2 === 0;
      const line = admin ? 'Hello, game admin! 🎮' : 'Hello, Kamil! 🎄';
      this.say(line);
      this.float(km.x, km.y - 78, '🕵️ Kamil ' + count + '/' + total, '#ffe866');
      this.stars(km.x, km.y - 26, '#ffe866', 18);
      this.stars(km.x, km.y - 26, '#7be0ff', 10);
      const voiceKey = admin ? 'nath_hello_admin' : 'nath_hello_kamil';
      if (this.audio.playVoice) this.audio.playVoice(voiceKey, { priority: true, recordedOnly: true });
      else if (this.audio.speak) this.audio.speak(voiceKey, true, null, 1.0, true);
      this.kamilPixelT = 0; this.kamilPixelDur = 1.15;
      this.kamilPixelDelayT = willComplete ? 0 : 1.9; // v2.0.44 pixelate after; v2.7.49 the tenth asks instead
      if (willComplete) {
        // v2.7.49: the tenth is not just an achievement — Kamil
        // himself stays standing HERE, waves, and after Nathaniel's
        // hello he asks the question out loud (game.js modal).
        this.admin = { mode: 'reveal', x: km.x, y: km.y, bubble: '', bubbleT: 0,
          appearT: 0.55, promptDelayT: 2.35, promptKind: 'long', revealId: km.id };
        this._syncAdminSolid();
        this.stars(km.x, km.y - 34, '#7dffbe', 22);
        this.stars(km.x, km.y - 34, '#c084fc', 14);
      }
      this.lastKamil = { id: km.id, count, total, line, voiceKey };
      if (this.onKamilFound) this.onKamilFound(count, total, km.id);
      return true;
    }
    tapKamilAt(wx, wy) {
      if (!this.p || this.fleeing || this._isPlayerDown()) return false;
      for (const km of this.kamils || []) {
        if (km.found) continue;
        if (Math.hypot(km.x - wx, km.y - 18 - wy) < 64) {
          // v2.7.64: tapping Kamil discovers him, exactly like
          // the pink PEEK button — no extra distance gate.
          this.discoverKamil(km);
          return true;
        }
      }
      return false;
    }
    // ---------- v2.7.49: Kamil the game admin in person ----------
    _syncAdminSolid() {
      const a = this.admin;
      ADMIN_SOLID.active = !!(a && (a.mode === 'home' || a.mode === 'reveal'));
      if (ADMIN_SOLID.active) { ADMIN_SOLID.x = a.x; ADMIN_SOLID.y = a.y; }
    }
    adminVisible() {
      return !!(this.admin && (this.admin.mode === 'home' || this.admin.mode === 'reveal'));
    }
    nearAdmin() {
      if (!this.p || !this.adminVisible() || this.admin.promptDelayT > 0) return false;
      return Math.hypot(this.admin.x - this.p.x, this.admin.y - this.p.y) < 96;
    }
    talkToAdmin() {
      if (!this.nearAdmin()) return false;
      if (this.onAdminTalk) this.onAdminTalk('short');
      return true;
    }
    tapAdminAt(wx, wy) {
      if (!this.p || this.fleeing || this._isPlayerDown() || !this.adminVisible()) return false;
      if (this.admin.promptDelayT > 0) return false;
      if (Math.hypot(this.admin.x - wx, this.admin.y - 24 - wy) >= 68) return false;
      // v2.7.64: tapping Kamil talks to him, exactly like the
      // pink TALK TO KAMIL button.
      if (this.onAdminTalk) this.onAdminTalk('short');
      return true;
    }
    // v2.7.64: a sword hit on Kamil does exactly what the pink
    // button does — hidden Kamil is discovered (PEEK), Kamil in
    // person opens his alien-game question (TALK TO KAMIL).
    _slashKamil() {
      const p = this.p;
      if (!p) return false;
      const hit = (x, y) => {
        const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
        if (d > 104) return false;
        let da = Math.atan2(dy, dx) - p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        return Math.abs(da) < 1.2 || d < 42;
      };
      if (this.adminVisible() && hit(this.admin.x, this.admin.y)) {
        if (this.admin.promptDelayT > 0) return true; // long invite already on its way
        this.lastSwordKamil = { kind: 'admin', at: this.time || 0 };
        if (this.onAdminTalk) this.onAdminTalk('short');
        return true;
      }
      let best = null, bd = 1e9;
      for (const km of this.kamils || []) {
        if (km.found || !hit(km.x, km.y)) continue;
        const d = Math.hypot(km.x - p.x, km.y - p.y);
        if (d < bd) { bd = d; best = km; }
      }
      if (best) {
        this.lastSwordKamil = { kind: 'hidden', id: best.id, at: this.time || 0 };
        this.discoverKamil(best);
        return true;
      }
      return false;
    }
    // ---------- v2.7.51: LEADERBOARD board by the sled hill ----------
    // Near = within reach of the drawn board rect (any side), so
    // the pink button offers LEADERBOARD from the front, the sides
    // and behind alike. At the sled start flags (72 px west of the
    // board edge) this is still false, and getAction/doAction check
    // the sled ride first anyway.
    nearLeaderboard() {
      if (!this.p) return false;
      const b = LEADERBOARD_BOARD;
      const dx = Math.max(b.x - this.p.x, 0, this.p.x - (b.x + b.w));
      const dy = Math.max(b.y - this.p.y, 0, this.p.y - (b.y + b.h));
      return Math.hypot(dx, dy) < 54;
    }
    openLeaderboard() {
      if (!this.nearLeaderboard()) return false;
      if (this.onLeaderboard) this.onLeaderboard();
      return true;
    }
    // Tap the board itself (canvas tap path in game.js): opens from
    // up close, otherwise points Nathaniel at it, like Kamil.
    tapLeaderboardAt(wx, wy) {
      if (!this.p || this.fleeing || this._isPlayerDown()) return false;
      const b = LEADERBOARD_BOARD;
      const onBoard = wx > b.x - 16 && wx < b.x + b.w + 16 &&
        wy > b.y - 16 && wy < LEADERBOARD_SIGN.y + 30;
      if (!onBoard) return false;
      if (Math.hypot(LEADERBOARD_SIGN.x - this.p.x, LEADERBOARD_SIGN.y - this.p.y) < 235) {
        if (this.onLeaderboard) this.onLeaderboard();
      } else {
        this.say('Leaderboard! Get closer! 🏆');
      }
      return true;
    }
    leaderboardState() {
      const ring = [];
      for (let i = 0; i < 16; i++) {
        const ang = i * Math.PI / 8;
        ring.push(free(LEADERBOARD_SIGN.x + Math.cos(ang) * 96,
          LEADERBOARD_SIGN.y - 18 + Math.sin(ang) * 78, 15, true));
      }
      return { sign: { ...LEADERBOARD_SIGN }, board: { ...LEADERBOARD_BOARD },
        solid: { ...LEADERBOARD_SOLID }, near: this.nearLeaderboard(),
        standFree: free(LEADERBOARD_SIGN.x, LEADERBOARD_SIGN.y + 44, 15, true),
        boardBlocked: !free(LEADERBOARD_SIGN.x, LEADERBOARD_SIGN.y - 35, 15),
        behindBlocked: !free(LEADERBOARD_SIGN.x, LEADERBOARD_SIGN.y - 66, 15),
        sledStart: { ...SLED_START },
        distToSledStart: Math.round(Math.hypot(LEADERBOARD_SIGN.x - SLED_START.x,
          LEADERBOARD_SIGN.y - SLED_START.y)),
        sledStartNearBoard: (() => { const b = LEADERBOARD_BOARD;
          const dx = Math.max(b.x - SLED_START.x, 0, SLED_START.x - (b.x + b.w));
          const dy = Math.max(b.y - SLED_START.y, 0, SLED_START.y - (b.y + b.h));
          return Math.hypot(dx, dy) < 54; })(),
        ringFree: ring.filter(Boolean).length, ringTotal: ring.length,
        eastPassageFree: free(522, -600, 15, true),
        southPassageFree: free(500, -566, 15, true),
        northPassageFree: free(LEADERBOARD_SIGN.x, -716, 15, true) };
    }
    // NO to the invitation (or back from the alien town): Kamil
    // vanishes from the reveal spot and waits for good on the open
    // square in front of the house, out of every passage.
    sendAdminHome(withBubble) {
      const wasReveal = this.admin && this.admin.mode === 'reveal';
      this.admin = { mode: 'home', x: ADMIN_HOME.x, y: ADMIN_HOME.y,
        bubble: withBubble ? "I'll wait here by the house! 🛸" : '',
        bubbleT: withBubble ? 3.6 : 0, appearT: 0.55,
        promptDelayT: 0, promptKind: null, revealId: null };
      this._syncAdminSolid();
      this.stars(ADMIN_HOME.x, ADMIN_HOME.y - 34, '#7dffbe', 18);
      this.stars(ADMIN_HOME.x, ADMIN_HOME.y - 34, '#c084fc', 10);
      return wasReveal;
    }
    adminState() {
      const a = this.admin || { mode: 'hidden' };
      return { mode: a.mode, x: Math.round(a.x || ADMIN_HOME.x), y: Math.round(a.y || ADMIN_HOME.y),
        home: { ...ADMIN_HOME }, visible: this.adminVisible(), near: this.nearAdmin(),
        promptDelayT: Number((a.promptDelayT || 0).toFixed(2)),
        bubble: a.bubble || '', bubbleT: Number((a.bubbleT || 0).toFixed(2)),
        solid: ADMIN_SOLID.active,
        lastSwordKamil: this.lastSwordKamil || null, // v2.7.64 sword = pink button
        // the home square can be circled: open floor on every side
        aroundFree: [0, 1, 2, 3].every((i) => {
          const ang = i * Math.PI / 2;
          return free(ADMIN_HOME.x + Math.cos(ang) * 58, ADMIN_HOME.y + Math.sin(ang) * 58, 15, true);
        }),
        porchLaneFree: free(585, 804, 15, true) && free(620, 804, 15, true),
        distToPorchLane: Math.round(Math.hypot(ADMIN_HOME.x - 585, ADMIN_HOME.y - 804)),
        distToSword: Math.round(Math.hypot(ADMIN_HOME.x - SWORD_HOME.x, ADMIN_HOME.y - SWORD_HOME.y)) };
    }
    // v2.0.47: the idle "tell" of an undiscovered Kamil. It must be
    // EVIDENT something is wrong with the object: big eyes that are
    // open almost all the time (only a blink every ~2.9 s) with
    // pupils that follow Nathaniel up close and dart around
    // otherwise, wrong movement per kind (in _kamil/_kamilDecor),
    // and a periodic MORPH — every ~9-12 s (staggered per Kamil so
    // they never all do it at once) the decoration fades and Kamil
    // himself fades THROUGH it (przenikanie) for ~2 s, then sinks
    // back. Up close (Nathaniel within 210 px) the morph repeats
    // every ~4.6 s so a player standing there cannot miss it.
    // morph is 0..1 (1 = Kamil fully showing through).
    _kamilTell(km, t) {
      let seed = 0;
      for (let i = 0; i < km.id.length; i++) seed = (seed * 31 + km.id.charCodeAt(i)) % 997;
      const period = 8.8 + (seed % 3) * 1.4;
      const ph = (t + seed * 1.37) % period;
      const mStart = period - 2.3, mDur = 2.0;
      let morph = 0;
      if (ph > mStart && ph < mStart + mDur)
        morph = Math.pow(Math.sin((ph - mStart) / mDur * Math.PI), 1.15);
      let distP = 9999;
      if (this.p) {
        distP = Math.hypot(this.p.x - km.x, this.p.y - km.y);
        if (distP < 210) {
          const cp = (t + seed * 0.71) % 4.6;
          if (cp < 1.7) morph = Math.max(morph, Math.pow(Math.sin(cp / 1.7 * Math.PI), 1.15));
        }
      }
      const blink = (t + seed * 0.53) % 2.9;
      const eyeOpen = blink < 0.14 ? 0.12 : 1;
      let lookX, lookY;
      if (this.p && distP < 330) {
        const d = Math.max(1, distP);
        lookX = (this.p.x - km.x) / d * 2.1;
        lookY = (this.p.y - km.y) / d * 1.5;
      } else {
        lookX = Math.sin(t * 1.7 + seed) * 2.1;
        lookY = Math.cos(t * 2.3 + seed * 1.3) * 1.2;
      }
      return { seed, period, phase: ph, morph, eyeOpen, lookX, lookY, distP };
    }
    kamilState() {
      const list = this.kamils || [];
      let minPair = 9999, entranceMin = 9999;
      for (let i = 0; i < list.length; i++) {
        entranceMin = Math.min(entranceMin,
          Math.hypot(list[i].x - BARN_DOOR.x, list[i].y - BARN_DOOR.y),
          Math.hypot(list[i].x - 1246, list[i].y - 765)); // shed opening
        for (let j = i + 1; j < list.length; j++)
          minPair = Math.min(minPair, Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y));
      }
      const snow = list.find((k) => k.id === 'kamil_hop_snow');
      const wreath = list.find((k) => k.id === 'kamil_barn_wreath');
      return { total: list.length, found: this.kamilCount(),
        ids: [...(this.kamilFoundIds || [])],
        pixelT: Number((this.kamilPixelT || 0).toFixed(2)),
        pixelDelayT: Number((this.kamilPixelDelayT || 0).toFixed(2)),
        last: this.lastKamil || null,
        admin: this.adminState(), // v2.7.49
        // v2.0.47 QA: separation + entrances + live tell of each Kamil
        minPairDist: Math.round(minPair),
        entranceMinDist: Math.round(entranceMin),
        snowWreathDist: (snow && wreath)
          ? Math.round(Math.hypot(snow.x - wreath.x, snow.y - wreath.y)) : null,
        list: list.map((km) => { const tell = this._kamilTell(km, this.time || 0);
          return { id: km.id, kind: km.kind,
            x: km.x, y: km.y, found: !!km.found, eyes: !!km.eyes,
            morphT: Number((km.morphT || 0).toFixed(2)),
            morphPeek: Number(tell.morph.toFixed(2)),
            eyeOpen: tell.eyeOpen,
            lookX: Number(tell.lookX.toFixed(2)), lookY: Number(tell.lookY.toFixed(2)),
            approachFree: free(km.x, km.y + 46, 15, true) || free(km.x + 46, km.y, 15, true) ||
              free(km.x - 46, km.y, 15, true) || free(km.x, km.y - 46, 15, true) }; }) };
    }
    // ---------- v2.0.28: boar sled quest ----------
    _downBoar() { return (this.boars || []).find((b) => b.down && b.questDown && !b.loaded) || null; } // v2.0.29 only the quest boar loads
    _loadedBoar() { return (this.boars || []).find((b) => b.loaded) || null; }
    nearYardSled() {
      const sl = this.yardSled;
      // v2.0.43: parked empty ('yard') or parked with the boar on
      // top ('parkedLoaded') — both can be attached again.
      return !!(sl && (sl.state === 'yard' || sl.state === 'parkedLoaded') &&
        this.p && Math.hypot(sl.x - this.p.x, sl.y - this.p.y) < 82);
    }
    // v2.0.43: sled attached to Nathaniel (empty or boar-loaded)
    sledAttached() {
      const sl = this.yardSled;
      return !!(sl && (sl.state === 'carried' || sl.state === 'loaded'));
    }
    nearDownBoar() {
      const b = this._downBoar();
      return b && this.p && Math.hypot(b.x - this.p.x, b.y - this.p.y) < 96 ? b : null;
    }
    takeYardSled() {
      const sl = this.yardSled;
      if (!sl || (sl.state !== 'yard' && sl.state !== 'parkedLoaded') || !this.p) return false;
      if (this.machineAttached()) { this.say('Place the candy machine first! 🍭'); return false; } // v2.7.66 one tow at a time
      // v2.0.43: re-attaching a parked boar sled resumes the drag
      // exactly where it was left, boar still lying on top.
      const withBoar = sl.state === 'parkedLoaded';
      sl.state = withBoar ? 'loaded' : 'carried';
      sl.vx = 0; sl.vy = 0;
      sl.trail = [{ x: this.p.x, y: this.p.y }, { x: sl.x, y: sl.y }];
      this.say(withBoar ? 'Heave! Boar sled again! 🐗🛷' : 'Got the sled! 🛷');
      this.float(sl.x, sl.y - 38, withBoar ? '🐗🛷' : '🛷', '#dff2ff');
      return true;
    }
    // v2.0.43: detach (odpiąć) is ALWAYS possible while the sled is
    // attached — empty or with the boar on it. The sled stays
    // exactly where it was unhitched (boar still lying on top of a
    // loaded one) and the yard keeps it there: popping into the
    // house and back out never moves it (worldBuilt, v2.0.39).
    dropYardSled() {
      const sl = this.yardSled;
      if (!sl || (sl.state !== 'carried' && sl.state !== 'loaded')) return false;
      const withBoar = sl.state === 'loaded';
      sl.state = withBoar ? 'parkedLoaded' : 'yard';
      sl.vx = 0; sl.vy = 0; sl.trail = [];
      if (withBoar) {
        const b = this._loadedBoar();
        if (b) { b.x = sl.x; b.y = sl.y - 4; b.ang = sl.ang; b.moving = false; b.curSp = 0; }
      }
      this.say(withBoar ? 'Boar parked on the sled! 🐗🛷' : 'Sled parked! 🛷');
      return true;
    }
    loadBoarOnSled() {
      const sl = this.yardSled, b = this._downBoar();
      if (!sl || sl.state !== 'carried' || !b || !this.p) return false;
      if (Math.hypot(b.x - this.p.x, b.y - this.p.y) > 118) { this.say('Get closer to the boar! 🐗'); return false; }
      sl.state = 'loaded'; sl.boarId = b.id; b.loaded = true; b.moving = false; b.curSp = 0;
      b.x = sl.x; b.y = sl.y - 4;
      this.say('Heave! Boar loaded! 🐗🛷');
      this.float(b.x, b.y - 46, '🐗🛷', '#ffe866');
      this.stars(b.x, b.y - 10, '#ffffff', 12);
      return true;
    }
    // Tap the yard sled / the downed boar (canvas tap path in game.js).
    tapSledAt(wx, wy) {
      if (!this.p || this.fleeing || this._isPlayerDown()) return false;
      const sl = this.yardSled;
      if (sl && sl.state !== 'gone' && Math.hypot(sl.x - wx, sl.y - wy) < 60) {
        if (sl.state === 'yard' || sl.state === 'parkedLoaded') {
          if (Math.hypot(sl.x - this.p.x, sl.y - this.p.y) < 155) this.takeYardSled();
          else this.say('The sled! Get closer! 🛷');
        } else if (sl.state === 'carried' || sl.state === 'loaded') this.dropYardSled(); // v2.0.43: tap always detaches, boar or not
        return true;
      }
      const down = this._downBoar();
      if (down && Math.hypot(down.x - wx, down.y - (wy + 6)) < 62) {
        if (sl && sl.state === 'carried') this.loadBoarOnSled();
        else this.say('I need the sled! 🛷');
        return true;
      }
      if (sl && sl.state === 'carried') {
        const live = (this.boars || []).find((b) => b.alive && !b.trapped &&
          Math.hypot(b.x - wx, b.y - (wy + 6)) < 56);
        if (live) { this.say('Too lively! Defeat him first! 🐗'); return true; }
      }
      return false;
    }
    // v2.0.31: the whole sled body collides, not just its centre.
    // Footprint samples (corners + edge mids of the drawn 76x32
    // sled) must all be in free space: buildings, fences, trees,
    // porch rails, pens, props — everything free() knows — plus
    // the yard tables/benches, which free(allowPool) lets Nathaniel
    // climb over but a sled must bounce off. The frozen pool/rink
    // stay slideable surfaces, not walls.
    _sledFootprintFree(x, y, ang) {
      const fx = Math.cos(ang), fy = Math.sin(ang);
      const px = -fy, py = fx;
      const pts = [[0, 0], [28, 0], [-28, 0], [0, 12], [0, -12],
        [28, 12], [28, -12], [-28, 12], [-28, -12]];
      for (const [a, b] of pts) {
        const sx = x + fx * a + px * b, sy = y + fy * a + py * b;
        if (!free(sx, sy, 6, true)) return false;
        for (const tb of YARD_TABLES) {
          if (Math.hypot(sx - tb.x, sy - tb.y) < tb.r + 6) return false;
        }
        for (const bn of YARD_BENCHES) {
          if (sx > bn.x - 6 && sx < bn.x + bn.w + 6 &&
              sy > bn.y - 6 && sy < bn.y + bn.h + 6) return false;
        }
      }
      return true;
    }
    // v2.0.31: the sled never slides under Nathaniel. Keep a body
    // gap: push the sled out (bouncing its velocity off him), slide
    // it sideways if pinned, and only as a last resort nudge him —
    // never wedge either of them into an obstacle.
    _separateSledFromPlayer(loaded) {
      const sl = this.yardSled, p = this.p;
      const minDist = loaded ? 48 : 42;
      let dx = sl.x - p.x, dy = sl.y - p.y;
      let dist = Math.hypot(dx, dy);
      if (dist >= minDist) return;
      if (dist < 0.01) { dx = -Math.cos(p.facing); dy = -Math.sin(p.facing); dist = 1; }
      const ux = dx / dist, uy = dy / dist;
      // bounce: kill/reflect sled velocity toward Nathaniel
      const vToward = -(sl.vx * ux + sl.vy * uy);
      if (vToward > 0) {
        sl.vx += ux * vToward * 1.4;
        sl.vy += uy * vToward * 1.4;
      }
      const tx = p.x + ux * minDist, ty = p.y + uy * minDist;
      if (this._sledFootprintFree(tx, ty, sl.ang)) { sl.x = tx; sl.y = ty; return; }
      // pinned against an obstacle: slide sideways along it
      for (const side of [1, -1]) {
        const sx = tx - uy * side * 18, sy = ty + ux * side * 18;
        if (this._sledFootprintFree(sx, sy, sl.ang) &&
            Math.hypot(sx - p.x, sy - p.y) >= minDist - 6) { sl.x = sx; sl.y = sy; return; }
      }
      // last resort: Nathaniel steps back, if that spot is free —
      // but never while he is knocked down: a lying boy does not
      // get shoved around by his own sled, the sled just stops.
      if (this._isPlayerDown()) { sl.vx = 0; sl.vy = 0; return; }
      const bx = sl.x - ux * minDist, by = sl.y - uy * minDist;
      if (free(bx, by, p.r, true)) { p.x = bx; p.y = by; }
    }
    _updateYardSled(dt) {
      const sl = this.yardSled, p = this.p;
      if (!sl || !p || (sl.state !== 'carried' && sl.state !== 'loaded')) return;
      // v2.0.29 REAL sled physics. The sled is a mass on a rope:
      // Nathaniel pulls, the rope only pulls when stretched, snow
      // friction and runner grip do the rest.
      //   LOADED (boar aboard): heavy — slow to get moving, big
      //     inertia (glides on, swings wide), low runner grip and a
      //     slow heading change = a large turning radius.
      //   EMPTY: light — jumps after him, stops quickly, grips and
      //     turns tightly.
      const loaded = sl.state === 'loaded';
      const P = loaded
        ? { rope: 58, spring: 11, maxAccel: 240, damp: 0.5, grip: 1.0, turn: 1.45, maxSp: 155 }
        : { rope: 46, spring: 24, maxAccel: 820, damp: 2.4, grip: 4.6, turn: 4.0, maxSp: 245 };
      if (sl.vx == null) { sl.vx = 0; sl.vy = 0; }
      const steps = 2, h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const dx = p.x - sl.x, dy = p.y - sl.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        if (dist > P.rope) {
          const pull = Math.min(P.maxAccel, P.spring * (dist - P.rope));
          sl.vx += (dx / dist) * pull * h;
          sl.vy += (dy / dist) * pull * h;
        }
        // runner grip: velocity sideways to the runners bleeds off;
        // a loaded sled keeps sliding sideways (wide swing)
        const fx = Math.cos(sl.ang), fy = Math.sin(sl.ang);
        const vFwd = sl.vx * fx + sl.vy * fy;
        const latX = sl.vx - vFwd * fx, latY = sl.vy - vFwd * fy;
        const gripK = 1 - Math.exp(-P.grip * h);
        sl.vx -= latX * gripK; sl.vy -= latY * gripK;
        // snow friction
        const dampK = Math.exp(-P.damp * h);
        sl.vx *= dampK; sl.vy *= dampK;
        const sp = Math.hypot(sl.vx, sl.vy);
        if (sp > P.maxSp) { sl.vx *= P.maxSp / sp; sl.vy *= P.maxSp / sp; }
        if (sp < 5 && dist <= P.rope + 6) { sl.vx = 0; sl.vy = 0; } // settled
        // v2.0.31 integrate with whole-body collision: axis-separated
        // so it slides along fences/walls/trees/furniture, and the
        // blocked axis BOUNCES back instead of entering or wedging.
        const bounce = loaded ? 0.32 : 0.45;
        const nx = sl.x + sl.vx * h, ny = sl.y + sl.vy * h;
        if (this._sledFootprintFree(nx, sl.y, sl.ang)) sl.x = nx;
        else sl.vx = Math.abs(sl.vx) > 28 ? -sl.vx * bounce : 0;
        if (this._sledFootprintFree(sl.x, ny, sl.ang)) sl.y = ny;
        else sl.vy = Math.abs(sl.vy) > 28 ? -sl.vy * bounce : 0;
        // never under Nathaniel
        this._separateSledFromPlayer(loaded);
        // rope hard limit: it can stretch, never snap or drag the
        // sled through a wall — only reposition into free space,
        // keeping the body gap from Nathaniel
        const hx = p.x - sl.x, hy = p.y - sl.y, hd = Math.hypot(hx, hy);
        const hardMax = P.rope + (loaded ? 64 : 44);
        if (hd > hardMax) {
          const cx = p.x - (hx / hd) * hardMax, cy = p.y - (hy / hd) * hardMax;
          if (this._sledFootprintFree(cx, cy, sl.ang)) { sl.x = cx; sl.y = cy; }
          else if (this._sledFootprintFree(cx, sl.y, sl.ang)) sl.x = cx;
          else if (this._sledFootprintFree(sl.x, cy, sl.ang)) sl.y = cy;
          this._separateSledFromPlayer(loaded);
        }
      }
      sl.moveSp = Math.hypot(sl.vx, sl.vy);
      let wantAng = null;
      if (sl.moveSp > 14) {
        sl.moveAng = Math.atan2(sl.vy, sl.vx);
        // heading chases travel direction at the mass's turn rate:
        // loaded = wide lazy arc, empty = snappy
        wantAng = wrapAng(turnToward(sl.ang, sl.moveAng, P.turn * dt));
      } else if (Math.hypot(p.x - sl.x, p.y - sl.y) > 34) {
        wantAng = wrapAng(turnToward(sl.ang, Math.atan2(p.y - sl.y, p.x - sl.x), P.turn * 1.6 * dt));
      }
      if (wantAng != null) {
        // v2.0.31: turning must not swing a corner into an obstacle;
        // try the full turn, then half, else keep the heading.
        if (this._sledFootprintFree(sl.x, sl.y, wantAng)) sl.ang = wantAng;
        else {
          const half = wrapAng(sl.ang + wrapAng(wantAng - sl.ang) * 0.5);
          if (this._sledFootprintFree(sl.x, sl.y, half)) sl.ang = half;
        }
      }
      this._separateSledFromPlayer(loaded);
      this._sledKnockIceKids(); // v2.7.61 sled vs skating kids
      const b = this._loadedBoar();
      if (b) { b.x = sl.x; b.y = sl.y - 4; b.ang = sl.ang; b.dir = dirOf(sl.ang); b.moving = false; }
    }
    // v2.7.61: a moving sled on the ice rink KNOCKS a skating
    // kid over. The whole sled body counts (oriented footprint,
    // not just its centre): empty or boar-loaded, once it is
    // actually sliding it bowls the kid flat, he slides off on
    // the ice with stars round his head and gives up chasing
    // for a while. A parked/slow sled just nudges nobody — the
    // speed gate keeps standing next to a kid harmless, and a
    // per-kid cooldown stops chain knock-downs while he gets up.
    _sledKnockIceKids() {
      const sl = this.yardSled;
      if (!sl || (sl.state !== 'carried' && sl.state !== 'loaded')) return 0;
      const sp = Math.hypot(sl.vx || 0, sl.vy || 0);
      if (sp < 52) return 0;
      const fx = Math.cos(sl.ang), fy = Math.sin(sl.ang);
      let knocked = 0;
      for (const k of this.iceKids || []) {
        if (k.state === 'fallen' || (k.sledHitCd || 0) > 0) continue;
        if (!onIceField(k.x, k.y)) continue; // rink only, as asked
        const dx = k.x - sl.x, dy = k.y - sl.y;
        const along = dx * fx + dy * fy;
        const across = -dx * fy + dy * fx;
        if (Math.abs(along) > 48 || Math.abs(across) > 31) continue;
        const d = Math.hypot(dx, dy) || 1;
        k.state = 'fallen';
        k.fallT = 1.5;
        k.giveUpT = Math.max(k.giveUpT || 0, 7);
        k.attackCd = Math.max(k.attackCd || 0, 7);
        k.sledHitCd = 3;
        k.afterFall = null;
        k.vx = (sl.vx || 0) * 1.12 + (dx / d) * 95;
        k.vy = (sl.vy || 0) * 1.12 + (dy / d) * 95;
        k.curSp = 0;
        this.sledKidKnockdowns = (this.sledKidKnockdowns || 0) + 1;
        knocked++;
        this.float(k.x, k.y - 42, '💫🛷', '#dff6ff');
        this.stars(k.x, k.y + 6, '#ffffff', 12);
        this._iceSound(k);
        if (this.audio && this.audio.sfxCrash) this.audio.sfxCrash();
        sl.vx *= 0.74; sl.vy *= 0.74; // the sled feels the bump too
      }
      return knocked;
    }
    // v2.0.41: park the boar sled in its safe playground spot
    // after delivery (game.js boar scene calls this instead of
    // making it vanish at the door).
    parkYardSled() {
      const sl = this.yardSled;
      if (!sl) return null;
      sl.x = YARD_SLED_PARK.x; sl.y = YARD_SLED_PARK.y;
      sl.ang = YARD_SLED_PARK.ang; sl.vx = 0; sl.vy = 0;
      sl.state = 'yard'; sl.boarId = null; sl.trail = [];
      return { x: sl.x, y: sl.y, state: sl.state,
        footprintFree: this._sledFootprintFree(sl.x, sl.y, sl.ang) };
    }
    sledQuestState() {
      const sl = this.yardSled || {};
      const down = this._downBoar(), loaded = this._loadedBoar();
      return { state: sl.state || 'gone', x: Math.round(sl.x || 0), y: Math.round(sl.y || 0),
        home: { ...YARD_SLED_HOME }, park: { ...YARD_SLED_PARK },
        questDone: !!this.boarQuestDone,
        deliveries: this.boarSledDeliveries || 0,
        downBoar: down ? { id: down.id, x: Math.round(down.x), y: Math.round(down.y) } : null,
        loadedBoar: loaded ? { id: loaded.id, x: Math.round(loaded.x), y: Math.round(loaded.y) } : null,
        nearSled: this.p ? this.nearYardSled() : false,
        ang: Number((sl.ang || 0).toFixed(3)),
        moveAng: sl.moveAng == null ? null : Number(sl.moveAng.toFixed(3)),
        moveSp: Math.round(sl.moveSp || 0), boarOnTop: true,
        speedCap: sl.state === 'loaded' ? 94 : sl.state === 'carried' ? 168 : null,
        sledVx: Math.round(sl.vx || 0), sledVy: Math.round(sl.vy || 0),
        ropeDist: this.p ? Math.round(Math.hypot(this.p.x - sl.x, this.p.y - sl.y)) : null,
        footprintFree: sl.state && sl.state !== 'gone'
          ? this._sledFootprintFree(sl.x, sl.y, sl.ang || 0) : null,
        minPlayerDist: sl.state === 'loaded' ? 48 : 42,
        physics: sl.state === 'loaded' ? 'heavy' : sl.state === 'carried' ? 'light' : null,
        // v2.0.43 QA: detach/attach + hill ride gate + rink lamps
        attached: this.sledAttached(),
        parkedLoaded: sl.state === 'parkedLoaded',
        boarOnParkedSled: sl.state === 'parkedLoaded' && !!loaded &&
          Math.round(loaded.x) === Math.round(sl.x),
        nearHill: this.p ? this.nearSled() : false,
        rideReady: !!(this.p && this.nearSled() && sl.state === 'carried'),
        rinkLamps: RINK_LAMPS.map((lp) => ({ x: lp.x, y: lp.y, r: LAMP_R,
          baseBlocked: !free(lp.x, lp.y, 15, true),
          behindFree: free(lp.x, lp.y - 26, 15, true),
          frontFree: free(lp.x - 18, lp.y + 20, 15, true), // diagonal: clear of the rink parent by the NE lamp
          sideFree: free(lp.x + 26, lp.y, 15, true),
          sledSampleBlocked: !free(lp.x, lp.y, 6, true),
          sledBehindFree: free(lp.x, lp.y - 16, 6, true) })) };
    }
    // ---------- v2.0.26: Cioci's outdoor visit ----------
    // Every 2 minutes (timer in game.js) Cioci comes out of the
    // house, tracks Nathaniel down wherever he is outside (yard,
    // rink field, snow playground — through the proper gates,
    // steering around every obstacle), greets him with a bubble
    // (NO voice), stands a moment, follows him for a few seconds,
    // complains about the cold in a bubble, and walks back home.
    // She is a separate yard entity: the indoor Cioci NPC and the
    // kurde/Boo/euro loop are completely untouched.
    startCiociVisit() {
      if (this.cioci || !this.p) return false;
      const pick = (arr, last) => {
        let i = Math.floor(Math.random() * arr.length);
        if (arr.length > 1 && i === last) i = (i + 1) % arr.length;
        return i;
      };
      this._ciociLineIdx = pick(CIOCI_LINES, this._ciociLineIdx);
      this._ciociColdIdx = pick(CIOCI_COLD_LINES, this._ciociColdIdx);
      this._ciociBoarIdx = pick(CIOCI_BOAR_LINES, this._ciociBoarIdx); // v2.7.52 never same boar clip twice in a row
      this.cioci = {
        x: SPAWN.x, y: SPAWN.y, r: 16, ang: Math.PI, curSp: 0, walk: 0,
        dir: 'left', moving: false, phase: 'exit', phaseT: 0, seekT: 0,
        bubble: '', bubbleT: 0, route: [], routeZone: null,
        path: null, pathT: 0, avoidSide: 0, avoidT: 0,
        line: CIOCI_LINES[this._ciociLineIdx],
        coldLine: CIOCI_COLD_LINES[this._ciociColdIdx],
        boarLine: CIOCI_BOAR_LINES[this._ciociBoarIdx],
        greeted: false, saidCold: false, fledBoars: false, scoopT: 0,
        returnT: 0, progT: 0, stuckN: 0, recovered: false, pathGoal: null, bestHome: null, winBestHome: null,
        minBoarDist: 9999, usedRoadGap: false, routeLog: [],
      };
      return true;
    }
    // v2.0.28: Cioci speaks with her recorded clips. Same-speaker
    // rule in the mixer means she never talks over herself; the
    // newest line is the loud one, older voices duck under it.
    // v2.0.32: Grok's regenerated pack (see CIOCI_OUTDOOR_VOICE).
    _ciociSay(c, line, bubbleT) {
      if (!c || !line) return;
      c.bubble = line.text; c.bubbleT = bubbleT || 3.8;
      c.lastVoice = CIOCI_OUTDOOR_VOICE ? line.voice : null;
      if (!CIOCI_OUTDOOR_VOICE) return;
      // v2.0.29: her voice fades and muffles with distance like every
      // other outdoor sound — no shouting across the whole yard.
      // v2.0.33: LIVE — approaching her mid-line makes the rest of
      // it louder and clearer; popping indoors silences her.
      const vol = this.spatialAt(c.x, c.y).vol;
      const volumeFn = () => (this.active ? this.spatialAt(c.x, c.y).vol : 0);
      if (this.audio.playVoice) this.audio.playVoice(line.voice, { priority: true, recordedOnly: true, volume: vol, volumeFn });
      else if (this.audio.speak) this.audio.speak(line.voice, true, null, vol, true, volumeFn);
    }

    // ---------- v2.0.35: Uncle Remek + hopscotch girls ----------
    // One voice path for the new yard NPCs: bubble + recorded clip
    // through the priority mixer (newest loudest, older ducked, the
    // same speaker never doubles), spatial volume that follows
    // Nathaniel live while the line plays (v2.0.33 rule).
    // v2.0.37: the girls share one voice lane in the mixer — the
    // second girl WAITS for the first to finish instead of starting
    // on a fixed timer mid-clip, repeats inside the cooldown are
    // refused, and the bubble pops when the voice actually starts
    // (onStart), not when it was queued. A refused repeat still
    // flashes a short bubble so a tap never feels dead, but the
    // clip itself is not replayed.
    _npcSay(ent, line, opts = {}) {
      if (!ent || !line) return false;
      // v2.7.82: Remek, the girls and Mr Fix-It are YARD people.
      // While Nathaniel is in the village they do not start a
      // line at all — no bubble, no voice queued up to greet him
      // from another scene. (Cioci has her own path: she walks
      // to the village with him, so her lines stay legitimate.)
      if (this.p && this.inVillage(this.p.x, this.p.y)) return false;
      const showBubble = () => {
        ent.bubble = line.bubble; ent.bubbleT = opts.bubbleT || 3.6;
        ent.lastVoice = line.voice;
        this._facePlayer(ent);
      };
      const vol = this.spatialAt(ent.x, ent.y).vol;
      const volumeFn = () => (this.active ? this.spatialAt(ent.x, ent.y).vol : 0);
      // v2.0.39: hearing gate (Mr Fix-It) — beyond earshot there is
      // no voice at all, only the bubble for whoever can see him;
      // indoors Nathaniel hears nothing of the yard.
      if (opts.hearingGate && (!this.active || vol <= 0.03)) {
        ent.bubble = line.bubble; ent.bubbleT = opts.bubbleT || 3.6;
        return false;
      }
      let accepted = false;
      if (this.audio.playVoice) accepted = this.audio.playVoice(line.voice,
        { priority: !opts.ambient, recordedOnly: true, volume: vol, volumeFn, onStart: showBubble });
      else if (this.audio.speak) accepted = this.audio.speak(line.voice, !opts.ambient, null, vol, true, volumeFn, showBubble);
      if (!accepted) { // repeat on cooldown: short silent bubble only
        ent.bubble = line.bubble; ent.bubbleT = Math.min(opts.bubbleT || 3.6, 1.8);
        this._facePlayer(ent);
      }
      return accepted;
    }
    _facePlayer(ent) {
      if (this.p) ent.ang = Math.atan2(this.p.y - ent.y, this.p.x - ent.x);
    }
    _shedProps() {
      return PROPS.filter((pr) => pr.x > SHED.x && pr.x < SHED.x + SHED.w &&
        pr.y > SHED.y && pr.y < SHED.y + SHED.h);
    }
    // Nathaniel smashed something in Remek's shed: he stops work,
    // turns, shakes a fist and tells him off — louder every time.
    // Smashing the lot earns €2 once per round ("for the show").
    _remekSmash(n) {
      const r = this.remek;
      if (!r || n <= 0) return;
      r.smashCount += n;
      r.state = 'react'; r.reactT = 2.8; r.kurdeT = 0.9; r.working = false;
      this._facePlayer(r);
      const alive = this._shedProps().filter((pr) => pr.alive).length;
      if (alive === 0) {
        if (!this.remekPaid) {
          this.remekPaid = true;
          if (this.onGainEuros) this.onGainEuros(2, 'remek');
          this.float(r.x, r.y - 52, '+€2 🔨', '#ffe866');
          this.stars(r.x, r.y - 16, '#ffe866', 16);
        }
        this._npcSay(r, REMEK_LINES.all, { bubbleT: 4.2 });
        r.reactCd = 5;
      } else if (r.reactCd <= 0) {
        const key = r.smashCount <= 1 ? 'smash1' : r.smashCount === 2 ? 'smash2' :
          r.smashCount === 3 ? 'smash3' : (r.smashCount % 2 ? 'smash4' : 'smash2');
        this._npcSay(r, REMEK_LINES[key]);
        r.reactCd = 4.2;
      } else {
        r.bubble = 'Oi!! 😤'; r.bubbleT = 1.4; // voice on cooldown, fist still shakes
      }
    }
    _updateRemek(dt) {
      const r = this.remek, p = this.p;
      if (!r || !p) return;
      if (r.bubbleT > 0) r.bubbleT -= dt;
      if (r.reactCd > 0) r.reactCd -= dt;
      if (r.kurdeT > 0) r.kurdeT -= dt;
      if (r.tapCd > 0) r.tapCd -= dt;
      const distP = Math.hypot(p.x - r.x, p.y - r.y);
      if (!r.greeted && this.insideShed() && distP < 300 && !this.fleeing) {
        r.greeted = true;
        r.state = 'react'; r.reactT = 3; r.working = false;
        this._facePlayer(r);
        this._npcSay(r, REMEK_LINES.hello, { bubbleT: 4 });
      }
      if (r.state === 'react') {
        this._facePlayer(r);
        r.reactT -= dt;
        if (r.reactT <= 0) {
          const sp = REMEK_SPOTS[r.spot];
          r.state = Math.hypot(sp.x - r.x, sp.y - r.y) > 8 ? 'walk' : 'work';
          if (r.state === 'work') r.workT = Math.max(r.workT, 7);
        }
      } else if (r.state === 'walk') {
        const sp = REMEK_SPOTS[r.spot];
        const dx = sp.x - r.x, dy = sp.y - r.y, d = Math.hypot(dx, dy);
        r.working = false;
        // v2.7.75: steer() with free() — Remek walks around the
        // unhitched candy machine instead of through its middle;
        // parked on his work spot, he works beside it. Watchdog:
        // wedged in a pocket by the spot (machine + hay + shed
        // wall) he works from where he stands instead of grinding
        // against the cart forever.
        r.progT = (r.progT || 0) + dt;
        if (r.progX == null) { r.progX = r.x; r.progY = r.y; }
        let remekWedged = false;
        if (r.progT >= 2.5) {
          remekWedged = Math.hypot(r.x - r.progX, r.y - r.progY) < 7 && d < 56;
          r.progT = 0; r.progX = r.x; r.progY = r.y;
        }
        if ((d < 8 && !machineCoreHit(r.x, r.y, 14)) ||
            (d < 48 && machineCoreHit(sp.x, sp.y, 14)) ||
            (remekWedged && !machineCoreHit(r.x, r.y, 14))) {
          if (d < 8 && free(sp.x, sp.y, 14)) { r.x = sp.x; r.y = sp.y; }
          const remekPushed = machinePushOut(r.x, r.y, 14);
          if (remekPushed) { r.x = remekPushed.x; r.y = remekPushed.y; }
          r.curSp = 0; r.progX = null; r.state = 'work'; r.workT = 11 + Math.random() * 6;
        }
        else if (distP > 40) { // never shoves through Nathaniel
          steer(r, Math.atan2(dy, dx),
            machineCoreHit(r.x, r.y, 14) ? 112 : Math.min(58, 22 + d * 1.6),
            dt, 14, (x, y, rr) => free(x, y, rr), { turn: 3.0, accel: 520, look: 68 });
          r.walk += dt * 9;
        } else { r.curSp = 0; this._facePlayer(r); }
      } else { // work: hammering/sawing at his spot, glances at Nathaniel up close
        r.working = true;
        const sp = REMEK_SPOTS[r.spot];
        r.ang = distP < 78 ? Math.atan2(p.y - r.y, p.x - r.x) : sp.face;
        r.clankT -= dt;
        if (r.clankT <= 0) { r.clankT = 2.3 + Math.random() * 1.2; this._clank(r); }
        r.workT -= dt;
        if (r.workT <= 0) { r.spot = (r.spot + 1) % REMEK_SPOTS.length; r.state = 'walk'; }
        // quiet muttering to himself while Nathaniel is in the shed
        if (this.insideShed() && !this.fleeing) {
          r.ambientT -= dt;
          if (r.ambientT <= 0) {
            r.ambientT = 26 + Math.random() * 10;
            if (r.reactCd <= 0 && r.bubbleT <= 0)
              this._npcSay(r, REMEK_LINES.ambient, { ambient: true, bubbleT: 3 });
          }
        }
      }
      // soft separation: Nathaniel never stands inside Uncle Remek
      if (!this.fleeing && distP > 0.01 && distP < 32)
        move(p, ((p.x - r.x) / distP) * (32 - distP), ((p.y - r.y) / distP) * (32 - distP), p.r, true);
    }
    _girlWalkTo(g, x, y, after) {
      g.tx = x; g.ty = y; g.after = after || null; g.state = 'walkTo';
      g.progX = null; g.progT = 0; g.curSp = 0; // v2.7.75 fresh steer + watchdog
    }
    _girlsResume() {
      // back to their own game: Oliwia hops from square 1, Lena watches
      const [o, l] = this.girls;
      o.role = 'hop'; o.sq = 0; o.dir = 1;
      const st0 = hopStand(HOP_SQUARES[0]);
      this._girlWalkTo(o, st0.x, st0.y,
        () => { o.state = 'hopPause'; o.pauseT = 0.7; o.ang = 0; });
      l.role = 'watch';
      this._girlWalkTo(l, GIRL_IDLE_WATCH.x, GIRL_IDLE_WATCH.y, () => { l.state = 'watch'; });
      this.hopGame.phase = 'idle'; this.hopGame.next = 1;
    }
    _hopSquareAt(x, y) {
      // v2.0.45: judged by Nathaniel's FEET (shadow ~19 px below his
      // sprite centre), so standing with his feet in the middle of
      // the square counts — same centre rule as the girls.
      const feetY = y + 19;
      for (const sq of HOP_SQUARES)
        if (Math.abs(x - sq.cx) <= 17 && Math.abs(feetY - sq.cy) <= 20) return sq.n;
      return 0;
    }
    _hopComplete() {
      const hg = this.hopGame;
      hg.phase = 'celebrate'; hg.resumeT = 3.4;
      for (const g of this.girls) { g.jumpT = 1.6; g.clapT = 1.6; this._facePlayer(g); }
      this.stars(this.p.x, this.p.y - 18, '#ffe866', 22);
      this.float(this.p.x, this.p.y - 56, 'TEN! 🎉', '#ffe866');
      if (!this.hopPaid) {
        this.hopPaid = true;
        if (this.onGainEuros) this.onGainEuros(2, 'hopscotch');
        this._npcSay(this.girls[0], GIRL_LINES.oliwia.cheer, { bubbleT: 4 });
        // v2.0.37: queued in the mixer, starts when Oliwia finishes
        this._npcSay(this.girls[1], GIRL_LINES.lena.cheer);
      } else {
        this._npcSay(this.girls[1], GIRL_LINES.lena.cheer, { bubbleT: 3.6 });
        this._npcSay(this.girls[0], GIRL_LINES.oliwia.tap);
      }
    }
    _updateGirls(dt) {
      const hg = this.hopGame, p = this.p;
      if (!this.girls || !p) return;
      if (this.npcSwordCd > 0) this.npcSwordCd -= dt;
      // v2.0.37: no fixed-timer second lines any more — the mixer's
      // girls' lane queues them until the first girl finishes.
      // the thrown stone arcs onto square 10 when Nathaniel's turn starts
      const st = hg.stone;
      if (st.t < 1) {
        st.t = Math.min(1, st.t + dt / 0.55);
        st.x = st.fromX + (st.tx - st.fromX) * st.t;
        st.y = st.fromY + (st.ty - st.fromY) * st.t - Math.sin(st.t * Math.PI) * 26;
      }
      if (hg.oopsCd > 0) hg.oopsCd -= dt;
      if (hg.phase === 'intro') {
        hg.introT -= dt;
        if (hg.introT <= 0) { hg.phase = 'active'; hg.next = 1; hg.awayT = 0; }
      } else if (hg.phase === 'celebrate') {
        hg.resumeT -= dt;
        if (hg.resumeT <= 0) this._girlsResume();
      } else if (hg.phase === 'active' && !this.fleeing && !this._isPlayerDown()) {
        if (Math.hypot(p.x - HOP_CENTRE.x, p.y - HOP_CENTRE.y) > 470) {
          hg.awayT += dt;
          if (hg.awayT > 2.5) { // wandered off mid-game: girls carry on without him
            const l = this.girls[1];
            l.bubble = 'Come back soon, Nathaniel! 👋'; l.bubbleT = 3;
            this._girlsResume();
          }
        } else {
          hg.awayT = 0;
          const n = this._hopSquareAt(p.x, p.y);
          if (n === hg.next) {
            this.float(p.x, p.y - 48, n + '! 🎲', '#ffe866');
            this._tone('sine', 560 + n * 55, 700 + n * 55, 0.16, 0.16, p);
            p.hop = Math.max(p.hop || 0, 0.3); // a proper little hop
            for (const g of this.girls) g.clapT = 0.8;
            hg.next++;
            if (hg.next > 10) this._hopComplete();
          } else if (n > 0 && n !== hg.next - 1 && hg.oopsCd <= 0) {
            hg.oopsCd = 2.6; hg.next = 1;
            const g = this.girls[Math.random() < 0.5 ? 0 : 1];
            this._facePlayer(g);
            this._npcSay(g, GIRL_LINES[g.id].oops);
            this.float(p.x, p.y - 48, 'Oops! 🙈', '#ffb3c8');
          }
        }
      }
      for (const g of this.girls) {
        if (g.bubbleT > 0) g.bubbleT -= dt;
        if (g.tapCd > 0) g.tapCd -= dt;
        if (g.clapT > 0) g.clapT -= dt;
        if (g.jumpT > 0) g.jumpT -= dt;
        g.bounce = 0;
        if (g.state === 'walkTo') {
          const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy);
          // v2.7.75: steer() with free() — she arcs around the
          // unhitched candy machine (and every other solid) instead
          // of walking straight through its middle. If the machine
          // is parked on her spot she stops beside it, never inside.
          g.progT = (g.progT || 0) + dt;
          if (g.progX == null) { g.progX = g.x; g.progY = g.y; }
          let girlWedged = false;
          if (g.progT >= 2.5) {
            girlWedged = Math.hypot(g.x - g.progX, g.y - g.progY) < 7 && d < 64;
            g.progT = 0; g.progX = g.x; g.progY = g.y;
          }
          if ((d < 9 && !machineCoreHit(g.x, g.y, 12)) ||
              (d < 46 && machineCoreHit(g.tx, g.ty, 12)) ||
              (girlWedged && !machineCoreHit(g.x, g.y, 12))) {
            if (d < 9 && free(g.tx, g.ty, 12)) { g.x = g.tx; g.y = g.ty; }
            const girlPushed = machinePushOut(g.x, g.y, 12);
            if (girlPushed) { g.x = girlPushed.x; g.y = girlPushed.y; }
            g.curSp = 0; g.progX = null;
            const after = g.after; g.after = null;
            if (after) after(); else g.state = 'watch';
          } else {
            steer(g, Math.atan2(dy, dx), Math.min(98, 26 + d * 2.4),
              dt, 12, (x, y, r) => free(x, y, r), { turn: 3.2, accel: 620, look: 72 });
            g.walk += dt * 11;
          }
        } else if (g.state === 'hopPause') {
          g.bounce = Math.abs(Math.sin(this.time * 7 + g.sq)) * 3;
          g.ang = g.dir > 0 ? 0 : Math.PI;
          g.pauseT -= dt;
          if (g.pauseT <= 0) {
            const nextSq = g.sq + g.dir;
            if (nextSq < 0) { // back at square 1: swap turns with her sister
              const other = this.girls.find((it) => it !== g);
              g.role = 'watch'; other.role = 'hop'; other.sq = 0; other.dir = 1;
              this._girlWalkTo(g, GIRL_IDLE_WATCH.x, GIRL_IDLE_WATCH.y, () => { g.state = 'watch'; });
              const st1 = hopStand(HOP_SQUARES[0]);
              this._girlWalkTo(other, st1.x, st1.y,
                () => { other.state = 'hopPause'; other.pauseT = 0.8; other.ang = 0; });
            } else {
              const stN = hopStand(HOP_SQUARES[nextSq]);
              // v2.7.75: the candy machine parked on the court
              // blocks the square — she waits (bouncing) instead of
              // hopping into/through it; moving it unblocks her.
              if (machineCoreHit(stN.x, stN.y, 10)) { g.pauseT = 0.45; }
              else {
                g.fromX = g.x; g.fromY = g.y;
                g.tx = stN.x; g.ty = stN.y; // v2.0.45 land feet-centre
                g.hopT = 0; g.state = 'hopping'; g.pendingSq = nextSq;
              }
            }
          }
        } else if (g.state === 'hopping') {
          g.hopT += dt / 0.42;
          const f = Math.min(1, g.hopT);
          g.x = g.fromX + (g.tx - g.fromX) * f;
          g.y = g.fromY + (g.ty - g.fromY) * f;
          g.ang = Math.atan2(g.ty - g.fromY, g.tx - g.fromX);
          if (f >= 1) {
            const pushed = machinePushOut(g.x, g.y, 12); // v2.7.75 never land inside the machine
            if (pushed) { g.x = pushed.x; g.y = pushed.y; }
            g.sq = g.pendingSq;
            if (g.sq === HOP_SQUARES.length - 1) {
              g.dir = -1; g.pauseT = 1.1; // ten! turn around
              const other = this.girls.find((it) => it !== g);
              if (other) other.clapT = 1;
              this.float(g.x, g.y - 46, '10! 🎉', '#ffd1e3');
            } else g.pauseT = 0.5;
            g.state = 'hopPause';
          }
        } else if (g.state === 'startle') {
          g.startleT -= dt;
          g.bounce = Math.abs(Math.sin(this.time * 14)) * 5;
          this._facePlayer(g);
          if (g.startleT <= 0) {
            const resume = g.resume; g.resume = null;
            if (resume) resume();
            else g.state = 'watch';
          }
        } else { // watch: face the action (Nathaniel's turn, or her sister)
          if (hg.phase !== 'idle') this._facePlayer(g);
          else {
            const other = this.girls.find((it) => it !== g);
            if (other) g.ang = Math.atan2(other.y - g.y, other.x - g.x);
          }
          g.bounce = g.clapT > 0 ? Math.abs(Math.sin(this.time * 12)) * 4 : 0;
        }
        // soft separation, same as Remek
        const dp = Math.hypot(p.x - g.x, p.y - g.y);
        if (!this.fleeing && dp > 0.01 && dp < 30)
          move(p, ((p.x - g.x) / dp) * (30 - dp), ((p.y - g.y) / dp) * (30 - dp), p.r, true);
      }
    }
    // ---------- v2.0.39: Mr Fix-It rebuilds everything ----------
    _fixitSay(line, opts = {}) {
      const f = this.fixit;
      if (!f || !line) return false;
      return this._npcSay(f, line, { hearingGate: true, bubbleT: opts.bubbleT || 3.8, ambient: !!opts.ambient });
    }
    // A free standing spot beside a round thing he has to repair.
    _fixitStand(tx, ty, rad, inside, bodyR) {
      // inside: barn/shed rect — he stands IN the building he is
      // rebuilding, never poking his hammer through the wall.
      // v2.7.84: of all the free spots around the thing, prefer
      // the one on the DOOR side of a building (and near him
      // outdoors) instead of the first angle that fits — the old
      // first-fit spot kept putting him in the far corner pocket
      // behind the prop, and once the prop was solid again the
      // pocket sealed him in (see _fixitEscapePath).
      const f = this.fixit;
      const door = inside === BARN ? { x: 1236, y: 492 } :
        inside === SHED ? { x: 1246, y: 765 } : null;
      let best = null, bestScore = Infinity;
      for (let k = 0; k < 32; k++) {
        const a = (k / 32) * Math.PI * 2 + 0.4;
        const x = tx + Math.cos(a) * rad, y = ty + Math.sin(a) * rad;
        if (inside && !(x > inside.x + 16 && x < inside.x + inside.w - 16 &&
            y > inside.y + 16 && y < inside.y + inside.h - 16)) continue;
        if (!fixitPassable(x, y, bodyR || 11)) continue; // slim: squeezes between repaired props
        // v2.7.85: a roomy stand spot beats a wedged one — he
        // works beside the thing with air around him, not
        // squeezed onto the neighbouring bale/crate.
        const room = fixitPassable(x, y, 17) ? -34 :
          fixitPassable(x, y, 14) ? -16 : 0;
        const score = room + (door
          ? Math.hypot(x - door.x, y - door.y) * 0.7 +
            (f ? Math.hypot(x - f.x, y - f.y) * 0.3 : 0)
          : (f ? Math.hypot(x - f.x, y - f.y) : 0));
        if (score < bestScore) { bestScore = score; best = { x, y }; }
      }
      return best;
    }
    // Everything currently broken, as repair jobs. The €2 rewards
    // stay once-per-round (remekPaid/hopPaid), so rebuilding can
    // never be farmed — it just makes the yard whole again.
    _fixitJobs() {
      const jobs = [];
      PROPS.forEach((pr, i) => {
        if (pr.alive) return;
        const inside = (pr.x > SHED.x && pr.x < SHED.x + SHED.w && pr.y > SHED.y && pr.y < SHED.y + SHED.h) ? SHED :
          (pr.x > BARN.x && pr.x < BARN.x + BARN.w && pr.y > BARN.y && pr.y < BARN.y + BARN.h) ? BARN : null;
        // v2.7.84: corner props (the NW barn barrel) can end up
        // with NO r=11 standing spot once their neighbours are
        // rebuilt — the job then never existed and the barrel
        // stayed smashed forever. A squeezed r=5 stand spot in
        // the corner still counts; he escape-routes to it.
        const st = this._fixitStand(pr.x, pr.y, pr.r + 36, inside) ||
          (inside && this._fixitStand(pr.x, pr.y, pr.r + 24, inside)) ||
          (inside && this._fixitStand(pr.x, pr.y, pr.r + 28, inside, 5)) ||
          (inside && this._fixitStand(pr.x, pr.y, pr.r + 20, inside, 5));
        if (st) jobs.push({ key: 'prop' + i, kind: 'prop', x: st.x, y: st.y, tx: pr.x, ty: pr.y, tr: pr.r,
          shed: pr.x > SHED.x && pr.x < SHED.x + SHED.w && pr.y > SHED.y && pr.y < SHED.y + SHED.h,
          apply: () => { pr.alive = true; this.propsSmashed = Math.max(0, this.propsSmashed - 1); } });
      });
      SNOW_FIGURES.forEach((sf, i) => {
        if (sf.alive) return;
        const st = this._fixitStand(sf.x, sf.y, sf.r + 36);
        if (st) jobs.push({ key: 'snow' + i, kind: 'snow', x: st.x, y: st.y, tx: sf.x, ty: sf.y, tr: sf.r,
          apply: () => { sf.alive = true; this.snowSmashed = Math.max(0, this.snowSmashed - 1); } });
      });
      FORTS.forEach((ft, i) => {
        if (ft.hp >= 3) return;
        const cx = ft.x + ft.w / 2, cy = ft.y + ft.h / 2;
        const st = this._fixitStand(cx, cy, Math.max(ft.w, ft.h) / 2 + 40);
        if (st) jobs.push({ key: 'fort' + i, kind: 'fort', x: st.x, y: st.y, tx: cx, ty: cy, tr: Math.max(ft.w, ft.h) / 2,
          apply: () => { ft.hp = 3; ft.fallT = 0; } });
      });
      (this.laundry || []).forEach((line, li) => {
        line.items.forEach((it, k) => {
          if (!it.cut) return;
          const pos = laundryItemPos(line, k);
          const st = this._fixitStand(pos.x, pos.y + 58, 26) || { x: pos.x, y: pos.y + 84 };
          jobs.push({ key: 'laundry' + li + '-' + k, kind: 'laundry', x: st.x, y: st.y, tx: pos.x, ty: pos.y, tr: 10,
            apply: () => {
              it.cut = false;
              this.laundryCut = Math.max(0, this.laundryCut - 1);
              const fi = (this.fallenLaundry || []).findIndex((fl) => fl.it === it);
              if (fi >= 0) this.fallenLaundry.splice(fi, 1);
            } });
        });
      });
      return jobs;
    }
    // v2.7.84: which farm building is a point inside, and where
    // is its door? (barn wide west door / shed open west side)
    _fixitBuildingAt(x, y) {
      if (x > BARN.x && x < BARN.x + BARN.w && y > BARN.y && y < BARN.y + BARN.h)
        return { name: 'barn', rect: BARN, door: { x: 1236, y: 492 } };
      if (x > SHED.x && x < SHED.x + SHED.w && y > SHED.y && y < SHED.y + SHED.h)
        return { name: 'shed', rect: SHED, door: { x: 1246, y: 765 } };
      return null;
    }
    // Dense segment check (5 px samples) at an exact body radius.
    _fixitSegDense(x1, y1, x2, y2, r) {
      const d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(d / 5));
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        if (!fixitPassable(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r)) return false;
      }
      return true;
    }
    // Normal whole-world route at his slim r=11, validated end to
    // end. findPath snaps start/goal to the nearest walkable grid
    // cell up to 72 px away — when repaired props seal the pocket
    // he stands in, that cell can be on the OTHER side of a hay
    // bale, the "route" looks fine on the grid and he then walks
    // straight into the bale and wedges there forever (the barn
    // wedge Castiel reported: six repairs in, stuck at the sack
    // for good). The first and last legs are therefore checked in
    // continuous space; a route that fails them is no route.
    _fixitNormalPath(x, y, fromX, fromY) {
      const f = this.fixit;
      const sx = fromX == null ? f.x : fromX, sy = fromY == null ? f.y : fromY;
      // v2.7.85: the normal route is a proper found path between
      // the obstacles — tight cells cost extra (fixitGridData),
      // the direct shortcut and the string-pull legs must clear
      // obstacles by a real body margin, not graze them at r=11.
      const gd = fixitGridData(11);
      const path = findPath(sx, sy, x, y, 11,
        { grid: FIXIT_GRID, walk: gd.walk, cost: gd.cost,
          seg: fixitSegmentFree, cornerCut: true,
          directR: 17, smoothR: 16 });
      if (!path || path.length < 2) return path;
      // v2.7.85: snap legs validated at r=8 (was 10) — still far
      // from crossing a prop, but a stand spot in the barn's
      // south pocket (clearance ~11) no longer fails validation
      // and drops him into the wedged squeeze for no reason.
      if (!this._fixitSegDense(sx, sy, path[1].x, path[1].y, 8)) return null;
      const prev = path[path.length - 2];
      if (!this._fixitSegDense(prev.x, prev.y, x, y, 8)) return null;
      return path;
    }
    // v2.7.84 escape route: a fine local grid (4 px cells) around
    // start+target, so he can thread the real gaps between
    // repaired props — hay to sack is an 11 px gap, impassable
    // at r=11 — and squeeze out of the barn/shed between the
    // obstacles instead of wedging against them.
    // v2.7.85: the squeeze is the WEDGED fallback only, and even
    // then he takes the widest gap that exists: radii are tried
    // from a near-normal body down to r=2, tight cells cost
    // extra so he centres himself between the obstacles, and
    // every leg of the chosen route is validated at that radius
    // before he walks it (walkPath then steps at f.escapeR).
    // Walking over/through an obstacle edge at r=2 happens only
    // when no wider way out exists at all.
    // Returns { path, r } or null.
    _fixitEscapePath(x, y) {
      const f = this.fixit;
      const margin = 110;
      const x0 = Math.min(f.x, x) - margin, y0 = Math.min(f.y, y) - margin;
      const w = Math.abs(x - f.x) + margin * 2, h = Math.abs(y - f.y) + margin * 2;
      if (w > 920 || h > 920) return null; // local squeeze only, not a world route
      const cell = Math.max(4, Math.ceil(Math.max(w, h) / 190));
      const cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1;
      // Clearance per cell once (biggest fitting radius), then
      // every tried radius reads walk/cost off it — no re-probing
      // the whole grid seven times on a phone.
      const clear = new Int8Array(cols * rows).fill(-1);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const px = x0 + i * cell, py = y0 + j * cell;
        for (const rr of [20, 17, 14, 13, 11, 9, 7, 5, 3, 2, 0])
          if (fixitPassable(px, py, rr)) { clear[j * cols + i] = rr; break; }
      }
      for (const r of [13, 11, 9, 7, 5, 3, 2]) {
        const walk = new Uint8Array(cols * rows);
        const cost = new Float32Array(cols * rows);
        for (let idx = 0; idx < cols * rows; idx++) {
          if (clear[idx] < r) continue;
          walk[idx] = 1;
          cost[idx] = clear[idx] >= r + 7 ? 0 :
            clear[idx] >= r + 4 ? 0.6 :
            clear[idx] >= r + 2 ? 2 : 5;
        }
        const seg = (ax, ay, bx, by, rr) => {
          const d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 4));
          for (let i = 1; i <= n; i++) {
            const t = i / n;
            if (!fixitPassable(ax + (bx - ax) * t, ay + (by - ay) * t, rr)) return false;
          }
          return true;
        };
        for (const cornerCut of [false, true]) {
          const path = findPath(f.x, f.y, x, y, r,
            { grid: { x0, y0, cell, cols, rows }, walk, cost,
              seg: (ax, ay, bx, by, rr) => seg(ax, ay, bx, by, rr),
              cornerCut, directR: r + 4, smoothR: r + 3 });
          if (!path || path.length < 2) continue;
          // No snapped first/last leg through a prop, no diagonal
          // corner clip: every walked leg clears at radius r.
          let ok = true;
          for (let i = 0; i + 1 < path.length && ok; i++)
            ok = seg(path[i].x, path[i].y, path[i + 1].x, path[i + 1].y, r);
          if (ok) return { path, r };
        }
      }
      return null;
    }
    _fixitProgReset() {
      const f = this.fixit;
      f.progT = 0; f.progX = f.x; f.progY = f.y;
      f.progLen = null;
      if (f.path && f.path.length) {
        let remain = 0, px = f.x, py = f.y;
        for (const pt of f.path) { remain += Math.hypot(pt.x - px, pt.y - py); px = pt.x; py = pt.y; }
        f.progLen = remain;
      }
    }
    _fixitGoTo(x, y) {
      const f = this.fixit;
      f.goal = { x, y };
      f.escape = false; f.escapeR = null; f.pathEndsAtDoor = false;
      // Whole-world A* (Cioci's grid: no rink ice, no boar road —
      // Mr Fix-It walks the proper gates like everyone else).
      f.path = this._fixitNormalPath(x, y);
      if (!f.path) {
        // Repaired props are solid again and can seal the pocket
        // he is standing in (barn/shed). The old fallback was a
        // single straight waypoint at the door — he walked into
        // the props, slid a little and wedged for good. Now he
        // squeezes out between the obstacles on the fine escape
        // grid to the door, then plans normally from outside.
        const b = this._fixitBuildingAt(f.x, f.y);
        const tb = this._fixitBuildingAt(x, y);
        if (b && !(tb && tb.name === b.name)) {
          const esc = this._fixitEscapePath(b.door.x, b.door.y);
          if (esc) {
            const rest = this._fixitNormalPath(x, y, b.door.x, b.door.y);
            f.escape = true; f.escapeR = esc.r; // v2.7.85 widest squeeze that exists
            if (rest) f.path = esc.path.concat(rest.slice(1));
            else { f.path = esc.path; f.pathEndsAtDoor = true; }
          }
        }
        if (!f.path) {
          // Same building, or a stand spot inside a sealed pocket
          // seen from outside: squeeze straight to the target.
          const esc = this._fixitEscapePath(x, y);
          if (esc) { f.path = esc.path; f.escape = true; f.escapeR = esc.r; }
        }
      }
      this._fixitProgReset();
      return !!f.path;
    }
    // v2.7.84: he detected he is wedged mid-route (walkPath
    // stuck). Keep the job, replan as an escape squeeze — out of
    // the building to its door first when the goal is elsewhere,
    // otherwise straight between the obstacles to the goal.
    _fixitEscapeRetry() {
      const f = this.fixit;
      const goal = f.goal || (f.job ? { x: f.job.x, y: f.job.y } : null);
      const b = this._fixitBuildingAt(f.x, f.y);
      const tb = goal ? this._fixitBuildingAt(goal.x, goal.y) : null;
      if (b && !(tb && tb.name === b.name)) {
        const esc = this._fixitEscapePath(b.door.x, b.door.y);
        if (esc) {
          f.escape = true; f.escapeR = esc.r; f.escapeTried = true; f.pathEndsAtDoor = false;
          const rest = goal ? this._fixitNormalPath(goal.x, goal.y, b.door.x, b.door.y) : null;
          if (rest) f.path = esc.path.concat(rest.slice(1));
          else { f.path = esc.path; f.pathEndsAtDoor = !!goal; }
          this._fixitProgReset();
          return true;
        }
      }
      if (goal) {
        const esc = this._fixitEscapePath(goal.x, goal.y);
        if (esc) {
          f.path = esc.path; f.escape = true; f.escapeR = esc.r; f.escapeTried = true;
          f.pathEndsAtDoor = false;
          this._fixitProgReset();
          return true;
        }
      }
      return false;
    }
    _fixitPickJob() {
      const f = this.fixit;
      const jobs = this._fixitJobs()
        .filter((j) => !(f.skip[j.key] > this.time))
        .sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y));
      for (const job of jobs) {
        if (this._fixitGoTo(job.x, job.y)) { f.job = job; f.state = 'toJob'; f.escapeTried = false; return true; }
        f.skip[job.key] = this.time + 45; // unreachable for now, try the next
      }
      return false;
    }
    // v2.0.43: Mr Fix-It only works while Nathaniel is OUTSIDE.
    // Indoors he is frozen exactly where he was left — position,
    // job and path remembered — like the rest of the yard, so
    // coming back out finds him in the very same spot.
    updateFixit(dt) { if (this.active && this.worldBuilt && this.fixit) this._updateFixit(dt); }
    _updateFixit(dt) {
      const f = this.fixit, p = this.p;
      if (!f) return;
      if (f.bubbleT > 0) f.bubbleT -= dt;
      if (f.tapCd > 0) f.tapCd -= dt;
      if (f.remekCd > 0) f.remekCd -= dt;
      if (f.voiceCd > 0) f.voiceCd -= dt;
      const distP = (this.active && p) ? Math.hypot(p.x - f.x, p.y - f.y) : Infinity;
      // First meeting: he introduces himself (only if Nathaniel is
      // actually out here and close enough to hear him).
      if (!f.greeted && distP < 190 && !this.fleeing) {
        f.greeted = true;
        this._facePlayer(f);
        this._fixitSay(FIXIT_LINES.hello, { bubbleT: 4.2 });
      }
      // Passing Uncle Remek: offer to help rebuild the shed.
      const r = this.remek;
      if (r && f.remekCd <= 0 && Math.hypot(r.x - f.x, r.y - f.y) < 150) {
        f.remekCd = 100;
        f.ang = Math.atan2(r.y - f.y, r.x - f.x);
        this._fixitSay(FIXIT_LINES.remek, { bubbleT: 4.2 });
        if (r.bubbleT <= 0) { r.bubble = 'Thanks, Mr Fix-It! 🔨'; r.bubbleT = 3; }
      }
      const walkPath = (speedIn) => {
        if (!f.path || !f.path.length) return true;
        // v2.7.84: squeezing between repaired props is slower and
        // tighter than a normal walk — same radius the escape
        // route was planned at, waypoints taken closer so he
        // does not cut the corner of a hay bale in an 11 px gap.
        const squeezing = !!f.escape &&
          (!!this._fixitBuildingAt(f.x, f.y) || (f.escapeR != null && f.escapeR < 9));
        const speed = squeezing ? 50 : speedIn;
        // close enough to the repair spot counts as arrived — he
        // does not need the exact pixel to swing his hammer.
        // v2.0.40: but never while standing in the smashed thing's
        // own footprint — he once stopped 46px short inside a dead
        // barrel, rebuilt it around himself and wedged forever.
        // v2.7.84: the clearance is the thing's own radius + 14,
        // so a big hay bale (r 23) is never rebuilt around him.
        if (f.job && !f.pathEndsAtDoor &&
            Math.hypot(f.job.x - f.x, f.job.y - f.y) < 46 &&
            Math.hypot(f.job.tx - f.x, f.job.ty - f.y) >= (f.job.tr || 20) + 14) {
          f.path = []; return true;
        }
        const wp = f.path[0];
        const dx = wp.x - f.x, dy = wp.y - f.y, d = Math.hypot(dx, dy);
        // v2.7.85: waypoints taken closer (was 9) so he does not
        // cut the corner over the obstacle the route went around.
        if (d < (f.escape ? Math.max(4, speed * dt + 1) : Math.max(6, speed * dt + 2))) {
          f.path.shift(); return !f.path.length;
        }
        f.ang = Math.atan2(dy, dx);
        // step straight, sliding around corners instead of wedging
        // axis-by-axis into door frames and log piles
        const step = Math.min(d, speed * dt);
        // v2.7.85: he steps at the radius his route was planned
        // at — r=11 on a normal found path between the obstacles,
        // f.escapeR on a wedged squeeze (the widest gap that
        // existed, see _fixitEscapePath). Only if he somehow
        // stands inside a solid's margin (a prop rebuilt around
        // him, a gate shut on him) do slim steps out apply, and
        // then he picks the step with the MOST room around it,
        // heading back between the obstacles — never deeper over
        // one. Point-passable still forbids walls, fences, ice
        // and the boar road, so he squeezes out of the prop,
        // never through a building.
        const bodyR = f.escape ? (f.escapeR != null ? f.escapeR : 2) : 11;
        const inMargin = !fixitPassable(f.x, f.y, bodyR);
        const stepR = inMargin ? 0 : bodyR;
        let stepped = false;
        if (!inMargin && fixitPassable(f.x + (dx / d) * step, f.y + (dy / d) * step, stepR)) {
          f.x += (dx / d) * step; f.y += (dy / d) * step; stepped = true;
        } else {
          // Blocked (or in a margin): among the angled steps that
          // stay passable, take the one with the most clearance,
          // then the smallest turn, then the most progress.
          let best = null, bestScore = -Infinity;
          for (const off of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) {
            const a = f.ang + off;
            const nx = f.x + Math.cos(a) * step, ny = f.y + Math.sin(a) * step;
            if (!fixitPassable(nx, ny, stepR)) continue;
            const score = fixitClearance(nx, ny) * 10 - Math.abs(off) * 14 -
              Math.hypot(wp.x - nx, wp.y - ny) * 0.05;
            if (score > bestScore) { bestScore = score; best = { x: nx, y: ny }; }
          }
          if (best) { f.x = best.x; f.y = best.y; stepped = true; }
        }
        if (!stepped) { // axis slide, same passable rule (v2.0.40)
          if (fixitPassable(f.x + (dx / d) * step, f.y, stepR)) f.x += (dx / d) * step;
          if (fixitPassable(f.x, f.y + (dy / d) * step, stepR)) f.y += (dy / d) * step;
        }
        f.walk += dt * 8.5;
        // Wedged? Two tells over a 4 s window: he barely moved,
        // OR the route still ahead of him did not get any shorter
        // (sliding sideways along a prop face moves plenty and
        // gets nowhere — displacement alone missed that).
        f.progT += dt;
        if (f.progT > 4) {
          const moved = Math.hypot(f.x - f.progX, f.y - f.progY);
          let remain = 0, px = f.x, py = f.y;
          for (const pt of f.path) { remain += Math.hypot(pt.x - px, pt.y - py); px = pt.x; py = pt.y; }
          const progressed = f.progLen == null ? Infinity : f.progLen - remain;
          f.progT = 0; f.progX = f.x; f.progY = f.y; f.progLen = remain;
          if (moved < 14 || progressed < 10) return 'stuck';
        }
        return false;
      };
      if (f.state === 'idle') {
        f.idleT -= dt;
        f.ang += Math.sin(this.time * 0.7) * dt * 0.5; // looking around
        if (f.idleT <= 0) {
          if (!this._fixitPickJob() && this._fixitJobs().length > 0) {
            f.idleT = 4; // work exists but is momentarily unreachable: wait, retry
          } else if (!f.job) {
            const pt = FIXIT_PATROL[f.patrolI % FIXIT_PATROL.length];
            f.patrolI++;
            if (this._fixitGoTo(pt.x, pt.y)) { f.job = null; f.state = 'patrol'; f.escapeTried = false; }
            else f.idleT = 3;
          }
        }
      } else if (f.state === 'toJob' || f.state === 'patrol') {
        const res = walkPath(62); // slow, steady handyman pace
        if (res === 'stuck' && !f.escapeTried && this._fixitEscapeRetry()) {
          // v2.7.84: wedged — he detected it and replanned as a
          // squeeze between the obstacles, job kept. Only if the
          // escape itself wedges does he give the job a rest.
        } else if (res === 'stuck') {
          if (f.job) f.skip[f.job.key] = this.time + 45;
          f.job = null; f.path = null; f.escape = false;
          f.pathEndsAtDoor = false; f.state = 'idle'; f.idleT = 1.5;
        } else if (res === true) {
          f.escape = false;
          if (f.pathEndsAtDoor) {
            // Squeezed out to the door; the goal itself was not
            // plannable from there a moment ago — re-pick from
            // outside, where normal routes work again.
            f.pathEndsAtDoor = false; f.job = null;
            f.state = 'idle'; f.idleT = 0.4;
          } else if (f.state === 'toJob' && f.job) {
            f.state = 'work'; f.workT = 2.4 + Math.random() * 1.4; f.clankT = 0.2;
            f.ang = Math.atan2(f.job.ty - f.y, f.job.tx - f.x);
            if (f.job.kind === 'laundry' && f.voiceCd <= 0) {
              f.voiceCd = 24; this._fixitSay(FIXIT_LINES.laundry);
            } else if (f.job.kind === 'snow' && f.voiceCd <= 0) {
              f.voiceCd = 24; this._fixitSay(FIXIT_LINES.snow);
            } else if (f.job.shed && f.remekCd > 90) {
              // already told Remek on the way in; no double line
            }
          } else { f.state = 'idle'; f.idleT = 2.5 + Math.random() * 2.5; }
        }
      } else if (f.state === 'work') {
        f.workT -= dt;
        f.clankT -= dt;
        if (f.clankT <= 0) {
          f.clankT = 0.55;
          if (this.active) this._clank(f); // spatial: only heard nearby
          if (this.active && distP < 520) this.stars(f.job.tx, f.job.ty - 8, '#ffd93d', 3);
        }
        if (f.workT <= 0 && f.job) {
          const job = f.job;
          job.apply();
          f.repairs++;
          f.job = null; f.state = 'idle'; f.idleT = 1.2;
          f.escape = false; f.escapeTried = false; f.pathEndsAtDoor = false;
          if (this.active && distP < 520) {
            this.float(job.tx, job.ty - 34, '🔧 FIXED!', '#8be28b');
            this.stars(job.tx, job.ty - 10, '#ffe866', 10);
          }
          const left = this._fixitJobs().length;
          if (f.voiceCd <= 0) {
            f.voiceCd = 18;
            this._fixitSay(left === 0 ? FIXIT_LINES.done :
              FIXIT_LINES[['work1', 'work2', 'work3'][f.repairs % 3]]);
          }
          // v2.7.84: the thing he just rebuilt is solid again —
          // did it seal him into the barn/shed pocket? If no
          // normal route to the door exists any more, he squeezes
          // out between the props right away (and comes back in
          // through the door for the next job), instead of
          // repairing on until he cannot get out at all.
          const b = this._fixitBuildingAt(f.x, f.y);
          if (b && !this._fixitNormalPath(b.door.x, b.door.y)) {
            const esc = this._fixitEscapePath(b.door.x, b.door.y);
            if (esc) {
              f.path = esc.path; f.escape = true; f.escapeR = esc.r; f.escapeTried = true;
              f.goal = { x: b.door.x, y: b.door.y };
              f.state = 'patrol'; // arrival at the door -> idle, re-pick
              this._fixitProgReset();
            }
          }
        }
      }
      // v2.7.85 soft separation, exactly like the household in
      // the house (game.js): Nathaniel pushes Mr Fix-It aside,
      // Mr Fix-It NEVER pushes Nathaniel. The old rule shoved
      // the player out of him; now he makes room instead — the
      // same gentle push the adults get, resolved against the
      // obstacles so he is never shoved onto/into one. If he has
      // nowhere to step (backed into a corner), Nathaniel simply
      // slips past him: no collision on the player, ever, and
      // the depth-sorted drawing (ents by y) layers them
      // normally, in front or behind.
      const distNow = (this.active && p) ? Math.hypot(p.x - f.x, p.y - f.y) : Infinity;
      if (this.active && !this.fleeing && distNow < 34) {
        let ux = (f.x - p.x), uy = (f.y - p.y), dd = distNow;
        if (dd < 0.01) { ux = Math.cos(f.ang || 0); uy = Math.sin(f.ang || 0); dd = 1; }
        else { ux /= dd; uy /= dd; }
        const push = (34 - Math.min(dd, 34)) * Math.min(1, dt * 6) + 0.3;
        // Walking into Nathaniel head-on, a straight push-back
        // exactly cancels his step and he grinds to a halt in
        // front of the boy. Like a household adult making room,
        // he slides AROUND him instead: most of the push goes
        // sideways, on the side his route is already taking.
        if ((f.state === 'patrol' || f.state === 'toJob') && f.path && f.path.length) {
          const hx = Math.cos(f.ang), hy = Math.sin(f.ang);
          if (hx * -ux + hy * -uy > 0.45) { // heading at the boy
            const cross = ux * hy - uy * hx;
            const side = cross > 0.08 ? 1 : cross < -0.08 ? -1 :
              ((f.path[0].y - f.y) * ux - (f.path[0].x - f.x) * uy) >= 0 ? 1 : -1;
            const tx = -uy * side, ty = ux * side;
            const mx = ux * 0.5 + tx * 0.95, my = uy * 0.5 + ty * 0.95;
            const ml = Math.hypot(mx, my) || 1;
            ux = mx / ml; uy = my / ml;
          }
        }
        // He steps aside at whatever radius his current spot
        // allows, so a squeeze in the barn is not shoved into
        // the bale behind him.
        const roomR = [11, 8, 5, 2, 0].find((rr) => fixitPassable(f.x, f.y, rr));
        const rNow = roomR == null ? 0 : roomR;
        let movedAside = false;
        for (const off of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) {
          const ca = Math.cos(off), sa = Math.sin(off);
          const nx = f.x + (ux * ca - uy * sa) * push;
          const ny = f.y + (ux * sa + uy * ca) * push;
          if (fixitPassable(nx, ny, rNow)) { f.x = nx; f.y = ny; movedAside = true; break; }
        }
        if (!movedAside) {
          // Axis slide along whatever is behind him.
          if (fixitPassable(f.x + ux * push, f.y, rNow)) f.x += ux * push;
          if (fixitPassable(f.x, f.y + uy * push, rNow)) f.y += uy * push;
        }
      }
    }
    // ---------- v2.7.67: THE VILLAGE (separate scene) ----------
    // Through the playground gate like out of the house: one long
    // smoothly curving road, cottages set back with fields
    // between them, church + graveyard, a handful of villagers,
    // two dogs, a deer, the odd car, Jadzia Shop far away
    // at the west end, candy machine from the barn. All saves.
    _initVillage() {
      // v2.7.73: dead centre of the bigger barn, handle west
      // toward the wide door, smashables ringed around it
      this.machine = { state: 'barn', x: BARN.x + BARN.w / 2, y: BARN.y + BARN.h / 2,
        ang: Math.PI, dispAng: Math.PI, vx: 0, vy: 0, trail: [], side: -1, wheel: 0 };
      MACHINE_REF = this.machine; // v2.7.75: free() reads its core live
      this.candy = { found: false, hasSugar: false, sugarBought: false,
        sold: 0, timer: 16 + Math.random() * 10, customerId: null, nextId: 1 };
      // v2.7.82 delivery clock; v2.7.83 sugarSoldOutAt = the
      // moment the 30th floss sold and selling ended
      this.shop = { sugarGone: false, sugarSoldOutAt: null, sugarRestockAt: null, visits: 0 };
      this.treats = { lollipop: 0, cocoa: 0, cookie: 0, sticker: 0, balloon: 0 };
      this.villageFlags = {};
      this.villagers = VIL ? VIL.VILLAGERS.map((d, i) => ({
        ...d, home: { x: d.x, y: d.y }, tx: d.x, ty: d.y, vx: 0, vy: 0,
        ang: Math.PI / 2, facing: Math.PI / 2, walkPhase: Math.random() * 6,
        seed: i * 0.37 + 0.11, phase: 'work', phaseT: 1 + Math.random() * 4,
        routeI: 0, bubble: '', bubbleT: 0, tapCd: 0, pose: 'stand',
        avoidSide: 0, avoidT: 0, curSp: 0, r: 15,
        // v2.7.81: Sean's signed verge offset + crossing state
        s: 1500, dir: 1, stopT: 0, candy: null,
        laneOff: 84, crossPhase: null, crossDir: 0, crossWaitT: 0,
      })) : [];
      // v2.7.81: Sean starts ON his verge lane, not at his map
      // home spot 167 px away — the first update used to snap
      // him across that gap in one frame.
      if (VIL) for (const v of this.villagers) {
        if (v.job !== 'walkRoad') continue;
        const rp = VIL.roadPointAt(v.s);
        v.x = rp.x + Math.cos(rp.ang + Math.PI / 2) * v.laneOff;
        v.y = rp.y + Math.sin(rp.ang + Math.PI / 2) * v.laneOff;
        v.tx = v.x; v.ty = v.y;
      }
      this.vdogs = VIL ? VIL.DOGS.map((d, i) => ({
        ...d, name: 'Village dog', vx: 0, vy: 0, ang: Math.random() * 6.28,
        facing: 0, walkPhase: Math.random() * 6, seed: i * 0.53 + 0.07,
        tx: d.x, ty: d.y, goalT: Math.random() * 2, barkT: 0, barkCd: 1 + i,
        bubbleT: 0, curSp: 0, avoidSide: 0, avoidT: 0, r: 13, dir: 'right',
      })) : [];
      const mkDeer = (hx2, hy2, seed) => ({ x: hx2, y: hy2, vx: 0, vy: 0,
        home: { x: hx2, y: hy2 },
        ang: Math.PI, facing: Math.PI, walkPhase: seed * 3, mode: 'graze',
        modeT: 3 + seed * 4, tx: hx2, ty: hy2, curSp: 0, grazeAmt: 0,
        seed, avoidSide: 0, avoidT: 0, r: 16, saidLine: false });
      this.deer = VIL ? mkDeer(VIL.DEER_HOME.x, VIL.DEER_HOME.y, 0.31) : null;
      // v2.7.76: a second deer grazes the same field
      this.deer2 = VIL ? mkDeer(VIL.DEER_HOME.x + 168, VIL.DEER_HOME.y - 34, 0.73) : null;
      this.cars = [];
      this.carTimer = 16; // v2.7.67: cars are rare visitors now
      VIL_CAR_SOLIDS = [];
    }
    inVillage(x, y) {
      return !!VIL && x < 24 && x > VIL.AREA.x && y > VIL.AREA.y - 10 && y < 10;
    }
    // v2.7.67 scene gate, exactly like the front door: stand by
    // the playground fence (east side) or by the gate posts on
    // the village road (west side) and the pink button crosses.
    nearVillageGate() {
      if (!VIL || !this.p) return null;
      const p = this.p;
      if (p.x > 36 && p.x < 190 && p.y > -392 && p.y < -198) return 'toVillage';
      if (this.inVillage(p.x, p.y) &&
          Math.hypot(p.x - VIL.GATE.x, p.y - VIL.GATE.y) < 128) return 'toPlayground';
      return null;
    }
    crossVillageGate(dir) {
      if (!VIL || !this.p) return false;
      const p = this.p;
      dir = dir || this.nearVillageGate();
      if (!dir) return false;
      const toVillage = dir === 'toVillage';
      this._wasVillage = toVillage; // v2.7.70 touch crossing sets the side
      const dest = toVillage ? VIL.GATE.spawn : VIL.GATE.playSpawn;
      const dx = dest.x - p.x, dy = dest.y - p.y;
      p.x = dest.x; p.y = dest.y;
      p.vx = 0; p.vy = 0;
      p.facing = toVillage ? Math.PI : 0;
      p.ang = p.facing;
      // whatever he pulls crosses with him, still hitched
      for (const it of [this.yardSled, this.machine]) {
        if (it && it.state === 'carried') {
          it.x += dx; it.y += dy; it.vx = 0; it.vy = 0;
          it.trail = [{ x: p.x, y: p.y }, { x: it.x, y: it.y }];
        }
      }
      this.cam.x = p.x; this.cam.y = p.y; // snap, like the front door
      this.sceneFadeT = 0; // v2.7.70: touch crossing, no loading fade, no button
      this.stars(p.x, p.y - 18, '#cfe8ff', 12);
      // v2.7.82: bubbles stay in their own scene. Crossing the
      // gate clears the other side's speech bubbles on the spot,
      // so a line somebody started just before Nathaniel left
      // disappears instead of following him into the village
      // (or back onto the yard). Cioci is excluded: she crosses
      // with him and her greeting below is meant to be seen.
      if (toVillage) {
        for (const ent of [this.remek, this.fixit, this.admin, ...(this.girls || [])])
          if (ent) ent.bubbleT = 0;
        for (const d of this.dogs || []) d.bubbleT = 0;
        for (const h of this.chickens || []) h.bubbleT = 0;
      } else {
        for (const v of this.villagers || []) v.bubbleT = 0;
        for (const d of this.vdogs || []) d.barkT = 0;
      }
      if (toVillage) {
        this._ciociVillageArrive();
        if (!this.villageFlags.villageSeen) {
          this.villageFlags.villageSeen = true;
          this.say('The village! Look, Cioci, a shop! 🏘️');
        }
      } else if (this.cioci && this.cioci.phase === 'village') {
        // Cioci crosses back with him, then heads home
        const c = this.cioci;
        c.x = dest.x - 54; c.y = dest.y + 30; c.vx = 0; c.vy = 0; c.curSp = 0;
        this._ciociSay(c, { text: 'That was fun! Time to head back now. 🧣', voice: 'cioci_home_time' }, 3.8);
        c.phase = 'return';
        this._ciociRouteHome(c);
      }
      if (this.onSceneChange) this.onSceneChange();
      return true;
    }
    // --- candy floss machine: pulled like the sled, placed anywhere
    nearMachine() {
      const m = this.machine;
      return !!(m && (m.state === 'barn' || m.state === 'placed') && this.p &&
        Math.hypot(m.x - this.p.x, m.y - this.p.y) < 106); // v2.7.70 cart + handle reach
    }
    machineAttached() { return !!(this.machine && this.machine.state === 'carried'); }
    takeMachine() {
      const m = this.machine;
      if (!m || (m.state !== 'barn' && m.state !== 'placed') || !this.p) return false;
      if (this.sledAttached()) { this.say('Park the sled first! 🛷'); return false; }
      const firstFind = m.state === 'barn' && !this.candy.found;
      m.state = 'carried'; m.vx = 0; m.vy = 0;
      // v2.7.73: the handle points at Nathaniel from the grab —
      // the cart then rolls round behind him as he pulls, in
      // all eight directions. dispAng eases over so the swing
      // reads instead of snapping.
      if (m.dispAng == null) m.dispAng = m.side < 0 ? Math.PI : 0;
      m.ang = Math.atan2(this.p.y - m.y, this.p.x - m.x);
      if (Math.abs(Math.cos(m.ang)) > 0.2) m.side = Math.cos(m.ang) >= 0 ? 1 : -1;
      m.trail = [{ x: this.p.x, y: this.p.y }, { x: m.x, y: m.y }];
      if (firstFind) {
        this.candy.found = true;
        this.say('A candy floss machine! I can pull it like a sled! 🍭');
        this.stars(m.x, m.y - 16, '#ffb7d9', 16);
        if (this.audio.sfxCoin) this.audio.sfxCoin(true);
        setTimeout(() => {
          if (this.active && !this.candy.hasSugar && !this.candy.sugarBought)
            this.say('I need sugar from the village shop! 🍭');
        }, 3400);
      } else {
        this.say('Got the candy machine! 🍭');
      }
      this.float(m.x, m.y - 44, '🍭', '#ffb7d9');
      return true;
    }
    placeMachine() {
      const m = this.machine;
      if (!m || m.state !== 'carried') return false;
      this._sugarRestockCheck(); // v2.7.82 a landed delivery counts here too
      m.state = 'placed'; m.vx = 0; m.vy = 0; m.trail = [];
      // v2.7.73: parked as a stall he swings it round to face
      // the customers (counter front south, handle on the
      // nearer side) — dispAng eases there in _updateVillage
      if (Math.abs(Math.cos(m.ang || 0)) > 0.2) m.side = Math.cos(m.ang) >= 0 ? 1 : -1;
      m.ang = m.side < 0 ? Math.PI : 0;
      if (this.candy.hasSugar && this.candy.sold < 30) {
        this.say('Candy floss! One euro! Come and get it! 🍭');
        this.candy.timer = Math.min(this.candy.timer, 9 + Math.random() * 6);
      } else if (!this.candy.hasSugar && !this.candy.sugarBought) {
        this.say('I need sugar from the village shop! 🍭');
      } else {
        this.say('All the sugar is gone! 🍭');
      }
      this.float(m.x, m.y - 74, '🍭 €1', '#ffb7d9'); // v2.7.74 above the little dome
      return true;
    }
    tapMachineAt(wx, wy) {
      if (!this.p || this.fleeing || this._isPlayerDown() || !this.machine) return false;
      const m = this.machine;
      if (Math.hypot(m.x - wx, m.y - wy) > 62) return false;
      if (m.state === 'carried') { this.placeMachine(); return true; }
      if (Math.hypot(m.x - this.p.x, m.y - this.p.y) < 160) this.takeMachine();
      else this.say('The candy machine! Get closer! 🍭');
      return true;
    }
    _machineFootprintFree(x, y, ang) {
      // v2.7.74: the footprint turns WITH the cart — an oriented
      // rectangle matching the small drawn box (50x42, handle
      // excluded, it swings over low fences). Across the pull it
      // is 42 px, so it threads the 56 px pen gates, the porch
      // opening and the barn door whichever way he drags it.
      const fx = Math.cos(ang || 0), fy = Math.sin(ang || 0);
      const px = -fy, py = fx;
      for (const [a, b] of [[0, 0], [22, 0], [-22, 0], [0, 15], [0, -15],
        [22, 15], [22, -15], [-22, 15], [-22, -15], [11, 15], [-11, -15]]) {
        // v2.7.75: ignoreMachine — the cart's own core (solid once
        // unhitched) must never make its own footprint "blocked",
        // or a placed machine would fail the load-time check and
        // teleport to the verge.
        if (!free(x + fx * a + px * b, y + fy * a + py * b, 6, true, true)) return false;
      }
      return true;
    }
    _updateMachine(dt) {
      const m = this.machine, p = this.p;
      if (!m || !p || m.state !== 'carried') return;
      // v2.7.70 rope physics like the empty sled, a touch
      // heavier, on a longer string: cart half-width 36 +
      // handle to the grip at 54 + ~45 of visible rope +
      // Nathaniel's mitten — centre to centre 110 when taut,
      // so the string reads clearly even pulling east-west.
      const rope = 110, spring = 34, maxAccel = 1050, damp = 1.12, grip = 4.4, turn = 4.6, maxSp = 232;
      if (m.vx == null) { m.vx = 0; m.vy = 0; }
      if (Math.abs(Math.cos(m.ang || 0)) > 0.2) m.side = Math.cos(m.ang) >= 0 ? 1 : -1;
      // wheels roll with travel along the cart's own axis,
      // whichever of the eight directions it is rolling
      m.wheel = (m.wheel || 0) +
        (m.vx * Math.cos(m.ang || 0) + m.vy * Math.sin(m.ang || 0)) * dt / 12.6;
      const steps = 2, h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const dx = p.x - m.x, dy = p.y - m.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        if (dist > rope) {
          const pull = Math.min(maxAccel, spring * (dist - rope));
          m.vx += (dx / dist) * pull * h;
          m.vy += (dy / dist) * pull * h;
        }
        const fx = Math.cos(m.ang), fy = Math.sin(m.ang);
        const vFwd = m.vx * fx + m.vy * fy;
        const latX = m.vx - vFwd * fx, latY = m.vy - vFwd * fy;
        const gripK = 1 - Math.exp(-grip * h);
        m.vx -= latX * gripK; m.vy -= latY * gripK;
        // rolling resistance: once the rope goes slack the
        // cart brakes instead of coasting up Nathaniel's back,
        // so it settles at string's length with the rope still
        // visibly strung between grip and mitten
        const slackK = dist < rope ? (rope - dist) / rope : 0;
        // v2.7.70: brake hard on approach too — a cart rolling
        // at Nathaniel inside string length sheds speed fast,
        // so when he stops it settles at ~rope length with the
        // string still visibly strung, never parked on his back
        const closing = (m.vx * dx + m.vy * dy) / dist;
        const playerSp = Math.hypot(p.vx || 0, p.vy || 0);
        const approachK = dist < rope + 16 && closing > 0 && playerSp < 90
          ? closing * 0.07 : 0; // only when he slows/stops, not mid-pull
        const dampK = Math.exp(-(damp + slackK * 20 + approachK) * h);
        m.vx *= dampK; m.vy *= dampK;
        const sp = Math.hypot(m.vx, m.vy);
        if (sp > maxSp) { m.vx *= maxSp / sp; m.vy *= maxSp / sp; }
        if (sp < 9 && dist <= rope + 6) { m.vx = 0; m.vy = 0; }
        const nx = m.x + m.vx * h, ny = m.y + m.vy * h;
        if (this._machineFootprintFree(nx, ny, m.ang)) { m.x = nx; m.y = ny; }
        else if (this._machineFootprintFree(nx, m.y, m.ang)) { m.x = nx; m.vy *= 0.3; }
        else if (this._machineFootprintFree(m.x, ny, m.ang)) { m.y = ny; m.vx *= 0.3; }
        else { m.vx *= 0.25; m.vy *= 0.25; }
        // v2.7.73: the cart turns WITH the movement — heading
        // chases the travel direction, and while the rope is
        // stretched it also lines up on Nathaniel himself, so
        // a cart snagged at a gate mouth swings end-on to the
        // gap instead of staying broadside and wedged. Turning
        // never swings a corner into a wall: full turn, half
        // turn, or keep the heading this step.
        const want = sp > 14 ? Math.atan2(m.vy, m.vx)
          : (dist > rope * 0.55 ? Math.atan2(dy, dx) : null);
        if (want != null) {
          const cand = wrapAng(turnToward(m.ang, want, turn * h));
          if (this._machineFootprintFree(m.x, m.y, cand)) m.ang = cand;
          else {
            const half = wrapAng(m.ang + wrapAng(cand - m.ang) * 0.5);
            if (this._machineFootprintFree(m.x, m.y, half)) m.ang = half;
            else {
              // v2.7.73 pivot like a trailer on its handle: in a
              // tight mouth the cart cannot spin in place, so it
              // turns WITH a small shift of its centre — toward
              // Nathaniel, sideways, or backing off — whichever
              // first frees the corners. This is what lets it
              // line up end-on to a gate instead of wedging
              // broadside across it.
              const ux2 = dx / dist, uy2 = dy / dist;
              let pivoted = false;
              for (const [ox, oy] of [[ux2 * 10, uy2 * 10], [-uy2 * 10, ux2 * 10],
                [uy2 * 10, -ux2 * 10], [-ux2 * 10, -uy2 * 10],
                [ux2 * 18, uy2 * 18], [-uy2 * 18, ux2 * 18], [uy2 * 18, -ux2 * 18]]) {
                if (this._machineFootprintFree(m.x + ox, m.y + oy, cand)) {
                  m.x += ox; m.y += oy; m.ang = cand; pivoted = true; break;
                }
                if (this._machineFootprintFree(m.x + ox, m.y + oy, half)) {
                  m.x += ox; m.y += oy; m.ang = half; pivoted = true; break;
                }
              }
              if (!pivoted && dist > rope) { /* snagged: rope stretches, he repositions */ }
            }
          }
        }
      }
      // rope hard limit (like the sled): snagged on a fence it
      // stretches, never snaps or drags the cart through a wall
      {
        const hx = p.x - m.x, hy = p.y - m.y, hd = Math.hypot(hx, hy);
        const hardMax = rope + 58;
        if (hd > hardMax) {
          const cx = p.x - (hx / hd) * hardMax, cy = p.y - (hy / hd) * hardMax;
          if (this._machineFootprintFree(cx, cy, m.ang)) { m.x = cx; m.y = cy; }
          else if (this._machineFootprintFree(cx, m.y, m.ang)) m.x = cx;
          else if (this._machineFootprintFree(m.x, cy, m.ang)) m.y = cy;
          else {
            // snagged on a corner: slide the cart sideways
            // round it at full stretch instead of letting the
            // string stretch across the map
            const px2 = -hy / hd, py2 = hx / hd;
            for (const off of [20, -20, 40, -40]) {
              const sx = cx + px2 * off, sy = cy + py2 * off;
              if (this._machineFootprintFree(sx, sy, m.ang)) { m.x = sx; m.y = sy; break; }
            }
          }
        }
      }
      // never slide under Nathaniel: cart edge + his body + air
      const dx = m.x - p.x, dy = m.y - p.y, dist = Math.hypot(dx, dy);
      if (dist < 70 && dist > 0.01) {
        const tx = p.x + dx / dist * 70, ty = p.y + dy / dist * 70;
        if (this._machineFootprintFree(tx, ty, m.ang)) { m.x = tx; m.y = ty; }
      }
    }
    // --- Jadzia Shop (Pani Jadzia, v2.7.80)
    nearShop() {
      if (!VIL || !this.p) return false;
      return Math.hypot(this.p.x - VIL.SHOP.doorX, this.p.y - VIL.SHOP.doorY) < 78;
    }
    // v2.7.82: the sugar delivery. Once the bag is used up the
    // shop waits for the next delivery (SUGAR_RESTOCK_MS of real
    // time from the 30th sale); when it lands the whole cycle
    // resets like the beginning — sugar back on the shelf for
    // €2, sold count back to 0/30, Nathaniel puts it in the
    // machine again. A pre-2.7.82 save that already used the
    // sugar up has no delivery time recorded, so its delivery
    // is treated as long due instead of starting a fresh wait.
    // v2.7.83: the delivery time is anchored to sugarSoldOutAt
    // (the moment selling ended). If a save ever holds a
    // restock time earlier than soldOutAt + 30 min — or none
    // at all while the sold-out moment is known — it is
    // corrected to soldOutAt + 30 min, never sooner.
    _sugarRestockCheck(nowMs) {
      if (!this.candy || !this.shop) return false;
      if (!this.shop.sugarGone && this.candy.sold < 30) return false;
      const soldOutAt = this.shop.sugarSoldOutAt;
      if (typeof soldOutAt === 'number') {
        const dueAt = soldOutAt + SUGAR_RESTOCK_MS;
        if (typeof this.shop.sugarRestockAt !== 'number' ||
            this.shop.sugarRestockAt < dueAt)
          this.shop.sugarRestockAt = dueAt;
      }
      const at = this.shop.sugarRestockAt;
      if (typeof at === 'number' && at > (nowMs || Date.now())) return false;
      this.shop.sugarGone = false;
      this.shop.sugarSoldOutAt = null;
      this.shop.sugarRestockAt = null;
      this.candy.sugarBought = false;
      this.candy.hasSugar = false;
      this.candy.sold = 0;
      this.candy.customerId = null;
      return true;
    }
    sugarRestockInSec(nowMs) {
      this._sugarRestockCheck(nowMs);
      const at = this.shop && this.shop.sugarRestockAt;
      if (typeof at !== 'number') return 0;
      return Math.max(0, Math.ceil((at - (nowMs || Date.now())) / 1000));
    }
    shopState() {
      const restockInSec = this.sugarRestockInSec();
      return {
        foundMachine: !!this.candy.found,
        hasSugar: !!this.candy.hasSugar,
        sugarBought: !!this.candy.sugarBought,
        sugarGone: !!this.shop.sugarGone || this.candy.sold >= 30,
        // v2.7.83 QA: sold-out moment + delivery = soldOut + 30 min
        sugarSoldOutAt: (typeof this.shop.sugarSoldOutAt === 'number')
          ? this.shop.sugarSoldOutAt : null,
        sugarRestockAt: (typeof this.shop.sugarRestockAt === 'number')
          ? this.shop.sugarRestockAt : null,
        sugarRestockInSec: restockInSec,
        sold: this.candy.sold,
        treats: { ...this.treats },
      };
    }
    // Returns { ok, reason } — game.js owns the euros, yard owns
    // the effects. Sugar: €2, only after the machine is found,
    // one bag (30 flosses) at a time; a used-up bag comes back
    // with the next delivery 30 minutes later (v2.7.82).
    buyShopItem(id) {
      const spend = (cost) => this.onSpendEuros ? this.onSpendEuros(cost) : false;
      if (id === 'sugar') {
        if (!this.candy.found) return { ok: false, reason: 'needMachine' };
        const restockInSec = this.sugarRestockInSec();
        if (this.shop.sugarGone || this.candy.sold >= 30)
          return { ok: false, reason: 'noSugar', restockInSec };
        if (this.candy.sugarBought) return { ok: false, reason: 'haveSugar' };
        if (!spend(2)) return { ok: false, reason: 'noMoney' };
        // v2.7.83: buying starts NO clock — the 30 minutes only
        // start when this bag sells out (30th floss)
        this.shop.sugarSoldOutAt = null;
        this.shop.sugarRestockAt = null;
        this.candy.sugarBought = true;
        this.candy.hasSugar = true;
        this.say('Sugar! Now the machine can make candy floss! 🍭');
        return { ok: true };
      }
      const goods = {
        lollipop: { cost: 1 }, cocoa: { cost: 1 }, cookie: { cost: 1 },
        sticker: { cost: 1 }, balloon: { cost: 2 },
      };
      const g = goods[id];
      if (!g) return { ok: false, reason: 'unknown' };
      if (!spend(g.cost)) return { ok: false, reason: 'noMoney' };
      this.treats[id] = (this.treats[id] || 0) + 1;
      if (id === 'lollipop') { this.speedBoostT = Math.max(this.speedBoostT || 0, 25); this.say('A lollipop! Yummy! 🍭'); }
      else if (id === 'cocoa') { this.warmT = Math.max(this.warmT || 0, 60); this.energy = Math.min(100, this.energy + 15); this.say('Warm cocoa! ☕🧣'); }
      else if (id === 'cookie') { this.energy = Math.min(100, this.energy + 25); this.say("I'm full! ⚡100%"); }
      else if (id === 'sticker') { this.say('A sticker for my sled! ⭐'); this.stars(this.p.x, this.p.y - 24, '#ffe866', 10); }
      else if (id === 'balloon') { this.say('A balloon! 🎈'); this.stars(this.p.x, this.p.y - 30, '#ff8ad6', 12); }
      return { ok: true };
    }
    // --- sword vs village props: smashed FOREVER, Fix-It never comes
    _slashVillageProps() {
      if (!VIL || !this.p || this.p.x > 90) return 0;
      let smashed = 0;
      for (const pr of VIL.PROPS) {
        if (VIL_DESTROYED[pr.id]) continue;
        const dx = pr.x - this.p.x, dy = pr.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 92) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) > 1.2 && d > 38) continue;
        VIL_DESTROYED[pr.id] = 1;
        vilSaveDestroyed();
        smashed++;
        this._snap({ x: pr.x, y: pr.y });
        this.stars(pr.x, pr.y - 14, pr.kind === 'snowman' ? '#ffffff' : '#e8cc7e', 14);
        this.float(pr.x, pr.y - 44, '💥', '#ffe866');
      }
      if (smashed) {
        const left = VIL.PROPS.filter((pr) => !VIL_DESTROYED[pr.id]).length;
        this.say(left === 0 ? 'Everything is SMASHED! 😈' : 'Smash it all! ⚔️');
        if (this.onVillageSmash) this.onVillageSmash(smashed, left);
      }
      return smashed;
    }
    // --- villagers at work
    _villagerSay(v, text) {
      v.bubble = text; v.bubbleT = 3.2;
      v.facing = Math.atan2(this.p.y - v.y, this.p.x - v.x);
      v.ang = v.facing;
    }
    tapVillagerAt(wx, wy) {
      if (!this.p || this.fleeing) return false;
      for (const v of this.villagers || []) {
        if (Math.hypot(v.x - wx, v.y - wy) > 52) continue;
        if (Math.hypot(v.x - this.p.x, v.y - this.p.y) > 190) {
          this.say('Hello! 👋');
          return true;
        }
        if (v.tapCd > 0) return true;
        v.tapCd = 4;
        const lines = {
          shovel: 'Mind the path, lad — just cleared it! ❄️',
          carryWood: 'Cold day for firewood, eh? 🪵',
          sweep: 'Pani Jadzia keeps a fine shop, dear! 🧹',
          walkRoad: 'Grand day for a walk! 🚶',
          chop: 'Stand back from the axe, boy! 🪓',
          hens: 'The hens lay best in the cold! 🐔',
          decorate: 'The tree needs more tinsel! 🎄',
          grave: 'Quiet here. Merry Christmas, lad. 🕯️',
          barrow: 'Coming through with the barrow! 🛒',
          postman: 'Letters for the whole village! ✉️',
        };
        this._villagerSay(v, lines[v.job] || 'Merry Christmas! 🎄');
        this.float(v.x, v.y - 52, '💬', '#dff2ff');
        return true;
      }
      for (const d of this.vdogs || []) {
        if (Math.hypot(d.x - wx, d.y - wy) > 52) continue;
        d.barkT = 1.4; d.barkCd = Math.max(d.barkCd, 14); // v2.7.72 long quiet after
        this._bark(d);
        this.float(d.x, d.y - 42, '❤️', '#ff6fa5');
        if (Math.hypot(d.x - this.p.x, d.y - this.p.y) < 170) this.say('Good dog! 🐕');
        return true;
      }
      return false;
    }
    _updateVillagers(dt) {
      // v2.7.67: five villagers spread along the whole village,
      // each in their own yard — nobody crowds the road.
      const routes = {
        shovel: [{ x: -560, y: -438, pose: 'shovel', t: 7 }, { x: -612, y: -424, pose: 'shovel', t: 6 }],
        carryWood: [{ x: -1568, y: -512, pose: 'carry', t: 2.4 }, { x: -1612, y: -468, pose: 'stand', t: 2 }],
        // v2.7.77: Mrs Byrne sweeps the shop's side yard — her old
        // spots sat in the westbound lane at the shop end and
        // held the car standing there honking
        sweep: [{ x: -3178, y: -512, pose: 'sweep', t: 6 }, { x: -3178, y: -578, pose: 'sweep', t: 6 }],
        hens: [{ x: -2414, y: -38, pose: 'scatter', t: 6 }, { x: -2358, y: -34, pose: 'scatter', t: 5 }],
      };
      const roadJobs = { walkRoad: [900, 2600, 88] };
      // v2.7.78: a villager in (or too near) a car's path STEPS
      // ASIDE and lets it pass — the car no longer stands there
      // honking at a man by his cottage who never moves. The
      // trigger reaches well past the car's brake cone (Mr Doyle
      // shovels 63-76 px from the westbound lane centre: outside
      // the cone, inside the old proximity freeze), and the
      // aside spot is a real walkable point clear of the road,
      // reached by a clear segment, never through a fence.
      const carThreat = (v) => {
        let best = null;
        for (const car of this.cars || []) {
          const dx = v.x - car.x, dy = v.y - car.y;
          const fx = Math.cos(car.ang), fy = Math.sin(car.ang);
          const ahead = dx * fx + dy * fy;
          const side = Math.abs(-dx * fy + dy * fx);
          const dist = Math.hypot(dx, dy);
          const near = (ahead > -50 && ahead < 280 && side < 92) ||
            ((car.stopped || car.hornT > 0) && dist < 230 && ahead > -70);
          if (near && (!best || dist < best.dist))
            best = { car, ahead, side, dist };
        }
        return best;
      };
      const asidePoint = (v) => {
        const rd = VIL.roadDist(v.x, v.y);
        const c = VIL.roadPointAt(rd.s);
        let ux = v.x - c.x, uy = v.y - c.y;
        const ul = Math.hypot(ux, uy);
        if (ul < 18) { // standing in the road: step to the nearer verge
          const nx = Math.cos(c.ang + Math.PI / 2), ny = Math.sin(c.ang + Math.PI / 2);
          const sgn = (ux * nx + uy * ny) >= 0 ? 1 : -1;
          ux = nx * sgn; uy = ny * sgn;
        } else { ux /= ul; uy /= ul; }
        const txv = Math.cos(c.ang), tyv = Math.sin(c.ang);
        // Candidate spots: radial steps away from the road plus a
        // ring search around the villager (Mr Doyle's cottage
        // wall, fence and crate leave only the gate gap beside
        // him — a pure radial step lands in the house). Scored by
        // distance, with a clear walking segment strongly
        // preferred; steer() whiskers handle the rest, and an
        // aside timeout (below) prevents any wedge.
        const cands = [];
        for (const extra of [84, 104, 126, 52, 64, 40])
          for (const along of [0, 72, -72, 130, -130, 190, -190])
            cands.push([c.x + ux * (rd.w + extra) + txv * along,
                        c.y + uy * (rd.w + extra) + tyv * along]);
        for (const dist of [44, 62, 84, 112])
          for (let k = 0; k < 16; k++) {
            const a = k / 16 * Math.PI * 2;
            cands.push([v.x + Math.cos(a) * dist, v.y + Math.sin(a) * dist]);
          }
        let best = null, bestScore = 1e9;
        for (const [gx, gy] of cands) {
          if (gx < VIL.AREA.x + 30 || gx > -120) continue;
          if (!free(gx, gy, v.r || 15)) continue;
          const gd = VIL.roadDist(gx, gy).d;
          if (gd < rd.w + 34 || gd < rd.d + 16) continue; // truly clear of the road
          const segLen = Math.hypot(gx - v.x, gy - v.y);
          // clear segment, ignoring the first steps: Mr Doyle
          // shovels inside a crate's collision margin, so a
          // strict segment test from his boots fails everywhere
          const sx = v.x + (gx - v.x) * Math.min(1, 38 / Math.max(segLen, 1));
          const sy = v.y + (gy - v.y) * Math.min(1, 38 / Math.max(segLen, 1));
          const clear = segmentFree(sx, sy, gx, gy, 13);
          const score = segLen + (clear ? 0 : 110);
          if (score < bestScore) { bestScore = score; best = { x: gx, y: gy }; }
        }
        return best;
      };
      for (const v of this.villagers || []) {
        if (v.bubbleT > 0) v.bubbleT -= dt;
        if (v.tapCd > 0) v.tapCd -= dt;
        if (v.candy) { this._updateCandyVillager(v, dt); continue; } // v2.7.67
        const dp = Math.hypot(this.p.x - v.x, this.p.y - v.y);
        const threat = VIL ? carThreat(v) : null;
        if (roadJobs[v.job]) {
          const [s0, s1, sp] = roadJobs[v.job];
          // v2.7.81: Sean CROSSES the road on foot at each end of
          // his stroll. The old code flipped the verge lane's
          // sign the frame his direction reversed, so he
          // teleported ~170 px to the other side of the street.
          // Now his signed lane offset (laneOff) is a real
          // position that only ever moves at walking speed:
          //   wait  — stands on the verge, looks for the car,
          //           steps off only when the road is clear;
          //   cross — walks straight across to the far verge,
          //           hurrying if a car bears down mid-road
          //           (the car brakes for him too), stepping
          //           back to wait if it comes while he is
          //           still on the snow at the edge.
          // v2.7.78: while a car passes he also steps well out
          // onto the snow (asideLane) instead of strolling the
          // verge 62 px from its lane centre and holding it up.
          v.asideLane = v.asideLane || 0;
          const laneWant = threat ? 88 : 26;
          v.asideLane += Math.max(-140 * dt, Math.min(140 * dt, laneWant - v.asideLane));
          v.pose = 'bag';
          if (v.crossPhase !== 'wait' && v.crossPhase !== 'cross') v.crossPhase = null;
          // A car that matters for crossing: approaching his
          // crossing point along the road (either lane), close
          // enough to reach him while he is on the asphalt.
          const carApproach = (range) => {
            let best = null;
            for (const car of this.cars || []) {
              if (car.mode === 'turn' || car.mode === 'shopTurn') continue;
              const along = (v.s - car.s) * car.dir; // >0: crossing ahead of the car
              const dist = Math.hypot(car.x - v.x, car.y - v.y);
              const approaching = along > -70 && along < range;
              if ((approaching || dist < 190) && (!best || dist < best.dist))
                best = { car, along, dist };
            }
            return best;
          };
          let moving = 0; // px/s actually walked this frame (legs)
          if (v.crossPhase === 'wait') {
            v.crossWaitT = (v.crossWaitT || 0) + dt;
            const near = carApproach(460);
            // Clear = nobody approaching, or a long wait behind
            // a car that is itself stopped far off (held up by
            // Nathaniel): crossing in front of a standing car
            // 260+ px away cannot deadlock.
            const clear = !near ||
              (v.crossWaitT > 12 && near.dist > 260 &&
                (near.car.stopped || near.car.speed < 8));
            if (v.crossWaitT > 0.7 && clear) {
              v.crossPhase = 'cross'; v.crossWaitT = 0;
            }
          }
          if (v.crossPhase === 'cross') {
            const rp0 = VIL.roadPointAt(v.s);
            const target = (v.crossDir > 0 ? 1 : -1) * (rp0.w + 26);
            const near = carApproach(320);
            const onRoad = Math.abs(v.laneOff || 0) <= rp0.w + 6;
            // Still on the snow edge of the START side only —
            // past the centre he is committed: stepping "back"
            // from the far edge would walk him across the road
            // again in front of the car.
            const startEdge = (v.laneOff || 0) * (-v.crossDir) > rp0.w + 6;
            if (near && startEdge && near.dist < 330 &&
                near.car.speed > 24) {
              // Car coming and he is still on the snow edge:
              // step back and wait for it like a person.
              v.crossPhase = 'wait'; v.crossWaitT = 0;
            } else {
              // On the asphalt with a car bearing down: hurry
              // across, never freeze in the middle of the road.
              const hurry = near && onRoad && near.dist < 340;
              const crossSp = hurry ? 128 : 84;
              const dLane = target - (v.laneOff || 0);
              const step = Math.max(-crossSp * dt,
                Math.min(crossSp * dt, dLane));
              v.laneOff = (v.laneOff || 0) + step;
              moving = Math.abs(step) / Math.max(dt, 0.001);
              if (Math.abs(target - v.laneOff) < 1.5) {
                v.laneOff = target;
                v.dir = v.crossDir; // now stroll the far verge
                v.crossPhase = null; v.crossDir = 0;
                v.stopT = 0.9; // a breath on the other side
              }
            }
          }
          if (!v.crossPhase) {
            if (v.stopT > 0 || threat) {
              if (v.stopT > 0) v.stopT -= dt;
              v.curSp = 0;
            } else {
              v.s += v.dir * sp * dt;
              moving = sp;
              // End of the stroll: do NOT flip dir (that was
              // the teleport) — wait, look, cross, then walk
              // back along the other verge.
              if (v.s >= s1 && v.dir > 0) {
                v.s = s1; v.crossPhase = 'wait';
                v.crossDir = -1; v.crossWaitT = 0; moving = 0;
              } else if (v.s <= s0 && v.dir < 0) {
                v.s = s0; v.crossPhase = 'wait';
                v.crossDir = 1; v.crossWaitT = 0; moving = 0;
              }
            }
          }
          const rp = VIL.roadPointAt(v.s);
          const nx = Math.cos(rp.ang + Math.PI / 2), ny = Math.sin(rp.ang + Math.PI / 2);
          // laneOff is his real signed offset from the centreline.
          // Old saves have none: derive it from where he stands,
          // so loading never jumps him across the street either.
          if (typeof v.laneOff !== 'number' || Number.isNaN(v.laneOff))
            v.laneOff = (v.x - rp.x) * nx + (v.y - rp.y) * ny;
          if (v.crossPhase !== 'cross') {
            // Strolling / waiting: ease toward the verge lane of
            // the side he is on (deepening while a car passes),
            // at walking speed — the offset never snaps.
            const side = v.crossPhase === 'wait'
              ? (v.crossDir > 0 ? -1 : 1) // still on the old side
              : (v.dir > 0 ? 1 : -1);
            const target = side * (rp.w + v.asideLane);
            const dLane = target - v.laneOff;
            const maxStep = 90 * dt; // brisk step aside, never a snap
            const step = Math.max(-maxStep, Math.min(maxStep, dLane));
            v.laneOff += step;
            if (!moving && Math.abs(step) > 0.01)
              moving = Math.abs(step) / Math.max(dt, 0.001);
          }
          let tx = rp.x + nx * v.laneOff, ty = rp.y + ny * v.laneOff;
          // v2.7.75: the verge lane steps around the unhitched
          // candy machine's core instead of through its middle
          const pushed = machinePushOut(tx, ty, v.r || 15);
          if (pushed) { tx = pushed.x; ty = pushed.y; }
          v.vx = (tx - v.x) / Math.max(dt, 0.001); v.vy = (ty - v.y) / Math.max(dt, 0.001);
          v.x = tx; v.y = ty;
          v.curSp = moving;
          if (moving > 1) v.walkPhase += dt * (4 + moving * 0.075);
          if (v.crossPhase === 'cross') {
            // Face across the road, the way his feet go.
            v.facing = rp.ang + (v.crossDir > 0 ? Math.PI / 2 : -Math.PI / 2);
          } else if (v.crossPhase === 'wait') {
            const near = carApproach(560);
            v.facing = near
              ? Math.atan2(near.car.y - v.y, near.car.x - v.x)
              : rp.ang + (v.crossDir > 0 ? Math.PI / 2 : -Math.PI / 2);
          } else {
            v.facing = threat
              ? Math.atan2(threat.car.y - v.y, threat.car.x - v.x)
              : (v.dir > 0 ? rp.ang : rp.ang + Math.PI);
          }
          v.ang = v.facing;
          continue;
        }
        // v2.7.78: step aside for the car, wait on the snow until
        // it has passed, then walk back to the job.
        if (threat && !v.aside) { v.aside = asidePoint(v); v.asideT = 9; }
        if (v.aside) {
          v.asideT = (v.asideT == null ? 9 : v.asideT) - dt;
          if (v.asideT <= 0 && !threat) { v.aside = null; v.phase = 'walk'; }
          const ad = v.aside ? Math.hypot(v.aside.x - v.x, v.aside.y - v.y) : 0;
          if (!v.aside) { /* timed out: fall through to the job */ }
          else if (!threat && ad < 20) {
            v.aside = null; v.phase = 'walk'; v.curSp = 0;
          } else {
            v.pose = v.job === 'carryWood' ? 'carry' : 'stand';
            if (ad > 14) {
              steer(v, Math.atan2(v.aside.y - v.y, v.aside.x - v.x),
                Math.min(126, 40 + ad * 1.8), dt, v.r,
                (x, y, r) => free(x, y, r), { turn: 3.2, accel: 620, look: 80 });
              v.facing = v.ang;
              v.walkPhase += dt * (4 + v.curSp * 0.09);
            } else {
              v.curSp = Math.max(0, v.curSp - 520 * dt);
              if (threat) v.facing = Math.atan2(threat.car.y - v.y, threat.car.x - v.x);
              v.ang = v.facing;
            }
            v.vx = Math.cos(v.ang) * v.curSp; v.vy = Math.sin(v.ang) * v.curSp;
            continue;
          }
        }
        const route = routes[v.job] || [{ x: v.home.x, y: v.home.y, pose: 'stand', t: 5 }];
        const goal = route[v.routeI % route.length];
        const d = Math.hypot(goal.x - v.x, goal.y - v.y);
        if (v.phase === 'work') {
          v.pose = goal.pose;
          v.vx = 0; v.vy = 0; v.curSp = 0;
          if (dp < 120 && v.bubbleT <= 0) v.facing = Math.atan2(this.p.y - v.y, this.p.x - v.x);
          else if (v.job === 'shovel' || v.job === 'sweep') v.facing = Math.PI / 2;
          else if (v.job === 'carryWood') v.facing = Math.atan2(-545 - v.y, -1568 - v.x);
          v.phaseT -= dt;
          if (v.phaseT <= 0 && route.length > 1) {
            v.routeI = (v.routeI + 1) % route.length;
            v.phase = 'walk';
          } else if (v.phaseT <= 0) v.phaseT = goal.t;
        } else {
          v.pose = v.job === 'carryWood' ? 'carry' : 'stand';
          steer(v, Math.atan2(goal.y - v.y, goal.x - v.x), Math.min(84, 30 + d * 1.4),
            dt, v.r, (x, y, r) => free(x, y, r), { turn: 2.8, accel: 520, look: 80 });
          v.facing = v.ang;
          v.vx = Math.cos(v.ang) * v.curSp; v.vy = Math.sin(v.ang) * v.curSp;
          v.walkPhase += dt * (4 + v.curSp * 0.09);
          if (d < 16) { v.phase = 'work'; v.phaseT = goal.t; v.curSp = 0; }
        }
      }
    }
    _updateVillageDogs(dt) {
      // v2.7.78: dogs that behave like dogs. The old logic chased
      // a point ORBITING Nathaniel (right-up, right-down, sprite
      // flickering between facings) and flipped to a home-wander
      // goal the moment he got close — two contradictory orders,
      // exactly as reported. Now one calm state machine:
      //   follow — Nathaniel is walking: trot at his heel, each
      //     dog its own side, slot swung by his smoothed heading;
      //   roam/sniff — he stands: pick ONE spot around him, walk
      //     there, sniff a while, pick another. No re-aiming
      //     every frame, no orbiting target.
      //   home — he has left the village or gone far away: wander
      //     around their own home. Village dogs NEVER cross the
      //     gate into the playground/yard (hard boundary below).
      const dogs = this.vdogs || [];
      const p = this.p;
      const GATE_X = -112; // west of the gate posts: village side only
      const pSpeed = Math.hypot(p.vx || 0, p.vy || 0);
      if (pSpeed > 55) {
        this._vilPlayerMoveT = 0.7;
        const want = Math.atan2(p.vy, p.vx);
        this._vilPlayerAng = this._vilPlayerAng == null ? want
          : wrapAng(turnToward(this._vilPlayerAng, want, 1.7 * dt));
      } else if (this._vilPlayerMoveT > 0) this._vilPlayerMoveT -= dt;
      const playerMoving = (this._vilPlayerMoveT || 0) > 0;
      const playerInVillage = p.x < -40 && p.y < 10 && p.y > -800;
      const ciociHere = this.cioci && this.cioci.phase === 'village';
      dogs.forEach((d, di) => {
        if (d.barkT > 0) d.barkT -= dt;
        if (d.barkCd > 0) d.barkCd -= dt;
        if (!d.mode) d.mode = 'home';
        const dp = Math.hypot(p.x - d.x, p.y - d.y);
        const nearThreat = dp < 140 || (ciociHere &&
          Math.hypot(this.cioci.x - d.x, this.cioci.y - d.y) < 130);
        // v2.7.72: dogs bark rarely — one greeting, then quiet
        if (nearThreat && d.barkCd <= 0) {
          d.barkCd = 16 + Math.random() * 12;
          d.barkT = 1.5;
          this._bark(d);
        }
        // engage / disengage with hysteresis, never per-frame flip
        if (d.mode === 'home') {
          if (playerInVillage && dp < 300) { d.mode = 'follow'; d.goalT = 0; }
        } else if (!playerInVillage || dp > 460) {
          d.mode = 'home'; d.goalT = 0; d.sniffT = 0;
        }
        // the boundary is part of collision: a dog already east of
        // it (old save) may only walk back west through the lane
        const dogFree = (x, y, r) => free(x, y, r) &&
          (x <= GATE_X || (d.x > GATE_X && x <= d.x + 1));
        const clearOfPeople = (x, y) =>
          Math.hypot(x - p.x, y - p.y) > 58 &&
          (!ciociHere || Math.hypot(x - this.cioci.x, y - this.cioci.y) > 72) &&
          dogs.every((o) => o === d || Math.hypot(x - o.x, y - o.y) > 62);
        const pickSpot = (cx, cy, rMin, rMax) => {
          for (let i = 0; i < 16; i++) {
            const a = Math.random() * Math.PI * 2;
            const rr = rMin + Math.random() * (rMax - rMin);
            const gx = cx + Math.cos(a) * rr, gy = cy + Math.sin(a) * rr;
            if (gx > GATE_X - 8 || gy < -770 || gy > -24) continue;
            if (!dogFree(gx, gy, d.r)) continue;
            if (VIL.onRoad(gx, gy, 2)) continue;
            if (!clearOfPeople(gx, gy)) continue;
            if (dogs.some((o) => o !== d && o.tx != null &&
                Math.hypot(gx - o.tx, gy - o.ty) < 66)) continue;
            d.tx = gx; d.ty = gy; return true;
          }
          return false;
        };
        let tx = null, ty = null, sp = 110, sniffing = false;
        if (d.x > GATE_X) {
          // east of the gate (old save / shoved): straight back west
          tx = -210; ty = -304 + (di ? 44 : -44); sp = 190; d.mode = 'home';
        } else if (d.mode === 'follow' && playerMoving) {
          d.sniffT = 0;
          const base = (this._vilPlayerAng || 0) + Math.PI + (di ? -0.82 : 0.82);
          const slotR = di ? 104 : 92;
          // first slot clear of Cioci / the other dog / solids wins;
          // candidates step around Nathaniel, never onto anybody
          for (const off of [0, 0.75, -0.75, 1.5, -1.5, 2.3, -2.3]) {
            const gx = p.x + Math.cos(base + off) * slotR;
            const gy = p.y + Math.sin(base + off) * slotR;
            if (gx > GATE_X - 6) continue;
            if (!dogFree(gx, gy, d.r)) continue;
            if (ciociHere && Math.hypot(gx - this.cioci.x, gy - this.cioci.y) < 72) continue;
            if (dogs.some((o) => o !== d && Math.hypot(gx - o.x, gy - o.y) < 58)) continue;
            tx = gx; ty = gy; break;
          }
          if (tx == null) { tx = Math.min(p.x - 70, GATE_X - 20); ty = p.y + (di ? 56 : -56); }
          d.tx = tx; d.ty = ty;
          const dd0 = Math.hypot(tx - d.x, ty - d.y);
          sp = dd0 > 190 ? 258 : dd0 > 90 ? 214 : 172;
        } else {
          // roam around Nathaniel (standing) or around home
          const anchor = d.mode === 'follow' ? p : d.home;
          const rMin = d.mode === 'follow' ? 78 : 30;
          const rMax = d.mode === 'follow' ? 172 : 150;
          d.goalT = (d.goalT || 0) - dt;
          if (d.sniffT > 0) {
            d.sniffT -= dt; sniffing = true;
            if (d.sniffT <= 0) d.goalT = 0; // next spot after the sniff
          } else {
            const ddGoal = Math.hypot((d.tx || d.x) - d.x, (d.ty || d.y) - d.y);
            const anchorMoved = d.anchorX == null ||
              Math.hypot(anchor.x - d.anchorX, anchor.y - d.anchorY) > 84;
            if (d.goalT <= 0 || anchorMoved) {
              if (pickSpot(anchor.x, anchor.y, rMin, rMax)) {
                d.anchorX = anchor.x; d.anchorY = anchor.y;
                d.goalT = 8; // committed: no new orders mid-walk
              } else { d.goalT = 1.2; d.sniffT = 1.4; sniffing = true; }
            } else if (ddGoal < 18) {
              d.sniffT = 1.7 + Math.random() * 1.9; sniffing = true;
            }
            if (!sniffing) { tx = d.tx; ty = d.ty; sp = 112; }
          }
        }
        if (tx != null) {
          const dd = Math.hypot(tx - d.x, ty - d.y);
          if (dd > 13) {
            steer(d, Math.atan2(ty - d.y, tx - d.x),
              Math.min(sp, 42 + dd * 1.9), dt, d.r, dogFree,
              { turn: 3.1, accel: 680, look: 74 });
            d.facing = wrapAng(turnToward(d.facing == null ? d.ang : d.facing, d.ang, 5.2 * dt));
            d.walkPhase += dt * (5 + d.curSp * 0.11);
          } else {
            d.curSp = Math.max(0, d.curSp - 520 * dt);
            if (d.mode === 'follow')
              d.facing = wrapAng(turnToward(d.facing, Math.atan2(p.y - d.y, p.x - d.x), 2.6 * dt));
            d.ang = d.facing;
            d.walkPhase += dt * 3;
          }
        } else { // sniffing: stand, nose down, look about slowly
          d.curSp = Math.max(0, d.curSp - 560 * dt);
          const look = d.mode === 'follow'
            ? Math.atan2(p.y - d.y, p.x - d.x)
            : (d.facing || 0) + Math.sin((this.time || 0) * 0.7 + (d.seed || 0) * 9) * dt * 0.8;
          d.facing = wrapAng(turnToward(d.facing == null ? d.ang : d.facing, look, 2.2 * dt));
          d.ang = d.facing;
          d.walkPhase += dt * 2.2;
        }
        d.vx = Math.cos(d.ang) * d.curSp; d.vy = Math.sin(d.ang) * d.curSp;
        // v2.7.78: sprite facing with diagonal dead zone + hold
        // (faceHeading, the yard dogs' anti-flicker rule) instead
        // of raw dirFrom, which blinked right-up-right-down.
        faceHeading(d, dt, 0.22);
      });
      // v2.7.77 separation, gentled in v2.7.78: the dog steps
      // aside at walking pace (capped step, boundary respected)
      // instead of teleporting the full overlap in one frame.
      const stepAside = (d, ox, oy, minD) => {
        let dx = d.x - ox, dy = d.y - oy;
        let dist = Math.hypot(dx, dy);
        if (dist >= minD) return;
        if (dist < 0.01) { dx = Math.cos((d.seed || 0) * 9); dy = Math.sin((d.seed || 0) * 9); dist = 1; }
        const ux = dx / dist, uy = dy / dist;
        const need = Math.min(minD - dist, 96 * dt);
        for (const rot of [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2]) {
          const ca = Math.cos(rot), sa = Math.sin(rot);
          const nx = d.x + (ux * ca - uy * sa) * need;
          const ny = d.y + (ux * sa + uy * ca) * need;
          if (nx > GATE_X && d.x <= GATE_X) continue;
          if (free(nx, ny, d.r)) { d.x = nx; d.y = ny; return; }
        }
      };
      for (let pass = 0; pass < 2; pass++) {
        for (const d of dogs) {
          if (ciociHere) stepAside(d, this.cioci.x, this.cioci.y, 56);
          if (playerInVillage) stepAside(d, p.x, p.y, 46);
          for (const o of dogs) if (o !== d) stepAside(d, o.x, o.y, 54);
        }
      }
    }
    // v2.7.76: deer that behave like deer. Graze with the head
    // down, wander a few steps, graze again; freeze and stare at
    // whatever startled them (turning smoothly, never snapping
    // around); then gallop AWAY from the threat across the
    // fields, look back, and trot home when it is quiet. Two of
    // them graze the field together.
    _updateDeer(dt) {
      if (!VIL) return;
      // v2.7.77: ONE shared "look, a deer" per sighting of the
      // pair — it re-arms only once Nathaniel has gone well away
      // from BOTH deer, so coming back is a fresh sighting.
      const farFromBoth = [this.deer, this.deer2].every((dr) =>
        !dr || Math.hypot(this.p.x - dr.x, this.p.y - dr.y) > 620);
      if (farFromBoth) this.deerLineSaid = false;
      if (this.deer) this._updateOneDeer(dt, this.deer, true);
      if (this.deer2) this._updateOneDeer(dt, this.deer2, true);
    }
    _updateOneDeer(dt, d, voice) {
      const threats = [this.p];
      if (this.cioci) threats.push(this.cioci);
      for (const dg of this.vdogs || []) threats.push(dg);
      for (const car of this.cars || []) threats.push(car);
      let nearest = 1e9, threat = null;
      for (const th of threats) {
        const dist = Math.hypot(th.x - d.x, th.y - d.y);
        if (dist < nearest) { nearest = dist; threat = th; }
      }
      const home = d.home || VIL.DEER_HOME;
      // head down only while standing and grazing, eased both ways
      const grazeWant = (d.mode === 'graze' && (d.curSp || 0) < 8) ? 1 : 0;
      d.grazeAmt = Math.max(0, Math.min(1,
        (d.grazeAmt || 0) + (grazeWant ? dt * 1.4 : -dt * 3.2)));
      const moveTo = (tx, ty, sp, turn) => {
        const dd = Math.hypot(tx - d.x, ty - d.y);
        if (dd < 12) { d.curSp = Math.max(0, d.curSp - 600 * dt); d.vx = 0; d.vy = 0; return dd; }
        steer(d, Math.atan2(ty - d.y, tx - d.x),
          Math.min(sp, 46 + dd * 1.7), dt, d.r,
          (x, y, r) => free(x, y, r), { turn: turn || 2.4, accel: 700, look: 80 });
        // the pose follows the heading smoothly, never snaps
        d.facing = turnToward(d.facing, d.ang, 3.8 * dt);
        d.vx = Math.cos(d.ang) * d.curSp; d.vy = Math.sin(d.ang) * d.curSp;
        d.walkPhase += dt * (1 + d.curSp * 0.048);
        return dd;
      };
      const stand = () => {
        d.curSp = Math.max(0, (d.curSp || 0) - 700 * dt);
        d.vx = 0; d.vy = 0;
      };
      const lookAt = (tx, ty, rate) => {
        d.facing = turnToward(d.facing, Math.atan2(ty - d.y, tx - d.x), rate * dt);
        d.ang = d.facing;
      };
      const enterFlee = () => {
        d.mode = 'flee'; d.fleeT = 0;
        // one fixed bolt destination: away from the threat,
        // kept inside the open field north of the road, so she
        // runs a clean line instead of orbiting a moving target
        let away = threat ? Math.atan2(d.y - threat.y, d.x - threat.x) : d.facing;
        const alongField = Math.atan2(-700 - d.y, (d.x > home.x ? -1620 : -800) - d.x);
        away += Math.max(-0.65, Math.min(0.65, wrapAng(alongField - away))) * 0.5;
        d.fleeTx = Math.max(-1780, Math.min(-680, d.x + Math.cos(away) * 560));
        d.fleeTy = Math.max(-752, Math.min(-588, d.y + Math.sin(away) * 560));
      };
      d.modeT -= dt;
      if (d.mode === 'graze') {
        if (nearest < 230) {
          d.mode = 'alert'; d.modeT = 0.85; stand();
          // v2.7.77: Nathaniel OR Cioci says it — one of the two,
          // never both one after the other. (Cioci trailing behind
          // used to chime in 1.5 s after Nathaniel every time.)
          const playerDist = Math.hypot(this.p.x - d.x, this.p.y - d.y);
          if (voice && !this.deerLineSaid && playerDist < 430) {
            this.deerLineSaid = true;
            d.saidLine = true;
            const ciociSpeaks = this.cioci && this.cioci.phase === 'village' &&
              Math.random() < 0.5;
            if (ciociSpeaks)
              this._ciociSay(this.cioci, { text: 'Look, a deer! 🦌', voice: 'cioci_deer' }, 3.4);
            else
              this.say('Look! A deer! 🦌');
          }
        } else if (Math.hypot(d.tx - d.x, d.ty - d.y) > 16) {
          moveTo(d.tx, d.ty, 48, 2.0); // amble to the next patch
        } else {
          stand();
          if (d.modeT <= 0) {
            // graze a while, then pick a nearby patch (or stay)
            d.modeT = 3.5 + Math.random() * 4.5;
            if (Math.random() < 0.8) {
              const gx = home.x + (Math.random() - 0.5) * 260;
              const gy = home.y + (Math.random() - 0.5) * 110;
              if (free(gx, gy, d.r)) { d.tx = gx; d.ty = gy; }
            }
          }
        }
      } else if (d.mode === 'alert') {
        stand();
        if (threat) lookAt(threat.x, threat.y, 2.6); // ears up, stare
        if (nearest > 340) { d.mode = 'graze'; d.modeT = 2.5; d.tx = d.x; d.ty = d.y; }
        else if (d.modeT <= 0) enterFlee();
      } else if (d.mode === 'flee') {
        d.fleeT = (d.fleeT || 0) + dt;
        if (d.fleeTx == null) enterFlee();
        const dd = moveTo(d.fleeTx, d.fleeTy, 268, 3.2);
        if (dd < 46 && nearest < 430 && d.fleeT < 8) enterFlee(); // still chased: bolt again
        else if ((d.fleeT > 2.2 && nearest > 430) || d.fleeT > 9 || dd < 30) {
          d.mode = 'hide'; d.modeT = 3.5 + Math.random() * 3; d.fleeTx = null;
        }
      } else if (d.mode === 'hide') {
        stand();
        if (threat && nearest < 460) lookAt(threat.x, threat.y, 2.2);
        if (nearest < 210) enterFlee();
        else if (d.modeT <= 0) { d.mode = 'return'; d.modeT = 40; }
      } else if (d.mode === 'return') {
        if (nearest < 215) { d.mode = 'alert'; d.modeT = 0.7; stand(); }
        else {
          const dd = moveTo(home.x, home.y, 98, 2.6); // trot home
          if (dd < 36 || d.modeT <= 0) {
            d.mode = 'graze'; d.modeT = 3 + Math.random() * 3;
            d.saidLine = false; d.tx = d.x; d.ty = d.y;
          }
        }
      } else { d.mode = 'graze'; d.modeT = 3; }
    }
    // --- cars: drive the winding road, STOP for pedestrians, wait,
    // honk, never run anyone over
    _updateCars(dt) {
      if (!VIL) return;
      const playerNearVillage = this.inVillage(this.p.x, this.p.y);
      this.carTimer -= dt;
      // v2.7.68: ONE car at a time and only once in a while —
      // it comes from the far (shop) end, drives to the turning
      // area in front of the yard entrance, turns around there
      // and drives back. Long quiet gaps between visits.
      if (playerNearVillage && this.carTimer <= 0 && (this.cars || []).length < 1) {
        const spawnS = VIL.ROAD_LEN - 90;
        const spawnPt = VIL.roadPointAt(spawnS);
        if (Math.hypot(spawnPt.x - this.p.x, spawnPt.y - this.p.y) < 420) {
          this.carTimer = 4; // never materialise on top of Nathaniel
        } else {
        this.carTimer = 58 + Math.random() * 36;
        const cols = ['#b43a2e', '#2e5a8a', '#3a7a4f', '#c2852e', '#6b4a8a', '#8a8f96'];
        this.cars.push({
          s: spawnS,
          dir: -1, mode: 'road', turned: false,
          speed: 0, cruise: 128 + Math.random() * 30,
          color: cols[Math.floor(Math.random() * cols.length)],
          x: 0, y: 0, ang: 0, stopped: false, waitT: 0, hornT: 0, hornCd: 0,
          seed: Math.random(), shopTurns: 0, leaving: false,
        });
        }
      } else if (this.carTimer <= 0) {
        this.carTimer = 5;
      }
      const peds = [this.p];
      if (this.cioci) peds.push(this.cioci);
      for (const v of this.villagers || []) peds.push(v);
      for (const d of this.vdogs || []) peds.push(d);
      if (this.machine && this.machine.state !== 'barn') peds.push(this.machine);
      if (this.yardSled && this.yardSled.state !== 'gone') peds.push(this.yardSled);
      for (let i = this.cars.length - 1; i >= 0; i--) {
        const car = this.cars[i];
        if (car.hornT > 0) car.hornT -= dt;
        if (car.hornCd > 0) car.hornCd -= dt;
        // v2.7.68: position by mode — road lane, the turning
        // loop on the plac manewrowy, or blending back onto the
        // westbound lane after the turn.
        if (!car.mode) car.mode = 'road'; // pre-2.7.68 saves
        if (car.mode === 'road' && car.dir < 0 && !car.turned && car.s <= 245) {
          if (car.s < 150) { this.cars.splice(i, 1); continue; } // old save past the gate
          car.mode = 'turn'; car.turnD = 0; car.turned = true;
        }
        // v2.7.78: the shop end. A westbound car no longer
        // VANISHES at the end of the road by the shop — it drives
        // out onto the snow south of the shop, swings round in a
        // wide arc and heads back east. It only leaves for good
        // at that end when Nathaniel is far away AND it has
        // already made the snow turn at least once, so nobody
        // ever watches it disappear.
        if (car.mode === 'road' && car.dir > 0 && !car.leaving &&
            car.s >= VIL.ROAD_LEN - 215) {
          const farFromPlayer = Math.hypot(this.p.x - car.x, this.p.y - car.y) > 920;
          if ((car.shopTurns || 0) >= 1 && farFromPlayer) {
            car.leaving = true; // unseen exit, long quiet gap follows
          } else if (car.s > VIL.ROAD_LEN - 66) {
            this.cars.splice(i, 1); continue; // old save past the turn
          } else {
            car.mode = 'shopTurn'; car.turnD = 0;
            car.shopS = car.s; car.shopTurns = (car.shopTurns || 0) + 1;
            car.uturning = true;
          }
        }
        const lanePos = () => {
          const rp = VIL.roadPointAt(car.s);
          const lane = car.dir > 0 ? 24 : -24; // v2.7.67 wide road, slim car core
          const nx = Math.cos(rp.ang + Math.PI / 2), ny = Math.sin(rp.ang + Math.PI / 2);
          return { x: rp.x + nx * lane, y: rp.y + ny * lane,
            ang: car.dir > 0 ? rp.ang : rp.ang + Math.PI };
        };
        // U-turn path across the turning bulb: east along the
        // south lane, swing round the east end, back west on the
        // north lane (cubic Bezier, sampled by arc length).
        const turnPath = () => {
          const P = [[-218, -279], [-82, -279], [-82, -323], [-218, -323]];
          const pts = [];
          for (let k = 0; k <= 48; k++) {
            const t = k / 48, u = 1 - t;
            pts.push({
              x: u*u*u*P[0][0] + 3*u*u*t*P[1][0] + 3*u*t*t*P[2][0] + t*t*t*P[3][0],
              y: u*u*u*P[0][1] + 3*u*u*t*P[1][1] + 3*u*t*t*P[2][1] + t*t*t*P[3][1],
            });
          }
          let len = 0; pts[0].d = 0;
          for (let k = 1; k < pts.length; k++) {
            len += Math.hypot(pts[k].x - pts[k-1].x, pts[k].y - pts[k-1].y);
            pts[k].d = len;
          }
          return { pts, len };
        };
        // v2.7.78: snow U-turn by the shop — off the westbound
        // lane, west past the road end, south onto the snowfield,
        // east along the packed snow, merging back onto the
        // eastbound lane. Catmull-Rom through hand-placed points
        // (clear of the shop door, Mrs Byrne, props, cemetery).
        const shopTurnPath = () => {
          const s0 = car.shopS || (VIL.ROAD_LEN - 215);
          const rp = VIL.roadPointAt(s0);
          const nx = Math.cos(rp.ang + Math.PI / 2), ny = Math.sin(rp.ang + Math.PI / 2);
          const wx = Math.cos(rp.ang), wy = Math.sin(rp.ang); // westbound unit
          const A = { x: rp.x + nx * 24, y: rp.y + ny * 24 };
          const offs = [[0, 0], [96, 4], [186, 42], [200, 102],
            [136, 148], [6, 158], [-92, 132]];
          const ctrl = offs.map(([along, south]) => ({
            x: A.x + wx * along - nx * south,
            y: A.y + wy * along - ny * south,
          }));
          const rp2 = VIL.roadPointAt(Math.max(160, s0 - 215));
          const nx2 = Math.cos(rp2.ang + Math.PI / 2), ny2 = Math.sin(rp2.ang + Math.PI / 2);
          ctrl.push({ x: rp2.x - nx2 * 24, y: rp2.y - ny2 * 24 }); // eastbound lane
          const ext = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]];
          const pts = [];
          for (let j = 1; j < ext.length - 2; j++) {
            const p0 = ext[j - 1], p1 = ext[j], p2 = ext[j + 1], p3 = ext[j + 2];
            for (let k = 0; k < 14; k++) {
              const t = k / 14, t2 = t * t, t3 = t2 * t;
              const cr = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t +
                (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
              pts.push({ x: cr(p0.x, p1.x, p2.x, p3.x), y: cr(p0.y, p1.y, p2.y, p3.y) });
            }
          }
          pts.push({ ...ctrl[ctrl.length - 1] });
          let len = 0; pts[0].d = 0;
          for (let k = 1; k < pts.length; k++) {
            len += Math.hypot(pts[k].x - pts[k-1].x, pts[k].y - pts[k-1].y);
            pts[k].d = len;
          }
          return { pts, len };
        };
        if (car.mode === 'turn' || car.mode === 'shopTurn') {
          const { pts, len } = car.mode === 'shopTurn' ? shopTurnPath() : turnPath();
          car.turnLen = len;
          const d = Math.max(0, Math.min(len, car.turnD || 0));
          let k = 1; while (k < pts.length - 1 && pts[k].d < d) k++;
          const a = pts[k - 1], b = pts[k];
          const f = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0;
          car.x = a.x + (b.x - a.x) * f;
          car.y = a.y + (b.y - a.y) * f;
          car.ang = Math.atan2(b.y - a.y, b.x - a.x);
        } else if (car.mode === 'merge') {
          const lp = lanePos();
          const f = Math.min(1, car.mergeT || 0);
          const e = f * f * (3 - 2 * f);
          car.x = car.mergeFrom.x + (lp.x - car.mergeFrom.x) * e;
          car.y = car.mergeFrom.y + (lp.y - car.mergeFrom.y) * e;
          let da = lp.ang - car.mergeFrom.ang;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          car.ang = car.mergeFrom.ang + da * e;
        } else {
          const lp = lanePos();
          car.x = lp.x; car.y = lp.y; car.ang = lp.ang;
        }
        // anyone in the way ahead? brake to a stop and wait.
        // v2.7.68: brake EARLY and proportionally, and never creep
        // into the pedestrian — the old fixed brake from cruise
        // stopped the bumper inside Nathaniel's body circle
        // (44 px centre-to-centre), wedging him in front of the
        // car. Now the car eases to a halt ~95 px ahead of anyone
        // in its lane and hard-stops if someone steps in close.
        const fx = Math.cos(car.ang), fy = Math.sin(car.ang);
        let blocked = false;
        let blockedByPerson = false;
        let nearestAhead = Infinity;
        let nearestBehind = Infinity;
        for (const ped of peds) {
          const dx = ped.x - car.x, dy = ped.y - car.y;
          const ahead = dx * fx + dy * fy;
          const side = Math.abs(-dx * fy + dy * fx);
          if (ahead > -10 && ahead < 210 && side < 46) {
            blocked = true;
            if (ped === this.p || ped === this.cioci) blockedByPerson = true;
            if (ahead < nearestAhead) nearestAhead = ahead;
          }
          // v2.7.77: reversing needs the way BEHIND clear too
          if (ahead < -18 && ahead > -130 && side < 48 &&
              -ahead < nearestBehind) nearestBehind = -ahead;
          // v2.7.77: proximity freeze only for someone in the
          // FRONT half — a villager sweeping beside the road
          // (Mrs Byrne by the shop) or a person behind the car
          // must not strand it; the ahead cone protects the path
          // v2.7.78: proximity freeze only inside the lane's
          // width — a villager beside the road (Mr Doyle at
          // 63-76 px from the lane centre) steps aside himself
          // now and must not strand the car honking at him.
          if (!car.uturning && ahead > -24 && side < 54 && Math.hypot(dx, dy) < 72) blocked = true;
        }
        // v2.7.77: the shop end of the road (west). A car held up
        // here does NOT stand honking at the end of the road —
        // it reverses and turns around on the street instead.
        const nearShopEnd = car.s > VIL.ROAD_LEN - 760;
        // keep distance from the car ahead
        for (const other of this.cars) {
          if (other === car || other.dir !== car.dir) continue;
          const gap = (other.s - car.s) * car.dir;
          if (gap > 0 && gap < 118) blocked = true;
        }
        if (car.mode === 'reverse') {
          // v2.7.77: back up along the lane, slowly, only while
          // nobody is behind; then swing round (U-turn merge
          // onto the opposite lane) and drive off the other way.
          car.reversing = true;
          car.stopped = nearestBehind < 84 && car.speed < 6;
          const rTarget = nearestBehind === Infinity ? 46
            : Math.max(0, Math.min(46, (nearestBehind - 80) * 1.7));
          car.speed += Math.max(-260 * dt, Math.min(160 * dt, rTarget - car.speed));
          if (car.speed < 0) car.speed = 0;
          if (nearestBehind < 72) car.speed = 0; // someone right behind: wait, no honk
          const step = car.speed * dt;
          car.s -= car.dir * step;
          car.revD = (car.revD || 0) - step;
          const sClamped = Math.max(170, Math.min(VIL.ROAD_LEN - 66, car.s));
          if (sClamped !== car.s) { car.s = sClamped; car.revD = 0; }
          if (car.revD <= 0) {
            car.dir = -car.dir;
            if (car.dir < 0) car.turned = false; // eastbound again: plac turn still ahead
            car.mode = 'merge'; car.mergeT = 0; car.mergeDur = 2.3;
            car.mergeFrom = { x: car.x, y: car.y, ang: car.ang };
            car.uturning = true; car.reversing = false;
            car.speed = Math.min(car.speed, 30);
          }
          continue;
        }
        car.reversing = false;
        const cap = car.mode === 'shopTurn' ? Math.min(car.cruise, 54)
          : car.mode === 'turn' ? Math.min(car.cruise, 62)
          : car.uturning ? Math.min(car.cruise, 54) : car.cruise; // slow on the plac / U-turn
        let target = cap;
        if (blocked) {
          target = nearestAhead === Infinity ? 0
            : Math.max(0, Math.min(cap, (nearestAhead - 95) * 1.7));
          if (nearestAhead < 82) { target = 0; car.speed = 0; } // stepped in close: freeze, never push into him
        }
        const accel = blocked ? 460 : 120;
        car.speed += Math.max(-accel * dt, Math.min(accel * dt, target - car.speed));
        if (car.speed < 0) car.speed = 0;
        car.stopped = blocked && car.speed < 6;
        if (car.stopped) {
          car.waitT += dt;
          if (this.cioci && this.cioci.phase === 'village' &&
              Math.hypot(this.p.x - car.x, this.p.y - car.y) < 300 &&
              !this.villageFlags.carWarned) {
            this.villageFlags.carWarned = true;
            this._ciociSay(this.cioci, { text: 'Careful, Nathaniel! A car is coming! 🚗', voice: 'cioci_car' }, 4.0);
          }
          // Nathaniel/Cioci holding it up at the shop end: turn
          // round promptly. A villager just crossing the road
          // gets a proper wait first — she clears in seconds,
          // and reversing for her only ping-pongs the car.
          if (nearShopEnd && car.mode !== 'turn' && car.mode !== 'shopTurn' &&
              car.s < VIL.ROAD_LEN - 430 &&
              car.waitT > (blockedByPerson ? 2.2 : 7)) {
            // v2.7.77: held up at the shop end — reverse and
            // turn around on the street, never stand there
            // honking like a fool at the end of the road
            car.mode = 'reverse'; car.revD = 92; car.waitT = 0;
            car.hornT = 0; car.speed = 0; car.stopped = false;
          } else if (car.waitT > 2.6 && car.hornCd <= 0) {
            car.hornCd = 5; car.hornT = 1.1; car.waitT = 0;
            this._tone('square', 392, 392, 0.22, 0.16, car);
            setTimeout(() => this._tone('square', 392, 392, 0.18, 0.14, car), 260);
          }
        } else car.waitT = 0;
        if (car.mode === 'turn' || car.mode === 'shopTurn') {
          car.turnD = (car.turnD || 0) + car.speed * dt;
          if (car.turnD >= (car.turnLen || 1e9)) {
            if (car.mode === 'shopTurn') {
              // back on the eastbound lane, plac turn ahead again
              car.mode = 'road'; car.dir = -1; car.turned = false;
              car.uturning = false;
              car.s = Math.max(160, (car.shopS || VIL.ROAD_LEN - 215) - 215);
            } else {
              car.mode = 'merge'; car.dir = 1; car.s = 248; car.mergeT = 0;
              car.mergeFrom = { x: car.x, y: car.y, ang: car.ang };
            }
          }
        } else {
          car.s += car.dir * car.speed * dt;
          if (car.mode === 'merge') {
            car.mergeT = (car.mergeT || 0) + dt / (car.mergeDur || 1.3);
            if (car.mergeT >= 1) { car.mode = 'road'; car.uturning = false; }
          }
          // v2.7.78: gone only on the unseen far-away exit
          if (car.s > VIL.ROAD_LEN - 60) this.cars.splice(i, 1);
        }
      }
      VIL_CAR_SOLIDS = (this.cars || []).map((c) => ({ x: c.x, y: c.y, ang: c.ang }));
    }
    // --- Cioci comes along to the village (v2.7.67: she pops in
    // at the scene gate right behind Nathaniel when he crosses)
    _ciociVillageArrive() {
      const p = this.p;
      if (!p || this.fleeing) return;
      if (!this.cioci) {
        // v2.7.70: towing the cart, she arrives south of him,
        // not inside the cart trailing east of the gate spawn
        const towing = this.machine && this.machine.state === 'carried';
        const sx = towing ? p.x - 6 : p.x + 64, sy = towing ? p.y + 62 : p.y + 34;
        this.startCiociVisit();
        if (this.cioci) {
          const c = this.cioci;
          c.x = sx; c.y = sy; c.phase = 'village'; c.phaseT = 0;
          c.greeted = true; c.saidCold = true;
          c.ang = Math.atan2(p.y - sy, p.x - sx); c.dir = dirOf(c.ang);
          c.villageWalkT = 26 + Math.random() * 18;
          c.shopSaid = false; c.carWarnCd = 0;
          this._ciociSay(c, { text: "Wait for me, Nathaniel! I'll come with you! 🧣", voice: 'cioci_come_with_you' }, 5.4);
          this.stars(sx, sy - 20, '#9bf6df', 10);
        }
      } else if (this.cioci.phase === 'seek' || this.cioci.phase === 'stand' ||
                 this.cioci.phase === 'follow' || this.cioci.phase === 'return') {
        const c = this.cioci;
        const towing = this.machine && this.machine.state === 'carried';
        c.x = towing ? p.x - 6 : p.x + 64; c.y = towing ? p.y + 62 : p.y + 34;
        c.vx = 0; c.vy = 0; c.curSp = 0;
        c.phase = 'village'; c.phaseT = 0;
        c.villageWalkT = 26 + Math.random() * 18;
        c.shopSaid = false; c.carWarnCd = 0;
        this._ciociSay(c, { text: "Wait for me, Nathaniel! I'll come with you! 🧣", voice: 'cioci_come_with_you' }, 5.4);
      }
    }
    _updateCiociVillage(dt) {
      const c = this.cioci, p = this.p;
      if (!c || c.phase !== 'village') return;
      if (c.carWarnCd > 0) c.carWarnCd -= dt;
      c.villageWalkT = (c.villageWalkT == null ? 30 : c.villageWalkT) - dt;
      if (c.villageWalkT <= 0 && this.inVillage(p.x, p.y)) {
        c.villageWalkT = 34 + Math.random() * 22;
        if (c.bubbleT <= 0)
          this._ciociSay(c, { text: 'What a lovely walk. Stay close to me, sweetheart. 🧣', voice: 'cioci_village_walk' }, 5.5);
      }
      if (!c.shopSaid && VIL && Math.hypot(p.x - VIL.SHOP.doorX, p.y - VIL.SHOP.doorY) < 230) {
        c.shopSaid = true;
        if (c.bubbleT <= 0)
          this._ciociSay(c, { text: "Let's see what the shop has today. 🛍️", voice: 'cioci_shop' }, 3.6);
      }
      // warn about a car bearing down on Nathaniel on the road
      if (c.carWarnCd <= 0 && VIL && VIL.onRoad(p.x, p.y, 6)) {
        for (const car of this.cars || []) {
          if (car.speed > 40 && Math.hypot(car.x - p.x, car.y - p.y) < 270) {
            c.carWarnCd = 14;
            if (c.bubbleT <= 0)
              this._ciociSay(c, { text: 'Careful, Nathaniel! A car is coming! 🚗', voice: 'cioci_car' }, 4.0);
            break;
          }
        }
      }
      // follow at a companion distance, A* around everything
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      c.vx = Math.cos(c.ang) * (c.curSp || 0); // fresh velocity for snowball lead
      c.vy = Math.sin(c.ang) * (c.curSp || 0);
      if (d > 84) {
        const sp = d > 260 ? 242 : 188; // she keeps up on the walk
        this._ciociStep(c, p.x, p.y, sp, dt);
      } else {
        c.ang = wrapAng(turnToward(c.ang, Math.atan2(p.y - c.y, p.x - c.x), 3.2 * dt));
        c.dir = dirOf(c.ang); c.moving = false;
        c.curSp = Math.max(0, c.curSp - 420 * dt);
      }
    }
    // --- candy floss sales: a kid in range every 25-35 s
    // v2.7.73 (Castiel's rule): the placed machine farms on its
    // own — the euro ALWAYS lands, wherever Nathaniel is. But he
    // only says "One euro! Thank you!" (bubble + voice, and the
    // coin sound / toast in game.js) when the machine is inside
    // his SIGHT circle: a generous radius around him, much wider
    // than what fits on the phone screen (~358x776 world units at
    // 100% zoom), yet nowhere near across the village. From far
    // away he simply does not know a sale happened — no line, no
    // announcement, the counter just quietly ticks up. The same
    // gate covers the final "All the sugar is gone!": discovered
    // at the machine, not announced from the other end of town.
    _candySaleSeen(m) {
      if (!this.active || !this.p || !m) return false;
      return Math.hypot(this.p.x - m.x, this.p.y - m.y) <= 600;
    }
    // One shared sale completion for both customer kinds
    // (villager in the village, kid on the playground/rink), so
    // the sight rule can never drift between the two paths.
    _completeCandySale(m) {
      if (!this.candy.hasSugar || this.candy.sold >= 30 || !m || m.state !== 'placed') return false;
      this.candy.sold += 1;
      const seen = this._candySaleSeen(m);
      this.lastCandySale = { // QA: proof of the sight gate
        sold: this.candy.sold, seen,
        dist: this.p ? Math.round(Math.hypot(this.p.x - m.x, this.p.y - m.y)) : null,
        at: this.time || 0,
      };
      if (this.onGainEuros) this.onGainEuros(1, 'candy', { silent: !seen });
      this.float(m.x, m.y - 74, '+€1 🍭', '#ffb7d9'); // v2.7.74 above the little dome
      this.stars(m.x, m.y - 24, '#ffb7d9', 10);
      if (seen) this.say(this.candy.sold >= 30 ? 'All the sugar is gone! 🍭' : 'One euro! Thank you! 🍭');
      if (this.candy.sold >= 30) {
        this.candy.hasSugar = false;
        this.shop.sugarGone = true;
        // v2.7.83: selling has just ENDED (30th floss, sugar
        // gone) — only now does the 30-minute delivery clock
        // start. Not at purchase, not at placing the machine,
        // not at the first sale: from this exact moment.
        this.shop.sugarSoldOutAt = Date.now();
        this.shop.sugarRestockAt = this.shop.sugarSoldOutAt + SUGAR_RESTOCK_MS;
      }
      return true;
    }
    _candyRoute(k, tx, ty) {
      // waypoint route through the gates that actually exist:
      // rink -> west gap -> playground -> village gate -> machine
      const pts = [];
      const zone = (x, y) => (x < 600 && y < -30) ? 'play' : (y < 14 ? 'field' : 'yard');
      const from = zone(k.x, k.y), to = zone(tx, ty);
      const order = ['field', 'play'];
      const fi = order.indexOf(from), ti = order.indexOf(to);
      if (fi >= 0 && ti >= 0 && fi !== ti) {
        const step = ti > fi ? 1 : -1;
        for (let i = fi; i !== ti; i += step) {
          if ((order[i] === 'field' && step > 0) || (order[i] === 'play' && step < 0))
            pts.push({ x: 566, y: -270 }, { x: 632, y: -270 });
        }
        if (step < 0) pts.reverse();
      }
      pts.push({ x: tx, y: ty });
      return pts;
    }
    _updateCandyVillager(v, dt) {
      // v2.7.67: a villager walks to the machine, buys a floss
      // for €1, eats it on the way back to their job.
      const c = v.candy, m = this.machine;
      if (!c) return;
      const finish = () => {
        v.candy = null; v.phase = 'work'; v.phaseT = 2; v.curSp = 0;
        if (this.candy && this.candy.customerId === c.id) this.candy.customerId = null;
      };
      const step = (tx, ty, sp) => {
        const d = Math.hypot(tx - v.x, ty - v.y);
        if (d < 20) { v.curSp = 0; return true; }
        steer(v, Math.atan2(ty - v.y, tx - v.x), Math.min(sp, 44 + d * 1.5),
          dt, v.r, (x, y, r) => free(x, y, r), { turn: 3.0, accel: 620, look: 82 });
        v.facing = v.ang;
        v.vx = Math.cos(v.ang) * v.curSp; v.vy = Math.sin(v.ang) * v.curSp;
        v.walkPhase += dt * (4 + v.curSp * 0.09);
        v.pose = c.phase === 'return' ? 'eat' : 'stand';
        return false;
      };
      if (c.phase === 'toMachine') {
        if (!m || m.state !== 'placed') { c.phase = 'return'; return; }
        if (step(m.x + 30, m.y + 48, 132)) { // v2.7.70 in front of the cart, clear of the handle
          c.phase = 'buy'; c.waitT = 1.5; v.curSp = 0;
          v.facing = Math.atan2(m.y - v.y, m.x - v.x); v.ang = v.facing;
          this.float(v.x, v.y - 48, '🍭 €1', '#ffb7d9');
        }
      } else if (c.phase === 'buy') {
        v.curSp = 0; c.waitT -= dt;
        if (c.waitT <= 0) {
          this._completeCandySale(m); // v2.7.73 sight-gated thanks
          c.phase = 'return'; c.bite = 0;
        }
      } else if (step(c.home.x, c.home.y, 108)) finish();
    }
    _updateCandySales(dt) {
      const candy = this.candy, m = this.machine;
      if (!candy || !m) return;
      const active = (this.iceKids || []).concat(this.playKids || [])
        .find((k) => k.candy && k.candy.id === candy.customerId) ||
        (this.villagers || []).find((v) => v.candy && v.candy.id === candy.customerId);
      if (active) return; // one customer at a time
      candy.customerId = null;
      if (m.state !== 'placed' || !candy.hasSugar || candy.sold >= 30) return;
      candy.timer -= dt;
      if (candy.timer > 0) return;
      candy.timer = 25 + Math.random() * 10; // next try in 25-35 s
      // v2.7.67: machine placed in the village scene — the rink
      // kids can't walk through the gate, a villager comes instead
      if (this.inVillage(m.x, m.y)) {
        const pool = (this.villagers || []).filter((v) => !v.candy && v.job !== 'walkRoad');
        if (!pool.length) { candy.timer = 8; return; }
        const v = pool[Math.floor(Math.random() * pool.length)];
        const id = candy.nextId++;
        v.candy = { id, phase: 'toMachine', home: { x: v.home.x, y: v.home.y }, bite: 0, waitT: 0 };
        candy.customerId = id;
        this.float(v.x, v.y - 46, '🍭?', '#ffb7d9');
        return;
      }
      // kids skating or snowball-fighting within ~50 m (880 px in
      // this compressed world) of the placed machine
      const pool = [];
      for (const k of this.iceKids || []) {
        if (k.state !== 'skate' || k.candy) continue;
        if (Math.hypot(k.x - m.x, k.y - m.y) < 880) pool.push(k);
      }
      for (const k of this.playKids || []) {
        if (k.state !== 'wander' || k.candy) continue;
        if (Math.hypot(k.x - m.x, k.y - m.y) < 880) pool.push(k);
      }
      if (!pool.length) { candy.timer = 6 + Math.random() * 5; return; }
      const k = pool[Math.floor(Math.random() * pool.length)];
      const id = candy.nextId++;
      k.candy = {
        id, phase: 'toMachine',
        home: { x: k.x, y: k.y },
        homeState: k.play ? 'wander' : 'skate',
        route: this._candyRoute(k, m.x + 30, m.y + 48), // v2.7.70 front of the cart
        bite: 0, waitT: 0, stuckT: 0, lastX: k.x, lastY: k.y,
      };
      candy.customerId = id;
      this.float(k.x, k.y - 46, '🍭?', '#ffb7d9');
    }
    _updateCandyKid(k, dt) {
      const c = k.candy, m = this.machine;
      if (!c) return false;
      k.walk += dt * 9.5;
      const finish = () => {
        k.candy = null;
        if (this.candy && this.candy.customerId === c.id) this.candy.customerId = null;
        if (k.play) { k.state = 'wander'; k.goalT = 0; }
        else { k.state = 'skate'; }
        k.curSp = 0;
      };
      if (!m || (c.phase === 'toMachine' && m.state !== 'placed')) {
        // machine moved away: head home, no sale
        if (c.phase === 'toMachine') {
          c.phase = 'return';
          c.route = this._candyRoute(k, c.home.x, c.home.y);
        }
      }
      const followRoute = (sp) => {
        if (!c.route.length) return true;
        const wp = c.route[0];
        const d = Math.hypot(wp.x - k.x, wp.y - k.y);
        if (d < 24) { c.route.shift(); return c.route.length === 0; }
        steer(k, Math.atan2(wp.y - k.y, wp.x - k.x), Math.min(sp, 44 + d * 1.5),
          dt, k.r, (x, y, r) => free(x, y, r), { turn: 3.0, accel: 620, look: 82 });
        k.facing = k.ang;
        k.vx = Math.cos(k.ang) * k.curSp; k.vy = Math.sin(k.ang) * k.curSp;
        return false;
      };
      // stuck watchdog: re-route, then give up gracefully
      c.stuckT += dt;
      if (c.stuckT > 3.5) {
        const moved = Math.hypot(k.x - c.lastX, k.y - c.lastY);
        c.lastX = k.x; c.lastY = k.y; c.stuckT = 0;
        if (moved < 26 && c.phase !== 'buy') {
          c.stuckN = (c.stuckN || 0) + 1;
          if (c.stuckN >= 3) { finish(); return true; }
          const goal = c.phase === 'return' ? c.home : { x: m.x + 30, y: m.y + 48 };
          c.route = this._candyRoute(k, goal.x, goal.y);
        } else c.stuckN = 0;
      }
      if (c.phase === 'toMachine') {
        if (followRoute(138)) {
          c.phase = 'buy'; c.waitT = 1.5;
          k.curSp = 0; k.vx = 0; k.vy = 0;
          k.facing = Math.atan2(m.y - k.y, m.x - k.x); k.ang = k.facing;
          this.float(k.x, k.y - 48, '🍭 €1', '#ffb7d9');
        }
      } else if (c.phase === 'buy') {
        k.curSp = 0;
        c.waitT -= dt;
        if (c.waitT <= 0) {
          if (this._completeCandySale(m)) c.bite = 0; // v2.7.73 sight-gated thanks
          c.phase = 'return';
          c.route = this._candyRoute(k, c.home.x, c.home.y);
        }
      } else if (c.phase === 'return') {
        c.bite = Math.min(1, c.bite + dt / 16); // eating on the way back
        if (followRoute(112)) finish();
      }
      return true;
    }
    _updateVillage(dt) {
      if (!VIL || !this.p) return;
      this._sugarRestockCheck(); // v2.7.82 delivery lands on time
      // v2.7.74: the cart has exactly EIGHT poses. The displayed
      // heading settles on the nearest compass direction of the
      // physics heading (quantised target) and swings between
      // poses in one quick smooth roll — the box itself is drawn
      // in true perspective at every angle, never narrowed.
      // Parked/in the barn it swings back to stall-front.
      if (this.machine) {
        const m = this.machine;
        if (m.dispAng == null) m.dispAng = m.side < 0 ? Math.PI : 0;
        const raw = m.state === 'carried' ? (m.ang || 0)
          : (m.side < 0 ? Math.PI : 0);
        const target = Math.round(raw / (Math.PI / 4)) * (Math.PI / 4);
        m.dispAng = wrapAng(turnToward(m.dispAng, target,
          (m.state === 'carried' ? 9 : 5) * dt));
      }
      this._updateMachine(dt);
      this._updateVillagers(dt);
      this._updateVillageDogs(dt);
      this._updateDeer(dt);
      this._updateCars(dt);
      this._updateCandySales(dt);
      // shopkeeper waves when Nathaniel is at the door
      if (this.nearShop() && !this.villageFlags.shopGreeted) {
        this.villageFlags.shopGreeted = true;
        // greeting voice fires from game.js when the window opens
      }
      if (!this.nearShop() && this.p.x > -2900) this.villageFlags.shopGreeted = false; // v2.7.67 shop is far west
    }
    villageState() {
      return {
        machine: this.machine ? { state: this.machine.state,
          x: Math.round(this.machine.x), y: Math.round(this.machine.y),
          side: this.machine.side || 1,
          // v2.7.73 QA: heading + which of the eight looks shows
          ang: Number((this.machine.ang || 0).toFixed(3)),
          dispAng: Number((this.machine.dispAng || 0).toFixed(3)),
          dir8: ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'][
            ((Math.round((this.machine.dispAng || 0) / (Math.PI / 4)) % 8) + 8) % 8],
          grip: VIL && VIL.candyGrip ? (() => { const g = VIL.candyGrip(this.machine);
            return { x: Math.round(g.x), y: Math.round(g.y) }; })() : null,
          ropeDist: this.p ? Math.round(Math.hypot(this.p.x - this.machine.x,
            this.p.y - this.machine.y)) : null,
          // v2.7.75 QA: unhitched = solid core (34x26) for everyone
          solid: !!machineSolid(),
          core: { a: MACHINE_CORE_A, b: MACHINE_CORE_B } } : null,
        wasVillage: !!this._wasVillage,
        candy: this.candy ? { found: this.candy.found, hasSugar: this.candy.hasSugar,
          sugarBought: this.candy.sugarBought, sold: this.candy.sold,
          timer: Math.round(this.candy.timer * 10) / 10,
          customerId: this.candy.customerId,
          // v2.7.82 QA: sugar delivery countdown
          sugarRestockInSec: this.sugarRestockInSec ? this.sugarRestockInSec() : 0,
          lastSale: this.lastCandySale || null } : null, // v2.7.73 QA sight gate
        shop: this.shop ? { ...this.shop } : null,
        shopState: this.shopState ? this.shopState() : null, // v2.7.82 QA
        treats: this.treats ? { ...this.treats } : null,
        destroyed: Object.keys(VIL_DESTROYED).length,
        destroyedIds: Object.keys(VIL_DESTROYED),
        villagers: (this.villagers || []).map((v) => ({ id: v.id, job: v.job,
          x: Math.round(v.x), y: Math.round(v.y), pose: v.pose,
          aside: !!v.aside, asideLane: Math.round(v.asideLane || 0),
          // v2.7.81 QA: Sean's stroll + road crossing
          s: Math.round(v.s || 0), dir: v.dir || 0,
          laneOff: Math.round(v.laneOff || 0),
          crossPhase: v.crossPhase || null, crossDir: v.crossDir || 0,
          curSp: Math.round(v.curSp || 0) })),
        dogs: (this.vdogs || []).map((d) => ({ id: d.id, x: Math.round(d.x),
          y: Math.round(d.y), mode: d.mode || 'home', dir: d.dir,
          barkT: Math.round((d.barkT || 0) * 10) / 10 })),
        deer: this.deer ? { mode: this.deer.mode, x: Math.round(this.deer.x),
          y: Math.round(this.deer.y) } : null,
        cars: (this.cars || []).map((c) => ({ x: Math.round(c.x), y: Math.round(c.y),
          speed: Math.round(c.speed), stopped: !!c.stopped, dir: c.dir,
          mode: c.mode || 'road', reversing: !!c.reversing,
          s: Math.round(c.s), shopTurns: c.shopTurns || 0, leaving: !!c.leaving,
          hornT: Math.round((c.hornT || 0) * 10) / 10 })),
        ciociPhase: this.cioci ? this.cioci.phase : null,
        playerInVillage: this.p ? this.inVillage(this.p.x, this.p.y) : false,
        // v2.7.67 QA: spacious village facts
        roadLen: VIL ? Math.round(VIL.ROAD_LEN) : 0,
        shopFromGate: VIL ? Math.round(Math.hypot(
          VIL.SHOP.doorX - VIL.GATE.spawn.x, VIL.SHOP.doorY - VIL.GATE.spawn.y)) : 0,
        villagerCount: (this.villagers || []).length,
        dogCount: (this.vdogs || []).length,
        carCount: (this.cars || []).length,
        nearGate: this.nearVillageGate ? this.nearVillageGate() : null,
      };
    }
    fixitClearanceNow() { // v2.7.85 QA
      return this.fixit ? fixitClearance(this.fixit.x, this.fixit.y) : null;
    }
    fixitState() {
      const f = this.fixit;
      if (!f) return null;
      return { x: Math.round(f.x), y: Math.round(f.y), state: f.state,
        job: f.job ? f.job.kind : null, jobKey: f.job ? f.job.key : null,
        escape: !!f.escape, escapeR: f.escapeR != null ? f.escapeR : null,
        clearance: fixitClearance(f.x, f.y), // v2.7.85 room around him
        goal: f.goal ? { x: Math.round(f.goal.x), y: Math.round(f.goal.y) } : null,
        pathPts: f.path ? f.path.length : 0,
        inBarn: !!this._fixitBuildingAt(f.x, f.y) &&
          this._fixitBuildingAt(f.x, f.y).name === 'barn',
        repairs: f.repairs,
        bubble: f.bubble, bubbleT: Number((f.bubbleT || 0).toFixed(2)),
        lastVoice: f.lastVoice, greeted: !!f.greeted,
        jobsLeft: this._fixitJobs().length,
        vol: this.active ? this.spatialAt(f.x, f.y).vol : 0 };
    }
    // v2.0.39 QA: what is broken right now (persistence checks)
    damageState() {
      return {
        propsAlive: PROPS.filter((pr) => pr.alive).length, propsTotal: PROPS.length,
        snowAlive: SNOW_FIGURES.filter((sf) => sf.alive).length, snowTotal: SNOW_FIGURES.length,
        fortsHp: FORTS.map((ft) => ft.hp),
        laundryCut: this.laundryCut || 0,
        gatesOpen: PEN_GATES.map((g) => !!g.open),
        dogs: (this.dogs || []).map((d) => d.state),
        hasSword: !!this.hasSword, rememberedSword: !!this.rememberedSword,
        swordOnGround: !!(this.sword && this.sword.onGround),
        trapsCarried: this.trapsCarried,
        worldBuilt: !!this.worldBuilt,
      };
    }
    // v2.0.37: nearest tappable character for the purple context
    // button (same pill as PET SKY / PET KAJTEK). Standing near
    // Oliwia, Lena or Uncle Remek offers TALK TO ... and pressing
    // it runs tapNpcAt on that character — exactly the canvas tap,
    // no second interaction path to drift out of sync.
    nearTapNpc() {
      if (!this.p || this.fleeing || this._isPlayerDown()) return null;
      const cands = [];
      if (this.remek) cands.push({ ent: this.remek, kind: 'remek', label: 'TALK TO UNCLE REMEK!' });
      if (this.fixit) cands.push({ ent: this.fixit, kind: 'fixit', label: 'TALK TO MR FIX-IT!' });
      for (const g of this.girls || [])
        cands.push({ ent: g, kind: 'girl', label: 'TALK TO ' + (g.id === 'lena' ? 'LENKA' : g.id.toUpperCase()) + '!' }); // v2.0.41: Lenka, not Lena
      let best = null, bd = 125;
      for (const c of cands) {
        const d = Math.hypot(this.p.x - c.ent.x, this.p.y - c.ent.y);
        if (d < bd) { bd = d; best = c; }
      }
      return best ? { ...best, dist: Math.round(bd) } : null;
    }
    // Tap Uncle Remek / Oliwia / Lena (canvas tap path in game.js).
    tapNpcAt(wx, wy) {
      if (!this.p || this.fleeing || this._isPlayerDown()) return false;
      const cands = [];
      if (this.remek) cands.push({ ent: this.remek, kind: 'remek' });
      if (this.fixit) cands.push({ ent: this.fixit, kind: 'fixit' });
      for (const g of this.girls || []) cands.push({ ent: g, kind: 'girl' });
      let best = null, bd = 64;
      for (const c of cands) {
        const k = Math.hypot(c.ent.x - wx, c.ent.y - (wy + 8));
        if (k < bd) { bd = k; best = c; }
      }
      if (!best) return false;
      const ent = best.ent;
      const distP = Math.hypot(this.p.x - ent.x, this.p.y - ent.y);
      if (distP > 330 || (best.kind === 'remek' && !this.insideShed() && distP > 150)) {
        ent.bubble = 'Come closer! 👋'; ent.bubbleT = 2.4;
        return true;
      }
      if (ent.tapCd > 0) return true;
      ent.tapCd = 2.6;
      this._facePlayer(ent);
      if (best.kind === 'remek') {
        ent.state = 'react'; ent.reactT = 2.6; ent.working = false;
        this._npcSay(ent, REMEK_LINES[ent.tapIdx++ % 2 ? 'tap2' : 'tap1']);
        return true;
      }
      if (best.kind === 'fixit') {
        ent.greeted = true;
        const keys = ['tap', 'work1', 'work2', 'done'];
        this._fixitSay(FIXIT_LINES[keys[ent.tapIdx++ % keys.length]]);
        return true;
      }
      const hg = this.hopGame, other = this.girls.find((it) => it !== ent);
      if (hg.phase === 'idle') {
        // Nathaniel's turn: hello from the tapped girl, rules from
        // her sister, stone tossed to square 10, squares light up.
        hg.phase = 'intro'; hg.introT = 3.6; hg.next = 1; hg.awayT = 0;
        this._npcSay(ent, GIRL_LINES[ent.id].hello, { bubbleT: 3.8 });
        // v2.0.37: sister's rules queue behind the hello (mixer lane)
        if (other) this._npcSay(other, GIRL_LINES[other.id].turn);
        for (const g of this.girls) {
          const spot = GIRL_WATCH[g.id];
          this._girlWalkTo(g, spot.x, spot.y, () => { g.state = 'watch'; });
        }
        const st = hg.stone;
        st.fromX = st.x; st.fromY = st.y;
        st.tx = HOP_SQUARES[9].cx + 8; st.ty = HOP_SQUARES[9].cy + 6; st.t = 0;
        this.say('Hopscotch! 🎲');
      } else if (hg.phase === 'celebrate') {
        this._npcSay(ent, GIRL_LINES[ent.id].tap);
      } else {
        this._npcSay(ent, GIRL_LINES[ent.id].turn); // gentle reminder mid-game
      }
      return true;
    }
    // Sword waved at the new NPCs (no prop smashed this swing).
    _slashNpcs() {
      const p = this.p;
      if (!p) return;
      const fx = this.fixit;
      if (fx && fx.voiceCd <= 0 && Math.hypot(fx.x - p.x, fx.y - p.y) < 104) {
        fx.voiceCd = 8;
        this._facePlayer(fx);
        this._fixitSay(FIXIT_LINES.tap);
        return;
      }
      const r = this.remek;
      if (r && r.reactCd <= 0 && Math.hypot(r.x - p.x, r.y - p.y) < 104) {
        r.state = 'react'; r.reactT = 2.4; r.kurdeT = 0.7; r.working = false; r.reactCd = 5;
        this._facePlayer(r);
        this._npcSay(r, REMEK_LINES.sword);
        return;
      }
      if (this.npcSwordCd > 0) return;
      for (const g of this.girls || []) {
        if (Math.hypot(g.x - p.x, g.y - p.y) >= 104) continue;
        this.npcSwordCd = 6;
        this._facePlayer(g);
        this._npcSay(g, GIRL_LINES[g.id].sword);
        const hg = this.hopGame;
        const back = hg.phase !== 'idle' ? GIRL_WATCH[g.id] :
          g.role === 'hop' ? hopStand(HOP_SQUARES[g.sq]) : { ...GIRL_IDLE_WATCH };
        const away = Math.atan2(g.y - p.y, g.x - p.x);
        g.resume = () => this._girlWalkTo(g, back.x, back.y, () => {
          g.state = hg.phase === 'idle' && g.role === 'hop' ? 'hopPause' : 'watch';
          if (g.state === 'hopPause') g.pauseT = 0.6;
        });
        g.x += Math.cos(away) * 30; g.y += Math.sin(away) * 30; // hops aside
        g.state = 'startle'; g.startleT = 1.1;
        break;
      }
    }
    npcState35() {
      const r = this.remek, hg = this.hopGame;
      return {
        remek: r ? { x: Math.round(r.x), y: Math.round(r.y), state: r.state,
          bubble: r.bubble, bubbleT: Number((r.bubbleT || 0).toFixed(2)),
          lastVoice: r.lastVoice, smashCount: r.smashCount, greeted: !!r.greeted,
          insideShed: r.x > SHED.x && r.x < SHED.x + SHED.w && r.y > SHED.y && r.y < SHED.y + SHED.h,
          shedPropsAlive: this._shedProps().filter((pr) => pr.alive).length,
          shedPropsTotal: this._shedProps().length, paid: !!this.remekPaid } : null,
        girls: (this.girls || []).map((g) => ({ id: g.id, x: Math.round(g.x), y: Math.round(g.y),
          // v2.0.45 QA: feet/shadow landing point vs square centre
          feetX: Math.round(g.x), feetY: Math.round(g.y + HOP_FEET_DY),
          role: g.role, state: g.state, sq: g.sq, bubble: g.bubble,
          bubbleT: Number((g.bubbleT || 0).toFixed(2)), lastVoice: g.lastVoice })),
        hopGame: hg ? { phase: hg.phase, next: hg.next, paid: !!this.hopPaid,
          courtY: HOP_Y, feetDy: HOP_FEET_DY,
          watch: { oliwia: { ...GIRL_WATCH.oliwia }, lena: { ...GIRL_WATCH.lena } },
          idleWatch: { ...GIRL_IDLE_WATCH },
          squares: HOP_SQUARES.map((sq) => ({ n: sq.n, cx: sq.cx, cy: sq.cy })) } : null,
        fixit: this.fixitState ? this.fixitState() : null, // v2.0.39
        damage: this.damageState ? this.damageState() : null, // v2.0.39
        // v2.0.37 QA: purple talk button target + offered action
        nearTapNpc: (() => { const t = this.nearTapNpc();
          return t ? { id: t.ent.id || 'remek', kind: t.kind, label: t.label, dist: t.dist } : null; })(),
        action: this.getAction ? this.getAction() : null,
      };
    }
    _ciociZone(x, y) {
      if (x < 600 && y < -30) return 'play';
      if (y < 14 && x >= 600) return 'field';
      if (y < 14) return 'corridor';
      return 'yard';
    }
    // v2.0.28: the boar road is Cioci's no-go area. She never takes
    // the road/gap route to the playground — she goes through the
    // snowmen gate, along the south side of the rink (beside the
    // ice, never across it) and in through the west gap.
    _inBoarZone(x, y) { return inBoarZone(x, y); } // v2.0.32: shared with her A* grid
    _nearestBoar(x, y) {
      let best = null, bd = 1e9;
      for (const b of this.boars || []) {
        if (!b.alive || b.trapped || b.down) continue;
        const d = Math.hypot(b.x - x, b.y - y);
        if (d < bd) { bd = d; best = b; }
      }
      return { boar: best, dist: bd };
    }
    // v2.0.32: no hand-placed zone waypoints any more. Those were
    // the bug: from the field's west lane she looped along the ice
    // edge, from the corridor her waypoint sat inside the boar-road
    // no-go zone she may never enter, and by the barn she orbited a
    // waypoint she could not reach — after the cold line she simply
    // never got home. Now _ciociStep A*-plans a genuinely walkable
    // route (her grid: no ice, no boar road, real gates/fences) to
    // wherever she is headed, from wherever she actually is.
    _ciociRouteToPlayer(c) {
      const pz = this._ciociZone(this.p.x, this.p.y);
      if (c.routeZone !== pz) { c.path = null; c.pathGoal = null; }
      c.routeZone = pz;
      c.route = [];
    }
    // v2.7.79 QA: is there a walkable A* route at all, and where?
    ciociRouteDebug(sx, sy, tx, ty, probes) {
      const path = findCiociPath(sx, sy, tx, ty, 16);
      return {
        path: path ? path.map((w) => [Math.round(w.x), Math.round(w.y)]) : null,
        grid: { ...CIOCI_GRID, maxX: CIOCI_GRID.x0 + (CIOCI_GRID.cols - 1) * CIOCI_GRID.cell },
        passable: {
          start: ciociPassable(sx, sy, 21), goal: ciociPassable(tx, ty, 21),
          playGap: ciociPassable(612, -268, 21), rinkSouth: ciociPassable(950, -52, 21),
          snowmenGate: ciociPassable(1092, -4, 21), snowmenGate2: ciociPassable(1092, 20, 21),
          yardEast: ciociPassable(1092, 68, 21),
        },
        probes: (probes || []).map(([x, y]) => [x, y, ciociPassable(x, y, 18)]),
      };
    }
    _ciociRouteHome(c) {
      c.route = [{ x: SPAWN.x, y: SPAWN.y }];
      c.routeZone = 'home';
      c.path = null; c.pathGoal = null;
      c.returnT = 0; c.progT = 0; c.stuckN = 0; c.bestHome = null; c.winBestHome = null;
      c.routeLog = c.route.map((w) => ({ x: w.x, y: w.y }));
    }
    // Where Cioci may stand to greet Nathaniel: if he is on the boar
    // road or out on the rink ice, she waits at the nearest safe
    // edge instead of walking in after him.
    _ciociSafeTarget() {
      const p = this.p;
      if (this.insideBarn() || this.insideCoop()) return { x: 1212, y: 492 }; // v2.0.29 coop: she waits at the barn door (v2.7.73 door centre)
      if (this.insideShed()) return { x: 1246, y: 765 };
      const pen = penAt(p.x, p.y);
      if (pen) return { x: penCx(pen), y: pen.y + pen.h + 52 };
      if (!this._inBoarZone(p.x, p.y) && !onIceField(p.x, p.y)) return { x: p.x, y: p.y };
      const c = this.cioci;
      let best = null, bd = 1e9;
      for (let rad = 70; rad <= 300; rad += 26) {
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 14) {
          const x = p.x + Math.cos(a) * rad, y = p.y + Math.sin(a) * rad;
          if (this._inBoarZone(x, y) || onIceField(x, y) || !free(x, y, 16)) continue;
          const near = this._nearestBoar(x, y).dist;
          if (near < 130) continue;
          // Reachable from her side without crossing the boar road
          // or the ice — otherwise A* leads her into the no-go zone
          // and she oscillates on its edge.
          let crosses = false;
          for (let s = 1; s < 12; s++) {
            const sx = c.x + (x - c.x) * s / 12, sy = c.y + (y - c.y) * s / 12;
            if (this._inBoarZone(sx, sy) || onIceField(sx, sy)) { crosses = true; break; }
          }
          if (crosses) continue;
          const d = Math.hypot(x - c.x, y - c.y) + rad * 0.35;
          if (d < bd) { bd = d; best = { x, y }; }
        }
        if (best) break;
      }
      return best || { x: 620, y: 560 };
    }
    // One steering step toward (tx,ty). A* around yard obstacles,
    // whisker steering everywhere, the rink ice and (unless she is
    // already fleeing between them) the boars themselves treated
    // as things to arc around, never through.
    _ciociStep(c, tx, ty, sp, dt) {
      const dist = Math.hypot(tx - c.x, ty - c.y);
      let px = tx, py = ty;
      // v2.0.32: A* route planning EVERYWHERE (yard, field,
      // playground, corridor), on her own grid — before, planning
      // only ran in the yard (c.y > 40) and she steered blind at
      // waypoints through fences/ice edges everywhere else. The
      // plan is kept while the target stays put; it is redone when
      // the target moves on, when she strays far off the route, or
      // when the watchdog says she is wedged.
      if (!ciociSegmentFree(c.x, c.y, tx, ty, c.r + 1)) {
        const goalMoved = !c.pathGoal ||
          Math.hypot(c.pathGoal.x - tx, c.pathGoal.y - ty) > 70;
        c.pathT -= dt;
        // v2.7.79: a failed plan retries on the 1.6 s clock, not
        // every frame (world-spanning A* at 60 fps froze her)
        if (goalMoved || (c.pathT <= 0 && (!c.path || (c.phase !== 'return' && c.phase !== 'flee')))) {
          c.path = findCiociPath(c.x, c.y, tx, ty, c.r);
          c.pathGoal = { x: tx, y: ty };
          c.pathT = 1.6;
          if (c.path) c.routeLog = c.path.map((w) => ({ x: Math.round(w.x), y: Math.round(w.y) }));
        }
        if (c.path && c.path.length > 1) {
          const pp = pursuitPoint(c.path, c.x, c.y, 56); px = pp.x; py = pp.y;
          // strayed far off the planned route (boar shove, slide):
          // drop the plan so the next step replans from here
          if (Math.hypot(pp.x - c.x, pp.y - c.y) > 190) { c.path = null; c.pathGoal = null; }
        }
      } else { c.path = null; c.pathGoal = null; }
      let vx = px - c.x, vy = py - c.y;
      const vd = Math.hypot(vx, vy) || 1; vx /= vd; vy /= vd;
      const fleeing = c.phase === 'flee';
      const returning = c.phase === 'return';
      for (const b of this.boars || []) {
        if (!b.alive || b.trapped || b.down) continue;
        const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy);
        // v2.0.32: on the way home the planned route (which already
        // avoids the boar road) wins — boars only nudge her, they
        // must not shove her into a fence corner loop again.
        const range = fleeing ? 105 : returning ? 130 : 175;
        if (d < range && d > 0.01) {
          const k = (1 - d / range) * (fleeing ? 1.15 : returning ? 1.1 : 2.1);
          vx += dx / d * k; vy += dy / d * k;
        }
      }
      if (!fleeing && this._inBoarZone(c.x + vx * 70, c.y + vy * 70)) {
        // Slide along the edge of the boar road instead of entering it
        const side = (c.x + c.y) > 620 ? 1 : -1;
        vx += -vy * side * 1.4; vy += vx * side * 0.4;
      }
      const ciociFree = (x, y, r) => free(x, y, r) && !onIceField(x, y) &&
        (fleeing || !this._inBoarZone(x, y) || this._inBoarZone(c.x, c.y));
      steer(c, Math.atan2(vy, vx), Math.min(sp, 46 + dist * 1.6),
        dt, c.r, ciociFree, { turn: fleeing ? 3.4 : 2.7, accel: 560, look: 86 });
      c.walk += dt * (4 + c.curSp * 0.085);
      c.dir = dirOf(c.ang);
      const nb = this._nearestBoar(c.x, c.y).dist;
      if (nb < c.minBoarDist) c.minBoarDist = nb;
      if (c.x > 120 && c.x < 220 && c.y > -60 && c.y < 60) c.usedRoadGap = true;
      return dist;
    }
    _updateCioci(dt) {
      const c = this.cioci;
      if (!c || !this.p) return;
      if (c.bubbleT > 0) c.bubbleT -= dt;
      const p = this.p;
      const dp = Math.hypot(p.x - c.x, p.y - c.y);
      const facePlayer = () => {
        c.ang = wrapAng(turnToward(c.ang, Math.atan2(p.y - c.y, p.x - c.x), 3.2 * dt));
        c.dir = dirOf(c.ang); c.moving = false; c.curSp = Math.max(0, c.curSp - 420 * dt);
      };
      if (c.scoopT > 0) { // v2.0.27 packing a snowball to throw back
        c.scoopT -= dt;
        facePlayer();
        if (c.scoopT <= 0 && !this.fleeing) {
          const lead = Math.hypot(p.x - c.x, p.y - c.y) / 520 * 0.85;
          this._throwSnowball(c.x, c.y - 14, p.x + (p.vx || 0) * lead, (p.y - 12) + (p.vy || 0) * lead, 'cioci');
          this._ciociSay(c, { text: 'Take that! ❄️😄', voice: 'cioci_snowball_back' }, 2.6);
          this.ciociSnowThrows = (this.ciociSnowThrows || 0) + 1;
        }
        return;
      }
      if (this.fleeing && c.phase !== 'return' && c.phase !== 'flee') {
        c.phase = 'return'; this._ciociRouteHome(c);
      }
      // v2.0.28: following Nathaniel and the boars show up — she
      // bolts home between them instead of strolling through.
      // v2.7.52: with her recorded voice now — one of the 3
      // cioci_boars_home clips, bubble = exact clip text. The line
      // is picked per visit (never the same twice in a row); a
      // restored/legacy visit without one picks here, same rule.
      if ((c.phase === 'follow' || c.phase === 'stand') && this._nearestBoar(c.x, c.y).dist < 245) {
        c.phase = 'flee'; c.fledBoars = true;
        if (!c.boarLine) {
          let i = Math.floor(Math.random() * CIOCI_BOAR_LINES.length);
          if (i === this._ciociBoarIdx) i = (i + 1) % CIOCI_BOAR_LINES.length;
          this._ciociBoarIdx = i;
          c.boarLine = CIOCI_BOAR_LINES[i];
        }
        this._ciociSay(c, c.boarLine, 3.8);
        this._ciociRouteHome(c);
      }
      if (c.phase === 'exit') {
        if (this._ciociStep(c, 600, 804, 150, dt) < 22) { c.phase = 'seek'; c.seekT = 0; c.routeZone = null; }
      } else if (c.phase === 'seek') {
        c.seekT += dt;
        this._ciociRouteToPlayer(c);
        const target = this._ciociSafeTarget();
        const dTarget = Math.hypot(target.x - c.x, target.y - c.y);
        const playerUnsafe = this._inBoarZone(p.x, p.y) || onIceField(p.x, p.y);
        const canGreet = dTarget < 62 || dp < 76 ||
          (playerUnsafe && dp < 330 && dTarget < 190 && !this._inBoarZone(c.x, c.y));
        if (canGreet) {
          c.phase = 'stand'; c.phaseT = 2.6;
          if (!c.greeted) { c.greeted = true; this._ciociSay(c, c.line, 4.2); }
        } else if (c.seekT > 90) {
          c.phase = 'return'; this._ciociRouteHome(c);
        } else if (c.route.length) {
          const wp = c.route[0];
          if (this._ciociStep(c, wp.x, wp.y, 158, dt) < 28) { c.route.shift(); c.path = null; }
        } else {
          this._ciociStep(c, target.x, target.y, 158, dt);
        }
      } else if (c.phase === 'stand') {
        facePlayer();
        c.phaseT -= dt;
        if (c.phaseT <= 0) { c.phase = 'follow'; c.phaseT = 6.5; }
      } else if (c.phase === 'follow') {
        c.phaseT -= dt;
        const target = this._ciociSafeTarget();
        const dTarget = Math.hypot(target.x - c.x, target.y - c.y);
        if (dTarget > 82) this._ciociStep(c, target.x, target.y, 172, dt);
        else facePlayer();
        if (c.phaseT <= 0) {
          c.phase = 'return';
          if (!c.saidCold) { c.saidCold = true; this._ciociSay(c, c.coldLine, 3.6); }
          this._ciociRouteHome(c);
        }
      } else if (c.phase === 'village') { // v2.7.66 companion walk
        this._updateCiociVillage(dt);
      } else if (c.phase === 'return' || c.phase === 'flee') {
        // v2.0.32: home is one target (the porch spawn) and
        // _ciociStep A*-plans the walkable way there from wherever
        // she is — field, playground, corridor, barn door. A
        // watchdog watches real progress: wedged for 4 s means the
        // plan is dropped and replanned from the spot; wedged three
        // times running she steps to the nearest walkable ground
        // toward home; and a hard cap guarantees she is never left
        // stranded outside forever (the old bug).
        if (!c.route.length) this._ciociRouteHome(c);
        // v2.7.79: boars spotted on the way home (e.g. back from
        // the village) — she panics properly: boar line + flee
        // speed between them, instead of strolling into the herd
        if (c.phase === 'return' && !c.fledBoars && this._nearestBoar(c.x, c.y).dist < 215) {
          c.phase = 'flee'; c.fledBoars = true;
          if (c.boarLine) this._ciociSay(c, c.boarLine, 3.8);
        }
        const sp = c.phase === 'flee' ? 228 : 192; // v2.7.79 hurrying home, not dawdling
        c.returnT = (c.returnT || 0) + dt;
        // Progress means CLOSER TO HOME, not just moving: the old
        // movement check missed her orbiting in a pocket between a
        // fort and the fence, busy but going nowhere.
        const distHomeNow = Math.hypot(SPAWN.x - c.x, SPAWN.y - c.y);
        if (c.bestHome == null || distHomeNow < c.bestHome) c.bestHome = distHomeNow;
        c.progT = (c.progT || 0) + dt;
        if (c.progT >= 5) {
          const improved = (c.winBestHome == null ? Infinity : c.winBestHome) - c.bestHome;
          if (improved < 30 && distHomeNow > 60) {
            c.stuckN = (c.stuckN || 0) + 1;
            c.path = null; c.pathGoal = null; c.pathT = 0; // replan from here
            if (c.stuckN >= 2) {
              // Wedged in a pocket the plan cannot lead her out of:
              // step to the nearest ground she may stand on that is
              // clearly closer to home. Small real step, only after
              // ~10 s of no progress — never a teleport home.
              let best = null;
              for (let rad = 30; rad <= 240 && !best; rad += 15) {
                let bd = 1e18;
                for (let a = 0; a < Math.PI * 2; a += Math.PI / 20) {
                  const x = c.x + Math.cos(a) * rad, y = c.y + Math.sin(a) * rad;
                  if (!ciociPassable(x, y, c.r)) continue;
                  const d = Math.hypot(SPAWN.x - x, SPAWN.y - y);
                  if (d < distHomeNow - 50 && d + rad * 0.4 < bd) { bd = d + rad * 0.4; best = { x, y }; }
                }
              }
              if (best) { c.x = best.x; c.y = best.y; c.curSp = 0; c.recovered = true; c.bestHome = null; }
              c.stuckN = 0;
            }
          } else c.stuckN = 0;
          c.progT = 0; c.winBestHome = c.bestHome; c.bestHome = distHomeNow;
        }
        const dHome = this._ciociStep(c, SPAWN.x, SPAWN.y, sp, dt);
        if (dHome < 26 || c.returnT > 70) {
          this.cioci = null;
          if (this.onCiociDone) this.onCiociDone();
        }
      }
    }
    // v2.0.21: pen gate on the south fence of each pen — stand there to
    // let that dog out (it then roams the yard and hunts boars).
    // v2.0.23: the gate works from BOTH sides and toggles — Nathaniel
    // can step into the pen through the open gate, shut it behind him
    // and open it again from inside. Reach is measured to the gate
    // panel itself, so inside and outside both count.
    penGate(dg) { return { x: penCx(dg.pen), y: dg.pen.y + dg.pen.h + 34 }; }
    nearPenGate() {
      for (const dg of this.dogs) {
        const gx = penCx(dg.pen), gy = dg.pen.y + dg.pen.h - 6;
        if (Math.hypot(gx - this.p.x, gy - this.p.y) < 64) return dg;
      }
      return null;
    }
    // v2.0.23: free() for a dog crossing a pen gate — real fence
    // collision, but the frozen pool south of Shrek's pen does not
    // shove him sideways out of the gate lane (its solid margin
    // reaches the lane; the lane itself stays north of the ice).
    _penLaneFree(pen) {
      const cx = penCx(pen);
      return (x, y, r) => {
        if (!free(x, y, r, true)) return false;
        if (y > pen.y + pen.h - 6 && Math.abs(x - cx) > 40 &&
            Math.hypot(x - POOL.x, y - POOL.y) < POOL.r + r) return false;
        return true;
      };
    }
    // v2.0.21: standing in front of a food stall on the field
    nearStall() {
      for (const s of STALLS) {
        if (this.p.x > s.x - 12 && this.p.x < s.x + s.w + 12 &&
            this.p.y > s.y + s.h - 8 && this.p.y < s.y + s.h + 54) return s;
      }
      return null;
    }
    nearMushroom() {
      if (!this.mushroomActive) return null;
      let best = null, bd = 50;
      for (const m of this.mushrooms) {
        if (m.picked) continue;
        const d = Math.hypot(m.x - this.p.x, m.y - this.p.y);
        if (d < bd) { bd = d; best = m; }
      }
      return best;
    }
    // v2.0.25: top of the icy run on the playground hill.
    // v2.0.43: no sled waits up here — the ride only opens with
    // Nathaniel's own sled attached and dragged up the hill with
    // him; without it the button says NEED SLED! (see getAction).
    nearSled() { return Math.hypot(this.p.x - SLED_START.x, this.p.y - SLED_START.y) < 74; }
    // v2.0.26: back from the sled run (finished, exited early, or
    // backed out of the intro) — placed south of the start flags on
    // the playground. v2.0.43: his sled is still attached and
    // trails down after him; he can park it wherever he likes.
    returnFromSled() {
      if (!this.p) return;
      this.p.x = SLED_RETURN.x; this.p.y = SLED_RETURN.y;
      this.p.vx = 0; this.p.vy = 0; this.p.facing = Math.PI / 2;
      this.cam.x = this.p.x; this.cam.y = this.p.y;
      this.say('Back on the playground! 🛷');
    }
    // v2.0.25: a placed trap (set or already sprung) can be picked
    // back up and thrown again — traps are conserved, never duped.
    nearPlacedTrap() {
      let best = null, bd = 54;
      for (const tr of this.traps || []) {
        if (tr.flyT > 0) continue;
        const d = Math.hypot(tr.x - this.p.x, tr.y - this.p.y);
        if (d < bd) { bd = d; best = tr; }
      }
      return best;
    }
    canSetTrap() {
      if (this.trapsCarried <= 0 || this.insideBarn() || this.insideShed() || this.insideCoop()) return false;
      if (this.p.x > 650 && this.p.x < 812 && this.p.y > 758) return false; // v2.0.14: not on the porch
      return true;
    }
    getAction() {
      if (this.fleeing || this._isPlayerDown()) return null;
      if (this.nearEggBasket())
        return { icon: '🥚', text: this.eggsCarried >= 20 ? 'TAKE EGGS TO BABCI!'
          : this.eggCd > 0 ? 'HENS RESTING ' + Math.ceil(this.eggCd) + 's' : 'CATCH EGGS!' };
      // v2.7.69: house door + village gate have NO pink button —
      // walking into them crosses, smoothly, no loading screen.
      if (this.nearShop()) return { icon: '🛍️', text: "JADZIA SHOP" }; // v2.7.66, renamed v2.7.80
      if (this.machineAttached()) return { icon: '🍭', text: 'PLACE MACHINE' }; // v2.7.66
      if (this.nearMachine()) return { icon: '🍭',
        text: this.machine.state === 'barn' ? 'CANDY MACHINE!' : 'TAKE MACHINE' };
      if (this.nearYardSled()) return { icon: '🛷',
        text: this.yardSled.state === 'parkedLoaded' ? 'TAKE BOAR SLED!' : 'TAKE SLED' };
      if (this.yardSled && this.yardSled.state === 'carried' && this.nearDownBoar())
        return { icon: '🐗', text: 'LOAD BOAR!' };
      if (this.nearDownBoar()) return { icon: '🛷', text: 'NEED SLED!' };
      const stall = this.nearStall();
      if (stall) return { icon: stall.icon, text: stall.label };
      const mush = this.nearMushroom();
      if (mush) return { icon: '🍄', text: 'PICK MUSHROOM ' + this.mushroomPicked + '/3' };
      if (this.nearSled()) {
        // v2.0.43: the icy run needs his own sled attached (empty —
        // a boar-loaded sled has to be parked first, boar and all).
        const st = this.yardSled ? this.yardSled.state : 'gone';
        if (st === 'loaded') return { icon: '🐗', text: 'PARK THE BOAR FIRST!' };
        if (st !== 'carried') return { icon: '🛷', text: 'NEED SLED!' };
        return { icon: '🛷', text: this.sledCd > 0 ? 'SLED RESTING ' + Math.ceil(this.sledCd) + 's' : 'SLED RACE!' };
      }
      if (this.nearLeaderboard()) // v2.7.61 waiting bonuses lead the label
        return (this.pendingBonusCount || 0) > 0
          ? { icon: '🎁', text: 'BONUSES (' + this.pendingBonusCount + ') + BOARD 🏆' }
          : { icon: '🏆', text: 'LEADERBOARD + BONUSES 🎁' };
      if (this.nearAdmin()) return { icon: '🛸', text: 'TALK TO KAMIL!' }; // v2.7.49 pink button
      const peekKamil = this.nearKamil(); // v2.0.43 hidden Kamil up close
      if (peekKamil) return { icon: '👀', text: 'PEEK!' };
      // v2.0.43: PARK SLED (detach) is always on the button while
      // the sled is attached — only the spot actions above (door,
      // load boar, stall, mushrooms, the hill ride itself) outrank
      // it, and tapping the sled detaches even there.
      if (this.sledAttached())
        return { icon: '🛷', text: this.yardSled.state === 'loaded' ? 'PARK BOAR SLED' : 'PARK SLED' };
      const placedTrap = this.nearPlacedTrap();
      if (placedTrap) return { icon: '🪤', text: placedTrap.shut ? 'TAKE TRAP BACK' : 'PICK UP TRAP' };
      const gateDog = this.nearPenGate();
      if (gateDog) {
        if (gateDog.state === 'pen') return { icon: '🐕', text: 'LET ' + gateDog.name.toUpperCase() + ' OUT!' };
        const g = penGateOf(gateDog.pen);
        return g && g.open ? { icon: '🚪', text: 'CLOSE GATE' } : { icon: '🚪', text: 'OPEN GATE' };
      }
      if (this.nearSword()) return { icon: '⚔️', text: 'PICK UP SWORD' };
      if (this.nearTrapSpot()) return { icon: '🪤', text: 'TAKE TRAP' };
      const dg = this.nearDog(); if (dg) return { icon: '🐕', text: 'PET ' + dg.name.toUpperCase() };
      const tapNpc = this.nearTapNpc(); // v2.0.37 purple talk button by the girls / Remek
      if (tapNpc) return { icon: '💬', text: tapNpc.label };
      if (this.canSetTrap()) return { icon: '🪤', text: 'SET TRAP (' + this.trapsCarried + ')' };
      return null;
    }
    // ---------- v2.0.29: coop hens + Nu Pogodi egg catch ----------
    // The basket opens the egg-catch mini-game (minigames.js):
    // catch 20 eggs left/right/up/down at rising tempo, misses
    // just splat. The full basket then rides in the HUD until
    // Babci at home trades it for €3; the hens' cooldown starts
    // only after that delivery (game.js owns both).
    startEggCatch() {
      if (this.fleeing) return false;
      if (this.eggsCarried >= 20) {
        this.say('Basket full! 🥚 Take the eggs home to Babci!');
        return false;
      }
      if (this.eggCd > 0) {
        this.say('Hens are resting! 🐔 ' + Math.ceil(this.eggCd) + 's');
        return false;
      }
      for (const h of this.chickens || []) { h.flapT = 0.6; h.cluckCd = Math.min(h.cluckCd, 0.2 + Math.random() * 0.5); }
      if (this.onEggCatch) return this.onEggCatch();
      return false;
    }
    eggState() {
      return { coop: { ...COOP }, passage: { ...COOP_PASSAGE }, basket: { ...EGG_BASKET },
        nests: COOP_NESTS.map((n) => ({ ...n })),
        insideCoop: this.insideCoop(), nearBasket: this.nearEggBasket(),
        chickens: (this.chickens || []).map((h) => ({ x: Math.round(h.x), y: Math.round(h.y),
          flapT: Number((h.flapT || 0).toFixed(2)), bubbleT: Number((h.bubbleT || 0).toFixed(2)) })),
        eggCd: Number((this.eggCd || 0).toFixed(1)),
        eggsCarried: this.eggsCarried || 0,
        passageFree: free(COOP_PASSAGE.x + 14, COOP_PASSAGE.y + 33, 15, true),
        passageWallNorthBlocked: !free(COOP_PASSAGE.x + 14, COOP_PASSAGE.y - 26, 15, true),
        passageWallSouthBlocked: !free(COOP_PASSAGE.x + 14, COOP_PASSAGE.y + COOP_PASSAGE.h + 26, 15, true),
        coopEastWallBlocked: !free(COOP.x + COOP.w - 7, 533, 15, true) };
    }
    // Hens potter about the coop, peck at the straw, and scatter with
    // flapping wings and clucks when Nathaniel comes too close.
    _updateChickens(dt) {
      const p = this.p;
      for (const h of this.chickens || []) {
        if (h.flapT > 0) h.flapT -= dt;
        if (h.bubbleT > 0) h.bubbleT -= dt;
        if (h.cluckCd > 0) h.cluckCd -= dt;
        h.peckT -= dt;
        if (h.peckT < -0.9) h.peckT = 1.2 + Math.random() * 2.6;
        const dp = p ? Math.hypot(p.x - h.x, p.y - h.y) : 9999;
        const scared = !!(p && this.insideCoop() && dp < 92 && !this.fleeing);
        if (scared) {
          if (h.flapT <= 0 && dp < 58) h.flapT = 0.55;
          if (h.cluckCd <= 0) { h.cluckCd = 1.6 + Math.random() * 1.6; h.bubbleT = 1.2; this._cluck(h); }
          const ax = h.x + (h.x - p.x) * 1.7, ay = h.y + (h.y - p.y) * 1.7;
          h.tx = Math.max(COOP.x + 42, Math.min(COOP.x + COOP.w - 42, ax));
          h.ty = Math.max(COOP.y + 50, Math.min(COOP.y + COOP.h - 50, ay));
          h.goalT = 0.4;
        }
        h.goalT -= dt;
        if (h.goalT <= 0 || Math.hypot(h.tx - h.x, h.ty - h.y) < 12) {
          h.goalT = 2 + Math.random() * 3;
          h.tx = COOP.x + 48 + Math.random() * (COOP.w - 96);
          h.ty = COOP.y + 56 + Math.random() * (COOP.h - 112);
        }
        const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy);
        const sp = scared ? 128 : 42;
        if (d > 4) {
          const want = Math.atan2(dy, dx);
          h.ang = wrapAng(turnToward(h.ang, want, (scared ? 5.2 : 2.4) * dt));
          h.curSp = Math.min(sp, (h.curSp || 0) + 420 * dt);
          h.x += Math.cos(h.ang) * h.curSp * dt;
          h.y += Math.sin(h.ang) * h.curSp * dt;
          h.x = Math.max(COOP.x + 34, Math.min(COOP.x + COOP.w - 34, h.x));
          h.y = Math.max(COOP.y + 44, Math.min(COOP.y + COOP.h - 44, h.y));
          const henPushed = machinePushOut(h.x, h.y, 9); // v2.7.75 hens skirt the machine too
          if (henPushed) { h.x = henPushed.x; h.y = henPushed.y; }
          h.dir = Math.cos(h.ang) < 0 ? -1 : 1;
          h.walk += dt * (scared ? 17 : 9);
        } else h.curSp = Math.max(0, (h.curSp || 0) - 420 * dt);
      }
    }
    // v2.0.21: buy from a field stall — real euros out of the round
    // (game.js owns the purse), real bonus in return. No charge when
    // he cannot afford it or a burger would be wasted on full energy.
    _buyStall(s) {
      if (this.stallCd > 0) return;
      // v2.0.22: no buying energy at full energy — burger (100%) and
      // cocoa (+20) both refuse, uncharged, when the bar is already full.
      if ((s.id === 'burger' || s.id === 'cocoa') && this.energy >= 100) {
        this.say("I'm full! ⚡100%"); this.stallCd = 0.6; return;
      }
      const paid = this.onSpendEuros ? this.onSpendEuros(s.price) : false;
      if (!paid) {
        this.say('Need €' + s.price + '! 💶');
        this.float(s.x + s.w / 2, s.y - 16, '€' + s.price + ' 💶', '#ffd98a');
        this.stallCd = 0.8;
        return;
      }
      this.stallCd = 0.9;
      this.purchases++;
      const cx = s.x + s.w / 2;
      if (s.id === 'burger') {
        this.energy = 100; // v2.0.22: full meal, full bar
        this.say('Full energy again! 🍔⚡');
        this.float(cx, s.y - 18, '-€5  ⚡100%', '#5be37d');
      } else if (s.id === 'candy') {
        this.speedBoostT = 45;
        this.say('Sugar rush! 🍬💨');
        this.float(cx, s.y - 18, '-€2  SPEED! 💨', '#ff9fd0');
      } else {
        this.warmT = 90;
        this.energy = Math.min(100, this.energy + 20); // v2.0.22: small top-up
        this.say('Warm cocoa! ☕🧣');
        this.float(cx, s.y - 18, '-€2  +20⚡ WARM 🧣', '#ffd98a');
      }
      this.stars(cx, s.y + s.h - 6, '#ffe866', 12);
      if (this.audio.sfxCoin) this.audio.sfxCoin(false);
    }
    // v2.0.21: open the pen gate — the dog trots out and roams free
    _releaseDog(dg) {
      const cx = penCx(dg.pen);
      const g = penGateOf(dg.pen);
      if (g) g.open = true; // v2.0.23: the panel really leaves the gap
      dg.gateOpen = true;
      dg.state = 'exiting';
      dg.exitPts = [{ x: cx, y: dg.pen.y + dg.pen.h - 40 }, { x: cx, y: dg.pen.y + dg.pen.h + 50 }];
      dg.gatePts = null; dg.gatePen = null;
      dg.idleT = 0; dg.anchorX = null; dg.anchorY = null;
      dg.path = null; dg.pathGoal = null; dg.avoidSide = 0; dg.avoidT = 0; // v2.0.22
      dg.bubbleT = 2.2;
      this.say('Go on, ' + dg.name + '! 🐕');
      this.float(cx, dg.pen.y + dg.pen.h - 8, '🐕💨', '#ffffff');
      this._happyBark(dg);
    }
    // v2.0.23: open/shut a pen gate after the dog is out. Shutting is
    // refused while Nathaniel or the dog stands in the gate lane, so
    // nobody gets wedged in the panel. Opening with the dog back
    // inside sends him trotting out again.
    _togglePenGate(dg) {
      const g = penGateOf(dg.pen);
      if (!g) return;
      const cx = g.cx, bottom = dg.pen.y + dg.pen.h;
      if (g.open) {
        // only the threshold itself: standing at the normal action
        // spot south of the gate (bottom+34) must still close it
        const inLane = (o) => Math.abs(o.x - cx) < 36 && o.y > bottom - 30 && o.y < bottom + 18;
        if (inLane(this.p) || inLane(dg)) { this.say('Mind the gate! 🚪'); return; }
        g.open = false; dg.gateOpen = false;
        if (dg.state === 'exiting' && penAt(dg.x, dg.y) === dg.pen) { dg.state = 'pen'; dg.exitPts = []; }
        dg.gatePts = null; dg.gatePen = null;
        this.say('Gate shut! 🚪');
        this.float(cx, bottom - 16, '🚪', '#ffffff');
        this._clank();
      } else {
        g.open = true; dg.gateOpen = true;
        this.say('Gate open! 🚪');
        this.float(cx, bottom - 16, '🚪', '#ffffff');
        this._clank();
        if (penAt(dg.x, dg.y) === dg.pen && dg.state !== 'exiting') this._releaseDog(dg);
      }
    }
    // v2.0.21: mushroom patch at the forest edge behind the rink.
    // Nine mushrooms pop up, only three are the good brown thick-stem
    // ones; pick all three for €2. A wrong pick just goes poof — no
    // money penalty — and the patch rests 2 minutes after a win so it
    // cannot be farmed.
    _spawnMushrooms() {
      const order = MUSHROOM_SPOTS.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const good = new Set(order.slice(0, 3));
      const badKinds = ['muchomor', 'purple', 'green', 'blue', 'orange', 'pale'];
      let badI = 0;
      this.mushrooms = MUSHROOM_SPOTS.map((s, i) => ({
        x: s.x, y: s.y, edible: good.has(i), picked: false,
        kind: good.has(i) ? 'borowik' : badKinds[badI++ % badKinds.length],
        popT: -i * 0.14, sway: Math.random() * 6,
      }));
      this.mushroomActive = true;
      this.mushroomPicked = 0;
      this.say('🍄 Pick 3 BROWN thick-stem ones! €2');
      this.float(1112, -618, '🍄 3 = €2', '#ffe866'); // v2.0.60: over the patch east of the board
      for (const m of this.mushrooms) this.stars(m.x, m.y - 8, '#dff6ff', 3);
    }
    _pickMushroom(m) {
      m.picked = true;
      if (!m.edible) {
        this.mushroomMistakes++;
        this.float(m.x, m.y - 34, 'YUCK! 🤢', '#c9f2c9');
        this.stars(m.x, m.y - 6, '#9fd49f', 10);
        this.say('Yuck! Not that one! 🍄');
        this._tone('sine', 500, 140, 0.25, 0.14);
        return;
      }
      this.mushroomPicked++;
      this.float(m.x, m.y - 34, 'YUM! 🍄 ' + this.mushroomPicked + '/3', '#ffe866');
      this.stars(m.x, m.y - 8, '#ffe866', 12);
      if (this.audio.sfxCoin) this.audio.sfxCoin(false);
      if (this.mushroomPicked >= 3) {
        this.mushroomActive = false;
        this.mushroomCd = 120;
        this.mushroomWins++;
        this.say('Three good ones! +€2 🍄💶');
        this.float(this.p.x, this.p.y - 48, '+€2 🍄', '#5be37d');
        if (this.onGainEuros) this.onGainEuros(2, 'mushrooms');
      } else {
        this.say('Good one! ' + this.mushroomPicked + ' of 3! 🍄');
      }
    }
    doAction() {
      if (this.fleeing || this._isPlayerDown()) return; // v2.0.31: no actions while lying/getting up
      if (this.nearEggBasket()) { this.startEggCatch(); return; }
      if (this.nearShop()) { if (this.onShop) this.onShop(); return; } // v2.7.66
      if (this.machineAttached()) { this.placeMachine(); return; }
      if (this.nearMachine()) { this.takeMachine(); return; }
      if (this.nearYardSled()) { this.takeYardSled(); return; }
      if (this.yardSled && this.yardSled.state === 'carried' && this.nearDownBoar()) { this.loadBoarOnSled(); return; }
      if (this.nearDownBoar()) { this.say('I need the sled! 🛷'); return; }
      const stall = this.nearStall();
      if (stall) { this._buyStall(stall); return; }
      const mush = this.nearMushroom();
      if (mush) { this._pickMushroom(mush); return; }
      if (this.nearSled()) { // v2.0.25: sled run mini-game (cooldown stops euro farming)
        // v2.0.43: no attached sled, no ride — bring the yard sled
        // up the hill first. A boar on the sled blocks it too.
        const st = this.yardSled ? this.yardSled.state : 'gone';
        if (st === 'loaded') { this.say('Park the boar sled first! 🐗🛷'); return; }
        if (st !== 'carried') { this.say('I need my sled for the hill! 🛷 Bring it up here!'); return; }
        if (this.sledCd > 0) { this.say('Sled is resting! 🛷 ' + Math.ceil(this.sledCd) + 's'); return; }
        // v2.0.26: cooldown starts when the ride actually starts
        // (game.js onPlayStart), not on opening the intro — backing
        // out of an accidental entry costs nothing.
        if (this.onSled) this.onSled();
        return;
      }
      if (this.nearLeaderboard()) { this.openLeaderboard(); return; } // v2.7.51
      if (this.nearAdmin()) { this.talkToAdmin(); return; } // v2.7.49
      const peekKamil = this.nearKamil(); // v2.0.43
      if (peekKamil) { this.discoverKamil(peekKamil); return; }
      if (this.sledAttached()) { this.dropYardSled(); return; } // v2.0.43 PARK SLED button
      const placedTrap = this.nearPlacedTrap();
      if (placedTrap) { // v2.0.25: take a set/sprung trap back and throw it again
        this.traps = this.traps.filter((tr) => tr !== placedTrap);
        this.trapsCarried = Math.min(2, this.trapsCarried + 1);
        this.trapsReused = (this.trapsReused || 0) + 1;
        this.say(placedTrap.shut ? 'Trap back! Throw it again! 🪤' : 'Got my trap back! 🪤');
        this.float(placedTrap.x, placedTrap.y - 30, '🪤 +1', '#dff2ff');
        this._clank();
        return;
      }
      const gateDog = this.nearPenGate();
      if (gateDog) {
        if (gateDog.state === 'pen') this._releaseDog(gateDog);
        else this._togglePenGate(gateDog); // v2.0.23: open/shut from either side
        return;
      }
      if (this.nearSword()) {
        this.sword.onGround = false; this.hasSword = true;
        this.rememberedSword = true; // v2.0.41: remembered for good
        if (this.onSwordRemembered) this.onSwordRemembered();
        this.say('A sword for me!'); this.audio.sfxCoin && this.audio.sfxCoin(false); return;
      }
      if (this.nearTrapSpot()) {
        this.trapsInBarn--; this.trapsCarried++;
        this.say(this.trapsCarried === 2 ? 'Two traps for me!' : 'A bear trap!'); this._clank(); return;
      }
      const dg = this.nearDog();
      if (dg) {
        dg.wagBoost = 2; dg.bubbleT = 2.4; // v2.0.12: "wrr!" over the petted dog
        dg.dir = global.Animals.dirFrom(this.p.x - dg.x, this.p.y - dg.y, dg.dir);
        dg.ang = Math.atan2(this.p.y - dg.y, this.p.x - dg.x); // v2.0.22
        this.say('Hey ' + dg.name + (dg.name === 'Kajtek' ? ', good boy!' : '! Who\'s a good dog?'));
        for (let i = 0; i < 4; i++) this.fx.push({ x: dg.x + (Math.random() - 0.5) * 30, y: dg.y - 24, vx: (Math.random() - 0.5) * 60, vy: -80 - Math.random() * 60, life: 0.9, c: '#ff6fa5' });
        this.float(dg.x, dg.y - 40, '❤️', '#ff6fa5');
        if (this.petVoiceCd <= 0) { this.petVoiceCd = 2.2; this.audio.speak && this.audio.speak('nath_pet_' + dg.name.toLowerCase(), true, null, 1.0); }
        // v2.0.10: the dog answers too — soft happy bark + whine, just after
        // Nathaniel's line starts so neither drowns the other out.
        if (this.petSoundCd <= 0) { this.petSoundCd = 8; this._happyBark(dg); } // v2.7.72 rarely
        return;
      }
      // v2.0.37: purple TALK TO ... button = the canvas tap itself
      const tapNpc = this.nearTapNpc();
      if (tapNpc) { this.tapNpcAt(tapNpc.ent.x, tapNpc.ent.y - 8); return; }
      if (this.canSetTrap()) {
        // v2.0.25: Nathaniel THROWS the trap — it arcs out in front of
        // him and lands armed (it cannot catch anything mid-flight,
        // and if the landing spot is inside a solid it drops at his feet).
        const a = this.p.facing;
        let lx = this.p.x + Math.cos(a) * 96, ly = this.p.y + Math.sin(a) * 96 + 8;
        if (!free(lx, ly, 12, true)) { lx = this.p.x + Math.cos(a) * 34; ly = this.p.y + Math.sin(a) * 34 + 8; }
        this.traps.push({ x: this.p.x, y: this.p.y + 8, sx: this.p.x, sy: this.p.y + 8,
          lx, ly, flyT: 0.42, flyDur: 0.42, shut: false, t: 0 });
        this.trapsCarried--; this.say('Trap away! 🪤'); this._whoosh();
      }
    }
    doSlash() {
      // v2.0.29: the sled is tied behind him — hands stay free for
      // the sword (and snowballs) with the boar loaded, no unhitching.
      if (this.fleeing || this._isPlayerDown() || !this.hasSword || this.swing > 0) return false;
      if (this.snowHeld) { // v2.0.25: sword comes back out, snowball drops
        this.snowHeld = false;
        this.float(this.p.x, this.p.y - 40, '⚔️', '#dff2ff');
      }
      this.swing = 0.32;
      this._whoosh();
      if (this._slashKamil()) return true; // v2.7.64 sword on Kamil = pink button
      for (const b of this.boars) {
        if (!b.alive || b.trapped) continue;
        const dx = b.x - this.p.x, dy = b.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 72) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < 1.15 || d < 34) this._defeat(b, '+1 BOAR!');
      }
      this._slashLaundry();
      this._slashVillageProps(); // v2.7.66 smashed forever, no Fix-It
      const smashedProps = this._slashProps();
      if (!smashedProps) this._slashNpcs(); // v2.0.35 sword waved at Remek / the girls
      this._slashSnow();
      this._slashKids();  // v2.0.25: whack a chasing kid — falls, gives up
      this._slashChickens(); // v2.0.29 hens scatter, never harmed
      this._slashForts(); // v2.0.25: demolish snow forts
      return true;
    }
    // v2.0.25: sword vs kids — only kids who are after Nathaniel
    // (chasing from the rink, or pelting him on the playground) get
    // whacked: they fall over and give up for a good while, so he
    // does not have to take the hit every time. Innocent skaters
    // just get a whoosh.
    _slashKids() {
      let hit = 0;
      const all = (this.iceKids || []).concat(this.playKids || []);
      for (const k of all) {
        if (k.state === 'fallen') continue;
        // v2.0.44: off the rink ANY rink kid can be whacked — he gets
        // up where it happened, mills around that spot and throws
        // snow back. On the ice only an attacking kid (innocent
        // skaters still just get a whoosh), playground as before.
        const offRink = !k.play && !onIceField(k.x, k.y);
        if (!(k.state === 'attack' || k.play || offRink)) continue;
        const dx = k.x - this.p.x, dy = k.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 86) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) >= 1.2 && d >= 42) continue;
        k.state = 'fallen'; k.fallT = 1.5; k.giveUpT = 9; k.attackCd = 9;
        if (offRink) { // v2.0.44: up again HERE, snowball fight from this spot
          k.afterFall = 'yard'; k.giveUpT = 0; k.attackCd = 0;
          k.anchorX = k.x; k.anchorY = k.y; k.throwT = 0.9;
        }
        const nx = d > 0.01 ? dx / d : 1, ny = d > 0.01 ? dy / d : 0;
        k.vx = nx * 190; k.vy = ny * 190; k.curSp = 0;
        hit++;
        this.float(k.x, k.y - 44, 'WHACK! 💫', '#ffe866');
        this.stars(k.x, k.y - 8, '#ffffff', 12);
      }
      if (hit) { this._snowPoof(); this.say('Take that! ⚔️'); }
      return hit;
    }
    // v2.0.25: snow forts take 3 sword hits, shedding chunks each
    // time, then collapse into rubble (collision goes with them).
    _slashForts() {
      let hit = 0;
      for (const f of FORTS) {
        if (f.hp <= 0) continue;
        const cx = Math.max(f.x, Math.min(this.p.x, f.x + f.w));
        const cy = Math.max(f.y, Math.min(this.p.y, f.y + f.h));
        if (Math.hypot(cx - this.p.x, cy - this.p.y) > 74) continue;
        f.hp--; hit++;
        // v2.0.26: the killing hit collapses the WHOLE wall/pillar —
        // chunks burst along its full length and fall to the ground
        // footprint, then only a flat rubble pile remains (no snow
        // left hanging where the pillar stood, no pillar shadow).
        const down = f.hp === 0;
        if (down) f.fallT = 0.5;
        const nChunks = down ? 34 : 16;
        for (let i = 0; i < nChunks; i++) {
          const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
          const along = down ? Math.random() : 0.5;
          const sx = down ? f.x + along * f.w : cx + (Math.random() - 0.5) * 30;
          const sy = down ? f.y + along * f.h : cy;
          this.snowChunks.push({ x: sx, y: sy - 10 - Math.random() * 18,
            vx: Math.cos(a) * sp + Math.cos(this.p.facing) * 60, vy: -60 - Math.random() * 150,
            r: 2.5 + Math.random() * 5, life: 0.9 + Math.random() * 0.4,
            groundY: sy + 8 + Math.random() * 12 });
        }
        this.float(cx, cy - 34, f.hp > 0 ? 'CRACK! 🧱' : 'FORT DOWN! 😈', '#dff2ff');
        if (down) this.say('Snow fort demolished! ⚔️☃️');
      }
      if (hit) this._snowPoof();
      return hit;
    }
    _slashChickens() {
      if (!this.insideCoop()) return 0;
      let scared = 0;
      for (const h of this.chickens || []) {
        const dx = h.x - this.p.x, dy = h.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 92) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) >= 1.25 && d >= 44) continue;
        h.flapT = 0.9; h.bubbleT = 1.4; h.cluckCd = 0;
        h.tx = Math.max(COOP.x + 42, Math.min(COOP.x + COOP.w - 42, h.x + (dx || 30) * 2));
        h.ty = Math.max(COOP.y + 50, Math.min(COOP.y + COOP.h - 50, h.y + (dy || 20) * 2));
        this._cluck(h);
        scared++;
      }
      if (scared) this.say('Run, chickens, run! 🐔💨');
      return scared;
    }
    // v2.0.26: snowball button state for the HUD. On bare ice (rink
    // or frozen pool) there is no snow to scoop, so canScoop is
    // false there — but a ball scooped earlier can still be thrown
    // from the ice (canThrow stays true while holding one).
    // v2.0.31: the gravel road/driveway is the same — no snow on
    // the szuter, scoop blocked, throw kept.
    // v2.0.27: EVERYONE leaves prints in the snow — Nathaniel, the
    // dogs, the boars, the kids and Cioci. People alternate left /
    // right foot (never one-footed), dogs alternate paws, boars
    // leave cloven hoof marks. No prints on bare ice. Prints fade
    // out over a few seconds and sit in the ground layer.
    _trackPrints(e, kind, stride, yOff, spread, life, scale) {
      if (!e) return;
      if (e.printX == null) { e.printX = e.x; e.printY = e.y; return; }
      if (Math.hypot(e.x - e.printX, e.y - e.printY) < stride) return;
      const ang = Math.atan2(e.y - e.printY, e.x - e.printX);
      e.printX = e.x; e.printY = e.y;
      if (onIceSurface(e.x, e.y)) return; // skating, not stepping
      if (e === this.p && (this.insideBarn() || this.insideShed() || this.insideCoop())) return; // v2.0.29 no snow prints on straw
      e.printSide = -(e.printSide || 1);
      this.prints.push({
        x: e.x - Math.sin(ang) * spread * e.printSide,
        y: e.y + yOff + Math.cos(ang) * spread * e.printSide,
        ang, kind, life, s: scale || 1,
      });
    }
    snowballState() {
      const onIce = !!(this.p && onIceSurface(this.p.x, this.p.y));
      const onGravel = !!(this.p && onGravelSurface(this.p.x, this.p.y));
      const noSnow = onIce || onGravel;
      const down = this._isPlayerDown(); // v2.0.31: no scoop/throw while lying or getting up
      return { holding: !!this.snowHeld, onIce, onGravel, noSnow, down,
        canScoop: !this.snowHeld && !noSnow && !down, canThrow: !!this.snowHeld && !down };
    }
    // v2.0.25: SNOWBALLS — tap SNOWBALL: Nathaniel sheathes the
    // sword, scoops and packs a snowball (held in his hand, button
    // flips to THROW!); tap again to throw it, auto-aimed at the
    // nearest kid/boar in front of him. Slashing drops the ball and
    // brings the sword back out, so the sword is never lost.
    snowballAction() {
      // v2.0.29: snowballs work with the sled hitched too
      if (this.fleeing || !this.p || this._isPlayerDown()) return false;
      if (!this.snowHeld) {
        // v2.0.26: no loose snow on the rink / frozen pool — where
        // would he get it from? Scooping is blocked on the ice;
        // step off onto snow first. (Throwing a held ball on the
        // ice below is untouched.)
        // v2.0.31: same on the gravel road/driveway — no snow on
        // the szuter, scoop blocked, held ball still throws.
        if (onIceSurface(this.p.x, this.p.y)) {
          this.say('No snow on the ice! ⛸️');
          this.float(this.p.x, this.p.y - 44, 'NO SNOW! ⛸️', '#dff2ff');
          return false;
        }
        if (onGravelSurface(this.p.x, this.p.y)) {
          this.say('No snow on the road! 🛣️');
          this.float(this.p.x, this.p.y - 44, 'NO SNOW! 🛣️', '#dff2ff');
          return false;
        }
        if (this.throwCd > 0) return false;
        this.snowHeld = true;
        this.scoopT = 0.38;
        // v2.0.59: the line only on the first scoop after entering
        // the snowball zone — not at every pickup.
        if (this.inSnowZone && this.snowLineArmed) {
          this.snowLineArmed = false;
          this.say(this.hasSword ? 'Sword away, snowball time! ❄️' : 'Snowball! ❄️');
        }
        this.stars(this.p.x, this.p.y + 12, '#ffffff', 7);
        this._snowPoof();
        return true;
      }
      // throw: auto-aim at nearest kid/boar within 340px in a wide cone
      let tx = this.p.x + Math.cos(this.p.facing) * 300;
      let ty = this.p.y + Math.sin(this.p.facing) * 300;
      let best = null, bd = 340;
      // v2.7.66: on the village walk Cioci is THE snowball target —
      // Nathaniel pelts her, she packs one and throws right back
      if (this.cioci && this.cioci.phase === 'village' &&
          Math.hypot(this.cioci.x - this.p.x, this.cioci.y - this.p.y) < 390) {
        best = this.cioci; bd = Math.hypot(this.cioci.x - this.p.x, this.cioci.y - this.p.y);
      }
      const targets = (this.iceKids || []).concat(this.playKids || [],
        (this.boars || []).filter((b) => b.alive && !b.trapped),
        this.cioci ? [this.cioci] : []); // v2.0.27 Cioci is fair game too
      for (const o of targets) {
        if (best && this.cioci && this.cioci.phase === 'village') continue; // v2.7.66 Cioci is THE target on the walk
        const dx = o.x - this.p.x, dy = o.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > bd || d < 24) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) > 1.25) continue;
        bd = d; best = o;
      }
      if (best) {
        // lead by flight time, not a flat 0.25 s — a flat lead
        // overshoots a close target and the ball dies short
        const leadT = Math.min(0.25, Math.hypot(best.x - this.p.x, best.y - this.p.y) / 520);
        tx = best.x + (best.vx || 0) * leadT;
        ty = best.y + (best.vy || 0) * leadT;
      }
      this._throwSnowball(this.p.x, this.p.y - 14, tx, ty, 'nath');
      this.snowHeld = false;
      this.throwCd = 0.45;
      this.say('Take that! ❄️');
      return true;
    }
    _throwSnowball(sx, sy, tx, ty, from) {
      const dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1;
      const sp = 520; // v2.0.25: fast enough to tag a running kid
      this.snowballs.push({ x: sx, y: sy, vx: dx / d * sp, vy: dy / d * sp,
        t: 0, dur: Math.min(0.95, d / sp), from, sx, sy, tx, ty });
      this._whoosh({ x: sx, y: sy }); // v2.0.29 heard from where it was thrown
    }
    _updateSnowballs(dt) {
      const p = this.p;
      for (let i = this.snowballs.length - 1; i >= 0; i--) {
        const b = this.snowballs[i];
        b.t += dt;
        b.px = b.x; b.py = b.y; // v2.7.66 segment hit test, no tunnelling
        b.x += b.vx * dt; b.y += b.vy * dt;
        const segHit = (tx, ty, rad) =>
          distToSegment(tx, ty, b.px, b.py, b.x, b.y) < rad;
        let dead = b.t >= b.dur;
        const splat = (x, y) => {
          this.stars(x, y, '#ffffff', 10);
          this.float(x, y - 26, 'SPLAT! ❄️', '#dff2ff');
          this._snowPoof({ x, y }); // v2.0.29 splat volume by distance
        };
        if (b.from === 'nath') {
          const all = (this.iceKids || []).concat(this.playKids || []);
          for (const k of all) {
            if (k.state === 'fallen') continue;
            if (segHit(k.x, k.y - 12, 30)) {
              if (k.candy) { k.candy = null; if (this.candy) this.candy.customerId = null; } // v2.7.66 errand ruined
              k.state = 'fallen'; k.fallT = 1.3; k.giveUpT = 8; k.attackCd = 8;
              // v2.0.43: a rink kid tagged OFF the rink gets up into
              // yard snow play and throws back; on the ice / playground
              // kids keep the old give-up behaviour.
              if (!k.play && !onIceField(k.x, k.y)) { k.afterFall = 'yard'; k.giveUpT = 0;
                k.anchorX = k.x; k.anchorY = k.y; k.throwT = 0.9; } // v2.0.44 stay at the hit spot
              k.vx = b.vx * 0.35; k.vy = b.vy * 0.35; k.curSp = 0;
              this.snowHits = (this.snowHits || 0) + 1;
              splat(k.x, k.y - 16);
              this._snowHitSay('Gotcha! ❄️😈'); // v2.0.59
              dead = true; break;
            }
          }
          if (!dead && this.remek &&
              Math.hypot(this.remek.x - b.x, (this.remek.y - 12) - b.y) < 30) {
            // v2.0.35 snowball in Uncle Remek: same telling-off
            const r = this.remek;
            this.snowHits = (this.snowHits || 0) + 1;
            splat(r.x, r.y - 16);
            if (r.reactCd <= 0) {
              r.state = 'react'; r.reactT = 2.4; r.kurdeT = 0.7; r.working = false; r.reactCd = 5;
              this._facePlayer(r);
              this._npcSay(r, REMEK_LINES.sword);
            }
            this._snowHitSay('Got Uncle Remek! ❄️😈'); // v2.0.59
            dead = true;
          }
          if (!dead) for (const g of this.girls || []) {
            if (Math.hypot(g.x - b.x, (g.y - 12) - b.y) >= 28) continue;
            // v2.0.35 snowball in a hopscotch girl: squeal + hop aside
            this.snowHits = (this.snowHits || 0) + 1;
            splat(g.x, g.y - 16);
            if (this.npcSwordCd <= 0) {
              this.npcSwordCd = 6;
              this._facePlayer(g);
              this._npcSay(g, GIRL_LINES[g.id].oops);
            }
            this._snowHitSay('Got ' + (g.id === 'oliwia' ? 'Oliwia' : 'Lenka') + '! ❄️😈'); // v2.0.59
            dead = true; break;
          }
          if (!dead && this.cioci &&
              segHit(this.cioci.x, this.cioci.y - 12, 32)) {
            // v2.0.28: snowball in Cioci! She yelps in her real
            // voice, scoops up snow and throws right back.
            const c = this.cioci;
            this.snowHits = (this.snowHits || 0) + 1;
            this.ciociSnowHits = (this.ciociSnowHits || 0) + 1;
            splat(c.x, c.y - 16);
            this._ciociSay(c, { text: 'Hey! You cheeky boy! ❄️😄', voice: 'cioci_snowball' }, 3.2);
            c.scoopT = 0.85; // bend down, pack a ball, throw back
            this._snowHitSay('Got Cioci! ❄️😈'); // v2.0.59
            dead = true;
          }
          if (!dead) for (const bo of this.boars || []) {
            if (!bo.alive || bo.trapped) continue;
            if (Math.hypot(bo.x - b.x, bo.y - b.y) < 26) {
              // v2.0.26: snowball scares the boar off — it bolts a
              // few steps away, then turns in a smooth arc and comes
              // back to chase Nathaniel. fleeAng starts at its CURRENT
              // heading and only rotates toward "away" (see boar
              // update), and speed ramps through steer() accel, so
              // there is no instant reversal or speed snap.
              bo.fleeAng = bo.ang;
              bo.snowScareT = 1.15; bo.snowReturnT = 2.4;
              bo.fleeT = 0; bo.retreatT = 0;
              this.snowHits = (this.snowHits || 0) + 1;
              splat(bo.x, bo.y - 10);
              this.float(bo.x, bo.y - 40, 'OINK! 🐗❄️', '#dff2ff');
              this._snowHitSay('Scared him! ❄️🐗'); // v2.0.59
              dead = true; break;
            }
          }
        } else if (b.from === 'cioci') { // v2.0.27 Cioci throws back
          if (!this.fleeing && segHit(p.x, p.y - 12, 27) &&
              this._knockPlayerFlat(b.vx * 0.3, b.vy * 0.3)) {
            // v2.0.31: knocked flat, lies still, gets up — NO energy loss
            splat(p.x, p.y - 16);
            this.say('Cioci got me! ❄️😂');
            // her "Take that!" already played as she threw (v2.0.28)
            this.ciociSnowBack = (this.ciociSnowBack || 0) + 1;
            dead = true;
          }
        } else { // a playground kid threw it
          if (!this.fleeing && p.fallT <= 0 &&
              Math.hypot(p.x - b.x, (p.y - 12) - b.y) < 24) {
            this.snowSlowT = 0.9; // splat slows him briefly, no energy loss
            splat(p.x, p.y - 16);
            this.say('Hey! Cold! ❄️');
            dead = true;
          } else {
            for (const k of this.playKids || []) {
              if (k.state === 'fallen' || k === b.thrower) continue;
              if (Math.hypot(k.x - b.x, (k.y - 12) - b.y) < 22) {
                k.state = 'fallen'; k.fallT = 1.1; k.giveUpT = 4;
                k.vx = b.vx * 0.3; k.vy = b.vy * 0.3; k.curSp = 0;
                splat(k.x, k.y - 16);
                dead = true; break;
              }
            }
          }
        }
        if (dead) {
          if (b.t >= b.dur) splat(b.x, b.y);
          this.snowballs.splice(i, 1);
        }
      }
    }
    // v2.0.16: hay bales, crates and the barrel in the barn/shed smash
    // apart under the sword — straw/wood burst, the prop is gone (and its
    // collision with it) until the next visit to the yard.
    _slashProps() {
      let smashed = 0, shedSmashed = 0;
      for (const pr of PROPS) {
        if (!pr.alive) continue;
        const dx = pr.x - this.p.x, dy = pr.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 86) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) >= 1.2 && d >= 44) continue;
        pr.alive = false; smashed++; this.propsSmashed++;
        if (pr.x > SHED.x && pr.x < SHED.x + SHED.w && pr.y > SHED.y && pr.y < SHED.y + SHED.h) shedSmashed++;
        const col = pr.kind === 'hay' ? '#e8c85a' : '#b07a3f';
        this.stars(pr.x, pr.y, col, 18);
        this.float(pr.x, pr.y - 30, pr.kind === 'hay' ? 'WHACK! 🌾' : 'CRASH! 📦', '#ffe866');
      }
      if (smashed) {
        this._snap();
        if (this.propsSmashed === smashed) this.say('Smash it all! ⚔️');
        else if (this.propsSmashed >= PROPS.length) this.say('Everything is SMASHED! 😈');
      }
      if (shedSmashed) this._remekSmash(shedSmashed); // v2.0.35 Uncle Remek objects!
      return smashed;
    }
    // v2.0.19: snowmen / snow animals between the dog pens burst into
    // flying snow chunks under the sword and collapse into a lumpy
    // pile (carrot / scarf / ears left in the snow). Collision goes
    // with them; they are rebuilt on the next visit to the yard.
    _slashSnow() {
      let smashed = 0;
      for (const sf of SNOW_FIGURES) {
        if (!sf.alive) continue;
        const dx = sf.x - this.p.x, dy = sf.y - this.p.y, d = Math.hypot(dx, dy);
        if (d > 88) continue;
        let da = Math.atan2(dy, dx) - this.p.facing;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) >= 1.2 && d >= 44) continue;
        sf.alive = false; smashed++; this.snowSmashed++;
        for (let i = 0; i < 22; i++) {
          const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 170;
          this.snowChunks.push({ x: sf.x + (Math.random() - 0.5) * sf.r,
            y: sf.y - 14 - Math.random() * 26,
            vx: Math.cos(a) * sp + Math.cos(this.p.facing) * 70,
            vy: -60 - Math.random() * 170,
            r: 2.5 + Math.random() * 5.5, life: 0.9 + Math.random() * 0.5,
            groundY: sf.y + 8 + Math.random() * 16 });
        }
        this.stars(sf.x, sf.y - 20, '#ffffff', 10);
        this.float(sf.x, sf.y - 52, 'POOF! ☃️', '#dff2ff');
      }
      if (smashed) {
        this._snowPoof();
        if (this.snowSmashed === smashed) this.say('Take that, snowman! ☃️⚔️');
        else if (this.snowSmashed >= SNOW_FIGURES.length) this.say('All the snow figures are DOWN! 😈☃️');
      }
      return smashed;
    }
    _defeat(b, txt) {
      b.alive = false; b.trapped = 0; b.moving = false; b.curSp = 0;
      this.kills++;
      this.stars(b.x, b.y, '#ffe866', 16);
      this.float(b.x, b.y - 30, txt, '#ffe866');
      this._squeal(b); // v2.0.29 a far dog-kill is not heard at the house
      // v2.0.29: EVERY defeated boar rolls onto his side and lies
      // there (dedicated side pose in animals.js) — none vanish on
      // the spot or lie on their belly. The quest boar stays down
      // for the sled; the others lie a few seconds, fade into the
      // snow and only then respawn.
      b.down = true; b.loaded = false;
      if (!this.boarQuestDone && this.downBoarId == null && !this._loadedBoar()) {
        // v2.0.31: the sled quest boar lies exactly as before —
        // classic side pose, no varied rotation/folding.
        b.questDown = true; b.downT = Infinity; b.respawn = Infinity; this.downBoarId = b.id;
        b.downPose = null;
        this.float(b.x, b.y - 56, '🐗💫 HE STAYS!', '#ffe866');
        this.say('He stays! Get the sled! 🛷');
      } else {
        b.questDown = false; b.downT = 7; b.respawn = 4;
        // v2.0.31: every other defeated boar lands differently —
        // varied rotation, flip and leg/ear/tail folding, sequenced
        // by kill count alone: rot/variant/flip cycles (6/3/2) give
        // six distinct landings in a row, so no two neighbours match.
        const ROTS = [-0.8, -0.42, -0.15, 0.28, 0.62, 1.0];
        const seq = this.kills; // kill order decides
        b.downPose = {
          rot: ROTS[seq % ROTS.length],
          flip: seq % 2 === 0,
          variant: 1 + (seq % 3),
        };
      }
    }
    // v2.0.14: with the sword Nathaniel can also slash the washing on the
    // diagonal clotheslines — items in the swing arc are cut down, tumble
    // onto the snow and stay there as a crumpled pile; pegs + a ragged
    // remnant stay on the line. Boar fighting above is untouched.
    _slashLaundry() {
      if (!this.laundry) return 0;
      let cutNow = 0;
      for (const line of this.laundry) {
        line.items.forEach((it, k) => {
          if (it.cut) return;
          const pos = laundryItemPos(line, k);
          const dx = pos.x - this.p.x, dy = (pos.y + it.h / 2) - this.p.y, d = Math.hypot(dx, dy);
          if (d > 82) return;
          let da = Math.atan2(dy, dx) - this.p.facing;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          if (Math.abs(da) >= 1.2 && d >= 40) return;
          it.cut = true; cutNow++; this.laundryCut++;
          this.fallenLaundry.push({ x: pos.x, y: pos.y, groundY: pos.y + 52 + Math.random() * 14,
            vy: -30 - Math.random() * 40, vx: Math.cos(this.p.facing) * 60 + (Math.random() - 0.5) * 50,
            rot: 0, vr: (Math.random() - 0.5) * 9, landed: false, it });
          this.stars(pos.x, pos.y + it.h / 2, it.c, 8);
          this.float(pos.x, pos.y - 14, 'SNIP! ✂️', '#ffffff');
        });
      }
      if (cutNow) {
        this._snip();
        if (this.laundryCut === cutNow) this.say('Take that, laundry! ⚔️🧺');
        else if (this.laundryCut >= 12) this.say('All the washing is DOWN! 😈');
      }
      return cutNow;
    }
    laundryState() {
      const total = (this.laundry || CLOTHESLINES).reduce((n, l) => n + l.items.length, 0);
      return { cut: this.laundryCut || 0, total, fallen: (this.fallenLaundry || []).length,
        lines: (this.laundry || []).map((l) => l.items.map((it) => !!it.cut)) };
    }
    doorState() {
      const audi = SOLIDS[1];
      return { door: { ...DOOR }, frontDoor: { ...FRONT_DOOR }, spawn: { ...SPAWN }, audi: { x: audi.x, y: audi.y, w: audi.w, h: audi.h },
        swordHome: { ...SWORD_HOME } };
    }
    // v2.0.15 QA: porch geometry + whether a body at (x,y) is on open floor
    porchState() {
      return { porch: { ...PORCH }, rails: PORCH_RAILS.map((r) => ({ ...r })),
        opening: { ...PORCH_OPENING }, spawn: { ...SPAWN }, door: { ...DOOR },
        spawnFree: free(SPAWN.x, SPAWN.y, 15),
        openingFree: free(PORCH_OPENING.x + 7, PORCH_OPENING.y + PORCH_OPENING.h / 2, 15) };
    }
    // v2.0.16 QA: barn/shed/hammock/secret/audi-cooldown state
    qaState() {
      return { audiCd: Number((this.audiCd || 0).toFixed(2)),
        barn: { ...BARN }, shed: { ...SHED }, hammock: { ...HAMMOCK },
        insideBarn: this.p ? this.insideBarn() : false,
        insideShed: this.p ? this.insideShed() : false,
        trapsInBarn: this.trapsInBarn, trapsCarried: this.trapsCarried,
        props: PROPS.map((pr) => ({ kind: pr.kind, x: pr.x, y: pr.y, alive: pr.alive })),
        propsSmashed: this.propsSmashed || 0,
        // v2.0.47 QA: NO door canopies (daszki) any more — Nathaniel
        // walked ON them. Both buildings have a ground-level wooden
        // plank entrance instead (deck + open door panels + posts).
        barnDoorGap: { y0: 437, y1: 547 }, barnCanopy: null, // v2.7.73 wide exit
        barnEntrance: { type: 'wood-planks', y0: 437, y1: 547, cy: 492, deckX0: BARN.x - 48, deckX1: BARN.x + 18 },
        barnDoorPanel: null, // v2.0.19: red cross panel removed
        shedOpening: { y0: 730, y1: 800 }, shedCanopy: null,
        shedEntrance: { type: 'wood-planks', y0: 730, y1: 800, cy: 765, deckX0: SHED.x - 48, deckX1: SHED.x + 18 },
        pool: { ...POOL }, onIce: !!this.onIce,
        // v2.0.19 QA: snow figures between the pens + red door panel gone
        snowFigures: SNOW_FIGURES.map((sf) => ({ kind: sf.kind, x: sf.x, y: sf.y, alive: sf.alive })),
        snowSmashed: this.snowSmashed || 0, snowChunks: (this.snowChunks || []).length,
        barnRedDoorPanel: false,
        vel: this.p ? { vx: Math.round(this.p.vx || 0), vy: Math.round(this.p.vy || 0) } : null,
        // v2.0.21 QA: rink on the public field behind the gate (NOT on
        // the yard), stalls, parents, forest, mushrooms, free dogs
        iceField: ICE_FIELD.map((pt) => pt.slice()),
        onIceField: this.p ? onIceField(this.p.x, this.p.y) : false,
        field: { ...FIELD }, gate: { ...GATE },
        inField: this.p ? this.p.y < GATE.y : false,
        gateFree: free(GATE.cx, GATE.y, 15),
        fenceBlockedWest: !free(1000, GATE.y, 15),
        fenceBlockedEast: !free(1220, GATE.y, 15),
        stalls: STALLS.map((s) => ({ id: s.id, x: s.x, y: s.y, price: s.price, effect: s.effect, label: s.label })),
        parents: PARENTS.map((par) => ({ x: par.x, y: par.y, style: par.style, prop: par.prop })),
        forestPines: FOREST_PINES.length,
        purchases: this.purchases || 0,
        speedBoostT: Number((this.speedBoostT || 0).toFixed(1)),
        warmT: Number((this.warmT || 0).toFixed(1)),
        mushrooms: (this.mushrooms || []).map((m) => ({ x: m.x, y: m.y, edible: m.edible, picked: m.picked, kind: m.kind })),
        mushroomActive: !!this.mushroomActive, mushroomPicked: this.mushroomPicked || 0,
        mushroomMistakes: this.mushroomMistakes || 0,
        mushroomCd: Number((this.mushroomCd || 0).toFixed(1)),
        mushroomWins: this.mushroomWins || 0,
        dogKills: this.dogKills || 0,
        // v2.0.50 QA: "Good boy" only for a visible on-screen boar
        // kill, 40 s cooldown; last kill verdict + view rect
        goodBoyCooldown: GOOD_BOY_COOLDOWN,
        goodBoyCooldownLeft: Number(Math.max(0, GOOD_BOY_COOLDOWN - ((this.time || 0) - (this._goodBoyPraiseAt == null ? -1e9 : this._goodBoyPraiseAt))).toFixed(1)),
        viewCentre: this._viewCentre ? { x: Math.round(this._viewCentre.x), y: Math.round(this._viewCentre.y),
          halfW: Math.round(this._viewCentre.halfW), halfH: Math.round(this._viewCentre.halfH) } : null,
        lastDogKillPraise: this.lastDogKillPraise || null,
        bubble: this.bubble || '', bubbleT: Number((this.bubbleT || 0).toFixed(2)),
        npc35: this.npcState35 ? this.npcState35() : null, // v2.0.35 Remek + girls
        dogs21: (this.dogs || []).map((d) => ({ name: d.name, state: d.state,
          x: Math.round(d.x), y: Math.round(d.y), released: d.state !== 'pen',
          callT: Number((d.callT || 0).toFixed(2)), trickT: Number((d.trickT || 0).toFixed(2)) })),
        lastDogCall: this.lastDogCall || null, // v2.0.26 tap-to-call QA
        // v2.0.26 QA: Cioci visit (bubble only, no voice)
        ciociLines: CIOCI_LINES.slice(), ciociColdLines: CIOCI_COLD_LINES.slice(),
        ciociBoarLines: CIOCI_BOAR_LINES.slice(), // v2.7.52 boar-flee voice pool
        cioci: this.cioci ? { x: Math.round(this.cioci.x), y: Math.round(this.cioci.y),
          phase: this.cioci.phase, bubble: this.cioci.bubble,
          bubbleT: Number((this.cioci.bubbleT || 0).toFixed(2)),
          greeted: !!this.cioci.greeted, saidCold: !!this.cioci.saidCold,
          distToPlayer: this.p ? Math.round(Math.hypot(this.p.x - this.cioci.x, this.p.y - this.cioci.y)) : null } : null,
        boars21: (this.boars || []).map((b) => ({ alive: b.alive, hp: b.hp,
          x: Math.round(b.x), y: Math.round(b.y) })),
        energy: this.energy,
        playerFallT: this.p ? Number((this.p.fallT || 0).toFixed(2)) : 0,
        playerGetupT: this.p ? Number((this.p.getupT || 0).toFixed(2)) : 0,
        playerFallGraceT: this.p ? Number((this.p.fallGraceT || 0).toFixed(2)) : 0,
        playerDown: this._isPlayerDown(),
        playerVel: this.p ? { vx: Math.round(this.p.vx || 0), vy: Math.round(this.p.vy || 0) } : null,
        iceKids: (this.iceKids || []).map((k) => ({ x: Math.round(k.x), y: Math.round(k.y), state: k.state,
          girl: !!k.girl,
          fallT: Number((k.fallT || 0).toFixed(2)), attackCd: Number((k.attackCd || 0).toFixed(2)),
          yardT: Number((k.yardT || 0).toFixed(1)),
          anchorX: Math.round(k.anchorX || 0), anchorY: Math.round(k.anchorY || 0),
          anchorDist: Math.round(Math.hypot(k.x - (k.anchorX || 0), k.y - (k.anchorY || 0))),
          onIce: onIceField(k.x, k.y) })),
        secretFound: !!this.secretFound, secretStar: { ...SECRET_STAR },
        dogsDir: (this.dogs || []).map((d) => ({ name: d.name, dir: d.dir })),
        // v2.0.23 QA: pen gates are real passages (open) / walls (shut)
        pens: PEN_GATES.map((g, i) => ({ name: (this.dogs && this.dogs[i]) ? this.dogs[i].name : '',
          open: g.open, cx: g.cx, bottom: g.pen.y + g.pen.h, board: { ...g.board },
          gateFree: free(g.cx, g.pen.y + g.pen.h - 6, 15),
          insideFree: free(g.cx, g.pen.y + 80, 15),
          fenceBlockedWest: !free(g.pen.x + 40, g.pen.y + g.pen.h - 6, 15),
          fenceBlockedEast: !free(g.pen.x + g.pen.w - 40, g.pen.y + g.pen.h - 6, 15),
          playerInPen: this.p ? penAt(this.p.x, this.p.y) === g.pen : false })),
        // v2.0.22 QA: steering state + sign obstacle
        mushroomSign: { ...MUSHROOM_SIGN }, mushroomSignSolid: { ...MUSHROOM_SIGN_SOLID },
        mushroomSignBoard: { ...MUSHROOM_SIGN_BOARD },
        signTopBlocked: !free(MUSHROOM_SIGN.x, MUSHROOM_SIGN.y - 40, 15),
        signBehindBlocked: !free(MUSHROOM_SIGN.x, MUSHROOM_SIGN.y - 66, 15),
        // v2.0.60 QA: patch respawns right of the board, never above
        // it; every spot is standable ground for Nathaniel (r 15)
        mushroomSpots: MUSHROOM_SPOTS.map((s) => ({ x: s.x, y: s.y,
          rightOfBoard: s.x > MUSHROOM_SIGN_BOARD.x + MUSHROOM_SIGN_BOARD.w,
          aboveBoard: s.x >= MUSHROOM_SIGN_BOARD.x &&
            s.x <= MUSHROOM_SIGN_BOARD.x + MUSHROOM_SIGN_BOARD.w &&
            s.y < MUSHROOM_SIGN_BOARD.y,
          spotFree: free(s.x, s.y, 15) })),
        dogs22: (this.dogs || []).map((d) => ({ name: d.name, state: d.state, dir: d.dir,
          x: Math.round(d.x), y: Math.round(d.y),
          ang: Number((d.ang || 0).toFixed(3)), curSp: Math.round(d.curSp || 0),
          pathPts: d.path ? d.path.length : 0, stuckN: d.stuckN || 0 })),
        boars22: (this.boars || []).map((b) => ({ alive: b.alive, dir: b.dir,
          x: Math.round(b.x), y: Math.round(b.y),
          ang: Number((b.ang || 0).toFixed(3)), fleeAng: Number((b.fleeAng || 0).toFixed(3)),
          curSp: Math.round(b.curSp || 0), fleeT: Number((b.fleeT || 0).toFixed(2)),
          snowScareT: Number((b.snowScareT || 0).toFixed(2)),
          snowReturnT: Number((b.snowReturnT || 0).toFixed(2)) })),
        // v2.0.25 QA: playground, gate panel, forts, tables, snowballs, traps
        play: { ...PLAY }, sledStart: { ...SLED_START }, sledCd: Number((this.sledCd || 0).toFixed(1)),
        // v2.0.43 QA: no sled waits on the hill (flags only, hilltop
        // open), the ride needs his attached yard sled, return spot
        // clear. Rink lamps: small base point only (see sledQuest).
        sledSolid: null, hillSledDrawn: false, rideNeedsAttachedSled: true,
        sledReturn: { ...SLED_RETURN },
        sledCentreBlocked: !free(SLED_START.x, SLED_START.y, 15, true),
        sledReturnFree: free(SLED_RETURN.x, SLED_RETURN.y, 15, true),
        nearSled: this.p ? this.nearSled() : false,
        inPlayground: this.p ? inPlayground(this.p.x, this.p.y) : false,
        playGapFree: free(600, -270, 15), playGapFenceBlocked: !free(600, -420, 15),
        roadGapFree: free(170, 14, 15), roadGateFree: free(170, -30, 15),
        northFenceBlocked: !free(600, 14, 15),
        gatePanel: { x: GATE.x1 + 6, y: GATE.y + 13, flat: true, side: 'east-yard' },
        gatePassageFree: free(GATE.cx, GATE.y, 15),
        forts: FORTS.map((f) => ({ x: f.x, y: f.y, w: f.w, h: f.h, hp: f.hp,
          fallT: Number((f.fallT || 0).toFixed(2)), rubble: f.hp <= 0, rubbleShadow: false, rubbleGroundLayer: true })), // v2.0.27 pile = floor
        fortSolid: !free(FORTS[0].x + FORTS[0].w / 2, FORTS[0].y + FORTS[0].h / 2, 15),
        // v2.7.61 QA: sled-entrance pines foreground, fort style
        playPines: PLAY_PINES.map((pn) => ({ x: pn.x, y: pn.y })),
        playPinesForeground: true, fortStyle: 'standing-varied-no-ovals-v2.7.63', // v2.7.63 no oval eggs under walls
        fortGroundOvals: false, // v2.7.63 shadow/mound/foot ovals all gone
        fortSizes: FORTS.map((f) => f.w + 'x' + f.h + 'r' + f.rise),
        // v2.7.63: playground crate by the east wall moved clear —
        // no prop overlaps any fort footprint any more
        playProps: PROPS.filter((pr) => pr.play).map((pr) => ({ kind: pr.kind, x: pr.x, y: pr.y, r: pr.r })),
        playPropFortOverlaps: PROPS.filter((pr) => pr.play).reduce((n, pr) =>
          n + FORTS.filter((f) => pr.x + pr.r > f.x && pr.x - pr.r < f.x + f.w &&
            pr.y + pr.r > f.y && pr.y - pr.r < f.y + f.h).length, 0),
        sledKidKnockdowns: this.sledKidKnockdowns || 0,
        tables: YARD_TABLES.map((tb) => ({ ...tb })), benches: YARD_BENCHES.map((bn) => ({ ...bn })),
        tableSolidForDog: !free(YARD_TABLES[0].x, YARD_TABLES[0].y, 15),
        tableWalkOver: free(YARD_TABLES[0].x, YARD_TABLES[0].y, 15, true),
        onFurniture: !!(this.p && this.p.onFurniture),
        playKids: (this.playKids || []).map((k) => ({ x: Math.round(k.x), y: Math.round(k.y),
          state: k.state, giveUpT: Number((k.giveUpT || 0).toFixed(1)) })),
        iceKids25: (this.iceKids || []).map((k) => ({ x: Math.round(k.x), y: Math.round(k.y),
          state: k.state, giveUpT: Number((k.giveUpT || 0).toFixed(1)),
          inStall: STALLS.some((s) => k.x > s.x && k.x < s.x + s.w && k.y > s.y && k.y < s.y + s.h) })),
        snowHeld: !!this.snowHeld, snowballs: (this.snowballs || []).length,
        // v2.0.26 QA: scoop blocked on rink/pool ice, throw kept;
        // road centreline walkable end to end through both gates,
        // and the NW fence corner is a wall again (road bent away).
        snowball: this.snowballState ? this.snowballState() : null,
        roadPath: ROAD_PATH.map((pt) => ({ x: pt.x, y: pt.y, free: free(pt.x, pt.y, 15, true) })),
        roadGateCx: ROAD_GAP.cx,
        // v2.0.27 QA: unified gravel + prints + snowfall
        gravel: { diagonal: 460, bend: 210, drivewayEach: 240, scatter: 'hash', stripes: false },
        prints: (this.prints || []).length,
        bootPrints: (this.prints || []).filter((f) => f.kind === 'boot').length,
        pawPrints: (this.prints || []).filter((f) => f.kind === 'paw').length,
        flakes: (this.flakes || []).length,
        hoofPrints: (this.prints || []).filter((f) => f.kind === 'hoof').length,
        ciociSnow: { hits: this.ciociSnowHits || 0, throws: this.ciociSnowThrows || 0,
          knockedDown: this.ciociSnowBack || 0, energyLoss: 0 },
        // v2.0.28 QA: Cioci route/voices + boar sled quest
        cioci28: this.cioci ? { phase: this.cioci.phase, lastVoice: this.cioci.lastVoice || null,
          line: this.cioci.line, coldLine: this.cioci.coldLine, boarLine: this.cioci.boarLine || null,
          fledBoars: !!this.cioci.fledBoars, usedRoadGap: !!this.cioci.usedRoadGap,
          minBoarDist: Math.round(this.cioci.minBoarDist || 9999),
          route: this.cioci.routeLog || [], inBoarZone: this._inBoarZone(this.cioci.x, this.cioci.y),
          onIce: onIceField(this.cioci.x, this.cioci.y) } : null,
        ciociLineVoices: CIOCI_LINES.map((l) => l.voice),
        ciociColdVoices: CIOCI_COLD_LINES.map((l) => l.voice),
        ciociBoarVoices: CIOCI_BOAR_LINES.map((l) => l.voice), // v2.7.52
        // v2.0.32 QA: Grok voice pack v2.3 outdoors; return watchdog
        cioci32: { outdoorVoice: CIOCI_OUTDOOR_VOICE,
          returnT: this.cioci ? Number((this.cioci.returnT || 0).toFixed(1)) : null,
          stuckN: this.cioci ? (this.cioci.stuckN || 0) : null,
          recovered: this.cioci ? !!this.cioci.recovered : null,
          pathLen: this.cioci && this.cioci.path ? this.cioci.path.length : 0 },
        sledQuest: this.sledQuestState ? this.sledQuestState() : null,
        leaderboard: this.leaderboardState ? this.leaderboardState() : null, // v2.7.51
        kamils: this.kamilState ? this.kamilState() : null, // v2.0.43
        hudThrowLabel: false,
        nwCornerFenceBlocked: !free(70, 14, 15) && !free(14, 70, 15),
        snowHits: this.snowHits || 0,
        traps: (this.traps || []).map((tr) => ({ x: Math.round(tr.x), y: Math.round(tr.y),
          shut: !!tr.shut, flying: tr.flyT > 0 })),
        trapsCarried: this.trapsCarried, trapsInBarn: this.trapsInBarn,
        trapsTotal: this.trapsInBarn + this.trapsCarried + (this.traps || []).length,
        trapsReused: this.trapsReused || 0,
        audiRings: { orientation: 'vertical', x: SOLIDS[1].x + 13.5, headlightX: SOLIDS[1].x + 4 },
        // v2.0.29 QA: spatial sound, boar-on-side, sled, coop + eggs
        spatial: {
          last: this.lastSpatialSound || null,
          atHousePlayKid: this.p ? (() => { const px = this.p.x, py = this.p.y;
            this.p.x = SPAWN.x; this.p.y = SPAWN.y;
            const r = this.spatialAt(432, -198); this.p.x = px; this.p.y = py; return r; })() : null,
          samples: [100, 300, 500, 680, 1050].map((d) => {
            const px = this.p ? this.p.x : 0, py = this.p ? this.p.y : 0;
            if (this.p) { this.p.x = 0; this.p.y = 0; }
            const r = this.spatialAt(d, 0);
            if (this.p) { this.p.x = px; this.p.y = py; }
            return { d, vol: r.vol, cutoff: r.cutoff, audible: r.audible };
          }),
        },
        boars29: (this.boars || []).map((b) => ({ id: b.id, alive: b.alive, down: !!b.down,
          questDown: !!b.questDown, loaded: !!b.loaded,
          downT: b.downT === Infinity ? 'inf' : Number((b.downT || 0).toFixed(1)),
          pose: b.down || b.loaded ? 'side' : 'standing',
          downRot: b.downPose ? Number(b.downPose.rot.toFixed(2)) : null,
          downFlip: b.downPose ? !!b.downPose.flip : null,
          downVariant: b.downPose ? b.downPose.variant : 0,
          x: Math.round(b.x), y: Math.round(b.y) })),
        coop29: this.eggState ? this.eggState() : null,
        insideCoop: this.p ? this.insideCoop() : false,
        stallHeads: STALLS.map((s) => ({ id: s.id, vendorHeadTop: s.y - 19.5,
          awningEdgeBottom: s.y - 13.4, faceY: s.y - 3,
          headClear: (s.y - 13.4) < (s.y - 3) })) };
    }
    exit() {
      // v2.0.28: dragging the boar in through the door starts the
      // hallway scene in game.js instead of the plain exit.
      if (this.yardSled && this.yardSled.state === 'loaded' && this.onBoarSledHome) {
        this.active = false;
        this.onBoarSledHome();
        return;
      }
      // v2.0.43: going indoors unhitches an empty attached sled
      // right where it stands outside — it stays there, remembered,
      // instead of snapping after Nathaniel when he comes back out.
      // A parked boar sled likewise stays put with its boar.
      if (this.yardSled && this.yardSled.state === 'carried') {
        this.yardSled.state = 'yard';
        this.yardSled.vx = 0; this.yardSled.vy = 0; this.yardSled.trail = [];
      }
      // v2.7.66: same for the candy machine — it stays placed
      // outside exactly where Nathaniel unhitched it.
      if (this.machine && this.machine.state === 'carried') {
        this.machine.state = 'placed';
        this.machine.vx = 0; this.machine.vy = 0; this.machine.trail = [];
      }
      this.active = false;
      if (this.onExit) this.onExit();
    }

    // ---------- tiny Web Audio SFX ----------
    // v2.0.29 SPATIAL SOUND, like the rooms indoors: full volume up
    // close, then quieter AND muffled (lowpass closing down, the way
    // a voice sounds through a wall) as the source gets further, and
    // complete silence beyond range. The playground snowball fight is
    // ~1050 px from the house door, so under the house it is not
    // heard at all; it grows in as Nathaniel walks toward the field.
    // Same rule for rink crashes, dog barks (they carry a bit
    // further), trap snaps, boar squeals and Cioci's voice. Stall and
    // mushroom sounds only ever fire with Nathaniel standing there.
    spatialAt(x, y, maxDist) {
      const max = maxDist || 680, full = 150;
      const dist = this.p ? Math.hypot(x - this.p.x, y - this.p.y) : 0;
      let vol;
      if (dist <= full) vol = 1;
      else if (dist >= max) vol = 0;
      else { const t = (dist - full) / (max - full); vol = (1 - t) * (1 - t) * (1 + 0.6 * t); }
      const cutoff = Math.round(16000 * Math.pow(420 / 16000, Math.pow(1 - vol, 1.15)));
      return { dist: Math.round(dist), vol: Number(vol.toFixed(3)), cutoff, audible: vol > 0.004, maxDist: max };
    }
    _ctx() { try { return this.audio.ctx || this.audio.audioCtx || (this._ac = this._ac || new (global.AudioContext || global.webkitAudioContext)()); } catch (e) { return null; } }
    _tone(type, f0, f1, dur, vol, src) {
      const at = src || this.p || { x: 0, y: 0 };
      const sp = this.spatialAt(at.x, at.y, at.maxDist);
      this.lastSpatialSound = { ...sp, x: Math.round(at.x), y: Math.round(at.y),
        px: this.p ? Math.round(this.p.x) : null, py: this.p ? Math.round(this.p.y) : null };
      if (!sp.audible || (this.audio && this.audio.muted)) return false;
      if (this.audio && this.audio.gameSoundsOn === false) return false; // v2.7.79 menu = music only
      const ac = this._ctx(); if (!ac) return false;
      try {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
        g.gain.setValueAtTime(Math.max(0.0002, vol * sp.vol), t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = sp.cutoff; lp.Q.value = 0.4;
        o.connect(g); g.connect(lp);
        lp.connect((this.audio && this.audio.masterGain) || ac.destination);
        o.start(t); o.stop(t + dur + 0.02);
        return true;
      } catch (e) { return false; }
    }
    _snap(src) { this._tone('square', 1800, 120, 0.12, 0.25, src); this._tone('triangle', 900, 60, 0.25, 0.2, src); }
    _clank(src) { this._tone('square', 700, 500, 0.08, 0.12, src); }
    _whoosh(src) { this._tone('sawtooth', 500, 90, 0.18, 0.09, src); }
    // v2.0.18: glassy ice scrape — high sine gliss + a soft crackle tone
    _iceSound(src) { this._tone('sine', 2400, 900, 0.45, 0.07, src); this._tone('triangle', 3400, 1600, 0.3, 0.045, src); }
    _snip(src) { this._tone('square', 2600, 500, 0.09, 0.14, src); this._tone('triangle', 1500, 300, 0.16, 0.1, src); } // v2.0.14: fabric cut
    _snowPoof(src) { this._tone('sine', 900, 140, 0.28, 0.22, src); this._tone('triangle', 1500, 300, 0.2, 0.12, src); } // v2.0.19: snow bursting apart
    _squeal(src) { this._tone('sawtooth', 900, 1500, 0.22, 0.1, src); }
    _cluck(h) { // v2.0.29 hen protest, spatial like everything else
      this._tone('square', 880, 420, 0.09, 0.07, h);
      this._tone('triangle', 1240, 620, 0.07, 0.05, h);
    }
    _eggPop(e) { this._tone('sine', e && e.golden ? 1560 : 1180, 760, 0.14, 0.14, e); }
    // v2.0.10: Kajtek & Shrek bark like dogs (noise + formants in audio.js),
    // Kajtek higher, Shrek deeper, quieter the further Nathaniel stands.
    // v2.0.29: no more 0.35 volume floor — a dog barking out on the
    // field is silent at the house, muffled halfway, full up close.
    _dogPitch(dg) { return dg && dg.name === 'Kajtek' ? 1.28 : 0.82; }
    _bark(dg) {
      const sp = this.spatialAt(dg ? dg.x : 0, dg ? dg.y : 0, 900); // barks carry further
      this.lastSpatialSound = { ...sp, kind: 'bark', x: dg ? Math.round(dg.x) : null, y: dg ? Math.round(dg.y) : null };
      if (sp.vol <= 0.02) return;
      // v2.0.12: growl "wrr" first, then the barks (bubble says "wrr!")
      if (this.audio.sfxDogBark) this.audio.sfxDogBark({ pitch: this._dogPitch(dg),
        volume: Math.max(0.05, sp.vol), count: 2, growl: true, cutoff: sp.cutoff });
    }
    // v2.0.16: dog facing with hysteresis. Walking slowly past a pen used
    // to flip Kajtek/Shrek right-up-right-up every frame (the diagonal
    // boundary in dirFrom). Now a new direction must be clearly dominant
    // (outside a diagonal dead zone) AND stay the candidate for 0.45 s
    // before the sprite turns — the dog waits until Nathaniel has really
    // moved on, then turns once.
    _dogFace(dg, dx, dy, dt) {
      const cand = global.Animals.dirFrom(dx, dy, dg.dir);
      if (cand === dg.dir) { dg.dirPend = null; dg.dirPendT = 0; return; }
      const horiz = cand === 'left' || cand === 'right';
      const dominant = horiz ? Math.abs(dx) > Math.abs(dy) * 1.35
                             : Math.abs(dy) > Math.abs(dx) * 1.35;
      if (!dominant) { dg.dirPend = null; dg.dirPendT = 0; return; }
      if (dg.dirPend !== cand) { dg.dirPend = cand; dg.dirPendT = 0; return; }
      dg.dirPendT += dt;
      if (dg.dirPendT >= 0.45) { dg.dir = cand; dg.dirPend = null; dg.dirPendT = 0; }
    }
    _happyBark(dg) {
      // v2.0.11: full volume — the petted dog must be clearly heard
      // v2.0.12: sfxDogHappy now starts with the "wrr" growl
      if (this.audio.sfxDogHappy) this.audio.sfxDogHappy({ pitch: this._dogPitch(dg), volume: 1, delay: 0.55 });
    }

    // v2.0.31: knocked down means DOWN — he topples, lies still
    // for a beat with no steering and no actions, then gets up
    // (still no steering), and only then control returns. A short
    // grace after getting up stops chain knock-downs. No more
    // sliding sideways with walking legs.
    _isPlayerDown() {
      return !!(this.p && (this.p.fallT > 0 || this.p.getupT > 0));
    }
    _knockPlayerFlat(vx, vy) {
      const p = this.p;
      if (!p || this._isPlayerDown() || p.fallGraceT > 0 || this.fleeing) return false;
      p.fallT = 1.05;   // lying still
      p.getupT = 0;     // then 0.45 s getting up (update)
      p.fallSide = vx >= 0 ? 1 : -1;
      const ksp = Math.hypot(vx, vy), kcap = ksp > 150 ? 150 / ksp : 1;
      p.vx = vx * kcap; p.vy = vy * kcap; // short topple slide, killed fast in update
      p.hop = 0;
      this.swing = 0;
      this.scoopT = 0;
      return true;
    }
    // v2.0.20: Nathaniel falls on the ice — about 8% energy per fall,
    // and at 30% or below he packs up and runs home, exactly like the
    // boar-hit rule. One charge per fall (fallT guards re-entry).
    _fallPlayer(vx, vy) {
      const p = this.p;
      if (!this._knockPlayerFlat(vx, vy)) return false;
      // v2.0.21: hot cocoa warmth halves the fall cost (8% -> 4%)
      const cost = this.warmT > 0 ? 4 : 8;
      this.energy = Math.max(0, this.energy - cost);
      this.float(p.x, p.y - 42, '-' + cost + '% ⚡' + (cost === 4 ? '🧣' : ''), '#ff8a8a');
      this.stars(p.x, p.y + 8, '#dff6ff', 12);
      this._iceSound();
      this.say('Ouch, that hurt! 🧊');
      // v2.0.31: even on low energy he lies, gets up, THEN runs home
      if (this.energy <= 30) this.fleePending = true;
      return true;
    }
    // v2.0.44: a rink kid who ends up OFF the rink stays where it
    // happened. He mills around the incident spot (anchor, ~95 px
    // radius) and throws snow at Nathaniel from there — he does NOT
    // wander the whole yard, does NOT head straight back after
    // getting even, and never queues at the rink entrance. Only
    // after a long snow-play stay does he drift back, staggered so
    // no two kids funnel through the gate together.
    _kidLocalPoint(k) {
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2, rr = 34 + Math.random() * 62;
        const gx = k.anchorX + Math.cos(a) * rr, gy = k.anchorY + Math.sin(a) * rr * 0.82;
        if (!free(gx, gy, k.r)) continue;
        if (onIceField(gx, gy)) continue; // snow play stays off the ice
        if (Math.hypot(gx - POOL.x, gy - POOL.y) < 118) continue;
        let bad = false;
        for (const rc of [SOLIDS[0], SOLIDS[2], SOLIDS[3], BARN, SHED, COOP, PORCH]) {
          if (gx > rc.x - 20 && gx < rc.x + rc.w + 20 && gy > rc.y - 20 && gy < rc.y + rc.h + 20) { bad = true; break; }
        }
        if (bad) continue;
        return { x: gx, y: gy };
      }
      return { x: k.anchorX, y: k.anchorY };
    }
    _kidToYard(k, secs) {
      // anchor = where the incident happened (set by the caller for
      // falls; here for a payback bump it is simply where he stands)
      if (k.afterFall !== 'yard' || k.anchorX == null) { k.anchorX = k.x; k.anchorY = k.y; }
      k.state = 'yard'; k.yardT = secs || 45; k.goalT = 0;
      k.giveUpT = 0; k.afterFall = null; k.attackCd = 0;
      const pt = this._kidLocalPoint(k); k.tx = pt.x; k.ty = pt.y;
      this.float(k.x, k.y - 42, '⛄', '#dff2ff');
    }
    // v2.0.20: kids skate loops on the ice field. Crash into one and it
    // bounces off, falls, gets up angry and charges Nathaniel; a landed
    // charge ON THE ICE knocks Nathaniel down too (see _fallPlayer).
    // v2.0.43: off the rink a kid collision never knocks him down —
    // the kid bumps him (payback), then wanders the yard throwing
    // snowballs back and forth before returning to the rink.
    // Nobody wedges: bodies are pushed apart, fallen kids slide.
    _updateIceKids(dt) {
      const p = this.p;
      for (const k of this.iceKids || []) {
        if (k.sledHitCd > 0) k.sledHitCd -= dt; // v2.7.61
        if (k.candy && k.state !== 'fallen') { this._updateCandyKid(k, dt); continue; } // v2.7.66 customer
        if (k.attackCd > 0) k.attackCd -= dt;
        if (k.giveUpT > 0) k.giveUpT -= dt; // v2.0.25: whacked/snowballed kids stay given up
        k.walk += dt * 9;
        if (k.state === 'fallen') {
          k.fallT -= dt;
          const fr = Math.exp(-1.8 * dt);
          k.vx *= fr; k.vy *= fr;
          // v2.0.25: the slide respects solids — no sliding through
          // a stall or fence while fallen either.
          if (free(k.x + k.vx * dt, k.y + k.vy * dt, k.r)) { k.x += k.vx * dt; k.y += k.vy * dt; }
          else { k.vx *= 0.3; k.vy *= 0.3; }
          if (k.fallT <= 0) {
            if (k.afterFall === 'yard') { // v2.0.43 snow play: up, into the yard, throws back
              this._kidToYard(k, 45); k.throwT = Math.min(k.throwT || 1, 0.8);
            } else if (k.giveUpT > 0) { k.state = 'skate'; this.float(k.x, k.y - 40, '😵', '#dff2ff'); }
            else { k.state = 'attack'; this.float(k.x, k.y - 40, '😤', '#ffb3b3'); }
          }
          continue;
        }
        if (k.state === 'yard') { // v2.0.44 mill around the incident spot, throw snow, stay put
          k.yardT -= dt;
          if (k.yardT <= 0) {
            // staggered return: if another kid is already funnelling
            // back through the gate, keep milling here a while longer
            // instead of forming a queue at the entrance.
            const returning = (this.iceKids || []).some((o) => o !== k &&
              o.state === 'skate' && !onIceField(o.x, o.y) && o.y > -560);
            if (returning) k.yardT = 7 + Math.random() * 6;
            else { k.state = 'skate'; continue; }
          }
          k.goalT -= dt;
          if (k.goalT <= 0 || Math.hypot(k.tx - k.x, k.ty - k.y) < 20) {
            const pt = this._kidLocalPoint(k); k.tx = pt.x; k.ty = pt.y;
            k.goalT = 3.2 + Math.random() * 2.6;
          }
          steer(k, Math.atan2(k.ty - k.y, k.tx - k.x), 74, dt, k.r,
            (x, y, r) => free(x, y, r), { turn: 2.7, accel: 520, look: 78 });
          k.facing = k.ang;
          // snow play from this spot: throw at Nathaniel when he is
          // in range (splat slows him, never knocks him down here)
          k.throwT -= dt;
          const dpk = Math.hypot(p.x - k.x, p.y - k.y);
          if (k.throwT <= 0 && !this.fleeing && p.fallT <= 0 && dpk < 370 && dpk > 55 &&
              !onIceField(k.x, k.y)) {
            k.throwT = 2.7 + Math.random() * 1.7;
            k.facing = Math.atan2(p.y - k.y, p.x - k.x); k.ang = k.facing;
            const before = this.snowballs.length;
            this._throwSnowball(k.x, k.y - 14,
              p.x + (p.vx || 0) * 0.22 + (Math.random() - 0.5) * 24,
              p.y - 10 + (p.vy || 0) * 0.22 + (Math.random() - 0.5) * 18, 'kid');
            if (this.snowballs.length > before) this.snowballs[this.snowballs.length - 1].thrower = k;
            this.float(k.x, k.y - 42, '❄️', '#dff2ff');
          } else if (k.throwT <= 0) k.throwT = 0.7;
          continue;
        }
        if (k.state === 'attack' && !this.fleeing) {
          const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy) || 1;
          if (d > 430 || p.fallT > 0 || k.giveUpT > 0) {
            // v2.0.44: chase ends OFF the rink -> stay right here,
            // mill around this spot and throw snow; on the ice he
            // simply goes back to his skating loop.
            if (!onIceField(k.x, k.y) && k.giveUpT <= 0) {
              k.anchorX = k.x; k.anchorY = k.y; k.afterFall = null;
              this._kidToYard(k, 45); k.throwT = Math.min(k.throwT || 1, 1.2);
            } else k.state = 'skate';
            continue;
          } else {
            // v2.0.25: the chase uses the same steering as the dogs —
            // whiskers arc the kid around stalls, parents, fences
            // (through the gate gap, never through the fence) and
            // yard tables instead of skating over/through them.
            const sp = onIceField(k.x, k.y) ? 168 : 126;
            steer(k, Math.atan2(dy, dx), sp, dt, k.r, (x, y, r) => free(x, y, r),
              { turn: 2.9, accel: 620, look: 86 });
            k.facing = k.ang;
            if (d < 30 && k.attackCd <= 0 && !this._isPlayerDown() && p.fallGraceT <= 0) {
              k.attackCd = 2.6;
              k.vx = -(dx / d) * 130; k.vy = -(dy / d) * 130; // kid bounces back
              if (free(k.x + k.vx * dt * 4, k.y + k.vy * dt * 4, k.r)) {
                k.x += k.vx * dt * 4; k.y += k.vy * dt * 4;
              }
              k.curSp = 0;
              if (onIceField(p.x, p.y)) {
                // on the rink the payback charge still fells him
                this._fallPlayer((dx / d) * 230 + p.vx * 0.3, (dy / d) * 230 + p.vy * 0.3);
              } else {
                // v2.0.43: off the rink NO knockdown — a bump, snow
                // poof, he stumbles but stays on his feet.
                p.vx += (dx / d) * 150; p.vy += (dy / d) * 150;
                this.stars(p.x, p.y + 6, '#ffffff', 10);
                this.float(p.x, p.y - 44, '💢', '#ffb3b3');
                this.say('Hey! No fair! 😤❄️');
                this._snowPoof();
              }
              // v2.0.44: payback done — he STAYS here milling
              // around this spot throwing snow, no straight return.
              k.anchorX = k.x; k.anchorY = k.y; k.afterFall = null;
              this._kidToYard(k, 45); k.throwT = Math.min(k.throwT || 1, 1.4);
            }
            continue;
          }
        }
        // v2.0.25: a kid who chased Nathaniel off the rink skates
        // back properly — through the gate gap, around the stalls —
        // instead of beelining through the fence to its loop.
        if (!onIceField(k.x, k.y) && k.y > -560) {
          // v2.0.44: each kid returns through his own lane of the
          // gate (offset by his loop centre), staggered by the yard
          // timer — nobody queues at the entrance waiting.
          const lane = GATE.cx + Math.max(-26, Math.min(26, (k.cx - 1050) / 9));
          let tx2 = 1050, ty2 = -350;
          if (k.x < 600 && k.y < -30) { tx2 = 665; ty2 = -270; }     // playground: out the west gap
          else if (k.y > GATE.y - 6) { tx2 = lane; ty2 = -86; }        // south of fence: aim at the gate
          else if (k.y > -120 && (k.x < 840 || k.x > 1240)) { tx2 = lane; ty2 = -150; } // stall row: funnel to the path
          steer(k, Math.atan2(ty2 - k.y, tx2 - k.x), 138, dt, k.r, (x, y, r) => free(x, y, r),
            { turn: 2.7, accel: 560, look: 80 });
          k.facing = k.ang;
          continue;
        }
        // skating loop (ellipse), easing back onto it after a chase
        k.phase += dt * k.speed * k.dir;
        const tx = k.cx + Math.cos(k.phase) * k.rx;
        const ty = k.cy + Math.sin(k.phase) * k.ry;
        const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy);
        const sp = Math.min(150, 40 + d * 1.6);
        if (d > 2) {
          k.vx = (dx / d) * sp; k.vy = (dy / d) * sp;
          k.x += k.vx * dt; k.y += k.vy * dt;
          k.facing = Math.atan2(k.vy, k.vx);
        }
        if (Math.random() < dt * 10) this.iceTrails.push({ x: k.x, y: k.y + 12, ang: k.facing, life: 1.8 });
      }
      // Nathaniel crashes into a kid: kid bounces off and falls; a fast
      // crash puts Nathaniel down as well. Separation always applied.
      if (!this.fleeing) {
        for (const k of this.iceKids || []) {
          let dx = k.x - p.x, dy = k.y - p.y, d = Math.hypot(dx, dy);
          if (d >= 29) continue;
          if (d < 0.01) { dx = 1; dy = 0.3; d = Math.hypot(dx, dy); }
          const nx = dx / d, ny = dy / d;
          const relVx = p.vx - k.vx, relVy = p.vy - k.vy;
          const impact = relVx * nx + relVy * ny;
          const push = (29 - d) / 2 + 0.5;
          if (free(k.x + nx * push, k.y + ny * push, k.r)) { k.x += nx * push; k.y += ny * push; } // v2.0.25: never shoved into a stall/fence
          move(p, -nx * push, -ny * push, p.r, true);
          // Only a crash Nathaniel drives into fells the kid — a kid
          // skating past a standing Nathaniel just gets pushed aside,
          // otherwise they would chain-knock him down on their loops.
          const playerImpact = p.vx * nx + p.vy * ny;
          if (k.state !== 'fallen' && impact > 55 && playerImpact > 45) {
            k.state = 'fallen';
            k.fallT = 1.15;
            // v2.0.44: crashed into OFF the rink -> gets up here,
            // mills around the spot and throws snow (no chase home)
            if (!onIceField(k.x, k.y)) {
              k.afterFall = 'yard'; k.giveUpT = 0;
              k.anchorX = k.x; k.anchorY = k.y; k.throwT = 1.0;
            }
            k.vx = nx * (150 + impact * 0.8);
            k.vy = ny * (150 + impact * 0.8);
            this.float(k.x, k.y - 40, '💫', '#dff6ff');
            this.stars(k.x, k.y + 6, '#ffffff', 10);
            this._iceSound(k);
            if (impact > 150 && onIceField(p.x, p.y)) {
              this._fallPlayer(-nx * 160 + p.vx * 0.25, -ny * 160 + p.vy * 0.25);
            } else { // v2.0.43 off the rink a kid crash never fells him
              p.vx *= 0.35; p.vy *= 0.35; // Nathaniel bounces off, stays up
            }
          }
        }
      }
    }

    // v2.0.25: playground kids — run between the snow forts (steering
    // around forts/props/figures), scoop and throw snowballs at each
    // other, and at Nathaniel when he joins the battlefield. A sword
    // whack or a snowball in the face fells them and they give up
    // throwing for a while.
    _updatePlayKids(dt) {
      const p = this.p;
      for (const k of this.playKids || []) {
        if (k.candy && k.state !== 'fallen') { this._updateCandyKid(k, dt); continue; } // v2.7.66 customer
        if (k.attackCd > 0) k.attackCd -= dt;
        if (k.giveUpT > 0) k.giveUpT -= dt;
        k.walk += dt * 9;
        if (k.state === 'fallen') {
          k.fallT -= dt;
          const fr = Math.exp(-2.2 * dt);
          k.vx *= fr; k.vy *= fr;
          if (free(k.x + k.vx * dt, k.y + k.vy * dt, k.r)) { k.x += k.vx * dt; k.y += k.vy * dt; }
          else { k.vx *= 0.3; k.vy *= 0.3; }
          if (k.fallT <= 0) { k.state = 'wander'; k.goalT = 0; }
          continue;
        }
        k.goalT -= dt;
        if (k.goalT <= 0 || Math.hypot(k.tx - k.x, k.ty - k.y) < 20) {
          for (let i = 0; i < 10; i++) {
            const gx = 110 + Math.random() * 410, gy = -470 + Math.random() * 360;
            if (free(gx, gy, k.r) && Math.hypot(gx - k.x, gy - k.y) > 110) { k.tx = gx; k.ty = gy; break; }
          }
          k.goalT = 3.5 + Math.random() * 3;
        }
        const dx = k.tx - k.x, dy = k.ty - k.y, d = Math.hypot(dx, dy) || 1;
        steer(k, Math.atan2(dy, dx), Math.min(118, 36 + d * 1.2), dt, k.r,
          (x, y, r) => free(x, y, r), { turn: 2.8, accel: 560, look: 76 });
        k.facing = k.ang;
        // snowball throwing
        k.throwT -= dt;
        if (k.throwT <= 0 && k.giveUpT <= 0 && !this.fleeing) {
          k.throwT = 2.6 + Math.random() * 2.6;
          const pInPlay = inPlayground(p.x, p.y) && p.fallT <= 0;
          const dp = Math.hypot(p.x - k.x, p.y - k.y);
          let target = null;
          if (pInPlay && dp < 390 && Math.random() < 0.55) target = p;
          else {
            let bd = 430;
            for (const o of this.playKids) {
              if (o === k || o.state === 'fallen') continue;
              const dd = Math.hypot(o.x - k.x, o.y - k.y);
              if (dd < bd && dd > 70) { bd = dd; target = o; }
            }
          }
          if (target) {
            k.facing = Math.atan2(target.y - k.y, target.x - k.x);
            k.ang = k.facing;
            const lead = target === p ? 0.22 : 0.3;
            const before = this.snowballs.length;
            this._throwSnowball(k.x, k.y - 14,
              target.x + (target.vx || 0) * lead + (Math.random() - 0.5) * 26,
              target.y - 10 + (target.vy || 0) * lead + (Math.random() - 0.5) * 20, 'kid');
            if (this.snowballs.length > before) this.snowballs[this.snowballs.length - 1].thrower = k;
            this.float(k.x, k.y - 42, '❄️', '#dff2ff');
          }
        }
      }
      // gentle separation so they never stack inside each other / Nathaniel
      const all = (this.playKids || []).concat([p]);
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j];
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= 27 || a.state === 'fallen' || b.state === 'fallen') continue;
        if (d < 0.01) { dx = 1; dy = 0.3; d = Math.hypot(dx, dy); }
        const push = (27 - d) / 2 + 0.4, nx = dx / d, ny = dy / d;
        if (b !== p && free(b.x + nx * push, b.y + ny * push, 13)) { b.x += nx * push; b.y += ny * push; }
        if (a !== p && free(a.x - nx * push, a.y - ny * push, 13)) { a.x -= nx * push; a.y -= ny * push; }
        if (b === p) move(p, nx * push * 0.5, ny * push * 0.5, p.r, true);
        if (a === p) move(p, -nx * push * 0.5, -ny * push * 0.5, p.r, true);
      }
    }

    // v2.0.22: a released dog roams the yard, patrols up to the forest
    // road and chases + bites boars (two bites finish one; the boar
    // flees the dog, never Nathaniel, while a dog is on it). Movement
    // is steer() with heading/speed inertia along an A* route
    // (findPath + pure pursuit): the dog arcs around trees, pens, the
    // Audi, pool, barn and snowmen instead of running straight at the
    // goal and grinding along whatever is in the way. No teleporting
    // out of wedges — a stuck dog just replans and tries the other side.
    _updateFreeDog(dg, dt) {
      const p = this.p;
      if (dg.biteCd > 0) dg.biteCd -= dt;
      const dogFree = (x, y, r) => y >= 44 && free(x, y, r); // yard + forest road, never the field
      const stepTo = (tx, ty, sp, turn, arrive) => {
        // v2.0.23: crossing a pen fence goes through the gate, both
        // ways — a free dog whose goal is inside a pen (or who ended
        // up inside one) queues gate-lane waypoints instead of
        // butting into the fence; a shut gate means wait at the gate
        // on his own side until Nathaniel opens it.
        const dgPen = penAt(dg.x, dg.y), tgPen = penAt(tx, ty);
        if ((dg.gatePts && dg.gatePts.length) || dgPen !== tgPen) {
          const pen = dg.gatePen || dgPen || tgPen;
          const gate = penGateOf(pen), cx = penCx(pen), bottom = pen.y + pen.h;
          if (!gate.open) {
            dg.gatePts = null; dg.gatePen = null;
            const wy = dgPen ? bottom - 46 : bottom + 50;
            const dWait = Math.hypot(cx - dg.x, wy - dg.y);
            steer(dg, Math.atan2(wy - dg.y, cx - dg.x), Math.min(sp, 40 + dWait * 1.5),
              dt, dg.r, this._penLaneFree(pen), { turn: 2.6, accel: 560, look: 64 });
            faceHeading(dg, dt, 0.14);
            dg.walk += dt * (4 + dg.curSp * 0.085);
            return false;
          }
          if (!dg.gatePts || !dg.gatePts.length) {
            dg.gatePen = pen;
            dg.gatePts = dgPen
              ? [{ x: cx, y: bottom - 40 }, { x: cx, y: bottom + 50 }]
              : [{ x: cx, y: bottom + 50 }, { x: cx, y: bottom - 40 }];
          }
          const wp = dg.gatePts[0];
          if (Math.hypot(wp.x - dg.x, wp.y - dg.y) < 11) {
            dg.gatePts.shift();
            if (!dg.gatePts.length) { dg.gatePts = null; dg.gatePen = null; dg.path = null; }
            return false;
          }
          steer(dg, Math.atan2(wp.y - dg.y, wp.x - dg.x), Math.min(sp, 175),
            dt, dg.r, this._penLaneFree(pen), { turn: 2.7, accel: 560, look: 64 });
          faceHeading(dg, dt, 0.14);
          dg.walk += dt * (4 + dg.curSp * 0.085);
          return false;
        }
        const distGoal = Math.hypot(tx - dg.x, ty - dg.y);
        let px = tx, py = ty;
        if (segmentFree(dg.x, dg.y, tx, ty, dg.r + 1)) {
          dg.path = null; dg.pathGoal = null; // clear line: run straight at it
        } else {
          dg.pathT = (dg.pathT || 0) - dt;
          if (!dg.path || dg.pathT <= 0) {
            dg.path = findPath(dg.x, dg.y, tx, ty, dg.r);
            dg.pathGoal = { x: tx, y: ty };
            dg.pathT = sp > 190 ? 0.55 : 2.6; // chase replans often, patrol rarely
          }
          if (dg.path && dg.path.length > 1) {
            const pp = pursuitPoint(dg.path, dg.x, dg.y, 54);
            px = pp.x; py = pp.y;
          }
        }
        let vx = px - dg.x, vy = py - dg.y;
        const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
        // Gentle separation folded into the desired direction (the
        // heading still turns smoothly) instead of positional shoving.
        const dp = Math.hypot(dg.x - p.x, dg.y - p.y);
        if (dp < 40 && dp > 0.01) { const w = (40 - dp) / 40 * 0.85; vx += (dg.x - p.x) / dp * w; vy += (dg.y - p.y) / dp * w; }
        for (const o of this.dogs) {
          if (o === dg || o.state === 'pen' || o.state === 'exiting') continue;
          const d = Math.hypot(dg.x - o.x, dg.y - o.y);
          if (d < 44 && d > 0.01) { const w = (44 - d) / 44 * 0.7; vx += (dg.x - o.x) / d * w; vy += (dg.y - o.y) / d * w; }
        }
        const targetSpeed = arrive ? Math.min(sp, 40 + distGoal * 1.5) : sp;
        steer(dg, Math.atan2(vy, vx), targetSpeed, dt, dg.r, dogFree, { turn: turn || 2.5, accel: 620 });
        faceHeading(dg, dt, 0.14);
        dg.walk += dt * (4 + dg.curSp * 0.085);
        // Stuck watchdog: no progress while the goal is far -> replan
        // and commit to the other side of the obstacle. Never a jump.
        dg.progT = (dg.progT || 0) + dt;
        if (dg.progT > 0.9) {
          const movedP = dg.progX == null ? 99 : Math.hypot(dg.x - dg.progX, dg.y - dg.progY);
          if (movedP < 9 && distGoal > 48) {
            dg.path = null; dg.pathT = 0;
            dg.avoidSide = dg.avoidSide ? -dg.avoidSide : (dg.x < tx ? 1 : -1);
            dg.avoidT = 1.1; dg.curSp *= 0.45; dg.stuckN = (dg.stuckN || 0) + 1;
          }
          dg.progT = 0; dg.progX = dg.x; dg.progY = dg.y;
        }
        return distGoal < 16;
      };
      if (dg.state === 'exiting') {
        const wp = dg.exitPts[0];
        if (!wp) { dg.state = 'roam'; dg.idleT = 0.4; dg.goalT = 0; dg.path = null; return; }
        // v2.0.23: out through the real open gate — the same fence
        // collision Nathaniel uses, no special-case corridor.
        if (Math.hypot(wp.x - dg.x, wp.y - dg.y) < 9) { dg.exitPts.shift(); return; }
        steer(dg, Math.atan2(wp.y - dg.y, wp.x - dg.x), 152, dt, dg.r, this._penLaneFree(dg.pen),
          { turn: 2.7, accel: 560, look: 64 });
        faceHeading(dg, dt, 0.14);
        dg.walk += dt * (4 + dg.curSp * 0.085);
        return;
      }
      // v2.0.26: called by tap — run to Nathaniel, circle him doing
      // tricks (orbit + wag + hearts + a happy bark), then back to
      // roaming/hunting. Overrides the hunt while it lasts; if
      // Nathaniel is beyond the fence (field/playground) the dog
      // comes to the fence line below him instead.
      if (dg.callT > 0) {
        dg.callT -= dt; dg.state = 'called'; dg.idleT = 0;
        const anchor = p.y < 60
          ? { x: Math.max(90, Math.min(1410, p.x)), y: 98 }
          : { x: p.x, y: p.y };
        const dAnchor = Math.hypot(anchor.x - dg.x, anchor.y - dg.y);
        dg.wagBoost = Math.max(dg.wagBoost || 0, 0.6);
        if (dg.trickT > 0) {
          dg.trickT -= dt;
          dg.orbitA += dt * 3.4 * (dg.name === 'Kajtek' ? 1 : -1);
          const ox = anchor.x + Math.cos(dg.orbitA) * 56;
          const oy = anchor.y + Math.sin(dg.orbitA) * 44;
          stepTo(ox, oy, 208, 3.2, false);
          if (Math.random() < dt * 2.4) this.float(dg.x, dg.y - 40, '❤️', '#ff6fa5');
          if (dg.trickT <= 0) { dg.callT = 0; dg.goalT = 0; dg.idleT = 0.3; dg.path = null; }
        } else if (dAnchor < 64) {
          dg.trickT = 2.8;
          dg.orbitA = Math.atan2(dg.y - anchor.y, dg.x - anchor.x);
          dg.bubbleT = 1.8; this._bark(dg);
          for (let i = 0; i < 5; i++) this.fx.push({ x: dg.x + (Math.random() - 0.5) * 30, y: dg.y - 24, vx: (Math.random() - 0.5) * 60, vy: -80 - Math.random() * 60, life: 0.9, c: '#ff6fa5' });
          if (dg.callT < 3.4) dg.callT = 3.4;
        } else {
          stepTo(anchor.x, anchor.y, 222, 2.9, true);
        }
        return;
      }
      // hunt: nearest live boar on the yard/forest side
      let prey = null, pd = 580;
      for (const b of this.boars) {
        if (!b.alive || b.trapped) continue;
        const d = Math.hypot(b.x - dg.x, b.y - dg.y);
        if (d < pd) { pd = d; prey = b; }
      }
      if (prey) {
        dg.state = 'chase';
        dg.idleT = 0;
        if (dg.barkCd <= 0 && pd < 300) { dg.barkCd = 14; dg.bubbleT = 1.6; this._bark(dg); } // v2.7.72 rarely
        stepTo(prey.x, prey.y, 238, 3.1, false);
        const dNow = Math.hypot(prey.x - dg.x, prey.y - dg.y);
        if (dNow < 38 && dg.biteCd <= 0 && prey.alive && !prey.trapped) {
          dg.biteCd = 0.95;
          prey.hp = (prey.hp == null ? 2 : prey.hp) - 1;
          const bx = prey.x - dg.x, by = prey.y - dg.y, bd = Math.hypot(bx, by) || 1;
          // v2.0.22: bitten boar bolts along a committed escape heading
          // with a speed burst — it curves away, no 46 px teleport shove.
          prey.fleeAng = Math.atan2(by / bd, bx / bd);
          prey.fleeT = 0.85; prey.retreatT = 0.85;
          prey.curSp = Math.max(prey.curSp || 0, 205);
          this.stars(prey.x, prey.y - 10, '#ffe866', 10);
          if (dg.barkCd <= 0) { dg.barkCd = 14; this._bark(dg); } // v2.7.72 not every bite
          if (prey.hp <= 0) {
            this.dogKills++;
            this._defeat(prey, dg.name.toUpperCase() + ' GOT IT! 🐕🐗');
            this._praiseDogKill(dg, prey); // v2.0.50: only if dog+boar visible on screen, 40 s cooldown
            dg.wagBoost = 2.5; dg.bubbleT = 2;
          } else {
            this.float(prey.x, prey.y - 36, 'CHOMP! 🐕', '#ffd98a');
          }
        }
        return;
      }
      dg.state = 'roam';
      if (dg.idleT > 0) { dg.idleT -= dt; dg.moving = false; dg.curSp = 0; return; }
      dg.goalT -= dt;
      if (dg.goalT <= 0 || Math.hypot(dg.tx - dg.x, dg.ty - dg.y) < 18) {
        // patrol: forest road, yard middle, in front of the pens/barn
        const spots = [
          { x: 430, y: 430 }, { x: 318, y: 318 }, { x: 215, y: 215 },
          { x: 1010, y: 365 }, { x: 1185, y: 545 }, { x: 615, y: 525 },
          { x: 985, y: 695 }, { x: 1245, y: 335 }, { x: 520, y: 640 },
          { x: 1110, y: 300 },
        ];
        for (let i = 0; i < 10; i++) {
          const s = spots[Math.floor(Math.random() * spots.length)];
          if (free(s.x, s.y, dg.r) && Math.hypot(s.x - dg.x, s.y - dg.y) > 170) { dg.tx = s.x; dg.ty = s.y; break; }
        }
        dg.goalT = 9;
        dg.path = null; dg.pathGoal = null;
        if (Math.random() < 0.35) { dg.idleT = 1 + Math.random() * 2.2; dg.moving = false; dg.curSp = 0; return; }
      }
      stepTo(dg.tx, dg.ty, 148, 2.4, true);
    }

    update(dt, input) {
      if (this.sceneFadeT > 0) this.sceneFadeT = Math.max(0, this.sceneFadeT - dt); // v2.7.67 scene load fade
      if (!this.active) return;
      this.time += dt;
      const p = this.p;
      if (this.bubbleT > 0) this.bubbleT -= dt;
      if (this.invuln > 0) this.invuln -= dt;
      if (this.swing > 0) this.swing = Math.max(0, this.swing - dt);
      if (this.audiCd > 0) this.audiCd -= dt;
      if (this.petVoiceCd > 0) this.petVoiceCd -= dt;
      if (this.petSoundCd > 0) this.petSoundCd -= dt;
      if (this.speedBoostT > 0) this.speedBoostT -= dt; // v2.0.21 candy
      if (this.warmT > 0) this.warmT -= dt;             // v2.0.21 cocoa
      if (this.stallCd > 0) this.stallCd -= dt;
      if (this.mushroomCd > 0) this.mushroomCd -= dt;
      if (this.sledCd > 0) this.sledCd -= dt;       // v2.0.25
      // v2.0.44: pixelation waits until Kamil has been seen waving
      if (this.kamilPixelDelayT > 0) {
        this.kamilPixelDelayT = Math.max(0, this.kamilPixelDelayT - dt);
        if (this.kamilPixelDelayT <= 0) this.kamilPixelT = this.kamilPixelDur || 1.15;
      } else if (this.kamilPixelT > 0) this.kamilPixelT = Math.max(0, this.kamilPixelT - dt);
      for (const km of this.kamils || []) if (km.morphT > 0) km.morphT = Math.max(0, km.morphT - dt);
      // v2.7.49: admin appear/bubble clocks; the long invitation
      // fires once, right after Nathaniel's hello at the tenth spot.
      if (this.admin) {
        if (this.admin.appearT > 0) this.admin.appearT = Math.max(0, this.admin.appearT - dt);
        if (this.admin.bubbleT > 0) this.admin.bubbleT -= dt;
        if (this.admin.promptDelayT > 0) {
          this.admin.promptDelayT = Math.max(0, this.admin.promptDelayT - dt);
          if (this.admin.promptDelayT <= 0 && this.admin.promptKind) {
            const kind = this.admin.promptKind;
            this.admin.promptKind = null;
            if (this.onAdminTalk) this.onAdminTalk(kind);
          }
        }
      }
      if (this.eggCd > 0) this.eggCd -= dt;         // v2.0.29 hens resting
      for (const f of FORTS) if (f.fallT > 0) f.fallT = Math.max(0, f.fallT - dt); // v2.0.26 fort collapse settles
      this._updateCioci(dt); // v2.0.26 Cioci outdoor visit
      if (this.throwCd > 0) this.throwCd -= dt;
      if (this.scoopT > 0) this.scoopT = Math.max(0, this.scoopT - dt);
      // v2.0.59: snowball zone = the snow playground (PLAY). Entering
      // it arms the "Snowball time!" scoop line ONCE; leaving (with a
      // little hysteresis at the gates) and coming back re-arms it.
      // Scooping anywhere else, or again inside, stays silent.
      if (p) {
        const inPlay = p.x >= PLAY.x && p.x <= PLAY.x + PLAY.w &&
          p.y >= PLAY.y && p.y <= PLAY.y + PLAY.h;
        const nearPlay = p.x >= PLAY.x - 28 && p.x <= PLAY.x + PLAY.w + 28 &&
          p.y >= PLAY.y - 28 && p.y <= PLAY.y + PLAY.h + 28;
        if (inPlay && !this.inSnowZone) {
          this.inSnowZone = true;
          this.snowLineArmed = true;
        } else if (!nearPlay && this.inSnowZone) {
          this.inSnowZone = false;
        }
      }
      if (this.snowSlowT > 0) this.snowSlowT -= dt;
      for (const m of this.mushrooms || []) if (m.popT < 1) m.popT = Math.min(1, m.popT + dt * 2.4);
      // v2.0.21: approaching the forest clearing behind the rink
      // sprouts the mushroom patch (once per cooldown).
      if (!this.fleeing && !this.mushroomActive && this.mushroomCd <= 0 &&
          p.y < -552 && p.x > 800 && p.x < 1320) this._spawnMushrooms();

      let mx = 0, my = 0, speed = this.speedBoostT > 0 ? 268 : 200;
      // v2.0.28: dragging the sled is slow work, loaded slowest of all
      if (this.yardSled && this.yardSled.state === 'loaded') speed = Math.min(speed, 94);
      else if (this.yardSled && this.yardSled.state === 'carried') speed = Math.min(speed, 168);
      if (this.machine && this.machine.state === 'carried') speed = Math.min(speed, 150); // v2.7.66 candy machine
      p.onFurniture = onFurniture(p.x, p.y); // v2.0.25: climbing over tables/benches
      if (p.onFurniture) speed *= 0.84;
      if (this.snowSlowT > 0) speed *= 0.55; // v2.0.25: snowball splat
      if (this.fleeing) {
        const wp = this.fleePts[0];
        if (!wp) { this.exit(); return; }
        const dx = wp.x - p.x, dy = wp.y - p.y, d = Math.hypot(dx, dy);
        if (d < 14) {
          const doneWp = this.fleePts.shift();
          // v2.7.70: the run home touches the village exit too —
          // transfer to the playground side and keep running.
          if (doneWp && doneWp.villageExit && this._wasVillage)
            this.crossVillageGate('toPlayground');
          if (!this.fleePts.length) { this.exit(); return; }
        }
        else { mx = dx / d; my = dy / d; speed = this.yardSled && this.yardSled.state === 'loaded' ? 126 : 290; }
      } else if (input && !this._isPlayerDown()) { // v2.0.31: no steering while lying/getting up
        mx = input.dx; my = input.dy;
        const m = Math.hypot(mx, my);
        if (m > 1) { mx /= m; my /= m; }
        if (m < 0.08) { mx = 0; my = 0; }
      }
      // v2.0.31: lying still -> getting up -> control back, with a
      // short grace so nobody can chain-knock him down.
      if (p.fallT > 0) {
        p.fallT = Math.max(0, p.fallT - dt);
        if (p.fallT === 0) { p.getupT = 0.45; p.vx = 0; p.vy = 0; }
      } else if (p.getupT > 0) {
        p.getupT = Math.max(0, p.getupT - dt);
        if (p.getupT === 0) {
          p.fallGraceT = 0.8;
          if (this.fleePending) { this.fleePending = false; this._startFlee(); }
        }
      }
      if (p.fallGraceT > 0) p.fallGraceT = Math.max(0, p.fallGraceT - dt);
      const playerDown = this._isPlayerDown();
      // v2.0.18: frozen pool — Nathaniel hops on and slides with inertia.
      // On the ice velocity only eases toward the input (low grip, long
      // glide with no input); stepping off, the leftover momentum bleeds
      // out quickly on snow. The rim never wedges him: pool collision is
      // off for the player, other solids still stop (and kill) that axis.
      if (this.iceCd > 0) this.iceCd -= dt;
      if (p.hop > 0) p.hop = Math.max(0, p.hop - dt);
      const onIce = onIceSurface(p.x, p.y); // v2.0.20 pool OR ice field; v2.0.26 shared with snowball scoop rule
      if (onIce && !this.onIce && !this.fleeing) {
        p.hop = 0.38; // little hop onto the ice
        this.stars(p.x, p.y + 10, '#dff6ff', 10);
        this._iceSound();
        if (this.iceCd <= 0) { this.iceCd = 6; this.say('Look at me sliding! ⛸️'); }
      }
      this.onIce = onIce;
      const tx = mx * speed, ty = my * speed;
      if (playerDown) {
        // v2.0.31: topple slide dies fast, then he lies perfectly
        // still — no sideways walking while flat on the ground.
        const k = 1 - Math.exp(-16 * dt);
        p.vx += (0 - p.vx) * k; p.vy += (0 - p.vy) * k;
        if (Math.hypot(p.vx, p.vy) < 14) { p.vx = 0; p.vy = 0; }
      } else if (onIce) {
        const grip = this.fleeing ? 5 : ((mx || my) ? 2.4 : 0.55);
        const k = 1 - Math.exp(-grip * dt);
        p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k;
      } else if (((this.yardSled && (this.yardSled.state === 'loaded' || this.yardSled.state === 'carried')) ||
          (this.machine && this.machine.state === 'carried')) && !this.fleeing) {
        // v2.0.29: the sled's mass is in Nathaniel's legs too — a
        // loaded sled takes a moment to get rolling and a moment to
        // stop; the empty one barely slows his starts and stops.
        // v2.7.70: the candy cart on its rope is the same — he
        // leans into the string, no instant 150 px/s jerk.
        const loadedSled = this.yardSled && this.yardSled.state === 'loaded';
        const towingCart = this.machine && this.machine.state === 'carried';
        const accel = (tx || ty) ? (loadedSled ? 165 : towingCart ? 430 : 540)
          : (loadedSled ? 250 : towingCart ? 560 : 700);
        const dvx = tx - p.vx, dvy = ty - p.vy, dv = Math.hypot(dvx, dvy);
        const maxDv = accel * dt;
        if (dv <= maxDv) { p.vx = tx; p.vy = ty; }
        else { p.vx += dvx / dv * maxDv; p.vy += dvy / dv * maxDv; }
      } else if (this.wasSliding) {
        const k = 1 - Math.exp(-7 * dt);
        p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k;
      } else { p.vx = tx; p.vy = ty; }
      this.wasSliding = onIce || (this.wasSliding && Math.hypot(p.vx - tx, p.vy - ty) > 8);
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 1) {
        const ox = p.x, oy = p.y;
        move(p, p.vx * dt, p.vy * dt, p.r, true);
        if (Math.abs(p.x - ox) < Math.abs(p.vx * dt) * 0.4) p.vx = 0; // wall kills that axis, no grinding/wedging
        if (Math.abs(p.y - oy) < Math.abs(p.vy * dt) * 0.4) p.vy = 0;
        if (this.fleeing && Math.hypot(p.x - ox, p.y - oy) < 0.5) { p.x += mx * speed * dt; p.y += my * speed * dt; } // never stall on the run home
        if (!playerDown) { // v2.0.31: facing/legs/prints freeze while down
          if (mx || my) p.facing = Math.atan2(my, mx);
          else if (onIce) p.facing = Math.atan2(p.vy, p.vx);
          p.walk += dt * (onIce ? 4.5 : 13); // legs mostly still while gliding
          if (onIce) {
            if (spd > 55 && Math.random() < dt * 22)
              this.iceTrails.push({ x: p.x, y: p.y + 14, ang: Math.atan2(p.vy, p.vx), life: 2.6 });
          } else this._trackPrints(p, 'boot', 30, 15, 7, 6, 1); // v2.0.27 two feet alternating
        }
      }

      // v2.7.70: touching the front door transfers to the
      // other side, automatically, no pink button, no loading
      // screen — both ways (game.js does the inside touch).
      // The house wall stops his body centre at y=835, so the
      // old trigger at y>838 could NEVER fire: he just slid
      // along the wall. Touch = centre y>=826 while moving
      // south into the door slab; spawn y=804 facing west, so
      // stepping out never bounces straight back in.
      // v2.7.90: doorEntryBlocked (set by game.js doorGuard)
      // stops the held stick that carried him OUT from walking
      // him straight back in before it is released or pushed
      // away from the door.
      if (!this.fleeing && !playerDown && !this.doorEntryBlocked && p.vy > 12 &&
          p.y >= DOOR.y - 24 && Math.abs(p.x - DOOR.x) < 34) { this.exit(); return; }
      // v2.7.70: the village exit works the same way — touch
      // the gate mouth and he is transferred to the other
      // side automatically, both ways, whatever he pulls
      // crossing hitched with him (crossVillageGate shifts
      // sled/machine by the same delta and fires the Cioci /
      // first-visit beats). Direction-gated so standing in the
      // mouth or loading a save there never pops him across.
      // v2.7.81: self-heal the gate side from where he clearly
      // is. Deep in the village he IS on the village side and
      // deep on the yard he is not, whatever a save, a flee
      // route or a slow creep through the gap left behind —
      // a stale flag must never teleport him to a spawn.
      if (VIL) {
        if (p.x < -140 && p.y < 10 && p.y > -800) this._wasVillage = true;
        else if (p.x > 160) this._wasVillage = false;
      }
      if (VIL && !this.fleeing && !playerDown &&
          p.y > -376 && p.y < -224) { // whole fence gap (-372..-228) transfers
        // v2.7.81: the transfer only fires AT the gate mouth.
        // The old unbounded p.x<=54 also matched anywhere deep
        // in the village, so one stale _wasVillage=false (see
        // the load fix above) teleported him to the village
        // start mid-stroll; likewise p.x>=6 matched the whole
        // yard. Bounds keep both spawns unreachable by accident:
        // a legit crossing fires the first frame inside them.
        if (!this._wasVillage && p.x <= 54 && p.x > -30 && p.vx < -12) {
          if (this.crossVillageGate('toVillage')) return;
        } else if (this._wasVillage && p.x >= 6 && p.x < 96 && p.vx > 12) {
          if (this.crossVillageGate('toPlayground')) return;
        }
      }
      this._updateYardSled(dt); // v2.0.28 sled trails Nathaniel's path
      this._updateIceKids(dt); // v2.0.20: skating kids + crashes + attacks
      this._updatePlayKids(dt); // v2.0.25: playground snowball fight
      this._updateSnowballs(dt); // v2.0.25
      this._updateChickens(dt);  // v2.0.29 coop hens
      this._updateRemek(dt);     // v2.0.35 Uncle Remek in the shed
      this._updateGirls(dt);     // v2.0.35 Oliwia & Lena hopscotch
      this._updateFixit(dt);     // v2.0.39 Mr Fix-It rebuilds
      this._updateVillage(dt);   // v2.7.66 village life + candy sales

      // Audi line — v2.0.16: minimum 30 s between repeats (was 8 s, so it
      // fired almost every time Nathaniel walked away and came back)
      const audi = SOLIDS[1];
      if (!this.fleeing && this.audiCd <= 0 && circRect(p.x, p.y, 48, audi)) {
        this.audiCd = 30;
        this.say('Oh, Audi! Cioci is rich!');
        this.audio.speak && this.audio.speak('nath_audi', true, null, 1.0);
      }

      // v2.0.16 secret: a golden star bauble fallen in the snow behind the
      // Christmas tree by the hammock — no sign, just a sparkle to spot.
      if (!this.secretFound && !this.fleeing &&
          Math.hypot(p.x - SECRET_STAR.x, p.y - SECRET_STAR.y) < 36) {
        this.secretFound = true;
        this.energy = Math.min(100, this.energy + 20);
        this.say('A golden star! ⭐');
        this.float(SECRET_STAR.x, SECRET_STAR.y - 26, '⭐ +20% ⚡', '#ffe866');
        this.stars(SECRET_STAR.x, SECRET_STAR.y, '#ffe866', 16);
        if (this.audio.sfxCoin) this.audio.sfxCoin(true);
      }

      // Dogs (v2.0.11 pen logic): wander goals on open pen floor only, idle
      // pauses between trips, the name board at the pen's bottom edge is an
      // obstacle they walk around (never over), axis-separated movement so
      // fences/board slide instead of wedging, and a stuck dog abandons its
      // goal and picks a new one. Nathaniel nearby still draws them to the
      // fence to bark.
      for (const dg of this.dogs) {
        dg.wag += dt * 14;
        if (dg.bubbleT > 0) dg.bubbleT -= dt;
        if (dg.barkCd > 0) dg.barkCd -= dt;
        if (dg.callCd > 0) dg.callCd -= dt; // v2.0.26 tap-to-call
        if (dg.state !== 'pen') { // v2.0.21: released — roam/patrol/hunt
          this._updateFreeDog(dg, dt);
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        }
        const pen = dg.pen;
        const board = penGateOf(pen).board; // v2.0.23: name board in the SW corner, gate lane clear
        const penFree = (x, y) => x > pen.x + 27 && x < pen.x + pen.w - 27 &&
          y > pen.y + 27 && y < pen.y + pen.h - 27 && !circRect(x, y, dg.r, board) &&
          !machineCoreHit(x, y, dg.r); // v2.7.75 machine parked in the pen is solid too
        const pickGoal = () => {
          for (let i = 0; i < 12; i++) {
            const gx = pen.x + 34 + Math.random() * (pen.w - 68);
            const gy = pen.y + 34 + Math.random() * (pen.h - 68);
            if (penFree(gx, gy) && Math.hypot(gx - dg.x, gy - dg.y) > 50) { dg.tx = gx; dg.ty = gy; return; }
          }
          dg.tx = pen.x + pen.w / 2; dg.ty = pen.y + 60;
        };
        // v2.0.26: called while penned — run to the gate, spin and
        // wag there for Nathaniel, then go back to pen life.
        if (dg.callT > 0) {
          dg.callT -= dt; dg.idleT = 0;
          const gx = penCx(pen), gy = pen.y + pen.h - 46;
          const gd = Math.hypot(gx - dg.x, gy - dg.y);
          dg.wagBoost = Math.max(dg.wagBoost || 0, 0.6);
          if (gd > 14) {
            steer(dg, Math.atan2(gy - dg.y, gx - dg.x), Math.min(165, 44 + gd * 1.6),
              dt, dg.r, penFree, { turn: 3.0, accel: 560, look: 58 });
            faceHeading(dg, dt, 0.14);
            dg.walk += dt * (4 + dg.curSp * 0.085);
          } else {
            dg.moving = false; dg.curSp = 0;
            dg.ang = wrapAng(dg.ang + dt * 6.5); // happy spin at the gate
            dg.dir = dirOf(dg.ang);
            dg.walk += dt * 10;
            if (dg.barkCd <= 0) { dg.barkCd = 14; dg.bubbleT = 1.6; this._bark(dg); } // v2.7.72
            if (Math.random() < dt * 2.2) this.float(dg.x, dg.y - 40, '❤️', '#ff6fa5');
            if (dg.callT > 3.2) dg.callT = 3.2; // trick a few seconds, then release
          }
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        }
        const near = circRect(p.x, p.y, 120, pen);
        if (!near) { dg.anchorX = null; dg.anchorY = null; }
        if (near) {
          dg.idleT = 0;
          // v2.0.16: retarget only once Nathaniel has moved a real step
          // (34 px) from the last anchor — a slow shuffle along the fence
          // no longer drags the dog's goal (and facing) back and forth.
          if (dg.anchorX == null || Math.hypot(p.x - dg.anchorX, p.y - dg.anchorY) > 34) {
            dg.anchorX = p.x; dg.anchorY = p.y;
            dg.tx = Math.max(pen.x + 28, Math.min(pen.x + pen.w - 28, p.x));
            dg.ty = Math.max(pen.y + 28, Math.min(pen.y + pen.h - 28, p.y));
            if (!penFree(dg.tx, dg.ty)) dg.ty = board.y - dg.r - 6; // wait beside the board, not on it
          }
        } else if (dg.idleT > 0) {
          dg.idleT -= dt;
          dg.moving = false; dg.curSp = 0;
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        } else if (Math.hypot(dg.tx - dg.x, dg.ty - dg.y) < 6) {
          dg.idleT = 1.2 + Math.random() * 3.2; // sniff, sit, look around
          pickGoal();
          dg.moving = false; dg.curSp = 0;
          if (dg.wagBoost > 0) dg.wagBoost -= dt;
          continue;
        }
        const dx = dg.tx - dg.x, dy = dg.ty - dg.y, d = Math.hypot(dx, dy);
        if (d > 3) {
          // v2.0.22: same steering as outside — heading/speed inertia,
          // whiskers around the name board and fences, easing in as the
          // goal nears instead of axis-sliding along the fence line.
          const sp = near ? 140 : 55;
          steer(dg, Math.atan2(dy, dx), Math.min(sp, 34 + d * 1.35), dt, dg.r, penFree,
            { turn: near ? 2.9 : 2.1, accel: 520, look: 58 });
          faceHeading(dg, dt, 0.16);
          dg.walk += dt * (3.5 + dg.curSp * 0.09);
          if (!near && dg.curSp < 9 && d > 26) {
            dg.stuckT = (dg.stuckT || 0) + dt;
            if (dg.stuckT > 0.7) { dg.stuckT = 0; dg.gaveUp = (dg.gaveUp || 0) + 1; pickGoal(); }
          } else dg.stuckT = 0;
        } else {
          dg.moving = false; dg.curSp = 0;
          if (near) {
            this._dogFace(dg, p.x - dg.x, p.y - dg.y, dt);
            dg.ang = wrapAng(turnToward(dg.ang, Math.atan2(p.y - dg.y, p.x - dg.x), 2.2 * dt));
          }
        }
        if (dg.wagBoost > 0) dg.wagBoost -= dt;
        if (near && dg.barkCd <= 0) { dg.barkCd = 18 + Math.random() * 10; dg.bubbleT = 1.9; this._bark(dg); } // v2.7.72 rarely
      }

      // Boars (v2.0.22 steering): heading + speed carry inertia and the
      // escape heading is committed — it rotates toward "away from the
      // dog" at a limited rate and coasts after the dog drops back, so
      // a fleeing boar curves away in one natural arc instead of
      // snapping right-left-up-down every frame. Wander turns are
      // gradual too, and the forest road is kept with a soft pull
      // toward its centre instead of instant mirror reflections.
      for (const b of this.boars) {
        if (b.down || b.loaded) { // v2.0.29 lying on his side / riding the sled
          b.moving = false; b.curSp = 0;
          if (b.down && !b.questDown && !b.loaded) {
            b.downT -= dt;
            if (b.downT <= 0) { b.down = false; b.downPose = null; b.respawn = Math.max(b.respawn || 0, 0.01); }
          }
          continue;
        }
        if (!b.alive) { b.respawn -= dt; if (b.respawn <= 0) Object.assign(b, this._newBoar(b.id)); continue; }
        if (b.trapped > 0) { b.moving = false; b.curSp = 0; b.trapped -= dt; if (b.trapped <= 0) { this._defeat(b, '+1 BOAR! 🪤'); } continue; }
        const dpx = p.x - b.x, dpy = p.y - b.y, dp = Math.hypot(dpx, dpy);
        // v2.0.21: a released dog on its tail — the boar bolts from the
        // dog and leaves Nathaniel alone (he is safe behind his dogs).
        let hunter = null, hd = 215;
        for (const dg of this.dogs) {
          if (dg.state === 'pen' || dg.state === 'exiting') continue;
          const d = Math.hypot(dg.x - b.x, dg.y - b.y);
          if (d < hd) { hd = d; hunter = dg; }
        }
        if (b.retreatT > 0) b.retreatT -= dt;
        if (b.snowScareT > 0) b.snowScareT -= dt;       // v2.0.26
        else if (b.snowReturnT > 0) b.snowReturnT -= dt;
        let desired = b.wanderAng, sp = 58, turn = 1.7;
        const sledNear = this.yardSled && this.yardSled.state === 'loaded' &&
          Math.hypot(b.x - this.yardSled.x, b.y - this.yardSled.y) < 195;
        if (sledNear && !hunter) {
          // v2.0.28: the other boars want nothing to do with the sled
          desired = Math.atan2(b.y - this.yardSled.y, b.x - this.yardSled.x); sp = 132; turn = 2.5;
        } else if (hunter) {
          const rawAway = Math.atan2(b.y - hunter.y, b.x - hunter.x);
          // Hysteresis: the committed escape line swings toward the new
          // away-direction at max ~83°/s, never in one frame.
          b.fleeAng = b.fleeT > 0
            ? wrapAng(turnToward(b.fleeAng, rawAway, 1.45 * dt))
            : rawAway;
          b.fleeT = 0.65;
          desired = b.fleeAng; sp = 140; turn = 2.75;
        } else if (b.snowScareT > 0) {
          // v2.0.26 snowball scare: committed escape line rotates
          // toward "away from Nathaniel" at a limited rate and the
          // body arcs after it — a few frightened steps, no snap.
          const rawAway = Math.atan2(b.y - p.y, b.x - p.x);
          b.fleeAng = wrapAng(turnToward(b.fleeAng, rawAway, 2.3 * dt));
          desired = b.fleeAng; sp = 152; turn = 2.55;
        } else if (b.snowReturnT > 0 && !this.fleeing && dp < 470) {
          // ...then it comes back for Nathaniel, turning in one
          // smooth arc (gentler turn rate than the bolt).
          desired = Math.atan2(dpy, dpx); sp = 118; turn = 1.95;
        } else if (b.retreatT > 0) {
          desired = b.fleeAng; sp = 158; turn = 2.6; // bitten / bounced off Nathaniel
          if (b.fleeT > 0) b.fleeT -= dt;
        } else if (b.fleeT > 0) {
          b.fleeT -= dt; // coast out of the escape, easing down — no snap back
          desired = b.fleeAng; sp = 96; turn = 2.2;
        } else if (!this.fleeing && dp < 250) {
          desired = Math.atan2(dpy, dpx); sp = 112; turn = 2.25; // charge Nathaniel, turning like a boar
        } else {
          b.t -= dt;
          if (b.t <= 0) { // new wander heading: a turn, never a reversal snap
            b.wanderAng = wrapAng(b.wanderAng + (Math.random() - 0.5) * 2.0);
            b.t = 1.4 + Math.random() * 2.2;
          }
          b.wanderAng = wrapAng(b.wanderAng + Math.sin(this.time * 0.65 + b.id * 1.7) * 0.22 * dt);
          // Soft road-keeping: blend a pull back to the road centre /
          // middle into the desired direction as the edges near.
          let vx = Math.cos(b.wanderAng), vy = Math.sin(b.wanderAng);
          const ox = b.x - RC.x, oy = b.y - RC.y;
          const al = ox * RU.x + oy * RU.y, pe = ox * RN.x + oy * RN.y;
          if (Math.abs(pe) > 30) { const k = Math.min(1, (Math.abs(pe) - 30) / 48) * 1.5; vx += -Math.sign(pe) * RN.x * k; vy += -Math.sign(pe) * RN.y * k; }
          if (Math.abs(al) > 212) { const k = Math.min(1, (Math.abs(al) - 212) / 55) * 1.6; vx += -Math.sign(al) * RU.x * k; vy += -Math.sign(al) * RU.y * k; }
          desired = Math.atan2(vy, vx); sp = 58; turn = 1.7;
        }
        steer(b, desired, sp, dt, 16, (x, y, r) => y >= 40 && free(x, y, r),
          { turn, accel: 500, look: sp > 100 ? 104 : 72 });
        faceHeading(b, dt, 0.18);
        b.walk = (b.walk || 0) + dt * (2 + (b.curSp || 0) * 0.14);
        b.facing = Math.cos(b.ang) < 0 ? -1 : 1;
        for (const tr of this.traps) {
          if (!tr.shut && !(tr.flyT > 0) && Math.hypot(tr.x - b.x, tr.y - b.y) < 24) {
            tr.shut = true; b.trapped = 1.6; b.x = tr.x; b.y = tr.y - 4;
            this._snap(tr); this.stars(tr.x, tr.y, '#dfe8ff', 14);
            this.float(tr.x, tr.y - 34, 'SNAP! 🪤🐗', '#ffffff');
            this.say('Gotcha, boar!');
          }
        }
        if (!this.fleeing && !b.trapped && !hunter && !sledNear && dp < 30 && this.invuln <= 0) { // v2.0.21: dogs keep him safe
          this.energy = Math.max(0, this.energy - 18);
          this.invuln = 0.9;
          // v2.0.22: bounce off along a committed retreat heading with
          // a speed burst — the body curves away, no instant reversal.
          b.fleeAng = Math.atan2(b.y - p.y, b.x - p.x);
          b.fleeT = 0.6; b.retreatT = 0.6;
          b.curSp = Math.max(b.curSp || 0, 175);
          this.float(p.x, p.y - 40, '-18% ⚡', '#ff8a8a');
          if (this.energy <= 30) this._startFlee();
        }
      }
      // v2.0.7: boars are solid too — Nathaniel never walks over an animal
      for (const b of this.boars) {
        if (!b.alive || b.trapped) continue;
        let dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy);
        if (d < 31) {
          if (d < 0.01) { dx = 1; dy = 0.35; d = Math.hypot(dx, dy); }
          const push = (31 - d) * Math.min(1, dt * 10) + 0.4;
          move(b, dx / d * push * 0.7, dy / d * push * 0.7, 16);
          move(p, -dx / d * push * 0.3, -dy / d * push * 0.3, p.r, true); // v2.0.18: shoved onto the ice is fine
        }
      }
      for (let i = 0; i < this.boars.length; i++) for (let j = i + 1; j < this.boars.length; j++) {
        const a = this.boars[i], b = this.boars[j];
        if (!a.alive || !b.alive || a.trapped || b.trapped) continue;
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < 32) {
          if (d < 0.01) { dx = 1; dy = 0.35; d = Math.hypot(dx, dy); }
          const push = (32 - d) * 0.5 * Math.min(1, dt * 10) + 0.3;
          move(a, -dx / d * push, -dy / d * push, 16);
          move(b, dx / d * push, dy / d * push, 16);
        }
      }
      for (const tr of this.traps) { // v2.0.25: thrown trap arcs to its landing spot, then arms
        if (tr.shut) tr.t += dt;
        if (tr.flyT > 0) {
          tr.flyT = Math.max(0, tr.flyT - dt);
          const f = 1 - tr.flyT / (tr.flyDur || 0.42);
          tr.x = tr.sx + (tr.lx - tr.sx) * f;
          tr.y = tr.sy + (tr.ly - tr.sy) * f;
          if (tr.flyT === 0) { this._clank(tr); this.stars(tr.x, tr.y, '#ffffff', 6); this.float(tr.x, tr.y - 26, '🪤 SET!', '#dff2ff'); }
        }
      }

      for (const f of this.fallenLaundry || []) {
        if (f.landed) continue;
        f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
        if (f.y >= f.groundY) { f.y = f.groundY; f.landed = true; this.stars(f.x, f.y + 8, '#ffffff', 5); }
      }
      for (let i = this.fx.length - 1; i >= 0; i--) { const f = this.fx[i]; f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 400 * dt; if (f.life <= 0) this.fx.splice(i, 1); }
      // v2.0.19: snow chunks arc, land on the snow and melt away
      for (let i = (this.snowChunks || []).length - 1; i >= 0; i--) { const c = this.snowChunks[i];
        c.life -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 520 * dt;
        if (c.y >= c.groundY) { c.y = c.groundY; c.vy = 0; c.vx *= 0.6; c.life -= dt * 1.6; }
        if (c.life <= 0) this.snowChunks.splice(i, 1); }
      for (let i = this.texts.length - 1; i >= 0; i--) { const t = this.texts[i]; t.life -= dt; t.y -= 30 * dt; if (t.life <= 0) this.texts.splice(i, 1); }
      // v2.0.27: prints from everyone who moves outdoors
      for (const dg of this.dogs) this._trackPrints(dg, 'paw', 26, 10, 6, 5, 1);
      for (const bo of this.boars) if (bo.alive && !bo.trapped) this._trackPrints(bo, 'hoof', 30, 12, 7, 6, 1);
      for (const k of this.iceKids || []) if (k.state !== 'fallen') this._trackPrints(k, 'boot', 28, 13, 6, 6, 0.8);
      for (const k of this.playKids || []) if (k.state !== 'fallen') this._trackPrints(k, 'boot', 28, 13, 6, 6, 0.8);
      if (this.cioci) this._trackPrints(this.cioci, 'boot', 30, 15, 7, 6, 1);
      for (let i = this.prints.length - 1; i >= 0; i--) { this.prints[i].life -= dt; if (this.prints[i].life <= 0) this.prints.splice(i, 1); }
      while (this.prints.length > 460) this.prints.shift(); // v2.0.27 everyone's prints
      for (let i = (this.iceTrails || []).length - 1; i >= 0; i--) { this.iceTrails[i].life -= dt; if (this.iceTrails[i].life <= 0) this.iceTrails.splice(i, 1); }
      if (this.iceTrails && this.iceTrails.length > 90) this.iceTrails.shift();
      for (const f of this.flakes) { f.y += f.v * dt; f.x += Math.sin(this.time * 0.9 + f.ph + f.y * 0.015) * 14 * dt; if (f.y > H) { f.y = FIELD.top - 5; f.x = WORLD_WEST + Math.random() * (WORLD_EAST - WORLD_WEST); } } // v2.0.27

      // Camera follows Nathaniel (also during the run home)
      const k = Math.min(1, dt * (this.fleeing ? 8 : 6));
      if (!this.camFrozen) { this.cam.x += (p.x - this.cam.x) * k; this.cam.y += (p.y - this.cam.y) * k; }
    }
    _startFlee() {
      this.fleeing = true;
      // v2.7.66: the candy machine is unhitched where it stands —
      // Nathaniel does not drag it home through the gates.
      if (this.machine && this.machine.state === 'carried') {
        this.machine.state = 'placed';
        this.machine.vx = 0; this.machine.vy = 0; this.machine.trail = [];
      }
      if (this.p) { this.p.fallT = 0; this.p.getupT = 0; this.p.fallGraceT = 0; } this.fleePending = false; // v2.0.20: up and running home
      // v2.0.41: he keeps the sword on the run home — dropping it
      // here is why it seemed forgotten on the next trip out.
      this.say('Time to run home!');
      const p = this.p, pts = [];
      if (this.insideCoop()) pts.push({ x: 1475, y: 533 }, { x: 1370, y: 533 }, { x: 1212, y: BARN_DOOR.y }); // v2.0.29 through the passage and barn, never wedged
      else if (this.insideBarn()) pts.push({ x: 1212, y: BARN_DOOR.y }); // v2.0.25: out the bigger barn's door first
      else if (this.insideShed()) pts.push({ x: 1246, y: 765 });     // v2.0.16: out the shed's open side
      // v2.0.25: from the playground home via whichever exit is
      // nearer — east through the rink gap + gate, or south down
      // the boar road through the road gap.
      // v2.7.67: from the village scene, run the road east to the
      // gate, cross to the playground (villageExit waypoint), then
      // the usual way home.
      if (this.inVillage(p.x, p.y)) {
        if (VIL) {
          const sNow = VIL.roadDist(p.x, p.y).s;
          for (let s = Math.min(sNow, VIL.ROAD_LEN - 200); s > 320; s -= 420) {
            const rp = VIL.roadPointAt(s);
            pts.push({ x: rp.x, y: rp.y });
          }
        }
        pts.push({ x: -120, y: -304, villageExit: true },
          { x: 170, y: -295 }, { x: 170, y: -86 }, { x: 170, y: 70 },
          { x: 330, y: 330 }, { x: 520, y: 520 }, { x: 585, y: 600 });
      }
      else if (inPlayground(p.x, p.y)) {
        if (p.x > 360) pts.push({ x: 548, y: -270 }, { x: 690, y: -270 }, { x: GATE.cx, y: -70 },
          { x: GATE.cx, y: 90 }, { x: 1110, y: 320 }, { x: 905, y: 560 }, { x: 585, y: 600 });
        else pts.push({ x: 170, y: -86 }, { x: 170, y: 70 }, { x: 330, y: 330 },
          { x: 520, y: 520 }, { x: 585, y: 600 });
      }
      // v2.0.21: from the field, home is through the gate behind the
      // snowmen, down the open snow between the pens, then west.
      else if (p.y < GATE.y) pts.push({ x: GATE.cx, y: -70 }, { x: GATE.cx, y: 90 }, { x: 1110, y: 320 }, { x: 905, y: 560 }, { x: 585, y: 600 });
      else if (penAt(p.x, p.y)) { // v2.0.23: run home out of the pen gate (he throws it open)
        const pen = penAt(p.x, p.y), g = penGateOf(pen);
        if (g) g.open = true;
        const dg = this.dogs.find((d) => d.pen === pen);
        if (dg) dg.gateOpen = true;
        pts.push({ x: penCx(pen), y: pen.y + pen.h - 40 }, { x: penCx(pen), y: pen.y + pen.h + 52 },
          { x: 1110, y: 320 }, { x: 905, y: 560 }, { x: 585, y: 600 });
      }
      else if (p.x > 900 && p.y < 300) pts.push({ x: 1110, y: 320 }, { x: 905, y: 560 }, { x: 585, y: 600 }); // snowmen plaza
      else if (p.x > 900) pts.push({ x: 1240, y: 600 }, { x: 585, y: 600 }); // east/barn side: northern lane, never through the porch rails
      else if (p.x < 500 && p.y > 860) pts.push({ x: 560, y: 900 }); // laundry side: around the fence divider first
      // v2.0.15: run in ONLY through the west opening of the porch
      // balustrade, across the porch and in through the door.
      pts.push({ x: 585, y: 804 }, { x: SPAWN.x, y: SPAWN.y }, { x: DOOR.x, y: DOOR.y + 4 });
      this.fleePts = pts;
    }

    // v2.7.66: build the outdoor world without going outside, so
    // the house can show the real yard through/behind the door
    // from the very first minute indoors.
    buildWorldIfNeeded() {
      if (this.worldBuilt) return;
      const wasActive = this.active;
      this.enter();
      this.active = wasActive;
      this.bubble = ''; this.bubbleT = 0;
    }
    // v2.7.67: THE driveway, one drawing for both sides of the
    // front door — the yard render and the house view call this.
    _driveway(ctx, vis) {
      // v2.0.7: curved gravel driveway: diagonal road end -> sweeps past Audi -> porch, with a branch up to the barn
      const drive = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // v2.0.14: driveway sweeps in from the left to the porch; branch east up to the barn
        ctx.beginPath(); ctx.moveTo(560, 560); ctx.bezierCurveTo(580, 680, 620, 770, 700, 788); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(800, 786); ctx.bezierCurveTo(950, 690, 1160, 585, 1240, 492); ctx.stroke(); }; // v2.0.25: branch ends at the bigger barn's door
      drive(2 * ROAD_HALF, '#9c8b74'); // v2.0.7: no snow border, same width/tone as boar road
      // v2.0.27 gravel on BOTH branches; v2.7.89 precomputed + culled
      drawGravelDots(ctx, GRAVEL_DRIVE, vis);
    }
    // v2.7.67: THE porch, one drawing for both sides of the
    // front door — deck, balustrades on the PORCH_RAILS solids,
    // west opening with threshold, posts, lantern, arrow. The
    // yard render and the house view call this; the door itself
    // is drawn by each side's door routine.
    _porch(ctx, t) {
      // v2.0.14: flat porch LEFT of centre on DOM, same level as the house,
      // no steps; Audi parked just north-west of it, exit only to the left.
      // v2.0.15: drawn balustrades match the PORCH_RAILS solids exactly —
      // north + east walls, two west stubs, one west opening. No fake exit.
      const px0 = PORCH.x, py0 = PORCH.y, pw = PORCH.w, ph = PORCH.h;
      ctx.fillStyle = '#c8a070'; ctx.fillRect(px0, py0, pw, ph);
      ctx.strokeStyle = 'rgba(90,60,30,0.35)'; ctx.lineWidth = 1.5;
      for (let ix = px0 + 16; ix < px0 + pw; ix += 16) { ctx.beginPath(); ctx.moveTo(ix, py0); ctx.lineTo(ix, py0 + ph); ctx.stroke(); }
      const rail = (rx, ry, rw, rh, vertical) => {
        ctx.fillStyle = '#8a5a2e'; ctx.fillRect(rx, ry, rw, rh); // top rail body
        ctx.fillStyle = '#6e4326';
        if (vertical) { for (let by = ry + 4; by < ry + rh - 2; by += 9) ctx.fillRect(rx + 2, by, rw - 4, 3); }
        else { for (let bx = rx + 4; bx < rx + rw - 2; bx += 9) ctx.fillRect(bx, ry + 2, 3, rh - 4); }
        ctx.fillStyle = '#fff'; // snow sitting on the rail
        if (vertical) ctx.fillRect(rx - 1, ry, 4, rh); else ctx.fillRect(rx, ry - 2, rw, 4);
      };
      for (const r of PORCH_RAILS) rail(r.x, r.y, r.w, r.h, r.h > r.w);
      // v2.0.16: the widened west opening reads as THE entrance — warm
      // light spilling out, a pale threshold strip, gate posts with snowy
      // caps and a hanging lantern, footprints leading away to the left.
      const og = ctx.createLinearGradient(648, 0, 560, 0);
      og.addColorStop(0, 'rgba(255,214,130,0.5)'); og.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = og; ctx.fillRect(560, PORCH_OPENING.y + 4, 88, PORCH_OPENING.h - 8);
      ctx.fillStyle = '#e8cf9e'; ctx.fillRect(642, PORCH_OPENING.y, 22, PORCH_OPENING.h); // threshold
      ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.lineWidth = 1.5;
      for (let ty = PORCH_OPENING.y + 10; ty < PORCH_OPENING.y + PORCH_OPENING.h; ty += 11) {
        ctx.beginPath(); ctx.moveTo(643, ty); ctx.lineTo(663, ty); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(120,140,170,0.45)';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(624 - i * 22, 800 + (i % 2) * 14, 5, 3, 0, 0, 7); ctx.fill(); }
      for (const [postX, postY] of [[648, 756], [796, 756], [646, 762], [646, 838], [796, 836]]) {
        ctx.fillStyle = '#5e3a1b'; ctx.fillRect(postX, postY, 14, 14);
        ctx.fillStyle = '#fff'; ctx.fillRect(postX - 1, postY - 3, 16, 4); // snowy post cap
      }
      // lantern on the north gate post
      ctx.fillStyle = 'rgba(255,214,130,' + (0.4 + 0.12 * Math.sin(t * 3)) + ')';
      ctx.beginPath(); ctx.arc(653, 752, 16, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2a18'; ctx.fillRect(648, 744, 10, 13);
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(650, 747, 6, 7);
      ctx.fillStyle = 'rgba(90,60,30,0.8)'; ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⬅', 730, 790); // off the porch to the left
      // WELCOME mat on the deck in front of the door
      ctx.fillStyle = '#6e4326'; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(730 - 34, 830, 68, 16, 4); else ctx.rect(730 - 34, 830, 68, 16);
      ctx.fill();
      ctx.strokeStyle = '#c9a15a'; ctx.lineWidth = 1.5; ctx.strokeRect(730 - 30, 833, 60, 10);
      ctx.fillStyle = '#e6c27a'; ctx.font = '900 7px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('WELCOME', 730, 840);
    }
    // v2.7.67: the REAL yard north of the house, cloned 1:1 —
    // the same porch, driveway, Audi, hammock corner, pool, pens
    // and people Nathaniel sees when he steps out, drawn with the
    // yard's own methods in yard coordinates (yard door 730,850
    // == house door 600,0, so yard -> house is translate(-130,
    // -850)). NO rectangular clip and no pasted square: the yard
    // snow fills the whole visible area north of the wall and the
    // architecture runs off the edges of the screen exactly as it
    // does outdoors. bounds = visible house-coordinate rect.
    drawHouseYardSlice(ctx, t, bounds) {
      if (!this.worldBuilt) this.buildWorldIfNeeded();
      const b = bounds || { left: -200, top: -420, right: 1400, bottom: 0 };
      if (b.top >= 0) return; // nothing north of the wall on screen
      ctx.save();
      // yard snow over the WHOLE visible north side, edge to edge
      ctx.fillStyle = '#eef4fb';
      ctx.fillRect(b.left - 4, b.top - 4, (b.right - b.left) + 8, -b.top + 8);
      // drifts continue seamlessly across the whole width
      ctx.fillStyle = 'rgba(180,200,225,0.35)';
      const step = 137;
      for (let gy = Math.floor(b.top / 97) * 97; gy < 0; gy += 97) {
        for (let gx = Math.floor(b.left / step) * step; gx < b.right + step; gx += step) {
          const h1 = hash01(gx * 0.37 + gy * 0.91);
          ctx.beginPath();
          ctx.ellipse(gx + h1 * 70, gy + hash01(gx + gy) * 50, 40, 10, 0, 0, 7);
          ctx.fill();
        }
      }
      ctx.translate(-130, -850);
      // visible rect in yard coordinates (for culling only)
      const vx0 = b.left + 130, vx1 = b.right + 130;
      const vy0 = b.top + 850;
      const vis = (x, y, m) => x > vx0 - (m || 90) && x < vx1 + (m || 90) &&
        y > vy0 - (m || 90) && y < 862;
      // the diagonal gravel road + bend, same as outdoors
      ctx.save(); ctx.translate(RC.x, RC.y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#9c8b74'; ctx.fillRect(-150, -ROAD_HALF, 590, 2 * ROAD_HALF);
      drawGravelDots(ctx, GRAVEL_DIAG, vis); // v2.7.89 precomputed + culled
      ctx.restore();
      ctx.strokeStyle = '#9c8b74'; ctx.lineWidth = 94; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(238, 238);
      ctx.quadraticCurveTo(158, 178, ROAD_GAP.cx, 86);
      ctx.lineTo(ROAD_GAP.cx, -92);
      ctx.stroke();
      // driveway + fence divider, the yard's own drawing
      this._driveway(ctx, vis);
      ctx.fillStyle = '#7a5230'; ctx.fillRect(290, 846, 210, 5);
      for (let fx = 290; fx <= 500; fx += 30) ctx.fillRect(fx - 2, 838, 5, 20);
      ctx.fillStyle = '#fff'; ctx.fillRect(290, 843, 210, 3);
      // pines north of the house
      for (const pn of PINES) {
        if (!vis(pn.x, pn.y, 70)) continue;
        if (KAMIL_TREE_PTS.has(pn.x + ',' + pn.y)) continue;
        this._pine(ctx, pn.x, pn.y);
      }
      // frozen pool, same ice as outdoors
      if (vis(POOL.x, POOL.y, 130)) {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(POOL.x, POOL.y, POOL.r + 12, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(POOL.x - 30, POOL.y - 30, 10, POOL.x, POOL.y, POOL.r);
        g.addColorStop(0, '#e6fbff'); g.addColorStop(1, '#7cc4e8'); ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(POOL.x, POOL.y, POOL.r, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(POOL.x - 50, POOL.y - 20); ctx.lineTo(POOL.x + 10, POOL.y - 55); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
        for (const cr of [[-58, 34, -20, 12, 14, 26], [36, 52, 52, 22, 74, 30], [-16, -66, 2, -40, -8, -14]]) {
          ctx.beginPath(); ctx.moveTo(POOL.x + cr[0], POOL.y + cr[1]);
          ctx.lineTo(POOL.x + cr[2], POOL.y + cr[3]); ctx.lineTo(POOL.x + cr[4], POOL.y + cr[5]); ctx.stroke();
        }
      }
      for (const tb of YARD_TABLES) if (vis(tb.x, tb.y)) this._yardTable(ctx, tb);
      for (const bn of YARD_BENCHES) if (vis(bn.x, bn.y)) this._yardBench(ctx, bn);
      // hammock corner, pens, barn, shed, coop — real buildings
      this._hammockCorner(ctx, t);
      if (vis(SOLIDS[2].x + 90, SOLIDS[2].y + 60, 160)) this._pen(ctx, SOLIDS[2], 'Kajtek', this.dogs && this.dogs[0]);
      if (vis(SOLIDS[3].x + 90, SOLIDS[3].y + 60, 160)) this._pen(ctx, SOLIDS[3], 'Shrek', this.dogs && this.dogs[1]);
      if (vis(COOP.x + 130, COOP.y + 120, 220)) this._coop(ctx, t);
      if (vis(BARN.x + 110, BARN.y + 168, 250)) this._barn(ctx, BARN); // v2.7.73 stretched barn
      if (vis(SHED.x + 90, SHED.y + 70, 180)) this._shed(ctx, SHED);
      // Audi + THE porch (same drawing as outdoors)
      this._audi(ctx, SOLIDS[1]);
      this._porch(ctx, t);
      // things lying in the yard
      if (this.sword && this.sword.onGround && vis(this.sword.x, this.sword.y)) {
        ctx.save(); ctx.translate(this.sword.x, this.sword.y);
        ctx.rotate(0.5 + Math.sin(t * 2) * 0.05);
        this._swordShape(ctx); ctx.restore();
      }
      if (this.yardSled && this.yardSled.state !== 'gone' && vis(this.yardSled.x, this.yardSled.y))
        this._yardSled(ctx, t);
      if (this.machine && this.machine.state !== 'barn' && vis(this.machine.x, this.machine.y) && VIL)
        VIL.drawCandyMachine(ctx, this.machine, t, {
          hasSugar: !!(this.candy && this.candy.hasSugar),
          placed: this.machine.state === 'placed', spinning: false,
          carried: this.machine.state === 'carried',
        });
      for (const tr of this.traps || []) if (vis(tr.x, tr.y)) this._trap(ctx, tr.x, tr.y, tr.shut);
      for (const sf of SNOW_FIGURES) if (vis(sf.x, sf.y)) this._snowFigure(ctx, sf);
      for (const f of FORTS) if (f.y > 0 && vis(f.x + f.w / 2, f.y + f.h / 2, 130)) this._fort(ctx, f);
      // whoever is out there, north of the house
      for (const d of this.dogs || []) if (vis(d.x, d.y)) this._dog(ctx, d);
      for (const b of this.boars || []) if ((b.alive || b.down) && !b.loaded && vis(b.x, b.y)) this._boar(ctx, b);
      for (const g of this.girls || []) if (vis(g.x, g.y)) this._girl(ctx, g, t);
      if (this.remek && vis(this.remek.x, this.remek.y)) this._remek(ctx, t);
      if (this.fixit && vis(this.fixit.x, this.fixit.y)) this._fixit(ctx, t);
      if (this.cioci && vis(this.cioci.x, this.cioci.y)) this._ciociVisitor(ctx, t);
      for (const km of this.kamils || []) if (vis(km.x, km.y)) this._kamil(ctx, km, t);
      if (this.adminVisible() && vis(this.admin.x, this.admin.y)) this._adminMan(ctx, t);
      // footprints in the snow by the porch (same as outdoors)
      ctx.fillStyle = 'rgba(120,140,170,0.45)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(624 - i * 22, 800 + (i % 2) * 14, 5, 3, 0, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    }

    // ---------- RENDER ----------
    render(ctx, vw, vh, zoom, view) {
      const t = this.time;
      // v2.0.9: full-screen yard; camera overscrolls past the plot edge into
      // the snowy padding outside the fence (view.pad*), so the HUD/controls
      // land on that snow instead of covering Nathaniel at any edge.
      // v2.0.21: world now spans FIELD.top..H — shift into the camera
      // helper's 0-based axis and back, so the field scrolls like the yard.
      const centreRaw = view && view.cameraCenter
        ? view.cameraCenter(this.cam.x - WORLD_WEST, this.cam.y - FIELD.top,
            WORLD_EAST - WORLD_WEST, H - FIELD.top) // v2.7.66 village west + coop east
        : { x: this.cam.x - WORLD_WEST, y: this.cam.y - FIELD.top, halfW: vw / zoom / 2, halfH: vh / zoom / 2 };
      const centre = { x: centreRaw.x + WORLD_WEST, y: centreRaw.y + FIELD.top, halfW: centreRaw.halfW, halfH: centreRaw.halfH };
      this._viewCentre = centre; // v2.0.50: exact visible rect for the Good-boy rule
      const cx = centre.x, cy = centre.y;
      // v2.7.89 viewport culling: world spans village (-3560) to
      // coop (~1750) x field (-800) to yard bottom (1100), but a
      // phone sees only ~700x1400 world px. Repainting EVERYTHING
      // every frame (~8.7k canvas paths) is what made the game
      // chug on a Pixel 10 while a faster phone stayed smooth —
      // not a memory leak (heap flat, every list capped). vis()
      // keeps a generous margin so tall roofs/pines/glows that
      // lean into frame are never clipped.
      const viewRect = { x0: cx - centre.halfW, y0: cy - centre.halfH,
        x1: cx + centre.halfW, y1: cy + centre.halfH };
      const vis = (x, y, m) => {
        const mm = m == null ? 180 : m;
        return x > viewRect.x0 - mm && x < viewRect.x1 + mm &&
          y > viewRect.y0 - mm && y < viewRect.y1 + mm;
      };
      const rectVis = (x, y, w, h, m) => {
        const mm = m == null ? 120 : m;
        return x + w > viewRect.x0 - mm && x < viewRect.x1 + mm &&
          y + h > viewRect.y0 - mm && y < viewRect.y1 + mm;
      };
      ctx.save();
      ctx.translate(vw / 2, vh / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);

      // snowy padding outside the plot, then the yard itself
      if (view && view.drawExteriorSnow) {
        view.drawExteriorSnow(cx - centre.halfW, cy - centre.halfH, cx + centre.halfW, cy + centre.halfH,
          WORLD_EAST, H, '#cfdfef', 'rgba(140, 175, 215, 0.4)');
      }
      // v2.0.21: public field north of the fence — trampled snow, the
      // forest floor band behind the rink, then the yard itself.
      ctx.fillStyle = '#e6eff9';
      ctx.fillRect(FIELD.x, FIELD.top, FIELD.right - FIELD.x, FIELD.bottom - FIELD.top);
      ctx.fillStyle = '#cfdfec'; // forest shade band behind the rink
      ctx.fillRect(FIELD.x, FIELD.top, FIELD.right - FIELD.x, 168);
      ctx.fillStyle = 'rgba(170,195,225,0.4)';
      for (let i = 0; i < 46; i++) {
        const fx = FIELD.x + ((i * 173) % (FIELD.right - FIELD.x - 60)) + 30;
        const fy = FIELD.top + ((i * 211) % 760) + 24;
        if (!vis(fx, fy, 60)) continue;
        ctx.beginPath(); ctx.ellipse(fx, fy, 42, 10, 0, 0, 7); ctx.fill();
      }
      // trampled path: gate -> stalls -> rink, and along the stalls
      ctx.fillStyle = 'rgba(205,190,165,0.55)';
      ctx.beginPath(); ctx.ellipse(GATE.cx, -62, 46, 84, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(1043, -26, 360, 26, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(120,140,170,0.4)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath(); ctx.ellipse(GATE.cx - 12 + (i % 2) * 24, 6 - i * 17, 5, 3, 0, 0, 7); ctx.fill();
      }
      // v2.0.25: snow playground west of the rink — trampled battle
      // snow, the sled hill, paths to the rink gap and the road gate.
      ctx.fillStyle = '#e9f1fa';
      ctx.fillRect(PLAY.x, PLAY.y, PLAY.w, PLAY.h);
      ctx.fillStyle = '#dde9f6'; // corridor strip south of the playground
      ctx.fillRect(PLAY.x, -30, PLAY.w, 44);
      ctx.fillStyle = 'rgba(170,195,225,0.4)';
      for (let i = 0; i < 34; i++) {
        const fx = PLAY.x + ((i * 149) % (PLAY.w - 70)) + 35;
        const fy = PLAY.y + ((i * 197) % (PLAY.h - 60)) + 30;
        if (!vis(fx, fy, 60)) continue;
        ctx.beginPath(); ctx.ellipse(fx, fy, 40, 10, 0, 0, 7); ctx.fill();
      }
      // sled hill: big smooth mound with a groomed run down its south face
      if (vis(SLED_HILL.x, SLED_HILL.y, 340)) {
      const hillG = ctx.createRadialGradient(SLED_HILL.x - 60, SLED_HILL.y - 46, 30, SLED_HILL.x, SLED_HILL.y, SLED_HILL.rx);
      hillG.addColorStop(0, '#ffffff'); hillG.addColorStop(0.65, '#eef6ff'); hillG.addColorStop(1, '#d7e7f7');
      ctx.fillStyle = hillG;
      ctx.beginPath(); ctx.ellipse(SLED_HILL.x, SLED_HILL.y, SLED_HILL.rx, SLED_HILL.ry, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(150,180,215,0.65)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(SLED_HILL.x, SLED_HILL.y, SLED_HILL.rx, SLED_HILL.ry, 0, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.fillStyle = 'rgba(190,220,248,0.85)'; // icy sled run
      ctx.beginPath();
      ctx.moveTo(SLED_HILL.x - 34, SLED_HILL.y - 30);
      ctx.quadraticCurveTo(SLED_HILL.x - 52, SLED_HILL.y + 90, SLED_HILL.x - 66, SLED_HILL.y + 168);
      ctx.lineTo(SLED_HILL.x + 66, SLED_HILL.y + 168);
      ctx.quadraticCurveTo(SLED_HILL.x + 52, SLED_HILL.y + 90, SLED_HILL.x + 34, SLED_HILL.y - 30);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5;
      for (const off of [-22, 22]) {
        ctx.beginPath();
        ctx.moveTo(SLED_HILL.x + off, SLED_HILL.y - 24);
        ctx.quadraticCurveTo(SLED_HILL.x + off * 1.6, SLED_HILL.y + 90, SLED_HILL.x + off * 2.1, SLED_HILL.y + 164);
        ctx.stroke();
      }
      }
      // trampled paths: rink gap -> playground, road gate -> forts
      ctx.fillStyle = 'rgba(205,190,165,0.5)';
      ctx.beginPath(); ctx.ellipse(560, -270, 74, 30, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(170, -52, 44, 66, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(300, -300, 210, 150, 0, 0, 7);
      ctx.fillStyle = 'rgba(205,190,165,0.22)'; ctx.fill();
      // v2.0.40: demolished forts + smashed snow figures are FLOOR,
      // but they are drawn just before the depth-sorted ents (below),
      // NOT here: the yard snow fillRect right after this buried the
      // yard snowmen's piles completely — smashed figure vanished
      // until Mr Fix-It rebuilt it (user report). Playground piles
      // (y < 0) survived, which hid the bug.
      // v2.7.61: playground pines are NOT painted here any more.
      // The north row behind the sled hill used to be drawn in
      // this ground layer and the playground fence (painted
      // later) cut straight through the trees — the choinki at
      // the sled-run entrance looked stuck IN the fence. They
      // now draw in the depth-sorted entity layer below, in
      // front of the fence, like every other standing thing.
      // v2.7.66: village ground — snow, fields, the winding road
      // (bare asphalt, snowy verges), paths to every door
      if (VIL) VIL.drawGround(ctx, t, viewRect);
      // snow ground (yard)
      ctx.fillStyle = '#eef4fb'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(180,200,225,0.35)';
      for (let i = 0; i < 40; i++) { const dx = (i * 137) % W, dy = (i * 251) % H; if (!vis(dx, dy, 60)) continue; ctx.beginPath(); ctx.ellipse(dx, dy, 40, 10, 0, 0, 7); ctx.fill(); }
      // v2.0.26: snowdrifts in the NW corner — the road bends away
      // east of here now, so the corner is just quiet snow.
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (const [dx, dy, dr] of [[62, 58, 34], [104, 96, 24], [48, 128, 26], [92, 168, 20]]) {
        if (!vis(dx, dy, 60)) continue;
        ctx.beginPath(); ctx.ellipse(dx, dy, dr, dr * 0.38, 0.3, 0, 7); ctx.fill();
      }
      // v2.0.26: ONE gravel road — diagonal from the driveway, then
      // a smooth bend north, out through the gate in the yard fence
      // (left side of the plot), across the corridor and through
      // the playground's south gate, ending inside the playground.
      // The diagonal no longer runs into the NW fence corner, and
      // the gate spur is part of the same ribbon, not a stub ending
      // in the snow next to the road.
      ctx.save(); ctx.translate(RC.x, RC.y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#9c8b74'; ctx.fillRect(-150, -ROAD_HALF, 590, 2 * ROAD_HALF); // v2.0.7 gravel (szuter), no markings; NW end at the bend
      drawGravelDots(ctx, GRAVEL_DIAG, vis); // v2.7.89 precomputed + culled
      ctx.restore();
      // the bend + gate run, same gravel, gate-width ribbon
      ctx.strokeStyle = '#9c8b74'; ctx.lineWidth = 94; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(238, 238);
      ctx.quadraticCurveTo(158, 178, ROAD_GAP.cx, 86);
      ctx.lineTo(ROAD_GAP.cx, -92);
      ctx.stroke();
      // gravel speckle along the bend and through both gates —
      // v2.0.27 same hash scatter as the diagonal, offset along the
      // ribbon normal so no stone spills onto the snow.
      drawGravelDots(ctx, GRAVEL_BEND, vis); // v2.7.89 precomputed + culled
      ctx.fillStyle = 'rgba(238,244,251,0.4)'; // light snow dusting at the gates
      ctx.beginPath(); ctx.ellipse(ROAD_GAP.cx, 2, 30, 44, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ROAD_GAP.cx, -70, 34, 30, 0, 0, 7); ctx.fill();
      // plot fence drawn OVER the road edges (v2.0.26) — the fence
      // segments stop at both gate gaps, so the road passes through
      // the gates and nowhere else; NW corner fence is unbroken.
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(14, H - 14); ctx.lineTo(14, 14); ctx.lineTo(ROAD_GAP.x0, 14); // road gate gap
      ctx.moveTo(ROAD_GAP.x1, 14); ctx.lineTo(GATE.x0, 14);
      ctx.moveTo(GATE.x1, 14); ctx.lineTo(W - 14, 14); ctx.lineTo(W - 14, COOP.y); // v2.0.29 fence stops at the coop annex
      ctx.moveTo(W - 14, COOP.y + COOP.h); ctx.lineTo(W - 14, H - 14); ctx.lineTo(14, H - 14);
      ctx.stroke();
      this._fieldFence(ctx, t, vis);
      this._driveway(ctx, vis);
      // short fence divider left of DOM + clotheslines just past it
      ctx.fillStyle = '#7a5230'; ctx.fillRect(290, 846, 210, 5);
      for (let fx = 290; fx <= 500; fx += 30) ctx.fillRect(fx - 2, 838, 5, 20);
      ctx.fillStyle = '#fff'; ctx.fillRect(290, 843, 210, 3);
      const lines = this.laundry || CLOTHESLINES;
      for (const line of lines) {
        if (!vis((line.x1 + line.x2) / 2, (line.y1 + line.y2) / 2, 320)) continue;
        const ang = Math.atan2(line.y2 - line.y1, line.x2 - line.x1);
        // posts follow the diagonal: each end at its own height
        ctx.fillStyle = '#6b4a2b';
        ctx.fillRect(line.x1 - 3, line.y1 - 4, 6, 56);
        ctx.fillRect(line.x2 - 3, line.y2 - 4, 6, 56);
        ctx.fillStyle = '#fff';
        ctx.fillRect(line.x1 - 4, line.y1 - 7, 8, 4);
        ctx.fillRect(line.x2 - 4, line.y2 - 7, 8, 4);
        // sagging diagonal rope
        ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.quadraticCurveTo((line.x1 + line.x2) / 2, (line.y1 + line.y2) / 2 + 13, line.x2, line.y2);
        ctx.stroke();
        line.items.forEach((it, k) => {
          const pos = laundryItemPos(line, k);
          const x = pos.x, y = pos.y;
          if (it.cut) { // v2.0.14: pegs + ragged remnant left on the line
            ctx.save(); ctx.translate(x, y); ctx.rotate(ang * 0.85);
            ctx.fillStyle = it.c;
            ctx.beginPath();
            ctx.moveTo(-it.w / 2, 0); ctx.lineTo(it.w / 2, 0); ctx.lineTo(it.w / 2 - 4, 7);
            ctx.lineTo(2, 3); ctx.lineTo(-4, 9); ctx.lineTo(-it.w / 2 + 3, 5);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#8a6a3a';
            ctx.fillRect(-it.w / 2 + 2, -4, 3, 6); ctx.fillRect(it.w / 2 - 5, -4, 3, 6);
            ctx.restore();
            return;
          }
          const sway = Math.sin(t * 2 + k * 1.3 + line.y1) * 0.045;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang * 0.85 + sway); // top edge follows the diagonal, hangs naturally
          ctx.fillStyle = it.c;
          if (it.kind === 'shirt') {
            ctx.fillRect(-it.w / 2, 0, it.w, it.h);
            ctx.fillRect(-it.w / 2 - 7, 2, 8, 13); ctx.fillRect(it.w / 2 - 1, 2, 8, 13); // sleeves
          } else if (it.kind === 'pants') {
            ctx.fillRect(-it.w / 2, 0, it.w, 9);
            ctx.fillRect(-it.w / 2, 9, it.w / 2 - 2, it.h - 9);
            ctx.fillRect(2, 9, it.w / 2 - 2, it.h - 9); // two legs
          } else if (it.kind === 'dress') {
            ctx.beginPath();
            ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(it.w / 2, it.h); ctx.lineTo(-it.w / 2, it.h);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-it.w / 2 + 3, it.h - 6, it.w - 6, 3);
          } else if (it.kind === 'sheet') {
            ctx.fillRect(-it.w / 2, 0, it.w, it.h);
            ctx.fillStyle = it.c2; ctx.fillRect(-it.w / 2, it.h - 7, it.w, 4);
          } else if (it.kind === 'socks') {
            ctx.fillRect(-9, 0, 7, it.h); ctx.fillRect(-9, it.h - 5, 11, 5);
            ctx.fillRect(3, 0, 7, it.h - 3); ctx.fillRect(3, it.h - 8, 11, 5);
          } else { // towel with stripes
            ctx.fillRect(-it.w / 2, 0, it.w, it.h);
            ctx.fillStyle = it.c2;
            ctx.fillRect(-it.w / 2, 5, it.w, 4); ctx.fillRect(-it.w / 2, it.h - 8, it.w, 4);
          }
          ctx.fillStyle = '#8a6a3a'; // pegs
          ctx.fillRect(-it.w / 2 + 2, -4, 3, 6); ctx.fillRect(it.w / 2 - 5, -4, 3, 6);
          ctx.restore();
        });
      }
      // v2.0.15: no "CLOTHESLINES" sign — you can see they're clothes.
      // v2.0.14: cut laundry tumbling down / crumpled on the snow
      for (const f of this.fallenLaundry || []) {
        if (!vis(f.x, f.y, 80)) continue;
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.landed ? f.rot * 0.15 : f.rot);
        if (f.landed) { ctx.fillStyle = 'rgba(120,140,170,0.35)'; ctx.beginPath(); ctx.ellipse(0, f.it.h * 0.32, f.it.w * 0.62, 6, 0, 0, 7); ctx.fill(); }
        ctx.fillStyle = f.it.c;
        const squash = f.landed ? 0.45 : 1;
        ctx.fillRect(-f.it.w / 2, 0, f.it.w, f.it.h * squash);
        if (f.it.c2) { ctx.fillStyle = f.it.c2; ctx.fillRect(-f.it.w / 2, f.it.h * squash - 5, f.it.w, 3); }
        ctx.restore();
      }
      // v2.0.43: three road pines are Kamil's decorated trees now
      // (drawn in the entity layer); skip the plain pine under them.
      for (const pn of PINES) {
        if (!vis(pn.x, pn.y, 120)) continue;
        if (KAMIL_TREE_PTS.has(pn.x + ',' + pn.y)) continue;
        this._pine(ctx, pn.x, pn.y);
      }
      // v2.0.27 footprints: Nathaniel's boots + dogs' paws, rotated
      // along travel, fading out over a few seconds. Ground layer —
      // always under the characters who made them.
      for (const f of this.prints) {
        if (!vis(f.x, f.y, 40)) continue;
        const a = Math.min(0.42, f.life / 6 * 0.42);
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang || 0); ctx.scale(f.s || 1, f.s || 1);
        ctx.fillStyle = 'rgba(110,135,175,' + a + ')';
        if (f.kind === 'paw') {
          ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 2.6, 0, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(3.4, -2.6, 1.3, 0, 7); ctx.arc(4.2, 0, 1.3, 0, 7); ctx.arc(3.4, 2.6, 1.3, 0, 7); ctx.fill();
        } else if (f.kind === 'hoof') { // cloven boar hoof
          ctx.beginPath(); ctx.ellipse(0, -2.4, 4.2, 1.9, 0.25, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.ellipse(0, 2.4, 4.2, 1.9, -0.25, 0, 7); ctx.fill();
        } else {
          ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.1, 0, 0, 7); ctx.fill(); // boot sole
          ctx.beginPath(); ctx.ellipse(-5.5, 0, 2.2, 2.7, 0, 0, 7); ctx.fill(); // heel
        }
        ctx.restore();
      }
      // frozen round pool
      if (vis(POOL.x, POOL.y, 170)) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(POOL.x, POOL.y, POOL.r + 12, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(POOL.x - 30, POOL.y - 30, 10, POOL.x, POOL.y, POOL.r);
      g.addColorStop(0, '#e6fbff'); g.addColorStop(1, '#7cc4e8'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(POOL.x, POOL.y, POOL.r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(POOL.x - 50, POOL.y - 20); ctx.lineTo(POOL.x + 10, POOL.y - 55); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.4 * Math.sin(t * 3)) + ')'; ctx.beginPath(); ctx.arc(POOL.x + 30, POOL.y - 40, 4, 0, 7); ctx.fill();
      // v2.0.18: ice cracks + Nathaniel's fading skate trails on the pool
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
      for (const cr of [[-58, 34, -20, 12, 14, 26], [36, 52, 52, 22, 74, 30], [-16, -66, 2, -40, -8, -14]]) {
        ctx.beginPath(); ctx.moveTo(POOL.x + cr[0], POOL.y + cr[1]); ctx.lineTo(POOL.x + cr[2], POOL.y + cr[3]); ctx.lineTo(POOL.x + cr[4], POOL.y + cr[5]); ctx.stroke();
      }
      }
      for (const tr of (this.iceTrails || [])) {
        if (!vis(tr.x, tr.y, 40)) continue;
        ctx.save(); ctx.translate(tr.x, tr.y); ctx.rotate(tr.ang);
        ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.75, tr.life / 2.6 * 0.75) + ')';
        ctx.beginPath(); ctx.ellipse(0, -4, 11, 2.2, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, 4, 11, 2.2, 0, 0, 7); ctx.fill();
        ctx.restore();
      }
      // v2.0.21: the big public rink on the field — snowy rim, glassy
      // blue ice, cracks and skate scratches. Forest behind it.
      for (const pn of FOREST_PINES) if (vis(pn.x, pn.y, 120)) this._pine(ctx, pn.x, pn.y);
      if (rectVis(620, -660, 820, 560, 80)) {
      ctx.beginPath();
      ICE_FIELD.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
      ctx.closePath();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.stroke();
      const ig = ctx.createLinearGradient(720, -620, 1400, -120);
      ig.addColorStop(0, '#e2f7ff'); ig.addColorStop(0.55, '#a8dcf5'); ig.addColorStop(1, '#74bde6');
      ctx.fillStyle = ig; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
      for (const cr of [[830, -470, 905, -440, 960, -462], [1150, -380, 1225, -350, 1280, -372], [920, -230, 990, -208, 1050, -226], [1060, -540, 1120, -516, 1180, -534]]) {
        ctx.beginPath(); ctx.moveTo(cr[0], cr[1]); ctx.lineTo(cr[2], cr[3]); ctx.lineTo(cr[4], cr[5]); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 16; i++) {
        const sx = 800 + ((i * 97) % 520), sy = -540 + ((i * 61) % 360);
        if (!onIceField(sx, sy)) continue;
        ctx.beginPath(); ctx.arc(sx, sy, 18 + (i % 3) * 9, 0.3, 2.4); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,' + (0.45 + 0.35 * Math.sin(t * 3.4)) + ')';
      ctx.beginPath(); ctx.arc(1210, -470, 4, 0, 7); ctx.arc(880, -320, 3.2, 0, 7); ctx.arc(1040, -180, 3, 0, 7); ctx.fill();
      }
      // v2.0.43: lamp glow pools on the ground; the posts themselves
      // draw in the depth-sorted entity layer (below) so Nathaniel
      // and his sled pass behind a lamp, never over it.
      for (const lp of RINK_LAMPS) if (vis(lp.x, lp.y, 160)) this._lampGlow(ctx, lp.x, lp.y, t);
      // benches around the rink, mushroom sign + patch
      for (const [bx, by] of [[652, -368], [1448, -410]]) if (vis(bx, by, 120)) this._bench(ctx, bx, by);
      for (const m of this.mushrooms || []) if (!m.picked && vis(m.x, m.y, 80)) this._mushroom(ctx, m, t);
      // DOM along the bottom: snowy roof + front wall band facing the yard
      const hs = SOLIDS[0];
      if (rectVis(hs.x, hs.y, hs.w, hs.h, 160)) {
      ctx.fillStyle = '#6d4034'; ctx.fillRect(hs.x, hs.y, hs.w, hs.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2;
      for (let ry = hs.y + 86; ry < hs.y + hs.h; ry += 24) { ctx.beginPath(); ctx.moveTo(hs.x, ry); ctx.lineTo(hs.x + hs.w, ry); ctx.stroke(); }
      ctx.fillStyle = '#f4f8ff';
      for (const [sx, sy, sw, sh] of [[520, 930, 200, 40], [780, 960, 260, 50], [560, 1030, 300, 40], [1000, 1040, 200, 36], [1060, 930, 120, 30]]) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(sx, sy, sw, sh, 16); else ctx.rect(sx, sy, sw, sh); ctx.fill(); }
      ctx.fillStyle = '#d28a62'; ctx.fillRect(hs.x, hs.y, hs.w, 66);               // wall facing the yard
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(hs.x, hs.y + 66, hs.w, 6);  // eave shadow
      ctx.fillStyle = '#fff'; ctx.fillRect(hs.x - 4, hs.y - 5, hs.w + 8, 7);       // snow along the wall base
      for (const wx of [545, 830, 950, 1070]) { // v2.0.14: windows clear of the left-of-centre door (x:730)
        ctx.fillStyle = '#4a2a15'; ctx.fillRect(wx - 3, hs.y + 12, 58, 40);
        ctx.fillStyle = 'rgba(255,226,140,' + (0.85 + 0.1 * Math.sin(t * 2 + wx)) + ')'; ctx.fillRect(wx, hs.y + 15, 52, 34);
        ctx.fillStyle = '#4a2a15'; ctx.fillRect(wx + 24, hs.y + 15, 4, 34); ctx.fillRect(wx, hs.y + 30, 52, 3);
        ctx.fillStyle = '#fff'; ctx.fillRect(wx - 4, hs.y + 52, 60, 4);
      }
      this._porch(ctx, t);
      this._door(ctx, DOOR.x, hs.y, t);
      }
      // v2.0.16: hammock corner (secret star first, peeking from behind
      // the Christmas tree), then pens, barn and the unlabelled shed
      if (vis(1010, 800, 340)) this._hammockCorner(ctx, t);
      if (vis(SOLIDS[2].x + 90, SOLIDS[2].y + 60, 200)) this._pen(ctx, SOLIDS[2], 'Kajtek', this.dogs && this.dogs[0]);
      if (vis(SOLIDS[3].x + 90, SOLIDS[3].y + 60, 200)) this._pen(ctx, SOLIDS[3], 'Shrek', this.dogs && this.dogs[1]);
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
      if (vis(COOP.x + 130, COOP.y + 120, 260)) this._coop(ctx, t); // v2.0.29 annex east of the barn
      if (vis(BARN.x + 110, BARN.y + 168, 300)) this._barn(ctx, BARN);
      // warm threshold in the shared-wall passage, drawn over the seam
      if (vis(COOP_PASSAGE.x, COOP_PASSAGE.y + 30, 160)) {
      ctx.fillStyle = '#e8cf9e'; ctx.fillRect(COOP_PASSAGE.x - 4, COOP_PASSAGE.y, COOP_PASSAGE.w + 8, COOP_PASSAGE.h);
      ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.lineWidth = 1.5;
      for (let ty = COOP_PASSAGE.y + 10; ty < COOP_PASSAGE.y + COOP_PASSAGE.h; ty += 11) {
        ctx.beginPath(); ctx.moveTo(COOP_PASSAGE.x - 3, ty); ctx.lineTo(COOP_PASSAGE.x + COOP_PASSAGE.w + 3, ty); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,214,130,0.35)';
      ctx.fillRect(COOP_PASSAGE.x - 18, COOP_PASSAGE.y + 4, 18, COOP_PASSAGE.h - 8);
      }
      if (vis(SHED.x + 90, SHED.y + 70, 220)) this._shed(ctx, SHED);
      // bronze Audi (perpendicular to house)
      if (vis(SOLIDS[1].x + 60, SOLIDS[1].y + 60, 220)) this._audi(ctx, SOLIDS[1]);
      // traps
      for (const tr of this.traps) { // v2.0.25: thrown trap arcs through the air
        if (!vis(tr.x, tr.y, 90)) continue;
        if (tr.flyT > 0) {
          const f = 1 - tr.flyT / (tr.flyDur || 0.42);
          const lift = Math.sin(f * Math.PI) * 34;
          ctx.fillStyle = 'rgba(90,120,160,0.35)';
          ctx.beginPath(); ctx.ellipse(tr.x, tr.y + 6, 15, 5, 0, 0, 7); ctx.fill();
          ctx.save(); ctx.translate(tr.x, tr.y - lift); ctx.rotate(f * 5.5);
          this._trap(ctx, 0, 0, false, 0.95);
          ctx.restore();
        } else this._trap(ctx, tr.x, tr.y, tr.shut);
      }
      // sword on the snow
      if (this.sword.onGround && vis(this.sword.x, this.sword.y, 90)) {
        ctx.save(); ctx.translate(this.sword.x, this.sword.y); ctx.rotate(0.5 + Math.sin(t * 2) * 0.05);
        this._swordShape(ctx); ctx.restore();
        ctx.fillStyle = 'rgba(255,232,102,' + (0.35 + 0.3 * Math.sin(t * 4)) + ')'; ctx.beginPath(); ctx.arc(this.sword.x, this.sword.y, 26, 0, 7); ctx.fill();
      }
      // v2.0.40: flat remains of everything Nathaniel smashed —
      // snow piles and fort rubble in the ground layer, over the
      // snow/road but under every character, until Mr Fix-It
      // rebuilds them. (Prop splinters and cut laundry already
      // draw after the ground: ents / barn / shed / fallen laundry.)
      for (const f of FORTS) if (f.hp <= 0 && vis(f.x + f.w / 2, f.y, 200)) this._fort(ctx, f);
      for (const sf of SNOW_FIGURES) if (!sf.alive && vis(sf.x, sf.y, 120)) this._snowFigure(ctx, sf);
      // v2.7.66: village ground dressing (cemetery, fences, props
      // intact or forever-rubble, well, hedge) under the characters
      if (VIL) VIL.drawBack(ctx, t, VIL_DESTROYED, viewRect);
      // entities depth sorted
      const ents = [];
      for (const sf of SNOW_FIGURES) if (sf.alive && vis(sf.x, sf.y, 140)) ents.push({ y: sf.y, f: () => this._snowFigure(ctx, sf) }); // v2.0.19; v2.0.27 dead = ground layer
      // v2.0.25: playground forts + demolition props, yard tables/benches
      for (const f of FORTS) if (f.hp > 0 && vis(f.x + f.w / 2, f.y, 220)) ents.push({ y: f.y + f.h, f: () => this._fort(ctx, f) }); // v2.0.27 rubble = ground layer
      // v2.7.61: playground pines in the foreground layer (over
      // the fence), depth-sorted by trunk base like characters.
      for (const pn of PLAY_PINES) if (vis(pn.x, pn.y, 140)) ents.push({ y: pn.y + 12, f: () => this._pine(ctx, pn.x, pn.y) });
      for (const pr of PROPS) if (pr.play && vis(pr.x, pr.y, 140)) ents.push({ y: pr.y, f: () => this._prop(ctx, pr) });
      for (const tb of YARD_TABLES) if (vis(tb.x, tb.y, 140)) ents.push({ y: tb.y + 10, f: () => this._yardTable(ctx, tb) });
      for (const bn of YARD_BENCHES) if (vis(bn.x, bn.y, 140)) ents.push({ y: bn.y + bn.h, f: () => this._yardBench(ctx, bn) });
      if (vis(SLED_START.x, SLED_START.y, 200)) ents.push({ y: SLED_START.y + 16, f: () => this._sled(ctx, t) }); // v2.0.43 start flags only, no waiting sled
      // v2.0.43: rink lamps in front/behind by base depth — a boy or
      // sled above the base is covered by the lamp (behind it),
      // below the base they cover the lamp foot (in front of it).
      for (const lp of RINK_LAMPS) if (vis(lp.x, lp.y, 160)) ents.push({ y: lp.y + 4, f: () => this._lamp(ctx, lp.x, lp.y, t) });
      for (const km of this.kamils || []) {
        if (this.admin && this.admin.mode === 'reveal' && this.admin.revealId === km.id) continue; // v2.7.49 Kamil himself stands there
        if (!vis(km.x, km.y, 160)) continue;
        ents.push({ y: km.y + 6, f: () => this._kamil(ctx, km, t) });
      } // v2.0.43
      if (this.adminVisible() && vis(this.admin.x, this.admin.y, 160)) ents.push({ y: this.admin.y + 8, f: () => this._adminMan(ctx, t) }); // v2.7.49
      for (const s of STALLS) if (vis(s.x + s.w / 2, s.y, 240)) ents.push({ y: s.y + s.h, f: () => this._stall(ctx, s, t) }); // v2.0.21
      for (const par of PARENTS) if (vis(par.x, par.y, 140)) ents.push({ y: par.y, f: () => this._parent(ctx, par, t) }); // v2.0.21
      // v2.0.22: mushroom sign in the depth layer (base y+24) so it
      // never paints over a character standing behind/near it, and a
      // character in front correctly overlaps its post.
      if (vis(MUSHROOM_SIGN.x, MUSHROOM_SIGN.y, 180)) ents.push({ y: MUSHROOM_SIGN.y + 24, f: () => this._mushroomSign(ctx, t) });
      // v2.7.51: leaderboard board in the depth layer (base y+26),
      // same rule as the mushroom sign.
      if (vis(LEADERBOARD_SIGN.x, LEADERBOARD_SIGN.y, 200)) ents.push({ y: LEADERBOARD_SIGN.y + 26, f: () => this._leaderboardSign(ctx, t) });
      for (const d of this.dogs) if (vis(d.x, d.y, 140)) ents.push({ y: d.y, f: () => this._dog(ctx, d) });
      for (const h of this.chickens || []) if (vis(h.x, h.y, 120)) ents.push({ y: h.y, f: () => this._chicken(ctx, h, t) }); // v2.0.29
      for (const b of this.boars) if ((b.alive || b.down) && !b.loaded && vis(b.x, b.y, 160)) ents.push({ y: b.y, f: () => this._boar(ctx, b) }); // v2.0.29 loaded boar drawn ON the sled
      if (this.yardSled && this.yardSled.state !== 'gone' && vis(this.yardSled.x, this.yardSled.y, 180))
        ents.push({ y: this.yardSled.y + 6, f: () => this._yardSled(ctx, t) }); // v2.0.28
      for (const k of this.iceKids || []) if (vis(k.x, k.y, 140)) ents.push({ y: k.y, f: () => this._iceKid(ctx, k) }); // v2.0.21 field rink
      for (const k of this.playKids || []) if (vis(k.x, k.y, 140)) ents.push({ y: k.y, f: () => this._iceKid(ctx, k) }); // v2.0.25 playground
      if (this.cioci && vis(this.cioci.x, this.cioci.y, 160)) ents.push({ y: this.cioci.y, f: () => this._ciociVisitor(ctx, t) }); // v2.0.26
      if (this.remek && vis(this.remek.x, this.remek.y, 160)) ents.push({ y: this.remek.y, f: () => this._remek(ctx, t) }); // v2.0.35
      if (this.fixit && vis(this.fixit.x, this.fixit.y, 160)) ents.push({ y: this.fixit.y, f: () => this._fixit(ctx, t) }); // v2.0.39
      for (const g of this.girls || []) if (vis(g.x, g.y, 140)) ents.push({ y: g.y, f: () => this._girl(ctx, g, t) }); // v2.0.35
      // v2.7.66: the village in the depth layer — buildings/trees
      // by base y, villagers, dogs, deer, cars, the candy machine
      // (also in the barn, where Nathaniel finds it) and Mrs
      // Pani Jadzia in her shop doorway.
      if (VIL) {
        for (const item of VIL.frontItems(viewRect))
          ents.push({ y: item.y, f: () => item.draw(ctx, t) });
        for (const v of this.villagers || []) if (vis(v.x, v.y, 180))
          ents.push({ y: v.y, f: () => {
            VIL.drawPerson(ctx, v, t);
            if (v.job === 'barrow') { // wheelbarrow in front of him
              const bx = v.x + Math.cos(v.facing) * 34, by = v.y + Math.sin(v.facing) * 34;
              ctx.save(); ctx.translate(bx, by); ctx.rotate(v.facing);
              ctx.fillStyle = '#5e7a3a';
              ctx.beginPath(); ctx.ellipse(0, 0, 20, 13, 0, 0, 7); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.ellipse(-2, -2, 15, 8, 0, 0, 7); ctx.fill();
              ctx.fillStyle = '#2c2c30';
              ctx.beginPath(); ctx.arc(19, 0, 6, 0, 7); ctx.fill();
              ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 3.4;
              ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-30, -9);
              ctx.moveTo(-14, 8); ctx.lineTo(-30, 9); ctx.stroke();
              ctx.restore();
            }
            if (v.job === 'hens') { // hens pecking round her feet
              for (let i = 0; i < 4; i++) {
                const hx = v.x - 38 + ((i * 37 + Math.sin(t * 0.7 + i * 2) * 9) % 76);
                const hy = v.y + 16 + (i % 2) * 20 + Math.cos(t * 0.9 + i) * 5;
                const peck = Math.max(0, Math.sin(t * 3.4 + i * 1.7)) * 3;
                ctx.fillStyle = i % 2 ? '#c8642a' : '#f7f2e6';
                ctx.beginPath(); ctx.ellipse(hx, hy, 10, 7.5, 0, 0, 7); ctx.fill();
                ctx.beginPath(); ctx.arc(hx + 8, hy - 5 + peck, 4.6, 0, 7); ctx.fill();
                ctx.fillStyle = '#d9383a';
                ctx.beginPath(); ctx.arc(hx + 8, hy - 9 + peck, 2.6, 0, 7); ctx.fill();
                ctx.fillStyle = '#e8a13a';
                ctx.beginPath();
                ctx.moveTo(hx + 12, hy - 5 + peck); ctx.lineTo(hx + 17, hy - 3.6 + peck);
                ctx.lineTo(hx + 12, hy - 2.4 + peck); ctx.closePath(); ctx.fill();
              }
              ctx.fillStyle = '#e8c95e'; // scattered grain
              for (let i = 0; i < 12; i++)
                ctx.fillRect(-1356 + ((i * 53) % 84), -158 + ((i * 29) % 44), 2.6, 2.6);
            }
          } });
        for (const d of this.vdogs || []) if (vis(d.x, d.y, 140))
          ents.push({ y: d.y, f: () => VIL.drawDog(ctx, d, t) });
        if (this.deer && vis(this.deer.x, this.deer.y, 180)) ents.push({ y: this.deer.y, f: () => VIL.drawDeer(ctx, this.deer, t) });
        if (this.deer2 && vis(this.deer2.x, this.deer2.y, 180)) ents.push({ y: this.deer2.y, f: () => VIL.drawDeer(ctx, this.deer2, t) });
        for (const car of this.cars || []) if (vis(car.x, car.y, 220))
          ents.push({ y: car.y + 14, f: () => VIL.drawCar(ctx, car, t) });
        if (this.machine && vis(this.machine.x, this.machine.y, 180))
          ents.push({ y: this.machine.y + 8, f: () => VIL.drawCandyMachine(ctx, this.machine, t, {
            hasSugar: !!(this.candy && this.candy.hasSugar),
            placed: this.machine.state === 'placed',
            carried: this.machine.state === 'carried',
            spinning: this.machine.state === 'placed' && !!(this.candy && this.candy.hasSugar),
          }) });
        if (vis(VIL.SHOP.doorX, VIL.SHOP.doorY, 200)) ents.push({ y: VIL.SHOP.doorY + 2, f: () =>
          VIL.drawShopkeeper(ctx, VIL.SHOP.doorX - 38, VIL.SHOP.doorY - 8, t) });
      }
      ents.push({ y: this.p.y, f: () => this._player(ctx) });
      ents.sort((a, b) => a.y - b.y).forEach((e) => e.f());
      // v2.7.70: the candy-machine rope over cart and boy alike,
      // grip knot to mitten, so the string always reads
      if (VIL && VIL.drawCandyRope && this.machine && this.machine.state === 'carried')
        VIL.drawCandyRope(ctx, this.machine, this.p, t);
      // v2.0.19: flying / landed snow chunks from smashed figures
      for (const c of this.snowChunks || []) { if (!vis(c.x, c.y, 60)) continue;
        ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.95, c.life) + ')';
        ctx.strokeStyle = 'rgba(150,180,215,' + Math.min(0.7, c.life) + ')'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill(); ctx.stroke();
      }
      // v2.0.25: snowballs in flight (arc scale + ground shadow)
      for (const b of this.snowballs || []) { if (!vis(b.x, b.y, 60)) continue;
        const f = Math.min(1, b.t / (b.dur || 0.6));
        const lift = Math.sin(f * Math.PI) * 26;
        ctx.fillStyle = 'rgba(90,120,160,0.35)';
        ctx.beginPath(); ctx.ellipse(b.x, b.y + 16, 8, 3.4, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(150,180,215,0.9)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(b.x, b.y - lift, 7.5, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(190,215,240,0.8)';
        ctx.beginPath(); ctx.arc(b.x + 2.5, b.y - lift + 2.5, 3, 0, 7); ctx.fill();
      }
      for (const f of this.fx) { if (!vis(f.x, f.y, 60)) continue; ctx.fillStyle = f.c; ctx.font = '14px sans-serif'; ctx.fillText('✦', f.x, f.y); }
      for (const tx of this.texts) { if (!vis(tx.x, tx.y, 120)) continue; ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(tx.t, tx.x, tx.y); ctx.fillStyle = tx.c; ctx.fillText(tx.t, tx.x, tx.y); }
      if (this.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble) global.Characters.drawSpeechBubble(ctx, this.bubble, this.p.x, this.p.y - 52, 'normal');
      // v2.7.82: speech bubbles stay in their own scene. Yard
      // people (Remek, the girls, Mr Fix-It, Kamil the admin)
      // never bubble into the village, villagers never bubble
      // onto the yard, and Cioci only bubbles on the same side
      // of the gate as Nathaniel — she crosses with him, so her
      // village lines still show. drawSpeechBubble itself also
      // refuses off-screen speakers now, so a bubble can no
      // longer be clamped onto the screen from far away.
      const playerVillage = this.inVillage(this.p.x, this.p.y);
      // v2.0.26: Cioci's bubble (text only, no voice)
      if (this.cioci && this.cioci.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble &&
          this.inVillage(this.cioci.x, this.cioci.y) === playerVillage)
        global.Characters.drawSpeechBubble(ctx, this.cioci.bubble, this.cioci.x, this.cioci.y - 56, 'normal');
      // v2.0.35: Remek + girls bubbles (voice plays through the mixer)
      if (global.Characters && global.Characters.drawSpeechBubble) {
        if (!playerVillage) {
          if (this.remek && this.remek.bubbleT > 0)
            global.Characters.drawSpeechBubble(ctx, this.remek.bubble, this.remek.x, this.remek.y - 58,
              this.remek.kurdeT > 0 ? 'kurde' : 'normal');
          for (const g of this.girls || [])
            if (g.bubbleT > 0)
              global.Characters.drawSpeechBubble(ctx, g.bubble, g.x, g.y - 54, 'normal');
          if (this.fixit && this.fixit.bubbleT > 0)
            global.Characters.drawSpeechBubble(ctx, this.fixit.bubble, this.fixit.x, this.fixit.y - 60, 'normal');
          if (this.adminVisible() && this.admin.bubbleT > 0)
            global.Characters.drawSpeechBubble(ctx, this.admin.bubble, this.admin.x, this.admin.y - 66, 'normal'); // v2.7.49
        } else {
          for (const v of this.villagers || []) // v2.7.66
            if (v.bubbleT > 0)
              global.Characters.drawSpeechBubble(ctx, v.bubble, v.x, v.y - 58, 'normal');
        }
      }
      // v2.0.27 snowfall: sparse soft flakes drifting over the yard
      for (const f of this.flakes) { if (!vis(f.x, f.y, 30)) continue; ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
      ctx.restore();
      // v2.7.67: village scene load fade (screen space)
      if (this.sceneFadeT > 0) {
        ctx.fillStyle = 'rgba(8,22,34,' + (0.88 * this.sceneFadeT / 0.55).toFixed(3) + ')';
        ctx.fillRect(0, 0, vw, vh);
      }

      // v2.7.56 HUD: ONLY the energy pill on screen — a slim glass
      // pill in the same style as the DOM HUD pills, parked at the
      // top centre (landscape HUD keeps the centre free: timer and
      // stealth moved to the right cluster in style.css). All the
      // achievement stats that used to sprawl under it are gone
      // from the screen; they live on the LEADERBOARD board now.
      // Live status that is not a stat stays as tiny chips under
      // the pill: boost timers and the RUN HOME warning.
      const padTop = view ? view.padTop : 165;
      const landscape = vw > vh;
      // v2.7.57: the pill scales with the UI (--ui-scale twin in
      // view.uiScale), so it matches the DOM HUD on big screens.
      const ui = (view && view.uiScale) || 1;
      const bw = landscape ? Math.min(190 * ui, vw * 0.23) : Math.min(212 * ui, vw - 72);
      const bh = 24 * ui, bx = (vw - bw) / 2 - (landscape && vw < 1100 ? 36 * ui : 0);
      const by = landscape ? (vw < 760 ? 50 : 9 * ui) : Math.max(88 * ui, padTop - 72 * ui);
      const rr = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      };
      ctx.save();
      // v2.7.89: painted shadow, not shadowBlur — canvas blur
      // shadows are notoriously slow on mobile GPUs and this
      // pill is on screen every frame outdoors.
      rr(bx, by + 3, bw, bh, bh / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.fill();
      rr(bx, by, bw, bh, bh / 2);
      ctx.fillStyle = 'rgba(12,29,23,0.82)'; ctx.fill();
      ctx.strokeStyle = this.energy <= 30
        ? 'rgba(255,110,110,' + (0.65 + 0.35 * Math.sin(this.time * 6)) + ')'
        : 'rgba(255,222,130,0.45)';
      ctx.lineWidth = 1.5; ctx.stroke();
      // track + gradient fill, clipped inside the pill
      rr(bx + 3 * ui, by + 3 * ui, bw - 6 * ui, bh - 6 * ui, (bh - 6 * ui) / 2);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
      const e = Math.max(0, Math.min(1, this.energy / 100));
      if (e > 0.01) {
        ctx.save();
        rr(bx + 3 * ui, by + 3 * ui, bw - 6 * ui, bh - 6 * ui, (bh - 6 * ui) / 2); ctx.clip();
        const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
        if (this.energy <= 30) { grad.addColorStop(0, '#d9383a'); grad.addColorStop(1, '#ff7a5c'); }
        else if (this.energy <= 55) { grad.addColorStop(0, '#f2991f'); grad.addColorStop(1, '#ffcf4a'); }
        else { grad.addColorStop(0, '#2e9e5b'); grad.addColorStop(1, '#7be382'); }
        ctx.fillStyle = grad;
        ctx.fillRect(bx + 3 * ui, by + 3 * ui, (bw - 6 * ui) * e, bh - 6 * ui);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(bx + 3 * ui, by + 3 * ui, (bw - 6 * ui) * e, (bh - 6 * ui) / 2);
        ctx.restore();
      }
      // gold bolt medallion, echoing the euro coin in the HUD
      ctx.beginPath(); ctx.arc(bx + 15 * ui, by + bh / 2, 8.5 * ui, 0, 7);
      ctx.fillStyle = '#ffcf4a'; ctx.fill();
      ctx.strokeStyle = '#9e5d00'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#4d2c00'; ctx.font = '900 ' + (10 * ui) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('⚡', bx + 15 * ui, by + bh / 2 + 0.5);
      ctx.fillStyle = '#fff8eb';
      ctx.font = '700 ' + (12.5 * ui) + 'px Fredoka, Nunito, sans-serif';
      ctx.fillText('ENERGY ' + Math.round(this.energy) + '%', bx + bw / 2 + 8 * ui, by + bh / 2 + 0.5);
      ctx.restore();
      ctx.textBaseline = 'alphabetic';
      // live-status chips (not stats): flee warning / boost timers
      const chips = [];
      if (this.fleeing) chips.push('🏃 RUN HOME!');
      if (this.speedBoostT > 0) chips.push('🍬💨 ' + Math.ceil(this.speedBoostT) + 's');
      if (this.warmT > 0) chips.push('☕🧣 ' + Math.ceil(this.warmT) + 's');
      if (chips.length) {
        ctx.font = '800 ' + (12 * ui) + 'px Fredoka, Nunito, sans-serif';
        const label = chips.join('   ');
        const cw = ctx.measureText(label).width + 22 * ui;
        const cx0 = bx + (bw - cw) / 2, cy0 = by + bh + 5 * ui;
        ctx.save();
        rr(cx0, cy0, cw, 20 * ui, 10 * ui);
        ctx.fillStyle = this.fleeing ? 'rgba(120,20,20,0.88)' : 'rgba(12,29,23,0.78)';
        ctx.fill();
        ctx.strokeStyle = this.fleeing ? 'rgba(255,150,130,0.8)' : 'rgba(255,222,130,0.4)';
        ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = this.fleeing ? '#ffe866' : '#fff8eb';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, bx + bw / 2, cy0 + 10.5 * ui);
        ctx.restore();
        ctx.textBaseline = 'alphabetic';
      }
      // v2.0.44: discovery pixelation — only AFTER Kamil appeared
      // and waved; brief (~1.15 s, peak mid-way), then melts back.
      if (this.kamilPixelT > 0 && ctx.canvas) {
        const prog = 1 - this.kamilPixelT / (this.kamilPixelDur || 1.15);
        const block = 1 + Math.round(15 * Math.sin(Math.PI * Math.min(1, prog)));
        if (block > 1) {
          const cw = ctx.canvas.width, ch = ctx.canvas.height;
          if (!this._pixelCanvas) this._pixelCanvas = document.createElement('canvas');
          const pc = this._pixelCanvas;
          pc.width = Math.max(2, Math.ceil(cw / block));
          pc.height = Math.max(2, Math.ceil(ch / block));
          const pctx = pc.getContext('2d');
          pctx.imageSmoothingEnabled = false;
          pctx.drawImage(ctx.canvas, 0, 0, pc.width, pc.height);
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(pc, 0, 0, cw, ch);
          ctx.restore();
        }
      }
    }
    _door(ctx, cx, top, t) {
      // v2.7.54: THE same single front door as inside (map.js
      // FRONT_DOOR): slab 68 wide in an 82 frame, two stacked
      // panels, frosted glass in the top panel, Christmas wreath
      // in the middle, brass knob on the east edge, 68-wide
      // WELCOME mat. Only the facade band is taller out here.
      const FD = FRONT_DOOR;
      ctx.fillStyle = '#4a2a15'; ctx.fillRect(cx - FD.frameW / 2, top - 2, FD.frameW, 68);
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(cx - FD.slabW / 2, top + 2, FD.slabW, 64);
      ctx.strokeStyle = '#5e3a1b'; ctx.lineWidth = 2;
      ctx.strokeRect(cx - 26, top + 8, 52, 24); ctx.strokeRect(cx - 26, top + 38, 52, 22);
      ctx.fillStyle = 'rgba(190, 225, 255, 0.75)'; ctx.fillRect(cx - 20, top + 12, 40, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(cx - FD.slabW / 2 + 1, top + 3, FD.slabW - 2, 3);
      // Christmas wreath in the middle — same as inside
      ctx.strokeStyle = '#1f6b3a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, top + 34, FD.wreathR, 0, 7); ctx.stroke();
      ctx.fillStyle = '#d9383a';
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * FD.wreathR, top + 34 + Math.sin(a) * FD.wreathR, 2, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(cx, top + 46); ctx.lineTo(cx - 6, top + 40); ctx.lineTo(cx + 6, top + 40); ctx.closePath(); ctx.fill(); // bow
      ctx.fillStyle = '#b8892c'; ctx.fillRect(cx + 24, top + 28, 5, 13);
      ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(cx + 26.5, top + 34, 3.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6318'; ctx.lineWidth = 1; ctx.stroke();
      // warm porch lamp east of the frame, clear of the east rail
      ctx.fillStyle = 'rgba(255,214,130,' + (0.35 + 0.1 * Math.sin(t * 3)) + ')'; ctx.beginPath(); ctx.arc(cx + 54, top + 16, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(cx + 54, top + 16, 5, 0, 7); ctx.fill();
      // WELCOME mat is part of _porch (same both sides of the door)
    }
    _pine(ctx, x, y) {
      ctx.fillStyle = 'rgba(40,60,90,0.18)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 12, 18, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3c22'; ctx.fillRect(x - 3, y, 6, 12);
      for (const [ty, hw, hh] of [[-6, 21, 22], [-20, 16, 20], [-33, 11, 17]]) {
        ctx.fillStyle = '#1f6b3a'; ctx.beginPath(); ctx.moveTo(x, y + ty - hh); ctx.lineTo(x - hw, y + ty + 6); ctx.lineTo(x + hw, y + ty + 6); ctx.fill();
        // v2.0.44: lightly grey tips/snow so trees read against snow
        ctx.fillStyle = '#cfd8e4'; ctx.beginPath(); ctx.moveTo(x, y + ty - hh); ctx.lineTo(x - hw * 0.45, y + ty - hh * 0.45); ctx.lineTo(x + hw * 0.45, y + ty - hh * 0.45); ctx.fill();
        ctx.fillRect(x - hw + 3, y + ty + 3, hw * 2 - 6, 2.5);
      }
    }
    _pen(ctx, s, name, dg) {
      ctx.fillStyle = '#dfe7ef'; ctx.fillRect(s.x, s.y, s.w, s.h);
      const gx = penCx(s), gy = s.y + s.h;
      const gate = penGateOf(s);
      const open = !!(gate && gate.open); // v2.0.23: drawn from the real gate state
      // fence border: south side stops at the gate gap when open
      ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, gy); ctx.lineTo(s.x, s.y); ctx.lineTo(s.x + s.w, s.y); ctx.lineTo(s.x + s.w, gy);
      if (open) {
        ctx.moveTo(s.x, gy); ctx.lineTo(gx - 28, gy);
        ctx.moveTo(gx + 28, gy); ctx.lineTo(s.x + s.w, gy);
      } else { ctx.moveTo(s.x, gy); ctx.lineTo(s.x + s.w, gy); }
      ctx.stroke();
      ctx.lineWidth = 3;
      for (let x = s.x; x <= s.x + s.w; x += 22) {
        ctx.beginPath(); ctx.moveTo(x, s.y); ctx.lineTo(x, s.y + 8); ctx.stroke();
        if (!(open && x > gx - 30 && x < gx + 30)) { // no fence ticks across the open lane
          ctx.beginPath(); ctx.moveTo(x, gy - 8); ctx.lineTo(x, gy); ctx.stroke();
        }
      }
      // v2.0.21: gate in the south fence — shut with a latch while the
      // dog is penned, swung flat against the outside fence once open,
      // so the lane itself is visibly (and really) clear.
      if (open) {
        ctx.fillStyle = 'rgba(120,140,170,0.5)';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(gx - 8 + (i % 2) * 16, gy + 14 + i * 11, 4.5, 2.6, 0, 0, 7); ctx.fill(); }
        ctx.save(); ctx.translate(gx + 28, gy); ctx.rotate(0.24);
        ctx.fillStyle = '#a8763e'; ctx.fillRect(0, -5, 54, 10);
        ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2.5; ctx.strokeRect(0, -5, 54, 10);
        for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * 14, -5); ctx.lineTo(i * 14, 5); ctx.stroke(); }
        ctx.restore();
      } else {
        ctx.fillStyle = '#c8a070';
        ctx.fillRect(gx - 28, gy - 7, 56, 14);
        ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2.5;
        ctx.strokeRect(gx - 28, gy - 7, 56, 14);
        for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(gx - 28 + i * 14, gy - 7); ctx.lineTo(gx - 28 + i * 14, gy + 7); ctx.stroke(); }
        ctx.fillStyle = '#37474f'; ctx.fillRect(gx + 16, gy - 4, 9, 8); // latch
        ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(gx + 20, gy, 2.4, 0, 7); ctx.fill();
      }
      // v2.0.23: name board inside the south-west corner, clear of the gate
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(s.x + 12, gy - 26, 60, 18);
      ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2; ctx.strokeRect(s.x + 12, gy - 26, 60, 18);
      ctx.fillStyle = '#fff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(name.toUpperCase(), s.x + 42, gy - 13);
    }
    // v2.0.21: field fences (west/east) + the gate behind the snowmen,
    // swung open with posts and a snowy threshold.
    _fieldFence(ctx, t, vis) {
      if (vis && !vis(760, -400, 900)) return; // v2.7.89 off-screen fences
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      // east fence whole; west fence split by the playground gap
      ctx.beginPath(); ctx.moveTo(FIELD.right, FIELD.top + 6); ctx.lineTo(FIELD.right, FIELD.bottom); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(FIELD.x, FIELD.top + 6); ctx.lineTo(FIELD.x, PLAY_GAP_WEST.y0);
      ctx.moveTo(FIELD.x, PLAY_GAP_WEST.y1); ctx.lineTo(FIELD.x, FIELD.bottom);
      ctx.stroke();
      for (const fx of [FIELD.x, FIELD.right]) {
        ctx.fillStyle = '#6b4a2b';
        for (let fy = FIELD.top + 20; fy < FIELD.bottom; fy += 58) {
          if (fx === FIELD.x && fy > PLAY_GAP_WEST.y0 - 14 && fy < PLAY_GAP_WEST.y1) continue;
          ctx.fillRect(fx - 4, fy, 8, 16);
        }
        ctx.fillStyle = '#fff';
        for (let fy = FIELD.top + 20; fy < FIELD.bottom; fy += 58) {
          if (fx === FIELD.x && fy > PLAY_GAP_WEST.y0 - 14 && fy < PLAY_GAP_WEST.y1) continue;
          ctx.fillRect(fx - 5, fy - 3, 10, 4);
        }
      }
      // v2.0.25: playground fences (west/north/south with road gate)
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 5;
      ctx.beginPath();
      // v2.7.69: west fence split by the open village gate
      ctx.moveTo(36, -30); ctx.lineTo(36, -228);
      ctx.moveTo(36, -372); ctx.lineTo(36, -786); ctx.lineTo(600, -786);
      ctx.moveTo(36, -30); ctx.lineTo(ROAD_GAP.x0, -30);
      ctx.moveTo(ROAD_GAP.x1, -30); ctx.lineTo(600, -30);
      ctx.stroke();
      ctx.fillStyle = '#6b4a2b';
      for (let fy = -756; fy < -44; fy += 58) { if (fy > -388 && fy < -212) continue; ctx.fillRect(32, fy, 8, 16); }
      for (let fx = 66; fx < 592; fx += 58) ctx.fillRect(fx, -790, 8, 16);
      for (let fx = 52; fx < 592; fx += 58) {
        if (fx > ROAD_GAP.x0 - 14 && fx < ROAD_GAP.x1) continue;
        ctx.fillRect(fx, -34, 8, 16);
      }
      ctx.fillStyle = '#fff';
      for (let fy = -756; fy < -44; fy += 58) { if (fy > -388 && fy < -212) continue; ctx.fillRect(31, fy - 3, 10, 4); }
      for (let fx = 66; fx < 592; fx += 58) ctx.fillRect(fx - 1, -793, 10, 4);
      // gate posts + fully-open panels lying flat along the fences:
      // rink->playground panel flat inside the playground (north side),
      // road gate panel flat inside the yard along the north fence.
      const flatPanel = (x, y, len, ang) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.fillStyle = 'rgba(90,120,160,0.35)'; ctx.fillRect(2, -3, len, 13);
        ctx.fillStyle = '#a8763e'; ctx.fillRect(0, -6, len, 12);
        ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2.5; ctx.strokeRect(0, -6, len, 12);
        for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * (len / 5), -6); ctx.lineTo(i * (len / 5), 6); ctx.stroke(); }
        ctx.fillStyle = '#fff'; ctx.fillRect(0, -8, len, 3.5);
        ctx.restore();
      };
      flatPanel(FIELD.x - 14, PLAY_GAP_WEST.y0 - 8, 108, -Math.PI / 2 + 0.02);
      flatPanel(ROAD_GAP.x1 + 8, 27, 76, 0.02);
      // v2.0.26: playground south gate panel swung fully open too,
      // flat inside the playground west of the road — both gates on
      // the road read as open gates, passage completely clear.
      flatPanel(ROAD_GAP.x0 - 84, -44, 76, -0.02);
      for (const [gx, gy] of [[36, -372], [36, -228],
                              [FIELD.x, PLAY_GAP_WEST.y0], [FIELD.x, PLAY_GAP_WEST.y1],
                              [ROAD_GAP.x0, 14], [ROAD_GAP.x1, 14],
                              [ROAD_GAP.x0, -30], [ROAD_GAP.x1, -30]]) {
        ctx.fillStyle = '#5e3a1b'; ctx.fillRect(gx - 7, gy - 12, 14, 26);
        ctx.fillStyle = '#fff'; ctx.fillRect(gx - 8, gy - 15, 16, 5);
      }
      // gate posts + open gate door (into the field)
      for (const gx of [GATE.x0, GATE.x1]) {
        ctx.fillStyle = '#5e3a1b'; ctx.fillRect(gx - 7, GATE.y - 12, 14, 26);
        ctx.fillStyle = '#fff'; ctx.fillRect(gx - 8, GATE.y - 15, 16, 5);
      }
      // v2.0.25: the rink gate is FULLY open, swung inward to the
      // yard and flat against the fence on the Kajtek (east) side —
      // the passage is completely clear and you can walk over the
      // panel where it lies along the fence. No more ajar panel
      // sticking into the gateway to climb over.
      ctx.save(); ctx.translate(GATE.x1 + 6, GATE.y + 13); ctx.rotate(0.02);
      ctx.fillStyle = 'rgba(90,120,160,0.35)';
      ctx.fillRect(2, -3, GATE.x1 - GATE.x0 - 6, 13);
      ctx.fillStyle = '#a8763e'; ctx.fillRect(0, -6, GATE.x1 - GATE.x0 - 10, 12);
      ctx.strokeStyle = '#6e4326'; ctx.lineWidth = 2.5;
      ctx.strokeRect(0, -6, GATE.x1 - GATE.x0 - 10, 12);
      for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * 16, -6); ctx.lineTo(i * 16, 6); ctx.stroke(); }
      ctx.fillStyle = '#37474f'; ctx.fillRect(2, -3, 8, 6); // hinge strap
      ctx.fillStyle = '#fff'; ctx.fillRect(0, -8, GATE.x1 - GATE.x0 - 10, 3.5); // snow on the panel edge
      ctx.restore();
      ctx.fillStyle = 'rgba(255,214,130,' + (0.35 + 0.12 * Math.sin(t * 3)) + ')';
      ctx.beginPath(); ctx.arc(GATE.x1, GATE.y - 22, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2a18'; ctx.fillRect(GATE.x1 - 5, GATE.y - 30, 10, 13);
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(GATE.x1 - 3, GATE.y - 27, 6, 7);
    }
    _lampGlow(ctx, x, y, t) {
      ctx.fillStyle = 'rgba(255,214,130,' + (0.3 + 0.1 * Math.sin(t * 2.6 + x)) + ')';
      ctx.beginPath(); ctx.arc(x, y - 44, 30, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,130,0.16)';
      ctx.beginPath(); ctx.ellipse(x, y + 4, 34, 10, 0, 0, 7); ctx.fill();
    }
    _lamp(ctx, x, y, t) {
      ctx.fillStyle = '#37474f'; ctx.fillRect(x - 3, y - 42, 6, 46);
      ctx.fillStyle = '#26303a'; ctx.beginPath(); ctx.ellipse(x, y + 3, 8, 3.4, 0, 0, 7); ctx.fill(); // v2.0.43 small base foot = the collision point
      ctx.fillStyle = '#26303a'; ctx.fillRect(x - 8, y - 56, 16, 16);
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 5, y - 53, 10, 10);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y - 57, 10, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(90,120,160,0.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 5, 13, 4.5, 0, 0, 7); ctx.fill();
    }
    _bench(ctx, x, y) {
      ctx.fillStyle = 'rgba(90,120,160,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 34, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(x - 32, y - 6, 64, 9); ctx.fillRect(x - 32, y + 6, 64, 7);
      ctx.fillStyle = '#6e4326'; ctx.fillRect(x - 26, y + 12, 7, 8); ctx.fillRect(x + 19, y + 12, 7, 8);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 32, y - 10, 64, 5);
    }
    // v2.0.25: snow fort wall — stacked snow blocks, cracks as it
    // takes hits, rubble pile once demolished.
    // v2.0.26: demolished = collapsed flat on the ground along the
    // wall's whole footprint: an irregular elongated pile of snow,
    // NO shadow (the pillar that cast it is gone) and no snow left
    // hanging at the pillar's centre — the old rubble only drew a
    // small blob mid-pillar with the shadow still at its foot.
    _fort(ctx, f) {
      // v2.7.61: the forts are proper Christmas snow-brick walls
      // now — rounded snow blocks, a bumpy snowball crest, little
      // end towers, a green garland with coloured bulbs and
      // icicles — not bare white rectangles/pillars. Everything
      // decorative is derived ONLY from the fort's own x/y (seed
      // below), never from Math.random or the clock, so when Mr
      // Fix-It rebuilds a demolished fort (hp back to 3, same
      // footprint) it comes back EXACTLY the same fort: same
      // bulb colours, same sparkles, same flag. Footprint,
      // collision and 3-hit rule are untouched.
      const seed = ((Math.round(f.x) * 7 + Math.round(f.y) * 13) % 5 + 5) % 5;
      const BULBS = ['#ff5252', '#ffd23e', '#3ec6ff', '#7be382', '#ff8fd0'];
      if (f.hp <= 0) {
        const horiz = f.w >= f.h;
        const len = horiz ? f.w : f.h, thick = horiz ? f.h : f.w;
        const settle = f.fallT > 0 ? 1 + (f.fallT / 0.5) * 0.7 : 1; // pile slumps flat as it lands
        const n = Math.max(5, Math.round(len / 16));
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n;
          const jitter = ((i * 37 + (horiz ? 11 : 23)) % 9) - 4;
          const bump = 0.75 + ((i * 53) % 40) / 100; // irregular lumps
          const bx = horiz ? f.x + u * f.w : f.x + f.w / 2 + jitter;
          const by = horiz ? f.y + f.h / 2 + jitter : f.y + u * f.h;
          const rx = (horiz ? (len / n) * 0.78 : thick * 0.58) * bump;
          const ry = (horiz ? thick * 0.4 : (len / n) * 0.78) * bump * settle; // v2.0.27 flat floor patch
          ctx.fillStyle = i % 2 ? '#f6faff' : '#e9f2fc'; // ground-snow tones, no volume outline
          ctx.beginPath(); ctx.ellipse(bx, by, rx, ry, 0, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(160,190,225,0.35)'; // faint trampled flecks in the pile
          ctx.beginPath(); ctx.ellipse(bx + rx * 0.3, by + ry * 0.25, rx * 0.32, ry * 0.3, 0, 0, 7); ctx.fill();
          // v2.7.61: the garland bulbs lie in the rubble where the
          // wall stood — same colours the rebuilt fort will wear.
          if (i % 2 === 0) {
            ctx.fillStyle = BULBS[(i + seed) % BULBS.length];
            ctx.beginPath(); ctx.arc(bx - rx * 0.35, by - ry * 0.2, 3, 0, 7); ctx.fill();
          }
        }
        return;
      }
      // v2.7.62: drawn as a STANDING wall in world orientation —
      // no more rotating a horizontal wall 90 degrees for the
      // side forts (that made crest, garland and icicles lie
      // sideways, like the wall had fallen over). The wall is
      // built from an axis (along its length) and a normal
      // (toward the middle of the snowball field): a pale top
      // face, a shaded front face standing up from the ground,
      // snowball crest along the top, garland draped down the
      // front face, little end towers and an upright flag.
      // Heights are lower than v2.7.61 and differ per fort.
      const horiz = f.w >= f.h;
      const L = horiz ? f.w : f.h;          // wall length
      const T = horiz ? f.h : f.w;          // wall thickness
      const rise = f.rise || 16;            // how high it stands
      const cx = f.x + f.w / 2, cy = f.y + f.h / 2;
      const ax = horiz ? 1 : 0, ay = horiz ? 0 : 1;              // along the wall
      const nx = horiz ? 0 : (cx < 314 ? 1 : -1), ny = horiz ? 1 : 0; // front faces the field centre
      const hl = L / 2, ht = T / 2;
      // u: along length, v: across thickness (front is +), up: height
      const pt = (u, v, up) => [cx + ax * u + nx * v, cy + ay * u + ny * v - up];
      const quad = (pts, fill, stroke) => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.8; ctx.stroke(); }
      };
      // v2.7.63: NO oval shadow/mound under the wall — those big
      // pale ellipses read as eggs lying under the forts. The wall
      // stands straight on the snow.
      // end caps (the short sides of the wall), slightly shaded
      for (const sd of [-1, 1]) {
        quad([pt(sd * hl, -ht, rise), pt(sd * hl, ht * 0.1, rise),
              pt(sd * hl, ht, 0), pt(sd * hl, -ht, 0)],
          '#dbeaf9', 'rgba(130,170,215,0.8)');
      }
      // front face: stands up from the ground to the crest line
      const faceTop = (u) => pt(u, ht * 0.1, rise);
      const faceBase = (u) => pt(u, ht, 0);
      const faceG = ctx.createLinearGradient(0, cy - rise - ht, 0, cy + ht + 4);
      faceG.addColorStop(0, '#ffffff'); faceG.addColorStop(0.55, '#eef6ff');
      faceG.addColorStop(1, '#c4dcf2');
      quad([faceTop(-hl), faceTop(hl), faceBase(hl), faceBase(-hl)],
        faceG, 'rgba(130,170,215,0.9)');
      // snow-brick seams on the front face, clipped inside it.
      // s runs 0 at the crest line to 1 at the ground.
      const facePt = (u, s2) => pt(u, ht * 0.1 + s2 * ht * 0.9, rise * (1 - s2));
      ctx.save();
      ctx.beginPath();
      [faceTop(-hl), faceTop(hl), faceBase(hl), faceBase(-hl)]
        .forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath(); ctx.clip();
      ctx.strokeStyle = 'rgba(150,190,230,0.8)'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      let [mx0, my0] = facePt(-hl, 0.52), [mx1, my1] = facePt(hl, 0.52);
      ctx.moveTo(mx0, my0); ctx.lineTo(mx1, my1); ctx.stroke();
      const bw = 26;
      for (let bu = -hl + bw; bu < hl - 3; bu += bw) {
        let [x0, y0] = facePt(bu, 0), [x1, y1] = facePt(bu, 0.52);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        [x0, y0] = facePt(bu - bw / 2, 0.52); [x1, y1] = facePt(bu - bw / 2, 1);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      ctx.restore(); // v2.7.63 foot-shade oval removed with the mound
      // top face: pale packed snow the crest sits on
      quad([pt(-hl, -ht, rise), pt(hl, -ht, rise),
            pt(hl, ht * 0.1, rise), pt(-hl, ht * 0.1, rise)],
        '#ffffff', 'rgba(150,190,230,0.85)');
      // Christmas garland draped down the front face, coloured
      // bulbs — colours fixed by the fort seed (rebuild-proof)
      const swags = Math.max(2, Math.round(L / 42));
      ctx.strokeStyle = '#1f7a44'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      for (let i = 0; i < swags; i++) {
        const u0 = -hl + 10 + (L - 20) * (i / swags);
        const u1 = -hl + 10 + (L - 20) * ((i + 1) / swags);
        ctx.beginPath();
        for (let j = 0; j <= 8; j++) {
          const fr = j / 8;
          const [gx, gy] = facePt(u0 + (u1 - u0) * fr, 0.24 + Math.sin(fr * Math.PI) * 0.3);
          j ? ctx.lineTo(gx, gy) : ctx.moveTo(gx, gy);
        }
        ctx.stroke();
        for (let j = 0; j <= 3; j++) {
          const fr = j / 3;
          const [bx2, by2] = facePt(u0 + (u1 - u0) * fr, 0.24 + Math.sin(fr * Math.PI) * 0.3);
          ctx.fillStyle = BULBS[(i * 4 + j + seed) % BULBS.length];
          ctx.beginPath(); ctx.arc(bx2, by2 + 2.2, 3.2, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath(); ctx.arc(bx2 - 1, by2 + 1.2, 1, 0, 7); ctx.fill();
        }
      }
      // icicles under the crest (front-facing walls only — on a
      // side wall they would point along the wall, not down)
      if (horiz) {
        ctx.fillStyle = 'rgba(190,230,255,0.9)';
        const icN = Math.max(3, Math.round(L / 30));
        for (let i = 0; i < icN; i++) {
          const u = -hl + 14 + (L - 28) * (icN === 1 ? 0.5 : i / (icN - 1)) +
            ((i * 17 + seed * 3) % 7) - 3;
          const [ix, iy] = facePt(u, 0.06);
          const il = 6 + ((i * 23 + seed) % 5);
          ctx.beginPath();
          ctx.moveTo(ix - 2.4, iy); ctx.lineTo(ix + 2.4, iy); ctx.lineTo(ix, iy + il);
          ctx.closePath(); ctx.fill();
        }
      }
      // bumpy snowball crest along the top — no straight edge
      const crestN = Math.max(4, Math.round(L / 22));
      for (let i = 0; i <= crestN; i++) {
        const u = -hl + 7 + (L - 14) * (i / crestN);
        const pr = 6.5 + ((i * 31 + seed * 7) % 4);
        const [px, py] = pt(u, -ht * 0.35, rise + 2);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(150,190,230,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = 'rgba(190,220,248,0.8)';
        ctx.beginPath(); ctx.arc(px + pr * 0.35, py + pr * 0.4, pr * 0.38, 0, 7); ctx.fill();
      }
      // little end towers: stacked snowballs with a bulb on top
      for (const sd of [-1, 1]) {
        const u = sd * (hl - 4);
        for (const [up, tr] of [[rise - 3, T * 0.42], [rise + 5, T * 0.31]]) {
          const [tx, ty] = pt(u, -ht * 0.2, up);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(tx, ty, tr, 0, 7); ctx.fill();
          ctx.strokeStyle = 'rgba(150,190,230,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = 'rgba(190,220,248,0.75)';
          ctx.beginPath(); ctx.arc(tx + tr * 0.35, ty + tr * 0.42, tr * 0.4, 0, 7); ctx.fill();
        }
        const [bx3, by3] = pt(u, -ht * 0.2, rise + 5 + T * 0.31 + 3);
        ctx.fillStyle = BULBS[(seed + (sd > 0 ? 2 : 0)) % BULBS.length];
        ctx.beginPath(); ctx.arc(bx3, by3, 3.8, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(bx3 - 1.2, by3 - 1.2, 1.2, 0, 7); ctx.fill();
      }
      // deterministic snow sparkles on the top face
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      for (let i = 0; i < 6; i++) {
        const u = -hl + 9 + ((i * 41 + seed * 19) % Math.max(18, L - 18));
        const [sx, sy] = pt(u, -ht * 0.5 + ((i * 29 + seed * 11) % Math.max(6, T * 0.5)), rise + 1);
        ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, 7); ctx.fill();
      }
      if (f.hp < 3) { // cracks from sword hits, down the front face
        ctx.strokeStyle = 'rgba(100,145,195,0.95)'; ctx.lineWidth = 2.1;
        ctx.beginPath();
        let [c0x, c0y] = facePt(-14, 0.05), [c1x, c1y] = facePt(-5, 0.5),
            [c2x, c2y] = facePt(-13, 0.95);
        ctx.moveTo(c0x, c0y); ctx.lineTo(c1x, c1y); ctx.lineTo(c2x, c2y);
        if (f.hp < 2) {
          [c0x, c0y] = facePt(16, 0.05); [c1x, c1y] = facePt(7, 0.5);
          [c2x, c2y] = facePt(15, 0.95);
          ctx.moveTo(c0x, c0y); ctx.lineTo(c1x, c1y); ctx.lineTo(c2x, c2y);
        }
        ctx.stroke();
      }
      // little flag on top, always upright — red or blue by the
      // fort seed, so a rebuild flies the same flag
      const [flx, fly] = pt(0, -ht * 0.3, rise + 3);
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(flx, fly + 3); ctx.lineTo(flx, fly - 19); ctx.stroke();
      ctx.fillStyle = seed % 2 ? '#2e5fa3' : '#d9383a';
      ctx.beginPath();
      ctx.moveTo(flx, fly - 19); ctx.lineTo(flx + 16, fly - 14); ctx.lineTo(flx, fly - 9);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(flx + 5.5, fly - 14, 2, 0, 7); ctx.fill();
    }
    // v2.0.25: round picnic table Nathaniel can climb over
    _yardTable(ctx, tb) {
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(tb.x + 4, tb.y + tb.r * 0.62, tb.r + 4, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6e4a22';
      ctx.fillRect(tb.x - 5, tb.y + 8, 10, 16); // pedestal leg
      ctx.fillStyle = '#9a6b3a';
      ctx.beginPath(); ctx.ellipse(tb.x, tb.y, tb.r, tb.r * 0.78, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(tb.x, tb.y, tb.r - 3, (tb.r - 3) * 0.78, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(110,74,34,0.55)'; ctx.lineWidth = 1.6;
      for (const off of [-14, 0, 14]) {
        ctx.beginPath(); ctx.moveTo(tb.x - tb.r + 5, tb.y + off * 0.7); ctx.lineTo(tb.x + tb.r - 5, tb.y + off * 0.7); ctx.stroke();
      }
      ctx.fillStyle = '#f4f8ff'; // snow on top
      ctx.beginPath(); ctx.ellipse(tb.x - 4, tb.y - 4, tb.r * 0.62, tb.r * 0.42, -0.15, 0, 7); ctx.fill();
      ctx.fillStyle = '#c0392b'; ctx.fillRect(tb.x - 14, tb.y - 8, 7, 8); // mugs left out
      ctx.fillStyle = '#2e5fa3'; ctx.fillRect(tb.x + 8, tb.y + 1, 7, 8);
    }
    // v2.0.25: bench Nathaniel can climb over
    _yardBench(ctx, bn) {
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(bn.x + bn.w / 2 + 3, bn.y + bn.h + 6, bn.w / 2, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a5a2e';
      ctx.fillRect(bn.x, bn.y, bn.w, bn.h);
      ctx.strokeStyle = 'rgba(90,55,25,0.6)'; ctx.lineWidth = 1.8;
      if (bn.w >= bn.h) {
        ctx.beginPath(); ctx.moveTo(bn.x + 3, bn.y + bn.h / 2); ctx.lineTo(bn.x + bn.w - 3, bn.y + bn.h / 2); ctx.stroke();
        ctx.fillStyle = '#6e4326';
        ctx.fillRect(bn.x + 8, bn.y + bn.h, 8, 7); ctx.fillRect(bn.x + bn.w - 16, bn.y + bn.h, 8, 7);
      } else {
        ctx.beginPath(); ctx.moveTo(bn.x + bn.w / 2, bn.y + 3); ctx.lineTo(bn.x + bn.w / 2, bn.y + bn.h - 3); ctx.stroke();
        ctx.fillStyle = '#6e4326';
        ctx.fillRect(bn.x + bn.w, bn.y + 8, 7, 8); ctx.fillRect(bn.x + bn.w, bn.y + bn.h - 16, 7, 8);
      }
      ctx.fillStyle = '#fff'; // snow along the seat
      if (bn.w >= bn.h) ctx.fillRect(bn.x, bn.y - 3, bn.w, 5);
      else ctx.fillRect(bn.x - 3, bn.y, 5, bn.h);
    }
    // v2.0.43: start flags on top of the hill only — no sled waits
    // here; Nathaniel brings his own attached sled up for the ride.
    _sled(ctx, t) {
      const { x, y } = SLED_START;
      for (const s of [-1, 1]) { // start flags
        ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(x + s * 44, y + 22); ctx.lineTo(x + s * 44, y - 22); ctx.stroke();
        ctx.fillStyle = s < 0 ? '#d9383a' : '#2e5fa3';
        const wav = Math.sin(t * 5 + s) * 2.5;
        ctx.beginPath();
        ctx.moveTo(x + s * 44, y - 22); ctx.lineTo(x + s * 44 + 20, y - 16 + wav); ctx.lineTo(x + s * 44, y - 9);
        ctx.closePath(); ctx.fill();
      }
      // v2.0.43: icy start patch between the flags; NEED SLED! /
      // RIDE THE SLED! on the action button is the interaction.
      ctx.fillStyle = 'rgba(190,220,248,0.55)';
      ctx.beginPath(); ctx.ellipse(x, y + 14, 40, 12, 0, 0, 7); ctx.fill();
    }
    // v2.0.21: food stall — striped awning with string lights, vendor
    // behind the counter, goods on show, menu board with price+effect.
    _stall(ctx, s, t) {
      const cx = s.x + s.w / 2;
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(cx + 4, s.y + s.h + 8, s.w * 0.56, 11, 0, 0, 7); ctx.fill();
      // booth body
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(s.x, s.y + 18, s.w, s.h - 18);
      ctx.strokeStyle = 'rgba(70,45,20,0.55)'; ctx.lineWidth = 2;
      for (let px = s.x + 16; px < s.x + s.w; px += 16) { ctx.beginPath(); ctx.moveTo(px, s.y + 20); ctx.lineTo(px, s.y + s.h); ctx.stroke(); }
      // vendor (head + shoulders over the counter, gentle bob)
      const bob = Math.sin(t * 2.2 + s.x) * 1.6;
      ctx.fillStyle = s.vendor.coat;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(cx - 17, s.y + 8 + bob, 34, 30, 9); ctx.fill(); }
      else ctx.fillRect(cx - 17, s.y + 8 + bob, 34, 30);
      ctx.fillStyle = '#fff'; ctx.fillRect(cx - 10, s.y + 16 + bob, 20, 18); // apron
      ctx.fillStyle = s.vendor.skin; ctx.beginPath(); ctx.arc(cx, s.y - 2 + bob, 12, 0, 7); ctx.fill();
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.arc(cx - 4, s.y - 3 + bob, 1.8, 0, 7); ctx.arc(cx + 4, s.y - 3 + bob, 1.8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8c5a3a'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(cx, s.y + 1 + bob, 4.4, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.fillStyle = s.vendor.hat;
      ctx.beginPath(); ctx.arc(cx, s.y - 7 + bob, 12.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 14, s.y - 9 + bob, 28, 4.5);
      // counter + goods
      ctx.fillStyle = '#a8763e'; ctx.fillRect(s.x - 5, s.y + 34, s.w + 10, 12);
      ctx.fillStyle = '#fff'; ctx.fillRect(s.x - 5, s.y + 32, s.w + 10, 4);
      ctx.font = '19px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(s.icon, s.x + 26, s.y + 31);
      ctx.fillText(s.icon, s.x + s.w - 26, s.y + 31);
      if (s.id === 'cocoa' || s.id === 'burger') { // steam curls
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        for (const sx of [s.x + 26, s.x + s.w - 26]) {
          ctx.beginPath();
          ctx.moveTo(sx, s.y + 12);
          ctx.quadraticCurveTo(sx + Math.sin(t * 3 + sx) * 4, s.y + 2, sx, s.y - 8);
          ctx.stroke();
        }
      }
      // v2.0.25: striped awning RAISED clear of the vendor's head —
      // the old awning bottom (s.y-2 + scallops to s.y+9) painted
      // straight over the vendor's hat and eyes, decapitating him.
      // Now the scalloped edge ends at s.y-13, above the hat brim,
      // so head, hat and face are fully visible under the canopy.
      for (const px of [s.x - 4, s.x + s.w + 4]) { // awning poles
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(px - 2.5, s.y - 46, 5, 80);
        ctx.fillStyle = '#fff'; ctx.fillRect(px - 3.5, s.y - 49, 7, 4);
      }
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 ? s.awning2 : s.awning;
        const ax = s.x - 10 + i * ((s.w + 20) / 8);
        ctx.beginPath();
        ctx.moveTo(ax, s.y - 48); ctx.lineTo(ax + (s.w + 20) / 8, s.y - 48);
        ctx.lineTo(ax + (s.w + 20) / 8 + 5, s.y - 24); ctx.lineTo(ax - 5, s.y - 24);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(ax + (s.w + 20) / 16, s.y - 24, (s.w + 20) / 16, 0, Math.PI); ctx.fill();
      }
      ctx.fillStyle = '#fff'; ctx.fillRect(s.x - 10, s.y - 52, s.w + 20, 6); // snow on awning
      const bulbCols = ['#ff5a5a', '#f2c94c', '#36c5f0', '#5be37d', '#ff7ab8'];
      for (let i = 0; i < 9; i++) {
        const bx = s.x - 4 + i * ((s.w + 8) / 8);
        ctx.fillStyle = bulbCols[i % bulbCols.length];
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 4 + i * 1.4);
        ctx.beginPath(); ctx.arc(bx, s.y - 17, 3.4, 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      }
      // menu board: icon + price + effect (the only writing on a stall)
      ctx.fillStyle = '#3a2a18';
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(cx - 44, s.y + s.h - 24, 88, 22, 5); ctx.fill(); }
      else ctx.fillRect(cx - 44, s.y + s.h - 24, 88, 22);
      ctx.strokeStyle = '#c9a15a'; ctx.lineWidth = 1.6; ctx.strokeRect(cx - 42, s.y + s.h - 22, 84, 18);
      ctx.fillStyle = '#ffe9a8'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(s.icon + ' €' + s.price + '  ' + s.effect, cx, s.y + s.h - 8);
    }
    // v2.0.21: a parent at the rink edge — long coat, scarf, watching
    // the ice; mums with bun/ponytail, dads with beard.
    // v2.0.22: NOT all with the same mug any more — each parent has a
    // different prop/pose (par.prop): mug, phone, camera, hands in
    // pockets, shopping bag, waving at the kids.
    // v2.0.26: visiting Cioci — same sprite as indoors, name tag on
    _ciociVisitor(ctx, t) {
      const c = this.cioci;
      if (!c || !global.Characters) return;
      global.Characters.drawCharacterSprite(ctx, 'cioci', c.x, c.y,
        { facing: c.ang, walkPhase: c.walk, time: t });
      if (global.Characters.drawNameTag) global.Characters.drawNameTag(ctx, 'cioci', c.x, c.y, null);
    }

    // v2.0.35: chalk hopscotch court on the driveway north of the
    // hammock. During Nathaniel's turn the next square glows gold;
    // squares already hopped get a chalk tick of snow sparkle.
    _hopscotchCourt(ctx, t) {
      const hg = this.hopGame;
      ctx.save();
      // trampled patch under the court so the chalk reads on gravel
      ctx.fillStyle = 'rgba(238,244,251,0.5)';
      ctx.beginPath(); ctx.ellipse(HOP_CENTRE.x, HOP_Y, 142, 46, 0, 0, 7); ctx.fill();
      for (const sq of HOP_SQUARES) {
        const isNext = hg && (hg.phase === 'active' || hg.phase === 'intro') && sq.n === hg.next;
        const done = hg && hg.phase === 'active' && sq.n < hg.next;
        ctx.save();
        ctx.translate(sq.cx, sq.cy);
        if (isNext) {
          const pulse = 0.55 + 0.35 * Math.sin(t * 6);
          ctx.fillStyle = 'rgba(255,210,63,' + pulse + ')';
          ctx.beginPath(); ctx.roundRect(-17, -17, 34, 34, 7); ctx.fill();
          ctx.strokeStyle = '#e09600'; ctx.lineWidth = 3;
        } else {
          ctx.fillStyle = done ? 'rgba(160,230,180,0.45)' : 'rgba(255,255,255,0.28)';
          ctx.beginPath(); ctx.roundRect(-15, -15, 30, 30, 6); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.6;
        }
        ctx.beginPath(); ctx.roundRect(-15, -15, 30, 30, 6); ctx.stroke();
        ctx.fillStyle = isNext ? '#7a4a00' : 'rgba(70,90,120,0.9)';
        ctx.font = '900 15px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(sq.n), 0, 1);
        ctx.restore();
      }
      // the throwing stone
      if (hg && hg.stone) {
        const st = hg.stone;
        ctx.fillStyle = 'rgba(90,120,160,0.35)';
        ctx.beginPath(); ctx.ellipse(st.x, st.y + 5, 7, 2.6, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#8d99ae';
        ctx.beginPath(); ctx.ellipse(st.x, st.y, 6.4, 4.8, 0.4, 0, 7); ctx.fill();
        ctx.fillStyle = '#c3cedd';
        ctx.beginPath(); ctx.ellipse(st.x - 2, st.y - 1.6, 2.6, 1.7, 0.4, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    _remek(ctx, t) {
      const r = this.remek;
      if (!r || !global.Characters) return;
      // workbench plank he is sawing at the deck spot
      if (r.state === 'work' && r.spot === 0) {
        ctx.fillStyle = '#8a5a2e'; ctx.fillRect(1378, 740, 52, 9);
        ctx.fillStyle = '#6e4326'; ctx.fillRect(1384, 749, 7, 14); ctx.fillRect(1416, 749, 7, 14);
        ctx.fillStyle = '#d9b078'; ctx.fillRect(1378, 740, 52, 3);
      }
      global.Characters.drawCharacterSprite(ctx, 'remek', r.x, r.y,
        { facing: r.ang, walkPhase: r.walk, time: t,
          working: r.state === 'work', kurdeActive: r.kurdeT > 0 });
      if (global.Characters.drawNameTag) global.Characters.drawNameTag(ctx, 'remek', r.x, r.y, null);
    }
    _fixit(ctx, t) {
      const f = this.fixit;
      if (!f || !global.Characters) return;
      global.Characters.drawCharacterSprite(ctx, 'fixit', f.x, f.y,
        { facing: f.ang, walkPhase: f.walk, time: t, working: f.state === 'work' });
      // red toolbox in his hand while he walks the patrol
      if (f.state !== 'work') {
        const bob = Math.abs(Math.sin(f.walk)) * 2;
        ctx.save(); ctx.translate(f.x + 17, f.y + 10 - bob);
        ctx.fillStyle = '#c0272d'; ctx.beginPath(); ctx.roundRect(-11, -6, 22, 13, 3); ctx.fill();
        ctx.fillStyle = '#8f1d22'; ctx.fillRect(-11, -2, 22, 2.6);
        ctx.strokeStyle = '#5b4632'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(0, -13, 6, -6); ctx.stroke();
        ctx.fillStyle = '#f5d90a'; ctx.fillRect(-2.4, -3.4, 4.8, 4.4);
        ctx.restore();
      }
      if (global.Characters.drawNameTag) global.Characters.drawNameTag(ctx, 'fixit', f.x, f.y, null);
    }
    _girl(ctx, g, t) {
      if (!global.Characters) return;
      const hopping = g.state === 'hopping';
      const jump = g.jumpT > 0;
      global.Characters.drawCharacterSprite(ctx, g.id, g.x, g.y - (g.bounce || 0),
        { facing: g.ang, walkPhase: g.walk, time: t,
          pouncing: hopping || jump,
          pounceArc: hopping ? Math.min(1, g.hopT) : jump ? (t * 2.2) % 1 : 0,
          working: g.clapT > 0 });
      if (global.Characters.drawNameTag) global.Characters.drawNameTag(ctx, g.id, g.x, g.y, null);
    }
    _parent(ctx, par, t) {
      const sway = Math.sin(t * 1.6 + par.x * 0.05) * 1.4;
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(par.x + 2, par.y + 24, 17, 6, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(par.x + sway, par.y);
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 6; ctx.lineCap = 'round'; // legs/boots
      ctx.beginPath(); ctx.moveTo(-5, 12); ctx.lineTo(-6, 24); ctx.moveTo(5, 12); ctx.lineTo(6, 24); ctx.stroke();
      ctx.fillStyle = par.coat; // long coat
      ctx.beginPath();
      ctx.moveTo(-13, -16); ctx.lineTo(13, -16); ctx.lineTo(16, 16); ctx.lineTo(-16, 16);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 15); ctx.stroke();
      // v2.0.22: arms + prop per parent (only ONE mug in the crowd)
      ctx.strokeStyle = par.coat; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const arm = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
      const hand = (x, y) => { ctx.fillStyle = par.skin; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill(); };
      if (par.prop === 'mug') {
        arm(-12, -10, -19, 6); hand(-19, 7);
        arm(12, -10, 20, -2); hand(20, -2);
        ctx.fillStyle = '#d9383a'; ctx.fillRect(17, -8, 8, 9); // the one mug
        ctx.fillStyle = '#fff'; ctx.fillRect(17, -10, 8, 3);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6; // steam
        ctx.beginPath(); ctx.moveTo(20, -13); ctx.quadraticCurveTo(18, -17, 21, -20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(24, -13); ctx.quadraticCurveTo(22, -17, 25, -20); ctx.stroke();
      } else if (par.prop === 'phone') {
        arm(-12, -10, -6, 2); arm(12, -10, 6, 2); // both hands up at the chest
        ctx.fillStyle = '#26303a'; ctx.fillRect(-5, -6, 10, 15); // phone
        ctx.fillStyle = '#bfe9ff'; ctx.fillRect(-3.5, -4.5, 7, 11); // lit screen
        hand(-6, 3); hand(6, 3);
      } else if (par.prop === 'camera') {
        arm(-12, -10, -8, -20); arm(12, -10, 8, -20); // camera raised to the face
        ctx.fillStyle = '#26303a'; ctx.fillRect(-9, -30, 18, 12);
        ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.arc(0, -24, 5, 0, 7); ctx.fill(); // lens
        ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.arc(-1.5, -25.5, 1.8, 0, 7); ctx.fill();
        hand(-8, -20); hand(8, -20);
        if (Math.sin(t * 0.9 + par.x) > 0.985) { // occasional flash
          ctx.fillStyle = 'rgba(255,255,220,0.9)';
          ctx.beginPath(); ctx.arc(6, -32, 6, 0, 7); ctx.fill();
        }
      } else if (par.prop === 'pockets') {
        arm(-12, -10, -8, 4); arm(12, -10, 8, 4); // hands buried in coat pockets
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(-5, 6); ctx.moveTo(12, 2); ctx.lineTo(5, 6); ctx.stroke();
        ctx.fillStyle = par.scarf; // spare mittens dangling on a string
        ctx.beginPath(); ctx.arc(-15, 12, 4, 0, 7); ctx.arc(15, 12, 4, 0, 7); ctx.fill();
      } else if (par.prop === 'bag') {
        arm(12, -10, 19, 4); hand(19, 5);
        arm(-12, -10, -18, -1); arm(-18, -1, -11, 4); hand(-11, 4); // hand on hip
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; // bag handles
        ctx.beginPath(); ctx.moveTo(15, 6); ctx.quadraticCurveTo(19, 0, 23, 6); ctx.stroke();
        ctx.fillStyle = '#e8b34b'; // shopping bag with groceries peeking out
        ctx.beginPath(); ctx.moveTo(12, 7); ctx.lineTo(27, 7); ctx.lineTo(25, 23); ctx.lineTo(14, 23); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#27ae60'; ctx.beginPath(); ctx.arc(17, 6, 3.6, 0, 7); ctx.fill();
        ctx.fillStyle = '#d9383a'; ctx.beginPath(); ctx.arc(23, 5, 3.2, 0, 7); ctx.fill();
      } else { // wave: one arm up, waving at the kids on the ice
        arm(-12, -10, -19, 6); hand(-19, 7);
        const wv = Math.sin(t * 6 + par.x * 0.1) * 5;
        arm(12, -10, 21 + wv, -24); hand(21 + wv, -25);
      }
      ctx.fillStyle = par.scarf; ctx.fillRect(-9, -20, 18, 6); ctx.fillRect(3, -15, 6, 13);
      ctx.fillStyle = par.skin; ctx.beginPath(); ctx.arc(0, -29, 11, 0, 7); ctx.fill(); // head
      if (par.style === 'mum') {
        ctx.fillStyle = par.hair;
        ctx.beginPath(); ctx.arc(0, -33, 11.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
        ctx.beginPath(); ctx.arc(9, -40, 5.5, 0, 7); ctx.fill(); // bun
        ctx.fillRect(-13, -32, 5, 16); ctx.fillRect(8, -32, 5, 16); // hair sides
      } else {
        ctx.fillStyle = par.hair;
        ctx.beginPath(); ctx.arc(0, -24, 9, Math.PI * 0.1, Math.PI * 0.9); ctx.fill(); // beard
      }
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.arc(-3.8, -30, 1.8, 0, 7); ctx.arc(3.8, -30, 1.8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8c5a3a'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(0, -25.5, 3.8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.fillStyle = par.hat; // bobble hat
      ctx.beginPath(); ctx.arc(0, -34, 12, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-12.5, -36, 25, 5);
      ctx.beginPath(); ctx.arc(0, -47, 4.6, 0, 7); ctx.fill();
      ctx.restore();
    }
    // v2.0.21: mushroom rules sign at the clearing mouth: a brown
    // thick-stem mushroom, x3 = €2. No words needed.
    // v2.0.23: deep-teal board (the old brown matched the cap exactly,
    // so only the pale stem showed) and the mushroom + text measured
    // as one composition and centred in the board — nothing sticks
    // out past either edge.
    // v2.7.51: LEADERBOARD board on the sled hill — deep-teal board
    // like the mushroom sign (same family of signs), gold trim,
    // trophy over the name, snow on top, two posts. The name is
    // measured and shrunk to fit, never spilling past the board.
    // A soft gold pulse while Nathaniel is in reach says "this one
    // can be opened" without any extra signposting.
    _leaderboardSign(ctx, t) {
      const { x, y } = LEADERBOARD_SIGN;
      const b = LEADERBOARD_BOARD;
      ctx.fillStyle = 'rgba(90,120,160,0.32)'; // ground shadow
      ctx.beginPath(); ctx.ellipse(x, y + 24, 58, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6b4a2b'; // two posts
      ctx.fillRect(x - 46, y - 8, 7, 32);
      ctx.fillRect(x + 39, y - 8, 7, 32);
      ctx.fillStyle = '#54381f';
      ctx.fillRect(x - 46, y + 18, 7, 6);
      ctx.fillRect(x + 39, y + 18, 7, 6);
      const near = this.nearLeaderboard && this.nearLeaderboard();
      if (near) { // in-reach glow
        ctx.fillStyle = 'rgba(255,216,102,' + (0.16 + 0.09 * Math.sin(t * 4)) + ')';
        ctx.beginPath(); ctx.ellipse(x, b.y + b.h / 2, b.w / 2 + 16, b.h / 2 + 15, 0, 0, 7); ctx.fill();
      }
      const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
      grad.addColorStop(0, '#1d5c46'); grad.addColorStop(1, b.bg);
      ctx.fillStyle = grad;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 7); ctx.fill(); }
      else ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = near ? '#ffd866' : '#0d2f24';
      ctx.lineWidth = near ? 3 : 2.5;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 7); ctx.stroke(); }
      else ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(255,216,102,0.55)'; ctx.lineWidth = 1.4;
      ctx.strokeRect(b.x + 4, b.y + 4, b.w - 8, b.h - 8);
      ctx.fillStyle = '#fff'; ctx.fillRect(b.x, b.y - 4, b.w, 6); // snow on top
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '21px sans-serif';
      ctx.fillText('🏆', x, b.y + 17);
      const label = 'LEADERBOARD';
      let fontPx = 14;
      ctx.font = '900 ' + fontPx + 'px Fredoka, Nunito, sans-serif';
      const textW = ctx.measureText(label).width;
      if (textW > b.w - 14) {
        fontPx = Math.max(10, Math.floor(fontPx * (b.w - 14) / textW));
        ctx.font = '900 ' + fontPx + 'px Fredoka, Nunito, sans-serif';
      }
      ctx.fillStyle = '#fff8e6';
      ctx.fillText(label, x, b.y + 41);
      // v2.7.61: the board itself advertises the waiting
      // bonuses — gift line under the name, pulsing badge with
      // the count when bonuses are actually waiting there.
      const waiting = this.pendingBonusCount || 0;
      ctx.font = '900 10.5px Fredoka, Nunito, sans-serif';
      ctx.fillStyle = waiting > 0 ? '#ffe866' : 'rgba(255,248,230,0.85)';
      ctx.fillText(waiting > 0 ? '🎁 ' + waiting + ' BONUS' + (waiting === 1 ? '' : 'ES') + ' WAITING!'
        : '🎁 BONUSES + STATS', x, b.y + 52);
      if (waiting > 0) {
        const pulse = 1 + Math.sin(t * 5) * 0.12;
        ctx.save();
        ctx.translate(b.x + b.w - 4, b.y - 2);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#e91e8c';
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '900 13px Fredoka, Nunito, sans-serif';
        ctx.fillText(String(waiting), 0, 1);
        ctx.restore();
      }
      ctx.textBaseline = 'alphabetic';
    }
    _mushroomSign(ctx, t) {
      const { x, y } = MUSHROOM_SIGN;
      const b = MUSHROOM_SIGN_BOARD;
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 3, y - 6, 6, 30); // post
      ctx.fillStyle = b.bg;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 6); ctx.fill(); }
      else ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#0d2f24'; ctx.lineWidth = 2.5; ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(255,248,230,0.55)'; ctx.lineWidth = 1.4;
      ctx.strokeRect(b.x + 4, b.y + 4, b.w - 8, b.h - 8);
      ctx.fillStyle = '#fff'; ctx.fillRect(b.x, b.y - 4, b.w, 6); // snow on top
      // centred composition: mushroom (28 wide) + gap + measured text
      const label = '×3 = €2';
      let fontPx = 16;
      ctx.font = '900 ' + fontPx + 'px sans-serif';
      let textW = ctx.measureText(label).width;
      const maxTextW = b.w - 16 - 28 - 7;
      if (textW > maxTextW) { // shrink to fit, never overflow the board
        fontPx = Math.max(11, Math.floor(fontPx * maxTextW / textW));
        ctx.font = '900 ' + fontPx + 'px sans-serif';
        textW = ctx.measureText(label).width;
      }
      const totalW = 28 + 7 + textW;
      const startX = x - totalW / 2;
      this._mushroomShape(ctx, startX + 14, y - 13, 'borowik', 1.0, 0, true);
      ctx.fillStyle = '#fff8e6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, startX + 28 + 7 + textW / 2, y - 28);
      ctx.textBaseline = 'alphabetic';
    }
    _mushroomShape(ctx, x, y, kind, sc, sway, outline) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(sc, sc);
      const caps = {
        borowik: '#8a5a2e', muchomor: '#d9383a', purple: '#7d3ff2',
        green: '#27ae60', blue: '#2e7fd9', orange: '#e67e22', pale: '#e8dcc0',
      };
      // stem: thick and pale for the good borowik, thin for the rest
      ctx.fillStyle = kind === 'borowik' ? '#f3e2c2' : '#eef0ea';
      if (kind === 'borowik') {
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-8, -12, -4, -17);
        ctx.lineTo(4, -17); ctx.quadraticCurveTo(8, -12, 6, 0);
        ctx.closePath(); ctx.fill();
        if (outline) { ctx.strokeStyle = 'rgba(46,28,8,0.65)'; ctx.lineWidth = 1.3; ctx.stroke(); }
      } else ctx.fillRect(-2.6, -16, 5.2, 16);
      ctx.fillStyle = caps[kind] || '#8a5a2e'; // cap
      ctx.beginPath(); ctx.arc(0, -16, kind === 'borowik' ? 13 : 11, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(0, -10, kind === 'borowik' ? -13 : -11, -16);
      ctx.closePath(); ctx.fill();
      if (outline) { ctx.strokeStyle = 'rgba(46,28,8,0.65)'; ctx.lineWidth = 1.3; ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-4, -23, 5, 2.6, -0.5, 0, 7); ctx.fill();
      if (kind !== 'borowik') { // spots on the bad ones
        ctx.fillStyle = '#ffffff';
        for (const [sx, sy] of [[-5, -21], [3, -25], [6, -18], [-1, -18]]) {
          ctx.beginPath(); ctx.arc(sx, sy, 2.1, 0, 7); ctx.fill();
        }
      }
      ctx.restore();
    }
    _mushroom(ctx, m, t) {
      const pop = Math.max(0, Math.min(1, m.popT));
      if (pop <= 0) return;
      const sc = (0.9 + Math.sin(m.sway) * 0.12) * (0.4 + 0.6 * pop) *
        (1 + Math.sin(t * 2.4 + m.sway) * 0.03);
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(m.x + 2, m.y + 3, 13 * sc, 4.5 * sc, 0, 0, 7); ctx.fill();
      if (m.edible) { // a soft golden glint on the good ones
        ctx.fillStyle = 'rgba(255,232,102,' + (0.22 + 0.14 * Math.sin(t * 3.4 + m.sway)) + ')';
        ctx.beginPath(); ctx.arc(m.x, m.y - 14, 19, 0, 7); ctx.fill();
      }
      this._mushroomShape(ctx, m.x, m.y, m.kind, sc, Math.sin(t * 1.8 + m.sway) * 0.05);
    }
    // v2.0.19: snow figure drawing — snowman (carrot nose, scarf, stick
    // arms, coal eyes/buttons), snow bunny, snow bear, snow cat. Smashed
    // ones leave a lumpy snow pile with their bits in it.
    _snowFigure(ctx, sf) {
      const ball = (x, y, r) => {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.fillStyle = 'rgba(190,215,240,0.55)';
        ctx.beginPath(); ctx.ellipse(x + r * 0.35, y + r * 0.45, r * 0.55, r * 0.32, 0.5, 0, 7); ctx.fill();
      };
      const coal = (x, y, r) => { ctx.fillStyle = '#26303a'; ctx.beginPath(); ctx.arc(x, y, r || 2.2, 0, 7); ctx.fill(); };
      if (!sf.alive) { // v2.0.27 collapsed pile = floor: flat, no shadow, under characters
        // v2.0.40: faint blue rim so the kupka reads against the
        // yard snow instead of blending into it
        ctx.strokeStyle = 'rgba(140,175,220,0.6)'; ctx.lineWidth = 1.6;
        ctx.fillStyle = '#f6faff';
        ctx.beginPath(); ctx.ellipse(sf.x - sf.r * 0.45, sf.y + 5, sf.r * 0.62, sf.r * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e9f2fc';
        ctx.beginPath(); ctx.ellipse(sf.x + sf.r * 0.42, sf.y + 7, sf.r * 0.55, sf.r * 0.27, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f6faff';
        ctx.beginPath(); ctx.ellipse(sf.x, sf.y + 1, sf.r * 0.48, sf.r * 0.24, 0, 0, 7); ctx.fill(); ctx.stroke();
        if (sf.kind === 'snowman') {
          ctx.fillStyle = '#e67e22'; // carrot lying in the pile
          ctx.beginPath(); ctx.moveTo(sf.x + 4, sf.y - 4); ctx.lineTo(sf.x + 22, sf.y + 2); ctx.lineTo(sf.x + 5, sf.y + 4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = sf.scarf; ctx.fillRect(sf.x - 16, sf.y + 6, 22, 6); // scarf remnant
        }
        coal(sf.x - 8, sf.y - 6); coal(sf.x + 10, sf.y + 8);
        return;
      }
      ctx.fillStyle = 'rgba(90,120,160,0.28)'; // standing figure's shadow (v2.0.27: pile has none)
      ctx.beginPath(); ctx.ellipse(sf.x + 3, sf.y + sf.r * 0.55, sf.r * 1.05, sf.r * 0.34, 0, 0, 7); ctx.fill();
      if (sf.kind === 'snowman') {
        ctx.strokeStyle = '#6e4a26'; ctx.lineWidth = 3; ctx.lineCap = 'round'; // stick arms
        ctx.beginPath(); ctx.moveTo(sf.x - 12, sf.y - 22); ctx.lineTo(sf.x - 30, sf.y - 36);
        ctx.moveTo(sf.x - 24, sf.y - 31); ctx.lineTo(sf.x - 27, sf.y - 40); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sf.x + 12, sf.y - 22); ctx.lineTo(sf.x + 30, sf.y - 34);
        ctx.moveTo(sf.x + 24, sf.y - 30); ctx.lineTo(sf.x + 30, sf.y - 39); ctx.stroke();
        ball(sf.x, sf.y, sf.r);                 // base
        ball(sf.x, sf.y - sf.r * 1.25, sf.r * 0.72); // belly
        ball(sf.x, sf.y - sf.r * 2.15, sf.r * 0.52); // head
        const hy = sf.y - sf.r * 2.15;
        coal(sf.x - 4.5, hy - 2); coal(sf.x + 4.5, hy - 2); // eyes
        ctx.fillStyle = '#e67e22'; // carrot nose
        ctx.beginPath(); ctx.moveTo(sf.x, hy + 1); ctx.lineTo(sf.x + 16, hy + 4); ctx.lineTo(sf.x, hy + 6); ctx.closePath(); ctx.fill();
        coal(sf.x - 5, hy + 9, 1.7); coal(sf.x, hy + 11, 1.7); coal(sf.x + 5, hy + 9, 1.7); // smile
        ctx.fillStyle = sf.scarf; // scarf + tail
        ctx.fillRect(sf.x - sf.r * 0.55, hy + sf.r * 0.42, sf.r * 1.1, 7);
        ctx.fillRect(sf.x + sf.r * 0.3, hy + sf.r * 0.42 + 6, 8, 16);
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(sf.x + sf.r * 0.3, hy + sf.r * 0.42 + 18, 8, 3);
        coal(sf.x, sf.y - sf.r * 1.35, 2.6); coal(sf.x, sf.y - sf.r * 1.05, 2.6); // buttons
        ctx.fillStyle = '#37474f'; // little hat
        ctx.fillRect(sf.x - 10, hy - sf.r * 0.52 - 3, 20, 5);
        ctx.fillRect(sf.x - 7, hy - sf.r * 0.52 - 13, 14, 11);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sf.x, hy - sf.r * 0.52 - 13, 7, 3, 0, 0, 7); ctx.fill();
      } else if (sf.kind === 'snowbunny') {
        ball(sf.x, sf.y, sf.r);                       // body
        ball(sf.x, sf.y - sf.r * 1.15, sf.r * 0.62);  // head
        const hy = sf.y - sf.r * 1.15;
        for (const s of [-1, 1]) { // long ears, pink inside
          ctx.save(); ctx.translate(sf.x + s * 6, hy - 8); ctx.rotate(s * 0.22);
          ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(0, -13, 5, 15, 0, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffb7cd'; ctx.beginPath(); ctx.ellipse(0, -12, 2.4, 10, 0, 0, 7); ctx.fill();
          ctx.restore();
        }
        coal(sf.x - 4, hy - 2); coal(sf.x + 4, hy - 2);
        ctx.fillStyle = '#ff7ab8'; ctx.beginPath(); ctx.arc(sf.x, hy + 3, 2.6, 0, 7); ctx.fill(); // nose
        ball(sf.x - sf.r * 0.85, sf.y + sf.r * 0.45, 7); ball(sf.x + sf.r * 0.85, sf.y + sf.r * 0.45, 7); // feet
      } else if (sf.kind === 'snowbear') {
        ball(sf.x, sf.y, sf.r);
        ball(sf.x, sf.y - sf.r * 1.2, sf.r * 0.66);
        const hy = sf.y - sf.r * 1.2;
        ball(sf.x - sf.r * 0.5, hy - sf.r * 0.5, 6.5); ball(sf.x + sf.r * 0.5, hy - sf.r * 0.5, 6.5); // round ears
        ctx.fillStyle = '#eaf3fc'; ctx.beginPath(); ctx.ellipse(sf.x, hy + 5, 7.5, 5.5, 0, 0, 7); ctx.fill(); // muzzle
        coal(sf.x - 5, hy - 3); coal(sf.x + 5, hy - 3); coal(sf.x, hy + 3, 3); // eyes + nose
        ball(sf.x - sf.r * 0.9, sf.y - 4, 8); ball(sf.x + sf.r * 0.9, sf.y - 4, 8); // paws
        ctx.fillStyle = '#d9383a'; ctx.fillRect(sf.x - sf.r * 0.6, hy + sf.r * 0.55, sf.r * 1.2, 6); // scarf
      } else { // snowcat
        ball(sf.x, sf.y, sf.r);
        ball(sf.x, sf.y - sf.r * 1.2, sf.r * 0.64);
        const hy = sf.y - sf.r * 1.2;
        for (const s of [-1, 1]) { // pointy ears
          ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(sf.x + s * 3, hy - 7); ctx.lineTo(sf.x + s * 10, hy - 18); ctx.lineTo(sf.x + s * 11, hy - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffb7cd';
          ctx.beginPath(); ctx.moveTo(sf.x + s * 6, hy - 8); ctx.lineTo(sf.x + s * 9.5, hy - 14); ctx.lineTo(sf.x + s * 10, hy - 6); ctx.closePath(); ctx.fill();
        }
        coal(sf.x - 4.5, hy - 1); coal(sf.x + 4.5, hy - 1);
        ctx.fillStyle = '#ff7ab8'; ctx.beginPath(); ctx.arc(sf.x, hy + 3.5, 2.3, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(90,110,140,0.7)'; ctx.lineWidth = 1.3; // whiskers
        for (const s of [-1, 1]) for (const dy of [-2, 2]) {
          ctx.beginPath(); ctx.moveTo(sf.x + s * 6, hy + 4 + dy * 0.5); ctx.lineTo(sf.x + s * 17, hy + 3 + dy); ctx.stroke();
        }
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; // tail curling up
        ctx.beginPath(); ctx.moveTo(sf.x + sf.r * 0.8, sf.y + 4);
        ctx.quadraticCurveTo(sf.x + sf.r + 14, sf.y - 6, sf.x + sf.r + 8, sf.y - 26); ctx.stroke();
        ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(sf.x + sf.r * 0.8, sf.y + 8);
        ctx.quadraticCurveTo(sf.x + sf.r + 14, sf.y - 2, sf.x + sf.r + 8, sf.y - 22); ctx.stroke();
      }
    }
    // v2.0.16: smashable prop drawing (hay bale / crate / barrel), plus the
    // straw-and-splinters pile it leaves behind.
    _prop(ctx, pr) {
      if (!pr.alive) {
        ctx.fillStyle = pr.kind === 'hay' ? 'rgba(232,200,90,0.75)' : 'rgba(176,122,63,0.7)';
        ctx.beginPath(); ctx.ellipse(pr.x, pr.y + 4, pr.r * 0.95, pr.r * 0.42, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = pr.kind === 'hay' ? '#c9a83a' : '#7a5230'; ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(pr.x + i * 7 - 5, pr.y + 6); ctx.lineTo(pr.x + i * 7 + 6, pr.y - 2); ctx.stroke(); }
        return;
      }
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(pr.x + 3, pr.y + pr.r * 0.72, pr.r, pr.r * 0.36, 0, 0, 7); ctx.fill();
      if (pr.kind === 'hay') {
        ctx.fillStyle = '#e3bc4e'; ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, 7); ctx.fill();
        ctx.strokeStyle = '#b98f2e'; ctx.lineWidth = 2.5;
        for (const rr of [0.78, 0.55, 0.32]) { ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * rr, 0.4, 5.6); ctx.stroke(); }
        ctx.strokeStyle = '#8a6a1e'; ctx.beginPath(); ctx.moveTo(pr.x - pr.r, pr.y); ctx.lineTo(pr.x + pr.r, pr.y); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(pr.x - 4, pr.y - pr.r + 4, pr.r * 0.55, 5, -0.2, 0, 7); ctx.fill();
      } else if (pr.kind === 'crate') {
        const w = pr.r * 2;
        ctx.fillStyle = '#a8763e'; ctx.fillRect(pr.x - pr.r, pr.y - pr.r, w, w);
        ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 3; ctx.strokeRect(pr.x - pr.r + 2, pr.y - pr.r + 2, w - 4, w - 4);
        ctx.beginPath(); ctx.moveTo(pr.x - pr.r + 2, pr.y - pr.r + 2); ctx.lineTo(pr.x + pr.r - 2, pr.y + pr.r - 2);
        ctx.moveTo(pr.x + pr.r - 2, pr.y - pr.r + 2); ctx.lineTo(pr.x - pr.r + 2, pr.y + pr.r - 2); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(pr.x - pr.r, pr.y - pr.r - 3, w, 5);
      } else if (pr.kind === 'sack') { // v2.0.25: grain sack, tied neck
        ctx.fillStyle = '#c9b18a';
        ctx.beginPath();
        ctx.moveTo(pr.x - pr.r * 0.45, pr.y - pr.r * 0.72);
        ctx.quadraticCurveTo(pr.x - pr.r, pr.y - pr.r * 0.2, pr.x - pr.r * 0.92, pr.y + pr.r * 0.55);
        ctx.quadraticCurveTo(pr.x, pr.y + pr.r, pr.x + pr.r * 0.92, pr.y + pr.r * 0.55);
        ctx.quadraticCurveTo(pr.x + pr.r, pr.y - pr.r * 0.2, pr.x + pr.r * 0.45, pr.y - pr.r * 0.72);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#9a855e'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(pr.x - pr.r * 0.5, pr.y - pr.r * 0.62); ctx.lineTo(pr.x + pr.r * 0.5, pr.y - pr.r * 0.62); ctx.stroke();
        ctx.fillStyle = '#b39d72';
        ctx.beginPath(); ctx.ellipse(pr.x, pr.y - pr.r * 0.85, pr.r * 0.42, pr.r * 0.3, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(122,82,48,0.65)'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🌾', pr.x, pr.y + pr.r * 0.35);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(pr.x - 3, pr.y - pr.r * 0.95, pr.r * 0.4, 4, -0.2, 0, 7); ctx.fill();
      } else { // barrel
        ctx.fillStyle = '#7a4a26'; ctx.beginPath(); ctx.ellipse(pr.x, pr.y, pr.r, pr.r * 0.92, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(pr.x, pr.y - pr.r * 0.45, pr.r * 0.94, pr.r * 0.3, 0, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(pr.x, pr.y + pr.r * 0.45, pr.r * 0.94, pr.r * 0.3, 0, 0, 7); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(pr.x, pr.y - pr.r * 0.72, pr.r * 0.7, 5, 0, 0, 7); ctx.fill();
      }
    }
    // v2.0.17: pitched roof in the game's top-down cutaway, replacing the
    // bare white triangle that used to sit on the rectangle. Four sloped
    // planes frame the visible interior: eaves overhang the walls by
    // 12 px with a dark fascia/gutter line and icicles, shingle rows run
    // down each slope with snow lying along the eave, the cut edge shows
    // a beam with rafter tails, and snow-capped ridge segments run in
    // from both gable ends so the ridge direction reads at a glance.
    // ridge 'ns' = ridge along the long north-south axis (barn),
    // ridge 'ew' = east-west (shed). Pure drawing: walls, door gaps,
    // collisions and smashables are untouched.
    _roofFrame(ctx, s, ridge, pal) {
      const ov = 12, inn = 18; // eave overhang / cut-edge inset from wall face
      const ox = s.x - ov, oy = s.y - ov, ow = s.w + ov * 2, oh = s.h + ov * 2;
      const ix = s.x + inn, iy = s.y + inn, iw = s.w - inn * 2, ih = s.h - inn * 2;
      // band corners: outer A->B, inner D->C (D under A, C under B);
      // P(u,t): u along the band, t 0 at the eave, 1 at the cut edge
      const bands = [
        { kind: ridge === 'ns' ? 'gable' : 'slope', A: [ox, oy], B: [ox + ow, oy], C: [ix + iw, iy], D: [ix, iy] },          // north
        { kind: ridge === 'ns' ? 'gable' : 'slope', A: [ox + ow, oy + oh], B: [ox, oy + oh], C: [ix, iy + ih], D: [ix + iw, iy + ih] }, // south
        { kind: ridge === 'ns' ? 'slope' : 'gable', A: [ox, oy + oh], B: [ox, oy], C: [ix, iy], D: [ix, iy + ih] },          // west
        { kind: ridge === 'ns' ? 'slope' : 'gable', A: [ox + ow, oy], B: [ox + ow, oy + oh], C: [ix + iw, iy + ih], D: [ix + iw, iy] }, // east
      ];
      const P = (b, u, t) => [
        (b.A[0] + (b.B[0] - b.A[0]) * u) * (1 - t) + (b.D[0] + (b.C[0] - b.D[0]) * u) * t,
        (b.A[1] + (b.B[1] - b.A[1]) * u) * (1 - t) + (b.D[1] + (b.C[1] - b.D[1]) * u) * t,
      ];
      const poly = (pts, fill) => {
        ctx.fillStyle = fill; ctx.beginPath();
        pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.closePath(); ctx.fill();
      };
      const strip = (b, t0, t1, fill) => poly([P(b, 0, t0), P(b, 1, t0), P(b, 1, t1), P(b, 0, t1)], fill);
      // roof shadow cast on the snow, south-east
      for (const b of bands) poly([b.A, b.B, b.C, b.D].map((p) => [p[0] + 7, p[1] + 9]), 'rgba(90,110,140,0.25)');
      for (const b of bands) {
        const len = Math.hypot(b.B[0] - b.A[0], b.B[1] - b.A[1]);
        // slope shading: dark at the eave, lighter up toward the ridge
        strip(b, 0, 1, b.kind === 'slope' ? pal.base : pal.gable);
        strip(b, 0, 0.3, pal.dark);
        strip(b, 0.62, 1, pal.light);
        // shingle rows down the slope + staggered joints
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
        for (const t of [0.3, 0.55, 0.8]) {
          const p0 = P(b, 0.01, t), p1 = P(b, 0.99, t);
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.5;
        const joints = Math.floor(len / 24);
        for (let i = 1; i < joints; i++) {
          const u = i / joints, p0 = P(b, u, (i % 2) * 0.3), p1 = P(b, u, (i % 2) * 0.3 + 0.3);
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        }
        // snow lying along the eave, wavy melt edge
        const snowT = b.kind === 'slope' ? 0.3 : 0.22;
        const snowPts = [P(b, 0, 0), P(b, 1, 0)];
        for (let i = 12; i >= 0; i--) {
          const u = i / 12;
          snowPts.push(P(b, u, snowT + Math.sin(u * len * 0.11 + (b.A[0] + b.A[1]) * 0.01) * 0.05));
        }
        poly(snowPts, '#f4f8ff');
        // a couple of snow patches higher up the slope
        if (b.kind === 'slope') {
          ctx.fillStyle = 'rgba(244,248,255,0.85)';
          for (const u of [0.28, 0.68]) {
            const c = P(b, u, 0.72);
            ctx.beginPath(); ctx.ellipse(c[0], c[1], len * 0.045, 3.5, Math.atan2(b.B[1] - b.A[1], b.B[0] - b.A[0]), 0, 7); ctx.fill();
          }
        }
        // icicles hanging off the slope eaves
        if (b.kind === 'slope') {
          ctx.fillStyle = 'rgba(220,240,255,0.95)';
          const n = Math.floor(len / 20);
          for (let i = 1; i < n; i++) {
            const u = i / n, tip = P(b, u, -0.22), l = P(b, u - 0.012, 0), r = P(b, u + 0.012, 0);
            poly([l, r, tip], 'rgba(220,240,255,0.95)');
          }
        }
      }
      // fascia / gutter line around the eaves
      ctx.strokeStyle = pal.fascia; ctx.lineWidth = 4;
      ctx.strokeRect(ox, oy, ow, oh);
      // cut edge: beam + rafter tails poking into the interior
      ctx.strokeStyle = pal.beam; ctx.lineWidth = 4;
      ctx.strokeRect(ix, iy, iw, ih);
      ctx.fillStyle = pal.beam;
      const rafter = (x, y, w, h) => ctx.fillRect(x, y, w, h);
      if (ridge === 'ns') {
        for (let y = iy + 16; y < iy + ih - 8; y += 28) { rafter(ix - 2, y, 10, 5); rafter(ix + iw - 8, y, 10, 5); }
      } else {
        for (let x = ix + 16; x < ix + iw - 8; x += 28) { rafter(x, iy - 2, 5, 10); rafter(x, iy + ih - 8, 5, 10); }
      }
      // snow-capped ridge segments running in from both gable ends
      const ridgeSeg = (cx, cy, dx, dy) => {
        const L = 34, hw = 7;
        const px = -dy, py = dx; // perpendicular
        poly([
          [cx + px * hw, cy + py * hw], [cx + dx * L + px * hw, cy + dy * L + py * hw],
          [cx + dx * (L + 10), cy + dy * (L + 10)],
          [cx + dx * L - px * hw, cy + dy * L - py * hw], [cx - px * hw, cy - py * hw],
        ], '#f4f8ff');
        ctx.strokeStyle = 'rgba(90,110,140,0.55)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * (L + 8), cy + dy * (L + 8)); ctx.stroke();
      };
      if (ridge === 'ns') {
        ridgeSeg(s.x + s.w / 2, oy + 4, 0, 1);
        ridgeSeg(s.x + s.w / 2, oy + oh - 4, 0, -1);
      } else {
        ridgeSeg(ox + 4, s.y + s.h / 2, 1, 0);
        ridgeSeg(ox + ow - 4, s.y + s.h / 2, -1, 0);
      }
    }
    // v2.0.47: normal wooden entrance made of planks, replacing the
    // door canopy (daszek) of v2.0.18. The canopy projected west
    // over the doorway in the ground layer, so Nathaniel (and Mr
    // Fix-It) visibly walked ON the little roof to get in — user
    // screenshot. Now the entrance is at GROUND level and reads as
    // an entrance: a plank deck/threshold running into the building
    // (boards along the walking direction, seams, nails, worn lane,
    // warm light spilling out), the two door panels swung fully
    // open flat against the outside wall (planks + Z-brace + ring
    // handle), and chunky door posts with snowy caps framing the
    // gap. Nothing overhead: no ridge, no shingles, no icicles.
    // Drawn after _roofFrame, so the deck also clears the cutaway
    // roof band over the doorway — he walks in over planks, never
    // over a roof. Pure drawing, no collision change.
    _woodEntrance(ctx, wallX, y0, y1, pal) {
      const cy = (y0 + y1) / 2;
      const dx0 = wallX - 48, dx1 = wallX + 18; // deck: yard -> inside
      // soft shadow under the deck edge
      ctx.fillStyle = 'rgba(90,110,140,0.30)';
      ctx.fillRect(dx0 + 4, y0 + 2, dx1 - dx0, y1 - y0 + 6);
      // plank deck: boards run east-west (the walking direction)
      const boardH = 11;
      let bi = 0;
      for (let by = y0 - 4; by < y1 + 4; by += boardH, bi++) {
        ctx.fillStyle = bi % 2 ? pal.plank : pal.plank2;
        ctx.fillRect(dx0, by, dx1 - dx0, Math.min(boardH, y1 + 4 - by));
        ctx.strokeStyle = 'rgba(70,45,20,0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(dx0, by); ctx.lineTo(dx1, by); ctx.stroke();
        // grain streaks + nail heads near both ends of each board
        ctx.strokeStyle = 'rgba(90,60,30,0.35)'; ctx.lineWidth = 1.2;
        const gy = by + 4 + (bi % 3) * 2;
        ctx.beginPath(); ctx.moveTo(dx0 + 8, gy);
        ctx.quadraticCurveTo((dx0 + dx1) / 2, gy + 2, dx1 - 8, gy); ctx.stroke();
        ctx.fillStyle = 'rgba(50,35,20,0.8)';
        ctx.beginPath();
        ctx.arc(dx0 + 7, by + boardH / 2, 1.6, 0, 7);
        ctx.arc(dx1 - 7, by + boardH / 2, 1.6, 0, 7);
        ctx.fill();
      }
      // worn walking lane down the middle + warm light from inside
      ctx.fillStyle = 'rgba(120,85,45,0.28)';
      ctx.fillRect(dx0 + 4, cy - 15, dx1 - dx0 - 8, 30);
      const lg = ctx.createLinearGradient(dx1, 0, dx0, 0);
      lg.addColorStop(0, 'rgba(255,214,130,0.50)');
      lg.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = lg; ctx.fillRect(dx0, y0, dx1 - dx0, y1 - y0);
      // deck frame: dark beams around the planks, pale step edge west
      ctx.strokeStyle = pal.frame; ctx.lineWidth = 5;
      ctx.strokeRect(dx0, y0 - 4, dx1 - dx0, y1 - y0 + 8);
      ctx.fillStyle = '#e8cf9e'; ctx.fillRect(dx0 - 3, y0 - 4, 6, y1 - y0 + 8);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; // snow dusting on the step corners only
      ctx.fillRect(dx0 - 3, y0 - 4, 6, 10); ctx.fillRect(dx0 - 3, y1 - 6, 6, 10);
      // open door panels flat against the outside wall, north + south
      for (const dirn of [-1, 1]) {
        const py0 = dirn < 0 ? y0 - 38 : y1 + 4;
        const px0 = wallX - 17, pw = 15, ph = 34;
        ctx.fillStyle = 'rgba(90,110,140,0.30)';
        ctx.fillRect(px0 + 3, py0 + 3, pw, ph);
        ctx.fillStyle = pal.door; ctx.fillRect(px0, py0, pw, ph);
        ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 1.4;
        for (let gx = px0 + 5; gx < px0 + pw; gx += 5) {
          ctx.beginPath(); ctx.moveTo(gx, py0 + 1); ctx.lineTo(gx, py0 + ph - 1); ctx.stroke();
        }
        // Z-brace across the panel
        ctx.strokeStyle = pal.doorDark; ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(px0 + 1.5, py0 + 3); ctx.lineTo(px0 + pw - 1.5, py0 + 3);
        ctx.moveTo(px0 + 1.5, py0 + ph - 3); ctx.lineTo(px0 + pw - 1.5, py0 + ph - 3);
        if (dirn < 0) { ctx.moveTo(px0 + 1.5, py0 + ph - 3); ctx.lineTo(px0 + pw - 1.5, py0 + 3); }
        else { ctx.moveTo(px0 + 1.5, py0 + 3); ctx.lineTo(px0 + pw - 1.5, py0 + ph - 3); }
        ctx.stroke();
        ctx.strokeStyle = pal.frame; ctx.lineWidth = 2.4;
        ctx.strokeRect(px0, py0, pw, ph);
        // hinges on the gap side + ring handle on the free edge
        ctx.fillStyle = '#2e2a26';
        const hy = dirn < 0 ? py0 + ph - 6 : py0 + 2;
        ctx.fillRect(px0 + pw - 4, hy, 5, 4);
        ctx.strokeStyle = '#2e2a26'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px0 + 4.5, dirn < 0 ? py0 + 8 : py0 + ph - 8, 3.4, 0, 7);
        ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(px0 - 1, py0 - 3, pw + 2, 4); // snow on top edge
      }
      // chunky door posts framing the gap, snowy caps, bolt heads
      for (const py of [y0 - 9, y1 - 9]) {
        ctx.fillStyle = pal.frame; ctx.fillRect(wallX - 11, py, 20, 18);
        ctx.fillStyle = pal.doorDark; ctx.fillRect(wallX - 11, py + 13, 20, 5);
        ctx.fillStyle = '#fff'; ctx.fillRect(wallX - 13, py - 4, 24, 5);
        ctx.fillStyle = 'rgba(20,14,8,0.85)';
        ctx.beginPath();
        ctx.arc(wallX - 5, py + 6, 1.8, 0, 7); ctx.arc(wallX + 3, py + 6, 1.8, 0, 7);
        ctx.fill();
      }
    }
    // v2.0.16: barn as a cutaway you walk INTO (v2.0.17: no sign on it —
    // you can see it's a barn; proper pitched roof frame instead):
    // straw floor, red plank walls, open west door, traps by the
    // doorway, hay/crates/barrel to smash.
    _barn(ctx, s) {
      ctx.fillStyle = '#d9b96a'; ctx.fillRect(s.x, s.y, s.w, s.h); // straw floor
      ctx.strokeStyle = 'rgba(160,120,40,0.5)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 42; i++) { const gx = s.x + 16 + ((i * 53) % (s.w - 32)), gy = s.y + 20 + ((i * 71) % (s.h - 40)); // v2.7.73 longer barn, more straw
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 12, gy + 3); ctx.stroke(); }
      const warm = ctx.createRadialGradient(s.x + s.w / 2, s.y + s.h / 2, 10, s.x + s.w / 2, s.y + s.h / 2, 130);
      warm.addColorStop(0, 'rgba(255,214,130,0.35)'); warm.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = warm; ctx.fillRect(s.x, s.y, s.w, s.h);
      for (const pr of PROPS) if (pr.x > s.x && pr.x < s.x + s.w && pr.y > s.y && pr.y < s.y + s.h) this._prop(ctx, pr);
      for (let i = 0; i < this.trapsInBarn; i++) this._trap(ctx, TRAP_SPOTS[i].x, TRAP_SPOTS[i].y, false, 0.85);
      // walls (match BARN_WALLS) — red planks, white trim, snow on top
      for (const w of BARN_WALLS) {
        ctx.fillStyle = '#a3342b'; ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
        if (w.w > w.h) { for (let px = w.x + 14; px < w.x + w.w; px += 14) { ctx.beginPath(); ctx.moveTo(px, w.y); ctx.lineTo(px, w.y + w.h); ctx.stroke(); } }
        else { for (let py = w.y + 14; py < w.y + w.h; py += 14) { ctx.beginPath(); ctx.moveTo(w.x, py); ctx.lineTo(w.x + w.w, py); ctx.stroke(); } }
        ctx.fillStyle = '#fff';
        if (w.w > w.h) ctx.fillRect(w.x, w.y - 3, w.w, 5); else ctx.fillRect(w.x - 3, w.y, 5, w.h);
      }
      // pitched roof frame (cutaway, interior visible), ridge north-south
      this._roofFrame(ctx, s, 'ns', { base: '#6b4038', light: '#7d4c40', dark: '#4e2c26', gable: '#5d352e', fascia: '#3a201b', beam: '#7a5230' });
      // v2.0.47: wooden plank entrance over the door gap
      // (y 437..547, centre 492 — v2.7.73 wide exit) — no canopy.
      this._woodEntrance(ctx, s.x, 437, 547, {
        plank: '#a8763e', plank2: '#96682f', frame: '#5e3a1b',
        door: '#a3342b', doorDark: '#7c2620' });
    }
    // v2.0.29: chicken coop annex east of the barn, reached through
    // the passage in the shared wall. Straw floor, nest boxes along
    // the north/south walls, a perch, feeder and water bucket, egg
    // basket by the passage. No sign — the hens say what it is.
    _coop(ctx, t) {
      const s = COOP;
      ctx.fillStyle = '#e0c078'; ctx.fillRect(s.x, s.y, s.w, s.h); // straw floor
      ctx.strokeStyle = 'rgba(160,120,40,0.5)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 34; i++) {
        const gx = s.x + 18 + ((i * 67) % (s.w - 36)), gy = s.y + 22 + ((i * 83) % (s.h - 44));
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 13, gy + 3); ctx.stroke();
      }
      const warm = ctx.createRadialGradient(s.x + s.w / 2, s.y + s.h / 2, 10, s.x + s.w / 2, s.y + s.h / 2, 150);
      warm.addColorStop(0, 'rgba(255,214,130,0.32)'); warm.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = warm; ctx.fillRect(s.x, s.y, s.w, s.h);
      // perch bar on two posts
      ctx.fillStyle = '#6e4a26';
      ctx.fillRect(1584, 486, 8, 30); ctx.fillRect(1684, 486, 8, 30);
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(1576, 480, 124, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(1576, 480, 124, 3);
      // feeder trough with grain + water bucket
      ctx.fillStyle = '#7a4a26'; ctx.fillRect(1588, 536, 96, 20);
      ctx.fillStyle = '#e8c85a'; ctx.fillRect(1592, 539, 88, 7);
      ctx.fillStyle = '#5e3a1b'; ctx.fillRect(1588, 552, 96, 4);
      ctx.fillStyle = '#2e5fa3';
      ctx.beginPath(); ctx.moveTo(1706, 528); ctx.lineTo(1730, 528); ctx.lineTo(1726, 552); ctx.lineTo(1710, 552); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a8dcf5'; ctx.beginPath(); ctx.ellipse(1718, 529, 11, 3.5, 0, 0, 7); ctx.fill();
      // nest boxes: wooden crate, straw nest, egg when one is waiting
      COOP_NESTS.forEach((n, i) => {
        const north = n.y < 533;
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath(); ctx.ellipse(n.x + 2, n.y + 20, 30, 7, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#a8763e'; ctx.fillRect(n.x - 30, n.y - 24, 60, 44);
        ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 3; ctx.strokeRect(n.x - 28, n.y - 22, 56, 40);
        ctx.fillStyle = '#e3bc4e';
        ctx.beginPath(); ctx.ellipse(n.x, n.y + 2, 23, 13, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#b98f2e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(n.x, n.y + 2, 16, 8, 0, 0.3, 5.9); ctx.stroke();
        if (i % 3 === 0) {
          // a resting egg or two in the nests, just to look at
          ctx.fillStyle = '#fff8ec'; ctx.strokeStyle = '#d9c9a8'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(n.x - 4, n.y, 7.5, 9.5, 0.2, 0, 7); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#fff';
        ctx.fillRect(n.x - 30, north ? n.y - 27 : n.y + 20, 60, 4); // snow on the outer lip
      });
      // egg basket by the passage: sparkles when a run can start
      const bx = EGG_BASKET.x, by = EGG_BASKET.y;
      if (this.eggsCarried < 20 && this.eggCd <= 0) {
        ctx.fillStyle = 'rgba(255,232,102,' + (0.3 + 0.22 * Math.sin(t * 4)) + ')';
        ctx.beginPath(); ctx.arc(bx, by - 4, 30, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath(); ctx.ellipse(bx + 2, by + 16, 24, 6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(bx, by - 2, 19, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); // handle
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#b07f46';
      ctx.beginPath(); ctx.moveTo(bx - 22, by - 4); ctx.lineTo(bx + 22, by - 4);
      ctx.lineTo(bx + 16, by + 16); ctx.lineTo(bx - 16, by + 16); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(110,74,34,0.7)'; ctx.lineWidth = 2;
      for (const yy of [2, 8]) { ctx.beginPath(); ctx.moveTo(bx - 20 + yy * 0.3, by + yy); ctx.lineTo(bx + 20 - yy * 0.3, by + yy); ctx.stroke(); }
      const basketEggs = this.eggsCarried >= 20 ? 6 : 3;
      for (let i = 0; i < basketEggs; i++) {
        ctx.fillStyle = '#fff8ec'; ctx.strokeStyle = '#d9c9a8'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(bx - 12 + (i % 3) * 12, by - 8 - Math.floor(i / 3) * 7, 6.5, 8, (i - 1) * 0.25, 0, 7);
        ctx.fill(); ctx.stroke();
      }
      // walls (match COOP_WALLS) — warm planks, snow caps; the shared
      // west wall is drawn with the barn, passage left open
      for (const w of COOP_WALLS) {
        ctx.fillStyle = '#b3543a'; ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
        if (w.w > w.h) { for (let px = w.x + 14; px < w.x + w.w; px += 14) { ctx.beginPath(); ctx.moveTo(px, w.y); ctx.lineTo(px, w.y + w.h); ctx.stroke(); } }
        else { for (let py = w.y + 14; py < w.y + w.h; py += 14) { ctx.beginPath(); ctx.moveTo(w.x, py); ctx.lineTo(w.x + w.w, py); ctx.stroke(); } }
        ctx.fillStyle = '#fff';
        if (w.w > w.h) ctx.fillRect(w.x, w.y - 3, w.w, 5); else ctx.fillRect(w.x + w.w - 2, w.y, 5, w.h);
      }
      this._roofFrame(ctx, s, 'ns', { base: '#7d4c34', light: '#8f5a3e', dark: '#5d3626', gable: '#6e4230', fascia: '#42261a', beam: '#7a5230' });
    }
    // v2.0.29: one hen — round body, tail feathers, wing that flaps
    // when startled, comb and beak, head pecking at the straw.
    _chicken(ctx, h, t) {
      const flap = h.flapT > 0;
      const hop = flap ? Math.abs(Math.sin(t * 22 + h.walk)) * 7 : 0;
      ctx.fillStyle = 'rgba(60,40,20,0.28)';
      ctx.beginPath(); ctx.ellipse(h.x + 2, h.y + 13, 15, 5, 0, 0, 7); ctx.fill();
      ctx.save();
      ctx.translate(h.x, h.y - hop);
      ctx.scale(h.dir || 1, 1);
      const step = (h.curSp || 0) > 6 ? Math.sin(h.walk * 2.2) * 4 : 0;
      ctx.strokeStyle = '#e67e22'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-3, 8); ctx.lineTo(-3 + step, 15);
      ctx.moveTo(4, 8); ctx.lineTo(4 - step, 15);
      ctx.stroke();
      // tail feathers fanned up behind
      ctx.fillStyle = h.wing;
      for (const a of [-0.85, -0.5, -0.15]) {
        ctx.save(); ctx.translate(-12, -4); ctx.rotate(a + (flap ? Math.sin(t * 26) * 0.14 : 0));
        ctx.beginPath(); ctx.ellipse(-6, 0, 9, 3.6, 0, 0, 7); ctx.fill();
        ctx.restore();
      }
      // body + wing (wing beats when flapping)
      ctx.fillStyle = h.body;
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 12, -0.12, 0, 7); ctx.fill();
      ctx.save();
      ctx.translate(-1, -1);
      ctx.rotate(flap ? Math.sin(t * 30 + h.walk) * 0.85 - 0.3 : 0.12);
      ctx.fillStyle = h.wing;
      ctx.beginPath(); ctx.ellipse(-3, 2, 10.5, 6.5, 0.35, 0, 7); ctx.fill();
      ctx.restore();
      // head: pecks down at the straw, pops up when startled
      const peck = (!flap && h.peckT < 0) ? Math.sin((h.peckT + 0.9) / 0.9 * Math.PI) : 0;
      const hx = 13 + peck * 5, hy = -10 + peck * 13;
      ctx.strokeStyle = h.body; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(9, -5); ctx.lineTo(hx - 2, hy + 3); ctx.stroke();
      ctx.fillStyle = h.body;
      ctx.beginPath(); ctx.arc(hx, hy, 7, 0, 7); ctx.fill();
      ctx.fillStyle = h.comb; // comb blobs + wattle
      for (const [cx, cy, cr] of [[-3, -7, 3.2], [0.5, -8.4, 3.6], [4, -7, 3]]) {
        ctx.beginPath(); ctx.arc(hx + cx, hy + cy, cr, 0, 7); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(hx + 3.5, hy + 6.5, 2.6, 3.6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f39c2c'; // beak
      ctx.beginPath(); ctx.moveTo(hx + 6, hy - 1.6); ctx.lineTo(hx + 13, hy + 0.6);
      ctx.lineTo(hx + 6, hy + 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1c1410'; // eye, wide when flapping
      ctx.beginPath(); ctx.arc(hx + 2.6, hy - 1.6, flap ? 2.1 : 1.6, 0, 7); ctx.fill();
      ctx.lineCap = 'butt';
      ctx.restore();
      if (h.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble)
        global.Characters.drawSpeechBubble(ctx, 'bok! 🐔', h.x, h.y - 34, 'normal');
    }
    // v2.0.16: farm shed next to the barn, NO sign — open west side, log
    // pile, a raised deck with steps to climb/wander on, crates + hay.
    _shed(ctx, s) {
      ctx.fillStyle = '#c9b18a'; ctx.fillRect(s.x, s.y, s.w, s.h); // packed-earth floor
      ctx.fillStyle = 'rgba(120,95,60,0.35)';
      for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(s.x + 24 + ((i * 61) % (s.w - 48)), s.y + 26 + ((i * 47) % (s.h - 52)), 16, 5, 0, 0, 7); ctx.fill(); }
      // raised deck along the east wall + two steps down to the floor
      ctx.fillStyle = '#9a6b3a'; ctx.fillRect(1396, 706, 72, 62);
      ctx.strokeStyle = 'rgba(70,45,20,0.55)'; ctx.lineWidth = 1.5;
      for (let py = 714; py < 768; py += 9) { ctx.beginPath(); ctx.moveTo(1396, py); ctx.lineTo(1468, py); ctx.stroke(); }
      ctx.fillStyle = '#b07f46'; ctx.fillRect(1378, 716, 18, 42);
      ctx.fillStyle = '#c49155'; ctx.fillRect(1362, 724, 16, 26);
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(1396, 764, 72, 5); // deck edge shadow line
      // log pile (solid) with cut ends showing
      ctx.fillStyle = '#6e4a26'; ctx.fillRect(1330, 712, 104, 26);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) {
        ctx.fillStyle = '#d9b078'; ctx.beginPath(); ctx.arc(1342 + i * 15, 719 + j * 12, 6, 0, 7); ctx.fill();
        ctx.strokeStyle = '#a8763e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(1342 + i * 15, 719 + j * 12, 3, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = '#fff'; ctx.fillRect(1328, 708, 108, 5);
      for (const pr of PROPS) if (pr.x > s.x && pr.x < s.x + s.w && pr.y > s.y && pr.y < s.y + s.h) this._prop(ctx, pr);
      // wheelbarrow + buckets in the corner
      ctx.fillStyle = '#3f7a4a'; ctx.beginPath(); ctx.moveTo(1336, 756); ctx.lineTo(1376, 756); ctx.lineTo(1368, 776); ctx.lineTo(1344, 776); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(1356, 780, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(1340, 750, 32, 6);
      for (const [bx, by, bc] of [[1446, 812, '#c0392b'], [1422, 816, '#2e5fa3']]) {
        ctx.fillStyle = bc; ctx.beginPath(); ctx.moveTo(bx - 8, by - 8); ctx.lineTo(bx + 8, by - 8); ctx.lineTo(bx + 6, by + 8); ctx.lineTo(bx - 6, by + 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(bx - 8, by - 11, 16, 4);
      }
      // walls (match SHED_WALLS) — weathered grey-brown planks, snow caps
      for (const w of SHED_WALLS) {
        ctx.fillStyle = '#7d6a52'; ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.5;
        if (w.w > w.h) { for (let px = w.x + 14; px < w.x + w.w; px += 14) { ctx.beginPath(); ctx.moveTo(px, w.y); ctx.lineTo(px, w.y + w.h); ctx.stroke(); } }
        else { for (let py = w.y + 14; py < w.y + w.h; py += 14) { ctx.beginPath(); ctx.moveTo(w.x, py); ctx.lineTo(w.x + w.w, py); ctx.stroke(); } }
        ctx.fillStyle = '#fff';
        if (w.w > w.h) ctx.fillRect(w.x, w.y - 3, w.w, 5); else ctx.fillRect(w.x - 3, w.y, 5, w.h);
      }
      // pitched roof frame (cutaway, interior visible), ridge east-west,
      // grey shingles so the shed reads as the plainer building
      this._roofFrame(ctx, s, 'ew', { base: '#5f666e', light: '#6f767f', dark: '#454b52', gable: '#52585f', fascia: '#31363c', beam: '#6e5638' });
      // v2.0.47: wooden plank entrance over the open west side
      // (y 730..800, centre 765) — no canopy/daszek to walk on.
      this._woodEntrance(ctx, s.x, 730, 800, {
        plank: '#9a7a4e', plank2: '#87683e', frame: '#4e3a22',
        door: '#7d6a52', doorDark: '#5d4c38' });
    }
    // v2.0.16: hammock corner — decorated Christmas tree, bare oak,
    // striped hammock between them, round table + bench, secret star.
    _hammockCorner(ctx, t) {
      const { treeX, oakX, y, tableX, tableY } = HAMMOCK;
      this._hopscotchCourt(ctx, t); // v2.0.35 chalk court north of the hammock
      // secret golden star in the snow (drawn first: peeks from behind tree)
      if (!this.secretFound) {
        const sx = SECRET_STAR.x, sy = SECRET_STAR.y;
        ctx.fillStyle = 'rgba(255,232,102,' + (0.3 + 0.25 * Math.sin(t * 4)) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 17, 0, 7); ctx.fill();
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(t * 2) * 0.2);
        ctx.fillStyle = '#f2c94c'; ctx.strokeStyle = '#b8892c'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 5 : 11;
          const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      // bench against the house wall + round table with snowy top & mugs
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(1112, 834, 88, 14);
      ctx.fillStyle = '#6e4326'; ctx.fillRect(1118, 846, 8, 6); ctx.fillRect(1186, 846, 8, 6);
      ctx.fillStyle = '#fff'; ctx.fillRect(1112, 831, 88, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(tableX + 3, tableY + 16, 27, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#9a6b3a'; ctx.beginPath(); ctx.arc(tableX, tableY, 26, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(tableX, tableY, 22, 0, 7); ctx.stroke();
      ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.arc(tableX - 3, tableY - 3, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#c0392b'; ctx.fillRect(tableX - 12, tableY - 6, 7, 8);
      ctx.fillStyle = '#2e5fa3'; ctx.fillRect(tableX + 6, tableY + 2, 7, 8);
      // hammock ropes + sagging striped fabric between the trees
      ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(treeX + 8, y - 6); ctx.lineTo(932, y - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(oakX - 8, y - 6); ctx.lineTo(1058, y - 2); ctx.stroke();
      const sway = Math.sin(t * 1.4) * 2;
      ctx.save(); ctx.translate(0, sway);
      ctx.fillStyle = '#d9383a';
      ctx.beginPath(); ctx.moveTo(930, y - 4);
      ctx.quadraticCurveTo(995, y + 30, 1060, y - 4);
      ctx.quadraticCurveTo(995, y + 12, 930, y - 4); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      const cols = ['#fff3d6', '#27ae60', '#fff3d6', '#d9383a', '#fff3d6'];
      cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(930 + i * 27, y - 6, 14, 42); });
      ctx.restore();
      ctx.strokeStyle = 'rgba(90,30,30,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(930, y - 4); ctx.quadraticCurveTo(995, y + 30, 1060, y - 4); ctx.stroke();
      ctx.restore();
      // decorated Christmas tree (west)
      ctx.fillStyle = 'rgba(40,60,90,0.18)'; ctx.beginPath(); ctx.ellipse(treeX + 4, y + 14, 24, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3c22'; ctx.fillRect(treeX - 4, y, 8, 14);
      for (const [ty, hw, hh] of [[-8, 30, 30], [-28, 23, 27], [-46, 15, 23]]) {
        ctx.fillStyle = '#1c6b38'; ctx.beginPath(); ctx.moveTo(treeX, y + ty - hh); ctx.lineTo(treeX - hw, y + ty + 8); ctx.lineTo(treeX + hw, y + ty + 8); ctx.fill();
        ctx.fillStyle = '#cfd8e4'; ctx.fillRect(treeX - hw + 4, y + ty + 4, hw * 2 - 8, 3); // v2.0.44 grey snow
      }
      const baubles = ['#ff5a5a', '#f2c94c', '#36c5f0', '#ff7ab8', '#5be37d'];
      for (let i = 0; i < 14; i++) {
        const bx = treeX + Math.sin(i * 2.4) * (8 + (i % 4) * 5), by = y - 12 - i * 4.2;
        ctx.fillStyle = baubles[i % baubles.length];
        ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,232,102,' + (0.45 + 0.3 * Math.sin(t * 3)) + ')';
      ctx.beginPath(); ctx.arc(treeX, y - 74, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2c94c'; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('★', treeX, y - 69);
      // bare oak (east) with snowy branches
      ctx.fillStyle = 'rgba(40,60,90,0.18)'; ctx.beginPath(); ctx.ellipse(oakX + 4, y + 14, 22, 7, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5a4030'; ctx.lineCap = 'round';
      ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(oakX, y + 14); ctx.lineTo(oakX - 2, y - 34); ctx.stroke();
      ctx.lineWidth = 6;
      for (const [ex, ey] of [[-30, -58], [26, -62], [-14, -76], [16, -84], [0, -92]]) {
        ctx.beginPath(); ctx.moveTo(oakX - 2, y - 32); ctx.quadraticCurveTo(oakX + ex * 0.5, y - 52, oakX + ex, y + ey); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(244,248,255,0.9)'; ctx.lineWidth = 2.5;
      for (const [ex, ey] of [[-30, -60], [26, -64], [0, -94]]) {
        ctx.beginPath(); ctx.moveTo(oakX + ex - 8, y + ey); ctx.lineTo(oakX + ex + 8, y + ey - 2); ctx.stroke();
      }
    }
    _trap(ctx, x, y, shut, sc = 1) {
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 4, 20, 7, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5d6670'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 8, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#9aa4ae'; ctx.fillRect(-4, -3, 8, 6);
      ctx.strokeStyle = '#c3ccd4'; ctx.lineWidth = 2;
      if (shut) { ctx.beginPath(); for (let i = -12; i <= 12; i += 4) { ctx.moveTo(i, -10); ctx.lineTo(i + 2, -2); } ctx.stroke(); }
      else { ctx.beginPath(); for (let i = -14; i <= 14; i += 4) { ctx.moveTo(i, -8); ctx.lineTo(i + 2, -13); ctx.moveTo(i, 8); ctx.lineTo(i + 2, 13); } ctx.stroke(); }
      ctx.restore();
    }
    _audi(ctx, s) {
      // dark bronze Audi parked horizontally in front of DOM (nose pointing LEFT)
      ctx.save();
      const rr = (x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(s.x + 6, s.y + 8, s.w, s.h, 20); ctx.fill();
      ctx.fillStyle = '#16171b';
      for (const wx of [s.x + 24, s.x + s.w - 52]) { ctx.fillRect(wx, s.y - 4, 28, 8); ctx.fillRect(wx, s.y + s.h - 4, 28, 8); }
      ctx.fillStyle = '#8a6a32'; rr(s.x, s.y, s.w, s.h, 22); ctx.fill();
      ctx.fillStyle = '#a8853f'; rr(s.x + 8, s.y + 6, s.w - 16, 12, 6); ctx.fill();                 // roofline highlight
      ctx.fillStyle = '#9a783a'; rr(s.x + 8, s.y + 12, 46, s.h - 24, 10); ctx.fill();               // hood
      ctx.fillStyle = '#a8853f'; rr(s.x + 60, s.y + 9, 70, s.h - 18, 12); ctx.fill();               // cabin roof
      ctx.fillStyle = '#2a3b4c'; rr(s.x + 54, s.y + 10, 14, s.h - 20, 5); ctx.fill();               // windscreen
      ctx.fillStyle = '#2a3b4c'; rr(s.x + 124, s.y + 11, 12, s.h - 22, 5); ctx.fill();              // rear window
      ctx.fillStyle = '#f4f8ff'; rr(s.x + 74, s.y + 16, 42, s.h - 32, 8); ctx.fill();               // snow on the roof
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(s.x + 1, s.y + 7, 6, 15); ctx.fillRect(s.x + 1, s.y + s.h - 22, 6, 15); // headlights
      ctx.fillStyle = '#c0392b'; ctx.fillRect(s.x + s.w - 6, s.y + 8, 5, 12); ctx.fillRect(s.x + s.w - 6, s.y + s.h - 20, 5, 12);
      // v2.0.25: four rings rotated 90 degrees — a vertical column
      // right behind the headlights on the grille, not a horizontal
      // row stretched along the hood.
      ctx.fillStyle = '#24262b'; rr(s.x + 7, s.y + s.h / 2 - 17, 13, 34, 5); ctx.fill(); // grille
      ctx.strokeStyle = '#e4e4e4'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(s.x + 13.5, s.y + s.h / 2 + (i - 1.5) * 5.6, 4.4, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#5a3c22'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('AUDI', s.x + s.w / 2, s.y - 10);
      ctx.restore();
    }
    _dog(ctx, d) {
      const A = global.Animals;
      ctx.save(); ctx.translate(d.x, d.y);
      A.draw(ctx, { kind: 'dog', pal: A.PAL[d.pal], dir: d.dir, ph: d.walk, moving: d.moving, t: this.time, wag: d.wagBoost > 0 ? 24 : (d.moving ? 12 : 7) });
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeText(d.name, d.x, d.y - 28); ctx.fillText(d.name, d.x, d.y - 28);
      // v2.0.12: "wrr!" over the dog — he growls first, then barks
      if (d.bubbleT > 0 && global.Characters && global.Characters.drawSpeechBubble) global.Characters.drawSpeechBubble(ctx, 'wrr! 🐕', d.x, d.y - 38, 'normal');
    }
    _boar(ctx, b) {
      const A = global.Animals;
      const trapped = b.trapped > 0;
      ctx.save(); ctx.translate(b.x, b.y);
      if (b.down) {
        // v2.0.29: clearly rolled onto his side (dedicated pose:
        // flank to the viewer, legs sticking out sideways, head on
        // the ground) — not the standing sprite squashed flat.
        // v2.0.31: quest boar classic as always; the rest lie at
        // their own rotation/flip/folding (downPose from _defeat).
        const pose = (!b.questDown && b.downPose) ? b.downPose : null;
        const flip = pose ? pose.flip : Math.cos(b.ang || 0) < 0;
        ctx.rotate(pose ? pose.rot : Math.sin(b.ang || 0) * 0.16);
        A.drawDownBoar(ctx, { dir: flip ? 'left' : 'right', t: this.time,
          variant: pose ? pose.variant : 0,
          alpha: (!b.questDown && b.downT < 1) ? Math.max(0, b.downT) : 1 });
      } else {
        if (trapped) ctx.rotate(Math.sin(this.time * 30) * 0.12);
        A.draw(ctx, { kind: 'boar', pal: A.PAL.boar, dir: b.dir || 'right',
          ph: b.walk || 0, moving: !trapped && b.moving, t: this.time, wag: 9 });
      }
      ctx.restore();
      if (trapped || b.down) { ctx.fillStyle = '#ffe866'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('💫', b.x + Math.sin(this.time * 3) * 8, b.y - 34); }
    }

    // v2.0.43: hidden Kamil decoration + morph. On discovery he
    // morphs out (waving game admin) while the screen pixelates,
    // then only the ordinary decoration remains.
    // v2.0.47: an UNDISCOVERED Kamil is obviously wrong, all the
    // time — big moving eyes on every kind (gift, snowman, tree,
    // candy, wreath), wrong movement (the snowman sways, waves a
    // stick arm and turns his head; the gift bounces and its bow
    // wiggles; the tree sways with pulsing lights; the candy
    // stripes crawl; the wreath swings), and a periodic MORPH:
    // the decoration fades while Kamil himself fades through it
    // (przenikanie, _kamilTell), squashing/stretching as he comes
    // through, then sinks back into the object. A found Kamil is
    // just the plain, still decoration again.
    _kamil(ctx, km, t) {
      ctx.fillStyle = 'rgba(90,120,160,0.32)';
      ctx.beginPath(); ctx.ellipse(km.x + 2, km.y + 13, 22, 6, 0, 0, 7); ctx.fill();
      if (km.morphT > 0) {
        // v2.0.44 timeline (morphDur 3.6 s): decoration morphs away
        // in ~0.45 s, Kamil pops out FULLY VISIBLE and waves for
        // ~2 s while Nathaniel greets him, pixelation runs over the
        // tail of that, then he settles back into the decoration.
        const dur = km.morphDur || 3.6;
        const el = dur - km.morphT; // elapsed
        const decorA = Math.max(0, 1 - el / 0.45);
        if (decorA > 0) {
          ctx.save(); ctx.globalAlpha = decorA;
          ctx.translate(km.x, km.y); ctx.rotate(Math.sin(el * 22) * 0.08 * decorA);
          ctx.scale(1 - (1 - decorA) * 0.45, 1 - (1 - decorA) * 0.45); ctx.translate(-km.x, -km.y);
          this._kamilDecor(ctx, km, t, false);
          ctx.restore();
        }
        const pop = Math.min(1, Math.max(0, (el - 0.12) / 0.38));
        const bounce = 1 + Math.sin(pop * Math.PI) * 0.14;
        const fade = km.morphT < 0.55 ? km.morphT / 0.55 : 1;
        if (pop > 0) {
          ctx.save(); ctx.globalAlpha = fade;
          ctx.translate(km.x, km.y + 12);
          ctx.scale(pop * bounce * 1.12, pop * bounce * 1.12); // big enough to actually see him
          this._kamilMan(ctx, t); // waving, silent — Nathaniel does the talking
          ctx.restore();
        }
        if (km.morphT <= 0.55) { // settling back into the decoration
          ctx.save(); ctx.globalAlpha = 1 - fade;
          this._kamilDecor(ctx, km, t, true);
          ctx.restore();
        }
        return;
      }
      if (km.found) { this._kamilDecor(ctx, km, t, true); return; }
      // --- undiscovered: alive, wrong, and periodically morphing ---
      const tell = this._kamilTell(km, t);
      const m = tell.morph;
      // wrong movement per kind: sway / bounce / squash around the base
      let sway = 0, squashX = 1, squashY = 1, bobY = 0;
      if (km.kind === 'snowman') {
        sway = Math.sin(t * 2.2 + tell.seed) * 0.075;
        bobY = -Math.abs(Math.sin(t * 2.2 + tell.seed)) * 2.5;
        squashY = 1 + Math.sin(t * 4.4 + tell.seed) * 0.03;
        squashX = 2 - squashY;
      } else if (km.kind === 'gift') {
        const b = Math.abs(Math.sin(t * 3.1 + tell.seed));
        bobY = -b * 4; squashY = 1 + (b - 0.5) * 0.10; squashX = 2 - squashY;
        sway = Math.sin(t * 3.1 + tell.seed) * 0.045;
      } else if (km.kind === 'tree') {
        sway = Math.sin(t * 1.6 + tell.seed) * 0.05;
      } else if (km.kind === 'candy') {
        sway = Math.sin(t * 2.6 + tell.seed) * 0.06;
        bobY = -Math.abs(Math.sin(t * 2.6 + tell.seed)) * 2;
      } else { // wreath swings on its stand
        sway = Math.sin(t * 1.9 + tell.seed) * 0.09;
      }
      // decoration (with its eyes) fades as Kamil comes through
      ctx.save();
      ctx.globalAlpha = 1 - m * 0.85;
      ctx.translate(km.x, km.y + 12 + bobY);
      ctx.rotate(sway);
      ctx.scale(squashX * (1 - m * 0.18), squashY * (1 + m * 0.10));
      ctx.translate(-km.x, -(km.y + 12));
      this._kamilDecor(ctx, km, t, false, tell);
      this._kamilEyes(ctx, km, t, tell);
      ctx.restore();
      // Kamil himself, fading through the object (przenikanie):
      // two faint offset ghosts + the main figure, stretching as
      // he morphs in and wobbling while he is only half there.
      if (m > 0.02) {
        for (const [off, a] of [[-4, 0.22], [4, 0.22], [0, 0.95]]) {
          ctx.save();
          ctx.globalAlpha = m * a;
          ctx.translate(km.x + off * (1 - m * 0.5), km.y + 12);
          const wob = Math.sin(t * 16 + tell.seed) * 0.035 * (1 - m);
          ctx.scale((0.70 + 0.42 * m) * (1 + wob), (0.76 + 0.36 * m) * (1 - wob));
          this._kamilMan(ctx, t);
          ctx.restore();
        }
      }
    }
    // v2.0.47: the eyes that give every hidden Kamil away — big,
    // open almost always, pupils following Nathaniel / darting.
    _kamilEyes(ctx, km, t, tell) {
      let ex = km.x, ey = km.y - 24;
      if (km.kind === 'tree') ey = km.y - 32;
      else if (km.kind === 'snowman') { // on his turning head
        ex = km.x + Math.sin(t * 2.2 + tell.seed) * 3.5; ey = km.y - 31;
      } else if (km.kind === 'gift') ey = km.y - 15;
      else if (km.kind === 'candy') ey = km.y - 21;
      else if (km.kind === 'wreath') ey = km.y - 26; // inside the ring
      for (const sgn of [-1, 1]) {
        const cx = ex + sgn * 6.5;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(38,48,58,0.55)'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, ey, 5.2, 6.2 * tell.eyeOpen, 0, 0, 7);
        ctx.fill(); ctx.stroke();
        if (tell.eyeOpen > 0.5) {
          ctx.fillStyle = '#26303a';
          ctx.beginPath();
          ctx.arc(cx + tell.lookX, ey + tell.lookY, 2.5, 0, 7); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(cx + tell.lookX + 0.9, ey + tell.lookY - 0.9, 0.9, 0, 7); ctx.fill();
        } else { // blink line
          ctx.strokeStyle = '#26303a'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx - 4.5, ey); ctx.lineTo(cx + 4.5, ey); ctx.stroke();
        }
      }
    }
    _kamilDecor(ctx, km, t, plain, tell) {
      const { x, y } = km;
      if (km.kind === 'tree') {
        if (plain) { this._pine(ctx, x, y); return; } // ordinary tree after discovery
        ctx.fillStyle = '#5a3c22'; ctx.fillRect(x - 4, y, 8, 13);
        for (const [ty, hw, hh] of [[-4, 25, 28], [-22, 19, 25], [-38, 13, 21]]) {
          ctx.fillStyle = '#1c6b3a';
          ctx.beginPath(); ctx.moveTo(x, y + ty - hh); ctx.lineTo(x - hw, y + ty + 7); ctx.lineTo(x + hw, y + ty + 7); ctx.fill();
          ctx.fillStyle = '#cfd8e4'; // v2.0.44 grey tip, does not blend into the snow
          ctx.beginPath(); ctx.moveTo(x, y + ty - hh); ctx.lineTo(x - hw * 0.42, y + ty - hh * 0.42); ctx.lineTo(x + hw * 0.42, y + ty - hh * 0.42); ctx.fill();
        }
        // v2.0.47: the lights PULSE in a travelling wave — a tree
        // that breathes is not a tree (part of the tell).
        const cols = ['#ff4d6d', '#ffd24d', '#36c5f0'];
        for (let i = 0; i < 7; i++) {
          const bx = x + Math.sin(i * 2.4 + 1) * (7 + (i % 3) * 5), by = y - 8 - i * 6.5;
          const pulse = tell ? 0.55 + 0.45 * Math.sin(t * 5 - i * 1.1 + tell.seed) : 0.8;
          ctx.fillStyle = cols[i % cols.length];
          ctx.globalAlpha = pulse;
          ctx.beginPath(); ctx.arc(bx, by, 2.1 + pulse * 1.1, 0, 7); ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = 'rgba(220,200,130,0.8)'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('★', x, y - 55 + Math.sin(t * 2.4 + x) * 1.2);
        return;
      }
      if (km.kind === 'snowman') {
        // v2.0.47: a LIVE snowman — head turning side to side, one
        // stick arm waving, scarf fluttering, big moving eyes
        // (_kamilEyes) instead of coal dots. Plain (found) = still.
        const hx = tell ? x + Math.sin(t * 2.2 + tell.seed) * 3.5 : x;
        const hy = y - 30 + (tell ? Math.abs(Math.cos(t * 2.2 + tell.seed)) * 1.6 : 0);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(x, y - 4, 19, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(hx, hy, 13.5, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(150,180,215,0.8)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(x, y - 4, 19, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.arc(hx, hy, 13.5, 0, 7); ctx.stroke();
        if (plain || !tell) {
          ctx.fillStyle = '#26303a';
          ctx.beginPath(); ctx.arc(hx - 4.5, hy - 3, 1.9, 0, 7); ctx.arc(hx + 4.5, hy - 3, 1.9, 0, 7); ctx.fill();
        }
        ctx.fillStyle = '#e67e22'; // carrot follows the head
        ctx.beginPath(); ctx.moveTo(hx, hy + 1); ctx.lineTo(hx + 11, hy + 3); ctx.lineTo(hx, hy + 5); ctx.fill();
        ctx.fillStyle = plain ? '#8a9bb0' : '#d9383a'; // scarf, tail fluttering
        ctx.fillRect(hx - 11, y - 20, 22, 6);
        const flutter = tell ? Math.sin(t * 6 + tell.seed) * 3 : 0;
        ctx.beginPath();
        ctx.moveTo(hx + 5, y - 15); ctx.lineTo(hx + 11, y - 15);
        ctx.lineTo(hx + 11 + flutter, y - 2); ctx.lineTo(hx + 5 + flutter, y - 2);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#26303a'; // buttons
        ctx.beginPath(); ctx.arc(x, y - 8, 2, 0, 7); ctx.arc(x, y + 1, 2, 0, 7); ctx.fill();
        ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; // stick arms
        const wave = tell ? Math.sin(t * 5.2 + tell.seed) * 9 : 0; // right arm WAVES
        ctx.beginPath(); ctx.moveTo(x - 15, y - 12);
        ctx.lineTo(x - 28, y - 24 + (tell ? Math.sin(t * 2.2 + tell.seed) * 3 : 0)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 15, y - 12); ctx.lineTo(x + 28, y - 26 + wave); ctx.stroke();
        if (tell) { // twig fingers on the waving arm
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + 28, y - 26 + wave); ctx.lineTo(x + 33, y - 31 + wave);
          ctx.moveTo(x + 28, y - 26 + wave); ctx.lineTo(x + 34, y - 24 + wave);
          ctx.stroke();
        }
        ctx.lineCap = 'butt';
        return;
      }
      if (km.kind === 'gift') {
        ctx.fillStyle = plain ? '#7d8aa0' : '#d9383a';
        if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x - 20, y - 26, 40, 34, 4); ctx.fill(); }
        else ctx.fillRect(x - 20, y - 26, 40, 34);
        ctx.fillStyle = plain ? '#aeb9c9' : '#ffd24d';
        ctx.fillRect(x - 4, y - 26, 8, 34); ctx.fillRect(x - 20, y - 14, 40, 7);
        // v2.0.47: the bow wiggles and the lid lifts a crack, as if
        // something inside is pushing — with eyes on the front.
        const wig = tell ? Math.sin(t * 7 + tell.seed) * 0.22 : 0;
        const lift = tell ? Math.max(0, Math.sin(t * 3.1 + tell.seed)) * 3 : 0;
        ctx.fillStyle = plain ? '#5f6d82' : '#8c1d24';
        ctx.fillRect(x - 19, y - 27 - lift, 38, 3); // dark crack under the lid
        ctx.strokeStyle = plain ? '#aeb9c9' : '#ffd24d'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(x - 8, y - 31 - lift, 8, 5, -0.5 + wig, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x + 8, y - 31 - lift, 8, 5, 0.5 - wig, 0, 7); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(x - 20, y - 29 - lift, 40, 4); // snow on the lid
        return;
      }
      if (km.kind === 'candy') {
        for (const [ox, flip] of [[-11, 1], [11, -1]]) {
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x + ox, y + 10); ctx.lineTo(x + ox, y - 26);
          ctx.quadraticCurveTo(x + ox, y - 40, x + ox + flip * 13, y - 38);
          ctx.stroke();
          ctx.strokeStyle = plain ? '#b0576b' : '#d9383a'; ctx.lineWidth = 9;
          ctx.setLineDash([7, 9]);
          // v2.0.47: stripes CRAWL along the canes — candy does not do that
          ctx.lineDashOffset = flip * 4 + (tell ? t * 14 : 0);
          ctx.beginPath();
          ctx.moveTo(x + ox, y + 10); ctx.lineTo(x + ox, y - 26);
          ctx.quadraticCurveTo(x + ox, y - 40, x + ox + flip * 13, y - 38);
          ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
        }
        return;
      }
      // wreath on a stand
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x, y - 12); ctx.stroke();
      ctx.strokeStyle = plain ? '#3f7d55' : '#1c6b3a'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.arc(x, y - 26, 17, 0, 7); ctx.stroke();
      const cols = ['#ff4d6d', '#ffd24d', '#36c5f0'];
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + 0.4;
        ctx.fillStyle = plain ? '#c9d4e2' : cols[i % 3];
        // v2.0.47: baubles pulse in a ring wave while he hides inside
        const pr = tell ? 3 + Math.sin(t * 5 - i * 0.9 + tell.seed) * 1.1 : 3;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 17, y - 26 + Math.sin(a) * 17, pr, 0, 7); ctx.fill();
      }
      ctx.fillStyle = plain ? '#aeb9c9' : '#d9383a'; // bow
      ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x - 10, y - 15); ctx.lineTo(x - 9, y - 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 10, y - 15); ctx.lineTo(x + 9, y - 2); ctx.fill();
    }
    // v2.7.49: Kamil in person — portal ring on the snow, a soft
    // green admin glow, name tag, waving. Same man as the morph.
    _adminMan(ctx, t) {
      const a = this.admin;
      if (!a) return;
      const pop = a.appearT > 0 ? Math.max(0.05, 1 - a.appearT / 0.55) : 1;
      const bounce = 1 + Math.sin(pop * Math.PI) * 0.12;
      ctx.save();
      // portal ring: two counter-rotating dashed ellipses + sparkles
      ctx.strokeStyle = 'rgba(74,255,174,0.85)'; ctx.lineWidth = 3;
      ctx.setLineDash([10, 7]); ctx.lineDashOffset = -t * 26;
      ctx.beginPath(); ctx.ellipse(a.x, a.y + 13, 34, 11, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(192,132,252,0.75)'; ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 9]); ctx.lineDashOffset = t * 19;
      ctx.beginPath(); ctx.ellipse(a.x, a.y + 13, 43, 14, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
      const glow = ctx.createRadialGradient(a.x, a.y - 22, 4, a.x, a.y - 22, 58);
      glow.addColorStop(0, 'rgba(126,255,190,0.30)');
      glow.addColorStop(1, 'rgba(126,255,190,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(a.x, a.y - 22, 58, 0, 7); ctx.fill();
      for (let i = 0; i < 7; i++) {
        const ang = t * 1.7 + i * (Math.PI * 2 / 7);
        const sx = a.x + Math.cos(ang) * 36;
        const sy = a.y + 8 + Math.sin(ang) * 10 - ((t * 22 + i * 13) % 34);
        ctx.fillStyle = i % 2 ? '#c084fc' : '#7dffbe';
        ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('✦', sx, sy);
      }
      ctx.fillStyle = 'rgba(70,90,130,0.38)';
      ctx.beginPath(); ctx.ellipse(a.x + 2, a.y + 14, 23, 6.5, 0, 0, 7); ctx.fill();
      ctx.translate(a.x, a.y + 12);
      ctx.scale(pop * bounce * 1.14, pop * bounce * 1.14);
      this._kamilMan(ctx, t);
      ctx.restore();
      // name tag
      ctx.save();
      ctx.font = '900 11px Nunito, sans-serif'; ctx.textAlign = 'center';
      const label = '🕵️ KAMIL • GAME ADMIN';
      const w = ctx.measureText(label).width + 16;
      ctx.fillStyle = 'rgba(10,38,34,0.92)';
      ctx.strokeStyle = '#7dffbe'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(a.x - w / 2, a.y - 92, w, 19, 9); else ctx.rect(a.x - w / 2, a.y - 92, w, 19);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#eafff2'; ctx.textBaseline = 'middle';
      ctx.fillText(label, a.x, a.y - 82);
      ctx.restore();
    }
    // Kamil himself: game admin — NO glasses, NO cap/headset
    // (v2.0.47, user: "Kamil nie ma okularów... nie musi mieć
    // czapki"), short hair on top, sides shaved almost to zero
    // (skin showing through a pale fade), teal hoodie, waving.
    // Drawn feet-at-origin, ~62 px tall.
    _kamilMan(ctx, t) {
      const wave = Math.sin(t * 9) * 0.35;
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 7; ctx.lineCap = 'round'; // legs
      ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(-6, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -20); ctx.lineTo(7, -2); ctx.stroke();
      ctx.fillStyle = '#26303a'; // shoes
      ctx.fillRect(-11, -4, 10, 4.5); ctx.fillRect(2, -4, 10, 4.5);
      ctx.fillStyle = '#0e7c86'; // hoodie
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-13, -44, 26, 27, 8); ctx.fill(); }
      else ctx.fillRect(-13, -44, 26, 27);
      ctx.fillStyle = '#0a5c64'; ctx.fillRect(-8, -26, 16, 7); // pocket
      ctx.strokeStyle = '#0e7c86'; ctx.lineWidth = 6.5; // arms: left down, right waving
      ctx.beginPath(); ctx.moveTo(-12, -40); ctx.lineTo(-19, -24); ctx.stroke();
      ctx.save(); ctx.translate(12, -40); ctx.rotate(-2.25 + wave);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.stroke();
      ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, 19, 4.4, 0, 7); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(-19, -22, 4.2, 0, 7); ctx.fill();
      // ears (nothing covering them now)
      ctx.fillStyle = '#f2c49b';
      ctx.beginPath(); ctx.arc(-11.3, -53, 3.1, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(11.3, -53, 3.1, 0, 7); ctx.fill();
      ctx.fillStyle = '#f7d7b5'; // head
      ctx.beginPath(); ctx.arc(0, -54, 11.5, 0, 7); ctx.fill();
      // v2.0.47 haircut: SHORT on top only; the sides are shaved
      // almost to zero — just a pale fade of stubble over skin,
      // with a clean hairline where the top crop ends.
      ctx.save();
      ctx.beginPath(); ctx.arc(0, -54, 11.5, 0, 7); ctx.clip();
      ctx.fillStyle = 'rgba(80,62,48,0.30)'; // faded sides (near-zero)
      ctx.fillRect(-12, -59, 4.2, 12); ctx.fillRect(7.8, -59, 4.2, 12);
      ctx.fillStyle = 'rgba(80,62,48,0.16)';
      ctx.fillRect(-7.8, -59, 2.4, 9); ctx.fillRect(5.4, -59, 2.4, 9);
      ctx.fillStyle = '#2b2019'; // short top crop
      ctx.fillRect(-12, -67, 24, 8.6);
      ctx.beginPath(); ctx.ellipse(0, -58.6, 12, 3.1, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 1.1; // crop texture
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(i * 3.1, -65.6); ctx.lineTo(i * 3.1 + 1.4, -61.5); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(138,90,59,0.45)'; ctx.lineWidth = 1.2; // head outline
      ctx.beginPath(); ctx.arc(0, -54, 11.5, 0, 7); ctx.stroke();
      // eyebrows + plain eyes (NO glasses) + nose + smile
      ctx.strokeStyle = '#2b2019'; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6.8, -55.6); ctx.lineTo(-2.4, -56.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2.4, -56.2); ctx.lineTo(6.8, -55.6); ctx.stroke();
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.arc(-4.6, -52.6, 1.65, 0, 7); ctx.arc(4.6, -52.6, 1.65, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-4.1, -53.2, 0.55, 0, 7); ctx.arc(5.1, -53.2, 0.55, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(138,90,59,0.8)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0.4, -51); ctx.lineTo(-0.6, -48.6); ctx.stroke(); // nose
      ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, -47.8, 4.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.fillStyle = '#ffd24d'; // admin badge
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-6, -38, 12, 6.5, 2); ctx.fill(); }
      else ctx.fillRect(-6, -38, 12, 6.5);
      ctx.fillStyle = '#4d2c00'; ctx.font = '900 5.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ADMIN', 0, -33.2);
      ctx.lineCap = 'butt';
    }
    // v2.0.28: wooden yard sled with rope; loaded boar rides on top
    _yardSled(ctx, t) {
      const sl = this.yardSled;
      if (!sl || sl.state === 'gone') return;
      if ((sl.state === 'carried' || sl.state === 'loaded') && this.p) {
        ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sl.x + Math.cos(sl.ang) * 24, sl.y + Math.sin(sl.ang) * 24 - 4);
        ctx.quadraticCurveTo((sl.x + this.p.x) / 2, (sl.y + this.p.y) / 2 + 7, this.p.x, this.p.y + 2);
        ctx.stroke(); ctx.lineCap = 'butt';
      }
      ctx.fillStyle = 'rgba(90,120,160,0.35)';
      ctx.beginPath(); ctx.ellipse(sl.x + 2, sl.y + 15, 34, 8, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(sl.x, sl.y); ctx.rotate(sl.ang || 0);
      ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-30, side * 14); ctx.lineTo(24, side * 14);
        ctx.quadraticCurveTo(36, side * 14, 38, side * 7);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#b3541e';
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-28, -16, 56, 32, 6); ctx.fill(); }
      else ctx.fillRect(-28, -16, 56, 32);
      ctx.fillStyle = '#d98a4b';
      for (let i = -2; i <= 2; i++) ctx.fillRect(-26, i * 7 - 2, 52, 4);
      // v2.0.48: no white edge strip — the sled is uniform, structure unchanged
      // v2.0.29: the loaded boar lies on his side ON TOP of the sled,
      // drawn after the sled body in the sled's own rotated frame so
      // he rides visibly on the planks and turns with the sled —
      // never underneath it.
      if ((sl.state === 'loaded' || sl.state === 'parkedLoaded') && global.Animals && global.Animals.drawDownBoar) {
        ctx.save(); ctx.translate(-2, -7);
        global.Animals.drawDownBoar(ctx, { dir: 'right', t, scale: 0.92 });
        ctx.restore();
        ctx.fillStyle = '#ffe866'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('💫', Math.sin(t * 3) * 8, -34);
      }
      ctx.restore();
      // v2.0.31: no floating sled icon/glow over the parked sled —
      // the sled itself is obvious; tapping it (or TAKE SLED beside
      // it) is the interaction.
    }
    _swordShape(ctx) {
      ctx.fillStyle = '#d9e2ea'; ctx.fillRect(-2, -30, 4, 30);
      ctx.beginPath(); ctx.moveTo(-2, -30); ctx.lineTo(0, -36); ctx.lineTo(2, -30); ctx.fill();
      ctx.fillStyle = '#c9a227'; ctx.fillRect(-7, -1, 14, 3);
      ctx.fillStyle = '#6b3d1e'; ctx.fillRect(-2, 2, 4, 9);
    }
    // v2.0.20: a kid on skates — coat, bobble hat, scarf, arms out for
    // balance; fallen kids lie on the ice with skates in the air.
    _iceKid(ctx, k) {
      const fallen = k.state === 'fallen';
      ctx.fillStyle = 'rgba(90,120,160,0.3)';
      ctx.beginPath(); ctx.ellipse(k.x + 2, k.y + 15, fallen ? 24 : 15, 6, 0, 0, 7); ctx.fill();
      ctx.save();
      ctx.translate(k.x, k.y);
      if (fallen) ctx.rotate(1.35);
      else ctx.rotate(Math.sin(k.walk) * 0.06);
      const legSwing = fallen ? 0 : Math.sin(k.walk * 1.6) * 6;
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 8); ctx.lineTo(-6 - legSwing * 0.4, 20);
      ctx.moveTo(4, 8); ctx.lineTo(6 + legSwing * 0.4, 20);
      ctx.stroke();
      if (k.play) { // v2.0.25: playground kids wear boots, not skates
        ctx.fillStyle = '#37474f';
        ctx.fillRect(-11 - legSwing * 0.4, 18, 9, 6);
        ctx.fillRect(2 + legSwing * 0.4, 18, 9, 6);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-11 - legSwing * 0.4, 18, 9, 2.4);
        ctx.fillRect(2 + legSwing * 0.4, 18, 9, 2.4);
      } else {
        ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 2.4; // skate blades
        ctx.beginPath();
        ctx.moveTo(-11 - legSwing * 0.4, 22); ctx.lineTo(-1 - legSwing * 0.4, 22);
        ctx.moveTo(1 + legSwing * 0.4, 22); ctx.lineTo(11 + legSwing * 0.4, 22);
        ctx.stroke();
      }
      ctx.strokeStyle = k.coat; ctx.lineWidth = 5; // arms out for balance
      const armY = fallen ? -16 : -2 + Math.sin(k.walk * 1.6) * 3;
      ctx.beginPath();
      ctx.moveTo(-8, -4); ctx.lineTo(-19, armY);
      ctx.moveTo(8, -4); ctx.lineTo(19, armY - (fallen ? 4 : 0));
      ctx.stroke();
      ctx.fillStyle = k.coat; // puffy coat
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-11, -10, 22, 20, 7); ctx.fill(); }
      else ctx.fillRect(-11, -10, 22, 20);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.moveTo(-9, 4); ctx.lineTo(9, 4); ctx.stroke();
      if (k.girl) { // flared coat skirt
        ctx.fillStyle = k.coat;
        ctx.beginPath(); ctx.moveTo(-11, 4); ctx.lineTo(11, 4); ctx.lineTo(16, 15); ctx.lineTo(-16, 15);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(-16, 13, 32, 3);
      }
      ctx.fillStyle = k.scarf; ctx.fillRect(-8, -13, 16, 5);
      ctx.fillRect(4, -9, 5, 11); // scarf tail
      if (k.girl) { // ponytail + hair sides under the hat
        ctx.fillStyle = k.hair;
        ctx.save(); ctx.translate(9, -24); ctx.rotate(0.5 + Math.sin(k.walk * 1.6) * 0.12);
        ctx.beginPath(); ctx.ellipse(0, 9, 4.6, 11, 0, 0, 7); ctx.fill();
        ctx.restore();
        ctx.fillRect(-12, -26, 4.5, 13); ctx.fillRect(7.5, -26, 4.5, 13);
        ctx.fillStyle = k.scarf; ctx.beginPath(); ctx.arc(9, -26, 3, 0, 7); ctx.fill(); // hair tie
      }
      ctx.fillStyle = k.skin; // head
      ctx.beginPath(); ctx.arc(0, -20, 10, 0, 7); ctx.fill();
      if (!k.girl) { ctx.fillStyle = k.hair; ctx.fillRect(-10, -27, 20, 4); } // fringe
      ctx.fillStyle = '#26303a';
      ctx.beginPath(); ctx.arc(-3.4, -21, 1.7, 0, 7); ctx.arc(3.4, -21, 1.7, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8c5a3a'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (fallen || k.state === 'attack') { ctx.arc(0, -14.5, 3, Math.PI * 1.15, Math.PI * 1.85); } // cross face
      else { ctx.arc(0, -17.5, 3.4, Math.PI * 0.15, Math.PI * 0.85); } // grin
      ctx.stroke();
      ctx.fillStyle = k.hat; // bobble hat
      ctx.beginPath(); ctx.arc(0, -24, 10.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-11, -26, 22, 4.5);
      ctx.beginPath(); ctx.arc(0, -35, 4.4, 0, 7); ctx.fill();
      ctx.restore();
      if (fallen) {
        ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('💫', k.x, k.y - 30);
      }
      // v2.7.66: bought candy floss in hand, eaten on the way back
      if (k.candy && k.candy.phase === 'return' && VIL && !fallen)
        VIL.drawCandyFlossInHand(ctx, k.x + 17, k.y - 8, this.time, k.candy.bite || 0);
    }
    _player(ctx) {
      const p = this.p, t = this.time;
      if (this.invuln > 0 && Math.floor(t * 16) % 2) ctx.globalAlpha = 0.5;
      const fallen = p.fallT > 0; // v2.0.20: lying flat, stars overhead
      const rising = !fallen && p.getupT > 0; // v2.0.31: getting back up
      if (fallen || rising) {
        ctx.fillStyle = 'rgba(90,120,160,0.3)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 14, 26, 7, 0, 0, 7); ctx.fill();
        ctx.save();
        ctx.translate(p.x, p.y);
        // lying: fully sideways; rising: rotate back upright
        const tilt = fallen ? 1.3 : 1.3 * Math.max(0, Math.min(1, p.getupT / 0.45));
        ctx.rotate(tilt * (p.fallSide || 1));
        ctx.translate(-p.x, -p.y);
      }
      const dir = dirOf(p.facing);
      const hopY = p.hop > 0 ? Math.sin((1 - p.hop / 0.38) * Math.PI) * 14 : 0; // v2.0.18: hop onto the ice
      // v2.0.25: standing ON a table/bench lifts the sprite (shadow
      // stays on the furniture); scooping a snowball bends him down.
      const furnY = p.onFurniture && !fallen && !rising ? 17 : 0;
      const scoopY = this.scoopT > 0 ? Math.sin((1 - this.scoopT / 0.38) * Math.PI) * 7 : 0;
      if (furnY) {
        ctx.fillStyle = 'rgba(60,40,20,0.35)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 12, 17, 6, 0, 0, 7); ctx.fill();
      }
      global.Characters.drawCharacterSprite(ctx, 'nathaniel', p.x, p.y - hopY - furnY + scoopY, { facing: p.facing, walkPhase: p.walk, time: t });
      const bob = Math.abs(Math.sin(p.walk)) * 3.2 + hopY + furnY - scoopY;
      ctx.save(); ctx.translate(p.x, p.y - bob); ctx.scale(0.88, 0.88);
      const side = dir === 'left' || dir === 'right';
      if (dir === 'left') ctx.scale(-1, 1);
      // sword behind body when walking up
      const drawSword = () => {
        if (!this.hasSword || this.snowHeld) return; // v2.0.25: sheathed while holding a snowball
        ctx.save();
        const sw = this.swing > 0 ? (1 - this.swing / 0.32) : 0;
        if (side) { ctx.translate(10, 4); ctx.rotate(0.6 + sw * 1.8); }
        else if (dir === 'down') { ctx.translate(13, 4); ctx.rotate(2.6 - sw * 1.6); }
        else { ctx.translate(-13, 2); ctx.rotate(-0.4 + sw * 1.4); }
        this._swordShape(ctx);
        ctx.restore();
      };
      if (dir === 'up') drawSword();
      // puffer jacket
      ctx.fillStyle = '#d6303a';
      const jw = side ? 18 : 26;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-jw / 2, -4, jw, 17, 6); ctx.fill(); } else ctx.fillRect(-jw / 2, -4, jw, 17);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
      for (const yy of [1, 6]) { ctx.beginPath(); ctx.moveTo(-jw / 2 + 2, yy); ctx.lineTo(jw / 2 - 2, yy); ctx.stroke(); }
      if (dir === 'down') { ctx.strokeStyle = '#8c1d24'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 13); ctx.stroke(); }
      ctx.fillStyle = '#fff'; ctx.fillRect(-jw / 2, -6, jw, 4); // fluffy collar
      // bobble hat
      ctx.fillStyle = '#1f5fbf';
      ctx.beginPath(); ctx.arc(side ? -1 : 0, -19, 12.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-13, -21, 26, 5);
      ctx.beginPath(); ctx.arc(side ? -4 : 0, -33, 5, 0, 7); ctx.fill();
      if (dir !== 'up') drawSword();
      if (this.snowHeld) { // v2.0.25: packed snowball in his throwing hand
        const hx = side ? 15 : 14, hy = 2 + Math.sin(t * 6) * 1.4;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(150,180,215,0.9)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(hx, hy, 7.5, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(190,215,240,0.85)';
        ctx.beginPath(); ctx.arc(hx + 2.5, hy + 2.5, 3, 0, 7); ctx.fill();
      }
      ctx.restore();
      if (fallen || rising) ctx.restore();
      if (fallen) {
        ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('💫', p.x, p.y - 32);
      }
      ctx.globalAlpha = 1;
      if (global.Characters.drawNameTag) global.Characters.drawNameTag(ctx, 'nathaniel', p.x, p.y, null);
    }
  }
  WinterYard.W = W; WinterYard.H = H; WinterYard.WORLD_EAST = WORLD_EAST; WinterYard.WORLD_WEST = WORLD_WEST; WinterYard.COOP = COOP;
  // v2.7.64: the real Kamil sprite, shared with the sled race
  // and its rival-select portrait (feet-at-origin, ~62 px tall).
  WinterYard.drawKamilMan = (ctx, t) => WinterYard.prototype._kamilMan.call(null, ctx, t || 0);
  global.WinterYard = WinterYard;
})(window);

