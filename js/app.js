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

    toggle.addEventListener('click', function () {
      const isCollapsed = dock.classList.toggle('collapsed');
      toggle.setAttribute('aria-expanded', String(!isCollapsed));
    });

    /* Clicking the Horologium cycles cleanly through Lauds -> Sext -> Vespers -> Compline */
    const order = ['dawn', 'day', 'dusk', 'night'];
    document.getElementById('horologium-btn').addEventListener('click', function () {
      autoCycle = false;
      const next = order[(order.indexOf(currentPhase) + 1) % order.length];
      applyPhase(next, PHASES[next].defaultHour);
    });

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

    /* Sacred Chant controls */
    const chantBtn = document.getElementById('btn-chant-toggle');
    const nextBtn = document.getElementById('btn-chant-next');
    const volInput = document.getElementById('chant-volume');
    const titleEl = document.getElementById('chant-title');

    P.AUDIO.onChange(function (state) {
      chantBtn.textContent = state.isPlaying ? 'Chant: On' : 'Chant: Off';
      chantBtn.classList.toggle('active', state.isPlaying);
      titleEl.textContent = state.title;
    });

    chantBtn.addEventListener('click', function () { P.AUDIO.toggle(); });
    nextBtn.addEventListener('click', function () { P.AUDIO.nextChant(); });
    volInput.addEventListener('input', function () { P.AUDIO.setVolume(volInput.value); });
  }

  /* ------------------------------------------------------------------------
     Shrine Manuscript Folio Renderer
     ------------------------------------------------------------------------ */
  function renderFolio(shrine) {
    document.getElementById('folio-status-badge').textContent =
      shrine.status === 'planned' ? 'Development Slot · In Preparation' : 'Active Pilgrimage Shrine';
    document.getElementById('folio-tradition').textContent = shrine.tradition;
    document.getElementById('folio-title').textContent = shrine.name;
    document.getElementById('folio-dedication').textContent = 'Dedicated to ' + shrine.dedication;
    document.getElementById('folio-meta').textContent =
      shrine.region + ' · ' + shrine.coords + (shrine.founded ? ' · Founded ' + shrine.founded : '');

    const iconSvg = shrine.status === 'planned'
      ? '<path d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6 Z" fill="#b88b2e"/>'
      : (P.DATA.SAINT_ICONS[shrine.icon] || P.DATA.SAINT_ICONS.celticCross);
    document.getElementById('folio-icon').innerHTML =
      '<svg viewBox="-12 -12 24 24" width="38" height="38">' + iconSvg + '</svg>';

    const body = document.getElementById('folio-body');
    if (shrine.status === 'planned') {
      body.innerHTML =
        '<p>' + shrine.summary + '</p>' +
        '<p>This pilgrimage site is reserved in <code>js/data/shrines.js</code> as a future folio and architectural study. To develop this shrine, expand its historical entry in <code>shrines.js</code> and attach a dedicated Three.js scene module under <code>js/scenes/</code>.</p>';
    } else {
      body.innerHTML =
        '<p>' + shrine.summary + '</p>' +
        (shrine.history ? '<p>' + shrine.history + '</p>' : '') +
        (shrine.quote ? '<blockquote class="folio-quote">“' + shrine.quote + '”</blockquote>' : '');
    }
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
