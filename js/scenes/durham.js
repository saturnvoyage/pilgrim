/* ==========================================================================
   3D SCENE MODULE: Durham Cathedral (Unified on Shared SCENE_HOST Engine)
   - 1:1m Proportional Massing, Zero Cones, Extruded Gable & Outward Lean-To Roofs
   - 66m two-stage Central Tower, 44m Twin Western Towers + 1801 octagonal spirelets
   - Cliff-hanging Galilee Chapel (St Bede's Tomb) & East Chapel of the Nine Altars
     with 9m twelve-petal East Rose Window & corner spirelets
   - Incised Norman Drum Piers (chevron/spiral/lozenge), Neville Screen, High Altar,
     Elevated Feretory of St Cuthbert & volumetric golden East Rose sunbeams
   - South Cloister Garth (45m x 45m), Lavatorium, Dormitory, Refectory, Chapter House
   - River Wear oxbow gorge, Prebends Bridge, Durham Castle keep & stacked
     St Cuthbert & St Bede medallions
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('durham', {
  defaultViewpoint: 'west',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -62, z: 0, yaw: 0, boundsX: [-88, 58], boundsZ: [-72, 78] },
  viewpoints: {
    aerial:   { label: 'Full Aerial',    theta: -0.62, phi: 0.14, radius: 195, target: [-4, 4, 8],   ghost: null },
    west:     { label: 'West Front',     theta: -2.48, phi: 1.16, radius: 118, target: [-38, 16, 4], ghost: null },
    cloister: { label: 'Cloisters',      theta: 1.95,  phi: 1.05, radius: 92,  target: [-26, 8, 34], ghost: null },
    nave:     { label: 'Nave & Vaults',  theta: -2.62, phi: 1.26, radius: 48,  target: [-20, 9, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    feretory: { label: 'St Cuthbert',    theta: -2.55, phi: 1.24, radius: 28,  target: [42, 4, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    galilee:  { label: 'Galilee & Bede', theta: -2.35, phi: 1.22, radius: 34,  target: [-69, 4, 4],  ghost: { shells: ['galileeShell', 'westShell'], roof: false, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Cuthbert',
      name: 'St Cuthbert of Lindisfarne & Durham',
      era: 'c. AD 634 – 687 · Bishop & Hermit of Farne',
      robeColor: '#2d3a4b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M32,36 L34,40 L32,44 L30,40 Z M28,40 L32,38 L36,40 L32,42 Z" fill="#e6b84c"/>',
      bio: 'Shepherd of Lauderdale turned monk of Melrose, Prior and Bishop of Lindisfarne, and solitary on Inner Farne. Known for deep compassion, gentle kinship with sea creatures, and tireless preaching across Northumbria, his incorrupt body was carried from Viking raids until resting permanently at Durham in AD 995.',
      quotes: [
        {
          text: 'Always keep peace and divine charity among yourselves; when necessity requires you to take counsel about your state, see that you are of one mind.',
          source: 'Bede, Life of St Cuthbert, ch. 39'
        },
        {
          text: 'Know and remember that if necessity shall ever compel you out of two evils to choose one, I had much rather that you should dig up my bones from their grave and depart, than consent to the iniquity of schismatics.',
          source: 'Bede, Life of St Cuthbert, ch. 39'
        },
        {
          text: 'Do not fear; no one who trusts in the Lord and serves Him faithfully is ever forsaken by His providence.',
          source: 'Anonymous Life of St Cuthbert'
        }
      ]
    },
    {
      shortName: 'St Bede',
      name: 'The Venerable St Bede',
      era: 'c. AD 672 – 735 · Monk of Wearmouth-Jarrow & Doctor of the Church',
      robeColor: '#23201e',
      headgear: 'tonsure',
      emblemSvg: '<rect x="25" y="38" width="14" height="9" rx="1" fill="#f3e6c8" stroke="#8b2635" stroke-width="1"/><line x1="32" y1="38" x2="32" y2="47" stroke="#8b2635" stroke-width="0.9"/><path d="M40,35 L47,26" stroke="#e8dcc0" stroke-width="1.6" stroke-linecap="round"/>',
      bio: 'Entered Wearmouth monastery at age seven and devoted his entire life to Scripture, liturgy, astronomy, music, and history. Author of the Ecclesiastical History of the English People, his relics were brought to Durham in the eleventh century and rest in the Galilee Chapel beneath the words: “Christ is the Morning Star.”',
      quotes: [
        {
          text: 'Christ is the Morning Star, who when the night of this world is past, brings to His saints the promise of the light of life, and opens everlasting day.',
          source: 'Bede, Commentary on Revelation (inscribed above his tomb in Durham)'
        },
        {
          text: 'I have always taken delight in learning, or teaching, or writing.',
          source: 'Bede, Historia Ecclesiastica Gentis Anglorum, V.24'
        },
        {
          text: 'Glory be to the Father, and to the Son, and to the Holy Spirit — as he named the Holy Spirit, he breathed his last upon the floor of his cell.',
          source: 'Cuthbert of Jarrow, Letter on the Death of Bede (Ascension Eve, 735)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeIncisedPierTexture, makeStainedGlassTexture } = ctx;

    const matStone     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#cbb896', 'rgba(84,68,46,0.28)', 3, 3), roughness: 0.86, metalness: 0.04 });
    const matDarkStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#bfa984', 'rgba(72,56,36,0.32)', 3, 3), roughness: 0.90, metalness: 0.05 });
    const matCliff     = new THREE.MeshStandardMaterial({ color: 0x6f6556, roughness: 0.95 });
    const matGlassWarm = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xe89c31, emissiveIntensity: 0.45, roughness: 0.2 });
    const matRoseGlass = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('rose'), emissive: 0xe89c31, emissiveIntensity: 0.48, roughness: 0.2 });

    /* ---------------- Landscape: River Wear Oxbow Peninsula ---------------- */
    const riverPlane = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), mat.water);
    riverPlane.rotation.x = -Math.PI / 2; riverPlane.position.y = -18; scene.add(riverPlane);

    const plateau = new THREE.Mesh(new THREE.CylinderGeometry(118, 136, 18, 40), matCliff);
    plateau.position.set(5, -9, 10); plateau.receiveShadow = true; scene.add(plateau);

    const lawn = new THREE.Mesh(new THREE.CylinderGeometry(116, 118, 0.6, 40), mat.grass);
    lawn.position.set(5, 0.1, 10); lawn.receiveShadow = true; scene.add(lawn);

    const outerBank = new THREE.Mesh(
      new THREE.RingGeometry(155, 360, 48),
      new THREE.MeshStandardMaterial({ color: 0x3b4f35, roughness: 0.98, side: THREE.DoubleSide })
    );
    outerBank.rotation.x = -Math.PI / 2; outerBank.position.set(5, -6, 10); scene.add(outerBank);

    /* Prebends Bridge hint across the River Wear (SW) */
    const bridgeG = new THREE.Group();
    addBox(bridgeG, 56, 3.2, 6, -126, -10, 56, matDarkStone);
    [-142, -126, -110].forEach(function (bx) { addBox(bridgeG, 4.5, 11, 6.6, bx, -14, 56, matDarkStone); });
    scene.add(bridgeG);

    /* Durham Castle keep silhouette across Palace Green (North) */
    const castleG = new THREE.Group(); castleG.position.set(-14, 0, -96);
    addBox(castleG, 36, 12, 16, 0, 6, 0, matDarkStone);
    const keep = new THREE.Mesh(new THREE.CylinderGeometry(10, 11, 18, 8), matDarkStone);
    keep.position.set(16, 15, -6); castleG.add(keep); scene.add(castleG);

    /* Cliffside woodland clusters (automatically upgraded to painted branch cards by SCENE_HOST) */
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x314a2c, roughness: 0.95 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.95 });
    [[-92,-32],[-96,18],[-86,54],[-72,82],[-34,96],[28,98],[78,74],[98,22],[96,-34],[74,-68],[-78,-62]].forEach(function (tc) {
      const tr = new THREE.Group(); tr.position.set(tc[0], 0, tc[1]);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 5, 6), trunkMat); st.position.y = 2.5;
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2, 0), treeMat); foliage.position.y = 7;
      tr.add(st, foliage); scene.add(tr);
    });

    /* ---------------- DURHAM CATHEDRAL (1:1m Proportional Massing) ---------------- */
    addBox(body, 146, 0.6, 26, -8, 0.3, 0, matDarkStone);
    addBox(body, 18, 0.6, 54, 0, 0.3, 0, matDarkStone);
    addBox(body, 14, 0.6, 42, 54.5, 0.3, 0, matDarkStone);

    /* 1. NAVE & CHOIR WALLS, CLERESTORY & BUTTRESSES */
    addShellBox('northShell', 48, 12, 1.4, -31, 6, -12.25, matStone);
    addShellBox('southShell', 48, 12, 1.4, -31, 6,  12.25, matStone);
    addShellBox('northShell', 48, 11, 1.2, -31, 17.5, -6.4, matStone);
    addShellBox('southShell', 48, 11, 1.2, -31, 17.5,  6.4, matStone);

    addShellBox('northShell', 42, 12, 1.4, 28, 6, -12.25, matStone);
    addShellBox('southShell', 42, 12, 1.4, 28, 6,  12.25, matStone);
    addShellBox('northShell', 42, 11, 1.2, 28, 17.5, -6.4, matStone);
    addShellBox('southShell', 42, 11, 1.2, 28, 17.5,  6.4, matStone);

    for (let x = -50; x <= 46; x += 8) {
      if (Math.abs(x) < 9) continue;
      addShellBox('northShell', 1.4, 12.5, 1.8, x, 6.25, -13.4, matDarkStone);
      addShellBox('southShell', 1.4, 12.5, 1.8, x, 6.25,  13.4, matDarkStone);
      addShellBox('northShell', 2.0, 4.8, 1.4, x, 18.2, -6.5, matGlassWarm);
      addShellBox('southShell', 2.0, 4.8, 1.4, x, 18.2,  6.5, matGlassWarm);
    }

    /* 2. MAIN TRANSEPTS (z = -26..+26) */
    addBox(body, 1.4, 22, 19, -7, 11, -16.5, matStone);
    addBox(body, 1.4, 22, 19,  7, 11, -16.5, matStone);
    addBox(body, 14, 22, 1.6, 0, 11, -26, matStone);
    addBox(body, 6.5, 11, 1.9, 0, 12, -26, matGlassWarm);

    addBox(body, 1.4, 22, 19, -7, 11, 16.5, matStone);
    addBox(body, 1.4, 22, 19,  7, 11, 16.5, matStone);
    addBox(body, 14, 22, 1.6, 0, 11, 26, matStone);
    addBox(body, 6.5, 11, 1.9, 0, 12, 26, matGlassWarm);

    /* 3. CHAPEL OF THE NINE ALTARS (+49..+60) & 9m EAST ROSE WINDOW */
    addBox(body, 1.8, 24, 40, 60, 12, 0, matStone);
    addBox(body, 11, 24, 1.6, 54.5, 12, -20, matStone);
    addBox(body, 11, 24, 1.6, 54.5, 12,  20, matStone);
    [-20, 20].forEach(function (z) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 31, 8), matDarkStone);
      tur.position.set(60.5, 15.5, z); body.add(tur);
      addSpire(body, 60.5, 31, z, 1.75, 6.2, matDarkStone, mat.gold);
    });
    [-12, -6, 6, 12].forEach(function (z) { addBox(body, 2.2, 13, 1.8, 60, 10, z, matGlassWarm); });
    const roseRing = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.45, 12, 24), matDarkStone);
    roseRing.rotation.y = Math.PI / 2; roseRing.position.set(60.3, 16.2, 0); body.add(roseRing);
    const roseDisc = new THREE.Mesh(new THREE.CircleGeometry(4.3, 24), matRoseGlass);
    roseDisc.rotation.y = Math.PI / 2; roseDisc.position.set(60.15, 16.2, 0); body.add(roseDisc);
    const roseDiscIn = new THREE.Mesh(new THREE.CircleGeometry(4.3, 24), matRoseGlass);
    roseDiscIn.rotation.y = -Math.PI / 2; roseDiscIn.position.set(59.05, 16.2, 0); body.add(roseDiscIn);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.35, 8.6, 0.25), matDarkStone);
      spoke.position.set(60.3, 16.2, 0); spoke.rotation.x = (i * Math.PI) / 6; body.add(spoke);
    }

    /* 4. STEPPED TWO-STAGE CENTRAL CROSSING TOWER (66m) */
    addBox(body, 14.4, 25, 14.4, 0, 34.5, 0, matStone);
    addBox(body, 15.6, 1.6, 15.6, 0, 47.5, 0, matDarkStone);
    addBox(body, 11.8, 17, 11.8, 0, 55.5, 0, matStone);
    [-6.0, 6.0].forEach(function (side) {
      [-2.6, 2.6].forEach(function (o) {
        addBox(body, 2.6, 11, 0.5, o, 35, side * 1.21, matGlassWarm);
        addBox(body, 0.5, 11, 2.6, side * 1.21, 35, o, matGlassWarm);
      });
      [-2.2, 2.2].forEach(function (o) {
        addBox(body, 2.2, 9.5, 0.5, o, 55, side, matGlassWarm);
        addBox(body, 0.5, 9.5, 2.2, side, 55, o, matGlassWarm);
      });
    });
    for (let p = -5; p <= 5; p += 2.5) {
      addBox(body, 1.2, 2.2, 0.9, p, 65.1, -5.6, matDarkStone);
      addBox(body, 1.2, 2.2, 0.9, p, 65.1,  5.6, matDarkStone);
      addBox(body, 0.9, 2.2, 1.2, -5.6, 65.1, p, matDarkStone);
      addBox(body, 0.9, 2.2, 1.2,  5.6, 65.1, p, matDarkStone);
    }
    [[-6.2,-6.2],[6.2,-6.2],[-6.2,6.2],[6.2,6.2]].forEach(function (c) {
      addBox(body, 2.2, 44, 2.2, c[0], 44, c[1], matDarkStone);
    });

    /* 5. TWIN WESTERN TOWERS (44m) + 1801 OCTAGONAL CORNER SPIRELETS */
    [-9.2, 9.2].forEach(function (tz) {
      addBox(body, 9.2, 41, 9.2, -57.5, 20.5, tz, matStone);
      [14, 24, 34, 41].forEach(function (sy) { addBox(body, 9.8, 0.8, 9.8, -57.5, sy, tz, matDarkStone); });
      for (let k = -3.6; k <= 3.6; k += 2.4) {
        addBox(body, 1.0, 2.2, 0.8, -57.5 + k, 42.1, tz - 4.3, matDarkStone);
        addBox(body, 1.0, 2.2, 0.8, -57.5 + k, 42.1, tz + 4.3, matDarkStone);
      }
      [[-4.3,-4.3],[4.3,-4.3],[-4.3,4.3],[4.3,4.3]].forEach(function (pc) {
        addBox(body, 1.1, 4.2, 1.1, -57.5 + pc[0], 43.1, tz + pc[1], matDarkStone);
        addSpire(body, -57.5 + pc[0], 45.2, tz + pc[1], 0.78, 5.2, matDarkStone, mat.gold);
      });
    });
    addShellBox('westShell', 2.2, 17, 10, -56.5, 15, 0, matStone);
    addShellBox('westShell', 2.5, 8.5, 5.8, -56.5, 15.5, 0, matGlassWarm);

    /* 6. CLIFF-HANGING GALILEE CHAPEL (Bede's Tomb) */
    addShellBox('galileeShell', 14, 10.5, 22, -69, 5.25, 0, matStone);
    addShellBox('galileeShell', 14.4, 1.0, 22.4, -69, 10.8, 0, mat.lead);
    [-8.5, -2.8, 2.8, 8.5].forEach(function (gz) { addBox(body, 12, 16, 2.4, -71, -8, gz, matDarkStone); });
    addBox(body, 3.2, 1.3, 1.6, -69, 1.0, 4.2, mat.marble);

    /* 7. EXTRUDED DOUBLE-PITCHED GABLE ROOFS & OUTWARD LEAN-TO AISLES */
    const naveRoof = createGableRoof(48, 13.6, 6.2, mat.lead); naveRoof.position.set(-31, 23, 0); roof.add(naveRoof);
    const choirRoof = createGableRoof(42, 13.6, 6.2, mat.lead); choirRoof.position.set(28, 23, 0); roof.add(choirRoof);
    const northTR = createGableRoof(19, 14.2, 6.0, mat.lead); northTR.rotation.y = Math.PI / 2; northTR.position.set(0, 22, -16.5); roof.add(northTR);
    const southTR = createGableRoof(19, 14.2, 6.0, mat.lead); southTR.rotation.y = Math.PI / 2; southTR.position.set(0, 22,  16.5); roof.add(southTR);
    const eastRoof = createGableRoof(40, 11.4, 5.6, mat.lead); eastRoof.rotation.y = Math.PI / 2; eastRoof.position.set(54.5, 24, 0); roof.add(eastRoof);
    [-1, 1].forEach(function (side) {
      const nA = createLeanToRoof(48, 6.0, 3.2, side, mat.lead); nA.position.set(-31, 12, side * 6.4); roof.add(nA);
      const cA = createLeanToRoof(42, 6.0, 3.2, side, mat.lead); cA.position.set(28, 12, side * 6.4); roof.add(cA);
    });

    /* 8. INTERIOR: Incised Norman Drum Piers, Rib Vaults, Neville Screen & St Cuthbert's Feretory */
    const pierMats = ['chevron', 'spiral', 'lozenge'].map(function (pt) {
      return new THREE.MeshStandardMaterial({ map: makeIncisedPierTexture('#c8b28c', '#6f5c41', pt), roughness: 0.85 });
    });
    for (let i = 0; i < 6; i++) {
      const px = -49 + i * 7.8;
      [-6.2, 6.2].forEach(function (pz) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 11.2, 18), pierMats[i % 3]);
        pier.position.set(px, 5.6, pz); pier.castShadow = true; body.add(pier);
        addBox(body, 2.7, 0.9, 2.7, px, 11.4, pz, matDarkStone);
        addBox(body, 2.8, 0.8, 2.8, px, 0.4, pz, matDarkStone);
      });
      body.add(createRibArch([px, 11.8, -6.2], [px, 22.8, 0], [px, 11.8, 6.2], 0.28, matDarkStone));
    }

    addBox(body, 20, 2.4, 1.8, 20, 1.2, -5.2, matDarkStone);
    addBox(body, 20, 2.4, 1.8, 20, 1.2,  5.2, matDarkStone);
    addBox(body, 1.4, 8.8, 11.2, 38, 4.4, 0, matStone); // Neville Screen
    addBox(body, 2.4, 1.3, 5.2, 35.2, 0.95, 0, mat.crimson);
    addBox(body, 0.28, 4.6, 0.28, 35.4, 4.1, 0, mat.gold);
    addBox(body, 0.28, 0.28, 2.4, 35.4, 5.2, 0, mat.gold);

    // Elevated Feretory of St Cuthbert (x = +44.5)
    addBox(body, 8.2, 1.1, 7.6, 44.5, 0.55, 0, matDarkStone);
    addBox(body, 4.2, 1.6, 2.2, 44.5, 1.8, 0, mat.marble);
    addBox(body, 4.4, 0.25, 2.4, 44.5, 2.7, 0, mat.gold);

    // Volumetric golden sunbeams streaming from East Rose Window
    const shaftMat = new THREE.MeshBasicMaterial({
      color: 0xffe49e, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide
    });
    for (let s = 0; s < 3; s++) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 4.8, 34, 14, 1, true), shaftMat);
      beam.position.set(45 - s * 4, 11.5, (s - 1) * 2.2); beam.rotation.z = 1.12; body.add(beam);
    }

    /* 9. SOUTH CLOISTER GARTH (45m x 45m) & MONASTIC RANGES */
    const cx = -28, cz = 37, half = 22.5;
    const garthLawn = new THREE.Mesh(new THREE.PlaneGeometry(35, 35), mat.grass);
    garthLawn.rotation.x = -Math.PI / 2; garthLawn.position.set(cx, 0.35, cz); body.add(garthLawn);
    addBox(body, 45, 4.6, 4.2, cx, 2.3, cz - half + 2.1, matStone);
    addBox(body, 45, 4.6, 4.2, cx, 2.3, cz + half - 2.1, matStone);
    addBox(body, 4.2, 4.6, 45, cx - half + 2.1, 2.3, cz, matStone);
    addBox(body, 4.2, 4.6, 45, cx + half - 2.1, 2.3, cz, matStone);
    addBox(body, 46, 0.7, 4.6, cx, 4.8, cz - half + 2.1, mat.lead);
    addBox(body, 46, 0.7, 4.6, cx, 4.8, cz + half - 2.1, mat.lead);
    addBox(body, 4.6, 0.7, 46, cx - half + 2.1, 4.8, cz, mat.lead);
    addBox(body, 4.6, 0.7, 46, cx + half - 2.1, 4.8, cz, mat.lead);
    const lavBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 1.4, 8), matDarkStone); lavBase.position.set(cx, 0.7, cz);
    const lavWater = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.2, 8), mat.water); lavWater.position.set(cx, 1.38, cz);
    body.add(lavBase, lavWater);

    addBox(body, 11, 13, 46, cx - half - 5.5, 6.5, cz, matDarkStone);
    const dormRoof = createGableRoof(46, 11.4, 4.2, mat.lead); dormRoof.rotation.y = Math.PI / 2; dormRoof.position.set(cx - half - 5.5, 13, cz); body.add(dormRoof);
    addBox(body, 46, 11, 11, cx, 5.5, cz + half + 5.5, matDarkStone);
    const refRoof = createGableRoof(46, 11.4, 3.8, mat.lead); refRoof.position.set(cx, 11, cz + half + 5.5); body.add(refRoof);
    addBox(body, 18, 12, 12, cx + half + 9, 6, cz - 2, matStone);
    const apse = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 12, 16, 1, false, 0, Math.PI), matStone); apse.position.set(cx + half + 18, 6, cz - 2); body.add(apse);
    const chRoof = createGableRoof(18, 12.2, 4.0, mat.lead); chRoof.position.set(cx + half + 9, 12, cz - 2); body.add(chRoof);

    /* 10. SANCTUARY & VIGIL CANDLELIGHT */
    addCandle(42.2, 2.8, -1.6, true, 2.9);
    addCandle(42.2, 2.8,  1.6, false);
    addCandle(46.8, 2.8, -1.6, false);
    addCandle(46.8, 2.8,  1.6, false);
    addCandle(35.0, 2.4, -2.4, true, 2.8);
    addCandle(35.0, 2.4,  2.4, false);
    addCandle(-34, 4.5, 0, true, 2.1);
    addCandle(-14, 4.5, 0, false);
    addCandle(16, 4.5, 0, true, 2.1);
    addCandle(-69, 2.6, 4.2, true, 2.2); // Bede's Tomb
    addCandle(-26, 3.6, 36, true, 2.0);  // Cloister Garth
  }
});
