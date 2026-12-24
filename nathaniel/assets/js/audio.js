// AudioManager — Christmas Stealth Soundtrack, SFX & Spoken Voice Lines (.mp3 + speechSynthesis fallback)
(function (global) {
  'use strict';

  const VOICE_FILES = {
    nath_euro:    { src: 'assets/audio/nath_euro.mp3?v=2.0.7',    text: 'Give me one euro!', pitch: 1.35, rate: 1.05 },
    nath_boo:     { src: 'assets/audio/nath_boo.mp3?v=2.0.7',     text: 'Boo! Give me one euro!', pitch: 1.4, rate: 1.08 },
    nath_boo_euro:  { src: 'assets/audio/nath_boo_euro.mp3?v=2.0.7',  text: 'BOO! Give me one euro!', pitch: 1.38, rate: 1.06 },
    nath_boo_cioci: { src: 'assets/audio/nath_boo_cioci.mp3?v=2.0.7', text: 'BOO! Cioci, give me one euro!', pitch: 1.38, rate: 1.06 },
    nath_boo_babci: { src: 'assets/audio/nath_boo_babci.mp3?v=2.0.50', text: 'BOO! Babci, give me one euro!', pitch: 1.38, rate: 1.06 },
    nath_babci:      { src: 'assets/audio/nath_babci.mp3?v=2.0.50',      text: 'Babci! Give me one euro!', pitch: 1.35, rate: 1.05 },
    nath_babci_euro: { src: 'assets/audio/nath_babci_euro.mp3?v=2.0.50', text: 'Babci! Give me one euro!', pitch: 1.35, rate: 1.05 },
    // v2.7.53: same recorded clip, 0.45 s of silence spliced into the
    // gap after "Audi!" — "Oh, Audi! … Cioci is rich!" with a short
    // pause instead of one stream (gap 0.10 s -> 0.55 s, voice intact)
    nath_audi:    { src: 'assets/audio/nath_audi.mp3?v=2.7.53',    text: 'Oh, Audi! Cioci is rich!', pitch: 1.35, rate: 1.05 },
    nath_cioci_euro: { src: 'assets/audio/nath_cioci_euro.mp3?v=2.0.7', text: 'Cioci! Give me one euro!', pitch: 1.35, rate: 1.05 },
    nath_gotcha:  { src: 'assets/audio/nath_gotcha.mp3?v=2.0.50',  text: 'Gotcha!', pitch: 1.4, rate: 1.1 },
    nath_sneaky:  { src: 'assets/audio/nath_sneaky.mp3?v=2.0.50',  text: 'Sneaky time!', pitch: 1.3, rate: 1.0 },
    nath_pet_sky: { src: 'assets/audio/nath_pet_sky.mp3?v=2.0.7', text: 'Good boy, Sky!', pitch: 1.35, rate: 1.05 },
    nath_pet_wednesday: { src: 'assets/audio/nath_pet_wednesday.mp3?v=2.0.7', text: 'Hey Wednesday, good kitty!', pitch: 1.35, rate: 1.05 },
    nath_pet_eve: { src: 'assets/audio/nath_pet_eve.mp3?v=2.0.7', text: 'Hi Eve! Look at you go!', pitch: 1.35, rate: 1.05 },
    nath_pet_fish: { src: 'assets/audio/nath_pet_fish.mp3?v=2.0.50', text: 'Cool fishies!', pitch: 1.35, rate: 1.05 },
    nath_pet_kajtek: { src: 'assets/audio/nath_pet_kajtek.mp3?v=2.0.7', text: 'Hey Kajtek, good boy!', pitch: 1.35, rate: 1.05 },
    nath_pet_shrek: { src: 'assets/audio/nath_pet_shrek.mp3?v=2.0.7', text: "Hey Shrek! Who's a good dog?", pitch: 1.35, rate: 1.05 },
    // v2.0.28: tap-to-call house animals (recorded clips from Grok pack)
    nath_call_sky: { src: 'assets/audio/nath_call_sky.mp3?v=2.0.32', text: 'Sky! Come here!', pitch: 1.35, rate: 1.05 },
    nath_call_wednesday: { src: 'assets/audio/nath_call_wednesday.mp3?v=2.0.32', text: 'Wednesday! Come here!', pitch: 1.35, rate: 1.05 },
    nath_call_eve: { src: 'assets/audio/nath_call_eve.mp3?v=2.0.32', text: 'Eve! Hello!', pitch: 1.35, rate: 1.05 },
    nath_call_fish: { src: 'assets/audio/nath_call_fish.mp3?v=2.0.32', text: 'Hello, fishies!', pitch: 1.35, rate: 1.05 },
    // v2.0.47: hidden Kamil greetings re-generated with Nathaniel's
    // OWN child voice — en-US-AnaNeural, rate +8%, pitch +8 Hz, the
    // exact voice/settings of his original lines (tools/gen_voice.sh
    // in the Grok project; a fresh "Give me one euro!" in this voice
    // matches nath_euro at ~320 Hz median F0). The 2.0.43/2.0.44
    // takes were a different voice (hello_kamil median ~289 Hz,
    // unstable) and did not sound like Nathaniel. Nathaniel greets
    // Kamil; Kamil himself never speaks. Sample for listening:
    // ~/workspace/glosy_2.0.47/probka_hello_kamil_admin_2.0.47.mp3
    nath_hello_kamil: { src: 'assets/audio/nath_hello_kamil.mp3?v=2.0.47', text: 'Hello, Kamil!', pitch: 1.38, rate: 1.05 },
    nath_hello_admin: { src: 'assets/audio/nath_hello_admin.mp3?v=2.0.47', text: 'Hello, game admin!', pitch: 1.38, rate: 1.05 },
    // v2.7.49: Kamil himself speaks for the first time — a friendly
    // adult game-admin voice (local Piper en_US-ryan-high, trimmed,
    // ~-17 LUFS; samples in ~/workspace/glosy_2.7.49/).
    kamil_ufo_invite: { src: 'assets/audio/kamil_ufo_invite.mp3?v=2.7.50', text: 'Nathaniel, you found all ten of me! I made a special game just for you. Aliens are invading a little town, and only you can save it. Do you want to go there now?', pitch: 0.92, rate: 0.98 },
    kamil_ufo_invite_short: { src: 'assets/audio/kamil_ufo_invite_short.mp3?v=2.7.50', text: 'Ready for my special alien game, Nathaniel? Shall we go now?', pitch: 0.92, rate: 0.98 },
    kamil_ufo_reward: { src: 'assets/audio/kamil_ufo_reward.mp3?v=2.7.50', text: 'You saved the town, Nathaniel! Here are twenty euros!', pitch: 0.92, rate: 0.98 },
    // v2.7.54: repeat victories pay nothing — Kamil says this in
    // exactly the same voice (local Piper en_US-ryan-high, trimmed,
    // ~-17 LUFS, same settings as the three lines above).
    kamil_ufo_again: { src: 'assets/audio/kamil_ufo_again.mp3?v=2.7.54', text: 'You defeated the aliens again, Nathaniel! Amazing!', pitch: 0.92, rate: 0.98 },
    // v2.0.50: every Nathaniel line naming Babci re-recorded so he
    // says it the Polish way ("babci", fed to the synthesizer as
    // "Bop-chee" — plain "Babci" came out as "babcia"); bubble and
    // registry text still read Babci. Same registry voice.
    // v2.0.50: drawn-out fake sounds the synthesizer cannot do
    // (Wheee read as "we", Brrr/Shhh/Hehe/Haha/Hiyaa/Bok bok/Phew/
    // Whoa/Yum and "..." pauses) replaced with natural sentences,
    // re-recorded in the same registry voice (en-US-AnaNeural,
    // rate +8%, pitch +8 Hz, trimmed, ~-17 LUFS). "Boo!" stays:
    // it is a real word and the core mechanic. Sample:
    // ~/workspace/glosy_2.0.50/probka_nathaniel_2.0.50.mp3
    // v2.0.49: voice-hole fill — every Nathaniel bubble that used
    // to be silent now has his own recorded line, generated with
    // the exact registry voice (en-US-AnaNeural, rate +8%,
    // pitch +8 Hz, trimmed, ~-17 LUFS; tools/gen_voice.sh).
    // Low-energy run home + safe home are the headline pair.
    nath_run_home: { src: 'assets/audio/nath_run_home.mp3?v=2.0.50', text: 'Time to run home!', pitch: 1.38, rate: 1.05 },
    nath_safe_home: { src: 'assets/audio/nath_safe_home.mp3?v=2.0.50', text: 'Safe at home!', pitch: 1.38, rate: 1.05 },
    nath_warm_inside: { src: 'assets/audio/nath_warm_inside.mp3?v=2.0.50', text: 'Warm inside!', pitch: 1.38, rate: 1.05 },
    nath_brrr_snowy: { src: 'assets/audio/nath_brrr_snowy.mp3?v=2.0.50', text: "It's snowy out here!", pitch: 1.38, rate: 1.05 },
    nath_cant_hide: { src: 'assets/audio/nath_cant_hide.mp3?v=2.0.50', text: "They're watching! I can't hide!", pitch: 1.38, rate: 1.05 },
    nath_cant_get_there: { src: 'assets/audio/nath_cant_get_there.mp3?v=2.0.50', text: "Can't get there!", pitch: 1.38, rate: 1.05 },
    nath_sneaking: { src: 'assets/audio/nath_sneaking.mp3?v=2.0.50', text: 'Sneaking quietly!', pitch: 1.38, rate: 1.05 },
    nath_daddy_look: { src: 'assets/audio/nath_daddy_look.mp3?v=2.0.50', text: 'Daddy! Look!', pitch: 1.38, rate: 1.05 },
    nath_five_euros: { src: 'assets/audio/nath_five_euros.mp3?v=2.0.50', text: 'Five euros!', pitch: 1.38, rate: 1.05 },
    nath_caught_candy: { src: 'assets/audio/nath_caught_candy.mp3?v=2.0.50', text: 'Caught you! Give me five euro!', pitch: 1.38, rate: 1.05 },
    nath_snatched: { src: 'assets/audio/nath_snatched.mp3?v=2.0.50', text: 'Snatched!', pitch: 1.38, rate: 1.05 },
    nath_yummy: { src: 'assets/audio/nath_yummy.mp3?v=2.0.50', text: 'That tastes great!', pitch: 1.38, rate: 1.05 },
    nath_lights_on: { src: 'assets/audio/nath_lights_on.mp3?v=2.0.50', text: 'Lights on!', pitch: 1.38, rate: 1.05 },
    nath_hehe: { src: 'assets/audio/nath_hehe.mp3?v=2.0.50', text: 'That was funny!', pitch: 1.38, rate: 1.05 },
    nath_eggs_babci: { src: 'assets/audio/nath_eggs_babci.mp3?v=2.0.50', text: 'Eggs for Babci!', pitch: 1.38, rate: 1.05 },
    nath_sparkles: { src: 'assets/audio/nath_sparkles.mp3?v=2.0.50', text: 'Something sparkles, get closer!', pitch: 1.38, rate: 1.05 },
    nath_sled_got: { src: 'assets/audio/nath_sled_got.mp3?v=2.0.50', text: 'Got the sled!', pitch: 1.38, rate: 1.05 },
    nath_sled_boar_again: { src: 'assets/audio/nath_sled_boar_again.mp3?v=2.0.50', text: 'Heave! Boar sled again!', pitch: 1.38, rate: 1.05 },
    nath_sled_parked: { src: 'assets/audio/nath_sled_parked.mp3?v=2.0.50', text: 'Sled parked!', pitch: 1.38, rate: 1.05 },
    nath_sled_boar_parked: { src: 'assets/audio/nath_sled_boar_parked.mp3?v=2.0.50', text: 'Boar parked on the sled!', pitch: 1.38, rate: 1.05 },
    nath_need_sled: { src: 'assets/audio/nath_need_sled.mp3?v=2.0.50', text: 'I need the sled!', pitch: 1.38, rate: 1.05 },
    nath_sled_closer: { src: 'assets/audio/nath_sled_closer.mp3?v=2.0.50', text: 'The sled! Get closer!', pitch: 1.38, rate: 1.05 },
    nath_get_closer_boar: { src: 'assets/audio/nath_get_closer_boar.mp3?v=2.0.50', text: 'Get closer to the boar!', pitch: 1.38, rate: 1.05 },
    nath_boar_loaded: { src: 'assets/audio/nath_boar_loaded.mp3?v=2.0.50', text: 'Heave! Boar loaded!', pitch: 1.38, rate: 1.05 },
    nath_too_lively: { src: 'assets/audio/nath_too_lively.mp3?v=2.0.50', text: 'Too lively! Defeat him first!', pitch: 1.38, rate: 1.05 },
    nath_hopscotch: { src: 'assets/audio/nath_hopscotch.mp3?v=2.0.50', text: 'Hopscotch!', pitch: 1.38, rate: 1.05 },
    // v2.0.59: sofa/armchair bouncing lines — same registry voice
    // (en-US-AnaNeural, rate +8%, pitch +8 Hz, trimmed, ~-17 LUFS),
    // short natural sentences, no drawn-out fake sounds.
    nath_bounce1: { src: 'assets/audio/nath_bounce1.mp3?v=2.0.59', text: "It's so much fun!", pitch: 1.38, rate: 1.05 },
    nath_bounce2: { src: 'assets/audio/nath_bounce2.mp3?v=2.0.59', text: 'Bounce, bounce, bounce!', pitch: 1.38, rate: 1.05 },
    nath_bounce3: { src: 'assets/audio/nath_bounce3.mp3?v=2.0.59', text: "Look at me, I'm bouncing!", pitch: 1.38, rate: 1.05 },
    nath_bounce4: { src: 'assets/audio/nath_bounce4.mp3?v=2.0.59', text: 'Up and down, up and down!', pitch: 1.38, rate: 1.05 },
    nath_bounce5: { src: 'assets/audio/nath_bounce5.mp3?v=2.0.59', text: 'This is the best!', pitch: 1.38, rate: 1.05 },
    nath_playground_back: { src: 'assets/audio/nath_playground_back.mp3?v=2.0.50', text: 'Back on the playground!', pitch: 1.38, rate: 1.05 },
    nath_basket_full: { src: 'assets/audio/nath_basket_full.mp3?v=2.0.50', text: 'Basket full! Take the eggs home to Babci!', pitch: 1.38, rate: 1.05 },
    nath_hens_resting: { src: 'assets/audio/nath_hens_resting.mp3?v=2.0.50', text: 'Hens are resting!', pitch: 1.38, rate: 1.05 },
    nath_full_energy: { src: 'assets/audio/nath_full_energy.mp3?v=2.0.50', text: "I'm full!", pitch: 1.38, rate: 1.05 },
    nath_need_more_euros: { src: 'assets/audio/nath_need_more_euros.mp3?v=2.0.50', text: 'I need more euros!', pitch: 1.38, rate: 1.05 },
    nath_yum_burger: { src: 'assets/audio/nath_yum_burger.mp3?v=2.0.50', text: 'Full energy again!', pitch: 1.38, rate: 1.05 },
    nath_sugar_rush: { src: 'assets/audio/nath_sugar_rush.mp3?v=2.0.50', text: 'Sugar rush!', pitch: 1.38, rate: 1.05 },
    nath_warm_cocoa: { src: 'assets/audio/nath_warm_cocoa.mp3?v=2.0.50', text: 'Warm cocoa!', pitch: 1.38, rate: 1.05 },
    nath_go_on_kajtek: { src: 'assets/audio/nath_go_on_kajtek.mp3?v=2.0.50', text: 'Go on, Kajtek!', pitch: 1.38, rate: 1.05 },
    nath_go_on_shrek: { src: 'assets/audio/nath_go_on_shrek.mp3?v=2.0.50', text: 'Go on, Shrek!', pitch: 1.38, rate: 1.05 },
    nath_mind_gate: { src: 'assets/audio/nath_mind_gate.mp3?v=2.0.50', text: 'Mind the gate!', pitch: 1.38, rate: 1.05 },
    nath_gate_shut: { src: 'assets/audio/nath_gate_shut.mp3?v=2.0.50', text: 'Gate shut!', pitch: 1.38, rate: 1.05 },
    nath_gate_open: { src: 'assets/audio/nath_gate_open.mp3?v=2.0.50', text: 'Gate open!', pitch: 1.38, rate: 1.05 },
    nath_mushroom_pick: { src: 'assets/audio/nath_mushroom_pick.mp3?v=2.0.50', text: 'Pick three brown, thick-stem ones!', pitch: 1.38, rate: 1.05 },
    nath_mushroom_yuck: { src: 'assets/audio/nath_mushroom_yuck.mp3?v=2.0.50', text: 'Yuck! Not that one!', pitch: 1.38, rate: 1.05 },
    nath_mushroom_three: { src: 'assets/audio/nath_mushroom_three.mp3?v=2.0.50', text: 'Three good ones!', pitch: 1.38, rate: 1.05 },
    nath_mushroom_good: { src: 'assets/audio/nath_mushroom_good.mp3?v=2.0.50', text: 'Good one!', pitch: 1.38, rate: 1.05 },
    nath_sled_hill: { src: 'assets/audio/nath_sled_hill.mp3?v=2.0.50', text: 'I need my sled for the hill! Bring it up here!', pitch: 1.38, rate: 1.05 },
    nath_sled_resting: { src: 'assets/audio/nath_sled_resting.mp3?v=2.0.50', text: 'Sled is resting!', pitch: 1.38, rate: 1.05 },
    nath_trap_back: { src: 'assets/audio/nath_trap_back.mp3?v=2.0.50', text: 'Got my trap back!', pitch: 1.38, rate: 1.05 },
    nath_trap_back_throw: { src: 'assets/audio/nath_trap_back_throw.mp3?v=2.0.50', text: 'Trap back! Throw it again!', pitch: 1.38, rate: 1.05 },
    nath_sword_pickup: { src: 'assets/audio/nath_sword_pickup.mp3?v=2.0.50', text: 'A sword for me!', pitch: 1.38, rate: 1.05 },
    nath_trap_pickup: { src: 'assets/audio/nath_trap_pickup.mp3?v=2.0.50', text: 'A bear trap!', pitch: 1.38, rate: 1.05 },
    nath_two_traps: { src: 'assets/audio/nath_two_traps.mp3?v=2.0.50', text: 'Two traps for me!', pitch: 1.38, rate: 1.05 },
    nath_trap_away: { src: 'assets/audio/nath_trap_away.mp3?v=2.0.50', text: 'Trap away!', pitch: 1.38, rate: 1.05 },
    nath_sword_ha: { src: 'assets/audio/nath_sword_ha.mp3?v=2.0.50', text: 'Take that!', pitch: 1.38, rate: 1.05 },
    nath_snowfort_down: { src: 'assets/audio/nath_snowfort_down.mp3?v=2.0.50', text: 'Snow fort demolished!', pitch: 1.38, rate: 1.05 },
    nath_bok_bok: { src: 'assets/audio/nath_bok_bok.mp3?v=2.0.50', text: 'Run, chickens, run!', pitch: 1.38, rate: 1.05 },
    nath_no_snow_ice: { src: 'assets/audio/nath_no_snow_ice.mp3?v=2.0.50', text: 'No snow on the ice!', pitch: 1.38, rate: 1.05 },
    nath_no_snow_road: { src: 'assets/audio/nath_no_snow_road.mp3?v=2.0.50', text: 'No snow on the road!', pitch: 1.38, rate: 1.05 },
    nath_snowball: { src: 'assets/audio/nath_snowball.mp3?v=2.0.50', text: 'Snowball!', pitch: 1.38, rate: 1.05 },
    nath_sword_away_snowball: { src: 'assets/audio/nath_sword_away_snowball.mp3?v=2.0.50', text: 'Sword away, snowball time!', pitch: 1.38, rate: 1.05 },
    nath_take_that: { src: 'assets/audio/nath_take_that.mp3?v=2.0.50', text: 'Take that!', pitch: 1.38, rate: 1.05 },
    nath_got_remek: { src: 'assets/audio/nath_got_remek.mp3?v=2.0.50', text: 'Got Uncle Remek!', pitch: 1.38, rate: 1.05 },
    nath_got_oliwia: { src: 'assets/audio/nath_got_oliwia.mp3?v=2.0.50', text: 'Got Oliwia!', pitch: 1.38, rate: 1.05 },
    nath_got_lenka: { src: 'assets/audio/nath_got_lenka.mp3?v=2.0.50', text: 'Got Lenka!', pitch: 1.38, rate: 1.05 },
    nath_got_cioci: { src: 'assets/audio/nath_got_cioci.mp3?v=2.0.50', text: 'Got Cioci!', pitch: 1.38, rate: 1.05 },
    nath_scared_boar: { src: 'assets/audio/nath_scared_boar.mp3?v=2.0.50', text: 'Scared him!', pitch: 1.38, rate: 1.05 },
    nath_cioci_got_me: { src: 'assets/audio/nath_cioci_got_me.mp3?v=2.0.50', text: 'Cioci got me!', pitch: 1.38, rate: 1.05 },
    nath_hey_cold: { src: 'assets/audio/nath_hey_cold.mp3?v=2.0.50', text: 'Hey! Cold!', pitch: 1.38, rate: 1.05 },
    nath_smash_all: { src: 'assets/audio/nath_smash_all.mp3?v=2.0.50', text: 'Smash it all!', pitch: 1.38, rate: 1.05 },
    nath_everything_smashed: { src: 'assets/audio/nath_everything_smashed.mp3?v=2.0.50', text: 'Everything is smashed!', pitch: 1.38, rate: 1.05 },
    nath_snowman_take: { src: 'assets/audio/nath_snowman_take.mp3?v=2.0.50', text: 'Take that, snowman!', pitch: 1.38, rate: 1.05 },
    nath_snow_figures_down: { src: 'assets/audio/nath_snow_figures_down.mp3?v=2.0.50', text: 'All the snow figures are down!', pitch: 1.38, rate: 1.05 },
    nath_boar_stays: { src: 'assets/audio/nath_boar_stays.mp3?v=2.0.50', text: 'He stays! Get the sled!', pitch: 1.38, rate: 1.05 },
    nath_laundry_take: { src: 'assets/audio/nath_laundry_take.mp3?v=2.0.50', text: 'Take that, laundry!', pitch: 1.38, rate: 1.05 },
    nath_washing_down: { src: 'assets/audio/nath_washing_down.mp3?v=2.0.50', text: 'All the washing is down!', pitch: 1.38, rate: 1.05 },
    nath_ouch_ice: { src: 'assets/audio/nath_ouch_ice.mp3?v=2.0.50', text: 'Ouch, that hurt!', pitch: 1.38, rate: 1.05 },
    nath_hey_no_fair: { src: 'assets/audio/nath_hey_no_fair.mp3?v=2.0.50', text: 'Hey! No fair!', pitch: 1.38, rate: 1.05 },
    nath_wheee_ice: { src: 'assets/audio/nath_wheee_ice.mp3?v=2.0.50', text: 'Look at me sliding!', pitch: 1.38, rate: 1.05 },
    nath_golden_star: { src: 'assets/audio/nath_golden_star.mp3?v=2.0.50', text: 'A golden star!', pitch: 1.38, rate: 1.05 },
    nath_gotcha_boar: { src: 'assets/audio/nath_gotcha_boar.mp3?v=2.0.50', text: 'Gotcha, boar!', pitch: 1.38, rate: 1.05 },
    nath_park_boar_first: { src: 'assets/audio/nath_park_boar_first.mp3?v=2.0.50', text: 'Park the boar sled first!', pitch: 1.38, rate: 1.05 },

    daddy_kurde1: { src: 'assets/audio/daddy_kurde1.mp3?v=2.0.7', text: 'Oh, kurde!', pitch: 0.85, rate: 1.0 },
    daddy_kurde2: { src: 'assets/audio/daddy_kurde2.mp3?v=2.0.7', text: 'Kurde, these lights!', pitch: 0.85, rate: 1.0 },
    daddy_kurde3: { src: 'assets/audio/daddy_kurde3.mp3?v=2.0.7', text: 'Ah, kurde, my toe!', pitch: 0.88, rate: 1.05 },
    daddy_darn:   { src: 'assets/audio/daddy_darn.mp3?v=2.0.7',   text: 'Darn it!', pitch: 0.85, rate: 1.0 },
    daddy_giveback: { src: 'assets/audio/daddy_giveback.mp3?v=2.0.7', text: 'Hey! Give me back one euro!', pitch: 0.88, rate: 1.04 },
    daddy_caught_mess: { src: 'assets/audio/daddy_caught_mess.mp3?v=2.0.7', text: 'Hey! Nathaniel, stop messing around! Give me one euro!', pitch: 0.88, rate: 1.02 },
    daddy_pay:    { src: 'assets/audio/daddy_pay.mp3?v=2.0.7',    text: "Alright, alright, here's one euro!", pitch: 0.88, rate: 1.0 },
    // v2.0.28: boar-on-a-sled hallway scene
    daddy_boar1: { src: 'assets/audio/daddy_boar1.mp3?v=2.0.32', text: 'What have you got there, Nathaniel?', pitch: 0.88, rate: 1.0 },
    daddy_boar2: { src: 'assets/audio/daddy_boar2.mp3?v=2.0.32', text: 'A boar?! On a sled?!', pitch: 0.88, rate: 1.0 },
    daddy_boar3: { src: 'assets/audio/daddy_boar3.mp3?v=2.0.32', text: 'Ha! Five euros, you earned it!', pitch: 0.88, rate: 1.0 },
    daddy_boar4: { src: 'assets/audio/daddy_boar4.mp3?v=2.0.32', text: 'Good job, son!', pitch: 0.88, rate: 1.0 },

    anika_kurde:  { src: 'assets/audio/anika_kurde.mp3?v=2.0.7',  text: 'Oh, kurde, the cookies!', pitch: 1.08, rate: 1.02 },
    anika_giveback: { src: 'assets/audio/anika_giveback.mp3?v=2.0.7', text: 'Hey! Give me back one euro!', pitch: 1.08, rate: 1.04 },
    anika_caught_mess: { src: 'assets/audio/anika_caught_mess.mp3?v=2.0.7', text: 'Nathaniel! Stop making a mess! Give me one euro!', pitch: 1.08, rate: 1.02 },
    anika_pay:    { src: 'assets/audio/anika_pay.mp3?v=2.0.7',    text: "Okay, sneaky boy, here's one euro!", pitch: 1.08, rate: 1.0 },

    cioci_caught: { src: 'assets/audio/cioci_caught.mp3?v=2.0.7', text: 'Aha! Caught you, little stalker!', pitch: 1.15, rate: 1.05 },
    cioci_tidy:   { src: 'assets/audio/cioci_tidy.mp3?v=2.0.7',   text: 'Oh Nathaniel, what a cheeky mess! Let me put this back.', pitch: 1.15, rate: 1.04 },
    cioci_giveback: { src: 'assets/audio/cioci_giveback.mp3?v=2.0.7', text: 'Aha! Give me back one euro!', pitch: 1.15, rate: 1.05 },
    cioci_pay:    { src: 'assets/audio/cioci_pay.mp3?v=2.0.7',    text: "Haha, okay, here's one euro!", pitch: 1.15, rate: 1.04 },

    cioci_caught_sweets: { src: 'assets/audio/cioci_caught_sweets.mp3?v=2.0.7', text: "Oops! You caught me, Nathaniel! Here's 5 euro, don't tell Babci!", pitch: 1.15, rate: 1.04 },
    // v2.0.28: Cioci outdoor visit + snowball fight
    // v2.0.32: Grok regenerated voice pack v2.3 (17 clips, natural tempo, no atempo)
    cioci_found1: { src: 'assets/audio/cioci_found1.mp3?v=2.0.32', text: 'There you are!', pitch: 1.15, rate: 1.04 },
    cioci_found2: { src: 'assets/audio/cioci_found2.mp3?v=2.0.32', text: 'Found you, Nathaniel!', pitch: 1.15, rate: 1.04 },
    cioci_found3: { src: 'assets/audio/cioci_found3.mp3?v=2.0.32', text: 'Ah, there you are, sweetheart!', pitch: 1.15, rate: 1.04 },
    cioci_found4: { src: 'assets/audio/cioci_found4.mp3?v=2.0.32', text: 'I was looking for you!', pitch: 1.15, rate: 1.04 },
    cioci_found5: { src: 'assets/audio/cioci_found5.mp3?v=2.0.32', text: 'There he is!', pitch: 1.15, rate: 1.04 },
    cioci_cold1: { src: 'assets/audio/cioci_cold1.mp3?v=2.0.32', text: "Brrr, it's freezing out here!", pitch: 1.15, rate: 1.04 },
    cioci_cold2: { src: 'assets/audio/cioci_cold2.mp3?v=2.0.32', text: "Oh, it's so cold!", pitch: 1.15, rate: 1.04 },
    cioci_snowball: { src: 'assets/audio/cioci_snowball.mp3?v=2.0.32', text: 'Hey! You cheeky boy!', pitch: 1.15, rate: 1.04 },
    cioci_snowball_back: { src: 'assets/audio/cioci_snowball_back.mp3?v=2.0.32', text: 'Take that!', pitch: 1.15, rate: 1.04 },
    // v2.7.52: Cioci spots the wild boars and runs home — 3-clip
    // pool (user pack, installed byte-for-byte), rotated at random,
    // never the same clip twice in a row (see CIOCI_BOAR_LINES).
    cioci_boars_home_1: { src: 'assets/audio/cioci_boars_home_1.mp3?v=2.7.52', text: "Oh no, wild boars! Quick, let's run home!", pitch: 1.15, rate: 1.04 },
    cioci_boars_home_2: { src: 'assets/audio/cioci_boars_home_2.mp3?v=2.7.52', text: 'Whoa! Wild boars! Run back to the house, quick!', pitch: 1.15, rate: 1.04 },
    cioci_boars_home_3: { src: 'assets/audio/cioci_boars_home_3.mp3?v=2.7.52', text: 'Aah! Wild boars! Run home, run home!', pitch: 1.15, rate: 1.04 },

    babci_kurde:        { src: 'assets/audio/babci_kurde.mp3?v=2.0.7',        text: 'Kurde!', pitch: 0.95, rate: 0.92 },
    babci_oh_sugar:     { src: 'assets/audio/babci_oh_sugar.mp3?v=2.0.7',     text: 'Oh, sugar!', pitch: 0.95, rate: 0.92 },
    babci_fiddlesticks: { src: 'assets/audio/babci_fiddlesticks.mp3?v=2.0.7', text: 'Fiddlesticks!', pitch: 0.95, rate: 0.92 },
    babci_blast_it:     { src: 'assets/audio/babci_blast_it.mp3?v=2.0.7',     text: 'Blast it!', pitch: 0.95, rate: 0.92 },
    babci_oh_my:        { src: 'assets/audio/babci_oh_my.mp3?v=2.0.7',        text: 'Oh my!', pitch: 0.95, rate: 0.92 },
    babci_react_1:      { src: 'assets/audio/babci_react_1.mp3?v=2.0.7',      text: 'Oh my stars! One euro, kochanie.', pitch: 0.95, rate: 0.92 },
    babci_react_2:      { src: 'assets/audio/babci_react_2.mp3?v=2.0.7',      text: 'Babci pays up!', pitch: 0.95, rate: 0.92 },
    babci_react_3:      { src: 'assets/audio/babci_react_3.mp3?v=2.0.7',      text: 'You clever little stalker!', pitch: 0.95, rate: 0.92 },
    babci_spot_1:       { src: 'assets/audio/babci_spot_1.mp3?v=2.0.7',       text: 'I can see you, Nathaniel!', pitch: 0.95, rate: 0.92 },
    babci_spot_2:       { src: 'assets/audio/babci_spot_2.mp3?v=2.0.7',       text: 'Nathaniel! I can see you!', pitch: 0.95, rate: 0.92 },
    babci_spot_3:       { src: 'assets/audio/babci_spot_3.mp3?v=2.0.7',       text: 'There you are, Nathaniel!', pitch: 0.95, rate: 0.92 },
    babci_ambient_1:    { src: 'assets/audio/babci_ambient_1.mp3?v=2.0.7',    text: 'Such a nice Christmas.', pitch: 0.95, rate: 0.92 },
    babci_ambient_2:    { src: 'assets/audio/babci_ambient_2.mp3?v=2.0.7',    text: 'Where is my knitting?', pitch: 0.95, rate: 0.92 },
    babci_ambient_3:    { src: 'assets/audio/babci_ambient_3.mp3?v=2.0.7',    text: 'Ah, peace and quiet.', pitch: 0.95, rate: 0.92 },
    babci_scared:       { src: 'assets/audio/babci_scared.mp3?v=2.0.7',       text: 'Oh my heart! Nathaniel!', pitch: 0.95, rate: 0.92 },
    babci_test:         { src: 'assets/audio/babci_test.mp3?v=2.0.7',         text: 'Babci has a euro for you, kochanie.', pitch: 0.95, rate: 0.92 },
    // v2.0.34: egg delivery line (approved sample, three euros —
    // never babci_react_1's "one euro" at the egg handover)
    babci_eggs_3euro:   { src: 'assets/audio/babci_eggs_3euro.mp3?v=2.0.34', text: 'Thank you for the eggs, kochanie! Here are three euros!', pitch: 0.95, rate: 0.92 },

    // v2.0.36: Uncle Remek re-voiced — higher, normal, calm male
    // voice (was very deep in 2.0.35); clean-shaven, short greying
    // hair. Oliwia & Lena from v2.0.35 unchanged. Generated by
    // Stachu; samples in ~/workspace/glosy_2.0.36/.
    remek_hello:     { src: 'assets/audio/remek_hello.mp3?v=2.0.37',     text: 'Mind your step, Nathaniel. Uncle Remek is working here.', pitch: 1.0, rate: 0.94 },
    remek_smash1:    { src: 'assets/audio/remek_smash1.mp3?v=2.0.37',    text: 'Hey! Nathaniel! That was my good crate!', pitch: 1.0, rate: 0.96 },
    remek_smash2:    { src: 'assets/audio/remek_smash2.mp3?v=2.0.37',    text: 'Oi! Watch it, little stalker!', pitch: 1.0, rate: 0.96 },
    remek_smash3:    { src: 'assets/audio/remek_smash3.mp3?v=2.0.37',    text: 'Kurde! Mind the hay, boy!', pitch: 1.0, rate: 0.96 },
    remek_smash4:    { src: 'assets/audio/remek_smash4.mp3?v=2.0.37',    text: 'You break it, you stack it!', pitch: 1.0, rate: 0.96 },
    remek_all:       { src: 'assets/audio/remek_all.mp3?v=2.0.37',       text: 'Fine... two euros for the show. Now let me work!', pitch: 1.0, rate: 0.94 },
    remek_sword:     { src: 'assets/audio/remek_sword.mp3?v=2.0.37',     text: 'Oi! Careful with that sword!', pitch: 1.0, rate: 0.96 },
    remek_tap1:      { src: 'assets/audio/remek_tap1.mp3?v=2.0.37',      text: "I'm fixing this shelf. Again.", pitch: 1.0, rate: 0.94 },
    remek_tap2:      { src: 'assets/audio/remek_tap2.mp3?v=2.0.37',      text: 'Hand me that hammer... no, not the sword!', pitch: 1.0, rate: 0.96 },
    remek_ambient_1: { src: 'assets/audio/remek_ambient_1.mp3?v=2.0.37', text: 'Hmm... this plank goes here.', pitch: 1.0, rate: 0.92 },

    // v2.0.39: Mr Fix-It — the deep handyman voice (the low voice
    // that did not suit Uncle Remek in 2.0.35, re-cast here).
    // Generated by Stachu; sample in ~/workspace/glosy_2.0.39/.
    fixit_hello:   { src: 'assets/audio/fixit_hello.mp3?v=2.0.39',   text: "Hello, Nathaniel! I'm Mister Fix-It. I fix everything!", pitch: 0.85, rate: 0.92 },
    fixit_work1:   { src: 'assets/audio/fixit_work1.mp3?v=2.0.39',   text: 'There we go. Good as new!', pitch: 0.85, rate: 0.92 },
    fixit_work2:   { src: 'assets/audio/fixit_work2.mp3?v=2.0.39',   text: 'A little hammering, a little magic.', pitch: 0.85, rate: 0.92 },
    fixit_work3:   { src: 'assets/audio/fixit_work3.mp3?v=2.0.39',   text: 'Hmm. This needs a proper fix.', pitch: 0.85, rate: 0.92 },
    fixit_laundry: { src: 'assets/audio/fixit_laundry.mp3?v=2.0.39', text: "Don't worry, I'll sew the laundry back together.", pitch: 0.85, rate: 0.92 },
    fixit_remek:   { src: 'assets/audio/fixit_remek.mp3?v=2.0.39',   text: "Remek, my friend! I'll help you rebuild this shed.", pitch: 0.85, rate: 0.92 },
    fixit_snow:    { src: 'assets/audio/fixit_snow.mp3?v=2.0.39',    text: 'Even snowmen deserve a second chance.', pitch: 0.85, rate: 0.92 },
    fixit_done:    { src: 'assets/audio/fixit_done.mp3?v=2.0.39',    text: 'All fixed! Now, where is my tea?', pitch: 0.85, rate: 0.92 },
    fixit_tap:     { src: 'assets/audio/fixit_tap.mp3?v=2.0.39',     text: 'Careful, Nathaniel. I just fixed that!', pitch: 0.85, rate: 0.92 },

    oliwia_hello: { src: 'assets/audio/oliwia_hello.mp3?v=2.0.37', text: 'Nathaniel! Want to play hopscotch with us?', pitch: 1.55, rate: 1.06 },
    oliwia_turn:  { src: 'assets/audio/oliwia_turn.mp3?v=2.0.37',  text: 'Your turn! Hop on the glowing squares, one to ten!', pitch: 1.55, rate: 1.06 },
    oliwia_cheer: { src: 'assets/audio/oliwia_cheer.mp3?v=2.0.37', text: 'You did it! Ten! Here are two euros!', pitch: 1.55, rate: 1.06 },
    oliwia_oops:  { src: 'assets/audio/oliwia_oops.mp3?v=2.0.37',  text: 'Oops! Wrong square! Start again!', pitch: 1.55, rate: 1.06 },
    oliwia_tap:   { src: 'assets/audio/oliwia_tap.mp3?v=2.0.42',   text: "I'm Oliwia! Lenka always wins, but not today!", pitch: 1.55, rate: 1.06 },
    oliwia_sword: { src: 'assets/audio/oliwia_sword.mp3?v=2.0.37', text: 'Hey! No swords in hopscotch!', pitch: 1.55, rate: 1.08 },

    lena_hello: { src: 'assets/audio/lena_hello.mp3?v=2.0.37', text: "Hi Nathaniel! We're playing hopscotch by the hammock!", pitch: 1.48, rate: 1.06 },
    lena_rules: { src: 'assets/audio/lena_rules.mp3?v=2.0.37', text: 'Step only on the glowing square. No skipping!', pitch: 1.48, rate: 1.06 },
    lena_cheer: { src: 'assets/audio/lena_cheer.mp3?v=2.0.37', text: 'Yay! Perfect hopping, Nathaniel!', pitch: 1.48, rate: 1.06 },
    lena_oops:  { src: 'assets/audio/lena_oops.mp3?v=2.0.37',  text: 'Hee hee! That was the wrong one!', pitch: 1.48, rate: 1.06 },
    lena_tap:   { src: 'assets/audio/lena_tap.mp3?v=2.0.42',   text: "I'm Lenka! Throw the stone and hop, hop, hop!", pitch: 1.48, rate: 1.06 },
    lena_sword: { src: 'assets/audio/lena_sword.mp3?v=2.0.37', text: "Careful! You'll cut the chalk lines!", pitch: 1.48, rate: 1.08 },
  };

  class AudioManager {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.muted = false;
      this.unlocked = false;
      this.musicPlaying = false;
      this.musicTimer = null;
      this.stepIndex = 0;

      this.voiceElements = {};
      this.voiceBuffers = {};
      this.voiceBufferPromises = {};
      this.activeVoiceKey = null; // newest foreground voice (v2.0.10 mixer)
      this.usingWebAudioGain = false;
      this.voiceQueue = []; // kept for compat; voices no longer wait in a queue
      this.voiceBusy = false;
      this.activeVoices = []; // all currently talking, ducked by age
      this._voiceSeq = 0;
      // v2.0.37: Oliwia & Lena share ONE voice lane. They used to be
      // two independent speakers in the ducking mixer, and the yard
      // fired the second girl on a fixed 1.7-1.9 s timer while the
      // clips run 2.3-4.1 s — so they always talked over each other,
      // and tap/oops cooldowns (2.6 s) were shorter than the clips,
      // restarting the same line. Now: one girl speaks at a time,
      // the next line waits in a one-slot queue (newest wins the
      // slot), the same clip never repeats inside the cooldown, and
      // the bubble appears when the voice actually starts (onStart).
      // Against everyone else the old rule stands: newest line is
      // loudest, older voices duck under it.
      this._girlQueue = []; // at most one waiting girl line
      this._girlGapTimer = null;
      this._voiceStartedAt = {}; // key -> ms, repeat-cooldown clock
      this.animalGain = null;
      this.barkBuffer = null; // v2.0.13: real dog bark recording
      this.barkBufferPromise = null;

      this._preloadVoices();
    }

    _preloadVoices() {
      for (const [key, info] of Object.entries(VOICE_FILES)) {
        const el = new Audio();
        el.preload = 'auto';
        el.src = info.src;
        el.volume = 0.95;
        this.voiceElements[key] = el;
      }
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 0.85;
          this.masterGain.connect(this.ctx.destination);

          this.musicGain = this.ctx.createGain();
          this.musicGain.gain.value = 0.24;
          this.musicGain.connect(this.masterGain);

          this.sfxGain = this.ctx.createGain();
          this.sfxGain.gain.value = 0.55;
          this.sfxGain.connect(this.masterGain);

          // Animal voices on their own bus so they duck under spoken lines.
          this.animalGain = this.ctx.createGain();
          this.animalGain.gain.value = 1.0;
          this.animalGain.connect(this.masterGain);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this._loadBarkBuffer();
      this.unlocked = true;
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.04);
      }
      if (this.muted) this._stopAllVoices();
      if (this.muted && global.speechSynthesis) {
        try { global.speechSynthesis.cancel(); } catch (_) {}
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    // ==================== CHRISTMAS STEALTH MUSIC ====================
    startMusic() {
      this.unlock();
      if (this.musicPlaying) return;
      this.musicPlaying = true;
      this.stepIndex = 0;

      // Jaunty playful Christmas-stealth loop (16th-note grid at ~118 BPM)
      // D minor / F major festive caper (pizzicato bass + celesta bells + sleigh shimmer)
      const bassNotes = [
        146.83, 0, 174.61, 0, 220.00, 0, 174.61, 0,
        130.81, 0, 164.81, 0, 196.00, 0, 164.81, 0,
        116.54, 0, 146.83, 0, 174.61, 0, 146.83, 0,
        110.00, 0, 138.59, 0, 164.81, 0, 138.59, 0,
      ];
      const bellNotes = [
        587.33, 0, 659.25, 698.46, 880.00, 0, 698.46, 0,
        523.25, 0, 587.33, 659.25, 783.99, 0, 0,      0,
        587.33, 0, 698.46, 880.00, 932.33, 0, 880.00, 698.46,
        659.25, 0, 587.33, 554.37, 587.33, 0, 0,      0,
      ];

      const tickMs = 245;
      const playStep = () => {
        if (!this.musicPlaying) return;
        if (this.ctx && !this.muted && this.ctx.state === 'running') {
          const now = this.ctx.currentTime;
          const idx = this.stepIndex % bassNotes.length;

          // Pizzicato stealth bass
          const bFreq = bassNotes[idx];
          if (bFreq > 0) {
            this._playPizz(bFreq, now, 0.16, 0.35);
          }

          // Festive music-box bell melody
          const mFreq = bellNotes[idx];
          if (mFreq > 0) {
            this._playBell(mFreq, now, 0.34, 0.22);
          }

          // Soft sleigh-bell shimmer on off-beats
          if (idx % 4 === 2) {
            this._playSleighShimmer(now, 0.06);
          }

          this.stepIndex++;
        }
        // v2.0.31: while the context is still resuming after the
        // TAP TO START gesture, retry quickly so the first notes
        // land immediately instead of a full tick late.
        const delay = (this.ctx && this.ctx.state !== 'running') ? 50 : tickMs;
        this.musicTimer = setTimeout(playStep, delay);
      };
      playStep();
    }

    stopMusic() {
      this.musicPlaying = false;
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }

    _playPizz(freq, time, dur, vol) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }

    _playBell(freq, time, dur, vol) {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 2, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      const g2 = this.ctx.createGain();
      g2.gain.value = 0.22;
      osc2.connect(g2);
      g2.connect(gain);
      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(time);
      osc2.start(time);
      osc.stop(time + dur + 0.03);
      osc2.stop(time + dur + 0.03);
    }

    _playSleighShimmer(time, vol) {
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.06);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6200;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);

      noise.connect(hp);
      hp.connect(gain);
      gain.connect(this.musicGain);
      noise.start(time);
    }

    // ==================== SPOKEN VOICE LINES ====================
    // v2.0.10 voice priority (user's rule): the LAST voice is the important
    // one. A new foreground line starts immediately at full volume — it never
    // waits in a queue and never brutally cuts the others off. Earlier lines
    // keep playing, ducked by age: newest 100%, then 38%, 22%, 14%. When the
    // newest line ends, the next one swells back up. Background/ambient
    // lines (Babci humming to herself) are always the quietest: they never
    // steal the top slot, and drop to 16% under any foreground voice.
    // Music and animal sounds duck gently under foreground voices too.
    _voiceCategory(key) {
      return key.indexOf('_ambient_') >= 0 ? 'background' : 'foreground';
    }

    // v2.0.20: every clip belongs to ONE speaker (key prefix). Different
    // speakers may overlap (newest loudest, older ducked), but the SAME
    // speaker interrupting their own line must never talk in two voices:
    // their previous line fades to zero immediately.
    _voiceSpeaker(key) {
      const prefix = String(key || '').split('_')[0];
      return prefix === 'nath' ? 'nathaniel' : prefix;
    }

    voiceKeys() { return Object.keys(VOICE_FILES); } // v2.0.28 QA: every registered clip
    playVoice(key, opts = {}) {
      const priority = !!opts.priority;
      const guardFn = typeof opts.guardFn === 'function' ? opts.guardFn : null;
      const volume = typeof opts.volume === 'number' ? opts.volume : 1.0;
      const volumeFn = typeof opts.volumeFn === 'function' ? opts.volumeFn : null;
      const onStart = typeof opts.onStart === 'function' ? opts.onStart : null;
      return this.speak(key, priority, guardFn, volume, !!opts.recordedOnly, volumeFn, onStart);
    }

    // v2.0.37: the hopscotch girls are one conversation, not two
    // independent speakers — see the queue in speak().
    _voiceGroup(key) {
      const speaker = this._voiceSpeaker(key);
      return (speaker === 'oliwia' || speaker === 'lena') ? 'girls' : null;
    }

    // v2.0.29: quieter = further = more muffled, like a voice from
    // the next room. Full volume stays transparent (16 kHz); the
    // adjacent-room level (~0.22) lands near 1 kHz, a dull murmur.
    _cutoffForVolume(vol) {
      const v = Math.max(0, Math.min(1, vol));
      return Math.round(16000 * Math.pow(420 / 16000, Math.pow(1 - v, 1.15)));
    }

    // v2.0.33 LIVE room acoustics: a voice that starts muffled in
    // another room must clear up WHILE it is speaking as Nathaniel
    // walks toward the speaker (and muffle again if he walks away).
    // Callers pass volumeFn() = current audibility 0..1 from live
    // distance/rooms; every 90 ms each live voice re-reads it and
    // ramps BOTH its gain (via the mix) and its lowpass cutoff, so
    // approaching mid-line makes the rest of the line louder and
    // clearer instead of staying dull until the next line. A line
    // that starts inaudible (far room) still plays silently and
    // fades in if he gets closer in time — but while inaudible it
    // never ducks the voices he can actually hear (see mix).
    _refreshLiveVoices() {
      let changed = false;
      for (const entry of this.activeVoices) {
        if (entry.finished || !entry.volumeFn) continue;
        let v = null;
        try { v = entry.volumeFn(); } catch (_) { v = null; }
        if (typeof v !== 'number' || Number.isNaN(v)) continue;
        v = Math.max(0, Math.min(1, v));
        if (Math.abs(v - entry.baseVol) < 0.008) continue;
        entry.baseVol = v;
        entry.cutoff = this._cutoffForVolume(v);
        if (entry.filter && this.ctx) {
          try { entry.filter.frequency.setTargetAtTime(entry.cutoff, this.ctx.currentTime, 0.09); } catch (_) {}
        }
        changed = true;
      }
      if (changed) this._applyVoiceMix();
      if (!this.activeVoices.some((v) => !v.finished && v.volumeFn) && this._liveVoiceTimer) {
        clearInterval(this._liveVoiceTimer);
        this._liveVoiceTimer = null;
      }
    }

    _ensureLiveVoiceTimer() {
      if (this._liveVoiceTimer) return;
      this._liveVoiceTimer = setInterval(() => this._refreshLiveVoices(), 90);
    }

    // recordedOnly (v2.0.26 dog call): play the existing Nathaniel
    // recording or nothing — never the phone speech synthesizer.
    speak(key, priority = false, guardFn = null, volume = 1.0, recordedOnly = false, volumeFn = null, onStart = null) {
      if (this.muted || !VOICE_FILES[key]) return false;
      if (guardFn && !guardFn()) return false;
      const liveFn = typeof volumeFn === 'function' ? volumeFn : null;
      let rawVol = typeof volume === 'number' ? volume : 1.0;
      if (liveFn) {
        try {
          const v = liveFn();
          if (typeof v === 'number' && !Number.isNaN(v)) rawVol = v;
        } catch (_) {}
      }
      // Fixed-volume lines too far away stay silent; live lines may
      // start silent and fade in as Nathaniel approaches (v2.0.33).
      if (!liveFn && rawVol <= 0.01) return false;
      const baseVol = liveFn
        ? Math.max(0, Math.min(1.0, rawVol))
        : Math.max(0.05, Math.min(1.0, rawVol));
      const entry = {
        id: ++this._voiceSeq,
        key,
        category: this._voiceCategory(key),
        priority: !!priority,
        guardFn,
        volumeFn: liveFn,
        onStart: typeof onStart === 'function' ? onStart : null,
        baseVol,
        targetVol: 0,
        node: null, gain: null, filter: null, el: null, tts: false,
        cutoff: this._cutoffForVolume(baseVol),
        started: false, finished: false, queued: false,
        recordedOnly: !!recordedOnly,
      };
      entry.speaker = this._voiceSpeaker(key);
      entry.group = this._voiceGroup(key);
      if (entry.group === 'girls') {
        // v2.0.37 girls' lane: never over each other, never the same
        // clip twice in a row. A line already speaking or waiting
        // swallows its own repeat; the same clip is also refused
        // for 7 s after it started (clips run 2.3-4.1 s, so that is
        // a real breather, not a restart). While her sister (or she
        // herself) is mid-line, the new line waits in the one-slot
        // queue — the newest request wins the slot, stale ones are
        // dropped instead of piling up and replaying old news.
        const now = Date.now();
        const speaking = this.activeVoices.some((v) => !v.finished && v.group === 'girls');
        const waiting = this._girlQueue[0] || null;
        if (this.activeVoices.some((v) => !v.finished && v.key === key)) return false;
        if (waiting && waiting.key === key) return false;
        if (now - (this._voiceStartedAt[key] || 0) < 7000) return false;
        if (speaking || waiting || this._girlGapTimer) {
          entry.queued = true;
          this._girlQueue = [entry]; // latest wins the waiting slot
          return true;
        }
      }
      this._activateVoice(entry);
      return true;
    }

    // Put a line on air now: same speaker's previous line fades to
    // zero (never two voices from one character), older voices duck
    // under the newest, bubble callback fires with the voice.
    _activateVoice(entry) {
      entry.queued = false;
      // A queued girl line re-reads her live distance now, not from
      // when she was asked to speak (v2.0.33 live acoustics).
      if (entry.volumeFn) {
        try {
          const v = entry.volumeFn();
          if (typeof v === 'number' && !Number.isNaN(v)) {
            entry.baseVol = Math.max(0, Math.min(1.0, v));
            entry.cutoff = this._cutoffForVolume(entry.baseVol);
          }
        } catch (_) {}
      }
      this._voiceStartedAt[entry.key] = Date.now();
      for (const v of this.activeVoices.filter((it) => !it.finished && (it.speaker || this._voiceSpeaker(it.key)) === entry.speaker)) {
        this._fadeOutVoice(v); // own previous line -> zero, no doubling
      }
      this.activeVoices.push(entry);
      // One background murmur at a time; at most 4 foreground voices overlap
      // (the oldest, already ducked to near-inaudible, fades out gently).
      const bg = this.activeVoices.filter((v) => v.category === 'background');
      if (entry.category === 'background' && bg.length > 1) this._fadeOutVoice(bg[0]);
      const fg = this.activeVoices.filter((v) => v.category === 'foreground');
      if (fg.length > 4) this._fadeOutVoice(fg[0]);
      this.lastVoiceKey = entry.key;
      this.lastVoiceVolume = entry.baseVol;
      this._applyVoiceMix(); // older voices duck right away, new one takes the top
      if (entry.volumeFn) this._ensureLiveVoiceTimer(); // v2.0.33 live room acoustics
      if (entry.onStart) { try { entry.onStart(); } catch (_) {} }
      this._startVoice(entry);
    }

    // v2.0.37: a girl finished — the waiting line starts after a
    // short natural gap, never on top of her sister's last word.
    _pumpGirlQueue() {
      if (this._girlGapTimer || !this._girlQueue.length) return;
      if (this.activeVoices.some((v) => !v.finished && v.group === 'girls')) return;
      this._girlGapTimer = setTimeout(() => {
        this._girlGapTimer = null;
        const next = this._girlQueue.shift();
        if (!next || next.finished || this.muted) return;
        if (next.guardFn && !next.guardFn()) return;
        if (this.activeVoices.some((v) => !v.finished && v.group === 'girls')) {
          this._girlQueue.unshift(next); // someone started meanwhile; keep waiting
          return;
        }
        this._activateVoice(next);
      }, 260);
    }

    // v2.0.29: silence one speaker completely (scene change) so a
    // leftover line never talks over the next scene's first line.
    stopSpeaker(speaker) {
      // v2.0.37: a silenced girl also loses her waiting line
      this._girlQueue = this._girlQueue.filter((v) => v.speaker !== speaker);
      for (const entry of this.activeVoices.filter((v) => (v.speaker || this._voiceSpeaker(v.key)) === speaker)) {
        this._fadeOutVoice(entry);
      }
      this._applyVoiceMix();
      this._pumpGirlQueue();
    }

    stopVoice(key) {
      this._girlQueue = this._girlQueue.filter((v) => v.key !== key); // v2.0.37
      for (const entry of this.activeVoices.filter((v) => v.key === key)) {
        this._finishVoice(entry, true);
      }
      this._applyVoiceMix();
      this._pumpGirlQueue();
    }

    isVoicePlaying(key) {
      return this.activeVoices.some((v) => v.key === key && !v.finished);
    }

    // v2.0.37 QA: a girl line waiting for her sister to finish
    isVoiceQueued(key) {
      return this._girlQueue.some((v) => v.key === key);
    }

    // Snapshot for QA: who is talking, in which order, at what volume.
    getVoiceMix() {
      const snap = (v) => ({
        key: v.key, speaker: v.speaker || this._voiceSpeaker(v.key), category: v.category, seq: v.id,
        baseVol: Number(v.baseVol.toFixed(3)), cutoff: v.cutoff || 16000,
        targetVol: Number(v.targetVol.toFixed(3)),
        live: !!v.volumeFn, // v2.0.33: volume/cutoff follow the player
        started: v.started, queued: !!v.queued, // v2.0.37 girls' lane
      });
      return this.activeVoices.filter((v) => !v.finished).map(snap)
        .concat(this._girlQueue.map(snap));
    }

    _applyVoiceMix() {
      const DUCK = [1.0, 0.38, 0.22, 0.14]; // by age: newest first
      const live = this.activeVoices.filter((v) => !v.finished);
      // v2.0.33: only AUDIBLE foreground voices take ducking ranks —
      // a live line still silent in a far room must not duck the
      // line Nathaniel can hear, nor the music, until it fades in.
      const fg = live.filter((v) => v.category === 'foreground' && v.baseVol >= 0.12)
        .sort((a, b) => b.id - a.id);
      fg.forEach((entry, rank) => {
        this._setVoiceVolume(entry, 0.95 * entry.baseVol * DUCK[Math.min(rank, DUCK.length - 1)]);
      });
      for (const entry of live.filter((v) => v.category === 'foreground' && v.baseVol < 0.12)) {
        this._setVoiceVolume(entry, 0.95 * entry.baseVol);
      }
      for (const entry of live.filter((v) => v.category === 'background')) {
        this._setVoiceVolume(entry, 0.95 * entry.baseVol * (fg.length ? 0.16 : 0.5));
      }
      this.activeVoiceKey = fg.length ? fg[0].key : (live.length ? live[live.length - 1].key : null);
      this.voiceBusy = live.length > 0;
      this.voiceQueue = [];
      if (this.ctx && this.musicGain) {
        this.musicGain.gain.setTargetAtTime(fg.length ? 0.13 : 0.24, this.ctx.currentTime, 0.12);
      }
      if (this.ctx && this.animalGain) {
        // v2.0.11: animals duck only a little under voices — the pet's reply
        // is the newest event and must stay clearly audible (was 0.65, and
        // combined with the soft-bark level the dog was far too quiet).
        this.animalGain.gain.setTargetAtTime(fg.length ? 0.85 : 1.0, this.ctx.currentTime, 0.08);
      }
    }

    _setVoiceVolume(entry, vol) {
      entry.targetVol = vol;
      if (entry.gain && this.ctx) {
        entry.gain.gain.setTargetAtTime(Math.max(0.0001, vol), this.ctx.currentTime, 0.06);
      } else if (entry.el) {
        // v2.0.33: live voices may sit at true silence in a far room
        try { entry.el.volume = Math.max(0, Math.min(1.0, vol)); } catch (_) {}
      }
      // speechSynthesis fallback volume is fixed at utterance start (browser
      // limit); it only runs if the mp3 itself fails to load.
    }

    _fadeOutVoice(entry) {
      if (entry.finished) return;
      entry.finished = true;
      this.activeVoices = this.activeVoices.filter((v) => v !== entry);
      if (entry.gain && this.ctx) {
        try { entry.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.045); } catch (_) {}
      }
      setTimeout(() => this._teardownVoice(entry), 220);
      this._applyVoiceMix();
      if (entry.group === 'girls') this._pumpGirlQueue(); // v2.0.37
    }

    _finishVoice(entry, stopNow) {
      if (entry.finished) { if (stopNow) this._teardownVoice(entry); return; }
      entry.finished = true;
      this.activeVoices = this.activeVoices.filter((v) => v !== entry);
      if (stopNow) this._teardownVoice(entry);
      this._applyVoiceMix(); // remaining voices swell back up
      if (entry.group === 'girls') this._pumpGirlQueue(); // v2.0.37
    }

    _teardownVoice(entry) {
      if (entry.node) {
        try { entry.node.onended = null; entry.node.stop(); entry.node.disconnect(); } catch (_) {}
        entry.node = null;
      }
      if (entry.gain) {
        try { entry.gain.disconnect(); } catch (_) {}
        entry.gain = null;
      }
      if (entry.filter) {
        try { entry.filter.disconnect(); } catch (_) {}
        entry.filter = null;
      }
      if (entry.el) {
        // v2.0.20: the HTML-audio element is shared per key — never pause
        // it out from under a newer line of the same clip.
        const shared = this.activeVoices.some((v) => v !== entry && !v.finished && v.el === entry.el);
        if (!shared) {
          try {
            entry.el.onended = null; entry.el.onerror = null;
            entry.el.pause(); entry.el.currentTime = 0;
          } catch (_) {}
        }
        entry.el = null;
      }
      if (entry.tts && global.speechSynthesis &&
          !this.activeVoices.some((v) => v !== entry && !v.finished && v.tts)) {
        try { global.speechSynthesis.cancel(); } catch (_) {}
        entry.tts = false;
      }
    }

    stopAllVoices() { this._stopAllVoices(); } // v2.0.20: full round reset

    _stopAllVoices() {
      for (const entry of this.activeVoices.slice()) {
        entry.finished = true;
        this._teardownVoice(entry);
      }
      this.activeVoices = [];
      // v2.0.37: no waiting girl line survives a reset/mute either
      this._girlQueue = [];
      if (this._girlGapTimer) { clearTimeout(this._girlGapTimer); this._girlGapTimer = null; }
      this._applyVoiceMix();
    }

    _loadVoiceBuffer(key) {
      if (this.voiceBuffers[key]) return Promise.resolve(this.voiceBuffers[key]);
      if (this.voiceBufferPromises[key]) return this.voiceBufferPromises[key];
      const info = VOICE_FILES[key];
      if (!info || !this.ctx || typeof fetch !== 'function') return Promise.resolve(null);
      const p = fetch(info.src)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab.slice(0)) : null))
        .then((decoded) => {
          if (decoded) this.voiceBuffers[key] = decoded;
          return decoded;
        })
        .catch(() => null);
      this.voiceBufferPromises[key] = p;
      return p;
    }

    _startVoice(entry) {
      const info = VOICE_FILES[entry.key];
      if (!info) { this._finishVoice(entry, true); return; }
      const finish = () => this._finishVoice(entry, true);

      const playHtmlAudioFallback = () => {
        if (entry.finished || this.muted) return;
        const el = this.voiceElements[entry.key];
        if (el) {
          try {
            el.currentTime = 0;
            el.volume = Math.max(0, Math.min(1.0, entry.targetVol || 0.95 * entry.baseVol));
            entry.el = el;
            entry.started = true;
            this.usingWebAudioGain = false;
            el.onended = finish;
            el.onerror = () => this._speakFallback(entry, info, finish);
            const p = el.play();
            if (p && typeof p.catch === 'function') {
              p.catch(() => this._speakFallback(entry, info, finish));
            }
            return;
          } catch (_) {}
        }
        this._speakFallback(entry, info, finish);
      };

      // Primary path: Web Audio buffer source -> own gain node, so every
      // overlapping voice can be ducked independently (works on iOS/Android).
      if (this.ctx && this.masterGain) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        this._loadVoiceBuffer(entry.key).then((buffer) => {
          if (entry.finished || this.muted) return;
          if (entry.guardFn && !entry.guardFn()) { finish(); return; }
          if (!buffer || !this.ctx || !this.masterGain) { playHtmlAudioFallback(); return; }
          try {
            const src = this.ctx.createBufferSource();
            src.buffer = buffer;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(
              Math.max(0.0001, entry.targetVol || 0.95 * entry.baseVol),
              this.ctx.currentTime
            );
            const filter = this.ctx.createBiquadFilter(); // v2.0.29 room/distance muffle
            filter.type = 'lowpass';
            filter.frequency.value = entry.cutoff || 16000;
            filter.Q.value = 0.4;
            src.connect(gain);
            gain.connect(filter);
            filter.connect(this.masterGain);
            entry.node = src;
            entry.gain = gain;
            entry.filter = filter;
            entry.started = true;
            this.usingWebAudioGain = true;
            src.onended = finish;
            src.start(0);
            // v2.0.33: buffer loading took a moment — Nathaniel may
            // already be closer (or further) than at the line's start
            if (entry.volumeFn) this._refreshLiveVoices();
            this._applyVoiceMix();
          } catch (_) {
            playHtmlAudioFallback();
          }
        });
        return;
      }
      playHtmlAudioFallback();
    }

    _speakFallback(entry, info, onDone) {
      // v2.0.26: recorded-only lines (dog call) never fall back to TTS
      if (entry.recordedOnly || entry.finished || this.muted || !global.speechSynthesis) { onDone(); return; }
      try {
        const u = new SpeechSynthesisUtterance(info.text);
        u.lang = 'en-IE';
        u.pitch = info.pitch || 1.0;
        u.rate = info.rate || 1.0;
        u.volume = Math.max(0.05, Math.min(1.0, entry.targetVol || entry.baseVol));
        entry.tts = true;
        entry.started = true;
        u.onend = onDone;
        u.onerror = onDone;
        global.speechSynthesis.speak(u);
      } catch (_) {
        onDone();
      }
    }

    // ==================== SFX ====================
    // v2.7.49: alien-town machine gun / aliens / UFO, all procedural
    // Web Audio (no extra files, works inside the tap-unlocked ctx).
    sfxMachineGun() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const dur = 0.055;
      const buffer = this.ctx.createBuffer(1, Math.ceil(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const noise = this.ctx.createBufferSource(); noise.buffer = buffer;
      const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 650;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.20, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      noise.connect(hp); hp.connect(gain); gain.connect(this.sfxGain);
      noise.start(now);
      const osc = this.ctx.createOscillator(); osc.type = 'square';
      osc.frequency.setValueAtTime(165 + Math.random() * 35, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.045);
      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.075, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(og); og.connect(this.sfxGain);
      osc.start(now); osc.stop(now + 0.055);
    }
    sfxAlienHit() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(); osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(720 + Math.random() * 260, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.09);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      osc.connect(gain); gain.connect(this.sfxGain);
      osc.start(now); osc.stop(now + 0.11);
    }
    sfxAlienDie() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [880, 660, 440, 220].forEach((freq, i) => {
        const osc = this.ctx.createOscillator(); osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.11, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.11);
        osc.connect(gain); gain.connect(this.sfxGain);
        osc.start(now + i * 0.055); osc.stop(now + i * 0.055 + 0.12);
      });
    }
    sfxUfo() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(); osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(760, now + 0.55);
      osc.frequency.linearRampToValueAtTime(390, now + 1.15);
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = 9;
      const lfoGain = this.ctx.createGain(); lfoGain.gain.value = 55;
      lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.085, now + 0.18);
      gain.gain.setValueAtTime(0.085, now + 0.85);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      osc.connect(gain); gain.connect(this.sfxGain);
      osc.start(now); lfo.start(now);
      osc.stop(now + 1.3); lfo.stop(now + 1.3);
    }
    sfxCoin(isBonus = false) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = isBonus ? [1318.5, 1567.98, 2093.0] : [1318.5, 1760.0];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.065);
        gain.gain.setValueAtTime(0.0001, now + i * 0.065);
        gain.gain.linearRampToValueAtTime(0.32, now + i * 0.065 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.28);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.3);
      });
    }

    sfxKurdeAlert() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [523.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.28, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.2);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.22);
      });
    }

    sfxPounce() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.14);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    // v2.0.59: springy cushion boing; pitch climbs a little with
    // each consecutive bounce (step 0..8), like a cartoon spring.
    sfxBoing(step = 0) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const base = 150 * Math.pow(1.059, Math.min(8, Math.max(0, step)));
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * 2.6, now);
      osc.frequency.exponentialRampToValueAtTime(base, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(base * 1.9, now + 0.2);
      osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.3);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.34);
    }

    sfxCaught() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.26);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    sfxHug() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.18, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.25);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.28);
      });
    }

    sfxPrank(kind) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (kind === 'pots') {
        [880, 1340, 1780].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = i === 0 ? 'square' : 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.03);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.24 + i * 0.03);
          gain.gain.setValueAtTime(0.08, now + i * 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26 + i * 0.03);
          osc.connect(gain); gain.connect(this.ctx.destination);
          osc.start(now + i * 0.03); osc.stop(now + 0.28 + i * 0.03);
        });
      } else if (kind === 'tree') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.22);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.25);
      } else {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(82, now + 0.16);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.19);
      }
    }

    sfxStep(sneak = false) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(sneak ? 140 : 190, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.045);
      gain.gain.setValueAtTime(sneak ? 0.045 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    sfxCrash() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.34);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.38);
    }

    // ==================== ANIMAL SOUNDS (v2.0.10, recipes fixed v2.0.11) ====================
    // v2.0.13: the dog BARK is a real recording now (user test: the synth
    // bark was two crackles, not a bark) — "George vuf 1996", a Labrador
    // barking, public domain, Wikimedia Commons
    // (https://commons.wikimedia.org/wiki/File:George_vuf_1996.ogg),
    // trimmed/normalised to assets/audio/dog_bark.mp3 and pitch-shifted
    // per dog. Growl/meow/etc. stay synthesised; synth bark is only a
    // fallback if the MP3 has not loaded yet.
    // A bark is a short noise burst through sweeping formant filters (the
    // mouth/throat) plus a voiced sawtooth dropping in pitch and a chest
    // thump; a cat meow sweeps its formants up and down; a dog growl is a
    // low sawtooth buzz whose amplitude flutters ~26x a second.
    // v2.0.11 (user test on S25: "dog sounds like a cat, too quiet; cat
    // growls like a dog"): the call sites were NOT swapped — the recipes
    // were. The dog's happy whine was a long 720->980->740 Hz sweep (a meow
    // shape) at peak 0.07 under a half-level soft bark; the cat's purr was
    // a loud 52 Hz sawtooth buzz through a 340 Hz lowpass (a growl).
    // v2.0.12 (user test: cat meows but still has a growly "prr" over it,
    // should be "miau"; the DOG should growl "wrr" like the cat used to,
    // with "wrr" over the dog): the purr is GONE from the cat entirely —
    // Wednesday is a clean meow only, bubble "miau!". The old cat growl
    // recipe (low sawtooth buzz through a lowpass, amplitude fluttering)
    // moved to the dogs: Sky/Kajtek/Shrek growl "wrr" first, then bark,
    // bubble "wrr!" over the dog. Species must be unmistakable.
    _noiseBuffer() {
      if (!this._noiseBuf) {
        const len = Math.floor(this.ctx.sampleRate * 1.0);
        this._noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this._noiseBuf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) { // slightly pink-ish, less hissy than white
          const white = Math.random() * 2 - 1;
          last = last * 0.55 + white * 0.45;
          data[i] = last * 1.6;
        }
      }
      return this._noiseBuf;
    }

    _animalEnv(gain, t, peak, attack, dur) {
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }

    _animalReady() {
      if (!this.ctx || this.muted) return false;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }

    // Dog growl "wrr" (v2.0.12): the recipe the cat used to have — a low
    // sawtooth buzz through a 340 Hz lowpass with the amplitude fluttering
    // ~26x a second, like a throat rumbling. pitch scales it per dog
    // (Kajtek higher, Shrek deeper). Starts at absolute time t.
    _dogGrowl(t, pitch, volume, dur = 0.85, dest = null) {
      const f0 = 56 * pitch;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 340 * pitch; lp.Q.value = 0.7;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.34 * volume, t + 0.12);
      g.gain.setValueAtTime(0.34 * volume, t + dur - 0.22);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      const flutter = this.ctx.createOscillator();
      flutter.frequency.value = 26;
      const flutterGain = this.ctx.createGain();
      flutterGain.gain.setValueAtTime(0.0001, t);
      flutterGain.gain.linearRampToValueAtTime(0.16 * volume, t + 0.12);
      flutterGain.gain.setValueAtTime(0.16 * volume, t + dur - 0.22);
      flutterGain.gain.linearRampToValueAtTime(0.0001, t + dur);
      flutter.connect(flutterGain); flutterGain.connect(g.gain);
      lp.connect(g); g.connect(dest || this.animalGain || this.sfxGain);
      for (const [hz, wave, peak] of [[f0, 'sawtooth', 1], [f0 * 2, 'sawtooth', 0.4], [f0 * 0.5, 'sine', 0.8]]) {
        const osc = this.ctx.createOscillator();
        osc.type = wave;
        osc.frequency.setValueAtTime(hz * 1.06, t);
        osc.frequency.exponentialRampToValueAtTime(hz * 0.94, t + dur);
        const og = this.ctx.createGain();
        og.gain.value = peak;
        osc.connect(og); og.connect(lp);
        osc.start(t); osc.stop(t + dur + 0.05);
      }
      flutter.start(t); flutter.stop(t + dur + 0.05);
      return dur;
    }

    // Growl ONLY, no bark after it. v2.0.15: this is Sky indoors — the user
    // corrected it: the house dog must NOT bark, just growl quietly ("wrr");
    // the full recorded MP3 bark stays with Kajtek & Shrek outside.
    sfxDogGrowl(opts = {}) {
      if (!this._animalReady()) return false;
      const pitch = opts.pitch || 1;
      const volume = opts.volume == null ? 1 : opts.volume;
      const dur = opts.dur || 0.85;
      const t = this.ctx.currentTime + (opts.delay || 0);
      this._dogGrowl(t, pitch, volume, dur);
      this.lastAnimalSound = {
        kind: 'dog-growl', pitch, volume, at: Date.now(),
        params: { growlHz: Math.round(56 * pitch), growlWave: 'sawtooth', growlLowpassHz: Math.round(340 * pitch), growlFlutterHz: 26, growlDur: dur, growlPeak: Number((0.34 * volume).toFixed(3)), barks: 0, barkSource: 'none-growl-only' },
      };
      return true;
    }

    // v2.0.13: load the real bark MP3 once (fetch + decode), cached.
    _loadBarkBuffer() {
      if (this.barkBuffer || this.barkBufferPromise || !this.ctx || typeof fetch !== 'function') {
        return this.barkBufferPromise || Promise.resolve(this.barkBuffer);
      }
      this.barkBufferPromise = fetch('assets/audio/dog_bark.mp3?v=2.0.13')
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab.slice(0)) : null))
        .then((buf) => { this.barkBuffer = buf || null; return this.barkBuffer; })
        .catch(() => null);
      return this.barkBufferPromise;
    }

    // Play the recorded bark `count` times at time `now`: pitch shifts the
    // same Labrador up (Kajtek) or down (Shrek), each next bark a touch
    // lower and quieter, like a real hau-hau.
    _playBarkRecording(now, pitch, level, count, dest = null) {
      const interval = Math.max(0.27, 0.37 / pitch);
      for (let i = 0; i < count; i++) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.barkBuffer;
        src.playbackRate.value = pitch * (i ? 0.96 : 1) * (0.99 + Math.random() * 0.02);
        const g = this.ctx.createGain();
        g.gain.value = 0.95 * level * (i ? 0.92 : 1);
        src.connect(g); g.connect(dest || this.animalGain || this.sfxGain);
        src.start(now + i * interval);
      }
      return interval;
    }

    // Two proper "hau-hau" barks. pitch > 1 = smaller/higher dog (Kajtek),
    // pitch < 1 = bigger/deeper dog (Shrek). volume lets the yard fade the
    // bark with distance. opts.growl (v2.0.12) puts a "wrr" growl first.
    sfxDogBark(opts = {}) {
      if (!this._animalReady()) return false;
      const pitch = opts.pitch || 1;
      const volume = Math.max(0.05, Math.min(1, opts.volume == null ? 1 : opts.volume));
      const count = opts.count || 2;
      const soft = !!opts.soft;
      const growl = !!opts.growl;
      const start = this.ctx.currentTime + (opts.delay || 0);
      // v2.0.29: a far bark is muffled as well as quiet (lowpass bus)
      let dest = this.animalGain || this.sfxGain;
      if (opts.cutoff && opts.cutoff < 12000) {
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = opts.cutoff; lp.Q.value = 0.4;
        lp.connect(dest); dest = lp;
      }
      if (growl) this._dogGrowl(start, pitch, volume, 0.85, dest);
      const now = start + (growl ? 0.8 : 0);
      const level = volume * (soft ? 0.85 : 1); // v2.0.11: soft bark was half level = inaudible under voices
      const recorded = !!this.barkBuffer;
      if (!recorded) this._loadBarkBuffer(); // next bark will be the real one
      this.lastAnimalSound = {
        kind: soft ? 'dog-happy' : 'dog-bark', pitch, volume, count, at: Date.now(),
        params: { growl, cutoff: opts.cutoff || 16000, growlHz: growl ? Math.round(56 * pitch) : null, growlWave: growl ? 'sawtooth' : null, growlDur: growl ? 0.85 : 0, barks: count,
          barkSource: recorded ? 'mp3' : 'synth-fallback', barkFile: 'assets/audio/dog_bark.mp3' },
      };
      if (recorded) { this._playBarkRecording(now, pitch, level, count, dest); return true; }
      for (let i = 0; i < count; i++) {
        const t = now + i * (soft ? 0.27 : 0.25);
        const dur = soft ? 0.15 : 0.2;
        const f0 = 370 * pitch * (i ? 0.93 : 1) * (0.97 + Math.random() * 0.06);
        // breathy noise burst through three mouth formants, sweeping down
        // as the jaw closes — this is what makes it read as "hau", not a beep
        for (const [formant, q, peak] of [[760, 1.0, 0.55], [1480, 2.0, 0.3], [2500, 3.0, 0.12]]) {
          const src = this.ctx.createBufferSource();
          src.buffer = this._noiseBuffer();
          src.playbackRate.value = pitch * (i ? 0.95 : 1);
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass'; bp.Q.value = q;
          bp.frequency.setValueAtTime(formant * pitch, t);
          bp.frequency.exponentialRampToValueAtTime(formant * pitch * 0.7, t + dur);
          const g = this.ctx.createGain();
          this._animalEnv(g, t, peak * level, 0.005, dur);
          src.connect(bp); bp.connect(g); g.connect(dest);
          src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.03);
        }
        // voiced throat: pitch drops fast through the bark
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.58, t + dur);
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = 0.8;
        bp.frequency.setValueAtTime(f0 * 2.1, t);
        bp.frequency.exponentialRampToValueAtTime(f0 * 1.5, t + dur);
        const og = this.ctx.createGain();
        this._animalEnv(og, t, 0.22 * level, 0.006, dur);
        osc.connect(bp); bp.connect(og); og.connect(dest);
        osc.start(t); osc.stop(t + dur + 0.03);
        // chest thump underneath
        const thump = this.ctx.createOscillator();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(f0 * 0.52, t);
        thump.frequency.exponentialRampToValueAtTime(f0 * 0.34, t + dur * 0.8);
        const tg = this.ctx.createGain();
        this._animalEnv(tg, t, 0.16 * level, 0.005, dur * 0.85);
        thump.connect(tg); tg.connect(dest);
        thump.start(t); thump.stop(t + dur);
      }
      return true;
    }

    // Happy petted dog (v2.0.12): a "wrr" growl first (the old cat buzz,
    // now where it belongs), then TWO clear hau-hau barks, then one short
    // descending yip-whine. No long up-down sweep (that read as a meow).
    sfxDogHappy(opts = {}) {
      if (!this._animalReady()) return false;
      const pitch = opts.pitch || 1;
      const volume = opts.volume == null ? 1 : opts.volume;
      const delay = opts.delay || 0;
      this.sfxDogBark({ pitch, volume, count: 2, soft: true, delay, growl: true });
      const t = this.ctx.currentTime + delay + 0.8 + Math.max(0.27, 0.37 / pitch) + 0.34; // v2.0.13: after the recorded hau-hau
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1180 * pitch, t);
      osc.frequency.exponentialRampToValueAtTime(840 * pitch, t + 0.16);
      const vib = this.ctx.createOscillator();
      vib.frequency.value = 30;
      const vibGain = this.ctx.createGain();
      vibGain.gain.value = 45 * pitch;
      vib.connect(vibGain); vibGain.connect(osc.frequency);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.Q.value = 1.6; bp.frequency.value = 1900 * pitch;
      const g = this.ctx.createGain();
      this._animalEnv(g, t, 0.16 * volume, 0.02, 0.2);
      osc.connect(bp); bp.connect(g); g.connect(this.animalGain || this.sfxGain);
      osc.start(t); osc.stop(t + 0.24);
      vib.start(t); vib.stop(t + 0.24);
      this.lastAnimalSound = {
        kind: 'dog-happy', pitch, volume, count: 2, at: Date.now(),
        params: { growl: true, growlHz: Math.round(56 * pitch), growlWave: 'sawtooth', growlLowpassHz: Math.round(340 * pitch), growlFlutterHz: 26, growlDur: 0.85, barks: 2, softLevel: 0.85, barkSource: this.barkBuffer ? 'mp3' : 'synth-fallback', barkFile: 'assets/audio/dog_bark.mp3', yipHz: [Math.round(1180 * pitch), Math.round(840 * pitch)], yipDur: 0.2, yipPeak: 0.16 },
      };
      return true;
    }

    // Petted cat (v2.0.12): a bright, clear meow ONLY (formants sweep up
    // then down, sine fundamental on top). The purr is gone — on the S25
    // it still read as a growly "prr" over the cat; the user wants "miau"
    // over Wednesday and the "wrr" growl over the dog instead.
    sfxCatPet(opts = {}) {
      if (!this._animalReady()) return false;
      const volume = opts.volume == null ? 1 : opts.volume;
      const t = this.ctx.currentTime + (opts.delay || 0);
      this.lastAnimalSound = {
        kind: 'cat-meow', volume, at: Date.now(),
        params: { meowHz: [620, 940, 560], meowDur: 0.52, purr: false, growl: false },
      };
      // meow voice: sawtooth harmonics through sweeping formants...
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(620, t);
      osc.frequency.exponentialRampToValueAtTime(940, t + 0.17);
      osc.frequency.exponentialRampToValueAtTime(560, t + 0.48);
      const vib = this.ctx.createOscillator();
      vib.frequency.value = 16;
      const vibGain = this.ctx.createGain();
      vibGain.gain.value = 13;
      vib.connect(vibGain); vibGain.connect(osc.frequency);
      for (const [fA, fB, fC, q, peak] of [[1050, 1550, 850, 2.2, 0.34], [2400, 2900, 2000, 4, 0.07]]) {
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = q;
        bp.frequency.setValueAtTime(fA, t);
        bp.frequency.exponentialRampToValueAtTime(fB, t + 0.17);
        bp.frequency.exponentialRampToValueAtTime(fC, t + 0.48);
        const g = this.ctx.createGain();
        this._animalEnv(g, t, peak * volume, 0.06, 0.52);
        osc.connect(bp); bp.connect(g); g.connect(this.animalGain || this.sfxGain);
      }
      osc.start(t); osc.stop(t + 0.55);
      vib.start(t); vib.stop(t + 0.55);
      // ...plus a clean sine fundamental so the meow pitch reads clearly
      const fund = this.ctx.createOscillator();
      fund.type = 'sine';
      fund.frequency.setValueAtTime(620, t);
      fund.frequency.exponentialRampToValueAtTime(940, t + 0.17);
      fund.frequency.exponentialRampToValueAtTime(560, t + 0.48);
      const fg = this.ctx.createGain();
      this._animalEnv(fg, t, 0.16 * volume, 0.06, 0.52);
      fund.connect(fg); fg.connect(this.animalGain || this.sfxGain);
      fund.start(t); fund.stop(t + 0.55);
      return true;
    }

    // Eve the hamster: two tiny high squeaks.
    sfxHamsterSqueak(opts = {}) {
      if (!this._animalReady()) return false;
      const volume = opts.volume == null ? 1 : opts.volume;
      const now = this.ctx.currentTime + (opts.delay || 0);
      this.lastAnimalSound = { kind: 'hamster-squeak', volume, at: Date.now() };
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.16;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2350, t);
        osc.frequency.exponentialRampToValueAtTime(3400, t + 0.045);
        osc.frequency.exponentialRampToValueAtTime(2550, t + 0.1);
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = 2.5; bp.frequency.value = 2900;
        const g = this.ctx.createGain();
        this._animalEnv(g, t, 0.09 * volume, 0.012, 0.12);
        osc.connect(bp); bp.connect(g); g.connect(this.animalGain || this.sfxGain);
        osc.start(t); osc.stop(t + 0.15);
      }
      return true;
    }

    // Fish tank: soft watery bloops, quiet — fish don't shout.
    sfxFishBloop(opts = {}) {
      if (!this._animalReady()) return false;
      const volume = opts.volume == null ? 1 : opts.volume;
      const now = this.ctx.currentTime + (opts.delay || 0);
      this.lastAnimalSound = { kind: 'fish-bloop', volume, at: Date.now() };
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.22;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380 + i * 60, t);
        osc.frequency.exponentialRampToValueAtTime(760 + i * 90, t + 0.09);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 1100;
        const g = this.ctx.createGain();
        this._animalEnv(g, t, 0.11 * volume, 0.015, 0.14);
        osc.connect(lp); lp.connect(g); g.connect(this.animalGain || this.sfxGain);
        osc.start(t); osc.stop(t + 0.17);
      }
      return true;
    }

    sfxFanfare() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.11, 0.22, 0.34, 0.50, 0.62];
      fanfare.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + times[i]);
        gain.gain.setValueAtTime(0.28, now + times[i]);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + times[i] + 0.38);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + times[i]);
        osc.stop(now + times[i] + 0.4);
      });
    }
  }

  global.AudioManager = AudioManager;
  global.VOICE_FILES = VOICE_FILES;
})(window);
