import { useCallback } from 'react';
import Papa from 'papaparse';
import { validateRows, validateFileSize, errorMessage } from '../lib/dataValidation';
import { useDataStore } from '../stores/useDataStore';
import { useParticleStore } from '../stores/useParticleStore';
import { useAppStore } from '../stores/useAppStore';
import { useGraphStore } from '../stores/useGraphStore';
import { useMLStore } from '../stores/useMLStore';
import { analyzeColumns, computeParticleProperties, computeColumnStats, computeCorrelations } from '../lib/dataProcessing';
import { computeKnnEdges } from '../lib/graphProcessing';
import { autoDetectMapping } from '../lib/autoDetect';
import { runUmap } from '../lib/umapWorkerClient';
import {
  parseMLJson,
  embeddingsToDataRows,
  attentionToDataRows,
  activationsToDataRows,
  trainingToDataRows,
} from '../lib/mlDataLoader';
import type { DataRow, DataMapping, EdgeLabel } from '../types/index';
import type { MLDataset, EmbeddingData, AttentionData, ActivationData, TrainingData } from '../types/ml';

export function useDataLoader() {
  const setData = useDataStore((s) => s.setData);
  const setMapping = useDataStore((s) => s.setMapping);
  const setUmapEmbedding = useDataStore((s) => s.setUmapEmbedding);
  const setProcessingProgress = useDataStore((s) => s.setProcessingProgress);
  const setStats = useDataStore((s) => s.setStats);
  const setCorrelations = useDataStore((s) => s.setCorrelations);
  const setFromData = useParticleStore((s) => s.setFromData);
  const setMode = useAppStore((s) => s.setMode);
  const setError = useAppStore((s) => s.setError);
  const setEdges = useGraphStore((s) => s.setEdges);
  const setEdgeLabels = useGraphStore((s) => s.setEdgeLabels);

  const processData = useCallback(
    async (rows: DataRow[], mappingOverride?: Partial<DataMapping>, preReducedPositions?: number[][] | null) => {
      try {
        validateRows(rows);
        setUmapEmbedding(null);
        setEdgeLabels([]);
        setMode('loading');
        setProcessingProgress(0);

        // Analyze columns
        const columns = analyzeColumns(rows);
        const detectedMapping = autoDetectMapping(columns);
        const mapping = { ...detectedMapping, ...mappingOverride };

        setData(rows, columns);
        setMapping(mapping);
        setProcessingProgress(0.2);

        // UMAP if needed and not pre-reduced
        let umapEmbedding: number[][] | null = preReducedPositions ?? null;
        if (mapping.positionMode === 'umap' && !preReducedPositions) {
          const numericCols = columns.filter((c) => c.type === 'numeric');
          const matrix = rows.map((row) =>
            numericCols.map((col) => {
              const v = Number(row[col.name]);
              const min = col.min ?? 0;
              const max = col.max ?? 1;
              const range = max - min || 1;
              return Number.isFinite(v) ? (v - min) / range : 0;
            })
          );

          umapEmbedding = (
            await runUmap(matrix, (p) => {
              setProcessingProgress(0.2 + p * 0.6);
            })
          ).embedding;

          setUmapEmbedding(umapEmbedding);
        } else if (preReducedPositions) {
          setUmapEmbedding(preReducedPositions);
        }

        setProcessingProgress(0.85);

        // Compute particle properties
        const { positions, colors, sizes, categoryIndices } = computeParticleProperties(
          rows,
          columns,
          mapping,
          umapEmbedding
        );

        setFromData(positions, colors, sizes);

        // Compute k-NN edges
        const edges = computeKnnEdges(positions, rows.length, 4);
        setEdges(edges);

        // Generate edge labels
        if (mapping.labelColumn) {
          const labels = rows.map((r) => String(r[mapping.labelColumn!] ?? ''));
          const maxLabels = Math.min(edges.length, 40);
          const edgeLabels: EdgeLabel[] = [];
          for (let i = 0; i < maxLabels; i++) {
            const e = edges[i];
            const src = labels[e.source] ?? '';
            const tgt = labels[e.target] ?? '';
            if (src && tgt) {
              edgeLabels.push({
                source: e.source,
                target: e.target,
                text: `${src.slice(0, 12)} — ${tgt.slice(0, 12)}`,
              });
            }
          }
          setEdgeLabels(edgeLabels);
        }

        // Compute stats
        const stats = computeColumnStats(rows, columns);
        setStats(stats);

        const correlations = computeCorrelations(rows, columns, mapping);
        setCorrelations(correlations);

        setProcessingProgress(1);
        setMode('exploring');

        return { categoryIndices };
      } catch (err) {
        setError(`Data processing failed: ${errorMessage(err)}`);
        setMode('idle');
        return null;
      }
    },
    [setData, setMapping, setUmapEmbedding, setProcessingProgress, setStats, setCorrelations, setFromData, setMode, setError, setEdges, setEdgeLabels]
  );

  const loadCsv = useCallback(
    async (file: File) => {
      try { validateFileSize(file.size); } catch (error) { setError(errorMessage(error)); return; }
      return new Promise<void>((resolve, reject) => {
        Papa.parse(file, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: async (result) => {
            if (result.meta.renamedHeaders && Object.keys(result.meta.renamedHeaders).length) {
              setError("CSV column names must be unique.");
              reject(new Error("Duplicate CSV headers"));
              return;
            }
            if (result.errors.length > 0) {
              setError(`CSV parse errors: ${result.errors[0].message}`);
              reject(result.errors[0]);
              return;
            }
            useMLStore.getState().clear();
            await processData(result.data as DataRow[]);
            resolve();
          },
          error: (err) => {
            setError(`CSV parse failed: ${errorMessage(err)}`);
            reject(err);
          },
        });
      });
    },
    [processData, setError]
  );

  const loadDemo = useCallback(
    async (rows: DataRow[]) => {
      await processData(rows);
    },
    [processData]
  );

  const loadML = useCallback(
    async (dataset: MLDataset) => {
      try {
        const mlStore = useMLStore.getState();
        mlStore.clear();
        mlStore.setDatasetType(dataset.type);
        mlStore.setMLMetadata({
          name: dataset.name,
          description: dataset.description,
        });

        switch (dataset.type) {
          case 'embeddings': {
            const data = dataset.data as EmbeddingData;
            const { rows, preReducedPositions } = embeddingsToDataRows(data);
            mlStore.setMLMetadata({
              name: dataset.name,
              description: dataset.description,
              dimensions: data.dimensions ?? data.vectors[0]?.length,
              pointCount: data.labels.length,
            });

            const mappingOverride: Partial<DataMapping> = {
              labelColumn: 'label',
              colorColumn: data.clusters ? 'cluster' : undefined,
              sizeColumn: data.frequencies ? 'frequency' : undefined,
            };

            if (preReducedPositions) {
              mappingOverride.positionMode = 'umap';
            }

            await processData(rows, mappingOverride, preReducedPositions);
            break;
          }

          case 'attention': {
            const data = dataset.data as AttentionData;
            mlStore.setAttentionData(data);
            mlStore.setLayerHeadCounts(data.layers.length, data.layers[0]?.heads.length ?? 0);
            mlStore.setMLMetadata({
              name: dataset.name,
              description: dataset.description,
              pointCount: data.tokens.length,
            });

            const { rows, edges } = attentionToDataRows(data, 0, 0);

            const mappingOverride: Partial<DataMapping> = {
              positionMode: 'manual',
              xColumn: 'x',
              yColumn: 'y',
              zColumn: 'z',
              labelColumn: 'label',
            };

            await processData(rows, mappingOverride);

            // Set attention-specific edges
            setEdges(edges);
            useGraphStore.setState({ topologyMode: 'attention' });
            break;
          }

          case 'activations': {
            const data = dataset.data as ActivationData;
            const rows = activationsToDataRows(data, 0);
            mlStore.setMLMetadata({
              name: dataset.name,
              description: dataset.description,
              pointCount: rows.length,
            });

            const mappingOverride: Partial<DataMapping> = {
              labelColumn: 'label',
              colorColumn: 'layer',
              sizeColumn: 'activation_range',
            };

            await processData(rows, mappingOverride);
            break;
          }

          case 'training': {
            const data = dataset.data as TrainingData;
            mlStore.setTrainingData(data);
            mlStore.setEpochCount(data.epochs.length);
            mlStore.setCurrentEpoch(data.epochs.length - 1);
            mlStore.setMLMetadata({
              name: dataset.name,
              description: dataset.description,
              pointCount: data.labels.length,
            });

            // Load the last epoch (most structured)
            const epochIdx = data.epochs.length - 1;
            const { rows, preReducedPositions } = trainingToDataRows(data, epochIdx);

            const mappingOverride: Partial<DataMapping> = {
              labelColumn: 'label',
              colorColumn: data.clusters ? 'cluster' : undefined,
            };

            if (preReducedPositions) {
              mappingOverride.positionMode = 'umap';
            }

            await processData(rows, mappingOverride, preReducedPositions);
            break;
          }
        }
      } catch (err) {
        setError(`ML data loading failed: ${errorMessage(err)}`);
      }
    },
    [processData, setError, setEdges]
  );

  const loadJsonFile = useCallback(
    async (file: File) => {
      try {
        validateFileSize(file.size);
        const text = await file.text();
        const json = JSON.parse(text);
        const dataset = parseMLJson(json);
        await loadML(dataset);
      } catch (err) {
        setError(`JSON parse failed: ${errorMessage(err)}`);
      }
    },
    [loadML, setError]
  );

  return { loadCsv, loadDemo, loadML, loadJsonFile, processData };
}
