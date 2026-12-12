/* ==========================================================================
   3D SCENE MODULE: Winchester Cathedral, Hampshire (1:1m Quarr Limestone)
   - Longest medieval Gothic cathedral in Europe (~170m overall E-W length!)
   - Low, massive 46m Square Norman Crossing Tower (flat crenellated parapet)
   - Monumental Perpendicular West Front (no western towers — flanked by twin
     octagonal stair pinnacles & colossal Great West Window mosaic)
   - 12-bay Perpendicular Nave remodelled by William of Wykeham (with Lierne
     vaulting & Wykeham's Chantry Chapel), huge Norman Transepts
   - 15th-century Great Screen (reredos) behind High Altar, Anglo-Saxon Royal
     Mortuary Chests, Retrochoir with gilded Shrine of St Swithun & Lady Chapel
   - Non-destructive scene-aware wall transparency + St Swithun & William of
     Wykeham medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('winchester', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -96, z: 0, yaw: 0, boundsX: [-108, 86], boundsZ: [-58, 58] },
  viewpoints: {
    aerial: { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 255, target: [-4, 10, 4],  ghost: null },
    west:   { label: 'West Front',          theta: -2.42, phi: 1.15, radius: 132, target: [-72, 18, 4], ghost: null },
    tower:  { label: 'Norman Tower',        theta: -2.28, phi: 1.14, radius: 128, target: [0, 18, 4],   ghost: null },
    nave:   { label: "Europe's Longest Nave",theta: -2.58, phi: 1.26, radius: 64, target: [-44, 11, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    altar:  { label: 'Great Screen & Chests',theta: -2.48, phi: 1.24, radius: 40, target: [26, 7, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    shrine: { label: "St Swithun's Shrine", theta: -2.44, phi: 1.24, radius: 34,  target: [50, 5, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Swithun',
      name: 'St Swithun, Bishop of Winchester',
      era: 'c. AD 800 – 863 · Humble Bishop of Wessex',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<circle cx="28" cy="44" r="1.4" fill="#7fa7cf"/><circle cx="32" cy="45" r="1.4" fill="#7fa7cf"/><circle cx="36" cy="44" r="1.4" fill="#7fa7cf"/><path d="M32,35 L32,42" stroke="#e0b44c" stroke-width="1.6"/>',
      bio: 'Bishop of Winchester and counsellor to King Æthelwulf who asked on his deathbed to be buried outdoors in the churchyard where passers-by might tread and rain fall upon his grave. Translated inside the Old Minster in 971, his Retrochoir shrine became the starting point of the Pilgrims’ Way to Canterbury.',
      quotes: [
        {
          text: 'Bury me outside the church in a humble place where the feet of passers-by and the raindrops from the eaves may fall upon my grave.',
          source: 'Wulfstan of Winchester, Narratio Metrica de Sancto Swithuno'
        }
      ]
    },
    {
      shortName: 'Wykeham',
      name: 'Bishop William of Wykeham',
      era: 'AD 1324 – 1404 · Architect of the Nave & Founder of Winchester College',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M27,44 L32,35 L37,44" fill="none" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Chancellor of England and Bishop of Winchester who transformed the massive Norman nave into soaring Perpendicular Gothic and founded both Winchester College and New College, Oxford. His chantry chapel stands between the nave piers.',
      quotes: [
        {
          text: 'Manners makyth man.',
          source: 'Motto of William of Wykeham'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matQuarr  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#e2dcd0', 'rgba(84,78,68,0.22)', 4, 4), roughness: 0.84 });
    const matTrim   = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c8c0b2', 'rgba(72,66,58,0.28)', 3, 3), roughness: 0.88 });
    const matOak    = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matWestMosaic = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdca038, emissiveIntensity: 0.48, roughness: 0.2 });
    const matGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd69630, emissiveIntensity: 0.42, roughness: 0.2 });

    /* Paving Footprint (~170m E-W: x = -88..+82, 64m N-S) */
    addBox(body, 170, 0.6, 27, -3, 0.3, 0, matTrim);
    addBox(body, 22, 0.6, 64, 0, 0.3, 0, matTrim);

    /* 1. LOW MASSIVE SQUARE NORMAN CROSSING TOWER (46m High — Flat Battlements, Zero Cones) */
    addBox(body, 18.5, 21, 18.5, 0, 35.5, 0, matQuarr);
    addBox(body, 19.4, 1.2, 19.4, 0, 46.2, 0, matTrim);
    [-9.3, 9.3].forEach(function (s) {
      [-4.2, 0, 4.2].forEach(function (o) {
        addBox(body, 2.2, 8.2, 0.45, o, 36.5, s, matGlass);
        addBox(body, 0.45, 8.2, 2.2, s, 36.5, o, matGlass);
      });
    });

    /* 2. EUROPE'S LONGEST GOTHIC NAVE (x = -88..-10, 78m), PRESBYTERY (+10..+38), RETROCHOIR (+38..+64) & LADY CHAPEL (+64..+82) */
    addShellBox('northShell', 78, 13.5, 1.4, -49, 6.75, -13.2, matQuarr);
    addShellBox('southShell', 78, 13.5, 1.4, -49, 6.75,  13.2, matQuarr);
    addShellBox('northShell', 78, 12.5, 1.2, -49, 19.75, -6.6, matQuarr);
    addShellBox('southShell', 78, 12.5, 1.2, -49, 19.75,  6.6, matQuarr);

    addShellBox('northShell', 28, 13.5, 1.4, 24, 6.75, -13.2, matQuarr);
    addShellBox('southShell', 28, 13.5, 1.4, 24, 6.75,  13.2, matQuarr);
    addShellBox('northShell', 28, 12.5, 1.2, 24, 19.75, -6.6, matQuarr);
    addShellBox('southShell', 28, 12.5, 1.2, 24, 19.75,  6.6, matQuarr);

    // Lower broad Retrochoir (+38..+64) & projecting Lady Chapel (+64..+82)
    addShellBox('northShell', 26, 13.5, 1.3, 51, 6.75, -13.2, matQuarr);
    addShellBox('southShell', 26, 13.5, 1.3, 51, 6.75,  13.2, matQuarr);
    addShellBox('northShell', 18, 13.5, 1.2, 73, 6.75, -6.4, matQuarr);
    addShellBox('southShell', 18, 13.5, 1.2, 73, 6.75,  6.4, matQuarr);
    addBox(body, 1.4, 13.8, 13.6, 82, 6.9, 0, matQuarr);
    addBox(body, 1.7, 9.2, 7.6, 82, 7.6, 0, matGlass);

    for (let x = -82; x <= 60; x += 7.2) {
      if (Math.abs(x) < 11) continue;
      addShellBox('northShell', 1.4, 14.2, 1.8, x, 7.1, -14.2, matTrim);
      addShellBox('southShell', 1.4, 14.2, 1.8, x, 7.1,  14.2, matTrim);
      if (x < 36) {
        addShellBox('northShell', 2.6, 6.2, 1.4, x, 20.0, -6.7, matGlass);
        addShellBox('southShell', 2.6, 6.2, 1.4, x, 20.0,  6.7, matGlass);
      }
    }

    /* 3. PERPENDICULAR WEST FRONT (x = -88 — NO Western Towers, Twin Octagonal Turrets & Shattered-Glass Window) */
    addShellBox('westShell', 2.0, 26, 9.4, -88, 13, -8.6, matQuarr);
    addShellBox('westShell', 2.0, 26, 9.4, -88, 13,  8.6, matQuarr);
    addShellBox('westShell', 2.0, 19.6, 8.2, -88, 16.2, 0, matQuarr); // y=0..6.4 open portal
    addShellBox('westShell', 2.4, 14.5, 7.6, -88, 16.5, 0, matWestMosaic);
    [-6.6, 6.6].forEach(function (tz) {
      const wt = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 34, 8), matTrim);
      wt.position.set(-88.4, 17, tz); body.add(wt);
      addSpire(body, -88.4, 34, tz, 1.55, 7.8, matQuarr, mat.gold);
    });

    /* 4. HUGE NORMAN TRANSEPTS (z = -32..+32) */
    addBox(body, 21, 25, 1.6, 0, 12.5, -32, matQuarr);
    addBox(body, 21, 25, 1.6, 0, 12.5,  32, matQuarr);
    addBox(body, 1.5, 25, 20, -10.5, 12.5, -22, matQuarr);
    addBox(body, 1.5, 25, 20,  10.5, 12.5, -22, matQuarr);
    addBox(body, 1.5, 25, 20, -10.5, 12.5,  22, matQuarr);
    addBox(body, 1.5, 25, 20,  10.5, 12.5,  22, matQuarr);

    /* 5. EXTRUDED GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(78, 14.2, 6.2, mat.lead); nRoof.position.set(-49, 26, 0); roof.add(nRoof);
    const pRoof = createGableRoof(28, 14.2, 6.2, mat.lead); pRoof.position.set(24, 26, 0); roof.add(pRoof);
    const rRoof = createGableRoof(26, 26.8, 4.4, mat.lead); rRoof.position.set(51, 13.5, 0); roof.add(rRoof);
    const lRoof = createGableRoof(18.2, 13.4, 3.6, mat.lead); lRoof.position.set(73, 13.5, 0); roof.add(lRoof);
    const tRoof = createGableRoof(64, 21.6, 6.0, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 25, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(78, 6.8, 3.2, s, mat.lead); na.position.set(-49, 13.5, s * 6.6); roof.add(na);
      const pa = createLeanToRoof(28, 6.8, 3.2, s, mat.lead); pa.position.set(24, 13.5, s * 6.6); roof.add(pa);
    });

    /* 6. INTERIOR: Wykeham's Nave & Chantry, Great Screen, Mortuary Chests & St Swithun's Shrine */
    for (let x = -80; x <= 34; x += 7.2) {
      if (Math.abs(x) < 11) continue;
      [-6.5, 6.5].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.0, 13.5, 12), matTrim);
        p.position.set(x, 6.75, z); body.add(p);
      });
      body.add(createRibArch([x, 13.5, -6.5], [x, 25.2, 0], [x, 13.5, 6.5], 0.26, matTrim));
    }
    // William of Wykeham's Chantry Chapel tucked into South Nave arcade (x = -46, z = +6.5)
    addBox(body, 6.4, 5.2, 3.2, -46, 2.6, 6.5, matTrim);

    // Choir Stalls, Anglo-Saxon Royal Mortuary Chests (atop Presbytery screens) & Towering Great Screen (+34)
    addBox(body, 22, 2.8, 1.6, 16, 1.4, -5.6, matOak);
    addBox(body, 22, 2.8, 1.6, 16, 1.4,  5.6, matOak);
    // 6 Painted Wooden Mortuary Chests of Wessex Kings (Egbert, Canute, Edmund)
    [16, 22, 28].forEach(function (mx) {
      [-6.4, 6.4].forEach(function (mz) {
        addBox(body, 1.8, 1.1, 0.9, mx, 4.6, mz, mat.crimson);
        addBox(body, 1.9, 0.2, 1.0, mx, 5.2, mz, mat.gold);
      });
    });

    // High Altar & 15th-century Great Screen Reredos (x = +34)
    addBox(body, 2.4, 1.3, 5.4, 30, 0.95, 0, mat.crimson);
    addBox(body, 1.8, 13.2, 11.4, 34, 6.6, 0, matQuarr);
    for (let r = 0; r < 3; r++) {
      for (let gz = -4.5; gz <= 4.5; gz += 1.5) {
        addBox(body, 0.3, 2.3, 0.7, 33.0, 3.4 + r * 3.3, gz, mat.gold);
      }
    }

    // Retrochoir & Modern Gilded-Bronze Canopy Shrine of St Swithun (x = +50)
    addBox(body, 5.6, 0.75, 4.6, 50, 0.68, 0, matTrim);
    addBox(body, 3.4, 1.5, 1.9, 50, 1.8, 0, mat.crimson);
    addBox(body, 3.6, 0.24, 2.1, 50, 2.7, 0, mat.gold);
    // Four slender gilt-bronze canopy posts around St Swithun's Shrine
    [[-1.8,-1.0],[1.8,-1.0],[-1.8,1.0],[1.8,1.0]].forEach(function (c) {
      addBox(body, 0.16, 4.6, 0.16, 50 + c[0], 3.2, c[1], mat.gold);
    });
    addBox(body, 3.9, 0.25, 2.3, 50, 5.5, 0, mat.gold);

    addCandle(48.0, 2.6, -1.3, true, 3.0);
    addCandle(48.0, 2.6,  1.3, false);
    addCandle(52.0, 2.6, -1.3, false);
    addCandle(52.0, 2.6,  1.3, false);
    addCandle(29.8, 2.4, -2.5, true, 2.7);
    addCandle(29.8, 2.4,  2.5, false);
    addCandle(-46, 4.4, 0, true, 2.1);
  }
});
