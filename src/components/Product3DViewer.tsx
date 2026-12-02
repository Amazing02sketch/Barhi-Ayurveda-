import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  RotateCcw,
  Play,
  Pause,
  Sun,
  Flame,
  Layers,
  Sparkles,
  Maximize2,
  Minimize2,
  Info,
  X,
  Compass,
  CheckCircle2,
  HelpCircle,
  Eye,
} from 'lucide-react';
import { Product } from '../types';

interface Hotspot {
  id: string;
  title: string;
  description: string;
  position: THREE.Vector3;
  category?: string;
}

interface Product3DViewerProps {
  product: Product;
  className?: string;
  height?: string;
  onCloseExpanded?: () => void;
}

type LightingPreset = 'studio' | 'amber' | 'cyber';

export const Product3DViewer: React.FC<Product3DViewerProps> = ({
  product,
  className = '',
  height = 'h-full min-h-[340px] sm:min-h-[420px]',
  onCloseExpanded,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const explodedPartsRef = useRef<{ mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]>([]);
  const animFrameIdRef = useRef<number | null>(null);
  const isInteractingRef = useRef<boolean>(false);

  // User Interactive States
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>('studio');
  const [isExploded, setIsExploded] = useState(false);
  const [isWireframe, setIsWireframe] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hotspotScreenPositions, setHotspotScreenPositions] = useState<{ id: string; x: number; y: number; visible: boolean }[]>([]);

  // Lighting References for Dynamic Switching
  const lightsRef = useRef<{
    ambient?: THREE.AmbientLight;
    key?: THREE.DirectionalLight;
    fill?: THREE.DirectionalLight;
    rim?: THREE.DirectionalLight;
    floorMat?: THREE.MeshStandardMaterial;
  }>({});

  // Determine Model Type from Product (Ayurvedic Botanicals & Resins)
  const modelType: string = useMemo(() => {
    const title = product.title.toLowerCase();
    if (title.includes('copper') || title.includes('pitcher') || title.includes('tamra')) {
      return 'copper';
    }
    // All Ayurvedic products (Shilajit, Ashwagandha, Triphala, Brahmi, Neem, Turmeric, Chyawanprash, etc.)
    return 'shilajit';
  }, [product]);

  // Define Hotspots based on Model Type
  const hotspots: Hotspot[] = useMemo(() => {
    switch (modelType) {
      case 'headphones':
        return [
          {
            id: 'hp-1',
            title: '30mm Carbon Composite Dome',
            description: 'Ultra-lightweight driver delivering crystal-clear acoustics and deep, distortion-free low frequencies.',
            position: new THREE.Vector3(1.15, 0.1, 0.4),
            category: 'Acoustic Driver',
          },
          {
            id: 'hp-2',
            title: 'Dual Processor ANC Sensor Array',
            description: '8 precision beamforming microphones continuously monitor ambient noise for industry-leading isolation.',
            position: new THREE.Vector3(-1.15, 0.5, 0),
            category: 'Noise Cancellation',
          },
          {
            id: 'hp-3',
            title: 'Soft-Fit Memory Foam Cushion',
            description: 'Pressure-relieving synthetic leather cushions designed for 8+ hours of comfortable international travel.',
            position: new THREE.Vector3(1.05, -0.2, 0),
            category: 'Ergonomics',
          },
        ];
      case 'laptop':
        return [
          {
            id: 'lap-1',
            title: 'M3 3nm System on Chip',
            description: 'Next-generation neural engine and GPU delivering desktop-tier performance in a silent, fanless chassis.',
            position: new THREE.Vector3(0, 0.2, 0.4),
            category: 'Processing Core',
          },
          {
            id: 'lap-2',
            title: 'Liquid Retina Display (500 nits)',
            description: '1 Billion colors with True Tone technology and P3 wide color gamut for cinematic visual accuracy.',
            position: new THREE.Vector3(0, 1.1, -0.6),
            category: 'Visual Display',
          },
          {
            id: 'lap-3',
            title: 'MagSafe 3 Fast Charge Port',
            description: 'Quick-release magnetic connector with dual Thunderbolt/USB 4 ports for cross-border universality.',
            position: new THREE.Vector3(-1.45, 0.15, 0.5),
            category: 'Universal Power',
          },
        ];
      case 'smartwatch':
        return [
          {
            id: 'watch-1',
            title: 'AMOLED High-Brightness Dial',
            description: 'Always-on vibrant touchscreen display readable even in blistering direct equatorial sunlight.',
            position: new THREE.Vector3(0, 0.45, 0),
            category: 'Display Screen',
          },
          {
            id: 'watch-2',
            title: 'Multi-Band SatIQ GPS Antenna',
            description: 'Integrated dual-frequency GNSS tracking for pinpoint pace and distance across dense global cities and mountain trails.',
            position: new THREE.Vector3(0, 0.35, -0.8),
            category: 'Navigation',
          },
          {
            id: 'watch-3',
            title: 'Elevate V4 Biometric Sensor',
            description: 'Continuous optical heart rate, HRV status, and Pulse Ox saturation tracking for endurance recovery.',
            position: new THREE.Vector3(0, -0.35, 0),
            category: 'Biometrics',
          },
        ];
      case 'grinder':
        return [
          {
            id: 'grind-1',
            title: '64mm Professional Flat Burrs',
            description: 'Precision machined stainless steel burrs engineered for uniform particle size and minimal fines.',
            position: new THREE.Vector3(0, 0.3, 0.8),
            category: 'Milling Engine',
          },
          {
            id: 'grind-2',
            title: 'Stepped 31-Setting Dial',
            description: 'Micro-calibrated grind adjustments from AeroPress to cold brew with tactile mechanical indexing.',
            position: new THREE.Vector3(0, 0.5, 1.15),
            category: 'Precision Control',
          },
          {
            id: 'grind-3',
            title: 'Magnetic Alignment Catch Cup',
            description: 'Snap-in magnetic cup with easy-pour fin ensuring zero mess and minimal grind retention.',
            position: new THREE.Vector3(0, -0.6, 0.9),
            category: 'Catch Chamber',
          },
        ];
      case 'shilajit':
        return [
          {
            id: 'shil-1',
            title: '85%+ Bioactive Fulvic Acid',
            description: 'Third-party Eurofins lab-tested for heavy metal safety and maximum cellular nutrient delivery.',
            position: new THREE.Vector3(0, 0.3, 0.85),
            category: 'Lab Certification',
          },
          {
            id: 'shil-2',
            title: 'Gold-Plated Precision Dosing Spoon',
            description: 'Calibrated measuring tool ensuring the exact 300mg Ayurvedic pea-sized daily serving.',
            position: new THREE.Vector3(0.9, 0.4, 0.4),
            category: 'Ayurvedic Dosing',
          },
          {
            id: 'shil-3',
            title: 'Miron UV-Filtering Obsidian Glass',
            description: 'Preserves delicate bioactive organic fulvic resins against photodegradation across long-haul transit.',
            position: new THREE.Vector3(0, -0.2, 0.8),
            category: 'Packaging',
          },
        ];
      case 'copper':
        return [
          {
            id: 'cop-1',
            title: '99.8% Pure Ayurvedic Tamra Copper',
            description: 'Traditionally hand-hammered to naturally ionize, balance pH, and infuse vital copper trace minerals into drinking water.',
            position: new THREE.Vector3(0, 0.3, 0.7),
            category: 'Elemental Purity',
          },
          {
            id: 'cop-2',
            title: 'Hammered Acoustic Facets',
            description: 'Artisan dimpled texture increases surface contact area and lends timeless regal heirloom resilience.',
            position: new THREE.Vector3(0, -0.4, 0.75),
            category: 'Handcrafted',
          },
          {
            id: 'cop-3',
            title: 'Matched Water Tumbler (Tamra Jal)',
            description: 'Ergonomic copper vessel for drinking morning water kept overnight for natural Ayurvedic ionization.',
            position: new THREE.Vector3(1.1, -0.2, 0.5),
            category: 'Ayurvedic Tradition',
          },
        ];
      default:
        return [
          {
            id: 'gen-1',
            title: 'Official Manufacturer Certified',
            description: 'Zero gray market assurance with direct manufacturer worldwide warranty coverage.',
            position: new THREE.Vector3(0, 0.8, 0),
            category: 'Authenticity',
          },
          {
            id: 'gen-2',
            title: 'Multi-Currency Deal Engine',
            description: 'Live forex benchmarking verifies this item has reached an optimal global purchase threshold.',
            position: new THREE.Vector3(0, -0.3, 0.7),
            category: 'Price Benchmark',
          },
        ];
    }
  }, [modelType]);

  // Main Three.js Scene Setup & Render Loop
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const width = container.clientWidth || 400;
    const heightPx = container.clientHeight || 400;
    const camera = new THREE.PerspectiveCamera(42, width / heightPx, 0.1, 100);
    camera.position.set(0, 1.4, 3.8);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.minDistance = 1.8;
    controls.maxDistance = 6.0;
    controls.maxPolarAngle = Math.PI / 1.85; // Prevent camera under floor
    controlsRef.current = controls;

    // Listen to user interaction to halt initial prompt
    controls.addEventListener('start', () => {
      isInteractingRef.current = true;
      setHasInteracted(true);
    });
    controls.addEventListener('end', () => {
      isInteractingRef.current = false;
    });

    // Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfffaed, 2.4);
    keyLight.position.set(3, 4, 3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd4e4ff, 1.2);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.8);
    rimLight.position.set(0, 3, -3.5);
    scene.add(rimLight);

    lightsRef.current = {
      ambient: ambientLight,
      key: keyLight,
      fill: fillLight,
      rim: rimLight,
    };

    // Reflective Floor with Radial Falloff
    const floorGeo = new THREE.PlaneGeometry(12, 12);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x050a14,
      roughness: 0.35,
      metalness: 0.4,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.2;
    floor.receiveShadow = true;
    scene.add(floor);
    lightsRef.current.floorMat = floorMat;

    // Subtle Circular Shadow Disc under model
    const shadowGeo = new THREE.RingGeometry(0.01, 1.35, 64);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.19;
    scene.add(shadowMesh);

    // Root Group for 3D Product
    const rootModelGroup = new THREE.Group();
    scene.add(rootModelGroup);
    modelGroupRef.current = rootModelGroup;

    // Array to record explosion metadata
    const explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[] = [];
    explodedPartsRef.current = explodedParts;

    // Build Specific 3D Geometry Based on Product Model Type
    build3DModel(rootModelGroup, modelType, explodedParts);

    // Animation Render Loop
    let lastTime = performance.now();
    const animate = (time: number) => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      // Auto Rotation
      if (isAutoRotating && !isInteractingRef.current) {
        rootModelGroup.rotation.y += delta * 0.45;
      }

      controls.update();

      // Smooth Lerp for Exploded View
      explodedParts.forEach((part) => {
        const target = isExploded ? part.explodedPos : part.originalPos;
        part.mesh.position.lerp(target, 0.08);
      });

      // Update Screen Coordinates for Hotspots
      if (cameraRef.current && container) {
        const rect = container.getBoundingClientRect();
        const coords = hotspots.map((hp) => {
          // Clone position and apply root group transformation
          const worldPos = hp.position.clone();
          worldPos.applyEuler(rootModelGroup.rotation);
          worldPos.add(rootModelGroup.position);

          // Project to Normalized Device Coordinates (-1 to 1)
          const proj = worldPos.clone().project(camera);
          const isBehindCamera = proj.z > 1;

          const screenX = ((proj.x + 1) * 0.5) * rect.width;
          const screenY = ((-proj.y + 1) * 0.5) * rect.height;

          return {
            id: hp.id,
            x: screenX,
            y: screenY,
            visible: !isBehindCamera && screenX >= 10 && screenX <= rect.width - 10 && screenY >= 10 && screenY <= rect.height - 10,
          };
        });
        setHotspotScreenPositions(coords);
      }

      renderer.render(scene, camera);
    };

    animFrameIdRef.current = requestAnimationFrame(animate);

    // Handle Resize
    const resizeObserver = new ResizeObserver(() => {
      if (!container || !renderer || !camera) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    });
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [modelType, isAutoRotating, isExploded, hotspots]);

  // Handle Lighting Preset Changes
  useEffect(() => {
    const lights = lightsRef.current;
    if (!lights.key || !lights.fill || !lights.rim || !lights.ambient) return;

    if (lightingPreset === 'studio') {
      lights.ambient.color.setHex(0xffffff);
      lights.ambient.intensity = 0.85;
      lights.key.color.setHex(0xfffaed);
      lights.key.intensity = 2.4;
      lights.fill.color.setHex(0xd4e4ff);
      lights.fill.intensity = 1.2;
      lights.rim.color.setHex(0xf59e0b);
      lights.rim.intensity = 1.6;
      if (lights.floorMat) lights.floorMat.color.setHex(0x050a14);
    } else if (lightingPreset === 'amber') {
      lights.ambient.color.setHex(0xfff1dc);
      lights.ambient.intensity = 0.9;
      lights.key.color.setHex(0xf59e0b);
      lights.key.intensity = 3.2;
      lights.fill.color.setHex(0xd97706);
      lights.fill.intensity = 1.4;
      lights.rim.color.setHex(0xfef3c7);
      lights.rim.intensity = 2.5;
      if (lights.floorMat) lights.floorMat.color.setHex(0x140e05);
    } else if (lightingPreset === 'cyber') {
      lights.ambient.color.setHex(0x0f172a);
      lights.ambient.intensity = 0.6;
      lights.key.color.setHex(0x06b6d4);
      lights.key.intensity = 2.8;
      lights.fill.color.setHex(0x3b82f6);
      lights.fill.intensity = 1.5;
      lights.rim.color.setHex(0x14b8a6);
      lights.rim.intensity = 3.0;
      if (lights.floorMat) lights.floorMat.color.setHex(0x030712);
    }
  }, [lightingPreset]);

  // Handle Wireframe Toggle
  useEffect(() => {
    if (!modelGroupRef.current) return;
    modelGroupRef.current.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => {
            if ('wireframe' in m) (m as THREE.MeshStandardMaterial).wireframe = isWireframe;
          });
        } else if (mesh.material && 'wireframe' in mesh.material) {
          (mesh.material as THREE.MeshStandardMaterial).wireframe = isWireframe;
        }
      }
    });
  }, [isWireframe]);

  const handleResetCamera = () => {
    if (!controlsRef.current || !cameraRef.current || !modelGroupRef.current) return;
    controlsRef.current.reset();
    cameraRef.current.position.set(0, 1.4, 3.8);
    controlsRef.current.target.set(0, 0, 0);
    modelGroupRef.current.rotation.set(0, 0, 0);
    setIsAutoRotating(true);
    setSelectedHotspot(null);
  };

  const handleSelectHotspot = (hp: Hotspot) => {
    setSelectedHotspot(hp);
    setIsAutoRotating(false);
  };

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#071324] via-[#050b16] to-[#02050b] border border-white/15 select-none ${height} ${className} ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none min-h-screen' : ''
      }`}
    >
      {/* 3D Canvas Mounting Point */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Floating Badge & Quick Status */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-amber-500/30 text-[11px] font-mono text-amber-300 font-semibold flex items-center gap-1.5 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Interactive 3D Studio</span>
            <span className="text-gray-500">·</span>
            <span className="text-teal-400 capitalize">{modelType}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-slate-300">
            <Compass className="w-3 h-3 text-teal-400" />
            <span>360° Orbit</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-xl bg-black/60 hover:bg-black/90 text-gray-300 hover:text-white border border-white/10 backdrop-blur-md transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Expand 3D Canvas'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {onCloseExpanded && (
            <button
              onClick={onCloseExpanded}
              className="p-1.5 rounded-xl bg-black/60 hover:bg-black/90 text-gray-300 hover:text-white border border-white/10 backdrop-blur-md transition-colors cursor-pointer"
              title="Close 3D View"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2D Projected Hotspot Callout Badges */}
      {hotspotScreenPositions.map((pos) => {
        if (!pos.visible) return null;
        const hp = hotspots.find((h) => h.id === pos.id);
        if (!hp) return null;
        const isSelected = selectedHotspot?.id === hp.id;

        return (
          <div
            key={hp.id}
            style={{
              position: 'absolute',
              left: `${pos.x}px`,
              top: `${pos.y}px`,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-auto z-20 transition-all duration-75"
          >
            <button
              onClick={() => handleSelectHotspot(hp)}
              className={`group relative flex items-center justify-center cursor-pointer transition-transform ${
                isSelected ? 'scale-125' : 'hover:scale-110'
              }`}
              title={hp.title}
            >
              <span className="absolute -inset-1 rounded-full bg-amber-400/30 animate-ping opacity-75" />
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] font-mono shadow-xl border ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 border-white ring-2 ring-amber-300'
                    : 'bg-black/80 text-amber-300 border-amber-500/50 backdrop-blur-md hover:bg-amber-500 hover:text-slate-950'
                }`}
              >
                +
              </div>
            </button>
          </div>
        );
      })}

      {/* Selected Hotspot Detailed Card Popover */}
      {selectedHotspot && (
        <div className="absolute top-14 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-xs z-30 bg-slate-950/90 backdrop-blur-xl border border-amber-500/40 rounded-2xl p-4 shadow-2xl text-left animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div>
              {selectedHotspot.category && (
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 block">
                  {selectedHotspot.category}
                </span>
              )}
              <h4 className="text-xs sm:text-sm font-bold text-white leading-tight font-serif">
                {selectedHotspot.title}
              </h4>
            </div>
            <button
              onClick={() => setSelectedHotspot(null)}
              className="text-gray-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed font-sans font-normal">
            {selectedHotspot.description}
          </p>
          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-gray-400 font-mono">
            <span className="text-teal-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Hardware Verified
            </span>
            <button
              onClick={() => setSelectedHotspot(null)}
              className="text-amber-400 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* First-Time Drag Prompt Toast */}
      {!hasInteracted && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 pointer-events-none z-10 px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[11px] text-slate-300 font-sans flex items-center gap-2 shadow-xl animate-bounce">
          <Compass className="w-3.5 h-3.5 text-amber-400" />
          <span>Click & drag to rotate 3D model · Scroll to zoom</span>
        </div>
      )}

      {/* Bottom Tooling Ribbon */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-10">
        {/* Left Controls: Auto-Rotate & Reset */}
        <div className="flex items-center gap-1.5 pointer-events-auto bg-black/70 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-lg">
          <button
            onClick={() => setIsAutoRotating(!isAutoRotating)}
            className={`p-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isAutoRotating ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-gray-400 hover:text-white'
            }`}
            title={isAutoRotating ? 'Pause continuous auto-rotation' : 'Play continuous auto-rotation'}
          >
            {isAutoRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline text-[11px]">{isAutoRotating ? 'Spinning' : 'Paused'}</span>
          </button>

          <button
            onClick={handleResetCamera}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Reset viewing angle"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Center / Right Controls: Exploded View, Wireframe, Lighting */}
        <div className="flex items-center gap-1.5 pointer-events-auto bg-black/70 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-lg">
          {/* Exploded View Toggle */}
          <button
            onClick={() => setIsExploded(!isExploded)}
            className={`px-2 py-1 rounded-lg text-[11px] font-mono font-medium flex items-center gap-1 transition-colors cursor-pointer ${
              isExploded
                ? 'bg-teal-500/25 text-teal-300 border border-teal-500/40 shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
            title="Exploded engineering view: see component architecture"
          >
            <Layers className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden sm:inline">Deconstruct</span>
          </button>

          {/* Wireframe View Toggle */}
          <button
            onClick={() => setIsWireframe(!isWireframe)}
            className={`px-2 py-1 rounded-lg text-[11px] font-mono font-medium flex items-center gap-1 transition-colors cursor-pointer ${
              isWireframe
                ? 'bg-purple-500/25 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
            title="Inspect CAD polygon mesh topology"
          >
            <Eye className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">CAD</span>
          </button>

          {/* Lighting Mode Selector */}
          <div className="flex items-center border-l border-white/10 pl-1 ml-0.5 gap-0.5">
            <button
              onClick={() => setLightingPreset('studio')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                lightingPreset === 'studio' ? 'bg-white/20 text-white' : 'text-gray-500 hover:text-gray-300'
              }`}
              title="Studio Daylight Lighting"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLightingPreset('amber')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                lightingPreset === 'amber' ? 'bg-amber-500/30 text-amber-300' : 'text-gray-500 hover:text-gray-300'
              }`}
              title="Warm Editorial Golden Glow"
            >
              <Flame className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLightingPreset('cyber')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                lightingPreset === 'cyber' ? 'bg-teal-500/30 text-teal-300' : 'text-gray-500 hover:text-gray-300'
              }`}
              title="Cyber Matrix Neon Edge"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --------------------------------------------------------------------------------
// 3D Procedural Model Builders (Detailed Three.js Primitives & Textures)
// --------------------------------------------------------------------------------

function build3DModel(
  root: THREE.Group,
  type: string,
  explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]
) {
  switch (type) {
    case 'headphones':
      buildHeadphonesModel(root, explodedParts);
      break;
    case 'laptop':
      buildLaptopModel(root, explodedParts);
      break;
    case 'smartwatch':
      buildSmartwatchModel(root, explodedParts);
      break;
    case 'grinder':
      buildGrinderModel(root, explodedParts);
      break;
    case 'shilajit':
      buildShilajitModel(root, explodedParts);
      break;
    case 'copper':
      buildCopperPitcherModel(root, explodedParts);
      break;
    default:
      buildGenericLuxuryModel(root, explodedParts);
      break;
  }
}

// 1. Audio Accessory Model (Legacy fallback)
function buildHeadphonesModel(
  root: THREE.Group,
  explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]
) {
  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.35,
    metalness: 0.15,
  });

  const softLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x121214,
    roughness: 0.85,
    metalness: 0.05,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.25,
    metalness: 0.85,
  });

  const metalArmMat = new THREE.MeshStandardMaterial({
    color: 0x71717a,
    roughness: 0.2,
    metalness: 0.8,
  });

  // Headband Curved Arc
  const headbandCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-1.0, 0.4, 0),
    new THREE.Vector3(-0.7, 1.45, 0),
    new THREE.Vector3(0.7, 1.45, 0),
    new THREE.Vector3(1.0, 0.4, 0)
  );
  const headbandGeo = new THREE.TubeGeometry(headbandCurve, 40, 0.09, 16, false);
  const headbandMesh = new THREE.Mesh(headbandGeo, softLeatherMat);
  headbandMesh.castShadow = true;
  root.add(headbandMesh);

  // Top Comfort Cushion
  const cushionGeo = new THREE.TubeGeometry(headbandCurve, 24, 0.11, 16, false);
  const cushionMesh = new THREE.Mesh(cushionGeo, darkPlasticMat);
  cushionMesh.scale.set(0.75, 0.85, 1);
  cushionMesh.position.y = 0.06;
  root.add(cushionMesh);

  // Left & Right Ear Cup Assemblies
  [-1, 1].forEach((side) => {
    const cupGroup = new THREE.Group();
    cupGroup.position.set(side * 1.05, 0, 0);

    // Metal Telescoping Slider
    const sliderGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.45, 16);
    const sliderMesh = new THREE.Mesh(sliderGeo, metalArmMat);
    sliderMesh.position.set(0, 0.28, 0);
    cupGroup.add(sliderMesh);

    // Gimbal Swivel Fork
    const forkGeo = new THREE.TorusGeometry(0.24, 0.035, 12, 24, Math.PI);
    const forkMesh = new THREE.Mesh(forkGeo, darkPlasticMat);
    forkMesh.rotation.z = Math.PI;
    forkMesh.position.set(0, 0.12, 0);
    cupGroup.add(forkMesh);

    // Earcup Main Outer Shell (Capsule / Beveled Cylinder)
    const cupGeo = new THREE.CylinderGeometry(0.48, 0.44, 0.32, 32);
    const cupMesh = new THREE.Mesh(cupGeo, darkPlasticMat);
    cupMesh.rotation.z = Math.PI / 2;
    cupMesh.castShadow = true;
    cupGroup.add(cupMesh);

    // Gold Accent Ring on outer face
    const goldRingGeo = new THREE.TorusGeometry(0.42, 0.015, 16, 48);
    const goldRingMesh = new THREE.Mesh(goldRingGeo, goldAccentMat);
    goldRingMesh.rotation.y = Math.PI / 2;
    goldRingMesh.position.set(side * -0.16, 0, 0);
    cupGroup.add(goldRingMesh);

    // Plush Memory Foam Ear Pad (Torus)
    const padGeo = new THREE.TorusGeometry(0.38, 0.16, 20, 36);
    const padMesh = new THREE.Mesh(padGeo, softLeatherMat);
    padMesh.rotation.y = Math.PI / 2;
    padMesh.position.set(side * 0.16, 0, 0);
    cupGroup.add(padMesh);

    // Internal Acoustic Driver Grill
    const grillGeo = new THREE.CircleGeometry(0.32, 24);
    const grillMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.6,
      metalness: 0.3,
    });
    const grillMesh = new THREE.Mesh(grillGeo, grillMat);
    grillMesh.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    grillMesh.position.set(side * 0.165, 0, 0);
    cupGroup.add(grillMesh);

    root.add(cupGroup);

    // Record for Exploded View
    explodedParts.push({
      mesh: cupGroup,
      originalPos: cupGroup.position.clone(),
      explodedPos: new THREE.Vector3(side * 1.6, -0.1, 0),
    });
  });
}

// 2. Computing Device Model (Legacy fallback)
function buildLaptopModel(
  root: THREE.Group,
  explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]
) {
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8, // Space Gray / Silver anodized aluminum
    roughness: 0.25,
    metalness: 0.85,
  });

  const blackBezelMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.2,
    metalness: 0.3,
  });

  const keyMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.6,
    metalness: 0.1,
  });

  // Base Chassis
  const baseGroup = new THREE.Group();
  baseGroup.position.set(0, -0.4, 0.4);

  const chassisGeo = new THREE.BoxGeometry(2.4, 0.07, 1.6);
  const chassisMesh = new THREE.Mesh(chassisGeo, aluminumMat);
  chassisMesh.castShadow = true;
  baseGroup.add(chassisMesh);

  // Recessed Keyboard Deck
  const kbWellGeo = new THREE.BoxGeometry(2.0, 0.015, 0.8);
  const kbWellMesh = new THREE.Mesh(kbWellGeo, blackBezelMat);
  kbWellMesh.position.set(0, 0.04, -0.22);
  baseGroup.add(kbWellMesh);

  // Procedural Keycaps Grid
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 12; c++) {
      const keyGeo = new THREE.BoxGeometry(0.13, 0.02, 0.12);
      const keyMesh = new THREE.Mesh(keyGeo, keyMat);
      keyMesh.position.set(-0.85 + c * 0.155, 0.05, -0.52 + r * 0.145);
      baseGroup.add(keyMesh);
    }
  }

  // Force Touch Trackpad
  const trackpadGeo = new THREE.BoxGeometry(0.85, 0.01, 0.5);
  const trackpadMesh = new THREE.Mesh(trackpadGeo, aluminumMat);
  trackpadMesh.position.set(0, 0.04, 0.45);
  baseGroup.add(trackpadMesh);

  root.add(baseGroup);

  // Display Lid Assembly (Angled Open at 112 degrees)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, -0.37, -0.4);

  const lidOuterGeo = new THREE.BoxGeometry(2.4, 1.55, 0.04);
  const lidOuterMesh = new THREE.Mesh(lidOuterGeo, aluminumMat);
  lidOuterMesh.position.set(0, 0.77, 0);
  lidOuterMesh.castShadow = true;
  lidGroup.add(lidOuterMesh);

  // Screen Bezel
  const screenBezelGeo = new THREE.BoxGeometry(2.32, 1.48, 0.01);
  const screenBezelMesh = new THREE.Mesh(screenBezelGeo, blackBezelMat);
  screenBezelMesh.position.set(0, 0.77, 0.025);
  lidGroup.add(screenBezelMesh);

  // Glowing Liquid Retina Screen Canvas
  const screenGeo = new THREE.PlaneGeometry(2.22, 1.38);
  const screenTexture = createScreenCanvasTexture();
  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTexture,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 0.77, 0.032);
  lidGroup.add(screenMesh);

  // Set Lid Rotation Angle (112 degrees backward)
  lidGroup.rotation.x = -0.35;
  root.add(lidGroup);

  explodedParts.push({
    mesh: lidGroup,
    originalPos: lidGroup.position.clone(),
    explodedPos: new THREE.Vector3(0, 0.2, -0.9),
  });
}

// 3. Biometric Wellness Sensor Model
function buildSmartwatchModel(
  root: THREE.Group,
  explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]
) {
  const titaniumBezelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.3,
    metalness: 0.8,
  });

  const casingMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.5,
    metalness: 0.2,
  });

  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.75,
    metalness: 0.05,
  });

  // Watch Case Body
  const caseGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.32, 48);
  const caseMesh = new THREE.Mesh(caseGeo, casingMat);
  caseMesh.castShadow = true;
  root.add(caseMesh);

  // Titanium Outer Bezel Ring
  const bezelGeo = new THREE.TorusGeometry(0.82, 0.07, 16, 48);
  const bezelMesh = new THREE.Mesh(bezelGeo, titaniumBezelMat);
  bezelMesh.rotation.x = Math.PI / 2;
  bezelMesh.position.y = 0.16;
  root.add(bezelMesh);

  // Watch Screen AMOLED Dial Canvas
  const dialGeo = new THREE.CircleGeometry(0.74, 48);
  const dialTexture = createSmartwatchDialTexture();
  const dialMat = new THREE.MeshBasicMaterial({
    map: dialTexture,
  });
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.rotation.x = -Math.PI / 2;
  dialMesh.position.y = 0.17;
  root.add(dialMesh);

  // Optical Sensor Cluster on Rear
  const sensorGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.06, 32);
  const sensorMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    roughness: 0.2,
    metalness: 0.9,
    emissive: 0x059669,
    emissiveIntensity: 0.6,
  });
  const sensorMesh = new THREE.Mesh(sensorGeo, sensorMat);
  sensorMesh.position.y = -0.19;
  root.add(sensorMesh);

  // Silicone Straps (Top & Bottom)
  [-1, 1].forEach((dir) => {
    const strapGroup = new THREE.Group();
    strapGroup.position.set(0, 0, dir * 0.9);

    const strapCurve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.2, dir * 0.4),
      new THREE.Vector3(0, -0.7, dir * 0.6),
      new THREE.Vector3(0, -1.2, dir * 0.7)
    );
    const strapBandGeo = new THREE.TubeGeometry(strapCurve, 20, 0.28, 8, false);
    const strapBandMesh = new THREE.Mesh(strapBandGeo, strapMat);
    strapBandMesh.scale.set(1.5, 0.35, 1);
    strapBandMesh.castShadow = true;
    strapGroup.add(strapBandMesh);

    root.add(strapGroup);

    explodedParts.push({
      mesh: strapGroup,
      originalPos: strapGroup.position.clone(),
      explodedPos: new THREE.Vector3(0, 0, dir * 1.5),
    });
  });
}

// 4. Botanical Herb Grinder Model
function buildGrinderModel(
  root: THREE.Group,
  explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]
) {
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.4,
    metalness: 0.3,
  });

  const machinedSteelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.15,
    metalness: 0.9,
  });

  // Base Tower
  const towerGeo = new THREE.BoxGeometry(1.2, 1.8, 1.1);
  const towerMesh = new THREE.Mesh(towerGeo, matteBlackMat);
  towerMesh.castShadow = true;
  root.add(towerMesh);

  // Top Single-Dose Hopper
  const hopperGeo = new THREE.CylinderGeometry(0.55, 0.35, 0.5, 32);
  const hopperMesh = new THREE.Mesh(hopperGeo, matteBlackMat);
  hopperMesh.position.set(0, 1.15, 0);
  root.add(hopperMesh);

  // Front Precision Grind Dial
  const dialGroup = new THREE.Group();
  dialGroup.position.set(0, 0.3, 0.56);

  const dialBaseGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.15, 48);
  const dialBaseMesh = new THREE.Mesh(dialBaseGeo, machinedSteelMat);
  dialBaseMesh.rotation.x = Math.PI / 2;
  dialGroup.add(dialBaseMesh);

  const knurlGeo = new THREE.TorusGeometry(0.35, 0.04, 16, 48);
  const knurlMesh = new THREE.Mesh(knurlGeo, matteBlackMat);
  dialGroup.add(knurlMesh);

  root.add(dialGroup);

  // Catch Cup
  const cupGroup = new THREE.Group();
  cupGroup.position.set(0, -0.55, 0.8);

  const cupGeo = new THREE.CylinderGeometry(0.32, 0.28, 0.65, 32);
  const cupMesh = new THREE.Mesh(cupGeo, matteBlackMat);
  cupMesh.castShadow = true;
  cupGroup.add(cupMesh);

  // Cup Fin Handle
  const finGeo = new THREE.BoxGeometry(0.06, 0.35, 0.18);
  const finMesh = new THREE.Mesh(finGeo, machinedSteelMat);
  finMesh.position.set(0, 0, 0.35);
  cupGroup.add(finMesh);

  root.add(cupGroup);

  explodedParts.push({
    mesh: cupGroup,
    originalPos: cupGroup.position.clone(),
    explodedPos: new THREE.Vector3(0, -0.55, 1.5),
  });

  explodedParts.push({
    mesh: dialGroup,
    originalPos: dialGroup.position.clone(),
    explodedPos: new THREE.Vector3(0, 0.3, 1.2),
  });
}

// 5. Pure Himalayan Shilajit Amber Resin Jar Model
function buildShilajitModel(
  root: THREE.Group,
  explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]
) {
  // Heavyweight Amber Glass Material
  const amberGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x451a03, // Rich warm amber apothecary glass
    roughness: 0.1,
    metalness: 0.1,
    transmission: 0.65,
    thickness: 1.2,
    ior: 1.52,
  });

  // Solid Black Shilajit Resin Fill inside
  const resinMat = new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 0.2,
    metalness: 0.1,
  });

  // Machined Gold Screw Cap
  const goldCapMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.2,
    metalness: 0.85,
  });

  // Jar Body
  const jarGroup = new THREE.Group();

  const jarGeo = new THREE.CylinderGeometry(0.85, 0.82, 1.1, 48);
  const jarMesh = new THREE.Mesh(jarGeo, amberGlassMat);
  jarMesh.castShadow = true;
  jarGroup.add(jarMesh);

  // Black Resin Mass visible through glass
  const resinGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.75, 32);
  const resinMesh = new THREE.Mesh(resinGeo, resinMat);
  resinMesh.position.y = -0.12;
  jarGroup.add(resinMesh);

  // Foil Label Band
  const labelGeo = new THREE.CylinderGeometry(0.86, 0.86, 0.45, 48, 1, true);
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.4,
    metalness: 0.4,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  jarGroup.add(labelMesh);

  root.add(jarGroup);

  // Gold Threaded Cap
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.65, 0);

  const capGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.22, 48);
  const capMesh = new THREE.Mesh(capGeo, goldCapMat);
  capMesh.castShadow = true;
  capGroup.add(capMesh);

  // Knurled Cap Ring
  const knurlGeo = new THREE.TorusGeometry(0.87, 0.02, 16, 48);
  const knurlMesh = new THREE.Mesh(knurlGeo, goldCapMat);
  knurlMesh.rotation.x = Math.PI / 2;
  capGroup.add(knurlMesh);

  root.add(capGroup);

  // Mini Golden Dosing Spoon
  const spoonGroup = new THREE.Group();
  spoonGroup.position.set(1.15, -0.2, 0.3);
  spoonGroup.rotation.z = -0.3;

  const handleGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.2, 16);
  const handleMesh = new THREE.Mesh(handleGeo, goldCapMat);
  spoonGroup.add(handleMesh);

  const bowlGeo = new THREE.SphereGeometry(0.12, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.6);
  const bowlMesh = new THREE.Mesh(bowlGeo, goldCapMat);
  bowlMesh.position.set(0, -0.6, 0);
  bowlMesh.rotation.x = Math.PI;
  spoonGroup.add(bowlMesh);

  root.add(spoonGroup);

  explodedParts.push({
    mesh: capGroup,
    originalPos: capGroup.position.clone(),
    explodedPos: new THREE.Vector3(0, 1.4, 0),
  });

  explodedParts.push({
    mesh: spoonGroup,
    originalPos: spoonGroup.position.clone(),
    explodedPos: new THREE.Vector3(1.8, 0.2, 0.5),
  });
}

// 6. Hand-Hammered Pure Ayurvedic Copper Pitcher Model
function buildCopperPitcherModel(
  root: THREE.Group,
  explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]
) {
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb86c38, // Warm reddish burnished copper
    roughness: 0.25,
    metalness: 0.92,
  });

  // Pitcher Body using LatheGeometry (Classic Handcrafted Contours)
  const points: THREE.Vector2[] = [];
  points.push(new THREE.Vector2(0.01, -0.9));
  points.push(new THREE.Vector2(0.55, -0.9));
  points.push(new THREE.Vector2(0.75, -0.5));
  points.push(new THREE.Vector2(0.8, -0.1));
  points.push(new THREE.Vector2(0.65, 0.35));
  points.push(new THREE.Vector2(0.42, 0.7));
  points.push(new THREE.Vector2(0.58, 0.95)); // Flared spout rim
  points.push(new THREE.Vector2(0.52, 0.95)); // Lip thickness

  const pitcherGeo = new THREE.LatheGeometry(points, 48);
  const pitcherMesh = new THREE.Mesh(pitcherGeo, copperMat);
  pitcherMesh.castShadow = true;
  root.add(pitcherMesh);

  // Pitcher Handle
  const handleCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-0.45, 0.8, 0),
    new THREE.Vector3(-0.95, 0.6, 0),
    new THREE.Vector3(-1.0, -0.1, 0),
    new THREE.Vector3(-0.65, -0.4, 0)
  );
  const handleGeo = new THREE.TubeGeometry(handleCurve, 24, 0.06, 12, false);
  const handleMesh = new THREE.Mesh(handleGeo, copperMat);
  root.add(handleMesh);

  // Companion Copper Tumbler
  const tumblerGroup = new THREE.Group();
  tumblerGroup.position.set(1.1, -0.35, 0.4);

  const tumblerPoints: THREE.Vector2[] = [];
  tumblerPoints.push(new THREE.Vector2(0.01, -0.55));
  tumblerPoints.push(new THREE.Vector2(0.32, -0.55));
  tumblerPoints.push(new THREE.Vector2(0.42, 0.2));
  tumblerPoints.push(new THREE.Vector2(0.46, 0.35));

  const tumblerGeo = new THREE.LatheGeometry(tumblerPoints, 32);
  const tumblerMesh = new THREE.Mesh(tumblerGeo, copperMat);
  tumblerMesh.castShadow = true;
  tumblerGroup.add(tumblerMesh);

  root.add(tumblerGroup);

  explodedParts.push({
    mesh: tumblerGroup,
    originalPos: tumblerGroup.position.clone(),
    explodedPos: new THREE.Vector3(1.8, -0.35, 0.6),
  });
}

// 7. Generic Luxury Pedestal Model for Other Products
function buildGenericLuxuryModel(
  root: THREE.Group,
  explodedParts: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodedPos: THREE.Vector3 }[]
) {
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.2,
    metalness: 0.8,
  });

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.2,
    metalness: 0.9,
  });

  // Floating Hexagonal Stage
  const stageGeo = new THREE.CylinderGeometry(1.1, 1.25, 0.2, 6);
  const stageMesh = new THREE.Mesh(stageGeo, obsidianMat);
  stageMesh.position.y = -0.6;
  stageMesh.castShadow = true;
  root.add(stageMesh);

  const goldRingGeo = new THREE.TorusGeometry(1.12, 0.03, 16, 6);
  const goldRingMesh = new THREE.Mesh(goldRingGeo, goldTrimMat);
  goldRingMesh.rotation.x = Math.PI / 2;
  goldRingMesh.position.y = -0.5;
  root.add(goldRingMesh);

  // Floating Crystal Emblem
  const emblemGroup = new THREE.Group();
  emblemGroup.position.set(0, 0.3, 0);

  const crystalGeo = new THREE.OctahedronGeometry(0.7, 0);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.1,
    transmission: 0.85,
    thickness: 1.5,
    ior: 1.6,
  });
  const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
  emblemGroup.add(crystalMesh);

  root.add(emblemGroup);

  explodedParts.push({
    mesh: emblemGroup,
    originalPos: emblemGroup.position.clone(),
    explodedPos: new THREE.Vector3(0, 1.1, 0),
  });
}

// --------------------------------------------------------------------------------
// Procedural Canvas Textures for Dynamic Sharp Displays
// --------------------------------------------------------------------------------

function createScreenCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Elegant Dark Editorial Desktop Wallpaper
    const gradient = ctx.createLinearGradient(0, 0, 1024, 640);
    gradient.addColorStop(0, '#020617');
    gradient.addColorStop(0.5, '#0f172a');
    gradient.addColorStop(1, '#022c22');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 640);

    // Glowing Ambient Aura
    const radial = ctx.createRadialGradient(512, 320, 50, 512, 320, 400);
    radial.addColorStop(0, 'rgba(245, 158, 11, 0.25)');
    radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 1024, 640);

    // Top Menu Bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(0, 0, 1024, 32);

    // Typography & Branding
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 36px serif';
    ctx.fillText('BarhiSelect · macOS Retina Display', 70, 240);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '22px sans-serif';
    ctx.fillText('Apple M3 Silicon · 16GB Unified Architecture', 70, 285);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px monospace';
    ctx.fillText('STATUS: HARDWARE BENCHMARKED · 100% DIRECT AUTHORIZED', 70, 330);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSmartwatchDialTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Dark AMOLED background
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, 512, 512);

    // Outer Activity Ring
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 220, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 220, -Math.PI / 2, Math.PI * 0.75);
    ctx.stroke();

    // Time Digital Clock
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10:42', 256, 240);

    // Date & Heart Rate
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('♥ 142 BPM · VO2 MAX 58', 256, 290);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '20px sans-serif';
    ctx.fillText('BIOMETRIC PULSE · AYURVEDIC INDEX', 256, 330);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
