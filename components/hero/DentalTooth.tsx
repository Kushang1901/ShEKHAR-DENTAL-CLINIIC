'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';

const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

function sdSphere(px: number, py: number, pz: number, cx: number, cy: number, cz: number, r: number) {
  return Math.hypot(px - cx, py - cy, pz - cz) - r;
}

function sdCapsule(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  ra: number, rb: number
) {
  const pax = px - ax, pay = py - ay, paz = pz - az;
  const bax = bx - ax, bay = by - ay, baz = bz - az;
  const lenSq = bax * bax + bay * bay + baz * baz;
  const t = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / lenSq));
  const dx = pax - bax * t;
  const dy = pay - bay * t;
  const dz = paz - baz * t;
  return Math.hypot(dx, dy, dz) - (ra + (rb - ra) * t);
}

/**
 * Sleek anatomical molar SDF matching the reference image:
 * - Full luminous rounded crown flowing gracefully downward without awkward neck pinching
 * - Four soft natural rounded cusps (two prominent front/back pairs) with a smooth central occlusal valley
 * - Two sleek, gently curved, tapered roots pointing slightly inward/downward with soft rounded tips
 */
function molarSDF(x: number, y: number, z: number): number {
  // Subtle organic taper: widest around the mid-crown, gracefully tapering downward
  const crownT = THREE.MathUtils.clamp((y + 0.15) / 0.72, 0, 1);
  const widthScale = 0.88 + 0.14 * Math.sin(crownT * Math.PI * 0.85);
  const sx = x / widthScale;
  const sz = z / (0.86 + 0.14 * crownT);

  // Main smooth rounded crown body (ellipsoid-like super-rounded box)
  const bx = Math.abs(sx) - 0.25;
  const by = Math.abs(y - 0.28) - 0.24;
  const bz = Math.abs(sz) - 0.19;
  let d =
    Math.hypot(Math.max(bx, 0), Math.max(by, 0), Math.max(bz, 0)) +
    Math.min(Math.max(bx, Math.max(by, bz)), 0) -
    0.29;

  // Four smooth organic cusps on the chewing surface
  d = smin(d, sdSphere(x, y, z, -0.25, 0.50, 0.18, 0.265), 0.18);
  d = smin(d, sdSphere(x, y, z, 0.26, 0.51, 0.18, 0.265), 0.18);
  d = smin(d, sdSphere(x, y, z, -0.24, 0.49, -0.18, 0.255), 0.18);
  d = smin(d, sdSphere(x, y, z, 0.25, 0.50, -0.18, 0.255), 0.18);

  // Gentle soft dimple/valley on the occlusal surface
  const groove = sdSphere(x, y, z, 0.0, 0.84, 0.0, 0.30);
  d = smax(d, -groove, 0.16);

  // Slight front/back vertical dimple in middle of crown for anatomical fullness
  const frontGroove = sdCapsule(x, y, z, 0, 0.55, 0.58, 0, 0.12, 0.58, 0.16, 0.14);
  d = smax(d, -frontGroove, 0.15);

  // Smooth sleek tapered roots flowing straight down with a gentle graceful curve (no outward knee!)
  // Left root slightly longer/fuller, right root gracefully curved inward at tip
  const leftRootUpper = sdCapsule(x, y, z, -0.23, 0.12, 0.01, -0.28, -0.34, 0.0, 0.295, 0.195);
  const leftRootLower = sdCapsule(x, y, z, -0.28, -0.34, 0.0, -0.24, -0.78, 0.01, 0.195, 0.068);
  const leftRoot = smin(leftRootUpper, leftRootLower, 0.12);

  const rightRootUpper = sdCapsule(x, y, z, 0.23, 0.12, -0.01, 0.27, -0.34, -0.02, 0.29, 0.19);
  const rightRootLower = sdCapsule(x, y, z, 0.27, -0.34, -0.02, 0.21, -0.79, 0.0, 0.19, 0.068);
  const rightRoot = smin(rightRootUpper, rightRootLower, 0.12);

  // Clean smooth bifurcation arch between the two roots (no protruding inner bump)
  const roots = smin(leftRoot, rightRoot, 0.085);
  d = smin(d, roots, 0.22);

  // Softly carve out the clean arched furcation (gap between roots only — well below the crown!)
  const archGap = sdCapsule(x, y, z, 0.0, -0.34, 0.25, 0.0, -0.34, -0.25, 0.125, 0.125);
  d = smax(d, -archGap, 0.09);

  return d;
}

export default function DentalTooth({ reducedMotion = false, mobile = false }: { reducedMotion?: boolean; mobile?: boolean }) {
  const ref = useRef<THREE.Group>(null);

  const tooth = useMemo(() => {
    const n = mobile ? 56 : 72;
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f7faff'),
      emissive: new THREE.Color('#9bc0ee'),
      emissiveIntensity: 0.03,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.92,
      envMapIntensity: 1.15,
    });

    const mc = new MarchingCubes(n, mat, false, false, mobile ? 75000 : 120000);
    mc.isolation = 0;

    for (let z = 0; z < n; z++) {
      const pz = (z - n / 2) / (n / 2);
      for (let y = 0; y < n; y++) {
        const py = (y - n / 2) / (n / 2);
        const offset = y * n + z * n * n;
        for (let x = 0; x < n; x++) {
          const px = (x - n / 2) / (n / 2);
          mc.field[x + offset] = -molarSDF(px, py, pz);
        }
      }
    }
    mc.update();
    return mc;
  }, [mobile]);

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) return;
    const t = clock.elapsedTime;
    ref.current.position.y = 0.26 + Math.sin(t * 1.05) * 0.07;
    ref.current.rotation.y = -0.28 + Math.sin(t * 0.42) * 0.16;
  });

  return (
    <group ref={ref} position={[-0.22, 0.26, 0]} rotation={[0.06, -0.28, 0.02]}>
      <primitive object={tooth} scale={[2.42, 2.52, 2.38]} />
    </group>
  );
}
