// Lull 3D Four-Cylinder Petrol Engine runtime & controller.
// Self-contained ES module importing only local vendor/three/three.module.min.js.
// Supports drag orbit, pinch/wheel zoom, I/J/K/L keys, raycast part picking,
// Play/Pause/Slow motion/Next stroke/Speed/Cut open, showView(name),
// off-screen pause (IntersectionObserver + visibilitychange),
// prefers-reduced-motion calm mode, and WebGL-unavailable still-image fallback.
import * as THREE from '../../../../vendor/three/three.module.min.js';
import { createStudioEnvironment, createMaterialLibrary } from './materials.js';
import { SPEC, buildCoreEngine } from './geometry-core.js';
import { buildAuxiliarySystems } from './geometry-systems.js';
import { createEngineEffects } from './effects.js';

const STROKE_ORDER = [
  { id: 'intake', name: 'Intake', start: 0, end: 180, snap: 92, loop: [18, 168] },
  { id: 'compression', name: 'Compression', start: 180, end: 360, snap: 294, loop: [195, 350] },
  { id: 'power', name: 'Power', start: 360, end: 540, snap: 386, loop: [358, 520] },
  { id: 'exhaust', name: 'Exhaust', start: 540, end: 720, snap: 632, loop: [552, 706] }
];

// Step 1 camera & choreography views (Step 2 adds the remaining lesson views cleanly to this table).
export const STEP1_VIEWS = {
  whole: {
    label: 'Whole',
    yaw: 0.46,
    pitch: 0.22,
    distance: 11.4,
    target: [-1.05, 0.24, 0.0],
    cutOpen: false,
    highlight: null,
    loop: null,
    slow: false,
    coolantBoost: false
  },
  'cut-open': {
    label: 'Cut open',
    yaw: 0.36,
    pitch: 0.21,
    distance: 9.7,
    target: [-0.08, 0.66, 0.0],
    cutOpen: true,
    highlight: null,
    loop: null,
    slow: false,
    coolantBoost: false
  },
  intake: {
    label: 'Intake',
    yaw: 0.24,
    pitch: 0.14,
    distance: 3.95,
    target: [1.58, 1.06, -0.05],
    cutOpen: true,
    highlight: ['inlet-valves', 'injectors'],
    snapAngle: 94,
    loop: [18, 170],
    slow: true,
    coolantBoost: false
  },
  compression: {
    label: 'Compression',
    yaw: 0.22,
    pitch: 0.13,
    distance: 3.85,
    target: [1.62, 1.04, 0.0],
    cutOpen: true,
    highlight: ['pistons'],
    snapAngle: 298,
    loop: [194, 352],
    slow: true,
    coolantBoost: false
  },
  spark: {
    label: 'Spark',
    yaw: -0.22,
    pitch: -0.01,
    distance: 3.15,
    target: [1.66, 1.48, 0.0],
    cutOpen: true,
    highlight: ['spark-plugs'],
    snapAngle: 364,
    loop: [354, 412],
    slow: true,
    coolantBoost: false
  },
  power: {
    label: 'Power',
    yaw: 0.26,
    pitch: 0.14,
    distance: 3.95,
    target: [1.62, 1.04, 0.0],
    cutOpen: true,
    highlight: ['conrods'],
    snapAngle: 412,
    loop: [358, 524],
    slow: true,
    coolantBoost: false
  },
  'exhaust-stroke': {
    label: 'Exhaust',
    yaw: 0.34,
    pitch: 0.16,
    distance: 3.95,
    target: [1.66, 1.04, 0.08],
    cutOpen: true,
    highlight: ['exhaust-valves'],
    snapAngle: 632,
    loop: [550, 708],
    slow: true,
    coolantBoost: false
  }
};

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

