import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface NarrativeBeat {
  kicker: string;
  headline: string;
  italicAccent: string;
  caption: string;
  materialTag: string;
}

const ARCHITECTURAL_NARRATIVE: readonly NarrativeBeat[] = [
  {
    kicker: 'Site Preparation',
    headline: 'A Virgin',
    italicAccent: 'Kanal Earth.',
    caption:
      'Survey benchmarks establish road level and 50 × 90 ft plot corners before the first spade breaks Punjab loam.',
    materialTag: '50 × 90 ft Benchmark Grid',
  },
  {
    kicker: 'Sub-Surface Works',
    headline: 'Carved Into',
    italicAccent: 'Bearing Clay.',
    caption:
      'Foundation trenches excavate cleanly below grade, receiving Lean Concrete PCC bedding pads and stepped RCC column footings.',
    materialTag: 'Deep Excavation · Lean PCC',
  },
  {
    kicker: 'Plinth & Sub-Slab MEP',
    headline: 'Beams, Tanks',
    italicAccent: '& Sewerage.',
    caption:
      'Driveway underground water tank (UGWT), 4-inch & 6-inch uPVC drain mains, side inspection chambers, plinth beams, bharti fill, and clean concrete bed lock the base.',
    materialTag: 'uPVC Drainage · UGWT · Kaccha PCC',
  },
  {
    kicker: 'Masonry & Chasing',
    headline: 'Brick Rooms',
    italicAccent: '& PPRC Piping.',
    caption:
      'First-class brickwork outlines Drawing & Dining, Foyer, TV Lounge, Kitchen, Master Suite, Guest Suite & Washrooms chased with green PPRC supply lines and RCC staircase.',
    materialTag: 'Chunai Room Plan · Green PPRC',
  },
  {
    kicker: 'Grey Structure Plaster',
    headline: 'Raw Sand-Cement',
    italicAccent: 'Plastar Coat.',
    caption:
      'Before any paint coat begins, every brick wall — inside each room and along the facade — is cured and troweled in matte grey sand-cement plaster.',
    materialTag: 'Grey Structure · Cement Plastar',
  },
  {
    kicker: 'Paint, Marble & Interiors',
    headline: 'Lounge, Suites,',
    italicAccent: 'Kitchen & Baths.',
    caption:
      'Wall paint rolls over cured plaster as porcelain floor grids, travertine stair treads, granite kitchen fixtures, glass showers, and furnished rooms come together.',
    materialTag: 'Interior Paint · Real Floor Plan',
  },
  {
    kicker: 'Upper Level & Overhead Tank',
    headline: 'Slab, Upper Suite',
    italicAccent: '& Rooftop Crown.',
    caption:
      'Ground roof slab seals the lower rooms while the upper Master Suite, Study, Bath, cement plaster, exterior weathercoat, rooftop overhead water tank, and gable roof rise.',
    materialTag: 'Weathercoat · OHWT · Pitched Roof',
  },
  {
    kicker: 'Enclosure & Sanctuary',
    headline: 'Compound Walls',
    italicAccent: '& Final Estate.',
    caption:
      'Louvered boundary walls, gate pillar globe lanterns, cedar pergola, bronze glazing, reflecting pool, inspection chambers, and manicured front lawn.',
    materialTag: 'Custom Boundary · Turnkey Estate',
  },
] as const;

const emptySubscribe = () => () => {};
let cachedWebGLResult: boolean | null = null;

