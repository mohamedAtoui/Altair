// ── LATENT SPACE — ML Demo Data Generators ──────────────────────────
import type { MLDataset } from '../types/ml';

/** Deterministic PRNG (Park-Miller). */
function createPRNG(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function gaussian(rng: () => number): number {
  const u1 = rng();
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1 + 1e-10)) * Math.cos(2 * Math.PI * u2);
}

// ────────────────────────────────────────────────────────────
// 1. Word Embeddings (~500 words, synthetic GloVe-style 50d)
// ────────────────────────────────────────────────────────────

const WORD_CLUSTERS: Record<string, string[]> = {
  emotions: [
    'happy', 'sad', 'angry', 'fearful', 'joyful', 'anxious', 'excited', 'calm', 'frustrated',
    'grateful', 'hopeful', 'lonely', 'proud', 'ashamed', 'surprised', 'disgusted', 'envious',
    'content', 'melancholy', 'ecstatic', 'irritated', 'serene', 'nervous', 'delighted',
    'sorrowful', 'furious', 'cheerful', 'gloomy', 'elated', 'worried', 'peaceful', 'agitated',
    'amused', 'distressed', 'tender', 'hostile', 'sympathetic', 'indifferent', 'passionate',
    'apathetic', 'nostalgic', 'resentful', 'compassionate', 'bitter', 'euphoric', 'somber',
    'wistful', 'contempt', 'blissful', 'despondent',
  ],
  animals: [
    'dog', 'cat', 'horse', 'elephant', 'tiger', 'lion', 'eagle', 'dolphin', 'whale', 'bear',
    'wolf', 'fox', 'rabbit', 'deer', 'hawk', 'owl', 'snake', 'turtle', 'shark', 'penguin',
    'gorilla', 'cheetah', 'leopard', 'zebra', 'giraffe', 'rhino', 'hippo', 'koala', 'panda',
    'otter', 'raccoon', 'squirrel', 'parrot', 'flamingo', 'swan', 'salmon', 'octopus',
    'jellyfish', 'butterfly', 'dragonfly', 'beetle', 'spider', 'ant', 'bee', 'crow',
    'raven', 'sparrow', 'robin', 'falcon', 'panther',
  ],
  technology: [
    'computer', 'software', 'algorithm', 'database', 'network', 'server', 'cloud', 'api',
    'framework', 'encryption', 'blockchain', 'neural', 'tensor', 'gradient', 'model',
    'training', 'inference', 'processor', 'memory', 'bandwidth', 'latency', 'throughput',
    'virtualization', 'container', 'microservice', 'pipeline', 'deployment', 'monitoring',
    'debugging', 'compiler', 'runtime', 'kernel', 'driver', 'firmware', 'protocol',
    'socket', 'packet', 'router', 'firewall', 'proxy', 'cache', 'index', 'query',
    'schema', 'migration', 'backup', 'cluster', 'shard', 'replica', 'orchestration',
  ],
  science: [
    'atom', 'molecule', 'cell', 'gene', 'protein', 'neuron', 'photon', 'electron',
    'proton', 'neutron', 'gravity', 'entropy', 'velocity', 'momentum', 'wavelength',
    'frequency', 'amplitude', 'spectrum', 'radiation', 'isotope', 'catalyst', 'enzyme',
    'chromosome', 'mitosis', 'evolution', 'mutation', 'organism', 'ecosystem', 'habitat',
    'species', 'genome', 'plasma', 'quark', 'boson', 'fermion', 'relativity', 'quantum',
    'thermodynamics', 'kinetics', 'optics', 'acoustics', 'magnetism', 'diffusion',
    'osmosis', 'synthesis', 'reaction', 'compound', 'element', 'alloy', 'polymer',
  ],
  nature: [
    'mountain', 'river', 'ocean', 'forest', 'desert', 'valley', 'glacier', 'volcano',
    'island', 'canyon', 'meadow', 'prairie', 'tundra', 'savanna', 'marsh', 'lagoon',
    'reef', 'cave', 'cliff', 'waterfall', 'lake', 'stream', 'pond', 'ridge', 'plateau',
    'dune', 'fjord', 'delta', 'basin', 'peninsula', 'archipelago', 'atoll', 'geyser',
    'spring', 'rapids', 'estuary', 'wetland', 'grove', 'thicket', 'bluff', 'summit',
    'peak', 'slope', 'ravine', 'gorge', 'ledge', 'shore', 'coast', 'bay', 'harbor',
  ],
  food: [
    'bread', 'rice', 'pasta', 'soup', 'salad', 'steak', 'chicken', 'fish', 'shrimp',
    'tofu', 'cheese', 'butter', 'cream', 'yogurt', 'milk', 'egg', 'flour', 'sugar',
    'salt', 'pepper', 'garlic', 'onion', 'tomato', 'potato', 'carrot', 'broccoli',
    'spinach', 'mushroom', 'avocado', 'lemon', 'orange', 'apple', 'banana', 'grape',
    'strawberry', 'blueberry', 'mango', 'pineapple', 'coconut', 'almond', 'walnut',
    'chocolate', 'vanilla', 'cinnamon', 'ginger', 'basil', 'mint', 'thyme', 'cumin', 'saffron',
  ],
  music: [
    'melody', 'harmony', 'rhythm', 'chord', 'tempo', 'pitch', 'beat', 'bass', 'treble',
    'piano', 'guitar', 'violin', 'drums', 'trumpet', 'saxophone', 'flute', 'cello',
    'harp', 'clarinet', 'oboe', 'orchestra', 'symphony', 'concerto', 'sonata', 'opera',
    'jazz', 'blues', 'rock', 'classical', 'folk', 'reggae', 'gospel', 'funk', 'soul',
    'crescendo', 'diminuendo', 'staccato', 'legato', 'forte', 'adagio', 'allegro',
    'vibrato', 'arpeggio', 'cadence', 'octave', 'scale', 'key', 'minor', 'major', 'sharp',
  ],
  sports: [
    'soccer', 'basketball', 'tennis', 'baseball', 'football', 'cricket', 'rugby',
    'volleyball', 'hockey', 'golf', 'swimming', 'boxing', 'wrestling', 'fencing',
    'archery', 'cycling', 'rowing', 'sailing', 'skiing', 'snowboard', 'marathon',
    'sprint', 'hurdle', 'javelin', 'discus', 'relay', 'triathlon', 'decathlon',
    'gymnastics', 'diving', 'surfing', 'climbing', 'karate', 'judo', 'taekwondo',
    'badminton', 'squash', 'polo', 'lacrosse', 'handball', 'curling', 'bobsled',
    'biathlon', 'pentathlon', 'dressage', 'slalom', 'luge', 'skeleton', 'freestyle', 'relay',
  ],
  colors: [
    'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'cyan', 'magenta',
    'turquoise', 'crimson', 'scarlet', 'maroon', 'navy', 'cobalt', 'azure', 'teal',
    'emerald', 'jade', 'lime', 'olive', 'gold', 'amber', 'coral', 'salmon', 'ivory',
    'pearl', 'silver', 'charcoal', 'slate', 'lavender', 'violet', 'indigo', 'plum',
    'burgundy', 'rust', 'copper', 'bronze', 'beige', 'tan', 'khaki', 'mauve', 'lilac',
    'peach', 'apricot', 'sienna', 'umber', 'ochre', 'cerulean', 'vermillion',
  ],
  weather: [
    'sunshine', 'rain', 'snow', 'wind', 'storm', 'thunder', 'lightning', 'fog', 'mist',
    'hail', 'sleet', 'drizzle', 'tornado', 'hurricane', 'cyclone', 'blizzard', 'drought',
    'frost', 'dew', 'rainbow', 'cloud', 'overcast', 'breeze', 'gale', 'monsoon',
    'typhoon', 'heatwave', 'coldfront', 'humidity', 'pressure', 'temperature', 'climate',
    'forecast', 'barometer', 'thermometer', 'precipitation', 'condensation', 'evaporation',
    'atmosphere', 'stratosphere', 'troposphere', 'ozone', 'aurora', 'solstice', 'equinox',
    'twilight', 'dawn', 'dusk', 'sunrise', 'sunset',
  ],
};

