import Icon from './Icon.jsx';

export default function Pagination({ page, pageCount, total, pageSize, onChange }) {
  if (total <= pageSize) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <nav className="pagination" aria-label="Pagination">
      <span className="pagination__info">
        Showing {from}-{to} of {total}
      </span>
      <div className="pagination__controls">
        <button type="button" className="icon-btn" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <Icon name="left" />
        </button>
        <span className="pagination__page">
          Page {page} of {pageCount}
        </span>
        <button type="button" className="icon-btn" onClick={() => onChange(page + 1)} disabled={page >= pageCount} aria-label="Next page">
          <Icon name="right" />
        </button>
      </div>
    </nav>
  );
}
