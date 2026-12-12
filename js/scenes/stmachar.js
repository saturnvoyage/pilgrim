/* ==========================================================================
   3D SCENE MODULE: St Machar's Cathedral, Old Aberdeen (1:1m Silver Granite)
   - World's only fortified granite cathedral overlooking the River Don
   - Twin 34m Fortified Western Towers with sandstone machicolations & Bishop
     Gavin Dunbar's 1530 stepped octagonal stone spires (LatheGeometry, zero cones)
   - Famous 1520 Heraldic Oak Ceiling (procedural 48-shield ceiling texture)
   - Surviving 7-bay Granite Nave with 7-light fortified West Window, plus
     ruined East Choir & Crossing foundations beyond the blocked East Wall
   - Non-destructive scene-aware wall transparency + St Machar & Bishop
     Elphinstone medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('stmachar', {
  defaultViewpoint: 'west',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -46, z: 0, yaw: 0, boundsX: [-56, 48], boundsZ: [-36, 36] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 148, target: [-4, 10, 2],  ghost: null },
    west:    { label: 'Fortified Twin Spires',theta: -2.38, phi: 1.14, radius: 88,  target: [-26, 16, 2], ghost: null },
    east:    { label: 'Ruined Choir & Don',  theta: 0.72,  phi: 1.14, radius: 82,  target: [18, 8, 2],   ghost: null },
    nave:    { label: '1520 Heraldic Ceiling',theta: -2.56, phi: 1.26, radius: 42,  target: [-8, 9, 0],   ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    altar:   { label: 'Sanctuary & Stained Glass',theta: -2.44, phi: 1.24, radius: 28, target: [8, 5, 0],  ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Machar',
      name: 'St Machar (Mochumna) of Aberdeen',
      era: '6th Century · Disciple of St Columba & Apostle of the Picts',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#385e47',
      emblemSvg: '<path d="M26,42 Q30,36 34,42 T40,42" fill="none" stroke="#e0b44c" stroke-width="1.7"/>',
      bio: 'Irish disciple of St Columba sent north from Iona with instructions to build a church where a river bends into the shape of a bishop’s crosier—found here beside the curving River Don in Old Aberdeen around AD 580.',
      quotes: [
        {
          text: 'Seek the place where the river bends like a shepherd’s staff toward the sea; there raise an altar to the living God.',
          source: 'Aberdeen Breviary (1510, Legend of St Machar)'
        }
      ]
    },
    {
      shortName: 'Elphinstone',
      name: 'Bishop William Elphinstone',
      era: 'AD 1431 – 1514 · Bishop of Aberdeen & Founder of King’s College',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<rect x="26" y="37" width="12" height="9" rx="1" fill="#f3e6c8" stroke="#8b2635" stroke-width="1.1"/>',
      bio: 'Reforming Bishop of Aberdeen who commissioned the Aberdeen Breviary, founded the University of Aberdeen in 1495, and began the fortified granite towers and heraldic splendour of St Machar’s.',
      quotes: [
        {
          text: 'Initium sapientiae timor Domini — The fear of the Lord is the beginning of wisdom.',
          source: 'Motto of the University of Aberdeen (1495)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural 1520 Heraldic Oak Ceiling Texture (48 Painted Shields) */
    function makeHeraldicCeilingTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#3d281a'; g.fillRect(0, 0, 256, 256);
      const colors = ['#a82824', '#224a78', '#d9aa3c', '#2e5d40'];
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          const x = col * 64 + 6, y = r * 64 + 6;
          g.strokeStyle = '#c99c3c'; g.lineWidth = 3; g.strokeRect(x, y, 52, 52);
          g.fillStyle = colors[(r * 3 + col) % 4];
          g.beginPath(); g.moveTo(x + 12, y + 10); g.lineTo(x + 40, y + 10);
          g.lineTo(x + 40, y + 30); g.lineTo(x + 26, y + 44); g.lineTo(x + 12, y + 30);
          g.closePath(); g.fill();
          g.strokeStyle = '#f2d06b'; g.lineWidth = 2; g.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 2);
      return tex;
    }

    const matGranite = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#8c8d8f', 'rgba(40,42,46,0.34)', 4, 4), roughness: 0.88 });
    const matTrim    = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#a89b82', 'rgba(54,46,36,0.30)', 3, 3), roughness: 0.88 });
    const matSlate   = new THREE.MeshStandardMaterial({ color: 0x3b444d, roughness: 0.62, metalness: 0.25 });
    const matCeiling = new THREE.MeshStandardMaterial({ map: makeHeraldicCeilingTex(), roughness: 0.68 });
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matGlass   = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdca038, emissiveIntensity: 0.46, roughness: 0.2 });

    /* Seaton Park & Bending River Don to the North */
    const ground = new THREE.Mesh(new THREE.CircleGeometry(380, 48), mat.grass);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const don = new THREE.Mesh(new THREE.PlaneGeometry(580, 22), mat.water);
    don.rotation.x = -Math.PI / 2; don.position.set(0, 0.08, -82); don.rotation.z = 0.14; scene.add(don);

    /* Paving Footprint (Surviving 44m Granite Nave + Ruined East Transepts/Choir) */
    addBox(body, 48, 0.5, 22, -10, 0.25, 0, matTrim);
    addBox(body, 28, 0.35, 34, 24, 0.18, 0, matTrim);

    /* 1. TWIN FORTIFIED GRANITE WESTERN TOWERS (34m) + 1530 OCTAGONAL SANDSTONE SPIRES */
    [-9.2, 9.2].forEach(function (tz) {
      addBox(body, 8.4, 22, 8.4, -33, 11, tz, matGranite);
      addBox(body, 9.2, 1.4, 9.2, -33, 22.4, tz, matTrim); // Fortified machicolated parapet
      addSpire(body, -33, 23.1, tz, 3.6, 12.2, matTrim, mat.gold);
    });
    // Fortified West Front Wall with 7 tall narrow lancets (open lower portal for Monk!)
    addShellBox('westShell', 1.8, 16.5, 11.2, -33, 11.5, 0, matGranite);
    for (let lz = -3.6; lz <= 3.6; lz += 1.2) {
      addShellBox('westShell', 2.2, 7.6, 0.72, -33, 11.8, lz, matGlass);
    }

    /* 2. SURVIVING 7-BAY GRANITE NAVE (-30..+12) */
    addShellBox('northShell', 42, 9.2, 1.3, -9, 4.6, -10.4, matGranite);
    addShellBox('southShell', 42, 9.2, 1.3, -9, 4.6,  10.4, matGranite);
    addShellBox('northShell', 42, 6.2, 1.1, -9, 12.3, -5.2, matGranite);
    addShellBox('southShell', 42, 6.2, 1.1, -9, 12.3,  5.2, matGranite);
    for (let x = -25; x <= 8; x += 5.5) {
      addShellBox('northShell', 2.2, 4.8, 1.5, x, 5.0, -10.4, matGlass);
      addShellBox('southShell', 2.2, 4.8, 1.5, x, 5.0,  10.4, matGlass);
      [-5.1, 5.1].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 9.2, 12), matTrim);
        p.position.set(x, 4.6, z); body.add(p);
      });
    }
    // Blocked East Gable Wall (+12) with glowing stained glass + Ruined Transept & Choir Walls (+12..+36)
    addBox(body, 1.6, 15.6, 21.6, 12, 7.8, 0, matGranite);
    addBox(body, 2.0, 9.5, 6.4, 12, 8.2, 0, matGlass);
    // Ruined South & North Transept granite walls (post-1688 collapse)
    addBox(body, 10, 6.5, 1.3, 17, 3.25, -16, matGranite);
    addBox(body, 10, 7.2, 1.3, 17, 3.6,   16, matGranite);
    addBox(body, 16, 2.4, 1.2, 28, 1.2, -7.2, matTrim);
    addBox(body, 16, 2.4, 1.2, 28, 1.2,  7.2, matTrim);

    /* 3. STEEP SCOTTISH SLATE ROOFS & FAMOUS 1520 HERALDIC OAK CEILING */
    const nRoof = createGableRoof(42.4, 11.2, 5.2, matSlate); nRoof.position.set(-9, 15.4, 0); roof.add(nRoof);
    [-1, 1].forEach(function (s) {
      const a = createLeanToRoof(42, 5.2, 2.5, s, matSlate); a.position.set(-9, 9.2, s * 5.2); roof.add(a);
    });
    const heraldicCeil = new THREE.Mesh(new THREE.PlaneGeometry(41, 10.2), matCeiling);
    heraldicCeil.rotation.x = Math.PI / 2; heraldicCeil.position.set(-9, 14.8, 0); body.add(heraldicCeil);

    // Oak Pews, Communion Table & Cross
    addBox(body, 16, 2.0, 1.4, -12, 1.0, -3.6, matOak);
    addBox(body, 16, 2.0, 1.4, -12, 1.0,  3.6, matOak);
    addBox(body, 2.0, 1.15, 4.4, 8.8, 0.85, 0, mat.crimson);
    addBox(body, 0.2, 3.0, 0.2, 9.0, 2.8, 0, mat.gold);
    addBox(body, 0.2, 0.2, 1.4, 9.0, 3.6, 0, mat.gold);

    addCandle(8.6, 2.1, -1.9, true, 2.7);
    addCandle(8.6, 2.1,  1.9, false);
    addCandle(-14, 3.6, 0, true, 2.1);
  }
});
