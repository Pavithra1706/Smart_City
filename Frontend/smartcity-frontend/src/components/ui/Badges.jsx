import { CATEGORIES, PRIORITIES, STATUSES, labelFor } from '../../utils/constants.js';

export function StatusBadge({ status }) {
  return (
    <span className={`badge status--${status}`}>
      <i className="badge__dot" aria-hidden="true" />
      {labelFor(STATUSES, status)}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  if (!priority) return null;
  return <span className={`badge badge--outline priority--${priority}`}>{labelFor(PRIORITIES, priority)}</span>;
}

export const categoryLabel = (value) => labelFor(CATEGORIES, value);
