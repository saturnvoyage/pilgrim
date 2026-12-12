/* ==========================================================================
   3D SCENE MODULE: Glasgow Cathedral — High Kirk of St Mungo (1:1m Massing)
   - Sole medieval mainland Scottish cathedral to survive the 1560 Reformation
   - Built on sloping ground above the Molendinar Burn valley: two-storey East
     End housing the Lower Church (Crypt) directly beneath the Upper Choir
   - 68.5m Central Crossing Tower crowned with tall 8-sided stone spire & lucarnes
   - Scotland's unique surviving medieval stone Pulpitum Choir Screen
   - Lower Church enshrining the Tomb of St Mungo (Kentigern) amid vaulted piers
   - Glasgow Necropolis hill rising across the Molendinar Burn to the east
   - Non-destructive scene-aware wall transparency + St Mungo & Bishop Jocelyn
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('glasgow', {
  defaultViewpoint: 'spire',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -58, z: 0, yaw: 0, boundsX: [-68, 56], boundsZ: [-42, 48] },
  viewpoints: {
    aerial:   { label: 'Full Aerial',         theta: -0.64, phi: 0.16, radius: 175, target: [4, 12, 4],   ghost: null },
    spire:    { label: 'Spire & East Slope',  theta: 0.72,  phi: 1.12, radius: 118, target: [12, 22, 4],  ghost: null },
    west:     { label: 'West Front',          theta: -2.42, phi: 1.15, radius: 98,  target: [-32, 16, 4], ghost: null },
    nave:     { label: 'Nave & Pulpitum',     theta: -2.56, phi: 1.25, radius: 48,  target: [-14, 10, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    choir:    { label: 'Upper Choir',         theta: -2.46, phi: 1.24, radius: 42,  target: [24, 9, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    crypt:    { label: "St Mungo's Crypt",    theta: 2.38,  phi: 1.32, radius: 34,  target: [26, -2.5, 0],ghost: { shells: ['southShell', 'cryptShell'], roof: true, opacity: 0.13 } }
  },
  saints: [
    {
      shortName: 'St Mungo',
      name: 'St Mungo (Kentigern), Apostle of Strathclyde',
      era: 'c. AD 518 – 614 · Founder & Patron Saint of Glasgow',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#385e47',
      emblemSvg: '<path d="M28,43 C28,37 36,37 36,43 Z" fill="#e0b44c" stroke="#241c15" stroke-width="0.9"/><circle cx="32" cy="44.5" r="1.3" fill="#b33224"/>',
      bio: 'Missionary bishop of the British Kingdom of Strathclyde who established his church beside the Molendinar Burn in the sixth century. Remembered in Glasgow’s heraldry by the bird, the tree, the bell, and the salmon with the ring, his tomb rests in the vaulted Lower Church beneath the High Altar.',
      quotes: [
        {
          text: 'Let Glasgow flourish by the preaching of the Word and the praising of His Name.',
          source: 'Traditional motto derived from St Mungo’s preaching'
        },
        {
          text: 'He was called Mungo—“dear friend”—by those he shepherded in humility, fasting, and peace across Strathclyde.',
          source: 'Jocelyn of Furness, Life of St Kentigern (c. 1185)'
        }
      ]
    },
    {
      shortName: 'Bp Jocelyn',
      name: 'Bishop Jocelyn of Glasgow',
      era: 'd. AD 1199 · Rebuilder of the Cathedral & Lower Church',
      robeColor: '#23201e',
      headgear: 'mitre',
      mitreColor: '#692842',
      emblemSvg: '<path d="M32,35 L32,46 M28,39 L36,39" stroke="#e0b44c" stroke-width="1.7"/>',
      bio: 'Cistercian Abbot of Melrose elected Bishop of Glasgow in 1174. After fire damaged the earlier church, he inaugurated the stone rebuilding of Glasgow Cathedral around St Mungo’s shrine and secured Glasgow’s royal burgh charter.',
      quotes: [
        {
          text: 'Upon the rocky slope above the burn he raised a sanctuary of two storeys, that St Mungo’s tomb might stand like a foundation stone beneath the Choir.',
          source: 'Chronicle of Melrose & Glasgow Cathedral Fabric Roll'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Helper: Faceted 8-Sided Stone Spire (LatheGeometry, zero cones) */
    function addSpire(parent, x, y, z, baseR, height, spireMat, withCross) {
      const pts = [
        new THREE.Vector2(baseR, 0),
        new THREE.Vector2(baseR * 0.68, height * 0.34),
        new THREE.Vector2(baseR * 0.34, height * 0.68),
        new THREE.Vector2(baseR * 0.11, height * 0.90),
        new THREE.Vector2(0.03, height)
      ];
      const sp = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), spireMat);
      sp.position.set(x, y, z); sp.castShadow = true; parent.add(sp);
      if (withCross) {
        addBox(parent, 0.14, 2.0, 0.14, x, y + height + 1.0, z, mat.gold);
        addBox(parent, 0.14, 0.14, 1.0, x, y + height + 1.4, z, mat.gold);
      }
      return sp;
    }

    /* Dark Weathered Scottish Grey-Ochre Sandstone */
    const matScotStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#8f887a', 'rgba(38,34,28,0.34)', 4, 4), roughness: 0.90 });
    const matScotTrim  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#767064', 'rgba(30,26,22,0.38)', 3, 3), roughness: 0.92 });
    const matSlate     = new THREE.MeshStandardMaterial({ color: 0x3f4952, roughness: 0.62, metalness: 0.24 });
    const matOak       = new THREE.MeshStandardMaterial({ color: 0x47301e, roughness: 0.86 });
    const matMarble    = new THREE.MeshStandardMaterial({ color: 0x2c2f34, roughness: 0.34, metalness: 0.15 });
    const matGlass     = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd69632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* ---------------- Sloping Molendinar Burn Landscape & Glasgow Necropolis ---------------- */
    // Lower valley floor (y = -6.5m) on the eastern side where the Lower Church emerges
    const valley = new THREE.Mesh(new THREE.CircleGeometry(420, 48), mat.grass);
    valley.rotation.x = -Math.PI / 2; valley.position.y = -6.5; valley.receiveShadow = true; scene.add(valley);
    // Upper western Cathedral Precinct plateau (x < +6 at y = 0)
    addBox(scene, 240, 6.5, 240, -114, -3.25, 0, mat.grass);
    // Gentle sloped embankment connecting West Precinct down to East Lower Church level
    const slope = new THREE.Mesh(new THREE.BoxGeometry(16, 6.5, 240), mat.grass);
    slope.position.set(10, -3.5, 0); slope.rotation.z = -0.38; scene.add(slope);

    // Molendinar Burn stream & Bridge of Sighs leading east to Glasgow Necropolis hill
    const burn = new THREE.Mesh(new THREE.PlaneGeometry(10, 460), mat.water);
    burn.rotation.x = -Math.PI / 2; burn.position.set(78, -6.2, 0); scene.add(burn);
    addBox(scene, 22, 2.2, 5.4, 78, -3.6, 12, matScotTrim); // Bridge of Sighs

    // Glasgow Necropolis grassy hill rising to the east with John Knox column silhouette
    const necroHill = new THREE.Mesh(new THREE.CylinderGeometry(42, 72, 24, 24), mat.grass);
    necroHill.position.set(152, 5.5, 8); scene.add(necroHill);
    const knoxCol = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 17, 10), matScotTrim);
    knoxCol.position.set(146, 26, 4); scene.add(knoxCol);

    /* ---------------- Paving Floors (Upper Nave/Choir at y=0, Lower Crypt at y=-5.6) ---------------- */
    addBox(body, 96, 0.55, 22, 0, 0.28, 0, matScotTrim);
    addBox(body, 14, 0.55, 36, 0, 0.28, 0, matScotTrim);
    // Lower Church (Crypt) stone floor directly beneath the Choir (x = +6..+48, y = -5.8m)
    addBox(body, 42, 0.6, 22, 27, -5.8, 0, matScotTrim);

    /* 1. LOWER CHURCH (CRYPT) ENCLOSING WALLS (x = +6..+48, y = -5.8..0m) & ST MUNGO'S TOMB */
    addShellBox('northShell', 42, 6.0, 1.4, 27, -2.8, -10.8, matScotStone);
    addShellBox('cryptShell', 42, 6.0, 1.4, 27, -2.8,  10.8, matScotStone);
    addShellBox('cryptShell', 1.4, 6.0, 22, 48, -2.8, 0, matScotStone);
    for (let cx = 11; cx <= 43; cx += 6.4) {
      addShellBox('cryptShell', 2.0, 3.0, 1.6, cx, -2.6, 10.8, matGlass);
      // Vaulted stone pillars inside the Lower Church framing St Mungo's Shrine
      [-5.6, 5.6].forEach(function (cz) {
        const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 5.6, 10), matScotTrim);
        cp.position.set(cx, -2.9, cz); body.add(cp);
      });
    }
    // Shrine & Tomb of St Mungo (Kentigern) in the center of the Lower Church (x = +27, y = -5.5m)
    addBox(body, 5.6, 0.6, 4.6, 27, -5.2, 0, matScotTrim);
    addBox(body, 3.2, 1.4, 1.8, 27, -4.2, 0, matMarble);
    addBox(body, 3.3, 0.22, 1.9, 27, -3.4, 0, mat.gold);
    addCandle(25.2, -3.6, -1.2, true, 3.0);
    addCandle(25.2, -3.6,  1.2, false);
    addCandle(28.8, -3.6, -1.2, false);
    addCandle(28.8, -3.6,  1.2, false);

    /* 2. UPPER NAVE (-48..-7) & UPPER CHOIR (+7..+48) + BLACADER AISLE (SE) */
    addShellBox('northShell', 41, 10.5, 1.3, -27.5, 5.25, -10.8, matScotStone);
    addShellBox('southShell', 41, 10.5, 1.3, -27.5, 5.25,  10.8, matScotStone);
    addShellBox('northShell', 41, 10.5, 1.1, -27.5, 15.75, -5.5, matScotStone);
    addShellBox('southShell', 41, 10.5, 1.1, -27.5, 15.75,  5.5, matScotStone);

    addShellBox('northShell', 41, 10.5, 1.3, 27.5, 5.25, -10.8, matScotStone);
    addShellBox('southShell', 41, 10.5, 1.3, 27.5, 5.25,  10.8, matScotStone);
    addShellBox('northShell', 41, 10.5, 1.1, 27.5, 15.75, -5.5, matScotStone);
    addShellBox('southShell', 41, 10.5, 1.1, 27.5, 15.75,  5.5, matScotStone);

    for (let x = -44; x <= 44; x += 6.2) {
      if (Math.abs(x) < 8) continue;
      addShellBox('northShell', 1.2, 11.2, 1.6, x, 5.6, -11.7, matScotTrim);
      addShellBox('southShell', 1.2, 11.2, 1.6, x, 5.6,  11.7, matScotTrim);
      addShellBox('northShell', 2.2, 5.2, 1.3, x, 16.0, -5.6, matGlass);
      addShellBox('southShell', 2.2, 5.2, 1.3, x, 16.0,  5.6, matGlass);
    }

    // West Front (-48, open West Portal y=0..6.0 for Monk Mode) & East Front (+48, 4 tall Scottish lancets)
    addShellBox('westShell', 1.6, 21, 7.6, -48, 10.5, -7.2, matScotStone);
    addShellBox('westShell', 1.6, 21, 7.6, -48, 10.5,  7.2, matScotStone);
    addShellBox('westShell', 1.6, 15, 7.2, -48, 13.5, 0, matScotStone);
    addShellBox('westShell', 1.9, 10.5, 6.4, -48, 13.8, 0, matGlass);

    addBox(body, 1.6, 21, 22, 48, 10.5, 0, matScotStone);
    [-3.6, -1.2, 1.2, 3.6].forEach(function (lz) { addBox(body, 1.9, 11.5, 1.4, 48, 11.5, lz, matGlass); });

    // Compact Scottish Transepts (z = -18..+18) & projecting South Blacader Aisle
    addBox(body, 14, 21, 1.5, 0, 10.5, -18, matScotStone);
    addBox(body, 14, 21, 1.5, 0, 10.5,  18, matScotStone);
    addBox(body, 1.3, 21, 7.5, -7, 10.5, -14.2, matScotStone);
    addBox(body, 1.3, 21, 7.5,  7, 10.5, -14.2, matScotStone);
    addBox(body, 1.3, 21, 7.5, -7, 10.5,  14.2, matScotStone);
    addBox(body, 1.3, 21, 7.5,  7, 10.5,  14.2, matScotStone);
    addBox(body, 11, 8.5, 11, 0, 4.25, 23.5, matScotTrim); // Blacader Aisle

    /* 3. 68.5m CENTRAL CROSSING TOWER & SOARING OCTAGONAL STONE SPIRE (ZERO CONES!) */
    addBox(body, 13.2, 19, 13.2, 0, 30.5, 0, matScotStone);
    addBox(body, 14.0, 1.2, 14.0, 0, 40.2, 0, matScotTrim);
    // Four corner turret pinnacles around spire base
    [[-6.4,-6.4],[6.4,-6.4],[-6.4,6.4],[6.4,6.4]].forEach(function (c) {
      addBox(body, 1.5, 6.5, 1.5, c[0], 43.4, c[1], matScotTrim);
      addSpire(body, c[0], 46.6, c[1], 0.95, 4.2, matScotTrim, false);
    });
    // Soaring 28.5m Octagonal Scottish Stone Spire (y = 40.5..69.0m) with tiny stone lucarne dormers
    addSpire(body, 0, 40.5, 0, 5.4, 28.5, matScotStone, true);
    [-4.3, 4.3].forEach(function (d) {
      addBox(body, 1.4, 3.2, 1.4, d, 46.5, 0, matScotTrim);
      addBox(body, 1.4, 3.2, 1.4, 0, 46.5, d, matScotTrim);
    });

    /* 4. STEEP SCOTTISH EXTRUDED GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(41, 11.8, 6.8, matSlate); nRoof.position.set(-27.5, 21, 0); roof.add(nRoof);
    const cRoof = createGableRoof(41, 11.8, 6.8, matSlate); cRoof.position.set(27.5, 21, 0); roof.add(cRoof);
    const tRoof = createGableRoof(36.2, 14.4, 6.4, matSlate); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 21, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(41, 5.5, 3.2, s, matSlate); na.position.set(-27.5, 10.5, s * 5.5); roof.add(na);
      const ca = createLeanToRoof(41, 5.5, 3.2, s, matSlate); ca.position.set(27.5, 10.5, s * 5.5); roof.add(ca);
    });

    /* 5. INTERIOR: Clustered Piers, Medieval Stone Pulpitum Screen, Choir & High Altar */
    for (let x = -43; x <= 43; x += 6.2) {
      if (Math.abs(x) < 8) continue;
      [-5.4, 5.4].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.80, 10.5, 10), matScotTrim);
        p.position.set(x, 5.25, z); body.add(p);
      });
      body.add(createRibArch([x, 10.5, -5.4], [x, 20.4, 0], [x, 10.5, 5.4], 0.24, matScotTrim));
    }
    // Scotland's only intact medieval stone Pulpitum Screen (x = +7.5) with open archway for Monk
    addBox(body, 2.2, 6.8, 3.8, 7.5, 3.4, -3.8, matScotTrim);
    addBox(body, 2.2, 6.8, 3.8, 7.5, 3.4,  3.8, matScotTrim);
    addBox(body, 2.2, 2.0, 4.0, 7.5, 5.8, 0, matScotTrim);
    // Choir stalls & Upper Communion Table / Cross
    addBox(body, 20, 2.6, 1.5, 22, 1.3, -4.6, matOak);
    addBox(body, 20, 2.6, 1.5, 22, 1.3,  4.6, matOak);
    addBox(body, 2.2, 1.2, 4.8, 38, 0.9, 0, mat.crimson);
    addBox(body, 0.22, 3.6, 0.22, 38.2, 3.3, 0, mat.gold);
    addBox(body, 0.22, 0.22, 1.8, 38.2, 4.2, 0, mat.gold);

    addCandle(37.8, 2.3, -2.2, true, 2.6);
    addCandle(37.8, 2.3,  2.2, false);
    addCandle(-24, 4.0, 0, true, 2.0);
    addCandle(20, 4.0, 0, true, 2.0);
  }
});