// Which cylinder (1..4) is currently in its Power stroke?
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

  // Load station metadata (parts & pack-sourced sentences)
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

  // --- Fallback when 3D / WebGL is unavailable ---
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

    const noopApi = {
      webgl: false,
      stationData,
      partsById,
      showView: () => {},
      play: () => {},
      pause: () => {},
      setSlowMotion: () => {},
      setSpeed: () => {},
      stepStroke: () => {},
      setCutOpen: () => {},
      selectPart: id => callbacks.onSelect(id ? partsById.get(id) || null : null),
      resetCamera: () => {},
      getState: () => ({ webgl: false, playing: false, cutOpen: true, rpm: 750, angle: 386, stroke: strokeForAngle(386), firingCylinder: 1, view: 'cut-open', selectedPart: null }),
      dispose: () => { container.innerHTML = ''; }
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1324); // Lull Deep Observatory Navy
  scene.fog = new THREE.FogExp2(0x0b1324, 0.022);

  const studioEnv = createStudioEnvironment(renderer);
  scene.environment = studioEnv.texture;
  scene.environmentIntensity = 1.18;

  const camera = new THREE.PerspectiveCamera(34, 16 / 10, 0.15, 70);

  // --- Soft Museum Studio Lighting & Real Shadows ---
  const hemi = new THREE.HemisphereLight(0xd8e4f5, 0x16223c, 0.55);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.35);
  keyLight.position.set(5.5, 9.5, 7.2);
  keyLight.castShadow = true;
  const isCompact = window.innerWidth <= 640;
  keyLight.shadow.mapSize.set(isCompact ? 1024 : 2048, isCompact ? 1024 : 2048);
  keyLight.shadow.camera.near = 1.5;
  keyLight.shadow.camera.far = 26;
  keyLight.shadow.camera.left = -8.5;
  keyLight.shadow.camera.right = 7.5;
  keyLight.shadow.camera.top = 5.5;
  keyLight.shadow.camera.bottom = -4.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.018;
  scene.add(keyLight);

  // Cool sky fill from left-front so cast iron shadows hold crisp blue-slate detail
  const fillLight = new THREE.DirectionalLight(0x9bc0e8, 0.92);
  fillLight.position.set(-7.5, 4.2, 6.0);
  scene.add(fillLight);

  // Warm burnished-gold museum rim light from rear-right to outline machined edges & brass
  const rimLight = new THREE.DirectionalLight(0xffe0b2, 1.15);
  rimLight.position.set(6.5, 5.2, -7.5);
  scene.add(rimLight);

  // Subtle low cutaway fill light aimed gently into the cylinder bores
  const boreFill = new THREE.DirectionalLight(0xc2d8f2, 0.52);
  boreFill.position.set(1.5, 0.2, 6.5);
  scene.add(boreFill);

  // Cool back-side museum gallery fill so orbiting to the intake/rear side reveals rich cast-iron detail
  const backFill = new THREE.DirectionalLight(0xa4c0e2, 0.62);
  backFill.position.set(-4.5, 3.5, -9.5);
  scene.add(backFill);

  // Dark seamless museum studio plinth / shadow catcher floor at FLOOR_Y (-1.96)
  const floorGeo = new THREE.CircleGeometry(18, 64).rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0d172c,
    metalness: 0.18,
    roughness: 0.78
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(-1.1, SPEC.FLOOR_Y, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle concentric engraved gold museum floor hairline ring (echoes Lull's Observatory aesthetic)
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(6.95, 7.01, 96).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xd4af6a, transparent: true, opacity: 0.18 })
  );
  floorRing.position.set(-1.1, SPEC.FLOOR_Y + 0.004, 0);
  scene.add(floorRing);

  // --- Assemble Full Engine + Auxiliary Systems + Volumetric Effects ---
  const mats = createMaterialLibrary();
  const core = buildCoreEngine(mats);
  const aux = buildAuxiliarySystems(mats);
  const effects = createEngineEffects(mats, core, aux);

  const world = new THREE.Group();
  world.add(core.root, aux.root, effects.group);
  scene.add(world);

  // --- State ---
  const state = {
    angle: 386,                  // Start on dramatic Power stroke burn when paused for reduced motion
    rpm: 750,
    playing: !reducedMotion,
    slowMotion: false,
    cutOpen: true,
    view: 'cut-open',
    selectedPart: null,
    highlightOverride: null,
    loopRange: null,             // [startDeg, endDeg] when focused on a specific stroke view
    coolantBoost: false
  };

  // Camera orbit state + smooth glide target
  const cam = {
    yaw: STEP1_VIEWS['cut-open'].yaw,
    pitch: STEP1_VIEWS['cut-open'].pitch,
    distance: STEP1_VIEWS['cut-open'].distance,
    target: new THREE.Vector3(...STEP1_VIEWS['cut-open'].target),
    goalYaw: STEP1_VIEWS['cut-open'].yaw,
    goalPitch: STEP1_VIEWS['cut-open'].pitch,
    goalDistance: STEP1_VIEWS['cut-open'].distance,
    goalTarget: new THREE.Vector3(...STEP1_VIEWS['cut-open'].target),
    velYaw: 0,
    velPitch: 0,
    gliding: false
  };

  // Scale distance slightly wider on narrow portrait phones so the whole engine sits cleanly below HUD!
  function aspectDistanceFactor() {
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;
    const aspect = w / Math.max(1, h);
    return aspect < 1.18 ? 1.24 / Math.max(0.66, aspect) : 1.0;
  }

  function applyCutawayVisibility() {
    const open = state.cutOpen;
    core.frontCutawayGroup.visible = !open;
    aux.exhaust.upperHeadersGroup.visible = !open;
    aux.exhaust.catOuterShell.visible = !open;
    aux.drivetrain.gbFrontCover.visible = !open;
    aux.drivetrain.diffFrontCover.visible = !open;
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

  // --- Exact Kinematic Update (Crankshaft 2:1 Camshafts, Valves, Firing Order 1-3-4-2, Cooling, Drivetrain) ---
  function updateKinematics(dt) {
    const crankRad = (state.angle * Math.PI) / 180;
    const camRad = crankRad * 0.5; // EXACT 2:1 ratio (2 crank turns per 1 cam turn!)

    // 1. Crankshaft & Flywheel
    core.crankshaft.rotation.x = crankRad;
    core.flywheel.rotation.x = crankRad;

    // 2. Pistons & Connecting Rods (exact slider-crank geometry, 0-180-180-0 throws)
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

      // 3. Inlet & Exhaust Valves (smooth raised-cosine lift matching cam lobes & compressing springs!)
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

    // 5. Throttle Butterfly Plate opens smoothly with engine speed slider (150..3000 RPM)
    const throttleFrac = Math.max(0, Math.min(1, (state.rpm - 150) / (3000 - 150)));
    core.throttlePivot.rotation.y = 0.14 + throttleFrac * 1.32;

    // 6. Cooling System (water pump impeller & pulley + cooling fan)
    aux.cooling.crankAccPulley.rotation.x = crankRad;
    aux.cooling.impeller.rotation.x = crankRad * (0.22 / 0.175);
    aux.cooling.fanGroup.rotation.x = crankRad * 0.85;

    // 7. Simplified Drivetrain behind flywheel (clutch, gearbox gears, propshaft, differential, wheels)
    const gearRatio = 2.6;
    const finalDrive = 3.2;
    const outRad = crankRad / gearRatio;
    const wheelRad = outRad / finalDrive;
    aux.drivetrain.clutchGroup.rotation.x = crankRad;
    aux.drivetrain.gbInputShaft.rotation.x = crankRad;
    aux.drivetrain.gbLayShaft.rotation.x = -crankRad * (18 / 24);
    aux.drivetrain.gbOutputShaft.rotation.x = outRad;
    aux.drivetrain.propshaft.rotation.x = outRad;
    aux.drivetrain.diffPinion.rotation.x = outRad;
    aux.drivetrain.diffCarrier.rotation.z = -wheelRad;
    for (const wg of aux.drivetrain.wheelGroups) wg.rotation.z = -wheelRad;

    // 8. Volumetric chamber gas, spark, steady flame front, mist, exhaust, coolant & thermal metal glow
    effects.update(state.angle, dt, state.rpm, state.cutOpen);
    effects.setCoolantEmphasis(state.coolantBoost);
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

  // --- Offscreen & Tab Visibility Pausing (ZERO GPU draw when off-screen or hidden!) ---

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
    cam.distance = Math.max(2.3, Math.min(16.5, cam.distance));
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
    dirty = true;
    wake();
    emitState(true);
  }

  function setCutOpen(on) {
    state.cutOpen = Boolean(on);
    applyCutawayVisibility();
    dirty = true;
    wake();
    emitState(true);
  }

  function stepStroke() {
    // Advance Cylinder 1 cleanly to the next stroke showcase moment and pause for inspection
    state.playing = false;
    state.loopRange = null;
    const cur = strokeForAngle(state.angle);
    const idx = STROKE_ORDER.findIndex(s => s.id === cur.id);
    const next = STROKE_ORDER[(idx + 1) % STROKE_ORDER.length];
    state.angle = next.snap;
    if (!state.cutOpen) {
      state.cutOpen = true;
      applyCutawayVisibility();
    }
    updateKinematics(0);
    dirty = true;
    wake();
    emitState(true);
  }

  function showView(name, opts = {}) {
    const spec = STEP1_VIEWS[name];
    if (!spec) return false;

    state.view = name;
    state.cutOpen = Boolean(spec.cutOpen);
    state.selectedPart = null;
    state.highlightOverride = spec.highlight || null;
    state.coolantBoost = Boolean(spec.coolantBoost);
    state.loopRange = spec.loop ? [...spec.loop] : null;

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

    cam.goalYaw = spec.yaw;
    cam.goalPitch = spec.pitch;
    cam.goalDistance = spec.distance;
    cam.goalTarget.set(...spec.target);
    cam.velYaw = 0;
    cam.velPitch = 0;

    if (reducedMotion || opts.immediate) {
      cam.yaw = cam.goalYaw;
      cam.pitch = cam.goalPitch;
      cam.distance = cam.goalDistance;
      cam.target.copy(cam.goalTarget);
      cam.gliding = false;
    } else {
      cam.gliding = true;
    }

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

  // --- Main Render Loop (Auto-stops when paused + idle, or off-screen!) ---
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

    // 1. Engine cycle advance
    if (state.playing) {
      // Clear watchable cutaway speed scaled smoothly from 150..3000 RPM slider
      const baseDegPerSec = 42 + ((state.rpm - 150) / 2850) * 520;
      const rate = state.slowMotion ? baseDegPerSec * 0.24 : baseDegPerSec;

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

    // 2. Smooth camera glide on showView()
    if (cam.gliding) {
      const k = 1 - Math.exp(-dt * 5.8);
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

    // 3. Keyboard I / J / K / L orbit & tilt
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

    // 4. Gentle drag inertia (disabled when reduced motion is on)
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

  // Initial pose & draw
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
    // Expose angle setter for deterministic inspection / screenshots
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
