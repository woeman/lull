// Auxiliary engine systems and simplified museum drivetrain:
// cooling (water pump, thermostat, radiator, fan, hoses), exhaust & catalytic converter,
// exhibition cradles, clutch, gearbox, propshaft, differential and two wheels.
import * as THREE from '../../../../vendor/three/three.module.min.js';
import { SPEC, tagPart, roundedRectShape, makeGearGeometry, makeHexBolt } from './geometry-core.js';

// ============================================================================
// 1. COOLING SYSTEM: WATER PUMP, THERMOSTAT, RADIATOR, FAN & CURVED HOSES
// ============================================================================
function buildCoolingSystem(mats) {
  const root = new THREE.Group();

  // --- Water Pump (front-lower exhaust side of block, driven by crank accessory pulley) ---
  const pumpGroup = new THREE.Group();
  const pAlum = mats.forPart('water-pump', 'castAluminium');
  const pBrass = mats.forPart('water-pump', 'brass');
  const pSteel = mats.forPart('water-pump', 'forgedSteel');
  const pRubber = mats.forPart('water-pump', 'beltRubber');
  const pCut = mats.forPart('water-pump', 'cutawayFace');

  const wpPos = new THREE.Vector3(2.48, -0.14, 0.78);
  // Cast spiral volute housing (cutaway ring on front face to expose spinning brass impeller!)
  const volute = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.30, 0.22, 28).rotateZ(Math.PI / 2),
    pAlum
  );
  volute.position.copy(wpPos);
  pumpGroup.add(volute);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.032, 12, 28).rotateY(Math.PI / 2),
    pCut
  );
  rim.position.set(wpPos.x + 0.11, wpPos.y, wpPos.z);
  pumpGroup.add(rim);

  // Spinning 6-vane brass impeller + front accessory drive pulley
  const impeller = new THREE.Group();
  impeller.position.set(wpPos.x + 0.10, wpPos.y, wpPos.z);
  impeller.add(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.24, 18).rotateZ(Math.PI / 2), pSteel));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const vane = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRectShape(0.15, 0.032, 0.012), {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.005,
        bevelSegments: 2
      }),
      pBrass
    );
    vane.geometry.translate(0.08, 0, -0.03);
    vane.geometry.rotateY(-Math.PI / 2);
    vane.rotation.x = a;
    impeller.add(vane);
  }
  // Accessory pulley sitting cleanly ahead of timing belt plane (x = +2.80)
  const wpPulley = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.175, 0.09, 26).rotateZ(Math.PI / 2),
    pSteel
  );
  wpPulley.position.x = 0.22;
  impeller.add(wpPulley);
  const wpBolt = makeHexBolt(0.038, 0.04, pBrass);
  wpBolt.rotation.z = -Math.PI / 2;
  wpBolt.position.x = 0.27;
  impeller.add(wpBolt);
  pumpGroup.add(impeller);

  // Matching front crankshaft accessory pulley (x = +2.80, y = Y_CRANK, z = 0) + V-belt loop
  const crankAccPulley = new THREE.Group();
  crankAccPulley.position.set(2.80, SPEC.Y_CRANK, 0);
  crankAccPulley.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 28).rotateZ(Math.PI / 2), pSteel)
  );
  crankAccPulley.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 20).rotateZ(Math.PI / 2), pBrass)
  );
  pumpGroup.add(crankAccPulley);

  // Auxiliary V-belt wrapping crank accessory pulley <-> water pump pulley
  const auxPts = [];
  const aVec = new THREE.Vector2(wpPos.z, wpPos.y - SPEC.Y_CRANK);
  const baseAng = Math.atan2(aVec.y, aVec.x);
  for (let i = 0; i <= 10; i++) {
    const a = baseAng + Math.PI / 2 + (i / 10) * Math.PI;
    auxPts.push(new THREE.Vector3(2.80, SPEC.Y_CRANK + Math.sin(a) * 0.22, Math.cos(a) * 0.22));
  }
  for (let i = 0; i <= 10; i++) {
    const a = baseAng - Math.PI / 2 + (i / 10) * Math.PI;
    auxPts.push(new THREE.Vector3(2.80, wpPos.y + Math.sin(a) * 0.175, wpPos.z + Math.cos(a) * 0.175));
  }
  const auxCurve = new THREE.CatmullRomCurve3(auxPts, true);
  pumpGroup.add(new THREE.Mesh(new THREE.TubeGeometry(auxCurve, 44, 0.024, 8, true), pRubber));

  tagPart(pumpGroup, 'water-pump');
  root.add(pumpGroup);

  // --- Thermostat Housing (front-intake corner of cylinder head with visible brass wax valve) ---
  const thermGroup = new THREE.Group();
  const tAlum = mats.forPart('thermostat', 'castAluminium');
  const tBrass = mats.forPart('thermostat', 'brass');
  const tCopper = mats.forPart('thermostat', 'copper');
  const tCut = mats.forPart('thermostat', 'cutawayFace');

  const thPos = new THREE.Vector3(2.38, 1.72, -0.66);
  const thBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.22, 0.22, 24).rotateZ(Math.PI / 2),
    tAlum
  );
  thBase.position.copy(thPos);
  thermGroup.add(thBase);

  // Half-cutaway brass-lipped dome revealing internal copper wax capsule & spring!
  const thDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 24, 14, Math.PI * 0.65, Math.PI * 1.15),
    tAlum
  );
  thDome.material = tAlum.clone();
  thDome.material.side = THREE.DoubleSide;
  thDome.position.set(thPos.x + 0.10, thPos.y, thPos.z);
  thermGroup.add(thDome);

  const thRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.185, 0.018, 8, 22).rotateY(Math.PI / 2),
    tCut
  );
  thRing.position.set(thPos.x + 0.10, thPos.y, thPos.z);
  thermGroup.add(thRing);

  const waxCapsule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.045, 0.20, 18).rotateZ(Math.PI / 2),
    tCopper
  );
  waxCapsule.position.set(thPos.x + 0.12, thPos.y, thPos.z);
  thermGroup.add(waxCapsule);

  const valveDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.025, 22).rotateZ(Math.PI / 2),
    tBrass
  );
  valveDisc.position.set(thPos.x + 0.18, thPos.y, thPos.z);
  thermGroup.add(valveDisc);

  tagPart(thermGroup, 'thermostat');
  root.add(thermGroup);

  // --- Radiator, Cooling Fan & Curved Hoses (frontmost at x = +4.18) ---
  const radGroup = new THREE.Group();
  const rAlum = mats.forPart('radiator', 'castAluminium');
  const rCore = mats.forPart('radiator', 'radiatorCore');
  const rBrass = mats.forPart('radiator', 'brass');
  const rDark = mats.forPart('radiator', 'darkCastIron');
  const rHose = mats.forPart('radiator', 'hoseRubber');
  const rSteel = mats.forPart('radiator', 'polishedSteel');

  const radX = 4.18;
  const radW = 2.15; // span along Z
  const radH = 1.90; // core height along Y
  const radY = 0.44; // vertical center

  // Curved bevelled upper & lower radiator header tanks
  const tankGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.28, 0.26, 0.10), {
    depth: radW + 0.12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3
  });
  tankGeo.translate(0, 0, -(radW + 0.12) / 2);

  const topTank = new THREE.Mesh(tankGeo, rDark);
  topTank.position.set(radX, radY + radH / 2 + 0.13, 0);
  const botTank = new THREE.Mesh(tankGeo, rDark);
  botTank.position.set(radX, radY - radH / 2 - 0.13, 0);
  radGroup.add(topTank, botTank);

  // Sculpted side end-frames connecting upper & lower tanks
  const sideGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.26, radH + 0.30, 0.05), {
    depth: 0.10,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2
  });
  sideGeo.translate(0, 0, -0.05);
  for (const sz of [-(radW / 2 + 0.05), radW / 2 + 0.05]) {
    const post = new THREE.Mesh(sideGeo, rAlum);
    post.position.set(radX, radY, sz);
    radGroup.add(post);
  }

  // Pressurized brass radiator filler neck & eared cap on top tank!
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.15, 22), rBrass);
  neck.position.set(radX, radY + radH / 2 + 0.32, 0.56);
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.055, 26), rBrass);
  capTop.position.set(radX, radY + radH / 2 + 0.41, 0.56);
  const capEar = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(0.36, 0.09, 0.04), {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2
    }).rotateX(Math.PI / 2),
    rBrass
  );
  capEar.position.set(radX, radY + radH / 2 + 0.435, 0.56);
  radGroup.add(neck, capTop, capEar);

  // Precision brazed-aluminium micro-louvred radiator core (replaces coarse wire grid!)
  const coreGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.16, radH - 0.02, 0.02), {
    depth: radW - 0.06,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2
  });
  coreGeo.translate(0, 0, -(radW - 0.06) / 2);
  const coreMesh = new THREE.Mesh(coreGeo, rCore);
  coreMesh.position.set(radX, radY, 0);
  radGroup.add(coreMesh);

  // Subtle brass header seam trims where core meets upper & lower tanks
  for (const ty of [radY + radH / 2, radY - radH / 2]) {
    const seam = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRectShape(0.30, 0.035, 0.014), {
        depth: radW + 0.08,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 2
      }),
      rBrass
    );
    seam.geometry.translate(0, 0, -(radW + 0.08) / 2);
    seam.position.set(radX, ty, 0);
    radGroup.add(seam);
  }

  // Circular bellmouth fan shroud + spinning 6-blade curved aerofoil cooling fan
  const shroudPts = [
    new THREE.Vector2(0.84, 0.0),
    new THREE.Vector2(0.90, 0.0),
    new THREE.Vector2(0.88, -0.24),
    new THREE.Vector2(0.81, -0.24),
    new THREE.Vector2(0.83, -0.02)
  ];
  const shroud = new THREE.Mesh(new THREE.LatheGeometry(shroudPts, 42).rotateZ(Math.PI / 2), rDark);
  shroud.position.set(radX - 0.18, radY, 0);
  radGroup.add(shroud);

  // Fan mounting spider arms (3 sleek struts)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 10), rDark);
    arm.position.set(radX - 0.34, radY + Math.cos(a) * 0.42, Math.sin(a) * 0.42);
    arm.rotation.x = a;
    radGroup.add(arm);
  }

  const fanGroup = new THREE.Group();
  fanGroup.position.set(radX - 0.28, radY, 0);
  fanGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.15, 24).rotateZ(Math.PI / 2), rDark));
  fanGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.18, 18).rotateZ(Math.PI / 2), rBrass));

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0.14);
  bladeShape.bezierCurveTo(0.11, 0.34, 0.16, 0.62, 0.07, 0.76);
  bladeShape.quadraticCurveTo(0.0, 0.80, -0.08, 0.75);
  bladeShape.bezierCurveTo(-0.13, 0.56, -0.09, 0.30, -0.03, 0.14);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2
  });
  bladeGeo.translate(0, 0, -0.012);
  bladeGeo.rotateY(0.45); // authentic aerodynamic pitch angle!

  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group();
    holder.rotation.x = (i / 6) * Math.PI * 2;
    const b = new THREE.Mesh(bladeGeo, rAlum);
    holder.add(b);
    fanGroup.add(holder);
  }
  radGroup.add(fanGroup);

  // Sculpted curved upper hot coolant hose (Thermostat -> Upper Radiator Tank)
  const upperHoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(thPos.x + 0.18, thPos.y, thPos.z),
    new THREE.Vector3(2.96, 1.80, -0.78),
    new THREE.Vector3(3.56, 1.66, -0.76),
    new THREE.Vector3(radX - 0.10, radY + radH / 2 + 0.12, -0.68)
  ]);
  radGroup.add(new THREE.Mesh(new THREE.TubeGeometry(upperHoseCurve, 30, 0.088, 16, false), rHose));

  // Sculpted curved lower cooled return hose (Lower Radiator Tank -> Water Pump)
  const lowerHoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(radX - 0.10, radY - radH / 2 - 0.10, 0.74),
    new THREE.Vector3(3.55, -0.62, 0.94),
    new THREE.Vector3(2.94, -0.34, 0.94),
    new THREE.Vector3(wpPos.x + 0.05, wpPos.y - 0.04, wpPos.z + 0.12)
  ]);
  radGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lowerHoseCurve, 30, 0.088, 16, false), rHose));

  // Stainless hose clamp rings at hose ends
  for (const [curve, u] of [[upperHoseCurve, 0.07], [upperHoseCurve, 0.93], [lowerHoseCurve, 0.07], [lowerHoseCurve, 0.93]]) {
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.014, 8, 20), rSteel);
    clamp.position.copy(p);
    clamp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), t);
    radGroup.add(clamp);
  }

  tagPart(radGroup, 'radiator');
  root.add(radGroup);

  return {
    group: root,
    radGroup,
    impeller,
    crankAccPulley,
    fanGroup,
    upperHoseCurve,
    lowerHoseCurve,
    radX,
    radY,
    radH,
    radW
  };
}

