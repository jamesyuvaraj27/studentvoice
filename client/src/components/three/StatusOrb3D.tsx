import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface StatusOrb3DProps {
  status?: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED' | 'SUCCESS';
  size?: number;
  className?: string;
}

export const StatusOrb3D: React.FC<StatusOrb3DProps> = ({
  status = 'SUCCESS',
  size = 180,
  className = ''
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const getColorByStatus = (st: string) => {
    switch (st) {
      case 'RESOLVED':
      case 'SUCCESS':
        return { main: 0x10b981, glow: 0x34d399, name: '#10b981' };
      case 'IN_PROGRESS':
        return { main: 0x3b82f6, glow: 0x60a5fa, name: '#3b82f6' };
      case 'REJECTED':
        return { main: 0xef4444, glow: 0xf87171, name: '#ef4444' };
      case 'PENDING':
      default:
        return { main: 0xf59e0b, glow: 0xfbbf24, name: '#f59e0b' };
    }
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const colors = getColorByStatus(status);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4.5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Inner Glowing Core
    const coreGeo = new THREE.SphereGeometry(1.0, 32, 32);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: colors.main,
      emissive: colors.glow,
      emissiveIntensity: 0.9,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.6,
      transparent: true,
      opacity: 0.9
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Outer Wireframe Halo
    const wireGeo = new THREE.IcosahedronGeometry(1.35, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: colors.glow,
      wireframe: true,
      transparent: true,
      opacity: 0.5
    });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    group.add(wire);

    // Orbiting Ring
    const ringGeo = new THREE.TorusGeometry(1.7, 0.02, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: colors.glow,
      transparent: true,
      opacity: 0.7
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    group.add(ring);

    // Orbiting Sparks
    const sparkCount = 8;
    const sparkGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const sparksGroup = new THREE.Group();

    for (let i = 0; i < sparkCount; i++) {
      const spark = new THREE.Mesh(sparkGeo, sparkMat);
      const theta = (i / sparkCount) * Math.PI * 2;
      spark.position.set(Math.cos(theta) * 1.5, Math.sin(theta) * 0.4, Math.sin(theta) * 1.5);
      sparksGroup.add(spark);
    }
    group.add(sparksGroup);

    // Lights
    const pointLight = new THREE.PointLight(colors.glow, 3, 10);
    pointLight.position.set(2, 2, 3);
    scene.add(pointLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    let animationId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      group.rotation.y = time * 0.4;
      wire.rotation.x = -time * 0.2;
      wire.rotation.z = time * 0.15;

      const pulse = 1 + Math.sin(time * 3) * 0.06;
      core.scale.set(pulse, pulse, pulse);

      ring.rotation.z = time * 0.5;
      sparksGroup.rotation.y = time * 0.8;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      renderer.dispose();
    };
  }, [status, size]);

  return (
    <div
      ref={mountRef}
      className={`status-orb-3d ${className}`}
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

export default StatusOrb3D;
