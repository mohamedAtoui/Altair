// ── LATENT SPACE — Export Guide Modal ────────────────────────────────
import React, { useState, useCallback } from 'react';
import { EMBEDDING_SNIPPET, ATTENTION_SNIPPET, TRAINING_SNIPPET } from '../../lib/pythonSnippets';

const TABS = [
  { id: 'embeddings', label: 'Embeddings', snippet: EMBEDDING_SNIPPET },
  { id: 'attention', label: 'Attention', snippet: ATTENTION_SNIPPET },
  { id: 'training', label: 'Training', snippet: TRAINING_SNIPPET },
] as const;

interface ExportGuideProps {
  onClose: () => void;
}

export const ExportGuide: React.FC<ExportGuideProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<string>('embeddings');
  const [copied, setCopied] = useState(false);

  const activeSnippet = TABS.find((t) => t.id === activeTab)?.snippet ?? '';

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(activeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const textarea = document.createElement('textarea');
      textarea.value = activeSnippet;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [activeSnippet]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2500,
        background: 'rgba(0,0,0,0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: 640,
          maxHeight: '80vh',
          background: '#0a0a0a',
          border: '1px solid rgba(255,255,255,0.15)',
          padding: 24,
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#00ffa3', letterSpacing: '2px', textTransform: 'uppercase' }}>
            Export from Python
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'rgba(255,255,255,0.5)',
              padding: '4px 12px',
              fontSize: 10,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Close
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2, marginBottom: 16 }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: activeTab === tab.id ? 'rgba(0,255,163,0.1)' : 'rgba(255,255,255,0.03)',
                border: activeTab === tab.id ? '1px solid rgba(0,255,163,0.3)' : '1px solid rgba(255,255,255,0.08)',
                color: activeTab === tab.id ? '#00ffa3' : 'rgba(255,255,255,0.5)',
                padding: '6px 16px',
                fontSize: 10,
                cursor: 'pointer',
                fontFamily: 'inherit',
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Code block */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={handleCopy}
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              background: 'rgba(0,0,0,0.8)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: copied ? '#00ffa3' : 'rgba(255,255,255,0.5)',
              padding: '4px 10px',
              fontSize: 9,
              cursor: 'pointer',
              fontFamily: 'inherit',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              zIndex: 1,
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
          <pre
            style={{
              background: '#050505',
              border: '1px solid rgba(255,255,255,0.08)',
              padding: 16,
              fontSize: 11,
              color: 'rgba(255,255,255,0.75)',
              lineHeight: 1.5,
              overflow: 'auto',
              maxHeight: '50vh',
              whiteSpace: 'pre-wrap',
              margin: 0,
            }}
          >
            {activeSnippet}
          </pre>
        </div>

        {/* Instructions */}
        <div style={{ marginTop: 16, fontSize: 10, color: 'rgba(255,255,255,0.35)', lineHeight: 1.6 }}>
          Save the output JSON file, then upload it using the data panel on the left.
        </div>
      </div>
    </div>
  );
};

export default ExportGuide;
