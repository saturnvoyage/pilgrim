/* ==========================================================================
   3D SCENE MODULE: Westminster Abbey (Rayonnant Gothic Benchmark — ARCH_KIT)
   - ~156m total E-W length (West Towers through Henry VII Lady Chapel), zero cones
   - True Pierced French Rayonnant Nave (-66..-9) & Presbytery (+9..+34) bays
     with 31m soaring height, DOUBLE-TIER FLYING BUTTRESSES, weighted pinnacles,
     pierced interior Purbeck arcades + triforia & full tierceron stone vaults
   - Articulated 68.5m Hawksmoor Twin Western Towers (louvred belfries, corner
     buttresses & slender corner pinnacles) + authentic low flat Crossing Lantern
   - Sealed stone gables on North Transept (Solomon's Porch + 3D stone-spoked
     Rose Window) & South Transept (Poets' Corner + Rose Window)
   - Procedural 1268 Cosmati Pavement, Coronation Chair, Unknown Warrior Tomb,
     St Edward's Cosmati Shrine in polygonal Chevet Apse, Henry VII Lady Chapel
     with pendant fan vaults & 14 Tudor ogee turrets, South Great Cloister,
     Octagonal Chapter House & St Margaret's Church
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('westminster', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -84, z: 0, yaw: 0, boundsX: [-96, 86], boundsZ: [-56, 72] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 225, target: [4, 10, 8],    ghost: null },
    west:      { label: 'West Towers',         theta: -2.42, phi: 1.15, radius: 148, target: [-48, 24, 4],  ghost: null },
    cloister:  { label: 'Cloister & Chapter',  theta: 2.12,  phi: 1.06, radius: 108, target: [-18, 10, 38], ghost: null },
    nave:      { label: 'Nave & Quire',        theta: -2.58, phi: 1.25, radius: 58,  target: [-32, 12, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    cosmati:   { label: 'Cosmati & Altar',     theta: -2.48, phi: 1.22, radius: 36,  target: [22, 6, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    confessor: { label: "St Edward's Shrine",  theta: -2.42, phi: 1.22, radius: 28,  target: [39, 5, 0],    ghost: { shells: ['southShell', 'apseShell'], roof: true, opacity: 0.14 } },
    henry7:    { label: 'Henry VII Chapel',    theta: 0.72,  phi: 1.18, radius: 44,  target: [66, 9, 0],    ghost: { shells: ['ladyShell'], roof: false, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Edward',
      name: 'St Edward the Confessor, King of England',
      era: 'c. AD 1003 – 1066 · Royal Founder & Confessor',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<circle cx="32" cy="41.5" r="4.2" fill="none" stroke="#e0b44c" stroke-width="1.7"/><polygon points="32,33.5 34.4,37.2 29.6,37.2" fill="#b33224"/>',
      bio: 'Anglo-Saxon king who rebuilt St Peter’s Abbey at Westminster in stone, consecrating it on Holy Innocents’ Day 1065 days before his death. Canonised in 1161 and translated by King Henry III into the Cosmati-inlaid shrine behind the High Altar, Westminster Abbey remains the only major medieval shrine in England still housing its saint’s relics.',
      quotes: [
        { text: 'Weep not; I shall not die, but by God’s grace I go to live in the land of the living.', source: 'Vita Ædwardi Regis (Deathbed of St Edward, January 1066)' },
        { text: 'He gave his royal ring in secret to a beggar who asked alms in the name of St John the Evangelist — an emblem remembered on every medieval seal of Westminster.', source: 'Aelred of Rievaulx, Life of St Edward the Confessor' },
        { text: 'Domine, dirige nos — Lord, guide us in justice and mercy.', source: 'Westminster Abbey Royal & Liturgical Tradition' }
      ]
    },
    {
      shortName: 'St Peter',
      name: 'St Peter the Apostle, Patron of the Abbey',
      era: '1st Century · Prince of the Apostles (Collegiate Church of St Peter)',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,45 L38,35 M38,45 L26,35" stroke="#e0b44c" stroke-width="1.9" stroke-linecap="round"/><circle cx="27" cy="44" r="2.2" fill="none" stroke="#e0b44c" stroke-width="1.2"/><circle cx="37" cy="44" r="2.2" fill="none" stroke="#e0b44c" stroke-width="1.2"/>',
      bio: 'According to venerable medieval legend, St Peter himself crossed the Thames in a fisherman’s boat to consecrate the first church on Thorney Island. Known formally as the Collegiate Church of St Peter at Westminster, the Abbey’s arms still bear his crossed golden keys alongside St Edward’s martlets.',
      quotes: [
        { text: 'Thou art the Christ, the Son of the living God.', source: 'Gospel of St Matthew 16:16' },
        { text: 'Come unto Him as unto a living stone, rejected indeed of men, but chosen of God, and precious; ye also, as lively stones, are built up a spiritual house.', source: '1 Peter 2:4–5' }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, arch, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Cosmati Pavement (1268) — opus sectile quincunx mosaic */
    function makeCosmatiTexture() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#332f2c'; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#d9ae4e'; g.lineWidth = 8; g.strokeRect(10, 10, 236, 236);
      g.strokeStyle = '#7c2432'; g.lineWidth = 4; g.strokeRect(20, 20, 216, 216);
      g.save(); g.translate(128, 128); g.rotate(Math.PI / 4);
      g.fillStyle = '#2d513e'; g.fillRect(-74, -74, 148, 148);
      g.strokeStyle = '#e2ba5c'; g.lineWidth = 6; g.strokeRect(-74, -74, 148, 148);
      g.restore();
      [[56,56],[200,56],[56,200],[200,200]].forEach(function (pt) {
        g.beginPath(); g.arc(pt[0], pt[1], 24, 0, Math.PI * 2); g.fillStyle = '#7c2432'; g.fill();
        g.strokeStyle = '#e5be60'; g.lineWidth = 4; g.stroke();
      });
      g.beginPath(); g.arc(128, 128, 36, 0, Math.PI * 2); g.fillStyle = '#8b2635'; g.fill();
      g.strokeStyle = '#f0cc6c'; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.arc(128, 128, 18, 0, Math.PI * 2); g.fillStyle = '#244b3c'; g.fill();
      return new THREE.CanvasTexture(c);
    }

    const matStone   = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd7c5', 'rgba(84,74,58,0.24)', 4, 4), roughness: 0.84 });
    const matTrim    = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7beaa', 'rgba(72,62,48,0.28)', 3, 3), roughness: 0.88 });
    const matPurbeck = new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.34, metalness: 0.16 });
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matGlass   = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdca038, emissiveIntensity: 0.46, roughness: 0.2 });
    const matRose    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('rose'), emissive: 0xe29d38, emissiveIntensity: 0.50, roughness: 0.2 });
    const matCosmati = new THREE.MeshStandardMaterial({ map: makeCosmatiTexture(), roughness: 0.32, metalness: 0.18 });

    /* Surroundings: St Margaret's Church (North-East) */
    const stMarg = new THREE.Group(); stMarg.position.set(14, 0, -54);
    addBox(stMarg, 34, 12, 16, 0, 6, 0, matStone);
    addBox(stMarg, 7.2, 26, 7.2, -14, 13, 0, matTrim);
    const smRoof = createGableRoof(34.4, 16.4, 3.6, mat.lead); smRoof.position.set(0, 12, 0); stMarg.add(smRoof);
    scene.add(stMarg);

    /* Paving Footprint (~156m E-W, 62m N-S) */
    addBox(body, 114, 0.6, 30, -10, 0.3, 0, matTrim);
    addBox(body, 19, 0.6, 62, 0, 0.3, 0, matTrim);
    addBox(body, 36, 0.6, 22, 66, 0.3, 0, matTrim);

    /* 1. SOARING FRENCH RAYONNANT NAVE (-65..-9, 8 bays) & PRESBYTERY (+9..+35, 4 bays) + DOUBLE FLYING BUTTRESSES */
    [
      { cx: -37, bays: 8, bayLen: 7.0 },
      { cx:  22, bays: 4, bayLen: 6.5 }
    ].forEach(function (sec) {
      [-1, 1].forEach(function (side) {
        const shName = side < 0 ? 'northShell' : 'southShell';
        // Outer Aisle Wall (y = 0..14m) with pierced Rayonnant Gothic windows
        const aisleW = arch.createPiercedBayWall({
          bays: sec.bays, bayLen: sec.bayLen, height: 14.0, depth: 1.4,
          archStyle: 'pointed', sillY: 3.4, winW: 3.2, winH: 7.6, mullions: 2, transoms: 0,
          parapet: 'solid', parapetHeight: 1.15, extSign: side,
          matWall: matStone, matTrim: matTrim, matGlass: matGlass
        });
        aisleW.position.set(sec.cx, 0, side * 14.5);
        addShellMesh(shName, aisleW);

        // Towering Narrow 32m Clerestory Wall (y = 14..32m) with tall pierced tracery windows & parapet
        const clereW = arch.createPiercedBayWall({
          bays: sec.bays, bayLen: sec.bayLen, height: 18.0, depth: 1.2,
          archStyle: 'pointed', sillY: 5.2, winW: 3.4, winH: 9.8, mullions: 2, transoms: 1,
          plinth: false, parapet: 'solid', parapetHeight: 1.25, extSign: side,
          matWall: matStone, matTrim: matTrim, matGlass: matGlass
        });
        clereW.position.set(sec.cx, 14.0, side * 7.2);
        addShellMesh(shName, clereW);

        // Signature Westminster DOUBLE-TIER FLYING BUTTRESSES + tall weighted pinnacles!
        const startX = sec.cx - (sec.bays * sec.bayLen) * 0.5;
        for (let b = 0; b <= sec.bays; b++) {
          const bx = startX + b * sec.bayLen;
          const fb = arch.createFlyingButtress({
            innerZ: 7.4, outerZ: 15.2, side: side, pierHeight: 22.5, flyerY: 22.2, tiers: 2, pinnacleHeight: 6.2,
            matStone: matStone, matTrim: matTrim, matGold: mat.gold
          });
          fb.position.set(bx, 0, 0);
          addShellMesh(shName, fb);
        }

        // True Pierced Interior Nave/Presbytery Arcade + Triforium Gallery
        const arc = arch.createArcadeWall({
          bays: sec.bays, bayLen: sec.bayLen, arcadeH: 13.8, triforiumH: 5.4, depth: 1.15,
          archStyle: 'pointed', matWall: matStone, matTrim: matTrim
        });
        arc.position.set(sec.cx, 0, side * 7.0);
        body.add(arc);
      });

      // Purbeck-Shafted Compound Piers + 31m Soaring Tierceron Stone Vault Webs & Gilded Bosses!
      const startX = sec.cx - (sec.bays * sec.bayLen) * 0.5;
      for (let b = 0; b < sec.bays; b++) {
        const vx = startX + (b + 0.5) * sec.bayLen;
        const vBay = arch.createVaultBay({
          bayLen: sec.bayLen, spanZ: 14.0, springY: 16.5, apexY: 31.0, style: 'tierceron',
          matWeb: matStone, matRib: matTrim, matBoss: mat.gold
        });
        vBay.position.set(vx, 0, 0);
        body.add(vBay);
      }
      for (let b = 0; b <= sec.bays; b++) {
        const px = startX + b * sec.bayLen;
        [-7.0, 7.0].forEach(function (pz) {
          const pier = arch.createCompoundPier({
            height: 13.8, radius: 0.84, shafts: 4, annulet: true,
            matCore: matStone, matTrim: matTrim, matShaft: matPurbeck
          });
          pier.position.set(px, 0, pz);
          body.add(pier);
        });
      }
    });

    /* 2. NORTH TRANSEPT (SOLOMON'S PORCH + ROSE) & SOUTH TRANSEPT (POETS' CORNER + ROSE) */
    [-1, 1].forEach(function (side) {
      addBox(body, 18.2, 31.5, 1.8, 0, 15.75, side * 31, matStone);
      addBox(body, 1.4, 31.5, 22, -9.1, 15.75, side * 20, matStone);
      addBox(body, 1.4, 31.5, 22,  9.1, 15.75, side * 20, matStone);
      // 3D Stone-Spoked Rose Window (r = 4.6m) on both Transept fronts!
      const rRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.45, 10, 24), matTrim);
      rRing.position.set(0, 21.8, side * 31.6); body.add(rRing);
      const rDisc = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), matRose);
      rDisc.position.set(0, 21.8, side * 31.4); if (side < 0) rDisc.rotation.y = Math.PI; body.add(rDisc);
      for (let sp = 0; sp < 6; sp++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 0.36), matTrim);
        spoke.position.set(0, 21.8, side * 31.55); spoke.rotation.z = (sp * Math.PI) / 6; body.add(spoke);
      }
      // Sealed Stone Transept Gable Wall + Apex Finial
      const tg = arch.createGableEndWall({ width: 18.4, ridgeHeight: 6.4, thickness: 1.6, matStone: matStone, matTrim: matTrim });
      tg.rotation.y = Math.PI / 2; tg.position.set(0, 31.5, side * 31); body.add(tg);
    });
    // Triple-Gabled Solomon's Porch on North Transept Front
    [-5.0, 0, 5.0].forEach(function (px) {
      addBox(body, 4.4, 8.8, 3.6, px, 4.4, -33.2, matTrim);
      const pGab = arch.createGableEndWall({ width: 4.4, ridgeHeight: 3.4, thickness: 0.7, finial: false, matStone: matTrim, matTrim: matStone });
      pGab.rotation.y = Math.PI / 2; pGab.position.set(px, 8.8, -34.6); body.add(pGab);
    });

    /* 3. AUTHENTIC LOW FLAT-PARAPET CROSSING LANTERN STUMP (No Tall Central Spire) */
    addBox(body, 15.8, 7.6, 15.8, 0, 35.8, 0, matStone);
    addBox(body, 16.6, 1.0, 16.6, 0, 39.8, 0, matTrim);

    /* 4. ARTICULATED 68.5m HAWKSMOOR TWIN WESTERN TOWERS + SEALED WEST GABLE */
    [-11.2, 11.2].forEach(function (tz) {
      const wTwr = arch.createArticulatedTower({
        width: 10.6, baseY: 0, height: 61.5, stages: 4, taper: 0.02,
        parapetHeight: 2.2, cornerSpires: true, cornerSpireHeight: 6.8,
        matStone: matStone, matTrim: matTrim, matGold: mat.gold
      });
      wTwr.position.set(-70, 0, tz);
      body.add(wTwr);
    });
    addShellBox('westShell', 2.2, 25.0, 12.6, -70, 19.3, 0, matStone); // Open Great West Portal y=0..6.8
    addShellBox('westShell', 2.6, 14.5, 8.2, -70, 21.0, 0, matGlass);
    const wGab = arch.createGableEndWall({ width: 15.0, ridgeHeight: 6.4, thickness: 1.6, matStone: matStone, matTrim: matTrim });
    wGab.position.set(-66.5, 32, 0); addShellMesh('westShell', wGab);

    /* 5. POLYGONAL FRENCH CHEVET APSE (+34..+48) & SHRINE OF ST EDWARD THE CONFESSOR */
    for (let i = -2; i <= 2; i++) {
      const a = i * (Math.PI / 6);
      const ax = 36 + Math.cos(a) * 11.2, az = Math.sin(a) * 11.2;
      const aw = new THREE.Mesh(new THREE.BoxGeometry(1.4, 30.5, 6.2), matStone);
      aw.position.set(ax, 15.25, az); aw.rotation.y = -a;
      addShellMesh('apseShell', aw);
      const ag = new THREE.Mesh(new THREE.BoxGeometry(1.6, 10.5, 3.2), matGlass);
      ag.position.set(ax, 19.5, az); ag.rotation.y = -a;
      addShellMesh('apseShell', ag);
    }
    // Elevated Cosmati Shrine of St Edward the Confessor (x = +39, z = 0)
    addBox(body, 6.2, 1.2, 5.2, 39, 0.9, 0, matTrim);
    addBox(body, 3.8, 2.2, 1.8, 39, 2.5, 0, matCosmati);
    addBox(body, 3.9, 0.35, 1.9, 39, 3.75, 0, mat.gold);

    /* 6. HENRY VII LADY CHAPEL (+50..+82 — Perpendicular Cage of Glass & 14 Tudor Ogee Turrets) */
    addBox(body, 6.5, 2.2, 8.4, 49, 1.1, 0, matTrim); // Entrance bridge & ceremonial steps
    [-1, 1].forEach(function (side) {
      const lw = arch.createPiercedBayWall({
        bays: 5, bayLen: 6.0, height: 19.5, depth: 1.2,
        archStyle: 'tudor', sillY: 3.4, winW: 4.1, winH: 13.5, mullions: 3, transoms: 2,
        parapet: 'crenellated', parapetHeight: 1.6, extSign: side,
        matWall: matStone, matTrim: matTrim, matGlass: matGlass
      });
      lw.position.set(66, 0, side * 9.8);
      addShellMesh('ladyShell', lw);
    });
    const ogeePts = [new THREE.Vector2(1.1,0), new THREE.Vector2(1.2,0.8), new THREE.Vector2(0.7,2.0), new THREE.Vector2(0.18,3.2), new THREE.Vector2(0.04,3.8)];
    const ogeeGeo = new THREE.LatheGeometry(ogeePts, 8);
    for (let tx = 51; tx <= 81; tx += 5.0) {
      [-10.6, 10.6].forEach(function (tz) {
        const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.12, 22.5, 8), matTrim);
        tur.position.set(tx, 11.25, tz); body.add(tur);
        const cap = new THREE.Mesh(ogeeGeo, matTrim); cap.position.set(tx, 22.5, tz); body.add(cap);
      });
    }
    // Polygonal East Bay & Pendant Fan Vaults of Henry VII Chapel
    addShellBox('ladyShell', 1.4, 19.5, 19.8, 81.5, 9.75, 0, matStone);
    addShellBox('ladyShell', 1.8, 13.5, 10.5, 81.5, 10.6, 0, matGlass);
    const lRoof = createGableRoof(31.2, 19.8, 3.8, mat.lead); lRoof.position.set(66, 19.5, 0); roof.add(lRoof);
    for (let fx = 55; fx <= 77; fx += 5.5) {
      const fBay = arch.createVaultBay({
        bayLen: 5.5, spanZ: 18.8, springY: 13.2, apexY: 18.4, style: 'fan',
        matWeb: matStone, matRib: matTrim, matBoss: mat.gold
      });
      fBay.position.set(fx, 0, 0); roof.add(fBay);
    }
    // Knights of the Bath dark-oak stalls & Henry VII gilt-bronze Tomb
    addBox(body, 22, 3.0, 1.6, 64, 1.8, -6.2, matOak);
    addBox(body, 22, 3.0, 1.6, 64, 1.8,  6.2, matOak);
    addBox(body, 3.8, 1.4, 2.2, 74, 1.3, 0, mat.gold);

    /* 7. EXTRUDED GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(56.4, 15.0, 6.4, mat.lead); nRoof.position.set(-37, 32, 0); roof.add(nRoof);
    const cRoof = createGableRoof(26.4, 15.0, 6.4, mat.lead); cRoof.position.set(22, 32, 0); roof.add(cRoof);
    const tRoof = createGableRoof(62.2, 18.4, 6.4, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 31.5, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(56, 7.2, 3.4, s, mat.lead); na.position.set(-37, 14, s * 7.2); roof.add(na);
      const ca = createLeanToRoof(26, 7.2, 3.4, s, mat.lead); ca.position.set(22, 14, s * 7.2); roof.add(ca);
    });

    /* 8. INTERIOR: Unknown Warrior, Quire Screen, Cosmati Pavement, High Altar & Coronation Chair */
    addBox(body, 2.8, 0.14, 1.5, -58, 0.68, 0, mat.crimson); // Tomb of the Unknown Warrior
    addBox(body, 2.8, 7.8, 4.6, -14, 3.9, -4.6, matTrim);
    addBox(body, 2.8, 7.8, 4.6, -14, 3.9,  4.6, matTrim);
    addBox(body, 2.8, 2.2, 4.8, -14, 6.7, 0, matTrim);
    addBox(body, 2.4, 7.2, 5.2, -14, 11.2, 0, matOak); // Organ case
    addBox(body, 20, 2.8, 1.6, -2, 1.4, -5.2, matOak);
    addBox(body, 20, 2.8, 1.6, -2, 1.4,  5.2, matOak);

    const cosmMesh = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), matCosmati);
    cosmMesh.rotation.x = -Math.PI / 2; cosmMesh.position.set(19, 0.66, 0); body.add(cosmMesh);
    addBox(body, 2.6, 1.3, 5.6, 29.5, 0.95, 0, mat.crimson);
    addBox(body, 1.2, 8.6, 9.6, 32.5, 4.3, 0, mat.gold); // High Altar Reredos
    addBox(body, 1.2, 2.4, 1.1, 34.2, 1.5, 0, matOak);   // Coronation Chair

    /* 9. SOUTH GREAT CLOISTER (34m x 34m) & OCTAGONAL CHAPTER HOUSE */
    const clX = -22, clZ = 34, ch = 17;
    addBox(body, 34, 5.0, 3.8, clX, 2.5, clZ - ch + 1.9, matStone);
    addBox(body, 34, 5.0, 3.8, clX, 2.5, clZ + ch - 1.9, matStone);
    addBox(body, 3.8, 5.0, 34, clX - ch + 1.9, 2.5, clZ, matStone);
    addBox(body, 3.8, 5.0, 34, clX + ch - 1.9, 2.5, clZ, matStone);
    addBox(body, 10, 12, 34, clX - ch - 5, 6, clZ, matTrim); // Abbot's Lodging
    const chOct = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.8, 16, 8), matStone);
    chOct.position.set(20, 8, 42); body.add(chOct);
    const chOctRoof = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(12.2,0), new THREE.Vector2(6.0,5.2), new THREE.Vector2(0.15,9.6)], 8), mat.lead);
    chOctRoof.position.set(20, 16, 42); roof.add(chOctRoof);

    /* 10. SANCTUARY & VIGIL CANDLELIGHT */
    addCandle(29.2, 2.4, -2.5, true, 3.0); addCandle(29.2, 2.4, 2.5, false);
    addCandle(39, 4.1, -1.2, true, 2.8);   addCandle(39, 4.1, 1.2, false);
    addCandle(74, 2.4, -1.4, true, 2.6);   addCandle(74, 2.4, 1.4, false);
    addCandle(-38, 4.6, 0, true, 2.2);     addCandle(clX, 3.0, clZ, true, 1.9);
  }
});
