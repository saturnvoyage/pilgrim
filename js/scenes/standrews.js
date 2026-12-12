/* ==========================================================================
   3D SCENE MODULE: St Andrews Cathedral, Fife, Scotland (1:1m Cliffside Ruins)
   - Scotland's largest medieval cathedral (~119m long) overlooking the North Sea
   - Iconic Standing Ruins (Default State):
     * Towering 32m East Gable Wall with 3 round-headed Norman windows & twin
       eastern corner turrets crowned with faceted stone spirelets
     * Surviving West Front with Great West Portal (open for Monk) & tall turret
     * Standing South Nave Wall & South Transept chapter-house arcades
     * Freestanding 33m Romanesque Square Tower of St Rule's Church (St Regulus,
       c. 1130) standing in the SE cathedral churchyard!
   - "Reconstruct Great Cathedral" toggle raising full 119m walls, crossing tower,
     octagonal spire & steep Scottish slate gable roofs!
   - Non-destructive scene-aware wall transparency + St Andrew & St Rule
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('standrews', {
  defaultViewpoint: 'eastgable',
  customGround: true,
  toggleLabel: 'Reconstruct Great Cathedral',
  toggleInitialVisible: false,
  monkSpawn: { x: -72, z: 0, yaw: 0, boundsX: [-82, 86], boundsZ: [-52, 68] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 225, target: [4, 10, 8],    ghost: null },
    eastgable: { label: 'East Gable & Sea',    theta: 0.78,  phi: 1.14, radius: 108, target: [42, 16, 2],   ghost: null },
    west:      { label: 'West Portal Ruins',   theta: -2.42, phi: 1.15, radius: 98,  target: [-46, 12, 2],  ghost: null },
    struletwr: { label: "St Rule's Tower",     theta: 1.82,  phi: 1.12, radius: 74,  target: [48, 16, 38],  ghost: null },
    shrine:    { label: "St Andrew's Altar",   theta: -2.46, phi: 1.24, radius: 42,  target: [36, 5, 0],    ghost: { shells: ['southShell'], roof: false, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Andrew',
      name: 'St Andrew, Patron Saint of Scotland',
      era: '1st Century · First-Called Apostle (Kinrymont / St Andrews)',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,35 L38,46 M38,35 L26,46" stroke="#e0b44c" stroke-width="2.4" stroke-linecap="round"/>',
      bio: 'Relics of St Andrew the Apostle were revered on this North Sea headland from Pictish times, drawing medieval pilgrims from across Scotland and Northern Europe to the colossal cathedral dedicated in 1318 in the presence of King Robert the Bruce.',
      quotes: [
        {
          text: 'O good Cross, made beautiful by the limbs of the Lord, receive the disciple of Him who hung upon thee.',
          source: 'Passio Sancti Andreae'
        }
      ]
    },
    {
      shortName: 'St Rule',
      name: 'St Regulus (St Rule) of Patras',
      era: '4th / 8th Century · Guardian of St Andrew’s Relics',
      robeColor: '#3a2c24',
      headgear: 'tonsure',
      emblemSvg: '<rect x="29" y="34" width="6" height="12" fill="none" stroke="#e0b44c" stroke-width="1.5"/>',
      bio: 'According to Scottish medieval tradition, the Greek monk Regulus carried the relics of St Andrew by sea until shipwrecked on the rocky Fife coast. His tall 33-metre Romanesque square tower still stands sentinel beside the cathedral ruins.',
      quotes: [
        {
          text: 'Upon the cliff where the sea cast them ashore, a beacon tower of stone rose to watch over the Apostle’s shrine.',
          source: 'Foundation Legend of St Andrews (12th century)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, makeAshlarTexture } = ctx;

    function addSpire(parent, x, y, z, baseR, height, spireMat) {
      const pts = [new THREE.Vector2(baseR,0), new THREE.Vector2(baseR*0.58,height*0.44), new THREE.Vector2(0.04,height)];
      const sp = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), spireMat);
      sp.position.set(x, y, z); sp.castShadow = true; parent.add(sp);
    }

    const matFife = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c4b496', 'rgba(66,54,38,0.32)', 4, 4), roughness: 0.89 });
    const matDark = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#a89779', 'rgba(52,42,30,0.36)', 3, 3), roughness: 0.92 });
    const matSlate = new THREE.MeshStandardMaterial({ color: 0x3f4a54, roughness: 0.65, metalness: 0.25 });

    /* ---------------- North Sea Cliff Headland of St Andrews, Fife ---------------- */
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), mat.water);
    sea.rotation.x = -Math.PI / 2; sea.position.y = -11; scene.add(sea);
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(118, 138, 11.2, 36), matDark);
    cliff.position.set(-16, -5.6, 12); cliff.receiveShadow = true; scene.add(cliff);
    const turf = new THREE.Mesh(new THREE.CylinderGeometry(116, 118, 0.5, 36), mat.grass);
    turf.position.set(-16, 0.1, 12); turf.receiveShadow = true; scene.add(turf);

    /* ---------------- STANDING CATHEDRAL RUINS (119m Footprint, x = -60..+59) ---------------- */
    addBox(body, 119, 0.45, 22, 0, 0.22, 0, matDark);
    addBox(body, 16, 0.45, 48, 8, 0.22, 0, matDark);

    /* 1. ICONIC 32m STANDING EAST GABLE WALL (x = +58) WITH TWIN TURRET SPIRELETS */
    addBox(body, 1.8, 25, 13.6, 58, 12.5, 0, matFife);
    const eGable = createGableRoof(1.9, 13.6, 7.2, matFife); eGable.position.set(58, 25, 0); body.add(eGable);
    // Three round-headed lower Norman east lancets & great upper lancet recess
    [-3.2, 0, 3.2].forEach(function (lz) { addBox(body, 2.2, 5.4, 1.3, 58, 7.5, lz, mat.glass); });
    addBox(body, 2.2, 9.2, 4.4, 58, 17.5, 0, mat.glass);
    [-7.4, 7.4].forEach(function (ez) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 28, 8), matDark);
      tur.position.set(58, 14, ez); body.add(tur);
      addSpire(body, 58, 28, ez, 1.65, 6.2, matFife);
    });

    /* 2. STANDING WEST FRONT (x = -59, Open Great West Portal for Monk) & SOUTH NAVE WALL */
    addBox(body, 1.8, 22, 5.2, -59, 11, -5.2, matFife);
    addBox(body, 1.8, 16, 5.2, -59, 8,   5.2, matFife);
    addBox(body, 1.8, 11, 5.4, -59, 11.5, 0, matFife); // Open portal y=0..6.0
    const wTur = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 27, 8), matDark);
    wTur.position.set(-59, 13.5, 8.8); body.add(wTur);
    addSpire(body, -59, 27, 8.8, 1.75, 6.2, matFife);

    // Standing South Nave Outer Wall (x = -58..-2, z = +10.8) & Low North Wall Ruin Stubs
    addShellBox('southShell', 56, 13.5, 1.3, -30, 6.75, 10.8, matFife);
    addBox(body, 56, 2.4, 1.3, -30, 1.2, -10.8, matDark);
    // South Transept West Wall & Chapter House entrance arches
    addBox(body, 1.4, 14, 16, 0, 7, 16, matFife);
    addBox(body, 14, 4.2, 1.4, 8, 2.1, 24, matDark);
    // High Altar & St Andrew's Shrine Foundation Dais in the Presbytery (x = +42)
    addBox(body, 5.6, 0.75, 4.8, 42, 0.65, 0, matDark);
    addBox(body, 2.2, 1.1, 4.2, 51, 0.85, 0, matFife);

    /* 3. FREESTANDING 33m ROMANESQUE ST RULE'S TOWER & CHOIR (SE Churchyard, x = +48, z = +38) */
    const sr = new THREE.Group(); sr.position.set(48, 0, 38);
    addBox(sr, 6.4, 33, 6.4, 0, 16.5, 0, matFife); // Famous tall slender square Romanesque tower!
    addBox(sr, 6.9, 0.9, 6.9, 0, 33.2, 0, matDark);
    addBox(sr, 11.5, 10.2, 6.6, 8.8, 5.1, 0, matFife); // Attached Romanesque Choir of St Rule
    body.add(sr);

    /* 4. RECONSTRUCTION LAYER ("Reconstruct Great Cathedral" — hidden by default, zero cones) */
    addBox(roof, 58, 23, 1.3, -30, 11.5, -10.8, matFife);
    addBox(roof, 58, 23, 1.3, -30, 11.5,  10.8, matFife);
    addBox(roof, 42, 23, 1.3,  37, 11.5, -10.8, matFife);
    addBox(roof, 42, 23, 1.3,  37, 11.5,  10.8, matFife);
    addBox(roof, 15, 22, 15, 8, 34, 0, matFife); // Reconstructed Crossing Tower
    addSpire(roof, 8, 45, 0, 5.6, 26, matSlate); // Reconstructed Central Octagonal Spire!
    const rN = createGableRoof(60, 13.8, 6.8, matSlate); rN.position.set(-30, 23, 0); roof.add(rN);
    const rC = createGableRoof(42, 13.8, 6.8, matSlate); rC.position.set(37, 23, 0); roof.add(rC);
    const rT = createGableRoof(48, 15.6, 6.4, matSlate); rT.rotation.y = Math.PI / 2; rT.position.set(8, 23, 0); roof.add(rT);

    addCandle(42, 1.8, 0, true, 3.0);
    addCandle(51, 1.9, 0, true, 2.5);
    addCandle(48, 2.2, 38, true, 2.2);
    addCandle(-56, 2.4, 0, true, 2.0);
  }
});
