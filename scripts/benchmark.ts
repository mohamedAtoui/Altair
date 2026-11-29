import { performance } from 'node:perf_hooks';
import { writeFileSync } from 'node:fs';
import os from 'node:os';
import { computeKnnEdges } from '../src/lib/graphProcessing';

const measurements = [];
for (const count of [250, 500, 1000, 2000]) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions.set([Math.sin(i * .37), Math.cos(i * .59), Math.sin(i * .71)], i * 3);
  }
  computeKnnEdges(positions, count, 4);
  const samples = [];
  let edgeCount = 0;
  for (let repeat = 0; repeat < 5; repeat++) {
    const start = performance.now();
    edgeCount = computeKnnEdges(positions, count, 4).length;
    samples.push(performance.now() - start);
  }
  samples.sort((a,b) => a-b);
  measurements.push({rows:count, edges:edgeCount, median_ms:Number(samples[2].toFixed(2)), max_ms:Number(samples[4].toFixed(2))});
}
const output = JSON.stringify({method:'CPU k-NN construction only; 1 warm-up and 5 timed runs; k=4',
  node:process.version, platform:process.platform, architecture:process.arch,
  cpu:os.cpus()[0]?.model, measurements,
  limitation:'Not a browser frame-rate, UMAP, mobile, or GPU rendering benchmark.'}, null, 2) + '\n';
writeFileSync(process.argv[2] ?? 'docs/performance.json', output);
console.log(output);
