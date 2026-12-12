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
     Procedural PBR Texture & Atmospheric Realism Helpers (Zero External Assets)
     ------------------------------------------------------------------------ */
  let _sharedLeadMaps = null;
  let _sharedGrassMap = null;
  let _sharedWaterBump = null;
  const _ashlarBumpCache = {};

  function getSharedAshlarDetailMaps(repeatX, repeatY) {
    const key = (repeatX || 3) + 'x' + (repeatY || 3);
    if (_ashlarBumpCache[key]) return _ashlarBumpCache[key];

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
        const hShade = 175 + ((r * 37 + col * 53) % 46);
        bg.fillStyle = 'rgb(' + hShade + ',' + hShade + ',' + hShade + ')';
        bg.fillRect(x + 2, y + 2, 108, rowH - 4);

        const rShade = 196 + ((r * 29 + col * 41) % 34);
        rg.fillStyle = 'rgb(' + rShade + ',' + rShade + ',' + rShade + ')';
        rg.fillRect(x + 2, y + 2, 108, rowH - 4);

        /* Recessed mortar groove (dark in bump = recessed, bright in roughness = very matte) */
        bg.strokeStyle = '#383838'; bg.lineWidth = 3.2; bg.strokeRect(x, y, 112, rowH);
        rg.strokeStyle = '#f5f5f5'; rg.lineWidth = 3.2; rg.strokeRect(x, y, 112, rowH);
      }
    }
    /* Fine tactile mineral pitting */
    for (let i = 0; i < 2400; i++) {
      const px = (i * 197) % sz, py = (i * 313) % sz;
      const v = (i % 2 === 0) ? 145 : 225;
      bg.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.16)';
      bg.fillRect(px, py, 2, 2);
    }

    const bumpTex = new THREE.CanvasTexture(bc);
    bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(repeatX || 3, repeatY || 3);

    const roughTex = new THREE.CanvasTexture(rc);
    roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;
    roughTex.repeat.set(repeatX || 3, repeatY || 3);

    _ashlarBumpCache[key] = { bumpMap: bumpTex, roughnessMap: roughTex };
    return _ashlarBumpCache[key];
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
        const hash = Math.sin(r * 12.9898 + col * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const delta = (frac - 0.5) * 2.0;
        g.fillStyle = delta > 0
          ? 'rgba(255,248,232,' + (delta * 0.095).toFixed(3) + ')'
          : 'rgba(28,18,10,' + (-delta * 0.105).toFixed(3) + ')';
        g.fillRect(x, y, 112, rowH);

        /* Subtle top-edge highlight & lower-edge shadow bevel */
        g.fillStyle = 'rgba(255,250,238,0.06)';
        g.fillRect(x + 2, y + 2, 108, 3);
        g.fillStyle = 'rgba(24,16,10,0.06)';
        g.fillRect(x + 2, y + rowH - 4, 108, 2);

        g.strokeStyle = lineHex || 'rgba(72,56,36,0.28)';
        g.lineWidth = 1.8;
        g.strokeRect(x, y, 112, rowH);
      }
    }

    /* Fine mineral grain & subtle vertical rain-wash weathering streaks */
    for (let i = 0; i < 2200; i++) {
      const px = (i * 223 + 17) % sz;
      const py = (i * 359 + 41) % sz;
      g.fillStyle = i % 3 === 0 ? 'rgba(255,250,238,0.055)' : 'rgba(32,22,12,0.055)';
      g.fillRect(px, py, 2, 2);
    }
    for (let s = 0; s < 14; s++) {
      const sx = (s * 41 + 13) % sz;
      const grad = g.createLinearGradient(0, 0, 0, sz);
      grad.addColorStop(0, 'rgba(34,28,20,0.075)');
      grad.addColorStop(0.55, 'rgba(34,28,20,0.015)');
      grad.addColorStop(1, 'rgba(38,46,26,0.045)');
      g.fillStyle = grad;
      g.fillRect(sx, 0, 14 + (s % 4) * 5, sz);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 3, repeatY || 3);
    const detail = getSharedAshlarDetailMaps(repeatX || 3, repeatY || 3);
    tex.userData = { isAshlar: true, bumpMap: detail.bumpMap, roughnessMap: detail.roughnessMap };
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
      bg.fillStyle = '#eaeaea'; bg.fillRect(x, 0, 3, sz);
      bg.fillStyle = '#484848'; bg.fillRect(x + 3, 0, 2, sz);
      rg.fillStyle = '#888888'; rg.fillRect(x, 0, 4, sz);
    }
    for (let y = 0; y < sz; y += 64) {
      bg.fillStyle = '#5a5a5a'; bg.fillRect(0, y, sz, 2);
    }
    for (let i = 0; i < 600; i++) {
      const px = (i * 73) % sz, py = (i * 139) % sz;
      rg.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(60,60,60,0.12)';
      rg.fillRect(px, py, 6, 4);
    }

    const bump = new THREE.CanvasTexture(bc);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(6, 4);
    const rough = new THREE.CanvasTexture(rc);
    rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(6, 4);
    _sharedLeadMaps = { bumpMap: bump, roughnessMap: rough };
    return _sharedLeadMaps;
  }

  function getSharedGrassMap() {
    if (_sharedGrassMap) return _sharedGrassMap;
    const sz = 256;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 1800; i++) {
      const x = (i * 97 + 11) % sz, y = (i * 151 + 29) % sz;
      g.fillStyle = i % 3 === 0 ? 'rgba(220,235,190,0.18)' : 'rgba(60,78,44,0.16)';
      g.fillRect(x, y, 4 + (i % 5), 4 + ((i * 3) % 5));
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(16, 16);
    _sharedGrassMap = tex;
    return tex;
  }

  function getSharedWaterBump() {
    if (_sharedWaterBump) return _sharedWaterBump;
    const sz = 256;
    const c = document.createElement('canvas'); c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, sz, sz);
    for (let y = 0; y < sz; y += 8) {
      g.strokeStyle = y % 16 === 0 ? 'rgba(230,230,230,0.45)' : 'rgba(55,55,55,0.42)';
      g.lineWidth = 2.5;
      g.beginPath();
      for (let x = 0; x <= sz; x += 16) {
        const dy = Math.sin((x / sz) * Math.PI * 4 + y * 0.25) * 3.5;
        if (x === 0) g.moveTo(x, y + dy);
        else g.lineTo(x, y + dy);
      }
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(14, 14);
    _sharedWaterBump = tex;
    return tex;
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
        uSunGlowAmt:   { value: 0.42 }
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
        'varying vec3 vDir;',
        'void main() {',
        '  vec3 d = normalize(vDir);',
        '  float h = clamp(d.y, 0.0, 1.0);',
        '  vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));',
        '  col = mix(col, uTopColor, smoothstep(0.20, 0.85, h));',
        '  float sunDot = max(dot(d, normalize(uSunDir)), 0.0);',
        '  float glow = pow(sunDot, 10.0) * 0.45 + pow(sunDot, 96.0) * 0.75;',
        '  col += uSunGlowColor * glow * uSunGlowAmt;',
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
        /* Ground bounce disc inside mini env scene so undersides reflect warm earth */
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

  /* Upgrade all MeshStandardMaterials in-place (preserves Ghost Walls cloned references!) */
  function enhanceSceneMaterials(rootScene, renderer, stainedGlassOut) {
    const maxAniso = (renderer && renderer.capabilities && renderer.capabilities.getMaxAnisotropy)
      ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
      : 4;
    const leadMaps = getSharedLeadMaps();
    const grassMap = getSharedGrassMap();
    const waterBump = getSharedWaterBump();
    const seen = new Set();

    rootScene.traverse(function (obj) {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach(function (m) {
        if (!m || seen.has(m)) return;
        seen.add(m);

        if (m.map && m.map.isTexture) m.map.anisotropy = maxAniso;
        if (!m.isMeshStandardMaterial) return;

        /* 1. Ashlar & custom masonry/brick/flint/incised textures -> crisp bump & roughness */
        if (m.map && m.map.userData && m.map.userData.isAshlar) {
          if (!m.bumpMap) { m.bumpMap = m.map.userData.bumpMap; m.bumpScale = 0.16; }
          if (!m.roughnessMap) { m.roughnessMap = m.map.userData.roughnessMap; }
          m.envMapIntensity = 0.34;
        } else if (m.map && m.emissiveIntensity >= 0.3) {
          /* 2. Stained-glass windows: track for liturgical luminance & give subtle glass sheen */
          m.metalness = Math.max(m.metalness || 0, 0.12);
          m.envMapIntensity = 0.9;
          if (stainedGlassOut) stainedGlassOut.push({ mat: m, base: m.emissiveIntensity });
        } else if (m.map) {
          /* 3. Other mapped surfaces (Roman brick, knapped flint, incised piers, chequered floor) */
          if (!m.bumpMap && m.roughness > 0.5) { m.bumpMap = m.map; m.bumpScale = 0.11; }
          m.envMapIntensity = m.roughness < 0.5 ? 0.85 : 0.36;
        } else if (m.color) {
          /* 4. Unmapped palette materials: lead/slate roofs, gold, water, marble, grass */
          const hex = m.color.getHex();
          if (m.metalness >= 0.65) {
            m.envMapIntensity = 1.28; // Gilded crosses, organ pipes, shrines
          } else if (m.roughness <= 0.32 && m.metalness >= 0.15) {
            /* Water planes */
            if (!m.bumpMap) { m.bumpMap = waterBump; m.bumpScale = 0.08; }
            m.envMapIntensity = 1.18;
          } else if (m.metalness >= 0.2 && m.roughness >= 0.5 && m.roughness <= 0.72) {
            /* Lead & slate pitched roofs -> standing-seam ribs + sky reflection */
            if (!m.bumpMap) { m.bumpMap = leadMaps.bumpMap; m.bumpScale = 0.12; }
            if (!m.roughnessMap) { m.roughnessMap = leadMaps.roughnessMap; }
            m.envMapIntensity = 0.82;
          } else if (m.roughness <= 0.42 && m.metalness >= 0.1) {
            /* Purbeck marble shafts & tomb slabs */
            m.envMapIntensity = 0.95;
          } else if (hex === 0x4b6340 || hex === 0x3c5236 || hex === 0x3f5837 || hex === 0x3f5637 || hex === 0x3d5736) {
            /* Subtle meadow grain on flat grass expanses */
            m.map = grassMap;
            m.envMapIntensity = 0.22;
          } else {
            m.envMapIntensity = 0.35;
          }
        }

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
    let fillLight = null;
    let skyDome = null;
    let getPhaseEnv = null;
    let sunMesh = null;
    let moonMesh = null;
    let starField = null;
    let roofGroup = null;
    let candleLights = [];
    let stainedGlassMats = [];
    let currentPhase = 'day';
    const sunDirVec = new THREE.Vector3(100, 155, 76);
    let lastShadowHalf = 155;
    let lastShadowX = 0, lastShadowZ = 0;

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
      }
      if (getPhaseEnv) {
        const envTex = getPhaseEnv(phase, cfg);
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
      lastShadowHalf = -1; // Force shadow frustum refresh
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

      updateDynamicShadowFrustum();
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

      /* Soft sky-bounce fill light opposite sun so shadowed stonework keeps sculptural depth */
      fillLight = new THREE.DirectionalLight(0xadc6e0, 0.26);
      fillLight.position.set(-70, 85, -55);
      scene.add(fillLight);

      /* Atmospheric 3-stop sky dome & cached PMREM environment reflections */
      skyDome = createAtmosphericSkyDome();
      scene.add(skyDome.mesh);
      getPhaseEnv = createEnvMapManager(renderer);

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
        addSpire: addSpire,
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
      stainedGlassMats = [];
      enhanceSceneMaterials(scene, renderer, stainedGlassMats);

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

  P.SCENE_HOST = {
    register: register,
    realism: {
      makeAshlarTexture: makeAshlarTexture,
      createAtmosphericSkyDome: createAtmosphericSkyDome,
      createEnvMapManager: createEnvMapManager,
      enhanceSceneMaterials: enhanceSceneMaterials,
      addSpire: addSpire
    }
  };
})(window);
