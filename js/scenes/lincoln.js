/* ==========================================================================
   3D SCENE MODULE: Lincoln Cathedral, Lincolnshire (1:1m Oolitic Limestone)
   - Crowning Steep Hill high above the Lincoln plain; ~148m overall length
   - 83m Central Crossing Tower (Rood / Broad Tower — England's tallest medieval
     cathedral tower) + 63m Twin Western Towers rising behind the broad recessed
     Norman Screen West Front (zero cones)
   - Double Transepts: Western Transepts with Dean's Eye (N) & Bishop's Eye (S)
     Rose Windows + Eastern St Hugh's Choir Transepts
   - Angel Choir with colossal 8-light Great East Window, Shrine of St Hugh of
     Lincoln, and gilded Lincoln Imp marker perched in the choir triforium
   - Ten-Sided (Decagonal) Chapter House (NE) braced by radial flying buttresses
     & linked via the North Cloister Garth (with Wren Library)
   - Non-destructive scene-aware wall transparency + St Hugh & Robert
     Grosseteste medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('lincoln', {
  defaultViewpoint: 'west',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -82, z: 0, yaw: 0, boundsX: [-94, 78], boundsZ: [-64, 54] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 245, target: [4, 14, -8],  ghost: null },
    west:    { label: 'Three Towers & West', theta: -2.38, phi: 1.15, radius: 162, target: [-36, 28, 4], ghost: null },
    east:    { label: 'Angel Choir & East',  theta: 0.72,  phi: 1.14, radius: 132, target: [54, 18, -8], ghost: null },
    nave:    { label: 'Nave & Vaults',       theta: -2.58, phi: 1.26, radius: 58,  target: [-28, 12, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    angel:   { label: 'St Hugh & Imp',       theta: -2.46, phi: 1.24, radius: 38,  target: [48, 7, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    chapter: { label: 'Decagonal Chapter',   theta: 0.52,  phi: 1.10, radius: 66,  target: [34, 11, -46],ghost: { shells: ['chapterShell'], roof: true, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Hugh',
      name: 'St Hugh of Lincoln (Hugh of Avalon)',
      era: 'c. AD 1140 – 1200 · Carthusian Monk & Bishop of Lincoln',
      robeColor: '#efe7d6',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M26,44 C26,38 30,36 33,39 C35,41 38,40 38,44 Z" fill="#f7f1e1" stroke="#2c4c6b" stroke-width="1.2"/><circle cx="30" cy="38" r="1.4" fill="#e0b44c"/>',
      bio: 'Burgundian Carthusian called by Henry II to England and made Bishop of Lincoln in 1186. Courageous defender of the poor and persecuted, gentle friend of his famous tame swan at Stow, he rebuilt Lincoln Cathedral in pioneering Early English Gothic after the 1185 earthquake.',
      quotes: [
        {
          text: 'The house of God must be worthy of the King of Heaven, yet mercy toward the living temples of the poor is dearer to Him than stone.',
          source: 'Adam of Eynsham, Magna Vita Sancti Hugonis'
        },
        {
          text: 'He carried stones upon his own shoulders beside the masons raising St Hugh’s Choir.',
          source: 'Magna Vita Sancti Hugonis (c. 1212)'
        }
      ]
    },
    {
      shortName: 'Grosseteste',
      name: 'Bishop Robert Grosseteste',
      era: 'c. AD 1175 – 1253 · Scholar-Bishop of Lincoln & Pioneer of Optics',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<circle cx="32" cy="40" r="4.5" fill="#e0b44c" opacity="0.85"/><path d="M32,33 L32,47 M25,40 L39,40" stroke="#fff7e2" stroke-width="1.2"/>',
      bio: 'First Chancellor of the University of Oxford and Bishop of Lincoln from 1235 to 1253. Celebrated philosopher of light (De Luce) and pastoral reformer who oversaw the raising of Lincoln’s Central Tower and championed the dignity of scholarship.',
      quotes: [
        {
          text: 'Light is the first corporeal form, multiplying itself instantaneously in every direction into the beauty of the cosmos.',
          source: 'Robert Grosseteste, De Luce (On Light, c. 1225)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matLincStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#e3d5b7', 'rgba(84,70,48,0.24)', 4, 4), roughness: 0.84 });
    const matTrim      = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#cab896', 'rgba(72,58,40,0.30)', 3, 3), roughness: 0.88 });
    const matOak       = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matPurbeck   = new THREE.MeshStandardMaterial({ color: 0x34373d, roughness: 0.34, metalness: 0.14 });
    const matGlass     = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });
    const matRose      = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('rose'), emissive: 0xde9232, emissiveIntensity: 0.46, roughness: 0.2 });

    /* ---------------- Steep Hill Plateau Rising Above Lincolnshire Plain ---------------- */
    const plain = new THREE.Mesh(new THREE.CircleGeometry(460, 48), new THREE.MeshStandardMaterial({ color: 0x3f5637, roughness: 0.98 }));
    plain.rotation.x = -Math.PI / 2; plain.position.y = -14; plain.receiveShadow = true; scene.add(plain);
    const steepHill = new THREE.Mesh(new THREE.CylinderGeometry(128, 185, 14.2, 40), mat.grass);
    steepHill.position.set(0, -7.0, -6); steepHill.receiveShadow = true; scene.add(steepHill);

    /* Paving Footprint (~148m E-W, 68m N-S) */
    addBox(body, 146, 0.6, 28, 0, 0.3, 0, matTrim);
    addBox(body, 18, 0.6, 68, -6, 0.3, 0, matTrim); // Main Western Transepts
    addBox(body, 15, 0.6, 52, 32, 0.3, 0, matTrim); // Eastern St Hugh's Transepts

    /* 1. 83m CENTRAL CROSSING TOWER (ROOD TOWER — Tallest Medieval Cathedral Tower in England) */
    addBox(body, 16.5, 55, 16.5, -6, 53.5, 0, matLincStone);
    [44, 62, 81].forEach(function (sy) { addBox(body, 17.5, 1.3, 17.5, -6, sy, 0, matTrim); });
    [[-8.4,-8.4],[8.4,-8.4],[-8.4,8.4],[8.4,8.4]].forEach(function (c) {
      addBox(body, 2.2, 59, 2.2, -6 + c[0], 55.5, c[1], matTrim);
      addSpire(body, -6 + c[0], 85.0, c[1], 1.45, 7.8, matTrim, mat.gold);
    });
    [-8.4, 8.4].forEach(function (s) {
      [-3.2, 3.2].forEach(function (o) {
        addBox(body, 2.8, 16, 0.5, -6 + o, 68, s, matGlass);
        addBox(body, 0.5, 16, 2.8, -6 + s, 68, o, matGlass);
      });
    });

    /* 2. BROAD SCREEN WEST FRONT (52m Wide, x = -72) & TWIN 63m WESTERN TOWERS */
    [-12.2, 12.2].forEach(function (tz) {
      addBox(body, 10.6, 59, 10.6, -68, 29.5, tz, matLincStone);
      [20, 36, 50, 59].forEach(function (sy) { addBox(body, 11.2, 0.9, 11.2, -68, sy, tz, matTrim); });
      [[-4.9,-4.9],[4.9,-4.9],[-4.9,4.9],[4.9,4.9]].forEach(function (p) {
        addBox(body, 1.15, 3.6, 1.15, -68 + p[0], 60.8, tz + p[1], matTrim);
        addSpire(body, -68 + p[0], 62.6, tz + p[1], 0.85, 5.4, matTrim, mat.gold);
      });
      addBox(body, 0.45, 11, 3.8, -73.4, 50, tz, matGlass);
    });
    // Wide projecting Gothic Screen Wall with recessed Norman entrance arches (y=0..6.8 open center portal!)
    addShellBox('westShell', 2.4, 29, 20.5, -73.2, 14.5, -15.5, matLincStone);
    addShellBox('westShell', 2.4, 29, 20.5, -73.2, 14.5,  15.5, matLincStone);
    addShellBox('westShell', 2.4, 22.2, 10.6, -73.2, 17.9, 0, matLincStone);
    addShellBox('westShell', 2.7, 13.5, 6.8, -73.2, 18.2, 0, matGlass);
    [-25.5, 25.5].forEach(function (wz) {
      const wt = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 34, 8), matTrim);
      wt.position.set(-73.4, 17, wz); body.add(wt);
      addSpire(body, -73.4, 34, wz, 1.58, 9.2, matLincStone, mat.gold);
    });

    /* 3. NAVE (-65..-15), ST HUGH'S CHOIR (+3..+40) & ANGEL CHOIR (+40..+72) */
    addShellBox('northShell', 50, 13.5, 1.4, -40, 6.75, -13.8, matLincStone);
    addShellBox('southShell', 50, 13.5, 1.4, -40, 6.75,  13.8, matLincStone);
    addShellBox('northShell', 50, 13.5, 1.2, -40, 20.25, -7.0, matLincStone);
    addShellBox('southShell', 50, 13.5, 1.2, -40, 20.25,  7.0, matLincStone);

    addShellBox('northShell', 69, 13.5, 1.4, 37.5, 6.75, -13.8, matLincStone);
    addShellBox('southShell', 69, 13.5, 1.4, 37.5, 6.75,  13.8, matLincStone);
    addShellBox('northShell', 69, 13.5, 1.2, 37.5, 20.25, -7.0, matLincStone);
    addShellBox('southShell', 69, 13.5, 1.2, 37.5, 20.25,  7.0, matLincStone);

    for (let x = -60; x <= 68; x += 7.8) {
      if (Math.abs(x + 6) < 10 || Math.abs(x - 32) < 8) continue;
      addShellBox('northShell', 1.5, 14.5, 2.0, x, 7.25, -14.8, matTrim);
      addShellBox('southShell', 1.5, 14.5, 2.0, x, 7.25,  14.8, matTrim);
      addShellBox('northShell', 3.0, 6.8, 1.4, x, 20.4, -7.1, matGlass);
      addShellBox('southShell', 3.0, 6.8, 1.4, x, 20.4,  7.1, matGlass);
    }

    // Great East Front (+72) & Colossal 8-Light Angel Choir East Window
    addBox(body, 2.0, 28, 28, 72, 14, 0, matLincStone);
    addBox(body, 2.4, 18.5, 10.4, 72, 13.5, 0, matGlass);
    [-14, 14].forEach(function (ez) { addBox(body, 2.6, 33, 2.6, 72.4, 16.5, ez, matTrim); addSpire(body, 72.4, 33, ez, 1.6, 7.4, matTrim, mat.gold); });

    /* 4. DOUBLE TRANSEPTS: Dean's Eye (NW Rose) & Bishop's Eye (SW Rose) + Eastern Choir Transepts */
    addBox(body, 17, 26, 1.6, -6, 13, -34, matLincStone);
    addBox(body, 17, 26, 1.6, -6, 13,  34, matLincStone);
    addBox(body, 1.4, 26, 20, -14.5, 13, -24, matLincStone);
    addBox(body, 1.4, 26, 20,   2.5, 13, -24, matLincStone);
    addBox(body, 1.4, 26, 20, -14.5, 13,  24, matLincStone);
    addBox(body, 1.4, 26, 20,   2.5, 13,  24, matLincStone);

    [-34.6, 34.6].forEach(function (rz) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.45, 12, 24), matTrim);
      ring.position.set(-6, 17.5, rz); body.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(4.3, 24), matRose);
      if (rz < 0) disc.rotation.y = Math.PI;
      disc.position.set(-6, 17.5, rz + (rz > 0 ? 0.2 : -0.2)); body.add(disc);
    });

    // Eastern Choir Transepts (x = +32, z = -26..+26)
    addBox(body, 14, 25, 1.5, 32, 12.5, -26, matLincStone);
    addBox(body, 14, 25, 1.5, 32, 12.5,  26, matLincStone);
    addBox(body, 1.4, 25, 14, 25, 12.5, -19, matLincStone);
    addBox(body, 1.4, 25, 14, 39, 12.5, -19, matLincStone);
    addBox(body, 1.4, 25, 14, 25, 12.5,  19, matLincStone);
    addBox(body, 1.4, 25, 14, 39, 12.5,  19, matLincStone);

    /* 5. TEN-SIDED (DECAGONAL) CHAPTER HOUSE (NE, x = +34, z = -48) + NORTH CLOISTER */
    const chX = 34, chZ = -48;
    const chDrum = new THREE.Mesh(new THREE.CylinderGeometry(11.2, 11.4, 18, 10), matLincStone);
    chDrum.position.set(chX, 9, chZ);
    addShellMesh('chapterShell', chDrum);
    // 10 Dramatic Radial Flying Buttresses bracing the Decagonal Chapter House!
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI * 2) / 10;
      const bx = chX + Math.cos(a) * 16.5, bz = chZ + Math.sin(a) * 16.5;
      addBox(body, 2.0, 15, 2.0, bx, 7.5, bz, matTrim);
      const fl = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.0, 0.9), matTrim);
      fl.position.set(chX + Math.cos(a) * 13.8, 13.2, chZ + Math.sin(a) * 13.8);
      fl.rotation.y = -a; fl.rotation.z = -0.35;
      addShellMesh('chapterShell', fl);
    }
    const chCenterCol = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 17, 10), matPurbeck);
    chCenterCol.position.set(chX, 8.5, chZ); body.add(chCenterCol);
    const chRoof = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(11.6,0), new THREE.Vector2(5.8,5.2), new THREE.Vector2(0.05,9.4)], 10), mat.lead);
    chRoof.position.set(chX, 18, chZ); roof.add(chRoof);

    // North Cloister Garth & Wren Library (x = +12, z = -34)
    addBox(body, 26, 6.2, 5.2, 12, 3.1, -46, matTrim); // Wren Library north range
    addBox(body, 4.0, 4.4, 24, 0, 2.2, -34, matLincStone);
    addBox(body, 4.0, 4.4, 24, 24, 2.2, -34, matLincStone);

    /* 6. EXTRUDED GABLE ROOFS & INTERIOR (Tierceron Vaults, St Hugh's Shrine & Lincoln Imp) */
    const nRoof = createGableRoof(50, 14.6, 6.8, mat.lead); nRoof.position.set(-40, 27, 0); roof.add(nRoof);
    const cRoof = createGableRoof(69, 14.6, 6.8, mat.lead); cRoof.position.set(37.5, 27, 0); roof.add(cRoof);
    const wTRoof = createGableRoof(68, 17.6, 6.4, mat.lead); wTRoof.rotation.y = Math.PI / 2; wTRoof.position.set(-6, 26, 0); roof.add(wTRoof);
    const eTRoof = createGableRoof(52, 14.6, 6.0, mat.lead); eTRoof.rotation.y = Math.PI / 2; eTRoof.position.set(32, 25, 0); roof.add(eTRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(50, 6.8, 3.4, s, mat.lead); na.position.set(-40, 13.5, s * 7.0); roof.add(na);
      const ca = createLeanToRoof(69, 6.8, 3.4, s, mat.lead); ca.position.set(37.5, 13.5, s * 7.0); roof.add(ca);
    });

    for (let x = -58; x <= 64; x += 7.8) {
      if (Math.abs(x + 6) < 10 || Math.abs(x - 32) < 8) continue;
      [-6.8, 6.8].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 13.5, 12), matPurbeck);
        p.position.set(x, 6.75, z); body.add(p);
      });
      body.add(createRibArch([x, 13.5, -6.8], [x, 26.2, 0], [x, 13.5, 6.8], 0.26, matTrim));
    }

    // Choir Screen, Stalls, High Altar, Shrine of St Hugh (+54) & Golden Lincoln Imp Marker (+46, y=13.5, z=-6.4)
    addBox(body, 2.2, 7.6, 4.4, 3, 3.8, -4.4, matTrim);
    addBox(body, 2.2, 7.6, 4.4, 3, 3.8,  4.4, matTrim);
    addBox(body, 2.2, 2.0, 4.6, 3, 6.6, 0, matTrim);
    addBox(body, 24, 2.8, 1.6, 20, 1.4, -5.6, matOak);
    addBox(body, 24, 2.8, 1.6, 20, 1.4,  5.6, matOak);

    addBox(body, 2.4, 1.3, 5.4, 42, 0.95, 0, mat.crimson);
    addBox(body, 0.26, 4.4, 0.26, 42.2, 4.0, 0, mat.gold);
    addBox(body, 0.26, 0.26, 2.2, 42.2, 5.0, 0, mat.gold);

    // Shrine of St Hugh in the Angel Choir (x = +54)
    addBox(body, 5.6, 0.85, 4.8, 54, 0.72, 0, matTrim);
    addBox(body, 3.4, 1.7, 1.9, 54, 1.9, 0, matPurbeck);
    addBox(body, 3.6, 0.28, 2.1, 54, 2.85, 0, mat.gold);

    // Cheeky gilded Lincoln Imp silhouette perched atop the North Angel Choir spandrel
    const imp = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), mat.gold);
    imp.position.set(46, 13.6, -6.1); body.add(imp);

    addCandle(52.2, 2.8, -1.4, true, 3.0);
    addCandle(52.2, 2.8,  1.4, false);
    addCandle(55.8, 2.8, -1.4, false);
    addCandle(55.8, 2.8,  1.4, false);
    addCandle(41.8, 2.4, -2.5, true, 2.7);
    addCandle(41.8, 2.4,  2.5, false);
    addCandle(-34, 4.4, 0, true, 2.1);
    addCandle(chX, 3.5, chZ, true, 2.2);
  }
});
