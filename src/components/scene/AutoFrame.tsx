import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { PerspectiveCamera, Vector3 } from 'three';
import { useParticleStore } from '../../stores/useParticleStore';

/** Frame a newly loaded cloud once; preserve the user's view during interaction. */
export function AutoFrame() {
  const positions = useParticleStore(state => state.basePositions);
  const camera = useThree(state => state.camera);
  const controls = useThree(state => state.controls) as unknown as {target: Vector3; update: () => void} | null;
  useEffect(() => {
    if (!controls || !positions.length || !(camera instanceof PerspectiveCamera)) return;
    const lower = new Vector3(Infinity, Infinity, Infinity);
    const upper = new Vector3(-Infinity, -Infinity, -Infinity);
    for (let index = 0; index < positions.length; index += 3) {
      const point = new Vector3(positions[index], positions[index + 1], positions[index + 2]);
      lower.min(point); upper.max(point);
    }
    const center = lower.clone().add(upper).multiplyScalar(.5);
    const radius = Math.max(.5, upper.distanceTo(lower) / 2);
    const distance = Math.min(20, radius / Math.sin(camera.fov * Math.PI / 360) * 1.1);
    controls.target.copy(center);
    camera.position.copy(center).add(new Vector3(0, 0, distance));
    controls.update();
  }, [positions, camera, controls]);
  return null;
}
