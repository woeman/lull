// Sculpted core four-cylinder inline DOHC petrol engine geometry.
// Built with smooth turned profiles, bevelled extrusions, curved runners and
// real helical valve springs (no raw cubes or blocky low-detail meshes).
import * as THREE from '../../../../vendor/three/three.module.min.js';

export const SPEC = {
  CYL_X: [1.68, 0.56, -0.56, -1.68],      // Cylinders 1, 2, 3, 4 (+X = front, -X = rear)
  MAIN_X: [2.24, 1.12, 0.0, -1.12, -2.24], // 5 main bearing journals
  FIRE_OFFSETS: [0, 540, 180, 360],        // Firing order 1-3-4-2 (degrees in 720-deg cycle)
  R_BORE: 0.44,
  R_LINER: 0.505,
  Y_CRANK: -0.85,
  R_CRANK: 0.40,
  L_ROD: 1.38,
  H_CROWN: 0.34,
  H_SKIRT: 0.28,
  Y_LINER_BOT: -0.18,
  Y_DECK: 1.36,
  Y_ROOF: 1.66,
  Y_HEAD_TOP: 2.12,
  VALVE_TILT: (22 * Math.PI) / 180,
  VALVE_LIFT: 0.16,
  Y_CAM: 2.427,
  Z_CAM_IN: -0.575,
  Z_CAM_EX: 0.575,
  TIMING_X: 2.52,
  R_CRANK_SPR: 0.24,
  R_CAM_SPR: 0.48,                         // Exact 2:1 diameter ratio with crank sprocket
  FLYWHEEL_X: -2.62,
  R_FLYWHEEL: 1.06,
  FLOOR_Y: -1.96
};

export function tagPart(obj, partId) {
  obj.userData.partId = partId;
  obj.traverse(child => {
    if (child.isMesh) {
      child.userData.partId = partId;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return obj;
}

export function roundedRectShape(w, h, r) {
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

// Extruded involute-style toothed gear centered on its own Z axis (rotateY(-PI/2) puts axis on X).
export function makeGearGeometry(teeth, outerR, rootR, depth, holeR = 0, spokes = 0, bevel = 0.012) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.30;
    const a3 = a0 + step * 0.54;
    const a4 = a0 + step * 0.66;
    const p0x = Math.cos(a0) * rootR, p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  if (holeR > 0.005) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  if (spokes > 0) {
    const rIn = Math.max(holeR + 0.075, rootR * 0.34);
    const rOut = rootR * 0.78;
    const sStep = (Math.PI * 2) / spokes;
    const pad = 0.14;
    for (let i = 0; i < spokes; i++) {
      const a0 = i * sStep + pad;
      const a1 = (i + 1) * sStep - pad;
      if (a1 <= a0) continue;
      const h = new THREE.Path();
      h.absarc(0, 0, rOut, a0, a1, false);
      h.absarc(0, 0, rIn, a1, a0, true);
      h.closePath();
      shape.holes.push(h);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.75,
    bevelSegments: 2,
    curveSegments: 16
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

// Thick curved annular cylinder wall arc along the Y axis (real wall thickness, never paper-thin).
function makeThickArcTube(rIn, rOut, startAng, endAng, height, segs = 40) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, rOut, startAng, endAng, false);
  shape.absarc(0, 0, rIn, endAng, startAng, true);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: segs
  });
  // Shape XY extruded along +Z -> rotateX(-PI/2) puts cylinder axis along +Y,
  // with +shapeX -> +X and +shapeY -> -Z (so angle -PI/2 points toward +Z).
  geo.rotateX(-Math.PI / 2);
  return geo;
}

class HelixCurve extends THREE.Curve {
  constructor(radius, turns, height) {
    super();
    this.radius = radius;
    this.turns = turns;
    this.height = height;
  }
  getPoint(t) {
    const a = t * Math.PI * 2 * this.turns;
    return new THREE.Vector3(
      Math.cos(a) * this.radius,
      t * this.height,
      Math.sin(a) * this.radius
    );
  }
}

export function makeHexBolt(radius, headH, mat, washerMat) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.03, headH, 6), mat);
  head.position.y = headH * 0.5;
  g.add(head);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius * 0.96, headH * 0.25, 12), mat);
  cap.position.y = headH + headH * 0.1;
  g.add(cap);
  if (washerMat) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.32, radius * 1.35, headH * 0.28, 16), washerMat);
    w.position.y = headH * 0.14;
    g.add(w);
  }
  return g;
}

// ============================================================================
// 1. CRANKSHAFT (0 - 180 - 180 - 0 flat-plane inline-4 with teardrop webs)
// ============================================================================
function buildCrankshaft(mats) {
  const group = new THREE.Group();
  group.position.set(0, SPEC.Y_CRANK, 0);

  const forged = mats.forPart('crankshaft', 'forgedSteel');
  const polished = mats.forPart('crankshaft', 'polishedSteel');
  const brass = mats.forPart('crankshaft', 'brass');

  // 5 main bearing journals
  const mainGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.34, 28);
  mainGeo.rotateZ(Math.PI / 2);
  const filletGeo = new THREE.TorusGeometry(0.185, 0.022, 10, 24);
  filletGeo.rotateY(Math.PI / 2);

  for (const x of SPEC.MAIN_X) {
    const j = new THREE.Mesh(mainGeo, polished);
    j.position.x = x;
    group.add(j);
    const f1 = new THREE.Mesh(filletGeo, forged);
    f1.position.x = x - 0.16;
    const f2 = new THREE.Mesh(filletGeo, forged);
    f2.position.x = x + 0.16;
    group.add(f1, f2);
  }

  // Front timing snout & rear flywheel flange
  const frontSnout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.15, 0.72, 24).rotateZ(Math.PI / 2),
    polished
  );
  frontSnout.position.x = 2.58;
  group.add(frontSnout);

  const rearSnout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.165, 0.44, 24).rotateZ(Math.PI / 2),
    polished
  );
  rearSnout.position.x = -2.44;
  group.add(rearSnout);

  // Sculpted teardrop counterweight crank web shape (pin toward +Y, wide counterweight toward -Y)
  const webShape = new THREE.Shape();
  webShape.absarc(0, SPEC.R_CRANK, 0.185, 0, Math.PI, false);
  webShape.bezierCurveTo(-0.22, 0.15, -0.44, -0.05, -0.47, -0.26);
  webShape.absarc(0, -0.06, 0.50, Math.PI + 0.42, -0.42, false);
  webShape.bezierCurveTo(0.44, -0.05, 0.22, 0.15, 0.185, SPEC.R_CRANK);
  webShape.closePath();

  const webGeo = new THREE.ExtrudeGeometry(webShape, {
    depth: 0.145,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 24
  });
  webGeo.translate(0, 0, -0.0725);
  webGeo.rotateY(-Math.PI / 2);

  const pinGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.46, 26);
  pinGeo.rotateZ(Math.PI / 2);
  const oilHoleGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.30, 10);

  // Throws: Cyl 1 (0 deg -> +Y), Cyl 2 (180 deg -> -Y), Cyl 3 (180 deg -> -Y), Cyl 4 (0 deg -> +Y)
  const throwSign = [1, -1, -1, 1];
  SPEC.CYL_X.forEach((cx, i) => {
    const s = throwSign[i];
    const pin = new THREE.Mesh(pinGeo, polished);
    pin.position.set(cx, s * SPEC.R_CRANK, 0);
    group.add(pin);

    // Subtle brass oil gallery plug on each pin
    const oil = new THREE.Mesh(oilHoleGeo, brass);
    oil.position.set(cx, s * SPEC.R_CRANK, 0);
    group.add(oil);

    for (const dx of [-0.30, 0.30]) {
      const web = new THREE.Mesh(webGeo, forged);
      web.position.x = cx + dx;
      if (s < 0) web.rotation.x = Math.PI;
      group.add(web);
    }
  });

  return tagPart(group, 'crankshaft');
}

// ============================================================================
// 2. FLYWHEEL (Turned heavy disc + 64-tooth steel starter ring gear + brass pins)
// ============================================================================
function buildFlywheel(mats) {
  const group = new THREE.Group();
  group.position.set(SPEC.FLYWHEEL_X, SPEC.Y_CRANK, 0);

  const iron = mats.forPart('flywheel', 'darkCastIron');
  const steel = mats.forPart('flywheel', 'forgedSteel');
  const machined = mats.forPart('flywheel', 'machinedAluminium');
  const brass = mats.forPart('flywheel', 'brass');

  // Turned lathe profile rotated around X axis
  const pts = [
    new THREE.Vector2(0.14, -0.11),
    new THREE.Vector2(0.36, -0.11),
    new THREE.Vector2(0.38, -0.07),
    new THREE.Vector2(0.76, -0.07),
    new THREE.Vector2(0.78, -0.12),
    new THREE.Vector2(0.98, -0.12),
    new THREE.Vector2(1.01, -0.09),
    new THREE.Vector2(1.01, 0.09),
    new THREE.Vector2(0.97, 0.12),
    new THREE.Vector2(0.84, 0.12),
    new THREE.Vector2(0.82, 0.07),
    new THREE.Vector2(0.42, 0.07),
    new THREE.Vector2(0.38, 0.12),
    new THREE.Vector2(0.14, 0.12)
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 48);
  bodyGeo.rotateZ(-Math.PI / 2);
  group.add(new THREE.Mesh(bodyGeo, iron));

  // Brushed clutch friction track ring on rear face
  const faceRing = new THREE.Mesh(
    new THREE.RingGeometry(0.44, 0.88, 48).rotateY(-Math.PI / 2),
    machined
  );
  faceRing.position.x = -0.072;
  group.add(faceRing);

  // 64-tooth starter ring gear around outer rim
  const ringGearGeo = makeGearGeometry(64, SPEC.R_FLYWHEEL, 0.99, 0.11, 0.94, 0, 0.01);
  ringGearGeo.rotateY(-Math.PI / 2);
  const ringGear = new THREE.Mesh(ringGearGeo, steel);
  ringGear.position.x = 0.04;
  group.add(ringGear);

  // 6 hub bolts & 6 brass balance pins so spin is effortlessly readable
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = makeHexBolt(0.036, 0.04, steel, brass);
    b.rotation.z = Math.PI / 2;
    b.position.set(-0.11, Math.cos(a) * 0.26, Math.sin(a) * 0.26);
    group.add(b);

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.25, 16).rotateZ(Math.PI / 2),
      brass
    );
    pin.position.set(0, Math.cos(a + 0.52) * 0.90, Math.sin(a + 0.52) * 0.90);
    group.add(pin);
  }

  return tagPart(group, 'flywheel');
}

