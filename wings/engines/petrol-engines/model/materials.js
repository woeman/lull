// Procedural museum studio environment and physically-based PBR metal materials
// for the Lull four-cylinder petrol engine cutaway. Zero external texture files.
import * as THREE from '../../../../vendor/three/three.module.min.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Smooth silky unidirectional brushed-metal roughness & bump texture.
function makeBrushedTexture(seed = 11, contrast = 1) {
  const size = 512;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const rng = seeded(seed);

  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);

  for (let i = 0; i < 42; i++) {
    const y = rng() * size;
    const h = 4 + rng() * 24;
    const v = Math.round(128 + (rng() - 0.5) * 26 * contrast);
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, 'rgba(128,128,128,0)');
    grad.addColorStop(0.5, `rgba(${v},${v},${v},0.35)`);
    grad.addColorStop(1, 'rgba(128,128,128,0)');
    g.fillStyle = grad;
    g.fillRect(0, y, size, h);
  }

  g.lineWidth = 1;
  for (let i = 0; i < 650; i++) {
    const y = rng() * size;
    const v = Math.round(128 + (rng() - 0.5) * 58 * contrast);
    g.strokeStyle = `rgba(${v},${v},${v},${(0.14 + rng() * 0.22).toFixed(3)})`;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(size, y + (rng() - 0.5) * 1.4);
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

// Subtle fine sand-cast iron texture (soft organic grain, never blocky pixels).
function makeCastIronTexture(seed = 29) {
  const size = 512;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const rng = seeded(seed);

  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 10 + rng() * 28;
    const v = Math.round(128 + (rng() - 0.5) * 34);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
    grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  for (let i = 0; i < 3200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1.2 + rng() * 2.4;
    const v = Math.round(128 + (rng() - 0.5) * 68);
    g.fillStyle = `rgba(${v},${v},${v},0.22)`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.anisotropy = 4;
  return tex;
}

// Plateau-honed cylinder liner cross-hatch texture (fine 45-degree diagonal lines).
function makeHonedTexture(seed = 47) {
  const size = 512;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const rng = seeded(seed);

  g.fillStyle = '#848484';
  g.fillRect(0, 0, size, size);

  g.lineWidth = 1;
  for (let i = 0; i < 360; i++) {
    const offset = rng() * size * 2 - size;
    const dir = i % 2 === 0 ? 1 : -1;
    const v = Math.round(128 + (rng() - 0.5) * 52);
    g.strokeStyle = `rgba(${v},${v},${v},0.18)`;
    g.beginPath();
    if (dir > 0) {
      g.moveTo(offset, 0);
      g.lineTo(offset + size, size);
    } else {
      g.moveTo(offset, size);
      g.lineTo(offset + size, 0);
    }
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = 4;
  return tex;
}

// Fine ceramic honeycomb monolith pattern for catalytic converter interior.
function makeHoneycombTexture() {
  const size = 512;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  g.fillStyle = '#bfb5a2';
  g.fillRect(0, 0, size, size);
  const r = 8;
  const dx = r * 1.732;
  const dy = r * 1.5;
  for (let row = -1; row < size / dy + 2; row++) {
    for (let col = -1; col < size / dx + 2; col++) {
      const cx = col * dx + (row % 2 ? dx / 2 : 0);
      const cy = row * dy;
      g.fillStyle = '#3c3630';
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + Math.PI / 6;
        const px = cx + Math.cos(a) * (r * 0.72);
        const py = cy + Math.sin(a) * (r * 0.72);
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  tex.anisotropy = 4;
  return tex;
}

// Fine brazed-aluminium automotive radiator micro-fin & tube core texture.
function makeRadiatorCoreTexture() {
  const size = 512;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  g.fillStyle = '#1b2330';
  g.fillRect(0, 0, size, size);

  // Fine corrugated horizontal aluminium cooling fins
  for (let y = 0; y < size; y += 6) {
    g.fillStyle = y % 12 === 0 ? '#5b6778' : '#3a4454';
    g.fillRect(0, y, size, 2.2);
  }
  // Vertical flattened brazed coolant tubes
  for (let x = 8; x < size; x += 22) {
    const grad = g.createLinearGradient(x - 4, 0, x + 4, 0);
    grad.addColorStop(0, '#444e5e');
    grad.addColorStop(0.5, '#9eaab8');
    grad.addColorStop(1, '#3d4756');
    g.fillStyle = grad;
    g.fillRect(x - 3.5, 0, 7, size);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

// Soft gaussian radial sprite for subtle mist / exhaust / coolant / spark particles.
export function makeSoftParticleTexture() {
  const size = 128;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.58)');
  grad.addColorStop(0.65, 'rgba(255,255,255,0.16)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// Bespoke museum studio PMREM environment map for lifelike brushed steel, cast iron & brass.
export function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c1528);

  const domeGeo = new THREE.SphereGeometry(32, 32, 20);
  const domeMat = new THREE.MeshBasicMaterial({ color: 0x111e39, side: THREE.BackSide });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  const addPanel = (w, h, color, pos, look) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    mesh.position.set(...pos);
    mesh.lookAt(...look);
    envScene.add(mesh);
  };

  // Warm overhead museum gallery softbox
  addPanel(24, 14, new THREE.Color(2.55, 2.44, 2.24), [2.0, 14, 7.0], [0, 0, 0]);
  // Cool slate-blue left fill reflector
  addPanel(16, 10, new THREE.Color(1.05, 1.28, 1.68), [-14, 6.0, 9], [0, 0, 0]);
  // Warm champagne-gold right rim reflector for machined bevels & brass gleam
  addPanel(14, 9, new THREE.Color(1.85, 1.55, 1.15), [14, 5.0, -7], [0, 0, 0]);
  // Back overhead rim strip separating camshafts, head & manifolds from navy background
  addPanel(22, 5, new THREE.Color(1.45, 1.65, 2.05), [-1, 11, -12], [0, 0, 0]);
  // Subtle lower bounce plane so crank webs, sump fins & tyres read cleanly
  addPanel(22, 14, new THREE.Color(0.36, 0.45, 0.62), [-1, -11, 4], [0, 0, 0]);
  // Low front fill card so recessed cutaway bores stay readable
  addPanel(12, 6, new THREE.Color(0.85, 0.94, 1.1), [2, -1.5, 14], [0, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  domeGeo.dispose();
  domeMat.dispose();
  envScene.traverse(obj => {
    if (obj.isMesh) {
      obj.geometry?.dispose();
      obj.material?.dispose();
    }
  });
  pmrem.dispose();
  return rt;
}

export function createMaterialLibrary() {
  const brushed = makeBrushedTexture(17, 1.0);
  const brushedFine = makeBrushedTexture(31, 0.65);
  const castIron = makeCastIronTexture(53);
  const honed = makeHonedTexture(71);
  const honeycomb = makeHoneycombTexture();
  const radTex = makeRadiatorCoreTexture();

  const textures = [brushed, brushedFine, castIron, honed, honeycomb, radTex];

  const base = {
    castIron: new THREE.MeshStandardMaterial({
      color: 0x424c5c,
      metalness: 0.74,
      roughness: 0.54,
      roughnessMap: castIron,
      bumpMap: castIron,
      bumpScale: 0.012
    }),
    darkCastIron: new THREE.MeshStandardMaterial({
      color: 0x2f3746,
      metalness: 0.68,
      roughness: 0.56,
      roughnessMap: castIron,
      bumpMap: castIron,
      bumpScale: 0.01
    }),
    castAluminium: new THREE.MeshStandardMaterial({
      color: 0xc2cbd6,
      metalness: 0.85,
      roughness: 0.33,
      roughnessMap: brushedFine,
      bumpMap: brushedFine,
      bumpScale: 0.005
    }),
    machinedAluminium: new THREE.MeshStandardMaterial({
      color: 0xd9e1ea,
      metalness: 0.91,
      roughness: 0.22,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.004
    }),
    forgedSteel: new THREE.MeshStandardMaterial({
      color: 0x95a1b0,
      metalness: 0.89,
      roughness: 0.28,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.006
    }),
    polishedSteel: new THREE.MeshStandardMaterial({
      color: 0xe0e7f0,
      metalness: 0.96,
      roughness: 0.14,
      roughnessMap: brushedFine,
      bumpMap: brushedFine,
      bumpScale: 0.002
    }),
    honedSteel: new THREE.MeshStandardMaterial({
      color: 0xa1acb9,
      metalness: 0.92,
      roughness: 0.24,
      roughnessMap: honed,
      bumpMap: honed,
      bumpScale: 0.005
    }),
    springSteel: new THREE.MeshStandardMaterial({
      color: 0x4d5768,
      metalness: 0.86,
      roughness: 0.28
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd1a65c,
      metalness: 0.92,
      roughness: 0.22,
      roughnessMap: brushedFine,
      bumpMap: brushedFine,
      bumpScale: 0.003
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc27b56,
      metalness: 0.90,
      roughness: 0.26,
      roughnessMap: brushedFine,
      bumpMap: brushedFine,
      bumpScale: 0.003
    }),
    exhaustBronze: new THREE.MeshStandardMaterial({
      color: 0xa88b72,
      metalness: 0.86,
      roughness: 0.31,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.005
    }),
    // Refined museum cutaway machined edge finish (warm satin bronze-terracotta, zero neon)
    cutawayFace: new THREE.MeshStandardMaterial({
      color: 0xb6764f,
      metalness: 0.68,
      roughness: 0.34,
      roughnessMap: brushedFine,
      bumpMap: brushedFine,
      bumpScale: 0.003
    }),
    coolantChannel: new THREE.MeshStandardMaterial({
      color: 0x2d5e72,
      metalness: 0.44,
      roughness: 0.48,
      bumpMap: castIron,
      bumpScale: 0.008
    }),
    radiatorCore: new THREE.MeshStandardMaterial({
      color: 0xc8d2de,
      map: radTex,
      bumpMap: radTex,
      bumpScale: 0.018,
      metalness: 0.78,
      roughness: 0.36
    }),
    ceramic: new THREE.MeshStandardMaterial({
      color: 0xeee9dd,
      metalness: 0.04,
      roughness: 0.16
    }),
    honeycomb: new THREE.MeshStandardMaterial({
      color: 0xd8d0be,
      map: honeycomb,
      bumpMap: honeycomb,
      bumpScale: 0.02,
      metalness: 0.18,
      roughness: 0.62
    }),
    darkPolymer: new THREE.MeshStandardMaterial({
      color: 0x29303c,
      metalness: 0.14,
      roughness: 0.44
    }),
    hoseRubber: new THREE.MeshStandardMaterial({
      color: 0x232934,
      metalness: 0.08,
      roughness: 0.72,
      bumpMap: castIron,
      bumpScale: 0.003
    }),
    beltRubber: new THREE.MeshStandardMaterial({
      color: 0x222630,
      metalness: 0.08,
      roughness: 0.84
    }),
    tyreRubber: new THREE.MeshStandardMaterial({
      color: 0x1e222b,
      metalness: 0.05,
      roughness: 0.86,
      bumpMap: castIron,
      bumpScale: 0.004
    }),
    standIron: new THREE.MeshStandardMaterial({
      color: 0x20293b,
      metalness: 0.62,
      roughness: 0.52
    })
  };

  const partMaterials = new Map();
  const clonedList = [];
  const thermalMaterials = [];

  function forPart(partId, matName, opts = {}) {
    const key = partId + ':' + matName + (opts.thermal ? ':th' : '');
    if (partMaterials.has(key)) return partMaterials.get(key);
    const src = base[matName];
    if (!src) throw new Error('Unknown material: ' + matName);
    const mat = src.clone();
    mat.userData.partId = partId;
    mat.userData.baseEmissive = mat.emissive.clone();
    mat.userData.thermal = !!opts.thermal;
    mat.userData.thermalLevel = 0;
    partMaterials.set(key, mat);
    clonedList.push(mat);
    if (opts.thermal) thermalMaterials.push(mat);
    return mat;
  }

  const HI_COLOR = new THREE.Color(0xd6a656);
  const HEAT_COLOR = new THREE.Color(0xb83c12);
  let highlightedIds = new Set();

  function applyEmissive(mat) {
    const isHi = highlightedIds.has(mat.userData.partId);
    const th = mat.userData.thermal ? mat.userData.thermalLevel : 0;
    if (isHi) {
      mat.emissive.copy(HI_COLOR);
      mat.emissiveIntensity = 0.21;
    } else if (th > 0.005) {
      mat.emissive.copy(HEAT_COLOR);
      mat.emissiveIntensity = th;
    } else {
      mat.emissive.copy(mat.userData.baseEmissive);
      mat.emissiveIntensity = 0;
    }
  }

  function setHighlight(partIds) {
    highlightedIds = new Set(
      !partIds ? [] : Array.isArray(partIds) ? partIds : [partIds]
    );
    for (const mat of clonedList) applyEmissive(mat);
  }

  function setThermalGlow(partId, level) {
    for (const mat of thermalMaterials) {
      if (!partId || mat.userData.partId === partId) {
        mat.userData.thermalLevel = level;
        applyEmissive(mat);
      }
    }
  }

  function dispose() {
    for (const m of Object.values(base)) m.dispose();
    for (const m of clonedList) m.dispose();
    for (const t of textures) t.dispose();
  }

  return { base, forPart, setHighlight, setThermalGlow, dispose };
}
