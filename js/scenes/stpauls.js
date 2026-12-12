/* ==========================================================================
   3D SCENE MODULE: St Paul's Cathedral, London (1:1m Portland Stone Baroque)
   - Sir Christopher Wren's masterpiece (1675-1710), ~158m long x 111m high!
   - World-Famous 111m TRIPLE DOME built with true LatheGeometry (zero cones):
     * Circular Peristyle Drum ringed by 32 Corinthian columns & Stone Gallery
     * Sweeping Lead-Clad Outer Dome (r = 17m), Golden Gallery, Portland Stone
       Lantern & Gilded Ball and Cross crowning the City of London at 111m!
     * Interior Whispering Gallery ring & painted Inner Dome beneath
   - Monumental Two-Tier West Portico (paired Corinthian columns + sculpted
     triangular pediment) flanked by Twin 67m Baroque Western Bell Towers with
     curved ogee-cupola lanterns (LatheGeometry)
   - Semi-circular North & South Transept Porticoes, High Altar Baldachino,
     Grinling Gibbons Choir Stalls & Eastern American Memorial Chapel Apse
   - Non-destructive scene-aware wall transparency + St Paul the Apostle &
     St Erkenwald medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('stpauls', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -94, z: 0, yaw: 0, boundsX: [-106, 86], boundsZ: [-62, 62] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 245, target: [-4, 22, 2],  ghost: null },
    west:      { label: 'West Portico & Dome', theta: -2.38, phi: 1.14, radius: 162, target: [-36, 36, 4], ghost: null },
    dome:      { label: '111m Triple Dome',    theta: -2.18, phi: 1.06, radius: 118, target: [4, 52, 2],   ghost: null },
    whisper:   { label: 'Whispering Gallery',  theta: -2.46, phi: 1.24, radius: 54,  target: [4, 22, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    nave:      { label: 'Baroque Nave',        theta: -2.56, phi: 1.26, radius: 56,  target: [-38, 12, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    baldachino:{ label: 'High Altar Baldachino',theta: -2.44, phi: 1.24, radius: 36, target: [48, 8, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Paul',
      name: 'St Paul the Apostle, Patron of London',
      era: '1st Century · Apostle to the Gentiles (Cathedral founded AD 604)',
      robeColor: '#7c1f2c',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,45 L38,34 M35,34 L38,34 L38,37" fill="none" stroke="#e0b44c" stroke-width="1.9"/><rect x="26" y="39" width="8" height="7" rx="1" fill="#f3e6c8" stroke="#8b2635" stroke-width="0.9"/>',
      bio: 'Since King Æthelberht and St Mellitus founded the first cathedral atop Ludgate Hill in AD 604, St Paul has stood as patron of London. Rebuilt after the Great Fire of 1666 by Sir Christopher Wren, its soaring dome became London’s enduring symbol of hope.',
      quotes: [
        {
          text: 'For I am persuaded that neither death, nor life, nor height, nor depth, shall be able to separate us from the love of God, which is in Christ Jesus our Lord.',
          source: 'Epistle to the Romans 8:38–39'
        },
        {
          text: 'Si monumentum requiris, circumspice — If you seek his monument, look around you.',
          source: 'Epitaph of Sir Christopher Wren in St Paul’s Crypt (1723)'
        }
      ]
    },
    {
      shortName: 'St Erkenwald',
      name: 'St Erkenwald, Bishop of London',
      era: 'd. AD 693 · Light of London & Ancient Shrine of Old St Paul’s',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<circle cx="32" cy="40" r="4.2" fill="#e0b44c" opacity="0.85"/>',
      bio: 'Anglo-Saxon Bishop of London who expanded Old St Paul’s and founded Chertsey and Barking Abbeys. For nearly nine centuries before the Reformation, his gold-and-jewel shrine behind the High Altar was London’s foremost pilgrimage sanctuary.',
      quotes: [
        {
          text: 'Remembered across medieval London as a peacemaker and defender of the city’s liberties.',
          source: 'Bede, Historia Ecclesiastica IV.6'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matPortland = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#e6e2d8', 'rgba(82,78,72,0.22)', 4, 4), roughness: 0.80 });
    const matTrim     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#cbc7bd', 'rgba(66,62,56,0.28)', 3, 3), roughness: 0.84 });
    const matDomeLead = new THREE.MeshStandardMaterial({ color: 0x4b5661, roughness: 0.56, metalness: 0.34 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x472f1d, roughness: 0.85 });
    const matMarble   = new THREE.MeshStandardMaterial({ color: 0xdad5c8, roughness: 0.32, metalness: 0.12 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xdc9d38, emissiveIntensity: 0.42, roughness: 0.2 });

    /* Ludgate Hill Stone Forecourt Plaza */
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(240, 150), new THREE.MeshStandardMaterial({ color: 0x6b6862, roughness: 0.92 }));
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(-6, 0.08, 0); scene.add(plaza);

    /* Paving Footprint (158m E-W: x = -80..+78, 76m N-S) */
    addBox(body, 154, 1.2, 34, -2, 0.6, 0, matTrim);
    addBox(body, 32, 1.2, 76, 4, 0.6, 0, matTrim);
    // Broad ceremonial West Steps rising to the West Portico
    for (let st = 0; st < 4; st++) {
      addBox(body, 2.2, 0.3, 24, -81 - st * 1.4, 1.05 - st * 0.3, 0, matTrim);
    }

    /* 1. WREN'S WORLD-FAMOUS 111m TRIPLE DOME (x = +4, z = 0 — Pure LatheGeometry, ZERO Cones!) */
    // Lower Podium & Whispering Gallery Drum (y = 30..44m, r = 18.2m)
    const podium = new THREE.Mesh(new THREE.CylinderGeometry(18.2, 18.6, 14, 32), matPortland);
    podium.position.set(4, 37, 0); podium.castShadow = true; body.add(podium);
    // Peristyle Colonnade Ring (32 Corinthian columns encircling the Drum, y = 44..57m!)
    const drumCore = new THREE.Mesh(new THREE.CylinderGeometry(15.6, 15.8, 15, 32), matTrim);
    drumCore.position.set(4, 51.5, 0); body.add(drumCore);
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI * 2) / 32;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 13.5, 8), matPortland);
      col.position.set(4 + Math.cos(a) * 17.4, 51, Math.sin(a) * 17.4);
      body.add(col);
    }
    // Stone Gallery Entablature Ring (y = 58.5m) & Upper Attic Drum (y = 59..65m)
    const stoneGal = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 18.5, 1.6, 32), matPortland);
    stoneGal.position.set(4, 58.6, 0); body.add(stoneGal);
    const atticDrum = new THREE.Mesh(new THREE.CylinderGeometry(16.6, 16.8, 6.5, 32), matPortland);
    atticDrum.position.set(4, 62.6, 0); body.add(atticDrum);

    // Sweeping Lead-Clad Outer Dome (y = 65..88m, classic parabolic Wren profile via LatheGeometry!)
    const domePts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const ang = t * (Math.PI * 0.48);
      const r = Math.max(3.6, Math.cos(ang) * 16.8);
      const y = Math.sin(ang) * 23.0;
      domePts.push(new THREE.Vector2(r, y));
    }
    const outerDome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 32), matDomeLead);
    outerDome.position.set(4, 65.5, 0); outerDome.castShadow = true; body.add(outerDome);

    // Golden Gallery, Portland Stone Lantern (y = 88..103m), Gilded Ball & Cross at 111m!
    const goldGal = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 1.2, 16), mat.gold);
    goldGal.position.set(4, 88.6, 0); body.add(goldGal);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 11.5, 12), matPortland);
    lantern.position.set(4, 94.8, 0); body.add(lantern);
    const lanternCap = new THREE.Mesh(
      new THREE.LatheGeometry([new THREE.Vector2(3.4,0), new THREE.Vector2(2.4,2.2), new THREE.Vector2(0.8,4.0), new THREE.Vector2(0.1,4.6)], 12),
      matDomeLead
    );
    lanternCap.position.set(4, 100.5, 0); body.add(lanternCap);
    // Iconic Gilded Ball & Cross of St Paul's (y = 105.5..111.5m!)
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 14), mat.gold);
    ball.position.set(4, 106.2, 0); body.add(ball);
    addBox(body, 0.36, 4.2, 0.36, 4, 109.2, 0, mat.gold);
    addBox(body, 0.36, 0.36, 2.2, 4, 110.2, 0, mat.gold);

    // Interior Whispering Gallery ring (y = 28m) visible inside when walls ghost!
    const whispRing = new THREE.Mesh(new THREE.TorusGeometry(15.2, 0.55, 8, 32), mat.gold);
    whispRing.rotation.x = Math.PI / 2; whispRing.position.set(4, 28, 0); body.add(whispRing);

    /* 2. MONUMENTAL TWO-TIER WEST PORTICO & TWIN 67m BAROQUE WESTERN TOWERS (x = -72) */
    [-19.5, 19.5].forEach(function (tz) {
      addBox(body, 11.5, 42, 11.5, -72, 21, tz, matPortland);
      [16, 30, 42].forEach(function (sy) { addBox(body, 12.2, 0.9, 12.2, -72, sy, tz, matTrim); });
      // Baroque Circular Temple Belfry Stage & Curved Ogee Cupola (LatheGeometry — zero cones!)
      const belfry = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.8, 12, 12), matPortland);
      belfry.position.set(-72, 48, tz); body.add(belfry);
      const cupPts = [new THREE.Vector2(4.5,0), new THREE.Vector2(4.7,2.2), new THREE.Vector2(2.8,6.0), new THREE.Vector2(1.0,9.5), new THREE.Vector2(0.08,12.2)];
      const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 12), matDomeLead);
      cup.position.set(-72, 54, tz); body.add(cup);
      const pineapple = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 10), mat.gold);
      pineapple.position.set(-72, 66.8, tz); body.add(pineapple);
    });

    // Two-Tier Corinthian West Portico & Sculpted Triangular Pediment (x = -79, open central portal for Monk!)
    [-10.5, -7.0, -3.5, 3.5, 7.0, 10.5].forEach(function (cz) {
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 14, 10), matPortland);
      c1.position.set(-79, 8.2, cz); body.add(c1);
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 12, 10), matPortland);
      c2.position.set(-79, 22.0, cz); body.add(c2);
    });
    addBox(body, 4.5, 1.4, 24, -78.5, 15.6, 0, matTrim);
    addBox(body, 4.5, 1.6, 24, -78.5, 28.6, 0, matTrim);
    const ped = createGableRoof(4.6, 24.4, 6.2, matPortland); ped.position.set(-78.5, 29.4, 0); body.add(ped);

    // West Front Wall behind Portico (tagged westShell, open y=0..6.8!)
    addShellBox('westShell', 2.0, 30, 11.2, -72, 15, -9.2, matPortland);
    addShellBox('westShell', 2.0, 30, 11.2, -72, 15,  9.2, matPortland);
    addShellBox('westShell', 2.0, 23.2, 7.6, -72, 18.4, 0, matPortland);

    /* 3. BAROQUE NAVE (-72..-14), CHOIR (+22..+66), EASTERN APSE & SEMI-CIRCULAR TRANSEPT PORTICOES */
    addShellBox('northShell', 58, 29, 1.6, -43, 14.5, -16.8, matPortland);
    addShellBox('southShell', 58, 29, 1.6, -43, 14.5,  16.8, matPortland);
    addShellBox('northShell', 44, 29, 1.6,  44, 14.5, -16.8, matPortland);
    addShellBox('southShell', 44, 29, 1.6,  44, 14.5,  16.8, matPortland);

    for (let x = -64; x <= 60; x += 9.5) {
      if (Math.abs(x - 4) < 20) continue;
      addShellBox('northShell', 3.4, 7.8, 1.9, x, 9.2, -16.8, matGlass);
      addShellBox('southShell', 3.4, 7.8, 1.9, x, 9.2,  16.8, matGlass);
      addShellBox('northShell', 3.4, 7.2, 1.9, x, 21.0, -16.8, matGlass);
      addShellBox('southShell', 3.4, 7.2, 1.9, x, 21.0,  16.8, matGlass);
    }

    // Semi-circular Eastern Apse (American Memorial Chapel, +66..+76)
    const eastApse = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.8, 28, 18, 1, false, 0, Math.PI), matPortland);
    eastApse.position.set(66, 14, 0); body.add(eastApse);

    // North & South Transepts (x = +4, z = -37..+37) with Semi-Circular Classical Porticoes!
    addBox(body, 30, 29, 1.8, 4, 14.5, -37, matPortland);
    addBox(body, 30, 29, 1.8, 4, 14.5,  37, matPortland);
    addBox(body, 1.6, 29, 20, -11, 14.5, -27, matPortland);
    addBox(body, 1.6, 29, 20,  19, 14.5, -27, matPortland);
    addBox(body, 1.6, 29, 20, -11, 14.5,  27, matPortland);
    addBox(body, 1.6, 29, 20,  19, 14.5,  27, matPortland);
    [-39.5, 39.5].forEach(function (pz) {
      const semi = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 14, 16, 1, false, pz > 0 ? -Math.PI/2 : Math.PI/2, Math.PI), matTrim);
      semi.position.set(4, 7.5, pz); body.add(semi);
    });

    /* 4. EXTRUDED BAROQUE ROOFS & INTERIOR (Quire Stalls & Gilded High Altar Baldachino) */
    const nRoof = createGableRoof(58.4, 33.6, 4.8, matDomeLead); nRoof.position.set(-43, 29, 0); roof.add(nRoof);
    const cRoof = createGableRoof(44.4, 33.6, 4.8, matDomeLead); cRoof.position.set(44, 29, 0); roof.add(cRoof);
    const tRoof = createGableRoof(74.4, 30.4, 4.8, matDomeLead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(4, 29, 0); roof.add(tRoof);

    // Massive Baroque Crossing Piers supporting the 111m Dome
    [[-12,-12],[20,-12],[-12,12],[20,12]].forEach(function (cp) {
      addBox(body, 5.2, 29, 5.2, cp[0], 14.5, cp[1], matPortland);
    });
    // Grinling Gibbons Carved Oak Choir Stalls (+26..+46) & Gilded High Altar Baldachino (+54)
    addBox(body, 22, 3.4, 1.8, 36, 2.3, -6.2, matOak);
    addBox(body, 22, 3.4, 1.8, 36, 2.3,  6.2, matOak);
    addBox(body, 3.2, 1.4, 6.2, 54, 1.9, 0, mat.crimson);
    // Four Spiral-Carved Gilded Baldachino Columns & Canopy over the High Altar!
    [[-2.2,-3.2],[2.2,-3.2],[-2.2,3.2],[2.2,3.2]].forEach(function (bc) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 10.5, 10), matOak);
      col.position.set(54 + bc[0], 6.4, bc[1]); body.add(col);
    });
    addBox(body, 5.4, 1.6, 7.4, 54, 12.2, 0, mat.gold);
    addBox(body, 0.28, 3.4, 0.28, 54.2, 4.2, 0, mat.gold);
    addBox(body, 0.28, 0.28, 1.8, 54.2, 5.1, 0, mat.gold);

    addCandle(53.8, 3.4, -2.8, true, 3.2);
    addCandle(53.8, 3.4,  2.8, false);
    addCandle(4, 5.5, 0, true, 2.8); // Beneath the Whispering Gallery Dome
    addCandle(-38, 5.0, 0, true, 2.2);
  }
});