// ============================================================================
// 2. EXHAUST MANIFOLD, PIPE & CATALYTIC CONVERTER (with ceramic honeycomb cutaway)
// ============================================================================
function buildExhaustAndCatalytic(mats) {
  const root = new THREE.Group();
  const upperHeadersGroup = new THREE.Group(); // hidden when Cut open = ON so cylinder cutaway is 100% clear!
  const portStubsGroup = new THREE.Group();    // always visible clean sectioned exhaust ports at head!
  const lowerPipeGroup = new THREE.Group();
  const catGroup = new THREE.Group();

  const bronze = mats.forPart('exhaust', 'exhaustBronze', { thermal: true });
  const steel = mats.forPart('exhaust', 'forgedSteel');
  const cutaway = mats.forPart('exhaust', 'cutawayFace');

  const catSteel = mats.forPart('catalytic', 'machinedAluminium', { thermal: true });
  const catBronze = mats.forPart('catalytic', 'exhaustBronze', { thermal: true });
  const catHoney = mats.forPart('catalytic', 'honeycomb');
  const catCut = mats.forPart('catalytic', 'cutawayFace');

  // Flush recessed exhaust valve seat rings (never protrude in front of Cylinder 1 combustion view!)
  // Full sweeping 4-into-1 curved bronze headers live in upperHeadersGroup (visible in "whole", open in "cut-open").
  for (const cx of SPEC.CYL_X) {
    const seatRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.155, 0.016, 10, 24).rotateX(Math.PI / 2 - SPEC.VALVE_TILT),
      cutaway
    );
    seatRing.position.set(cx + 0.11, 1.50, 0.20);
    portStubsGroup.add(seatRing);

    // Sweeping 4-into-1 curved exhaust header runner (visible in "whole" mode!)
    const headerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx + 0.11, 1.50, 0.68),
      new THREE.Vector3(cx + 0.08, 1.32, 1.12),
      new THREE.Vector3(cx - 0.30, 0.44, 1.28),
      new THREE.Vector3(-1.82, -0.44, 1.22),
      new THREE.Vector3(-2.36, -0.58, 1.16)
    ]);
    upperHeadersGroup.add(new THREE.Mesh(new THREE.TubeGeometry(headerCurve, 30, 0.122, 18, false), bronze));
  }

  // Collector flange & exhaust downpipe leading into the catalytic converter
  const collectorFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.08, 22).rotateZ(Math.PI / 2),
    steel
  );
  collectorFlange.position.set(-2.38, -0.58, 1.16);
  lowerPipeGroup.add(collectorFlange);

  const midPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.38, -0.58, 1.16),
    new THREE.Vector3(-2.72, -0.62, 1.16),
    new THREE.Vector3(-3.04, -0.62, 1.16)
  ]);
  lowerPipeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(midPipeCurve, 16, 0.13, 18, false), bronze));

  // Tailpipe exiting rear of catalytic converter
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.72, -0.62, 1.16),
    new THREE.Vector3(-5.24, -0.60, 1.14),
    new THREE.Vector3(-5.78, -0.58, 1.10)
  ]);
  lowerPipeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 20, 0.12, 18, false), bronze));
  const tailTip = new THREE.Mesh(
    new THREE.TorusGeometry(0.122, 0.018, 10, 24).rotateY(Math.PI / 2),
    steel
  );
  tailTip.position.set(-5.78, -0.58, 1.10);
  lowerPipeGroup.add(tailTip);

  // --- Catalytic Converter (x = -3.88, y = -0.62, z = +1.16) with ceramic honeycomb cutaway! ---
  const catX = -3.88, catY = -0.62, catZ = 1.16;
  const catOuterShell = new THREE.Group();

  // Tapered front & rear stainless cones
  const coneF = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.31, 0.34, 30).rotateZ(-Math.PI / 2), catSteel);
  coneF.position.set(catX + 0.67, catY, catZ);
  const coneR = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.125, 0.34, 30).rotateZ(-Math.PI / 2), catSteel);
  coneR.position.set(catX - 0.67, catY, catZ);
  catGroup.add(coneF, coneR);

  // Back 220-deg brushed-stainless canister shell (always visible, leaving a crisp museum cutaway window on +Z!)
  const catBodyBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 1.02, 32, 1, true, Math.PI * 0.22, Math.PI * 1.56).rotateZ(Math.PI / 2),
    catSteel
  );
  catBodyBack.material = catSteel.clone();
  catBodyBack.material.side = THREE.DoubleSide;
  catBodyBack.position.set(catX, catY, catZ);
  catGroup.add(catBodyBack);

  // Front closing stainless cover (visible in "whole", opens in "cut-open" / "catalytic"!)
  const catBodyFront = new THREE.Mesh(
    new THREE.CylinderGeometry(0.312, 0.312, 1.02, 24, 1, false, -Math.PI * 0.22, Math.PI * 0.44).rotateZ(Math.PI / 2),
    catSteel
  );
  catBodyFront.position.set(catX, catY, catZ);
  catOuterShell.add(catBodyFront);
  catGroup.add(catOuterShell);

  // Heat-shield end rings
  for (const dx of [-0.50, 0.50]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.312, 0.02, 10, 32).rotateY(Math.PI / 2), catCut);
    r.position.set(catX + dx, catY, catZ);
    catGroup.add(r);
  }

  // Coated Ceramic Honeycomb Monolith visible right inside the catalytic converter window!
  const honeyBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.265, 0.88, 30).rotateZ(Math.PI / 2),
    catHoney
  );
  honeyBody.position.set(catX, catY, catZ);
  catGroup.add(honeyBody);

  // Oxygen sensor boss with brass hex nut upstream of catalytic converter
  const o2 = makeHexBolt(0.048, 0.14, catBronze, catSteel);
  o2.position.set(-2.82, -0.49, 1.16);
  catGroup.add(o2);

  tagPart(upperHeadersGroup, 'exhaust');
  tagPart(portStubsGroup, 'exhaust');
  tagPart(lowerPipeGroup, 'exhaust');
  tagPart(catGroup, 'catalytic');

  root.add(upperHeadersGroup, portStubsGroup, lowerPipeGroup, catGroup);
  return { group: root, upperHeadersGroup, lowerPipeGroup, catGroup, catOuterShell, tailTipPos: new THREE.Vector3(-5.80, -0.58, 1.10) };
}

