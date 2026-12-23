// Invisible-made-visible physical phenomena for the petrol engine cutaway:
// - Custom GLSL volumetric chamber gas & steady deflagration flame-front shader
//   (controlled burn expanding smoothly outward from the spark plug tip, F7!)
// - Branched crisp electric spark arc right across the spark-plug electrode gap
// - Silky intake air-fuel mist plumes + curved laminar intake & exhaust flow ribbons
// - Circulating coolant stream through radiator, water pump, block & thermostat
// - Subtle physical thermal glow in combustion & exhaust metal (zero neon)
import * as THREE from '../../../../vendor/three/three.module.min.js';
import { SPEC } from './geometry-core.js';
import { makeSoftParticleTexture } from './materials.js';

const COLOR_COOLANT_COLD = new THREE.Color(0x3a94b0);
const COLOR_COOLANT_HOT = new THREE.Color(0xc97b4b);

// Custom GLSL volumetric chamber shader:
// mode 0 = intake (cool swirling air-fuel blue)
// mode 1 = compression (densifying luminous steel-blue-silver under pent roof)
// mode 2 = power (steady deflagration flame front propagating downward from spark plug tip!)
// mode 3 = exhaust (warm smoky slate-grey swept upward toward exhaust valve)
const CHAMBER_VERT = `
varying vec3 vLocal;
varying vec3 vNormalView;
varying vec3 vViewDir;
void main() {
  vLocal = position; // local cylinder: y in [-0.5, +0.5], radius r in [0, R]
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const CHAMBER_FRAG = `
precision highp float;
uniform int uMode;
uniform float uPhase;      // 0..1 within current stroke
uniform float uBurnRadius; // 0..1.5 expanding deflagration front radius from spark plug
uniform float uOpacity;
uniform float uTime;
varying vec3 vLocal;
varying vec3 vNormalView;
varying vec3 vViewDir;

float wave3(vec3 p) {
  return sin(p.x * 7.5 + uTime * 2.1) * cos(p.y * 6.0 - uTime * 1.6) * sin(p.z * 7.5 + uTime * 1.4);
}

