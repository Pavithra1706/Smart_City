import { STATUSES, labelFor } from '../../utils/constants.js';
import { formatDateTime, toDate } from '../../utils/format.js';

// The backend records history only when a complaint is assigned or its status changes,
// so the "Reported" entry is built from the complaint itself.
export default function HistoryTimeline({ history = [], complaint }) {
  const entries = [...history]
    .sort((a, b) => (toDate(b.updatedAt) || 0) - (toDate(a.updatedAt) || 0))
    .map((h) => ({
      key: `h-${h.historyId}`,
      status: h.newStatus,
      title: labelFor(STATUSES, h.newStatus),
      detail: h.previousStatus ? `Changed from ${labelFor(STATUSES, h.previousStatus)}` : '',
      remarks: h.remarks,
      by: h.updatedBy,
      at: h.updatedAt,
    }));

  if (complaint) {
    entries.push({
      key: 'created',
      status: 'SUBMITTED',
      title: 'Reported',
      detail: '',
      remarks: '',
      by: complaint.citizenName,
      at: complaint.createdAt,
    });
  }

  return (
    <ol className="timeline">
      {entries.map((entry) => (
        <li key={entry.key} className={`timeline__item status--${entry.status}`}>
          <span className="timeline__dot" aria-hidden="true" />
          <div className="timeline__body">
            <strong>{entry.title}</strong>
            {entry.detail ? <span className="timeline__detail">{entry.detail}</span> : null}
            {entry.remarks ? <span className="timeline__detail">{entry.remarks}</span> : null}
            <span className="timeline__meta">
              {entry.by ? `By ${entry.by}. ` : ''}
              {formatDateTime(entry.at)}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}
