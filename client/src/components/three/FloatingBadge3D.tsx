import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface FloatingBadge3DProps {
  type?: 'shield' | 'lock' | 'cube';
  size?: number;
  color?: string;
  className?: string;
}

export const FloatingBadge3D: React.FC<FloatingBadge3DProps> = ({
  type = 'shield',
  size = 140,
  color = '#6366f1',
  className = ''
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Geometry based on type
    let mainMesh: THREE.Mesh;
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      emissive: new THREE.Color(color),
      emissiveIntensity: 0.6,
      roughness: 0.15,
      metalness: 0.4,
      transmission: 0.5,
      transparent: true,
      opacity: 0.9
    });

    if (type === 'lock' || type === 'shield') {
      const geo = new THREE.DodecahedronGeometry(1.2, 0);
      mainMesh = new THREE.Mesh(geo, material);
    } else {
      const geo = new THREE.BoxGeometry(1.3, 1.3, 1.3);
      mainMesh = new THREE.Mesh(geo, material);
    }
    group.add(mainMesh);

    // Outer wireframe cage
    const cageGeo = new THREE.IcosahedronGeometry(1.6, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    group.add(cageMesh);

    // Ambient & Point light
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(new THREE.Color(color), 3, 10);
    pointLight.position.set(3, 3, 3);
    scene.add(pointLight);

    let animationId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      group.rotation.y = time * 0.5;
      group.rotation.x = Math.sin(time * 0.8) * 0.2;
      cageMesh.rotation.y = -time * 0.3;
      cageMesh.rotation.z = time * 0.2;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [type, size, color]);

  return (
    <div
      ref={mountRef}
      className={`floating-badge-3d ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    />
  );
};

export default FloatingBadge3D;
