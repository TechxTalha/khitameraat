import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Building2, Home } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createArchitecturalPalette,
  disposeSceneResources,
  useWebGLReady,
} from '../lib/architectural3d';
import {
  COMMERCIAL_NARRATIVE,
  buildCommercialPlaza,
} from '../lib/scenes/buildCommercialPlaza';
import {
  RESIDENTIAL_NARRATIVE,
  buildResidentialEstate,
} from '../lib/scenes/buildResidentialEstate';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

type BuildTypology = 'residential' | 'commercial';

export default function ArchitecturalBuildStage() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const typologyRef = useRef<BuildTypology>('residential');
  const beatResolversRef = useRef<Record<BuildTypology, (p: number) => number> | null>(null);
  const pointerTiltRef = useRef({ yaw: 0, pitch: 0 });
  const dragYawRef = useRef(0);
  const lastBeatIdxRef = useRef(0);
  const [typology, setTypology] = useState<BuildTypology>('residential');
  const [beatIdx, setBeatIdx] = useState(0);
  const webglReady = useWebGLReady();

  const handleSelectTypology = (next: BuildTypology) => {
    if (next === typologyRef.current) return;
    typologyRef.current = next;
    dragYawRef.current = 0;
    setTypology(next);
    const resolver = beatResolversRef.current?.[next];
    if (resolver) {
      const nextBeat = resolver(progressRef.current);
      lastBeatIdxRef.current = nextBeat;
      setBeatIdx(nextBeat);
    }
  };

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
    const baseVRad = THREE.MathUtils.degToRad(32);
    const computeResponsiveFov = (aspectRatio: number) => {
      const targetAspectFloor = 1.12;
      if (aspectRatio >= targetAspectFloor) return 32;
      const expandedRad =
        2 * Math.atan(Math.tan(baseVRad / 2) * (targetAspectFloor / Math.max(0.45, aspectRatio)));
      return Math.min(58, THREE.MathUtils.radToDeg(expandedRad));
    };

    const camera = new THREE.PerspectiveCamera(
      computeResponsiveFov(width / Math.max(1, height)),
      width / Math.max(1, height),
      0.1,
      180
    );

    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xc7bdac, 1.6);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4e0, 2.45);
    sun.position.set(14, 22, 13);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 56;
    sun.shadow.camera.left = -12;
    sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 12;
    sun.shadow.camera.bottom = -12;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight(0xeef5eb, 0.85);
    rimLight.position.set(-13, 10, -11);
    scene.add(rimLight);

    const { palette, disposables } = createArchitecturalPalette();
    const residential = buildResidentialEstate(palette);
    const commercial = buildCommercialPlaza(palette);

    scene.add(residential.root);
    scene.add(commercial.root);

    beatResolversRef.current = {
      residential: residential.beatForProgress,
      commercial: commercial.beatForProgress,
    };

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
          scrollHintRef.current.style.opacity = p < 0.08 ? '1' : '0';
        }

        const active = typologyRef.current === 'residential' ? residential : commercial;
        const nextBeat = active.beatForProgress(p);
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
      const nextAspect = nextW / nextH;
      camera.fov = computeResponsiveFov(nextAspect);
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let smoothProgress = prefersReducedMotion ? 1 : 0;
    let resPresence = typologyRef.current === 'residential' ? 1 : 0;
    let comPresence = typologyRef.current === 'commercial' ? 1 : 0;
    const initPose =
      (typologyRef.current === 'residential' ? residential : commercial).cameraPose(smoothProgress);
    const currentPose = { ...initPose };

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      smoothProgress += (progressRef.current - smoothProgress) * 0.13;

      const wantRes = typologyRef.current === 'residential' ? 1 : 0;
      const wantCom = 1 - wantRes;
      resPresence += (wantRes - resPresence) * 0.14;
      comPresence += (wantCom - comPresence) * 0.14;

      if (resPresence > 0.015) {
        residential.root.visible = true;
        residential.update(smoothProgress);
        const s = 0.9 + 0.1 * resPresence;
        residential.root.scale.setScalar(s);
        residential.root.position.y = residential.baseY - (1 - resPresence) * 0.75;
      } else {
        residential.root.visible = false;
      }

      if (comPresence > 0.015) {
        commercial.root.visible = true;
        commercial.update(smoothProgress);
        const s = 0.9 + 0.1 * comPresence;
        commercial.root.scale.setScalar(s);
        commercial.root.position.y = commercial.baseY - (1 - comPresence) * 0.75;
      } else {
        commercial.root.visible = false;
      }

      const activeModel = typologyRef.current === 'residential' ? residential : commercial;
      const targetPose = activeModel.cameraPose(smoothProgress);

      currentPose.yaw += (targetPose.yaw - currentPose.yaw) * 0.11;
      currentPose.radius += (targetPose.radius - currentPose.radius) * 0.11;
      currentPose.camY += (targetPose.camY - currentPose.camY) * 0.11;
      currentPose.lookY += (targetPose.lookY - currentPose.lookY) * 0.11;

      const yaw = currentPose.yaw + dragYawRef.current + pointerTiltRef.current.yaw;
      const camY = currentPose.camY + pointerTiltRef.current.pitch * 3;

      camera.position.set(
        Math.sin(yaw) * currentPose.radius,
        camY,
        Math.cos(yaw) * currentPose.radius
      );
      camera.lookAt(0, currentPose.lookY, 0);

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

      disposeSceneResources(scene, disposables);
      renderer.dispose();
      beatResolversRef.current = null;
    };
  }, [webglReady]);

  const activeNarratives =
    typology === 'residential' ? RESIDENTIAL_NARRATIVE : COMMERCIAL_NARRATIVE;
  const beat = activeNarratives[beatIdx] ?? activeNarratives[0];

  return (
    <section
      ref={trackRef}
      aria-label="Interactive residential and commercial architectural build showcase"
      className="relative min-h-[245vh] border-b border-sand-border bg-brand-50 lg:min-h-[380vh]"
    >
      <div className="sticky top-[4.25rem] h-[calc(100svh-4.25rem)] w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(239,235,224,0.72)_0%,rgba(250,248,243,1)_78%)]"
        />

        {webglReady ? (
          <div
            ref={mountRef}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            aria-label={
              typology === 'residential'
                ? 'Interactive 3D 1-Kanal Pakistani house construction'
                : 'Interactive 3D commercial multi-storey plaza construction'
            }
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <p className="font-display text-3xl italic text-brand-700">
              From Soil To Architectural Sanctuary
            </p>
          </div>
        )}

        {/* Subtle Top & Bottom Contrast Scrims Behind HUD Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-40 bg-gradient-to-b from-brand-50/92 via-brand-50/55 to-transparent sm:h-36"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-48 bg-gradient-to-t from-brand-50/94 via-brand-50/65 to-transparent sm:h-36"
        />

        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1480px] flex-col justify-between px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-9">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="max-w-xs sm:max-w-sm">
              <p className="text-[10.5px] font-semibold tracking-[0.24em] text-brand-700 uppercase sm:text-[11px] sm:tracking-[0.26em]">
                {beat.kicker}
              </p>
              <h2
                key={`${typology}-${beat.kicker}`}
                className="mt-1.5 font-display text-[2rem] leading-[0.98] font-semibold tracking-tight text-stone-900 transition-opacity duration-500 sm:mt-2 sm:text-5xl"
              >
                <span className="block">{beat.headline}</span>
                <span className="block italic font-medium text-brand-700">{beat.italicAccent}</span>
              </h2>
            </div>

            {/* Petite Far-Right Typology Switcher Pill — Seated Cleanly Above Stage */}
            <div
              role="group"
              aria-label="Switch architectural typology"
              className="pointer-events-auto inline-flex shrink-0 self-start rounded-full border border-sand-border bg-white/90 p-0.5 shadow-xs backdrop-blur-md sm:ml-auto"
            >
              <button
                type="button"
                aria-pressed={typology === 'residential'}
                onClick={() => handleSelectTypology('residential')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[9.5px] font-semibold tracking-[0.14em] uppercase transition sm:px-3 sm:text-[10px] ${typology === 'residential'
                    ? 'bg-brand-700 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100/80 hover:text-stone-900'
                  }`}
              >
                <Home className="h-3 w-3" aria-hidden="true" />
                <span>Residential</span>
              </button>
              <button
                type="button"
                aria-pressed={typology === 'commercial'}
                onClick={() => handleSelectTypology('commercial')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[9.5px] font-semibold tracking-[0.14em] uppercase transition sm:px-3 sm:text-[10px] ${typology === 'commercial'
                    ? 'bg-brand-700 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100/80 hover:text-stone-900'
                  }`}
              >
                <Building2 className="h-3 w-3" aria-hidden="true" />
                <span>Commercial</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 pr-14 sm:flex-row sm:items-end sm:gap-6 sm:pr-20 2xl:pr-0">
            <p
              key={`${typology}-${beat.caption}`}
              className="max-w-[280px] border-l border-brand-700/55 pl-3.5 text-xs leading-relaxed text-stone-800 transition-opacity duration-500 sm:pl-4 lg:max-w-[300px]"
            >
              {beat.caption}
            </p>

            <div className="flex flex-col items-start sm:items-end">
              <span className="text-[10px] font-semibold tracking-[0.24em] text-stone-600 uppercase">
                Craft Focus
              </span>
              <p
                key={`${typology}-${beat.materialTag}`}
                className="mt-1 font-display text-lg italic text-stone-900 transition-opacity duration-500 sm:text-2xl"
              >
                {beat.materialTag}
              </p>
              <div
                ref={scrollHintRef}
                className="mt-1.5 text-[10px] font-semibold tracking-[0.22em] text-brand-800 uppercase transition-opacity duration-500"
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
