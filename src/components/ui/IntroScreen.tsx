// ── LATENT SPACE — Intro Screen ─────────────────────────────────────
import React, { useState, useEffect } from 'react';

const KEYFRAMES = `
@keyframes ls-glow {
  0%, 100% { text-shadow: 0 0 20px rgba(0,255,163,0.3), 0 0 60px rgba(0,255,163,0.1); }
  50% { text-shadow: 0 0 40px rgba(0,255,163,0.5), 0 0 80px rgba(0,255,163,0.2); }
}
@keyframes ls-fade-in {
  0% { opacity: 0; transform: translateY(20px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes ls-card-in {
  0% { opacity: 0; transform: translateY(30px) scale(0.95); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
`;

interface IntroScreenProps {
  onBegin: () => void;
}

const CAPABILITIES = [
  {
    title: 'Embeddings',
    description: 'Explore high-dimensional word and sentence vectors in 3D space',
    icon: '\u2022\u2022\u2022',
  },
  {
    title: 'Attention',
    description: 'Visualize transformer attention patterns across layers and heads',
    icon: '\u2192\u2190',
  },
  {
    title: 'Training',
    description: 'Watch embeddings evolve from chaos to structure across epochs',
    icon: '\u25B6',
  },
];

export const IntroScreen: React.FC<IntroScreenProps> = ({ onBegin }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.textContent = KEYFRAMES;
    document.head.appendChild(styleEl);
    setMounted(true);
    return () => {
      document.head.removeChild(styleEl);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 3000,
        background: '#000000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
      }}
    >
      {/* Title */}
      <div
        style={{
          fontSize: 42,
          fontWeight: 200,
          letterSpacing: '16px',
          textTransform: 'uppercase',
          color: '#ffffff',
          marginBottom: 16,
          animation: mounted ? 'ls-glow 3s ease-in-out infinite, ls-fade-in 1s ease-out' : 'none',
        }}
      >
        LATENT SPACE
      </div>

      {/* Subtitle */}
      <div
        style={{
          fontSize: 12,
          color: 'rgba(255,255,255,0.4)',
          letterSpacing: '4px',
          textTransform: 'uppercase',
          marginBottom: 60,
          animation: mounted ? 'ls-fade-in 1s ease-out 0.3s both' : 'none',
        }}
      >
        Explore AI model internals with your hands
      </div>

      {/* Capability cards */}
      <div
        style={{
          display: 'flex',
          gap: 24,
          marginBottom: 60,
        }}
      >
        {CAPABILITIES.map((cap, i) => (
          <div
            key={cap.title}
            style={{
              width: 200,
              padding: '24px 20px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.02)',
              textAlign: 'center',
              animation: mounted ? `ls-card-in 0.6s ease-out ${0.5 + i * 0.15}s both` : 'none',
            }}
          >
            <div
              style={{
                fontSize: 20,
                color: '#00ffa3',
                marginBottom: 12,
                letterSpacing: '4px',
              }}
            >
              {cap.icon}
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'rgba(255,255,255,0.9)',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                marginBottom: 8,
              }}
            >
              {cap.title}
            </div>
            <div
              style={{
                fontSize: 10,
                color: 'rgba(255,255,255,0.4)',
                lineHeight: 1.5,
              }}
            >
              {cap.description}
            </div>
          </div>
        ))}
      </div>

      {/* Begin button */}
      <button
        onClick={onBegin}
        style={{
          background: 'transparent',
          border: '1px solid #00ffa3',
          color: '#00ffa3',
          padding: '12px 40px',
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '4px',
          textTransform: 'uppercase',
          cursor: 'pointer',
          fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
          transition: 'all 200ms ease',
          animation: mounted ? 'ls-fade-in 0.6s ease-out 1s both' : 'none',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(0,255,163,0.1)';
          e.currentTarget.style.boxShadow = '0 0 20px rgba(0,255,163,0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        Begin
      </button>
    </div>
  );
};

export default IntroScreen;
