// Lull 3D Four-Cylinder Petrol Engine runtime & controller.
// Self-contained ES module importing only local vendor/three/three.module.min.js.
// Supports all 21 lesson views via showView(name), drag orbit, pinch/wheel zoom,
// I/J/K/L keys, raycast part picking, Play/Pause/Slow motion/Next stroke/Speed/Cut open,
// off-screen pause (IntersectionObserver + visibilitychange),
// prefers-reduced-motion calm mode, and WebGL-unavailable still-image fallback.
import * as THREE from '../../../../vendor/three/three.module.min.js';
import { createStudioEnvironment, createMaterialLibrary } from './materials.js';
import { SPEC, buildCoreEngine } from './geometry-core.js';
import { buildAuxiliarySystems } from './geometry-systems.js';
import { createEngineEffects } from './effects.js';
import { createViewOverlays } from './overlays.js';

const STROKE_ORDER = [
  { id: 'intake', name: 'Intake', start: 0, end: 180, snap: 94, loop: [18, 170] },
  { id: 'compression', name: 'Compression', start: 180, end: 360, snap: 298, loop: [194, 352] },
  { id: 'power', name: 'Power', start: 360, end: 540, snap: 412, loop: [358, 524] },
  { id: 'exhaust', name: 'Exhaust', start: 540, end: 720, snap: 632, loop: [550, 708] }
];

// All 21 choreographed museum & lesson views handled by showView(name).
export const VIEWS = {
  whole: {
    label: 'Whole',
    yaw: 0.46, pitch: 0.22, distance: 11.4, target: [-1.05, 0.24, 0.0],
    cutOpen: false, highlight: null, loop: null, slow: false
  },
  starter: {
    label: 'Starter',
    yaw: -2.62, pitch: 0.14, distance: 3.75, target: [-1.96, -1.04, -0.78],
    cutOpen: false, highlight: ['starter', 'flywheel'], loop: null, slow: true,
    starterCrank: true
  },
  'cut-open': {
    label: 'Cut open',
    yaw: 0.36, pitch: 0.21, distance: 9.7, target: [-0.08, 0.66, 0.0],
    cutOpen: true, highlight: null, loop: null, slow: false
  },
  intake: {
    label: 'Intake',
    yaw: 0.24, pitch: 0.14, distance: 3.95, target: [1.58, 1.06, -0.05],
    cutOpen: true, highlight: ['inlet-valves', 'injectors'],
    snapAngle: 94, loop: [18, 170], slow: true
  },
  compression: {
    label: 'Compression',
    yaw: 0.22, pitch: 0.13, distance: 3.85, target: [1.62, 1.04, 0.0],
    cutOpen: true, highlight: ['pistons'],
    snapAngle: 298, loop: [194, 352], slow: true
  },
  spark: {
    label: 'Spark',
    yaw: -0.22, pitch: -0.01, distance: 3.15, target: [1.66, 1.48, 0.0],
    cutOpen: true, highlight: ['spark-plugs'],
    snapAngle: 364, loop: [354, 412], slow: true
  },
  power: {
    label: 'Power',
    yaw: 0.26, pitch: 0.14, distance: 3.95, target: [1.62, 1.04, 0.0],
    cutOpen: true, highlight: ['conrods'],
    snapAngle: 412, loop: [358, 524], slow: true
  },
  'exhaust-stroke': {
    label: 'Exhaust',
    yaw: 0.34, pitch: 0.16, distance: 3.95, target: [1.66, 1.04, 0.08],
    cutOpen: true, highlight: ['exhaust-valves'],
    snapAngle: 632, loop: [550, 708], slow: true
  },
  valves: {
    label: 'Valves',
    yaw: 0.42, pitch: 0.32, distance: 6.2, target: [0.55, 1.92, 0.0],
    cutOpen: true, highlight: ['camshafts', 'inlet-valves', 'exhaust-valves', 'timing-drive'],
    loop: null, slow: true
  },
  crankshaft: {
    label: 'Crankshaft',
    yaw: 0.28, pitch: 0.08, distance: 6.4, target: [0.05, -0.35, 0.0],
    cutOpen: true, highlight: ['crankshaft', 'conrods'],
    loop: null, slow: true
  },
  'firing-order': {
    label: 'Firing order',
    yaw: 0.08, pitch: 0.15, distance: 7.4, target: [0.0, 0.85, 0.0],
    cutOpen: true, highlight: null,
    snapAngle: 404, loop: null, slow: true
  },
  flywheel: {
    label: 'Flywheel',
    yaw: -0.52, pitch: 0.18, distance: 4.9, target: [-2.60, -0.78, 0.0],
    cutOpen: true,
    cutParts: { hideExhaust: true },
    highlight: ['flywheel'],
    loop: null, slow: false
  },
  throttle: {
    label: 'Throttle',
    yaw: 2.38, pitch: 0.20, distance: 4.5, target: [1.45, 1.48, -1.35],
    cutOpen: false, highlight: ['throttle', 'injectors'],
    loop: null, slow: false, throttlePulse: true
  },
  'ignition-coil': {
    label: 'Ignition coil',
    yaw: -2.42, pitch: 0.42, distance: 5.5, target: [-0.85, 2.28, -0.45],
    cutOpen: true, highlight: ['ignition-coil', 'spark-plugs'],
    snapAngle: 356, loop: null, slow: true,
    fx: { ignition: true }
  },
  coolant: {
    label: 'Coolant',
    yaw: 0.62, pitch: 0.26, distance: 8.6, target: [1.50, 0.68, 0.0],
    cutOpen: true, highlight: ['water-pump', 'thermostat'],
    loop: null, slow: false,
    fx: { coolant: true }
  },
  radiator: {
    label: 'Radiator',
    yaw: 0.72, pitch: 0.22, distance: 6.6, target: [3.15, 0.56, 0.0],
    cutOpen: false, highlight: ['water-pump', 'thermostat'],
    loop: null, slow: false,
    fx: { radiator: true }
  },
  energy: {
    label: 'Energy',
    yaw: 0.34, pitch: 0.25, distance: 12.6, target: [-1.10, -0.22, 0.0],
    cutOpen: true, highlight: null,
    snapAngle: 410, loop: null, slow: false,
    fx: { energy: true }
  },
  gears: {
    label: 'Gears',
    yaw: -0.26, pitch: 0.16, distance: 4.1, target: [-3.92, -0.82, 0.0],
    cutOpen: false,
    cutParts: { gearbox: true, hideExhaust: true },
    highlight: ['gearbox'],
    loop: null, slow: true
  },
  differential: {
    label: 'Differential',
    yaw: -0.46, pitch: 0.42, distance: 5.4, target: [-6.55, -0.78, 0.0],
    cutOpen: false,
    cutParts: { differential: true },
    highlight: ['differential'],
    loop: null, slow: true,
    corneringDiff: true
  },
  catalytic: {
    label: 'Catalytic',
    yaw: 0.18, pitch: 0.14, distance: 4.2, target: [-3.95, -0.56, 1.12],
    cutOpen: false,
    cutParts: { catalytic: true },
    highlight: ['catalytic'],
    loop: null, slow: false,
    fx: { catalytic: true }
  },
  dashboard: {
    label: 'Dashboard',
    yaw: 0.40, pitch: 0.20, distance: 11.2, target: [-0.85, -0.25, 0.0],
    cutOpen: true, highlight: null,
    loop: null, slow: false
  }
};