// ============================================================================
// 3. STARTER MOTOR (Mounted beside flywheel ring gear with brass pinion & solenoid)
// ============================================================================
function buildStarterMotor(mats) {
  const group = new THREE.Group();
  const steel = mats.forPart('starter', 'forgedSteel');
  const darkIron = mats.forPart('starter', 'darkCastIron');
  const alum = mats.forPart('starter', 'castAluminium');
  const brass = mats.forPart('starter', 'brass');
  const copper = mats.forPart('starter', 'copper');

  // Position below-rear-intake side of flywheel ring gear so pinion meshes at radius 1.06 + 0.15
  const sy = SPEC.Y_CRANK - 0.56;
  const sz = -1.07;

  // Main cylindrical motor body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.88, 28).rotateZ(Math.PI / 2),
    darkIron
  );
  body.position.set(-2.02, sy, sz);
  group.add(body);

  // Rounded rear end-bell cap with brass brush-band ring
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2),
    alum
  );
  cap.position.set(-1.58, sy, sz);
  group.add(cap);

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.246, 0.246, 0.12, 28).rotateZ(Math.PI / 2),
    brass
  );
  band.position.set(-1.72, sy, sz);
  group.add(band);

  // Tapered cast nose cone holding the pinion shaft
  const nose = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.24, 0.26, 24).rotateZ(Math.PI / 2),
    alum
  );
  nose.position.set(-2.52, sy, sz);
  group.add(nose);

  // Piggyback solenoid cylinder above motor with copper battery terminal
  const sol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.56, 22).rotateZ(Math.PI / 2),
    steel
  );
  sol.position.set(-2.12, sy + 0.29, sz - 0.08);
  group.add(sol);

  const term = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.14, 12).rotateZ(Math.PI / 2),
    copper
  );
  term.position.set(-1.80, sy + 0.30, sz - 0.08);
  group.add(term);

  // Cast mounting flange bolting starter nose cleanly onto flywheel bell-housing
  const flange = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(0.10, 0.48, 0.04), {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2
    }),
    alum
  );
  flange.position.set(-2.54, sy + 0.12, sz + 0.02);
  group.add(flange);

  // Moving starter pinion gear (12 teeth, brass) that can slide & spin against flywheel ring gear
  const pinionGroup = new THREE.Group();
  pinionGroup.position.set(SPEC.FLYWHEEL_X + 0.04, sy, sz);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.34, 16).rotateZ(Math.PI / 2),
    steel
  );
  pinionGroup.add(shaft);
  const gearGeo = makeGearGeometry(12, 0.165, 0.122, 0.11, 0.048, 0, 0.008);
  gearGeo.rotateY(-Math.PI / 2);
  pinionGroup.add(new THREE.Mesh(gearGeo, brass));
  group.add(pinionGroup);

  tagPart(group, 'starter');
  return { group, pinionGroup, basePinionX: SPEC.FLYWHEEL_X + 0.16 };
}

// ============================================================================
// 4. PISTONS (x4 turned brushed aluminium + compression/brass oil rings + wrist pin)
// ============================================================================
function buildPiston(mats) {
  const group = new THREE.Group();
  const alum = mats.forPart('pistons', 'machinedAluminium');
  const ringSteel = mats.forPart('pistons', 'springSteel');
  const brass = mats.forPart('pistons', 'brass');
  const pinSteel = mats.forPart('pistons', 'polishedSteel');

  const r = SPEC.R_BORE - 0.012;
  // Turned profile relative to wrist pin center y = 0 (crown at +H_CROWN, skirt bottom at -H_SKIRT)
  const pts = [
    new THREE.Vector2(0.001, SPEC.H_CROWN + 0.025),
    new THREE.Vector2(0.24, SPEC.H_CROWN + 0.022),
    new THREE.Vector2(0.32, SPEC.H_CROWN - 0.012),
    new THREE.Vector2(r - 0.022, SPEC.H_CROWN),
    new THREE.Vector2(r, SPEC.H_CROWN - 0.018),
    // Ring land 1
    new THREE.Vector2(r, 0.255),
    new THREE.Vector2(r - 0.036, 0.255),
    new THREE.Vector2(r - 0.036, 0.228),
    new THREE.Vector2(r, 0.228),
    // Ring land 2
    new THREE.Vector2(r, 0.195),
    new THREE.Vector2(r - 0.036, 0.195),
    new THREE.Vector2(r - 0.036, 0.168),
    new THREE.Vector2(r, 0.168),
    // Oil ring groove
    new THREE.Vector2(r, 0.134),
    new THREE.Vector2(r - 0.042, 0.134),
    new THREE.Vector2(r - 0.042, 0.100),
    new THREE.Vector2(r, 0.100),
    // Skirt taper
    new THREE.Vector2(r - 0.004, -SPEC.H_SKIRT + 0.025),
    new THREE.Vector2(r - 0.028, -SPEC.H_SKIRT),
    new THREE.Vector2(r - 0.068, -SPEC.H_SKIRT),
    new THREE.Vector2(r - 0.068, 0.18),
    new THREE.Vector2(0.001, 0.20)
  ];
  const pistonGeo = new THREE.LatheGeometry(pts, 44);
  group.add(new THREE.Mesh(pistonGeo, alum));

  // Two dark cast-iron compression rings + one satin brass oil-control ring
  const ringConfigs = [
    [0.241, ringSteel, 0.014],
    [0.181, ringSteel, 0.014],
    [0.117, brass, 0.017]
  ];
  for (const [ry, mat, tubeR] of ringConfigs) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r - 0.008, tubeR, 10, 40).rotateX(Math.PI / 2),
      mat
    );
    ring.position.y = ry;
    group.add(ring);
  }

  // Polished steel gudgeon (wrist) pin + brass circlips
  const pin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, r * 1.82, 22).rotateZ(Math.PI / 2),
    pinSteel
  );
  group.add(pin);

  for (const sx of [-1, 1]) {
    const clip = new THREE.Mesh(
      new THREE.TorusGeometry(0.078, 0.012, 8, 18).rotateY(Math.PI / 2),
      brass
    );
    clip.position.x = sx * (r * 0.91);
    group.add(clip);
  }

  return tagPart(group, 'pistons');
}

// ============================================================================
// 5. CONNECTING RODS (x4 forged H-beam rods + brass big-end shells + hex bolts)
// ============================================================================
function buildConRod(mats) {
  const group = new THREE.Group();
  const forged = mats.forPart('conrods', 'forgedSteel');
  const polished = mats.forPart('conrods', 'polishedSteel');
  const brass = mats.forPart('conrods', 'brass');

  const L = SPEC.L_ROD;

  // Forged beam profile in XY plane (big-end center at y=0, small-end center at y=L)
  // Extruded along Z then rotated Y -90 deg so rod plane lies cleanly in Y-Z!
  const rodShape = new THREE.Shape();
  rodShape.absarc(0, 0, 0.235, -Math.PI * 0.72, -Math.PI * 0.28, false);
  rodShape.lineTo(0.24, -0.05);
  rodShape.lineTo(0.24, 0.08);
  rodShape.quadraticCurveTo(0.14, 0.24, 0.095, 0.36);
  rodShape.lineTo(0.068, L - 0.14);
  rodShape.absarc(0, L, 0.132, -0.35, Math.PI + 0.35, false);
  rodShape.lineTo(-0.068, L - 0.14);
  rodShape.lineTo(-0.095, 0.36);
  rodShape.quadraticCurveTo(-0.14, 0.24, -0.24, 0.08);
  rodShape.lineTo(-0.24, -0.05);
  rodShape.closePath();

  const bigHole = new THREE.Path();
  bigHole.absarc(0, 0, 0.165, 0, Math.PI * 2, true);
  rodShape.holes.push(bigHole);

  const smallHole = new THREE.Path();
  smallHole.absarc(0, L, 0.096, 0, Math.PI * 2, true);
  rodShape.holes.push(smallHole);

  const rodGeo = new THREE.ExtrudeGeometry(rodShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 22
  });
  rodGeo.translate(0, 0, -0.08);
  rodGeo.rotateY(-Math.PI / 2);
  group.add(new THREE.Mesh(rodGeo, forged));

  // Tapered H-beam raised flanges along the shank for authentic forged depth
  for (const sx of [-0.072, 0.072]) {
    const fl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.054, L - 0.44, 14),
      forged
    );
    fl.scale.set(0.55, 1, 1.35);
    fl.position.set(sx, L * 0.5 + 0.04, 0);
    group.add(fl);
  }

  // Visible brass big-end bearing shell & small-end bronze bushing
  const bigShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.166, 0.166, 0.20, 28, 1, true).rotateZ(Math.PI / 2),
    brass
  );
  const bigShellRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.156, 0.014, 10, 28).rotateY(Math.PI / 2),
    brass
  );
  bigShellRim.position.x = 0.095;
  const bigShellRim2 = bigShellRim.clone();
  bigShellRim2.position.x = -0.095;
  group.add(bigShell, bigShellRim, bigShellRim2);

  const smallBush = new THREE.Mesh(
    new THREE.TorusGeometry(0.094, 0.011, 8, 20).rotateY(Math.PI / 2),
    brass
  );
  smallBush.position.set(0.09, L, 0);
  const smallBush2 = smallBush.clone();
  smallBush2.position.x = -0.09;
  group.add(smallBush, smallBush2);

  // Two split big-end clamping bolts
  for (const sz of [-0.215, 0.215]) {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.26, 10),
      polished
    );
    bolt.position.set(0, -0.02, sz);
    group.add(bolt);
    const nut = makeHexBolt(0.04, 0.04, polished, brass);
    nut.rotation.x = Math.PI;
    nut.position.set(0, -0.15, sz);
    group.add(nut);
  }

  return tagPart(group, 'conrods');
}

