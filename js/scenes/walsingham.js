/* ==========================================================================
   3D SCENE MODULE: Shrine of Our Lady of Walsingham, Norfolk ("England's Nazareth")
   - Intimate Norfolk knapped-flint & pale limestone Shrine Church (1931-1938)
     crowned with a slender copper-green flèche spirelet (LatheGeometry, zero cones)
   - The Holy House: sacred stone & timber replica of the House of Nazareth
     enshrined inside the heart of the church, glowing with votive tapers and
     a blue-and-gold Marian canopy over Our Lady of Walsingham
   - Open arched Pilgrims' Cloister & Shrine Gardens with the Sacred Well (Holy Well)
   - Across the Abbey Grounds to the East: the iconic towering Ruined East Gable
     Arch of the 1061 Medieval Walsingham Priory!
   - Non-destructive scene-aware wall transparency + Lady Richeldis & Fr Hope
     Patten medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('walsingham-anglican', {
  defaultViewpoint: 'shrine',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -34, z: 0, yaw: 0, boundsX: [-48, 86], boundsZ: [-42, 46] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 145, target: [16, 6, 4],   ghost: null },
    shrine:    { label: 'Shrine & Gardens',    theta: -2.28, phi: 1.14, radius: 66,  target: [0, 8, 6],    ghost: null },
    holyhouse: { label: 'The Holy House',      theta: -2.42, phi: 1.24, radius: 24,  target: [2, 3.5, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    altar:     { label: 'High Altar',          theta: -2.48, phi: 1.24, radius: 24,  target: [18, 3.5, 0], ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    well:      { label: 'The Sacred Well',     theta: 2.15,  phi: 1.16, radius: 28,  target: [12, 3, 22],  ghost: null },
    priory:    { label: '1061 Priory Arch',    theta: 0.68,  phi: 1.15, radius: 56,  target: [68, 12, -4], ghost: null }
  },
  saints: [
    {
      shortName: 'Richeldis',
      name: 'Lady Richeldis de Faverches',
      era: 'AD 1061 · Foundress of England’s Nazareth',
      robeColor: '#2c4c6b',
      headgear: 'crown',
      emblemSvg: '<path d="M32,46 L32,36 M32,41 C28,39 27,36 29,35 M32,41 C36,39 37,36 35,35" fill="none" stroke="#e0b44c" stroke-width="1.6" stroke-linecap="round"/>',
      bio: 'Noble Saxon widow of Little Walsingham who in AD 1061 received a vision of the Holy House of the Annunciation in Nazareth, where the Archangel Gabriel greeted Mary. Guided by a miraculous dry patch amid morning dew beside twin springs, she built the original Holy House.',
      quotes: [
        {
          text: 'Build here a replica of the House of Nazareth, that all who are in any way distressed or in need may seek My Son here and find succour.',
          source: 'The Pynson Ballad (c. 1465, Foundation Legend of Walsingham)'
        },
        {
          text: 'Hail, full of grace, the Lord is with thee — here the Incarnation is kept in living memory.',
          source: 'Gospel of St Luke 1:28 (Antiphon of the Holy House)'
        }
      ]
    },
    {
      shortName: 'Fr Patten',
      name: 'Fr Alfred Hope Patten',
      era: 'AD 1885 – 1958 · Restorer of the Anglican Shrine (1931)',
      robeColor: '#1f1c1a',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,44 L26,38 L32,34 L38,38 L38,44 Z" fill="none" stroke="#e0b44c" stroke-width="1.5"/>',
      bio: 'Vicar of Little Walsingham who, nearly four centuries after Henry VIII destroyed the medieval priory in 1538, restored the image of Our Lady of Walsingham from the medieval seal and built the new Shrine Church and Holy House in 1931.',
      quotes: [
        {
          text: 'When England goes back to Walsingham, Our Lady will come back to England.',
          source: 'Walsingham Pilgrimage Revival Saying (1931)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Norfolk Knapped Flint & Pale Limestone Quoins Texture */
    function makeFlintTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#c8bfa9'; g.fillRect(0, 0, 256, 256);
      const shades = ['#494c50', '#636568', '#3c3e42', '#7a7870', '#54575b'];
      for (let y = 6; y < 256; y += 14) {
        for (let x = 6; x < 256; x += 16) {
          g.beginPath();
          g.ellipse(x + (y % 28 === 6 ? 0 : 7), y, 6.2, 5.0, 0, 0, Math.PI * 2);
          g.fillStyle = shades[(x + y) % shades.length];
          g.fill();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 3);
      return tex;
    }

    const matFlint     = new THREE.MeshStandardMaterial({ map: makeFlintTexture(), roughness: 0.90 });
    const matLimestone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#e3dac5', 'rgba(84,74,58,0.24)', 3, 3), roughness: 0.84 });
    const matCopper    = new THREE.MeshStandardMaterial({ color: 0x4f7d68, roughness: 0.55, metalness: 0.35 });
    const matTileRoof  = new THREE.MeshStandardMaterial({ color: 0x8d4c38, roughness: 0.82 });
    const matMarianBlue = new THREE.MeshStandardMaterial({ color: 0x224b7a, roughness: 0.55 });
    const matGlass     = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('west'), emissive: 0xdca03a, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Paving of Shrine Church & Pilgrims' Garden Walks */
    addBox(body, 52, 0.45, 22, 0, 0.22, 0, matLimestone);

    /* 1. SHRINE CHURCH OF OUR LADY OF WALSINGHAM (x = -24..+24, Norfolk Flint & Limestone) */
    addShellBox('northShell', 48, 8.8, 1.2, 0, 4.4, -10.4, matFlint);
    addShellBox('southShell', 48, 8.8, 1.2, 0, 4.4,  10.4, matFlint);
    addShellBox('northShell', 48, 4.5, 1.0, 0, 11.0, -5.8, matLimestone);
    addShellBox('southShell', 48, 4.5, 1.0, 0, 11.0,  5.8, matLimestone);
    // Open West Entry Portal (y = 0..5.2 open for Monk!)
    addShellBox('westShell', 1.3, 13.2, 7.6, -24, 6.6, -6.6, matFlint);
    addShellBox('westShell', 1.3, 13.2, 7.6, -24, 6.6,  6.6, matFlint);
    addShellBox('westShell', 1.3, 8.0, 5.6, -24, 9.2, 0, matLimestone);
    addBox(body, 1.4, 13.2, 21, 24, 6.6, 0, matFlint);
    addBox(body, 1.7, 7.4, 5.4, 24, 7.0, 0, matGlass);

    for (let x = -18; x <= 18; x += 6) {
      addShellBox('northShell', 2.4, 4.6, 1.4, x, 5.2, -10.4, matGlass);
      addShellBox('southShell', 2.4, 4.6, 1.4, x, 5.2,  10.4, matGlass);
    }

    // Extruded Norfolk red-clay pitched gable roof & outward lean-to aisle roofs + Copper-Green Flèche Spirelet!
    const mainRoof = createGableRoof(48.4, 12.2, 5.2, matTileRoof); mainRoof.position.set(0, 13.2, 0); roof.add(mainRoof);
    [-1, 1].forEach(function (s) {
      const a = createLeanToRoof(48.2, 4.8, 2.4, s, matTileRoof); a.position.set(0, 8.8, s * 5.8); roof.add(a);
    });
    // Slender Verdigris Copper Flèche Spirelet (LatheGeometry — zero cones)
    const flecheBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 4.5, 8), matCopper);
    flecheBase.position.set(2, 19.6, 0); roof.add(flecheBase);
    const flechePts = [new THREE.Vector2(1.15,0), new THREE.Vector2(0.65,3.2), new THREE.Vector2(0.18,6.8), new THREE.Vector2(0.03,8.5)];
    const fleche = new THREE.Mesh(new THREE.LatheGeometry(flechePts, 8), matCopper);
    fleche.position.set(2, 21.8, 0); roof.add(fleche);
    addBox(roof, 0.12, 1.6, 0.12, 2, 31.0, 0, mat.gold);
    addBox(roof, 0.12, 0.12, 0.8, 2, 31.4, 0, mat.gold);

    /* 2. THE HOLY HOUSE OF NAZARETH ENSHRINED INSIDE THE CHURCH (x = +2, z = 0) */
    const hh = new THREE.Group(); hh.position.set(2, 0.45, 0);
    // Stone & medieval brick walls of the Holy House (open west doorway & viewing windows)
    addBox(hh, 7.6, 5.2, 0.65, 0, 2.6, -2.8, matLimestone);
    addBox(hh, 7.6, 5.2, 0.65, 0, 2.6,  2.8, matLimestone);
    addBox(hh, 0.65, 5.2, 6.2, 3.8, 2.6, 0, matLimestone);
    addBox(hh, 0.65, 5.2, 1.8, -3.8, 2.6, -2.0, matLimestone);
    addBox(hh, 0.65, 5.2, 1.8, -3.8, 2.6,  2.0, matLimestone);
    addBox(hh, 0.65, 2.0, 2.4, -3.8, 4.2, 0, matLimestone);
    const hhRoof = createGableRoof(8.0, 6.4, 2.0, matTileRoof); hhRoof.position.set(0, 5.2, 0); hh.add(hhRoof);
    // Blue-and-Gold Marian Sanctuary & Image of Our Lady of Walsingham inside the Holy House
    addBox(hh, 1.2, 1.1, 2.6, 2.4, 0.55, 0, matMarianBlue);
    addBox(hh, 0.55, 1.6, 0.55, 2.5, 1.9, 0, mat.gold); // Statue of Our Lady & Christ Child
    addBox(hh, 1.3, 0.25, 2.7, 2.4, 3.6, 0, mat.gold);  // Golden canopy
    body.add(hh);

    // High Altar at East End of Shrine Church (x = +19)
    addBox(body, 2.0, 1.2, 4.6, 19, 0.9, 0, matMarianBlue);
    addBox(body, 0.2, 3.2, 0.2, 19.3, 3.0, 0, mat.gold);
    addBox(body, 0.2, 0.2, 1.5, 19.3, 3.8, 0, mat.gold);

    /* 3. PILGRIMS' CLOISTER & THE SACRED WELL (South Garden, x = +12, z = +22) */
    const clX = 0, clZ = 24, clH = 14;
    addBox(body, 28, 3.8, 2.8, clX, 1.9, clZ + clH, matFlint);
    addBox(body, 2.8, 3.8, 28, clX - clH, 1.9, clZ, matFlint);
    addBox(body, 2.8, 3.8, 28, clX + clH, 1.9, clZ, matFlint);
    // Sacred Well (Holy Well) stone basin & timber well-house canopy
    const well = new THREE.Group(); well.position.set(12, 0, 22);
    const wRing = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.2, 1.2, 8), matLimestone); wRing.position.y = 0.6;
    const wPool = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.2, 8), mat.water); wPool.position.y = 1.15;
    [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]].forEach(function (p) { addBox(well, 0.22, 3.4, 0.22, p[0], 1.7, p[1], mat.wood); });
    const wRoof = createGableRoof(3.8, 3.8, 1.4, matTileRoof); wRoof.position.set(0, 3.4, 0); well.add(wRoof);
    well.add(wRing, wPool); body.add(well);

    /* 4. ICONIC RUINED EAST GABLE ARCH OF MEDIEVAL WALSINGHAM PRIORY (1061, x = +68, z = -4) */
    const priory = new THREE.Group(); priory.position.set(68, 0, -4);
    addBox(priory, 2.4, 24, 3.4, 0, 12, -5.8, matLimestone); // North pier of great East Window
    addBox(priory, 2.4, 24, 3.4, 0, 12,  5.8, matLimestone); // South pier of great East Window
    // Soaring broken gothic window arch spanning 10m open to the Norfolk sky!
    priory.add(createRibArch([0, 15.5, -4.6], [0, 24.8, 0], [0, 15.5, 4.6], 0.55, matLimestone));
    // Flanking ruined Priory gable buttress turrets
    [-7.6, 7.6].forEach(function (pz) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 26.5, 8), matLimestone);
      tur.position.set(0, 13.25, pz); priory.add(tur);
    });
    scene.add(priory);

    /* Abundant Votive Candlelight around the Holy House, High Altar & Sacred Well */
    addCandle(-1.0, 2.1, -1.6, true, 3.2);
    addCandle(-1.0, 2.1,  1.6, false);
    addCandle(3.2, 2.2, -1.6, true, 2.9);
    addCandle(3.2, 2.2,  1.6, false);
    addCandle(18.8, 2.2, -2.0, true, 2.6);
    addCandle(18.8, 2.2,  2.0, false);
    addCandle(12, 2.0, 22, true, 2.2);
  }
});
