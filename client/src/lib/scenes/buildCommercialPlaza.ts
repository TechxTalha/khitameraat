import * as THREE from 'three';
import {
  type ArchitecturalBuildModel,
  type ArchitecturalPalette,
  type BuildPiece,
  type NarrativeBeat,
  addPiece,
  addPipe,
  addPitchedRoof,
  applyBuildPiecesProgress,
} from '../architectural3d';

export const COMMERCIAL_NARRATIVE: readonly NarrativeBeat[] = [
  {
    kicker: 'Commercial Boulevard Plot',
    headline: 'Corner Axis &',
    italicAccent: 'Datum Grid.',
    caption:
      'Surveyed on a prime commercial boulevard, demarcating pedestrian arcades, vehicular ramp clearances, and heavy column axis lines.',
    materialTag: '60 × 75 ft Commercial Axis',
  },
  {
    kicker: 'Deep Basement Excavation',
    headline: 'Retaining Vault',
    italicAccent: '& Raft Mat.',
    caption:
      'Full-footprint basement excavates below street grade with concrete retaining liners, heavy steel raft mat, sump sewerage, and fire-reserve UGWT.',
    materialTag: 'Secant Shoring · Structural Raft',
  },
  {
    kicker: 'Parking Vault & Podium',
    headline: 'Parking Ramp',
    italicAccent: '& Core Shaft.',
    caption:
      'Basement parking bays, east driveway ramp, central RCC elevator-stair core, and post-tensioned Ground Plaza transfer podium lock into place.',
    materialTag: 'Basement Bays · Transfer Podium',
  },
  {
    kicker: 'Double-Height Flagship',
    headline: 'RCC Frame, Beams',
    italicAccent: '& Retail Masonry.',
    caption:
      'Double-height columns, mezzanine deck, RCC drop beams, and first-floor slab are cast first, followed by clay-brick showroom infill, grey plastar, and MEP stacks.',
    materialTag: 'RCC Frame -> Slab -> Brick Infill',
  },
  {
    kicker: 'Multi-Storey Frame',
    headline: 'Three Upper Floors',
    italicAccent: '& Framed Infill.',
    caption:
      'Each corporate storey casts its RCC columns, grid beams, and slab first, then encloses in red clay brickwork and raw sand-cement plaster before ascending.',
    materialTag: 'Columns · Beams · Slab -> Masonry',
  },
  {
    kicker: 'Envelope & Solar Crown',
    headline: 'Bronze Glass,',
    italicAccent: 'Solar & Stone.',
    caption:
      'Weathercoat exterior paint, Multani sandstone piers, floor-to-ceiling bronze curtain walls, cedar louvers, HVAC chillers, dual OHWT, and rooftop solar PV.',
    materialTag: 'Curtain Glazing · Brise-Soleil · Solar PV',
  },
  {
    kicker: 'Landmark Handover',
    headline: 'Boulevard Plaza',
    italicAccent: 'Illuminated.',
    caption:
      'Granite podium steps, universal access ramp, illuminated signage pylon, boulevard streetlamps, cypress planters, and glowing showrooms complete the tower.',
    materialTag: 'Commercial Landmark · Turnkey',
  },
] as const;

