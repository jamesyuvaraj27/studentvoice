import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface MetricItem {
  label: string;
  value: number;
  max: number;
  color: string;
}

interface Dashboard3DMetricsProps {
  metrics?: MetricItem[];
  className?: string;
}

export const Dashboard3DMetrics: React.FC<Dashboard3DMetricsProps> = ({
  metrics = [
    { label: 'Total', value: 75, max: 100, color: '#6366f1' },
    { label: 'Pending', value: 45, max: 100, color: '#f59e0b' },
    { label: 'In Progress', value: 60, max: 100, color: '#38bdf8' },
    { label: 'Resolved', value: 90, max: 100, color: '#10b981' }
  ],
  className = ''
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 3.5, 7.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Glowing base pedestal grid
    const baseGeo = new THREE.CylinderGeometry(3.6, 3.8, 0.2, 32);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.4,
      metalness: 0.8
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -1;
    rootGroup.add(baseMesh);

    // Outer glow ring
    const ringGeo = new THREE.TorusGeometry(3.8, 0.04, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x6366f1 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.9;
    rootGroup.add(ring);

    // Create 3D Holographic Bars for each metric
    const bars: THREE.Mesh[] = [];
    const count = metrics.length;
    const spacing = 1.4;
    const startX = -((count - 1) * spacing) / 2;

    const barHeights: number[] = [];

    metrics.forEach((m, idx) => {
      const barHeight = Math.max(0.4, (m.value / m.max) * 2.2);
      barHeights.push(barHeight);
      const barGeo = new THREE.BoxGeometry(0.7, barHeight, 0.7);
      
      const barMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(m.color),
        emissive: new THREE.Color(m.color),
        emissiveIntensity: 0.5,
        transmission: 0.6,
        opacity: 0.9,
        transparent: true,
        roughness: 0.1,
        metalness: 0.3
      });

      const barMesh = new THREE.Mesh(barGeo, barMat);
      barMesh.position.set(startX + idx * spacing, -0.9 + barHeight / 2, 0);
      rootGroup.add(barMesh);
      bars.push(barMesh);

      // Wireframe overlay for holo cyber effect
      const wireframeGeo = new THREE.EdgesGeometry(barGeo);
      const wireframeMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2, transparent: true, opacity: 0.8 });
      const wireframe = new THREE.LineSegments(wireframeGeo, wireframeMat);
      barMesh.add(wireframe);

      // Floating diamond tip
      const diamondGeo = new THREE.OctahedronGeometry(0.18);
      const diamondMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const diamond = new THREE.Mesh(diamondGeo, diamondMat);
      diamond.position.set(0, barHeight / 2 + 0.35, 0);
      barMesh.add(diamond);
    });

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const light1 = new THREE.PointLight(0x6366f1, 4, 20);
    light1.position.set(3, 5, 4);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x38bdf8, 3, 20);
    light2.position.set(-3, -2, 4);
    scene.add(light2);

    // Mouse rotation
    let mouseX = 0;
    let targetMouseX = 0;

    const onPointerMove = (e: MouseEvent) => {
      const rect = mount.getBoundingClientRect();
      targetMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 1.2;
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });

    const handleResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let animationId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      mouseX += (targetMouseX - mouseX) * 0.05;
      rootGroup.rotation.y = time * 0.15 + mouseX;

      bars.forEach((bar, i) => {
        const bh = barHeights[i] || 1;
        bar.position.y = -0.9 + bh / 2 + Math.sin(time * 2 + i) * 0.06;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      baseGeo.dispose();
      baseMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [metrics]);

  return (
    <div
      ref={mountRef}
      className={`dashboard-3d-metrics ${className}`}
      style={{
        width: '100%',
        height: '220px',
        position: 'relative',
        cursor: 'grab'
      }}
    />
  );
};

export default Dashboard3DMetrics;
