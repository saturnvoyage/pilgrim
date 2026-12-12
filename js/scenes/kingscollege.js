/* ==========================================================================
   3D SCENE MODULE: King's College Chapel (Perpendicular Benchmark — ARCH_KIT)
   - 12-bay single vessel (88m x 14m, 28.5m parapet) with TRUE PIERCED Tudor-
     arched Perpendicular window bays (4 mullions + 2 transoms per bay!),
     deep splayed jambs, hood-moulds & openwork Tudor battlemented parapet
   - 13 pairs of deep multi-stage stepped weathered buttresses w/ side chantry
     chapels & tall crocketed pinnacles
   - Four 44.5m octagonal corner turrets w/ curved Tudor ogee cupolas
   - 12 sculpted 3D FAN-VAULTED CEILING BAYS (flared conoids + lierne ribs +
     gilded Tudor rose bosses) & sealed East/West stone gables
   - Black-and-white chequered marble Choir floor, carved Oak Organ Screen,
     Rubens's Adoration of the Magi, River Cam, King's Bridge & Gibbs' Building
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('kingscollege', {
  defaultViewpoint: 'backs',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -49, z: 0, yaw: 0, boundsX: [-64, 42], boundsZ: [-30, 50] },
  viewpoints: {
    aerial: { label: 'Full Aerial',   theta: -0.68, phi: 0.16, radius: 165, target: [0, 8, 12],   ghost: null },
    backs:  { label: 'The Backs',     theta: -2.28, phi: 1.15, radius: 108, target: [-28, 18, 8], ghost: null },
    court:  { label: 'Front Court',   theta: 0.62,  phi: 1.12, radius: 96,  target: [8, 15, 22],  ghost: null },
    fan:    { label: 'Fan Vaults',    theta: -2.55, phi: 1.34, radius: 42,  target: [-4, 15, 0],  ghost: { shells: ['westShell', 'southShell'], roof: false, opacity: 0.14 } },
    screen: { label: 'Organ Screen',  theta: -2.52, phi: 1.28, radius: 36,  target: [0, 9, 0],    ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    altar:  { label: 'Rubens Altar',  theta: -2.42, phi: 1.28, radius: 34,  target: [34, 6, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'Henry VI',
      name: 'King Henry VI, Royal Founder',
      era: 'AD 1421 – 1471 · Founder of King’s College, Cambridge',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<circle cx="32" cy="40" r="4.5" fill="#b33224" stroke="#e0b44c" stroke-width="1.2"/><circle cx="32" cy="40" r="2.1" fill="#f7f1e1"/>',
      bio: 'Devout Lancastrian monarch who laid the foundation stone of King’s College Chapel in 1446, specifying a single uncluttered vessel of pure light and stone dedicated to daily choral prayer and scholarship.',
      quotes: [
        { text: 'I will that the said Church be made in large form, clean and substantial, setting apart superfluity of too great curious works of entail and busy moulding.', source: 'Will of King Henry VI (1448)' },
        { text: 'Tax not the royal Saint with vain expense, with ill-matched aims the Architect who planned, albeit labouring for a scanty band of white-robed Scholars only.', source: 'William Wordsworth, Inside of King’s College Chapel' }
      ]
    },
    {
      shortName: 'St Nicholas',
      name: 'St Nicholas of Myra, Co-Patron',
      era: 'c. AD 270 – 343 · Bishop of Myra & Patron of Scholars',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<circle cx="29" cy="41" r="2.2" fill="#e0b44c"/><circle cx="35" cy="41" r="2.2" fill="#e0b44c"/><circle cx="32" cy="36.5" r="2.2" fill="#e0b44c"/>',
      bio: 'Fourth-century Bishop of Myra honoured alongside the Blessed Virgin Mary as patron of King’s College (founded on St Nicholas’s Day, 6 December, Henry VI’s own birthday), remembered for secret charity and care for children and scholars.',
      quotes: [
        { text: 'The giver of every good and perfect gift is from above; let charity be given in secret as unto Christ alone.', source: 'Liturgical tradition of St Nicholas’s Day (6 December)' },
        { text: 'O come, all ye faithful, joyful and triumphant — sung annually from these choir stalls to the ends of the earth.', source: 'Festival of Nine Lessons and Carols, King’s College Chapel' }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, arch, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, makeAshlarTexture, makeStainedGlassTexture, makeChequeredFloorTexture, makeRubensTexture } = ctx;

    const matOolitic = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd0b2', 'rgba(86,70,48,0.24)', 3, 3), roughness: 0.84 });
    const matTrim    = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7b594', 'rgba(72,58,38,0.30)', 3, 3), roughness: 0.88 });
    const matFlemish = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdc9832, emissiveIntensity: 0.44, roughness: 0.2 });
    const matCheq    = new THREE.MeshStandardMaterial({ map: makeChequeredFloorTexture(), roughness: 0.35, metalness: 0.12 });
    const matRubens  = new THREE.MeshStandardMaterial({ map: makeRubensTexture(), roughness: 0.42 });
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x472f1d, roughness: 0.85 });

    /* ---------------- Cambridge Setting: The Backs, River Cam & Front Court ---------------- */
    const camRiver = new THREE.Mesh(new THREE.PlaneGeometry(18, 420), mat.water);
    camRiver.rotation.x = -Math.PI / 2; camRiver.position.set(-112, 0.08, 0); scene.add(camRiver);
    addBox(scene, 24, 2.2, 6.2, -112, 1.1, 24, matTrim); // King's Bridge
    addBox(scene, 24, 1.0, 0.5, -112, 2.7, 21.1, matOolitic);
    addBox(scene, 24, 1.0, 0.5, -112, 2.7, 26.9, matOolitic);

    const pathMat = new THREE.MeshStandardMaterial({ color: 0xd6caa8, roughness: 0.94 });
    const courtPath = new THREE.Mesh(new THREE.PlaneGeometry(86, 62), pathMat);
    courtPath.rotation.x = -Math.PI / 2; courtPath.position.set(4, 0.06, 48); scene.add(courtPath);
    addBox(scene, 14, 16, 66, -42, 8, 56, matOolitic); // Gibbs' Building
    const gRoof = createGableRoof(66.4, 14.4, 3.6, mat.lead); gRoof.rotation.y = Math.PI / 2; gRoof.position.set(-42, 16, 56); scene.add(gRoof);
    addBox(scene, 2.4, 5.2, 68, 54, 2.6, 48, matTrim); // King's Parade Screen Wall & Gatehouse
    addBox(scene, 6.2, 12, 10, 54, 6, 48, matOolitic);

    /* ---------------- 12-BAY PERPENDICULAR GOTHIC CHAPEL (88m x 14m, x = -44..+44) ---------------- */
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(86.4, 13.6), matCheq);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.35, 0); floor.receiveShadow = true; body.add(floor);
    addBox(body, 90, 0.35, 22, 0, 0.175, 0, matTrim);

    const bayLen = 7.33;
    /* 1. TRUE PIERCED 12-BAY PERPENDICULAR NORTH & SOUTH WALLS (Tudor Arches, 4 Mullions, 2 Transoms!) */
    [-1, 1].forEach(function (side) {
      const shName = side < 0 ? 'northShell' : 'southShell';
      const wall = arch.createPiercedBayWall({
        bays: 12, bayLen: bayLen, height: 28.5, depth: 1.5,
        archStyle: 'tudor', sillY: 8.6, winW: 5.1, winH: 17.6, mullions: 4, transoms: 2,
        parapet: 'crenellated', parapetHeight: 1.85, extSign: side,
        matWall: matOolitic, matTrim: matTrim, matGlass: matFlemish
      });
      wall.position.set(0, 0, side * 7.2);
      addShellMesh(shName, wall);

      /* 13 Deep Multi-Stage Stepped Weathered Buttresses + Tall Pinnacles + Side Chantry Chapels */
      for (let i = 0; i <= 12; i++) {
        const bx = -44 + i * bayLen;
        const but = arch.createSteppedButtress({
          height: 28.5, width: 1.45, projection: 4.0, stages: 4,
          pinnacle: true, pinnacleHeight: 6.4,
          matStone: matOolitic, matTrim: matTrim, matGold: mat.gold
        });
        but.position.set(bx, 0, side * 7.8);
        if (side < 0) but.rotation.y = Math.PI;
        addShellMesh(shName, but);

        // Low side chantry chapels tucked cleanly between buttresses (bays 1..10)
        if (i >= 1 && i <= 10) {
          addShellBox(shName, bayLen - 1.5, 7.6, 3.3, bx + bayLen * 0.5, 3.8, side * 9.5, matOolitic);
          addShellBox(shName, bayLen - 1.3, 0.65, 3.6, bx + bayLen * 0.5, 7.9, side * 9.5, mat.lead);
        }
      }
    });

    /* 2. WEST FRONT (Open Portal y=0..6.2 + Colossal 9-Light West Window + Sealed Stone Gable!) */
    addShellBox('westShell', 1.8, 28.5, 3.2, -44, 14.25, -5.6, matOolitic);
    addShellBox('westShell', 1.8, 28.5, 3.2, -44, 14.25,  5.6, matOolitic);
    addShellBox('westShell', 1.8, 22.3, 8.2, -44, 17.35, 0, matOolitic);
    addShellBox('westShell', 2.2, 16.5, 7.4, -44, 17.6, 0, matFlemish);
    const wGab = arch.createGableEndWall({ width: 14.6, ridgeHeight: 3.4, thickness: 1.6, matStone: matOolitic, matTrim: matTrim });
    wGab.position.set(-44, 28.5, 0); addShellMesh('westShell', wGab);

    /* 3. EAST FRONT (Colossal Crucifixion East Window + Sealed Stone Gable!) */
    addBox(body, 1.8, 28.5, 14.8, 44, 14.25, 0, matOolitic);
    addBox(body, 2.2, 18.2, 8.2, 44, 17.2, 0, matFlemish);
    const eGab = arch.createGableEndWall({ width: 14.6, ridgeHeight: 3.4, thickness: 1.6, matStone: matOolitic, matTrim: matTrim });
    eGab.position.set(44, 28.5, 0); body.add(eGab);

    /* 4. FOUR 44.5m OCTAGONAL CORNER TURRETS WITH CURVED TUDOR OGEE CUPOLAS (LatheGeometry) */
    const cupolaPts = [
      new THREE.Vector2(2.35, 0.0), new THREE.Vector2(2.55, 1.2),
      new THREE.Vector2(2.15, 2.8), new THREE.Vector2(1.25, 4.4),
      new THREE.Vector2(0.55, 5.7), new THREE.Vector2(0.18, 6.6), new THREE.Vector2(0.06, 7.2)
    ];
    const cupolaGeo = new THREE.LatheGeometry(cupolaPts, 8);
    [[-44.8, -8.2], [-44.8, 8.2], [44.8, -8.2], [44.8, 8.2]].forEach(function (c) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 36.8, 8), matOolitic);
      tur.position.set(c[0], 18.4, c[1]); tur.castShadow = true; body.add(tur);
      [11, 20, 29, 36.8].forEach(function (sy) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.68, 2.68, 0.72, 8), matTrim);
        ring.position.set(c[0], sy, c[1]); body.add(ring);
      });
      const ogee = new THREE.Mesh(cupolaGeo, matTrim); ogee.position.set(c[0], 37.1, c[1]); body.add(ogee);
      addBox(body, 0.16, 2.4, 0.16, c[0], 45.2, c[1], mat.gold);
      addBox(body, 0.72, 0.42, 0.08, c[0] + 0.35, 45.8, c[1], mat.gold);
    });

    /* 5. LOW-PITCHED LEAD ROOF & 12 TRUE SCULPTED FAN-VAULTED CEILING BAYS (y = 17.5..24.4m) */
    const mainRoof = createGableRoof(88.2, 14.6, 3.4, mat.lead);
    mainRoof.position.set(0, 28.5, 0); roof.add(mainRoof);

    for (let i = 0; i < 12; i++) {
      const bx = -44 + (i + 0.5) * bayLen;
      const fanBay = arch.createVaultBay({
        bayLen: bayLen, spanZ: 13.8, springY: 16.8, apexY: 24.4, style: 'fan',
        matWeb: matOolitic, matRib: matTrim, matBoss: mat.gold
      });
      fanBay.position.set(bx, 0, 0);
      roof.add(fanBay);
    }

    /* 6. INTERIOR: Carved Oak Organ Screen (x = -2), Grand Organ, Choir Stalls & Rubens Altarpiece */
    addBox(body, 3.2, 7.6, 4.6, -2, 3.8, -4.6, matOak);
    addBox(body, 3.2, 7.6, 4.6, -2, 3.8,  4.6, matOak);
    addBox(body, 3.2, 2.4, 4.8, -2, 6.4, 0, matOak);
    addBox(body, 2.6, 8.2, 5.8, -2, 11.4, 0, matOak);
    for (let pz = -2.2; pz <= 2.2; pz += 0.55) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 5.8 - Math.abs(pz) * 0.7, 8), mat.gold);
      pipe.position.set(-3.4, 11.6, pz); body.add(pipe);
      const pipeE = pipe.clone(); pipeE.position.x = -0.6; body.add(pipeE);
    }

    addBox(body, 30, 3.2, 1.8, 15, 1.6, -5.6, matOak);
    addBox(body, 30, 3.2, 1.8, 15, 1.6,  5.6, matOak);
    for (let cx = 2; cx <= 28; cx += 6.5) {
      addCandle(cx, 3.6, -4.9, cx === 15, 2.2);
      addCandle(cx, 3.6,  4.9, false);
    }

    addBox(body, 2.4, 1.25, 5.2, 38.5, 0.95, 0, mat.crimson);
    addBox(body, 0.24, 3.4, 0.24, 38.8, 3.2, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.5, 38.8, 4.0, 0, mat.gold);
    addBox(body, 0.7, 6.4, 4.8, 42.2, 4.8, 0, matOak);
    const rubensMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 5.2), matRubens);
    rubensMesh.rotation.y = -Math.PI / 2; rubensMesh.position.set(41.8, 4.8, 0); body.add(rubensMesh);

    addCandle(38.2, 2.4, -2.3, true, 3.0); addCandle(38.2, 2.4, 2.3, false);
    addCandle(-22, 4.2, 0, true, 2.0);
  }
});
