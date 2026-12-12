/* ==========================================================================
   3D SCENE MODULE: Wells Cathedral, Somerset (1:1m Doulting Limestone)
   - Broad 45m Sculpted West Front studded with medieval gilded statue niches
     & flanked by 40m flat-topped square Western Towers (zero cones)
   - 55m Perpendicular Central Crossing Tower with polygonal corner pinnacles
   - Iconic Crossing Scissor Arches (Strainer Arches, c. 1338) with inverted
     arches & pierced circular spandrel eyelets
   - Octagonal Chapter House (1306) on the north side with central palm-vault
     column & sweeping curved Chapter House Stairs
   - Medieval Wells Astronomical Clock (1390) in North Transept
   - South Cloister Garth, Retrochoir, Polygonal Lady Chapel & Bishop's Moat
   - Non-destructive scene-aware wall transparency + St Andrew & Bishop Jocelyn
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('wells', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -72, z: 0, yaw: 0, boundsX: [-82, 68], boundsZ: [-54, 62] },
  viewpoints: {
    aerial:   { label: 'Full Aerial',         theta: -0.64, phi: 0.16, radius: 198, target: [2, 10, 4],   ghost: null },
    west:     { label: 'Sculpted West Front', theta: -2.42, phi: 1.15, radius: 122, target: [-48, 19, 2], ghost: null },
    crossing: { label: 'Scissor Arches',      theta: -2.56, phi: 1.26, radius: 44,  target: [-6, 10, 0],  ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    clock:    { label: 'Wells Clock',         theta: -2.28, phi: 1.24, radius: 32,  target: [-1, 8, -16], ghost: { shells: ['northShell'], roof: true, opacity: 0.14 } },
    choir:    { label: 'Choir & Lady Chapel', theta: -2.46, phi: 1.24, radius: 48,  target: [38, 7, 0],   ghost: { shells: ['southShell'], roof: true, opacity: 0.14 } },
    chapter:  { label: 'Chapter House',       theta: 0.56,  phi: 1.12, radius: 52,  target: [20, 10, -34],ghost: { shells: ['chapterShell'], roof: true, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Andrew',
      name: 'St Andrew the Apostle, Patron of Wells',
      era: '1st Century · First-Called Apostle (Cathedral Church of St Andrew)',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,35 L38,46 M38,35 L26,46" stroke="#e0b44c" stroke-width="2.2" stroke-linecap="round"/>',
      bio: 'Patron saint of Wells Cathedral since its Anglo-Saxon foundation in AD 705 beside the bubbling sacred springs that gave the city its name. The saltire cross of St Andrew is echoed dramatically in stone by the cathedral’s famous fourteenth-century Scissor Arches.',
      quotes: [
        {
          text: 'We have found the Messiah — come and see.',
          source: 'Gospel of St John 1:41 (Calling of St Andrew)'
        },
        {
          text: 'O Cross, long desired and now prepared for my longing soul.',
          source: 'Passio Sancti Andreae'
        }
      ]
    },
    {
      shortName: 'Bp Jocelyn',
      name: 'Bishop Jocelyn of Wells',
      era: 'd. AD 1242 · Master Builder of the Sculpted West Front',
      robeColor: '#692842',
      headgear: 'mitre',
      mitreColor: '#8b2635',
      emblemSvg: '<path d="M26,45 L26,37 L32,34 L38,37 L38,45 Z" fill="none" stroke="#e0b44c" stroke-width="1.5"/>',
      bio: 'Native son of Wells who completed the Early English cathedral and raised its unrivalled 45-metre West Front—a vast stone Te Deum filled with three hundred carved figures of angels, apostles, kings, and saints.',
      quotes: [
        {
          text: 'Te Deum laudamus: the whole communion of saints stands carved in golden stone to greet every pilgrim approaching from the green.',
          source: 'Wells Cathedral West Front Iconography (c. 1239)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural Wells Astronomical Clock Dial (1390) */
    function makeWellsClockTex() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#2d241c'; g.fillRect(0, 0, 256, 256);
      g.beginPath(); g.arc(128, 128, 114, 0, Math.PI * 2);
      g.fillStyle = '#1d324d'; g.fill();
      g.strokeStyle = '#e3b84c'; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.arc(128, 128, 72, 0, Math.PI * 2);
      g.fillStyle = '#8b2635'; g.fill();
      g.strokeStyle = '#f0cc6a'; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.arc(128, 128, 22, 0, Math.PI * 2);
      g.fillStyle = '#f5d476'; g.fill();
      g.strokeStyle = '#f5d476'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 32); g.stroke();
      return new THREE.CanvasTexture(c);
    }

    const matDoulting = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#e1d0af', 'rgba(84,68,44,0.24)', 4, 4), roughness: 0.85 });
    const matTrim     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c9b692', 'rgba(72,56,36,0.30)', 3, 3), roughness: 0.89 });
    const matOak      = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matGlass    = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });
    const matClock    = new THREE.MeshStandardMaterial({ map: makeWellsClockTex(), roughness: 0.4 });

    /* Bishop's Palace Moat Hint to the South-East */
    const moat = new THREE.Mesh(new THREE.PlaneGeometry(90, 14), mat.water);
    moat.rotation.x = -Math.PI / 2; moat.position.set(16, 0.08, 74); scene.add(moat);

    /* Paving Footprint (~126m E-W, 48m N-S) */
    addBox(body, 122, 0.6, 24, 0, 0.3, 0, matTrim);
    addBox(body, 16, 0.6, 48, 0, 0.3, 0, matTrim);

    /* 1. BROAD SCULPTED WEST FRONT (45m Wide, x = -60) + TWIN 40m FLAT-TOPPED WEST TOWERS */
    [-16.5, 16.5].forEach(function (tz) {
      addBox(body, 10.4, 39, 11.4, -60, 19.5, tz, matDoulting);
      [12, 22, 32, 39].forEach(function (sy) { addBox(body, 11.0, 0.8, 12.0, -60, sy, tz, matTrim); });
      [[-4.8,-5.2],[4.8,-5.2],[-4.8,5.2],[4.8,5.2]].forEach(function (p) {
        addBox(body, 1.1, 2.8, 1.1, -60 + p[0], 40.4, tz + p[1], matTrim);
        addSpire(body, -60 + p[0], 41.8, tz + p[1], 0.78, 4.4, matTrim, null);
      });
    });
    // Central Screen Wall tagged westShell (y=0..5.6 open central portal for Monk!)
    addShellBox('westShell', 2.4, 24, 7.6, -60, 12, -7.2, matDoulting);
    addShellBox('westShell', 2.4, 24, 7.6, -60, 12,  7.2, matDoulting);
    addShellBox('westShell', 2.4, 18.4, 7.2, -60, 14.8, 0, matDoulting);
    // Triple Early English West Lancets + Tiers of Gilded Carved Statue Niches across the entire 45m screen!
    [-2.4, 0, 2.4].forEach(function (lz) { addShellBox('westShell', 2.8, 10.5, 1.5, -60, 14.5, lz, matGlass); });
    for (let sz = -20; sz <= 20; sz += 2.5) {
      if (Math.abs(sz) < 3.6) continue;
      [5.5, 11.5, 17.5].forEach(function (sy) {
        addBox(body, 0.45, 2.1, 0.68, -65.4, sy, sz, mat.gold);
      });
    }

    /* 2. NAVE (-55..-8) & CHOIR (+8..+44) WALLS & CLERESTORY */
    addShellBox('northShell', 47, 11.5, 1.3, -31.5, 5.75, -11.5, matDoulting);
    addShellBox('southShell', 47, 11.5, 1.3, -31.5, 5.75,  11.5, matDoulting);
    addShellBox('northShell', 47, 11.0, 1.1, -31.5, 16.5, -5.8, matDoulting);
    addShellBox('southShell', 47, 11.0, 1.1, -31.5, 16.5,  5.8, matDoulting);

    addShellBox('northShell', 36, 11.5, 1.3, 26, 5.75, -11.5, matDoulting);
    addShellBox('southShell', 36, 11.5, 1.3, 26, 5.75,  11.5, matDoulting);
    addShellBox('northShell', 36, 11.0, 1.1, 26, 16.5, -5.8, matDoulting);
    addShellBox('southShell', 36, 11.0, 1.1, 26, 16.5,  5.8, matDoulting);

    for (let x = -50; x <= 40; x += 6.5) {
      if (Math.abs(x) < 9.5) continue;
      addShellBox('northShell', 1.3, 12.2, 1.6, x, 6.1, -12.4, matTrim);
      addShellBox('southShell', 1.3, 12.2, 1.6, x, 6.1,  12.4, matTrim);
      addShellBox('northShell', 2.4, 5.4, 1.3, x, 16.8, -5.9, matGlass);
      addShellBox('southShell', 2.4, 5.4, 1.3, x, 16.8,  5.9, matGlass);
    }

    /* 3. TRANSEPTS (z = -24..+24) & WELLS ASTRONOMICAL CLOCK (1390) */
    addShellBox('northShell', 15, 22, 1.5, 0, 11, -24, matDoulting);
    addShellBox('northShell', 1.3, 22, 16, -7.5, 11, -16, matDoulting);
    addShellBox('northShell', 1.3, 22, 16,  7.5, 11, -16, matDoulting);
    // Wells Clock mounted on West Wall of North Transept facing East!
    const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), matClock);
    clockFace.rotation.y = Math.PI / 2;
    clockFace.position.set(-6.6, 8.2, -16.5);
    body.add(clockFace);

    addBox(body, 15, 22, 1.5, 0, 11, 24, matDoulting);
    addBox(body, 1.3, 22, 16, -7.5, 11, 16, matDoulting);
    addBox(body, 1.3, 22, 16,  7.5, 11, 16, matDoulting);

    /* 4. 55m PERPENDICULAR CENTRAL CROSSING TOWER (Flat Pierced Parapet & 4 Tall Corner Pinnacles) */
    addBox(body, 13.8, 30, 13.8, 0, 37, 0, matDoulting);
    addBox(body, 14.8, 1.2, 14.8, 0, 52.2, 0, matTrim);
    [[-6.8,-6.8],[6.8,-6.8],[-6.8,6.8],[6.8,6.8]].forEach(function (c) {
      addBox(body, 1.8, 35, 1.8, c[0], 38.5, c[1], matTrim);
      addSpire(body, c[0], 56.0, c[1], 1.22, 7.2, matTrim, mat.gold);
    });
    [-7.0, 7.0].forEach(function (s) {
      [-2.8, 2.8].forEach(function (o) {
        addBox(body, 2.2, 11.5, 0.45, o, 43, s, matGlass);
        addBox(body, 0.45, 11.5, 2.2, s, 43, o, matGlass);
      });
    });

    /* 5. ICONIC WELLS SCISSOR ARCHES (STRAINER ARCHES, c. 1338) IN THE CROSSING */
    // Lower pointed arch + Inverted upper arch meeting at center + circular eyelet rings!
    function buildScissorArch(axis, posVal) {
      const g = new THREE.Group();
      const lower = createRibArch([0, 0.8, -5.6], [0, 11.2, 0], [0, 0.8, 5.6], 0.48, matTrim);
      const upper = createRibArch([0, 19.6, -5.6], [0, 9.8, 0], [0, 19.6, 5.6], 0.48, matTrim);
      const eyeL = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.22, 8, 18), matTrim);
      eyeL.rotation.y = Math.PI / 2; eyeL.position.set(0, 10.4, -3.5);
      const eyeR = eyeL.clone(); eyeR.position.set(0, 10.4, 3.5);
      g.add(lower, upper, eyeL, eyeR);
      if (axis === 'x') { g.position.set(posVal, 0, 0); }
      else { g.rotation.y = Math.PI / 2; g.position.set(0, 0, posVal); }
      body.add(g);
    }
    buildScissorArch('x', -6.8); // West crossing face (the famous nave view!)
    buildScissorArch('z', -6.8); // North crossing face
    buildScissorArch('z',  6.8); // South crossing face

    /* 6. POLYGONAL LADY CHAPEL (+44..+61) & RETROCHOIR */
    const ladyCyl = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.4, 15.5, 8), matDoulting);
    ladyCyl.position.set(52, 7.75, 0);
    addShellMesh('southShell', ladyCyl);
    const ladyRoof = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(8.5,0), new THREE.Vector2(4.2,3.4), new THREE.Vector2(0.05,5.2)], 8), mat.lead);
    ladyRoof.position.set(52, 15.5, 0); roof.add(ladyRoof);

    /* 7. OCTAGONAL CHAPTER HOUSE (North-East, x = +20, z = -34) + SWEEPING STAIRCASE & CENTRAL COLUMN */
    const chX = 20, chZ = -34;
    // Sweeping staircase corridor rising from North Choir Aisle
    addBox(body, 6.2, 11, 14, 13, 5.5, -20, matDoulting);
    const chDrum = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.8, 17, 8), matDoulting);
    chDrum.position.set(chX, 8.5, chZ);
    addShellMesh('chapterShell', chDrum);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      addShellBox('chapterShell', 1.4, 19.5, 1.4, chX + Math.cos(a) * 10.1, 9.75, chZ + Math.sin(a) * 10.1, matTrim);
      const mid = a + Math.PI / 8;
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.2, 4.0), matGlass);
      w.position.set(chX + Math.cos(mid) * 9.0, 10.2, chZ + Math.sin(mid) * 9.0);
      w.rotation.y = -mid; addShellMesh('chapterShell', w);
    }
    // Iconic central clustered palm-vault pillar inside the Chapter House (stays solid when walls ghost!)
    const palmCol = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 16, 12), matTrim);
    palmCol.position.set(chX, 8, chZ); body.add(palmCol);
    const palmCap = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.95,0), new THREE.Vector2(2.6,2.2), new THREE.Vector2(6.5,4.2)], 12), matDoulting);
    palmCap.position.set(chX, 12.2, chZ); body.add(palmCap);
    const chRoof = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(10.0,0), new THREE.Vector2(5.0,4.2), new THREE.Vector2(0.05,7.2)], 8), mat.lead);
    chRoof.position.set(chX, 17, chZ); roof.add(chRoof);

    /* 8. EXTRUDED GABLE ROOFS, INTERIOR PIERS, CHOIR & SOUTH CLOISTER */
    const nRoof = createGableRoof(47, 12.4, 6.2, mat.lead); nRoof.position.set(-31.5, 22, 0); roof.add(nRoof);
    const cRoof = createGableRoof(36, 12.4, 6.2, mat.lead); cRoof.position.set(26, 22, 0); roof.add(cRoof);
    const tRoof = createGableRoof(48.2, 15.6, 6.0, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 22, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(47, 5.8, 3.0, s, mat.lead); na.position.set(-31.5, 11.5, s * 5.8); roof.add(na);
      const ca = createLeanToRoof(36, 5.8, 3.0, s, mat.lead); ca.position.set(26, 11.5, s * 5.8); roof.add(ca);
    });

    for (let x = -48; x <= 38; x += 6.5) {
      if (Math.abs(x) < 9) continue;
      [-5.6, 5.6].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 11.5, 10), matTrim);
        p.position.set(x, 5.75, z); body.add(p);
      });
      body.add(createRibArch([x, 11.5, -5.6], [x, 21.4, 0], [x, 11.5, 5.6], 0.24, matTrim));
    }
    // Choir stalls, High Altar & Jesse East Window
    addBox(body, 22, 2.6, 1.5, 22, 1.3, -4.6, matOak);
    addBox(body, 22, 2.6, 1.5, 22, 1.3,  4.6, matOak);
    addBox(body, 2.2, 1.25, 4.8, 37, 0.9, 0, mat.crimson);
    addBox(body, 0.22, 3.6, 0.22, 37.2, 3.3, 0, mat.gold);
    addBox(body, 0.22, 0.22, 1.8, 37.2, 4.2, 0, mat.gold);

    // Three-sided South Cloister Garth (no North walk — authentic Wells plan!)
    const clX = -26, clZ = 32, ch = 18;
    addBox(body, 36, 4.4, 3.6, clX, 2.2, clZ + ch - 1.8, matDoulting);
    addBox(body, 3.6, 4.4, 36, clX - ch + 1.8, 2.2, clZ, matDoulting);
    addBox(body, 3.6, 4.4, 36, clX + ch - 1.8, 2.2, clZ, matDoulting);

    addCandle(36.8, 2.3, -2.2, true, 2.8);
    addCandle(36.8, 2.3,  2.2, false);
    addCandle(52, 2.3, 0, true, 2.5);
    addCandle(0, 4.5, 0, true, 2.4);
    addCandle(chX, 3.4, chZ, true, 2.3);
  }
});
