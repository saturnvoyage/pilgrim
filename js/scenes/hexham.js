/* ==========================================================================
   3D SCENE MODULE: Hexham Abbey, Northumberland (1:1m Reused Roman Stone)
   - Built by St Wilfrid in AD 674 from dressed stones of Hadrian's Wall!
   - Compact powerful Northumbrian plan: stout 30m Square Crossing Tower
     (flat crenellated parapet), towering Early English Transepts & Choir,
     plus 1908 Nave (Hexham uniquely stood 600 years without a nave!)
   - Famous 35-Step Stone NIGHT STAIR descending into the South Transept
   - 15th-century Painted Timber Rood Screen (Pulpitum) & Anglo-Saxon FRITH
     STOOL of Sanctuary beside the High Altar
   - Highlighted 7th-CENTURY ANGLO-SAXON RELIC CRYPT beneath the crossing/west
     bay — click "St Wilfrid's Crypt" to ghost the upper floor & walls and view
     the subterranean stone relic chamber glowing with candlelight!
   - Non-destructive scene-aware wall transparency + St Wilfrid & St Acca
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('hexham', {
  defaultViewpoint: 'exterior',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -38, z: 0, yaw: 0, boundsX: [-48, 42], boundsZ: [-36, 36] },
  viewpoints: {
    aerial:     { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 138, target: [0, 8, 2],    ghost: null },
    exterior:   { label: 'Tower & Abbey',       theta: -2.28, phi: 1.14, radius: 82,  target: [0, 13, 2],   ghost: null },
    nightstair: { label: 'The Night Stair',     theta: 2.35,  phi: 1.22, radius: 34,  target: [-2, 6, 16],  ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    choir:      { label: 'Rood & Frith Stool',  theta: -2.48, phi: 1.24, radius: 32,  target: [18, 5, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    crypt:      { label: "St Wilfrid's Crypt",  theta: -2.35, phi: 1.24, radius: 26,  target: [-8, -2.5, 0],ghost: { shells: ['westShell', 'southShell', 'cryptFloor'], roof: true, opacity: 0.12 } }
  },
  saints: [
    {
      shortName: 'St Wilfrid',
      name: 'St Wilfrid of Hexham & Ripon',
      era: 'c. AD 633 – 709 · Bishop & Builder of the Anglo-Saxon Crypt',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M26,45 L26,39 A6,6 0 0,1 38,39 L38,45 Z" fill="none" stroke="#e0b44c" stroke-width="1.6"/>',
      bio: 'Northumbrian bishop educated at Lindisfarne and Rome who built Hexham Abbey in AD 674 from quarried stones of Roman Corbridge and Hadrian’s Wall. His subterranean Anglo-Saxon relic crypt still survives intact beneath the church.',
      quotes: [
        {
          text: 'No house this side of the Alps was built with such deep stone foundations, hidden crypts, and spiral stairs.',
          source: 'Stephen of Ripon, Life of St Wilfrid, ch. 22'
        }
      ]
    },
    {
      shortName: 'St Acca',
      name: 'St Acca of Hexham',
      era: 'c. AD 660 – 740 · Bishop of Hexham, Liturgist & Friend of Bede',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M32,34 L32,46 M27,39 L37,39" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Successor to St Wilfrid as Bishop of Hexham, celebrated church musician, builder of Hexham’s great library, and the close friend to whom the Venerable Bede dedicated many of his biblical commentaries.',
      quotes: [
        {
          text: 'He was most learned in Holy Scripture, most diligent in the rules of ecclesiastical chant, and tireless in adorning the house of God.',
          source: 'Bede, Historia Ecclesiastica V.20'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matHexStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#b8aa92', 'rgba(54,44,32,0.34)', 4, 4), roughness: 0.90 });
    const matTrim     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#9f917a', 'rgba(42,34,24,0.38)', 3, 3), roughness: 0.92 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Main Floor Split so Crypt Floor Plate ghosts cleanly when viewing St Wilfrid's Crypt! */
    addShellBox('cryptFloor', 22, 0.55, 22, -12, 0.28, 0, matTrim);
    addBox(body, 40, 0.55, 22, 18, 0.28, 0, matTrim);
    addBox(body, 14, 0.55, 48, 0, 0.28, 0, matTrim);

    /* 1. SUBTERRANEAN 7th-CENTURY ANGLO-SAXON RELIC CRYPT (AD 674, y = -4.6..-0.3m, x = -14..-2) */
    const crypt = new THREE.Group(); crypt.position.set(-8, -4.6, 0);
    addBox(crypt, 11, 0.4, 7.5, 0, 0.2, 0, matTrim);           // Crypt stone floor
    addBox(crypt, 11, 4.0, 0.7, 0, 2.0, -3.5, matHexStone);    // Reused Roman-block North wall
    addBox(crypt, 11, 4.0, 0.7, 0, 2.0,  3.5, matHexStone);    // South wall
    addBox(crypt, 0.7, 4.0, 7.5, 5.2, 2.0, 0, matHexStone);    // East relic-chamber wall
    // Barrel-vaulted relic chamber niches & golden reliquary altar inside St Wilfrid's Crypt
    addBox(crypt, 1.6, 1.0, 2.6, 3.6, 0.7, 0, matTrim);
    addBox(crypt, 0.9, 0.65, 1.4, 3.6, 1.5, 0, mat.gold);      // Reliquary casket
    body.add(crypt);
    addCandle(-4.6, -2.5, -1.2, true, 3.2);
    addCandle(-4.6, -2.5,  1.2, false);
    addCandle(-10.5, -2.6, 0, true, 2.4);

    /* 2. STOUT 30m SQUARE CROSSING TOWER (Flat Crenellated Parapet) */
    addBox(body, 11.8, 12, 11.8, 0, 24, 0, matHexStone);
    addBox(body, 12.6, 1.0, 12.6, 0, 30.2, 0, matTrim);
    for (let k = -5; k <= 5; k += 2.5) {
      addBox(body, 1.1, 1.4, 0.7, k, 31.3, -5.8, matTrim);
      addBox(body, 1.1, 1.4, 0.7, k, 31.3,  5.8, matTrim);
      addBox(body, 0.7, 1.4, 1.1, -5.8, 31.3, k, matTrim);
      addBox(body, 0.7, 1.4, 1.1,  5.8, 31.3, k, matTrim);
    }

    /* 3. TOWERING EARLY ENGLISH TRANSEPTS (z = -24..+24) WITH FAMOUS 35-STEP NIGHT STAIR! */
    addBox(body, 13, 18.5, 1.4, 0, 9.25, -24, matHexStone);
    addBox(body, 1.3, 18.5, 14, -6.5, 9.25, -17, matHexStone);
    addBox(body, 1.3, 18.5, 14,  6.5, 9.25, -17, matHexStone);

    addShellBox('southShell', 13, 18.5, 1.4, 0, 9.25, 24, matHexStone);
    addShellBox('southShell', 1.3, 18.5, 14, -6.5, 9.25, 17, matHexStone);
    addBox(body, 1.3, 18.5, 14, 6.5, 9.25, 17, matHexStone);

    // ICONIC 35-STEP STONE NIGHT STAIR rising along the South Transept walls!
    for (let st = 0; st < 16; st++) {
      addBox(body, 2.2, 0.42, 0.85, -4.4, 0.55 + st * 0.42, 11.2 + st * 0.75, matTrim);
    }
    addBox(body, 4.8, 0.5, 3.2, -3.2, 7.2, 22.6, matTrim); // Upper Dormitory doorway landing

    /* 4. EARLY ENGLISH CHOIR (+6..+36) & 1908 NAVE (-32..-6) */
    addShellBox('northShell', 26, 10.2, 1.3, -19, 5.1, -10.2, matHexStone);
    addShellBox('southShell', 26, 10.2, 1.3, -19, 5.1,  10.2, matHexStone);
    addShellBox('northShell', 26, 8.2, 1.1, -19, 14.3, -5.2, matHexStone);
    addShellBox('southShell', 26, 8.2, 1.1, -19, 14.3,  5.2, matHexStone);
    addShellBox('westShell', 1.5, 18.5, 7.2, -32, 9.25, -6.8, matHexStone);
    addShellBox('westShell', 1.5, 18.5, 7.2, -32, 9.25,  6.8, matHexStone);
    addShellBox('westShell', 1.5, 12.8, 6.4, -32, 12.1, 0, matHexStone); // Open West Portal for Monk

    addShellBox('northShell', 30, 10.2, 1.3, 21, 5.1, -10.2, matHexStone);
    addShellBox('southShell', 30, 10.2, 1.3, 21, 5.1,  10.2, matHexStone);
    addShellBox('northShell', 30, 8.2, 1.1, 21, 14.3, -5.2, matHexStone);
    addShellBox('southShell', 30, 8.2, 1.1, 21, 14.3,  5.2, matHexStone);
    addBox(body, 1.5, 18.5, 21, 36, 9.25, 0, matHexStone);
    [-3.2, 0, 3.2].forEach(function (lz) { addBox(body, 1.9, 10.2, 1.8, 36, 9.5, lz, matGlass); });

    /* 5. EXTRUDED GABLE ROOFS & INTERIOR (Timber Rood Screen, Frith Stool & High Altar) */
    const nRoof = createGableRoof(26, 11.0, 4.8, mat.lead); nRoof.position.set(-19, 18.4, 0); roof.add(nRoof);
    const cRoof = createGableRoof(30, 11.0, 4.8, mat.lead); cRoof.position.set(21, 18.4, 0); roof.add(cRoof);
    const tRoof = createGableRoof(48.2, 13.6, 4.8, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 18.5, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(26, 5.0, 2.4, s, mat.lead); na.position.set(-19, 10.2, s * 5.2); roof.add(na);
      const ca = createLeanToRoof(30, 5.0, 2.4, s, mat.lead); ca.position.set(21, 10.2, s * 5.2); roof.add(ca);
    });

    // 15th-century Painted Oak Rood Screen (Pulpitum, x = +6.5) with open archway for Monk
    addBox(body, 1.8, 6.2, 3.5, 6.5, 3.1, -3.5, matOak);
    addBox(body, 1.8, 6.2, 3.5, 6.5, 3.1,  3.5, matOak);
    addBox(body, 1.8, 1.8, 3.6, 6.5, 5.3, 0, matOak);

    // Choir Stalls, High Altar & ANGLO-SAXON FRITH STOOL (Sanctuary Seat of Peace, x = +26, z = -3.8)
    addBox(body, 16, 2.4, 1.4, 16, 1.2, -4.4, matOak);
    addBox(body, 16, 2.4, 1.4, 16, 1.2,  4.4, matOak);
    addBox(body, 2.0, 1.2, 4.4, 29, 0.9, 0, mat.crimson);
    addBox(body, 0.2, 3.2, 0.2, 29.2, 3.0, 0, mat.gold);
    addBox(body, 0.2, 0.2, 1.5, 29.2, 3.8, 0, mat.gold);
    // Frith Stool (carved 7th-century monolithic stone throne of sanctuary!)
    addBox(body, 1.1, 0.85, 1.0, 25.5, 0.72, -3.6, matHexStone);
    addBox(body, 0.22, 0.8, 1.0, 25.05, 1.4, -3.6, matTrim);

    addCandle(28.8, 2.2, -2.0, true, 2.7);
    addCandle(28.8, 2.2,  2.0, false);
    addCandle(-4.2, 2.2, 14.5, true, 2.1); // Night Stair lamp
  }
});
