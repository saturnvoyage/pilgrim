/* ==========================================================================
   3D SCENE MODULE: Shrewsbury Abbey, Shropshire (1:1m Red Shropshire Sandstone)
   - Rich deep-red sandstone Benedictine Abbey beside the River Severn
   - Broad 34m 14th-century West Tower pierced by a colossal 7-light
     Perpendicular Great West Window & crowned with 4 corner spirelets
   - Massive cylindrical Norman Nave Piers, North Porch, Pearson Chancel &
     Shrine of St Winefride (whose relics were translated here in AD 1138)
   - Famous freestanding 14th-century Octagonal Stone Refectory Pulpit
     standing across the Abbey Foregate south of the church!
   - Non-destructive scene-aware wall transparency + St Winefride & Brother
     Prior Robert medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('shrewsbury', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -46, z: 0, yaw: 0, boundsX: [-56, 48], boundsZ: [-36, 46] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 148, target: [0, 9, 6],    ghost: null },
    west:    { label: 'Red West Tower',      theta: -2.38, phi: 1.14, radius: 88,  target: [-26, 15, 2], ghost: null },
    pulpit:  { label: 'Refectory Pulpit',    theta: 2.15,  phi: 1.16, radius: 34,  target: [-8, 3, 28],  ghost: null },
    nave:    { label: 'Norman Nave & Piers', theta: -2.56, phi: 1.26, radius: 42,  target: [-4, 8, 0],   ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    shrine:  { label: 'St Winefride Altar',  theta: -2.44, phi: 1.24, radius: 28,  target: [20, 5, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Winefride',
      name: 'St Winefride of Shrewsbury',
      era: 'Relics Translated AD 1138 · Patroness of Shrewsbury Abbey',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<path d="M26,42 Q30,38 34,42 T38,42" fill="none" stroke="#7fa7cf" stroke-width="1.6"/><circle cx="32" cy="36" r="2.2" fill="#e0b44c"/>',
      bio: 'In AD 1138 Prior Robert of Shrewsbury brought the relics of the Welsh martyr St Winefride from Gwytherin to Shrewsbury Abbey, making this red-sandstone Benedictine monastery a great medieval pilgrimage sanctuary.',
      quotes: [
        {
          text: 'Carried in solemn procession across the Severn, her shrine drew pilgrims from Wales and Mercia alike.',
          source: 'Prior Robert of Shrewsbury, Life & Translation of St Winefride (1140)'
        }
      ]
    },
    {
      shortName: 'Prior Robert',
      name: 'Prior Robert Pennant (Abbot of Shrewsbury)',
      era: 'd. c. AD 1168 · Biographer of St Winefride & Benedictine Scholar',
      robeColor: '#23201e',
      headgear: 'tonsure',
      emblemSvg: '<rect x="26" y="37" width="12" height="9" rx="1" fill="#f3e6c8" stroke="#8b2635" stroke-width="1.1"/>',
      bio: 'Prior and later Abbot of Shrewsbury who wrote the first Latin Life of St Winefride and oversaw the monastery’s golden age of Benedictine hospitality and scholarship beside the River Severn.',
      quotes: [
        {
          text: 'Let every guest who crosses the Severn bridge be received as Christ Himself.',
          source: 'Rule of St Benedict, ch. 53 (Shrewsbury Abbey Tradition)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matRedSand  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#a95d46', 'rgba(54,26,18,0.34)', 4, 4), roughness: 0.88 });
    const matDarkRed  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#8c4936', 'rgba(42,20,14,0.38)', 3, 3), roughness: 0.91 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('west'), emissive: 0xdc9a36, emissiveIntensity: 0.45, roughness: 0.2 });

    /* River Severn bending west of the Abbey */
    const severn = new THREE.Mesh(new THREE.PlaneGeometry(24, 520), mat.water);
    severn.rotation.x = -Math.PI / 2; severn.position.set(-76, 0.08, 0); severn.rotation.z = 0.22; scene.add(severn);

    addBox(body, 64, 0.5, 22, -2, 0.25, 0, matDarkRed);

    /* 1. BROAD 34m RED SANDSTONE WEST TOWER (x = -30) + COLOSSAL 7-LIGHT WEST WINDOW */
    addBox(body, 11.4, 31, 3.4, -30, 15.5, -4.2, matRedSand);
    addBox(body, 11.4, 31, 3.4, -30, 15.5,  4.2, matRedSand);
    addBox(body, 11.4, 25.2, 5.2, -30, 18.4, 0, matRedSand); // Open West Portal y=0..5.8
    addBox(body, 0.6, 13.5, 6.2, -35.8, 15.5, 0, matGlass);  // Colossal 7-light Great West Window!
    [12, 22, 31].forEach(function (sy) { addBox(body, 12.0, 0.85, 12.0, -30, sy, 0, matDarkRed); });
    [[-5.4,-5.4],[5.4,-5.4],[-5.4,5.4],[5.4,5.4]].forEach(function (p) {
      addBox(body, 1.15, 2.8, 1.15, -30 + p[0], 32.4, p[1], matDarkRed);
      addSpire(body, -30 + p[0], 33.8, p[1], 0.8, 4.6, matRedSand, mat.gold);
    });

    /* 2. NORMAN NAVE (-24..+6), NORTH PORCH & PEARSON CHANCEL (+6..+28) */
    addShellBox('westShell', 1.4, 15.6, 21, -24.2, 7.8, 0, matRedSand);
    addShellBox('northShell', 52, 9.8, 1.3, 2, 4.9, -10.2, matRedSand);
    addShellBox('southShell', 52, 9.8, 1.3, 2, 4.9,  10.2, matRedSand);
    addShellBox('northShell', 52, 6.2, 1.1, 2, 12.9, -5.2, matRedSand);
    addShellBox('southShell', 52, 6.2, 1.1, 2, 12.9,  5.2, matRedSand);
    // Two-storey North Porch
    addBox(body, 6.8, 9.8, 5.2, -16, 4.9, -13.2, matRedSand);

    addBox(body, 1.5, 16.0, 21.2, 28, 8.0, 0, matRedSand);
    addBox(body, 1.9, 10.2, 6.2, 28, 8.4, 0, matGlass);

    for (let x = -18; x <= 22; x += 6.2) {
      addShellBox('northShell', 2.4, 5.0, 1.5, x, 5.2, -10.2, matGlass);
      addShellBox('southShell', 2.4, 5.0, 1.5, x, 5.2,  10.2, matGlass);
      [-5.0, 5.0].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 9.8, 14), matDarkRed);
        p.position.set(x, 4.9, z); body.add(p);
      });
      body.add(createRibArch([x, 9.8, -5.0], [x, 15.4, 0], [x, 9.8, 5.0], 0.24, matDarkRed));
    }

    /* 3. ICONIC SURVIVING 14th-CENTURY OCTAGONAL REFECTORY PULPIT (South of Abbey, x = -8, z = +28) */
    const pulp = new THREE.Group(); pulp.position.set(-8, 0, 28);
    addBox(pulp, 10.5, 4.4, 1.2, 0, 2.2, 0.8, matDarkRed); // Surviving Refectory wall fragment
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.7, 2.2, 8), matRedSand); pBase.position.set(0, 1.1, -0.6);
    const pBody = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 3.0, 8), matRedSand); pBody.position.set(0, 3.6, -0.6);
    pulp.add(pBase, pBody);
    addSpire(pulp, 0, 5.1, -0.6, 1.75, 2.4, matDarkRed, mat.gold);
    body.add(pulp);

    /* 4. EXTRUDED GABLE ROOFS & INTERIOR (High Altar & St Winefride Shrine Memorial) */
    const mRoof = createGableRoof(52.4, 11.0, 4.8, mat.lead); mRoof.position.set(2, 16.0, 0); roof.add(mRoof);
    [-1, 1].forEach(function (s) {
      const a = createLeanToRoof(52, 5.0, 2.4, s, mat.lead); a.position.set(2, 9.8, s * 5.2); roof.add(a);
    });
    addBox(body, 14, 2.2, 1.4, 12, 1.1, -4.0, matOak);
    addBox(body, 14, 2.2, 1.4, 12, 1.1,  4.0, matOak);
    addBox(body, 2.0, 1.2, 4.6, 23.5, 0.9, 0, mat.crimson);
    addBox(body, 0.2, 3.2, 0.2, 23.8, 3.0, 0, mat.gold);
    addBox(body, 0.2, 0.2, 1.5, 23.8, 3.8, 0, mat.gold);

    addCandle(23.3, 2.2, -2.0, true, 2.8);
    addCandle(23.3, 2.2,  2.0, false);
    addCandle(-10, 3.6, 0, true, 2.0);
    addCandle(-8, 2.8, 27.4, true, 1.8);
  }
});
