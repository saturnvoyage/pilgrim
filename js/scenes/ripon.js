/* ==========================================================================
   3D SCENE MODULE: Ripon Cathedral, North Yorkshire (1:1m Limestone)
   - Houses St Wilfrid's AD 672 Anglo-Saxon Relic Crypt — the oldest intact
     cathedral fabric in England!
   - Pure Early English Triple-Towered Silhouette: broad 1220 West Front with
     two tiers of 5 lancets framed by Twin 34m Western Towers + 34m Central
     Crossing Tower, all crowned with corner pinnacle spirelets & leaded caps
   - Interior: Subterranean AD 672 St Wilfrid's Crypt (exposed cleanly via
     cryptFloor ghosting!), 15th-century Stone Pulpitum Choir Screen, &
     carved medieval Choir Stalls with famous misericords
   - Non-destructive scene-aware wall transparency + St Wilfrid & Archbishop
     Roger of Pont l'Évêque medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('ripon', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -58, z: 0, yaw: 0, boundsX: [-68, 56], boundsZ: [-42, 42] },
  viewpoints: {
    aerial: { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 168, target: [0, 10, 2],    ghost: null },
    west:   { label: '1220 West Front',     theta: -2.42, phi: 1.15, radius: 102, target: [-36, 16, 2],  ghost: null },
    nave:   { label: 'Nave & Pulpitum',     theta: -2.56, phi: 1.26, radius: 44,  target: [-14, 9, 0],   ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    choir:  { label: 'Choir & Misericords', theta: -2.46, phi: 1.24, radius: 36,  target: [24, 6, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    crypt:  { label: "AD 672 Wilfrid's Crypt",theta: -2.35, phi: 1.24, radius: 24,target: [0, -2.5, 0],  ghost: { shells: ['southShell', 'cryptFloor'], roof: true, opacity: 0.12 } }
  },
  saints: [
    {
      shortName: 'St Wilfrid',
      name: 'St Wilfrid of Ripon & Hexham',
      era: 'c. AD 633 – 709 · Abbot of Ripon & Builder of the AD 672 Crypt',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M26,45 L26,39 A6,6 0 0,1 38,39 L38,45 Z" fill="none" stroke="#e0b44c" stroke-width="1.6"/>',
      bio: 'Before building Hexham, St Wilfrid raised a stone basilica at Ripon in AD 672 with a subterranean stone relic crypt inspired by the Roman catacombs. For over 1,350 years, pilgrims have descended into its barrel-vaulted silence.',
      quotes: [
        {
          text: 'At Ripon he built from the ground up a basilica of dressed stone, with columns and porticos and a vaulted crypt beneath the altar.',
          source: 'Stephen of Ripon, Life of St Wilfrid, ch. 17'
        }
      ]
    },
    {
      shortName: 'Abp Roger',
      name: 'Archbishop Roger of Pont l’Évêque',
      era: 'd. AD 1181 · Builder of Ripon’s Transitional Gothic Minster',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M32,34 L32,46 M27,39 L37,39" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Archbishop of York who commenced the surviving stone Minster over St Wilfrid’s Saxon crypt around 1160, introducing early French Gothic arches to northern England.',
      quotes: [
        {
          text: 'Preserving Wilfrid’s ancient underground sanctuary intact, he raised a triple-towered minster above the Skell.',
          source: 'Ripon Minster Fabric Chronicle'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#ddd3be', 'rgba(82,72,56,0.25)', 4, 4), roughness: 0.85 });
    const matTrim  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c4b89f', 'rgba(68,58,44,0.30)', 3, 3), roughness: 0.89 });
    const matOak   = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matGlass = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Floor split so central Crypt Floor Plate ghosts cleanly to reveal AD 672 Crypt */
    addBox(body, 36, 0.55, 26, -26, 0.28, 0, matTrim);
    addShellBox('cryptFloor', 18, 0.55, 22, 0, 0.28, 0, matTrim);
    addBox(body, 38, 0.55, 22, 27, 0.28, 0, matTrim);
    addBox(body, 14, 0.55, 42, 0, 0.28, 0, matTrim);

    /* 1. SUBTERRANEAN AD 672 ST WILFRID'S CRYPT (Directly Beneath the Crossing, y = -4.6..-0.3m) */
    const crypt = new THREE.Group(); crypt.position.set(0, -4.6, 0);
    addBox(crypt, 10, 0.4, 6.8, 0, 0.2, 0, matTrim);
    addBox(crypt, 10, 3.9, 0.7, 0, 1.95, -3.1, matStone);
    addBox(crypt, 10, 3.9, 0.7, 0, 1.95,  3.1, matStone);
    addBox(crypt, 0.7, 3.9, 6.8, 4.7, 1.95, 0, matStone);
    addBox(crypt, 1.4, 1.0, 2.4, 3.2, 0.7, 0, matTrim);
    addBox(crypt, 0.8, 0.6, 1.2, 3.2, 1.45, 0, mat.gold); // St Wilfrid reliquary
    body.add(crypt);
    addCandle(2.4, -2.6, -1.0, true, 3.2);
    addCandle(2.4, -2.6,  1.0, false);

    /* 2. TRIPLE-TOWERED SILHOUETTE: 34m Central Tower & 34m Twin Western Towers w/ Spirelets */
    addBox(body, 13.4, 15, 13.4, 0, 26.5, 0, matStone);
    addBox(body, 14.2, 1.0, 14.2, 0, 34.2, 0, matTrim);
    [[-6.5,-6.5],[6.5,-6.5],[-6.5,6.5],[6.5,6.5]].forEach(function (c) {
      addSpire(body, c[0], 34.8, c[1], 0.92, 5.2, matTrim, mat.gold);
    });

    [-11.2, 11.2].forEach(function (tz) {
      addBox(body, 9.2, 34, 9.2, -42, 17, tz, matStone);
      [12, 22, 34].forEach(function (sy) { addBox(body, 9.8, 0.8, 9.8, -42, sy, tz, matTrim); });
      [[-4.2,-4.2],[4.2,-4.2],[-4.2,4.2],[4.2,4.2]].forEach(function (p) {
        addSpire(body, -42 + p[0], 34.5, tz + p[1], 0.76, 4.8, matTrim, mat.gold);
      });
    });
    // Pure Early English 1220 West Front (two tiers of 5 lancets, open West Portal for Monk!)
    addShellBox('westShell', 1.8, 17.5, 13.2, -42, 14.8, 0, matStone);
    for (let lz = -4.2; lz <= 4.2; lz += 2.1) {
      addShellBox('westShell', 2.2, 5.0, 1.1, -42, 10.2, lz, matGlass);
      addShellBox('westShell', 2.2, 5.2, 1.1, -42, 16.5, lz, matGlass);
    }

    /* 3. WIDE PERPENDICULAR NAVE (-38..-7), TRANSEPTS & CHOIR (+7..+44) */
    addShellBox('northShell', 31, 11.2, 1.3, -22.5, 5.6, -12.8, matStone);
    addShellBox('southShell', 31, 11.2, 1.3, -22.5, 5.6,  12.8, matStone);
    addShellBox('northShell', 31, 9.8, 1.1, -22.5, 16.1, -6.2, matStone);
    addShellBox('southShell', 31, 9.8, 1.1, -22.5, 16.1,  6.2, matStone);

    addShellBox('northShell', 37, 11.2, 1.3, 25.5, 5.6, -10.8, matStone);
    addShellBox('southShell', 37, 11.2, 1.3, 25.5, 5.6,  10.8, matStone);
    addShellBox('northShell', 37, 9.8, 1.1, 25.5, 16.1, -5.6, matStone);
    addShellBox('southShell', 37, 9.8, 1.1, 25.5, 16.1,  5.6, matStone);

    addBox(body, 1.6, 21, 22.2, 44, 10.5, 0, matStone);
    addBox(body, 2.0, 12.8, 7.6, 44, 11.0, 0, matGlass); // Great 7-light East Window

    addBox(body, 13.5, 20.5, 1.4, 0, 10.25, -21, matStone);
    addBox(body, 13.5, 20.5, 1.4, 0, 10.25,  21, matStone);
    addBox(body, 1.3, 20.5, 9, -6.8, 10.25, -16.5, matStone);
    addBox(body, 1.3, 20.5, 9,  6.8, 10.25, -16.5, matStone);
    addBox(body, 1.3, 20.5, 9, -6.8, 10.25,  16.5, matStone);
    addBox(body, 1.3, 20.5, 9,  6.8, 10.25,  16.5, matStone);

    /* 4. EXTRUDED GABLE ROOFS & INTERIOR (15th-Century Pulpitum, Choir Stalls & High Altar) */
    const nRoof = createGableRoof(31, 13.0, 5.4, mat.lead); nRoof.position.set(-22.5, 21, 0); roof.add(nRoof);
    const cRoof = createGableRoof(37, 11.8, 5.2, mat.lead); cRoof.position.set(25.5, 21, 0); roof.add(cRoof);
    const tRoof = createGableRoof(42.2, 14.0, 5.2, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 20.5, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(31, 6.8, 3.0, s, mat.lead); na.position.set(-22.5, 11.2, s * 6.2); roof.add(na);
      const ca = createLeanToRoof(37, 5.4, 2.6, s, mat.lead); ca.position.set(25.5, 11.2, s * 5.6); roof.add(ca);
    });

    // 15th-century Stone Pulpitum Choir Screen (x = +7.2) with open archway for Monk
    addBox(body, 2.2, 7.2, 3.8, 7.2, 3.6, -3.8, matTrim);
    addBox(body, 2.2, 7.2, 3.8, 7.2, 3.6,  3.8, matTrim);
    addBox(body, 2.2, 2.0, 4.0, 7.2, 6.2, 0, matTrim);

    addBox(body, 20, 2.8, 1.6, 22, 1.4, -4.6, matOak);
    addBox(body, 20, 2.8, 1.6, 22, 1.4,  4.6, matOak);
    addBox(body, 2.2, 1.25, 4.6, 38, 0.92, 0, mat.crimson);
    addBox(body, 0.22, 3.6, 0.22, 38.2, 3.3, 0, mat.gold);
    addBox(body, 0.22, 0.22, 1.7, 38.2, 4.2, 0, mat.gold);

    addCandle(37.8, 2.3, -2.1, true, 2.8);
    addCandle(37.8, 2.3,  2.1, false);
    addCandle(-22, 4.0, 0, true, 2.0);
  }
});
