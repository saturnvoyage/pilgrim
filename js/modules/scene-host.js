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
     Procedural PBR Texture, Sobel Normal Maps, World-Space UVs, Ground
     Weathering, Candle Halation, Animated Water, Multi-Cluster Trees &
     4-Season Time-Lapse Engine (Zero External Assets, All 39 Sanctuaries)
     ------------------------------------------------------------------------ */
  let _sharedLeadMaps = null;
  let _sharedGrassMap = null;
  let _sharedWaterMaps = null;
  let _sharedCandleHaloTex = null;
  let _sharedFloorPoolTex = null;
  let _sharedParticleTex = null;
  let _sharedContactShadowTex = null;
  const _ashlarDetailCache = {};
  const _regionalDetailCache = {};
  let _sharedLeafCardTex = null;
  let _sharedCobbleTex = null;
  let _sharedTownWinTex = null;
  let _sharedTuftTex = null;

  /* 3x3 Sobel Heightfield -> Tangent-Space RGB Normal Map Baker */
  function heightCanvasToNormalTexture(heightCanvas, strength, repeatX, repeatY) {
    const w = heightCanvas.width, h = heightCanvas.height;
    const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = w; outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');
    const outImg = outCtx.createImageData(w, h);
    const dst = outImg.data;
    const s = strength || 2.2;

    function sample(x, y) {
      const xx = (x + w) % w, yy = (y + h) % h;
      return src[(yy * w + xx) * 4] / 255.0;
    }

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const tl = sample(x - 1, y - 1), tc = sample(x, y - 1), tr = sample(x + 1, y - 1);
        const ml = sample(x - 1, y),                           mr = sample(x + 1, y);
        const bl = sample(x - 1, y + 1), bc = sample(x, y + 1), br = sample(x + 1, y + 1);
        const dx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
        const dy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
        let nx = -dx * s, ny = -dy * s, nz = 1.0;
        const invLen = 1.0 / Math.hypot(nx, ny, nz);
        nx *= invLen; ny *= invLen; nz *= invLen;
        const idx = (y * w + x) * 4;
        dst[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
        dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        dst[idx + 3] = 255;
      }
    }
    outCtx.putImageData(outImg, 0, 0);
    const tex = new THREE.CanvasTexture(outCanvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 3, repeatY || 3);
    return tex;
  }

  /* Deterministic Value Noise Helper for Photo-Grade Multi-Octave Stone Grain */
  function hash2D(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function getSharedAshlarDetailMaps(repeatX, repeatY) {
    const key = (repeatX || 3) + 'x' + (repeatY || 3);
    if (_ashlarDetailCache[key]) return _ashlarDetailCache[key];

    const sz = 512;
    const bc = document.createElement('canvas'); bc.width = sz; bc.height = sz;
    const bg = bc.getContext('2d');
    const rc = document.createElement('canvas'); rc.width = sz; rc.height = sz;
    const rg = rc.getContext('2d');

    bg.fillStyle = '#c8c8c8'; bg.fillRect(0, 0, sz, sz);
    rg.fillStyle = '#d4d4d4'; rg.fillRect(0, 0, sz, sz);

    const rows = 10, rowH = sz / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH, off = (r % 2) * 56;
      for (let col = -1; col < 6; col++) {
        const x = col * 112 + off;
        const hShade = 172 + Math.floor(hash2D(r + 11, col + 23) * 48);
        bg.fillStyle = 'rgb(' + hShade + ',' + hShade + ',' + hShade + ')';
        bg.fillRect(x + 3, y + 3, 106, rowH - 6);

        /* Subtle dressed stone chamfer inside mortar edge */
        bg.strokeStyle = 'rgb(' + Math.max(90, hShade - 35) + ',' + Math.max(90, hShade - 35) + ',' + Math.max(90, hShade - 35) + ')';
        bg.lineWidth = 2.2;
        bg.strokeRect(x + 2, y + 2, 108, rowH - 4);

        const rShade = 192 + Math.floor(hash2D(r + 31, col + 7) * 38);
        rg.fillStyle = 'rgb(' + rShade + ',' + rShade + ',' + rShade + ')';
        rg.fillRect(x + 2, y + 2, 108, rowH - 4);

        /* Recessed mortar joint */
        bg.strokeStyle = '#282828'; bg.lineWidth = 3.6; bg.strokeRect(x, y, 112, rowH);
        rg.strokeStyle = '#f8f8f8'; rg.lineWidth = 3.6; rg.strokeRect(x, y, 112, rowH);
      }
    }
    /* Multi-scale tactile mineral pitting & tool marks */
    for (let i = 0; i < 3600; i++) {
      const px = (i * 197 + 13) % sz, py = (i * 313 + 29) % sz;
      const v = (i % 2 === 0) ? 132 : 234;
      bg.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.22)';
      bg.fillRect(px, py, (i % 3) + 1, (i % 2) + 1);
    }

    const normalTex = heightCanvasToNormalTexture(bc, 2.4, repeatX || 3, repeatY || 3);
    const roughTex = new THREE.CanvasTexture(rc);
    roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;
    roughTex.repeat.set(repeatX || 3, repeatY || 3);

    _ashlarDetailCache[key] = { normalMap: normalTex, roughnessMap: roughTex };
    return _ashlarDetailCache[key];
  }

  /* Regional Masonry Normal & Roughness Families: rubble | romanBrick | flint */
  function getRegionalDetailMaps(family, repeatX, repeatY) {
    const key = family + ':' + (repeatX || 3) + 'x' + (repeatY || 3);
    if (_regionalDetailCache[key]) return _regionalDetailCache[key];

    const sz = 512;
    const bc = document.createElement('canvas'); bc.width = sz; bc.height = sz;
    const bg = bc.getContext('2d');
    const rc = document.createElement('canvas'); rc.width = sz; rc.height = sz;
    const rg = rc.getContext('2d');
    bg.fillStyle = '#303030'; bg.fillRect(0, 0, sz, sz);
    rg.fillStyle = '#f2f2f2'; rg.fillRect(0, 0, sz, sz);

    if (family === 'romanBrick') {
      const rowH = 22;
      for (let r = 0; r < 24; r++) {
        const y = r * rowH, off = (r % 2) * 56;
        for (let col = -1; col < 6; col++) {
          const x = col * 112 + off;
          const h = 182 + Math.floor(hash2D(r + 5, col + 19) * 44);
          bg.fillStyle = 'rgb(' + h + ',' + h + ',' + h + ')';
          bg.fillRect(x + 3, y + 4, 105, rowH - 7);
          const rv = 185 + Math.floor(hash2D(r + 13, col + 7) * 35);
          rg.fillStyle = 'rgb(' + rv + ',' + rv + ',' + rv + ')';
          rg.fillRect(x + 3, y + 4, 105, rowH - 7);
        }
      }
    } else if (family === 'flint') {
      bg.fillStyle = '#525252'; bg.fillRect(0, 0, sz, sz);
      for (let y = 14; y < sz; y += 26) {
        for (let x = 14; x < sz; x += 28) {
          const jx = x + (y % 52 === 14 ? 0 : 12) + (hash2D(x, y) - 0.5) * 7;
          const jy = y + (hash2D(y, x) - 0.5) * 6;
          const rx = 9 + hash2D(x + 3, y) * 5;
          const ry = 7 + hash2D(x, y + 7) * 4;
          const grad = bg.createRadialGradient(jx - 2, jy - 2, 1, jx, jy, rx);
          grad.addColorStop(0, '#f2f2f2'); grad.addColorStop(0.7, '#b4b4b4'); grad.addColorStop(1, '#323232');
          bg.fillStyle = grad;
          bg.beginPath(); bg.ellipse(jx, jy, rx, ry, hash2D(x + 1, y + 2) * 3.1, 0, Math.PI * 2); bg.fill();
          rg.fillStyle = '#707070'; // Glossy fractured flint faces vs matte mortar
          rg.beginPath(); rg.ellipse(jx, jy, rx * 0.8, ry * 0.8, 0, 0, Math.PI * 2); rg.fill();
        }
      }
    } else {
      /* Irregular coursed fieldstone / granite rubble */
      let y = 0;
      for (let r = 0; r < 14 && y < sz; r++) {
        const rowH = 26 + Math.floor(hash2D(r, 9) * 20);
        let x = -18;
        for (let col = 0; col < 10 && x < sz + 20; col++) {
          const w = 44 + Math.floor(hash2D(r * 7 + col, 3) * 48);
          const h = 158 + Math.floor(hash2D(r + 2, col + 11) * 74);
          bg.fillStyle = 'rgb(' + h + ',' + h + ',' + h + ')';
          bg.beginPath();
          bg.roundRect ? bg.roundRect(x + 3, y + 3, w - 6, rowH - 6, 6) : bg.fillRect(x + 3, y + 3, w - 6, rowH - 6);
          bg.fill();
          const rv = 188 + Math.floor(hash2D(r + 17, col + 5) * 42);
          rg.fillStyle = 'rgb(' + rv + ',' + rv + ',' + rv + ')';
          rg.fillRect(x + 3, y + 3, w - 6, rowH - 6);
          x += w;
        }
        y += rowH;
      }
    }
    for (let i = 0; i < 2200; i++) {
      const px = (i * 199 + 7) % sz, py = (i * 307 + 19) % sz;
      bg.fillStyle = i % 2 === 0 ? 'rgba(245,245,245,0.18)' : 'rgba(25,25,25,0.20)';
      bg.fillRect(px, py, 2, 2);
    }

    const normalTex = heightCanvasToNormalTexture(bc, family === 'flint' ? 3.1 : 2.6, repeatX || 3, repeatY || 3);
    const roughTex = new THREE.CanvasTexture(rc);
    roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;
    roughTex.repeat.set(repeatX || 3, repeatY || 3);
    _regionalDetailCache[key] = { normalMap: normalTex, roughnessMap: roughTex };
    return _regionalDetailCache[key];
  }

  /* Alpha-Tested Painted Organic Leaf-Cluster Texture for Semi-Realistic Trees */
  function getSharedLeafCardTex() {
    if (_sharedLeafCardTex) return _sharedLeafCardTex;
    const sz = 256;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.clearRect(0, 0, sz, sz);
    /* Dark woody twig core */
    g.strokeStyle = '#3b2d20'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(128, 224); g.lineTo(128, 72);
    g.moveTo(128, 165); g.lineTo(74, 118);
    g.moveTo(128, 148); g.lineTo(182, 108);
    g.stroke();
    /* Layered painted leaf dabs (monochrome bright so material.color tints cleanly per season!) */
    for (let i = 0; i < 150; i++) {
      const a = hash2D(i, 1) * Math.PI * 2;
      const rad = Math.pow(hash2D(i, 2), 0.62) * 96;
      const lx = 128 + Math.cos(a) * rad;
      const ly = 118 + Math.sin(a) * rad * 0.88;
      const lr = 10 + hash2D(i, 3) * 14;
      const shade = 155 + Math.floor(hash2D(i, 4) * 95);
      g.fillStyle = 'rgb(' + shade + ',' + Math.min(255, shade + 10) + ',' + Math.max(120, shade - 10) + ')';
      g.beginPath();
      g.ellipse(lx, ly, lr, lr * 0.66, hash2D(i, 5) * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    _sharedLeafCardTex = new THREE.CanvasTexture(c);
    return _sharedLeafCardTex;
  }

  /* Procedural Cobblestone Paving Texture (Urban Precincts) */
  function getSharedCobbleTex() {
    if (_sharedCobbleTex) return _sharedCobbleTex;
    const sz = 256;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = '#53504b'; g.fillRect(0, 0, sz, sz);
    const bc = document.createElement('canvas'); bc.width = sz; bc.height = sz;
    const bg = bc.getContext('2d');
    bg.fillStyle = '#383838'; bg.fillRect(0, 0, sz, sz);
    for (let r = 0; r < 16; r++) {
      const y = r * 16, off = (r % 2) * 12;
      for (let col = -1; col < 12; col++) {
        const x = col * 24 + off;
        const v = 108 + Math.floor(hash2D(r, col) * 44);
        g.fillStyle = 'rgb(' + v + ',' + (v - 4) + ',' + (v - 10) + ')';
        g.fillRect(x + 2, y + 2, 20, 12);
        bg.fillStyle = 'rgb(' + (165 + (v % 55)) + ',' + (165 + (v % 55)) + ',' + (165 + (v % 55)) + ')';
        bg.fillRect(x + 2, y + 2, 20, 12);
      }
    }
    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(16, 12);
    const norm = heightCanvasToNormalTexture(bc, 1.9, 16, 12);
    _sharedCobbleTex = { map: map, normalMap: norm };
    return _sharedCobbleTex;
  }

  /* Warm Lit Medieval/Georgian Town House Facade Texture (Urban Backdrop) */
  function getSharedTownFacadeTex() {
    if (_sharedTownWinTex) return _sharedTownWinTex;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const em = document.createElement('canvas'); em.width = 256; em.height = 256;
    const eg = em.getContext('2d');
    g.fillStyle = '#cbbca3'; g.fillRect(0, 0, 256, 256);
    eg.fillStyle = '#000000'; eg.fillRect(0, 0, 256, 256);
    /* Dark timber beams */
    g.fillStyle = '#473628';
    for (let y = 0; y < 256; y += 84) g.fillRect(0, y, 256, 7);
    for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 6, 256);
    /* Mullioned town windows */
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 4; col++) {
        const wx = col * 64 + 18, wy = r * 84 + 22;
        g.fillStyle = '#3b3736'; g.fillRect(wx, wy, 28, 38);
        if ((r + col) % 2 === 0) {
          eg.fillStyle = '#ffbe5e'; eg.fillRect(wx + 3, wy + 3, 22, 32);
        }
      }
    }
    const map = new THREE.CanvasTexture(c);
    const emissiveMap = new THREE.CanvasTexture(em);
    _sharedTownWinTex = { map: map, emissiveMap: emissiveMap };
    return _sharedTownWinTex;
  }

  /* Alpha-Tested Grass / Wildflower Tuft Sprite Texture */
  function getSharedTuftTex() {
    if (_sharedTuftTex) return _sharedTuftTex;
    const sz = 128;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.clearRect(0, 0, sz, sz);
    for (let i = 0; i < 22; i++) {
      const bx = 22 + (i / 21) * 84;
      const lean = (hash2D(i, 11) - 0.5) * 34;
      const h = 42 + hash2D(i, 12) * 66;
      const v = 165 + Math.floor(hash2D(i, 13) * 85);
      g.strokeStyle = 'rgb(' + v + ',' + Math.min(255, v + 14) + ',' + Math.max(120, v - 14) + ')';
      g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(bx, 126); g.quadraticCurveTo(bx + lean * 0.5, 126 - h * 0.55, bx + lean, 126 - h); g.stroke();
    }
    _sharedTuftTex = new THREE.CanvasTexture(c);
    return _sharedTuftTex;
  }

  function makeAshlarTexture(baseHex, lineHex, repeatX, repeatY) {
    const sz = 512;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, sz, sz);

    const rows = 10, rowH = sz / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH, off = (r % 2) * 56;
      for (let col = -1; col < 6; col++) {
        const x = col * 112 + off;
        const frac = hash2D(r + 3, col + 17);
        const delta = (frac - 0.5) * 2.0;
        g.fillStyle = delta > 0
          ? 'rgba(255,248,232,' + (delta * 0.11).toFixed(3) + ')'
          : 'rgba(26,18,10,' + (-delta * 0.12).toFixed(3) + ')';
        g.fillRect(x, y, 112, rowH);

        /* Subtle mineral stratification band per stone block */
        if (frac > 0.35) {
          g.fillStyle = 'rgba(42,32,20,0.045)';
          g.fillRect(x + 4, y + rowH * (0.25 + frac * 0.4), 104, 4);
        }

        /* Crisp dressed top highlight & bottom mortar lip shadow */
        g.fillStyle = 'rgba(255,250,238,0.08)';
        g.fillRect(x + 2, y + 2, 108, 3);
        g.fillStyle = 'rgba(20,14,8,0.09)';
        g.fillRect(x + 2, y + rowH - 4, 108, 2.5);

        g.strokeStyle = lineHex || 'rgba(72,56,36,0.32)';
        g.lineWidth = 2.0;
        g.strokeRect(x, y, 112, rowH);
      }
    }

    /* Multi-octave mineral grain, lichen flecks & rain-wash weathering streaks */
    for (let i = 0; i < 3400; i++) {
      const px = (i * 223 + 17) % sz;
      const py = (i * 359 + 41) % sz;
      if (i % 19 === 0) {
        g.fillStyle = 'rgba(84,96,62,0.065)'; // Subtle golden-olive stone lichen fleck
        g.fillRect(px, py, 3, 2);
      } else {
        g.fillStyle = i % 3 === 0 ? 'rgba(255,250,238,0.065)' : 'rgba(30,20,12,0.065)';
        g.fillRect(px, py, 2, 2);
      }
    }
    for (let s = 0; s < 16; s++) {
      const sx = (s * 37 + 11) % sz;
      const grad = g.createLinearGradient(0, 0, 0, sz);
      grad.addColorStop(0, 'rgba(30,24,18,0.085)');
      grad.addColorStop(0.5, 'rgba(30,24,18,0.015)');
      grad.addColorStop(1, 'rgba(38,48,26,0.055)');
      g.fillStyle = grad;
      g.fillRect(sx, 0, 14 + (s % 4) * 5, sz);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 3, repeatY || 3);
    const detail = getSharedAshlarDetailMaps(repeatX || 3, repeatY || 3);
    tex.userData = { isAshlar: true, normalMap: detail.normalMap, roughnessMap: detail.roughnessMap };
    return tex;
  }

  function getSharedLeadMaps() {
    if (_sharedLeadMaps) return _sharedLeadMaps;
    const sz = 256;
    const bc = document.createElement('canvas'); bc.width = sz; bc.height = sz;
    const bg = bc.getContext('2d');
    const rc = document.createElement('canvas'); rc.width = sz; rc.height = sz;
    const rg = rc.getContext('2d');

    bg.fillStyle = '#808080'; bg.fillRect(0, 0, sz, sz);
    rg.fillStyle = '#a8a8a8'; rg.fillRect(0, 0, sz, sz);

    /* Standing-seam medieval sheet-lead ribs */
    for (let x = 0; x < sz; x += 24) {
      bg.fillStyle = '#f2f2f2'; bg.fillRect(x, 0, 3, sz);
      bg.fillStyle = '#3c3c3c'; bg.fillRect(x + 3, 0, 2, sz);
      rg.fillStyle = '#848484'; rg.fillRect(x, 0, 4, sz);
    }
    for (let y = 0; y < sz; y += 64) {
      bg.fillStyle = '#525252'; bg.fillRect(0, y, sz, 2);
    }
    for (let i = 0; i < 650; i++) {
      const px = (i * 73) % sz, py = (i * 139) % sz;
      rg.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(55,55,55,0.14)';
      rg.fillRect(px, py, 6, 4);
    }

    const normal = heightCanvasToNormalTexture(bc, 2.0, 6, 4);
    const rough = new THREE.CanvasTexture(rc);
    rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(6, 4);
    _sharedLeadMaps = { normalMap: normal, roughnessMap: rough };
    return _sharedLeadMaps;
  }

  function getSharedGrassMap() {
    if (_sharedGrassMap) return _sharedGrassMap;
    const sz = 256;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 2400; i++) {
      const x = (i * 97 + 11) % sz, y = (i * 151 + 29) % sz;
      g.fillStyle = i % 3 === 0 ? 'rgba(225,240,195,0.20)' : 'rgba(54,74,40,0.18)';
      g.fillRect(x, y, 4 + (i % 5), 4 + ((i * 3) % 5));
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(16, 16);
    _sharedGrassMap = tex;
    return tex;
  }

  function getSharedWaterMaps() {
    if (_sharedWaterMaps) return _sharedWaterMaps;
    const sz = 256;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, sz, sz);
    for (let y = 0; y < sz; y += 8) {
      g.strokeStyle = y % 16 === 0 ? 'rgba(235,235,235,0.52)' : 'rgba(48,48,48,0.48)';
      g.lineWidth = 2.6;
      g.beginPath();
      for (let x = 0; x <= sz; x += 12) {
        const dy = Math.sin((x / sz) * Math.PI * 4 + y * 0.25) * 3.4 + Math.cos((x / sz) * Math.PI * 8 - y * 0.12) * 1.4;
        if (x === 0) g.moveTo(x, y + dy);
        else g.lineTo(x, y + dy);
      }
      g.stroke();
    }
    const normal = heightCanvasToNormalTexture(c, 1.4, 14, 14);
    _sharedWaterMaps = { normalMap: normal };
    return _sharedWaterMaps;
  }

  /* Upgrade #5: Soft Additive Candle Halation Glow Texture */
  function getSharedCandleHaloTex() {
    if (_sharedCandleHaloTex) return _sharedCandleHaloTex;
    const sz = 128;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(255, 246, 200, 0.95)');
    grad.addColorStop(0.22, 'rgba(255, 198, 86, 0.65)');
    grad.addColorStop(0.55, 'rgba(235, 132, 34, 0.22)');
    grad.addColorStop(1.0, 'rgba(200, 90, 15, 0.0)');
    g.fillStyle = grad; g.fillRect(0, 0, sz, sz);
    _sharedCandleHaloTex = new THREE.CanvasTexture(c);
    return _sharedCandleHaloTex;
  }

  /* Upgrade #5: Soft Jewel-Toned Stained-Glass Floor Light Pool Texture */
  function getSharedFloorPoolTex() {
    if (_sharedFloorPoolTex) return _sharedFloorPoolTex;
    const sz = 128;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0.0, 'rgba(248, 202, 92, 0.85)');
    grad.addColorStop(0.36, 'rgba(216, 84, 72, 0.55)');
    grad.addColorStop(0.66, 'rgba(64, 128, 212, 0.35)');
    grad.addColorStop(1.0, 'rgba(40, 80, 140, 0.0)');
    g.fillStyle = grad; g.fillRect(0, 0, sz, sz);
    _sharedFloorPoolTex = new THREE.CanvasTexture(c);
    return _sharedFloorPoolTex;
  }

  /* Upgrade #2: Soft Radial Ground-Contact AO Shadow Texture */
  function getSharedContactShadowTex() {
    if (_sharedContactShadowTex) return _sharedContactShadowTex;
    const sz = 128;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 16, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(18, 22, 16, 0.42)');
    grad.addColorStop(0.58, 'rgba(18, 22, 16, 0.22)');
    grad.addColorStop(1.0, 'rgba(18, 22, 16, 0.0)');
    g.fillStyle = grad; g.fillRect(0, 0, sz, sz);
    _sharedContactShadowTex = new THREE.CanvasTexture(c);
    return _sharedContactShadowTex;
  }

  /* Soft Circular Particle Sprite for 4-Season Drift (Petals, Pollen, Leaves, Snow) */
  function getSharedParticleTex() {
    if (_sharedParticleTex) return _sharedParticleTex;
    const sz = 64;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    g.fillStyle = grad; g.fillRect(0, 0, sz, sz);
    _sharedParticleTex = new THREE.CanvasTexture(c);
    return _sharedParticleTex;
  }

  /* Upgrade #1: World-Space Box UV Rescaler (Eliminates Stretched Masonry on All Boxes!) */
  function applyWorldBoxUVs(mesh, mapTex) {
    if (!mesh || !mesh.geometry || mesh.geometry.type !== 'BoxGeometry') return;
    if (mesh.geometry.userData && mesh.geometry.userData._worldUVs) return;
    if (!mapTex || mapTex.wrapS !== THREE.RepeatWrapping) return;
    const p = mesh.geometry.parameters;
    if (!p || !p.width || !p.height || !p.depth) return;
    const uv = mesh.geometry.attributes.uv;
    if (!uv || uv.count !== 24) return;
    const tileMeters = 13.5;
    const rx = (mapTex.repeat && mapTex.repeat.x) ? mapTex.repeat.x : 1;
    const ry = (mapTex.repeat && mapTex.repeat.y) ? mapTex.repeat.y : 1;
    const faceDims = [
      [p.depth, p.height], [p.depth, p.height],
      [p.width, p.depth],  [p.width, p.depth],
      [p.width, p.height], [p.width, p.height]
    ];
    for (let f = 0; f < 6; f++) {
      const su = faceDims[f][0] / (tileMeters * rx);
      const sv = faceDims[f][1] / (tileMeters * ry);
      for (let v = 0; v < 4; v++) {
        const idx = f * 4 + v;
        uv.setXY(idx, uv.getX(idx) * su, uv.getY(idx) * sv);
      }
    }
    uv.needsUpdate = true;
    mesh.geometry.userData = mesh.geometry.userData || {};
    mesh.geometry.userData._worldUVs = true;
  }

  /* Upgrade #2 + Winter Snow: Safe Three.js r128 Shader Hook (Ground Damp + Upward Snow Dusting) */
  function injectArchitecturalShader(material, sharedUniforms, allowDamp, allowSnow) {
    if (!material || !sharedUniforms || material.userData._pilgrimShader) return;
    material.userData._pilgrimShader = true;
    material.customProgramCacheKey = function () {
      return 'pilgrim-pbr-' + (allowDamp ? 'd' : '0') + (allowSnow ? 's' : '0');
    };
    material.onBeforeCompile = function (shader) {
      shader.uniforms.uSnowAmount = sharedUniforms.uSnowAmount;
      shader.uniforms.uSeasonTint = sharedUniforms.uSeasonTint;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', [
          '#include <common>',
          'varying vec3 vPilgrimWorldPos;',
          'varying vec3 vPilgrimWorldNorm;'
        ].join('\n'))
        .replace('#include <begin_vertex>', [
          '#include <begin_vertex>',
          'vec4 pWp = modelMatrix * vec4( transformed, 1.0 );',
          'vPilgrimWorldPos = pWp.xyz;',
          'vPilgrimWorldNorm = normalize( mat3( modelMatrix ) * objectNormal );'
        ].join('\n'));
      const fragSnippet = [
        '#include <map_fragment>',
        'float pMacro1 = sin(vPilgrimWorldPos.x * 0.14 + cos(vPilgrimWorldPos.z * 0.12)) * cos(vPilgrimWorldPos.y * 0.18 + sin(vPilgrimWorldPos.x * 0.08));',
        'float pMacro2 = sin(vPilgrimWorldPos.x * 0.47 - vPilgrimWorldPos.z * 0.41 + vPilgrimWorldPos.y * 0.33);',
        'float pStreak = sin(vPilgrimWorldPos.x * 0.85 + vPilgrimWorldPos.z * 0.85) * 0.5 + 0.5;',
        'float pWeather = 1.0 + pMacro1 * 0.085 + pMacro2 * 0.038 - pStreak * 0.045;',
        'diffuseColor.rgb *= uSeasonTint * pWeather;'
      ];
      if (allowDamp) {
        fragSnippet.push(
          'float pDamp = (1.0 - smoothstep(0.0, 2.9, vPilgrimWorldPos.y)) * step(-0.6, vPilgrimWorldPos.y);',
          'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.66, 0.71, 0.60), pDamp * 0.46);'
        );
      }
      if (allowSnow) {
        fragSnippet.push(
          'float pSnow = smoothstep(0.40, 0.82, vPilgrimWorldNorm.y) * smoothstep(-1.0, 1.2, vPilgrimWorldPos.y) * uSnowAmount;',
          'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 0.99), pSnow * 0.86);'
        );
      }
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', [
          '#include <common>',
          'uniform float uSnowAmount;',
          'uniform vec3 uSeasonTint;',
          'varying vec3 vPilgrimWorldPos;',
          'varying vec3 vPilgrimWorldNorm;'
        ].join('\n'))
        .replace('#include <map_fragment>', fragSnippet.join('\n'));
    };
    material.needsUpdate = true;
  }

  /* Procedural 3-Stop Atmospheric Sky Dome (ShaderMaterial — crisp horizon haze + sun glow) */
  function createAtmosphericSkyDome() {
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTopColor:     { value: new THREE.Color(0x5b89be) },
        uMidColor:     { value: new THREE.Color(0xaec8df) },
        uHorizonColor: { value: new THREE.Color(0xe6dfd0) },
        uSunDir:       { value: new THREE.Vector3(0.5, 0.7, 0.4).normalize() },
        uSunGlowColor: { value: new THREE.Color(0xfff1cf) },
        uSunGlowAmt:   { value: 0.42 },
        uCloudColor:   { value: new THREE.Color(0xf7f4ec) },
        uCloudAmt:     { value: 0.36 },
        uTime:         { value: 0.0 }
      },
      vertexShader: [
        'varying vec3 vDir;',
        'void main() {',
        '  vDir = normalize(position);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uTopColor;',
        'uniform vec3 uMidColor;',
        'uniform vec3 uHorizonColor;',
        'uniform vec3 uSunDir;',
        'uniform vec3 uSunGlowColor;',
        'uniform float uSunGlowAmt;',
        'uniform vec3 uCloudColor;',
        'uniform float uCloudAmt;',
        'uniform float uTime;',
        'varying vec3 vDir;',
        'float cHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float cNoise(vec2 p) {',
        '  vec2 i = floor(p), f = fract(p);',
        '  f = f * f * (3.0 - 2.0 * f);',
        '  return mix(mix(cHash(i), cHash(i + vec2(1.0, 0.0)), f.x), mix(cHash(i + vec2(0.0, 1.0)), cHash(i + vec2(1.0, 1.0)), f.x), f.y);',
        '}',
        'void main() {',
        '  vec3 d = normalize(vDir);',
        '  float h = clamp(d.y, 0.0, 1.0);',
        '  vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));',
        '  col = mix(col, uTopColor, smoothstep(0.20, 0.85, h));',
        '  float sunDot = max(dot(d, normalize(uSunDir)), 0.0);',
        '  float glow = pow(sunDot, 10.0) * 0.45 + pow(sunDot, 96.0) * 0.75;',
        '  col += uSunGlowColor * glow * uSunGlowAmt;',
        '  if (d.y > 0.04 && uCloudAmt > 0.01) {',
        '    vec2 cuv = (d.xz / (d.y + 0.22)) * 1.45 + vec2(uTime * 0.014, uTime * 0.006);',
        '    float n = cNoise(cuv) * 0.55 + cNoise(cuv * 2.15 + 4.2) * 0.30 + cNoise(cuv * 4.5 - 1.7) * 0.15;',
        '    float mask = smoothstep(0.49, 0.78, n) * smoothstep(0.04, 0.22, d.y) * smoothstep(0.95, 0.42, d.y);',
        '    vec3 clCol = mix(uCloudColor, uSunGlowColor, pow(sunDot, 4.0) * 0.38);',
        '    col = mix(col, clCol, mask * uCloudAmt);',
        '  }',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(520, 24, 16), skyMat);
    mesh.frustumCulled = false;
    return { mesh: mesh, material: skyMat };
  }

  /* Cached Phase-Synced PMREM Environment Generator (IBL for lead, gold, marble, water) */
  function createEnvMapManager(renderer) {
    let pmrem = null;
    const cache = {};
    try {
      if (THREE.PMREMGenerator) pmrem = new THREE.PMREMGenerator(renderer);
    } catch (e) { pmrem = null; }

    return function getEnv(phase, cfg) {
      if (!pmrem) return null;
      if (cache[phase]) return cache[phase];
      try {
        const envScene = new THREE.Scene();
        const dome = createAtmosphericSkyDome();
        dome.material.uniforms.uTopColor.value.setHex(cfg.skyTop);
        dome.material.uniforms.uMidColor.value.setHex(cfg.skyMid);
        dome.material.uniforms.uHorizonColor.value.setHex(cfg.skyHor);
        dome.material.uniforms.uSunDir.value.set(cfg.sPos[0], cfg.sPos[1], cfg.sPos[2]).normalize();
        dome.material.uniforms.uSunGlowColor.value.setHex(cfg.sunGlow);
        dome.material.uniforms.uSunGlowAmt.value = cfg.sunGlowAmt;
        envScene.add(dome.mesh);
        const gDisc = new THREE.Mesh(
          new THREE.SphereGeometry(480, 12, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
          new THREE.MeshBasicMaterial({ color: cfg.hG, side: THREE.BackSide })
        );
        envScene.add(gDisc);
        const rt = pmrem.fromScene(envScene, 0.04);
        cache[phase] = rt.texture;
        dome.mesh.geometry.dispose(); dome.material.dispose();
        gDisc.geometry.dispose(); gDisc.material.dispose();
        return cache[phase];
      } catch (e) {
        return null;
      }
    };
  }

  /* Context-Aware British Setting Archetypes for All 39 3D Sanctuaries */
  const SHRINE_ARCHETYPES = {
    lindisfarne: 'coastal', iona: 'coastal', standrews: 'coastal', whitby: 'coastal', bardsey: 'coastal',
    york: 'urban', stpauls: 'urban', westminster: 'urban', stgiles: 'urban', oxford: 'urban',
    canterbury: 'urban', newcastle: 'urban', glasgow: 'urban', stmachar: 'urban', beverley: 'urban', shrewsbury: 'urban',
    glastonbury: 'rural', 'walsingham-anglican': 'rural', stdavids: 'rural', hexham: 'rural',
    burystedmunds: 'rural', holywell: 'rural', durham: 'rural', aylesford: 'rural',
    salisbury: 'close', wells: 'close', winchester: 'close', lincoln: 'close', ely: 'close',
    exeter: 'close', chichester: 'close', peterborough: 'close', worcester: 'close',
    gloucester: 'close', ripon: 'close', stalbans: 'close', downpatrick: 'close',
    truro: 'close', carlisle: 'close', kingscollege: 'close'
  };

  const SHRINE_STONE_FAMILY = {
    stalbans: 'romanBrick',
    'walsingham-anglican': 'flint', burystedmunds: 'flint',
    iona: 'rubble', bardsey: 'rubble', glastonbury: 'rubble', lindisfarne: 'rubble',
    whitby: 'rubble', standrews: 'rubble', glasgow: 'rubble', stmachar: 'rubble', hexham: 'rubble'
  };

  /* Painted Alpha-Tested Branch-Card Organic Tree (Replaces Faceted Polygon Blobs) */
  function createBranchCardTree(x, z, scale, trunkMat, leafCardMat, blossomCardMat) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const s = scale || 1.0;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.50 * s, 4.4 * s, 7), trunkMat);
    trunk.position.y = 2.2 * s; trunk.castShadow = true; g.add(trunk);

    const cardGeo = new THREE.PlaneGeometry(5.6 * s, 5.4 * s);
    const layers = [
      [0, 5.6, 0, 0.0, 1.0],
      [0, 5.6, 0, Math.PI / 3, 1.0],
      [0, 5.6, 0, (2 * Math.PI) / 3, 1.0],
      [0, 7.6, 0, Math.PI / 6, 0.78],
      [0, 7.6, 0, (4 * Math.PI) / 6, 0.78]
    ];
    layers.forEach(function (l, idx) {
      const mUse = (idx >= 3 && blossomCardMat) ? blossomCardMat : leafCardMat;
      const card = new THREE.Mesh(cardGeo, mUse);
      card.position.set(l[0] * s, l[1] * s, l[2] * s);
      card.rotation.y = l[3];
      card.scale.set(l[4], l[4], 1);
      card.castShadow = true;
      g.add(card);
    });
    return g;
  }

  /* Wrought-Iron Cathedral Close / Urban Path Lantern (Brightens at Vespers & Compline) */
  function createPathLantern(x, z, ironMat, glassMat, haloTex, lanternsOut) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 3.6, 6), ironMat);
    post.position.y = 1.8; post.castShadow = true; g.add(post);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.42), glassMat);
    head.position.y = 3.85; g.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.34, 0.28, 4), ironMat);
    cap.position.y = 4.26; cap.rotation.y = Math.PI / 4; g.add(cap);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTex, transparent: true, opacity: 0.15,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    halo.position.y = 3.88; halo.scale.set(2.8, 2.8, 1); g.add(halo);
    if (lanternsOut) lanternsOut.push(halo);
    return g;
  }

  /* Undulating Horizon Hills Ring (Eliminates Flat Tabletop Horizon Edge) */
  function createHorizonHillsRing(cx, cz, innerR, grassMat, hillsOut) {
    const segR = 64, segRad = 6;
    const outerR = 395;
    const geo = new THREE.RingGeometry(innerR, outerR, segR, segRad);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vz = pos.getZ(i);
      const dist = Math.hypot(vx, vz);
      const t = Math.max(0, (dist - innerR) / (outerR - innerR));
      const ang = Math.atan2(vz, vx);
      const undul = (Math.sin(ang * 5 + 0.7) * 0.5 + Math.cos(ang * 9 - 1.2) * 0.3 + Math.sin(dist * 0.03) * 0.2);
      const y = Math.pow(t, 1.35) * (16 + undul * 11) - 0.15;
      pos.setY(i, Math.max(-0.2, y));
    }
    geo.computeVertexNormals();
    const hMat = grassMat.clone();
    hMat.color.multiplyScalar(0.86);
    const mesh = new THREE.Mesh(geo, hMat);
    mesh.position.set(cx, 0, cz);
    mesh.receiveShadow = true;
    if (hillsOut) hillsOut.push(hMat);
    return mesh;
  }

  /* Circling Flock of Rooks / Coastal Seabirds around the Main Spire / Tower */
  function createCirclingBirds(rootScene, cx, cz, heightY, isCoastal) {
    const count = 12;
    const birdCol = isCoastal ? 0xf2f0e8 : 0x22201e;
    const birdMat = new THREE.MeshBasicMaterial({ color: birdCol, side: THREE.DoubleSide });
    const shape = new THREE.Shape();
    shape.moveTo(-0.75, 0.12); shape.lineTo(-0.12, -0.05); shape.lineTo(0, 0.18);
    shape.lineTo(0.12, -0.05); shape.lineTo(0.75, 0.12); shape.lineTo(0.15, -0.18);
    shape.lineTo(0, -0.04); shape.lineTo(-0.15, -0.18); shape.closePath();
    const birdGeo = new THREE.ShapeGeometry(shape);
    birdGeo.rotateX(-Math.PI / 2);

    const birds = [];
    const group = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(birdGeo, birdMat);
      group.add(m);
      birds.push({
        mesh: m,
        ang: (i / count) * Math.PI * 2,
        rad: 26 + (i % 4) * 9,
        yBase: heightY + (i % 3) * 5.5,
        spd: 0.16 + (i % 3) * 0.045,
        phase: i * 1.4
      });
    }
    rootScene.add(group);
    return { cx: cx, cz: cz, birds: birds };
  }

  /* Context-Aware Semi-Realistic Surroundings Populator (All 39 Sanctuaries!) */
  function enhancePrecinctAndAtmosphere(rootScene, bodyGroup, customGround, seasonCtx, shrineId) {
    const archetype = SHRINE_ARCHETYPES[shrineId] || 'close';
    const leafTex = getSharedLeafCardTex();
    const haloTex = getSharedCandleHaloTex();

    /* 1. Soften existing DodecahedronGeometry tree blobs with painted branch-card canopies */
    const existingBlobs = [];
    rootScene.traverse(function (obj) {
      if (obj.isMesh && obj.geometry && obj.geometry.type === 'DodecahedronGeometry') {
        existingBlobs.push(obj);
      }
    });
    const cardGeoShared = new THREE.PlaneGeometry(1, 1);
    existingBlobs.forEach(function (blob) {
      if (!blob.parent || blob.userData._clustered) return;
      blob.userData._clustered = true;
      const r = (blob.geometry.parameters && blob.geometry.parameters.radius) ? blob.geometry.parameters.radius : 3.2;
      const cMat = new THREE.MeshStandardMaterial({
        map: leafTex, color: blob.material ? blob.material.color.clone() : new THREE.Color(0x355330),
        alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.88
      });
      if (seasonCtx && seasonCtx.foliageMats) {
        seasonCtx.foliageMats.push({ mat: cMat, baseColor: cMat.color.clone(), isBlossom: false });
      }
      blob.visible = false; // Replace blocky polygon blob cleanly with layered painted cards!
      [0, Math.PI / 3, (2 * Math.PI) / 3].forEach(function (ang) {
        const card = new THREE.Mesh(cardGeoShared, cMat);
        card.position.copy(blob.position);
        card.rotation.y = ang;
        card.scale.set(r * 2.5, r * 2.4, 1);
        card.castShadow = true;
        card.userData._clustered = true;
        blob.parent.add(card);
      });
    });

    if (!bodyGroup) return;
    const box = new THREE.Box3().setFromObject(bodyGroup);
    if (box.isEmpty()) return;
    const cx = (box.min.x + box.max.x) * 0.5;
    const cz = (box.min.z + box.max.z) * 0.5;
    const spanX = Math.max(24, box.max.x - box.min.x);
    const spanZ = Math.max(18, box.max.z - box.min.z);
    const maxY  = Math.max(26, box.max.y);

    /* 2. Circling Rooks / Coastal Seabirds around the Main Spire / Tower */
    if (seasonCtx) {
      seasonCtx.birdFlock = createCirclingBirds(rootScene, cx, cz, Math.min(82, maxY + 12), archetype === 'coastal');
    }

    /* 3. Ground-Contact Shadow Skirt anchoring the cathedral into the earth */
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(spanX * 1.24, spanZ * 1.30),
      new THREE.MeshBasicMaterial({
        map: getSharedContactShadowTex(), transparent: true, depthWrite: false, opacity: 0.72
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(cx, 0.05, cz);
    rootScene.add(shadowPlane);

    /* 4. Interior Stained-Glass Floor Light Pools */
    const poolTex = getSharedFloorPoolTex();
    const poolCount = Math.min(5, Math.max(2, Math.floor(spanX / 26)));
    for (let i = 0; i < poolCount; i++) {
      const px = box.min.x + spanX * (0.22 + (0.56 * i) / Math.max(1, poolCount - 1));
      const poolMat = new THREE.MeshBasicMaterial({
        map: poolTex, transparent: true, opacity: 0.22,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(11, 7.5), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(px, 0.68, (i % 2 === 0 ? -1.4 : 1.4));
      bodyGroup.add(pool);
      if (seasonCtx && seasonCtx.floorPools) seasonCtx.floorPools.push(poolMat);
    }

    /* 5. Archetype-Specific Semi-Realistic Surroundings */
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.5, metalness: 0.72 });
    const lanternGlassMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8, emissive: 0xffae3d, emissiveIntensity: 0.55, roughness: 0.2
    });
    if (seasonCtx && seasonCtx.lanternGlassMats) seasonCtx.lanternGlassMats.push(lanternGlassMat);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.94 });
    const leafCardMat = new THREE.MeshStandardMaterial({
      map: leafTex, color: 0x365430, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.88
    });
    const blossomCardMat = new THREE.MeshStandardMaterial({
      map: leafTex, color: 0x43683b, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.86
    });
    if (seasonCtx && seasonCtx.foliageMats) {
      seasonCtx.foliageMats.push({ mat: leafCardMat, baseColor: leafCardMat.color.clone(), isBlossom: false });
      seasonCtx.foliageMats.push({ mat: blossomCardMat, baseColor: blossomCardMat.color.clone(), isBlossom: true });
    }

    const rx = spanX * 0.5 + 24;
    const rz = spanZ * 0.5 + 22;

    if (archetype === 'coastal') {
      /* Coastal Headland: Shoreline boulders, animated surf-foam ring & windswept coastal grass tufts */
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x56544e, roughness: 0.95 });
      const bCount = 26;
      const bInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(2.8, 0), rockMat, bCount);
      const dummy = new THREE.Object3D();
      const coastR = Math.max(rx, rz) + 28;
      for (let i = 0; i < bCount; i++) {
        const a = (i / bCount) * Math.PI * 2 + hash2D(i, 4) * 0.22;
        const rr = coastR + (i % 3) * 9;
        dummy.position.set(cx + Math.cos(a) * rr, -1.2, cz + Math.sin(a) * rr);
        dummy.scale.set(0.8 + hash2D(i, 5) * 1.4, 0.55 + hash2D(i, 6) * 0.7, 0.8 + hash2D(i, 7) * 1.3);
        dummy.rotation.set(hash2D(i, 1), hash2D(i, 2) * 3, hash2D(i, 3));
        dummy.updateMatrix();
        bInst.setMatrixAt(i, dummy.matrix);
      }
      bInst.receiveShadow = true;
      rootScene.add(bInst);

      const foamMat = new THREE.MeshBasicMaterial({
        color: 0xeaf2f5, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide
      });
      const foamRing = new THREE.Mesh(new THREE.RingGeometry(coastR + 10, coastR + 16, 48), foamMat);
      foamRing.rotation.x = -Math.PI / 2;
      foamRing.position.set(cx, -2.2, cz);
      rootScene.add(foamRing);
      if (seasonCtx) seasonCtx.foamRing = foamRing;
    }

    if (!customGround) {
      /* Undulating Horizon Hills Ring outside safe inner radius */
      const hillInner = Math.max(rx, rz) + 46;
      const baseGrass = new THREE.MeshStandardMaterial({ color: 0x4b6340, roughness: 0.96, map: getSharedGrassMap() });
      const hills = createHorizonHillsRing(cx, cz, hillInner, baseGrass, seasonCtx ? seasonCtx.grassMats : null);
      rootScene.add(hills);

      /* Instanced Seasonal Grass & Wildflower Tufts across the Precinct Meadow */
      const tuftMat = new THREE.MeshStandardMaterial({
        map: getSharedTuftTex(), color: 0x4a693c, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9
      });
      if (seasonCtx && seasonCtx.foliageMats) {
        seasonCtx.foliageMats.push({ mat: tuftMat, baseColor: tuftMat.color.clone(), isBlossom: true });
      }
      const tuftCount = 64;
      const tuftInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.8, 1.15), tuftMat, tuftCount);
      const dT = new THREE.Object3D();
      for (let i = 0; i < tuftCount; i++) {
        const a = (i / tuftCount) * Math.PI * 2 + hash2D(i, 21) * 0.25;
        const rMul = 1.05 + hash2D(i, 22) * 0.55;
        let tx = cx + Math.cos(a) * rx * rMul;
        let tz = cz + Math.sin(a) * rz * rMul;
        if (tx < box.min.x && Math.abs(tz) < 7) tz += (tz >= 0 ? 8 : -8);
        dT.position.set(tx, 0.52, tz);
        dT.rotation.set(0, hash2D(i, 23) * Math.PI, 0);
        const sc = 0.75 + hash2D(i, 24) * 0.65;
        dT.scale.set(sc, sc, 1);
        dT.updateMatrix();
        tuftInst.setMatrixAt(i, dT.matrix);
      }
      rootScene.add(tuftInst);

      if (archetype === 'urban') {
        /* Urban Cathedral Precinct: Cobblestone Forecourt + Distant Medieval/Georgian Town Ring */
        const cob = getSharedCobbleTex();
        const cobMat = new THREE.MeshStandardMaterial({ map: cob.map, normalMap: cob.normalMap, roughness: 0.88 });
        const apron = new THREE.Mesh(new THREE.PlaneGeometry(spanX + 52, spanZ + 44), cobMat);
        apron.rotation.x = -Math.PI / 2; apron.position.set(cx, 0.06, cz); apron.receiveShadow = true;
        rootScene.add(apron);

        const facade = getSharedTownFacadeTex();
        const townWallMat = new THREE.MeshStandardMaterial({
          map: facade.map, emissive: 0xffb84d, emissiveMap: facade.emissiveMap, emissiveIntensity: 0.15, roughness: 0.86
        });
        const townRoofMat = new THREE.MeshStandardMaterial({ color: 0x6b3e30, roughness: 0.84 });
        if (seasonCtx && seasonCtx.townMats) seasonCtx.townMats.push(townWallMat);

        const townR = Math.max(rx, rz) + 28;
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2 + 0.12;
          const bx = cx + Math.cos(a) * (townR + (i % 3) * 8);
          const bz = cz + Math.sin(a) * (townR + ((i + 1) % 3) * 8);
          if (bx < box.min.x && Math.abs(bz) < 20) continue; // Keep West view clear!
          const bw = 12 + (i % 3) * 4, bh = 8.5 + (i % 4) * 2.4, bd = 9 + (i % 2) * 3;
          const house = new THREE.Group();
          house.position.set(bx, 0, bz);
          house.rotation.y = -a + Math.PI / 2;
          addBox(house, bw, bh, bd, 0, bh / 2, 0, townWallMat);
          const hRoof = createGableRoof(bw + 0.6, bd + 0.8, 3.4, townRoofMat);
          hRoof.position.set(0, bh, 0); house.add(hRoof);
          rootScene.add(house);
        }
      } else {
        /* Cathedral Close / Rural Abbey: Gravel West Approach Path + Low Stone Close Wall & Headstones */
        const pathLen = 40;
        const pathMat = new THREE.MeshStandardMaterial({ color: 0xbcae94, roughness: 0.94 });
        const path = new THREE.Mesh(new THREE.PlaneGeometry(pathLen, 6.2), pathMat);
        path.rotation.x = -Math.PI / 2;
        path.position.set(box.min.x - pathLen * 0.5 + 1.0, 0.07, 0);
        path.receiveShadow = true;
        rootScene.add(path);

        if (archetype === 'close') {
          /* Low Perimeter Cathedral Close Wall with West Gate Piers */
          const wallMat = new THREE.MeshStandardMaterial({ color: 0xb9ae96, roughness: 0.92 });
          const wxMin = cx - rx - 14, wxMax = cx + rx + 14;
          const wzMin = cz - rz - 12, wzMax = cz + rz + 12;
          addBox(rootScene, (wxMax - wxMin), 1.6, 0.9, cx, 0.8, wzMin, wallMat);
          addBox(rootScene, (wxMax - wxMin), 1.6, 0.9, cx, 0.8, wzMax, wallMat);
          addBox(rootScene, 0.9, 1.6, (wzMax - wzMin), wxMax, 0.8, cz, wallMat);
          const halfW = (wzMax - wzMin) * 0.5 - 6.5;
          if (halfW > 4) {
            addBox(rootScene, 0.9, 1.6, halfW, wxMin, 0.8, wzMin + halfW * 0.5, wallMat);
            addBox(rootScene, 0.9, 1.6, halfW, wxMin, 0.8, wzMax - halfW * 0.5, wallMat);
          }
          [-6.2, 6.2].forEach(function (gz) {
            addBox(rootScene, 1.8, 3.2, 1.8, wxMin, 1.6, gz, wallMat); // Close Gate Piers
          });

          /* Weathered Churchyard Headstones (InstancedMesh) tucked gently to one side */
          const hsMat = new THREE.MeshStandardMaterial({ color: 0x9c9689, roughness: 0.94 });
          const hsCount = 24;
          const hsInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 1.15, 0.65), hsMat, hsCount);
          const dH = new THREE.Object3D();
          for (let i = 0; i < hsCount; i++) {
            const row = Math.floor(i / 6), col = i % 6;
            dH.position.set(box.min.x + 12 + col * 5.2 + hash2D(i, 3), 0.52, box.min.z - 9 - row * 3.2 + hash2D(i, 4));
            dH.rotation.set((hash2D(i, 5) - 0.5) * 0.14, 0, (hash2D(i, 6) - 0.5) * 0.12);
            dH.updateMatrix();
            hsInst.setMatrixAt(i, dH.matrix);
          }
          hsInst.castShadow = true; hsInst.receiveShadow = true;
          rootScene.add(hsInst);
        }
      }

      /* Wrought-Iron Path Lanterns along West Approach (All non-coastal meadows) */
      for (let lx = box.min.x - 10; lx >= box.min.x - 34; lx -= 12) {
        [-4.4, 4.4].forEach(function (lz) {
          rootScene.add(createPathLantern(lx, lz, ironMat, lanternGlassMat, haloTex, seasonCtx ? seasonCtx.lanternHalos : null));
        });
      }

      /* Layered Painted Branch-Card Trees framing the Precinct Perimeter */
      const treeCount = archetype === 'urban' ? 10 : 16;
      for (let i = 0; i < treeCount; i++) {
        const ang = (i / treeCount) * Math.PI * 2 + 0.22;
        const tx = cx + Math.cos(ang) * (rx + 10 + (i % 3) * 11);
        const tz = cz + Math.sin(ang) * (rz + 10 + ((i + 1) % 3) * 10);
        if (tx < box.min.x && Math.abs(tz) < 16) continue;
        const sc = 0.88 + (i % 4) * 0.22;
        rootScene.add(createBranchCardTree(tx, tz, sc, trunkMat, leafCardMat, blossomCardMat));
      }
    }
  }

  /* 4-Season Atmospheric Particle Drift System (Blossoms, Sunlit Motes, Autumn Leaves, Snow) */
  function createSeasonParticles(rootScene) {
    const count = 260;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 260;
      pos[i * 3 + 1] = Math.random() * 88 + 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 260;
      vel[i * 3]     = (Math.random() - 0.5) * 0.12;
      vel[i * 3 + 1] = -(0.06 + Math.random() * 0.12);
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      map: getSharedParticleTex(),
      color: 0xffffff,
      size: 1.4,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const pts = new THREE.Points(geo, pMat);
    pts.frustumCulled = false;
    rootScene.add(pts);
    return { points: pts, geo: geo, mat: pMat, pos: pos, vel: vel, count: count };
  }

  /* Continuous 4-Season Interpolation Palette (progress 0=Spring, 1=Summer, 2=Autumn, 3=Winter) */
  const SEASON_PALETTES = [
    { // 0: Spring (Ver)
      grass: new THREE.Color(0x557544), leaf: new THREE.Color(0x3f6b36), blossom: new THREE.Color(0xdca8b4),
      stoneTint: new THREE.Color(1.01, 1.02, 1.00), snow: 0.0,
      pColor: new THREE.Color(0xffd7e2), pOp: 0.42, pSize: 1.25, pSpeedY: 0.55
    },
    { // 1: Summer (Aestas)
      grass: new THREE.Color(0x4b6340), leaf: new THREE.Color(0x2f4f2a), blossom: new THREE.Color(0x3c5f34),
      stoneTint: new THREE.Color(1.02, 1.00, 0.96), snow: 0.0,
      pColor: new THREE.Color(0xfff0b8), pOp: 0.18, pSize: 0.9, pSpeedY: 0.25
    },
    { // 2: Autumn (Autumnus)
      grass: new THREE.Color(0x69623a), leaf: new THREE.Color(0xa65322), blossom: new THREE.Color(0xc88a28),
      stoneTint: new THREE.Color(1.04, 0.97, 0.91), snow: 0.0,
      pColor: new THREE.Color(0xd8742a), pOp: 0.56, pSize: 1.55, pSpeedY: 0.85
    },
    { // 3: Winter (Hiems)
      grass: new THREE.Color(0xc8d2d8), leaf: new THREE.Color(0x6d757a), blossom: new THREE.Color(0xd8e2ea),
      stoneTint: new THREE.Color(0.95, 0.98, 1.04), snow: 0.92,
      pColor: new THREE.Color(0xf4f8ff), pOp: 0.78, pSize: 1.75, pSpeedY: 1.25
    }
  ];

  function createSeasonContext(rootScene) {
    return {
      uniforms: {
        uSnowAmount: { value: 0.0 },
        uSeasonTint: { value: new THREE.Color(1.02, 1.00, 0.96) }
      },
      grassMats: [],
      foliageMats: [],
      floorPools: [],
      lanternHalos: [],
      lanternGlassMats: [],
      townMats: [],
      foamRing: null,
      birdFlock: null,
      particles: createSeasonParticles(rootScene),
      targetProgress: 1.0,  // Default Summer
      currentProgress: 1.0
    };
  }

  function stepSeasonContext(ctx, t, phase, skyDomeObj) {
    if (!ctx) return;
    let diff = ctx.targetProgress - ctx.currentProgress;
    if (diff > 2.0) diff -= 4.0;
    if (diff < -2.0) diff += 4.0;
    if (Math.abs(diff) < 0.002) ctx.currentProgress = ctx.targetProgress;
    else ctx.currentProgress = ((ctx.currentProgress + diff * 0.08) % 4 + 4) % 4;

    const p = ctx.currentProgress;
    const i0 = Math.floor(p) % 4;
    const i1 = (i0 + 1) % 4;
    const f = p - Math.floor(p);
    const a = SEASON_PALETTES[i0], b = SEASON_PALETTES[i1];

    ctx.uniforms.uSnowAmount.value = a.snow + (b.snow - a.snow) * f;
    ctx.uniforms.uSeasonTint.value.copy(a.stoneTint).lerp(b.stoneTint, f);

    const gCol = a.grass.clone().lerp(b.grass, f);
    for (let i = 0; i < ctx.grassMats.length; i++) ctx.grassMats[i].color.copy(gCol);

    const lCol = a.leaf.clone().lerp(b.leaf, f);
    const blCol = a.blossom.clone().lerp(b.blossom, f);
    for (let i = 0; i < ctx.foliageMats.length; i++) {
      const item = ctx.foliageMats[i];
      item.mat.color.copy(item.isBlossom ? blCol : lCol);
    }

    /* Update stained-glass floor pools, wrought-iron path lanterns & urban town windows */
    const isNight = phase === 'night', isDusk = phase === 'dusk';
    const poolOp = isNight ? 0.05 : (isDusk ? 0.20 : (phase === 'dawn' ? 0.24 : 0.18));
    for (let i = 0; i < ctx.floorPools.length; i++) ctx.floorPools[i].opacity = poolOp;

    const lanOp = isNight ? 0.88 : (isDusk ? 0.62 : 0.10);
    for (let i = 0; i < ctx.lanternHalos.length; i++) {
      ctx.lanternHalos[i].material.opacity = lanOp * (0.92 + 0.10 * Math.sin(t * 4.6 + i));
    }
    const lanEm = isNight ? 1.15 : (isDusk ? 0.82 : 0.15);
    for (let i = 0; i < ctx.lanternGlassMats.length; i++) ctx.lanternGlassMats[i].emissiveIntensity = lanEm;

    const townEm = isNight ? 0.92 : (isDusk ? 0.58 : 0.04);
    for (let i = 0; i < ctx.townMats.length; i++) ctx.townMats[i].emissiveIntensity = townEm;

    /* Animate coastal surf-foam breathing */
    if (ctx.foamRing) {
      const s = 1.0 + Math.sin(t * 1.1) * 0.012;
      ctx.foamRing.scale.set(s, s, 1);
      ctx.foamRing.material.opacity = 0.20 + Math.sin(t * 1.1) * 0.07;
    }

    /* Animate circling flock of rooks / seabirds */
    if (ctx.birdFlock && !isNight) {
      const fl = ctx.birdFlock;
      for (let i = 0; i < fl.birds.length; i++) {
        const bd = fl.birds[i];
        const ang = bd.ang + t * bd.spd;
        const bx = fl.cx + Math.cos(ang) * bd.rad;
        const bz = fl.cz + Math.sin(ang) * bd.rad;
        bd.mesh.visible = true;
        bd.mesh.position.set(bx, bd.yBase + Math.sin(t * 1.4 + bd.phase) * 1.8, bz);
        bd.mesh.rotation.y = -ang;
        bd.mesh.rotation.z = Math.sin(t * 7.5 + bd.phase) * 0.24;
      }
    } else if (ctx.birdFlock && isNight) {
      for (let i = 0; i < ctx.birdFlock.birds.length; i++) ctx.birdFlock.birds[i].mesh.visible = false;
    }

    /* Drift procedural sky clouds smoothly */
    if (skyDomeObj && skyDomeObj.material && skyDomeObj.material.uniforms && skyDomeObj.material.uniforms.uTime) {
      skyDomeObj.material.uniforms.uTime.value = t;
    }

    /* Animate seasonal drift particles */
    const pt = ctx.particles;
    if (pt) {
      pt.mat.color.copy(a.pColor).lerp(b.pColor, f);
      pt.mat.opacity = a.pOp + (b.pOp - a.pOp) * f;
      pt.mat.size = a.pSize + (b.pSize - a.pSize) * f;
      const spd = a.pSpeedY + (b.pSpeedY - a.pSpeedY) * f;
      const pos = pt.pos, vel = pt.vel;
      for (let i = 0; i < pt.count; i++) {
        const ix = i * 3;
        pos[ix]     += vel[ix] + Math.sin(t * 0.9 + i) * 0.045;
        pos[ix + 1] += vel[ix + 1] * spd;
        pos[ix + 2] += vel[ix + 2] + Math.cos(t * 0.7 + i) * 0.045;
        if (pos[ix + 1] < 0.6) pos[ix + 1] = 86 + (i % 12);
      }
      pt.geo.attributes.position.needsUpdate = true;
    }

    /* Scroll animated water normal ripples */
    if (_sharedWaterMaps && _sharedWaterMaps.normalMap) {
      _sharedWaterMaps.normalMap.offset.x = (t * 0.018) % 1;
      _sharedWaterMaps.normalMap.offset.y = (t * 0.011) % 1;
    }
  }

  /* Upgrade all MeshStandardMaterials + World Box UVs + Emissive-Masked Glass + Regional Normals */
  function enhanceSceneMaterials(rootScene, renderer, stainedGlassOut, seasonCtx, shrineId) {
    const maxAniso = (renderer && renderer.capabilities && renderer.capabilities.getMaxAnisotropy)
      ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
      : 4;
    const leadMaps = getSharedLeadMaps();
    const grassMap = getSharedGrassMap();
    const waterMaps = getSharedWaterMaps();
    const regionalFamily = shrineId ? SHRINE_STONE_FAMILY[shrineId] : null;
    const seen = new Set();
    const uniforms = seasonCtx ? seasonCtx.uniforms : null;

    rootScene.traverse(function (obj) {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];

      /* World-Space Box UVs on every BoxGeometry with repeating masonry/roof textures */
      if (obj.geometry && obj.geometry.type === 'BoxGeometry' && mats[0] && mats[0].map) {
        applyWorldBoxUVs(obj, mats[0].map);
      }

      mats.forEach(function (m) {
        if (!m || seen.has(m)) return;
        seen.add(m);

        if (m.map && m.map.isTexture) m.map.anisotropy = maxAniso;
        if (!m.isMeshStandardMaterial) return;

        /* 1. Ashlar / Regional masonry -> Sobel normalMap + roughnessMap + macro weathering + snow */
        if (m.map && m.map.userData && m.map.userData.isAshlar) {
          const rx = (m.map.repeat && m.map.repeat.x) || 3;
          const ry = (m.map.repeat && m.map.repeat.y) || 3;
          const detail = (regionalFamily === 'rubble')
            ? getRegionalDetailMaps('rubble', rx, ry)
            : m.map.userData;
          if (!m.normalMap && detail.normalMap) {
            m.normalMap = detail.normalMap;
            m.normalScale = new THREE.Vector2(0.80, 0.80);
          }
          if (!m.roughnessMap && detail.roughnessMap) m.roughnessMap = detail.roughnessMap;
          m.envMapIntensity = 0.36;
          if (uniforms) injectArchitecturalShader(m, uniforms, true, true);
        } else if (m.map && m.emissiveIntensity >= 0.3 && !m.emissiveMap) {
          /* 2. Stained-glass windows -> Emissive-Masked Glow (keeps stone mullions dark!) */
          if (m.map.userData && m.map.userData.emissiveMap) {
            m.emissiveMap = m.map.userData.emissiveMap;
            m.emissive.setHex(0xffe2b0);
          }
          m.metalness = Math.max(m.metalness || 0, 0.14);
          m.envMapIntensity = 0.94;
          if (stainedGlassOut) stainedGlassOut.push({ mat: m, base: m.emissiveIntensity });
        } else if (m.map && !m.alphaTest) {
          /* 3. Other mapped surfaces (Roman brick, knapped flint, incised piers, chequered floor) */
          if (!m.normalMap && m.roughness > 0.72 && (regionalFamily === 'romanBrick' || regionalFamily === 'flint')) {
            const rx = (m.map.repeat && m.map.repeat.x) || 3;
            const ry = (m.map.repeat && m.map.repeat.y) || 3;
            const reg = getRegionalDetailMaps(regionalFamily, rx, ry);
            m.normalMap = reg.normalMap;
            m.normalScale = new THREE.Vector2(0.85, 0.85);
            if (!m.roughnessMap) m.roughnessMap = reg.roughnessMap;
          } else if (!m.bumpMap && !m.normalMap && m.roughness > 0.5) {
            m.bumpMap = m.map; m.bumpScale = 0.12;
          }
          m.envMapIntensity = m.roughness < 0.5 ? 0.85 : 0.36;
          if (uniforms && m.roughness > 0.7 && !m.emissiveMap) injectArchitecturalShader(m, uniforms, true, true);
        } else if (m.color && !m.alphaTest) {
          /* 4. Unmapped palette materials: lead/slate roofs, gold, water, marble, grass */
          const hex = m.color.getHex();
          if (m.metalness >= 0.65) {
            m.envMapIntensity = 1.32;
          } else if (m.roughness <= 0.32 && m.metalness >= 0.15) {
            if (!m.normalMap) {
              m.normalMap = waterMaps.normalMap;
              m.normalScale = new THREE.Vector2(0.45, 0.45);
            }
            m.envMapIntensity = 1.24;
          } else if (m.metalness >= 0.2 && m.roughness >= 0.5 && m.roughness <= 0.72) {
            if (!m.normalMap) {
              m.normalMap = leadMaps.normalMap;
              m.normalScale = new THREE.Vector2(0.65, 0.65);
            }
            if (!m.roughnessMap) m.roughnessMap = leadMaps.roughnessMap;
            m.envMapIntensity = 0.85;
            if (uniforms) injectArchitecturalShader(m, uniforms, false, true);
          } else if (m.roughness <= 0.42 && m.metalness >= 0.1) {
            m.envMapIntensity = 0.96;
          } else if (hex === 0x4b6340 || hex === 0x3c5236 || hex === 0x3f5837 || hex === 0x3f5637 || hex === 0x3d5736 || hex === 0x3b5834) {
            m.map = grassMap;
            m.envMapIntensity = 0.22;
            if (seasonCtx && seasonCtx.grassMats) seasonCtx.grassMats.push(m);
          } else {
            m.envMapIntensity = 0.36;
          }
        }

        if (m.normalMap && m.normalMap.isTexture) m.normalMap.anisotropy = maxAniso;
        if (m.bumpMap && m.bumpMap.isTexture) m.bumpMap.anisotropy = maxAniso;
        if (m.roughnessMap && m.roughnessMap.isTexture) m.roughnessMap.anisotropy = maxAniso;
        m.needsUpdate = true;
      });
    });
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
      /* Upgrade #4: Deep recessed Gothic stone jambs, sill shadow & pointed arch reveal */
      g.strokeStyle = 'rgba(18,14,10,0.92)'; g.lineWidth = 18;
      g.strokeRect(0, 0, 256, 512);
      g.fillStyle = 'rgba(18,15,12,0.88)';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 0); g.quadraticCurveTo(32, 16, 0, 118); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(256, 0); g.lineTo(128, 0); g.quadraticCurveTo(224, 16, 256, 118); g.closePath(); g.fill();
      g.strokeStyle = '#8b7f6c'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(8, 120); g.quadraticCurveTo(42, 22, 128, 8); g.quadraticCurveTo(214, 22, 248, 120); g.stroke();
    }
    /* Build paired Emissive Mask so dark mullions, lead cames & Gothic reveals stay dark! */
    const emC = document.createElement('canvas');
    emC.width = c.width; emC.height = c.height;
    const emG = emC.getContext('2d');
    emG.drawImage(c, 0, 0);
    const imgD = emG.getImageData(0, 0, emC.width, emC.height);
    const px = imgD.data;
    for (let i = 0; i < px.length; i += 4) {
      const lum = px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
      if (lum < 48) {
        px[i] = 0; px[i + 1] = 0; px[i + 2] = 0;
      }
    }
    emG.putImageData(imgD, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.userData = { emissiveMap: new THREE.CanvasTexture(emC) };
    return tex;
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

  /* Shared Faceted Gothic Spire / Pinnacle Spirelet Helper (8-sided LatheGeometry, ZERO cones) */
  function addSpire(parent, x, y, z, baseR, height, spireMat, crossMat) {
    const pts = [
      new THREE.Vector2(baseR, 0),
      new THREE.Vector2(baseR * 0.66, height * 0.34),
      new THREE.Vector2(baseR * 0.32, height * 0.68),
      new THREE.Vector2(baseR * 0.10, height * 0.90),
      new THREE.Vector2(0.025, height)
    ];
    const sp = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), spireMat);
    sp.position.set(x, y, z);
    sp.castShadow = true;
    sp.receiveShadow = true;
    parent.add(sp);
    if (crossMat) {
      const ch = Math.max(0.9, Math.min(2.4, height * 0.14));
      addBox(parent, 0.11, ch, 0.11, x, y + height + ch * 0.45, z, crossMat);
      addBox(parent, 0.11, 0.11, ch * 0.52, x, y + height + ch * 0.65, z, crossMat);
    }
    return sp;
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
     Single Shared WebGL Context, Shared PMREM Cache & Single RAF Loop
     (Prevents browser WebGL context exhaustion across all 40 sanctuaries!)
     ------------------------------------------------------------------------ */
  let _sharedRenderer = null;
  let _sharedEnvGetter = null;
  let _activeTickFn = null;
  let _sharedRafStarted = false;

  function getSharedRenderer() {
    if (_sharedRenderer) return _sharedRenderer;
    _sharedRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    _sharedRenderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    _sharedRenderer.shadowMap.enabled = true;
    _sharedRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    _sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    _sharedRenderer.toneMappingExposure = 1.08;
    _sharedEnvGetter = createEnvMapManager(_sharedRenderer);
    return _sharedRenderer;
  }

  function startSharedLoop() {
    if (_sharedRafStarted) return;
    _sharedRafStarted = true;
    (function frame(nowMs) {
      global.requestAnimationFrame(frame);
      if (_activeTickFn) _activeTickFn(nowMs);
    })(0);
  }

  /* Collect all shared textures so disposeSceneTree never frees cached globals */
  function getSharedTextureSet() {
    const s = new Set();
    [_sharedGrassMap, _sharedCandleHaloTex, _sharedFloorPoolTex, _sharedParticleTex,
     _sharedContactShadowTex, _sharedLeafCardTex, _sharedTuftTex].forEach(function (t) { if (t) s.add(t); });
    if (_sharedLeadMaps) { s.add(_sharedLeadMaps.normalMap); s.add(_sharedLeadMaps.roughnessMap); }
    if (_sharedWaterMaps) s.add(_sharedWaterMaps.normalMap);
    if (_sharedCobbleTex) { s.add(_sharedCobbleTex.map); s.add(_sharedCobbleTex.normalMap); }
    if (_sharedTownWinTex) { s.add(_sharedTownWinTex.map); s.add(_sharedTownWinTex.emissiveMap); }
    Object.values(_ashlarDetailCache).forEach(function (d) { s.add(d.normalMap); s.add(d.roughnessMap); });
    Object.values(_regionalDetailCache).forEach(function (d) { s.add(d.normalMap); s.add(d.roughnessMap); });
    return s;
  }

  function disposeSceneTree(rootScene) {
    if (!rootScene) return;
    const sharedTex = getSharedTextureSet();
    const geos = new Set();
    const mats = new Set();
    rootScene.traverse(function (obj) {
      if (obj.geometry) geos.add(obj.geometry);
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(function (m) { mats.add(m); });
        else mats.add(obj.material);
      }
    });
    geos.forEach(function (g) { try { g.dispose(); } catch (e) {} });
    mats.forEach(function (m) {
      ['map', 'normalMap', 'bumpMap', 'roughnessMap', 'emissiveMap'].forEach(function (prop) {
        if (m[prop] && m[prop].isTexture && !sharedTex.has(m[prop])) {
          try { m[prop].dispose(); } catch (e) {}
        }
      });
      try { m.dispose(); } catch (e) {}
    });
  }

  /* ------------------------------------------------------------------------
     Curated Architectural Hotspots (Flagship Notes + Automatic Viewpoint Pins)
     ------------------------------------------------------------------------ */
  const CURATED_HOTSPOTS = {
    durham: [
      { title: '66m Central Lantern Tower', pos: [0, 48, 0], note: 'Two-stage Perpendicular crossing tower completed c. 1490, rising above the River Wear oxbow peninsula.' },
      { title: 'Incised Norman Drum Piers', pos: [-26, 7, -6], note: 'Monumental 1093–1133 sandstone columns carved with geometric chevron, spiral, and lozenge motifs supporting Europe’s earliest high stone rib vaults.' },
      { title: 'Feretory of St Cuthbert', pos: [44.5, 4, 0], note: 'Elevated sanctuary immediately east of the Neville Screen where St Cuthbert’s incorrupt relics have rested since AD 995.' },
      { title: 'Galilee Chapel & Bede’s Tomb', pos: [-69, 4, 4], note: 'Cliff-hanging western Lady Chapel enshrining the Venerable Bede beneath the inscription “Christ is the Morning Star.”' }
    ],
    wells: [
      { title: '1338 Crossing Scissor Arches', pos: [-6.8, 11, 0], note: 'Master mason William Joy’s inverted strainer arches inserted to brace the subsiding central tower, echoing St Andrew’s saltire cross.' },
      { title: '1390 Astronomical Clock', pos: [-6.2, 8.2, -16.5], note: 'One of the oldest surviving mechanical medieval clocks, complete with geocentric dial and jousting quarter-jack knights.' },
      { title: '45m Sculpted West Front', pos: [-64, 15, 0], note: 'A stone Te Deum populated by roughly three hundred carved medieval figures of apostles, angels, kings, and saints.' }
    ],
    salisbury: [
      { title: '123m Crossing Spire', pos: [-6, 86, 0], note: 'Britain’s tallest cathedral spire, raised in the early 14th century atop the unified 1220–1258 Early English church.' },
      { title: '1215 Magna Carta (Chapter House)', pos: [14.4, 3.5, 52], note: 'The octagonal Chapter House preserves the finest of the four surviving original copies of King John’s 1215 Magna Carta.' },
      { title: '1386 Mechanical Clock', pos: [-46, 3.5, -9.2], note: 'Wrought-iron medieval tower clock movement—among the oldest working mechanical clocks in the world.' }
    ],
    stpauls: [
      { title: '111m Triple Dome & Whispering Gallery', pos: [4, 58, 0], note: 'Sir Christopher Wren’s three-shell Baroque dome: painted inner dome, hidden brick cone carrying the stone lantern, and lead outer dome.' },
      { title: 'High Altar Baldachino', pos: [54, 9, 0], note: 'Gilded oak-and-gold canopy inspired by Wren’s original sketches and Bernini’s baldachino in Rome.' }
    ],
    carlisle: [
      { title: 'Starry Blue-and-Gold Barrel Vault', pos: [25, 19, 0], note: '14th-century wooden barrel ceiling repainted in celestial azure and gold stars arching over the widened Gothic choir.' },
      { title: 'Great Flowing East Window', pos: [44, 12, 0], note: 'England’s largest flowing Decorated Gothic window, filled with medieval Doom and Passion stained glass.' }
    ],
    ripon: [
      { title: 'AD 672 St Wilfrid’s Crypt', pos: [0, -2, 0], note: 'England’s oldest intact cathedral fabric: an Anglo-Saxon barrel-vaulted stone relic chamber modeled on the Roman catacombs.' }
    ],
    hexham: [
      { title: 'AD 674 Anglo-Saxon Relic Crypt', pos: [-8, -2, 0], note: 'Built by St Wilfrid from dressed Roman masonry salvaged from Corbridge and Hadrian’s Wall.' },
      { title: '35-Step Stone Night Stair', pos: [-4, 4.5, 17], note: 'Intact medieval monastic stair down which Augustinian canons descended from their dormitory for midnight Matins.' }
    ],
    westminster: [
      { title: '1268 Cosmati Pavement', pos: [19, 1.5, 0], note: 'Opus sectile mosaic of Purbeck marble, porphyry, and serpentine glass before the High Altar where monarchs are crowned.' },
      { title: 'Shrine of St Edward the Confessor', pos: [39, 4.5, 0], note: 'The only major medieval English saint’s shrine still retaining its founder’s relics.' },
      { title: 'Henry VII Pendant Fan Vaults', pos: [64, 17, 0], note: '1503–1519 Perpendicular cage of glass crowned by hanging stone pendant fan vaults.' }
    ],
    stalbans: [
      { title: 'Roman-Brick Crossing Tower', pos: [0, 34, 0], note: 'England’s sole great Norman crossing tower built predominantly from flat terracotta Roman bricks salvaged from Verulamium.' },
      { title: 'Shrine of St Alban', pos: [36.5, 3.8, 0], note: 'Reconstructed 14th-century Purbeck marble pedestal shrine of Britain’s first recorded Christian martyr.' }
    ],
    ely: [
      { title: '1322 Central Octagon & Lantern', pos: [0, 34, 0], note: 'Alan of Walsingham’s audacious timber engineering marvel spanning 23 metres after the Norman crossing tower collapsed.' }
    ],
    aylesford: [
      { title: 'Open-Air Shrine & Relic Chapel', pos: [31, 4.5, 0], note: 'Restored 1958 Carmelite sanctuary housing the relic of St Simon Stock beside the River Medway on the Pilgrims’ Way.' }
    ]
  };

  function getHotspotsForShrine(id, viewpoints) {
    if (CURATED_HOTSPOTS[id]) return CURATED_HOTSPOTS[id];
    const auto = [];
    Object.keys(viewpoints).forEach(function (k) {
      if (k === 'aerial') return;
      const vp = viewpoints[k];
      if (!vp || !vp.target) return;
      auto.push({
        title: vp.label || k,
        pos: [vp.target[0], Math.max(2.5, vp.target[1]), vp.target[2]],
        vpKey: k,
        note: 'Guided focal point of this sanctuary — click “Focus Camera” below to inspect closely.'
      });
    });
    return auto.slice(0, 5);
  }

  /* ------------------------------------------------------------------------
     Grounded Monk Mode: Floor Elevation Sampling & Solid Obstacle Colliders
     ------------------------------------------------------------------------ */
  function buildMonkPhysics(bodyGroup, rootScene) {
    const obstacles = [];
    const floors = [];
    if (!bodyGroup) return { obstacles: obstacles, floors: floors };
    bodyGroup.updateMatrixWorld(true);
    const tmpBox = new THREE.Box3();
    const tmpSize = new THREE.Vector3();

    bodyGroup.traverse(function (obj) {
      if (!obj.isMesh || !obj.visible || !obj.geometry) return;
      if (obj.material && obj.material.blending === THREE.AdditiveBlending) return;
      if (obj.geometry.type === 'PlaneGeometry' && obj.rotation.x < -1.0) {
        floors.push(obj); return;
      }
      tmpBox.setFromObject(obj);
      tmpBox.getSize(tmpSize);
      /* Horizontal floor slabs / steps / terraces */
      if (tmpSize.y <= 1.35 && (tmpSize.x >= 2.2 || tmpSize.z >= 2.2) && tmpBox.max.y <= 3.0) {
        floors.push(obj);
        return;
      }
      /* Solid vertical piers & ground-level walls intersecting monk torso [0.55..2.3m]
         (Walls spanning high lintels above y=2.6m are skipped so portals/archways stay open!) */
      if (tmpBox.min.y < 2.2 && tmpBox.max.y > 2.3 && tmpSize.y >= 2.2) {
        /* Skip very thin decorative planes or enormous bounding hulls */
        if (tmpSize.x > 0.35 && tmpSize.z > 0.35 && tmpSize.x < 95 && tmpSize.z < 95) {
          obstacles.push({
            minX: tmpBox.min.x - 0.42, maxX: tmpBox.max.x + 0.42,
            minZ: tmpBox.min.z - 0.42, maxZ: tmpBox.max.z + 0.42,
            minY: tmpBox.min.y, maxY: tmpBox.max.y
          });
        }
      }
    });
    if (rootScene) {
      rootScene.children.forEach(function (ch) {
        if (ch.isMesh && ch.visible && ch.geometry && ch.geometry.type === 'CircleGeometry') {
          floors.push(ch);
        }
      });
    }
    return { obstacles: obstacles, floors: floors };
  }

  function isBlockedForMonk(nx, nz, curY, obstacles) {
    for (let i = 0; i < obstacles.length; i++) {
      const b = obstacles[i];
      if (curY + 1.5 > b.minY && curY + 0.35 < b.maxY &&
          nx > b.minX && nx < b.maxX && nz > b.minZ && nz < b.maxZ) {
        return true;
      }
    }
    return false;
  }

  const _monkRay = new THREE.Raycaster();
  const _monkRayOrigin = new THREE.Vector3();
  const _monkRayDown = new THREE.Vector3(0, -1, 0);

  function sampleMonkFloorY(x, z, curY, floors) {
    if (!floors || !floors.length) return 0.5;
    _monkRayOrigin.set(x, curY + 2.2, z);
    _monkRay.set(_monkRayOrigin, _monkRayDown);
    _monkRay.far = 6.5;
    const hits = _monkRay.intersectObjects(floors, false);
    if (hits && hits.length) {
      return Math.max(-6.0, Math.min(3.2, hits[0].point.y + 0.05));
    }
    return 0.5;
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
            '<a href="#map" class="mini-next-stop hidden" data-role="next-stop"></a>' +
          '</div>' +
          '<div class="mini-roller" aria-hidden="true"></div>' +
        '</header>' +
        '<div class="hotspot-layer hidden" aria-label="Architectural Hotspots"></div>' +
        '<div class="hotspot-popover hidden" role="dialog" aria-live="polite">' +
          '<button type="button" class="card-close" data-action="hotspot-close" aria-label="Close hotspot">×</button>' +
          '<div class="hotspot-tag">Architectural Feature</div>' +
          '<h3 class="hotspot-title"></h3>' +
          '<p class="hotspot-note"></p>' +
          '<button type="button" class="dock-btn hotspot-focus-btn" data-action="hotspot-focus">Focus Camera →</button>' +
        '</div>' +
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
              '<button type="button" class="vp-btn" data-action="hotspots-toggle">Hotspots</button>' +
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

    let uiBound = false;
    let sceneBuilt = false;
    let active = false;
    let viewEl = null;
    let scene = null;
    let camera = null;
    let hemiLight = null;
    let sunLight = null;
    let fillLight = null;
    let skyDome = null;
    let sunMesh = null;
    let moonMesh = null;
    let starField = null;
    let roofGroup = null;
    let candleLights = [];
    let candleHalos = [];
    let stainedGlassMats = [];
    let seasonCtx = null;
    let monkPhysics = { obstacles: [], floors: [] };
    let currentSeasonProgress = 1.0;
    let currentPhase = 'day';
    const sunDirVec = new THREE.Vector3(100, 155, 76);
    let lastShadowHalf = 155;
    let lastShadowX = 0, lastShadowZ = 0;

    const toggleStartsVisible = spec.toggleInitialVisible !== false;
    let toggleActive = false;

    let shellGroups = {};
    let shellTargets = {};
    let manualGhostAll = false;
    let activeViewpointKey = defaultKey;

    /* Hotspots state */
    const hotspots = getHotspotsForShrine(id, viewpoints);
    let hotspotsVisible = false;
    let hotspotEls = [];
    let activeHotspot = null;
    const _projVec = new THREE.Vector3();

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
        if (manualGhostAll && !monkMode) target = 0.15;
        else if (ghostSpec && Array.isArray(ghostSpec.shells) && ghostSpec.shells.indexOf(name) !== -1) target = ghostOpacity;
        shellTargets[name] = target;
      });

      if (roofGroup) {
        const vpWantsRoofGhost = !!(ghostSpec && ghostSpec.roof);
        const shouldHideRoof = toggleStartsVisible ? (toggleActive || vpWantsRoofGhost) : !toggleActive;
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
        if (Math.abs(sh.currentOpacity - target) < 0.008) sh.currentOpacity = target;
        else sh.currentOpacity += (target - sh.currentOpacity) * 0.16;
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

    const orbit = {
      theta: initialVp.theta, phi: initialVp.phi, radius: initialVp.radius, target: null,
      tTheta: initialVp.theta, tPhi: initialVp.phi, tRadius: initialVp.radius, tTarget: null
    };

    const hasMonk = spec.monk !== false;
    const spawn = spec.monkSpawn || { x: -70, z: 0, yaw: 0, boundsX: [-120, 120], boundsZ: [-90, 90] };
    let monkMode = false;
    let monkGroup = null;
    let monkLanternLight = null;
    const monkPos = { x: spawn.x, y: 0.5, z: spawn.z, yaw: spawn.yaw || 0 };
    const monkLook = { yaw: spawn.yaw || 0, pitch: 0.14 };
    let monkWalkPhase = 0;
    let lastStepCycle = 0;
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
          bg: 0xd9b89c, fog: 0xdab99c, fogD: 0.0015,
          skyTop: 0x4b6b96, skyMid: 0xc29382, skyHor: 0xf2c99e, sunGlow: 0xffc985, sunGlowAmt: 0.65,
          hSky: 0xffe2c2, hG: 0x4b423c, hI: 0.64,
          sCol: 0xffb36b, sI: 1.08, sPos: [155, 58, 95],
          fCol: 0x9cb4d6, fI: 0.24, glassMult: 1.12,
          sunV: true, moonV: false, starOp: 0.14
        },
        day: {
          bg: 0xcbdbe8, fog: 0xd7e1e8, fogD: 0.0011,
          skyTop: 0x4f80b8, skyMid: 0xa2c1dc, skyHor: 0xe6e1d4, sunGlow: 0xfff2cc, sunGlowAmt: 0.42,
          hSky: 0xfff8eb, hG: 0x495b3e, hI: 0.72,
          sCol: 0xfff3d8, sI: 1.24, sPos: [100, 155, 76],
          fCol: 0xadc6e0, fI: 0.26, glassMult: 0.92,
          sunV: true, moonV: false, starOp: 0
        },
        dusk: {
          bg: 0x2d2a42, fog: 0x3b2f45, fogD: 0.0017,
          skyTop: 0x161b33, skyMid: 0x4f3554, skyHor: 0xd97d54, sunGlow: 0xff8a4f, sunGlowAmt: 0.72,
          hSky: 0xd4846a, hG: 0x241f2d, hI: 0.40,
          sCol: 0xff7b47, sI: 0.66, sPos: [-145, 42, -88],
          fCol: 0x6273a6, fI: 0.18, glassMult: 1.48,
          sunV: true, moonV: true, starOp: 0.48
        },
        night: {
          bg: 0x070b15, fog: 0x0a0f1d, fogD: 0.0019,
          skyTop: 0x040710, skyMid: 0x0c1428, skyHor: 0x1b2640, sunGlow: 0x9bb6e6, sunGlowAmt: 0.24,
          hSky: 0x2a3b64, hG: 0x10131c, hI: 0.24,
          sCol: 0x8ea9db, sI: 0.28, sPos: [-120, 125, -110],
          fCol: 0x3b4d7a, fI: 0.12, glassMult: 1.78,
          sunV: false, moonV: true, starOp: 0.94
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
      sunDirVec.set(cfg.sPos[0], cfg.sPos[1], cfg.sPos[2]);
      sunLight.position.copy(sunDirVec);
      if (fillLight) {
        fillLight.color.setHex(cfg.fCol);
        fillLight.intensity = cfg.fI;
        fillLight.position.set(-cfg.sPos[0] * 0.7, Math.max(55, cfg.sPos[1] * 0.55), -cfg.sPos[2] * 0.7);
      }
      if (skyDome) {
        skyDome.material.uniforms.uTopColor.value.setHex(cfg.skyTop);
        skyDome.material.uniforms.uMidColor.value.setHex(cfg.skyMid);
        skyDome.material.uniforms.uHorizonColor.value.setHex(cfg.skyHor);
        skyDome.material.uniforms.uSunDir.value.copy(sunDirVec).normalize();
        skyDome.material.uniforms.uSunGlowColor.value.setHex(cfg.sunGlow);
        skyDome.material.uniforms.uSunGlowAmt.value = cfg.sunGlowAmt;
        const cCols = { dawn: 0xf6c9a8, day: 0xf7f5ee, dusk: 0xd98766, night: 0x1a243d };
        const cAmts = { dawn: 0.42, day: 0.36, dusk: 0.46, night: 0.24 };
        skyDome.material.uniforms.uCloudColor.value.setHex(cCols[phase] || 0xf7f5ee);
        skyDome.material.uniforms.uCloudAmt.value = cAmts[phase] !== undefined ? cAmts[phase] : 0.36;
      }
      if (_sharedEnvGetter) {
        const envTex = _sharedEnvGetter(phase, cfg);
        if (envTex) scene.environment = envTex;
      }
      for (let i = 0; i < stainedGlassMats.length; i++) {
        stainedGlassMats[i].mat.emissiveIntensity = Math.min(1.15, stainedGlassMats[i].base * cfg.glassMult);
      }
      sunMesh.visible = cfg.sunV;
      sunMesh.position.set(cfg.sPos[0] * 1.4, Math.max(24, cfg.sPos[1] * 1.3), cfg.sPos[2] * 1.4);
      moonMesh.visible = cfg.moonV;
      starField.material.opacity = cfg.starOp;
      if (monkLanternLight) {
        monkLanternLight.intensity = phase === 'night' ? 3.2 : (phase === 'dusk' ? 2.2 : 0.8);
      }
      lastShadowHalf = -1;
    }

    function updateDynamicShadowFrustum() {
      if (!sunLight || !sunLight.shadow || !sunLight.target) return;
      const fx = monkMode ? monkPos.x : orbit.target.x;
      const fz = monkMode ? monkPos.z : orbit.target.z;
      const desiredHalf = monkMode ? 38 : Math.max(36, Math.min(165, orbit.radius * 0.74));
      if (Math.abs(desiredHalf - lastShadowHalf) < 3.0 && Math.hypot(fx - lastShadowX, fz - lastShadowZ) < 4.0) return;
      lastShadowHalf = desiredHalf;
      lastShadowX = fx;
      lastShadowZ = fz;
      sunLight.target.position.set(fx, 0, fz);
      sunLight.position.set(fx + sunDirVec.x, sunDirVec.y, fz + sunDirVec.z);
      const sc = sunLight.shadow.camera;
      sc.left = -desiredHalf; sc.right = desiredHalf;
      sc.top = desiredHalf; sc.bottom = -desiredHalf;
      sc.updateProjectionMatrix();
    }

    function updateHotspotPins() {
      if (!hotspotsVisible || !camera || !hotspotEls.length) return;
      const w = global.innerWidth, h = global.innerHeight;
      for (let i = 0; i < hotspots.length; i++) {
        const hs = hotspots[i];
        const el = hotspotEls[i];
        _projVec.set(hs.pos[0], hs.pos[1], hs.pos[2]).project(camera);
        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.display = 'none';
          continue;
        }
        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;
        if (sx < 24 || sx > w - 24 || sy < 24 || sy > h - 24) {
          el.style.display = 'none';
        } else {
          el.style.display = 'flex';
          el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-50%)';
        }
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
        monkPos.y = sampleMonkFloorY(spawn.x, spawn.z, 0.5, monkPhysics.floors);
        monkLook.yaw = spawn.yaw || 0;
        monkLook.pitch = 0.14;
        monkWalkPhase = 0;
      }
      recomputeShellTargets();
    }

    function resizeViewport() {
      const renderer = _sharedRenderer;
      if (!renderer || !camera) return;
      const w = global.innerWidth, h = global.innerHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, true);
    }

    function tick(nowMs) {
      const renderer = _sharedRenderer;
      if (!active || !renderer || !scene || !camera) return;

      const t = nowMs * 0.001;
      stepShellOpacity();
      const phaseMult = currentPhase === 'night' ? 2.25 : (currentPhase === 'dusk' ? 1.25 : 0.28);
      for (let i = 0; i < candleLights.length; i++) {
        const c = candleLights[i];
        c.light.intensity = c.base * phaseMult * (0.88 + 0.16 * Math.sin(t * 5.2 + c.phase) + 0.08 * Math.sin(t * 11.4 + c.phase * 2));
      }
      const haloOp = currentPhase === 'night' ? 0.92 : (currentPhase === 'dusk' ? 0.68 : 0.30);
      for (let i = 0; i < candleHalos.length; i++) {
        const h = candleHalos[i];
        const pulse = 0.90 + 0.14 * Math.sin(t * 6.0 + h.phase);
        h.sprite.scale.set(h.baseScale * pulse, h.baseScale * pulse, 1);
        h.sprite.material.opacity = haloOp * pulse;
      }
      if (seasonCtx) stepSeasonContext(seasonCtx, t, currentPhase, skyDome);

      if (monkMode && monkGroup) {
        const fwdX = Math.cos(monkLook.yaw), fwdZ = Math.sin(monkLook.yaw);
        const rightX = -fwdZ, rightZ = fwdX;
        let mx = 0, mz = 0;
        if (keys.forward) { mx += fwdX; mz += fwdZ; }
        if (keys.back)    { mx -= fwdX; mz -= fwdZ; }
        if (keys.right)   { mx += rightX; mz += rightZ; }
        if (keys.left)    { mx -= rightX; mz -= rightZ; }
        const len = Math.hypot(mx, mz);
        let bobY = 0;
        if (len > 0.01) {
          const speed = spawn.speed || 0.34;
          const bx = spawn.boundsX || [-120, 120];
          const bz = spawn.boundsZ || [-90, 90];
          const candX = Math.max(bx[0], Math.min(bx[1], monkPos.x + (mx / len) * speed));
          const candZ = Math.max(bz[0], Math.min(bz[1], monkPos.z + (mz / len) * speed));
          /* Axis-separated sliding collision against solid piers/walls */
          if (!isBlockedForMonk(candX, monkPos.z, monkPos.y, monkPhysics.obstacles)) monkPos.x = candX;
          if (!isBlockedForMonk(monkPos.x, candZ, monkPos.y, monkPhysics.obstacles)) monkPos.z = candZ;
          monkPos.yaw = Math.atan2(mz, mx);
          const groundY = sampleMonkFloorY(monkPos.x, monkPos.z, monkPos.y, monkPhysics.floors);
          monkPos.y += (groundY - monkPos.y) * 0.22;
          monkWalkPhase += 0.24;
          bobY = Math.abs(Math.sin(monkWalkPhase)) * 0.09;
          const stepCycle = Math.floor(monkWalkPhase / Math.PI);
          if (stepCycle !== lastStepCycle) {
            lastStepCycle = stepCycle;
            if (P.AUDIO && typeof P.AUDIO.playFootstep === 'function') P.AUDIO.playFootstep();
          }
        }
        monkGroup.position.set(monkPos.x, monkPos.y + bobY, monkPos.z);
        monkGroup.rotation.y = -monkPos.yaw;

        const camDist = 6.2;
        const camH = monkPos.y + 2.4 + monkLook.pitch * 3.4 + bobY * 0.6;
        camera.position.lerp(new THREE.Vector3(monkPos.x - fwdX * camDist, camH, monkPos.z - fwdZ * camDist), 0.16);
        camera.lookAt(monkPos.x + fwdX * 7, monkPos.y + 1.7 - monkLook.pitch * 2.0, monkPos.z + fwdZ * 7);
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

      updateDynamicShadowFrustum();
      renderer.render(scene, camera);
      updateHotspotPins();
    }

    function bindUiOnce() {
      if (uiBound) return;
      const shrine = (P.DATA && P.DATA.getShrineById(id)) || {
        name: spec.title || id,
        dedication: spec.dedication || ''
      };
      viewEl = buildViewSection(id, shrine, spec, vpEntries, defaultKey);
      const hostEl = viewEl.querySelector('.durham-canvas-host');

      orbit.target = new THREE.Vector3(initialVp.target[0], initialVp.target[1], initialVp.target[2]);
      orbit.tTarget = orbit.target.clone();

      /* Attach pointer/wheel controls to hostEl (stays valid across shared canvas moves!) */
      hostEl.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
      hostEl.addEventListener('pointerdown', function (ev) {
        lastPX = ev.clientX; lastPY = ev.clientY;
        try { hostEl.setPointerCapture(ev.pointerId); } catch (e) {}
        if (monkMode) dragMode = 'monk';
        else if (ev.button === 2 || ev.shiftKey) dragMode = 'pan';
        else dragMode = 'orbit';
      });
      hostEl.addEventListener('pointermove', function (ev) {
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
      hostEl.addEventListener('pointerup', stopDrag);
      hostEl.addEventListener('pointercancel', stopDrag);
      hostEl.addEventListener('wheel', function (ev) {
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
      global.addEventListener('resize', function () { if (active) resizeViewport(); });

      /* Viewpoint, Layer, Ghost Walls, Hotspots & Monk Mode buttons */
      viewEl.querySelectorAll('.vp-btn[data-vp]').forEach(function (btn) {
        btn.addEventListener('click', function () { setViewpoint(btn.getAttribute('data-vp')); });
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

      /* Toggleable 3D Brass Hotspots */
      const hsLayer = viewEl.querySelector('.hotspot-layer');
      const hsPop = viewEl.querySelector('.hotspot-popover');
      const hsToggleBtn = viewEl.querySelector('[data-action="hotspots-toggle"]');
      hotspotEls = [];
      if (hsLayer && hsPop) {
        hotspots.forEach(function (hs, idx) {
          const pin = document.createElement('button');
          pin.type = 'button';
          pin.className = 'hotspot-pin';
          pin.title = hs.title;
          pin.innerHTML = '<span class="hotspot-num">' + (idx + 1) + '</span><span class="hotspot-lbl">' + hs.title + '</span>';
          pin.addEventListener('click', function (ev) {
            ev.stopPropagation();
            activeHotspot = hs;
            hsPop.querySelector('.hotspot-title').textContent = hs.title;
            hsPop.querySelector('.hotspot-note').textContent = hs.note;
            hsPop.classList.remove('hidden');
          });
          hsLayer.appendChild(pin);
          hotspotEls.push(pin);
        });
        hsPop.querySelector('[data-action="hotspot-close"]').addEventListener('click', function () {
          hsPop.classList.add('hidden');
        });
        hsPop.querySelector('[data-action="hotspot-focus"]').addEventListener('click', function () {
          if (!activeHotspot) return;
          if (activeHotspot.vpKey && viewpoints[activeHotspot.vpKey]) {
            setViewpoint(activeHotspot.vpKey);
          } else {
            if (monkMode) setMonkMode(false);
            orbit.tTarget.set(activeHotspot.pos[0], activeHotspot.pos[1], activeHotspot.pos[2]);
            orbit.tRadius = Math.min(orbit.tRadius, 42);
            orbit.tPhi = 1.18;
          }
        });
      }
      if (hsToggleBtn && hsLayer) {
        hsToggleBtn.addEventListener('click', function () {
          hotspotsVisible = !hotspotsVisible;
          hsToggleBtn.classList.toggle('active', hotspotsVisible);
          hsLayer.classList.toggle('hidden', !hotspotsVisible);
          if (!hotspotsVisible && hsPop) hsPop.classList.add('hidden');
          updateHotspotPins();
        });
      }

      const monkBtn = viewEl.querySelector('[data-action="monk-mode"]');
      if (monkBtn) monkBtn.addEventListener('click', function () { setMonkMode(!monkMode); });

      viewEl.querySelectorAll('.monk-dpad button[data-move]').forEach(function (btn) {
        const dir = btn.getAttribute('data-move');
        btn.addEventListener('pointerdown', function () { keys[dir] = true; });
        const stop = function () { keys[dir] = false; };
        btn.addEventListener('pointerup', stop);
        btn.addEventListener('pointerleave', stop);
        btn.addEventListener('pointercancel', stop);
      });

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
        pop.querySelector('[data-action="saint-close"]').addEventListener('click', function () { pop.classList.add('hidden'); });
        pop.querySelector('[data-action="saint-next"]').addEventListener('click', function () {
          if (activeSaintIdx >= 0) { activeQuoteIdx++; renderSaint(activeSaintIdx); }
        });
      }

      uiBound = true;
    }

    function buildSceneInstance() {
      if (sceneBuilt || typeof THREE === 'undefined') return;
      const renderer = getSharedRenderer();
      const hostEl = viewEl.querySelector('.durham-canvas-host');
      if (renderer.domElement.parentNode !== hostEl) {
        hostEl.appendChild(renderer.domElement);
      }

      shellGroups = {};
      shellTargets = {};
      camera = new THREE.PerspectiveCamera(46, global.innerWidth / global.innerHeight, 0.4, 980);
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0xcbdbe8, 0.0013);

      hemiLight = new THREE.HemisphereLight(0xfff8eb, 0x495b3e, 0.78);
      scene.add(hemiLight);

      sunLight = new THREE.DirectionalLight(0xfff3d8, 1.24);
      sunLight.position.set(100, 155, 76);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.bias = -0.0004;
      sunLight.shadow.normalBias = 0.06;
      sunLight.shadow.camera.near = 18;
      sunLight.shadow.camera.far = 480;
      const sd = 155;
      sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
      sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
      scene.add(sunLight);
      scene.add(sunLight.target);

      fillLight = new THREE.DirectionalLight(0xadc6e0, 0.26);
      fillLight.position.set(-70, 85, -55);
      scene.add(fillLight);

      skyDome = createAtmosphericSkyDome();
      scene.add(skyDome.mesh);

      sunMesh = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffe69c }));
      sunMesh.position.set(180, 160, -140); scene.add(sunMesh);
      moonMesh = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 20), new THREE.MeshBasicMaterial({ color: 0xf4f0d8 }));
      moonMesh.position.set(-165, 145, -155); scene.add(moonMesh);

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
        ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
      }

      const body = new THREE.Group();
      roofGroup = new THREE.Group();
      roofGroup.visible = toggleStartsVisible;
      body.add(roofGroup);
      scene.add(body);

      candleLights = [];
      candleHalos = [];
      const waxMat = new THREE.MeshBasicMaterial({ color: 0xf7efd8 });
      const haloTex = getSharedCandleHaloTex();
      function addCandle(x, y, z, withLight, baseIntensity, height) {
        const h = height || 0.7;
        const taper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, h, 8), waxMat);
        taper.position.set(x, y - h / 2, z); body.add(taper);
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mat.flame);
        flame.position.set(x, y + 0.08, z); body.add(flame);
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: haloTex, transparent: true, opacity: 0.45,
          blending: THREE.AdditiveBlending, depthWrite: false
        }));
        const bScale = withLight ? 2.5 : 1.7;
        halo.position.set(x, y + 0.14, z); halo.scale.set(bScale, bScale, 1); body.add(halo);
        candleHalos.push({ sprite: halo, baseScale: bScale, phase: candleHalos.length * 1.17 });
        if (withLight) {
          const pl = new THREE.PointLight(0xffa93b, 0.6, 42, 1.45);
          pl.position.set(x, y + 1.0, z); body.add(pl);
          candleLights.push({ light: pl, base: baseIntensity || 2.4, phase: candleLights.length * 1.35 });
        }
      }

      spec.build({
        scene: scene, body: body, roof: roofGroup, mat: mat,
        addBox: addBox, addSpire: addSpire, addShellBox: addShellBox, addShellMesh: addShellMesh,
        addCandle: addCandle, createGableRoof: createGableRoof, createLeanToRoof: createLeanToRoof,
        createRibArch: createRibArch, makeAshlarTexture: makeAshlarTexture,
        makeStainedGlassTexture: makeStainedGlassTexture, makeIncisedPierTexture: makeIncisedPierTexture,
        makeChequeredFloorTexture: makeChequeredFloorTexture, makeRubensTexture: makeRubensTexture,
        makeGospelsFolioTexture: makeGospelsFolioTexture
      });
      Object.keys(shellGroups).forEach(function (name) { body.add(shellGroups[name].group); });

      seasonCtx = createSeasonContext(scene);
      seasonCtx.targetProgress = currentSeasonProgress;
      seasonCtx.currentProgress = currentSeasonProgress;
      enhancePrecinctAndAtmosphere(scene, body, !!spec.customGround, seasonCtx, id);
      stainedGlassMats = [];
      enhanceSceneMaterials(scene, renderer, stainedGlassMats, seasonCtx, id);
      monkPhysics = buildMonkPhysics(body, scene);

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
        monkPos.y = sampleMonkFloorY(monkPos.x, monkPos.z, 0.5, monkPhysics.floors);
        monkGroup.position.set(monkPos.x, monkPos.y, monkPos.z);
        scene.add(monkGroup);
      }

      applyPhaseLighting(currentPhase);
      setViewpoint(defaultKey);
      sceneBuilt = true;
    }

    function disposeSceneInstance() {
      if (!sceneBuilt) return;
      disposeSceneTree(scene);
      scene = camera = hemiLight = sunLight = fillLight = skyDome = sunMesh = moonMesh = starField = roofGroup = monkGroup = monkLanternLight = seasonCtx = null;
      candleLights = []; candleHalos = []; stainedGlassMats = [];
      shellGroups = {}; shellTargets = {}; monkPhysics = { obstacles: [], floors: [] };
      sceneBuilt = false;
    }

    const controller = {
      enter: function (phase, seasonProgress) {
        currentPhase = phase || currentPhase;
        if (typeof seasonProgress === 'number') currentSeasonProgress = seasonProgress;
        bindUiOnce();
        buildSceneInstance();
        active = true;
        _activeTickFn = tick;
        startSharedLoop();

        if (viewEl) {
          viewEl.classList.add('active');
          const bar = viewEl.querySelector('.durham-bottom-bar');
          const barToggle = viewEl.querySelector('.durham-bar-toggle');
          const barLabel = viewEl.querySelector('.durham-bar-toggle-label');
          if (bar) bar.classList.add('collapsed');
          if (barToggle) barToggle.setAttribute('aria-expanded', 'false');
          if (barLabel) barLabel.textContent = 'Show Controls ▴';

          /* Update Pilgrimage Route "Next Stop" pill if a trail is active */
          const nextEl = viewEl.querySelector('[data-role="next-stop"]');
          if (nextEl && P.APP && typeof P.APP.getNextPilgrimageStop === 'function') {
            const nxt = P.APP.getNextPilgrimageStop(id);
            if (nxt) {
              nextEl.href = '#shrine/' + nxt.id;
              nextEl.textContent = 'Next Stop: ' + nxt.name + ' →';
              nextEl.classList.remove('hidden');
            } else {
              nextEl.classList.add('hidden');
            }
          }
        }
        if (P.AUDIO && typeof P.AUDIO.setEnvironment === 'function') {
          P.AUDIO.setEnvironment(SHRINE_ARCHETYPES[id] || 'close');
        }
        applyPhaseLighting(currentPhase);
        global.requestAnimationFrame(resizeViewport);
      },
      leave: function () {
        if (!active && !sceneBuilt) return;
        active = false;
        if (_activeTickFn === tick) _activeTickFn = null;
        setMonkMode(false);
        hotspotsVisible = false;
        if (viewEl) {
          viewEl.classList.remove('active');
          const hsL = viewEl.querySelector('.hotspot-layer');
          const hsP = viewEl.querySelector('.hotspot-popover');
          const hsB = viewEl.querySelector('[data-action="hotspots-toggle"]');
          if (hsL) hsL.classList.add('hidden');
          if (hsP) hsP.classList.add('hidden');
          if (hsB) hsB.classList.remove('active');
        }
        disposeSceneInstance();
        if (P.AUDIO && typeof P.AUDIO.setEnvironment === 'function') P.AUDIO.setEnvironment('map');
      },
      setPhase: function (phase) {
        currentPhase = phase;
        if (sceneBuilt) applyPhaseLighting(phase);
      },
      setSeason: function (seasonProgress) {
        if (typeof seasonProgress !== 'number') return;
        currentSeasonProgress = seasonProgress;
        if (seasonCtx) seasonCtx.targetProgress = seasonProgress;
      }
    };

    P.SCENES[id] = controller;
    if (id === 'durham') P.DURHAM = controller;
    return controller;
  }

  P.SCENE_HOST = {
    register: register,
    realism: {
      makeAshlarTexture: makeAshlarTexture,
      createAtmosphericSkyDome: createAtmosphericSkyDome,
      createEnvMapManager: createEnvMapManager,
      enhanceSceneMaterials: enhanceSceneMaterials,
      enhancePrecinctAndAtmosphere: enhancePrecinctAndAtmosphere,
      createSeasonContext: createSeasonContext,
      stepSeasonContext: stepSeasonContext,
      getSharedCandleHaloTex: getSharedCandleHaloTex,
      addSpire: addSpire
    }
  };
})(window);
