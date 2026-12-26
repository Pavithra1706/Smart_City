import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useOfficerComplaints } from '../../hooks/useComplaints.js';
import { NEXT_STATUS, NEXT_STATUS_ACTION } from '../../utils/constants.js';
import { firstName } from '../../utils/format.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatStrip from '../../components/ui/StatStrip.jsx';
import Button from '../../components/ui/Button.jsx';
import ComplaintList from '../../components/complaints/ComplaintList.jsx';
import StatusActionDialog from '../../components/complaints/StatusActionDialog.jsx';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useOfficerComplaints();
  const [target, setTarget] = useState(null);
  const complaints = data || [];
  const count = (status) => complaints.filter((c) => c.status === status).length;

  return (
    <div className="page">
      <PageHeader title={`Assigned to you, ${firstName(user.name)}`} subtitle="Start work on a complaint, then mark it resolved when the problem is fixed." />

      {!isLoading && !error ? (
        <StatStrip
          items={[
            { label: 'Assigned to you', value: complaints.length },
            { label: 'Waiting to start', value: count('ASSIGNED'), tone: 'ASSIGNED' },
            { label: 'In progress', value: count('IN_PROGRESS'), tone: 'IN_PROGRESS' },
            { label: 'Resolved', value: count('RESOLVED') + count('CLOSED'), tone: 'RESOLVED' },
          ]}
        />
      ) : null}

      <ComplaintList
        complaints={data}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        showCitizen
        emptyTitle="Nothing assigned to you yet"
        emptyText="When your department manager assigns a complaint, it will appear here."
        renderActions={(c) => (
          <>
            <Link className="btn btn--ghost btn--sm" to={`/complaints/${c.complaintId}`}>
              <span>View</span>
            </Link>
            {NEXT_STATUS[c.status] ? (
              <Button size="sm" icon={c.status === 'ASSIGNED' ? 'play' : 'check'} onClick={() => setTarget(c)}>
                {NEXT_STATUS_ACTION[c.status]}
              </Button>
            ) : null}
          </>
        )}
      />

      {target ? <StatusActionDialog complaint={target} onClose={() => setTarget(null)} /> : null}
    </div>
  );
}
