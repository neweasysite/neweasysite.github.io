// AudioManager — Christmas Stealth Soundtrack, SFX & Spoken Voice Lines (.mp3 + speechSynthesis fallback)
(function (global) {
  'use strict';

  const VOICE_FILES = {
    nath_euro:    { src: 'audio/nath_euro.mp3?v=2.0.5',    text: 'Give me one euro!', pitch: 1.35, rate: 1.05 },
    nath_boo:     { src: 'audio/nath_boo.mp3?v=2.0.5',     text: 'Boo! Give me one euro!', pitch: 1.4, rate: 1.08 },
    nath_boo_euro:  { src: 'audio/nath_boo_euro.mp3?v=2.0.5',  text: 'BOO! Give me one euro!', pitch: 1.38, rate: 1.06 },
    nath_boo_cioci: { src: 'audio/nath_boo_cioci.mp3?v=2.0.5', text: 'BOO! Cioci, give me one euro!', pitch: 1.38, rate: 1.06 },
    nath_boo_babci: { src: 'audio/nath_boo_babci.mp3?v=2.0.5', text: 'BOO! Babci, give me one euro!', pitch: 1.38, rate: 1.06 },
    nath_babci:      { src: 'audio/nath_babci.mp3?v=2.0.5',      text: 'Babci! Give me one euro!', pitch: 1.35, rate: 1.05 },
    nath_babci_euro: { src: 'audio/nath_babci_euro.mp3?v=2.0.5', text: 'Babci! Give me one euro!', pitch: 1.35, rate: 1.05 },
    nath_audi:    { src: 'audio/nath_audi.mp3?v=2.0.5',    text: 'Oh, Audi! Cioci is rich!', pitch: 1.35, rate: 1.05 },
    nath_cioci_euro: { src: 'audio/nath_cioci_euro.mp3?v=2.0.5', text: 'Cioci! Give me one euro!', pitch: 1.35, rate: 1.05 },
    nath_gotcha:  { src: 'audio/nath_gotcha.mp3?v=2.0.5',  text: 'Haha, gotcha!', pitch: 1.4, rate: 1.1 },
    nath_sneaky:  { src: 'audio/nath_sneaky.mp3?v=2.0.5',  text: 'Shhh, sneaky time!', pitch: 1.3, rate: 1.0 },
    nath_pet_sky: { src: 'audio/nath_pet_sky.mp3?v=2.0.5', text: 'Good boy, Sky!', pitch: 1.35, rate: 1.05 },
    nath_pet_wednesday: { src: 'audio/nath_pet_wednesday.mp3?v=2.0.5', text: 'Hey Wednesday, good kitty!', pitch: 1.35, rate: 1.05 },
    nath_pet_eve: { src: 'audio/nath_pet_eve.mp3?v=2.0.5', text: 'Hi Eve! Look at you go!', pitch: 1.35, rate: 1.05 },
    nath_pet_fish: { src: 'audio/nath_pet_fish.mp3?v=2.0.5', text: 'Whoa, cool fishies!', pitch: 1.35, rate: 1.05 },
    nath_pet_kajtek: { src: 'audio/nath_pet_kajtek.mp3?v=2.0.5', text: 'Hey Kajtek, good boy!', pitch: 1.35, rate: 1.05 },
    nath_pet_shrek: { src: 'audio/nath_pet_shrek.mp3?v=2.0.5', text: "Hey Shrek! Who's a good dog?", pitch: 1.35, rate: 1.05 },

    daddy_kurde1: { src: 'audio/daddy_kurde1.mp3?v=2.0.5', text: 'Oh, kurde!', pitch: 0.85, rate: 1.0 },
    daddy_kurde2: { src: 'audio/daddy_kurde2.mp3?v=2.0.5', text: 'Kurde, these lights!', pitch: 0.85, rate: 1.0 },
    daddy_kurde3: { src: 'audio/daddy_kurde3.mp3?v=2.0.5', text: 'Ah, kurde, my toe!', pitch: 0.88, rate: 1.05 },
    daddy_darn:   { src: 'audio/daddy_darn.mp3?v=2.0.5',   text: 'Darn it!', pitch: 0.85, rate: 1.0 },
    daddy_giveback: { src: 'audio/daddy_giveback.mp3?v=2.0.5', text: 'Hey! Give me back one euro!', pitch: 0.88, rate: 1.04 },
    daddy_caught_mess: { src: 'audio/daddy_caught_mess.mp3?v=2.0.5', text: 'Hey! Nathaniel, stop messing around! Give me one euro!', pitch: 0.88, rate: 1.02 },
    daddy_pay:    { src: 'audio/daddy_pay.mp3?v=2.0.5',    text: "Alright, alright, here's one euro!", pitch: 0.88, rate: 1.0 },

    anika_kurde:  { src: 'audio/anika_kurde.mp3?v=2.0.5',  text: 'Oh, kurde, the cookies!', pitch: 1.08, rate: 1.02 },
    anika_giveback: { src: 'audio/anika_giveback.mp3?v=2.0.5', text: 'Hey! Give me back one euro!', pitch: 1.08, rate: 1.04 },
    anika_caught_mess: { src: 'audio/anika_caught_mess.mp3?v=2.0.5', text: 'Nathaniel! Stop making a mess! Give me one euro!', pitch: 1.08, rate: 1.02 },
    anika_pay:    { src: 'audio/anika_pay.mp3?v=2.0.5',    text: "Okay, sneaky boy, here's one euro!", pitch: 1.08, rate: 1.0 },

    cioci_caught: { src: 'audio/cioci_caught.mp3?v=2.0.5', text: 'Aha! Caught you, little stalker!', pitch: 1.15, rate: 1.05 },
    cioci_tidy:   { src: 'audio/cioci_tidy.mp3?v=2.0.5',   text: 'Oh Nathaniel, what a cheeky mess! Let me put this back.', pitch: 1.15, rate: 1.04 },
    cioci_giveback: { src: 'audio/cioci_giveback.mp3?v=2.0.5', text: 'Aha! Give me back one euro!', pitch: 1.15, rate: 1.05 },
    cioci_pay:    { src: 'audio/cioci_pay.mp3?v=2.0.5',    text: "Haha, okay, here's one euro!", pitch: 1.15, rate: 1.04 },

    cioci_caught_sweets: { src: 'audio/cioci_caught_sweets.mp3?v=2.0.5', text: "Oops! You caught me, Nathaniel! Here's 5 euro, don't tell Babci!", pitch: 1.15, rate: 1.04 },

    babci_kurde:        { src: 'audio/babci_kurde.mp3?v=2.0.5',        text: 'Kurde!', pitch: 0.95, rate: 0.92 },
    babci_oh_sugar:     { src: 'audio/babci_oh_sugar.mp3?v=2.0.5',     text: 'Oh, sugar!', pitch: 0.95, rate: 0.92 },
    babci_fiddlesticks: { src: 'audio/babci_fiddlesticks.mp3?v=2.0.5', text: 'Fiddlesticks!', pitch: 0.95, rate: 0.92 },
    babci_blast_it:     { src: 'audio/babci_blast_it.mp3?v=2.0.5',     text: 'Blast it!', pitch: 0.95, rate: 0.92 },
    babci_oh_my:        { src: 'audio/babci_oh_my.mp3?v=2.0.5',        text: 'Oh my!', pitch: 0.95, rate: 0.92 },
    babci_react_1:      { src: 'audio/babci_react_1.mp3?v=2.0.5',      text: 'Oh my stars! One euro, kochanie.', pitch: 0.95, rate: 0.92 },
    babci_react_2:      { src: 'audio/babci_react_2.mp3?v=2.0.5',      text: 'Babci pays up!', pitch: 0.95, rate: 0.92 },
    babci_react_3:      { src: 'audio/babci_react_3.mp3?v=2.0.5',      text: 'You clever little stalker!', pitch: 0.95, rate: 0.92 },
    babci_spot_1:       { src: 'audio/babci_spot_1.mp3?v=2.0.5',       text: 'I can see you, Nathaniel!', pitch: 0.95, rate: 0.92 },
    babci_spot_2:       { src: 'audio/babci_spot_2.mp3?v=2.0.5',       text: 'Nathaniel! I can see you!', pitch: 0.95, rate: 0.92 },
    babci_spot_3:       { src: 'audio/babci_spot_3.mp3?v=2.0.5',       text: 'There you are, Nathaniel!', pitch: 0.95, rate: 0.92 },
    babci_ambient_1:    { src: 'audio/babci_ambient_1.mp3?v=2.0.5',    text: 'Such a nice Christmas.', pitch: 0.95, rate: 0.92 },
    babci_ambient_2:    { src: 'audio/babci_ambient_2.mp3?v=2.0.5',    text: 'Where is my knitting?', pitch: 0.95, rate: 0.92 },
    babci_ambient_3:    { src: 'audio/babci_ambient_3.mp3?v=2.0.5',    text: 'Ah, peace and quiet.', pitch: 0.95, rate: 0.92 },
    babci_scared:       { src: 'audio/babci_scared.mp3?v=2.0.5',       text: 'Oh my heart! Nathaniel!', pitch: 0.95, rate: 0.92 },
    babci_test:         { src: 'audio/babci_test.mp3?v=2.0.5',         text: 'Babci has a euro for you, kochanie.', pitch: 0.95, rate: 0.92 },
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
      this.activeVoice = null;
      this.activeVoiceNode = null;
      this.activeVoiceGain = null;
      this.activeVoiceKey = null;
      this.usingWebAudioGain = false;
      this.voiceQueue = [];
      this.voiceBusy = false;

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
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.04);
      }
      if (this.muted && this.activeVoice) {
        try { this.activeVoice.pause(); } catch (_) {}
      }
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
        this.musicTimer = setTimeout(playStep, tickMs);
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
    playVoice(key, opts = {}) {
      const priority = !!opts.priority;
      const guardFn = typeof opts.guardFn === 'function' ? opts.guardFn : null;
      const volume = typeof opts.volume === 'number' ? opts.volume : 1.0;
      return this.speak(key, priority, guardFn, volume);
    }

    speak(key, priority = false, guardFn = null, volume = 1.0) {
      if (this.muted || !VOICE_FILES[key]) return;
      if (guardFn && !guardFn()) return;
      const rawVol = typeof volume === 'number' ? volume : 1.0;
      if (rawVol <= 0.01) return; // Silent / too far away!
      const vol = Math.max(0.05, Math.min(1.0, rawVol));
      const entry = { key, guardFn, volume: vol };
      if (priority) {
        this.voiceQueue = [entry];
        this._stopActiveVoice();
        this.voiceBusy = false;
      } else {
        if (this.voiceQueue.length >= 2) this.voiceQueue.shift();
        this.voiceQueue.push(entry);
      }
      this._drainVoiceQueue();
    }

    stopVoice(key) {
      // Remove any queued instances of this specific voice clip
      this.voiceQueue = this.voiceQueue.filter((item) => item.key !== key);
      // If currently playing this exact clip, stop immediately without touching other lines!
      if (this.activeVoiceKey === key) {
        this._stopActiveVoice();
        this.voiceBusy = false;
        if (global.speechSynthesis) {
          try { global.speechSynthesis.cancel(); } catch (_) {}
        }
        if (this.voiceQueue.length > 0) {
          setTimeout(() => this._drainVoiceQueue(), 40);
        }
      }
    }

    isVoicePlaying(key) {
      return this.activeVoiceKey === key || this.voiceQueue.some((item) => item.key === key);
    }

    _stopActiveVoice() {
      if (this.activeVoiceNode) {
        try {
          this.activeVoiceNode.onended = null;
          this.activeVoiceNode.stop();
          this.activeVoiceNode.disconnect();
        } catch (_) {}
        this.activeVoiceNode = null;
      }
      if (this.activeVoiceGain) {
        try { this.activeVoiceGain.disconnect(); } catch (_) {}
        this.activeVoiceGain = null;
      }
      if (this.activeVoice) {
        try {
          this.activeVoice.onended = null;
          this.activeVoice.onerror = null;
          this.activeVoice.pause();
          this.activeVoice.currentTime = 0;
        } catch (_) {}
        this.activeVoice = null;
      }
      this.activeVoiceKey = null;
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

    _drainVoiceQueue() {
      if (this.voiceBusy || this.voiceQueue.length === 0 || this.muted) return;
      const entry = this.voiceQueue.shift();
      if (!entry) return;
      if (entry.guardFn && !entry.guardFn()) {
        this._drainVoiceQueue();
        return;
      }
      const key = entry.key;
      const info = VOICE_FILES[key];
      if (!info) return;

      const vol = Math.max(0.05, Math.min(1.0, typeof entry.volume === 'number' ? entry.volume : 1.0));
      this.voiceBusy = true;
      this.activeVoiceKey = key;
      this.lastVoiceKey = key;
      this.lastVoiceVolume = vol;

      const finish = () => {
        if (this.activeVoiceKey === key) {
          this.voiceBusy = false;
          this._stopActiveVoice();
        }
        if (this.voiceQueue.length > 0) {
          setTimeout(() => this._drainVoiceQueue(), 90);
        }
      };

      const playHtmlAudioFallback = () => {
        const el = this.voiceElements[key];
        if (el) {
          try {
            el.currentTime = 0;
            el.volume = Math.max(0.05, Math.min(1.0, 0.95 * vol));
            this.activeVoice = el;
            this.usingWebAudioGain = false;
            el.onended = finish;
            el.onerror = () => {
              if (entry.guardFn && !entry.guardFn()) { finish(); return; }
              this._speakFallback(info, finish);
            };
            const p = el.play();
            if (p && typeof p.catch === 'function') {
              p.catch(() => {
                if (entry.guardFn && !entry.guardFn()) { finish(); return; }
                this._speakFallback(info, finish);
              });
            }
            return;
          } catch (_) {}
        }
        this._speakFallback(info, finish);
      };

      // Primary path: Web Audio API AudioBufferSourceNode -> GainNode (WORKS on iOS/Android Safari!)
      if (this.ctx && this.masterGain) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this._loadVoiceBuffer(key).then((buffer) => {
          if (this.activeVoiceKey !== key || this.muted) { finish(); return; }
          if (entry.guardFn && !entry.guardFn()) { finish(); return; }
          if (!buffer || !this.ctx || !this.masterGain) {
            playHtmlAudioFallback();
            return;
          }
          try {
            const src = this.ctx.createBufferSource();
            src.buffer = buffer;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(Math.max(0.05, Math.min(1.0, 0.95 * vol)), this.ctx.currentTime);
            src.connect(gain);
            gain.connect(this.masterGain);
            this.activeVoiceNode = src;
            this.activeVoiceGain = gain;
            this.usingWebAudioGain = true;
            src.onended = finish;
            src.start(0);
          } catch (_) {
            playHtmlAudioFallback();
          }
        });
        return;
      }

      playHtmlAudioFallback();
    }

    _speakFallback(info, onDone) {
      if (this.muted || !global.speechSynthesis) {
        onDone();
        return;
      }
      try {
        const u = new SpeechSynthesisUtterance(info.text);
        u.lang = 'en-IE';
        u.pitch = info.pitch || 1.0;
        u.rate = info.rate || 1.0;
        u.volume = Math.max(0.1, Math.min(1.0, this.lastVoiceVolume || 1.0));
        u.onend = onDone;
        u.onerror = onDone;
        global.speechSynthesis.speak(u);
      } catch (_) {
        onDone();
      }
    }

    // ==================== SFX ====================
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
