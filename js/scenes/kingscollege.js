/* ==========================================================================
   3D SCENE MODULE: King's College Chapel, Cambridge (1:1m Perpendicular Gothic)
   - 12-bay single vessel (88m x 14m, 28.5m parapet) in warm oolitic limestone
   - 13 pairs of deep stepped buttresses, side chantry chapels, tall pinnacles
   - Four 44.5m octagonal corner turrets with curved Tudor ogee cupolas (LatheGeometry)
   - 12 bays of flared stone fan-vault conoids + gilded Tudor rose bosses
   - 26 Renaissance Flemish stained-glass windows + Rubens's Adoration of the Magi
   - Black-and-white chequered marble Choir floor, carved Oak Rood/Organ Screen
   - The Backs, River Cam, King's Bridge, Front Court & Gibbs' Building
   - Stacked King Henry VI & St Nicholas medallions + Walk as Monk (M)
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
        {
          text: 'I will that the said Church be made in large form, clean and substantial, setting apart superfluity of too great curious works of entail and busy moulding.',
          source: 'Will of King Henry VI (1448)'
        },
        {
          text: 'Tax not the royal Saint with vain expense, with ill-matched aims the Architect who planned, albeit labouring for a scanty band of white-robed Scholars only.',
          source: 'William Wordsworth, Inside of King’s College Chapel'
        }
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
        {
          text: 'The giver of every good and perfect gift is from above; let charity be given in secret as unto Christ alone.',
          source: 'Liturgical tradition of St Nicholas’s Day (6 December)'
        },
        {
          text: 'O come, all ye faithful, joyful and triumphant — sung annually from these choir stalls to the ends of the earth.',
          source: 'Festival of Nine Lessons and Carols, King’s College Chapel'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, makeAshlarTexture, makeStainedGlassTexture, makeChequeredFloorTexture, makeRubensTexture } = ctx;

    const matOolitic = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd0b2', 'rgba(86,70,48,0.24)', 3, 3), roughness: 0.84 });
    const matTrim    = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7b594', 'rgba(72,58,38,0.30)', 3, 3), roughness: 0.88 });
    const matFlemish = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdc9832, emissiveIntensity: 0.44, roughness: 0.2 });
    const matCheq    = new THREE.MeshStandardMaterial({ map: makeChequeredFloorTexture(), roughness: 0.35, metalness: 0.12 });
    const matRubens  = new THREE.MeshStandardMaterial({ map: makeRubensTexture(), roughness: 0.42 });
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x472f1d, roughness: 0.85 });

    /* ---------------- Cambridge Setting: The Backs, River Cam & Front Court ---------------- */
    // River Cam meandering north-south west of the Chapel (x = -112)
    const camRiver = new THREE.Mesh(new THREE.PlaneGeometry(24, 520), mat.water);
    camRiver.rotation.x = -Math.PI / 2;
    camRiver.position.set(-112, 0.08, 0);
    scene.add(camRiver);

    // King's Bridge over the River Cam
    const bridge = new THREE.Group();
    bridge.position.set(-112, 0, 32);
    addBox(bridge, 28, 1.4, 5.2, 0, 1.5, 0, matTrim);
    addBox(bridge, 28, 1.1, 0.45, 0, 2.7, -2.4, matOolitic);
    addBox(bridge, 28, 1.1, 0.45, 0, 2.7,  2.4, matOolitic);
    scene.add(bridge);

    // King's College Front Court gravel paths & Gibbs' Building (west of Front Court)
    const frontLawn = new THREE.Mesh(new THREE.PlaneGeometry(92, 68), mat.grass);
    frontLawn.rotation.x = -Math.PI / 2; frontLawn.position.set(0, 0.05, 52); scene.add(frontLawn);
    addBox(scene, 14, 15, 62, -52, 7.5, 58, matOolitic); // Gibbs' Building
    const gibbsRoof = createGableRoof(62, 14.5, 3.6, mat.lead);
    gibbsRoof.rotation.y = Math.PI / 2; gibbsRoof.position.set(-52, 15, 58); scene.add(gibbsRoof);

    // King's Parade Screen Wall & Gatehouse to the east (x = +54)
    addBox(scene, 2.2, 6.2, 68, 54, 3.1, 52, matTrim);
    addBox(scene, 6.5, 11.5, 10, 54, 5.75, 52, matOolitic);

    /* ---------------- 12-BAY PERPENDICULAR GOTHIC CHAPEL (88m x 14m, x = -44..+44) ---------------- */
    // Chequered black-and-white marble interior floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(88, 0.5, 14.2), matCheq);
    floor.position.set(0, 0.25, 0); floor.receiveShadow = true; body.add(floor);

    /* 13 Pairs of Deep Stepped Buttresses, Low Side Chantry Chapels, Tall Crocketed Pinnacles & 24 Side Windows */
    const bayStep = 88 / 12;
    for (let i = 0; i <= 12; i++) {
      const bx = -44 + i * bayStep;
      [-7.2, 7.2].forEach(function (z) {
        const s = z > 0 ? 1 : -1;
        const sh = z > 0 ? 'southShell' : 'northShell';
        addShellBox(sh, 1.6, 12, 4.2, bx, 6, z + s * 1.9, matOolitic);
        addShellBox(sh, 1.35, 16.5, 2.4, bx, 20.25, z + s * 1.0, matOolitic);
        addShellBox(sh, 1.15, 6.4, 1.15, bx, 31.7, z + s * 0.6, matTrim);
      });

      if (i < 12) {
        const wx = bx + bayStep / 2;
        [-7.15, 7.15].forEach(function (z) {
          const s = z > 0 ? 1 : -1;
          const sh = z > 0 ? 'southShell' : 'northShell';
          addShellBox(sh, bayStep - 1.4, 5.8, 0.9, wx, 2.9, z, matOolitic);
          addShellBox(sh, bayStep - 1.6, 18.8, 0.45, wx, 15.2, z, matFlemish);
          addShellBox(sh, bayStep, 3.8, 0.9, wx, 26.6, z, matTrim);
          if (i >= 1 && i <= 10) {
            addShellBox(sh, bayStep - 1.5, 6.2, 3.4, wx, 3.1, z + s * 2.1, matOolitic);
            addShellBox(sh, bayStep - 1.5, 0.5, 3.6, wx, 6.3, z + s * 2.1, mat.lead);
          }
        });
      }
    }

    /* West Front tagged westShell so Fan Vaults & Organ Screen views look cleanly inside */
    addShellBox('westShell', 1.4, 28.5, 4.4, -44, 14.25, -5.0, matOolitic);
    addShellBox('westShell', 1.4, 28.5, 4.4, -44, 14.25,  5.0, matOolitic);
    addShellBox('westShell', 1.4, 22.5, 5.8, -44, 17.25, 0, matOolitic);
    addShellBox('westShell', 1.6, 17.5, 10.6, -44, 17.2, 0, matFlemish);

    /* East Front & Great East Window (Crucifixion) */
    addBox(body, 1.5, 28.5, 14.4, 44, 14.25, 0, matOolitic);
    addBox(body, 1.8, 19.2, 11.2, 44, 17.4, 0, matFlemish);

    /* FOUR 44.5m OCTAGONAL CORNER TURRETS WITH CURVED TUDOR OGEE CUPOLAS (LatheGeometry — Zero Cones) */
    const ogeePts = [
      new THREE.Vector2(2.3, 0.0),
      new THREE.Vector2(2.45, 1.0),
      new THREE.Vector2(1.9, 2.5),
      new THREE.Vector2(0.85, 4.0),
      new THREE.Vector2(0.35, 5.2),
      new THREE.Vector2(0.02, 5.8)
    ];
    const ogeeGeom = new THREE.LatheGeometry(ogeePts, 12);

    [[-44.5, -7.8], [-44.5, 7.8], [44.5, -7.8], [44.5, 7.8]].forEach(function (tc) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.4, 38.5, 8), matOolitic);
      shaft.position.set(tc[0], 19.25, tc[1]); shaft.castShadow = true; body.add(shaft);
      [14, 28, 38.5].forEach(function (ry) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.7, 8), matTrim);
        ring.position.set(tc[0], ry, tc[1]); body.add(ring);
      });
      const cupola = new THREE.Mesh(ogeeGeom, mat.lead);
      cupola.position.set(tc[0], 38.7, tc[1]); body.add(cupola);
      // Gilded Tudor vane finial
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), mat.gold);
      finial.position.set(tc[0], 45.2, tc[1]); body.add(finial);
    });

    /* LOW-PITCHED LEAD GABLE ROOF & 12 BAYS OF FLARED STONE FAN-VAULT CONOIDS (Toggled by Roof Cutaway) */
    const outerRoof = createGableRoof(88.2, 14.8, 3.6, mat.lead);
    outerRoof.position.set(0, 28.2, 0);
    roof.add(outerRoof);

    const fanPts = [
      new THREE.Vector2(0.35, 0.0),
      new THREE.Vector2(0.95, 2.0),
      new THREE.Vector2(2.35, 4.4),
      new THREE.Vector2(4.4, 6.2),
      new THREE.Vector2(6.8, 7.1)
    ];
    const fanGeom = new THREE.LatheGeometry(fanPts, 12, 0, Math.PI);
    for (let i = 0; i < 12; i++) {
      const fx = -44 + (i + 0.5) * bayStep;
      [-7.0, 7.0].forEach(function (fz) {
        const conoid = new THREE.Mesh(fanGeom, matOolitic);
        conoid.position.set(fx, 18.8, fz);
        conoid.rotation.y = fz > 0 ? Math.PI : 0;
        roof.add(conoid);
      });
      // Gilded Tudor Rose Keystone Boss at center of each fan-vault bay
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.35, 10), mat.gold);
      boss.position.set(fx, 25.8, 0);
      roof.add(boss);
    }

    /* INTERIOR: Carved Oak Rood / Organ Screen (x = -2), Grand Organ, Choir Stalls & Rubens Altarpiece */
    // Rood Screen with open central doorway for Monk Mode
    addBox(body, 2.8, 7.4, 4.8, -2, 3.7, -4.6, matOak);
    addBox(body, 2.8, 7.4, 4.8, -2, 3.7,  4.6, matOak);
    addBox(body, 2.8, 2.2, 4.6, -2, 6.3, 0, matOak); // y=0..5.2 open archway
    // Grand Organ Case with gilded pipes facing both Ante-Chapel & Choir
    addBox(body, 3.2, 7.8, 7.2, -2, 11.4, 0, matOak);
    for (let p = -3.0; p <= 3.0; p += 0.6) {
      const h = 5.8 - Math.abs(p) * 0.4;
      const pipeW = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, h, 8), mat.gold);
      pipeW.position.set(-3.7, 11.4, p); body.add(pipeW);
      const pipeE = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, h, 8), mat.gold);
      pipeE.position.set(-0.3, 11.4, p); body.add(pipeE);
    }

    // Carved Oak Choir Stalls lined with flickering beeswax tapers
    addBox(body, 28, 3.2, 1.8, 16, 1.6, -5.6, matOak);
    addBox(body, 28, 3.2, 1.8, 16, 1.6,  5.6, matOak);
    for (let cx = 5; cx <= 27; cx += 5.5) {
      addCandle(cx, 3.5, -4.6, cx === 16, 2.0, 0.65);
      addCandle(cx, 3.5,  4.6, cx === 16, 2.0, 0.65);
    }

    // High Altar, Gilded Cross & Peter Paul Rubens's Adoration of the Magi (1634)
    addBox(body, 2.4, 1.3, 5.2, 39.5, 0.95, 0, mat.crimson);
    addBox(body, 0.22, 2.8, 0.22, 40.0, 3.0, 0, mat.gold);
    addBox(body, 0.22, 0.22, 1.4, 40.0, 3.7, 0, mat.gold);
    const reredos = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.4, 4.4), matOak);
    reredos.position.set(42.4, 4.6, 0); body.add(reredos);
    const rubens = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.8), matRubens);
    rubens.rotation.y = -Math.PI / 2;
    rubens.position.set(42.06, 4.6, 0); body.add(rubens);

    addCandle(39.4, 2.3, -2.3, true, 2.8);
    addCandle(39.4, 2.3,  2.3, false);
    addCandle(-22, 4.0, 0, true, 2.1);
  }
});
