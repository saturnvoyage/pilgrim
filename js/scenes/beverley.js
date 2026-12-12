/* ==========================================================================
   3D SCENE MODULE: Beverley Minster, East Riding of Yorkshire (1:1m Limestone)
   - Hailed as England's finest non-cathedral Gothic church (~102m long)
   - Unrivalled Twin 50m Perpendicular Western Towers richly panelled with
     8 slender octagonal pinnacle spirelets each (zero cones!)
   - Double Transepts (Main + Eastern Choir Transepts) & authentic low flat
     crossing roof lantern (no tall central tower!)
   - Interior: Supreme Decorated Gothic PERCY TOMB (c. 1340), Anglo-Saxon
     Frith Stool of Sanctuary, Tomb of St John of Beverley & carved choir stalls
   - Non-destructive scene-aware wall transparency + St John of Beverley &
     King Athelstan medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('beverley', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -64, z: 0, yaw: 0, boundsX: [-74, 62], boundsZ: [-48, 48] },
  viewpoints: {
    aerial: { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 192, target: [0, 12, 2],   ghost: null },
    west:   { label: 'Twin 50m West Towers',theta: -2.42, phi: 1.15, radius: 118, target: [-44, 22, 2], ghost: null },
    east:   { label: 'Double Transepts',    theta: 0.72,  phi: 1.14, radius: 112, target: [26, 16, 2],  ghost: null },
    nave:   { label: 'Nave & Vaults',       theta: -2.56, phi: 1.26, radius: 48,  target: [-22, 10, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    percy:  { label: 'Percy Tomb & Altar',  theta: -2.44, phi: 1.24, radius: 32,  target: [32, 6, -3],  ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St John',
      name: 'St John of Beverley',
      era: 'd. AD 721 · Bishop of Hexham & York, Teacher of the Venerable Bede',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M26,45 L26,38 L32,34 L38,38 L38,45 Z" fill="none" stroke="#e0b44c" stroke-width="1.5"/>',
      bio: 'Disciple of St Hilda at Whitby, Bishop of Hexham and York, and ordainer of the Venerable Bede, who founded the monastery of Beverley. Canonised in 1037, his shrine drew kings including Athelstan and Henry V after Agincourt.',
      quotes: [
        {
          text: 'He was a man of deep holiness, renowned across Northumbria for charity, quiet prayer, and healing of the afflicted.',
          source: 'Bede, Historia Ecclesiastica V.2–6'
        }
      ]
    },
    {
      shortName: 'Athelstan',
      name: 'King Athelstan, Patron of Beverley Sanctuary',
      era: 'AD 894 – 939 · First King of All England',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<circle cx="32" cy="40" r="4" fill="#e0b44c" stroke="#241c15" stroke-width="0.9"/>',
      bio: 'Praying at St John of Beverley’s banner before victory at Brunanburh in AD 937, King Athelstan granted Beverley Minster its famed medieval Right of Sanctuary extending a mile in every direction around the Frith Stool.',
      quotes: [
        {
          text: 'Als fre make I the as hert may thynke or eghe may see — as free make I thee as heart may think or eye may see.',
          source: 'King Athelstan’s Sanctuary Charter for Beverley Minster'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matLime = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#e3dbc8', 'rgba(88,78,62,0.22)', 4, 4), roughness: 0.84 });
    const matTrim = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#cbc1ab', 'rgba(72,62,48,0.28)', 3, 3), roughness: 0.88 });
    const matOak  = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matGlass = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    addBox(body, 104, 0.6, 24, 0, 0.3, 0, matTrim);
    addBox(body, 16, 0.6, 52, -4, 0.3, 0, matTrim); // Main Transepts
    addBox(body, 13, 0.6, 38, 28, 0.3, 0, matTrim); // Eastern Choir Transepts

    /* 1. UNRIVALLED TWIN 50m PERPENDICULAR WESTERN TOWERS (x = -50, 8 Spirelets Each!) */
    [-10.2, 10.2].forEach(function (tz) {
      addBox(body, 9.6, 46, 9.6, -50, 23, tz, matLime);
      [14, 26, 36, 46].forEach(function (sy) { addBox(body, 10.2, 0.85, 10.2, -50, sy, tz, matTrim); });
      addBox(body, 0.45, 10.5, 3.8, -55.0, 39, tz, matGlass);
      [[-4.4,-4.4],[4.4,-4.4],[-4.4,4.4],[4.4,4.4],[0,-4.4],[0,4.4],[-4.4,0],[4.4,0]].forEach(function (p) {
        const isC = (p[0] !== 0 && p[1] !== 0);
        addBox(body, 0.95, 3.2, 0.95, -50 + p[0], 47.6, tz + p[1], matTrim);
        addSpire(body, -50 + p[0], 49.2, tz + p[1], isC ? 0.78 : 0.6, isC ? 5.6 : 4.0, matTrim, isC ? mat.gold : null);
      });
    });
    // West Front central bay tagged westShell (y=0..6.2 open portal for Monk!)
    addShellBox('westShell', 2.0, 18.5, 11.2, -50, 15.2, 0, matLime);
    addShellBox('westShell', 2.4, 12.2, 6.8, -50, 15.6, 0, matGlass);

    /* 2. NAVE (-46..-12), CHOIR (+4..+48) & DOUBLE TRANSEPTS (Authentic Flat Crossing — No Central Tower) */
    addShellBox('northShell', 34, 12.0, 1.3, -29, 6.0, -11.8, matLime);
    addShellBox('southShell', 34, 12.0, 1.3, -29, 6.0,  11.8, matLime);
    addShellBox('northShell', 34, 11.5, 1.1, -29, 17.75, -6.0, matLime);
    addShellBox('southShell', 34, 11.5, 1.1, -29, 17.75,  6.0, matLime);

    addShellBox('northShell', 44, 12.0, 1.3, 26, 6.0, -11.8, matLime);
    addShellBox('southShell', 44, 12.0, 1.3, 26, 6.0,  11.8, matLime);
    addShellBox('northShell', 44, 11.5, 1.1, 26, 17.75, -6.0, matLime);
    addShellBox('southShell', 44, 11.5, 1.1, 26, 17.75,  6.0, matLime);

    // East Front (+48) with Great Perpendicular East Window & flanking spirelets
    addBox(body, 1.8, 24, 24.4, 48, 12, 0, matLime);
    addBox(body, 2.2, 14.5, 7.6, 48, 12.2, 0, matGlass);
    [-12.0, 12.0].forEach(function (ez) {
      addBox(body, 2.0, 25, 2.0, 48.2, 12.5, ez, matTrim);
      addSpire(body, 48.2, 25, ez, 1.25, 6.2, matTrim, mat.gold);
    });

    // Main Transepts (x=-4, z=-26..+26) & Eastern Choir Transepts (x=+28, z=-19..+19)
    addBox(body, 15, 23.5, 1.5, -4, 11.75, -26, matLime);
    addBox(body, 15, 23.5, 1.5, -4, 11.75,  26, matLime);
    addBox(body, 1.3, 23.5, 14, -11.5, 11.75, -19, matLime);
    addBox(body, 1.3, 23.5, 14,   3.5, 11.75, -19, matLime);
    addBox(body, 1.3, 23.5, 14, -11.5, 11.75,  19, matLime);
    addBox(body, 1.3, 23.5, 14,   3.5, 11.75,  19, matLime);

    addBox(body, 12, 23.5, 1.4, 28, 11.75, -19, matLime);
    addBox(body, 12, 23.5, 1.4, 28, 11.75,  19, matLime);
    addBox(body, 1.3, 23.5, 7.5, 22, 11.75, -15.2, matLime);
    addBox(body, 1.3, 23.5, 7.5, 34, 11.75, -15.2, matLime);
    addBox(body, 1.3, 23.5, 7.5, 22, 11.75,  15.2, matLime);
    addBox(body, 1.3, 23.5, 7.5, 34, 11.75,  15.2, matLime);

    // Authentic Low Flat Crossing Stub (y = 23.5..28.5m)
    addBox(body, 14.8, 5.2, 14.8, -4, 26.1, 0, matTrim);

    /* 3. EXTRUDED GABLE ROOFS & INTERIOR (Percy Tomb, Frith Stool & St John's Tomb) */
    const nRoof = createGableRoof(34, 12.6, 5.8, mat.lead); nRoof.position.set(-29, 23.5, 0); roof.add(nRoof);
    const cRoof = createGableRoof(44, 12.6, 5.8, mat.lead); cRoof.position.set(26, 23.5, 0); roof.add(cRoof);
    const wTRoof = createGableRoof(52, 15.4, 5.6, mat.lead); wTRoof.rotation.y = Math.PI / 2; wTRoof.position.set(-4, 23.5, 0); roof.add(wTRoof);
    const eTRoof = createGableRoof(38, 12.4, 5.2, mat.lead); eTRoof.rotation.y = Math.PI / 2; eTRoof.position.set(28, 23.5, 0); roof.add(eTRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(34, 5.8, 2.8, s, mat.lead); na.position.set(-29, 12.0, s * 6.0); roof.add(na);
      const ca = createLeanToRoof(44, 5.8, 2.8, s, mat.lead); ca.position.set(26, 12.0, s * 6.0); roof.add(ca);
    });

    for (let x = -42; x <= 42; x += 6.6) {
      if (Math.abs(x + 4) < 8 || Math.abs(x - 28) < 7) continue;
      [-5.8, 5.8].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.80, 12.0, 12), matTrim);
        p.position.set(x, 6.0, z); body.add(p);
      });
      body.add(createRibArch([x, 12.0, -5.8], [x, 22.8, 0], [x, 12.0, 5.8], 0.24, matTrim));
    }

    // Choir Stalls, High Altar, Ornate PERCY TOMB (North Sanctuary, x=+33, z=-5.6) & Frith Stool
    addBox(body, 18, 2.6, 1.5, 14, 1.3, -4.8, matOak);
    addBox(body, 18, 2.6, 1.5, 14, 1.3,  4.8, matOak);
    addBox(body, 2.2, 1.25, 4.8, 35, 0.92, 0, mat.crimson);
    addBox(body, 0.24, 3.8, 0.24, 35.2, 3.5, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.8, 35.2, 4.4, 0, mat.gold);
    // Percy Tomb (c. 1340) with soaring carved ogee gable & gilded finials
    addBox(body, 3.6, 1.5, 1.6, 33, 1.05, -5.6, matLime);
    addBox(body, 3.8, 4.2, 1.8, 33, 3.8, -5.6, matTrim);
    addSpire(body, 33, 5.9, -5.6, 1.1, 3.2, mat.gold, null);
    // Frith Stool & St John's Nave Slab
    addBox(body, 1.1, 0.9, 1.0, 31, 0.75, 4.6, matTrim);
    addBox(body, 3.0, 0.14, 1.6, -24, 0.68, 0, mat.marble); // St John of Beverley's floor tomb

    addCandle(34.8, 2.3, -2.2, true, 2.8);
    addCandle(34.8, 2.3,  2.2, false);
    addCandle(33, 2.4, -5.6, true, 2.5);
    addCandle(-24, 2.0, 0, true, 2.1);
  }
});
