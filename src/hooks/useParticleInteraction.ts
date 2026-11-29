import { useRef, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { useParticleStore } from '../stores/useParticleStore';
import { useHandStore } from '../stores/useHandStore';
import { useDataStore } from '../stores/useDataStore';
import { useGraphStore } from '../stores/useGraphStore';
import { useMLStore } from '../stores/useMLStore';
import { Gesture } from '../types/index';
import type { TopologyMode } from '../types/index';
import {
  applyRepel,
  applyCollapse,
  applySpringBack,
  dampPositions,
  findNearestParticle,
  computeCentroids,
} from '../lib/particlePhysics';
import {
  computeHubsLayout,
  computeClustersLayout,
  computeSimilarityLayout,
} from '../lib/layoutEngine';
import { computeAttentionLayout } from '../lib/attentionLayout';
import { attentionToDataRows, trainingToDataRows } from '../lib/mlDataLoader';
import { computeTopologyColors } from '../lib/dataProcessing';
import { SELECT_DISTANCE, TOPOLOGY_TRANSITION_MS, SWIPE_COOLDOWN_MS } from '../constants/index';
import { EMBEDDING_CLUSTER_COLORS } from '../lib/mlColorSchemes';
import { schemeTableau10 } from 'd3-scale-chromatic';

const TOPOLOGY_ORDER: TopologyMode[] = ['hubs', 'clusters', 'similarity'];

export function useParticleInteraction() {
  const categoryIndicesRef = useRef<Int32Array>(new Int32Array(0));
  const centroidsRef = useRef<Map<number, [number, number, number]>>(new Map());
  const baseColorsRef = useRef<Float32Array>(new Float32Array(0));
  const swipeCooldownRef = useRef(0);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const switchTopology = useCallback((newMode: TopologyMode) => {
    const particle = useParticleStore.getState();
    const dataStore = useDataStore.getState();
    const graphStore = useGraphStore.getState();
    const mlStore = useMLStore.getState();

    if (particle.count === 0) return;

    const { basePositions, count } = particle;
    const catIndices = categoryIndicesRef.current;

    // Get category names for cluster labels
    const colorCol = dataStore.columns.find((c) => c.name === dataStore.mapping.colorColumn);
    const categoryNames = colorCol?.categories ?? [];
    const categoryColors = mlStore.datasetType
      ? EMBEDDING_CLUSTER_COLORS.slice(0, categoryNames.length)
      : (schemeTableau10.slice(0, categoryNames.length) as unknown as string[]);

    // Get labels for edge labels
    const labelCol = dataStore.mapping.labelColumn;
    const labels = labelCol ? dataStore.rows.map((r) => String(r[labelCol] ?? '')) : undefined;

    let newPositions: Float32Array;
    let newEdges = graphStore.edges;

    // Clear old state
    useGraphStore.setState({ edgeLabels: [], clusterLabels: [], hubNodeIndex: null });

    switch (newMode) {
      case 'hubs': {
        const result = computeHubsLayout(basePositions, count, graphStore.edges);
        newPositions = result.positions;
        newEdges = result.edges;
        useGraphStore.setState({ hubNodeIndex: result.hubIndex });
        break;
      }
      case 'clusters': {
        const result = computeClustersLayout(
          basePositions, count, catIndices, categoryNames, categoryColors
        );
        newPositions = result.positions;
        newEdges = result.edges;
        useGraphStore.setState({ clusterLabels: result.clusterLabels });
        break;
      }
      case 'attention': {
        if (mlStore.attentionData) {
          const { edges } = attentionToDataRows(mlStore.attentionData, mlStore.currentLayer, mlStore.currentHead);
          const result = computeAttentionLayout(count, edges);
          newPositions = result.positions;
          newEdges = result.edges;
        } else {
          newPositions = new Float32Array(basePositions);
          newEdges = graphStore.edges;
        }
        break;
      }
      case 'similarity':
      default: {
        const result = computeSimilarityLayout(basePositions, count, 4, labels);
        newPositions = result.positions;
        newEdges = result.edges;
        useGraphStore.setState({ edgeLabels: result.edgeLabels });
        break;
      }
    }

    // Compute topology-specific colors
    const topologyColors = computeTopologyColors(
      count,
      newMode,
      newMode === 'hubs' ? useGraphStore.getState().hubNodeIndex : null,
      catIndices,
    );

    // Apply animated transition
    useParticleStore.getState().setTargetPositions(newPositions);
    useGraphStore.setState({ edges: newEdges, topologyMode: newMode });

    // Update colors
    const { colors } = useParticleStore.getState();
    for (let i = 0; i < count * 3; i++) {
      colors[i] = topologyColors[i];
    }
    baseColorsRef.current = new Float32Array(topologyColors);

    // After transition settles, commit positions
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = setTimeout(() => {
      useParticleStore.getState().commitPositions();
    }, TOPOLOGY_TRANSITION_MS);
  }, []);

  useFrame((_, delta) => {
    const particle = useParticleStore.getState();
    const hand = useHandStore.getState();

    if (particle.count === 0) return;

    const { currentPositions, targetPositions, basePositions, colors, sizes, count } = particle;
    const [hx, hy, hz] = hand.worldPosition;

    // Store base colors on first frame
    if (baseColorsRef.current.length !== colors.length) {
      baseColorsRef.current = new Float32Array(colors);
    }

    // Update category indices when data changes
    if (categoryIndicesRef.current.length !== count) {
      categoryIndicesRef.current = new Int32Array(count);
    }

    // Update swipe cooldown
    if (swipeCooldownRef.current > 0) {
      swipeCooldownRef.current -= delta * 1000;
    }

    const mlStore = useMLStore.getState();

    switch (hand.currentGesture) {
      case Gesture.SwipeLeft:
      case Gesture.SwipeRight: {
        if (swipeCooldownRef.current <= 0) {
          const direction = hand.currentGesture === Gesture.SwipeRight ? 1 : -1;

          // Context-aware navigation
          if (mlStore.datasetType === 'attention' && mlStore.attentionData) {
            // Swipe cycles layers
            const newLayer = (mlStore.currentLayer + direction + mlStore.totalLayers) % mlStore.totalLayers;
            mlStore.setCurrentLayer(newLayer);
            switchTopology('attention');
          } else if (mlStore.datasetType === 'training' && mlStore.trainingData) {
            // Swipe cycles epochs
            const newEpoch = (mlStore.currentEpoch + direction + mlStore.totalEpochs) % mlStore.totalEpochs;
            mlStore.setCurrentEpoch(newEpoch);
            // Reload epoch data
            const { preReducedPositions } = trainingToDataRows(mlStore.trainingData, newEpoch);
            // Update positions inline for smooth transition
            if (preReducedPositions) {
              const newTargets = new Float32Array(count * 3);
              const scale = 4.0;
              const dims = [0, 1, 2];
              const mins = dims.map((d: number) => Math.min(...preReducedPositions.map((p: number[]) => p[d])));
              const maxs = dims.map((d: number) => Math.max(...preReducedPositions.map((p: number[]) => p[d])));
              for (let i = 0; i < Math.min(count, preReducedPositions.length); i++) {
                for (let d = 0; d < 3; d++) {
                  const range = maxs[d] - mins[d] || 1;
                  newTargets[i * 3 + d] = ((preReducedPositions[i][d] - mins[d]) / range * 2 - 1) * scale;
                }
              }
              useParticleStore.getState().setTargetPositions(newTargets);
            }
          } else {
            // Default: cycle topologies
            const currentIdx = TOPOLOGY_ORDER.indexOf(useGraphStore.getState().topologyMode);
            const effective = currentIdx >= 0 ? currentIdx : 0;
            const newIdx = (effective + direction + TOPOLOGY_ORDER.length) % TOPOLOGY_ORDER.length;
            switchTopology(TOPOLOGY_ORDER[newIdx]);
          }
          swipeCooldownRef.current = SWIPE_COOLDOWN_MS;
        }
        break;
      }

      case Gesture.OpenHand:
        applyRepel(currentPositions, targetPositions, basePositions, hx, hy, hz, count);
        break;

      case Gesture.Fist: {
        if (mlStore.datasetType === 'attention') {
          // In attention mode: prune to top-k strongest edges
          const graphStore = useGraphStore.getState();
          const edges = graphStore.edges;
          if (edges.length > 10) {
            const sorted = [...edges].sort((a, b) => b.weight - a.weight);
            const topK = sorted.slice(0, Math.max(10, Math.floor(edges.length * 0.3)));
            useGraphStore.setState({ edges: topK });
          }
        } else {
          if (centroidsRef.current.size === 0 && count > 0) {
            centroidsRef.current = computeCentroids(
              basePositions,
              categoryIndicesRef.current,
              count
            );
          }
          applyCollapse(targetPositions, count, centroidsRef.current, categoryIndicesRef.current, basePositions);
        }
        break;
      }

      case Gesture.Pinch: {
        applySpringBack(targetPositions, basePositions, count);
        const { index } = findNearestParticle(
          currentPositions, count, hx, hy, hz, SELECT_DISTANCE
        );
        useParticleStore.setState({ selectedIndex: index >= 0 ? index : null });

        // Neighbor highlighting for embeddings
        if (index >= 0 && mlStore.datasetType === 'embeddings') {
          const k = 5;
          const dists: { idx: number; dist: number }[] = [];
          const i3 = index * 3;
          for (let j = 0; j < count; j++) {
            if (j === index) continue;
            const j3 = j * 3;
            const dx = currentPositions[i3] - currentPositions[j3];
            const dy = currentPositions[i3 + 1] - currentPositions[j3 + 1];
            const dz = currentPositions[i3 + 2] - currentPositions[j3 + 2];
            dists.push({ idx: j, dist: dx * dx + dy * dy + dz * dz });
          }
          dists.sort((a, b) => a.dist - b.dist);
          const neighbors = new Set(dists.slice(0, k).map((d) => d.idx));
          neighbors.add(index);

          for (let i = 0; i < count; i++) {
            const ci3 = i * 3;
            const mult = neighbors.has(i) ? 1.5 : 0.2;
            colors[ci3] += (baseColorsRef.current[ci3] * mult - colors[ci3]) * 0.15;
            colors[ci3 + 1] += (baseColorsRef.current[ci3 + 1] * mult - colors[ci3 + 1]) * 0.15;
            colors[ci3 + 2] += (baseColorsRef.current[ci3 + 2] * mult - colors[ci3 + 2]) * 0.15;
          }
        }
        break;
      }

      case Gesture.Point: {
        applySpringBack(targetPositions, basePositions, count);
        const { index: nearIdx } = findNearestParticle(
          currentPositions, count, hx, hy, hz, SELECT_DISTANCE * 2
        );
        if (nearIdx >= 0) {
          const catIdx = categoryIndicesRef.current[nearIdx];
          const base = baseColorsRef.current;
          // Highlight matching cluster brighter, dim others strongly
          for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const isSame = categoryIndicesRef.current[i] === catIdx;
            const mult = isSame ? 1.2 : 0.25;
            colors[i3] += (base[i3] * mult - colors[i3]) * 0.1;
            colors[i3 + 1] += (base[i3 + 1] * mult - colors[i3 + 1]) * 0.1;
            colors[i3 + 2] += (base[i3 + 2] * mult - colors[i3 + 2]) * 0.1;
          }
        }
        break;
      }

      default:
        // Spring back + restore colors
        applySpringBack(targetPositions, basePositions, count);
        useParticleStore.setState({ selectedIndex: null });
        centroidsRef.current.clear();
        // Restore base colors
        for (let i = 0; i < count * 3; i++) {
          colors[i] += (baseColorsRef.current[i] - colors[i]) * 0.05;
        }
        break;
    }

    // Apply damping for smooth movement
    dampPositions(currentPositions, targetPositions, count, delta);

    // Apply filter visibility (lerp scale toward 0 for hidden items)
    const dataStore = useDataStore.getState();
    const filters = dataStore.filters;
    const mapping = dataStore.mapping;
    const rows = dataStore.rows;
    if (mapping.colorColumn && Object.keys(filters).length > 0) {
      const { scales } = particle;
      for (let i = 0; i < count; i++) {
        const val = rows[i]?.[mapping.colorColumn];
        const visible = val === undefined || filters[String(val)] !== false;
        const target = visible ? 1 : 0;
        scales[i] += (target - scales[i]) * 0.1;
      }
    }
  });

  return {
    setCategoryIndices: (indices: Int32Array) => {
      categoryIndicesRef.current = indices;
      centroidsRef.current.clear();
    },
    setBaseColors: (c: Float32Array) => {
      baseColorsRef.current = new Float32Array(c);
    },
    switchTopology,
  };
}
