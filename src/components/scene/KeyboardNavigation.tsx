import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { useParticleStore } from '../../stores/useParticleStore';

export function KeyboardNavigation() {
  const camera = useThree(state => state.camera);
  const controls = useThree(state => state.controls) as unknown as { target: Vector3; update: () => void } | null;
  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if ((event.target as HTMLElement)?.closest('input, select, textarea, button')) return;
      if (event.key === 'Escape') { useParticleStore.getState().setSelectedIndex(null); return; }
      const offset = camera.position.clone().sub(controls?.target ?? new Vector3());
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') offset.applyAxisAngle(new Vector3(0, 1, 0), event.key === 'ArrowLeft' ? -.15 : .15);
      else if (event.key === '+' || event.key === '=') offset.setLength(Math.max(3, offset.length() * .9));
      else if (event.key === '-') offset.setLength(Math.min(20, offset.length() / .9));
      else if (event.key === '0') offset.set(0, 0, 8);
      else return;
      event.preventDefault();
      camera.position.copy(controls?.target ?? new Vector3()).add(offset);
      controls?.update();
    }
    window.addEventListener('keydown', navigate);
    return () => window.removeEventListener('keydown', navigate);
  }, [camera, controls]);
  return null;
}
