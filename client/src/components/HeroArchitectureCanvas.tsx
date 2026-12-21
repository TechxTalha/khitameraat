import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type ViewMode = 'solid' | 'blueprint' | 'exploded';

interface LayerTarget {
  group: THREE.Group;
  baseY: number;
  explodedOffset: number;
  solidMeshes: THREE.Mesh[];
  edges: THREE.LineSegments[];
}

function StaticElevationFallback() {
  return (
    <div className="flex h-full min-h-[340px] w-full flex-col items-center justify-center rounded-2xl border border-brand-700/60 bg-gradient-to-br from-brand-900 via-brand-950 to-stone-950 p-8 text-center">
      <svg
        viewBox="0 0 320 220"
        className="h-48 w-full max-w-xs text-brand-300"
        fill="none"
        aria-hidden="true"
      >
        <rect x="34" y="164" width="252" height="14" stroke="currentColor" strokeWidth="1.5" />
        <rect x="58" y="114" width="150" height="50" stroke="currentColor" strokeWidth="1.5" />
        <rect x="90" y="68" width="166" height="46" stroke="currentColor" strokeWidth="1.5" />
        <rect x="132" y="34" width="96" height="34" stroke="currentColor" strokeWidth="1.5" />
        <line x1="24" y1="188" x2="296" y2="188" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="4 4" />
        <line x1="170" y1="114" x2="170" y2="164" stroke="currentColor" strokeOpacity="0.5" />
        <line x1="210" y1="68" x2="210" y2="114" stroke="currentColor" strokeOpacity="0.5" />
      </svg>
      <p className="mt-3 font-display text-xs font-semibold uppercase tracking-widest text-brand-300">
        Engineered Structural Elevation
      </p>
      <p className="mt-1 text-xs text-stone-300">
        Interactive architectural view adapted for reduced motion / low-power mode.
      </p>
    </div>
  );
}

