import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCancelComplaint, useCitizenComplaints } from '../../hooks/useComplaints.js';
import { CANCELLABLE } from '../../utils/constants.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Button, { ButtonLink } from '../../components/ui/Button.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ComplaintList from '../../components/complaints/ComplaintList.jsx';

export default function CitizenComplaints() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useCitizenComplaints(user.userId);
  const cancel = useCancelComplaint();
  const [target, setTarget] = useState(null);

  return (
    <div className="page">
      <PageHeader
        title="My complaints"
        subtitle="Everything you have reported, newest first."
        actions={
          <ButtonLink to="/citizen/new" variant="signal" icon="plus">
            Report an issue
          </ButtonLink>
        }
      />

      <ComplaintList
        complaints={data}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        emptyTitle="No complaints yet"
        emptyText="When you report an issue it will show up here."
        emptyAction={<ButtonLink to="/citizen/new" variant="primary" icon="plus">Report an issue</ButtonLink>}
        renderActions={(c) => (
          <>
            <Link className="btn btn--ghost btn--sm" to={`/complaints/${c.complaintId}`}>
              <span>View</span>
            </Link>
            {CANCELLABLE.includes(c.status) ? (
              <Button variant="ghost" size="sm" onClick={() => setTarget(c)}>
                Cancel
              </Button>
            ) : null}
          </>
        )}
      />

      {target ? (
        <ConfirmDialog
          title="Cancel this complaint?"
          confirmLabel="Cancel complaint"
          cancelLabel="Keep complaint"
          tone="danger"
          loading={cancel.isPending}
          onCancel={() => setTarget(null)}
          onConfirm={() =>
            cancel.mutate({ complaintId: target.complaintId, userId: user.userId }, { onSuccess: () => setTarget(null) })
          }
        >
          <p>
            <strong>{target.title}</strong> will be cancelled. You can only cancel before an officer is assigned, and it
            cannot be reopened.
          </p>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
