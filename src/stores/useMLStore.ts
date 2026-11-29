// ── LATENT SPACE — ML State Store ───────────────────────────────────
import { create } from 'zustand';
import type { MLDatasetType, AttentionData, TrainingData } from '../types/ml';

interface MLState {
  datasetType: MLDatasetType | null;
  mlMetadata: { name?: string; description?: string; dimensions?: number; pointCount?: number } | null;
  currentLayer: number;
  currentHead: number;
  currentEpoch: number;
  totalLayers: number;
  totalHeads: number;
  totalEpochs: number;
  attentionData: AttentionData | null;
  trainingData: TrainingData | null;
}

interface MLActions {
  setDatasetType: (type: MLDatasetType | null) => void;
  setMLMetadata: (meta: MLState['mlMetadata']) => void;
  setCurrentLayer: (layer: number) => void;
  setCurrentHead: (head: number) => void;
  setCurrentEpoch: (epoch: number) => void;
  setAttentionData: (data: AttentionData | null) => void;
  setTrainingData: (data: TrainingData | null) => void;
  setLayerHeadCounts: (layers: number, heads: number) => void;
  setEpochCount: (epochs: number) => void;
  clear: () => void;
}

const initialState: MLState = {
  datasetType: null,
  mlMetadata: null,
  currentLayer: 0,
  currentHead: 0,
  currentEpoch: 0,
  totalLayers: 0,
  totalHeads: 0,
  totalEpochs: 0,
  attentionData: null,
  trainingData: null,
};

export const useMLStore = create<MLState & MLActions>((set) => ({
  ...initialState,

  setDatasetType: (type) => set({ datasetType: type }),
  setMLMetadata: (meta) => set({ mlMetadata: meta }),
  setCurrentLayer: (layer) => set({ currentLayer: layer }),
  setCurrentHead: (head) => set({ currentHead: head }),
  setCurrentEpoch: (epoch) => set({ currentEpoch: epoch }),
  setAttentionData: (data) => set({ attentionData: data }),
  setTrainingData: (data) => set({ trainingData: data }),
  setLayerHeadCounts: (layers, heads) => set({ totalLayers: layers, totalHeads: heads }),
  setEpochCount: (epochs) => set({ totalEpochs: epochs }),
  clear: () => set(initialState),
}));
