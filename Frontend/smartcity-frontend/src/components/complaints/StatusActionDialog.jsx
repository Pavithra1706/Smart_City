import { NEXT_STATUS, STATUSES, labelFor } from '../../utils/constants.js';
import { useUpdateComplaintStatus } from '../../hooks/useComplaints.js';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';

// Officer moves an assigned complaint forward: ASSIGNED -> IN_PROGRESS -> RESOLVED.
export default function StatusActionDialog({ complaint, onClose }) {
  const update = useUpdateComplaintStatus();
  const next = NEXT_STATUS[complaint.status];
  if (!next) return null;

  return (
    <ConfirmDialog
      title={`Move to ${labelFor(STATUSES, next)}?`}
      confirmLabel={next === 'RESOLVED' ? 'Mark as resolved' : 'Start work'}
      cancelLabel="Not yet"
      loading={update.isPending}
      onCancel={onClose}
      onConfirm={() => update.mutate({ complaintId: complaint.complaintId, status: next }, { onSuccess: onClose })}
    >
      <p>
        <strong>{complaint.title}</strong> will change from {labelFor(STATUSES, complaint.status)} to{' '}
        {labelFor(STATUSES, next)}. This is added to the complaint history and cannot be undone.
      </p>
    </ConfirmDialog>
  );
}
