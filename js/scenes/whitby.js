/* ==========================================================================
   3D SCENE MODULE: Whitby Abbey, North Yorkshire (1:1m Sea-Cliff Ruins)
   - Dramatic golden-grey sandstone Gothic ruins crowning the 60m East Cliff
     above the North Sea; site of the Synod of Whitby (AD 664) & Cædmon's Hymn
   - Iconic Standing Ruins (Default State):
     * Towering 26m NORTH TRANSEPT WALL with 3 full tiers of Early English
       lancets & triangular gable open to the sea wind!
     * Standing North Choir Arcade, Triforium & Clerestory + 3-tier EAST FRONT
       with flanking polygonal turrets!
     * Abbey Pond reflecting pool, cliff-edge 199 Steps & St Mary's Church
   - "Reconstruct Great Abbey" toggle raising the full 95m Benedictine church,
     central crossing tower, octagonal spire & steep lead gable roofs!
   - Non-destructive scene-aware wall transparency + St Hilda of Whitby &
     Cædmon medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('whitby', {
  defaultViewpoint: 'northcliff',
  customGround: true,
  toggleLabel: 'Reconstruct Great Abbey',
  toggleInitialVisible: false,
  monkSpawn: { x: -56, z: 0, yaw: 0, boundsX: [-68, 64], boundsZ: [-48, 52] },
  viewpoints: {
    aerial:     { label: 'Full Aerial',         theta: -0.62, phi: 0.16, radius: 195, target: [2, 10, 4],    ghost: null },
    northcliff: { label: 'North Transept & Sea',theta: -0.78, phi: 1.12, radius: 98,  target: [8, 15, -8],   ghost: null },
    eastfront:  { label: 'East Lancets',        theta: 0.75,  phi: 1.14, radius: 88,  target: [38, 14, 0],   ghost: null },
    choir:      { label: 'Choir & St Hilda Altar',theta: -2.44, phi: 1.24, radius: 38,target: [24, 6, 0],    ghost: { shells: ['southShell'], roof: false, opacity: 0.15 } }
  },
  saints: [
    {
      shortName: 'St Hilda',
      name: 'St Hilda of Whitby (Hild)',
      era: 'AD 614 – 680 · Abbess of Streoneshalh (Whitby) & Host of the Synod',
      robeColor: '#2c4c6b',
      headgear: 'crown',
      emblemSvg: '<circle cx="32" cy="40" r="4.2" fill="none" stroke="#e0b44c" stroke-width="1.6"/><path d="M32,37 C34,37 34,42 30,42" fill="none" stroke="#e0b44c" stroke-width="1.3"/>',
      bio: 'Northumbrian princess who founded the great double monastery atop Whitby’s East Cliff in AD 657, training five future bishops, hosting the historic Synod of Whitby in AD 664, and nurturing the poet Cædmon.',
      quotes: [
        {
          text: 'All who knew her called her Mother because of her singular devotion and grace, and kings and princes came to seek her counsel.',
          source: 'Bede, Historia Ecclesiastica IV.23'
        }
      ]
    },
    {
      shortName: 'Cædmon',
      name: 'Cædmon of Whitby, First Named English Poet',
      era: 'fl. AD 657 – 684 · Cowherd & Monk of Whitby Abbey',
      robeColor: '#3a2c24',
      headgear: 'tonsure',
      emblemSvg: '<path d="M27,45 L27,36 Q32,34 37,36 L37,45 M30,36 L30,44 M34,36 L34,44" fill="none" stroke="#e0b44c" stroke-width="1.3"/>',
      bio: 'Shy herdsman of Whitby Abbey who, in a dream in the byre, heard a voice bid him “Sing the beginning of created things”—composing Cædmon’s Hymn, the earliest surviving poem in the English language.',
      quotes: [
        {
          text: 'Nu sculon herigean heofonrices weard — Now let us praise the Guardian of the heavenly kingdom, the might of the Creator and His mind’s purpose.',
          source: 'Cædmon’s Hymn (Bede, Historia Ecclesiastica IV.24)'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, createLeanToRoof, makeAshlarTexture } = ctx;

    const matWhitby = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#c4b292', 'rgba(66,54,36,0.34)', 4, 4), roughness: 0.90 });
    const matDark   = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#a69474', 'rgba(52,42,28,0.38)', 3, 3), roughness: 0.93 });
    const matCliff  = new THREE.MeshStandardMaterial({ color: 0x56524b, roughness: 0.96 });
    const matSlate  = new THREE.MeshStandardMaterial({ color: 0x45505a, roughness: 0.65, metalness: 0.25 });

    /* ---------------- Dramatic 60m East Cliff Overlooking the North Sea ---------------- */
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), mat.water);
    sea.rotation.x = -Math.PI / 2; sea.position.y = -22; scene.add(sea);
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(108, 134, 22.2, 36), matCliff);
    cliff.position.set(0, -11.1, 16); cliff.receiveShadow = true; scene.add(cliff);
    const turf = new THREE.Mesh(new THREE.CylinderGeometry(106, 108, 0.5, 36), mat.grass);
    turf.position.set(0, 0.1, 16); turf.receiveShadow = true; scene.add(turf);

    // Abbey Pond reflecting pool (North-West of the ruins) & St Mary's cliff-edge church silhouette
    const pond = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), mat.water);
    pond.rotation.x = -Math.PI / 2; pond.position.set(-48, 0.38, -28); scene.add(pond);
    addBox(scene, 20, 7.5, 11, -78, 3.75, -18, matDark); // St Mary's Church silhouette

    /* ---------------- STANDING GOTHIC RUINS (95m Footprint, x = -46..+49) ---------------- */
    addBox(body, 94, 0.45, 22, 1, 0.22, 0, matDark);
    addBox(body, 15, 0.45, 44, 6, 0.22, 0, matDark);

    /* 1. ICONIC 26m STANDING NORTH TRANSEPT WALL & GABLE (x = +6, z = -22) */
    addBox(body, 14.5, 20, 1.6, 6, 10, -22, matWhitby);
    const ntGable = createGableRoof(1.7, 14.5, 6.2, matWhitby);
    ntGable.rotation.y = Math.PI / 2; ntGable.position.set(6, 20, -22); body.add(ntGable);
    // Three tiers of tall lancet windows pierced through the North Transept facade
    [-3.2, 0, 3.2].forEach(function (lx) {
      addBox(body, 1.4, 5.2, 2.0, 6 + lx, 6.2, -22, mat.glass);
      addBox(body, 1.4, 6.4, 2.0, 6 + lx, 14.5, -22, mat.glass);
    });
    addBox(body, 1.4, 18, 12, -1.2, 9, -16, matWhitby);
    addBox(body, 1.4, 19, 12, 13.2, 9.5, -16, matWhitby);

    /* 2. STANDING NORTH CHOIR WALL & THREE-TIER EAST FRONT (+46) */
    addBox(body, 34, 19.5, 1.4, 29, 9.75, -10.8, matWhitby);
    addBox(body, 32, 15.5, 1.2, 29, 7.75, -5.6, matWhitby); // Surviving North Choir Arcade
    addShellBox('southShell', 34, 4.2, 1.4, 29, 2.1, 10.8, matDark);
    // Iconic 3-Tier East Front Lancets (+46) + Twin Octagonal East Turrets
    addBox(body, 1.8, 21.5, 14.2, 46, 10.75, 0, matWhitby);
    [-3.2, 0, 3.2].forEach(function (lz) {
      addBox(body, 2.2, 5.2, 1.4, 46, 5.8, lz, mat.glass);
      addBox(body, 2.2, 6.4, 1.4, 46, 13.5, lz, mat.glass);
    });
    [-7.6, 7.6].forEach(function (ez) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 24, 8), matDark);
      tur.position.set(46.2, 12, ez); body.add(tur);
      addSpire(body, 46.2, 24, ez, 1.48, 5.2, matWhitby, mat.gold);
    });

    // Surviving North Nave Wall & Ruined West Front (-45, open for Monk!)
    addBox(body, 42, 13.5, 1.3, -23, 6.75, -10.8, matWhitby);
    addBox(body, 1.6, 14, 5.4, -45, 7, -6.4, matWhitby);
    addBox(body, 1.6, 9, 5.4, -45, 4.5, 6.4, matDark);
    // High Altar Dais
    addBox(body, 2.4, 1.1, 4.8, 36, 0.85, 0, matDark);

    /* 3. RECONSTRUCTION LAYER ("Reconstruct Great Abbey" — hidden by default) */
    addBox(roof, 44, 20, 1.3, -23, 10, -10.8, matWhitby);
    addBox(roof, 44, 20, 1.3, -23, 10,  10.8, matWhitby);
    addBox(roof, 34, 20, 1.3,  29, 10,  10.8, matWhitby);
    addBox(roof, 14.5, 20, 1.5, 6, 10, 22, matWhitby);
    addBox(roof, 14, 18, 14, 6, 29, 0, matWhitby); // Reconstructed Crossing Tower
    addSpire(roof, 6, 38, 0, 5.0, 22, matSlate, mat.gold);
    const rN = createGableRoof(44, 12.2, 5.6, matSlate); rN.position.set(-23, 20, 0); roof.add(rN);
    const rC = createGableRoof(34, 12.2, 5.6, matSlate); rC.position.set(29, 20, 0); roof.add(rC);
    const rT = createGableRoof(44, 14.8, 5.6, matSlate); rT.rotation.y = Math.PI / 2; rT.position.set(6, 20, 0); roof.add(rT);

    addCandle(36, 1.9, 0, true, 3.0);
    addCandle(6, 2.2, -16, true, 2.5);
    addCandle(-22, 2.2, 0, true, 2.0);
  }
});
