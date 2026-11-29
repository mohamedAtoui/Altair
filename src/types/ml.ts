// ── LATENT SPACE — ML Data Types ────────────────────────────────────

export type MLDatasetType = 'embeddings' | 'attention' | 'activations' | 'training';

/** Top-level ML dataset container. */
export interface MLDataset {
  type: MLDatasetType;
  name?: string;
  description?: string;
  data: EmbeddingData | AttentionData | ActivationData | TrainingData;
}

/** High-dimensional embedding vectors with optional cluster labels. */
export interface EmbeddingData {
  labels: string[];
  vectors: number[][];
  clusters?: string[];
  frequencies?: number[];
  dimensions?: number;
}

/** Multi-head attention weights across transformer layers. */
export interface AttentionData {
  tokens: string[];
  layers: AttentionLayer[];
}

export interface AttentionLayer {
  name?: string;
  heads: AttentionHead[];
}

export interface AttentionHead {
  name?: string;
  weights: number[][];
}

/** Per-layer activation values. */
export interface ActivationData {
  layers: ActivationLayer[];
}

export interface ActivationLayer {
  name: string;
  activations: number[][];
  shape: number[];
}

/** Embedding snapshots across training epochs. */
export interface TrainingData {
  labels: string[];
  clusters?: string[];
  epochs: TrainingEpoch[];
}

export interface TrainingEpoch {
  epoch: number;
  loss: number;
  vectors: number[][];
}
