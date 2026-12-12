/* ==========================================================================
   AUDIO MODULE: Synthesized Medieval Sacred Chant (8 Liturgical Hymns across
   Authentic Church Modes, Neume Phrasing, Melismatic Portamento, Choral Vowel
   Formants & Embedded Bronze Church Bells at 06:00, 12:00, 18:00, 24:00)
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  /* Natural pitch frequencies (Hz) across medieval vocal range (A2 – D5) */
  const N = {
    A2: 110.00, B2: 123.47, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00,
    A3: 220.00, Bb3: 233.08, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
    G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88, C5: 523.25
  };

  /* Helper: compact neume array [pitch, beats, slurToNext?] — pitch 0 = breath rest */
  const CHANTS = [
    {
      title: 'O Lux Beata Trinitas',
      mode: 'Mode I · Dorian · Vespers Hymn',
      drone: N.D3,
      organum: 'fifth',
      vowel: 'oh',
      beatMs: 920,
      neumes: [
        [N.D4, 1.4, true], [N.F4, 1.1], [N.G4, 1.3, true], [N.A4, 1.6],
        [N.G4, 1.2, true], [N.F4, 1.1], [N.E4, 1.2, true], [N.D4, 2.2],
        [0, 0.7],
        [N.F4, 1.3, true], [N.E4, 1.1], [N.D4, 1.2], [N.C4, 1.3, true],
        [N.D4, 1.2], [N.E4, 1.4, true], [N.D4, 2.6],
        [0, 0.9]
      ]
    },
    {
      title: 'Veni Creator Spiritus',
      mode: 'Mode VIII · Hypomixolydian · Pentecost Hymn',
      drone: N.G3,
      organum: 'fourth',
      vowel: 'ah',
      beatMs: 880,
      neumes: [
        [N.G3, 1.3], [N.A3, 1.2, true], [N.G3, 1.1], [N.F3, 1.2],
        [N.G3, 1.3, true], [N.A3, 1.2], [N.C4, 1.5, true], [N.D4, 2.0],
        [0, 0.65],
        [N.C4, 1.3, true], [N.A3, 1.2], [N.G3, 1.2, true], [N.A3, 1.1],
        [N.G3, 1.3], [N.F3, 1.2, true], [N.G3, 2.6],
        [0, 0.85]
      ]
    },
    {
      title: 'Pange Lingua Gloriosi',
      mode: 'Mode III · Phrygian · Corpus Christi Hymn',
      drone: N.E3,
      organum: 'fifth',
      vowel: 'oh',
      beatMs: 940,
      neumes: [
        [N.E3, 1.4], [N.G3, 1.2, true], [N.A3, 1.3], [N.C4, 1.5, true],
        [N.B3, 1.2, true], [N.A3, 1.2], [N.G3, 1.3, true], [N.E3, 2.1],
        [0, 0.7],
        [N.A3, 1.3, true], [N.G3, 1.2], [N.F3, 1.4, true], [N.E3, 1.3],
        [N.G3, 1.2, true], [N.F3, 1.4, true], [N.E3, 2.6],
        [0, 0.9]
      ]
    },
    {
      title: 'Ubi Caritas et Amor',
      mode: 'Mode VI · Hypolydian · Maundy Antiphon',
      drone: N.F3,
      organum: 'unison',
      vowel: 'oo',
      beatMs: 980,
      neumes: [
        [N.F3, 1.4], [N.G3, 1.2, true], [N.A3, 1.5], [N.A3, 1.2],
        [N.G3, 1.2, true], [N.A3, 1.3], [N.Bb3, 1.6, true], [N.A3, 2.0],
        [0, 0.75],
        [N.G3, 1.3, true], [N.F3, 1.2], [N.E3, 1.2, true], [N.F3, 1.4],
        [N.G3, 1.3, true], [N.E3, 1.2], [N.F3, 2.7],
        [0, 0.9]
      ]
    },
    {
      title: 'Salve Regina (Simple Tone)',
      mode: 'Mode V · Lydian · Marian Antiphon',
      drone: N.C3,
      organum: 'octave',
      vowel: 'ah',
      beatMs: 900,
      neumes: [
        [N.C4, 1.6, true], [N.E4, 1.3], [N.G4, 1.6, true], [N.A4, 1.4, true],
        [N.G4, 2.0], [0, 0.6],
        [N.G4, 1.2], [N.F4, 1.2, true], [N.E4, 1.3], [N.D4, 1.4, true], [N.C4, 2.0],
        [0, 0.65],
        [N.E4, 1.3, true], [N.F4, 1.2], [N.G4, 1.5, true], [N.E4, 1.3],
        [N.D4, 1.4, true], [N.C4, 2.7],
        [0, 0.9]
      ]
    },
    {
      title: 'Te Lucis Ante Terminum',
      mode: 'Mode VIII · Compline Night Hymn',
      drone: N.D3,
      organum: 'unison',
      vowel: 'oo',
      beatMs: 1020,
      neumes: [
        [N.D4, 1.5], [N.D4, 1.2], [N.E4, 1.3, true], [N.F4, 1.5],
        [N.E4, 1.3, true], [N.D4, 1.2], [N.C4, 1.4, true], [N.D4, 2.2],
        [0, 0.8],
        [N.A3, 1.4], [N.C4, 1.3, true], [N.D4, 1.4], [N.E4, 1.3, true],
        [N.D4, 1.3], [N.C4, 1.4, true], [N.D4, 2.8],
        [0, 1.0]
      ]
    },
    {
      title: 'Veni Sancte Spiritus',
      mode: 'Mode I · Dorian · Golden Sequence',
      drone: N.D3,
      organum: 'fifth',
      vowel: 'ah',
      beatMs: 890,
      neumes: [
        [N.C4, 1.2], [N.D4, 1.3, true], [N.F4, 1.4], [N.G4, 1.3, true],
        [N.F4, 1.2], [N.E4, 1.3, true], [N.D4, 2.0],
        [0, 0.6],
        [N.F4, 1.3], [N.G4, 1.3, true], [N.A4, 1.6], [N.G4, 1.3, true],
        [N.F4, 1.2], [N.E4, 1.4, true], [N.D4, 2.5],
        [0, 0.85]
      ]
    },
    {
      title: 'Media Vita in Morte Sumus',
      mode: 'Mode IV · Hypophrygian · Monastic Antiphon',
      drone: N.E3,
      organum: 'fourth',
      vowel: 'oo',
      beatMs: 1050,
      neumes: [
        [N.E3, 1.6], [N.F3, 1.4, true], [N.G3, 1.5], [N.A3, 1.7, true],
        [N.G3, 1.4], [N.F3, 1.4, true], [N.E3, 2.3],
        [0, 0.8],
        [N.D3, 1.4, true], [N.E3, 1.4], [N.G3, 1.5, true], [N.F3, 1.4],
        [N.E3, 1.3, true], [N.D3, 1.4, true], [N.E3, 2.8],
        [0, 1.0]
      ]
    }
  ];

  const VOWEL_FORMANTS = {
    ah: [680, 1140],
    oh: [490, 910],
    oo: [360, 740]
  };

  let ctx = null;
  let masterGain = null;
  let warmthFilter = null;
  let reverbNode = null;
  let droneOsc1 = null;
  let droneOsc2 = null;
  let droneGain = null;

  let isPlaying = false;
  let chantIndex = 0;
  let noteStep = 0;
  let stepTimer = null;
  let volume = 0.45;
  let currentPhase = 'day';
  let onChangeCallback = null;

  function ensureContext() {
    if (ctx) return;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = volume;

    /* Subtle master low-pass warmth modulated gently by liturgical hour */
    warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = currentPhase === 'night' ? 1650 : 2400;

    /* Cathedral stone impulse response (3.8s warm reverberation tail) */
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 3.8);
    const impulse = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.45);
        data[i] = (Math.random() * 2 - 1) * decay * 0.40;
      }
    }
    reverbNode = ctx.createConvolver();
    reverbNode.buffer = impulse;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.62;
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.48;

    masterGain.connect(warmthFilter);
    warmthFilter.connect(dryGain);
    warmthFilter.connect(reverbNode);
    reverbNode.connect(wetGain);
    dryGain.connect(ctx.destination);
    wetGain.connect(ctx.destination);
  }

  function startDrone(freq) {
    stopDrone();
    if (!ctx) return;
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    droneGain.gain.exponentialRampToValueAtTime(0.095, ctx.currentTime + 2.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 390;

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = 'sawtooth';
    droneOsc1.frequency.value = freq / 2;

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.value = freq * 0.749; // Open medieval ison fifth

    droneOsc1.connect(filter);
    droneOsc2.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(masterGain);

    droneOsc1.start();
    droneOsc2.start();
  }

  function stopDrone() {
    if (droneGain && ctx) {
      try { droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.28); } catch (e) {}
    }
    [droneOsc1, droneOsc2].forEach(function (osc) {
      if (osc) { try { osc.stop(ctx.currentTime + 0.65); } catch (e) {} }
    });
    droneOsc1 = null;
    droneOsc2 = null;
    droneGain = null;
  }

  function playScholaNote(freq, durSec, chant, nextFreq, isSlurred) {
    if (!ctx || !isPlaying || !freq) return;
    const now = ctx.currentTime;
    const formants = VOWEL_FORMANTS[chant.vowel] || VOWEL_FORMANTS.oh;

    /* Voice ensemble: lead schola unison (2 slightly detuned monks) + mode-specific organum */
    const voices = [
      { ratio: 1.0, detune: -4.5, type: 'sawtooth', peak: 0.10, fHz: formants[0] },
      { ratio: 1.0, detune:  4.5, type: 'sawtooth', peak: 0.09, fHz: formants[1] }
    ];
    if (chant.organum === 'fifth') {
      voices.push({ ratio: 1.498, detune: 2.0, type: 'triangle', peak: 0.052, fHz: formants[1] });
    } else if (chant.organum === 'fourth') {
      voices.push({ ratio: 0.749, detune: -2.5, type: 'triangle', peak: 0.058, fHz: formants[0] });
    } else if (chant.organum === 'octave') {
      voices.push({ ratio: 0.5, detune: 1.5, type: 'triangle', peak: 0.065, fHz: formants[0] * 0.85 });
    }

    voices.forEach(function (v) {
      const osc = ctx.createOscillator();
      osc.type = v.type;
      const startF = freq * v.ratio;
      osc.frequency.setValueAtTime(startF, now);
      osc.detune.setValueAtTime(v.detune, now);

      /* Gentle melismatic portamento glide into next slurred note */
      if (isSlurred && nextFreq && nextFreq > 0) {
        osc.frequency.setValueAtTime(startF, now + durSec * 0.74);
        osc.frequency.exponentialRampToValueAtTime(nextFreq * v.ratio, now + durSec * 0.99);
      }

      /* Subtle human choral vibrato */
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 4.6 + Math.random() * 0.6;
      lfoGain.gain.value = startF * 0.0045;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = v.fHz;
      bp.Q.value = 2.6;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(v.peak, now + Math.min(0.32, durSec * 0.28));
      env.gain.exponentialRampToValueAtTime(v.peak * 0.74, now + durSec * 0.80);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.15);

      osc.connect(bp);
      bp.connect(env);
      env.connect(masterGain);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + durSec * 1.2);
      lfo.stop(now + durSec * 1.2);
    });
  }

  function scheduleNextNote() {
    if (!isPlaying) return;
    const chant = CHANTS[chantIndex];
    const neume = chant.neumes[noteStep];
    const pitch = neume[0];
    const beats = neume[1] || 1.0;
    const slurred = !!neume[2];
    const durMs = Math.round(chant.beatMs * beats);

    const nextNeume = chant.neumes[noteStep + 1];
    const nextPitch = nextNeume ? nextNeume[0] : 0;

    if (pitch > 0) {
      playScholaNote(pitch, durMs / 1000, chant, nextPitch, slurred);
    }

    noteStep++;
    if (noteStep >= chant.neumes.length) {
      noteStep = 0;
      chantIndex = (chantIndex + 1) % CHANTS.length;
      startDrone(CHANTS[chantIndex].drone);
      notify();
    }
    stepTimer = global.setTimeout(scheduleNextNote, durMs);
  }

  function notify() {
    if (typeof onChangeCallback === 'function') {
      const c = CHANTS[chantIndex];
      onChangeCallback({
        isPlaying: isPlaying,
        title: c.title,
        mode: c.mode,
        index: chantIndex,
        total: CHANTS.length
      });
    }
  }

  /* Synthesized bronze cathedral bell (tolls at 06:00, 12:00, 18:00, 24:00 when Chant is On) */
  function tollBell(strikes) {
    if (!isPlaying || !ctx || ctx.state === 'suspended') return;
    const count = Math.max(1, Math.min(4, strikes || 1));
    const partials = [
      { mult: 0.5, gain: 0.24, decay: 5.0 },
      { mult: 1.0, gain: 0.32, decay: 4.3 },
      { mult: 1.188, gain: 0.19, decay: 3.4 },
      { mult: 1.5, gain: 0.14, decay: 2.8 },
      { mult: 2.0, gain: 0.16, decay: 2.2 },
      { mult: 2.756, gain: 0.08, decay: 1.5 }
    ];
    const baseFreq = 220;

    for (let s = 0; s < count; s++) {
      const start = ctx.currentTime + s * 1.75;
      partials.forEach(function (p) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * p.mult, start);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(p.gain * 0.52, start + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, start + p.decay);

        osc.connect(g);
        g.connect(masterGain);
        osc.start(start);
        osc.stop(start + p.decay + 0.1);
      });
    }
  }

  function selectChant(newIdx) {
    chantIndex = ((newIdx % CHANTS.length) + CHANTS.length) % CHANTS.length;
    noteStep = 0;
    if (isPlaying) {
      global.clearTimeout(stepTimer);
      startDrone(CHANTS[chantIndex].drone);
      scheduleNextNote();
    }
    notify();
  }

  /* ------------------------------------------------------------------------
     Archetype-Aware Ambient Soundscape (Coastal Surf, Rural Wind, Stone Close)
     & Grounded Monk Stone Footsteps (Zero External Audio Files)
     ------------------------------------------------------------------------ */
  let ambienceEnabled = true;
  let currentEnv = 'map';
  let currentWeather = 'clear';
  let ambSource = null;
  let ambFilter = null;
  let ambLfo = null;
  let ambLfoGain = null;
  let ambGain = null;
  let gullTimer = null;
  let stepToggle = 0;

  function stopAmbienceNodes() {
    if (gullTimer) { global.clearTimeout(gullTimer); gullTimer = null; }
    [ambSource, ambLfo].forEach(function (n) {
      if (n) { try { n.stop(); } catch (e) {} }
    });
    ambSource = ambFilter = ambLfo = ambLfoGain = ambGain = null;
  }

  function scheduleDistantGull() {
    if (!ctx || !ambienceEnabled || !isPlaying || currentEnv !== 'coastal') return;
    gullTimer = global.setTimeout(function () {
      if (!ctx || !isPlaying || !ambienceEnabled || currentEnv !== 'coastal') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1420 + Math.random() * 240, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.55);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.018, now + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      osc.connect(g);
      g.connect(reverbNode || masterGain);
      osc.start(now);
      osc.stop(now + 0.65);
      scheduleDistantGull();
    }, 5500 + Math.random() * 8500);
  }

  function syncAmbience() {
    if (!ctx || !isPlaying || !ambienceEnabled || currentEnv === 'map') {
      stopAmbienceNodes();
      return;
    }
    stopAmbienceNodes();
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.5;
    }
    ambSource = ctx.createBufferSource();
    ambSource.buffer = buf;
    ambSource.loop = true;

    ambFilter = ctx.createBiquadFilter();
    ambLfo = ctx.createOscillator();
    ambLfoGain = ctx.createGain();
    ambGain = ctx.createGain();

    if (currentWeather === 'rain') {
      ambFilter.type = 'bandpass';
      ambFilter.frequency.value = 1150;
      ambFilter.Q.value = 0.45;
      ambLfo.frequency.value = 0.22;
      ambLfoGain.gain.value = 180;
      ambGain.gain.value = 0.12;
    } else if (currentEnv === 'coastal') {
      ambFilter.type = 'lowpass';
      ambFilter.frequency.value = 540;
      ambLfo.frequency.value = 0.13; // Slow rhythmic North Sea wave wash
      ambLfoGain.gain.value = 280;
      ambGain.gain.value = 0.14;
    } else if (currentEnv === 'urban') {
      ambFilter.type = 'lowpass';
      ambFilter.frequency.value = 260;
      ambLfo.frequency.value = 0.08;
      ambLfoGain.gain.value = 45;
      ambGain.gain.value = 0.06;
    } else {
      /* rural / close gentle breeze through meadow trees */
      ambFilter.type = 'bandpass';
      ambFilter.frequency.value = 440;
      ambFilter.Q.value = 0.7;
      ambLfo.frequency.value = 0.19;
      ambLfoGain.gain.value = 160;
      ambGain.gain.value = 0.085;
    }

    ambLfo.connect(ambLfoGain);
    ambLfoGain.connect(ambFilter.frequency);
    ambSource.connect(ambFilter);
    ambFilter.connect(ambGain);
    ambGain.connect(masterGain);
    ambSource.start();
    ambLfo.start();
    if (currentEnv === 'coastal') scheduleDistantGull();
  }

  function playStoneFootstep() {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.075), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.016));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = (stepToggle++ % 2 === 0) ? 310 : 275;
    flt.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.085, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    src.connect(flt);
    flt.connect(g);
    g.connect(reverbNode || masterGain);
    src.start(now);
  }

  P.AUDIO = {
    toggle: function () {
      ensureContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') ctx.resume();
      isPlaying = !isPlaying;
      if (isPlaying) {
        startDrone(CHANTS[chantIndex].drone);
        scheduleNextNote();
        syncAmbience();
      } else {
        global.clearTimeout(stepTimer);
        stopDrone();
        stopAmbienceNodes();
      }
      notify();
      return isPlaying;
    },
    nextChant: function () { selectChant(chantIndex + 1); },
    prevChant: function () { selectChant(chantIndex - 1); },
    setEnvironment: function (env) {
      currentEnv = env || 'map';
      if (isPlaying) syncAmbience();
    },
    setWeather: function (w) {
      currentWeather = w || 'clear';
      if (isPlaying) syncAmbience();
    },
    toggleAmbience: function () {
      ambienceEnabled = !ambienceEnabled;
      syncAmbience();
      return ambienceEnabled;
    },
    isAmbienceEnabled: function () { return ambienceEnabled; },
    playFootstep: function () {
      if (isPlaying || (ctx && ctx.state === 'running')) playStoneFootstep();
    },
    setPhase: function (phase) {
      currentPhase = phase || 'day';
      if (warmthFilter && ctx) {
        const hz = phase === 'night' ? 1550 : (phase === 'dusk' ? 1900 : 2450);
        warmthFilter.frequency.setTargetAtTime(hz, ctx.currentTime, 0.35);
      }
    },
    setVolume: function (v) {
      volume = Math.max(0, Math.min(1, Number(v)));
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.08);
      }
    },
    tollCanonicalBell: function (hour24) {
      if (!isPlaying) return;
      const strikesMap = { 6: 2, 12: 3, 18: 3, 24: 4 };
      tollBell(strikesMap[hour24] || 2);
    },
    onChange: function (cb) {
      onChangeCallback = cb;
      notify();
    },
    isPlaying: function () {
      return isPlaying;
    }
  };
})(window);
