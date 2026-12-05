import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE 3D HERO — the N-Orbit mark, as a physical object.
 *
 *  Two rounded vertical bars and a sharp diagonal form the N; a thin orbital
 *  ring sweeps around it with a small orange node riding the path. It turns
 *  once every ~52 seconds, floats a few millimetres, and leans toward the
 *  pointer by a couple of degrees.
 *
 *  Performance:
 *   • `frameloop` switches to "never" when the tab is hidden.
 *   • dpr capped at 1.75, no shadows, no post-processing, no textures.
 *   • All motion mutates object refs inside useFrame — zero setState per frame.
 *   • Reduced motion renders a single static frame.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const ORANGE = "#D97757";
const LIME = "#D7FF2E";
const IVORY = "#F4F0E8";

/** One full turn every ~52 seconds — deliberately slow. */
const SPIN = (Math.PI * 2) / 52;

type Pointer = React.MutableRefObject<{ x: number; y: number }>;

/** A rounded bar, built once and reused for both verticals. */
function Bar({
  position,
  height,
  rotation = 0,
}: {
  position: [number, number, number];
  height: number;
  rotation?: number;
}) {
  return (
    <RoundedBox
      args={[0.34, height, 0.34]}
      radius={0.16}
      smoothness={4}
      position={position}
      rotation={[0, 0, rotation]}
    >
      <meshPhysicalMaterial
        color={IVORY}
        roughness={0.34}
        metalness={0.05}
        clearcoat={0.6}
        clearcoatRoughness={0.4}
      />
    </RoundedBox>
  );
}

function NOrbit({ pointer }: { pointer: Pointer }) {
  const group = useRef<THREE.Group>(null);
  const lean = useRef<THREE.Group>(null);
  const node = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);

  // The diagonal: a thin box rotated to connect the two verticals.
  const diag = useMemo(() => {
    const len = Math.hypot(1.5, 2.0);
    return { len, angle: Math.atan2(1.5, 2.0) };
  }, []);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    if (group.current) {
      group.current.rotation.y += SPIN * d;
      group.current.position.y = Math.sin(performance.now() * 0.00032) * 0.05;
    }
    if (lean.current) {
      const tx = -pointer.current.y * 0.14;
      const tz = pointer.current.x * 0.1;
      lean.current.rotation.x += (tx - lean.current.rotation.x) * 0.03;
      lean.current.rotation.z += (tz - lean.current.rotation.z) * 0.03;
    }
    // The node rides the orbital path.
    if (node.current && ring.current) {
      const t = performance.now() * 0.00022;
      const r = 1.42;
      node.current.position.set(Math.cos(t) * r, Math.sin(t) * r * 0.42, Math.sin(t) * r * 0.5);
    }
  });

  return (
    <group ref={lean}>
      <group ref={group} scale={0.92}>
        {/* left vertical */}
        <Bar position={[-0.72, 0, 0]} height={2.0} />
        {/* right vertical */}
        <Bar position={[0.72, 0, 0]} height={2.0} />
        {/* the diagonal */}
        <RoundedBox
          args={[0.3, diag.len, 0.3]}
          radius={0.1}
          smoothness={3}
          position={[0, 0, 0]}
          rotation={[0, 0, -diag.angle]}
        >
          <meshPhysicalMaterial
            color={ORANGE}
            roughness={0.3}
            metalness={0.08}
            clearcoat={0.7}
            clearcoatRoughness={0.35}
          />
        </RoundedBox>

        {/* the orbital ring */}
        <mesh ref={ring} rotation={[Math.PI / 2.6, 0.3, 0.2]}>
          <torusGeometry args={[1.42, 0.022, 12, 128]} />
          <meshStandardMaterial color={ORANGE} roughness={0.4} metalness={0.2} />
        </mesh>

        {/* the node on the orbit */}
        <mesh ref={node}>
          <sphereGeometry args={[0.085, 24, 24]} />
          <meshStandardMaterial color={ORANGE} roughness={0.25} metalness={0.1} />
        </mesh>

        {/* the lime terminal accent */}
        <mesh position={[-0.72, -1.12, 0.2]}>
          <boxGeometry args={[0.13, 0.13, 0.13]} />
          <meshStandardMaterial color={LIME} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[-4, 5, 4]} intensity={2.0} color="#FFE8D6" />
      <directionalLight position={[4, -1.5, 3]} intensity={0.85} color="#DCE8DC" />
      <directionalLight position={[1.5, 3, -5]} intensity={2.2} color="#FFCFB0" />
      <Environment resolution={128}>
        <Lightformer intensity={2.2} position={[-3, 2, 3]} scale={[6, 6, 1]} color="#FFF1E4" />
        <Lightformer intensity={1.3} position={[3, -1, 2]} scale={[5, 5, 1]} color="#E6EFE4" />
        <Lightformer intensity={2.4} position={[0, 4, -3]} scale={[6, 6, 1]} color="#FFD9BE" />
      </Environment>
    </>
  );
}

/** Pauses the render loop when the tab is hidden. */
function VisibleGuard() {
  const { invalidate, setFrameloop } = useThree();
  useEffect(() => {
    const apply = () => {
      if (document.hidden) setFrameloop("never");
      else {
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

export function HeroScene() {
  const pointer = useRef({ x: 0, y: 0 });
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);

    try {
      const c = document.createElement("canvas");
      if (!c.getContext("webgl") && !c.getContext("experimental-webgl")) setWebgl(false);
    } catch {
      setWebgl(false);
    }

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

  // Static fallback: the same mark, flat, when WebGL is unavailable.
  if (!webgl) {
    return (
      <div className="hero-3d hero-3d--fallback" aria-hidden="true">
        <div className="hero-fallback-mark">
          <span className="fb-bar fb-l" />
          <span className="fb-bar fb-r" />
          <span className="fb-diag" />
          <span className="fb-orbit" />
          <span className="fb-node" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="hero-3d"
      aria-hidden="true"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 1100ms ease" }}
    >
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        camera={{ position: [0, 0, 4.6], fov: 38 }}
        onCreated={() => setReady(true)}
        frameloop={reduced ? "demand" : "always"}
      >
        <VisibleGuard />
        <Lighting />
        <NOrbit pointer={pointer} />
      </Canvas>
    </div>
  );
}

export default HeroScene;
