# Inputs and limits

CSV requires a unique, nonempty header and consistent column counts. Numeric
columns are detected using whole values rather than numeric-looking word prefixes.
Empty/boolean scalar cells are allowed; nonnumeric values in a numeric mapping are
handled as zero during projection. Clean missing values before interpreting the
result statistically.

ML JSON has the envelope `{ "type": "embeddings", "data": { ... } }`. Supported
types are embeddings, attention, activations, and training. Use the interface's
export guide for complete examples. Vectors must be rectangular finite numeric
arrays, labels must align, and optional cluster/frequency arrays must have the
same row count.

The browser rejects files above 2 MiB and datasets above 2,000 rows or 1,024 columns.
Attention supports up to 256 tokens, 100 layers, and 64 heads per layer; training
supports up to 100 snapshots. These are defensive workload limits, not a promise
that every maximum-size combination is interactive on every machine. The file-size
limit bounds the total encoded workload too.

Graph updates above 8,000 visible edges are rejected. Attention display includes
weights above 0.05; use a sparse or smaller matrix if it exceeds the edge allowance.
Other layouts construct sparse graphs from the current coordinates or categories.

## Interpretation

UMAP can distort global distances. The displayed nearest-neighbour list measures
Euclidean distance after the current layout, including artificial hub/cluster
arrangements. It does not compute cosine similarity in the original embedding.
Category layouts reflect supplied labels rather than discovered clustering.

All bundled ML demonstrations are seeded synthetic data. Digit labels do not
indicate MNIST model outputs, and scripted snapshots do not measure training loss
from a real training run. Import a real export to inspect actual model data.

## Performance measurement

Run `npm run benchmark` to regenerate `docs/performance.json`. It times k=4 graph
construction on deterministic 3D points, after one warm-up, over five samples per
size. The saved machine/Node details explain the scope. At 2,000 rows the local
median is about 1.33 seconds; this work can pause the main thread. Start with a
few hundred points for a responsive session. No rendering-FPS or GPU claim follows
from these CPU timings.
