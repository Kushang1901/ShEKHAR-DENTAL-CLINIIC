'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DentalParticlesProps {
  count?: number;
  reducedMotion?: boolean;
}

/**
 * Subtle, delicate floating luminous micro-sparkles for airy clinical depth.
 */
export default function DentalParticles({
  count = 22,
  reducedMotion = false,
}: DentalParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + (i % 5) * 0.45;
      const radius = 2.15 + ((i * 17) % 100) / 52;
      const y = (((i * 23) % 100) / 100 - 0.5) * 3.9;
      const speed = 0.22 + ((i * 13) % 10) * 0.035;
      const scale = 0.011 + ((i * 7) % 8) * 0.0022;
      const phase = i * 0.8;
      return { angle, radius, y, speed, scale, phase };
    });
  }, [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const a = p.angle + t * p.speed * 0.2;
      dummy.position.set(
        Math.cos(a) * p.radius,
        p.y + Math.sin(t * p.speed + p.phase) * 0.16,
        Math.sin(a) * p.radius * 0.65
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial
        color="#e6f6ff"
        transparent
        opacity={0.55}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}
