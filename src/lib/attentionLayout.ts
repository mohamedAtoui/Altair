// ── LATENT SPACE — Attention Topology Layout ────────────────────────
import type { GraphEdge } from '../types/index';
import { SCENE_SCALE } from '../constants/index';

/**
 * Attention layout: tokens arranged in a circle/arc, edges encode attention weights.
 * Only applicable when dataset type is 'attention'.
 */
export function computeAttentionLayout(
  count: number,
  attentionEdges: { source: number; target: number; weight: number }[],
  threshold: number = 0.05,
): { positions: Float32Array; edges: GraphEdge[] } {
  if (count === 0) {
    return { positions: new Float32Array(0), edges: [] };
  }

  const positions = new Float32Array(count * 3);
  const radius = SCENE_SCALE * 0.8;

  // Arrange tokens in a circle
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const i3 = i * 3;
    positions[i3] = Math.cos(angle) * radius;
    positions[i3 + 1] = Math.sin(angle) * radius;
    positions[i3 + 2] = 0;
  }

  // Filter edges by threshold
  const edges: GraphEdge[] = attentionEdges
    .filter((e) => e.weight > threshold)
    .map((e) => ({
      source: e.source,
      target: e.target,
      weight: e.weight,
    }));

  return { positions, edges };
}