// ============================================================================
// 6. CYLINDER LINERS (x4 thick-walled honed steel bores: back always on, front cuts away)
// ============================================================================
function buildCylinders(mats) {
  const permanentGroup = new THREE.Group();
  const frontShellGroup = new THREE.Group();

  const honed = mats.forPart('cylinders', 'honedSteel', { thermal: true });
  const cutaway = mats.forPart('cylinders', 'cutawayFace');
  const steel = mats.forPart('cylinders', 'forgedSteel');

  const h = SPEC.Y_DECK - SPEC.Y_LINER_BOT;
  // In makeThickArcTube (rotated -PI/2 around X): angle -PI/2 is +Z (viewer cutaway front), +PI/2 is -Z (back).
  // Back 214 deg arc wraps cleanly from -0.22 rad around back (+PI/2) to PI + 0.22 rad.
  const backArcGeo = makeThickArcTube(
    SPEC.R_BORE, SPEC.R_LINER, -0.18, Math.PI + 0.18, h, 36
  );
  // Front removable 146 deg arc completes the 360-deg cylinder in "whole" mode!
  const frontArcGeo = makeThickArcTube(
    SPEC.R_BORE, SPEC.R_LINER, Math.PI + 0.18, Math.PI * 2 - 0.18, h, 28
  );

  // Subtle machined copper-bronze cutaway section edge strips along the sliced vertical edges
  const stripGeo = new THREE.CylinderGeometry(0.016, 0.016, h, 10);

  for (const cx of SPEC.CYL_X) {
    const back = new THREE.Mesh(backArcGeo, honed);
    back.position.set(cx, SPEC.Y_LINER_BOT, 0);
    permanentGroup.add(back);

    // Top beveled flange rim on back arc
    const lipGeo = makeThickArcTube(
      SPEC.R_BORE, SPEC.R_LINER + 0.04, -0.18, Math.PI + 0.18, 0.06, 36
    );
    const lip = new THREE.Mesh(lipGeo, steel);
    lip.position.set(cx, SPEC.Y_DECK - 0.06, 0);
    permanentGroup.add(lip);

    // Machined cutaway edges at the two slice planes
    for (const ang of [-0.18, Math.PI + 0.18]) {
      const rMid = (SPEC.R_BORE + SPEC.R_LINER) / 2;
      const sx = Math.cos(ang) * rMid;
      const sz = -Math.sin(ang) * rMid;
      const strip = new THREE.Mesh(stripGeo, cutaway);
      strip.position.set(cx + sx, SPEC.Y_LINER_BOT + h / 2, sz);
      permanentGroup.add(strip);
    }

    const front = new THREE.Mesh(frontArcGeo, honed);
    front.position.set(cx, SPEC.Y_LINER_BOT, 0);
    frontShellGroup.add(front);
  }

  tagPart(permanentGroup, 'cylinders');
  tagPart(frontShellGroup, 'cylinders');
  return { permanentGroup, frontShellGroup };
}

