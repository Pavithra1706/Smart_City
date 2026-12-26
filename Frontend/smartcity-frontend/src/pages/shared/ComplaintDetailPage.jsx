import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  useCancelComplaint,
  useComplaint,
  useComplaintHistory,
  useComplaintPhotos,
  useOfficerComplaints,
} from '../../hooks/useComplaints.js';
import {
  ASSIGNABLE,
  CANCELLABLE,
  NEXT_STATUS,
  NEXT_STATUS_ACTION,
  ROLES,
  ROLE_HOME,
} from '../../utils/constants.js';
import { formatCoords, formatDateTime } from '../../utils/format.js';
import { PriorityBadge, StatusBadge, categoryLabel } from '../../components/ui/Badges.jsx';
import { ErrorState, PageLoader } from '../../components/ui/States.jsx';
import Button, { ButtonLink } from '../../components/ui/Button.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import StatusLine from '../../components/complaints/StatusLine.jsx';
import HistoryTimeline from '../../components/complaints/HistoryTimeline.jsx';
import PhotoGallery from '../../components/complaints/PhotoGallery.jsx';
import PhotoUploadBox from '../../components/complaints/PhotoUploadBox.jsx';
import AssignModal from '../../components/complaints/AssignModal.jsx';
import StatusActionDialog from '../../components/complaints/StatusActionDialog.jsx';
import MapView from '../../components/map/MapView.jsx';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();

  const complaintQuery = useComplaint(id);
  const photosQuery = useComplaintPhotos(id);
  const historyQuery = useComplaintHistory(id);
  // The complaint payload does not say who it is assigned to, so an officer's own list tells us.
  const myAssignments = useOfficerComplaints({ enabled: role === ROLES.OFFICER });
  const cancel = useCancelComplaint();

  const [confirmCancel, setConfirmCancel] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);

  if (complaintQuery.isLoading) return <div className="page"><PageLoader label="Loading complaint" /></div>;
  if (complaintQuery.error) {
    return (
      <div className="page">
        <ErrorState error={complaintQuery.error} onRetry={complaintQuery.refetch} title="We could not load this complaint" />
      </div>
    );
  }

  const complaint = complaintQuery.data;
  const photos = photosQuery.data || [];
  const isOwner = role === ROLES.CITIZEN && complaint.citizenId === user.userId;
  const isMine = role === ROLES.OFFICER && (myAssignments.data || []).some((c) => c.complaintId === complaint.complaintId);

  const canCancel = isOwner && CANCELLABLE.includes(complaint.status);
  const canAssign = role === ROLES.MANAGER && ASSIGNABLE.includes(complaint.status);
  const canAdvance = isMine && Boolean(NEXT_STATUS[complaint.status]);
  const hasActions = canCancel || canAssign || canAdvance || isOwner;

  return (
    <div className="page">
      <Link className="back-link" to={ROLE_HOME[role] || '/'}>
        <Icon name="left" size={16} />
        <span>Back to complaints</span>
      </Link>

      <header className="detail-head">
        <div>
          <h1>{complaint.title}</h1>
          <div className="detail-head__meta">
            <span>Complaint #{complaint.complaintId}</span>
            <span>Reported by {complaint.citizenName}</span>
            <span>{formatDateTime(complaint.createdAt)}</span>
          </div>
        </div>
        <div className="detail-head__badges">
          <PriorityBadge priority={complaint.priority} />
          <StatusBadge status={complaint.status} />
        </div>
      </header>

      <section className="panel panel--pad">
        <StatusLine status={complaint.status} />
      </section>

      <div className="detail-grid">
        <div className="stack stack--lg">
          <section className="panel panel--pad">
            <h2 className="panel__title">What happened</h2>
            <p className="prose">{complaint.description}</p>
            <dl className="kv">
              <div>
                <dt>Category</dt>
                <dd>{categoryLabel(complaint.category)}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{complaint.locationAddress || 'No address given'}</dd>
              </div>
              <div>
                <dt>Coordinates</dt>
                <dd>{formatCoords(complaint.latitude, complaint.longitude)}</dd>
              </div>
            </dl>
          </section>

          <section className="panel panel--pad">
            <h2 className="panel__title">Location</h2>
            <MapView latitude={complaint.latitude} longitude={complaint.longitude} />
          </section>

          <section className="panel panel--pad">
            <h2 className="panel__title">Photos</h2>
            {photosQuery.isLoading ? (
              <PageLoader label="Loading photos" />
            ) : photosQuery.error ? (
              <ErrorState error={photosQuery.error} onRetry={photosQuery.refetch} title="We could not load photos" />
            ) : (
              <PhotoGallery photos={photos} canDelete={isOwner} />
            )}
            {isOwner ? (
              <div className="panel__sub">
                <PhotoUploadBox complaintId={complaint.complaintId} existingCount={photos.length} />
              </div>
            ) : null}
          </section>
        </div>

        <aside className="stack stack--lg">
          {hasActions ? (
            <section className="panel panel--pad">
              <h2 className="panel__title">Actions</h2>
              <div className="stack stack--tight">
                {canAdvance ? (
                  <Button icon="play" block onClick={() => setChangingStatus(true)}>
                    {NEXT_STATUS_ACTION[complaint.status]}
                  </Button>
                ) : null}
                {canAssign ? (
                  <Button icon="assign" block onClick={() => setAssigning(true)}>
                    Assign to an officer
                  </Button>
                ) : null}
                {canCancel ? (
                  <Button variant="danger" icon="x" block onClick={() => setConfirmCancel(true)}>
                    Cancel complaint
                  </Button>
                ) : null}
                {isOwner && !canCancel ? (
                  <p className="muted">
                    {complaint.status === 'CANCELLED'
                      ? 'You cancelled this complaint.'
                      : 'This complaint can no longer be cancelled because work has started on it.'}
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}

          <section className="panel panel--pad">
            <h2 className="panel__title">History</h2>
            {historyQuery.isLoading ? (
              <PageLoader label="Loading history" />
            ) : historyQuery.error ? (
              <ErrorState error={historyQuery.error} onRetry={historyQuery.refetch} title="We could not load the history" />
            ) : (
              <HistoryTimeline history={historyQuery.data || []} complaint={complaint} />
            )}
          </section>
        </aside>
      </div>

      {confirmCancel ? (
        <ConfirmDialog
          title="Cancel this complaint?"
          confirmLabel="Cancel complaint"
          cancelLabel="Keep complaint"
          tone="danger"
          loading={cancel.isPending}
          onCancel={() => setConfirmCancel(false)}
          onConfirm={() =>
            cancel.mutate(
              { complaintId: complaint.complaintId, userId: user.userId },
              { onSuccess: () => { setConfirmCancel(false); navigate('/citizen/complaints'); } }
            )
          }
        >
          <p>You can only cancel before an officer is assigned. A cancelled complaint cannot be reopened.</p>
        </ConfirmDialog>
      ) : null}

      {assigning ? <AssignModal complaint={complaint} onClose={() => setAssigning(false)} /> : null}
      {changingStatus ? <StatusActionDialog complaint={complaint} onClose={() => setChangingStatus(false)} /> : null}
    </div>
  );
}
