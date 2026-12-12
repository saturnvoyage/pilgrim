/* ==========================================================================
   3D SCENE MODULE: Carlisle Cathedral, Cumbria (1:1m Red Cumbrian Sandstone)
   - Glowing deep-red St Bees sandstone Border cathedral (founded 1122)
   - Authentic Truncated Plan: 2 surviving massive Norman Nave bays (west
     6 bays were demolished during the 1645 Civil War!), sturdy 34m Central
     Crossing Tower with stair turret spirelet, and a magnificent wider Choir
   - Colossal Flowing-Tracery GREAT EAST WINDOW (c. 1350 — largest flowing
     Decorated Gothic window in England!)
   - Vivid STARRY BLUE-AND-GOLD PAINTED BARREL-VAULT CHOIR CEILING (procedural
     celestial gold-stars-on-azure canvas texture!)
   - Medieval Fratry (Monastic Dining Hall) standing immediately to the South
   - Non-destructive scene-aware wall transparency + St Cuthbert (Carlisle) &
     Bishop Walter Mauclerk medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('carlisle', {
  defaultViewpoint: 'east',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -34, z: 0, yaw: 0, boundsX: [-46, 56], boundsZ: [-38, 48] },
  viewpoints: {
    aerial: { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 152, target: [8, 10, 6],   ghost: null },
    east:   { label: 'Great East Window',   theta: 0.72,  phi: 1.14, radius: 92,  target: [32, 15, 2],  ghost: null },
    west:   { label: 'Truncated Norman Nave',theta: -2.35, phi: 1.14, radius: 82, target: [-14, 14, 4], ghost: null },
    choir:  { label: 'Starry Choir Ceiling',theta: -2.48, phi: 1.28, radius: 38,  target: [24, 10, 0],  ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    fratry: { label: 'Medieval Fratry',     theta: 2.15,  phi: 1.12, radius: 56,  target: [4, 7, 30],   ghost: null }
  },
  saints: [
    {
      shortName: 'St Cuthbert',
      name: 'St Cuthbert & the Ancient See of Carlisle',
      era: 'AD 685 Visit · Patron of the Northern Borderland',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M32,35 L34,39 L32,43 L30,39 Z M28,39 L32,37 L36,39 L32,41 Z" fill="#e0b44c"/>',
      bio: 'Visited Roman Carlisle in AD 685 where Queen Eormenburg awaited news of Nechtansmere; medieval painted panels of St Cuthbert’s life still adorn the backs of Carlisle Cathedral’s choir stalls.',
      quotes: [
        {
          text: 'Beneath a sky of painted stars in red sandstone, the Border Church keeps watch in peace.',
          source: 'Carlisle Cathedral Choir Stalls Chronicle'
        }
      ]
    },
    {
      shortName: 'Bp Mauclerk',
      name: 'Bishop Walter Mauclerk',
      era: 'd. AD 1248 · Bishop of Carlisle & Builder of the Early English Choir',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#2c4c6b',
      emblemSvg: '<polygon points="32,34 34,38 38,38 35,41 36,45 32,42 28,45 29,41 26,38 30,38" fill="#e0b44c"/>',
      bio: 'Treasurer of England and Bishop of Carlisle who initiated the luminous widening of the eastern Choir after fire struck the Norman priory, creating the grand stage for England’s finest flowing-tracery East Window.',
      quotes: [
        {
          text: 'Lift up your eyes to the starry vault and to the East Window where Christ shines in judgment and mercy.',
          source: 'Carlisle Choir Dedication Tradition'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Starry Blue-and-Gold Barrel-Vault Ceiling Texture (Iconic Carlisle!) */
    function makeStarryCeilingTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#142c54'; g.fillRect(0, 0, 256, 256); // Deep celestial azure
      g.strokeStyle = '#c99c3c'; g.lineWidth = 4;
      for (let i = 0; i <= 256; i += 64) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
        g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
      }
      g.fillStyle = '#f5d264';
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          const cx = col * 64 + 32, cy = r * 64 + 32;
          g.beginPath();
          for (let k = 0; k < 12; k++) {
            const rad = k % 2 === 0 ? 13 : 5;
            const ang = (k * Math.PI) / 6;
            if (k === 0) g.moveTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
            else g.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
          }
          g.closePath(); g.fill();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 2);
      return tex;
    }

    const matRedCumb = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#a85642', 'rgba(52,24,16,0.34)', 4, 4), roughness: 0.88 });
    const matDarkRed = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#8c4332', 'rgba(42,18,12,0.38)', 3, 3), roughness: 0.91 });
    const matStarry  = new THREE.MeshStandardMaterial({ map: makeStarryCeilingTex(), roughness: 0.55, emissive: 0x0b1a36, emissiveIntensity: 0.25 });
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.86 });
    const matEastWin = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('west'), emissive: 0xe09d38, emissiveIntensity: 0.50, roughness: 0.18 });
    const matGlass   = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd69630, emissiveIntensity: 0.42, roughness: 0.2 });

    /* Paving Footprint (Truncated 2-bay Nave -22..-6 + Wide 8-bay Choir +6..+44) */
    addBox(body, 68, 0.55, 24, 11, 0.28, 0, matDarkRed);
    addBox(body, 14, 0.55, 38, 0, 0.28, 0, matDarkRed);

    /* 1. STURDY 34m RED SANDSTONE CROSSING TOWER + NE STAIR TURRET SPIRELET */
    addBox(body, 12.2, 16, 12.2, 0, 26, 0, matRedCumb);
    addBox(body, 12.8, 0.9, 12.8, 0, 34.2, 0, matDarkRed);
    addBox(body, 2.4, 37, 2.4, 5.8, 18.5, -5.8, matDarkRed); // Iconic projecting corner stair turret
    addSpire(body, 5.8, 37, -5.8, 1.45, 4.6, matRedCumb, mat.gold);

    /* 2. TRUNCATED 2-BAY NORMAN NAVE (-22..-6) & WIDER GOTHIC CHOIR (+6..+44) */
    addShellBox('northShell', 16, 11.2, 1.4, -14, 5.6, -10.2, matRedCumb);
    addShellBox('southShell', 16, 11.2, 1.4, -14, 5.6,  10.2, matRedCumb);
    addShellBox('northShell', 16, 7.6, 1.2, -14, 15.0, -5.2, matRedCumb);
    addShellBox('southShell', 16, 7.6, 1.2, -14, 15.0,  5.2, matRedCumb);
    addShellBox('westShell', 1.6, 18.8, 7.4, -22, 9.4, -6.6, matRedCumb);
    addShellBox('westShell', 1.6, 18.8, 7.4, -22, 9.4,  6.6, matRedCumb);
    addShellBox('westShell', 1.6, 12.8, 5.8, -22, 12.4, 0, matRedCumb); // Open West Portal for Monk!

    // Wider 14th-century Choir (+6..+44, shifted slightly north!)
    addShellBox('northShell', 38, 12.0, 1.4, 25, 6.0, -12.6, matRedCumb);
    addShellBox('southShell', 38, 12.0, 1.4, 25, 6.0,  11.0, matRedCumb);
    addShellBox('northShell', 38, 10.2, 1.2, 25, 17.1, -6.4, matRedCumb);
    addShellBox('southShell', 38, 10.2, 1.2, 25, 17.1,  5.6, matRedCumb);
    for (let x = 10; x <= 40; x += 6.0) {
      addShellBox('northShell', 2.6, 5.8, 1.4, x, 17.4, -6.5, matGlass);
      addShellBox('southShell', 2.6, 5.8, 1.4, x, 17.4,  5.7, matGlass);
      [-6.0, 5.4].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 12.0, 12), matDarkRed);
        p.position.set(x, 6.0, z); body.add(p);
      });
    }

    // COLOSSAL 9-LIGHT FLOWING DECORATED GREAT EAST WINDOW (x = +44, 18m x 8.5m!)
    addBox(body, 1.8, 22.8, 24.4, 44, 11.4, -0.8, matRedCumb);
    addBox(body, 2.3, 17.5, 8.6, 44, 11.8, -0.4, matEastWin);
    [-12.6, 11.0].forEach(function (ez) {
      addBox(body, 2.0, 24.5, 2.0, 44.2, 12.25, ez, matDarkRed);
      addSpire(body, 44.2, 24.5, ez, 1.25, 6.0, matRedCumb, mat.gold);
    });

    // Transepts (z = -19..+19)
    addBox(body, 12.5, 19.5, 1.4, 0, 9.75, -19, matRedCumb);
    addBox(body, 12.5, 19.5, 1.4, 0, 9.75,  19, matRedCumb);
    addBox(body, 1.3, 19.5, 9, -6.2, 9.75, -14.5, matRedCumb);
    addBox(body, 1.3, 19.5, 9,  6.2, 9.75, -14.5, matRedCumb);
    addBox(body, 1.3, 19.5, 9, -6.2, 9.75,  14.5, matRedCumb);
    addBox(body, 1.3, 19.5, 9,  6.2, 9.75,  14.5, matRedCumb);

    /* 3. MEDIEVAL FRATRY (MONASTIC DINING HALL) SOUTH OF THE CATHEDRAL (x = +4, z = +30) */
    addBox(body, 32, 10.2, 10.5, 4, 5.1, 30, matRedCumb);
    const fratRoof = createGableRoof(32.4, 11.0, 3.8, mat.lead); fratRoof.position.set(4, 10.2, 30); body.add(fratRoof);

    /* 4. EXTRUDED ROOFS & FAMOUS STARRY BLUE-AND-GOLD BARREL-VAULT CHOIR CEILING */
    const nRoof = createGableRoof(16.2, 11.0, 4.8, mat.lead); nRoof.position.set(-14, 18.8, 0); roof.add(nRoof);
    const cRoof = createGableRoof(38.4, 12.6, 5.8, mat.lead); cRoof.position.set(25, 22.2, -0.4); roof.add(cRoof);
    const tRoof = createGableRoof(38.2, 13.0, 5.0, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 19.5, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const ca = createLeanToRoof(38, 6.2, 3.0, s, mat.lead); ca.position.set(25, 12.0, s > 0 ? 5.6 : -6.4); roof.add(ca);
    });

    // Iconic Starry Blue-and-Gold Barrel Vault Ceiling curving above the Choir!
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 5.8, 37, 16, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({ map: matStarry.map, side: THREE.BackSide, roughness: 0.55, emissive: 0x0b1a36, emissiveIntensity: 0.28 })
    );
    barrel.rotation.z = Math.PI / 2;
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(25, 16.4, -0.4);
    body.add(barrel);

    // Carved 15th-century Choir Stalls & High Altar
    addBox(body, 22, 2.8, 1.5, 20, 1.4, -4.6, matOak);
    addBox(body, 22, 2.8, 1.5, 20, 1.4,  4.0, matOak);
    addBox(body, 2.2, 1.25, 4.8, 36, 0.92, -0.3, mat.crimson);
    addBox(body, 0.24, 3.6, 0.24, 36.2, 3.3, -0.3, mat.gold);
    addBox(body, 0.24, 0.22, 1.7, 36.2, 4.2, -0.3, mat.gold);

    addCandle(35.8, 2.3, -2.4, true, 2.8);
    addCandle(35.8, 2.3,  1.8, false);
    addCandle(20, 4.2, -0.3, true, 2.3);
  }
});
