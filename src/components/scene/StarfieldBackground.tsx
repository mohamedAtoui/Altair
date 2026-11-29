// ── LATENT SPACE — Starfield Background ─────────────────────────────
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

export function StarfieldBackground() {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 1500;
    const pos = new Float32Array(count * 3);
    const radius = 80;

    for (let i = 0; i < count; i++) {
      // Random points on a sphere
      const theta = i * Math.PI * (3 - Math.sqrt(5));
      const phi = Math.acos(1 - 2 * (i + .5) / count);
      const r = radius * (0.8 + ((i * 13) % 101) / 500);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }

    return pos;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.003;
      ref.current.rotation.x += delta * 0.001;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#8888cc"
        size={0.15}
        sizeAttenuation
        depthWrite={false}
        opacity={0.2}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}
