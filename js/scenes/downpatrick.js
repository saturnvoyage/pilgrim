/* ==========================================================================
   3D SCENE MODULE: Down Cathedral, Downpatrick, County Down (1:1m Massing)
   - Crowning the green Hill of Down in Ulster above the Quoile marshes
   - 38m Battlemented Square West Tower crowned with 4 tall octagonal corner
     pinnacle spirelets (LatheGeometry, zero cones)
   - Gothic Choir-Church vessel (restored 1790-1826 on the 1183 Benedictine
     Abbey site) with stepped buttresses, tall lancets & east gable spirelets
   - South-West Churchyard: Iconic Mourne Granite Grave Slab of St Patrick
     inscribed "PATRIC" (procedural inscription texture) & Celtic High Cross
   - Interior: Historic dark-oak box pews, 1802 Grand Organ & stained glass
   - Non-destructive scene-aware wall transparency + St Patrick & St Brigid
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('downpatrick', {
  defaultViewpoint: 'patrick',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -44, z: 0, yaw: 0, boundsX: [-56, 48], boundsZ: [-42, 46] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 145, target: [-4, 10, 4],  ghost: null },
    patrick: { label: "St Patrick's Grave",  theta: 2.38,  phi: 1.16, radius: 44,  target: [-16, 4, 22], ghost: null },
    west:    { label: 'West Tower & Hill',   theta: -2.35, phi: 1.14, radius: 88,  target: [-26, 18, 4], ghost: null },
    nave:    { label: 'Box Pews & Organ',    theta: -2.56, phi: 1.26, radius: 38,  target: [-4, 7, 0],   ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    altar:   { label: 'East Sanctuary',      theta: -2.44, phi: 1.24, radius: 30,  target: [18, 5, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Patrick',
      name: 'St Patrick, Apostle of Ireland',
      era: '5th Century · Bishop & Patron Saint of Ireland',
      robeColor: '#385e47',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<circle cx="32" cy="36.5" r="2.6" fill="#4f9468"/><circle cx="29" cy="40.5" r="2.6" fill="#4f9468"/><circle cx="35" cy="40.5" r="2.6" fill="#4f9468"/><path d="M32,42 L32,46" stroke="#e0b44c" stroke-width="1.5"/>',
      bio: 'Kidnapped as a youth from Roman Britain and brought to Ireland as a shepherd, Patrick returned as a missionary bishop, founding his first church at nearby Saul and resting by ancient tradition upon the Hill of Down beside St Brigid and St Columba.',
      quotes: [
        {
          text: 'Christ with me, Christ before me, Christ behind me, Christ in me, Christ beneath me, Christ above me.',
          source: 'Lorica of St Patrick (St Patrick’s Breastplate)'
        },
        {
          text: 'I arise today through a mighty strength, the invocation of the Trinity.',
          source: 'Lorica of St Patrick'
        }
      ]
    },
    {
      shortName: 'St Brigid',
      name: 'St Brigid of Kildare',
      era: 'c. AD 451 – 525 · Abbess & Co-Patron of Ireland',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M27,40 L37,40 M32,35 L32,45" stroke="#e0b44c" stroke-width="1.9"/>',
      bio: 'Foundress of Kildare and famed for boundless hospitality and care for the poor. Medieval Ulster tradition commemorates her relics translated in 1185 alongside St Patrick and St Columba beneath the Hill of Down.',
      quotes: [
        {
          text: 'In Down three saints one grave do fill: Brigid, Patrick, and Colum Cille.',
          source: 'Medieval Latin Distich of Downpatrick (1185)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Mourne Granite "PATRIC" Grave Slab Texture */
    function makePatricSlabTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#737678'; g.fillRect(0, 0, 256, 128);
      for (let i = 0; i < 600; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(220,225,228,0.14)' : 'rgba(30,32,34,0.16)';
        g.fillRect((i * 53) % 256, (i * 29) % 128, 3, 3);
      }
      g.strokeStyle = '#3d4042'; g.lineWidth = 5; g.strokeRect(10, 10, 236, 108);
      g.fillStyle = '#e8e2d0'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center';
      g.fillText('✚ PATRIC', 128, 76);
      return new THREE.CanvasTexture(c);
    }

    const matDownStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#b2aaa0', 'rgba(54,50,44,0.30)', 4, 4), roughness: 0.88 });
    const matTrim      = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#cdc4b2', 'rgba(66,60,50,0.28)', 3, 3), roughness: 0.86 });
    const matOak       = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.85 });
    const matGlass     = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Hill of Down rising above the green County Down Drumlins */
    const plain = new THREE.Mesh(new THREE.CircleGeometry(420, 48), new THREE.MeshStandardMaterial({ color: 0x3b5834, roughness: 0.98 }));
    plain.rotation.x = -Math.PI / 2; plain.position.y = -10; scene.add(plain);
    const hill = new THREE.Mesh(new THREE.CylinderGeometry(86, 132, 10.2, 36), mat.grass);
    hill.position.set(0, -5.0, 4); hill.receiveShadow = true; scene.add(hill);

    addBox(body, 58, 0.5, 22, 0, 0.25, 0, matTrim);

    /* 1. 38m BATTLEMENTED SQUARE WEST TOWER (x = -29) WITH 4 OCTAGONAL SPIRELETS */
    addBox(body, 9.6, 33, 3.0, -29, 16.5, -3.3, matDownStone);
    addBox(body, 9.6, 33, 3.0, -29, 16.5,  3.3, matDownStone);
    addBox(body, 9.6, 27.2, 4.0, -29, 19.4, 0, matDownStone); // Open West Portal y=0..5.8 for Monk!
    [12, 22, 33].forEach(function (sy) { addBox(body, 10.2, 0.8, 10.2, -29, sy, 0, matTrim); });
    [[-4.6,-4.6],[4.6,-4.6],[-4.6,4.6],[4.6,4.6]].forEach(function (p) {
      addBox(body, 1.0, 2.8, 1.0, -29 + p[0], 34.4, p[1], matTrim);
      addSpire(body, -29 + p[0], 35.8, p[1], 0.72, 4.8, matTrim, mat.gold);
    });

    /* 2. GOTHIC CATHEDRAL VESSEL (-24..+26) */
    addShellBox('westShell', 1.4, 15.6, 21.2, -24.2, 7.8, 0, matDownStone);
    addShellBox('northShell', 50, 10.2, 1.3, 1, 5.1, -10.2, matDownStone);
    addShellBox('southShell', 50, 10.2, 1.3, 1, 5.1,  10.2, matDownStone);
    addShellBox('northShell', 50, 5.6, 1.1, 1, 13.0, -5.2, matDownStone);
    addShellBox('southShell', 50, 5.6, 1.1, 1, 13.0,  5.2, matDownStone);
    for (let x = -18; x <= 20; x += 6.2) {
      addShellBox('northShell', 1.2, 11.2, 1.6, x, 5.6, -11.2, matTrim);
      addShellBox('southShell', 1.2, 11.2, 1.6, x, 5.6,  11.2, matTrim);
      addShellBox('northShell', 2.4, 5.4, 1.5, x, 5.6, -10.2, matGlass);
      addShellBox('southShell', 2.4, 5.4, 1.5, x, 5.6,  10.2, matGlass);
      [-5.0, 5.0].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 10.2, 10), matTrim);
        p.position.set(x, 5.1, z); body.add(p);
      });
      body.add(createRibArch([x, 10.2, -5.0], [x, 15.4, 0], [x, 10.2, 5.0], 0.22, matTrim));
    }

    // East Front (+26) with tall traceried East Window & twin corner spirelets
    addBox(body, 1.5, 16.0, 21.2, 26, 8.0, 0, matDownStone);
    addBox(body, 1.9, 10.2, 6.2, 26, 8.4, 0, matGlass);
    [-10.4, 10.4].forEach(function (ez) {
      addBox(body, 1.6, 16.5, 1.6, 26.2, 8.25, ez, matTrim);
      addSpire(body, 26.2, 16.5, ez, 1.0, 5.2, matTrim, mat.gold);
    });

    /* 3. ICONIC MOURNE GRANITE GRAVE SLAB OF ST PATRICK (South Churchyard, x = -16, z = +22) */
    const grave = new THREE.Group(); grave.position.set(-16, 0, 22);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 2.1), new THREE.MeshStandardMaterial({ map: makePatricSlabTex(), roughness: 0.82 }));
    slab.position.y = 0.35; grave.add(slab);
    // Flanking ancient ringed Celtic High Cross beside St Patrick's Grave
    addBox(grave, 0.42, 4.2, 0.32, -3.4, 2.1, 0, matTrim);
    addBox(grave, 0.32, 0.44, 1.8, -3.4, 3.2, 0, matTrim);
    const crRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.11, 8, 16), matTrim);
    crRing.rotation.y = Math.PI / 2; crRing.position.set(-3.4, 3.2, 0); grave.add(crRing);
    body.add(grave);

    /* 4. EXTRUDED GABLE ROOFS & INTERIOR (Historic Box Pews, 1802 Organ & High Altar) */
    const mRoof = createGableRoof(50.4, 11.2, 4.4, mat.lead); mRoof.position.set(1, 15.8, 0); roof.add(mRoof);
    [-1, 1].forEach(function (s) {
      const a = createLeanToRoof(50, 5.2, 2.4, s, mat.lead); a.position.set(1, 10.2, s * 5.2); roof.add(a);
    });
    // Historic Box Pews & Organ Screen
    addBox(body, 24, 1.8, 2.2, 0, 0.9, -2.6, matOak);
    addBox(body, 24, 1.8, 2.2, 0, 0.9,  2.6, matOak);
    addBox(body, 2.4, 6.2, 5.6, -18, 6.8, 0, matOak); // West Gallery Organ
    addBox(body, 2.0, 1.2, 4.6, 22, 0.9, 0, mat.crimson);
    addBox(body, 0.2, 3.2, 0.2, 22.2, 3.0, 0, mat.gold);
    addBox(body, 0.2, 0.2, 1.5, 22.2, 3.8, 0, mat.gold);

    addCandle(21.8, 2.2, -2.0, true, 2.7);
    addCandle(21.8, 2.2,  2.0, false);
    addCandle(-16, 1.4, 22, true, 2.5); // Vigil light at St Patrick's Grave
  }
});
