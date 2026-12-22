'use client';
import { ReactNode, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';

type V3 = [number, number, number];

const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const sdSphere = (x: number, y: number, z: number, cx: number, cy: number, cz: number, r: number) =>
  Math.hypot(x - cx, y - cy, z - cz) - r;

function Float({ at, rot, seed, still, children }: { at: V3; rot: V3; seed: number; still: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || still) return;
    const t = clock.elapsedTime + seed;
    ref.current.position.y = at[1] + Math.sin(t * 1.15) * 0.08;
    ref.current.position.x = at[0] + Math.sin(t * 0.65) * 0.035;
    ref.current.rotation.y = rot[1] + Math.sin(t * 0.5) * 0.12;
  });
  return (
    <group ref={ref} position={at} rotation={rot}>
      {children}
    </group>
  );
}

/** Shared luminous porcelain & crisp titanium/chrome materials */
function useSharedMaterials() {
  return useMemo(() => {
    const enamel = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f7faff'),
      emissive: new THREE.Color('#9bc0ee'),
      emissiveIntensity: 0.03,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.15,
    });

    const chrome = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9cb6d9'),
      metalness: 0.9,
      roughness: 0.18,
      envMapIntensity: 1.25,
    });

    const titanium = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6684ae'),
      metalness: 0.88,
      roughness: 0.24,
      envMapIntensity: 1.2,
    });

    const bracketMetal = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#5a78a4'),
      metalness: 0.85,
      roughness: 0.26,
      envMapIntensity: 1.2,
    });

    // Crisp sky-blue-to-white reflective mirror glass texture matching Image 1
    const mc = document.createElement('canvas');
    mc.width = 256;
    mc.height = 256;
    const ctx = mc.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0.0, '#4f7fb8');
    g.addColorStop(0.32, '#86b4e3');
    g.addColorStop(0.54, '#e6f4ff');
    g.addColorStop(0.74, '#92bee8');
    g.addColorStop(1.0, '#4d7cb5');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    // Soft diagonal glare band
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(-0.65);
    const band = ctx.createLinearGradient(-120, 0, 120, 0);
    band.addColorStop(0, 'rgba(255,255,255,0)');
    band.addColorStop(0.45, 'rgba(255,255,255,0.68)');
    band.addColorStop(0.6, 'rgba(255,255,255,0.08)');
    band.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = band;
    ctx.fillRect(-140, -180, 280, 360);
    ctx.restore();
    const mirrorTex = new THREE.CanvasTexture(mc);
    mirrorTex.colorSpace = THREE.SRGBColorSpace;

    const mirrorGlass = new THREE.MeshPhysicalMaterial({
      map: mirrorTex,
      roughness: 0.05,
      metalness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      side: THREE.DoubleSide,
    });

    return { enamel, chrome, titanium, bracketMetal, mirrorGlass };
  }, []);
}

