/* ==========================================================================
   3D SCENE MODULE: Canterbury Cathedral (1:1m Caen Limestone)
   - 158m overall length, zero cones
   - 72m Bell Harry Tower with 4 octagonal turrets & paired traceried windows
   - 52m Twin Western Towers (Arundel & Dunstan) + South-West Porch
   - Double Transepts (NW Martyrdom + Eastern Choir Transepts w/ St Anselm &
     St Andrew Romanesque towers)
   - Elevated Trinity Chapel with paired Purbeck marble columns, Miracle
     Windows & St Thomas Becket's Shrine Site lit by a single tall candle
   - The Corona (Becket's Crown) rotunda at the far east end
   - North Great Cloister (42m x 42m), rectangular Chapter House & Christ Church Gate
   - Stacked St Augustine & St Thomas Becket medallions + Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('canterbury', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -84, z: 0, yaw: 0, boundsX: [-96, 82], boundsZ: [-72, 60] },
  viewpoints: {
    aerial:     { label: 'Full Aerial',       theta: -0.60, phi: 0.16, radius: 225, target: [4, 10, -8],   ghost: null },
    west:       { label: 'Bell Harry & West', theta: -2.38, phi: 1.15, radius: 145, target: [-42, 22, 6],  ghost: null },
    cloister:   { label: 'Great Cloister',    theta: -0.78, phi: 1.05, radius: 98,  target: [-32, 8, -36], ghost: null },
    martyrdom:  { label: 'Martyrdom',         theta: -2.32, phi: 1.24, radius: 36,  target: [-10, 5, -22], ghost: { shells: ['northShell'], roof: true, opacity: 0.14 } },
    nave:       { label: 'Nave & Pulpitum',   theta: -2.56, phi: 1.26, radius: 56,  target: [-22, 10, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    trinity:    { label: "Becket's Candle",   theta: -2.45, phi: 1.24, radius: 34,  target: [56, 5, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    corona:     { label: 'The Corona',        theta: 0.82,  phi: 1.18, radius: 66,  target: [72, 12, 0],   ghost: null }
  },
  saints: [
    {
      shortName: 'St Augustine',
      name: 'St Augustine of Canterbury',
      era: 'd. AD 604 · First Archbishop & Apostle to the English',
      robeColor: '#1f1c1a',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<path d="M32,34 L32,47 M27,39 L37,39" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Prior of St Andrew’s Abbey in Rome sent by Pope St Gregory the Great in AD 597. Welcomed by King Æthelberht of Kent, he founded Christ Church Cathedral in Canterbury as the mother church of English Christianity.',
      quotes: [
        {
          text: 'We beseech Thee, O Lord, in all Thy mercy, that Thy wrath and anger be turned away from this city, and from Thy holy house.',
          source: 'Litany chanted by Augustine’s monks entering Canterbury (Bede, HE I.25)'
        },
        {
          text: 'Choose from every church whatever is pious, religious, and right, and gather it as it were into one bundle for the English.',
          source: 'Pope Gregory’s counsel to St Augustine (Bede, HE I.27)'
        }
      ]
    },
    {
      shortName: 'St Thomas',
      name: 'St Thomas Becket, Archbishop & Martyr',
      era: 'c. AD 1119 – 1170 · Martyr of Canterbury',
      robeColor: '#7c1f2c',
      headgear: 'mitre',
      mitreColor: '#b33224',
      emblemSvg: '<line x1="25" y1="45" x2="39" y2="35" stroke="#e0b44c" stroke-width="2"/>',
      bio: 'Chancellor of England turned steadfast Archbishop of Canterbury, struck down by four knights in the North-West Transept on 29 December 1170. His Trinity Chapel shrine made Canterbury one of medieval Christendom’s supreme pilgrimage destinations.',
      quotes: [
        {
          text: 'For the name of Jesus and the protection of the Church, I am ready to embrace death.',
          source: 'Final witness of St Thomas Becket (29 December 1170)'
        },
        {
          text: 'Where gold and jewels once stood, a single burning candle keeps silent vigil in the Trinity Chapel.',
          source: 'Canterbury Cathedral Pilgrimage Tradition'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Warm Pale Caen Limestone */
    const matCaen = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd4be', 'rgba(84,72,56,0.25)', 4, 4), roughness: 0.85 });
    const matTrim = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7ba9f', 'rgba(72,60,44,0.30)', 3, 3), roughness: 0.89 });
    const matMiracle = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('miracle'), emissive: 0xd89634, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Paving footprint (158m length, x = -78..+80) */
    addBox(body, 152, 0.6, 26, -2, 0.3, 0, matTrim);
    addBox(body, 18, 0.6, 56, -10, 0.3, 0, matTrim); // Western transepts
    addBox(body, 16, 0.6, 52,  32, 0.3, 0, matTrim); // Eastern choir transepts

    /* 1. NAVE & CHOIR WALLS tagged into northShell / southShell for non-destructive scene ghosting */
    addShellBox('northShell', 50, 14, 1.4, -43, 7, -13, matCaen);
    addShellBox('southShell', 50, 14, 1.4, -43, 7,  13, matCaen);
    addShellBox('northShell', 50, 13, 1.2, -43, 20.5, -6.8, matCaen);
    addShellBox('southShell', 50, 13, 1.2, -43, 20.5,  6.8, matCaen);

    addShellBox('northShell', 48, 14, 1.4, 22, 7, -12.5, matCaen);
    addShellBox('southShell', 48, 14, 1.4, 22, 7,  12.5, matCaen);
    addShellBox('northShell', 48, 13, 1.2, 22, 20.5, -6.8, matCaen);
    addShellBox('southShell', 48, 13, 1.2, 22, 20.5,  6.8, matCaen);

    for (let x = -64; x <= 42; x += 8.2) {
      if (Math.abs(x + 10) < 10 || Math.abs(x - 32) < 9) continue;
      addShellBox('northShell', 1.5, 15, 2.0, x, 7.5, -14.1, matTrim);
      addShellBox('southShell', 1.5, 15, 2.0, x, 7.5,  14.1, matTrim);
      addShellBox('northShell', 3.0, 6.8, 1.4, x, 20.8, -7.0, matMiracle);
      addShellBox('southShell', 3.0, 6.8, 1.4, x, 20.8,  7.0, matMiracle);
    }

    /* 2. DOUBLE TRANSEPTS: Western NW Transept walls tagged northShell for Martyrdom sightline */
    addShellBox('northShell', 1.4, 26, 20, -18, 13, -18, matCaen);
    addShellBox('northShell', 1.4, 26, 20,  -2, 13, -18, matCaen);
    addShellBox('northShell', 16, 26, 1.6, -10, 13, -28, matCaen);
    addShellBox('northShell', 7.6, 14, 1.9, -10, 14, -28, matMiracle);
    // Altar of the Sword's Point in NW Transept (The Martyrdom)
    addBox(body, 2.2, 1.1, 1.2, -10, 0.85, -24.8, mat.crimson);
    addBox(body, 0.2, 2.4, 0.2, -10, 2.5, -25.1, mat.gold);

    addBox(body, 1.4, 26, 20, -18, 13, 18, matCaen);
    addBox(body, 1.4, 26, 20,  -2, 13, 18, matCaen);
    addBox(body, 16, 26, 1.6, -10, 13, 28, matCaen);
    addBox(body, 7.6, 14, 1.9, -10, 14, 28, matMiracle);

    // Eastern Choir Transepts (x = +32, z = -26..+26) + St Anselm & St Andrew Romanesque Stair Towers
    addBox(body, 14, 25, 1.5, 32, 12.5, -26, matCaen);
    addBox(body, 14, 25, 1.5, 32, 12.5,  26, matCaen);
    addBox(body, 1.4, 25, 18, 25, 12.5, -17, matCaen);
    addBox(body, 1.4, 25, 18, 39, 12.5, -17, matCaen);
    addBox(body, 1.4, 25, 18, 25, 12.5,  17, matCaen);
    addBox(body, 1.4, 25, 18, 39, 12.5,  17, matCaen);
    [-16.5, 16.5].forEach(function (sz) {
      const stTower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 34, 12), matTrim);
      stTower.position.set(41.5, 17, sz); body.add(stTower);
      addSpire(body, 41.5, 34, sz, 3.25, 7.5, mat.lead, mat.gold);
    });

    /* 3. ELEVATED TRINITY CHAPEL (+46..+66) & THE CORONA ROTUNDA (+66..+78) */
    addBox(body, 20, 2.2, 22, 56, 1.1, 0, matTrim); // Raised pilgrims' platform
    addShellBox('northShell', 20, 24, 1.4, 56, 12, -11, matCaen);
    addShellBox('southShell', 20, 24, 1.4, 56, 12,  11, matCaen);
    for (let tx = 49; tx <= 63; tx += 4.6) {
      [-6.2, 6.2].forEach(function (tz) {
        const col1 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 12, 10), mat.marble);
        col1.position.set(tx - 0.55, 8.2, tz); body.add(col1);
        const col2 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 12, 10), mat.marble);
        col2.position.set(tx + 0.55, 8.2, tz); body.add(col2);
      });
      addShellBox('northShell', 2.6, 11.5, 1.7, tx, 13.5, -11.2, matMiracle);
      addShellBox('southShell', 2.6, 11.5, 1.7, tx, 13.5,  11.2, matMiracle);
    }
    // St Thomas Becket's Shrine Site: single tall Sanctuary Candle on pale stone plinth
    addBox(body, 4.4, 0.45, 3.2, 56, 2.4, 0, matCaen);
    addCandle(56, 4.4, 0, true, 3.4, 1.8); // Iconic tall vigil candle

    // The Corona (Becket's Crown) — Circular Rotunda at East End (+72)
    const corona = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.4, 24, 16), matCaen);
    corona.position.set(72, 12, 0); corona.castShadow = true; body.add(corona);
    addBox(body, 1.4, 2.2, 1.4, 65.2, 3.3, 0, matTrim); // St Augustine's Chair
    const coronaRoof = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 1.2, 16), mat.lead);
    coronaRoof.position.set(72, 24.6, 0); roof.add(coronaRoof);

    /* 4. 72m BELL HARRY TOWER (x = -10, z = 0) — Four Octagonal Corner Turrets, Zero Cones */
    addBox(body, 15.6, 46, 15.6, -10, 47, 0, matCaen);
    addBox(body, 16.8, 1.4, 16.8, -10, 46, 0, matTrim);
    addBox(body, 16.8, 1.4, 16.8, -10, 70, 0, matTrim);
    // Openwork battlements & 4 octagonal corner turrets to 74m
    [[-8.0,-8.0],[8.0,-8.0],[-8.0,8.0],[8.0,8.0]].forEach(function (c) {
      const oct = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 48, 8), matTrim);
      oct.position.set(-10 + c[0], 50, c[1]); body.add(oct);
      addSpire(body, -10 + c[0], 74, c[1], 1.48, 7.2, matTrim, mat.gold);
    });
    [-7.9, 7.9].forEach(function (s) {
      [-3.0, 3.0].forEach(function (o) {
        addBox(body, 2.6, 14, 0.5, -10 + o, 57, s, matMiracle);
        addBox(body, 0.5, 14, 2.6, -10 + s, 57, o, matMiracle);
      });
    });

    /* 5. 52m TWIN WESTERN TOWERS (Arundel & Dunstan) + South-West Porch + Open West Portal */
    [-10.2, 10.2].forEach(function (tz) {
      addBox(body, 9.6, 47, 9.6, -72.5, 23.5, tz, matCaen);
      [15, 29, 43, 47].forEach(function (sy) { addBox(body, 10.2, 0.8, 10.2, -72.5, sy, tz, matTrim); });
      [[-4.4,-4.4],[4.4,-4.4],[-4.4,4.4],[4.4,4.4]].forEach(function (p) {
        addBox(body, 1.1, 3.8, 1.1, -72.5 + p[0], 48.9, tz + p[1], matTrim);
        addSpire(body, -72.5 + p[0], 50.8, tz + p[1], 0.82, 5.4, matTrim, mat.gold);
      });
    });
    // Projecting South-West Porch
    addBox(body, 6.2, 11.5, 5.2, -72.5, 5.75, 17.2, matCaen);
    // West Front central bay tagged westShell for Nave & Pulpitum sightline
    addShellBox('westShell', 2.2, 20, 10.8, -72.5, 16.5, 0, matCaen);
    addShellBox('westShell', 2.5, 12.5, 6.6, -72.5, 17.2, 0, matMiracle);

    /* 6. EXTRUDED DOUBLE-PITCHED GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(50, 14.2, 6.4, mat.lead); nRoof.position.set(-43, 27, 0); roof.add(nRoof);
    const cRoof = createGableRoof(48, 14.2, 6.4, mat.lead); cRoof.position.set(22, 27, 0); roof.add(cRoof);
    const tRoof = createGableRoof(20, 22.4, 6.0, mat.lead); tRoof.position.set(56, 24, 0); roof.add(tRoof);
    const wTRoof = createGableRoof(56, 16.4, 6.0, mat.lead); wTRoof.rotation.y = Math.PI / 2; wTRoof.position.set(-10, 26, 0); roof.add(wTRoof);
    const eTRoof = createGableRoof(52, 14.4, 5.6, mat.lead); eTRoof.rotation.y = Math.PI / 2; eTRoof.position.set(32, 25, 0); roof.add(eTRoof);

    [-1, 1].forEach(function (side) {
      const na = createLeanToRoof(50, 6.4, 3.2, side, mat.lead); na.position.set(-43, 14, side * 6.8); roof.add(na);
      const ca = createLeanToRoof(48, 6.0, 3.2, side, mat.lead); ca.position.set(22, 14, side * 6.8); roof.add(ca);
    });

    /* 7. INTERIOR: Clustered Piers, Lierne Vault Ribs, Carved Pulpitum Screen & High Altar */
    for (let x = -62; x <= 40; x += 8.2) {
      if (Math.abs(x + 10) < 9 || Math.abs(x - 32) < 8) continue;
      [-6.5, 6.5].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 14, 12), matTrim);
        p.position.set(x, 7, z); body.add(p);
      });
      body.add(createRibArch([x, 14, -6.5], [x, 26.2, 0], [x, 14, 6.5], 0.26, matTrim));
    }
    // Carved Pulpitum Choir Screen at x = -1 with 6 gilded royal niches & open central archway
    addBox(body, 2.4, 8.2, 4.4, -1, 4.1, -4.4, matTrim);
    addBox(body, 2.4, 8.2, 4.4, -1, 4.1,  4.4, matTrim);
    addBox(body, 2.4, 2.6, 4.6, -1, 6.9, 0, matTrim);
    [-5.6, -4.2, -2.8, 2.8, 4.2, 5.6].forEach(function (nz) {
      addBox(body, 0.35, 2.4, 0.65, -2.3, 4.6, nz, mat.gold);
    });

    // High Altar & Rood Cross (x = +38)
    addBox(body, 2.4, 1.3, 5.4, 38, 0.95, 0, mat.crimson);
    addBox(body, 0.26, 4.4, 0.26, 38.2, 4.0, 0, mat.gold);
    addBox(body, 0.26, 0.26, 2.2, 38.2, 5.0, 0, mat.gold);

    /* 8. NORTH GREAT CLOISTER (42m x 42m), RECTANGULAR CHAPTER HOUSE & CHRIST CHURCH GATE */
    const clX = -38, clZ = -36, ch = 21;
    addBox(body, 42, 4.8, 4.2, clX, 2.4, clZ - ch + 2.1, matCaen);
    addBox(body, 42, 4.8, 4.2, clX, 2.4, clZ + ch - 2.1, matCaen);
    addBox(body, 4.2, 4.8, 42, clX - ch + 2.1, 2.4, clZ, matCaen);
    addBox(body, 4.2, 4.8, 42, clX + ch - 2.1, 2.4, clZ, matCaen);
    addBox(body, 43, 0.7, 4.5, clX, 5.0, clZ - ch + 2.1, mat.lead);
    addBox(body, 43, 0.7, 4.5, clX, 5.0, clZ + ch - 2.1, mat.lead);
    addBox(body, 4.5, 0.7, 43, clX - ch + 2.1, 5.0, clZ, mat.lead);
    addBox(body, 4.5, 0.7, 43, clX + ch - 2.1, 5.0, clZ, mat.lead);

    // Rectangular Chapter House east of Great Cloister
    addBox(body, 28, 14, 12.5, clX + ch + 14, 7, clZ - 2, matCaen);
    const chRoof = createGableRoof(28.2, 12.8, 4.4, mat.lead);
    chRoof.position.set(clX + ch + 14, 14, clZ - 2); body.add(chRoof);

    // Christ Church Gate to the South-West of the Precinct
    const gateG = new THREE.Group();
    gateG.position.set(-88, 0, 52);
    addBox(gateG, 4.5, 11, 5.5, 0, 5.5, -5.5, matTrim);
    addBox(gateG, 4.5, 11, 5.5, 0, 5.5,  5.5, matTrim);
    addBox(gateG, 4.5, 5.2, 6.2, 0, 8.4, 0, matCaen);
    scene.add(gateG);

    /* Sanctuary Candlelight */
    addCandle(37.8, 2.4, -2.5, true, 2.6);
    addCandle(37.8, 2.4,  2.5, false);
    addCandle(-10, 2.2, -24.5, true, 2.4); // Martyrdom vigil
    addCandle(-42, 4.2, 0, true, 2.0);
    addCandle(18, 4.2, 0, true, 2.0);
    addCandle(clX, 3.6, clZ, true, 1.9);
  }
});
