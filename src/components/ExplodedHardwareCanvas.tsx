import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  FinishMode,
  HARDWARE_LAYERS,
  HardwareLayerSpec,
} from '../data/explodedData';

interface ExplodedHardwareCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  manualOverrideProgress: number | null;
  focusedLayer: number | null;
  onSelectLayer: (index: number | null) => void;
  finishMode: FinishMode;
  reducedMotion: boolean;
}

function createSquircleShape(size: number, radius: number): THREE.Shape {
  const s = size / 2;
  const r = Math.min(radius, s * 0.9);
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);
  return shape;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function computeLayerExplosion(p: number, layerIndex: number): number {
  const openStart = 0.07 + layerIndex * 0.032;
  const openEnd = 0.34 + layerIndex * 0.042;
  const openVal = smoothstep(openStart, openEnd, p);

  const reverseIdx = 6 - layerIndex;
  const closeStart = 0.77 + reverseIdx * 0.014;
  const closeEnd = 0.87 + reverseIdx * 0.012;
  const closeVal = 1 - smoothstep(closeStart, closeEnd, p);

  return openVal * closeVal;
}

export const ExplodedHardwareCanvas: React.FC<ExplodedHardwareCanvasProps> = ({
  scrollProgressRef,
  manualOverrideProgress,
  focusedLayer,
  onSelectLayer,
  finishMode,
  reducedMotion,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const dragSurfaceRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const lineRefs = useRef<(SVGPolylineElement | null)[]>([]);
  const dotGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const mobileBadgeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const finishModeRef = useRef<FinishMode>(finishMode);
  finishModeRef.current = finishMode;

  const focusedLayerRef = useRef<number | null>(focusedLayer);
  focusedLayerRef.current = focusedLayer;

  const manualOverrideRef = useRef<number | null>(manualOverrideProgress);
  manualOverrideRef.current = manualOverrideProgress;

  const reducedMotionRef = useRef<boolean>(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const materialsRegistryRef = useRef<{
    shellGlass?: THREE.MeshPhysicalMaterial;
    primaryMetal?: THREE.MeshStandardMaterial;
    secondaryMetal?: THREE.MeshStandardMaterial;
    accentAnodized?: THREE.MeshStandardMaterial;
    copperMat?: THREE.MeshStandardMaterial;
    pcbMat?: THREE.MeshStandardMaterial;
    goldMat?: THREE.MeshStandardMaterial;
    glyphEmissive?: THREE.MeshStandardMaterial;
    darkBaffle?: THREE.MeshStandardMaterial;
  }>({});

  const applyFinishToMaterials = (mode: FinishMode) => {
    const m = materialsRegistryRef.current;
    if (
      !m.primaryMetal ||
      !m.shellGlass ||
      !m.accentAnodized ||
      !m.glyphEmissive ||
      !m.secondaryMetal ||
      !m.pcbMat ||
      !m.darkBaffle ||
      !m.copperMat
    ) {
      return;
    }

    if (mode === 'xray') {
      m.shellGlass.color.set('#38bdf8');
      m.shellGlass.opacity = 0.24;
      m.shellGlass.wireframe = true;

      m.primaryMetal.color.set('#38bdf8');
      m.primaryMetal.metalness = 0.3;
      m.primaryMetal.roughness = 0.35;
      m.primaryMetal.wireframe = true;

      m.secondaryMetal.color.set('#94a3b8');
      m.secondaryMetal.wireframe = true;

      m.accentAnodized.color.set('#fbbf24');
      m.accentAnodized.emissive.set('#fbbf24');
      m.accentAnodized.emissiveIntensity = 0.6;
      m.accentAnodized.wireframe = false;

      m.copperMat.color.set('#f59e0b');
      m.copperMat.wireframe = true;

      m.pcbMat.color.set('#0ea5e9');
      m.pcbMat.wireframe = true;

      m.darkBaffle.color.set('#1e293b');
      m.darkBaffle.wireframe = true;

      m.glyphEmissive.color.set('#ffffff');
      m.glyphEmissive.emissive.set('#38bdf8');
    } else if (mode === 'field') {
      m.shellGlass.color.set('#f4f1ea');
      m.shellGlass.opacity = 0.42;
      m.shellGlass.wireframe = false;

      m.primaryMetal.color.set('#d6d3cd');
      m.primaryMetal.metalness = 0.86;
      m.primaryMetal.roughness = 0.26;
      m.primaryMetal.wireframe = false;

      m.secondaryMetal.color.set('#b8b4ad');
      m.secondaryMetal.metalness = 0.88;
      m.secondaryMetal.roughness = 0.22;
      m.secondaryMetal.wireframe = false;

      m.accentAnodized.color.set('#ff5722');
      m.accentAnodized.emissive.set('#ff5722');
      m.accentAnodized.emissiveIntensity = 0.25;
      m.accentAnodized.wireframe = false;

      m.copperMat.color.set('#d97736');
      m.copperMat.wireframe = false;

      m.pcbMat.color.set('#1c1b18');
      m.pcbMat.wireframe = false;

      m.darkBaffle.color.set('#22201e');
      m.darkBaffle.wireframe = false;

      m.glyphEmissive.color.set('#fff7ed');
      m.glyphEmissive.emissive.set('#ff6d38');
    } else {
      m.shellGlass.color.set('#1f171d');
      m.shellGlass.opacity = 0.52;
      m.shellGlass.wireframe = false;

      m.primaryMetal.color.set('#261e23');
      m.primaryMetal.metalness = 0.88;
      m.primaryMetal.roughness = 0.24;
      m.primaryMetal.wireframe = false;

      m.secondaryMetal.color.set('#8c8288');
      m.secondaryMetal.metalness = 0.92;
      m.secondaryMetal.roughness = 0.2;
      m.secondaryMetal.wireframe = false;

      m.accentAnodized.color.set('#ff6b8b');
      m.accentAnodized.emissive.set('#ff6b8b');
      m.accentAnodized.emissiveIntensity = 0.28;
      m.accentAnodized.wireframe = false;

      m.copperMat.color.set('#e07a3c');
      m.copperMat.wireframe = false;

      m.pcbMat.color.set('#130f14');
      m.pcbMat.wireframe = false;

      m.darkBaffle.color.set('#161115');
      m.darkBaffle.wireframe = false;

      m.glyphEmissive.color.set('#fff5f7');
      m.glyphEmissive.emissive.set('#ff8da6');
    }
  };

  useEffect(() => {
    applyFinishToMaterials(finishMode);
  }, [finishMode]);

  useEffect(() => {
    const container = mountRef.current;
    const dragSurface = dragSurfaceRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(-1.8, 2.4, 6.2);

    // Studio Multi-Point Lighting
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#fff5ec', 2.45);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const roseRimLight = new THREE.PointLight('#ff6b8b', 5.5, 16, 1.6);
    roseRimLight.position.set(-4.2, 2.2, -3.5);
    scene.add(roseRimLight);

    const amberFillLight = new THREE.PointLight('#fbbf24', 3.6, 15, 1.6);
    amberFillLight.position.set(4.2, -2.5, 3.2);
    scene.add(amberFillLight);

    // Shared PBR Materials
    const shellGlass = new THREE.MeshPhysicalMaterial({
      color: '#1f171d',
      transparent: true,
      opacity: 0.52,
      roughness: 0.07,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.52,
      reflectivity: 0.95,
      depthWrite: false,
    });

    const primaryMetal = new THREE.MeshStandardMaterial({
      color: '#261e23',
      metalness: 0.88,
      roughness: 0.24,
    });

    const secondaryMetal = new THREE.MeshStandardMaterial({
      color: '#8c8288',
      metalness: 0.92,
      roughness: 0.2,
    });

    const accentAnodized = new THREE.MeshStandardMaterial({
      color: '#ff6b8b',
      metalness: 0.65,
      roughness: 0.28,
      emissive: '#ff6b8b',
      emissiveIntensity: 0.28,
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: '#e07a3c',
      metalness: 0.95,
      roughness: 0.16,
    });

    const pcbMat = new THREE.MeshStandardMaterial({
      color: '#130f14',
      metalness: 0.35,
      roughness: 0.55,
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.96,
      roughness: 0.14,
    });

    const darkBaffle = new THREE.MeshStandardMaterial({
      color: '#161115',
      metalness: 0.45,
      roughness: 0.62,
    });

    const glyphEmissive = new THREE.MeshStandardMaterial({
      color: '#fff5f7',
      emissive: '#ff8da6',
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.1,
    });

    materialsRegistryRef.current = {
      shellGlass,
      primaryMetal,
      secondaryMetal,
      accentAnodized,
      copperMat,
      pcbMat,
      goldMat,
      glyphEmissive,
      darkBaffle,
    };

    applyFinishToMaterials(finishModeRef.current);

    const masterRig = new THREE.Group();
    masterRig.rotation.z = 0.055;
    scene.add(masterRig);

    const layerGroups: THREE.Group[] = [];
    const disposables: { dispose: () => void }[] = [
      shellGlass,
      primaryMetal,
      secondaryMetal,
      accentAnodized,
      copperMat,
      pcbMat,
      goldMat,
      darkBaffle,
      glyphEmissive,
      envRT,
    ];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };

    const pinOffsets: [number, number][] = [
      [0.92, 0.92],
      [-0.92, 0.92],
      [0.92, -0.92],
      [-0.92, -0.92],
    ];

    // =========================================================================
    // LAYER 01: SMOKED OPTIC POLYCARBONATE CANOPY + TI BEZEL + TORX PINS
    // =========================================================================
    const layer01 = new THREE.Group();
    const outerFrameShape = createSquircleShape(2.46, 0.58);
    const innerWindowHole = createSquircleShape(2.18, 0.48);
    outerFrameShape.holes.push(innerWindowHole);

    const bezelGeo = trackGeo(
      new THREE.ExtrudeGeometry(outerFrameShape, {
        depth: 0.11,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.025,
        bevelSegments: 3,
        curveSegments: 24,
      })
    );
    bezelGeo.rotateX(Math.PI / 2);
    bezelGeo.center();
    layer01.add(new THREE.Mesh(bezelGeo, primaryMetal));

    const crystalShape = createSquircleShape(2.22, 0.5);
    const crystalGeo = trackGeo(
      new THREE.ExtrudeGeometry(crystalShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 3,
        curveSegments: 24,
      })
    );
    crystalGeo.rotateX(Math.PI / 2);
    crystalGeo.center();
    const crystalMesh = new THREE.Mesh(crystalGeo, shellGlass);
    crystalMesh.position.y = 0.015;
    layer01.add(crystalMesh);

    const lensRingGeo = trackGeo(new THREE.TorusGeometry(0.86, 0.014, 16, 64));
    lensRingGeo.rotateX(Math.PI / 2);
    const lensRingMesh = new THREE.Mesh(lensRingGeo, secondaryMetal);
    lensRingMesh.position.y = 0.065;
    layer01.add(lensRingMesh);

    const torxSubGroup = new THREE.Group();
    const pinGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.032, 0.18, 16));
    const pinHeadGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.03, 6));
    pinOffsets.forEach(([px, pz]) => {
      const pin = new THREE.Mesh(pinGeo, secondaryMetal);
      pin.position.set(px, 0.02, pz);
      const head = new THREE.Mesh(pinHeadGeo, goldMat);
      head.position.set(px, 0.11, pz);
      torxSubGroup.add(pin, head);
    });
    layer01.add(torxSubGroup);
    layerGroups.push(layer01);
    masterRig.add(layer01);

    // =========================================================================
    // LAYER 02: KNURLED CNC INERTIA ROTOR & HAPTIC CROWN
    // =========================================================================
    const layer02 = new THREE.Group();
    const rotorSpinGroup = new THREE.Group();

    const wheelOuterGeo = trackGeo(new THREE.CylinderGeometry(0.94, 0.94, 0.11, 64));
    rotorSpinGroup.add(new THREE.Mesh(wheelOuterGeo, secondaryMetal));

    const innerDishGeo = trackGeo(new THREE.CylinderGeometry(0.74, 0.72, 0.125, 48));
    const innerDishMesh = new THREE.Mesh(innerDishGeo, primaryMetal);
    innerDishMesh.position.y = 0.006;
    rotorSpinGroup.add(innerDishMesh);

    const hubCapGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.15, 32));
    rotorSpinGroup.add(new THREE.Mesh(hubCapGeo, secondaryMetal));

    const hubRingGeo = trackGeo(new THREE.TorusGeometry(0.23, 0.015, 12, 36));
    hubRingGeo.rotateX(Math.PI / 2);
    const hubRing = new THREE.Mesh(hubRingGeo, goldMat);
    hubRing.position.y = 0.075;
    rotorSpinGroup.add(hubRing);

    const dimpleGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.09, 0.14, 24));
    const dimpleMesh = new THREE.Mesh(dimpleGeo, accentAnodized);
    dimpleMesh.position.set(0.5, 0.012, 0);
    rotorSpinGroup.add(dimpleMesh);

    const knurlCount = 48;
    const knurlToothGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.115, 0.045));
    const knurlInstanced = new THREE.InstancedMesh(
      knurlToothGeo,
      secondaryMetal,
      knurlCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < knurlCount; i++) {
      const angle = (i / knurlCount) * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * 0.945, 0, Math.sin(angle) * 0.945);
      dummy.rotation.set(0, -angle, 0);
      dummy.updateMatrix();
      knurlInstanced.setMatrixAt(i, dummy.matrix);
    }
    rotorSpinGroup.add(knurlInstanced);

    layer02.add(rotorSpinGroup);
    layerGroups.push(layer02);
    masterRig.add(layer02);

    // =========================================================================
    // LAYER 03: QUAD-ZONE LUMINOUS GLYPH WAVEGUIDE MATRIX
    // =========================================================================
    const layer03 = new THREE.Group();
    const baffleShape = createSquircleShape(2.16, 0.44);
    const baffleHole = new THREE.Path();
    baffleHole.absarc(0, 0, 0.72, 0, Math.PI * 2, true);
    baffleShape.holes.push(baffleHole);

    const baffleGeo = trackGeo(
      new THREE.ExtrudeGeometry(baffleShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
        curveSegments: 24,
      })
    );
    baffleGeo.rotateX(Math.PI / 2);
    baffleGeo.center();
    layer03.add(new THREE.Mesh(baffleGeo, darkBaffle));

    const arcGeo = trackGeo(new THREE.TorusGeometry(0.88, 0.032, 16, 36, Math.PI * 0.34));
    arcGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const arcMesh = new THREE.Mesh(arcGeo, glyphEmissive);
      arcMesh.rotation.y = (i * Math.PI) / 2 + 0.26;
      arcMesh.position.y = 0.032;
      layer03.add(arcMesh);
    }

    const statusPillGeo = trackGeo(new THREE.CapsuleGeometry(0.036, 0.16, 8, 16));
    statusPillGeo.rotateZ(Math.PI / 2);
    statusPillGeo.rotateY(Math.PI / 4);
    const statusPill = new THREE.Mesh(statusPillGeo, accentAnodized);
    statusPill.position.set(0.82, 0.038, -0.82);
    layer03.add(statusPill);

    layerGroups.push(layer03);
    masterRig.add(layer03);

    // =========================================================================
    // LAYER 04: 40MM BERYLLIUM ACOUSTIC DOME & PERFORATED DAMPER
    // =========================================================================
    const layer04 = new THREE.Group();
    const basketGeo = trackGeo(new THREE.TorusGeometry(0.92, 0.055, 18, 64));
    basketGeo.rotateX(Math.PI / 2);
    layer04.add(new THREE.Mesh(basketGeo, primaryMetal));

    const surroundGeo = trackGeo(new THREE.TorusGeometry(0.74, 0.075, 20, 64));
    surroundGeo.rotateX(Math.PI / 2);
    const surroundMesh = new THREE.Mesh(surroundGeo, darkBaffle);
    surroundMesh.position.y = 0.02;
    layer04.add(surroundMesh);

    const domeGeo = trackGeo(
      new THREE.SphereGeometry(0.76, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.34)
    );
    const domeMesh = new THREE.Mesh(domeGeo, secondaryMetal);
    domeMesh.position.y = -0.34;
    layer04.add(domeMesh);

    const ribGeo = trackGeo(new THREE.BoxGeometry(1.78, 0.022, 0.036));
    for (let i = 0; i < 4; i++) {
      const rib = new THREE.Mesh(ribGeo, secondaryMetal);
      rib.rotation.y = (i * Math.PI) / 4;
      rib.position.y = -0.03;
      layer04.add(rib);
    }

    layerGroups.push(layer04);
    masterRig.add(layer04);

    // =========================================================================
    // LAYER 05: HELICAL COPPER VOICE COIL & N52 NEODYMIUM MOTOR
    // =========================================================================
    const layer05 = new THREE.Group();
    const coilCoreGeo = trackGeo(
      new THREE.CylinderGeometry(0.56, 0.56, 0.22, 48, 1, true)
    );
    const coilCore = new THREE.Mesh(coilCoreGeo, copperMat);
    coilCore.position.y = 0.08;
    layer05.add(coilCore);

    const wrapGeo = trackGeo(new THREE.TorusGeometry(0.565, 0.016, 12, 56));
    wrapGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const wrap = new THREE.Mesh(wrapGeo, copperMat);
      wrap.position.y = i * 0.032;
      layer05.add(wrap);
    }

    const magnetOuterGeo = trackGeo(new THREE.CylinderGeometry(0.78, 0.74, 0.14, 48));
    const magnetOuter = new THREE.Mesh(magnetOuterGeo, secondaryMetal);
    magnetOuter.position.y = -0.09;
    layer05.add(magnetOuter);

    const magnetFluxRingGeo = trackGeo(new THREE.TorusGeometry(0.76, 0.02, 12, 48));
    magnetFluxRingGeo.rotateX(Math.PI / 2);
    const magnetFluxRing = new THREE.Mesh(magnetFluxRingGeo, accentAnodized);
    magnetFluxRing.position.y = -0.02;
    layer05.add(magnetFluxRing);

    layerGroups.push(layer05);
    masterRig.add(layer05);

    // =========================================================================
    // LAYER 06: SPATIAL DSP LOGIC PCB & GOLD MEMS ARRAY
    // =========================================================================
    const layer06 = new THREE.Group();
    const pcbShape = createSquircleShape(2.14, 0.42);
    const pcbGeo = trackGeo(
      new THREE.ExtrudeGeometry(pcbShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
        curveSegments: 20,
      })
    );
    pcbGeo.rotateX(Math.PI / 2);
    pcbGeo.center();
    layer06.add(new THREE.Mesh(pcbGeo, pcbMat));

    const siliconPackageGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.055, 0.58));
    const siliconPackage = new THREE.Mesh(siliconPackageGeo, darkBaffle);
    siliconPackage.position.y = 0.04;
    layer06.add(siliconPackage);

    const siliconGoldCapGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.062, 0.42));
    const siliconGoldCap = new THREE.Mesh(siliconGoldCapGeo, goldMat);
    siliconGoldCap.position.y = 0.042;
    layer06.add(siliconGoldCap);

    const trace1Geo = trackGeo(new THREE.TorusGeometry(0.68, 0.007, 8, 48));
    trace1Geo.rotateX(Math.PI / 2);
    const trace1 = new THREE.Mesh(trace1Geo, goldMat);
    trace1.position.y = 0.032;
    layer06.add(trace1);

    const trace2Geo = trackGeo(new THREE.TorusGeometry(0.86, 0.006, 8, 56));
    trace2Geo.rotateX(Math.PI / 2);
    const trace2 = new THREE.Mesh(trace2Geo, copperMat);
    trace2.position.y = 0.032;
    layer06.add(trace2);

    const smdCount = 16;
    const smdGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.048, 0.055));
    const smdInstanced = new THREE.InstancedMesh(smdGeo, goldMat, smdCount);
    for (let i = 0; i < smdCount; i++) {
      const angle = (i / smdCount) * Math.PI * 2;
      const rad = i % 2 === 0 ? 0.77 : 0.92;
      dummy.position.set(Math.cos(angle) * rad, 0.042, Math.sin(angle) * rad);
      dummy.rotation.set(0, -angle, 0);
      dummy.updateMatrix();
      smdInstanced.setMatrixAt(i, dummy.matrix);
    }
    layer06.add(smdInstanced);

    layerGroups.push(layer06);
    masterRig.add(layer06);

    // =========================================================================
    // LAYER 07: UNIBODY GRADE-5 TITANIUM CHASSIS & ANODIZED GASKET
    // =========================================================================
    const layer07 = new THREE.Group();
    const baseShape = createSquircleShape(2.46, 0.58);
    const baseGeo = trackGeo(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 3,
        curveSegments: 24,
      })
    );
    baseGeo.rotateX(Math.PI / 2);
    baseGeo.center();
    const baseMesh = new THREE.Mesh(baseGeo, primaryMetal);
    baseMesh.position.y = -0.04;
    layer07.add(baseMesh);

    const wallShape = createSquircleShape(2.42, 0.56);
    const wallHole = createSquircleShape(2.14, 0.44);
    wallShape.holes.push(wallHole);
    const wallGeo = trackGeo(
      new THREE.ExtrudeGeometry(wallShape, {
        depth: 0.15,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
        curveSegments: 24,
      })
    );
    wallGeo.rotateX(Math.PI / 2);
    wallGeo.center();
    const wallMesh = new THREE.Mesh(wallGeo, primaryMetal);
    wallMesh.position.y = 0.08;
    layer07.add(wallMesh);

    const gasketShape = createSquircleShape(2.26, 0.5);
    const gasketHole = createSquircleShape(2.2, 0.48);
    gasketShape.holes.push(gasketHole);
    const gasketGeo = trackGeo(
      new THREE.ExtrudeGeometry(gasketShape, {
        depth: 0.025,
        bevelEnabled: false,
        curveSegments: 24,
      })
    );
    gasketGeo.rotateX(Math.PI / 2);
    gasketGeo.center();
    const gasketMesh = new THREE.Mesh(gasketGeo, accentAnodized);
    gasketMesh.position.y = 0.165;
    layer07.add(gasketMesh);

    const standoffGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.075, 0.18, 16));
    pinOffsets.forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(standoffGeo, goldMat);
      pillar.position.set(px, 0.08, pz);
      layer07.add(pillar);
    });

    const finGeo = trackGeo(new THREE.BoxGeometry(1.72, 0.04, 0.045));
    for (let i = -3; i <= 3; i++) {
      const fin = new THREE.Mesh(finGeo, secondaryMetal);
      fin.position.set(0, -0.14, i * 0.22);
      layer07.add(fin);
    }

    layerGroups.push(layer07);
    masterRig.add(layer07);

    // =========================================================================
    // CAD DATUM LINES: CENTRAL AXIS + 4 CORNER FASTENER ALIGNMENT THREADS
    // =========================================================================
    const datumMat = new THREE.LineBasicMaterial({
      color: '#ff6b8b',
      transparent: true,
      opacity: 0,
    });
    disposables.push(datumMat);

    const cornerThreadMat = new THREE.LineBasicMaterial({
      color: '#fbbf24',
      transparent: true,
      opacity: 0,
    });
    disposables.push(cornerThreadMat);

    const axisLineGeo = trackGeo(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, -2.75, 0),
        new THREE.Vector3(0, 2.85, 0),
      ])
    );
    masterRig.add(new THREE.Line(axisLineGeo, datumMat));

    // 4 Corner alignment lines dynamically updated between Layer 01 pins and Layer 07 standoffs
    const cornerLinePositions = new Float32Array(4 * 2 * 3);
    const cornerLinesGeo = trackGeo(new THREE.BufferGeometry());
    cornerLinesGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(cornerLinePositions, 3)
    );
    const cornerLines = new THREE.LineSegments(cornerLinesGeo, cornerThreadMat);
    masterRig.add(cornerLines);

    // 72-Tick Orbital Studio Degree Compass Ring
    const compassVerts: number[] = [];
    const tickTotal = 72;
    const compassR = 1.92;
    for (let i = 0; i < tickTotal; i++) {
      const a = (i / tickTotal) * Math.PI * 2;
      const inner = compassR;
      const outer = i % 6 === 0 ? compassR + 0.14 : compassR + 0.06;
      compassVerts.push(
        Math.cos(a) * inner,
        0,
        Math.sin(a) * inner,
        Math.cos(a) * outer,
        0,
        Math.sin(a) * outer
      );
    }
    const compassGeo = trackGeo(new THREE.BufferGeometry());
    compassGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(compassVerts, 3)
    );
    const compassMat = new THREE.LineBasicMaterial({
      color: '#f5f2ef',
      transparent: true,
      opacity: 0.14,
    });
    disposables.push(compassMat);
    const compassRing = new THREE.LineSegments(compassGeo, compassMat);
    masterRig.add(compassRing);

    // Magnetic Snap-Lock Luminous Shockwave Ring
    const lockWaveGeo = trackGeo(new THREE.RingGeometry(1.3, 1.39, 64));
    lockWaveGeo.rotateX(-Math.PI / 2);
    const lockWaveMat = new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(lockWaveMat);
    const lockWaveMesh = new THREE.Mesh(lockWaveGeo, lockWaveMat);
    masterRig.add(lockWaveMesh);

    // =========================================================================
    // SPARK / TELEMETRY EMBER PARTICLE CONSTELLATION
    // =========================================================================
    const particleCount = window.innerWidth < 768 ? 75 : 150;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSeeds = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = 1.65 + Math.random() * 2.2;
      const ySpread = (Math.random() - 0.5) * 4.8;
      particlePositions[i * 3] = Math.cos(theta) * radius;
      particlePositions[i * 3 + 1] = ySpread;
      particlePositions[i * 3 + 2] = Math.sin(theta) * radius;

      particleSeeds[i * 3] = theta;
      particleSeeds[i * 3 + 1] = radius;
      particleSeeds[i * 3 + 2] = ySpread;
    }
    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const particleMat = new THREE.PointsMaterial({
      color: '#ff8da6',
      size: 0.036,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(particleMat);
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // =========================================================================
    // POINTER PARALLAX + HORIZONTAL DRAG-TO-ORBIT
    // =========================================================================
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    let isDragging = false;
    let lastDragX = 0;
    let userOrbitTarget = 0;
    let userOrbitSmooth = 0;

    const onWindowPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (isDragging) {
        const dx = e.clientX - lastDragX;
        lastDragX = e.clientX;
        userOrbitTarget -= dx * 0.0075;
      }
    };

    const onDragDown = (e: PointerEvent) => {
      isDragging = true;
      lastDragX = e.clientX;
    };

    const onDragUp = () => {
      isDragging = false;
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onDragUp, { passive: true });
    window.addEventListener('pointercancel', onDragUp, { passive: true });
    if (dragSurface) {
      dragSurface.addEventListener('pointerdown', onDragDown);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // =========================================================================
    // ANIMATION & 3D-TO-2D CALLOUT PROJECTION LOOP
    // =========================================================================
    let smoothedProgress = scrollProgressRef.current;
    let prevProgress = smoothedProgress;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const targetP =
        manualOverrideRef.current !== null
          ? manualOverrideRef.current
          : scrollProgressRef.current;

      const lerpFactor = reducedMotionRef.current ? 0.35 : 0.1;
      smoothedProgress += (targetP - smoothedProgress) * lerpFactor;
      const scrollVelocity = smoothedProgress - prevProgress;
      prevProgress = smoothedProgress;

      const p = Math.max(0, Math.min(1, smoothedProgress));

      smoothPointerX += (pointerX - smoothPointerX) * 0.06;
      smoothPointerY += (pointerY - smoothPointerY) * 0.06;
      userOrbitSmooth += (userOrbitTarget - userOrbitSmooth) * 0.1;

      const w = container.clientWidth;
      const h = container.clientHeight;
      const isMobile = w < 768;
      const isTablet = w >= 768 && w < 1100;

      const baseScale = isMobile ? 0.68 : isTablet ? 0.82 : 0.96;
      masterRig.scale.setScalar(baseScale);

      const floatAmp = reducedMotionRef.current ? 0 : 0.04;
      masterRig.position.y =
        Math.sin(elapsed * 1.5) * floatAmp * (1 - smoothstep(0.1, 0.3, p)) +
        (isMobile ? 0.16 : 0.02);

      let avgExplosion = 0;
      const focused = focusedLayerRef.current;

      HARDWARE_LAYERS.forEach((spec, idx) => {
        const grp = layerGroups[idx];
        const exp = computeLayerExplosion(p, idx);
        avgExplosion += exp;

        grp.position.y = THREE.MathUtils.lerp(spec.closedY, spec.explodedY, exp);

        const targetXOffset =
          focused === idx ? (spec.side === 'right' ? 0.16 : -0.16) : 0;
        grp.position.x += (targetXOffset - grp.position.x) * 0.12;

        if (idx === 0) {
          torxSubGroup.position.y = exp * 0.28;
        }
      });
      avgExplosion /= HARDWARE_LAYERS.length;

      // Update 4 Corner Fastener Alignment Hairlines dynamically
      const topPinY = layer01.position.y + torxSubGroup.position.y;
      const botStandoffY = layer07.position.y + 0.14;
      const cAttr = cornerLinesGeo.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      pinOffsets.forEach(([px, pz], idx) => {
        cAttr.setXYZ(idx * 2, px, topPinY, pz);
        cAttr.setXYZ(idx * 2 + 1, px, botStandoffY, pz);
      });
      cAttr.needsUpdate = true;
      cornerThreadMat.opacity = avgExplosion * 0.28;
      datumMat.opacity = avgExplosion * 0.44;

      // Studio Orbital Degree Compass Ring counter-rotation
      compassRing.rotation.y = -p * Math.PI * 1.2 - elapsed * 0.04;
      compassRing.scale.setScalar(1 + avgExplosion * 0.12);
      compassMat.opacity = 0.09 + avgExplosion * 0.16;

      // Spin Layer 02 CNC Inertia Rotor
      rotorSpinGroup.rotation.y +=
        scrollVelocity * 14 + (reducedMotionRef.current ? 0 : 0.0035);

      // Pulse Layer 03 Glyph Matrix
      glyphEmissive.emissiveIntensity =
        1.35 + Math.sin(elapsed * 2.8) * 0.35 + avgExplosion * 0.85;

      // Magnetic Snap-Lock Shockwave Ring
      if (p > 0.85 && p < 0.985) {
        const lockT = (p - 0.85) / 0.135;
        lockWaveMesh.scale.setScalar(0.85 + lockT * 1.45);
        lockWaveMat.opacity = Math.sin(lockT * Math.PI) * 0.65;
      } else {
        lockWaveMat.opacity = 0;
      }

      // Particle Constellation
      const posAttr = particleGeo.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const seedTheta = particleSeeds[i * 3];
        const seedRad = particleSeeds[i * 3 + 1];
        const seedY = particleSeeds[i * 3 + 2];
        const angle =
          seedTheta +
          (reducedMotionRef.current ? 0 : elapsed * 0.08) +
          p * Math.PI * 0.9;
        const radialBoost = 1 + avgExplosion * 0.28;
        posAttr.setXYZ(
          i,
          Math.cos(angle) * seedRad * radialBoost,
          seedY * (0.55 + avgExplosion * 0.65),
          Math.sin(angle) * seedRad * radialBoost
        );
      }
      posAttr.needsUpdate = true;
      particleMat.opacity = 0.22 + avgExplosion * 0.38;

      // Camera Orbital Spline + User Drag Offset
      const startAzimuth = -0.38;
      const orbitAzimuth =
        startAzimuth +
        p * Math.PI * 2.0 +
        userOrbitSmooth +
        smoothPointerX * (reducedMotionRef.current ? 0.04 : 0.16);

      const midProfileDip = Math.sin(p * Math.PI);
      const elevation =
        0.54 -
        midProfileDip * 0.34 -
        smoothPointerY * (reducedMotionRef.current ? 0.03 : 0.11);

      const baseDist = isMobile ? 7.9 : isTablet ? 7.2 : 6.4;
      const radius = baseDist + avgExplosion * (isMobile ? 2.1 : 1.55);

      camera.position.x = Math.sin(orbitAzimuth) * Math.cos(elevation) * radius;
      camera.position.y = Math.sin(elevation) * radius;
      camera.position.z = Math.cos(orbitAzimuth) * Math.cos(elevation) * radius;
      camera.lookAt(0, isMobile ? 0.08 : 0, 0);

      renderer.render(scene, camera);

      // =======================================================================
      // SYNCHRONIZED 3D-TO-2D CALLOUT PROJECTION
      // =======================================================================
      camera.updateMatrixWorld();

      // ===================================================================
      // COLLISION-FREE CALLOUT LAYOUT PRE-PASS
      // Labels live inside reserved side bands that can never intersect the
      // editorial headline plate, the frosted header bar, or each other.
      // Anything that does not fit is gracefully faded out instead of stacked.
      // ===================================================================
      const cardH = 74;
      const cardGap = 12;
      const safeBottom = h - (isTablet ? 122 : 142);
      const topLimitLeft = Math.max(150, Math.min(safeBottom - cardH, h * 0.415));
      const topLimitRight = Math.max(150, Math.min(safeBottom - cardH, h * 0.255));

      const alphaMap: Record<number, number> = {};
      const slotMap: Record<number, number> = {};
      const mobileYMap: Record<number, number> = {};
      const sideItems: Record<'left' | 'right', { idx: number; sy: number }[]> = {
        left: [],
        right: [],
      };

      HARDWARE_LAYERS.forEach((spec: HardwareLayerSpec, idx: number) => {
        const grp = layerGroups[idx];
        grp.updateWorldMatrix(true, false);
        projVec.set(
          spec.anchorLocalOffset[0],
          spec.anchorLocalOffset[1],
          spec.anchorLocalOffset[2]
        );
        grp.localToWorld(projVec);
        projVec.project(camera);
        const syTmp = (-projVec.y * 0.5 + 0.5) * h;

        const [winStart, winEnd] = spec.revealWindow;
        let alpha =
          smoothstep(winStart - 0.03, winStart + 0.04, p) *
          (1 - smoothstep(winEnd - 0.03, winEnd + 0.04, p));
        if (focused !== null) {
          alpha = focused === idx ? Math.max(alpha, 0.98) : alpha * 0.22;
        }
        alphaMap[idx] = alpha;
        mobileYMap[idx] = syTmp;
        if (alpha > 0.02) sideItems[spec.side].push({ idx, sy: syTmp });
      });

      // Mobile: single-column de-overlap so numbered pins never stack on
      // top of one another (same rule as the desktop callout bands).
      Object.keys(alphaMap)
        .map(Number)
        .filter((i) => (alphaMap[i] ?? 0) > 0.02)
        .sort((a, b) => (mobileYMap[a] ?? 0) - (mobileYMap[b] ?? 0))
        .reduce((prevY, i) => {
          const y = Math.max(mobileYMap[i] ?? 0, prevY + 34);
          mobileYMap[i] = y;
          return y;
        }, -Infinity);

      (['left', 'right'] as const).forEach((side) => {
        const items = sideItems[side].sort((a, b) => a.sy - b.sy);
        const topLimit = side === 'left' ? topLimitLeft : topLimitRight;
        const maxCount = Math.max(
          1,
          Math.floor((safeBottom - topLimit + cardGap) / (cardH + cardGap))
        );
        items.slice(maxCount).forEach((it) => {
          alphaMap[it.idx] = 0;
        });
        items.slice(0, maxCount).forEach((it, i) => {
          slotMap[it.idx] = topLimit + i * (cardH + cardGap);
        });
      });

      HARDWARE_LAYERS.forEach((spec: HardwareLayerSpec, idx: number) => {
        const grp = layerGroups[idx];
        grp.updateWorldMatrix(true, false);

        projVec.set(
          spec.anchorLocalOffset[0],
          spec.anchorLocalOffset[1],
          spec.anchorLocalOffset[2]
        );
        grp.localToWorld(projVec);
        projVec.project(camera);

        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;

        let alpha = alphaMap[idx] ?? 0;

        const dotGrp = dotGroupRefs.current[idx];
        const poly = lineRefs.current[idx];
        const card = cardRefs.current[idx];
        const mobileBadge = mobileBadgeRefs.current[idx];

        if (isMobile) {
          if (poly) poly.style.opacity = '0';
          if (card) card.style.opacity = '0';
          if (dotGrp) dotGrp.style.opacity = '0';
          if (mobileBadge) {
            // Keep pins clear of the frosted headline plate above and the
            // telemetry strip below so no label ever collides with copy.
            const clampedX = Math.max(28, Math.min(w - 28, sx));
            const clampedY = Math.max(
              h * 0.34,
              Math.min(h - 172, mobileYMap[idx] ?? sy)
            );
            mobileBadge.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -50%)`;
            mobileBadge.style.opacity = `${alpha > 0.15 ? alpha : 0}`;
            mobileBadge.style.pointerEvents = alpha > 0.35 ? 'auto' : 'none';
          }
        } else {
          if (mobileBadge) {
            mobileBadge.style.opacity = '0';
            mobileBadge.style.pointerEvents = 'none';
          }

          const isRight = spec.side === 'right';
          const slotY = slotMap[idx] ?? 0;

          const cardMargin = isTablet ? 24 : Math.max(40, w * 0.045);
          const cardWidth = isTablet ? 205 : 248;
          const cardAnchorX = isRight
            ? w - cardMargin - cardWidth
            : cardMargin + cardWidth;

          const elbowX = isRight
            ? cardAnchorX - (isTablet ? 18 : 34)
            : cardAnchorX + (isTablet ? 18 : 34);

          if (poly) {
            poly.setAttribute(
              'points',
              `${sx.toFixed(1)},${sy.toFixed(1)} ${elbowX.toFixed(1)},${slotY.toFixed(1)} ${cardAnchorX.toFixed(1)},${slotY.toFixed(1)}`
            );
            poly.style.opacity = `${(alpha * 0.85).toFixed(3)}`;
          }

          if (dotGrp) {
            dotGrp.setAttribute(
              'transform',
              `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`
            );
            dotGrp.style.opacity = `${alpha.toFixed(3)}`;
          }

          if (card) {
            const cardLeft = isRight ? cardAnchorX + 8 : cardMargin;
            card.style.transform = `translate3d(${cardLeft.toFixed(1)}px, ${slotY.toFixed(1)}px, 0)`;
            card.style.width = `${cardWidth}px`;
            card.style.opacity = `${alpha.toFixed(3)}`;
            card.style.pointerEvents = alpha > 0.45 ? 'auto' : 'none';
          }
        }
      });
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onDragUp);
      window.removeEventListener('pointercancel', onDragUp);
      window.removeEventListener('resize', onResize);
      if (dragSurface) {
        dragSurface.removeEventListener('pointerdown', onDragDown);
      }
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div className="relative w-full h-full">
      {/* Z-1: Three.js WebGL Hardware Stage */}
      <div
        ref={mountRef}
        className="absolute inset-0 z-[1] pointer-events-none"
      />

      {/* Z-2: Non-blocking Horizontal Drag-to-Orbit Surface (preserves vertical page scroll) */}
      <div
        ref={dragSurfaceRef}
        style={{ touchAction: 'pan-y' }}
        className="absolute inset-0 z-[2] cursor-grab active:cursor-grabbing"
        aria-hidden="true"
      />

      {/* Z-10: Precision Projected SVG Callout Leader Lines */}
      <svg
        ref={svgRef}
        className="absolute inset-0 w-full h-full z-10 pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="calloutLineLeft" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FF6B8B" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#FBBF24" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F5F2EF" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="calloutLineRight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF6B8B" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#FBBF24" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F5F2EF" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {HARDWARE_LAYERS.map((layer, idx) => (
          <g key={layer.id}>
            <polyline
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              fill="none"
              stroke={
                layer.side === 'left'
                  ? 'url(#calloutLineLeft)'
                  : 'url(#calloutLineRight)'
              }
              strokeWidth={focusedLayer === idx ? '1.75' : '1.15'}
              strokeDasharray={focusedLayer === idx ? 'none' : '3 2'}
              style={{ opacity: 0, transition: 'stroke-width 0.2s ease' }}
            />
            <g
              ref={(el) => {
                dotGroupRefs.current[idx] = el;
              }}
              style={{ opacity: 0 }}
            >
              <circle
                r="7"
                fill="none"
                stroke={layer.accentColor}
                strokeWidth="1"
                strokeOpacity="0.55"
              />
              <circle r="2.8" fill={layer.accentColor} />
            </g>
          </g>
        ))}
      </svg>

      {/* Z-10: Desktop & Tablet Projected Callout Telemetry Cards */}
      <div className="hidden md:block absolute inset-0 z-10 pointer-events-none">
        {HARDWARE_LAYERS.map((layer, idx) => {
          const isFocused = focusedLayer === idx;
          const isRight = layer.side === 'right';
          return (
            <div
              key={layer.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onMouseEnter={() => onSelectLayer(idx)}
              onMouseLeave={() => onSelectLayer(null)}
              onClick={() => onSelectLayer(isFocused ? null : idx)}
              style={{ opacity: 0 }}
              className={`absolute top-0 left-0 h-[74px] overflow-hidden cursor-pointer rounded-lg border backdrop-blur-xl px-3 py-2 transition-colors duration-200 ${
                isFocused
                  ? 'bg-[#22181D]/92 border-[#FF6B8B]/70 shadow-[0_0_28px_rgba(255,107,139,0.22)]'
                  : 'bg-[#100B0E]/85 border-white/10 hover:border-white/25'
              } ${isRight ? 'text-left' : 'text-right'}`}
            >
              <div
                className={`flex items-center gap-2 font-tech text-[9px] tracking-[0.16em] uppercase ${
                  isRight ? 'justify-between' : 'flex-row-reverse justify-between'
                }`}
              >
                <span className="text-[#FF6B8B] font-medium truncate">
                  {layer.code}
                </span>
                <span className="text-[#FBBF24]/80 whitespace-nowrap">
                  {layer.tolerance}
                </span>
              </div>
              <div
                className={`mt-1 text-[12.5px] font-medium text-[#F5F2EF] leading-[1.25] line-clamp-2 ${
                  isRight ? 'pr-1' : 'pl-1'
                }`}
              >
                {layer.name}
              </div>
            </div>
          );
        })}
      </div>

      {/* Z-10: Mobile Compact Target Pins */}
      <div className="md:hidden absolute inset-0 z-10 pointer-events-none">
        {HARDWARE_LAYERS.map((layer, idx) => {
          const isFocused = focusedLayer === idx;
          return (
            <button
              key={layer.id}
              type="button"
              ref={(el) => {
                mobileBadgeRefs.current[idx] = el;
              }}
              onClick={() => onSelectLayer(isFocused ? null : idx)}
              aria-label={`Inspect ${layer.name}`}
              style={{ opacity: 0 }}
              className={`absolute top-0 left-0 w-6 h-6 rounded-full font-tech text-[10px] flex items-center justify-center border backdrop-blur-md transition-colors ${
                isFocused
                  ? 'bg-[#FF6B8B] text-[#0D0A0B] border-white font-semibold scale-110'
                  : 'bg-[#140F11]/85 text-white/90 border-[#FF6B8B]/60'
              }`}
            >
              {layer.index}
            </button>
          );
        })}
      </div>
    </div>
  );
};
