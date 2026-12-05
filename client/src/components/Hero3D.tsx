import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * One gentle 3D moment for the hero.
 *
 * A soft rounded orange form (a superellipsoid-ish blob built from a rounded box
 * with heavy bevels, so it reads as "pebble" not "box"), lit softly, rotating
 * very slowly, leaning toward the pointer a little.
 *
 * Performance notes:
 *  - `frameloop` is switched to "never" when the tab is hidden, so the GPU idles.
 *  - dpr is capped at 1.75, antialias on, no shadows, no postprocessing.
 *  - Everything is procedural: zero texture downloads.
 */

const BRAND_ORANGE = "#D97757";

/** How slow: one full turn every ~46 seconds. */
const SPIN_SPEED = (Math.PI * 2) / 46;

function Pebble({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Group>(null);

  // A sphere squeezed into a soft pebble: cheap, smooth normals, no bevel math.
  const geometry = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 96);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      // Squash on Y a touch, bulge slightly on X — a rounded, organic stone.
      const y = v.y * 0.86;
      const x = v.x * 1.06;
      const z = v.z * 1.0;
      // Very subtle lobing so the silhouette isn't a perfect ball.
      const r = 1 + 0.045 * Math.sin(v.x * 2.2) * Math.cos(v.z * 2.0);
      v.set(x * r, y * r, z * r);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05); // clamp so a background tab doesn't jump
    if (inner.current) {
      inner.current.rotation.y += SPIN_SPEED * d;
      // Lean gently toward the pointer — a few degrees only.
      const targetX = -pointer.current.y * 0.16;
      const targetZ = pointer.current.x * 0.12;
      inner.current.rotation.x += (targetX - inner.current.rotation.x) * 0.035;
      inner.current.rotation.z += (targetZ - inner.current.rotation.z) * 0.035;
      // Slow, barely-there float.
      inner.current.position.y = Math.sin(performance.now() * 0.00035) * 0.055;
    }
    if (mesh.current) {
      mesh.current.position.x += (pointer.current.x * 0.16 - mesh.current.position.x) * 0.03;
      mesh.current.position.y += (pointer.current.y * 0.12 - mesh.current.position.y) * 0.03;
    }
  });

  return (
    <group ref={mesh}>
      <group ref={inner}>
        <mesh geometry={geometry} castShadow={false} receiveShadow={false}>
          <meshPhysicalMaterial
            color={BRAND_ORANGE}
            roughness={0.42}
            metalness={0.0}
            clearcoat={0.55}
            clearcoatRoughness={0.55}
            sheen={0.4}
            sheenColor="#F0B9A4"
          />
        </mesh>
      </group>
    </group>
  );
}

/** Soft studio lighting, all procedural. */
function Lighting() {
  return (
    <>
      <ambientLight intensity={0.55} />
      {/* key light, warm, upper-left */}
      <directionalLight position={[-4, 5, 4]} intensity={2.1} color="#FFE8D6" />
      {/* fill from the right, cool-cream so the orange stays saturated */}
      <directionalLight position={[4, -1.5, 3]} intensity={0.9} color="#DCE8DC" />
      {/* rim from behind to separate it from the plate */}
      <directionalLight position={[1.5, 3, -5]} intensity={2.4} color="#FFCFB0" />

      <Environment resolution={128}>
        <Lightformer intensity={2.2} position={[-3, 2, 3]} scale={[6, 6, 1]} color="#FFF1E4" />
        <Lightformer intensity={1.4} position={[3, -1, 2]} scale={[5, 5, 1]} color="#E6EFE4" />
        <Lightformer intensity={2.6} position={[0, 4, -3]} scale={[6, 6, 1]} color="#FFD9BE" />
      </Environment>
    </>
  );
}

/** Pauses the render loop when the tab is hidden. */
function VisibleGuard() {
  const { invalidate, setFrameloop } = useThree();
  useEffect(() => {
    const apply = () => {
      if (document.hidden) {
        setFrameloop("never");
      } else {
        setFrameloop("always");
        invalidate();
      }
    };
    apply();
    document.addEventListener("visibilitychange", apply);
    return () => document.removeEventListener("visibilitychange", apply);
  }, [invalidate, setFrameloop]);
  return null;
}

export function Hero3D() {
  const pointer = useRef({ x: 0, y: 0 });
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);

    const onMove = (e: PointerEvent) => {
      pointer.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -((e.clientY / window.innerHeight) * 2 - 1),
      };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      className="hero-3d"
      aria-hidden="true"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 900ms ease" }}
    >
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        camera={{ position: [0, 0, 3.9], fov: 38 }}
        onCreated={() => setReady(true)}
        // A static frame is enough when the visitor prefers reduced motion.
        frameloop={reduced ? "demand" : "always"}
      >
        <VisibleGuard />
        <Lighting />
        <Pebble pointer={pointer} />
      </Canvas>
    </div>
  );
}

export default Hero3D;
