// items: [{ label, value, tone }]  tone maps to a status colour class (e.g. 'IN_PROGRESS').
export default function StatStrip({ items }) {
  return (
    <section className="stats" aria-label="Summary">
      {items.map((item) => (
        <div className={`stat${item.tone ? ` status--${item.tone}` : ''}`} key={item.label}>
          <span className="stat__label">{item.label}</span>
          <span className="stat__value">{item.value}</span>
        </div>
      ))}
    </section>
  );
}
