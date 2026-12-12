/* ==========================================================================
   3D SCENE MODULE: Christ Church Cathedral, Oxford (1:1m Cotswold Limestone)
   - Dual foundation: Cathedral of Oxford & Chapel of Christ Church College
   - Intimate Norman-Gothic Cathedral (54m long) crowned by its iconic 44m
     Central Tower & Early English Octagonal Broach Stone Spire (c. 1230,
     LatheGeometry — zero cones)
   - Adjacent 80m x 80m Tom Quad with central Mercury Fountain, Great Dining
     Hall (South Range) & Sir Christopher Wren's Tom Tower (1681, octagonal
     ogee-domed cupola via LatheGeometry) facing St Aldate's to the West
   - Interior: Unique double-arcade cylindrical Norman piers, Orchard's 1500
     Pendant Lierne Choir Vault, Latin Chapel & St Frideswide's 13th-century
     Shrine & Oak Watching Chamber
   - Non-destructive scene-aware wall transparency + St Frideswide & Prior
     Robert of Cricklade medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('oxford', {
  defaultViewpoint: 'tomquad',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -34, z: 0, yaw: 0, boundsX: [-120, 40], boundsZ: [-52, 62] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 225, target: [-42, 10, 4],  ghost: null },
    tomquad: { label: 'Tom Tower & Quad',    theta: -2.28, phi: 1.14, radius: 138, target: [-64, 16, 4],  ghost: null },
    spire:   { label: 'Cathedral Spire',     theta: 0.68,  phi: 1.12, radius: 88,  target: [6, 18, 4],    ghost: null },
    nave:    { label: 'Norman Nave & Vault', theta: -2.56, phi: 1.26, radius: 38,  target: [0, 8, 0],     ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    shrine:  { label: "St Frideswide's Shrine",theta: -2.35, phi: 1.24, radius: 24,target: [18, 4, -8],   ghost: { shells: ['northShell'], roof: true, opacity: 0.14 } },
    east:    { label: 'Choir & Pendant Vault',theta: -2.48, phi: 1.24, radius: 30, target: [18, 7, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Frideswide',
      name: 'St Frideswide (Frithuswith), Patron of Oxford',
      era: 'c. AD 650 – 727 · Abbess & Foundress of Oxford',
      robeColor: '#2c4c6b',
      headgear: 'crown',
      emblemSvg: '<path d="M27,44 Q32,37 37,44 M32,34 L32,42" fill="none" stroke="#e0b44c" stroke-width="1.6"/>',
      bio: 'Anglo-Saxon Mercian princess who chose the monastic life and founded a double monastery beside the Thames ford around AD 727—the nucleus around which the city and University of Oxford grew. Her thirteenth-century carved stone shrine stands in the Lady Chapel of Christ Church Cathedral.',
      quotes: [
        {
          text: 'She sought neither earthly crown nor power, but a quiet sanctuary of prayer beside the river ford.',
          source: 'Life of St Frideswide (12th-century Oxford Chronicle)'
        },
        {
          text: 'Dominus illuminatio mea — The Lord is my light.',
          source: 'Psalm 27:1 (Motto of the University of Oxford)'
        }
      ]
    },
    {
      shortName: 'Prior Robert',
      name: 'Prior Robert of Cricklade',
      era: 'c. AD 1100 – 1179 · Prior of St Frideswide’s & Builder of the Priory Church',
      robeColor: '#23201e',
      headgear: 'tonsure',
      emblemSvg: '<rect x="26" y="37" width="12" height="9" rx="1" fill="#f3e6c8" stroke="#8b2635" stroke-width="1.1"/>',
      bio: 'Augustinian scholar and Prior of St Frideswide’s who commenced the surviving Norman cathedral church in the 1160s and oversaw the translation of St Frideswide’s relics, welcoming the earliest Oxford masters and students.',
      quotes: [
        {
          text: 'From the cloister of St Frideswide’s, sacred learning went forth to illuminate all Oxford.',
          source: 'Augustinian Priory Annals of Oxford'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matCotswold = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#e3d2ac', 'rgba(86,70,44,0.24)', 4, 4), roughness: 0.85 });
    const matTrim     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#cbb68c', 'rgba(72,56,36,0.30)', 3, 3), roughness: 0.89 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdc9a36, emissiveIntensity: 0.46, roughness: 0.2 });

    /* ---------------- TOM QUAD (80m x 80m, x = -112..-32), MERCURY FOUNTAIN, HALL & WREN'S TOM TOWER ---------------- */
    // Tom Quad stone terrace & sunken central lawn with Mercury Fountain (x = -72, z = 0)
    addBox(scene, 82, 0.35, 82, -72, 0.18, 0, matTrim);
    const quadLawn = new THREE.Mesh(new THREE.PlaneGeometry(58, 58), mat.grass);
    quadLawn.rotation.x = -Math.PI / 2; quadLawn.position.set(-72, 0.4, 0); scene.add(quadLawn);
    const fountain = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.2, 0.9, 8), matTrim);
    fountain.position.set(-72, 0.6, 0); scene.add(fountain);
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.2, 8), mat.water);
    fWater.position.set(-72, 1.0, 0); scene.add(fWater);

    // Tom Quad College Ranges: North, West (flanking Tom Tower) & South (Great Dining Hall!)
    addBox(scene, 82, 11.5, 11, -72, 5.75, -42, matCotswold); // North Range
    addBox(scene, 82, 14.5, 13, -72, 7.25,  42, matCotswold); // Great Hall South Range
    const hallRoof = createGableRoof(82.2, 13.4, 4.2, mat.lead); hallRoof.position.set(-72, 14.5, 42); scene.add(hallRoof);
    addBox(scene, 11, 11.5, 32, -112, 5.75, -24, matCotswold); // West Range N
    addBox(scene, 11, 11.5, 32, -112, 5.75,  24, matCotswold); // West Range S

    // Sir Christopher Wren's TOM TOWER (1681, x = -112, z = 0) with Octagonal Ogee Cupola (LatheGeometry — Zero Cones!)
    addBox(scene, 13, 21, 13, -112, 10.5, 0, matCotswold);
    const tomOct = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 9.5, 8), matTrim);
    tomOct.position.set(-112, 25.5, 0); scene.add(tomOct);
    const ogeePts = [
      new THREE.Vector2(5.7, 0), new THREE.Vector2(5.9, 1.4), new THREE.Vector2(4.4, 3.8),
      new THREE.Vector2(2.0, 6.4), new THREE.Vector2(0.8, 8.2), new THREE.Vector2(0.05, 9.5)
    ];
    const tomCupola = new THREE.Mesh(new THREE.LatheGeometry(ogeePts, 12), mat.lead);
    tomCupola.position.set(-112, 30.2, 0); scene.add(tomCupola);

    /* ---------------- CHRIST CHURCH CATHEDRAL (54m Long, x = -22..+32, East of Tom Quad) ---------------- */
    addBox(body, 56, 0.55, 22, 5, 0.28, 0, matTrim);
    addBox(body, 12, 0.55, 34, 0, 0.28, 0, matTrim);

    /* 1. 44m CENTRAL CROSSING TOWER & EARLY ENGLISH OCTAGONAL BROACH STONE SPIRE (c. 1230 — ZERO CONES) */
    addBox(body, 10.6, 13, 10.6, 0, 22.5, 0, matCotswold);
    addBox(body, 11.2, 0.9, 11.2, 0, 29.2, 0, matTrim);
    // Four corner pinnacle spirelets + 15m faceted octagonal stone spire (y = 29.5..44.5m)
    const spirePts = [
      new THREE.Vector2(4.5, 0), new THREE.Vector2(3.1, 5.2), new THREE.Vector2(1.5, 10.4),
      new THREE.Vector2(0.45, 13.6), new THREE.Vector2(0.04, 15.0)
    ];
    const mainSpire = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 8), matCotswold);
    mainSpire.position.set(0, 29.5, 0); mainSpire.castShadow = true; body.add(mainSpire);
    addBox(body, 0.14, 1.8, 0.14, 0, 45.4, 0, mat.gold);
    addBox(body, 0.14, 0.14, 0.9, 0, 45.8, 0, mat.gold);

    [[-5.0,-5.0],[5.0,-5.0],[-5.0,5.0],[5.0,5.0]].forEach(function (c) {
      addBox(body, 1.1, 4.8, 1.1, c[0], 31.6, c[1], matTrim);
    });

    /* 2. NAVE (-22..-5), CHOIR (+5..+31), LATIN CHAPEL (NE) & LADY CHAPEL (St Frideswide's Shrine) */
    addShellBox('northShell', 17, 9.2, 1.2, -13.5, 4.6, -9.8, matCotswold);
    addShellBox('southShell', 17, 9.2, 1.2, -13.5, 4.6,  9.8, matCotswold);
    addShellBox('northShell', 17, 7.2, 1.1, -13.5, 12.8, -5.0, matCotswold);
    addShellBox('southShell', 17, 7.2, 1.1, -13.5, 12.8,  5.0, matCotswold);

    // Choir + North Lady Chapel & Latin Chapel (z = -14.5..-5.0)
    addShellBox('northShell', 26, 9.5, 1.2, 18, 4.75, -14.8, matCotswold);
    addShellBox('southShell', 26, 9.5, 1.2, 18, 4.75,   9.8, matCotswold);
    addShellBox('southShell', 26, 7.2, 1.1, 18, 13.0,   5.0, matCotswold);
    addShellBox('northShell', 26, 7.2, 1.1, 18, 13.0,  -5.0, matCotswold);

    // West entry wall from Tom Quad (open archway for Monk!) & East Wall with Burne-Jones stained glass
    addShellBox('westShell', 1.4, 16.5, 7.2, -22, 8.25, -6.2, matCotswold);
    addShellBox('westShell', 1.4, 16.5, 7.2, -22, 8.25,  6.2, matCotswold);
    addShellBox('westShell', 1.4, 11.2, 5.4, -22, 10.9, 0, matCotswold);

    addBox(body, 1.5, 16.5, 25, 31, 8.25, -2.5, matCotswold);
    addBox(body, 1.8, 9.5, 5.8, 31, 8.8, 0, matGlass);     // Choir East Window
    addBox(body, 1.8, 7.8, 4.4, 31, 7.2, -9.8, matGlass);  // Burne-Jones St Frideswide Window

    // Transepts (z = -17..+17)
    addBox(body, 11, 16, 1.3, 0, 8, -17, matCotswold);
    addBox(body, 11, 16, 1.3, 0, 8,  17, matCotswold);
    addBox(body, 1.2, 16, 7.5, -5.5, 8, -13.2, matCotswold);
    addBox(body, 1.2, 16, 7.5,  5.5, 8, -13.2, matCotswold);
    addBox(body, 1.2, 16, 7.5, -5.5, 8,  13.2, matCotswold);
    addBox(body, 1.2, 16, 7.5,  5.5, 8,  13.2, matCotswold);

    /* 3. EXTRUDED GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(17, 10.6, 4.6, mat.lead); nRoof.position.set(-13.5, 16.4, 0); roof.add(nRoof);
    const cRoof = createGableRoof(26, 10.6, 4.6, mat.lead); cRoof.position.set(18, 16.4, 0); roof.add(cRoof);
    const tRoof = createGableRoof(34, 11.4, 4.4, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 16, 0); roof.add(tRoof);
    const latRoof = createGableRoof(26, 9.8, 3.2, mat.lead); latRoof.position.set(18, 9.5, -9.8); roof.add(latRoof);

    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(17, 4.8, 2.4, s, mat.lead); na.position.set(-13.5, 9.2, s * 5.0); roof.add(na);
    });
    const caS = createLeanToRoof(26, 4.8, 2.4, 1, mat.lead); caS.position.set(18, 9.5, 5.0); roof.add(caS);

    /* 4. INTERIOR: Double-Arcade Norman Piers, Orchard's Pendant Choir Vault & St Frideswide's Shrine */
    for (let x = -18; x <= 26; x += 5.5) {
      if (Math.abs(x) < 6) continue;
      [-4.8, 4.8].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.80, 9.5, 12), matTrim);
        p.position.set(x, 4.75, z); body.add(p);
      });
      body.add(createRibArch([x, 9.5, -4.8], [x, 15.8, 0], [x, 9.5, 4.8], 0.22, matTrim));
      // Orchard's famous 1500 hanging stone Pendant Vault bosses in the Choir!
      if (x > 6) {
        const pend = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 1.8, 8), mat.gold);
        pend.position.set(x, 14.9, 0); body.add(pend);
      }
    }

    // Choir Stalls, High Altar & St Frideswide's 13th-century Carved Shrine + Oak Watching Chamber (NE Lady Chapel)
    addBox(body, 16, 2.4, 1.4, 16, 1.2, -3.9, matOak);
    addBox(body, 16, 2.4, 1.4, 16, 1.2,  3.9, matOak);
    addBox(body, 2.0, 1.2, 4.2, 27.5, 0.9, 0, mat.crimson);
    addBox(body, 0.2, 3.0, 0.2, 27.8, 2.9, 0, mat.gold);
    addBox(body, 0.2, 0.2, 1.4, 27.8, 3.6, 0, mat.gold);

    // Shrine of St Frideswide (x = +19, z = -8.4) & Oak Watching Chamber (x = +19, z = -12.2)
    addBox(body, 3.2, 2.2, 1.6, 19, 1.4, -8.4, matCotswold);
    addBox(body, 3.3, 0.25, 1.7, 19, 2.6, -8.4, mat.gold);
    addBox(body, 4.2, 4.4, 1.8, 19, 2.2, -12.2, matOak); // Medieval Watching Chamber

    /* Cloister Garth tucked immediately South of the Cathedral */
    const clX = -6, clZ = 24, ch = 12;
    addBox(body, 24, 4.0, 2.8, clX, 2.0, clZ + ch, matCotswold);
    addBox(body, 2.8, 4.0, 24, clX - ch, 2.0, clZ, matCotswold);
    addBox(body, 2.8, 4.0, 24, clX + ch, 2.0, clZ, matCotswold);

    addCandle(17.4, 2.5, -8.4, true, 3.0); // St Frideswide's Shrine
    addCandle(20.6, 2.5, -8.4, false);
    addCandle(27.3, 2.2, -1.9, true, 2.6); // High Altar
    addCandle(27.3, 2.2,  1.9, false);
    addCandle(-12, 3.6, 0, true, 2.0);
  }
});
