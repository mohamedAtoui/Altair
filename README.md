# Altair — Topologies of Thoughts

Upload a CSV, watch it become a 3D particle cloud, and reshape it with your
hands. Altair renders each row as a point in space, draws the graph between
them, and lets you push, grab and re-layout the cloud through your webcam — hand
tracking runs on-device via MediaPipe, so video frames never leave the browser.

![Orbiting a 2,200-point cloud in decentralized topology: clusters of particles linked by sparse bridge edges, rotating in 3D](docs/assets/hero.gif)

## Three ways to see the same data

The same rows, relaid out three ways. Swipe left or right to cycle between them;
transitions animate over 800 ms.

| Centralized | Decentralized | Distributed |
|---|---|---|
| ![Hub and spoke: every node wired to one centre](docs/assets/topology-centralized.png) | ![Dense local groups with sparse bridges between them](docs/assets/topology-decentralized.png) | ![k-nearest-neighbour mesh](docs/assets/topology-distributed.png) |
| One hub connects to everything. The hub renders at 3× size. | Clusters form per category, joined by a few bridges. | Each node links to its 4 nearest neighbours. |

<sub>Captured headlessly from a 2,200-row dataset, positions mapped to three
numeric columns and colour to a categorical one.</sub>

## Hand gestures

Six gestures, classified from MediaPipe's 21 hand landmarks at ~30 fps:

| Gesture | Action | How it is detected |
|---|---|---|
| Open hand | Push particles away from your palm | none of the below |
| Pinch | Select a single point | thumb–index distance < 0.05 |
| Fist | Collapse the cloud toward your hand | mean finger curl < 0.08 |
| Point | Highlight one category, dim the rest | index extended > 0.15 |
| Swipe left / right | Cycle topology | palm velocity > 0.04 over ≥ 5 frames |

Raw landmarks are jittery, so the palm centre runs through a One-Euro filter and
gestures debounce over 3 frames before they fire. Swipes carry a 1.5 s cooldown
so one flick does not skip two modes.

![The full interface: data import, column mapping, category filters and live statistics](docs/assets/interface.png)

## The pipeline

1. Parse the CSV (PapaParse) and classify every column as numeric, categorical
   or text.
2. Auto-map columns to position, colour and size — or override any of them.
3. Position either from three chosen columns, or by **UMAP** projecting all
   numeric columns into 3D. UMAP runs in a web worker so the frame loop never
   stalls.
4. Build a k-NN graph for the edges.
5. Render every point from **one instanced mesh** — a single draw call — with a
   bloom pass over the top.

Physics (repulsion, springs, collapse, damping) runs in JavaScript over
`Float32Array`s and writes instance matrices each frame. The GPU does the
drawing, not the simulation — there are no compute shaders here.

**On scale:** there is no particle cap. The count is simply your CSV's row
count, so it is bounded by what the simulation loop can push per frame rather
than by any constant in the code. The images above are 2,200 points; the four
bundled demo datasets are 80–400.

## Run it

```bash
npm ci
npm run dev
```

Open `http://localhost:5173` and allow camera access. Not deployed anywhere yet
— it needs a webcam, so it is a run-locally project for now.

MediaPipe's WASM runtime and hand-landmark model are fetched from a CDN on first
load, so the first run needs network access even though inference is local.

## Layout

```
src/
  components/scene/   particles, edges, labels, hand cursor — the Three.js side
  components/ui/      import panel, topology selector, filters, onboarding
  hooks/              hand tracking, gesture classification, physics, data load
  lib/                gestureDetection, particlePhysics, layoutEngine, umapWorker
  stores/             six Zustand stores: app, data, particles, graph, hand, presentation
  constants/          every tunable in one file
```

## Stack

React 19 · TypeScript · Vite 7 · Three.js via React Three Fiber + drei ·
`@react-three/postprocessing` for bloom · MediaPipe Tasks Vision · umap-js ·
PapaParse · D3 scales · Zustand.
