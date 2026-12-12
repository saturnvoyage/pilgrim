/* ==========================================================================
   3D SCENE MODULE: Ely Cathedral — "The Ship of the Fens" (1:1m Massing)
   - ~164m overall length rising on the Isle of Ely above the Cambridgeshire Fens
   - Unmistakable Spired Silhouette (all octagonal LatheGeometry — zero cones):
     * 66m Single Asymmetrical West Tower crowned by an octagonal belfry,
       4 tall corner turret spires & historic slender central medieval spire
     * Surviving South-West Transept flanked by twin Norman octagonal turrets
       crowned with tall faceted stone spires
     * Matchless Central Octagon & Rotated Timber Lantern (52m) ringed by
       8 tall flying-buttressed corner spires & central lantern spirelet
     * Main Transepts, Great East Front & NE Lady Chapel all crowned with
       slender octagonal corner turret spires
   - Interior: 12-bay Romanesque Nave, Octagon Star-Vault & gilded Christ in
     Majesty boss, Choir Stalls, Shrine of St Etheldreda, High Altar, Lady Chapel
   - Non-destructive scene-aware wall transparency + stacked St Etheldreda &
     Alan of Walsingham medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('ely', {
  defaultViewpoint: 'west',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -102, z: 0, yaw: 0, boundsX: [-112, 74], boundsZ: [-52, 68] },
  viewpoints: {
    aerial:  { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 245, target: [-4, 12, 4],   ghost: null },
    west:    { label: 'West Tower & Spires', theta: -2.36, phi: 1.15, radius: 158, target: [-54, 28, 8],  ghost: null },
    east:    { label: 'East Front & Spires', theta: 0.72,  phi: 1.14, radius: 132, target: [46, 20, -6],  ghost: null },
    octagon: { label: 'Octagon Lantern',     theta: -2.42, phi: 1.24, radius: 52,  target: [0, 18, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    nave:    { label: 'Romanesque Nave',     theta: -2.58, phi: 1.26, radius: 58,  target: [-40, 11, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    shrine:  { label: 'St Etheldreda',       theta: -2.46, phi: 1.24, radius: 34,  target: [48, 5, 0],    ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    lady:    { label: 'Lady Chapel',         theta: -0.68, phi: 1.22, radius: 38,  target: [28, 8, -28],  ghost: { shells: ['ladyShell'], roof: true, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Etheldreda',
      name: 'St Etheldreda (Æthelthryth) of Ely',
      era: 'c. AD 636 – 679 · East Anglian Queen & Abbess Foundress',
      robeColor: '#2c4c6b',
      headgear: 'crown',
      emblemSvg: '<path d="M32,35 L32,46 M28,39 L36,39" stroke="#e0b44c" stroke-width="1.8"/><path d="M40,34 L40,47" stroke="#e0b44c" stroke-width="1.4"/>',
      bio: 'East Anglian princess and Queen of Northumbria who renounced royal splendour to found a double monastery on the marsh-ringed Isle of Ely in AD 673. Her incorrupt shrine behind the High Altar drew medieval pilgrims across the Fenland causeways for centuries.',
      quotes: [
        {
          text: 'I know well that I deserve this burden upon my neck, for in my youth I bore the needless weight of gold necklaces; and I believe the divine goodness sends this pain to cleanse me.',
          source: 'Bede, Historia Ecclesiastica IV.19'
        },
        {
          text: 'From the watery solitude of the Fens she raised a house of prayer whose bells and spires guided every traveller home.',
          source: 'Liber Eliensis (12th-century Chronicle of Ely)'
        }
      ]
    },
    {
      shortName: 'Walsingham',
      name: 'Alan of Walsingham, Sacrist & Prior',
      era: 'd. c. 1364 · Master Builder of the Ely Octagon',
      robeColor: '#23201e',
      headgear: 'tonsure',
      emblemSvg: '<polygon points="32,34 36,36 38,40 36,44 32,46 28,44 26,40 28,36" fill="none" stroke="#e0b44c" stroke-width="1.5"/><circle cx="32" cy="40" r="1.8" fill="#b33224"/>',
      bio: 'When the Norman central tower collapsed in February 1322, Sacrist Alan of Walsingham refused to despair. Clearing the rubble down to bedrock, he laid out an audacious 23-metre eight-sided crossing crowned with a rotated timber lantern and eight soaring spires—a wonder of medieval engineering.',
      quotes: [
        {
          text: 'Putting his trust in the help of God and of His most holy Mother Mary and of the holy virgin Æthelthryth, he set his hand to the work.',
          source: 'Historia Eliensis (on the founding of the Octagon, 1322)'
        },
        {
          text: 'Eight mighty oak timbers suspended in mid-air carry a crown of light above the crossing of the Fens.',
          source: 'Architectural Chronicle of Ely Cathedral'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Octagon Star-Vault Ceiling Texture (with Christ in Majesty central boss) */
    function makeOctagonVaultTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = '#25354a'; // Deep heavenly woad blue
      g.fillRect(0, 0, 512, 512);
      const cx = 256, cy = 256;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        g.strokeStyle = i % 2 === 0 ? '#e6bc55' : '#b88b2e';
        g.lineWidth = i % 2 === 0 ? 7 : 4;
        g.beginPath(); g.moveTo(cx, cy);
        g.lineTo(cx + Math.cos(a) * 246, cy + Math.sin(a) * 246);
        g.stroke();
      }
      g.strokeStyle = '#d9ae4e'; g.lineWidth = 10;
      g.beginPath(); g.arc(cx, cy, 185, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(cx, cy, 74, 0, Math.PI * 2);
      g.fillStyle = '#8b2430'; g.fill();
      g.strokeStyle = '#f2cc68'; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 2);
      g.fillStyle = '#f4d378'; g.fill();
      return new THREE.CanvasTexture(c);
    }

    /* Helper: Faceted 8-Sided Gothic Spire using LatheGeometry (faceted 8-sided masonry/lead, zero cones) */
    function addOctagonalSpire(parent, x, y, z, baseR, height, spireMat, withCross, shellName) {
      const pts = [
        new THREE.Vector2(baseR, 0),
        new THREE.Vector2(baseR * 0.66, height * 0.34),
        new THREE.Vector2(baseR * 0.34, height * 0.68),
        new THREE.Vector2(baseR * 0.11, height * 0.90),
        new THREE.Vector2(0.03, height)
      ];
      const sp = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), spireMat);
      sp.position.set(x, y, z);
      sp.castShadow = true;
      sp.receiveShadow = true;
      if (shellName) addShellMesh(shellName, sp);
      else parent.add(sp);

      if (withCross) {
        const g = new THREE.Group();
        g.position.set(x, y + height, z);
        addBox(g, 0.14, 1.9, 0.14, 0, 0.95, 0, mat.gold);
        addBox(g, 0.14, 0.14, 0.95, 0, 1.35, 0, mat.gold);
        if (shellName) addShellMesh(shellName, g);
        else parent.add(g);
      }
      return sp;
    }

    /* Barnack Oolitic Limestone (Warm Honey-Cream) & Stained Glass */
    const matBarnack = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd1b4', 'rgba(84,68,46,0.24)', 4, 4), roughness: 0.85 });
    const matTrim    = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7b594', 'rgba(72,56,36,0.30)', 3, 3), roughness: 0.89 });
    const matSpireStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#d4c4a4', 'rgba(68,54,36,0.28)', 2, 4), roughness: 0.84 });
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matPurbeck = new THREE.MeshStandardMaterial({ color: 0x34373d, roughness: 0.34, metalness: 0.14 });

    const matEastGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'),    emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });
    const matLanternGlass = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xe3a43b, emissiveIntensity: 0.52, roughness: 0.18 });
    const matLadyGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('west'),    emissive: 0xd99834, emissiveIntensity: 0.44, roughness: 0.2 });
    const matOctVault     = new THREE.MeshStandardMaterial({ map: makeOctagonVaultTexture(), roughness: 0.55, emissive: 0x3b2a10, emissiveIntensity: 0.22 });

    /* ---------------- Fenland Landscape: Isle of Ely Rising Above the Flat Fens ---------------- */
    const fenMat = new THREE.MeshStandardMaterial({ color: 0x3c5236, roughness: 0.98 });
    const fensPlane = new THREE.Mesh(new THREE.CircleGeometry(460, 48), fenMat);
    fensPlane.rotation.x = -Math.PI / 2;
    fensPlane.position.y = -4.2;
    fensPlane.receiveShadow = true;
    scene.add(fensPlane);

    /* River Great Ouse / Fenland Lode winding east of the Isle */
    const ouse = new THREE.Mesh(new THREE.PlaneGeometry(24, 860), mat.water);
    ouse.rotation.x = -Math.PI / 2;
    ouse.position.set(168, -3.9, 0);
    ouse.rotation.z = 0.18;
    scene.add(ouse);

    /* Gentle verdant mound of the Isle of Ely */
    const isleSlope = new THREE.Mesh(new THREE.CylinderGeometry(126, 168, 4.4, 40), mat.grass);
    isleSlope.position.set(-8, -2.1, 4);
    isleSlope.receiveShadow = true;
    scene.add(isleSlope);

    /* Ely Porta (Medieval Gatehouse) to the South-West */
    const porta = new THREE.Group();
    porta.position.set(-84, 0, 62);
    addBox(porta, 14, 11, 8, 0, 5.5, 0, matTrim);
    const pRoof = createGableRoof(14.4, 8.4, 3.0, mat.lead); pRoof.position.set(0, 11, 0); porta.add(pRoof);
    scene.add(porta);

    /* ---------------- Paving Footprint (~164m E-W, 58m N-S) ---------------- */
    addBox(body, 152, 0.6, 27, -2, 0.3, 0, matTrim);
    addBox(body, 19, 0.6, 58, 0, 0.3, 0, matTrim);
    addBox(body, 32, 0.6, 15, 28, 0.3, -27, matTrim); // Lady Chapel floor

    /* 1. COLOSSAL ASYMMETRICAL WEST TOWER (66m) + FOUR CORNER SPIRES + CENTRAL MEDIEVAL SPIRE */
    // Massive Norman square shaft (x = -85..-74, 11.5m square, y = 0..48m)
    addBox(body, 11.5, 48, 11.5, -79.5, 24, 0, matBarnack);
    [14, 24, 34, 44, 48].forEach(function (sy) {
      addBox(body, 12.2, 0.85, 12.2, -79.5, sy, 0, matTrim);
    });
    // Norman west-tower traceried windows
    [-5.85, 5.85].forEach(function (side) {
      addBox(body, 3.6, 9.5, 0.45, -79.5, 39, side, matEastGlass);
      addBox(body, 0.45, 9.5, 3.6, -79.5 + side, 39, 0, matEastGlass);
    });
    // 14th-century Octagonal Upper Belfry Stage (y = 48..65m)
    const westOct = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 17, 8), matBarnack);
    westOct.position.set(-79.5, 56.5, 0); westOct.castShadow = true; body.add(westOct);
    const westOctCrown = new THREE.Mesh(new THREE.CylinderGeometry(6.1, 6.1, 1.3, 8), matTrim);
    westOctCrown.position.set(-79.5, 65.2, 0); body.add(westOctCrown);

    // 4 Tall Slender Octagonal Corner Turrets rising to 68m + Pointed Stone Spires to 77m!
    [[-5.9,-5.9],[5.9,-5.9],[-5.9,5.9],[5.9,5.9]].forEach(function (c) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.75, 68, 8), matTrim);
      tur.position.set(-79.5 + c[0], 34, c[1]); tur.castShadow = true; body.add(tur);
      addOctagonalSpire(body, -79.5 + c[0], 68, c[1], 1.55, 9.5, matSpireStone, true);
    });
    // Historic Slender Central Lead-Clad Medieval Spire crowning the West Tower Octagon (y = 65.5..86.5m!)
    addOctagonalSpire(body, -79.5, 65.5, 0, 4.1, 21.0, mat.lead, true);

    /* Surviving South-West Transept (Asymmetrical West Front) + TWIN TALL FACETED TURRET SPIRES */
    addBox(body, 9.5, 26, 17, -79.5, 13, 14.5, matBarnack);
    const swRoof = createGableRoof(17, 9.8, 3.8, mat.lead);
    swRoof.rotation.y = Math.PI / 2; swRoof.position.set(-79.5, 26, 14.5); body.add(swRoof);
    [-84.2, -74.8].forEach(function (tx) {
      const swTur = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 38, 8), matTrim);
      swTur.position.set(tx, 19, 23.2); swTur.castShadow = true; body.add(swTur);
      addOctagonalSpire(body, tx, 38, 23.2, 2.25, 11.5, matSpireStone, true);
    });

    /* Projecting Early English Galilee Porch (x = -95..-85, open West Portal for Monk Entry!) */
    addShellBox('westShell', 10, 14, 2.4, -90, 7, -4.4, matBarnack);
    addShellBox('westShell', 10, 14, 2.4, -90, 7,  4.4, matBarnack);
    addShellBox('westShell', 10, 7.2, 6.4, -90, 10.4, 0, matBarnack); // y=0..6.8 open portal
    addShellBox('westShell', 10.2, 5.4, 6.8, -90, 10.6, 0, matEastGlass);
    const galRoof = createGableRoof(10.2, 11.4, 3.4, mat.lead);
    galRoof.position.set(-90, 14, 0); roof.add(galRoof);
    [[-95,-5.5],[-95,5.5]].forEach(function (gp) {
      addBox(body, 1.3, 16, 1.3, gp[0], 8, gp[1], matTrim);
      addOctagonalSpire(body, gp[0], 16, gp[1], 0.85, 4.2, matSpireStone, false);
    });

    /* 2. LONG 12-BAY ROMANESQUE NAVE (-74..-11.5) & CHOIR/PRESBYTERY (+11.5..+72) */
    addShellBox('northShell', 62.5, 13, 1.4, -42.75, 6.5, -13.5, matBarnack);
    addShellBox('southShell', 62.5, 13, 1.4, -42.75, 6.5,  13.5, matBarnack);
    addShellBox('northShell', 62.5, 13, 1.2, -42.75, 19.5, -6.6, matBarnack);
    addShellBox('southShell', 62.5, 13, 1.2, -42.75, 19.5,  6.6, matBarnack);

    addShellBox('northShell', 60.5, 13.5, 1.4, 41.75, 6.75, -13.5, matBarnack);
    addShellBox('southShell', 60.5, 13.5, 1.4, 41.75, 6.75,  13.5, matBarnack);
    addShellBox('northShell', 60.5, 13.5, 1.2, 41.75, 20.25, -6.6, matBarnack);
    addShellBox('southShell', 60.5, 13.5, 1.2, 41.75, 20.25,  6.6, matBarnack);

    for (let x = -68; x <= 66; x += 7.8) {
      if (Math.abs(x) < 13) continue;
      addShellBox('northShell', 1.4, 14.5, 1.8, x, 7.25, -14.6, matTrim);
      addShellBox('southShell', 1.4, 14.5, 1.8, x, 7.25,  14.6, matTrim);
      addShellBox('northShell', 2.6, 6.4, 1.4, x, 20.0, -6.7, matEastGlass);
      addShellBox('southShell', 2.6, 6.4, 1.4, x, 20.0,  6.7, matEastGlass);
      if (x > 14) {
        // Choir flying buttresses + pinnacle spirelets
        [-1, 1].forEach(function (s) {
          const sh = s > 0 ? 'southShell' : 'northShell';
          const fl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 7.8), matTrim);
          fl.position.set(x, 16.5, s * 10.4); fl.rotation.x = s * 0.36;
          addShellMesh(sh, fl);
          addOctagonalSpire(body, x, 14.5, s * 14.6, 0.72, 3.6, matSpireStone, false, sh);
        });
      }
    }

    /* 3. THE MATCHLESS CENTRAL OCTAGON & ROTATED TIMBER LANTERN (52m + 8 SOARING CORNER SPIRES) */
    // Eight monumental chamfered stone crossing piers (radius = 11.6m)
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(ang) * 11.6, pz = Math.sin(ang) * 11.6;
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 27, 8), matTrim);
      pier.position.set(px, 13.5, pz); pier.castShadow = true; body.add(pier);
      // Four diagonal Octagon stone corner walls with tall traceried windows
      if (i % 2 === 0) {
        const wallAng = (i * Math.PI) / 4 + Math.PI / 4;
        const wx = Math.cos(wallAng) * 11.2, wz = Math.sin(wallAng) * 11.2;
        const diagWall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 29, 8.6), matBarnack);
        diagWall.position.set(wx, 14.5, wz); diagWall.rotation.y = -wallAng;
        const shName = wz > 0 ? 'southShell' : 'northShell';
        addShellMesh(shName, diagWall);
        const diagWin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 14, 5.2), matLanternGlass);
        diagWin.position.set(wx, 16.5, wz); diagWin.rotation.y = -wallAng;
        addShellMesh(shName, diagWin);
      }
    }

    // Lower Octagonal Stone Drum Collar (y = 26..34m) + 8 Octagon Corner Pinnacles/Spires
    const octBase = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 12.0, 8, 8), matBarnack);
    octBase.position.set(0, 30, 0); octBase.castShadow = true; body.add(octBase);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const bx = Math.cos(a) * 11.9, bz = Math.sin(a) * 11.9;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, 10, 8), matTrim);
      pin.position.set(bx, 34, bz); body.add(pin);
      addOctagonalSpire(body, bx, 39, bz, 0.98, 6.2, matSpireStone, true);
    }

    // Rotated Timber Lantern Tower (rotated 22.5 deg relative to Octagon, y = 34..51m)
    const lanternG = new THREE.Group();
    lanternG.rotation.y = Math.PI / 8;
    const lanternCore = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.5, 17, 8), matOak);
    lanternCore.position.set(0, 42.5, 0); lanternCore.castShadow = true; lanternG.add(lanternCore);
    // Eight glowing Lantern clerestory windows + 8 tall slender corner turret spires (to 59m!) + flying buttresses
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const lx = Math.cos(a) * 6.4, lz = Math.sin(a) * 6.4;
      const lTur = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 18.5, 8), matTrim);
      lTur.position.set(lx, 43.2, lz); lanternG.add(lTur);
      addOctagonalSpire(lanternG, lx, 52.4, lz, 0.72, 7.2, matSpireStone, true);

      // Flying buttress strut bracing the rotated Lantern down to the stone Octagon
      const brace = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.85, 0.75), matTrim);
      brace.position.set(Math.cos(a) * 8.9, 36.2, Math.sin(a) * 8.9);
      brace.rotation.y = -a;
      brace.rotation.z = -0.52;
      lanternG.add(brace);

      const midA = a + Math.PI / 8;
      const lWin = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.8, 3.4), matLanternGlass);
      lWin.position.set(Math.cos(midA) * 5.95, 42.5, Math.sin(midA) * 5.95);
      lWin.rotation.y = -midA;
      lanternG.add(lWin);
    }
    // Central Octagonal Lantern Crown Lead Spirelet (y = 51..59.5m)
    addOctagonalSpire(lanternG, 0, 51, 0, 3.4, 8.8, mat.lead, true);
    body.add(lanternG);

    // Interior Star-Vaulted Timber Octagon Ceiling & Gilded Christ in Majesty Boss (y = 33.8m)
    const octVaultDisc = new THREE.Mesh(new THREE.CircleGeometry(11.2, 8), matOctVault);
    octVaultDisc.rotation.x = Math.PI / 2;
    octVaultDisc.position.set(0, 33.8, 0);
    body.add(octVaultDisc);

    /* 4. MAIN NORTH & SOUTH TRANSEPTS (z = -29..+29) WITH CORNER TURRET SPIRES */
    addBox(body, 1.4, 26, 18, -8.5, 13, -20, matBarnack);
    addBox(body, 1.4, 26, 18,  8.5, 13, -20, matBarnack);
    addBox(body, 17, 26, 1.6, 0, 13, -29, matBarnack);
    addBox(body, 7.4, 12.5, 1.9, 0, 13.5, -29, matEastGlass);

    addBox(body, 1.4, 26, 18, -8.5, 13, 20, matBarnack);
    addBox(body, 1.4, 26, 18,  8.5, 13, 20, matBarnack);
    addBox(body, 17, 26, 1.6, 0, 13, 29, matBarnack);
    addBox(body, 7.4, 12.5, 1.9, 0, 13.5, 29, matEastGlass);

    [[-8.6,-29.2],[8.6,-29.2],[-8.6,29.2],[8.6,29.2]].forEach(function (tc) {
      const tt = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 28, 8), matTrim);
      tt.position.set(tc[0], 14, tc[1]); body.add(tt);
      addOctagonalSpire(body, tc[0], 28, tc[1], 1.18, 6.8, matSpireStone, true);
    });

    /* 5. GREAT EAST FRONT (+72) WITH TWO TIERS OF LANCETS & TWIN OCTAGONAL CORNER SPIRES */
    addBox(body, 1.8, 28, 27.5, 72, 14, 0, matBarnack);
    // Lower tier (3 tall lancets) & Upper tier (5 stepped lancets)
    [-4.2, 0, 4.2].forEach(function (lz) { addBox(body, 2.2, 10.5, 2.2, 72, 9.5, lz, matEastGlass); });
    [-6.0, -3.0, 0, 3.0, 6.0].forEach(function (lz, idx) {
      const h = idx === 2 ? 9.5 : (idx === 1 || idx === 3 ? 8.2 : 6.8);
      addBox(body, 2.2, h, 1.65, 72, 18.8 + (h - 6.8) * 0.25, lz, matEastGlass);
    });
    // Twin Tall Octagonal East Corner Turrets crowned with Pointed Stone Spires (to 42m!)
    [-13.8, 13.8].forEach(function (ez) {
      const et = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 31, 8), matTrim);
      et.position.set(72.4, 15.5, ez); et.castShadow = true; body.add(et);
      addOctagonalSpire(body, 72.4, 31, ez, 1.85, 11.2, matSpireStone, true);
    });

    /* 6. NORTH-EAST LADY CHAPEL (1321-1349, x = +12..+44, z = -34..-20) + 4 CORNER SPIRES */
    addBox(body, 6.5, 9, 8, 12, 4.5, -17, matBarnack); // Vaulted connecting passage
    addShellBox('ladyShell', 32, 19, 1.2, 28, 9.5, -34, matBarnack);
    addShellBox('ladyShell', 32, 19, 1.2, 28, 9.5, -20, matBarnack);
    addShellBox('ladyShell', 1.2, 19, 14, 12, 9.5, -27, matBarnack);
    addShellBox('ladyShell', 1.4, 19, 14, 44, 9.5, -27, matBarnack);
    addShellBox('ladyShell', 1.7, 13.5, 8.8, 44, 10.5, -27, matLadyGlass); // Great Lady Chapel East Window
    for (let lx = 16.5; lx <= 39.5; lx += 5.7) {
      addShellBox('ladyShell', 3.6, 12, 1.45, lx, 10.5, -34, matLadyGlass);
      addShellBox('ladyShell', 3.6, 12, 1.45, lx, 10.5, -20, matLadyGlass);
    }
    [[12,-34.2],[44,-34.2],[12,-19.8],[44,-19.8]].forEach(function (lc) {
      const lt = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 21.5, 8), matTrim);
      lt.position.set(lc[0], 10.75, lc[1]); body.add(lt);
      addOctagonalSpire(body, lc[0], 21.5, lc[1], 1.22, 7.6, matSpireStone, true);
    });
    // Interior Lady Altar
    addBox(body, 1.8, 1.2, 4.2, 41.2, 0.9, -27, mat.crimson);
    addBox(body, 0.2, 2.6, 0.2, 41.5, 2.8, -27, mat.gold);

    /* 7. EXTRUDED DOUBLE-PITCHED LEAD GABLE ROOFS & OUTWARD LEAN-TO AISLE ROOFS */
    const nRoof = createGableRoof(62.5, 14.0, 6.6, mat.lead); nRoof.position.set(-42.75, 26, 0); roof.add(nRoof);
    const cRoof = createGableRoof(60.5, 14.0, 6.8, mat.lead); cRoof.position.set(41.75, 27, 0); roof.add(cRoof);
    const nTRoof = createGableRoof(18, 17.6, 6.2, mat.lead); nTRoof.rotation.y = Math.PI / 2; nTRoof.position.set(0, 26, -20); roof.add(nTRoof);
    const sTRoof = createGableRoof(18, 17.6, 6.2, mat.lead); sTRoof.rotation.y = Math.PI / 2; sTRoof.position.set(0, 26,  20); roof.add(sTRoof);
    const lRoof = createGableRoof(32.2, 14.6, 4.6, mat.lead); lRoof.position.set(28, 19, -27); roof.add(lRoof);

    [-1, 1].forEach(function (side) {
      const na = createLeanToRoof(62.5, 7.0, 3.4, side, mat.lead); na.position.set(-42.75, 13, side * 6.6); roof.add(na);
      const ca = createLeanToRoof(60.5, 7.0, 3.4, side, mat.lead); ca.position.set(41.75, 13.5, side * 6.6); roof.add(ca);
    });

    /* 8. INTERIOR: Romanesque Nave Piers, Choir Stalls, Shrine of St Etheldreda & High Altar */
    for (let x = -68; x <= 64; x += 7.8) {
      if (Math.abs(x) < 13) continue;
      [-6.4, 6.4].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.96, 13.2, 12), matTrim);
        p.position.set(x, 6.6, z); body.add(p);
      });
      body.add(createRibArch([x, 13.2, -6.4], [x, 25.4, 0], [x, 13.2, 6.4], 0.26, matTrim));
    }

    // Carved Choir Stalls (+16..+40) & Organ Case
    addBox(body, 23, 2.8, 1.8, 28, 1.4, -5.4, matOak);
    addBox(body, 23, 2.8, 1.8, 28, 1.4,  5.4, matOak);
    addBox(body, 3.2, 7.2, 2.8, 22, 10.5, -6.2, matOak); // Hanging Choir Organ

    // Shrine of St Etheldreda (Æthelthryth) at x = +48
    addBox(body, 6.4, 0.9, 5.4, 48, 0.75, 0, matTrim);
    addBox(body, 3.6, 1.8, 2.0, 48, 2.0, 0, matPurbeck);
    addBox(body, 3.8, 0.3, 2.2, 48, 3.05, 0, mat.gold);

    // High Altar & Gilded Cross (x = +58)
    addBox(body, 2.4, 1.3, 5.4, 58, 0.95, 0, mat.crimson);
    addBox(body, 0.26, 4.2, 0.26, 58.2, 3.8, 0, mat.gold);
    addBox(body, 0.26, 0.26, 2.1, 58.2, 4.8, 0, mat.gold);

    /* South Cloister Garth Remains */
    const clX = -42, clZ = 31, ch = 16;
    addBox(body, 32, 3.8, 2.2, clX, 1.9, clZ - ch, matTrim);
    addBox(body, 32, 3.4, 2.2, clX, 1.7, clZ + ch, matBarnack);
    addBox(body, 2.2, 3.8, 32, clX - ch, 1.9, clZ, matBarnack);
    addBox(body, 2.2, 3.8, 32, clX + ch, 1.9, clZ, matBarnack);

    /* Vivid Sanctuary & Octagon Candlelight */
    addCandle(46.0, 2.9, -1.5, true, 3.0);
    addCandle(46.0, 2.9,  1.5, false);
    addCandle(50.0, 2.9, -1.5, false);
    addCandle(50.0, 2.9,  1.5, false);
    addCandle(57.8, 2.4, -2.5, true, 2.8);
    addCandle(57.8, 2.4,  2.5, false);
    addCandle(0, 4.8, 0, true, 2.8);       // Beneath the Octagon Lantern
    addCandle(-42, 4.4, 0, true, 2.1);
    addCandle(41.0, 2.3, -29.0, true, 2.4); // Lady Chapel Altar
    addCandle(41.0, 2.3, -25.0, false);
  }
});