function getWebGLSupportCached(): boolean {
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

function useWebGLReady(): boolean {
  return useSyncExternalStore(emptySubscribe, getWebGLSupportCached, () => false);
}

// ── Procedural Architectural Surface Textures ──

function createBrickTexture(): THREE.CanvasTexture {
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

function createCementPlasterTexture(): THREE.CanvasTexture {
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

function createSandstoneTexture(): THREE.CanvasTexture {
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

function createTileFloorTexture(): THREE.CanvasTexture {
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

function createCedarWoodTexture(): THREE.CanvasTexture {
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

function createSoilTexture(): THREE.CanvasTexture {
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

function createLawnTexture(): THREE.CanvasTexture {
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

interface BuildPiece {
  pivot: THREE.Object3D;
  startAt: number;
  endAt: number;
  axis: 'y' | 'x' | 'z' | 'uniform' | 'sink';
  baseY: number;
}

function addPiece(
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
) {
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

function addPipe(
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
) {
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

function addPitchedRoof(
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
) {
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

function addGlobeLight(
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
) {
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

export default function PakistaniFarmhouseBuildStage() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const pointerTiltRef = useRef({ yaw: 0, pitch: 0 });
  const dragYawRef = useRef(0);
  const lastBeatIdxRef = useRef(0);
  const [beatIdx, setBeatIdx] = useState(0);
  const webglReady = useWebGLReady();

  useEffect(() => {
    if (!webglReady) return;
    const container = mountRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const width = container.clientWidth || window.innerWidth || 1200;
    const height = container.clientHeight || window.innerHeight * 0.85 || 680;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 160);

    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xc7bdac, 1.6);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4e0, 2.45);
    sun.position.set(12, 18, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 48;
    sun.shadow.camera.left = -10.5;
    sun.shadow.camera.right = 10.5;
    sun.shadow.camera.top = 10.5;
    sun.shadow.camera.bottom = -10.5;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight(0xeef5eb, 0.8);
    rimLight.position.set(-11, 8, -9);
    scene.add(rimLight);

    // ── Procedural Surface Textures & Realistic Materials ──
    const brickTex = createBrickTexture();
    const cementPlasterTex = createCementPlasterTexture();
    const sandstoneTex = createSandstoneTexture();
    const tileTex = createTileFloorTexture();
    const woodTex = createCedarWoodTexture();
    const soilTex = createSoilTexture();
    const lawnTex = createLawnTexture();

    const soilMat = new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.96 });
    const carvedPitFloorMat = new THREE.MeshStandardMaterial({ color: 0x5c4029, roughness: 0.98 });
    const carvedBankWallMat = new THREE.MeshStandardMaterial({ color: 0x7c5a3d, roughness: 0.96 });
    const bhartiSoilMat = new THREE.MeshStandardMaterial({ color: 0xcab496, roughness: 0.94 });
    const pccMat = new THREE.MeshStandardMaterial({ color: 0xa7a59d, roughness: 0.92 });
    const rccMat = new THREE.MeshStandardMaterial({ color: 0x807f7a, roughness: 0.78, metalness: 0.08 });
    const dpcMat = new THREE.MeshStandardMaterial({ color: 0x262523, roughness: 0.92 });
    const rebarMat = new THREE.MeshStandardMaterial({ color: 0x484d52, roughness: 0.38, metalness: 0.75 });
    const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.86 });
    const greyCementPlasterMat = new THREE.MeshStandardMaterial({ map: cementPlasterTex, roughness: 0.9 });
    const sandstoneMat = new THREE.MeshStandardMaterial({ map: sandstoneTex, roughness: 0.8 });
    const tileMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.32, metalness: 0.06 });
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62 });
    const interiorPaintMat = new THREE.MeshStandardMaterial({ color: 0xf8f5ee, roughness: 0.68 });
    const creamWeathercoatMat = new THREE.MeshStandardMaterial({ color: 0xf3eee1, roughness: 0.72 });
    const charcoalMetalMat = new THREE.MeshStandardMaterial({ color: 0x2a312d, roughness: 0.44, metalness: 0.32 });
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffefc9,
      emissive: 0xd99b42,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const lawnMat = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.92 });
    const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x33692f, roughness: 0.88 });
    const paverMat = new THREE.MeshStandardMaterial({ color: 0xd7d0c1, roughness: 0.85 });
    const pvcPipeMat = new THREE.MeshStandardMaterial({ color: 0xdce1e4, roughness: 0.35, metalness: 0.08 });
    const pprcPipeMat = new THREE.MeshStandardMaterial({ color: 0x2f8a4b, roughness: 0.32, metalness: 0.08 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcfd6d8, roughness: 0.2, metalness: 0.78 });
    const linenWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.85 });
    const sageUpholsteryMat = new THREE.MeshStandardMaterial({ color: 0x5c6d58, roughness: 0.84 });
    const slateFabricMat = new THREE.MeshStandardMaterial({ color: 0x4b514e, roughness: 0.82 });
    const bathTileMat = new THREE.MeshStandardMaterial({ color: 0xbac0ba, roughness: 0.35, metalness: 0.05 });
    const darkScreenMat = new THREE.MeshStandardMaterial({ color: 0x161918, roughness: 0.18, metalness: 0.35 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x405d50,
      roughness: 0.12,
      metalness: 0.12,
      transparent: true,
      opacity: 0.46,
    });
    const poolWaterMat = new THREE.MeshPhysicalMaterial({
      color: 0x4a8784,
      roughness: 0.08,
      transparent: true,
      opacity: 0.78,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x4f483d, transparent: true, opacity: 0.15 });

    const estateRoot = new THREE.Group();
    scene.add(estateRoot);
    const pieces: BuildPiece[] = [];

    // ── BASE SURROUNDING ROAD & EXCAVATION BASIN (5.60 × 6.00 True 1-Kanal Covered Footprint!) ──
    const subBed = new THREE.Mesh(new THREE.BoxGeometry(7.38, 0.24, 11.42), carvedPitFloorMat);
    subBed.position.set(0, -0.50, 0);
    subBed.receiveShadow = true;
    estateRoot.add(subBed);

    const frontVirginBank = new THREE.Mesh(new THREE.BoxGeometry(7.32, 0.42, 3.35), soilMat);
    frontVirginBank.position.set(0, -0.20, 4.02);
    frontVirginBank.receiveShadow = true;
    estateRoot.add(frontVirginBank);

    const backBank = new THREE.Mesh(new THREE.BoxGeometry(7.32, 0.42, 0.82), soilMat);
    backBank.position.set(0, -0.20, -5.28);
    backBank.receiveShadow = true;
    estateRoot.add(backBank);

    const leftSetback = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.42, 7.22), soilMat);
    leftSetback.position.set(-3.40, -0.20, -1.26);
    leftSetback.receiveShadow = true;
    estateRoot.add(leftSetback);

    const rightSetback = new THREE.Mesh(new THREE.BoxGeometry(0.81, 0.42, 7.22), soilMat);
    rightSetback.position.set(3.25, -0.20, -1.26);
    rightSetback.receiveShadow = true;
    estateRoot.add(rightSetback);

    const innerTopSoilMesh = new THREE.Mesh(new THREE.BoxGeometry(6.00, 0.42, 7.22), soilMat);
    innerTopSoilMesh.position.set(-0.15, -0.20, -1.26);
    innerTopSoilMesh.receiveShadow = true;
    estateRoot.add(innerTopSoilMesh);

    const bankInnerBack = new THREE.Mesh(new THREE.BoxGeometry(6.02, 0.40, 0.06), carvedBankWallMat);
    bankInnerBack.position.set(-0.15, -0.20, -4.86);
    estateRoot.add(bankInnerBack);
    const bankInnerFront = new THREE.Mesh(new THREE.BoxGeometry(6.02, 0.40, 0.06), carvedBankWallMat);
    bankInnerFront.position.set(-0.15, -0.20, 2.34);
    estateRoot.add(bankInnerFront);
    const bankInnerL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.40, 7.20), carvedBankWallMat);
    bankInnerL.position.set(-3.14, -0.20, -1.26);
    estateRoot.add(bankInnerL);
    const bankInnerR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.40, 7.20), carvedBankWallMat);
    bankInnerR.position.set(2.84, -0.20, -1.26);
    estateRoot.add(bankInnerR);

    const curb = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.16, 0.85), paverMat);
    curb.position.set(0, -0.05, 6.22);
    curb.receiveShadow = true;
    estateRoot.add(curb);

    const chunaGrid = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(5.85, 0.02, 6.25)),
      new THREE.LineBasicMaterial({ color: 0xf7f5ef, transparent: true, opacity: 0.78 })
    );
    chunaGrid.position.set(-0.15, 0.02, -1.55);
    estateRoot.add(chunaGrid);

    [
      [-3.5, -5.55],
      [3.5, -5.55],
      [-3.5, 5.55],
      [3.5, 5.55],
    ].forEach(([sx, sz]) => {
      const stake = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.38, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x388840 })
      );
      stake.position.set(sx, 0.19, sz);
      estateRoot.add(stake);
    });

    const spoilMound = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.45, 7), carvedBankWallMat);
    spoilMound.position.set(-1.95, 0.22, 3.65);
    spoilMound.scale.set(1.6, 0.01, 1.3);
    spoilMound.visible = false;
    estateRoot.add(spoilMound);

    // ── STAGE I (0.07 – 0.17): Wall Trenches, Lean PCC Footings & Stepped RCC Columns ──
    addPiece(estateRoot, 7.05, 0.05, 0.42, 0, 0.005, 5.55, carvedPitFloorMat, 0.07, 0.12, 'uniform', pieces);

    const colX = [-2.92, -0.98, 0.98, 2.62];
    const colZ = [-4.62, -2.85, -1.15, 1.35];
    const verandaColX = [-2.85, -0.95, 0.95];

    colZ.forEach((zp, zi) => {
      colX.forEach((xp, xi) => {
        const s = 0.08 + ((zi * 4 + xi) / 16) * 0.05;
        addPiece(estateRoot, 0.84, 0.08, 0.84, xp, -0.40, zp, pccMat, s, s + 0.03, 'y', pieces);
        addPiece(estateRoot, 0.64, 0.18, 0.64, xp, -0.32, zp, rccMat, s + 0.035, s + 0.075, 'y', pieces, edgeMat);
        addPiece(estateRoot, 0.22, 0.40, 0.22, xp, -0.14, zp, rccMat, s + 0.05, s + 0.09, 'y', pieces);
        addPiece(estateRoot, 0.08, 0.26, 0.08, xp, 0.26, zp, rebarMat, s + 0.065, s + 0.10, 'y', pieces);
      });
    });
    // Flush subterranean front veranda & car porch footings (never poke up through soil!)
    verandaColX.forEach((xp, idx) => {
      addPiece(estateRoot, 0.56, 0.42, 0.56, xp, -0.40, 2.12, pccMat, 0.12 + idx * 0.01, 0.16, 'y', pieces);
      addPiece(estateRoot, 0.30, 0.48, 0.30, xp, 0.02, 2.12, rccMat, 0.16, 0.22, 'y', pieces);
    });
    addPiece(estateRoot, 0.58, 0.42, 0.58, 2.95, -0.40, 2.50, pccMat, 0.13, 0.17, 'y', pieces);
    addPiece(estateRoot, 0.34, 0.48, 0.34, 2.95, 0.02, 2.50, rccMat, 0.17, 0.23, 'y', pieces);

    // ── STAGE II (0.17 – 0.29): Plinth Beams, Driveway UGWT, uPVC Sewerage, Bharti & Kaccha PCC ──
    colX.forEach((xp, idx) => {
      addPiece(estateRoot, 0.20, 0.28, 6.95, xp, 0.24, -1.26, rccMat, 0.17 + idx * 0.01, 0.22 + idx * 0.01, 'z', pieces, edgeMat);
    });
    colZ.forEach((zp, idx) => {
      addPiece(estateRoot, 5.75, 0.28, 0.20, -0.15, 0.24, zp, rccMat, 0.18 + idx * 0.01, 0.23 + idx * 0.01, 'x', pieces, edgeMat);
    });

    // Driveway Underground Water Tank (UGWT Concrete Chamber + Flush Steel Access Cover)
    addPiece(estateRoot, 1.06, 0.54, 1.12, 2.20, -0.38, 3.92, rccMat, 0.18, 0.24, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.44, 0.035, 0.44, 2.20, 0.148, 3.92, chromeMat, 0.89, 0.96, 'uniform', pieces, edgeMat);

    // Sub-Slab 4-inch & 6-inch uPVC Sewerage Mains, Floor Trap Stubs & Side Manholes
    addPipe(estateRoot, 0.055, 2.45, -0.05, 0.10, -3.40, 'z', pvcPipeMat, 0.19, 0.23, pieces);
    addPipe(estateRoot, 0.05, 3.15, 1.50, 0.10, -2.18, 'x', pvcPipeMat, 0.19, 0.24, pieces);
    addPipe(estateRoot, 0.04, 1.05, -0.05, 0.10, -3.85, 'x', pvcPipeMat, 0.20, 0.24, pieces);
    addPipe(estateRoot, 0.04, 0.78, 2.70, 0.10, -1.98, 'x', pvcPipeMat, 0.20, 0.24, pieces);
    [-0.25, 0.20].forEach((wx) => {
      addPipe(estateRoot, 0.042, 0.50, wx, 0.10, -3.85, 'y', pvcPipeMat, 0.21, 0.25, pieces);
      addPipe(estateRoot, 0.028, 0.50, wx < 0 ? -0.58 : 0.45, 0.10, -3.22, 'y', pvcPipeMat, 0.21, 0.25, pieces);
    });
    // East Yard Exterior Sewer Main Trunk & 4 Brick Inspection Chambers (with Finished Iron Covers)
    addPipe(estateRoot, 0.06, 9.65, 3.08, 0.06, 0.75, 'z', pvcPipeMat, 0.20, 0.25, pieces);
    [-3.90, -2.15, -0.45, 3.75].forEach((mz, mi) => {
      addPiece(estateRoot, 0.34, 0.38, 0.34, 3.08, -0.24, mz, brickMat, 0.21 + mi * 0.008, 0.25 + mi * 0.008, 'y', pieces, edgeMat);
      addPiece(estateRoot, 0.38, 0.035, 0.38, 3.08, 0.145, mz, charcoalMetalMat, 0.88, 0.95, 'uniform', pieces);
    });
    // Sub-Grade Green PPRC Pump Line (UGWT -> East Utility Setback -> Rear Wet Shaft)
    addPipe(estateRoot, 0.026, 0.76, 2.58, 0.09, 3.92, 'x', pprcPipeMat, 0.21, 0.25, pieces);
    addPipe(estateRoot, 0.026, 8.35, 2.94, 0.09, -0.25, 'z', pprcPipeMat, 0.21, 0.26, pieces);
    addPipe(estateRoot, 0.026, 3.02, 1.43, 0.09, -4.42, 'x', pprcPipeMat, 0.22, 0.26, pieces);

    // Compacted Bharti Fill + Clean Light Grey Concrete Kaccha Sub-Floor + Narrow Wall DPC Traces
    addPiece(estateRoot, 6.00, 0.88, 7.20, -0.15, -0.40, -1.26, bhartiSoilMat, 0.23, 0.27, 'y', pieces);
    addPiece(estateRoot, 5.82, 0.06, 6.95, -0.15, 0.48, -1.26, pccMat, 0.25, 0.28, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 5.80, 0.02, 0.22, -0.15, 0.54, -4.65, dpcMat, 0.26, 0.29, 'x', pieces);
    addPiece(estateRoot, 5.80, 0.02, 0.22, -0.15, 0.54, 1.35, dpcMat, 0.26, 0.29, 'x', pieces);
    addPiece(estateRoot, 0.22, 0.02, 6.18, -2.95, 0.54, -1.65, dpcMat, 0.26, 0.29, 'z', pieces);
    addPiece(estateRoot, 0.22, 0.02, 6.18, 2.65, 0.54, -1.65, dpcMat, 0.26, 0.29, 'z', pieces);

    // ── STAGE III (0.28 – 0.40): 1-Kanal Ground Brick Room Plan, Chased PPRC, Ring Lintel & Stair Frame ──
    addPiece(estateRoot, 0.40, 1.87, 0.18, -2.75, 0.56, -4.65, brickMat, 0.29, 0.34, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.10, 0.54, 0.18, -2.00, 0.56, -4.65, brickMat, 0.30, 0.34, 'y', pieces);
    addPiece(estateRoot, 2.80, 1.87, 0.18, -0.05, 0.56, -4.65, brickMat, 0.29, 0.34, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.00, 0.54, 0.18, 1.85, 0.56, -4.65, brickMat, 0.30, 0.34, 'y', pieces);
    addPiece(estateRoot, 0.30, 1.87, 0.18, 2.50, 0.56, -4.65, brickMat, 0.29, 0.34, 'y', pieces, edgeMat);

    addPiece(estateRoot, 0.18, 1.87, 4.25, -2.95, 0.56, -2.525, brickMat, 0.30, 0.35, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.18, 0.48, 1.10, -2.95, 0.56, 0.15, brickMat, 0.31, 0.35, 'y', pieces);
    addPiece(estateRoot, 0.18, 1.87, 0.65, -2.95, 0.56, 1.025, brickMat, 0.30, 0.35, 'y', pieces, edgeMat);

    addPiece(estateRoot, 0.18, 1.87, 2.25, 2.65, 0.56, -3.525, brickMat, 0.30, 0.35, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.18, 0.64, 0.85, 2.65, 0.56, -1.975, brickMat, 0.31, 0.35, 'y', pieces);
    addPiece(estateRoot, 0.18, 1.87, 0.15, 2.65, 0.56, -1.475, brickMat, 0.31, 0.35, 'y', pieces);
    addPiece(estateRoot, 0.18, 1.87, 2.30, 2.65, 0.56, 0.20, brickMat, 0.30, 0.35, 'y', pieces, edgeMat);

    addPiece(estateRoot, 0.55, 1.87, 0.18, -2.675, 0.56, 1.35, brickMat, 0.31, 0.36, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.65, 0.46, 0.18, -1.575, 0.56, 1.35, brickMat, 0.32, 0.36, 'y', pieces);
    addPiece(estateRoot, 0.65, 1.87, 0.18, -0.425, 0.56, 1.35, brickMat, 0.31, 0.36, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.65, 1.87, 0.18, 1.825, 0.56, 1.35, brickMat, 0.31, 0.36, 'y', pieces, edgeMat);

    // Internal Room Brick Partitions (Drawing/Dining, Foyer/Stairs, TV Lounge, Kitchen, Master + Guest Suites & Baths)
    addPiece(estateRoot, 0.14, 1.87, 0.80, -0.25, 0.56, 0.95, brickMat, 0.31, 0.36, 'y', pieces);
    addPiece(estateRoot, 0.14, 1.87, 0.80, -0.25, 0.56, -0.75, brickMat, 0.31, 0.36, 'y', pieces);
    addPiece(estateRoot, 0.80, 1.87, 0.14, -2.55, 0.56, -1.15, brickMat, 0.32, 0.37, 'y', pieces);
    addPiece(estateRoot, 0.90, 1.87, 0.14, -0.70, 0.56, -1.15, brickMat, 0.32, 0.37, 'y', pieces);
    addPiece(estateRoot, 0.14, 0.86, 1.00, 0.95, 0.56, -1.65, brickMat, 0.32, 0.37, 'y', pieces);
    addPiece(estateRoot, 1.00, 1.87, 0.14, -2.45, 0.56, -2.85, brickMat, 0.32, 0.37, 'y', pieces);
    addPiece(estateRoot, 2.45, 1.87, 0.14, -0.075, 0.56, -2.85, brickMat, 0.32, 0.37, 'y', pieces);
    addPiece(estateRoot, 0.85, 1.87, 0.14, 2.225, 0.56, -2.85, brickMat, 0.32, 0.37, 'y', pieces);
    addPiece(estateRoot, 0.14, 1.87, 1.80, -0.05, 0.56, -3.75, brickMat, 0.33, 0.38, 'y', pieces);
    addPiece(estateRoot, 0.14, 1.87, 0.95, -1.10, 0.56, -4.175, brickMat, 0.33, 0.38, 'y', pieces);
    addPiece(estateRoot, 0.14, 1.87, 0.20, -1.10, 0.56, -2.95, brickMat, 0.33, 0.38, 'y', pieces);
    addPiece(estateRoot, 0.14, 1.87, 0.95, 1.00, 0.56, -4.175, brickMat, 0.33, 0.38, 'y', pieces);
    addPiece(estateRoot, 0.14, 1.87, 0.20, 1.00, 0.56, -2.95, brickMat, 0.33, 0.38, 'y', pieces);

    // Door & Window Lintel Headers + Hollow Perimeter RCC Ring Beams (Keeps Interior Open!)
    [
      { w: 1.10, h: 0.25, d: 0.18, x: -2.00, y: 2.18, z: -4.65 },
      { w: 1.00, h: 0.25, d: 0.18, x: 1.85, y: 2.18, z: -4.65 },
      { w: 0.18, h: 0.25, d: 1.10, x: -2.95, y: 2.18, z: 0.15 },
      { w: 0.18, h: 0.25, d: 1.30, x: 2.65, y: 2.18, z: -1.75 },
      { w: 1.65, h: 0.25, d: 0.18, x: -1.575, y: 2.18, z: 1.35 },
      { w: 1.10, h: 0.25, d: 0.18, x: 0.45, y: 2.18, z: 1.35 },
      { w: 0.14, h: 0.25, d: 0.90, x: -0.25, y: 2.18, z: 0.10 },
      { w: 1.00, h: 0.25, d: 0.14, x: -1.65, y: 2.18, z: -1.15 },
      { w: 0.65, h: 0.25, d: 0.14, x: -1.625, y: 2.18, z: -2.85 },
      { w: 0.65, h: 0.25, d: 0.14, x: 1.475, y: 2.18, z: -2.85 },
      { w: 0.14, h: 0.25, d: 0.65, x: -1.10, y: 2.18, z: -3.375 },
      { w: 0.14, h: 0.25, d: 0.65, x: 1.00, y: 2.18, z: -3.375 },
    ].forEach((hb) => {
      addPiece(estateRoot, hb.w, hb.h, hb.d, hb.x, hb.y, hb.z, rccMat, 0.36, 0.40, 'y', pieces);
    });

    // Hollow Perimeter Lintel Ring Beam (4 Perimeter Strips Only - Zero Lid Covering Rooms!)
    addPiece(estateRoot, 5.78, 0.18, 0.20, -0.15, 2.43, -4.65, rccMat, 0.37, 0.41, 'x', pieces, edgeMat);
    addPiece(estateRoot, 5.78, 0.18, 0.20, -0.15, 2.43, 1.35, rccMat, 0.37, 0.41, 'x', pieces, edgeMat);
    addPiece(estateRoot, 0.20, 0.18, 6.18, -2.95, 2.43, -1.65, rccMat, 0.37, 0.41, 'z', pieces, edgeMat);
    addPiece(estateRoot, 0.20, 0.18, 6.18, 2.65, 2.43, -1.65, rccMat, 0.37, 0.41, 'z', pieces, edgeMat);

    // Wall-Chased Green PPRC Supply Manifolds & Shared Vertical uPVC Waste Stacks
    addPipe(estateRoot, 0.048, 2.30, -0.05, 0.54, -4.42, 'y', pvcPipeMat, 0.34, 0.39, pieces);
    addPipe(estateRoot, 0.024, 2.32, 0.08, 0.54, -4.42, 'y', pprcPipeMat, 0.34, 0.39, pieces);
    [-0.14, 0.04].forEach((px) => {
      addPipe(estateRoot, 0.020, 1.38, px, 1.06, -3.72, 'z', pprcPipeMat, 0.35, 0.40, pieces);
      addPipe(estateRoot, 0.020, 1.38, px, 1.18, -3.72, 'z', pprcPipeMat, 0.35, 0.40, pieces);
      addPipe(estateRoot, 0.018, 0.96, px, 1.12, -3.12, 'y', pprcPipeMat, 0.36, 0.40, pieces);
    });
    addPipe(estateRoot, 0.020, 0.92, 2.52, 0.96, -1.98, 'z', pprcPipeMat, 0.35, 0.40, pieces);
    addPipe(estateRoot, 0.020, 0.48, 2.52, 0.56, -1.98, 'y', pprcPipeMat, 0.35, 0.40, pieces);
    addPipe(estateRoot, 0.028, 0.48, 2.40, 0.56, -1.98, 'y', pvcPipeMat, 0.35, 0.40, pieces);

    // Sub-Compound Perimeter Wall Base Brick Courses
    addPiece(estateRoot, 7.12, 0.24, 0.24, 0, 0.01, -5.55, brickMat, 0.36, 0.41, 'x', pieces);
    addPiece(estateRoot, 0.24, 0.24, 11.1, -3.54, 0.01, 0, brickMat, 0.36, 0.41, 'z', pieces);
    addPiece(estateRoot, 0.24, 0.24, 11.1, 3.54, 0.01, 0, brickMat, 0.36, 0.41, 'z', pieces);

    // Veranda Columns & L-Shaped Two-Flight RCC Staircase Frame
    verandaColX.forEach((vp, i) => {
      addPiece(estateRoot, 0.30, 2.05, 0.30, vp, 0.56, 2.12, rccMat, 0.37 + i * 0.008, 0.41 + i * 0.008, 'y', pieces, edgeMat);
    });
    addPiece(estateRoot, 0.34, 2.05, 0.34, 2.95, 0.56, 2.50, rccMat, 0.38, 0.42, 'y', pieces, edgeMat);
    for (let si = 0; si < 6; si++) {
      addPiece(estateRoot, 0.68, 0.207 * (si + 1), 0.21, 2.08, 0.54, 0.94 - si * 0.21, rccMat, 0.37 + si * 0.004, 0.41 + si * 0.004, 'y', pieces);
    }
    addPiece(estateRoot, 0.80, 1.45, 0.78, 2.08, 0.54, -0.62, rccMat, 0.39, 0.42, 'y', pieces, edgeMat);
    for (let ui = 0; ui < 3; ui++) {
      addPiece(estateRoot, 0.22, 1.45 + 0.207 * (ui + 1), 0.68, 1.56 - ui * 0.22, 0.54, -0.62, rccMat, 0.40 + ui * 0.004, 0.43 + ui * 0.004, 'y', pieces);
    }

    // ── STAGE IV (0.40 – 0.50): RAW GREY SAND-CEMENT PLASTER ("PLASTAR") BEFORE ANY PAINT! ──
    [
      { w: 0.44, h: 1.98, d: 0.22, x: -2.75, y: 0.56, z: -4.65 },
      { w: 1.10, h: 0.54, d: 0.22, x: -2.00, y: 0.56, z: -4.65 },
      { w: 1.10, h: 0.40, d: 0.22, x: -2.00, y: 2.18, z: -4.65 },
      { w: 2.84, h: 1.98, d: 0.22, x: -0.05, y: 0.56, z: -4.65 },
      { w: 1.00, h: 0.54, d: 0.22, x: 1.85, y: 0.56, z: -4.65 },
      { w: 1.00, h: 0.40, d: 0.22, x: 1.85, y: 2.18, z: -4.65 },
      { w: 0.34, h: 1.98, d: 0.22, x: 2.50, y: 0.56, z: -4.65 },
      { w: 0.22, h: 1.98, d: 4.30, x: -2.95, y: 0.56, z: -2.54 },
      { w: 0.22, h: 0.48, d: 1.10, x: -2.95, y: 0.56, z: 0.15 },
      { w: 0.22, h: 0.40, d: 1.10, x: -2.95, y: 2.18, z: 0.15 },
      { w: 0.22, h: 1.98, d: 0.70, x: -2.95, y: 0.56, z: 1.04 },
      { w: 0.22, h: 1.98, d: 2.30, x: 2.65, y: 0.56, z: -3.54 },
      { w: 0.22, h: 0.64, d: 0.85, x: 2.65, y: 0.56, z: -1.975 },
      { w: 0.22, h: 0.40, d: 0.85, x: 2.65, y: 2.18, z: -1.975 },
      { w: 0.22, h: 1.98, d: 0.17, x: 2.65, y: 0.56, z: -1.475 },
      { w: 0.22, h: 0.40, d: 0.45, x: 2.65, y: 2.18, z: -1.175 },
      { w: 0.22, h: 1.98, d: 2.34, x: 2.65, y: 0.56, z: 0.22 },
      { w: 0.59, h: 1.98, d: 0.22, x: -2.675, y: 0.56, z: 1.35 },
      { w: 1.65, h: 0.46, d: 0.22, x: -1.575, y: 0.56, z: 1.35 },
      { w: 1.65, h: 0.40, d: 0.22, x: -1.575, y: 2.18, z: 1.35 },
      { w: 0.69, h: 1.98, d: 0.22, x: -0.425, y: 0.56, z: 1.35 },
      { w: 1.10, h: 0.40, d: 0.22, x: 0.45, y: 2.18, z: 1.35 },
      { w: 1.69, h: 1.98, d: 0.22, x: 1.825, y: 0.56, z: 1.35 },
      // Interior brick partitions wrapped cleanly in matte Grey Sand-Cement Plaster
      { w: 0.17, h: 1.98, d: 0.80, x: -0.25, y: 0.56, z: 0.95 },
      { w: 0.17, h: 1.98, d: 0.80, x: -0.25, y: 0.56, z: -0.75 },
      { w: 0.80, h: 1.98, d: 0.17, x: -2.55, y: 0.56, z: -1.15 },
      { w: 0.90, h: 1.98, d: 0.17, x: -0.70, y: 0.56, z: -1.15 },
      { w: 0.17, h: 0.86, d: 1.00, x: 0.95, y: 0.56, z: -1.65 },
      { w: 1.00, h: 1.98, d: 0.17, x: -2.45, y: 0.56, z: -2.85 },
      { w: 2.45, h: 1.98, d: 0.17, x: -0.075, y: 0.56, z: -2.85 },
      { w: 0.85, h: 1.98, d: 0.17, x: 2.225, y: 0.56, z: -2.85 },
      { w: 0.17, h: 1.98, d: 1.80, x: -0.05, y: 0.56, z: -3.75 },
      { w: 0.17, h: 1.98, d: 0.95, x: -1.10, y: 0.56, z: -4.175 },
      { w: 0.17, h: 1.98, d: 0.20, x: -1.10, y: 0.56, z: -2.95 },
      { w: 0.17, h: 1.98, d: 0.95, x: 1.00, y: 0.56, z: -4.175 },
      { w: 0.17, h: 1.98, d: 0.20, x: 1.00, y: 0.56, z: -2.95 },
    ].forEach((gp) => {
      addPiece(estateRoot, gp.w, gp.h, gp.d, gp.x, gp.y, gp.z, greyCementPlasterMat, 0.41, 0.48, 'y', pieces, edgeMat);
    });
    // Boundary Compound Walls Coated in Raw Grey Cement Plaster Before Final Weathercoat Paint
    addPiece(estateRoot, 7.30, 1.12, 0.26, 0, 0.01, -5.55, greyCementPlasterMat, 0.45, 0.50, 'y', pieces);
    addPiece(estateRoot, 0.26, 1.12, 11.15, -3.54, 0.01, 0, greyCementPlasterMat, 0.45, 0.50, 'y', pieces);
    addPiece(estateRoot, 0.26, 1.12, 11.15, 3.54, 0.01, 0, greyCementPlasterMat, 0.45, 0.50, 'y', pieces);

    // ── STAGE V (0.49 – 0.65): GROUND PAINT COATS OVER PLASTAR, MARBLE FLOORING & REAL INTERIOR FIT-OUT ──
    [
      { w: 0.19, h: 1.98, d: 0.80, x: -0.25, y: 0.56, z: 0.95 },
      { w: 0.19, h: 1.98, d: 0.80, x: -0.25, y: 0.56, z: -0.75 },
      { w: 0.80, h: 1.98, d: 0.19, x: -2.55, y: 0.56, z: -1.15 },
      { w: 0.90, h: 1.98, d: 0.19, x: -0.70, y: 0.56, z: -1.15 },
      { w: 0.19, h: 0.86, d: 1.00, x: 0.95, y: 0.56, z: -1.65 },
      { w: 1.00, h: 1.98, d: 0.19, x: -2.45, y: 0.56, z: -2.85 },
      { w: 2.45, h: 1.98, d: 0.19, x: -0.075, y: 0.56, z: -2.85 },
      { w: 0.85, h: 1.98, d: 0.19, x: 2.225, y: 0.56, z: -2.85 },
      { w: 0.19, h: 1.98, d: 1.80, x: -0.05, y: 0.56, z: -3.75 },
      { w: 0.19, h: 1.98, d: 0.95, x: -1.10, y: 0.56, z: -4.175 },
      { w: 0.19, h: 1.98, d: 0.20, x: -1.10, y: 0.56, z: -2.95 },
      { w: 0.19, h: 1.98, d: 0.95, x: 1.00, y: 0.56, z: -4.175 },
      { w: 0.19, h: 1.98, d: 0.20, x: 1.00, y: 0.56, z: -2.95 },
    ].forEach((ip) => {
      addPiece(estateRoot, ip.w, ip.h, ip.d, ip.x, ip.y, ip.z, interiorPaintMat, 0.49, 0.54, 'y', pieces, edgeMat);
    });

    // Ground Exterior Weathercoat Paint Rolling Cleanly Over Grey Cement Plaster
    [
      { w: 0.46, h: 2.02, d: 0.25, x: -2.75, y: 0.56, z: -4.65 },
      { w: 1.10, h: 0.54, d: 0.25, x: -2.00, y: 0.56, z: -4.65 },
      { w: 1.10, h: 0.42, d: 0.25, x: -2.00, y: 2.18, z: -4.65 },
      { w: 2.86, h: 2.02, d: 0.25, x: -0.05, y: 0.56, z: -4.65 },
      { w: 1.00, h: 0.54, d: 0.25, x: 1.85, y: 0.56, z: -4.65 },
      { w: 1.00, h: 0.42, d: 0.25, x: 1.85, y: 2.18, z: -4.65 },
      { w: 0.36, h: 2.02, d: 0.25, x: 2.50, y: 0.56, z: -4.65 },
      { w: 0.25, h: 2.02, d: 4.34, x: -2.95, y: 0.56, z: -2.54 },
      { w: 0.25, h: 0.48, d: 1.10, x: -2.95, y: 0.56, z: 0.15 },
      { w: 0.25, h: 0.42, d: 1.10, x: -2.95, y: 2.18, z: 0.15 },
      { w: 0.25, h: 2.02, d: 0.72, x: -2.95, y: 0.56, z: 1.04 },
      { w: 0.25, h: 2.02, d: 2.34, x: 2.65, y: 0.56, z: -3.54 },
      { w: 0.25, h: 0.64, d: 0.85, x: 2.65, y: 0.56, z: -1.975 },
      { w: 0.25, h: 0.42, d: 0.85, x: 2.65, y: 2.18, z: -1.975 },
      { w: 0.25, h: 2.02, d: 0.19, x: 2.65, y: 0.56, z: -1.475 },
      { w: 0.25, h: 0.42, d: 0.45, x: 2.65, y: 2.18, z: -1.175 },
      { w: 0.25, h: 2.02, d: 2.38, x: 2.65, y: 0.56, z: 0.22 },
      { w: 0.62, h: 2.02, d: 0.25, x: -2.675, y: 0.56, z: 1.35 },
      { w: 1.65, h: 0.46, d: 0.25, x: -1.575, y: 0.56, z: 1.35 },
      { w: 1.65, h: 0.42, d: 0.25, x: -1.575, y: 2.18, z: 1.35 },
      { w: 0.72, h: 2.02, d: 0.25, x: -0.425, y: 0.56, z: 1.35 },
      { w: 1.10, h: 0.42, d: 0.25, x: 0.45, y: 2.18, z: 1.35 },
      { w: 1.72, h: 2.02, d: 0.25, x: 1.825, y: 0.56, z: 1.35 },
    ].forEach((wp) => {
      addPiece(estateRoot, wp.w, wp.h, wp.d, wp.x, wp.y, wp.z, creamWeathercoatMat, 0.51, 0.56, 'y', pieces, edgeMat);
    });

    // Ground Porcelain Marble Flooring + Bath Trays + Travertine Stair Treads + Angled Handrail
    addPiece(estateRoot, 5.75, 0.04, 6.85, -0.15, 0.54, -1.25, tileMat, 0.52, 0.56, 'uniform', pieces);
    addPiece(estateRoot, 1.02, 0.012, 1.76, -0.58, 0.58, -3.75, bathTileMat, 0.53, 0.57, 'uniform', pieces);
    addPiece(estateRoot, 0.92, 0.012, 1.76, 0.48, 0.58, -3.75, bathTileMat, 0.53, 0.57, 'uniform', pieces);

    for (let si = 0; si < 6; si++) {
      addPiece(estateRoot, 0.70, 0.04, 0.22, 2.08, 0.54 + 0.207 * (si + 1), 0.94 - si * 0.21, sandstoneMat, 0.53 + si * 0.004, 0.57, 'x', pieces);
    }
    addPiece(estateRoot, 0.82, 0.04, 0.80, 2.08, 1.99, -0.62, sandstoneMat, 0.54, 0.58, 'x', pieces);
    for (let ui = 0; ui < 3; ui++) {
      addPiece(estateRoot, 0.23, 0.04, 0.70, 1.56 - ui * 0.22, 1.99 + 0.207 * (ui + 1), -0.62, sandstoneMat, 0.54 + ui * 0.004, 0.58, 'z', pieces);
    }
    const lowerRail = addPiece(estateRoot, 0.06, 0.05, 1.48, 1.74, 1.72, 0.30, woodMat, 0.55, 0.59, 'uniform', pieces);
    lowerRail.rotation.x = 0.76;

    // 1. Formal Drawing & Dining Hall (Formal Lounge Sofas Front + 6-Seater Dining Table Rear)
    addPiece(estateRoot, 1.68, 0.015, 0.95, -1.60, 0.584, 0.52, sandstoneMat, 0.55, 0.59, 'uniform', pieces);
    addPiece(estateRoot, 1.38, 0.30, 0.44, -1.60, 0.58, 0.12, slateFabricMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.44, 0.30, 0.88, -2.52, 0.58, 0.52, sageUpholsteryMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.42, 0.30, 0.42, -0.72, 0.58, 0.54, sageUpholsteryMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.64, 0.17, 0.36, -1.58, 0.58, 0.58, creamWeathercoatMat, 0.57, 0.62, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 1.24, 0.34, 0.60, -1.58, 0.58, -0.58, woodMat, 0.56, 0.61, 'x', pieces, edgeMat);
    [-1.98, -1.58, -1.18].forEach((cx) => {
      addPiece(estateRoot, 0.22, 0.24, 0.22, cx, 0.58, -0.22, slateFabricMat, 0.58, 0.63, 'uniform', pieces);
      addPiece(estateRoot, 0.22, 0.24, 0.22, cx, 0.58, -0.94, slateFabricMat, 0.58, 0.63, 'uniform', pieces);
    });

    // 2. Entrance Foyer Console
    addPiece(estateRoot, 0.70, 0.42, 0.26, 0.35, 0.58, -0.55, woodMat, 0.57, 0.62, 'uniform', pieces, edgeMat);

    // 3. Central Family TV Lounge (Rug, L-Sectional Sofa, Coffee Table & Media Screen Wall)
    addPiece(estateRoot, 2.25, 0.015, 1.18, -1.35, 0.584, -2.02, sandstoneMat, 0.55, 0.59, 'uniform', pieces);
    addPiece(estateRoot, 1.65, 0.30, 0.48, -1.35, 0.58, -1.62, sageUpholsteryMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.48, 0.30, 1.04, -0.68, 0.58, -2.14, sageUpholsteryMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.72, 0.18, 0.42, -1.48, 0.58, -2.16, woodMat, 0.57, 0.62, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.28, 0.26, 1.24, -2.74, 0.58, -2.02, woodMat, 0.57, 0.62, 'z', pieces, edgeMat);
    addPiece(estateRoot, 0.04, 0.56, 1.06, -2.84, 1.10, -2.02, darkScreenMat, 0.58, 0.63, 'uniform', pieces);

    // 4. Gourmet Kitchen (Granite Counters, Double Chrome Sink + Tap, Hob, Range Hood, Fridge, Bar + Stools)
    addPiece(estateRoot, 1.08, 0.54, 0.44, 2.00, 0.58, -2.56, creamWeathercoatMat, 0.54, 0.59, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.42, 0.54, 0.88, 2.35, 0.58, -1.96, creamWeathercoatMat, 0.54, 0.59, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.12, 0.05, 0.48, 2.00, 1.12, -2.56, charcoalMetalMat, 0.55, 0.60, 'x', pieces);
    addPiece(estateRoot, 0.46, 0.05, 0.92, 2.35, 1.12, -1.96, charcoalMetalMat, 0.55, 0.60, 'z', pieces);
    addPiece(estateRoot, 0.24, 0.04, 0.42, 2.34, 1.16, -1.98, chromeMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPipe(estateRoot, 0.015, 0.14, 2.48, 1.17, -1.98, 'y', chromeMat, 0.57, 0.62, pieces);
    addPiece(estateRoot, 0.48, 0.03, 0.30, 1.98, 1.17, -2.56, darkScreenMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.46, 0.38, 0.30, 1.98, 1.88, -2.58, chromeMat, 0.57, 0.62, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.44, 1.28, 0.44, 1.24, 0.58, -2.54, chromeMat, 0.55, 0.60, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.32, 0.05, 0.98, 0.94, 1.42, -1.65, sandstoneMat, 0.56, 0.61, 'z', pieces, edgeMat);
    [-1.40, -1.88].forEach((sz) => {
      addPiece(estateRoot, 0.20, 0.42, 0.20, 0.66, 0.58, sz, woodMat, 0.58, 0.63, 'uniform', pieces);
    });

    // 5. Master En-Suite Washroom & Guest En-Suite Washroom (Vanities, Chrome Taps, Mirrors, WCs, Glass Showers)
    addPiece(estateRoot, 0.72, 0.48, 0.36, -0.58, 0.58, -4.38, creamWeathercoatMat, 0.54, 0.59, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.76, 0.04, 0.40, -0.58, 1.06, -4.38, sandstoneMat, 0.55, 0.60, 'x', pieces);
    addPiece(estateRoot, 0.30, 0.06, 0.24, -0.58, 1.10, -4.37, linenWhiteMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPipe(estateRoot, 0.015, 0.12, -0.58, 1.12, -4.50, 'y', chromeMat, 0.57, 0.62, pieces);
    addPiece(estateRoot, 0.56, 0.48, 0.03, -0.58, 1.32, -4.54, glassMat, 0.57, 0.62, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.32, 0.26, 0.16, -0.30, 0.58, -3.85, linenWhiteMat, 0.55, 0.60, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.14, 0.46, 0.20, -0.20, 0.60, -3.85, linenWhiteMat, 0.55, 0.60, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.54, 1.32, 0.04, -0.40, 0.58, -3.48, glassMat, 0.56, 0.61, 'y', pieces, edgeMat);
    addPipe(estateRoot, 0.016, 0.16, -0.22, 2.02, -3.14, 'x', chromeMat, 0.57, 0.62, pieces);

    addPiece(estateRoot, 0.66, 0.48, 0.36, 0.48, 0.58, -4.38, creamWeathercoatMat, 0.54, 0.59, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.70, 0.04, 0.40, 0.48, 1.06, -4.38, sandstoneMat, 0.55, 0.60, 'x', pieces);
    addPiece(estateRoot, 0.28, 0.06, 0.24, 0.48, 1.10, -4.37, linenWhiteMat, 0.56, 0.61, 'uniform', pieces, edgeMat);
    addPipe(estateRoot, 0.015, 0.12, 0.48, 1.12, -4.50, 'y', chromeMat, 0.57, 0.62, pieces);
    addPiece(estateRoot, 0.52, 0.48, 0.03, 0.48, 1.32, -4.54, glassMat, 0.57, 0.62, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.32, 0.26, 0.16, 0.20, 0.58, -3.85, linenWhiteMat, 0.55, 0.60, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.14, 0.46, 0.20, 0.10, 0.60, -3.85, linenWhiteMat, 0.55, 0.60, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.52, 1.32, 0.04, 0.31, 0.58, -3.48, glassMat, 0.56, 0.61, 'y', pieces, edgeMat);
    addPipe(estateRoot, 0.016, 0.16, 0.12, 2.02, -3.14, 'x', chromeMat, 0.57, 0.62, pieces);

    // 6. Master Bedroom & Guest Bedroom Suites
    addPiece(estateRoot, 0.32, 1.56, 0.92, -2.72, 0.58, -3.95, woodMat, 0.56, 0.61, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.96, 0.20, 0.96, -1.94, 0.58, -3.96, woodMat, 0.57, 0.62, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.90, 0.12, 0.84, -1.94, 0.78, -3.92, linenWhiteMat, 0.58, 0.63, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.92, 0.04, 0.28, -1.94, 0.90, -3.62, sageUpholsteryMat, 0.58, 0.63, 'uniform', pieces);
    addPiece(estateRoot, 0.96, 0.44, 0.08, -1.94, 0.60, -4.44, woodMat, 0.58, 0.63, 'y', pieces);
    addPiece(estateRoot, 0.24, 0.32, 0.24, -1.32, 0.58, -4.34, woodMat, 0.58, 0.63, 'uniform', pieces);
    addPiece(estateRoot, 0.34, 0.30, 0.34, -1.36, 0.58, -3.28, slateFabricMat, 0.59, 0.64, 'uniform', pieces, edgeMat);

    addPiece(estateRoot, 0.30, 1.56, 0.86, 2.42, 0.58, -3.95, woodMat, 0.56, 0.61, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.88, 0.20, 0.92, 1.72, 0.58, -3.98, woodMat, 0.57, 0.62, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.82, 0.12, 0.80, 1.72, 0.78, -3.94, linenWhiteMat, 0.58, 0.63, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.88, 0.42, 0.08, 1.72, 0.60, -4.42, woodMat, 0.58, 0.63, 'y', pieces);
    addPiece(estateRoot, 0.24, 0.32, 0.24, 1.18, 0.58, -4.34, woodMat, 0.58, 0.63, 'uniform', pieces);

    // Front Veranda Approach Treads (Finished cleanly along Veranda Edge!)
    addPiece(estateRoot, 2.85, 0.20, 0.52, -0.10, 0.36, 2.48, sandstoneMat, 0.56, 0.61, 'y', pieces, edgeMat);
    addPiece(estateRoot, 3.25, 0.16, 0.58, -0.10, 0.20, 2.94, tileMat, 0.57, 0.62, 'y', pieces, edgeMat);

    // ── STAGE VI (0.65 – 0.84): GROUND SLAB, UPPER PAVILION -> PLASTAR -> PAINT, OHWT & PITCHED ROOF ──
    addPiece(estateRoot, 6.00, 0.24, 7.15, -0.15, 2.61, -1.275, rccMat, 0.65, 0.69, 'y', pieces, edgeMat);
    addPiece(estateRoot, 2.15, 0.22, 2.25, 2.05, 2.61, 1.55, rccMat, 0.66, 0.70, 'y', pieces, edgeMat);
    addPiece(estateRoot, 5.65, 0.04, 6.20, -0.15, 2.85, -1.55, tileMat, 0.68, 0.72, 'uniform', pieces);

    // Upper Pavilion Brick Shell (0.68 - 0.72) -> Upper Plastar (0.72 - 0.76) -> Upper Paint & Suites (0.76 - 0.80)
    addPiece(estateRoot, 0.50, 1.62, 0.18, -2.70, 2.85, -4.55, brickMat, 0.68, 0.72, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.15, 0.50, 0.18, -1.88, 2.85, -4.55, brickMat, 0.68, 0.72, 'y', pieces);
    addPiece(estateRoot, 2.36, 1.62, 0.18, -0.12, 2.85, -4.55, brickMat, 0.68, 0.72, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.18, 1.62, 3.30, -2.86, 2.85, -2.95, brickMat, 0.68, 0.72, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.18, 1.62, 2.05, 0.98, 2.85, -3.56, brickMat, 0.68, 0.72, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.18, 1.62, 0.42, 0.98, 2.85, -1.52, brickMat, 0.68, 0.72, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.52, 1.62, 0.18, -2.68, 2.85, -1.35, brickMat, 0.69, 0.72, 'y', pieces, edgeMat);
    addPiece(estateRoot, 2.00, 0.30, 0.18, -1.42, 2.85, -1.35, brickMat, 0.69, 0.72, 'y', pieces);
    addPiece(estateRoot, 1.48, 1.62, 0.18, 0.32, 2.85, -1.35, brickMat, 0.69, 0.72, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.14, 1.62, 1.75, -0.52, 2.85, -3.62, brickMat, 0.69, 0.72, 'y', pieces);
    addPiece(estateRoot, 0.14, 1.62, 0.58, -0.52, 2.85, -1.68, brickMat, 0.69, 0.72, 'y', pieces);
    addPiece(estateRoot, 0.85, 1.62, 0.14, -0.05, 2.85, -3.22, brickMat, 0.69, 0.72, 'y', pieces);
    addPiece(estateRoot, 1.15, 0.25, 0.18, -1.88, 4.22, -4.55, rccMat, 0.71, 0.74, 'x', pieces);
    addPiece(estateRoot, 2.00, 0.24, 0.18, -1.42, 4.23, -1.35, rccMat, 0.71, 0.74, 'x', pieces);
    addPiece(estateRoot, 0.18, 0.25, 0.82, 0.98, 4.22, -2.14, rccMat, 0.71, 0.74, 'z', pieces);

    // Upper Wet Shaft Stacks + Upper Grey Sand-Cement Plaster ("Plastar")
    addPipe(estateRoot, 0.045, 1.82, -0.05, 2.85, -4.42, 'y', pvcPipeMat, 0.70, 0.74, pieces);
    addPipe(estateRoot, 0.022, 1.32, 0.08, 2.85, -4.42, 'y', pprcPipeMat, 0.70, 0.74, pieces);

    [
      { w: 0.54, h: 1.62, d: 0.22, x: -2.70, y: 2.85, z: -4.55 },
      { w: 1.15, h: 0.50, d: 0.22, x: -1.88, y: 2.85, z: -4.55 },
      { w: 1.15, h: 0.25, d: 0.22, x: -1.88, y: 4.22, z: -4.55 },
      { w: 2.40, h: 1.62, d: 0.22, x: -0.12, y: 2.85, z: -4.55 },
      { w: 0.22, h: 1.62, d: 3.36, x: -2.86, y: 2.85, z: -2.95 },
      { w: 0.22, h: 1.62, d: 2.09, x: 0.98, y: 2.85, z: -3.56 },
      { w: 0.22, h: 0.25, d: 0.82, x: 0.98, y: 4.22, z: -2.14 },
      { w: 0.22, h: 1.62, d: 0.45, x: 0.98, y: 2.85, z: -1.52 },
      { w: 0.56, h: 1.62, d: 0.22, x: -2.68, y: 2.85, z: -1.35 },
      { w: 2.00, h: 0.30, d: 0.22, x: -1.42, y: 2.85, z: -1.35 },
      { w: 2.00, h: 0.24, d: 0.22, x: -1.42, y: 4.23, z: -1.35 },
      { w: 1.52, h: 1.62, d: 0.22, x: 0.32, y: 2.85, z: -1.35 },
      { w: 0.17, h: 1.62, d: 1.75, x: -0.52, y: 2.85, z: -3.62 },
      { w: 0.17, h: 1.62, d: 0.58, x: -0.52, y: 2.85, z: -1.68 },
      { w: 0.85, h: 1.62, d: 0.17, x: -0.05, y: 2.85, z: -3.22 },
    ].forEach((up) => {
      addPiece(estateRoot, up.w, up.h, up.d, up.x, up.y, up.z, greyCementPlasterMat, 0.72, 0.76, 'y', pieces, edgeMat);
    });

    // Upper Interior Paint + Upper Suites (Open Before Upper Slab Caps at 0.79!)
    [
      { w: 0.19, h: 1.62, d: 1.75, x: -0.52, y: 2.85, z: -3.62 },
      { w: 0.19, h: 1.62, d: 0.58, x: -0.52, y: 2.85, z: -1.68 },
      { w: 0.85, h: 1.62, d: 0.19, x: -0.05, y: 2.85, z: -3.22 },
    ].forEach((up) => {
      addPiece(estateRoot, up.w, up.h, up.d, up.x, up.y, up.z, interiorPaintMat, 0.75, 0.78, 'y', pieces, edgeMat);
    });
    addPiece(estateRoot, 1.36, 0.012, 1.12, 0.24, 2.89, -3.86, bathTileMat, 0.75, 0.78, 'uniform', pieces);
    addPiece(estateRoot, 0.60, 0.44, 0.34, 0.26, 2.89, -4.24, creamWeathercoatMat, 0.75, 0.79, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.64, 0.04, 0.38, 0.26, 3.33, -4.24, sandstoneMat, 0.76, 0.79, 'x', pieces);
    addPiece(estateRoot, 0.30, 0.26, 0.16, -0.22, 2.89, -3.88, linenWhiteMat, 0.76, 0.79, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.50, 1.18, 0.04, 0.15, 2.89, -3.52, glassMat, 0.76, 0.79, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.94, 0.22, 0.96, -1.72, 2.89, -3.55, woodMat, 0.75, 0.79, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.88, 0.12, 0.82, -1.72, 3.11, -3.52, linenWhiteMat, 0.76, 0.79, 'uniform', pieces, edgeMat);
    addPiece(estateRoot, 0.28, 1.38, 0.86, -2.58, 2.89, -3.55, woodMat, 0.75, 0.79, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.82, 0.38, 0.36, 0.22, 2.89, -1.84, woodMat, 0.76, 0.79, 'x', pieces, edgeMat);

    // Upper Weathercoat Paint Coat Over Upper Cement Plaster
    [
      { w: 0.56, h: 1.62, d: 0.25, x: -2.70, y: 2.85, z: -4.55 },
      { w: 1.15, h: 0.50, d: 0.25, x: -1.88, y: 2.85, z: -4.55 },
      { w: 1.15, h: 0.25, d: 0.25, x: -1.88, y: 4.22, z: -4.55 },
      { w: 2.42, h: 1.62, d: 0.25, x: -0.12, y: 2.85, z: -4.55 },
      { w: 0.25, h: 1.62, d: 3.40, x: -2.86, y: 2.85, z: -2.95 },
      { w: 0.25, h: 1.62, d: 2.12, x: 0.98, y: 2.85, z: -3.56 },
      { w: 0.25, h: 0.25, d: 0.82, x: 0.98, y: 4.22, z: -2.14 },
      { w: 0.25, h: 1.62, d: 0.48, x: 0.98, y: 2.85, z: -1.52 },
      { w: 0.58, h: 1.62, d: 0.25, x: -2.68, y: 2.85, z: -1.35 },
      { w: 2.00, h: 0.30, d: 0.25, x: -1.42, y: 2.85, z: -1.35 },
      { w: 2.00, h: 0.24, d: 0.25, x: -1.42, y: 4.23, z: -1.35 },
      { w: 1.54, h: 1.62, d: 0.25, x: 0.32, y: 2.85, z: -1.35 },
    ].forEach((wp) => {
      addPiece(estateRoot, wp.w, wp.h, wp.d, wp.x, wp.y, wp.z, creamWeathercoatMat, 0.76, 0.80, 'y', pieces, edgeMat);
    });

    // Upper Roof Slab, Overhead Water Tank (OHWT), Exterior Downpipe & Pitched Crown
    addPiece(estateRoot, 4.28, 0.20, 3.56, -0.94, 4.47, -2.95, rccMat, 0.79, 0.82, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.06, 0.56, 0.86, 1.98, 2.89, -4.18, rccMat, 0.79, 0.83, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.02, 0.66, 0.82, 1.98, 3.45, -4.18, creamWeathercoatMat, 0.80, 0.84, 'y', pieces, edgeMat);
    addPiece(estateRoot, 1.08, 0.06, 0.88, 1.98, 4.11, -4.18, charcoalMetalMat, 0.82, 0.85, 'x', pieces);
    addPipe(estateRoot, 0.022, 1.96, 0.94, 3.12, -4.38, 'x', pprcPipeMat, 0.80, 0.84, pieces);
    addPipe(estateRoot, 0.022, 3.55, 2.82, 0.56, -4.36, 'y', pprcPipeMat, 0.80, 0.84, pieces);
    addPipe(estateRoot, 0.042, 4.30, 2.82, 0.14, -4.54, 'y', pvcPipeMat, 0.81, 0.85, pieces);
    addPipe(estateRoot, 0.042, 0.30, 2.94, 0.14, -4.54, 'x', pvcPipeMat, 0.81, 0.85, pieces);

    addPiece(estateRoot, 4.58, 0.09, 3.84, -0.94, 4.61, -2.95, creamWeathercoatMat, 0.82, 0.86, 'y', pieces, edgeMat);
    addPitchedRoof(estateRoot, 4.52, 0.88, 3.78, -0.94, 4.70, -2.95, charcoalMetalMat, 0.83, 0.87, pieces, edgeMat);

    // ── STAGE VII (0.83 – 1.00): Sandstone Cladding, Compound Walls, Gate Globes, Glazing & Sanctuary ──
    verandaColX.forEach((vp, i) => {
      addPiece(estateRoot, 0.36, 2.05, 0.36, vp, 0.56, 2.12, sandstoneMat, 0.82 + i * 0.008, 0.87 + i * 0.008, 'y', pieces, edgeMat);
    });
    addPiece(estateRoot, 0.40, 2.05, 0.40, 2.95, 0.56, 2.50, sandstoneMat, 0.83, 0.88, 'y', pieces, edgeMat);
    addPiece(estateRoot, 2.22, 0.24, 2.32, 2.05, 2.61, 1.55, sandstoneMat, 0.83, 0.88, 'y', pieces, edgeMat);

    // Compound Wall Weathercoat Paint + Sandstone Coping + Rhythmic Pilasters + Right Sconces
    addPiece(estateRoot, 7.36, 1.12, 0.29, 0, 0.01, -5.55, creamWeathercoatMat, 0.84, 0.89, 'y', pieces, edgeMat);
    addPiece(estateRoot, 7.46, 0.10, 0.36, 0, 1.13, -5.55, sandstoneMat, 0.85, 0.90, 'x', pieces);
    addPiece(estateRoot, 0.29, 1.12, 11.20, -3.54, 0.01, 0, creamWeathercoatMat, 0.84, 0.89, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.36, 0.10, 11.28, -3.54, 1.13, 0, sandstoneMat, 0.85, 0.90, 'z', pieces);
    addPiece(estateRoot, 0.29, 1.12, 11.20, 3.54, 0.01, 0, creamWeathercoatMat, 0.84, 0.89, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.36, 0.10, 11.28, 3.54, 1.13, 0, sandstoneMat, 0.85, 0.90, 'z', pieces);

    [-4.6, -2.0, 0.6, 3.1].forEach((sz, si) => {
      addPiece(estateRoot, 0.38, 1.38, 0.38, 3.54, 0.01, sz, sandstoneMat, 0.85 + si * 0.008, 0.91, 'y', pieces, edgeMat);
      addPiece(estateRoot, 0.44, 0.07, 0.44, 3.54, 1.39, sz, charcoalMetalMat, 0.87, 0.92, 'y', pieces);
      addPiece(estateRoot, 0.07, 0.20, 0.09, 3.76, 0.92, sz, charcoalMetalMat, 0.90, 0.96, 'uniform', pieces);
      addPiece(estateRoot, 0.08, 0.06, 0.08, 3.77, 1.12, sz, lanternGlowMat, 0.92, 0.97, 'uniform', pieces);
      addPiece(estateRoot, 0.08, 0.06, 0.08, 3.77, 0.86, sz, lanternGlowMat, 0.92, 0.97, 'uniform', pieces);

      addPiece(estateRoot, 0.38, 1.38, 0.38, -3.54, 0.01, sz, sandstoneMat, 0.85 + si * 0.008, 0.91, 'y', pieces, edgeMat);
      addPiece(estateRoot, 0.44, 0.07, 0.44, -3.54, 1.39, sz, charcoalMetalMat, 0.87, 0.92, 'y', pieces);
    });
    [-3.3, -0.7, 1.85, 4.35].forEach((bz) => {
      addPiece(estateRoot, 0.04, 0.62, 1.95, 3.70, 0.24, bz, sandstoneMat, 0.87, 0.92, 'z', pieces);
    });

    // Front Boundary Wall + 3 Pilasters + Louvers + 2 Main Gate Pillars + Perpendicular Outer Side Globes
    addPiece(estateRoot, 4.28, 0.92, 0.29, -1.42, 0.01, 5.55, creamWeathercoatMat, 0.85, 0.90, 'y', pieces, edgeMat);
    addPiece(estateRoot, 4.32, 0.09, 0.36, -1.42, 0.93, 5.55, sandstoneMat, 0.86, 0.91, 'x', pieces);
    [-3.54, -2.14, -0.74].forEach((px, pi) => {
      addPiece(estateRoot, 0.38, 1.42, 0.36, px, 0.01, 5.55, sandstoneMat, 0.86 + pi * 0.008, 0.92 + pi * 0.008, 'y', pieces, edgeMat);
      addPiece(estateRoot, 0.44, 0.08, 0.42, px, 1.43, 5.55, charcoalMetalMat, 0.88, 0.93, 'y', pieces);
      addPiece(estateRoot, 0.09, 0.20, 0.07, px, 0.94, 5.76, charcoalMetalMat, 0.91, 0.96, 'uniform', pieces);
      addPiece(estateRoot, 0.08, 0.06, 0.08, px, 1.14, 5.77, lanternGlowMat, 0.93, 0.98, 'uniform', pieces);
      addPiece(estateRoot, 0.08, 0.06, 0.08, px, 0.88, 5.77, lanternGlowMat, 0.93, 0.98, 'uniform', pieces);
    });
    [-2.84, -1.44, -0.02].forEach((gx) => {
      for (let slat = -2; slat <= 1; slat++) {
        addPiece(estateRoot, 0.055, 0.28, 0.07, gx + slat * 0.16, 1.00, 5.55, charcoalMetalMat, 0.88, 0.93, 'y', pieces);
      }
    });

    [0.95, 3.45].forEach((gx, gi) => {
      addPiece(estateRoot, 0.52, 1.64, 0.46, gx, 0.01, 5.55, sandstoneMat, 0.87 + gi * 0.008, 0.92, 'y', pieces, edgeMat);
      addPiece(estateRoot, 0.60, 0.09, 0.54, gx, 1.65, 5.55, charcoalMetalMat, 0.89, 0.93, 'y', pieces);
      addPiece(estateRoot, 0.42, 0.07, 0.38, gx, 1.74, 5.55, sandstoneMat, 0.90, 0.94, 'y', pieces);
      addPiece(estateRoot, 0.09, 0.20, 0.07, gx, 0.94, 5.80, charcoalMetalMat, 0.91, 0.96, 'uniform', pieces);
      addPiece(estateRoot, 0.08, 0.06, 0.08, gx, 1.14, 5.81, lanternGlowMat, 0.93, 0.98, 'uniform', pieces);
      addPiece(estateRoot, 0.08, 0.06, 0.08, gx, 0.88, 5.81, lanternGlowMat, 0.93, 0.98, 'uniform', pieces);
    });
    addGlobeLight(estateRoot, 0.69, 1.30, 5.55, -0.17, 0, charcoalMetalMat, lanternGlowMat, 0.91, 0.97, pieces);
    addGlobeLight(estateRoot, 3.71, 1.30, 5.55, 0.17, 0, charcoalMetalMat, lanternGlowMat, 0.91, 0.97, pieces);

    addPiece(estateRoot, 2.02, 1.24, 0.08, 2.20, 0.08, 5.55, woodMat, 0.89, 0.96, 'x', pieces, edgeMat);
    addPiece(estateRoot, 2.06, 0.07, 0.12, 2.20, 1.32, 5.55, charcoalMetalMat, 0.90, 0.96, 'x', pieces);
    addPiece(estateRoot, 3.4, 0.26, 0.34, -1.60, 0.01, 5.26, sandstoneMat, 0.90, 0.96, 'x', pieces);

    // Architectural Glazing, Cedar Doors, Terrace Balustrade & Pergola
    addPiece(estateRoot, 1.66, 1.32, 0.08, -1.575, 1.02, 1.36, charcoalMetalMat, 0.84, 0.90, 'y', pieces);
    addPiece(estateRoot, 1.54, 1.20, 0.06, -1.575, 1.08, 1.38, glassMat, 0.85, 0.91, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.05, 1.22, 0.09, -1.575, 1.07, 1.40, charcoalMetalMat, 0.86, 0.92, 'y', pieces);
    addPiece(estateRoot, 1.82, 0.07, 0.16, -1.575, 0.98, 1.41, sandstoneMat, 0.85, 0.91, 'x', pieces);

    addPiece(estateRoot, 0.08, 1.00, 0.86, 2.65, 1.18, -1.975, charcoalMetalMat, 0.84, 0.90, 'z', pieces);
    addPiece(estateRoot, 0.05, 0.92, 0.78, 2.67, 1.22, -1.975, glassMat, 0.85, 0.91, 'z', pieces, edgeMat);
    addPiece(estateRoot, 1.12, 1.08, 0.08, -2.00, 1.10, -4.65, charcoalMetalMat, 0.84, 0.90, 'x', pieces);
    addPiece(estateRoot, 1.02, 0.98, 0.06, -2.00, 1.14, -4.67, glassMat, 0.85, 0.91, 'x', pieces, edgeMat);
    addPiece(estateRoot, 1.02, 1.08, 0.08, 1.85, 1.10, -4.65, charcoalMetalMat, 0.84, 0.90, 'x', pieces);
    addPiece(estateRoot, 0.92, 0.98, 0.06, 1.85, 1.14, -4.67, glassMat, 0.85, 0.91, 'x', pieces, edgeMat);
    addPiece(estateRoot, 1.14, 0.90, 0.07, -1.88, 3.35, -4.57, glassMat, 0.85, 0.91, 'x', pieces, edgeMat);

    addPiece(estateRoot, 1.08, 1.78, 0.10, 0.45, 0.56, 1.36, woodMat, 0.85, 0.91, 'y', pieces, edgeMat);
    addPiece(estateRoot, 0.04, 0.52, 0.05, 0.45, 1.12, 1.43, sandstoneMat, 0.88, 0.94, 'y', pieces);
    addPiece(estateRoot, 0.08, 1.64, 0.45, 2.66, 0.56, -1.175, woodMat, 0.85, 0.91, 'y', pieces, edgeMat);

    [-0.18, 1.08].forEach((lx) => {
      addPiece(estateRoot, 0.12, 0.22, 0.10, lx, 1.68, 1.46, lanternGlowMat, 0.91, 0.96, 'uniform', pieces);
    });
    [-1.9, -0.1, 2.05].forEach((clx) => {
      addPiece(estateRoot, 0.20, 0.04, 0.20, clx, 2.58, 1.85, lanternGlowMat, 0.92, 0.97, 'uniform', pieces);
    });

    addPiece(estateRoot, 2.04, 1.12, 0.08, -1.42, 3.12, -1.28, charcoalMetalMat, 0.85, 0.91, 'y', pieces);
    addPiece(estateRoot, 1.94, 1.00, 0.06, -1.42, 3.18, -1.26, glassMat, 0.86, 0.92, 'y', pieces);
    addPiece(estateRoot, 0.05, 1.02, 0.09, -1.42, 3.17, -1.24, charcoalMetalMat, 0.87, 0.93, 'y', pieces);
    addPiece(estateRoot, 0.08, 1.40, 0.82, 1.01, 2.85, -2.14, charcoalMetalMat, 0.85, 0.91, 'y', pieces);
    addPiece(estateRoot, 0.06, 1.32, 0.72, 1.03, 2.89, -2.14, glassMat, 0.86, 0.92, 'y', pieces, edgeMat);
    for (let li = 0; li < 4; li++) {
      addPiece(estateRoot, 0.055, 1.56, 0.11, 0.12 + li * 0.21, 2.88, -1.21, woodMat, 0.86, 0.92, 'y', pieces);
    }

    addPiece(estateRoot, 6.08, 0.14, 0.55, -0.15, 2.82, 2.18, woodMat, 0.86, 0.92, 'x', pieces);
    addPiece(estateRoot, 5.82, 0.52, 0.07, -0.15, 2.86, 2.26, glassMat, 0.87, 0.93, 'y', pieces);
    addPiece(estateRoot, 5.88, 0.06, 0.10, -0.15, 3.38, 2.26, charcoalMetalMat, 0.87, 0.93, 'y', pieces);
    addPiece(estateRoot, 0.07, 0.52, 7.04, 2.74, 2.86, -1.25, glassMat, 0.87, 0.93, 'y', pieces);
    addPiece(estateRoot, 0.10, 0.06, 7.10, 2.74, 3.38, -1.25, charcoalMetalMat, 0.87, 0.93, 'y', pieces);

    for (let pi = 0; pi < 6; pi++) {
      addPiece(estateRoot, 1.72, 0.08, 0.10, 1.88, 3.88, -3.12 + pi * 0.36, woodMat, 0.88, 0.94, 'x', pieces);
    }
    addPiece(estateRoot, 0.10, 1.02, 0.10, 2.74, 2.86, -1.30, charcoalMetalMat, 0.87, 0.93, 'y', pieces);
    addPiece(estateRoot, 0.10, 1.02, 0.10, 2.74, 2.86, -3.15, charcoalMetalMat, 0.87, 0.93, 'y', pieces);
    addPiece(estateRoot, 1.32, 0.28, 0.48, 1.88, 2.89, -3.02, sandstoneMat, 0.89, 0.94, 'x', pieces);

    // Front 1-Kanal Lawn, Reflecting Pool, Stepping Pavers & Cypress Specimens
    addPiece(estateRoot, 4.30, 0.15, 2.95, -1.25, 0.005, 3.92, lawnMat, 0.89, 0.97, 'y', pieces);
    addPiece(estateRoot, 2.28, 0.14, 2.95, 2.15, 0.005, 3.92, paverMat, 0.88, 0.96, 'y', pieces);
    addPiece(estateRoot, 1.45, 0.17, 0.96, -1.85, 0.03, 3.38, poolWaterMat, 0.91, 0.98, 'uniform', pieces, edgeMat);
    [-0.1, 0.4, 0.9].forEach((stZ, si) => {
      addPiece(estateRoot, 0.85, 0.18, 0.28, 0.25, 0.02, 3.45 + stZ * 1.15, sandstoneMat, 0.92 + si * 0.01, 0.99, 'uniform', pieces);
      addPiece(estateRoot, 0.07, 0.34, 0.07, -0.32, 0.02, 3.45 + stZ * 1.15, charcoalMetalMat, 0.94, 0.99, 'y', pieces);
      addPiece(estateRoot, 0.09, 0.09, 0.09, -0.32, 0.36, 3.45 + stZ * 1.15, lanternGlowMat, 0.95, 1.00, 'uniform', pieces);
    });
    addPiece(estateRoot, 3.35, 0.42, 0.36, -1.60, 0.26, 5.26, hedgeMat, 0.92, 0.99, 'y', pieces);
    addPiece(estateRoot, 0.38, 0.50, 2.65, -3.22, 0.15, 3.90, hedgeMat, 0.92, 0.99, 'y', pieces);
    [
      [-3.05, 4.92],
      [-3.05, 2.88],
    ].forEach(([tx, tz], ti) => {
      addPiece(estateRoot, 0.14, 0.45, 0.14, tx, 0.15, tz, woodMat, 0.93 + ti * 0.01, 0.99, 'y', pieces);
      const coneGeo = new THREE.ConeGeometry(0.36, 1.25, 12);
      const conePivot = new THREE.Group();
      conePivot.position.set(tx, 0.55, tz);
      const coneMesh = new THREE.Mesh(coneGeo, hedgeMat);
      coneMesh.position.set(0, 0.625, 0);
      coneMesh.castShadow = true;
      coneMesh.receiveShadow = true;
      conePivot.add(coneMesh);
      estateRoot.add(conePivot);
      pieces.push({ pivot: conePivot, startAt: 0.94 + ti * 0.01, endAt: 1.00, axis: 'y', baseY: 0.55 });
    });

    estateRoot.position.set(0, 0.35, 0);

    const gateWarmLight = new THREE.PointLight(0xffcf87, 0, 5.2, 1.6);
    gateWarmLight.position.set(2.2, 1.9, 6.2);
    estateRoot.add(gateWarmLight);

    const verandaWarmLight = new THREE.PointLight(0xffd79c, 0, 5.5, 1.5);
    verandaWarmLight.position.set(0.5, 2.2, 1.9);
    estateRoot.add(verandaWarmLight);

    const interiorWarmLight = new THREE.PointLight(0xffe1b0, 0, 6.5, 1.4);
    interiorWarmLight.position.set(-1.1, 2.1, -1.6);
    estateRoot.add(interiorWarmLight);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      progressRef.current = 1;
    }

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top 64px',
      end: 'bottom bottom',
      scrub: 0.55,
      onUpdate: (self) => {
        const p = prefersReducedMotion ? 1 : self.progress;
        progressRef.current = p;

        if (scrollHintRef.current) {
          scrollHintRef.current.style.opacity = p < 0.06 ? '1' : '0';
        }

        const nextBeat =
          p < 0.08 ? 0
          : p < 0.17 ? 1
          : p < 0.29 ? 2
          : p < 0.40 ? 3
          : p < 0.50 ? 4
          : p < 0.65 ? 5
          : p < 0.84 ? 6
          : 7;

        if (nextBeat !== lastBeatIdxRef.current) {
          lastBeatIdxRef.current = nextBeat;
          setBeatIdx(nextBeat);
        }
      },
    });
    ScrollTrigger.refresh();

    let isDragging = false;
    let lastX = 0;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.14;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.08;
      pointerTiltRef.current.yaw = nx;
      pointerTiltRef.current.pitch = ny;

      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      dragYawRef.current += dx * 0.0055;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const nextW = container.clientWidth;
      const nextH = container.clientHeight;
      if (nextW <= 0 || nextH <= 0) return;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let smoothProgress = prefersReducedMotion ? 1 : 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      smoothProgress += (progressRef.current - smoothProgress) * 0.13;

      const excavateT = Math.min(1, Math.max(0, (smoothProgress - 0.03) / 0.09));
      const backfillT = Math.min(1, Math.max(0, (smoothProgress - 0.22) / 0.06));
      const sinkAmount = excavateT * (1 - backfillT);
      innerTopSoilMesh.position.y = -0.20 - sinkAmount * 0.42;
      innerTopSoilMesh.visible = sinkAmount < 0.96 && backfillT < 0.1;

      const spoilScale = Math.max(0.01, excavateT * (1 - backfillT));
      spoilMound.visible = spoilScale > 0.06;
      spoilMound.scale.set(1.6, spoilScale, 1.3);

      chunaGrid.visible = smoothProgress < 0.34;

      for (const item of pieces) {
        const span = Math.max(0.01, item.endAt - item.startAt);
        const rawT = (smoothProgress - item.startAt) / span;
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

      const lightIntensity = Math.min(1, Math.max(0, (smoothProgress - 0.86) / 0.12));
      gateWarmLight.intensity = lightIntensity * 2.1;
      verandaWarmLight.intensity = lightIntensity * 1.8;
      interiorWarmLight.intensity = lightIntensity * 1.9;

      // Gently incline camera over open interior build (0.34 -> 0.65) in one seamless curve
      const interiorLookBoost = Math.exp(-Math.pow((smoothProgress - 0.50) / 0.14, 2));
      const yaw =
        0.58 + smoothProgress * 0.28 + dragYawRef.current + pointerTiltRef.current.yaw;
      const radius = 23.6 - smoothProgress * 1.4 - interiorLookBoost * 2.1;
      const camY =
        10.6 - smoothProgress * 2.6 + interiorLookBoost * 3.6 + pointerTiltRef.current.pitch * 3;
      const lookY = -0.15 + smoothProgress * 0.70 - interiorLookBoost * 0.28;

      camera.position.set(
        Math.sin(yaw) * radius,
        camY,
        Math.cos(yaw) * radius
      );
      camera.lookAt(0, lookY, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      trigger.kill();
      resizeObserver.disconnect();
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
        }
      });
      [
        brickTex,
        cementPlasterTex,
        sandstoneTex,
        tileTex,
        woodTex,
        soilTex,
        lawnTex,
        soilMat,
        carvedPitFloorMat,
        carvedBankWallMat,
        bhartiSoilMat,
        pccMat,
        rccMat,
        dpcMat,
        rebarMat,
        brickMat,
        greyCementPlasterMat,
        sandstoneMat,
        tileMat,
        woodMat,
        interiorPaintMat,
        creamWeathercoatMat,
        charcoalMetalMat,
        lanternGlowMat,
        lawnMat,
        hedgeMat,
        paverMat,
        pvcPipeMat,
        pprcPipeMat,
        chromeMat,
        linenWhiteMat,
        sageUpholsteryMat,
        slateFabricMat,
        bathTileMat,
        darkScreenMat,
        glassMat,
        poolWaterMat,
        edgeMat,
      ].forEach((r) => r.dispose());
      renderer.dispose();
    };
  }, [webglReady]);

  const beat = ARCHITECTURAL_NARRATIVE[beatIdx] ?? ARCHITECTURAL_NARRATIVE[0];

  return (
    <section
      ref={trackRef}
      aria-label="1-Kanal Pakistani estate architectural build showcase"
      className="relative min-h-[280vh] border-b border-sand-border bg-brand-50 lg:min-h-[380vh]"
    >
      <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(239,235,224,0.72)_0%,rgba(250,248,243,1)_78%)]"
        />

        {webglReady ? (
          <div
            ref={mountRef}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D 1-Kanal Pakistani house construction"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <p className="font-display text-3xl italic text-brand-700">
              From Soil To Architectural Sanctuary
            </p>
          </div>
        )}

        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-xs sm:max-w-sm">
            <p className="text-[11px] font-semibold tracking-[0.26em] text-brand-700 uppercase">
              {beat.kicker}
            </p>
            <h2
              key={beat.kicker}
              className="mt-2 font-display text-4xl leading-[0.98] font-semibold tracking-tight text-stone-900 transition-opacity duration-500 sm:text-5xl"
            >
              <span className="block">{beat.headline}</span>
              <span className="block italic font-medium text-brand-700">{beat.italicAccent}</span>
            </h2>
          </div>

          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <p
              key={beat.caption}
              className="max-w-[260px] border-l border-brand-700/45 pl-4 text-xs leading-relaxed text-stone-700 transition-opacity duration-500 lg:max-w-[300px]"
            >
              {beat.caption}
            </p>

            <div className="flex flex-col items-start sm:items-end">
              <span className="text-[10px] font-semibold tracking-[0.24em] text-stone-500 uppercase">
                Craft Focus
              </span>
              <p
                key={beat.materialTag}
                className="mt-1 font-display text-xl italic text-stone-900 transition-opacity duration-500 sm:text-2xl"
              >
                {beat.materialTag}
              </p>
              <div
                ref={scrollHintRef}
                className="mt-2 text-[10px] font-semibold tracking-[0.22em] text-brand-700 uppercase transition-opacity duration-500"
              >
                Scroll Gently To Build &darr;
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
