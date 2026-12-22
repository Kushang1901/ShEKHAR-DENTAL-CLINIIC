'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Generates a radial luminous ice-white & sky-blue top texture
 * for the stepped circular pedestal (matching Image 1).
 */
function usePedestalTopTexture() {
  return useMemo(() => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const cx = size / 2;

    // Luminous white-blue center glow fading into crisp ice-blue outer rim
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0.0, '#c2e8ff');
    grad.addColorStop(0.26, '#e2f4ff');
    grad.addColorStop(0.45, '#f4f9ff');
    grad.addColorStop(0.70, '#e3f0ff');
    grad.addColorStop(0.90, '#d2e6ff');
    grad.addColorStop(1.0, '#c6e0fc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle soft glowing concentric halo rings painted into the surface
    const rings = [0.36, 0.56, 0.78];
    rings.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cx, cx * r, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 2 ? 'rgba(130, 210, 255, 0.65)' : 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = idx === 2 ? 12 : 8;
      ctx.shadowColor = '#78d8ff';
      ctx.shadowBlur = idx === 2 ? 18 : 14;
      ctx.stroke();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

export default function DentalPlatform({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const pulseRef = useRef<THREE.MeshBasicMaterial>(null);
  const topTex = usePedestalTopTexture();

  useFrame(({ clock }) => {
    if (!pulseRef.current || reducedMotion) return;
    pulseRef.current.opacity = 0.72 + Math.sin(clock.elapsedTime * 1.4) * 0.14;
  });

  return (
    <group position={[-0.22, -2.18, -0.05]} rotation={[0.07, 0, 0]}>
      {/* === LOWER WIDE BASE DISC === */}
      {/* Luminous outer glowing rim halo */}
      <mesh position={[0, -0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.32, 2.98, 96]} />
        <meshBasicMaterial
          color="#5ecaff"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Main wide base cylinder */}
      <mesh position={[0, -0.26, 0]}>
        <cylinderGeometry args={[2.52, 2.58, 0.15, 96]} />
        <meshPhysicalMaterial
          color="#c8dcf5"
          emissive="#7db2ea"
          emissiveIntensity={0.04}
          roughness={0.22}
          metalness={0.12}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Crisp bright white-cyan neon ring wrapping the outer edge of the lower base */}
      <mesh position={[0, -0.185, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.52, 0.042, 16, 128]} />
        <meshBasicMaterial color="#e6faff" toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.185, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.52, 0.105, 14, 128]} />
        <meshBasicMaterial
          color="#4cc6ff"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* === UPPER MAIN STEPPED DISC === */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[1.96, 2.02, 0.28, 96]} />
        <meshPhysicalMaterial
          color="#d2e4fa"
          emissive="#98c2f0"
          emissiveIntensity={0.03}
          roughness={0.2}
          metalness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.09}
        />
      </mesh>

      {/* Top surface with soft luminous radial gradient & subtle painted glow */}
      <mesh position={[0, 0.123, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.95, 96]} />
        <meshBasicMaterial map={topTex} toneMapped={false} />
      </mesh>

      {/* Crisp glowing cyan-blue seam ring where upper disc meets lower base */}
      <mesh position={[0, -0.155, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.02, 0.032, 12, 128]} />
        <meshBasicMaterial color="#7ae2ff" toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.155, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.02, 0.085, 12, 128]} />
        <meshBasicMaterial
          color="#42c0ff"
          transparent
          opacity={0.38}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Three crisp luminous concentric white-cyan rings on the top surface */}
      <mesh position={[0, 0.132, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.88, 0.026, 12, 128]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.132, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.24, 0.026, 12, 128]} />
        <meshBasicMaterial ref={pulseRef} color="#e8fcff" transparent opacity={0.82} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.132, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.022, 12, 128]} />
        <meshBasicMaterial color="#d2f4ff" transparent opacity={0.9} toneMapped={false} />
      </mesh>

      {/* Soft cool blue contact reflection directly beneath the molar roots */}
      <mesh position={[0, 0.134, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.92, 64]} />
        <meshBasicMaterial
          color="#80cbff"
          transparent
          opacity={0.22}
          blending={THREE.NormalBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
