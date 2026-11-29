// ── LATENT SPACE — ML Data Loader / Adapter ─────────────────────────
import type { DataRow } from '../types/index';
import type {
  MLDataset,
  EmbeddingData,
  AttentionData,
  ActivationData,
  TrainingData,
} from '../types/ml';

/** Validate and parse a JSON object as an MLDataset. */
export function parseMLJson(json: unknown): MLDataset {
  if (!json || typeof json !== 'object') {
    throw new Error('Invalid ML dataset: expected a JSON object');
  }

  const obj = json as Record<string, unknown>;

  if (!obj.type || !['embeddings', 'attention', 'activations', 'training'].includes(obj.type as string)) {
    throw new Error('Invalid ML dataset: "type" must be one of: embeddings, attention, activations, training');
  }

  if (!obj.data || typeof obj.data !== 'object') {
    throw new Error('Invalid ML dataset: "data" field is required');
  }

  return {
    type: obj.type as MLDataset['type'],
    name: (obj.name as string) ?? undefined,
    description: (obj.description as string) ?? undefined,
    data: obj.data as MLDataset['data'],
  };
}

/** Convert embedding vectors to DataRow[] for the existing pipeline. */
export function embeddingsToDataRows(data: EmbeddingData): {
  rows: DataRow[];
  preReducedPositions: number[][] | null;
} {
  const { labels, vectors, clusters, frequencies } = data;
  const dim = vectors[0]?.length ?? 0;
  const rows: DataRow[] = [];

  // If vectors are already 3D, pass them as pre-reduced positions
  const isPreReduced = dim <= 3;
  const preReducedPositions: number[][] | null = isPreReduced ? [] : null;

  for (let i = 0; i < labels.length; i++) {
    const row: DataRow = {
      label: labels[i],
    };

    if (clusters && clusters[i]) {
      row.cluster = clusters[i];
    }

    if (frequencies && frequencies[i] !== undefined) {
      row.frequency = frequencies[i];
    }

    if (isPreReduced) {
      row.x = vectors[i][0] ?? 0;
      row.y = vectors[i][1] ?? 0;
      row.z = vectors[i][2] ?? 0;
      preReducedPositions!.push([vectors[i][0] ?? 0, vectors[i][1] ?? 0, vectors[i][2] ?? 0]);
    } else {
      // Store numeric dimensions for UMAP processing
      for (let d = 0; d < dim; d++) {
        row[`dim_${d}`] = vectors[i][d] ?? 0;
      }
    }

    rows.push(row);
  }

  return { rows, preReducedPositions };
}

/** Convert attention weights for a specific layer/head to DataRows + edges. */
export function attentionToDataRows(
  data: AttentionData,
  layerIndex: number = 0,
  headIndex: number = 0,
): {
  rows: DataRow[];
  edges: { source: number; target: number; weight: number }[];
} {
  const { tokens } = data;
  const layer = data.layers[layerIndex];
  if (!layer) throw new Error(`Layer ${layerIndex} not found`);
  const head = layer.heads[headIndex];
  if (!head) throw new Error(`Head ${headIndex} not found`);

  const count = tokens.length;
  const rows: DataRow[] = [];

  // Arrange tokens in a circle for initial positioning
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 3.0;
    rows.push({
      label: tokens[i],
      token_index: i,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      z: 0,
    });
  }

  // Extract weighted edges from attention matrix
  const edges: { source: number; target: number; weight: number }[] = [];
  const threshold = 0.05;

  for (let i = 0; i < count; i++) {
    for (let j = 0; j < count; j++) {
      const weight = head.weights[i]?.[j] ?? 0;
      if (weight > threshold) {
        edges.push({ source: i, target: j, weight });
      }
    }
  }

  return { rows, edges };
}

/** Convert activation values to DataRows. */
export function activationsToDataRows(data: ActivationData, layerIndex: number = 0): DataRow[] {
  const layer = data.layers[layerIndex];
  if (!layer) throw new Error(`Layer ${layerIndex} not found`);

  const rows: DataRow[] = [];
  const activations = layer.activations;

  for (let i = 0; i < activations.length; i++) {
    const values = activations[i];
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);

    rows.push({
      neuron_index: i,
      layer: layer.name,
      activation_mean: mean,
      activation_max: max,
      activation_min: min,
      activation_range: max - min,
      label: `${layer.name}:${i}`,
    });
  }

  return rows;
}

/** Convert training epoch data to DataRows. */
export function trainingToDataRows(
  data: TrainingData,
  epochIndex: number = 0,
): {
  rows: DataRow[];
  preReducedPositions: number[][] | null;
} {
  const epoch = data.epochs[epochIndex];
  if (!epoch) throw new Error(`Epoch ${epochIndex} not found`);

  const { labels, clusters } = data;
  const vectors = epoch.vectors;
  const dim = vectors[0]?.length ?? 0;
  const isPreReduced = dim <= 3;
  const preReducedPositions: number[][] | null = isPreReduced ? [] : null;

  const rows: DataRow[] = [];

  for (let i = 0; i < labels.length; i++) {
    const row: DataRow = {
      label: labels[i],
      epoch: epoch.epoch,
      loss: epoch.loss,
    };

    if (clusters && clusters[i]) {
      row.cluster = clusters[i];
    }

    if (isPreReduced) {
      row.x = vectors[i][0] ?? 0;
      row.y = vectors[i][1] ?? 0;
      row.z = vectors[i][2] ?? 0;
      preReducedPositions!.push([vectors[i][0] ?? 0, vectors[i][1] ?? 0, vectors[i][2] ?? 0]);
    } else {
      for (let d = 0; d < dim; d++) {
        row[`dim_${d}`] = vectors[i][d] ?? 0;
      }
    }

    rows.push(row);
  }

  return { rows, preReducedPositions };
}