// ============================================================================
// 7. ENGINE BLOCK & OIL SUMP (Cast iron scalloped block, water jackets, main saddles)
// ============================================================================
function buildBlock(mats) {
  const permanentGroup = new THREE.Group();
  const frontShellGroup = new THREE.Group();

  const iron = mats.forPart('block', 'castIron');
  const darkIron = mats.forPart('block', 'darkCastIron');
  const coolant = mats.forPart('block', 'coolantChannel');
  const cutaway = mats.forPart('block', 'cutawayFace');
  const brass = mats.forPart('block', 'brass');
  const steel = mats.forPart('block', 'forgedSteel');

  const blockLen = 4.68;

  // --- Permanent rear block casting (wraps back -Z of all 4 cylinders + water jacket wall) ---
  // Back scalloped water-jacket outer wall wrapping behind the 4 cylinder barrels
  for (const cx of SPEC.CYL_X) {
    // Inner dark teal cooling jacket annulus visible behind & around cylinder liners
    const jacketGeo = makeThickArcTube(
      SPEC.R_LINER + 0.06, SPEC.R_LINER + 0.14, -0.05, Math.PI + 0.05, 1.38, 28
    );
    const jacket = new THREE.Mesh(jacketGeo, coolant);
    jacket.position.set(cx, -0.06, 0);
    permanentGroup.add(jacket);

    // Thick cast-iron scalloped outer barrel wall on the -Z side
    const barrelGeo = makeThickArcTube(
      SPEC.R_LINER + 0.13, SPEC.R_LINER + 0.25, 0.10, Math.PI - 0.10, 1.50, 28
    );
    const barrel = new THREE.Mesh(barrelGeo, iron);
    barrel.position.set(cx, -0.14, 0);
    permanentGroup.add(barrel);

    // Brass core/freeze plug recessed into the rear cast-iron block wall
    const plug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.06, 22).rotateX(Math.PI / 2),
      brass
    );
    plug.position.set(cx, 0.62, -(SPEC.R_LINER + 0.24));
    permanentGroup.add(plug);
  }

  // Rear cast-iron spine plate inset behind the 4 scalloped barrels so the curved cylinder contours read on the back too!
  const backSpineGeo = new THREE.ExtrudeGeometry(roundedRectShape(blockLen - 0.10, 1.46, 0.16), {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 3
  });
  backSpineGeo.translate(0, 0.58, -0.62);
  permanentGroup.add(new THREE.Mesh(backSpineGeo, iron));

  // Upper & lower cast ribs framing the scalloped rear barrels
  for (const ry of [-0.14, 1.28]) {
    const rib = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRectShape(blockLen + 0.04, 0.12, 0.04), {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.016,
        bevelSegments: 2
      }),
      iron
    );
    rib.position.set(0, ry, -0.76);
    permanentGroup.add(rib);
  }

  // Front & rear cast-iron end bulkheads (x = +2.28 and x = -2.28), sectioned cleanly on +Z
  const endWallShape = new THREE.Shape();
  endWallShape.moveTo(-0.76, -1.24);
  endWallShape.lineTo(0.18, -1.24);
  endWallShape.quadraticCurveTo(0.32, -1.24, 0.34, -1.08);
  endWallShape.lineTo(0.28, -0.20);
  endWallShape.lineTo(0.24, 1.36);
  endWallShape.lineTo(-0.68, 1.36);
  endWallShape.quadraticCurveTo(-0.80, 1.34, -0.80, 1.18);
  endWallShape.lineTo(-0.80, -1.08);
  endWallShape.quadraticCurveTo(-0.80, -1.24, -0.76, -1.24);
  const crankHole = new THREE.Path();
  crankHole.absarc(0, SPEC.Y_CRANK, 0.22, 0, Math.PI * 2, true);
  endWallShape.holes.push(crankHole);

  const endWallGeo = new THREE.ExtrudeGeometry(endWallShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 20
  });
  endWallGeo.translate(0, 0, -0.09);
  endWallGeo.rotateY(-Math.PI / 2);

  for (const ex of [2.25, -2.25]) {
    const wall = new THREE.Mesh(endWallGeo, iron);
    wall.position.x = ex;
    permanentGroup.add(wall);
  }

  // 5 sculpted main-bearing bulkhead saddles cradling the crankshaft journals
  const webShape = new THREE.Shape();
  webShape.moveTo(-0.74, -1.18);
  webShape.lineTo(0.24, -1.18);
  webShape.lineTo(0.24, -0.18);
  webShape.lineTo(-0.74, -0.18);
  webShape.closePath();
  const webHole = new THREE.Path();
  webHole.absarc(0, SPEC.Y_CRANK, 0.21, 0, Math.PI * 2, true);
  webShape.holes.push(webHole);

  const mainWebGeo = new THREE.ExtrudeGeometry(webShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 2
  });
  mainWebGeo.translate(0, 0, -0.065);
  mainWebGeo.rotateY(-Math.PI / 2);

  for (const mx of SPEC.MAIN_X) {
    const mw = new THREE.Mesh(mainWebGeo, darkIron);
    mw.position.x = mx;
    permanentGroup.add(mw);

    // Brass main bearing shell visible around each journal
    const mShell = new THREE.Mesh(
      new THREE.TorusGeometry(0.195, 0.018, 10, 26).rotateY(Math.PI / 2),
      brass
    );
    mShell.position.set(mx, SPEC.Y_CRANK, 0);
    permanentGroup.add(mShell);
  }

  // Rear crankcase skirt wall (-Z side from y = -1.24 to -0.14)
  const skirtBackGeo = new THREE.ExtrudeGeometry(roundedRectShape(blockLen, 1.12, 0.14), {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 2
  });
  skirtBackGeo.translate(0, -0.68, -0.78);
  permanentGroup.add(new THREE.Mesh(skirtBackGeo, iron));

  // Cutaway machined upper deck strip (strictly behind cylinder bores z <= -0.44, never crossing open windows)
  const deckBackGeo = new THREE.ExtrudeGeometry(roundedRectShape(blockLen, 0.40, 0.10), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2
  });
  deckBackGeo.rotateX(Math.PI / 2);
  deckBackGeo.translate(0, SPEC.Y_DECK, -0.64);
  permanentGroup.add(new THREE.Mesh(deckBackGeo, cutaway));

  // Cutaway machined deck bridge islands between adjacent cylinders (between liners, leaving bores 100% open!)
  for (const bx of [2.24, 1.12, 0.0, -1.12, -2.24]) {
    const bridge = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRectShape(0.14, 0.56, 0.03), {
        depth: 0.075,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2
      }).rotateX(Math.PI / 2),
      cutaway
    );
    bridge.position.set(bx, SPEC.Y_DECK, -0.22);
    permanentGroup.add(bridge);
  }

  // Sculpted lower oil sump (rear half always present; front half cuts away!)
  const sumpRearShape = new THREE.Shape();
  sumpRearShape.moveTo(-2.34, -1.22);
  sumpRearShape.lineTo(2.34, -1.22);
  sumpRearShape.lineTo(2.22, -1.48);
  sumpRearShape.quadraticCurveTo(0.80, -1.52, 0.10, -1.66);
  sumpRearShape.lineTo(-2.12, -1.68);
  sumpRearShape.quadraticCurveTo(-2.32, -1.66, -2.34, -1.44);
  sumpRearShape.closePath();

  const sumpRearGeo = new THREE.ExtrudeGeometry(sumpRearShape, {
    depth: 0.86,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 20
  });
  sumpRearGeo.translate(0, 0, -0.78);
  permanentGroup.add(new THREE.Mesh(sumpRearGeo, darkIron));

  // Brass oil drain plug at bottom-rear of sump
  const drainPlug = makeHexBolt(0.055, 0.06, brass, steel);
  drainPlug.rotation.x = Math.PI;
  drainPlug.position.set(-1.65, -1.69, -0.35);
  permanentGroup.add(drainPlug);

  // Subtle cutaway bronze edge along the lower sump cut plane
  const sumpCutRail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 4.56, 12).rotateZ(Math.PI / 2),
    cutaway
  );
  sumpCutRail.position.set(0, -1.24, 0.10);
  permanentGroup.add(sumpCutRail);

  // --- Removable Front Cast-Iron Block Shell (visible in "whole" view, cuts away in "cut-open") ---
  // Inset connecting webbing so all 4 scalloped cylinder barrels visibly bulge organically!
  for (const cx of SPEC.CYL_X) {
    const frontBarrelGeo = makeThickArcTube(
      SPEC.R_LINER + 0.12, SPEC.R_LINER + 0.27, Math.PI + 0.04, Math.PI * 2 - 0.04, 1.48, 30
    );
    const fb = new THREE.Mesh(frontBarrelGeo, iron);
    fb.position.set(cx, -0.14, 0);
    frontShellGroup.add(fb);

    // 4 recessed brass core/freeze plugs with cast surround rims on each cylinder barrel
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.022, 10, 24),
      iron
    );
    rim.position.set(cx, 0.62, SPEC.R_LINER + 0.27);
    frontShellGroup.add(rim);

    const fPlug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.132, 0.132, 0.05, 24).rotateX(Math.PI / 2),
      brass
    );
    fPlug.position.set(cx, 0.62, SPEC.R_LINER + 0.265);
    frontShellGroup.add(fPlug);
  }

  // Recessed webbing spine behind the scalloped barrels (lets the 4 rounded cylinder curves read!)
  const frontWallGeo = new THREE.ExtrudeGeometry(roundedRectShape(blockLen - 0.08, 1.44, 0.16), {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 3
  });
  frontWallGeo.translate(0, 0.58, 0.44);
  frontShellGroup.add(new THREE.Mesh(frontWallGeo, iron));

  // Upper & lower cast deck rails framing the scalloped cylinder barrels
  for (const [ry, rz] of [[1.28, 0.64], [-0.14, 0.66]]) {
    const rail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRectShape(blockLen + 0.06, 0.13, 0.05), {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.018,
        bevelSegments: 3
      }),
      iron
    );
    rail.position.set(0, ry, rz - 0.12);
    frontShellGroup.add(rail);
  }

  // Contoured tapered front crankcase skirt (narrower at bottom sump rail, curved shoulders!)
  const skirtProf = new THREE.Shape();
  skirtProf.moveTo(0.42, -0.14);
  skirtProf.lineTo(0.76, -0.14);
  skirtProf.quadraticCurveTo(0.82, -0.45, 0.74, -0.92);
  skirtProf.quadraticCurveTo(0.70, -1.16, 0.66, -1.24);
  skirtProf.lineTo(0.42, -1.24);
  skirtProf.closePath();
  const frontCrankGeo = new THREE.ExtrudeGeometry(skirtProf, {
    depth: blockLen - 0.04,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 18
  });
  frontCrankGeo.translate(0, 0, -(blockLen - 0.04) / 2);
  frontCrankGeo.rotateY(-Math.PI / 2);
  frontShellGroup.add(new THREE.Mesh(frontCrankGeo, iron));

  // Sculpted spin-on oil filter canister & brass dipstick loop on front block exterior!
  const filterGroup = new THREE.Group();
  filterGroup.position.set(1.10, -0.62, 0.90);
  filterGroup.rotation.x = 0.55;
  filterGroup.rotation.z = -0.22;
  filterGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.44, 26), darkIron));
  filterGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), darkIron).translateY(-0.22));
  filterGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.06, 26), brass).translateY(0.22));
  frontShellGroup.add(filterGroup);

  const dipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, -0.82, 0.76),
    new THREE.Vector3(-0.08, -0.10, 0.86),
    new THREE.Vector3(-0.08, 0.74, 0.84)
  ]);
  frontShellGroup.add(new THREE.Mesh(new THREE.TubeGeometry(dipCurve, 18, 0.022, 10, false), steel));
  const dipRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 10, 20), brass);
  dipRing.position.set(-0.08, 0.81, 0.84);
  frontShellGroup.add(dipRing);

  // Front oil pan half completing the sculpted sump with longitudinal cooling fins!
  const sumpFrontGeo = new THREE.ExtrudeGeometry(sumpRearShape, {
    depth: 0.64,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 20
  });
  sumpFrontGeo.translate(0, 0, 0.04);
  frontShellGroup.add(new THREE.Mesh(sumpFrontGeo, darkIron));

  // Sump perimeter flange & hex bolts along the front skirt
  const flangeGeo = new THREE.ExtrudeGeometry(roundedRectShape(blockLen + 0.08, 0.10, 0.04), {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2
  });
  flangeGeo.translate(0, -1.23, 0.60);
  frontShellGroup.add(new THREE.Mesh(flangeGeo, iron));

  for (let i = 0; i < 9; i++) {
    const bx = -2.1 + i * 0.525;
    const b = makeHexBolt(0.032, 0.036, steel, brass);
    b.rotation.x = Math.PI;
    b.position.set(bx, -1.29, 0.71);
    frontShellGroup.add(b);
  }

  tagPart(permanentGroup, 'block');
  tagPart(frontShellGroup, 'block');
  return { permanentGroup, frontShellGroup };
}