export const STEP1_VIEWS = VIEWS;
export const ALL_VIEW_NAMES = Object.keys(VIEWS);

export function hasWebGLSupport() {
  if (/[?&](fallback|renderer=still)\b/i.test(location.search)) return false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function strokeForAngle(thetaDeg) {
  const phi = ((thetaDeg % 720) + 720) % 720;
  if (phi < 180) return STROKE_ORDER[0];
  if (phi < 360) return STROKE_ORDER[1];
  if (phi < 540) return STROKE_ORDER[2];
  return STROKE_ORDER[3];
}

export function firingCylinderForAngle(thetaDeg) {
  for (let i = 0; i < 4; i++) {
    const phi = ((thetaDeg - SPEC.FIRE_OFFSETS[i]) % 720 + 720) % 720;
    if (phi >= 360 && phi < 540) return i + 1;
  }
  return 1;
}

export async function mountEngine(container, options = {}) {
  const reducedMotion = Boolean(
    options.reducedMotion ?? matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  let stationData = options.stationData || null;
  if (!stationData) {
    const url = new URL('./station.json', import.meta.url);
    const resp = await fetch(url);
    stationData = await resp.json();
  }
  const partsById = new Map(stationData.parts.map(p => [p.id, p]));

  const callbacks = {
    onSelect: options.onSelect || (() => {}),
    onState: options.onState || (() => {})
  };

  // --- Graceful still-picture fallback when 3D / WebGL is unavailable ---
  if (!hasWebGLSupport()) {
    const fallbackUrl = new URL('./' + (stationData.fallbackImage || 'fallback.webp'), import.meta.url).href;
    container.innerHTML = '';
    const fig = document.createElement('figure');
    fig.className = 'eng-fallback';
    const img = document.createElement('img');
    img.src = fallbackUrl;
    img.alt = stationData.fallbackAlt || 'Four-cylinder petrol engine museum cutaway';
    const cap = document.createElement('figcaption');
    cap.textContent = '3D display is unavailable on this browser — showing a still cutaway of the four-cylinder petrol engine.';
    fig.append(img, cap);
    container.append(fig);
    const overlays = createViewOverlays(container);

    let fallbackView = 'cut-open';
    const noopApi = {
      webgl: false,
      stationData,
      partsById,
      showView: name => {
        if (!VIEWS[name]) return false;
        fallbackView = name;
        overlays.setMode(name);
        overlays.update({ rpm: 750, tempC: 90, firingCylinder: 1 });
        callbacks.onState(noopApi.getState());
        return true;
      },
      play: () => {},
      pause: () => {},
      setSlowMotion: () => {},
      setSpeed: () => {},
      stepStroke: () => {},
      setCutOpen: () => {},
      selectPart: id => callbacks.onSelect(id ? partsById.get(id) || null : null),
      resetCamera: () => {},
      getState: () => ({
        webgl: false, playing: false, slowMotion: false, cutOpen: true, rpm: 750, tempC: 90,
        angle: 412, stroke: strokeForAngle(412), firingCylinder: 1, view: fallbackView, selectedPart: null
      }),
      dispose: () => { overlays.dispose(); container.innerHTML = ''; }
    };
    callbacks.onState(noopApi.getState());
    return noopApi;
  }

  // --- Setup Three.js WebGLRenderer on Lull's deep dark blue ---
  container.innerHTML = '';
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: Boolean(options.preserveDrawingBuffer)
  });
  const isCompact = window.innerWidth <= 640;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'eng-canvas';
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D four-cylinder petrol engine cutaway. Drag to turn, pinch or scroll to zoom, use I, J, K and L to move, and tap any part to identify it.');
  container.append(renderer.domElement);

  const overlays = createViewOverlays(container);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1324);
  scene.fog = new THREE.FogExp2(0x0b1324, 0.021);

  const studioEnv = createStudioEnvironment(renderer);
  scene.environment = studioEnv.texture;
  scene.environmentIntensity = 1.18;

  const camera = new THREE.PerspectiveCamera(34, 16 / 10, 0.15, 75);

  // --- Soft Museum Studio Lighting & Real Shadows ---
  const hemi = new THREE.HemisphereLight(0xd8e4f5, 0x16223c, 0.56);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.35);
  keyLight.position.set(5.5, 9.5, 7.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(isCompact ? 1024 : 2048, isCompact ? 1024 : 2048);
  keyLight.shadow.camera.near = 1.5;
  keyLight.shadow.camera.far = 28;
  keyLight.shadow.camera.left = -9.5;
  keyLight.shadow.camera.right = 7.5;
  keyLight.shadow.camera.top = 5.5;
  keyLight.shadow.camera.bottom = -4.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.018;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x9bc0e8, 0.92);
  fillLight.position.set(-7.5, 4.2, 6.0);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffe0b2, 1.15);
  rimLight.position.set(6.5, 5.2, -7.5);
  scene.add(rimLight);

  const boreFill = new THREE.DirectionalLight(0xc2d8f2, 0.52);
  boreFill.position.set(1.5, 0.2, 6.5);
  scene.add(boreFill);

  const backFill = new THREE.DirectionalLight(0xa4c0e2, 0.65);
  backFill.position.set(-4.5, 3.5, -9.5);
  scene.add(backFill);

  // Dark museum studio shadow-catcher floor at FLOOR_Y (-1.96)
  const floorGeo = new THREE.CircleGeometry(19, 64).rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0d172c,
    metalness: 0.18,
    roughness: 0.78
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(-1.2, SPEC.FLOOR_Y, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(7.2, 7.26, 96).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xd4af6a, transparent: true, opacity: 0.18 })
  );
  floorRing.position.set(-1.2, SPEC.FLOOR_Y + 0.004, 0);
  scene.add(floorRing);

  // --- Assemble Full Engine + Auxiliary Systems + Effects ---
  const mats = createMaterialLibrary();
  const core = buildCoreEngine(mats);
  const aux = buildAuxiliarySystems(mats);
  const effects = createEngineEffects(mats, core, aux);

  const world = new THREE.Group();
  world.add(core.root, aux.root, effects.group);
  scene.add(world);

  // --- Runtime State ---
  const initViewName = options.initialView && VIEWS[options.initialView] ? options.initialView : 'cut-open';
  const initSpec = VIEWS[initViewName];

  const state = {
    angle: typeof initSpec.snapAngle === 'number' ? initSpec.snapAngle : 412,
    rpm: 750,
    tempC: 90,
    playing: !reducedMotion,
    slowMotion: Boolean(initSpec.slow),
    cutOpen: Boolean(initSpec.cutOpen),
    cutParts: initSpec.cutParts || null,
    view: initViewName,
    selectedPart: null,
    highlightOverride: initSpec.highlight || null,
    loopRange: initSpec.loop ? [...initSpec.loop] : null,
    fx: initSpec.fx || {},
    starterCrank: Boolean(initSpec.starterCrank),
    throttlePulse: Boolean(initSpec.throttlePulse),
    corneringDiff: Boolean(initSpec.corneringDiff),
    elapsed: 0
  };

  const cam = {
    yaw: initSpec.yaw,
    pitch: initSpec.pitch,
    distance: initSpec.distance,
    target: new THREE.Vector3(...initSpec.target),
    goalYaw: initSpec.yaw,
    goalPitch: initSpec.pitch,
    goalDistance: initSpec.distance,
    goalTarget: new THREE.Vector3(...initSpec.target),
    velYaw: 0,
    velPitch: 0,
    gliding: false
  };

  function aspectDistanceFactor() {
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;
    const aspect = w / Math.max(1, h);
    return aspect < 1.56 ? Math.min(1.84, Math.max(1.0, 1.62 / Math.max(0.75, aspect))) : 1.0;
  }

  function applyCutawayVisibility() {
    const open = state.cutOpen;
    const cp = state.cutParts || {};
    core.frontCutawayGroup.visible = !open;
    aux.exhaust.upperHeadersGroup.visible = !open && !cp.hideExhaust;
    aux.exhaust.lowerPipeGroup.visible = !cp.hideExhaust;
    aux.exhaust.catGroup.visible = !cp.hideExhaust;
    aux.exhaust.catOuterShell.visible = !(open || cp.catalytic);
    aux.drivetrain.gbFrontCover.visible = !(open || cp.gearbox);
    aux.drivetrain.diffFrontCover.visible = !(open || cp.differential);
  }

  function applyHighlights() {
    if (state.selectedPart) {
      mats.setHighlight(state.selectedPart);
    } else if (state.highlightOverride) {
      mats.setHighlight(state.highlightOverride);
    } else {
      mats.setHighlight(null);
    }
  }

  // --- Exact Kinematic Update (2:1 Crank/Cam, 1-3-4-2 Firing, Starter, Throttle, Cornering Diff) ---
  let wheelAngleL = 0;
  let wheelAngleR = 0;
  let lastCrankRad = (state.angle * Math.PI) / 180;

  function updateKinematics(dt) {
    state.elapsed += dt;
    const crankRad = (state.angle * Math.PI) / 180;
    let dCrank = crankRad - lastCrankRad;
    if (dCrank < -Math.PI) dCrank += Math.PI * 4;
    if (dCrank > Math.PI * 3) dCrank -= Math.PI * 4;
    lastCrankRad = crankRad;

    const camRad = crankRad * 0.5;

    // 1. Crankshaft & Flywheel
    core.crankshaft.rotation.x = crankRad;
    core.flywheel.rotation.x = crankRad;

    // 2. Starter Motor Pinion (slides smoothly into mesh with flywheel teeth in "starter" view!)
    const targetPinionX = state.starterCrank ? SPEC.FLYWHEEL_X + 0.04 : core.starter.basePinionX;
    core.starter.pinionGroup.position.x += (targetPinionX - core.starter.pinionGroup.position.x) * Math.min(1, dt * 10 + (dt === 0 ? 1 : 0));
    if (state.starterCrank) {
      // 64 flywheel teeth vs 12 pinion teeth, opposite spin direction!
      core.starter.pinionGroup.rotation.x = -crankRad * (64 / 12);
    }

    // 3. Pistons, Connecting Rods & Valves (exact 1-3-4-2 order & slider-crank geometry)
    for (let i = 0; i < 4; i++) {
      const phi = ((state.angle - SPEC.FIRE_OFFSETS[i]) % 720 + 720) % 720;
      const rad = (phi * Math.PI) / 180;
      const cy = SPEC.R_CRANK * Math.cos(rad);
      const cz = SPEC.R_CRANK * Math.sin(rad);
      const dy = Math.sqrt(SPEC.L_ROD * SPEC.L_ROD - cz * cz);
      const pinY = SPEC.Y_CRANK + cy + dy;

      core.pistons[i].position.y = pinY;
      core.conrods[i].position.set(SPEC.CYL_X[i], SPEC.Y_CRANK + cy, cz);
      core.conrods[i].rotation.x = Math.atan2(-cz, dy);

      const liftIn = phi > 0 && phi < 180 ? Math.pow(Math.sin((phi * Math.PI) / 180), 1.6) * SPEC.VALVE_LIFT : 0;
      const liftEx = phi > 540 && phi < 720 ? Math.pow(Math.sin(((phi - 540) * Math.PI) / 180), 1.6) * SPEC.VALVE_LIFT : 0;

      const va = core.valves[i];
      va.inMover.position.y = -liftIn;
      va.inSpring.scale.y = Math.max(0.58, (0.42 - liftIn) / 0.42);
      va.exMover.position.y = -liftEx;
      va.exSpring.scale.y = Math.max(0.58, (0.42 - liftEx) / 0.42);
    }

    // 4. Twin Overhead Camshafts & 2:1 Timing Drive + Toothed Belt
    core.camIn.rotation.x = camRad;
    core.camEx.rotation.x = camRad;
    core.timing.crankSprocket.rotation.x = crankRad;
    for (const cs of core.timing.camSprockets) cs.rotation.x = camRad;
    for (const id of core.timing.idlers) id.group.rotation.x = (crankRad * SPEC.R_CRANK_SPR) / id.r;
    core.timing.updateBelt(crankRad);

    // 5. Throttle Butterfly Plate (tracks speed slider; gently opens & closes in "throttle" view!)
    let effectiveRpm = state.rpm;
    if (state.throttlePulse && state.playing && !reducedMotion) {
      const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 1.45);
      effectiveRpm = 550 + pulse * 1950;
    }
    const throttleFrac = Math.max(0, Math.min(1, (effectiveRpm - 150) / (3000 - 150)));
    core.throttlePivot.rotation.y = 0.14 + throttleFrac * 1.32;

    // 6. Cooling System (water pump impeller & pulley + cooling fan)
    aux.cooling.crankAccPulley.rotation.x = crankRad;
    aux.cooling.impeller.rotation.x = crankRad * (0.22 / 0.175);
    aux.cooling.fanGroup.rotation.x = crankRad * 0.85;

    // 7. Simplified Drivetrain behind flywheel (clutch, gearbox, propshaft, differential, wheels)
    const gearRatio = 2.6;
    const finalDrive = 3.2;
    const outRad = crankRad / gearRatio;
    const dWheel = dCrank / (gearRatio * finalDrive);
    aux.drivetrain.clutchGroup.rotation.x = crankRad;
    aux.drivetrain.gbInputShaft.rotation.x = crankRad;
    aux.drivetrain.gbLayShaft.rotation.x = -crankRad * (18 / 24);
    aux.drivetrain.gbOutputShaft.rotation.x = outRad;
    aux.drivetrain.propshaft.rotation.x = outRad;
    aux.drivetrain.diffPinion.rotation.x = outRad;
    aux.drivetrain.diffCarrier.rotation.z = -(outRad / finalDrive);

    if (state.corneringDiff) {
      // Cornering demonstration: outer driving wheel turns faster than inner wheel (F18)!
      wheelAngleL -= dWheel * 0.62;
      wheelAngleR -= dWheel * 1.38;
    } else {
      wheelAngleL = -(outRad / finalDrive);
      wheelAngleR = -(outRad / finalDrive);
    }
    aux.drivetrain.wheelGroups[0].rotation.z = wheelAngleL;
    aux.drivetrain.wheelGroups[1].rotation.z = wheelAngleR;

    // 8. Realistic coolant temperature estimate tied smoothly to engine speed (84..102 C)
    const targetTemp = 84 + (effectiveRpm / 3000) * 16;
    state.tempC += (targetTemp - state.tempC) * Math.min(1, dt * 1.2 + (dt === 0 ? 1 : 0));

    // 9. Volumetric chamber gas, spark, flame front, coolant, HT pulses, catalytic & energy streams
    effects.setViewEffects(state.fx);
    effects.update(state.angle, dt, effectiveRpm, state.cutOpen);

    // 10. Dashboard / Firing-order overlays
    overlays.update({
      rpm: effectiveRpm,
      tempC: state.tempC,
      firingCylinder: firingCylinderForAngle(state.angle)
    });
  }

  function updateCameraTransform() {
    const dist = cam.distance * aspectDistanceFactor();
    const cp = Math.cos(cam.pitch);
    camera.position.set(
      cam.target.x + dist * cp * Math.sin(cam.yaw),
      cam.target.y + dist * Math.sin(cam.pitch),
      cam.target.z + dist * cp * Math.cos(cam.yaw)
    );
    camera.lookAt(cam.target);
  }

  // --- Offscreen & Tab Visibility State ---
  let isVisible = true;
  let isDocVisible = !document.hidden;
  let dirty = true;
  let rafId = 0;
  let lastTs = 0;

  // --- Resize Handling ---
  function resize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const io = new IntersectionObserver(
    entries => {
      isVisible = entries.some(e => e.isIntersecting);
      if (isVisible && isDocVisible) wake();
      else stopLoop();
    },
    { threshold: 0.02 }
  );
  io.observe(container);

  const onVisChange = () => {
    isDocVisible = !document.hidden;
    if (isVisible && isDocVisible) wake();
    else stopLoop();
  };
  document.addEventListener('visibilitychange', onVisChange);

  // --- Interactive Controls: Drag, Pinch, Wheel, I/J/K/L, +/-, Tap Part Picking ---
  const pointers = new Map();
  let pinchDist = 0;
  let pointerTravel = 0;
  let lastPointerTs = 0;
  const keys = new Set();
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const stopGlide = () => { cam.gliding = false; };
  const clampCamera = () => {
    cam.pitch = Math.max(-0.32, Math.min(1.18, cam.pitch));
    cam.distance = Math.max(2.3, Math.min(17.5, cam.distance));
  };

  function pickAt(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(world.children, true);
    let foundId = null;
    for (const hit of hits) {
      let obj = hit.object;
      let vis = true;
      for (let p = obj; p; p = p.parent) if (!p.visible) { vis = false; break; }
      if (!vis) continue;
      while (obj && !obj.userData.partId) obj = obj.parent;
      if (obj && obj.userData.partId && partsById.has(obj.userData.partId)) {
        foundId = obj.userData.partId;
        break;
      }
    }
    selectPart(foundId);
  }

  const onPointerDown = e => {
    renderer.domElement.setPointerCapture?.(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    stopGlide();
    cam.velYaw = 0;
    cam.velPitch = 0;
    if (pointers.size === 1) pointerTravel = 0;
    pinchDist = 0;
    wake();
  };

  const onPointerMove = e => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev[0];
    const dy = e.clientY - prev[1];
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    pointerTravel += Math.abs(dx) + Math.abs(dy);

    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinchDist > 0 && d > 0) {
        cam.distance *= pinchDist / d;
        clampCamera();
      }
      pinchDist = d;
      dirty = true;
      wake();
      return;
    }

    const dYaw = -dx * 0.0068;
    const dPitch = dy * 0.0056;
    cam.yaw += dYaw;
    cam.pitch += dPitch;
    clampCamera();
    cam.velYaw = cam.velYaw * 0.45 + dYaw * 0.55;
    cam.velPitch = cam.velPitch * 0.45 + dPitch * 0.55;
    lastPointerTs = performance.now();
    dirty = true;
    wake();
  };

  const onPointerUp = e => {
    if (!pointers.delete(e.pointerId)) return;
    pinchDist = 0;
    if (pointers.size > 0) return;
    if (reducedMotion || performance.now() - lastPointerTs > 90) {
      cam.velYaw = 0;
      cam.velPitch = 0;
    }
    if (pointerTravel < 8 && e.type === 'pointerup') {
      pickAt(e.clientX, e.clientY);
    }
    dirty = true;
    wake();
  };

  const onWheel = e => {
    e.preventDefault();
    stopGlide();
    cam.distance *= Math.exp(e.deltaY * 0.0012);
    clampCamera();
    dirty = true;
    wake();
  };

  const isTyping = e => e.target?.closest?.('input,textarea,select,button') && e.key !== 'Escape';
  const onKeyDown = e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if ('ijkl'.includes(k) && k.length === 1 && !e.target?.closest?.('input,textarea,select')) {
      e.preventDefault();
      stopGlide();
      keys.add(k);
      wake();
    } else if ((k === '+' || k === '=') && !isTyping(e)) {
      stopGlide();
      cam.distance /= 1.18;
      clampCamera();
      dirty = true;
      wake();
    } else if (k === '-' && !isTyping(e)) {
      stopGlide();
      cam.distance *= 1.18;
      clampCamera();
      dirty = true;
      wake();
    } else if (e.key === 'Escape' && state.selectedPart) {
      selectPart(null);
    }
  };
  const onKeyUp = e => { keys.delete(e.key.toLowerCase()); };
  const onBlur = () => { keys.clear(); };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointercancel', onPointerUp);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  // --- Public API ---
  let lastEmitTs = 0;
  function emitState(force = false) {
    const now = performance.now();
    if (!force && now - lastEmitTs < 85) return;
    lastEmitTs = now;
    callbacks.onState(getState());
  }

  function getState() {
    return {
      webgl: true,
      angle: Math.round(((state.angle % 720) + 720) % 720),
      rpm: state.rpm,
      tempC: Math.round(state.tempC),
      playing: state.playing,
      slowMotion: state.slowMotion,
      cutOpen: state.cutOpen,
      view: state.view,
      stroke: strokeForAngle(state.angle),
      firingCylinder: firingCylinderForAngle(state.angle),
      selectedPart: state.selectedPart ? partsById.get(state.selectedPart) || null : null,
      yaw: cam.yaw,
      pitch: cam.pitch,
      distance: cam.distance
    };
  }

  function selectPart(partId) {
    state.selectedPart = partId && partsById.has(partId) ? partId : null;
    applyHighlights();
    dirty = true;
    wake();
    callbacks.onSelect(state.selectedPart ? partsById.get(state.selectedPart) : null);
    emitState(true);
  }

  function play() {
    state.playing = true;
    state.slowMotion = false;
    state.loopRange = null;
    dirty = true;
    wake();
    emitState(true);
  }

  function pause() {
    state.playing = false;
    dirty = true;
    emitState(true);
  }

  function setSlowMotion(on) {
    state.slowMotion = Boolean(on);
    if (state.slowMotion) state.playing = true;
    dirty = true;
    wake();
    emitState(true);
  }

  function setSpeed(rpm) {
    state.rpm = Math.max(150, Math.min(3000, Number(rpm) || 750));
    state.throttlePulse = false;
    updateKinematics(0);
    dirty = true;
    wake();
    emitState(true);
  }

  function setCutOpen(on) {
    state.cutOpen = Boolean(on);
    state.cutParts = null;
    applyCutawayVisibility();
    updateKinematics(0);
    dirty = true;
    wake();
    emitState(true);
  }

  function stepStroke() {
    state.playing = false;
    state.loopRange = null;
    const cur = strokeForAngle(state.angle);
    const idx = STROKE_ORDER.findIndex(s => s.id === cur.id);
    const next = STROKE_ORDER[(idx + 1) % STROKE_ORDER.length];
    state.angle = next.snap;
    if (!state.cutOpen) {
      state.cutOpen = true;
      state.cutParts = null;
      applyCutawayVisibility();
    }
    updateKinematics(0);
    dirty = true;
    wake();
    emitState(true);
  }

  function shortestAngleDelta(from, to) {
    let d = ((to - from + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return d;
  }

  function showView(name, opts = {}) {
    const spec = VIEWS[name];
    if (!spec) return false;

    state.view = name;
    state.cutOpen = Boolean(spec.cutOpen);
    state.cutParts = spec.cutParts || null;
    state.selectedPart = null;
    state.highlightOverride = spec.highlight || null;
    state.fx = spec.fx || {};
    state.loopRange = spec.loop ? [...spec.loop] : null;
    state.starterCrank = Boolean(spec.starterCrank);
    state.throttlePulse = Boolean(spec.throttlePulse);
    state.corneringDiff = Boolean(spec.corneringDiff);

    if (typeof spec.snapAngle === 'number') {
      state.angle = spec.snapAngle;
    }

    if (reducedMotion || opts.paused) {
      state.playing = false;
      state.slowMotion = Boolean(spec.slow);
    } else if (spec.loop) {
      state.playing = true;
      state.slowMotion = true;
    } else {
      state.playing = true;
      state.slowMotion = Boolean(spec.slow);
    }

    // Normalize yaw glide along shortest arc so orbiting back-and-forth never spins 300 degrees around!
    cam.goalYaw = cam.yaw + shortestAngleDelta(cam.yaw, spec.yaw);
    cam.goalPitch = spec.pitch;
    cam.goalDistance = spec.distance;
    cam.goalTarget.set(...spec.target);
    cam.velYaw = 0;
    cam.velPitch = 0;

    if (reducedMotion || opts.immediate) {
      cam.yaw = spec.yaw;
      cam.goalYaw = spec.yaw;
      cam.pitch = cam.goalPitch;
      cam.distance = cam.goalDistance;
      cam.target.copy(cam.goalTarget);
      cam.gliding = false;
    } else {
      cam.gliding = true;
    }

    overlays.setMode(name);
    applyCutawayVisibility();
    applyHighlights();
    updateKinematics(0);
    updateCameraTransform();
    callbacks.onSelect(null);
    dirty = true;
    wake();
    emitState(true);
    return true;
  }

  function resetCamera() {
    showView(state.view);
  }

  // --- Main Render Loop ---
  function needsLoop() {
    if (!isVisible || !isDocVisible) return false;
    if (state.playing) return true;
    if (cam.gliding) return true;
    if (keys.size > 0) return true;
    if (Math.abs(cam.velYaw) + Math.abs(cam.velPitch) > 0.0004) return true;
    return dirty;
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
  }

  function wake() {
    if (!rafId && isVisible && isDocVisible) {
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick(ts) {
    rafId = 0;
    if (!isVisible || !isDocVisible) return;

    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;

    if (state.playing) {
      const baseDegPerSec = 42 + ((state.rpm - 150) / 2850) * 520;
      const rate = state.slowMotion ? baseDegPerSec * 0.25 : baseDegPerSec;

      if (state.loopRange) {
        const [lo, hi] = state.loopRange;
        state.angle += rate * dt * 0.65;
        if (state.angle > hi || state.angle < lo - 4) state.angle = lo;
      } else {
        state.angle = (state.angle + rate * dt) % 720;
      }
      updateKinematics(dt);
      dirty = true;
      emitState(false);
    }

    if (cam.gliding) {
      const k = 1 - Math.exp(-dt * 5.6);
      cam.yaw += (cam.goalYaw - cam.yaw) * k;
      cam.pitch += (cam.goalPitch - cam.pitch) * k;
      cam.distance += (cam.goalDistance - cam.distance) * k;
      cam.target.lerp(cam.goalTarget, k);
      const rem =
        Math.abs(cam.goalYaw - cam.yaw) +
        Math.abs(cam.goalPitch - cam.pitch) +
        Math.abs(cam.goalDistance - cam.distance) +
        cam.target.distanceTo(cam.goalTarget);
      if (rem < 0.003) {
        cam.yaw = cam.goalYaw;
        cam.pitch = cam.goalPitch;
        cam.distance = cam.goalDistance;
        cam.target.copy(cam.goalTarget);
        cam.gliding = false;
      }
      dirty = true;
    }

    if (keys.size > 0) {
      const turnRate = 1.65 * dt;
      const tiltRate = 1.25 * dt;
      if (keys.has('j')) cam.yaw -= turnRate;
      if (keys.has('l')) cam.yaw += turnRate;
      if (keys.has('i')) cam.pitch += tiltRate;
      if (keys.has('k')) cam.pitch -= tiltRate;
      clampCamera();
      dirty = true;
    }

    if (!pointers.size && !reducedMotion && Math.abs(cam.velYaw) + Math.abs(cam.velPitch) > 0.0004) {
      cam.yaw += cam.velYaw;
      cam.pitch += cam.velPitch;
      clampCamera();
      const damp = Math.exp(-dt * 6.5);
      cam.velYaw *= damp;
      cam.velPitch *= damp;
      dirty = true;
    }

    if (dirty) {
      updateCameraTransform();
      renderer.render(scene, camera);
      dirty = false;
    }

    if (needsLoop()) {
      rafId = requestAnimationFrame(tick);
    }
  }

  overlays.setMode(initViewName);
  applyCutawayVisibility();
  applyHighlights();
  updateKinematics(0);
  updateCameraTransform();
  renderer.render(scene, camera);
  emitState(true);
  if (needsLoop()) wake();

  function dispose() {
    stopLoop();
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVisChange);
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('pointermove', onPointerMove);
    renderer.domElement.removeEventListener('pointerup', onPointerUp);
    renderer.domElement.removeEventListener('pointercancel', onPointerUp);
    renderer.domElement.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    overlays.dispose();
    effects.dispose();
    mats.dispose();
    studioEnv.dispose();
    floorGeo.dispose();
    floorMat.dispose();
    floorRing.geometry.dispose();
    floorRing.material.dispose();
    renderer.dispose();
    container.innerHTML = '';
  }

  return {
    webgl: true,
    stationData,
    partsById,
    showView,
    play,
    pause,
    setSlowMotion,
    setSpeed,
    stepStroke,
    setCutOpen,
    selectPart,
    resetCamera,
    getState,
    setAngle(deg) {
      state.angle = ((deg % 720) + 720) % 720;
      updateKinematics(0);
      dirty = true;
      renderer.render(scene, camera);
      emitState(true);
    },
    dispose
  };
}
