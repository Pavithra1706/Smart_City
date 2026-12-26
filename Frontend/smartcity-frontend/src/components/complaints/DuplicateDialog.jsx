import { Link } from 'react-router-dom';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { StatusBadge, categoryLabel } from '../ui/Badges.jsx';
import { formatDate, formatDistance } from '../../utils/format.js';

// Shown when the backend finds open complaints of the same category within 100 m.
export default function DuplicateDialog({ duplicates, submitting, onCancel, onConfirm }) {
  return (
    <Modal
      title="Is this already reported?"
      onClose={onCancel}
      locked={submitting}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Go back and review
          </Button>
          <Button onClick={onConfirm} loading={submitting}>
            This is different, submit anyway
          </Button>
        </>
      }
    >
      <p className="confirm-text">
        We found {duplicates.length === 1 ? 'a similar complaint' : `${duplicates.length} similar complaints`} within
        100 metres of your pin. If it is the same problem, you do not need to report it again.
      </p>
      <ul className="dup-list">
        {duplicates.map((d) => (
          <li key={d.complaintId} className="dup-item">
            <div>
              <Link to={`/complaints/${d.complaintId}`} target="_blank" rel="noreferrer" className="table__title">
                {d.title}
              </Link>
              <div className="table__sub">
                <span>#{d.complaintId}</span>
                <span>{categoryLabel(d.category)}</span>
                <span>{formatDistance(d.distanceInMeters)}</span>
                <span>Reported {formatDate(d.createdAt)}</span>
              </div>
              {d.locationAddress ? <div className="table__addr">{d.locationAddress}</div> : null}
            </div>
            <StatusBadge status={d.status} />
          </li>
        ))}
      </ul>
    </Modal>
  );
}