void main() {
  if (uOpacity <= 0.002) discard;

  // Soft edge feathering so the gas feels truly volumetric (never a hard glass cylinder!)
  float fresnel = abs(dot(normalize(vNormalView), normalize(vViewDir)));
  float edgeSoft = smoothstep(0.05, 0.62, fresnel);
  float y01 = clamp(vLocal.y + 0.5, 0.0, 1.0); // 0 = piston crown, 1 = combustion dome top
  float vFade = smoothstep(0.0, 0.14, y01) * smoothstep(1.0, 0.86, y01);
  float turb = 0.5 + 0.5 * wave3(vLocal * 2.6 + vec3(0.0, uPhase * 2.5, 0.0));

  vec3 col = vec3(0.32, 0.62, 0.88);
  float alpha = 0.0;

  if (uMode == 0) {
    // INTAKE: silky cool air-fuel steel-blue filling downward from the open inlet valve
    vec3 coolBlue = vec3(0.28, 0.60, 0.88);
    vec3 mistBlue = vec3(0.56, 0.82, 0.98);
    float topRich = mix(0.65, 1.15, y01);
    col = mix(coolBlue, mistBlue, turb * 0.55 + y01 * 0.25);
    alpha = (0.20 + 0.24 * turb) * topRich * (0.45 + 0.55 * edgeSoft);
  } else if (uMode == 1) {
    // COMPRESSION: trapped charge tightening & brightening toward top dead centre
    vec3 baseBlue = vec3(0.34, 0.66, 0.92);
    vec3 denseBlue = vec3(0.70, 0.88, 1.0);
    col = mix(baseBlue, denseBlue, uPhase * 0.72 + turb * 0.22);
    alpha = (0.28 + 0.34 * uPhase + 0.12 * turb) * (0.50 + 0.50 * edgeSoft);
  } else if (uMode == 2) {
    // POWER: controlled deflagration flame front expanding smoothly away from spark plug (0, +0.5, 0)!
    vec3 plugPos = vec3(0.0, 0.50, 0.0);
    vec3 delta = (vLocal - plugPos) * vec3(2.15, 1.05, 2.15);
    float dist = length(delta) - turb * 0.13;
    float front = smoothstep(uBurnRadius + 0.20, uBurnRadius - 0.10, dist);
    float frontBand = exp(-pow((dist - uBurnRadius) * 6.0, 2.0));

    // Unburned compressed blue charge ahead of the steady flame front (visibly shrinking as flame sweeps down!)
    vec3 unburned = vec3(0.48, 0.78, 0.98);
    // Incandescent steady flame core behind front -> golden-amber burn -> cools to burnt ochre
    vec3 coreHot = vec3(1.00, 0.93, 0.70);
    vec3 amberMid = vec3(0.95, 0.55, 0.16);
    vec3 deepEmber = vec3(0.70, 0.34, 0.14);

    float coolDown = smoothstep(0.24, 0.94, uPhase);
    vec3 burnedCol = mix(coreHot, amberMid, clamp(dist * 0.75 + coolDown * 0.78, 0.0, 1.0));
    burnedCol = mix(burnedCol, deepEmber, smoothstep(0.55, 1.0, uPhase));
    burnedCol += vec3(0.32, 0.22, 0.08) * frontBand * (1.0 - coolDown);

    col = mix(unburned, burnedCol, front);
    float burnAlpha = mix(0.34, 0.80 * (1.0 - 0.38 * coolDown), front) + frontBand * 0.28 * (1.0 - coolDown);
    alpha = burnAlpha * (0.52 + 0.48 * edgeSoft);
  } else {
    // EXHAUST: warm smoky slate-copper spent gas rising out of the cylinder
    vec3 smokeDark = vec3(0.46, 0.43, 0.41);
    vec3 smokeWarm = vec3(0.68, 0.58, 0.49);
    col = mix(smokeDark, smokeWarm, turb * 0.5 + y01 * 0.35);
    alpha = (0.34 * (1.0 - uPhase * 0.62) + 0.10 * turb) * (0.45 + 0.55 * edgeSoft);
  }

  gl_FragColor = vec4(col, clamp(alpha * vFade * uOpacity, 0.0, 0.86));
}
`;

export function createEngineEffects(mats, core, aux) {
  const root = new THREE.Group();
  const softTex = makeSoftParticleTexture();

  // ============================================================================
  // 1. FOUR-CYLINDER VOLUMETRIC CHAMBER SHADER + SPARK ARCS + EXPANDING CORE GLOW
  // ============================================================================
  const cylFX = [];
  const cylVolGeo = new THREE.CylinderGeometry(SPEC.R_BORE - 0.028, SPEC.R_BORE - 0.028, 1.0, 36, 12, false);

  SPEC.CYL_X.forEach((cx, i) => {
    const isHero = i === 0;

    const gasMat = new THREE.ShaderMaterial({
      vertexShader: CHAMBER_VERT,
      fragmentShader: CHAMBER_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMode: { value: 0 },
        uPhase: { value: 0 },
        uBurnRadius: { value: 0 },
        uOpacity: { value: 0 },
        uTime: { value: 0 }
      }
    });
    const gasMesh = new THREE.Mesh(cylVolGeo, gasMat);
    gasMesh.position.x = cx;
    gasMesh.renderOrder = 3;
    root.add(gasMesh);

    // Soft incandescent glow sprite right around the spark plug electrode during ignition
    const sparkGlowMat = new THREE.SpriteMaterial({
      map: softTex,
      color: 0xf4f8ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sparkGlow = new THREE.Sprite(sparkGlowMat);
    sparkGlow.position.set(cx, 1.555, 0.02);
    sparkGlow.scale.set(0.32, 0.32, 1);
    sparkGlow.renderOrder = 7;
    root.add(sparkGlow);

    // Secondary warm amber flame-birth halo right below spark plug tip
    const ignitionHaloMat = new THREE.SpriteMaterial({
      map: softTex,
      color: 0xffc86b,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const ignitionHalo = new THREE.Sprite(ignitionHaloMat);
    ignitionHalo.position.set(cx, 1.50, 0.02);
    ignitionHalo.scale.set(0.42, 0.34, 1);
    ignitionHalo.renderOrder = 6;
    root.add(ignitionHalo);

    // Crisp branched electric spark arc jumping the spark plug gap (center tip to J-electrode!)
    const arcCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.036, 0.0),
      new THREE.Vector3(0.018, 0.015, 0.012),
      new THREE.Vector3(-0.015, -0.008, 0.010),
      new THREE.Vector3(0.013, -0.030, 0.006),
      new THREE.Vector3(-0.002, -0.052, 0.0)
    ]);
    const arcCurve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.032, 0.0),
      new THREE.Vector3(-0.022, 0.009, 0.015),
      new THREE.Vector3(0.010, -0.018, 0.012),
      new THREE.Vector3(-0.002, -0.048, 0.0)
    ]);
    const sparkArcMat = new THREE.MeshBasicMaterial({
      color: 0xf4faff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sparkArc = new THREE.Group();
    sparkArc.position.set(cx, 1.565, 0.008);
    sparkArc.add(
      new THREE.Mesh(new THREE.TubeGeometry(arcCurve1, 14, 0.011, 6, false), sparkArcMat),
      new THREE.Mesh(new THREE.TubeGeometry(arcCurve2, 12, 0.007, 6, false), sparkArcMat)
    );
    sparkArc.renderOrder = 8;
    root.add(sparkArc);

    let light = null;
    if (isHero) {
      light = new THREE.PointLight(0xffb454, 0, 3.6, 2.0);
      light.position.set(cx, 1.32, 0.28);
      root.add(light);
    }

    cylFX.push({
      cx,
      isHero,
      gasMesh,
      gasMat,
      sparkGlow,
      sparkGlowMat,
      ignitionHalo,
      ignitionHaloMat,
      sparkArc,
      sparkArcMat,
      light
    });
  });

  // ============================================================================
  // 2. HERO CYLINDER 1: SILKY FLOW PLUMES & LAMINAR FLOW RIBBONS (NO DOTTY RINGS!)
  // ============================================================================
  const cx1 = SPEC.CYL_X[0];

  // Curved guide curves for soft overlapping silky vapor plumes (NO solid neon tubes!)
  const intakeRibbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(cx1 - 0.11, 1.84, -0.78),
    new THREE.Vector3(cx1 - 0.11, 1.64, -0.38),
    new THREE.Vector3(cx1 - 0.07, 1.38, -0.14),
    new THREE.Vector3(cx1 + 0.04, 1.02, 0.04),
    new THREE.Vector3(cx1 - 0.06, 0.72, -0.06)
  ]);
  const exhaustRibbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(cx1 + 0.02, 0.96, 0.02),
    new THREE.Vector3(cx1 + 0.10, 1.30, 0.14),
    new THREE.Vector3(cx1 + 0.11, 1.50, 0.34),
    new THREE.Vector3(cx1 + 0.11, 1.56, 0.72),
    new THREE.Vector3(cx1 + 0.08, 1.66, 1.05)
  ]);

  // Soft overlapping vapor plumes (large feathered radial sprites, organic deterministic scatter!)
  const makePlume = (count, size, color, blending) => {
    const positions = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size,
      map: softTex,
      color,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending,
      sizeAttenuation: true
    });
    const pts = new THREE.Points(geo, mat);
    pts.renderOrder = 5;
    root.add(pts);
    return { pts, geo, mat, positions, count };
  };

  // Silky dense overlapping mist & vapor plumes
  const mistPool = makePlume(56, 0.28, 0x7bc2f5, THREE.AdditiveBlending);
  const intakeVapor = makePlume(84, 0.42, 0x4f9ee0, THREE.AdditiveBlending);
  const exhaustSmoke = makePlume(68, 0.38, 0xb8a694, THREE.NormalBlending);
  const tailPool = makePlume(26, 0.32, 0x9aa4b2, THREE.NormalBlending);

  // ============================================================================
  // 3. CIRCULATING COOLANT STREAM (Water pump -> Block jacket -> Thermostat -> Radiator)
  // ============================================================================
  const coolantPathPts = [
    ...aux.cooling.lowerHoseCurve.getPoints(14),
    new THREE.Vector3(2.20, 0.10, 0.56),
    new THREE.Vector3(1.68, 0.45, -0.56),
    new THREE.Vector3(0.56, 0.72, -0.58),
    new THREE.Vector3(-0.56, 0.96, -0.58),
    new THREE.Vector3(-1.68, 1.24, -0.56),
    new THREE.Vector3(-0.40, 1.68, -0.56),
    new THREE.Vector3(1.10, 1.74, -0.58),
    ...aux.cooling.upperHoseCurve.getPoints(14),
    new THREE.Vector3(aux.cooling.radX, aux.cooling.radY + 0.80, -0.30),
    new THREE.Vector3(aux.cooling.radX, aux.cooling.radY + 0.10, 0.10),
    new THREE.Vector3(aux.cooling.radX, aux.cooling.radY - 0.65, 0.48)
  ];
  const coolantCurve = new THREE.CatmullRomCurve3(coolantPathPts, true, 'centripetal', 0.25);

  const coolantCount = 56;
  const coolantPos = new Float32Array(coolantCount * 3);
  const coolantCol = new Float32Array(coolantCount * 3);
  const coolantGeo = new THREE.BufferGeometry();
  coolantGeo.setAttribute('position', new THREE.BufferAttribute(coolantPos, 3));
  coolantGeo.setAttribute('color', new THREE.BufferAttribute(coolantCol, 3));
  const coolantMat = new THREE.PointsMaterial({
    size: 0.15,
    map: softTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const coolantPts = new THREE.Points(coolantGeo, coolantMat);
  coolantPts.renderOrder = 5;
  root.add(coolantPts);

  // ============================================================================
  // 4. HIGH-VOLTAGE IGNITION COIL PULSES (40,000 V pulse zipping down each HT lead!)
  // ============================================================================
  const hvSprites = [];
  for (let i = 0; i < 4; i++) {
    const sm = new THREE.SpriteMaterial({
      map: softTex,
      color: 0xdceeff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sp = new THREE.Sprite(sm);
    sp.scale.set(0.24, 0.24, 1);
    sp.renderOrder = 8;
    root.add(sp);
    hvSprites.push({ sp, sm });
  }

  // ============================================================================
  // 5. RADIATOR COOLING AIRFLOW & CATALYTIC CONVERTER TREATMENT STREAMS
  // ============================================================================
  const radAirPool = makePlume(48, 0.22, 0x7cb8d8, THREE.AdditiveBlending);
  const catInPool = makePlume(36, 0.22, 0xb88668, THREE.NormalBlending);
  const catOutPool = makePlume(36, 0.22, 0x9cc0cf, THREE.AdditiveBlending);

  // ============================================================================
  // 6. ENERGY FLOW LIGHT STREAMS (Stage 2 "energy" view: ~80-85% heat vs ~15-20% wheels)
  // ============================================================================
  const energyGroup = new THREE.Group();
  energyGroup.visible = false;
  root.add(energyGroup);

  const energyExhaustCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.1, 1.38, 0.42),
    new THREE.Vector3(0.0, 1.05, 0.96),
    new THREE.Vector3(-1.4, 0.10, 1.24),
    new THREE.Vector3(-2.5, -0.58, 1.16),
    new THREE.Vector3(-3.88, -0.62, 1.16),
    new THREE.Vector3(-5.85, -0.58, 1.10)
  ]);
  const energyCoolingCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 1.20, -0.45),
    new THREE.Vector3(1.4, 1.62, -0.60),
    new THREE.Vector3(2.8, 1.78, -0.76),
    new THREE.Vector3(4.18, 1.38, -0.50),
    new THREE.Vector3(4.42, 0.50, 0.05),
    new THREE.Vector3(4.85, 0.35, 0.20)
  ]);
  const energyDriveCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.1, 0.15, 0.0),
    new THREE.Vector3(0.0, SPEC.Y_CRANK, 0.0),
    new THREE.Vector3(-2.62, SPEC.Y_CRANK, 0.0),
    new THREE.Vector3(-4.02, SPEC.Y_CRANK, 0.0),
    new THREE.Vector3(-5.55, SPEC.Y_CRANK, 0.0),
    new THREE.Vector3(-6.58, SPEC.Y_CRANK, 0.0),
    new THREE.Vector3(-6.58, SPEC.Y_CRANK, 1.78)
  ]);
  const energyDriveCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.58, SPEC.Y_CRANK, 0.0),
    new THREE.Vector3(-6.58, SPEC.Y_CRANK, -1.78)
  ]);

  // Subtle glowing guide tubes proportional to energy share (thick heat paths vs slim wheel path)
  const makeFlowGuide = (curve, r, color, opacity) => {
    const m = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 44, r, 12, false),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    m.renderOrder = 4;
    energyGroup.add(m);
    return m;
  };
  const energyGuides = [
    makeFlowGuide(energyExhaustCurve, 0.115, 0xe87334, 0.36),
    makeFlowGuide(energyCoolingCurve, 0.105, 0xea9148, 0.34),
    makeFlowGuide(energyDriveCurve, 0.048, 0xf2d488, 0.44),
    makeFlowGuide(energyDriveCurveL, 0.038, 0xf2d488, 0.38)
  ];

  // Animated luminous energy packets (proportional counts: 88 waste-heat packets vs 22 wheel-work packets!)
  const makeEnergyStream = (count, size, color) => {
    const positions = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size,
      map: softTex,
      color,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    const pts = new THREE.Points(geo, mat);
    pts.renderOrder = 6;
    energyGroup.add(pts);
    return { pts, geo, mat, positions, count };
  };
  const heatExStream = makeEnergyStream(48, 0.30, 0xef833a);
  const heatCoolStream = makeEnergyStream(44, 0.28, 0xe89852);
  const wheelStream = makeEnergyStream(26, 0.20, 0xf2d998);

  let coolantPhase = 0;
  let tailPhase = 0;
  let simTime = 0;
  let modeFlags = { coolant: false, radiator: false, ignition: false, catalytic: false, energy: false };
  const tmpColor = new THREE.Color();

  // ============================================================================
  // FRAME UPDATE
  // ============================================================================
  function update(thetaDeg, dt, rpm, cutOpen) {
    const speedFactor = Math.max(0.2, Math.min(2.0, rpm / 900));
    coolantPhase = (coolantPhase + dt * 0.14 * speedFactor) % 1;
    tailPhase = (tailPhase + dt * 0.40 * speedFactor) % 1;
    simTime += dt;

    let maxPowerHeat = 0;

    SPEC.CYL_X.forEach((cx, i) => {
      const fx = cylFX[i];
      const phi = ((thetaDeg - SPEC.FIRE_OFFSETS[i]) % 720 + 720) % 720;
      const rad = (phi * Math.PI) / 180;

      const cy = SPEC.R_CRANK * Math.cos(rad);
      const cz = SPEC.R_CRANK * Math.sin(rad);
      const pinY = SPEC.Y_CRANK + cy + Math.sqrt(SPEC.L_ROD * SPEC.L_ROD - cz * cz);
      const crownY = pinY + SPEC.H_CROWN;
      const topY = SPEC.Y_ROOF - 0.05;
      const colH = Math.max(0.14, topY - crownY);

      fx.gasMesh.scale.set(1, colH, 1);
      fx.gasMesh.position.y = crownY + colH * 0.5;
      fx.gasMat.uniforms.uTime.value = simTime + i * 1.7;

      const visScale = cutOpen ? (fx.isHero ? 1.0 : 0.70) : 0.0;

      fx.sparkGlowMat.opacity = 0;
      fx.ignitionHaloMat.opacity = 0;
      fx.sparkArcMat.opacity = 0;
      if (fx.light) fx.light.intensity = 0;

      if (phi < 180) {
        // INTAKE
        const t = phi / 180;
        fx.gasMat.uniforms.uMode.value = 0;
        fx.gasMat.uniforms.uPhase.value = t;
        fx.gasMat.uniforms.uOpacity.value = (0.35 + 0.65 * Math.sin(t * Math.PI * 0.88)) * visScale;
      } else if (phi < 354) {
        // COMPRESSION
        const t = (phi - 180) / 174;
        fx.gasMat.uniforms.uMode.value = 1;
        fx.gasMat.uniforms.uPhase.value = t;
        fx.gasMat.uniforms.uOpacity.value = (0.68 + 0.32 * t) * visScale;
      } else if (phi < 540) {
        // SPARK & STEADY DEFLAGRATION POWER STROKE
        const pT = Math.max(0, (phi - 354) / 186);
        fx.gasMat.uniforms.uMode.value = 2;
        fx.gasMat.uniforms.uPhase.value = pT;
        // Steady flame front expands continuously from 0.14 at 358 deg to full bore 1.35 by 426 deg!
        const burnR = phi < 356 ? 0.0 : Math.min(1.45, 0.14 + ((phi - 356) / 62) * 1.25);
        fx.gasMat.uniforms.uBurnRadius.value = burnR;
        fx.gasMat.uniforms.uOpacity.value = visScale;

        // Electric spark bridging the visible electrode gap (354..376 deg)
        if (phi >= 354 && phi <= 376) {
          const st = Math.max(0, 1 - Math.abs(phi - 364) / 12);
          fx.sparkArcMat.opacity = Math.min(1, st * 1.4) * visScale;
          fx.sparkGlowMat.opacity = st * 0.95 * visScale;
          fx.sparkGlow.scale.setScalar(0.24 + 0.16 * st);
          fx.sparkArc.rotation.y = (phi - 354) * 0.45;
          if (fx.light) {
            fx.light.color.setHex(0xe2f0ff);
            fx.light.position.y = 1.54;
            fx.light.intensity = 2.4 * st * visScale;
          }
        }

        // Warm steady flame-birth incandescent core right below spark plug (360..428 deg)
        if (phi >= 360 && phi <= 430) {
          const ft = (phi - 360) / 70;
          const fEnv = Math.sin(Math.max(0.18, ft) * Math.PI);
          fx.ignitionHaloMat.opacity = 0.68 * fEnv * visScale;
          fx.ignitionHalo.position.y = 1.52 - ft * 0.24;
          fx.ignitionHalo.scale.set(0.26 + ft * 0.46, 0.22 + ft * 0.34, 1);
        }

        const heatCurve = Math.sin(Math.min(1, pT * 1.2) * Math.PI * 0.88) * (1 - pT * 0.45);
        maxPowerHeat = Math.max(maxPowerHeat, heatCurve);

        if (fx.light && phi > 362) {
          fx.light.color.setHex(0xffa446);
          fx.light.position.y = crownY + colH * 0.58;
          fx.light.intensity = 2.8 * heatCurve * visScale;
        }
      } else {
        // EXHAUST
        const t = (phi - 540) / 180;
        fx.gasMat.uniforms.uMode.value = 3;
        fx.gasMat.uniforms.uPhase.value = t;
        fx.gasMat.uniforms.uOpacity.value = (0.95 * (1 - t * 0.55)) * visScale;
      }
    });

    // --- Hero Cylinder 1: Silky Injector Mist, Intake Flow & Exhaust Outflow ---
    const phi1 = ((thetaDeg % 720) + 720) % 720;
    const rad1 = (phi1 * Math.PI) / 180;
    const cy1 = SPEC.R_CRANK * Math.cos(rad1);
    const cz1 = SPEC.R_CRANK * Math.sin(rad1);
    const crown1 = SPEC.Y_CRANK + cy1 + Math.sqrt(SPEC.L_ROD * SPEC.L_ROD - cz1 * cz1) + SPEC.H_CROWN;
    const heroVis = cutOpen ? 1.0 : 0.0;

    if (phi1 < 182 && heroVis > 0) {
      const tIn = Math.min(1, phi1 / 180);
      const env = Math.sin(tIn * Math.PI);
      mistPool.mat.opacity = 0.34 * env * heroVis;
      intakeVapor.mat.opacity = 0.20 * env * heroVis;

      const tip = core.nozzleTips[0];
      for (let i = 0; i < mistPool.count; i++) {
        const u = ((i * 0.6180339 + tIn * 2.2) % 1);
        const spread = 0.03 + u * 0.22;
        const ang = i * 2.39996 + tIn * 3.0;
        mistPool.positions[i * 3] = tip.x + Math.cos(ang) * spread * 0.78;
        mistPool.positions[i * 3 + 1] = tip.y - u * 0.38;
        mistPool.positions[i * 3 + 2] = tip.z + u * 0.46 + Math.sin(ang) * spread;
      }
      mistPool.geo.attributes.position.needsUpdate = true;

      for (let i = 0; i < intakeVapor.count; i++) {
        const u = ((i * 0.6180339 + tIn * 1.45) % 1);
        const p = intakeRibbonCurve.getPointAt(u * 0.92);
        const jitterR = 0.08 + u * 0.26;
        const ang = i * 2.39996 + u * 5.2;
        intakeVapor.positions[i * 3] = p.x + Math.cos(ang) * jitterR;
        intakeVapor.positions[i * 3 + 1] = Math.max(crown1 + 0.08, p.y + Math.sin(ang * 0.7) * 0.12);
        intakeVapor.positions[i * 3 + 2] = p.z + Math.sin(ang) * jitterR;
      }
      intakeVapor.geo.attributes.position.needsUpdate = true;
    } else {
      mistPool.mat.opacity = 0;
      intakeVapor.mat.opacity = 0;
    }

    if (phi1 >= 538 && heroVis > 0) {
      const tEx = Math.min(1, (phi1 - 538) / 182);
      const env = Math.sin(tEx * Math.PI);
      exhaustSmoke.mat.opacity = 0.42 * env * heroVis;

      for (let i = 0; i < exhaustSmoke.count; i++) {
        const u = ((i * 0.6180339 + tEx * 1.65) % 1);
        const p = exhaustRibbonCurve.getPointAt(u);
        const spread = 0.04 + u * 0.15;
        const ang = i * 2.39996 + u * 5.0;
        exhaustSmoke.positions[i * 3] = p.x + Math.cos(ang) * spread;
        exhaustSmoke.positions[i * 3 + 1] = Math.max(crown1 + 0.06, p.y + Math.sin(ang) * spread * 0.7);
        exhaustSmoke.positions[i * 3 + 2] = p.z + Math.sin(ang * 1.3) * spread * 0.6;
      }
      exhaustSmoke.geo.attributes.position.needsUpdate = true;
    } else {
      exhaustSmoke.mat.opacity = 0;
    }

    // Gentle tailpipe exhaust
    tailPool.mat.opacity = 0.22;
    const tp = aux.exhaust.tailTipPos;
    for (let i = 0; i < tailPool.count; i++) {
      const u = ((i * 0.6180339 + tailPhase) % 1);
      const spread = 0.03 + u * 0.16;
      const ang = i * 2.1 + u * 4.0;
      tailPool.positions[i * 3] = tp.x - u * 0.95;
      tailPool.positions[i * 3 + 1] = tp.y + u * 0.22 + Math.sin(ang) * spread * 0.6;
      tailPool.positions[i * 3 + 2] = tp.z + Math.cos(ang) * spread * 0.6;
    }
    tailPool.geo.attributes.position.needsUpdate = true;

    // Coolant stream
    for (let i = 0; i < coolantCount; i++) {
      const u = (i / coolantCount + coolantPhase) % 1;
      const p = coolantCurve.getPointAt(u);
      coolantPos[i * 3] = p.x;
      coolantPos[i * 3 + 1] = p.y;
      coolantPos[i * 3 + 2] = p.z;
      let warmth = 0;
      if (u > 0.26 && u < 0.60) warmth = (u - 0.26) / 0.34;
      else if (u >= 0.60 && u < 0.84) warmth = 1.0;
      else if (u >= 0.84) warmth = 1.0 - (u - 0.84) / 0.16;
      tmpColor.copy(COLOR_COOLANT_COLD).lerp(COLOR_COOLANT_HOT, warmth * 0.82);
      coolantCol[i * 3] = tmpColor.r;
      coolantCol[i * 3 + 1] = tmpColor.g;
      coolantCol[i * 3 + 2] = tmpColor.b;
    }
    coolantGeo.attributes.position.needsUpdate = true;
    coolantGeo.attributes.color.needsUpdate = true;

    // Soft physical thermal glow in hot engine metal
    const rpmHeat = 0.05 + 0.13 * Math.min(1, rpm / 2600);
    mats.setThermalGlow('cylinders', rpmHeat * 0.50 + maxPowerHeat * 0.15);
    mats.setThermalGlow('cylinder-head', rpmHeat * 0.42 + maxPowerHeat * 0.14);
    mats.setThermalGlow('exhaust-valves', rpmHeat * 0.90 + maxPowerHeat * 0.18);
    mats.setThermalGlow('exhaust', rpmHeat * 1.05);
    mats.setThermalGlow('catalytic', rpmHeat * 0.80 + (modeFlags.catalytic ? 0.12 : 0));

    // --- High-voltage pulses traveling down the 4 HT ignition leads ---
    if (core.leadCurves) {
      for (let i = 0; i < 4; i++) {
        const phi = ((thetaDeg - SPEC.FIRE_OFFSETS[i]) % 720 + 720) % 720;
        const hv = hvSprites[i];
        // Pulse zips from coil pack (u=0) to spark plug top (u=1) across 332..364 deg
        if (phi >= 332 && phi <= 368) {
          const u = Math.min(1, Math.max(0, (phi - 332) / 32));
          const p = core.leadCurves[i].getPointAt(u);
          hv.sp.position.copy(p);
          const env = Math.sin(u * Math.PI);
          hv.sm.opacity = (modeFlags.ignition ? 0.98 : 0.45) * Math.max(0.25, env);
          hv.sp.scale.setScalar(modeFlags.ignition ? 0.30 : 0.18);
        } else {
          hv.sm.opacity = 0;
        }
      }
    }

    // --- Radiator cooling airflow drawn across fins by the fan ---
    if (modeFlags.radiator || modeFlags.coolant) {
      radAirPool.mat.opacity = modeFlags.radiator ? 0.42 : 0.20;
      for (let i = 0; i < radAirPool.count; i++) {
        const u = ((i * 0.6180339 + tailPhase * 1.4) % 1);
        const row = (i % 6) / 5 - 0.5;
        const col = (Math.floor(i / 6) % 8) / 7 - 0.5;
        radAirPool.positions[i * 3] = aux.cooling.radX + 0.72 - u * 1.65;
        radAirPool.positions[i * 3 + 1] = aux.cooling.radY + row * 1.55;
        radAirPool.positions[i * 3 + 2] = col * 1.75;
      }
      radAirPool.geo.attributes.position.needsUpdate = true;
    } else {
      radAirPool.mat.opacity = 0;
    }

    // --- Catalytic converter treatment flow (raw smoky exhaust in -> cleaner pale mist out) ---
    if (modeFlags.catalytic) {
      catInPool.mat.opacity = 0.52;
      catOutPool.mat.opacity = 0.46;
      for (let i = 0; i < catInPool.count; i++) {
        const u = ((i * 0.6180339 + tailPhase * 1.5) % 1);
        const ang = i * 2.4 + u * 5.0;
        const r = 0.05 + (1 - Math.abs(u - 0.5) * 1.4) * 0.14;
        catInPool.positions[i * 3] = -2.65 - u * 1.15;
        catInPool.positions[i * 3 + 1] = -0.62 + Math.sin(ang) * r;
        catInPool.positions[i * 3 + 2] = 1.16 + Math.cos(ang) * r;

        catOutPool.positions[i * 3] = -3.95 - u * 1.95;
        catOutPool.positions[i * 3 + 1] = -0.60 + Math.sin(ang) * (r * 0.85) + u * 0.12;
        catOutPool.positions[i * 3 + 2] = 1.14 + Math.cos(ang) * (r * 0.85);
      }
      catInPool.geo.attributes.position.needsUpdate = true;
      catOutPool.geo.attributes.position.needsUpdate = true;
    } else {
      catInPool.mat.opacity = 0;
      catOutPool.mat.opacity = 0;
    }

    // --- Energy flow light streams (Stage 2 "energy" view) ---
    energyGroup.visible = modeFlags.energy;
    if (modeFlags.energy) {
      const ep = (simTime * 0.28 * speedFactor) % 1;
      for (let i = 0; i < heatExStream.count; i++) {
        const u = (i / heatExStream.count + ep) % 1;
        const p = energyExhaustCurve.getPointAt(u);
        const a = i * 2.4 + simTime * 2.0;
        heatExStream.positions[i * 3] = p.x + Math.cos(a) * 0.06;
        heatExStream.positions[i * 3 + 1] = p.y + Math.sin(a) * 0.06;
        heatExStream.positions[i * 3 + 2] = p.z + Math.cos(a * 0.7) * 0.06;
      }
      heatExStream.geo.attributes.position.needsUpdate = true;

      for (let i = 0; i < heatCoolStream.count; i++) {
        const u = (i / heatCoolStream.count + ep * 0.92) % 1;
        const p = energyCoolingCurve.getPointAt(u);
        const a = i * 2.1 + simTime * 1.8;
        const fanOut = u > 0.7 ? (u - 0.7) * 1.4 : 0.05;
        heatCoolStream.positions[i * 3] = p.x + Math.cos(a) * 0.05;
        heatCoolStream.positions[i * 3 + 1] = p.y + Math.sin(a) * fanOut;
        heatCoolStream.positions[i * 3 + 2] = p.z + Math.cos(a * 0.8) * fanOut;
      }
      heatCoolStream.geo.attributes.position.needsUpdate = true;

      for (let i = 0; i < wheelStream.count; i++) {
        const u = (i / wheelStream.count + ep * 1.05) % 1;
        const useLeft = i % 5 === 0 && u > 0.74;
        const p = useLeft
          ? energyDriveCurveL.getPointAt((u - 0.74) / 0.26)
          : energyDriveCurve.getPointAt(u);
        wheelStream.positions[i * 3] = p.x;
        wheelStream.positions[i * 3 + 1] = p.y;
        wheelStream.positions[i * 3 + 2] = p.z;
      }
      wheelStream.geo.attributes.position.needsUpdate = true;
    }
  }

  function setViewEffects(flags = {}) {
    modeFlags = {
      coolant: Boolean(flags.coolant),
      radiator: Boolean(flags.radiator),
      ignition: Boolean(flags.ignition),
      catalytic: Boolean(flags.catalytic),
      energy: Boolean(flags.energy)
    };
    coolantMat.opacity = modeFlags.coolant ? 0.95 : modeFlags.radiator ? 0.82 : 0.48;
    coolantMat.size = modeFlags.coolant ? 0.22 : modeFlags.radiator ? 0.19 : 0.14;
    energyGroup.visible = modeFlags.energy;
  }

  function setCoolantEmphasis(boost) {
    setViewEffects({ ...modeFlags, coolant: boost });
  }

  function dispose() {
    cylVolGeo.dispose();
    softTex.dispose();
    for (const fx of cylFX) {
      fx.gasMat.dispose();
      fx.sparkGlowMat.dispose();
      fx.ignitionHaloMat.dispose();
      fx.sparkArc.traverse(c => { if (c.isMesh) c.geometry.dispose(); });
      fx.sparkArcMat.dispose();
    }
    for (const hv of hvSprites) hv.sm.dispose();
    for (const g of energyGuides) { g.geometry.dispose(); g.material.dispose(); }
    for (const pool of [mistPool, intakeVapor, exhaustSmoke, tailPool, radAirPool, catInPool, catOutPool, heatExStream, heatCoolStream, wheelStream]) {
      pool.geo.dispose();
      pool.mat.dispose();
    }
    coolantGeo.dispose();
    coolantMat.dispose();
  }

  return { group: root, update, setCoolantEmphasis, setViewEffects, dispose };
}
