/* ==========================================================================
   ARCHITECTURAL KIT MODULE (Peregrinatio.ARCH_KIT)
   Parametric ExtrudeGeometry & Structured Masonry Builders for True
   Architectural Refinement (Zero Cones, 100% Ghost-Wall & PBR Compatible):
   - createPiercedBayWall : True cut-out arched bays (pointed/tudor/round/classical)
                            with deep jambs, mullions, transoms, sills & parapets
   - createGableEndWall   : Sealed triangular stone gable walls w/ coping & finial
   - createSteppedButtress: Multi-stage tapering buttress w/ sloped weatherings
   - createFlyingButtress : Curved stone flyer arches + weighted outer pinnacles
   - createCompoundPier   : Moulded plinth, clustered shafts & multi-tier capital
   - createArcadeBay      : Pierced interior nave-to-aisle arcade + triforium
   - createVaultBay       : Curved stone vault webs, diagonal/ridge ribs & bosses
   - createArticulatedTower: Multi-stage tower w/ set-back buttresses & louvred belfries
   - createClassicalBayWall: Wren Baroque two-tier pilasters, pediments & balustrades
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  function markKit(obj) {
    obj.traverse(function (c) {
      c.userData = c.userData || {};
      c.userData._archKit = true;
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    return obj;
  }

  function box(parent, w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  /* Build a 2D arch cutout Path centered horizontally at cx, from y0 to yTop */
  function makeArchHole(cx, y0, width, height, archStyle) {
    const hw = width * 0.5;
    const p = new THREE.Path();
    p.moveTo(cx - hw, y0);
    p.lineTo(cx + hw, y0);

    if (archStyle === 'round' || archStyle === 'classical') {
      const springY = y0 + Math.max(0.2, height - hw);
      p.lineTo(cx + hw, springY);
      p.absarc(cx, springY, hw, 0, Math.PI, false);
      p.lineTo(cx - hw, y0);
    } else if (archStyle === 'tudor') {
      const rise = Math.min(height * 0.28, hw * 0.58);
      const springY = y0 + height - rise;
      p.lineTo(cx + hw, springY);
      p.quadraticCurveTo(cx + hw * 0.86, y0 + height - rise * 0.16, cx, y0 + height);
      p.quadraticCurveTo(cx - hw * 0.86, y0 + height - rise * 0.16, cx - hw, springY);
      p.lineTo(cx - hw, y0);
    } else {
      /* Pointed Gothic 2-centred arch */
      const rise = Math.min(height * 0.42, hw * 1.18);
      const springY = y0 + height - rise;
      p.lineTo(cx + hw, springY);
      p.quadraticCurveTo(cx + hw * 0.72, y0 + height - rise * 0.25, cx, y0 + height);
      p.quadraticCurveTo(cx - hw * 0.72, y0 + height - rise * 0.25, cx - hw, springY);
      p.lineTo(cx - hw, y0);
    }
    p.closePath();
    return p;
  }

  /* ------------------------------------------------------------------------
     1. TRUE PIERCED BAY WALL (ExtrudeGeometry with Real Arched Cutouts!)
     Runs along local X (-totalLen/2 .. +totalLen/2), base at y = 0..height,
     thickness = depth centered on z = 0.
     ------------------------------------------------------------------------ */
  function createPiercedBayWall(opts) {
    const g = new THREE.Group();
    const bays = opts.bays || 6;
    const bayLen = opts.bayLen || 6.5;
    const totalLen = bays * bayLen;
    const height = opts.height || 12.0;
    const depth = opts.depth || 1.3;
    const archStyle = opts.archStyle || 'pointed';
    const sillY = (typeof opts.sillY === 'number') ? opts.sillY : Math.max(1.8, height * 0.22);
    const winW = Math.min(bayLen * 0.62, opts.winW || bayLen * 0.52);
    const winH = Math.min(height - sillY - 1.1, opts.winH || height * 0.56);
    const mullions = (typeof opts.mullions === 'number') ? opts.mullions : (winW >= 3.0 ? 3 : (winW >= 1.8 ? 1 : 0));
    const transoms = (typeof opts.transoms === 'number') ? opts.transoms : (winH >= 7.5 ? 1 : 0);
    const matWall = opts.matWall;
    const matTrim = opts.matTrim || matWall;
    const matGlass = opts.matGlass;
    const extSign = opts.extSign || 1; // +1 = exterior faces +Z, -1 = exterior faces -Z

    /* Extruded pierced masonry wall */
    const shape = new THREE.Shape();
    const halfL = totalLen * 0.5;
    shape.moveTo(-halfL, 0);
    shape.lineTo(halfL, 0);
    shape.lineTo(halfL, height);
    shape.lineTo(-halfL, height);
    shape.closePath();

    const bayCenters = [];
    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      bayCenters.push(cx);
      shape.holes.push(makeArchHole(cx, sillY, winW, winH, archStyle));
    }

    const wallGeo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 10 });
    wallGeo.translate(0, 0, -depth * 0.5);
    /* Normalize UVs to real-world meter scale for crisp Sobel ashlar normals */
    const pos = wallGeo.attributes.position, uv = wallGeo.attributes.uv;
    if (pos && uv) {
      const rx = (matWall && matWall.map && matWall.map.repeat) ? matWall.map.repeat.x : 3;
      const ry = (matWall && matWall.map && matWall.map.repeat) ? matWall.map.repeat.y : 3;
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, pos.getX(i) / (13.5 * rx), pos.getY(i) / (13.5 * ry));
      }
      uv.needsUpdate = true;
    }
    wallGeo.userData = { _worldUVs: true };
    const wallMesh = new THREE.Mesh(wallGeo, matWall);
    g.add(wallMesh);

    /* Ground plinth, stringcourse & eaves parapet */
    if (opts.plinth !== false) {
      box(g, totalLen + 0.2, Math.min(1.4, sillY * 0.55), depth + 0.36, 0, Math.min(0.7, sillY * 0.275), 0, matTrim);
    }
    box(g, totalLen + 0.2, 0.34, depth + 0.30, 0, sillY - 0.14, 0, matTrim);
    box(g, totalLen + 0.2, 0.42, depth + 0.38, 0, height - 0.18, 0, matTrim);

    if (opts.parapet) {
      const pH = opts.parapetHeight || 1.25;
      if (opts.parapet === 'crenellated') {
        box(g, totalLen, pH * 0.48, 0.55, 0, height + pH * 0.24, extSign * (depth * 0.5 - 0.26), matTrim);
        const merlons = Math.max(4, Math.floor(totalLen / 2.2));
        const step = totalLen / merlons;
        for (let m = 0; m < merlons; m++) {
          box(g, step * 0.54, pH * 0.56, 0.55, -halfL + (m + 0.5) * step, height + pH * 0.72, extSign * (depth * 0.5 - 0.26), matTrim);
        }
      } else {
        /* Solid or pierced Gothic parapet coping */
        box(g, totalLen, pH, 0.52, 0, height + pH * 0.5, extSign * (depth * 0.5 - 0.26), matTrim);
        box(g, totalLen + 0.16, 0.22, 0.68, 0, height + pH + 0.10, extSign * (depth * 0.5 - 0.26), matTrim);
      }
    }

    /* Recessed glass panes, 3D stone mullions, transoms, sloped sills & hood-moulds */
    const glassDepth = Math.min(0.18, depth * 0.16);
    for (let i = 0; i < bayCenters.length; i++) {
      const cx = bayCenters[i];
      if (matGlass) {
        const gShape = new THREE.Shape();
        const hw = winW * 0.49;
        gShape.moveTo(-hw, 0); gShape.lineTo(hw, 0);
        if (archStyle === 'round' || archStyle === 'classical') {
          const sy = Math.max(0.1, winH - hw);
          gShape.lineTo(hw, sy); gShape.absarc(0, sy, hw, 0, Math.PI, false);
        } else {
          const rise = archStyle === 'tudor' ? Math.min(winH * 0.28, hw * 0.58) : Math.min(winH * 0.42, hw * 1.18);
          const sy = winH - rise;
          gShape.lineTo(hw, sy);
          gShape.quadraticCurveTo(hw * 0.76, winH - rise * 0.22, 0, winH);
          gShape.quadraticCurveTo(-hw * 0.76, winH - rise * 0.22, -hw, sy);
        }
        gShape.closePath();
        const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: glassDepth, bevelEnabled: false, curveSegments: 10 });
        gGeo.translate(0, 0, -glassDepth * 0.5);
        /* Normalize glass UVs to 0..1 so stained-glass medallion/mullion canvas maps cleanly */
        const gp = gGeo.attributes.position, guv = gGeo.attributes.uv;
        for (let k = 0; k < gp.count; k++) {
          guv.setXY(k, (gp.getX(k) + hw) / (hw * 2), gp.getY(k) / Math.max(0.1, winH));
        }
        guv.needsUpdate = true;
        const gMesh = new THREE.Mesh(gGeo, matGlass);
        gMesh.position.set(cx, sillY, 0);
        gMesh.castShadow = false;
        g.add(gMesh);
      }

      /* 3D Stone Mullions & Transoms inside the recess */
      for (let m = 1; m <= mullions; m++) {
        const mx = cx - winW * 0.5 + (m / (mullions + 1)) * winW;
        const distNorm = Math.abs((mx - cx) / (winW * 0.5));
        const mh = winH * (1.0 - distNorm * distNorm * 0.24);
        box(g, 0.16, mh, depth * 0.46, mx, sillY + mh * 0.5, 0, matTrim);
      }
      for (let tr = 1; tr <= transoms; tr++) {
        const ty = sillY + (tr / (transoms + 1.35)) * winH;
        box(g, winW, 0.18, depth * 0.46, cx, ty, 0, matTrim);
      }
      /* Tracery oculus ring in broad pointed/Tudor heads */
      if ((archStyle === 'pointed' || archStyle === 'tudor') && winW >= 2.6 && winH >= 4.2) {
        const ocR = Math.min(winW * 0.19, winH * 0.11);
        const oculus = new THREE.Mesh(new THREE.TorusGeometry(ocR, 0.08, 6, 14), matTrim);
        oculus.position.set(cx, sillY + winH - ocR * 1.45, extSign * depth * 0.16);
        g.add(oculus);
      }
      /* Projecting stone sill & exterior dripstone hood-mould */
      box(g, winW + 0.52, 0.28, depth + 0.46, cx, sillY - 0.12, extSign * 0.08, matTrim);
      box(g, winW + 0.44, 0.22, 0.34, cx, sillY + winH + 0.16, extSign * (depth * 0.5 + 0.14), matTrim);
    }

    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     2. SEALED STONE GABLE END-WALL (Matches Roof Triangle + Coping + Finial)
     Width runs along local Z (-width/2..+width/2), height 0..ridgeHeight,
     thickness along local X.
     ------------------------------------------------------------------------ */
  function createGableEndWall(opts) {
    const g = new THREE.Group();
    const w = opts.width || 13.6;
    const h = opts.ridgeHeight || 6.0;
    const t = opts.thickness || 1.25;
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;
    const matGlass = opts.matGlass || null;
    const hw = w * 0.5;

    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(0, h);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false });
    geo.translate(0, 0, -t * 0.5);
    geo.rotateY(Math.PI / 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    if (pos && uv) {
      const rx = (matStone && matStone.map && matStone.map.repeat) ? matStone.map.repeat.x : 3;
      const ry = (matStone && matStone.map && matStone.map.repeat) ? matStone.map.repeat.y : 3;
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, pos.getZ(i) / (13.5 * rx), pos.getY(i) / (13.5 * ry));
      }
      uv.needsUpdate = true;
    }
    geo.userData = { _worldUVs: true };
    g.add(new THREE.Mesh(geo, matStone));

    /* Sloped stone coping slabs along both gable rakes + eaves kneelers */
    const slopeLen = Math.hypot(hw, h) + 0.35;
    const slopeAng = Math.atan2(h, hw);
    [-1, 1].forEach(function (side) {
      const cop = new THREE.Mesh(new THREE.BoxGeometry(t + 0.38, 0.42, slopeLen), matTrim);
      cop.position.set(0, h * 0.5 + 0.14, side * hw * 0.5);
      cop.rotation.x = side * slopeAng;
      g.add(cop);
      box(g, t + 0.46, 0.72, 0.85, 0, 0.36, side * (hw + 0.18), matTrim); // Kneeler block
    });

    /* Optional gable ventilation lancet / rose & stone apex cross finial */
    if (matGlass && h >= 3.2) {
      const oR = Math.min(1.15, h * 0.22);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(oR, 0.14, 8, 16), matTrim);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(0, h * 0.42, 0);
      g.add(ring);
      const pane = new THREE.Mesh(new THREE.CylinderGeometry(oR * 0.9, oR * 0.9, t + 0.18, 16), matGlass);
      pane.rotation.z = Math.PI / 2;
      pane.position.set(0, h * 0.42, 0);
      g.add(pane);
    }
    if (opts.finial !== false) {
      box(g, 0.26, 2.2, 0.26, 0, h + 1.1, 0, matTrim);
      box(g, 0.26, 0.26, 1.25, 0, h + 1.55, 0, matTrim);
    }
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     3. MULTI-STAGE STEPPED WEATHERED BUTTRESS (with Optional Pinnacle)
     Projects outward along +Z (rotate Y as needed).
     ------------------------------------------------------------------------ */
  function createSteppedButtress(opts) {
    const g = new THREE.Group();
    const h = opts.height || 14.0;
    const w = opts.width || 1.35;
    const proj = opts.projection || 2.4;
    const stages = opts.stages || 3;
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;

    const stageH = h / stages;
    for (let i = 0; i < stages; i++) {
      const frac = 1.0 - (i / stages) * 0.48;
      const d = proj * frac;
      const bw = w * (1.0 - i * 0.08);
      const y0 = i * stageH;
      box(g, bw, stageH, d, 0, y0 + stageH * 0.5, d * 0.5, matStone);
      /* Sloped stone weathering drip cap at each set-off */
      const cap = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.22, 0.26, d + 0.22), matTrim);
      cap.position.set(0, y0 + stageH + 0.08, d * 0.5);
      cap.rotation.x = 0.22;
      g.add(cap);
    }
    /* Moulded ground plinth */
    box(g, w + 0.34, 1.15, proj + 0.34, 0, 0.575, (proj + 0.34) * 0.5 - 0.1, matTrim);

    if (opts.pinnacle && P.SCENE_HOST && P.SCENE_HOST.realism && P.SCENE_HOST.realism.addSpire) {
      const pH = opts.pinnacleHeight || 4.2;
      const topD = proj * (1.0 - ((stages - 1) / stages) * 0.48);
      box(g, w * 0.74, pH * 0.38, w * 0.74, 0, h + pH * 0.19, topD * 0.48, matTrim);
      P.SCENE_HOST.realism.addSpire(g, 0, h + pH * 0.38, topD * 0.48, w * 0.46, pH * 0.76, matTrim, opts.matGold || null);
    }
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     4. FLYING BUTTRESS ASSEMBLY (Outer Pier + Pinnacle + Single/Double Flyer Arch)
     Spans along local Z from innerZ (clerestory) to outerZ (aisle buttress).
     ------------------------------------------------------------------------ */
  function createFlyingButtress(opts) {
    const g = new THREE.Group();
    const innerZ = opts.innerZ || 6.4;
    const outerZ = opts.outerZ || 12.8;
    const side = opts.side || 1; // +1 = South (+Z), -1 = North (-Z)
    const pierH = opts.pierHeight || 16.5;
    const flyerY = opts.flyerY || 17.5;
    const tiers = opts.tiers || 1;
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;

    const zIn = side * innerZ;
    const zOut = side * outerZ;
    /* Outer buttress pier with weighted pinnacle */
    box(g, 1.5, pierH, 2.2, 0, pierH * 0.5, zOut, matStone);
    box(g, 1.8, 0.45, 2.5, 0, pierH + 0.2, zOut, matTrim);
    if (P.SCENE_HOST && P.SCENE_HOST.realism && P.SCENE_HOST.realism.addSpire) {
      const pinH = opts.pinnacleHeight || 5.5;
      box(g, 1.25, pinH * 0.45, 1.25, 0, pierH + pinH * 0.22, zOut, matTrim);
      P.SCENE_HOST.realism.addSpire(g, 0, pierH + pinH * 0.45, zOut, 0.78, pinH * 0.75, matTrim, opts.matGold || null);
    }

    for (let t = 0; t < tiers; t++) {
      const yTop = flyerY + t * 4.4;
      const yBot = yTop - 3.6;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, yBot, zOut),
        new THREE.Vector3(0, yTop + 0.6, (zOut + zIn) * 0.5),
        new THREE.Vector3(0, yTop, zIn)
      );
      const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.42, 8, false), matTrim);
      g.add(arch);
      /* Straight stone coping bar riding atop the flyer arch */
      const span = Math.abs(zOut - zIn);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, Math.hypot(span, 3.4)), matStone);
      bar.position.set(0, (yTop + yBot) * 0.5 + 0.55, (zOut + zIn) * 0.5);
      bar.rotation.x = side * Math.atan2(3.4, span);
      g.add(bar);
    }
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     5. COMPOUND CATHEDRAL PIER (Plinth + Base + Clustered Shafts + Capital)
     ------------------------------------------------------------------------ */
  function createCompoundPier(opts) {
    const g = new THREE.Group();
    const h = opts.height || 11.2;
    const r = opts.radius || 0.95;
    const shafts = (typeof opts.shafts === 'number') ? opts.shafts : 4;
    const matCore = opts.matCore;
    const matTrim = opts.matTrim || matCore;
    const matShaft = opts.matShaft || matTrim;

    /* Moulded octagonal plinth & torus base */
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.38, r * 1.48, 0.85, 8), matTrim);
    plinth.position.y = 0.425; g.add(plinth);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.32, 0.42, 12), matTrim);
    base.position.y = 1.04; g.add(base);

    /* Core pier shaft */
    const coreH = h - 2.15;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.96, coreH, 16), matCore);
    core.position.y = 1.25 + coreH * 0.5; g.add(core);

    /* Attached colonnette shafts + mid-height Purbeck annulet ring */
    for (let i = 0; i < shafts; i++) {
      const a = (i * Math.PI * 2) / shafts;
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.24, r * 0.24, coreH, 8), matShaft);
      sh.position.set(Math.cos(a) * r * 0.92, 1.25 + coreH * 0.5, Math.sin(a) * r * 0.92);
      g.add(sh);
    }
    if (opts.annulet) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, 0.11, 8, 16), matTrim);
      ring.rotation.x = Math.PI / 2; ring.position.y = h * 0.52; g.add(ring);
    }

    /* Flared cushion/foliate capital & square abacus */
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.34, r * 0.94, 0.65, 12), matTrim);
    cap.position.y = h - 0.58; g.add(cap);
    box(g, r * 2.65, 0.28, r * 2.65, 0, h - 0.14, 0, matTrim);
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     6. PIERCED INTERIOR ARCADE + TRIFORIUM GALLERY WALL
     Runs along X (-totalLen/2..+totalLen/2) at z = 0, allowing open sightlines
     between Nave/Choir and Side Aisles!
     ------------------------------------------------------------------------ */
  function createArcadeWall(opts) {
    const g = new THREE.Group();
    const bays = opts.bays || 6;
    const bayLen = opts.bayLen || 7.6;
    const totalLen = bays * bayLen;
    const arcadeH = opts.arcadeH || 11.2;
    const triforiumH = opts.triforiumH || 4.8;
    const totalH = arcadeH + triforiumH;
    const depth = opts.depth || 1.15;
    const archStyle = opts.archStyle || 'pointed';
    const matWall = opts.matWall;
    const matTrim = opts.matTrim || matWall;

    const halfL = totalLen * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-halfL, 0); shape.lineTo(halfL, 0);
    shape.lineTo(halfL, totalH); shape.lineTo(-halfL, totalH); shape.closePath();

    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      /* Open ground-storey nave-to-aisle arch */
      shape.holes.push(makeArchHole(cx, 0.02, bayLen * 0.72, arcadeH - 1.1, archStyle));
      /* Paired triforium gallery openings above */
      if (triforiumH >= 2.8) {
        const subW = bayLen * 0.26;
        const subH = triforiumH * 0.58;
        const y0 = arcadeH + triforiumH * 0.18;
        shape.holes.push(makeArchHole(cx - bayLen * 0.18, y0, subW, subH, archStyle));
        shape.holes.push(makeArchHole(cx + bayLen * 0.18, y0, subW, subH, archStyle));
      }
    }

    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 10 });
    geo.translate(0, 0, -depth * 0.5);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    if (pos && uv) {
      const rx = (matWall && matWall.map && matWall.map.repeat) ? matWall.map.repeat.x : 3;
      const ry = (matWall && matWall.map && matWall.map.repeat) ? matWall.map.repeat.y : 3;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (13.5 * rx), pos.getY(i) / (13.5 * ry));
      uv.needsUpdate = true;
    }
    geo.userData = { _worldUVs: true };
    g.add(new THREE.Mesh(geo, matWall));

    /* Continuous stringcourses dividing Arcade / Triforium / Clerestory */
    box(g, totalLen + 0.1, 0.36, depth + 0.36, 0, arcadeH, 0, matTrim);
    box(g, totalLen + 0.1, 0.36, depth + 0.36, 0, totalH, 0, matTrim);
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     7. 3D STONE VAULTED CEILING BAY (Curved Webbing + Diagonal/Ridge Ribs + Boss)
     Spans x in [-bayLen/2..+bayLen/2], z in [-spanZ/2..+spanZ/2]
     ------------------------------------------------------------------------ */
  function createVaultBay(opts) {
    const g = new THREE.Group();
    const bayLen = opts.bayLen || 7.6;
    const spanZ = opts.spanZ || 12.4;
    const springY = opts.springY || 12.0;
    const apexY = opts.apexY || 22.0;
    const style = opts.style || 'quadripartite'; // 'quadripartite' | 'tierceron' | 'fan'
    const matWeb = opts.matWeb;
    const matRib = opts.matRib || matWeb;
    const matBoss = opts.matBoss || matRib;

    const hx = bayLen * 0.5, hz = spanZ * 0.5;
    const rise = apexY - springY;

    /* Curved transverse barrel vault web (severies) capping the bay ceiling */
    const webMat = matWeb.clone ? matWeb.clone() : matWeb;
    webMat.side = THREE.DoubleSide;
    const segs = 12;
    const webGeo = new THREE.PlaneGeometry(bayLen, spanZ, 2, segs);
    webGeo.rotateX(Math.PI / 2);
    const wp = webGeo.attributes.position;
    for (let i = 0; i < wp.count; i++) {
      const pz = wp.getZ(i);
      const u = Math.min(1, Math.abs(pz) / hz);
      const archY = springY + rise * Math.pow(1.0 - u * u, 0.62);
      wp.setY(i, archY);
    }
    webGeo.computeVertexNormals();
    const webMesh = new THREE.Mesh(webGeo, webMat);
    webMesh.castShadow = false;
    g.add(webMesh);

    function rib(p0, pC, p1, r) {
      const c = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(p0[0], p0[1], p0[2]),
        new THREE.Vector3(pC[0], pC[1], pC[2]),
        new THREE.Vector3(p1[0], p1[1], p1[2])
      );
      g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 14, r || 0.22, 6, false), matRib));
    }

    /* Transverse arches on bay edges + diagonal cross-ribs + longitudinal ridge rib */
    rib([-hx, springY, -hz], [-hx, apexY + 0.6, 0], [-hx, springY, hz], 0.24);
    rib([-hx, springY, -hz], [0, apexY + 0.8, 0], [hx, springY, hz], 0.20);
    rib([-hx, springY,  hz], [0, apexY + 0.8, 0], [hx, springY, -hz], 0.20);
    box(g, bayLen + 0.1, 0.28, 0.28, 0, apexY - 0.08, 0, matRib); // Ridge rib

    if (style === 'tierceron') {
      rib([-hx, springY, -hz], [-hx * 0.4, apexY + 0.4, 0], [0, apexY, 0], 0.15);
      rib([ hx, springY, -hz], [ hx * 0.4, apexY + 0.4, 0], [0, apexY, 0], 0.15);
      rib([-hx, springY,  hz], [-hx * 0.4, apexY + 0.4, 0], [0, apexY, 0], 0.15);
      rib([ hx, springY,  hz], [ hx * 0.4, apexY + 0.4, 0], [0, apexY, 0], 0.15);
    } else if (style === 'fan') {
      /* Flared Perpendicular fan-vault conoids springing from all 4 bay corners */
      const pts = [
        new THREE.Vector2(0.18, 0),
        new THREE.Vector2(0.55, rise * 0.35),
        new THREE.Vector2(hz * 0.45, rise * 0.72),
        new THREE.Vector2(hz * 0.96, rise)
      ];
      const fanGeo = new THREE.LatheGeometry(pts, 16, 0, Math.PI * 0.5);
      [[-hx, -hz, 0], [hx, -hz, Math.PI * 1.5], [hx, hz, Math.PI], [-hx, hz, Math.PI * 0.5]].forEach(function (c) {
        const fMesh = new THREE.Mesh(fanGeo, webMat);
        fMesh.position.set(c[0], springY, c[1]);
        fMesh.rotation.y = c[2];
        g.add(fMesh);
      });
    }

    /* Carved gilded central ceiling boss */
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.46, 0.32, 10), matBoss);
    boss.position.set(0, apexY - 0.18, 0);
    g.add(boss);
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     8. ARTICULATED MULTI-STAGE CATHEDRAL TOWER
     Set-back corner buttresses, stringcourses, recessed paired louvred belfries
     and crenellated/openwork parapet + corner spirelets.
     ------------------------------------------------------------------------ */
  function createArticulatedTower(opts) {
    const g = new THREE.Group();
    const w = opts.width || 14.0;
    const y0 = opts.baseY || 0;
    const h = opts.height || 44.0;
    const stages = opts.stages || 2;
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;
    const matLouvre = opts.matLouvre || new THREE.MeshStandardMaterial({ color: 0x262420, roughness: 0.92 });
    const matGold = opts.matGold || null;

    const stageH = h / stages;
    for (let s = 0; s < stages; s++) {
      const sw = w * (1.0 - s * (opts.taper || 0.08));
      const sy = y0 + s * stageH;
      box(g, sw, stageH, sw, 0, sy + stageH * 0.5, 0, matStone);
      /* Moulded stringcourse cornice at top of each stage */
      box(g, sw + 0.9, 0.72, sw + 0.9, 0, sy + stageH, 0, matTrim);

      /* Set-back / clasping corner buttresses on all 4 corners */
      const hw = sw * 0.5;
      [[-hw,-hw],[hw,-hw],[-hw,hw],[hw,hw]].forEach(function (c) {
        box(g, 1.55, stageH, 1.55, c[0], sy + stageH * 0.5, c[1], matTrim);
      });

      /* Recessed Paired Louvred Belfry Openings on all 4 faces */
      if (s >= stages - 2) {
        const bw = sw * 0.22, bh = Math.min(stageH * 0.58, 10.5);
        const by = sy + stageH * 0.52;
        const off = sw * 0.19;
        [-1, 1].forEach(function (face) {
          [-off, off].forEach(function (o) {
            /* Z-facing belfries */
            box(g, bw, bh, 0.32, o, by, face * (hw + 0.04), matLouvre);
            box(g, 0.16, bh, 0.42, o, by, face * (hw + 0.08), matTrim); // Central mullion
            box(g, bw + 0.42, 0.30, 0.46, o, by + bh * 0.5 + 0.12, face * (hw + 0.10), matTrim);
            /* X-facing belfries */
            box(g, 0.32, bh, bw, face * (hw + 0.04), by, o, matLouvre);
            box(g, 0.42, bh, 0.16, face * (hw + 0.08), by, o, matTrim);
            box(g, 0.46, 0.30, bw + 0.42, face * (hw + 0.10), by + bh * 0.5 + 0.12, o, matTrim);
          });
        });
      }
    }

    /* Crown parapet & corner turret spirelets */
    const topW = w * (1.0 - (stages - 1) * (opts.taper || 0.08));
    const topY = y0 + h;
    const thw = topW * 0.5;
    const pH = opts.parapetHeight || 2.1;
    const merlons = Math.max(4, Math.floor(topW / 2.2));
    const mStep = topW / merlons;
    for (let m = 0; m < merlons; m++) {
      const p = -thw + (m + 0.5) * mStep;
      box(g, mStep * 0.52, pH, 0.72, p, topY + pH * 0.5, -thw + 0.36, matTrim);
      box(g, mStep * 0.52, pH, 0.72, p, topY + pH * 0.5,  thw - 0.36, matTrim);
      box(g, 0.72, pH, mStep * 0.52, -thw + 0.36, topY + pH * 0.5, p, matTrim);
      box(g, 0.72, pH, mStep * 0.52,  thw - 0.36, topY + pH * 0.5, p, matTrim);
    }
    if (opts.cornerSpires && P.SCENE_HOST && P.SCENE_HOST.realism && P.SCENE_HOST.realism.addSpire) {
      const spH = opts.cornerSpireHeight || 5.4;
      [[-thw,-thw],[thw,-thw],[-thw,thw],[thw,thw]].forEach(function (c) {
        box(g, 1.4, pH + 1.4, 1.4, c[0], topY + (pH + 1.4) * 0.5, c[1], matTrim);
        P.SCENE_HOST.realism.addSpire(g, c[0], topY + pH + 1.4, c[1], 0.85, spH, matTrim, matGold);
      });
    }
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     9. WREN BAROQUE TWO-TIER CLASSICAL BAY WALL (St Paul's Benchmark)
     Rusticated plinth, paired Corinthian pilasters, recessed arched windows
     with triangular/segmental pediments, entablature cornice & balustrade!
     ------------------------------------------------------------------------ */
  function createClassicalBayWall(opts) {
    const g = new THREE.Group();
    const bays = opts.bays || 5;
    const bayLen = opts.bayLen || 10.4;
    const totalLen = bays * bayLen;
    const height = opts.height || 29.0;
    const depth = opts.depth || 1.65;
    const extSign = opts.extSign || 1;
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;
    const matGlass = opts.matGlass;

    const halfL = totalLen * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-halfL, 0); shape.lineTo(halfL, 0);
    shape.lineTo(halfL, height); shape.lineTo(-halfL, height); shape.closePath();

    const lowerY = 4.2, lowerH = 8.4, upperY = 16.6, upperH = 7.4;
    const winW = Math.min(3.8, bayLen * 0.38);

    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      shape.holes.push(makeArchHole(cx, lowerY, winW, lowerH, 'classical'));
      shape.holes.push(makeArchHole(cx, upperY, winW * 0.92, upperH, 'classical'));
    }

    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 10 });
    geo.translate(0, 0, -depth * 0.5);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    if (pos && uv) {
      const rx = (matStone && matStone.map && matStone.map.repeat) ? matStone.map.repeat.x : 4;
      const ry = (matStone && matStone.map && matStone.map.repeat) ? matStone.map.repeat.y : 4;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (13.5 * rx), pos.getY(i) / (13.5 * ry));
      uv.needsUpdate = true;
    }
    geo.userData = { _worldUVs: true };
    g.add(new THREE.Mesh(geo, matStone));

    /* Rusticated plinth, mid entablature, main projecting cornice & classical balustrade */
    box(g, totalLen + 0.3, 2.8, depth + 0.5, 0, 1.4, 0, matTrim);
    box(g, totalLen + 0.3, 1.15, depth + 0.72, 0, 14.6, extSign * 0.14, matTrim);
    box(g, totalLen + 0.3, 1.35, depth + 0.95, 0, height - 0.55, extSign * 0.22, matTrim);
    box(g, totalLen + 0.2, 0.38, 0.65, 0, height + 1.55, extSign * (depth * 0.5 - 0.18), matTrim); // Balustrade top rail

    const extZ = extSign * (depth * 0.5 + 0.34);
    for (let i = 0; i <= bays; i++) {
      const px = -halfL + i * bayLen;
      /* Paired Corinthian pilasters on both storeys */
      [-0.58, 0.58].forEach(function (dx) {
        const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 11.4, 8), matTrim);
        p1.position.set(px + dx, 8.5, extZ); g.add(p1);
        const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 11.8, 8), matTrim);
        p2.position.set(px + dx, 21.6, extZ); g.add(p2);
      });
      /* Balustrade pier dies */
      box(g, 1.25, 1.65, 0.68, px, height + 0.82, extSign * (depth * 0.5 - 0.18), matTrim);
    }

    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      /* Recessed glass panes, classical pediments & balustrade balusters */
      if (matGlass) {
        box(g, winW * 0.96, lowerH * 0.94, 0.18, cx, lowerY + lowerH * 0.47, 0, matGlass);
        box(g, winW * 0.88, upperH * 0.94, 0.18, cx, upperY + upperH * 0.47, 0, matGlass);
      }
      /* Triangular classical pediment hood over lower window */
      const pedW = winW + 0.9;
      const pedH = 1.1;
      const pShape = new THREE.Shape();
      pShape.moveTo(-pedW * 0.5, 0); pShape.lineTo(pedW * 0.5, 0); pShape.lineTo(0, pedH); pShape.closePath();
      const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.42, bevelEnabled: false });
      pGeo.translate(0, 0, -0.21);
      const ped = new THREE.Mesh(pGeo, matTrim);
      ped.position.set(cx, lowerY + lowerH + 0.25, extSign * (depth * 0.5 + 0.22));
      g.add(ped);
      /* Upper cornice cap & stone balusters */
      box(g, winW + 0.65, 0.35, 0.45, cx, upperY + upperH + 0.25, extSign * (depth * 0.5 + 0.20), matTrim);
      for (let b = -3; b <= 3; b++) {
        box(g, 0.16, 1.35, 0.18, cx + b * (bayLen * 0.105), height + 0.72, extSign * (depth * 0.5 - 0.18), matTrim);
      }
    }
    return markKit(g);
  }

  P.ARCH_KIT = {
    createPiercedBayWall: createPiercedBayWall,
    createGableEndWall: createGableEndWall,
    createSteppedButtress: createSteppedButtress,
    createFlyingButtress: createFlyingButtress,
    createCompoundPier: createCompoundPier,
    createArcadeWall: createArcadeWall,
    createVaultBay: createVaultBay,
    createArticulatedTower: createArticulatedTower,
    createClassicalBayWall: createClassicalBayWall
  };
})(window);