// ============================================================================
// 3. SIMPLIFIED MUSEUM DRIVETRAIN: CLUTCH, GEARBOX, PROPSHAFT, DIFFERENTIAL & 2 WHEELS
// ============================================================================
function buildDrivetrain(mats) {
  const root = new THREE.Group();
  const yAxis = SPEC.Y_CRANK; // -0.85, coaxial with crankshaft & flywheel!

  // --- Clutch & Gearbox (x = -2.78 to -4.78) ---
  const gbGroup = new THREE.Group();
  const gbFrontCover = new THREE.Group();

  const gAlum = mats.forPart('gearbox', 'castAluminium');
  const gSteel = mats.forPart('gearbox', 'forgedSteel');
  const gPol = mats.forPart('gearbox', 'polishedSteel');
  const gBrass = mats.forPart('gearbox', 'brass');
  const gDark = mats.forPart('gearbox', 'darkCastIron');
  const gCut = mats.forPart('gearbox', 'cutawayFace');

  // Clutch pressure plate & friction disc right behind the flywheel (x = -2.84)
  const clutchGroup = new THREE.Group();
  clutchGroup.position.set(-2.84, yAxis, 0);
  clutchGroup.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.10, 36).rotateZ(Math.PI / 2), gDark)
  );
  clutchGroup.add(
    new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 10, 32).rotateY(Math.PI / 2), gBrass)
  );
  gbGroup.add(clutchGroup);

  // Sculpted half-cutaway bell-housing funnel wrapping behind flywheel into gearbox
  const bellPts = [
    new THREE.Vector2(1.12, 0.0),
    new THREE.Vector2(1.12, 0.12),
    new THREE.Vector2(0.86, 0.42),
    new THREE.Vector2(0.62, 0.62),
    new THREE.Vector2(0.54, 0.62),
    new THREE.Vector2(0.54, 0.52),
    new THREE.Vector2(0.80, 0.36),
    new THREE.Vector2(1.04, 0.08),
    new THREE.Vector2(1.04, 0.0)
  ];
  const bellBack = new THREE.Mesh(
    new THREE.LatheGeometry(bellPts, 32, Math.PI * 0.12, Math.PI * 1.18).rotateZ(Math.PI / 2),
    gAlum
  );
  bellBack.position.set(-2.66, yAxis, 0);
  gbGroup.add(bellBack);

  const bellFront = new THREE.Mesh(
    new THREE.LatheGeometry(bellPts, 24, -Math.PI * 0.70, Math.PI * 0.82).rotateZ(Math.PI / 2),
    gAlum
  );
  bellFront.position.set(-2.66, yAxis, 0);
  gbFrontCover.add(bellFront);

  // Tapered cast-aluminium gearbox case (rear half always visible; front half cuts open!)
  const caseBackShape = roundedRectShape(1.52, 1.10, 0.24);
  const caseBackGeo = new THREE.ExtrudeGeometry(caseBackShape, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 3
  });
  caseBackGeo.translate(-4.02, yAxis - 0.12, -0.54);
  gbGroup.add(new THREE.Mesh(caseBackGeo, gAlum));

  const caseCutEdge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(1.48, 1.06, 0.22), { depth: 0.03, bevelEnabled: false }),
    gCut
  );
  caseCutEdge.position.set(-4.02, yAxis - 0.12, -0.02);
  gbGroup.add(caseCutEdge);

  const caseFrontGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.52, 1.10, 0.24), {
    depth: 0.50,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 3
  });
  caseFrontGeo.translate(-4.02, yAxis - 0.12, 0.02);
  gbFrontCover.add(new THREE.Mesh(caseFrontGeo, gAlum));

  // External cooling ribs on front gearbox cover
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.92, 10), gAlum);
    rib.position.set(-3.55 - i * 0.30, yAxis - 0.12, 0.56);
    gbFrontCover.add(rib);
  }
  gbGroup.add(gbFrontCover);

  // Internal gearbox shafts & 3 meshing brass/steel gear pairs!
  // Input shaft (coaxial with crank at y = yAxis, x = -2.85 to -3.62)
  const gbInputShaft = new THREE.Group();
  gbInputShaft.position.set(-3.45, yAxis, 0);
  gbInputShaft.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.02, 20).rotateZ(Math.PI / 2), gPol));
  const gIn = makeGearGeometry(18, 0.24, 0.195, 0.16, 0.085, 0, 0.01);
  gIn.rotateY(-Math.PI / 2);
  const gInMesh = new THREE.Mesh(gIn, gSteel);
  gInMesh.position.x = -0.14;
  gbInputShaft.add(gInMesh);
  gbGroup.add(gbInputShaft);

  // Layshaft / Countershaft below main axis (y = yAxis - 0.48, turns opposite direction!)
  const gbLayShaft = new THREE.Group();
  gbLayShaft.position.set(-4.04, yAxis - 0.48, 0);
  gbLayShaft.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.30, 20).rotateZ(Math.PI / 2), gPol));
  const laySpecs = [
    { x: 0.45, t: 24, rO: 0.28, rR: 0.235, mat: gBrass },  // meshes with input gear (r=0.24 + 0.28 = 0.52 ≈ 0.48 pitch!)
    { x: 0.02, t: 20, rO: 0.24, rR: 0.198, mat: gSteel },
    { x: -0.38, t: 15, rO: 0.19, rR: 0.150, mat: gBrass }
  ];
  for (const s of laySpecs) {
    const gg = makeGearGeometry(s.t, s.rO, s.rR, 0.16, 0.075, 0, 0.01);
    gg.rotateY(-Math.PI / 2);
    const gm = new THREE.Mesh(gg, s.mat);
    gm.position.x = s.x;
    gbLayShaft.add(gm);
  }
  gbGroup.add(gbLayShaft);

  // Output shaft (coaxial with main axis at y = yAxis, x = -3.76 to -4.84)
  const gbOutputShaft = new THREE.Group();
  gbOutputShaft.position.set(-4.30, yAxis, 0);
  gbOutputShaft.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.18, 20).rotateZ(Math.PI / 2), gPol));
  const outSpecs = [
    { x: 0.28, t: 22, rO: 0.26, rR: 0.215, mat: gBrass },
    { x: -0.12, t: 26, rO: 0.31, rR: 0.265, mat: gSteel }
  ];
  for (const s of outSpecs) {
    const gg = makeGearGeometry(s.t, s.rO, s.rR, 0.16, 0.085, 0, 0.01);
    gg.rotateY(-Math.PI / 2);
    const gm = new THREE.Mesh(gg, s.mat);
    gm.position.x = s.x;
    gbOutputShaft.add(gm);
  }
  gbGroup.add(gbOutputShaft);

  // Propshaft connecting gearbox output to rear differential (x = -4.84 to -6.18)
  const propshaft = new THREE.Group();
  propshaft.position.set(-5.52, yAxis, 0);
  propshaft.add(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.32, 22).rotateZ(Math.PI / 2), gSteel));
  for (const ux of [0.62, -0.62]) {
    const uJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 16).rotateZ(Math.PI / 2), gBrass);
    uJoint.position.x = ux;
    propshaft.add(uJoint);
  }
  gbGroup.add(propshaft);

  tagPart(gbGroup, 'gearbox');
  root.add(gbGroup);

  // --- Rear Differential (x = -6.58, y = -0.85, z = 0) ---
  const diffGroup = new THREE.Group();
  const diffFrontCover = new THREE.Group();
  const dIron = mats.forPart('differential', 'darkCastIron');
  const dBrass = mats.forPart('differential', 'brass');
  const dSteel = mats.forPart('differential', 'forgedSteel');
  const dPol = mats.forPart('differential', 'polishedSteel');
  const dCut = mats.forPart('differential', 'cutawayFace');

  const diffX = -6.58;
  // Sculpted pumpkin housing (rear hemisphere always on; front half opens in cutaway!)
  const diffBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 30, 20, Math.PI, Math.PI),
    dIron
  );
  diffBack.material = dIron.clone();
  diffBack.material.side = THREE.DoubleSide;
  diffBack.position.set(diffX, yAxis, 0);
  diffGroup.add(diffBack);

  const diffRim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.025, 10, 32), dCut);
  diffRim.position.set(diffX, yAxis, 0);
  diffGroup.add(diffRim);

  const diffCover = new THREE.Mesh(
    new THREE.SphereGeometry(0.545, 28, 18, 0, Math.PI),
    dIron
  );
  diffCover.position.set(diffX, yAxis, 0);
  diffFrontCover.add(diffCover);
  // Cover bolts
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const b = makeHexBolt(0.028, 0.032, dSteel, dBrass);
    b.rotation.x = Math.PI / 2;
    b.position.set(diffX + Math.cos(a) * 0.56, yAxis + Math.sin(a) * 0.56, 0.04);
    diffFrontCover.add(b);
  }
  diffGroup.add(diffFrontCover);

  // Input bevel pinion gear (spins around X with propshaft)
  const diffPinion = new THREE.Group();
  diffPinion.position.set(diffX + 0.36, yAxis, 0);
  const pGear = makeGearGeometry(12, 0.16, 0.115, 0.15, 0.05, 0, 0.01);
  pGear.rotateY(-Math.PI / 2);
  diffPinion.add(new THREE.Mesh(pGear, dSteel));
  diffGroup.add(diffPinion);

  // Brass Crown / Ring Gear & Spider Carrier Cage (spins around Z axle axis!)
  const diffCarrier = new THREE.Group();
  diffCarrier.position.set(diffX, yAxis, 0);
  const crownGeo = makeGearGeometry(32, 0.42, 0.365, 0.11, 0.22, 0, 0.012);
  const crownMesh = new THREE.Mesh(crownGeo, dBrass);
  crownMesh.position.z = -0.14;
  diffCarrier.add(crownMesh);

  // Internal spider bevel gears inside carrier
  for (const sy of [-0.14, 0.14]) {
    const spider = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.065, 0.07, 14), dSteel);
    spider.position.y = sy;
    if (sy < 0) spider.rotation.x = Math.PI;
    diffCarrier.add(spider);
  }
  const spiderPin = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.36, 12), dPol);
  diffCarrier.add(spiderPin);
  diffGroup.add(diffCarrier);

  // Axle housing tubes extending left & right from differential
  for (const sz of [-1, 1]) {
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.135, 1.15, 22).rotateX(Math.PI / 2),
      dIron
    );
    tube.position.set(diffX, yAxis, sz * 0.96);
    diffGroup.add(tube);
  }

  tagPart(diffGroup, 'differential');
  root.add(diffGroup);

  // --- Half-shafts & Two Sculpted 5-Spoke Museum Driving Wheels (z = ±1.78, resting on FLOOR_Y) ---
  const wheelsRoot = new THREE.Group();
  const wAlum = mats.forPart('wheels', 'machinedAluminium');
  const wBrass = mats.forPart('wheels', 'brass');
  const wSteel = mats.forPart('wheels', 'polishedSteel');
  const wTyre = mats.forPart('wheels', 'tyreRubber');
  const wIron = mats.forPart('wheels', 'darkCastIron');

  const wheelGroups = [];
  // Smooth tyre + rim cross-section lathe profile rotated around Z (outer radius = 1.11 -> touches FLOOR_Y = -1.96!)
  const rOuter = 1.11;
  const rRim = 0.69;
  const tyrePts = [
    new THREE.Vector2(rRim, -0.22),
    new THREE.Vector2(rRim + 0.12, -0.27),
    new THREE.Vector2(rOuter - 0.08, -0.26),
    new THREE.Vector2(rOuter, -0.18),
    new THREE.Vector2(rOuter, 0.18),
    new THREE.Vector2(rOuter - 0.08, 0.26),
    new THREE.Vector2(rRim + 0.12, 0.27),
    new THREE.Vector2(rRim, 0.22)
  ];
  const tyreGeo = new THREE.LatheGeometry(tyrePts, 48);
  tyreGeo.rotateX(Math.PI / 2);

  const rimGeo = new THREE.CylinderGeometry(rRim, rRim, 0.42, 42, 1, true).rotateX(Math.PI / 2);
  const rimLipGeo = new THREE.TorusGeometry(rRim, 0.032, 12, 42);
  const spokeShape = new THREE.Shape();
  spokeShape.moveTo(-0.075, 0.16);
  spokeShape.lineTo(0.075, 0.16);
  spokeShape.lineTo(0.052, rRim - 0.03);
  spokeShape.lineTo(-0.052, rRim - 0.03);
  spokeShape.closePath();
  const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2
  });
  spokeGeo.translate(0, 0, -0.03);

  for (const side of [-1, 1]) {
    const wz = side * 1.78;
    const wg = new THREE.Group();
    wg.position.set(diffX, yAxis, wz);

    // Axle shaft connecting wheel hub to differential
    const axle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.66, 18).rotateX(Math.PI / 2),
      wSteel
    );
    axle.position.z = -side * 0.42;
    wg.add(axle);

    // Brake disc rotor inboard of wheel
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.045, 36).rotateX(Math.PI / 2),
      wIron
    );
    disc.position.z = -side * 0.24;
    wg.add(disc);

    // Sculpted dark-iron brake caliper hugging the brake rotor
    const cal = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRectShape(0.24, 0.34, 0.08), {
        depth: 0.13,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.015,
        bevelSegments: 2
      }),
      wBrass
    );
    cal.position.set(0.32, 0.12, -side * 0.30);
    wg.add(cal);

    // Smooth curved tyre + brushed alloy barrel & lip
    wg.add(new THREE.Mesh(tyreGeo, wTyre));
    const rimMesh = new THREE.Mesh(rimGeo, wAlum);
    rimMesh.material = wAlum.clone();
    rimMesh.material.side = THREE.DoubleSide;
    wg.add(rimMesh);

    for (const lz of [-0.21, 0.21]) {
      const lip = new THREE.Mesh(rimLipGeo, wAlum);
      lip.position.z = lz;
      wg.add(lip);
    }

    // 5 sculpted spokes + central hub + brass center-lock nut + 5 lug bolts
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(spokeGeo, wAlum);
      sp.position.z = side * 0.12;
      sp.rotation.z = (i / 5) * Math.PI * 2;
      wg.add(sp);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.18, 24).rotateX(Math.PI / 2), wAlum);
    hub.position.z = side * 0.10;
    wg.add(hub);

    const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.095, 0.22, 20).rotateX(Math.PI / 2), wBrass);
    centerCap.position.z = side * 0.11;
    wg.add(centerCap);

    wheelsRoot.add(wg);
    wheelGroups.push(wg);
  }

  tagPart(wheelsRoot, 'wheels');
  root.add(wheelsRoot);

  return {
    group: root,
    gbFrontCover,
    diffFrontCover,
    clutchGroup,
    gbInputShaft,
    gbLayShaft,
    gbOutputShaft,
    propshaft,
    diffPinion,
    diffCarrier,
    wheelGroups
  };
}