// ============================================================================
// 8. CYLINDER HEAD & DOHC VALVE COVER (Pent-roof domes, cam towers, ribbed cover)
// ============================================================================
function buildCylinderHead(mats) {
  const permanentGroup = new THREE.Group();
  const frontShellGroup = new THREE.Group();

  const alum = mats.forPart('cylinder-head', 'castAluminium');
  const machined = mats.forPart('cylinder-head', 'machinedAluminium');
  const cutaway = mats.forPart('cylinder-head', 'cutawayFace');
  const coolant = mats.forPart('cylinder-head', 'coolantChannel');
  const brass = mats.forPart('cylinder-head', 'brass');
  const steel = mats.forPart('cylinder-head', 'forgedSteel');
  const domeMat = mats.forPart('cylinder-head', 'castAluminium', { thermal: true });

  const headLen = 4.68;

  // Rear half of cylinder head casting (recessed cleanly behind z = -0.36 for deep 3D valve & plug relief!)
  const headRearGeo = new THREE.ExtrudeGeometry(roundedRectShape(headLen, 0.72, 0.10), {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.024,
    bevelSegments: 3
  });
  headRearGeo.translate(0, 1.74, -0.82);
  permanentGroup.add(new THREE.Mesh(headRearGeo, alum));

  // Upper rear cam deck shelf supporting the cam towers
  const headShelfGeo = new THREE.ExtrudeGeometry(roundedRectShape(headLen, 0.12, 0.04), {
    depth: 0.60,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 2
  });
  headShelfGeo.translate(0, 2.08, -0.80);
  permanentGroup.add(new THREE.Mesh(headShelfGeo, machined));

  // Back-half cutaway pent-roof combustion domes (front +Z 155 deg OPEN so spark plug, spark, flame & valves are 100% clear!)
  // NOTE: SphereGeometry uses z = +R * sin(phi) * sin(theta), so phi in [PI, 2*PI] is the BACK (-Z) half!
  const domeCutMat = domeMat.clone();
  domeCutMat.side = THREE.DoubleSide;
  for (const cx of SPEC.CYL_X) {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(SPEC.R_BORE + 0.015, 28, 14, Math.PI - 0.14, Math.PI + 0.28, 0, Math.PI * 0.48),
      domeCutMat
    );
    dome.scale.set(1, 0.74, 1);
    dome.position.set(cx, SPEC.Y_DECK - 0.01, 0);
    permanentGroup.add(dome);

    // Crisp bronze cutaway arch outlining the sectioned pent-roof ceiling!
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx - SPEC.R_BORE, SPEC.Y_DECK, 0.04),
      new THREE.Vector3(cx - SPEC.R_BORE * 0.72, SPEC.Y_DECK + 0.24, 0.04),
      new THREE.Vector3(cx, SPEC.Y_DECK + 0.32, 0.04),
      new THREE.Vector3(cx + SPEC.R_BORE * 0.72, SPEC.Y_DECK + 0.24, 0.04),
      new THREE.Vector3(cx + SPEC.R_BORE, SPEC.Y_DECK, 0.04)
    ]);
    permanentGroup.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 22, 0.018, 8, false), cutaway));

    // Recessed cast coolant gallery channel carved cleanly into the rear head casting
    const gallery = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.10, 20).rotateX(Math.PI / 2),
      coolant
    );
    gallery.position.set(cx, 1.88, -0.36);
    permanentGroup.add(gallery);
  }

  // Rear cutaway bronze head-gasket strip (strictly behind bores z <= -0.44)
  const gasketGeo = new THREE.ExtrudeGeometry(roundedRectShape(headLen + 0.04, 0.04, 0.015), {
    depth: 0.42,
    bevelEnabled: false
  });
  gasketGeo.translate(0, SPEC.Y_DECK + 0.015, -0.84);
  permanentGroup.add(new THREE.Mesh(gasketGeo, cutaway));

  // 5 arched machined cam bearing towers cradling both twin overhead camshafts
  const towerShape = new THREE.Shape();
  towerShape.moveTo(-0.80, 2.08);
  towerShape.lineTo(0.80, 2.08);
  towerShape.quadraticCurveTo(0.84, 2.26, 0.72, 2.54);
  towerShape.quadraticCurveTo(0.58, 2.66, 0.42, 2.54);
  towerShape.lineTo(0.28, 2.22);
  towerShape.lineTo(-0.28, 2.22);
  towerShape.lineTo(-0.42, 2.54);
  towerShape.quadraticCurveTo(-0.58, 2.66, -0.72, 2.54);
  towerShape.quadraticCurveTo(-0.84, 2.26, -0.80, 2.08);
  towerShape.closePath();

  const hIn = new THREE.Path();
  hIn.absarc(SPEC.Z_CAM_IN, SPEC.Y_CAM, 0.115, 0, Math.PI * 2, true);
  towerShape.holes.push(hIn);
  const hEx = new THREE.Path();
  hEx.absarc(SPEC.Z_CAM_EX, SPEC.Y_CAM, 0.115, 0, Math.PI * 2, true);
  towerShape.holes.push(hEx);

  const towerGeo = new THREE.ExtrudeGeometry(towerShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 20
  });
  towerGeo.translate(0, 0, -0.06);
  towerGeo.rotateY(-Math.PI / 2);

  for (const mx of SPEC.MAIN_X) {
    const t = new THREE.Mesh(towerGeo, machined);
    t.position.x = mx;
    permanentGroup.add(t);

    // Small hex cam cap bolts on top of each tower
    for (const bz of [-0.72, -0.43, 0.43, 0.72]) {
      const b = makeHexBolt(0.025, 0.032, steel, brass);
      b.position.set(mx, 2.56, bz);
      permanentGroup.add(b);
    }
  }

  // --- Front Cylinder Head Half + Sculpted Twin-Cam DOHC Valve Cover (visible in "whole") ---
  // Chamfered tapered cast-aluminium cylinder head profile (NOT a flat vertical slab!)
  const headFrontProf = new THREE.Shape();
  headFrontProf.moveTo(-0.36, 1.38);
  headFrontProf.lineTo(0.70, 1.38);
  headFrontProf.quadraticCurveTo(0.76, 1.44, 0.74, 1.66);
  headFrontProf.lineTo(0.78, 1.98);
  headFrontProf.quadraticCurveTo(0.78, 2.12, 0.68, 2.14);
  headFrontProf.lineTo(-0.36, 2.14);
  headFrontProf.closePath();
  const headFrontGeo = new THREE.ExtrudeGeometry(headFrontProf, {
    depth: headLen - 0.06,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 16
  });
  headFrontGeo.translate(0, 0, -(headLen - 0.06) / 2);
  headFrontGeo.rotateY(-Math.PI / 2);
  frontShellGroup.add(new THREE.Mesh(headFrontGeo, alum));

  // 4 sculpted 2-bolt exhaust manifold mounting flange bosses on the front cylinder head face!
  const exBossGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.46, 0.34, 0.14), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 2
  });
  for (const cx of SPEC.CYL_X) {
    const boss = new THREE.Mesh(exBossGeo, machined);
    boss.position.set(cx + 0.11, 1.50, 0.70);
    frontShellGroup.add(boss);
    for (const dx of [-0.17, 0.17]) {
      const stud = makeHexBolt(0.026, 0.035, brass, steel);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(cx + 0.11 + dx, 1.50, 0.78);
      frontShellGroup.add(stud);
    }
  }

  // Two distinct contoured sculpted DOHC cam covers separated by an OPEN central spark-plug valley!
  const humpShape = new THREE.Shape();
  humpShape.moveTo(-0.31, 0);
  humpShape.bezierCurveTo(-0.31, 0.28, -0.22, 0.50, 0, 0.52);
  humpShape.bezierCurveTo(0.22, 0.50, 0.31, 0.28, 0.31, 0);
  humpShape.closePath();

  const humpGeo = new THREE.ExtrudeGeometry(humpShape, {
    depth: headLen - 0.22,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.048,
    bevelSegments: 5,
    curveSegments: 28
  });
  humpGeo.translate(0, 0, -(headLen - 0.22) / 2);
  humpGeo.rotateY(-Math.PI / 2);

  for (const cz of [SPEC.Z_CAM_IN, SPEC.Z_CAM_EX]) {
    const cover = new THREE.Mesh(humpGeo, machined);
    cover.position.set(0, 2.13, cz);
    frontShellGroup.add(cover);

    // Sculpted cast-aluminium ribbed accent & warm brass crown trim along each cam cover
    const brassRib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, headLen - 0.46, 12).rotateZ(Math.PI / 2),
      brass
    );
    brassRib.position.set(0, 2.68, cz);
    frontShellGroup.add(brassRib);

    for (const dz of [-0.11, 0.11]) {
      const fin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, headLen - 0.54, 10).rotateZ(Math.PI / 2),
        alum
      );
      fin.position.set(0, 2.64, cz + dz);
      frontShellGroup.add(fin);
    }
  }

  // Dark satin recessed central spark-plug valley plate between the twin cam covers
  const valleyGeo = new THREE.ExtrudeGeometry(roundedRectShape(headLen - 0.24, 0.48, 0.06), {
    depth: 0.05,
    bevelEnabled: false
  });
  valleyGeo.rotateX(Math.PI / 2);
  valleyGeo.translate(0, 2.20, 0);
  frontShellGroup.add(new THREE.Mesh(valleyGeo, mats.forPart('cylinder-head', 'darkCastIron')));

  // Knurled turned brass oil filler cap atop the front exhaust cam cover!
  const capPts = [
    new THREE.Vector2(0.001, 0.13),
    new THREE.Vector2(0.155, 0.13),
    new THREE.Vector2(0.175, 0.11),
    new THREE.Vector2(0.175, 0.045),
    new THREE.Vector2(0.125, 0.025),
    new THREE.Vector2(0.125, 0)
  ];
  const oilCap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 28), brass);
  oilCap.position.set(1.52, 2.66, SPEC.Z_CAM_EX);
  frontShellGroup.add(oilCap);

  // Valve cover perimeter socket bolts
  for (let i = 0; i < 6; i++) {
    const bx = -2.0 + i * 0.8;
    for (const bz of [-0.82, 0.82]) {
      const b = makeHexBolt(0.028, 0.032, steel, brass);
      b.position.set(bx, 2.24, bz);
      frontShellGroup.add(b);
    }
  }

  tagPart(permanentGroup, 'cylinder-head');
  tagPart(frontShellGroup, 'cylinder-head');
  return { permanentGroup, frontShellGroup };
}

