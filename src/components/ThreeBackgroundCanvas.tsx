import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const ThreeBackgroundCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.z = 18;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    // Ambient & Point Lighting for glowing 3D objects
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const orangePoint = new THREE.PointLight(0xf97316, 2.5, 40);
    orangePoint.position.set(10, 10, 8);
    scene.add(orangePoint);

    const amberPoint = new THREE.PointLight(0xfbbf24, 1.8, 35);
    amberPoint.position.set(-10, -8, 5);
    scene.add(amberPoint);

    // Floating 3D Geometric Objects (Prisms, Rings, Octahedrons, Icosahedrons)
    const objectsGroup = new THREE.Group();
    scene.add(objectsGroup);

    const geometries = [
      new THREE.OctahedronGeometry(0.7, 0),
      new THREE.TorusGeometry(0.65, 0.12, 8, 24),
      new THREE.IcosahedronGeometry(0.6, 0),
      new THREE.TetrahedronGeometry(0.75, 0),
    ];

    const materials = [
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        roughness: 0.25,
        metalness: 0.8,
        transparent: true,
        opacity: 0.45,
      }),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.3,
        metalness: 0.9,
        transparent: true,
        opacity: 0.4,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.2,
        metalness: 0.7,
        transparent: true,
        opacity: 0.3,
      }),
    ];

    interface FloatingObject {
      mesh: THREE.Mesh;
      baseX: number;
      baseY: number;
      baseZ: number;
      speedX: number;
      speedY: number;
      speedZ: number;
      rotX: number;
      rotY: number;
      rotZ: number;
    }

    const floatingObjects: FloatingObject[] = [];
    const count = 18;

    for (let i = 0; i < count; i++) {
      const geo = geometries[i % geometries.length];
      const mat = materials[i % materials.length];
      const mesh = new THREE.Mesh(geo, mat);

      const x = (Math.random() - 0.5) * 36;
      const y = (Math.random() - 0.5) * 24;
      const z = (Math.random() - 0.5) * 16 - 2;

      mesh.position.set(x, y, z);
      const scale = 0.5 + Math.random() * 0.9;
      mesh.scale.set(scale, scale, scale);
      objectsGroup.add(mesh);

      floatingObjects.push({
        mesh,
        baseX: x,
        baseY: y,
        baseZ: z,
        speedX: 0.2 + Math.random() * 0.4,
        speedY: 0.2 + Math.random() * 0.4,
        speedZ: 0.1 + Math.random() * 0.3,
        rotX: (Math.random() - 0.5) * 0.015,
        rotY: (Math.random() - 0.5) * 0.02,
        rotZ: (Math.random() - 0.5) * 0.015,
      });
    }

    // Instanced Particles for Deep Ambient Stardust
    const particleCount = 90;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const c1 = new THREE.Color(0xf97316);
    const c2 = new THREE.Color(0xfbbf24);
    const c3 = new THREE.Color(0xffffff);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      const rand = Math.random();
      const color = rand < 0.45 ? c1 : rand < 0.8 ? c2 : c3;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Mouse parallax tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetCameraX = 0;
    let targetCameraY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
      targetCameraX = mouseX * 2.2;
      targetCameraY = mouseY * 1.5;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Scroll parallax tracking
    let scrollY = 0;
    const handleScroll = () => {
      scrollY = window.scrollY || window.pageYOffset;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const render = () => {
      animId = requestAnimationFrame(render);
      const elapsed = clock.getElapsedTime();

      // Smooth camera parallax
      camera.position.x += (targetCameraX - camera.position.x) * 0.04;
      camera.position.y += (targetCameraY - (scrollY * 0.003) - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      // Rotate floating geometric objects
      floatingObjects.forEach((obj) => {
        obj.mesh.rotation.x += obj.rotX;
        obj.mesh.rotation.y += obj.rotY;
        obj.mesh.rotation.z += obj.rotZ;

        obj.mesh.position.y = obj.baseY + Math.sin(elapsed * obj.speedY) * 1.2;
        obj.mesh.position.x = obj.baseX + Math.cos(elapsed * obj.speedX) * 0.8;
      });

      // Subtle particle rotation
      particles.rotation.y = elapsed * 0.02;
      particles.rotation.x = elapsed * 0.01;

      renderer.render(scene, camera);
    };

    render();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);

      if (container && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      scene.clear();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden opacity-60"
    />
  );
};
