/* ==========================================================================
   APP CONTROLLER: On-Demand Lazy 3D Scene Loader, Hash Router, 4-State
   Liturgical Horologium, 4-Season Time-Lapse, Pilgrim's Passport,
   Interactive Pilgrimage Ways, Searchable Shrine Index & Ambience Controls
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  const PHASES = {
    dawn:  { name: 'Lauds',    antiphon: 'Iam lucis orto sidere',      defaultHour: 6.5 },
    day:   { name: 'Sext',     antiphon: 'Rector potens, verax Deus',  defaultHour: 12.0 },
    dusk:  { name: 'Vespers',  antiphon: 'Lucis Creator optime',       defaultHour: 18.5 },
    night: { name: 'Compline', antiphon: 'Te lucis ante terminum',     defaultHour: 22.5 }
  };

  const SEASONS = [
    { key: 'spring', label: 'Spring', latin: 'Ver · Spring',      progress: 0.0 },
    { key: 'summer', label: 'Summer', latin: 'Aestas · Summer',   progress: 1.0 },
    { key: 'autumn', label: 'Autumn', latin: 'Autumnus · Autumn', progress: 2.0 },
    { key: 'winter', label: 'Winter', latin: 'Hiems · Winter',    progress: 3.0 }
  ];

  /* Exceptions where script filename differs from shrine ID */
  const SCENE_FILE_OVERRIDES = { 'walsingham-anglican': 'walsingham.js' };
  const RUINED_IDS = new Set(['lindisfarne', 'glastonbury', 'standrews', 'burystedmunds', 'whitby', 'bardsey']);
  const PASSPORT_KEY = 'peregrinatio_passport_v1';

  /* Liturgical Clock, Seasons, Passport & Pilgrimage Route State */
  let autoCycle = true;
  let simHour = 12.0;
  let currentPhase = 'day';
  let lastBellHour = -1;

  let seasonTimelapse = false;
  let seasonProgress = 1.0;
  let currentSeasonKey = 'summer';
  let currentWeatherMode = 'auto';

  let activeRouteId = null;
  let routeRequestToken = 0;
  const loadingPromises = {};
  let visitedShrines = new Set();

  /* ------------------------------------------------------------------------
     Pilgrim's Passport (Persistent Wax Seals in localStorage)
     ------------------------------------------------------------------------ */
  function loadPassport() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(PASSPORT_KEY);
      if (raw) visitedShrines = new Set(JSON.parse(raw));
    } catch (e) { visitedShrines = new Set(); }
  }

  function stampPassport(shrineId) {
    if (!shrineId) return;
    visitedShrines.add(shrineId);
    try {
      if (global.localStorage) {
        global.localStorage.setItem(PASSPORT_KEY, JSON.stringify(Array.from(visitedShrines)));
      }
    } catch (e) {}
    syncPassportUI();
  }

  function syncPassportUI() {
    const total = (P.DATA && P.DATA.SHRINES) ? P.DATA.SHRINES.length : 40;
    const countEl = document.getElementById('passport-count');
    if (countEl) countEl.textContent = 'Passport: ' + visitedShrines.size + ' / ' + total + ' Stamped';
    if (P.MAP && typeof P.MAP.syncPassport === 'function') P.MAP.syncPassport(visitedShrines);
    renderIndexList();
  }

  /* ------------------------------------------------------------------------
     On-Demand Lazy Script Loader for 3D Sanctuary Modules
     ------------------------------------------------------------------------ */
  function setLoadingToast(visible, shrineName) {
    const el = document.getElementById('scene-loading-toast');
    if (!el) return;
    if (visible) {
      el.textContent = 'Entering ' + (shrineName || 'Sanctuary') + '…';
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }

  let archKitPromise = null;
  function ensureArchKit() {
    if (P.ARCH_KIT) return Promise.resolve(P.ARCH_KIT);
    if (archKitPromise) return archKitPromise;
    archKitPromise = new Promise(function (resolve) {
      function trySrc(src, fallback) {
        const s = document.createElement('script');
        s.src = src;
        s.onload = function () {
          if (P.ARCH_KIT) resolve(P.ARCH_KIT);
          else if (fallback) trySrc(fallback, null);
          else resolve(null);
        };
        s.onerror = function () {
          if (fallback) trySrc(fallback, null);
          else resolve(null);
        };
        document.body.appendChild(s);
      }
      trySrc('js/modules/arch-kit.js', 'arch-kit.js');
    });
    return archKitPromise;
  }

  function loadSceneScript(shrineId) {
    return ensureArchKit().then(function () {
      if (P.SCENES && P.SCENES[shrineId]) return P.SCENES[shrineId];
      if (loadingPromises[shrineId]) return loadingPromises[shrineId];
      const fileName = SCENE_FILE_OVERRIDES[shrineId] || (shrineId + '.js');

      loadingPromises[shrineId] = new Promise(function (resolve) {
        function trySrc(src, fallback) {
          const s = document.createElement('script');
          s.src = src;
          s.onload = function () {
            if (P.SCENES && P.SCENES[shrineId]) resolve(P.SCENES[shrineId]);
            else if (fallback) trySrc(fallback, null);
            else resolve(null);
          };
          s.onerror = function () {
            if (fallback) trySrc(fallback, null);
            else resolve(null);
          };
          document.body.appendChild(s);
        }
        trySrc('js/scenes/' + fileName, fileName);
      });
      return loadingPromises[shrineId];
    });
  }

  /* ------------------------------------------------------------------------
     Liturgical Clock & 4-Season Time-Lapse
     ------------------------------------------------------------------------ */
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

    if (P.AUDIO && typeof P.AUDIO.setPhase === 'function') P.AUDIO.setPhase(phase);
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
    const angle = ((simHour - 12) / 24) * 360;
    const hand = document.getElementById('horo-hand-group');
    if (hand) hand.setAttribute('transform', 'rotate(' + angle.toFixed(1) + ' 55 55)');
  }

  function startHorologiumTimer() {
    global.setInterval(function () {
      if (!autoCycle) return;
      const prevHour = simHour;
      simHour = (simHour + 0.1) % 24;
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
      if (nextPhase !== currentPhase) applyPhase(nextPhase);
      else updateHorologiumDial();
    }, 500);
  }

  function applySeason(progress, isTimelapse) {
    seasonProgress = ((progress % 4) + 4) % 4;
    if (typeof isTimelapse === 'boolean') seasonTimelapse = isTimelapse;
    const idx = Math.floor(seasonProgress + 0.5) % 4;
    const info = SEASONS[idx];
    currentSeasonKey = info.key;

    document.documentElement.setAttribute('data-season', info.key);
    const labelEl = document.getElementById('dock-season-label');
    if (labelEl) labelEl.textContent = seasonTimelapse ? ('Time-Lapse · ' + info.latin) : info.latin;
    document.querySelectorAll('[data-set-season]').forEach(function (btn) {
      const val = btn.getAttribute('data-set-season');
      if (val === 'timelapse') {
        btn.textContent = seasonTimelapse ? 'Time-Lapse: On' : 'Time-Lapse: Off';
        btn.classList.toggle('active', seasonTimelapse);
      } else {
        btn.classList.toggle('active', !seasonTimelapse && val === info.key);
      }
    });

    if (P.SCENES) {
      Object.values(P.SCENES).forEach(function (sceneCtrl) {
        if (sceneCtrl && typeof sceneCtrl.setSeason === 'function') sceneCtrl.setSeason(seasonProgress);
      });
    }
  }

  function startSeasonTimer() {
    global.setInterval(function () {
      if (!seasonTimelapse) return;
      applySeason((seasonProgress + 0.025) % 4, true);
    }, 250);
  }

  function applyWeather(mode) {
    currentWeatherMode = mode || 'auto';
    document.documentElement.setAttribute('data-weather', currentWeatherMode);
    document.querySelectorAll('[data-set-weather]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-set-weather') === currentWeatherMode);
    });
    if (P.AUDIO && typeof P.AUDIO.setWeather === 'function') {
      P.AUDIO.setWeather(currentWeatherMode === 'auto' ? 'clear' : currentWeatherMode);
    }
    if (P.SCENES) {
      Object.values(P.SCENES).forEach(function (sceneCtrl) {
        if (sceneCtrl && typeof sceneCtrl.setWeather === 'function') sceneCtrl.setWeather(currentWeatherMode);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Global Floating Office Dock & Horologium Controls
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
      closeBtn.addEventListener('click', function (ev) { ev.preventDefault(); setDockOpen(false); });
    }
    global.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && dock && !dock.classList.contains('collapsed')) setDockOpen(false);
    });

    const order = ['dawn', 'day', 'dusk', 'night'];
    const horoBtn = document.getElementById('horologium-btn');
    if (horoBtn) {
      horoBtn.addEventListener('click', function () {
        autoCycle = false;
        const next = order[(order.indexOf(currentPhase) + 1) % order.length];
        applyPhase(next, PHASES[next].defaultHour);
      });
    }

    document.querySelectorAll('[data-set-phase]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = btn.getAttribute('data-set-phase');
        if (val === 'auto') { autoCycle = true; applyPhase(hourToPhase(simHour)); }
        else { autoCycle = false; applyPhase(val, PHASES[val].defaultHour); }
      });
    });

    document.querySelectorAll('[data-set-season]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = btn.getAttribute('data-set-season');
        if (val === 'timelapse') applySeason(seasonProgress, !seasonTimelapse);
        else {
          const found = SEASONS.find(function (s) { return s.key === val; });
          if (found) applySeason(found.progress, false);
        }
      });
    });

    document.querySelectorAll('[data-set-weather]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyWeather(btn.getAttribute('data-set-weather'));
      });
    });

    const chantBtn = document.getElementById('btn-chant-toggle');
    const ambBtn = document.getElementById('btn-ambience-toggle');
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
        if (modeEl && state.mode) modeEl.textContent = state.mode + ' (' + (state.index + 1) + '/' + state.total + ')';
      });
      if (chantBtn) chantBtn.addEventListener('click', function () { P.AUDIO.toggle(); });
      if (ambBtn) {
        ambBtn.addEventListener('click', function () {
          const on = P.AUDIO.toggleAmbience();
          ambBtn.textContent = on ? 'Ambience: On' : 'Ambience: Off';
          ambBtn.classList.toggle('active', on);
        });
      }
      if (prevBtn) prevBtn.addEventListener('click', function () { P.AUDIO.prevChant(); });
      if (nextBtn) nextBtn.addEventListener('click', function () { P.AUDIO.nextChant(); });
      if (volInput) volInput.addEventListener('input', function () { P.AUDIO.setVolume(volInput.value); });
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Pilgrimage Ways Drawer & Next-Stop Resolver
     ------------------------------------------------------------------------ */
  function getActiveRoute() {
    if (!activeRouteId || !P.DATA || !P.DATA.PILGRIMAGE_ROUTES) return null;
    return P.DATA.PILGRIMAGE_ROUTES.find(function (r) { return r.id === activeRouteId; }) || null;
  }

  function getNextPilgrimageStop(currentId) {
    const r = getActiveRoute();
    if (!r) return null;
    const idx = r.stops.indexOf(currentId);
    if (idx === -1 || idx + 1 >= r.stops.length) return null;
    return P.DATA.getShrineById(r.stops[idx + 1]);
  }

  function selectPilgrimageRoute(routeId) {
    activeRouteId = (activeRouteId === routeId) ? null : routeId;
    const route = getActiveRoute();
    if (P.MAP) {
      if (route) P.MAP.highlightRoute(route);
      else P.MAP.clearRoute();
    }
    renderRoutesDrawer();
  }

  function renderRoutesDrawer() {
    const listEl = document.getElementById('routes-list');
    if (!listEl || !P.DATA || !P.DATA.PILGRIMAGE_ROUTES) return;
    listEl.innerHTML = '';
    P.DATA.PILGRIMAGE_ROUTES.forEach(function (r) {
      const isAct = (r.id === activeRouteId);
      const card = document.createElement('div');
      card.className = isAct ? 'route-card active' : 'route-card';
      const names = r.stops.map(function (sid) {
        const s = P.DATA.getShrineById(sid);
        const mark = visitedShrines.has(sid) ? '✦ ' : '';
        return mark + (s ? s.name.replace(/ Cathedral| Abbey| Priory| Minster/g, '') : sid);
      }).join(' → ');
      card.innerHTML =
        '<div class="route-card-head">' +
          '<strong>' + r.name + '</strong>' +
          '<span class="route-stops-badge">' + r.stops.length + ' stops</span>' +
        '</div>' +
        '<p class="route-card-sub">' + r.subtitle + '</p>' +
        '<p class="route-card-chain">' + names + '</p>' +
        '<div class="route-card-actions">' +
          '<button type="button" class="dock-btn" data-select-route="' + r.id + '">' + (isAct ? 'Hide on Map' : 'Trace on Map') + '</button>' +
          '<a href="#shrine/' + r.stops[0] + '" class="dock-btn route-begin-link">Begin Trail →</a>' +
        '</div>';
      card.querySelector('[data-select-route]').addEventListener('click', function () {
        selectPilgrimageRoute(r.id);
      });
      card.querySelector('.route-begin-link').addEventListener('click', function (ev) {
        ev.preventDefault();
        activeRouteId = r.id;
        if (P.MAP) P.MAP.highlightRoute(r);
        renderRoutesDrawer();
        const drawer = document.getElementById('routes-drawer');
        if (drawer) drawer.classList.add('hidden');
        navigate('#shrine/' + r.stops[0]);
      });
      listEl.appendChild(card);
    });
  }

  function bindRoutesDrawer() {
    const btn = document.getElementById('btn-routes');
    const drawer = document.getElementById('routes-drawer');
    const closeBtn = document.getElementById('routes-drawer-close');
    if (!btn || !drawer) return;
    function setOpen(open) {
      drawer.classList.toggle('hidden', !open);
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        const idxD = document.getElementById('shrine-index-drawer');
        if (idxD) idxD.classList.add('hidden');
        renderRoutesDrawer();
      }
    }
    btn.addEventListener('click', function () { setOpen(drawer.classList.contains('hidden')); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
  }

  /* ------------------------------------------------------------------------
     Illuminated Pilgrim's Passport Folio Modal (Wax Seals & Route Progress)
     ------------------------------------------------------------------------ */
  function renderPassportModal() {
    const subEl = document.getElementById('passport-modal-sub');
    const routesGrid = document.getElementById('passport-routes-grid');
    const sealsGrid = document.getElementById('passport-seals-grid');
    if (!P.DATA || !routesGrid || !sealsGrid) return;

    const total = P.DATA.SHRINES.length;
    if (subEl) subEl.textContent = visitedShrines.size + ' of ' + total + ' Sanctuaries Stamped';

    routesGrid.innerHTML = '';
    (P.DATA.PILGRIMAGE_ROUTES || []).forEach(function (r) {
      const done = r.stops.filter(function (id) { return visitedShrines.has(id); }).length;
      const pct = Math.round((done / r.stops.length) * 100);
      const row = document.createElement('div');
      row.className = 'passport-route-item';
      row.innerHTML =
        '<div class="passport-route-top"><span>' + r.name + '</span><strong>' + done + ' / ' + r.stops.length + '</strong></div>' +
        '<div class="passport-bar"><div class="passport-bar-fill" style="width:' + pct + '%"></div></div>';
      routesGrid.appendChild(row);
    });

    sealsGrid.innerHTML = '';
    P.DATA.SHRINES.forEach(function (s) {
      const stamped = visitedShrines.has(s.id);
      const a = document.createElement('a');
      a.href = '#shrine/' + s.id;
      a.className = stamped ? 'passport-seal stamped' : 'passport-seal';
      a.innerHTML =
        '<span class="seal-wax">' + (stamped ? '✦' : '○') + '</span>' +
        '<span class="seal-name">' + s.name.replace(/ Cathedral| Abbey| Priory| Minster/g, '') + '</span>';
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        const modal = document.getElementById('passport-modal');
        if (modal) modal.classList.add('hidden');
        navigate('#shrine/' + s.id);
      });
      sealsGrid.appendChild(a);
    });
  }

  function bindPassportModal() {
    const btn = document.getElementById('btn-passport');
    const modal = document.getElementById('passport-modal');
    const closeBtn = document.getElementById('passport-close');
    const summaryEl = document.getElementById('passport-count');
    if (!modal) return;
    function setOpen(open) {
      modal.classList.toggle('hidden', !open);
      if (btn) btn.setAttribute('aria-expanded', String(open));
      if (open) renderPassportModal();
    }
    if (btn) btn.addEventListener('click', function () { setOpen(modal.classList.contains('hidden')); });
    if (summaryEl) {
      summaryEl.style.cursor = 'pointer';
      summaryEl.title = 'Click to open full Pilgrim’s Passport Folio';
      summaryEl.addEventListener('click', function () { setOpen(true); });
    }
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    modal.addEventListener('click', function (ev) { if (ev.target === modal) setOpen(false); });
    global.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !modal.classList.contains('hidden')) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     Searchable & Filterable Shrine Index + Pilgrim's Passport
     ------------------------------------------------------------------------ */
  let indexQuery = '';
  let indexFilter = 'all';

  function matchesFilter(shrine) {
    if (indexQuery) {
      const hay = (shrine.name + ' ' + shrine.region + ' ' + shrine.dedication).toLowerCase();
      if (hay.indexOf(indexQuery) === -1) return false;
    }
    if (indexFilter === 'all') return true;
    if (indexFilter === 'ruins') return RUINED_IDS.has(shrine.id);
    if (indexFilter === 'stamped') return visitedShrines.has(shrine.id);
    return (shrine.region || '').toLowerCase().indexOf(indexFilter) !== -1;
  }

  function renderIndexList() {
    const listEl = document.getElementById('index-dynamic-list');
    const countLabel = document.getElementById('index-match-label');
    if (!listEl || !P.DATA || !P.DATA.SHRINES) return;

    const matched = P.DATA.SHRINES.filter(matchesFilter);
    if (countLabel) countLabel.textContent = '3D Sanctuaries (' + matched.length + ' / ' + P.DATA.SHRINES.length + ')';

    listEl.innerHTML = '';
    if (!matched.length) {
      const li = document.createElement('li');
      li.className = 'index-empty-msg';
      li.textContent = 'No shrines match this filter.';
      listEl.appendChild(li);
      return;
    }
    matched.forEach(function (s) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#shrine/' + s.id;
      a.className = 'index-link index-link-3d';
      const stamped = visitedShrines.has(s.id);
      a.innerHTML =
        '<span>' + s.name + '</span>' +
        '<span class="index-tags">' +
          (stamped ? '<span class="index-seal-tag" title="Stamped in Pilgrim\'s Passport">✦</span>' : '') +
          '<span class="index-3d-tag">3D</span>' +
        '</span>';
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        const drawer = document.getElementById('shrine-index-drawer');
        if (drawer) drawer.classList.add('hidden');
        navigate(a.getAttribute('href'));
      });
      li.appendChild(a);
      listEl.appendChild(li);
    });
  }

  function bindShrineIndex() {
    const toggleBtn = document.getElementById('btn-shrine-index');
    const drawer = document.getElementById('shrine-index-drawer');
    const closeBtn = document.getElementById('shrine-index-close');
    const searchEl = document.getElementById('index-search');
    if (!toggleBtn || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('hidden', !open);
      toggleBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        const rD = document.getElementById('routes-drawer');
        if (rD) rD.classList.add('hidden');
        syncPassportUI();
      }
    }

    toggleBtn.addEventListener('click', function () { setOpen(drawer.classList.contains('hidden')); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });

    if (searchEl) {
      searchEl.addEventListener('input', function () {
        indexQuery = searchEl.value.trim().toLowerCase();
        renderIndexList();
      });
    }
    drawer.querySelectorAll('[data-index-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        indexFilter = btn.getAttribute('data-index-filter');
        drawer.querySelectorAll('[data-index-filter]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderIndexList();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Shrine Manuscript Folio Renderer (Fallback)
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
    body.innerHTML =
      '<p>' + shrine.summary + '</p>' +
      (shrine.history ? '<p>' + shrine.history + '</p>' : '') +
      (shrine.quote ? '<blockquote class="folio-quote">“' + shrine.quote + '”</blockquote>' : '');
  }

  /* ------------------------------------------------------------------------
     Hash Router (#map | #shrine/<id>) with On-Demand Lazy 3D Loading
     ------------------------------------------------------------------------ */
  function handleRoute() {
    const token = ++routeRequestToken;
    const hash = (global.location.hash || '#map').replace(/^#/, '');
    const viewMap = document.getElementById('view-map');
    const viewFolio = document.getElementById('view-folio');

    viewMap.classList.remove('active');
    viewFolio.classList.remove('active');
    setLoadingToast(false);

    if (P.SCENES) {
      Object.values(P.SCENES).forEach(function (sceneCtrl) {
        if (sceneCtrl && typeof sceneCtrl.leave === 'function') sceneCtrl.leave();
      });
    }

    const shrineId = hash.indexOf('shrine/') === 0 ? hash.slice('shrine/'.length) : hash;
    if (shrineId && shrineId !== 'map') {
      const shrine = P.DATA && P.DATA.getShrineById(shrineId);
      if (shrine && shrine.has3D) {
        if (P.MAP) P.MAP.setActive(false);
        const alreadyLoaded = !!(P.SCENES && P.SCENES[shrineId]);
        if (!alreadyLoaded) setLoadingToast(true, shrine.name);

        loadSceneScript(shrineId).then(function (sceneCtrl) {
          if (token !== routeRequestToken) return;
          setLoadingToast(false);
          if (sceneCtrl) {
            stampPassport(shrineId);
            sceneCtrl.enter(currentPhase, seasonProgress, currentWeatherMode);
          } else {
            renderFolio(shrine);
            viewFolio.classList.add('active');
            viewFolio.scrollTop = 0;
          }
        });
        return;
      }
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
    if (global.location.hash === normalized) handleRoute();
    else global.location.hash = normalized;
  }

  P.APP = {
    navigate: navigate,
    getNextPilgrimageStop: getNextPilgrimageStop,
    getVisitedCount: function () { return visitedShrines.size; }
  };

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function boot() {
    if (P._appBooted) return;
    P._appBooted = true;
    const year = String(new Date().getFullYear());
    document.querySelectorAll('.dynamic-year').forEach(function (el) { el.textContent = year; });

    loadPassport();
    bindGlobalControls();
    bindShrineIndex();
    bindRoutesDrawer();
    bindPassportModal();
    applyPhase('day', 12.0);
    applySeason(1.0, false);
    applyWeather('auto');
    if ('serviceWorker' in navigator && (global.location.protocol === 'https:' || global.location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
    startHorologiumTimer();
    startSeasonTimer();

    if (P.MAP) P.MAP.init();
    syncPassportUI();

    global.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
