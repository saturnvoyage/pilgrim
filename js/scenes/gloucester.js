/* ==========================================================================
   3D SCENE MODULE: Gloucester Cathedral, Gloucestershire (1:1m Massing)
   - Iconic 68.5m Perpendicular Central Crossing Tower with pierced openwork
     battlements & 4 tall filigree corner pinnacles (zero cones)
   - Massive towering cylindrical Norman Nave Piers (9.3m tall!) contrasted with
     the soaring Perpendicular Choir (birthplace of English Perpendicular)
   - Colossal Great East Window (Crécy Window, c. 1350 — 24m x 11m stained glass)
   - World's Earliest Fan-Vaulted Great Cloister (1351-1412) on the NORTH side
     with monk's carrels & Lavatorium
   - Tomb of King Edward II (North Choir Ambulatory) & East Lady Chapel
   - Non-destructive scene-aware wall transparency + St Peter & Abbot Serlo
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('gloucester', {
  defaultViewpoint: 'tower',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -72, z: 0, yaw: 0, boundsX: [-82, 76], boundsZ: [-64, 48] },
  viewpoints: {
    aerial:   { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 215, target: [4, 12, -10],  ghost: null },
    tower:    { label: '68.5m Tower & South', theta: -2.28, phi: 1.14, radius: 138, target: [-4, 28, 4],   ghost: null },
    cloister: { label: 'Fan-Vault Cloister',  theta: -0.78, phi: 1.08, radius: 82,  target: [-26, 8, -34], ghost: null },
    nave:     { label: 'Giant Norman Piers',  theta: -2.56, phi: 1.26, radius: 52,  target: [-30, 10, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    choir:    { label: 'Crécy East Window',   theta: -2.48, phi: 1.24, radius: 44,  target: [28, 10, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    edward2:  { label: 'Edward II & Lady Ch.',theta: -2.42, phi: 1.24, radius: 36,  target: [46, 6, -4],   ghost: { shells: ['southShell', 'ladyShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Peter',
      name: 'St Peter, Patron of Gloucester Abbey',
      era: 'AD 681 Foundation · Benedictine Abbey of St Peter at Gloucester',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M27,45 L37,35 M37,45 L27,35" stroke="#e0b44c" stroke-width="1.9"/>',
      bio: 'Founded in AD 681 by Osric of the Hwicce and dedicated to St Peter, Gloucester’s Benedictine abbey became the cradle of English Perpendicular Gothic and home to the world’s earliest stone fan vaults.',
      quotes: [
        {
          text: 'Upon this rock I will build My Church.',
          source: 'Gospel of St Matthew 16:18'
        }
      ]
    },
    {
      shortName: 'Abbot Serlo',
      name: 'Abbot Serlo of Gloucester',
      era: 'd. AD 1104 · Builder of the Norman Nave & Crypt',
      robeColor: '#23201e',
      headgear: 'mitre',
      mitreColor: '#692842',
      emblemSvg: '<path d="M28,45 L28,35 L36,35 L36,45" fill="none" stroke="#e0b44c" stroke-width="1.6"/>',
      bio: 'Appointed by William the Conqueror when only two monks remained at Gloucester, Abbot Serlo revitalised the monastery into a thriving community of a hundred Benedictines and laid the foundation of the monumental Norman nave in 1089.',
      quotes: [
        {
          text: 'He found a house nearly desolate and left behind towering stone pillars worthy of eternity.',
          source: 'Historia Monasterii Sancti Petri Gloucestriae'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matCotswold = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd1b2', 'rgba(84,68,46,0.24)', 4, 4), roughness: 0.85 });
    const matTrim     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7b694', 'rgba(72,56,36,0.30)', 3, 3), roughness: 0.89 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matCrecy    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdfa038, emissiveIntensity: 0.50, roughness: 0.18 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd69630, emissiveIntensity: 0.42, roughness: 0.2 });

    /* Paving Footprint (~130m E-W: x = -60..+70, 48m N-S) */
    addBox(body, 130, 0.6, 25, 5, 0.3, 0, matTrim);
    addBox(body, 16, 0.6, 48, 0, 0.3, 0, matTrim);

    /* 1. 68.5m PERPENDICULAR CENTRAL CROSSING TOWER (Openwork Crown & 4 Filigree Pinnacles — Zero Cones) */
    addBox(body, 14.8, 39, 14.8, 0, 44.5, 0, matCotswold);
    [44, 62].forEach(function (sy) { addBox(body, 15.8, 1.2, 15.8, 0, sy, 0, matTrim); });
    // Pierced battlement parapet & 4 tall openwork corner pinnacles rising to 68.5m!
    for (let k = -6; k <= 6; k += 3) {
      addBox(body, 1.2, 2.6, 0.8, k, 64.5, -7.2, matTrim);
      addBox(body, 1.2, 2.6, 0.8, k, 64.5,  7.2, matTrim);
      addBox(body, 0.8, 2.6, 1.2, -7.2, 64.5, k, matTrim);
      addBox(body, 0.8, 2.6, 1.2,  7.2, 64.5, k, matTrim);
    }
    [[-7.2,-7.2],[7.2,-7.2],[-7.2,7.2],[7.2,7.2]].forEach(function (c) {
      addBox(body, 1.7, 44, 1.7, c[0], 45, c[1], matTrim);
      addSpire(body, c[0], 67, c[1], 1.18, 8.6, matTrim, mat.gold);
    });
    [-7.5, 7.5].forEach(function (s) {
      [-2.8, 2.8].forEach(function (o) {
        addBox(body, 2.4, 15, 0.45, o, 53, s, matGlass);
        addBox(body, 0.45, 15, 2.4, s, 53, o, matGlass);
      });
    });

    /* 2. NORMAN NAVE (-60..-8), HIGHER PERPENDICULAR CHOIR (+8..+42) & EAST LADY CHAPEL (+42..+69) */
    addShellBox('northShell', 52, 12.5, 1.4, -34, 6.25, -12.2, matCotswold);
    addShellBox('southShell', 52, 12.5, 1.4, -34, 6.25,  12.2, matCotswold);
    addShellBox('northShell', 52, 10.5, 1.2, -34, 17.75, -6.2, matCotswold);
    addShellBox('southShell', 52, 10.5, 1.2, -34, 17.75,  6.2, matCotswold);

    // Taller Perpendicular Choir (+8..+42, rising to 27.5m to frame the colossal Crécy East Window!)
    addShellBox('northShell', 34, 13.5, 1.4, 25, 6.75, -12.2, matCotswold);
    addShellBox('southShell', 34, 13.5, 1.4, 25, 6.75,  12.2, matCotswold);
    addShellBox('northShell', 34, 14.0, 1.2, 25, 20.5, -6.2, matCotswold);
    addShellBox('southShell', 34, 14.0, 1.2, 25, 20.5,  6.2, matCotswold);

    // Colossal Great East Window (Crécy Window, x = +42, 24m tall x 11m wide!)
    addBox(body, 1.8, 27.5, 24.8, 42, 13.75, 0, matCotswold);
    addBox(body, 2.3, 22.5, 10.8, 42, 14.2, 0, matCrecy);

    // Projecting Perpendicular Lady Chapel (+42..+69)
    addShellBox('ladyShell', 27, 15.5, 1.2, 55.5, 7.75, -6.4, matCotswold);
    addShellBox('ladyShell', 27, 15.5, 1.2, 55.5, 7.75,  6.4, matCotswold);
    addShellBox('ladyShell', 1.4, 15.5, 13.6, 69, 7.75, 0, matCotswold);
    addShellBox('ladyShell', 1.7, 11.2, 8.2, 69, 8.6, 0, matCrecy);
    for (let lx = 46.5; lx <= 64.5; lx += 6.0) {
      addShellBox('ladyShell', 3.8, 10.5, 1.45, lx, 8.6, -6.4, matGlass);
      addShellBox('ladyShell', 3.8, 10.5, 1.45, lx, 8.6,  6.4, matGlass);
    }

    // West Front (-60, open West Portal for Monk!) & Transepts (z = -24..+24)
    addShellBox('westShell', 1.8, 23, 8.8, -60, 11.5, -7.8, matCotswold);
    addShellBox('westShell', 1.8, 23, 8.8, -60, 11.5,  7.8, matCotswold);
    addShellBox('westShell', 1.8, 16.8, 6.8, -60, 14.6, 0, matCotswold);
    addShellBox('westShell', 2.2, 11.2, 6.4, -60, 14.8, 0, matGlass);
    // South Porch projecting from West Nave
    addBox(body, 7.2, 10.5, 5.4, -48, 5.25, 15.2, matTrim);

    addBox(body, 15, 25, 1.5, 0, 12.5, -24, matCotswold);
    addBox(body, 15, 25, 1.5, 0, 12.5,  24, matCotswold);
    addBox(body, 1.3, 25, 12, -7.5, 12.5, -18, matCotswold);
    addBox(body, 1.3, 25, 12,  7.5, 12.5, -18, matCotswold);
    addBox(body, 1.3, 25, 12, -7.5, 12.5,  18, matCotswold);
    addBox(body, 1.3, 25, 12,  7.5, 12.5,  18, matCotswold);

    /* 3. WORLD'S EARLIEST FAN-VAULTED GREAT CLOISTER (NORTH SIDE, 44m x 44m) */
    const clX = -28, clZ = -34, ch = 22;
    addBox(body, 44, 5.2, 4.4, clX, 2.6, clZ - ch + 2.2, matCotswold);
    addBox(body, 44, 5.2, 4.4, clX, 2.6, clZ + ch - 2.2, matCotswold);
    addBox(body, 4.4, 5.2, 44, clX - ch + 2.2, 2.6, clZ, matCotswold);
    addBox(body, 4.4, 5.2, 44, clX + ch - 2.2, 2.6, clZ, matCotswold);
    addBox(body, 45, 0.7, 4.7, clX, 5.4, clZ - ch + 2.2, mat.lead);
    addBox(body, 45, 0.7, 4.7, clX, 5.4, clZ + ch - 2.2, mat.lead);
    addBox(body, 4.7, 0.7, 45, clX - ch + 2.2, 5.4, clZ, mat.lead);
    addBox(body, 4.7, 0.7, 45, clX + ch - 2.2, 5.4, clZ, mat.lead);
    // Projecting North Lavatorium wash-house inside Cloister Garth
    addBox(body, 11, 5.0, 4.2, clX, 2.5, clZ - ch + 6.4, matTrim);

    /* 4. EXTRUDED GABLE ROOFS & INTERIOR (Giant Norman Drum Piers, Choir & Edward II Tomb) */
    const nRoof = createGableRoof(52, 13.0, 5.8, mat.lead); nRoof.position.set(-34, 23, 0); roof.add(nRoof);
    const cRoof = createGableRoof(34, 13.0, 6.2, mat.lead); cRoof.position.set(25, 27.5, 0); roof.add(cRoof);
    const lRoof = createGableRoof(27.2, 13.4, 3.8, mat.lead); lRoof.position.set(55.5, 15.5, 0); roof.add(lRoof);
    const tRoof = createGableRoof(48, 15.4, 5.8, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 25, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(52, 6.0, 3.0, s, mat.lead); na.position.set(-34, 12.5, s * 6.2); roof.add(na);
      const ca = createLeanToRoof(34, 6.0, 3.0, s, mat.lead); ca.position.set(25, 13.5, s * 6.2); roof.add(ca);
    });

    // Giant Cylindrical Norman Nave Drum Piers (9.3m tall, 1.35m radius!)
    for (let x = -54; x <= -12; x += 7.0) {
      [-6.0, 6.0].forEach(function (z) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.34, 10.5, 16), matCotswold);
        drum.position.set(x, 5.25, z); drum.castShadow = true; body.add(drum);
      });
      body.add(createRibArch([x, 11.0, -6.0], [x, 22.4, 0], [x, 11.0, 6.0], 0.26, matTrim));
    }
    // Choir Stalls, High Altar & Canopied Tomb of King Edward II (North Choir Ambulatory, x = +30, z = -6.2)
    addBox(body, 20, 2.8, 1.5, 20, 1.4, -5.0, matOak);
    addBox(body, 20, 2.8, 1.5, 20, 1.4,  5.0, matOak);
    addBox(body, 2.2, 1.3, 5.0, 36, 0.95, 0, mat.crimson);
    addBox(body, 0.24, 3.8, 0.24, 36.2, 3.5, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.8, 36.2, 4.4, 0, mat.gold);

    // Ornate Canopied Alabaster Tomb of King Edward II (d. 1327)
    addBox(body, 3.2, 1.6, 1.6, 30, 1.1, -6.2, matCotswold);
    addBox(body, 3.4, 2.8, 1.8, 30, 3.4, -6.2, matTrim);
    addBox(body, 3.4, 0.25, 1.8, 30, 4.9, -6.2, mat.gold);

    // Lady Chapel Altar
    addBox(body, 1.8, 1.15, 4.0, 65.5, 0.9, 0, mat.crimson);

    addCandle(35.8, 2.4, -2.3, true, 2.8);
    addCandle(35.8, 2.4,  2.3, false);
    addCandle(30, 2.4, -6.2, true, 2.5);
    addCandle(65.2, 2.2, 0, true, 2.4);
    addCandle(-34, 4.2, 0, true, 2.1);
    addCandle(clX, 3.4, clZ, true, 2.0);
  }
});