/** 1. Anatomical Dental Implant (sculpted crown + collar + true helical tapered screw) */
function DentalImplant({ enamel, titanium, chrome, mobile }: { enamel: THREE.Material; titanium: THREE.Material; chrome: THREE.Material; mobile: boolean }) {
  const crown = useMemo(() => {
    const n = mobile ? 28 : 36;
    const mc = new MarchingCubes(n, enamel as THREE.MeshPhysicalMaterial, false, false, mobile ? 18000 : 28000);
    mc.isolation = 0;
    for (let z = 0; z < n; z++) {
      const pz = (z - n / 2) / (n / 2);
      for (let y = 0; y < n; y++) {
        const py = (y - n / 2) / (n / 2);
        const offset = y * n + z * n * n;
        for (let x = 0; x < n; x++) {
          const px = (x - n / 2) / (n / 2);
          // Rounded anatomical molar crown tapering slightly toward collar at bottom
          const t = THREE.MathUtils.clamp((py + 0.55) / 1.1, 0, 1);
          const taper = 0.72 + 0.28 * Math.sin(t * Math.PI * 0.72);
          const bx = Math.abs(px / taper) - 0.24;
          const by = Math.abs(py) - 0.2;
          const bz = Math.abs(pz / taper) - 0.2;
          let d = Math.hypot(Math.max(bx, 0), Math.max(by, 0), Math.max(bz, 0)) + Math.min(Math.max(bx, Math.max(by, bz)), 0) - 0.28;
          // 4 soft rounded cusps
          d = smin(d, sdSphere(px, py, pz, -0.24, 0.28, 0.19, 0.25), 0.16);
          d = smin(d, sdSphere(px, py, pz, 0.24, 0.28, 0.19, 0.25), 0.16);
          d = smin(d, sdSphere(px, py, pz, -0.23, 0.26, -0.19, 0.24), 0.16);
          d = smin(d, sdSphere(px, py, pz, 0.23, 0.26, -0.19, 0.24), 0.16);
          // Soft occlusal dimple
          d = smax(d, -sdSphere(px, py, pz, 0, 0.62, 0, 0.28), 0.16);
          // Flatten base cleanly for collar seat
          d = smax(d, -(py + 0.44), 0.06);
          mc.field[x + offset] = -d;
        }
      }
    }
    mc.update();
    return mc;
  }, [enamel, mobile]);

  const screwThreadGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const turns = 6.2;
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 2 * turns;
      const y = -0.10 - t * 0.72;
      const r = THREE.MathUtils.lerp(0.205, 0.095, t);
      pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 220, 0.026, 8, false);
  }, []);

  return (
    <group>
      {/* Porcelain molar crown */}
      <primitive object={crown} position={[0, 0.42, 0]} scale={[0.78, 0.72, 0.74]} />
      {/* Smooth polished abutment collar */}
      <mesh position={[0, 0.08, 0]} material={chrome}>
        <cylinderGeometry args={[0.255, 0.235, 0.14, 36]} />
      </mesh>
      <mesh position={[0, 0.0, 0]} material={titanium}>
        <cylinderGeometry args={[0.235, 0.205, 0.07, 36]} />
      </mesh>
      {/* Core tapered titanium screw shaft */}
      <mesh position={[0, -0.45, 0]} material={titanium}>
        <cylinderGeometry args={[0.175, 0.078, 0.84, 36]} />
      </mesh>
      {/* True helical spiral screw threads */}
      <mesh geometry={screwThreadGeo} material={chrome} />
      {/* Rounded apex tip */}
      <mesh position={[0, -0.87, 0]} material={titanium}>
        <sphereGeometry args={[0.078, 16, 16]} />
      </mesh>
    </group>
  );
}

/** 2. Sleek Dental Mouth Mirror */
function DentalMirror({ chrome, titanium, mirrorGlass }: { chrome: THREE.Material; titanium: THREE.Material; mirrorGlass: THREE.Material }) {
  return (
    <group>
      {/* Polished beveled chrome rim */}
      <mesh material={chrome}>
        <torusGeometry args={[0.56, 0.058, 20, 64]} />
      </mesh>
      {/* Thin inner crisp rim lip */}
      <mesh position={[0, 0, 0.025]} material={titanium}>
        <torusGeometry args={[0.515, 0.018, 12, 64]} />
      </mesh>
      {/* Reflective luminous mirror glass surface */}
      <mesh position={[0, 0, 0.01]} material={mirrorGlass}>
        <circleGeometry args={[0.52, 64]} />
      </mesh>
      {/* Solid bright backing disc */}
      <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]} material={chrome}>
        <circleGeometry args={[0.555, 64]} />
      </mesh>
      {/* Slender angled neck collar */}
      <mesh position={[0, -0.58, 0]} material={chrome}>
        <sphereGeometry args={[0.056, 16, 16]} />
      </mesh>
      <mesh position={[0, -0.94, 0]} material={chrome}>
        <cylinderGeometry args={[0.036, 0.044, 0.72, 20]} />
      </mesh>
      {/* Tapered cylindrical chrome handle */}
      <mesh position={[0, -1.96, 0]} material={chrome}>
        <cylinderGeometry args={[0.092, 0.068, 1.45, 24]} />
      </mesh>
      <mesh position={[0, -1.24, 0]} material={titanium}>
        <cylinderGeometry args={[0.048, 0.092, 0.14, 24]} />
      </mesh>
    </group>
  );
}

