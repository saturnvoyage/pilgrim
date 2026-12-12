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

  /* Smooth Multi-Octave Value Noise & fBm Helpers (Eliminates Flat Procedural Rectangles) */
  function hash2D(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function smoothNoise2D(x, y, period) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const p = period || 64;
    const x0 = ((ix % p) + p) % p, x1 = (x0 + 1) % p;
    const y0 = ((iy % p) + p) % p, y1 = (y0 + 1) % p;
    const a = hash2D(x0, y0), b = hash2D(x1, y0);
    const c = hash2D(x0, y1), d = hash2D(x1, y1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbmTileable(u, v, baseFreq) {
    const f = baseFreq || 8;
    return (
      smoothNoise2D(u * f,     v * f,     f) * 0.52 +
      smoothNoise2D(u * f * 2, v * f * 2, f * 2) * 0.28 +
      smoothNoise2D(u * f * 4, v * f * 4, f * 4) * 0.14 +
      smoothNoise2D(u * f * 8, v * f * 8, f * 8) * 0.06
    );
  }

  function getSharedAshlarDetailMaps(repeatX, repeatY) {
    const key = (repeatX || 3) + 'x' + (repeatY || 3);
    if (_ashlarDetailCache[key]) return _ashlarDetailCache[key];

    const sz = 512;
    const bc = document.createElement('canvas'); bc.width = sz; bc.height = sz;
    const bg = bc.getContext('2d');
    const rc = document.createElement('canvas'); rc.width = sz; rc.height = sz;
    const rg = rc.getContext('2d');

    const bImg = bg.createImageData(sz, sz);
    const rImg = rg.createImageData(sz, sz);
    const bd = bImg.data, rd = rImg.data;
    const rows = 10, cols = 5;

    for (let y = 0; y < sz; y++) {
      const v = y / sz;
      for (let x = 0; x < sz; x++) {
        const u = x / sz;
        /* Tileable fBm mineral surface roughness & organic joint wobble */
        const nMacro = fbmTileable(u, v, 8);
        const nFine  = smoothNoise2D(u * 48, v * 48, 48);
        const wobbleY = (nMacro - 0.5) * 0.012;
        const vy = ((v + wobbleY) * rows + rows) % rows;
        const row = Math.floor(vy);
        const fy = vy - row;

        const wobbleX = (smoothNoise2D(u * 12, v * 12, 12) - 0.5) * 0.014;
        const vx = ((u + wobbleX + (row % 2) * 0.5 / cols) * cols + cols) % cols;
        const col = Math.floor(vx);
        const fx = vx - col;

        /* Recessed hand-laid mortar joints + dressed stone bevels */
        const dyEdge = Math.min(fy, 1.0 - fy);
        const dxEdge = Math.min(fx, 1.0 - fx) * 1.9;
        const edgeDist = Math.min(dyEdge, dxEdge);
        const mortarMask = edgeDist < 0.045 ? (edgeDist / 0.045) : 1.0;
        const bevel = edgeDist < 0.12 ? (0.72 + 0.28 * ((edgeDist - 0.045) / 0.075)) : 1.0;

        const blkH = 0.68 + hash2D(row + 11, col + 23) * 0.22;
        const spall = nFine < 0.18 ? -0.14 : 0.0;
        let hVal = (blkH * bevel + (nMacro - 0.5) * 0.20 + (nFine - 0.5) * 0.14 + spall) * mortarMask;
        hVal = Math.max(0.08, Math.min(1.0, hVal));

        let rVal = mortarMask < 0.99 ? 0.96 : (0.74 + (1.0 - nMacro) * 0.16 + (nFine - 0.5) * 0.08);
        rVal = Math.max(0.45, Math.min(1.0, rVal));

        const idx = (y * sz + x) * 4;
        const hb = Math.round(hVal * 255);
        const rb = Math.round(rVal * 255);
        bd[idx] = bd[idx + 1] = bd[idx + 2] = hb; bd[idx + 3] = 255;
        rd[idx] = rd[idx + 1] = rd[idx + 2] = rb; rd[idx + 3] = 255;
      }
    }
    bg.putImageData(bImg, 0, 0);
    rg.putImageData(rImg, 0, 0);

    const normalTex = heightCanvasToNormalTexture(bc, 2.75, repeatX || 3, repeatY || 3);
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
          const h = 180 + Math.floor(hash2D(r + 5, col + 19) * 48);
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
          grad.addColorStop(0, '#f4f4f4'); grad.addColorStop(0.7, '#b4b4b4'); grad.addColorStop(1, '#323232');
          bg.fillStyle = grad;
          bg.beginPath(); bg.ellipse(jx, jy, rx, ry, hash2D(x + 1, y + 2) * 3.1, 0, Math.PI * 2); bg.fill();
          rg.fillStyle = '#686868';
          rg.beginPath(); rg.ellipse(jx, jy, rx * 0.8, ry * 0.8, 0, 0, Math.PI * 2); rg.fill();
        }
      }
    } else {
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
    for (let i = 0; i < 2400; i++) {
      const px = (i * 199 + 7) % sz, py = (i * 307 + 19) % sz;
      bg.fillStyle = i % 2 === 0 ? 'rgba(245,245,245,0.20)' : 'rgba(25,25,25,0.22)';
      bg.fillRect(px, py, 2, 2);
    }

    const normalTex = heightCanvasToNormalTexture(bc, family === 'flint' ? 3.2 : 2.7, repeatX || 3, repeatY || 3);
    const roughTex = new THREE.CanvasTexture(rc);
    roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;
    roughTex.repeat.set(repeatX || 3, repeatY || 3);
    _regionalDetailCache[key] = { normalMap: normalTex, roughnessMap: roughTex };
    return _regionalDetailCache[key];
  }

  /* Soft Foliage Albedo+Bump Breakup Texture for Volumetric Normal-Smoothed Tree Crowns */
  function getSharedLeafCardTex() {
    if (_sharedLeafCardTex) return _sharedLeafCardTex;
    const sz = 256;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = '#c4ccc0'; g.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 520; i++) {
      const lx = hash2D(i, 1) * sz, ly = hash2D(i, 2) * sz;
      const lr = 7 + hash2D(i, 3) * 14;
      const v = 135 + Math.floor(hash2D(i, 4) * 115);
      g.fillStyle = 'rgb(' + v + ',' + Math.min(255, v + 8) + ',' + Math.max(105, v - 12) + ')';
      g.beginPath();
      g.ellipse(lx, ly, lr, lr * 0.65, hash2D(i, 5) * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    _sharedLeafCardTex = tex;
    return _sharedLeafCardTex;
  }

  /* Procedural Cobblestone Paving Texture (Urban Precincts) */
  function getSharedCobbleTex() {
    if (_sharedCobbleTex) return _sharedCobbleTex;
    const sz = 256;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = '#4c4944'; g.fillRect(0, 0, sz, sz);
    const bc = document.createElement('canvas'); bc.width = sz; bc.height = sz;
    const bg = bc.getContext('2d');
    bg.fillStyle = '#323232'; bg.fillRect(0, 0, sz, sz);
    for (let r = 0; r < 16; r++) {
      const y = r * 16, off = (r % 2) * 12;
      for (let col = -1; col < 12; col++) {
        const x = col * 24 + off;
        const v = 104 + Math.floor(hash2D(r, col) * 48);
        g.fillStyle = 'rgb(' + v + ',' + (v - 4) + ',' + (v - 10) + ')';
        g.fillRect(x + 2, y + 2, 20, 12);
        bg.fillStyle = 'rgb(' + (168 + (v % 55)) + ',' + (168 + (v % 55)) + ',' + (168 + (v % 55)) + ')';
        bg.fillRect(x + 2, y + 2, 20, 12);
      }
    }
    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(16, 12);
    map.encoding = THREE.sRGBEncoding;
    const norm = heightCanvasToNormalTexture(bc, 2.2, 16, 12);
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
    g.fillStyle = '#473628';
    for (let y = 0; y < 256; y += 84) g.fillRect(0, y, 256, 7);
    for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 6, 256);
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 4; col++) {
        const wx = col * 64 + 18, wy = r * 84 + 22;
        g.fillStyle = '#3b3736'; g.fillRect(wx, wy, 28, 38);
        if ((r + col) % 2 === 0) {
          eg.fillStyle = '#ffbe5e'; eg.fillRect(wx + 3, wy + 3, 22, 32);
        }
      }
    }
    const map = new THREE.CanvasTexture(c); map.encoding = THREE.sRGBEncoding;
    const emissiveMap = new THREE.CanvasTexture(em); emissiveMap.encoding = THREE.sRGBEncoding;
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
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    _sharedTuftTex = tex;
    return _sharedTuftTex;
  }

  /* Smooth Multi-Octave fBm Fractured Ashlar Stonework (Eliminates Drawn-Block Look) */
  function makeAshlarTexture(baseHex, lineHex, repeatX, repeatY) {
    const sz = 512;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const baseCol = new THREE.Color(baseHex || '#cbb896');
    const br = baseCol.r * 255, bgc = baseCol.g * 255, bb = baseCol.b * 255;

    const img = g.createImageData(sz, sz);
    const dst = img.data;
    const rows = 10, cols = 5;

    for (let y = 0; y < sz; y++) {
      const v = y / sz;
      for (let x = 0; x < sz; x++) {
        const u = x / sz;
        const nMacro = fbmTileable(u, v, 8);
        const nFine  = smoothNoise2D(u * 48, v * 48, 48);
        const wobbleY = (nMacro - 0.5) * 0.012;
        const vy = ((v + wobbleY) * rows + rows) % rows;
        const row = Math.floor(vy);
        const fy = vy - row;

        const wobbleX = (smoothNoise2D(u * 12, v * 12, 12) - 0.5) * 0.014;
        const vx = ((u + wobbleX + (row % 2) * 0.5 / cols) * cols + cols) % cols;
        const col = Math.floor(vx);
        const fx = vx - col;

        const dyEdge = Math.min(fy, 1.0 - fy);
        const dxEdge = Math.min(fx, 1.0 - fx) * 1.9;
        const edgeDist = Math.min(dyEdge, dxEdge);
        const isMortar = edgeDist < 0.042;

        /* Per-stone mineral temperature shift (warm ochre vs cool limestone) + bedding strata */
        const blkSeed = hash2D(row + 3, col + 17);
        const blkTone = 0.87 + blkSeed * 0.24;
        const warmShift = (hash2D(row + 19, col + 5) - 0.5) * 14;
        const strata = Math.sin((fy * 3.14 + blkSeed * 4.0) * 3.0) * 0.035;
        const rainStreak = smoothNoise2D(u * 16, v * 2, 16);
        const lichen = (nMacro > 0.68 && nFine > 0.62) ? 0.14 : 0.0;

        let mul = blkTone + (nMacro - 0.5) * 0.18 + (nFine - 0.5) * 0.10 + strata - (1.0 - rainStreak) * 0.06;
        if (fy < 0.09) mul += 0.04; // Subtle dressed top highlight
        if (fy > 0.91) mul -= 0.05; // Subtle lower mortar overhang shadow

        let rr = br * mul + warmShift;
        let gg = bgc * mul + warmShift * 0.45;
        let bbv = bb * mul - warmShift * 0.65;

        if (lichen > 0) {
          rr = rr * (1 - lichen) + 108 * lichen;
          gg = gg * (1 - lichen) + 116 * lichen;
          bbv = bbv * (1 - lichen) + 74 * lichen;
        }
        if (isMortar) {
          rr *= 0.64; gg *= 0.63; bbv *= 0.60;
        }

        const idx = (y * sz + x) * 4;
        dst[idx]     = Math.max(0, Math.min(255, Math.round(rr)));
        dst[idx + 1] = Math.max(0, Math.min(255, Math.round(gg)));
        dst[idx + 2] = Math.max(0, Math.min(255, Math.round(bbv)));
        dst[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 3, repeatY || 3);
    tex.encoding = THREE.sRGBEncoding;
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
    rg.fillStyle = '#a4a4a4'; rg.fillRect(0, 0, sz, sz);

    /* Standing-seam medieval sheet-lead ribs + oxidized mottled patina */
    for (let x = 0; x < sz; x += 24) {
      bg.fillStyle = '#f2f2f2'; bg.fillRect(x, 0, 3, sz);
      bg.fillStyle = '#3a3a3a'; bg.fillRect(x + 3, 0, 2, sz);
      rg.fillStyle = '#787878'; rg.fillRect(x, 0, 4, sz);
    }
    for (let y = 0; y < sz; y += 64) {
      bg.fillStyle = '#4c4c4c'; bg.fillRect(0, y, sz, 2);
    }
    for (let i = 0; i < 850; i++) {
      const px = (i * 73) % sz, py = (i * 139) % sz;
      rg.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(48,48,48,0.16)';
      rg.fillRect(px, py, 7, 5);
    }

    const normal = heightCanvasToNormalTexture(bc, 2.2, 6, 4);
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
    const img = g.createImageData(sz, sz);
    const d = img.data;
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const u = x / sz, v = y / sz;
        const n = fbmTileable(u, v, 10);
        const blade = smoothNoise2D(u * 64, v * 64, 64);
        const m = 0.78 + n * 0.26 + (blade - 0.5) * 0.16;
        const idx = (y * sz + x) * 4;
        d[idx]     = Math.min(255, Math.round(236 * m));
        d[idx + 1] = Math.min(255, Math.round(248 * m));
        d[idx + 2] = Math.min(255, Math.round(218 * m));
        d[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(16, 16);
    tex.encoding = THREE.sRGBEncoding;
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
    const normal = heightCanvasToNormalTexture(c, 1.5, 14, 14);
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
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    _sharedCandleHaloTex = tex;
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
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    _sharedFloorPoolTex = tex;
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

  /* World-Space Box, Extrude (Roofs) & Cylinder/Lathe UV Rescaler */
  function applyWorldBoxUVs(mesh, mapTex) {
    if (!mesh || !mesh.geometry) return;
    if (mesh.geometry.userData && mesh.geometry.userData._worldUVs) return;
    const geo = mesh.geometry;
    const uv = geo.attributes.uv;
    if (!uv) return;
    const rx = (mapTex && mapTex.repeat && mapTex.repeat.x) ? mapTex.repeat.x : 1;
    const ry = (mapTex && mapTex.repeat && mapTex.repeat.y) ? mapTex.repeat.y : 1;

    if (geo.type === 'BoxGeometry' && mapTex && mapTex.wrapS === THREE.RepeatWrapping && uv.count === 24) {
      const p = geo.parameters;
      if (!p || !p.width || !p.height || !p.depth) return;
      const tileMeters = 13.5;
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
      geo.userData = geo.userData || {};
      geo.userData._worldUVs = true;
    } else if (geo.type === 'ExtrudeGeometry') {
      /* Normalize ExtrudeGeometry (pitched gable & lean-to roofs) to real-world meter scale */
      const pos = geo.attributes.position;
      const tileM = 12.0;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        uv.setXY(i, vx / (tileM * rx), (Math.abs(vz) + vy) / (tileM * ry));
      }
      uv.needsUpdate = true;
      geo.userData = geo.userData || {};
      geo.userData._worldUVs = true;
    } else if (geo.type === 'CylinderGeometry' && mapTex && mapTex.wrapS === THREE.RepeatWrapping) {
      const p = geo.parameters;
      if (!p || !p.height) return;
      const rAvg = ((p.radiusTop || 1) + (p.radiusBottom || 1)) * 0.5;
      const circ = Math.max(2.0, Math.PI * 2 * rAvg);
      const su = circ / (13.5 * rx);
      const sv = p.height / (13.5 * ry);
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
      }
      uv.needsUpdate = true;
      geo.userData = geo.userData || {};
      geo.userData._worldUVs = true;
    }
  }

  /* Shelter-Aware Architectural Shader Hook: Macro Weathering, Ground Damp,
     Exterior Rain Wetness, Snow & Subtle Dressed-Stone Edge-Bevel/Cavity Relief */
  function injectArchitecturalShader(material, sharedUniforms, allowDamp, allowSnow) {
    if (!material || !sharedUniforms || material.userData._pilgrimShader) return;
    material.userData._pilgrimShader = true;
    material.customProgramCacheKey = function () {
      return 'pilgrim-pbr3-' + (allowDamp ? 'd' : '0') + (allowSnow ? 's' : '0');
    };
    material.onBeforeCompile = function (shader) {
      shader.uniforms.uSnowAmount = sharedUniforms.uSnowAmount;
      shader.uniforms.uWetness    = sharedUniforms.uWetness;
      shader.uniforms.uSeasonTint = sharedUniforms.uSeasonTint;
      shader.uniforms.uHasShelter = sharedUniforms.uHasShelter;
      shader.uniforms.uShelterMin = sharedUniforms.uShelterMin;
      shader.uniforms.uShelterMax = sharedUniforms.uShelterMax;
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
        '/* Upgrade #5: Cavity darkening under overhangs/eaves + subtle dressed stone rim highlight */',
        'float pSoffit = smoothstep(-0.08, -0.55, vPilgrimWorldNorm.y);',
        'float pCoping = smoothstep(0.62, 0.96, vPilgrimWorldNorm.y) * smoothstep(2.0, 14.0, vPilgrimWorldPos.y);',
        'diffuseColor.rgb *= uSeasonTint * pWeather * (1.0 - pSoffit * 0.28 + pCoping * 0.08);',
        'float pInXZ = step(uShelterMin.x, vPilgrimWorldPos.x) * step(vPilgrimWorldPos.x, uShelterMax.x) * step(uShelterMin.z, vPilgrimWorldPos.z) * step(vPilgrimWorldPos.z, uShelterMax.z);',
        'float pExposed = 1.0 - (uHasShelter * pInXZ * step(vPilgrimWorldPos.y, uShelterMin.y));'
      ];
      if (allowDamp) {
        fragSnippet.push(
          'float pDamp = (1.0 - smoothstep(0.0, 2.9, vPilgrimWorldPos.y)) * step(-0.6, vPilgrimWorldPos.y);',
          'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.64, 0.70, 0.58), pDamp * 0.48);',
          'diffuseColor.rgb *= (1.0 - uWetness * pExposed * 0.25);'
        );
      } else {
        fragSnippet.push('diffuseColor.rgb *= (1.0 - uWetness * 0.22);');
      }
      if (allowSnow) {
        const snowExp = allowDamp ? 'pExposed' : '1.0';
        fragSnippet.push(
          'float pSnow = smoothstep(0.40, 0.82, vPilgrimWorldNorm.y) * smoothstep(-1.0, 1.2, vPilgrimWorldPos.y) * uSnowAmount * ' + snowExp + ';',
          'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 0.99), pSnow * 0.86);'
        );
      }
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', [
          '#include <common>',
          'uniform float uSnowAmount;',
          'uniform float uWetness;',
          'uniform vec3 uSeasonTint;',
          'uniform float uHasShelter;',
          'uniform vec3 uShelterMin;',
          'uniform vec3 uShelterMax;',
          'varying vec3 vPilgrimWorldPos;',
          'varying vec3 vPilgrimWorldNorm;'
        ].join('\n'))
        .replace('#include <map_fragment>', fragSnippet.join('\n'))
        .replace('#include <roughnessmap_fragment>', [
          '#include <roughnessmap_fragment>',
          'float pWetExp = ' + (allowDamp ? 'pExposed' : '1.0') + ';',
          'roughnessFactor = mix(roughnessFactor, max(0.18, roughnessFactor * 0.46), uWetness * pWetExp);'
        ].join('\n'));
    };
    material.needsUpdate = true;
  }

  /* Upgrade #4: Multi-Scale World-Space Meadow & Hillside Terrain Shader */
  function injectTerrainShader(material, sharedUniforms) {
    if (!material || !sharedUniforms || material.userData._pilgrimTerrain) return;
    material.userData._pilgrimTerrain = true;
    material.customProgramCacheKey = function () { return 'pilgrim-terrain-v1'; };
    material.onBeforeCompile = function (shader) {
      shader.uniforms.uSnowAmount = sharedUniforms.uSnowAmount;
      shader.uniforms.uWetness    = sharedUniforms.uWetness;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTerrWorldPos;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTerrWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', [
          '#include <common>',
          'uniform float uSnowAmount;',
          'uniform float uWetness;',
          'varying vec3 vTerrWorldPos;',
          'float tHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
          'float tNoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(tHash(i),tHash(i+vec2(1.0,0.0)),f.x), mix(tHash(i+vec2(0.0,1.0)),tHash(i+vec2(1.0,1.0)),f.x), f.y); }'
        ].join('\n'))
        .replace('#include <map_fragment>', [
          '#include <map_fragment>',
          'vec2 tp = vTerrWorldPos.xz;',
          'float tn1 = tNoise(tp * 0.022);',
          'float tn2 = tNoise(tp * 0.095 + 7.3);',
          'float tn3 = tNoise(tp * 0.38 - 3.1);',
          'vec3 cloverCol = diffuseColor.rgb * vec3(1.12, 1.18, 0.94);',
          'vec3 dryTurf   = diffuseColor.rgb * vec3(1.14, 1.02, 0.78);',
          'vec3 dampMoss  = diffuseColor.rgb * vec3(0.72, 0.80, 0.66);',
          'vec3 turf = mix(diffuseColor.rgb, cloverCol, smoothstep(0.42, 0.78, tn1) * 0.55);',
          'turf = mix(turf, dryTurf, smoothstep(0.55, 0.85, tn2) * 0.35);',
          'turf = mix(turf, dampMoss, smoothstep(0.25, 0.65, 1.0 - tn1) * 0.35);',
          'turf *= (0.90 + tn3 * 0.20) * (1.0 - uWetness * 0.20);',
          'float snowPatch = smoothstep(0.22, 0.78, tn1 * 0.6 + tn2 * 0.4) * uSnowAmount;',
          'diffuseColor.rgb = mix(turf, vec3(0.84, 0.88, 0.93), snowPatch * 0.72);'
        ].join('\n'))
        .replace('#include <roughnessmap_fragment>', [
          '#include <roughnessmap_fragment>',
          'roughnessFactor = mix(roughnessFactor, 0.42, uWetness * 0.65);'
        ].join('\n'));
    };
    material.needsUpdate = true;
  }

  /* Upgrade #2: Physical Atmospheric Sky Dome Shader (Rayleigh/Mie Haze, Solar Disc,
     Analytic Crescent Moon, Twinkling Stars & Lit Drifting Clouds — ZERO Floating Spheres) */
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
        uMoonDir:      { value: new THREE.Vector3(-0.55, 0.52, -0.58).normalize() },
        uSunGlowColor: { value: new THREE.Color(0xfff1cf) },
        uSunGlowAmt:   { value: 0.42 },
        uSunVis:       { value: 1.0 },
        uMoonVis:      { value: 0.0 },
        uStarAmt:      { value: 0.0 },
        uCloudColor:   { value: new THREE.Color(0xf7f4ec) },
        uCloudAmt:     { value: 0.36 },
        uLinearOut:    { value: 1.0 },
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
        'uniform vec3 uMoonDir;',
        'uniform vec3 uSunGlowColor;',
        'uniform float uSunGlowAmt;',
        'uniform float uSunVis;',
        'uniform float uMoonVis;',
        'uniform float uStarAmt;',
        'uniform vec3 uCloudColor;',
        'uniform float uCloudAmt;',
        'uniform float uLinearOut;',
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
        '  /* Mie forward scattering & crisp physical solar disc */',
        '  vec3 sDir = normalize(uSunDir);',
        '  float sunDot = max(dot(d, sDir), 0.0);',
        '  float mieGlow = pow(sunDot, 8.0) * 0.36 + pow(sunDot, 72.0) * 0.65;',
        '  col += uSunGlowColor * mieGlow * uSunGlowAmt;',
        '  if (uSunVis > 0.01) {',
        '    float sunDisc = smoothstep(0.9982, 0.9994, sunDot);',
        '    col += uSunGlowColor * sunDisc * 2.1 * uSunVis;',
        '  }',
        '  /* Analytic crescent moon with lunar halo & subtle earthshine */',
        '  if (uMoonVis > 0.01) {',
        '    vec3 mDir = normalize(uMoonDir);',
        '    float mDot = max(dot(d, mDir), 0.0);',
        '    vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), mDir));',
        '    vec3 mUp = cross(mDir, mRight);',
        '    vec2 mUV = vec2(dot(d - mDir, mRight), dot(d - mDir, mUp));',
        '    float rMain = length(mUV);',
        '    float disc = 1.0 - smoothstep(0.028, 0.032, rMain);',
        '    float cut = 1.0 - smoothstep(0.025, 0.029, length(mUV - vec2(0.012, 0.005)));',
        '    float crescent = clamp(disc - cut * 0.86, 0.0, 1.0);',
        '    float mHalo = pow(mDot, 22.0) * 0.24 + pow(mDot, 180.0) * 0.38;',
        '    col += vec3(0.76, 0.84, 0.98) * mHalo * uMoonVis;',
        '    col += vec3(1.25, 1.22, 1.10) * crescent * uMoonVis;',
        '  }',
        '  /* Multi-layer sharp twinkling procedural starfield at Vespers & Compline */',
        '  if (uStarAmt > 0.01 && d.y > 0.05) {',
        '    vec2 suv = (d.xz / (d.y + 0.35)) * 115.0;',
        '    vec2 cid = floor(suv);',
        '    vec2 cf = fract(suv) - 0.5;',
        '    float rnd = cHash(cid);',
        '    if (rnd > 0.982) {',
        '      float dist = length(cf - (vec2(cHash(cid + 1.7), cHash(cid + 5.3)) - 0.5) * 0.55);',
        '      float tw = 0.65 + 0.35 * sin(uTime * 2.4 + rnd * 90.0);',
        '      float star = smoothstep(0.14, 0.02, dist) * tw * smoothstep(0.05, 0.28, d.y);',
        '      col += vec3(1.15, 1.08, 0.92) * star * uStarAmt;',
        '    }',
        '  }',
        '  /* Multi-octave sunlit drifting clouds */',
        '  if (d.y > 0.03 && uCloudAmt > 0.01) {',
        '    vec2 cuv = (d.xz / (d.y + 0.22)) * 1.45 + vec2(uTime * 0.014, uTime * 0.006);',
        '    float n = cNoise(cuv) * 0.52 + cNoise(cuv * 2.15 + 4.2) * 0.30 + cNoise(cuv * 4.5 - 1.7) * 0.12 + cNoise(cuv * 8.8 + 1.1) * 0.06;',
        '    float mask = smoothstep(0.48, 0.78, n) * smoothstep(0.03, 0.22, d.y) * smoothstep(0.95, 0.42, d.y);',
        '    float rim = smoothstep(0.48, 0.64, n) * (1.0 - smoothstep(0.64, 0.82, n));',
        '    vec3 clCol = mix(uCloudColor * 0.86, uSunGlowColor * 1.12, pow(sunDot, 3.0) * 0.42 + rim * 0.28);',
        '    col = mix(col, clCol, mask * uCloudAmt);',
        '  }',
        '  if (uLinearOut > 0.5) col = pow(max(col, vec3(0.0)), vec3(2.2));',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(520, 28, 18), skyMat);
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
        dome.material.uniforms.uSunVis.value = cfg.sunV ? 1.0 : 0.0;
        dome.material.uniforms.uLinearOut.value = 0.0; // PMREM expects sRGB scene sky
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

  /* Unroofed ruins & open-air shrines where rain/snow fall directly into the nave */
  const UNSEALED_OPEN_IDS = new Set([
    'lindisfarne', 'glastonbury', 'standrews', 'burystedmunds', 'whitby', 'bardsey', 'aylesford'
  ]);

  /* Upgrade #4: Volumetric Normal-Smoothed Organic Crown Geometry (Lush from Aerial & Ground!) */
  let _sharedCrownGeo = null;
  function getVolumetricCrownGeo() {
    if (_sharedCrownGeo) return _sharedCrownGeo;
    const g = new THREE.IcosahedronGeometry(1.0, 2);
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const bump = 1.0 + Math.sin(v.x * 5.2 + v.y * 3.7) * 0.10 + Math.cos(v.z * 5.8 - v.y * 4.1) * 0.09;
      v.multiplyScalar(bump);
      v.y *= 0.84; // Natural broad oak/yew canopy silhouette
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    /* Blend local normal with smooth radial sphere normal so lighting wraps softly like foliage */
    const nVec = new THREE.Vector3(), radVec = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      radVec.fromBufferAttribute(pos, i).normalize();
      nVec.fromBufferAttribute(norm, i).lerp(radVec, 0.78).normalize();
      norm.setXYZ(i, nVec.x, nVec.y, nVec.z);
    }
    norm.needsUpdate = true;
    _sharedCrownGeo = g;
    return _sharedCrownGeo;
  }

  function createBranchCardTree(x, z, scale, trunkMat, leafMat, blossomMat) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const s = scale || 1.0;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.52 * s, 4.3 * s, 7), trunkMat);
    trunk.position.y = 2.15 * s; trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);

    const puffGeo = getVolumetricCrownGeo();
    const lobes = [
      [0.0,  5.6,  0.0, 2.7],
      [-1.5, 4.9,  1.1, 2.0],
      [1.6,  5.0, -0.9, 2.1],
      [-0.8, 5.2, -1.4, 1.9],
      [0.9,  6.7,  0.6, 1.85],
      [-0.4, 7.1, -0.3, 1.6]
    ];
    lobes.forEach(function (l, idx) {
      const mUse = (idx >= 4 && blossomMat) ? blossomMat : leafMat;
      const puff = new THREE.Mesh(puffGeo, mUse);
      puff.position.set(l[0] * s, l[1] * s, l[2] * s);
      puff.scale.setScalar(l[3] * s);
      puff.rotation.y = idx * 1.15;
      puff.castShadow = true; puff.receiveShadow = true;
      g.add(puff);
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
    const crownGeoShared = getVolumetricCrownGeo();
    existingBlobs.forEach(function (blob) {
      if (!blob.parent || blob.userData._clustered) return;
      blob.userData._clustered = true;
      const r = (blob.geometry.parameters && blob.geometry.parameters.radius) ? blob.geometry.parameters.radius : 3.2;
      const cMat = new THREE.MeshStandardMaterial({
        map: leafTex, bumpMap: leafTex, bumpScale: 0.22,
        color: blob.material ? blob.material.color.clone() : new THREE.Color(0x355330),
        roughness: 0.90, metalness: 0.02
      });
      if (seasonCtx && seasonCtx.foliageMats) {
        seasonCtx.foliageMats.push({ mat: cMat, baseColor: cMat.color.clone(), isBlossom: false });
      }
      blob.visible = false;
      [[0,0,0,1.0],[-0.48,-0.16,0.36,0.72],[0.50,-0.14,-0.32,0.70],[0.10,0.42,0.14,0.64]].forEach(function (o) {
        const puff = new THREE.Mesh(crownGeoShared, cMat);
        puff.position.set(blob.position.x + r * o[0], blob.position.y + r * o[1], blob.position.z + r * o[2]);
        puff.scale.setScalar(r * o[3]);
        puff.castShadow = true; puff.receiveShadow = true;
        puff.userData._clustered = true;
        blob.parent.add(puff);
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

    /* 4b. Universal Phase- & Weather-Synced Interior Sun Shafts (Standing Churches Only) */
    if (seasonCtx) {
      seasonCtx.archetype = archetype;
      seasonCtx.isOpenRuin = UNSEALED_OPEN_IDS.has(shrineId);
      if (!seasonCtx.isOpenRuin) {
        const shaftMat = new THREE.MeshBasicMaterial({
          color: 0xffe49e, transparent: true, opacity: 0.0,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
        });
        seasonCtx.sunShaftMats.push(shaftMat);
        const shaftCount = Math.min(3, Math.max(2, Math.floor(spanX / 36)));
        for (let s = 0; s < shaftCount; s++) {
          const sx = box.min.x + spanX * (0.30 + (0.44 * s) / Math.max(1, shaftCount - 1));
          const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 4.2, Math.min(32, maxY * 0.65), 12, 1, true), shaftMat);
          beam.position.set(sx, Math.min(13, maxY * 0.30), (s - 1) * 2.0);
          beam.rotation.z = 1.08;
          bodyGroup.add(beam);
          seasonCtx.sunShaftMeshes.push(beam);
        }
      }
    }

    /* 5. Archetype-Specific Semi-Realistic Surroundings */
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.5, metalness: 0.72 });
    const lanternGlassMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8, emissive: 0xffae3d, emissiveIntensity: 0.55, roughness: 0.2
    });
    if (seasonCtx && seasonCtx.lanternGlassMats) seasonCtx.lanternGlassMats.push(lanternGlassMat);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.94 });
    const leafCardMat = new THREE.MeshStandardMaterial({
      map: leafTex, bumpMap: leafTex, bumpScale: 0.22, color: 0x365430, roughness: 0.90, metalness: 0.02
    });
    const blossomCardMat = new THREE.MeshStandardMaterial({
      map: leafTex, bumpMap: leafTex, bumpScale: 0.20, color: 0x43683b, roughness: 0.88, metalness: 0.02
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

  /* Shelter-Aware Rain Streak System (Single Draw Call via LineSegments) */
  function createRainStreaks(rootScene) {
    const count = 360;
    const pos = new Float32Array(count * 6);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const rx = (Math.random() - 0.5) * 240;
      const ry = Math.random() * 90 + 4;
      const rz = (Math.random() - 0.5) * 240;
      pos[i * 6]     = rx; pos[i * 6 + 1] = ry;       pos[i * 6 + 2] = rz;
      pos[i * 6 + 3] = rx - 0.35; pos[i * 6 + 4] = ry - 2.6; pos[i * 6 + 5] = rz - 0.25;
      spd[i] = 1.45 + Math.random() * 0.75;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xc8daf0, transparent: true, opacity: 0.0, depthWrite: false });
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false;
    lines.visible = false;
    rootScene.add(lines);
    return { lines: lines, geo: geo, mat: mat, pos: pos, spd: spd, count: count };
  }

  function createSeasonContext(rootScene) {
    return {
      uniforms: {
        uSnowAmount: { value: 0.0 },
        uWetness:    { value: 0.0 },
        uSeasonTint: { value: new THREE.Color(1.02, 1.00, 0.96) },
        uHasShelter: { value: 0.0 },
        uShelterMin: { value: new THREE.Vector3(0, 0, 0) },
        uShelterMax: { value: new THREE.Vector3(0, 0, 0) }
      },
      grassMats: [],
      foliageMats: [],
      floorPools: [],
      sunShaftMats: [],
      sunShaftMeshes: [],
      lanternHalos: [],
      lanternGlassMats: [],
      townMats: [],
      foamRing: null,
      birdFlock: null,
      isOpenRuin: false,
      archetype: 'close',
      weatherMode: 'auto',
      effectiveWeather: 'clear',
      baseFogDensity: 0.0012,
      particles: createSeasonParticles(rootScene),
      rain: createRainStreaks(rootScene),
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

    /* Resolve effective weather from manual mode or season ('auto': autumn mist, coastal mist, spring shower) */
    let effW = ctx.weatherMode || 'auto';
    if (effW === 'auto') {
      if (p >= 1.65 && p <= 2.55) effW = 'mist';
      else if (ctx.archetype === 'coastal' && (p >= 2.55 || p < 0.35)) effW = 'mist';
      else effW = 'clear';
    }
    ctx.effectiveWeather = effW;
    const targetWet = effW === 'rain' ? 0.92 : (effW === 'mist' ? 0.34 : 0.0);
    ctx.uniforms.uWetness.value += (targetWet - ctx.uniforms.uWetness.value) * 0.08;

    /* Modulate interior volumetric sun shafts (active Lauds/Sext/early Vespers when clear; off at night or rain/mist) */
    const shaftTarget = (effW === 'rain' || effW === 'mist' || isNight) ? 0.0
      : (phase === 'dawn' ? 0.11 : (phase === 'day' ? 0.085 : 0.04));
    for (let i = 0; i < ctx.sunShaftMats.length; i++) {
      ctx.sunShaftMats[i].opacity = shaftTarget;
      ctx.sunShaftMats[i].color.setHex(phase === 'dawn' ? 0xffd28a : (isDusk ? 0xff9b62 : 0xffe8b0));
    }
    for (let i = 0; i < ctx.sunShaftMeshes.length; i++) {
      ctx.sunShaftMeshes[i].visible = shaftTarget > 0.005;
    }

    /* Modulate scene fog & sky clouds for Mist / Rain */
    if (skyDomeObj && skyDomeObj.sceneRef && skyDomeObj.sceneRef.fog) {
      const fogMult = effW === 'mist' ? 2.55 : (effW === 'rain' ? 1.85 : 1.0);
      const coastBoost = (ctx.archetype === 'coastal' && effW !== 'clear') ? 1.25 : 1.0;
      const desiredFog = ctx.baseFogDensity * fogMult * coastBoost;
      skyDomeObj.sceneRef.fog.density += (desiredFog - skyDomeObj.sceneRef.fog.density) * 0.06;
    }
    if (skyDomeObj && skyDomeObj.material && skyDomeObj.material.uniforms && skyDomeObj.material.uniforms.uCloudAmt) {
      const targetCloud = effW === 'rain' ? 0.82 : (effW === 'mist' ? 0.68 : (isNight ? 0.24 : 0.38));
      skyDomeObj.material.uniforms.uCloudAmt.value += (targetCloud - skyDomeObj.material.uniforms.uCloudAmt.value) * 0.05;
    }

    /* Shelter bounds for clipping snow & rain outside intact roofed interiors */
    const hasSh = ctx.uniforms.uHasShelter.value > 0.5;
    const sMin = ctx.uniforms.uShelterMin.value;
    const sMax = ctx.uniforms.uShelterMax.value;

    /* Animate seasonal drift particles (petals / pollen / leaves / snow) */
    const pt = ctx.particles;
    if (pt) {
      pt.mat.color.copy(a.pColor).lerp(b.pColor, f);
      pt.mat.opacity = (a.pOp + (b.pOp - a.pOp) * f) * (effW === 'rain' ? 0.35 : 1.0);
      pt.mat.size = a.pSize + (b.pSize - a.pSize) * f;
      const spd = a.pSpeedY + (b.pSpeedY - a.pSpeedY) * f;
      const pos = pt.pos, vel = pt.vel;
      for (let i = 0; i < pt.count; i++) {
        const ix = i * 3;
        pos[ix]     += vel[ix] + Math.sin(t * 0.9 + i) * 0.045;
        pos[ix + 1] += vel[ix + 1] * spd;
        pos[ix + 2] += vel[ix + 2] + Math.cos(t * 0.7 + i) * 0.045;
        const hitRoof = hasSh && pos[ix + 1] < sMax.y && pos[ix] > sMin.x && pos[ix] < sMax.x && pos[ix + 2] > sMin.z && pos[ix + 2] < sMax.z;
        if (pos[ix + 1] < 0.6 || hitRoof) {
          pos[ix + 1] = 86 + (i % 12);
          if (hitRoof) {
            pos[ix] = (Math.random() - 0.5) * 260;
            pos[ix + 2] = (Math.random() - 0.5) * 260;
          }
        }
      }
      pt.geo.attributes.position.needsUpdate = true;
    }

    /* Animate shelter-aware rain streaks */
    const rn = ctx.rain;
    if (rn) {
      const showRain = effW === 'rain';
      rn.lines.visible = showRain;
      if (showRain) {
        rn.mat.opacity = isNight ? 0.32 : 0.46;
        const rPos = rn.pos;
        for (let i = 0; i < rn.count; i++) {
          const b6 = i * 6;
          const dy = rn.spd[i];
          rPos[b6]     -= 0.14; rPos[b6 + 1] -= dy; rPos[b6 + 2] -= 0.09;
          rPos[b6 + 3] -= 0.14; rPos[b6 + 4] -= dy; rPos[b6 + 5] -= 0.09;
          const hitRoof = hasSh && rPos[b6 + 4] < sMax.y && rPos[b6] > sMin.x && rPos[b6] < sMax.x && rPos[b6 + 2] > sMin.z && rPos[b6 + 2] < sMax.z;
          if (rPos[b6 + 4] < 0.4 || hitRoof) {
            const nx = (Math.random() - 0.5) * 230;
            const ny = 82 + Math.random() * 18;
            const nz = (Math.random() - 0.5) * 230;
            rPos[b6]     = nx;        rPos[b6 + 1] = ny;       rPos[b6 + 2] = nz;
            rPos[b6 + 3] = nx - 0.35; rPos[b6 + 4] = ny - 2.6; rPos[b6 + 5] = nz - 0.25;
          }
        }
        rn.geo.attributes.position.needsUpdate = true;
      }
    }

    /* Scroll animated water normal ripples */
    if (_sharedWaterMaps && _sharedWaterMaps.normalMap) {
      _sharedWaterMaps.normalMap.offset.x = (t * 0.018) % 1;
      _sharedWaterMaps.normalMap.offset.y = (t * 0.011) % 1;
    }
  }

  /* Optional Opt-In External CC0 PBR Pack Auto-Upgrader (Zero 404s unless window.PILGRIM_PBR_BASE_URL is set) */
  const _extPbrCache = {};
  function tryApplyExternalPbr(mat, family, repeatX, repeatY) {
    const base = global.PILGRIM_PBR_BASE_URL;
    if (!base || !THREE.TextureLoader) return;
    const key = family + ':' + repeatX + 'x' + repeatY;
    if (!_extPbrCache[key]) {
      const loader = new THREE.TextureLoader();
      const loadMap = function (suffix, isColor) {
        const t = loader.load(base + family + '_' + suffix + '.webp', function () {
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.repeat.set(repeatX || 3, repeatY || 3);
          if (isColor) t.encoding = THREE.sRGBEncoding;
          t.needsUpdate = true;
        });
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(repeatX || 3, repeatY || 3);
        if (isColor) t.encoding = THREE.sRGBEncoding;
        return t;
      };
      _extPbrCache[key] = {
        map: loadMap('color', true),
        normalMap: loadMap('normal', false),
        roughnessMap: loadMap('roughness', false)
      };
    }
    const pack = _extPbrCache[key];
    mat.map = pack.map;
    mat.normalMap = pack.normalMap;
    mat.roughnessMap = pack.roughnessMap;
    mat.needsUpdate = true;
  }

  /* Upgrade all MeshStandardMaterials + sRGB Encoding + World Box/Extrude/Cylinder UVs +
     DoubleSide Shadow Seam-Blocking + Recessed Glass Normals + Terrain Shader */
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

      /* World-Space UVs across BoxGeometry, ExtrudeGeometry (Roofs) & CylinderGeometry */
      if (obj.geometry && mats[0]) {
        const refTex = mats[0].map || mats[0].normalMap || (mats[0].metalness >= 0.2 ? leadMaps.normalMap : null);
        if (obj.geometry.type === 'BoxGeometry' || obj.geometry.type === 'ExtrudeGeometry' || obj.geometry.type === 'CylinderGeometry') {
          applyWorldBoxUVs(obj, refTex);
        }
      }

      mats.forEach(function (m) {
        if (!m || seen.has(m)) return;
        seen.add(m);

        if (m.map && m.map.isTexture) {
          m.map.anisotropy = maxAniso;
          m.map.encoding = THREE.sRGBEncoding;
        }
        if (m.emissiveMap && m.emissiveMap.isTexture) {
          m.emissiveMap.encoding = THREE.sRGBEncoding;
        }
        if (!m.isMeshStandardMaterial) return;

        /* 1. Ashlar / Regional masonry -> fBm Sobel normalMap + roughnessMap + DoubleSide shadow seam-block */
        if (m.map && m.map.userData && m.map.userData.isAshlar) {
          const rx = (m.map.repeat && m.map.repeat.x) || 3;
          const ry = (m.map.repeat && m.map.repeat.y) || 3;
          const detail = (regionalFamily === 'rubble')
            ? getRegionalDetailMaps('rubble', rx, ry)
            : m.map.userData;
          if (!m.normalMap && detail.normalMap) {
            m.normalMap = detail.normalMap;
            m.normalScale = new THREE.Vector2(0.88, 0.88);
          }
          if (!m.roughnessMap && detail.roughnessMap) m.roughnessMap = detail.roughnessMap;
          m.envMapIntensity = 0.42;
          m.shadowSide = THREE.DoubleSide;
          if (global.PILGRIM_PBR_BASE_URL) tryApplyExternalPbr(m, regionalFamily === 'rubble' ? 'rubble' : 'limestone', rx, ry);
          if (uniforms) injectArchitecturalShader(m, uniforms, true, true);
        } else if (m.map && m.emissiveIntensity >= 0.3 && !m.emissiveMap) {
          /* 2. Stained-glass windows -> Emissive Mask + Deep Recessed Stone Reveal Normal & Roughness Maps */
          if (m.map.userData) {
            if (m.map.userData.emissiveMap) {
              m.emissiveMap = m.map.userData.emissiveMap;
              m.emissiveMap.encoding = THREE.sRGBEncoding;
              m.emissive.setHex(0xffe2b0);
            }
            if (m.map.userData.normalMap && !m.normalMap) {
              m.normalMap = m.map.userData.normalMap;
              m.normalScale = new THREE.Vector2(1.15, 1.15);
            }
            if (m.map.userData.roughnessMap && !m.roughnessMap) {
              m.roughnessMap = m.map.userData.roughnessMap;
              m.roughness = 1.0; // Driven directly by roughnessMap (0.16 glass vs 0.90 stone mullions)
            }
          }
          m.metalness = Math.max(m.metalness || 0, 0.16);
          m.envMapIntensity = 1.08;
          if (stainedGlassOut) stainedGlassOut.push({ mat: m, base: m.emissiveIntensity });
        } else if (m.map && !m.alphaTest) {
          /* 3. Other mapped surfaces (Roman brick, knapped flint, incised piers, grass hills, foliage) */
          if (m.map === grassMap) {
            m.envMapIntensity = 0.24;
            if (uniforms) injectTerrainShader(m, uniforms);
          } else if (m.map === _sharedLeafCardTex) {
            m.envMapIntensity = 0.28;
            m.shadowSide = THREE.DoubleSide;
          } else {
            if (!m.normalMap && m.roughness > 0.72 && (regionalFamily === 'romanBrick' || regionalFamily === 'flint')) {
              const rx = (m.map.repeat && m.map.repeat.x) || 3;
              const ry = (m.map.repeat && m.map.repeat.y) || 3;
              const reg = getRegionalDetailMaps(regionalFamily, rx, ry);
              m.normalMap = reg.normalMap;
              m.normalScale = new THREE.Vector2(0.90, 0.90);
              if (!m.roughnessMap) m.roughnessMap = reg.roughnessMap;
            } else if (!m.bumpMap && !m.normalMap && m.roughness > 0.5) {
              m.bumpMap = m.map; m.bumpScale = 0.14;
            }
            m.envMapIntensity = m.roughness < 0.5 ? 0.88 : 0.40;
            m.shadowSide = THREE.DoubleSide;
            if (uniforms && m.roughness > 0.7 && !m.emissiveMap) injectArchitecturalShader(m, uniforms, true, true);
          }
        } else if (m.color && !m.alphaTest) {
          /* 4. Unmapped palette materials: lead/slate roofs, gold, water, marble, grass */
          const hex = m.color.getHex();
          if (m.metalness >= 0.65) {
            m.envMapIntensity = 1.40;
          } else if (m.roughness <= 0.32 && m.metalness >= 0.15) {
            if (!m.normalMap) {
              m.normalMap = waterMaps.normalMap;
              m.normalScale = new THREE.Vector2(0.50, 0.50);
            }
            m.envMapIntensity = 1.32;
          } else if (m.metalness >= 0.2 && m.roughness >= 0.5 && m.roughness <= 0.72) {
            if (!m.normalMap) {
              m.normalMap = leadMaps.normalMap;
              m.normalScale = new THREE.Vector2(0.75, 0.75);
            }
            if (!m.roughnessMap) m.roughnessMap = leadMaps.roughnessMap;
            m.envMapIntensity = 0.92;
            m.shadowSide = THREE.DoubleSide;
            if (global.PILGRIM_PBR_BASE_URL) tryApplyExternalPbr(m, 'lead', 6, 4);
            if (uniforms) injectArchitecturalShader(m, uniforms, false, true);
          } else if (m.roughness <= 0.42 && m.metalness >= 0.1) {
            m.envMapIntensity = 1.02;
          } else if (hex === 0x4b6340 || hex === 0x3c5236 || hex === 0x3f5837 || hex === 0x3f5637 || hex === 0x3d5736 || hex === 0x3b5834) {
            m.map = grassMap;
            m.envMapIntensity = 0.24;
            if (seasonCtx && seasonCtx.grassMats) seasonCtx.grassMats.push(m);
            if (uniforms) injectTerrainShader(m, uniforms);
          } else {
            m.envMapIntensity = 0.38;
            m.shadowSide = THREE.DoubleSide;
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
    /* Build paired Emissive Mask, Recessed Stone-Reveal Heightfield -> Normal Map & Roughness Map! */
    const emC = document.createElement('canvas'); emC.width = c.width; emC.height = c.height;
    const emG = emC.getContext('2d'); emG.drawImage(c, 0, 0);
    const hC = document.createElement('canvas'); hC.width = c.width; hC.height = c.height;
    const hG = hC.getContext('2d');
    const rC = document.createElement('canvas'); rC.width = c.width; rC.height = c.height;
    const rG = rC.getContext('2d');

    const imgD = emG.getImageData(0, 0, emC.width, emC.height);
    const hImg = hG.createImageData(c.width, c.height);
    const rImg = rG.createImageData(c.width, c.height);
    const px = imgD.data, hd = hImg.data, rd = rImg.data;
    for (let i = 0; i < px.length; i += 4) {
      const lum = px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
      const isMullion = lum < 52;
      if (isMullion) {
        px[i] = 0; px[i + 1] = 0; px[i + 2] = 0;
        hd[i] = hd[i + 1] = hd[i + 2] = 235; // Raised stone mullion / recessed jamb lip
        rd[i] = rd[i + 1] = rd[i + 2] = 228; // Matte rough stone (0.89)
      } else {
        hd[i] = hd[i + 1] = hd[i + 2] = 48;  // Deeply recessed glass pane
        rd[i] = rd[i + 1] = rd[i + 2] = 46;  // Glossy specular glass (0.18)
      }
      hd[i + 3] = rd[i + 3] = 255;
    }
    emG.putImageData(imgD, 0, 0);
    hG.putImageData(hImg, 0, 0);
    rG.putImageData(rImg, 0, 0);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const emTex = new THREE.CanvasTexture(emC);
    emTex.encoding = THREE.sRGBEncoding;
    const normTex = heightCanvasToNormalTexture(hC, 3.0, 1, 1);
    normTex.wrapS = normTex.wrapT = THREE.ClampToEdgeWrapping;
    const roughTex = new THREE.CanvasTexture(rC);
    tex.userData = { emissiveMap: emTex, normalMap: normTex, roughnessMap: roughTex };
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
    mesh.userData._roofMeta = { type: 'gable', lenX: lengthAlongX, widthZ: widthAlongZ, ridgeH: ridgeHeight };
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
    mesh.userData._roofMeta = { type: 'leanto', lenX: lengthAlongX, widthZ: widthAlongZ, riseY: riseY, sideSign: sideSign };
    return mesh;
  }

  /* Global Architectural Refinement Pass A: Seal All Roofs & Gables Across All 40 Sanctuaries
     (Adds ridge cresting, eaves fascia/parapet trim, stone gable coping rakes & lean-to flashing) */
  function sealRoofsAndGablesGlobally(rootGroup, trimMat, ridgeMat) {
    if (!rootGroup) return;
    rootGroup.updateMatrixWorld(true);
    const roofMeshes = [];
    const customGablePos = [];
    const tmpW = new THREE.Vector3();
    rootGroup.traverse(function (obj) {
      if (obj.userData && obj.userData._customGable && obj.isGroup) {
        obj.getWorldPosition(tmpW);
        customGablePos.push(tmpW.clone());
      }
      if (obj.isMesh && obj.userData && obj.userData._roofMeta && !obj.userData._roofSealed) {
        roofMeshes.push(obj);
      }
    });
    function hasCustomGableNear(worldPt) {
      for (let i = 0; i < customGablePos.length; i++) {
        if (Math.hypot(customGablePos[i].x - worldPt.x, customGablePos[i].z - worldPt.z) < 4.5 &&
            Math.abs(customGablePos[i].y - worldPt.y) < 3.5) return true;
      }
      return false;
    }
    roofMeshes.forEach(function (rm) {
      rm.userData._roofSealed = true;
      const meta = rm.userData._roofMeta;
      if (meta.type === 'gable' && meta.lenX >= 3.2 && meta.widthZ >= 3.0) {
        const lenX = meta.lenX, wZ = meta.widthZ, rH = meta.ridgeH;
        const hw = wZ * 0.5, hl = lenX * 0.5;
        /* 1. Sculpted lead ridge cresting roll along apex */
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(lenX + 0.16, 0.36, 0.34), ridgeMat);
        ridge.position.set(0, rH + 0.08, 0);
        ridge.castShadow = true; ridge.receiveShadow = true;
        rm.add(ridge);

        /* 2. Continuous eaves parapet / gutter cornice trim sealing both long roof edges */
        [-hw, hw].forEach(function (ez) {
          const eave = new THREE.Mesh(new THREE.BoxGeometry(lenX + 0.24, 0.42, 0.44), trimMat);
          eave.position.set(0, 0.10, ez);
          eave.castShadow = true; eave.receiveShadow = true;
          rm.add(eave);
        });

        /* 3. Flush stone gable coping rakes sealing roof ends that do NOT already have a custom ARCH_KIT gable wall */
        if (!rm.userData._noAutoGable) {
          const slopeLen = Math.hypot(hw, rH) + 0.25;
          const slopeAng = Math.atan2(rH, hw);
          [-hl, hl].forEach(function (ex) {
            const endWorld = new THREE.Vector3(ex, 0, 0).applyMatrix4(rm.matrixWorld);
            if (hasCustomGableNear(endWorld)) return;
            [-1, 1].forEach(function (side) {
              const cop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, slopeLen), trimMat);
              cop.position.set(ex, rH * 0.5 + 0.08, side * hw * 0.5);
              cop.rotation.x = side * slopeAng;
              cop.castShadow = true; cop.receiveShadow = true;
              rm.add(cop);
            });
          });
        }
      } else if (meta.type === 'leanto' && meta.lenX >= 3.0) {
        const lenX = meta.lenX, wZ = meta.widthZ, rY = meta.riseY, s = meta.sideSign > 0 ? 1 : -1;
        /* Outer eaves stone gutter cornice + upper clerestory lead flashing seal */
        const outerEave = new THREE.Mesh(new THREE.BoxGeometry(lenX + 0.22, 0.36, 0.38), trimMat);
        outerEave.position.set(0, 0.08, s * wZ);
        outerEave.castShadow = true; outerEave.receiveShadow = true;
        rm.add(outerEave);

        const flash = new THREE.Mesh(new THREE.BoxGeometry(lenX + 0.16, 0.32, 0.32), ridgeMat);
        flash.position.set(0, rY + 0.06, 0);
        flash.castShadow = true;
        rm.add(flash);
      }
    });
  }

  /* Global Architectural Refinement Pass B: Upgrade Surface Window Boxes into Recessed 3D Stone Bays
     (Respects Ghost Walls shells cleanly by cloning trimMat per shell; skips ARCH_KIT pierced walls!) */
  function upgradeWindowRevealsGlobally(bodyGroup, shellGroups, trimMat, cloneMatForShell) {
    if (!bodyGroup) return;
    const targets = [];
    const shellByGroup = new Map();
    Object.keys(shellGroups).forEach(function (name) {
      shellByGroup.set(shellGroups[name].group, name);
    });

    bodyGroup.traverse(function (obj) {
      if (!obj.isMesh || !obj.geometry || obj.geometry.type !== 'BoxGeometry') return;
      if (obj.userData && obj.userData._archKit) return;
      const m = obj.material;
      if (!m || !m.isMeshStandardMaterial || !m.map || (m.emissiveIntensity || 0) < 0.28) return;
      if (Math.abs(obj.rotation.y) > 0.05 || Math.abs(obj.rotation.x) > 0.05) return;
      const p = obj.geometry.parameters;
      if (!p || p.height < 2.0 || Math.max(p.width, p.depth) < 0.72) return;
      /* Determine if this window belongs to a Ghost Walls shell group */
      let shName = null, cur = obj.parent;
      while (cur) {
        if (shellByGroup.has(cur)) { shName = shellByGroup.get(cur); break; }
        cur = cur.parent;
      }
      targets.push({ mesh: obj, p: p, parent: obj.parent, shellName: shName });
    });

    targets.forEach(function (item) {
      const mesh = item.mesh, p = item.p, parent = item.parent;
      if (!parent) return;
      const stoneM = item.shellName ? cloneMatForShell(item.shellName, trimMat) : trimMat;
      const x = mesh.position.x, y = mesh.position.y, z = mesh.position.z;
      const h = p.height;
      const alongZ = p.width < p.depth; // True for East/West walls, False for North/South walls
      const span = alongZ ? p.depth : p.width;
      const thick = alongZ ? p.width : p.depth;

      /* Recess stained-glass pane slightly inside the stone jambs so jambs cast true shadow reveals */
      if (alongZ) mesh.scale.x *= 0.84;
      else mesh.scale.z *= 0.84;

      function addPart(bw, bh, bd, px, py, pz) {
        const part = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), stoneM);
        part.position.set(px, py, pz);
        part.castShadow = true; part.receiveShadow = true;
        part.userData._archKit = true;
        parent.add(part);
      }

      if (alongZ) {
        /* Sill, hood-mould lintel & deep side jambs */
        addPart(thick + 0.34, 0.26, span + 0.42, x, y - h * 0.5 - 0.10, z);
        addPart(thick + 0.36, 0.24, span + 0.46, x, y + h * 0.5 + 0.10, z);
        addPart(thick + 0.24, h + 0.16, 0.22, x, y, z - span * 0.5 - 0.08);
        addPart(thick + 0.24, h + 0.16, 0.22, x, y, z + span * 0.5 + 0.08);
        /* 3D Stone Mullions & Transom for broad/tall windows */
        const mCount = span >= 5.2 ? 3 : (span >= 2.2 ? 1 : 0);
        for (let i = 1; i <= mCount; i++) {
          const mz = z - span * 0.5 + (i / (mCount + 1)) * span;
          addPart(thick + 0.14, h, 0.15, x, y, mz);
        }
        if (h >= 6.8) addPart(thick + 0.14, 0.16, span, x, y + h * 0.08, z);
      } else {
        addPart(span + 0.42, 0.26, thick + 0.34, x, y - h * 0.5 - 0.10, z);
        addPart(span + 0.46, 0.24, thick + 0.36, x, y + h * 0.5 + 0.10, z);
        addPart(0.22, h + 0.16, thick + 0.24, x - span * 0.5 - 0.08, y, z);
        addPart(0.22, h + 0.16, thick + 0.24, x + span * 0.5 + 0.08, y, z);
        const mCount = span >= 5.2 ? 3 : (span >= 2.2 ? 1 : 0);
        for (let i = 1; i <= mCount; i++) {
          const mx = x - span * 0.5 + (i / (mCount + 1)) * span;
          addPart(0.15, h, thick + 0.14, mx, y, z);
        }
        if (h >= 6.8) addPart(span, 0.16, thick + 0.14, x, y + h * 0.08, z);
      }
    });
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
  let _sharedPost = null;
  let _activeTickFn = null;
  let _sharedRafStarted = false;

  /* Upgrade #1: Lightweight Depth-Based Crevice SSAO + Optical Bloom + ACES + sRGB Post-Pipeline */
  function createPostPipeline(renderer) {
    const isW2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
    const hasDepth = isW2 || !!(renderer.extensions && renderer.extensions.get('WEBGL_depth_texture'));
    if (!hasDepth || typeof THREE.DepthTexture === 'undefined') return null;

    const hasHalfFloat = isW2
      ? !!(renderer.extensions && renderer.extensions.get('EXT_color_buffer_float'))
      : !!(renderer.extensions && renderer.extensions.get('EXT_color_buffer_half_float'));

    const dpr = renderer.getPixelRatio();
    const rw = Math.max(2, Math.floor(global.innerWidth * dpr));
    const rh = Math.max(2, Math.floor(global.innerHeight * dpr));

    function makeTarget(texType) {
      const target = new THREE.WebGLRenderTarget(rw, rh, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: texType,
        stencilBuffer: false
      });
      target.texture.encoding = THREE.LinearEncoding;
      target.depthBuffer = true;
      target.depthTexture = new THREE.DepthTexture();
      target.depthTexture.type = isW2 ? THREE.UnsignedIntType : THREE.UnsignedShortType;
      return target;
    }

    let rt = makeTarget(hasHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType);
    /* Verify GPU framebuffer completeness immediately so Safari/Metal/older GPUs never show a black canvas */
    const gl = renderer.getContext();
    renderer.setRenderTarget(rt);
    let fbStatus = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    renderer.setRenderTarget(null);
    if (fbStatus !== gl.FRAMEBUFFER_COMPLETE && hasHalfFloat) {
      rt.dispose();
      rt = makeTarget(THREE.UnsignedByteType);
      renderer.setRenderTarget(rt);
      fbStatus = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      renderer.setRenderTarget(null);
    }
    if (fbStatus !== gl.FRAMEBUFFER_COMPLETE) {
      rt.dispose();
      return null;
    }

    const postMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tDiffuse:       { value: rt.texture },
        tDepth:         { value: rt.depthTexture },
        uRes:           { value: new THREE.Vector2(rw, rh) },
        uCameraNear:    { value: 0.4 },
        uCameraFar:     { value: 980.0 },
        uAoStrength:    { value: 0.44 },
        uBloomStrength: { value: 0.24 },
        uExposure:      { value: 1.06 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = vec4(position.xy, 0.0, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D tDiffuse;',
        'uniform sampler2D tDepth;',
        'uniform vec2 uRes;',
        'uniform float uCameraNear;',
        'uniform float uCameraFar;',
        'uniform float uAoStrength;',
        'uniform float uBloomStrength;',
        'uniform float uExposure;',
        'varying vec2 vUv;',
        'float readEyeZ(vec2 uv) {',
        '  float z = texture2D(tDepth, uv).x * 2.0 - 1.0;',
        '  return (2.0 * uCameraNear * uCameraFar) / (uCameraFar + uCameraNear - z * (uCameraFar - uCameraNear));',
        '}',
        'vec3 acesFilm(vec3 x) {',
        '  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;',
        '  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);',
        '}',
        'void main() {',
        '  vec3 col = texture2D(tDiffuse, vUv).rgb;',
        '  float rawD = texture2D(tDepth, vUv).x;',
        '  vec2 texel = 1.0 / uRes;',
        '  /* 1. Crevice Screen-Space Ambient Occlusion (SSAO — skips sky & fades cleanly with distance) */',
        '  if (rawD < 0.9994 && uAoStrength > 0.001) {',
        '    float ez = readEyeZ(vUv);',
        '    float distFade = 1.0 - smoothstep(105.0, 235.0, ez);',
        '    if (distFade > 0.01) {',
        '      float radScale = clamp(36.0 / max(ez, 4.0), 0.45, 1.55);',
        '      float occ = 0.0;',
        '      for (int i = 0; i < 8; i++) {',
        '        float ang = float(i) * 0.785398 + fract(sin(dot(vUv * 512.0, vec2(12.9898, 78.233))) * 43758.5453) * 0.5;',
        '        vec2 dir = vec2(cos(ang), sin(ang));',
        '        float r1 = (3.2 + mod(float(i), 2.0) * 3.8) * radScale;',
        '        float nz = readEyeZ(clamp(vUv + dir * texel * r1, 0.001, 0.999));',
        '        float diff = ez - nz;',
        '        occ += smoothstep(0.09, 0.55, diff) * (1.0 - smoothstep(1.3, 5.2, diff));',
        '      }',
        '      float ao = 1.0 - clamp((occ / 8.0) * uAoStrength * distFade * 1.45, 0.0, 0.58);',
        '      col *= ao;',
        '    }',
        '  }',
        '  /* 2. Dual-Ring Optical Luminance Bloom (Stained Glass, Candles, Lanterns & Sun) */',
        '  if (uBloomStrength > 0.001) {',
        '    vec3 bloom = vec3(0.0);',
        '    for (int i = 0; i < 8; i++) {',
        '      float ang = float(i) * 0.785398;',
        '      vec2 dir = vec2(cos(ang), sin(ang));',
        '      vec3 s1 = texture2D(tDiffuse, clamp(vUv + dir * texel * 4.5, 0.001, 0.999)).rgb;',
        '      vec3 s2 = texture2D(tDiffuse, clamp(vUv + dir * texel * 11.5, 0.001, 0.999)).rgb;',
        '      float l1 = dot(s1, vec3(0.2126, 0.7152, 0.0722));',
        '      float l2 = dot(s2, vec3(0.2126, 0.7152, 0.0722));',
        '      bloom += s1 * smoothstep(0.68, 1.35, l1) * 0.62;',
        '      bloom += s2 * smoothstep(0.72, 1.45, l2) * 0.38;',
        '    }',
        '    col += (bloom / 8.0) * uBloomStrength;',
        '  }',
        '  /* 3. Filmic ACES Tone Mapping + Subtle Architectural Vignette + True sRGB Output */',
        '  col = acesFilm(col * uExposure);',
        '  float vig = 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.16;',
        '  col *= vig;',
        '  col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });

    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
    quad.frustumCulled = false;
    postScene.add(quad);

    return {
      rt: rt,
      scene: postScene,
      cam: postCam,
      mat: postMat,
      resize: function (w, h) {
        const pr = renderer.getPixelRatio();
        const nw = Math.max(2, Math.floor(w * pr));
        const nh = Math.max(2, Math.floor(h * pr));
        rt.setSize(nw, nh);
        postMat.uniforms.uRes.value.set(nw, nh);
      },
      render: function (sceneObj, camObj, phase) {
        postMat.uniforms.uCameraNear.value = camObj.near;
        postMat.uniforms.uCameraFar.value  = camObj.far;
        postMat.uniforms.uBloomStrength.value = (phase === 'night') ? 0.48 : ((phase === 'dusk') ? 0.36 : 0.22);
        postMat.uniforms.uExposure.value      = (phase === 'night') ? 1.14 : ((phase === 'dusk') ? 1.08 : 1.02);
        renderer.setRenderTarget(rt);
        renderer.clear();
        renderer.render(sceneObj, camObj);
        renderer.setRenderTarget(null);
        renderer.render(postScene, postCam);
      }
    };
  }

  function renderWithRealismPipeline(sceneObj, camObj, phase, skyDomeObj) {
    if (!_sharedRenderer || !sceneObj || !camObj) return;
    if (_sharedPost) {
      if (skyDomeObj && skyDomeObj.material && skyDomeObj.material.uniforms.uLinearOut) {
        skyDomeObj.material.uniforms.uLinearOut.value = 1.0;
      }
      _sharedPost.render(sceneObj, camObj, phase);
    } else {
      if (skyDomeObj && skyDomeObj.material && skyDomeObj.material.uniforms.uLinearOut) {
        skyDomeObj.material.uniforms.uLinearOut.value = 0.0;
      }
      _sharedRenderer.render(sceneObj, camObj);
    }
  }

  function getSharedRenderer() {
    if (_sharedRenderer) return _sharedRenderer;
    _sharedRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    _sharedRenderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    _sharedRenderer.outputEncoding = THREE.sRGBEncoding;
    _sharedRenderer.shadowMap.enabled = true;
    _sharedRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    _sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    _sharedRenderer.toneMappingExposure = 1.02;
    _sharedEnvGetter = createEnvMapManager(_sharedRenderer);
    try { _sharedPost = createPostPipeline(_sharedRenderer); } catch (e) { _sharedPost = null; }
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
    geos.forEach(function (g) { if (g !== _sharedCrownGeo) { try { g.dispose(); } catch (e) {} } });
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
      { title: 'AD 672 St Wilfrid’s Crypt', pos: [0, -2, 0], note: 'England’s oldest intact cathedral fabric: an Anglo-Saxon barrel-vaulted stone relic chamber modeled on the Roman catacombs.' },
      { title: '1220 Early English West Front', pos: [-38, 16, 0], note: 'Pure triple-towered lancet facade uniting Ripon’s twin west towers and steep gabled nave.' }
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
      { title: '1322 Central Octagon & Lantern', pos: [0, 34, 0], note: 'Alan of Walsingham’s audacious timber engineering marvel spanning 23 metres after the Norman crossing tower collapsed.' },
      { title: '66m West Tower & Galilee Porch', pos: [-68, 30, 0], note: 'Fortress-like Romanesque west tower presiding over the flat Cambridgeshire Fens.' }
    ],
    aylesford: [
      { title: 'Open-Air Shrine & Relic Chapel', pos: [31, 4.5, 0], note: 'Restored 1958 Carmelite sanctuary housing the relic of St Simon Stock beside the River Medway on the Pilgrims’ Way.' },
      { title: '14th-Century Ragstone Gatehouse', pos: [-40, 8, 0], note: 'Medieval Kentish ragstone entrance welcoming pilgrims arriving along the road to Canterbury.' }
    ],
    york: [
      { title: 'Great East Window (1405)', pos: [64, 18, 0], note: 'John Thornton’s colossal expanse of medieval stained glass depicting Genesis and the Apocalypse.' },
      { title: 'Octagonal Chapter House', pos: [28, 12, -46], note: 'Pillarless Gothic octagon inscribed “Ut rosa flos florum, sic est domus ista domorum.”' },
      { title: 'Twin West Towers & Heart Window', pos: [-54, 24, 0], note: 'Decorated West Front famed for the curvilinear Heart of Yorkshire tracery.' }
    ],
    canterbury: [
      { title: '72m Bell Harry Tower', pos: [0, 48, 0], note: 'John Wastell’s 1498 Perpendicular central lantern tower crowning the mother church of English Christianity.' },
      { title: 'Site of St Thomas Becket’s Shrine', pos: [56, 5, 0], note: 'A solitary burning candle marks the Trinity Chapel floor where Chaucer’s pilgrims knelt until 1538.' },
      { title: 'North-West Transept (The Martyrdom)', pos: [-10, 5, -22], note: 'Spot where Archbishop Thomas Becket was slain on 29 December 1170.' }
    ],
    lindisfarne: [
      { title: 'The Rainbow Arch', pos: [0, 8, 0], note: 'Soaring red-sandstone diagonal crossing rib surviving above the ruined Norman priory church.' },
      { title: 'St Cuthbert’s Cenotaph', pos: [12, 3, 0], note: 'Marks St Cuthbert’s original AD 687 burial place before Viking raids drove the monks inland.' },
      { title: 'Beblowe Crag & Castle', pos: [128, 18, 50], note: 'Volcanic whinstone headland guarding Holy Island’s tidal harbour.' }
    ],
    kingscollege: [
      { title: 'World’s Largest Fan Vault (1515)', pos: [-4, 17, 0], note: 'Twelve uninterrupted bays of limestone fan vaulting crafted by John Wastell.' },
      { title: 'Rubens’s Adoration of the Magi', pos: [34, 6, 0], note: '1634 Baroque altarpiece framed beneath twenty-six Renaissance Flemish stained-glass windows.' }
    ],
    glasgow: [
      { title: 'Lower Church Shrine of St Mungo', pos: [26, -2.5, 0], note: 'Luminous forest of 13th-century vaulted piers built around the tomb of Glasgow’s founder St Kentigern.' },
      { title: '15th-Century Stone Pulpitum', pos: [-2, 6, 0], note: 'Scotland’s only medieval stone choir screen to survive the Reformation intact.' }
    ],
    glastonbury: [
      { title: '1184 Lady Chapel', pos: [-54, 7, 0], note: 'Richly carved Transitional Romanesque chapel standing directly on the footprint of the ancient wattle “Old Church”.' },
      { title: 'Abbot’s Octagonal Kitchen', pos: [-46, 8, 44], note: 'One of Europe’s best-preserved 14th-century medieval monastic kitchens with four corner hearths.' },
      { title: 'Glastonbury Tor', pos: [168, 28, -28], note: 'Conical Somerset hill crowned by St Michael’s tower, site of Blessed Richard Whiting’s 1539 martyrdom.' }
    ],
    stdavids: [
      { title: '16th-Century Irish Oak Pendant Ceiling', pos: [-22, 12, 0], note: 'Intricately carved suspended wooden ceiling spanning the purple-sandstone Norman nave.' },
      { title: 'Restored Shrine of St David', pos: [18, 4, -3], note: 'Medieval pilgrimage shrine of Wales’s patron saint tucked in the sheltered valley of Glyn Rhosyn.' },
      { title: 'Ruined Bishop’s Palace', pos: [-68, 8, 8], note: 'Bishop Henry de Gower’s arcaded 14th-century residence across the River Alun.' }
    ],
    lincoln: [
      { title: '83m Central Broad Tower', pos: [0, 52, 0], note: 'Once crowned by a 160m lead spire making Lincoln the tallest building on earth from 1311 to 1549.' },
      { title: 'Angel Choir & Shrine of St Hugh', pos: [48, 7, 0], note: 'Sculpted choir angels and the Lincoln Imp looking down upon Carthusian Bishop St Hugh’s shrine.' },
      { title: 'Decagonal Chapter House', pos: [34, 11, -46], note: 'Ten-sided Early English chamber braced by flying buttresses, meeting place of medieval Parliaments.' }
    ],
    winchester: [
      { title: '170m Longest Medieval Nave', pos: [-44, 11, 0], note: 'Norman core dramatically transformed by William of Wykeham into soaring Perpendicular lierne vaults.' },
      { title: 'Great Screen & Mortuary Chests', pos: [26, 7, 0], note: 'Presbytery screen flanked by painted chests holding the bones of early Anglo-Saxon kings of Wessex.' },
      { title: 'Shrine of St Swithun', pos: [50, 5, 0], note: 'Retrochoir sanctuary honouring the humble ninth-century Bishop of Winchester.' }
    ],
    oxford: [
      { title: 'William Orchard’s Pendant Choir Vault', pos: [18, 10, 0], note: 'c. 1500 hanging stone lantern pendants uniting medieval rib vaulting with Tudor virtuosity.' },
      { title: 'Shrine of St Frideswide', pos: [18, 4, -8], note: 'Restored 1289 botanical-carved pedestal honouring Oxford’s eighth-century patron abbess.' },
      { title: 'Wren’s Tom Tower & Quad', pos: [-64, 16, 4], note: 'Sir Christopher Wren’s 1682 ogee cupola housing Great Tom overlooking Christ Church.' }
    ],
    'walsingham-anglican': [
      { title: 'The Holy House of Nazareth', pos: [2, 3.5, 0], note: 'Timber-and-stone sanctuary evoking Lady Richeldis de Faverches’s 1061 vision of the Annunciation.' },
      { title: 'The Sacred Healing Well', pos: [12, 3, 22], note: 'Ancient spring where pilgrims have gathered for blessing and sprinkling since medieval times.' },
      { title: '1061 Priory East Arch', pos: [68, 12, -4], note: 'Towering ruined east gable of the dissolved Augustinian priory standing across the village green.' }
    ],
    gloucester: [
      { title: 'Fan-Vaulted Great Cloister', pos: [-26, 8, -34], note: 'Completed c. 1377—the earliest known stone fan vaulting in the world.' },
      { title: 'Crécy Great East Window', pos: [28, 11, 0], note: 'Monumental 1350 Perpendicular glass wall commemorating knights who fought at Crécy.' },
      { title: 'Canopied Tomb of King Edward II', pos: [46, 6, -4], note: 'Alabaster effigy beneath delicate stone tabernacle work whose pilgrim offerings funded the choir.' }
    ],
    peterborough: [
      { title: 'Triple-Arched Early English West Front', pos: [-62, 20, 2], note: 'Three colossal 25-metre recessed Gothic portico arches unmatched anywhere else in Europe.' },
      { title: '1230 Painted Wooden Nave Ceiling', pos: [-34, 14, 0], note: 'Britain’s only surviving thirteenth-century painted lozenge timber ceiling.' },
      { title: 'Tomb of Queen Katharine of Aragon', pos: [28, 5, -6], note: 'Resting place in the North Choir Aisle honoured still with pomegranates.' }
    ],
    standrews: [
      { title: 'Ruined East Gable above the North Sea', pos: [42, 16, 2], note: 'Three tiers of monumental lancets framing the cliffside horizon of Fife.' },
      { title: 'St Rule’s 33m Square Tower', pos: [48, 16, 38], note: 'Pre-cathedral 12th-century sandstone tower built to house the relics of St Andrew.' }
    ],
    stgiles: [
      { title: '1495 Imperial Crown Steeple', pos: [0, 30, 2], note: 'Eight flying stone ribs converging into an open royal crown above Edinburgh’s Royal Mile.' },
      { title: 'Chapel of the Order of the Thistle', pos: [26, 4.5, 13], note: '1911 neo-Gothic vaulted jewel box housing the carved oak stalls of Scotland’s chivalric order.' }
    ],
    worcester: [
      { title: 'Tomb of King John (1216)', pos: [28, 6, 0], note: 'England’s earliest royal effigy resting directly between the shrines of St Oswald and St Wulfstan.' },
      { title: 'Circular Norman Chapter House', pos: [10, 7, 34], note: 'Built c. 1120—the earliest centralized vaulted Chapter House in Britain.' }
    ],
    chichester: [
      { title: '82m Sea-Landmark Spire', pos: [0, 48, 0], note: 'The sole English medieval cathedral spire visible from the English Channel.' },
      { title: 'Freestanding Medieval Bell Tower', pos: [-62, 16, -28], note: 'Britain’s only surviving detached medieval cathedral campanile, built c. 1400.' },
      { title: 'Shrine of St Richard of Chichester', pos: [36, 5, 0], note: 'Retrochoir memorial to the thirteenth-century bishop author of “Day by Day”.' }
    ],
    newcastle: [
      { title: '1448 Flying-Arch Lantern Crown', pos: [-26, 36, 2], note: 'Suspended stone lantern supported on four flying arches—for centuries a lighted beacon for Tyne shipping.' },
      { title: 'c. 1500 Carved Font Canopy', pos: [-14, 8, 0], note: 'Towering late-medieval timber spirelet canopy inside the cathedral nave.' }
    ],
    stmachar: [
      { title: 'Twin Fortified Granite Spires', pos: [-26, 18, 2], note: 'Unique crenellated granite west towers crowned with 16th-century sandstone spires above the River Don.' },
      { title: '1520 Heraldic Oak Ceiling', pos: [-8, 11, 0], note: 'Forty-eight painted coats of arms of European monarchs, popes, and Scottish bishops spanning the nave.' }
    ],
    iona: [
      { title: 'St John’s & St Martin’s High Crosses', pos: [-22, 10, 2], note: 'Eighth- to tenth-century carved stone crosses standing sentinel before the Abbey West Front.' },
      { title: 'St Columba’s Shrine Chapel', pos: [-25, 3.5, -7], note: 'Small reconstructed masonry shrine marking the traditional burial chamber of St Columba (AD 597).' },
      { title: 'St Oran’s Chapel & Reilig Odhráin', pos: [-32, 4, 34], note: '12th-century Gaelic chapel beside the ancient royal burial ground of Scottish kings.' }
    ],
    downpatrick: [
      { title: 'Mourne Granite Grave of St Patrick', pos: [-16, 4, 22], note: 'Rough-hewn slab inscribed “PATRIC” on the Hill of Down honouring Ireland’s patron saint.' },
      { title: 'Georgian Box Pews & 1802 Organ', pos: [-4, 7, 0], note: 'Rare intact Georgian cathedral interior preserving high mahogany box pews and vaulted plaster ribs.' }
    ],
    holywell: [
      { title: 'Star-Shaped Healing Basin', pos: [0, 2.2, -2], note: 'Perennial spring surging beneath Lady Margaret Beaufort’s c. 1500 vaulted stone canopy.' },
      { title: 'Upper Well-House Chapel', pos: [0, 9.5, -2], note: 'Perpendicular Gothic chapel built directly atop the sacred crypt piers.' }
    ],
    burystedmunds: [
      { title: '1120 Norman Gate Tower', pos: [-56, 16, 2], note: 'Intact four-stage Romanesque limestone gatehouse originally aligned with the abbey’s colossal west portal.' },
      { title: '1347 Decorated Abbey Gate', pos: [-66, 11, -44], note: 'Fortified limestone gatehouse rebuilt after the townspeople’s 1327 revolt.' },
      { title: 'Site of St Edmund’s Royal Shrine', pos: [38, 4, 0], note: 'Choir crossing ruins where barons swore their 1214 oath toward Magna Carta.' }
    ],
    shrewsbury: [
      { title: 'Great Red-Sandstone West Window', pos: [-26, 15, 2], note: 'Towering seven-light Perpendicular window set beneath the fortified west tower.' },
      { title: 'Freestanding Octagonal Refectory Pulpit', pos: [-8, 3, 28], note: '14th-century carved stone reader’s pulpit surviving across Abbey Foregate.' }
    ],
    beverley: [
      { title: 'Twin 50m Perpendicular West Towers', pos: [-44, 26, 2], note: 'Twin buttressed towers that later inspired Nicholas Hawksmoor’s west towers at Westminster Abbey.' },
      { title: '1340 Percy Tomb & Choir Sanctuary', pos: [32, 6, -3], note: 'Masterwork of English Decorated stone carving beside St John of Beverley’s resting place.' }
    ],
    whitby: [
      { title: 'East Cliff Three-Tier Lancets', pos: [38, 14, 0], note: 'Wind-carved Gothic presbytery ruins standing high above the North Sea and 199 Steps.' },
      { title: 'Ruined North Transept', pos: [8, 15, -8], note: 'Site of St Hilda’s double monastery, the AD 664 Synod of Whitby, and Cædmon’s Hymn.' }
    ],
    exeter: [
      { title: '96m Longest Uninterrupted Tierceron Vault', pos: [-14, 13, 0], note: 'Continuous fan-like stone rib cascade stretching uninterrupted from West Front to East Window.' },
      { title: 'Twin 44m Norman Transept Towers', pos: [-4, 24, 4], note: 'Unique architectural layout placing massive c. 1114 Norman towers over the North and South Transepts.' },
      { title: '1484 Astronomical Clock', pos: [-2, 8, -14], note: 'Geocentric dial with rotating moon sphere inscribed “Pereunt et imputantur.”' }
    ],
    truro: [
      { title: '76m Victoria Central Spire', pos: [-14, 42, 4], note: 'John Loughborough Pearson’s soaring granite spire framed by twin western spires and verdigris roofs.' },
      { title: '16th-Century St Mary’s Granite Aisle', pos: [22, 6, 2], note: 'Carved Tudor parish aisle seamlessly woven into the 1880 Victorian Gothic cathedral.' }
    ],
    bardsey: [
      { title: '13th-Century St Mary’s Abbey Tower', pos: [0, 8, 0], note: 'Lone stone tower marking Ynys Enlli’s medieval Augustinian abbey and ancient Celtic monastery.' },
      { title: 'Cross of the Twenty Thousand Saints', pos: [-14, 3, 6], note: 'Granite memorial honouring Welsh pilgrims and hermits buried across the island.' },
      { title: '1821 Striped Bardsey Lighthouse', pos: [-26, 14, 96], note: 'Square-towered red-and-white beacon guarding the fierce tidal currents of Bardsey Sound.' }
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
            minX: tmpBox.min.x - 0.26, maxX: tmpBox.max.x + 0.26,
            minZ: tmpBox.min.z - 0.26, maxZ: tmpBox.max.z + 0.26,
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
    return Math.max(0.05, Math.min(2.5, curY));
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
              '<button type="button" class="vp-btn" data-action="capture-postcard" title="Download illuminated PNG postcard">Postcard</button>' +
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
    let roofGroup = null;
    let candleLights = [];
    let candleHalos = [];
    let stainedGlassMats = [];
    let seasonCtx = null;
    let monkPhysics = { obstacles: [], floors: [] };
    let currentSeasonProgress = 1.0;
    let currentWeatherMode = 'auto';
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
      if (seasonCtx) {
        const roofClosed = !!(roofGroup && roofGroup.visible && !seasonCtx.isOpenRuin);
        seasonCtx.uniforms.uHasShelter.value = roofClosed ? 1.0 : 0.0;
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
      if (seasonCtx) seasonCtx.baseFogDensity = cfg.fogD;
      if (skyDome) skyDome.sceneRef = scene;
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
      if (skyDome && skyDome.material && skyDome.material.uniforms) {
        skyDome.material.uniforms.uSunVis.value  = cfg.sunV ? 1.0 : 0.0;
        skyDome.material.uniforms.uMoonVis.value = cfg.moonV ? 1.0 : 0.0;
        skyDome.material.uniforms.uStarAmt.value = cfg.starOp;
      }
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
      if (_sharedPost) _sharedPost.resize(w, h);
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
      renderWithRealismPipeline(scene, camera, currentPhase, skyDome);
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

      /* Multi-touch & desktop pointer controls (Orbit, Pan, Pinch-Zoom, Two-Finger Pan) */
      const activePtrs = new Map();
      let pinchDist = 0, pinchMidX = 0, pinchMidY = 0;
      hostEl.style.touchAction = 'none';
      hostEl.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
      hostEl.addEventListener('pointerdown', function (ev) {
        activePtrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        try { hostEl.setPointerCapture(ev.pointerId); } catch (e) {}
        if (activePtrs.size === 2) {
          const pts = Array.from(activePtrs.values());
          pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          pinchMidX = (pts[0].x + pts[1].x) * 0.5;
          pinchMidY = (pts[0].y + pts[1].y) * 0.5;
          dragMode = 'pinch';
        } else if (activePtrs.size === 1) {
          lastPX = ev.clientX; lastPY = ev.clientY;
          if (monkMode) dragMode = 'monk';
          else if (ev.button === 2 || ev.shiftKey) dragMode = 'pan';
          else dragMode = 'orbit';
        }
      });
      hostEl.addEventListener('pointermove', function (ev) {
        if (!activePtrs.has(ev.pointerId)) return;
        activePtrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (activePtrs.size === 2 && !monkMode) {
          const pts = Array.from(activePtrs.values());
          const dNow = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          const mX = (pts[0].x + pts[1].x) * 0.5, mY = (pts[0].y + pts[1].y) * 0.5;
          if (pinchDist > 8 && dNow > 8) {
            orbit.tRadius = Math.max(8, Math.min(440, orbit.tRadius * (pinchDist / dNow)));
          }
          const dx = mX - pinchMidX, dy = mY - pinchMidY;
          const s = orbit.tRadius * 0.0016;
          const rx = Math.cos(orbit.tTheta), rz = -Math.sin(orbit.tTheta);
          const fx = -Math.sin(orbit.tTheta), fz = -Math.cos(orbit.tTheta);
          orbit.tTarget.x = Math.max(-320, Math.min(320, orbit.tTarget.x - dx * s * rx + dy * s * fx));
          orbit.tTarget.z = Math.max(-320, Math.min(320, orbit.tTarget.z - dx * s * rz + dy * s * fz));
          pinchDist = dNow; pinchMidX = mX; pinchMidY = mY;
          return;
        }
        if (!dragMode || dragMode === 'pinch') return;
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
      const stopDrag = function (ev) {
        activePtrs.delete(ev.pointerId);
        if (activePtrs.size === 0) dragMode = null;
        else if (activePtrs.size === 1) {
          const rem = Array.from(activePtrs.values())[0];
          lastPX = rem.x; lastPY = rem.y;
          dragMode = monkMode ? 'monk' : 'orbit';
        }
      };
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

      /* Illuminated PNG Postcard Export (Renders fresh frame + parchment caption banner) */
      const postBtn = viewEl.querySelector('[data-action="capture-postcard"]');
      if (postBtn) {
        postBtn.addEventListener('click', function () {
          const renderer = _sharedRenderer;
          if (!renderer || !scene || !camera) return;
          renderWithRealismPipeline(scene, camera, currentPhase, skyDome);
          const glCanvas = renderer.domElement;
          const w = glCanvas.width, h = glCanvas.height;
          const out = document.createElement('canvas');
          out.width = w; out.height = h;
          const g = out.getContext('2d');
          g.drawImage(glCanvas, 0, 0, w, h);
          const barH = Math.max(66, Math.round(h * 0.11));
          g.fillStyle = 'rgba(244, 234, 210, 0.92)';
          g.fillRect(0, h - barH, w, barH);
          g.strokeStyle = '#b88b2e'; g.lineWidth = Math.max(2, Math.round(h * 0.004));
          g.beginPath(); g.moveTo(0, h - barH); g.lineTo(w, h - barH); g.stroke();
          g.fillStyle = '#241c15';
          g.font = 'bold ' + Math.max(18, Math.round(barH * 0.36)) + 'px Georgia, serif';
          g.fillText(shrine.name, 26, h - Math.round(barH * 0.54));
          g.fillStyle = '#6c3828';
          g.font = 'italic ' + Math.max(13, Math.round(barH * 0.24)) + 'px Georgia, serif';
          const phaseTxt = (document.getElementById('horo-phase-label') || {}).textContent || 'Sext';
          const seaTxt = (document.getElementById('dock-season-label') || {}).textContent || 'Summer';
          g.fillText(shrine.dedication + '  ·  ' + phaseTxt + '  ·  ' + seaTxt, 26, h - Math.round(barH * 0.20));
          g.textAlign = 'right'; g.fillStyle = '#7c6438';
          g.fillText('Peregrinatio in Terram Sanctorum', w - 26, h - Math.round(barH * 0.34));
          try {
            const link = document.createElement('a');
            link.download = 'pilgrim-' + id + '-postcard.png';
            link.href = out.toDataURL('image/png');
            link.click();
          } catch (e) {}
        });
      }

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
      sunLight.shadow.bias = -0.00025;
      sunLight.shadow.normalBias = 0.035;
      sunLight.shadow.camera.near = 18;
      sunLight.shadow.camera.far = 480;
      const sd = 155;
      sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
      sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
      scene.add(sunLight);
      scene.add(sunLight.target);

      fillLight = new THREE.DirectionalLight(0xadc6e0, 0.28);
      fillLight.position.set(-70, 85, -55);
      scene.add(fillLight);

      skyDome = createAtmosphericSkyDome();
      scene.add(skyDome.mesh);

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

      try {
      spec.build({
        scene: scene, body: body, roof: roofGroup, mat: mat,
        arch: P.ARCH_KIT,
        addBox: addBox, addSpire: addSpire, addShellBox: addShellBox, addShellMesh: addShellMesh,
        addCandle: addCandle, createGableRoof: createGableRoof, createLeanToRoof: createLeanToRoof,
        createRibArch: createRibArch, makeAshlarTexture: makeAshlarTexture,
        makeStainedGlassTexture: makeStainedGlassTexture, makeIncisedPierTexture: makeIncisedPierTexture,
        makeChequeredFloorTexture: makeChequeredFloorTexture, makeRubensTexture: makeRubensTexture,
        makeGospelsFolioTexture: makeGospelsFolioTexture
      });
      } catch (buildErr) {
        console.error('[Peregrinatio] Scene build error for ' + id + ':', buildErr);
      }
      Object.keys(shellGroups).forEach(function (name) { body.add(shellGroups[name].group); });
      /* Global Architectural Refinement: Seal All Roofs/Gables & Add 3D Recessed Window Reveals */
      sealRoofsAndGablesGlobally(body, mat.trim, mat.lead);
      upgradeWindowRevealsGlobally(body, shellGroups, mat.trim, cloneMatForShell);

      seasonCtx = createSeasonContext(scene);
      seasonCtx.targetProgress = currentSeasonProgress;
      seasonCtx.currentProgress = currentSeasonProgress;
      seasonCtx.weatherMode = currentWeatherMode;
      enhancePrecinctAndAtmosphere(scene, body, !!spec.customGround, seasonCtx, id);
      /* Compute roof shelter volume + add dark underside roof light-blocker (prevents low-angle seam leaks!) */
      if (roofGroup && !seasonCtx.isOpenRuin) {
        const rBox = new THREE.Box3().setFromObject(roofGroup);
        if (!rBox.isEmpty()) {
          seasonCtx.uniforms.uShelterMin.value.set(rBox.min.x + 1.2, rBox.min.y + 0.5, rBox.min.z + 1.2);
          seasonCtx.uniforms.uShelterMax.value.set(rBox.max.x - 1.2, rBox.max.y, rBox.max.z - 1.2);
          seasonCtx.uniforms.uHasShelter.value = roofGroup.visible ? 1.0 : 0.0;
          /* Invisible to upward/interior camera if needed, casts solid shadow downward to seal gable/wall seams */
          const rw = Math.max(4, (rBox.max.x - rBox.min.x) - 3.0);
          const rd = Math.max(4, (rBox.max.z - rBox.min.z) * 0.42);
          const blocker = new THREE.Mesh(
            new THREE.PlaneGeometry(rw, rd),
            new THREE.MeshStandardMaterial({ color: 0x3b342b, roughness: 0.96, side: THREE.DoubleSide })
          );
          blocker.rotation.x = Math.PI / 2;
          blocker.position.set((rBox.min.x + rBox.max.x) * 0.5, rBox.min.y + 0.25, (rBox.min.z + rBox.max.z) * 0.5);
          blocker.castShadow = true;
          blocker.receiveShadow = false;
          roofGroup.add(blocker);
        }
      }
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
      scene = camera = hemiLight = sunLight = fillLight = skyDome = roofGroup = monkGroup = monkLanternLight = seasonCtx = null;
      candleLights = []; candleHalos = []; stainedGlassMats = [];
      shellGroups = {}; shellTargets = {}; monkPhysics = { obstacles: [], floors: [] };
      sceneBuilt = false;
    }

    const controller = {
      enter: function (phase, seasonProgress, weatherMode) {
        currentPhase = phase || currentPhase;
        if (typeof seasonProgress === 'number') currentSeasonProgress = seasonProgress;
        if (typeof weatherMode === 'string') currentWeatherMode = weatherMode;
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
        toggleActive = false;
        manualGhostAll = false;
        if (viewEl) {
          viewEl.classList.remove('active');
          const hsL = viewEl.querySelector('.hotspot-layer');
          const hsP = viewEl.querySelector('.hotspot-popover');
          const hsB = viewEl.querySelector('[data-action="hotspots-toggle"]');
          const lyrB = viewEl.querySelector('[data-action="layer-toggle"]');
          const ghoB = viewEl.querySelector('[data-action="ghost-walls"]');
          if (hsL) hsL.classList.add('hidden');
          if (hsP) hsP.classList.add('hidden');
          if (hsB) hsB.classList.remove('active');
          if (lyrB) lyrB.classList.remove('active');
          if (ghoB) ghoB.classList.remove('active');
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
      },
      setWeather: function (weatherMode) {
        if (typeof weatherMode !== 'string') return;
        currentWeatherMode = weatherMode;
        if (seasonCtx) seasonCtx.weatherMode = weatherMode;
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
