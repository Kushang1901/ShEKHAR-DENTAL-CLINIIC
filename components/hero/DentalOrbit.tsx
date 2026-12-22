'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const orbitVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const orbitFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // Two bright comet/streak pulses traveling smoothly around the orbital ring
    float u1 = fract(vUv.x - uTime * uSpeed);
    float u2 = fract(vUv.x - uTime * uSpeed + 0.52);

    float streak1 = smoothstep(0.0, 0.06, u1) * smoothstep(0.38, 0.06, u1);
    float streak2 = smoothstep(0.0, 0.05, u2) * smoothstep(0.28, 0.05, u2);
    float pulse = max(streak1, streak2 * 0.85);

    // Core intensity + subtle rim softness
    float rim = pow(1.0 - abs(dot(vNormal, vViewDir)), 0.35);
    vec3 col = mix(uColorA, uColorB, pulse * 0.85);
    col = mix(col, vec3(1.0, 1.0, 1.0), pow(pulse, 1.8) * 0.9);

    float alpha = (0.36 + pulse * 0.64) * uOpacity * (0.65 + 0.35 * rim);
    gl_FragColor = vec4(col, alpha);
  }
`;

const haloFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float u1 = fract(vUv.x - uTime * uSpeed);
    float u2 = fract(vUv.x - uTime * uSpeed + 0.52);
    float streak1 = smoothstep(0.0, 0.08, u1) * smoothstep(0.42, 0.08, u1);
    float streak2 = smoothstep(0.0, 0.07, u2) * smoothstep(0.32, 0.07, u2);
    float pulse = max(streak1, streak2 * 0.85);

    float fresnel = abs(dot(vNormal, vViewDir));
    float softEdge = pow(fresnel, 1.8);
    float alpha = softEdge * (0.14 + pulse * 0.42) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function GlowRing({
  r,
  tilt,
  yaw,
  speed,
  coreTube,
  haloTube,
  opacity,
  still,
}: {
  r: number;
  tilt: number;
  yaw: number;
  speed: number;
  coreTube: number;
  haloTube: number;
  opacity: number;
  still: boolean;
}) {
  const coreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: orbitVert,
        fragmentShader: orbitFrag,
        uniforms: {
          uTime: { value: 0.15 },
          uSpeed: { value: speed },
          uOpacity: { value: opacity },
          uColorA: { value: new THREE.Color('#34bfff') },
          uColorB: { value: new THREE.Color('#d8f6ff') },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [speed, opacity]
  );

  const haloMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: orbitVert,
        fragmentShader: haloFrag,
        uniforms: {
          uTime: { value: 0.15 },
          uSpeed: { value: speed },
          uOpacity: { value: opacity * 0.9 },
          uColor: { value: new THREE.Color('#53cfff') },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [speed, opacity]
  );

  useFrame((_, dt) => {
    if (still) return;
    coreMat.uniforms.uTime.value += dt;
    haloMat.uniforms.uTime.value += dt;
  });

  return (
    <group rotation={[tilt, yaw, 0]}>
      {/* Wide soft cyan aura */}
      <mesh material={haloMat}>
        <torusGeometry args={[r, haloTube, 16, 180]} />
      </mesh>
      {/* Crisp luminous inner cyan-white core ribbon */}
      <mesh material={coreMat}>
        <torusGeometry args={[r, coreTube, 14, 180]} />
      </mesh>
      {/* Subtle razor-thin crisp base ring so the orbit stays defined everywhere */}
      <mesh>
        <torusGeometry args={[r, coreTube * 0.42, 10, 180]} />
        <meshBasicMaterial color="#7be0ff" transparent opacity={0.55 * opacity} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function DentalOrbit({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current || reducedMotion) return;
    const t = clock.elapsedTime;
    groupRef.current.rotation.z = 0.34 + Math.sin(t * 0.35) * 0.02;
  });

  return (
    <group ref={groupRef} position={[-0.22, 0.32, 0.04]} rotation={[0.04, 0, 0.34]}>
      <GlowRing
        r={3.05}
        tilt={-1.26}
        yaw={0.04}
        speed={0.08}
        coreTube={0.038}
        haloTube={0.145}
        opacity={0.95}
        still={reducedMotion}
      />
      <GlowRing
        r={2.80}
        tilt={-1.31}
        yaw={-0.05}
        speed={-0.06}
        coreTube={0.026}
        haloTube={0.105}
        opacity={0.82}
        still={reducedMotion}
      />
    </group>
  );
}
