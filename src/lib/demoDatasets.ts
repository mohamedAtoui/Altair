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
    name: 'Word Embeddings',
    description: '500 words with 50d GloVe-style vectors across 10 semantic clusters',
    rowCount: 500,
    isML: true,
    generate: () => [], // ML datasets use generateML
    generateML: generateWordEmbeddings,
  },
  {
    id: 'transformer-attention',
    name: 'Transformer Attention',
    description: '6-layer, 4-head attention patterns on a 20-token sentence',
    rowCount: 20,
    isML: true,
    generate: () => [],
    generateML: generateTransformerAttention,
  },
  {
    id: 'mnist-embeddings',
    name: 'MNIST Digits',
    description: '~500 digit embeddings pre-reduced to 3D with 10 clusters',
    rowCount: 500,
    isML: true,
    generate: () => [],
    generateML: generateMNISTEmbeddings,
  },
  {
    id: 'training-dynamics',
    name: 'Training Dynamics',
    description: 'Embeddings evolving over 10 epochs from random to clustered',
    rowCount: 200,
    isML: true,
    generate: () => [],
    generateML: generateTrainingDynamics,
  },
];
