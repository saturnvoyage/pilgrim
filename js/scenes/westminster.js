/* ==========================================================================
   3D SCENE MODULE: Westminster Abbey (1:1m Proportional Gothic Massing)
   - ~156m total E-W length (West Towers through Henry VII Lady Chapel), zero cones
   - 68.5m Twin Western Towers (Hawksmoor) w/ 4 slender corner pinnacles each
   - Soaring narrow French Rayonnant Nave (31m vault height, double-tier flying
     buttresses) & low stub Crossing Lantern (authentic flat silhouette — no spire)
   - North Transept (Solomon's Porch + North Rose Window) & South Transept
     (Poets' Corner + South Rose Window)
   - Presbytery with procedural Cosmati Pavement (1268), Coronation Chair, High
     Altar & Reredos, and Tomb of the Unknown Warrior in the West Nave
   - Polygonal Chevet Apse enshrining St Edward the Confessor's Cosmati Pedestal
   - Henry VII Lady Chapel (1503-1519): faceted glass bays, 14 Tudor ogee-domed
     flying-buttress turrets (LatheGeometry), interior pendant fan vaults & royal tomb
   - South Great Cloister (34m x 34m) & Octagonal Chapter House + St Margaret's Church
   - Non-destructive scene-aware wall transparency + stacked St Edward & St Peter
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('westminster', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -84, z: 0, yaw: 0, boundsX: [-96, 86], boundsZ: [-56, 72] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 225, target: [4, 10, 8],    ghost: null },
    west:      { label: 'West Towers',         theta: -2.42, phi: 1.15, radius: 148, target: [-48, 24, 4],  ghost: null },
    cloister:  { label: 'Cloister & Chapter',  theta: 2.12,  phi: 1.06, radius: 108, target: [-18, 10, 38], ghost: null },
    nave:      { label: 'Nave & Quire',        theta: -2.58, phi: 1.25, radius: 58,  target: [-32, 12, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    cosmati:   { label: 'Cosmati & Altar',     theta: -2.48, phi: 1.22, radius: 36,  target: [22, 6, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    confessor: { label: "St Edward's Shrine",  theta: -2.42, phi: 1.22, radius: 28,  target: [39, 5, 0],    ghost: { shells: ['southShell', 'apseShell'], roof: true, opacity: 0.14 } },
    henry7:    { label: 'Henry VII Chapel',    theta: 0.72,  phi: 1.18, radius: 44,  target: [66, 9, 0],    ghost: { shells: ['ladyShell'], roof: false, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Edward',
      name: 'St Edward the Confessor, King of England',
      era: 'c. AD 1003 – 1066 · Royal Founder & Confessor',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<circle cx="32" cy="41.5" r="4.2" fill="none" stroke="#e0b44c" stroke-width="1.7"/><polygon points="32,33.5 34.4,37.2 29.6,37.2" fill="#b33224"/>',
      bio: 'Anglo-Saxon king who rebuilt St Peter’s Abbey at Westminster in stone, consecrating it on Holy Innocents’ Day 1065 days before his death. Canonised in 1161 and translated by King Henry III into the Cosmati-inlaid shrine behind the High Altar, Westminster Abbey remains the only major medieval shrine in England still housing its saint’s relics.',
      quotes: [
        {
          text: 'Weep not; I shall not die, but by God’s grace I go to live in the land of the living.',
          source: 'Vita Ædwardi Regis (Deathbed of St Edward, January 1066)'
        },
        {
          text: 'He gave his royal ring in secret to a beggar who asked alms in the name of St John the Evangelist — an emblem remembered on every medieval seal of Westminster.',
          source: 'Aelred of Rievaulx, Life of St Edward the Confessor'
        },
        {
          text: 'Domine, dirige nos — Lord, guide us in justice and mercy.',
          source: 'Westminster Abbey Royal & Liturgical Tradition'
        }
      ]
    },
    {
      shortName: 'St Peter',
      name: 'St Peter the Apostle, Patron of the Abbey',
      era: '1st Century · Prince of the Apostles (Collegiate Church of St Peter)',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,45 L38,35 M38,45 L26,35" stroke="#e0b44c" stroke-width="1.9" stroke-linecap="round"/><circle cx="27" cy="44" r="2.2" fill="none" stroke="#e0b44c" stroke-width="1.2"/><circle cx="37" cy="44" r="2.2" fill="none" stroke="#e0b44c" stroke-width="1.2"/>',
      bio: 'According to venerable medieval legend, St Peter himself crossed the Thames in a fisherman’s boat to consecrate the first church on Thorney Island. Known formally as the Collegiate Church of St Peter at Westminster, the Abbey’s arms still bear his crossed golden keys alongside St Edward’s martlets.',
      quotes: [
        {
          text: 'Thou art the Christ, the Son of the living God.',
          source: 'Gospel of St Matthew 16:16'
        },
        {
          text: 'Come unto Him as unto a living stone, rejected indeed of men, but chosen of God, and precious; ye also, as lively stones, are built up a spiritual house.',
          source: '1 Peter 2:4–5'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Cosmati Pavement (1268) — opus sectile quincunx mosaic */
    function makeCosmatiTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = '#33363c'; // Purbeck marble matrix
      g.fillRect(0, 0, 512, 512);

      // Outer gilded & porphyry border
      g.strokeStyle = '#d4a644'; g.lineWidth = 14; g.strokeRect(18, 18, 476, 476);
      g.strokeStyle = '#7e222e'; g.lineWidth = 8;  g.strokeRect(36, 36, 440, 440);

      // Diamond inner frame (rotated 45 deg)
      g.save();
      g.translate(256, 256);
      g.rotate(Math.PI / 4);
      g.strokeStyle = '#e0b44c'; g.lineWidth = 12; g.strokeRect(-146, -146, 292, 292);
      g.fillStyle = '#2d4e3e'; g.fillRect(-132, -132, 264, 264); // Serpentine green
      g.restore();

      // Four corner roundels + central onyx/porphyry quincunx roundel
      [[116,116],[396,116],[116,396],[396,396]].forEach(function (pt) {
        g.beginPath(); g.arc(pt[0], pt[1], 56, 0, Math.PI * 2);
        g.fillStyle = '#7c212d'; g.fill();
        g.strokeStyle = '#e5be5c'; g.lineWidth = 8; g.stroke();
        g.beginPath(); g.arc(pt[0], pt[1], 24, 0, Math.PI * 2);
        g.fillStyle = '#2a4a3a'; g.fill();
      });

      g.beginPath(); g.arc(256, 256, 86, 0, Math.PI * 2);
      g.fillStyle = '#7c212d'; g.fill();
      g.strokeStyle = '#ebd07b'; g.lineWidth = 12; g.stroke();
      g.beginPath(); g.arc(256, 256, 44, 0, Math.PI * 2);
      g.fillStyle = '#d9b55a'; g.fill();
      g.strokeStyle = '#241c15'; g.lineWidth = 5; g.stroke();

      return new THREE.CanvasTexture(c);
    }

    /* Warm Portland & Reigate Limestone + Purbeck Marble + Stained Glass */
    const matStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd7c4', 'rgba(84,74,58,0.24)', 4, 4), roughness: 0.84 });
    const matTrim  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7bda7', 'rgba(72,62,48,0.30)', 3, 3), roughness: 0.88 });
    const matOak   = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.85 });
    const matPurbeck = new THREE.MeshStandardMaterial({ color: 0x34373d, roughness: 0.32, metalness: 0.16 });
    const matCosmati = new THREE.MeshStandardMaterial({ map: makeCosmatiTexture(), roughness: 0.34, metalness: 0.14 });

    const matWestGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('west'),    emissive: 0xd99832, emissiveIntensity: 0.42, roughness: 0.2 });
    const matRoseGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('rose'),    emissive: 0xdc9232, emissiveIntensity: 0.46, roughness: 0.2 });
    const matLadyGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdc9b38, emissiveIntensity: 0.46, roughness: 0.2 });
    const matApseGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'),    emissive: 0xd69630, emissiveIntensity: 0.42, roughness: 0.2 });

    /* ---------------- Surroundings: St Margaret's Church (North-East) ---------------- */
    const stMarg = new THREE.Group();
    stMarg.position.set(16, 0, -58);
    addBox(stMarg, 34, 11, 16, 0, 5.5, 0, matTrim);
    addBox(stMarg, 6.5, 22, 6.5, -14, 11, 5.5, matStone); // St Margaret's NW bell tower (flat-topped)
    const margRoof = createGableRoof(34.2, 16.4, 3.6, mat.lead);
    margRoof.position.set(0, 11, 0);
    stMarg.add(margRoof);
    scene.add(stMarg);

    /* ---------------- Paving Footprint (~156m E-W, 62m N-S) ---------------- */
    addBox(body, 114, 0.6, 29, -18, 0.3, 0, matTrim);
    addBox(body, 20, 0.6, 62, 0, 0.3, 0, matTrim);
    addBox(body, 36, 0.6, 21, 66, 0.3, 0, matTrim); // Henry VII Lady Chapel platform

    /* 1. SOARING FRENCH RAYONNANT NAVE (-66..-9) & PRESBYTERY (+9..+34) + DOUBLE FLYING BUTTRESSES */
    // Outer aisle walls (z = ±14.5, h = 14m) & towering narrow clerestory walls (z = ±7.2, h = 14..32m)
    addShellBox('northShell', 57, 14, 1.4, -37.5, 7, -14.5, matStone);
    addShellBox('southShell', 57, 14, 1.4, -37.5, 7,  14.5, matStone);
    addShellBox('northShell', 57, 18, 1.2, -37.5, 23, -7.2, matStone);
    addShellBox('southShell', 57, 18, 1.2, -37.5, 23,  7.2, matStone);

    addShellBox('northShell', 25, 14, 1.4, 21.5, 7, -14.5, matStone);
    addShellBox('southShell', 25, 14, 1.4, 21.5, 7,  14.5, matStone);
    addShellBox('northShell', 25, 18, 1.2, 21.5, 23, -7.2, matStone);
    addShellBox('southShell', 25, 18, 1.2, 21.5, 23,  7.2, matStone);

    // Double-tier flying buttresses, tall outer piers & clerestory tracery
    for (let x = -60; x <= 31; x += 7.6) {
      if (Math.abs(x) < 11) continue;
      [-15.8, 15.8].forEach(function (z) {
        const sName = z > 0 ? 'southShell' : 'northShell';
        const sign = z > 0 ? 1 : -1;
        addShellBox(sName, 1.5, 21, 2.2, x, 10.5, z, matTrim);
        addShellBox(sName, 1.1, 4.6, 1.1, x, 23.3, z, matTrim); // Buttress pinnacle
        // Lower & upper flying buttress arches bridging to the 32m clerestory
        [17.5, 24.5].forEach(function (fy) {
          const flyer = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 9.2), matTrim);
          flyer.position.set(x, fy, sign * 11.4);
          flyer.rotation.x = sign * 0.42;
          addShellMesh(sName, flyer);
        });
      });
      addShellBox('northShell', 3.2, 9.5, 1.4, x, 24.5, -7.3, matApseGlass);
      addShellBox('southShell', 3.2, 9.5, 1.4, x, 24.5,  7.3, matApseGlass);
    }

    /* 2. NORTH TRANSEPT (SOLOMON'S PORCH) & SOUTH TRANSEPT (POETS' CORNER) — z = -31..+31 */
    // North Transept (-31..-9)
    addBox(body, 1.4, 31, 22, -9, 15.5, -20, matStone);
    addBox(body, 1.4, 31, 22,  9, 15.5, -20, matStone);
    addBox(body, 18, 31, 1.8, 0, 15.5, -31, matStone);
    // Triple-gabled Solomon's Porch projecting on North Front
    [-5.2, 0, 5.2].forEach(function (px) {
      addBox(body, 4.4, 9.5, 3.6, px, 4.75, -33.2, matTrim);
      const pg = createGableRoof(3.8, 4.6, 2.8, matTrim);
      pg.rotation.y = Math.PI / 2; pg.position.set(px, 9.5, -33.2); body.add(pg);
    });
    // North Rose Window (r = 4.6m)
    const nRoseRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.48, 12, 24), matTrim);
    nRoseRing.position.set(0, 21.5, -31.8); body.add(nRoseRing);
    const nRoseOut = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), matRoseGlass);
    nRoseOut.rotation.y = Math.PI; nRoseOut.position.set(0, 21.5, -32.0); body.add(nRoseOut);
    const nRoseIn = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), matRoseGlass);
    nRoseIn.position.set(0, 21.5, -30.0); body.add(nRoseIn);

    // South Transept / Poets' Corner (+9..+31)
    addBox(body, 1.4, 31, 22, -9, 15.5, 20, matStone);
    addBox(body, 1.4, 31, 22,  9, 15.5, 20, matStone);
    addBox(body, 18, 31, 1.8, 0, 15.5, 31, matStone);
    const sRoseRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.48, 12, 24), matTrim);
    sRoseRing.position.set(0, 21.5, 31.8); body.add(sRoseRing);
    const sRoseOut = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), matRoseGlass);
    sRoseOut.position.set(0, 21.5, 32.0); body.add(sRoseOut);
    const sRoseIn = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), matRoseGlass);
    sRoseIn.rotation.y = Math.PI; sRoseIn.position.set(0, 21.5, 30.0); body.add(sRoseIn);

    /* 3. LOW FLAT-PARAPET CROSSING LANTERN STUMP (Authentic Westminster Silhouette — NO tall central tower) */
    addBox(body, 18.4, 10.5, 18.4, 0, 36.2, 0, matStone);
    addBox(body, 19.2, 1.2, 19.2, 0, 41.8, 0, matTrim);
    for (let k = -8; k <= 8; k += 4) {
      addBox(body, 1.5, 1.6, 0.9, k, 43.0, -9.0, matTrim);
      addBox(body, 1.5, 1.6, 0.9, k, 43.0,  9.0, matTrim);
      addBox(body, 0.9, 1.6, 1.5, -9.0, 43.0, k, matTrim);
      addBox(body, 0.9, 1.6, 1.5,  9.0, 43.0, k, matTrim);
    }

    /* 4. HAWKSMOOR TWIN WESTERN TOWERS (68.5m High — 4 Slender Corner Pinnacles Each, ZERO Cones) */
    [-11.4, 11.4].forEach(function (tz) {
      addBox(body, 10.2, 62, 10.2, -71, 31, tz, matStone);
      // Horizontal Gothic stringcourses & pierced belfry openings
      [16, 30, 44, 56, 62].forEach(function (sy) {
        addBox(body, 10.8, 0.9, 10.8, -71, sy, tz, matTrim);
      });
      addBox(body, 0.5, 11, 4.2, -76.2, 50, tz, matWestGlass);
      addBox(body, 4.2, 11, 0.5, -71, 50, tz + (tz > 0 ? 5.2 : -5.2), matWestGlass);
      // Four slender Hawksmoor corner pinnacles crowned with pointed stone spirelets
      [[-4.7,-4.7],[4.7,-4.7],[-4.7,4.7],[4.7,4.7]].forEach(function (p) {
        addBox(body, 1.15, 3.8, 1.15, -71 + p[0], 63.9, tz + p[1], matTrim);
        addSpire(body, -71 + p[0], 65.8, tz + p[1], 0.85, 6.4, matTrim, mat.gold);
      });
    });
    // West Front central bay tagged westShell (y=0..6.8 open Great West Portal for Monk!)
    addShellBox('westShell', 2.2, 24.5, 12.6, -71, 19.0, 0, matStone);
    addShellBox('westShell', 2.6, 15.5, 7.6, -71, 20.0, 0, matWestGlass);

    /* 5. POLYGONAL FRENCH CHEVET APSE (+34..+48) & SHRINE OF ST EDWARD THE CONFESSOR */
    // Five radiating polygonal apse bay walls curving around the Confessor's Chapel (tagged apseShell)
    for (let i = -2; i <= 2; i++) {
      const ang = i * (Math.PI / 5);
      const ax = 36 + Math.cos(ang) * 12.2;
      const az = Math.sin(ang) * 12.2;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 30, 7.6), matStone);
      wall.position.set(ax, 15, az);
      wall.rotation.y = -ang;
      addShellMesh('apseShell', wall);
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.7, 13, 4.2), matApseGlass);
      win.position.set(ax, 17, az);
      win.rotation.y = -ang;
      addShellMesh('apseShell', win);
    }

    // Elevated Shrine of St Edward the Confessor (x = +39, z = 0)
    addBox(body, 6.6, 0.9, 5.6, 39, 0.75, 0, matTrim);          // Stepped Purbeck dais
    addBox(body, 3.6, 2.2, 2.0, 39, 2.3, 0, matPurbeck);        // Cosmati-inlaid marble base
    addBox(body, 3.8, 0.25, 2.2, 39, 3.5, 0, mat.gold);         // Cornice
    addBox(body, 3.2, 1.4, 1.6, 39, 4.3, 0, matOak);            // Feretory coffin canopy
    addBox(body, 3.3, 0.2, 1.7, 39, 5.1, 0, mat.gold);          // Gilded cresting

    /* 6. HENRY VII LADY CHAPEL (+50..+82 — Perpendicular Cage of Glass, Tudor Cupolas & Pendant Fan Vaults) */
    // Raised entrance bridge & ceremonial steps from the Ambulatory
    addBox(body, 6, 1.6, 12, 49, 0.8, 0, matTrim);
    // Exterior Lady Chapel bays (tagged ladyShell so clicking Henry VII Chapel ghosts the shell!)
    addShellBox('ladyShell', 26, 22, 1.1, 63, 11, -10.2, matStone);
    addShellBox('ladyShell', 26, 22, 1.1, 63, 11,  10.2, matStone);
    for (let lx = 53; lx <= 75; lx += 5.5) {
      addShellBox('ladyShell', 3.8, 15.5, 1.35, lx, 12.5, -10.2, matLadyGlass);
      addShellBox('ladyShell', 3.8, 15.5, 1.35, lx, 12.5,  10.2, matLadyGlass);
    }
    // Polygonal eastern projecting bay windows of Henry VII Chapel
    for (let i = -2; i <= 2; i++) {
      const ang = i * (Math.PI / 5);
      const ex = 74 + Math.cos(ang) * 9.5;
      const ez = Math.sin(ang) * 9.5;
      const bay = new THREE.Mesh(new THREE.BoxGeometry(1.1, 22, 5.4), matStone);
      bay.position.set(ex, 11, ez); bay.rotation.y = -ang;
      addShellMesh('ladyShell', bay);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.35, 15.5, 3.8), matLadyGlass);
      glass.position.set(ex, 12.5, ez); glass.rotation.y = -ang;
      addShellMesh('ladyShell', glass);
    }

    // 14 Signature Octagonal Flying-Buttress Turrets with Curved Tudor Ogee Cupolas (LatheGeometry — Zero Cones!)
    const cupolaPts = [
      new THREE.Vector2(1.05, 0.0),
      new THREE.Vector2(1.12, 0.6),
      new THREE.Vector2(0.85, 1.6),
      new THREE.Vector2(0.35, 2.5),
      new THREE.Vector2(0.02, 3.0)
    ];
    const cupolaGeom = new THREE.LatheGeometry(cupolaPts, 10);
    for (let lx = 52; lx <= 74; lx += 4.4) {
      [-11.2, 11.2].forEach(function (lz) {
        const tur = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 25.5, 8), matTrim);
        tur.position.set(lx, 12.75, lz);
        addShellMesh('ladyShell', tur);
        const cap = new THREE.Mesh(cupolaGeom, mat.lead);
        cap.position.set(lx, 25.5, lz);
        addShellMesh('ladyShell', cap);
      });
    }

    // Interior Pendant Fan Vaults of Henry VII Chapel (solid in body so they gleam inside the ghosted glass cage!)
    const pendantPts = [
      new THREE.Vector2(0.18, 0.0),
      new THREE.Vector2(0.55, 0.7),
      new THREE.Vector2(1.45, 2.0),
      new THREE.Vector2(3.1, 3.3),
      new THREE.Vector2(4.6, 3.8)
    ];
    const pendantGeom = new THREE.LatheGeometry(pendantPts, 12);
    for (let px = 55; px <= 73; px += 6) {
      [-3.8, 3.8].forEach(function (pz) {
        const pend = new THREE.Mesh(pendantGeom, matStone);
        pend.position.set(px, 16.5, pz);
        body.add(pend);
        const dropBoss = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), mat.gold);
        dropBoss.position.set(px, 16.4, pz);
        body.add(dropBoss);
      });
    }
    // Knights of the Bath dark-oak stalls, crimson banners & Henry VII gilt-bronze Tomb
    addBox(body, 18, 3.0, 1.5, 61, 1.8, -6.2, matOak);
    addBox(body, 18, 3.0, 1.5, 61, 1.8,  6.2, matOak);
    for (let bx = 54; bx <= 68; bx += 3.5) {
      [-5.6, 5.6].forEach(function (bz) {
        addBox(body, 1.1, 2.2, 0.14, bx, 6.2, bz, mat.crimson);
      });
    }
    addBox(body, 4.4, 2.2, 3.0, 72.5, 1.7, 0, matPurbeck); // Torrigiano Royal Tomb
    addBox(body, 4.6, 0.35, 3.2, 72.5, 2.95, 0, mat.gold); // Gilt-bronze effigies & grille

    /* 7. EXTRUDED DOUBLE-PITCHED GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(57, 15.2, 7.6, mat.lead); nRoof.position.set(-37.5, 32, 0); roof.add(nRoof);
    const pRoof = createGableRoof(27, 15.2, 7.6, mat.lead); pRoof.position.set(22.5, 32, 0); roof.add(pRoof);
    const nTRoof = createGableRoof(22, 18.6, 7.2, mat.lead); nTRoof.rotation.y = Math.PI / 2; nTRoof.position.set(0, 31, -20); roof.add(nTRoof);
    const sTRoof = createGableRoof(22, 18.6, 7.2, mat.lead); sTRoof.rotation.y = Math.PI / 2; sTRoof.position.set(0, 31,  20); roof.add(sTRoof);
    const ladyRoof = createGableRoof(26, 20.6, 4.2, mat.lead); ladyRoof.position.set(63, 22, 0); roof.add(ladyRoof);

    [-1, 1].forEach(function (side) {
      const na = createLeanToRoof(57, 7.4, 3.8, side, mat.lead); na.position.set(-37.5, 14, side * 7.2); roof.add(na);
      const pa = createLeanToRoof(25, 7.4, 3.8, side, mat.lead); pa.position.set(21.5, 14, side * 7.2); roof.add(pa);
    });

    /* 8. INTERIOR: Purbeck Clustered Piers, 31m Rib Vaults, Unknown Warrior, Quire, Cosmati & High Altar */
    for (let x = -60; x <= 30; x += 7.6) {
      if (Math.abs(x) < 10) continue;
      [-7.0, 7.0].forEach(function (z) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.90, 15.5, 12), matPurbeck);
        pier.position.set(x, 7.75, z); body.add(pier);
      });
      body.add(createRibArch([x, 15.5, -7.0], [x, 31.2, 0], [x, 15.5, 7.0], 0.28, matTrim));
    }

    // Tomb of the Unknown Warrior (West Nave, x = -58, z = 0)
    addBox(body, 2.4, 0.14, 1.4, -58, 0.68, 0, matPurbeck);
    addBox(body, 2.6, 0.10, 1.6, -58, 0.65, 0, mat.crimson); // Poppy border

    // Quire Screen (Pulpitum) at x = -14 with open central archway for Monk + Organ Pipes
    addBox(body, 2.4, 8.0, 4.5, -14, 4.0, -4.7, matTrim);
    addBox(body, 2.4, 8.0, 4.5, -14, 4.0,  4.7, matTrim);
    addBox(body, 2.4, 2.4, 5.0, -14, 6.8, 0, matTrim);
    [-4.8, 4.8].forEach(function (oz) {
      addBox(body, 2.8, 7.2, 3.2, -14, 11.6, oz, matOak);
      for (let p = -1.2; p <= 1.2; p += 0.6) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.4, 8), mat.gold);
        pipe.position.set(-15.5, 11.6, oz + p); body.add(pipe);
      }
    });
    // Quire Stalls (-12..+8)
    addBox(body, 19, 2.8, 1.6, -2, 1.4, -5.6, matOak);
    addBox(body, 19, 2.8, 1.6, -2, 1.4,  5.6, matOak);

    // Cosmati Pavement (1268) in the Sanctuary (x = +19, z = 0, 11m x 11m square)
    const cosmatiSlab = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 11.4), matCosmati);
    cosmatiSlab.rotation.x = -Math.PI / 2;
    cosmatiSlab.position.set(19, 0.66, 0);
    body.add(cosmatiSlab);

    // High Altar, Gilded Reredos Screen (x = +32) & Coronation Chair
    addBox(body, 2.2, 1.3, 5.6, 28.5, 1.0, 0, mat.crimson);
    addBox(body, 0.24, 3.6, 0.24, 28.8, 3.4, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.8, 28.8, 4.3, 0, mat.gold);
    // Reredos Screen with gilded mosaic central bay & open side arches into Confessor's Chapel
    addBox(body, 1.4, 8.6, 7.2, 32.5, 4.3, 0, matTrim);
    addBox(body, 1.6, 4.6, 4.8, 32.5, 4.8, 0, mat.gold);
    // Coronation Chair (King Edward's Chair)
    addBox(body, 0.9, 2.0, 1.0, 24.5, 1.6, -2.8, matOak);
    addBox(body, 0.7, 0.35, 0.8, 24.5, 0.9, -2.8, matTrim); // Stone of Scone shelf

    /* 9. SOUTH GREAT CLOISTER (34m x 34m) & OCTAGONAL CHAPTER HOUSE */
    const clX = -38, clZ = 34, clH = 17;
    const garth = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), mat.grass);
    garth.rotation.x = -Math.PI / 2; garth.position.set(clX, 0.35, clZ); body.add(garth);
    addBox(body, 34, 4.8, 3.8, clX, 2.4, clZ - clH + 1.9, matStone);
    addBox(body, 34, 4.8, 3.8, clX, 2.4, clZ + clH - 1.9, matStone);
    addBox(body, 3.8, 4.8, 34, clX - clH + 1.9, 2.4, clZ, matStone);
    addBox(body, 3.8, 4.8, 34, clX + clH - 1.9, 2.4, clZ, matStone);
    addBox(body, 35, 0.65, 4.1, clX, 5.0, clZ - clH + 1.9, mat.lead);
    addBox(body, 35, 0.65, 4.1, clX, 5.0, clZ + clH - 1.9, mat.lead);
    addBox(body, 4.1, 0.65, 35, clX - clH + 1.9, 5.0, clZ, mat.lead);
    addBox(body, 4.1, 0.65, 35, clX + clH - 1.9, 5.0, clZ, mat.lead);
    // Abbot's Lodging / College Hall on West Range
    addBox(body, 10, 11.5, 34, clX - clH - 5, 5.75, clZ, matTrim);
    const hallRoof = createGableRoof(34.2, 10.4, 3.6, mat.lead);
    hallRoof.rotation.y = Math.PI / 2; hallRoof.position.set(clX - clH - 5, 11.5, clZ); body.add(hallRoof);

    // Octagonal Chapter House (East of Great Cloister, x = +20, z = +42)
    const chX = 20, chZ = 42;
    addBox(body, 14, 9.5, 6.2, 4, 4.75, 38, matStone); // Vestibule from East Cloister
    const oct = new THREE.Mesh(new THREE.CylinderGeometry(10, 10.2, 18, 8), matStone);
    oct.position.set(chX, 9, chZ); oct.castShadow = true; body.add(oct);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      addBox(body, 1.5, 19.5, 1.5, chX + Math.cos(a) * 10.6, 9.75, chZ + Math.sin(a) * 10.6, matTrim);
      const midA = a + Math.PI / 8;
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.5, 4.2), matApseGlass);
      w.position.set(chX + Math.cos(midA) * 9.5, 11, chZ + Math.sin(midA) * 9.5);
      w.rotation.y = -midA; body.add(w);
    }
    const chPts = [new THREE.Vector2(10.5, 0), new THREE.Vector2(5.6, 4.5), new THREE.Vector2(1.2, 7.6), new THREE.Vector2(0.01, 8.2)];
    const chRoof = new THREE.Mesh(new THREE.LatheGeometry(chPts, 8), mat.lead);
    chRoof.position.set(chX, 18, chZ); roof.add(chRoof);

    /* Vivid Sanctuary & Vigil Candlelight */
    addCandle(37.0, 2.8, -1.6, true, 3.0);
    addCandle(37.0, 2.8,  1.6, false);
    addCandle(41.0, 2.8, -1.6, false);
    addCandle(41.0, 2.8,  1.6, false);
    addCandle(28.4, 2.4, -2.6, true, 2.8);
    addCandle(28.4, 2.4,  2.6, false);
    addCandle(70.2, 2.6, -1.6, true, 2.6); // Henry VII Royal Tomb
    addCandle(70.2, 2.6,  1.6, false);
    addCandle(-38, 4.6, 0, true, 2.1);
    addCandle(-2, 4.6, 0, true, 2.1);
    addCandle(clX, 3.5, clZ, true, 1.9);
  }
});