/** 3. Three Anatomical Teeth with Detailed Silver Orthodontic Brackets & Archwire */
function DentalBraces({ enamel, chrome, bracketMetal }: { enamel: THREE.Material; chrome: THREE.Material; bracketMetal: THREE.Material }) {
  const toothGeo = useMemo(() => {
    const s = new THREE.Shape();
    // Classic rounded double-lobed molar/premolar front silhouette
    s.moveTo(-0.22, -0.14);
    s.quadraticCurveTo(-0.27, 0.04, -0.23, 0.19);
    s.quadraticCurveTo(-0.18, 0.28, -0.08, 0.27);
    s.quadraticCurveTo(0.0, 0.22, 0.08, 0.27);
    s.quadraticCurveTo(0.18, 0.28, 0.23, 0.19);
    s.quadraticCurveTo(0.27, 0.04, 0.22, -0.14);
    s.quadraticCurveTo(0.14, -0.25, 0.0, -0.25);
    s.quadraticCurveTo(-0.14, -0.25, -0.22, -0.14);

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.085,
      bevelSize: 0.065,
      bevelSegments: 6,
      curveSegments: 24,
    });
    g.center();
    return g;
  }, []);

  const wireGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, -0.02, 0.18),
      new THREE.Vector3(-0.56, 0.0, 0.275),
      new THREE.Vector3(0.0, 0.01, 0.30),
      new THREE.Vector3(0.56, 0.0, 0.275),
      new THREE.Vector3(0.92, -0.02, 0.18),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.022, 10, false);
  }, []);

  return (
    <group>
      {[-0.56, 0, 0.56].map((x, idx) => {
        const z = idx === 1 ? 0.025 : 0;
        const rotY = idx === 0 ? 0.12 : idx === 2 ? -0.12 : 0;
        return (
          <group key={x} position={[x, 0, z]} rotation={[0, rotY, 0]}>
            {/* Sculpted porcelain tooth */}
            <mesh geometry={toothGeo} material={enamel} />
            {/* Bracket base pad */}
            <mesh position={[0, -0.01, 0.215]} material={bracketMetal}>
              <boxGeometry args={[0.24, 0.22, 0.05]} />
            </mesh>
            {/* 4 Corner tie-wings for authentic braces look */}
            {[-0.07, 0.07].map((wx) =>
              [-0.065, 0.065].map((wy) => (
                <mesh key={`${wx}-${wy}`} position={[wx, wy - 0.01, 0.255]} material={chrome}>
                  <boxGeometry args={[0.075, 0.075, 0.055]} />
                </mesh>
              ))
            )}
            {/* Center recessed slot bar */}
            <mesh position={[0, -0.01, 0.245]} material={bracketMetal}>
              <boxGeometry args={[0.21, 0.06, 0.035]} />
            </mesh>
          </group>
        );
      })}
      {/* Smooth curved silver orthodontic archwire passing through all bracket slots */}
      <mesh geometry={wireGeo} material={chrome} />
    </group>
  );
}

