import { useDataStore } from '../../stores/useDataStore';
import { useParticleStore } from '../../stores/useParticleStore';

export function PointBrowser() {
  const rows = useDataStore(state => state.rows);
  const label = useDataStore(state => state.mapping.labelColumn);
  const selected = useParticleStore(state => state.selectedIndex);
  const choose = useParticleStore(state => state.setSelectedIndex);
  return <aside className="point-browser" aria-label="Mouse and keyboard controls">
    <label>Inspect point
      <select value={selected ?? ''} onChange={event => choose(event.target.value === '' ? null : Number(event.target.value))}>
        <option value="">Choose a row</option>
        {rows.map((row, index) => <option key={index} value={index}>{index + 1}. {String(row[label ?? 'label'] ?? `Row ${index + 1}`).slice(0, 70)}</option>)}
      </select>
    </label>
    <small>Drag to orbit · scroll to zoom · ← → rotate · + − zoom · 0 reset</small>
  </aside>;
}
