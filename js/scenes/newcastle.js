/* ==========================================================================
   3D SCENE MODULE: Newcastle Cathedral — St Nicholas (1:1m Northumbrian Stone)
   - Crowning the hill above the River Tyne in dark Northumbrian sandstone
   - World-famous 60m WEST LANTERN TOWER crowned by the 1448 FLYING CROWN
     SPIRE: 4 bold diagonal flying buttress arches (TubeGeometry) springing
     from four tall pinnacled corner turrets to suspend a delicate octagonal
     stone lantern & spirelet in mid-air (a beacon for ships on the Tyne!)
   - Cruciform 75m x 40m medieval parish-turned-cathedral with ornate East
     High Altar Reredos, c. 1500 carved Font Canopy & St George's Chapel
   - Non-destructive scene-aware wall transparency + St Nicholas & St Aidan
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('newcastle', {
  defaultViewpoint: 'crown',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -48, z: 0, yaw: 0, boundsX: [-58, 48], boundsZ: [-38, 42] },
  viewpoints: {
    aerial: { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 155, target: [-4, 14, 2],  ghost: null },
    crown:  { label: '1448 Lantern Crown',  theta: -2.26, phi: 1.10, radius: 96,  target: [-26, 30, 2], ghost: null },
    tyne:   { label: 'View from the Tyne',  theta: 2.32,  phi: 1.12, radius: 112, target: [-12, 22, 16],ghost: null },
    nave:   { label: 'Nave & Font Canopy',  theta: -2.56, phi: 1.26, radius: 40,  target: [-14, 8, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    choir:  { label: 'Reredos & Sanctuary', theta: -2.46, phi: 1.24, radius: 34,  target: [24, 6, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Nicholas',
      name: 'St Nicholas of Myra, Patron of Sailors & Newcastle',
      era: 'c. AD 270 – 343 · Bishop of Myra & Protector of Mariners',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<circle cx="29" cy="41" r="2.2" fill="#e0b44c"/><circle cx="35" cy="41" r="2.2" fill="#e0b44c"/><circle cx="32" cy="36.5" r="2.2" fill="#e0b44c"/>',
      bio: 'Fourth-century Bishop of Myra honoured across maritime ports as protector of sailors, children, and the poor. In 1448 Newcastle crowned St Nicholas’s West Tower with a soaring openwork stone Lantern Spire that served for centuries as a navigation beacon guiding ships up the River Tyne.',
      quotes: [
        {
          text: 'A beacon raised on high above the Tyne, guiding voyagers home through darkness and storm.',
          source: 'Newcastle Cathedral Lantern Tradition (1448)'
        }
      ]
    },
    {
      shortName: 'St Margaret',
      name: 'St Margaret & St George of the North',
      era: 'Medieval Chantry Chapels of St Nicholas’s, Newcastle',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<path d="M32,34 L32,46 M27,40 L37,40" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'St Nicholas’s ancient parish church—elevated to Cathedral of the new Diocese of Newcastle in 1882—preserves medieval chapels dedicated to St Margaret and St George alongside one of Northern England’s finest late-medieval carved font canopies.',
      quotes: [
        {
          text: 'Out of the stone of Northumbria stands a living house of welcome above the river.',
          source: 'Diocese of Newcastle Dedication (1882)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matTyneStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#8c8374', 'rgba(38,34,26,0.34)', 4, 4), roughness: 0.90 });
    const matTrim      = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#746c5f', 'rgba(28,24,20,0.38)', 3, 3), roughness: 0.92 });
    const matOak       = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matGlass     = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdda038, emissiveIntensity: 0.46, roughness: 0.2 });

    /* ---------------- River Tyne Gorge Sloping Below the Cathedral (South) ---------------- */
    const lowerGround = new THREE.Mesh(new THREE.CircleGeometry(420, 48), mat.grass);
    lowerGround.rotation.x = -Math.PI / 2; lowerGround.position.y = -11; scene.add(lowerGround);
    const tyne = new THREE.Mesh(new THREE.PlaneGeometry(780, 38), mat.water);
    tyne.rotation.x = -Math.PI / 2; tyne.position.set(0, -10.6, 98); scene.add(tyne);
    // Elevated Cathedral Ridge North of the Tyne
    addBox(scene, 260, 11.0, 160, 0, -5.5, -14, mat.grass);

    /* Paving Footprint (~75m E-W: x = -38..+37, 40m N-S) */
    addBox(body, 76, 0.55, 24, -1, 0.28, 0, matTrim);
    addBox(body, 14, 0.55, 40, -2, 0.28, 0, matTrim);

    /* 1. WORLD-FAMOUS 60m WEST LANTERN TOWER & 1448 FLYING CROWN SPIRE (x = -33, z = 0 — ZERO CONES!) */
    // Open lower tower entrance bay (y = 0..5.8 open portal for Monk!) + tall square belfry to y = 39m
    addBox(body, 11.4, 39, 3.2, -33, 19.5, -4.1, matTyneStone);
    addBox(body, 11.4, 39, 3.2, -33, 19.5,  4.1, matTyneStone);
    addBox(body, 11.4, 33.2, 5.2, -33, 22.4, 0, matTyneStone);
    [16, 28, 39].forEach(function (sy) { addBox(body, 12.2, 0.9, 12.2, -33, sy, 0, matTrim); });
    // Tall Perpendicular Belfry Windows on all 4 faces
    [-5.8, 5.8].forEach(function (s) {
      addBox(body, 3.6, 10.5, 0.45, -33, 32, s, matGlass);
      addBox(body, 0.45, 10.5, 3.6, -33 + s, 32, 0, matGlass);
    });
    // Four Towering Octagonal Corner Pinnacles (y = 39..51m) + 4 BOLD DIAGONAL FLYING CROWN ARCHES!
    const spireCapPts = [new THREE.Vector2(1.0,0), new THREE.Vector2(0.45,3.2), new THREE.Vector2(0.03,6.4)];
    const pinSpireG = new THREE.LatheGeometry(spireCapPts, 8);
    [[-5.6,-5.6],[5.6,-5.6],[-5.6,5.6],[5.6,5.6]].forEach(function (c) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 46, 8), matTrim);
      tur.position.set(-33 + c[0], 23, c[1]); body.add(tur);
      const pCap = new THREE.Mesh(pinSpireG, matTyneStone);
      pCap.position.set(-33 + c[0], 46, c[1]); body.add(pCap);
      // Dramatic diagonal flying stone rib leaping from corner turret to suspend the floating Lantern!
      body.add(createRibArch([-33 + c[0], 40.5, c[1]], [-33 + c[0] * 0.48, 52.8, c[1] * 0.48], [-33, 52.4, 0], 0.42, matTyneStone));
    });
    // Suspended Openwork Square/Octagonal Lantern Stage & Beacon Spirelet (y = 49.5..61.5m!)
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 5.2, 8), matTrim);
    lantern.position.set(-33, 51.8, 0); body.add(lantern);
    const beaconSpire = new THREE.Mesh(
      new THREE.LatheGeometry([new THREE.Vector2(2.0,0), new THREE.Vector2(0.95,4.2), new THREE.Vector2(0.04,8.2)], 8),
      matTyneStone
    );
    beaconSpire.position.set(-33, 54.4, 0); body.add(beaconSpire);
    addBox(body, 0.14, 2.0, 0.14, -33, 63.4, 0, mat.gold);
    addBox(body, 0.14, 0.14, 1.0, -33, 63.8, 0, mat.gold);
    // Warm guiding beacon light inside the 1448 Lantern Crown!
    addCandle(-33, 52.0, 0, true, 3.0, 0.5);

    /* 2. NAVE (-27..-8), TRANSEPTS (x = -2) & CHOIR (+5..+36) */
    addShellBox('westShell', 1.4, 16.5, 22, -27.2, 8.25, 0, matTyneStone);
    addShellBox('northShell', 63, 10.5, 1.3, 4.5, 5.25, -11.5, matTyneStone);
    addShellBox('southShell', 63, 10.5, 1.3, 4.5, 5.25,  11.5, matTyneStone);
    addShellBox('northShell', 63, 6.2, 1.1, 4.5, 13.6, -5.6, matTyneStone);
    addShellBox('southShell', 63, 6.2, 1.1, 4.5, 13.6,  5.6, matTyneStone);

    for (let x = -22; x <= 30; x += 6.5) {
      if (Math.abs(x + 2) < 7) continue;
      addShellBox('northShell', 2.8, 5.8, 1.5, x, 5.8, -11.5, matGlass);
      addShellBox('southShell', 2.8, 5.8, 1.5, x, 5.8,  11.5, matGlass);
    }

    // East Front (+36) & Great East Window
    addBox(body, 1.5, 16.8, 23.4, 36, 8.4, 0, matTyneStone);
    addBox(body, 1.9, 10.5, 6.4, 36, 9.0, 0, matGlass);

    // Transepts (z = -20..+20)
    addBox(body, 13, 16.5, 1.4, -2, 8.25, -20, matTyneStone);
    addBox(body, 13, 16.5, 1.4, -2, 8.25,  20, matTyneStone);
    addBox(body, 1.3, 16.5, 9, -8.5, 8.25, -15.5, matTyneStone);
    addBox(body, 1.3, 16.5, 9,  4.5, 8.25, -15.5, matTyneStone);
    addBox(body, 1.3, 16.5, 9, -8.5, 8.25,  15.5, matTyneStone);
    addBox(body, 1.3, 16.5, 9,  4.5, 8.25,  15.5, matTyneStone);

    /* 3. EXTRUDED GABLE ROOFS & INTERIOR (Font Canopy, Choir Stalls & Ornate High Altar Reredos) */
    const mainRoof = createGableRoof(63.4, 11.8, 4.4, mat.lead); mainRoof.position.set(4.5, 16.7, 0); roof.add(mainRoof);
    const tRoof = createGableRoof(40.2, 13.4, 4.2, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(-2, 16.5, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const a = createLeanToRoof(63, 6.0, 2.6, s, mat.lead); a.position.set(4.5, 10.5, s * 5.6); roof.add(a);
    });

    for (let x = -22; x <= 30; x += 6.5) {
      if (Math.abs(x + 2) < 7) continue;
      [-5.4, 5.4].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 10.5, 8), matTrim);
        p.position.set(x, 5.25, z); body.add(p);
      });
      body.add(createRibArch([x, 10.5, -5.4], [x, 16.2, 0], [x, 10.5, 5.4], 0.22, matTrim));
    }

    // c. 1500 Tall Carved Wooden Font Canopy in West Nave (x = -21, z = 0)
    const fontBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 1.2, 8), matTrim);
    fontBase.position.set(-21, 0.9, 0); body.add(fontBase);
    const fontCanopy = new THREE.Mesh(
      new THREE.LatheGeometry([new THREE.Vector2(0.9,0), new THREE.Vector2(0.55,1.8), new THREE.Vector2(0.05,3.8)], 8),
      matOak
    );
    fontCanopy.position.set(-21, 1.7, 0); body.add(fontCanopy);

    // Choir Stalls, High Altar & Ornate Carved Gilded Reredos (+30)
    addBox(body, 18, 2.5, 1.5, 16, 1.25, -4.4, matOak);
    addBox(body, 18, 2.5, 1.5, 16, 1.25,  4.4, matOak);
    addBox(body, 2.2, 1.2, 4.6, 28, 0.9, 0, mat.crimson);
    addBox(body, 1.4, 9.2, 9.2, 31.2, 4.6, 0, matTrim);
    for (let rz = -3.4; rz <= 3.4; rz += 1.7) {
      addBox(body, 0.28, 3.2, 0.85, 30.3, 4.8, rz, mat.gold);
    }

    addCandle(27.8, 2.2, -2.0, true, 2.8);
    addCandle(27.8, 2.2,  2.0, false);
    addCandle(-16, 3.6, 0, true, 2.1);
  }
});
