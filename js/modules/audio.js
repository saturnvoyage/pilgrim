/* ==========================================================================
   AUDIO MODULE: Synthesized Dorian Sacred Chant (4 Rotating Hymns)
   & Embedded Bronze Church Bells (tolling at 06:00, 12:00, 18:00, 24:00)
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  /* Dorian scale frequencies around D3 / D4 (Hz) */
  const NOTE = {
    D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94, C4: 261.63,
    D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00
  };

  const CHANTS = [
    {
      title: 'O Lux Beata Trinitas',
      drone: NOTE.D3,
      tempoMs: 1450,
      melody: [
        NOTE.D4, NOTE.F4, NOTE.G4, NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4, NOTE.D4,
        NOTE.F4, NOTE.E4, NOTE.D4, NOTE.C4, NOTE.D4, NOTE.E4, NOTE.D4, NOTE.D4
      ]
    },
    {
      title: 'Veni Creator Spiritus',
      drone: NOTE.G3,
      tempoMs: 1380,
      melody: [
        NOTE.G3, NOTE.A3, NOTE.G3, NOTE.F3, NOTE.G3, NOTE.A3, NOTE.C4, NOTE.D4,
        NOTE.C4, NOTE.A3, NOTE.G3, NOTE.A3, NOTE.G3, NOTE.F3, NOTE.G3, NOTE.G3
      ]
    },
    {
      title: 'Ubi Caritas et Amor',
      drone: NOTE.D3,
      tempoMs: 1550,
      melody: [
        NOTE.F3, NOTE.G3, NOTE.A3, NOTE.A3, NOTE.G3, NOTE.A3, NOTE.C4, NOTE.A3,
        NOTE.G3, NOTE.F3, NOTE.E3, NOTE.F3, NOTE.G3, NOTE.E3, NOTE.D3, NOTE.D3
      ]
    },
    {
      title: 'Te Lucis Ante Terminum',
      drone: NOTE.D3,
      tempoMs: 1500,
      melody: [
        NOTE.D4, NOTE.D4, NOTE.E4, NOTE.F4, NOTE.E4, NOTE.D4, NOTE.C4, NOTE.D4,
        NOTE.A3, NOTE.C4, NOTE.D4, NOTE.E4, NOTE.D4, NOTE.C4, NOTE.D4, NOTE.D4
      ]
    }
  ];

  let ctx = null;
  let masterGain = null;
  let reverbNode = null;
  let droneOsc1 = null;
  let droneOsc2 = null;
  let droneGain = null;

  let isPlaying = false;
  let chantIndex = 0;
  let noteStep = 0;
  let stepTimer = null;
  let volume = 0.45;
  let onChangeCallback = null;

  function ensureContext() {
    if (ctx) return;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = volume;

    /* Cathedral stone impulse response */
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 3.4);
    const impulse = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.6);
        data[i] = (Math.random() * 2 - 1) * decay * 0.42;
      }
    }
    reverbNode = ctx.createConvolver();
    reverbNode.buffer = impulse;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.58;
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.55;

    masterGain.connect(dryGain);
    masterGain.connect(reverbNode);
    reverbNode.connect(wetGain);
    dryGain.connect(ctx.destination);
    wetGain.connect(ctx.destination);
  }

  function startDrone(freq) {
    stopDrone();
    if (!ctx) return;
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    droneGain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 2.0);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = 'sawtooth';
    droneOsc1.frequency.value = freq / 2;

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.value = freq * 0.75; // Open medieval fifth below

    droneOsc1.connect(filter);
    droneOsc2.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(masterGain);

    droneOsc1.start();
    droneOsc2.start();
  }

  function stopDrone() {
    if (droneGain && ctx) {
      try {
        droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
      } catch (e) {}
    }
    [droneOsc1, droneOsc2].forEach(function (osc) {
      if (osc) {
        try { osc.stop(ctx.currentTime + 0.6); } catch (e) {}
      }
    });
    droneOsc1 = null;
    droneOsc2 = null;
    droneGain = null;
  }

  function playChoralVoice(freq, durSec) {
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime;

    /* Warm vowel-formant choral voice + medieval parallel organum fifth */
    const ratios = [1, 1.498];
    ratios.forEach(function (ratio, idx) {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * ratio, now);

      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.value = idx === 0 ? 680 : 920;
      formant.Q.value = 2.4;

      const env = ctx.createGain();
      const peak = idx === 0 ? 0.16 : 0.06;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + durSec * 0.26);
      env.gain.exponentialRampToValueAtTime(peak * 0.72, now + durSec * 0.78);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.12);

      osc.connect(formant);
      formant.connect(env);
      env.connect(masterGain);

      osc.start(now);
      osc.stop(now + durSec * 1.18);
    });
  }

  function scheduleNextNote() {
    if (!isPlaying) return;
    const chant = CHANTS[chantIndex];
    const freq = chant.melody[noteStep];
    playChoralVoice(freq, chant.tempoMs / 1000);

    noteStep++;
    if (noteStep >= chant.melody.length) {
      noteStep = 0;
      chantIndex = (chantIndex + 1) % CHANTS.length;
      startDrone(CHANTS[chantIndex].drone);
      notify();
    }
    stepTimer = global.setTimeout(scheduleNextNote, chant.tempoMs);
  }

  function notify() {
    if (typeof onChangeCallback === 'function') {
      onChangeCallback({
        isPlaying: isPlaying,
        title: CHANTS[chantIndex].title
      });
    }
  }

  /* Synthesized bronze church bell (embedded into audio; tolls only when Chant is On) */
  function tollBell(strikes) {
    if (!isPlaying || !ctx) return;
    if (ctx.state === 'suspended') return;
    const count = Math.max(1, Math.min(4, strikes || 1));
    const partials = [
      { mult: 0.5, gain: 0.24, decay: 4.8 },  // Hum
      { mult: 1.0, gain: 0.32, decay: 4.2 },  // Prime
      { mult: 1.188, gain: 0.19, decay: 3.4 }, // Minor third
      { mult: 1.5, gain: 0.14, decay: 2.8 },  // Fifth
      { mult: 2.0, gain: 0.16, decay: 2.2 },  // Nominal
      { mult: 2.756, gain: 0.08, decay: 1.5 }
    ];
    const baseFreq = 220; // Deep cathedral A3 bell

    for (let s = 0; s < count; s++) {
      const start = ctx.currentTime + s * 1.75;
      partials.forEach(function (p) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * p.mult, start);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(p.gain * 0.55, start + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, start + p.decay);

        osc.connect(g);
        g.connect(masterGain);
        osc.start(start);
        osc.stop(start + p.decay + 0.1);
      });
    }
  }

  P.AUDIO = {
    toggle: function () {
      ensureContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      isPlaying = !isPlaying;
      if (isPlaying) {
        startDrone(CHANTS[chantIndex].drone);
        scheduleNextNote();
      } else {
        global.clearTimeout(stepTimer);
        stopDrone();
      }
      notify();
      return isPlaying;
    },
    nextChant: function () {
      chantIndex = (chantIndex + 1) % CHANTS.length;
      noteStep = 0;
      if (isPlaying) {
        global.clearTimeout(stepTimer);
        startDrone(CHANTS[chantIndex].drone);
        scheduleNextNote();
      }
      notify();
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