// ============================================================================
// 9. TWIN OVERHEAD CAMSHAFTS (True egg-shaped lobes aligned to 1-3-4-2 valve lift!)
// ============================================================================
function buildCamshaft(mats, isIntake) {
  const group = new THREE.Group();
  const zPos = isIntake ? SPEC.Z_CAM_IN : SPEC.Z_CAM_EX;
  group.position.set(0, SPEC.Y_CAM, zPos);

  const polished = mats.forPart('camshafts', 'polishedSteel');
  const forged = mats.forPart('camshafts', 'forgedSteel');

  // Main precision-ground steel shaft extending to timing sprocket at front (+X)
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 4.98, 24).rotateZ(Math.PI / 2),
    polished
  );
  shaft.position.x = 0.14;
  group.add(shaft);

  // Authentic egg-shaped cam lobe: base circle r = 0.14, nose tip at +Y = 0.14 + VALVE_LIFT = 0.30!
  const rBase = 0.14;
  const rNose = rBase + SPEC.VALVE_LIFT;
  const lobeShape = new THREE.Shape();
  lobeShape.absarc(0, 0, rBase, Math.PI, Math.PI * 2, false);
  lobeShape.bezierCurveTo(rBase, 0.10, 0.085, rNose, 0, rNose);
  lobeShape.bezierCurveTo(-0.085, rNose, -rBase, 0.10, -rBase, 0);
  lobeShape.closePath();

  const lobeGeo = new THREE.ExtrudeGeometry(lobeShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 24
  });
  lobeGeo.translate(0, 0, -0.055);
  lobeGeo.rotateY(-Math.PI / 2);

  // Exact peak valve-lift direction & phase angle
  // Downward along valve stem (angle measured from +Y toward +Z):
  const psi = isIntake ? (Math.PI - SPEC.VALVE_TILT) : (-Math.PI + SPEC.VALVE_TILT);
  const peakInCycle = isIntake ? 90 : 630;
  const xShift = isIntake ? -0.11 : 0.11;

  SPEC.CYL_X.forEach((cx, i) => {
    const thetaPeakRad = ((SPEC.FIRE_OFFSETS[i] + peakInCycle) * Math.PI) / 180;
    const a0 = psi - thetaPeakRad * 0.5;
    const lobe = new THREE.Mesh(lobeGeo, forged);
    lobe.position.x = cx + xShift;
    lobe.rotation.x = a0;
    group.add(lobe);
  });

  return tagPart(group, 'camshafts');
}

// ============================================================================
// 10. INLET & EXHAUST VALVES (x8 tulip poppet valves + brass guides + compressing helical springs)
// ============================================================================
function buildValves(mats) {
  const assemblies = []; // per cylinder: { inValve, inSpring, exValve, exSpring }
  const root = new THREE.Group();

  const springGeo = new THREE.TubeGeometry(new HelixCurve(0.092, 5.2, 0.42), 68, 0.0145, 8, false);
  const guideGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.24, 18);
  const retainerGeo = new THREE.CylinderGeometry(0.115, 0.075, 0.045, 22);
  const bucketGeo = new THREE.CylinderGeometry(0.122, 0.122, 0.13, 24);

  const makeTulipGeo = headR => {
    const pts = [
      new THREE.Vector2(0.001, -0.016),
      new THREE.Vector2(headR * 0.72, -0.014),
      new THREE.Vector2(headR, 0.0),
      new THREE.Vector2(headR * 0.96, 0.022),
      new THREE.Vector2(headR * 0.42, 0.068),
      new THREE.Vector2(0.032, 0.155),
      new THREE.Vector2(0.032, 0.78),
      new THREE.Vector2(0.001, 0.78)
    ];
    return new THREE.LatheGeometry(pts, 28);
  };
  const inTulipGeo = makeTulipGeo(0.165);
  const exTulipGeo = makeTulipGeo(0.146);

  SPEC.CYL_X.forEach((cx, i) => {
    const pair = {};
    for (const isIntake of [true, false]) {
      const partId = isIntake ? 'inlet-valves' : 'exhaust-valves';
      const stemMat = mats.forPart(partId, 'polishedSteel', { thermal: !isIntake });
      const headMat = mats.forPart(partId, isIntake ? 'polishedSteel' : 'exhaustBronze', { thermal: !isIntake });
      const springMat = mats.forPart(partId, 'springSteel');
      const brassMat = mats.forPart(partId, 'brass');

      // Anchor frame tilted cleanly along the valve stem axis
      const anchor = new THREE.Group();
      const xOff = isIntake ? -0.11 : 0.11;
      const zSeat = isIntake ? -0.20 : 0.20;
      anchor.position.set(cx + xOff, 1.50, zSeat);
      // Tilt top (+Y) toward -Z for intake (rotation.x < 0) and toward +Z for exhaust (rotation.x > 0)
      anchor.rotation.x = isIntake ? -SPEC.VALVE_TILT : SPEC.VALVE_TILT;

      // Stationary brass valve guide bushing
      const guide = new THREE.Mesh(guideGeo, brassMat);
      guide.position.y = 0.34;
      anchor.add(guide);

      // Helical steel coil spring anchored at seat y = 0.28, top compresses down as valve opens!
      const spring = new THREE.Mesh(springGeo, springMat);
      spring.position.y = 0.28;
      anchor.add(spring);

      // Moving valve body + retainer + follower bucket (slides along local -Y by lift!)
      const mover = new THREE.Group();
      mover.add(new THREE.Mesh(isIntake ? inTulipGeo : exTulipGeo, headMat));

      const ret = new THREE.Mesh(retainerGeo, stemMat);
      ret.position.y = 0.70;
      mover.add(ret);

      const bucket = new THREE.Mesh(bucketGeo, stemMat);
      bucket.position.y = 0.795; // top at y = 0.86, kissing cam base circle!
      mover.add(bucket);

      anchor.add(mover);
      tagPart(anchor, partId);
      root.add(anchor);

      if (isIntake) {
        pair.inMover = mover;
        pair.inSpring = spring;
      } else {
        pair.exMover = mover;
        pair.exSpring = spring;
      }
    }
    assemblies.push(pair);
  });

  return { group: root, assemblies };
}

// ============================================================================
// 11. SPARK PLUGS (x4 ribbed glazed ceramic porcelain + hex steel shell + J-electrode)
// ============================================================================
function buildSparkPlugs(mats) {
  const group = new THREE.Group();
  const ceramic = mats.forPart('spark-plugs', 'ceramic');
  const steel = mats.forPart('spark-plugs', 'polishedSteel');
  const brass = mats.forPart('spark-plugs', 'brass');

  // Ribbed glazed porcelain insulator lathe profile
  const insPts = [
    new THREE.Vector2(0.045, 0.0),
    new THREE.Vector2(0.068, 0.02),
    new THREE.Vector2(0.068, 0.14),
    new THREE.Vector2(0.056, 0.17),
    new THREE.Vector2(0.072, 0.20),
    new THREE.Vector2(0.056, 0.23),
    new THREE.Vector2(0.072, 0.26),
    new THREE.Vector2(0.056, 0.29),
    new THREE.Vector2(0.072, 0.32),
    new THREE.Vector2(0.054, 0.36),
    new THREE.Vector2(0.050, 0.44),
    new THREE.Vector2(0.001, 0.44)
  ];
  const insGeo = new THREE.LatheGeometry(insPts, 24);

  const groundCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.046, 0.0, 0),
    new THREE.Vector3(0.048, -0.055, 0),
    new THREE.Vector3(0.018, -0.076, 0),
    new THREE.Vector3(-0.004, -0.074, 0)
  ]);
  const groundGeo = new THREE.TubeGeometry(groundCurve, 14, 0.009, 8, false);

  const tipPositions = [];

  for (const cx of SPEC.CYL_X) {
    const plug = new THREE.Group();
    plug.position.set(cx, 1.61, 0);

    // Threaded steel reach barrel entering combustion roof
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.24, 20), steel);
    thread.position.y = 0.11;
    plug.add(thread);

    // Hex wrench nut & crush washer
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.16, 6), steel);
    hex.position.y = 0.32;
    plug.add(hex);

    const washer = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 20).rotateX(Math.PI / 2), brass);
    washer.position.y = 0.23;
    plug.add(washer);

    // Glazed white porcelain insulator rising into the center valley
    const ins = new THREE.Mesh(insGeo, ceramic);
    ins.position.y = 0.40;
    plug.add(ins);

    // Brass top terminal nut
    const term = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.085, 16), brass);
    term.position.y = 0.87;
    plug.add(term);

    // Center electrode tip + curved J-ground strap protruding cleanly into pent-roof chamber
    const centerTip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.062, 10), brass);
    centerTip.position.y = -0.028;
    plug.add(centerTip);

    const jStrap = new THREE.Mesh(groundGeo, steel);
    plug.add(jStrap);

    group.add(plug);
    tipPositions.push(new THREE.Vector3(cx, 1.55, 0));
  }

  tagPart(group, 'spark-plugs');
  return { group, tipPositions };
}

