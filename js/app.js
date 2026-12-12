/* ==========================================================================
   APP CONTROLLER: Hash Router, Lightweight 4-State Liturgical Horologium,
   Global Floating Dock, Shrine Folios & Dynamic MIT License Year
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  const PHASES = {
    dawn:  { name: 'Lauds',    antiphon: 'Iam lucis orto sidere',      defaultHour: 6.5 },
    day:   { name: 'Sext',     antiphon: 'Rector potens, verax Deus',  defaultHour: 12.0 },
    dusk:  { name: 'Vespers',  antiphon: 'Lucis Creator optime',       defaultHour: 18.5 },
    night: { name: 'Compline', antiphon: 'Te lucis ante terminum',     defaultHour: 22.5 }
  };

  /* Liturgical Clock State (updates at lightweight 500ms interval — zero per-frame CSS writes) */
  let autoCycle = true;
  let simHour = 12.0;          // 0..24 canonical clock
  let currentPhase = 'day';
  let lastBellHour = -1;

  function hourToPhase(h) {
    if (h >= 5 && h < 9) return 'dawn';
    if (h >= 9 && h < 17) return 'day';
    if (h >= 17 && h < 20.5) return 'dusk';
    return 'night';
  }

  function formatHour(h) {
    const wrapped = ((h % 24) + 24) % 24;
    const hh = Math.floor(wrapped);
    const mm = Math.floor((wrapped - hh) * 60);
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }

  function applyPhase(phase, manualHour) {
    if (!PHASES[phase]) return;
    currentPhase = phase;
    if (typeof manualHour === 'number') simHour = manualHour;

    document.documentElement.setAttribute('data-phase', phase);

    const info = PHASES[phase];
    const phaseLabel = document.getElementById('horo-phase-label');
    const antiphonEl = document.getElementById('dock-antiphon');
    if (phaseLabel) phaseLabel.textContent = info.name;
    if (antiphonEl) antiphonEl.textContent = info.antiphon;

    document.querySelectorAll('[data-set-phase]').forEach(function (btn) {
      const val = btn.getAttribute('data-set-phase');
      btn.classList.toggle('active', autoCycle ? val === 'auto' : val === phase);
    });

    if (P.AUDIO && typeof P.AUDIO.setPhase === 'function') {
      P.AUDIO.setPhase(phase);
    }
    if (P.SCENES) {
      Object.values(P.SCENES).forEach(function (sceneCtrl) {
        if (sceneCtrl && typeof sceneCtrl.setPhase === 'function') sceneCtrl.setPhase(phase);
      });
    }
    updateHorologiumDial();
  }

  function updateHorologiumDial() {
    const timeLabel = document.getElementById('horo-time-label');
    if (timeLabel) timeLabel.textContent = formatHour(simHour);

    /* 12:00 at top (0 deg), 18:00 right (90 deg), 24:00 bottom (180 deg), 06:00 left (270 deg) */
    const angle = ((simHour - 12) / 24) * 360;
    const hand = document.getElementById('horo-hand-group');
    if (hand) {
      hand.setAttribute('transform', 'rotate(' + angle.toFixed(1) + ' 55 55)');
    }
  }

  function startHorologiumTimer() {
    /* 1 full 24h liturgical cycle every 120 seconds when Auto is enabled (0.1 hr per 500ms) */
    global.setInterval(function () {
      if (!autoCycle) return;
      const prevHour = simHour;
      simHour = (simHour + 0.1) % 24;

      /* Check embedded canonical church bell crossings at 06:00, 12:00, 18:00, 24:00 */
      [6, 12, 18, 24].forEach(function (target) {
        const crossed = target === 24
          ? (prevHour > 23.5 && simHour < 0.5)
          : (prevHour < target && simHour >= target);
        if (crossed && lastBellHour !== target) {
          lastBellHour = target;
          if (P.AUDIO) P.AUDIO.tollCanonicalBell(target);
        }
      });

      const nextPhase = hourToPhase(simHour);
      if (nextPhase !== currentPhase) {
        applyPhase(nextPhase);
      } else {
        updateHorologiumDial();
      }
    }, 500);
  }

  /* ------------------------------------------------------------------------
     Global Floating Dock & Horologium Controls
     ------------------------------------------------------------------------ */
  function bindGlobalControls() {
    const dock = document.getElementById('side-dock');
    const toggle = document.getElementById('dock-toggle');
    const closeBtn = document.getElementById('dock-close');
    const horoWrap = document.querySelector('.horologium-wrap');

    function setDockOpen(open) {
      if (!dock || !toggle) return;
      dock.classList.toggle('collapsed', !open);
      toggle.setAttribute('aria-expanded', String(open));
    }

    /* Isolate Office dock & Horologium pointer/wheel events from map & 3D canvases */
    [dock, horoWrap].forEach(function (el) {
      if (!el) return;
      ['pointerdown', 'wheel', 'click'].forEach(function (evtName) {
        el.addEventListener(evtName, function (ev) { ev.stopPropagation(); });
      });
    });

    if (toggle && dock) {
      toggle.addEventListener('click', function (ev) {
        ev.preventDefault();
        setDockOpen(dock.classList.contains('collapsed'));
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        setDockOpen(false);
      });
    }

    global.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && dock && !dock.classList.contains('collapsed')) {
        setDockOpen(false);
      }
    });

    /* Clicking the Horologium cycles cleanly through Lauds -> Sext -> Vespers -> Compline */
    const order = ['dawn', 'day', 'dusk', 'night'];
    const horoBtn = document.getElementById('horologium-btn');
    if (horoBtn) {
      horoBtn.addEventListener('click', function () {
        autoCycle = false;
        const next = order[(order.indexOf(currentPhase) + 1) % order.length];
        applyPhase(next, PHASES[next].defaultHour);
      });
    }

    /* Dock phase buttons */
    document.querySelectorAll('[data-set-phase]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = btn.getAttribute('data-set-phase');
        if (val === 'auto') {
          autoCycle = true;
          applyPhase(hourToPhase(simHour));
        } else {
          autoCycle = false;
          applyPhase(val, PHASES[val].defaultHour);
        }
      });
    });

    /* Sacred Chant controls (null-safe) */
    const chantBtn = document.getElementById('btn-chant-toggle');
    const prevBtn = document.getElementById('btn-chant-prev');
    const nextBtn = document.getElementById('btn-chant-next');
    const volInput = document.getElementById('chant-volume');
    const titleEl = document.getElementById('chant-title');
    const modeEl = document.getElementById('chant-mode');

    if (P.AUDIO) {
      P.AUDIO.onChange(function (state) {
        if (chantBtn) {
          chantBtn.textContent = state.isPlaying ? 'Chant: On' : 'Chant: Off';
          chantBtn.classList.toggle('active', state.isPlaying);
        }
        if (titleEl) titleEl.textContent = state.title;
        if (modeEl && state.mode) {
          modeEl.textContent = state.mode + ' (' + (state.index + 1) + '/' + state.total + ')';
        }
      });

      if (chantBtn) chantBtn.addEventListener('click', function () { P.AUDIO.toggle(); });
      if (prevBtn) prevBtn.addEventListener('click', function () { P.AUDIO.prevChant(); });
      if (nextBtn) nextBtn.addEventListener('click', function () { P.AUDIO.nextChant(); });
      if (volInput) volInput.addEventListener('input', function () { P.AUDIO.setVolume(volInput.value); });
    }
  }

  /* ------------------------------------------------------------------------
     Shrine Manuscript Folio Renderer
     ------------------------------------------------------------------------ */
  function renderFolio(shrine) {
    document.getElementById('folio-status-badge').textContent =
      shrine.has3D ? 'Interactive 3D Sanctuary' : 'In Development · 3D Model Planned';
    document.getElementById('folio-tradition').textContent = shrine.tradition;
    document.getElementById('folio-title').textContent = shrine.name;
    document.getElementById('folio-dedication').textContent = 'Dedicated to ' + shrine.dedication;
    document.getElementById('folio-meta').textContent =
      shrine.region + ' · ' + shrine.coords + (shrine.founded ? ' · Founded ' + shrine.founded : '');

    const iconSvg = (shrine.icon && P.DATA.SAINT_ICONS[shrine.icon])
      ? P.DATA.SAINT_ICONS[shrine.icon]
      : '<path d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6 Z" fill="#b88b2e"/>';
    document.getElementById('folio-icon').innerHTML =
      '<svg viewBox="-12 -12 24 24" width="38" height="38">' + iconSvg + '</svg>';

    const body = document.getElementById('folio-body');
    const devNote = !shrine.has3D
      ? '<p class="folio-dev-note"><em>Status: In Development</em> — The interactive 3D architectural model for this shrine is currently in preparation. Historical notes are preserved below in the interim.</p>'
      : '';
    body.innerHTML =
      devNote +
      '<p>' + shrine.summary + '</p>' +
      (shrine.history ? '<p>' + shrine.history + '</p>' : '') +
      (shrine.quote ? '<blockquote class="folio-quote">“' + shrine.quote + '”</blockquote>' : '');
  }

  /* ------------------------------------------------------------------------
     Hash Router (#map | #shrine/durham | #shrine/<id>)
     ------------------------------------------------------------------------ */
  function handleRoute() {
    const hash = (global.location.hash || '#map').replace(/^#/, '');
    const viewMap = document.getElementById('view-map');
    const viewDurham = document.getElementById('view-durham');
    const viewFolio = document.getElementById('view-folio');

    viewMap.classList.remove('active');
    viewDurham.classList.remove('active');
    viewFolio.classList.remove('active');

    if (P.SCENES) {
      Object.values(P.SCENES).forEach(function (sceneCtrl) {
        if (sceneCtrl && typeof sceneCtrl.leave === 'function') sceneCtrl.leave();
      });
    }

    const shrineId = hash.indexOf('shrine/') === 0 ? hash.slice('shrine/'.length) : hash;
    if (shrineId && shrineId !== 'map') {
      if (P.SCENES && P.SCENES[shrineId]) {
        if (P.MAP) P.MAP.setActive(false);
        const dedicatedView = document.getElementById('view-' + shrineId);
        if (dedicatedView) dedicatedView.classList.add('active');
        P.SCENES[shrineId].enter(currentPhase);
        return;
      }
      const shrine = P.DATA.getShrineById(shrineId);
      if (shrine) {
        if (P.MAP) P.MAP.setActive(false);
        renderFolio(shrine);
        viewFolio.classList.add('active');
        viewFolio.scrollTop = 0;
        return;
      }
    }

    viewMap.classList.add('active');
    if (P.MAP) P.MAP.setActive(true);
  }

  function navigate(targetHash) {
    const normalized = targetHash.charAt(0) === '#' ? targetHash : '#' + targetHash;
    if (global.location.hash === normalized) {
      handleRoute();
    } else {
      global.location.hash = normalized;
    }
  }

  P.APP = { navigate: navigate };

  /* ------------------------------------------------------------------------
     Shrine Index Drawer (Links to all 25 shrine pages on the main page)
     ------------------------------------------------------------------------ */
  function bindShrineIndex() {
    const toggleBtn = document.getElementById('btn-shrine-index');
    const drawer = document.getElementById('shrine-index-drawer');
    const closeBtn = document.getElementById('shrine-index-close');
    if (!toggleBtn || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('hidden', !open);
      toggleBtn.setAttribute('aria-expanded', String(open));
    }

    toggleBtn.addEventListener('click', function () {
      setOpen(drawer.classList.contains('hidden'));
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () { setOpen(false); });
    }

    drawer.querySelectorAll('a.index-link').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        setOpen(false);
        navigate(a.getAttribute('href'));
      });
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap (safe whether loaded before or after DOMContentLoaded)
     ------------------------------------------------------------------------ */
  function boot() {
    if (P._appBooted) return;
    P._appBooted = true;
    const year = String(new Date().getFullYear());
    document.querySelectorAll('.dynamic-year').forEach(function (el) {
      el.textContent = year;
    });

    bindGlobalControls();
    bindShrineIndex();
    applyPhase('day', 12.0);
    startHorologiumTimer();

    if (P.MAP) P.MAP.init();

    global.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