/** 4. Continuous Translucent U-Shaped Clear Aligner Tray (with individual scalloped tooth sockets!) */
function ClearAligner() {
  const alignerData = useMemo(() => {
    const segU = 128; // around the horseshoe arch
    const segV = 22;  // cross-section profile of tray wall
    const teethCount = 12;

    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segU; i++) {
      const u = i / segU; // 0..1 from left molar -> incisors -> right molar
      const t = u * 2 - 1; // -1..1

      // Smooth parabolic U-shaped dental arch curve
      const cx = Math.sin(t * Math.PI * 0.48) * 1.02;
      const cz = -Math.cos(t * Math.PI * 0.56) * 0.96 + 0.35;

      // Tangent along the arch
      const dt = 0.005;
      const t2 = Math.min(1, t + dt);
      const cx2 = Math.sin(t2 * Math.PI * 0.48) * 1.02;
      const cz2 = -Math.cos(t2 * Math.PI * 0.56) * 0.96 + 0.35;
      const tx = cx2 - cx;
      const tz = cz2 - cz;
      const tLen = Math.hypot(tx, tz) || 1;
      // Outward normal in XZ plane
      const nx = tz / tLen;
      const nz = -tx / tLen;

      // Scalloped tooth-bump modulation (creates individual clear tooth molds along the tray!)
      const toothPhase = u * teethCount;
      const scallop = Math.pow(Math.abs(Math.sin(toothPhase * Math.PI)), 0.55);
      // Slight tapering width: molars slightly wider than front incisors
      const archHalfWidth = 0.145 + Math.abs(t) * 0.045;
      // Soft taper at the two very ends of the tray
      const endFade = Math.sin(Math.min(1, Math.min(u, 1 - u) * 8) * Math.PI * 0.5);
      const wallHeight = (0.20 + scallop * 0.045) * (0.6 + 0.4 * endFade);

      for (let j = 0; j <= segV; j++) {
        const v = j / segV; // 0 = inner rim, 0.5 = top dome, 1 = outer rim
        const theta = Math.PI * v; // 0..PI inverted U arch cross section
        const localR = -Math.cos(theta) * (archHalfWidth + scallop * 0.028);
        const localY = Math.sin(theta) * wallHeight - 0.09;

        const px = cx + nx * localR;
        const py = localY;
        const pz = cz + nz * localR;
        positions.push(px, py, pz);

        const nrmX = nx * (-Math.cos(theta));
        const nrmY = Math.sin(theta);
        const nrmZ = nz * (-Math.cos(theta));
        const nLen = Math.hypot(nrmX, nrmY, nrmZ) || 1;
        normals.push(nrmX / nLen, nrmY / nLen, nrmZ / nLen);

        uvs.push(u * teethCount, v);
      }
    }

    const ring = segV + 1;
    for (let i = 0; i < segU; i++) {
      for (let j = 0; j < segV; j++) {
        const a = i * ring + j;
        const b = a + 1;
        const c = a + ring;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    // Crisp translucent icy glass shader with bright Fresnel edges & tooth seam highlights
    const mat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec2 vUv;
        void main() {
          float ndv = abs(dot(vNormal, vViewDir));
          float fresnel = pow(1.0 - ndv, 2.2);

          // Subtle crisp frosted white seams between tooth molds
          float toothFrac = abs(fract(vUv.x) - 0.5) * 2.0;
          float seam = smoothstep(0.76, 0.98, toothFrac) * 0.45;

          // Bright rim along bottom edge of the aligner tray
          float rimEdge = smoothstep(0.12, 0.0, vUv.y) + smoothstep(0.88, 1.0, vUv.y);

          // Glossy specular sheen band
          vec3 lightDir = normalize(vec3(-0.5, 0.8, 0.6));
          vec3 halfVec = normalize(lightDir + vViewDir);
          float spec = pow(max(dot(vNormal, halfVec), 0.0), 42.0);

          vec3 baseCol = vec3(0.62, 0.78, 0.96);
          vec3 edgeCol = vec3(1.0, 1.0, 1.0);
          vec3 col = mix(baseCol, edgeCol, clamp(fresnel * 1.15 + seam * 1.1 + rimEdge * 0.8 + spec * 1.3, 0.0, 1.0));

          float alpha = clamp(0.28 + fresnel * 0.62 + seam * 0.42 + rimEdge * 0.42 + spec * 0.75, 0.22, 0.94);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    return { geo, mat };
  }, []);

  return (
    <group>
      <mesh geometry={alignerData.geo} material={alignerData.mat} />
    </group>
  );
}

export default function DentalAccessories({ reducedMotion: still = false, mobile = false }: { reducedMotion?: boolean; mobile?: boolean }) {
  const mats = useSharedMaterials();

  return (
    <>
      {/* Top-left: Dental Implant */}
      <Float at={[-2.52, 2.08, -0.05]} rot={[0.16, 0.25, 0.34]} seed={0} still={still}>
        <DentalImplant enamel={mats.enamel} titanium={mats.titanium} chrome={mats.chrome} mobile={mobile} />
      </Float>

      {/* Top-right: Reflective Dental Mouth Mirror */}
      <Float at={[1.82, 2.38, -0.78]} rot={[0.08, -0.34, -0.44]} seed={2} still={still}>
        <DentalMirror chrome={mats.chrome} titanium={mats.titanium} mirrorGlass={mats.mirrorGlass} />
      </Float>

      {/* Mid-right: Three Anatomical Teeth with Braces */}
      <Float at={[2.38, 0.42, 0.36]} rot={[0.1, -0.26, 0.30]} seed={4} still={still}>
        <DentalBraces enamel={mats.enamel} chrome={mats.chrome} bracketMetal={mats.bracketMetal} />
      </Float>

      {/* Bottom-right: Continuous Translucent U-Shaped Clear Aligner Tray */}
      <Float at={[1.82, -1.16, 0.78]} rot={[0.42, 2.68, -0.18]} seed={6} still={still}>
        <ClearAligner />
      </Float>
    </>
  );
}