// ============================================================================
// 12. IGNITION COIL PACK & HIGH-TENSION LEADS (Steps 12 V up to ~40,000 V)
// ============================================================================
function buildIgnitionCoil(mats) {
  const group = new THREE.Group();
  const dark = mats.forPart('ignition-coil', 'darkPolymer');
  const alum = mats.forPart('ignition-coil', 'castAluminium');
  const brass = mats.forPart('ignition-coil', 'brass');
  const copper = mats.forPart('ignition-coil', 'copper');

  // Sculpted cylindrical/finned ignition coil pack mounted on rear-intake bracket
  const coilBase = new THREE.Group();
  coilBase.position.set(-2.35, 2.18, -0.95);

  const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.56, 26), dark);
  coilBase.add(casing);

  // Cooling fin rings around coil housing
  for (const fy of [-0.14, -0.04, 0.06, 0.16]) {
    const fin = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.014, 8, 28).rotateX(Math.PI / 2), alum);
    fin.position.y = fy;
    coilBase.add(fin);
  }

  // Brass mounting clamp & 12V primary terminal studs
  const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.242, 0.242, 0.08, 26), brass);
  clamp.position.y = -0.18;
  coilBase.add(clamp);

  for (const dz of [-0.07, 0.07]) {
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 12), copper);
    stud.position.set(-0.12, 0.32, dz);
    coilBase.add(stud);
  }

  // 4 high-voltage output towers + smooth curved silicone HT leads to each spark plug top!
  const leadMeshes = [];
  const leadCurves = [];
  SPEC.CYL_X.forEach((cx, i) => {
    const towerX = 0.04 + (i % 2) * 0.10;
    const towerZ = -0.06 + Math.floor(i / 2) * 0.12;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.14, 16), dark);
    tower.position.set(towerX, 0.34, towerZ);
    coilBase.add(tower);

    const p0 = new THREE.Vector3(-2.35 + towerX, 2.58, -0.95 + towerZ);
    const p1 = new THREE.Vector3(-2.1 + i * 0.25, 2.86 + (3 - i) * 0.03, -0.68 - i * 0.04);
    const p2 = new THREE.Vector3(cx - 0.12, 2.84 + (3 - i) * 0.02, -0.22);
    const p3 = new THREE.Vector3(cx, 2.66, 0);
    const p4 = new THREE.Vector3(cx, 2.52, 0);
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3, p4]);
    leadCurves.push(curve);

    const lead = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.024, 10, false), dark);
    group.add(lead);
    leadMeshes.push(lead);

    // Rubber spark-plug cap boot gripping top of ceramic insulator
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.064, 0.16, 16), dark);
    boot.position.set(cx, 2.52, 0);
    group.add(boot);
  });

  group.add(coilBase);
  tagPart(group, 'ignition-coil');
  return { group, leadMeshes, leadCurves };
}

// ============================================================================
// 13. FUEL INJECTORS & FUEL RAIL (x4 angled injectors + stainless rail + brass regulator)
// ============================================================================
function buildInjectors(mats) {
  const group = new THREE.Group();
  const railSteel = mats.forPart('injectors', 'polishedSteel');
  const brass = mats.forPart('injectors', 'brass');
  const dark = mats.forPart('injectors', 'darkPolymer');

  // Horizontal fuel rail running along intake side above the injectors
  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.056, 4.08, 22).rotateZ(Math.PI / 2),
    railSteel
  );
  rail.position.set(-0.08, 2.22, -0.98);
  group.add(rail);

  // Turned brass fuel pressure regulator drum at rear end of fuel rail
  const regPts = [
    new THREE.Vector2(0.001, 0.16),
    new THREE.Vector2(0.09, 0.16),
    new THREE.Vector2(0.115, 0.12),
    new THREE.Vector2(0.115, 0.03),
    new THREE.Vector2(0.065, 0.0),
    new THREE.Vector2(0.001, 0.0)
  ];
  const reg = new THREE.Mesh(new THREE.LatheGeometry(regPts, 24).rotateZ(Math.PI / 2), brass);
  reg.position.set(-2.12, 2.22, -0.98);
  group.add(reg);

  const nozzleTips = [];

  for (const cx of SPEC.CYL_X) {
    const inj = new THREE.Group();
    // Angled into the intake port right above the inlet valve!
    inj.position.set(cx - 0.11, 1.98, -0.82);
    inj.rotation.x = -0.62; // tilts top back toward fuel rail, tip forward into intake port

    // Stainless lower nozzle tip
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.022, 0.18, 16), railSteel);
    tip.position.y = -0.18;
    inj.add(tip);

    // Warm brass sealing collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.10, 18), brass);
    collar.position.y = -0.06;
    inj.add(collar);

    // Sculpted dark solenoid body
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.056, 0.24, 18), dark);
    body.position.y = 0.09;
    inj.add(body);

    // Upper brass rail coupler
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.12, 16), brass);
    top.position.y = 0.24;
    inj.add(top);

    group.add(inj);
    // Approximate world-space nozzle spray origin inside intake port
    nozzleTips.push(new THREE.Vector3(cx - 0.11, 1.76, -0.66));
  }

  tagPart(group, 'injectors');
  return { group, nozzleTips };
}

// ============================================================================
// 14. INTAKE MANIFOLD & THROTTLE BODY (Swept runners + plenum + movable brass butterfly!)
// ============================================================================
function buildIntakeAndThrottle(mats) {
  const group = new THREE.Group();
  const alum = mats.forPart('throttle', 'castAluminium');
  const machined = mats.forPart('throttle', 'machinedAluminium');
  const brass = mats.forPart('throttle', 'brass');
  const steel = mats.forPart('throttle', 'forgedSteel');

  // 4 smoothly swept curved brushed-aluminium intake runners on the -Z side
  for (const cx of SPEC.CYL_X) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx - 0.11, 1.66, -0.46),
      new THREE.Vector3(cx - 0.11, 1.84, -0.96),
      new THREE.Vector3(cx - 0.06, 1.80, -1.36),
      new THREE.Vector3(cx - 0.04, 1.50, -1.52)
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.155, 18, false), alum));

    // Machined flange ring where runner meets plenum
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.165, 0.022, 10, 20).rotateX(Math.PI / 2),
      machined
    );
    collar.position.set(cx - 0.04, 1.54, -1.52);
    group.add(collar);
  }

  // Sculpted cylindrical intake plenum chamber with rounded domes at both ends
  const plenum = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 3.62, 12, 28).rotateZ(Math.PI / 2),
    alum
  );
  plenum.position.set(-0.08, 1.38, -1.52);
  group.add(plenum);

  // Machined Throttle Body at the front (+X) entrance of the plenum (cutaway front lip so brass plate is visible!)
  const tbGroup = new THREE.Group();
  tbGroup.position.set(2.14, 1.38, -1.52);

  // Turned bellmouth housing (open ended so you see right inside to the butterfly valve!)
  const tbPts = [
    new THREE.Vector2(0.19, -0.22),
    new THREE.Vector2(0.25, -0.22),
    new THREE.Vector2(0.26, 0.14),
    new THREE.Vector2(0.30, 0.24),
    new THREE.Vector2(0.25, 0.26),
    new THREE.Vector2(0.19, 0.18),
    new THREE.Vector2(0.19, -0.22)
  ];
  const tbHousing = new THREE.Mesh(new THREE.LatheGeometry(tbPts, 32).rotateZ(-Math.PI / 2), machined);
  tbGroup.add(tbHousing);

  // Pivoting brass butterfly throttle valve plate & spindle!
  const throttlePivot = new THREE.Group();
  throttlePivot.position.x = 0.04;
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.54, 14), steel);
  throttlePivot.add(spindle);

  const butterfly = new THREE.Mesh(
    new THREE.CylinderGeometry(0.182, 0.182, 0.022, 28).rotateZ(Math.PI / 2),
    brass
  );
  throttlePivot.add(butterfly);

  // External brass throttle quadrant cam lever on top of spindle
  const lever = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.03, 18, 1, false, 0, Math.PI * 1.1),
    brass
  );
  lever.position.y = 0.27;
  throttlePivot.add(lever);

  tbGroup.add(throttlePivot);
  group.add(tbGroup);

  tagPart(group, 'throttle');
  return { group, throttlePivot };
}

