import type { DataRow } from '../types/index';
import type { MLDataset } from '../types/ml';
import {
  generateWordEmbeddings,
  generateTransformerAttention,
  generateMNISTEmbeddings,
  generateTrainingDynamics,
} from './generateMLDemoData';

export interface DemoDataset {
  id: string;
  name: string;
  description: string;
  rowCount: number;
  isML: boolean;
  generate: () => DataRow[];
  generateML?: () => MLDataset;
}

export const DEMO_DATASETS: DemoDataset[] = [
  {
    id: 'word-embeddings',
    name: 'Synthetic Word Clusters',
    description: 'Seeded synthetic vectors; no language model was trained',
    rowCount: 500,
    isML: true,
    generate: () => [], // ML datasets use generateML
    generateML: generateWordEmbeddings,
  },
  {
    id: 'transformer-attention',
    name: 'Synthetic Attention',
    description: 'Generated attention-shaped matrices; not measurements from a transformer',
    rowCount: 20,
    isML: true,
    generate: () => [],
    generateML: generateTransformerAttention,
  },
  {
    id: 'mnist-embeddings',
    name: 'Synthetic Digit Clusters',
    description: 'Synthetic digit labels and 3D coordinates; not MNIST outputs',
    rowCount: 500,
    isML: true,
    generate: () => [],
    generateML: generateMNISTEmbeddings,
  },
  {
    id: 'training-dynamics',
    name: 'Synthetic Training Snapshots',
    description: 'Scripted snapshots illustrating cluster formation; not a training run',
    rowCount: 200,
    isML: true,
    generate: () => [],
    generateML: generateTrainingDynamics,
  },
];
