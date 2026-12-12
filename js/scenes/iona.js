/* ==========================================================================
   3D SCENE MODULE: Iona Abbey, Isle of Iona, Argyll & Bute (1:1m Massing)
   - Cradle of Gaelic monasticism founded by St Columba in AD 563
   - Restored Pink Ross of Mull Granite & Limestone Benedictine Abbey Church
     with stout 23m Square Crenellated Crossing Tower (zero cones)
   - St Columba's Shrine (tiny gabled stone cell at NW corner of West Front)
   - Iconic 9th-century Ringed Celtic High Crosses (St Martin's Cross &
     St John's Cross) standing along the Street of the Dead before the West Door
   - North Cloister Garth, Chapter House & Reilig Odhráin with St Oran's Chapel
   - Hebridean turquoise Sound of Iona coastline & rocky islets
   - Non-destructive scene-aware wall transparency + St Columba & St Adomnán
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('iona', {
  defaultViewpoint: 'west',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -38, z: 0, yaw: 0, boundsX: [-56, 54], boundsZ: [-48, 56] },
  viewpoints: {
    aerial:   { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 148, target: [-4, 8, -4],  ghost: null },
    west:     { label: 'Crosses & West Front',theta: -2.35, phi: 1.14, radius: 74,  target: [-22, 10, 2], ghost: null },
    cloister: { label: 'North Cloister Garth',theta: -0.78, phi: 1.08, radius: 56,  target: [-8, 6, -20], ghost: null },
    columba:  { label: "St Columba's Shrine", theta: -2.42, phi: 1.22, radius: 22,  target: [-25, 3.5, -7],ghost: null },
    nave:     { label: 'Abbey Nave & Choir',  theta: -2.54, phi: 1.26, radius: 38,  target: [2, 6, 0],    ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    oran:     { label: "St Oran's Chapel",    theta: 2.25,  phi: 1.16, radius: 36,  target: [-32, 4, 34], ghost: null }
  },
  saints: [
    {
      shortName: 'St Columba',
      name: 'St Columba of Iona (Colum Cille)',
      era: 'AD 521 – 597 · Abbot Founder of Iona & Apostle of Scotland',
      robeColor: '#efe7d6',
      headgear: 'tonsure',
      emblemSvg: '<circle cx="32" cy="39" r="3.4" fill="none" stroke="#e0b44c" stroke-width="1.2"/><path d="M32,34 L32,46 M27,39 L37,39" stroke="#385e47" stroke-width="1.8"/>',
      bio: 'Irish prince-monk and scribe who sailed with twelve companions to Iona in AD 563, establishing a radiant monastic community whose missionaries evangelised Scotland and Northumbria and birthed Insular gospel illumination.',
      quotes: [
        {
          text: 'Be Thou a bright flame before me, be Thou a guiding star above me, be Thou a smooth path below me, today, tonight, and forever.',
          source: 'Prayer attributed to St Columba of Iona'
        },
        {
          text: 'Small and mean though this place is, yet it shall be held in great and unusual honour, not only by Scottish kings and people, but also by rulers of distant nations.',
          source: 'Adomnán, Life of St Columba III.23 (Final Prophecy, AD 597)'
        }
      ]
    },
    {
      shortName: 'St Adomnán',
      name: 'St Adomnán of Iona',
      era: 'c. AD 624 – 704 · Ninth Abbot of Iona & Author of the Law of the Innocents',
      robeColor: '#385e47',
      headgear: 'tonsure',
      emblemSvg: '<rect x="26" y="37" width="12" height="9" rx="1" fill="#f3e6c8" stroke="#2c4c6b" stroke-width="1.1"/>',
      bio: 'Scholar-abbot who wrote the celebrated Life of St Columba and promulgated the Cáin Adomnáin (AD 697)—one of Europe’s earliest humanitarian laws protecting women, children, and non-combatants in wartime.',
      quotes: [
        {
          text: 'Let peace and protection be granted to every innocent life, for all bear the image of the Creator.',
          source: 'Cáin Adomnáin (Law of the Innocents, AD 697)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matPinkGranite = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#b89588', 'rgba(62,42,36,0.34)', 4, 4), roughness: 0.89 });
    const matTrim        = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#cbbca6', 'rgba(66,54,42,0.30)', 3, 3), roughness: 0.87 });
    const matSlate       = new THREE.MeshStandardMaterial({ color: 0x424d57, roughness: 0.64, metalness: 0.24 });
    const matCrossStone  = new THREE.MeshStandardMaterial({ color: 0x62676b, roughness: 0.92 });
    const matOak         = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matGlass       = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* ---------------- Isle of Iona & Turquoise Sound of Iona ---------------- */
    const seaMat = new THREE.MeshStandardMaterial({ color: 0x1f6473, roughness: 0.24, metalness: 0.22 });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), seaMat);
    sea.rotation.x = -Math.PI / 2; sea.position.y = -2.4; scene.add(sea);
    const island = new THREE.Mesh(new THREE.CylinderGeometry(86, 108, 2.8, 36), mat.grass);
    island.position.set(-14, -1.2, 4); island.receiveShadow = true; scene.add(island);

    /* Helper: Ringed Celtic High Cross */
    function addCelticCross(x, z, h) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      addBox(g, 1.5, 0.7, 1.5, 0, 0.35, 0, matCrossStone);
      addBox(g, 0.45, h, 0.34, 0, 0.7 + h / 2, 0, matCrossStone);
      addBox(g, 0.34, 0.48, h * 0.44, 0, 0.7 + h * 0.74, 0, matCrossStone);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(h * 0.16, 0.12, 8, 18), matCrossStone);
      ring.rotation.y = Math.PI / 2; ring.position.set(0, 0.7 + h * 0.74, 0); g.add(ring);
      body.add(g);
    }
    // St Martin's Cross (4.3m) & St John's Cross standing before the West Door!
    addCelticCross(-31.5, 3.2, 4.3);
    addCelticCross(-29.2, -3.4, 4.6);

    /* ---------------- IONA ABBEY CHURCH (x = -24..+26, Pink Granite & Limestone) ---------------- */
    addBox(body, 52, 0.5, 16, 1, 0.25, 0, matTrim);
    addBox(body, 11, 0.5, 28, 0, 0.25, 0, matTrim);

    /* 1. STOUT 23m SQUARE CROSSING TOWER (Flat Crenellated Parapet) */
    addBox(body, 10.2, 12.5, 10.2, 0, 17.2, 0, matPinkGranite);
    addBox(body, 10.8, 0.9, 10.8, 0, 23.6, 0, matTrim);
    [-5.2, 5.2].forEach(function (s) {
      addBox(body, 2.8, 3.4, 0.4, 0, 18.5, s, matGlass);
      addBox(body, 0.4, 3.4, 2.8, s, 18.5, 0, matGlass);
    });

    /* 2. NAVE (-24..-5), CHOIR (+5..+26), SOUTH AISLE & TRANSEPTS */
    addShellBox('northShell', 19, 11.2, 1.2, -14.5, 5.6, -5.6, matPinkGranite);
    addShellBox('southShell', 19, 11.2, 1.2, -14.5, 5.6,  5.6, matPinkGranite);
    addShellBox('westShell', 1.4, 11.2, 3.6, -24, 5.6, -3.8, matPinkGranite);
    addShellBox('westShell', 1.4, 11.2, 3.6, -24, 5.6,  3.8, matPinkGranite);
    addShellBox('westShell', 1.4, 5.8, 4.2, -24, 8.3, 0, matPinkGranite); // Open West Portal for Monk!

    addShellBox('northShell', 21, 11.2, 1.2, 15.5, 5.6, -5.6, matPinkGranite);
    addShellBox('southShell', 21, 7.6, 1.2, 15.5, 3.8,   9.2, matPinkGranite); // South Choir Aisle
    addBox(body, 1.5, 11.5, 15.2, 26, 5.75, 1.8, matPinkGranite);
    addBox(body, 1.8, 6.8, 4.6, 26, 6.2, 0, matGlass);

    addBox(body, 10.4, 11.2, 1.3, 0, 5.6, -14, matPinkGranite);
    addBox(body, 10.4, 11.2, 1.3, 0, 5.6,  14, matPinkGranite);
    addBox(body, 1.2, 11.2, 8.5, -5.2, 5.6, -9.8, matPinkGranite);
    addBox(body, 1.2, 11.2, 8.5,  5.2, 5.6, -9.8, matPinkGranite);
    addBox(body, 1.2, 11.2, 8.5, -5.2, 5.6,  9.8, matPinkGranite);
    addBox(body, 1.2, 11.2, 8.5,  5.2, 5.6,  9.8, matPinkGranite);

    /* ST COLUMBA'S SHRINE (Tiny Gabled Stone Cell at NW Corner, x = -25, z = -7.6) */
    addBox(body, 4.4, 3.4, 3.6, -25, 1.7, -7.6, matPinkGranite);
    const colRoof = createGableRoof(4.6, 3.9, 1.8, matSlate); colRoof.position.set(-25, 3.4, -7.6); body.add(colRoof);
    addCandle(-25, 1.8, -7.6, true, 2.6);

    /* 3. NORTH CLOISTER GARTH (22m x 22m) & ST ORAN'S CHAPEL (SW Reilig Odhráin) */
    const clX = -10, clZ = -19, ch = 11;
    addBox(body, 22, 4.0, 2.8, clX, 2.0, clZ - ch + 1.4, matPinkGranite);
    addBox(body, 2.8, 4.0, 22, clX - ch + 1.4, 2.0, clZ, matPinkGranite);
    addBox(body, 2.8, 4.0, 22, clX + ch - 1.4, 2.0, clZ, matPinkGranite);
    addBox(body, 24, 6.8, 7.2, clX, 3.4, clZ - ch - 3.6, matTrim); // North Refectory Range
    const refRoof = createGableRoof(24.4, 7.6, 3.0, matSlate); refRoof.position.set(clX, 6.8, clZ - ch - 3.6); body.add(refRoof);

    // St Oran's Chapel (12th-century Romanesque chapel in the Royal Burial Ground, SW)
    const oran = new THREE.Group(); oran.position.set(-32, 0, 34);
    addBox(oran, 9.6, 4.6, 6.4, 0, 2.3, 0, matPinkGranite);
    const oRoof = createGableRoof(9.8, 6.8, 2.8, matSlate); oRoof.position.set(0, 4.6, 0); oran.add(oRoof);
    body.add(oran);

    /* 4. STEEP HEBRIDEAN SLATE GABLE ROOFS & INTERIOR HIGH ALTAR */
    const nRoof = createGableRoof(19.2, 11.6, 4.8, matSlate); nRoof.position.set(-14.5, 11.2, 0); roof.add(nRoof);
    const cRoof = createGableRoof(21.2, 11.6, 4.8, matSlate); cRoof.position.set(15.5, 11.2, 0); roof.add(cRoof);
    const tRoof = createGableRoof(28.2, 10.8, 4.6, matSlate); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 11.2, 0); roof.add(tRoof);
    const saRoof = createLeanToRoof(21, 3.8, 2.0, 1, matSlate); saRoof.position.set(15.5, 7.6, 5.6); roof.add(saRoof);

    // Iona Marble High Altar & Choir Benches
    addBox(body, 12, 2.0, 1.3, 12, 1.0, -3.8, matOak);
    addBox(body, 12, 2.0, 1.3, 12, 1.0,  3.8, matOak);
    addBox(body, 2.0, 1.15, 4.2, 22, 0.85, 0, new THREE.MeshStandardMaterial({ color: 0x4b7358, roughness: 0.35, metalness: 0.12 })); // Green Iona Marble!
    addBox(body, 0.2, 2.8, 0.2, 22.2, 2.8, 0, mat.gold);
    addBox(body, 0.2, 0.2, 1.3, 22.2, 3.5, 0, mat.gold);

    addCandle(21.8, 2.1, -1.8, true, 2.8);
    addCandle(21.8, 2.1,  1.8, false);
    addCandle(-12, 3.4, 0, true, 2.0);
    addCandle(clX, 2.6, clZ, true, 1.9);
  }
});
