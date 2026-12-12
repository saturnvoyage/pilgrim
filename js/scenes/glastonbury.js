/* ==========================================================================
   3D SCENE MODULE: Glastonbury Abbey, Somerset (1:1m Ruins + Reconstruction)
   - Standing Romanesque Lady Chapel (Vetusta Ecclesia, 1184) at West end with
     4 corner turrets & Galilee link
   - Iconic 30m East Crossing Piers soaring open to the Somerset sky
   - Intact 14th-century Octagonal Abbot's Kitchen (SW) with 4 corner chimneys
     & octagonal stone lantern (LatheGeometry — zero cones)
   - Choir lawn marking the traditional Grave Site of King Arthur & Guinevere,
     plus Glastonbury Thorn tree & distant Glastonbury Tor with St Michael's Tower
   - "Reconstruct Great Abbey" toggle raising the full medieval 177m abbey walls,
     central tower & extruded lead gable roofs!
   - Non-destructive scene-aware wall transparency + St Dunstan & Blessed
     Richard Whiting medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('glastonbury', {
  defaultViewpoint: 'ruins',
  toggleLabel: 'Reconstruct Great Abbey',
  toggleInitialVisible: false,
  monkSpawn: { x: -72, z: 0, yaw: 0, boundsX: [-86, 82], boundsZ: [-58, 72] },
  viewpoints: {
    aerial:     { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 225, target: [6, 8, 8],     ghost: null },
    ruins:      { label: 'Crossing Piers',      theta: -2.32, phi: 1.15, radius: 98,  target: [8, 13, 2],    ghost: null },
    ladychapel: { label: 'Lady Chapel (1184)',  theta: -2.42, phi: 1.18, radius: 42,  target: [-54, 7, 0],   ghost: { shells: ['ladyShell'], roof: false, opacity: 0.16 } },
    kitchen:    { label: "Abbot's Kitchen",     theta: 2.15,  phi: 1.12, radius: 46,  target: [-46, 8, 44],  ghost: null },
    arthur:     { label: 'Choir & Arthur Site', theta: -2.48, phi: 1.24, radius: 44,  target: [28, 4, 0],    ghost: { shells: ['southShell'], roof: false, opacity: 0.15 } },
    tor:        { label: 'Glastonbury Tor',     theta: -1.12, phi: 1.16, radius: 138, target: [168, 28, -28],ghost: null }
  },
  saints: [
    {
      shortName: 'St Dunstan',
      name: 'St Dunstan, Abbot of Glastonbury',
      era: 'c. AD 909 – 988 · Monastic Reformer & Archbishop of Canterbury',
      robeColor: '#23201e',
      headgear: 'mitre',
      mitreColor: '#692842',
      emblemSvg: '<path d="M27,36 L37,36 C37,42 34,43 32,43 C30,43 27,42 27,36 Z M32,43 L32,47 M29,47 L35,47" fill="#e0b44c" stroke="#241c15" stroke-width="0.9"/>',
      bio: 'Scholar, musician, metalworker, and Abbot of Glastonbury who revived Benedictine monasticism across tenth-century England, expanding the abbey church and building a renowned scriptorium and library.',
      quotes: [
        {
          text: 'Let our hands labour in craft and charity, while our hearts keep vigil in the praises of God.',
          source: 'Regularis Concordia & Glastonbury Benedictine tradition'
        },
        {
          text: 'He restored the ancient wattle sanctuary of the Old Church with stone walls and cloisters of disciplined prayer.',
          source: 'William of Malmesbury, De Antiquitate Glastoniensis Ecclesiae'
        }
      ]
    },
    {
      shortName: 'Abbot Whiting',
      name: 'Blessed Richard Whiting, Last Abbot',
      era: 'c. AD 1461 – 1539 · Martyr of Glastonbury Tor',
      robeColor: '#1f1c1a',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M32,34 L32,46 M28,38 L36,38" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Revered for hospitality, learning, and care for the poor during the Dissolution of the Monasteries. Refusing to surrender Glastonbury Abbey’s sacred vessels and patrimony, the aged abbot was martyred atop Glastonbury Tor in November 1539.',
      quotes: [
        {
          text: 'I cannot surrender to earthly hands what was dedicated in perpetuity to the worship of Almighty God.',
          source: 'Historical witness of Abbot Richard Whiting (1539)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture } = ctx;

    const matStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#d8c7a3', 'rgba(82,68,46,0.28)', 4, 4), roughness: 0.88 });
    const matDark  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#bfa984', 'rgba(68,54,36,0.34)', 3, 3), roughness: 0.92 });
    const matSlate = new THREE.MeshStandardMaterial({ color: 0x525d66, roughness: 0.65, metalness: 0.25 });
    const matThorn = new THREE.MeshStandardMaterial({ color: 0x355430, roughness: 0.94 });

    /* ---------------- Glastonbury Tor & St Michael's Tower on Distant Eastern Hill ---------------- */
    const torG = new THREE.Group();
    torG.position.set(175, 0, -34);
    const tor1 = new THREE.Mesh(new THREE.CylinderGeometry(36, 68, 22, 24), mat.grass); tor1.position.y = 11;
    const tor2 = new THREE.Mesh(new THREE.CylinderGeometry(16, 36, 18, 20), mat.grass); tor2.position.y = 31;
    addBox(torG, 7.5, 17, 7.5, 0, 48, 0, matDark); // St Michael's Tower (flat-topped)
    torG.add(tor1, tor2);
    scene.add(torG);

    /* Glastonbury Holy Thorn tree beside the Lady Chapel */
    const thorn = new THREE.Group(); thorn.position.set(-54, 0, -24);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 3.8, 6), mat.wood); trunk.position.y = 1.9;
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), matThorn); crown.position.y = 5.2;
    thorn.add(trunk, crown); scene.add(thorn);

    /* ---------------- STANDING ABBEY RUINS (Default State) ---------------- */
    // Stone foundation outline of the colossal 177m Great Church
    addBox(body, 140, 0.45, 25, 0, 0.22, 0, matDark);
    addBox(body, 18, 0.45, 52, 0, 0.22, 0, matDark);

    /* 1. STANDING ROMANESQUE LADY CHAPEL (Vetusta Ecclesia, 1184, x = -65..-43) + GALILEE */
    addShellBox('ladyShell', 22, 12.5, 1.3, -54, 6.25, -6.4, matStone);
    addShellBox('ladyShell', 22, 12.5, 1.3, -54, 6.25,  6.4, matStone);
    addShellBox('ladyShell', 1.4, 12.5, 4.2, -65, 6.25, -4.6, matStone);
    addShellBox('ladyShell', 1.4, 12.5, 4.2, -65, 6.25,  4.6, matStone);
    addShellBox('ladyShell', 1.4, 6.8, 5.2, -65, 9.1, 0, matStone); // Open West Portal for Monk
    // 4 Corner Turrets of the Lady Chapel (with 8-sided stone caps via LatheGeometry)
    const turCapPts = [new THREE.Vector2(1.45,0), new THREE.Vector2(0.7,2.0), new THREE.Vector2(0.04,3.4)];
    const turCapG = new THREE.LatheGeometry(turCapPts, 8);
    [[-65.4,-6.8],[-65.4,6.8],[-43,-6.8],[-43,6.8]].forEach(function (tc) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 16, 8), matDark);
      t.position.set(tc[0], 8, tc[1]); body.add(t);
      const cap = new THREE.Mesh(turCapG, matStone); cap.position.set(tc[0], 16, tc[1]); body.add(cap);
    });
    // Galilee link ruins (-43..-32)
    addBox(body, 11, 7.2, 1.2, -37.5, 3.6, -6.2, matStone);
    addBox(body, 11, 7.2, 1.2, -37.5, 3.6,  6.2, matStone);
    // Lady Chapel Altar slab
    addBox(body, 1.8, 1.1, 3.6, -46.5, 0.8, 0, matDark);

    /* 2. ICONIC SOARING EAST CROSSING PIERS (30m High Open to the Sky!) & RUINED TRANSEPTS */
    // Towering twin eastern crossing piers (x = +7.5, z = ±7.2) with ruined springer arches
    [-7.2, 7.2].forEach(function (pz) {
      addBox(body, 3.2, 29, 3.2, 7.5, 14.5, pz, matStone);
      addBox(body, 3.6, 1.0, 3.6, 7.5, 29.2, pz, matDark);
    });
    // Surviving ruined North & South Transept Eastern Chapels
    addBox(body, 9, 17, 1.3, 11, 8.5, -18, matStone);
    addBox(body, 1.3, 18, 11, 15.5, 9, -13, matStone);
    addBox(body, 9, 16, 1.3, 11, 8,  18, matStone);
    addBox(body, 1.3, 16, 11, 15.5, 8,  13, matStone);

    /* 3. RUINED CHOIR WALLS, EDGAR CHAPEL & KING ARTHUR'S GRAVE SITE MARKER */
    addBox(body, 40, 12, 1.3, 28, 6, -11.8, matStone);
    addShellBox('southShell', 40, 9.5, 1.3, 28, 4.75, 11.8, matStone);
    addBox(body, 1.5, 14, 24, 48, 7, 0, matDark); // Ruined East End wall
    // Edgar Chapel foundations (+48..+64)
    addBox(body, 16, 2.2, 1.1, 56, 1.1, -6.2, matDark);
    addBox(body, 16, 2.2, 1.1, 56, 1.1,  6.2, matDark);
    addBox(body, 1.1, 2.2, 13.5, 64, 1.1, 0, matDark);

    // Traditional Grave Site of King Arthur & Queen Guinevere in the Choir Lawn (x = +26)
    addBox(body, 4.6, 0.35, 3.0, 26, 0.55, 0, mat.marble);
    addBox(body, 4.8, 0.16, 3.2, 26, 0.42, 0, mat.gold);

    // Low ruined Nave arcade wall stubs (-32..-8)
    addBox(body, 24, 3.8, 1.2, -20, 1.9, -11.8, matDark);
    addShellBox('southShell', 24, 6.2, 1.2, -20, 3.1, 11.8, matStone);

    /* 4. INTACT 14th-CENTURY OCTAGONAL ABBOT'S KITCHEN (South-West, x = -46, z = +44) */
    const akX = -46, akZ = 44;
    addBox(body, 11.5, 8.2, 11.5, akX, 4.1, akZ, matStone);
    // Four corner chimney stacks rising at the diagonals
    [[-5.4,-5.4],[5.4,-5.4],[-5.4,5.4],[5.4,5.4]].forEach(function (c) {
      addBox(body, 2.1, 12.2, 2.1, akX + c[0], 6.1, akZ + c[1], matDark);
    });
    // Steep octagonal stone vault roof & louvered central lantern (LatheGeometry — zero cones)
    const akRoof = new THREE.Mesh(
      new THREE.LatheGeometry([new THREE.Vector2(6.2,0), new THREE.Vector2(3.6,3.8), new THREE.Vector2(1.9,6.6)], 8),
      matStone
    );
    akRoof.position.set(akX, 8.2, akZ); body.add(akRoof);
    const akLantern = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 3.4, 8), matDark);
    akLantern.position.set(akX, 16.4, akZ); body.add(akLantern);
    const akCap = new THREE.Mesh(
      new THREE.LatheGeometry([new THREE.Vector2(1.9,0), new THREE.Vector2(0.8,1.5), new THREE.Vector2(0.04,2.8)], 8),
      matSlate
    );
    akCap.position.set(akX, 18.1, akZ); body.add(akCap);

    /* 5. RECONSTRUCTION LAYER (Toggled via "Reconstruct Great Abbey" — hidden by default, zero cones) */
    addBox(roof, 24, 21, 1.2, -20, 10.5, -11.8, matStone);
    addBox(roof, 24, 21, 1.2, -20, 10.5,  11.8, matStone);
    addBox(roof, 40, 21, 1.2,  28, 10.5, -11.8, matStone);
    addBox(roof, 40, 21, 1.2,  28, 10.5,  11.8, matStone);
    addBox(roof, 15, 22, 15, 0, 35, 0, matStone); // Reconstructed Central Crossing Tower (46m)
    [[-7.2,-7.2],[7.2,-7.2],[-7.2,7.2],[7.2,7.2]].forEach(function (c) {
      addSpire(roof, c[0], 46, c[1], 1.05, 6.2, matDark, mat.gold);
    });
    addSpire(roof, 0, 46, 0, 4.6, 22.0, matSlate, mat.gold); // Reconstructed medieval crossing spire
    const rNave = createGableRoof(26, 14.2, 6.2, matSlate); rNave.position.set(-20, 21, 0); roof.add(rNave);
    const rChoir = createGableRoof(41, 14.2, 6.2, matSlate); rChoir.position.set(28, 21, 0); roof.add(rChoir);
    const rLady = createGableRoof(22.2, 13.4, 4.2, matSlate); rLady.position.set(-54, 12.5, 0); roof.add(rLady);
    const rTrans = createGableRoof(52, 15.2, 6.0, matSlate); rTrans.rotation.y = Math.PI / 2; rTrans.position.set(0, 21, 0); roof.add(rTrans);

    /* Candlelight Vigil across the Ruins */
    addCandle(-46.5, 1.8, 0, true, 2.7); // Lady Chapel
    addCandle(26, 1.6, 0, true, 2.8);    // Arthur Site / Choir
    addCandle(7.5, 2.4, 0, true, 2.4);   // Crossing
    addCandle(akX, 2.4, akZ, true, 2.0); // Abbot's Kitchen
  }
});
