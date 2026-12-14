export type FinishMode = 'obsidian' | 'field' | 'xray';

export interface HardwareLayerSpec {
  id: string;
  index: string;
  code: string;
  name: string;
  shortName: string;
  material: string;
  tolerance: string;
  description: string;
  closedY: number;
  explodedY: number;
  anchorLocalOffset: [number, number, number];
  side: 'left' | 'right';
  revealWindow: [number, number]; // scroll progress [0..1] where callout is emphasized
  accentColor: string;
}

export interface ScrollStageSpec {
  id: number;
  code: string;
  label: string;
  headline: string;
  editorialSub: string;
  description: string;
  range: [number, number];
  targetScroll: number;
  cameraLabel: string;
  toleranceReadout: string;
}

export const FINISH_MODES: {
  id: FinishMode;
  label: string;
  code: string;
  swatch: string;
  hint: string;
}[] = [
  {
    id: 'obsidian',
    label: 'Obsidian Smoked',
    code: 'MAT-01',
    swatch: 'linear-gradient(135deg, #1b1519 0%, #ff6b8b 100%)',
    hint: 'Smoked polycarbonate · Dark titanium · Rose glyph',
  },
  {
    id: 'field',
    label: 'Field Anodized',
    code: 'MAT-02',
    swatch: 'linear-gradient(135deg, #d8d5d0 0%, #ff5722 100%)',
    hint: 'Bead-blasted aluminum · Signal orange · Raw brass',
  },
  {
    id: 'xray',
    label: 'CAD Wireframe',
    code: 'MAT-03',
    swatch: 'linear-gradient(135deg, #0f172a 0%, #fbbf24 100%)',
    hint: 'Translucent mesh topology · Structural edge pass',
  },
];

