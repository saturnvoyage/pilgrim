/* ==========================================================================
   3D SCENE MODULE: Lindisfarne Priory, Holy Island (1:1m Reddish-Ochre Ruins)
   - Standing Norman West Front + flat-crenellated cylindrical turrets (zero cones)
   - Durham-style incised drum piers, broken North Clerestory & iconic Rainbow Arch
   - St Cuthbert's Original Burial Cenotaph (AD 687) & gilded Lindisfarne Cross
   - "Reconstruct Norman Priory" toggle raising full walls, 24m tower & gable roofs
   - South Cloister Garth + open Lindisfarne Gospels Scriptorium lectern
   - Holy Island coast, Pilgrim's Causeway & Refuge Box, St Cuthbert's Isle,
     St Mary's Church & Beblowe Crag / Lindisfarne Castle
   - Stacked St Aidan & St Eadfrith medallions + Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('lindisfarne', {
  defaultViewpoint: 'rainbow',
  customGround: true,
  toggleLabel: 'Reconstruct Norman Priory',
  toggleInitialVisible: false,
  monkSpawn: { x: -27, z: 0, yaw: 0, speed: 0.28, boundsX: [-58, 56], boundsZ: [-46, 56] },
  viewpoints: {
    aerial:    { label: 'Full Aerial',            theta: -0.65, phi: 0.16, radius: 135, target: [-4, 4, 8],   ghost: null },
    rainbow:   { label: 'Rainbow Arch',           theta: -2.25, phi: 1.15, radius: 44,  target: [0, 8, 0],    ghost: null },
    sanctuary: { label: 'St Cuthbert Cenotaph',   theta: -2.42, phi: 1.24, radius: 24,  target: [12, 3, 0],   ghost: { shells: ['southShell'], roof: false, opacity: 0.15 } },
    west:      { label: 'West Portal',            theta: -2.65, phi: 1.18, radius: 42,  target: [-18, 7, 0],  ghost: null },
    cloister:  { label: 'Cloister & Scriptorium', theta: 2.05,  phi: 1.08, radius: 30,  target: [-6, 2.5, 14],ghost: { shells: ['cloisterSouthShell'], roof: false, opacity: 0.16 } },
    isle:      { label: "St Cuthbert's Isle",     theta: -2.35, phi: 1.18, radius: 48,  target: [-82, 4, 54], ghost: null },
    castle:    { label: 'Beblowe Crag',           theta: -0.95, phi: 1.16, radius: 85,  target: [128, 18, 50],ghost: null }
  },
  saints: [
    {
      shortName: 'St Aidan',
      name: 'St Aidan of Lindisfarne',
      era: 'c. AD 590 – 651 · First Bishop & Apostle of Northumbria',
      robeColor: '#385e47',
      headgear: 'tonsure',
      emblemSvg: '<circle cx="32" cy="40" r="3.4" fill="none" stroke="#e0b44c" stroke-width="1.2"/><path d="M32,35 L32,45 M27,40 L37,40" stroke="#e0b44c" stroke-width="1.4"/>',
      bio: 'Sent from Iona Abbey in AD 635 at King Oswald’s request, Aidan chose the tidal island of Lindisfarne as his monastic see. Walking on foot across Northumbria, ransoming captives, and training Anglo-Saxon boys in Scripture, he won hearts through gentleness.',
      quotes: [
        {
          text: 'Did you not forget the Apostle’s teaching, to offer them first the milk of gentler doctrine, until nourished by the word of God they could receive His higher commands?',
          source: 'Bede, Historia Ecclesiastica III.5'
        },
        {
          text: 'He neither sought nor loved anything of this world, but delighted in distributing immediately to the poor whatever gifts he received from kings or the rich.',
          source: 'Bede, Historia Ecclesiastica III.5'
        }
      ]
    },
    {
      shortName: 'St Eadfrith',
      name: 'St Eadfrith of Lindisfarne',
      era: 'Bishop AD 698 – 721 · Illuminator of the Lindisfarne Gospels',
      robeColor: '#2c4c6b',
      headgear: 'tonsure',
      emblemSvg: '<rect x="24" y="37" width="16" height="10" rx="1" fill="#f3e6c8" stroke="#b33224" stroke-width="1.2"/><path d="M32,37 L32,47" stroke="#b33224" stroke-width="1"/>',
      bio: 'Bishop of Lindisfarne and solitary scribe who, around AD 700, single-handedly wrote and illuminated the Lindisfarne Gospels in honour of God and St Cuthbert using woad, minium, verdigris, and burnished gold.',
      quotes: [
        {
          text: 'Eadfrith, Bishop of the Lindisfarne Church, originally wrote this book, for God and for Saint Cuthbert and—jointly—for all the saints whose relics are in the Island.',
          source: 'Aldred’s 10th-century Colophon, Lindisfarne Gospels'
        },
        {
          text: 'In the beginning was the Word, and the Word was with God, and the Word was God; in Him was life, and the life was the light of men.',
          source: 'Gospel of St John 1:1–4, illuminated by Eadfrith'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, createRibArch, makeAshlarTexture, makeIncisedPierTexture, makeGospelsFolioTexture } = ctx;

    const matRed     = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#ba7554', 'rgba(72,36,22,0.34)', 3, 3), roughness: 0.88 });
    const matDarkRed = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#9c5c40', 'rgba(54,26,16,0.38)', 3, 3), roughness: 0.92 });
    const matWhin    = new THREE.MeshStandardMaterial({ color: 0x45474a, roughness: 0.95 });
    const matSand    = new THREE.MeshStandardMaterial({ color: 0xcab993, roughness: 0.94 });

    /* Holy Island Coastal Landscape, Tidal Sandflats & Pilgrim's Causeway */
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), mat.water);
    sea.rotation.x = -Math.PI / 2; sea.position.y = -2.8; scene.add(sea);

    const sandflat = new THREE.Mesh(new THREE.PlaneGeometry(340, 260), matSand);
    sandflat.rotation.x = -Math.PI / 2; sandflat.position.set(-140, -2.1, -95); scene.add(sandflat);

    const headland = new THREE.Mesh(new THREE.CylinderGeometry(72, 86, 3.2, 36), matWhin);
    headland.position.set(0, -1.6, 8); headland.receiveShadow = true; scene.add(headland);
    const turf = new THREE.Mesh(new THREE.CylinderGeometry(70, 72, 0.5, 36), mat.grass);
    turf.position.set(0, 0.1, 8); turf.receiveShadow = true; scene.add(turf);

    // Causeway marker poles & stilt Refuge Box
    for (let i = 0; i < 8; i++) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.6, 6), mat.wood);
      pole.position.set(-68 - i * 16, 0.1, -42 - i * 12); scene.add(pole);
    }
    const refuge = new THREE.Group(); refuge.position.set(-118, -2.0, -78);
    [[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]].forEach(function (st) { addBox(refuge, 0.28, 4.2, 0.28, st[0], 2.1, st[1], mat.wood); });
    addBox(refuge, 3.0, 2.2, 2.8, 0, 5.2, 0, mat.wood);
    const refRoof = createGableRoof(3.2, 3.0, 0.9, mat.lead); refRoof.position.set(0, 6.3, 0); refuge.add(refRoof);
    scene.add(refuge);

    // St Cuthbert's Isle (Hobthrush, SW)
    const isle = new THREE.Group(); isle.position.set(-84, 0, 56);
    const skerry = new THREE.Mesh(new THREE.CylinderGeometry(14, 19, 4.2, 18), matWhin); skerry.position.y = -1.2;
    const skTop  = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 14, 0.5, 18), mat.grass); skTop.position.y = 1.0;
    addBox(isle, 6.5, 1.1, 0.7, 0, 1.7, -2.2, matDarkRed);
    addBox(isle, 6.5, 1.1, 0.7, 0, 1.7,  2.2, matDarkRed);
    addBox(isle, 0.7, 1.1, 4.8, 3.0, 1.7, 0, matDarkRed);
    addBox(isle, 0.28, 5.8, 0.28, -4.5, 4.0, 0, mat.wood);
    addBox(isle, 0.28, 0.28, 2.2, -4.5, 5.4, 0, mat.wood);
    isle.add(skerry, skTop); scene.add(isle);

    // Beblowe Crag & Lindisfarne Castle (SE)
    const cragG = new THREE.Group(); cragG.position.set(132, 0, 52);
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(18, 34, 15, 10), matWhin); c1.position.y = 4.5;
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(11, 20, 11, 9), matWhin); c2.position.set(3, 15, -2);
    addBox(cragG, 18, 7.5, 9, 1, 23, -1, matDarkRed);
    addBox(cragG, 9, 5.5, 7, 5, 29, -1, matRed);
    const cRoof = createGableRoof(9.4, 7.4, 2.6, mat.lead); cRoof.position.set(5, 31.8, -1);
    cragG.add(c1, c2, cRoof); scene.add(cragG);

    // St Mary's Parish Church silhouette (West)
    const stMary = new THREE.Group(); stMary.position.set(-46, 0, -10);
    addBox(stMary, 18, 7.5, 9.5, 0, 3.75, 0, matDarkRed);
    const mRoof = createGableRoof(18.2, 9.8, 3.8, mat.lead); mRoof.position.set(0, 7.5, 0); stMary.add(mRoof);
    scene.add(stMary);

    /* ---------------- LINDISFARNE PRIORY RUINS ---------------- */
    addBox(body, 40, 0.45, 14.2, -1.5, 0.25, 0, matDarkRed);
    addBox(body, 9.5, 0.45, 22, 0, 0.25, 0, matDarkRed);

    // Standing West Front (y=0..5.7 open West Portal for Monk) + flat-crenellated turrets
    addBox(body, 1.5, 11.5, 4.6, -21, 5.75, -4.6, matRed);
    addBox(body, 1.5, 11.5, 4.6, -21, 5.75,  4.6, matRed);
    addBox(body, 1.5, 5.8, 4.8, -21, 8.6, 0, matRed);
    body.add(createRibArch([-21.3, 4.0, -2.2], [-21.3, 6.4, 0], [-21.3, 4.0, 2.2], 0.36, matDarkRed));
    [-7.2, 7.2].forEach(function (tz) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, 15.2, 16), matRed);
      tur.position.set(-21.2, 7.6, tz); tur.castShadow = true; body.add(tur);
      addBox(body, 3.4, 0.7, 3.4, -21.2, 15.4, tz, matDarkRed);
    });

    // Durham-style incised Norman cylindrical drum piers
    const pierMats = ['chevron', 'spiral', 'lozenge'].map(function (pt) {
      return new THREE.MeshStandardMaterial({ map: makeIncisedPierTexture('#bc7b59', '#6f3c26', pt), roughness: 0.88 });
    });
    for (let i = 0; i < 4; i++) {
      const px = -17.5 + i * 3.8;
      const np = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 6.2, 16), pierMats[i % 3]);
      np.position.set(px, 3.1, -3.5); np.castShadow = true; body.add(np);
      addBox(body, 1.6, 0.55, 1.6, px, 6.3, -3.5, matDarkRed);
      const sH = i === 0 ? 5.6 : (i === 3 ? 6.0 : 2.8);
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, sH, 16), pierMats[(i + 1) % 3]);
      sp.position.set(px, sH / 2, 3.5); sp.castShadow = true; body.add(sp);
    }
    addBox(body, 16.5, 7.4, 1.1, -12.8, 3.7, -6.9, matRed);
    addBox(body, 12.5, 4.4, 1.0, -14.2, 8.6, -3.5, matRed);
    addBox(body, 16.5, 2.4, 1.1, -12.8, 1.2,  6.9, matDarkRed);

    // Crossing Piers & Iconic Diagonal Rainbow Arch with carved chevron rings
    [[-4,-4],[4,-4],[-4,4],[4,4]].forEach(function (cp) {
      addBox(body, 1.9, 8.2, 1.9, cp[0], 4.1, cp[1], matRed);
      addBox(body, 2.3, 0.65, 2.3, cp[0], 8.3, cp[1], matDarkRed);
    });
    const rainbowCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-4, 8.2, -4), new THREE.Vector3(0, 15.6, 0), new THREE.Vector3(4, 8.2, 4)
    );
    const rainbow = new THREE.Mesh(new THREE.TubeGeometry(rainbowCurve, 32, 0.44, 12, false), matRed);
    rainbow.castShadow = true; body.add(rainbow);
    for (let u = 0.08; u <= 0.92; u += 0.06) {
      const pt = rainbowCurve.getPoint(u), tan = rainbowCurve.getTangent(u);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.09, 6, 12), matDarkRed);
      ring.position.copy(pt); ring.lookAt(pt.clone().add(tan)); body.add(ring);
    }

    // Transepts, Presbytery, High Altar Cross & St Cuthbert's Cenotaph
    addBox(body, 8.6, 8.8, 1.2, 0, 4.4, -10.5, matRed);
    addBox(body, 1.2, 7.6, 6.5, -4.1, 3.8, -7.2, matRed);
    addBox(body, 8.6, 5.8, 1.2, 0, 2.9,  10.5, matDarkRed);
    addBox(body, 14, 7.2, 1.2, 11, 3.6, -4.4, matRed);
    addShellBox('southShell', 14, 4.6, 1.2, 11, 2.3, 4.4, matDarkRed);
    addBox(body, 1.4, 10.6, 9.8, 18, 5.3, 0, matRed);
    [-2.4, 0, 2.4].forEach(function (lz) { addBox(body, 1.65, 4.2, 1.15, 18, 5.4, lz, mat.glass); });

    addBox(body, 1.8, 1.15, 3.8, 15.2, 0.8, 0, matDarkRed);
    addBox(body, 0.22, 3.2, 0.22, 15.4, 3.0, 0, mat.gold);
    addBox(body, 0.22, 0.22, 1.6, 15.4, 3.8, 0, mat.gold);
    const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 8, 18), mat.gold);
    cRing.rotation.y = Math.PI / 2; cRing.position.set(15.4, 3.8, 0); body.add(cRing);

    addBox(body, 3.4, 0.75, 1.9, 10.6, 0.65, 0, matDarkRed);
    addBox(body, 3.1, 0.16, 1.6, 10.6, 1.1, 0, mat.gold);

    // South Cloister Garth + Open Lindisfarne Gospels Scriptorium Lectern
    const cx = -11.5, cz = 18.5, ch = 10.5;
    addBox(body, 21, 2.6, 1.0, cx, 1.3, cz - ch, matDarkRed);
    addShellBox('cloisterSouthShell', 21, 4.2, 1.2, cx, 2.1, cz + ch, matRed);
    addBox(body, 1.1, 3.4, 21, cx - ch, 1.7, cz, matRed);
    addBox(body, 1.2, 4.6, 21, cx + ch, 2.3, cz, matRed);
    addShellBox('cloisterSouthShell', 24, 5.2, 6.5, cx + 1, 2.6, cz + ch + 3.6, matDarkRed);
    addBox(body, 8.5, 4.8, 12, cx + ch + 4.5, 2.4, cz - 1, matRed);

    const lectern = new THREE.Group(); lectern.position.set(cx + 6.5, 0.35, cz - 6.5);
    addBox(lectern, 0.45, 1.25, 0.45, 0, 0.62, 0, mat.wood);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.85), mat.wood);
    desk.position.set(0, 1.3, 0); desk.rotation.x = 0.35; lectern.add(desk);
    const folio = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.7),
      new THREE.MeshStandardMaterial({ map: makeGospelsFolioTexture(), roughness: 0.55, emissive: 0x3b2a10, emissiveIntensity: 0.22 })
    );
    folio.position.set(0, 1.37, 0.02); folio.rotation.x = -Math.PI / 2 + 0.35; lectern.add(folio);
    body.add(lectern);

    /* RECONSTRUCTION LAYER (Toggled via "Reconstruct Norman Priory" — hidden by default, zero cones) */
    addBox(roof, 17, 11.4, 1.0, -12.5, 5.7, -3.5, matRed);
    addBox(roof, 17, 11.4, 1.0, -12.5, 5.7,  3.5, matRed);
    addBox(roof, 17, 6.8, 1.1, -12.5, 3.4, 6.9, matRed);
    addBox(roof, 14, 11.4, 1.2, 11, 5.7, -4.4, matRed);
    addBox(roof, 14, 11.4, 1.2, 11, 5.7,  4.4, matRed);
    addBox(roof, 8.6, 11.2, 1.2, 0, 5.6, -10.5, matRed);
    addBox(roof, 8.6, 11.2, 1.2, 0, 5.6,  10.5, matRed);
    addBox(roof, 1.2, 11.2, 21, -4.1, 5.6, 0, matRed);
    addBox(roof, 1.2, 11.2, 21,  4.1, 5.6, 0, matRed);
    addBox(roof, 8.8, 13.5, 8.8, 0, 17.2, 0, matRed);
    [-7.2, 7.2].forEach(function (tz) {
      addSpire(roof, -21.2, 15.8, tz, 1.55, 4.8, mat.lead, mat.gold);
    });
    for (let k = -3.6; k <= 3.6; k += 2.4) {
      addBox(roof, 1.0, 1.5, 0.7, k, 24.6, -4.1, matDarkRed);
      addBox(roof, 1.0, 1.5, 0.7, k, 24.6,  4.1, matDarkRed);
      addBox(roof, 0.7, 1.5, 1.0, -4.1, 24.6, k, matDarkRed);
      addBox(roof, 0.7, 1.5, 1.0,  4.1, 24.6, k, matDarkRed);
    }
    const nRoof = createGableRoof(17.2, 7.6, 3.8, mat.lead); nRoof.position.set(-12.5, 11.4, 0); roof.add(nRoof);
    const pRoof = createGableRoof(14.4, 9.2, 4.2, mat.lead); pRoof.position.set(11, 11.4, 0); roof.add(pRoof);
    const tRoof = createGableRoof(21.2, 8.8, 4.0, mat.lead); tRoof.rotation.y = Math.PI / 2; tRoof.position.set(0, 11.2, 0); roof.add(tRoof);
    [-1, 1].forEach(function (s) {
      const a = createLeanToRoof(17, 3.6, 2.0, s, mat.lead); a.position.set(-12.5, 6.8, s * 3.5); roof.add(a);
    });

    /* Sanctuary & Vigil Candlelight */
    addCandle(9.2, 1.6, -0.8, true, 2.8);
    addCandle(9.2, 1.6,  0.8, false);
    addCandle(12.0, 1.6, -0.8, false);
    addCandle(12.0, 1.6,  0.8, false);
    addCandle(15.0, 1.8, -1.6, true, 2.5);
    addCandle(15.0, 1.8,  1.6, false);
    addCandle(0, 2.4, 0, true, 2.6);
    addCandle(cx + 6.5, 1.9, cz - 6.5, true, 2.2);
    addCandle(-20.5, 2.8, -2.5, true, 2.0);
    addCandle(-20.5, 2.8,  2.5, false);
    addCandle(-84, 3.0, 56, true, 2.1);
  }
});
