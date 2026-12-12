/* ==========================================================================
   3D SCENE MODULE: Durham Cathedral (1:1m Proportional Massing, Zero Cones,
   Extruded Gable Roofs, South Cloister Garth, Vivid Candlelit Night,
   Full-Viewport Unrestricted Orbit/Pan/Zoom & Camera-Relative Walk as Monk)
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  let initialized = false;
  let active = false;
  let viewEl = null;
  let hostEl = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let animId = null;

  /* Lighting & Atmosphere handles */
  let hemiLight = null;
  let sunLight = null;
  let fillLight = null;
  let skyDome = null;
  let getPhaseEnv = null;
  let sunMesh = null;
  let moonMesh = null;
  let starField = null;
  let candleLights = [];
  let stainedGlassMats = [];
  let sunShafts = [];
  let sunDirVec = null;
  let lastShadowHalf = 135;
  let lastShadowX = 0, lastShadowZ = 0;
  let roofGroup = null;
  let roofCut = false;
  let manualGhostAll = false;
  let activeVpKey = 'west';

  /* Non-destructive architectural wall shell transparency registry */
  const shellGroups = {};
  const shellTargets = {};

  function getShell(name) {
    if (!shellGroups[name]) {
      const g = new THREE.Group();
      g.name = 'durham-shell-' + name;
      shellGroups[name] = { group: g, mats: [], matMap: new Map(), currentOpacity: 1.0 };
      shellTargets[name] = 1.0;
    }
    return shellGroups[name];
  }

  function shellMat(name, baseMat) {
    const sh = getShell(name);
    if (sh.matMap.has(baseMat)) return sh.matMap.get(baseMat);
    const cloned = baseMat.clone();
    sh.matMap.set(baseMat, cloned);
    sh.mats.push(cloned);
    return cloned;
  }

  function addShellBox(shellName, w, h, d, x, y, z, baseMat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), shellMat(shellName, baseMat));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    getShell(shellName).group.add(m);
    return m;
  }

  function recomputeShellTargets() {
    const vp = VIEWPOINTS[activeVpKey];
    const ghost = (!monkMode && vp && vp.ghost) ? vp.ghost : null;
    const ghostOp = (ghost && typeof ghost.opacity === 'number') ? ghost.opacity : 0.14;

    Object.keys(shellGroups).forEach(function (name) {
      let target = 1.0;
      if (manualGhostAll && !monkMode) target = 0.15;
      else if (ghost && ghost.shells && ghost.shells.indexOf(name) !== -1) target = ghostOp;
      shellTargets[name] = target;
    });

    if (roofGroup) {
      roofGroup.visible = !(roofCut || !!(ghost && ghost.roof));
    }
    if (viewEl) {
      const gBtn = viewEl.querySelector('#btn-durham-ghost');
      if (gBtn) {
        const anyG = manualGhostAll || !!(ghost && ghost.shells && ghost.shells.length);
        gBtn.classList.toggle('active', anyG && !monkMode);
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

  /* Unrestricted spherical orbit state */
  const orbit = {
    theta: -0.78,      // Azimuth around cathedral
    phi: 1.08,         // Polar angle (0.04 = straight-down aerial, 1.54 = ground)
    radius: 145,
    target: null,      // THREE.Vector3
    tTheta: -0.78,
    tPhi: 1.08,
    tRadius: 145,
    tTarget: null
  };

  /* Walk as Monk state (camera-relative, never reversed) */
  let monkMode = false;
  let monkGroup = null;
  let monkLanternLight = null;
  const monkPos = { x: -72, z: 0, yaw: 0 };
  const monkLook = { yaw: 0, pitch: 0.16 }; // yaw=0 looks +X (east toward West Portal & High Altar)
  const keys = { forward: false, back: false, left: false, right: false };

  /* Pointer drag state */
  let dragMode = null; // 'orbit' | 'pan' | 'monk'
  let lastPX = 0, lastPY = 0;

  let currentPhase = 'day';
  let currentSaintKey = null;
  let currentQuoteIdx = 0;

  /* ------------------------------------------------------------------------
     Procedural Sandstone & Norman Incised Pier Canvas Textures
     ------------------------------------------------------------------------ */
  function makeAshlarTexture(baseHex, lineHex) {
    if (P.SCENE_HOST && P.SCENE_HOST.realism && P.SCENE_HOST.realism.makeAshlarTexture) {
      return P.SCENE_HOST.realism.makeAshlarTexture(baseHex, lineHex, 3, 3);
    }
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);

    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      const offset = (row % 2) * 32;
      for (let col = -1; col < 5; col++) {
        const x = col * 64 + offset;
        const shade = (Math.random() - 0.5) * 14;
        g.fillStyle = shade > 0 ? 'rgba(255,248,230,0.06)' : 'rgba(30,20,10,0.06)';
        g.fillRect(x, y, 64, 32);
        g.strokeStyle = lineHex;
        g.lineWidth = 1.2;
        g.strokeRect(x, y, 64, 32);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function makeIncisedPierTexture(pattern) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#c8b28c';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#6f5c41';
    g.lineWidth = 4;

    if (pattern === 'chevron') {
      for (let y = 16; y < 256; y += 32) {
        g.beginPath();
        for (let x = 0; x <= 256; x += 32) {
          g.lineTo(x, y + ((x / 32) % 2 === 0 ? -10 : 10));
        }
        g.stroke();
      }
    } else if (pattern === 'spiral') {
      for (let i = -256; i < 512; i += 28) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 256, 256);
        g.stroke();
      }
    } else {
      for (let i = -256; i < 512; i += 32) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
        g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 3);
    return tex;
  }

  /* Helper: True Extruded Double-Pitched Triangular Gable Roof (ZERO cones) */
  function createGableRoof(lengthAlongX, widthAlongZ, ridgeHeight, material) {
    const shape = new THREE.Shape();
    shape.moveTo(-widthAlongZ / 2, 0);
    shape.lineTo(widthAlongZ / 2, 0);
    shape.lineTo(0, ridgeHeight);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: lengthAlongX,
      bevelEnabled: false
    });
    /* Rotate so extrusion runs along X centered at 0 */
    geom.translate(0, 0, -lengthAlongX / 2);
    geom.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geom, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /* Helper: Sloped Lean-To Aisle Roof */
  function createLeanToRoof(lengthX, widthZ, riseY, sideSign, material) {
    const shape = new THREE.Shape();
    /* rotateY(+PI/2) maps shape +x -> -z, so negate sideSign to slope outward */
    if (sideSign > 0) {
      shape.moveTo(0, 0);
      shape.lineTo(-widthZ, 0);
      shape.lineTo(0, riseY);
    } else {
      shape.moveTo(0, 0);
      shape.lineTo(widthZ, 0);
      shape.lineTo(0, riseY);
    }
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, { depth: lengthX, bevelEnabled: false });
    geom.translate(0, 0, -lengthX / 2);
    geom.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geom, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function addBox(parent, w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  /* ------------------------------------------------------------------------
     Build Proportional 1:1m Durham Cathedral, Cloisters & River Wear Gorge
     Coordinates: West = -X, East = +X, South (Cloisters) = +Z, North = -Z
     ------------------------------------------------------------------------ */
  function buildScene() {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xdce6f0, 0.0018);

    const stoneTex = makeAshlarTexture('#cbb896', 'rgba(84,68,46,0.28)');
    const warmStoneTex = makeAshlarTexture('#bfa984', 'rgba(72,56,36,0.32)');

    const matStone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.86, metalness: 0.04 });
    const matDarkStone = new THREE.MeshStandardMaterial({ map: warmStoneTex, roughness: 0.9, metalness: 0.05 });
    const matLeadRoof = new THREE.MeshStandardMaterial({ color: 0x525d66, roughness: 0.65, metalness: 0.25 });
    const matGrass = new THREE.MeshStandardMaterial({ color: 0x4b6340, roughness: 0.96 });
    const matCliff = new THREE.MeshStandardMaterial({ color: 0x6f6556, roughness: 0.95 });
    const matWater = new THREE.MeshStandardMaterial({ color: 0x2a4b63, roughness: 0.28, metalness: 0.22 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xe3b84c, roughness: 0.3, metalness: 0.8, emissive: 0x4a330a, emissiveIntensity: 0.25 });
    const matGlassWarm = new THREE.MeshStandardMaterial({
      color: 0xf4c977, emissive: 0xe89c31, emissiveIntensity: 0.45, roughness: 0.2
    });
    const matMarble = new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.35, metalness: 0.15 });
    const matCrimson = new THREE.MeshStandardMaterial({ color: 0x7c1f2c, roughness: 0.75 });

    /* Lights */
    hemiLight = new THREE.HemisphereLight(0xfff5e0, 0x45533e, 0.72);
    scene.add(hemiLight);

    sunDirVec = new THREE.Vector3(95, 155, 72);
    sunLight = new THREE.DirectionalLight(0xfff2d6, 1.24);
    sunLight.position.copy(sunDirVec);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.06;
    sunLight.shadow.camera.near = 18;
    sunLight.shadow.camera.far = 460;
    const sd = 135;
    sunLight.shadow.camera.left = -sd;
    sunLight.shadow.camera.right = sd;
    sunLight.shadow.camera.top = sd;
    sunLight.shadow.camera.bottom = -sd;
    scene.add(sunLight);
    scene.add(sunLight.target);

    fillLight = new THREE.DirectionalLight(0xadc6e0, 0.25);
    fillLight.position.set(-70, 85, -55);
    scene.add(fillLight);

    if (P.SCENE_HOST && P.SCENE_HOST.realism) {
      skyDome = P.SCENE_HOST.realism.createAtmosphericSkyDome();
      scene.add(skyDome.mesh);
      getPhaseEnv = P.SCENE_HOST.realism.createEnvMapManager(renderer);
    }

    /* 3D Sky Elements: Sun, Moon, Stars */
    sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(9, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xffe69c })
    );
    sunMesh.position.set(180, 160, -140);
    scene.add(sunMesh);

    moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(7, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xf4f0d8 })
    );
    moonMesh.position.set(-160, 145, -160);
    scene.add(moonMesh);

    const starPos = [];
    for (let i = 0; i < 650; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.random() * Math.PI * 0.46;
      const r = 340 + Math.random() * 40;
      starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) + 20, r * Math.sin(ph) * Math.sin(th));
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xf7edd0, size: 1.9, transparent: true, opacity: 0 }));
    scene.add(starField);

    /* ---------------- Landscape: River Wear Oxbow Peninsula ---------------- */
    const riverPlane = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), matWater);
    riverPlane.rotation.x = -Math.PI / 2;
    riverPlane.position.y = -18;
    scene.add(riverPlane);

    /* Elevated sandstone peninsula plateau */
    const plateau = new THREE.Mesh(new THREE.CylinderGeometry(118, 136, 18, 40), matCliff);
    plateau.position.set(5, -9, 10);
    plateau.receiveShadow = true;
    scene.add(plateau);

    const lawn = new THREE.Mesh(new THREE.CylinderGeometry(116, 118, 0.6, 40), matGrass);
    lawn.position.set(5, 0.1, 10);
    lawn.receiveShadow = true;
    scene.add(lawn);

    /* Outer wooded gorge banks beyond River Wear */
    const outerBank = new THREE.Mesh(
      new THREE.RingGeometry(155, 360, 48),
      new THREE.MeshStandardMaterial({ color: 0x3b4f35, roughness: 0.98, side: THREE.DoubleSide })
    );
    outerBank.rotation.x = -Math.PI / 2;
    outerBank.position.set(5, -6, 10);
    scene.add(outerBank);

    /* Stone bridge across the River Wear to the south-west (Prebends Bridge hint) */
    const bridgeG = new THREE.Group();
    addBox(bridgeG, 56, 3.2, 6, -126, -10, 56, matDarkStone);
    [-142, -126, -110].forEach(function (bx) {
      addBox(bridgeG, 4.5, 11, 6.6, bx, -14, 56, matDarkStone);
    });
    scene.add(bridgeG);

    /* Minimal Durham Castle keep silhouette across Palace Green to the north */
    const castleG = new THREE.Group();
    castleG.position.set(-14, 0, -96);
    addBox(castleG, 36, 12, 16, 0, 6, 0, matDarkStone);
    const keep = new THREE.Mesh(new THREE.CylinderGeometry(10, 11, 18, 8), matDarkStone);
    keep.position.set(16, 15, -6);
    castleG.add(keep);
    scene.add(castleG);

    /* Subtle woodland clusters along cliff edge */
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x314a2c, roughness: 0.95 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.95 });
    const treeCoords = [
      [-92, -32], [-96, 18], [-86, 54], [-72, 82], [-34, 96], [28, 98],
      [78, 74], [98, 22], [96, -34], [74, -68], [-78, -62]
    ];
    treeCoords.forEach(function (tc) {
      const tr = new THREE.Group();
      tr.position.set(tc[0], 0, tc[1]);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 5, 6), trunkMat);
      st.position.y = 2.5;
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2, 0), treeMat);
      foliage.position.y = 7;
      tr.add(st, foliage);
      scene.add(tr);
    });

    /* ---------------- DURHAM CATHEDRAL (1:1m Proportional Massing) ----------------
       Center of Crossing = (0, 0, 0)
       West Towers: x = -64..-54   | Galilee Chapel: x = -79..-64 (cliff-hanging)
       Nave:        x = -54..-7    (length 47m + west bay = 61m)
       Crossing:    x = -7..+7     (14m square, Tower height = 66m)
       Main Transepts: z = -26..+26 (52m wide)
       Choir:       x = +7..+49    (42m long)
       Nine Altars: x = +49..+60   (11m deep, 40m wide z = -20..+20)
       ----------------------------------------------------------------------------- */
    const cat = new THREE.Group();
    scene.add(cat);
    roofGroup = new THREE.Group();
    cat.add(roofGroup);

    /* Paving floor */
    addBox(cat, 146, 0.6, 26, -8, 0.3, 0, matDarkStone);
    addBox(cat, 18, 0.6, 54, 0, 0.3, 0, matDarkStone);
    addBox(cat, 14, 0.6, 42, 54.5, 0.3, 0, matDarkStone);

    /* 1. NAVE & CHOIR WALLS, CLERESTORY & BUTTRESSES (Tagged into northShell / southShell for non-destructive ghosting) */
    addShellBox('northShell', 48, 12, 1.4, -31, 6, -12.25, matStone);
    addShellBox('southShell', 48, 12, 1.4, -31, 6, 12.25, matStone);
    addShellBox('northShell', 48, 11, 1.2, -31, 17.5, -6.4, matStone);
    addShellBox('southShell', 48, 11, 1.2, -31, 17.5, 6.4, matStone);

    addShellBox('northShell', 42, 12, 1.4, 28, 6, -12.25, matStone);
    addShellBox('southShell', 42, 12, 1.4, 28, 6, 12.25, matStone);
    addShellBox('northShell', 42, 11, 1.2, 28, 17.5, -6.4, matStone);
    addShellBox('southShell', 42, 11, 1.2, 28, 17.5, 6.4, matStone);

    for (let x = -50; x <= 46; x += 8) {
      if (Math.abs(x) < 9) continue;
      addShellBox('northShell', 1.4, 12.5, 1.8, x, 6.25, -13.4, matDarkStone);
      addShellBox('southShell', 1.4, 12.5, 1.8, x, 6.25,  13.4, matDarkStone);
      addShellBox('northShell', 2.0, 4.8, 1.4, x, 18.2, -6.5, matGlassWarm);
      addShellBox('southShell', 2.0, 4.8, 1.4, x, 18.2,  6.5, matGlassWarm);
    }

    /* 2. MAIN TRANSEPTS (z = -26..+26, width 14m) */
    // North Transept
    addBox(cat, 1.4, 22, 19, -7, 11, -16.5, matStone);
    addBox(cat, 1.4, 22, 19, 7, 11, -16.5, matStone);
    addBox(cat, 14, 22, 1.6, 0, 11, -26, matStone);
    addBox(cat, 6.5, 11, 1.9, 0, 12, -26, matGlassWarm);
    // South Transept
    addBox(cat, 1.4, 22, 19, -7, 11, 16.5, matStone);
    addBox(cat, 1.4, 22, 19, 7, 11, 16.5, matStone);
    addBox(cat, 14, 22, 1.6, 0, 11, 26, matStone);
    addBox(cat, 6.5, 11, 1.9, 0, 12, 26, matGlassWarm);

    /* 3. CHAPEL OF THE NINE ALTARS (Broad 40m East Transept, x = +49..+60, z = -20..+20) */
    addBox(cat, 1.8, 24, 40, 60, 12, 0, matStone);
    addBox(cat, 11, 24, 1.6, 54.5, 12, -20, matStone);
    addBox(cat, 11, 24, 1.6, 54.5, 12, 20, matStone);
    // Octagonal corner turrets on East Front with faceted stone spirelet caps
    [-20, 20].forEach(function (z) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 31, 8), matDarkStone);
      tur.position.set(60.5, 15.5, z);
      cat.add(tur);
      if (P.SCENE_HOST && P.SCENE_HOST.realism) {
        P.SCENE_HOST.realism.addSpire(cat, 60.5, 31, z, 1.75, 6.2, matDarkStone, matGold);
      }
    });
    // Tall East Lancets + Iconic 9m Twelve-Petal East Rose Window
    [-12, -6, 6, 12].forEach(function (z) {
      addBox(cat, 2.2, 13, 1.8, 60, 10, z, matGlassWarm);
    });
    const roseRing = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.45, 12, 24), matDarkStone);
    roseRing.rotation.y = Math.PI / 2;
    roseRing.position.set(60.3, 16.2, 0);
    cat.add(roseRing);
    const roseDisc = new THREE.Mesh(new THREE.CircleGeometry(4.3, 24), matGlassWarm);
    roseDisc.rotation.y = Math.PI / 2;
    roseDisc.position.set(60.15, 16.2, 0);
    cat.add(roseDisc);
    const roseDiscIn = new THREE.Mesh(new THREE.CircleGeometry(4.3, 24), matGlassWarm);
    roseDiscIn.rotation.y = -Math.PI / 2;
    roseDiscIn.position.set(59.05, 16.2, 0);
    cat.add(roseDiscIn);
    // Twelve stone mullions radiating across Rose Window
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.35, 8.6, 0.25), matDarkStone);
      spoke.position.set(60.3, 16.2, 0);
      spoke.rotation.x = (i * Math.PI) / 6;
      cat.add(spoke);
    }

    /* 4. STEPPED TWO-STAGE CENTRAL CROSSING TOWER (66m High — Flat Openwork Parapet, NO Cones) */
    // Lower Lantern Stage (y = 22..47m, 14.4m square)
    addBox(cat, 14.4, 25, 14.4, 0, 34.5, 0, matStone);
    // Gallery parapet collar at y = 47.5m
    addBox(cat, 15.6, 1.6, 15.6, 0, 47.5, 0, matDarkStone);
    // Recessed Narrower Upper Belfry Stage (y = 47..64m, 11.8m square)
    addBox(cat, 11.8, 17, 11.8, 0, 55.5, 0, matStone);
    // Perpendicular traceried windows on all 4 tower faces
    [-6.0, 6.0].forEach(function (side) {
      addBox(cat, 2.6, 11, 0.5, -2.6, 35, side * 1.21, matGlassWarm);
      addBox(cat, 2.6, 11, 0.5, 2.6, 35, side * 1.21, matGlassWarm);
      addBox(cat, 0.5, 11, 2.6, side * 1.21, 35, -2.6, matGlassWarm);
      addBox(cat, 0.5, 11, 2.6, side * 1.21, 35, 2.6, matGlassWarm);

      addBox(cat, 2.2, 9.5, 0.5, -2.2, 55, side, matGlassWarm);
      addBox(cat, 2.2, 9.5, 0.5, 2.2, 55, side, matGlassWarm);
      addBox(cat, 0.5, 9.5, 2.2, side, 55, -2.2, matGlassWarm);
      addBox(cat, 0.5, 9.5, 2.2, side, 55, 2.2, matGlassWarm);
    });
    // Flat crenellated openwork parapet + 4 chamfered corner buttress turrets (to 66.5m)
    for (let p = -5; p <= 5; p += 2.5) {
      addBox(cat, 1.2, 2.2, 0.9, p, 65.1, -5.6, matDarkStone);
      addBox(cat, 1.2, 2.2, 0.9, p, 65.1, 5.6, matDarkStone);
      addBox(cat, 0.9, 2.2, 1.2, -5.6, 65.1, p, matDarkStone);
      addBox(cat, 0.9, 2.2, 1.2, 5.6, 65.1, p, matDarkStone);
    }
    [[-6.2, -6.2], [6.2, -6.2], [-6.2, 6.2], [6.2, 6.2]].forEach(function (c) {
      addBox(cat, 2.2, 44, 2.2, c[0], 44, c[1], matDarkStone);
    });

    /* 5. TWIN WESTERN TOWERS (44m High — Flat Crenellated + 8 Signature Corner Pinnacles) */
    [-9.2, 9.2].forEach(function (tz) {
      // Tower shaft (x = -62..-53, 9m square, y = 0..41m)
      addBox(cat, 9.2, 41, 9.2, -57.5, 20.5, tz, matStone);
      // Horizontal Romanesque stringcourses
      [14, 24, 34, 41].forEach(function (sy) {
        addBox(cat, 9.8, 0.8, 9.8, -57.5, sy, tz, matDarkStone);
      });
      // Openwork pierced parapet
      for (let k = -3.6; k <= 3.6; k += 2.4) {
        addBox(cat, 1.0, 2.2, 0.8, -57.5 + k, 42.1, tz - 4.3, matDarkStone);
        addBox(cat, 1.0, 2.2, 0.8, -57.5 + k, 42.1, tz + 4.3, matDarkStone);
      }
      // 4 slender corner pinnacles per tower crowned with Durham's 1801 octagonal stone spirelets
      [[-4.3, -4.3], [4.3, -4.3], [-4.3, 4.3], [4.3, 4.3]].forEach(function (pc) {
        addBox(cat, 1.1, 4.2, 1.1, -57.5 + pc[0], 43.1, tz + pc[1], matDarkStone);
        if (P.SCENE_HOST && P.SCENE_HOST.realism) {
          P.SCENE_HOST.realism.addSpire(cat, -57.5 + pc[0], 45.2, tz + pc[1], 0.78, 5.2, matDarkStone, matGold);
        }
      });
    });
    // West Front central bay above open West Portal (tagged westShell for unobstructed Nave view)
    addShellBox('westShell', 2.2, 17, 10, -56.5, 15, 0, matStone);
    addShellBox('westShell', 2.5, 8.5, 5.8, -56.5, 15.5, 0, matGlassWarm);

    /* 6. CLIFF-HANGING GALILEE CHAPEL (x = -76..-62 — outer enclosure tagged galileeShell so Bede's Tomb shines through!) */
    addShellBox('galileeShell', 14, 10.5, 22, -69, 5.25, 0, matStone);
    addShellBox('galileeShell', 14.4, 1.0, 22.4, -69, 10.8, 0, matLeadRoof);
    // Massive stepped stone undercroft piers gripping the western sandstone cliff down to river level
    [-8.5, -2.8, 2.8, 8.5].forEach(function (gz) {
      addBox(cat, 12, 16, 2.4, -71, -8, gz, matDarkStone);
    });
    // Tomb of the Venerable Bede inside Galilee Chapel
    addBox(cat, 3.2, 1.3, 1.6, -69, 1.0, 4.2, matMarble);

    /* 7. TRUTHFUL EXTRUDED DOUBLE-PITCHED GABLE ROOFS & LEAN-TO AISLES (Toggled by Roof Cutaway) */
    const naveRoof = createGableRoof(48, 13.6, 6.2, matLeadRoof);
    naveRoof.position.set(-31, 23, 0);
    roofGroup.add(naveRoof);

    const choirRoof = createGableRoof(42, 13.6, 6.2, matLeadRoof);
    choirRoof.position.set(28, 23, 0);
    roofGroup.add(choirRoof);

    // Transept gable roofs (running along Z)
    const northTransRoof = createGableRoof(19, 14.2, 6.0, matLeadRoof);
    northTransRoof.rotation.y = Math.PI / 2;
    northTransRoof.position.set(0, 22, -16.5);
    roofGroup.add(northTransRoof);

    const southTransRoof = createGableRoof(19, 14.2, 6.0, matLeadRoof);
    southTransRoof.rotation.y = Math.PI / 2;
    southTransRoof.position.set(0, 22, 16.5);
    roofGroup.add(southTransRoof);

    // Nine Altars gable roof (running along Z, 40m wide)
    const eastRoof = createGableRoof(40, 11.4, 5.6, matLeadRoof);
    eastRoof.rotation.y = Math.PI / 2;
    eastRoof.position.set(54.5, 24, 0);
    roofGroup.add(eastRoof);

    // Sloped lean-to roofs over Nave & Choir side aisles
    [-1, 1].forEach(function (side) {
      const nAisle = createLeanToRoof(48, 6.0, 3.2, side, matLeadRoof);
      nAisle.position.set(-31, 12, side * 6.4);
      roofGroup.add(nAisle);

      const cAisle = createLeanToRoof(42, 6.0, 3.2, side, matLeadRoof);
      cAisle.position.set(28, 12, side * 6.4);
      roofGroup.add(cAisle);
    });

    /* 8. INTERIOR ARCHITECTURE: Incised Norman Drum Piers, Rib Vaults, Rood Cross & Feretory */
    const pierPatterns = ['chevron', 'spiral', 'lozenge'];
    const pierMats = pierPatterns.map(function (pt) {
      return new THREE.MeshStandardMaterial({ map: makeIncisedPierTexture(pt), roughness: 0.85 });
    });

    for (let i = 0; i < 6; i++) {
      const px = -49 + i * 7.8;
      [-6.2, 6.2].forEach(function (pz) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 11.2, 18), pierMats[i % 3]);
        pier.position.set(px, 5.6, pz);
        pier.castShadow = true;
        cat.add(pier);
        // Capital & plinth
        addBox(cat, 2.7, 0.9, 2.7, px, 11.4, pz, matDarkStone);
        addBox(cat, 2.8, 0.8, 2.8, px, 0.4, pz, matDarkStone);
      });

      /* Pointed Norman rib vault arches spanning the nave (TubeGeometry) */
      const archCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(px, 11.8, -6.2),
        new THREE.Vector3(px, 22.8, 0),
        new THREE.Vector3(px, 11.8, 6.2)
      );
      const rib = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 18, 0.28, 8, false), matDarkStone);
      cat.add(rib);
    }

    // Choir stalls & Neville Screen reredos
    addBox(cat, 20, 2.4, 1.8, 20, 1.2, -5.2, matDarkStone);
    addBox(cat, 20, 2.4, 1.8, 20, 1.2, 5.2, matDarkStone);
    addBox(cat, 1.4, 8.8, 11.2, 38, 4.4, 0, matStone); // Neville Screen

    // High Altar & Gleaming Gilded Rood / Altar Cross
    addBox(cat, 2.4, 1.3, 5.2, 35.2, 0.95, 0, matCrimson);
    addBox(cat, 0.28, 4.6, 0.28, 35.4, 4.1, 0, matGold);
    addBox(cat, 0.28, 0.28, 2.4, 35.4, 5.2, 0, matGold);

    // Elevated Feretory of St Cuthbert immediately east of the Neville Screen (x = 44.5)
    addBox(cat, 8.2, 1.1, 7.6, 44.5, 0.55, 0, matDarkStone);
    addBox(cat, 4.2, 1.6, 2.2, 44.5, 1.8, 0, matMarble);
    addBox(cat, 4.4, 0.25, 2.4, 44.5, 2.7, 0, matGold);

    // Flickering tapers & sanctuary candles (Vivid in Compline Night)
    const candlePositions = [
      [42.2, 2.8, -1.6], [42.2, 2.8, 1.6], [46.8, 2.8, -1.6], [46.8, 2.8, 1.6], // Feretory
      [35.0, 2.4, -2.4], [35.0, 2.4, 2.4], // High Altar
      [-34, 4.5, 0], [-14, 4.5, 0], [16, 4.5, 0], // Nave & Choir hanging lamps
      [-69, 2.6, 4.2], // Bede's Tomb in Galilee
      [-26, 3.6, 36]   // South Cloister Garth lantern
    ];
    candleLights = [];
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd26a });
    candlePositions.forEach(function (cp, idx) {
      const taper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.7, 8), new THREE.MeshBasicMaterial({ color: 0xf7efd8 }));
      taper.position.set(cp[0], cp[1] - 0.35, cp[2]);
      cat.add(taper);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), flameMat);
      flame.position.set(cp[0], cp[1] + 0.08, cp[2]);
      cat.add(flame);

      /* Attach warm point lights to key liturgical focal points */
      if (idx === 0 || idx === 4 || idx === 6 || idx === 8 || idx === 9 || idx === 10) {
        const pl = new THREE.PointLight(0xffa93b, 0.6, 44, 1.5);
        pl.position.set(cp[0], cp[1] + 1.2, cp[2]);
        cat.add(pl);
        candleLights.push({ light: pl, base: idx === 0 || idx === 4 ? 2.8 : 2.1, phase: idx * 1.3 });
      }
    });

    /* Volumetric golden sunbeams streaming from East Rose Window (Lauds / Sext) */
    sunShafts = [];
    const shaftMat = new THREE.MeshBasicMaterial({
      color: 0xffe49e, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide
    });
    for (let s = 0; s < 3; s++) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 4.8, 34, 14, 1, true), shaftMat);
      beam.position.set(45 - s * 4, 11.5, (s - 1) * 2.2);
      beam.rotation.z = 1.12;
      cat.add(beam);
      sunShafts.push(beam);
    }

    /* 9. FAITHFUL SOUTH CLOISTER GARTH (45m x 45m) & MONASTIC RANGES */
    const cloisterG = new THREE.Group();
    // Center of Cloister Garth: x = -28, z = +37 (directly south of Nave)
    const cx = -28, cz = 37, half = 22.5;
    // Cloister grass garth
    const garthLawn = new THREE.Mesh(new THREE.PlaneGeometry(35, 35), matGrass);
    garthLawn.rotation.x = -Math.PI / 2;
    garthLawn.position.set(cx, 0.35, cz);
    cloisterG.add(garthLawn);

    // 4 covered cloister walkways with lean-to roofs & arcaded mullions
    addBox(cloisterG, 45, 4.6, 4.2, cx, 2.3, cz - half + 2.1, matStone); // North walk
    addBox(cloisterG, 45, 4.6, 4.2, cx, 2.3, cz + half - 2.1, matStone); // South walk
    addBox(cloisterG, 4.2, 4.6, 45, cx - half + 2.1, 2.3, cz, matStone); // West walk
    addBox(cloisterG, 4.2, 4.6, 45, cx + half - 2.1, 2.3, cz, matStone); // East walk

    // Cloister walkway roofs
    addBox(cloisterG, 46, 0.7, 4.6, cx, 4.8, cz - half + 2.1, matLeadRoof);
    addBox(cloisterG, 46, 0.7, 4.6, cx, 4.8, cz + half - 2.1, matLeadRoof);
    addBox(cloisterG, 4.6, 0.7, 46, cx - half + 2.1, 4.8, cz, matLeadRoof);
    addBox(cloisterG, 4.6, 0.7, 46, cx + half - 2.1, 4.8, cz, matLeadRoof);

    // Octagonal Lavatorium Fountain Basin at center of Cloister Garth
    const lavBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 1.4, 8), matDarkStone);
    lavBase.position.set(cx, 0.7, cz);
    const lavWater = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.2, 8), matWater);
    lavWater.position.set(cx, 1.38, cz);
    cloisterG.add(lavBase, lavWater);

    // Surrounding Monastic Buildings:
    // Monks' Dormitory (West Range)
    addBox(cloisterG, 11, 13, 46, cx - half - 5.5, 6.5, cz, matDarkStone);
    const dormRoof = createGableRoof(46, 11.4, 4.2, matLeadRoof);
    dormRoof.rotation.y = Math.PI / 2;
    dormRoof.position.set(cx - half - 5.5, 13, cz);
    cloisterG.add(dormRoof);

    // Refectory / Monks' Library (South Range)
    addBox(cloisterG, 46, 11, 11, cx, 5.5, cz + half + 5.5, matDarkStone);
    const refRoof = createGableRoof(46, 11.4, 3.8, matLeadRoof);
    refRoof.position.set(cx, 11, cz + half + 5.5);
    cloisterG.add(refRoof);

    // Chapter House with Eastern Apse (East Range, south of South Transept)
    addBox(cloisterG, 18, 12, 12, cx + half + 9, 6, cz - 2, matStone);
    const apse = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 12, 16, 1, false, 0, Math.PI), matStone);
    apse.position.set(cx + half + 18, 6, cz - 2);
    cloisterG.add(apse);
    const chRoof = createGableRoof(18, 12.2, 4.0, matLeadRoof);
    chRoof.position.set(cx + half + 9, 12, cz - 2);
    cloisterG.add(chRoof);

    cat.add(cloisterG);
    Object.keys(shellGroups).forEach(function (name) {
      cat.add(shellGroups[name].group);
    });

    /* 10. WALKABLE BENEDICTINE MONK (With Handheld Warm Lantern) */
    monkGroup = new THREE.Group();
    const robeMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.92 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6caa3, roughness: 0.8 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, 1.48, 12), robeMat);
    body.position.y = 0.74;
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.42, 12), robeMat);
    cowl.position.y = 1.32;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), skinMat);
    head.position.y = 1.66;

    // Lantern held in monk's right hand (+Z relative to facing +X)
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), flameMat);
    lantern.position.set(0.42, 1.15, 0.35);
    monkLanternLight = new THREE.PointLight(0xffb44c, 1.8, 22, 1.4);
    monkLanternLight.position.set(0.5, 1.3, 0.35);

    monkGroup.add(body, cowl, head, lantern, monkLanternLight);
    monkGroup.position.set(monkPos.x, 0.5, monkPos.z);
    scene.add(monkGroup);

    stainedGlassMats = [];
    if (P.SCENE_HOST && P.SCENE_HOST.realism) {
      P.SCENE_HOST.realism.enhanceSceneMaterials(scene, renderer, stainedGlassMats);
    }
  }

  /* ------------------------------------------------------------------------
     Apply 4-State Liturgical Atmosphere to 3D Sky, Fog, Sun/Moon & Candles
     ------------------------------------------------------------------------ */
  function applyPhaseLighting(phase) {
    currentPhase = phase;
    if (!scene) return;
    const cfg = {
      dawn: {
        bg: 0xd9b89c, fog: 0xdab99c, fogD: 0.0016,
        skyTop: 0x4b6b96, skyMid: 0xc29382, skyHor: 0xf2c99e, sunGlow: 0xffc985, sunGlowAmt: 0.65,
        hemiSky: 0xffe2c2, hemiGround: 0x4b423c, hG: 0x4b423c, hemiI: 0.64,
        sunCol: 0xffb36b, sunI: 1.08, sPos: [155, 58, 95], sunPos: [155, 58, 95],
        fCol: 0x9cb4d6, fI: 0.24, glassMult: 1.12,
        sunVis: true, moonVis: false, starOp: 0.14, candleMult: 0.6, shaftOp: 0.13
      },
      day: {
        bg: 0xcbdbe8, fog: 0xd7e1e8, fogD: 0.0012,
        skyTop: 0x4f80b8, skyMid: 0xa2c1dc, skyHor: 0xe6e1d4, sunGlow: 0xfff2cc, sunGlowAmt: 0.42,
        hemiSky: 0xfff8eb, hemiGround: 0x495b3e, hG: 0x495b3e, hemiI: 0.72,
        sunCol: 0xfff3d8, sunI: 1.24, sPos: [95, 155, 72], sunPos: [95, 155, 72],
        fCol: 0xadc6e0, fI: 0.26, glassMult: 0.92,
        sunVis: true, moonVis: false, starOp: 0, candleMult: 0.25, shaftOp: 0.10
      },
      dusk: {
        bg: 0x2d2a42, fog: 0x3b2f45, fogD: 0.0018,
        skyTop: 0x161b33, skyMid: 0x4f3554, skyHor: 0xd97d54, sunGlow: 0xff8a4f, sunGlowAmt: 0.72,
        hemiSky: 0xd4846a, hemiGround: 0x241f2d, hG: 0x241f2d, hemiI: 0.40,
        sunCol: 0xff7b47, sunI: 0.66, sPos: [-145, 42, -88], sunPos: [-145, 42, -88],
        fCol: 0x6273a6, fI: 0.18, glassMult: 1.48,
        sunVis: true, moonVis: true, starOp: 0.48, candleMult: 1.15, shaftOp: 0.04
      },
      night: {
        bg: 0x070b15, fog: 0x0a0f1d, fogD: 0.0020,
        skyTop: 0x040710, skyMid: 0x0c1428, skyHor: 0x1b2640, sunGlow: 0x9bb6e6, sunGlowAmt: 0.24,
        hemiSky: 0x2a3b64, hemiGround: 0x10131c, hG: 0x10131c, hemiI: 0.24,
        sunCol: 0x8ea9db, sunI: 0.28, sPos: [-120, 125, -110], sunPos: [-120, 125, -110],
        fCol: 0x3b4d7a, fI: 0.12, glassMult: 1.78,
        sunVis: false, moonVis: true, starOp: 0.94, candleMult: 2.0, shaftOp: 0
      }
    }[phase] || null;
    if (!cfg) return;

    scene.background = new THREE.Color(cfg.bg);
    scene.fog.color.setHex(cfg.fog);
    scene.fog.density = cfg.fogD;

    hemiLight.color.setHex(cfg.hemiSky);
    hemiLight.groundColor.setHex(cfg.hemiGround);
    hemiLight.intensity = cfg.hemiI;

    sunLight.color.setHex(cfg.sunCol);
    sunLight.intensity = cfg.sunI;
    sunDirVec.set(cfg.sunPos[0], cfg.sunPos[1], cfg.sunPos[2]);
    sunLight.position.copy(sunDirVec);

    if (fillLight) {
      fillLight.color.setHex(cfg.fCol);
      fillLight.intensity = cfg.fI;
      fillLight.position.set(-cfg.sunPos[0] * 0.7, Math.max(55, cfg.sunPos[1] * 0.55), -cfg.sunPos[2] * 0.7);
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

    sunMesh.visible = cfg.sunVis;
    sunMesh.position.set(cfg.sunPos[0] * 1.4, Math.max(24, cfg.sunPos[1] * 1.3), cfg.sunPos[2] * 1.4);
    moonMesh.visible = cfg.moonVis;
    starField.material.opacity = cfg.starOp;

    sunShafts.forEach(function (b) {
      b.material.opacity = cfg.shaftOp;
      b.visible = cfg.shaftOp > 0.01;
    });
    if (monkLanternLight) {
      monkLanternLight.intensity = phase === 'night' ? 3.2 : (phase === 'dusk' ? 2.2 : 0.8);
    }
    lastShadowHalf = -1;
  }

  function updateDynamicShadowFrustum() {
    if (!sunLight || !sunLight.shadow || !sunLight.target || !sunDirVec) return;
    const fx = monkMode ? monkPos.x : orbit.target.x;
    const fz = monkMode ? monkPos.z : orbit.target.z;
    const desiredHalf = monkMode ? 36 : Math.max(36, Math.min(150, orbit.radius * 0.74));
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

  /* ------------------------------------------------------------------------
     Guided Viewpoints & Monk Mode
     ------------------------------------------------------------------------ */
  const VIEWPOINTS = {
    aerial:   { theta: -0.62, phi: 0.14, radius: 195, target: [-4, 4, 8],   ghost: null },
    west:     { theta: -2.48, phi: 1.16, radius: 118, target: [-38, 16, 4], ghost: null },
    cloister: { theta: 1.95,  phi: 1.05, radius: 92,  target: [-26, 8, 34], ghost: null },
    nave:     { theta: -2.62, phi: 1.26, radius: 48,  target: [-20, 9, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    feretory: { theta: -2.55, phi: 1.24, radius: 28,  target: [42, 4, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    galilee:  { theta: -2.35, phi: 1.22, radius: 34,  target: [-69, 4, 4],  ghost: { shells: ['galileeShell', 'westShell'], roof: false, opacity: 0.15 } }
  };

  function setViewpoint(key) {
    const vp = VIEWPOINTS[key];
    if (!vp) return;
    activeVpKey = key;
    if (monkMode) setMonkMode(false);
    orbit.tTheta = vp.theta;
    orbit.tPhi = vp.phi;
    orbit.tRadius = vp.radius;
    orbit.tTarget.set(vp.target[0], vp.target[1], vp.target[2]);

    if (viewEl) {
      viewEl.querySelectorAll('.vp-btn[data-vp]').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-vp') === key);
      });
    }
    recomputeShellTargets();
  }

  function setMonkMode(flag) {
    monkMode = !!flag;
    const btn = document.getElementById('btn-monk-mode');
    const dpad = document.getElementById('monk-dpad');
    if (btn) btn.classList.toggle('active', monkMode);
    if (dpad) dpad.classList.toggle('hidden', !monkMode);
    if (monkMode) {
      /* Spawn monk outside West Portal facing East (+X) into the cathedral */
      monkPos.x = -62;
      monkPos.z = 0;
      monkLook.yaw = 0;
      monkLook.pitch = 0.14;
    }
    recomputeShellTargets();
  }

  /* ------------------------------------------------------------------------
     Guaranteed Full-Viewport Resize (Eliminates Corner-Lock Permanently)
     ------------------------------------------------------------------------ */
  function resizeViewport() {
    if (!renderer || !camera) return;
    const w = global.innerWidth;
    const h = global.innerHeight;
    if (w < 10 || h < 10) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, true);
  }

  /* ------------------------------------------------------------------------
     Controls & HUD Bindings
     ------------------------------------------------------------------------ */
  function bindEvents() {
    const dom = renderer.domElement;

    dom.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });

    dom.addEventListener('pointerdown', function (ev) {
      lastPX = ev.clientX;
      lastPY = ev.clientY;
      dom.setPointerCapture(ev.pointerId);
      if (monkMode) {
        dragMode = 'monk';
      } else if (ev.button === 2 || ev.shiftKey) {
        dragMode = 'pan';
      } else {
        dragMode = 'orbit';
      }
    });

    dom.addEventListener('pointermove', function (ev) {
      if (!dragMode) return;
      const dx = ev.clientX - lastPX;
      const dy = ev.clientY - lastPY;
      lastPX = ev.clientX;
      lastPY = ev.clientY;

      if (dragMode === 'monk') {
        monkLook.yaw += dx * 0.0055;
        monkLook.pitch = Math.max(-0.35, Math.min(0.65, monkLook.pitch + dy * 0.0045));
      } else if (dragMode === 'orbit') {
        orbit.tTheta -= dx * 0.0065;
        orbit.tPhi = Math.max(0.04, Math.min(1.54, orbit.tPhi - dy * 0.0065));
      } else if (dragMode === 'pan') {
        const panScale = orbit.tRadius * 0.0016;
        const rightX = Math.cos(orbit.tTheta);
        const rightZ = -Math.sin(orbit.tTheta);
        const fwdX = -Math.sin(orbit.tTheta);
        const fwdZ = -Math.cos(orbit.tTheta);

        orbit.tTarget.x = Math.max(-300, Math.min(300, orbit.tTarget.x - dx * panScale * rightX + dy * panScale * fwdX));
        orbit.tTarget.z = Math.max(-300, Math.min(300, orbit.tTarget.z - dx * panScale * rightZ + dy * panScale * fwdZ));
      }
    });

    const stopDrag = function () { dragMode = null; };
    dom.addEventListener('pointerup', stopDrag);
    dom.addEventListener('pointercancel', stopDrag);

    dom.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      if (monkMode) return;
      const factor = ev.deltaY > 0 ? 1.1 : 0.91;
      orbit.tRadius = Math.max(8, Math.min(420, orbit.tRadius * factor));
    }, { passive: false });

    global.addEventListener('keydown', function (ev) {
      if (!active) return;
      const k = ev.key.toLowerCase();
      if (k === 'm') { setMonkMode(!monkMode); return; }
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

    /* Viewpoint buttons (strictly scoped to #view-durham) */
    viewEl.querySelectorAll('.vp-btn[data-vp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setViewpoint(btn.getAttribute('data-vp'));
      });
    });

    /* Roof cutaway */
    const roofBtn = document.getElementById('btn-roof-cut');
    roofBtn.addEventListener('click', function () {
      roofCut = !roofCut;
      roofBtn.classList.toggle('active', roofCut);
      recomputeShellTargets();
    });

    /* Ghost Walls manual toggle */
    const ghostBtn = document.getElementById('btn-durham-ghost');
    if (ghostBtn) {
      ghostBtn.addEventListener('click', function () {
        manualGhostAll = !manualGhostAll;
        recomputeShellTargets();
      });
    }

    /* Walk as Monk button */
    document.getElementById('btn-monk-mode').addEventListener('click', function () {
      setMonkMode(!monkMode);
    });

    /* Collapsible bottom bar */
    const bar = document.getElementById('durham-bottom-bar');
    const barToggle = document.getElementById('durham-bar-toggle');
    const barLabel = document.getElementById('durham-bar-toggle-label');
    barToggle.addEventListener('click', function () {
      const collapsed = bar.classList.toggle('collapsed');
      barToggle.setAttribute('aria-expanded', String(!collapsed));
      barLabel.textContent = collapsed ? 'Show Controls ▴' : 'Hide Controls ▾';
    });

    /* Monk D-Pad hold buttons */
    document.querySelectorAll('#monk-dpad button[data-move]').forEach(function (btn) {
      const dir = btn.getAttribute('data-move');
      btn.addEventListener('pointerdown', function () { keys[dir] = true; });
      const stop = function () { keys[dir] = false; };
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    });

    /* Vertically Stacked St Cuthbert & St Bede Medallions */
    const pop = document.getElementById('saint-popover');
    function renderSaintPopover(key) {
      const data = P.DATA.DURHAM_SAINTS[key];
      if (!data) return;
      currentSaintKey = key;
      const q = data.quotes[currentQuoteIdx % data.quotes.length];
      document.getElementById('saint-pop-era').textContent = data.era;
      document.getElementById('saint-pop-name').textContent = data.name;
      document.getElementById('saint-pop-bio').textContent = data.bio;
      document.getElementById('saint-pop-quote').textContent = '“' + q.text + '”';
      document.getElementById('saint-pop-source').textContent = q.source;
      pop.classList.remove('hidden');
    }

    viewEl.querySelectorAll('.saint-medallion[data-saint]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-saint');
        if (currentSaintKey === key && !pop.classList.contains('hidden')) {
          pop.classList.add('hidden');
          return;
        }
        currentQuoteIdx = 0;
        renderSaintPopover(key);
      });
    });

    document.getElementById('saint-popover-close').addEventListener('click', function () {
      pop.classList.add('hidden');
    });

    document.getElementById('saint-pop-next').addEventListener('click', function () {
      if (!currentSaintKey) return;
      currentQuoteIdx++;
      renderSaintPopover(currentSaintKey);
    });
  }

  /* ------------------------------------------------------------------------
     Animation Loop (Camera-Relative Movement & Flickering Candlelight)
     ------------------------------------------------------------------------ */
  function animate(nowMs) {
    animId = global.requestAnimationFrame(animate);
    if (!active || !renderer || !scene || !camera) return;

    const t = nowMs * 0.001;
    stepShellOpacity();

    /* Flicker sanctuary candlelight (vivid in Vespers & Compline) */
    const phaseMult = currentPhase === 'night' ? 2.2 : (currentPhase === 'dusk' ? 1.25 : 0.3);
    for (let i = 0; i < candleLights.length; i++) {
      const c = candleLights[i];
      const wave = 0.88 + 0.16 * Math.sin(t * 5.2 + c.phase) + 0.08 * Math.sin(t * 11.4 + c.phase * 2);
      c.light.intensity = c.base * phaseMult * wave;
    }

    if (monkMode) {
      /* Camera-relative forward & right vectors in XZ plane:
         forward = (cos(yaw), 0, sin(yaw)) — points exactly where camera faces!
         right   = (-sin(yaw), 0, cos(yaw)) — perpendicular to the right of camera view! */
      const fwdX = Math.cos(monkLook.yaw);
      const fwdZ = Math.sin(monkLook.yaw);
      const rightX = -fwdZ;
      const rightZ = fwdX;

      let mx = 0, mz = 0;
      if (keys.forward) { mx += fwdX; mz += fwdZ; }
      if (keys.back)    { mx -= fwdX; mz -= fwdZ; }
      if (keys.right)   { mx += rightX; mz += rightZ; }
      if (keys.left)    { mx -= rightX; mz -= rightZ; }

      const len = Math.hypot(mx, mz);
      if (len > 0.01) {
        const speed = 0.34;
        monkPos.x = Math.max(-88, Math.min(58, monkPos.x + (mx / len) * speed));
        monkPos.z = Math.max(-72, Math.min(78, monkPos.z + (mz / len) * speed));
        monkPos.yaw = Math.atan2(mz, mx);
      }

      monkGroup.position.set(monkPos.x, 0.5, monkPos.z);
      monkGroup.rotation.y = -monkPos.yaw;

      /* Smooth over-the-shoulder third-person camera behind monk */
      const camDist = 6.2;
      const camH = 2.9 + monkLook.pitch * 3.4;
      const targetCamX = monkPos.x - fwdX * camDist;
      const targetCamZ = monkPos.z - fwdZ * camDist;
      camera.position.lerp(new THREE.Vector3(targetCamX, camH, targetCamZ), 0.16);
      camera.lookAt(monkPos.x + fwdX * 7, 2.2 - monkLook.pitch * 2.0, monkPos.z + fwdZ * 7);
    } else {
      /* Optional WASD free glide in Orbit mode */
      const glide = orbit.radius * 0.012;
      const fX = -Math.sin(orbit.theta);
      const fZ = -Math.cos(orbit.theta);
      const rX = Math.cos(orbit.theta);
      const rZ = -Math.sin(orbit.theta);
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
    viewEl = document.getElementById('view-durham');
    hostEl = document.getElementById('durham-canvas-host');
    if (!viewEl || !hostEl) return;

    orbit.target = new THREE.Vector3(-38, 16, 4);
    orbit.tTarget = new THREE.Vector3(-38, 16, 4);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    hostEl.appendChild(renderer.domElement);

    camera = new THREE.PerspectiveCamera(46, global.innerWidth / global.innerHeight, 0.4, 900);

    buildScene();
    bindEvents();
    applyPhaseLighting(currentPhase);
    setViewpoint('west');
    initialized = true;
    animate(0);
  }

  P.SCENES = P.SCENES || {};
  P.DURHAM = P.SCENES.durham = {
    enter: function (phase) {
      currentPhase = phase || currentPhase;
      initOnce();
      active = true;
      /* Start with bottom control bar closed so Durham greets visitors unobstructed */
      const bar = document.getElementById('durham-bottom-bar');
      const barToggle = document.getElementById('durham-bar-toggle');
      const barLabel = document.getElementById('durham-bar-toggle-label');
      if (bar) bar.classList.add('collapsed');
      if (barToggle) barToggle.setAttribute('aria-expanded', 'false');
      if (barLabel) barLabel.textContent = 'Show Controls ▴';
      applyPhaseLighting(currentPhase);
      global.requestAnimationFrame(function () {
        resizeViewport();
      });
    },
    leave: function () {
      active = false;
      setMonkMode(false);
    },
    setPhase: function (phase) {
      applyPhaseLighting(phase);
    }
  };
})(window);
