import { Html } from '@react-three/drei';
import { useParticleStore } from '../../stores/useParticleStore';
import { useDataStore } from '../../stores/useDataStore';
import { useGraphStore } from '../../stores/useGraphStore';
import { useMLStore } from '../../stores/useMLStore';

export function Tooltip3D() {
  const selectedIndex = useParticleStore((s) => s.selectedIndex);
  const currentPositions = useParticleStore((s) => s.currentPositions);
  const rows = useDataStore((s) => s.rows);
  const columns = useDataStore((s) => s.columns);
  const mapping = useDataStore((s) => s.mapping);
  const edges = useGraphStore((s) => s.edges);
  const topologyMode = useGraphStore((s) => s.topologyMode);
  const datasetType = useMLStore((s) => s.datasetType);

  if (selectedIndex === null || selectedIndex < 0) return null;
  if (!rows[selectedIndex]) return null;

  const i3 = selectedIndex * 3;
  const pos: [number, number, number] = [
    currentPositions[i3],
    currentPositions[i3 + 1] + 0.3,
    currentPositions[i3 + 2],
  ];

  const row = rows[selectedIndex];

  // Count connections in current topology
  const connectionCount = edges.filter(
    (e) => e.source === selectedIndex || e.target === selectedIndex
  ).length;

  // Get label and color column values
  const labelVal = mapping.labelColumn ? row[mapping.labelColumn] : null;
  const colorVal = mapping.colorColumn ? row[mapping.colorColumn] : null;

  // ML-specific tooltip content
  if (datasetType === 'embeddings') {
    // Find nearest neighbors and similarity
    const count = rows.length;
    const dists: { idx: number; dist: number }[] = [];
    for (let j = 0; j < count; j++) {
      if (j === selectedIndex) continue;
      const j3 = j * 3;
      const dx = currentPositions[i3] - currentPositions[j3];
      const dy = currentPositions[i3 + 1] - currentPositions[j3 + 1];
      const dz = currentPositions[i3 + 2] - currentPositions[j3 + 2];
      dists.push({ idx: j, dist: Math.sqrt(dx * dx + dy * dy + dz * dz) });
    }
    dists.sort((a, b) => a.dist - b.dist);
    const neighbors = dists.slice(0, 3);

    return (
      <Html position={pos} distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={tooltipContainer}>
          {labelVal && <div style={titleStyle}>{String(labelVal)}</div>}
          {colorVal && <div style={categoryStyle}>[{String(colorVal)}]</div>}

          {/* Nearest neighbors */}
          <div style={sectionLabel}>Nearest in this 3D view</div>
          {neighbors.map((n) => {
            const nLabel = mapping.labelColumn ? rows[n.idx]?.[mapping.labelColumn] : `#${n.idx}`;
            return (
              <div key={n.idx} style={neighborRow}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>{String(nLabel)}</span>
                <span style={{ color: 'rgba(0,229,255,0.7)', fontSize: 9 }}>
                  d={n.dist.toFixed(2)}
                </span>
              </div>
            );
          })}

          <div style={footerStyle}>
            {connectionCount} connections · {topologyMode}
          </div>
        </div>
      </Html>
    );
  }

  if (datasetType === 'attention') {
    // Attention: show token info and attended tokens
    const attended = edges
      .filter((e) => e.source === selectedIndex)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 3);

    const receivedFrom = edges
      .filter((e) => e.target === selectedIndex)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 3);

    return (
      <Html position={pos} distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={tooltipContainer}>
          {labelVal && <div style={titleStyle}>{String(labelVal)}</div>}
          <div style={categoryStyle}>[token {selectedIndex}]</div>

          {attended.length > 0 && (
            <>
              <div style={sectionLabel}>Attends to</div>
              {attended.map((e, i) => {
                const tLabel = mapping.labelColumn ? rows[e.target]?.[mapping.labelColumn] : `#${e.target}`;
                return (
                  <div key={i} style={neighborRow}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>{String(tLabel)}</span>
                    <span style={{ color: '#f7dc6f', fontSize: 9 }}>
                      {(e.weight * 100).toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </>
          )}

          {receivedFrom.length > 0 && (
            <>
              <div style={sectionLabel}>Attended by</div>
              {receivedFrom.map((e, i) => {
                const sLabel = mapping.labelColumn ? rows[e.source]?.[mapping.labelColumn] : `#${e.source}`;
                return (
                  <div key={i} style={neighborRow}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>{String(sLabel)}</span>
                    <span style={{ color: '#bb8fce', fontSize: 9 }}>
                      {(e.weight * 100).toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </>
          )}

          <div style={footerStyle}>{connectionCount} connections · attention</div>
        </div>
      </Html>
    );
  }

  // Default tooltip (non-ML or activations)
  const displayColumns = columns
    .filter((c) => c.name !== mapping.labelColumn && c.name !== mapping.colorColumn)
    .slice(0, 4);

  return (
    <Html position={pos} distanceFactor={8} style={{ pointerEvents: 'none' }}>
      <div style={tooltipContainer}>
        {labelVal && <div style={titleStyle}>{String(labelVal)}</div>}
        {colorVal && <div style={categoryStyle}>[{String(colorVal)}]</div>}

        {displayColumns.map((col) => (
          <div key={col.name} style={{ marginBottom: 4 }}>
            <div style={colLabelStyle}>{col.name}</div>
            <div style={colValueStyle}>
              {typeof row[col.name] === 'number'
                ? (row[col.name] as number).toLocaleString(undefined, { maximumFractionDigits: 2 })
                : String(row[col.name] ?? '')}
            </div>
          </div>
        ))}

        <div style={footerStyle}>
          {connectionCount} connections · {topologyMode}
        </div>
      </div>
    </Html>
  );
}

// Shared styles
const tooltipContainer: React.CSSProperties = {
  background: 'rgba(0, 0, 0, 0.92)',
  border: '1px solid rgba(0, 229, 255, 0.3)',
  borderRadius: 0,
  padding: '12px 16px',
  maxWidth: 260,
  animation: 'tooltipIn 200ms ease-out',
  transformOrigin: 'bottom center',
  fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
  backdropFilter: 'blur(8px)',
};

const titleStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 600,
  color: '#00ffa3',
  marginBottom: 4,
  textShadow: '0 0 10px rgba(0,255,163,0.4)',
};

const categoryStyle: React.CSSProperties = {
  fontSize: 10,
  color: '#00e5ff',
  marginBottom: 8,
  opacity: 0.8,
};

const sectionLabel: React.CSSProperties = {
  fontSize: 8,
  textTransform: 'uppercase',
  letterSpacing: 2,
  color: 'rgba(255,255,255,0.35)',
  fontWeight: 500,
  marginBottom: 4,
  marginTop: 8,
};

const neighborRow: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: 10,
  marginBottom: 2,
  gap: 12,
};

const footerStyle: React.CSSProperties = {
  marginTop: 8,
  paddingTop: 6,
  borderTop: '1px solid rgba(255,255,255,0.08)',
  fontSize: 9,
  color: 'rgba(255,255,255,0.4)',
};

const colLabelStyle: React.CSSProperties = {
  fontSize: 8,
  textTransform: 'uppercase',
  letterSpacing: 2,
  color: 'rgba(255,255,255,0.35)',
  fontWeight: 500,
};

const colValueStyle: React.CSSProperties = {
  fontSize: 11,
  color: 'rgba(255,255,255,0.85)',
};
