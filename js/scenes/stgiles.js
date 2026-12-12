/* ==========================================================================
   3D SCENE MODULE: St Giles' Cathedral, Edinburgh — High Kirk of Scotland
   - Standing on the cobbled Royal Mile in dark grey-ochre Scottish sandstone
   - Iconic 50m Central Tower crowned by the 1495 IMPERIAL CROWN STEEPLE:
     8 flying curved stone ribs (TubeGeometry) springing from crocketed
     pinnacles to suspend an open octagonal lantern & spirelet in mid-air!
   - Compact 63m x 40m Scottish burgh kirk plan with South Preston Aisle,
     North Albany Aisle, ornate SE Thistle Chapel (Order of the Thistle),
     John Knox memorial & glowing Scottish stained glass
   - Non-destructive scene-aware wall transparency + St Giles & St Margaret
     of Scotland medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('stgiles', {
  defaultViewpoint: 'crown',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -42, z: 0, yaw: 0, boundsX: [-52, 48], boundsZ: [-38, 38] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 145, target: [0, 12, 0],   ghost: null },
    crown:   { label: 'Crown Steeple',       theta: -2.28, phi: 1.12, radius: 88,  target: [0, 22, 2],   ghost: null },
    royal:   { label: 'Royal Mile North',    theta: -0.68, phi: 1.14, radius: 76,  target: [-6, 16, -12],ghost: null },
    nave:    { label: 'Nave & Sanctuary',    theta: -2.56, phi: 1.26, radius: 42,  target: [0, 8, 0],    ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    thistle: { label: 'Thistle Chapel',      theta: 0.85,  phi: 1.24, radius: 26,  target: [26, 4.5, 13],ghost: { shells: ['thistleShell'], roof: true, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Giles',
      name: 'St Giles (Ægidius), Patron of Edinburgh',
      era: 'c. AD 650 – 710 · Hermit Abbot & Protector of the Marginalised',
      robeColor: '#385e47',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,45 L38,35 M35,35 L38,35 L38,38" fill="none" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Seventh-century hermit abbot of Provence who shielded a hunted hind from royal archers with his own hand. Honoured across medieval Europe as patron of the poor and disabled, his kirk on Edinburgh’s High Street became the spiritual heart of Scotland’s capital.',
      quotes: [
        {
          text: 'Compassion shields the weak even at the cost of a wound to oneself.',
          source: 'Vita Sancti Ægidii (Medieval Legend of St Giles)'
        }
      ]
    },
    {
      shortName: 'St Margaret',
      name: 'St Margaret, Queen of Scotland',
      era: 'c. AD 1045 – 1093 · Patroness of Scotland',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<path d="M32,35 L32,46 M27,40 L37,40" stroke="#e0b44c" stroke-width="1.9"/>',
      bio: 'Anglo-Saxon princess and Queen of Malcolm III who renewed Scottish monastic life, founded Dunfermline Abbey, cared personally for orphans and pilgrims, and left her Gospel book and Black Rood as enduring symbols of Scottish faith.',
      quotes: [
        {
          text: 'She fed the hungry with her own hands before breaking her own fast.',
          source: 'Turgot of Durham, Life of St Margaret of Scotland'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matEdin  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#867e70', 'rgba(36,32,26,0.34)', 4, 4), roughness: 0.90 });
    const matTrim  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#6e675b', 'rgba(28,24,20,0.38)', 3, 3), roughness: 0.92 });
    const matCobble = new THREE.MeshStandardMaterial({ color: 0x565450, roughness: 0.94 });
    const matOak   = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.85 });
    const matThistleGreen = new THREE.MeshStandardMaterial({ color: 0x1f4b34, roughness: 0.65 });
    const matGlass = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdc9a36, emissiveIntensity: 0.46, roughness: 0.2 });

    /* Cobblestone Royal Mile Plaza surrounding St Giles */
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), matCobble);
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.08, 0); scene.add(plaza);
    addBox(body, 66, 0.5, 28, 0, 0.25, 0, matTrim);

    /* 1. 50m CENTRAL TOWER & ICONIC 1495 SCOTTISH IMPERIAL CROWN STEEPLE (TubeGeometry Flying Arches!) */
    addBox(body, 12.2, 16, 12.2, 0, 26, 0, matEdin);
    addBox(body, 13.0, 1.0, 13.0, 0, 34.2, 0, matTrim);
    // Eight pinnacles around tower top (4 corners + 4 mid-faces) springing 8 FLYING STONE CROWN RIBS!
    const crownNodes = [
      [-6.0,-6.0],[6.0,-6.0],[-6.0,6.0],[6.0,6.0],
      [0,-6.2],[0,6.2],[-6.2,0],[6.2,0]
    ];
    crownNodes.forEach(function (pt) {
      addBox(body, 1.0, 5.2, 1.0, pt[0], 36.8, pt[1], matTrim);
      // Curved Gothic flying crown arch soaring inward to the floating central lantern at y = 45.5m!
      body.add(createRibArch([pt[0], 35.0, pt[1]], [pt[0] * 0.45, 45.2, pt[1] * 0.45], [0, 45.2, 0], 0.34, matEdin));
    });
    // Suspended Openwork Octagonal Crown Lantern & Slender Spirelet (y = 44.5..51.5m)
    const crownLantern = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 3.6, 8), matTrim);
    crownLantern.position.set(0, 46.2, 0); body.add(crownLantern);
    const crownSpire = new THREE.Mesh(
      new THREE.LatheGeometry([new THREE.Vector2(1.55,0), new THREE.Vector2(0.65,2.4), new THREE.Vector2(0.04,4.8)], 8),
      matEdin
    );
    crownSpire.position.set(0, 48.0, 0); body.add(crownSpire);
    addBox(body, 0.14, 1.8, 0.14, 0, 53.6, 0, mat.gold);
    addBox(body, 0.14, 0.14, 0.85, 0, 54.0, 0, mat.gold);

    /* 2. COMPACT CRUCIFORM BURGH KIRK (x = -31..+31, z = -19..+19) */
    addShellBox('northShell', 62, 11.5, 1.3, 0, 5.75, -13.2, matEdin);
    addShellBox('southShell', 62, 11.5, 1.3, 0, 5.75,  13.2, matEdin);
    addShellBox('northShell', 62, 6.8, 1.1, 0, 14.9, -5.8, matEdin);
    addShellBox('southShell', 62, 6.8, 1.1, 0, 14.9,  5.8, matEdin);

    // West Front (-31, open portal for Monk!) & East Front (+31, Great East Window)
    addShellBox('westShell', 1.4, 18.2, 10.6, -31, 9.1, -8.0, matEdin);
    addShellBox('westShell', 1.4, 18.2, 10.6, -31, 9.1,  8.0, matEdin);
    addShellBox('westShell', 1.4, 12.6, 5.4, -31, 11.9, 0, matEdin);
    addShellBox('westShell', 1.7, 8.4, 5.6, -31, 12.2, 0, matGlass);

    addBox(body, 1.5, 18.2, 26.8, 31, 9.1, 0, matEdin);
    addBox(body, 1.9, 11.2, 6.8, 31, 9.8, 0, matGlass);

    for (let x = -24; x <= 24; x += 6.8) {
      if (Math.abs(x) < 7) continue;
      addShellBox('northShell', 2.8, 6.4, 1.5, x, 6.2, -13.2, matGlass);
      addShellBox('southShell', 2.8, 6.4, 1.5, x, 6.2,  13.2, matGlass);
    }

    // Transepts (z = -19..+19)
    addBox(body, 12.5, 18, 1.4, 0, 9, -19, matEdin);
    addBox(body, 12.5, 18, 1.4, 0, 9,  19, matEdin);
    addBox(body, 1.3, 18, 6.2, -6.2, 9, -16, matEdin);
    addBox(body, 1.3, 18, 6.2,  6.2, 9, -16, matEdin);
    addBox(body, 1.3, 18, 6.2, -6.2, 9,  16, matEdin);
    addBox(body, 1.3, 18, 6.2,  6.2, 9,  16, matEdin);

    /* 3. ORNATE THISTLE CHAPEL (SE Corner, 1911, x = +20..+32, z = +10..+18) */
    addShellBox('thistleShell', 12, 10.5, 1.1, 26, 5.25, 17.5, matEdin);
    addShellBox('thistleShell', 1.1, 10.5, 8.2, 32, 5.25, 13.5, matEdin);
    addShellBox('thistleShell', 1.1, 10.5, 8.2, 20, 5.25, 13.5, matEdin);
    addShellBox('thistleShell', 2.2, 6.2, 1.3, 26, 6.0, 17.5, matGlass);
    // Knights of the Thistle green-and-gold oak stalls inside the Thistle Chapel
    addBox(body, 9.2, 3.2, 1.2, 26, 1.8, 11.4, matOak);
    addBox(body, 9.2, 3.2, 1.2, 26, 1.8, 15.8, matOak);
    addBox(body, 1.6, 1.1, 3.2, 30.2, 0.85, 13.6, matThistleGreen);
    addBox(body, 0.2, 2.2, 0.2, 30.4, 2.5, 13.6, mat.gold);

    /* 4. EXTRUDED GABLE ROOFS & INTERIOR (Vaulted Piers, Sanctuary & Holy Table) */
    const mainRoof = createGableRoof(62.4, 12.2, 4.6, mat.lead); mainRoof.position.set(0, 18.2, 0); roof.add(mainRoof);
    const tRoof = createGableRoof(38.4, 13.0, 4.4, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 18, 0); roof.add(tRoof);
    const thRoof = createGableRoof(12.4, 8.4, 3.2, mat.lead); thRoof.position.set(26, 10.5, 13.5); roof.add(thRoof);
    [-1, 1].forEach(function (s) {
      const a = createLeanToRoof(62, 7.4, 2.8, s, mat.lead); a.position.set(0, 11.5, s * 5.8); roof.add(a);
    });

    for (let x = -25; x <= 25; x += 7.0) {
      if (Math.abs(x) < 6) continue;
      [-5.6, 5.6].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 11.5, 8), matTrim);
        p.position.set(x, 5.75, z); body.add(p);
      });
      body.add(createRibArch([x, 11.5, -5.6], [x, 17.8, 0], [x, 11.5, 5.6], 0.24, matTrim));
    }
    // Central Communion Table beneath the Crossing + East Sanctuary
    addBox(body, 2.6, 1.15, 3.6, 2, 0.85, 0, mat.crimson);
    addBox(body, 0.22, 3.2, 0.22, 2.2, 3.0, 0, mat.gold);
    addBox(body, 0.22, 0.22, 1.5, 2.2, 3.8, 0, mat.gold);

    addCandle(2.0, 2.0, -1.6, true, 2.8);
    addCandle(2.0, 2.0,  1.6, false);
    addCandle(29.8, 2.0, 13.6, true, 2.5); // Thistle Chapel
    addCandle(-18, 3.8, 0, true, 2.0);
  }
});
