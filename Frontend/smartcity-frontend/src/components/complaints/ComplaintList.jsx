import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, PRIORITIES, STATUSES } from '../../utils/constants.js';
import { formatDate, toDate } from '../../utils/format.js';
import { PriorityBadge, StatusBadge, categoryLabel } from '../ui/Badges.jsx';
import { EmptyState, ErrorState, PageLoader } from '../ui/States.jsx';
import Pagination from '../ui/Pagination.jsx';
import Icon from '../ui/Icon.jsx';

const EMPTY_FILTERS = { q: '', status: '', category: '', priority: '' };

const byNewest = (a, b) => {
  const da = toDate(a.createdAt);
  const db = toDate(b.createdAt);
  if (da && db && da.getTime() !== db.getTime()) return db - da;
  return b.complaintId - a.complaintId;
};

/**
 * Searchable, filterable, paginated complaint table.
 *   renderActions(complaint) -> node   (optional) extra buttons per row
 *   showCitizen                         show who reported it (staff views)
 *   filterStatuses                      limit the status filter to these values
 */
export default function ComplaintList({
  complaints,
  isLoading,
  error,
  onRetry,
  renderActions,
  showCitizen = false,
  pageSize = 8,
  emptyTitle = 'No complaints yet',
  emptyText,
  emptyAction,
  filterStatuses,
}) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return [...(complaints || [])]
      .filter((c) => {
        if (filters.status && c.status !== filters.status) return false;
        if (filters.category && c.category !== filters.category) return false;
        if (filters.priority && c.priority !== filters.priority) return false;
        if (!q) return true;
        return [c.title, c.locationAddress, c.citizenName, String(c.complaintId)]
          .filter(Boolean)
          .some((text) => text.toLowerCase().includes(q));
      })
      .sort(byNewest);
  }, [complaints, filters]);

  useEffect(() => {
    setPage(1);
  }, [filters]);

  if (isLoading) return <PageLoader label="Loading complaints" />;
  if (error) return <ErrorState error={error} onRetry={onRetry} title="We could not load complaints" />;
  if (!complaints || complaints.length === 0) {
    return <EmptyState title={emptyTitle} text={emptyText} action={emptyAction} />;
  }

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const statusOptions = filterStatuses ? STATUSES.filter((s) => filterStatuses.includes(s.value)) : STATUSES;
  const hasFilters = Object.values(filters).some(Boolean);
  const set = (key) => (event) => setFilters((f) => ({ ...f, [key]: event.target.value }));

  return (
    <div className="panel">
      <div className="toolbar">
        <div className="toolbar__search">
          <Icon name="search" size={16} />
          <input
            type="search"
            className="input"
            placeholder="Search title, address or number"
            value={filters.q}
            onChange={set('q')}
            aria-label="Search complaints"
          />
        </div>
        <select className="select" value={filters.status} onChange={set('status')} aria-label="Filter by status">
          <option value="">All statuses</option>
          {statusOptions.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <select className="select" value={filters.category} onChange={set('category')} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        <select className="select" value={filters.priority} onChange={set('priority')} aria-label="Filter by priority">
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        {hasFilters ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setFilters(EMPTY_FILTERS)}>
            <span>Clear filters</span>
          </button>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="search" title="No complaints match" text="Try a different search or clear the filters." />
      ) : (
        <div className="table-wrap">
          <table className="table table--stack">
            <thead>
              <tr>
                <th>Complaint</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Reported</th>
                {renderActions ? <th className="col-actions">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.complaintId}>
                  <td data-label="Complaint">
                    <Link className="table__title" to={`/complaints/${c.complaintId}`}>
                      {c.title}
                    </Link>
                    <div className="table__sub">
                      <span>#{c.complaintId}</span>
                      {showCitizen && c.citizenName ? <span>Reported by {c.citizenName}</span> : null}
                    </div>
                    {c.locationAddress ? <div className="table__addr">{c.locationAddress}</div> : null}
                  </td>
                  <td data-label="Category">{categoryLabel(c.category)}</td>
                  <td data-label="Priority"><PriorityBadge priority={c.priority} /></td>
                  <td data-label="Status"><StatusBadge status={c.status} /></td>
                  <td data-label="Reported">{formatDate(c.createdAt)}</td>
                  {renderActions ? (
                    <td className="col-actions" data-label="Actions">
                      <div className="row-actions">{renderActions(c)}</div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={safePage} pageCount={pageCount} total={filtered.length} pageSize={pageSize} onChange={setPage} />
    </div>
  );
}
