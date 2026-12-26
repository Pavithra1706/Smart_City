// Lightweight horizontal bar chart (no chart library needed).
// items: [{ label, value, color }]
export default function BarList({ items, emptyText = 'No data yet' }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const total = items.reduce((sum, i) => sum + i.value, 0);
  if (total === 0) return <p className="muted">{emptyText}</p>;
  return (
    <ul className="bars">
      {items.map((item) => (
        <li className="bars__row" key={item.label}>
          <span className="bars__label">{item.label}</span>
          <span className="bars__track">
            <span
              className="bars__fill"
              style={{ width: `${(item.value / max) * 100}%`, background: item.color || 'var(--primary)' }}
            />
          </span>
          <span className="bars__value">{item.value}</span>
        </li>
      ))}
    </ul>
  );
}
