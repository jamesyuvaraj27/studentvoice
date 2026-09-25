import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface CyberGrid3DProps {
  className?: string;
  gridColor?: string;
}

export const CyberGrid3D: React.FC<CyberGrid3DProps> = ({
  className = '',
  gridColor = '#4f46e5'
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#070913', 0.0035);

    const camera = new THREE.PerspectiveCamera(
      60,
      mount.clientWidth / mount.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 4, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Infinite Moving Grid Plane
    const size = 120;
    const divisions = 60;
    const gridHelper = new THREE.GridHelper(size, divisions, new THREE.Color(gridColor), new THREE.Color(0x1e1b4b));
    gridHelper.position.y = -2.5;
    scene.add(gridHelper);

    // Ceiling inverted subtle grid
    const topGrid = new THREE.GridHelper(size, divisions, new THREE.Color(0x38bdf8), new THREE.Color(0x0f172a));
    topGrid.position.y = 8;
    scene.add(topGrid);

    // Ambient floating cyber particles
    const particleCount = 200;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 40;
      particlePositions[i + 1] = Math.random() * 10 - 2;
      particlePositions[i + 2] = (Math.random() - 0.5) * 40;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.12,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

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
      const elapsedTime = clock.getElapsedTime();

      // Infinite scroll effect
      gridHelper.position.z = (elapsedTime * 2.5) % (size / divisions);
      topGrid.position.z = (elapsedTime * 2.5) % (size / divisions);

      particles.rotation.y = elapsedTime * 0.03;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      gridHelper.dispose();
      topGrid.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, [gridColor]);

  return (
    <div
      ref={mountRef}
      className={`cyber-grid-3d ${className}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0
      }}
    />
  );
};

export default CyberGrid3D;
