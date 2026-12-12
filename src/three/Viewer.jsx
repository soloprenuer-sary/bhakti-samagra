'use client';
/* Product in 3D. With a real model (a .glb address on the product) it can be turned all the way
   round. Without one, the photograph cutout stands on a lit pedestal inside a carved arch and
   turns a little: a flat photo cannot show the back, so it does not pretend to. */
import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { reduce } from '../lib/motion.js';

const gold = { color: '#C99A45', metalness: 0.85, roughness: 0.34 };

function Arch() {
  const geometry = useMemo(() => {
    const path = (w, h) => {
      const s = new THREE.Shape();
      s.moveTo(-w, -1.5); s.lineTo(-w, h); s.absarc(0, h, w, Math.PI, 0, true); s.lineTo(w, -1.5);
      return s;
    };
    const outer = path(1.32, 0.55);
    outer.holes.push(path(1.14, 0.55));
    return new THREE.ExtrudeGeometry(outer, { depth: 0.14, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, curveSegments: 48 });
  }, []);
  return (
    <group position={[0, 0, -0.75]}>
      <mesh geometry={geometry}><meshStandardMaterial {...gold} /></mesh>
      {Array.from({ length: 17 }, (_, i) => {
        const a = Math.PI * (i / 16);
        return <mesh key={i} position={[Math.cos(a) * 1.23, 0.55 + Math.sin(a) * 1.23, 0.18]}><sphereGeometry args={[0.04, 16, 16]} /><meshStandardMaterial {...gold} /></mesh>;
      })}
    </group>
  );
}

function Pedestal() {
  return (
    <group position={[0, -1.5, 0]}>
      {[[1.05, 0.14, 0], [0.9, 0.12, 0.13], [0.78, 0.1, 0.24]].map(([r, h, y]) => (
        <mesh key={r} position={[0, y, 0]}><cylinderGeometry args={[r * 0.96, r, h, 64]} /><meshStandardMaterial {...gold} /></mesh>
      ))}
    </group>
  );
}

function Cutout({ src }) {
  const map = useLoader(THREE.TextureLoader, src);
  map.colorSpace = THREE.SRGBColorSpace;
  const { width, height } = map.image;
  const s = Math.min(2.2 / height, 1.9 / width);
  return (
    <mesh position={[0, -1.21 + (height * s) / 2, 0]}>
      <planeGeometry args={[width * s, height * s]} />
      <meshBasicMaterial map={map} transparent alphaTest={0.05} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

function Model({ src }) {
  const gltf = useLoader(GLTFLoader, src);
  const object = useMemo(() => {
    const o = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(o);
    const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
    const k = 2.3 / Math.max(size.x, size.y, size.z);
    o.scale.setScalar(k);
    o.position.set(-centre.x * k, -1.21 - box.min.y * k, -centre.z * k);
    return o;
  }, [gltf]);
  return <primitive object={object} />;
}

function Turntable({ drag, full, children }) {
  const ref = useRef();
  useFrame((state, dt) => {
    const d = drag.current;
    const idle = reduce || d.held || full ? 0 : Math.sin(state.clock.elapsedTime * 0.6) * 0.16;
    if (full && !reduce && !d.held) d.angle += dt * 0.35;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, d.angle + idle, 5, dt);
  });
  return <group ref={ref}>{children}</group>;
}

export default function Viewer({ p }) {
  const drag = useRef({ held: false, x: 0, angle: 0 });
  const [webgl] = useState(() => !!document.createElement('canvas').getContext('webgl2'));
  const full = !!p.model;
  if (!webgl) return <div className="viewer"><p>3D view is not available on this device</p></div>;
  const down = (e) => { drag.current.held = true; drag.current.x = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => {
    const d = drag.current;
    if (!d.held) return;
    d.angle += (e.clientX - d.x) * 0.01;
    if (!full) d.angle = THREE.MathUtils.clamp(d.angle, -0.6, 0.6);
    d.x = e.clientX;
  };
  const up = () => { drag.current.held = false; };
  return (
    <div className="viewer" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.25, 5.4], fov: 36 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 4]} intensity={2.2} color="#FFE7BC" />
        <pointLight position={[-2.2, 0.5, 1.4]} intensity={9} color="#FF9A45" />
        <pointLight position={[0, 1.4, -0.4]} intensity={5} color="#FFD27A" />
        <Turntable drag={drag} full={full}>
          <Arch />
          <Pedestal />
          <Suspense fallback={null}>{full ? <Model src={p.model} /> : <Cutout src={p.cut} />}</Suspense>
        </Turntable>
      </Canvas>
      <p>Drag to turn</p>
    </div>
  );
}
