# Altair / Latent Space

[Open the demo](https://mohamedatoui.github.io/Altair/)

A browser workspace for exploring tabular data, vectors, and attention-shaped
matrices in 3D. Upload CSV or JSON, inspect individual rows, and switch layouts.
Mouse and keyboard controls work immediately; camera gestures are optional.

## Run

Node.js 22.12 or newer and npm:

```bash
npm ci
npm run dev
```

Open `http://localhost:5173` and choose **Explore sample data**. No account, camera,
or API key is required. Four seeded synthetic demos are bundled. They illustrate
word clusters, attention, digit-labelled points, and training snapshots; they are
not measurements from GloVe, MNIST, or a trained transformer.

```bash
npm run lint
npm test
npm run build
npm run preview
```

## Controls

- Drag to orbit, scroll to zoom; arrow keys rotate, +/− zoom, and 0 resets.
- Use **Inspect point** to select a row with the keyboard.
- Choose Hubs, Clusters, or Similarity through labelled layout buttons.
- Start the camera only if you want gesture control. Denying permission keeps the
  rest of the workspace available.

CSV/JSON processing stays in the browser. Optional hand tracking downloads a
pinned MediaPipe runtime and model; video processing runs locally.

## What the layouts mean

| View | Meaning |
|---|---|
| Hubs | Artificial arrangement around a well-connected point |
| Clusters | Groups supplied category labels; positions are illustrative |
| Similarity | Nearest neighbours in the displayed 3D coordinates |
| Attention | Supplied matrix weights, thresholded for display |

Projection distance is not original-space cosine similarity. A visual cluster
alone is not evidence of a learned semantic relationship.

## Input and scale

Uploads are capped at 2 MiB, 2,000 rows, and 1,024 columns. Visible graph updates
are capped at 8,000 edges; dense inputs receive an error. Invalid or nonfinite
matrices are rejected. See [input formats and limits](docs/inputs.md).

The [committed CPU measurements](docs/performance.json) cover k-NN construction
from 250 to 2,000 points. They are not browser frame-rate or mobile benchmarks.
UMAP runs in a worker; graph construction and animation still use the CPU.

## Structure

- `src/components/` — 3D scene and interface.
- `src/hooks/`, `src/stores/` — loading, interaction, and application state.
- `src/lib/` — input validation, layouts, synthetic demos, and processing.
- `tests/` — input and graph regressions; `scripts/benchmark.ts` — CPU measurements.

The Pages workflow builds the demo at `/Altair/` after GitHub Pages is enabled
with **GitHub Actions** as its source. Reproduce that build with
`VITE_BASE_PATH=/Altair/ npm run build`. Any static host can serve `dist/`; camera
access requires HTTPS or localhost.
