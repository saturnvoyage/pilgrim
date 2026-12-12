/* ==========================================================================
   3D SCENE MODULE: Bardsey Island (Ynys Enlli), Gwynedd, Wales (1:1m Massing)
   - "The Island of 20,000 Saints" off the tip of the Llŷn Peninsula in Wales
   - Standing 13th-century ST MARY'S ABBEY RUINED TOWER (3-storey belfry ruin)
     beside the ancient graveyard & Celtic High Cross memorial to the Saints
   - Sweeping coastal island setting: Irish Sea waves, grassy flanks rising
     eastward into the green ridge of MYNYDD ENLLI, dry-stone pilgrim cottages,
     and the iconic red-and-white striped BARDSEY LIGHTHOUSE (1821) to the South!
   - "Reconstruct St Mary's Abbey" toggle raising the medieval Augustinian
     Abbey Church & Cloister beside the standing tower!
   - Non-destructive scene-aware wall transparency + St Cadfan & St Deiniol
     medallions + camera-relative Walk as Monk (M)
   ========================================================================== */
Peregrinatio.SCENE_HOST.register('bardsey', {
  defaultViewpoint: 'tower',
  customGround: true,
  toggleLabel: "Reconstruct St Mary's Abbey",
  toggleInitialVisible: false,
  monkSpawn: { x: -32, z: 0, yaw: 0, speed: 0.28, boundsX: [-64, 58], boundsZ: [-52, 86] },
  viewpoints: {
    aerial:     { label: 'Full Island Aerial',  theta: -0.62, phi: 0.16, radius: 195, target: [4, 8, 12],    ghost: null },
    tower:      { label: '13th-C. Abbey Tower', theta: -2.28, phi: 1.14, radius: 58,  target: [0, 8, 0],     ghost: null },
    cross:      { label: '20,000 Saints Cross', theta: -2.42, phi: 1.20, radius: 28,  target: [-14, 3, 6],   ghost: null },
    sanctuary:  { label: 'Abbey Presbytery',    theta: -2.44, phi: 1.24, radius: 30,  target: [12, 4, 0],    ghost: { shells: ['southShell'], roof: false, opacity: 0.15 } },
    lighthouse: { label: 'Bardsey Lighthouse',  theta: 1.85,  phi: 1.14, radius: 74,  target: [-26, 14, 96], ghost: null }
  },
  saints: [
    {
      shortName: 'St Cadfan',
      name: 'St Cadfan, Abbot Founder of Ynys Enlli',
      era: '6th Century · Breton Nobleman & Founder of Bardsey Monastery',
      robeColor: '#385e47',
      headgear: 'tonsure',
      emblemSvg: '<circle cx="32" cy="39" r="3.4" fill="none" stroke="#e0b44c" stroke-width="1.2"/><path d="M32,34 L32,46 M27,39 L37,39" stroke="#e0b44c" stroke-width="1.6"/>',
      bio: 'Crossing the perilous Bardsey Sound in AD 516, St Cadfan founded a Celtic monastery on Ynys Enlli (“Island of the Currents”). Throughout the Middle Ages, three pilgrimages to Bardsey were reckoned equal to one to Rome.',
      quotes: [
        {
          text: 'Across the rushing tide of Enlli the saints came to lay down their staffs and await the resurrection in peace.',
          source: 'Book of Llandaff (Liber Landavensis, 12th century)'
        }
      ]
    },
    {
      shortName: '20,000 Saints',
      name: 'St Deiniol, St Dubricius & the 20,000 Saints',
      era: '6th – 13th Century · The Holy Burial Ground of Wales',
      robeColor: '#2c4c6b',
      headgear: 'mitre',
      mitreColor: '#692842',
      emblemSvg: '<polygon points="32,33 34,38 39,38 35,41 36.5,46 32,43 27.5,46 29,41 25,38 30,38" fill="#e0b44c"/>',
      bio: 'Countless Welsh hermits, bishops, and bards—among them St Dubricius and St Deiniol—sailed to Bardsey in old age to die on its sacred soil, earning it the medieval title “The Rome of Britain.”',
      quotes: [
        {
          text: 'Ynys Enlli, gate of heaven, where twenty thousand saints sleep beneath the sea-wind.',
          source: 'Medieval Welsh Bardic Tribute to Bardsey Island'
        }
      ]
    }
  ],
  build: function (ctx) {
    const { scene, body, roof, mat, addBox, addSpire, addShellBox, addShellMesh, addCandle, createGableRoof, makeAshlarTexture } = ctx;

    const matWelshRubble = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#8e8b82', 'rgba(42,40,36,0.36)', 4, 4), roughness: 0.92 });
    const matTrim        = new THREE.MeshStandardMaterial({ map: makeAshlarTexture('#a8a294', 'rgba(52,48,42,0.34)', 3, 3), roughness: 0.90 });
    const matSlate       = new THREE.MeshStandardMaterial({ color: 0x3f4852, roughness: 0.65, metalness: 0.24 });
    const matRock        = new THREE.MeshStandardMaterial({ color: 0x4b4d4f, roughness: 0.96 });
    const matWhite       = new THREE.MeshStandardMaterial({ color: 0xf4f0e4, roughness: 0.72 });
    const matRedBand     = new THREE.MeshStandardMaterial({ color: 0xb82e24, roughness: 0.72 });

    /* ---------------- Bardsey Island (Ynys Enlli) in the Irish Sea ---------------- */
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1300, 1300), mat.water);
    sea.rotation.x = -Math.PI / 2; sea.position.y = -3.4; scene.add(sea);

    const baseIsland = new THREE.Mesh(new THREE.CylinderGeometry(86, 108, 3.6, 36), matRock);
    baseIsland.position.set(-8, -1.8, 28); baseIsland.scale.set(0.9, 1, 1.45); scene.add(baseIsland);
    const turf = new THREE.Mesh(new THREE.CylinderGeometry(84, 86, 0.5, 36), mat.grass);
    turf.position.set(-8, 0.1, 28); turf.scale.set(0.9, 1, 1.45); turf.receiveShadow = true; scene.add(turf);

    /* Mynydd Enlli Green Ridge Rising East of the Abbey Ruins (x = +64) */
    const hill1 = new THREE.Mesh(new THREE.CylinderGeometry(28, 62, 34, 24), mat.grass);
    hill1.position.set(66, 16, 10); hill1.scale.set(0.85, 1, 1.75); scene.add(hill1);

    /* Iconic Red-and-White Striped Square BARDSEY LIGHTHOUSE (1821, Southern Point, x = -26, z = +98) */
    const lh = new THREE.Group(); lh.position.set(-26, 0, 98);
    addBox(lh, 5.6, 6, 5.6, 0, 3, 0, matWhite);
    addBox(lh, 5.2, 6, 5.2, 0, 9, 0, matRedBand);
    addBox(lh, 4.8, 6, 4.8, 0, 15, 0, matWhite);
    addBox(lh, 4.4, 5, 4.4, 0, 20.5, 0, matRedBand);
    const lhLantern = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.2, 3.4, 8), new THREE.MeshBasicMaterial({ color: 0xffe49e }));
    lhLantern.position.y = 24.7; lh.add(lhLantern);
    addSpire(lh, 0, 26.4, 0, 2.2, 2.2, matRedBand, null);
    scene.add(lh);

    /* ---------------- ST MARY'S ABBEY STANDING 13th-CENTURY TOWER RUIN & CROSS ---------------- */
    addBox(body, 42, 0.4, 14, 4, 0.2, 0, matTrim);
    // Iconic Standing 3-Storey 13th-Century Corner Bell Tower Ruin (x = 0, z = -5.5, 13.5m high)
    addBox(body, 5.8, 13.5, 5.8, 0, 6.75, -5.5, matWelshRubble);
    addBox(body, 6.2, 0.6, 6.2, 0, 13.6, -5.5, matTrim);
    // Ruined stone foundation walls of St Mary's Abbey Church
    addBox(body, 32, 2.4, 1.1, 10, 1.2, -5.5, matWelshRubble);
    addShellBox('southShell', 32, 2.2, 1.1, 10, 1.1, 5.5, matWelshRubble);
    addBox(body, 1.1, 3.2, 12.2, 26, 1.6, 0, matWelshRubble);
    // Memorial Altar Slab inside the ruined Presbytery
    addBox(body, 2.0, 1.0, 3.6, 22, 0.7, 0, matTrim);

    // Tall Celtic High Cross & Memorial to the 20,000 Saints (x = -14, z = +6)
    const cr = new THREE.Group(); cr.position.set(-14, 0, 6);
    addBox(cr, 2.0, 0.8, 2.0, 0, 0.4, 0, matTrim);
    addBox(cr, 0.5, 5.0, 0.36, 0, 3.3, 0, matTrim);
    addBox(cr, 0.36, 0.52, 2.2, 0, 4.5, 0, matTrim);
    const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.13, 8, 16), matTrim);
    cRing.rotation.y = Math.PI / 2; cRing.position.set(0, 4.5, 0); cr.add(cRing);
    body.add(cr);

    // Dry-stone medieval pilgrim cottage & chapel beside the abbey lane
    addBox(body, 10, 4.2, 6.0, -28, 2.1, -18, matWelshRubble);
    const cotRoof = createGableRoof(10.4, 6.4, 2.4, matSlate); cotRoof.position.set(-28, 4.2, -18); body.add(cotRoof);

    /* ---------------- RECONSTRUCTION LAYER ("Reconstruct St Mary's Abbey" — hidden by default) ---------------- */
    addBox(roof, 34, 9.8, 1.1, 10, 4.9, -5.5, matWelshRubble);
    addBox(roof, 34, 9.8, 1.1, 10, 4.9,  5.5, matWelshRubble);
    addBox(roof, 1.2, 9.8, 12.2, 26, 4.9, 0, matWelshRubble);
    addBox(roof, 1.2, 9.8, 3.6, -7, 4.9, -3.7, matWelshRubble);
    addBox(roof, 1.2, 9.8, 3.6, -7, 4.9,  3.7, matWelshRubble);
    addBox(roof, 1.2, 4.8, 4.2, -7, 7.4, 0, matWelshRubble); // Open West Portal for Monk!
    const rRoof = createGableRoof(34.4, 12.0, 4.4, matSlate); rRoof.position.set(10, 9.8, 0); roof.add(rRoof);
    addSpire(roof, 0, 14.0, -5.5, 2.6, 5.6, matSlate, mat.gold); // Restored pyramidal cap on tower

    addCandle(22, 1.8, 0, true, 2.8);
    addCandle(-14, 1.6, 6, true, 2.4); // 20,000 Saints Cross vigil
    addCandle(-26, 25.0, 98, true, 2.6, 0.3); // Bardsey Lighthouse beacon!
  }
});
