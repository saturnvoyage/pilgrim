/* ==========================================================================
   3D SCENE MODULE: Aylesford Priory (The Friars), Kent (1:1m Massing)
   - First Carmelite Friary in Europe (founded AD 1242, restored 1949)
     standing beside the River Medway along the Pilgrims' Way to Canterbury
   - Medieval 14th-century Kentish Ragstone Gatehouse & Cloister Courtyard
     with half-timbered Pilgrims' Hall and warm Kent peg-tile roofs
   - Iconic 1958 Open-Air Shrine of Our Lady of Mount Carmel & Relic Chapel
     of St Simon Stock: sweeping curved stone cloister wall, timber-framed
     Sanctuary Canopy & glowing votive candle bank facing the Shrine Piazza
   - Peace Garden & Rosary Way overlooking the River Medway
   - Non-destructive scene-aware wall transparency + St Simon Stock &
     Our Lady of Mount Carmel medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('aylesford', {
  defaultViewpoint: 'shrine',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -48, z: 0, yaw: 0, speed: 0.30, boundsX: [-62, 62], boundsZ: [-48, 52] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 148, target: [4, 8, 4],    ghost: null },
    shrine:    { label: 'Open-Air Shrine',     theta: -2.35, phi: 1.15, radius: 58,  target: [22, 7, 0],   ghost: null },
    gatehouse: { label: '14th-C. Gatehouse',   theta: -2.42, phi: 1.14, radius: 56,  target: [-38, 8, 2],  ghost: null },
    cloister:  { label: 'Friars Cloister',     theta: 2.12,  phi: 1.12, radius: 54,  target: [-10, 6, 16], ghost: null },
    relic:     { label: "St Simon's Relic Chapel",theta: -2.44, phi: 1.24, radius: 24, target: [34, 4, 0], ghost: { shells: ['shrineShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Simon Stock',
      name: 'St Simon Stock, Carmelite Prior General',
      era: 'c. AD 1165 – 1265 · Carmelite Friar of Aylesford',
      robeColor: '#5c402c',
      headgear: 'tonsure',
      emblemSvg: '<rect x="27.5" y="36" width="9" height="10" rx="1" fill="#6d4f37" stroke="#e0b44c" stroke-width="1.2"/><path d="M32,38 L32,44 M29.5,41 L34.5,41" stroke="#e0b44c" stroke-width="1.1"/>',
      bio: 'English hermit who joined the newly arrived Carmelite friars at Aylesford in 1242 and became Prior General of the Order. Remembered for the hymn Flos Carmeli and the Brown Scapular devotion; his relic returned to Aylesford in 1951.',
      quotes: [
        {
          text: 'Flos Carmeli, vitis florigera, splendor caeli — Flower of Carmel, blossoming vine, splendour of heaven.',
          source: 'Hymn attributed to St Simon Stock (13th century)'
        }
      ]
    },
    {
      shortName: 'Mount Carmel',
      name: 'Our Lady of Mount Carmel (The Friars)',
      era: 'AD 1242 Foundation · Restored by the Carmelites in 1949',
      robeColor: '#2c4c6b',
      headgear: 'crown',
      emblemSvg: '<polygon points="32,33 34,38 39,38 35,41 36.5,46 32,43 27.5,46 29,41 25,38 30,38" fill="#e0b44c"/>',
      bio: 'Granted to Carmelite hermits arriving from the Holy Land by Lord Richard de Grey in 1242. After four centuries in private hands, the friars returned in 1949 and built the open-air stone shrine welcoming pilgrims on the road to Canterbury.',
      quotes: [
        {
          text: 'In silence and hope shall be your strength — the contemplative witness of Carmel beside the Medway.',
          source: 'Rule of St Albert (Carmelite Rule, Isaiah 30:15)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matRagstone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7bda6', 'rgba(72,64,50,0.30)', 4, 4), roughness: 0.88 });
    const matTrim     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd5be', 'rgba(80,70,56,0.24)', 3, 3), roughness: 0.85 });
    const matPegTile  = new THREE.MeshStandardMaterial({ color: 0x8d4a36, roughness: 0.84 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdca038, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Meadow & River Medway flowing gently to the North */
    const grass = new THREE.Mesh(new THREE.CircleGeometry(360, 48), mat.grass);
    grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
    const medway = new THREE.Mesh(new THREE.PlaneGeometry(580, 26), mat.water);
    medway.rotation.x = -Math.PI / 2; medway.position.set(0, 0.08, -68); medway.rotation.z = -0.08; scene.add(medway);

    /* Paved Pilgrims' Courtyard & Open-Air Shrine Piazza */
    addBox(body, 96, 0.4, 44, -2, 0.2, 6, matTrim);

    /* 1. 14th-CENTURY MEDIEVAL GATEHOUSE (West Entry, x = -40, z = 0, Open Archway for Monk!) */
    addBox(body, 9.5, 10.5, 4.4, -40, 5.25, -4.4, matRagstone);
    addBox(body, 9.5, 10.5, 4.4, -40, 5.25,  4.4, matRagstone);
    addBox(body, 9.5, 5.0, 4.6, -40, 8.0, 0, matRagstone); // y=0..5.5 open carriage arch
    const gwRoof = createGableRoof(10.0, 13.8, 3.6, matPegTile); gwRoof.position.set(-40, 10.5, 0); roof.add(gwRoof);

    /* 2. MEDIEVAL CLOISTER COURTYARD & PILGRIMS' HALL (x = -12, z = +16) */
    const clX = -12, clZ = 16, ch = 13;
    const garth = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), mat.grass);
    garth.rotation.x = -Math.PI / 2; garth.position.set(clX, 0.45, clZ); body.add(garth);
    // North Pilgrims' Hall, South Range, West & East Cloister Ranges with warm Kent peg-tile roofs
    addBox(body, 28, 8.2, 7.6, clX, 4.1, clZ - ch, matRagstone);
    const phRoof = createGableRoof(28.4, 8.2, 3.4, matPegTile); phRoof.position.set(clX, 8.2, clZ - ch); roof.add(phRoof);
    addBox(body, 28, 7.6, 7.2, clX, 3.8, clZ + ch, matRagstone);
    const srRoof = createGableRoof(28.4, 7.8, 3.2, matPegTile); srRoof.position.set(clX, 7.6, clZ + ch); roof.add(srRoof);
    addBox(body, 6.2, 7.2, 22, clX - ch, 3.6, clZ, matRagstone);
    addBox(body, 6.2, 7.2, 22, clX + ch, 3.6, clZ, matRagstone);

    /* 3. ICONIC OPEN-AIR SHRINE & RELIC CHAPEL OF ST SIMON STOCK (East Piazza, x = +16..+40) */
    // Sweeping curved semi-circular stone cloister sanctuary wall enclosing the open-air piazza
    for (let i = -3; i <= 3; i++) {
      const ang = i * (Math.PI / 9);
      const wx = 18 + Math.cos(ang) * 20.5;
      const wz = Math.sin(ang) * 20.5;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(1.3, 6.8, 7.6), matRagstone);
      seg.position.set(wx, 3.4, wz); seg.rotation.y = -ang;
      addShellMesh('shrineShell', seg);
    }
    // Central Open-Air Sanctuary Canopy & High Altar (x = +28, z = 0)
    addBox(body, 9.6, 0.85, 11.2, 28, 0.65, 0, matTrim); // Raised stone sanctuary steps
    [[-4.0,-4.6],[4.0,-4.6],[-4.0,4.6],[4.0,4.6]].forEach(function (p) {
      addBox(body, 0.55, 8.4, 0.55, 28 + p[0], 4.8, p[1], matOak);
    });
    const canRoof = createGableRoof(10.6, 11.6, 4.2, matPegTile); canRoof.position.set(28, 9.0, 0); roof.add(canRoof);
    addSpire(roof, 28, 13.0, 0, 0.85, 4.8, mat.lead, mat.gold); // Slender sanctuary bell-cote spirelet

    // Main Shrine Altar & Tall Ceramic Crucifix
    addBox(body, 2.2, 1.25, 4.8, 28.5, 1.65, 0, mat.crimson);
    addBox(body, 0.24, 4.2, 0.24, 29.0, 4.2, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.9, 29.0, 5.2, 0, mat.gold);

    // Relic Chapel of St Simon Stock immediately behind the High Altar (x = +35)
    addShellBox('shrineShell', 8.5, 7.4, 9.2, 35.5, 3.7, 0, matRagstone);
    addShellBox('shrineShell', 1.4, 4.8, 5.2, 39.8, 4.2, 0, matGlass);
    const relRoof = createGableRoof(8.8, 9.8, 3.2, matPegTile); relRoof.position.set(35.5, 7.4, 0); roof.add(relRoof);
    // Golden Reliquary Pedestal of St Simon Stock inside Relic Chapel
    addBox(body, 1.8, 1.35, 1.4, 35.5, 1.05, 0, matTrim);
    addBox(body, 0.85, 0.72, 0.85, 35.5, 2.1, 0, mat.gold);

    /* Votive Candlelight across the Open-Air Shrine, Relic Chapel & Cloister */
    addCandle(27.5, 2.8, -2.2, true, 3.0);
    addCandle(27.5, 2.8,  2.2, false);
    addCandle(35.5, 2.6, -1.2, true, 2.6); // St Simon Stock Relic
    addCandle(35.5, 2.6,  1.2, false);
    addCandle(18, 2.2, -9.5, true, 2.1);   // Votive candle bank
    addCandle(18, 2.2,  9.5, false);
    addCandle(clX, 2.8, clZ, true, 2.0);
  }
});
