/* ==========================================================================
   3D SCENE MODULE: Chichester Cathedral, West Sussex (1:1m Caen & Quarr Stone)
   - Uniquely pairs an 82m Central Crossing Tower & Soaring Octagonal Stone
     Spire (LatheGeometry, zero cones — visible to mariners in the Channel!)
     with Britain's ONLY surviving Freestanding Medieval Cathedral Bell Tower
     (Campanile, 15th century, 36m high) standing NW of the West Front!
   - Unique Double-Aisled (Five-Aisle Wide!) Nave + Twin Western Towers
   - Restored Shrine of St Richard of Chichester in the Retrochoir with glowing
     canopy, East Lady Chapel & irregular South "Paradise" Cloister Garth
   - Non-destructive scene-aware wall transparency + St Richard of Chichester &
     St Wilfrid medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('chichester', {
  defaultViewpoint: 'spire',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -72, z: 0, yaw: 0, boundsX: [-86, 76], boundsZ: [-58, 56] },
  viewpoints: {
    aerial:   { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 220, target: [-4, 14, 2],  ghost: null },
    spire:    { label: '82m Spire & Campanile',theta: -2.26, phi: 1.12, radius: 148, target: [-18, 30, -4],ghost: null },
    belltwr:  { label: 'Freestanding Bell Twr',theta: -1.65, phi: 1.12, radius: 82,  target: [-62, 16, -28],ghost: null },
    nave:     { label: 'Double-Aisled Nave',  theta: -2.56, phi: 1.26, radius: 54,  target: [-30, 10, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    richard:  { label: "St Richard's Shrine", theta: -2.44, phi: 1.24, radius: 32,  target: [36, 5, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Richard',
      name: 'St Richard of Chichester (Richard de Wych)',
      era: 'AD 1197 – 1253 · Bishop of Chichester & Author of the Famous Prayer',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M27,36 L37,36 C37,42 34,43 32,43 C30,43 27,42 27,36 Z M32,43 L32,47 M29,47 L35,47" fill="#e0b44c" stroke="#241c15" stroke-width="0.9"/>',
      bio: 'Oxford chancellor and Bishop of Chichester who walked barefoot through Sussex preaching, feeding the hungry during famine, and living in voluntary poverty. His Retrochoir shrine became Sussex’s great pilgrimage destination.',
      quotes: [
        {
          text: 'Thanks be to Thee, my Lord Jesus Christ, for all the benefits Thou hast given me: may I know Thee more clearly, love Thee more dearly, and follow Thee more nearly, day by day.',
          source: 'Dying Prayer of St Richard of Chichester (AD 1253)'
        }
      ]
    },
    {
      shortName: 'St Wilfrid',
      name: 'St Wilfrid, Apostle of Sussex',
      era: 'c. AD 633 – 709 · Founder of Selsey Abbey (Predecessor of Chichester)',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M26,41 Q32,35 38,41 Q32,45 26,41 Z" fill="#e0b44c" stroke="#241c15" stroke-width="0.9"/>',
      bio: 'Exiled from Northumbria in AD 681, St Wilfrid brought Christianity to the Kingdom of the South Saxons, teaching the starving people net-fishing during a famine and founding Selsey Abbey, whose see moved to Chichester in 1075.',
      quotes: [
        {
          text: 'By teaching them to draw nourishment from the sea, he opened their hearts to receive the bread of heaven.',
          source: 'Bede, Historia Ecclesiastica IV.13'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    function addSpire(parent, x, y, z, baseR, height, spireMat, withCross) {
      const pts = [
        new THREE.Vector2(baseR, 0), new THREE.Vector2(baseR * 0.66, height * 0.35),
        new THREE.Vector2(baseR * 0.32, height * 0.68), new THREE.Vector2(0.03, height)
      ];
      const sp = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), spireMat);
      sp.position.set(x, y, z); sp.castShadow = true; parent.add(sp);
      if (withCross) {
        addBox(parent, 0.14, 2.2, 0.14, x, y + height + 1.1, z, mat.gold);
        addBox(parent, 0.14, 0.14, 1.1, x, y + height + 1.5, z, mat.gold);
      }
    }

    const matStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd5c0', 'rgba(84,74,56,0.24)', 4, 4), roughness: 0.85 });
    const matTrim  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c6baa2', 'rgba(72,62,46,0.30)', 3, 3), roughness: 0.89 });
    const matOak   = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matGlass = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Paving Footprint (~122m E-W: x = -58..+64, 42m N-S) */
    addBox(body, 122, 0.6, 28, 3, 0.3, 0, matTrim);
    addBox(body, 15, 0.6, 44, 0, 0.3, 0, matTrim);

    /* 1. UNIQUE FREESTANDING 15th-CENTURY BELL TOWER / CAMPANILE (NW of West Front, x = -64, z = -28) */
    const camp = new THREE.Group(); camp.position.set(-64, 0, -28);
    addBox(camp, 11.4, 28, 11.4, 0, 14, 0, matStone);
    [12, 22, 28].forEach(function (sy) { addBox(camp, 12.2, 0.9, 12.2, 0, sy, 0, matTrim); });
    const campOct = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 7.5, 8), matTrim);
    campOct.position.set(0, 31.8, 0); camp.add(campOct);
    addSpire(camp, 0, 35.5, 0, 3.8, 4.8, mat.lead, false); // Shallow octagonal lead cap
    body.add(camp);

    /* 2. 82m CENTRAL CROSSING TOWER & SOARING OCTAGONAL STONE SPIRE (ZERO CONES!) */
    addBox(body, 13.6, 21, 13.6, 0, 31.5, 0, matStone);
    addBox(body, 14.4, 1.1, 14.4, 0, 42.2, 0, matTrim);
    [[-6.6,-6.6],[6.6,-6.6],[-6.6,6.6],[6.6,6.6]].forEach(function (c) {
      addBox(body, 1.5, 6.2, 1.5, c[0], 45.1, c[1], matTrim);
      addSpire(body, c[0], 48.2, c[1], 0.95, 5.6, matTrim, false);
    });
    // 40m Octagonal Stone Spire (y = 42.2..82.2m!) with double horizontal stone bands
    addSpire(body, 0, 42.2, 0, 5.6, 40.0, matStone, true);
    [54, 68].forEach(function (by) {
      const r = 5.6 * (1 - (by - 42.2) / 40) + 0.14;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.06, 0.8, 8), matTrim);
      b.position.set(0, by, 0); body.add(b);
    });

    /* 3. UNIQUE FIVE-AISLE WIDE DOUBLE-AISLED NAVE (-56..-7), CHOIR (+7..+44) & LADY CHAPEL (+44..+63) */
    // Broad 28m Double-Aisled Nave outer walls (z = ±14.2)!
    addShellBox('northShell', 49, 10.5, 1.3, -31.5, 5.25, -14.2, matStone);
    addShellBox('southShell', 49, 10.5, 1.3, -31.5, 5.25,  14.2, matStone);
    addShellBox('northShell', 49, 10.5, 1.1, -31.5, 15.75, -5.8, matStone);
    addShellBox('southShell', 49, 10.5, 1.1, -31.5, 15.75,  5.8, matStone);

    addShellBox('northShell', 37, 10.5, 1.3, 25.5, 5.25, -11.5, matStone);
    addShellBox('southShell', 37, 10.5, 1.3, 25.5, 5.25,  11.5, matStone);
    addShellBox('northShell', 37, 10.5, 1.1, 25.5, 15.75, -5.8, matStone);
    addShellBox('southShell', 37, 10.5, 1.1, 25.5, 15.75,  5.8, matStone);

    // Projecting East Lady Chapel (+44..+63)
    addShellBox('northShell', 19, 11.2, 1.2, 53.5, 5.6, -5.6, matStone);
    addShellBox('southShell', 19, 11.2, 1.2, 53.5, 5.6,  5.6, matStone);
    addBox(body, 1.4, 11.4, 12.2, 63, 5.7, 0, matStone);
    addBox(body, 1.7, 7.6, 5.8, 63, 6.2, 0, matGlass);

    // Twin Western Towers (SW original + NW restored) & Open West Portal for Monk
    [-10.2, 10.2].forEach(function (tz) {
      addBox(body, 8.2, 31, 8.2, -55, 15.5, tz, matStone);
      addBox(body, 8.8, 0.8, 8.8, -55, 31.2, tz, matTrim);
    });
    addShellBox('westShell', 1.8, 15.6, 12.2, -55, 13.8, 0, matStone); // y=0..6.0 open portal
    addShellBox('westShell', 2.2, 8.8, 6.4, -55, 14.0, 0, matGlass);

    // Transepts (z = -22..+22)
    addBox(body, 14, 21, 1.4, 0, 10.5, -22, matStone);
    addBox(body, 14, 21, 1.4, 0, 10.5,  22, matStone);
    addBox(body, 1.3, 21, 10, -7, 10.5, -17, matStone);
    addBox(body, 1.3, 21, 10,  7, 10.5, -17, matStone);
    addBox(body, 1.3, 21, 10, -7, 10.5,  17, matStone);
    addBox(body, 1.3, 21, 10,  7, 10.5,  17, matStone);

    /* 4. EXTRUDED GABLE ROOFS, INTERIOR PIERS, ST RICHARD'S SHRINE & PARADISE CLOISTER */
    const nRoof = createGableRoof(49, 12.2, 5.6, mat.lead); nRoof.position.set(-31.5, 21, 0); roof.add(nRoof);
    const cRoof = createGableRoof(37, 12.2, 5.6, mat.lead); cRoof.position.set(25.5, 21, 0); roof.add(cRoof);
    const lRoof = createGableRoof(19.2, 11.8, 3.6, mat.lead); lRoof.position.set(53.5, 11.2, 0); roof.add(lRoof);
    const tRoof = createGableRoof(44, 14.4, 5.4, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 21, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(49, 8.4, 3.4, s, mat.lead); na.position.set(-31.5, 10.5, s * 5.8); roof.add(na);
      const ca = createLeanToRoof(37, 5.8, 2.8, s, mat.lead); ca.position.set(25.5, 10.5, s * 5.8); roof.add(ca);
    });

    for (let x = -48; x <= 38; x += 6.4) {
      if (Math.abs(x) < 8) continue;
      [-5.6, 5.6].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 10.5, 10), matTrim);
        p.position.set(x, 5.25, z); body.add(p);
      });
      body.add(createRibArch([x, 10.5, -5.6], [x, 20.4, 0], [x, 10.5, 5.6], 0.24, matTrim));
    }

    // Choir Stalls, High Altar & Restored Shrine of St Richard of Chichester (Retrochoir, x = +36)
    addBox(body, 18, 2.5, 1.5, 16, 1.25, -4.6, matOak);
    addBox(body, 18, 2.5, 1.5, 16, 1.25,  4.6, matOak);
    addBox(body, 2.2, 1.2, 4.6, 28, 0.9, 0, mat.crimson);
    addBox(body, 0.22, 3.4, 0.22, 28.2, 3.2, 0, mat.gold);
    addBox(body, 0.22, 0.22, 1.6, 28.2, 4.0, 0, mat.gold);

    // Shrine of St Richard with blue-and-gold canopy & votive stand
    addBox(body, 4.8, 0.7, 3.8, 36, 0.65, 0, matTrim);
    addBox(body, 2.8, 1.35, 1.6, 36, 1.7, 0, new THREE.MeshStandardMaterial({ color: 0x224873, roughness: 0.6 }));
    addBox(body, 3.0, 0.22, 1.8, 36, 2.5, 0, mat.gold);
    [[-1.5,-0.9],[1.5,-0.9],[-1.5,0.9],[1.5,0.9]].forEach(function (c) {
      addBox(body, 0.14, 3.8, 0.14, 36 + c[0], 2.9, c[1], mat.gold);
    });
    addBox(body, 3.2, 0.22, 2.0, 36, 4.8, 0, mat.gold);

    // Irregular South "Paradise" Cloister Garth
    addBox(body, 32, 4.2, 3.2, 6, 2.1, 36, matStone);
    addBox(body, 3.2, 4.2, 24, -10, 2.1, 24, matStone);
    addBox(body, 3.2, 4.2, 24,  22, 2.1, 24, matStone);

    addCandle(34.2, 2.4, -1.1, true, 3.0);
    addCandle(34.2, 2.4,  1.1, false);
    addCandle(27.8, 2.2, -2.1, true, 2.6);
    addCandle(27.8, 2.2,  2.1, false);
    addCandle(-30, 3.8, 0, true, 2.0);
  }
});
