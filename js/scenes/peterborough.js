/* ==========================================================================
   3D SCENE MODULE: Peterborough Cathedral, Cambridgeshire (1:1m Barnack Stone)
   - Unrivalled Early English Great West Front (c. 1237): THREE COLOSSAL 25m
     recessed pointed arches spanning the facade, crowned by 3 triangular gables,
     central Galilee Porch & twin flanking corner spire turrets (zero cones!)
   - Stout 44m Square Central Lantern Tower (flat battlements)
   - Britain's Unique Surviving 13th-Century Painted Wooden Lozenge Nave Ceiling
   - Norman Semi-Circular Apse wrapped by the Perpendicular "New Building"
     (Retrochoir, 1496) at the East End
   - Tomb of Queen Katharine of Aragon in the North Choir Aisle
   - Non-destructive scene-aware wall transparency + St Peter & St Kyneburgha
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('peterborough', {
  defaultViewpoint: 'west',
  toggleLabel: 'Roof Cutaway',
  monkSpawn: { x: -86, z: 0, yaw: 0, boundsX: [-98, 76], boundsZ: [-54, 54] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 225, target: [-4, 10, 4],  ghost: null },
    west:      { label: 'Triple-Arch West',    theta: -2.44, phi: 1.14, radius: 126, target: [-62, 20, 2], ghost: null },
    east:      { label: 'Apse & New Building', theta: 0.72,  phi: 1.14, radius: 108, target: [46, 14, 2],  ghost: null },
    nave:      { label: 'Painted Ceiling Nave',theta: -2.56, phi: 1.26, radius: 56,  target: [-34, 11, 0], ghost: { shells: ['westShell', 'southShell'], roof: true, opacity: 0.14 } },
    katharine: { label: 'Katharine of Aragon', theta: -2.42, phi: 1.24, radius: 34,  target: [28, 5, -6],  ghost: { shells: ['northShell', 'southShell'], roof: true, opacity: 0.14 } }
  },
  saints: [
    {
      shortName: 'St Peter',
      name: 'St Peter, St Paul & St Andrew of Medeshamstede',
      era: 'AD 655 Foundation · Golden Borough Abbey',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<path d="M26,45 L38,35 M38,45 L26,35" stroke="#e0b44c" stroke-width="1.9"/>',
      bio: 'Founded as Medeshamstede Abbey in AD 655 by Peada of Mercia and dedicated to St Peter, Peterborough became known as the “Golden Borough” for its manuscript illumination, medieval chronicles, and unsurpassed Early English triple-arched West Front.',
      quotes: [
        {
          text: 'Blessed art thou, Simon Bar-jona: upon the confession of Christ the living God this abbey stands.',
          source: 'Peterborough Chronicle (Anglo-Saxon Chronicle E)'
        }
      ]
    },
    {
      shortName: 'St Kyneburgha',
      name: 'St Kyneburgha & Queen Katharine',
      era: '7th Century Abbess · Queen Katharine of Aragon (d. 1536)',
      robeColor: '#692842',
      headgear: 'crown',
      emblemSvg: '<circle cx="32" cy="40" r="4.2" fill="#b33224" stroke="#e0b44c" stroke-width="1.2"/>',
      bio: 'St Kyneburgha, daughter of King Penda and abbess of Castor, was enshrined at Peterborough beside her sister St Kyneswitha. In 1536 Queen Katharine of Aragon was laid to rest in the North Choir Aisle, where visitors still lay pomegranates upon her grave.',
      quotes: [
        {
          text: 'In steadfast faith and constancy of conscience, she rests beneath the arches of Peterborough Choir.',
          source: 'Memorial of Queen Katharine of Aragon (1536)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { body, roof, mat, addBox, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeStainedGlassTexture } = ctx;

    /* Procedural 13th-Century Painted Wooden Lozenge Nave Ceiling (Unique in Britain!) */
    function makeLozengeCeilingTex() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#3b2c20'; g.fillRect(0, 0, 256, 256);
      const colors = ['#8b2c2a', '#2c4c6b', '#c99c3c', '#3d5e48'];
      for (let r = -1; r < 5; r++) {
        for (let col = -1; col < 5; col++) {
          const cx = col * 64 + (r % 2) * 32, cy = r * 64;
          g.beginPath();
          g.moveTo(cx, cy - 30); g.lineTo(cx + 30, cy); g.lineTo(cx, cy + 30); g.lineTo(cx - 30, cy);
          g.closePath();
          g.fillStyle = colors[(r + col + 8) % 4]; g.fill();
          g.strokeStyle = '#efe2c4'; g.lineWidth = 3; g.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(8, 2);
      return tex;
    }

    function addSpire(parent, x, y, z, baseR, height, spireMat) {
      const pts = [new THREE.Vector2(baseR,0), new THREE.Vector2(baseR*0.55,height*0.45), new THREE.Vector2(0.04,height)];
      const sp = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), spireMat);
      sp.position.set(x, y, z); sp.castShadow = true; parent.add(sp);
    }

    const matBarnack = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#dfd3ba', 'rgba(84,70,48,0.24)', 4, 4), roughness: 0.85 });
    const matTrim    = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c7b79a', 'rgba(72,58,40,0.30)', 3, 3), roughness: 0.89 });
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.86 });
    const matCeiling = new THREE.MeshStandardMaterial({ map: makeLozengeCeilingTex(), roughness: 0.72 });
    const matGlass   = new THREE.MeshStandardMaterial({ map: makeStainedGlassTexture('east'), emissive: 0xd99632, emissiveIntensity: 0.44, roughness: 0.2 });

    /* Paving Footprint (~144m E-W: x = -74..+70, 56m N-S) */
    addBox(body, 144, 0.6, 26, -2, 0.3, 0, matTrim);
    addBox(body, 18, 0.6, 56, 0, 0.3, 0, matTrim);

    /* 1. UNRIVALLED TRIPLE-ARCH EARLY ENGLISH WEST FRONT (x = -74, 48m Wide!) */
    // Four colossal clustered piers dividing the West Front into 3 towering 25m pointed arch bays!
    [-19.5, -6.2, 6.2, 19.5].forEach(function (pz) {
      addBox(body, 3.6, 26, 2.8, -74, 13, pz, matBarnack);
    });
    // Three gigantic recessed pointed West Front arches (TubeGeometry) + 3 tall triangular gables above!
    [[-19.5, -6.2], [-6.2, 6.2], [6.2, 19.5]].forEach(function (span) {
      const midZ = (span[0] + span[1]) / 2;
      const w = span[1] - span[0];
      body.add(createRibArch([-74, 16, span[0]], [-74, 29.5, midZ], [-74, 16, span[1]], 0.72, matTrim));
      const gbl = createGableRoof(3.8, w - 0.6, 9.5, matBarnack);
      gbl.position.set(-74, 25.5, midZ); body.add(gbl);
      // Circular rose medallion inside each West Front gable
      const oculus = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.25, 8, 16), matTrim);
      oculus.rotation.y = Math.PI / 2; oculus.position.set(-76.0, 29.4, midZ); body.add(oculus);
    });
    // Central Galilee Porch tucked cleanly inside the middle arch (with open portal for Monk!)
    addShellBox('westShell', 5.2, 10.5, 2.0, -70.5, 5.25, -4.0, matTrim);
    addShellBox('westShell', 5.2, 10.5, 2.0, -70.5, 5.25,  4.0, matTrim);
    addShellBox('westShell', 5.2, 4.8, 6.2, -70.5, 8.1, 0, matTrim);
    // Recessed Inner West Wall behind the Portico (tagged westShell)
    addShellBox('westShell', 1.6, 24, 14, -67, 12, -11, matBarnack);
    addShellBox('westShell', 1.6, 24, 14, -67, 12,  11, matBarnack);
    addShellBox('westShell', 1.6, 17.5, 8, -67, 15.25, 0, matBarnack);
    // Twin Flanking Corner Stair Turrets with Octagonal Spires + North-West Bell Tower!
    [-22.2, 22.2].forEach(function (tz) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 36, 8), matTrim);
      tur.position.set(-74, 18, tz); body.add(tur);
      addSpire(body, -74, 36, tz, 2.2, 12.5, matBarnack);
    });
    addBox(body, 9.2, 44, 9.2, -62, 22, -16.5, matBarnack); // NW Bell Tower
    [[-4.2,-4.2],[4.2,-4.2],[-4.2,4.2],[4.2,4.2]].forEach(function (p) {
      addSpire(body, -62 + p[0], 44.2, -16.5 + p[1], 0.85, 6.2, matTrim);
    });

    /* 2. STOUT 44m SQUARE CENTRAL LANTERN TOWER (Flat Battlements) */
    addBox(body, 15.2, 20, 15.2, 0, 34, 0, matBarnack);
    addBox(body, 16.0, 1.1, 16.0, 0, 44.2, 0, matTrim);
    [[-7.4,-7.4],[7.4,-7.4],[-7.4,7.4],[7.4,7.4]].forEach(function (c) {
      addBox(body, 1.5, 3.2, 1.5, c[0], 45.8, c[1], matTrim);
      addSpire(body, c[0], 47.4, c[1], 0.98, 5.4, matTrim);
    });

    /* 3. 11-BAY NORMAN NAVE (-66..-8), CHOIR (+8..+42), NORMAN APSE & PERPENDICULAR NEW BUILDING (+42..+65) */
    addShellBox('northShell', 58, 12.5, 1.4, -37, 6.25, -12.8, matBarnack);
    addShellBox('southShell', 58, 12.5, 1.4, -37, 6.25,  12.8, matBarnack);
    addShellBox('northShell', 58, 12.0, 1.2, -37, 18.5, -6.4, matBarnack);
    addShellBox('southShell', 58, 12.0, 1.2, -37, 18.5,  6.4, matBarnack);

    addShellBox('northShell', 34, 12.5, 1.4, 25, 6.25, -12.8, matBarnack);
    addShellBox('southShell', 34, 12.5, 1.4, 25, 6.25,  12.8, matBarnack);
    addShellBox('northShell', 34, 12.0, 1.2, 25, 18.5, -6.4, matBarnack);
    addShellBox('southShell', 34, 12.0, 1.2, 25, 18.5,  6.4, matBarnack);

    // Semi-circular Norman Apse (+42..+50) & Perpendicular "New Building" Retrochoir (+48..+64)
    const apse = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.0, 24, 14, 1, false, 0, Math.PI), matBarnack);
    apse.position.set(42, 12, 0); addShellMesh('southShell', apse);
    addShellBox('northShell', 16, 12.5, 1.3, 56, 6.25, -13.5, matBarnack);
    addShellBox('southShell', 16, 12.5, 1.3, 56, 6.25,  13.5, matBarnack);
    addBox(body, 1.5, 12.8, 27.6, 64, 6.4, 0, matBarnack);
    [-8, 0, 8].forEach(function (ez) { addBox(body, 1.8, 7.8, 4.4, 64, 6.8, ez, matGlass); });

    // Transepts (z = -28..+28)
    addBox(body, 16, 24, 1.5, 0, 12, -28, matBarnack);
    addBox(body, 16, 24, 1.5, 0, 12,  28, matBarnack);
    addBox(body, 1.4, 24, 16, -8, 12, -20, matBarnack);
    addBox(body, 1.4, 24, 16,  8, 12, -20, matBarnack);
    addBox(body, 1.4, 24, 16, -8, 12,  20, matBarnack);
    addBox(body, 1.4, 24, 16,  8, 12,  20, matBarnack);

    /* 4. EXTRUDED GABLE ROOFS & INTERIOR (Unique Painted Wooden Ceiling & Katharine of Aragon's Tomb) */
    const nRoof = createGableRoof(58, 13.6, 6.0, mat.lead); nRoof.position.set(-37, 24.5, 0); roof.add(nRoof);
    const cRoof = createGableRoof(34, 13.6, 6.0, mat.lead); cRoof.position.set(25, 24.5, 0); roof.add(cRoof);
    const tRoof = createGableRoof(56, 16.4, 5.8, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 24, 0); roof.add(tRoof);
    const nbRoof = createGableRoof(16.2, 27.4, 3.2, mat.lead); nbRoof.position.set(56, 12.5, 0); roof.add(nbRoof);
    [-1, 1].forEach(function (s) {
      const na = createLeanToRoof(58, 6.4, 3.0, s, mat.lead); na.position.set(-37, 12.5, s * 6.4); roof.add(na);
      const ca = createLeanToRoof(34, 6.4, 3.0, s, mat.lead); ca.position.set(25, 12.5, s * 6.4); roof.add(ca);
    });

    // Unique 13th-century Painted Wooden Lozenge Nave Ceiling (y = 23.6m)
    const woodCeil = new THREE.Mesh(new THREE.PlaneGeometry(56, 12.2), matCeiling);
    woodCeil.rotation.x = Math.PI / 2; woodCeil.position.set(-37, 23.6, 0); body.add(woodCeil);

    for (let x = -60; x <= 38; x += 6.8) {
      if (Math.abs(x) < 9) continue;
      [-6.2, 6.2].forEach(function (z) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 12.5, 12), matTrim);
        p.position.set(x, 6.25, z); body.add(p);
      });
    }
    // Choir Stalls, High Altar Baldachino & Tomb of Queen Katharine of Aragon (North Choir Aisle, x=+28, z=-9.2)
    addBox(body, 22, 2.6, 1.5, 18, 1.3, -5.0, matOak);
    addBox(body, 22, 2.6, 1.5, 18, 1.3,  5.0, matOak);
    addBox(body, 2.4, 1.3, 5.0, 35, 0.95, 0, mat.crimson);
    addBox(body, 0.24, 4.0, 0.24, 35.2, 3.6, 0, mat.gold);
    addBox(body, 0.24, 0.24, 1.8, 35.2, 4.6, 0, mat.gold);

    // Tomb of Queen Katharine of Aragon (d. 1536) with crimson banner & gilded pomegranate emblem
    addBox(body, 3.2, 0.65, 1.6, 28, 0.95, -9.2, mat.marble);
    addBox(body, 3.3, 0.16, 1.7, 28, 1.35, -9.2, mat.gold);
    addBox(body, 0.18, 3.2, 1.6, 28, 3.6, -11.4, mat.crimson);

    addCandle(28, 1.9, -9.2, true, 2.8); // Katharine of Aragon
    addCandle(34.8, 2.4, -2.3, true, 2.7);
    addCandle(34.8, 2.4,  2.3, false);
    addCandle(-36, 4.2, 0, true, 2.1);
  }
});