// ============================================================================
// 15. TIMING DRIVE (Crank sprocket + twin 2x spoked cam sprockets + brass idlers + moving toothed belt)
// ============================================================================
function buildTimingDrive(mats) {
  const root = new THREE.Group();
  const steel = mats.forPart('timing-drive', 'forgedSteel');
  const machined = mats.forPart('timing-drive', 'machinedAluminium');
  const brass = mats.forPart('timing-drive', 'brass');
  const rubber = mats.forPart('timing-drive', 'beltRubber');

  const tx = SPEC.TIMING_X;

  // Crankshaft toothed sprocket (20 teeth, radius 0.24)
  const crankSprocket = new THREE.Group();
  crankSprocket.position.set(tx, SPEC.Y_CRANK, 0);
  const cGear = makeGearGeometry(20, SPEC.R_CRANK_SPR, 0.195, 0.15, 0.09, 0, 0.01);
  cGear.rotateY(-Math.PI / 2);
  crankSprocket.add(new THREE.Mesh(cGear, steel));
  crankSprocket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.20, 20).rotateZ(Math.PI / 2), brass));
  // Subtle timing reference dot on crank sprocket
  const cDot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.19, 12).rotateZ(Math.PI / 2), brass);
  cDot.position.y = 0.16;
  crankSprocket.add(cDot);
  root.add(crankSprocket);

  // Twin Camshaft spoked toothed sprockets (40 teeth, radius 0.48 — EXACT 2:1 diameter ratio!)
  const camSprockets = [];
  const camGearGeo = makeGearGeometry(40, SPEC.R_CAM_SPR, 0.428, 0.14, 0.10, 5, 0.012);
  camGearGeo.rotateY(-Math.PI / 2);

  for (const cz of [SPEC.Z_CAM_IN, SPEC.Z_CAM_EX]) {
    const cg = new THREE.Group();
    cg.position.set(tx, SPEC.Y_CAM, cz);
    cg.add(new THREE.Mesh(camGearGeo, machined));
    cg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.19, 22).rotateZ(Math.PI / 2), brass));
    const bolt = makeHexBolt(0.055, 0.05, steel, brass);
    bolt.rotation.z = -Math.PI / 2;
    bolt.position.x = 0.09;
    cg.add(bolt);
    // Brass timing mark dot on rim so 1:2 speed vs crank sprocket is unmistakably clear!
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.18, 14).rotateZ(Math.PI / 2), brass);
    dot.position.y = 0.39;
    cg.add(dot);
    root.add(cg);
    camSprockets.push(cg);
  }

  // Brass tensioner & guide idler pulleys keeping the belt triangle taut
  const idlers = [];
  const idlerSpecs = [
    { y: 0.68, z: -0.45, r: 0.165 },
    { y: 0.76, z: 0.45, r: 0.155 }
  ];
  for (const id of idlerSpecs) {
    const g = new THREE.Group();
    g.position.set(tx, id.y, id.z);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(id.r, id.r, 0.15, 24).rotateZ(Math.PI / 2), brass));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(id.r + 0.024, id.r + 0.024, 0.022, 24).rotateZ(Math.PI / 2), steel).translateX(0.075));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(id.r + 0.024, id.r + 0.024, 0.022, 24).rotateZ(Math.PI / 2), steel).translateX(-0.075));
    const b = makeHexBolt(0.04, 0.04, steel);
    b.rotation.z = -Math.PI / 2;
    b.position.x = 0.08;
    g.add(b);
    root.add(g);
    idlers.push({ group: g, r: id.r });
  }

  // Closed smooth toothed timing belt path wrapping crank -> front idler -> ex cam -> in cam -> rear tensioner -> crank
  // Build clean outer path points in (y, z) around the sprockets!
  const beltPts = [];
  const pushArc = (cy, cz, r, aStart, aEnd, steps) => {
    for (let i = 0; i <= steps; i++) {
      const a = aStart + (aEnd - aStart) * (i / steps);
      beltPts.push(new THREE.Vector3(tx, cy + Math.cos(a) * r, cz + Math.sin(a) * r));
    }
  };
  const rC = SPEC.R_CRANK_SPR + 0.026;
  const rCam = SPEC.R_CAM_SPR + 0.026;
  // Angle a = 0 -> +Y, +PI/2 -> +Z, PI -> -Y, -PI/2 -> -Z
  // Wrap counter-clockwise in (Y,Z): bottom of crank -> right-side (+Z) up over ex cam -> across top to in cam -> left-side (-Z) down to crank
  pushArc(SPEC.Y_CRANK, 0, rC, Math.PI * 1.38, Math.PI * 0.62, 10);
  beltPts.push(new THREE.Vector3(tx, 0.76, 0.45 + 0.18)); // passes outside +Z idler
  pushArc(SPEC.Y_CAM, SPEC.Z_CAM_EX, rCam, Math.PI * 0.62, 0.02, 10);
  pushArc(SPEC.Y_CAM, SPEC.Z_CAM_IN, rCam, -0.02, -Math.PI * 0.62, 10);
  beltPts.push(new THREE.Vector3(tx, 0.68, -0.45 - 0.19)); // passes outside -Z tensioner

  const beltCurve = new THREE.CatmullRomCurve3(beltPts, true, 'centripetal', 0.35);
  const beltLen = beltCurve.getLength();

  // Extrude rectangular belt band smoothly around the loop using Frenet frames
  const segs = 128;
  const halfW = 0.072;
  const thick = 0.032;
  const positions = [];
  const indices = [];
  const frames = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const p = beltCurve.getPointAt(u);
    const t = beltCurve.getTangentAt(u);
    // Outward normal in Y-Z plane (cross tangent with +X)
    const n = new THREE.Vector3(0, -t.z, t.y).normalize();
    // Ensure normal points outward from loop center (y = 1.1, z = 0)
    const toCenter = new THREE.Vector3(0, p.y - 1.1, p.z);
    if (n.dot(toCenter) < 0) n.negate();
    frames.push({ p, n });
    const v0 = [p.x - halfW, p.y, p.z];
    const v1 = [p.x + halfW, p.y, p.z];
    const v2 = [p.x + halfW, p.y + n.y * thick, p.z + n.z * thick];
    const v3 = [p.x - halfW, p.y + n.y * thick, p.z + n.z * thick];
    positions.push(...v0, ...v1, ...v2, ...v3);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 4, b = (i + 1) * 4;
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4;
      indices.push(a + k, b + k, b + k2, a + k, b + k2, a + k2);
    }
  }
  const beltGeo = new THREE.BufferGeometry();
  beltGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  beltGeo.setIndex(indices);
  beltGeo.computeVertexNormals();
  root.add(new THREE.Mesh(beltGeo, rubber));

  // Animated molded belt ribs / subtle bronze timing markers traveling along the belt loop!
  const ribCount = 54;
  const ribGeo = new THREE.CylinderGeometry(0.016, 0.016, halfW * 2.02, 8).rotateZ(Math.PI / 2);
  const ribInst = new THREE.InstancedMesh(ribGeo, rubber, ribCount);
  const markerInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.018, 0.018, halfW * 2.06, 8).rotateZ(Math.PI / 2),
    brass,
    6
  );
  root.add(ribInst, markerInst);

  const dummy = new THREE.Object3D();
  function updateBelt(crankRad) {
    // Linear distance traveled along belt equals crankRad * R_CRANK_SPR
    const dist = (crankRad * SPEC.R_CRANK_SPR) % beltLen;
    const uShift = ((dist / beltLen) % 1 + 1) % 1;
    for (let i = 0; i < ribCount; i++) {
      const u = (i / ribCount + uShift) % 1;
      const p = beltCurve.getPointAt(u);
      dummy.position.copy(p);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      ribInst.setMatrixAt(i, dummy.matrix);
    }
    ribInst.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + uShift) % 1;
      const p = beltCurve.getPointAt(u);
      const t = beltCurve.getTangentAt(u);
      const n = new THREE.Vector3(0, -t.z, t.y).normalize();
      if (n.dot(new THREE.Vector3(0, p.y - 1.1, p.z)) < 0) n.negate();
      dummy.position.set(p.x, p.y + n.y * (thick * 0.9), p.z + n.z * (thick * 0.9));
      dummy.updateMatrix();
      markerInst.setMatrixAt(i, dummy.matrix);
    }
    markerInst.instanceMatrix.needsUpdate = true;
  }
  updateBelt(0);

  tagPart(root, 'timing-drive');
  return { group: root, crankSprocket, camSprockets, idlers, updateBelt };
}

// ============================================================================
// MASTER BUILDER FOR CORE ENGINE
// ============================================================================
export function buildCoreEngine(mats) {
  const root = new THREE.Group();

  const crankshaft = buildCrankshaft(mats);
  const flywheel = buildFlywheel(mats);
  const starter = buildStarterMotor(mats);
  const cylinders = buildCylinders(mats);
  const block = buildBlock(mats);
  const head = buildCylinderHead(mats);
  const camIn = buildCamshaft(mats, true);
  const camEx = buildCamshaft(mats, false);
  const valves = buildValves(mats);
  const sparkPlugs = buildSparkPlugs(mats);
  const ignitionCoil = buildIgnitionCoil(mats);
  const injectors = buildInjectors(mats);
  const intake = buildIntakeAndThrottle(mats);
  const timing = buildTimingDrive(mats);

  // 4 pistons + 4 connecting rods
  const pistons = [];
  const conrods = [];
  SPEC.CYL_X.forEach(cx => {
    const p = buildPiston(mats);
    p.position.x = cx;
    root.add(p);
    pistons.push(p);

    const r = buildConRod(mats);
    r.position.x = cx;
    root.add(r);
    conrods.push(r);
  });

  // Cutaway front shell container (hidden when Cut open = ON)
  const frontCutawayGroup = new THREE.Group();
  frontCutawayGroup.add(
    cylinders.frontShellGroup,
    block.frontShellGroup,
    head.frontShellGroup
  );

  root.add(
    crankshaft,
    flywheel,
    starter.group,
    cylinders.permanentGroup,
    block.permanentGroup,
    head.permanentGroup,
    camIn,
    camEx,
    valves.group,
    sparkPlugs.group,
    ignitionCoil.group,
    injectors.group,
    intake.group,
    timing.group,
    frontCutawayGroup
  );

  return {
    root,
    crankshaft,
    flywheel,
    starter,
    pistons,
    conrods,
    camIn,
    camEx,
    valves: valves.assemblies,
    sparkTips: sparkPlugs.tipPositions,
    leadCurves: ignitionCoil.leadCurves,
    nozzleTips: injectors.nozzleTips,
    throttlePivot: intake.throttlePivot,
    timing,
    frontCutawayGroup
  };
}
