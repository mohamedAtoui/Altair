// ── LATENT SPACE — Python Export Snippets ────────────────────────────

export const EMBEDDING_SNIPPET = `import json
import numpy as np

# For HuggingFace models
from transformers import AutoTokenizer, AutoModel
import torch

model_name = "sentence-transformers/all-MiniLM-L6-v2"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModel.from_pretrained(model_name)

texts = ["your", "text", "data", "here"]

# Get embeddings
with torch.no_grad():
    inputs = tokenizer(texts, padding=True, truncation=True, return_tensors="pt")
    outputs = model(**inputs)
    embeddings = outputs.last_hidden_state[:, 0].numpy()

# Export for LATENT SPACE
dataset = {
    "type": "embeddings",
    "name": "My Embeddings",
    "data": {
        "labels": texts,
        "vectors": embeddings.tolist(),
        "clusters": ["group_a"] * len(texts),  # optional
        "dimensions": embeddings.shape[1]
    }
}

with open("embeddings.json", "w") as f:
    json.dump(dataset, f)
`;

export const ATTENTION_SNIPPET = `import json
import torch
from transformers import AutoTokenizer, AutoModel

model_name = "bert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModel.from_pretrained(model_name, output_attentions=True)

text = "The quick brown fox jumps over the lazy dog"
inputs = tokenizer(text, return_tensors="pt")

with torch.no_grad():
    outputs = model(**inputs)

tokens = tokenizer.convert_ids_to_tokens(inputs["input_ids"][0])
attentions = outputs.attentions  # tuple of (batch, heads, seq, seq)

# Export for LATENT SPACE
layers = []
for layer_attn in attentions:
    heads = []
    attn = layer_attn[0]  # first batch
    for h in range(attn.shape[0]):
        heads.append({
            "name": f"Head {h}",
            "weights": attn[h].numpy().tolist()
        })
    layers.append({"heads": heads})

dataset = {
    "type": "attention",
    "name": "BERT Attention",
    "data": {
        "tokens": tokens,
        "layers": layers
    }
}

with open("attention.json", "w") as f:
    json.dump(dataset, f)
`;

export const TRAINING_SNIPPET = `import json
import numpy as np
from sklearn.manifold import TSNE

# During training, save embeddings at each epoch
epochs_data = []

for epoch in range(num_epochs):
    # ... your training loop ...
    loss = train_one_epoch(model, dataloader)

    # Get embeddings from model
    with torch.no_grad():
        embeddings = model.get_embeddings(data).numpy()

    # Reduce to 3D
    tsne = TSNE(n_components=3, random_state=42)
    reduced = tsne.fit_transform(embeddings)

    epochs_data.append({
        "epoch": epoch + 1,
        "loss": float(loss),
        "vectors": reduced.tolist()
    })

# Export for LATENT SPACE
dataset = {
    "type": "training",
    "name": "Training Dynamics",
    "data": {
        "labels": [f"sample_{i}" for i in range(len(data))],
        "clusters": cluster_labels,  # optional
        "epochs": epochs_data
    }
}

with open("training.json", "w") as f:
    json.dump(dataset, f)
`;
