/* ==========================================================================
   3D SCENE MODULE: Worcester Cathedral, Worcestershire (1:1m Massing)
   - Rising majestically on the east bank of the River Severn (~128m long)
   - 62m Decorated/Perpendicular Central Crossing Tower (1374) with ornate
     pierced parapet & 4 tall corner pinnacles (zero cones)
   - Double Transepts (Main + Eastern Choir Transepts), Choir & Lady Chapel
   - Interior: Gilded Tomb of King John (1216) in front of the High Altar,
     Prince Arthur's Chantry Chapel (S), & memorials of St Oswald & St Wulfstan
   - South Cloister Garth, College Hall & Britain's earliest Circular/10-sided
     Norman Chapter House (c. 1120) with central stone pillar, plus Edgar Tower
   - Non-destructive scene-aware wall transparency + St Wulfstan & St Oswald
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('worcester', {
  defaultViewpoint: 'severn',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -72, z: 0, yaw: 0, boundsX: [-82, 72], boundsZ: [-52, 68] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 220, target: [0, 12, 8],   ghost: null },
    severn:  { label: 'River Severn & Tower',theta: -2.28, phi: 1.14, radius: 142, target: [-16, 22, 6], ghost: null },
    cloister:{ label: 'Cloister & Chapter',  theta: 2.08,  phi: 1.08, radius: 92,  target: [-14, 9, 34], ghost: null },
    nave:    { label: 'Nave & Vaults',       theta: -2.56, phi: 1.26, radius: 54,  target: [-30, 10, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    choir:   { label: "King John's Tomb",    theta: -2.46, phi: 1.24, radius: 36,  target: [28, 6, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    chapter: { label: 'Circular Chapter H.', theta: 1.65,  phi: 1.18, radius: 42,  target: [10, 7, 34],  ghost: { shells: ['chapterShell'], roof: true, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Wulfstan',
      name: 'St Wulfstan of Worcester',
      era: 'c. AD 1008 – 1095 · Last Anglo-Saxon Bishop & Builder of the Crypt',
      robeColor: '#23201e',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M32,34 L32,46 M28,39 L36,39" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Humane Benedictine monk and the sole Anglo-Saxon bishop to retain his see under William the Conqueror. Campaigner against the Bristol slave trade, he began Worcester’s Norman cathedral and crypt in 1084 and was canonised in 1203.',
      quotes: [
        {
          text: 'We destroy the works of the saints to win praise for ourselves—yet we cannot match the holiness of those who prayed in humbler walls.',
          source: 'William of Malmesbury, Life of St Wulfstan (1084)'
        }
      ]
    },
    {
      shortName: 'St Oswald',
      name: 'St Oswald of Worcester & York',
      era: 'd. AD 992 · Monastic Reformer & Patron of Worcester',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#692842',
      emblemSvg: '<circle cx="32" cy="40" r="4" fill="none" stroke="#e0b44c" stroke-width="1.6"/>',
      bio: 'Reforming Bishop of Worcester and Archbishop of York who established the Benedictine priory beside the Severn, winning renown for daily washing the feet of the poor and singing the psalms with his monks.',
      quotes: [
        {
          text: 'He ended his days kneeling in prayer beside the poor, chanting Glory be to the Father.',
          source: 'Byrhtferth of Ramsey, Life of St Oswald'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matSevernStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#d4c7a9', 'rgba(74,64,46,0.26)', 4, 4), roughness: 0.86 });
    const matTrim        = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#b9ab8d', 'rgba(62,52,36,0.32)', 3, 3), roughness: 0.90 });
    const matOak         = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matPurbeck     = new THREE.MeshStandardMaterial({ color: 0x35383e, roughness: 0.34, metalness: 0.14 });
    const matGlass       = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* ---------------- River Severn Flowing West of the Cathedral Terrace ---------------- */
    const grass = new THREE.Mesh(new THREE.CircleGeometry(420, 48), mat.grass);
    grass.rotation.x = -Math.PI / 2; grass.position.y = -3.8; grass.receiveShadow = true; scene.add(grass);
    const severn = new THREE.Mesh(new THREE.PlaneGeometry(34, 780), mat.water);
    severn.rotation.x = -Math.PI / 2; severn.position.set(-108, -3.5, 0); scene.add(severn);
    // Raised East Bank Precinct Terrace
    addBox(scene, 260, 3.8, 280, 42, -1.9, 10, mat.grass);
    addBox(scene, 2.2, 4.4, 160, -88, -1.6, 10, matTrim); // Riverbank retaining wall

    /* Edgar Tower Medieval Gatehouse (SE) */
    addBox(scene, 11, 12, 9, 34, 6, 62, matTrim);

    /* Paving Footprint (~128m E-W: x = -62..+66, 52m N-S) */
    addBox(body, 128, 0.6, 25, 2, 0.3, 0, matTrim);
    addBox(body, 16, 0.6, 52, -4, 0.3, 0, matTrim);
    addBox(body, 13, 0.6, 42, 34, 0.3, 0, matTrim);

    /* 1. 62m CENTRAL CROSSING TOWER (1374 — Openwork Parapet & 4 Tall Corner Pinnacles) */
    addBox(body, 14.4, 34, 14.4, -4, 41, 0, matSevernStone);
    [42, 57].forEach(function (sy) { addBox(body, 15.2, 1.1, 15.2, -4, sy, 0, matTrim); });
    [[-7.0,-7.0],[7.0,-7.0],[-7.0,7.0],[7.0,7.0]].forEach(function (c) {
      addBox(body, 1.6, 39, 1.6, -4 + c[0], 42.5, c[1], matTrim);
      addSpire(body, -4 + c[0], 62.0, c[1], 1.12, 7.6, matTrim, mat.gold);
    });
    [[0,-7.1],[0,7.1],[-7.1,0],[7.1,0]].forEach(function (m) {
      addSpire(body, -4 + m[0], 58.0, m[1], 0.62, 4.4, matTrim, null);
    });
    [-7.3, 7.3].forEach(function (s) {
      [-2.8, 2.8].forEach(function (o) {
        addBox(body, 2.3, 13, 0.45, -4 + o, 49, s, matGlass);
        addBox(body, 0.45, 13, 2.3, -4 + s, 49, o, matGlass);
      });
    });

    /* 2. NAVE (-62..-11), CHOIR (+3..+44) & EAST LADY CHAPEL (+44..+64) */
    addShellBox('northShell', 51, 12.2, 1.3, -36.5, 6.1, -12.2, matSevernStone);
    addShellBox('southShell', 51, 12.2, 1.3, -36.5, 6.1,  12.2, matSevernStone);
    addShellBox('northShell', 51, 11.5, 1.1, -36.5, 17.95, -6.2, matSevernStone);
    addShellBox('southShell', 51, 11.5, 1.1, -36.5, 17.95,  6.2, matSevernStone);

    addShellBox('northShell', 61, 12.2, 1.3, 33.5, 6.1, -12.2, matSevernStone);
    addShellBox('southShell', 61, 12.2, 1.3, 33.5, 6.1,  12.2, matSevernStone);
    addShellBox('northShell', 61, 11.5, 1.1, 33.5, 17.95, -6.2, matSevernStone);
    addShellBox('southShell', 61, 11.5, 1.1, 33.5, 17.95,  6.2, matSevernStone);

    // West Front (-62, open portal for Monk!) & East Front (+64)
    addShellBox('westShell', 1.8, 23.5, 8.8, -62, 11.75, -7.8, matSevernStone);
    addShellBox('westShell', 1.8, 23.5, 8.8, -62, 11.75,  7.8, matSevernStone);
    addShellBox('westShell', 1.8, 17.2, 6.8, -62, 14.9, 0, matSevernStone);
    addShellBox('westShell', 2.2, 11.5, 6.2, -62, 15.2, 0, matGlass);

    addBox(body, 1.8, 24, 24.8, 64, 12, 0, matSevernStone);
    addBox(body, 2.2, 14.5, 8.2, 64, 13.0, 0, matGlass);

    // Double Transepts
    addBox(body, 15, 24, 1.5, -4, 12, -26, matSevernStone);
    addBox(body, 15, 24, 1.5, -4, 12,  26, matSevernStone);
    addBox(body, 1.3, 24, 14, -11.5, 12, -19, matSevernStone);
    addBox(body, 1.3, 24, 14,   3.5, 12, -19, matSevernStone);
    addBox(body, 1.3, 24, 14, -11.5, 12,  19, matSevernStone);
    addBox(body, 1.3, 24, 14,   3.5, 12,  19, matSevernStone);

    addBox(body, 12, 23.5, 1.4, 34, 11.75, -21, matSevernStone);
    addBox(body, 12, 23.5, 1.4, 34, 11.75,  21, matSevernStone);
    addBox(body, 1.3, 23.5, 9, 28, 11.75, -16.5, matSevernStone);
    addBox(body, 1.3, 23.5, 9, 40, 11.75, -16.5, matSevernStone);
    addBox(body, 1.3, 23.5, 9, 28, 11.75,  16.5, matSevernStone);
    addBox(body, 1.3, 23.5, 9, 40, 11.75,  16.5, matSevernStone);

    /* 3. SOUTH CLOISTER GARTH & BRITAIN'S EARLIEST CIRCULAR/10-SIDED NORMAN CHAPTER HOUSE (c. 1120) */
    const clX = -24, clZ = 34, ch = 19;
    addBox(body, 38, 4.6, 3.8, clX, 2.3, clZ - ch + 1.9, matSevernStone);
    addBox(body, 38, 4.6, 3.8, clX, 2.3, clZ + ch - 1.9, matSevernStone);
    addBox(body, 3.8, 4.6, 38, clX - ch + 1.9, 2.3, clZ, matSevernStone);
    addBox(body, 3.8, 4.6, 38, clX + ch - 1.9, 2.3, clZ, matSevernStone);
    // College Hall (Refectory) along South Cloister range
    addBox(body, 38, 11, 10, clX, 5.5, clZ + ch + 5, matTrim);

    // 10-Sided Norman Chapter House (East of Cloister, x = +10, z = +34) with Central Column!
    const chX = 10, chZ = 34;
    const chDrum = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.4, 13.5, 10), matSevernStone);
    chDrum.position.set(chX, 6.75, chZ); addShellMesh('chapterShell', chDrum);
    const chCol = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 13, 12), matTrim);
    chCol.position.set(chX, 6.5, chZ); body.add(chCol);
    const chRoof = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(9.6,0), new THREE.Vector2(4.8,3.6), new THREE.Vector2(0.05,6.2)], 10), mat.lead);
    chRoof.position.set(chX, 13.5, chZ); roof.add(chRoof);

    /* 4. EXTRUDED GABLE ROOFS & INTERIOR (King John's Gilded Tomb, Prince Arthur's Chantry & Choir) */
    const nRoof = createGableRoof(51, 13.0, 5.8, mat.lead); nRoof.position.set(-36.5, 23.7, 0); roof.add(nRoof);
    const cRoof = createGableRoof(61, 13.0, 5.8, mat.lead); cRoof.position.set(33.5, 23.7, 0); roof.add(cRoof);
    const wTRoof = createGableRoof(52, 15.4, 5.6, mat.lead); wTRoof.rotation.y = Math.PI / 2; wTRoof.position.set(-4, 24, 0); roof.add(wTRoof);
    const eTRoof = createGableRoof(42, 12.4, 5.2, mat.lead); eTRoof.rotation.y = Math.PI / 2; eTRoof.position.set(34, 23.5, 0); roof.add(eTRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(51, 6.0, 3.0, s, mat.lead); na.position.set(-36.5, 12.2, s * 6.2); roof.add(na);
      const ca = createLeanToRoof(61, 6.0, 3.0, s, mat.lead); ca.position.set(33.5, 12.2, s * 6.2); roof.add(ca);
    });

    for (let x = -56; x <= 56; x += 6.8) {
      if (Math.abs(x + 4) < 8 || Math.abs(x - 34) < 7) continue;
      [-6.0, 6.0].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.85, 12.2, 12), matTrim);
        p.position.set(x, 6.1, z); body.add(p);
      });
      body.add(createRibArch([x, 12.2, -6.0], [x, 23.0, 0], [x, 12.2, 6.0], 0.24, matTrim));
    }

    // Choir Stalls, King John's Gilded Tomb (1216, x = +27), Prince Arthur's Chantry (S) & High Altar (+36)
    addBox(body, 20, 2.6, 1.5, 16, 1.3, -5.0, matOak);
    addBox(body, 20, 2.6, 1.5, 16, 1.3,  5.0, matOak);
    // King John's Tomb (1216) positioned between shrines of St Oswald & St Wulfstan
    addBox(body, 3.2, 1.3, 1.6, 27, 0.95, 0, matPurbeck);
    addBox(body, 2.6, 0.35, 1.0, 27, 1.75, 0, mat.gold); // Gilded royal effigy
    // Prince Arthur's Chantry Chapel (1504) South of Presbytery
    addBox(body, 6.2, 5.4, 2.8, 35, 2.7, 5.8, matSevernStone);

    addBox(body, 2.2, 1.3, 4.8, 36, 0.95, 0, mat.crimson);
    addBox(body, 0.24, 3.8, 0.24, 36.2, 3.5, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.8, 36.2, 4.4, 0, mat.gold);

    addCandle(27, 2.2, -1.2, true, 2.8); // King John / St Wulfstan sanctuary
    addCandle(27, 2.2,  1.2, false);
    addCandle(35.8, 2.4, -2.2, true, 2.7);
    addCandle(35.8, 2.4,  2.2, false);
    addCandle(-34, 4.2, 0, true, 2.0);
    addCandle(chX, 3.2, chZ, true, 2.1);
  }
});
