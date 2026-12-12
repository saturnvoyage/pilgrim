/* ==========================================================================
   3D SCENE MODULE: York Minster (1:1m Pale Magnesian Limestone)
   - 160m E-W x 76m N-S cruciform plan, zero cones
   - 72m flat-topped Central Lantern Tower, 60m pinnacled Twin Western Towers
   - Procedural Stained Glass: Great East Window, Heart of Yorkshire (West),
     Five Sisters (North Transept) & Rose Window (South Transept)
   - Octagonal Chapter House + L-shaped Vestibule
   - Interior: Clustered piers, tierceron vault ribs, Quire Screen (15 gilded
     niches) & Grand Organ, High Altar, St William's Shrine
   - Stacked St William & St Paulinus medallions + Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('york', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -84, z: 0, yaw: 0, boundsX: [-96, 80], boundsZ: [-56, 56] },
  viewpoints: {
    aerial:   { label: 'Full Aerial',   theta: -0.62, phi: 0.16, radius: 225, target: [4, 10, -4],  ghost: null },
    west:     { label: 'West Front',    theta: -2.42, phi: 1.15, radius: 145, target: [-54, 24, 0], ghost: null },
    east:     { label: 'East Window',   theta: 0.72,  phi: 1.16, radius: 118, target: [64, 18, 0],  ghost: null },
    chapter:  { label: 'Chapter House', theta: 0.58,  phi: 1.06, radius: 76,  target: [28, 12, -46],ghost: null },
    nave:     { label: 'Nave & Organ',  theta: -2.58, phi: 1.26, radius: 66,  target: [-10, 12, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    shrine:   { label: "St William's Shrine", theta: -2.55, phi: 1.24, radius: 42, target: [50, 6, 0], ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St William',
      name: 'St William of York (William FitzHerbert)',
      era: 'c. AD 1110 – 1154 · Archbishop of York',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M27,34 L32,40 L37,34 M32,40 L32,47" fill="none" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Treasurer and twice Archbishop of York whose contested election tested his humility and patience. Returning to York in 1154 amid immense popular rejoicing—when the Ouse bridge collapsed without a single loss of life—he died weeks later and was venerated at his shrine behind the High Altar.',
      quotes: [
        {
          text: 'Return not evil for evil, nor contend in bitterness; let peace and mercy govern the Church of York.',
          source: 'Chronicle tradition of St William of York'
        },
        {
          text: 'In Thy light shall we see light — the radiance of the Great East Window proclaims Christ as Alpha and Omega.',
          source: 'Psalm 36:9 & York Minster liturgy'
        }
      ]
    },
    {
      shortName: 'St Paulinus',
      name: 'St Paulinus of York',
      era: 'd. AD 644 · First Bishop of York & Missionary of Northumbria',
      robeColor: '#3a2c24',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M32,35 L32,46 M28,39 L36,39" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Sent from Rome by Pope St Gregory the Great to assist St Augustine, Paulinus travelled north with Queen Æthelburh and baptised King Edwin of Northumbria on Easter Day AD 627 inside a timber church built on the very ground where York Minster rises today.',
      quotes: [
        {
          text: 'Behold, by the gift of God you have escaped the enemies you feared; remember now the promise you made to receive the faith of Christ.',
          source: 'Bede, Historia Ecclesiastica II.12'
        },
        {
          text: 'From a hurried wooden chapel of baptism in AD 627 grew the stone mother church of the North.',
          source: 'York Minster Foundation Record'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Pale Magnesian Limestone (Tadcaster stone) */
    const matLime = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#e3dbc8', 'rgba(92,82,66,0.22)', 4, 4), roughness: 0.84 });
    const matTrim = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#cbc0a9', 'rgba(78,68,52,0.28)', 3, 3), roughness: 0.88 });
    const matOak  = new THREE.MeshStandardMaterial({ color: 0x4e3522, roughness: 0.86 });

    const matEastGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'),    emissive: 0xd69630, emissiveIntensity: 0.42, roughness: 0.2 });
    const matWestGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('west'),    emissive: 0xd69630, emissiveIntensity: 0.42, roughness: 0.2 });
    const matSistersGlass = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('sisters'), emissive: 0x8ea69a, emissiveIntensity: 0.35, roughness: 0.25 });
    const matRoseGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('rose'),    emissive: 0xd98c2e, emissiveIntensity: 0.45, roughness: 0.2 });

    /* Paving footprint (160m E-W, 76m N-S) */
    addBox(body, 160, 0.6, 33, 0, 0.3, 0, matTrim);
    addBox(body, 22, 0.6, 76, 0, 0.3, 0, matTrim);

    /* 1. NAVE (-76..-10) & CHOIR (+10..+78) WALLS, CLERESTORY & FLYING BUTTRESSES */
    // Nave & Choir outer walls tagged into northShell / southShell for non-destructive scene ghosting
    addShellBox('northShell', 64, 15, 1.5, -42, 7.5, -16, matLime);
    addShellBox('southShell', 64, 15, 1.5, -42, 7.5,  16, matLime);
    addShellBox('northShell', 64, 15, 1.3, -42, 22.5, -8, matLime);
    addShellBox('southShell', 64, 15, 1.3, -42, 22.5,  8, matLime);

    addShellBox('northShell', 68, 15, 1.5, 44, 7.5, -16, matLime);
    addShellBox('southShell', 68, 15, 1.5, 44, 7.5,  16, matLime);
    addShellBox('northShell', 68, 15, 1.3, 44, 22.5, -8, matLime);
    addShellBox('southShell', 68, 15, 1.3, 44, 22.5,  8, matLime);

    for (let x = -66; x <= 72; x += 9.5) {
      if (Math.abs(x) < 13) continue;
      [-17.2, 17.2].forEach(function (z) {
        const sName = z > 0 ? 'southShell' : 'northShell';
        addShellBox(sName, 1.6, 17, 2.2, x, 8.5, z, matTrim);
        addShellBox(sName, 1.1, 4.2, 1.1, x, 19.1, z, matTrim);
        const flyer = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 8.8), matTrim);
        flyer.position.set(x, 18.2, z > 0 ? 12.2 : -12.2);
        flyer.rotation.x = z > 0 ? 0.34 : -0.34;
        addShellMesh(sName, flyer);
      });
      addShellBox('northShell', 3.6, 8.2, 1.5, x, 22.8, -8.1, matEastGlass);
      addShellBox('southShell', 3.6, 8.2, 1.5, x, 22.8,  8.1, matEastGlass);
    }

    /* 2. MAIN TRANSEPTS (z = -38..+38, width 20m) — Five Sisters (N) & Rose Window (S) */
    // North Transept (-38..-10)
    addBox(body, 1.5, 29, 28, -10, 14.5, -24, matLime);
    addBox(body, 1.5, 29, 28,  10, 14.5, -24, matLime);
    addBox(body, 20, 29, 1.8, 0, 14.5, -38, matLime);
    addBox(body, 9.6, 17, 2.1, 0, 13.5, -38, matSistersGlass); // Five Sisters Grisaille Window

    // South Transept (+10..+38)
    addBox(body, 1.5, 29, 28, -10, 14.5, 24, matLime);
    addBox(body, 1.5, 29, 28,  10, 14.5, 24, matLime);
    addBox(body, 20, 29, 1.8, 0, 14.5, 38, matLime);
    const roseOuter = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.5, 12, 24), matTrim);
    roseOuter.position.set(0, 20.5, 38.6); body.add(roseOuter);
    const roseDisk = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), matRoseGlass);
    roseDisk.position.set(0, 20.5, 38.9); body.add(roseDisk);
    const roseDiskIn = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), matRoseGlass);
    roseDiskIn.rotation.y = Math.PI;
    roseDiskIn.position.set(0, 20.5, 37.0); body.add(roseDiskIn);

    /* 3. GREAT EAST FRONT (+78) & GREAT EAST WINDOW (Largest Medieval Stained Glass in Britain) */
    addBox(body, 2.0, 31, 33, 78, 15.5, 0, matLime);
    addBox(body, 2.4, 23, 10.6, 78, 15.5, 0, matEastGlass);
    [-16.5, 16.5].forEach(function (ez) {
      addBox(body, 3.2, 36, 3.2, 78.4, 18, ez, matTrim);
      addSpire(body, 78.4, 36, ez, 1.85, 7.6, matTrim, mat.gold);
    });

    /* 4. FLAT-TOPPED CENTRAL LANTERN TOWER (72m High — Zero Cones) */
    addBox(body, 20, 42, 20, 0, 49, 0, matLime);
    addBox(body, 21.2, 1.4, 21.2, 0, 46, 0, matTrim);
    addBox(body, 21.2, 1.4, 21.2, 0, 70, 0, matTrim);
    // Openwork battlements to 72m
    for (let b = -8; b <= 8; b += 4) {
      addBox(body, 1.6, 2.2, 1.1, b, 71.3, -9.8, matTrim);
      addBox(body, 1.6, 2.2, 1.1, b, 71.3,  9.8, matTrim);
      addBox(body, 1.1, 2.2, 1.6, -9.8, 71.3, b, matTrim);
      addBox(body, 1.1, 2.2, 1.6,  9.8, 71.3, b, matTrim);
    }
    // Paired Perpendicular lantern windows on all 4 faces
    [-10.1, 10.1].forEach(function (s) {
      [-4, 4].forEach(function (o) {
        addBox(body, 3.8, 18, 0.5, o, 57, s, matEastGlass);
        addBox(body, 0.5, 18, 3.8, s, 57, o, matEastGlass);
      });
    });
    [[-10.2, -10.2], [10.2, -10.2], [-10.2, 10.2], [10.2, 10.2]].forEach(function (c) {
      addBox(body, 2.8, 44, 2.8, c[0], 50, c[1], matTrim);
    });

    /* 5. TWIN WESTERN TOWERS (60m High — 8 Pinnacles Each) & HEART OF YORKSHIRE WEST WINDOW */
    [-12.2, 12.2].forEach(function (tz) {
      addBox(body, 11.2, 54, 11.2, -74.5, 27, tz, matLime);
      [16, 30, 44, 54].forEach(function (sy) {
        addBox(body, 11.9, 0.9, 11.9, -74.5, sy, tz, matTrim);
      });
      // 8 slender square pinnacles (4 corners + 4 mid-faces) rising to 60.5m
      [[-5.2,-5.2],[5.2,-5.2],[-5.2,5.2],[5.2,5.2],[0,-5.2],[0,5.2],[-5.2,0],[5.2,0]].forEach(function (p) {
        const isCorner = (p[0] !== 0 && p[1] !== 0);
        addBox(body, 1.05, 4.2, 1.05, -74.5 + p[0], 56.1, tz + p[1], matTrim);
        addSpire(body, -74.5 + p[0], 58.2, tz + p[1], isCorner ? 0.82 : 0.66, isCorner ? 5.8 : 4.2, matTrim, isCorner ? mat.gold : null);
      });
      addBox(body, 0.5, 11, 4.2, -80.2, 46, tz, matWestGlass);
    });
    // West front central bay tagged westShell for unobstructed Nave & Organ sightlines
    addShellBox('westShell', 2.4, 22, 13.4, -74.5, 18.2, 0, matLime);
    addShellBox('westShell', 2.8, 14.5, 8.2, -74.5, 19.5, 0, matWestGlass);

    /* 6. OCTAGONAL CHAPTER HOUSE (North-East of North Transept) + L-Shaped Vestibule */
    const chX = 28, chZ = -48;
    // L-shaped vestibule connecting North Transept to Chapter House
    addBox(body, 10, 14, 14, 15, 7, -33, matLime);
    addBox(body, 16, 14, 9, 20, 7, -42, matLime);
    // Octagonal stone drum (radius 11m, height 20m) + 8 flying corner buttresses
    const octDrum = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.2, 20, 8), matLime);
    octDrum.position.set(chX, 10, chZ); octDrum.castShadow = true; body.add(octDrum);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      addBox(body, 1.8, 22.5, 1.8, chX + Math.cos(a) * 11.4, 11.25, chZ + Math.sin(a) * 11.4, matTrim);
      const midA = a + Math.PI / 8;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.5, 11, 4.6), matEastGlass);
      win.position.set(chX + Math.cos(midA) * 10.3, 12.5, chZ + Math.sin(midA) * 10.3);
      win.rotation.y = -midA;
      body.add(win);
    }
    // 8-ribbed low-pitched lead roof on Chapter House via LatheGeometry (faceted octagonal vault)
    const chRoofPts = [new THREE.Vector2(11.4, 0), new THREE.Vector2(6.5, 5.2), new THREE.Vector2(1.4, 9.2), new THREE.Vector2(0.01, 10.0)];
    const chRoof = new THREE.Mesh(new THREE.LatheGeometry(chRoofPts, 8), mat.lead);
    chRoof.position.set(chX, 20, chZ);
    roof.add(chRoof);

    /* 7. EXTRUDED DOUBLE-PITCHED GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(64, 17, 7.6, mat.lead); nRoof.position.set(-42, 30, 0); roof.add(nRoof);
    const cRoof = createGableRoof(68, 17, 7.6, mat.lead); cRoof.position.set(44, 30, 0); roof.add(cRoof);
    const nTRoof = createGableRoof(28, 20.5, 7.4, mat.lead); nTRoof.rotation.y = Math.PI / 2; nTRoof.position.set(0, 29, -24); roof.add(nTRoof);
    const sTRoof = createGableRoof(28, 20.5, 7.4, mat.lead); sTRoof.rotation.y = Math.PI / 2; sTRoof.position.set(0, 29,  24); roof.add(sTRoof);

    [-1, 1].forEach(function (side) {
      const na = createLeanToRoof(64, 8.2, 3.8, side, mat.lead); na.position.set(-42, 15, side * 8); roof.add(na);
      const ca = createLeanToRoof(68, 8.2, 3.8, side, mat.lead); ca.position.set(44, 15, side * 8); roof.add(ca);
    });

    /* 8. INTERIOR: Clustered Piers, Tierceron Vault Ribs, Quire Screen, Grand Organ & St William's Shrine */
    for (let x = -64; x <= 68; x += 9.5) {
      if (Math.abs(x) < 12) continue;
      [-7.8, 7.8].forEach(function (z) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 15, 12), matTrim);
        pier.position.set(x, 7.5, z); body.add(pier);
      });
      body.add(createRibArch([x, 15, -7.8], [x, 29.2, 0], [x, 15, 7.8], 0.28, matTrim));
    }

    // Quire Screen (Kings' Screen) at x = +12 with open central archway & 15 gilded niches
    addBox(body, 2.2, 8.4, 5.2, 12, 4.2, -5.2, matTrim);
    addBox(body, 2.2, 8.4, 5.2, 12, 4.2,  5.2, matTrim);
    addBox(body, 2.2, 2.8, 5.4, 12, 7.0, 0, matTrim); // Archway lintel (y=0..5.6 open!)
    for (let n = -6.8; n <= 6.8; n += 0.98) {
      if (Math.abs(n) < 2.2) continue;
      addBox(body, 0.35, 2.2, 0.55, 10.8, 4.8, n, mat.gold);
    }
    // Grand Organ resting atop the Quire Screen
    addBox(body, 3.6, 8.2, 8.4, 12, 12.6, 0, matOak);
    for (let p = -3.4; p <= 3.4; p += 0.68) {
      const pipeH = 6.2 - Math.abs(p) * 0.45;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, pipeH, 8), mat.gold);
      pipe.position.set(10.1, 12.6, p); body.add(pipe);
    }

    // Choir stalls, High Altar, Gilded Rood Cross & St William's Shrine (x = +54)
    addBox(body, 24, 2.8, 1.8, 28, 1.4, -6.2, matOak);
    addBox(body, 24, 2.8, 1.8, 28, 1.4,  6.2, matOak);
    addBox(body, 2.6, 1.3, 6.0, 46, 0.95, 0, mat.crimson);
    addBox(body, 0.28, 4.8, 0.28, 46.2, 4.2, 0, mat.gold);
    addBox(body, 0.28, 0.28, 2.4, 46.2, 5.3, 0, mat.gold);

    // St William's Shrine behind the High Altar
    addBox(body, 6.2, 0.9, 5.4, 54.5, 0.75, 0, matTrim);
    addBox(body, 3.6, 1.7, 2.0, 54.5, 1.9, 0, mat.marble);
    addBox(body, 3.8, 0.28, 2.2, 54.5, 2.85, 0, mat.gold);

    /* Vivid Flickering Sanctuary Candlelight */
    addCandle(52.4, 2.8, -1.4, true, 2.9);
    addCandle(52.4, 2.8,  1.4, false);
    addCandle(56.6, 2.8, -1.4, false);
    addCandle(56.6, 2.8,  1.4, false);
    addCandle(45.8, 2.5, -2.8, true, 2.7);
    addCandle(45.8, 2.5,  2.8, false);
    addCandle(-42, 4.5, 0, true, 2.2);
    addCandle(-16, 4.5, 0, true, 2.1);
    addCandle(26, 4.5, 0, true, 2.2);
    addCandle(chX, 3.6, chZ, true, 2.0);
  }
});
