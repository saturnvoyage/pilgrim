/* ==========================================================================
   SCENE HOST MODULE: Shared Full-Viewport 3D Shrine Engine
   Provides:
   - Guaranteed 100vw x 100vh WebGL sizing (zero corner-lock)
   - 4-state liturgical sky (Sun, Moon, Stars) & vivid flickering candlelight
   - Procedural textures (ashlar stone, stained glass, incised piers, paintings)
   - Extruded gable & outward lean-to roofs (zero cones)
   - Vertically stacked saint portrait medallions & rotating quote popover
   - Camera-relative Walk as Monk (M) with lantern & on-screen D-Pad
   - Collapsible bottom control bar with guided viewpoints & layer toggle
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});
  P.SCENES = P.SCENES || {};

  /* ------------------------------------------------------------------------
     Procedural Texture Helpers
     ------------------------------------------------------------------------ */
  function makeAshlarTexture(baseHex, lineHex, repeatX, repeatY) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const y = r * 32, off = (r % 2) * 32;
      for (let col = -1; col < 5; col++) {
        const x = col * 64 + off;
        const v = (Math.random() - 0.5) * 16;
        g.fillStyle = v > 0 ? 'rgba(255,248,230,0.07)' : 'rgba(30,20,10,0.07)';
        g.fillRect(x, y, 64, 32);
        g.strokeStyle = lineHex || 'rgba(72,56,36,0.28)';
        g.lineWidth = 1.2;
        g.strokeRect(x, y, 64, 32);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 3, repeatY || 3);
    return tex;
  }

  function makeStainedGlassTexture(style) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#1b1d2b';
    g.fillRect(0, 0, 256, 512);

    const palettes = {
      east:   ['#c9382d', '#24528a', '#e0a938', '#2f6d4e', '#7b2a52'],
      west:   ['#b83028', '#2a5a96', '#eab645', '#8c3148', '#336b58'],
      sisters:['#8fa399', '#a6b5a8', '#7d938c', '#c7c2ad', '#6c807a'], // Grisaille green-silver
      rose:   ['#c6342a', '#234f87', '#e8b848', '#f2e8cf', '#7b2548'],
      flemish:['#b83028', '#224c85', '#e5b03f', '#2b6a4e', '#6f294b', '#d97834'],
      miracle:['#1f4b8c', '#b82e29', '#e2ad3b', '#306d50', '#662856']
    };
    const pal = palettes[style] || palettes.east;

    if (style === 'rose') {
      c.height = 256;
      g.fillStyle = '#141722'; g.fillRect(0, 0, 256, 256);
      const cx = 128, cy = 128;
      for (let i = 0; i < 16; i++) {
        const a0 = (i * Math.PI * 2) / 16, a1 = ((i + 1) * Math.PI * 2) / 16;
        g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 118, a0, a1); g.closePath();
        g.fillStyle = pal[i % pal.length]; g.fill();
        g.strokeStyle = '#1c1917'; g.lineWidth = 3; g.stroke();
      }
      g.beginPath(); g.arc(cx, cy, 42, 0, Math.PI * 2); g.fillStyle = '#f0c451'; g.fill();
      g.strokeStyle = '#1c1917'; g.lineWidth = 4; g.stroke();
    } else if (style === 'sisters') {
      const cols = 5, w = 256 / cols;
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < 20; row++) {
          g.fillStyle = pal[(col + row) % pal.length];
          g.fillRect(col * w + 3, row * 25 + 2, w - 6, 22);
        }
        g.strokeStyle = '#24201c'; g.lineWidth = 5;
        g.strokeRect(col * w, 0, w, 512);
      }
    } else {
      const cols = style === 'flemish' ? 5 : 6;
      const rows = 12;
      const cw = 256 / cols, rh = 512 / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          g.fillStyle = pal[(r * 3 + col * 2) % pal.length];
          g.fillRect(col * cw + 3, r * rh + 3, cw - 6, rh - 6);
          /* Medallion highlight */
          if ((r + col) % 3 === 0) {
            g.beginPath();
            g.arc(col * cw + cw / 2, r * rh + rh / 2, Math.min(cw, rh) * 0.28, 0, Math.PI * 2);
            g.fillStyle = '#f2cc68';
            g.fill();
          }
        }
      }
      /* Perpendicular stone mullions & transoms */
      g.strokeStyle = '#201a15'; g.lineWidth = 4;
      for (let col = 0; col <= cols; col++) {
        g.beginPath(); g.moveTo(col * cw, 0); g.lineTo(col * cw, 512); g.stroke();
      }
      for (let r = 0; r <= rows; r += 3) {
        g.beginPath(); g.moveTo(0, r * rh); g.lineTo(256, r * rh); g.stroke();
      }
      /* Heart tracery motif for York West Window */
      if (style === 'west') {
        g.strokeStyle = '#e8c468'; g.lineWidth = 6;
        g.beginPath();
        g.moveTo(128, 170);
        g.bezierCurveTo(60, 120, 48, 45, 128, 86);
        g.bezierCurveTo(208, 45, 196, 120, 128, 170);
        g.stroke();
      }
    }
    return new THREE.CanvasTexture(c);
  }

  function makeIncisedPierTexture(baseHex, lineHex, pattern) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex || '#bc7b59';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = lineHex || '#6f3c26';
    g.lineWidth = 4;
    if (pattern === 'chevron') {
      for (let y = 16; y < 256; y += 32) {
        g.beginPath();
        for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + ((x / 32) % 2 === 0 ? -9 : 9));
        g.stroke();
      }
    } else if (pattern === 'spiral') {
      for (let i = -256; i < 512; i += 28) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
      }
    } else {
      for (let i = -256; i < 512; i += 32) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
        g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function makeChequeredFloorTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const sz = 32;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 === 0 ? '#ebe4d3' : '#26282e';
        g.fillRect(x * sz, y * sz, sz, sz);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 5);
    return tex;
  }

  function makeRubensTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 320;
    const g = c.getContext('2d');
    const bg = g.createRadialGradient(128, 120, 20, 128, 160, 180);
    bg.addColorStop(0, '#f7d88b');
    bg.addColorStop(0.45, '#9d482b');
    bg.addColorStop(1, '#261510');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 320);
    /* Warm chiaroscuro baroque composition: Virgin & Child (left), Magi in scarlet & gold (right) */
    g.fillStyle = '#1f4273'; g.fillRect(36, 130, 56, 145);
    g.fillStyle = '#f8e6b8'; g.beginPath(); g.arc(82, 168, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#a32424'; g.fillRect(128, 118, 66, 165);
    g.fillStyle = '#dfa93b'; g.fillRect(156, 155, 58, 120);
    g.strokeStyle = '#d9ae4e'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 310);
    return new THREE.CanvasTexture(c);
  }

  function makeGospelsFolioTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 192;
    const g = c.getContext('2d');
    g.fillStyle = '#f4e8cd'; g.fillRect(0, 0, 256, 192);
    g.strokeStyle = '#8b6f47'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 192); g.stroke();
    g.strokeStyle = '#2c4c6b'; g.lineWidth = 6; g.strokeRect(18, 20, 92, 152);
    g.fillStyle = '#b33224'; g.fillRect(54, 34, 20, 124); g.fillRect(28, 84, 72, 22);
    g.fillStyle = '#e0b44c'; g.fillRect(59, 40, 10, 112); g.fillRect(34, 90, 60, 10);
    g.strokeStyle = '#b33224'; g.lineWidth = 3; g.strokeRect(142, 20, 96, 152);
    g.fillStyle = '#2c4c6b'; g.font = 'bold 42px Georgia, serif'; g.fillText('☧', 162, 76);
    g.fillStyle = '#382a1e';
    for (let y = 96; y < 160; y += 11) g.fillRect(154, y, 72, 3);
    return new THREE.CanvasTexture(c);
  }

  /* ------------------------------------------------------------------------
     Architectural Geometry Helpers (ZERO Cones)
     ------------------------------------------------------------------------ */
  function addBox(parent, w, h, d, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function createGableRoof(lengthAlongX, widthAlongZ, ridgeHeight, mat) {
    const shape = new THREE.Shape();
    shape.moveTo(-widthAlongZ / 2, 0);
    shape.lineTo(widthAlongZ / 2, 0);
    shape.lineTo(0, ridgeHeight);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, { depth: lengthAlongX, bevelEnabled: false });
    geom.translate(0, 0, -lengthAlongX / 2);
    geom.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function createLeanToRoof(lengthAlongX, widthAlongZ, riseY, sideSign, mat) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(sideSign > 0 ? -widthAlongZ : widthAlongZ, 0);
    shape.lineTo(0, riseY);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, { depth: lengthAlongX, bevelEnabled: false });
    geom.translate(0, 0, -lengthAlongX / 2);
    geom.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function createRibArch(p0, pCtrl, p1, radius, mat) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(p0[0], p0[1], p0[2]),
      new THREE.Vector3(pCtrl[0], pCtrl[1], pCtrl[2]),
      new THREE.Vector3(p1[0], p1[1], p1[2])
    );
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 20, radius || 0.28, 8, false), mat);
  }

  function makeDefaultPalette() {
    const stoneTex = makeAshlarTexture('#d8ceb8', 'rgba(72,58,40,0.25)', 3, 3);
    const trimTex  = makeAshlarTexture('#c2b59a', 'rgba(64,50,34,0.30)', 3, 3);
    return {
      stone: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.85, metalness: 0.04 }),
      trim:  new THREE.MeshStandardMaterial({ map: trimTex, roughness: 0.90, metalness: 0.05 }),
      lead:  new THREE.MeshStandardMaterial({ color: 0x525d66, roughness: 0.65, metalness: 0.25 }),
      grass: new THREE.MeshStandardMaterial({ color: 0x4b6340, roughness: 0.96 }),
      water: new THREE.MeshStandardMaterial({ color: 0x264b64, roughness: 0.26, metalness: 0.22 }),
      wood:  new THREE.MeshStandardMaterial({ color: 0x5a3e28, roughness: 0.88 }),
      marble:new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.35, metalness: 0.14 }),
      crimson: new THREE.MeshStandardMaterial({ color: 0x7c1f2c, roughness: 0.75 }),
      gold:  new THREE.MeshStandardMaterial({ color: 0xe3b84c, roughness: 0.3, metalness: 0.8, emissive: 0x4a330a, emissiveIntensity: 0.25 }),
      glass: new THREE.MeshStandardMaterial({ color: 0xf4c977, emissive: 0xe89c31, emissiveIntensity: 0.45, roughness: 0.2 }),
      flame: new THREE.MeshBasicMaterial({ color: 0xffd26a })
    };
  }

  /* ------------------------------------------------------------------------
     Saint Portrait SVG Builder for Stacked Medallions
     ------------------------------------------------------------------------ */
  function buildSaintPortraitSvg(saint) {
    const robe = saint.robeColor || '#2c4c6b';
    const emblem = saint.emblemSvg || '<path d="M32,35 L32,45 M27,40 L37,40" stroke="#e0b44c" stroke-width="1.6"/>';
    const headgear = saint.headgear === 'crown'
      ? '<path d="M25,17 L26,10 L29,14 L32,9 L35,14 L38,10 L39,17 Z" fill="#e0b44c" stroke="#8b2635" stroke-width="0.9"/>'
      : (saint.headgear === 'mitre'
        ? '<path d="M25,18 L32,8 L39,18 Z" fill="' + (saint.mitreColor || '#8b2635') + '" stroke="#c99c3c" stroke-width="1.2"/>'
        : '<path d="M26,22 A6.5,5 0 0,1 38,22" fill="none" stroke="#4b3a2e" stroke-width="2"/>');

    return (
      '<svg viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">' +
        '<circle cx="32" cy="32" r="29" class="medallion-bg" />' +
        '<circle cx="32" cy="32" r="25" fill="none" stroke="#c99c3c" stroke-width="1.4" stroke-dasharray="2 2.5" />' +
        '<circle cx="32" cy="23" r="11" fill="#d9aa3e" opacity="0.34" stroke="#c99c3c" stroke-width="1.2" />' +
        headgear +
        '<circle cx="32" cy="23.5" r="6" fill="#ecd5b0" stroke="#3c2a1e" stroke-width="1" />' +
        '<path d="M20,49 C20,36 25,33 32,33 C39,33 44,36 44,49 Z" fill="' + robe + '" stroke="#c99c3c" stroke-width="1.1" />' +
        emblem +
      '</svg>'
    );
  }

  /* ------------------------------------------------------------------------
     Build Full-Viewport DOM View Section Dynamically
     ------------------------------------------------------------------------ */
  function buildViewSection(id, shrine, spec, viewpointEntries, defaultKey) {
    const existing = document.getElementById('view-' + id);
    if (existing) return existing;

    const section = document.createElement('section');
    section.id = 'view-' + id;
    section.className = 'view view-durham';
    section.setAttribute('aria-label', '3D ' + shrine.name + ' Sanctuary');

    const vpButtons = viewpointEntries.map(function (entry) {
      const key = entry[0];
      const label = entry[1].label || key;
      const cls = key === defaultKey ? 'vp-btn active' : 'vp-btn';
      return '<button type="button" class="' + cls + '" data-vp="' + key + '">' + label + '</button>';
    }).join('');

    const saints = spec.saints || [];
    const saintStackHtml = saints.length ? (
      '<div class="saint-stack" aria-label="Saints of ' + shrine.name + '">' +
        saints.map(function (s, idx) {
          return (
            '<button type="button" class="saint-medallion" data-saint-idx="' + idx + '" title="' + s.name + '">' +
              buildSaintPortraitSvg(s) +
              '<span>' + s.shortName + '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>' +
      '<div class="saint-popover hidden" role="dialog" aria-live="polite">' +
        '<button type="button" class="card-close" data-action="saint-close" aria-label="Close saint panel">×</button>' +
        '<div class="saint-pop-era"></div>' +
        '<h2 class="saint-pop-name"></h2>' +
        '<p class="saint-pop-bio"></p>' +
        '<blockquote class="saint-pop-quote"></blockquote>' +
        '<div class="saint-pop-footer">' +
          '<span class="saint-pop-source"></span>' +
          '<button type="button" class="dock-btn" data-action="saint-next">Next Quote ↻</button>' +
        '</div>' +
      '</div>'
    ) : '';

    const toggleLabel = spec.toggleLabel || 'Roof Cutaway';
    const hasMonk = spec.monk !== false;

    section.innerHTML =
      '<div class="durham-canvas-host"></div>' +
      '<div class="durham-hud-layer">' +
        '<header class="mini-scroll">' +
          '<div class="mini-roller" aria-hidden="true"></div>' +
          '<div class="mini-parchment">' +
            '<a href="#map" class="mini-back">← Return to Map</a>' +
            '<h1 class="mini-title">' + shrine.name + '</h1>' +
            '<p class="mini-dedication">' + shrine.dedication + '</p>' +
          '</div>' +
          '<div class="mini-roller" aria-hidden="true"></div>' +
        '</header>' +
        saintStackHtml +
        (hasMonk ? (
          '<div class="monk-dpad hidden" aria-label="Monk Walking Controls">' +
            '<div class="monk-hint">WASD / Arrows to Walk · Drag to Look · Esc / M to Orbit</div>' +
            '<div class="dpad-grid">' +
              '<button type="button" data-move="forward" aria-label="Walk Forward">▲</button>' +
              '<div class="dpad-mid">' +
                '<button type="button" data-move="left" aria-label="Step Left">◀</button>' +
                '<button type="button" data-move="back" aria-label="Walk Backward">▼</button>' +
                '<button type="button" data-move="right" aria-label="Step Right">▶</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        ) : '') +
        '<div class="durham-bottom-bar collapsed">' +
          '<button type="button" class="durham-bar-toggle" aria-expanded="false" title="Hide or show cathedral controls">' +
            '<span class="durham-bar-toggle-label">Show Controls ▴</span>' +
          '</button>' +
          '<div class="durham-bar-body">' +
            '<div class="viewpoint-group" role="group" aria-label="Camera Viewpoints">' + vpButtons + '</div>' +
            '<div class="mode-group">' +
              '<button type="button" class="vp-btn" data-action="layer-toggle">' + toggleLabel + '</button>' +
              '<button type="button" class="vp-btn" data-action="ghost-walls">Ghost Walls</button>' +
              (hasMonk ? '<button type="button" class="vp-btn vp-btn-accent" data-action="monk-mode">Walk as Monk (M)</button>' : '') +
            '</div>' +
            '<div class="controls-legend">' +
              'Left-drag: 360° Orbit · Right-drag / Shift+Drag: Free Pan · Scroll: Zoom · WASD: Glide' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<footer class="scene-credits">' +
          '<span>Soli Deo Gloria · © <span class="dynamic-year">' + new Date().getFullYear() + '</span> Hilda Xiao · MIT License</span>' +
        '</footer>' +
      '</div>';

    document.body.appendChild(section);
    return section;
  }

  /* ------------------------------------------------------------------------
     Register a 3D Shrine Scene
     ------------------------------------------------------------------------ */
  function register(id, spec) {
    const viewpoints = spec.viewpoints || {
      aerial: { label: 'Full Aerial', theta: -0.65, phi: 0.16, radius: 220, target: [0, 8, 0] },
      west:   { label: 'West Front',  theta: -2.4,  phi: 1.14, radius: 175, target: [-36, 20, 0] }
    };
    const vpEntries = Object.entries(viewpoints);
    const defaultKey = spec.defaultViewpoint || (viewpoints.west ? 'west' : vpEntries[0][0]);
    const initialVp = viewpoints[defaultKey];

    let initialized = false;
    let active = false;
    let viewEl = null;
    let renderer = null;
    let scene = null;
    let camera = null;
    let hemiLight = null;
    let sunLight = null;
    let sunMesh = null;
    let moonMesh = null;
    let starField = null;
    let roofGroup = null;
    let candleLights = [];
    let currentPhase = 'day';

    /* Toggle state (default: roof visible & button cuts away; if toggleInitialVisible===false, button reconstructs) */
    const toggleStartsVisible = spec.toggleInitialVisible !== false;
    let toggleActive = false;

    /* Named architectural wall/roof shell registry for non-destructive scene transparency */
    const shellGroups = {};
    const shellTargets = {};
    let manualGhostAll = false;
    let activeViewpointKey = defaultKey;

    function getShellGroup(name) {
      if (!shellGroups[name]) {
        const g = new THREE.Group();
        g.name = 'shell-' + name;
        shellGroups[name] = { group: g, mats: [], currentOpacity: 1.0, isTransparent: false };
        shellTargets[name] = 1.0;
      }
      return shellGroups[name];
    }

    function cloneMatForShell(shellName, baseMat) {
      const sh = getShellGroup(shellName);
      if (!sh._matMap) sh._matMap = new Map();
      if (sh._matMap.has(baseMat)) return sh._matMap.get(baseMat);
      const cloned = baseMat.clone();
      sh._matMap.set(baseMat, cloned);
      sh.mats.push(cloned);
      return cloned;
    }

    function addShellMesh(shellName, mesh, parentOverride) {
      const sh = getShellGroup(shellName);
      mesh.traverse(function (child) {
        if (child.isMesh && child.material) {
          if (Array.isArray(child.material)) {
            child.material = child.material.map(function (m) { return cloneMatForShell(shellName, m); });
          } else {
            child.material = cloneMatForShell(shellName, child.material);
          }
        }
      });
      (parentOverride || sh.group).add(mesh);
      return mesh;
    }

    function addShellBox(shellName, w, h, d, x, y, z, baseMat, parentOverride) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cloneMatForShell(shellName, baseMat));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      (parentOverride || getShellGroup(shellName).group).add(m);
      return m;
    }

    function recomputeShellTargets() {
      const vp = viewpoints[activeViewpointKey];
      const ghostSpec = (!monkMode && vp && vp.ghost) ? vp.ghost : null;
      const ghostOpacity = (ghostSpec && typeof ghostSpec.opacity === 'number') ? ghostSpec.opacity : 0.14;

      Object.keys(shellGroups).forEach(function (name) {
        let target = 1.0;
        if (manualGhostAll && !monkMode) {
          target = 0.15;
        } else if (ghostSpec && Array.isArray(ghostSpec.shells) && ghostSpec.shells.indexOf(name) !== -1) {
          target = ghostOpacity;
        }
        shellTargets[name] = target;
      });

      /* Sync roof opacity/cutaway cleanly without modifying roof geometry */
      if (roofGroup) {
        const vpWantsRoofGhost = !!(ghostSpec && ghostSpec.roof);
        const shouldHideRoof = toggleStartsVisible
          ? (toggleActive || vpWantsRoofGhost)
          : !toggleActive;
        roofGroup.visible = !shouldHideRoof;
      }

      if (viewEl) {
        const ghostBtn = viewEl.querySelector('[data-action="ghost-walls"]');
        if (ghostBtn) {
          const anyGhosted = manualGhostAll || !!(ghostSpec && ghostSpec.shells && ghostSpec.shells.length);
          ghostBtn.classList.toggle('active', anyGhosted && !monkMode);
        }
      }
    }

    function stepShellOpacity() {
      Object.keys(shellGroups).forEach(function (name) {
        const sh = shellGroups[name];
        const target = shellTargets[name] !== undefined ? shellTargets[name] : 1.0;
        if (Math.abs(sh.currentOpacity - target) < 0.008) {
          sh.currentOpacity = target;
        } else {
          sh.currentOpacity += (target - sh.currentOpacity) * 0.16;
        }
        const wantTrans = sh.currentOpacity < 0.985;
        for (let i = 0; i < sh.mats.length; i++) {
          const m = sh.mats[i];
          m.opacity = sh.currentOpacity;
          if (m.transparent !== wantTrans) {
            m.transparent = wantTrans;
            m.depthWrite = !wantTrans;
            m.needsUpdate = true;
          }
        }
      });
    }

    /* Orbit state */
    const orbit = {
      theta: initialVp.theta, phi: initialVp.phi, radius: initialVp.radius, target: null,
      tTheta: initialVp.theta, tPhi: initialVp.phi, tRadius: initialVp.radius, tTarget: null
    };

    /* Monk mode state (camera-relative, never reversed) */
    const hasMonk = spec.monk !== false;
    const spawn = spec.monkSpawn || { x: -70, z: 0, yaw: 0, boundsX: [-120, 120], boundsZ: [-90, 90] };
    let monkMode = false;
    let monkGroup = null;
    let monkLanternLight = null;
    const monkPos = { x: spawn.x, z: spawn.z, yaw: spawn.yaw || 0 };
    const monkLook = { yaw: spawn.yaw || 0, pitch: 0.14 };
    const keys = { forward: false, back: false, left: false, right: false };

    let dragMode = null;
    let lastPX = 0, lastPY = 0;
    let activeSaintIdx = -1;
    let activeQuoteIdx = 0;

    function applyPhaseLighting(phase) {
      currentPhase = phase;
      if (!scene) return;
      const table = {
        dawn: {
          bg: 0xd9b89c, fog: 0xd9b89c, fogD: 0.0017,
          hSky: 0xffe2c2, hG: 0x4b423c, hI: 0.66,
          sCol: 0xffb36b, sI: 1.06, sPos: [155, 58, 95],
          sunV: true, moonV: false, starOp: 0.12
        },
        day: {
          bg: 0xcbdbe8, fog: 0xcbdbe8, fogD: 0.0013,
          hSky: 0xfff8eb, hG: 0x495b3e, hI: 0.78,
          sCol: 0xfff3d8, sI: 1.22, sPos: [100, 155, 76],
          sunV: true, moonV: false, starOp: 0
        },
        dusk: {
          bg: 0x2d2a42, fog: 0x2d2a42, fogD: 0.0020,
          hSky: 0xd4846a, hG: 0x241f2d, hI: 0.42,
          sCol: 0xff7b47, sI: 0.62, sPos: [-145, 42, -88],
          sunV: true, moonV: true, starOp: 0.45
        },
        night: {
          bg: 0x070b15, fog: 0x070b15, fogD: 0.0022,
          hSky: 0x2a3b64, hG: 0x10131c, hI: 0.24,
          sCol: 0x8ea9db, sI: 0.26, sPos: [-120, 125, -110],
          sunV: false, moonV: true, starOp: 0.92
        }
      };
      const cfg = table[phase] || table.day;
      scene.background = new THREE.Color(cfg.bg);
      scene.fog.color.setHex(cfg.fog);
      scene.fog.density = cfg.fogD;
      hemiLight.color.setHex(cfg.hSky);
      hemiLight.groundColor.setHex(cfg.hG);
      hemiLight.intensity = cfg.hI;
      sunLight.color.setHex(cfg.sCol);
      sunLight.intensity = cfg.sI;
      sunLight.position.set(cfg.sPos[0], cfg.sPos[1], cfg.sPos[2]);
      sunMesh.visible = cfg.sunV;
      sunMesh.position.set(cfg.sPos[0] * 1.4, Math.max(24, cfg.sPos[1] * 1.3), cfg.sPos[2] * 1.4);
      moonMesh.visible = cfg.moonV;
      starField.material.opacity = cfg.starOp;
      if (monkLanternLight) {
        monkLanternLight.intensity = phase === 'night' ? 3.2 : (phase === 'dusk' ? 2.2 : 0.8);
      }
    }

    function setViewpoint(key) {
      const vp = viewpoints[key];
      if (!vp || !viewEl) return;
      activeViewpointKey = key;
      if (monkMode) setMonkMode(false);
      orbit.tTheta = vp.theta;
      orbit.tPhi = vp.phi;
      orbit.tRadius = vp.radius;
      orbit.tTarget.set(vp.target[0], vp.target[1], vp.target[2]);
      viewEl.querySelectorAll('.vp-btn[data-vp]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-vp') === key);
      });
      recomputeShellTargets();
    }

    function setMonkMode(flag) {
      if (!hasMonk || !viewEl) return;
      monkMode = !!flag;
      const btn = viewEl.querySelector('[data-action="monk-mode"]');
      const dpad = viewEl.querySelector('.monk-dpad');
      if (btn) btn.classList.toggle('active', monkMode);
      if (dpad) dpad.classList.toggle('hidden', !monkMode);
      if (monkMode) {
        monkPos.x = spawn.x;
        monkPos.z = spawn.z;
        monkLook.yaw = spawn.yaw || 0;
        monkLook.pitch = 0.14;
      }
      recomputeShellTargets();
    }

    function resizeViewport() {
      if (!renderer || !camera) return;
      const w = global.innerWidth, h = global.innerHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, true);
    }

    function animate(nowMs) {
      global.requestAnimationFrame(animate);
      if (!active || !renderer || !scene || !camera) return;

      const t = nowMs * 0.001;
      stepShellOpacity();
      const phaseMult = currentPhase === 'night' ? 2.25 : (currentPhase === 'dusk' ? 1.25 : 0.28);
      for (let i = 0; i < candleLights.length; i++) {
        const c = candleLights[i];
        c.light.intensity = c.base * phaseMult * (0.88 + 0.16 * Math.sin(t * 5.2 + c.phase) + 0.08 * Math.sin(t * 11.4 + c.phase * 2));
      }

      if (monkMode && monkGroup) {
        const fwdX = Math.cos(monkLook.yaw), fwdZ = Math.sin(monkLook.yaw);
        const rightX = -fwdZ, rightZ = fwdX;
        let mx = 0, mz = 0;
        if (keys.forward) { mx += fwdX; mz += fwdZ; }
        if (keys.back)    { mx -= fwdX; mz -= fwdZ; }
        if (keys.right)   { mx += rightX; mz += rightZ; }
        if (keys.left)    { mx -= rightX; mz -= rightZ; }
        const len = Math.hypot(mx, mz);
        if (len > 0.01) {
          const speed = spawn.speed || 0.34;
          const bx = spawn.boundsX || [-120, 120];
          const bz = spawn.boundsZ || [-90, 90];
          monkPos.x = Math.max(bx[0], Math.min(bx[1], monkPos.x + (mx / len) * speed));
          monkPos.z = Math.max(bz[0], Math.min(bz[1], monkPos.z + (mz / len) * speed));
          monkPos.yaw = Math.atan2(mz, mx);
        }
        monkGroup.position.set(monkPos.x, 0.5, monkPos.z);
        monkGroup.rotation.y = -monkPos.yaw;

        const camDist = 6.2;
        const camH = 2.9 + monkLook.pitch * 3.4;
        camera.position.lerp(new THREE.Vector3(monkPos.x - fwdX * camDist, camH, monkPos.z - fwdZ * camDist), 0.16);
        camera.lookAt(monkPos.x + fwdX * 7, 2.2 - monkLook.pitch * 2.0, monkPos.z + fwdZ * 7);
      } else {
        const glide = orbit.radius * 0.012;
        const fX = -Math.sin(orbit.theta), fZ = -Math.cos(orbit.theta);
        const rX = Math.cos(orbit.theta), rZ = -Math.sin(orbit.theta);
        if (keys.forward) { orbit.tTarget.x += fX * glide; orbit.tTarget.z += fZ * glide; }
        if (keys.back)    { orbit.tTarget.x -= fX * glide; orbit.tTarget.z -= fZ * glide; }
        if (keys.right)   { orbit.tTarget.x += rX * glide; orbit.tTarget.z += rZ * glide; }
        if (keys.left)    { orbit.tTarget.x -= rX * glide; orbit.tTarget.z -= rZ * glide; }

        orbit.theta += (orbit.tTheta - orbit.theta) * 0.14;
        orbit.phi += (orbit.tPhi - orbit.phi) * 0.14;
        orbit.radius += (orbit.tRadius - orbit.radius) * 0.14;
        orbit.target.lerp(orbit.tTarget, 0.14);

        const sinPhi = Math.sin(orbit.phi);
        camera.position.set(
          orbit.target.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
          Math.max(1.5, orbit.target.y + orbit.radius * Math.cos(orbit.phi)),
          orbit.target.z + orbit.radius * sinPhi * Math.cos(orbit.theta)
        );
        camera.lookAt(orbit.target);
      }

      renderer.render(scene, camera);
    }

    function initOnce() {
      if (initialized || typeof THREE === 'undefined') return;
      const shrine = (P.DATA && P.DATA.getShrineById(id)) || {
        name: spec.title || id,
        dedication: spec.dedication || ''
      };
      viewEl = buildViewSection(id, shrine, spec, vpEntries, defaultKey);
      const hostEl = viewEl.querySelector('.durham-canvas-host');

      orbit.target = new THREE.Vector3(initialVp.target[0], initialVp.target[1], initialVp.target[2]);
      orbit.tTarget = orbit.target.clone();

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      hostEl.appendChild(renderer.domElement);

      camera = new THREE.PerspectiveCamera(46, global.innerWidth / global.innerHeight, 0.4, 980);
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0xcbdbe8, 0.0013);

      hemiLight = new THREE.HemisphereLight(0xfff8eb, 0x495b3e, 0.78);
      scene.add(hemiLight);

      sunLight = new THREE.DirectionalLight(0xfff3d8, 1.22);
      sunLight.position.set(100, 155, 76);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 20;
      sunLight.shadow.camera.far = 460;
      const sd = 155;
      sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
      sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
      scene.add(sunLight);

      /* 3D Sun, Moon & Stars */
      sunMesh = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffe69c }));
      sunMesh.position.set(180, 160, -140);
      scene.add(sunMesh);

      moonMesh = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 20), new THREE.MeshBasicMaterial({ color: 0xf4f0d8 }));
      moonMesh.position.set(-165, 145, -155);
      scene.add(moonMesh);

      const starPos = [];
      for (let i = 0; i < 600; i++) {
        const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.46, r = 360 + Math.random() * 45;
        starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) + 20, r * Math.sin(ph) * Math.sin(th));
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
      starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xf7edd0, size: 1.9, transparent: true, opacity: 0 }));
      scene.add(starField);

      const mat = makeDefaultPalette();
      if (!spec.customGround) {
        const ground = new THREE.Mesh(new THREE.CircleGeometry(360, 48), mat.grass);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        scene.add(ground);
      }

      const body = new THREE.Group();
      roofGroup = new THREE.Group();
      roofGroup.visible = toggleStartsVisible;
      body.add(roofGroup);
      scene.add(body);

      candleLights = [];
      const waxMat = new THREE.MeshBasicMaterial({ color: 0xf7efd8 });
      function addCandle(x, y, z, withLight, baseIntensity, height) {
        const h = height || 0.7;
        const taper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, h, 8), waxMat);
        taper.position.set(x, y - h / 2, z);
        body.add(taper);
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), mat.flame);
        flame.position.set(x, y + 0.08, z);
        body.add(flame);
        if (withLight) {
          const pl = new THREE.PointLight(0xffa93b, 0.6, 42, 1.45);
          pl.position.set(x, y + 1.0, z);
          body.add(pl);
          candleLights.push({ light: pl, base: baseIntensity || 2.4, phase: candleLights.length * 1.35 });
        }
      }

      /* Build Shrine-Specific Architecture */
      spec.build({
        scene: scene,
        body: body,
        roof: roofGroup,
        mat: mat,
        addBox: addBox,
        addShellBox: addShellBox,
        addShellMesh: addShellMesh,
        addCandle: addCandle,
        createGableRoof: createGableRoof,
        createLeanToRoof: createLeanToRoof,
        createRibArch: createRibArch,
        makeAshlarTexture: makeAshlarTexture,
        makeStainedGlassTexture: makeStainedGlassTexture,
        makeIncisedPierTexture: makeIncisedPierTexture,
        makeChequeredFloorTexture: makeChequeredFloorTexture,
        makeRubensTexture: makeRubensTexture,
        makeGospelsFolioTexture: makeGospelsFolioTexture
      });
      Object.keys(shellGroups).forEach(function (name) {
        body.add(shellGroups[name].group);
      });

      /* Walkable Monk Avatar */
      if (hasMonk) {
        monkGroup = new THREE.Group();
        const robeMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.92 });
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6caa3, roughness: 0.8 });
        const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, 1.48, 12), robeMat); mBody.position.y = 0.74;
        const mCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.42, 12), robeMat); mCowl.position.y = 1.32;
        const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), skinMat); mHead.position.y = 1.66;
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), mat.flame); lantern.position.set(0.42, 1.15, 0.35);
        monkLanternLight = new THREE.PointLight(0xffb44c, 1.8, 22, 1.4); monkLanternLight.position.set(0.5, 1.3, 0.35);
        monkGroup.add(mBody, mCowl, mHead, lantern, monkLanternLight);
        monkGroup.position.set(monkPos.x, 0.5, monkPos.z);
        scene.add(monkGroup);
      }

      /* Pointer & Keyboard Controls */
      const dom = renderer.domElement;
      dom.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
      dom.addEventListener('pointerdown', function (ev) {
        lastPX = ev.clientX; lastPY = ev.clientY;
        dom.setPointerCapture(ev.pointerId);
        if (monkMode) dragMode = 'monk';
        else if (ev.button === 2 || ev.shiftKey) dragMode = 'pan';
        else dragMode = 'orbit';
      });
      dom.addEventListener('pointermove', function (ev) {
        if (!dragMode) return;
        const dx = ev.clientX - lastPX, dy = ev.clientY - lastPY;
        lastPX = ev.clientX; lastPY = ev.clientY;
        if (dragMode === 'monk') {
          monkLook.yaw += dx * 0.0055;
          monkLook.pitch = Math.max(-0.35, Math.min(0.65, monkLook.pitch + dy * 0.0045));
        } else if (dragMode === 'orbit') {
          orbit.tTheta -= dx * 0.0065;
          orbit.tPhi = Math.max(0.04, Math.min(1.54, orbit.tPhi - dy * 0.0065));
        } else {
          const s = orbit.tRadius * 0.0016;
          const rx = Math.cos(orbit.tTheta), rz = -Math.sin(orbit.tTheta);
          const fx = -Math.sin(orbit.tTheta), fz = -Math.cos(orbit.tTheta);
          orbit.tTarget.x = Math.max(-320, Math.min(320, orbit.tTarget.x - dx * s * rx + dy * s * fx));
          orbit.tTarget.z = Math.max(-320, Math.min(320, orbit.tTarget.z - dx * s * rz + dy * s * fz));
        }
      });
      const stopDrag = function () { dragMode = null; };
      dom.addEventListener('pointerup', stopDrag);
      dom.addEventListener('pointercancel', stopDrag);

      dom.addEventListener('wheel', function (ev) {
        ev.preventDefault();
        if (monkMode) return;
        orbit.tRadius = Math.max(8, Math.min(440, orbit.tRadius * (ev.deltaY > 0 ? 1.1 : 0.91)));
      }, { passive: false });

      global.addEventListener('keydown', function (ev) {
        if (!active) return;
        const k = ev.key.toLowerCase();
        if (k === 'm' && hasMonk) { setMonkMode(!monkMode); return; }
        if (k === 'escape' && monkMode) { setMonkMode(false); return; }
        if (k === 'w' || ev.key === 'ArrowUp') keys.forward = true;
        if (k === 's' || ev.key === 'ArrowDown') keys.back = true;
        if (k === 'a' || ev.key === 'ArrowLeft') keys.left = true;
        if (k === 'd' || ev.key === 'ArrowRight') keys.right = true;
      });
      global.addEventListener('keyup', function (ev) {
        const k = ev.key.toLowerCase();
        if (k === 'w' || ev.key === 'ArrowUp') keys.forward = false;
        if (k === 's' || ev.key === 'ArrowDown') keys.back = false;
        if (k === 'a' || ev.key === 'ArrowLeft') keys.left = false;
        if (k === 'd' || ev.key === 'ArrowRight') keys.right = false;
      });

      global.addEventListener('resize', resizeViewport);

      /* Viewpoint & Mode Buttons */
      viewEl.querySelectorAll('.vp-btn[data-vp]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setViewpoint(btn.getAttribute('data-vp'));
        });
      });

      const layerBtn = viewEl.querySelector('[data-action="layer-toggle"]');
      if (layerBtn) {
        layerBtn.addEventListener('click', function () {
          toggleActive = !toggleActive;
          layerBtn.classList.toggle('active', toggleActive);
          recomputeShellTargets();
        });
      }

      const ghostBtn = viewEl.querySelector('[data-action="ghost-walls"]');
      if (ghostBtn) {
        ghostBtn.addEventListener('click', function () {
          manualGhostAll = !manualGhostAll;
          recomputeShellTargets();
        });
      }

      const monkBtn = viewEl.querySelector('[data-action="monk-mode"]');
      if (monkBtn) {
        monkBtn.addEventListener('click', function () { setMonkMode(!monkMode); });
      }

      /* Monk D-Pad */
      viewEl.querySelectorAll('.monk-dpad button[data-move]').forEach(function (btn) {
        const dir = btn.getAttribute('data-move');
        btn.addEventListener('pointerdown', function () { keys[dir] = true; });
        const stop = function () { keys[dir] = false; };
        btn.addEventListener('pointerup', stop);
        btn.addEventListener('pointerleave', stop);
        btn.addEventListener('pointercancel', stop);
      });

      /* Collapsible Bottom Bar */
      const bar = viewEl.querySelector('.durham-bottom-bar');
      const barToggle = viewEl.querySelector('.durham-bar-toggle');
      const barLabel = viewEl.querySelector('.durham-bar-toggle-label');
      if (bar && barToggle && barLabel) {
        barToggle.addEventListener('click', function () {
          const collapsed = bar.classList.toggle('collapsed');
          barToggle.setAttribute('aria-expanded', String(!collapsed));
          barLabel.textContent = collapsed ? 'Show Controls ▴' : 'Hide Controls ▾';
        });
      }

      /* Vertically Stacked Saint Medallions */
      const saints = spec.saints || [];
      const pop = viewEl.querySelector('.saint-popover');
      if (saints.length && pop) {
        function renderSaint(idx) {
          const s = saints[idx]; if (!s) return;
          activeSaintIdx = idx;
          const q = s.quotes[activeQuoteIdx % s.quotes.length];
          pop.querySelector('.saint-pop-era').textContent = s.era;
          pop.querySelector('.saint-pop-name').textContent = s.name;
          pop.querySelector('.saint-pop-bio').textContent = s.bio;
          pop.querySelector('.saint-pop-quote').textContent = '“' + q.text + '”';
          pop.querySelector('.saint-pop-source').textContent = q.source;
          pop.classList.remove('hidden');
        }
        viewEl.querySelectorAll('.saint-medallion[data-saint-idx]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const idx = Number(btn.getAttribute('data-saint-idx'));
            if (activeSaintIdx === idx && !pop.classList.contains('hidden')) {
              pop.classList.add('hidden'); return;
            }
            activeQuoteIdx = 0;
            renderSaint(idx);
          });
        });
        pop.querySelector('[data-action="saint-close"]').addEventListener('click', function () {
          pop.classList.add('hidden');
        });
        pop.querySelector('[data-action="saint-next"]').addEventListener('click', function () {
          if (activeSaintIdx >= 0) { activeQuoteIdx++; renderSaint(activeSaintIdx); }
        });
      }

      applyPhaseLighting(currentPhase);
      setViewpoint(defaultKey);
      initialized = true;
      animate(0);
    }

    const controller = {
      enter: function (phase) {
        currentPhase = phase || currentPhase;
        initOnce();
        active = true;
        if (viewEl) {
          viewEl.classList.add('active');
          const bar = viewEl.querySelector('.durham-bottom-bar');
          const barToggle = viewEl.querySelector('.durham-bar-toggle');
          const barLabel = viewEl.querySelector('.durham-bar-toggle-label');
          if (bar) bar.classList.add('collapsed');
          if (barToggle) barToggle.setAttribute('aria-expanded', 'false');
          if (barLabel) barLabel.textContent = 'Show Controls ▴';
        }
        applyPhaseLighting(currentPhase);
        global.requestAnimationFrame(resizeViewport);
      },
      leave: function () {
        active = false;
        setMonkMode(false);
        if (viewEl) viewEl.classList.remove('active');
      },
      setPhase: function (phase) {
        applyPhaseLighting(phase);
      }
    };

    P.SCENES[id] = controller;
    return controller;
  }

  P.SCENE_HOST = { register: register };
})(window);
