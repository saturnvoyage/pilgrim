/* ==========================================================================
   3D SCENE MODULE: St Albans Cathedral (1:1m Proportional Massing, Zero Cones)
   - ~168m total E-W length featuring England's longest medieval nave (13 bays, 85m)
   - Iconic 44m Norman Crossing Tower built from salvaged red Roman bricks of
     Verulamium: flat crenellated parapet, corner pilasters & paired Norman arcades
   - West Front (triple-gabled portals, Decorated Great West Window, pinnacles)
   - North Transept Rose Window & South Transept lancets in Roman brick
   - Interior:
     * Painted Norman nave piers (medieval fresco panels) & St Cuthbert's Rood
       Screen (c. 1350) with open archway & red-and-gold Grand Organ
     * Painted medieval wooden ceiling above Crossing & Presbytery
     * High Altar & towering carved Wallingford Reredos Screen (c. 1484)
     * Saint's Chapel: 14th-century Purbeck marble Shrine of St Alban draped in
       crimson-and-gold embroidered pall, Wooden Watching Loft (N) & Duke
       Humphrey's Chantry (S), plus Shrine of St Amphibalus in the Retrochoir
     * East Lady Chapel (1308-1326) glowing with Decorated Gothic stained glass
   - Setting: Holywell Hill sloping down to Verulamium Park & River Ver, plus
     1365 Abbey Gateway to the West & Vintry Garden / Cloister remains to the South
   - Non-destructive scene-aware wall transparency + stacked St Alban &
     St Amphibalus medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('stalbans', {
  defaultViewpoint: 'tower',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -102, z: 0, yaw: 0, boundsX: [-114, 78], boundsZ: [-56, 66] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 245, target: [-6, 10, 4],   ghost: null },
    tower:   { label: 'Roman Brick Tower',   theta: -2.35, phi: 1.15, radius: 138, target: [-16, 20, 4],  ghost: null },
    west:    { label: 'West Front & Gate',   theta: -2.52, phi: 1.16, radius: 126, target: [-74, 15, 6],  ghost: null },
    nave:    { label: 'Longest Nave',        theta: -2.58, phi: 1.26, radius: 62,  target: [-46, 10, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    screen:  { label: 'Rood & Wallingford',  theta: -2.48, phi: 1.24, radius: 44,  target: [12, 8, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    shrine:  { label: "St Alban's Shrine",   theta: -2.44, phi: 1.24, radius: 28,  target: [36, 5, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    lady:    { label: 'Lady Chapel',         theta: 0.72,  phi: 1.20, radius: 42,  target: [64, 7, 0],    ghost: { shells: ['ladyShell'], roof: true, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Alban',
      name: 'St Alban, Protomartyr of Britain',
      era: 'c. AD 300 · Roman Citizen & First British Martyr (Verulamium)',
      robeColor: '#8b2635',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,45 L38,34 M35,34 L38,34 L38,37" fill="none" stroke="#e0b44c" stroke-width="1.8" stroke-linecap="round"/><path d="M27,35 C32,38 35,41 37,46" fill="none" stroke="#6aa67f" stroke-width="1.8" stroke-linecap="round"/>',
      bio: 'A pagan citizen of Roman Verulamium who sheltered a hunted Christian priest, received baptism from him, and exchanged cloaks to take his place before the Roman magistrate. Led across the River Ver up Holywell Hill, he became Britain’s first recorded Christian martyr.',
      quotes: [
        {
          text: 'I am called Alban by my parents; and I worship and adore the true and living God, who created all things.',
          source: 'Bede, Historia Ecclesiastica I.7 (Passion of St Alban)'
        },
        {
          text: 'The site of his martyrdom on the hillside above Verulamium drew pilgrims from late Roman times—visited by St Germanus of Auxerre in AD 429.',
          source: 'Constantius of Lyon, Life of St Germanus'
        }
      ]
    },
    {
      shortName: 'St Amphibalus',
      name: 'St Amphibalus, Priest & Martyr',
      era: 'c. AD 300 · The Fugitive Priest Sheltered by St Alban',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M32,34 L32,46 M27,39 L37,39" stroke="#e0b44c" stroke-width="1.8"/><circle cx="32" cy="39" r="3.4" fill="none" stroke="#e0b44c" stroke-width="1"/>',
      bio: 'The fugitive Christian clergyman—remembered by the name Amphibalus (“cloak”)—whom Alban hid in his home and whose quiet constancy in prayer converted his host. His reconstructed medieval stone shrine stands in the retrochoir immediately east of St Alban’s.',
      quotes: [
        {
          text: 'Seeing him continue in prayer and vigils day and night, Alban was suddenly touched by divine grace and began to imitate his faith and devotion.',
          source: 'Bede, Historia Ecclesiastica I.7'
        },
        {
          text: 'In exchanging his soldier’s mantle for the priest’s cloak, Alban bore witness that love lays down its life for its friend.',
          source: 'St Albans Abbey Liturgical Commemoration'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Reused Roman Tile-Brick Texture (Flat terracotta courses from Verulamium) */
    function makeRomanBrickTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#c2a992'; // Lime mortar bed
      g.fillRect(0, 0, 256, 256);
      const brickShades = ['#9e4e3a', '#ad5a44', '#8f4432', '#b5674f', '#9a523e'];
      const rowH = 14;
      for (let r = 0; r < 19; r++) {
        const y = r * rowH;
        const off = (r % 2) * 28;
        for (let col = -1; col < 6; col++) {
          const x = col * 56 + off;
          g.fillStyle = brickShades[(r * 3 + col + 10) % brickShades.length];
          g.fillRect(x + 1.5, y + 2, 52, rowH - 3.5);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 4);
      return tex;
    }

    /* Procedural Medieval Pier Wall-Painting Texture (Crucifixion & Coronation frescoes) */
    function makePierFrescoTexture() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#dfd4bc'; g.fillRect(0, 0, 128, 256);
      g.strokeStyle = '#9c362a'; g.lineWidth = 4; g.strokeRect(10, 14, 108, 228);
      /* Upper ochre/crimson Crucifixion panel */
      g.fillStyle = '#b44a38'; g.fillRect(18, 24, 92, 98);
      g.fillStyle = '#e5be5c'; g.fillRect(58, 36, 12, 74); g.fillRect(36, 56, 56, 10);
      /* Lower woad-blue Virgin & Child panel */
      g.fillStyle = '#2c4c6b'; g.fillRect(18, 134, 92, 98);
      g.fillStyle = '#e5be5c'; g.beginPath(); g.arc(64, 162, 16, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d9b58a'; g.fillRect(46, 180, 36, 46);
      return new THREE.CanvasTexture(c);
    }

    /* Procedural Painted Wooden Presbytery Ceiling (Red, Gold & Heraldic Panels) */
    function makePaintedCeilingTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#3c251c'; g.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          g.fillStyle = (r + col) % 2 === 0 ? '#7c2429' : '#243c54';
          g.fillRect(col * 64 + 4, r * 64 + 4, 56, 56);
          g.strokeStyle = '#d9ae4e'; g.lineWidth = 3;
          g.strokeRect(col * 64 + 4, r * 64 + 4, 56, 56);
          g.fillStyle = '#e6bd56';
          g.beginPath(); g.arc(col * 64 + 32, r * 64 + 32, 9, 0, Math.PI * 2); g.fill();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 2);
      return tex;
    }

    /* Materials */
    const matRomanBrick = new THREE.MeshStandardMaterial({ map: makeRomanBrickTexture(), roughness: 0.90 });
    const matClunch     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd7c4', 'rgba(84,74,58,0.24)', 4, 4), roughness: 0.85 });
    const matFlintTrim  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#bfb6a2', 'rgba(68,60,48,0.32)', 3, 3), roughness: 0.90 });
    const matPurbeck    = new THREE.MeshStandardMaterial({ color: 0x35383e, roughness: 0.34, metalness: 0.14 });
    const matOak        = new THREE.MeshStandardMaterial({ color: 0x4c3420, roughness: 0.86 });
    const matFresco     = new THREE.MeshStandardMaterial({ map: makePierFrescoTexture(), roughness: 0.86 });
    const matCeiling    = new THREE.MeshStandardMaterial({ map: makePaintedCeilingTexture(), roughness: 0.65 });
    const matPall       = new THREE.MeshStandardMaterial({ color: 0x8a1e2b, roughness: 0.68 });

    const matWestGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('west'),    emissive: 0xd99632, emissiveIntensity: 0.42, roughness: 0.2 });
    const matRoseGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('rose'),    emissive: 0xde9232, emissiveIntensity: 0.46, roughness: 0.2 });
    const matLadyGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdc9a38, emissiveIntensity: 0.46, roughness: 0.2 });
    const matEastGlass  = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'),    emissive: 0xd69630, emissiveIntensity: 0.42, roughness: 0.2 });

    /* ---------------- Landscape: Holywell Hill, Verulamium Park & River Ver ---------------- */
    const valleyGrass = new THREE.Mesh(
      new THREE.CircleGeometry(460, 48),
      new THREE.MeshStandardMaterial({ color: 0x3f5837, roughness: 0.98 })
    );
    valleyGrass.rotation.x = -Math.PI / 2;
    valleyGrass.position.y = -5.5;
    valleyGrass.receiveShadow = true;
    scene.add(valleyGrass);

    /* River Ver meandering through Verulamium Park below Holywell Hill (South-West) */
    const riverVer = new THREE.Mesh(new THREE.PlaneGeometry(18, 760), mat.water);
    riverVer.rotation.x = -Math.PI / 2;
    riverVer.position.set(-88, -5.1, 138);
    riverVer.rotation.z = 0.72;
    scene.add(riverVer);

    /* Elevated Abbey Plateau atop Holywell Hill */
    const hillPlateau = new THREE.Mesh(new THREE.CylinderGeometry(132, 178, 5.6, 40), mat.grass);
    hillPlateau.position.set(-14, -2.75, 4);
    hillPlateau.receiveShadow = true;
    scene.add(hillPlateau);

    /* Medieval Abbey Gateway (1365) standing West-South-West of the West Front */
    const gateway = new THREE.Group();
    gateway.position.set(-124, 0, 26);
    addBox(gateway, 13, 12.5, 5.2, 0, 6.25, -4.8, matFlintTrim);
    addBox(gateway, 13, 12.5, 5.2, 0, 6.25,  4.8, matFlintTrim);
    addBox(gateway, 13, 6.2, 5.4, 0, 9.4, 0, matFlintTrim); // Open arched carriage passage
    const gwRoof = createGableRoof(13.4, 15.2, 3.2, mat.lead);
    gwRoof.position.set(0, 12.5, 0);
    gateway.add(gwRoof);
    scene.add(gateway);

    /* ---------------- Paving Footprint (~168m E-W, 58m N-S) ---------------- */
    addBox(body, 168, 0.6, 26, -10, 0.3, 0, matFlintTrim);
    addBox(body, 18, 0.6, 58, 0, 0.3, 0, matFlintTrim);

    /* 1. MASSIVE ROMAN-BRICK NORMAN CROSSING TOWER (44m High — Zero Cones) */
    // Main terracotta brick tower shaft (x = -7.8..+7.8, 15.6m square, y = 0..42m)
    addBox(body, 15.6, 20, 15.6, 0, 32, 0, matRomanBrick);
    addBox(body, 16.4, 1.0, 16.4, 0, 31.5, 0, matFlintTrim);
    addBox(body, 16.4, 1.1, 16.4, 0, 42.2, 0, matFlintTrim);
    // Corner clasped Roman-brick stair pilasters
    [[-7.8,-7.8],[7.8,-7.8],[-7.8,7.8],[7.8,7.8]].forEach(function (c) {
      addBox(body, 2.2, 23, 2.2, c[0], 32.5, c[1], matRomanBrick);
    });
    // Crenellated brick parapet (y = 42.5..44.2m)
    for (let p = -6; p <= 6; p += 3) {
      addBox(body, 1.4, 1.7, 0.9, p, 43.4, -7.5, matRomanBrick);
      addBox(body, 1.4, 1.7, 0.9, p, 43.4,  7.5, matRomanBrick);
      addBox(body, 0.9, 1.7, 1.4, -7.5, 43.4, p, matRomanBrick);
      addBox(body, 0.9, 1.7, 1.4,  7.5, 43.4, p, matRomanBrick);
    }
    // Paired Norman belfry windows & triforium arcades on all 4 tower faces
    [-7.9, 7.9].forEach(function (side) {
      [-3.2, 3.2].forEach(function (o) {
        addBox(body, 2.4, 6.2, 0.45, o, 36.8, side, matEastGlass);
        addBox(body, 0.45, 6.2, 2.4, side, 36.8, o, matEastGlass);
        addBox(body, 2.0, 3.8, 0.45, o, 27.6, side, matEastGlass);
        addBox(body, 0.45, 3.8, 2.0, side, 27.6, o, matEastGlass);
      });
    });
    // Low shallow Hertfordshire pyramidal lead roof cap via 4-sided LatheGeometry (faceted 4-sided lead cap, zero cones)
    const capPts = [new THREE.Vector2(6.8, 0), new THREE.Vector2(3.4, 1.3), new THREE.Vector2(0.05, 2.5)];
    const towerCap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 4), mat.lead);
    towerCap.rotation.y = Math.PI / 4;
    towerCap.position.set(0, 42.5, 0);
    body.add(towerCap);
    // Authentic slender Hertfordshire lead needle spike rising gently above the crossing cap
    addSpire(body, 0, 44.8, 0, 0.72, 6.5, mat.lead, mat.gold);

    /* 2. ENGLAND'S LONGEST MEDIEVAL NAVE (13 Bays, x = -94..-8, 86m Long!) & PRESBYTERY (+8..+52) */
    // Mix of pale Clunch/Limestone on West/South bays & warm Roman Brick on East Norman bays
    addShellBox('northShell', 44, 12.5, 1.4, -72, 6.25, -13, matClunch);
    addShellBox('northShell', 42, 12.5, 1.4, -29, 6.25, -13, matRomanBrick);
    addShellBox('southShell', 86, 12.5, 1.4, -51, 6.25,  13, matClunch);
    addShellBox('northShell', 44, 11.5, 1.2, -72, 18.25, -6.5, matClunch);
    addShellBox('northShell', 42, 11.5, 1.2, -29, 18.25, -6.5, matRomanBrick);
    addShellBox('southShell', 86, 11.5, 1.2, -51, 18.25,  6.5, matClunch);

    // Presbytery & Retrochoir (+8..+52)
    addShellBox('northShell', 44, 12.5, 1.4, 30, 6.25, -13, matRomanBrick);
    addShellBox('southShell', 44, 12.5, 1.4, 30, 6.25,  13, matClunch);
    addShellBox('northShell', 44, 11.5, 1.2, 30, 18.25, -6.5, matClunch);
    addShellBox('southShell', 44, 11.5, 1.2, 30, 18.25,  6.5, matClunch);

    // Buttresses & glowing Clerestory windows along the 13-bay Nave & Presbytery
    for (let x = -88; x <= 48; x += 6.6) {
      if (Math.abs(x) < 9.5) continue;
      addShellBox('northShell', 1.3, 13.5, 1.8, x, 6.75, -14.1, matFlintTrim);
      addShellBox('southShell', 1.3, 13.5, 1.8, x, 6.75,  14.1, matFlintTrim);
      addShellBox('northShell', 2.4, 5.4, 1.4, x, 18.6, -6.6, matEastGlass);
      addShellBox('southShell', 2.4, 5.4, 1.4, x, 18.6,  6.6, matEastGlass);
    }

    /* 3. WEST FRONT (x = -94 — Triple-Gabled Portals, Great West Window & Corner Pinnacles) */
    // Open central portal (y = 0..6.4 open for Monk Mode!)
    addShellBox('westShell', 1.8, 24, 9.2, -94, 12, -8.5, matClunch);
    addShellBox('westShell', 1.8, 24, 9.2, -94, 12,  8.5, matClunch);
    addShellBox('westShell', 1.8, 17.6, 8.2, -94, 15.2, 0, matClunch);
    addShellBox('westShell', 2.2, 11.8, 7.2, -94, 15.8, 0, matWestGlass); // Great West Window
    // Triple projecting gothic entrance porches with extruded triangular gables
    [-6.6, 0, 6.6].forEach(function (pz) {
      if (pz !== 0) addShellBox('westShell', 3.4, 7.2, 4.4, -96.2, 3.6, pz, matFlintTrim);
      else {
        addShellBox('westShell', 3.6, 7.6, 1.0, -96.2, 3.8, -2.5, matFlintTrim);
        addShellBox('westShell', 3.6, 7.6, 1.0, -96.2, 3.8,  2.5, matFlintTrim);
        addShellBox('westShell', 3.6, 1.6, 5.6, -96.2, 6.8, 0, matFlintTrim);
      }
      const pGable = createGableRoof(3.8, 5.2, 3.4, matFlintTrim);
      pGable.position.set(-96.2, 7.4, pz);
      addShellMesh('westShell', pGable);
    });
    // Flanking square crocketed pinnacles on West Front
    [-13.4, -4.6, 4.6, 13.4].forEach(function (pz) {
      const h = Math.abs(pz) > 10 ? 26 : 28;
      addBox(body, 1.6, h, 1.6, -94.5, h / 2, pz, matFlintTrim);
      addSpire(body, -94.5, h, pz, 1.05, 5.4, matClunch, mat.gold);
    });

    /* 4. MASSIVE ROMAN-BRICK TRANSEPTS (z = -29..+29) — North Rose Window & South Lancets */
    addBox(body, 1.5, 24, 21, -8, 12, -18.5, matRomanBrick);
    addBox(body, 1.5, 24, 21,  8, 12, -18.5, matRomanBrick);
    addBox(body, 16, 24, 1.8, 0, 12, -29, matRomanBrick);
    // Iconic North Transept Rose Window
    const nRoseRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.45, 12, 24), matFlintTrim);
    nRoseRing.position.set(0, 14.5, -29.8); body.add(nRoseRing);
    const nRoseOut = new THREE.Mesh(new THREE.CircleGeometry(4.2, 24), matRoseGlass);
    nRoseOut.rotation.y = Math.PI; nRoseOut.position.set(0, 14.5, -30.0); body.add(nRoseOut);
    const nRoseIn = new THREE.Mesh(new THREE.CircleGeometry(4.2, 24), matRoseGlass);
    nRoseIn.position.set(0, 14.5, -28.0); body.add(nRoseIn);

    addBox(body, 1.5, 24, 21, -8, 12, 18.5, matRomanBrick);
    addBox(body, 1.5, 24, 21,  8, 12, 18.5, matRomanBrick);
    addBox(body, 16, 24, 1.8, 0, 12, 29, matRomanBrick);
    [-3.6, -1.8, 0, 1.8, 3.6].forEach(function (lx, idx) {
      const lh = idx === 2 ? 12.5 : (idx === 1 || idx === 3 ? 11.2 : 9.8);
      addBox(body, 1.15, lh, 2.1, lx, 12.5, 29, matEastGlass);
    });

    /* 5. DECORATED GOTHIC LADY CHAPEL (+52..+74) AT FAR EAST END */
    addShellBox('ladyShell', 22, 16.5, 1.2, 63, 8.25, -7.2, matClunch);
    addShellBox('ladyShell', 22, 16.5, 1.2, 63, 8.25,  7.2, matClunch);
    addShellBox('ladyShell', 1.4, 16.5, 14.8, 74, 8.25, 0, matClunch);
    addShellBox('ladyShell', 1.7, 11.5, 9.0, 74, 9.2, 0, matLadyGlass); // Great Lady Chapel East Window
    for (let lx = 55.5; lx <= 70.5; lx += 5.0) {
      addShellBox('ladyShell', 3.4, 10.5, 1.45, lx, 9.2, -7.2, matLadyGlass);
      addShellBox('ladyShell', 3.4, 10.5, 1.45, lx, 9.2,  7.2, matLadyGlass);
    }
    // Lady Chapel Altar
    addBox(body, 1.8, 1.2, 4.2, 71.2, 0.9, 0, mat.crimson);
    addBox(body, 0.2, 2.6, 0.2, 71.5, 2.8, 0, mat.gold);

    /* 6. EXTRUDED DOUBLE-PITCHED LEAD GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(86, 13.8, 6.2, mat.lead); nRoof.position.set(-51, 24, 0); roof.add(nRoof);
    const pRoof = createGableRoof(44, 13.8, 6.2, mat.lead); pRoof.position.set(30, 24, 0); roof.add(pRoof);
    const nTRoof = createGableRoof(21, 16.6, 6.0, mat.lead); nTRoof.rotation.y = Math.PI / 2; nTRoof.position.set(0, 24, -18.5); roof.add(nTRoof);
    const sTRoof = createGableRoof(21, 16.6, 6.0, mat.lead); sTRoof.rotation.y = Math.PI / 2; sTRoof.position.set(0, 24,  18.5); roof.add(sTRoof);
    const lRoof = createGableRoof(22.4, 15.2, 4.2, mat.lead); lRoof.position.set(63, 16.5, 0); roof.add(lRoof);

    [-1, 1].forEach(function (side) {
      const na = createLeanToRoof(86, 6.6, 3.2, side, mat.lead); na.position.set(-51, 12.5, side * 6.5); roof.add(na);
      const pa = createLeanToRoof(44, 6.6, 3.2, side, mat.lead); pa.position.set(30, 12.5, side * 6.5); roof.add(pa);
    });

    /* 7. INTERIOR: Painted Norman Piers, St Cuthbert's Rood Screen, Grand Organ,
          Painted Wooden Ceiling, Wallingford Reredos, St Alban's & St Amphibalus's Shrines */
    for (let x = -87; x <= 45; x += 6.6) {
      if (Math.abs(x) < 9.5) continue;
      // North Nave Norman piers (x = -56..-12) display iconic medieval fresco panels!
      const isPaintedPier = (x >= -56 && x <= -12);
      if (isPaintedPier) {
        addBox(body, 2.2, 12.5, 2.2, x, 6.25, -6.4, matRomanBrick);
        const frescoFace = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 5.2), matFresco);
        frescoFace.position.set(x - 1.13, 4.2, -6.4);
        frescoFace.rotation.y = -Math.PI / 2;
        body.add(frescoFace);
      } else {
        const np = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.88, 12.5, 12), matClunch);
        np.position.set(x, 6.25, -6.4); body.add(np);
      }
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.88, 12.5, 12), matClunch);
      sp.position.set(x, 6.25, 6.4); body.add(sp);

      body.add(createRibArch([x, 12.5, -6.4], [x, 23.2, 0], [x, 12.5, 6.4], 0.24, matFlintTrim));
    }

    // Painted Medieval Wooden Ceiling beneath the Presbytery roof (y = 22.8m)
    const ceilingPanel = new THREE.Mesh(new THREE.PlaneGeometry(42, 12.4), matCeiling);
    ceilingPanel.rotation.x = Math.PI / 2;
    ceilingPanel.position.set(29, 22.8, 0);
    body.add(ceilingPanel);

    // St Cuthbert's Rood Screen (c. 1350) at x = -22 with open central archway for Monk + Red & Gold Organ
    addBox(body, 2.0, 7.8, 4.4, -22, 3.9, -4.4, matClunch);
    addBox(body, 2.0, 7.8, 4.4, -22, 3.9,  4.4, matClunch);
    addBox(body, 2.0, 2.2, 4.6, -22, 6.7, 0, matClunch); // y=0..5.6 open archway
    addBox(body, 2.8, 7.4, 7.2, -22, 11.4, 0, matPall);  // Iconic crimson & gold St Albans Organ case
    for (let p = -3.0; p <= 3.0; p += 0.6) {
      const h = 5.4 - Math.abs(p) * 0.35;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, h, 8), mat.gold);
      pipe.position.set(-23.5, 11.4, p); body.add(pipe);
    }

    // Choir Stalls (-18..+18)
    addBox(body, 14, 2.6, 1.6, -13, 1.3, -5.4, matOak);
    addBox(body, 14, 2.6, 1.6, -13, 1.3,  5.4, matOak);
    addBox(body, 14, 2.6, 1.6,  15, 1.3, -5.4, matOak);
    addBox(body, 14, 2.6, 1.6,  15, 1.3,  5.4, matOak);

    // High Altar & Towering Wallingford Reredos Screen (c. 1484, x = +29)
    addBox(body, 2.4, 1.3, 5.4, 25.5, 0.95, 0, mat.crimson);
    addBox(body, 0.24, 3.8, 0.24, 25.8, 3.4, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.9, 25.8, 4.4, 0, mat.gold);

    addBox(body, 1.8, 12.2, 11.2, 29.2, 6.1, 0, matClunch); // Towering Wallingford Screen
    for (let row = 0; row < 3; row++) {
      for (let nz = -4.5; nz <= 4.5; nz += 1.5) {
        addBox(body, 0.3, 2.2, 0.72, 28.2, 3.2 + row * 3.1, nz, mat.gold);
      }
    }

    // SAINT'S CHAPEL (+30..+46): Shrine of St Alban, Wooden Watching Loft (N) & Duke Humphrey's Chantry (S)
    // 14th-century Purbeck Marble Pedestal Shrine of St Alban draped in embroidered crimson-and-gold pall
    addBox(body, 5.6, 0.75, 4.6, 36.5, 0.68, 0, matFlintTrim); // Raised Purbeck step
    addBox(body, 3.2, 2.4, 1.7, 36.5, 2.2, 0, matPurbeck);     // Carved 14th-century Purbeck pedestal
    addBox(body, 3.35, 1.15, 1.85, 36.5, 3.7, 0, matPall);     // Crimson velvet embroidered canopy pall
    addBox(body, 3.45, 0.22, 1.95, 36.5, 4.35, 0, mat.gold);   // Gilded cresting & reliquary trim
    // Wooden Watching Loft (c. 1400) immediately North of St Alban's Shrine
    addBox(body, 5.8, 5.4, 2.2, 36.5, 2.7, -5.0, matOak);
    // Duke Humphrey's Chantry immediately South of St Alban's Shrine
    addBox(body, 5.6, 5.8, 2.2, 36.5, 2.9,  5.0, matClunch);

    // Shrine of St Amphibalus (Retrochoir, x = +47.5, z = -3.8)
    addBox(body, 2.6, 2.0, 1.4, 47.5, 1.3, -3.8, matClunch);
    addBox(body, 2.7, 0.22, 1.5, 47.5, 2.4, -3.8, mat.gold);

    /* Vintry Garden / Cloister Remains on South Side */
    const clX = -32, clZ = 30, ch = 15;
    addBox(body, 30, 2.6, 1.6, clX, 1.3, clZ + ch, matRomanBrick);
    addBox(body, 1.6, 2.6, 30, clX - ch, 1.3, clZ, matRomanBrick);
    addBox(body, 1.6, 2.6, 30, clX + ch, 1.3, clZ, matRomanBrick);

    /* Vivid Flickering Sanctuary & Martyr Shrine Candlelight */
    addCandle(34.5, 2.9, -1.3, true, 3.1);
    addCandle(34.5, 2.9,  1.3, false);
    addCandle(38.5, 2.9, -1.3, false);
    addCandle(38.5, 2.9,  1.3, false);
    addCandle(47.5, 2.7, -3.8, true, 2.2); // St Amphibalus vigil
    addCandle(25.3, 2.4, -2.5, true, 2.7); // High Altar
    addCandle(25.3, 2.4,  2.5, false);
    addCandle(-48, 4.2, 0, true, 2.1);     // Longest Nave
    addCandle(-14, 4.2, 0, true, 2.1);
    addCandle(71.0, 2.3, -2.0, true, 2.4); // Lady Chapel
    addCandle(71.0, 2.3,  2.0, false);
  }
});