function canUseInteractive3D(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function HeroArchitectureCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<ViewMode>('solid');
  const [mode, setMode] = useState<ViewMode>('solid');
  const [interactiveReady] = useState<boolean>(canUseInteractive3D);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (!interactiveReady) return;
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(7.8, 5.2, 8.6);
    camera.lookAt(0, 1.1, 0);

    // Architectural lighting
    const hemi = new THREE.HemisphereLight(0xdffcf0, 0x0b1b17, 1.15);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e5, 2.0);
    sun.position.set(8, 14, 9);
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x99f2c8, 1.0);
    rim.position.set(-7, 5, -6);
    scene.add(rim);

    // Architectural ground blueprint grid
    const grid = new THREE.GridHelper(11, 22, 0x99f2c8, 0x24493f);
    grid.position.y = -0.05;
    scene.add(grid);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0xe7e5e0,
      roughness: 0.72,
      metalness: 0.08,
      transparent: true,
      opacity: 1,
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
      color: 0x1d3b33,
      roughness: 0.55,
      metalness: 0.2,
      transparent: true,
      opacity: 1,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x7ddbb3,
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42,
    });
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x99f2c8,
      transparent: true,
      opacity: 0.7,
    });

    const geometries: THREE.BufferGeometry[] = [];
    const layers: LayerTarget[] = [];

    const addPart = (
      layer: LayerTarget,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      pos: [number, number, number],
      edgeOpacityScale = 1
    ) => {
      geometries.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      layer.group.add(mesh);
      layer.solidMeshes.push(mesh);

      const edgesGeo = new THREE.EdgesGeometry(geo);
      geometries.push(edgesGeo);
      const edgeMat = lineMat.clone();
      edgeMat.opacity = 0.65 * edgeOpacityScale;
      const lines = new THREE.LineSegments(edgesGeo, edgeMat);
      lines.position.copy(mesh.position);
      layer.group.add(lines);
      layer.edges.push(lines);
    };

    const makeLayer = (baseY: number, explodedOffset: number): LayerTarget => {
      const group = new THREE.Group();
      group.position.y = baseY;
      rootGroup.add(group);
      const layer: LayerTarget = { group, baseY, explodedOffset, solidMeshes: [], edges: [] };
      layers.push(layer);
      return layer;
    };

    // Layer 0: Foundation Plinth & Courtyard Deck
    const plinth = makeLayer(0, -0.35);
    addPart(plinth, new THREE.BoxGeometry(5.6, 0.3, 4.4), darkStoneMat, [0, 0.15, 0]);
    addPart(plinth, new THREE.BoxGeometry(2.2, 0.08, 1.4), glassMat, [1.3, 0.33, 1.2], 0.6);

    // Layer 1: Ground Floor Massing + Curtain Glass
    const groundFloor = makeLayer(0.3, 0.35);
    addPart(groundFloor, new THREE.BoxGeometry(3.2, 1.25, 2.8), concreteMat, [-0.8, 0.625, -0.3]);
    addPart(groundFloor, new THREE.BoxGeometry(2.1, 1.15, 2.2), glassMat, [1.35, 0.58, -0.2]);
    addPart(groundFloor, new THREE.BoxGeometry(0.18, 1.25, 0.18), darkStoneMat, [2.25, 0.625, 0.75]);
    addPart(groundFloor, new THREE.BoxGeometry(0.18, 1.25, 0.18), darkStoneMat, [2.25, 0.625, -1.1]);

    // Layer 2: Cantilevered First Floor Volume
    const upperFloor = makeLayer(1.58, 1.25);
    addPart(upperFloor, new THREE.BoxGeometry(4.6, 0.22, 3.3), darkStoneMat, [0.25, 0.11, 0.05]);
    addPart(upperFloor, new THREE.BoxGeometry(3.6, 1.15, 2.4), concreteMat, [0.5, 0.78, 0]);
    addPart(upperFloor, new THREE.BoxGeometry(1.7, 0.95, 0.12), glassMat, [0.6, 0.75, 1.22], 0.8);

    // Layer 3: Roof Pergola & Penthouse Crown
    const crown = makeLayer(2.96, 2.15);
    addPart(crown, new THREE.BoxGeometry(4.2, 0.16, 2.9), darkStoneMat, [0.35, 0.08, 0]);
    addPart(crown, new THREE.BoxGeometry(1.8, 0.65, 1.5), concreteMat, [-0.45, 0.48, -0.3]);
    for (let i = 0; i < 5; i++) {
      addPart(crown, new THREE.BoxGeometry(0.08, 0.08, 2.5), darkStoneMat, [0.85 + i * 0.34, 0.24, 0], 0.5);
    }

    // Pointer interaction + drag rotation
    let pointerX = 0;
    let pointerY = 0;
    let dragOffset = 0;
    let dragging = false;
    let dragStartX = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      dragStartX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      if (dragging) {
        dragOffset += (e.clientX - dragStartX) * 0.008;
        dragStartX = e.clientX;
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Resize handling
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 200);
      const h = Math.max(entry.contentRect.height, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Pause animation when scrolled off screen
    let visible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let frameId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      frameId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!visible) return;

      elapsed += dt;
      const activeMode = modeRef.current;

      const targetSolidOpacity = activeMode === 'blueprint' ? 0.14 : 1;
      const targetGlassOpacity = activeMode === 'blueprint' ? 0.18 : 0.44;
      concreteMat.opacity += (targetSolidOpacity - concreteMat.opacity) * 0.1;
      darkStoneMat.opacity += (targetSolidOpacity - darkStoneMat.opacity) * 0.1;
      glassMat.opacity += (targetGlassOpacity - glassMat.opacity) * 0.1;

      for (const layer of layers) {
        const targetY =
          activeMode === 'exploded' ? layer.baseY + layer.explodedOffset : layer.baseY;
        layer.group.position.y += (targetY - layer.group.position.y) * 0.1;

        for (const edge of layer.edges) {
          const mat = edge.material as THREE.LineBasicMaterial;
          const targetEdgeOpacity = activeMode === 'blueprint' ? 0.95 : 0.45;
          mat.opacity += (targetEdgeOpacity - mat.opacity) * 0.1;
        }
      }

      const targetRotY = elapsed * 0.18 + dragOffset + pointerX * 0.25;
      const targetRotX = -0.05 + pointerY * 0.08;
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.08;

      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      for (const geo of geometries) geo.dispose();
      for (const layer of layers) {
        for (const edge of layer.edges) {
          (edge.material as THREE.Material).dispose();
        }
      }
      concreteMat.dispose();
      darkStoneMat.dispose();
      glassMat.dispose();
      lineMat.dispose();
      grid.dispose();
      renderer.dispose();
    };
  }, [interactiveReady]);

  if (!interactiveReady) {
    return <StaticElevationFallback />;
  }

  return (
    <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-brand-700/60 bg-gradient-to-br from-brand-900/90 via-brand-950 to-stone-950 shadow-2xl sm:h-[430px]">
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D architectural building visualization"
      />

      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-950/75 px-3 py-1 backdrop-blur-sm">
        <span className="h-2 w-2 rounded-full bg-brand-300" />
        <span className="text-[11px] font-medium tracking-wider text-brand-100 uppercase">
          Drag to Orbit &bull; Live 3D Model
        </span>
      </div>

      <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-brand-700/70 bg-brand-950/85 p-1 backdrop-blur-sm">
          {(
            [
              { id: 'solid', label: 'Solid' },
              { id: 'blueprint', label: 'Blueprint' },
              { id: 'exploded', label: 'Exploded' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                mode === item.id
                  ? 'bg-brand-300 text-brand-950'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
