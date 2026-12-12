/* ==========================================================================
   3D SCENE MODULE: St Davids Cathedral, Pembrokeshire (1:1m Purple Sandstone)
   - Nestled inside the sheltered valley hollow of Glyn Rhosyn (Valley of Roses)
     beside the River Alun so sea raiders could not sight it from the coast
   - Built in distinctive purple-plum Caerfai sandstone & warm buff masonry
   - 38m Three-Stage Square Crossing Tower (flat parapet + 4 corner pinnacles)
   - Interior: Famous 1500 Carved Irish-Oak Pendant Nave Ceiling, Bishop Gower's
     1340 Stone Pulpitum Rood Screen, Restored Shrine of St David (Dewi Sant)
     with painted reliquary niches, and East Trinity / Lady Chapel
   - Across the River Alun to the West: Romantic ruined arcaded walls of
     Bishop Gower's Medieval Bishop's Palace
   - Non-destructive scene-aware wall transparency + St David & Bishop Gower
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('stdavids', {
  defaultViewpoint: 'valley',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -56, z: 0, yaw: 0, boundsX: [-86, 56], boundsZ: [-48, 48] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 175, target: [-12, 8, 2],  ghost: null },
    valley:  { label: 'Glyn Rhosyn & Tower', theta: -2.28, phi: 1.12, radius: 112, target: [-6, 14, 4],  ghost: null },
    palace:  { label: "Bishop's Palace",     theta: -2.42, phi: 1.12, radius: 88,  target: [-68, 8, 8],  ghost: null },
    nave:    { label: 'Oak Pendant Ceiling', theta: -2.56, phi: 1.26, radius: 46,  target: [-22, 9, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    screen:  { label: "Gower's Pulpitum",    theta: -2.48, phi: 1.24, radius: 34,  target: [-4, 6, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    shrine:  { label: 'Shrine of St David',  theta: -2.38, phi: 1.24, radius: 26,  target: [18, 4, -3],  ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St David',
      name: 'St David (Dewi Sant), Patron Saint of Wales',
      era: 'c. AD 500 – 589 · Monk-Bishop of Menevia (Mynyw)',
      robeColor: '#3a2c24',
      headgear: 'mitre',
      mitreColor: '#692842',
      emblemSvg: '<path d="M32,34 L32,46 M26,40 L38,40" stroke="#e0b44c" stroke-width="2.4" stroke-linecap="round"/>',
      bio: 'Founded an austere Celtic monastic community in the sheltered hollow of Glyn Rhosyn—the monks living on bread, herbs, and spring water. Canonised in 1120, medieval Christendom reckoned two pilgrimages to St Davids equal to one to Rome.',
      quotes: [
        {
          text: 'Be joyful, keep the faith, and do the little things that you have heard and seen with me.',
          source: 'Last sermon of St David (Gwnewch y pethau bychain, AD 589)'
        },
        {
          text: 'Roma semel quantum, bis dat Menevia tantum — twice to St Davids equals once to Rome.',
          source: 'Medieval Welsh Pilgrimage Proverb'
        }
      ]
    },
    {
      shortName: 'Bp Gower',
      name: 'Bishop Henry de Gower',
      era: 'd. AD 1347 · Master Architect of St Davids',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M26,44 L26,38 Q32,33 38,38 L38,44" fill="none" stroke="#e0b44c" stroke-width="1.6"/>',
      bio: 'Bishop of St Davids from 1328 to 1347 who built the cathedral’s magnificent stone Pulpitum Rood Screen—where his own tomb rests—and raised the arcaded Bishop’s Palace across the River Alun.',
      quotes: [
        {
          text: 'With plum-coloured stone and carved arcades he crowned the quiet valley of the Roses as a royal seat of Welsh pilgrimage.',
          source: 'Chronicle of the Bishops of St Davids'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Carved Irish-Oak Pendant Ceiling (c. 1500) */
    function makeOakPendantTex() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#47301e'; g.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          g.strokeStyle = '#c99c3c'; g.lineWidth = 4;
          g.strokeRect(col * 64 + 4, r * 64 + 4, 56, 56);
          g.beginPath(); g.arc(col * 64 + 32, r * 64 + 32, 10, 0, Math.PI * 2);
          g.fillStyle = '#d9ae4e'; g.fill();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 2);
      return tex;
    }

    /* Signature Purple-Plum Caerfai Sandstone */
    const matPlumStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#7c616a', 'rgba(42,26,34,0.34)', 4, 4), roughness: 0.89 });
    const matBuffTrim  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#b7a48c', 'rgba(58,46,36,0.30)', 3, 3), roughness: 0.87 });
    const matOak       = new THREE.MeshStandardMaterial({ color: 0x4b321e, roughness: 0.85 });
    const matCeiling   = new THREE.MeshStandardMaterial({ map: makeOakPendantTex(), roughness: 0.7 });
    const matGlass     = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* ---------------- Glyn Rhosyn Valley Hollow, River Alun & Bishop's Palace Ruins ---------------- */
    const valleyFloor = new THREE.Mesh(new THREE.CircleGeometry(380, 48), mat.grass);
    valleyFloor.rotation.x = -Math.PI / 2; valleyFloor.receiveShadow = true; scene.add(valleyFloor);
    // Surrounding green valley rim hills hiding the cathedral from the Irish Sea
    const valleyRim = new THREE.Mesh(
      new THREE.TorusGeometry(185, 36, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0x3d5736, roughness: 0.98 })
    );
    valleyRim.rotation.x = Math.PI / 2; valleyRim.position.set(-18, 6, 0); scene.add(valleyRim);

    // River Alun winding north-south between Cathedral & Bishop's Palace (x = -52)
    const alun = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 420), mat.water);
    alun.rotation.x = -Math.PI / 2; alun.position.set(-52, 0.08, 0); scene.add(alun);
    addBox(scene, 11, 0.8, 4.5, -52, 0.5, 0, matBuffTrim); // Medieval stone footbridge

    // Ruined Arcaded Bishop's Palace (x = -76, z = +6) — Bishop Gower's chequered arcaded parapet
    const pal = new THREE.Group(); pal.position.set(-78, 0, 8);
    addBox(pal, 30, 8.8, 1.4, 0, 4.4, 14, matPlumStone);  // Great Hall South wall
    addBox(pal, 1.4, 8.8, 28, -15, 4.4, 0, matPlumStone); // West range
    addBox(pal, 26, 7.6, 1.4, 0, 3.8, -14, matPlumStone); // North chapel wing
    addBox(pal, 30, 1.6, 1.6, 0, 9.4, 14, matBuffTrim);   // Gower's iconic arcaded parapet
    scene.add(pal);

    /* ---------------- CATHEDRAL (93m E-W, Purple-Plum Sandstone) ---------------- */
    addBox(body, 92, 0.6, 22, 2, 0.3, 0, matBuffTrim);
    addBox(body, 14, 0.6, 40, 0, 0.3, 0, matBuffTrim);

    /* 1. 38m THREE-STAGE SQUARE CROSSING TOWER (Plum Lower + Buff Upper Stage, 4 Pinnacles) */
    addBox(body, 12.2, 20, 12.2, 0, 26, 0, matPlumStone);
    addBox(body, 12.6, 6.5, 12.6, 0, 36.2, 0, matBuffTrim); // Upper buff belfry stage
    [[-6.1,-6.1],[6.1,-6.1],[-6.1,6.1],[6.1,6.1]].forEach(function (c) {
      addBox(body, 1.1, 2.8, 1.1, c[0], 40.5, c[1], matBuffTrim);
      addSpire(body, c[0], 41.9, c[1], 0.76, 4.2, matBuffTrim, mat.gold);
    });
    [-6.4, 6.4].forEach(function (s) {
      [-2.4, 2.4].forEach(function (o) {
        addBox(body, 1.8, 4.6, 0.4, o, 36.2, s, matGlass);
        addBox(body, 0.4, 4.6, 1.8, s, 36.2, o, matGlass);
      });
    });

    /* 2. NAVE (-44..-6), PRESBYTERY (+6..+28) & EAST TRINITY / LADY CHAPEL (+28..+48) */
    addShellBox('northShell', 38, 10.2, 1.3, -25, 5.1, -10.5, matPlumStone);
    addShellBox('southShell', 38, 10.2, 1.3, -25, 5.1,  10.5, matPlumStone);
    addShellBox('northShell', 38, 8.2, 1.1, -25, 14.3, -5.4, matPlumStone);
    addShellBox('southShell', 38, 8.2, 1.1, -25, 14.3,  5.4, matPlumStone);

    addShellBox('northShell', 22, 10.2, 1.3, 17, 5.1, -10.5, matPlumStone);
    addShellBox('southShell', 22, 10.2, 1.3, 17, 5.1,  10.5, matPlumStone);
    addShellBox('northShell', 22, 8.2, 1.1, 17, 14.3, -5.4, matPlumStone);
    addShellBox('southShell', 22, 8.2, 1.1, 17, 14.3,  5.4, matPlumStone);

    // East Trinity Chapel & Lady Chapel (+28..+48)
    addShellBox('northShell', 20, 9.8, 1.2, 38, 4.9, -6.4, matPlumStone);
    addShellBox('southShell', 20, 9.8, 1.2, 38, 4.9,  6.4, matPlumStone);
    addBox(body, 1.4, 10.2, 13.4, 48, 5.1, 0, matPlumStone);
    addBox(body, 1.7, 6.4, 5.8, 48, 5.6, 0, matGlass);

    // West Front (-44, open West Portal for Monk!) + Twin Corner Turrets
    addShellBox('westShell', 1.6, 18.5, 7.6, -44, 9.25, -6.8, matPlumStone);
    addShellBox('westShell', 1.6, 18.5, 7.6, -44, 9.25,  6.8, matPlumStone);
    addShellBox('westShell', 1.6, 12.8, 6.2, -44, 12.1, 0, matPlumStone);
    addShellBox('westShell', 1.9, 8.6, 5.4, -44, 12.4, 0, matGlass);
    [-10.8, 10.8].forEach(function (tz) {
      addBox(body, 2.2, 22, 2.2, -44.2, 11, tz, matBuffTrim);
      addSpire(body, -44.2, 22, tz, 1.32, 5.2, matBuffTrim, mat.gold);
    });

    // Transepts (z = -20..+20)
    addBox(body, 13, 18, 1.4, 0, 9, -20, matPlumStone);
    addBox(body, 13, 18, 1.4, 0, 9,  20, matPlumStone);
    addBox(body, 1.3, 18, 9.5, -6.5, 9, -15.2, matPlumStone);
    addBox(body, 1.3, 18, 9.5,  6.5, 9, -15.2, matPlumStone);
    addBox(body, 1.3, 18, 9.5, -6.5, 9,  15.2, matPlumStone);
    addBox(body, 1.3, 18, 9.5,  6.5, 9,  15.2, matPlumStone);

    /* 3. LOW-PITCHED LEAD GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(38, 11.4, 3.2, mat.lead); nRoof.position.set(-25, 18.4, 0); roof.add(nRoof);
    const pRoof = createGableRoof(22, 11.4, 3.2, mat.lead); pRoof.position.set(17, 18.4, 0); roof.add(pRoof);
    const tRoof = createGableRoof(40.2, 13.4, 3.2, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 18, 0); roof.add(tRoof);
    const eRoof = createGableRoof(20.2, 13.4, 2.6, mat.lead); eRoof.position.set(38, 9.8, 0); roof.add(eRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(38, 5.2, 2.2, s, mat.lead); na.position.set(-25, 10.2, s * 5.4); roof.add(na);
      const pa = createLeanToRoof(22, 5.2, 2.2, s, mat.lead); pa.position.set(17, 10.2, s * 5.4); roof.add(pa);
    });

    /* 4. INTERIOR: Carved Oak Pendant Ceiling, Gower's Pulpitum & Restored Shrine of St David */
    const oakCeiling = new THREE.Mesh(new THREE.PlaneGeometry(37, 10.4), matCeiling);
    oakCeiling.rotation.x = Math.PI / 2; oakCeiling.position.set(-25, 17.6, 0); body.add(oakCeiling);
    for (let x = -40; x <= 24; x += 6.2) {
      if (Math.abs(x) < 7) continue;
      [-5.2, 5.2].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 10.2, 10), matPlumStone);
        p.position.set(x, 5.1, z); body.add(p);
      });
      // Carved oak ceiling pendants hanging beneath the nave ceiling
      if (x < -8) {
        const pend = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 1.3, 6), mat.gold);
        pend.position.set(x, 16.9, 0); body.add(pend);
      }
    }

    // Bishop Gower's 1340 Stone Pulpitum Rood Screen (x = -6.5) with open archway for Monk
    addBox(body, 2.4, 6.2, 3.6, -6.5, 3.1, -3.6, matBuffTrim);
    addBox(body, 2.4, 6.2, 3.6, -6.5, 3.1,  3.6, matBuffTrim);
    addBox(body, 2.4, 1.8, 3.8, -6.5, 5.3, 0, matBuffTrim);

    // Choir stalls, High Altar & Restored Medieval Shrine of St David (North Presbytery bay, x = +18, z = -4.2)
    addBox(body, 14, 2.4, 1.4, 6, 1.2, -4.4, matOak);
    addBox(body, 14, 2.4, 1.4, 6, 1.2,  4.4, matOak);
    addBox(body, 2.0, 1.2, 4.4, 22, 0.9, 0, mat.crimson);
    addBox(body, 0.2, 3.2, 0.2, 22.2, 3.0, 0, mat.gold);
    addBox(body, 0.2, 0.2, 1.5, 22.2, 3.8, 0, mat.gold);

    // Restored Shrine of St David (Dewi Sant) with purple stone base & gilded crimson canopy
    addBox(body, 3.4, 2.2, 1.8, 18, 1.4, -4.2, matPlumStone);
    addBox(body, 3.5, 1.1, 1.9, 18, 3.0, -4.2, mat.crimson);
    addBox(body, 3.6, 0.22, 2.0, 18, 3.65, -4.2, mat.gold);

    addCandle(16.2, 2.4, -4.2, true, 3.0); // St David's Shrine
    addCandle(19.8, 2.4, -4.2, false);
    addCandle(21.8, 2.2, -2.0, true, 2.6); // High Altar
    addCandle(21.8, 2.2,  2.0, false);
    addCandle(-24, 3.8, 0, true, 2.0);
  }
});