export function buildCommercialPlaza(palette: ArchitecturalPalette): ArchitecturalBuildModel {
  const {
    soilMat,
    carvedPitFloorMat,
    carvedBankWallMat,
    pccMat,
    rccMat,
    dpcMat,
    rebarMat,
    brickMat,
    greyCementPlasterMat,
    sandstoneMat,
    tileMat,
    woodMat,
    creamWeathercoatMat,
    charcoalMetalMat,
    asphaltMat,
    paverMat,
    hedgeMat,
    pvcPipeMat,
    pprcPipeMat,
    firePipeMat,
    chromeMat,
    brassMat,
    lanternGlowMat,
    curtainGlassMat,
    lawnMat,
    stakeMat,
    chunaMat,
    edgeMat,
  } = palette;

  const plazaRoot = new THREE.Group();
  const pieces: BuildPiece[] = [];
  const baseY = -1.45;
  plazaRoot.position.set(0, baseY, 0);

  // ── BASE COMMERCIAL BOULEVARD PLOT & DEEP EXCAVATION SURROUND ──
  const subBed = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.28, 10.4), carvedPitFloorMat);
  subBed.position.set(0, -1.16, 0);
  subBed.receiveShadow = true;
  plazaRoot.add(subBed);

  const frontBank = new THREE.Mesh(new THREE.BoxGeometry(9.3, 1.04, 2.05), soilMat);
  frontBank.position.set(0, -0.52, 3.65);
  frontBank.receiveShadow = true;
  plazaRoot.add(frontBank);

  const rearBank = new THREE.Mesh(new THREE.BoxGeometry(9.3, 1.04, 1.05), soilMat);
  rearBank.position.set(0, -0.52, -4.22);
  rearBank.receiveShadow = true;
  plazaRoot.add(rearBank);

  const westBank = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.04, 6.45), soilMat);
  westBank.position.set(-4.04, -0.52, -0.55);
  westBank.receiveShadow = true;
  plazaRoot.add(westBank);

  const eastBank = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.04, 6.45), soilMat);
  eastBank.position.set(4.04, -0.52, -0.55);
  eastBank.receiveShadow = true;
  plazaRoot.add(eastBank);

  const innerEarthMesh = new THREE.Mesh(new THREE.BoxGeometry(6.66, 1.04, 6.45), soilMat);
  innerEarthMesh.position.set(0, -0.52, -0.55);
  innerEarthMesh.receiveShadow = true;
  plazaRoot.add(innerEarthMesh);

  const wallInnerN = new THREE.Mesh(new THREE.BoxGeometry(6.68, 1.02, 0.08), carvedBankWallMat);
  wallInnerN.position.set(0, -0.52, -3.76);
  plazaRoot.add(wallInnerN);
  const wallInnerS = new THREE.Mesh(new THREE.BoxGeometry(6.68, 1.02, 0.08), carvedBankWallMat);
  wallInnerS.position.set(0, -0.52, 2.66);
  plazaRoot.add(wallInnerS);
  const wallInnerW = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.02, 6.44), carvedBankWallMat);
  wallInnerW.position.set(-3.42, -0.52, -0.55);
  plazaRoot.add(wallInnerW);
  const wallInnerE = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.02, 6.44), carvedBankWallMat);
  wallInnerE.position.set(3.42, -0.52, -0.55);
  plazaRoot.add(wallInnerE);

  const boulevardRoad = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.18, 1.65), asphaltMat);
  boulevardRoad.position.set(0, -0.09, 5.45);
  boulevardRoad.receiveShadow = true;
  plazaRoot.add(boulevardRoad);

  // Subtle boulevard asphalt lane markings
  [-3.2, -1.05, 1.05, 3.2].forEach((lx) => {
    const laneDash = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.015, 0.08), paverMat);
    laneDash.position.set(lx, 0.005, 5.45);
    plazaRoot.add(laneDash);
  });

  const boulevardCurb = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 0.26), paverMat);
  boulevardCurb.position.set(0, -0.04, 4.55);
  boulevardCurb.receiveShadow = true;
  plazaRoot.add(boulevardCurb);

  const chunaGrid = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(6.4, 0.02, 6.2)),
    chunaMat
  );
  chunaGrid.position.set(0, 0.02, -0.55);
  plazaRoot.add(chunaGrid);

  [
    [-4.40, -4.45],
    [4.40, -4.45],
    [-4.40, 4.45],
    [4.40, 4.45],
  ].forEach(([sx, sz]) => {
    const stake = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.44, 0.11), stakeMat);
    stake.position.set(sx, 0.22, sz);
    plazaRoot.add(stake);
  });

  const spoilMound = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.48, 7), carvedBankWallMat);
  spoilMound.position.set(-2.75, 0.22, 3.55);
  spoilMound.visible = false;
  plazaRoot.add(spoilMound);

  // ── STAGE I (0.07 – 0.20): Lean PCC, Waterproof Membrane, Heavy Structural Raft & Sump Plumbing ──
  addPiece(plazaRoot, 6.52, 0.08, 6.32, 0, -1.03, -0.55, pccMat, 0.08, 0.14, 'uniform', pieces);
  addPiece(plazaRoot, 6.48, 0.03, 6.28, 0, -0.95, -0.55, dpcMat, 0.11, 0.15, 'uniform', pieces);
  addPiece(plazaRoot, 6.38, 0.24, 6.18, 0, -0.92, -0.55, rccMat, 0.13, 0.19, 'y', pieces, edgeMat);

  // Commercial UGWT / fire reserve chamber + sub-slab sump drainage + exterior manholes
  addPiece(plazaRoot, 1.55, 0.62, 1.35, -2.20, -0.68, -2.75, rccMat, 0.16, 0.22, 'y', pieces, edgeMat);
  addPipe(plazaRoot, 0.065, 4.55, 0.96, -0.78, -1.35, 'z', pvcPipeMat, 0.16, 0.21, pieces);
  addPipe(plazaRoot, 0.065, 2.85, 2.38, -0.78, 0.25, 'x', pvcPipeMat, 0.17, 0.22, pieces);
  addPipe(plazaRoot, 0.07, 6.75, 3.72, -0.74, 0.45, 'z', pvcPipeMat, 0.18, 0.23, pieces);
  [-2.65, 0.15, 3.35].forEach((mz, mi) => {
    addPiece(plazaRoot, 0.38, 0.78, 0.38, 3.72, -0.74, mz, brickMat, 0.19 + mi * 0.01, 0.24, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 0.42, 0.04, 0.42, 3.72, 0.04, mz, charcoalMetalMat, 0.87, 0.94, 'uniform', pieces);
  });

  // Heavy commercial column grid: 16 pad footings + starter columns + vertical rebars
  const colX = [-2.85, -0.95, 0.95, 2.85];
  const colZ = [-3.35, -1.48, 0.38, 2.25];

  colZ.forEach((zp, zi) => {
    colX.forEach((xp, xi) => {
      const s = 0.14 + ((zi * 4 + xi) / 16) * 0.06;
      addPiece(plazaRoot, 0.52, 0.15, 0.52, xp, -0.68, zp, rccMat, s, s + 0.04, 'y', pieces, edgeMat);
      addPiece(plazaRoot, 0.38, 0.62, 0.38, xp, -0.53, zp, rccMat, s + 0.02, s + 0.06, 'y', pieces);
      addPiece(plazaRoot, 0.13, 0.28, 0.13, xp, 0.09, zp, rebarMat, s + 0.03, s + 0.07, 'y', pieces);
    });
  });

  // ── STAGE II (0.20 – 0.31): Basement Retaining Vault, Parking Bays, Ramp, Core & Transfer Podium ──
  addPiece(plazaRoot, 6.26, 0.78, 0.24, 0, -0.68, -3.45, rccMat, 0.20, 0.26, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 0.24, 0.78, 6.04, -3.02, -0.68, -0.55, rccMat, 0.21, 0.26, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 0.24, 0.78, 4.10, 3.02, -0.68, -1.52, rccMat, 0.21, 0.26, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 4.95, 0.78, 0.24, -0.65, -0.68, 2.35, rccMat, 0.21, 0.26, 'y', pieces, edgeMat);

  // Basement parking bay lane markings
  [-2.15, -1.35, -0.55, 0.25].forEach((px, pi) => {
    addPiece(plazaRoot, 0.05, 0.02, 0.96, px, -0.67, 0.95, paverMat, 0.22 + pi * 0.006, 0.26, 'uniform', pieces);
    addPiece(plazaRoot, 0.05, 0.02, 0.96, px, -0.67, -1.10, paverMat, 0.22 + pi * 0.006, 0.26, 'uniform', pieces);
  });

  // Central RCC Elevator & Stair Core + vehicular driveway ramp
  addPiece(plazaRoot, 1.68, 0.78, 1.68, 1.38, -0.68, -2.35, rccMat, 0.21, 0.27, 'y', pieces, edgeMat);
  const basementRamp = addPiece(plazaRoot, 1.04, 0.14, 2.85, 2.48, -0.28, 3.05, rccMat, 0.22, 0.28, 'uniform', pieces, edgeMat);
  basementRamp.rotation.x = -0.25;
  addPiece(plazaRoot, 0.14, 0.38, 2.75, 3.04, -0.24, 3.05, rccMat, 0.24, 0.29, 'y', pieces);

  // Transfer Podium Slab + front landscaped promenade apron + porcelain ground floor
  addPiece(plazaRoot, 6.46, 0.26, 6.40, 0, 0.04, -0.55, rccMat, 0.26, 0.31, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 6.45, 0.12, 2.02, -1.26, 0.00, 3.55, paverMat, 0.27, 0.32, 'uniform', pieces, edgeMat);
  addPiece(plazaRoot, 1.56, 0.12, 2.02, 3.80, 0.00, 3.55, paverMat, 0.27, 0.32, 'uniform', pieces, edgeMat);
  addPiece(plazaRoot, 6.20, 0.06, 6.10, 0, 0.30, -0.55, tileMat, 0.31, 0.36, 'uniform', pieces);

  // ── STAGE III (0.295 – 0.455): Ground Columns, Mezzanine, Drop Beams & First-Floor Slab FIRST, then Brick Infill & Plaster ──
  colZ.forEach((zp) => {
    colX.forEach((xp, xi) => {
      addPiece(plazaRoot, 0.38, 2.35, 0.38, xp, 0.30, zp, rccMat, 0.295 + xi * 0.008, 0.335 + xi * 0.008, 'y', pieces, edgeMat);
    });
  });
  addPiece(plazaRoot, 1.68, 2.35, 1.68, 1.38, 0.30, -2.35, rccMat, 0.30, 0.34, 'y', pieces, edgeMat);

  // Cantilevered U-Mezzanine RCC Deck & First-Floor Structural Drop Beams
  addPiece(plazaRoot, 1.96, 0.15, 5.40, -1.84, 1.54, -0.60, rccMat, 0.335, 0.365, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 1.96, 0.15, 5.40, 1.84, 1.54, -0.60, rccMat, 0.335, 0.365, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 1.85, 0.15, 2.05, 0, 1.54, -2.25, rccMat, 0.335, 0.365, 'y', pieces, edgeMat);

  colZ.forEach((zp, zi) => {
    addPiece(plazaRoot, 6.08, 0.24, 0.28, 0, 2.41, zp, rccMat, 0.338 + zi * 0.004, 0.364 + zi * 0.004, 'x', pieces, edgeMat);
  });
  colX.forEach((xp, xi) => {
    addPiece(plazaRoot, 0.28, 0.24, 5.96, xp, 2.41, -0.55, rccMat, 0.34 + xi * 0.004, 0.366 + xi * 0.004, 'z', pieces, edgeMat);
  });

  // First-Floor Transfer Slab cast atop columns & beams before brickwork starts
  addPiece(plazaRoot, 6.40, 0.24, 6.32, 0, 2.65, -0.55, rccMat, 0.362, 0.395, 'y', pieces, edgeMat);

  // Ground + Mezzanine clay-brick infill walls (strictly after columns, beams & slab)
  addPiece(plazaRoot, 5.88, 2.16, 0.19, 0, 0.30, -3.35, brickMat, 0.392, 0.428, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 0.19, 2.16, 5.80, -2.85, 0.30, -0.55, brickMat, 0.394, 0.430, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 0.19, 2.16, 5.80, 2.85, 0.30, -0.55, brickMat, 0.394, 0.430, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 0.16, 2.16, 3.15, -0.88, 0.30, -0.70, brickMat, 0.398, 0.432, 'y', pieces);
  addPiece(plazaRoot, 0.16, 2.16, 3.15, 0.88, 0.30, -0.70, brickMat, 0.398, 0.432, 'y', pieces);
  addPiece(plazaRoot, 1.56, 2.16, 0.16, -1.85, 0.30, -2.12, brickMat, 0.40, 0.434, 'y', pieces);

  // Grand Atrium Staircase + Vertical MEP Risers + Ceiling Sprinkler Header
  for (let ms = 0; ms < 5; ms++) {
    addPiece(plazaRoot, 0.52, 0.24 * (ms + 1), 0.24, -0.48, 0.34, 0.25 - ms * 0.26, rccMat, 0.395 + ms * 0.004, 0.428, 'y', pieces);
  }
  addPipe(plazaRoot, 0.06, 8.20, 0.40, 0.28, -3.15, 'y', pvcPipeMat, 0.40, 0.71, pieces);
  addPipe(plazaRoot, 0.036, 8.20, 0.20, 0.28, -3.15, 'y', pprcPipeMat, 0.40, 0.71, pieces);
  addPipe(plazaRoot, 0.038, 8.20, -0.02, 0.28, -3.15, 'y', firePipeMat, 0.41, 0.72, pieces);
  addPipe(plazaRoot, 0.03, 5.10, 0, 2.48, 0.20, 'x', firePipeMat, 0.415, 0.45, pieces);

  // Raw sand-cement grey plaster over double-height brick infill + mezzanine rails + showroom fit-out
  [
    { w: 5.94, h: 2.35, d: 0.23, x: 0, y: 0.30, z: -3.35 },
    { w: 0.23, h: 2.35, d: 5.86, x: -2.85, y: 0.30, z: -0.55 },
    { w: 0.23, h: 2.35, d: 5.86, x: 2.85, y: 0.30, z: -0.55 },
    { w: 0.20, h: 2.35, d: 3.18, x: -0.88, y: 0.30, z: -0.70 },
    { w: 0.20, h: 2.35, d: 3.18, x: 0.88, y: 0.30, z: -0.70 },
  ].forEach((gp) => {
    addPiece(plazaRoot, gp.w, gp.h, gp.d, gp.x, gp.y, gp.z, greyCementPlasterMat, 0.428, 0.460, 'y', pieces, edgeMat);
  });

  addPiece(plazaRoot, 0.04, 0.34, 4.40, -0.88, 1.69, -0.10, curtainGlassMat, 0.43, 0.46, 'y', pieces);
  addPiece(plazaRoot, 0.04, 0.34, 4.40, 0.88, 1.69, -0.10, curtainGlassMat, 0.43, 0.46, 'y', pieces);
  addPiece(plazaRoot, 1.78, 0.05, 0.05, 0, 2.01, -1.24, charcoalMetalMat, 0.435, 0.462, 'x', pieces);

  addPiece(plazaRoot, 1.28, 0.46, 0.44, 0, 0.34, -0.95, sandstoneMat, 0.435, 0.462, 'uniform', pieces, edgeMat);
  addPiece(plazaRoot, 1.32, 0.04, 0.48, 0, 0.80, -0.95, brassMat, 0.44, 0.468, 'uniform', pieces);
  [-1.95, 1.95].forEach((rx) => {
    addPiece(plazaRoot, 1.15, 0.42, 0.44, rx, 0.34, 0.55, woodMat, 0.435, 0.465, 'uniform', pieces, edgeMat);
    addPiece(plazaRoot, 1.22, 0.88, 0.22, rx, 0.34, -0.35, creamWeathercoatMat, 0.438, 0.468, 'uniform', pieces, edgeMat);
  });

  // ── STAGE IV (0.455 – 0.735): THREE STEPPED CORPORATE LEVELS (Columns -> Beams -> Slab -> Brick -> Plaster) ──
  const floorLevels = [
    { baseY: 2.89, slabY: 4.41, startAt: 0.455, stepDepth: 6.18, zOff: -0.55 },
    { baseY: 4.65, slabY: 6.17, startAt: 0.545, stepDepth: 5.80, zOff: -0.72 },
    { baseY: 6.41, slabY: 7.93, startAt: 0.635, stepDepth: 5.25, zOff: -0.96 },
  ];

  floorLevels.forEach((fl, fi) => {
    const fZ = fl.zOff + fl.stepDepth * 0.5;
    const frontGridZ = Math.min(2.25, fZ - 0.20);
    const activeBeamZs = [-3.35, -1.48, 0.38, frontGridZ];
    const beamSpanZ = frontGridZ + 3.35;
    const beamMidZ = (frontGridZ - 3.35) * 0.5;

    // 1. RCC Columns + Lift Core rise first
    activeBeamZs.forEach((zp) => {
      colX.forEach((xp, xi) => {
        addPiece(plazaRoot, 0.34, 1.52, 0.34, xp, fl.baseY, zp, rccMat, fl.startAt + xi * 0.004, fl.startAt + 0.025, 'y', pieces, edgeMat);
      });
    });
    addPiece(plazaRoot, 1.68, 1.52, 1.68, 1.38, fl.baseY, -2.35, rccMat, fl.startAt, fl.startAt + 0.026, 'y', pieces, edgeMat);

    // 2. RCC Structural Grid Drop Beams span column-to-column
    activeBeamZs.forEach((zp, zi) => {
      addPiece(plazaRoot, 6.04, 0.20, 0.26, 0, fl.slabY - 0.20, zp, rccMat, fl.startAt + 0.022 + zi * 0.003, fl.startAt + 0.044 + zi * 0.003, 'x', pieces, edgeMat);
    });
    colX.forEach((xp, xi) => {
      addPiece(plazaRoot, 0.26, 0.20, beamSpanZ + 0.30, xp, fl.slabY - 0.20, beamMidZ, rccMat, fl.startAt + 0.024 + xi * 0.003, fl.startAt + 0.046 + xi * 0.003, 'z', pieces, edgeMat);
    });

    // 3. Cantilevered RCC Slab is poured on top of beams & columns
    addPiece(plazaRoot, 6.38 + (fi === 2 ? 0.32 : 0), 0.24, fl.stepDepth + 0.38, 0, fl.slabY, fl.zOff + 0.14, rccMat, fl.startAt + 0.042, fl.startAt + 0.064, 'y', pieces, edgeMat);

    // 4. Clay-Brick Infill Walls & Front Spandrel laid strictly AFTER frame, beams & slab
    addPiece(plazaRoot, 5.88, 1.32, 0.19, 0, fl.baseY, -3.35, brickMat, fl.startAt + 0.062, fl.startAt + 0.082, 'y', pieces);
    addPiece(plazaRoot, 0.19, 1.32, fl.stepDepth - 0.38, -2.85, fl.baseY, fl.zOff, brickMat, fl.startAt + 0.062, fl.startAt + 0.082, 'y', pieces);
    addPiece(plazaRoot, 0.19, 1.32, fl.stepDepth - 0.38, 2.85, fl.baseY, fl.zOff, brickMat, fl.startAt + 0.062, fl.startAt + 0.082, 'y', pieces);
    addPiece(plazaRoot, 0.16, 1.32, fl.stepDepth * 0.56, -0.88, fl.baseY, fl.zOff - 0.60, brickMat, fl.startAt + 0.064, fl.startAt + 0.084, 'y', pieces);
    addPiece(plazaRoot, 5.94, 0.46, 0.19, 0, fl.baseY, fZ - 0.14, brickMat, fl.startAt + 0.065, fl.startAt + 0.085, 'y', pieces);

    // 5. Raw Sand-Cement Plaster & Executive Conference Fit-Out after brickwork
    addPiece(plazaRoot, 6.00, 1.52, 0.23, 0, fl.baseY, -3.35, greyCementPlasterMat, fl.startAt + 0.080, fl.startAt + 0.100, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 0.23, 1.52, fl.stepDepth - 0.35, -2.85, fl.baseY, fl.zOff, greyCementPlasterMat, fl.startAt + 0.080, fl.startAt + 0.100, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 0.23, 1.52, fl.stepDepth - 0.35, 2.85, fl.baseY, fl.zOff, greyCementPlasterMat, fl.startAt + 0.080, fl.startAt + 0.100, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 6.00, 0.46, 0.23, 0, fl.baseY, fZ - 0.14, greyCementPlasterMat, fl.startAt + 0.080, fl.startAt + 0.100, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 1.10, 0.32, 0.54, -1.84, fl.baseY + 0.02, fl.zOff + 0.30, woodMat, fl.startAt + 0.082, fl.startAt + 0.102, 'uniform', pieces);
    addPiece(plazaRoot, 0.92, 0.32, 0.48, 0.10, fl.baseY + 0.02, fl.zOff + 0.45, woodMat, fl.startAt + 0.082, fl.startAt + 0.102, 'uniform', pieces);
  });

  // ── STAGE V (0.72 – 0.89): SOLAR + HVAC CROWN, WEATHERCOAT, SANDSTONE PIERS & CURTAIN WALLS ──
  // Lift Machine Room, Twin Commercial OHWTs, HVAC Chiller Plant, Atrium Skylight & Tilted Solar PV Array
  addPiece(plazaRoot, 1.80, 0.96, 1.80, 1.38, 8.17, -2.35, creamWeathercoatMat, 0.725, 0.775, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 1.92, 0.08, 1.92, 1.38, 9.13, -2.35, charcoalMetalMat, 0.74, 0.785, 'x', pieces);
  addPiece(plazaRoot, 1.56, 0.62, 1.02, -1.82, 8.17, -2.55, creamWeathercoatMat, 0.73, 0.78, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 1.62, 0.08, 1.08, -1.82, 8.79, -2.55, charcoalMetalMat, 0.745, 0.79, 'x', pieces);
  addPipe(plazaRoot, 0.032, 2.25, -0.45, 8.35, -2.85, 'x', pprcPipeMat, 0.74, 0.79, pieces);
  addPiece(plazaRoot, 1.12, 0.44, 0.68, -1.82, 8.17, -1.25, chromeMat, 0.745, 0.795, 'y', pieces, edgeMat);
  addPitchedRoof(plazaRoot, 1.95, 0.58, 2.55, 0, 8.17, -1.05, curtainGlassMat, 0.75, 0.805, pieces, edgeMat);

  // Rooftop Angled Solar PV Array
  [-1.45, 0, 1.45].forEach((sx, si) => {
    addPiece(plazaRoot, 0.06, 0.28, 0.06, sx, 8.17, 0.45, charcoalMetalMat, 0.75 + si * 0.01, 0.80, 'y', pieces);
    const solarPanel = addPiece(plazaRoot, 1.18, 0.05, 0.74, sx, 8.44, 0.52, charcoalMetalMat, 0.76 + si * 0.01, 0.815, 'uniform', pieces, edgeMat);
    solarPanel.rotation.x = 0.36;
  });

  // Roof Perimeter Steel Fascia Parapet Crown + Skyline Portal Tie + Brass Highlight Rim
  addPiece(plazaRoot, 6.66, 0.38, 0.32, 0, 8.17, 2.38, charcoalMetalMat, 0.74, 0.795, 'x', pieces, edgeMat);
  addPiece(plazaRoot, 6.68, 0.06, 0.34, 0, 8.55, 2.38, brassMat, 0.76, 0.81, 'x', pieces);
  addPiece(plazaRoot, 0.30, 0.38, 6.24, -3.18, 8.17, -0.58, charcoalMetalMat, 0.74, 0.795, 'z', pieces, edgeMat);
  addPiece(plazaRoot, 0.30, 0.38, 6.24, 3.18, 8.17, -0.58, charcoalMetalMat, 0.74, 0.795, 'z', pieces, edgeMat);
  [-1.92, 0, 1.92].forEach((px) => {
    addPiece(plazaRoot, 0.14, 0.24, 0.72, px, 8.20, 2.02, charcoalMetalMat, 0.75, 0.80, 'z', pieces);
  });

  // Weathercoat exterior finish + Multani sandstone monumental piers + slab eyebrows (starts strictly after F3 raw plaster)
  floorLevels.forEach((fl) => {
    const fZ = fl.zOff + fl.stepDepth * 0.5;
    addPiece(plazaRoot, 6.06, 1.52, 0.26, 0, fl.baseY, -3.35, creamWeathercoatMat, 0.755, 0.815, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 0.26, 1.52, fl.stepDepth - 0.30, -2.85, fl.baseY, fl.zOff, creamWeathercoatMat, 0.755, 0.815, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 0.26, 1.52, fl.stepDepth - 0.30, 2.85, fl.baseY, fl.zOff, creamWeathercoatMat, 0.755, 0.815, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 6.10, 0.46, 0.26, 0, fl.baseY, fZ - 0.14, creamWeathercoatMat, 0.765, 0.825, 'y', pieces, edgeMat);
  });

  // 3rd-Floor Stepped Sky-Garden Terrace Hedging + Glass Balustrade
  addPiece(plazaRoot, 5.45, 0.32, 0.05, 0, 6.41, 2.02, curtainGlassMat, 0.78, 0.84, 'y', pieces);
  [-1.95, 1.95].forEach((hx) => {
    addPiece(plazaRoot, 1.25, 0.26, 0.32, hx, 6.41, 1.85, hedgeMat, 0.80, 0.86, 'uniform', pieces);
  });

  [
    [-2.90, 2.38],
    [-0.96, 2.38],
    [0.96, 2.38],
    [2.90, 2.38],
    [2.90, -1.42],
    [2.90, -3.32],
    [-2.90, -1.42],
  ].forEach(([sx, sz], si) => {
    addPiece(plazaRoot, 0.48, 7.88, 0.48, sx, 0.30, sz, sandstoneMat, 0.76 + si * 0.008, 0.83 + si * 0.008, 'y', pieces, edgeMat);
  });

  [2.65, 4.41, 6.17, 7.93].forEach((sy, si) => {
    const fDepth = si === 0 ? 6.32 : si === 1 ? 6.48 : si === 2 ? 6.12 : 5.56;
    const fZCenter = si === 0 ? -0.55 : si === 1 ? -0.40 : si === 2 ? -0.58 : -0.80;
    addPiece(plazaRoot, 6.50 + (si === 3 ? 0.26 : 0), 0.24, fDepth, 0, sy, fZCenter, creamWeathercoatMat, 0.77 + si * 0.01, 0.83 + si * 0.01, 'x', pieces, edgeMat);
  });

  // Ground Double-Height Bronze Curtain Storefronts & East Corner Shopfront
  addPiece(plazaRoot, 1.66, 2.28, 0.08, -1.92, 0.32, 2.32, curtainGlassMat, 0.79, 0.85, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 1.66, 2.28, 0.08, 1.92, 0.32, 2.32, curtainGlassMat, 0.79, 0.85, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 1.54, 2.28, 0.08, 0, 0.32, 2.14, curtainGlassMat, 0.79, 0.85, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 1.06, 2.02, 0.11, 0, 0.32, 2.19, woodMat, 0.81, 0.87, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 0.08, 2.24, 1.68, 2.94, 0.32, 0.45, curtainGlassMat, 0.80, 0.86, 'z', pieces, edgeMat);

  // Upper 3 Floors Recessed Curtain Glazing & Charcoal Mullion Ribs
  floorLevels.forEach((fl, fi) => {
    const glassZ = fl.zOff + fl.stepDepth * 0.5 - 0.12;
    addPiece(plazaRoot, 5.52, 1.06, 0.07, 0, fl.baseY + 0.46, glassZ, curtainGlassMat, 0.80 + fi * 0.015, 0.86 + fi * 0.015, 'y', pieces, edgeMat);
    addPiece(plazaRoot, 0.07, 1.06, fl.stepDepth - 1.85, 2.90, fl.baseY + 0.46, fl.zOff - 0.25, curtainGlassMat, 0.81 + fi * 0.015, 0.87 + fi * 0.015, 'z', pieces, edgeMat);
    [-2.35, -1.52, 0.00, 1.52, 2.35].forEach((mx) => {
      addPiece(plazaRoot, 0.06, 1.50, 0.11, mx, fl.baseY, glassZ + 0.02, charcoalMetalMat, 0.82, 0.88, 'y', pieces);
    });
  });

  // Tall Cedar Brise-Soleil Solar Fin Arrays
  for (let li = 0; li < 7; li++) {
    addPiece(plazaRoot, 0.07, 5.04, 0.20, -3.04, 2.89, -0.45 + li * 0.35, woodMat, 0.83 + li * 0.007, 0.89, 'y', pieces);
  }
  for (let li = 0; li < 6; li++) {
    addPiece(plazaRoot, 0.20, 5.04, 0.07, 1.28 + li * 0.28, 2.89, 2.56, woodMat, 0.83 + li * 0.007, 0.89, 'y', pieces);
  }

  // Cantilevered Arrival Steel Canopy + Brass Fascia Trim + Recessed Soffit Lights
  addPiece(plazaRoot, 2.70, 0.18, 1.32, 0, 2.50, 3.00, charcoalMetalMat, 0.84, 0.90, 'z', pieces, edgeMat);
  addPiece(plazaRoot, 2.76, 0.04, 1.36, 0, 2.68, 3.00, brassMat, 0.85, 0.91, 'x', pieces);
  [-0.86, 0, 0.86].forEach((lx) => {
    addPiece(plazaRoot, 0.18, 0.04, 0.18, lx, 2.48, 3.06, lanternGlowMat, 0.90, 0.96, 'uniform', pieces);
  });

  // ── STAGE VI (0.87 – 1.00): GRANITE PODIUM STEPS, PYLON SIGNAGE, STREETLAMPS & SOFT-SCAPE ──
  addPiece(plazaRoot, 2.95, 0.24, 0.72, 0, 0.04, 3.02, sandstoneMat, 0.86, 0.92, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 3.45, 0.12, 0.80, 0, 0.04, 3.48, tileMat, 0.87, 0.93, 'y', pieces, edgeMat);
  const accessRamp = addPiece(plazaRoot, 2.32, 0.12, 0.48, -2.22, 0.14, 3.02, sandstoneMat, 0.88, 0.94, 'uniform', pieces, edgeMat);
  accessRamp.rotation.z = 0.11;

  // Freestanding Illuminated Commercial Signage Monument Pylon
  addPiece(plazaRoot, 0.52, 2.15, 0.26, -3.45, 0.06, 4.08, charcoalMetalMat, 0.89, 0.95, 'y', pieces, edgeMat);
  addPiece(plazaRoot, 0.36, 1.55, 0.29, -3.45, 0.42, 4.08, lanternGlowMat, 0.92, 0.98, 'uniform', pieces);
  addPiece(plazaRoot, 0.56, 0.06, 0.30, -3.45, 2.21, 4.08, brassMat, 0.91, 0.97, 'uniform', pieces);

  // Twin Architectural Boulevard Streetlamps
  [-3.85, 3.85].forEach((slx, si) => {
    addPiece(plazaRoot, 0.09, 2.45, 0.09, slx, 0.06, 4.35, charcoalMetalMat, 0.90 + si * 0.01, 0.96, 'y', pieces);
    addPiece(plazaRoot, 0.12, 0.08, 0.42, slx, 2.48, 4.18, charcoalMetalMat, 0.92, 0.98, 'z', pieces);
    addPiece(plazaRoot, 0.18, 0.06, 0.24, slx, 2.44, 4.05, lanternGlowMat, 0.94, 1.00, 'uniform', pieces);
  });

  // Front Planter Boxes + Conical Boulevard Cypresses
  [-2.85, 2.85].forEach((px) => {
    addPiece(plazaRoot, 2.05, 0.28, 0.78, px, 0.06, 3.92, sandstoneMat, 0.89, 0.95, 'x', pieces, edgeMat);
    addPiece(plazaRoot, 1.90, 0.30, 0.64, px, 0.08, 3.92, lawnMat, 0.90, 0.96, 'uniform', pieces);
  });
  [
    [-3.55, 3.92],
    [-2.18, 3.92],
    [2.18, 3.92],
    [3.55, 3.92],
    [-3.82, 0.55],
    [3.82, -1.95],
  ].forEach(([tx, tz], ti) => {
    addPiece(plazaRoot, 0.12, 0.52, 0.12, tx, 0.12, tz, woodMat, 0.91 + ti * 0.01, 0.97, 'y', pieces);
    const coneGeo = new THREE.ConeGeometry(0.35, 1.48, 12);
    const conePivot = new THREE.Group();
    conePivot.position.set(tx, 0.60, tz);
    const coneMesh = new THREE.Mesh(coneGeo, hedgeMat);
    coneMesh.position.set(0, 0.74, 0);
    coneMesh.castShadow = true;
    coneMesh.receiveShadow = true;
    conePivot.add(coneMesh);
    plazaRoot.add(conePivot);
    pieces.push({ pivot: conePivot, startAt: 0.92 + ti * 0.01, endAt: 0.99, axis: 'y', baseY: 0.60 });
  });

  // Illuminated Avenue Promenade Bollard Lights
  [-2.65, -1.35, 1.35, 2.65].forEach((bx) => {
    addPiece(plazaRoot, 0.08, 0.54, 0.08, bx, 0.06, 4.35, charcoalMetalMat, 0.92, 0.98, 'y', pieces);
    addPiece(plazaRoot, 0.11, 0.13, 0.11, bx, 0.60, 4.35, lanternGlowMat, 0.94, 1.00, 'uniform', pieces);
  });

  // Warm Interior Showroom + Exterior Facade Architectural Glow
  const atriumWarmLight = new THREE.PointLight(0xffdfb0, 0, 8.2, 1.5);
  atriumWarmLight.position.set(0, 1.95, 1.55);
  plazaRoot.add(atriumWarmLight);

  const retailLeftWarmLight = new THREE.PointLight(0xffd79e, 0, 6.0, 1.5);
  retailLeftWarmLight.position.set(-1.92, 1.50, 1.55);
  plazaRoot.add(retailLeftWarmLight);

  const facadeWarmLight = new THREE.PointLight(0xffd28f, 0, 10.5, 1.6);
  facadeWarmLight.position.set(2.0, 4.8, 3.8);
  plazaRoot.add(facadeWarmLight);

  return {
    root: plazaRoot,
    baseY,
    narratives: COMMERCIAL_NARRATIVE,
    beatForProgress: (p: number) =>
      p < 0.08 ? 0
      : p < 0.20 ? 1
      : p < 0.295 ? 2
      : p < 0.455 ? 3
      : p < 0.73 ? 4
      : p < 0.89 ? 5
      : 6,
    update: (p: number) => {
      const excavateT = Math.min(1, Math.max(0, (p - 0.03) / 0.10));
      const sealT = Math.min(1, Math.max(0, (p - 0.25) / 0.06));
      innerEarthMesh.position.y = -0.52 - excavateT * 0.90;
      innerEarthMesh.visible = excavateT < 0.96 && sealT < 0.1;

      const spoilScale = Math.max(0.01, excavateT * (1 - sealT));
      spoilMound.visible = spoilScale > 0.06;
      spoilMound.scale.set(1.85, spoilScale, 1.55);

      chunaGrid.visible = p < 0.30;
      applyBuildPiecesProgress(pieces, p);

      const lightIntensity = Math.min(1, Math.max(0, (p - 0.85) / 0.13));
      atriumWarmLight.intensity = lightIntensity * 2.6;
      retailLeftWarmLight.intensity = lightIntensity * 1.8;
      facadeWarmLight.intensity = lightIntensity * 2.1;
    },
    cameraPose: (p: number) => ({
      yaw: -0.54 + p * 0.32,
      radius: 20.6 + p * 3.4,
      camY: 8.6 + p * 3.6,
      lookY: -0.45 + p * 2.15,
    }),
  };
}