// ============================================================================
// 4. SLEEK MUSEUM DISPLAY CRADLES (Grounds the engine & radiator on FLOOR_Y)
// ============================================================================
function buildMuseumStands(mats) {
  const group = new THREE.Group();
  const iron = mats.base.standIron;
  const brass = mats.base.brass;

  const makeStanchion = (x, topY, zSpan) => {
    const h = topY - SPEC.FLOOR_Y;
    const baseGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.32, zSpan + 0.44, 0.12), {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2
    });
    baseGeo.rotateX(Math.PI / 2);
    const foot = new THREE.Mesh(baseGeo, iron);
    foot.position.set(x, SPEC.FLOOR_Y + 0.055, 0);
    foot.receiveShadow = true;
    foot.castShadow = true;
    group.add(foot);

    for (const sz of [-zSpan / 2, zSpan / 2]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.072, h, 18), iron);
      leg.position.set(x, SPEC.FLOOR_Y + h / 2, sz);
      leg.castShadow = true;
      leg.receiveShadow = true;
      group.add(leg);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.04, 18), brass);
      collar.position.set(x, SPEC.FLOOR_Y + 0.08, sz);
      group.add(collar);

      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.05, 18), brass);
      pad.position.set(x, topY - 0.02, sz);
      group.add(pad);
    }
  };

  // Front engine mount cradle, rear block cradle, gearbox cradle, and sturdy radiator cradle
  makeStanchion(1.55, -1.36, 1.24);
  makeStanchion(-1.60, -1.56, 1.24);
  makeStanchion(-4.02, -1.50, 0.88);
  makeStanchion(4.18, -0.66, 1.72);

  // Subtle dark-iron museum subframe longitudinal rail tying the engine & radiator cradles together
  for (const sz of [-0.62, 0.62]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 5.78, 12).rotateZ(Math.PI / 2),
      iron
    );
    rail.position.set(1.28, SPEC.FLOOR_Y + 0.075, sz);
    group.add(rail);
  }

  return group;
}

export function buildAuxiliarySystems(mats) {
  const root = new THREE.Group();
  const cooling = buildCoolingSystem(mats);
  const exhaust = buildExhaustAndCatalytic(mats);
  const drivetrain = buildDrivetrain(mats);
  const stands = buildMuseumStands(mats);

  root.add(cooling.group, exhaust.group, drivetrain.group, stands);
  return { root, cooling, exhaust, drivetrain, stands };
}