export const HARDWARE_LAYERS: HardwareLayerSpec[] = [
  {
    id: 'optic-canopy',
    index: '01',
    code: 'LYR.01 // OPTIC SHELL',
    name: 'Smoked Polycarbonate Canopy',
    shortName: 'Optic Canopy',
    material: 'Optical-Grade Makrolon + Ti Bezel',
    tolerance: '±0.015 mm',
    description:
      'Chamfered smoked crystal enclosure with anti-reflective inner coating and four micro-torx retention pins.',
    closedY: 0.34,
    explodedY: 2.38,
    anchorLocalOffset: [1.18, 0.06, 0.25],
    side: 'right',
    revealWindow: [0.10, 0.34],
    accentColor: '#FF6B8B',
  },
  {
    id: 'inertia-rotor',
    index: '02',
    code: 'LYR.02 // TACTILE CROWN',
    name: 'Knurled CNC Inertia Rotor',
    shortName: 'Inertia Rotor',
    material: '5-Axis Brushed Alloy · 48-Tooth Rim',
    tolerance: '±0.010 mm',
    description:
      'Balanced mechanical flywheel with radial micro-knurling, anodized index dimple, and contactless hall-effect hub.',
    closedY: 0.21,
    explodedY: 1.6,
    anchorLocalOffset: [-1.12, 0.04, 0.18],
    side: 'left',
    revealWindow: [0.17, 0.41],
    accentColor: '#FBBF24',
  },
  {
    id: 'glyph-matrix',
    index: '03',
    code: 'LYR.03 // LUMINOUS ARRAY',
    name: 'Quad-Zone Glyph Waveguide',
    shortName: 'Glyph Matrix',
    material: 'Diffused Phosphor Light-Pipes',
    tolerance: '±0.020 mm',
    description:
      'Segmented arc light guides suspended on an ultra-thin matte baffle for sub-surface telemetry illumination.',
    closedY: 0.1,
    explodedY: 0.84,
    anchorLocalOffset: [1.05, 0.02, -0.12],
    side: 'right',
    revealWindow: [0.29, 0.53],
    accentColor: '#FF6B8B',
  },
  {
    id: 'beryllium-cone',
    index: '04',
    code: 'LYR.04 // TRANSDUCER',
    name: '40mm Beryllium Acoustic Dome',
    shortName: 'Acoustic Dome',
    material: 'Vapor-Deposited Beryllium Foil',
    tolerance: '±0.008 mm',
    description:
      'Ultra-rigid acoustic diaphragm paired with a radial compliance damper and Compliant elastomer suspension.',
    closedY: -0.01,
    explodedY: 0.08,
    anchorLocalOffset: [-1.06, 0.0, 0.22],
    side: 'left',
    revealWindow: [0.37, 0.61],
    accentColor: '#FBBF24',
  },
  {
    id: 'voice-coil',
    index: '05',
    code: 'LYR.05 // FLUX MOTOR',
    name: 'Helical Copper Coil & N52 Core',
    shortName: 'Copper Flux Motor',
    material: 'OFC Copper Winding · Sintered N52',
    tolerance: '±0.012 mm',
    description:
      'High-excursion oxygen-free copper voice coil suspended inside a vented dual-ring neodymium magnetic circuit.',
    closedY: -0.13,
    explodedY: -0.74,
    anchorLocalOffset: [0.92, -0.02, 0.18],
    side: 'right',
    revealWindow: [0.47, 0.71],
    accentColor: '#FF6B8B',
  },
  {
    id: 'dsp-silicon',
    index: '06',
    code: 'LYR.06 // LOGIC ARCHITECTURE',
    name: 'Spatial DSP & Gold MEMS Array',
    shortName: 'Spatial Logic PCB',
    material: '6-Layer High-Density Matte Substrate',
    tolerance: '±0.005 mm',
    description:
      'Custom central silicon package ringed by sixteen gold-plated SMD passives and dual acoustic reference sensors.',
    closedY: -0.25,
    explodedY: -1.52,
    anchorLocalOffset: [-1.08, 0.02, -0.15],
    side: 'left',
    revealWindow: [0.57, 0.80],
    accentColor: '#FBBF24',
  },
  {
    id: 'titanium-chassis',
    index: '07',
    code: 'LYR.07 // UNIBODY BASE',
    name: 'Milled Titanium Acoustic Chassis',
    shortName: 'Titanium Chassis',
    material: 'Grade-5 Titanium · Anodized Seal',
    tolerance: '±0.018 mm',
    description:
      'Monolithic rear acoustic chamber featuring perimeter elastomer seal, brass standoffs, and radial thermal fins.',
    closedY: -0.37,
    explodedY: -2.34,
    anchorLocalOffset: [1.18, -0.04, 0.12],
    side: 'right',
    revealWindow: [0.63, 0.86],
    accentColor: '#FF6B8B',
  },
];

