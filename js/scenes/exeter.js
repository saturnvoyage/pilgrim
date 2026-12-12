/* ==========================================================================
   3D SCENE MODULE: Exeter Cathedral, Devon (1:1m Warm Beer & Volcanic Stone)
   - Uniquely built with TWIN MASSIVE 44m NORMAN TRANSEPT TOWERS placed over
     the North & South Transepts (no central tower, no western towers!)
   - World's Longest Uninterrupted Medieval Stone Tierceron Vault (96m
     continuous ribbed ceiling from West Front to East Window!)
   - Famous Sculpted West Front Image Screen studded with gilded medieval
     statuary beneath the Great Decorated West Window
   - Interior: 1484 Exeter Astronomical Clock (N Transept), 18m Carved Oak
     Bishop's Throne (1316), Minstrels' Gallery & projecting East Lady Chapel
   - Non-destructive scene-aware wall transparency + St Peter & Bishop Leofric
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('exeter', {
  defaultViewpoint: 'transepts',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -64, z: 0, yaw: 0, boundsX: [-76, 68], boundsZ: [-48, 48] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 196, target: [2, 10, 2],   ghost: null },
    transepts: { label: 'Twin Transept Towers',theta: -2.28, phi: 1.14, radius: 122, target: [-4, 20, 4],  ghost: null },
    west:      { label: 'West Image Screen',   theta: -2.44, phi: 1.15, radius: 98,  target: [-46, 14, 2], ghost: null },
    vault:     { label: '96m Tierceron Vault', theta: -2.56, phi: 1.26, radius: 52,  target: [-14, 11, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    throne:    { label: "Bishop's Throne & Choir",theta: -2.44, phi: 1.24, radius: 34, target: [22, 6, 0], ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    clock:     { label: '1484 Exeter Clock',   theta: -2.18, phi: 1.22, radius: 30,  target: [-2, 8, -14], ghost: { shells: ['northShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Peter',
      name: 'St Peter the Apostle, Patron of Exeter',
      era: 'AD 1050 Cathedral Foundation · Cathedral Church of St Peter in Exeter',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,45 L38,35 M38,45 L26,35" stroke="#e0b44c" stroke-width="1.9"/>',
      bio: 'Transferred to Exeter in AD 1050 by King Edward the Confessor and Bishop Leofric, St Peter’s Cathedral unites twin massive Norman transept towers with the world’s longest uninterrupted medieval stone rib vault.',
      quotes: [
        {
          text: 'Upon the confession of Christ the living Son of God, this western mother church endures.',
          source: 'Exeter Cathedral Foundation Charter (AD 1050)'
        }
      ]
    },
    {
      shortName: 'Bp Leofric',
      name: 'Bishop Leofric, First Bishop of Exeter',
      era: 'd. AD 1072 · Donor of the Exeter Book of Anglo-Saxon Poetry',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<rect x="25" y="37" width="14" height="9" rx="1" fill="#f3e6c8" stroke="#8b2635" stroke-width="1.1"/>',
      bio: 'Enthroned in Exeter by Edward the Confessor in AD 1050, Leofric bequeathed to his cathedral library the priceless Exeter Book—the greatest surviving anthology of Old English poetry.',
      quotes: [
        {
          text: 'One great English book on all kinds of things wrought in verse — bequeathed to St Peter’s Minster in Exeter.',
          source: 'Inventory of Bishop Leofric (AD 1072, The Exeter Book)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural 1484 Exeter Astronomical Clock Dial */
    function makeExeterClockTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#261e18'; g.fillRect(0, 0, 256, 256);
      g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2);
      g.fillStyle = '#1b2f4d'; g.fill();
      g.strokeStyle = '#e3b84c'; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.arc(128, 128, 32, 0, Math.PI * 2);
      g.fillStyle = '#e5b84c'; g.fill();
      g.strokeStyle = '#f2d26e'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(128, 128); g.lineTo(196, 76); g.stroke();
      return new THREE.CanvasTexture(c);
    }

    const matDevon = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#d4c4aa', 'rgba(76,64,48,0.26)', 4, 4), roughness: 0.86 });
    const matTrim  = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#baa88e', 'rgba(62,52,38,0.32)', 3, 3), roughness: 0.90 });
    const matOak   = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.85 });
    const matGlass = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdca038, emissiveIntensity: 0.46, roughness: 0.2 });
    const matClock = new THREE.MeshStandardMaterial({ map: makeExeterClockTex(), roughness: 0.4 });

    addBox(body, 118, 0.6, 25, 3, 0.3, 0, matTrim);
    addBox(body, 14, 0.6, 44, -2, 0.3, 0, matTrim);

    /* 1. UNIQUE TWIN MASSIVE 44m NORMAN TRANSEPT TOWERS (North & South of Crossing, x = -2, z = ±17.5!) */
    [-17.5, 17.5].forEach(function (tz) {
      addBox(body, 12.2, 42, 12.2, -2, 21, tz, matDevon);
      [14, 24, 34, 42].forEach(function (sy) { addBox(body, 12.8, 0.9, 12.8, -2, sy, tz, matTrim); });
      [[-5.8,-5.8],[5.8,-5.8],[-5.8,5.8],[5.8,5.8]].forEach(function (p) {
        addBox(body, 1.3, 3.2, 1.3, -2 + p[0], 43.6, tz + p[1], matTrim);
        addSpire(body, -2 + p[0], 45.2, tz + p[1], 0.88, 5.2, matTrim, mat.gold);
      });
    });
    // 1484 Exeter Astronomical Clock inside the North Transept base!
    const clk = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 4.0), matClock);
    clk.position.set(-2, 7.8, -11.1); body.add(clk);

    /* 2. UNINTERRUPTED 96m NAVE & CHOIR (-52..+44) + EAST LADY CHAPEL (+44..+61) */
    addShellBox('northShell', 96, 12.0, 1.4, -4, 6.0, -12.2, matDevon);
    addShellBox('southShell', 96, 12.0, 1.4, -4, 6.0,  12.2, matDevon);
    addShellBox('northShell', 96, 11.2, 1.2, -4, 17.6, -6.2, matDevon);
    addShellBox('southShell', 96, 11.2, 1.2, -4, 17.6,  6.2, matDevon);

    // Projecting East Lady Chapel (+44..+61)
    addShellBox('northShell', 17, 12.2, 1.2, 52.5, 6.1, -6.2, matDevon);
    addShellBox('southShell', 17, 12.2, 1.2, 52.5, 6.1,  6.2, matDevon);
    addBox(body, 1.4, 12.4, 13.0, 61, 6.2, 0, matDevon);
    addBox(body, 1.7, 8.2, 6.2, 61, 6.8, 0, matGlass);

    // Sculpted West Front Image Screen (x = -52, open central portal for Monk!)
    addShellBox('westShell', 2.0, 23, 8.8, -52, 11.5, -7.8, matDevon);
    addShellBox('westShell', 2.0, 23, 8.8, -52, 11.5,  7.8, matDevon);
    addShellBox('westShell', 2.0, 17.2, 7.2, -52, 14.4, 0, matDevon);
    addShellBox('westShell', 2.4, 10.5, 6.8, -52, 15.0, 0, matGlass); // Great Decorated West Window
    // Projecting Lower Image Screen with gilded royal & apostolic statuary!
    for (let sz = -10.5; sz <= 10.5; sz += 2.1) {
      if (Math.abs(sz) < 2.2) continue;
      addBox(body, 0.55, 2.0, 0.72, -53.4, 4.2, sz, mat.gold);
      addBox(body, 0.55, 2.0, 0.72, -53.4, 7.0, sz, mat.gold);
    }

    /* 3. CONTINUOUS 96m EXTRUDED LEAD GABLE ROOF & UNBROKEN TIERCERON STONE VAULT! */
    const fullRoof = createGableRoof(96.4, 13.0, 6.2, mat.lead); fullRoof.position.set(-4, 23.2, 0); roof.add(fullRoof);
    const lRoof = createGableRoof(17.2, 13.0, 3.6, mat.lead); lRoof.position.set(52.5, 12.2, 0); roof.add(lRoof);
    [-1, 1].forEach(function (s) {
      const a = createLeanToRoof(96, 6.0, 3.0, s, mat.lead); a.position.set(-4, 12.0, s * 6.2); roof.add(a);
    });

    // Unbroken 96m row of clustered piers & soaring tierceron vault ribs from West to East!
    for (let x = -46; x <= 38; x += 6.4) {
      if (Math.abs(x + 2) < 4) {
        // Still span the vault continuously across the crossing!
        body.add(createRibArch([x, 12.0, -6.0], [x, 22.8, 0], [x, 12.0, 6.0], 0.26, matTrim));
        continue;
      }
      [-6.0, 6.0].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.85, 12.0, 12), matTrim);
        p.position.set(x, 6.0, z); body.add(p);
      });
      body.add(createRibArch([x, 12.0, -6.0], [x, 22.8, 0], [x, 12.0, 6.0], 0.26, matTrim));
    }

    // Pulpitum Screen & Organ (x = +4), 18m Carved Oak Bishop's Throne (1316, x=+26, z=+5.0) & High Altar (+34)
    addBox(body, 2.2, 7.2, 4.0, 4, 3.6, -4.0, matTrim);
    addBox(body, 2.2, 7.2, 4.0, 4, 3.6,  4.0, matTrim);
    addBox(body, 2.2, 2.0, 4.2, 4, 6.2, 0, matTrim);
    addBox(body, 2.8, 6.8, 5.4, 4, 10.6, 0, matOak); // Organ case

    addBox(body, 20, 2.6, 1.5, 18, 1.3, -4.8, matOak);
    addBox(body, 14, 2.6, 1.5, 15, 1.3,  4.8, matOak);
    // Towering 18m Carved Oak Bishop's Throne Canopy (1316) on South Choir side!
    addBox(body, 2.6, 6.2, 2.6, 26, 3.1, 4.8, matOak);
    addSpire(body, 26, 6.2, 4.8, 1.55, 11.5, matOak, mat.gold);

    addBox(body, 2.2, 1.3, 4.8, 34, 0.95, 0, mat.crimson);
    addBox(body, 0.24, 3.8, 0.24, 34.2, 3.5, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.8, 34.2, 4.4, 0, mat.gold);

    addCandle(33.8, 2.4, -2.2, true, 2.8);
    addCandle(33.8, 2.4,  2.2, false);
    addCandle(26, 2.8, 4.8, true, 2.4);
    addCandle(-22, 4.2, 0, true, 2.1);
  }
});