export function generateWordEmbeddings(): MLDataset {
  const rng = createPRNG(42);
  const dim = 50;
  const labels: string[] = [];
  const vectors: number[][] = [];
  const clusters: string[] = [];
  const frequencies: number[] = [];

  // Generate a cluster centroid for each category
  const clusterNames = Object.keys(WORD_CLUSTERS);
  const centroids: Record<string, number[]> = {};
  for (const name of clusterNames) {
    const centroid = Array.from({ length: dim }, () => gaussian(rng) * 2);
    centroids[name] = centroid;
  }

  for (const [cluster, words] of Object.entries(WORD_CLUSTERS)) {
    const centroid = centroids[cluster];
    for (const word of words) {
      labels.push(word);
      clusters.push(cluster);
      frequencies.push(Math.floor(rng() * 9000 + 1000));

      // Vector = centroid + noise
      const vec = centroid.map((c) => c + gaussian(rng) * 0.5);
      vectors.push(vec);
    }
  }

  return {
    type: 'embeddings',
    name: 'Synthetic Word Clusters',
    description: 'Synthetic 50-dimensional vectors around hand-picked word categories; not trained GloVe vectors',
    data: { labels, vectors, clusters, frequencies, dimensions: dim },
  };
}

// ────────────────────────────────────────────────────────────
// 2. Transformer Attention (6 layers, 4 heads)
// ────────────────────────────────────────────────────────────

