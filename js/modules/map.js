/* ==========================================================================
   MAP MODULE: Lindisfarne Gospels Illuminated Cartography of Great Britain
   & Northern Ireland + Butter-Smooth Damped Pan/Zoom Engine
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const MAP_W = 1100;
  const MAP_H = 1320;

  /* Detailed medieval coastal outlines (viewBox 1100 x 1320) */
  const COAST_GB =
    'M 498,136 C 530,132 562,144 584,162 C 594,182 574,210 554,234 C 542,250 562,258 594,254 ' +
    'C 634,254 662,272 652,306 C 638,340 606,368 584,398 C 572,418 580,432 554,442 ' +
    'C 536,448 542,462 572,468 C 602,474 624,492 634,522 C 646,554 654,586 668,618 ' +
    'C 686,650 722,672 746,704 C 760,722 738,736 748,754 C 764,774 794,778 790,796 ' +
    'C 818,798 854,804 872,828 C 884,854 872,890 854,918 C 836,942 820,966 802,980 ' +
    'C 824,992 858,1004 874,1026 C 880,1046 862,1064 832,1076 C 792,1090 742,1096 696,1104 ' +
    'C 654,1112 612,1114 574,1128 C 536,1142 496,1164 452,1186 C 424,1198 398,1196 392,1182 ' +
    'C 406,1162 436,1142 466,1116 C 492,1092 508,1068 534,1046 C 556,1028 574,1008 564,994 ' +
    'C 542,994 504,1000 472,994 C 438,988 402,974 374,956 C 362,944 370,926 396,912 ' +
    'C 424,894 450,866 446,836 C 440,814 422,806 436,784 C 454,766 496,762 528,756 ' +
    'C 548,744 532,718 540,686 C 546,656 516,634 522,606 C 526,584 544,578 524,570 ' +
    'C 492,566 462,592 438,576 C 422,556 440,518 446,488 C 436,464 414,474 402,494 ' +
    'C 386,496 382,462 396,434 C 380,418 368,392 384,364 C 398,334 388,298 404,264 ' +
    'C 420,224 446,174 476,144 Z';

  const COAST_ULSTER =
    'M 366,574 C 388,582 398,608 386,636 C 374,662 356,684 328,700 ' +
    'C 292,712 246,706 218,684 C 198,662 204,626 226,598 C 254,572 318,560 366,574 Z';

  const ISLANDS = [
    /* Outer Hebrides / Skye / Mull & Iona */
    'M 332,202 C 350,210 344,248 326,276 C 314,274 316,232 332,202 Z',
    'M 358,284 C 378,292 380,322 362,338 C 344,332 344,298 358,284 Z',
    'M 346,384 C 368,386 372,412 354,424 C 338,422 334,398 346,384 Z', // Mull + Iona
    /* Orkney */
    'M 556,94 C 578,92 590,108 574,120 C 556,120 546,104 556,94 Z',
    /* Isle of Man */
    'M 448,656 C 462,658 464,682 450,694 C 438,688 438,666 448,656 Z',
    /* Anglesey */
    'M 454,752 C 474,748 482,768 468,780 C 452,778 446,762 454,752 Z',
    /* Isle of Wight */
    'M 656,1112 C 676,1108 686,1118 670,1128 C 654,1126 648,1118 656,1112 Z',
    /* Holy Island of Lindisfarne */
    'M 624,492 C 634,492 636,502 626,504 C 618,502 618,494 624,492 Z'
  ];

  const RIVERS = [
    'M 642,968 C 686,982 728,996 804,984', // Thames
    'M 548,842 C 584,884 596,938 564,992', // Severn
    'M 612,812 C 668,798 708,766 742,732', // Trent
    'M 636,638 C 668,668 696,704 736,728', // Ouse
    'M 594,598 C 620,594 640,596 660,594', // Wear
    'M 576,560 C 606,564 628,566 650,564', // Tyne
    'M 536,498 C 574,504 602,498 622,494', // Tweed
    'M 498,512 C 474,490 456,472 442,462', // Clyde
    'M 472,386 C 516,396 548,408 574,414', // Tay
    'M 516,788 C 534,774 544,764 552,754', // Dee
    'M 508,876 C 534,918 546,954 554,988', // Wye
    'M 318,670 C 316,634 314,606 314,578'  // Bann
  ];

  const ROADS = [
    'M 746,1004 C 736,928 712,812 678,684 C 662,640 648,618 638,596 C 630,554 626,522 622,498', // Great North Road
    'M 846,1036 C 818,1032 782,1020 746,1004 C 708,972 642,884 556,760', // Watling Street
    'M 662,1054 C 718,1046 774,1040 846,1036', // Pilgrims' Way
    'M 746,1004 C 762,944 770,912 774,888 C 794,864 812,844 824,822', // Walsingham Way
    'M 562,1044 C 606,964 654,886 726,786', // Fosse Way
    'M 572,1004 C 504,984 434,962 378,940'  // Via Sancti David
  ];

  const MOUNTAINS = [
    [456, 232], [486, 250], [516, 236], [442, 286], [478, 298], [512, 312], // Highlands
    [468, 350], [504, 358], [492, 524], [526, 534], // Southern Uplands
    [594, 628], [608, 668], [602, 714], [616, 756], // Pennines
    [474, 822], [488, 862], [462, 898], // Cambrian Mountains
    [586, 1028], [612, 1034] // Mendips
  ];

  /* Camera & damped interpolation state */
  const cam = {
    x: 0, y: 0, scale: 1.0,
    tx: 0, ty: 0, tScale: 1.0,
    vx: 0, vy: 0,
    minScale: 0.85,
    maxScale: 5.0
  };

  let svgEl = null;
  let viewportEl = null;
  let worldGroup = null;
  let counterScaleNodes = [];
  let animFrame = null;
  let isActive = true;

  /* Pointer interaction state */
  const pointers = new Map();
  let isDragging = false;
  let dragMoved = false;
  let capturedPointerId = null;
  let pointerDownShrine = null;
  let suppressNextClick = false;
  let activeCardShrine = null;
  let startX = 0, startY = 0;
  let lastX = 0, lastY = 0;
  let pinchStartDist = 0;
  let pinchStartScale = 1;

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, attrs[k]);
      });
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function buildSVG() {
    svgEl = document.getElementById('britain-map');
    viewportEl = document.getElementById('map-viewport');
    if (!svgEl || !viewportEl) return;
    svgEl.innerHTML = '';
    counterScaleNodes = [];

    const defs = el('defs', {}, svgEl);

    /* Subtle vellum parchment grain (lightweight, applied to land only) */
    const candleGrad = el('radialGradient', { id: 'candle-halo-grad' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#ffe699', 'stop-opacity': '0.95' }, candleGrad);
    el('stop', { offset: '38%', 'stop-color': '#f5a631', 'stop-opacity': '0.52' }, candleGrad);
    el('stop', { offset: '100%', 'stop-color': '#d9691e', 'stop-opacity': '0' }, candleGrad);

    /* Permanent burnished gold-leaf aura behind shrines with 3D sanctuaries */
    const aura3d = el('radialGradient', { id: 'sanctuary-3d-aura' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#f7d16c', 'stop-opacity': '0.78' }, aura3d);
    el('stop', { offset: '55%', 'stop-color': '#d49e2a', 'stop-opacity': '0.32' }, aura3d);
    el('stop', { offset: '100%', 'stop-color': '#b88b2e', 'stop-opacity': '0' }, aura3d);

    const disc3d = el('radialGradient', { id: 'medallion-3d-fill', cx: '40%', cy: '35%', r: '65%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fff8e1' }, disc3d);
    el('stop', { offset: '70%', 'stop-color': '#f3dfab' }, disc3d);
    el('stop', { offset: '100%', 'stop-color': '#dec074' }, disc3d);

    /* Background sea rectangle */
    el('rect', { x: -1200, y: -1200, width: 3500, height: 3700, class: 'map-sea-fill' }, svgEl);

    /* Transformed world group */
    worldGroup = el('g', { id: 'map-world' }, svgEl);

    /* Subtle rhumb lines from compass rose */
    const rhumbG = el('g', { opacity: '0.22', stroke: '#8c7248', 'stroke-width': '0.8' }, worldGroup);
    const rx = 200, ry = 1040;
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8;
      el('line', {
        x1: rx, y1: ry,
        x2: (rx + Math.cos(ang) * 1450).toFixed(1),
        y2: (ry + Math.sin(ang) * 1450).toFixed(1)
      }, rhumbG);
    }

    /* 3 concentric woad-blue coastal ripple strokes around Great Britain & Ulster */
    const rippleG = el('g', { class: 'ripples' }, worldGroup);
    [
      { w: 28, op: 0.14 },
      { w: 16, op: 0.22 },
      { w: 7, op: 0.34 }
    ].forEach(function (r) {
      el('path', { d: COAST_GB, class: 'map-ripple', 'stroke-width': r.w, opacity: r.op }, rippleG);
      el('path', { d: COAST_ULSTER, class: 'map-ripple', 'stroke-width': r.w * 0.85, opacity: r.op }, rippleG);
    });

    /* Landmasses */
    const landG = el('g', { class: 'landmasses' }, worldGroup);
    el('path', { d: COAST_GB, class: 'map-land' }, landG);
    el('path', { d: COAST_ULSTER, class: 'map-land' }, landG);
    ISLANDS.forEach(function (d) {
      el('path', { d: d, class: 'map-island' }, landG);
    });

    /* Molehill mountain ridges */
    const mtnG = el('g', {}, worldGroup);
    MOUNTAINS.forEach(function (pt) {
      const x = pt[0], y = pt[1];
      el('path', {
        d: 'M ' + (x - 16) + ',' + (y + 6) + ' Q ' + x + ',' + (y - 14) + ' ' + (x + 16) + ',' + (y + 6),
        class: 'map-mountain'
      }, mtnG);
      el('path', {
        d: 'M ' + (x - 6) + ',' + (y + 4) + ' Q ' + (x + 2) + ',' + (y - 6) + ' ' + (x + 9) + ',' + (y + 5),
        class: 'map-mountain'
      }, mtnG);
    });

    /* Rivers */
    const rivG = el('g', {}, worldGroup);
    RIVERS.forEach(function (d) {
      el('path', { d: d, class: 'map-river' }, rivG);
    });

    /* Medieval Pilgrimage Roads & Active Interactive Pilgrimage Route Layer */
    const roadG = el('g', {}, worldGroup);
    ROADS.forEach(function (d) {
      el('path', { d: d, class: 'map-road' }, roadG);
    });
    el('g', { id: 'active-route-layer' }, worldGroup);

    /* Insular Knotted Sea Ornament & Medieval Cog Ships */
    const decorG = el('g', { opacity: '0.68' }, worldGroup);
    drawCogShip(decorG, 828, 520, 1);
    drawCogShip(decorG, 268, 842, -1);
    drawSeaSerpent(decorG, 886, 672);
    drawCompassRose(decorG, rx, ry);

    /* 10 Medieval Cities */
    const cityG = el('g', {}, worldGroup);
    P.DATA.MEDIEVAL_CITIES.forEach(function (c) {
      el('circle', { cx: c.x, cy: c.y, r: 2.6, class: 'map-city-dot' }, cityG);
      const t = el('text', { x: c.x + 6, y: c.y + 4, class: 'map-city-label' }, cityG);
      t.textContent = c.name;
    });

    /* Shrines ordered so planned sit lowest, active folios middle, and 3D sanctuaries on top */
    const shrineG = el('g', { id: 'shrine-layer' }, worldGroup);
    const orderedShrines = P.DATA.SHRINES.slice().sort(function (a, b) {
      const rank = function (s) { return s.has3D ? 2 : (s.icon ? 1 : 0); };
      return rank(a) - rank(b);
    });

    orderedShrines.forEach(function (shrine) {
      const href = shrineHref(shrine);
      const link = el('a', {
        class: shrine.has3D ? 'shrine-link is-3d' : 'shrine-link',
        'data-shrine-id': shrine.id,
        href: href,
        'aria-label': shrine.name + (shrine.has3D ? ' (Interactive 3D Sanctuary)' : ' (In Development)') + ' — ' + shrine.dedication
      }, shrineG);
      link.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', href);

      const g = el('g', {
        class: shrine.has3D ? 'shrine-node is-3d' : 'shrine-node',
        transform: 'translate(' + shrine.x + ',' + shrine.y + ')',
        'data-shrine-id': shrine.id
      }, link);

      /* Inner counter-scaled group keeps medallions crisp at all zoom levels */
      const inner = el('g', { class: 'shrine-inner' }, g);
      counterScaleNodes.push(inner);

      /* Generous invisible hit target so medallions and planned slots click reliably */
      el('circle', { cx: 0, cy: 0, r: shrine.has3D ? 25 : 20, fill: 'transparent', 'pointer-events': 'all' }, inner);

      if (!shrine.has3D) {
        /* All shrines without a 3D model render clearly as "In Development" */
        el('circle', { cx: 0, cy: 0, r: 24, class: 'shrine-candle-halo dev-halo' }, inner);
        el('circle', { cx: 0, cy: 0, r: 11.5, class: 'shrine-dev-disc' }, inner);
        el('circle', { cx: 0, cy: 0, r: 13.6, class: 'shrine-planned-ring' }, inner);
        if (shrine.icon && P.DATA.SAINT_ICONS[shrine.icon]) {
          const iconHolder = el('g', { class: 'shrine-dev-icon', transform: 'scale(0.80)' }, inner);
          iconHolder.innerHTML = P.DATA.SAINT_ICONS[shrine.icon];
        } else {
          el('path', { d: 'M0,-4.8 L1.2,-1.2 L4.8,0 L1.2,1.2 L0,4.8 L-1.2,1.2 L-4.8,0 L-1.2,-1.2 Z', class: 'shrine-planned-star' }, inner);
        }
      } else {
        /* Highlighted 3D Sanctuary Medallion: permanent gold-leaf aura, breathing ring, cardinal finials & 3D seal */
        el('circle', { cx: 0, cy: 0, r: 44, class: 'shrine-candle-halo' }, inner);
        el('circle', { cx: 0, cy: 0, r: 32, class: 'shrine-3d-aura' }, inner);
        el('circle', { cx: 0, cy: 0, r: 20, class: 'shrine-3d-pulse' }, inner);

        /* Illuminated outer burnished-gold ring & cardinal cross-diamond finials */
        el('circle', { cx: 0, cy: 0, r: 21.5, class: 'shrine-3d-outer-ring' }, inner);
        [
          'M0,-25.5 L2.3,-21.5 L0,-18.5 L-2.3,-21.5 Z',
          'M25.5,0 L21.5,2.3 L18.5,0 L21.5,-2.3 Z',
          'M-25.5,0 L-21.5,2.3 L-18.5,0 L-21.5,-2.3 Z'
        ].forEach(function (d) {
          el('path', { d: d, class: 'shrine-3d-finial' }, inner);
        });

        /* Burnished gold-tinted medallion disc + minium puncta bezel */
        el('circle', { cx: 0, cy: 0, r: 17, class: 'shrine-medallion-disc is-3d' }, inner);
        el('circle', { cx: 0, cy: 0, r: 19.6, class: 'shrine-puncta is-3d' }, inner);

        /* Patron saint icon */
        const iconHolder = el('g', { transform: 'scale(1.22)' }, inner);
        iconHolder.innerHTML = P.DATA.SAINT_ICONS[shrine.icon] || P.DATA.SAINT_ICONS.celticCross;

        /* Compact burnished-gold "3D" seal tucked cleanly at lower rim */
        const badge = el('g', { class: 'shrine-3d-badge', transform: 'translate(0, 18.5)' }, inner);
        el('rect', { x: -11.5, y: -5.8, width: 23, height: 11.6, rx: 5.5, class: 'shrine-3d-badge-bg' }, badge);
        const bt = el('text', { x: 0, y: 2.8, 'text-anchor': 'middle', class: 'shrine-3d-badge-txt' }, badge);
        bt.textContent = '3D';
      }

      link.addEventListener('click', function (ev) {
        /* Allow modifier clicks (Ctrl/Cmd/Shift) to open the link directly */
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
        ev.preventDefault();
        if (dragMoved || suppressNextClick) return;
        ev.stopPropagation();
        showShrineCard(shrine);
      });
      link.addEventListener('dblclick', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        navigateToShrine(shrine);
      });
      link.addEventListener('keydown', function (ev) {
        if (ev.key === ' ') {
          ev.preventDefault();
          showShrineCard(shrine);
        }
      });
    });
  }

  function drawCogShip(parent, x, y, dir) {
    const g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + dir + ',1)' }, parent);
    el('path', { d: 'M-18,6 C-12,14 12,14 18,6 L14,2 L-14,2 Z', fill: '#6d4f37', stroke: '#3c2a1e', 'stroke-width': '1.2' }, g);
    el('line', { x1: 0, y1: 2, x2: 0, y2: -22, stroke: '#3c2a1e', 'stroke-width': '1.5' }, g);
    el('path', { d: 'M0,-20 C14,-16 14,-4 0,-2 Z', fill: '#f3e7ce', stroke: '#b33224', 'stroke-width': '1.1' }, g);
    el('path', { d: 'M2,-13 L8,-13 M5,-16 L5,-10', stroke: '#b33224', 'stroke-width': '1.2' }, g);
  }

  function drawSeaSerpent(parent, x, y) {
    const g = el('g', { transform: 'translate(' + x + ',' + y + ')' }, parent);
    el('path', {
      d: 'M-26,6 C-18,-8 -6,-8 0,4 C6,14 18,12 24,-2 C28,-8 34,-6 32,0',
      fill: 'none', stroke: '#2c4c6b', 'stroke-width': '2.2', 'stroke-linecap': 'round'
    }, g);
    el('circle', { cx: 30, cy: -4, r: 1.5, fill: '#b33224' }, g);
  }

  function drawCompassRose(parent, cx, cy) {
    const g = el('g', { transform: 'translate(' + cx + ',' + cy + ')' }, parent);
    el('circle', { cx: 0, cy: 0, r: 34, fill: 'none', stroke: '#b88b2e', 'stroke-width': '1.4' }, g);
    el('circle', { cx: 0, cy: 0, r: 28, fill: 'none', stroke: '#b33224', 'stroke-width': '0.9', 'stroke-dasharray': '1.5 2.5' }, g);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? 32 : 22;
      const x2 = Math.sin(a) * len;
      const y2 = -Math.cos(a) * len;
      el('polygon', {
        points: '0,0 ' + (x2 * 0.2 - y2 * 0.14).toFixed(1) + ',' + (y2 * 0.2 + x2 * 0.14).toFixed(1) + ' ' + x2.toFixed(1) + ',' + y2.toFixed(1),
        fill: i === 0 ? '#b33224' : '#b88b2e'
      }, g);
      el('polygon', {
        points: '0,0 ' + (x2 * 0.2 + y2 * 0.14).toFixed(1) + ',' + (y2 * 0.2 - x2 * 0.14).toFixed(1) + ' ' + x2.toFixed(1) + ',' + y2.toFixed(1),
        fill: '#2c4c6b', opacity: '0.75'
      }, g);
    }
    const nLabel = el('text', { x: 0, y: -39, 'text-anchor': 'middle', fill: '#b33224', 'font-family': 'Cinzel, serif', 'font-size': '13', 'font-weight': '700' }, g);
    nLabel.textContent = 'N';
  }

  /* Shrine Card UI */
  function shrineHref(shrine) {
    return '#shrine/' + shrine.id;
  }

  function navigateToShrine(shrine) {
    if (!shrine) return;
    const href = shrineHref(shrine);
    if (P.APP && typeof P.APP.navigate === 'function') {
      P.APP.navigate(href);
    } else {
      global.location.hash = href;
    }
  }

  function showShrineCard(shrine) {
    const card = document.getElementById('map-card');
    if (!card) return;
    activeCardShrine = shrine;
    card.classList.toggle('is-3d', !!shrine.has3D);
    document.getElementById('map-card-tradition').textContent =
      shrine.has3D
        ? 'Interactive 3D Sanctuary · ' + shrine.tradition
        : 'In Development · ' + shrine.tradition;
    document.getElementById('map-card-name').textContent = shrine.name;
    document.getElementById('map-card-dedication').textContent = shrine.dedication;
    document.getElementById('map-card-location').textContent = shrine.region + ' · ' + shrine.coords;
    document.getElementById('map-card-summary').textContent = shrine.summary;

    const iconBox = document.getElementById('map-card-icon');
    const iconSvg = (shrine.icon && P.DATA.SAINT_ICONS[shrine.icon])
      ? P.DATA.SAINT_ICONS[shrine.icon]
      : '<path d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6 Z" fill="#b88b2e"/>';
    iconBox.innerHTML = '<svg viewBox="-12 -12 24 24" width="30" height="30">' + iconSvg + '</svg>';

    const cta = document.getElementById('map-card-link');
    cta.href = shrineHref(shrine);
    if (shrine.has3D) {
      cta.textContent = 'Enter 3D Sanctuary →';
    } else {
      cta.textContent = 'Open Folio (In Development) →';
    }
    cta.classList.remove('hidden');
    card.classList.remove('hidden');
  }

  function hideShrineCard() {
    const card = document.getElementById('map-card');
    if (card) card.classList.add('hidden');
  }

  /* Convert client coordinates to SVG viewBox space */
  function clientToSvg(clientX, clientY) {
    const rect = svgEl.getBoundingClientRect();
    const scaleFit = Math.min(rect.width / MAP_W, rect.height / MAP_H);
    const offsetX = (rect.width - MAP_W * scaleFit) / 2;
    const offsetY = (rect.height - MAP_H * scaleFit) / 2;
    return {
      x: (clientX - rect.left - offsetX) / scaleFit,
      y: (clientY - rect.top - offsetY) / scaleFit
    };
  }

  function clampTarget() {
    cam.tScale = Math.max(cam.minScale, Math.min(cam.maxScale, cam.tScale));
    const maxPanX = MAP_W * 0.7 * cam.tScale;
    const maxPanY = MAP_H * 0.7 * cam.tScale;
    cam.tx = Math.max(-maxPanX, Math.min(maxPanX, cam.tx));
    cam.ty = Math.max(-maxPanY, Math.min(maxPanY, cam.ty));
  }

  function zoomAroundPoint(factor, svgX, svgY) {
    const oldScale = cam.tScale;
    const newScale = Math.max(cam.minScale, Math.min(cam.maxScale, oldScale * factor));
    const ratio = newScale / oldScale;
    cam.tx = svgX - (svgX - cam.tx) * ratio;
    cam.ty = svgY - (svgY - cam.ty) * ratio;
    cam.tScale = newScale;
    clampTarget();
  }

  function resetView() {
    cam.tx = 0;
    cam.ty = -30;
    cam.tScale = 1.06;
    cam.vx = 0;
    cam.vy = 0;
  }

  function bindInteractions() {
    viewportEl.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (pointers.size === 1) {
        const hitNode = ev.target.closest ? ev.target.closest('.shrine-node') : null;
        pointerDownShrine = hitNode ? P.DATA.getShrineById(hitNode.getAttribute('data-shrine-id')) : null;
        isDragging = true;
        dragMoved = false;
        capturedPointerId = null;
        startX = lastX = ev.clientX;
        startY = lastY = ev.clientY;
        cam.vx = 0;
        cam.vy = 0;
      } else if (pointers.size === 2) {
        pointerDownShrine = null;
        const pts = Array.from(pointers.values());
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        pinchStartScale = cam.tScale;
      }
    });

    viewportEl.addEventListener('pointermove', function (ev) {
      if (!pointers.has(ev.pointerId)) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (pinchStartDist > 10) {
          const mid = clientToSvg((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
          const desired = pinchStartScale * (dist / pinchStartDist);
          zoomAroundPoint(desired / cam.tScale, mid.x, mid.y);
          dragMoved = true;
        }
        return;
      }

      if (!isDragging) return;
      if (!dragMoved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
        dragMoved = true;
        pointerDownShrine = null;
        viewportEl.classList.add('dragging');
        /* Capture only AFTER drag threshold so normal clicks keep their .shrine-node target */
        try {
          viewportEl.setPointerCapture(ev.pointerId);
          capturedPointerId = ev.pointerId;
        } catch (e) {}
      }
      if (!dragMoved) return;

      const p0 = clientToSvg(lastX, lastY);
      const p1 = clientToSvg(ev.clientX, ev.clientY);
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      cam.tx += dx;
      cam.ty += dy;
      cam.vx = dx * 0.85;
      cam.vy = dy * 0.85;
      clampTarget();
      lastX = ev.clientX;
      lastY = ev.clientY;
    });

    const endPointer = function (ev) {
      pointers.delete(ev.pointerId);
      if (capturedPointerId === ev.pointerId) {
        try { viewportEl.releasePointerCapture(ev.pointerId); } catch (e) {}
        capturedPointerId = null;
      }
      if (pointers.size === 0) {
        const tappedShrine = !dragMoved ? pointerDownShrine : null;
        pointerDownShrine = null;
        isDragging = false;
        viewportEl.classList.remove('dragging');
        if (dragMoved) {
          cam.tx += cam.vx * 6;
          cam.ty += cam.vy * 6;
          clampTarget();
        } else if (tappedShrine) {
          showShrineCard(tappedShrine);
          suppressNextClick = true;
          global.setTimeout(function () { suppressNextClick = false; }, 60);
        }
        global.setTimeout(function () { dragMoved = false; }, 30);
      }
    };
    viewportEl.addEventListener('pointerup', endPointer);
    viewportEl.addEventListener('pointercancel', endPointer);

    /* Zoom-to-cursor on mouse wheel / trackpad */
    viewportEl.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      const pt = clientToSvg(ev.clientX, ev.clientY);
      const factor = ev.deltaY < 0 ? 1.15 : 1 / 1.15;
      zoomAroundPoint(factor, pt.x, pt.y);
    }, { passive: false });

    /* Double-click empty map to zoom (double-clicking a shrine opens its page directly) */
    viewportEl.addEventListener('dblclick', function (ev) {
      if (ev.target.closest && ev.target.closest('.shrine-node')) return;
      const pt = clientToSvg(ev.clientX, ev.clientY);
      zoomAroundPoint(1.55, pt.x, pt.y);
    });

    /* Click empty sea to close card */
    viewportEl.addEventListener('click', function (ev) {
      if (!dragMoved && !suppressNextClick && (!ev.target.closest || !ev.target.closest('.shrine-node'))) {
        hideShrineCard();
      }
    });

    /* Guarantee card CTA link routes cleanly even if hash already matches */
    const cardLink = document.getElementById('map-card-link');
    if (cardLink) {
      cardLink.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (activeCardShrine) {
          navigateToShrine(activeCardShrine);
        } else if (P.APP && typeof P.APP.navigate === 'function') {
          P.APP.navigate(cardLink.getAttribute('href'));
        } else {
          global.location.hash = cardLink.getAttribute('href');
        }
      });
    }

    /* Keyboard navigation */
    viewportEl.addEventListener('keydown', function (ev) {
      const step = 70;
      if (ev.key === 'ArrowLeft') { cam.tx += step; clampTarget(); }
      else if (ev.key === 'ArrowRight') { cam.tx -= step; clampTarget(); }
      else if (ev.key === 'ArrowUp') { cam.ty += step; clampTarget(); }
      else if (ev.key === 'ArrowDown') { cam.ty -= step; clampTarget(); }
      else if (ev.key === '+' || ev.key === '=') { zoomAroundPoint(1.22, MAP_W / 2, MAP_H / 2); }
      else if (ev.key === '-') { zoomAroundPoint(1 / 1.22, MAP_W / 2, MAP_H / 2); }
      else if (ev.key === '0') { resetView(); }
    });

    /* Zoom buttons & card close */
    document.getElementById('btn-zoom-in').addEventListener('click', function () {
      zoomAroundPoint(1.28, MAP_W / 2, MAP_H / 2);
    });
    document.getElementById('btn-zoom-out').addEventListener('click', function () {
      zoomAroundPoint(1 / 1.28, MAP_W / 2, MAP_H / 2);
    });
    document.getElementById('btn-zoom-reset').addEventListener('click', resetView);
    document.getElementById('map-card-close').addEventListener('click', hideShrineCard);
  }

  function tick() {
    if (isActive && worldGroup) {
      const ease = 0.16;
      cam.x += (cam.tx - cam.x) * ease;
      cam.y += (cam.ty - cam.y) * ease;
      cam.scale += (cam.tScale - cam.scale) * ease;

      worldGroup.setAttribute(
        'transform',
        'translate(' + cam.x.toFixed(2) + ',' + cam.y.toFixed(2) + ') scale(' + cam.scale.toFixed(4) + ')'
      );

      /* Counter-scale medallions cleanly so icons stay balanced at high zoom */
      const inv = Math.max(0.38, Math.min(1.12, 1 / Math.pow(cam.scale, 0.72)));
      const invStr = 'scale(' + inv.toFixed(3) + ')';
      for (let i = 0; i < counterScaleNodes.length; i++) {
        counterScaleNodes[i].setAttribute('transform', invStr);
      }
    }
    animFrame = global.requestAnimationFrame(tick);
  }

  function clearRouteHighlight() {
    const layer = document.getElementById('active-route-layer');
    if (layer) layer.innerHTML = '';
    document.querySelectorAll('.shrine-link.on-route').forEach(function (n) {
      n.classList.remove('on-route');
    });
  }

  function highlightRoute(route) {
    clearRouteHighlight();
    if (!route || !route.stops || !route.stops.length) return;
    const layer = document.getElementById('active-route-layer');
    if (!layer) return;
    const pts = route.stops.map(function (id) { return P.DATA.getShrineById(id); }).filter(Boolean);
    if (pts.length < 2) return;
    let d = 'M ' + pts[0].x + ',' + pts[0].y;
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1].x + pts[i].x) * 0.5;
      const my = (pts[i - 1].y + pts[i].y) * 0.5 - 12;
      d += ' Q ' + mx.toFixed(1) + ',' + my.toFixed(1) + ' ' + pts[i].x + ',' + pts[i].y;
    }
    el('path', { d: d, class: 'active-route-glow' }, layer);
    el('path', { d: d, class: 'active-route-line' }, layer);
    pts.forEach(function (s, idx) {
      const link = document.querySelector('.shrine-link[data-shrine-id="' + s.id + '"]');
      if (link) link.classList.add('on-route');
      el('circle', { cx: s.x, cy: s.y, r: 22, class: 'active-route-stop-ring' }, layer);
      const num = el('text', { x: s.x + 15, y: s.y - 12, class: 'active-route-step-num' }, layer);
      num.textContent = String(idx + 1);
    });
  }

  function syncPassportMarkers(visitedSet) {
    document.querySelectorAll('.shrine-link[data-shrine-id]').forEach(function (link) {
      const sid = link.getAttribute('data-shrine-id');
      link.classList.toggle('is-stamped', !!(visitedSet && visitedSet.has(sid)));
    });
  }

  P.MAP = {
    init: function () {
      buildSVG();
      resetView();
      cam.x = cam.tx;
      cam.y = cam.ty;
      cam.scale = cam.tScale;
      bindInteractions();
      if (!animFrame) tick();
    },
    setActive: function (flag) {
      isActive = !!flag;
      if (!isActive) hideShrineCard();
    },
    highlightRoute: highlightRoute,
    clearRoute: clearRouteHighlight,
    syncPassport: syncPassportMarkers
  };
})(window);
