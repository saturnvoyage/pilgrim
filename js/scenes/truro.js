/* ==========================================================================
   3D SCENE MODULE: Truro Cathedral, Cornwall (1:1m Cornish Granite & Bath Stone)
   - John Loughborough Pearson's breathtaking Three-Spired Gothic Revival
     Cathedral (1880-1910, ~91m long), crowned with THREE SOARING OCTAGONAL
     STONE SPIRES (all LatheGeometry — zero cones!):
     * 76m Central Victoria Tower & Spire flanked by 4 corner spirelets
     * 61m Twin Western Towers (St Edward & St Alexandra) & matching Spires
   - Steep verdigris copper-green pitched gable roofs & circular Baptistery
   - Authentic 16th-century St Mary's Aisle tucked along the South-East Choir
   - Non-destructive scene-aware wall transparency + St Mary the Virgin &
     St Piran of Cornwall medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('truro', {
  defaultViewpoint: 'spires',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -58, z: 0, yaw: 0, boundsX: [-68, 56], boundsZ: [-42, 42] },
  viewpoints: {
    aerial: { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 185, target: [0, 16, 2],   ghost: null },
    spires: { label: 'Three Soaring Spires',theta: -2.28, phi: 1.10, radius: 132, target: [-14, 34, 4], ghost: null },
    west:   { label: 'Twin West Spires',    theta: -2.44, phi: 1.14, radius: 108, target: [-38, 26, 2], ghost: null },
    nave:   { label: 'Nave & Stone Vaults', theta: -2.56, phi: 1.26, radius: 44,  target: [-16, 10, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    choir:  { label: 'Reredos & St Mary Aisle',theta: -2.44, phi: 1.24, radius: 34, target: [22, 6, 2], ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Mary',
      name: 'Blessed Virgin Mary, Patron of Truro Cathedral',
      era: '1880 – 1910 · First Anglican Cathedral Built on a New Site since 1220',
      robeColor: '#2c4c6b',
      headgear: 'crown',
      emblemSvg: '<polygon points="32,33 34,38 39,38 35,41 36.5,46 32,43 27.5,46 29,41 25,38 30,38" fill="#e0b44c"/>',
      bio: 'Incorporating the sixteenth-century south aisle of Truro’s medieval parish church of St Mary directly into its choir, Pearson’s three-spired granite cathedral became the radiant spiritual landmark of Cornwall.',
      quotes: [
        {
          text: 'Magnificat anima mea Dominum — My soul doth magnify the Lord.',
          source: 'Gospel of St Luke 1:46 (Truro Cathedral Evensong)'
        }
      ]
    },
    {
      shortName: 'St Piran',
      name: 'St Piran, Patron Saint of Cornwall',
      era: '5th / 6th Century · Abbot of Perranzabuloe & Patron of Tinners',
      robeColor: '#1f1c1a',
      headgear: 'tonsure',
      emblemSvg: '<path d="M32,34 L32,46 M26,40 L38,40" stroke="#f7f1e1" stroke-width="2.4"/>',
      bio: 'Celtic abbot who crossed from Ireland to Cornwall, establishing his oratory in the dunes of Perranzabuloe. His white cross on black—representing bright tin emerging from dark Cornish ore—flies across Cornwall.',
      quotes: [
        {
          text: 'Out of dark rock shines pure white light, as Christ shines in the quiet faithfulness of Cornwall.',
          source: 'Cornish Liturgical Commemoration of St Piran (5 March)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matCornish = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#d4d0c5', 'rgba(72,70,64,0.26)', 4, 4), roughness: 0.85 });
    const matBath    = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#ded4be', 'rgba(78,70,56,0.26)', 3, 3), roughness: 0.86 });
    const matCopper  = new THREE.MeshStandardMaterial({ color: 0x4b7864, roughness: 0.54, metalness: 0.34 }); // Iconic verdigris copper roofs!
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matGlass   = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdca038, emissiveIntensity: 0.46, roughness: 0.2 });

    addBox(body, 92, 0.6, 22, 0, 0.3, 0, matBath);
    addBox(body, 14, 0.6, 44, 2, 0.3, 0, matBath);

    /* 1. 76m CENTRAL VICTORIA TOWER & SOARING OCTAGONAL STONE SPIRE (x = +2, ZERO CONES!) */
    addBox(body, 12.6, 22, 12.6, 2, 32, 0, matCornish);
    addBox(body, 13.4, 1.0, 13.4, 2, 43.2, 0, matBath);
    [[-6.1,-6.1],[6.1,-6.1],[-6.1,6.1],[6.1,6.1]].forEach(function (c) {
      addBox(body, 1.3, 6.2, 1.3, 2 + c[0], 46.2, c[1], matBath);
      addSpire(body, 2 + c[0], 49.3, c[1], 0.88, 6.4, matBath, mat.gold);
    });
    addSpire(body, 2, 43.5, 0, 5.2, 32.5, matBath, mat.gold); // 76m Central Spire!

    /* 2. 61m TWIN WESTERN TOWERS (St Edward & St Alexandra) & MATCHING OCTAGONAL SPIRES (x = -42) */
    [-9.2, 9.2].forEach(function (tz) {
      addBox(body, 8.2, 35, 8.2, -42, 17.5, tz, matCornish);
      [14, 25, 35].forEach(function (sy) { addBox(body, 8.8, 0.8, 8.8, -42, sy, tz, matBath); });
      [[-3.8,-3.8],[3.8,-3.8],[-3.8,3.8],[3.8,3.8]].forEach(function (p) {
        addSpire(body, -42 + p[0], 35.5, tz + p[1], 0.62, 4.4, matBath, null);
      });
      addSpire(body, -42, 35.4, tz, 3.6, 25.6, matBath, mat.gold); // 61m Twin West Spires!
    });
    // West Front central bay tagged westShell (open portal y=0..5.8 for Monk!)
    addShellBox('westShell', 1.8, 16.5, 10.6, -42, 14.0, 0, matCornish);
    addShellBox('westShell', 2.2, 9.8, 6.2, -42, 14.5, 0, matGlass);

    /* 3. NAVE (-38..-5), CHOIR (+9..+42), 16th-CENTURY ST MARY'S AISLE (SE) & CIRCULAR BAPTISTERY */
    addShellBox('northShell', 33, 11.2, 1.3, -21.5, 5.6, -10.4, matCornish);
    addShellBox('southShell', 33, 11.2, 1.3, -21.5, 5.6,  10.4, matCornish);
    addShellBox('northShell', 33, 10.2, 1.1, -21.5, 16.3, -5.4, matCornish);
    addShellBox('southShell', 33, 10.2, 1.1, -21.5, 16.3,  5.4, matCornish);

    addShellBox('northShell', 33, 11.2, 1.3, 25.5, 5.6, -10.4, matCornish);
    addShellBox('southShell', 33, 11.2, 1.3, 25.5, 5.6,  10.4, matCornish);
    addShellBox('northShell', 33, 10.2, 1.1, 25.5, 16.3, -5.4, matCornish);
    addShellBox('southShell', 33, 10.2, 1.1, 25.5, 16.3,  5.4, matCornish);

    // Authentic 16th-century St Mary's Aisle projecting along SE Choir + Circular Baptistery (SW Transept)
    addShellBox('southShell', 26, 8.2, 5.6, 26, 4.1, 13.6, matBath);
    const bapt = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 9.5, 12), matCornish);
    bapt.position.set(-7.5, 4.75, 15.5); body.add(bapt);
    addSpire(body, -7.5, 9.5, 15.5, 4.3, 4.2, matCopper, mat.gold);

    // East Front (+42) with rose & lancets + Transepts (z = -22..+22)
    addBox(body, 1.6, 21.6, 21.4, 42, 10.8, 0, matCornish);
    addBox(body, 2.0, 12.6, 6.8, 42, 11.2, 0, matGlass);
    addBox(body, 13, 21, 1.4, 2, 10.5, -22, matCornish);
    addBox(body, 13, 21, 1.4, 2, 10.5,  22, matCornish);
    addBox(body, 1.3, 21, 11, -4.5, 10.5, -16.5, matCornish);
    addBox(body, 1.3, 21, 11,  8.5, 10.5, -16.5, matCornish);
    addBox(body, 1.3, 21, 11, -4.5, 10.5,  16.5, matCornish);
    addBox(body, 1.3, 21, 11,  8.5, 10.5,  16.5, matCornish);

    /* 4. STEEP VERDIGRIS COPPER GABLE ROOFS & INTERIOR (Stone Vaults, Reredos & Choir) */
    const nRoof = createGableRoof(33.2, 11.4, 6.0, matCopper); nRoof.position.set(-21.5, 21.4, 0); roof.add(nRoof);
    const cRoof = createGableRoof(33.2, 11.4, 6.0, matCopper); cRoof.position.set(25.5, 21.4, 0); roof.add(cRoof);
    const tRoof = createGableRoof(44.2, 13.4, 5.8, matCopper); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(2, 21, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(33, 5.2, 2.8, s, matCopper); na.position.set(-21.5, 11.2, s * 5.4); roof.add(na);
      const ca = createLeanToRoof(33, 5.2, 2.8, s, matCopper); ca.position.set(25.5, 11.2, s * 5.4); roof.add(ca);
    });

    for (let x = -34; x <= 36; x += 6.2) {
      if (Math.abs(x - 2) < 7) continue;
      [-5.2, 5.2].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 11.2, 12), matBath);
        p.position.set(x, 5.6, z); body.add(p);
      });
      body.add(createRibArch([x, 11.2, -5.2], [x, 20.6, 0], [x, 11.2, 5.2], 0.24, matBath));
    }

    // Choir Stalls, High Altar & Carved Bath-Stone Reredos (+36)
    addBox(body, 18, 2.6, 1.5, 20, 1.3, -4.4, matOak);
    addBox(body, 18, 2.6, 1.5, 20, 1.3,  4.4, matOak);
    addBox(body, 2.0, 1.25, 4.6, 33.5, 0.92, 0, mat.crimson);
    addBox(body, 1.4, 9.2, 8.4, 36.2, 4.6, 0, matBath);
    [-2.4, 0, 2.4].forEach(function (rz) { addBox(body, 0.25, 3.0, 0.9, 35.4, 4.8, rz, mat.gold); });

    addCandle(33.3, 2.3, -2.0, true, 2.8);
    addCandle(33.3, 2.3,  2.0, false);
    addCandle(-18, 3.8, 0, true, 2.1);
  }
});
