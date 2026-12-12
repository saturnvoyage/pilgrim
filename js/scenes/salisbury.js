/* ==========================================================================
   3D SCENE MODULE: Salisbury Cathedral, Wiltshire (1:1m Chilmark Limestone)
   - Unified Early English Gothic masterpiece (1220-1258), ~135m overall length
   - Britain's Tallest Spire (123m total!): two-stage decorated crossing tower
     crowned with a 55m faceted 8-sided stone spire & 4 corner turret spires
     (all LatheGeometry — zero cones)
   - Broad Sculpted Screen West Front with corner turret spires & triple lancets
   - Double Transepts (Main + Eastern Choir Transepts) & East Trinity/Lady Chapel
   - Largest Cathedral Cloister in Britain (55m x 55m) & Octagonal Chapter House
     housing the 1215 Magna Carta on an illuminated display table
   - 1386 Medieval Mechanical Clock in the North Nave Aisle & Cathedral Close
   - Non-destructive scene-aware wall transparency + St Osmund & Bishop Richard
     Poore medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('salisbury', {
  defaultViewpoint: 'spire',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -78, z: 0, yaw: 0, boundsX: [-90, 74], boundsZ: [-56, 86] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 245, target: [0, 14, 18],   ghost: null },
    spire:   { label: '123m Spire & Close',  theta: -2.28, phi: 1.12, radius: 172, target: [-12, 42, 8],  ghost: null },
    west:    { label: 'Screen West Front',   theta: -2.46, phi: 1.15, radius: 122, target: [-56, 20, 4],  ghost: null },
    nave:    { label: 'Nave & 1386 Clock',   theta: -2.56, phi: 1.26, radius: 56,  target: [-32, 11, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    trinity: { label: 'Choir & Trinity Chapel',theta: -2.44, phi: 1.24, radius: 46,target: [40, 7, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    chapter: { label: 'Chapter & Magna Carta',theta: 2.15, phi: 1.16, radius: 44,  target: [18, 8, 52],   ghost: { shells: ['chapterShell'], roof: true, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Osmund',
      name: 'St Osmund of Salisbury',
      era: 'd. AD 1099 · Bishop of Sarum & Author of the Sarum Rite',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<rect x="25" y="37" width="14" height="9" rx="1" fill="#f3e6c8" stroke="#8b2635" stroke-width="1.1"/><line x1="32" y1="37" x2="32" y2="46" stroke="#8b2635" stroke-width="0.9"/>',
      bio: 'Norman nobleman turned scholar-bishop of Old Sarum who compiled the Use of Sarum—the liturgical rite that shaped English cathedral worship and music for centuries. His relics were translated to the new valley cathedral in 1226.',
      quotes: [
        {
          text: 'Let every office of the Church be chanted with order, beauty, and reverence, as before the throne of heaven.',
          source: 'Consuetudinary of the Use of Sarum'
        }
      ]
    },
    {
      shortName: 'Bp Poore',
      name: 'Bishop Richard Poore',
      era: 'd. AD 1237 · Founder of New Sarum (Salisbury Cathedral)',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M32,33 L35,45 L29,45 Z" fill="#e0b44c" stroke="#241c15" stroke-width="0.8"/>',
      bio: 'Moving the see down from windy hilltop Old Sarum to the water-meadows of the Avon in 1220, Bishop Poore laid the first stones of Salisbury Cathedral, uniting masons and canons in a single harmonious Early English vision.',
      quotes: [
        {
          text: 'From the hilltop of strife we descend to the meadow of peace, to raise a sanctuary of light to Our Lady.',
          source: 'Sarum Foundation Charter (AD 1220)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Helper: Faceted 8-Sided Stone Spire (LatheGeometry — zero cones) */
    function addSpire(parent, x, y, z, baseR, height, spireMat, withCross) {
      const pts = [
        new THREE.Vector2(baseR, 0),
        new THREE.Vector2(baseR * 0.68, height * 0.34),
        new THREE.Vector2(baseR * 0.34, height * 0.68),
        new THREE.Vector2(baseR * 0.11, height * 0.90),
        new THREE.Vector2(0.03, height)
      ];
      const sp = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), spireMat);
      sp.position.set(x, y, z); sp.castShadow = true; parent.add(sp);
      if (withCross) {
        addBox(parent, 0.16, 2.6, 0.16, x, y + height + 1.3, z, mat.gold);
        addBox(parent, 0.16, 0.16, 1.3, x, y + height + 1.8, z, mat.gold);
      }
      return sp;
    }

    const matChilmark = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd9cc', 'rgba(84,78,68,0.22)', 4, 4), roughness: 0.84 });
    const matTrim     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c6bfb0', 'rgba(70,64,56,0.28)', 3, 3), roughness: 0.88 });
    const matPurbeck  = new THREE.MeshStandardMaterial({ color: 0x33363c, roughness: 0.34, metalness: 0.15 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Paving Footprint (~135m E-W: x = -66..+69, 62m N-S) */
    addBox(body, 134, 0.6, 25, 1, 0.3, 0, matTrim);
    addBox(body, 18, 0.6, 62, -6, 0.3, 0, matTrim); // Main Western Transepts
    addBox(body, 14, 0.6, 46, 28, 0.3, 0, matTrim); // Eastern Choir Transepts

    /* 1. BRITAIN'S TALLEST SPIRE (123m TOTAL!) — 2-Stage Crossing Tower (68m) + 55m Octagonal Spire */
    addBox(body, 15.2, 42, 15.2, -6, 47, 0, matChilmark);
    [46, 57, 68].forEach(function (sy) { addBox(body, 16.0, 1.1, 16.0, -6, sy, 0, matTrim); });
    [-7.7, 7.7].forEach(function (s) {
      [-3.0, 3.0].forEach(function (o) {
        addBox(body, 2.4, 14, 0.45, -6 + o, 57, s, matGlass);
        addBox(body, 0.45, 14, 2.4, -6 + s, 57, o, matGlass);
      });
    });
    // Four ornate corner stair turret spires framing the base of the 55m spire
    [[-7.8,-7.8],[7.8,-7.8],[-7.8,7.8],[7.8,7.8]].forEach(function (c) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 45, 8), matTrim);
      tur.position.set(-6 + c[0], 48.5, c[1]); body.add(tur);
      addSpire(body, -6 + c[0], 71, c[1], 1.4, 11.5, matTrim, true);
    });
    // The Iconic 55m Octagonal Stone Spire (y = 68..123m!) with 3 horizontal stone decorative bands
    addSpire(body, -6, 68, 0, 6.4, 55.0, matChilmark, true);
    [82, 98, 112].forEach(function (by) {
      const r = 6.4 * (1 - (by - 68) / 55) + 0.16;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.08, 0.9, 8), matTrim);
      band.position.set(-6, by, 0); body.add(band);
    });

    /* 2. BROAD SCULPTED SCREEN WEST FRONT (34m Wide, x = -66) + TWIN CORNER TURRET SPIRES */
    addShellBox('westShell', 2.2, 26, 12.2, -66, 13, -10.5, matChilmark);
    addShellBox('westShell', 2.2, 26, 12.2, -66, 13,  10.5, matChilmark);
    addShellBox('westShell', 2.2, 19.8, 8.8, -66, 16.1, 0, matChilmark); // y=0..6.2 open West Portal
    [-2.4, 0, 2.4].forEach(function (lz) { addShellBox('westShell', 2.6, 11.5, 1.5, -66, 15.6, lz, matGlass); });
    // Gilded statuary bands across the Screen Front & Twin Tall Corner Turret Spires
    for (let sz = -14; sz <= 14; sz += 2.8) {
      if (Math.abs(sz) < 3.8) continue;
      addBox(body, 0.4, 2.0, 0.6, -67.3, 10.5, sz, mat.gold);
      addBox(body, 0.4, 2.0, 0.6, -67.3, 16.5, sz, mat.gold);
    }
    [-16.8, 16.8].forEach(function (wz) {
      const wt = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 31, 8), matTrim);
      wt.position.set(-66.2, 15.5, wz); body.add(wt);
      addSpire(body, -66.2, 31, wz, 1.75, 10.2, matTrim, true);
    });

    /* 3. NAVE (-65..-14), CHOIR (+2..+48) & LOW TRINITY / LADY CHAPEL (+48..+67) */
    addShellBox('northShell', 51, 12.5, 1.3, -39.5, 6.25, -12.2, matChilmark);
    addShellBox('southShell', 51, 12.5, 1.3, -39.5, 6.25,  12.2, matChilmark);
    addShellBox('northShell', 51, 13.0, 1.1, -39.5, 19.0, -6.2, matChilmark);
    addShellBox('southShell', 51, 13.0, 1.1, -39.5, 19.0,  6.2, matChilmark);

    addShellBox('northShell', 46, 12.5, 1.3, 25, 6.25, -12.2, matChilmark);
    addShellBox('southShell', 46, 12.5, 1.3, 25, 6.25,  12.2, matChilmark);
    addShellBox('northShell', 46, 13.0, 1.1, 25, 19.0, -6.2, matChilmark);
    addShellBox('southShell', 46, 13.0, 1.1, 25, 19.0,  6.2, matChilmark);

    // Trinity / Lady Chapel at Far East End (+48..+67)
    addShellBox('northShell', 19, 13.5, 1.2, 57.5, 6.75, -8.2, matChilmark);
    addShellBox('southShell', 19, 13.5, 1.2, 57.5, 6.75,  8.2, matChilmark);
    addBox(body, 1.4, 13.8, 17.2, 67, 6.9, 0, matChilmark);
    addBox(body, 1.7, 9.2, 7.2, 67, 7.6, 0, matGlass);

    for (let x = -60; x <= 44; x += 6.8) {
      if (Math.abs(x + 6) < 9 || Math.abs(x - 28) < 8) continue;
      addShellBox('northShell', 1.3, 13.2, 1.8, x, 6.6, -13.2, matTrim);
      addShellBox('southShell', 1.3, 13.2, 1.8, x, 6.6,  13.2, matTrim);
      addShellBox('northShell', 2.5, 5.8, 1.3, x, 19.2, -6.3, matGlass);
      addShellBox('southShell', 2.5, 5.8, 1.3, x, 19.2,  6.3, matGlass);
    }

    /* 4. DOUBLE TRANSEPTS (Main at x=-6, Eastern Choir at x=+28) */
    addBox(body, 16, 25, 1.5, -6, 12.5, -31, matChilmark);
    addBox(body, 16, 25, 1.5, -6, 12.5,  31, matChilmark);
    addBox(body, 1.3, 25, 19, -14, 12.5, -21.5, matChilmark);
    addBox(body, 1.3, 25, 19,   2, 12.5, -21.5, matChilmark);
    addBox(body, 1.3, 25, 19, -14, 12.5,  21.5, matChilmark);
    addBox(body, 1.3, 25, 19,   2, 12.5,  21.5, matChilmark);

    addBox(body, 13, 25, 1.5, 28, 12.5, -23, matChilmark);
    addBox(body, 13, 25, 1.5, 28, 12.5,  23, matChilmark);
    addBox(body, 1.3, 25, 12, 21.5, 12.5, -17, matChilmark);
    addBox(body, 1.3, 25, 12, 34.5, 12.5, -17, matChilmark);
    addBox(body, 1.3, 25, 12, 21.5, 12.5,  17, matChilmark);
    addBox(body, 1.3, 25, 12, 34.5, 12.5,  17, matChilmark);

    /* 5. LARGEST CATHEDRAL CLOISTER IN BRITAIN (55m x 55m) & OCTAGONAL CHAPTER HOUSE (Magna Carta!) */
    const clX = -32, clZ = 44, ch = 27.5;
    addBox(body, 55, 5.2, 4.4, clX, 2.6, clZ - ch + 2.2, matChilmark);
    addBox(body, 55, 5.2, 4.4, clX, 2.6, clZ + ch - 2.2, matChilmark);
    addBox(body, 4.4, 5.2, 55, clX - ch + 2.2, 2.6, clZ, matChilmark);
    addBox(body, 4.4, 5.2, 55, clX + ch - 2.2, 2.6, clZ, matChilmark);
    // Two ancient Cedar trees inside the Cloister Garth
    [-38, -26].forEach(function (tx) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.75, 4.5, 6), mat.wood); tr.position.set(tx, 2.25, clZ);
      const fol = new THREE.Mesh(new THREE.DodecahedronGeometry(3.8, 0), new THREE.MeshStandardMaterial({ color: 0x2f4d2c, roughness: 0.94 })); fol.position.set(tx, 6.2, clZ);
      body.add(tr, fol);
    });

    // Octagonal Chapter House East of Cloister (x = +18, z = +52) with 1215 Magna Carta display!
    const chX = 18, chZ = 52;
    addBox(body, 12, 8.5, 6.2, 2, 4.25, 52, matChilmark);
    const chDrum = new THREE.Mesh(new THREE.CylinderGeometry(10.2, 10.4, 17, 8), matChilmark);
    chDrum.position.set(chX, 8.5, chZ); addShellMesh('chapterShell', chDrum);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      addShellBox('chapterShell', 1.4, 18.5, 1.4, chX + Math.cos(a) * 10.8, 9.25, chZ + Math.sin(a) * 10.8, matTrim);
    }
    const chCol = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.92, 16, 10), matPurbeck);
    chCol.position.set(chX, 8, chZ); body.add(chCol);
    // Illuminated 1215 Magna Carta Display Case inside Chapter House
    addBox(body, 2.4, 1.15, 1.6, chX - 3.6, 0.85, chZ, matOak);
    addBox(body, 1.9, 0.08, 1.2, chX - 3.6, 1.48, chZ, new THREE.MeshBasicMaterial({ color: 0xf6ebd0 }));
    const chRoof = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(10.6,0), new THREE.Vector2(5.2,4.8), new THREE.Vector2(0.05,8.4)], 8), mat.lead);
    chRoof.position.set(chX, 17, chZ); roof.add(chRoof);

    /* 6. EXTRUDED GABLE ROOFS & INTERIOR (Purbeck Piers, 1386 Clock, Choir & Trinity Chapel) */
    const nRoof = createGableRoof(51, 13.0, 6.4, mat.lead); nRoof.position.set(-39.5, 25.5, 0); roof.add(nRoof);
    const cRoof = createGableRoof(46, 13.0, 6.4, mat.lead); cRoof.position.set(25, 25.5, 0); roof.add(cRoof);
    const wTRoof = createGableRoof(62, 16.4, 6.2, mat.lead); wTRoof.rotation.y = Math.PI / 2; wTRoof.position.set(-6, 25, 0); roof.add(wTRoof);
    const eTRoof = createGableRoof(46, 13.6, 5.8, mat.lead); eTRoof.rotation.y = Math.PI / 2; eTRoof.position.set(28, 25, 0); roof.add(eTRoof);
    const trRoof = createGableRoof(19.2, 17.0, 4.2, mat.lead); trRoof.position.set(57.5, 13.5, 0); roof.add(trRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(51, 6.0, 3.0, s, mat.lead); na.position.set(-39.5, 12.5, s * 6.2); roof.add(na);
      const ca = createLeanToRoof(46, 6.0, 3.0, s, mat.lead); ca.position.set(25, 12.5, s * 6.2); roof.add(ca);
    });

    for (let x = -58; x <= 42; x += 6.8) {
      if (Math.abs(x + 6) < 9 || Math.abs(x - 28) < 8) continue;
      [-6.0, 6.0].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.85, 12.5, 12), matPurbeck);
        p.position.set(x, 6.25, z); body.add(p);
      });
      body.add(createRibArch([x, 12.5, -6.0], [x, 24.8, 0], [x, 12.5, 6.0], 0.24, matTrim));
    }
    // 1386 Salisbury Mechanical Clock in North Nave Aisle (x = -46, z = -9.2)
    addBox(body, 2.0, 2.2, 1.8, -46, 1.4, -9.2, new THREE.MeshStandardMaterial({ color: 0x3b3f45, roughness: 0.45, metalness: 0.7 }));
    // Choir Stalls, High Altar & St Osmund's Shrine slab in Trinity Chapel
    addBox(body, 22, 2.6, 1.5, 16, 1.3, -5.0, matOak);
    addBox(body, 22, 2.6, 1.5, 16, 1.3,  5.0, matOak);
    addBox(body, 2.2, 1.25, 4.8, 38, 0.92, 0, mat.crimson);
    addBox(body, 0.24, 3.8, 0.24, 38.2, 3.5, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.9, 38.2, 4.4, 0, mat.gold);
    addBox(body, 3.2, 1.3, 1.8, 56, 1.0, 0, matPurbeck); // St Osmund's Shrine base

    addCandle(37.8, 2.3, -2.2, true, 2.8);
    addCandle(37.8, 2.3,  2.2, false);
    addCandle(56, 2.1, 0, true, 2.5);
    addCandle(-38, 4.2, 0, true, 2.1);
    addCandle(chX - 3.6, 2.2, chZ, true, 2.6); // Magna Carta spotlight
  }
});
