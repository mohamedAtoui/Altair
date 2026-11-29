import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments as ThreeLineSegments,
  Color,
} from 'three';
import { useGraphStore } from '../../stores/useGraphStore';
import { useParticleStore } from '../../stores/useParticleStore';
import { useMLStore } from '../../stores/useMLStore';
import { attentionGradient } from '../../lib/mlColorSchemes';

const _softColor = new Color('rgb(150, 180, 220)');

export function EdgeLines() {
  const linesRef = useRef<ThreeLineSegments>(null);
  const showEdges = useGraphStore((s) => s.showEdges);
  const edges = useGraphStore((s) => s.edges);
  const topologyMode = useGraphStore((s) => s.topologyMode);

  const { material, opacity } = useMemo(() => {
    let color: Color;
    let op: number;

    switch (topologyMode) {
      case 'hubs':
        color = _softColor;
        op = 0.3;
        break;
      case 'clusters':
        color = _softColor;
        op = 0.25;
        break;
      case 'attention':
        color = _softColor;
        op = 0.4;
        break;
      case 'similarity':
      default:
        color = _softColor;
        op = 0.2;
        break;
    }

    return {
      material: new LineBasicMaterial({
        color,
        transparent: true,
        opacity: op,
        depthWrite: false,
        vertexColors: true,
      }),
      opacity: op,
    };
  }, [topologyMode]);

  const geometry = useMemo(() => {
    const geo = new BufferGeometry();
    const maxVerts = Math.max(edges.length * 2, 1) * 3;
    const positions = new Float32Array(maxVerts);
    const colors = new Float32Array(maxVerts);
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geo.setDrawRange(0, edges.length * 2);
    return geo;
  }, [edges.length]);

  useFrame(() => {
    if (!linesRef.current || !showEdges || edges.length === 0) return;

    const { currentPositions } = useParticleStore.getState();
    const mlType = useMLStore.getState().datasetType;
    const posAttr = geometry.getAttribute('position') as Float32BufferAttribute;
    const colAttr = geometry.getAttribute('color') as Float32BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const colArr = colAttr.array as Float32Array;

    for (let i = 0; i < edges.length; i++) {
      const edge = edges[i];
      const s3 = edge.source * 3;
      const t3 = edge.target * 3;
      const i6 = i * 6;

      posArr[i6] = currentPositions[s3];
      posArr[i6 + 1] = currentPositions[s3 + 1];
      posArr[i6 + 2] = currentPositions[s3 + 2];
      posArr[i6 + 3] = currentPositions[t3];
      posArr[i6 + 4] = currentPositions[t3 + 1];
      posArr[i6 + 5] = currentPositions[t3 + 2];

      let r = 0.59, g = 0.71, b = 0.86; // rgb(150,180,220) normalized

      if (topologyMode === 'attention') {
        // Attention mode: keep warm gradient (functional, shows weight)
        const w = Math.min(edge.weight, 1);
        const rgb = attentionGradient(w);
        r = rgb[0];
        g = rgb[1];
        b = rgb[2];
      }

      colArr[i6] = r;
      colArr[i6 + 1] = g;
      colArr[i6 + 2] = b;
      colArr[i6 + 3] = r;
      colArr[i6 + 4] = g;
      colArr[i6 + 5] = b;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    geometry.setDrawRange(0, edges.length * 2);

    if (linesRef.current.material instanceof LineBasicMaterial) {
      linesRef.current.material.opacity = topologyMode === 'attention'
        ? 0.6
        : opacity;
      linesRef.current.material.vertexColors = true;
    }
  });

  if (!showEdges || edges.length === 0) return null;

  return (
    <lineSegments ref={linesRef} geometry={geometry} material={material} frustumCulled={false} />
  );
}
