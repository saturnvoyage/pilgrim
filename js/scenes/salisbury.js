/* ==========================================================================
   3D SCENE MODULE: Salisbury Cathedral (Early English Benchmark — ARCH_KIT)
   - Unified Early English Gothic masterpiece (1220-1258), ~135m overall length
   - Articulated 123m Crossing Tower & Banded Octagonal Spire (68m 2-stage
     louvred tower + 4 corner turret spires + 55m faceted stone spire)
   - True Pierced Early English Nave & Choir Bays (pointed lancet cutouts,
     stepped weathered buttresses, flying buttresses over aisles, parapets,
     sealed pitched stone gable walls with crosses & Purbeck compound piers)
   - Full Quadripartite Stone Vault Webs + Transverse/Diagonal/Ridge Ribs
   - Sculpted Screen West Front, Double Transepts, East Trinity Chapel,
     Britain's largest Cloister (55m x 55m), 1386 Clock & Octagonal Chapter
     House enshrining the 1215 Magna Carta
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
      quotes: [{ text: 'Let every office of the Church be chanted with order, beauty, and reverence, as before the throne of heaven.', source: 'Consuetudinary of the Use of Sarum' }]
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
      quotes: [{ text: 'From the hilltop of strife we descend to the meadow of peace, to raise a sanctuary of light to Our Lady.', source: 'Sarum Foundation Charter (AD 1220)' }]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, arch, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matChilmark = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dbd4c3', 'rgba(84,78,66,0.24)', 4, 4), roughness: 0.84 });
    const matTrim     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c2baa6', 'rgba(68,62,52,0.28)', 3, 3), roughness: 0.88 });
    const matPurbeck  = new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.34, metalness: 0.16 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Paving Footprint (~135m E-W: x = -66..+69, 62m N-S) */
    addBox(body, 134, 0.6, 25, 1, 0.3, 0, matTrim);
    addBox(body, 16, 0.6, 62, -6, 0.3, 0, matTrim);
    addBox(body, 14, 0.6, 44, 28, 0.3, 0, matTrim);

    /* 1. ARTICULATED 123m CROSSING TOWER (68m) & BANDED 55m OCTAGONAL STONE SPIRE */
    const cTower = arch.createArticulatedTower({
      width: 14.6, baseY: 24, height: 43.5, stages: 2, taper: 0.04,
      parapetHeight: 2.2, cornerSpires: true, cornerSpireHeight: 9.8,
      matStone: matChilmark, matTrim: matTrim, matGold: mat.gold
    });
    cTower.position.set(-6, 0, 0);
    body.add(cTower);
    addSpire(body, -6, 68.0, 0, 6.2, 55.0, matChilmark, mat.gold);
    [79, 92, 106].forEach(function (by, idx) {
      const r = 6.2 * (1 - ((by - 68) / 55) * 0.82);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.25, r + 0.25, 0.9, 8), matTrim);
      band.position.set(-6, by, 0); body.add(band);
    });

    /* 2. BROAD SCULPTED SCREEN WEST FRONT (34m Wide, x = -66) + CORNER TURRET SPIRES */
    addShellBox('westShell', 2.4, 26.5, 11.2, -66, 13.25, -11.4, matChilmark);
    addShellBox('westShell', 2.4, 26.5, 11.2, -66, 13.25,  11.4, matChilmark);
    addShellBox('westShell', 2.4, 20.5, 12.2, -66, 16.25, 0, matChilmark); // Open West Portal y=0..6.0
    addShellBox('westShell', 2.8, 12.2, 7.6, -66, 16.5, 0, matGlass);
    const wGab = arch.createGableEndWall({ width: 13.2, ridgeHeight: 6.2, thickness: 1.6, matStone: matChilmark, matTrim: matTrim });
    wGab.position.set(-65.5, 25.2, 0); addShellMesh('westShell', wGab);
    [-16.4, 16.4].forEach(function (tz) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 31, 8), matChilmark);
      tur.position.set(-66.5, 15.5, tz); body.add(tur);
      addSpire(body, -66.5, 31, tz, 2.2, 9.2, matTrim, mat.gold);
    });
    for (let sz = -14; sz <= 14; sz += 2.8) {
      if (Math.abs(sz) < 3) continue;
      addBox(body, 0.45, 2.2, 0.72, -67.5, 9.5, sz, mat.gold);
      addBox(body, 0.45, 2.2, 0.72, -67.5, 16.5, sz, mat.gold);
    }

    /* 3. TRUE PIERCED EARLY ENGLISH NAVE (-65..-13, 8 bays) & CHOIR (+2..+48, 7 bays) + FLYING BUTTRESSES */
    [
      { cx: -39, bays: 8, bayLen: 6.5 },
      { cx:  25, bays: 7, bayLen: 6.5 }
    ].forEach(function (sec) {
      [-1, 1].forEach(function (side) {
        const shName = side < 0 ? 'northShell' : 'southShell';
        const aisleW = arch.createPiercedBayWall({
          bays: sec.bays, bayLen: sec.bayLen, height: 12.5, depth: 1.35,
          archStyle: 'pointed', sillY: 3.0, winW: 2.9, winH: 6.8, mullions: 2, transoms: 0,
          parapet: 'solid', parapetHeight: 1.1, extSign: side,
          matWall: matChilmark, matTrim: matTrim, matGlass: matGlass
        });
        aisleW.position.set(sec.cx, 0, side * 12.2);
        addShellMesh(shName, aisleW);

        const clereW = arch.createPiercedBayWall({
          bays: sec.bays, bayLen: sec.bayLen, height: 12.2, depth: 1.15,
          archStyle: 'pointed', sillY: 3.8, winW: 2.8, winH: 6.2, mullions: 2, transoms: 0,
          plinth: false, parapet: 'solid', parapetHeight: 1.15, extSign: side,
          matWall: matChilmark, matTrim: matTrim, matGlass: matGlass
        });
        clereW.position.set(sec.cx, 12.5, side * 6.2);
        addShellMesh(shName, clereW);

        // Stepped buttresses + Early English flying buttresses bridging aisle roofs to clerestory
        const startX = sec.cx - (sec.bays * sec.bayLen) * 0.5;
        for (let b = 0; b <= sec.bays; b++) {
          const bx = startX + b * sec.bayLen;
          if (Math.abs(bx - 28) < 7) continue; // Clear Eastern Transept junction
          const fb = arch.createFlyingButtress({
            innerZ: 6.4, outerZ: 12.8, side: side, pierHeight: 13.8, flyerY: 18.2, tiers: 1, pinnacleHeight: 4.0,
            matStone: matChilmark, matTrim: matTrim, matGold: mat.gold
          });
          fb.position.set(bx, 0, 0);
          addShellMesh(shName, fb);
        }

        // Pierced Interior Nave-to-Aisle Arcade + Triforium Gallery
        const arc = arch.createArcadeWall({
          bays: sec.bays, bayLen: sec.bayLen, arcadeH: 11.4, triforiumH: 4.4, depth: 1.05,
          archStyle: 'pointed', matWall: matChilmark, matTrim: matTrim
        });
        arc.position.set(sec.cx, 0, side * 6.0);
        body.add(arc);
      });

      // Purbeck-Shafted Compound Piers + Full Stone Quadripartite Vault Webs & Ribs
      const startX = sec.cx - (sec.bays * sec.bayLen) * 0.5;
      for (let b = 0; b < sec.bays; b++) {
        const vx = startX + (b + 0.5) * sec.bayLen;
        const vBay = arch.createVaultBay({
          bayLen: sec.bayLen, spanZ: 12.0, springY: 13.0, apexY: 23.8, style: 'quadripartite',
          matWeb: matChilmark, matRib: matTrim, matBoss: mat.gold
        });
        vBay.position.set(vx, 0, 0);
        body.add(vBay);
      }
      for (let b = 0; b <= sec.bays; b++) {
        const px = startX + b * sec.bayLen;
        if (Math.abs(px - 28) < 7) continue;
        [-6.0, 6.0].forEach(function (pz) {
          const pier = arch.createCompoundPier({
            height: 11.4, radius: 0.78, shafts: 4, annulet: true,
            matCore: matChilmark, matTrim: matTrim, matShaft: matPurbeck
          });
          pier.position.set(px, 0, pz);
          body.add(pier);
        });
      }
    });

    // East Trinity / Lady Chapel (+48..+67) with pierced side bays & sealed gable
    [-1, 1].forEach(function (side) {
      const shName = side < 0 ? 'northShell' : 'southShell';
      const lWall = arch.createPiercedBayWall({
        bays: 3, bayLen: 6.3, height: 13.5, depth: 1.2,
        archStyle: 'pointed', sillY: 2.8, winW: 2.8, winH: 7.5, mullions: 2,
        parapet: 'solid', parapetHeight: 0.9, extSign: side,
        matWall: matChilmark, matTrim: matTrim, matGlass: matGlass
      });
      lWall.position.set(57.5, 0, side * 6.8);
      addShellMesh(shName, lWall);
    });
    addBox(body, 1.5, 14.0, 14.2, 67, 7.0, 0, matChilmark);
    addBox(body, 1.9, 9.6, 7.4, 67, 7.6, 0, matGlass);
    const lGab = arch.createGableEndWall({ width: 14.2, ridgeHeight: 4.4, thickness: 1.4, matStone: matChilmark, matTrim: matTrim });
    lGab.position.set(67, 13.5, 0); body.add(lGab);
    const eMainGab = arch.createGableEndWall({ width: 13.0, ridgeHeight: 6.2, thickness: 1.4, matStone: matChilmark, matTrim: matTrim, matGlass: matGlass });
    eMainGab.position.set(47.8, 24.7, 0); body.add(eMainGab);

    /* 4. DOUBLE TRANSEPTS (Main x=-6, Eastern Choir x=+28) WITH SEALED STONE GABLE ENDS */
    [
      { x: -6, w: 15, zExt: 31, rH: 5.8 },
      { x: 28, w: 13, zExt: 22, rH: 5.2 }
    ].forEach(function (tr) {
      [-1, 1].forEach(function (s) {
        addBox(body, tr.w, 24.5, 1.5, tr.x, 12.25, s * tr.zExt, matChilmark);
        addBox(body, 7.2, 13.5, 1.8, tr.x, 12.8, s * tr.zExt, matGlass);
        const leg = tr.zExt - 12.2;
        addBox(body, 1.3, 24.5, leg, tr.x - tr.w * 0.5, 12.25, s * (12.2 + leg * 0.5), matChilmark);
        addBox(body, 1.3, 24.5, leg, tr.x + tr.w * 0.5, 12.25, s * (12.2 + leg * 0.5), matChilmark);
        const tg = arch.createGableEndWall({ width: tr.w + 0.4, ridgeHeight: tr.rH, thickness: 1.4, matStone: matChilmark, matTrim: matTrim, matGlass: matGlass });
        tg.rotation.y = Math.PI / 2; tg.position.set(tr.x, 24.5, s * tr.zExt); body.add(tg);
      });
    });

    /* 5. LARGEST CLOISTER IN BRITAIN (55m x 55m) & OCTAGONAL CHAPTER HOUSE (Magna Carta!) */
    const clX = -32, clZ = 48, ch = 27.5;
    const salCloister = arch.createCloisterWalk({
      size: 55, walkWidth: 4.4, height: 5.2, bays: 11, archStyle: 'pointed',
      matStone: matChilmark, matTrim: matTrim, matRoof: mat.lead, matGrass: mat.grass
    });
    salCloister.position.set(clX, 0, clZ); body.add(salCloister);
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x2c4829, roughness: 0.94 });
    [[-6, -6], [6, 6]].forEach(function (tc) {
      const tr = new THREE.Group(); tr.position.set(clX + tc[0], 0, clZ + tc[1]);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 4.2, 6), matOak); st.position.y = 2.1;
      const fo = new THREE.Mesh(new THREE.DodecahedronGeometry(3.8, 0), treeMat); fo.position.y = 6.2;
      tr.add(st, fo); body.add(tr);
    });

    // Octagonal Chapter House (x = +18, z = +52) + Illuminated 1215 Magna Carta Display
    const chX = 18, chZ = 52;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const wM = new THREE.Mesh(new THREE.BoxGeometry(7.2, 13.5, 1.1), matChilmark);
      wM.position.set(chX + Math.cos(a) * 8.6, 6.75, chZ + Math.sin(a) * 8.6);
      wM.rotation.y = -a + Math.PI / 2;
      addShellMesh('chapterShell', wM);
    }
    const chRoof = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(9.4, 0), new THREE.Vector2(4.8, 4.5), new THREE.Vector2(0.15, 8.8)], 8), mat.lead);
    chRoof.position.set(chX, 13.5, chZ); roof.add(chRoof);
    const chCol = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.55, 13.0, 10), matPurbeck);
    chCol.position.set(chX, 6.5, chZ); body.add(chCol);
    addBox(body, 2.6, 1.1, 1.8, chX - 3.6, 0.75, chZ, matOak);
    addBox(body, 1.8, 0.14, 1.2, chX - 3.6, 1.38, chZ, new THREE.MeshBasicMaterial({ color: 0xf6ebd0 })); // 1215 Magna Carta!

    /* 6. EXTRUDED GABLE ROOFS & INTERIOR (1386 Clock, Choir & St Osmund) */
    const nRoof = createGableRoof(52.4, 13.0, 6.2, mat.lead); nRoof.position.set(-39, 24.7, 0); roof.add(nRoof);
    const cRoof = createGableRoof(46.4, 13.0, 6.2, mat.lead); cRoof.position.set(25, 24.7, 0); roof.add(cRoof);
    const lRoof = createGableRoof(19.2, 14.2, 4.4, mat.lead); lRoof.position.set(57.5, 13.5, 0); roof.add(lRoof);
    const wTRoof = createGableRoof(62.2, 15.4, 5.8, mat.lead); wTRoof.rotation.y = Math.PI / 2; wTRoof.position.set(-6, 24.5, 0); roof.add(wTRoof);
    const eTRoof = createGableRoof(44.2, 13.4, 5.2, mat.lead); eTRoof.rotation.y = Math.PI / 2; eTRoof.position.set(28, 24.5, 0); roof.add(eTRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(52, 6.0, 3.0, s, mat.lead); na.position.set(-39, 12.5, s * 6.2); roof.add(na);
      const ca = createLeanToRoof(46, 6.0, 3.0, s, mat.lead); ca.position.set(25, 12.5, s * 6.2); roof.add(ca);
    });

    // 1386 Salisbury Mechanical Clock in North Nave Aisle (x = -46, z = -9.2)
    addBox(body, 1.8, 2.1, 1.6, -46, 1.25, -9.2, new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.45, metalness: 0.72 }));
    addBox(body, 22, 2.8, 1.6, 16, 1.4, -4.8, matOak);
    addBox(body, 22, 2.8, 1.6, 16, 1.4,  4.8, matOak);
    addBox(body, 2.4, 1.3, 5.0, 38, 0.95, 0, mat.crimson);
    addBox(body, 0.25, 4.0, 0.25, 38.2, 3.6, 0, mat.gold);
    addBox(body, 0.25, 0.25, 1.9, 38.2, 4.5, 0, mat.gold);
    addBox(body, 3.2, 1.2, 1.8, 56, 0.9, 0, matPurbeck); // St Osmund's Shrine

    addCandle(37.8, 2.4, -2.2, true, 2.9); addCandle(37.8, 2.4, 2.2, false);
    addCandle(56, 2.2, 0, true, 2.5);      addCandle(chX - 3.6, 2.2, chZ, true, 2.6);
    addCandle(-34, 4.4, 0, true, 2.1);
  }
});