export const SCROLL_STAGES: ScrollStageSpec[] = [
  {
    id: 0,
    code: 'STG.00',
    label: 'Intact Monolith',
    headline: 'Precision sealed in stillness.',
    editorialSub: 'An exploration of form, dimension and internal rhythm.',
    description:
      'Scroll downward to orbit the studio camera and scrub the seven-layer mechanical stack apart in real time.',
    range: [0, 0.13],
    targetScroll: 0.02,
    cameraLabel: 'CAM // 28° HERO ELEVATION',
    toleranceReadout: 'GAP 0.00 MM · SEALED',
  },
  {
    id: 1,
    code: 'STG.01',
    label: 'Optic & Tactile Release',
    headline: 'Surface yields to mechanism.',
    editorialSub: 'Smoked optics and machined inertia decouple along Z-axis.',
    description:
      'The chamfered polycarbonate canopy and 48-tooth CNC flywheel separate first, exposing sub-surface tolerances.',
    range: [0.13, 0.32],
    targetScroll: 0.22,
    cameraLabel: 'CAM // 52° ISOMETRIC ORBIT',
    toleranceReadout: 'GAP +14.2 MM · UNLOCKED',
  },
  {
    id: 2,
    code: 'STG.02',
    label: 'Acoustic & Luminous Core',
    headline: 'Light, air and copper in suspension.',
    editorialSub: 'Waveguides and acoustic transducers align in harmonic intervals.',
    description:
      'As the camera sweeps into side profile, the diffused glyph array, beryllium dome, and copper voice coil hover mid-air.',
    range: [0.32, 0.52],
    targetScroll: 0.42,
    cameraLabel: 'CAM // 84° CROSS-SECTION PROFILE',
    toleranceReadout: 'GAP +31.8 MM · HARMONIC',
  },
  {
    id: 3,
    code: 'STG.03',
    label: 'Full Architectural Constellation',
    headline: 'Every layer accounted for.',
    editorialSub: 'Seven engineered planes suspended with live vector callouts.',
    description:
      'Peak axial expansion reveals the 6-layer spatial DSP board and Grade-5 titanium chassis at full studio telemetry.',
    range: [0.52, 0.78],
    targetScroll: 0.65,
    cameraLabel: 'CAM // -45° OVERHEAD TELEMETRY',
    toleranceReadout: 'GAP +47.2 MM · PEAK',
  },
  {
    id: 4,
    code: 'STG.04',
    label: 'Magnetic Snap Reassembly',
    headline: 'Cascading return to unity.',
    editorialSub: 'Components accelerate home with sub-millimeter precision.',
    description:
      'A continuous orbital sweep guides all seven internal layers back into magnetic lock—ready for the next inspection.',
    range: [0.78, 1.0],
    targetScroll: 0.95,
    cameraLabel: 'CAM // 360° CLOSURE SWEEP',
    toleranceReadout: 'GAP 0.00 MM · LOCKED',
  },
];

export const ENGINEERING_PILLARS = [
  {
    code: 'SYS // 01',
    title: 'Critically-Damped Scroll Kinematics',
    metric: '60–120 FPS',
    summary:
      'Scroll position drives non-linear staggered displacement curves, rotational flywheel inertia, and orbital camera splines without jank.',
    tags: ['Staggered Axial Curves', 'Spring Smoothing', 'Zero Scroll-Hijack'],
  },
  {
    code: 'SYS // 02',
    title: '3D-to-2D Vector Callout Projection',
    metric: 'SUB-PIXEL',
    summary:
      'World-space anchor coordinates on each moving 3D mesh are projected through the active perspective matrix straight into crisp SVG leader lines.',
    tags: ['Vector3.project()', 'DOM Ref Sync', 'Occlusion-Free Type'],
  },
  {
    code: 'SYS // 03',
    title: 'Procedural PBR & Studio Reflections',
    metric: '0 KB GLB',
    summary:
      'Optical transmission polycarbonate, knurled brushed alloy, copper windings, and emissive waveguides synthesized natively in WebGL.',
    tags: ['RoomEnvironment', 'Physical Clearcoat', 'Live Shader Swap'],
  },
  {
    code: 'SYS // 04',
    title: 'Magnetic Reassembly Choreography',
    metric: '±0.01 MM',
    summary:
      'Sequential snap-back timing cascades from base chassis to top canopy, culminating in a synchronized luminous lock pulse.',
    tags: ['Cascading Lock', 'Ember Particle Field', 'Stage Scrubbing'],
  },
];

export const FORM_ARCHETYPES = [
  {
    index: 'ARCHETYPE 01',
    title: 'Acoustic & Wearable Instruments',
    caption: 'Drivers, waveguides, microphones, tactile crowns, and sealed enclosures.',
  },
  {
    index: 'ARCHETYPE 02',
    title: 'Horology & Mechanical Calibers',
    caption: 'Sapphire crystals, escapements, rotor bridges, and milled cases.',
  },
  {
    index: 'ARCHETYPE 03',
    title: 'Sculptural Vessels & Objects',
    caption: 'Weighted caps, atomizer assemblies, glass chambers, and refill cores.',
  },
  {
    index: 'ARCHETYPE 04',
    title: 'Compute & Spatial Hardware',
    caption: 'Custom silicon dies, vapor chambers, optical sensors, and unibody frames.',
  },
];
