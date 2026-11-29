// ── LATENT SPACE — ML Color Schemes ─────────────────────────────────

/** Refined 10-color palette for embedding clusters. */
export const EMBEDDING_CLUSTER_COLORS = [
  '#4ecdc4', // teal
  '#ff6b6b', // coral
  '#45b7d1', // sky blue
  '#f7dc6f', // soft yellow
  '#bb8fce', // lavender
  '#82e0aa', // mint
  '#f0b27a', // peach
  '#85c1e9', // powder blue
  '#f1948a', // rose
  '#abebc6', // seafoam
];

/** Attention gradient: indigo → cyan → yellow → white. */
export const ATTENTION_GRADIENT = [
  [0.25, 0.10, 0.60], // indigo
  [0.00, 0.70, 0.80], // cyan
  [0.90, 0.85, 0.20], // yellow
  [1.00, 1.00, 1.00], // white
] as const;

/** Activation divergent: blue (neg) → dark (zero) → red (pos). */
export const ACTIVATION_DIVERGENT = {
  negative: [0.20, 0.40, 0.90],
  zero: [0.10, 0.10, 0.10],
  positive: [0.90, 0.25, 0.20],
} as const;

/** Interpolate along the attention gradient. t in [0, 1]. */
export function attentionGradient(t: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  const segments = ATTENTION_GRADIENT.length - 1;
  const segment = Math.min(Math.floor(clamped * segments), segments - 1);
  const local = (clamped * segments) - segment;

  const a = ATTENTION_GRADIENT[segment];
  const b = ATTENTION_GRADIENT[segment + 1];

  return [
    a[0] + (b[0] - a[0]) * local,
    a[1] + (b[1] - a[1]) * local,
    a[2] + (b[2] - a[2]) * local,
  ];
}

/** Divergent color for activations. t in [-1, 1]. */
export function activationDivergent(t: number): [number, number, number] {
  const clamped = Math.max(-1, Math.min(1, t));
  if (clamped < 0) {
    const f = -clamped;
    return [
      ACTIVATION_DIVERGENT.zero[0] + (ACTIVATION_DIVERGENT.negative[0] - ACTIVATION_DIVERGENT.zero[0]) * f,
      ACTIVATION_DIVERGENT.zero[1] + (ACTIVATION_DIVERGENT.negative[1] - ACTIVATION_DIVERGENT.zero[1]) * f,
      ACTIVATION_DIVERGENT.zero[2] + (ACTIVATION_DIVERGENT.negative[2] - ACTIVATION_DIVERGENT.zero[2]) * f,
    ];
  } else {
    const f = clamped;
    return [
      ACTIVATION_DIVERGENT.zero[0] + (ACTIVATION_DIVERGENT.positive[0] - ACTIVATION_DIVERGENT.zero[0]) * f,
      ACTIVATION_DIVERGENT.zero[1] + (ACTIVATION_DIVERGENT.positive[1] - ACTIVATION_DIVERGENT.zero[1]) * f,
      ACTIVATION_DIVERGENT.zero[2] + (ACTIVATION_DIVERGENT.positive[2] - ACTIVATION_DIVERGENT.zero[2]) * f,
    ];
  }
}

/** Convert hex to RGB [0-1]. */
export function hexToRgbNormalized(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return [r, g, b];
}
