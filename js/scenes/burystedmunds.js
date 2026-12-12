/* ==========================================================================
   3D SCENE MODULE: Bury St Edmunds Abbey, Suffolk (1:1m Ruins + Reconstruct!)
   - Great Royal Benedictine Abbey enshrining King St Edmund (martyred AD 869)
     and site of the 1214 Barons' Oath for Magna Carta!
   - Standing Historic Precinct (Default State):
     * Intact 1120 NORMAN TOWER (26m square ashlar gateway & bell tower!)
     * Intact 1347 GREAT ABBEY GATE (ornate Decorated Gothic gatehouse, NW!)
     * Towering flint-and-mortar rubble core West Front Ruins & Crossing Piers
     * High Altar & St Edmund's Shrine Lawn (with 1214 Magna Carta stone)
     * Nearby St Edmundsbury Cathedral silhouette & River Lark
   - "Reconstruct Great Abbey" toggle raising the colossal 154m abbey church,
     tri-towered West Front, crossing tower & faceted octagonal spire!
   - Non-destructive scene-aware wall transparency + St Edmund & Abbot Samson
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('burystedmunds', {
  defaultViewpoint: 'westruins',
  toggleLabel: 'Reconstruct Great Abbey',
  toggleInitialVisible: false,
  monkSpawn: { x: -82, z: 0, yaw: 0, boundsX: [-96, 86], boundsZ: [-62, 66] },
  viewpoints: {
    aerial:     { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 225, target: [-4, 10, 4],   ghost: null },
    westruins:  { label: 'West Front & Norman Twr',theta: -2.32, phi: 1.14, radius: 118, target: [-56, 14, 2], ghost: null },
    abbeygate:  { label: '1347 Abbey Gate',     theta: -1.78, phi: 1.12, radius: 74,  target: [-66, 11, -44],ghost: null },
    shrine:     { label: "St Edmund's Shrine",  theta: -2.44, phi: 1.24, radius: 42,  target: [38, 4, 0],    ghost: { shells: ['southShell'], roof: false, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Edmund',
      name: 'St Edmund, King of East Anglia & Martyr',
      era: 'c. AD 841 – 869 · Patron Saint of England before St George',
      robeColor: '#8b2635',
      headgear: 'crown',
      emblemSvg: '<path d="M26,44 L38,35 M35,35 L38,35 L38,38" fill="none" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Christian King of East Anglia who refused to renounce Christ when captured by Viking invaders in AD 869 and was shot with arrows and beheaded. His shrine at Bury St Edmunds became one of medieval Europe’s wealthiest and most revered royal sanctuaries.',
      quotes: [
        {
          text: 'Never will I submit to a pagan lord for the sake of earthly life, nor forsake Christ whom I serve.',
          source: 'Abbo of Fleury, Passio Sancti Eadmundi (c. 986)'
        }
      ]
    },
    {
      shortName: 'Abbot Samson',
      name: 'Abbot Samson of Tottington',
      era: 'AD 1135 – 1211 · Reformer of Bury St Edmunds Abbey',
      robeColor: '#23201e',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<rect x="26" y="37" width="12" height="9" rx="1" fill="#f3e6c8" stroke="#8b2635" stroke-width="1.1"/>',
      bio: 'Immortalised in Jocelin of Brakelond’s vivid medieval chronicle, Abbot Samson lifted Bury St Edmunds from debt, rebuilt St Edmund’s shrine after the 1198 fire, and defended the abbey’s charter and scholarship.',
      quotes: [
        {
          text: 'Upon the High Altar of St Edmund in 1214 the Barons swore to secure the liberties of Magna Carta.',
          source: 'Chronicle of Bury St Edmunds Abbey'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, makeAshlarTexture } = ctx;

    const matFlintCore = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#a99e8a', 'rgba(58,52,42,0.38)', 4, 4), roughness: 0.94 });
    const matBarnack   = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd3ba', 'rgba(82,70,48,0.25)', 3, 3), roughness: 0.85 });
    const matSlate     = new THREE.MeshStandardMaterial({ color: 0x4b5660, roughness: 0.65, metalness: 0.25 });

    /* River Lark flowing east of the Abbey Gardens */
    const lark = new THREE.Mesh(new THREE.PlaneGeometry(14, 520), mat.water);
    lark.rotation.x = -Math.PI / 2; lark.position.set(104, 0.08, 0); scene.add(lark);

    /* ---------------- INTACT MEDIEVAL PRECINCT GATEHOUSES ---------------- */
    /* 1. INTACT 1120 NORMAN TOWER (Standing West of the Abbey West Front, x = -86, z = 0) */
    const norm = new THREE.Group(); norm.position.set(-86, 0, 0);
    addBox(norm, 10.4, 26, 3.2, 0, 13, -3.6, matBarnack);
    addBox(norm, 10.4, 26, 3.2, 0, 13,  3.6, matBarnack);
    addBox(norm, 10.4, 19.6, 4.2, 0, 16.2, 0, matBarnack); // Open archway y=0..6.4 for Monk!
    [10, 18, 26].forEach(function (sy) { addBox(norm, 11.0, 0.8, 11.0, 0, sy, 0, matFlintCore); });
    body.add(norm);

    /* 2. INTACT 1347 GREAT ABBEY GATE (NW Entrance to Abbey Gardens, x = -66, z = -44) */
    const gate = new THREE.Group(); gate.position.set(-66, 0, -44);
    addBox(gate, 12, 16, 4.2, 0, 8, -4.4, matBarnack);
    addBox(gate, 12, 16, 4.2, 0, 8,  4.4, matBarnack);
    addBox(gate, 12, 9.6, 4.8, 0, 11.2, 0, matBarnack);
    [[-5.8,-6.2],[5.8,-6.2],[-5.8,6.2],[5.8,6.2]].forEach(function (c) {
      addBox(gate, 1.4, 18, 1.4, c[0], 9, c[1], matBarnack);
      addSpire(gate, c[0], 18, c[1], 0.9, 3.8, matBarnack, mat.gold);
    });
    body.add(gate);

    /* ---------------- COLOSSAL ABBEY RUINS (154m Footprint, x = -64..+66) ---------------- */
    addBox(body, 130, 0.45, 26, 1, 0.22, 0, matFlintCore);
    addBox(body, 18, 0.45, 62, 6, 0.22, 0, matFlintCore);

    // Towering Hollowed Flint-Core West Front Ruins (x = -62, 74m broad with octagonal flanks!)
    addBox(body, 4.4, 15.5, 16, -62, 7.75, -14, matFlintCore);
    addBox(body, 4.4, 15.5, 16, -62, 7.75,  14, matFlintCore);
    addBox(body, 4.2, 11.5, 6.4, -62, 10.5, 0, matFlintCore); // Open central arch
    [-25, 25].forEach(function (wz) {
      const oct = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 11.5, 8), matFlintCore);
      oct.position.set(-62, 5.75, wz); body.add(oct);
    });

    // Massive Ruined Crossing Piers (x = +6) & Presbytery / St Edmund's Shrine Lawn (+28..+54)
    [[-1,-7],[13,-7],[-1,7],[13,7]].forEach(function (cp) {
      addBox(body, 3.8, 18, 3.8, cp[0], 9, cp[1], matFlintCore);
    });
    addBox(body, 36, 4.8, 1.8, 34, 2.4, -12, matFlintCore);
    addShellBox('southShell', 36, 5.2, 1.8, 34, 2.6, 12, matFlintCore);
    // High Altar (1214 Magna Carta Barons' Oath) & St Edmund's Shrine Dais (x = +38)
    addBox(body, 3.0, 1.1, 5.2, 26, 0.8, 0, matBarnack);
    addBox(body, 5.8, 0.75, 4.8, 38, 0.65, 0, matBarnack);
    addBox(body, 3.4, 1.2, 1.8, 38, 1.6, 0, mat.marble);
    addBox(body, 3.5, 0.22, 1.9, 38, 2.3, 0, mat.gold);

    /* ---------------- RECONSTRUCTION LAYER ("Reconstruct Great Abbey" — hidden by default) ---------------- */
    addBox(roof, 60, 23, 1.4, -32, 11.5, -12.5, matBarnack);
    addBox(roof, 60, 23, 1.4, -32, 11.5,  12.5, matBarnack);
    addBox(roof, 44, 23, 1.4,  34, 11.5, -12.5, matBarnack);
    addBox(roof, 44, 23, 1.4,  34, 11.5,  12.5, matBarnack);
    addBox(roof, 14, 38, 14, -62, 19, 0, matBarnack); // Great Central West Tower
    addSpire(roof, -62, 38, 0, 5.2, 18, matSlate, mat.gold);
    addBox(roof, 15, 24, 15, 6, 35, 0, matBarnack);   // Crossing Tower
    addSpire(roof, 6, 47, 0, 5.4, 22, matSlate, mat.gold);
    const rN = createGableRoof(60, 14.2, 6.4, matSlate); rN.position.set(-32, 23, 0); roof.add(rN);
    const rC = createGableRoof(44, 14.2, 6.4, matSlate); rC.position.set(34, 23, 0); roof.add(rC);
    const rT = createGableRoof(62, 15.8, 6.0, matSlate); rT.rotation.y = Math.PI / 2; rT.position.set(6, 23, 0); roof.add(rT);

    addCandle(38, 2.6, -1.2, true, 3.0);
    addCandle(38, 2.6,  1.2, false);
    addCandle(26, 2.0, 0, true, 2.5);
    addCandle(-86, 3.2, 0, true, 2.0);
  }
});