export function generateTransformerAttention(): MLDataset {
  const rng = createPRNG(123);
  const tokens = [
    'The', 'quick', 'brown', 'fox', 'jumps', 'over', 'the', 'lazy',
    'dog', 'and', 'runs', 'through', 'the', 'green', 'meadow', 'swiftly',
    'before', 'sunset', 'arrives', '.',
  ];
  const numTokens = tokens.length;
  const numLayers = 6;
  const numHeads = 4;

  const layers = [];

  for (let l = 0; l < numLayers; l++) {
    const heads = [];
    for (let h = 0; h < numHeads; h++) {
      const weights: number[][] = [];
      for (let i = 0; i < numTokens; i++) {
        const row: number[] = [];
        let sum = 0;

        for (let j = 0; j < numTokens; j++) {
          let w = rng() * 0.1;

          // Pattern 1 (head 0): diagonal / local attention
          if (h === 0) {
            const dist = Math.abs(i - j);
            w += Math.exp(-dist * 0.5) * (0.5 + l * 0.08);
          }
          // Pattern 2 (head 1): positional / attend to start
          if (h === 1) {
            if (j <= 1) w += 0.3 + l * 0.05;
            if (j === i) w += 0.2;
          }
          // Pattern 3 (head 2): content-based / attend to nouns & verbs
          if (h === 2) {
            const contentWords = [1, 2, 3, 4, 7, 8, 10, 13, 14, 17];
            if (contentWords.includes(j)) w += 0.25 + rng() * 0.15;
          }
          // Pattern 4 (head 3): broad / distributed attention
          if (h === 3) {
            w += 0.15 + rng() * 0.1;
            // Slightly more attention to nearby tokens
            const dist = Math.abs(i - j);
            w += Math.exp(-dist * 0.3) * 0.1;
          }

          row.push(w);
          sum += w;
        }

        // Softmax normalization
        const normalized = row.map((v) => v / (sum || 1));
        weights.push(normalized);
      }
      heads.push({ name: `Head ${h}`, weights });
    }
    layers.push({ name: `Layer ${l}`, heads });
  }

  return {
    type: 'attention',
    name: 'Synthetic Attention',
    description: 'Generated attention-shaped matrices; not measurements from a transformer',
    data: { tokens, layers },
  };
}

