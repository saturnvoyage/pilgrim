/* ==========================================================================
   3D SCENE MODULE: St Winefride's Well, Holywell, Wales (1:1m Late Gothic)
   - Unbroken Welsh pilgrimage spring for 1,300+ years; c. 1500 two-storey
     Perpendicular Well-House built by Lady Margaret Beaufort (zero cones)
   - Lower Star-Vaulted Well Crypt open over an 8-POINTED STAR HEALING BASIN
     fed by shimmering emerald-blue spring water, flowing into the outer
     rectangular Pilgrims' Bathing Pool!
   - Upper Pilgrimage Chapel directly above the Well-House with tall
     Perpendicular tracery windows, corner pinnacle spirelets & leaded roof
   - Sheltered hillside cloister arcade & votive candle niches
   - Non-destructive scene-aware wall transparency + St Winefride & St Beuno
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('holywell', {
  defaultViewpoint: 'pool',
  customGround: true,
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -24, z: 12, yaw: 0, speed: 0.24, boundsX: [-38, 36], boundsZ: [-30, 36] },
  viewpoints: {
    aerial: { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 92, target: [0, 6, 4],    ghost: null },
    pool:   { label: 'Bathing Pool & Crypt',theta: -2.28, phi: 1.14, radius: 44, target: [0, 6, 8],    ghost: null },
    star:   { label: 'Star Healing Basin',  theta: -2.42, phi: 1.28, radius: 18, target: [0, 2.2, -2], ghost: { shells: ['upperShell'], roof: true, opacity: 0.12 } },
    chapel: { label: 'Upper Chapel (1500)', theta: -2.45, phi: 1.22, radius: 24, target: [0, 9.5, -2], ghost: { shells: ['chapelSouth'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Winefride',
      name: 'St Winefride (Gwenffrewi), Virgin & Martyr',
      era: '7th Century · Abbess of Gwytherin & Patron of Holywell',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<path d="M26,42 Q29,39 32,42 T38,42" fill="none" stroke="#7fa7cf" stroke-width="1.7"/><path d="M32,34 C34.5,37.5 34.5,39.5 32,39.5 C29.5,39.5 29.5,37.5 32,34 Z" fill="#b33224"/>',
      bio: 'Seventh-century Welsh noblewoman martyred by Prince Caradog and restored to life through St Beuno’s prayers where this healing spring burst forth. She later became Abbess of Gwytherin; pilgrims have bathed in her waters continuously for over thirteen centuries.',
      quotes: [
        {
          text: 'Fons vitae — a spring of living water rising from the Welsh hillside in witness to steadfast faith and healing.',
          source: 'Holywell Pilgrimage Tradition'
        }
      ]
    },
    {
      shortName: 'St Beuno',
      name: 'St Beuno of Clynnog Fawr',
      era: 'd. c. AD 640 · Welsh Abbot & Spiritual Father of St Winefride',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M32,34 L32,46 M27,39 L37,39" stroke="#e0b44c" stroke-width="1.8"/>',
      bio: 'Uncle and teacher of St Winefride and one of North Wales’s foremost Celtic abbots. According to tradition, he blessed the spring of Holywell so that pilgrims seeking solace of body or spirit might find grace in its waters.',
      quotes: [
        {
          text: 'Whosoever in faith shall pray at this spring shall not depart without comfort from the Lord.',
          source: 'Vita Sanctae Wenefredae (Robert of Shrewsbury, 1140)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    const matWelshStone = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#d6ccb4', 'rgba(74,66,52,0.26)', 3, 3), roughness: 0.85 });
    const matTrim       = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#bdb29a', 'rgba(62,54,42,0.32)', 3, 3), roughness: 0.89 });
    const matSpring     = new THREE.MeshStandardMaterial({ color: 0x257882, roughness: 0.16, metalness: 0.18 });
    const matGlass      = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('flemish'), emissive: 0xdca038, emissiveIntensity: 0.46, roughness: 0.2 });

    /* Wooded Welsh Hillside Setting */
    const floor = new THREE.Mesh(new THREE.CircleGeometry(280, 48), mat.grass);
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    // Rising green bank behind the Well-House (North, z < -14)
    const hillBack = new THREE.Mesh(new THREE.BoxGeometry(220, 14, 90), mat.grass);
    hillBack.position.set(0, 5.5, -56); hillBack.rotation.x = 0.28; scene.add(hillBack);

    /* Paved Pilgrims' Courtyard around the Well-House & Outer Bathing Pool */
    addBox(body, 36, 0.45, 34, 0, 0.22, 6, matTrim);

    /* 1. ICONIC 8-POINTED STAR HEALING BASIN (Lower Well Crypt, x = 0, z = -2) */
    const starShape = new THREE.Shape();
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8;
      const r = (i % 2 === 0) ? 4.2 : 2.9;
      if (i === 0) starShape.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else starShape.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    starShape.closePath();
    const starWater = new THREE.Mesh(new THREE.ShapeGeometry(starShape), matSpring);
    starWater.rotation.x = -Math.PI / 2; starWater.position.set(0, 0.56, -2); body.add(starWater);

    // Sculpted stone piers rising directly out of the 8 star points to carry the Lower Crypt Vault!
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * 4.3, pz = -2 + Math.sin(a) * 4.3;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 5.4, 8), matTrim);
      p.position.set(px, 2.7, pz); body.add(p);
    }
    // Lower Crypt enclosing perimeter walls (Open South arches facing the Outer Bathing Pool!)
    addBox(body, 14.5, 5.6, 1.2, 0, 2.8, -9.2, matWelshStone);
    addBox(body, 1.2, 5.6, 14.5, -7.2, 2.8, -2, matWelshStone);
    addBox(body, 1.2, 5.6, 14.5,  7.2, 2.8, -2, matWelshStone);

    /* 2. OUTER RECTANGULAR PILGRIMS' BATHING POOL (x = 0, z = +10) */
    addBox(body, 13.6, 0.9, 0.7, 0, 0.65, 16.2, matTrim);
    addBox(body, 0.7, 0.9, 12.2, -6.5, 0.65, 10.4, matTrim);
    addBox(body, 0.7, 0.9, 12.2,  6.5, 0.65, 10.4, matTrim);
    const outerPool = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 11.4), matSpring);
    outerPool.rotation.x = -Math.PI / 2; outerPool.position.set(0, 0.58, 10.4); body.add(outerPool);
    // Stone steps descending into the healing waters
    for (let s = 0; s < 3; s++) {
      addBox(body, 3.2, 0.25, 0.6, 0, 0.55 - s * 0.14, 15.4 - s * 0.55, matTrim);
    }

    /* 3. UPPER PERPENDICULAR PILGRIMAGE CHAPEL (c. 1500, y = 5.6..13.6m, Directly Atop the Well!) */
    addShellBox('upperShell', 15.2, 0.65, 15.4, 0, 5.8, -2, matTrim); // Floor slab separating Chapel & Star Well
    addShellBox('upperShell', 15.0, 7.6, 1.1, 0, 9.8, -9.2, matWelshStone);
    addShellBox('chapelSouth', 15.0, 7.6, 1.1, 0, 9.8,  5.2, matWelshStone);
    addShellBox('upperShell', 1.1, 7.6, 14.8, -7.2, 9.8, -2, matWelshStone);
    addShellBox('upperShell', 1.1, 7.6, 14.8,  7.2, 9.8, -2, matWelshStone);

    // Tall Perpendicular Chapel Windows & Corner Buttress Pinnacle Spirelets
    [-3.6, 0, 3.6].forEach(function (wx) {
      addShellBox('chapelSouth', 2.4, 5.0, 1.35, wx, 10.2, 5.2, matGlass);
      addShellBox('upperShell', 2.4, 5.0, 1.35, wx, 10.2, -9.2, matGlass);
    });
    addShellBox('upperShell', 1.35, 5.4, 6.2, 7.2, 10.2, -2, matGlass); // East Chapel Window
    [[-7.5,-9.5],[7.5,-9.5],[-7.5,5.5],[7.5,5.5]].forEach(function (c) {
      addBox(body, 1.2, 14.2, 1.2, c[0], 7.1, c[1], matTrim);
      addSpire(body, c[0], 14.2, c[1], 0.78, 4.2, matTrim, mat.gold);
    });
    // Upper Chapel Altar (stays solid when chapelSouth ghosts!)
    addBox(body, 1.6, 1.1, 3.6, 5.4, 6.6, -2, mat.crimson);
    addBox(body, 0.18, 2.2, 0.18, 5.6, 8.2, -2, mat.gold);

    const chapRoof = createGableRoof(15.4, 15.0, 3.8, mat.lead); chapRoof.position.set(0, 13.6, -2); roof.add(chapRoof);

    /* Sheltered Pilgrims' Cloister Arcade framing the Courtyard */
    addBox(body, 2.8, 4.2, 22, -15.5, 2.1, 6, matWelshStone);
    addBox(body, 2.8, 4.2, 22,  15.5, 2.1, 6, matWelshStone);

    /* Votive Candlelight Reflecting in the Healing Waters */
    addCandle(0, 1.8, -5.8, true, 3.0); // Star Basin shrine light
    addCandle(-3.4, 1.8, -2, false);
    addCandle(3.4, 1.8, -2, false);
    addCandle(5.2, 7.8, -3.5, true, 2.4); // Upper Chapel Altar
    addCandle(5.2, 7.8, -0.5, false);
  }
});
