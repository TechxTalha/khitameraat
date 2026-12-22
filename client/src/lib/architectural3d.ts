import { useSyncExternalStore } from 'react';
import * as THREE from 'three';

const emptySubscribe = () => () => {};
let cachedWebGLResult: boolean | null = null;

export function getWebGLSupportCached(): boolean {
  if (typeof window === 'undefined') return false;
  if (cachedWebGLResult !== null) return cachedWebGLResult;
  try {
    const canvas = document.createElement('canvas');
    cachedWebGLResult = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    cachedWebGLResult = false;
  }
  return cachedWebGLResult;
}

export function useWebGLReady(): boolean {
  return useSyncExternalStore(emptySubscribe, getWebGLSupportCached, () => false);
}

// ── Shared Procedural Architectural Surface Textures ──

export function createBrickTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c5bdb0';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 12;
  const cols = 4;
  const rowH = 256 / rows;
  const colW = 256 / cols;
  const tones = ['#a4442b', '#983c24', '#b04e34', '#8e361f', '#ab492e'];

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? colW * 0.5 : 0;
    for (let cl = -1; cl <= cols; cl++) {
      ctx.fillStyle = tones[(r * 7 + cl * 3 + 11) % tones.length];
      ctx.fillRect(cl * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 3.5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCementPlasterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#929088';
  ctx.fillRect(0, 0, 256, 256);

  const strokes = ['#88867e', '#9b9990', '#84827b', '#a29f96'];
  for (let i = 0; i < 480; i++) {
    ctx.fillStyle = strokes[i % strokes.length];
    ctx.fillRect((i * 53) % 256, (i * 97) % 256, 14, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSandstoneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c7b59a';
  ctx.fillRect(0, 0, 256, 256);

  const bands = 8;
  const bh = 256 / bands;
  const stoneTones = ['#d8c7ad', '#cfbda0', '#dfcfb5', '#c8b496'];
  for (let b = 0; b < bands; b++) {
    const xOff = (b % 2) * 64;
    for (let seg = -1; seg < 3; seg++) {
      ctx.fillStyle = stoneTones[(b * 5 + seg + 8) % stoneTones.length];
      ctx.fillRect(seg * 128 + xOff + 1.5, b * bh + 1.5, 125, bh - 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTileFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cec7b8';
  ctx.fillRect(0, 0, 256, 256);

  const cells = 4;
  const step = 256 / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#f1ece1' : '#e9e2d4';
      ctx.fillRect(x * step + 1.5, y * step + 1.5, step - 3, step - 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCedarWoodTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#794927';
  ctx.fillRect(0, 0, 256, 256);
  const grain = ['#6d4020', '#86532e', '#653a1c'];
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = grain[i % grain.length];
    ctx.fillRect(0, i * 6, 256, 2.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoilTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b4946d';
  ctx.fillRect(0, 0, 256, 256);
  const specks = ['#9e7e56', '#c2a47e', '#8e6f4a'];
  for (let i = 0; i < 750; i++) {
    ctx.fillStyle = specks[i % specks.length];
    ctx.fillRect((i * 79) % 256, (i * 149) % 256, 3, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLawnTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#477c3c';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) {
    ctx.fillStyle = y % 2 === 0 ? 'rgba(84,138,68,0.34)' : 'rgba(52,96,42,0.28)';
    ctx.fillRect(0, y * 32, 256, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAsphaltRoadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3a3d3f';
  ctx.fillRect(0, 0, 256, 128);

  const specks = ['#323537', '#44484a', '#2e3032'];
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = specks[i % specks.length];
    ctx.fillRect((i * 61) % 256, (i * 113) % 128, 2, 2);
  }
  ctx.fillStyle = 'rgba(244, 239, 228, 0.72)';
  for (let x = 8; x < 256; x += 48) {
    ctx.fillRect(x, 61, 26, 5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface BuildPiece {
  pivot: THREE.Object3D;
  startAt: number;
  endAt: number;
  axis: 'y' | 'x' | 'z' | 'uniform' | 'sink';
  baseY: number;
}

export function addPiece(
  parent: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  baseY: number,
  z: number,
  material: THREE.Material,
  startAt: number,
  endAt: number,
  axis: BuildPiece['axis'],
  pieces: BuildPiece[],
  edgeMaterial?: THREE.LineBasicMaterial
): THREE.Group {
  const pivot = new THREE.Group();
  if (axis === 'y' || axis === 'sink') {
    pivot.position.set(x, baseY, z);
  } else if (axis === 'x') {
    pivot.position.set(x - w / 2, baseY + h / 2, z);
  } else if (axis === 'z') {
    pivot.position.set(x, baseY + h / 2, z - d / 2);
  } else {
    pivot.position.set(x, baseY + h / 2, z);
  }

  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, material);
  if (axis === 'y' || axis === 'sink') {
    mesh.position.set(0, h / 2, 0);
  } else if (axis === 'x') {
    mesh.position.set(w / 2, 0, 0);
  } else if (axis === 'z') {
    mesh.position.set(0, 0, d / 2);
  }

  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pivot.add(mesh);

  if (edgeMaterial) {
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMaterial));
  }

  parent.add(pivot);
  pieces.push({ pivot, startAt, endAt, axis, baseY });
  return pivot;
}

export function addPipe(
  parent: THREE.Group,
  radius: number,
  len: number,
  x: number,
  baseY: number,
  z: number,
  axis: 'x' | 'y' | 'z',
  material: THREE.Material,
  startAt: number,
  endAt: number,
  pieces: BuildPiece[]
): THREE.Group {
  const pivot = new THREE.Group();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 10);
  const mesh = new THREE.Mesh(geo, material);

  if (axis === 'y') {
    pivot.position.set(x, baseY, z);
    mesh.position.set(0, len / 2, 0);
  } else if (axis === 'x') {
    pivot.position.set(x - len / 2, baseY, z);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(len / 2, 0, 0);
  } else {
    pivot.position.set(x, baseY, z - len / 2);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(0, 0, len / 2);
  }

  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pivot.add(mesh);
  parent.add(pivot);
  pieces.push({ pivot, startAt, endAt, axis, baseY });
  return pivot;
}

export function addPitchedRoof(
  parent: THREE.Group,
  spanX: number,
  peakHeight: number,
  depthZ: number,
  x: number,
  baseY: number,
  z: number,
  material: THREE.Material,
  startAt: number,
  endAt: number,
  pieces: BuildPiece[],
  edgeMaterial?: THREE.LineBasicMaterial
): THREE.Group {
  const shape = new THREE.Shape();
  shape.moveTo(-spanX / 2, 0);
  shape.lineTo(0, peakHeight);
  shape.lineTo(spanX / 2, 0);
  shape.lineTo(-spanX / 2, 0);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: depthZ, bevelEnabled: false });
  geo.translate(0, 0, -depthZ / 2);

  const pivot = new THREE.Group();
  pivot.position.set(x, baseY, z);

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pivot.add(mesh);

  if (edgeMaterial) {
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMaterial));
  }

  parent.add(pivot);
  pieces.push({ pivot, startAt, endAt, axis: 'y', baseY });
  return pivot;
}

export function addGlobeLight(
  parent: THREE.Group,
  x: number,
  baseY: number,
  z: number,
  bracketDx: number,
  bracketDz: number,
  bracketMat: THREE.Material,
  glowMat: THREE.Material,
  startAt: number,
  endAt: number,
  pieces: BuildPiece[]
): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(x, baseY, z);

  const plateGeo =
    Math.abs(bracketDx) >= Math.abs(bracketDz)
      ? new THREE.BoxGeometry(0.03, 0.13, 0.11)
      : new THREE.BoxGeometry(0.11, 0.13, 0.03);
  const plateMesh = new THREE.Mesh(plateGeo, bracketMat);
  plateMesh.castShadow = true;
  pivot.add(plateMesh);

  const armGeo = new THREE.BoxGeometry(
    Math.max(0.045, Math.abs(bracketDx)),
    0.04,
    Math.max(0.045, Math.abs(bracketDz))
  );
  const armMesh = new THREE.Mesh(armGeo, bracketMat);
  armMesh.position.set(bracketDx * 0.5, 0, bracketDz * 0.5);
  armMesh.castShadow = true;
  pivot.add(armMesh);

  const neckGeo = new THREE.CylinderGeometry(0.036, 0.046, 0.065, 10);
  const neckMesh = new THREE.Mesh(neckGeo, bracketMat);
  neckMesh.position.set(bracketDx, 0.04, bracketDz);
  pivot.add(neckMesh);

  const globeGeo = new THREE.SphereGeometry(0.105, 16, 12);
  const globeMesh = new THREE.Mesh(globeGeo, glowMat);
  globeMesh.position.set(bracketDx, 0.145, bracketDz);
  pivot.add(globeMesh);

  parent.add(pivot);
  pieces.push({ pivot, startAt, endAt, axis: 'uniform', baseY });
  return pivot;
}

export interface NarrativeBeat {
  kicker: string;
  headline: string;
  italicAccent: string;
  caption: string;
  materialTag: string;
}

export interface CameraPose {
  yaw: number;
  radius: number;
  camY: number;
  lookY: number;
}

export interface ArchitecturalBuildModel {
  root: THREE.Group;
  baseY: number;
  narratives: readonly NarrativeBeat[];
  beatForProgress: (p: number) => number;
  update: (p: number) => void;
  cameraPose: (p: number) => CameraPose;
}

export interface ArchitecturalPalette {
  soilMat: THREE.MeshStandardMaterial;
  carvedPitFloorMat: THREE.MeshStandardMaterial;
  carvedBankWallMat: THREE.MeshStandardMaterial;
  bhartiSoilMat: THREE.MeshStandardMaterial;
  pccMat: THREE.MeshStandardMaterial;
  rccMat: THREE.MeshStandardMaterial;
  dpcMat: THREE.MeshStandardMaterial;
  rebarMat: THREE.MeshStandardMaterial;
  brickMat: THREE.MeshStandardMaterial;
  greyCementPlasterMat: THREE.MeshStandardMaterial;
  sandstoneMat: THREE.MeshStandardMaterial;
  tileMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  interiorPaintMat: THREE.MeshStandardMaterial;
  creamWeathercoatMat: THREE.MeshStandardMaterial;
  charcoalMetalMat: THREE.MeshStandardMaterial;
  lanternGlowMat: THREE.MeshStandardMaterial;
  lawnMat: THREE.MeshStandardMaterial;
  hedgeMat: THREE.MeshStandardMaterial;
  paverMat: THREE.MeshStandardMaterial;
  asphaltMat: THREE.MeshStandardMaterial;
  pvcPipeMat: THREE.MeshStandardMaterial;
  pprcPipeMat: THREE.MeshStandardMaterial;
  firePipeMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
  linenWhiteMat: THREE.MeshStandardMaterial;
  sageUpholsteryMat: THREE.MeshStandardMaterial;
  slateFabricMat: THREE.MeshStandardMaterial;
  bathTileMat: THREE.MeshStandardMaterial;
  darkScreenMat: THREE.MeshStandardMaterial;
  stakeMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshPhysicalMaterial;
  curtainGlassMat: THREE.MeshPhysicalMaterial;
  poolWaterMat: THREE.MeshPhysicalMaterial;
  chunaMat: THREE.LineBasicMaterial;
  edgeMat: THREE.LineBasicMaterial;
}

export function createArchitecturalPalette(): {
  palette: ArchitecturalPalette;
  disposables: Array<{ dispose: () => void }>;
} {
  const brickTex = createBrickTexture();
  const cementPlasterTex = createCementPlasterTexture();
  const sandstoneTex = createSandstoneTexture();
  const tileTex = createTileFloorTexture();
  const woodTex = createCedarWoodTexture();
  const soilTex = createSoilTexture();
  const lawnTex = createLawnTexture();
  const asphaltTex = createAsphaltRoadTexture();

  const palette: ArchitecturalPalette = {
    soilMat: new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.96 }),
    carvedPitFloorMat: new THREE.MeshStandardMaterial({ color: 0x5c4029, roughness: 0.98 }),
    carvedBankWallMat: new THREE.MeshStandardMaterial({ color: 0x7c5a3d, roughness: 0.96 }),
    bhartiSoilMat: new THREE.MeshStandardMaterial({ color: 0xcab496, roughness: 0.94 }),
    pccMat: new THREE.MeshStandardMaterial({ color: 0xa7a59d, roughness: 0.92 }),
    rccMat: new THREE.MeshStandardMaterial({ color: 0x807f7a, roughness: 0.78, metalness: 0.08 }),
    dpcMat: new THREE.MeshStandardMaterial({ color: 0x262523, roughness: 0.92 }),
    rebarMat: new THREE.MeshStandardMaterial({ color: 0x484d52, roughness: 0.38, metalness: 0.75 }),
    brickMat: new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.86 }),
    greyCementPlasterMat: new THREE.MeshStandardMaterial({ map: cementPlasterTex, roughness: 0.9 }),
    sandstoneMat: new THREE.MeshStandardMaterial({ map: sandstoneTex, roughness: 0.8 }),
    tileMat: new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.3, metalness: 0.06 }),
    woodMat: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62 }),
    interiorPaintMat: new THREE.MeshStandardMaterial({ color: 0xf8f5ee, roughness: 0.68 }),
    creamWeathercoatMat: new THREE.MeshStandardMaterial({ color: 0xf3eee1, roughness: 0.72 }),
    charcoalMetalMat: new THREE.MeshStandardMaterial({ color: 0x2a312d, roughness: 0.42, metalness: 0.34 }),
    lanternGlowMat: new THREE.MeshStandardMaterial({
      color: 0xffefc9,
      emissive: 0xd99b42,
      emissiveIntensity: 0.46,
      roughness: 0.35,
    }),
    lawnMat: new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.92 }),
    hedgeMat: new THREE.MeshStandardMaterial({ color: 0x33692f, roughness: 0.88 }),
    paverMat: new THREE.MeshStandardMaterial({ color: 0xd8d1c2, roughness: 0.85 }),
    asphaltMat: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.88 }),
    pvcPipeMat: new THREE.MeshStandardMaterial({ color: 0xdce1e4, roughness: 0.35, metalness: 0.08 }),
    pprcPipeMat: new THREE.MeshStandardMaterial({ color: 0x2f8a4b, roughness: 0.32, metalness: 0.08 }),
    firePipeMat: new THREE.MeshStandardMaterial({ color: 0x9f3326, roughness: 0.35, metalness: 0.25 }),
    chromeMat: new THREE.MeshStandardMaterial({ color: 0xcfd6d8, roughness: 0.2, metalness: 0.78 }),
    brassMat: new THREE.MeshStandardMaterial({ color: 0xc8a45c, roughness: 0.28, metalness: 0.68 }),
    linenWhiteMat: new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.85 }),
    sageUpholsteryMat: new THREE.MeshStandardMaterial({ color: 0x5c6d58, roughness: 0.84 }),
    slateFabricMat: new THREE.MeshStandardMaterial({ color: 0x4b514e, roughness: 0.82 }),
    bathTileMat: new THREE.MeshStandardMaterial({ color: 0xbac0ba, roughness: 0.35, metalness: 0.05 }),
    darkScreenMat: new THREE.MeshStandardMaterial({ color: 0x161918, roughness: 0.18, metalness: 0.35 }),
    stakeMat: new THREE.MeshStandardMaterial({ color: 0x388840 }),
    glassMat: new THREE.MeshPhysicalMaterial({
      color: 0x405d50,
      roughness: 0.12,
      metalness: 0.12,
      transparent: true,
      opacity: 0.46,
    }),
    curtainGlassMat: new THREE.MeshPhysicalMaterial({
      color: 0x355145,
      roughness: 0.1,
      metalness: 0.18,
      transparent: true,
      opacity: 0.56,
    }),
    poolWaterMat: new THREE.MeshPhysicalMaterial({
      color: 0x4a8784,
      roughness: 0.08,
      transparent: true,
      opacity: 0.78,
    }),
    chunaMat: new THREE.LineBasicMaterial({ color: 0xf7f5ef, transparent: true, opacity: 0.78 }),
    edgeMat: new THREE.LineBasicMaterial({ color: 0x4f483d, transparent: true, opacity: 0.15 }),
  };

  return {
    palette,
    disposables: [
      brickTex,
      cementPlasterTex,
      sandstoneTex,
      tileTex,
      woodTex,
      soilTex,
      lawnTex,
      asphaltTex,
      ...Object.values(palette),
    ],
  };
}

export function applyBuildPiecesProgress(pieces: BuildPiece[], progress: number) {
  for (const item of pieces) {
    const span = Math.max(0.01, item.endAt - item.startAt);
    const rawT = (progress - item.startAt) / span;
    const clampedT = Math.min(1, Math.max(0, rawT));
    const eased = 1 - Math.pow(1 - clampedT, 3);

    if (eased <= 0.004) {
      item.pivot.visible = false;
    } else {
      item.pivot.visible = true;
      const s = Math.max(0.005, eased);
      if (item.axis === 'y') {
        item.pivot.scale.set(1, s, 1);
      } else if (item.axis === 'x') {
        item.pivot.scale.set(s, 1, 1);
      } else if (item.axis === 'z') {
        item.pivot.scale.set(1, 1, s);
      } else {
        item.pivot.scale.set(s, 1, s);
      }
    }
  }
}

export function disposeSceneResources(
  scene: THREE.Scene,
  resources: Array<{ dispose: () => void }>
) {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
    }
  });
  resources.forEach((r) => r.dispose());
}
