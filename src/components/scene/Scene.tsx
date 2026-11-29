import { AutoFrame } from './AutoFrame';
import { KeyboardNavigation } from './KeyboardNavigation';
import { OrbitControls } from '@react-three/drei';
import { ParticleCloud } from './ParticleCloud';
import { HandCursor } from './HandCursor';
import { Tooltip3D } from './Tooltip3D';
import { FloatingLabels } from './FloatingLabel';
import { EdgeLines } from './EdgeLines';
import { EdgeLabels } from './EdgeLabels';
import { NodeLabels } from './NodeLabels';
import { StarfieldBackground } from './StarfieldBackground';
import { useGestureClassifier } from '../../hooks/useGestureClassifier';
import { useParticleInteraction } from '../../hooks/useParticleInteraction';

function SceneLogic() {
  useGestureClassifier();
  useParticleInteraction();
  return null;
}

export function Scene() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight position={[10, 8, 10]} intensity={0.5} color="#eeeeff" />
      <pointLight position={[-8, -5, -10]} intensity={0.35} color="#ddeeff" />

      <AutoFrame />
      <KeyboardNavigation />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        minDistance={3}
        maxDistance={20}
      />

      <StarfieldBackground />
      <EdgeLines />
      <ParticleCloud />
      <EdgeLabels />
      <NodeLabels />
      <HandCursor />
      <Tooltip3D />
      <FloatingLabels />
      <SceneLogic />
    </>
  );
}
