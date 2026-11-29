import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRows, validateFileSize, MAX_FILE_BYTES, MAX_ROWS } from '../src/lib/dataValidation';
import { parseMLJson } from '../src/lib/mlDataLoader';
import { computeKnnEdges } from '../src/lib/graphProcessing';
import { analyzeColumns } from '../src/lib/dataProcessing';
import { computeHubsLayout, computeClustersLayout } from '../src/lib/layoutEngine';
import { generateMNISTEmbeddings, generateWordEmbeddings, generateTransformerAttention, generateTrainingDynamics } from '../src/lib/generateMLDemoData';

test('empty, oversized, nonrectangular and nonfinite uploads are rejected', () => {
  assert.throws(() => validateRows([]));
  assert.throws(() => validateRows(Array.from({length:MAX_ROWS + 1}, () => ({x:1}))));
  assert.throws(() => validateRows([{x:1}, {y:2}]));
  assert.throws(() => validateRows([{x:Infinity}]));
  assert.throws(() => validateRows([{x:[1,2]}]));
  assert.throws(() => validateFileSize(MAX_FILE_BYTES + 1));
  validateRows([{x:1, label:'one'}, {x:2, label:'two'}]);
});

test('ML schema validates dimensions and finite vectors', () => {
  assert.throws(() => parseMLJson({type:'embeddings', data:{labels:['a'], vectors:[[NaN]]}}));
  assert.throws(() => parseMLJson({type:'embeddings', data:{labels:['a','b'], vectors:[[1,2]]}}));
  assert.throws(() => parseMLJson({type:'attention', data:{tokens:['a','b'], layers:[{heads:[{weights:[[1],[1]]}]}]}}));
  for (const generate of [generateMNISTEmbeddings, generateWordEmbeddings, generateTransformerAttention, generateTrainingDynamics]) {
    assert.ok(parseMLJson(generate()));
  }
});

test('numeric detection does not accept word prefixes', () => {
  assert.notEqual(analyzeColumns([{x:'12cats'}, {x:'13dogs'}])[0].type, 'numeric');
});

test('graphs and layouts have finite bounded outputs', () => {
  const points = new Float32Array([0,0,0, 1,0,0, 0,1,0, 0,0,1]);
  const edges = computeKnnEdges(points, 4, 4);
  assert.equal(edges.length, 6);
  assert.ok(edges.every(edge => edge.source < edge.target));
  const hubs = computeHubsLayout(points, 4, edges);
  assert.equal(hubs.positions.length, 12);
  assert.ok([...hubs.positions].every(Number.isFinite));
  const clusters = computeClustersLayout(points, 4, new Int32Array([0,0,1,1]), ['a','b'], ['#fff','#000']);
  assert.ok([...clusters.positions].every(Number.isFinite));
  assert.ok(clusters.edges.length <= 6);
});