// ────────────────────────────────────────────────────────────
// 3. MNIST Digit Embeddings (~500 points, pre-reduced 3D)
// ────────────────────────────────────────────────────────────

export function generateMNISTEmbeddings(): MLDataset {
  const rng = createPRNG(256);
  const labels: string[] = [];
  const vectors: number[][] = [];
  const clusters: string[] = [];

  // 10 digit clusters, ~50 points each
  const digitCenters: [number, number, number][] = [
    [-3, 2, 1], [3, 3, -1], [-2, -3, 2], [2, -2, -2], [0, 3, 3],
    [-3, -1, -3], [3, -3, 1], [-1, 2, -3], [1, -1, 3], [2, 1, -1],
  ];

  for (let digit = 0; digit < 10; digit++) {
    const center = digitCenters[digit];
    const count = 45 + Math.floor(rng() * 15);

    for (let i = 0; i < count; i++) {
      labels.push(`digit_${digit}_${i}`);
      clusters.push(`${digit}`);
      vectors.push([
        center[0] + gaussian(rng) * 0.6,
        center[1] + gaussian(rng) * 0.6,
        center[2] + gaussian(rng) * 0.6,
      ]);
    }
  }

  return {
    type: 'embeddings',
    name: 'Synthetic Digit Clusters',
    description: 'Seeded 3D digit-labelled clusters; no MNIST images or model outputs',
    data: { labels, vectors, clusters, dimensions: 3 },
  };
}

// ────────────────────────────────────────────────────────────
// 4. Training Dynamics (10 epochs, random → clustered)
// ────────────────────────────────────────────────────────────

export function generateTrainingDynamics(): MLDataset {
  const rng = createPRNG(789);
  const numPoints = 200;
  const numClusters = 5;
  const numEpochs = 10;

  const clusterNames = ['Cluster A', 'Cluster B', 'Cluster C', 'Cluster D', 'Cluster E'];
  const labels: string[] = [];
  const clusterAssignments: string[] = [];

  // Final cluster centers
  const finalCenters: [number, number, number][] = [
    [-3, 3, 0], [3, 3, 1], [0, -3, 2], [-3, -2, -2], [3, -2, -1],
  ];

  // Initial random positions
  const initialPositions: [number, number, number][] = [];

  for (let i = 0; i < numPoints; i++) {
    const cluster = i % numClusters;
    labels.push(`point_${i}`);
    clusterAssignments.push(clusterNames[cluster]);
    initialPositions.push([
      gaussian(rng) * 3,
      gaussian(rng) * 3,
      gaussian(rng) * 3,
    ]);
  }

  const epochs = [];

  for (let e = 0; e < numEpochs; e++) {
    const t = e / (numEpochs - 1); // 0 → 1
    const loss = 2.5 * Math.exp(-t * 3) + 0.1 + rng() * 0.05;

    const vectors: number[][] = [];
    for (let i = 0; i < numPoints; i++) {
      const cluster = i % numClusters;
      const center = finalCenters[cluster];
      const initial = initialPositions[i];

      // Interpolate from random to clustered
      vectors.push([
        initial[0] * (1 - t) + (center[0] + gaussian(rng) * 0.4 * (1 - t * 0.7)) * t,
        initial[1] * (1 - t) + (center[1] + gaussian(rng) * 0.4 * (1 - t * 0.7)) * t,
        initial[2] * (1 - t) + (center[2] + gaussian(rng) * 0.4 * (1 - t * 0.7)) * t,
      ]);
    }

    epochs.push({ epoch: e + 1, loss: parseFloat(loss.toFixed(4)), vectors });
  }

  return {
    type: 'training',
    name: 'Synthetic Training Snapshots',
    description: 'Scripted snapshots illustrating cluster formation; not a training run',
    data: { labels, clusters: clusterAssignments, epochs },
  };
}
