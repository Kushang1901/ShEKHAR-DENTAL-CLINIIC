'use client';
import { Component, ReactNode, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import DentalTooth from './DentalTooth';
import DentalOrbit from './DentalOrbit';
import DentalPlatform from './DentalPlatform';
import DentalParticles from './DentalParticles';
import DentalAccessories from './DentalAccessories';

/** Adapts camera distance smoothly to viewport aspect ratio so nothing ever clips on Android, iOS, tablet, or Windows */
function ResponsiveCamera({ mobile }: { mobile: boolean }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const targetZ = aspect < 0.9 ? 17.8 : mobile ? 16.5 : aspect < 1.05 ? 16.0 : 15.2;
    camera.position.set(0, 0.3, targetZ);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, mobile]);
  return null;
}

function Scene({ mobile, still }: { mobile: boolean; still: boolean }) {
  return (
    <group position={[-0.08, -0.04, 0]} scale={mobile ? 0.96 : 1.08}>
      <DentalTooth reducedMotion={still} mobile={mobile} />
      <DentalOrbit reducedMotion={still} />
      <DentalPlatform reducedMotion={still} />
      <DentalAccessories reducedMotion={still} mobile={mobile} />
      {!mobile && <DentalParticles count={20} reducedMotion={still} />}
    </group>
  );
}

const Fallback = () => <div className="dental-hero-fallback" aria-hidden="true">🦷</div>;
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <Fallback /> : this.props.children; }
}

export default function DentalHero3D() {
  const [mobile, setMobile] = useState(false);
  const [still, setStill] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const m = window.matchMedia('(max-width: 1024px)');
    const r = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { setMobile(m.matches); setStill(r.matches); };
    sync();
    m.addEventListener('change', sync);
    r.addEventListener('change', sync);
    return () => { m.removeEventListener('change', sync); r.removeEventListener('change', sync); };
  }, []);

  if (contextLost) return <Fallback />;

  return (
    <Boundary>
      <Canvas
        dpr={[1, mobile ? 1.5 : 2]}
        camera={{ position: [0, 0.3, 15.2], fov: 29 }}
        style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'pan-y' }}
        gl={{
          antialias: !mobile,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          stencil: false,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const onRestored = () => setContextLost(false);
          canvas.addEventListener('webglcontextlost', onLost, false);
          canvas.addEventListener('webglcontextrestored', onRestored, false);
        }}
      >
        <ResponsiveCamera mobile={mobile} />

        {/* Balanced clinical lighting: crisp pure white highlights + soft cool steel-blue shadows */}
        <hemisphereLight args={['#f4f8ff', '#789ed4', 0.85]} />
        <ambientLight intensity={0.28} color="#d4e4fb" />

        {/* Key light: bright front-left sculpting light creating clear 3D form */}
        <directionalLight position={[-6.5, 6.0, 5.5]} intensity={2.1} color="#ffffff" />

        {/* Subtle cool blue right-back rim light for glowing porcelain edge separation */}
        <directionalLight position={[6.5, 1.8, -1.5]} intensity={1.15} color="#8dc0ff" />

        {/* Soft under-bounce glow from the pedestal onto the lower roots */}
        <pointLight position={[-0.22, -2.0, 1.6]} intensity={2.2} distance={7.5} color="#7cd6ff" />

        {/* Directional studio dome — lighter resolution on mobile for instant startup & 60 FPS */}
        <Environment resolution={mobile ? 128 : 256} frames={1}>
          <Lightformer form="ring" intensity={0.95} color="#cde2fc" position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} scale={20} />
          <Lightformer form="rect" intensity={0.75} color="#6b92c8" position={[0, 0, -10]} scale={[30, 20, 1]} />
          <Lightformer form="rect" intensity={1.45} color="#dcebff" position={[-10, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[24, 18, 1]} />
          <Lightformer form="rect" intensity={0.55} color="#4e74ab" position={[10, 0.5, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[24, 18, 1]} />
          <Lightformer form="rect" intensity={0.65} color="#7ca4dc" position={[0, -8, 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[26, 26, 1]} />

          <Lightformer form="rect" intensity={4.8} color="#ffffff" position={[-5.8, 4.2, 6]} rotation={[0.18, 0.58, 0]} scale={[2.6, 7.2, 1]} />
          <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[-2.0, 5.8, 7]} rotation={[0.42, 0.12, 0]} scale={[4.8, 1.6, 1]} />
          <Lightformer form="rect" intensity={2.8} color="#8acaff" position={[6.2, 1.4, 5.2]} rotation={[0, -0.78, 0]} scale={[1.6, 8.5, 1]} />
          <Lightformer form="circle" intensity={2.8} color="#ffffff" position={[2.6, 3.6, 7.5]} scale={1.8} />
        </Environment>

        <Scene mobile={mobile} still={still} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          rotateSpeed={mobile ? 0.65 : 0.75}
          minPolarAngle={Math.PI * 0.32}
          maxPolarAngle={Math.PI * 0.62}
          target={[-0.08, 0.05, 0]}
          onStart={() => setDragging(true)}
          onEnd={() => setDragging(false)}
        />
      </Canvas>
    </Boundary>
  );
}
