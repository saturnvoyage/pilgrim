/* ==========================================================================
   ARCHITECTURAL KIT MODULE (Peregrinatio.ARCH_KIT) — v2 Tightened & Hardened
   Zero-NaN Point-Sampled ExtrudeGeometry & Structured Masonry Builders
   (Zero Cones, Zero Duplicate Vertices, 100% Three.js r128 & Ghost-Wall Safe):
   - createPiercedBayWall : True cut-out arched bays (pointed/tudor/round/classical)
                            with deep jambs, mullions, transoms, sills & parapets
   - createGableEndWall   : Sealed triangular stone gable walls w/ coping & finial
   - createSteppedButtress: Multi-stage tapering buttress w/ sloped weatherings
   - createFlyingButtress : Curved stone flyer arches + weighted outer pinnacles
   - createCompoundPier   : Moulded plinth, clustered shafts & multi-tier capital
   - createArcadeWall     : Pierced interior nave-to-aisle arcade + triforium
   - createVaultBay       : Curved stone vault webs, diagonal/ridge ribs & bosses
   - createArticulatedTower: Multi-stage tower w/ recessed ARCHED louvred belfries
   - createClassicalBayWall: Wren Baroque two-tier pilasters, pediments & balustrades
   - createCloisterWalk   : Pierced arched 4-sided monastic cloister garth & roofs
   - createRoseWindow     : Deep recessed stone-tracery Rose / Wheel Window
   - createRuinedWall     : Jagged weathered masonry wall w/ unglazed arch cutouts
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  function markKit(obj, extraFlag) {
    obj.traverse(function (c) {
      c.userData = c.userData || {};
      c.userData._archKit = true;
      if (extraFlag) c.userData[extraFlag] = true;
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

  /* Deduplicate consecutive 2D vertices strictly (prevents 0/0 NaN in Three.js r128 ExtrudeGeometry!) */
  function cleanLoop(rawPts, wantClockwise) {
    const pts = [];
    for (let i = 0; i < rawPts.length; i++) {
      const pt = rawPts[i];
      if (!isFinite(pt.x) || !isFinite(pt.y)) continue;
      if (!pts.length || Math.hypot(pt.x - pts[pts.length - 1].x, pt.y - pts[pts.length - 1].y) > 0.002) {
        pts.push(pt);
      }
    }
    while (pts.length > 2 && Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y) <= 0.002) {
      pts.pop();
    }
    /* Compute signed shoelace area (>0 = CCW, <0 = CW) */
    let area2 = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      area2 += (a.x * b.y - b.x * a.y);
    }
    const isCW = area2 < 0;
    if (wantClockwise !== isCW) pts.reverse();
    return pts;
  }

  /* Sample clean arch polygon vertices in CCW order (centered on cx, y0..y0+height) */
  function sampleArchPoints(cx, y0, width, height, archStyle) {
    const hw = Math.max(0.15, width * 0.5);
    const h = Math.max(0.4, height);
    const pts = [new THREE.Vector2(cx - hw, y0), new THREE.Vector2(cx + hw, y0)];

    if (archStyle === 'round' || archStyle === 'classical') {
      const r = Math.min(hw, h * 0.48);
      const springY = y0 + h - r;
      const segs = 12;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI;
        pts.push(new THREE.Vector2(cx + Math.cos(a) * hw, springY + Math.sin(a) * r));
      }
    } else if (archStyle === 'tudor') {
      const rise = Math.min(h * 0.28, hw * 0.58);
      const springY = y0 + h - rise;
      const segs = 6;
      /* Right shoulder quadratic curve */
      for (let i = 0; i <= segs; i++) {
        const t = i / segs, mt = 1 - t;
        const px = mt * mt * (cx + hw) + 2 * mt * t * (cx + hw * 0.86) + t * t * cx;
        const py = mt * mt * springY + 2 * mt * t * (y0 + h - rise * 0.16) + t * t * (y0 + h);
        pts.push(new THREE.Vector2(px, py));
      }
      /* Left shoulder quadratic curve */
      for (let i = 1; i <= segs; i++) {
        const t = i / segs, mt = 1 - t;
        const px = mt * mt * cx + 2 * mt * t * (cx - hw * 0.86) + t * t * (cx - hw);
        const py = mt * mt * (y0 + h) + 2 * mt * t * (y0 + h - rise * 0.16) + t * t * springY;
        pts.push(new THREE.Vector2(px, py));
      }
    } else {
      /* Pointed Gothic 2-centred arch */
      const rise = Math.min(h * 0.42, hw * 1.18);
      const springY = y0 + h - rise;
      const segs = 6;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs, mt = 1 - t;
        const px = mt * mt * (cx + hw) + 2 * mt * t * (cx + hw * 0.72) + t * t * cx;
        const py = mt * mt * springY + 2 * mt * t * (y0 + h - rise * 0.25) + t * t * (y0 + h);
        pts.push(new THREE.Vector2(px, py));
      }
      for (let i = 1; i <= segs; i++) {
        const t = i / segs, mt = 1 - t;
        const px = mt * mt * cx + 2 * mt * t * (cx - hw * 0.72) + t * t * (cx - hw);
        const py = mt * mt * (y0 + h) + 2 * mt * t * (y0 + h - rise * 0.25) + t * t * springY;
        pts.push(new THREE.Vector2(px, py));
      }
    }
    return pts;
  }

  /* Clockwise hole path for outer CCW wall shapes — 100% deduplicated & r128-safe */
  function makeArchHole(cx, y0, width, height, archStyle) {
    const pts = cleanLoop(sampleArchPoints(cx, y0, width, height, archStyle), true);
    return new THREE.Path(pts);
  }

  /* Counter-clockwise solid arch shape (for stained-glass panes & recessed backings) */
  function makeArchShape(cx, y0, width, height, archStyle) {
    const pts = cleanLoop(sampleArchPoints(cx, y0, width, height, archStyle), false);
    return new THREE.Shape(pts);
  }

  function applyExtrudeWallUVs(geo, matWall, useZForU) {
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    if (!pos || !uv) return;
    const rx = (matWall && matWall.map && matWall.map.repeat) ? matWall.map.repeat.x : 3;
    const ry = (matWall && matWall.map && matWall.map.repeat) ? matWall.map.repeat.y : 3;
    for (let i = 0; i < pos.count; i++) {
      const uVal = useZForU ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, uVal / (13.5 * rx), pos.getY(i) / (13.5 * ry));
    }
    uv.needsUpdate = true;
    geo.userData = geo.userData || {};
    geo.userData._worldUVs = true;
  }

  /* ------------------------------------------------------------------------
     1. TRUE PIERCED BAY WALL (ExtrudeGeometry with Clean Arched Cutouts!)
     ------------------------------------------------------------------------ */
  function createPiercedBayWall(opts) {
    const g = new THREE.Group();
    const bays = Math.max(1, opts.bays || 6);
    const bayLen = opts.bayLen || 6.5;
    const totalLen = bays * bayLen;
    const height = opts.height || 12.0;
    const depth = opts.depth || 1.3;
    const archStyle = opts.archStyle || 'pointed';
    const sillY = Math.max(0.18, (typeof opts.sillY === 'number') ? opts.sillY : Math.max(1.8, height * 0.22));
    const winW = Math.max(0.6, Math.min(bayLen * 0.66, opts.winW || bayLen * 0.52));
    const winH = Math.max(0.8, Math.min(height - sillY - 0.55, opts.winH || height * 0.56));
    const mullions = (typeof opts.mullions === 'number') ? opts.mullions : (winW >= 3.0 ? 3 : (winW >= 1.8 ? 1 : 0));
    const transoms = (typeof opts.transoms === 'number') ? opts.transoms : (winH >= 7.5 ? 1 : 0);
    const matWall = opts.matWall;
    const matTrim = opts.matTrim || matWall;
    const matGlass = opts.matGlass;
    const extSign = opts.extSign || 1;

    const halfL = totalLen * 0.5;
    const shape = new THREE.Shape(cleanLoop([
      new THREE.Vector2(-halfL, 0),
      new THREE.Vector2(halfL, 0),
      new THREE.Vector2(halfL, height),
      new THREE.Vector2(-halfL, height)
    ], false));

    const bayCenters = [];
    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      bayCenters.push(cx);
      shape.holes.push(makeArchHole(cx, sillY, winW, winH, archStyle));
    }

    const wallGeo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
    wallGeo.translate(0, 0, -depth * 0.5);
    applyExtrudeWallUVs(wallGeo, matWall, false);
    g.add(new THREE.Mesh(wallGeo, matWall));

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
        box(g, totalLen, pH, 0.52, 0, height + pH * 0.5, extSign * (depth * 0.5 - 0.26), matTrim);
        box(g, totalLen + 0.16, 0.22, 0.68, 0, height + pH + 0.10, extSign * (depth * 0.5 - 0.26), matTrim);
      }
    }

    const glassDepth = Math.min(0.18, depth * 0.16);
    const hw = winW * 0.49;
    let sharedGlassGeo = null;
    if (matGlass) {
      const gShape = makeArchShape(0, 0, winW * 0.98, winH * 0.99, archStyle);
      sharedGlassGeo = new THREE.ExtrudeGeometry(gShape, { depth: glassDepth, bevelEnabled: false });
      sharedGlassGeo.translate(0, 0, -glassDepth * 0.5);
      const gp = sharedGlassGeo.attributes.position, guv = sharedGlassGeo.attributes.uv;
      for (let k = 0; k < gp.count; k++) {
        guv.setXY(k, (gp.getX(k) + hw) / (hw * 2), gp.getY(k) / Math.max(0.1, winH));
      }
      guv.needsUpdate = true;
    }

    for (let i = 0; i < bayCenters.length; i++) {
      const cx = bayCenters[i];
      if (sharedGlassGeo && matGlass) {
        const gMesh = new THREE.Mesh(sharedGlassGeo, matGlass);
        gMesh.position.set(cx, sillY, 0);
        gMesh.castShadow = false;
        g.add(gMesh);
      }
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
      if ((archStyle === 'pointed' || archStyle === 'tudor') && winW >= 2.6 && winH >= 4.2) {
        const ocR = Math.min(winW * 0.19, winH * 0.11);
        const oculus = new THREE.Mesh(new THREE.TorusGeometry(ocR, 0.08, 6, 14), matTrim);
        oculus.position.set(cx, sillY + winH - ocR * 1.45, extSign * depth * 0.16);
        g.add(oculus);
      }
      box(g, winW + 0.52, 0.28, depth + 0.46, cx, sillY - 0.12, extSign * 0.08, matTrim);
      box(g, winW + 0.44, 0.22, 0.34, cx, sillY + winH + 0.16, extSign * (depth * 0.5 + 0.14), matTrim);
    }

    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     2. SEALED STONE GABLE END-WALL (Tagged _customGable to prevent double coping!)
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

    const shape = new THREE.Shape(cleanLoop([
      new THREE.Vector2(-hw, 0),
      new THREE.Vector2(hw, 0),
      new THREE.Vector2(0, h)
    ], false));

    const geo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false });
    geo.translate(0, 0, -t * 0.5);
    geo.rotateY(Math.PI / 2);
    applyExtrudeWallUVs(geo, matStone, true);
    g.add(new THREE.Mesh(geo, matStone));

    const slopeLen = Math.hypot(hw, h) + 0.35;
    const slopeAng = Math.atan2(h, hw);
    [-1, 1].forEach(function (side) {
      const cop = new THREE.Mesh(new THREE.BoxGeometry(t + 0.38, 0.42, slopeLen), matTrim);
      cop.position.set(0, h * 0.5 + 0.14, side * hw * 0.5);
      cop.rotation.x = side * slopeAng;
      g.add(cop);
      box(g, t + 0.46, 0.72, 0.85, 0, 0.36, side * (hw + 0.18), matTrim);
    });

    if (matGlass && h >= 3.2) {
      const oR = Math.min(1.15, h * 0.22);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(oR, 0.14, 8, 16), matTrim);
      ring.rotation.y = Math.PI / 2; ring.position.set(0, h * 0.42, 0); g.add(ring);
      const pane = new THREE.Mesh(new THREE.CylinderGeometry(oR * 0.9, oR * 0.9, t + 0.18, 16), matGlass);
      pane.rotation.z = Math.PI / 2; pane.position.set(0, h * 0.42, 0); g.add(pane);
    }
    if (opts.finial !== false) {
      box(g, 0.26, 2.2, 0.26, 0, h + 1.1, 0, matTrim);
      box(g, 0.26, 0.26, 1.25, 0, h + 1.55, 0, matTrim);
    }
    return markKit(g, '_customGable');
  }

  /* ------------------------------------------------------------------------
     3. MULTI-STAGE STEPPED WEATHERED BUTTRESS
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
      const cap = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.22, 0.26, d + 0.22), matTrim);
      cap.position.set(0, y0 + stageH + 0.08, d * 0.5);
      cap.rotation.x = 0.22;
      g.add(cap);
    }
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
     4. FLYING BUTTRESS ASSEMBLY (Single or Double-Tier Flyer Arches)
     ------------------------------------------------------------------------ */
  function createFlyingButtress(opts) {
    const g = new THREE.Group();
    const innerZ = opts.innerZ || 6.4;
    const outerZ = opts.outerZ || 12.8;
    const side = opts.side || 1;
    const pierH = opts.pierHeight || 16.5;
    const flyerY = opts.flyerY || 17.5;
    const tiers = opts.tiers || 1;
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;

    const zIn = side * innerZ;
    const zOut = side * outerZ;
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
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.42, 8, false), matTrim));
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

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.38, r * 1.48, 0.85, 8), matTrim);
    plinth.position.y = 0.425; g.add(plinth);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.32, 0.42, 12), matTrim);
    base.position.y = 1.04; g.add(base);

    const coreH = Math.max(1.0, h - 2.15);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.96, coreH, 16), matCore);
    core.position.y = 1.25 + coreH * 0.5; g.add(core);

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

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.34, r * 0.94, 0.65, 12), matTrim);
    cap.position.y = h - 0.58; g.add(cap);
    box(g, r * 2.65, 0.28, r * 2.65, 0, h - 0.14, 0, matTrim);
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     6. PIERCED INTERIOR ARCADE + TRIFORIUM GALLERY WALL
     ------------------------------------------------------------------------ */
  function createArcadeWall(opts) {
    const g = new THREE.Group();
    const bays = Math.max(1, opts.bays || 6);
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
    const shape = new THREE.Shape(cleanLoop([
      new THREE.Vector2(-halfL, 0),
      new THREE.Vector2(halfL, 0),
      new THREE.Vector2(halfL, totalH),
      new THREE.Vector2(-halfL, totalH)
    ], false));

    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      shape.holes.push(makeArchHole(cx, 0.12, bayLen * 0.72, arcadeH - 1.2, archStyle));
      if (triforiumH >= 2.8) {
        const subW = bayLen * 0.26;
        const subH = triforiumH * 0.58;
        const y0 = arcadeH + triforiumH * 0.18;
        shape.holes.push(makeArchHole(cx - bayLen * 0.18, y0, subW, subH, archStyle));
        shape.holes.push(makeArchHole(cx + bayLen * 0.18, y0, subW, subH, archStyle));
      }
    }

    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
    geo.translate(0, 0, -depth * 0.5);
    applyExtrudeWallUVs(geo, matWall, false);
    g.add(new THREE.Mesh(geo, matWall));

    box(g, totalLen + 0.1, 0.36, depth + 0.36, 0, arcadeH, 0, matTrim);
    box(g, totalLen + 0.1, 0.36, depth + 0.36, 0, totalH, 0, matTrim);
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     7. 3D STONE VAULTED CEILING BAY (Curved Webbing + Ribs + Boss)
     ------------------------------------------------------------------------ */
  function createVaultBay(opts) {
    const g = new THREE.Group();
    const bayLen = opts.bayLen || 7.6;
    const spanZ = opts.spanZ || 12.4;
    const springY = opts.springY || 12.0;
    const apexY = opts.apexY || 22.0;
    const style = opts.style || 'quadripartite';
    const matWeb = opts.matWeb;
    const matRib = opts.matRib || matWeb;
    const matBoss = opts.matBoss || matRib;

    const hx = bayLen * 0.5, hz = spanZ * 0.5;
    const rise = Math.max(1.0, apexY - springY);

    const webMat = matWeb.clone ? matWeb.clone() : matWeb;
    webMat.side = THREE.DoubleSide;
    const webGeo = new THREE.PlaneGeometry(bayLen, spanZ, 2, 12);
    webGeo.rotateX(Math.PI / 2);
    const wp = webGeo.attributes.position;
    for (let i = 0; i < wp.count; i++) {
      const pz = wp.getZ(i);
      const u = Math.min(1, Math.abs(pz) / hz);
      wp.setY(i, springY + rise * Math.pow(Math.max(0, 1.0 - u * u), 0.62));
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

    rib([-hx, springY, -hz], [-hx, apexY + 0.6, 0], [-hx, springY, hz], 0.24);
    rib([-hx, springY, -hz], [0, apexY + 0.8, 0], [hx, springY, hz], 0.20);
    rib([-hx, springY,  hz], [0, apexY + 0.8, 0], [hx, springY, -hz], 0.20);
    box(g, bayLen + 0.1, 0.28, 0.28, 0, apexY - 0.08, 0, matRib);

    if (style === 'tierceron') {
      rib([-hx, springY, -hz], [-hx * 0.4, apexY + 0.4, 0], [0, apexY, 0], 0.15);
      rib([ hx, springY, -hz], [ hx * 0.4, apexY + 0.4, 0], [0, apexY, 0], 0.15);
      rib([-hx, springY,  hz], [-hx * 0.4, apexY + 0.4, 0], [0, apexY, 0], 0.15);
      rib([ hx, springY,  hz], [ hx * 0.4, apexY + 0.4, 0], [0, apexY, 0], 0.15);
    } else if (style === 'fan') {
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

    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.46, 0.32, 10), matBoss);
    boss.position.set(0, apexY - 0.18, 0);
    g.add(boss);
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     8. ARTICULATED MULTI-STAGE TOWER WITH RECESSED ARCHED LOUVRED BELFRIES
     ------------------------------------------------------------------------ */
  function createArticulatedTower(opts) {
    const g = new THREE.Group();
    const w = opts.width || 14.0;
    const y0 = opts.baseY || 0;
    const h = opts.height || 44.0;
    const stages = opts.stages || 2;
    const archStyle = opts.archStyle || 'pointed';
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;
    const matLouvre = opts.matLouvre || new THREE.MeshStandardMaterial({ color: 0x22201d, roughness: 0.94 });
    const matGold = opts.matGold || null;

    const stageH = h / stages;
    for (let s = 0; s < stages; s++) {
      const sw = w * (1.0 - s * (opts.taper || 0.08));
      const sy = y0 + s * stageH;
      const hw = sw * 0.5;
      const isBelfry = (s >= stages - 2) && stageH >= 6.0;

      if (isBelfry) {
        /* True pierced 4-face belfry shell with dark inner chamber + angled stone louvre slats! */
        const bw = sw * 0.24, bh = Math.min(stageH * 0.62, 11.0);
        const sill = Math.max(1.2, (stageH - bh) * 0.42);
        const off = sw * 0.20;
        const faceShape = new THREE.Shape(cleanLoop([
          new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0),
          new THREE.Vector2(hw, stageH), new THREE.Vector2(-hw, stageH)
        ], false));
        faceShape.holes.push(makeArchHole(-off, sill, bw, bh, archStyle));
        faceShape.holes.push(makeArchHole( off, sill, bw, bh, archStyle));
        const faceThick = Math.min(1.4, sw * 0.14);
        const faceGeo = new THREE.ExtrudeGeometry(faceShape, { depth: faceThick, bevelEnabled: false });
        faceGeo.translate(0, 0, -faceThick * 0.5);
        applyExtrudeWallUVs(faceGeo, matStone, false);

        /* Inner recessed dark belfry chamber */
        box(g, sw - faceThick * 1.4, stageH - 0.4, sw - faceThick * 1.4, 0, sy + stageH * 0.5, 0, matLouvre);

        [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach(function (rotY) {
          const faceGrp = new THREE.Group();
          faceGrp.position.set(0, sy, 0);
          faceGrp.rotation.y = rotY;
          const fm = new THREE.Mesh(faceGeo, matStone);
          fm.position.z = hw - faceThick * 0.5;
          faceGrp.add(fm);

          /* Recessed central stone mullions + angled horizontal stone louvre slats + sills */
          [-off, off].forEach(function (ox) {
            box(faceGrp, 0.16, bh * 0.88, faceThick * 0.45, ox, sill + bh * 0.44, hw - faceThick * 0.5, matTrim);
            box(faceGrp, bw + 0.42, 0.26, faceThick + 0.28, ox, sill - 0.10, hw - faceThick * 0.46, matTrim);
            const slatCount = Math.max(4, Math.floor(bh / 1.15));
            for (let sl = 0; sl < slatCount; sl++) {
              const slat = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.94, 0.12, 0.42), matTrim);
              slat.position.set(ox, sill + 0.55 + sl * ((bh * 0.72) / slatCount), hw - faceThick * 0.55);
              slat.rotation.x = 0.48;
              faceGrp.add(slat);
            }
          });
          g.add(faceGrp);
        });
      } else {
        box(g, sw, stageH, sw, 0, sy + stageH * 0.5, 0, matStone);
      }

      /* Moulded stringcourse cornice & stepped corner buttresses */
      box(g, sw + 0.95, 0.72, sw + 0.95, 0, sy + stageH, 0, matTrim);
      [[-hw,-hw],[hw,-hw],[-hw,hw],[hw,hw]].forEach(function (c) {
        box(g, 1.55, stageH, 1.55, c[0], sy + stageH * 0.5, c[1], matTrim);
      });
    }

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
     ------------------------------------------------------------------------ */
  function createClassicalBayWall(opts) {
    const g = new THREE.Group();
    const bays = Math.max(1, opts.bays || 5);
    const bayLen = opts.bayLen || 10.4;
    const totalLen = bays * bayLen;
    const height = opts.height || 29.0;
    const depth = opts.depth || 1.65;
    const extSign = opts.extSign || 1;
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;
    const matGlass = opts.matGlass;

    const halfL = totalLen * 0.5;
    const shape = new THREE.Shape(cleanLoop([
      new THREE.Vector2(-halfL, 0), new THREE.Vector2(halfL, 0),
      new THREE.Vector2(halfL, height), new THREE.Vector2(-halfL, height)
    ], false));

    const lowerY = 4.2, lowerH = 8.4, upperY = 16.6, upperH = 7.4;
    const winW = Math.min(3.8, bayLen * 0.38);
    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      shape.holes.push(makeArchHole(cx, lowerY, winW, lowerH, 'classical'));
      shape.holes.push(makeArchHole(cx, upperY, winW * 0.92, upperH, 'classical'));
    }

    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
    geo.translate(0, 0, -depth * 0.5);
    applyExtrudeWallUVs(geo, matStone, false);
    g.add(new THREE.Mesh(geo, matStone));

    box(g, totalLen + 0.3, 2.8, depth + 0.5, 0, 1.4, 0, matTrim);
    box(g, totalLen + 0.3, 1.15, depth + 0.72, 0, 14.6, extSign * 0.14, matTrim);
    box(g, totalLen + 0.3, 1.35, depth + 0.95, 0, height - 0.55, extSign * 0.22, matTrim);
    box(g, totalLen + 0.2, 0.38, 0.65, 0, height + 1.55, extSign * (depth * 0.5 - 0.18), matTrim);

    const extZ = extSign * (depth * 0.5 + 0.34);
    for (let i = 0; i <= bays; i++) {
      const px = -halfL + i * bayLen;
      [-0.58, 0.58].forEach(function (dx) {
        const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 11.4, 8), matTrim);
        p1.position.set(px + dx, 8.5, extZ); g.add(p1);
        const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 11.8, 8), matTrim);
        p2.position.set(px + dx, 21.6, extZ); g.add(p2);
      });
      box(g, 1.25, 1.65, 0.68, px, height + 0.82, extSign * (depth * 0.5 - 0.18), matTrim);
    }

    const pedW = winW + 0.9, pedH = 1.1;
    const pGeo = new THREE.ExtrudeGeometry(new THREE.Shape(cleanLoop([
      new THREE.Vector2(-pedW * 0.5, 0), new THREE.Vector2(pedW * 0.5, 0), new THREE.Vector2(0, pedH)
    ], false)), { depth: 0.42, bevelEnabled: false });
    pGeo.translate(0, 0, -0.21);

    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      if (matGlass) {
        box(g, winW * 0.96, lowerH * 0.94, 0.18, cx, lowerY + lowerH * 0.47, 0, matGlass);
        box(g, winW * 0.88, upperH * 0.94, 0.18, cx, upperY + upperH * 0.47, 0, matGlass);
      }
      const ped = new THREE.Mesh(pGeo, matTrim);
      ped.position.set(cx, lowerY + lowerH + 0.25, extSign * (depth * 0.5 + 0.22));
      g.add(ped);
      box(g, winW + 0.65, 0.35, 0.45, cx, upperY + upperH + 0.25, extSign * (depth * 0.5 + 0.20), matTrim);
      for (let b = -3; b <= 3; b++) {
        box(g, 0.16, 1.35, 0.18, cx + b * (bayLen * 0.105), height + 0.72, extSign * (depth * 0.5 - 0.18), matTrim);
      }
    }
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     10. PIERCED ARCHED MONASTIC CLOISTER GARTH (Replaces Solid Box Walks!)
     ------------------------------------------------------------------------ */
  function createCloisterWalk(opts) {
    const g = new THREE.Group();
    const size = opts.size || 44.0;
    const walkW = opts.walkWidth || 4.2;
    const h = opts.height || 4.8;
    const baysPerSide = opts.bays || Math.max(6, Math.round((size - walkW * 2) / 3.8));
    const archStyle = opts.archStyle || 'pointed';
    const matStone = opts.matStone;
    const matTrim = opts.matTrim || matStone;
    const matRoof = opts.matRoof;
    const matGrass = opts.matGrass || null;

    const half = size * 0.5;
    const innerSpan = size - walkW * 2;
    const innerHalf = innerSpan * 0.5;

    if (matGrass) {
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(innerSpan, innerSpan), matGrass);
      lawn.rotation.x = -Math.PI / 2; lawn.position.y = 0.34; lawn.receiveShadow = true;
      g.add(lawn);
    }

    /* Four open arched garth arcade walls facing inward + solid outer precinct walls + lead roofs */
    const bayLen = innerSpan / baysPerSide;
    [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach(function (rotY) {
      const sideG = new THREE.Group();
      sideG.rotation.y = rotY;
      const garthArc = createPiercedBayWall({
        bays: baysPerSide, bayLen: bayLen, height: h, depth: 0.75,
        archStyle: archStyle, sillY: 0.95, winW: bayLen * 0.68, winH: h - 1.75,
        mullions: 1, transoms: 0, plinth: true, parapet: 'solid', parapetHeight: 0.45, extSign: -1,
        matWall: matStone, matTrim: matTrim, matGlass: null
      });
      garthArc.position.set(0, 0, innerHalf + 0.38);
      sideG.add(garthArc);

      /* Outer cloister wall & flat lead walk roof */
      box(sideG, size, h, 0.85, 0, h * 0.5, half - 0.42, matStone);
      box(sideG, size + 0.3, 0.55, walkW + 0.3, 0, h + 0.25, half - walkW * 0.5, matRoof);
      g.add(sideG);
    });
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     11. DEEP-SET STONE TRACERY ROSE / WHEEL WINDOW (12 Radial Petals)
     Faces along local +Z (rotate Y = Math.PI/2 for East/West walls).
     ------------------------------------------------------------------------ */
  function createRoseWindow(opts) {
    const g = new THREE.Group();
    const r = opts.radius || 4.5;
    const spokes = opts.spokes || 12;
    const matTrim = opts.matTrim;
    const matGlass = opts.matGlass;

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.095, 10, 28), matTrim);
    g.add(outerRing);
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(r * 0.52, r * 0.042, 8, 24), matTrim);
    midRing.position.z = 0.08; g.add(midRing);
    const hubRing = new THREE.Mesh(new THREE.TorusGeometry(r * 0.20, r * 0.048, 8, 16), matTrim);
    hubRing.position.z = 0.12; g.add(hubRing);

    /* Double-sided recessed glass disc */
    const gMat = matGlass.clone ? matGlass.clone() : matGlass;
    gMat.side = THREE.DoubleSide;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 28), gMat);
    disc.castShadow = false;
    g.add(disc);

    for (let i = 0; i < spokes; i++) {
      const a = (i * Math.PI * 2) / spokes;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(r * 0.92, r * 0.055, r * 0.12), matTrim);
      spoke.position.set(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, 0.06);
      spoke.rotation.z = a;
      g.add(spoke);
    }
    return markKit(g);
  }

  /* ------------------------------------------------------------------------
     12. RUINED MASONRY WALL (Jagged Weathered Crest + Unglazed Arch Cutouts)
     ------------------------------------------------------------------------ */
  function createRuinedWall(opts) {
    const g = new THREE.Group();
    const bays = Math.max(1, opts.bays || 5);
    const bayLen = opts.bayLen || 6.0;
    const totalLen = bays * bayLen;
    const baseH = opts.height || 12.0;
    const depth = opts.depth || 1.3;
    const archStyle = opts.archStyle || 'pointed';
    const matWall = opts.matWall;
    const matTrim = opts.matTrim || matWall;

    const halfL = totalLen * 0.5;
    const pts = [new THREE.Vector2(-halfL, 0), new THREE.Vector2(halfL, 0)];
    const crestSteps = bays * 4;
    for (let i = crestSteps; i >= 0; i--) {
      const x = -halfL + (i / crestSteps) * totalLen;
      const jag = Math.sin(i * 1.9 + 0.5) * 1.15 + Math.cos(i * 3.1) * 0.65;
      pts.push(new THREE.Vector2(x, Math.max(baseH * 0.55, baseH + jag)));
    }
    const shape = new THREE.Shape(cleanLoop(pts, false));
    for (let i = 0; i < bays; i++) {
      const cx = -halfL + (i + 0.5) * bayLen;
      shape.holes.push(makeArchHole(cx, 1.8, bayLen * 0.56, baseH * 0.46, archStyle));
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
    geo.translate(0, 0, -depth * 0.5);
    applyExtrudeWallUVs(geo, matWall, false);
    g.add(new THREE.Mesh(geo, matWall));
    box(g, totalLen + 0.2, 0.9, depth + 0.3, 0, 0.45, 0, matTrim);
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
    createClassicalBayWall: createClassicalBayWall,
    createCloisterWalk: createCloisterWalk,
    createRoseWindow: createRoseWindow,
    createRuinedWall: createRuinedWall
  };
})(window);
